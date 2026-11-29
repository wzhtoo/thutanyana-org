export const apiPrefix = '/api';
export const apiPaths = {
  health: '/health',
  ready: '/ready',
  auth: '/auth',
  login: '/auth/login',
  logout: '/auth/logout',
  authOptions: '/auth/options',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  me: '/auth/me',
  posts: '/posts',
  pages: '/pages',
  media: '/media',
  contact: '/contact',
  admin: '/admin',
  adminPosts: '/admin/posts',
  messages: '/admin/messages',
  notifications: '/admin/notifications',
} as const;
export const apiUrl = (path: string) => `${apiPrefix}${path}`;
export const postPath = (id: string) => `${apiPaths.adminPosts}/${encodeURIComponent(id)}`;
export const messagePath = (id: string, action: 'read' | 'reply') =>
  `${apiPaths.messages}/${encodeURIComponent(id)}/${action}`;
export const notificationsReadPath = `${apiPaths.notifications}/read`;
