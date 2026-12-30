import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export interface SearchSuggestion {
  id: string;
  label: ReactNode;
  /** Short text on the right, e.g. a category. */
  hint?: ReactNode;
  /** Text to put in the input when chosen. Defaults to the id. */
  value?: string;
}

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  /** Called on Enter. If a suggestion is highlighted, it is chosen instead. */
  onSubmit?: (value: string) => void;
  /** Called after `delay` ms without typing. Use it for live search. */
  onSearch?: (value: string) => void;
  delay?: number;
  suggestions?: SearchSuggestion[];
  onSelectSuggestion?: (item: SearchSuggestion) => void;
  /** Recent searches, shown when the input is empty and focused. */
  recent?: string[];
  onClearRecent?: () => void;
  onPickRecent?: (text: string) => void;
  loading?: boolean;
  placeholder?: string;
  /** Replace the default suggestion row. */
  renderSuggestion?: (item: SearchSuggestion, active: boolean) => ReactNode;
  emptyText?: ReactNode;
  className?: string;
}

/**
 * Search field with a clear button, live search (debounced), suggestions, and recent searches.
 * Arrow keys move through the list, Enter submits or chooses, and Escape clears the text or closes the list.
 * The input follows the combobox pattern (role, aria-expanded, aria-activedescendant).
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  onSearch,
  delay = 250,
  suggestions = [],
  onSelectSuggestion,
  recent = [],
  onClearRecent,
  onPickRecent,
  loading = false,
  placeholder = '検索',
  renderSuggestion,
  emptyText,
  className = '',
}: SearchBarProps) {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [closed, setClosed] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Debounced live search.
  useEffect(() => {
    if (!onSearch) return;
    const t = window.setTimeout(() => onSearch(value), delay);
    return () => window.clearTimeout(t);
  }, [value, delay, onSearch]);

  // Reopen the list whenever the text changes.
  useEffect(() => {
    setClosed(false);
    setActive(-1);
  }, [value]);

  const showRecent = focused && !closed && value === '' && recent.length > 0;
  const showSuggestions = focused && !closed && value !== '' && (suggestions.length > 0 || !!emptyText);
  const open = showRecent || showSuggestions;
  const listId = `${id}-list`;

  const choose = (item: SearchSuggestion) => {
    onChange(item.value ?? item.id);
    onSelectSuggestion?.(item);
    setClosed(true);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      const count = showSuggestions ? suggestions.length : 0;
      if (count === 0) return;
      e.preventDefault();
      setClosed(false);
      setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % count : (a - 1 + count) % count));
    } else if (e.key === 'Enter') {
      if (showSuggestions && active >= 0) {
        e.preventDefault();
        choose(suggestions[active]);
      } else {
        onSubmit?.(value);
        setClosed(true);
      }
    } else if (e.key === 'Escape') {
      if (open) {
        setClosed(true);
      } else if (value) {
        onChange('');
      }
    }
  };

  return (
    <div ref={ref} className={`ui-search ${className}`.trim()}>
      <div className={`ui-search-box${focused ? ' is-focused' : ''}`}>
        <svg className="ui-search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="search"
          role="combobox"
          className="ui-search-input"
          placeholder={placeholder}
          value={value}
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={showSuggestions && active >= 0 ? `${id}-opt-${active}` : undefined}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            // Delay so that a click on a list item still registers before the list closes.
            window.setTimeout(() => setFocused(false), 120);
          }}
          onKeyDown={onKeyDown}
        />
        {loading && <span className="ui-search-spin" aria-label="検索中" role="status" />}
        {value && !loading && (
          <button type="button" className="ui-search-clear" aria-label="検索語を消去" onClick={() => onChange('')}>
            ×
          </button>
        )}
      </div>

      {open && (
        <ul id={listId} role="listbox" className="ui-search-list">
          {showRecent && (
            <>
              <li role="presentation" className="ui-search-head">
                <span>最近の検索</span>
                {onClearRecent && (
                  <button type="button" className="ui-search-link" onMouseDown={(e) => e.preventDefault()} onClick={onClearRecent}>
                    履歴を消去
                  </button>
                )}
              </li>
              {recent.map((r) => (
                <li key={r} role="option" aria-selected={false} className="ui-search-opt" onMouseDown={(e) => e.preventDefault()} onClick={() => onPickRecent?.(r)}>
                  <span>{r}</span>
                </li>
              ))}
            </>
          )}
          {showSuggestions && suggestions.length === 0 && <li role="presentation" className="ui-search-empty">{emptyText}</li>}
          {showSuggestions &&
            suggestions.map((s, i) => (
              <li
                key={s.id}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                className={`ui-search-opt${i === active ? ' is-active' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => choose(s)}
              >
                {renderSuggestion ? (
                  renderSuggestion(s, i === active)
                ) : (
                  <>
                    <span className="ui-search-opt-label">{s.label}</span>
                    {s.hint && <span className="ui-search-opt-hint">{s.hint}</span>}
                  </>
                )}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
