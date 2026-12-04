import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';

// The parity metric (fixed): 1 px box blur on both images, a pixel is bad when any RGBA
// channel differs by more than TOLERANCE, and at most MAX_BAD_SHARE of the pixels may be bad.
// Failing cases write <case>-{old,new,diff}.png; PARITY_SAVE=1 writes them for every case.
export const TOLERANCE = 24;
export const MAX_BAD_SHARE = 0.002;

/** `rawBad`: pixels differing by more than TOLERANCE in any channel without the blur (reported, not part of the pass rule). */
export interface CompareResult { width: number; height: number; bad: number; share: number; rawBad: number; pass: boolean; diffPaths?: string[] }

function rawDiff(a: PNG, b: PNG): number {
  let n = 0;
  for (let i = 0; i < a.data.length; i += 4) {
    for (let c = 0; c < 4; c++) {
      if (Math.abs((a.data[i + c] as number) - (b.data[i + c] as number)) > TOLERANCE) { n++; break; }
    }
  }
  return n;
}

/** Unblurred count of pixels differing by more than TOLERANCE in any channel (images of the same size). */
export function rawBadPixels(urlA: string, urlB: string): number {
  const a = decode(urlA);
  const b = decode(urlB);
  if (a.width !== b.width || a.height !== b.height) throw new Error('rawBadPixels: size differs');
  return rawDiff(a, b);
}

export interface Content {
  /** Share of all pixels that are drawn (alpha > 0) and differ from the background fill by more than TOLERANCE in a channel. */
  contentShare: number;
  /**
   * Point sources: drawn pixels more than TOLERANCE away from the background fill and strictly farther
   * from it than all 8 neighbours. Stars are such peaks; lines, labels and the milky way rarely are.
   */
  peaks: number;
}

/** What is drawn on top of the sky disc, measured against the background fill colour (#rrggbb). */
export function content(url: string, background: string): Content {
  const png = decode(url);
  const { width: w, height: h, data } = png;
  const bg = [1, 3, 5].map((i) => parseInt(background.slice(i, i + 2), 16));
  const dist = new Float32Array(w * h).fill(-1); // -1: transparent
  let drawn = 0;
  for (let i = 0; i < w * h; i++) {
    if ((data[i * 4 + 3] as number) === 0) continue;
    let worst = 0;
    for (let c = 0; c < 3; c++) worst = Math.max(worst, Math.abs((data[i * 4 + c] as number) - (bg[c] as number)));
    dist[i] = worst;
    if (worst > TOLERANCE) drawn++;
  }
  let peaks = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const d = dist[y * w + x] as number;
      if (d <= TOLERANCE) continue;
      let peak = true;
      for (let dy = -1; dy <= 1 && peak; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((dx || dy) && (dist[(y + dy) * w + x + dx] as number) >= d) { peak = false; break; }
        }
      }
      if (peak) peaks++;
    }
  }
  return { contentShare: drawn / (w * h), peaks };
}

function decode(dataUrl: string): PNG {
  return PNG.sync.read(Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64'));
}

/** 3x3 box blur (radius 1 px), edges clamped. */
function blur(png: PNG): Float32Array {
  const { width: w, height: h, data } = png;
  const out = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      for (let c = 0; c < 4; c++) {
        let sum = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            sum += data[(yy * w + xx) * 4 + c] as number;
            n++;
          }
        }
        out[(y * w + x) * 4 + c] = sum / n;
      }
    }
  }
  return out;
}

export function compare(name: string, oldUrl: string, newUrl: string, outDir = 'test-results/parity'): CompareResult {
  const a = decode(oldUrl);
  const b = decode(newUrl);
  if (a.width !== b.width || a.height !== b.height) {
    throw new Error(`${name}: size differs, old ${a.width}x${a.height}, new ${b.width}x${b.height}`);
  }
  const { width, height } = a;
  const ba = blur(a);
  const bb = blur(b);
  const diff = new PNG({ width, height });
  let bad = 0;
  for (let i = 0; i < width * height; i++) {
    let worst = 0;
    for (let c = 0; c < 4; c++) worst = Math.max(worst, Math.abs((ba[i * 4 + c] as number) - (bb[i * 4 + c] as number)));
    const o = i * 4;
    if (worst > TOLERANCE) {
      bad++;
      diff.data[o] = 255; diff.data[o + 1] = 0; diff.data[o + 2] = 0; diff.data[o + 3] = 255;
    } else {
      // faded old image underneath, for orientation
      const g = Math.round(((a.data[o] as number) + (a.data[o + 1] as number) + (a.data[o + 2] as number)) / 3 * ((a.data[o + 3] as number) / 255) * 0.4);
      diff.data[o] = g; diff.data[o + 1] = g; diff.data[o + 2] = g; diff.data[o + 3] = 255;
    }
  }
  const share = bad / (width * height);
  const rawBad = rawDiff(a, b);
  const pass = share <= MAX_BAD_SHARE;
  const result: CompareResult = { width, height, bad, share, rawBad, pass };
  if (!pass || process.env.PARITY_SAVE) {
    mkdirSync(outDir, { recursive: true });
    const paths = ['old', 'new', 'diff'].map((k) => join(outDir, `${name}-${k}.png`));
    writeFileSync(paths[0] as string, PNG.sync.write(a));
    writeFileSync(paths[1] as string, PNG.sync.write(b));
    writeFileSync(paths[2] as string, PNG.sync.write(diff));
    result.diffPaths = paths;
  }
  return result;
}
