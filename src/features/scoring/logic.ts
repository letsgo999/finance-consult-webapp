import type { SurveyAnswers, RiskProfile } from '@/types/survey';

export interface ScoringResult {
  totalScore: number;
  profile: RiskProfile;
}

export function calcProfile(answers: SurveyAnswers): ScoringResult {
  const total = Object.values(answers).reduce<number>((sum, v) => sum + v, 0);
  const profile: RiskProfile = total <= 4 ? 'stable' : total <= 6 ? 'balanced' : 'aggressive';
  return { totalScore: total, profile };
}
