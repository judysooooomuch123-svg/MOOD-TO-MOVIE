export type QuoteLineKind = 'zh' | 'foreign';

export interface QuoteLine {
  text: string;
  kind: QuoteLineKind;
}

/** Classify a CSV dialogue line (Chinese vs foreign script). */
export function getQuoteLineKind(line: string): QuoteLineKind {
  const hangul = (line.match(/[\uac00-\ud7af]/g) || []).length;
  const kana = (line.match(/[\u3040-\u309f\u30a0-\u30ff]/g) || []).length;
  const han = (line.match(/[\u4e00-\u9fff]/g) || []).length;
  const latin = (line.match(/[A-Za-zÀ-ÿ]/g) || []).length;

  if (hangul > 0 && hangul >= han) return 'foreign';
  if (kana > 0 && kana >= han) return 'foreign';
  if (latin > 0 && han === 0) return 'foreign';
  if (latin > han * 1.5) return 'foreign';
  if (han > 0) return 'zh';
  if (kana > 0 || hangul > 0 || latin > 0) return 'foreign';
  return 'zh';
}

function normalizeForCompare(s: string): string {
  return s.replace(/\s+/g, '').toLowerCase();
}

/** Split quoteFull from CSV into ordered zh / foreign lines for card UI. */
export function parseMultilingualQuote(
  quote: string,
  quoteFull: string,
): { lines: QuoteLine[]; primaryZh: string } {
  const raw = (quoteFull || quote || '').trim();
  const split = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const lines: QuoteLine[] = [];
  const seen = new Set<string>();

  for (const text of split) {
    const key = normalizeForCompare(text);
    if (seen.has(key)) continue;
    seen.add(key);
    lines.push({ text, kind: getQuoteLineKind(text) });
  }

  const zhLines = lines.filter((l) => l.kind === 'zh').map((l) => l.text);
  const primaryZh =
    (quote && quote.trim()) ||
    zhLines[zhLines.length - 1] ||
    lines[lines.length - 1]?.text ||
    '';

  return { lines, primaryZh };
}

export function hasForeignQuoteLines(quote: string, quoteFull: string): boolean {
  return parseMultilingualQuote(quote, quoteFull).lines.some((l) => l.kind === 'foreign');
}
