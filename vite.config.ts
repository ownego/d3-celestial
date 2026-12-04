import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';

export default defineConfig({
  build: {
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index' },
    rollupOptions: { external: [/^d3-geo/] },
  },
  plugins: [dts({ rollupTypes: true, include: ['src'] })],
});
