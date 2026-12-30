import type { ReactNode } from 'react';
import { CodeBlock } from './ui';
import type { CategoryKey } from './site';

// 記事データ。新しい記事はこの配列に追加してください。
// sections の body には JSX を書けます（<p>, <CodeBlock> など）。

export interface Section {
  id: string;
  heading: string;
  body: ReactNode;
}

export interface Post {
  slug: string;
  title: string;
  excerpt: string;
  category: CategoryKey;
  tags: string[];
  /** YYYY-MM-DD */
  date: string;
  readMinutes: number;
  cover: string;
  featured?: boolean;
  sections: Section[];
}

export const posts: Post[] = [
  {
    slug: 'site-overview',
    title: 'このブログの構成を紹介します',
    excerpt: 'UIコンポーネントを組み合わせて作った、静的に配信できるブログサイトの全体像です。',
    category: 'tech',
    tags: ['React', 'Vite', 'UI'],
    date: '2026-12-29',
    readMinutes: 5,
    cover: 'linear-gradient(135deg,#4285f4,#7cacf8)',
    featured: true,
    sections: [
      {
        id: 'intro',
        heading: 'はじめに',
        body: (
          <>
            <p>このサイトは、コンポーネントライブラリに含まれる部品をほぼすべて使って作られています。ホーム、記事一覧、アーカイブ、概要の各ページと、記事の閲覧画面があります。</p>
            <p>ビルドすると <code>dist</code> フォルダに静的ファイルができるため、どの静的ホスティングにも置けます。</p>
          </>
        ),
      },
      {
        id: 'structure',
        heading: 'ファイル構成',
        body: (
          <>
            <p>ページは <code>src/pages</code>、記事データは <code>src/posts.tsx</code>、サイト名などは <code>src/site.ts</code> にまとめています。</p>
            <CodeBlock
              language="text"
              code={`src/
  ui/          コンポーネントライブラリ（そのまま使用）
  pages/       ホーム・記事一覧・記事・アーカイブ・概要
  lib/         ルーター・設定・localStorage 補助
  posts.tsx    記事データ
  site.ts      サイト名・カテゴリ`}
            />
          </>
        ),
      },
      {
        id: 'next',
        heading: '次に読む記事',
        body: <p>ハッシュルーティングを採用した理由は、別の記事で詳しく書いています。</p>,
      },
    ],
  },
  {
    slug: 'static-deploy',
    title: '静的サイトとして公開する手順',
    excerpt: 'npm run build の成果物 dist を、代表的な静的ホスティングに置く方法をまとめます。',
    category: 'tech',
    tags: ['デプロイ', 'Vite'],
    date: '2026-12-25',
    readMinutes: 4,
    cover: 'linear-gradient(135deg,#34a853,#81c995)',
    featured: true,
    sections: [
      {
        id: 'build',
        heading: 'ビルドする',
        body: (
          <>
            <p>依存関係をインストールしてからビルドします。</p>
            <CodeBlock language="bash" code={`npm install\nnpm run build`} />
            <p>成功すると <code>dist/</code> に HTML・CSS・JS が生成されます。</p>
          </>
        ),
      },
      {
        id: 'hosting',
        heading: '公開先',
        body: (
          <>
            <p>相対パス（<code>base: './'</code>）でビルドしているため、サブディレクトリに置いても画像やスクリプトが壊れません。</p>
            <p>ハッシュルーティングなので、サーバー側で全パスを index.html に返す設定は不要です。</p>
          </>
        ),
      },
    ],
  },
  {
    slug: 'hash-routing',
    title: 'ハッシュルーティングを選んだ理由',
    excerpt: 'URLの # 以降でページを切り替えると、静的ホスティングで直接開いても404にならない。',
    category: 'tech',
    tags: ['ルーティング'],
    date: '2026-12-22',
    readMinutes: 3,
    cover: 'linear-gradient(135deg,#a142f4,#c58af9)',
    sections: [
      {
        id: 'problem',
        heading: '問題',
        body: <p>通常のパスルーティングは、/post/abc を直接開くとサーバーにそのファイルがないと404になります。</p>,
      },
      {
        id: 'solution',
        heading: '解決',
        body: <p>ハッシュ（#/post/abc）はブラウザ内だけで扱われるため、サーバー設定を変えずに済みます。</p>,
      },
    ],
  },
  {
    slug: 'design-notes',
    title: 'アニメーションと読みやすさの両立',
    excerpt: '動きの多いコンポーネントを使うときに、動きを減らす設定を用意した理由です。',
    category: 'works',
    tags: ['デザイン', 'アクセシビリティ'],
    date: '2026-12-20',
    readMinutes: 4,
    cover: 'linear-gradient(135deg,#f29900,#fdd663)',
    sections: [
      {
        id: 'motion',
        heading: '動きの量',
        body: <p>ライブラリのコンポーネントにはスプリング動作が多く入っています。見て楽しい反面、疲れる人もいます。</p>,
      },
      {
        id: 'setting',
        heading: '動きを減らす設定',
        body: (
          <p>表示設定の「動きを減らす」をオンにすると、html に reduce-motion クラスが付き、アニメーションが止まります。</p>
        ),
      },
    ],
  },
  {
    slug: 'first-post',
    title: 'はじめての記事',
    excerpt: 'ブログを始めました。何を書いていくかの予定を簡単に書きます。',
    category: 'diary',
    tags: ['お知らせ'],
    date: '2026-12-18',
    readMinutes: 2,
    cover: 'linear-gradient(135deg,#e8710a,#f9ab00)',
    sections: [
      {
        id: 'hello',
        heading: 'こんにちは',
        body: <p>開発の途中で得た知見や、作ったものの記録を残していく場所にします。</p>,
      },
    ],
  },
];

export const sortedPosts = [...posts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));

export function findPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function formatDate(d: string): string {
  const [y, m, day] = d.split('-');
  return `${y}年${Number(m)}月${Number(day)}日`;
}
