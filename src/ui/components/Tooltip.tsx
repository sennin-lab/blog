import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export type TooltipPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  /** Text or any node shown in the bubble. */
  content: ReactNode;
  /** The trigger element. Shows on hover and on keyboard focus. */
  children: ReactNode;
  placement?: TooltipPlacement;
  /** Delay before showing, in milliseconds. */
  delay?: number;
  className?: string;
}

/**
 * Hint bubble for a trigger. Appears on hover or focus after `delay`,
 * hides on leave or blur, and closes on Escape. The bubble is positioned
 * relative to the wrapper, so the wrapper needs room for it.
 */
export function Tooltip({ content, children, placement = 'top', delay = 300, className = '' }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();

  const show = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hide();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <span
      className={`ui-tip-wrap ${className}`.trim()}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {children}
      <span role="tooltip" id={id} className={`ui-tip ui-tip-${placement}${open ? ' is-open' : ''}`}>
        {content}
      </span>
    </span>
  );
}
