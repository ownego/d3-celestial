import { describe, it, expect } from 'vitest';
import { DEFAULTS, mergeConfig } from '../../src/config';
import { createProjection, isVisible, outlinePolygon } from '../../src/geo';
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
  it('builds the outline as the old 60-gon on the horizon, whatever the rotation', () => {
    const cfg = mergeConfig(DEFAULTS, { width: 500, center: [0, 0, 0], background: { width: 0.25 } });
    const { projection } = createProjection(cfg, 500);
    projection.rotate([-150, -40, 0]);
    const pts = outlinePolygon(projection);
    expect(projection.rotate()).toEqual([-150, -40, 0]); // rotation restored
    expect(pts).toHaveLength(60);
    const [cx, cy] = projection.translate();
    pts.forEach(([x, y], k) => {
      // d3 v3 drew this edge at radius 243.685 px for width 500 (parity probe)
      expect(Math.hypot(x - cx, y - cy)).toBeCloseTo(243.685, 2);
      expect(((Math.atan2(y - cy, x - cx) * 180) / Math.PI + 360) % 360).toBeCloseTo(k * 6, 9);
    });
  });
});
