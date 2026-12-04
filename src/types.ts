export interface LineStyle { stroke: string; width: number; opacity: number; dash?: number[] }
export interface FillStyle { fill: string; opacity: number }
export interface TextStyle { fill: string; font: string; align: CanvasTextAlign; baseline: CanvasTextBaseline; opacity?: number }
export interface StarMapConfig {
  width: number;
  projection: 'airy';
  transform: 'equatorial';
  center: [number, number, number];
  orientationfixed: boolean;
  follow: 'zenith' | 'center';
  geopos: [number, number] | null;
  background: FillStyle & { stroke: string; width: number };
  stars: { show: boolean; limit: number; colors: boolean; style: FillStyle; size: number; exponent: number; data: 'stars.6.json' | 'stars.14.json' };
  constellations: {
    names: boolean; namesType: string;
    nameStyle: { fill: string | string[]; align: CanvasTextAlign; baseline: CanvasTextBaseline; font: string | string[]; opacity?: number | number[] };
    lines: boolean;
    lineStyle: { stroke: string | string[]; width: number | number[]; opacity: number | number[] };
  };
  mw: { show: boolean; style: FillStyle };
  lines: { graticule: LineStyle & { show: boolean; lon: TextStyle & { pos: string[] }; lat: TextStyle & { pos: string[] } } };
  adaptable: boolean;
}
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
export type StarMapConfigInput = DeepPartial<StarMapConfig> & Record<string, unknown>;
export interface StarMapOptions {
  /** Where the data files are served; a missing trailing slash is added. */
  dataUrl: string;
  /** Optional timezonedb key for timezone lookups. */
  timezoneKey?: string;
  /**
   * Backing-store pixels per CSS pixel; default `window.devicePixelRatio`. It is lowered when the
   * canvas would exceed 16,000,000 backing pixels (iOS Safari draws nothing above about 16.7
   * million): the effective ratio is `min(pixelRatio, sqrt(16e6 / (cssWidth * cssHeight)))`, so it
   * stays at `pixelRatio` for normal sizes and only goes below 1 when the CSS size alone is over the limit.
   */
  pixelRatio?: number;
}
export interface StarMapFrame {
  /** The same canvas on every draw, redrawn in place: copy it (toDataURL/toBlob) inside the callback if you need this frame later. */
  canvas: HTMLCanvasElement;
  toDataURL(): string;
  toBlob(): Promise<Blob>;
}
export interface StarMap {
  /** Resolves after the data has loaded and the first draw; never rejects (a failed file leaves its layer empty). */
  readonly ready: Promise<void>;
  /**
   * Minutes east of UTC. Until a zone is given or looked up, the browser's offset at the current
   * date. A zone from a pending lookup shows here only once the lookup has been applied.
   */
  readonly timezone: number;
  /**
   * IANA zone name (e.g. "America/New_York") from the latest location lookup, or null when none was
   * returned (sea fallback, no key, error) or an explicit `tz` was given since. While it is set,
   * `timezone` is recomputed for every `setDate` date (DST and historical rules) with no extra request. If the browser does not know the zone, `setDate` keeps the previous offset.
   * `setConfig({ geopos })` does not change it (the offset keeps following the old zone until the next
   * `setLocation`). Pass an explicit `tz` only to restore a saved design: it clears the zone name.
   */
  readonly zoneName: string | null;
  /**
   * URLs of the data files that failed to load in the latest load (their layers are empty); empty
   * when all loaded. Updated after every load, including retries.
   */
  readonly failed: readonly string[];
  /**
   * Merges on top of earlier calls. Changing `stars.data` draws twice: old data first, then the new file.
   * While a file keeps failing, setConfig draws once with the current data and retries the failed
   * files at most once per 30 seconds, redrawing only if a retry loaded something. `geopos` is
   * honoured (sets the position; a non-finite value is ignored).
   */
  setConfig(partial: StarMapConfigInput): void;
  /**
   * Resolves with the zone in use. A call superseded by a newer setLocation, or whose lookup was
   * overtaken by an explicit zone (setDate/setLocation with tz), does not apply its lookup and
   * resolves with the current `timezone`. Without `tz`, the lookup also returns the zone name; from
   * then on the offset follows the date given to `setDate`. An explicit `tz` turns that off until the next lookup.
   */
  setLocation(lat: number, lng: number, tz?: number): Promise<number>;
  /**
   * `date` is the wall-clock time in the location's zone. With a known `zoneName` the zone's offset
   * for that date is used; an explicit `tz` is used as given and clears `zoneName` (the caller takes
   * control until the next lookup).
   */
  setDate(date: Date, tz?: number): void;
  /** Called after each draw that happens after subscribing (not for earlier draws). Returns an unsubscribe function. An error thrown by a listener is rethrown asynchronously and does not affect the map or other listeners. */
  onDraw(cb: (frame: StarMapFrame) => void): () => void;
  /** Releases the map and its canvas backing store. Safe to call more than once; later calls do nothing. */
  destroy(): void;
}
