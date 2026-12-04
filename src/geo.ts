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

/**
 * The map outline as drawn by the old code: d3 v3 drew the clipped graticule outline (rotation
 * [0, 0]) as the clip circle's interpolation, one vertex every 6° and straight lines between them
 * (a 60-gon, about 0.3 px inside the circle midway between vertices at width 500). d3-geo
 * interpolates every 2° and resamples, which draws a rounder edge; this rebuilds the 60-gon.
 * Vertices sit at screen angles k·6° from the +x axis around the projection's translate.
 */
export function outlinePolygon(projection: GeoProjection): Array<[number, number]> {
  const rot = projection.rotate();
  projection.rotate([0, 0, 0]);
  const [cx, cy] = projection.translate();
  const edge = projection([90, 0]);
  projection.rotate(rot);
  const r = edge ? Math.hypot(edge[0] - cx, edge[1] - cy) : 0;
  const pts: Array<[number, number]> = [];
  for (let k = 0; k < 60; k++) {
    const a = (k * 6 * Math.PI) / 180;
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}
