import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createStarMap } from '../../src/index';
beforeEach(() => {
  const fc = { type: 'FeatureCollection', features: [] };
  vi.stubGlobal('fetch', vi.fn(async () => ({ ok: true, json: async () => fc })));
  HTMLCanvasElement.prototype.getContext = (() => new Proxy({}, { get: () => () => {}, set: () => true })) as any;
  HTMLCanvasElement.prototype.toDataURL = () => 'data:image/png;base64,x';
});
describe('createStarMap', () => {
  it('draws after ready, redraws on changes, keeps instances apart, never touches the document', async () => {
    const before = document.body.innerHTML;
    const a = createStarMap({ width: 400 }, { dataUrl: '/d/', pixelRatio: 1 });
    const b = createStarMap({ width: 300 }, { dataUrl: '/d/', pixelRatio: 1 });
    const drawsA = vi.fn(); const drawsB = vi.fn();
    a.onDraw(drawsA); b.onDraw(drawsB);
    a.setDate(new Date('2026-01-09T20:00'), 0);          // before ready: queued
    await Promise.all([a.ready, b.ready]);
    expect(drawsA).toHaveBeenCalledTimes(1);
    expect(await a.setLocation(10, 20, 420)).toBe(420);
    expect(a.timezone).toBe(420);
    expect(drawsA).toHaveBeenCalledTimes(2);
    expect(drawsB).toHaveBeenCalledTimes(1);
    expect(drawsA.mock.calls[0]![0].toDataURL()).toMatch(/^data:image\/png/);
    expect(document.body.innerHTML).toBe(before);
    a.destroy(); a.setDate(new Date());
    expect(drawsA).toHaveBeenCalledTimes(2);
  });
});
