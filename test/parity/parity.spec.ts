import { appendFileSync, mkdirSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { compare, MAX_BAD_SHARE } from './compare';
import { mergedConfig, SKIES, STYLES, sdkRatioTransformer } from './styles';

test.describe.configure({ mode: 'serial' });

const SUMMARY = 'test-results/parity/summary.tsv';

for (const { name: styleName, style } of STYLES) {
  for (const sky of SKIES) {
    const name = `${styleName}--${sky.name}`;
    test(name, async ({ page }) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto('/test/parity/page.html');
      await page.waitForFunction(() => window.parityReady === true);

      const merged = mergedConfig(style, sky);
      // Old side: today's widget pipeline, ratio step included. New side: the module does that step.
      const oldCfg = sdkRatioTransformer(merged, merged.width as number);
      const input = { lat: sky.lat, lng: sky.lng, date: sky.date, tz: sky.tz };
      const oldUrl = await page.evaluate(([c, s]) => window.renderOld(c, s), [oldCfg, input] as const);
      const newUrl = await page.evaluate(([c, s]) => window.renderNew(c, s), [merged, input] as const);

      const r = compare(name, oldUrl, newUrl);
      mkdirSync('test-results/parity', { recursive: true });
      appendFileSync(SUMMARY, `${name}\t${r.width}x${r.height}\t${r.bad}\t${(r.share * 100).toFixed(4)}%\n`);
      expect(errors, 'page errors').toEqual([]);
      expect(r.share, `${name}: ${r.bad} bad pixels (${(r.share * 100).toFixed(3)} %), see ${r.diffPaths?.join(', ')}`)
        .toBeLessThanOrEqual(MAX_BAD_SHARE);
    });
  }
}
