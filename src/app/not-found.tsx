import Link from 'next/link';
import { Button } from '@/components/common/Button';

export default function NotFound() {
  return (
    <div className="text-center py-16 space-y-4">
      <h1 className="text-5xl font-bold text-slate-900">404</h1>
      <p className="text-slate-600">찾으시는 페이지가 없습니다.</p>
      <Link href="/">
        <Button>홈으로 돌아가기</Button>
      </Link>
    </div>
  );
}
