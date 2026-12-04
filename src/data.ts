import type { Feature, FeatureCollection, MultiPolygon, Position } from 'geojson';

export interface StarData {
  stars: Feature[];
  constellations: Feature[];
  lines: Feature[];
  mw: FeatureCollection;
  mwBackground: FeatureCollection;
  /** URLs of the files that failed to load; their layers are empty. */
  failed: string[];
}

// Per-file promise cache: concurrent and later calls share a file; a failed file is dropped
// so the next loadData call fetches it again.
const files = new Map<string, Promise<FeatureCollection>>();

const empty = (): FeatureCollection => ({ type: 'FeatureCollection', features: [] });

function loadJson(url: string): Promise<FeatureCollection> {
  const hit = files.get(url);
  if (hit) return hit;
  const p = (async () => {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`star map data: ${url} returned ${res.status}`);
    return (await res.json()) as FeatureCollection;
  })();
  files.set(url, p);
  p.catch(() => files.delete(url));
  return p;
}

/**
 * next:src/get.js getMwbackground (lines 67-80): the first milky way outline with each ring
 * reversed (inside -> outside), drawn to darken the sky outside the milky way.
 * Empty when the milky way did not load.
 */
function mwBackground(mw: FeatureCollection): FeatureCollection {
  const first = mw.features[0]?.geometry as MultiPolygon | undefined;
  if (!first) return empty();
  const rings: Position[][] = (first.coordinates[0] ?? []).map((ring) => ring.slice().reverse());
  return {
    type: 'FeatureCollection',
    features: [{ type: 'Feature', properties: {}, geometry: { type: 'MultiPolygon', coordinates: [rings] } }],
  };
}

/**
 * Loads the files the old load() used for the drawn layers (celestial.js:156-161): mw.json,
 * constellations.json, constellations.lines.json and the star file. Equatorial data is used as
 * stored (get.js:10). Like the old Promise.allSettled, it always resolves: a failed file gives an
 * empty layer and is listed in `failed`; the other layers load normally.
 */
export async function loadData(dataUrl: string, starsFile: string): Promise<StarData> {
  const base = dataUrl.endsWith('/') ? dataUrl : dataUrl + '/';
  const urls = ['mw.json', 'constellations.json', 'constellations.lines.json', starsFile].map((f) => base + f);
  const settled = await Promise.allSettled(urls.map(loadJson));
  const failed: string[] = [];
  const [mw, con, conl, st] = settled.map((r, i) => {
    if (r.status === 'fulfilled') return r.value;
    failed.push(urls[i] as string);
    return empty();
  }) as [FeatureCollection, FeatureCollection, FeatureCollection, FeatureCollection];
  return {
    stars: st.features,
    constellations: con.features,
    lines: conl.features,
    mw,
    mwBackground: mwBackground(mw),
    failed,
  };
}
