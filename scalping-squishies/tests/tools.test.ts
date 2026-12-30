import { describe, it, expect } from 'vitest';
import { parseListing, listingProblems, playProblems, FIELDS, PLAY_FIELDS, REVIEW_FIELDS } from '../tools/store-metadata.mjs';
import { readFileSync } from 'node:fs';

describe('store listing metadata', () => {
  it('parses the real listing doc into every deliver field within Apple limits', () => {
    const parsed = parseListing(readFileSync(new URL('../docs/store-listing.md', import.meta.url), 'utf8'));
    expect(listingProblems(parsed)).toEqual([]);
    for (const name of Object.keys(FIELDS)) expect(parsed.fields[name].length).toBeGreaterThan(0);
    for (const name of Object.keys(REVIEW_FIELDS)) expect(parsed.fields[name]).toMatch(/No account or login is needed/);
    expect(parsed.urls['Privacy Policy URL']).toMatch(/^https:\/\//);
  });
  it('flags oversize fields, whitespace in keywords and missing urls', () => {
    const md = '# x\n\n## Name (30)\n\n' + 'A'.repeat(31) + '\n\n## Keywords (100)\n\nidle, tycoon\n\n## URLs\n\n| Field | Value |\n| --- | --- |\n| Support URL | http://x |\n';
    const problems = listingProblems(parseListing(md));
    expect(problems).toContain('Name: 31 characters, limit 30');
    expect(problems.some((p) => p.startsWith('Keywords: contains whitespace'))).toBe(true);
    expect(problems).toContain('Support URL: missing or not https');
    expect(problems).toContain('Description: missing');
    expect(problems).toContain('Review notes: missing');
  });
  it('parses the Play listing doc within Play Console limits and flags oversize fields', () => {
    const play = parseListing(readFileSync(new URL('../docs/play-listing.md', import.meta.url), 'utf8'));
    expect(playProblems(play)).toEqual([]);
    for (const name of Object.keys(PLAY_FIELDS)) expect(play.fields[name].length).toBeGreaterThan(0);
    expect(play.fields['Short description'].length).toBeLessThanOrEqual(80);
    const bad = parseListing('# x\n\n## App name (30)\n\nCamp\n\n## Short description (80)\n\n' + 'B'.repeat(81) + '\n');
    expect(playProblems(bad)).toContain('Short description: 81 characters, limit 80');
    expect(playProblems(bad)).toContain('Full description: missing');
  });
});
