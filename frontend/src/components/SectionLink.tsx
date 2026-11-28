import { forwardRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { LinkProps } from 'react-router-dom';
import { scrollToSection } from '../lib/sections';
import type { SectionId } from '../lib/sections';

type Props = Omit<LinkProps, 'to'> & { section: SectionId };
export const SectionLink = forwardRef<HTMLAnchorElement, Props>(function SectionLink(
  { section, onClick, ...props },
  ref,
) {
  const location = useLocation();
  return (
    <Link
      ref={ref}
      {...props}
      to={`/#${section}`}
      onClick={(event) => {
        onClick?.(event);
        if (
          event.defaultPrevented ||
          event.button !== 0 ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey
        )
          return;
        // Clicking Home (or the current section) again must still move the viewport.
        if (location.pathname === '/' && location.hash === `#${section}`) {
          event.preventDefault();
          scrollToSection(section);
        }
      }}
    />
  );
});
