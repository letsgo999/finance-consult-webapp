import type { ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

export function Button({
  variant = 'primary',
  fullWidth,
  className,
  children,
  ...rest
}: ButtonProps) {
  const base =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'secondary'
        ? 'btn-secondary'
        : 'inline-flex items-center justify-center gap-2 rounded-xl2 px-4 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition';
  return (
    <button className={cn(base, fullWidth && 'w-full', className)} {...rest}>
      {children}
    </button>
  );
}
