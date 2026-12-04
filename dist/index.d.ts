export declare function createStarMap(configInput: StarMapConfigInput, options: StarMapOptions): StarMap;

export declare type DeepPartial<T> = {
    [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export declare interface FillStyle {
    fill: string;
    opacity: number;
}

export declare interface LineStyle {
    stroke: string;
    width: number;
    opacity: number;
    dash?: number[];
}

/**
 * Time zone offset in minutes for a position and date, from timezonedb.com
 * (next:src/location.js setPosition 201-225). A failed lookup, a missing key, a network error or
 * the timeout fall back to the sea zone: longitude / 15 hours.
 */
export declare function lookupTimezone(lat: number, lng: number, date: Date, key?: string, timeoutMs?: number): Promise<number>;

export declare type Rgba = string;

export declare interface StarMap {
    /** Resolves after the data has loaded and the first draw; never rejects (a failed file leaves its layer empty). */
    readonly ready: Promise<void>;
    /** Minutes east of UTC. Until a zone is given or looked up, the browser's offset at the current date. */
    readonly timezone: number;
    /** Merges on top of earlier calls. Changing `stars.data` draws twice: old data first, then the new file. `geopos` is honoured (sets the position). */
    setConfig(partial: StarMapConfigInput): void;
    /**
     * Resolves with the zone in use. A call superseded by a newer setLocation, or whose lookup was
     * overtaken by an explicit zone (setDate/setLocation with tz), does not apply its lookup and
     * resolves with the current `timezone`.
     */
    setLocation(lat: number, lng: number, tz?: number): Promise<number>;
    setDate(date: Date, tz?: number): void;
    /** Called after each draw that happens after subscribing (not for earlier draws). Returns an unsubscribe function. */
    onDraw(cb: (frame: StarMapFrame) => void): () => void;
    destroy(): void;
}

export declare interface StarMapConfig {
    width: number;
    projection: 'airy';
    transform: 'equatorial';
    center: [number, number, number];
    orientationfixed: boolean;
    follow: 'zenith' | 'center';
    geopos: [number, number] | null;
    background: FillStyle & {
        stroke: string;
        width: number;
    };
    stars: {
        show: boolean;
        limit: number;
        colors: boolean;
        style: FillStyle;
        size: number;
        exponent: number;
        data: 'stars.6.json' | 'stars.14.json';
    };
    constellations: {
        names: boolean;
        namesType: string;
        nameStyle: {
            fill: string | string[];
            align: CanvasTextAlign;
            baseline: CanvasTextBaseline;
            font: string | string[];
            opacity?: number | number[];
        };
        lines: boolean;
        lineStyle: {
            stroke: string | string[];
            width: number | number[];
            opacity: number | number[];
        };
    };
    mw: {
        show: boolean;
        style: FillStyle;
    };
    lines: {
        graticule: LineStyle & {
            show: boolean;
            lon: TextStyle & {
                pos: string[];
            };
            lat: TextStyle & {
                pos: string[];
            };
        };
    };
    adaptable: boolean;
}

export declare type StarMapConfigInput = DeepPartial<StarMapConfig> & Record<string, unknown>;

export declare interface StarMapFrame {
    canvas: HTMLCanvasElement;
    toDataURL(): string;
    toBlob(): Promise<Blob>;
}

export declare interface StarMapOptions {
    dataUrl: string;
    timezoneKey?: string;
    pixelRatio?: number;
}

export declare interface TextStyle {
    fill: string;
    font: string;
    align: CanvasTextAlign;
    baseline: CanvasTextBaseline;
    opacity?: number;
}

export { }
