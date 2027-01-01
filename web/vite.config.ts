import react from '@vitejs/plugin-react'
import { defineConfig, type ProxyOptions } from 'vite'

/** Arama önerisi (src/serit/oneri.ts): bu siteler tarayıcıdan sorulmaya izin vermez, sunucu sorar. Yol ve ölçütler sabittir, sayfadan yalnız yazılan söz gelir. */
const oneri = (target: string, yol: string): ProxyOptions => ({
  target,
  changeOrigin: true,
  rewrite: (p) => yol + encodeURIComponent(new URL(p, 'http://x').searchParams.get('q') ?? ''),
  configure: (v) => v.on('proxyReq', (r) => ['cookie', 'origin', 'referer'].forEach((b) => r.removeHeader(b))),
})
const GOOGLE = '/complete/search?client=firefox&hl=tr&ie=utf-8&oe=utf-8'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // her derleme yeni sürümdür: Başlangıç düzeni bununla kurulur (src/serit/ayar.ts)
  define: { __DERLEME__: JSON.stringify(String(Date.now())) },
  server: {
    proxy: {
      '/oneri/google': oneri('https://suggestqueries.google.com', GOOGLE + '&q='),
      '/oneri/youtube': oneri('https://suggestqueries.google.com', GOOGLE + '&ds=yt&q='),
      '/oneri/ddg': oneri('https://duckduckgo.com', '/ac/?type=list&q='),
    },
  },
})
