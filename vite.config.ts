import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: [
        'icons/apple-touch-icon.png',
        'assets/board-pond-bg.jpg',
        'assets/stage-bg.jpg',
      ],
      manifest: {
        name: 'Eng Crossword — 英文填字學習遊戲',
        short_name: 'Eng Crossword',
        description:
          '輕鬆有趣的英文單字交叉填字學習小遊戲，支援單人闖關與雙人輪流對戰',
        theme_color: '#0f514a',
        background_color: '#0b3b36',
        display: 'standalone',
        orientation: 'portrait',
        start_url: '/',
        icons: [
          {
            src: '/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,jpg,png,svg,ico,webmanifest}'],
      },
    }),
  ],
  test: {
    environment: 'node',
    globals: false,
    exclude: ['node_modules', 'dist', '.worktrees/**'],
  },
});
