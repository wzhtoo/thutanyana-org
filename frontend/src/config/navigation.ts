import type { TranslationKey } from '../i18n/translations';
import type { SectionId } from '../lib/sections';

export interface NavigationItem {
  id: string;
  label: TranslationKey;
  section?: SectionId;
  path?: string;
  children?: readonly NavigationItem[];
}

// One tree supplies desktop, mobile and footer navigation. Keep the original taxonomy.
export const navigation: readonly NavigationItem[] = [
  {
    id: 'home',
    label: 'home',
    section: 'home',
    children: [
      { id: 'about', label: 'about', section: 'about' },
      { id: 'credentials', label: 'credentials', path: '/credentials' },
      { id: 'contact', label: 'contact', section: 'contact' },
    ],
  },
  { id: 'news', label: 'news', path: '/news' },
  {
    id: 'activity',
    label: 'activity',
    children: [
      { id: 'activity-training', label: 'activityTraining', path: '/training' },
      { id: 'activity-services', label: 'activityServices', path: '/services-2' },
      { id: 'activity-consultancy', label: 'activityConsultancy', path: '/consultancy' },
    ],
  },
  {
    id: 'services',
    label: 'services',
    section: 'services',
    children: [
      { id: 'training', label: 'training', path: '/research-training' },
      { id: 'research', label: 'heroLabel', path: '/research-service' },
    ],
  },
  {
    id: 'resources',
    label: 'resources',
    section: 'resources',
    children: [
      { id: 'publications', label: 'publications', path: '/publications-of-thuta-nyana-team' },
      { id: 'knowledge', label: 'knowledge', path: '/sharing-knowledge' },
    ],
  },
  { id: 'careers', label: 'careers', path: '/carrier-opportunities' },
];

function flatten(items: readonly NavigationItem[]): NavigationItem[] {
  return items.flatMap((item) => [item, ...flatten(item.children || [])]);
}
const items = flatten(navigation);
export function navigationItems(ids: string[]) {
  return ids.map((id) => {
    const item = items.find((entry) => entry.id === id);
    if (!item) throw new Error(`Unknown navigation item: ${id}`);
    return item;
  });
}
