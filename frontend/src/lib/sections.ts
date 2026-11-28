import configuration from '../../../shared/config/sections.json';

export const sectionPaths = configuration.paths;
export const sectionAliases = configuration.aliases;
export type SectionId = keyof typeof sectionPaths;
export const sectionIds = Object.keys(sectionPaths) as SectionId[];
export function isSectionId(value: string): value is SectionId {
  return (sectionIds as readonly string[]).includes(value);
}
export function sectionForPath(pathname: string): SectionId | undefined {
  const path = pathname.replace(/\/+$/, '') || '/';
  return sectionIds.find((id) => sectionPaths[id] === path);
}
export function canonicalSectionPath(pathname: string, hash = ''): string | undefined {
  const section = sectionForPath(pathname);
  if (!section) return undefined;
  const legacy = hash.replace(/^#/, '');
  return sectionPaths[isSectionId(legacy) ? legacy : section];
}
export function scrollToSection(section: SectionId) {
  const element = document.getElementById(section);
  if (!element) return;
  const headerHeight = document.querySelector('.site-header')?.getBoundingClientRect().height || 90;
  const top =
    section === 'home'
      ? 0
      : Math.max(0, element.getBoundingClientRect().top + window.pageYOffset - headerHeight - 18);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try {
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  } catch {
    window.scrollTo(0, top);
  }
}
