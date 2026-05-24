'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useApp, ListItem } from '@/context/AppContext';
import { getTheme } from '@/lib/theme';
import { getEntryTagLabel } from '@/lib/recommend-copy';

export function MyListPage() {
  const router = useRouter();
  const { myList, isDark } = useApp();
  const t = getTheme(isDark);
  const [activeTab, setActiveTab] = useState<'want-to-watch' | 'watched'>('want-to-watch');

  const filteredList = myList
    .filter((item) => item.status === activeTab)
    .sort((a, b) => b.addedAt - a.addedAt);

  const cardBg = isDark ? '#111111' : '#EDE6DC';
  const cardBorder = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
  const tabBorder = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const tabBg = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
  const tabActive = isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.10)';

  return (
    <motion.div
      className="flex min-h-screen flex-col"
      style={{ background: t.bg, color: t.text }}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
    >
      <div className="flex items-center px-6 pb-2 pt-14">
        <button
          type="button"
          onClick={() => router.push('/')}
          className="flex items-center gap-2"
          style={{ color: t.textMuted, fontSize: '13px', letterSpacing: '0.06em' }}
        >
          <ArrowLeft size={15} strokeWidth={1.5} />
          My List
        </button>
      </div>

      <div className="px-6 pb-6 pt-4">
        <h1 style={{ fontSize: '28px', color: t.text, letterSpacing: '-0.01em' }}>My List</h1>
      </div>

      <motion.div className="mb-6 px-6">
        <div
          className="flex rounded-full p-1"
          style={{ border: `1px solid ${tabBorder}`, background: tabBg }}
        >
          {(['want-to-watch', 'watched'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className="flex-1 rounded-full py-2 transition-all"
              style={{
                fontSize: '12px',
                letterSpacing: '0.04em',
                color: activeTab === tab ? t.text : t.textMuted,
                background: activeTab === tab ? tabActive : 'transparent',
              }}
            >
              {tab === 'want-to-watch' ? 'Want to Watch' : 'Watched'}
            </button>
          ))}
        </div>
      </motion.div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-6 pb-10">
        <AnimatePresence mode="popLayout">
          {filteredList.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center gap-3 pt-20"
            >
              <p style={{ color: t.textDim, fontSize: '13px', letterSpacing: '0.04em' }}>
                {activeTab === 'want-to-watch'
                  ? 'No films in your want-to-watch list.'
                  : 'No films marked as watched.'}
              </p>
              <button
                type="button"
                onClick={() => router.push('/')}
                style={{
                  color: t.textMuted,
                  fontSize: '12px',
                  letterSpacing: '0.06em',
                  textDecoration: 'underline',
                }}
              >
                Explore films
              </button>
            </motion.div>
          ) : (
            filteredList.map((item, i) => (
              <ArchiveCard
                key={item.movie.id}
                item={item}
                index={i}
                isDark={isDark}
                cardBg={cardBg}
                cardBorder={cardBorder}
                textColor={t.text}
                mutedColor={t.textMuted}
                dimColor={t.textDim}
                onClick={() => router.push(`/my-list/${item.movie.id}`)}
              />
            ))
          )}
        </AnimatePresence>
      </div>

      {filteredList.length > 0 && (
        <div className="px-6 py-6">
          <p
            style={{
              color: t.textDim,
              fontSize: '11px',
              textAlign: 'center',
              letterSpacing: '0.04em',
            }}
          >
            Tap a card to pull it out from the archive.
          </p>
        </div>
      )}
    </motion.div>
  );
}

function ArchiveCard({
  item,
  index,
  isDark,
  cardBg,
  cardBorder,
  textColor,
  mutedColor,
  dimColor,
  onClick,
}: {
  item: ListItem;
  index: number;
  isDark: boolean;
  cardBg: string;
  cardBorder: string;
  textColor: string;
  mutedColor: string;
  dimColor: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left"
      style={{ border: `1px solid ${cardBorder}`, background: cardBg }}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: index * 0.05, ease: [0.4, 0, 0.2, 1] }}
      whileTap={{ scale: 0.98 }}
    >
      <div
        className="shrink-0 overflow-hidden rounded-xl"
        style={{
          width: '52px',
          height: '52px',
          background: item.movie.posterGradient,
          border: `1px solid ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)'}`,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={item.movie.poster}
          alt={item.movie.title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p
          className="truncate"
          style={{
            color: textColor,
            fontSize: '14px',
            letterSpacing: '0.01em',
            marginBottom: '4px',
          }}
        >
          {item.movie.title}
        </p>
        <div className="flex items-center gap-2">
          <span style={{ color: mutedColor, fontSize: '11px', letterSpacing: '0.04em' }}>
            {item.source === 'color' ? 'Color' : 'Object'}
          </span>
          <span style={{ color: dimColor, fontSize: '11px' }}>·</span>
          <span className="truncate" style={{ color: mutedColor, fontSize: '11px', letterSpacing: '0.04em' }}>
            {getEntryTagLabel(item.source, item.sourceParam)}
          </span>
        </div>
      </div>
      <ChevronRight size={14} strokeWidth={1.5} style={{ color: mutedColor, flexShrink: 0 }} />
    </motion.button>
  );
}
