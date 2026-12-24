import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite ビルド設定
 * GitHub Pages 等のサブディレクトリ配信でも動くように相対パス base を指定
 */
export default defineConfig({
  base: './',
  plugins: [react()],
  server: {
    port: 5173,
    strictPort: false,
  },
});
