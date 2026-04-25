import type { RiskProfile } from '@/types/survey';
import { PROFILE_LABEL, PROFILE_DESCRIPTION } from '@/types/survey';
import { cn } from '@/lib/utils';

const PROFILE_STYLE: Record<RiskProfile, string> = {
  stable: 'from-emerald-50 to-emerald-100 text-emerald-900 border-emerald-200',
  balanced: 'from-brand-50 to-brand-100 text-brand-900 border-brand-200',
  aggressive: 'from-orange-50 to-orange-100 text-orange-900 border-orange-200',
};

const PROFILE_EMOJI: Record<RiskProfile, string> = {
  stable: '🛡️',
  balanced: '⚖️',
  aggressive: '🚀',
};

interface Props {
  profile: RiskProfile;
  totalScore: number;
}

export function ResultProfileCard({ profile, totalScore }: Props) {
  return (
    <div
      className={cn(
        'rounded-xl2 p-6 md:p-8 bg-gradient-to-br border',
        PROFILE_STYLE[profile]
      )}
    >
      <div className="flex items-start gap-4">
        <div className="text-5xl">{PROFILE_EMOJI[profile]}</div>
        <div className="flex-1">
          <div className="text-xs uppercase tracking-wide font-semibold opacity-70">
            당신의 투자 성향
          </div>
          <h1 className="text-2xl md:text-3xl font-bold mt-1">
            {PROFILE_LABEL[profile]}
          </h1>
          <div className="mt-2 text-sm opacity-80">
            진단 점수{' '}
            <span className="font-bold text-base">{totalScore}</span> / 10
          </div>
          <p className="mt-4 text-sm md:text-base leading-relaxed">
            {PROFILE_DESCRIPTION[profile]}
          </p>
        </div>
      </div>
    </div>
  );
}
