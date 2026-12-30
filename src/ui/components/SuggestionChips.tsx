import type { CSSProperties, ReactNode } from 'react';

export interface SuggestionItem {
  id: string;
  label: ReactNode;
  icon?: ReactNode;
  /** Text to send or insert. Passed back in onSelect. Defaults to the id. */
  value?: string;
}

export interface SuggestionChipsProps {
  items: SuggestionItem[];
  onSelect: (item: SuggestionItem) => void;
  /** Replace the default chip content. */
  renderChip?: (item: SuggestionItem) => ReactNode;
  disabled?: boolean;
  className?: string;
}

/** Row of suggested prompts shown above an empty chat. Chips fade in one after another. */
export function SuggestionChips({ items, onSelect, renderChip, disabled = false, className = '' }: SuggestionChipsProps) {
  return (
    <div className={`ui-chips ${className}`.trim()} role="list">
      {items.map((item, i) => (
        <button
          key={item.id}
          type="button"
          role="listitem"
          className="ui-chip-suggest"
          style={{ '--i': i } as CSSProperties}
          disabled={disabled}
          onClick={() => onSelect(item)}
        >
          {renderChip ? (
            renderChip(item)
          ) : (
            <>
              {item.icon && <span className="ui-chip-icon">{item.icon}</span>}
              <span>{item.label}</span>
            </>
          )}
        </button>
      ))}
    </div>
  );
}
