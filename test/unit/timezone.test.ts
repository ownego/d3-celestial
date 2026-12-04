import { describe, it, expect, vi } from 'vitest';
import { lookupTimezone } from '../../src/timezone';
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
