import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Modal } from './Modal';
import { Button } from './Button';

export interface TermsModalProps {
  open: boolean;
  /** Dialog heading. Default: 利用規約. */
  title?: ReactNode;
  /** Shown under the title, e.g. "バージョン 2.1 · 2026年12月1日更新". */
  meta?: ReactNode;
  /** The terms text. Pass the real document here; the component does not supply legal text. */
  children: ReactNode;
  /** Label next to the checkbox. */
  checkboxLabel?: ReactNode;
  acceptLabel?: ReactNode;
  declineLabel?: ReactNode;
  /** Require the reader to scroll to the end before agreeing. Default: true. */
  requireScroll?: boolean;
  onAccept: () => void;
  /** Called on decline, the × button, or Escape. Backdrop clicks do nothing, so an accidental click cannot dismiss the terms. */
  onDecline?: () => void;
  className?: string;
}

/**
 * Terms-of-service dialog. The accept button stays disabled until the reader has scrolled to the end
 * (when `requireScroll` is on) and ticked the agreement checkbox. Backdrop clicks are ignored.
 * State resets each time the dialog opens.
 */
export function TermsModal({
  open,
  title = '利用規約',
  meta,
  children,
  checkboxLabel = '利用規約に同意します',
  acceptLabel = '同意して続ける',
  declineLabel = '同意しない',
  requireScroll = true,
  onAccept,
  onDecline,
  className = '',
}: TermsModalProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [reachedEnd, setReachedEnd] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const checkEnd = () => {
    const el = scrollRef.current;
    if (!el) return;
    if (el.scrollHeight - el.scrollTop - el.clientHeight <= 4) setReachedEnd(true);
  };

  // Reset on open, and check whether the text is short enough to need no scrolling.
  useEffect(() => {
    if (!open) return;
    setAgreed(false);
    setReachedEnd(false);
    checkEnd();
  }, [open]);

  const canAccept = agreed && (!requireScroll || reachedEnd);

  return (
    <Modal
      open={open}
      onClose={() => onDecline?.()}
      closeOnBackdrop={false}
      size="lg"
      title={title}
      className={`ui-terms ${className}`.trim()}
      footer={
        <>
          <Button variant="ghost" onClick={() => onDecline?.()}>
            {declineLabel}
          </Button>
          <Button onClick={onAccept} disabled={!canAccept}>
            {acceptLabel}
          </Button>
        </>
      }
    >
      {meta && <div className="ui-terms-meta">{meta}</div>}
      <div ref={scrollRef} className="ui-terms-scroll" onScroll={checkEnd} tabIndex={0} aria-label="利用規約の本文">
        {children}
      </div>
      {requireScroll && !reachedEnd && <p className="ui-terms-hint">最後まで読むと同意できます。</p>}
      <label className="ui-terms-check">
        <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
        <span>{checkboxLabel}</span>
      </label>
    </Modal>
  );
}
