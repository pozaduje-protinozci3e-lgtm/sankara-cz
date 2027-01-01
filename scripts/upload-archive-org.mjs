#!/usr/bin/env node
/**
 * Hromadný nahrávač knihovny sankara.cz (48 děl · 102 PDF · 48 EPUB) na Internet Archive (archive.org)
 * přes oficiální IAS3 API (https://archive.org/developers/ias3.html).
 *
 * Bez externích závislostí — používá nativní Node.js fetch.
 *
 * Použití:
 *   node scripts/upload-archive-org.mjs --dry-run
 *   node scripts/upload-archive-org.mjs --only=atmabodha
 *   node scripts/upload-archive-org.mjs --only=atmabodha,bhaja-govindam
 *   node scripts/upload-archive-org.mjs --all
 *   node scripts/upload-archive-org.mjs --all --force   (přepíše i již nahrané soubory)
 *
 * Přihlašovací údaje (S3 klíče z https://archive.org/account/s3.php):
 *   1) Lokální soubor .env.archive (je v .gitignore, nikdy se necommituje):
 *        IA_ACCESS_KEY=tvuj_access_key
 *        IA_SECRET_KEY=tvuj_secret_key
 *   2) Nebo proměnné prostředí IA_ACCESS_KEY a IA_SECRET_KEY
 *   3) Nebo ~/.config/internetarchive/ia.ini (standardní soubor nástroje `ia`)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { BOOKS } from './generate-epubs.mjs';
import { CHAPTERS } from './generate-pdfs.mjs';

const PDF_DIR = path.resolve('public/pdf');
const COMPLETE_PDF_DIR = path.resolve('podklady/souborne-pdf');
const EPUB_DIR = path.resolve('public/epub');
const DIST_DIR = path.resolve('dist');
const ENV_ARCHIVE_PATHS = [
  path.resolve('archive-keys.txt'),
  path.resolve('.env.archive'),
];

const STOTRA_IDS = new Set([
  'bhaja-govindam',
  'nirvana-satkam',
  'daksinamurti-stotra',
  'manisa-pancakam',
  'guru-astakam',
  'brahmajnanavalimala',
  'pratah-smarana',
  'kasi-pancakam',
  'kanakadhara-stotra',
  'annapurna-stotra',
  'dasasloki',
  'kalabhairava-astakam',
  'siva-pancaksara',
  'ganga-stotra',
  'sivananda-lahari',
  'saundarya-lahari',
]);

function getWebPath(book) {
  if (book.id.endsWith('-upanisad')) {
    return `/upanisady/${book.id.replace(/-upanisad$/, '')}/`;
  }
  if (STOTRA_IDS.has(book.id)) {
    return `/stotry/${book.id}/`;
  }
  return `/${book.id}/`;
}

function getSubjects(book) {
  const base = [
    'Advaita Vedanta',
    'Adi Shankaracharya',
    'Ádi Šankaráčárja',
    'Vedanta',
    'Sanskrit',
    'Indian Philosophy',
    'Czech translation',
    'sankara.cz',
  ];
  if (book.id === 'bhagavadgita') {
    base.push('Bhagavad Gita', 'Bhagavadgítá', 'Shankara Bhashya', 'Prasthanatrayi');
  } else if (book.id === 'brahmasutra') {
    base.push('Brahma Sutra', 'Brahmasutra Bhashya', 'Shankara Bhashya', 'Prasthanatrayi');
  } else if (book.id.endsWith('-upanisad')) {
    base.push('Upanishads', 'Upanišady', 'Shankara Bhashya', 'Prasthanatrayi');
    if (book.id === 'mandukya-upanisad') {
      base.push('Mandukya Upanishad', 'Gaudapada Karika');
    }
  } else if (STOTRA_IDS.has(book.id)) {
    base.push('Stotra', 'Hindu Hymns', 'Bhakti', 'Stotra-sahitya');
  } else if (book.id === 'sanatsujatiya' || book.id === 'visnu-sahasranama') {
    base.push('Mahabharata', 'Shankara Bhashya', 'Itihasa-bhashya');
  } else {
    base.push('Prakarana-grantha', 'Advaita treatise');
  }
  return [...new Set(base)];
}

function buildDescription(book, webUrl, pdfCount) {
  const pdfLabelCs =
    pdfCount === 1
      ? '1 kompletní knižní PDF'
      : pdfCount <= 4
        ? `${pdfCount} knižní PDF svazky`
        : `${pdfCount} knižních PDF svazků`;
  const pdfLabelEn = pdfCount === 1 ? '1 complete PDF' : `${pdfCount} PDF volumes`;

  return [
    `<p><strong>${book.title}</strong> — ${book.subtitle}.</p>`,
    `<p>Česká nekomerční studijní edice z knihovny <a href="${webUrl}">sankara.cz</a> zpracovaná v jednotném <strong>FORMÁTU 4</strong>: původní sanskrtský text v písmu dévanágarí, akademický přepis IAST, slovníkový a etymologický rozbor klíčových pojmů (včetně sanskrtských kořenů √dhātu), český překlad a souvislý výklad v duchu tradiční advaita-védánty (${book.pillar}). Obsahuje ${pdfLabelCs} a kompletní e-knihu EPUB.</p>`,
    `<p><em>English note:</em> Free non-commercial Czech &amp; Sanskrit study edition from the <a href="https://sankara.cz/en/">sankara.cz Advaita Vedānta Digital Library</a> (48 complete works of Ādi Śaṅkarācārya and the classical Advaita tradition). Includes Devanāgarī Sanskrit, IAST transliteration, word-by-word Sanskrit etymology, Czech translation, and commentary in ${pdfLabelEn} + EPUB.</p>`,
    `<p>Online vydání: <a href="${webUrl}">${webUrl}</a> · Celá knihovna (48 děl): <a href="https://sankara.cz/knihovna/">https://sankara.cz/knihovna/</a></p>`,
  ].join('\n');
}

function encodeIaMetaValue(val) {
  const str = String(val);
  // IAS3 vyžaduje uri(...) kódování pro jakékoli ne-ASCII nebo speciální znaky
  if (/^[\x20-\x7E]+$/.test(str) && !str.startsWith('uri(')) {
    return str;
  }
  return `uri(${encodeURIComponent(str)})`;
}

function loadCredentials() {
  let accessKey = process.env.IA_ACCESS_KEY?.trim() || '';
  let secretKey = process.env.IA_SECRET_KEY?.trim() || '';

  if (!accessKey || !secretKey) {
    for (const keyPath of ENV_ARCHIVE_PATHS) {
      if (!fs.existsSync(keyPath)) continue;
      const raw = fs.readFileSync(keyPath, 'utf8');
      for (const line of raw.split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.+?)\s*$/);
        if (!m) continue;
        const val = m[2].replace(/^['"]|['"]$/g, '');
        if (!val || val.startsWith('sem_vloz')) continue;
        if (m[1] === 'IA_ACCESS_KEY' && !accessKey) accessKey = val;
        if (m[1] === 'IA_SECRET_KEY' && !secretKey) secretKey = val;
      }
      if (accessKey && secretKey) break;
    }
  }

  if (!accessKey || !secretKey) {
    const iaIniCandidates = [
      path.join(os.homedir(), '.config', 'internetarchive', 'ia.ini'),
      path.join(os.homedir(), '.ia'),
    ];
    for (const iniPath of iaIniCandidates) {
      if (!fs.existsSync(iniPath)) continue;
      const raw = fs.readFileSync(iniPath, 'utf8');
      const acc = raw.match(/^\s*access\s*=\s*(.+?)\s*$/m);
      const sec = raw.match(/^\s*secret\s*=\s*(.+?)\s*$/m);
      if (acc && sec) {
        accessKey = acc[1].trim();
        secretKey = sec[1].trim();
        break;
      }
    }
  }

  return { accessKey, secretKey };
}

function buildItemManifest(book, chapterMap) {
  const identifier = `sankara-cz-${book.id}`;
  const webPath = getWebPath(book);
  const webUrl = `https://sankara.cz${webPath}`;

  const files = [];
  // Pokud pro vícesvazkové dílo existuje souborné 1-svazkové PDF, zařaď jej jako hlavní <id>.pdf
  // (shodný název s <id>.epub brání Archive.org v generování náhradního PDF z EPUBu s bílými okraji)
  if (book.chapterIds.length > 1) {
    const completeName = `${book.id}-kompletni.pdf`;
    const completePath = path.join(COMPLETE_PDF_DIR, completeName);
    if (fs.existsSync(completePath)) {
      files.push({
        localPath: completePath,
        remoteName: `${book.id}.pdf`,
        contentType: 'application/pdf',
        size: fs.statSync(completePath).size,
      });
    }
  }
  for (const chId of book.chapterIds) {
    const ch = chapterMap.get(chId);
    if (!ch) throw new Error(`Missing chapterId "${chId}" for book "${book.id}"`);
    const pdfPath = path.join(PDF_DIR, ch.pdf);
    if (!fs.existsSync(pdfPath)) {
      throw new Error(`Missing PDF file: ${pdfPath}`);
    }
    files.push({
      localPath: pdfPath,
      remoteName: ch.pdf,
      contentType: 'application/pdf',
      size: fs.statSync(pdfPath).size,
    });
  }

  const epubPath = path.join(EPUB_DIR, book.file);
  if (!fs.existsSync(epubPath)) {
    throw new Error(`Missing EPUB file: ${epubPath}`);
  }
  files.push({
    localPath: epubPath,
    remoteName: book.file,
    contentType: 'application/epub+zip',
    size: fs.statSync(epubPath).size,
  });

  const pdfCount = files.length - 1;
  const distCheck = path.join(DIST_DIR, webPath.replace(/^\//, ''), 'index.html');
  const distExists = fs.existsSync(distCheck);

  return {
    id: book.id,
    identifier,
    webUrl,
    distExists,
    title: `${book.title} (sankara.cz)`,
    creator: book.author,
    description: buildDescription(book, webUrl, pdfCount),
    subjects: getSubjects(book),
    files,
    totalBytes: files.reduce((sum, f) => sum + f.size, 0),
  };
}

function buildIaHeaders(item, file, isFirst, isLast, accessKey, secretKey) {
  const headers = {
    Authorization: `LOW ${accessKey}:${secretKey}`,
    'Content-Type': file.contentType,
    'Content-Length': String(file.size),
    'x-archive-size-hint': String(isFirst ? item.totalBytes : file.size),
    'x-archive-queue-derive': isLast ? '1' : '0',
    'x-archive-keep-old-version': '0',
  };

  if (isFirst) {
    headers['x-archive-auto-make-bucket'] = '1';
    headers['x-archive-meta-mediatype'] = 'texts';
    headers['x-archive-meta-collection'] = 'opensource';
    headers['x-archive-meta-title'] = encodeIaMetaValue(item.title);
    headers['x-archive-meta-creator'] = encodeIaMetaValue(item.creator);
    headers['x-archive-meta-publisher'] = 'sankara.cz';
    headers['x-archive-meta-date'] = '2026';
    headers['x-archive-meta-description'] = encodeIaMetaValue(item.description);
    headers['x-archive-meta-licenseurl'] = 'https://creativecommons.org/licenses/by-nc-sa/4.0/';
    headers['x-archive-meta01-language'] = 'cze';
    headers['x-archive-meta02-language'] = 'san';
    item.subjects.forEach((subj, idx) => {
      const n = String(idx + 1).padStart(2, '0');
      headers[`x-archive-meta${n}-subject`] = encodeIaMetaValue(subj);
    });
  }

  return headers;
}

async function fetchExistingFiles(identifier) {
  try {
    const res = await fetch(`https://archive.org/metadata/${identifier}`);
    if (!res.ok) return new Map();
    const data = await res.json();
    const map = new Map();
    if (Array.isArray(data.files)) {
      for (const f of data.files) {
        if (f.name) map.set(f.name, Number(f.size || 0));
      }
    }
    return map;
  } catch {
    return new Map();
  }
}

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function putFileWithRetry(url, buffer, headers, label, maxAttempts = 4) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(url, {
        method: 'PUT',
        headers,
        body: buffer,
        signal: AbortSignal.timeout(600_000),
      });
      if (res.ok) return;
      const bodyText = await res.text().catch(() => '');
      if (/appears to be spam/i.test(bodyText)) {
        const err = new Error(`LIMIT ARCHIVE.ORG (HTTP ${res.status}): účet narazil na denní limit nových položek (cca 12/den).\n${bodyText.slice(0, 450)}`);
        err.noRetry = true;
        throw err;
      }
      const retryable = res.status === 429 || res.status === 500 || res.status === 502 || res.status === 503 || res.status === 504;
      if (!retryable || attempt === maxAttempts) {
        const err = new Error(`HTTP ${res.status} při nahrávání ${label}: ${bodyText.slice(0, 400)}`);
        err.noRetry = true;
        throw err;
      }
      const waitMs = attempt * 6000;
      console.log(`    ⏳ Archive.org vrátil HTTP ${res.status}, zkouším znovu za ${waitMs / 1000} s (pokus ${attempt}/${maxAttempts})…`);
      await sleep(waitMs);
    } catch (err) {
      if (err.noRetry || attempt === maxAttempts) throw err;
      const waitMs = attempt * 6000;
      console.log(`    ⏳ Síťová chyba (${err.message}), zkouším znovu za ${waitMs / 1000} s…`);
      await sleep(waitMs);
    }
  }
}

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  return `${Math.round(bytes / 1024)} KB`;
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const force = args.includes('--force');
  const uploadAll = args.includes('--all');
  const onlyArg = args.find((a) => a.startsWith('--only='));
  const fromArg = args.find((a) => a.startsWith('--from='));
  const toArg = args.find((a) => a.startsWith('--to='));
  const fromIdx = fromArg ? Math.max(1, parseInt(fromArg.slice('--from='.length), 10) || 1) : 1;
  const toIdx = toArg ? Math.max(fromIdx, parseInt(toArg.slice('--to='.length), 10) || BOOKS.length) : BOOKS.length;

  if (!dryRun && !uploadAll && !onlyArg) {
    console.log('Použití:');
    console.log('  node scripts/upload-archive-org.mjs --dry-run');
    console.log('  node scripts/upload-archive-org.mjs --only=atmabodha');
    console.log('  node scripts/upload-archive-org.mjs --all');
    process.exit(0);
  }

  const chapterMap = new Map(CHAPTERS.map((c) => [c.id, c]));
  let selectedBooks = BOOKS;
  if (onlyArg) {
    const ids = onlyArg
      .slice('--only='.length)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    selectedBooks = BOOKS.filter((b) => ids.includes(b.id));
    if (!selectedBooks.length) {
      console.error(`Neznámé ID knihy: ${ids.join(', ')}`);
      console.error(`Dostupná ID: ${BOOKS.map((b) => b.id).join(', ')}`);
      process.exit(1);
    }
  } else if (fromIdx > 1 || toIdx < BOOKS.length) {
    selectedBooks = BOOKS.slice(fromIdx - 1, toIdx);
  }

  const items = selectedBooks.map((b) => buildItemManifest(b, chapterMap));
  const totalFiles = items.reduce((s, i) => s + i.files.length, 0);
  const totalBytes = items.reduce((s, i) => s + i.totalBytes, 0);
  const missingDist = items.filter((i) => !i.distExists);

  if (dryRun) {
    console.log(`=== DRY RUN: ${items.length} knih · ${totalFiles} souborů · ${formatSize(totalBytes)} ===\n`);
    for (const [idx, item] of items.entries()) {
      const pdfCount = item.files.length - 1;
      console.log(
        `${String(idx + 1).padStart(2, ' ')}. ${item.identifier.padEnd(42, ' ')} | ${pdfCount} PDF + 1 EPUB (${formatSize(item.totalBytes).padStart(8, ' ')}) | ${item.webUrl}`
      );
    }
    if (missingDist.length) {
      console.error(`\n⚠️ Chybějící cílová stránka v dist/ pro: ${missingDist.map((i) => i.webUrl).join(', ')}`);
      process.exit(1);
    }
    console.log('\n✅ Všech 100 % souborů i cílových URL na sankara.cz existuje.');
    console.log('\n--- Ukázka metadat pro 1. knihu ---');
    console.log('Identifier:', items[0].identifier);
    console.log('Title:     ', items[0].title);
    console.log('Creator:   ', items[0].creator);
    console.log('Subjects:  ', items[0].subjects.join('; '));
    console.log('URL:       ', `https://archive.org/details/${items[0].identifier}`);
    return;
  }

  const { accessKey, secretKey } = loadCredentials();
  if (!accessKey || !secretKey) {
    console.error('❌ Chybí přihlašovací S3 klíče pro Internet Archive!');
    console.error('   1. Otevři https://archive.org/account/s3.php');
    console.error('   2. Otevři soubor archive-keys.txt v kořenu projektu a vlož klíče:');
    console.error('        IA_ACCESS_KEY=tvuj_access_key');
    console.error('        IA_SECRET_KEY=tvuj_secret_key');
    process.exit(1);
  }

  console.log(`🚀 Nahrávám ${items.length} knih (${totalFiles} souborů · ${formatSize(totalBytes)}) na archive.org…\n`);

  let uploadedBooks = 0;
  let skippedFiles = 0;
  let uploadedFiles = 0;

  for (const [idx, item] of items.entries()) {
    console.log(`[${idx + 1}/${items.length}] ${item.title}`);
    console.log(`    ID:  ${item.identifier}`);
    console.log(`    URL: https://archive.org/details/${item.identifier}`);

    const existing = force ? new Map() : await fetchExistingFiles(item.identifier);
    const pending = item.files.filter((f) => force || existing.get(f.remoteName) !== f.size);

    if (pending.length === 0) {
      console.log(`    ✓ Již kompletně nahráno (${item.files.length} souborů) — přeskakuji.\n`);
      skippedFiles += item.files.length;
      uploadedBooks++;
      continue;
    }

    const itemAlreadyExists = existing.size > 0;
    for (let i = 0; i < pending.length; i++) {
      const f = pending[i];
      const isFirst = !itemAlreadyExists && i === 0;
      const isLast = i === pending.length - 1;
      const url = `https://s3.us.archive.org/${item.identifier}/${encodeURIComponent(f.remoteName)}`;
      const headers = buildIaHeaders(item, f, isFirst, isLast, accessKey, secretKey);
      const buffer = fs.readFileSync(f.localPath);

      process.stdout.write(`    ↑ ${f.remoteName} (${formatSize(f.size)})… `);
      await putFileWithRetry(url, buffer, headers, `${item.identifier}/${f.remoteName}`);
      console.log('OK');
      uploadedFiles++;
    }

    uploadedBooks++;
    console.log(`    ✅ Hotovo! Karta bude za 1–3 minuty dostupná na https://archive.org/details/${item.identifier}\n`);

    if (idx < items.length - 1) {
      await sleep(2500);
    }
  }

  console.log(`🎉 Dokončeno: ${uploadedBooks}/${items.length} knih (${uploadedFiles} souborů nahráno, ${skippedFiles} přeskočeno).`);
}

main().catch((err) => {
  console.error('\n❌ Chyba:', err.message);
  process.exit(1);
});
