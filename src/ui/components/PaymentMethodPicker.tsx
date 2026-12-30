import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface PaymentMethod {
  id: string;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface PaymentMethodPickerProps {
  methods: PaymentMethod[];
  /** Controlled selected id. */
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  /** Replace the default card content. `selected` is true for the chosen method. */
  renderMethod?: (method: PaymentMethod, selected: boolean) => ReactNode;
  /** Extra content shown under the selected method, e.g. the card form. */
  renderDetails?: (method: PaymentMethod) => ReactNode;
  /** Accessible name of the group. */
  label?: string;
  className?: string;
}

/**
 * Radio-style list of payment methods. Each option is a card; the selected one can show its own
 * details panel (for example a card form). Arrow keys move between enabled options.
 */
export function PaymentMethodPicker({
  methods,
  value,
  defaultValue,
  onChange,
  renderMethod,
  renderDetails,
  label = '支払い方法',
  className = '',
}: PaymentMethodPickerProps) {
  const [inner, setInner] = useState(defaultValue ?? methods.find((m) => !m.disabled)?.id ?? '');
  const current = value ?? inner;
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  const select = (id: string) => {
    if (value === undefined) setInner(id);
    onChange?.(id);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const enabled = methods.filter((m) => !m.disabled);
    if (enabled.length === 0) return;
    e.preventDefault();
    const pos = enabled.findIndex((m) => m.id === current);
    const forward = e.key === 'ArrowDown' || e.key === 'ArrowRight';
    const next = enabled[(pos + (forward ? 1 : -1) + enabled.length) % enabled.length];
    select(next.id);
    refs.current[next.id]?.focus();
  };

  return (
    <div className={`ui-pay ${className}`.trim()} role="radiogroup" aria-label={label} onKeyDown={onKeyDown}>
      {methods.map((m) => {
        const selected = m.id === current;
        return (
          <div key={m.id} className={`ui-pay-item${selected ? ' is-selected' : ''}${m.disabled ? ' is-disabled' : ''}`}>
            <button
              ref={(el) => {
                refs.current[m.id] = el;
              }}
              type="button"
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              disabled={m.disabled}
              className="ui-pay-card"
              onClick={() => select(m.id)}
            >
              <span className="ui-pay-radio" aria-hidden="true" />
              {renderMethod ? (
                renderMethod(m, selected)
              ) : (
                <>
                  {m.icon && <span className="ui-pay-icon">{m.icon}</span>}
                  <span className="ui-pay-text">
                    <span className="ui-pay-name">{m.label}</span>
                    {m.description && <span className="ui-pay-desc">{m.description}</span>}
                  </span>
                </>
              )}
            </button>
            {selected && renderDetails && <div className="ui-pay-details">{renderDetails(m)}</div>}
          </div>
        );
      })}
    </div>
  );
}
