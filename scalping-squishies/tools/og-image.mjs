// 1200x630 Open Graph image for the press page: title, tagline and the
// camp screenshot in a phone frame on the night-sky gradient.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');
const root = process.cwd();
const icon = readFileSync(path.join(root, 'public', 'icon.svg')).toString('base64');
const shot = readFileSync(path.join(root, 'public', 'press', '01-camp.png')).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;overflow:hidden;background:linear-gradient(160deg,#06051a 0%,#2e2060 55%,#ff8f6a 140%);font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fff;position:relative">
  ${Array.from({ length: 50 }, (_, i) => `<div style="position:absolute;left:${(i * 173) % 1200}px;top:${(i * 59) % 400}px;width:${2 + (i % 3)}px;height:${2 + (i % 3)}px;border-radius:50%;background:#fff;opacity:${0.3 + (i % 5) * 0.12}"></div>`).join('')}
  <img src="data:image/svg+xml;base64,${icon}" style="position:absolute;left:72px;top:64px;width:96px;height:96px;border-radius:22px;box-shadow:0 16px 40px rgba(0,0,0,.5)">
  <div style="position:absolute;left:190px;top:78px;font-size:22px;font-weight:800;letter-spacing:3px;color:#c9b8f0">SCALPING SQUISHIES</div>
  <div style="position:absolute;left:72px;top:200px;width:640px;font-size:66px;font-weight:900;letter-spacing:-2px;line-height:1.02;text-shadow:0 6px 24px rgba(0,0,0,.5)">You are a fidget-toy scalper.<br><span style="color:#ff9ad6">Not proud of it.</span></div>
  <div style="position:absolute;left:74px;top:420px;width:620px;font-size:26px;color:#ffd8f0;font-weight:700;line-height:1.3">Camp the 6am line. Flip the dohs. Relocate when the community finds you.</div>
  <div style="position:absolute;left:74px;top:520px;font-size:20px;color:#c9b8f0">Free idle tycoon · web, iOS and Android · offline play</div>
  <div style="position:absolute;right:80px;top:70px;width:300px;height:620px;border-radius:40px;border:8px solid #2f2350;background:#000;overflow:hidden;box-shadow:0 30px 60px rgba(0,0,0,.6);transform:rotate(-4deg)"><img src="data:image/png;base64,${shot}" style="width:100%;display:block"></div>
</body></html>`);
await page.screenshot({ path: path.join(root, 'public', 'press', 'og.png') });
await browser.close();
console.log('wrote public/press/og.png');
