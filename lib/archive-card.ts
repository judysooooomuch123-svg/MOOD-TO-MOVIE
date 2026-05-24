import { COLOR_PALETTE, type Movie } from '@/lib/movies-data';

export const ARCHIVE_CARD_RADIUS = 28;

const LIGHT_WASH = '#F3EEE6';
const LIGHT_MIST = '#EBE4DA';

export function getArchiveCardShadow(isDark: boolean): string {
  return isDark
    ? '0 28px 72px rgba(0,0,0,0.38), 0 4px 14px rgba(0,0,0,0.18)'
    : '0 22px 50px rgba(0,0,0,0.06), 0 6px 18px rgba(0,0,0,0.04)';
}

function hexToRgb(hex: string): [number, number, number] | null {
  const raw = hex.replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(raw)) return null;
  const n = parseInt(raw, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function mixHex(hex: string, target: string, amount: number): string {
  const a = hexToRgb(hex);
  const b = hexToRgb(target);
  if (!a || !b) return hex;
  const t = Math.min(1, Math.max(0, amount));
  const r = Math.round(a[0] * (1 - t) + b[0] * t);
  const g = Math.round(a[1] * (1 - t) + b[1] * t);
  const bl = Math.round(a[2] * (1 - t) + b[2] * t);
  return `#${[r, g, bl].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function colorKeyToHex(key: string): string | null {
  const entry = COLOR_PALETTE.find((c) => c.key === key.toLowerCase());
  if (!entry || entry.hex.startsWith('rgba')) return null;
  return entry.hex;
}

/** Pull palette hex toward neutral — keeps hue hint without neon saturation. */
function softenTone(hex: string, isDark: boolean, cardBg: string): string {
  if (isDark) {
    return mixHex(hex, mixHex(cardBg, '#3a3a3a', 0.5), 0.58);
  }
  return mixHex(hex, LIGHT_WASH, 0.68);
}

function softenAccent(hex: string, isDark: boolean): string {
  if (isDark) return mixHex(hex, '#6a6a6a', 0.42);
  return mixHex(hex, '#9a9088', 0.48);
}

/** Primary mood colour: entry accent (Colour path) or first CSV colour tag. */
export function getPrimaryFilmColor(
  movie: Pick<Movie, 'colors'>,
  entryAccent?: string,
): string {
  if (entryAccent && !entryAccent.startsWith('rgba')) return entryAccent;
  const first = colorKeyToHex(movie.colors[0] ?? '');
  return first ?? '#6080a0';
}

function collectToneStops(
  movie: Pick<Movie, 'colors'>,
  entryAccent?: string,
): string[] {
  const primary = getPrimaryFilmColor(movie, entryAccent);
  const others = movie.colors
    .map(colorKeyToHex)
    .filter((h): h is string => Boolean(h && h !== primary));

  const stops = [primary, ...others].slice(0, 3);
  if (stops.length === 1) {
    stops.push(mixHex(primary, '#ffffff', 0.4));
  }
  return stops;
}

/** Poster well — soft wash of the film palette, not full-strength swatches. */
export function getPosterToneGradient(
  movie: Pick<Movie, 'colors' | 'posterGradient'>,
  options: { isDark: boolean; cardBg: string; entryAccent?: string },
): string {
  const { isDark, cardBg, entryAccent } = options;
  const [primary, secondary, tertiary] = collectToneStops(movie, entryAccent);
  const second = secondary ?? mixHex(primary, '#ffffff', 0.35);
  const third = tertiary ?? mixHex(second, cardBg, 0.4);

  const p = softenTone(primary, isDark, cardBg);
  const s = softenTone(second, isDark, cardBg);
  const t = softenTone(third, isDark, cardBg);

  if (isDark) {
    const deep = mixHex(p, cardBg, 0.35);
    const mid = mixHex(p, mixHex(cardBg, '#ffffff', 0.06), 0.25);
    const glow = mixHex(s, cardBg, 0.45);
    return `linear-gradient(180deg, ${deep} 0%, ${mid} 34%, ${glow} 64%, ${cardBg} 100%)`;
  }

  const top = mixHex(p, '#ffffff', 0.52);
  const mid = mixHex(p, LIGHT_MIST, 0.38);
  const low = mixHex(s, cardBg, 0.55);
  return `linear-gradient(180deg, ${top} 0%, ${mid} 32%, ${low} 70%, ${cardBg} 100%)`;
}

/** Object-picker cards — muted cousin of the poster well gradient. */
export function getObjectSelectCardLook(
  movie: Pick<Movie, 'colors' | 'posterGradient'> | null | undefined,
  isDark: boolean,
  fallbackAccent = '#8a7a68',
): { gradient: string; accent: string } {
  if (!movie) {
    const g = isDark
      ? 'linear-gradient(148deg, #2e2c2a 0%, #222020 55%, #161514 100%)'
      : 'linear-gradient(148deg, #e0d8ce 0%, #d0c8be 48%, #c4bab0 100%)';
    return { gradient: g, accent: fallbackAccent };
  }

  const [primary, secondary, tertiary] = collectToneStops(movie);
  const accent = softenAccent(primary, isDark);
  const second = secondary ?? mixHex(primary, '#ffffff', 0.35);
  const third = tertiary ?? mixHex(second, '#000000', 0.12);

  const cardBg = isDark ? '#111111' : LIGHT_WASH;
  const p = softenTone(primary, isDark, cardBg);
  const s = softenTone(second, isDark, cardBg);
  const t = softenTone(third, isDark, cardBg);

  if (isDark) {
    return {
      gradient: `linear-gradient(152deg, ${mixHex(p, '#000', 0.28)} 0%, ${p} 40%, ${s} 72%, ${mixHex(t, cardBg, 0.5)} 100%)`,
      accent,
    };
  }

  return {
    gradient: `linear-gradient(152deg, ${mixHex(p, '#fff', 0.45)} 0%, ${p} 44%, ${s} 76%, ${mixHex(t, cardBg, 0.42)} 100%)`,
    accent,
  };
}

/** @deprecated Use getPosterToneGradient(movie, …) */
export function getPosterAreaBackground(
  isDark: boolean,
  _isColor: boolean,
  accent: string,
  cardBg: string,
  posterGradient: string,
  colors: string[] = [],
): string {
  return getPosterToneGradient(
    { posterGradient, colors },
    { isDark, cardBg, entryAccent: accent },
  );
}
