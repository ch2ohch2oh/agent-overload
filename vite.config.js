import { defineConfig } from 'vite';
export default defineConfig({ build: { target: 'esnext', rollupOptions: { input: 'web/index.html' } } });
