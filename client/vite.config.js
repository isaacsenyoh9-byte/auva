import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
    // Add CSP headers for development
    middlewares: [],
  },
  // Preload important resources
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-redux', 'react-router-dom'],
  },
});
