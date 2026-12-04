import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createStarMap } from '../../src/index';
const origToBlob = HTMLCanvasElement.prototype.toBlob;
afterEach(() => { HTMLCanvasElement.prototype.toBlob = origToBlob; });
beforeEach(() => {
  const fc = { type: 'FeatureCollection', features: [] };
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => fc })));
  HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: () => () => {}, set: () => true })) as any;
  HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,x';
});
describe('createStarMap', () => {
  it('draws after ready, redraws on changes, keeps instances apart, never touches the document', async () => {
    const before = document.body.innerHTML;
    const a = createStarMap({ width: 400 }, { dataUrl: '/d/', pixelRatio: 1 });
    const b = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1 });
    const drawsA = vi.fn(); const drawsB = vi.fn();
    a.onDraw(drawsA); b.onDraw(drawsB);
    a.setDate(new Date('2026-01-09T20:00'), 0);          // before ready: queued
    await Promise.all([a.ready, b.ready]);
    expect(drawsA).toHaveBeenCalledTimes(1);
    expect(await a.setLocation(10, 20, 420)).toBe(420);
    expect(a.timezone).toBe(420);
    expect(drawsA).toHaveBeenCalledTimes(2);
    expect(drawsB).toHaveBeenCalledTimes(1);
    expect(drawsA.mock.calls[0]![0].toDataURL()).toMatch(/^data:image\/png/);
    expect(document.body.innerHTML).toBe(before);
    a.destroy(); a.setDate(new Date());
    expect(drawsA).toHaveBeenCalledTimes(2);
  });
});

// --- race and lifecycle tests: deferred fetch with manual resolve ---
function deferredFetch() {
  const fc = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: null }] };
  const tz: Array<(offsetSeconds: number) => void> = [];
  const data: string[] = [];
  vi.stubGlobal('fetch', vi.fn((url: string) => {
    if (String(url).includes('timezonedb')) {
      return new Promise((res) => { tz.push((s) => res({ ok: true, json: async () => ({ status: 'OK', gmtOffset: s }) })); });
    }
    data.push(String(url));
    return Promise.resolve({ ok: true, json: async () => fc });
  }));
  return { tz, data };
}
const opts = { dataUrl: '/d/', timezoneKey: 'k', pixelRatio: 1 };
const flush = () => new Promise((r) => setTimeout(r, 0));

describe('createStarMap races', () => {
  it('newest setLocation wins whichever lookup resolves first', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    await m.ready;
    const pa = m.setLocation(1, 1); const pb = m.setLocation(2, 2);
    f.tz[1]!(7200); expect(await pb).toBe(120); expect(m.timezone).toBe(120);
    f.tz[0]!(3600); expect(await pa).toBe(120); expect(m.timezone).toBe(120);
  });
  it('newest wins when the older lookup resolves last, and the other order', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    await m.ready;
    const pa = m.setLocation(1, 1); const pb = m.setLocation(2, 2);
    f.tz[0]!(3600); await pa; f.tz[1]!(7200); await pb;
    expect(m.timezone).toBe(120);
  });
  it('an explicit setDate zone is not overwritten by an older pending lookup', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    await m.ready;
    const p = m.setLocation(1, 1);
    m.setDate(new Date(), 600);
    f.tz[0]!(3600);
    expect(await p).toBe(600);
    expect(m.timezone).toBe(600);
  });
  it('same before ready', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    const p = m.setLocation(1, 1);
    m.setDate(new Date(), 600);
    await flush(); f.tz[0]!(3600); await p; await m.ready;
    expect(m.timezone).toBe(600);
  });
  it('setConfig accumulates without compounding the ratio', async () => {
    deferredFetch();
    const m = createStarMap({ width: 500 }, opts);
    const frames: HTMLCanvasElement[] = [];
    m.onDraw((f) => frames.push(f.canvas));
    await m.ready;
    m.setConfig({ width: 250 });
    m.setConfig({ background: { width: 2 } });
    // canvas width = width + background.width (ratio 250/1000 * 2 = 0.5 -> 250.5 rounded)
    expect(frames.at(-1)!.width).toBe(Math.round(250 + 0.5));
    m.setConfig({ background: { width: 2 } });
    expect(frames.at(-1)!.width).toBe(Math.round(250 + 0.5));
  });
  it('a stars.data change reloads and the final draw uses the new file', async () => {
    const star = (id: number) => ({ type: 'Feature', id, properties: { mag: 1, bv: '0.5' }, geometry: { type: 'Point', coordinates: [id, id] } });
    const files: Record<string, unknown> = {
      'stars.6.json': { type: 'FeatureCollection', features: [star(1)] },
      'stars.14.json': { type: 'FeatureCollection', features: [star(1), star(2)] },
    };
    vi.stubGlobal('fetch', vi.fn(async (url: string) => ({ ok: true, json: async () => files[String(url).split('/').pop()!] ?? { type: 'FeatureCollection', features: [] } })));
    let arcs = 0;
    HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: (_t, k) => () => { if (k === 'arc') arcs++; }, set: () => true })) as any;
    const m = createStarMap({ width: 200 }, { ...opts, dataUrl: '/stars/' }); // own url: data.ts caches per url
    const counts: number[] = [];
    m.onDraw(() => { counts.push(arcs); arcs = 0; });
    await m.ready;
    m.setConfig({ stars: { data: 'stars.14.json' } });
    await flush();
    expect(counts).toEqual([1, 1, 2]);
  });
  it('setConfig geopos supersedes a pending lookup', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    await m.ready;
    const p = m.setLocation(1, 1);
    m.setConfig({ geopos: [50, 100] });
    const before = m.timezone;
    f.tz[0]!(3600);
    expect(await p).toBe(before);
    expect(m.timezone).toBe(before);
  });
  it('setConfig geopos before ready supersedes a pending lookup', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    const p = m.setLocation(1, 1);
    m.setConfig({ geopos: [50, 100] });
    const before = m.timezone;
    f.tz[0]!(3600);
    expect(await p).toBe(before);
    await m.ready;
    expect(m.timezone).toBe(before);
  });
  it('a failed stars.data reload is retried by the next setConfig with the same file', async () => {
    let fail = false;
    const fc = { type: 'FeatureCollection', features: [] };
    const f = vi.fn(async (url: string) => {
      if (fail && String(url).endsWith('stars.14.json')) throw new Error('net');
      return { ok: true, json: async () => fc };
    });
    vi.stubGlobal('fetch', f);
    const m = createStarMap({ width: 200 }, { ...opts, dataUrl: '/retry/' }); // own url: data.ts caches per url
    await m.ready;
    fail = true;
    m.setConfig({ stars: { data: 'stars.14.json' } });
    await flush();
    const calls = () => f.mock.calls.filter((c) => String(c[0]).endsWith('stars.14.json')).length;
    expect(calls()).toBe(1);
    fail = false;
    m.setConfig({ stars: { data: 'stars.14.json' } });
    await flush();
    expect(calls()).toBe(2);
  });
  it('destroy during a pending load or lookup draws nothing and rejects nothing', async () => {
    const f = deferredFetch();
    const unhandled = vi.fn();
    (globalThis as any).process.on('unhandledRejection', unhandled);
    const m1 = createStarMap({ width: 200 }, opts);
    const d1 = vi.fn(); m1.onDraw(d1); m1.destroy();
    await m1.ready;
    const m2 = createStarMap({ width: 200 }, opts);
    await m2.ready;
    const d2 = vi.fn(); m2.onDraw(d2);
    const p = m2.setLocation(1, 1);
    m2.destroy(); f.tz[0]!(3600);
    expect(typeof (await p)).toBe('number');
    await flush();
    (globalThis as any).process.off('unhandledRejection', unhandled);
    expect(d1).not.toHaveBeenCalled(); expect(d2).not.toHaveBeenCalled(); expect(unhandled).not.toHaveBeenCalled();
  });
  it('toBlob rejects when the canvas returns null; setConfig geopos is honoured', async () => {
    deferredFetch();
    HTMLCanvasElement.prototype.toBlob = ((cb: (b: Blob | null) => void) => cb(null)) as any;
    const m = createStarMap({ width: 200 }, opts);
    const drawn = vi.fn(); m.onDraw(drawn);
    await m.ready;
    await expect(drawn.mock.calls[0]![0].toBlob()).rejects.toThrow('toBlob returned null');
    m.setConfig({ geopos: [10, 20] });
    expect(drawn).toHaveBeenCalledTimes(2);
  });
});
