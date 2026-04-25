---
template: design
version: 1.2
feature: finance-consult
date: 2026-04-25
author: bkit (autonomous)
project: finance-consult-webapp
version_tag: v1.0
---

# 재테크 상담 웹앱 (finance-consult) Design Document

> **Summary**: Next.js 14 App Router 기반 Fullstack 웹앱. 5문항 설문 → 3단계 성향진단 → 보험/ETF 카드 비교 → Claude API 공감형 상담
>
> **Project**: finance-consult-webapp
> **Version**: v1.0
> **Author**: bkit (autonomous)
> **Date**: 2026-04-25
> **Status**: Draft
> **Planning Doc**: [finance-consult.plan.md](../../01-plan/features/finance-consult.plan.md)

---

## 1. Overview

### 1.1 Design Goals

- **빠른 MVP 출시**: 1주일 내 Vercel 배포 가능한 구조
- **AI 비용 통제**: 설문 완료자만 상담 허용, 서버사이드 프록시로 API 키 보호 + rate limit
- **모바일 우선 UX**: 터치 친화 + LCP < 2.5s
- **법적 안전성**: 면책 3종 + "예시" 라벨링으로 금융자문 리스크 최소화

### 1.2 Design Principles

- **Server Components 우선**: 정적 콘텐츠(랜딩/카드 정보)는 SSR, 인터랙션만 Client Component
- **Single Source of Truth**: 설문 상태는 Zustand 단일 저장소
- **Stateless API**: Route handler는 요청별 독립, 세션은 Supabase에 저장
- **Fail Soft**: Claude 실패 시 "잠시 후 다시 시도" 안내 + 설문 결과는 저장 유지

---

## 2. Architecture

### 2.1 Component Diagram

```
┌──────────────────────┐      ┌──────────────────────┐     ┌──────────────────┐
│  Client (Browser)    │─────▶│  Next.js Route       │────▶│  Claude API      │
│  - Landing           │      │  Handler (Server)    │     │  (Opus/Sonnet)   │
│  - Survey (Zustand)  │      │  /api/consult        │     └──────────────────┘
│  - Result Cards      │◀─────│  /api/survey         │
│  - Chat UI (SSE)     │      └──────┬───────────────┘
└──────────────────────┘             │
                                     ▼
                              ┌──────────────────┐
                              │    Supabase      │
                              │  - survey_logs   │
                              │  - consult_logs  │
                              └──────────────────┘
```

### 2.2 Data Flow

```
[랜딩] → [설문 5문항]
           ↓ (Zustand store)
        [점수합산 클라이언트]
           ↓
        POST /api/survey → Supabase insert
           ↓
        [결과 화면 + 카드 필터링]
           ↓ (사용자가 "AI 상담받기" 클릭)
        POST /api/consult (설문 데이터 + 질문)
           ↓
        Claude API (CFP 프롬프트)
           ↓ streaming response
        [챗 UI 렌더링] + Supabase consult_logs insert
```

### 2.3 Dependencies

| Component | Depends On | Purpose |
|-----------|-----------|---------|
| SurveyStore (Zustand) | - | 설문 답변/진행도 관리 |
| ResultPage | SurveyStore, ProductRepo | 성향 분류 + 카드 필터링 |
| ConsultChat | /api/consult | 상담 UI |
| /api/consult | `@anthropic-ai/sdk`, Supabase | Claude 프록시 + 로그 저장 |
| /api/survey | Supabase | 설문 응답 저장 |

---

## 3. Data Model

### 3.1 Entity Definition

```typescript
// src/types/survey.ts (구현 확정본)
export type AnswerScore = 0 | 1 | 2;  // 각 문항 3지선다로 0/1/2점

export interface SurveyAnswers {
  q1_financialMargin: AnswerScore;   // 재정여유
  q2_sideIncome: AnswerScore;        // 부업현황
  q3_retirement: AnswerScore;        // 노후자금
  q4_occupation: AnswerScore;        // 직종
  q5_adviceDirection: AnswerScore;   // 원하는 조언 방향
}

export type RiskProfile = 'stable' | 'balanced' | 'aggressive';
// 5문항 × 0~2점 = 총 0~10점
//  점수 0~4 → stable(안정보장형)
//  점수 5~6 → balanced(균형성장형)
//  점수 7~10 → aggressive(적극성장형)

export interface SurveyResult {
  sessionId: string;
  answers: SurveyAnswers;
  totalScore: number;
  profile: RiskProfile;
  createdAt: string;
}

// src/types/product.ts
export type ProductCategory = 'insurance' | 'etf';
export type RiskLevel = 1 | 2 | 3 | 4 | 5;  // 1=매우낮음 ~ 5=매우높음

export interface Product {
  id: string;
  category: ProductCategory;
  name: string;
  provider: string;           // 제공사 (예: "삼성생명", "KODEX")
  tagline: string;            // 한 줄 소개
  riskLevel: RiskLevel;
  expectedReturn: string;     // "연 3~5%" 형태
  features: string[];         // 3~5개 불릿
  suitableFor: RiskProfile[]; // 어떤 성향에 적합
  disclaimer: string;
}

// src/types/consult.ts
export interface ConsultMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface ConsultRequest {
  sessionId: string;
  surveyResult: SurveyResult;
  question: string;
  history: ConsultMessage[];
}
```

### 3.2 Scoring Logic

```typescript
// src/features/scoring/logic.ts
export function calcProfile(answers: SurveyAnswers): { totalScore: number; profile: RiskProfile } {
  const total = Object.values(answers).reduce<number>((sum, v) => sum + v, 0);
  const profile: RiskProfile = total <= 4 ? 'stable' : total <= 6 ? 'balanced' : 'aggressive';
  return { totalScore: total, profile };
}
```

### 3.3 Database Schema (Supabase / Postgres)

```sql
-- 설문 응답 로그 (익명)
CREATE TABLE survey_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,                -- 클라이언트 생성 UUID
  answers JSONB NOT NULL,                  -- SurveyAnswer
  total_score INT NOT NULL,
  profile TEXT NOT NULL CHECK (profile IN ('stable','balanced','aggressive')),
  utm_source TEXT,                         -- e.g. 'youtube'
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_survey_logs_session ON survey_logs(session_id);
CREATE INDEX idx_survey_logs_created ON survey_logs(created_at);

-- 상담 로그 (익명)
CREATE TABLE consult_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  survey_log_id UUID REFERENCES survey_logs(id) ON DELETE SET NULL,
  user_message TEXT NOT NULL,
  assistant_message TEXT NOT NULL,
  tokens_in INT,
  tokens_out INT,
  model TEXT,                              -- 'claude-opus-4-7' | 'claude-sonnet-4-6'
  latency_ms INT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_consult_logs_session ON consult_logs(session_id);

-- 상품 시드 데이터 (정적 관리도 가능)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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

-- RLS: 익명 anon 키로는 insert/select만
ALTER TABLE survey_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon insert" ON survey_logs FOR INSERT TO anon WITH CHECK (true);
ALTER TABLE consult_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "service insert" ON consult_logs FOR INSERT TO service_role WITH CHECK (true);
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "anon select active" ON products FOR SELECT TO anon USING (is_active = true);
```

---

## 4. API Specification

### 4.1 Endpoint List

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| POST | `/api/survey` | 설문 응답 저장 | None (anon) |
| POST | `/api/consult` | Claude 상담 (streaming) | None (sessionId required) |
| GET | `/api/products` | 상품 목록 (카테고리/성향 필터) | None (anon) |

### 4.2 Detailed Specification

#### `POST /api/survey`

**Request:**
```json
{
  "sessionId": "uuid-string",
  "answers": { "q1_financialMargin": 2, "q2_sideIncome": 1, "q3_retirement": 2, "q4_occupation": 1, "q5_adviceDirection": 2 },
  "utmSource": "youtube"
}
```
**Response (201):**
```json
{
  "id": "survey-log-uuid",
  "totalScore": 8,
  "profile": "aggressive",
  "recommendedProducts": ["product-id-1", "product-id-2", "product-id-3"]
}
```

#### `POST /api/consult`

**Request:**
```json
{
  "sessionId": "uuid-string",
  "surveyLogId": "survey-log-uuid",
  "question": "제 상황에서 ETF 비중은 얼마가 적절할까요?",
  "history": []
}
```
**Response:** `text/plain; charset=utf-8` (Plain text streaming chunks — 클라이언트 `ReadableStream` 파싱 단순화)
```
안녕하세요!
균형성장형 성향이시군요.
...
```
> 선택: SSE 포맷이 필요하면 route handler에서 `data: ` prefix 추가하고 `Content-Type: text/event-stream` 으로 변경.

**Error Responses:**
- `400` Invalid input (missing sessionId/question)
- `429` Rate limit exceeded (세션당 분당 5회)
- `503` Claude API unavailable (폴백 메시지)

#### `GET /api/products?profile=balanced&category=etf`

**Response (200):**
```json
{
  "products": [
    { "id": "...", "name": "...", "category": "etf", "riskLevel": 3, "...": "..." }
  ]
}
```

---

## 5. UI/UX Design

### 5.1 Screen Layout

```
[랜딩 /]
┌─────────────────────────────────────────┐
│ 헤더 (로고 + "디마불사")                │
├─────────────────────────────────────────┤
│ 히어로: "2분 만에 나에게 맞는           │
│         재무 전략을 확인하세요"          │
│ [CTA 버튼: 지금 시작하기]               │
├─────────────────────────────────────────┤
│ 3단계 설명: 설문 → 진단 → AI 상담        │
├─────────────────────────────────────────┤
│ 푸터 (면책 3종 + 채널 링크)             │
└─────────────────────────────────────────┘

[설문 /survey]
┌─────────────────────────────────────────┐
│ [뒤로] ━━━━━●━━━━━  3/5          │
│                                         │
│ Q3. 노후자금을 얼마나 준비하셨나요?     │
│                                         │
│ ○ 거의 준비 못 함                       │
│ ○ 어느 정도 준비 중                     │
│ ○ 충분히 준비됨                         │
│                                         │
│            [다음 →]                     │
└─────────────────────────────────────────┘

[결과 /result]
┌─────────────────────────────────────────┐
│ 당신은 "균형성장형" 입니다              │
│ 점수 6 / 10                             │
│ (프로필 뱃지 + 2줄 설명)                │
├─────────────────────────────────────────┤
│ [탭: 보험 | ETF]                        │
├─────────────────────────────────────────┤
│ ┌─────────┐ ┌─────────┐ ┌─────────┐    │
│ │ 카드1   │ │ 카드2   │ │ 카드3   │    │
│ │ 리스크★★│ │ 리스크★★│ │ 리스크★ │    │
│ │ 적합도● │ │ 적합도● │ │ 적합도○ │    │
│ └─────────┘ └─────────┘ └─────────┘    │
├─────────────────────────────────────────┤
│      [AI 전문 상담 받기 →]              │
└─────────────────────────────────────────┘

[상담 /consult]
┌─────────────────────────────────────────┐
│ AI 재무상담사 · 균형성장형              │
├─────────────────────────────────────────┤
│ [AI] 안녕하세요! 균형성장형 프로필로   │
│      진단되셨네요...                    │
│ [나] ETF 비중은 얼마가 적절할까요?     │
│ [AI] (5섹션 응답 스트리밍)              │
│                                         │
├─────────────────────────────────────────┤
│ [질문 입력창]              [전송]       │
└─────────────────────────────────────────┘
```

### 5.2 User Flow

```
Home (/) → Survey (/survey) → [5문항 완료] → Result (/result)
                                               ↓
                                          Consult (/consult)
```

### 5.3 Component List

| Component | Location | Responsibility |
|-----------|----------|----------------|
| `LandingHero` | `src/components/landing/` | 히어로 + CTA |
| `DisclaimerFooter` | `src/components/common/` | 법적 면책 3종 |
| `SurveyQuestion` | `src/components/survey/` | 단일 문항 렌더 |
| `ProgressBar` | `src/components/survey/` | 진행도 표시 |
| `ResultProfile` | `src/components/result/` | 성향 뱃지/설명 |
| `ProductCard` | `src/components/cards/` | 단일 상품 카드 |
| `CardFilter` | `src/components/cards/` | 카테고리 탭 |
| `ChatBox` | `src/components/consult/` | 메시지 리스트 |
| `MessageBubble` | `src/components/consult/` | 단일 메시지 |
| `ChatInput` | `src/components/consult/` | 입력창 |

---

## 6. Error Handling

### 6.1 Error Code Definition

| Code | Message | Cause | Handling |
|------|---------|-------|----------|
| 400 | "입력값이 올바르지 않습니다" | zod 검증 실패 | 폼 에러 표시 |
| 429 | "잠시만 쉬어가세요" | rate limit | 60초 후 재시도 안내 |
| 503 | "상담 서비스 일시 중단" | Claude API 오류 | 설문 결과는 유지 + 재시도 버튼 |
| 500 | "알 수 없는 오류" | 서버 에러 | 재시도 + 에러 로그 |

### 6.2 Error Response Format

```json
{ "error": { "code": "RATE_LIMITED", "message": "잠시만 쉬어가세요", "retryAfter": 60 } }
```

---

## 7. Security Considerations

- [x] **API 키 서버 사이드만**: `ANTHROPIC_API_KEY`는 Route handler 내부에서만 사용, 클라이언트 번들 제외 확인 (no `NEXT_PUBLIC_` prefix)
- [x] **입력 검증**: zod schema로 body 검증 (XSS/injection 방어)
- [x] **Rate limit**: `/api/consult` 세션당 분당 5회 (in-memory Map → 차후 Upstash Redis)
- [x] **CSP 헤더**: `next.config.js`에 기본 CSP 적용
- [x] **HTTPS 강제**: Vercel 자동
- [x] **Supabase RLS**: anon 키로는 survey/products 만 접근 가능, consult_logs는 service_role 필요
- [x] **프롬프트 인젝션 방어**: 사용자 질문은 시스템 프롬프트와 분리, `<user_question>` 태그로 래핑
- [x] **금융 면책**: 모든 응답 끝에 자동 면책 suffix 삽입
- [x] **PII 최소화**: 이름/이메일 수집 없음, session UUID만

---

## 8. Test Plan

### 8.1 Test Scope

| Type | Target | Tool |
|------|--------|------|
| Unit Test | `calcProfile()`, zod 스키마 | Vitest |
| Component Test | SurveyQuestion 상호작용 | Vitest + Testing Library |
| API Test | Route handler 응답 | Vitest (mock fetch) |
| E2E Test | 랜딩 → 설문 → 결과 → 상담 | Playwright |

### 8.2 Test Cases (Key)

- [ ] **Happy**: 5문항 완료 → 결과 → 상담 1턴 → Claude 응답 수신
- [ ] **Error**: Claude API 503 → 사용자 친화 안내
- [ ] **Edge**: 점수 경계값 (4→stable, 5→balanced, 7→aggressive)
- [ ] **Edge**: 뒤로가기 후 답변 수정 → 점수 재계산
- [ ] **Security**: rate limit 초과 시 429 반환
- [ ] **Accessibility**: 설문 키보드 네비게이션 (Tab/Enter)

---

## 9. Clean Architecture

### 9.1 Layer Structure

| Layer | Responsibility | Location |
|-------|---------------|----------|
| **Presentation** | React 컴포넌트, App Router 페이지 | `src/components/`, `src/app/` |
| **Application** | 비즈니스 로직 오케스트레이션 | `src/features/`, `src/hooks/` |
| **Domain** | 타입, 점수 로직 | `src/types/`, `src/features/scoring/logic.ts` |
| **Infrastructure** | Supabase/Claude 클라이언트 | `src/lib/supabase.ts`, `src/lib/claude.ts` |

### 9.3 File Import Rules

- Presentation → Application, Domain ✓
- Application → Domain, Infrastructure ✓
- Domain → (외부 의존성 없음) ✓
- Infrastructure → Domain only ✓

---

## 10. Coding Convention Reference

### 10.1 Naming Conventions

| Target | Rule | Example |
|--------|------|---------|
| Components | PascalCase | `SurveyQuestion`, `ProductCard` |
| Functions | camelCase | `calcProfile()`, `handleSubmit()` |
| Constants | UPPER_SNAKE_CASE | `MAX_CONSULT_TURNS`, `CLAUDE_MODEL` |
| Types | PascalCase | `SurveyAnswer`, `RiskProfile` |
| Files (component) | PascalCase.tsx | `SurveyQuestion.tsx` |
| Files (utility) | camelCase.ts | `calcProfile.ts` |
| Folders | kebab-case | `consult/`, `cards/` |

### 10.2 Import Order

```typescript
// 1. external
import { useState } from 'react'
import { create } from 'zustand'
// 2. internal absolute
import { Button } from '@/components/ui/Button'
// 3. relative
import { useSurveyStore } from './store'
// 4. types
import type { SurveyAnswer } from '@/types/survey'
```

### 10.3 Environment Variables

| Prefix | Example | Scope |
|--------|---------|-------|
| `NEXT_PUBLIC_` | `NEXT_PUBLIC_SUPABASE_URL` | Browser OK |
| (no prefix) | `ANTHROPIC_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Server only |

---

## 11. Implementation Guide

### 11.1 File Structure (최종 목표)

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx                 # 랜딩
│   ├── survey/page.tsx
│   ├── result/page.tsx
│   ├── consult/page.tsx
│   └── api/
│       ├── survey/route.ts
│       ├── consult/route.ts
│       └── products/route.ts
├── components/
│   ├── common/ (DisclaimerFooter, Button)
│   ├── landing/ (LandingHero, HowItWorks)
│   ├── survey/ (SurveyQuestion, ProgressBar)
│   ├── result/ (ResultProfile)
│   ├── cards/ (ProductCard, CardFilter)
│   └── consult/ (ChatBox, MessageBubble, ChatInput)
├── features/
│   ├── scoring/logic.ts
│   ├── products/seed.ts         # 시드 데이터
│   └── ai/prompt.ts             # CFP 프롬프트
├── store/
│   └── surveyStore.ts           # Zustand
├── lib/
│   ├── supabase.ts
│   ├── claude.ts
│   └── rateLimit.ts
├── types/
│   ├── survey.ts
│   ├── product.ts
│   └── consult.ts
└── styles/globals.css
```

### 11.2 Implementation Order

1. [ ] Next.js 14 프로젝트 초기화 + Tailwind + TypeScript
2. [ ] 타입 정의 (`src/types/*.ts`)
3. [ ] 점수 로직 + 프롬프트 템플릿 (순수 함수)
4. [ ] Supabase 클라이언트 + 스키마 SQL 문서화
5. [ ] Claude 클라이언트 + Route handler (`/api/consult`, `/api/survey`)
6. [ ] 상품 시드 데이터
7. [ ] 디자인 시스템 (Button, Card, Input)
8. [ ] 랜딩 페이지 + 면책 푸터
9. [ ] 설문 페이지 (Zustand 상태)
10. [ ] 결과 페이지 + 카드 필터링
11. [ ] 상담 페이지 + 스트리밍 UI
12. [ ] 반응형 QA + Lighthouse
13. [ ] Vercel 배포 + 환경변수 세팅

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-25 | 초안 작성 (Plan 기반) | bkit (autonomous) |
