import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const PORT = Number(process.env.PORT) || 4173;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function redirect(res, location) {
  res.writeHead(301, { Location: location, 'Cache-Control': 'no-store' });
  res.end();
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let path = decodeURIComponent(url.pathname);

    // Canonical redirects: one URL per page, no duplicate entry points.
    if (path.endsWith('/index.html') && path !== '/index.html') {
      return redirect(res, path.slice(0, -'index.html'.length) + url.search);
    }
    if (path === '/index.html') {
      return redirect(res, '/' + url.search);
    }
    if (!path.endsWith('/') && !extname(path)) {
      const asDir = join(ROOT, path);
      const st = await stat(asDir).catch(() => null);
      if (st?.isDirectory()) {
        return redirect(res, path + '/' + url.search);
      }
    }

    if (path.endsWith('/')) path += 'index.html';
    const safe = normalize(join(ROOT, path));
    if (!safe.startsWith(ROOT)) throw new Error('traversal');
    const body = await readFile(safe);
    res.writeHead(200, {
      'Content-Type': MIME[extname(safe)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  } catch {
    try {
      const body = await readFile(join(ROOT, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
    }
  }
});

server.listen(PORT, () => {
  console.log(`LootLens dev server → http://localhost:${PORT}`);
});
