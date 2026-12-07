# d3-celestial (ES module rewrite)

teeinblue's star map drawing: a from-scratch TypeScript rewrite of d3-celestial's canvas map, covering only the subset we use (Airy projection, stars, constellations, Milky Way, graticule). The original d3-celestial lives on the `master` and `next` branches of this repository.

Runtime dependencies: `d3-geo` and `d3-geo-projection`.

## API

```ts
import { createStarMap, lookupTimezone } from 'd3-celestial';

const map = createStarMap(config, { dataUrl: '/data/', timezoneKey, pixelRatio });
await map.ready;
const tz = await map.setLocation(lat, lng, tzMinutes?); // resolves to the timezone offset used
map.setDate(new Date(), tzMinutes?);
map.setConfig({ stars: { limit: 5 } });
const off = map.onDraw((frame) => { frame.canvas; frame.toDataURL(); frame.toBlob(); });
map.destroy();
```

`config` is a `StarMapConfigInput` (a deep partial of `StarMapConfig`); see `src/types.ts` for the full types. `lookupTimezone`, `lookupZone` (offset plus IANA zone name) and `zoneOffset(zoneName, wallClock)` are also exported.

Options: `dataUrl` (where the data files are served; a missing trailing slash is added), `timezoneKey` (optional timezonedb key for lookups), `pixelRatio` (optional, default `window.devicePixelRatio`). The effective ratio is `min(pixelRatio, sqrt(16e6 / (cssWidth * cssHeight)))`: the canvas backing store is kept at or under 16,000,000 pixels because iOS Safari draws nothing above about 16.7 million. It only drops below 1 when the CSS size alone exceeds the limit.

Behaviour:

- `ready` resolves after the data has loaded and the first draw. It never rejects: a file that fails to load leaves its layer empty.
- `failed` lists the URLs of the data files that failed in the latest load (empty when all loaded), updated after every load. While a file keeps failing, `setConfig` draws once with the current data and retries the failed files at most once per 30 seconds, redrawing only if the retry loaded something.
- `timezone` is minutes east of UTC. Until a zone is given or looked up, it is the browser's offset at the current date.
- `setConfig` merges on top of earlier calls. Changing `stars.data` draws twice: the old data first, then the new file. `geopos` is honoured and sets the position.
- `setLocation(lat, lng, tz?)` with `tz` uses it directly; without it the zone is looked up (timezonedb, with a fallback). It resolves with the zone in use. A call superseded by a newer `setLocation`, or whose lookup was overtaken by an explicit zone (`setDate`/`setLocation` with `tz`), does not apply its lookup and resolves with the current `timezone`.
- `zoneName` is the IANA zone (e.g. `America/New_York`) from the latest lookup, or `null` (sea fallback, no key, error, or an explicit `tz` since). While it is set, `timezone` follows the date: each `setDate` recomputes the offset locally with `Intl` (DST and historical rules, no extra request). An explicit `tz` (in `setDate` or `setLocation`) is used as given and disables this until the next lookup, so pass `tz` only to restore a saved design. If the browser does not know the zone, `setDate` keeps the previous offset; `setConfig({ geopos })` keeps the previous `zoneName` (the offset follows the old zone until the next `setLocation`). Offsets are whole minutes; a time in a DST gap uses the pre-change offset and a repeated time the first occurrence.
- `setDate(date, tz?)` takes the wall-clock time in the given zone. The sky is computed from wall clock minus the zone, independent of the browser's own time zone (DST and the zenith follow the zone you pass).
- `onDraw` is called after each draw that happens after subscribing, not for earlier draws. It returns an unsubscribe function. `frame.canvas` is the same canvas on every draw, redrawn in place: copy it with `toDataURL()`/`toBlob()` inside the callback if you need the frame later. A listener that throws does not break the map: the error is rethrown asynchronously.
- `destroy()` releases the map and the canvas backing store (it can be called more than once); the canvas is in memory and nothing is written to globals. After it, `setLocation` resolves immediately with the current `timezone`.
- `timezone` reflects a pending lookup only once it has been applied.
- A non-finite latitude or longitude is ignored (the previous position is kept) and latitude is clamped to ±89.9999.

## Data files

`createStarMap` loads these from `dataUrl`; they are shipped in `data/`:

`stars.6.json`, `stars.14.json`, `constellations.json`, `constellations.lines.json`, `mw.json`.

Each map loads the star file its config names (`stars.data`), `constellations.json` and `constellations.lines.json`. `mw.json` (the largest default file) is loaded only while the milky way is shown (`mw.show`); turning it on later draws at once without it and again once it has loaded, and it then stays loaded. Every file is fetched once per page and URL, shared by all maps.

## Scripts

- `npm run build` builds `dist/index.js` and `dist/index.d.ts` (`dist/` is committed on release commits)
- `npm run typecheck`, `npm test`
- `npm run parity` compares output with the old build kept in `test/parity/old/`: it renders the same scenes with both in headless Chromium (timezone UTC, pixel ratio 1), writes the images and a summary to `test-results/parity/`, and fails above the pixel-difference limits. It needs Chromium (`npx playwright install --with-deps chromium`) and starts its own Vite dev server. It also runs a negative control to prove the comparison can fail.
- CI (`.github/workflows/ci.yml`) runs typecheck, unit tests and the parity check on every push and pull request.

## License

BSD-3-Clause, see `LICENSE`. Based on d3-celestial, copyright Olaf Frohn; the original code remains on the `next` and `master` branches.
