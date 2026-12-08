import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { getAsset, isSea } from 'node:sea';

const standalone = isSea();

const intervalMs = 1000;
const capacity = 60;
const history = [];
let sequence = 0;

function sample() {
  const lowPa = Math.round(101325 + 8 * Math.sin(sequence / 12));
  const differentialPa = Math.round(28 + 7 * Math.sin(sequence / 7) + 3 * Math.sin(sequence / 2.4) + Math.random() * 2);
  const highPa = lowPa + differentialPa;
  history.push({ timestamp: new Date().toISOString(), highPa, lowPa, differentialPa: highPa - lowPa });
  if (history.length > capacity) history.shift();
  sequence++;
}

const files = new Map(await Promise.all([
  ['/', 'index.html', 'text/html'],
  ['/dashboard.js', 'dashboard.js', 'text/javascript'],
  ['/styles.css', 'styles.css', 'text/css']
].map(async ([route, file, type]) => [route, {
  body: standalone ? getAsset(file, 'utf8') : await readFile(new URL(`./web/${file}`, import.meta.url)),
  type
}])));

sample();
setInterval(sample, intervalMs);

const port = standalone ? 0 : Number(process.env.PORT ?? 3000);
const host = standalone ? '127.0.0.1' : (process.env.HOST ?? '127.0.0.1');
const server = createServer((request, response) => {
  if (request.method !== 'GET') {
    response.writeHead(405, { Allow: 'GET' }).end();
    return;
  }
  const path = request.url.split('?')[0];
  response.setHeader('Cache-Control', 'no-store');
  if (path === '/api/readings') {
    response.writeHead(200, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ source: 'simulator', unit: 'Pa', intervalMs, capacity, readings: history }));
    return;
  }
  const file = files.get(path);
  if (!file) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': file.type + '; charset=utf-8' });
  response.end(file.body);
});
server.listen(port, host, () => {
  const url = `http://${host}:${server.address().port}`;
  console.log(`RHEA listening on ${url}`);
  if (!standalone) return;

  console.log('Keep this window open while using RHEA. Close it to stop the simulator.');
  if (process.platform === 'win32' && !process.argv.includes('--no-browser')) {
    execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], error => {
      if (error) console.log(`Open ${url} in your browser.`);
    });
  }
});
