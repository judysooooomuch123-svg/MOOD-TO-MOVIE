'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';
import { PosterCarousel } from '@/components/PosterCarousel';

export function HomePage() {
  const router = useRouter();
  const { myList, isDark, toggleTheme } = useApp();
  const t = getTheme(isDark);

  return (
    <motion.div
      className="flex min-h-screen flex-col select-none"
      style={{ background: t.bg, color: t.text }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      <div className="flex items-center justify-between px-6 pb-2 pt-14">
        <span
          style={{
            fontFamily: 'var(--font-inter), Inter, sans-serif',
            fontSize: '10px',
            color: t.textDim,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
          }}
        >
          Archive
        </span>
        <motion.div className="flex items-center gap-4">
          <motion.button
            type="button"
            onClick={toggleTheme}
            whileTap={{ scale: 0.88 }}
            style={{ color: t.textMuted, display: 'flex', alignItems: 'center' }}
            aria-label="Toggle theme"
          >
            {isDark ? (
              <Sun size={15} strokeWidth={1.5} />
            ) : (
              <Moon size={15} strokeWidth={1.5} />
            )}
          </motion.button>
          <button
            type="button"
            onClick={() => router.push('/my-list')}
            className="flex items-center gap-2"
            style={{
              fontFamily: 'var(--font-inter), Inter, sans-serif',
              color: t.textMuted,
              fontSize: '10px',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            My List
            {myList.length > 0 && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 16,
                  height: 16,
                  borderRadius: '50%',
                  background: isDark
                    ? 'rgba(255,255,255,0.15)'
                    : 'rgba(0,0,0,0.12)',
                  fontSize: '9px',
                  color: t.text,
                }}
              >
                {myList.length}
              </span>
            )}
          </button>
        </motion.div>
      </div>

      <div className="flex flex-1 flex-col gap-10 py-4">
        <PosterCarousel isDark={isDark} />
        <div className="relative z-10 flex flex-col gap-3 px-6">
          <motion.div style={{ height: '1px', background: t.rule, marginBottom: '4px' }} />
          {[
            { label: 'Colour', sub: 'Match by hue', path: '/color' },
            { label: 'Object', sub: 'Match by symbol', path: '/object' },
          ].map(({ label, sub, path }) => (
            <motion.div
              key={path}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 22 }}
            >
            <Link
              href={path}
              className="flex w-full items-center justify-between px-5"
              style={{
                height: '72px',
                border: `1px solid ${t.border}`,
                borderRadius: '4px',
                background: t.bgCard,
                textDecoration: 'none',
                color: 'inherit',
              }}
            >
              <div className="flex flex-col items-start gap-0.5">
                <span
                  style={{
                    fontFamily: 'var(--font-diplomata), "Diplomata SC", serif',
                    fontSize: '28px',
                    fontWeight: 400,
                    color: t.text,
                    letterSpacing: '-0.01em',
                    lineHeight: 1,
                  }}
                >
                  {label}
                </span>
                <span
                  style={{
                    fontFamily: 'var(--font-inter), Inter, sans-serif',
                    fontSize: '9px',
                    color: t.textDim,
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                  }}
                >
                  {sub}
                </span>
              </div>
              <span style={{ color: t.border, fontSize: '18px', fontWeight: 200 }}>→</span>
            </Link>
            </motion.div>
          ))}
          <motion.div style={{ height: '1px', background: t.rule, marginTop: '4px' }} />
        </div>
      </div>

      <div className="flex flex-col items-center gap-2 pb-12">
        <p
          style={{
            fontFamily: 'var(--font-playfair), "Playfair Display", serif',
            fontSize: '20px',
            fontWeight: 400,
            color: t.text,
            letterSpacing: '0.02em',
          }}
        >
          Mood-to-Movie
        </p>
        <p
          style={{
            fontFamily: 'var(--font-inter), Inter, sans-serif',
            fontSize: '9px',
            color: t.textDim,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          A private film archive
        </p>
      </div>
    </motion.div>
  );
}
