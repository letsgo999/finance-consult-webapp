import type { RiskProfile } from './survey';

export type ProductCategory = 'insurance' | 'etf';

export type RiskLevel = 1 | 2 | 3 | 4 | 5;

export interface Product {
  id: string;
  category: ProductCategory;
  name: string;
  provider: string;
  tagline: string;
  riskLevel: RiskLevel;
  expectedReturn: string;
  features: string[];
  suitableFor: RiskProfile[];
  disclaimer: string;
}

export const CATEGORY_LABEL: Record<ProductCategory, string> = {
  insurance: '보험',
  etf: 'ETF',
};

export const RISK_LABEL: Record<RiskLevel, string> = {
  1: '매우 낮음',
  2: '낮음',
  3: '중간',
  4: '높음',
  5: '매우 높음',
};
