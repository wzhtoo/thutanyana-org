import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** Progressive enhancement: unsupported browsers and reduced-motion users see static content. */
export function MotionEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const observed = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.setAttribute('data-visible', 'true');
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' },
    );
    const observe = () => {
      for (const element of document.querySelectorAll(
        '[data-reveal]:not([data-visible="true"]):not([data-motion-observed])',
      )) {
        element.setAttribute('data-motion-observed', 'true');
        observed.add(element);
        observer.observe(element);
      }
    };
    document.documentElement.dataset.motion = 'ready';
    observe();
    const mutations = new MutationObserver(observe);
    mutations.observe(document.getElementById('root')!, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      for (const element of observed) element.removeAttribute('data-motion-observed');
      delete document.documentElement.dataset.motion;
    };
  }, [pathname]);
  return null;
}
