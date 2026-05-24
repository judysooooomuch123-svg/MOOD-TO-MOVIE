'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  animate,
} from 'framer-motion';
import { ArrowLeft, Check, Eye, Shuffle } from 'lucide-react';
import { useState, useEffect, Suspense } from 'react';
import {
  getMovieById,
  getRandomMovieByColor,
  movies,
  COLOR_PALETTE,
} from '@/lib/movies-data';
import { useApp } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';
import {
  addSessionShownId,
  buildResultHref,
  getSessionShownIds,
} from '@/lib/navigation';
import type { ResultSource } from '@/lib/navigation';
import {
  buildRecommendReasonForEntry,
  getEntryTagLabel,
} from '@/lib/recommend-copy';
import { MovieQuoteDisplay } from '@/components/MovieQuoteDisplay';
import {
  ARCHIVE_CARD_RADIUS,
  getArchiveCardShadow,
  getPosterToneGradient,
} from '@/lib/archive-card';

const TOTAL = 5;
const CARD_W = 188;
const CARD_H = 260;
const BASE_LEFT = (390 - CARD_W) / 2 - 36;
const BASE_TOP = 28;

const SLOT_ACCENTS = ['#5B8DB8', '#C9A84C', '#7B5EA7', '#4B8A5C', '#C4623A'];
const SLOT_NUMS = ['A-0047', 'A-0053', 'A-0061', 'A-0072', 'A-0038'];

const DEPTHS = [
  { dx: 0, dy: 0, dz: 0, ry: 0, sc: 1.0, op: 1.0 },
  { dx: 34, dy: -24, dz: -50, ry: -14, sc: 0.93, op: 0.75 },
  { dx: 64, dy: -45, dz: -96, ry: -25, sc: 0.87, op: 0.54 },
  { dx: 90, dy: -63, dz: -138, ry: -34, sc: 0.81, op: 0.36 },
  { dx: 112, dy: -78, dz: -176, ry: -42, sc: 0.75, op: 0.2 },
];

function archiveId(movieId: string) {
  const idx = movies.findIndex((m) => m.id === movieId);
  return `A-${String((idx + 1) * 53).padStart(4, '0')}`;
}

function CardBack({ accent, archNum }: { accent: string; archNum: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: 24,
        background: '#141414',
        border: 'none',
        boxShadow: '0 16px 40px rgba(0,0,0,0.35)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '22px 20px',
        overflow: 'hidden',
        position: 'relative',
        backgroundImage: [
          'linear-gradient(rgba(255,255,255,0.020) 1px, transparent 1px)',
          'linear-gradient(90deg, rgba(255,255,255,0.020) 1px, transparent 1px)',
        ].join(','),
        backgroundSize: '24px 24px',
      }}
    >
      <motion.div style={{ alignSelf: 'flex-start' }}>
        <p
          style={{
            color: 'rgba(255,255,255,0.13)',
            fontSize: '10px',
            letterSpacing: '0.20em',
            fontFamily: 'monospace',
          }}
        >
          {archNum}
        </p>
      </motion.div>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            width: 58,
            height: 58,
            borderRadius: '50%',
            border: '1.5px solid rgba(255,255,255,0.11)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <div
              key={deg}
              style={{
                position: 'absolute',
                width: 1,
                height: 6,
                background: 'rgba(255,255,255,0.12)',
                top: 4,
                left: '50%',
                transformOrigin: '50% 25px',
                transform: `translateX(-50%) rotate(${deg}deg)`,
              }}
            />
          ))}
          <motion.div
            style={{
              width: 15,
              height: 15,
              borderRadius: '50%',
              border: '1.5px solid rgba(255,255,255,0.18)',
            }}
          />
        </div>
        <p style={{ color: 'rgba(255,255,255,0.08)', fontSize: '9px', letterSpacing: '0.22em' }}>
          MOOD · TO · MOVIE
        </p>
      </div>
      <div style={{ width: '100%', textAlign: 'center' }}>
        <div
          style={{
            height: 2,
            borderRadius: 99,
            marginBottom: 8,
            background: `linear-gradient(90deg, transparent, ${accent}80 50%, transparent)`,
          }}
        />
        <p style={{ color: 'rgba(255,255,255,0.11)', fontSize: '9px', letterSpacing: '0.20em' }}>
          FILM ARCHIVE
        </p>
      </div>
    </div>
  );
}

function ResultCardInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const movieId = searchParams.get('movieId') ?? '';
  const source = (searchParams.get('source') ?? 'color') as ResultSource;
  const sourceParam = searchParams.get('sourceParam') ?? '';

  const { addToWantToWatch, addToWatched, getListItem, isDark } = useApp();
  const t = getTheme(isDark);
  const cardBg = isDark ? '#111111' : '#F5F0E8';
  const cardBorder = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)';
  const cardShadow = getArchiveCardShadow(isDark);
  const metaColor = isDark ? '#484848' : '#9C8E84';
  const dimColor = isDark ? '#282828' : '#C0B0A8';

  const startRevealed = searchParams.get('revealed') === '1';
  const [currentMovieId, setCurrentMovieId] = useState(movieId);
  const [stage, setStage] = useState<'stack' | 'revealed'>(
    startRevealed ? 'revealed' : 'stack',
  );
  const [frontIdx, setFrontIdx] = useState(0);
  const [shuffling, setShuffling] = useState(false);
  const [feedback, setFeedback] = useState<'want' | 'watched' | null>(null);
  const [noMore, setNoMore] = useState(false);

  const dragY = useMotionValue(0);
  const dRotate = useTransform(dragY, [-300, 0, 20], [-3, 0, 1.5]);
  const dScale = useTransform(dragY, [-180, 0], [1.06, 1]);
  const hintOp = useTransform(dragY, [-50, 0], [0, 1]);
  const dragShadow = useTransform(
    dragY,
    [-200, 0],
    ['0 40px 80px rgba(0,0,0,0.92)', '0 10px 28px rgba(0,0,0,0.55)'],
  );

  const movie = getMovieById(currentMovieId);

  useEffect(() => {
    if (!movieId) router.replace('/');
  }, [movieId, router]);

  useEffect(() => {
    if (movieId) {
      addSessionShownId(movieId);
      setCurrentMovieId(movieId);
    }
  }, [movieId]);

  useEffect(() => {
    if (searchParams.get('revealed') === '1') {
      setStage('revealed');
    }
  }, [searchParams]);

  useEffect(() => {
    animate(dragY, 0, { duration: 0 });
  }, [currentMovieId, dragY]);

  if (!movie || !movieId) return null;

  const listItem = getListItem(movie.id);
  const isColor = source === 'color';
  const archNum = archiveId(movie.id);
  const accent = isColor
    ? (COLOR_PALETTE.find((c) => c.key === sourceParam.toLowerCase())?.hex ?? '#606060')
    : '#606060';
  const displayParam = getEntryTagLabel(source, sourceParam);
  const recommendCopy = buildRecommendReasonForEntry(movie, source, sourceParam);
  const posterAreaBg = getPosterToneGradient(movie, {
    isDark,
    cardBg,
    entryAccent: isColor ? accent : undefined,
  });

  const reveal = () => {
    setStage('revealed');
    animate(dragY, 0, { duration: 0 });
  };

  const stepOut = (slotIdx: number) => {
    if (slotIdx === frontIdx) {
      reveal();
      return;
    }
    animate(dragY, 0, { type: 'spring', stiffness: 400, damping: 30 });
    setFrontIdx(slotIdx);
  };

  const handleDragEnd = (_: unknown, info: { offset: { y: number }; velocity: { y: number } }) => {
    if (info.offset.y < -85 || info.velocity.y < -260) reveal();
    else animate(dragY, 0, { type: 'spring', stiffness: 380, damping: 28 });
  };

  const handleWant = () => {
    addToWantToWatch(movie, source, sourceParam);
    setFeedback('want');
    setTimeout(() => setFeedback(null), 1800);
  };

  const handleWatched = () => {
    addToWatched(movie, source, sourceParam);
    setFeedback('watched');
    setTimeout(() => setFeedback(null), 1800);
  };

  const handleShuffle = () => {
    if (shuffling || !isColor) return;
    setShuffling(true);
    setStage('revealed');
    setFrontIdx(0);
    setNoMore(false);
    setTimeout(() => {
      const exclude = getSessionShownIds();
      const next = getRandomMovieByColor(sourceParam, exclude);
      if (next) {
        addSessionShownId(next.id);
        setCurrentMovieId(next.id);
        router.replace(
          buildResultHref({ movieId: next.id, source: 'color', sourceParam }),
        );
        setFeedback(null);
      } else {
        setNoMore(true);
      }
      setShuffling(false);
    }, 480);
  };

  const depthOf = (slotIdx: number) => (slotIdx - frontIdx + TOTAL) % TOTAL;

  return (
    <motion.div
      className="flex min-h-screen flex-col overflow-x-hidden overflow-y-auto"
      style={{ background: t.bg, color: t.text }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center px-6 pb-4 pt-14">
        <button
          type="button"
          onClick={() => router.push(isColor ? '/color' : '/object')}
          className="flex items-center gap-2"
          style={{ color: t.textMuted, fontSize: '13px', letterSpacing: '0.06em' }}
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          {isColor ? 'Color' : 'Object'}
          <span style={{ color: t.textDim }}> · </span>
          <span style={{ color: accent, opacity: 0.85 }}>{displayParam}</span>
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-5 pb-8">
        <AnimatePresence mode="wait">
          {stage === 'stack' && (
            <motion.div
              key={`stack-${currentMovieId}`}
              className="flex w-full flex-col items-center"
              style={{ gap: 32 }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.93, y: -28 }}
              transition={{ duration: 0.26 }}
            >
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28 }}
                style={{ color: t.textDim, fontSize: '10px', letterSpacing: '0.26em' }}
              >
                FILM ARCHIVE
              </motion.p>

              <motion.div
                style={{
                  perspective: '880px',
                  perspectiveOrigin: '20% 52%',
                  width: '100%',
                  height: CARD_H + 90,
                  position: 'relative',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  animate(dragY, 0, { type: 'spring', stiffness: 400, damping: 30 });
                  setFrontIdx((f) => (f + 1) % TOTAL);
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    transform: 'rotateX(8deg)',
                    transformStyle: 'preserve-3d',
                  }}
                >
                  {Array.from({ length: TOTAL }, (_, slotIdx) => {
                    const depth = depthOf(slotIdx);
                    const isFront = depth === 0;
                    const d = DEPTHS[depth];

                    return (
                      <motion.div
                        key={slotIdx}
                        animate={{
                          x: BASE_LEFT + d.dx,
                          y: BASE_TOP + d.dy,
                          z: d.dz,
                          rotateY: d.ry,
                          scale: d.sc,
                          opacity: d.op,
                        }}
                        transition={{
                          type: 'spring',
                          stiffness: 230,
                          damping: 24,
                          mass: 0.85,
                        }}
                        style={{
                          position: 'absolute',
                          width: CARD_W,
                          height: CARD_H,
                          zIndex: TOTAL - depth,
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        <motion.div
                          onClick={(e) => {
                            e.stopPropagation();
                            stepOut(slotIdx);
                          }}
                          drag={isFront ? 'y' : false}
                          dragConstraints={isFront ? { top: -420, bottom: 18 } : undefined}
                          dragElastic={isFront ? { top: 0.12, bottom: 0.04 } : undefined}
                          onDragEnd={isFront ? handleDragEnd : undefined}
                          style={{
                            width: '100%',
                            height: '100%',
                            y: isFront ? dragY : undefined,
                            rotate: isFront ? dRotate : undefined,
                            scale: isFront ? dScale : undefined,
                            cursor: isFront ? 'grab' : 'pointer',
                            touchAction: 'none',
                          }}
                          whileTap={
                            !isFront ? { scale: 1.06, transition: { duration: 0.15 } } : undefined
                          }
                        >
                          <CardBack
                            accent={SLOT_ACCENTS[slotIdx]}
                            archNum={SLOT_NUMS[slotIdx]}
                          />
                          {isFront && (
                            <motion.div
                              style={{
                                position: 'absolute',
                                inset: 0,
                                borderRadius: 24,
                                boxShadow: dragShadow,
                                pointerEvents: 'none',
                              }}
                            />
                          )}
                        </motion.div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

              <motion.div
                style={{ opacity: hintOp, textAlign: 'center' }}
                animate={{ y: [0, -5, 0] }}
                transition={{
                  repeat: Infinity,
                  duration: 2.6,
                  ease: 'easeInOut',
                  delay: 0.7,
                }}
              >
                <p style={{ color: t.textDim, fontSize: '11px', letterSpacing: '0.18em' }}>
                  点击卡片切换 · 向上拖拽抽出
                </p>
              </motion.div>
              <motion.button
                type="button"
                onClick={reveal}
                whileTap={{ scale: 0.97 }}
                style={{
                  marginTop: 8,
                  width: '100%',
                  maxWidth: 280,
                  padding: '14px 20px',
                  borderRadius: 16,
                  border: 'none',
                  boxShadow: cardShadow,
                  background: cardBg,
                  color: t.text,
                  fontSize: '12px',
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                }}
              >
                查看影片卡片
              </motion.button>
            </motion.div>
          )}

          {stage === 'revealed' && (
            <motion.div
              key={`revealed-${currentMovieId}`}
              className="w-full"
              initial={{ opacity: 0, y: 52, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 255, damping: 25, mass: 0.9 }}
            >
              <div
                style={{
                  borderRadius: ARCHIVE_CARD_RADIUS,
                  background: cardBg,
                  border: 'none',
                  boxShadow: cardShadow,
                  overflow: 'hidden',
                }}
              >
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.08 }}
                  style={{
                    padding: '14px 20px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span style={{ color: dimColor, fontSize: '10px', letterSpacing: '0.22em' }}>
                    FILM ARCHIVE
                  </span>
                  <span
                    style={{
                      color: dimColor,
                      fontSize: '10px',
                      letterSpacing: '0.12em',
                      fontFamily: 'monospace',
                    }}
                  >
                    {archNum}
                  </span>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.04, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                  className="relative w-full"
                  style={{
                    aspectRatio: '1080 / 1524',
                    background: posterAreaBg,
                    overflow: 'hidden',
                    padding: isDark ? 0 : '14px 14px 6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      maxWidth: '100%',
                      objectFit: 'contain',
                      objectPosition: 'center center',
                      display: 'block',
                      borderRadius: isDark ? 0 : 14,
                    }}
                  />
                </motion.div>

                <div
                  style={{
                    padding: '20px 20px 26px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.22 }}
                  >
                    <h2
                      style={{
                        color: t.text,
                        fontSize: '21px',
                        letterSpacing: '-0.01em',
                        marginBottom: 5,
                      }}
                    >
                      {movie.title}
                    </h2>
                    <p
                      style={{
                        color: metaColor,
                        fontSize: '11px',
                        letterSpacing: '0.07em',
                        lineHeight: '1.7',
                      }}
                    >
                      {movie.originalTitle !== movie.title && (
                        <>{movie.originalTitle} &nbsp;·&nbsp; </>
                      )}
                      {movie.year ?? '—'} &nbsp;·&nbsp; {movie.country ?? '—'}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <MovieQuoteDisplay movie={movie} t={t} />
                  </motion.div>

                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.45 }}
                    style={{
                      color: t.textMuted,
                      fontSize: '12px',
                      lineHeight: '1.65',
                    }}
                  >
                    {recommendCopy}
                  </motion.p>

                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '4px 12px',
                        borderRadius: 99,
                        border: 'none',
                        color: accent,
                        fontSize: '11px',
                        letterSpacing: '0.12em',
                        background: isDark ? `${accent}18` : `${accent}14`,
                      }}
                    >
                      {displayParam}
                    </span>
                  </motion.div>
                </div>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.58 }}
                style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                <motion.div style={{ display: 'flex', gap: 10 }}>
                  {(
                    [
                      {
                        key: 'want',
                        label: 'Want to Watch',
                        Icon: Check,
                        status: 'want-to-watch' as const,
                        fn: handleWant,
                      },
                      {
                        key: 'watched',
                        label: 'Watched',
                        Icon: Eye,
                        status: 'watched' as const,
                        fn: handleWatched,
                      },
                    ] as const
                  ).map(({ key, label, Icon, status, fn }) => {
                    const active = listItem?.status === status;
                    return (
                      <motion.button
                        key={key}
                        type="button"
                        onClick={fn}
                        whileTap={{ scale: 0.96 }}
                        style={{
                          flex: 1,
                          padding: '13px 0',
                          borderRadius: 14,
                          border: `1px solid ${active ? t.border : isDark ? 'rgba(255,255,255,0.11)' : 'rgba(0,0,0,0.10)'}`,
                          background: active
                            ? isDark
                              ? 'rgba(255,255,255,0.07)'
                              : 'rgba(0,0,0,0.06)'
                            : 'transparent',
                          color: active ? t.text : t.textMuted,
                          fontSize: '12px',
                          letterSpacing: '0.06em',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 6,
                          cursor: 'pointer',
                        }}
                      >
                        {active && <Icon size={12} strokeWidth={2} />}
                        [ {label} ]
                      </motion.button>
                    );
                  })}
                </motion.div>

                {isColor && (
                  <motion.button
                    type="button"
                    onClick={handleShuffle}
                    disabled={shuffling}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      width: '100%',
                      padding: '14px 0',
                      borderRadius: 14,
                      border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}`,
                      background: shuffling
                        ? 'transparent'
                        : isDark
                          ? 'rgba(255,255,255,0.04)'
                          : 'rgba(0,0,0,0.04)',
                      color: shuffling ? t.textDim : t.textMuted,
                      fontSize: '13px',
                      letterSpacing: '0.12em',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      cursor: shuffling ? 'not-allowed' : 'pointer',
                    }}
                  >
                    <Shuffle size={13} strokeWidth={1.6} />
                    Try another
                  </motion.button>
                )}

                {noMore && isColor && (
                  <p
                    style={{
                      textAlign: 'center',
                      color: t.textMuted,
                      fontSize: '11px',
                      letterSpacing: '0.06em',
                    }}
                  >
                    这个颜色下暂时没有更多电影了，要不要换一个相近颜色？
                  </p>
                )}

                <AnimatePresence>
                  {feedback && (
                    <motion.p
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      style={{
                        textAlign: 'center',
                        color: t.textMuted,
                        fontSize: '11px',
                        letterSpacing: '0.08em',
                      }}
                    >
                      {feedback === 'want'
                        ? 'Added to want to watch'
                        : 'Marked as watched'}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export function ResultCardPage() {
  return (
    <Suspense fallback={null}>
      <ResultCardInner />
    </Suspense>
  );
}
