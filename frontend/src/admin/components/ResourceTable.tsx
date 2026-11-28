import { Link } from 'react-router-dom';
import { Button, Chip } from '@mui/material';
import { DataTable, type Column } from '../../components/ui/DataTable';
import { dateLabel } from '../../lib/content';
import { usePreferences } from '../../theme/Preferences';
import type { Post } from '../../types';

export function PostStatusChip({ status }: { status: Post['status'] }) {
  const { t } = usePreferences();
  const labels = { PUBLISHED: 'published', ARCHIVED: 'archived', DRAFT: 'draft' } as const;
  return (
    <Chip
      size="small"
      label={t(labels[status || 'DRAFT'])}
      color={status === 'PUBLISHED' ? 'primary' : 'default'}
    />
  );
}
export function ResourceTable({ posts, compact = false }: { posts: Post[]; compact?: boolean }) {
  const { t, locale } = usePreferences();
  const columns: Column<Post>[] = [
    {
      id: 'title',
      label: t('title'),
      render: (post) => (
        <div className="resource-table-title">
          <Link to={`/admin/resources/${post.id}`}>{post.title}</Link>
          <small>
            {post.category} · {dateLabel(post.updatedAt || post.publishedAt, locale)}
          </small>
        </div>
      ),
    },
    { id: 'status', label: t('status'), render: (post) => <PostStatusChip status={post.status} /> },
  ];
  if (!compact)
    columns.push({
      id: 'edit',
      label: t('manage'),
      render: (post) => (
        <Button component={Link} to={`/admin/resources/${post.id}`}>
          {t('edit')}
        </Button>
      ),
    });
  return (
    <DataTable
      rows={posts}
      columns={columns}
      rowKey={(post) => post.id}
      label={t('posts')}
      emptyText={t('noPosts')}
    />
  );
}
