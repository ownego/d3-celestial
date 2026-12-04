import type { StarMapConfig, StarMapConfigInput } from './types';

const SERIF_FONT = "'Lucida Sans Unicode', 'DejaVu Sans', Helvetica, Arial, sans-serif";

// Defaults from next:src/config.js lines 7-163, restricted to the StarMapConfig keys.
// Per-rank constellation values are stored already expanded (see arrayfy rule below).
export const DEFAULTS: StarMapConfig = {
  width: 0, // :9
  projection: 'airy',
  transform: 'equatorial', // :11
  center: [0, 0, 0], // :12 null -> [0,0,0] by applyDefaults :203
  orientationfixed: true, // :16
  follow: 'zenith', // :15
  geopos: null, // :14
  background: { fill: '#000000', opacity: 1, stroke: '#000000', width: 1.5 }, // :134-139
  stars: {
    show: true, limit: 6, colors: true, style: { fill: '#ffffff', opacity: 1 },
    size: 7, exponent: -0.28, data: 'stars.6.json', // :29-52
  },
  constellations: {
    names: true, namesType: 'desig', // :92-93
    nameStyle: {
      fill: ['#cccc99', '#cccc99', '#cccc99'], align: 'center', baseline: 'middle', opacity: [0.8, 0.8, 0.8], // :94
      font: [`14px ${SERIF_FONT}`, `12px ${SERIF_FONT}`, `11px ${SERIF_FONT}`], // :95-97
    },
    lines: true, // :98
    lineStyle: { stroke: ['#cccccc', '#cccccc', '#cccccc'], width: [1.5, 1.5, 1.5], opacity: [0.6, 0.6, 0.6] }, // :99
  },
  mw: { show: true, style: { fill: '#ffffff', opacity: 0.15 } }, // :104-107 (opacity was the string "0.15")
  lines: {
    graticule: {
      show: true, stroke: '#cccccc', width: 0.6, opacity: 0.8, // :110
      lon: { pos: [], fill: '#eee', font: `10px ${SERIF_FONT}`, align: 'center', baseline: 'middle' }, // :112
      lat: { pos: [], fill: '#eee', font: `10px ${SERIF_FONT}`, align: 'center', baseline: 'middle' }, // :114
    },
  },
  adaptable: true, // :21
};

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function clone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

// next:src/config.js:273 arrayfy: scalar -> [o,o,o]; length>=3 kept; [a] -> [a,a,a]; [a,b] -> [a,b,b]
function arrayfy<T>(o: T | T[]): T[] {
  if (!Array.isArray(o)) return [o, o, o];
  if (o.length >= 3) return o;
  if (o.length === 1) return [o[0] as T, o[0] as T, o[0] as T];
  if (o.length === 2) return [o[0] as T, o[1] as T, o[1] as T];
  return o;
}

// Keeps only keys present in base (settings.set :170-183), recursing into plain objects;
// null/undefined input falls back to the base (:174); arrays and scalars replace (:176).
function mergeInto(base: unknown, input: unknown): unknown {
  if (!isObj(base)) {
    if (input === undefined || input === null) return clone(base);
    if (Array.isArray(base) && Array.isArray(input)) return clone(input);
    return clone(input);
  }
  const out: Obj = {};
  const inp = isObj(input) ? input : {};
  for (const key of Object.keys(base)) {
    const b = base[key];
    const i = inp[key];
    if (i === undefined || i === null) out[key] = clone(b);
    else if (isObj(b)) out[key] = mergeInto(b, i);
    else out[key] = clone(i);
  }
  return out;
}

function fillTuple(value: unknown, fallback: readonly number[]): number[] {
  const v = Array.isArray(value) ? value : [];
  return fallback.map((d, i) => (typeof v[i] === 'number' ? (v[i] as number) : d));
}

function normalise(cfg: StarMapConfig): StarMapConfig {
  // applyDefaults :201 / :202: stars.size and exponent fall back to 7 / -0.28 when falsy
  cfg.stars.size = cfg.stars.size || DEFAULTS.stars.size;
  cfg.stars.exponent = cfg.stars.exponent || DEFAULTS.stars.exponent;
  // applyDefaults :203: empty center -> [0,0,0]; missing elements filled (tuple guarantee)
  cfg.center = fillTuple(cfg.center, DEFAULTS.center) as StarMapConfig['center'];
  if (Array.isArray(cfg.geopos)) cfg.geopos = fillTuple(cfg.geopos, [0, 0]) as [number, number];
  // Only the equatorial frame is ported (types.ts), whatever the input says; old applyDefaults :206 defaulted it.
  cfg.transform = 'equatorial';
  // applyDefaults :254/:255: empty namesType -> "desig"
  if (!cfg.constellations.namesType) cfg.constellations.namesType = 'desig';
  // applyDefaults :238/:239: "latin" -> "la", "iau" -> "name"
  if (cfg.constellations.namesType === 'latin') cfg.constellations.namesType = 'la';
  if (cfg.constellations.namesType === 'iau') cfg.constellations.namesType = 'name';
  // settings.set :187-192 and applyDefaults :261-266: per-rank values become 3-entry arrays
  const ns = cfg.constellations.nameStyle;
  ns.font = arrayfy(ns.font);
  ns.opacity = arrayfy(ns.opacity as number | number[]);
  ns.fill = arrayfy(ns.fill);
  const ls = cfg.constellations.lineStyle;
  ls.width = arrayfy(ls.width);
  ls.opacity = arrayfy(ls.opacity);
  ls.stroke = arrayfy(ls.stroke);
  return cfg;
}

export function mergeConfig(base: StarMapConfig, ...inputs: StarMapConfigInput[]): StarMapConfig {
  let cur: unknown = clone(base);
  for (const input of inputs) cur = mergeInto(cur, input);
  return normalise(cur as StarMapConfig);
}

// --- ratio transform: port of teeinblue-sdk src/plugins/star-maps/ratio-transformer.js ---
const IGNORES = ['opacity', 'geopos', 'zoomextend', 'timezoneid', 'limit', 'designationLimit', 'exponent', 'which'];
const RATIO_STRINGS = ['font'];

const round = (n: number): number => Math.round(n * 100) / 100;

function transformString(str: string, ratio: number): string {
  return str.replace(/(\d*)(px\s)/, (_m, p1: string, p2: string) => `${Math.round(Number(p1) * ratio)}${p2}`);
}

function transformAttr(origin: Obj, ratio: number): Obj {
  const obj: Obj = { ...origin };
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    if (IGNORES.includes(key) || !v) continue;
    if (RATIO_STRINGS.includes(key)) {
      obj[key] = Array.isArray(v) ? v.map((s: string) => transformString(s, ratio)) : transformString(v as string, ratio);
    } else if (typeof v === 'number') {
      obj[key] = round(ratio * v);
    } else if (Array.isArray(v)) {
      // Deviation: the original spread arrays into objects; keep them arrays, scaling numeric entries
      // (per-rank line widths) and leaving `center` (hours/degrees, not pixels) alone.
      if (key !== 'center') obj[key] = v.map((e) => (typeof e === 'number' ? round(ratio * e) : e));
    } else if (typeof v === 'object') {
      obj[key] = transformAttr(v as Obj, ratio);
    }
  }
  return obj;
}

export function ratioTransform(cfg: StarMapConfig, width: number): StarMapConfig {
  const ratio = width / 1000;
  const transformed = transformAttr(clone(cfg) as unknown as Obj, ratio);
  return { ...(transformed as unknown as StarMapConfig), width };
}
