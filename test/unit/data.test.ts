import { describe, it, expect, vi, afterEach } from 'vitest';
import { loadData } from '../../src/data';

const fc = (f: unknown[] = []) => ({ type: 'FeatureCollection', features: f });
const ring = [[0, 0], [10, 0], [10, 10], [0, 0]];
const star = { type: 'Feature', id: 1, properties: { mag: 1 }, geometry: { type: 'Point', coordinates: [1, 2] } };
const body = (u: string) => (u.endsWith('mw.json')
  ? fc([{ type: 'Feature', id: 'ol1', properties: {}, geometry: { type: 'MultiPolygon', coordinates: [[ring]] } }])
  : u.includes('stars') ? fc([star]) : fc());

afterEach(() => { vi.unstubAllGlobals(); });

describe('loadData', () => {
  it('adds a missing trailing slash to dataUrl and shares the cache with the slashed form', async () => {
    const fetchMock = vi.fn(async (u: string) => ({ ok: true, status: 200, json: async () => body(u) }));
    vi.stubGlobal('fetch', fetchMock);
    await loadData('https://slash/d', 'stars.6.json');
    expect(fetchMock.mock.calls.map((c) => c[0]).sort()).toEqual([
      'https://slash/d/constellations.json', 'https://slash/d/constellations.lines.json', 'https://slash/d/mw.json', 'https://slash/d/stars.6.json',
    ]);
    await loadData('https://slash/d/', 'stars.6.json');
    expect(fetchMock).toHaveBeenCalledTimes(4);
  });

  it('fetches each file once per url and builds the milky way background', async () => {
    const fetchMock = vi.fn(async (u: string) => ({ ok: true, status: 200, json: async () => body(u) }));
    vi.stubGlobal('fetch', fetchMock);
    await Promise.all([loadData('https://x/d/', 'stars.6.json'), loadData('https://x/d/', 'stars.6.json')]);
    // 4 files: mw, constellations, constellations.lines, stars (next:src/celestial.js:156-161 also
    // loads starnames and planets, which this module does not draw and data/ does not ship)
    expect(fetchMock).toHaveBeenCalledTimes(4);
    const d = await loadData('https://x/d/', 'stars.6.json');
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(d.failed).toEqual([]);
    expect(d.mwBackground.features.length).toBe(1);
    const bg = d.mwBackground.features[0]!.geometry as { coordinates: number[][][][] };
    expect(bg.coordinates[0]![0]).toEqual(ring.slice().reverse());
  });

  it('resolves with an empty layer for a failed file and retries only that file', async () => {
    let starsDown = true;
    const fetchMock = vi.fn(async (u: string) => {
      if (u.endsWith('mw.json')) throw new TypeError('network');
      if (u.includes('stars') && starsDown) return { ok: false, status: 404, json: async () => ({}) };
      return { ok: true, status: 200, json: async () => body(u) };
    });
    vi.stubGlobal('fetch', fetchMock);
    const d = await loadData('https://y/d/', 'stars.6.json');
    expect(fetchMock).toHaveBeenCalledTimes(4);
    expect(d.failed.sort()).toEqual(['https://y/d/mw.json', 'https://y/d/stars.6.json']);
    expect(d.stars).toEqual([]);
    expect(d.mw.features).toEqual([]);
    expect(d.mwBackground.features).toEqual([]);
    expect(d.constellations).toEqual([]);
    expect(d.lines).toEqual([]);

    starsDown = false;
    const d2 = await loadData('https://y/d/', 'stars.6.json');
    const again = fetchMock.mock.calls.slice(4).map((c) => c[0]).sort();
    expect(again).toEqual(['https://y/d/mw.json', 'https://y/d/stars.6.json']);
    expect(d2.stars).toHaveLength(1);
    expect(d2.failed).toEqual(['https://y/d/mw.json']);
  });

  it('skips mw.json when the milky way is not needed', async () => {
    const fetchMock = vi.fn(async (u: string) => ({ ok: true, status: 200, json: async () => body(u) }));
    vi.stubGlobal('fetch', fetchMock);
    const d = await loadData('https://nomw/d/', 'stars.6.json', { mw: false });
    expect(fetchMock.mock.calls.map((c) => c[0]).sort()).toEqual([
      'https://nomw/d/constellations.json', 'https://nomw/d/constellations.lines.json', 'https://nomw/d/stars.6.json',
    ]);
    expect(d.mw.features).toEqual([]);
    expect(d.mwBackground.features).toEqual([]);
    expect(d.failed).toEqual([]);
    expect(d.stars).toHaveLength(1);
    const withMw = await loadData('https://nomw/d/', 'stars.6.json', { mw: true });
    expect(fetchMock).toHaveBeenCalledTimes(4); // only mw.json is new
    expect(withMw.mwBackground.features).toHaveLength(1);
  });
});
