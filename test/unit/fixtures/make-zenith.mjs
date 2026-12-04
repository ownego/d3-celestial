// Generates zenith.json from the OLD d3-celestial code (branch `next`), so the new
// src/astro.ts zenith() is checked against the fork it replaces.
//
//   node test/unit/fixtures/make-zenith.mjs   (from the repo root; needs the `next` branch)
//
// It loads test/parity/old/lib/d3.min.js and next's src/transform.js, src/horizontal.js and
// src/get.js into a vm context, then reproduces location.js go() (lines 167-195):
//   dtc    = new Date(date.valueOf() - (timeZone - localZone) * 60000)
//   zenith = Celestial.getPoint(horizontal.inverse(dtc, [90, 0], geopos), config.transform)
// The process runs with TZ=UTC so the browser zone (localZone) is fixed; the dates are
// wall-clock strings parsed as local time, exactly like dtFormat.parse in the old form.
process.env.TZ = 'UTC';

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = fileURLToPath(new URL('../../../', import.meta.url));
const show = (p) => execFileSync('git', ['show', `next:${p}`], { cwd: root, encoding: 'utf8' });

const ctx = vm.createContext({ console, Math, Date });
ctx.window = ctx;
vm.runInContext(readFileSync(`${root}test/parity/old/lib/d3.min.js`, 'utf8'), ctx);
vm.runInContext('var Celestial = {};', ctx);
for (const f of ['src/transform.js', 'src/horizontal.js', 'src/get.js']) vm.runInContext(show(f), ctx, { filename: f });
vm.runInContext(
  `function oldZenith(date, timeZone, geopos) {
     let localZone = -new Date().getTimezoneOffset();
     let dtc = new Date(date.valueOf() - (timeZone - localZone) * 60000);
     let z = getPoint(horizontal.inverse(dtc, [90, 0], geopos), "equatorial");
     return [z[0], z[1]];
   }`,
  ctx,
);

// geopos is [lat, lon], as in the old code.
const locations = [[0, 0], [60, 10], [-60, -70], [21.3, -157.8], [51.5, 179.9]];
const dates = ['2026-01-09T20:00', '2000-06-21T00:00', '2026-12-31T23:59'];
const tzs = [-720, 0, 330, 840];

// 12 cases: case i takes location i%5, date i%3, tz i%4 (12 distinct combinations).
const cases = [];
for (let i = 0; i < 12; i++) {
  const geopos = locations[i % 5];
  const date = dates[i % 3];
  const tz = tzs[i % 4];
  cases.push({ date, tz, geopos, expected: ctx.oldZenith(new Date(date), tz, geopos) });
}

writeFileSync(new URL('./zenith.json', import.meta.url), JSON.stringify(cases, null, 2) + '\n');
console.log(`wrote ${cases.length} cases`);
