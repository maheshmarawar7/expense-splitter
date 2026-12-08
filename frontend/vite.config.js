import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration for the React frontend
export default defineConfig({
  plugins: [react()],
  // Proxy API requests to Spring Boot backend on port 8080
  // This avoids CORS issues during development
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
