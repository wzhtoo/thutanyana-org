export const sectionIds = ['home', 'about', 'services', 'resources', 'contact'] as const;
export type SectionId = (typeof sectionIds)[number];
export function isSectionId(value: string): value is SectionId {
  return (sectionIds as readonly string[]).includes(value);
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
