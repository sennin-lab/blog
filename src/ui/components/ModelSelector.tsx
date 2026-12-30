import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react';

export interface ModelOption {
  id: string;
  name: ReactNode;
  description?: ReactNode;
  /** Small tag such as "新規" or "高速". */
  badge?: ReactNode;
  disabled?: boolean;
}

export interface ModelSelectorProps {
  models: ModelOption[];
  value: string;
  onChange: (id: string) => void;
  /** Replace the default option content. `selected` is true for the current model. */
  renderOption?: (model: ModelOption, selected: boolean) => ReactNode;
  /** Which side of the trigger the list opens on. Default: 'top' (suits a bottom composer). */
  placement?: 'top' | 'bottom';
  className?: string;
}

/**
 * Model picker for a chat composer. Shows the current model on a trigger button and opens a listbox.
 * Closes on outside click, Escape, or after a choice. Up/Down arrows move between options.
 */
export function ModelSelector({ models, value, onChange, renderOption, placement = 'top', className = '' }: ModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const current = models.find((m) => m.id === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    listRef.current?.querySelector<HTMLButtonElement>('[aria-selected="true"]')?.focus();
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (id: string) => {
    onChange(id);
    setOpen(false);
    triggerRef.current?.focus();
  };

  const onListKey = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const buttons = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    if (buttons.length === 0) return;
    e.preventDefault();
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const next = e.key === 'ArrowDown' ? (idx + 1) % buttons.length : (idx - 1 + buttons.length) % buttons.length;
    buttons[next].focus();
  };

  return (
    <div ref={ref} className={`ui-model ${open ? 'is-open' : ''} ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        className="ui-model-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{current?.name ?? 'モデルを選択'}</span>
        <span className="ui-model-caret" aria-hidden="true" />
      </button>
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          className={`ui-model-list ui-model-${placement}`}
          onKeyDown={onListKey}
        >
          {models.map((m, i) => {
            const selected = m.id === value;
            return (
              <li key={m.id} role="none" style={{ '--i': i } as CSSProperties} className="ui-model-li">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={m.disabled}
                  className={`ui-model-opt${selected ? ' is-selected' : ''}`}
                  onClick={() => choose(m.id)}
                >
                  {renderOption ? (
                    renderOption(m, selected)
                  ) : (
                    <>
                      <span className="ui-model-name">
                        {m.name}
                        {m.badge && <span className="ui-model-badge">{m.badge}</span>}
                      </span>
                      {m.description && <span className="ui-model-desc">{m.description}</span>}
                    </>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
