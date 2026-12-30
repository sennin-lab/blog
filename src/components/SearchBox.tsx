import { useEffect, useState, type KeyboardEvent } from 'react';

export interface SearchSuggestion {
  id: string;
  label: string;
  hint?: string;
}

export interface SearchBoxProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  onSelectSuggestion: (item: SearchSuggestion) => void;
  suggestions: SearchSuggestion[];
  recent: string[];
  onClearRecent: () => void;
  onPickRecent: (text: string) => void;
  placeholder?: string;
  emptyText?: string;
  className?: string;
}

// ブログ用の検索欄。候補・最近の検索・矢印キー操作に対応
export function SearchBox({
  value,
  onChange,
  onSubmit,
  onSelectSuggestion,
  suggestions,
  recent,
  onClearRecent,
  onPickRecent,
  placeholder = '検索',
  emptyText = '一致する候補がありません',
  className = '',
}: SearchBoxProps) {
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    setActive(-1);
    setClosed(false);
  }, [value]);

  const showRecent = focused && !closed && value === '' && recent.length > 0;
  const showSuggest = focused && !closed && value !== '';
  const open = showRecent || showSuggest;

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      if (!showSuggest || suggestions.length === 0) return;
      e.preventDefault();
      setActive((a) => (e.key === 'ArrowDown' ? (a + 1) % suggestions.length : (a - 1 + suggestions.length) % suggestions.length));
    } else if (e.key === 'Enter') {
      if (showSuggest && active >= 0) {
        e.preventDefault();
        const s = suggestions[active];
        onChange(s.label);
        onSelectSuggestion(s);
        setClosed(true);
      } else {
        onSubmit(value);
        setClosed(true);
      }
    } else if (e.key === 'Escape') {
      if (open) setClosed(true);
      else if (value) onChange('');
    }
  };

  return (
    <div className={`blog-search ${className}`.trim()}>
      <div className={`blog-search-box${focused ? ' is-focused' : ''}`}>
        <svg className="blog-search-icon" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          type="search"
          className="blog-search-input"
          placeholder={placeholder}
          value={value}
          aria-expanded={open}
          aria-autocomplete="list"
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => window.setTimeout(() => setFocused(false), 120)}
          onKeyDown={onKeyDown}
        />
      </div>

      {open && (
        <ul className="blog-search-list" role="listbox">
          {showRecent && (
            <>
              <li className="blog-search-head">
                <span>最近の検索</span>
                <button type="button" className="blog-link-btn" onMouseDown={(e) => e.preventDefault()} onClick={onClearRecent}>
                  履歴を消去
                </button>
              </li>
              {recent.map((r) => (
                <li key={r} role="option" aria-selected={false} className="blog-search-opt" onMouseDown={(e) => e.preventDefault()} onClick={() => onPickRecent(r)}>
                  {r}
                </li>
              ))}
            </>
          )}
          {showSuggest && suggestions.length === 0 && <li className="blog-search-empty">{emptyText}</li>}
          {showSuggest &&
            suggestions.map((s, i) => (
              <li
                key={s.id}
                role="option"
                aria-selected={i === active}
                className={`blog-search-opt${i === active ? ' is-active' : ''}`}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setActive(i)}
                onClick={() => {
                  onChange(s.label);
                  onSelectSuggestion(s);
                  setClosed(true);
                }}
              >
                <span>{s.label}</span>
                {s.hint && <span className="blog-search-hint">{s.hint}</span>}
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
