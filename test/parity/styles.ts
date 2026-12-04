// Synthetic parity cases. BASE copies the storefront widget's default star map config
// (desktop width 500) without its environment-specific keys (timezone key, data path,
// container). The styles are made up for the test; none comes from a real shop.

type Obj = Record<string, unknown>;

export const BASE: Obj = {
  width: 500,
  projection: 'airy',
  projectionRatio: null,
  transform: 'equatorial',
  center: null,
  orientationfixed: true,
  follow: 'zenith',
  zoomlevel: null,
  zoomextend: 10,
  adaptable: true,
  interactive: false,
  form: false,
  location: false,
  formFields: { location: true, download: false },
  advanced: true,
  daterange: [],
  controls: false,
  lang: '',
  culture: '',
  stars: {
    show: true,
    limit: 6,
    colors: false,
    style: { fill: '#ffffff', opacity: 1 },
    designation: false,
    designationType: 'desig',
    designationStyle: { fill: '#ddddbb', font: '11px "Palatino Linotype", Georgia, Times, "Times Roman", serif', align: 'left', baseline: 'top' },
    designationLimit: 2.5,
    propername: false,
    propernameType: 'name',
    propernameStyle: { fill: '#ddddbb', font: '13px "Palatino Linotype", Georgia, Times, "Times Roman", serif', align: 'right', baseline: 'bottom' },
    propernameLimit: 1.5,
    size: 4,
    exponent: -0.28,
    data: 'stars.6.json',
  },
  dsos: { show: false },
  planets: {
    show: false,
    which: ['sol', 'mer', 'ven', 'ter', 'lun', 'mar', 'jup', 'sat', 'ura', 'nep'],
    symbols: {
      sol: { symbol: '☉', letter: 'Su', fill: '#ffff00', size: 15 },
      mer: { symbol: '☿', letter: 'Me', fill: '#cccccc', size: 7 },
      ven: { symbol: '♀', letter: 'V', fill: '#eeeecc', size: 6 },
      ter: { symbol: '⊕', letter: 'T', fill: '#00ccff', size: 3 },
      lun: { symbol: '●', letter: 'L', fill: '#ffffff', size: 10 },
      mar: { symbol: '♂', letter: 'Ma', fill: '#ff6600', size: 3 },
      cer: { symbol: '⚳', letter: 'C', fill: '#cccccc', size: 3 },
      ves: { symbol: '⚶', letter: 'Ma', fill: '#cccccc', size: 3 },
      jup: { symbol: '♃', letter: 'J', fill: '#ffaa33', size: 11 },
      sat: { symbol: '♄', letter: 'Sa', fill: '#ffdd66', size: 8 },
      ura: { symbol: '♅', letter: 'U', fill: '#66ccff', size: 5 },
      nep: { symbol: '♆', letter: 'N', fill: '#6666ff', size: 5 },
      plu: { symbol: '♇', letter: 'P', fill: '#aaaaaa', size: 5 },
      eri: { symbol: '⚪', letter: 'E', fill: '#eeeeee', size: 3 },
    },
    symbolStyle: { fill: '#00ccff', font: "bold 17px 'Lucida Sans Unicode', Consolas, sans-serif", align: 'center', baseline: 'middle' },
    symbolType: 'symbol',
    names: false,
    nameStyle: { fill: '#00ccff', font: "14px 'Lucida Sans Unicode', Consolas, sans-serif", align: 'right', baseline: 'top' },
    namesType: 'desig',
  },
  constellations: {
    names: false,
    namesType: 'name',
    nameStyle: {
      fill: '#cccc99',
      align: 'center',
      baseline: 'middle',
      font: ['12px Helvetica, Arial, sans-serif', '10px Helvetica, Arial, sans-serif', '8px Helvetica, Arial, sans-serif'],
      opacity: 0.8,
    },
    lines: true,
    lineStyle: { stroke: '#cccccc', width: 0.7, opacity: 0.6 },
    bounds: false,
    boundStyle: { stroke: '#cccc00', width: 0.5, opacity: 0.8, dash: [2, 4] },
  },
  mw: { show: false, style: { fill: '#ffffff', opacity: 0.15 } },
  lines: {
    graticule: {
      show: true, stroke: '#cccccc', width: 0.1, opacity: 0.8,
      lon: { pos: [''], fill: '#eee', font: '10px Helvetica, Arial, sans-serif' },
      lat: { pos: [''], fill: '#eee', font: '10px Helvetica, Arial, sans-serif' },
    },
    equatorial: { show: false, stroke: '#aaaaaa', width: 1.3, opacity: 0.7 },
    ecliptic: { show: false, stroke: '#66cc66', width: 1.3, opacity: 0.7 },
    galactic: { show: false, stroke: '#cc6666', width: 1.3, opacity: 0.7 },
    supergalactic: { show: false, stroke: '#cc66cc', width: 1.3, opacity: 0.7 },
  },
  background: { fill: '#222222', opacity: 1, stroke: '#222222', width: 0.5 },
  horizon: { show: false, stroke: '#cccccc', width: 1.0, fill: '#000000', opacity: 0.5 },
  daylight: { show: false },
};

// Graticule labels. Today's widget turns array `pos` values into objects in its ratio step, which
// the old code then ignores, so only a string `pos` draws labels there. Numeric strings are used
// (not "center"/"outline"): the old code fixes those label positions at load time, from the
// centre before the date is set, which the port intentionally does not copy.
const LABELS = {
  lon: { pos: '20', font: '20px Helvetica, Arial, sans-serif' },
  lat: { pos: '120', font: '20px Helvetica, Arial, sans-serif' },
};

export interface Style { name: string; style: Obj }

export const STYLES: Style[] = [
  { name: 'defaults', style: {} },
  { name: 'dark-colors', style: { background: { fill: '#0b1026', stroke: '#0b1026' }, stars: { colors: true, limit: 6 } } },
  { name: 'light-black-stars', style: { background: { fill: '#ffffff', stroke: '#ffffff' }, stars: { colors: false, style: { fill: '#000000', opacity: 1 } } } },
  {
    name: 'constellations',
    style: { constellations: { lines: true, names: true, namesType: 'name', nameStyle: { font: 'bold 14px Helvetica, Arial, sans-serif' } } },
  },
  { name: 'milky-way', style: { mw: { show: true }, background: { opacity: 1 } } },
  { name: 'graticule-labels', style: { lines: { graticule: { show: true, ...LABELS } } } },
  { name: 'stars-14', style: { stars: { data: 'stars.14.json', limit: 8 } } },
  {
    name: 'all-300',
    style: {
      width: 300,
      stars: { colors: true },
      mw: { show: true },
      constellations: { lines: true, names: true },
      lines: { graticule: { show: true, ...LABELS } },
    },
  },
];

export interface Sky { name: string; lat: number; lng: number; date: string; tz: number }

export const SKIES: Sky[] = [
  { name: 'oslo', lat: 60.0, lng: 10.0, date: '2026-01-09T20:00', tz: 60 },
  { name: 'sydney', lat: -33.9, lng: 151.2, date: '2000-06-21T00:00', tz: 600 },
  { name: 'equator', lat: 0.0, lng: -79.5, date: '2026-12-31T23:59', tz: -300 },
  { name: 'honolulu', lat: 21.3, lng: -157.8, date: '2026-07-04T12:00', tz: -600 },
];

// --- today's widget pipeline -------------------------------------------------------------

const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

/** deepmerge with an array-overwrite merge, as the widget uses: objects merge, the rest replaces. */
export function deepmerge(a: Obj, b: Obj): Obj {
  const out: Obj = JSON.parse(JSON.stringify(a)) as Obj;
  for (const k of Object.keys(b)) {
    const av = out[k];
    const bv = b[k];
    out[k] = isObj(av) && isObj(bv) ? deepmerge(av, bv) : (JSON.parse(JSON.stringify(bv ?? null)) as unknown);
  }
  return out;
}

/** The config before the ratio step: defaults + shop style + `{ geopos, zoomlevel: null, ... }`. */
export function mergedConfig(style: Obj, sky: Sky): Obj {
  return [style, { geopos: [sky.lat, sky.lng], zoomlevel: null, projection: 'airy', disableAnimations: true }]
    .reduce<Obj>((acc, s) => deepmerge(acc, s), BASE);
}

// Verbatim port of the widget's ratio transformer (arrays spread into objects, as today).
const IGNORES = ['opacity', 'geopos', 'zoomextend', 'timezoneid', 'limit', 'designationLimit', 'exponent', 'which'];
const RATIO_STRINGS = ['font'];
const round = (n: number): number => Math.round(n * 100) / 100;
const transformString = (str: string, ratio: number): string =>
  str.replace(/(\d*)(px\s)/, (_m, p1: string, p2: string) => `${Math.round(Number(p1) * ratio)}${p2}`);

function transformAttr(origin: Obj, ratio: number): Obj {
  const obj: Obj = { ...origin };
  for (const key of Object.keys(obj)) {
    const v = obj[key];
    if (IGNORES.includes(key) || !v) continue;
    if (RATIO_STRINGS.includes(key)) {
      obj[key] = Array.isArray(v) ? v.map((s: string) => transformString(s, ratio)) : transformString(v as string, ratio);
    } else if (typeof v === 'number') {
      obj[key] = round(ratio * v);
    } else if (typeof v === 'object') {
      obj[key] = transformAttr(v as Obj, ratio);
    }
  }
  return obj;
}

export function sdkRatioTransformer(cfg: Obj, width: number): Obj {
  const transformed = transformAttr(JSON.parse(JSON.stringify(cfg)) as Obj, width / 1000);
  return { ...transformed, width };
}
