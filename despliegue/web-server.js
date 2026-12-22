// Sirve el frontend (dist) y reenvía /api y /files al backend. Sin dependencias.
const http = require('http'), fs = require('fs'), path = require('path');
const DIST = path.resolve(process.env.DIST), PORT = +process.env.PORT || 8170, API = +process.env.API_PORT || 8171;
const T = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.json':'application/json','.woff2':'font/woff2','.woff':'font/woff','.ttf':'font/ttf','.map':'application/json'};
const SEGURIDAD = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'strict-transport-security': 'max-age=31536000',
  'content-security-policy': "frame-ancestors 'none'; object-src 'none'; base-uri 'self'",
};

// Inicio de sesión, registro y recuperación: 30 peticiones cada 10 minutos por dirección.
const VENTANA = 10 * 60e3, MAXIMO = 30, visitas = new Map();
function demasiadas(ip) {
  const ahora = Date.now();
  let v = visitas.get(ip);
  if (!v || ahora > v.fin) visitas.set(ip, v = { n: 0, fin: ahora + VENTANA });
  return ++v.n > MAXIMO;
}
setInterval(() => { for (const [ip, v] of visitas) if (Date.now() > v.fin) visitas.delete(ip); }, 60e3).unref();

function cerrar(res, codigo, texto = '') {
  if (res.headersSent) return res.destroy();
  res.writeHead(codigo, { ...SEGURIDAD, 'content-type': 'text/plain; charset=utf-8' });
  res.end(texto);
}

http.createServer((req, res) => {
  let ruta;
  try { ruta = decodeURIComponent(req.url.split('?')[0]); } catch { return cerrar(res, 400, 'Dirección no válida'); }
  if (ruta.includes('\0')) return cerrar(res, 400, 'Dirección no válida');

  if (req.url.startsWith('/api/') || req.url.startsWith('/files/')) {
    // Cloudflare siempre pisa cf-connecting-ip; quien entra por la VPN comparte el cupo de su dirección.
    const ip = req.headers['cf-connecting-ip'] || req.socket.remoteAddress;
    if (/^\/api\/v1\/auth\//i.test(ruta) && demasiadas(ip)) return cerrar(res, 429, 'Demasiados intentos. Espera unos minutos');
    const p = http.request({ host: '127.0.0.1', port: API, path: req.url, method: req.method, headers: { ...req.headers, 'x-forwarded-proto': 'https' } }, r => {
      res.writeHead(r.statusCode, r.headers);
      r.on('error', () => res.destroy());
      r.pipe(res);
    });
    p.on('error', () => cerrar(res, 502, 'Backend no disponible'));
    req.on('error', () => p.destroy());
    req.pipe(p);
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return cerrar(res, 405);

  let f = path.join(DIST, ruta);
  if (f !== DIST && !f.startsWith(DIST + path.sep)) return cerrar(res, 403);
  fs.stat(f, (e, s) => {
    if (e || !s.isFile()) f = path.join(DIST, 'index.html');
    const fijo = f.startsWith(path.join(DIST, 'assets') + path.sep);
    const lectura = fs.createReadStream(f);
    lectura.on('error', () => cerrar(res, 404));
    lectura.on('open', () => {
      res.writeHead(200, { ...SEGURIDAD, 'content-type': T[path.extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': fijo ? 'public,max-age=31536000,immutable' : 'no-cache' });
      if (req.method === 'HEAD') { lectura.destroy(); return res.end(); }
      lectura.pipe(res);
    });
  });
}).listen(PORT, '127.0.0.1', () => console.log('movietrip web en', PORT));
