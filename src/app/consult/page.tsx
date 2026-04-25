'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSurveyStore } from '@/store/surveyStore';
import { ChatBox } from '@/components/consult/ChatBox';
import { ChatInput } from '@/components/consult/ChatInput';
import { PROFILE_LABEL } from '@/types/survey';
import type { ConsultMessage } from '@/types/consult';
import { FALLBACK_MESSAGE } from '@/features/ai/prompt';

export default function ConsultPage() {
  const router = useRouter();
  const result = useSurveyStore((s) => s.result);
  const [hydrated, setHydrated] = useState(false);
  const [messages, setMessages] = useState<ConsultMessage[]>([]);
  const [streaming, setStreaming] = useState<string>('');
  const [busy, setBusy] = useState(false);

  useEffect(() => setHydrated(true), []);

  useEffect(() => {
    if (hydrated && !result) router.replace('/survey');
  }, [hydrated, result, router]);

  useEffect(() => {
    if (result && messages.length === 0) {
      setMessages([
        {
          role: 'assistant',
          content:
            `안녕하세요! 저는 당신의 재무 고민에 함께할 AI 상담사입니다. 😊\n\n` +
            `진단 결과 "${PROFILE_LABEL[result.profile]}" (점수 ${result.totalScore}/10) 성향으로 분석되었습니다.\n\n` +
            `궁금하신 점을 자유롭게 물어보세요. 예:\n` +
            `· "제 성향에 ETF 비중은 얼마가 적절할까요?"\n` +
            `· "노후 준비를 50대부터 시작해도 늦지 않았을까요?"\n` +
            `· "종신보험과 정기보험 중 뭐가 더 나을까요?"`,
          timestamp: new Date().toISOString(),
        },
      ]);
    }
  }, [result, messages.length]);

  const handleSend = async (text: string) => {
    if (!result || busy) return;
    setBusy(true);

    const userMsg: ConsultMessage = {
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setStreaming('');

    try {
      const res = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: result.sessionId,
          surveyResult: result,
          question: text,
          history: messages,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const retry = data?.error?.retryAfter;
        const msg =
          res.status === 429
            ? `잠시만 쉬어가세요. ${retry ?? 60}초 후 다시 시도해 주세요.`
            : FALLBACK_MESSAGE;
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: msg, timestamp: new Date().toISOString() },
        ]);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: FALLBACK_MESSAGE,
            timestamp: new Date().toISOString(),
          },
        ]);
        return;
      }

      const decoder = new TextDecoder();
      let accumulated = '';
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setStreaming(accumulated);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: accumulated || FALLBACK_MESSAGE,
          timestamp: new Date().toISOString(),
        },
      ]);
      setStreaming('');
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: FALLBACK_MESSAGE,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setBusy(false);
    }
  };

  if (!hydrated || !result) {
    return (
      <div className="py-20 text-center text-slate-500">상담 준비 중…</div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-14rem)] -mx-4 md:-mx-0 card overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 bg-white flex items-center justify-between">
        <div>
          <h1 className="font-bold text-slate-900">AI 재무상담사</h1>
          <p className="text-xs text-slate-500">
            진단: {PROFILE_LABEL[result.profile]} · 점수 {result.totalScore}/10
          </p>
        </div>
        <span className="inline-flex items-center gap-1 text-xs text-emerald-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          온라인
        </span>
      </div>
      <ChatBox messages={messages} streaming={streaming} />
      <ChatInput onSend={handleSend} disabled={busy} />
    </div>
  );
}
