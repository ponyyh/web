import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';

const host = '127.0.0.1';
const port = Number(process.env.PORT ?? 0);
const track = 'pink-floyd-marooned-official-music-video-hd.mp3';
const files = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/scene.js', ['scene.js', 'text/javascript; charset=utf-8']],
  ['/ui.js', ['ui.js', 'text/javascript; charset=utf-8']],
  ['/essays-data.js', ['essays-data.js', 'text/javascript; charset=utf-8']],
  ['/music.js', ['music.js', 'text/javascript; charset=utf-8']],
  ['/projects-demo.js', ['projects-demo.js', 'text/javascript; charset=utf-8']],
  ['/assets/favicon.svg', ['assets/favicon.svg', 'image/svg+xml']],
  ['/assets/math-plates/project.webp', ['assets/math-plates/project.webp', 'image/webp']],
  ['/assets/math-plates/essay.webp', ['assets/math-plates/essay.webp', 'image/webp']],
  ['/assets/math-plates/about.webp', ['assets/math-plates/about.webp', 'image/webp']],
  ['/assets/math-plates/tools.webp', ['assets/math-plates/tools.webp', 'image/webp']],
  ['/assets/essays/product-ai.webp', ['assets/essays/product-ai.webp', 'image/webp']],
  ['/assets/essays/design.webp', ['assets/essays/design.webp', 'image/webp']],
  ['/assets/project-covers/kelai.webp', ['assets/project-covers/kelai.webp', 'image/webp']],
  ['/assets/project-covers/eval.webp', ['assets/project-covers/eval.webp', 'image/webp']],
  ['/assets/project-covers/autoip.webp', ['assets/project-covers/autoip.webp', 'image/webp']],
  ['/assets/project-covers/allinone.webp', ['assets/project-covers/allinone.webp', 'image/webp']],
  ['/assets/project-covers/3meals.webp', ['assets/project-covers/3meals.webp', 'image/webp']],
  ['/assets/tools/claude.svg', ['assets/tools/claude.svg', 'image/svg+xml']],
  ['/assets/tools/deepseek.svg', ['assets/tools/deepseek.svg', 'image/svg+xml']],
  ['/assets/tools/gemini.png', ['assets/tools/gemini.png', 'image/png']],
  ['/assets/tools/perplexity.svg', ['assets/tools/perplexity.svg', 'image/svg+xml']],
  ['/demos/eval.html', ['demos/eval.html', 'text/html; charset=utf-8']],
  ['/demos/autoip.html', ['demos/autoip.html', 'text/html; charset=utf-8']],
  ['/demos/hubmark.html', ['demos/hubmark.html', 'text/html; charset=utf-8']],
  ['/demos/3meals.html', ['demos/3meals.html', 'text/html; charset=utf-8']],
  [`/${track}`, [track, 'audio/mpeg']],
]);

function parseRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === '' && match[2] === '')) return null;
  let start;
  let end;
  if (match[1] === '') {
    const suffix = Number(match[2]);
    if (!suffix) return null;
    start = Math.max(size - suffix, 0);
    end = size - 1;
  } else {
    start = Number(match[1]);
    end = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  }
  if (!Number.isFinite(start) || !Number.isFinite(end) || start > end || start >= size) return null;
  return { start, end };
}

const server = createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const entry = files.get(req.url.split('?')[0]);
  if (!entry) {
    res.writeHead(404).end();
    return;
  }
  const [name, type] = entry;
  const url = new URL(name, import.meta.url);
  try {
    if (type === 'audio/mpeg') {
      const { size } = await stat(url);
      const headers = { 'Content-Type': type, 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
      const range = req.headers.range ? parseRange(req.headers.range, size) : null;
      if (req.headers.range && !range) {
        res.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
        return;
      }
      res.writeHead(range ? 206 : 200, range
        ? { ...headers, 'Content-Range': `bytes ${range.start}-${range.end}/${size}`, 'Content-Length': range.end - range.start + 1 }
        : { ...headers, 'Content-Length': size });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      const stream = createReadStream(url, range ?? undefined);
      stream.on('error', () => res.destroy());
      res.on('close', () => stream.destroy());
      stream.pipe(res);
      return;
    }
    const data = await readFile(url);
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(req.method === 'HEAD' ? undefined : data);
  } catch (error) {
    console.error(error.message);
    res.writeHead(500).end();
  }
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE' && port !== 0) server.listen(0, host);
  else {
    console.error(error.message);
    process.exitCode = 1;
  }
});
server.on('listening', () => console.log(`http://${host}:${server.address().port}`));
server.listen(port, host);
