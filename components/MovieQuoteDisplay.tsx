'use client';

import type { Movie } from '@/lib/movies-data';
import { parseMultilingualQuote } from '@/lib/quote-display';
import type { Theme } from '@/lib/theme';

interface MovieQuoteDisplayProps {
  movie: Pick<Movie, 'quote' | 'quoteFull'>;
  t: Theme;
  /** Main quote (Chinese) size */
  zhFontSize?: string;
  foreignFontSize?: string;
}

export function MovieQuoteDisplay({
  movie,
  t,
  zhFontSize = '14px',
  foreignFontSize = '12px',
}: MovieQuoteDisplayProps) {
  const { lines, primaryZh } = parseMultilingualQuote(movie.quote, movie.quoteFull);
  const foreignLines = lines.filter((l) => l.kind === 'foreign');
  const showOrdered =
    lines.length > 1 &&
    lines.some((l) => l.kind === 'foreign') &&
    lines.some((l) => l.kind === 'zh');

  if (showOrdered) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {lines.map((line, i) => (
          <p
            key={`${line.kind}-${i}-${line.text.slice(0, 24)}`}
            style={
              line.kind === 'foreign'
                ? {
                    color: t.textDim,
                    fontSize: foreignFontSize,
                    lineHeight: 1.65,
                    fontFamily: 'var(--font-inter), Inter, sans-serif',
                    letterSpacing: '0.02em',
                    margin: 0,
                  }
                : {
                    color: t.textMuted,
                    fontSize: zhFontSize,
                    lineHeight: 1.78,
                    fontFamily: 'var(--font-playfair), "Playfair Display", serif',
                    fontStyle: 'italic',
                    letterSpacing: '0.01em',
                    margin: 0,
                  }
            }
          >
            {line.text}
          </p>
        ))}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {foreignLines.map((line, i) => (
        <p
          key={`f-${i}-${line.text.slice(0, 24)}`}
          style={{
            color: t.textDim,
            fontSize: foreignFontSize,
            lineHeight: 1.65,
            fontFamily: 'var(--font-inter), Inter, sans-serif',
            letterSpacing: '0.02em',
            margin: 0,
          }}
        >
          {line.text}
        </p>
      ))}
      <p
        style={{
          color: t.textMuted,
          fontSize: zhFontSize,
          lineHeight: 1.78,
          fontFamily: 'var(--font-playfair), "Playfair Display", serif',
          fontStyle: 'italic',
          letterSpacing: '0.01em',
          margin: 0,
        }}
      >
        {primaryZh}
      </p>
    </div>
  );
}
