# 디마불사 재무상담 웹앱 (finance-consult)

> 30~50대 직장인을 위한 AI 기반 맞춤 재무 상담 서비스 — Next.js 14 + Supabase + Claude API

## 📖 개요

**2분 설문 → 투자성향 자동 진단 → 보험/ETF 카드 비교 → Claude AI 공감형 상담**

- **타겟**: 30~50대 직장인
- **플로우**: 설문(5문항) → 성향 3분류(안정/균형/적극) → 카드형 상품 비교 → AI 상담
- **AI 상담**: Claude API, "15년 경력 CFP" 페르소나, 5섹션 구조(공감→진단→판정→실천→격려)
- **비즈니스**: YouTube 디마불사 채널 → 웹앱 자연 유입

## 🚀 빠른 시작

### 0. 다른 PC에서 이어서 개발하는 경우

```bash
# 레포 클론
git clone https://github.com/letsgo999/finance-consult-webapp.git
cd finance-consult-webapp
```

> 사전 요구사항: Node.js 20+, npm 10+, git. Windows는 WSL2 / Git Bash 권장.

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.example` 을 `.env.local` 로 복사하고 값을 채웁니다:

```bash
cp .env.example .env.local
```

| 변수 | 설명 | 필수 |
|------|------|:----:|
| `ANTHROPIC_API_KEY` | Claude API 키 (서버 전용) | ✅ |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL | 선택* |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key | 선택* |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role (상담 로그용) | 선택* |
| `NEXT_PUBLIC_SITE_URL` | 배포 URL (`https://...`) | 선택 |

> \* Supabase 미설정 시 설문/상담 로그 저장만 비활성화되고, 나머지 기능은 정상 동작합니다.

### 3. Supabase 스키마 생성 (선택)

Supabase 대시보드 → SQL Editor → `supabase/migrations/001_initial_schema.sql` 내용 붙여넣기 후 실행.

### 4. 개발 서버 실행

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) 접속.

### 5. 빌드 검증

```bash
npm run typecheck
npm run build
npm run lint
```

## 🧩 아키텍처

```
Client (Next.js 14 App Router)
  ├─ / (랜딩)
  ├─ /survey (5문항 설문 · Zustand)
  ├─ /result (진단 결과 + 카드 필터)
  └─ /consult (Claude 스트리밍 상담)
        │
        ▼
Server (Next.js Route Handler)
  ├─ POST /api/survey   → Supabase 로그 저장 + 추천 상품
  ├─ POST /api/consult  → Claude API 프록시 (서버사이드) + rate limit
  └─ GET  /api/products → 상품 시드 필터 반환
```

### 주요 기술

| 영역 | 스택 |
|------|------|
| Framework | Next.js 14.2 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS 3.4 |
| State | Zustand + persist |
| Form | react-hook-form + zod |
| AI | `@anthropic-ai/sdk` (Opus 4.7 primary) |
| DB | Supabase (Postgres + RLS) |
| Deploy | Vercel |

### 레이어 구조

| Layer | Location | 예시 |
|-------|----------|------|
| Presentation | `src/components/`, `src/app/` | `ProductCard.tsx` |
| Application | `src/features/`, `src/store/` | `scoring/logic.ts` |
| Domain | `src/types/` | `survey.ts` |
| Infrastructure | `src/lib/` | `supabase.ts`, `claude.ts` |

## 🧪 투자성향 점수 로직

각 문항 0~2점 → 총 0~10점

| 점수 | 성향 | 추천 방향 |
|:-:|:-:|------|
| 0 ~ 4 | 🛡️ 안정보장형 | 원금보장 / 보험 / 단기채 |
| 5 ~ 6 | ⚖️ 균형성장형 | 중위험 ETF + 보장성 기반 |
| 7 ~ 10 | 🚀 적극성장형 | 분산 ETF + 성장주 |

## 🔒 보안 및 법적 고지

### 보안
- Claude API 키는 **서버 사이드 전용** (`NEXT_PUBLIC_` prefix 없음)
- `/api/consult` 세션당 분당 5회 rate limit
- Supabase RLS 적용: anon 키로는 INSERT만 가능
- CSP/X-Frame-Options/Permissions-Policy 헤더 기본 적용
- 프롬프트 인젝션 방어: 사용자 질문은 `<user_question>` 태그로 래핑

### 법적 면책 (모든 페이지 푸터 노출)
1. 본 서비스는 정보 제공 목적이며 전문 금융조언을 대체하지 않습니다.
2. 소개된 상품은 예시이며, 실제 가입 조건과 수익률은 각 금융사에 문의하세요.
3. 과거 수익률이 미래 수익을 보장하지 않으며, 투자 손실 가능성이 있습니다.

## 🚢 Vercel 배포

1. [Vercel](https://vercel.com) → New Project → 이 저장소 import
2. Environment Variables 추가 (위 표 참고)
3. Deploy 클릭
4. 커스텀 도메인 연결 (선택)

## 📂 폴더 구조

```
src/
├── app/                       # Next.js App Router
│   ├── layout.tsx
│   ├── page.tsx               # 랜딩
│   ├── survey/page.tsx
│   ├── result/page.tsx
│   ├── consult/page.tsx
│   ├── api/
│   │   ├── survey/route.ts
│   │   ├── consult/route.ts   # Claude 스트리밍
│   │   └── products/route.ts
│   ├── sitemap.ts
│   ├── robots.ts
│   └── not-found.tsx
├── components/
│   ├── common/                # Header, Button, DisclaimerFooter
│   ├── survey/                # ProgressBar, SurveyQuestionCard
│   ├── result/                # ResultProfileCard
│   ├── cards/                 # ProductCard, CategoryTabs
│   └── consult/               # ChatBox, ChatInput, MessageBubble
├── features/
│   ├── scoring/               # 점수 로직 + 문항
│   ├── products/              # 시드 데이터 + 필터
│   └── ai/                    # 프롬프트 템플릿
├── store/
│   └── surveyStore.ts         # Zustand persist
├── lib/
│   ├── supabase.ts
│   ├── claude.ts
│   ├── rateLimit.ts
│   └── utils.ts
├── types/                     # SurveyAnswers, Product, ConsultMessage
└── styles/
docs/
├── 01-plan/features/finance-consult.plan.md
└── 02-design/features/finance-consult.design.md
supabase/
└── migrations/001_initial_schema.sql
```

## 📝 라이선스

프라이빗 프로젝트. 상업적 재배포 금지.

## 🤝 Credits

- 기획·PRD: 사용자 + Claude 챗봇
- 개발·구현: bkit 플러그인 (Claude Code Opus 4.7) · bkit PDCA 방법론
