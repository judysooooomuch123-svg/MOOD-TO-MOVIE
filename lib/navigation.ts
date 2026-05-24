export type ResultSource = 'color' | 'object';

export interface ResultState {
  movieId: string;
  source: ResultSource;
  sourceParam: string;
}

const RESULT_KEY = 'mood-result';
const SESSION_KEY = 'mood-session-shown';

export function saveResultState(state: ResultState) {
  if (typeof window === 'undefined') return;
  sessionStorage.setItem(RESULT_KEY, JSON.stringify(state));
}

export function loadResultState(): ResultState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = sessionStorage.getItem(RESULT_KEY);
    return raw ? (JSON.parse(raw) as ResultState) : null;
  } catch {
    return null;
  }
}

export function getSessionShownIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function addSessionShownId(id: string) {
  if (typeof window === 'undefined') return;
  const ids = getSessionShownIds();
  if (!ids.includes(id)) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify([...ids, id]));
  }
}

export function clearSessionShownIds() {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(SESSION_KEY);
}

export function buildResultHref(
  state: ResultState,
  options?: { revealed?: boolean },
) {
  const p = new URLSearchParams({
    movieId: state.movieId,
    source: state.source,
    sourceParam: state.sourceParam,
  });
  if (options?.revealed !== false) {
    p.set('revealed', '1');
  }
  return `/result?${p.toString()}`;
}
