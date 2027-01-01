#!/usr/bin/env node
// Vytěží „zlatou pojistku“ autentických českých překladů sanskrtských složenin
// přímo ze všech 48 knih na sankara.cz (dist/etymology-index.json + vedanta-lexikon-all.json)
// Výstup: public/data/samasa-corpus.json — kompaktní mapa { asciiKey: [czTrans, sourceLabel, typeHint] }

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

const corpus = Object.create(null); // asciiKey -> [cz, src, typeHint]
let countWords = 0;
let countLex = 0;

// 1. Všech 3 484+ ověřených složenin z bloků 3 všech 48 knih (dist/etymology-index.json)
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
    const src = String(w.s || 'Knihovna sankara.cz').trim();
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

fs.writeFileSync(OUT_FILE, JSON.stringify(corpus));
const total = Object.keys(corpus).length;
const sizeKB = Math.round(fs.statSync(OUT_FILE).size / 1024);
console.log(`Built ${OUT_FILE}: ${total} verified compound translations (${countWords} from 48 books + ${countLex} from Lexikon, ${sizeKB} KB)`);
