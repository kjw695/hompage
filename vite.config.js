// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite' // 👈 1. 이 줄이 있어야 함

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), // 👈 2. 이 줄도 반드시 있어야 함!
  ],
})