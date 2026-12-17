import fs from 'node:fs';
import path from 'node:path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function devPlaceholderAssetsPlugin() {
  const devAssetDir = process.env.VITE_DEV_ASSET_DIR;
  if (!devAssetDir) return null;

  const resolvedBase = path.resolve(devAssetDir);
  const publicDir = path.resolve(import.meta.dirname, 'public');
  const mimeTypes = {
    '.glb': 'model/gltf-binary',
    '.webp': 'image/webp',
    '.json': 'application/json'
  };

  return {
    name: 'nerve-dev-placeholder-assets',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || (req.method !== 'GET' && req.method !== 'HEAD')) {
          return next();
        }
        const pathname = req.url.split('?')[0];
        if (!pathname.startsWith('/models/') && !pathname.startsWith('/textures/')) {
          return next();
        }
        const rel = pathname.replace(/^\/+/, '');
        const realPublicPath = path.resolve(publicDir, rel);
        if (realPublicPath.startsWith(publicDir + path.sep) && fs.existsSync(realPublicPath)) {
          return next();
        }
        const fallbackPath = path.resolve(resolvedBase, rel);
        if (!fallbackPath.startsWith(resolvedBase + path.sep) || !fs.existsSync(fallbackPath)) {
          return next();
        }
        const ext = path.extname(fallbackPath).toLowerCase();
        res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
        res.setHeader('Cache-Control', 'no-store');
        if (req.method === 'HEAD') {
          res.statusCode = 200;
          return res.end();
        }
        fs.createReadStream(fallbackPath).pipe(res);
      });
    }
  };
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    devPlaceholderAssetsPlugin()
  ].filter(Boolean),
  server: {
    port: 5173,
    strictPort: false
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    chunkSizeWarningLimit: 900
  }
});
