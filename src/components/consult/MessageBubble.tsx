import type { ConsultMessage } from '@/types/consult';
import { cn } from '@/lib/utils';

export function MessageBubble({ message }: { message: ConsultMessage }) {
  const isUser = message.role === 'user';
  return (
    <div className={cn('flex', isUser ? 'justify-end' : 'justify-start')}>
      <div
        className={cn(
          'max-w-[85%] rounded-2xl px-4 py-3 text-sm md:text-base whitespace-pre-wrap leading-relaxed',
          isUser
            ? 'bg-brand-600 text-white rounded-br-sm'
            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm'
        )}
      >
        {!isUser && (
          <div className="text-xs font-semibold text-brand-600 mb-1">
            🤝 AI 재무상담사
          </div>
        )}
        {message.content}
      </div>
    </div>
  );
}
