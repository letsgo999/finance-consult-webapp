import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getClaudeClient, CLAUDE_PRIMARY_MODEL } from '@/lib/claude';
import { buildSystemPrompt, FALLBACK_MESSAGE } from '@/features/ai/prompt';
import { checkRateLimit, buildRateLimitKey, getClientIp } from '@/lib/rateLimit';
import { getSupabaseService } from '@/lib/supabase';

export const runtime = 'nodejs';
export const maxDuration = 60;

const answerSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);

const surveyResultSchema = z.object({
  sessionId: z.string().min(4).max(80),
  answers: z.object({
    q1_financialMargin: answerSchema,
    q2_sideIncome: answerSchema,
    q3_retirement: answerSchema,
    q4_occupation: answerSchema,
    q5_adviceDirection: answerSchema,
  }),
  totalScore: z.number().int().min(0).max(10),
  profile: z.enum(['stable', 'balanced', 'aggressive']),
  createdAt: z.string(),
});

const bodySchema = z.object({
  sessionId: z.string().min(4).max(80),
  surveyResult: surveyResultSchema,
  question: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string(),
        timestamp: z.string().optional(),
      })
    )
    .max(20)
    .default([]),
});

export async function POST(req: Request) {
  let parsed;
  try {
    const body = await req.json();
    parsed = bodySchema.parse(body);
  } catch {
    return NextResponse.json(
      { error: { code: 'INVALID_INPUT', message: '입력값이 올바르지 않습니다.' } },
      { status: 400 }
    );
  }

  const { sessionId, surveyResult, question, history } = parsed;

  const rlKey = buildRateLimitKey('consult', sessionId, getClientIp(req));
  const rl = checkRateLimit(rlKey, { windowMs: 60_000, max: 5 });
  if (!rl.allowed) {
    return NextResponse.json(
      {
        error: {
          code: 'RATE_LIMITED',
          message: '잠시만 쉬어가세요.',
          retryAfter: rl.retryAfterSec,
        },
      },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfterSec) } }
    );
  }

  const claude = getClaudeClient();
  if (!claude) {
    const encoder = new TextEncoder();
    return new Response(
      new ReadableStream({
        start(controller) {
          controller.enqueue(encoder.encode(FALLBACK_MESSAGE));
          controller.close();
        },
      }),
      { status: 200, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
    );
  }

  const systemPrompt = buildSystemPrompt(surveyResult);

  const MAX_HISTORY_TURNS = 10;
  const MAX_HISTORY_CHARS = 2000;
  const trimmedHistory = history
    .slice(-MAX_HISTORY_TURNS)
    .map((m) => ({
      role: m.role,
      content: m.content.slice(0, MAX_HISTORY_CHARS),
    }));

  const sanitizedQuestion = question
    .slice(0, 2000)
    .replace(/<\/?user_question>/gi, '');

  const messages = [
    ...trimmedHistory,
    {
      role: 'user' as const,
      content: `<user_question>\n${sanitizedQuestion}\n</user_question>`,
    },
  ];

  const startTime = Date.now();
  let fullText = '';

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        const apiStream = await claude.messages.stream({
          model: CLAUDE_PRIMARY_MODEL,
          max_tokens: 1024,
          temperature: 0.3,
          system: systemPrompt,
          messages,
        });

        for await (const event of apiStream) {
          if (
            event.type === 'content_block_delta' &&
            event.delta.type === 'text_delta'
          ) {
            const chunk = event.delta.text;
            fullText += chunk;
            controller.enqueue(encoder.encode(chunk));
          }
        }

        controller.close();

        const latency = Date.now() - startTime;
        const supabase = getSupabaseService();
        if (supabase) {
          supabase
            .from('consult_logs')
            .insert({
              session_id: sessionId,
              user_message: question,
              assistant_message: fullText,
              model: CLAUDE_PRIMARY_MODEL,
              latency_ms: latency,
            })
            .then(() => undefined, () => undefined);
        }
      } catch {
        if (!fullText) controller.enqueue(encoder.encode(FALLBACK_MESSAGE));
        controller.close();
      }
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Accel-Buffering': 'no',
    },
  });
}
