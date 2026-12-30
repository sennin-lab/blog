import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface TabItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  /** Shown when this tab is active. */
  content?: ReactNode;
}

export interface TabsProps {
  items: TabItem[];
  /** Controlled active key. */
  value?: string;
  /** Initial key when uncontrolled. Defaults to the first item. */
  defaultValue?: string;
  onChange?: (key: string) => void;
  /** Replace the default tab button. `active` is true for the selected tab. */
  renderTab?: (item: TabItem, active: boolean) => ReactNode;
  className?: string;
}

/**
 * Tab strip with a sliding underline and a panel for the active tab.
 * Arrow keys, Home and End move between enabled tabs (roving focus).
 * Use Segmented for a toggle. Use Tabs when each option has its own content.
 */
export function Tabs({ items, value, defaultValue, onChange, renderTab, className = '' }: TabsProps) {
  const baseId = useId();
  const [inner, setInner] = useState(defaultValue ?? items[0]?.key ?? '');
  const current = value ?? inner;
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const activeIndex = Math.max(0, items.findIndex((i) => i.key === current));
  const activeItem = items.find((i) => i.key === current);

  const select = (key: string) => {
    if (value === undefined) setInner(key);
    onChange?.(key);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const enabled = items.filter((i) => !i.disabled);
    if (enabled.length === 0) return;
    const pos = enabled.findIndex((i) => i.key === current);
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = (pos + 1) % enabled.length;
    else if (e.key === 'ArrowLeft') next = (pos - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = enabled.length - 1;
    if (next === null) return;
    e.preventDefault();
    const target = enabled[next];
    select(target.key);
    buttonRefs.current[target.key]?.focus();
  };

  return (
    <div className={`ui-tabs ${className}`.trim()}>
      <div className="ui-tabs-list" role="tablist" onKeyDown={onKeyDown}>
        <span
          className="ui-tabs-ind"
          style={{
            width: `${100 / items.length}%`,
            transform: `translateX(${activeIndex * 100}%)`,
          }}
        />
        {items.map((item) => {
          const active = item.key === current;
          return (
            <button
              key={item.key}
              ref={(el) => {
                buttonRefs.current[item.key] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${item.key}`}
              aria-selected={active}
              aria-controls={`${baseId}-panel`}
              tabIndex={active ? 0 : -1}
              disabled={item.disabled}
              className={`ui-tabs-tab${active ? ' is-active' : ''}`}
              onClick={() => select(item.key)}
            >
              {renderTab ? (
                renderTab(item, active)
              ) : (
                <>
                  {item.icon && <span className="ui-tabs-icon">{item.icon}</span>}
                  <span>{item.label}</span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <div
        className="ui-tabs-panel"
        role="tabpanel"
        id={`${baseId}-panel`}
        aria-labelledby={activeItem ? `${baseId}-tab-${activeItem.key}` : undefined}
        key={current}
      >
        {activeItem?.content}
      </div>
    </div>
  );
}
