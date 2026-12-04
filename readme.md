# d3-celestial (ES module rewrite)

teeinblue's star map drawing: a from-scratch TypeScript rewrite of d3-celestial's canvas map, covering only the subset we use (Airy projection, stars, constellations, Milky Way, graticule). The original d3-celestial lives on the `master` and `next` branches of this repository.

Runtime dependencies: `d3-geo` and `d3-geo-projection`.

## API

```ts
import { createStarMap } from 'd3-celestial';

const map = createStarMap(config, { dataUrl: '/data/', timezoneKey, pixelRatio });
await map.ready;
const tz = await map.setLocation(lat, lng, tzMinutes?); // resolves to the timezone offset used
map.setDate(new Date(), tzMinutes?);
map.setConfig({ stars: { limit: 5 } });
const off = map.onDraw((frame) => { frame.canvas; frame.toDataURL(); frame.toBlob(); });
map.destroy();
```

`config` is a `StarMapConfigInput` (a deep partial of `StarMapConfig`); see `src/types.ts` for the full types.

## Data files

`createStarMap` loads these from `dataUrl`; they are shipped in `data/`:

`stars.6.json`, `stars.14.json`, `constellations.json`, `constellations.lines.json`, `mw.json`.

## Scripts

- `npm run build` builds `dist/index.js` and `dist/index.d.ts` (`dist/` is only committed on release tags)
- `npm run typecheck`, `npm test`
- `npm run parity` compares output with the old build kept in `test/parity/old/`

## License

BSD-3-Clause. Original d3-celestial (c) Olaf Frohn.
