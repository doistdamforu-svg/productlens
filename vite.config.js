import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps the build deployable to Vercel, Netlify and GitHub Pages alike
export default defineConfig({
  plugins: [react()],
  base: './',
  server: { port: 5173 },
})
