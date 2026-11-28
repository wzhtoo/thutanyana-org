import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Chip, TextField, InputAdornment, Paper } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { dateLabel, workshopImage } from '../lib/content';
export function PostsPage() {
  const { t, locale } = usePreferences();
  const { posts } = useAdmin();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('ALL');
  const rows = posts.filter(
    (p) =>
      (filter === 'ALL' || p.status === filter) &&
      `${p.title} ${p.category}`.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <span className="overline">{t('resourcesLabel')}</span>
          <h1>{t('posts')}</h1>
          <p>{t('resourcesBody')}</p>
        </div>
        <Button
          variant="contained"
          component={Link}
          to="/admin/resources/new"
          startIcon={<AddOutlined />}
        >
          {t('newPost')}
        </Button>
      </div>
      <Paper className="post-management" variant="outlined">
        <div className="resource-toolbar">
          <div className="category-filters">
            {[
              { key: 'ALL', label: t('all') },
              { key: 'PUBLISHED', label: t('published') },
              { key: 'DRAFT', label: t('draft') },
              { key: 'ARCHIVED', label: t('archived') },
            ].map((f) => (
              <Chip
                key={f.key}
                clickable
                label={f.label}
                color={filter === f.key ? 'primary' : 'default'}
                onClick={() => setFilter(f.key)}
              />
            ))}
          </div>
          <TextField
            size="small"
            placeholder={t('search')}
            inputProps={{ 'aria-label': t('search') }}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchOutlined />
                </InputAdornment>
              ),
            }}
          />
        </div>
        <div className="manage-post-list">
          {rows.map((p) => (
            <div className="manage-post" key={p.id}>
              <img src={p.coverImage || workshopImage} alt="" loading="lazy" />
              <div className="manage-post-title">
                <Link to={`/admin/resources/${p.id}`}>{p.title}</Link>
                <span>
                  {p.category} · {dateLabel(p.updatedAt || p.publishedAt, locale)}
                </span>
              </div>
              <Chip
                size="small"
                label={t(
                  p.status === 'PUBLISHED'
                    ? 'published'
                    : p.status === 'ARCHIVED'
                      ? 'archived'
                      : 'draft',
                )}
                color={p.status === 'PUBLISHED' ? 'primary' : 'default'}
              />
              <Button component={Link} to={`/admin/resources/${p.id}`}>
                {t('edit')}
              </Button>
            </div>
          ))}
        </div>
        {!rows.length && (
          <div className="empty-state">
            <p>{t('noPosts')}</p>
          </div>
        )}
      </Paper>
    </>
  );
}
