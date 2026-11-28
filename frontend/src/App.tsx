import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { CircularProgress } from '@mui/material';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { ResourcesPage, ArticlePage } from './pages/ResourcesPage';
import { ContentPage } from './pages/ContentPage';
const AdminLayout = lazy(() =>
  import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const DashboardPage = lazy(() =>
  import('./admin/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const PostsPage = lazy(() => import('./admin/PostsPage').then((m) => ({ default: m.PostsPage })));
const EditorPage = lazy(() =>
  import('./admin/EditorPage').then((m) => ({ default: m.EditorPage })),
);
const InboxPage = lazy(() => import('./admin/InboxPage').then((m) => ({ default: m.InboxPage })));
const NotificationsPage = lazy(() =>
  import('./admin/NotificationsPage').then((m) => ({ default: m.NotificationsPage })),
);
export default function App() {
  return (
    <Suspense
      fallback={
        <div className="empty-state">
          <CircularProgress />
        </div>
      }
    >
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          <Route path="home" element={<Navigate to="/#home" replace />} />
          <Route path="about-us" element={<Navigate to="/#about" replace />} />
          <Route path="services" element={<Navigate to="/#services" replace />} />
          <Route path="resources" element={<Navigate to="/#resources" replace />} />
          <Route path="resources/library" element={<ResourcesPage />} />
          <Route path="news" element={<Navigate to="/#resources" replace />} />
          <Route path="resources/:slug" element={<ArticlePage />} />
          <Route path="contact-us" element={<Navigate to="/#contact" replace />} />
          <Route path="category/:category" element={<Navigate to="/resources" replace />} />
          <Route path="pages/:slug" element={<ContentPage />} />
          <Route path=":slug" element={<ContentPage />} />
          <Route path="*" element={<ContentPage />} />
        </Route>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="resources" element={<PostsPage />} />
          <Route path="resources/:id" element={<EditorPage />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
