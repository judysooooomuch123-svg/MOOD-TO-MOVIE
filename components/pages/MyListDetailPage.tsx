'use client';

import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';
import { getMovieById } from '@/lib/movies-data';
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
import { COLOR_PALETTE } from '@/lib/movies-data';

export function MyListDetailPage() {
  const params = useParams();
  const id = typeof params.id === 'string' ? params.id : '';
  const router = useRouter();
  const { getListItem, markAsWatched, removeFromList, isDark } = useApp();
  const t = getTheme(isDark);

  const movie = getMovieById(id);
  const listItem = getListItem(id);

  if (!movie || !listItem) {
    return (
      <div
        className="flex min-h-screen flex-col items-center justify-center"
        style={{ background: t.bg }}
      >
        <p style={{ color: t.textMuted, fontSize: '13px' }}>Film not found in archive.</p>
        <button
          type="button"
          onClick={() => router.push('/my-list')}
          style={{
            color: t.textMuted,
            fontSize: '12px',
            marginTop: '12px',
            textDecoration: 'underline',
          }}
        >
          Back to My List
        </button>
      </div>
    );
  }

  const entryLabel = getEntryTagLabel(listItem.source, listItem.sourceParam);
  const recommendCopy = buildRecommendReasonForEntry(
    movie,
    listItem.source,
    listItem.sourceParam,
  );
  const cardBg = isDark ? '#111111' : '#F5F0E8';
  const cardShadow = getArchiveCardShadow(isDark);
  const entryAccent =
    listItem.source === 'color'
      ? (COLOR_PALETTE.find((c) => c.key === listItem.sourceParam.toLowerCase())?.hex ??
        '#606060')
      : undefined;
  const posterAreaBg = getPosterToneGradient(movie, {
    isDark,
    cardBg,
    entryAccent,
  });

  return (
    <motion.div
      className="flex min-h-screen flex-col"
      style={{ background: t.bg, color: t.text }}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex items-center px-6 pb-2 pt-14">
        <button
          type="button"
          onClick={() => router.push('/my-list')}
          className="flex items-center gap-2"
          style={{ color: t.textMuted, fontSize: '13px', letterSpacing: '0.06em' }}
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          My List
        </button>
      </div>

      <div className="px-6 pb-6 pt-4">
        <h1 style={{ fontSize: '24px', color: t.text, letterSpacing: '-0.01em' }}>
          Archive Detail
        </h1>
      </div>

      <div className="flex flex-1 flex-col px-5">
        <motion.div
          className="flex flex-col overflow-hidden"
          style={{
            borderRadius: ARCHIVE_CARD_RADIUS,
            border: 'none',
            boxShadow: cardShadow,
            background: cardBg,
          }}
          initial={{ opacity: 0, scale: 0.97, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="relative flex w-full items-center justify-center overflow-hidden"
            style={{
              aspectRatio: '1080 / 1524',
              background: posterAreaBg,
              padding: isDark ? 0 : '14px 14px 6px',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={movie.poster}
              alt={movie.title}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'center center',
                display: 'block',
                borderRadius: isDark ? 0 : 14,
              }}
            />
          </div>

          <div className="flex flex-col gap-5 px-6 pb-8 pt-6">
            <div>
              <h2
                style={{
                  color: t.text,
                  fontSize: '22px',
                  letterSpacing: '-0.01em',
                  marginBottom: '6px',
                }}
              >
                {movie.title}
              </h2>
              <p style={{ color: t.textMuted, fontSize: '12px', letterSpacing: '0.04em' }}>
                {listItem.source === 'color' ? 'Color' : 'Object'}: {entryLabel}
              </p>
            </div>

            <MovieQuoteDisplay movie={movie} t={t} />

            <p style={{ color: t.textMuted, fontSize: '12px', lineHeight: '1.65' }}>
              {recommendCopy}
            </p>

            <div className="flex items-center gap-2">
              {listItem.status === 'watched' ? (
                <Eye size={13} strokeWidth={1.5} style={{ color: t.textMuted }} />
              ) : (
                <div
                  className="rounded-full"
                  style={{ width: '6px', height: '6px', background: t.textMuted }}
                />
              )}
              <p style={{ color: t.textMuted, fontSize: '12px', letterSpacing: '0.06em' }}>
                {listItem.status === 'want-to-watch' ? 'Want to Watch' : 'Watched'}
              </p>
            </div>

            <div className="mt-2 flex flex-col gap-3">
              {listItem.status === 'want-to-watch' && (
                <motion.button
                  type="button"
                  onClick={() => markAsWatched(movie.id)}
                  className="flex w-full items-center justify-center rounded-2xl py-4"
                  style={{
                    background: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)',
                    color: t.text,
                    fontSize: '14px',
                    letterSpacing: '0.08em',
                    border: 'none',
                  }}
                  whileTap={{ scale: 0.97 }}
                >
                  Mark as Watched
                </motion.button>
              )}
              <motion.button
                type="button"
                onClick={() => {
                  removeFromList(movie.id);
                  router.push('/my-list');
                }}
                className="w-full"
                style={{
                  color: t.textMuted,
                  fontSize: '12px',
                  letterSpacing: '0.06em',
                  background: 'transparent',
                  border: 'none',
                  padding: '8px',
                  textAlign: 'center',
                }}
                whileTap={{ scale: 0.97 }}
              >
                Remove from list
              </motion.button>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="h-10" />
    </motion.div>
  );
}
