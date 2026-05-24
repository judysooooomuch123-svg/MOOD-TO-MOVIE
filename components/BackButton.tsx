'use client';

import { useRouter } from 'next/navigation';
import { getTheme } from '@/lib/theme';

export function BackButton({
  label,
  href,
  isDark,
}: {
  label: string;
  href: string;
  isDark: boolean;
}) {
  const router = useRouter();
  const t = getTheme(isDark);

  return (
    <button
      type="button"
      onClick={() => router.push(href)}
      className="flex items-center gap-2"
    >
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden>
        <path
          d="M8.125 2.4375L3.25 6.5L8.125 10.5625"
          stroke={t.textMuted}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="0.8125"
        />
        <path
          d="M10.2917 6.5H2.70833"
          stroke={t.textMuted}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="0.8125"
        />
      </svg>
      <span
        style={{
          fontFamily: 'var(--font-inter), Inter, sans-serif',
          fontWeight: 500,
          fontSize: '11px',
          color: t.textMuted,
          letterSpacing: '1.32px',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </span>
    </button>
  );
}
