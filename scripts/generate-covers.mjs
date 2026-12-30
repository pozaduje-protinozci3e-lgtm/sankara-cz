#!/usr/bin/env node
/**
 * Generátor 12 individuálních smaragdově-zlatých SVG obálek pro Upanišady (public/images/)
 * a export všech 48 tiskově ostrých knižních JPG obálek do složky `obrazky/Obálky knih/`.
 *
 * Použití:
 *   node scripts/generate-covers.mjs
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { BOOKS } from './generate-epubs.mjs';

const execFileAsync = promisify(execFile);
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IMAGES_DIR = path.resolve('public/images');
const OUT_COVERS_DIR = path.resolve('obrazky/Obálky knih');

export const UPANISHAD_COVERS = [
  {
    id: 'isavasya-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ŚUKLA-YAJURVEDA',
    titleLine1: 'ĪŚĀVĀSYA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Vše prostoupeno Pánem',
    devanagari: 'ईशावास्योपनिषत्',
    devaSize: 16.5,
    motto: 'Īśāvāsyam idaṃ sarvam',
    meta: 'Śānti-pāṭha · Předmluva · 18 manter',
  },
  {
    id: 'kena-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · SĀMAVEDA',
    titleLine1: 'KENA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Kým je vedena mysl',
    devanagari: 'केनोपनिषत्',
    devaSize: 21,
    motto: 'Keneṣitaṃ patati preṣitaṃ manaḥ',
    meta: '4 khaṇḍy · 35 manter · Uma Haimavatī',
  },
  {
    id: 'katha-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · KṚṢṆA-YAJURVEDA',
    titleLine1: 'KAṬHA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Rozhovor Načikéty se Smrtí',
    devanagari: 'कठोपनिषत्',
    devaSize: 21,
    motto: 'Uttiṣṭhata jāgrata · Śreyas a preyas',
    meta: '2 Adhyāye · 6 vallī · 119 manter',
  },
  {
    id: 'prasna-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ATHARVAVEDA',
    titleLine1: 'PRAŚNA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Šest otázek mudrci Pippaládovi',
    devanagari: 'प्रश्नोपनिषत्',
    devaSize: 20,
    motto: 'Prāṇa · Praṇava Oṃ · Ṣoḍaśakala-puruṣa',
    meta: '6 Praśn (otázek) · 67 manter',
  },
  {
    id: 'mundaka-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ATHARVAVEDA',
    titleLine1: 'MUṆḌAKA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Vyšší poznání (Parā vidyā)',
    devanagari: 'मुण्डकोपनिषत्',
    devaSize: 19,
    motto: 'Satyam eva jayate · Brahmavid brahmaiva',
    meta: '3 Muṇḍaky · 6 khaṇḍ · 64 manter',
  },
  {
    id: 'mandukya-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ATHARVAVEDA',
    titleLine1: 'MĀṆḌŪKYA',
    titleLine2: 'UPANIṢAD & KĀRIKĀ',
    subtitle: 'Tři stavy, Turīya a Gauḍapāda-kārikā',
    devanagari: 'माण्डूक्योपनिषत्',
    devaSize: 16.5,
    motto: 'Ayam ātmā brahma · Oṃ & Ajātavāda',
    meta: '12 manter · 215 veršů Gauḍapāda-kāriky',
  },
  {
    id: 'taittiriya-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · KṚṢṆA-YAJURVEDA',
    titleLine1: 'TAITTIRĪYA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Pět obalů a blaženost Brahman',
    devanagari: 'तैत्तिरीयोपनिषत्',
    devaSize: 16.5,
    motto: 'Satyaṃ jñānam anantaṃ brahma',
    meta: '3 Vallī · Śikṣā · Brahmānanda · Bhṛgu',
  },
  {
    id: 'aitareya-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ṚGVEDA',
    titleLine1: 'AITAREYA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Stvoření, tři zrození a čiré Vědomí',
    devanagari: 'ऐतरेयोपनिषत्',
    devaSize: 19,
    motto: 'Prajñānaṃ brahma',
    meta: '3 Adhyāye · 5 khaṇḍ · 33 manter',
  },
  {
    id: 'chandogya-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · SĀMAVEDA',
    titleLine1: 'CHĀNDOGYA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Velká Upanišada Sámavédy',
    devanagari: 'छान्दोग्योपनिषत्',
    devaSize: 16.5,
    motto: 'Tat tvam asi · Bhūma-vidyā · Dahara',
    meta: 'Kompletních 8 Prapāṭhaků',
  },
  {
    id: 'brihadaranyaka-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ŚUKLA-YAJURVEDA',
    titleLine1: 'BṚHADĀRAṆYAKA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Největší zjevený poklad Upanišad',
    devanagari: 'बृहदारण्यकोपनिषत्',
    devaSize: 14.5,
    motto: 'Ahaṃ brahmāsmi · Neti neti · Maitréjí',
    meta: 'Kompletních 6 Adhyāy',
  },
  {
    id: 'svetasvatara-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · KṚṢṆA-YAJURVEDA',
    titleLine1: 'ŚVETĀŚVATARA',
    titleLine2: 'UPANIṢAD',
    subtitle: 'Māyā, Dhyāna-yoga a neproměnný Svědek',
    devanagari: 'श्वेताश्वतरोपनिषत्',
    devaSize: 15.5,
    motto: 'Eko devaḥ sarvabhūteṣu gūḍhaḥ · Sākṣī',
    meta: 'Kompletních 6 Adhyāy · 113 manter',
  },
  {
    id: 'nrsimha-purva-tapaniya-upanisad',
    eyebrow: 'ŚRUTI-PRASTHĀNA · ATHARVAVEDA',
    titleLine1: 'NṚSIṂHA-PŪRVA',
    titleLine2: 'TĀPANĪYA-UPANIṢAD',
    subtitle: 'Mantrarāja, slabika Oṃ a Mahācakra',
    devanagari: 'नृसिंहपूर्वतापनीय',
    devaSize: 14.5,
    motto: 'Anuṣṭubh Mantrarāja · Praṇava · Turīya',
    meta: '5 Upanišad · 31 oddílů',
  },
];

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildUpanishadSvg(u) {
  const title1Size = u.titleLine1.length >= 13 ? 25 : u.titleLine1.length >= 10 ? 28 : 33;
  const title2Size = u.titleLine2.length >= 16 ? 19 : 22;
  const safeId = u.id.replace(/[^a-z0-9]/g, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 480" role="img" aria-label="${escapeXml(u.titleLine1 + ' ' + u.titleLine2)} (komentář Ádi Šankaráčárji)">
  <defs>
    <linearGradient id="bg-${safeId}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#1e4637" />
      <stop offset="55%" stop-color="#163529" />
      <stop offset="100%" stop-color="#0f261d" />
    </linearGradient>
    <linearGradient id="spine-${safeId}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#0b1c15" />
      <stop offset="100%" stop-color="#1e4637" />
    </linearGradient>
    <radialGradient id="halo-${safeId}" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#f7dfa8" stop-opacity="0.28" />
      <stop offset="65%" stop-color="#d8ab5d" stop-opacity="0.1" />
      <stop offset="100%" stop-color="#0f261d" stop-opacity="0" />
    </radialGradient>
  </defs>

  <rect width="360" height="480" fill="url(#bg-${safeId})" />
  <rect x="0" y="0" width="16" height="480" fill="url(#spine-${safeId})" />
  <rect x="24" y="18" width="318" height="444" rx="4" fill="none" stroke="#d8b06a" stroke-width="1.6" stroke-opacity="0.78" />
  <rect x="30" y="24" width="306" height="432" rx="2" fill="none" stroke="#d8b06a" stroke-width="0.75" stroke-opacity="0.48" />

  <text x="183" y="58" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="9.6" font-weight="700" letter-spacing="1.8" fill="#e5c585">${escapeXml(u.eyebrow)}</text>
  <line x1="82" y1="72" x2="284" y2="72" stroke="#d8b06a" stroke-width="1" stroke-opacity="0.55" />

  <text x="183" y="114" text-anchor="middle" font-family="'Noto Serif', Georgia, serif" font-size="${title1Size}" font-weight="700" letter-spacing="1.5" fill="#fbf0d9">${escapeXml(u.titleLine1)}</text>
  <text x="183" y="142" text-anchor="middle" font-family="'Noto Serif', Georgia, serif" font-size="${title2Size}" font-weight="700" letter-spacing="1.6" fill="#e9cc8e">${escapeXml(u.titleLine2)}</text>
  <text x="183" y="168" text-anchor="middle" font-family="'Noto Serif', Georgia, serif" font-style="italic" font-size="13.2" fill="#e5c585">${escapeXml(u.subtitle)}</text>

  <circle cx="183" cy="264" r="82" fill="url(#halo-${safeId})" />
  <circle cx="183" cy="264" r="64" fill="none" stroke="#d8b06a" stroke-width="1.35" stroke-opacity="0.68" />
  <circle cx="183" cy="264" r="54" fill="none" stroke="#f3d89c" stroke-width="0.8" stroke-opacity="0.45" stroke-dasharray="3 4" />
  <text x="183" y="272" text-anchor="middle" font-family="'Noto Serif Devanagari', Georgia, serif" font-size="${u.devaSize}" font-weight="600" fill="#fbf0d9">${escapeXml(u.devanagari)}</text>
  <text x="183" y="346" text-anchor="middle" font-family="'Noto Serif', Georgia, serif" font-style="italic" font-size="12.2" fill="#e5c585">${escapeXml(u.motto)}</text>

  <line x1="78" y1="364" x2="288" y2="364" stroke="#d8b06a" stroke-width="1" stroke-opacity="0.48" />
  <text x="183" y="390" text-anchor="middle" font-family="'Noto Serif', Georgia, serif" font-size="13.5" fill="#fbf0d9">Komentář Ádi Šankaráčárji</text>
  <text x="183" y="412" text-anchor="middle" font-family="'Noto Serif', Georgia, serif" font-size="11.5" fill="#e5c585">${escapeXml(u.meta)}</text>
  <text x="183" y="442" text-anchor="middle" font-family="Inter, -apple-system, sans-serif" font-size="10" font-weight="600" letter-spacing="1.6" fill="#d8b06a">SANKARA.CZ</text>
</svg>
`;
}

export function getBookCoverFileName(book, index) {
  const num = String(index + 1).padStart(2, '0');
  return `${num}-${book.id}.jpg`;
}

export function getBookCoverSourcePath(book) {
  const jpgCandidate = path.join(IMAGES_DIR, `${book.id}-cover.jpg`);
  if (fs.existsSync(jpgCandidate)) return jpgCandidate;
  const svgCandidate = path.join(IMAGES_DIR, `${book.id}-cover.svg`);
  if (fs.existsSync(svgCandidate)) return svgCandidate;
  throw new Error(`Chybí obálka pro ${book.id} v ${IMAGES_DIR}`);
}

export function getBookCoverJpgPath(bookId) {
  const idx = BOOKS.findIndex((b) => b.id === bookId);
  if (idx === -1) throw new Error(`Neznámé bookId: ${bookId}`);
  return path.join(OUT_COVERS_DIR, getBookCoverFileName(BOOKS[idx], idx));
}

async function renderSvgToJpg(svgMarkup, outJpgPath, port, setHtml, tmpProfile, tmpPng) {
  // Ensure clean Devanāgarī & Noto Serif fonts are loaded when Chrome screenshots the SVG
  const html = `<!DOCTYPE html>
<html lang="cs">
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 900px; height: 1200px; overflow: hidden; background: transparent; }
    svg { display: block; width: 900px; height: 1200px; }
  </style>
</head>
<body>${svgMarkup.replace(/\srx="8"/, '')}</body>
</html>`;
  setHtml(html);
  await execFileAsync(
    CHROME,
    [
      '--headless=new',
      `--user-data-dir=${tmpProfile}`,
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--hide-scrollbars',
      '--window-size=900,1200',
      '--force-device-scale-factor=1',
      '--virtual-time-budget=3000',
      `--screenshot=${tmpPng}`,
      `http://127.0.0.1:${port}/`,
    ],
    { timeout: 30000 }
  );
  await execFileAsync('/usr/bin/sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '92', tmpPng, '--out', outJpgPath]);
}

async function main() {
  fs.mkdirSync(IMAGES_DIR, { recursive: true });
  fs.mkdirSync(OUT_COVERS_DIR, { recursive: true });

  // 1. Vygeneruj 12 individuálních smaragdově-zlatých SVG obálek Upanišad do public/images/
  for (const u of UPANISHAD_COVERS) {
    const svgPath = path.join(IMAGES_DIR, `${u.id}-cover.svg`);
    fs.writeFileSync(svgPath, buildUpanishadSvg(u), 'utf8');
  }
  console.log(`✅ Vygenerováno 12 individuálních smaragdově-zlatých SVG obálek Upanišad v public/images/`);

  // 2. Vyrenderuj / zkopíruj všech 48 knižních JPG obálek do obrazky/Obálky knih/
  const filterArgs = process.argv.slice(2);
  const targets = BOOKS.map((b, idx) => ({ book: b, idx })).filter(
    ({ book }) => !filterArgs.length || filterArgs.includes(book.id)
  );

  let activeHtml = '';
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(activeHtml);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'sankara-cover-chrome-'));
  const tmpPng = path.join(tmpProfile, 'cover.png');

  try {
    for (const { book, idx } of targets) {
      const srcPath = getBookCoverSourcePath(book);
      const outName = getBookCoverFileName(book, idx);
      const outPath = path.join(OUT_COVERS_DIR, outName);

      if (srcPath.endsWith('.jpg') || srcPath.endsWith('.jpeg')) {
        // Zkopíruj originální ilustrovanou JPG obálku v plné kvalitě (Bhagavadgítá, Brahmasútra)
        fs.copyFileSync(srcPath, outPath);
        console.log(`  [${String(idx + 1).padStart(2, '0')}/48] ${outName} (JPG kopie)`);
      } else {
        const svgMarkup = fs.readFileSync(srcPath, 'utf8');
        await renderSvgToJpg(svgMarkup, outPath, port, (h) => { activeHtml = h; }, tmpProfile, tmpPng);
        const kb = Math.round(fs.statSync(outPath).size / 1024);
        console.log(`  [${String(idx + 1).padStart(2, '0')}/48] ${outName} (${kb} KB)`);
      }
    }
    console.log(`\n🎉 Hotovo! Všech ${targets.length} knižních obálek je uloženo v obrazky/Obálky knih/`);
  } finally {
    server.close();
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  }
}

import { fileURLToPath } from 'node:url';
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
