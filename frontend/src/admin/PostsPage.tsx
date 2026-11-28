import { PageHeader } from '../components/ui/PageHeader';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Chip, TextField, InputAdornment, Paper } from '@mui/material';
import AddOutlined from '@mui/icons-material/AddOutlined';
import SearchOutlined from '@mui/icons-material/SearchOutlined';
import { useAdmin } from './AdminLayout';
import { usePreferences } from '../theme/Preferences';
import { ResourceTable } from './components/ResourceTable';
export function PostsPage() {
  const { t } = usePreferences();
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
      <PageHeader
        eyebrow={<>{t('resourcesLabel')}</>}
        title={<>{t('posts')}</>}
        description={<>{t('resourcesBody')}</>}
        actions={
          <>
            <Button
              variant="contained"
              component={Link}
              to="/admin/resources/new"
              startIcon={<AddOutlined />}
            >
              {t('newPost')}
            </Button>
          </>
        }
      />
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
        <ResourceTable posts={rows} />
      </Paper>
    </>
  );
}
