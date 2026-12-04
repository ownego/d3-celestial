import { describe, it, expect } from 'vitest';
import { DEFAULTS, mergeConfig } from '../../src/config';
import { createProjection, isVisible } from '../../src/geo';
describe('projection', () => {
  it('centres the canvas and scales like the old fork', () => {
    const cfg = mergeConfig(DEFAULTS, { width: 400, center: [10, 20, 0], background: { width: 2 } });
    const { projection, canvasSize } = createProjection(cfg, 400);
    expect(canvasSize).toEqual([402, 402]);
    const c = projection([10, 20])!;
    expect(c[0]).toBeCloseTo(201, 6);
    expect(c[1]).toBeCloseTo(201, 6);
  });
  it('hides points beyond the horizon', () => {
    const { projection } = createProjection(mergeConfig(DEFAULTS, { center: [0, 0, 0] }), 400);
    expect(isVisible(projection, [10, 10])).toBe(true);
    expect(isVisible(projection, [180, 0])).toBe(false);
  });
});
