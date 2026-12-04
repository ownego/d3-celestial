import { describe, it, expect } from 'vitest';
import { DEFAULTS, mergeConfig, ratioTransform } from '../../src/config';

describe('mergeConfig', () => {
  it('replaces arrays and deep-merges objects', () => {
    const c = mergeConfig(DEFAULTS, { stars: { size: 9 }, constellations: { nameStyle: { font: ['20px A'] } } });
    expect(c.stars.size).toBe(9);
    expect(c.stars.limit).toBe(DEFAULTS.stars.limit);
    // arrayfy (next:src/config.js:273) expands a 1-element array to 3 entries
    expect(c.constellations.nameStyle.font).toEqual(['20px A', '20px A', '20px A']);
  });
  it('ignores unknown keys and planets/dsos options', () => {
    const c = mergeConfig(DEFAULTS, { planets: { show: true }, foo: 1 } as never);
    expect(c).not.toHaveProperty('planets');
    expect(c).not.toHaveProperty('foo');
  });
  it('turns a single line style into per-rank arrays like settings.set', () => {
    const c = mergeConfig(DEFAULTS, { constellations: { lineStyle: { stroke: '#fff', width: 2, opacity: 0.5 } } });
    expect(c.constellations.lineStyle.stroke).toEqual(['#fff', '#fff', '#fff']);
  });
  it('fills missing tuple elements from the defaults', () => {
    const c = mergeConfig(DEFAULTS, { center: [10, 20] as never });
    expect(c.center).toEqual([10, 20, 0]);
  });
  it('does not mutate DEFAULTS', () => {
    mergeConfig(DEFAULTS, { stars: { size: 1 } });
    expect(DEFAULTS.stars.size).toBe(7);
  });
});

describe('ratioTransform', () => {
  it('scales sizes and the first px of fonts by width/1000, keeps skipped keys', () => {
    const c = ratioTransform(mergeConfig(DEFAULTS, { stars: { size: 7, limit: 6, exponent: -0.28 },
      lines: { graticule: { width: 0.6, lat: { font: '10px Helvetica, Arial' } } } }), 400);
    expect(c.stars.size).toBe(2.8);
    expect(c.stars.limit).toBe(6);
    expect(c.stars.exponent).toBe(-0.28);
    expect(c.lines.graticule.width).toBe(0.24);
    expect(c.lines.graticule.lat.font).toBe('4px Helvetica, Arial');
    expect(c.width).toBe(400);
  });
});
