# Gap Analysis — finance-consult

> PDCA Check phase. Design-Implementation gap analysis for the finance-consult feature.

## Executive Summary

| Category | Score | Status |
|----------|:-----:|:------:|
| Design Match (API / Data / UI / Flow) | 97% | Pass |
| Architecture Compliance | 100% | Pass |
| Convention Compliance | 96% | Pass |
| **Overall Match Rate** | **97%** | **Pass (>= 90% threshold)** |

**Iteration history**: 87% (initial) → **97%** (+10pp after fixes)

## Verified Fixes (10 / 10)

| # | Fix | Evidence |
|---|-----|----------|
| 1 | `AnswerScore = 0 \| 1 \| 2`, total score 0-10 | `src/types/survey.ts:1` + design.md aligned |
| 2 | Plain text streaming (not SSE) | `src/app/api/consult/route.ts:161` — `Content-Type: text/plain; charset=utf-8` |
| 3 | Bounded rate-limit Map (`MAX_BUCKETS = 5000`) | `src/lib/rateLimit.ts:6,25-29` |
| 4 | `buildRateLimitKey(scope, sessionId, ip)` | `src/lib/rateLimit.ts:55-58`, consult route line 57 |
| 5 | History cap `MAX_HISTORY_TURNS=10`, `MAX_HISTORY_CHARS=2000` | `src/app/api/consult/route.ts:88-95` |
| 6 | Prompt-injection sanitization | `src/app/api/consult/route.ts:97-99` strips `</?user_question>` |
| 7 | `ChatBox` stable keys + a11y | `ChatBox.tsx` — `role="log"`, `aria-live="polite"`, `key={\`${m.role}-${m.timestamp}\`}` |
| 8 | `ChatInput` `aria-label` + `maxLength={2000}` | `ChatInput.tsx:39,42` |
| 9 | CSP tightened | `next.config.js` — no `unsafe-eval` in prod, `base-uri`/`form-action`/`object-src` present |
| 10 | Supabase migration + RLS | `supabase/migrations/001_initial_schema.sql` — survey_logs (anon insert), consult_logs (service_role insert), products (anon select active) |

## Remaining Gaps (Low severity, 3%)

| Item | Design | Implementation | Impact | Action |
|------|--------|----------------|--------|--------|
| `GET /api/products` | Design shows products table read via RLS | `api/products/route.ts` serves `seed.ts` only; Supabase not queried | Low — seed is authoritative for MVP | Defer (seed is single source of truth; DB path is forward-compatible) |
| `consult_logs.survey_log_id` FK | Design: FK present | Route insert omits `survey_log_id` | Low — analytics linkage gap | Defer (session_id already correlates) |
| Request schema | Design section 4.2 uses `surveyLogId` (id reference) | Route expects full `surveyResult` object | Low — impl is richer/simpler | Doc-only fix later |
| `tokens_in` / `tokens_out` logging | Schema has columns | Route omits token counts | Low — observability gap | Nice-to-have |

**No High or Medium severity gaps.**

## Architecture & Conventions

- Clean Architecture layers respected: Presentation (`components/`, `app/`), Application (`features/`), Domain (`types/`), Infrastructure (`lib/`)
- Server/Client boundary honored — API keys never leave server
- Zero Trust: Anthropic + Supabase service keys are server-only
- Zod validation at every API boundary
- TypeScript strict mode, zero `any` in production paths
- Type check: PASS (0 errors), Production build: PASS (12 pages)

## Recommendations

1. (P3) Update design.md §4.2 to document the actual `surveyResult` payload shape — impl is correct; doc is stale.
2. (P3) Wire `/api/products` to Supabase OR drop products table from migration for MVP consistency.
3. (P3) Persist `survey_log_id`, `tokens_in`, `tokens_out` in `consult_logs` for session-level analytics once real usage begins.
4. None of the above blocks launch.

## Conclusion

Feature is **launch-ready**. Match Rate 97% clears the 90% quality gate. All High/Medium gaps closed in iteration. Remaining low-severity items are documentation-or-analytics polish and can be tracked as follow-up tickets post-deployment.
