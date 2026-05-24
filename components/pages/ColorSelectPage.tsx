'use client';

import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  COLOR_PALETTE,
  getRandomMovieByColor,
} from '@/lib/movies-data';
import { useApp } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';
import { BackButton } from '@/components/BackButton';
import { buildResultHref, clearSessionShownIds } from '@/lib/navigation';

export function ColorSelectPage() {
  const router = useRouter();
  const { isDark } = useApp();
  const t = getTheme(isDark);

  const handleColorSelect = (colorKey: string) => {
    clearSessionShownIds();
    const movie = getRandomMovieByColor(colorKey);
    if (!movie) return;
    router.push(
      buildResultHref({
        movieId: movie.id,
        source: 'color',
        sourceParam: colorKey,
      }),
    );
  };

  return (
    <motion.div
      className="flex min-h-screen flex-col"
      style={{ background: t.bg, color: t.text }}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="flex items-center px-6 pb-2 pt-14" style={{ paddingBottom: '8px' }}>
        <BackButton label="Back" href="/" isDark={isDark} />
      </div>

      <div className="px-6 pb-0 pt-8">
        <p
          style={{
            fontFamily: 'var(--font-inter), Inter, sans-serif',
            color: t.textMuted,
            fontSize: '10px',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            textAlign: 'center',
            marginBottom: '10px',
          }}
        >
          Colour Select
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-diplomata), "Diplomata SC", serif',
            color: t.text,
            fontSize: '44px',
            fontWeight: 400,
            letterSpacing: '0.88px',
            lineHeight: '46.2px',
            textAlign: 'center',
            marginBottom: '10px',
          }}
        >
          <span style={{ display: 'block' }}>Choose</span>
          <span style={{ display: 'block' }}>a colour</span>
        </h1>
        <p
          style={{
            fontFamily: 'var(--font-inter), Inter, sans-serif',
            fontSize: '11px',
            color: t.textDim,
            letterSpacing: '0.66px',
            textAlign: 'center',
          }}
        >
          Tap to reveal a film mood
        </p>
      </div>

      <div className="flex-1 px-6 pt-6">
        <div className="grid grid-cols-4 gap-x-0 gap-y-6">
          {COLOR_PALETTE.map((color, i) => (
            <motion.button
              key={color.key}
              type="button"
              onClick={() => handleColorSelect(color.key)}
              className="flex flex-col items-center gap-2"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: i * 0.03, ease: [0.4, 0, 0.2, 1] }}
              whileTap={{ scale: 0.88 }}
            >
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '28px',
                  background: color.hex,
                  filter: 'blur(6px)',
                  border: 'hasBorder' in color && color.hasBorder
                    ? '0.8px solid rgba(255,255,255,0.22)'
                    : '0.8px solid rgba(255,255,255,0.06)',
                  flexShrink: 0,
                }}
              />
              <span
                style={{
                  fontFamily: 'var(--font-inter), Inter, sans-serif',
                  fontWeight: 900,
                  fontSize: '9px',
                  color: t.textMuted,
                  letterSpacing: '1.26px',
                  textTransform: 'uppercase',
                  lineHeight: '9px',
                }}
              >
                {color.name}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="px-6 pb-10 pt-10 text-center">
        <p
          style={{
            fontFamily: 'var(--font-playfair), "Playfair Display", serif',
            fontStyle: 'italic',
            fontSize: '13px',
            color: t.textDim,
            letterSpacing: '0.39px',
          }}
        >
          Colour works as a one-to-many mood pool.
        </p>
      </div>
    </motion.div>
  );
}
