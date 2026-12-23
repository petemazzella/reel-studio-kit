import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// Vitest's bundled Vite doesn't know node:sqlite yet and strips the prefix, so tests that touch the
// database load it through a shim.
export default defineConfig({ resolve: { alias: { 'node:sqlite': fileURLToPath(new URL('./tests/sqlite-shim.ts', import.meta.url)) } } });
