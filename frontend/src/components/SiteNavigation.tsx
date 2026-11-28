import { forwardRef, useId, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button, Collapse, IconButton, MenuItem } from '@mui/material';
import ExpandMoreRounded from '@mui/icons-material/ExpandMoreRounded';
import ChevronRightRounded from '@mui/icons-material/ChevronRightRounded';
import { DropdownMenu } from './ui/DropdownMenu';
import { navigation, type NavigationItem } from '../config/navigation';
import { SectionLink } from './SectionLink';
import { usePreferences } from '../theme/Preferences';
import type { SectionId } from '../lib/sections';
import { sectionForPath } from '../lib/sections';

type NavigationLinkProps = ComponentPropsWithoutRef<'a'> & { item: NavigationItem };
export const NavigationLink = forwardRef<HTMLAnchorElement, NavigationLinkProps>(
  function NavigationLink({ item, children, ...props }, ref) {
    if (item.section)
      return (
        <SectionLink ref={ref} section={item.section} {...props}>
          {children}
        </SectionLink>
      );
    return (
      <Link ref={ref} to={item.path || '/'} {...props}>
        {children}
      </Link>
    );
  },
);

function NavigationGroup({
  item,
  active,
  mobile,
  onNavigate,
}: {
  item: NavigationItem;
  active: SectionId;
  mobile: boolean;
  onNavigate?: () => void;
}) {
  const { t } = usePreferences();
  const location = useLocation();
  const id = useId();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [expanded, setExpanded] = useState(false);
  const selected = (entry: NavigationItem): boolean =>
    Boolean(entry.section && sectionForPath(location.pathname) && active === entry.section) ||
    Boolean(entry.path && location.pathname === entry.path) ||
    Boolean(entry.children?.some(selected));
  const isSelected = selected(item);
  const open = mobile ? expanded : Boolean(anchor);
  const close = () => {
    setAnchor(null);
    setExpanded(false);
    onNavigate?.();
  };
  function toggle(event: React.MouseEvent<HTMLElement>) {
    if (mobile) setExpanded((value) => !value);
    else setAnchor(anchor === event.currentTarget ? null : event.currentTarget);
  }
  const triggerProps = {
    'aria-controls': open ? `${id}-submenu` : undefined,
    'aria-expanded': open,
    'aria-haspopup': mobile ? undefined : ('menu' as const),
    onClick: toggle,
    onKeyDown: (event: React.KeyboardEvent<HTMLElement>) => {
      if (event.key === 'ArrowDown' && !mobile) {
        event.preventDefault();
        setAnchor(event.currentTarget);
      }
    },
  };
  return (
    <div className={`navigation-group${isSelected ? ' is-active' : ''}`}>
      <div className="navigation-row">
        {item.section || item.path ? (
          <NavigationLink
            item={item}
            onClick={close}
            aria-current={isSelected ? 'location' : undefined}
          >
            {t(item.label)}
          </NavigationLink>
        ) : (
          <Button className="navigation-label" {...triggerProps}>
            {t(item.label)}
          </Button>
        )}
        {item.children && (
          <IconButton
            className="submenu-trigger"
            size="small"
            id={`${id}-trigger`}
            aria-label={`${t('menu')}: ${t(item.label)}`}
            {...triggerProps}
          >
            <ExpandMoreRounded className={open ? 'is-open' : ''} />
          </IconButton>
        )}
      </div>
      {item.children &&
        (mobile ? (
          <Collapse in={expanded} unmountOnExit>
            <div className="mobile-submenu" id={`${id}-submenu`}>
              {item.children.map((child) => (
                <NavigationLink key={child.id} item={child} onClick={close}>
                  {t(child.label)}
                </NavigationLink>
              ))}
            </div>
          </Collapse>
        ) : (
          <DropdownMenu
            id={`${id}-submenu`}
            anchorEl={anchor?.parentElement || null}
            focusTarget={anchor}
            labelledBy={`${id}-trigger`}
            onClose={() => setAnchor(null)}
            className="navigation-menu"
          >
            {item.children.map((child) => (
              <MenuItem
                component={NavigationLink}
                item={child}
                key={child.id}
                onClick={close}
                selected={selected(child)}
              >
                <span className="dropdown-label">{t(child.label)}</span>
                <ChevronRightRounded className="dropdown-item-arrow" />
              </MenuItem>
            ))}
          </DropdownMenu>
        ))}
    </div>
  );
}

export function SiteNavigation({
  active,
  mobile = false,
  onNavigate,
}: {
  active: SectionId;
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <nav className={mobile ? 'mobile-nav' : 'desktop-nav'} aria-label="Main navigation">
      {navigation.map((item) => (
        <NavigationGroup
          key={item.id}
          item={item}
          active={active}
          mobile={mobile}
          onNavigate={onNavigate}
        />
      ))}
    </nav>
  );
}
