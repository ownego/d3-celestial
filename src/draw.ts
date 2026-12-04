import { geoGraticule, geoPath, type GeoPermissibleObjects } from 'd3-geo';
import type { Feature, Point } from 'geojson';
import type { StarData } from './data';
import { createProjection, isVisible, outlinePolygon } from './geo';
import { bvcolor, gridOrientation, setStyle, setStyleA, setTextStyle } from './style';
import type { StarMapConfig } from './types';

export interface DrawState {
  cfg: StarMapConfig;
  data: StarData;
  center: [number, number, number];
  width: number;
  pixelRatio: number;
}

// next:src/celestial.js:46 margin, used by clear() (:833)
const MARGIN: [number, number] = [16, 16];

// next:src/celestial.js:71 (+ :137, equatorial): d3.geo.graticule().minorStep([15, 10])
const graticule = geoGraticule().stepMinor([15, 10]);
const graticuleLines = graticule();

interface GridValue { coordinates: [number, number]; value: string; orientation: string }

const isNumeric = (v: unknown): boolean =>
  v !== null && v !== undefined && typeof v !== 'boolean' && v !== '' && !Number.isNaN(parseFloat(String(v))) && Number.isFinite(Number(v));

/** next:src/get.js:148-178 getLine */
function getLine(type: 'lon' | 'lat', loc: number, orient: string, transform: string): GridValue[] {
  const tp = transform === 'equatorial' && type === 'lon' ? 'ra' : type;
  const [min, max, step] = tp === 'ra' ? [0, 23, 1] : tp === 'lon' ? [0, 350, 10] : [-80, 80, 10];
  const res: GridValue[] = [];
  for (let i = min; i <= max; i += step) {
    let o = orient;
    if (tp === 'lat') {
      o += i < 0 ? 'S' : 'N';
      res.push({ coordinates: [loc, i], value: `${i}°`, orientation: o });
    } else if (tp === 'ra') {
      res.push({ coordinates: [i * 15, loc], value: `${i}ʰ`, orientation: o });
    } else {
      res.push({ coordinates: [i, loc], value: `${i}°`, orientation: o });
    }
  }
  return res;
}

/**
 * next:src/get.js:100-130 getGridValues: "center", "outline" or numeric positions; anything else
 * (the SDK default "") gives no labels.
 */
function getGridValues(type: 'lon' | 'lat', loc: unknown[], center: [number, number, number], transform: string): GridValue[] {
  let lines: GridValue[] = [];
  for (const l of loc) {
    if (l === 'center') {
      lines = lines.concat(type === 'lat' ? getLine(type, center[0], 'N', transform) : getLine(type, center[1], 'S', transform));
    } else if (l === 'outline') {
      if (type === 'lon') {
        lines = lines.concat(getLine(type, center[1] - 89.99, 'S', transform));
        lines = lines.concat(getLine(type, center[1] + 89.99, 'N', transform));
      } else {
        lines = lines.concat(getLine(type, center[0] - 179.99, 'E', transform));
        lines = lines.concat(getLine(type, center[0] + 179.99, 'W', transform));
      }
    } else if (isNumeric(l)) {
      lines = lines.concat(getLine(type, Number(l), type === 'lat' ? 'N' : 'S', transform));
    }
  }
  return lines;
}

/** next:src/celestial.js:787-794 starSize */
function starSize(mag: unknown, base: number, exp: number, adapt: number): number {
  if (mag === null) return 0.1;
  const r = base * adapt * Math.exp(exp * ((mag as number) + 2));
  return Math.max(r, 0.1);
}

/** next:src/celestial.js:795-800 starColor */
export function starColor(bv: unknown, cfg: StarMapConfig): string {
  // isNaN(bv) coerces like the old global isNaN: "" and null count as 0.
  if (!cfg.stars.colors || Number.isNaN(Number(bv))) return cfg.stars.style.fill;
  return bvcolor(Number(bv));
}

const pointOf = (f: Feature): [number, number] | null => {
  const g = f.geometry as Point | null;
  return g && g.type === 'Point' ? (g.coordinates as [number, number]) : null;
};

/**
 * One full frame, ported from next:src/celestial.js redraw() (404-634), keeping the drawn layers
 * only, in the old order. The caller sizes the canvas to canvasSize x pixelRatio.
 */
export function draw(ctx: CanvasRenderingContext2D, state: DrawState): void {
  const { data, center, width, pixelRatio } = state;
  const cfg: StarMapConfig = { ...state.cfg, center };
  const { projection, canvasSize } = createProjection(cfg, width);
  const path = geoPath(projection, ctx);
  const map = (o: GeoPermissibleObjects): void => { path(o); };

  // :407-409. Without zoom the projection scale equals the base scale, so adapt = sqrt(1) = 1.
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const adapt = 1;
  const starbase = cfg.stars.size;
  const starexp = cfg.stars.exponent;

  // clear() :833
  ctx.clearRect(0, 0, canvasSize[0] + MARGIN[0], canvasSize[1] + MARGIN[1]);

  // drawOutline() :636-653: the outline is drawn with the rotation reset to [0, 0], as the
  // 60-gon d3 v3 made of it (see outlinePolygon).
  const edge = outlinePolygon(projection);
  const drawOutline = (stroke: boolean): void => {
    setStyle(ctx, cfg.background);
    edge.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.closePath();
    if (stroke) {
      ctx.globalAlpha = 1;
      ctx.stroke();
    } else {
      ctx.fill();
    }
  };

  drawOutline(false);

  // Milky way :425-430
  if (cfg.mw.show) {
    for (const f of data.mw.features) { setStyle(ctx, cfg.mw.style); map(f); ctx.fill(); }
    if (cfg.background.opacity > 0.95) {
      for (const f of data.mwBackground.features) { setStyle(ctx, cfg.background); map(f); ctx.fill(); }
    }
  }

  // Graticule :432-437
  const grat = cfg.lines.graticule;
  if (grat.show === true) {
    setStyle(ctx, grat);
    map(graticuleLines);
    ctx.stroke();
  }

  // Graticule labels :439-461 (positions computed as in load() :124-133, from the current centre)
  for (const type of ['lon', 'lat'] as const) {
    const style = grat[type];
    if (!style) continue;
    setTextStyle(ctx, style);
    const pos: unknown[] = Array.isArray(style.pos) ? style.pos : [style.pos]; // get.js:100 wraps a scalar
    for (const g of getGridValues(type, pos, center, cfg.transform)) {
      if (!isVisible(projection, g.coordinates)) continue;
      const pt = projection(g.coordinates);
      if (!pt) continue;
      gridOrientation(ctx, pt, g.orientation);
      ctx.fillText(g.value, pt[0], pt[1]);
    }
  }

  // Constellation lines :479-485
  if (cfg.constellations.lines) {
    for (const f of data.lines) {
      setStyleA(ctx, f.properties?.rank, cfg.constellations.lineStyle);
      map(f);
      ctx.stroke();
    }
  }

  drawOutline(true);

  // Constellation names :489-497, constName :801
  if (cfg.constellations.names) {
    for (const f of data.constellations) {
      const c = pointOf(f);
      if (!c || !isVisible(projection, c)) continue;
      setStyleA(ctx, f.properties?.rank, cfg.constellations.nameStyle);
      const pt = projection(c);
      const name: unknown = f.properties?.[cfg.constellations.namesType];
      if (!pt || name === undefined || name === null) continue;
      ctx.fillText(String(name), pt[0], pt[1]);
    }
  }

  // Stars :500-511
  if (cfg.stars.show) {
    setStyle(ctx, cfg.stars.style);
    for (const f of data.stars) {
      const c = pointOf(f);
      const mag: unknown = f.properties?.mag;
      if (!c || !isVisible(projection, c) || !((mag as number) <= cfg.stars.limit)) continue;
      const pt = projection(c);
      if (!pt) continue;
      const r = starSize(mag, starbase, starexp, adapt);
      ctx.fillStyle = starColor(f.properties?.bv, cfg);
      ctx.beginPath();
      ctx.arc(pt[0], pt[1], r, 0, 2 * Math.PI);
      ctx.closePath();
      ctx.fill();
    }
  }
}

