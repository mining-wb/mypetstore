import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import path from 'path'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react({
      jsxImportSource: 'react',
    }),
  ],
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
      },
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    historyApiFallback: {
      rewrites: [
        // 处理对源文件的直接请求，重定向到index.html
        { from: /^\/src\/.*/, to: '/index.html' },
        // 兜底的重写规则
        { from: /.*/, to: '/index.html' },
      ],
    },
    proxy: {
      // API请求路径
      '/account/login': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/account/get_loginin_account_info': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/account/update': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/auth': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/api': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/catalog': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/cart': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/order': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: 'localhost',
        withCredentials: true,
      },
      '/GET': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
      },
      '/POST': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
      },
      '/PUT': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
      },
      '/DELETE': {
        target: 'http://localhost:8088',
        changeOrigin: true,
        secure: false,
      }
    },
  },
  build: {
    sourcemap: true,
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
          antd: ['antd', '@ant-design/icons'],
        },
      },
    },
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-router-dom', 'antd', '@ant-design/icons'],
  },
})
