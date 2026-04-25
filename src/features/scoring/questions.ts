import type { AnswerScore, SurveyAnswers } from '@/types/survey';

export interface SurveyOption {
  label: string;
  score: AnswerScore;
}

export interface SurveyQuestion {
  id: keyof SurveyAnswers;
  title: string;
  description?: string;
  options: SurveyOption[];
}

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    id: 'q1_financialMargin',
    title: '매달 지출하고 남는 여유 자금이 있으신가요?',
    description: '생활비·고정지출을 제외한 순수 저축/투자 가능액 기준',
    options: [
      { label: '거의 없다 / 빠듯하다', score: 0 },
      { label: '어느 정도 있다', score: 1 },
      { label: '충분히 있는 편', score: 2 },
    ],
  },
  {
    id: 'q2_sideIncome',
    title: '부업·N잡 등 추가 수입이 있으신가요?',
    options: [
      { label: '없다 / 계획 없다', score: 0 },
      { label: '계획 중이다', score: 1 },
      { label: '이미 진행 중이다', score: 2 },
    ],
  },
  {
    id: 'q3_retirement',
    title: '노후자금은 어느 정도 준비 중이신가요?',
    options: [
      { label: '거의 준비되지 않았다', score: 0 },
      { label: '최소한만 하고 있다', score: 1 },
      { label: '꾸준히 준비하고 있다', score: 2 },
    ],
  },
  {
    id: 'q4_occupation',
    title: '소득 안정성은 어떠신가요?',
    description: '정규직/공무원은 안정적, 프리랜서/자영업은 변동적으로 분류',
    options: [
      { label: '변동이 크다 · 프리랜서/자영업', score: 0 },
      { label: '보통이다 · 계약직/단기', score: 1 },
      { label: '안정적이다 · 정규직/공무원', score: 2 },
    ],
  },
  {
    id: 'q5_adviceDirection',
    title: '어떤 방향의 조언을 원하시나요?',
    options: [
      { label: '원금 보호 · 안정적 상품 중심', score: 0 },
      { label: '안정과 성장의 균형', score: 1 },
      { label: '장기 수익 · 성장형 상품 중심', score: 2 },
    ],
  },
];
