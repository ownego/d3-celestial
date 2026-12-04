import { describe, it, expect } from 'vitest';
import { draw } from '../../src/draw';
import { DEFAULTS, mergeConfig } from '../../src/config';
function recorder() {
  const log: string[] = [];
  const ctx = new Proxy({} as any, {
    get: (t, k) => (k in t ? t[k] : (...a: unknown[]) => { log.push(String(k)); }),
    set: (t, k, v) => { t[k] = v; log.push(`${String(k)}=`); return true; },
  });
  return { ctx, log };
}
const star = (id: number, lon: number, lat: number, mag: number, bv = '0.5') => ({ type: 'Feature', id, properties: { mag, bv }, geometry: { type: 'Point', coordinates: [lon, lat] } });
const data = {
  stars: [star(1, 0, 0, 1), star(2, 1, 1, 9), star(3, 180, 0, 1)],
  constellations: [{ type: 'Feature', id: 'Ori', properties: { name: 'Orion', desig: 'Ori', rank: 1, de: 'Orion' }, geometry: { type: 'Point', coordinates: [2, 2] } }],
  lines: [{ type: 'Feature', id: 'Ori', properties: { rank: 1 }, geometry: { type: 'MultiLineString', coordinates: [[[0, 0], [3, 3]]] } }],
  mw: { type: 'FeatureCollection', features: [] }, mwBackground: { type: 'FeatureCollection', features: [] },
} as any;
describe('draw', () => {
  it('draws layers in the old order and skips hidden/faint stars', () => {
    const { ctx, log } = recorder();
    const cfg = mergeConfig(DEFAULTS, { width: 400, stars: { limit: 6 }, constellations: { names: true, lines: true } });
    draw(ctx, { cfg, data, center: [0, 0, 0], width: 400, pixelRatio: 1 });
    const arcs = log.filter((l) => l === 'arc').length;
    expect(arcs).toBe(1);                        // star 2 too faint, star 3 behind the horizon
    expect(log.indexOf('fillText')).toBeLessThan(log.lastIndexOf('arc'));   // names before stars
    expect(log[0]).toBe('setTransform');
  });
});
