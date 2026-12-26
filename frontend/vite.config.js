import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function seoMetaAndFilesPlugin(siteUrl, gscToken) {
  return {
    name: 'seo-meta-and-files-plugin',
    transformIndexHtml(html) {
      const token = (gscToken || '').trim();
      if (!token) return html;
      return html.replace(
        '</head>',
        `    <meta name="google-site-verification" content="${token}" />\n  </head>`
      );
    },
    closeBundle() {
      const normalized = (siteUrl || '').trim().replace(/\/+$/, '');
      if (!normalized) return;

      const distDir = path.resolve(process.cwd(), 'dist');
      const sitemapPath = path.join(distDir, 'sitemap.xml');
      const robotsPath = path.join(distDir, 'robots.txt');

      if (fs.existsSync(sitemapPath)) {
        const xml = fs.readFileSync(sitemapPath, 'utf8');
        fs.writeFileSync(
          sitemapPath,
          xml.replace(/<loc>(\/[^<]*)<\/loc>/g, `<loc>${normalized}$1</loc>`)
        );
      }

      if (fs.existsSync(robotsPath)) {
        const robots = fs.readFileSync(robotsPath, 'utf8');
        if (!robots.includes('Sitemap:')) {
          fs.writeFileSync(
            robotsPath,
            `${robots.trimEnd()}\nSitemap: ${normalized}/sitemap.xml\n`
          );
        }
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const basePath = (env.VITE_BASE_PATH || '/').trim() || '/';

  return {
    base: basePath,
    plugins: [
      react(),
      seoMetaAndFilesPlugin(env.VITE_SITE_URL, env.VITE_GSC_VERIFICATION),
    ],
    server: {
      port: 5173,
      open: false,
    },
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/tests/setup.js',
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalized = id.replace(/\\/g, '/');
            if (
              normalized.includes('/node_modules/react/') ||
              normalized.includes('/node_modules/react-dom/') ||
              normalized.includes('/node_modules/scheduler/') ||
              normalized.includes('/node_modules/react-router')
            ) {
              return 'react-vendor';
            }
            if (normalized.includes('/node_modules/framer-motion/')) {
              return 'motion';
            }
            if (normalized.includes('/node_modules/lucide-react/')) {
              return 'icons';
            }
            return undefined;
          },
        },
      },
    },
  };
});
