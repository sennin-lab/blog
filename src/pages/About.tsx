import { useState, type FormEvent } from 'react';
import { Timeline, AvatarGroup, SidePanel, useToast } from '../ui';
import { navigate, type Route } from '../lib/router';
import { useStored } from '../lib/storage';
import { Button } from '../components/Button';
import { Accordion } from '../components/Accordion';
import { TextField, CheckboxField } from '../components/Field';
import { PageHeader } from '../components/PageHeader';
import { SITE, TERMS_VERSION } from '../site';

const HISTORY = [
  { time: '2026年12月18日', title: 'ブログを公開', detail: '最初の記事を公開しました。' },
  { time: '2026年12月20日', title: 'デザインを調整', detail: 'アクセントカラーと動きの設定を追加しました。' },
  { time: '2026年12月25日', title: '公開手順を整理', detail: '静的ホスティングへのデプロイ手順をまとめました。' },
];

const FAQ = [
  { key: 'q1', title: 'どこでホストできますか？', content: 'npm run build で生成される dist フォルダを、静的ホスティングに置けば動きます。' },
  { key: 'q2', title: '記事はどこで追加しますか？', content: 'src/posts.tsx の posts 配列に追加します。本文は JSX で書けます。' },
  { key: 'q3', title: 'コメントはどこに保存されますか？', content: 'このブラウザの localStorage に保存されます。他の人には表示されません。' },
];

const CONTRIBUTORS = [
  { name: '管理人', color: '#4285f4' },
  { name: 'Alex', color: '#34a853' },
  { name: 'Mika', color: '#ea4335' },
  { name: 'Ren', color: '#fbbc04' },
  { name: 'Yui', color: '#a142f4' },
];

function Terms({ onAccept, onClose }: { onAccept: () => void; onClose: () => void }) {
  const [scrolled, setScrolled] = useState(false);
  const [agreed, setAgreed] = useState(false);
  return (
    <div className="terms">
      <div
        className="terms-scroll"
        tabIndex={0}
        onScroll={(e) => {
          const el = e.currentTarget;
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setScrolled(true);
        }}
      >
        <h3>1. はじめに</h3>
        <p>本サイトの利用にあたっては、この利用規約に同意いただく必要があります。</p>
        <h3>2. 情報の扱い</h3>
        <p>コメントや表示設定はお使いのブラウザ内にのみ保存されます。サーバーへは送信されません。</p>
        <h3>3. 免責</h3>
        <p>掲載内容の正確性には努めますが、利用によって生じた損害について保証はしません。</p>
        <h3>4. 変更</h3>
        <p>この規約は予告なく変更されることがあります。</p>
        <p className="muted-note">※ これはサンプルです。公開前に実際の規約に置き換えてください。</p>
      </div>
      {!scrolled && <p className="terms-hint">最後まで読むと同意できます。</p>}
      <CheckboxField checked={agreed} onChange={setAgreed} label="利用規約に同意します" />
      <div className="terms-actions">
        <Button variant="ghost" onClick={onClose}>同意しない</Button>
        <Button disabled={!scrolled || !agreed} onClick={onAccept}>同意する</Button>
      </div>
    </div>
  );
}

export default function About({ route }: { route: Route }) {
  const toast = useToast();
  const [termsAccepted, setTermsAccepted] = useStored<string | null>('blog:terms', null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [news, setNews] = useState(true);
  const [errors, setErrors] = useState<{ email?: string }>({});

  const termsOpen = route.params.get('terms') === '1';
  const closeTerms = () => navigate('/about');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErrors({ email: 'メールアドレスの形式が正しくありません' });
      return;
    }
    setErrors({});
    toast(`${name || 'ゲスト'}さん、送信ありがとうございます（デモのため送信はされません）`, 'success');
    setName('');
    setEmail('');
  };

  return (
    <div className="page">
      <PageHeader title="概要" description={`${SITE.name} について。`} />

      <section className="block card">
        <div className="about-head">
          <AvatarGroup items={CONTRIBUTORS} max={4} size={46} />
          <p className="muted">執筆に関わっているメンバーです（サンプル）。</p>
        </div>
      </section>

      <section className="block">
        <h2 className="block-title">更新の履歴</h2>
        <Timeline entries={HISTORY} defaultOpen={0} />
      </section>

      <section className="block">
        <h2 className="block-title">よくある質問</h2>
        <Accordion items={FAQ} defaultOpen="q1" />
      </section>

      <section className="block card">
        <h2 className="block-title">お問い合わせ</h2>
        <form className="contact" onSubmit={submit} noValidate>
          <TextField label="お名前" value={name} onChange={(e) => setName(e.target.value)} placeholder="山田 太郎" />
          <TextField label="メールアドレス" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@example.com" />
          <CheckboxField checked={news} onChange={setNews} label="新着記事のお知らせを受け取る" />
          <div>
            <Button type="submit">送信する</Button>
          </div>
        </form>
      </section>

      <p className="muted-note">
        利用規約 {TERMS_VERSION}
        {termsAccepted === TERMS_VERSION ? '（同意済み）' : ''}
        {' '}
        <a href="#/about?terms=1">内容を見る</a>
      </p>

      <SidePanel open={termsOpen} onClose={closeTerms} title="利用規約">
        <p className="muted-note">バージョン {TERMS_VERSION}</p>
        <Terms
          onClose={closeTerms}
          onAccept={() => {
            setTermsAccepted(TERMS_VERSION);
            toast('利用規約に同意しました', 'success');
            closeTerms();
          }}
        />
      </SidePanel>
    </div>
  );
}
