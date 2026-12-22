import path from 'path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The backend API is served under /api (default http://localhost:3000, override with API_URL).
const api = { '/api': { target: process.env.API_URL ?? 'http://localhost:3000', changeOrigin: false } }

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  server: { proxy: api },
  preview: { proxy: api },
})
