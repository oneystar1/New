// Adds timed captions and a one-second end card to docs/store/app-preview.mp4.
//   npm run preview:video && npm run preview:captions -> docs/store/app-preview-captioned.mp4
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_PATH || '/opt/node-tools/node_modules/playwright');

const root = process.cwd();
const src = path.join(root, 'docs', 'store', 'app-preview.mp4');
if (!existsSync(src)) { console.error('run npm run preview:video first'); process.exit(1); }
const FONT = ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf'].find(existsSync);
if (!FONT) { console.error('no bold TTF font found for drawtext'); process.exit(1); }
// Caption timeline matches tools/app-preview.mjs beats.
const CAPTIONS = [
  { from: 3, to: 7, text: 'Tap. Flip. Repeat.' },
  { from: 7, to: 10, text: 'Buy out the block.' },
  { from: 11, to: 19, text: 'Camp the line at 6am.' },
  { from: 19, to: 23, text: 'Doors open. GRAB.' },
  { from: 23, to: 27, text: 'Hoard the nanas.' },
];
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/:/g, '\\:').replace(/'/g, "\\\\'");
const draw = CAPTIONS.map((c) => `drawtext=fontfile=${FONT}:text='${esc(c.text)}':fontcolor=white:fontsize=64:borderw=4:bordercolor=black@0.7:x=(w-text_w)/2:y=h-260:enable='between(t,${c.from},${c.to})'`).join(',');
// End card: icon and tagline, rendered by Chromium, 1 second.
const icon = readFileSync(path.join(root, 'public', 'icon.svg')).toString('base64');
const endPng = path.join(root, 'docs', 'store', '.endcard.png');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
await page.setContent(`<!doctype html><html><body style="margin:0;width:1080px;height:1920px;background:linear-gradient(180deg,#2a1a5a,#1a1030 50%,#0d0a1e);display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#fff">
<img src="data:image/svg+xml;base64,${icon}" style="width:360px;height:360px;border-radius:80px;box-shadow:0 30px 80px rgba(0,0,0,.6)">
<div style="margin-top:60px;font-size:88px;font-weight:900;letter-spacing:-2px">Scalping Squishies</div>
<div style="margin-top:20px;font-size:40px;color:#ffd8f0;font-weight:700">Camp the line. Flip the dohs. Get banned.</div>
<div style="margin-top:60px;font-size:30px;color:#c9b8f0">Free · plays offline · no account</div></body></html>`);
await page.screenshot({ path: endPng });
await browser.close();
const out = path.join(root, 'docs', 'store', 'app-preview-captioned.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', src, '-loop', '1', '-t', '1.2', '-i', endPng, '-f', 'lavfi', '-t', '1.2', '-i', 'anullsrc=channel_layout=stereo:sample_rate=44100',
  '-filter_complex', `[0:v]${draw},fps=30,format=yuv420p[v0];[1:v]scale=1080:1920,fps=30,format=yuv420p[v1];[v0][0:a][v1][2:a]concat=n=2:v=1:a=1[v][a]`,
  '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'aac', '-movflags', '+faststart', out]);
rmSync(endPng, { force: true });
const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,duration', '-of', 'csv=p=0', out]).toString().trim();
console.log(`wrote docs/store/app-preview-captioned.mp4 (${probe})`);
