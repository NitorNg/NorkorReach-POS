import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins:
   [react(),
    tailwindcss(),
    VitePWA({
      registerType:"autoUpdate",
      devOptions: {
        enabled: true,},
      workbox: {
        runtimeCaching: [
          {
            // 1. Only intercept Supabase Storage image URLs (never /rest/v1/ database calls)
            urlPattern:
              /^https:\/\/.*\.supabase\.co\/storage\/v1\/object\/public\/.*\.(webp|png|jpg|jpeg|svg)(\?.*)?$/i,
  
            // 2. Serve from Cache Storage first; only hit Supabase on a cache miss
            handler: "CacheFirst",
            options: {
              cacheName: "supabase-menu-images",
              // 3. Cap cache size and lifetime so browser storage stays clean
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
              // 4. Allow both normal 200 responses and opaque (0) cross-origin image responses
              cacheableResponse: {
                statuses: [0, 200],
              },
            }
          }]},
      includeAssets: ["cup.svg", "apple-touch-icon.png"],
      manifest: {
        name: "NokorReach POS",
        short_name: "NokorReach POS",
        description: "Point of Sale app for cashiers",
        theme_color: "#ffffff",        // Match your app's header/status bar color
        background_color: "#ffffff",   // Splash screen background color
        display: "fullscreen",         // Hides browser URL bar so it feels like a native app
        orientation: "landscape",      // Optional: remove or use "any" if cashiers rotate tablets
        start_url: "/",                // Opens directly to your OrderDashboard route
        scope: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",   // Lets Android crop the icon cleanly to circles/squircles
          },
        ],
      },
        })],
    server:{
      hmr:{
        overlay: false
      },
      allowedHosts: true
    }

})
