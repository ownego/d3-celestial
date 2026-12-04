declare module 'd3-geo-projection' {
  export function geoAiry(): import('d3-geo').GeoProjection & { radius(r: number): any };
}
