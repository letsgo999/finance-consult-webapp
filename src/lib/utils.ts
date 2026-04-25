import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function genSessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `sess-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const LEGAL_DISCLAIMERS = [
  '본 서비스는 정보 제공 목적이며 전문 금융조언을 대체하지 않습니다.',
  '소개된 상품은 예시이며, 실제 가입 조건과 수익률은 각 금융사에 문의하세요.',
  '과거 수익률이 미래 수익을 보장하지 않으며, 투자 손실 가능성이 있습니다.',
];
