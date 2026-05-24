import fs from 'fs';

const text = fs.readFileSync(
  new URL('../../Movie_List_V1.csv', import.meta.url),
  'utf8',
);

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

const data = rows.slice(1);
const colors = new Set();
const objects = new Set();
const byColor = {};

for (const r of data) {
  for (const m of (r[3] || '').matchAll(/\{([^}]+)\}/g)) {
    const c = m[1].trim().toLowerCase();
    colors.add(c);
    byColor[c] = (byColor[c] || 0) + 1;
  }
  for (const o of (r[4] || '').split(',')) {
    const t = o.trim();
    if (t) objects.add(t);
  }
}

console.log(JSON.stringify({
  movies: data.length,
  colors: [...colors].sort(),
  colorCount: colors.size,
  objectCount: objects.size,
  sparseColors: Object.entries(byColor).filter(([, n]) => n < 2).map(([k]) => k),
}, null, 2));
