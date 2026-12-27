// Dependency-free local server. Run with node serve.js.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.jpg':'image/jpeg', '.mp4':'video/mp4' };
http.createServer((req, res) => {
  let name;
  try { name = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
  catch { res.writeHead(400).end('Bad request'); return; }
  if (name === '/') name = '/index.html';
  const file = path.resolve(__dirname, '.' + name);
  const relative = path.relative(__dirname, file);
  const type = types[path.extname(file)];
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative) || !type) {
    res.writeHead(404).end('Not found'); return;
  }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type':type, 'X-Content-Type-Options':'nosniff' });
    res.end(data);
  });
}).listen(Number(process.env.PORT) || 8080, '127.0.0.1', () => console.log('Open http://localhost:' + (process.env.PORT || 8080)));
