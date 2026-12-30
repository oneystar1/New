// Turns docs/store-listing.md into fastlane deliver metadata (fastlane/metadata/en-US/*.txt) and
// docs/play-listing.md into fastlane supply metadata (fastlane/metadata/android/en-US/*.txt), checking
// each store's character limits, so listing text is uploaded instead of pasted field by field.
// Run: npm run store:metadata (add --check to only validate, which is what preflight does).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

/** Section heading (without the limit in parens) -> deliver file name and Apple's limit. */
export const FIELDS = {
  'Name': { file: 'name.txt', limit: 30 },
  'Subtitle': { file: 'subtitle.txt', limit: 30 },
  'Promotional text': { file: 'promotional_text.txt', limit: 170 },
  'Description': { file: 'description.txt', limit: 4000 },
  'Keywords': { file: 'keywords.txt', limit: 100 },
  "What's New": { file: 'release_notes.txt', limit: 4000 },
};
const URL_FIELDS = { 'Support URL': 'support_url.txt', 'Marketing URL': 'marketing_url.txt', 'Privacy Policy URL': 'privacy_url.txt' };
/** App Review information (deliver's review_information folder); contact fields are the user's to add. */
export const REVIEW_FIELDS = { 'Review notes': { file: 'review_information/notes.txt', limit: 4000 } };
/** Play Console fields (fastlane supply layout) and Google's limits. */
export const PLAY_FIELDS = {
  'App name': { file: 'title.txt', limit: 30 },
  'Short description': { file: 'short_description.txt', limit: 80 },
  'Full description': { file: 'full_description.txt', limit: 4000 },
  'Release notes': { file: 'changelogs/default.txt', limit: 500 },
};

/** Parse the listing markdown into { field: text } plus the URLs table. Exported for tests. */
export function parseListing(md) {
  const out = {};
  const lines = md.split('\n');
  let current = null, buf = [];
  const flush = () => { if (current) out[current] = buf.join('\n').trim(); buf = []; };
  for (const line of lines) {
    const h = /^## (.+?)(?: \(.*\))?$/.exec(line);
    if (h) { flush(); current = h[1].trim(); continue; }
    if (line.startsWith('# ')) { flush(); current = null; continue; }
    if (current) buf.push(line);
  }
  flush();
  const urls = {};
  for (const row of (out['URLs'] ?? '').split('\n')) {
    const m = /^\|\s*(.+?)\s*\|\s*(\S+)\s*\|$/.exec(row);
    if (m && m[1] !== 'Field' && !/^-+$/.test(m[1])) urls[m[1]] = m[2];
  }
  return { fields: out, urls };
}

/** Problems with the parsed listing, as strings; empty when it is ready to upload. */
export function listingProblems({ fields, urls }) {
  const problems = [];
  for (const [name, { limit }] of Object.entries({ ...FIELDS, ...REVIEW_FIELDS })) {
    const text = fields[name];
    if (!text) { problems.push(`${name}: missing`); continue; }
    if (text.length > limit) problems.push(`${name}: ${text.length} characters, limit ${limit}`);
  }
  const kw = fields['Keywords'] ?? '';
  if (/\s/.test(kw)) problems.push('Keywords: contains whitespace (Apple counts it; use commas only)');
  for (const name of Object.keys(URL_FIELDS)) if (!/^https:\/\//.test(urls[name] ?? '')) problems.push(`${name}: missing or not https`);
  return problems;
}

/** Problems with the parsed Play listing; empty when ready for `fastlane supply`. */
export function playProblems({ fields }) {
  const problems = [];
  for (const [name, { limit }] of Object.entries(PLAY_FIELDS)) {
    const text = fields[name];
    if (!text) { problems.push(`${name}: missing`); continue; }
    if (text.length > limit) problems.push(`${name}: ${text.length} characters, limit ${limit}`);
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const parsed = parseListing(readFileSync(path.join(root, 'docs/store-listing.md'), 'utf8'));
  const play = parseListing(readFileSync(path.join(root, 'docs/play-listing.md'), 'utf8'));
  const problems = [...listingProblems(parsed).map((p) => `App Store ${p}`), ...playProblems(play).map((p) => `Play ${p}`)];
  for (const p of problems) console.error(`❌ ${p}`);
  if (problems.length) process.exit(1);
  if (!checkOnly) {
    const dir = path.join(root, 'fastlane/metadata/en-US');
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    for (const [name, { file }] of Object.entries(FIELDS)) writeFileSync(path.join(dir, file), parsed.fields[name] + '\n');
    for (const [name, file] of Object.entries(URL_FIELDS)) writeFileSync(path.join(dir, file), parsed.urls[name] + '\n');
    mkdirSync(path.join(root, 'fastlane/metadata/review_information'), { recursive: true });
    for (const [name, { file }] of Object.entries(REVIEW_FIELDS)) writeFileSync(path.join(root, 'fastlane/metadata', file), parsed.fields[name] + '\n');
    writeFileSync(path.join(root, 'fastlane/metadata/copyright.txt'), `${new Date().getFullYear()} Oney Collectibles\n`);
    writeFileSync(path.join(root, 'fastlane/metadata/primary_category.txt'), 'GAMES\n');
    writeFileSync(path.join(root, 'fastlane/metadata/secondary_category.txt'), 'ENTERTAINMENT\n');
    writeFileSync(path.join(root, 'fastlane/metadata/primary_first_sub_category.txt'), 'GAMES_SIMULATION\n');
    writeFileSync(path.join(root, 'fastlane/metadata/primary_second_sub_category.txt'), 'GAMES_CASUAL\n');
    const adir = path.join(root, 'fastlane/metadata/android/en-US');
    mkdirSync(path.join(adir, 'changelogs'), { recursive: true });
    for (const [name, { file }] of Object.entries(PLAY_FIELDS)) writeFileSync(path.join(adir, file), play.fields[name] + '\n');
    console.log(`wrote fastlane/metadata (${Object.keys(FIELDS).length + Object.keys(URL_FIELDS).length} App Store files, ${Object.keys(PLAY_FIELDS).length} Play files)`);
  }
  for (const [name, { limit }] of Object.entries({ ...FIELDS, ...REVIEW_FIELDS })) console.log(`✅ App Store ${name}: ${parsed.fields[name].length}/${limit}`);
  for (const [name, { limit }] of Object.entries(PLAY_FIELDS)) console.log(`✅ Play ${name}: ${play.fields[name].length}/${limit}`);
}
