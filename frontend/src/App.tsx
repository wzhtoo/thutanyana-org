import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { LoadingState } from './components/ui/LoadingState';
import { PublicLayout } from './layouts/PublicLayout';
import { HomePage } from './pages/HomePage';
import { ResourcesPage, ArticlePage } from './pages/ResourcesPage';
import { ContentPage } from './pages/ContentPage';
import { sectionAliases, sectionIds, sectionPaths } from './lib/sections';
const AdminLayout = lazy(() =>
  import('./admin/AdminLayout').then((m) => ({ default: m.AdminLayout })),
);
const AuthPage = lazy(() => import('./auth/AuthPage').then((m) => ({ default: m.AuthPage })));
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
    <Suspense fallback={<LoadingState />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<HomePage />} />
          {sectionIds
            .filter((id) => id !== 'home')
            .map((id) => (
              <Route key={id} path={sectionPaths[id].slice(1)} element={<HomePage />} />
            ))}
          {Object.entries(sectionAliases).map(([path, to]) => (
            <Route key={path} path={path.slice(1)} element={<Navigate to={to} replace />} />
          ))}
          <Route path="resources/library" element={<ResourcesPage />} />
          <Route path="resources/:slug" element={<ArticlePage />} />
          <Route path="category/:category" element={<Navigate to="/resources" replace />} />
          <Route path="pages/:slug" element={<ContentPage />} />
          <Route path=":slug" element={<ContentPage />} />
          <Route path="*" element={<ContentPage />} />
        </Route>
        <Route path="admin/forgot-password" element={<AuthPage key="forgot" mode="forgot" />} />
        <Route path="admin/reset-password" element={<AuthPage key="reset" mode="reset" />} />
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
