import { NextResponse } from 'next/server';
import { z } from 'zod';
import { calcProfile } from '@/features/scoring/logic';
import { filterProducts } from '@/features/products/filter';
import { getSupabaseAnon, isSupabaseConfigured } from '@/lib/supabase';

export const runtime = 'nodejs';

const answerSchema = z.union([z.literal(0), z.literal(1), z.literal(2)]);

const bodySchema = z.object({
  sessionId: z.string().min(4).max(80),
  answers: z.object({
    q1_financialMargin: answerSchema,
    q2_sideIncome: answerSchema,
    q3_retirement: answerSchema,
    q4_occupation: answerSchema,
    q5_adviceDirection: answerSchema,
  }),
  utmSource: z.string().max(50).optional(),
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

  const { sessionId, answers, utmSource } = parsed;
  const { totalScore, profile } = calcProfile(answers);
  const recommended = filterProducts({ profile, limit: 6 }).map((p) => p.id);

  let savedId: string | null = null;
  if (isSupabaseConfigured) {
    const supabase = getSupabaseAnon();
    if (supabase) {
      const { data, error } = await supabase
        .from('survey_logs')
        .insert({
          session_id: sessionId,
          answers,
          total_score: totalScore,
          profile,
          utm_source: utmSource ?? null,
          user_agent: req.headers.get('user-agent') ?? null,
        })
        .select('id')
        .single();
      if (!error && data) savedId = data.id as string;
    }
  }

  return NextResponse.json(
    {
      id: savedId,
      totalScore,
      profile,
      recommendedProducts: recommended,
    },
    { status: 201 }
  );
}
