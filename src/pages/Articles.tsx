import { useMemo, useState } from 'react';
import { Article, Tabs, Segmented, TagInput, Pagination, EmptyState, Button } from '../ui';
import { sortedPosts, formatDate, type Post } from '../posts';
import { CATEGORIES, SITE, type CategoryKey } from '../site';
import { navigate, type Route } from '../lib/router';
import { PageHeader } from '../components/PageHeader';

const PAGE_SIZE = 4;
type Sort = '新しい順' | '古い順';
type Tab = 'all' | CategoryKey;

export default function Articles({ route }: { route: Route }) {
  const q = (route.params.get('q') ?? '').trim().toLowerCase();
  const initialTag = route.params.get('tag') ?? '';

  const [tab, setTab] = useState<Tab>('all');
  const [sort, setSort] = useState<Sort>('新しい順');
  const [tags, setTags] = useState<string[]>(initialTag ? [initialTag] : []);
  const [tagKey, setTagKey] = useState(0);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list: Post[] = sortedPosts.filter((p) => {
      const text = (p.title + p.excerpt + p.tags.join(' ')).toLowerCase();
      const matchQ = !q || text.includes(q);
      const matchTag = tags.length === 0 || p.tags.some((t) => tags.includes(t));
      return matchQ && matchTag;
    });
    if (sort === '古い順') list = [...list].reverse();
    return list;
  }, [q, tags, sort]);

  const byTab = (key: Tab) => (key === 'all' ? filtered : filtered.filter((p) => p.category === key));
  const visible = byTab(tab);
  const total = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, total);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const resetFilters = () => {
    setTags([]);
    setTagKey((k) => k + 1);
    setTab('all');
    setPage(1);
    navigate('/articles');
  };

  const grid = (
    <>
      {pageItems.length === 0 ? (
        <EmptyState
          title="記事が見つかりません"
          description="検索語やタグを変えてみてください。"
          actionLabel="絞り込みをリセット"
          onAction={resetFilters}
        />
      ) : (
        <div className="grid">
          {pageItems.map((p, i) => (
            <Article
              key={p.slug}
              index={i}
              title={p.title}
              excerpt={p.excerpt}
              tag={CATEGORIES[p.category].label}
              cover={p.cover}
              author={SITE.author}
              readMinutes={p.readMinutes}
              date={formatDate(p.date)}
              onOpen={() => navigate(`/post/${p.slug}`)}
            />
          ))}
        </div>
      )}
      {total > 1 && <Pagination page={current} total={total} onChange={setPage} />}
    </>
  );

  return (
    <div className="page">
      <PageHeader
        title="記事一覧"
        description={
          q ? `「${route.params.get('q')}」の検索結果 ${filtered.length} 件` : `全 ${filtered.length} 件の記事`
        }
        actions={q || tags.length ? <Button variant="ghost" size="sm" onClick={resetFilters}>すべて表示</Button> : undefined}
      />

      <div className="toolbar">
        <TagInput
          key={tagKey}
          initial={tags}
          onChange={(t) => {
            setTags(t);
            setPage(1);
          }}
          placeholder="タグで絞り込み（Enterで追加）"
          ariaLabel="タグで絞り込み"
        />
        <Segmented<Sort> options={['新しい順', '古い順']} value={sort} onChange={(v) => { setSort(v); setPage(1); }} />
      </div>

      <Tabs
        value={tab}
        onChange={(k) => {
          setTab(k as Tab);
          setPage(1);
        }}
        items={[
          { key: 'all', label: `すべて（${byTab('all').length}）`, content: tab === 'all' ? grid : null },
          { key: 'tech', label: `${CATEGORIES.tech.label}（${byTab('tech').length}）`, content: tab === 'tech' ? grid : null },
          { key: 'works', label: `${CATEGORIES.works.label}（${byTab('works').length}）`, content: tab === 'works' ? grid : null },
          { key: 'diary', label: `${CATEGORIES.diary.label}（${byTab('diary').length}）`, content: tab === 'diary' ? grid : null },
        ]}
      />
    </div>
  );
}
