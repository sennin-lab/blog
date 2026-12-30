import { useState, type CSSProperties, type ReactNode } from 'react';

export interface SidebarItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  /** Small count or tag shown at the right of the label. Hidden when collapsed. */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface SidebarSection {
  /** Heading for the group. Hidden when collapsed. */
  title?: ReactNode;
  items: SidebarItem[];
}

export interface SidebarProps {
  sections: SidebarSection[];
  activeKey?: string;
  onSelect?: (key: string) => void;
  /** Shown at the top, e.g. a logo. */
  header?: ReactNode;
  /** Shown at the bottom, e.g. the user menu. */
  footer?: ReactNode;
  /** Controlled collapsed state. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Replace the default item content. `active` is true for the current item. */
  renderItem?: (item: SidebarItem, active: boolean) => ReactNode;
  /** Accessible label for the toggle button. */
  toggleLabel?: string;
  /** Accessible name of the navigation landmark. */
  label?: string;
  className?: string;
}

/**
 * App navigation sidebar. It collapses to an icon rail, and collapsed items keep their label
 * as aria-label and tooltip. Items are grouped by section, and `activeKey` marks the current page with aria-current.
 */
export function Sidebar({
  sections,
  activeKey,
  onSelect,
  header,
  footer,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  renderItem,
  toggleLabel = 'サイドバーを開閉',
  label = 'メインナビゲーション',
  className = '',
}: SidebarProps) {
  const [inner, setInner] = useState(defaultCollapsed);
  const isCollapsed = collapsed ?? inner;

  const toggle = () => {
    const next = !isCollapsed;
    if (collapsed === undefined) setInner(next);
    onCollapsedChange?.(next);
  };

  return (
    <nav
      aria-label={label}
      className={`ui-side${isCollapsed ? ' is-collapsed' : ''} ${className}`.trim()}
      style={{ '--side-w': isCollapsed ? '68px' : '248px' } as CSSProperties}
    >
      <div className="ui-side-top">
        {header && <div className="ui-side-header">{header}</div>}
        <button type="button" className="ui-side-toggle" aria-label={toggleLabel} aria-expanded={!isCollapsed} onClick={toggle}>
          <span aria-hidden="true" className="ui-side-toggle-icon" />
        </button>
      </div>

      <div className="ui-side-scroll">
        {sections.map((section, si) => (
          <div key={si} className="ui-side-section">
            {section.title && !isCollapsed && <div className="ui-side-title">{section.title}</div>}
            <ul className="ui-side-list">
              {section.items.map((item, i) => {
                const active = item.key === activeKey;
                return (
                  <li key={item.key} style={{ '--i': i } as CSSProperties}>
                    <button
                      type="button"
                      className={`ui-side-item${active ? ' is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      aria-label={isCollapsed && typeof item.label === 'string' ? item.label : undefined}
                      title={isCollapsed && typeof item.label === 'string' ? item.label : undefined}
                      disabled={item.disabled}
                      onClick={() => onSelect?.(item.key)}
                    >
                      {renderItem ? (
                        renderItem(item, active)
                      ) : (
                        <>
                          {item.icon && <span className="ui-side-icon">{item.icon}</span>}
                          {!isCollapsed && <span className="ui-side-label">{item.label}</span>}
                          {!isCollapsed && item.badge != null && <span className="ui-side-badge">{item.badge}</span>}
                        </>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>

      {footer && <div className="ui-side-footer">{footer}</div>}
    </nav>
  );
}
