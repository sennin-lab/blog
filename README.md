# Notes（ブログサイト）

`ui-components` のコンポーネントを使って作った、静的に公開できるブログです。

## 開発

```bash
npm install
npm run dev       # 開発サーバー
npm run build     # 型チェック + dist/ に静的ファイルを生成
npm run preview   # dist/ の動作確認
```

## 記事の追加

`src/posts.tsx` の `posts` 配列に追加します。`sections` の `body` には JSX を書けます。

## サイト設定

`src/site.ts` でサイト名・作者・カテゴリ・利用規約のバージョンを変更します。

## 公開

`npm run build` で作られる `dist/` の中身を、静的ホスティングに置くだけです。

- ルーティングはハッシュ（`#/post/...`）なので、サーバーの書き換え設定は不要です。
- `base: './'` で相対パスにしているため、サブディレクトリでも動きます。
- 例: GitHub Pages（`dist` を公開）、Netlify / Cloudflare Pages（ビルドコマンド `npm run build`、公開ディレクトリ `dist`）。

## 構成

- `src/ui/` … UIコンポーネントライブラリ（ui-components__1_.zip をそのままコピー）
- `src/pages/` … ホーム、記事一覧、記事、アーカイブ、概要、404
- `src/Shell.tsx` … サイドバー・検索・通知・表示設定・コマンドパレット
- `src/lib/` … ルーター、localStorage フック、表示設定
- `public/uploads/` … アップロード用フォルダ（`.gitkeep` で空でもGitに残します）

## 注意

- コメント・評価・表示設定・既読は、そのブラウザの localStorage に保存されます。他の人とは共有されません。
- お問い合わせフォームは送信先がないデモです。実際に使う場合はフォームサービスなどに接続してください。
- 利用規約は仮の文面です。公開前に差し替えてください。

## ライブラリについて

`src/ui/` は `ui-components__1_.zip`（v3.6 までの部分セット）です。ライブラリに無い部品（Button, TextField, Checkbox, Sidebar, SearchBox, ArticleReader, DataTable, Accordion, MessageList, SuggestionChips）は `src/components/` にブログ用として作成しています。
