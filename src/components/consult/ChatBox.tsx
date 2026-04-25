'use client';

import { useEffect, useRef } from 'react';
import type { ConsultMessage } from '@/types/consult';
import { MessageBubble } from './MessageBubble';

interface Props {
  messages: ConsultMessage[];
  streaming?: string;
}

export function ChatBox({ messages, streaming }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, streaming]);

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 min-h-[400px]"
      role="log"
      aria-live="polite"
      aria-atomic="false"
    >
      {messages.length === 0 && !streaming && (
        <div className="text-center text-slate-400 py-8 text-sm">
          AI 재무상담사가 당신의 질문을 기다리고 있습니다.
        </div>
      )}
      {messages.map((m) => (
        <MessageBubble key={`${m.role}-${m.timestamp}`} message={m} />
      ))}
      {streaming && (
        <MessageBubble
          message={{
            role: 'assistant',
            content: streaming + '▍',
            timestamp: new Date().toISOString(),
          }}
        />
      )}
    </div>
  );
}
