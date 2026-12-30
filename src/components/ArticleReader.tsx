import { useRef, useState, type CSSProperties, type ReactNode } from 'react';

export interface ReaderSection {
  id: string;
  heading: string;
  body: ReactNode;
}

export interface ArticleReaderProps {
  title: string;
  tag?: string;
  cover?: string;
  author?: { name: string; color: string };
  date?: string;
  readMinutes?: number;
  sections: ReaderSection[];
  tocLabel?: string;
  className?: string;
}

// 長文記事ビュー。読了の進捗バー、目次（現在位置をハイライト）つき。親に高さが必要
export function ArticleReader({ title, tag, cover, author, date, readMinutes, sections, tocLabel = '目次', className = '' }: ArticleReaderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const nodes = useRef<Record<string, HTMLElement | null>>({});
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(sections[0]?.id ?? null);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 1);
    let current = sections[0]?.id ?? null;
    for (const s of sections) {
      const node = nodes.current[s.id];
      if (node && node.offsetTop - el.scrollTop <= 120) current = s.id;
    }
    setActiveId(current);
  };

  const jumpTo = (id: string) => {
    const el = scrollRef.current;
    const node = nodes.current[id];
    if (!el || !node) return;
    el.scrollTo({ top: node.offsetTop - 24, behavior: 'smooth' });
  };

  return (
    <div className={`blog-reader ${className}`.trim()}>
      <div className="blog-reader-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      <div ref={scrollRef} className="blog-reader-scroll" onScroll={onScroll}>
        {cover && <div className="blog-reader-cover" style={{ background: cover }} />}
        <div className="blog-reader-layout">
          <article className="blog-reader-article">
            <header className="blog-reader-head">
              {tag && <span className="ui-art-tag">{tag}</span>}
              <h1 className="blog-reader-title">{title}</h1>
              {(author || date || readMinutes !== undefined) && (
                <div className="ui-art-meta">
                  {author && (
                    <>
                      <span className="ui-av-sm" style={{ background: author.color }} aria-hidden="true">
                        {author.name.charAt(0)}
                      </span>
                      <span>{author.name}</span>
                    </>
                  )}
                  {date && <span>・ {date}</span>}
                  {readMinutes !== undefined && <span>・ {readMinutes}分で読めます</span>}
                </div>
              )}
            </header>
            {sections.map((s, i) => (
              <section
                key={s.id}
                id={s.id}
                ref={(el) => {
                  nodes.current[s.id] = el;
                }}
                className="blog-reader-section"
                style={{ '--i': i } as CSSProperties}
              >
                <h2 className="blog-reader-h2">{s.heading}</h2>
                <div className="blog-reader-body">{s.body}</div>
              </section>
            ))}
          </article>

          {sections.length > 0 && (
            <nav className="blog-reader-toc" aria-label={tocLabel}>
              <div className="blog-reader-toc-title">{tocLabel}</div>
              <ol>
                {sections.map((s) => (
                  <li key={s.id}>
                    <a
                      href={`#${s.id}`}
                      aria-current={s.id === activeId ? 'location' : undefined}
                      className={s.id === activeId ? 'is-active' : undefined}
                      onClick={(e) => {
                        e.preventDefault();
                        jumpTo(s.id);
                      }}
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </div>
      </div>
    </div>
  );
}
