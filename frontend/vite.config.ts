import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import legacy from '@vitejs/plugin-legacy';
export default defineConfig({
  plugins: [
    react(),
    legacy({
      targets: ['iOS >= 12.5', 'Safari >= 14', 'Chrome >= 64', 'Firefox >= 78'],
      modernPolyfills: true,
    }),
  ],
  server: { port: 5188, proxy: { '/api': 'http://127.0.0.1:4000' } },
  build: {
    cssTarget: 'safari12',
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ['react', 'react-dom', 'react-router-dom'],
          mui: ['@mui/material', '@emotion/react', '@emotion/styled'],
        },
      },
    },
  },
});
