import { useId, useState, type ReactNode } from 'react';

export interface AccordionItem {
  key: string;
  title: ReactNode;
  content: ReactNode;
}

// 1つだけ開く折りたたみ。ライブラリに Accordion が含まれないためブログ側で用意
export function Accordion({ items, defaultOpen }: { items: AccordionItem[]; defaultOpen?: string }) {
  const [open, setOpen] = useState<string | null>(defaultOpen ?? null);
  const baseId = useId();
  return (
    <div className="blog-acc">
      {items.map((item) => {
        const isOpen = open === item.key;
        const panelId = `${baseId}-${item.key}`;
        return (
          <div key={item.key} className={`blog-acc-item${isOpen ? ' is-open' : ''}`}>
            <button
              type="button"
              className="blog-acc-head"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? null : item.key)}
            >
              <span>{item.title}</span>
              <span className="blog-acc-mark" aria-hidden="true">+</span>
            </button>
            <div id={panelId} className="blog-acc-panel" hidden={!isOpen}>
              <div className="blog-acc-body">{item.content}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
