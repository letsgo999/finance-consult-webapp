'use client';

import { useState, type FormEvent, type KeyboardEvent } from 'react';
import { Button } from '@/components/common/Button';

interface Props {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: Props) {
  const [text, setText] = useState('');

  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t || disabled) return;
    onSend(t);
    setText('');
  };

  const handleKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <form
      onSubmit={submit}
      className="flex gap-2 items-end border-t border-slate-200 bg-white p-3 sticky bottom-0"
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKey}
        placeholder="궁금한 재무 질문을 입력하세요… (Enter=전송, Shift+Enter=줄바꿈)"
        aria-label="재무 상담 질문 입력"
        rows={2}
        disabled={disabled}
        maxLength={2000}
        className="flex-1 resize-none rounded-xl2 border border-slate-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent disabled:bg-slate-50"
      />
      <Button
        type="submit"
        disabled={disabled || !text.trim()}
        className="self-stretch px-5"
      >
        전송
      </Button>
    </form>
  );
}
