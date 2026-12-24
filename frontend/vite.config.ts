import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiBaseUrl = (env.VITE_API_BASE_URL || 'https://localhost:7060').replace(/\/$/, '');

  return {
    plugins: [react()],
    // يسمح بالنشر على مسار فرعي (GitHub Pages: /FirstApi/) بدون كسر مسارات الأصول
    base: env.VITE_BASE_PATH || '/',
    server: {
      port: 5173,
      // في التطوير نمرّر /api عبر Vite بدل ما المتصفح يطلب الـ API مباشرة،
      // علشان الباك-إند لا يحتوي على CORS ولا نحتاج نعدّله.
      proxy: {
        '/api': {
          target: apiBaseUrl,
          changeOrigin: true,
          secure: false, // شهادة localhost الذاتية
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: apiBaseUrl,
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
