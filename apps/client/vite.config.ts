import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      manifest: {
        name: 'Halli Galli P2P',
        short_name: 'Halli Galli',
        description: 'Real-time P2P Card Game',
        theme_color: '#0c0a1a',
        background_color: '#0c0a1a',
        display: 'standalone',
        icons: []
      }
    })
  ],
  server: {
    host: true, // expose on local network for P2P testing
  },
})
