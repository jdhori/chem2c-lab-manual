import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
// Served from GitHub Pages at https://jdhori.github.io/chem2c-lab-manual/
// Locally (`npm run dev`) base stays '/'.
export default defineConfig(({ command }) => ({
  plugins: [react()],
  base: command === 'build' ? '/chem2c-lab-manual/' : '/',
}))
