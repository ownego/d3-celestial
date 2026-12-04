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
