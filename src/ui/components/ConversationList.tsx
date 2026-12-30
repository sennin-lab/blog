import type { CSSProperties, ReactNode } from 'react';

export interface ConversationItem {
  id: string;
  title: ReactNode;
  /** Items with the same group are listed under one heading (e.g. "今日", "先週"). */
  group?: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface ConversationListProps {
  items: ConversationItem[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  /** Buttons shown on the right of each row, e.g. a menu for rename / delete. */
  renderItemActions?: (item: ConversationItem) => ReactNode;
  /** Replace the default row content. `active` is true for the selected conversation. */
  renderItem?: (item: ConversationItem, active: boolean) => ReactNode;
  emptyText?: ReactNode;
  /** Accessible name of the navigation landmark. */
  label?: string;
  className?: string;
}

/**
 * Sidebar list of conversations, grouped by `group` in the order the groups first appear.
 * Rows are not nested buttons: the main row and the actions are siblings, so actions can hold their own buttons.
 */
export function ConversationList({
  items,
  activeId = null,
  onSelect,
  renderItemActions,
  renderItem,
  emptyText = '会話はまだありません',
  label = '会話一覧',
  className = '',
}: ConversationListProps) {
  if (items.length === 0) {
    return (
      <nav aria-label={label} className={`ui-convlist ${className}`.trim()}>
        <p className="ui-convlist-empty">{emptyText}</p>
      </nav>
    );
  }

  const groups = new Map<string, ConversationItem[]>();
  for (const item of items) {
    const key = item.group ?? '';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }

  return (
    <nav aria-label={label} className={`ui-convlist ${className}`.trim()}>
      {[...groups.entries()].map(([group, groupItems]) => (
        <section key={group || '_'} className="ui-convlist-group">
          {group && <h3 className="ui-convlist-heading">{group}</h3>}
          <ul className="ui-convlist-ul">
            {groupItems.map((item, i) => {
              const active = item.id === activeId;
              return (
                <li
                  key={item.id}
                  className={`ui-convlist-row${active ? ' is-active' : ''}`}
                  style={{ '--i': i } as CSSProperties}
                >
                  <button
                    type="button"
                    className="ui-convlist-main"
                    aria-current={active ? 'true' : undefined}
                    disabled={item.disabled}
                    onClick={() => onSelect?.(item.id)}
                  >
                    {renderItem ? (
                      renderItem(item, active)
                    ) : (
                      <>
                        {item.icon && <span className="ui-convlist-icon">{item.icon}</span>}
                        <span className="ui-convlist-title">{item.title}</span>
                      </>
                    )}
                  </button>
                  {renderItemActions && <div className="ui-convlist-actions">{renderItemActions(item)}</div>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
