// Browser side of the parity check: draws one sky with the old d3-celestial build and with
// createStarMap, and returns both canvases as PNG data URLs. One old instance per page load:
// the old build keeps its form and settings in page-global state.
import { createStarMap, type StarMapConfigInput, type StarMapFrame } from '../../src/index';
import { loadData } from '../../src/data';

export interface SkyInput { lat: number; lng: number; date: string; tz: number }
export interface NewResult { url: string; failed: string[] }

interface OldCelestial {
  addCallback(cb: (() => void) | null): void;
  location(loc: [number, number], tz?: number): void;
  date(dt: Date, tz?: number): void;
  context: CanvasRenderingContext2D;
}

declare global {
  interface Window {
    createCelestialFromConfig(cfg: Record<string, unknown>): OldCelestial;
    renderOld(cfg: Record<string, unknown>, sky: SkyInput): Promise<string>;
    renderNew(cfg: StarMapConfigInput, sky: SkyInput): Promise<NewResult>;
    parityReady: boolean;
  }
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

window.renderOld = async (cfg, sky) => {
  const div = document.createElement('div');
  div.id = 'old-map';
  document.body.appendChild(div);
  const celestial = window.createCelestialFromConfig({
    ...cfg,
    container: div.id,
    datapath: '/data/',
    settimezone: false,
    interactive: false,
    controls: false,
    disableAnimations: true,
    location: false,
    form: false,
    // Only suppresses the old build's extra delayed redraw of the same state.
    formFields: { location: false },
  });
  let draws = 0;
  let last = 0;
  celestial.addCallback(() => { draws++; last = performance.now(); });
  // location() with a zone only stores it; date() then redraws at the zenith (go()).
  celestial.location([sky.lat, sky.lng], sky.tz);
  celestial.date(new Date(sky.date), sky.tz);
  // load() is async and redraws once its data is in: wait for the draws to settle.
  const start = performance.now();
  while (draws < 2 || performance.now() - last < 400) {
    if (performance.now() - start > 20000) throw new Error(`old build did not settle (${draws} draws)`);
    await sleep(50);
  }
  // One more redraw with everything loaded, read inside the callback.
  const url = await new Promise<string>((resolve) => {
    celestial.addCallback(() => resolve(celestial.context.canvas.toDataURL('image/png')));
    celestial.date(new Date(sky.date), sky.tz);
  });
  celestial.addCallback(null);
  return url;
};

window.renderNew = async (cfg, sky) => {
  const map = createStarMap(cfg, { dataUrl: '/data/', pixelRatio: 1 });
  let frame: StarMapFrame | null = null;
  map.onDraw((f) => { frame = f; });
  map.setDate(new Date(sky.date), sky.tz);
  await map.setLocation(sky.lat, sky.lng, sky.tz);
  await map.ready;
  const f = frame as StarMapFrame | null;
  if (!f) throw new Error('new module did not draw');
  const url = f.toDataURL();
  map.destroy();
  // The public API swallows failed files (empty layers). loadData shares the module's per-URL
  // cache, so this reports the files the instance failed to load without fetching them again.
  const file = (cfg.stars as { data?: string } | undefined)?.data ?? 'stars.6.json';
  const { failed } = await loadData('/data/', file);
  return { url, failed };
};

window.parityReady = true;
