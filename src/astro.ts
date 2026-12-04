// Port of next:src/horizontal.js (getMST lines 42-75, horizontal.inverse lines 19-35) and
// next:src/location.js go() lines 187-189, for the zenith only.
const deg2rad = Math.PI / 180;

// next:src/horizontal.js getMST: mean sidereal time in degrees at longitude `lng`.
function getMST(dt: Date, lng: number): number {
  let yr = dt.getUTCFullYear();
  let mo = dt.getUTCMonth() + 1;
  const dy = dt.getUTCDate();
  const h = dt.getUTCHours();
  const m = dt.getUTCMinutes();
  const s = dt.getUTCSeconds();
  if (mo === 1 || mo === 2) {
    yr = yr - 1;
    mo = mo + 12;
  }
  const a = Math.floor(yr / 100);
  const b = 2 - a + Math.floor(a / 4);
  const c = Math.floor(365.25 * yr);
  const d = Math.floor(30.6001 * (mo + 1));
  const jd = b + c + d - 730550.5 + dy + (h + m / 60.0 + s / 3600.0) / 24.0; // days since J2000.0
  const jt = jd / 36525.0; // julian centuries since J2000.0
  let mst = 280.46061837 + 360.98564736629 * jd + 0.000387933 * jt * jt - (jt * jt * jt) / 38710000 + lng;
  if (mst > 0.0) while (mst > 360.0) mst = mst - 360.0;
  else while (mst < 0.0) mst = mst + 360.0;
  return mst;
}

// next:src/horizontal.js horizontal.inverse: horizontal [alt, az] at `loc` [lat, lon] -> equatorial [ra, dec].
function horizontalInverse(dt: Date, hor: [number, number], loc: [number, number]): [number, number] {
  const alt = hor[0] * deg2rad;
  const az = hor[1] * deg2rad;
  const lat = loc[0] * deg2rad;
  const dec = Math.asin(Math.sin(alt) * Math.sin(lat) + Math.cos(alt) * Math.cos(lat) * Math.cos(az));
  // the old code rounds the cosine to 6 decimals (toFixed) before acos
  const cosHaRaw = Number(((Math.sin(alt) - Math.sin(dec) * Math.sin(lat)) / (Math.cos(dec) * Math.cos(lat))).toFixed(6));
  const cosHa = Math.max(-1, Math.min(1, cosHaRaw)); // rounding near the poles can leave the acos domain
  const ha = Math.acos(cosHa) / deg2rad;
  return [getMST(dt, loc[1]) - ha, dec / deg2rad];
}

const MAX_LAT = 89.9999;

/**
 * A usable [lat, lng] pair: latitude clamped to +-89.9999 (the zenith maths divides by cos(lat)),
 * or null when either value is not a finite number.
 */
export function cleanGeopos(lat: unknown, lng: unknown): [number, number] | null {
  if (typeof lat !== 'number' || typeof lng !== 'number' || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [Math.max(-MAX_LAT, Math.min(MAX_LAT, lat)), lng];
}

/**
 * Equatorial [ra, dec] in degrees of the point straight overhead at `geopos` ([lat, lon]).
 *
 * `date` is a wall-clock time read through its local getters (how the storefront builds it
 * from the date picker) and `tzMinutes` is that wall clock's offset east of UTC. The old code
 * (location.js:187) computed `date - (timeZone - localZone) min` with `localZone` the browser's
 * offset; that is the same instant, wall clock as UTC minus `tzMinutes`, but without depending
 * on the browser zone (and without its DST mismatch when the browser's current offset differs
 * from its offset at `date`).
 */
/**
 * The wall-clock fields of `d` (local getters) read as a UTC timestamp. Unlike `Date.UTC`, years
 * 0-99 are not mapped to 19xx.
 */
export function wallAsUtc(d: Date): number {
  const t = new Date(0);
  t.setUTCFullYear(d.getFullYear(), d.getMonth(), d.getDate());
  t.setUTCHours(d.getHours(), d.getMinutes(), d.getSeconds(), d.getMilliseconds());
  return t.getTime();
}

export function zenith(date: Date, tzMinutes: number, geopos: [number, number]): [number, number] {
  const pos = cleanGeopos(geopos[0], geopos[1]) ?? geopos;
  const instant = new Date(wallAsUtc(date) - tzMinutes * 60000);
  // getPoint(..., "equatorial") is the identity (no euler angles for equatorial, get.js:5 / transform.js:18)
  return horizontalInverse(instant, [90, 0], pos);
}
