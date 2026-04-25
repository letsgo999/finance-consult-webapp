'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useSurveyStore } from '@/store/surveyStore';
import { ResultProfileCard } from '@/components/result/ResultProfileCard';
import { ProductCard } from '@/components/cards/ProductCard';
import { CategoryTabs, type CategoryTab } from '@/components/cards/CategoryTabs';
import { Button } from '@/components/common/Button';
import { filterProducts } from '@/features/products/filter';

export default function ResultPage() {
  const router = useRouter();
  const result = useSurveyStore((s) => s.result);
  const [hydrated, setHydrated] = useState(false);
  const [tab, setTab] = useState<CategoryTab>('all');

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && !result) router.replace('/survey');
  }, [hydrated, result, router]);

  const products = useMemo(() => {
    if (!result) return [];
    return filterProducts({
      profile: result.profile,
      category: tab === 'all' ? undefined : tab,
      limit: 6,
    });
  }, [result, tab]);

  if (!hydrated || !result) {
    return (
      <div className="py-20 text-center text-slate-500">결과를 불러오는 중…</div>
    );
  }

  return (
    <div className="space-y-8 py-4 md:py-6">
      <ResultProfileCard profile={result.profile} totalScore={result.totalScore} />

      <section className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xl font-bold">추천 상품 카드</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              투자성향에 적합한 예시 상품입니다
            </p>
          </div>
          <CategoryTabs active={tab} onChange={setTab} />
        </div>

        {products.length === 0 ? (
          <div className="card p-8 text-center text-slate-500">
            해당 조건에 맞는 예시 상품이 없습니다.
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} profile={result.profile} />
            ))}
          </div>
        )}
      </section>

      <section className="card p-6 md:p-8 bg-gradient-to-br from-brand-600 to-brand-700 text-white">
        <h2 className="text-xl md:text-2xl font-bold">
          💬 더 깊이 있는 상담이 필요하신가요?
        </h2>
        <p className="mt-2 text-brand-50">
          15년 경력 CFP 수준의 AI 전문 상담사가 공감하며 답해드립니다. 무료, 실시간.
        </p>
        <div className="mt-4 flex flex-col sm:flex-row gap-3">
          <Link href="/consult">
            <Button className="bg-white !text-brand-700 hover:bg-brand-50">
              AI 상담 시작하기 →
            </Button>
          </Link>
          <Link href="/survey">
            <Button
              variant="secondary"
              className="!bg-transparent !text-white !border-white/30 hover:!bg-white/10"
            >
              설문 다시하기
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
