import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type NotificationKind = 'info' | 'success' | 'warn' | 'danger';

export interface NotificationItem {
  id: string;
  title: ReactNode;
  /** Optional second line of text. */
  body?: ReactNode;
  /** Pre-formatted time label, e.g. "2分前". Shown as given. */
  time?: string;
  kind?: NotificationKind;
  /** Defaults to false (unread). */
  read?: boolean;
}

export interface NotificationCenterProps {
  items: NotificationItem[];
  /** Called when an item is clicked. Use it to mark the item read and navigate. */
  onItemClick?: (item: NotificationItem) => void;
  /** Called when the "すべて既読" button is pressed. The button is hidden when omitted. */
  onReadAll?: () => void;
  /** Called when an item's × button is pressed. The button is hidden when omitted. */
  onDismiss?: (id: string) => void;
  /** Replace the default content of each row. */
  renderItem?: (item: NotificationItem) => ReactNode;
  /** Replace the bell icon. */
  icon?: ReactNode;
  /** Heading of the panel. */
  title?: ReactNode;
  emptyText?: ReactNode;
  readAllLabel?: ReactNode;
  dismissLabel?: string;
  /** Which edge of the bell the panel aligns to. Default: 'right'. */
  align?: 'left' | 'right';
  className?: string;
}

const DEFAULT_BELL = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8zM10.3 20a1.9 1.9 0 0 0 3.4 0" />
  </svg>
);

/**
 * Notification bell with an unread badge and a panel listing notifications.
 * Unread items are bold with a coloured dot (`kind`). Closes on outside click or Escape,
 * and Escape returns focus to the bell. Items are not nested buttons: the dismiss button sits beside the row.
 */
export function NotificationCenter({
  items,
  onItemClick,
  onReadAll,
  onDismiss,
  renderItem,
  icon,
  title = '通知',
  emptyText = '新しい通知はありません',
  readAllLabel = 'すべて既読',
  dismissLabel = '通知を削除',
  align = 'right',
  className = '',
}: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const unread = items.filter((i) => !i.read).length;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        bellRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={`ui-notif ${className}`.trim()}>
      <button
        ref={bellRef}
        type="button"
        className="ui-notif-bell"
        aria-label={unread > 0 ? `${typeof title === 'string' ? title : '通知'}（未読 ${unread} 件）` : typeof title === 'string' ? title : '通知'}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
      >
        {icon ?? DEFAULT_BELL}
        {unread > 0 && (
          <span key={unread} className="ui-notif-badge" aria-hidden="true">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label={typeof title === 'string' ? title : '通知'}
          className={`ui-notif-panel ui-notif-${align}`}
        >
          <div className="ui-notif-head">
            <span className="ui-notif-title">{title}</span>
            {onReadAll && unread > 0 && (
              <button type="button" className="ui-notif-readall" onClick={onReadAll}>
                {readAllLabel}
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <p className="ui-notif-empty">{emptyText}</p>
          ) : (
            <ul className="ui-notif-list">
              {items.map((item, i) => {
                const kind = item.kind ?? 'info';
                return (
                  <li
                    key={item.id}
                    className={`ui-notif-item ui-notif-k-${kind}${item.read ? '' : ' is-unread'}`}
                    style={{ '--i': i } as CSSProperties}
                  >
                    <button
                      type="button"
                      className="ui-notif-main"
                      onClick={() => onItemClick?.(item)}
                    >
                      {renderItem ? (
                        renderItem(item)
                      ) : (
                        <>
                          <span className="ui-notif-dot" aria-hidden="true" />
                          <span className="ui-notif-text">
                            <span className="ui-notif-item-title">{item.title}</span>
                            {item.body && <span className="ui-notif-body">{item.body}</span>}
                          </span>
                          {item.time && <span className="ui-notif-time">{item.time}</span>}
                        </>
                      )}
                    </button>
                    {onDismiss && (
                      <button
                        type="button"
                        className="ui-notif-x"
                        aria-label={dismissLabel}
                        onClick={() => onDismiss(item.id)}
                      >
                        ×
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
