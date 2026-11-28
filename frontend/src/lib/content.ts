import snapshot from '../../../shared/content/wordpress.json';
import type { Post, Locale } from '../types';
export const content = snapshot;
export const originalPosts = snapshot.posts as Post[];
export function localizedPost(post: Post, locale: Locale): Post {
  const translated = post.translations?.[locale];
  return translated?.title && translated.content ? { ...post, ...translated, locale } : post;
}
export function dateLabel(value: string | null | undefined, locale: Locale = 'en') {
  if (!value) return '';
  return new Date(value).toLocaleDateString(
    locale === 'my' ? 'my-MM' : locale === 'zh' ? 'zh-CN' : 'en-GB',
    { day: 'numeric', month: 'short', year: 'numeric' },
  );
}
export const heroImage = '/media/wordpress/IMG_20190829_131210-scaled.jpg';
export const workshopImage = '/media/wordpress/2019/09/23.jpg';
