import { describe, it, expect, vi } from 'vitest';
import { loadData } from '../../src/data';
describe('loadData', () => {
  it('fetches each file once per url and builds the milky way background', async () => {
    const fc = (f: unknown[] = []) => ({ type: 'FeatureCollection', features: f });
    const fetchMock = vi.fn(async (u: string) => ({ ok: true, json: async () => u.endsWith('mw.json')
      ? fc([{ type: 'Feature', id: 'ol1', properties: {}, geometry: { type: 'MultiPolygon', coordinates: [[[[0, 0], [10, 0], [10, 10], [0, 0]]]] } }])
      : fc() }));
    vi.stubGlobal('fetch', fetchMock);
    await Promise.all([loadData('https://x/d/', 'stars.6.json'), loadData('https://x/d/', 'stars.6.json')]);
    // 4 files: mw, constellations, constellations.lines, stars (next:src/celestial.js:156-161 also
    // loads starnames and planets, which this module does not draw and data/ does not ship)
    expect(fetchMock).toHaveBeenCalledTimes(4);
    const d = await loadData('https://x/d/', 'stars.6.json');
    expect(d.mwBackground.features.length).toBeGreaterThan(0);
  });
});
