---
template: plan
version: 1.2
feature: finance-consult
date: 2026-04-25
author: bkit (autonomous)
project: finance-consult-webapp
version_tag: v1.0
---

# 재테크 상담 웹앱 (finance-consult) Planning Document

> **Summary**: 30~50대 직장인 대상 AI 맞춤 재무 상담 서비스. 2분 설문 → 투자성향 자동 진단 → 보험/ETF 카드 비교 → Claude AI 공감형 상담 제공
>
> **Project**: finance-consult-webapp
> **Version**: v1.0
> **Author**: bkit (autonomous)
> **Date**: 2026-04-25
> **Status**: Draft

---

## Executive Summary

| Perspective | Content |
|-------------|---------|
| **Problem** | 30~50대 직장인은 금융 지식 부족과 복잡한 상품 비교로 재무 의사결정에 심리적 장벽을 겪고 있음. 기존 상담 채널은 영업 중심으로 신뢰 부족. |
| **Solution** | 2분 설문 기반 투자성향 자동 진단 + 카드형 보험/ETF 비교 UI + Claude Opus/Sonnet 기반 공감형 AI 상담을 결합한 모바일 우선 웹앱 |
| **Function/UX Effect** | 로그인 없이 즉시 체험 → 진단 결과 기반 맞춤 카드 노출 → AI 상담 대화창 → 유튜브 채널(디마불사)에서 CTA로 자연 유입 |
| **Core Value** | "복잡한 금융 지식 없이 2분 내 본인 맞춤 상품 확인 + 15년 경력 CFP 수준 AI 상담을 24/7 무료로" |

---

## 1. Overview

### 1.1 Purpose

30~50대 직장인이 **짧은 시간 안에 본인에게 맞는 재무 상품(보험·ETF)을 이해**하고, **AI 전문가의 공감형 상담**을 받아 재무 의사결정의 심리적 장벽을 낮추는 웹 서비스를 제공한다.

### 1.2 Background

- 기존 금융상품 비교 서비스는 **단순 요율·수익률 나열**에 그쳐 사용자가 본인에게 맞는지 판단하기 어렵다.
- 대면/전화 상담 채널은 **영업 인센티브 구조**로 인한 신뢰도 이슈가 있다.
- 유튜브 "디마불사" 채널의 **기존 시청자 풀**을 활용한 신뢰 기반 유입 흐름 설계가 가능하다.
- Claude Opus/Sonnet API가 성숙하여 **CFP(공인재무설계사) 수준 페르소나**의 응답 품질이 MVP 수준에서 실현 가능하다.

### 1.3 Related Documents

- Requirements: [개발 지침서 Google Docs](https://docs.google.com/document/d/123t3EHc2zJRHbm6SOn2y-NyRoS7jog_2V5G60E2VhJ8/edit)
- References: Claude API 문서, Supabase 문서, Next.js 14 App Router

---

## 2. Scope

### 2.1 In Scope

- [ ] 랜딩 페이지 (히어로 + CTA + 면책 문구)
- [ ] 5문항 투자성향 설문 (진행바/뒤로가기 지원)
- [ ] 점수 합산 로직 (3~10점 → 3가지 성향 분류)
- [ ] 보험/ETF 카드 비교 컴포넌트 (필터/리스크/적합도)
- [ ] Claude API 연동 AI 상담 (서버사이드, 프롬프트 내장)
- [ ] 반응형 모바일 우선 UI (Tailwind)
- [ ] Supabase 저장 (설문 응답 / 상담 로그 / 익명 분석)
- [ ] Vercel 배포 + 커스텀 도메인 준비
- [ ] 3가지 법적 면책 문구 삽입

### 2.2 Out of Scope (MVP 제외)

- 회원 가입/로그인 기능 (MVP는 익명 세션)
- 결제 및 상품 실제 가입 기능 (정보 제공만)
- 관리자 대시보드 (v1.0 이후)
- 실시간 상품 가격 크롤링 (정적 시드 데이터로 시작)
- 다국어 지원 (한국어 전용)
- 모바일 네이티브 앱

---

## 3. Requirements

### 3.1 Functional Requirements

| ID | Requirement | Priority | Status |
|----|-------------|----------|--------|
| FR-01 | 5문항 설문 UI + 진행바 + 뒤로가기 | High | Pending |
| FR-02 | 점수 합산 → 3가지 성향(안정보장/균형성장/적극성장) 자동 분류 | High | Pending |
| FR-03 | Claude API 서버사이드 연동 (`/api/consult`) | High | Pending |
| FR-04 | CFP 페르소나 프롬프트 (공감→진단→성향판정→실천방향→격려) | High | Pending |
| FR-05 | 보험/ETF 카드 UI (3~4개, 필터링, 리스크레벨, 적합도) | High | Pending |
| FR-06 | 랜딩 페이지 + 법적 면책 3종 | High | Pending |
| FR-07 | Supabase 설문/상담 로그 저장 | Medium | Pending |
| FR-08 | 반응형 (모바일 우선) | High | Pending |
| FR-09 | YouTube CTA 추적 파라미터 처리 (?utm_source=youtube) | Low | Pending |

### 3.2 Non-Functional Requirements

| Category | Criteria | Measurement Method |
|----------|----------|-------------------|
| Performance | Lighthouse 성능 ≥ 85 / LCP < 2.5s | Lighthouse CI |
| Security | API 키 서버 사이드 전용, OWASP Top 10 기본 방어 | code-analyzer / security-architect |
| Accessibility | WCAG 2.1 AA 기본 충족 (폼 라벨, 키보드 포커스) | axe-core |
| Compliance | 법적 면책 3종 모든 페이지 푸터 노출 | 수동 검증 |
| AI Quality | Claude 응답 400~500자 / 5섹션 구조 준수율 ≥ 90% | 프롬프트 테스트 |

---

## 4. Success Criteria

### 4.1 Definition of Done

- [ ] 모든 FR 구현 완료
- [ ] Next.js 빌드 성공 (`next build`)
- [ ] Vercel 프리뷰 배포 성공
- [ ] 설문→진단→카드→상담 엔드 투 엔드 플로우 수동 QA 통과
- [ ] 법적 면책 문구 3종 확인
- [ ] README 작성

### 4.2 Quality Criteria

- [ ] Lighthouse Performance ≥ 85 (모바일)
- [ ] Zero TypeScript errors / Zero lint errors
- [ ] Claude API 키는 서버사이드만 (클라이언트 노출 0건)
- [ ] Gap Analysis Match Rate ≥ 90%

---

## 5. Risks and Mitigation

| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Claude API 호출 비용 급증 | High | Medium | 설문 완료자에게만 상담 허용 + rate limit + Sonnet 폴백 |
| 금융 상품 정보 부정확/법적 이슈 | High | Medium | 면책 문구 필수 + 시드 데이터는 "예시" 라벨 + 자문 링크 제공 |
| Supabase 무료 티어 한도 초과 | Medium | Low | 익명 세션 + 최소 필드 저장 + 90일 자동 삭제 정책 |
| 모바일 반응형 불일치 | Medium | Medium | Tailwind breakpoint 설계 + Chrome DevTools 시뮬레이션 QA |
| 프롬프트 응답 품질 편차 | Medium | High | few-shot 예시 3개 내장 + temperature 0.3 + 5섹션 강제 |

---

## 6. Architecture Considerations

### 6.1 Project Level Selection

| Level | Characteristics | Recommended For | Selected |
|-------|-----------------|-----------------|:--------:|
| **Starter** | Simple structure | Static sites, portfolios | ☐ |
| **Dynamic** | Feature-based modules, BaaS integration | Web apps with backend, SaaS MVPs | ✅ |
| **Enterprise** | Strict layer separation, DI | High-traffic systems | ☐ |

**선택 이유**: DB(Supabase) + 외부 API(Claude) + Fullstack Next.js 구조로 Dynamic이 최적. Enterprise 레벨의 DI/layer 분리는 MVP에 과도함.

### 6.2 Key Architectural Decisions

| Decision | Options | Selected | Rationale |
|----------|---------|----------|-----------|
| Framework | Next.js 14 / React SPA / Vue | **Next.js 14 (App Router)** | PRD 명시, SSR/Route Handler로 Claude API 서버화 용이 |
| State Management | Context / Zustand / Redux | **Zustand** | 설문 진행상태 간단관리, Context보다 성능 우수 |
| API Client | fetch / axios / react-query | **fetch + SWR** | Next.js 기본, 캐싱 간단 |
| Form Handling | react-hook-form / formik / native | **react-hook-form** | 설문 5문항 유효성 검증 간결 |
| Styling | Tailwind / CSS Modules / styled-components | **Tailwind CSS** | PRD 명시, 빠른 프로토타입 |
| Testing | Jest / Vitest / Playwright | **Vitest + Playwright** | Vite 친화, E2E는 설문→상담 플로우 |
| Backend | BaaS (Supabase) / Custom / Serverless | **Supabase + Next.js Route Handler** | PRD 명시, Route Handler로 Claude API 프록시 |
| AI | Claude API direct / via proxy | **Next.js Route Handler 프록시** | API 키 보안 + rate limiting |

### 6.3 Clean Architecture Approach

```
Selected Level: Dynamic

Folder Structure:
finance-consult/
├── src/
│   ├── app/                        # Next.js 14 App Router
│   │   ├── page.tsx                # 랜딩
│   │   ├── survey/page.tsx         # 설문
│   │   ├── result/page.tsx         # 진단 결과 + 카드
│   │   ├── consult/page.tsx        # AI 상담
│   │   ├── api/
│   │   │   └── consult/route.ts    # Claude API 프록시
│   │   └── layout.tsx
│   ├── components/
│   │   ├── survey/                 # SurveyQuestion, ProgressBar
│   │   ├── result/                 # RiskBadge, ProfileCard
│   │   ├── cards/                  # ProductCard, CardFilter
│   │   └── consult/                # ChatBox, MessageBubble
│   ├── features/
│   │   ├── scoring/                # 점수 로직
│   │   ├── products/               # 상품 시드 데이터
│   │   └── ai/                     # 프롬프트 템플릿
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── claude.ts
│   │   └── utils.ts
│   ├── types/
│   │   ├── survey.ts
│   │   ├── product.ts
│   │   └── consult.ts
│   └── styles/
├── public/
├── .env.local                      # (gitignored)
├── next.config.js
├── tailwind.config.ts
└── package.json
```

---

## 7. Convention Prerequisites

### 7.1 Existing Project Conventions

- [ ] `CLAUDE.md` has coding conventions section (초기 프로젝트, 생성 예정)
- [ ] `docs/01-plan/conventions.md` (Phase 2 에서 생성 예정)
- [ ] ESLint / Prettier / TypeScript 설정 (Next.js 14 템플릿으로 자동)

### 7.2 Conventions to Define/Verify

| Category | Current State | To Define | Priority |
|----------|---------------|-----------|:--------:|
| **Naming** | missing | camelCase(var), PascalCase(Component), kebab-case(file) | High |
| **Folder structure** | missing | 위 6.3 구조 준수 | High |
| **Import order** | missing | react → next → 3rd party → alias(@/) → relative | Medium |
| **Environment variables** | missing | NEXT_PUBLIC_ prefix 공개변수만 | High |
| **Error handling** | missing | Route handler try/catch + 사용자 친화 메시지 | Medium |

### 7.3 Environment Variables Needed

| Variable | Purpose | Scope | To Be Created |
|----------|---------|-------|:-------------:|
| `ANTHROPIC_API_KEY` | Claude API 호출 | **Server only** | ☐ (배포 전) |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase endpoint | Client | ☐ (배포 전) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | Client | ☐ (배포 전) |
| `SUPABASE_SERVICE_ROLE_KEY` | 관리용 (선택) | Server only | ☐ (선택적) |

### 7.4 Pipeline Integration

9단계 Development Pipeline 적용:

| Phase | Status | Document Location | Command |
|-------|:------:|-------------------|---------|
| Phase 1 (Schema) | ☐ | `docs/01-plan/schema.md` | `/phase-1-schema` |
| Phase 2 (Convention) | ☐ | `docs/01-plan/conventions.md` | `/phase-2-convention` |
| Phase 3 (Mockup) | ☐ | `docs/01-plan/mockup.md` | `/phase-3-mockup` |
| Phase 4 (API) | ☐ | 코드 (`src/app/api/`) | `/phase-4-api` |
| Phase 5 (Design System) | ☐ | `src/components/` | `/phase-5-design-system` |
| Phase 6 (UI Integration) | ☐ | 코드 (`src/app/`) | `/phase-6-ui-integration` |
| Phase 7 (SEO/Security) | ☐ | `src/app/layout.tsx` + meta | `/phase-7-seo-security` |
| Phase 8 (Review) | ☐ | 코드 전체 | `/phase-8-review` |
| Phase 9 (Deployment) | ☐ | Vercel | `/phase-9-deployment` |

---

## 8. Next Steps

1. [x] Plan 문서 작성 완료
2. [ ] `/pdca design finance-consult` 로 Design 문서 작성
3. [ ] Phase 1 스키마 정의 (점수 로직 + DB 테이블)
4. [ ] Next.js 14 프로젝트 초기화 (`create-next-app`)
5. [ ] 단계별 구현 → 배포

---

## Version History

| Version | Date | Changes | Author |
|---------|------|---------|--------|
| 0.1 | 2026-04-25 | 초안 작성 (PRD 기반 자동 생성) | bkit (autonomous) |
