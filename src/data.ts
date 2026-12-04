import type { Feature, FeatureCollection, MultiPolygon, Position } from 'geojson';

export interface StarData {
  stars: Feature[];
  constellations: Feature[];
  lines: Feature[];
  mw: FeatureCollection;
  mwBackground: FeatureCollection;
}

const cache = new Map<string, Promise<StarData>>();

async function loadJson(url: string): Promise<FeatureCollection> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`star map data: ${url} returned ${res.status}`);
  return (await res.json()) as FeatureCollection;
}

/**
 * next:src/get.js getMwbackground (lines 67-80): the first milky way outline with each ring
 * reversed (inside -> outside), drawn to darken the sky outside the milky way.
 */
function mwBackground(mw: FeatureCollection): FeatureCollection {
  const first = mw.features[0]?.geometry as MultiPolygon | undefined;
  const rings: Position[][] = (first?.coordinates[0] ?? []).map((ring) => ring.slice().reverse());
  return {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: [rings] } }],
  };
}

/**
 * Loads the files the old load() used for the drawn layers (celestial.js:156-161): mw.json,
 * constellations.json, constellations.lines.json and the star file. Equatorial data is used as
 * stored (get.js:10). Cached per dataUrl + starsFile; a failed load is dropped from the cache.
 */
export function loadData(dataUrl: string, starsFile: string): Promise<StarData> {
  const key = dataUrl + starsFile;
  const hit = cache.get(key);
  if (hit) return hit;
  const p = Promise.all([
    loadJson(dataUrl + 'mw.json'),
    loadJson(dataUrl + 'constellations.json'),
    loadJson(dataUrl + 'constellations.lines.json'),
    loadJson(dataUrl + starsFile),
  ]).then(([mw, con, conl, st]) => ({
    stars: st.features,
    constellations: con.features,
    lines: conl.features,
    mw,
    mwBackground: mwBackground(mw),
  }));
  cache.set(key, p);
  p.catch(() => cache.delete(key));
  return p;
}
