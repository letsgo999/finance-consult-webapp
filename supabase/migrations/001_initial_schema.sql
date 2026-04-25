-- ─────────────────────────────────────────────
-- finance-consult 초기 스키마 (Supabase / Postgres)
-- Run order: Supabase SQL Editor → paste → execute
-- ─────────────────────────────────────────────

-- 설문 응답 로그 (익명)
CREATE TABLE IF NOT EXISTS survey_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  answers JSONB NOT NULL,
  total_score INT NOT NULL CHECK (total_score >= 0 AND total_score <= 10),
  profile TEXT NOT NULL CHECK (profile IN ('stable','balanced','aggressive')),
  utm_source TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_survey_logs_session ON survey_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_survey_logs_created ON survey_logs(created_at DESC);

-- 상담 로그
CREATE TABLE IF NOT EXISTS consult_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  survey_log_id UUID REFERENCES survey_logs(id) ON DELETE SET NULL,
  user_message TEXT NOT NULL,
  assistant_message TEXT NOT NULL,
  tokens_in INT,
  tokens_out INT,
  model TEXT,
  latency_ms INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_consult_logs_session ON consult_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_consult_logs_created ON consult_logs(created_at DESC);

-- 상품 시드 데이터 (선택: src/features/products/seed.ts 에도 동일 데이터 존재)
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,              -- e.g. 'ins-001', 'etf-001'
  category TEXT NOT NULL CHECK (category IN ('insurance','etf')),
  name TEXT NOT NULL,
  provider TEXT NOT NULL,
  tagline TEXT NOT NULL,
  risk_level INT NOT NULL CHECK (risk_level BETWEEN 1 AND 5),
  expected_return TEXT,
  features JSONB NOT NULL,
  suitable_for TEXT[] NOT NULL,
  disclaimer TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category) WHERE is_active;
CREATE INDEX IF NOT EXISTS idx_products_risk ON products(risk_level) WHERE is_active;

-- ─────────────────────────────────────────────
-- RLS (Row Level Security) 설정
-- ─────────────────────────────────────────────
ALTER TABLE survey_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon insert survey" ON survey_logs;
CREATE POLICY "anon insert survey"
  ON survey_logs FOR INSERT
  TO anon
  WITH CHECK (true);

ALTER TABLE consult_logs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "service insert consult" ON consult_logs;
CREATE POLICY "service insert consult"
  ON consult_logs FOR INSERT
  TO service_role
  WITH CHECK (true);
-- anon 은 insert/select 모두 차단 (policy 없음 = deny by default)

ALTER TABLE products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "anon select active products" ON products;
CREATE POLICY "anon select active products"
  ON products FOR SELECT
  TO anon
  USING (is_active = true);

-- ─────────────────────────────────────────────
-- 90일 이상 로그 자동 삭제 (선택 - pg_cron 확장 필요)
-- ─────────────────────────────────────────────
-- SELECT cron.schedule('delete-old-logs', '0 3 * * *', $$
--   DELETE FROM survey_logs WHERE created_at < NOW() - INTERVAL '90 days';
--   DELETE FROM consult_logs WHERE created_at < NOW() - INTERVAL '90 days';
-- $$);
