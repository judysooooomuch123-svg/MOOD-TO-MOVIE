'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { movies, FEATURED_POSTER_IDS } from '@/lib/movies-data';

const CARD_W = 190;
const CARD_H = 268;
const X_BASE = (390 - CARD_W) / 2;
const X_STEP = 30;
const Y_STEP = -20;
const Z_STEP = -70;
const MAX_VIS = 5;
const AUTO_MS = 3800;

const POSTERS = FEATURED_POSTER_IDS.map((id) => {
  const m = movies.find((x) => x.id === id)!;
  return {
    id: m.id,
    title: m.title,
    meta: m.originalTitle,
    image: m.poster,
  };
});

export function PosterCarousel({ isDark = true }: { isDark?: boolean }) {
  const n = POSTERS.length;
  const [current, setCurrent] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragX = useRef(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  const advance = useCallback(
    (dir: 1 | -1) => setCurrent((c) => (c + dir + n) % n),
    [n],
  );

  const resetTimer = useCallback(() => {
    if (timer.current != null) clearInterval(timer.current);
    timer.current = setInterval(() => advance(1), AUTO_MS);
  }, [advance]);

  useEffect(() => {
    timer.current = setInterval(() => advance(1), AUTO_MS);
    return () => {
      if (timer.current != null) clearInterval(timer.current);
    };
  }, [advance]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragX.current = e.clientX;
    setIsDragging(true);
    if (timer.current != null) clearInterval(timer.current);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const d = e.clientX - dragX.current;
    if (Math.abs(d) > 36) advance(d < 0 ? 1 : -1);
    setIsDragging(false);
    resetTimer();
  };

  return (
    <motion.div
      className="relative w-full shrink-0 select-none"
      style={{
        height: CARD_H + 60,
        perspective: '900px',
        overflow: 'hidden',
        cursor: isDragging ? 'grabbing' : 'grab',
      }}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {POSTERS.map((poster, i) => {
        const offset = (i - current + n) % n;
        const hidden = offset >= MAX_VIS;

        return (
          <motion.div
            key={poster.id}
            style={{
              position: 'absolute',
              top: 30,
              left: 0,
              width: CARD_W,
              zIndex: MAX_VIS - offset,
            }}
            animate={{
              x: hidden ? X_BASE + MAX_VIS * X_STEP : X_BASE + offset * X_STEP,
              y: hidden ? MAX_VIS * Y_STEP : offset * Y_STEP,
              z: hidden ? MAX_VIS * Z_STEP : offset * Z_STEP,
              rotateY: -16,
              scale: hidden ? 0.6 : 1 - offset * 0.07,
              opacity: hidden ? 0 : 1 - offset * 0.17,
            }}
            transition={{ type: 'spring', stiffness: 260, damping: 26, mass: 0.9 }}
          >
            <motion.div
              style={{
                width: CARD_W,
                height: CARD_H,
                borderRadius: '16px',
                overflow: 'hidden',
                position: 'relative',
                boxShadow:
                  offset === 0
                    ? isDark
                      ? '0 28px 60px rgba(0,0,0,0.75), 0 4px 16px rgba(0,0,0,0.5)'
                      : '0 20px 50px rgba(0,0,0,0.18), 0 4px 12px rgba(0,0,0,0.1)'
                    : isDark
                      ? '0 8px 24px rgba(0,0,0,0.5)'
                      : '0 4px 12px rgba(0,0,0,0.1)',
                border: isDark
                  ? '1px solid rgba(255,255,255,0.1)'
                  : '1px solid rgba(0,0,0,0.07)',
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={poster.image}
                alt={poster.title}
                draggable={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  pointerEvents: 'none',
                }}
              />
              {offset === 0 && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      background:
                        'linear-gradient(to bottom, transparent 50%, rgba(0,0,0,0.72) 100%)',
                    }}
                  />
                  <motion.div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: '12px 14px 14px',
                    }}
                  >
                    <p
                      style={{
                        color: 'rgba(255,255,255,0.9)',
                        fontSize: '12px',
                        letterSpacing: '0.02em',
                        lineHeight: 1.3,
                        marginBottom: 3,
                      }}
                    >
                      {poster.title}
                    </p>
                    <p
                      style={{
                        color: 'rgba(255,255,255,0.35)',
                        fontSize: '10px',
                        letterSpacing: '0.04em',
                      }}
                    >
                      {poster.meta}
                    </p>
                  </motion.div>
                </>
              )}
            </motion.div>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
