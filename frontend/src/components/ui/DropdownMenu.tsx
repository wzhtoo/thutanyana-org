import { useEffect, useRef } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { ClickAwayListener, Grow, MenuList, Paper, Popper, useMediaQuery } from '@mui/material';

/** Anchored menu without a backdrop, scroll lock or modal focus trap. */
export function DropdownMenu({
  id,
  anchorEl,
  focusTarget = anchorEl,
  labelledBy,
  onClose,
  align = 'start',
  className = '',
  children,
}: {
  id: string;
  anchorEl: HTMLElement | null;
  focusTarget?: HTMLElement | null;
  labelledBy: string;
  onClose: () => void;
  align?: 'start' | 'end';
  className?: string;
  children: ReactNode;
}) {
  const open = Boolean(anchorEl);
  const paper = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const wasOpen = useRef(false);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    if (open) trigger.current = focusTarget;
    else if (wasOpen.current && paper.current?.contains(document.activeElement))
      trigger.current?.focus();
    wasOpen.current = open;
  }, [open, focusTarget]);

  useEffect(() => {
    if (!open) return;
    // A responsive header can hide its desktop anchor after a resize/orientation change.
    window.addEventListener('resize', onClose);
    return () => window.removeEventListener('resize', onClose);
  }, [open, onClose]);

  function handleKeyDown(event: KeyboardEvent<HTMLUListElement>) {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      onClose();
      trigger.current?.focus();
    }
  }

  return (
    <Popper
      className="dropdown-popper"
      open={open}
      anchorEl={anchorEl}
      placement={align === 'end' ? 'bottom-end' : 'bottom-start'}
      transition
      modifiers={[
        { name: 'offset', options: { offset: [0, 7] } },
        { name: 'preventOverflow', options: { padding: 12 } },
        { name: 'flip', options: { padding: 12 } },
      ]}
    >
      {({ TransitionProps, placement }) => (
        <Grow
          {...TransitionProps}
          timeout={reducedMotion ? 0 : 130}
          style={{
            transformOrigin: `${align === 'end' ? 'right' : 'left'} ${placement.startsWith('bottom') ? 'top' : 'bottom'}`,
          }}
        >
          <Paper ref={paper} className={`dropdown-paper ${className}`} elevation={0}>
            <ClickAwayListener
              onClickAway={(event) => {
                const target = event.target as Node;
                if (!anchorEl?.contains(target) && !focusTarget?.contains(target)) onClose();
              }}
            >
              <MenuList
                id={id}
                aria-labelledby={labelledBy}
                autoFocusItem={open}
                disablePadding
                onKeyDown={handleKeyDown}
              >
                {children}
              </MenuList>
            </ClickAwayListener>
          </Paper>
        </Grow>
      )}
    </Popper>
  );
}
