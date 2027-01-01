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
            urlPattern:
              /^https:\/\/.*\.supabase\.co\/storage\/v1\/object\/public\/.*\.(webp|png|jpg|jpeg|svg)(\?.*)?$/i,
            handler: "CacheFirst",
            options: {
              cacheName: "supabase-menu-images",
              expiration: {
                maxEntries: 200,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            }
          }]},
      includeAssets: ["cup.svg", "apple-touch-icon.png", "aba-logo.jpg", "acleda-logo.jpg"],
      manifest: {
        name: "NokorReach POS",
        short_name: "NokorReach POS",
        description: "Point of Sale app for cashiers",
        theme_color: "#ffffff",      
        background_color: "#ffffff",  
        display: "fullscreen",       
        orientation: "landscape",     
        start_url: "/",                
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
            purpose: "maskable",   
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
