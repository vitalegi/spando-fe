import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import ui from '@nuxt/ui/vite'
import { serviceWorker } from './build/serviceWorker'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    ui({
      ui: {
        colors: { primary: 'rose', neutral: 'slate' },
      },
      // Tema chiaro o scuro secondo il sistema (classe `dark` su <html>, preferenza in localStorage `vueuse-color-scheme`);
      // la classe e' impostata prima dell'avvio da public/color-mode.js, per evitare il lampo di tema chiaro.
      colorMode: true,
      // Le icone usate (scansione dei sorgenti, collezione @iconify-json/lucide) sono incluse nella build:
      // nessuna richiesta all'API di Iconify a runtime, coerente con la CSP. La scansione di default non legge i
      // file .ts: qui servono anche quelli.
      icon: {
        clientBundle: {
          scan: {
            globInclude: ['src/**/*.{vue,ts}'],
            globExclude: ['node_modules', 'dist', '**/__tests__/**'],
          },
        },
      },
    }),
    // service worker con la cache dell'app per l'uso offline (eccezione allo stack comune), solo in build
    serviceWorker(fileURLToPath(new URL('./build/service-worker.js', import.meta.url))),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
    // Una sola copia di Vue, Pinia e Vue Router anche con i pacchetti @vitalegi collegati in locale (pnpm link).
    dedupe: ['vue', 'pinia', 'vue-router'],
  },
  server: {
    // il frontend chiama sempre /api, come in produzione: il proxy toglie il prefisso
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
})
