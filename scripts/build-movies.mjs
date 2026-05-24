/**
 * Build lib/movies-data.ts + copy posters from CSV.
 *
 * CSV columns: 序号 | 电影名 | 中文译名 | Color | Object | 对白
 * Posters: {id}.png (data/posters or ../电影海报 → public/posters)
 *
 * Local: edit ../Movie_List_V1.csv then `npm run data:sync` or `npm run build:data`
 * Vercel: commit data/Movie_List_V1.csv + public/posters — build runs automatically
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outTs = path.join(root, 'lib', 'movies-data.ts');
const postersDest = path.join(root, 'public', 'posters');

function firstExisting(candidates) {
  for (const p of candidates) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

const csvPath = firstExisting([
  process.env.MOVIE_CSV_PATH,
  path.join(root, 'data', 'Movie_List_V1.csv'),
  path.join(root, '..', 'Movie_List_V1.csv'),
]);

const postersSrc = firstExisting([
  process.env.MOVIE_POSTERS_DIR,
  path.join(root, 'data', 'posters'),
  path.join(root, '..', '电影海报'),
]);

if (!csvPath) {
  console.error('CSV not found. Options:');
  console.error('  1. npm run data:sync   (from parent Movie_List_V1.csv)');
  console.error('  2. Place file at data/Movie_List_V1.csv');
  console.error('  3. Set env MOVIE_CSV_PATH');
  process.exit(1);
}

console.log(`CSV: ${csvPath}`);
if (postersSrc) console.log(`Posters: ${postersSrc}`);
else console.warn('Warning: no poster folder found — only existing public/posters kept');
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = '';
  let inQ = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQ) {
      if (c === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (c === '"') inQ = false;
      else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ',') {
      row.push(field);
      field = '';
    } else if (c === '\n' || (c === '\r' && text[i + 1] === '\n')) {
      row.push(field);
      field = '';
      if (row.some((x) => x.trim())) rows.push(row);
      row = [];
      if (c === '\r') i++;
    } else field += c;
  }
  return rows;
}

function pickQuote(raw) {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const chinese = lines.filter((l) => /[\u4e00-\u9fff]/.test(l));
  if (chinese.length) return chinese[chinese.length - 1];
  return lines[0] || '';
}

function cap(s) {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
}

const GRADIENTS = {
  blue: 'linear-gradient(145deg, #9ebfd4 0%, #b5d0e3 45%, #cddde8 100%)',
  yellow: 'linear-gradient(145deg, #e8dfa8 0%, #efe8c4 55%, #f5f0dc 100%)',
  pink: 'linear-gradient(145deg, #e8c4cc 0%, #efd6dc 55%, #f5e8eb 100%)',
  purple: 'linear-gradient(145deg, #c4b8d8 0%, #d4cce4 55%, #e4deee 100%)',
  grey: 'linear-gradient(145deg, #b8bcc4 0%, #cdd0d6 55%, #dfe1e5 100%)',
  white: 'linear-gradient(145deg, #e4e0d8 0%, #eceae4 55%, #f4f2ee 100%)',
  gold: 'linear-gradient(145deg, #d4c490 0%, #e0d4a8 55%, #ece4c4 100%)',
  black: 'linear-gradient(145deg, #6a6a6a 0%, #8a8a8a 55%, #a8a8a8 100%)',
  orange: 'linear-gradient(145deg, #e8b898 0%, #f0ccb0 55%, #f5ddd0 100%)',
  silver: 'linear-gradient(145deg, #c8ccd4 0%, #d8dbe0 55%, #e8eaed 100%)',
  teal: 'linear-gradient(145deg, #a8d4e8 0%, #c0e0ef 55%, #d8ecf5 100%)',
  green: 'linear-gradient(145deg, #c8d8a8 0%, #d8e4c0 55%, #e8eed8 100%)',
  brown: 'linear-gradient(145deg, #c4a890 0%, #d4bcaa 55%, #e4d0c4 100%)',
  red: 'linear-gradient(145deg, #d89898 0%, #e4b0b0 55%, #f0c8c8 100%)',
  umber: 'linear-gradient(145deg, #b8a090 0%, #ccc0b0 55%, #ddd4c8 100%)',
  bronze: 'linear-gradient(145deg, #c4a880 0%, #d4bc98 55%, #e4d0b0 100%)',
  khaki: 'linear-gradient(145deg, #c8c0a8 0%, #d8d0bc 55%, #e8e0d0 100%)',
  olive: 'linear-gradient(145deg, #a8b088 0%, #bcc4a0 55%, #d0d8b8 100%)',
  cream: 'linear-gradient(145deg, #e0d4c0 0%, #ece4d4 55%, #f5f0e4 100%)',
  clear: 'linear-gradient(145deg, #d0d8e0 0%, #e0e6ec 55%, #eef2f5 100%)',
};

function reason(colors, objects, titleCn) {
  const c = colors[0] ? cap(colors[0]) : 'this mood';
  const o = objects[0] || 'its imagery';
  return `《${titleCn}》的色调偏 ${c}，并围绕「${o}」展开——适合你现在想进入的电影氛围。`;
}

const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
const dataRows = rows.slice(1);

const movies = dataRows.map((r) => {
  const id = String(r[0]).trim();
  const originalTitle = (r[1] || '').trim();
  const titleCn = (r[2] || originalTitle).trim();
  const colors = [...(r[3] || '').matchAll(/\{([^}]+)\}/g)].map((m) =>
    m[1].trim().toLowerCase(),
  );
  const objects = (r[4] || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const quoteRaw = (r[5] || '').trim();
  const primary = colors[0] || 'grey';

  return {
    id,
    title: titleCn,
    originalTitle,
    year: null,
    country: null,
    director: null,
    quote: pickQuote(quoteRaw),
    quoteFull: quoteRaw,
    colors,
    objects,
    poster: `/posters/${id}.png`,
    posterGradient: GRADIENTS[primary] || GRADIENTS.grey,
    recommendReason: reason(colors, objects, titleCn),
  };
});

fs.mkdirSync(path.dirname(outTs), { recursive: true });
fs.mkdirSync(postersDest, { recursive: true });

let copied = 0;
let missing = 0;
for (const m of movies) {
  const dest = path.join(postersDest, `${m.id}.png`);
  if (postersSrc) {
    const src = path.join(postersSrc, `${m.id}.png`);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, dest);
      copied++;
      continue;
    }
  }
  if (!fs.existsSync(dest)) missing++;
}
if (missing > 0) {
  console.warn(`Warning: ${missing} poster(s) missing in public/posters/`);
}

const ts = `/* Auto-generated by scripts/build-movies.mjs — do not edit by hand */
export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  year: number | null;
  country: string | null;
  director: string | null;
  quote: string;
  quoteFull: string;
  colors: string[];
  objects: string[];
  poster: string;
  posterGradient: string;
  recommendReason: string;
}

export const COLOR_PALETTE = [
  { name: 'Red', hex: '#db262a', key: 'red' },
  { name: 'Blue', hex: '#32abfd', key: 'blue' },
  { name: 'Yellow', hex: '#fff380', key: 'yellow', hasBorder: true },
  { name: 'Pink', hex: '#f9b2c0', key: 'pink' },
  { name: 'Purple', hex: '#9f8dc6', key: 'purple' },
  { name: 'Grey', hex: '#8a8f98', key: 'grey' },
  { name: 'White', hex: '#e8e3d8', key: 'white', hasBorder: true },
  { name: 'Gold', hex: '#c9a646', key: 'gold' },
  { name: 'Black', hex: 'rgba(18,18,18,0.85)', key: 'black', hasBorder: true },
  { name: 'Orange', hex: '#fd742d', key: 'orange' },
  { name: 'Silver', hex: '#b8b8b8', key: 'silver' },
  { name: 'Teal', hex: '#bbe2f1', key: 'teal' },
  { name: 'Green', hex: '#c9dd88', key: 'green' },
  { name: 'Brown', hex: '#8a5a3c', key: 'brown' },
  { name: 'Umber', hex: '#6f4e37', key: 'umber' },
  { name: 'Bronze', hex: '#a97142', key: 'bronze' },
  { name: 'Khaki', hex: '#b8a878', key: 'khaki' },
  { name: 'Olive', hex: '#6f7f45', key: 'olive' },
  { name: 'Cream', hex: '#d8c6ab', key: 'cream', hasBorder: true },
  { name: 'Clear', hex: 'rgba(255,255,255,0.18)', key: 'clear', hasBorder: true },
] as const;

export const movies: Movie[] = ${JSON.stringify(movies, null, 2)};

export function getMoviesByColor(colorKey: string): Movie[] {
  const k = colorKey.toLowerCase();
  return movies.filter((m) => m.colors.includes(k));
}

export function getMoviesByObject(objectName: string): Movie[] {
  return movies.filter((m) =>
    m.objects.some((o) => o.toLowerCase() === objectName.toLowerCase()),
  );
}

export function getMovieById(id: string): Movie | undefined {
  return movies.find((m) => m.id === id);
}

export function getRandomMovieByColor(colorKey: string, excludeIds: string[] = []): Movie | null {
  const pool = getMoviesByColor(colorKey).filter((m) => !excludeIds.includes(m.id));
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getMovieByObject(objectName: string): Movie | null {
  const pool = getMoviesByObject(objectName);
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getUniqueObjects(): string[] {
  const set = new Set<string>();
  for (const m of movies) for (const o of m.objects) set.add(o);
  return [...set].sort((a, b) => a.localeCompare(b, 'en'));
}

export const FEATURED_POSTER_IDS = ['1', '2', '3', '4', '5'];
`;

fs.writeFileSync(outTs, ts);
console.log(`Built ${movies.length} movies → lib/movies-data.ts`);
console.log(`Posters: ${copied} copied, ${movies.length - missing}/${movies.length} available`);
