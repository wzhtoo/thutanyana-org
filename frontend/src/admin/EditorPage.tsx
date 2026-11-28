import { PageHeader } from '../components/ui/PageHeader';
import { postInput, locales } from '../../../shared/contracts/content';
import { FormFeedback } from '../components/ui/FormFeedback';
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Tab,
  Tabs,
  TextField,
  Chip,
} from '@mui/material';
import CloseOutlined from '@mui/icons-material/CloseOutlined';
import PhotoOutlined from '@mui/icons-material/PhotoOutlined';
import VisibilityOutlined from '@mui/icons-material/VisibilityOutlined';
import CheckCircleOutline from '@mui/icons-material/CheckCircleOutline';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { ContentBody } from '../components/ContentBody';
import { content } from '../lib/content';
import { localeNames } from '../i18n/translations';
import { api, apiPaths, postPath, errorMessage } from '../lib/api';
import type { Locale, Post, Translation } from '../types';
const blank = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  format: 'markdown' as 'markdown' | 'html',
  coverImage: '',
  category: 'Resources',
  locale: 'en' as string,
  tags: [] as string[],
  status: 'DRAFT' as 'DRAFT' | 'PUBLISHED' | 'ARCHIVED',
  translations: {} as Partial<Record<Locale, Translation>>,
};
export function EditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'new';
  const { t } = usePreferences();
  const { posts, refresh, loading } = useAdmin();
  const navigate = useNavigate();
  const [form, setForm] = useState({ ...blank });
  const [tab, setTab] = useState<'original' | Locale>('original');
  const [preview, setPreview] = useState(false);
  const [media, setMedia] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [tagsText, setTagsText] = useState('');
  const slugTouched = useRef(false);
  const loaded = useRef('');
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;
  useEffect(() => {
    const key = id || 'new';
    if (loaded.current === key) return;
    if (isNew) {
      setForm({ ...blank });
      setTagsText('');
      slugTouched.current = false;
      setDirty(false);
      loaded.current = key;
    } else {
      const p = posts.find((p) => p.id === id);
      if (p) {
        setForm({
          ...blank,
          ...p,
          tags: p.tags || [],
          translations: p.translations || {},
          status: p.status || 'DRAFT',
        });
        setTagsText((p.tags || []).join(', '));
        setDirty(false);
        setTab('original');
        loaded.current = key;
      }
    }
  }, [id, isNew, posts]);
  useEffect(() => {
    function unload(e: BeforeUnloadEvent) {
      if (dirtyRef.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    }
    function click(e: MouseEvent) {
      const anchor = (e.target as Element)?.closest?.('a');
      if (
        dirtyRef.current &&
        anchor &&
        anchor.href !== window.location.href &&
        anchor.target !== '_blank' &&
        !window.confirm(t('unsaved'))
      )
        e.preventDefault();
    }
    window.addEventListener('beforeunload', unload);
    document.addEventListener('click', click, true);
    return () => {
      window.removeEventListener('beforeunload', unload);
      document.removeEventListener('click', click, true);
    };
  }, [t]);
  function update<K extends keyof typeof blank>(key: K, value: (typeof blank)[K]) {
    setForm((old) => ({ ...old, [key]: value }));
    setDirty(true);
    setSaved(false);
  }
  function translated(key: keyof Translation, value: string) {
    if (tab === 'original') return;
    update('translations', {
      ...form.translations,
      [tab]: {
        title: '',
        excerpt: '',
        content: '',
        format: 'markdown',
        ...form.translations[tab],
        [key]: value,
      },
    });
  }
  async function save(status: typeof form.status) {
    setBusy(true);
    setError('');
    setSaved(false);
    try {
      const payload = {
        ...form,
        status,
        tags: tagsText
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean),
      };
      const result = await api<Post>(isNew ? apiPaths.adminPosts : postPath(id!), {
        method: isNew ? 'POST' : 'PUT',
        body: JSON.stringify(postInput.parse(payload)),
      });
      setDirty(false);
      dirtyRef.current = false;
      setSaved(true);
      await refresh();
      if (isNew) navigate(`/admin/resources/${result.id}`, { replace: true });
      else setForm((old) => ({ ...old, status: result.status || status }));
    } catch (e) {
      setError(errorMessage(e, t('unavailable')));
    } finally {
      setBusy(false);
    }
  }
  const value =
    tab === 'original'
      ? form
      : form.translations[tab] || { title: '', excerpt: '', content: '', format: 'markdown' };
  if (!isNew && !posts.some((p) => p.id === id))
    return <div className="empty-state">{loading ? t('loading') : t('notFound')}</div>;
  return (
    <>
      <PageHeader
        eyebrow={<>{t('posts')}</>}
        title={<>{isNew ? t('newPost') : t('editor')}</>}
        description={<>{dirty ? t('draft') : saved ? t('saved') : t('resourcesBody')}</>}
        actions={
          <>
            <div className="editor-top-actions">
              <Button onClick={() => setPreview((v) => !v)} startIcon={<VisibilityOutlined />}>
                {t(preview ? 'write' : 'preview')}
              </Button>
              <Button disabled={busy} variant="outlined" onClick={() => void save('DRAFT')}>
                {t('saveDraft')}
              </Button>
              <Button
                disabled={busy || !form.title.trim() || !form.slug.trim()}
                variant="contained"
                startIcon={<CheckCircleOutline />}
                onClick={() => void save('PUBLISHED')}
              >
                {t('publish')}
              </Button>
            </div>
          </>
        }
        className="editor-heading"
      />
      <FormFeedback error={error} success={saved ? t('saved') : undefined} />
      <div className="editor-grid">
        <div>
          <Paper variant="outlined" className="editor-paper">
            <Tabs
              variant="scrollable"
              scrollButtons="auto"
              value={tab}
              onChange={(_, v) => setTab(v)}
              aria-label={t('translations')}
            >
              <Tab value="original" label={t('original')} />
              {locales
                .filter((l) => l !== form.locale)
                .map((l) => (
                  <Tab key={l} value={l} label={localeNames[l]} />
                ))}
            </Tabs>
            {tab !== 'original' && <Alert severity="info">{t('optionalTranslations')}</Alert>}
            {preview ? (
              <div className="editor-preview">
                {form.coverImage && <img className="preview-cover" src={form.coverImage} alt="" />}
                <span className="overline">{form.category}</span>
                <h1>{value.title || t('title')}</h1>
                <p className="article-intro">{value.excerpt}</p>
                <ContentBody content={value.content} format={value.format} />
              </div>
            ) : (
              <div className="editor-fields">
                <TextField
                  label={tab === 'original' ? t('title') : t('translatedTitle')}
                  value={value.title}
                  onChange={(e) => {
                    if (tab === 'original') {
                      update('title', e.target.value);
                      if (isNew && !slugTouched.current)
                        update(
                          'slug',
                          e.target.value
                            .toLowerCase()
                            .replace(/[^a-z0-9\u1000-\u109f\u4e00-\u9fff]+/gu, '-')
                            .replace(/^-|-$/g, ''),
                        );
                    } else translated('title', e.target.value);
                  }}
                  multiline
                  className="title-field"
                  inputProps={{ maxLength: 700 }}
                />
                <TextField
                  label={t('excerpt')}
                  value={value.excerpt}
                  multiline
                  minRows={2}
                  inputProps={{ maxLength: 1000 }}
                  onChange={(e) =>
                    tab === 'original'
                      ? update('excerpt', e.target.value)
                      : translated('excerpt', e.target.value)
                  }
                />
                <TextField
                  select
                  label={t('format')}
                  value={value.format}
                  onChange={(e) =>
                    tab === 'original'
                      ? update('format', e.target.value as 'html' | 'markdown')
                      : translated('format', e.target.value)
                  }
                >
                  <MenuItem value="markdown">Markdown</MenuItem>
                  <MenuItem value="html">HTML</MenuItem>
                </TextField>
                <TextField
                  label={tab === 'original' ? t('content') : t('translatedBody')}
                  value={value.content}
                  onChange={(e) =>
                    tab === 'original'
                      ? update('content', e.target.value)
                      : translated('content', e.target.value)
                  }
                  multiline
                  minRows={18}
                  inputProps={{ maxLength: 200000 }}
                  helperText={t(value.format === 'html' ? 'htmlHint' : 'markdownHint')}
                />
              </div>
            )}
          </Paper>
        </div>
        <aside className="editor-options">
          <Paper variant="outlined" className="editor-option-card">
            <h2>{t('status')}</h2>
            <div className="publishing-status">
              <Chip
                size="small"
                label={t(
                  form.status === 'PUBLISHED'
                    ? 'published'
                    : form.status === 'ARCHIVED'
                      ? 'archived'
                      : 'draft',
                )}
                color="primary"
              />
            </div>
            <TextField
              label={t('slug')}
              value={form.slug}
              onChange={(e) => {
                slugTouched.current = true;
                update('slug', e.target.value);
              }}
              helperText={`/resources/${form.slug || 'your-article'}`}
            />
            <TextField
              select
              label={t('originalLanguage')}
              value={form.locale}
              onChange={(e) => {
                update('locale', e.target.value);
                setTab('original');
              }}
            >
              {locales.map((l) => (
                <MenuItem value={l} key={l}>
                  {localeNames[l]}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              label={t('category')}
              value={form.category}
              onChange={(e) => update('category', e.target.value)}
            />
            <TextField
              label={t('tags')}
              value={tagsText}
              onChange={(e) => {
                setTagsText(e.target.value);
                setDirty(true);
                setSaved(false);
              }}
            />
            {!isNew && (
              <Button variant="outlined" disabled={busy} onClick={() => void save('ARCHIVED')}>
                {t('archive')}
              </Button>
            )}
          </Paper>
          <Paper variant="outlined" className="editor-option-card">
            <h2>{t('cover')}</h2>
            {form.coverImage ? (
              <img className="cover-thumbnail" src={form.coverImage} alt="" />
            ) : (
              <div className="cover-placeholder">
                <PhotoOutlined />
              </div>
            )}
            <TextField
              label={t('cover')}
              value={form.coverImage}
              onChange={(e) => update('coverImage', e.target.value)}
              size="small"
            />
            <Button variant="outlined" onClick={() => setMedia(true)} startIcon={<PhotoOutlined />}>
              {t('mediaLibrary')}
            </Button>
          </Paper>
        </aside>
      </div>
      <Dialog open={media} onClose={() => setMedia(false)} fullWidth maxWidth="md">
        <DialogTitle>
          {t('selectImage')}
          <IconButton
            aria-label={t('close')}
            onClick={() => setMedia(false)}
            sx={{ float: 'right' }}
          >
            <CloseOutlined />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <div className="media-grid">
            {content.media
              .filter((x) => x.type.startsWith('image/'))
              .map((x) => (
                <button
                  key={x.id}
                  aria-label={x.title || t('selectImage')}
                  onClick={() => {
                    update('coverImage', x.url);
                    setMedia(false);
                  }}
                >
                  <img src={x.url} alt={x.alt || x.title} loading="lazy" />
                  <span>{x.title}</span>
                </button>
              ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
