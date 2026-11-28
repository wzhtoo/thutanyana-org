import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { isSectionId, scrollToSection, sectionIds } from '../lib/sections';
import type { SectionId } from '../lib/sections';

export function useSectionNavigation() {
  const location = useLocation();
  const [active, setActive] = useState<SectionId>('home');
  useEffect(() => {
    if (location.pathname !== '/') {
      window.scrollTo(0, 0);
      return;
    }
    const target = location.hash.slice(1);
    const frame = requestAnimationFrame(() => {
      if (isSectionId(target)) scrollToSection(target);
      else if (!target) window.scrollTo(0, 0);
    });
    return () => cancelAnimationFrame(frame);
  }, [location.pathname, location.hash]);
  useEffect(() => {
    if (location.pathname !== '/') return;
    let frame = 0;
    const update = () => {
      const offset =
        (document.querySelector('.site-header')?.getBoundingClientRect().height || 90) + 140;
      let current: SectionId = 'home';
      for (const id of sectionIds) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= offset) current = id;
      }
      setActive(current);
      frame = 0;
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    const changes = new MutationObserver(queue);
    const main = document.getElementById('main-content');
    if (main) changes.observe(main, { childList: true, subtree: true, characterData: true });
    return () => {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      changes.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [location.pathname]);
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.key === 'Tab') document.documentElement.dataset.keyboard = 'true';
    };
    const pointer = () => {
      delete document.documentElement.dataset.keyboard;
    };
    document.addEventListener('keydown', keyboard);
    document.addEventListener('mousedown', pointer);
    document.addEventListener('touchstart', pointer, { passive: true });
    return () => {
      document.removeEventListener('keydown', keyboard);
      document.removeEventListener('mousedown', pointer);
      document.removeEventListener('touchstart', pointer);
    };
  }, []);
  return active;
}
