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
      timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
  } catch { f = null; } // RangeError: unknown zone
  formatters.set(zone, f);
  return f;
}

/** Offset in minutes (east positive) of the zone at the UTC instant `t` (ms). */
function offsetAt(f: Intl.DateTimeFormat, t: number): number {
  const p: Record<string, number> = {};
  for (const part of f.formatToParts(new Date(t))) if (part.type !== 'literal') p[part.type] = Number(part.value);
  const zoneWall = Date.UTC(p.year!, p.month! - 1, p.day!, (p.hour as number) % 24, p.minute!, p.second!);
  return (zoneWall - Math.floor(t / 1000) * 1000) / 60000;
}

/**
 * UTC offset in minutes (east positive) of the IANA zone `zoneName` for the wall-clock time
 * `wallClock`, read with the local getters (the convention `zenith` uses) and interpreted in that
 * zone, so DST and historical rules apply. Independent of the browser's own zone. Returns null
 * for an unknown zone.
 *
 * Two passes: the wall clock taken as UTC gives a first offset, which gives an instant whose
 * offset is returned. A time skipped by a spring-forward gap resolves to the offset in force
 * after the change (02:30 on the NY change day is 03:30 EDT, -240); an ambiguous time repeated
 * by a fall-back overlap resolves to the first occurrence, the daylight offset (01:30 on the NY
 * change day, -240).
 */
export function zoneOffset(zoneName: string, wallClock: Date): number | null {
  const f = formatter(zoneName);
  if (!f) return null;
  const guess = Date.UTC(wallClock.getFullYear(), wallClock.getMonth(), wallClock.getDate(), wallClock.getHours(), wallClock.getMinutes(), wallClock.getSeconds());
  if (!Number.isFinite(guess)) return null;
  try {
    const o1 = offsetAt(f, guess);
    return offsetAt(f, guess - o1 * 60000);
  } catch { return null; }
}
