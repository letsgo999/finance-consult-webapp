'use client';

import type { ProductCategory } from '@/types/product';
import { cn } from '@/lib/utils';

type Tab = 'all' | ProductCategory;

const TABS: { id: Tab; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'insurance', label: '보험' },
  { id: 'etf', label: 'ETF' },
];

interface Props {
  active: Tab;
  onChange: (tab: Tab) => void;
}

export function CategoryTabs({ active, onChange }: Props) {
  return (
    <div className="flex gap-2 p-1 bg-slate-100 rounded-xl2 w-fit">
      {TABS.map((t) => {
        const isActive = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onChange(t.id)}
            className={cn(
              'px-4 py-1.5 rounded-lg text-sm font-medium transition',
              isActive
                ? 'bg-white text-brand-700 shadow-sm'
                : 'text-slate-500 hover:text-slate-700'
            )}
            aria-pressed={isActive}
          >
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

export type { Tab as CategoryTab };
