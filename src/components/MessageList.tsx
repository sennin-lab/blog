import { useEffect, useRef, type ReactNode } from 'react';

// 新しいメッセージが来たら末尾へスクロールする一覧。ライブラリに MessageList が含まれないため用意
export function MessageList({ children, className = '' }: { children?: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  });
  return (
    <div ref={ref} className={`blog-msglist ${className}`.trim()} role="log" aria-live="polite">
      {children}
    </div>
  );
}
