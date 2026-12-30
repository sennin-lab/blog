// サイト全体の設定。ここを書き換えると名前や説明が全体に反映されます。
export type CategoryKey = 'tech' | 'works' | 'diary';

export const SITE = {
  name: 'Notes',
  tagline: '開発と制作の記録',
  description: '開発と制作の記録を綴るブログ。',
  author: { name: '管理人', color: '#4285f4' },
} as const;

export const CATEGORIES: Record<CategoryKey, { label: string }> = {
  tech: { label: '技術' },
  works: { label: '制作' },
  diary: { label: '日記' },
};

export const TERMS_VERSION = '1.0';
