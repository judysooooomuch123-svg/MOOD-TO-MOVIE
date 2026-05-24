/**
 * Free a TCP port on Windows (for stuck Next.js dev servers).
 * Usage: node scripts/kill-port.mjs 3002
 */
import { execSync } from 'node:child_process';

const port = process.argv[2] ?? '3002';
const out = execSync(`netstat -ano | findstr ":${port}"`, {
  encoding: 'utf8',
  stdio: ['pipe', 'pipe', 'ignore'],
}).trim();

const pids = new Set();
for (const line of out.split(/\r?\n/)) {
  if (!line.includes('LISTENING')) continue;
  const parts = line.trim().split(/\s+/);
  const pid = parts[parts.length - 1];
  if (pid && pid !== '0') pids.add(pid);
}

if (pids.size === 0) {
  console.log(`Port ${port} is free.`);
  process.exit(0);
}

for (const pid of pids) {
  try {
    execSync(`taskkill /PID ${pid} /F`, { stdio: 'ignore' });
    console.log(`Stopped PID ${pid} on port ${port}`);
  } catch {
    console.warn(`Could not stop PID ${pid}`);
  }
}
