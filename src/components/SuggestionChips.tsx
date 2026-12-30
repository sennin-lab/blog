import type { ReactNode } from 'react';

export interface ChipItem {
  id: string;
  label: ReactNode;
  value?: string;
}

// 候補をチップで並べる。ライブラリに SuggestionChips が含まれないため用意
export function SuggestionChips({ items, onSelect }: { items: ChipItem[]; onSelect: (item: ChipItem) => void }) {
  return (
    <div className="blog-chips">
      {items.map((item) => (
        <button key={item.id} type="button" className="blog-chip" onClick={() => onSelect(item)}>
          {item.label}
        </button>
      ))}
    </div>
  );
}
