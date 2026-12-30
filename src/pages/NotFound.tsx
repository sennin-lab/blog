import { EmptyState } from '../ui';
import { navigate } from '../lib/router';
import { Button } from '../components/Button';

export default function NotFound() {
  return (
    <div className="page">
      <EmptyState title="ページが見つかりません" description="アドレスが変わったか、ページが削除された可能性があります。" actionLabel="ホームへ戻る" onAction={() => navigate('/')} />
      <div className="chip-row">
        <Button variant="ghost" onClick={() => navigate('/articles')}>記事一覧を見る</Button>
      </div>
    </div>
  );
}
