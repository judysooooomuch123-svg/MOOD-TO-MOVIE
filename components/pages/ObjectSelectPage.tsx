'use client';

import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { getMovieByObject } from '@/lib/movies-data';
import { getObjectSelectCardLook } from '@/lib/archive-card';
import { useApp } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';
import {
  getObjectStyle,
  getObjectCardLabelTypography,
} from '@/lib/object-styles';
import {
  getSelectableObjectNames,
  groupObjectsByLetter,
  getFullAlphabetIndex,
  getFirstLetterWithItems,
} from '@/lib/objects-catalog';
import { BackButton } from '@/components/BackButton';
import { buildResultHref } from '@/lib/navigation';

const CARD_W = 228;
const CARD_H = 300;
const X_STEP = 12;
const Y_STEP = -10;
const MAX_VIS = 3;

const playfair = 'var(--font-playfair), "Playfair Display", serif';
const diplomata = 'var(--font-diplomata), "Diplomata SC", serif';
const inter = 'var(--font-inter), Inter, sans-serif';

type ObjectCard = {
  name: string;
  gradient: string;
  accent: string;
};

export function ObjectSelectPage() {
  const router = useRouter();
  const { isDark } = useApp();
  const t = getTheme(isDark);

  const objectData = useMemo(() => {
    return getSelectableObjectNames().map((name) => {
      const base = getObjectStyle(name);
      const movie = getMovieByObject(name);
      const look = getObjectSelectCardLook(movie ?? undefined, isDark, base.accent);
      return {
        name: base.name,
        gradient: look.gradient,
        accent: look.accent,
      };
    });
  }, [isDark]);

  const letters = useMemo(() => {
    const names = objectData.map((o) => o.name);
    const groups = groupObjectsByLetter(names);
    const styled: Record<string, ObjectCard[]> = {};
    for (const [letter, list] of Object.entries(groups)) {
      styled[letter] = list
        .map((name) => objectData.find((o) => o.name === name)!)
        .filter(Boolean);
    }
    return styled;
  }, [objectData]);

  const alphabetIndex = useMemo(() => getFullAlphabetIndex(letters), [letters]);
  const lettersWithItems = useMemo(
    () => alphabetIndex.filter((x) => x.hasItems).map((x) => x.letter),
    [alphabetIndex],
  );

  const [activeLetter, setActiveLetter] = useState(() =>
    getFirstLetterWithItems(letters),
  );
  const [current, setCurrent] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragX = useRef(0);
  const dragY = useRef(0);

  const effectiveLetter =
    activeLetter && (letters[activeLetter]?.length ?? 0) > 0
      ? activeLetter
      : getFirstLetterWithItems(letters);

  useEffect(() => {
    if (lettersWithItems.length === 0) return;
    if (!letters[activeLetter]?.length) {
      setActiveLetter(getFirstLetterWithItems(letters));
      setCurrent(0);
    }
  }, [lettersWithItems, activeLetter, letters]);

  const filteredObjects = letters[effectiveLetter] ?? [];
  const n = filteredObjects.length;

  const advance = useCallback(
    (dir: 1 | -1) => {
      if (n <= 0) return;
      setCurrent((c) => (c + dir + n) % n);
    },
    [n],
  );

  const handleLetterChange = (letter: string, hasItems: boolean) => {
    if (!hasItems) return;
    setActiveLetter(letter);
    setCurrent(0);
  };

  const goToObject = (objectName: string) => {
    const movie = getMovieByObject(objectName);
    if (!movie) return;
    router.push(
      buildResultHref({
        movieId: movie.id,
        source: 'object',
        sourceParam: objectName,
      }),
    );
  };

  const handleSelect = () => {
    const obj = filteredObjects[current];
    if (!obj) return;
    goToObject(obj.name);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    dragX.current = e.clientX;
    dragY.current = e.clientY;
    setIsDragging(true);
  };

  const onPointerUp = (e: React.PointerEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragX.current;
    const dy = e.clientY - dragY.current;
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) handleSelect();
    else if (Math.abs(dx) > 36) advance(dx < 0 ? 1 : -1);
    setIsDragging(false);
  };

  const activeObj = filteredObjects[current];

  return (
    <motion.div
      className="flex min-h-0 flex-1 flex-col overflow-x-hidden"
      style={{ background: t.bg, color: t.text, minHeight: '100%' }}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="flex shrink-0 items-center px-6 pb-2 pt-14">
        <BackButton label="Back" href="/" isDark={isDark} />
      </div>

      <div className="shrink-0 px-6 pb-3 pt-2 text-center">
        <p
          style={{
            fontFamily: inter,
            color: t.textMuted,
            fontSize: '10px',
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            marginBottom: '8px',
          }}
        >
          Object Select
        </p>
        <h1
          style={{
            fontFamily: diplomata,
            color: t.text,
            fontSize: '32px',
            fontWeight: 400,
            letterSpacing: '0.4px',
            lineHeight: 1.2,
          }}
        >
          <span style={{ display: 'block' }}>Choose</span>
          <span style={{ display: 'block' }}>an object</span>
        </h1>
      </div>

      <div
        className="shrink-0 w-full px-3 py-2"
        style={{ borderTop: `1px solid ${t.rule}`, borderBottom: `1px solid ${t.rule}` }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(13, minmax(0, 1fr))',
            gap: '2px',
            maxWidth: '390px',
            margin: '0 auto',
          }}
        >
          {alphabetIndex.map(({ letter, hasItems }) => {
            const isActive = letter === effectiveLetter;
            return (
              <button
                key={letter}
                type="button"
                disabled={!hasItems}
                onClick={() => handleLetterChange(letter, hasItems)}
                style={{
                  fontFamily: inter,
                  fontSize: '10px',
                  fontWeight: isActive ? 600 : 400,
                  color: !hasItems
                    ? t.textDim
                    : isActive
                      ? t.text
                      : t.textMuted,
                  letterSpacing: '0.04em',
                  height: '28px',
                  borderRadius: '4px',
                  background: isActive
                    ? isDark
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(0,0,0,0.08)'
                    : 'transparent',
                  border: 'none',
                  cursor: hasItems ? 'pointer' : 'default',
                  opacity: hasItems ? 1 : 0.35,
                  position: 'relative',
                }}
              >
                {letter}
                {isActive && hasItems && (
                  <span
                    style={{
                      position: 'absolute',
                      bottom: 3,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      width: 3,
                      height: 3,
                      borderRadius: '50%',
                      background: activeObj?.accent ?? t.text,
                    }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div
        className="relative mx-auto w-full shrink-0 overflow-hidden"
        style={{
          height: CARD_H + 48,
          maxWidth: '390px',
          background: t.bg,
          cursor: n > 0 ? (isDragging ? 'grabbing' : 'grab') : 'default',
          touchAction: 'pan-y',
        }}
        onPointerDown={n > 0 ? onPointerDown : undefined}
        onPointerUp={n > 0 ? onPointerUp : undefined}
        onPointerCancel={n > 0 ? onPointerUp : undefined}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={effectiveLetter}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {n === 0 ? (
              <div className="flex h-full items-center justify-center px-8 text-center">
                <p style={{ fontFamily: inter, fontSize: '12px', color: t.textMuted }}>
                  No objects under {effectiveLetter}
                </p>
              </div>
            ) : (
              filteredObjects.slice(0, Math.min(n, MAX_VIS + 1)).map((obj, visIdx) => {
                const offset = (visIdx - current + n) % n;
                if (offset > MAX_VIS) return null;
                const isFront = offset === 0;

                return (
                  <motion.div
                    key={obj.name}
                    style={{
                      position: 'absolute',
                      top: 8,
                      left: '50%',
                      width: CARD_W,
                      marginLeft: -CARD_W / 2,
                      zIndex: MAX_VIS - offset,
                    }}
                    animate={{
                      x: offset * X_STEP,
                      y: offset * Y_STEP,
                      scale: 1 - offset * 0.04,
                      opacity: 1 - offset * 0.15,
                    }}
                    transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                  >
                    <div
                      style={{
                        width: CARD_W,
                        height: CARD_H,
                        borderRadius: '22px',
                        background: obj.gradient,
                        border: isFront
                          ? `1px solid ${obj.accent}55`
                          : `1px solid ${obj.accent}22`,
                        boxShadow: isFront
                          ? `0 22px 52px ${obj.accent}40, 0 8px 24px rgba(0,0,0,0.18)`
                          : `0 10px 28px ${obj.accent}28`,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '48px 22px 40px',
                        position: 'relative',
                      }}
                    >
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          borderRadius: '22px',
                          background:
                            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,255,255,0.14) 0%, transparent 65%)',
                          pointerEvents: 'none',
                        }}
                      />
                      <p
                        style={{
                          position: 'absolute',
                          top: 16,
                          left: 16,
                          fontFamily: inter,
                          fontSize: '9px',
                          color: isDark
                            ? 'rgba(255,255,255,0.45)'
                            : 'rgba(255,255,255,0.75)',
                          letterSpacing: '0.12em',
                          textTransform: 'uppercase',
                          zIndex: 1,
                        }}
                      >
                        {String(current + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
                      </p>

                      <p
                        style={{
                          fontFamily: playfair,
                          fontStyle: 'italic',
                          fontWeight: 400,
                          color: '#FFFCF8',
                          textAlign: 'center',
                          width: '100%',
                          margin: 0,
                          wordBreak: 'break-word',
                          overflowWrap: 'anywhere',
                          textShadow: '0 1px 12px rgba(0,0,0,0.35)',
                          position: 'relative',
                          zIndex: 1,
                          ...getObjectCardLabelTypography(obj.name),
                        }}
                      >
                        {obj.name}
                      </p>

                      {isFront && (
                        <div
                          style={{
                            position: 'absolute',
                            bottom: 18,
                            width: 6,
                            height: 6,
                            borderRadius: '50%',
                            background: obj.accent,
                          }}
                        />
                      )}
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {n > 1 && (
        <div className="flex shrink-0 items-center justify-center gap-[5px] py-3">
          {filteredObjects.map((obj, i) => (
            <motion.button
              key={obj.name}
              type="button"
              aria-label={`Select ${obj.name}`}
              onClick={() => setCurrent(i)}
              animate={{
                width: i === current ? 16 : 4,
                opacity: i === current ? 1 : 0.3,
                backgroundColor:
                  i === current ? activeObj?.accent ?? t.text : isDark ? '#fff' : '#000',
              }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              style={{ height: 4, borderRadius: 99, border: 'none', padding: 0, cursor: 'pointer' }}
            />
          ))}
        </div>
      )}

      {filteredObjects.length > 0 && (
        <div
          className="flex shrink-0 gap-2 overflow-x-auto px-4 pb-2"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {filteredObjects.map((obj, i) => (
            <button
              key={obj.name}
              type="button"
              onClick={() => {
                setCurrent(i);
                goToObject(obj.name);
              }}
              style={{
                flexShrink: 0,
                fontFamily: playfair,
                fontStyle: 'italic',
                fontSize: '12px',
                padding: '7px 12px',
                borderRadius: '999px',
                border: `1px solid ${i === current ? obj.accent : t.border}`,
                background:
                  i === current
                    ? isDark
                      ? 'rgba(255,255,255,0.1)'
                      : 'rgba(0,0,0,0.06)'
                    : 'transparent',
                color: i === current ? t.text : t.textMuted,
                cursor: 'pointer',
              }}
            >
              {obj.name}
            </button>
          ))}
        </div>
      )}

      <div className="shrink-0 px-6 pb-8 pt-2 text-center">
        <button
          type="button"
          onClick={handleSelect}
          disabled={!activeObj}
          style={{
            fontFamily: inter,
            fontSize: '10px',
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            color: t.textMuted,
            background: 'transparent',
            border: `1px solid ${t.border}`,
            borderRadius: '4px',
            padding: '12px 24px',
            width: '100%',
            maxWidth: '280px',
            cursor: activeObj ? 'pointer' : 'not-allowed',
          }}
        >
          Tap card to enter
        </button>
      </div>
    </motion.div>
  );
}
