import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { SidePanel, ColorSwatches, Stepper, Switch, CommandPalette, Dropdown, useToast, type Command, type DropdownItem } from './ui';
import { Button } from './components/Button';
import { Sidebar, type NavSection } from './components/Sidebar';
import { SearchBox, type SearchSuggestion } from './components/SearchBox';
import { posts, sortedPosts, formatDate } from './posts';
import { navigate, type Route } from './lib/router';
import { useStored } from './lib/storage';
import { useSettings, ACCENT_COLORS, DEFAULT_SETTINGS } from './lib/settings';
import { SITE } from './site';

const NAV: { key: string; label: string; path: string }[] = [
  { key: 'home', label: 'ホーム', path: '/' },
  { key: 'articles', label: '記事一覧', path: '/articles' },
  { key: 'archive', label: 'アーカイブ', path: '/archive' },
  { key: 'about', label: '概要', path: '/about' },
];

const SHORTCUTS: [string, string][] = [
  ['?', 'ショートカット一覧を開く'],
  ['Ctrl / ⌘ + K', 'コマンドパレットを開く'],
  ['Esc', 'パネルや候補を閉じる'],
  ['Enter（検索欄）', '検索結果を開く'],
];

function activeKeyFor(path: string): string {
  if (path === '/') return 'home';
  if (path.startsWith('/articles') || path.startsWith('/post/')) return 'articles';
  if (path.startsWith('/archive')) return 'archive';
  if (path.startsWith('/about')) return 'about';
  return '';
}

export default function Shell({ route, children }: { route: Route; children: ReactNode }) {
  const toast = useToast();
  const { settings, update, reset } = useSettings();

  const [query, setQuery] = useState('');
  const [recent, setRecent] = useStored<string[]>('blog:recent', []);
  const [readIds, setReadIds] = useStored<string[]>('blog:read', []);
  const [panelOpen, setPanelOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => window.innerWidth < 900);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [route.path]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = t?.tagName === 'INPUT' || t?.tagName === 'TEXTAREA' || t?.isContentEditable;
      if (!typing && e.key === '?') setShortcutsOpen(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const suggestions: SearchSuggestion[] = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return posts
      .filter((p) => (p.title + p.excerpt + p.tags.join(' ')).toLowerCase().includes(q))
      .slice(0, 6)
      .map((p) => ({ id: p.slug, label: p.title, hint: p.tags[0] }));
  }, [query]);

  const unread = sortedPosts.filter((p) => !readIds.includes(p.slug)).length;

  const notifyItems: DropdownItem[] = [
    ...sortedPosts.slice(0, 5).map((p) => ({
      label: `${readIds.includes(p.slug) ? '' : '● '}${p.title}（${formatDate(p.date)}）`,
      onSelect: () => {
        setReadIds((ids) => (ids.includes(p.slug) ? ids : [...ids, p.slug]));
        navigate(`/post/${p.slug}`);
      },
    })),
    { divider: true },
    {
      label: 'すべて既読にする',
      onSelect: () => {
        setReadIds(sortedPosts.map((p) => p.slug));
        toast('すべて既読にしました', 'success');
      },
    },
  ];

  const commands: Command[] = [
    ...NAV.map((n) => ({ label: n.label, run: () => navigate(n.path) })),
    { label: '表示設定を開く', run: () => setPanelOpen(true) },
    { label: 'ショートカット一覧', run: () => setShortcutsOpen(true) },
    { label: '利用規約', run: () => navigate('/about?terms=1') },
    ...sortedPosts.map((p) => ({ label: `記事: ${p.title}`, run: () => navigate(`/post/${p.slug}`) })),
  ];

  const sections: NavSection[] = [
    {
      title: '閲覧',
      items: NAV.map((n) => ({ key: n.key, label: n.label, badge: n.key === 'articles' ? posts.length : undefined, icon: <span aria-hidden="true">{n.label.charAt(0)}</span> })),
    },
  ];

  const submitSearch = (value: string) => {
    const v = value.trim();
    if (!v) return;
    setRecent((r) => [v, ...r.filter((x) => x !== v)].slice(0, 5));
    navigate(`/articles?q=${encodeURIComponent(v)}`);
  };

  return (
    <div className={`app${sidebarCollapsed ? ' is-collapsed' : ''}`}>
      <Sidebar
        sections={sections}
        activeKey={activeKeyFor(route.path)}
        onSelect={(key) => navigate(NAV.find((n) => n.key === key)?.path ?? '/')}
        collapsed={sidebarCollapsed}
        onCollapsedChange={setSidebarCollapsed}
        header={
          <a className="brand" href="#/">
            <span className="brand-mark">{SITE.name.charAt(0)}</span>
            {!sidebarCollapsed && (
              <span className="brand-text">
                <strong>{SITE.name}</strong>
                <small>{SITE.tagline}</small>
              </span>
            )}
          </a>
        }
        footer={
          <Button variant="ghost" size="sm" fullWidth onClick={() => setPanelOpen(true)}>
            {sidebarCollapsed ? '⚙' : '表示設定'}
          </Button>
        }
      />

      <div className="main-col">
        <header className="topbar">
          <SearchBox
            className="topbar-search"
            value={query}
            onChange={setQuery}
            onSubmit={submitSearch}
            onSelectSuggestion={(s) => navigate(`/post/${s.id}`)}
            suggestions={suggestions}
            recent={recent}
            onClearRecent={() => setRecent([])}
            onPickRecent={(text) => {
              setQuery(text);
              submitSearch(text);
            }}
            placeholder="記事を検索"
            emptyText="一致する記事がありません"
          />
          <div className="topbar-actions">
            <Dropdown
              align="right"
              trigger={<span>通知{unread > 0 ? ` (${unread})` : ''}</span>}
              items={notifyItems}
            />
            <Button variant="secondary" size="sm" onClick={() => setPanelOpen(true)} aria-label="表示設定" title="表示設定">
              Aa
            </Button>
          </div>
        </header>

        <main className="content">{children}</main>

        <footer className="site-footer">
          <span>© {new Date().getFullYear()} {SITE.name}</span>
          <nav>
            <a href="#/about?terms=1">利用規約</a>
            <button type="button" className="blog-link-btn" onClick={() => setShortcutsOpen(true)}>
              ショートカット
            </button>
          </nav>
        </footer>
      </div>

      <CommandPalette commands={commands} placeholder="ページや記事を検索（Ctrl+K）" />

      <SidePanel open={panelOpen} onClose={() => setPanelOpen(false)} title="表示設定">
        <div className="panel-section">
          <div className="panel-label">アクセントカラー</div>
          <ColorSwatches colors={ACCENT_COLORS} value={settings.accent} onChange={(c) => update({ accent: c })} label="アクセントカラーを選択" />
        </div>
        <div className="panel-section">
          <Stepper label="文字サイズ（記事）" value={settings.fontSize} min={14} max={22} step={1} onChange={(v) => update({ fontSize: v })} />
        </div>
        <div className="panel-section">
          <Switch checked={settings.reduceMotion} onChange={(v) => update({ reduceMotion: v })} label="動きを減らす" />
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            reset();
            toast('表示設定を初期値に戻しました', 'info');
          }}
        >
          初期値に戻す
        </Button>
        <p className="panel-note">設定はこのブラウザにのみ保存されます（文字サイズの既定: {DEFAULT_SETTINGS.fontSize}px）。</p>
      </SidePanel>

      <SidePanel open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} title="ショートカット">
        <ul className="shortcut-list">
          {SHORTCUTS.map(([k, v]) => (
            <li key={k}>
              <span className="ui-kbd">{k}</span>
              <span>{v}</span>
            </li>
          ))}
        </ul>
      </SidePanel>
    </div>
  );
}
