import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { compare, content, MAX_BAD_SHARE, rawBadPixels } from './compare';
import { mergedConfig, SKIES, STYLES, sdkRatioTransformer } from './styles';

test.describe.configure({ mode: 'serial' });

const SUMMARY = 'test-results/parity/summary.tsv';
const DATA_FILES = ['mw.json', 'constellations.json', 'constellations.lines.json'];

// Guards against a vacuous pass (both sides drawing an empty disc). Floors are about half the
// smallest value measured over the 32 cases on 2026-12-04 (task 6 report, fix round 1).
const MIN_CONTENT_SHARE = 0.005; // measured min 0.98 % (light-black-stars)
const MIN_STAR_PEAKS = 500; // measured min 1092 (all-300, 300x300)
// stars-14 (faint stars, invisible to the blurred metric), unblurred: new stars.14 vs new stars.6 on the
// same sky measured 1231-1272 px; old vs new stars-14 measured at most 1 px (cap well below what the faint stars add).
const MIN_STARS14_VS_DEFAULTS_RAW = 600;
const MAX_STARS14_RAW = 50;

// Images kept across the serial tests (one worker) for the stars-14 and negative-control checks.
const newImages = new Map<string, string>();
const oldImages = new Map<string, string>();

test.beforeAll(() => {
  mkdirSync('test-results/parity', { recursive: true });
  writeFileSync(SUMMARY, 'case\tsize\tbad (blurred)\tbad share\traw bad\tcontent share old/new\tstar peaks old/new\tstars14 vs defaults (new, raw)\n');
});

for (const { name: styleName, style } of STYLES) {
  for (const sky of SKIES) {
    const name = `${styleName}--${sky.name}`;
    test(name, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      const responses: Array<{ file: string; status: number; type: string }> = [];
      page.on('response', (r) => {
        const m = /\/data\/([^/?]+)$/.exec(new URL(r.url()).pathname);
        if (m) responses.push({ file: m[1] as string, status: r.status(), type: r.headers()['content-type'] ?? '' });
      });
      await page.goto('/test/parity/page.html');
      await page.waitForFunction(() => window.parityReady === true);

      const merged = mergedConfig(style, sky);
      // Old side: today's widget pipeline, ratio step included. New side: the module does that step.
      const oldCfg = sdkRatioTransformer(merged, merged.width as number);
      const input = { lat: sky.lat, lng: sky.lng, date: sky.date, tz: sky.tz };
      const oldUrl = await page.evaluate(([c, s]) => window.renderOld(c, s), [oldCfg, input] as const);
      const oldResponses = [...responses];
      const { url: newUrl, failed } = await page.evaluate(([c, s]) => window.renderNew(c, s), [merged, input] as const);
      oldImages.set(name, oldUrl);
      newImages.set(name, newUrl);

      const r = compare(name, oldUrl, newUrl);
      const defaultsNew = newImages.get(`defaults--${sky.name}`);
      const vsDefaults = styleName === 'stars-14' && defaultsNew ? rawBadPixels(defaultsNew, newUrl) : null;
      const bg = (merged.background as { fill: string }).fill;
      const co = content(oldUrl, bg);
      const cn = content(newUrl, bg);
      appendFileSync(SUMMARY, `${name}\t${r.width}x${r.height}\t${r.bad}\t${(r.share * 100).toFixed(4)}%\t${r.rawBad}\t`
        + `${(co.contentShare * 100).toFixed(2)}%/${(cn.contentShare * 100).toFixed(2)}%\t${co.peaks}/${cn.peaks}\t${vsDefaults ?? ''}\n`);

      expect(errors, 'page errors').toEqual([]);
      // Data actually loaded on both sides.
      expect(failed, 'files the new module failed to load').toEqual([]);
      const starsFile = ((merged.stars as { data?: string }).data) ?? 'stars.6.json';
      for (const file of [...DATA_FILES, starsFile]) {
        const hit = oldResponses.find((x) => x.file === file);
        expect(hit, `old build fetched ${file}`).toBeDefined();
        expect(hit?.status, `old build ${file} status`).toBe(200);
        expect(hit?.type, `old build ${file} content type`).toContain('json');
      }
      // Something is drawn on both sides, including stars.
      for (const [side, c] of [['old', co], ['new', cn]] as const) {
        expect(c.contentShare, `${side} content share`).toBeGreaterThan(MIN_CONTENT_SHARE);
        expect(c.peaks, `${side} star peaks`).toBeGreaterThan(MIN_STAR_PEAKS);
      }
      // stars-14 adds faint stars that the blurred metric cannot see: check them unblurred.
      if (styleName === 'stars-14') {
        expect(vsDefaults, 'defaults case ran first').not.toBeNull();
        expect(vsDefaults, 'new stars.14 differs from new stars.6, unblurred').toBeGreaterThan(MIN_STARS14_VS_DEFAULTS_RAW);
        expect(r.rawBad, 'old vs new stars-14, unblurred').toBeLessThanOrEqual(MAX_STARS14_RAW);
      }
      // The pass rule (fixed).
      expect(r.share, `${name}: ${r.bad} bad pixels (${(r.share * 100).toFixed(3)} %), see ${r.diffPaths?.join(', ')}`)
        .toBeLessThanOrEqual(MAX_BAD_SHARE);
    });
  }
}

test('negative control: a different sky fails the metric', () => {
  const oldOslo = oldImages.get('defaults--oslo');
  const newSydney = newImages.get('defaults--sydney');
  expect(oldOslo && newSydney, 'defaults cases ran first').toBeTruthy();
  const r = compare('control-oslo-old-vs-sydney-new', oldOslo as string, newSydney as string, 'test-results/parity/control');
  appendFileSync(SUMMARY, `control: defaults oslo-old vs sydney-new\t${r.width}x${r.height}\t${r.bad}\t${(r.share * 100).toFixed(4)}%\t${r.rawBad}\n`);
  expect(r.pass).toBe(false);
});
