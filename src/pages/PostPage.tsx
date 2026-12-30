import {
  ArticleReader,
  Button,
  Dropdown,
  Rating,
  MessageList,
  ChatBubble,
  ChatComposer,
  MessageActions,
  AiThinking,
  useToast,
  EmptyState,
  type ArticleSection,
} from '../ui';
import { findPost, formatDate, type Post } from '../posts';
import { CATEGORIES, SITE } from '../site';
import { navigate } from '../lib/router';
import { useStored } from '../lib/storage';

interface Comment {
  id: string;
  text: string;
  at: number;
}

function Comments({ slug }: { slug: string }) {
  const toast = useToast();
  const [items, setItems] = useStored<Comment[]>(`blog:comments:${slug}`, []);

  return (
    <div className="comments">
      <div className="comment-box">
        <MessageList className="comment-list">
          {items.length === 0 ? (
            <div className="comment-empty">
              <AiThinking labels={['最初のコメントを待っています…', 'ご感想をどうぞ…']} interval={2600} />
            </div>
          ) : (
            items.map((c) => (
              <div key={c.id} className="comment">
                <ChatBubble role="user" text={c.text} />
                <MessageActions
                  onAction={(action) => {
                    if (action === 'copy') {
                      navigator.clipboard?.writeText(c.text).then(
                        () => toast('コメントをコピーしました', 'success'),
                        () => toast('コピーできませんでした', 'warn'),
                      );
                    } else if (action === 'up') {
                      toast('ありがとうございます', 'success');
                    } else if (action === 'down') {
                      toast('フィードバックを受け付けました', 'info');
                    } else {
                      toast('最新のコメントを表示しています', 'info');
                    }
                  }}
                />
              </div>
            ))
          )}
        </MessageList>
      </div>
      <ChatComposer
        placeholder="コメントを書く（Enterで送信、Shift+Enterで改行）"
        onSend={(text) => {
          const t = text.trim();
          if (!t) return;
          setItems((xs) => [...xs, { id: `${Date.now()}`, text: t, at: Date.now() }]);
          toast('コメントを投稿しました', 'success');
        }}
      />
    </div>
  );
}

function Feedback({ slug }: { slug: string }) {
  const toast = useToast();
  const [value, setValue] = useStored<number>(`blog:rating:${slug}`, 0);
  return (
    <div className="feedback">
      <span className="feedback-label">この記事は役に立ちましたか</span>
      <Rating
        value={value}
        onChange={(v) => {
          setValue(v);
          toast(`${v}つ星で評価しました`, 'success');
        }}
      />
    </div>
  );
}

function PostBody({ post }: { post: Post }) {
  const toast = useToast();
  const url = `${window.location.origin}${window.location.pathname}#/post/${post.slug}`;

  const sections: ArticleSection[] = [
    ...post.sections,
    {
      id: 'feedback',
      heading: '評価',
      body: <Feedback slug={post.slug} />,
    },
    {
      id: 'comments',
      heading: 'コメント',
      body: <Comments slug={post.slug} />,
    },
  ];

  return (
    <div className="post-page">
      <div className="post-toolbar">
        <Button variant="ghost" size="sm" onClick={() => navigate('/articles')} leadingIcon={<span>←</span>}>
          記事一覧
        </Button>
        <Dropdown
          align="right"
          trigger="共有"
          items={[
            {
              label: 'リンクをコピー',
              onSelect: () =>
                navigator.clipboard?.writeText(url).then(
                  () => toast('リンクをコピーしました', 'success'),
                  () => toast('コピーできませんでした', 'warn'),
                ),
            },
            {
              label: 'X で共有',
              onSelect: () =>
                window.open(`https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener'),
            },
            { divider: true },
            { label: '印刷', onSelect: () => window.print() },
          ]}
        />
      </div>
      <div className="post-frame">
        <ArticleReader
          className="blog-reader"
          title={post.title}
          tag={CATEGORIES[post.category].label}
          cover={post.cover}
          author={SITE.author}
          date={formatDate(post.date)}
          readMinutes={post.readMinutes}
          sections={sections}
          tocLabel="目次"
        />
      </div>
    </div>
  );
}

export default function PostPage({ slug }: { slug: string }) {
  const post = findPost(slug);
  if (!post) {
    return (
      <div className="page">
        <EmptyState
          title="記事が見つかりません"
          description="URLが正しいか確認してください。"
          actionLabel="記事一覧へ"
          onAction={() => navigate('/articles')}
        />
      </div>
    );
  }
  return <PostBody key={post.slug} post={post} />;
}
