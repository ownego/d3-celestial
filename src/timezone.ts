import { wallAsUtc } from './astro';

/**
 * Time zone offset in minutes for a position and date, from timezonedb.com
 * (next:src/location.js setPosition 201-225). A failed lookup, a missing key, a network error or
 * the timeout fall back to the sea zone: longitude / 15 hours.
 */
export async function lookupTimezone(lat: number, lng: number, date: Date, key?: string, timeoutMs = 5000): Promise<number> {
  return (await lookupZone(lat, lng, date, key, timeoutMs)).offset;
}

/**
 * Like `lookupTimezone`, but also returns the IANA zone name timezonedb reports (e.g.
 * "America/New_York"), or null when there is none (sea fallback, no key, error, timeout). With a
 * name, `zoneOffset` gives the offset for any other date without another request.
 */
export async function lookupZone(
  lat: number, lng: number, date: Date, key?: string, timeoutMs = 5000,
): Promise<{ offset: number; zoneName: string | null }> {
  const sea = { offset: Math.round(lng / 15) * 60, zoneName: null };
  if (!key) return sea;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const q = new URLSearchParams({
      key, format: 'json', by: 'position', lat: String(lat), lng: String(lng), time: String(Math.floor(date.getTime() / 1000)),
    });
    const res = await Promise.race([
      fetch(`https://api.timezonedb.com/v2.1/get-time-zone?${q}`, { signal: ctrl.signal }),
      new Promise<never>((_, rej) => { ctrl.signal.addEventListener('abort', () => rej(new Error('timeout'))); }),
    ]);
    if (!res.ok) return sea;
    const body = (await res.json()) as { status?: string; gmtOffset?: unknown; zoneName?: unknown };
    if (body.status === 'FAILED' || typeof body.gmtOffset !== 'number' || !Number.isFinite(body.gmtOffset)) return sea;
    const zn = typeof body.zoneName === 'string' && body.zoneName ? body.zoneName : null;
    return { offset: body.gmtOffset / 60, zoneName: zn };
  } catch {
    return sea;
  } finally {
    clearTimeout(timer);
  }
}

const formatters = new Map<string, Intl.DateTimeFormat | null>();
function formatter(zone: string): Intl.DateTimeFormat | null {
  if (formatters.has(zone)) return formatters.get(zone)!;
  let f: Intl.DateTimeFormat | null = null;
  try {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: zone, hourCycle: 'h23', era: 'short', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
  } catch { f = null; } // RangeError: unknown zone
  formatters.set(zone, f);
  return f;
}

/** Offset in minutes (east positive, may be fractional) of the zone at the UTC instant `t` (ms). */
function offsetAt(f: Intl.DateTimeFormat, t: number): number {
  const p: Record<string, number> = {};
  let bc = false;
  for (const part of f.formatToParts(new Date(t))) {
    if (part.type === 'era') bc = /^B/i.test(part.value);
    else if (part.type !== 'literal') p[part.type] = Number(part.value);
  }
  const w = new Date(0);
  w.setUTCFullYear(bc ? 1 - p.year! : p.year!, p.month! - 1, p.day!);
  w.setUTCHours((p.hour as number) % 24, p.minute!, p.second!, 0);
  return (w.getTime() - Math.floor(t / 1000) * 1000) / 60000;
}

/**
 * UTC offset in whole minutes (east positive) of the IANA zone `zoneName` for the wall-clock time
 * `wallClock`, read with the local getters (the convention `zenith` uses) and interpreted in that
 * zone, so DST and historical rules apply. Independent of the browser's own zone.
 *
 * - Returns null for an unknown zone (a browser without it) or an implausible offset (> 24 h).
 * - Rounded to whole minutes: historical local mean time has seconds (America/New_York in 1850 is
 *   -296.03 min, returned as -296), and the server renderer only takes integer minutes.
 * - A time skipped by a spring-forward gap resolves to the offset before the change (the wall time
 *   moves forward: 02:30 on the NY change day is 03:30 EDT, -300). A time repeated by a fall-back
 *   overlap resolves to the first, earlier occurrence (01:30 on the NY change day is EDT, -240).
 *   Same in both hemispheres (Temporal's "compatible" rule).
 * - Years 0-99 are real years (not 19xx); years <= 0 use the proleptic Gregorian calendar with
 *   year 0 = 1 BC, so they give the zone's local mean time offset or null.
 */
export function zoneOffset(zoneName: string, wallClock: Date): number | null {
  const f = formatter(zoneName);
  if (!f) return null;
  const guess = wallAsUtc(wallClock);
  if (!Number.isFinite(guess)) return null;
  try {
    const b = offsetAt(f, guess - 864e5);
    const a = offsetAt(f, guess + 864e5);
    const okB = offsetAt(f, guess - b * 6e4) === b;
    const okA = offsetAt(f, guess - a * 6e4) === a;
    const o = Math.round(okB ? b : okA ? a : b);
    return Number.isFinite(o) && Math.abs(o) <= 1440 ? o : null;
  } catch { return null; }
}
