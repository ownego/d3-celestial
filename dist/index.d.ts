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

export declare interface StarMap {
    /** Resolves after the data has loaded and the first draw; never rejects (a failed file leaves its layer empty). */
    readonly ready: Promise<void>;
    /**
     * Minutes east of UTC. Until a zone is given or looked up, the browser's offset at the current
     * date. A zone from a pending lookup shows here only once the lookup has been applied.
     */
    readonly timezone: number;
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
     * resolves with the current `timezone`.
     */
    setLocation(lat: number, lng: number, tz?: number): Promise<number>;
    setDate(date: Date, tz?: number): void;
    /** Called after each draw that happens after subscribing (not for earlier draws). Returns an unsubscribe function. An error thrown by a listener is rethrown asynchronously and does not affect the map or other listeners. */
    onDraw(cb: (frame: StarMapFrame) => void): () => void;
    /** Releases the map and its canvas backing store. Safe to call more than once; later calls do nothing. */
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
    /** The same canvas on every draw, redrawn in place: copy it (toDataURL/toBlob) inside the callback if you need this frame later. */
    canvas: HTMLCanvasElement;
    toDataURL(): string;
    toBlob(): Promise<Blob>;
}

export declare interface StarMapOptions {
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

export declare interface TextStyle {
    fill: string;
    font: string;
    align: CanvasTextAlign;
    baseline: CanvasTextBaseline;
    opacity?: number;
}

export { }
