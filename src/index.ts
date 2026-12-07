import { DEFAULTS, mergeConfig, ratioTransform } from './config';
import { zenith, cleanGeopos } from './astro';
import { createProjection } from './geo';
import { loadData, type StarData } from './data';
import { draw } from './draw';
import { lookupTimezone, lookupZone, zoneOffset } from './timezone';
import type { StarMap, StarMapConfig, StarMapConfigInput, StarMapFrame, StarMapOptions } from './types';

export type * from './types';
export { lookupTimezone, lookupZone, zoneOffset };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

// Deep-merges plain objects; arrays and scalars replace. Used to keep earlier setConfig calls.
function deepMerge(a: Obj, b: Obj): Obj {
  const out: Obj = { ...a };
  for (const k of Object.keys(b)) {
    const av = out[k];
    const bv = b[k];
    out[k] = isObj(av) && isObj(bv) ? deepMerge(av, bv) : bv;
  }
  return out;
}

const MAX_BACKING_PIXELS = 16_000_000; // iOS Safari draws nothing above about 16.7 million
const RETRY_MS = 30_000; // failed data files are retried at most this often

export function createStarMap(configInput: StarMapConfigInput, options: StarMapOptions): StarMap {
  const pr = options.pixelRatio ?? (typeof window !== 'undefined' ? window.devicePixelRatio : 1);
  const pixelRatio = typeof pr === 'number' && Number.isFinite(pr) && pr > 0 ? pr : 1;
  const canvas = document.createElement('canvas'); // never attached to the document
  let input: Obj = { ...configInput };
  let cfg: StarMapConfig = buildConfig(input);
  let data: StarData | null = null;
  let dataFile = '';
  // The milky way file is loaded only once the milky way is shown, then kept (turning it off
  // and on again needs no request).
  let dataMw = false;
  let dataOk = false; // the last load had no failed file: otherwise the next setConfig retries it
  let geopos: [number, number] | null = Array.isArray(configInput.geopos) ? cleanGeopos(configInput.geopos[0], configInput.geopos[1]) : null;
  let failedFiles: string[] = [];
  let lastReload = 0;
  let date = new Date();
  // Until a zone is given (explicitly or by a lookup) the browser's offset at `date` is used.
  let tzKnown = false;
  let tzValue = 0;
  let zoneName: string | null = null; // IANA zone from the last lookup: the offset then follows the date
  let isReady = false;
  let destroyed = false;
  let locSeq = 0; // setLocation call order: only the newest lookup may apply
  let tzWrites = 0; // explicit zones given so far: an older lookup never overwrites a newer one
  const listeners = new Set<(f: StarMapFrame) => void>();
  // Calls made before `ready` wait here and run in order after the data has loaded.
  const queue: Array<() => void> = [];

  const currentTz = (): number => (tzKnown ? tzValue : -date.getTimezoneOffset());

  function buildConfig(i: Obj): StarMapConfig {
    const merged = mergeConfig(DEFAULTS, i as StarMapConfigInput);
    return ratioTransform(merged, merged.width);
  }

  function render(): void {
    if (destroyed || !data) return;
    const center: [number, number, number] = cfg.follow === 'zenith' && geopos
      ? [...zenith(date, currentTz(), geopos), cfg.center[2]]
      : cfg.center;
    const { canvasSize } = createProjection({ ...cfg, center }, cfg.width);
    const area = canvasSize[0] * canvasSize[1];
    const pr = area > 0 ? Math.min(pixelRatio, Math.sqrt(MAX_BACKING_PIXELS / area)) : pixelRatio;
    const clamp = pr < pixelRatio; // floor when clamped, so rounding cannot push the area over the limit
    const px = (v: number): number => (clamp ? Math.floor(v * pr) : Math.round(v * pr));
    canvas.width = px(canvasSize[0]);
    canvas.height = px(canvasSize[1]);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    draw(ctx, { cfg, data, center, width: cfg.width, pixelRatio: pr });
    const frame: StarMapFrame = {
      canvas,
      toDataURL: () => canvas.toDataURL('image/png'),
      toBlob: () => new Promise((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob returned null'))), 'image/png');
      }),
    };
    for (const cb of [...listeners]) {
      try { cb(frame); } catch (e) { queueMicrotask(() => { throw e; }); }
    }
  }

  // The current config needs a file the last load did not ask for.
  const needsData = (): boolean => cfg.stars.data !== dataFile || (cfg.mw.show && !dataMw);

  // Never rejects: when loading throws, the layers stay as they were (empty on the first load).
  // Resolves true when the loaded data differs from what was drawn: a different star file, or a
  // file that was failing and now loaded.
  async function reload(): Promise<boolean> {
    const file = cfg.stars.data;
    const withMw = cfg.mw.show || dataMw;
    const fileChanged = file !== dataFile || withMw !== dataMw;
    const before = failedFiles;
    dataFile = file;
    dataMw = withMw;
    lastReload = Date.now();
    try {
      const loaded = await loadData(options.dataUrl, file, { mw: withMw });
      if (dataFile !== file || dataMw !== withMw) return false; // a newer reload wins
      data = loaded;
      dataOk = loaded.failed.length === 0;
      failedFiles = [...loaded.failed];
      return fileChanged || before.some((u) => !loaded.failed.includes(u));
    } catch {
      if (dataFile === file && dataMw === withMw) dataOk = false;
      const base = options.dataUrl.endsWith('/') ? options.dataUrl : options.dataUrl + '/';
      data ??= { stars: [], constellations: [], lines: [], mw: { type: 'FeatureCollection', features: [] }, mwBackground: { type: 'FeatureCollection', features: [] }, failed: [base + file] };
      failedFiles = [...data.failed];
      return false;
    }
  }

  // Runs a mutation now, or queues it until the first draw; each triggers one redraw.
  function apply(fn: () => void): void {
    if (destroyed) return;
    if (!isReady) { queue.push(fn); return; }
    fn();
    render();
  }

  const ready = (async () => {
    await reload();
    if (destroyed) return;
    // Apply every call made before ready, in order. A queued setConfig may change the star file; calls
    // made while that file loads are queued too, so drain again until nothing is left.
    for (;;) {
      for (const fn of queue.splice(0)) fn();
      if (needsData()) await reload();
      if (destroyed) return;
      if (queue.length === 0 && !needsData()) break;
    }
    isReady = true;
    render(); // one redraw after the queued calls
  })();

  return {
    ready,
    get timezone() { return currentTz(); },
    get zoneName() { return zoneName; },
    get failed() { return failedFiles; },
    setConfig(partial) {
      if ('geopos' in partial) locSeq++; // at call time (not queued): supersedes a pending lookup
      apply(() => {
        input = deepMerge(input, partial as Obj);
        cfg = buildConfig(input);
        if ('geopos' in partial) {
          if (partial.geopos === null || partial.geopos === undefined) geopos = null;
          else if (Array.isArray(partial.geopos)) geopos = cleanGeopos(partial.geopos[0], partial.geopos[1]) ?? geopos;
        }
        if (isReady && needsData()) {
          // A new file is needed (another star file, or the milky way turned on): draw now with the
          // current data, and again once the new file is loaded.
          void reload().then((changed) => { if (changed) render(); });
        } else if (isReady && !dataOk && Date.now() - lastReload >= RETRY_MS) {
          // Failed files: draw now with the current data; redraw only if the retry loaded something.
          void reload().then((changed) => { if (changed) render(); });
        }
      });
    },
    async setLocation(lat, lng, tz) {
      if (destroyed) return currentTz();
      const seq = ++locSeq;
      if (typeof tz === 'number' && Number.isFinite(tz)) {
        tzWrites++;
        apply(() => { tzValue = tz; tzKnown = true; zoneName = null; geopos = cleanGeopos(lat, lng) ?? geopos; });
        return tz;
      }
      const writes = tzWrites;
      const found = await lookupZone(lat, lng, date, options.timezoneKey);
      if (seq !== locSeq || destroyed) return currentTz(); // superseded by a newer setLocation
      const offsetFor = (): number => (found.zoneName ? zoneOffset(found.zoneName, date) : null) ?? found.offset;
      apply(() => {
        geopos = cleanGeopos(lat, lng) ?? geopos;
        if (tzWrites === writes) { // else an explicit zone came meanwhile
          zoneName = found.zoneName;
          tzValue = offsetFor();
          tzKnown = true;
        }
      });
      if (!isReady) await ready; // queued calls (a setDate made meanwhile) have run: resolve with what the map shows
      return currentTz();
    },
    setDate(d, tz) {
      if (typeof tz === 'number' && Number.isFinite(tz)) tzWrites++;
      apply(() => {
        date = new Date(d.getTime());
        if (typeof tz === 'number' && Number.isFinite(tz)) { tzValue = tz; tzKnown = true; zoneName = null; }
        else if (zoneName) { const o = zoneOffset(zoneName, date); if (o !== null) tzValue = o; }
      });
    },
    onDraw(cb) {
      listeners.add(cb);
      return () => { listeners.delete(cb); };
    },
    destroy() {
      destroyed = true;
      canvas.width = 0; // release the backing store
      canvas.height = 0;
      listeners.clear();
      queue.length = 0;
    },
  };
}
