import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Builds the entire React + Tailwind + Lucide application into a self-contained
// dist_ui/index.html so PySide6 QWebEngineView can load it offline without a local HTTP server.
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: {
    outDir: 'dist_ui',
    emptyOutDir: true,
    assetsInlineLimit: 100000000,
    cssCodeSplit: false
  }
});