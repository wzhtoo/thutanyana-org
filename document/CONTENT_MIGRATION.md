# WordPress content migration

Source: [thutanyana.org](https://thutanyana.org/). Snapshot taken on 28 November 2026 through the public WordPress REST API and public homepage.

## Preserved content

- 18 published pages, including legacy/plugin demo pages, are archived in `wordpress-snapshot/pages.json`.
- 9 published posts are archived in `wordpress-snapshot/posts.json`.
- 118 media records are archived in `wordpress-snapshot/media.json`. Pagination is followed; the first API page alone contains only 98 records.
- 292 image/PDF files are copied under `frontend/public/media/wordpress`. Original video records retain their source URLs.
- `media-manifest.json` records original URLs, local paths, byte counts and SHA-256 hashes.
- The exact supplied `logo.png` is copied into `frontend/public/media/brand/logo.png` without image alteration.
- `shared/content/wordpress.json` contains normalized display content and media paths.

The raw archive retains original HTML and metadata. The display importer unwraps Elementor containers, removes scripts/styles/forms and plugin shortcodes, keeps headings, paragraphs, lists, links, tables and images, and rewrites internal links to React routes. WordPress plugins themselves are not migrated; the contact form is implemented by the new API.

## Page routes

`/about-us`, `/credentials`, `/activity`, `/training`, `/services-2`, `/consultancy`, `/research-training`, `/research-service`, `/carrier-opportunities`, `/publications-of-thuta-nyana-team`, `/sharing-knowledge` and `/our-services` retain the source page content.

`/services` presents the nonempty original `/our-services` content. `/resources` shows posts with search/category filters. The original combined publications/resources page remains accessible at `/publications` in the application and `/pages/publications`; Vercel redirects the old `/publications/` URL to the new resource hub. All archived pages can be accessed via `/pages/:slug`, including `/pages/home`. Public navigation omits WordPress plugin demo pages.

Original post permalinks redirect to `/resources/:slug`, including the encoded Myanmar slug. Source dates remain unchanged. Seed upserts by WordPress ID with an empty update payload, so later admin edits are preserved.

## Known source issue

`https://thutanyana.org/wp-content/uploads/Youth_employ_opp_140423.pdf` returned HTTP 404 and could not be recovered. Its original link is preserved. The separate `Youth_employ_opp_200423.pdf` file was successfully copied; these are not silently treated as the same document. Original `.avi`/`.mov` video entries remain externally hosted and are not copied into Git.

The careers page also includes one historical Facebook CDN image with an expiring source URL. That external URL is retained; it is not counted among the copied WordPress media files. The credentials video is exposed as a link to the original file rather than an executable WordPress player.

## Reimport

```powershell
npm.cmd run content:import
# Reuse the saved API responses, retry missing downloads, and regenerate display HTML:
python scripts/import-wordpress.py --cached
```

The importer returns a nonzero exit status when any requested file remains unavailable. Review `failedDownloads` and the manifest. Do not invent a replacement for a missing source file.

After reviewing updated source data, run `npm run db:seed` to import new WordPress IDs. Existing database records are never overwritten by a reimport. Regenerate the frontend with `npm run build -w frontend` to refresh bundled content, sitemap and redirects.

## Languages

English, Myanmar and Simplified Chinese are available for navigation, the homepage, public forms and admin interface. Historical content remains in its original language to preserve the supplied wording. The post editor can add a complete localized title, excerpt and body for each language. A localized article is selected only when both its title and body are present; otherwise the original is shown with a notice. Historical page translations are not fabricated.

## Single-page revision

The core Home, About, Services, Resources and Contact URLs now redirect to matching root-page anchors. About presents the original three director biographies and the company story; services open their source content in dialogs. The complete source pages remain accessible at `/pages/:slug`. The resource archive is available at `/resources/library`, and individual article sharing URLs are unchanged.
