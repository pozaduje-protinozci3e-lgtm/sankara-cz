import fs from 'node:fs';
import path from 'node:path';

const HOST = 'sankara.cz';
const KEY = '5c8e9a4f2d1b7063a9f4c2e8b1d5a730';
const KEY_LOCATION = `https://${HOST}/${KEY}.txt`;
const SITEMAP_PATH = path.resolve('dist/sitemap-0.xml');

if (!fs.existsSync(SITEMAP_PATH)) {
  console.error('Chybí dist/sitemap-0.xml — nejprve spusťte `npm run build`.');
  process.exit(1);
}

const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
const urls = [...xml.matchAll(/<loc>(https:\/\/[^<]+)<\/loc>/g)].map((m) => m[1]);

if (!urls.length) {
  console.error('V sitemap-0.xml nebyly nalezeny žádné URL.');
  process.exit(1);
}

const payload = {
  host: HOST,
  key: KEY,
  keyLocation: KEY_LOCATION,
  urlList: urls,
};

console.log(`Odesílám ${urls.length} URL do IndexNow (Bing, DuckDuckGo, Seznam/Yandex)...`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify(payload),
});

const text = await res.text();
console.log(`IndexNow status: ${res.status} ${res.statusText}`);
if (text) console.log(text);
if (!res.ok) process.exit(1);
