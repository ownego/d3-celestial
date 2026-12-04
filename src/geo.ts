import { geoDistance, geoProjection, type GeoProjection } from 'd3-geo';
import { geoAiryRaw } from 'd3-geo-projection';
import type { StarMapConfig } from './types';

// next:src/config.js:295 projections.airy = { arg: Math.PI/2, scale: 360, ratio: 1.0, clip: true }
const AIRY = { arg: Math.PI / 2, scale: 360, ratio: 1.0 };

/**
 * The old map projection (next:src/celestial.js:46-70, next:src/projection.js), on d3-geo.
 * Celestial.projection flips the raw projection horizontally (sky seen from inside:
 * raw(-λ, φ)), rotation is getAngles(center) (transform.js:60), the canvas is
 * width + background.width wide, and the scale is 360 * width / 1024, minus 2 on the
 * setting's scale when the latitude labels sit on the outline (celestial.js:56).
 */
export function createProjection(cfg: StarMapConfig, width: number): { projection: GeoProjection; canvasSize: [number, number] } {
  const raw = geoAiryRaw(AIRY.arg);
  const flipped = (λ: number, φ: number): [number, number] => raw(-λ, φ);
  flipped.invert = (x: number, y: number): [number, number] => {
    const c = raw.invert!(x, y);
    return [-c[0], c[1]];
  };

  const bg = cfg.background.width;
  const canvaswidth = typeof bg === 'number' && !Number.isNaN(bg) ? width + bg : width; // :48
  const canvasheight = Math.round(canvaswidth / AIRY.ratio); // :60
  const settingScale = cfg.lines.graticule.lat.pos[0] === 'outline' ? AIRY.scale - 2 : AIRY.scale; // :56
  const scale = (settingScale * width) / 1024; // :61
  const [lon, lat, orientation] = cfg.center;
  // getAngles: eulerAngles.equatorial [0,0,0] -> [-lon, -lat, orientation]
  const projection = geoProjection(flipped)
    .rotate([-lon, -lat, orientation])
    .translate([canvaswidth / 2, canvasheight / 2])
    .scale(scale)
    .clipAngle(90); // setClip(projectionSetting.clip), celestial.js:733

  return { projection, canvasSize: [canvaswidth, canvasheight] };
}

/** The old clip(coords) (celestial.js:654): visible unless farther than 90° from the map centre. */
export function isVisible(projection: GeoProjection, coords: [number, number]): boolean {
  const [λ, φ] = projection.rotate();
  return geoDistance([-λ, -φ], coords) <= Math.PI / 2;
}
