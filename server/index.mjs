import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApiHandler, resolveRequestUrl } from './app.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 8787);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
};

function serveStatic(reqPath, res) {
  if (!fs.existsSync(DIST_DIR)) {
    res.writeHead(404);
    res.end('Frontend not built yet. Run npm run build.');
    return;
  }
  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  let target = path.join(DIST_DIR, safePath);
  if (!target.startsWith(DIST_DIR) || !fs.existsSync(target) || fs.statSync(target).isDirectory()) {
    target = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(target);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
  });
  fs.createReadStream(target).pipe(res);
}

const handleApiRequest = createApiHandler(process.env);

const server = http.createServer(async (req, res) => {
  const { url } = resolveRequestUrl(req);
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
    return handleApiRequest(req, res);
  }
  return serveStatic(url.pathname, res);
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`[Cyberzi Server] Listening on http://0.0.0.0:${PORT}`);
});
