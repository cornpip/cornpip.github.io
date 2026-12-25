// Serves the blog's existing assets/img at /assets/img without copying it here.
import { createReadStream, statSync } from 'node:fs';
import { cp } from 'node:fs/promises';
import { extname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../../assets/img', import.meta.url));
const types = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml' };

export const blogAssets = () => ({
  name: 'blog-assets',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use((req, res, next) => {
        const path = decodeURIComponent((req.originalUrl ?? req.url).split('?')[0]);
        if (!path.startsWith('/assets/img/')) return next();
        const file = join(source, path.slice('/assets/img/'.length));
        if (!file.startsWith(source + sep) || !statSync(file, { throwIfNoEntry: false })?.isFile()) return next();
        res.setHeader('Content-Type', types[extname(file).toLowerCase()] ?? 'application/octet-stream');
        createReadStream(file).pipe(res);
      });
    },
    'astro:build:done': ({ dir }) => cp(source, fileURLToPath(new URL('assets/img', dir)), { recursive: true }),
  },
});
