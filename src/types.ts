export type Rgba = string;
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
export interface StarMapOptions { dataUrl: string; timezoneKey?: string; pixelRatio?: number }
export interface StarMapFrame { canvas: HTMLCanvasElement; toDataURL(): string; toBlob(): Promise<Blob> }
export interface StarMap {
  readonly ready: Promise<void>;
  readonly timezone: number;
  setConfig(partial: StarMapConfigInput): void;
  setLocation(lat: number, lng: number, tz?: number): Promise<number>;
  setDate(date: Date, tz?: number): void;
  onDraw(cb: (frame: StarMapFrame) => void): () => void;
  destroy(): void;
}
