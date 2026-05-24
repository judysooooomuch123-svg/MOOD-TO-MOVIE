import { COLOR_PALETTE, type Movie } from '@/lib/movies-data';
import type { ResultSource } from '@/lib/navigation';

function cap(s: string) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

export function getColorDisplayName(colorKey: string): string {
  return (
    COLOR_PALETTE.find((c) => c.key === colorKey.toLowerCase())?.name ??
    cap(colorKey)
  );
}

/** Copy and labels follow the user's entry (color or object), not movie.colors[0]. */
export function buildRecommendReasonForEntry(
  movie: Movie,
  source: ResultSource,
  sourceParam: string,
): string {
  if (source === 'color') {
    const colorName = getColorDisplayName(sourceParam);
    const object = movie.objects[0] || 'its imagery';
    return `《${movie.title}》的色调偏 ${colorName}，并围绕「${object}」展开——适合你现在想进入的电影氛围。`;
  }

  const object = sourceParam;
  return `《${movie.title}》围绕「${object}」展开——适合你现在想进入的电影氛围。`;
}

export function getEntryTagLabel(
  source: ResultSource,
  sourceParam: string,
): string {
  if (source === 'color') {
    return getColorDisplayName(sourceParam);
  }
  return sourceParam;
}
