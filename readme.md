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

`config` is a `StarMapConfigInput` (a deep partial of `StarMapConfig`); see `src/types.ts` for the full types. `lookupTimezone` is also exported.

Options: `dataUrl` (where the data files are served), `timezoneKey` (optional timezonedb key for lookups), `pixelRatio` (optional; clamped to a safe range).

Behaviour:

- `ready` resolves after the data has loaded and the first draw. It never rejects: a file that fails to load leaves its layer empty.
- `timezone` is minutes east of UTC. Until a zone is given or looked up, it is the browser's offset at the current date.
- `setConfig` merges on top of earlier calls. Changing `stars.data` draws twice: the old data first, then the new file. `geopos` is honoured and sets the position.
- `setLocation(lat, lng, tz?)` with `tz` uses it directly; without it the zone is looked up (timezonedb, with a fallback). It resolves with the zone in use. A call superseded by a newer `setLocation`, or whose lookup was overtaken by an explicit zone (`setDate`/`setLocation` with `tz`), does not apply its lookup and resolves with the current `timezone`.
- `setDate(date, tz?)` takes the wall-clock time in the given zone. The sky is computed from wall clock minus the zone, independent of the browser's own time zone (DST and the zenith follow the zone you pass).
- `onDraw` is called after each draw that happens after subscribing, not for earlier draws. It returns an unsubscribe function.
- `destroy()` releases the map; the canvas is in memory and nothing is written to globals.

## Data files

`createStarMap` loads these from `dataUrl`; they are shipped in `data/`:

`stars.6.json`, `stars.14.json`, `constellations.json`, `constellations.lines.json`, `mw.json`.

## Scripts

- `npm run build` builds `dist/index.js` and `dist/index.d.ts` (`dist/` is committed on release commits)
- `npm run typecheck`, `npm test`
- `npm run parity` compares output with the old build kept in `test/parity/old/`: it renders the same scenes with both in headless Chromium (timezone UTC, pixel ratio 1), writes the images and a summary to `test-results/parity/`, and fails above the pixel-difference limits. It needs Chromium (`npx playwright install --with-deps chromium`) and starts its own Vite dev server. It also runs a negative control to prove the comparison can fail.
- CI (`.github/workflows/ci.yml`) runs typecheck, unit tests and the parity check on every push and pull request.

## License

BSD-3-Clause, see `LICENSE`. Based on d3-celestial, copyright Olaf Frohn; the original code remains on the `next` and `master` branches.
