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
    const cv = drawsA.mock.calls[0]![0].canvas as HTMLCanvasElement;
    expect(cv.width).toBeGreaterThan(0);
    a.destroy(); a.setDate(new Date());
    expect(drawsA).toHaveBeenCalledTimes(2);
    expect(cv.width).toBe(0); expect(cv.height).toBe(0);
    a.destroy(); // idempotent
    expect(cv.width).toBe(0);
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
    vi.useFakeTimers({ toFake: ['Date'] });
    fail = true;
    m.setConfig({ stars: { data: 'stars.14.json' } });
    await flush();
    const calls = () => f.mock.calls.filter((c) => String(c[0]).endsWith('stars.14.json')).length;
    expect(calls()).toBe(1);
    fail = false;
    m.setConfig({ stars: { data: 'stars.14.json' } });
    await flush();
    expect(calls()).toBe(1); // inside the 30 s retry window
    vi.setSystemTime(Date.now() + 31_000);
    m.setConfig({ stars: { data: 'stars.14.json' } });
    await flush();
    expect(calls()).toBe(2);
    expect(m.failed).toEqual([]);
    vi.useRealTimers();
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
  it('does not draw twice per setConfig while a file keeps failing, and retries at most every 30 s', async () => {
    const fc = { type: 'FeatureCollection', features: [] };
    const f = vi.fn(async (url: string) => {
      if (String(url).endsWith('mw.json')) throw new Error('net');
      return { ok: true, json: async () => fc };
    });
    vi.stubGlobal('fetch', f);
    const m = createStarMap({ width: 200 }, { ...opts, dataUrl: '/failing' });
    await m.ready;
    expect(m.failed).toEqual(['/failing/mw.json']);
    vi.useFakeTimers({ toFake: ['Date'] });
    const draws = vi.fn(); m.onDraw(draws);
    const mw = () => f.mock.calls.filter((c) => String(c[0]).endsWith('mw.json')).length;
    const before = mw();
    m.setConfig({ stars: { limit: 3 } });
    m.setConfig({ stars: { limit: 4 } });
    await flush();
    expect(draws).toHaveBeenCalledTimes(2); // one per call
    expect(mw()).toBe(before);
    vi.setSystemTime(Date.now() + 31_000);
    m.setConfig({ stars: { limit: 5 } });
    await flush();
    expect(mw()).toBe(before + 1);
    expect(draws).toHaveBeenCalledTimes(3); // retry still failing: no second draw
    vi.useRealTimers();
  });
  it('a throwing onDraw listener does not break the map, other listeners or ready', async () => {
    deferredFetch();
    const thrown: unknown[] = [];
    const h = (e: unknown) => { thrown.push(e); };
    (globalThis as any).process.on('uncaughtException', h);
    const m = createStarMap({ width: 200 }, opts);
    const ok = vi.fn();
    m.onDraw(() => { throw new Error('boom'); });
    m.onDraw(ok);
    await m.ready;
    m.setConfig({ stars: { limit: 3 } });
    m.setDate(new Date());
    await flush();
    (globalThis as any).process.off('uncaughtException', h);
    expect(ok).toHaveBeenCalledTimes(3);
    expect(thrown.length).toBe(3);
  });
  it('setLocation after destroy returns the current timezone without a lookup', async () => {
    const f = deferredFetch();
    const m = createStarMap({ width: 200 }, opts);
    await m.ready;
    m.destroy();
    const calls = (globalThis.fetch as any).mock.calls.length;
    expect(await m.setLocation(1, 1)).toBe(m.timezone);
    expect((globalThis.fetch as any).mock.calls.length).toBe(calls);
    expect(f.tz.length).toBe(0);
  });
  it('keeps the backing store under 16 Mpx by lowering the pixel ratio', async () => {
    deferredFetch();
    const m = createStarMap({ width: 1400 }, { ...opts, pixelRatio: 3 });
    const frames: HTMLCanvasElement[] = [];
    m.onDraw((fr) => frames.push(fr.canvas));
    await m.ready;
    m.setConfig({ width: 1400 });
    const c = frames.at(-1)!;
    expect(c.width * c.height).toBeLessThanOrEqual(16_000_000);
    expect(c.width).toBeGreaterThan(1400); // still above ratio 1
    const small = createStarMap({ width: 300 }, { ...opts, pixelRatio: 2 });
    let sc: HTMLCanvasElement | null = null;
    small.onDraw((fr) => { sc = fr.canvas; });
    await small.ready; small.setConfig({ width: 300 });
    expect(sc!.width).toBeGreaterThanOrEqual(600);
  });
  it('ignores a non-finite setLocation and still draws', async () => {
    deferredFetch();
    const m = createStarMap({ width: 200, geopos: [10, 20] }, opts);
    const d = vi.fn(); m.onDraw(d);
    await m.ready;
    expect(await m.setLocation(NaN, 5, 60)).toBe(60);
    expect(d).toHaveBeenCalledTimes(2);
  });
});

describe('zone-aware timezone', () => {
  const zoneFetch = (body: object) => {
    const fc = { type: 'FeatureCollection', features: [] };
    const f = vi.fn(async (url: string) => ({ ok: true, json: async () => (String(url).includes('timezonedb') ? body : fc) }));
    vi.stubGlobal('fetch', f);
    return () => f.mock.calls.filter((c) => String(c[0]).includes('timezonedb')).length;
  };
  it('recomputes the offset per date from the zone name, without more requests', async () => {
    const tzCalls = zoneFetch({ status: 'OK', gmtOffset: -18000, zoneName: 'America/New_York' });
    const m = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1, timezoneKey: 'k' });
    await m.ready;
    m.setDate(new Date(2026, 0, 9, 20, 0));
    expect(await m.setLocation(40.7, -74)).toBe(-300);
    expect(m.timezone).toBe(-300);
    expect(m.zoneName).toBe('America/New_York');
    expect(tzCalls()).toBe(1);
    m.setDate(new Date(2026, 6, 4, 21, 0));
    expect(m.timezone).toBe(-240);
    expect(tzCalls()).toBe(1);
    m.setDate(new Date(2026, 6, 4, 21, 0), 60);
    expect(m.timezone).toBe(60);
    expect(m.zoneName).toBeNull();
    m.setDate(new Date(2026, 0, 9, 20, 0));
    expect(m.timezone).toBe(60);
    m.destroy();
  });
  it('the setLocation promise equals timezone after a setDate made before ready', async () => {
    const fc = { type: 'FeatureCollection', features: [] };
    let release!: () => void;
    const gate = new Promise<void>((r) => { release = r; });
    vi.stubGlobal('fetch', vi.fn(async (url: string) => {
      if (String(url).includes('timezonedb')) return { ok: true, json: async () => ({ status: 'OK', gmtOffset: -18000, zoneName: 'America/New_York' }) };
      await gate;
      return { ok: true, json: async () => fc };
    }));
    const m = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1, timezoneKey: 'k' });
    m.setDate(new Date(2026, 0, 9, 20, 0));
    const p = m.setLocation(40.7, -74);
    m.setDate(new Date(2026, 6, 4, 21, 0));
    release();
    const v = await p;
    await m.ready;
    expect(v).toBe(-240);
    expect(m.timezone).toBe(-240);
    m.destroy();
  });
  it('sea fallback has no zone name and keeps longitude/15 across dates', async () => {
    zoneFetch({ status: 'FAILED' });
    const m = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1, timezoneKey: 'k' });
    await m.ready;
    expect(await m.setLocation(0, -74)).toBe(-300);
    expect(m.zoneName).toBeNull();
    m.setDate(new Date(2026, 6, 4, 21, 0));
    expect(m.timezone).toBe(-300);
    m.destroy();
  });
  it('an explicit tz in setLocation clears the zone name', async () => {
    zoneFetch({ status: 'OK', gmtOffset: -18000, zoneName: 'America/New_York' });
    const m = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1, timezoneKey: 'k' });
    await m.ready;
    await m.setLocation(40.7, -74);
    await m.setLocation(10, 20, 420);
    expect(m.zoneName).toBeNull();
    m.setDate(new Date(2026, 6, 4, 21, 0));
    expect(m.timezone).toBe(420);
    m.destroy();
  });
});

describe('calls made while a queued star-file change loads', () => {
  it('a setLocation landing during the second load is not lost', async () => {
    const fc = { type: 'FeatureCollection', features: [] };
    const nyBody = { status: 'OK', gmtOffset: -18000, zoneName: 'America/New_York' };
    let release2!: () => void; const gate2 = new Promise<void>((r) => { release2 = r; });
    let tzRelease!: () => void; const tzGate = new Promise<void>((r) => { tzRelease = r; });
    vi.stubGlobal('fetch', vi.fn(async (u: string) => {
      if (String(u).includes('timezonedb')) { await tzGate; return { ok: true, json: async () => nyBody }; }
      if (String(u).includes('stars.14')) await gate2;
      return { ok: true, json: async () => fc };
    }));
    const m = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1, timezoneKey: 'k' });
    m.setDate(new Date(2026, 6, 4, 21, 0));
    m.setConfig({ stars: { data: 'stars.14.json' } });
    const p = m.setLocation(40.7, -74);
    await new Promise((r) => setTimeout(r, 10)); // first load done, queue drained, second load pending
    tzRelease();
    await new Promise((r) => setTimeout(r, 10)); // lookup resolved while the second load is pending
    release2();
    const v = await p; await m.ready;
    expect(m.zoneName).toBe('America/New_York');
    expect(m.timezone).toBe(-240);
    expect(v).toBe(-240);
    m.destroy();
  });
});

describe('milky way data on demand', () => {
  const mwFc = { type: 'FeatureCollection', features: [{ type: 'Feature', id: 'ol1', properties: {}, geometry: { type: 'MultiPolygon', coordinates: [[[[0, 0], [10, 0], [10, 10], [0, 0]]]] } }] };
  function trackFetch() {
    const urls: string[] = [];
    let releaseMw: () => void = () => {};
    let mwGate: Promise<void> | null = null;
    vi.stubGlobal('fetch', vi.fn(async (u: string) => {
      urls.push(String(u));
      if (String(u).endsWith('mw.json')) {
        if (mwGate) await mwGate;
        return { ok: true, json: async () => mwFc };
      }
      return { ok: true, json: async () => ({ type: 'FeatureCollection', features: [] }) };
    }));
    return {
      urls,
      mwCount: () => urls.filter((u) => u.endsWith('mw.json')).length,
      holdMw: () => { mwGate = new Promise((r) => { releaseMw = r; }); },
      releaseMw: () => releaseMw(),
    };
  }
  // Counts ctx.fill() calls per draw: the milky way adds fills only when its data is there.
  function countFills() {
    let fills = 0;
    HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: (_t, k) => () => { if (k === 'fill') fills++; }, set: () => true })) as any;
    return () => { const n = fills; fills = 0; return n; };
  }

  it('does not fetch mw.json when mw.show is false', async () => {
    const f = trackFetch();
    const m = createStarMap({ width: 200, mw: { show: false } }, { ...opts, dataUrl: '/mw-off/' });
    await m.ready;
    expect(f.mwCount()).toBe(0);
    expect(f.urls).toHaveLength(3);
    expect(m.failed).toEqual([]);
    m.destroy();
  });

  it('fetches mw.json with the rest when mw.show is on (the default)', async () => {
    const f = trackFetch();
    const m = createStarMap({ width: 200 }, { ...opts, dataUrl: '/mw-default/' });
    await m.ready;
    expect(f.mwCount()).toBe(1);
    m.destroy();
  });

  it('turning the milky way on after ready draws now, then again with the milky way once loaded', async () => {
    const f = trackFetch();
    const fills = countFills();
    const m = createStarMap({ width: 200, mw: { show: false } }, { ...opts, dataUrl: '/mw-on/' });
    const perDraw: number[] = [];
    m.onDraw(() => perDraw.push(fills()));
    await m.ready;
    f.holdMw();
    m.setConfig({ mw: { show: true } });
    expect(perDraw).toHaveLength(2); // drawn at once, without milky way data
    expect(perDraw[1]).toBe(perDraw[0]);
    f.releaseMw();
    await flush(); await flush();
    expect(f.mwCount()).toBe(1);
    expect(perDraw).toHaveLength(3); // redrawn with the milky way
    expect(perDraw[2]!).toBeGreaterThan(perDraw[1]!);
    // Off and on again: no new request and one draw per call.
    m.setConfig({ mw: { show: false } });
    m.setConfig({ mw: { show: true } });
    await flush();
    expect(f.mwCount()).toBe(1);
    expect(perDraw).toHaveLength(5);
    m.destroy();
  });

  it('a milky way turned on before ready is loaded before the first draw', async () => {
    const f = trackFetch();
    const fills = countFills();
    const m = createStarMap({ width: 200, mw: { show: false } }, { ...opts, dataUrl: '/mw-queued/' });
    const perDraw: number[] = [];
    m.onDraw(() => perDraw.push(fills()));
    m.setConfig({ mw: { show: true } });
    await m.ready;
    expect(f.mwCount()).toBe(1);
    expect(perDraw).toHaveLength(1);
    const mOff = createStarMap({ width: 200, mw: { show: false } }, { ...opts, dataUrl: '/mw-queued-off/' });
    const offDraws: number[] = [];
    mOff.onDraw(() => offDraws.push(fills()));
    await mOff.ready;
    expect(perDraw[0]!).toBeGreaterThan(offDraws[0]!);
    m.destroy(); mOff.destroy();
  });

  it('a failed mw.json is reported and retried like the other files', async () => {
    let mwDown = true;
    const urls: string[] = [];
    vi.stubGlobal('fetch', vi.fn(async (u: string) => {
      urls.push(String(u));
      if (String(u).endsWith('mw.json') && mwDown) return { ok: false, status: 503, json: async () => ({}) };
      return { ok: true, json: async () => (String(u).endsWith('mw.json') ? mwFc : { type: 'FeatureCollection', features: [] }) };
    }));
    const now = vi.spyOn(Date, 'now');
    now.mockReturnValue(1_000_000);
    const m = createStarMap({ width: 200, mw: { show: false } }, { ...opts, dataUrl: '/mw-fail/' });
    await m.ready;
    m.setConfig({ mw: { show: true } });
    await flush(); await flush();
    expect(m.failed).toEqual(['/mw-fail/mw.json']);
    mwDown = false;
    now.mockReturnValue(1_000_000 + 31_000);
    m.setConfig({ mw: { style: { opacity: 0.2 } } });
    await flush(); await flush();
    expect(m.failed).toEqual([]);
    expect(urls.filter((u) => u.endsWith('mw.json'))).toHaveLength(2);
    now.mockRestore();
    m.destroy();
  });
});
