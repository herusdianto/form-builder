import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative asset paths so the build works both locally and under /form-builder/ on GitHub Pages.
  base: './',
  plugins: [react()],
});
