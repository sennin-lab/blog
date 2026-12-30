import { useMemo, useState } from 'react';
import { Calendar, Article, EmptyState } from '../ui';
import { posts, sortedPosts, formatDate, type Post } from '../posts';
import { CATEGORIES, type CategoryKey } from '../site';
import { navigate } from '../lib/router';
import { DataTable, type Column } from '../components/DataTable';
import { CheckboxField } from '../components/Field';
import { PageHeader } from '../components/PageHeader';

const ALL: CategoryKey[] = ['tech', 'works', 'diary'];

function toKey(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

export default function Archive() {
  const [selected, setSelected] = useState<Date | null>(null);
  const [cats, setCats] = useState<CategoryKey[]>(ALL);

  const postsOnDay = useMemo(() => {
    if (!selected) return [];
    const key = toKey(selected);
    return posts.filter((p) => p.date === key);
  }, [selected]);

  const rows = useMemo(() => sortedPosts.filter((p) => cats.includes(p.category)), [cats]);

  const columns: Column<Post>[] = [
    { key: 'date', header: '日付', accessor: (p) => p.date, render: (p) => formatDate(p.date), sortable: true },
    { key: 'title', header: 'タイトル', accessor: (p) => p.title, sortable: true },
    { key: 'category', header: 'カテゴリ', accessor: (p) => CATEGORIES[p.category].label, sortable: true },
    { key: 'read', header: '読了', accessor: (p) => p.readMinutes, render: (p) => `${p.readMinutes}分`, sortable: true, align: 'right' },
  ];

  const toggleCat = (k: CategoryKey, on: boolean) => setCats((cs) => (on ? [...cs.filter((c) => c !== k), k] : cs.filter((c) => c !== k)));

  return (
    <div className="page">
      <PageHeader title="アーカイブ" description="日付から探すか、一覧から選んでください。" />

      <div className="archive-grid">
        <section className="block card">
          <h2 className="block-title">カレンダー</h2>
          <Calendar value={selected} onChange={setSelected} />
          <div className="day-result">
            {selected === null ? (
              <p className="muted">日付を選ぶと、その日の記事を表示します。</p>
            ) : postsOnDay.length === 0 ? (
              <EmptyState title="この日の記事はありません" />
            ) : (
              <div className="stack">
                {postsOnDay.map((p) => (
                  <Article
                    key={p.slug}
                    title={p.title}
                    excerpt={p.excerpt}
                    tag={CATEGORIES[p.category].label}
                    cover={p.cover}
                    author={{ name: '管理人', color: '#4285f4' }}
                    onOpen={() => navigate(`/post/${p.slug}`)}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <section className="block">
          <h2 className="block-title">すべての記事</h2>
          <fieldset className="cat-filter">
            <legend>カテゴリで絞り込み</legend>
            <CheckboxField
              label="すべて"
              checked={cats.length === ALL.length}
              indeterminate={cats.length > 0 && cats.length < ALL.length}
              onChange={(on) => setCats(on ? ALL : [])}
            />
            {ALL.map((k) => (
              <CheckboxField key={k} label={CATEGORIES[k].label} checked={cats.includes(k)} onChange={(on) => toggleCat(k, on)} />
            ))}
          </fieldset>
          <DataTable
            columns={columns}
            rows={rows}
            rowKey={(p) => p.slug}
            defaultSort={{ key: 'date', dir: 'desc' }}
            onRowClick={(p) => navigate(`/post/${p.slug}`)}
            emptyText="該当する記事がありません"
            caption="行をクリックすると記事を開きます"
          />
        </section>
      </div>
    </div>
  );
}
