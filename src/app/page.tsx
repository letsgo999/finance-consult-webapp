import Link from 'next/link';
import { Button } from '@/components/common/Button';

const STEPS = [
  { icon: '📋', title: '2분 설문', desc: '5문항만 답하면 끝' },
  { icon: '🎯', title: '성향 진단', desc: '3가지 투자성향 자동 분류' },
  { icon: '💬', title: 'AI 상담', desc: '15년 경력 CFP 수준 AI와 1:1' },
];

export default function LandingPage() {
  return (
    <div className="space-y-20 py-8">
      <section className="text-center space-y-6 py-8 md:py-12">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-sm font-medium">
          🧭 30~50대 직장인을 위한 재무상담
        </div>
        <h1 className="text-3xl md:text-5xl font-bold leading-tight tracking-tight">
          2분 만에 확인하는
          <br />
          <span className="text-brand-600">나에게 맞는 재무 전략</span>
        </h1>
        <p className="text-slate-600 md:text-lg max-w-2xl mx-auto">
          복잡한 금융 지식이 없어도 괜찮습니다. 5문항 설문으로 투자성향을 진단하고,
          AI 전문 상담사가 공감하며 답해드립니다.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 items-center justify-center pt-2">
          <Link href="/survey">
            <Button>지금 시작하기 →</Button>
          </Link>
          <Link href="#how">
            <Button variant="secondary">어떻게 작동하나요?</Button>
          </Link>
        </div>
        <p className="text-xs text-slate-400 pt-2">
          · 로그인 없이 익명으로 체험 · 100% 무료 · 모바일 최적화
        </p>
      </section>

      <section id="how" className="space-y-8">
        <h2 className="text-2xl font-bold text-center">3단계로 끝</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {STEPS.map((s, i) => (
            <div key={s.title} className="card p-6 text-center space-y-3">
              <div className="text-4xl">{s.icon}</div>
              <div className="text-sm text-brand-600 font-semibold">STEP {i + 1}</div>
              <h3 className="text-lg font-bold">{s.title}</h3>
              <p className="text-sm text-slate-600">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6 md:p-8 bg-gradient-to-br from-brand-50 to-white border-brand-100">
        <h2 className="text-xl md:text-2xl font-bold mb-3">왜 AI 상담인가요?</h2>
        <ul className="space-y-2 text-slate-700">
          <li>✅ 24/7 언제든 무료로 상담 가능</li>
          <li>✅ 영업 인센티브 없음 — 객관적인 정보 제공</li>
          <li>✅ &quot;15년 경력 CFP&quot; 수준 페르소나로 공감·진단·제안</li>
          <li>✅ 결과는 저장되지 않고 익명으로 처리됩니다</li>
        </ul>
        <div className="pt-6">
          <Link href="/survey">
            <Button>설문 시작하기 (2분)</Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
