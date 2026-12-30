// Accessibility and touch-target sweep: serves dist/, loads the game in headless Chromium with a rich save,
// opens every tab and the main overlays, and fails on controls under 28px, controls with no accessible name,
// images without alt text, or heading-level jumps. Run: npm run build && node tests/smoke-a11y.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const PORT = 8176;
const MIN_PX = 28;
const server = spawn('npx', ['--yes', 'vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'ignore', detached: true });
const killServer = () => { try { process.kill(-server.pid, 'SIGTERM'); } catch { server.kill(); } };
setTimeout(() => { console.error('smoke-a11y: timed out after 4 minutes'); killServer(); process.exit(2); }, 240_000).unref();
await new Promise((r) => setTimeout(r, 2500));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 414, height: 860 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const sweep = (screen) => page.evaluate(({ screen, MIN_PX }) => {
  const out = [];
  const name = (el) => (el.getAttribute('aria-label') || el.getAttribute('title') || el.textContent || '').trim();
  for (const el of document.querySelectorAll('button, [role=button], a[href], input, select, [role=tab]')) {
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue; // hidden
    if (!name(el) && !el.getAttribute('aria-labelledby')) out.push(`${screen}: unnamed <${el.tagName.toLowerCase()} class="${el.className}">`);
    if (r.height < MIN_PX || r.width < MIN_PX) out.push(`${screen}: ${Math.round(r.width)}x${Math.round(r.height)}px <${el.tagName.toLowerCase()} class="${el.className}"> "${name(el).slice(0, 30)}"`);
  }
  for (const img of document.querySelectorAll('img')) if (!img.hasAttribute('alt')) out.push(`${screen}: <img> without alt (${img.getAttribute('src')})`);
  const hs = Array.from(document.querySelectorAll('h1,h2,h3,h4,h5')).filter((h) => h.getBoundingClientRect().height > 0).map((h) => +h.tagName[1]);
  for (let i = 1; i < hs.length; i++) if (hs[i] - hs[i - 1] > 1) { out.push(`${screen}: heading jump h${hs[i - 1]} to h${hs[i]}`); break; }
  return out;
}, { screen, MIN_PX });

const findings = [];
try {
  await page.goto(`http://localhost:${PORT}/?season=dohlidays&quiet=1`);
  await page.waitForSelector('.splash', { state: 'detached', timeout: 15000 });
  await page.waitForFunction(() => typeof window.__ss === 'function');
  // A mid-game save so every tab has content: cash for stores, Clout for pulls, a streak, VIP, a market event.
  await page.evaluate(() => {
    const g = window.__ss(); const s = g.getState().s;
    s.tutorialChoice = 'off'; s.seasonSplashSeen = ['dohlidays'];
    s.cash = 5e6; s.clout = 500; s.stats.totalCashEarned = 5e6; s.stats.restocks = 5; s.dailyStreak = 3;
    s.iap.vipUntil = Date.now() + 86400_000; s.event = { kind: 'drop', endsAt: Date.now() + 600_000 };
    g.setState({ s: { ...s } });
  });
  await page.waitForTimeout(400);
  findings.push(...await sweep('header'));
  for (const t of ['hunt', 'stores', 'shelf', 'deals', 'boost', 'shop']) {
    await page.evaluate((t) => window.__ss().getState().requestTab(t), t);
    await page.waitForTimeout(400);
    findings.push(...await sweep(`tab ${t}`));
  }
  // Overlays: weekly report, haul screen, restock run, relocate.
  await page.evaluate(() => window.__ss().getState().openReport()); await page.waitForTimeout(400);
  findings.push(...await sweep('weekly report'));
  await page.evaluate(() => window.__ss().getState().dismissReport());
  await page.evaluate(() => window.__ss().getState().pull(3)); await page.waitForTimeout(400);
  findings.push(...await sweep('haul screen'));
  await page.evaluate(() => window.__ss().getState().dismissPulls());
  await page.evaluate(() => { const g = window.__ss(); const s = g.getState().s; s.restockReadyAt = { ...s.restockReadyAt, dollar: 0 }; s.stores.dollar.units = Math.max(1, s.stores.dollar.units); g.setState({ s: { ...s } }); g.getState().restockStart('dollar'); });
  await page.waitForTimeout(600);
  findings.push(...await sweep('restock run'));
  await page.evaluate(() => { const g = window.__ss().getState(); g.restockSkip?.(); g.restockDismiss?.(); g.restockFinish?.(); });
  await page.waitForTimeout(300);
  await page.evaluate(() => window.__ss().getState().openRelocate()); await page.waitForTimeout(400);
  findings.push(...await sweep('relocate'));
} finally {
  await browser.close();
  killServer();
}
const unique = [...new Set(findings)];
if (unique.length) console.error(unique.join('\n'));
if (errors.length) console.error(errors.join('\n'));
if (unique.length || errors.length) process.exit(1);
console.log('smoke-a11y ok');
