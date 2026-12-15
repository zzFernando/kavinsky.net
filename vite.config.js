import { defineConfig } from 'vite';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

// In dev, serve public/<dir>/index.html for /<dir> and /<dir>/ (Firebase does the same in production).
const publicDirs = {
  name: 'public-dir-index',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query = ''] = req.url.split('?');
      const dir = path.replace(/^\/+|\/+$/g, '');
      if (dir && !dir.includes('.') && existsSync(resolve('public', dir, 'index.html'))) {
        req.url = `/${dir}/index.html${query ? `?${query}` : ''}`;
      }
      next();
    });
  },
};

export default defineConfig({
  plugins: [publicDirs],
  build: { outDir: 'dist', assetsDir: 'static' },
});
