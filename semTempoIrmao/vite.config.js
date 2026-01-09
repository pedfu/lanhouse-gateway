import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/semTempoIrmao/',
  server: {
    port: 3017,
    strictPort: true,
  },
  define: {
    'import.meta.env.VITE_SERVER_URL': JSON.stringify('http://localhost:3009/semTempoIrmao')
  }
})
