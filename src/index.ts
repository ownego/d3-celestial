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
  const pixelRatio = options.pixelRatio ?? 1;
  const canvas = document.createElement('canvas'); // never attached to the document
  let input: Obj = { ...configInput };
  let cfg: StarMapConfig = buildConfig(input);
  let data: StarData | null = null;
  let dataFile = '';
  let geopos: [number, number] | null = Array.isArray(configInput.geopos) ? ([...configInput.geopos] as [number, number]) : null;
  let date = new Date();
  let timezone = -new Date().getTimezoneOffset();
  let isReady = false;
  let destroyed = false;
  const listeners = new Set<(f: StarMapFrame) => void>();
  // Calls made before `ready` wait here and run in order after the data has loaded.
  const queue: Array<() => void> = [];

  function buildConfig(i: Obj): StarMapConfig {
    const merged = mergeConfig(DEFAULTS, i as StarMapConfigInput);
    return ratioTransform(merged, merged.width);
  }

  function render(): void {
    if (destroyed || !data) return;
    const center: [number, number, number] = cfg.follow === 'zenith' && geopos
      ? [...zenith(date, timezone, geopos), cfg.center[2]]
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
      toBlob: () => new Promise((r) => { canvas.toBlob((b) => r(b as Blob), 'image/png'); }),
    };
    for (const cb of [...listeners]) cb(frame);
  }

  async function reload(): Promise<void> {
    const file = cfg.stars.data;
    dataFile = file;
    const loaded = await loadData(options.dataUrl, file);
    if (dataFile === file) data = loaded; // a newer reload wins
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
    get timezone() { return timezone; },
    setConfig(partial) {
      apply(() => {
        input = deepMerge(input, partial as Obj);
        cfg = buildConfig(input);
        if (isReady && cfg.stars.data !== dataFile) {
          // The file changed: load it, then redraw (the redraw below shows the old file until then).
          void reload().then(() => { render(); });
        }
      });
    },
    async setLocation(lat, lng, tz) {
      const zone = tz ?? await lookupTimezone(lat, lng, date, options.timezoneKey);
      apply(() => { timezone = zone; geopos = [lat, lng]; });
      return zone;
    },
    setDate(d, tz) {
      apply(() => {
        date = new Date(d.getTime());
        if (typeof tz === 'number' && Number.isFinite(tz)) timezone = tz;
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
