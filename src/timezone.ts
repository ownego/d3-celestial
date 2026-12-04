/**
 * Time zone offset in minutes for a position and date, from timezonedb.com
 * (next:src/location.js setPosition 201-225). A failed lookup, a missing key, a network error or
 * the timeout fall back to the sea zone: longitude / 15 hours.
 */
export async function lookupTimezone(lat: number, lng: number, date: Date, key?: string, timeoutMs = 5000): Promise<number> {
  const sea = Math.round(lng / 15) * 60;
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
    const body = (await res.json()) as { status?: string; gmtOffset?: unknown };
    if (body.status === 'FAILED' || typeof body.gmtOffset !== 'number' || !Number.isFinite(body.gmtOffset)) return sea;
    return body.gmtOffset / 60;
  } catch {
    return sea;
  } finally {
    clearTimeout(timer);
  }
}
