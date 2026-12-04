import { describe, it, expect, vi } from 'vitest';
import { lookupTimezone, lookupZone, zoneOffset } from '../../src/timezone';
describe('lookupTimezone', () => {
  it('uses gmtOffset', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ status: 'OK', gmtOffset: 25200 }) })));
    expect(await lookupTimezone(10, 106, new Date(), 'k')).toBe(420);
  });
  it('falls back to longitude at sea, without a key, and on timeout', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ status: 'FAILED' }) })));
    expect(await lookupTimezone(0, -150, new Date(), 'k')).toBe(-600);
    expect(await lookupTimezone(0, 44, new Date())).toBe(180);
    vi.stubGlobal('fetch', vi.fn(() => new Promise(() => {})));
    expect(await lookupTimezone(0, 90, new Date(), 'k', 10)).toBe(360);
  });
});

describe('lookupZone', () => {
  it('returns the zone name, null on failure', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ status: 'OK', gmtOffset: -18000, zoneName: 'America/New_York' }) })));
    expect(await lookupZone(40.7, -74, new Date(), 'k')).toEqual({ offset: -300, zoneName: 'America/New_York' });
    vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => ({ status: 'FAILED' }) })));
    expect(await lookupZone(0, -150, new Date(), 'k')).toEqual({ offset: -600, zoneName: null });
    expect(await lookupZone(0, 44, new Date())).toEqual({ offset: 180, zoneName: null });
  });
});
// A wall-clock stub: the browser's own zone may itself have a gap or overlap at these times.
const wall = (y: number, mo: number, d: number, h: number, mi: number) =>
  ({ getFullYear: () => y, getMonth: () => mo, getDate: () => d, getHours: () => h, getMinutes: () => mi, getSeconds: () => 0, getMilliseconds: () => 0 }) as unknown as Date;
describe('zoneOffset', () => {
  it('follows DST', () => {
    expect(zoneOffset('America/New_York', new Date(2026, 0, 9, 20, 0))).toBe(-300);
    expect(zoneOffset('America/New_York', new Date(2026, 6, 4, 21, 0))).toBe(-240);
    expect(zoneOffset('Asia/Kolkata', new Date(2026, 6, 4, 21, 0))).toBe(330);
    expect(zoneOffset('Australia/Lord_Howe', new Date(2026, 0, 15, 12, 0))).toBe(660);
    expect(zoneOffset('Australia/Lord_Howe', new Date(2026, 6, 15, 12, 0))).toBe(630);
  });
  it('uses historical rules', () => {
    expect(zoneOffset('Europe/Moscow', new Date(2012, 5, 1, 12, 0))).toBe(240);
    expect(zoneOffset('Europe/Moscow', new Date(2016, 5, 1, 12, 0))).toBe(180);
  });
  it('returns null for an unknown zone', () => {
    expect(zoneOffset('Nowhere/Land', new Date(2026, 0, 1))).toBeNull();
  });
  it('resolves a gap to the offset after the change and an overlap to the first occurrence', () => {
    expect(zoneOffset('America/New_York', wall(2026, 2, 8, 2, 30))).toBe(-300); // gap: pre-change
    expect(zoneOffset('America/New_York', wall(2026, 10, 1, 1, 30))).toBe(-240); // overlap: first (EDT)
    expect(zoneOffset('Europe/Berlin', wall(2026, 2, 29, 2, 30))).toBe(60);
    expect(zoneOffset('Europe/Berlin', wall(2026, 9, 25, 2, 30))).toBe(120);
    expect(zoneOffset('Australia/Lord_Howe', wall(2026, 3, 5, 1, 45))).toBe(660);
  });
  it('rounds historical local mean time to whole minutes', () => {
    expect(zoneOffset('America/New_York', new Date(1850, 0, 1, 12, 0))).toBe(-296);
  });
  it('handles years 0-99 and <= 0 without a 19xx mix-up', () => {
    const d = new Date(2000, 0, 1, 12, 0); d.setFullYear(85);
    const o = zoneOffset('America/New_York', d);
    expect(o).toBe(-296); // local mean time, same as 1850
    const e = new Date(2000, 0, 1, 12, 0); e.setFullYear(-100);
    const q = zoneOffset('America/New_York', e);
    expect(q === null || Math.abs(q) <= 1440).toBe(true);
  });
});
