import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  plugins: [tailwindcss()],
  define: {
    __PORTFOLIO__: JSON.stringify(JSON.parse(readFileSync('public/data/portfolio.json', 'utf8'))),
  },
})
