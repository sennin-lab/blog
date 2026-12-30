import { useId, useState, type ReactNode } from 'react';

export interface AccordionItem {
  key: string;
  title: ReactNode;
  content: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** 'single' keeps one panel open at a time. 'multiple' allows any number. */
  type?: 'single' | 'multiple';
  /** Controlled open keys. */
  value?: string[];
  /** Initially open keys when uncontrolled. */
  defaultValue?: string[];
  onChange?: (keys: string[]) => void;
  /** Replace the default header. `open` is true when the panel is expanded. */
  renderTitle?: (item: AccordionItem, open: boolean) => ReactNode;
  className?: string;
}

/**
 * Collapsible sections. The panel animates its height with grid-template-rows.
 * Closed content is hidden from keyboard focus and screen readers.
 */
export function Accordion({
  items,
  type = 'single',
  value,
  defaultValue = [],
  onChange,
  renderTitle,
  className = '',
}: AccordionProps) {
  const baseId = useId();
  const [inner, setInner] = useState<string[]>(defaultValue);
  const openKeys = value ?? inner;

  const toggle = (key: string) => {
    const isOpen = openKeys.includes(key);
    const next = isOpen
      ? openKeys.filter((k) => k !== key)
      : type === 'single'
        ? [key]
        : [...openKeys, key];
    if (value === undefined) setInner(next);
    onChange?.(next);
  };

  return (
    <div className={`ui-acc ${className}`.trim()}>
      {items.map((item) => {
        const open = openKeys.includes(item.key);
        const headerId = `${baseId}-h-${item.key}`;
        const panelId = `${baseId}-p-${item.key}`;
        return (
          <div key={item.key} className={`ui-acc-item${open ? ' is-open' : ''}`}>
            <h3 className="ui-acc-heading">
              <button
                type="button"
                id={headerId}
                className="ui-acc-trigger"
                aria-expanded={open}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => toggle(item.key)}
              >
                {renderTitle ? (
                  renderTitle(item, open)
                ) : (
                  <>
                    {item.icon && <span className="ui-acc-icon">{item.icon}</span>}
                    <span className="ui-acc-title">{item.title}</span>
                  </>
                )}
                <span className="ui-acc-chevron" aria-hidden="true" />
              </button>
            </h3>
            <div className="ui-acc-panel" id={panelId} role="region" aria-labelledby={headerId}>
              <div className="ui-acc-inner">
                <div className="ui-acc-content">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
