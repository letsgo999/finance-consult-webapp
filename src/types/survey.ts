export type AnswerScore = 0 | 1 | 2;

export interface SurveyAnswers {
  q1_financialMargin: AnswerScore;
  q2_sideIncome: AnswerScore;
  q3_retirement: AnswerScore;
  q4_occupation: AnswerScore;
  q5_adviceDirection: AnswerScore;
}

export type RiskProfile = 'stable' | 'balanced' | 'aggressive';

export interface SurveyResult {
  sessionId: string;
  answers: SurveyAnswers;
  totalScore: number;
  profile: RiskProfile;
  createdAt: string;
}

export const PROFILE_LABEL: Record<RiskProfile, string> = {
  stable: '안정보장형',
  balanced: '균형성장형',
  aggressive: '적극성장형',
};

export const PROFILE_DESCRIPTION: Record<RiskProfile, string> = {
  stable: '원금 보호와 안정적 수익이 최우선. 보장성 상품과 예적금 중심 포트폴리오가 적합합니다.',
  balanced: '안정과 성장의 균형. 보장성 기반 + 중위험 ETF 혼합 포트폴리오가 적합합니다.',
  aggressive: '장기 수익 극대화 관심. 분산 ETF + 성장형 상품 중심 포트폴리오가 적합합니다.',
};
