import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import vue from '@vitejs/plugin-vue'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    laravel({ input: ['resources/js/app.css', 'resources/js/app.js', 'resources/js/external.js'], refresh: true }),
    vue(),
    tailwind(),
  ],
})