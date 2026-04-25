'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { AnswerScore, SurveyAnswers, SurveyResult } from '@/types/survey';
import { calcProfile } from '@/features/scoring/logic';
import { genSessionId } from '@/lib/utils';

interface SurveyState {
  sessionId: string;
  currentStep: number;
  answers: Partial<SurveyAnswers>;
  result: SurveyResult | null;
  setAnswer: (id: keyof SurveyAnswers, score: AnswerScore) => void;
  nextStep: () => void;
  prevStep: () => void;
  goToStep: (step: number) => void;
  complete: () => SurveyResult | null;
  reset: () => void;
}

export const useSurveyStore = create<SurveyState>()(
  persist(
    (set, get) => ({
      sessionId: '',
      currentStep: 0,
      answers: {},
      result: null,
      setAnswer: (id, score) =>
        set((state) => ({ answers: { ...state.answers, [id]: score } })),
      nextStep: () => set((s) => ({ currentStep: s.currentStep + 1 })),
      prevStep: () => set((s) => ({ currentStep: Math.max(0, s.currentStep - 1) })),
      goToStep: (step) => set({ currentStep: Math.max(0, step) }),
      complete: () => {
        const { answers } = get();
        const keys: (keyof SurveyAnswers)[] = [
          'q1_financialMargin',
          'q2_sideIncome',
          'q3_retirement',
          'q4_occupation',
          'q5_adviceDirection',
        ];
        if (!keys.every((k) => typeof answers[k] === 'number')) return null;

        const sessionId = get().sessionId || genSessionId();
        const complete = answers as SurveyAnswers;
        const { totalScore, profile } = calcProfile(complete);
        const result: SurveyResult = {
          sessionId,
          answers: complete,
          totalScore,
          profile,
          createdAt: new Date().toISOString(),
        };
        set({ sessionId, result });
        return result;
      },
      reset: () =>
        set({
          sessionId: genSessionId(),
          currentStep: 0,
          answers: {},
          result: null,
        }),
    }),
    {
      name: 'finance-consult-survey',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
