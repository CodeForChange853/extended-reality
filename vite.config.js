import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// @pmndrs/xr ships a headset emulator with sample 3D rooms (several MB) for local
// development. The app switches it off, so leave it out of the build.
const EMPTY_EMULATOR = '\0no-xr-emulator'
const dropXrEmulator = {
  name: 'drop-xr-emulator',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === './emulate.js' && importer?.includes('@pmndrs/xr')) return EMPTY_EMULATOR
  },
  load(id) {
    if (id === EMPTY_EMULATOR) return 'export const emulate = () => undefined'
  },
}

export default defineConfig({
  plugins: [
    dropXrEmulator,
    react(),
    tailwindcss(),
    // Stores the whole app in the browser so guides work on weak or no Wi-Fi
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'XR FieldAssist',
        short_name: 'FieldAssist',
        description: 'AR/VR field support for facilities and ICT field workers.',
        theme_color: '#0d0a0f',
        background_color: '#0d0a0f',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          // Filled to the edges, for phones that cut their own icon shape
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      workbox: {
        // Take over the open page at once, so offline works from the first visit
        clientsClaim: true,
        skipWaiting: true,
        globPatterns: ['**/*.{js,css,html,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
    }),
  ],
})
