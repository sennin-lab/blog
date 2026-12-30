import { useMemo, useState } from 'react';
import { Article, Segmented, TagInput, Pagination, EmptyState } from '../ui';
import { sortedPosts, formatDate, type Post } from '../posts';
import { CATEGORIES, SITE, type CategoryKey } from '../site';
import { navigate, type Route } from '../lib/router';
import { Button } from '../components/Button';
import { PageHeader } from '../components/PageHeader';

const PAGE_SIZE = 4;
type Sort = '新しい順' | '古い順';
type TabLabel = 'すべて' | '技術' | '制作' | '日記';
const TAB_KEY: Record<TabLabel, CategoryKey | 'all'> = { すべて: 'all', 技術: 'tech', 制作: 'works', 日記: 'diary' };
const TAB_LABELS: TabLabel[] = ['すべて', '技術', '制作', '日記'];

export default function Articles({ route }: { route: Route }) {
  const rawQ = (route.params.get('q') ?? '').trim();
  const q = rawQ.toLowerCase();
  const initialTag = route.params.get('tag') ?? '';

  const [tab, setTab] = useState<TabLabel>('すべて');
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

  const byTab = (label: TabLabel) => {
    const key = TAB_KEY[label];
    return key === 'all' ? filtered : filtered.filter((p) => p.category === key);
  };
  const visible = byTab(tab);
  const total = Math.max(1, Math.ceil(visible.length / PAGE_SIZE));
  const current = Math.min(page, total);
  const pageItems = visible.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const resetFilters = () => {
    setTags([]);
    setTagKey((k) => k + 1);
    setTab('すべて');
    setPage(1);
    navigate('/articles');
  };

  return (
    <div className="page">
      <PageHeader
        title="記事一覧"
        description={rawQ ? `「${rawQ}」の検索結果 ${filtered.length} 件` : `全 ${filtered.length} 件の記事`}
        actions={rawQ || tags.length ? <Button variant="ghost" size="sm" onClick={resetFilters}>すべて表示</Button> : undefined}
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

      <Segmented<TabLabel>
        options={TAB_LABELS}
        value={tab}
        onChange={(v) => {
          setTab(v);
          setPage(1);
        }}
        renderOption={(label) => `${label}（${byTab(label).length}）`}
      />

      {pageItems.length === 0 ? (
        <EmptyState title="記事が見つかりません" description="検索語やタグを変えてみてください。" actionLabel="絞り込みをリセット" onAction={resetFilters} />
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
    </div>
  );
}
