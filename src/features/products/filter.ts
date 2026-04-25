import type { Product, ProductCategory } from '@/types/product';
import type { RiskProfile } from '@/types/survey';
import { PRODUCT_SEED } from './seed';

export interface FilterOptions {
  profile?: RiskProfile;
  category?: ProductCategory;
  limit?: number;
}

export function filterProducts({ profile, category, limit }: FilterOptions = {}): Product[] {
  let filtered = PRODUCT_SEED;

  if (profile) {
    filtered = filtered.filter((p) => p.suitableFor.includes(profile));
  }
  if (category) {
    filtered = filtered.filter((p) => p.category === category);
  }

  filtered = [...filtered].sort((a, b) => {
    if (!profile) return a.riskLevel - b.riskLevel;
    const aScore = profileFitScore(a, profile);
    const bScore = profileFitScore(b, profile);
    return bScore - aScore;
  });

  return typeof limit === 'number' ? filtered.slice(0, limit) : filtered;
}

export function profileFitScore(product: Product, profile: RiskProfile): number {
  if (!product.suitableFor.includes(profile)) return 0;
  const idealRisk: Record<RiskProfile, number> = {
    stable: 1.5,
    balanced: 3,
    aggressive: 4,
  };
  const diff = Math.abs(product.riskLevel - idealRisk[profile]);
  return Math.max(0, 100 - diff * 20);
}
