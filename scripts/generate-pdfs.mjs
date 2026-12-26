import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const DIST_DIR = path.resolve('dist');
const PDF_DIR = path.resolve('public/pdf');
const PODKLADY_DIR = path.resolve('podklady');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const PARTS = [
  { slug: '01-verse-01-10', pdf: 'bhagavadgita-02-01-verse-01-10.pdf' },
  { slug: '02-upodghata', pdf: 'bhagavadgita-02-02-upodghata.pdf' },
  { slug: '03-verse-11-20', pdf: 'bhagavadgita-02-03-verse-11-20.pdf' },
  { slug: '04-verse-21-30', pdf: 'bhagavadgita-02-04-verse-21-30.pdf' },
  { slug: '05-verse-31-40', pdf: 'bhagavadgita-02-05-verse-31-40.pdf' },
  { slug: '06-verse-41-50', pdf: 'bhagavadgita-02-06-verse-41-50.pdf' },
  { slug: '07-verse-51-60', pdf: 'bhagavadgita-02-07-verse-51-60.pdf' },
  { slug: '08-verse-61-72', pdf: 'bhagavadgita-02-08-verse-61-72.pdf' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.json': 'application/json',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let filePath = path.join(DIST_DIR, reqPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      }
      if (!fs.existsSync(filePath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Missing dist/ directory. Run `npm run build` first.');
  }
  if (!fs.existsSync(CHROME)) {
    throw new Error(`Google Chrome not found at: ${CHROME}`);
  }
  fs.mkdirSync(PDF_DIR, { recursive: true });
  fs.mkdirSync(PODKLADY_DIR, { recursive: true });

  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'sankara-chrome-'));
  const { server, port } = await startStaticServer();
  try {
    for (const part of PARTS) {
      const url = `http://127.0.0.1:${port}/kapitola-02/${part.slug}/`;
      const outPdf = path.join(PDF_DIR, part.pdf);
      const podkladyPdf = path.join(PODKLADY_DIR, part.pdf);
      await execFileAsync(
        CHROME,
        [
          '--headless=new',
          `--user-data-dir=${tmpProfile}`,
          '--disable-gpu',
          '--no-first-run',
          '--no-default-browser-check',
          '--no-pdf-header-footer',
          '--run-all-compositor-stages-before-draw',
          '--virtual-time-budget=3000',
          `--print-to-pdf=${outPdf}`,
          url,
        ],
        { timeout: 30000 }
      );
      fs.copyFileSync(outPdf, podkladyPdf);
      const sizeKb = Math.round(fs.statSync(outPdf).size / 1024);
      console.log(`Generated ${part.pdf} (${sizeKb} KB) -> public/pdf/ & podklady/`);
    }
  } finally {
    server.close();
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
