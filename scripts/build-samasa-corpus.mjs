#!/usr/bin/env node
// Vytěží „zlatou pojistku“ autentických českých překladů sanskrtských složenin
// přímo ze všech 48 knih na sankara.cz:
//   1) 6 400+ ověřených složenin z bloků 3 (dist/etymology-index.json)
//   2) 690+ složených hesel z Velkého Šankarova lexikonu (vedanta-lexikon-all.json)
//   3) Čisté kontextové překlady před závorkami (*slovo*) z komentářů (Bhagavadgítá,
//      Brahmasútra, Upanišady a dalších 48 knih v src/content/docs/)
// Výstup: public/data/samasa-corpus.json — kompaktní mapa { asciiKey: [czTrans, sourceLabel, typeHint?] }

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, 'public/data/samasa-corpus.json');

function toAscii(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

function cleanCz(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\.\s*$/, '')
    .trim();
}

function detectSamasaHint(etym) {
  const e = String(etym || '');
  if (!e) return '';
  if (/upapada[-\s]*tatpuru/i.test(e)) return 'Upapada-tatpuruṣa';
  if (/bahuvr[iīí]hi/i.test(e)) return 'Bahuvrīhi';
  if (/avyay[iīí]bh[aāá]va/i.test(e)) return 'Avyayībhāva';
  if (/dvigu/i.test(e)) return 'Dvigu';
  if (/dvandva/i.test(e)) return 'Dvandva';
  if (/karmadh[aāá]raya/i.test(e)) return 'Karmadhāraya';
  if (/nañ[-\s]*tatpuru/i.test(e)) return 'Nañ-tatpuruṣa';
  if (/tatpuru[sṣš]a/i.test(e)) return 'Tatpuruṣa';
  return '';
}

function walkDocs(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walkDocs(p, out);
    else if (e.name.endsWith('.mdx') || e.name.endsWith('.md')) out.push(p);
  }
  return out;
}

// Vyčisti bezprostředně předcházející český překlad před (*slovo*)
const LEAD_STRIP_RE =
  /^(?:(?:a|ani|i|ale|avšak|však|nýbrž|nebo|neboť|že|tedy|totiž|proto|tak|rovněž|stejně\s+tak|právě\s+tak|zde|tam|nyní|pak|poté|dále|jen|pouze|to|ta|ten|ty|jenž|jež|který|která|které|kteří|tito|tyto|tato|toto|tento|tím|tímto|těchto|těmito|své|svou|svůj|jsou|je|byl|byla|bylo|byli|být|by|jako|jakožto|coby|často|vždy|nikdy|jak|zvaný|zván|nazývaný|označuje|označuje\s+se|vyjadřuje|představuje|znamená)\s+)+/i;

function extractCleanClause(beforeText) {
  let s = String(beforeText || '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Ořízni od posledního silného oddělovače věty / závorky / čárky
  const splitIdx = Math.max(
    s.lastIndexOf('. '),
    s.lastIndexOf('; '),
    s.lastIndexOf(': '),
    s.lastIndexOf('— '),
    s.lastIndexOf('– '),
    s.lastIndexOf(') '),
    s.lastIndexOf('„'),
    s.lastIndexOf('“'),
    s.lastIndexOf('‚'),
    s.lastIndexOf(', ')
  );
  if (splitIdx !== -1) {
    s = s.slice(splitIdx + 1).replace(/^[\s.,;:!?—–„“"‚‘()]+/, '').trim();
  }
  s = s.replace(/^[\s.,;:!?—–„“"‚‘()]+|[\s.,;:!?—–„“"‚‘()]+$/g, '').trim();

  // Opakovaně očisti úvodní spojky a zbytečné předřazené výplně
  for (let i = 0; i < 3; i++) {
    const next = s.replace(LEAD_STRIP_RE, '').trim();
    if (next === s) break;
    s = next;
  }

  // Odmítni zjevně neúplné fragmenty (příliš krátké, příliš dlouhé, obsahující URL/kód nebo sloveso na konci)
  if (s.length < 5 || s.length > 74) return '';
  if (/[|\\/#{}<>`=@]/.test(s)) return '';
  const words = s.split(/\s+/);
  if (words.length < 1 || words.length > 7) return '';
  // Musí začínat českým písmenem a nesmí to být jen holá předložka/spojka
  if (!/^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽa-záčďéěíňóřšťúůýž]/.test(s)) return '';
  if (/^(?:a|i|v|ve|z|ze|k|ke|s|se|o|u|na|do|po|za|pro|při|před|pod|nad|bez|od|do|jak|že|nebo|ale)$/i.test(s)) return '';
  // Vynech fragmenty začínající useknutým slovem nebo číslem
  if (words.length === 1 && s.length < 5) return '';
  return s;
}

const BOOK_LABELS = {
  'kapitola-01': 'Bhagavadgítá',
  'kapitola-02': 'Bhagavadgítá',
  'kapitola-03': 'Bhagavadgítá',
  'kapitola-04': 'Bhagavadgítá',
  'kapitola-05': 'Bhagavadgítá',
  'kapitola-06': 'Bhagavadgítá',
  'kapitola-07': 'Bhagavadgítá',
  'kapitola-08': 'Bhagavadgítá',
  'kapitola-09': 'Bhagavadgítá',
  'kapitola-10': 'Bhagavadgítá',
  'kapitola-11': 'Bhagavadgítá',
  'kapitola-12': 'Bhagavadgítá',
  'kapitola-13': 'Bhagavadgítá',
  'kapitola-14': 'Bhagavadgítá',
  'kapitola-15': 'Bhagavadgítá',
  'kapitola-16': 'Bhagavadgítá',
  'kapitola-17': 'Bhagavadgítá',
  'kapitola-18': 'Bhagavadgítá',
  brahmasutra: 'Brahmasútra',
  upanisady: 'Upanišady',
  vivekacudamani: 'Vivékačúdámani',
  upadesasahasri: 'Upadéšasáhasrí',
  pancadasi: 'Pañcadaśī',
  atmabodha: 'Átmabódha',
  tattvabodha: 'Tattvabódha',
  aparoksanubhuti: 'Aparókšánubhúti',
  vedantasara: 'Védántasára',
  'visnu-sahasranama': 'Višnu-sahasranáma',
};

function shortHeadingLabel(relPath, heading, title) {
  const seg = relPath.split(path.sep)[0] || '';
  const book = BOOK_LABELS[seg] || title || seg;
  if (heading) {
    const cleanH = heading.replace(/\s*[—–-].*$/, '').trim();
    if (cleanH.length >= 4 && cleanH.length <= 36) {
      return cleanH.toLowerCase().includes(book.toLowerCase()) ? cleanH : `${book} · ${cleanH}`;
    }
  }
  return title ? `${book} · ${title}`.slice(0, 42) : book;
}

const corpus = Object.create(null); // asciiKey -> [cz, src, typeHint?]
let countWords = 0;
let countLex = 0;
let countParen = 0;

// 1. Všech 6 400+ ověřených složenin z bloků 3 všech 48 knih (dist/etymology-index.json)
const etyPath = path.join(ROOT, 'dist/etymology-index.json');
if (fs.existsSync(etyPath)) {
  const ety = JSON.parse(fs.readFileSync(etyPath, 'utf8'));
  for (const w of ety.words || []) {
    const raw = String(w.w || '').trim();
    if (!raw || /\s/.test(raw)) continue;
    const etym = String(w.e || '');
    const isSamasa = /tatpuru|bahuvr|karmadh|dvandva|dvigu|avyay[iī]bh|složenin/i.test(etym);
    const k = toAscii(raw);
    if (!k || k.length < 6) continue;
    if (!isSamasa && k.length < 11) continue;

    const cz = cleanCz(w.t);
    if (!cz || cz.length < 4 || cz.length > 160) continue;
    const src = String(w.s || 'Knihovna sankara.cz')
      .replace(/\s*—[^·]+·/, ' ·')
      .trim()
      .slice(0, 44);
    const hint = detectSamasaHint(etym);

    if (!corpus[k] || (hint && !corpus[k][2])) {
      corpus[k] = hint ? [cz, src, hint] : [cz, src];
      countWords++;
    }
  }
}

// 2. Složená hesla z Velkého Šankarova védántského lexikonu (1 080 hesel)
const lexPath = path.join(ROOT, 'public/data/vedanta-lexikon-all.json');
if (fs.existsSync(lexPath)) {
  const lex = JSON.parse(fs.readFileSync(lexPath, 'utf8'));
  for (const t of lex) {
    const raw = String(t.iast || t.headword || '').trim();
    if (!raw || /\s/.test(raw)) continue;
    const k = toAscii(raw);
    if (!k || k.length < 7) continue;
    if (corpus[k]) continue;

    const cz = cleanCz(t.czShort);
    if (!cz || cz.length < 4 || cz.length > 160) continue;
    const hint = detectSamasaHint(t.etymology || t.vyakarana || '');
    const src = t.core ? 'Slovník 108 pojmů' : 'Velký Šankarův lexikon';
    corpus[k] = hint ? [cz, src, hint] : [cz, src];
    countLex++;
  }
}

// 3. Kontextové jednoslovné závorky (*slovo*) z českých překladů bhāṣyí ze všech 678 MDX stránek
const docsRoot = path.join(ROOT, 'src/content/docs');
const docFiles = walkDocs(docsRoot);
for (const file of docFiles) {
  const rel = path.relative(docsRoot, file);
  const raw = fs.readFileSync(file, 'utf8');
  const titleMatch = raw.match(/^title:\s*["']?([^"'\n]+)["']?/m);
  const docTitle = titleMatch ? titleMatch[1].trim() : '';

  const lines = raw.split(/\r?\n/);
  let curHeading = '';
  let inFrontmatter = false;
  let fmDone = false;

  for (const line of lines) {
    if (line.trim() === '---') {
      if (!fmDone) {
        inFrontmatter = !inFrontmatter;
        if (!inFrontmatter) fmDone = true;
      }
      continue;
    }
    if (inFrontmatter) continue;
    if (line.startsWith('## ')) {
      curHeading = line.replace(/^##\s+/, '').trim();
      continue;
    }
    // Přeskoč tabulky, nadpisy a HTML boxy s dévanágarí/IAST verši
    if (/^\s*(?:#|\||<div|<\/div|<br|<p>[\u0900-\u097F])/.test(line)) continue;
    if (!line.includes('(*')) continue;

    // Najdi všechny jednoslovné sanskrtské závorky (*slovo*) v odstavci
    const re = /\(\*([A-Za-zāīūṛṝḷṅñṭḍṇśṣṃṁḥ-]{7,52})\*\)/g;
    let m;
    while ((m = re.exec(line)) !== null) {
      const skt = m[1].trim();
      if (/\s/.test(skt)) continue;
      if (!/[āīūṛṝḷṅñṭḍṇśṣṃṁḥ-]/.test(skt) || /[ěščřžýáíéóúůďťň]/i.test(skt)) continue;

      const k = toAscii(skt);
      if (!k || k.length < 7 || corpus[k]) continue;

      const before = line.slice(Math.max(0, m.index - 110), m.index);
      const czClause = extractCleanClause(before);
      if (!czClause) continue;

      const src = shortHeadingLabel(rel, curHeading, docTitle);
      corpus[k] = [czClause, src];
      countParen++;
    }
  }
}

fs.writeFileSync(OUT_FILE, JSON.stringify(corpus));
const total = Object.keys(corpus).length;
const sizeKB = Math.round(fs.statSync(OUT_FILE).size / 1024);
console.log(
  `Built ${OUT_FILE}: ${total} verified compound translations (${countWords} Block-3 + ${countLex} Lexikon + ${countParen} Bhāṣya parens, ${sizeKB} KB)`
);
