import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Header } from '@/components/common/Header';
import { DisclaimerFooter } from '@/components/common/DisclaimerFooter';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: '디마불사 재무상담 · 2분 맞춤 투자성향 진단 + AI 상담',
    template: '%s · 디마불사 재무상담',
  },
  description:
    '30~50대 직장인을 위한 2분 맞춤 재무 진단. 투자성향 분석 + 보험/ETF 카드 비교 + AI 전문 상담을 무료로 체험하세요.',
  keywords: ['재무상담', '투자성향', '보험비교', 'ETF', '디마불사', 'AI 상담'],
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    title: '디마불사 재무상담',
    description: '2분이면 끝. 나에게 맞는 보험·ETF를 AI가 추천해드립니다.',
    siteName: '디마불사 재무상담',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: '#0c87f2',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-6 min-h-[calc(100vh-14rem)]">
          {children}
        </main>
        <DisclaimerFooter />
      </body>
    </html>
  );
}
