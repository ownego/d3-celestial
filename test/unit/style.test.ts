import { describe, it, expect } from 'vitest';
import { bvcolor, setAlpha, setStyleA } from '../../src/style';
import { starColor } from '../../src/draw';
import { DEFAULTS, mergeConfig } from '../../src/config';

const ctx = (init: Record<string, unknown> = {}) => ({ globalAlpha: 0.5, setLineDash() {}, beginPath() {}, ...init }) as any;

describe('bvcolor / starColor', () => {
  it('hits both table ends and a mid value (d3 v3 quantize, domain [3.347, -0.335])', () => {
    expect(bvcolor(3.347)).toBe('#ff4700');
    expect(bvcolor(10)).toBe('#ff4700');   // clamped
    expect(bvcolor(-0.335)).toBe('#9bbcff');
    expect(bvcolor(-5)).toBe('#9bbcff');   // clamped
    // n=101: floor(101 / -3.682 * (0.5 - 3.347)) = floor(78.09) = 78
    expect(bvcolor(0.5)).toBe('#fef9ff');
  });
  it('starColor uses the scale, the flat fill for NaN or colors off', () => {
    const cfg = mergeConfig(DEFAULTS, {});
    expect(starColor('0.5', cfg)).toBe('#fef9ff');
    expect(starColor('x', cfg)).toBe(cfg.stars.style.fill);
    expect(starColor(0.5, { ...cfg, stars: { ...cfg.stars, colors: false } })).toBe(cfg.stars.style.fill);
  });
});
describe('setStyleA / setAlpha', () => {
  it('picks the entry for a string rank and gives alpha 1 for a non-array opacity', () => {
    const c = ctx();
    setStyleA(c, '2', { fill: ['a', 'b', 'c'], stroke: ['#111', '#222', '#333'], opacity: [0.1, 0.2, 0.3] });
    expect(c.fillStyle).toBe('b');
    expect(c.strokeStyle).toBe('#222');
    expect(c.globalAlpha).toBe(0.2);
    setStyleA(c, 1, { fill: ['a'], opacity: 0.4 });
    expect(c.globalAlpha).toBe(1);
  });
  it('setAlpha ignores undefined, maps null to 1 (old behaviour) and coerces "0.15"', () => {
    const c = ctx();
    setAlpha(c, undefined);
    expect(c.globalAlpha).toBe(0.5);
    setAlpha(c, '0.15');
    expect(c.globalAlpha).toBe(0.15);
    setAlpha(c, null);
    expect(c.globalAlpha).toBe(1);
  });
});
