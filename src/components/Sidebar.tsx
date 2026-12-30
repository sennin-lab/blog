import type { ReactNode } from 'react';

export interface NavItem {
  key: string;
  label: string;
  badge?: number;
  icon?: ReactNode;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export interface SidebarProps {
  sections: NavSection[];
  activeKey?: string;
  onSelect: (key: string) => void;
  header?: ReactNode;
  footer?: ReactNode;
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
}

// ブログ用のサイドナビ（折りたたみでアイコンのみ表示）
export function Sidebar({ sections, activeKey, onSelect, header, footer, collapsed, onCollapsedChange }: SidebarProps) {
  return (
    <nav className={`blog-side${collapsed ? ' is-collapsed' : ''}`} aria-label="メインナビゲーション">
      <div className="blog-side-top">
        {header && <div className="blog-side-header">{header}</div>}
        <button
          type="button"
          className="blog-side-toggle"
          aria-label="サイドバーを開閉"
          aria-expanded={!collapsed}
          onClick={() => onCollapsedChange(!collapsed)}
        >
          {collapsed ? '»' : '«'}
        </button>
      </div>
      <div className="blog-side-scroll">
        {sections.map((section, si) => (
          <div key={si} className="blog-side-section">
            {section.title && !collapsed && <div className="blog-side-title">{section.title}</div>}
            <ul className="blog-side-list">
              {section.items.map((item) => {
                const active = item.key === activeKey;
                return (
                  <li key={item.key}>
                    <button
                      type="button"
                      className={`blog-side-item${active ? ' is-active' : ''}`}
                      aria-current={active ? 'page' : undefined}
                      aria-label={collapsed ? item.label : undefined}
                      title={collapsed ? item.label : undefined}
                      onClick={() => onSelect(item.key)}
                    >
                      {item.icon && <span className="blog-side-icon">{item.icon}</span>}
                      {!collapsed && <span className="blog-side-label">{item.label}</span>}
                      {!collapsed && item.badge !== undefined && <span className="blog-side-badge">{item.badge}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      {footer && <div className="blog-side-footer">{footer}</div>}
    </nav>
  );
}
