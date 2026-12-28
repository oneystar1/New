// Dev launcher: Vite dev server (HMR) + compiled Electron main, no extra deps.
//   npm run dev          -> scaled 1280x800 desktop preview window
//   npm run dev:kiosk    -> start straight in kiosk fullscreen
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const bin = (name) => path.join(root, 'node_modules', '.bin', name + (process.platform === 'win32' ? '.cmd' : ''));

// 1. Compile electron/*.ts -> dist-electron/*.js
const tsc = spawnSync(bin('tsc'), ['-p', 'electron/tsconfig.json'], {
  cwd: root,
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
if (tsc.status !== 0) process.exit(tsc.status ?? 1);

// 2. Start Vite
const server = await createServer({ root });
await server.listen();
const url = server.resolvedUrls?.local[0] ?? 'http://127.0.0.1:5173/';
console.log(`[oney-hub] renderer at ${url}`);

// 3. Launch Electron pointed at the dev server
const electronPath = require('electron');
const args = ['.', ...process.argv.slice(2)];
// Chromium refuses to run sandboxed as root (containers, some Pi setups).
if (process.getuid?.() === 0) args.push('--no-sandbox');

const child = spawn(electronPath, args, {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, ONEY_DEV_URL: url },
});

const shutdown = async (code = 0) => {
  await server.close();
  process.exit(code);
};
child.on('exit', (code) => void shutdown(code ?? 0));
for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    child.kill();
    void shutdown(0);
  });
}
