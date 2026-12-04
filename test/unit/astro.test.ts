import { describe, it, expect } from 'vitest';
import cases from './fixtures/zenith.json';
import { zenith } from '../../src/astro';
describe('zenith', () => {
  it.each(cases as any[])('$date tz=$tz at $geopos', ({ date, tz, geopos, expected }) => {
    const z = zenith(new Date(date), tz, geopos);
    expect(z[0]).toBeCloseTo(expected[0], 6);
    expect(z[1]).toBeCloseTo(expected[1], 6);
  });
});

// Ruling (fix round 1): the zenith is the instant "wall clock - tz", whatever the browser zone is.
// This matches the server renderer that prints the design. The old fork computed
// `date - (timeZone - localZone)` with localZone taken at page load (next:src/location.js:10, :187),
// so its preview is off by one sidereal hour (15° of RA) when the browser's DST state at page load
// differs from its DST state at the chosen date. That divergence is intended.
// Run under TZ=UTC and TZ=America/New_York.
describe('zenith does not depend on the browser zone', () => {
  // Independent copy of next:src/horizontal.js getMST (Meeus mean sidereal time, degrees).
  function mst(dt: Date, lng: number): number {
    let yr = dt.getUTCFullYear(); let mo = dt.getUTCMonth() + 1;
    if (mo <= 2) { yr -= 1; mo += 12; }
    const a = Math.floor(yr / 100);
    const jd = 2 - a + Math.floor(a / 4) + Math.floor(365.25 * yr) + Math.floor(30.6001 * (mo + 1)) - 730550.5
      + dt.getUTCDate() + (dt.getUTCHours() + dt.getUTCMinutes() / 60 + dt.getUTCSeconds() / 3600) / 24;
    const jt = jd / 36525;
    return (((280.46061837 + 360.98564736629 * jd + 0.000387933 * jt * jt - (jt * jt * jt) / 38710000 + lng) % 360) + 360) % 360;
  }
  it('2026-07-04 21:00 at UTC-4 in New York is the instant 2026-07-05T01:00Z', () => {
    const instant = new Date(Date.UTC(2026, 6, 4, 21, 0) + 240 * 60000);
    expect(instant.toISOString()).toBe('2026-07-05T01:00:00.000Z');
    const z = zenith(new Date(2026, 6, 4, 21, 0), -240, [40.7, -74]);
    expect(z[0]).toBeCloseTo(mst(instant, -74), 6);
    expect(z[1]).toBeCloseTo(40.7, 6);
    // same instant written as a UTC wall clock with tz 0
    const z0 = zenith(new Date(2026, 6, 5, 1, 0), 0, [40.7, -74]);
    expect(z0[0]).toBeCloseTo(z[0], 9);
  });
});

import { cleanGeopos } from '../../src/astro';
describe('cleanGeopos and the poles', () => {
  it('clamps latitude and rejects non-finite values', () => {
    expect(cleanGeopos(90, 10)).toEqual([89.9999, 10]);
    expect(cleanGeopos(-95, 10)).toEqual([-89.9999, 10]);
    expect(cleanGeopos(NaN, 1)).toBeNull();
    expect(cleanGeopos(1, Infinity)).toBeNull();
    expect(cleanGeopos('1', 1)).toBeNull();
  });
  it('zenith at the pole is finite', () => {
    const [ra, dec] = zenith(new Date(2026, 0, 9, 20), 0, [90, 0]);
    expect(Number.isFinite(ra)).toBe(true);
    expect(Number.isFinite(dec)).toBe(true);
  });
});
