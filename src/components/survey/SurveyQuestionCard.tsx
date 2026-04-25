'use client';

import type { SurveyQuestion } from '@/features/scoring/questions';
import type { AnswerScore, SurveyAnswers } from '@/types/survey';
import { cn } from '@/lib/utils';

interface Props {
  question: SurveyQuestion;
  currentAnswer?: AnswerScore;
  onSelect: (id: keyof SurveyAnswers, score: AnswerScore) => void;
}

export function SurveyQuestionCard({ question, currentAnswer, onSelect }: Props) {
  return (
    <div className="card p-6 md:p-8 space-y-6">
      <div>
        <h2 className="text-xl md:text-2xl font-bold leading-tight">{question.title}</h2>
        {question.description && (
          <p className="mt-2 text-sm text-slate-500">{question.description}</p>
        )}
      </div>

      <fieldset className="space-y-3">
        <legend className="sr-only">{question.title}</legend>
        {question.options.map((opt, idx) => {
          const selected = currentAnswer === opt.score;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelect(question.id, opt.score)}
              className={cn(
                'w-full text-left px-5 py-4 rounded-xl2 border-2 transition flex items-center gap-3',
                selected
                  ? 'border-brand-500 bg-brand-50 text-brand-800'
                  : 'border-slate-200 bg-white hover:border-brand-300 hover:bg-brand-50/30'
              )}
              aria-pressed={selected}
            >
              <span
                className={cn(
                  'w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center',
                  selected ? 'border-brand-500 bg-brand-500' : 'border-slate-300'
                )}
              >
                {selected && <span className="w-2 h-2 bg-white rounded-full" />}
              </span>
              <span className="font-medium">{opt.label}</span>
            </button>
          );
        })}
      </fieldset>
    </div>
  );
}
