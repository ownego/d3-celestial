import { DEFAULTS, mergeConfig, ratioTransform } from './config';
import { zenith } from './astro';
import { createProjection } from './geo';
import { loadData, type StarData } from './data';
import { draw } from './draw';
import { lookupTimezone } from './timezone';
import type { StarMap, StarMapConfig, StarMapConfigInput, StarMapFrame, StarMapOptions } from './types';

export type * from './types';
export { lookupTimezone };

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

export function createStarMap(configInput: StarMapConfigInput, options: StarMapOptions): StarMap {
  const pr = options.pixelRatio ?? (typeof window !== 'undefined' ? window.devicePixelRatio : 1);
  const pixelRatio = typeof pr === 'number' && Number.isFinite(pr) && pr > 0 ? pr : 1;
  const canvas = document.createElement('canvas'); // never attached to the document
  let input: Obj = { ...configInput };
  let cfg: StarMapConfig = buildConfig(input);
  let data: StarData | null = null;
  let dataFile = '';
  let dataOk = false; // the last load of `dataFile` had no failed file: otherwise the next setConfig retries it
  let geopos: [number, number] | null = Array.isArray(configInput.geopos) ? ([...configInput.geopos] as [number, number]) : null;
  let date = new Date();
  // Until a zone is given (explicitly or by a lookup) the browser's offset at `date` is used.
  let tzKnown = false;
  let tzValue = 0;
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
    canvas.width = Math.round(canvasSize[0] * pixelRatio);
    canvas.height = Math.round(canvasSize[1] * pixelRatio);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    draw(ctx, { cfg, data, center, width: cfg.width, pixelRatio });
    const frame: StarMapFrame = {
      canvas,
      toDataURL: () => canvas.toDataURL('image/png'),
      toBlob: () => new Promise((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob returned null'))), 'image/png');
      }),
    };
    for (const cb of [...listeners]) cb(frame);
  }

  // Never rejects: when loading throws, the layers stay as they were (empty on the first load).
  async function reload(): Promise<void> {
    const file = cfg.stars.data;
    dataFile = file;
    try {
      const loaded = await loadData(options.dataUrl, file);
      if (dataFile === file) { data = loaded; dataOk = loaded.failed.length === 0; } // a newer reload wins
    } catch {
      if (dataFile === file) dataOk = false;
      data ??= { stars: [], constellations: [], lines: [], mw: { type: 'FeatureCollection', features: [] }, mwBackground: { type: 'FeatureCollection', features: [] }, failed: [options.dataUrl + file] };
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
    for (const fn of queue.splice(0)) fn();
    if (cfg.stars.data !== dataFile) await reload(); // a queued setConfig changed the star file
    if (destroyed) return;
    isReady = true;
    render(); // one redraw after the queued calls
  })();

  return {
    ready,
    get timezone() { return currentTz(); },
    setConfig(partial) {
      if ('geopos' in partial) locSeq++; // at call time (not queued): supersedes a pending lookup
      apply(() => {
        input = deepMerge(input, partial as Obj);
        cfg = buildConfig(input);
        if ('geopos' in partial) geopos = Array.isArray(partial.geopos) ? ([...partial.geopos] as [number, number]) : null;
        if (isReady && (cfg.stars.data !== dataFile || !dataOk)) {
          // The file changed: draw now with the old data, and again once the new file is loaded.
          void reload().then(render);
        }
      });
    },
    async setLocation(lat, lng, tz) {
      const seq = ++locSeq;
      if (typeof tz === 'number' && Number.isFinite(tz)) {
        tzWrites++;
        apply(() => { tzValue = tz; tzKnown = true; geopos = [lat, lng]; });
        return tz;
      }
      const writes = tzWrites;
      const zone = await lookupTimezone(lat, lng, date, options.timezoneKey);
      if (seq !== locSeq || destroyed) return currentTz(); // superseded by a newer setLocation
      apply(() => {
        geopos = [lat, lng];
        if (tzWrites === writes) { tzValue = zone; tzKnown = true; } // else an explicit zone came meanwhile
      });
      return tzWrites === writes ? zone : currentTz();
    },
    setDate(d, tz) {
      if (typeof tz === 'number' && Number.isFinite(tz)) tzWrites++;
      apply(() => {
        date = new Date(d.getTime());
        if (typeof tz === 'number' && Number.isFinite(tz)) { tzValue = tz; tzKnown = true; }
      });
    },
    onDraw(cb) {
      listeners.add(cb);
      return () => { listeners.delete(cb); };
    },
    destroy() {
      destroyed = true;
      listeners.clear();
      queue.length = 0;
    },
  };
}
