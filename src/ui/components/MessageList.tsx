import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface MessageListProps {
  children?: ReactNode;
  /** Distance from the bottom, in px, that still counts as "at the bottom". Default: 80. */
  threshold?: number;
  /** Label for the button that jumps to the newest message. */
  jumpLabel?: ReactNode;
  className?: string;
}

/**
 * Scrollable message container. While the user is at the bottom it follows new content.
 * If they scroll up, it stops following and shows a "jump to latest" button.
 * Give it the full list of messages as children so it re-checks on every render.
 */
export function MessageList({ children, threshold = 80, jumpLabel = '最新へ', className = '' }: MessageListProps) {
  const ref = useRef<HTMLDivElement>(null);
  const stuck = useRef(true);
  const [showJump, setShowJump] = useState(false);

  const isNearBottom = (el: HTMLElement) => el.scrollHeight - el.scrollTop - el.clientHeight <= threshold;

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    stuck.current = isNearBottom(el);
    setShowJump(!stuck.current);
  };

  // Runs after each render: keep the view pinned to the bottom while the user is following along.
  useEffect(() => {
    const el = ref.current;
    if (el && stuck.current) el.scrollTop = el.scrollHeight;
  });

  const jump = () => {
    const el = ref.current;
    if (!el) return;
    stuck.current = true;
    setShowJump(false);
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  return (
    <div className={`ui-msglist ${className}`.trim()}>
      <div ref={ref} className="ui-msglist-scroll" onScroll={onScroll} role="log" aria-live="polite">
        {children}
      </div>
      <button
        type="button"
        className={`ui-msglist-jump${showJump ? ' is-visible' : ''}`}
        onClick={jump}
        tabIndex={showJump ? 0 : -1}
        aria-hidden={!showJump}
      >
        <span aria-hidden="true">↓</span>
        {jumpLabel}
      </button>
    </div>
  );
}
