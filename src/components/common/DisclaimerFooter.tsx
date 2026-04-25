import Link from 'next/link';
import { LEGAL_DISCLAIMERS } from '@/lib/utils';

export function DisclaimerFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-5xl px-4 py-10 text-sm text-slate-500 space-y-4">
        <div>
          <h3 className="font-semibold text-slate-700 mb-2">법적 고지사항</h3>
          <ul className="list-disc pl-5 space-y-1">
            {LEGAL_DISCLAIMERS.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100">
          <p>© 2026 디마불사 · Finance Consult Web App</p>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-slate-900">홈</Link>
            <a
              href="https://www.youtube.com/@dimabulsa"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900"
            >
              YouTube 채널
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
