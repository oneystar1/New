// App Preview video: drives the game in headless Chromium with Playwright's
// recorder, then cuts it with ffmpeg into a 1080x1920 H.264 MP4 of 15 to 30
// seconds (Apple's App Preview spec for 6.5-inch; Play accepts it too).
//   npm run build && npm run preview:video   -> docs/store/app-preview.mp4
import { createRequire } from 'node:module';
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const root = process.cwd();
const OUT = path.join(root, 'docs', 'store');
const TMP = path.join(root, 'docs', 'store', '.preview-tmp');
rmSync(TMP, { recursive: true, force: true });
mkdirSync(TMP, { recursive: true });
const PORT = 8183;
const server = spawn('npx', ['--yes', 'vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const killServer = () => { try { process.kill(-server.pid, 'SIGTERM'); } catch { server.kill(); } };
setTimeout(() => { console.error('app-preview: timed out'); killServer(); process.exit(2); }, 240_000).unref();
await new Promise((r) => setTimeout(r, 2500));

const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, recordVideo: { dir: TMP, size: { width: 540, height: 960 } } });
const page = await context.newPage();
const beat = (ms) => page.waitForTimeout(ms);
try {
  await page.goto(`http://localhost:${PORT}/?season=dohlidays&quiet=1`);
  await page.waitForSelector('.splash', { timeout: 15000 });
  await beat(1800); // the launch splash is the title card
  await page.waitForSelector('.splash', { state: 'detached', timeout: 10000 });
  const skip = page.getByRole('button', { name: /skip|no thanks|later/i });
  if (await skip.count()) await skip.first().click();
  await page.waitForSelector('.shelf');
  if (await page.locator('.season-splash').count()) { await beat(1500); await page.locator('.season-splash .btn').click(); }
  // Hunt: taps with the float text
  for (let i = 0; i < 24; i++) { await page.locator('.shelf').dispatchEvent('pointerdown', { clientX: 270, clientY: 420 }); await beat(90); }
  await beat(500);
  // Routes: buy a run
  await page.getByRole('button', { name: /routes/i }).first().click();
  await beat(700);
  const buy = page.locator('.card .btn.primary').first();
  if (await buy.count()) { await buy.click(); await beat(300); await buy.click(); }
  await beat(900);
  // Camp the line
  await page.getByRole('button', { name: /hunt/i }).first().click();
  await beat(500);
  await page.locator('.card .btn.gold', { hasText: 'Camp' }).first().click();
  await page.waitForSelector('.overlay.run');
  await beat(1200);
  await page.getByRole('button', { name: /Camp the line/ }).click();
  const store = () => page.evaluate(() => { const g = window.__ss?.(); return g ? g.getState() : null; });
  const t0 = Date.now();
  while (Date.now() - t0 < 7000) {
    if (await page.locator('.encounter .btn').count()) { await beat(1600); await page.locator('.encounter .btn').first().click(); }
    await beat(250);
  }
  // Fast-forward the camp clock so the sky turns to dawn and the doors open on their own with the chime.
  await page.evaluate(() => { const g = window.__ss?.(); const st = g?.getState(); if (st?.run) st.run.campLeft = Math.min(st.run.campLeft, 5); });
  await page.waitForSelector('.grabbtn, .encounter', { timeout: 15000 }).catch(() => {});
  void store;
  for (let i = 0; i < 40; i++) {
    if (await page.locator('.encounter .btn').count()) { await beat(900); await page.locator('.encounter .btn').first().click(); }
    else if (await page.locator('.grabbtn').count()) await page.locator('.grabbtn').dispatchEvent('pointerdown');
    else break;
    await beat(110);
  }
  const checkout = page.getByRole('button', { name: 'Check out' });
  if (await checkout.count()) { await beat(600); await checkout.click({ timeout: 10000 }); await beat(2200); }
  const back = page.getByRole('button', { name: /Back to the car/ });
  if (await back.count()) await back.click();
  // Shelf: the collection
  await page.getByRole('button', { name: /shelf/i }).first().click();
  await beat(1800);
} finally {
  await context.close();
  await browser.close();
  killServer();
}
const webm = readdirSync(TMP).map((f) => path.join(TMP, f)).filter((f) => f.endsWith('.webm')).sort((a, b) => statSync(b).size - statSync(a).size)[0];
if (!webm) { console.error('no recording produced'); process.exit(1); }
const out = path.join(OUT, 'app-preview.mp4');
// Trim to 28 s, scale to 1080x1920, 30 fps, H.264 yuv420p, silent audio track (App Store Connect wants one).
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100', '-t', '28', '-vf', 'scale=1080:1920:flags=lanczos,fps=30', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-shortest', '-movflags', '+faststart', out]);
rmSync(TMP, { recursive: true, force: true });
const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,duration,r_frame_rate', '-of', 'csv=p=0', out]).toString().trim();
console.log(`wrote docs/store/app-preview.mp4 (${probe})`);
