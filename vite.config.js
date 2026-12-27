import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))

export default defineConfig({
  plugins: [react()],
  // package.json is the one place the version lives; Android reads it too.
  define: { __APP_VERSION__: JSON.stringify(version) },
  server: { port: 5173, open: false },
})
