#!/usr/bin/env node
// Slučuje 108 zlatých pojmů (01–06*.json) + 972 rozšířených pojmů (ext-batch-1..8.json)
// do jednotného souboru public/data/vedanta-lexikon-all.json (1 080 pojmů = 10 × 108)
// a automaticky pro každé heslo mapuje výskyty a přímé odkazy do 48 knih sankara.cz.

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SLOVNIK_DIR = path.join(ROOT, 'src/data/slovnik');
const DOCS_DIR = path.join(ROOT, 'src/content/docs');
const OUT_FILE = path.join(ROOT, 'public/data/vedanta-lexikon-all.json');

const VALID_CATS = new Set(['skutecnost', 'klam', 'tela-stavy', 'poznani', 'sadhana', 'karma-moksa']);

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function normKey(str) {
  return stripDiacritics(str).replace(/[^a-z]/g, '');
}

function getSktLetter(iastStr) {
  const s = String(iastStr || '').trim().toLowerCase();
  for (const dig of ['ai', 'au', 'kh', 'gh', 'ch', 'jh', 'ṭh', 'ḍh', 'th', 'dh', 'ph', 'bh']) {
    if (s.startsWith(dig)) return dig;
  }
  const ch = s[0] || 'a';
  if (ch === 'o' && s.startsWith('oṃ')) return 'o';
  return ch;
}

// Rekurzivně najdi všechny české markdown knihy (bez /en/)
function walkDocs(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name === 'en') continue;
      walkDocs(full, out);
    } else if (ent.isFile() && /\.(md|mdx)$/.test(ent.name)) {
      out.push(full);
    }
  }
  return out;
}

function docFileToUrl(filePath) {
  let rel = path.relative(DOCS_DIR, filePath).replace(/\\/g, '/');
  rel = rel.replace(/\.(md|mdx)$/, '');
  if (rel === 'index') return '/';
  rel = rel.replace(/\/index$/, '');
  return '/' + rel + '/';
}

function extractTitle(md) {
  const m = md.match(/^---[\s\S]*?\ntitle:\s*["']?([^\n"']+)["']?/);
  return m ? m[1].trim() : '';
}

function withHl(href, term) {
  if (!href || !term || !href.startsWith('/')) return href;
  const [before, hash] = href.split('#');
  const sep = before.includes('?') ? '&' : '?';
  return `${before}${sep}hl=${encodeURIComponent(term)}${hash ? '#' + hash : ''}`;
}

// 1. Načti 108 zlatých pojmů
const coreFiles = fs.readdirSync(SLOVNIK_DIR).filter((f) => /^0[1-6]-.*\.json$/.test(f)).sort();
const coreTerms = [];
for (const f of coreFiles) {
  const arr = JSON.parse(fs.readFileSync(path.join(SLOVNIK_DIR, f), 'utf8'));
  for (const t of arr) {
    coreTerms.push({ ...t, core: true });
  }
}

// 2. Načti 8 dávek rozšířených pojmů
const extFiles = fs.readdirSync(SLOVNIK_DIR).filter((f) => /^ext-batch-[1-8]\.json$/.test(f)).sort();
const extTerms = [];
for (const f of extFiles) {
  const arr = JSON.parse(fs.readFileSync(path.join(SLOVNIK_DIR, f), 'utf8'));
  for (const t of arr) {
    extTerms.push({ ...t, core: false });
  }
}

// 3. Deduplikace a validace
const seenIds = new Set();
const seenHeadNorm = new Set();
const merged = [];
let dupSkipped = 0;

for (const t of [...coreTerms, ...extTerms]) {
  if (!VALID_CATS.has(t.category)) {
    throw new Error(`Invalid category "${t.category}" on ${t.id}`);
  }
  const hNorm = normKey(t.headword || t.iast);
  let id = String(t.id || hNorm).toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (!t.core && (seenHeadNorm.has(hNorm) || seenIds.has(id))) {
    dupSkipped++;
    continue;
  }
  while (seenIds.has(id)) id += '-2';
  seenIds.add(id);
  seenHeadNorm.add(hNorm);

  const roots = Array.isArray(t.roots)
    ? t.roots
    : [...new Set([...String(t.etymology || '').matchAll(/√[A-Za-zāīūṛṝḷṅñṭḍṇśṣṃṁḥ]+/g)].map((m) => m[0]))];

  merged.push({
    id,
    core: Boolean(t.core),
    headword: t.headword,
    sanskrit: t.sanskrit,
    iast: t.iast || t.headword.toLowerCase(),
    aliases: Array.isArray(t.aliases) ? t.aliases : [],
    letter: getSktLetter(t.iast || t.headword),
    latinLetter: stripDiacritics(t.headword).charAt(0).toUpperCase(),
    category: t.category,
    czShort: t.czShort,
    advaitaContext: t.advaitaContext,
    vyakarana: t.vyakarana || '',
    etymology: t.etymology || '',
    amarakosha: t.amarakosha || '',
    roots,
    refs: Array.isArray(t.refs) ? t.refs : [],
    libCount: 0,
    libRefs: [],
  });
}

// 4. Rychlé namapování všech 1 080 pojmů na 48 knih v src/content/docs/
const docFiles = walkDocs(DOCS_DIR);
const docs = docFiles.map((fp) => {
  const raw = fs.readFileSync(fp, 'utf8');
  return {
    url: docFileToUrl(fp),
    title: extractTitle(raw) || docFileToUrl(fp),
    norm: stripDiacritics(raw),
  };
});

// Vytvoř invertovaný index slov v dokumentech (pro přesné celoslovné shody bez falešných podřetězců)
const wordDocsMap = new Map(); // asciiWord -> Map<docIdx, count>
for (let di = 0; di < docs.length; di++) {
  const tokens = docs[di].norm.match(/[a-z]{3,}/g) || [];
  const local = new Map();
  for (const tok of tokens) {
    local.set(tok, (local.get(tok) || 0) + 1);
  }
  for (const [tok, cnt] of local) {
    let m = wordDocsMap.get(tok);
    if (!m) {
      m = [];
      wordDocsMap.set(tok, m);
    }
    m.push([di, cnt]);
  }
}

let inLibCount = 0;
for (const entry of merged) {
  const keys = new Set();
  const baseKey = normKey(entry.iast || entry.headword);
  if (baseKey.length >= 3) keys.add(baseKey);
  // Přidej i tvary s pádovou koncovkou (-a -> -am/-ah/-asya/-ena, -i -> -ih/-im, -u -> -uh)
  if (baseKey.length >= 4) {
    if (baseKey.endsWith('a')) {
      keys.add(baseKey + 'm');
      keys.add(baseKey + 'h');
      keys.add(baseKey + 'sya');
      keys.add(baseKey.slice(0, -1) + 'ena');
    } else if (baseKey.endsWith('i') || baseKey.endsWith('u')) {
      keys.add(baseKey + 'h');
      keys.add(baseKey + 'm');
    }
  }
  for (const a of entry.aliases || []) {
    const ak = normKey(a);
    if (ak.length >= 4) keys.add(ak);
  }

  const docScores = new Map();
  let totalHits = 0;
  for (const k of keys) {
    const postings = wordDocsMap.get(k);
    if (!postings) continue;
    for (const [di, cnt] of postings) {
      docScores.set(di, (docScores.get(di) || 0) + cnt);
      totalHits += cnt;
    }
  }

  // Pro víceslovné / složeniny se spojovníkem zkontroluj i podřetězec v dokumentech, pokud nebyla přesná shoda
  if (totalHits === 0 && baseKey.length >= 7) {
    for (let di = 0; di < docs.length; di++) {
      if (docs[di].norm.includes(baseKey)) {
        docScores.set(di, 1);
        totalHits += 1;
      }
    }
  }

  entry.libCount = totalHits;
  if (totalHits > 0) {
    inLibCount++;
    const topDocs = Array.from(docScores.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
    entry.libRefs = topDocs.map(([di]) => ({
      label: docs[di].title.replace(/\s*[–—-]\s*komentář.*$/i, '').slice(0, 56),
      href: withHl(docs[di].url, entry.iast || entry.headword),
    }));
  }
}

// 5. Seřaď čistě abecedně podle IAST / headword
merged.sort((a, b) => stripDiacritics(a.headword).localeCompare(stripDiacritics(b.headword), 'en'));

fs.writeFileSync(OUT_FILE, JSON.stringify(merged));
const sizeKB = Math.round(fs.statSync(OUT_FILE).size / 1024);
console.log(
  `Built ${OUT_FILE}: ${merged.length} total entries (${merged.filter((x) => x.core).length} core + ${merged.filter((x) => !x.core).length} extended, ${dupSkipped} duplicates skipped) | ${inLibCount} found across ${docs.length} book pages | ${sizeKB} KB`
);
