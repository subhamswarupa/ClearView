import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

function newsApiPlugin() {
  return {
    name: 'clearview-news-api',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (req.url && req.url.startsWith('/api/intelligence/news')) {
          try {
            const { handleNewsApi } = await import('./server/apiRouter.js');
            return handleNewsApi(req, res, next);
          } catch (err) {
            console.error('[News API Plugin Error]', err);
            next();
          }
        } else {
          next();
        }
      });
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), newsApiPlugin()],
  server: {
    port: 3000,
    host: true
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          recharts: ['recharts'],
          framer: ['framer-motion'],
          lucide: ['lucide-react']
        }
      }
    }
  }
});

