import Link from 'next/link';

export function Header() {
  return (
    <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-100">
      <div className="mx-auto max-w-5xl px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="inline-flex w-8 h-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold text-sm">
            재
          </span>
          <span className="font-bold text-slate-900">디마불사 재무상담</span>
        </Link>
        <a
          href="https://www.youtube.com/@dimabulsa"
          target="_blank"
          rel="noreferrer"
          className="text-sm text-slate-500 hover:text-slate-900"
        >
          YouTube ↗
        </a>
      </div>
    </header>
  );
}
