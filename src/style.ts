// Canvas style helpers ported from next:src/celestial.js (setStyle 658-666, setTextStyle 668-674,
// setStyleA 676-688, gridOrientation 818-832) and the bvcolor scale (next:src/config.js:284-285).
//
// The old code assigned `null`/`undefined` to context properties when a style lacked a key
// (e.g. `fillStyle = s.fill || null`). The canvas ignores such invalid values and keeps the
// previous state, so here those assignments are simply skipped: same pixels, strict types.

type Ctx = CanvasRenderingContext2D;

interface AnyStyle {
  fill?: unknown;
  stroke?: unknown;
  width?: unknown;
  opacity?: unknown;
  font?: unknown;
  dash?: number[];
  align?: CanvasTextAlign;
  baseline?: CanvasTextBaseline;
}

const str = (v: unknown): v is string => typeof v === 'string' && v !== '';

// globalAlpha ignores NaN/undefined and values outside [0, 1]; null became 1 (s.opacity !== null ? ... : 1).
export function setAlpha(ctx: Ctx, v: unknown): void {
  if (v === null) ctx.globalAlpha = 1;
  else if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1) ctx.globalAlpha = v;
  else if (typeof v === 'string' && v !== '' && Number(v) >= 0 && Number(v) <= 1) ctx.globalAlpha = Number(v);
}

// lineWidth ignores 0, negative and NaN (old: `s.width || null`).
function setWidth(ctx: Ctx, v: unknown): void {
  const n = Number(v);
  if (v !== null && v !== undefined && Number.isFinite(n) && n > 0) ctx.lineWidth = n;
}

/** next:src/celestial.js:658-666 */
export function setStyle(ctx: Ctx, s: AnyStyle): void {
  if (str(s.fill)) ctx.fillStyle = s.fill;
  if (str(s.stroke)) ctx.strokeStyle = s.stroke;
  setWidth(ctx, s.width);
  setAlpha(ctx, s.opacity);
  if (str(s.font)) ctx.font = s.font;
  ctx.setLineDash(Array.isArray(s.dash) ? s.dash : []);
  ctx.beginPath();
}

/** next:src/celestial.js:668-674 */
export function setTextStyle(ctx: Ctx, s: AnyStyle): void {
  if (str(s.fill)) ctx.fillStyle = s.fill;
  ctx.textAlign = s.align || 'left';
  ctx.textBaseline = s.baseline || 'bottom';
  setAlpha(ctx, s.opacity);
  if (str(s.font)) ctx.font = s.font;
}

/** next:src/celestial.js:676-688: per-rank entry (rank 1-3) of an array style. */
export function setStyleA(ctx: Ctx, rank: unknown, s: AnyStyle): void {
  const i = (Number(rank) || 1) - 1; // rank = rank || 1
  const pick = (v: unknown): unknown => (Array.isArray(v) ? v[i] : undefined);
  const fill = pick(s.fill);
  if (str(fill)) ctx.fillStyle = fill;
  const stroke = pick(s.stroke);
  if (str(stroke)) ctx.strokeStyle = stroke;
  setWidth(ctx, pick(s.width));
  if (Array.isArray(s.opacity)) setAlpha(ctx, s.opacity[i]);
  else ctx.globalAlpha = 1;
  const font = pick(s.font);
  if (str(font)) ctx.font = font;
  ctx.setLineDash(Array.isArray(s.dash) ? s.dash : []);
  ctx.textAlign = s.align || 'left';
  ctx.textBaseline = s.baseline || 'bottom';
  ctx.beginPath();
}

/** next:src/celestial.js:818-832: label alignment from an orientation string like "SN" or "NE". */
export function gridOrientation(ctx: Ctx, pos: [number, number], orient: string): [number, number] {
  let h: CanvasTextAlign = 'center';
  let v: CanvasTextBaseline = 'middle';
  for (let i = orient.length - 1; i >= 0; i--) {
    switch (orient[i]) {
      case 'N': v = 'bottom'; break;
      case 'S': v = 'top'; break;
      case 'E': h = 'left'; pos[0] += 2; break;
      case 'W': h = 'right'; pos[0] -= 2; break;
    }
  }
  ctx.textAlign = h;
  ctx.textBaseline = v;
  return pos;
}

// next:src/config.js:284-285, d3 v3 quantize scale, domain [3.347, -0.335].
const BV_RANGE = ['#ff4700', '#ff4b00', '#ff4f00', '#ff5300', '#ff5600', '#ff5900', '#ff5b00', '#ff5d00', '#ff6000', '#ff6300', '#ff6500', '#ff6700', '#ff6900', '#ff6b00', '#ff6d00', '#ff7000', '#ff7300', '#ff7500', '#ff7800', '#ff7a00', '#ff7c00', '#ff7e00', '#ff8100', '#ff8300', '#ff8506', '#ff870a', '#ff8912', '#ff8b1a', '#ff8e21', '#ff9127', '#ff932c', '#ff9631', '#ff9836', '#ff9a3c', '#ff9d3f', '#ffa148', '#ffa34b', '#ffa54f', '#ffa753', '#ffa957', '#ffab5a', '#ffad5e', '#ffb165', '#ffb269', '#ffb46b', '#ffb872', '#ffb975', '#ffbb78', '#ffbe7e', '#ffc184', '#ffc489', '#ffc78f', '#ffc892', '#ffc994', '#ffcc99', '#ffce9f', '#ffd1a3', '#ffd3a8', '#ffd5ad', '#ffd7b1', '#ffd9b6', '#ffdbba', '#ffddbe', '#ffdfc2', '#ffe1c6', '#ffe3ca', '#ffe4ce', '#ffe8d5', '#ffe9d9', '#ffebdc', '#ffece0', '#ffefe6', '#fff0e9', '#fff2ec', '#fff4f2', '#fff5f5', '#fff6f8', '#fff9fd', '#fef9ff', '#f9f6ff', '#f6f4ff', '#f3f2ff', '#eff0ff', '#ebeeff', '#e9edff', '#e6ebff', '#e3e9ff', '#e0e7ff', '#dee6ff', '#dce5ff', '#d9e3ff', '#d7e2ff', '#d3e0ff', '#c9d9ff', '#bfd3ff', '#b7ceff', '#afc9ff', '#a9c5ff', '#a4c2ff', '#9fbfff', '#9bbcff'];
const BV_X0 = 3.347;
const BV_X1 = -0.335;

/** d3 v3 d3_scale_quantize: range[max(0, min(n-1, floor(n / (x1 - x0) * (x - x0))))]. */
export function bvcolor(bv: number): string {
  const n = BV_RANGE.length;
  const i = Math.max(0, Math.min(n - 1, Math.floor((n / (BV_X1 - BV_X0)) * (bv - BV_X0))));
  return BV_RANGE[i] as string;
}
