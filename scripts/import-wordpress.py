"""Archive public WordPress content and media. Re-running does not alter database records."""
import concurrent.futures
import datetime
import hashlib
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import time
import urllib.parse
import urllib.request
import sys

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://thutanyana.org'
ARCHIVE = ROOT / 'document' / 'wordpress-snapshot'
MEDIA = ROOT / 'frontend' / 'public' / 'media' / 'wordpress'
DATA = ROOT / 'shared' / 'content'
for folder in [ARCHIVE, MEDIA, DATA]:
    folder.mkdir(parents=True, exist_ok=True)

def fetch(url):
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 ThutaNyana-Content-Migration/1.0'})
            with urllib.request.urlopen(req, timeout=60) as response:
                return response.read(), response.headers
        except Exception:
            if attempt == 3:
                raise
            time.sleep(2 * (attempt + 1))

def collection(kind):
    if '--cached' in sys.argv:
        return json.loads((ARCHIVE / f'{kind}.json').read_text(encoding='utf-8'))
    rows = []
    page = 1
    while True:
        raw, headers = fetch(f'{ORIGIN}/wp-json/wp/v2/{kind}?per_page=100&page={page}')
        rows.extend(json.loads(raw))
        if page >= int(headers.get('X-WP-TotalPages', '1')):
            break
        page += 1
    (ARCHIVE / f'{kind}.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding='utf-8')
    return rows

pages, posts, media, categories = [collection(k) for k in ['pages', 'posts', 'media', 'categories']]
homepage = (ARCHIVE / 'homepage.html').read_text(encoding='utf-8') if '--cached' in sys.argv else fetch(ORIGIN)[0].decode('utf-8')
(ARCHIVE / 'homepage.html').write_text(homepage, encoding='utf-8')
all_html = '\n'.join(x['content']['rendered'] for x in pages + posts) + homepage
urls = set(re.findall(r'https?://thutanyana\.org/wp-content/uploads/[^\s\"\'<>),]+', html.unescape(all_html)))
urls.update(x['source_url'] for x in media)
# WordPress plugin styles are replaced by MUI. Video originals remain on their source host.
urls = {x for x in urls if re.search(r'\.(?:jpe?g|png|gif|webp|svg|pdf)(?:\?|$)', x, re.I)}

def local_path(url):
    path = urllib.parse.urlsplit(url).path.split('/wp-content/uploads/')[-1]
    # Reject traversal while keeping original directories and names.
    parts = [p for p in urllib.parse.unquote(path).split('/') if p and p not in ['.', '..']]
    return '/media/wordpress/' + '/'.join(parts)

def download(url):
    target = ROOT / 'frontend' / 'public' / local_path(url).lstrip('/')
    try:
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists():
            target.write_bytes(fetch(urllib.parse.quote(url, safe=':/%?=&'))[0])
        return {'url': url, 'local': local_path(url), 'bytes': target.stat().st_size, 'sha256': hashlib.sha256(target.read_bytes()).hexdigest()}
    except Exception as error:
        return {'url': url, 'error': str(error)}

with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    manifest = list(pool.map(download, sorted(urls)))
replacements = {x['url']: x['local'] for x in manifest if 'local' in x}

def remap(value):
    for source, target in sorted(replacements.items(), key=lambda p: -len(p[0])):
        value = value.replace(source, target).replace(source.replace('https:', 'http:'), target)
    return value

class CleanHTML(HTMLParser):
    allowed = {'h1','h2','h3','h4','h5','h6','p','ul','ol','li','a','img','figure','figcaption','blockquote','strong','b','em','i','br','hr','table','thead','tbody','tr','td','th','sup','sub'}
    void = {'img','br','hr'}
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out = []
        self.skip = 0
    def handle_starttag(self, tag, attrs):
        if tag in {'script','style','form','noscript'}:
            self.skip += 1
        attrs = dict(attrs)
        if tag in {'video','source','iframe'}:
            src = attrs.get('src','')
            if src.startswith('https://'):
                self.out.append('<p><a href="'+html.escape(src,quote=True)+'">'+html.escape(attrs.get('title') or 'View original video')+'</a></p>')
        if self.skip or tag not in self.allowed:
            return
        keep = {}
        if tag == 'a':
            href = remap(attrs.get('href', ''))
            parsed = urllib.parse.urlsplit(href)
            if parsed.netloc in {'thutanyana.org','www.thutanyana.org'} and '/wp-content/' not in parsed.path:
                slug = parsed.path.strip('/')
                post_slug = next((x['slug'] for x in posts if urllib.parse.unquote(x['slug']) == urllib.parse.unquote(slug)), None)
                href = '/resources/' + post_slug if post_slug else ('/' + slug)
                if parsed.fragment:
                    href += '#' + parsed.fragment
            if href.startswith(('https://','http://','mailto:','tel:','/','#')):
                keep['href'] = href
        if tag == 'img':
            src = remap(attrs.get('data-src') or attrs.get('src',''))
            if not src.startswith(('/media/', 'https://')):
                return
            keep = {'src': src, 'alt': attrs.get('alt',''), 'loading':'lazy'}
        if tag in {'td','th'}:
            keep = {key: attrs[key] for key in ['colspan','rowspan'] if attrs.get(key,'').isdigit()}
        self.out.append('<' + tag + ''.join(' '+k+'="'+html.escape(v, quote=True)+'"' for k,v in keep.items()) + '>')
    def handle_endtag(self, tag):
        if tag in {'script','style','form','noscript'}:
            self.skip = max(0, self.skip - 1)
            return
        if not self.skip and tag in self.allowed and tag not in self.void:
            self.out.append('</'+tag+'>')
    def handle_data(self, value):
        if not self.skip:
            # WordPress plugin shortcodes are archived in raw snapshots, not executable UI.
            value = re.sub(r'\[(?:contact-form-7|efb_feed|my-instagram-feed)[^\]]*\]', '', value)
            self.out.append(html.escape(value))

def clean(value):
    parser = CleanHTML()
    parser.feed(value)
    value = ''.join(parser.out)
    value = re.sub(r'\s+', ' ', value).strip()
    value = re.sub(r'<p>\s*</p>', '', value)
    return value

def plain(value):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', value))).strip()

def normalized(row, kind):
    body = clean(row['content']['rendered'])
    cover = next((x for x in media if x['id'] == row.get('featured_media')), None)
    images = re.findall(r'<img[^>]+src="([^"]+)"', body)
    preferred = next((x for x in images if 'QR_Code' not in x), images[0] if images else '')
    return {
        'id': str(row['id']), 'slug': row['slug'], 'title': html.unescape(row['title']['rendered']).strip(),
        'content': body, 'excerpt': plain(clean(row.get('excerpt',{}).get('rendered','')))[:450],
        'coverImage': local_path(cover['source_url']) if cover else preferred,
        'sourceUrl': row['link'], 'publishedAt': row['date_gmt']+'Z', 'format':'html', 'kind':kind,
        'category': next((x['name'] for x in categories if x['id'] in row.get('categories',[]) and x['id'] != 1), 'Resources'),
        'locale':'my' if re.search('[\u1000-\u109f]', html.unescape(row['title']['rendered'])) else 'en',
        'images': images
    }

result = {
    'source': ORIGIN, 'importedAt': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'pages': [normalized(x,'page') for x in pages], 'posts': [normalized(x,'post') for x in posts],
    'media': [{'id':str(x['id']), 'url':replacements.get(x['source_url'],x['source_url']), 'alt':x.get('alt_text',''), 'title':plain(x['title']['rendered']), 'type':x['mime_type']} for x in media],
    'heroImages': list(dict.fromkeys(remap(x) for x in re.findall(r'https?://thutanyana\.org/wp-content/uploads/[^\s\"\'<>),]+', html.unescape(homepage)) if re.search(r'\.(jpg|jpeg|png)',x,re.I))),
    'failedDownloads':[x for x in manifest if 'error' in x]
}
(DATA / 'wordpress.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
(ARCHIVE / 'media-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({'pages':len(pages),'posts':len(posts),'media':len(media),'files':len(manifest),'failed':result['failedDownloads']},ensure_ascii=True))
if result['failedDownloads']:
    raise SystemExit(1)
