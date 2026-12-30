import { useRef, useState, type CSSProperties, type ReactNode } from 'react';

export interface ArticleSection {
  id: string;
  /** Heading text. Also used as the table-of-contents label. */
  heading: ReactNode;
  body: ReactNode;
}

export interface ArticleReaderProps {
  title: ReactNode;
  tag?: ReactNode;
  /** CSS background for the cover band. Omit for no cover. */
  cover?: string;
  author?: { name: string; color: string };
  date?: string;
  readMinutes?: number;
  sections: ArticleSection[];
  /** Shown in the top bar. The bar is hidden when omitted. */
  onBack?: () => void;
  backLabel?: ReactNode;
  /** Table of contents title. */
  tocLabel?: ReactNode;
  /** Hide the table of contents. Default: false. */
  hideToc?: boolean;
  className?: string;
}

/**
 * Long-form article view. The page scrolls inside this component, so give it a height (e.g. 100% of its parent).
 * It shows a reading progress bar, a table of contents built from `sections`, and highlights the section in view.
 */
export function ArticleReader({
  title,
  tag,
  cover,
  author,
  date,
  readMinutes,
  sections,
  onBack,
  backLabel = '戻る',
  tocLabel = '目次',
  hideToc = false,
  className = '',
}: ArticleReaderProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(sections[0]?.id ?? null);

  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const max = el.scrollHeight - el.clientHeight;
    setProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 1);

    // The last section whose top has reached the reading line (120px from the top) is the active one.
    let current = sections[0]?.id ?? null;
    for (const s of sections) {
      const node = sectionRefs.current[s.id];
      if (node && node.offsetTop - el.scrollTop <= 120) current = s.id;
    }
    setActiveId(current);
  };

  const jumpTo = (id: string) => {
    const el = scrollRef.current;
    const node = sectionRefs.current[id];
    if (!el || !node) return;
    el.scrollTo({ top: node.offsetTop - 24, behavior: 'smooth' });
  };

  return (
    <div className={`ui-reader ${className}`.trim()}>
      <div className="ui-reader-progress" style={{ transform: `scaleX(${progress})` }} aria-hidden="true" />
      {onBack && (
        <div className="ui-reader-bar">
          <button type="button" className="ui-reader-back" onClick={onBack}>
            ← {backLabel}
          </button>
        </div>
      )}
      <div ref={scrollRef} className="ui-reader-scroll" onScroll={onScroll}>
        {cover && <div className="ui-reader-cover" style={{ background: cover }} />}
        <div className="ui-reader-layout">
          <article className="ui-reader-article">
            <header className="ui-reader-head">
              {tag && <span className="ui-art-tag">{tag}</span>}
              <h1 className="ui-reader-title">{title}</h1>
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
                  sectionRefs.current[s.id] = el;
                }}
                className="ui-reader-section"
                style={{ '--i': i } as CSSProperties}
              >
                <h2 className="ui-reader-h2">{s.heading}</h2>
                <div className="ui-reader-body">{s.body}</div>
              </section>
            ))}
          </article>

          {!hideToc && sections.length > 0 && (
            <nav className="ui-reader-toc" aria-label={typeof tocLabel === 'string' ? tocLabel : '目次'}>
              <div className="ui-reader-toc-title">{tocLabel}</div>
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
