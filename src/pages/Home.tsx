import { Article, Carousel, EmptyState } from '../ui';
import { sortedPosts, posts, formatDate } from '../posts';
import { CATEGORIES, SITE } from '../site';
import { navigate } from '../lib/router';
import { Button } from '../components/Button';
import { SuggestionChips } from '../components/SuggestionChips';
import { PageHeader } from '../components/PageHeader';

export default function Home() {
  const featured = sortedPosts.filter((p) => p.featured);
  const latest = sortedPosts.slice(0, 3);
  const tagCounts = new Map<string, number>();
  posts.forEach((p) => p.tags.forEach((t) => tagCounts.set(t, (tagCounts.get(t) ?? 0) + 1)));
  const tagItems = [...tagCounts.entries()].map(([tag, n]) => ({ id: tag, label: `${tag}（${n}）`, value: tag }));

  return (
    <div className="page">
      <PageHeader title={SITE.name} description={SITE.description} />

      {featured.length > 0 && (
        <section className="block">
          <h2 className="block-title">注目の記事</h2>
          <Carousel slides={featured.map((p) => ({ title: p.title, text: p.excerpt, background: p.cover }))} interval={5000} />
          <div className="chip-row">
            {featured.map((p) => (
              <Button key={p.slug} variant="secondary" size="sm" onClick={() => navigate(`/post/${p.slug}`)}>
                {p.title}を読む
              </Button>
            ))}
          </div>
        </section>
      )}

      <section className="block">
        <h2 className="block-title">最新の記事</h2>
        {latest.length === 0 ? (
          <EmptyState title="まだ記事がありません" description="src/posts.tsx に記事を追加してください。" />
        ) : (
          <div className="grid">
            {latest.map((p, i) => (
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
        <div className="chip-row">
          <Button variant="ghost" onClick={() => navigate('/articles')}>すべての記事を見る</Button>
        </div>
      </section>

      <section className="block">
        <h2 className="block-title">タグから探す</h2>
        <SuggestionChips items={tagItems} onSelect={(item) => navigate(`/articles?tag=${encodeURIComponent(item.value ?? item.id)}`)} />
      </section>
    </div>
  );
}
