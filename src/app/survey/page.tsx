'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProgressBar } from '@/components/survey/ProgressBar';
import { SurveyQuestionCard } from '@/components/survey/SurveyQuestionCard';
import { Button } from '@/components/common/Button';
import { SURVEY_QUESTIONS } from '@/features/scoring/questions';
import { useSurveyStore } from '@/store/surveyStore';
import { genSessionId } from '@/lib/utils';

export default function SurveyPage() {
  const router = useRouter();
  const {
    sessionId,
    currentStep,
    answers,
    setAnswer,
    nextStep,
    prevStep,
    complete,
    reset,
  } = useSurveyStore();

  useEffect(() => {
    if (!sessionId) {
      useSurveyStore.setState({ sessionId: genSessionId() });
    }
  }, [sessionId]);

  const totalSteps = SURVEY_QUESTIONS.length;
  const safeStep = Math.min(currentStep, totalSteps - 1);
  const q = SURVEY_QUESTIONS[safeStep];
  const currentAnswer = answers[q.id];
  const isLast = safeStep === totalSteps - 1;

  const hasAnswer = typeof currentAnswer === 'number';

  const handleNext = async () => {
    if (!hasAnswer) return;
    if (isLast) {
      const result = complete();
      if (!result) return;
      try {
        await fetch('/api/survey', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: result.sessionId,
            answers: result.answers,
            utmSource:
              typeof window !== 'undefined'
                ? new URL(window.location.href).searchParams.get('utm_source') ?? undefined
                : undefined,
          }),
        });
      } catch {
        // 저장 실패해도 결과는 로컬에 있음 — 사용자 플로우 유지
      }
      router.push('/result');
    } else {
      nextStep();
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4 md:py-8 space-y-6">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => (safeStep === 0 ? router.push('/') : prevStep())}
        >
          ← 뒤로
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            reset();
            router.push('/');
          }}
          className="text-xs text-slate-400"
        >
          처음부터
        </Button>
      </div>

      <ProgressBar current={safeStep + 1} total={totalSteps} />

      <SurveyQuestionCard question={q} currentAnswer={currentAnswer} onSelect={setAnswer} />

      <Button
        onClick={handleNext}
        disabled={!hasAnswer}
        fullWidth
      >
        {isLast ? '결과 보기 →' : '다음 →'}
      </Button>
    </div>
  );
}
