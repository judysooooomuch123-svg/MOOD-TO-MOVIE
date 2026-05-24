/**
 * Print LAN URLs so iPhone / Android on the same Wi‑Fi can open the dev server.
 * Usage: node scripts/print-lan-url.mjs [port]
 */
import os from 'node:os';

const port = process.argv[2] ?? '3002';
const urls = [];

for (const ifaces of Object.values(os.networkInterfaces())) {
  if (!ifaces) continue;
  for (const net of ifaces) {
    if (net.family !== 'IPv4' || net.internal) continue;
    urls.push(`http://${net.address}:${port}`);
  }
}

console.log('');
console.log('  Mood-to-Movie — open on your phone (same Wi‑Fi):');
if (urls.length === 0) {
  console.log('  (No LAN IPv4 found — check Wi‑Fi is connected)');
} else {
  for (const url of urls) console.log(`  ${url}`);
}
console.log('');
console.log('  iPhone: Safari → type the http:// address above (not localhost)');
console.log('  Tip: Add to Home Screen for a full-screen app feel');
console.log('');
