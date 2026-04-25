import type { Product } from '@/types/product';
import type { RiskProfile } from '@/types/survey';
import { RISK_LABEL } from '@/types/product';
import { profileFitScore } from '@/features/products/filter';
import { cn } from '@/lib/utils';

interface Props {
  product: Product;
  profile: RiskProfile;
}

function RiskBadge({ level }: { level: Product['riskLevel'] }) {
  const color =
    level <= 2 ? 'bg-risk-low' : level === 3 ? 'bg-risk-mid' : 'bg-risk-high';
  return (
    <div className="flex items-center gap-1 text-xs text-slate-500">
      <span className={cn('w-2 h-2 rounded-full', color)} />
      리스크 {RISK_LABEL[level]}
      <span className="ml-1 tracking-tighter">
        {Array.from({ length: 5 }).map((_, i) => (
          <span key={i} className={i < level ? 'text-slate-700' : 'text-slate-200'}>
            ●
          </span>
        ))}
      </span>
    </div>
  );
}

export function ProductCard({ product, profile }: Props) {
  const fit = profileFitScore(product, profile);
  return (
    <article className="card p-5 flex flex-col gap-3 h-full">
      <div className="flex items-center justify-between">
        <span
          className={cn(
            'inline-block px-2 py-0.5 rounded text-xs font-semibold',
            product.category === 'insurance'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-brand-50 text-brand-700'
          )}
        >
          {product.category === 'insurance' ? '보험' : 'ETF'}
        </span>
        <span className="text-xs text-slate-400">{product.provider}</span>
      </div>

      <div>
        <h3 className="text-lg font-bold leading-tight">{product.name}</h3>
        <p className="text-sm text-slate-600 mt-1">{product.tagline}</p>
      </div>

      <RiskBadge level={product.riskLevel} />

      <div className="text-sm">
        <span className="text-slate-500">예상 수익: </span>
        <span className="font-medium text-slate-800">{product.expectedReturn}</span>
      </div>

      <ul className="text-sm text-slate-700 space-y-1">
        {product.features.map((f) => (
          <li key={f} className="flex gap-2">
            <span className="text-brand-500">·</span>
            <span>{f}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">적합도</span>
          <span className="font-bold text-brand-700">{fit}점</span>
        </div>
        <div className="mt-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-500 transition-all"
            style={{ width: `${fit}%` }}
          />
        </div>
      </div>

      <p className="text-[11px] text-slate-400 italic">{product.disclaimer}</p>
    </article>
  );
}
