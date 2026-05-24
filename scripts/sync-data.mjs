/**
 * Copy CSV + posters from the parent "VIBE CODING PROJECT" folder into this repo
 * so Vercel / git always have everything needed for `npm run build`.
 *
 * Expected layout on your machine:
 *   ../Movie_List_V1.csv
 *   ../电影海报/{id}.png
 *
 * After sync:
 *   data/Movie_List_V1.csv
 *   data/posters/{id}.png  (archive copy)
 *   public/posters/{id}.png  (served by Next.js)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const parent = path.join(root, '..');

const csvSrc = path.join(parent, 'Movie_List_V1.csv');
const postersSrc = path.join(parent, '电影海报');

const csvDest = path.join(root, 'data', 'Movie_List_V1.csv');
const dataPosters = path.join(root, 'data', 'posters');
const publicPosters = path.join(root, 'public', 'posters');

function copyDirPngs(srcDir, destDir) {
  if (!fs.existsSync(srcDir)) return 0;
  fs.mkdirSync(destDir, { recursive: true });
  let n = 0;
  for (const name of fs.readdirSync(srcDir)) {
    if (!name.toLowerCase().endsWith('.png')) continue;
    fs.copyFileSync(path.join(srcDir, name), path.join(destDir, name));
    n++;
  }
  return n;
}

if (!fs.existsSync(csvSrc)) {
  console.error(`Missing CSV: ${csvSrc}`);
  console.error('Put Movie_List_V1.csv in the parent folder, or copy it to data/Movie_List_V1.csv');
  process.exit(1);
}

fs.mkdirSync(path.dirname(csvDest), { recursive: true });
fs.copyFileSync(csvSrc, csvDest);
console.log(`CSV → data/Movie_List_V1.csv`);

const n1 = copyDirPngs(postersSrc, dataPosters);
const n2 = copyDirPngs(postersSrc, publicPosters);
console.log(`Posters → data/posters/ (${n1} files)`);
console.log(`Posters → public/posters/ (${n2} files)`);
console.log('\nDone. Run: npm run build:data');
