// frontend/vite.config.ts
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'path'

export default defineConfig(({ mode }) => {
  // Load env file – BẮT BUỘC PHẢI CÓ DÒNG NÀY ĐỂ VITE ĐỌC .env +
  const env = loadEnv(mode, process.cwd(), '')

  // IN RA ĐỂ THẤY NGAY TRONG TERMINAL KHI CHẠY npm run dev
  console.log('VITE_API_URL:', env.VITE_API_URL || 'CHƯA CÓ .env – ĐANG DÙNG DEFAULT')

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        manifest: {
          name: 'Quản Lý Chi Tiêu Cá Nhân',
          short_name: 'QLCTCN',
          description: 'Phần mềm quản lý chi tiêu cá nhân hiện đại và tiện lợi',
          theme_color: '#3b82f6',
          background_color: '#ffffff',
          display: 'standalone',
          display_override: ['standalone'],
          orientation: 'portrait-primary',
          scope: '/',
          start_url: '/',
          icons: [
            {
              src: '/image/logomeme.png',
              sizes: '432x432',
              type: 'image/png',
              purpose: 'any'
            }
          ],
          shortcuts: [
            {
              name: 'Thêm giao dịch',
              short_name: 'Thêm',
              description: 'Thêm giao dịch mới',
              url: '/transactions?action=add',
              icons: [{ src: '/image/logomeme.png', sizes: '432x432' }]
            },
            {
              name: 'Xem báo cáo',
              short_name: 'Báo cáo',
              description: 'Xem báo cáo chi tiêu',
              url: '/reports',
              icons: [{ src: '/image/logomeme.png', sizes: '432x432' }]
            }
          ]
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,webp,svg,woff2}'],
          globIgnores: ['**/image/banner-gioi-thieu.png'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/api\./i,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                expiration: {
                  maxEntries: 50,
                  maxAgeSeconds: 60 * 60 * 24 // 24 hours
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /\.(?:png|jpg|jpeg|svg|gif|webp)$/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'images-cache',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
                }
              }
            }
          ]
        },
        devOptions: {
          enabled: false,
          type: 'module',
          navigateFallback: 'index.html'
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      host: true,
      watch: {
        usePolling: true,   // Thêm dòng này để Vite watch file tốt hơn trong Docker
      },
      // Bonus: Tăng thời gian timeout nếu mạng chậm hoặc Docker
      hmr: {
        overlay: true,
      },
    },
  }
})
