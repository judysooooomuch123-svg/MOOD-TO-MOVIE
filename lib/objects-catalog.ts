import { movies } from '@/lib/movies-data';

/** Count how many films each object tag appears on. */
export function getObjectUsageCounts(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const m of movies) {
    for (const raw of m.objects) {
      const name = raw.trim();
      if (!name) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  return counts;
}

/** All object tags from the archive; optional minCount to hide rare tags. */
export function getSelectableObjectNames(minCount = 1): string[] {
  const counts = getObjectUsageCounts();
  return [...counts.entries()]
    .filter(([, count]) => count >= minCount)
    .map(([name]) => name)
    .sort((a, b) => a.localeCompare(b, 'en'));
}

/** First-letter bucket for alphabet index (A–Z, else #). */
export function getObjectIndexLetter(name: string): string {
  const first = name.trim()[0];
  if (!first) return '#';
  const upper = first.toUpperCase();
  if (upper >= 'A' && upper <= 'Z') return upper;
  return '#';
}

export function groupObjectsByLetter(names: string[]): Record<string, string[]> {
  const map: Record<string, string[]> = {};
  for (const name of names) {
    const letter = getObjectIndexLetter(name);
    if (!map[letter]) map[letter] = [];
    map[letter].push(name);
  }
  for (const letter of Object.keys(map)) {
    map[letter].sort((a, b) => a.localeCompare(b, 'en'));
  }
  return map;
}

export function getSortedIndexLetters(groups: Record<string, unknown[]>): string[] {
  return Object.keys(groups).sort((a, b) => {
    if (a === '#') return 1;
    if (b === '#') return -1;
    return a.localeCompare(b);
  });
}

/** Full A–Z index (+ # for non-Latin), always shown in the UI. */
export const OBJECT_INDEX_ALPHABET = [
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  '#',
] as const;

export function getFullAlphabetIndex(
  groups: Record<string, unknown[]>,
): { letter: string; hasItems: boolean }[] {
  return OBJECT_INDEX_ALPHABET.map((letter) => ({
    letter,
    hasItems: (groups[letter]?.length ?? 0) > 0,
  }));
}

export function getFirstLetterWithItems(
  groups: Record<string, unknown[]>,
): string {
  for (const { letter, hasItems } of getFullAlphabetIndex(groups)) {
    if (hasItems) return letter;
  }
  return 'A';
}
