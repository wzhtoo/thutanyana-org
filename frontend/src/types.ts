import type { Locale, Translation, PostStatus } from '../../shared/contracts/content';
export type { Locale, Translation } from '../../shared/contracts/content';
export interface Post extends Translation {
  id: string;
  slug: string;
  coverImage: string;
  category: string;
  locale: string;
  status?: PostStatus;
  tags?: string[];
  translations?: Partial<Record<Locale, Translation>>;
  publishedAt: string | null;
  updatedAt?: string;
  sourceUrl?: string | null;
}
export interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  createdAt: string;
  readAt: string | null;
  replies: { id: string; body: string; status: string; createdAt: string }[];
}
export interface Notification {
  id: string;
  title: string;
  messageId: string | null;
  createdAt: string;
  readAt: string | null;
}
