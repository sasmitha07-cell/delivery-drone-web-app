import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
  // All JS files are plain browser scripts (no ES module imports/exports)
  // Tell Vite not to analyze them as modules
  optimizeDeps: {
    exclude: ['app.js', 'api.js', 'products.js', 'send.js', 'track.js', 'router.js']
  },
  build: {
    rollupOptions: {
      input: {
        main:      resolve(__dirname, 'index.html'),
        login:     resolve(__dirname, 'login.html'),
        signup:    resolve(__dirname, 'signup.html'),
        cart:      resolve(__dirname, 'cart.html'),
        product:   resolve(__dirname, 'product.html'),
        track:     resolve(__dirname, 'track.html'),
        send:      resolve(__dirname, 'send.html'),
        dashboard: resolve(__dirname, 'dashboard.html'),
        profile:   resolve(__dirname, 'profile.html'),
      }
    }
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      }
    }
  }
})
