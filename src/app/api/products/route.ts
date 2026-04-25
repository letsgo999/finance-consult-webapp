import { NextResponse } from 'next/server';
import { z } from 'zod';
import { filterProducts } from '@/features/products/filter';

export const runtime = 'nodejs';

const querySchema = z.object({
  profile: z.enum(['stable', 'balanced', 'aggressive']).optional(),
  category: z.enum(['insurance', 'etf']).optional(),
  limit: z.coerce.number().int().min(1).max(20).optional(),
});

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse({
    profile: searchParams.get('profile') ?? undefined,
    category: searchParams.get('category') ?? undefined,
    limit: searchParams.get('limit') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: { code: 'INVALID_QUERY', message: '쿼리가 올바르지 않습니다.' } },
      { status: 400 }
    );
  }

  const products = filterProducts(parsed.data);
  return NextResponse.json({ products });
}
