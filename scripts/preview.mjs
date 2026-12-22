// Local fallback for development machines without installed Astro dependencies.
import { createServer } from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { spawn } from 'node:child_process';
import { catalogMarkup } from '../src/render.ts';

const read = path => readFileSync(path, 'utf8');
function page() {
  const books = readdirSync('src/editions').filter(name => name.endsWith('.json'))
    .map(name => JSON.parse(read('src/editions/' + name)))
    .sort((a,b) => Number(b.featured) - Number(a.featured) || b.publishDate.localeCompare(a.publishDate));
  const data = JSON.stringify(books).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');
  return read('src/pages/index.astro').split(/^---\s*$/m).at(-1)
    .replace('data-books={JSON.stringify(books)}', () => 'data-books="' + data + '"')
    .replace('<Fragment set:html={catalogMarkup(books)} />', () => catalogMarkup(books))
    .replace('</head>', '<link rel="stylesheet" href="/global.css"></head>')
    .replace('<script src="../store.ts">', '<script type="module" src="/store.ts">');
}

const types = {jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',avif:'image/avif',webp:'image/webp'};
const server = createServer((req,res) => {
  function send(mime, body, status = 200) {
    res.writeHead(status, {'Content-Type':mime,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
    res.end(body);
  }
  const path = req.url.split('?')[0];
  try {
    if (path === '/') return send('text/html; charset=utf-8', page());
    if (path === '/global.css') return send('text/css', read('src/styles/global.css').replace(/^[\s\S]*?:root/, ':root'));
    if (path === '/store.ts' || path === '/catalog.ts')
      return send('text/javascript', stripTypeScriptTypes(read('src' + path)));
    if (path === '/favicon.svg') return send('image/svg+xml',read('public/favicon.svg'));
    const cover = path.match(/^\/covers\/[\w-]+\.(jpg|jpeg|webp|png|avif)$/);
    if (cover) return send(types[cover[1]],readFileSync('public' + path));
    send('text/plain','Not found',404);
  } catch (error) {
    console.error(error);
    send('text/plain','Preview error. See the launcher window.',500);
  }
});
server.on('error', error => {
  if (error.code === 'EADDRINUSE' && !server.listening) {
    server.removeAllListeners('error');
    server.listen(0,'127.0.0.1');
  } else throw error;
});
server.on('listening', () => {
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  console.log('iBooky preview at ' + url + '   Refresh after edits. Press Ctrl+C to stop.');
  if (process.platform === 'win32' && !process.argv.includes('--no-open'))
    spawn('rundll32.exe',['url.dll,FileProtocolHandler',url],{windowsHide:true}).on('error',console.error);
});
server.listen(4321,'127.0.0.1');
