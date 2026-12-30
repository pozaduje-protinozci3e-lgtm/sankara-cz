#!/usr/bin/env node
/**
 * Generátor souborných jednosvazkových PDF pro všech 10 vícesvazkových děl knihovny sankara.cz.
 *
 * - Strana 1: čistá plnostránková barevná obálka celého díla (z obrazky/Obálky knih/)
 * - Strana 2+: klikatelný Obsah po kapitolách a oddílech s 100 % přesnými čísly stran (2-průchodově)
 * - Každý soubor se uloží do `podklady/souborne-pdf/<id>-kompletni.pdf`.
 * - Pokud se vejde pod 24.5 MB (bezpečně pod limit 25 MiB Cloudflare Pages), uloží se rovnou i do `public/pdf/<id>-kompletni.pdf`.
 *
 * Použití:
 *   node scripts/generate-complete-pdfs.mjs bhagavadgita
 *   node scripts/generate-complete-pdfs.mjs
 */

import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { BOOKS } from './generate-epubs.mjs';
import { CHAPTERS } from './generate-pdfs.mjs';

const execFileAsync = promisify(execFile);

const DIST_DIR = path.resolve('dist');
const PDF_DIR = path.resolve('public/pdf');
const COMPLETE_PODKLADY_DIR = path.resolve('podklady/souborne-pdf');
const COVERS_DIR = path.resolve('obrazky/Obálky knih');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const CLOUDFLARE_SAFE_BYTES = Math.floor(24.5 * 1024 * 1024);

const TRADITION_DARK_COVERS = new Set([
  'drg-drsya-viveka',
  'pancadasi',
  'jivanmukti-viveka',
  'vedantasara',
  'naiskarmyasiddhi',
]);

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function extractMarkdownContent(html) {
  const marker = '<div class="sl-markdown-content">';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error('Could not find .sl-markdown-content in built HTML');
  let i = start + marker.length;
  let depth = 1;
  while (i < html.length && depth > 0) {
    const nextOpen = html.indexOf('<div', i);
    const nextClose = html.indexOf('</div>', i);
    if (nextClose === -1) break;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      i = nextOpen + 4;
    } else {
      depth--;
      if (depth === 0) return html.slice(start + marker.length, nextClose);
      i = nextClose + 6;
    }
  }
  throw new Error('Unclosed .sl-markdown-content div');
}

function stripBannerAndAnchors(fragment) {
  let out = fragment.replace(/<div class="pdf-edition-banner">[\s\S]*?<\/div>\s*<\/div>/g, '');
  out = out.replace(/<a class="sl-anchor-link"[\s\S]*?<\/a>/g, '');
  return out.trim();
}

function resolveBookCover(bookId) {
  const files = fs.existsSync(COVERS_DIR) ? fs.readdirSync(COVERS_DIR) : [];
  const match = files.find((f) => f.endsWith(`-${bookId}.jpg`));
  if (!match) {
    throw new Error(`Chybí JPG obálka pro "${bookId}" v ${COVERS_DIR}`);
  }
  let bgColor = '#ebd8b8';
  if (bookId === 'bhagavadgita') bgColor = '#fdf8ee';
  else if (bookId === 'brahmasutra') bgColor = '#441b17';
  else if (bookId.endsWith('-upanisad')) bgColor = '#153428';
  else if (TRADITION_DARK_COVERS.has(bookId)) bgColor = '#d4b17d';

  return { coverPath: path.join(COVERS_DIR, match), bgColor };
}

function extractDestinationPageNumbers(pdfPath) {
  const raw = fs.readFileSync(pdfPath).toString('latin1');
  const objMap = new Map();
  const objRe = /(\d+)\s+0\s+obj\b([\s\S]*?)endobj/g;
  let m;
  while ((m = objRe.exec(raw)) !== null) {
    const objNum = Number(m[1]);
    let body = m[2];
    const streamIdx = body.indexOf('stream');
    if (streamIdx !== -1) body = body.slice(0, streamIdx);
    objMap.set(objNum, body);
  }

  const pagesNodes = [];
  const referencedAsKid = new Set();
  for (const [objNum, body] of objMap.entries()) {
    if (/\/Type\s*\/Pages\b/.test(body)) {
      pagesNodes.push(objNum);
      const kidsM = body.match(/\/Kids\s*\[([\s\S]*?)\]/);
      if (kidsM) {
        for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R/g)) {
          referencedAsKid.add(Number(km[1]));
        }
      }
    }
  }
  const rootPagesObj = pagesNodes.find((n) => !referencedAsKid.has(n)) ?? pagesNodes[0];
  const orderedPageObjs = [];
  function walkPages(nodeNum) {
    const body = objMap.get(nodeNum);
    if (!body) return;
    if (/\/Type\s*\/Pages\b/.test(body)) {
      const kidsM = body.match(/\/Kids\s*\[([\s\S]*?)\]/);
      if (!kidsM) return;
      for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R/g)) {
        walkPages(Number(km[1]));
      }
    } else if (/\/Type\s*\/Page\b/.test(body)) {
      orderedPageObjs.push(nodeNum);
    }
  }
  if (rootPagesObj !== undefined) walkPages(rootPagesObj);
  const pageObjToNum = new Map(orderedPageObjs.map((objNum, idx) => [objNum, idx + 1]));

  const destPageMap = new Map();
  function resolveDestRefToPage(destStr) {
    const direct = destStr.match(/\[\s*(\d+)\s+0\s+R/);
    if (direct) return pageObjToNum.get(Number(direct[1])) || null;
    const ref = destStr.match(/^(\d+)\s+0\s+R$/);
    if (ref) {
      const targetBody = objMap.get(Number(ref[1])) || '';
      const tm = targetBody.match(/\[\s*(\d+)\s+0\s+R/);
      if (tm) return pageObjToNum.get(Number(tm[1])) || null;
    }
    return null;
  }

  for (const [, body] of objMap.entries()) {
    if (/\/Type\s*\/Catalog\b/.test(body)) {
      const destsRef = body.match(/\/Dests\s+(\d+)\s+0\s+R/);
      if (destsRef) {
        const destsBody = objMap.get(Number(destsRef[1])) || '';
        const pairRe = /\/(toc-[a-z0-9-]+)\s*(\[[^\]]*\]|\d+\s+0\s+R)/g;
        let pm;
        while ((pm = pairRe.exec(destsBody)) !== null) {
          const pNum = resolveDestRefToPage(pm[2].trim());
          if (pNum) destPageMap.set(pm[1], pNum);
        }
      }
    }
  }

  for (const [, body] of objMap.entries()) {
    if (!body.includes('/toc-')) continue;
    const pairRe = /\/(toc-[a-z0-9-]+)\s*(\[\s*\d+\s+0\s+R[^\]]*\])/g;
    let pm;
    while ((pm = pairRe.exec(body)) !== null) {
      const pNum = resolveDestRefToPage(pm[2].trim());
      if (pNum && !destPageMap.has(pm[1])) destPageMap.set(pm[1], pNum);
    }
  }

  return { destPageMap, totalPages: orderedPageObjs.length };
}

function safeDecode(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function registerInternalRoute(map, key, target) {
  if (!key) return;
  map.set(key, target);
  const decoded = safeDecode(key);
  if (decoded !== key) map.set(decoded, target);
}

function rewriteBodyLinks(html, internalMap) {
  return html.replace(/href="(\/[^"]*)"/g, (full, rawHref) => {
    const [rawPath, rawHash] = rawHref.split('#');
    const normPath = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
    const candidates = rawHash !== undefined
      ? [
          `${normPath}#${rawHash}`,
          `${normPath}#${safeDecode(rawHash)}`,
          `${rawPath}#${rawHash}`,
          `${rawPath}#${safeDecode(rawHash)}`,
        ]
      : [normPath, rawPath];

    for (const key of candidates) {
      const hit = internalMap.get(key);
      if (hit) return `href="${hit}"`;
    }
    // Fallback: pokud cíl vede na stránku uvnitř téže knihy (jen bez přesné kotvy), skoč na začátek oddílu
    if (rawHash !== undefined) {
      const pageHit = internalMap.get(normPath) || internalMap.get(rawPath);
      if (pageHit) return `href="${pageHit}"`;
    }
    return `href="https://sankara.cz${rawHref}"`;
  });
}

function prepareCompleteBook(book, chapterMap) {
  const tocEntries = [];
  const internalMap = new Map();
  let partCounter = 0;
  let verseRefCounter = 0;
  const rawChapters = [];

  book.chapterIds.forEach((chId, chIdx) => {
    const ch = chapterMap.get(chId);
    if (!ch) throw new Error(`Unknown chapterId "${chId}" in book "${book.id}"`);
    const chAnchor = `toc-c-${chIdx + 1}`;
    const chShortLabel = ch.footerLeft.replace(/\s*—\s*sankara\.cz\s*$/i, '').trim();

    tocEntries.push({
      id: chAnchor,
      title: chShortLabel,
      isChapter: true,
    });

    // Zaregistruj kořenovou cestu kapitoly (např. /kapitola-02/ nebo /brahmasutra/adhyaya-01/)
    if (ch.parts.length > 0) {
      const firstSlugParts = ch.parts[0].slug.split('/');
      if (firstSlugParts.length >= 2) {
        const chDir = `/${firstSlugParts.slice(0, -1).join('/')}/`;
        if (!internalMap.has(chDir)) registerInternalRoute(internalMap, chDir, `#${chAnchor}`);
      }
    }

    const partsHtml = ch.parts
      .map((part, pIdx) => {
        partCounter++;
        const pAnchor = `toc-p-${partCounter}`;
        tocEntries.push({
          id: pAnchor,
          title: part.sectionTitle,
          isChapter: false,
        });
        registerInternalRoute(internalMap, `/${part.slug}/`, `#${pAnchor}`);
        registerInternalRoute(internalMap, `/${part.slug}`, `#${pAnchor}`);

        const htmlPath = path.join(DIST_DIR, part.slug, 'index.html');
        if (!fs.existsSync(htmlPath)) throw new Error(`Missing built page: ${htmlPath}`);
        const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
        let content = stripBannerAndAnchors(extractMarkdownContent(rawHtml));

        // Každý <h2> dostane unikátní interní PDF kotvu ref-v-N a přemapuje původní webové ID
        const localIdMap = new Map();
        content = content.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (full, attrs, inner) => {
          verseRefCounter++;
          const refId = `ref-v-${verseRefCounter}`;
          const origIdMatch = attrs.match(/\sid="([^"]+)"/);
          if (origIdMatch) {
            const origId = origIdMatch[1];
            localIdMap.set(origId, `#${refId}`);
            registerInternalRoute(internalMap, `/${part.slug}/#${origId}`, `#${refId}`);
            registerInternalRoute(internalMap, `/${part.slug}#${origId}`, `#${refId}`);
          }
          const cleanedAttrs = attrs.replace(/\sid="[^"]*"/g, '');
          return `<h2 id="${refId}"${cleanedAttrs}>${inner}</h2>`;
        });

        // Přemapuj případné odkazy uvnitř téže stránky (href="#puvodni-id")
        if (localIdMap.size > 0) {
          content = content.replace(/href="#([^"]+)"/g, (m, h) => {
            const mapped = localIdMap.get(h) || localIdMap.get(safeDecode(h));
            return mapped ? `href="${mapped}"` : m;
          });
        }

        const breakClass = pIdx === 0 ? 'chapter-part' : 'chapter-part chapter-part-break';
        return `<section class="${breakClass}">
          <div id="${pAnchor}" class="part-divider">${escapeHtml(part.sectionTitle)}</div>
          ${content}
        </section>`;
      })
      .join('\n');

    const chBreak = chIdx === 0 ? '' : ' chapter-major-break';
    rawChapters.push(`<article class="major-chapter${chBreak}">
      <header id="${chAnchor}" class="book-header">
        <p class="book-eyebrow">${escapeHtml(ch.eyebrow)}</p>
        <h1 class="book-title">${escapeHtml(ch.title)}</h1>
        <p class="book-subtitle">${escapeHtml(ch.subtitle)}</p>
      </header>
      <p class="book-intro">${escapeHtml(ch.intro)}</p>
      ${partsHtml}
    </article>`);
  });

  // 2. průchod nad HTML: přepiš všechny relativní odkazy /... buď na lokální PDF kotvu (#...), nebo na živou https://sankara.cz/...
  const bodyHtml = rewriteBodyLinks(rawChapters.join('\n'), internalMap);

  return {
    bodyHtml,
    tocEntries,
  };
}

function buildCompleteHtml(book, customCss, coverInfo, prepared, pageMap = null) {
  const { bodyHtml, tocEntries } = prepared;
  const isDense = tocEntries.length > 42;
  const footerLeft = `${book.title} (souborné vydání) — sankara.cz`;

  const tocRows = tocEntries
    .map((e) => {
      const pageNum = pageMap && pageMap.get(e.id) ? String(pageMap.get(e.id)) : '0000';
      return `<a class="toc-row ${e.isChapter ? 'toc-row-chapter' : 'toc-row-part'}" href="#${e.id}">
        <span class="toc-title">${escapeHtml(e.title)}</span>
        <span class="toc-dots" aria-hidden="true"></span>
        <span class="toc-page">${pageNum}</span>
      </a>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="cs" data-theme="light">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(book.title)} — souborné vydání</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" />
  <style>
${customCss}

@page {
  size: A4 portrait;
  margin: 18mm 17mm 20mm 17mm;
  @bottom-left {
    content: "${footerLeft.replace(/"/g, '\\"')}";
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 8pt;
    color: #7c6a58;
    border-top: 0.5pt solid #e2d1b8;
    padding-top: 6pt;
    vertical-align: top;
  }
  @bottom-right {
    content: "Strana " counter(page) " z " counter(pages);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 8pt;
    color: #7c6a58;
    border-top: 0.5pt solid #e2d1b8;
    padding-top: 6pt;
    vertical-align: top;
  }
}

@page cover {
  size: A4 portrait;
  margin: 0;
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}

* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
html, body { margin: 0; padding: 0; background: #ffffff; color: #1f2421; font-family: var(--sl-font); }

.pdf-cover-page {
  page: cover;
  width: 210mm;
  height: 297mm;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${coverInfo.bgColor};
  break-after: page;
  page-break-after: always;
}
.pdf-cover-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.toc-front-page {
  break-after: page;
  page-break-after: always;
}
.book-header {
  padding-bottom: 9pt;
  border-bottom: 1.8pt solid #7c3f1d;
  margin-bottom: 10pt;
}
.book-eyebrow {
  font-family: var(--sl-font-ui);
  font-size: 7.8pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #8b4513;
  margin: 0 0 4pt;
}
.book-title {
  font-family: var(--sl-font-deva), var(--sl-font);
  font-size: 16.5pt;
  font-weight: 700;
  line-height: 1.26;
  color: #4a2511;
  margin: 0 0 4pt;
}
.book-subtitle {
  font-family: var(--sl-font);
  font-style: italic;
  font-size: 9.2pt;
  color: #5c4b3b;
  margin: 0;
}
.book-intro {
  font-family: var(--sl-font);
  font-size: 9pt;
  line-height: 1.56;
  color: #2b2118;
  margin: 0 0 12pt;
}
.pdf-toc-box {
  background: #fdfaf3;
  border: 0.8pt solid #e2d1b8;
  border-top: 2.5pt solid #7c3f1d;
  border-radius: 4pt;
  padding: 11pt 13pt 12pt;
}
.pdf-toc-heading {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0 0 8pt;
  padding-bottom: 5pt;
  border-bottom: 0.75pt solid #e2d1b8;
}
.pdf-toc-heading h2 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-family: var(--sl-font-ui);
  font-size: 9.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #4a2511;
}
.pdf-toc-hint {
  font-family: var(--sl-font-ui);
  font-size: 7.4pt;
  color: #7c6a58;
}
.pdf-toc-list {
  display: flex;
  flex-direction: column;
  gap: ${isDense ? '2pt' : '3.2pt'};
}
.toc-row {
  display: flex;
  align-items: baseline;
  gap: 5pt;
  text-decoration: none;
  color: #231d17;
  font-family: var(--sl-font);
  font-size: ${isDense ? '8.2pt' : '8.9pt'};
  line-height: ${isDense ? '1.3' : '1.38'};
  break-inside: avoid;
  page-break-inside: avoid;
}
.toc-row-chapter {
  margin-top: ${isDense ? '6pt' : '8pt'};
  padding-top: 3.5pt;
  border-top: 0.6pt solid #e2d1b8;
  font-family: var(--sl-font-ui);
  font-size: ${isDense ? '8.2pt' : '8.7pt'};
  font-weight: 700;
  color: #4a2511;
}
.toc-row-chapter:first-child {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
}
.toc-row-part {
  padding-left: 10pt;
  color: #3a2d22;
}
.toc-title { flex: 0 1 auto; }
.toc-dots {
  flex: 1 1 auto;
  min-width: 14pt;
  border-bottom: 0.8pt dotted #c8b397;
  transform: translateY(-2pt);
}
.toc-page {
  flex: 0 0 auto;
  font-family: var(--sl-font-ui);
  font-size: ${isDense ? '8pt' : '8.5pt'};
  font-weight: 700;
  color: #7c3f1d;
  min-width: 24pt;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.major-chapter.chapter-major-break {
  break-before: page;
  page-break-before: always;
}
.part-divider {
  font-family: var(--sl-font-ui);
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #7c3f1d;
  background: #fbf4ea;
  border: 0.75pt solid #e6d5c1;
  border-inline-start: 3.5pt solid #7c3f1d;
  padding: 5pt 10pt;
  border-radius: 3pt;
  margin: 14pt 0 10pt;
  break-after: avoid;
  page-break-after: avoid;
}
.chapter-part-break {
  break-before: page;
  page-break-before: always;
}
.chapter-part-break .part-divider { margin-top: 0; }
.sl-markdown-content { width: 100%; }
.sl-markdown-content .starlight-aside { display: block; }
  </style>
</head>
<body>
  <section class="pdf-cover-page" aria-label="Titulní obálka">
    <img class="pdf-cover-img" src="/cover.jpg" alt="${escapeHtml(book.title)}" />
  </section>

  <section class="toc-front-page" aria-label="Obsah souborného vydání">
    <header class="book-header">
      <p class="book-eyebrow">${escapeHtml(book.pillar)} · Souborné jednosvazkové vydání · sankara.cz</p>
      <h1 class="book-title">${escapeHtml(book.title)}</h1>
      <p class="book-subtitle">${escapeHtml(book.subtitle)} · ${escapeHtml(book.author)}</p>
    </header>
    <p class="book-intro">
      Kompletní jednosvazková studijní edice z digitální knihovny <strong>sankara.cz</strong> ve sjednoceném <strong>FORMÁTU 4</strong>. Všechny položky v obsahu níže jsou živé odkazy — kliknutím na kapitolu, oddíl nebo číslo strany skočíte přímo na příslušné místo v textu.
    </p>
    <nav class="pdf-toc-box">
      <div class="pdf-toc-heading">
        <h2>Obsah souborného vydání</h2>
        <span class="pdf-toc-hint">Kliknutím na řádek nebo číslo strany skočíte přímo na oddíl</span>
      </div>
      <div class="pdf-toc-list">
        ${tocRows}
      </div>
    </nav>
  </section>

  <main class="sl-markdown-content">
    ${bodyHtml}
  </main>
</body>
</html>`;
}

async function printPdfWithChrome(port, outPdf, tmpProfile) {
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
      '--virtual-time-budget=6000',
      `--print-to-pdf=${outPdf}`,
      `http://127.0.0.1:${port}/`,
    ],
    { timeout: 300000 }
  );
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) throw new Error('Missing dist/ directory. Run `npm run build` first.');
  fs.mkdirSync(PDF_DIR, { recursive: true });
  fs.mkdirSync(COMPLETE_PODKLADY_DIR, { recursive: true });

  const customCss = fs.readFileSync(path.resolve('src/styles/custom.css'), 'utf-8');
  const chapterMap = new Map(CHAPTERS.map((c) => [c.id, c]));
  const multiBooks = BOOKS.filter((b) => b.chapterIds.length > 1);

  const filterArgs = process.argv.slice(2);
  const targets = filterArgs.length ? multiBooks.filter((b) => filterArgs.includes(b.id)) : multiBooks;
  if (!targets.length) {
    throw new Error(`Neznámé ID díla (${filterArgs.join(', ')}). Vícesvazková díla: ${multiBooks.map((b) => b.id).join(', ')}`);
  }

  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'sankara-complete-pdf-'));
  let activeHtml = '';
  let activeCoverBuf = Buffer.alloc(0);
  const server = http.createServer((req, res) => {
    if (req.url === '/cover.jpg') {
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': activeCoverBuf.length });
      res.end(activeCoverBuf);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(activeHtml);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  try {
    for (const book of targets) {
      const coverInfo = resolveBookCover(book.id);
      activeCoverBuf = fs.readFileSync(coverInfo.coverPath);
      const prepared = prepareCompleteBook(book, chapterMap);
      const pdfName = `${book.id}-kompletni.pdf`;
      const outPodklady = path.join(COMPLETE_PODKLADY_DIR, pdfName);
      const outPublic = path.join(PDF_DIR, pdfName);
      const pass1Pdf = path.join(tmpProfile, 'pass1.pdf');

      // 1. průchod
      activeHtml = buildCompleteHtml(book, customCss, coverInfo, prepared, null);
      await printPdfWithChrome(port, pass1Pdf, tmpProfile);
      const { destPageMap, totalPages } = extractDestinationPageNumbers(pass1Pdf);

      // 2. průchod s přesnými čísly stran
      activeHtml = buildCompleteHtml(book, customCss, coverInfo, prepared, destPageMap);
      await printPdfWithChrome(port, outPodklady, tmpProfile);

      const bytes = fs.statSync(outPodklady).size;
      const mb = (bytes / 1024 / 1024).toFixed(2);
      const resolved = prepared.tocEntries.filter((e) => destPageMap.has(e.id)).length;
      if (fs.existsSync(outPublic)) fs.unlinkSync(outPublic);

      console.log(
        `✅ ${pdfName}: ${totalPages} stran · ${mb} MB · obsah ${resolved}/${prepared.tocEntries.length} přesných stran -> podklady/souborne-pdf/ (distribuce: GitHub Releases & Archive.org)`
      );
    }
  } finally {
    server.close();
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
