// Composes smoke-test captures into 1280x720 "wide" screenshots for the web manifest, so desktop
// Chrome and Edge show a proper install dialog. Input: docs/screenshots/*.png (from npm run smoke).
// Output: public/press/wide-0N.png. Run: npm run shots:wide
import { createRequire } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const root = process.cwd();
const IN = path.join(root, 'docs', 'screenshots');
const OUT = path.join(root, 'public', 'press');
export const WIDE_SHOTS = [
  { src: '03b-camp.png', out: 'wide-01.png', title: 'Camp the line at 6am', sub: 'Hold your spot through coffee runs, rain and a mall cop. Doors open at seven.' },
  { src: '07-shelf.png', out: 'wide-02.png', title: 'Collect 87 parodies', sub: 'Mystery pulls with the odds up front. Sets pay profit forever.' },
  { src: '06-deals.png', out: 'wide-03.png', title: 'Sell to Karens (or don\'t)', sub: 'Lowballers, ghosts, scammers. Price fair or get Called Out.' },
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
for (const s of WIDE_SHOTS) {
  const file = path.join(IN, s.src);
  if (!existsSync(file)) { console.warn('missing', s.src, '(run npm run smoke first)'); continue; }
  const b64 = readFileSync(file).toString('base64');
  await page.setContent(`<!doctype html><html><body style="margin:0;width:1280px;height:720px;overflow:hidden;background:linear-gradient(120deg,#2a1a5a,#1a1030 55%,#0d0a1e);font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fff;position:relative">
    ${Array.from({ length: 30 }, (_, i) => `<div style="position:absolute;left:${(i * 173) % 1280}px;top:${(i * 61) % 400}px;width:${2 + (i % 3)}px;height:${2 + (i % 3)}px;border-radius:50%;background:#fff;opacity:${0.3 + (i % 5) * 0.12}"></div>`).join('')}
    <div style="position:absolute;left:72px;top:0;bottom:0;width:560px;display:flex;flex-direction:column;justify-content:center">
      <div style="font-size:18px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;color:#ff7ac8">Camp the Line</div>
      <div style="font-size:54px;font-weight:900;line-height:1.05;margin-top:14px;text-shadow:0 4px 18px rgba(0,0,0,0.4)">${s.title}</div>
      <div style="font-size:24px;line-height:1.35;margin-top:18px;color:#d9d0f5">${s.sub}</div>
      <div style="margin-top:28px;font-size:16px;color:#b3a6d9">Idle flip tycoon · free in the browser · no account</div>
    </div>
    <div style="position:absolute;right:96px;top:48px;width:312px;height:648px;border-radius:38px;background:#0b0818;box-shadow:0 30px 60px rgba(0,0,0,0.55),0 0 0 10px #15112a,0 0 0 12px #3b2f66;overflow:hidden">
      <img src="data:image/png;base64,${b64}" style="width:100%;height:100%;object-fit:cover;object-position:top;display:block">
    </div>
  </body></html>`);
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, s.out) });
  console.log('wrote', path.relative(root, path.join(OUT, s.out)));
}
await browser.close();
