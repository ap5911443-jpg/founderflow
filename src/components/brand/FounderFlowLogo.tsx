import React from 'react';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  tone?: 'light' | 'dark';
}

export function FounderFlowLogo({
  className,
  size = 'md',
  showWordmark = true,
  tone = 'light',
}: LogoProps) {
  const iconSizes = {
    sm: 'h-7 w-7',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const textSizes = {
    sm: 'text-[18px]',
    md: 'text-[20px]',
    lg: 'text-[22px]',
  };

  const isDarkSurface = tone === 'dark';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span
        className={cn(
          'relative inline-flex items-center justify-center rounded-lg p-1',
          isDarkSurface ? 'bg-white text-zinc-950' : 'bg-zinc-900 text-white',
          iconSizes[size]
        )}
      >
        <svg
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-full w-full"
          aria-hidden="true"
        >
          <path
            d="M5.5 19.5L11.5 13.5L15.5 17L22.5 9"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17.5 9H22.5V14"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="22.5" cy="9" r="2.1" fill="#ff5a00" />
        </svg>
      </span>
      {showWordmark && (
        <span
          className={cn(
            'font-serif-brand font-medium tracking-[-0.02em]',
            isDarkSurface ? 'text-white' : 'text-zinc-900',
            textSizes[size]
          )}
        >
          FounderFlow
        </span>
      )}
    </span>
  );
}
