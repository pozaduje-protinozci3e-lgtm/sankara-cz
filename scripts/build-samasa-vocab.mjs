#!/usr/bin/env node
// Generuje bohatý slovník kmenů pro rozkladač sanskrtských složenin (public/data/samasa-vocab.json)
// z: 1) Velkého Šankarova védántského lexikonu (1 080 hesel)
//    2) Kompletní Dhātupāṭhy (1 017 kořenů — příčestí pp, odvozeniny)
//    3) Etymologického indexu 48 knih (dist/etymology-index.json — jednoslovné kmeny s českým překladem)
// Kompaktní formát položky: [compIast, lemmaIast, posCode, meaningCz, patId, rootId, kindCode]

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, 'public/data/samasa-vocab.json');

function toAscii(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

function cleanMeaning(s) {
  return String(s || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .split(/[;.]\s+/)[0]
    .slice(0, 72);
}

function guessPattern(iast, vyak = '') {
  const s = String(iast || '').toLowerCase().trim();
  const v = String(vyak || '').toLowerCase();
  if (s.endsWith('ātman')) return 'atman';
  if (s.endsWith('man') && (v.includes('stř') || v.includes('neutr') || s.endsWith('karman') || s.endsWith('brahman') || s.endsWith('nāman') || s.endsWith('janman'))) return 'brahman';
  if (s.endsWith('as') && (v.includes('stř') || v.includes('neutr') || s.endsWith('manas') || s.endsWith('cetas') || s.endsWith('tejas') || s.endsWith('tapas') || s.endsWith('tamas') || s.endsWith('rajas'))) return 'as-n';
  if (s.endsWith('in')) return 'in-m';
  if (s.endsWith('vat') || s.endsWith('mat')) return 'vat-m';
  if (s.endsWith('ṛ')) return 'r-m';
  if (s.endsWith('ā')) return 'aa-f';
  if (s.endsWith('ī')) return 'ii-f';
  if (s.endsWith('i')) return v.includes('muž') ? 'i-m' : 'i-f';
  if (s.endsWith('u')) return 'u-m';
  if (s.endsWith('a')) return v.includes('stř') || v.includes('neutr') ? 'a-n' : 'a-m';
  return '';
}

function guessPos(vyak, fallback = 'podst. jm.') {
  const v = String(vyak || '').toLowerCase();
  if (v.includes('příčest')) return 'příčestí';
  if (v.includes('příd')) return 'příd. jm.';
  if (v.includes('přísl') || v.includes('avyaya')) return 'příslovce';
  if (v.includes('zájmen')) return 'zájmeno';
  if (v.includes('žen')) return 'podst. jm. (žen.)';
  if (v.includes('stř') || v.includes('neutr')) return 'podst. jm. (stř.)';
  if (v.includes('muž') || v.includes('mask')) return 'podst. jm. (muž.)';
  return fallback;
}

function stripNominative(w) {
  let s = String(w || '').trim().toLowerCase();
  if (!s) return '';
  if (s.endsWith('aḥ') || s.endsWith('am')) return s.slice(0, -1);
  if (s.endsWith('āḥ') && s.length > 4) return s.slice(0, -1);
  if (s.endsWith('iḥ') || s.endsWith('uḥ')) return s.slice(0, -1);
  if (s.endsWith('aṃ')) return s.slice(0, -1);
  return s;
}

const map = new Map(); // asciiKey -> { comp, lemma, pos, mean, pat, rootId, kind, prio }

function addStem(comp, lemma, pos, mean, pat, rootId, kind, prio) {
  const k = toAscii(comp);
  if (!k || k.length < 2 || k.length > 18) return;
  if (!mean || mean.length < 2) return;
  const prev = map.get(k);
  if (prev && prev.prio >= prio) return;
  map.set(k, {
    comp: comp.toLowerCase(),
    lemma: lemma.toLowerCase(),
    pos,
    mean,
    pat: pat || '',
    rootId: rootId || '',
    kind: kind || 'noun',
    prio,
  });
}

// Mapa kořenů (asciiRoot -> rootId) pro přímé linky do Časovače
const allDhatu = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/sanskrt-dhatu-all.json'), 'utf8'));
const rootIdByAscii = new Map();
for (const r of allDhatu) {
  const rk = toAscii(r.root);
  if (rk && (!rootIdByAscii.has(rk) || r.core)) {
    rootIdByAscii.set(rk, r.id);
  }
}

// 1. Všechny čisté jednoslovné pojmy z Velkého Šankarova lexikonu (1 080 hesel!)
const lexikon = JSON.parse(fs.readFileSync(path.join(ROOT, 'public/data/vedanta-lexikon-all.json'), 'utf8'));
for (const t of lexikon) {
  const raw = String(t.iast || t.headword || '').trim().toLowerCase();
  if (!raw || raw.includes(' ')) continue;
  // Vynech zjevné dlouhé víceslovné samásy delší než 13 znaků se spojovníkem, aby neblokovaly rozklad
  if (raw.includes('-')) continue;
  const stem = stripNominative(raw);
  const k = toAscii(stem);
  if (k.length < 3 || k.length > 13) continue;
  // Nepřidávej očividné 3členné složeniny typu paramārtha... jako atomy (ty chceme rozkládat!)
  if (/(vada|laksana|prapti|purvaka|sahita|svarupa|sarira|kosa|karana|nistha|samadhi|yoga|marga|buddhi|vidya|jnana|karma|brahma|atma)$/.test(k) && k.length >= 10) {
    continue;
  }
  const pat = guessPattern(stem, t.vyakarana);
  const pos = guessPos(t.vyakarana);
  const firstRoot = Array.isArray(t.roots) && t.roots[0] ? rootIdByAscii.get(toAscii(t.roots[0])) || '' : '';
  const mean = cleanMeaning(t.czShort);
  addStem(stem, stem, pos, mean, pat, firstRoot, pos.startsWith('příd') ? 'adj' : 'noun', 70);

  // Kmen v předním členu složeniny pro -an/-in (např. śarīrin -> śarīri, prāṇin -> prāṇi)
  if (stem.endsWith('in') && stem.length >= 5) {
    addStem(stem.slice(0, -1), stem, pos, mean, 'in-m', firstRoot, 'noun', 68);
  }
  if (stem.endsWith('an') && stem.length >= 5 && (pat === 'atman' || pat === 'brahman')) {
    addStem(stem.slice(0, -1), stem, pos, mean, pat, firstRoot, 'noun', 68);
  }
}

// 2. Všech 1 017 příčestí minulých (pp) z Dhātupāṭhy (např. āviṣṭa, juṣṭa, mūḍha, sahita, bādhita, kalpita…)
for (const r of allDhatu) {
  if (!r.pp || r.pp === '—') continue;
  const meanBase = cleanMeaning(r.meaning);
  for (const piece of String(r.pp).split('/')) {
    const pp = piece.trim().toLowerCase();
    const k = toAscii(pp);
    if (k.length < 3 || k.length > 11 || pp.includes(' ')) continue;
    addStem(pp, pp, 'příčestí min. (-ta)', `příčestí od ${r.root} (${meanBase})`, 'a-m', r.id, 'part', r.core ? 66 : 56);
  }
}

// 3. Krátké jednoslovné kmeny z etymology-index.json (z 48 knih sankara.cz!)
const etyPath = path.join(ROOT, 'dist/etymology-index.json');
if (fs.existsSync(etyPath)) {
  const ety = JSON.parse(fs.readFileSync(etyPath, 'utf8'));
  for (const w of ety.words || []) {
    const raw = String(w.w || '').trim().toLowerCase();
    if (!raw || raw.includes(' ') || raw.includes('-')) continue;
    // Jen čistá jednoslovná hesla (NE složeniny ani vyskloňované/vyčasované tvary!)
    const etymTxt = String(w.e || '');
    if (/tatpuru|bahuvr|karmadh|dvandva|dvigu|avyay[iī]bh|složenin/i.test(etymTxt)) continue;
    if (/\b(pád|instrumentál|genitiv|lokativ|ablativ|dativ|akuzativ|duál|imperativ|rozkaz|optativ|aorist|perfekt|imperfekt|slovesný tvar|min\. č\.|přít\. č\.|bud\. č\.|1\. os|2\. os|3\. os)\b/i.test(etymTxt)) continue;

    const stem = stripNominative(raw);
    const k = toAscii(stem);
    if (k.length < 3 || k.length > 11) continue;
    // Vynech zjevné finitní slovesné a pádové tvary
    if (/(ati|ate|anti|ante|syati|tva|tum|eyuh|yay[aā]|ena|asya|esu|asu|anam|inam|unam|bhih|bhyah|bhyam|ayoh|ani|ina)$/.test(k)) continue;

    const mean = cleanMeaning(w.t);
    if (!mean) continue;
    const pat = guessPattern(stem, etymTxt);
    const pos = guessPos(etymTxt, 'podst./příd. jm.');
    const firstRoot = Array.isArray(w.r) && w.r[0] ? rootIdByAscii.get(toAscii(w.r[0])) || '' : '';
    addStem(stem, stem, pos, mean, pat, firstRoot, pos.startsWith('příd') ? 'adj' : 'noun', 52 + Math.min(8, w.n || 1));
  }
}

// 4. Důležité doplňkové kmeny z Šankarovy prózy (BG 2 Upodghāta, BS-bhāṣya, Upanišady)
const BHASHYA_PROSE_STEMS = [
  ['pūrvaka', 'pūrvaka', 'zadní člen (bahuvrīhi)', 'předcházený čím, mající za základ', 'a-m', '', 'adj'],
  ['sahita', 'sahita', 'příčestí / příd. jm.', 'spojený s, doprovázený čím', 'a-m', '', 'part'],
  ['lakṣaṇa', 'lakṣaṇa', 'podst. jm. (stř.)', 'znak, charakteristika, vymezení', 'a-n', 'ext-laks', 'noun'],
  ['nirūpaṇa', 'nirūpaṇa', 'podst. jm. (stř.)', 'vyložení, určení, zkoumání povahy', 'a-n', 'rup', 'noun'],
  ['anuṣṭhāna', 'anuṣṭhāna', 'podst. jm. (stř.)', 'vykonávání, praktické uskutečňování', 'a-n', 'stha', 'noun'],
  ['pradarśana', 'pradarśana', 'podst. jm. (stř.)', 'názorné ukázání, předvedení (pra+√dṛś)', 'a-n', 'drs', 'noun'],
  ['saṃnyāsa', 'saṃnyāsa', 'podst. jm. (muž.)', 'úplné odložení, zřeknutí se činů', 'a-m', 'as', 'noun'],
  ['sannyāsa', 'saṃnyāsa', 'podst. jm. (muž.)', 'úplné odložení, zřeknutí se činů', 'a-m', 'as', 'noun'],
  ['niṣṭhā', 'niṣṭhā', 'podst. jm. (žen.)', 'pevné spočinutí, zakotvení, oddanost', 'aa-f', 'stha', 'noun'],
  ['niṣṭha', 'niṣṭhā', 'podst. jm. / příd. jm.', 'pevně spočívající, zakotvený v', 'a-m', 'stha', 'noun'],
  ['kaivalya', 'kaivalya', 'podst. jm. (stř.)', 'naprostá jednota, absolutní osvobození', 'a-n', '', 'noun'],
  ['arthin', 'arthin', 'příd. / podst. jm. (-in)', 'usilující o, toužící po (mokṣārthin)', 'in-m', '', 'adj'],
  ['arthi', 'arthin', 'příd. / podst. jm. (-in)', 'usilující o, toužící po', 'in-m', '', 'adj'],
  ['cetas', 'cetas', 'podst. jm. (stř. -as)', 'mysl, vědomí, nitro', 'as-n', 'cit', 'noun'],
  ['sammūḍha', 'sammūḍha', 'příčestí min. (-ta)', 'zcela zmatený, zaslepený (sam+√muh)', 'a-m', 'ext-muh', 'part'],
  ['mūḍha', 'mūḍha', 'příčestí min. (-ta)', 'zmatený, zaslepený (√muh)', 'a-m', 'ext-muh', 'part'],
  ['hiṃsā', 'hiṃsā', 'podst. jm. (žen.)', 'ubližování, násilí, zabíjení', 'aa-f', 'ext-hims', 'noun'],
  ['agnihotra', 'agnihotra', 'podst. jm. (stř.)', 'védská oběť ohni (pravidelný rituál)', 'a-n', '', 'noun'],
  ['śrauta', 'śrauta', 'příd. jm.', 'védský, stanovený zjevením śruti', 'a-m', 'sru', 'adj'],
  ['smārta', 'smārta', 'příd. jm.', 'tradiční, stanovený spisy smṛti', 'a-m', 'smr', 'adj'],
  ['kṣatriya', 'kṣatriya', 'podst. jm. (muž.)', 'válečník, ochránce řádu (kšatrija)', 'a-m', '', 'noun'],
  ['aśru', 'aśru', 'podst. jm. (stř.)', 'slza, slzy', 'u-m', '', 'noun'],
  ['ākula', 'ākula', 'příd. jm.', 'zkalený, neklidný, rozrušený', 'a-m', '', 'adj'],
  ['īkṣaṇa', 'īkṣaṇa', 'podst. jm. (stř.)', 'oko, pohled, vidění (√īkṣ)', 'a-n', 'iks', 'noun'],
  ['kṛpā', 'kṛpā', 'podst. jm. (žen.)', 'lítost, soucit', 'aa-f', '', 'noun'],
  ['āviṣṭa', 'āviṣṭa', 'příčestí min. (-ta)', 'přemožený, prostoupený, posedlý (ā+√viś)', 'a-m', 'vis', 'part'],
  ['kīrti', 'kīrti', 'podst. jm. (žen.)', 'sláva, čest, dobrá pověst', 'i-f', '', 'noun'],
  ['akīrti', 'akīrti', 'podst. jm. (žen.)', 'hanba, nesláva (a- + kīrti)', 'i-f', '', 'noun'],
  ['ārya', 'ārya', 'příd. / podst. jm.', 'ušlechtilý, vznešený', 'a-m', '', 'adj'],
  ['anārya', 'anārya', 'příd. jm.', 'neušlechtilý, nehodný (an- + ārya)', 'a-m', '', 'adj'],
  ['juṣṭa', 'juṣṭa', 'příčestí min. (-ta)', 'oblíbený, pěstovaný, vyhledávaný (√juṣ)', 'a-m', '', 'part'],
  ['mūla', 'mūla', 'podst. jm. (stř.)', 'kořen, původ, základ', 'a-n', '', 'noun'],
  ['doṣa', 'doṣa', 'podst. jm. (muž.)', 'vada, chyba, poskvrna', 'a-m', '', 'noun'],
  ['samuccaya', 'samuccaya', 'podst. jm. (muž.)', 'spojení, kombinace (např. jñāna-karma-samuccaya)', 'a-m', '', 'noun'],
  ['niṣedha', 'niṣedha', 'podst. jm. (muž.)', 'popření, zákaz, odmítnutí (ni+√sidh)', 'a-m', 'sidh', 'noun'],
  ['śuddhi', 'śuddhi', 'podst. jm. (žen.)', 'očista, čistota (√śudh)', 'i-f', 'ext-sudh', 'noun'],
  ['vikriyā', 'vikriyā', 'podst. jm. (žen.)', 'proměna, modifikace (vi+√kṛ)', 'aa-f', 'kr', 'noun'],
  ['kartṛtva', 'kartṛtva', 'podst. jm. (stř.)', 'konatelství, pocit „já konám“ (√kṛ)', 'a-n', 'kr', 'noun'],
  ['akartṛtva', 'akartṛtva', 'podst. jm. (stř.)', 'nekonatelství, prostota konání (a-+√kṛ)', 'a-n', 'kr', 'noun'],
  ['anekatva', 'anekatva', 'podst. jm. (stř.)', 'mnohost, ne-jednota (an- + eka + -tva)', 'a-n', '', 'noun'],
  ['ekatva', 'ekatva', 'podst. jm. (stř.)', 'jednota, jedinost (eka + -tva)', 'a-n', '', 'noun'],
  ['īṣat', 'īṣat', 'příslovce (avyaya)', 'nepatrně, maličko, byť jen trochu', '', '', 'avy'],
  ['īṣan', 'īṣat', 'příslovce (sandhi t→n)', 'nepatrně, maličko (před m/n)', '', '', 'avy'],
  ['yāvaj', 'yāvat', 'příslovce (sandhi t→j)', 'dokud, po celou dobu (yāvaj-jīvam)', '', '', 'avy'],
  ['sādhāraṇa', 'sādhāraṇa', 'příd. jm.', 'společný, obecný, sdílený všemi', 'a-m', '', 'adj'],
  ['bhasma', 'bhasman', 'podst. jm. (stř.)', 'popel (bhasmī-kṛta = obrácený v popel)', 'brahman', '', 'noun'],
  ['vaśa', 'vaśa', 'podst. jm. (muž.)', 'moc, ovládnutí, podrobení (vaśī-karoti)', 'a-m', '', 'noun'],
  ['prakaṭa', 'prakaṭa', 'příd. jm.', 'zjevný, patrný, odhalený', 'a-m', '', 'adj'],
  ['spaṣṭa', 'spaṣṭa', 'příd. jm.', 'jasný, zřetelný, zřejmý', 'a-m', '', 'adj'],
  ['dṛḍha', 'dṛḍha', 'příd. jm.', 'pevný, silný, neotřesitelný', 'a-m', '', 'adj'],
  ['śithila', 'śithila', 'příd. jm.', 'uvolněný, zeslabený', 'a-m', '', 'adj'],
  ['ghana', 'ghana', 'příd. / podst. jm.', 'hutný, celistvý, kompaktní (prajñānaghana)', 'a-m', '', 'adj'],
  ['aṅga', 'aṅga', 'podst. jm. (stř.)', 'úd, součást; přijetí (aṅgī-karoti = přijímá)', 'a-n', '', 'noun'],
  ['tuccha', 'tuccha', 'příd. jm.', 'nicotný, prázdný, nepodstatný', 'a-m', '', 'adj'],
  ['tanmaya', 'tanmaya', 'příd. jm.', 'zcela sjednocený s Tím, prostoupený Tím', 'a-m', '', 'adj'],
  ['prāṇin', 'prāṇin', 'podst. jm. (muž. -in)', 'živá bytost, tvor nadaný dechem', 'in-m', '', 'noun'],
  ['śrī', 'śrī', 'čestný titul / podst. jm.', 'vznešený, požehnaný, zářící (Śrī-Bhagavān)', 'ii-f', '', 'adj'],
  ['bhagavān', 'bhagavat', 'podst. jm. (muž. -vat)', 'Vznešený Pán nadaný šesti dokonalostmi', 'vat-m', '', 'noun'],
  ['bhagavat', 'bhagavat', 'podst. jm. (muž. -vat)', 'Vznešený Pán nadaný šesti dokonalostmi', 'vat-m', '', 'noun'],
  ['sambandha', 'sambandha', 'podst. jm. (muž.)', 'vztah, spojení, souvislost', 'a-m', 'bandh', 'noun'],
  ['pratiṣedha', 'pratiṣedha', 'podst. jm. (muž.)', 'popření, vyvrácení, negace', 'a-m', 'sidh', 'noun'],
  ['kalpita', 'kalpita', 'příčestí min. (-ta)', 'vymyšlený, promítnutý myslí (√kḷp)', 'a-m', '', 'part'],
  ['bādhita', 'bādhita', 'příčestí min. (-ta)', 'zrušený, vyvrácený poznáním (√bādh)', 'a-m', '', 'part'],
  ['avacchinna', 'avacchinna', 'příčestí min. (-na)', 'vymezený, ohraničený (ava+√chid)', 'a-m', 'chid', 'part'],
  ['upahita', 'upahita', 'příčestí min. (-ta)', 'podmíněný přívažkem upādhi (upa+√dhā)', 'a-m', 'dha', 'part'],
  ['pratipādita', 'pratipādita', 'příčestí min. (-ta)', 'vyložený, učený, prokázaný (prati+√pad)', 'a-m', 'pad', 'part'],
  ['codita', 'codita', 'příčestí min. (-ta)', 'přikázaný písmem, podnícený (√cud)', 'a-m', '', 'part'],
  ['vyavahāra', 'vyavahāra', 'podst. jm. (muž.)', 'světské jednání, běžná empirická praxe', 'a-m', 'hr', 'noun'],
  ['ācāra', 'ācāra', 'podst. jm. (muž.)', 'chování, mravní jednání, tradice', 'a-m', 'car', 'noun'],
  ['puṇya', 'puṇya', 'podst. jm. (stř.)', 'zásluha, ctnostný čin', 'a-n', '', 'noun'],
  ['pāpa', 'pāpa', 'podst. jm. (stř.)', 'hřích, nepravost, nepříznivý čin', 'a-n', '', 'noun'],
  ['śubha', 'śubha', 'příd. jm.', 'příznivý, dobrý, čistý', 'a-m', '', 'adj'],
  ['aśubha', 'aśubha', 'příd. jm.', 'nepříznivý, nečistý', 'a-m', '', 'adj'],
  ['iṣṭa', 'iṣṭa', 'příčestí min. (-ta)', 'žádoucí, oblíbený, chtěný (√iṣ)', 'a-m', 'is', 'part'],
  ['aniṣṭa', 'aniṣṭa', 'příd. jm.', 'nežádoucí, nepříjemný', 'a-m', 'is', 'adj'],
  ['priya', 'priya', 'příd. jm.', 'milý, drahý', 'a-m', '', 'adj'],
  ['apriya', 'apriya', 'příd. jm.', 'nemilý, nepříjemný', 'a-m', '', 'adj'],
  ['vyakta', 'vyakta', 'příčestí / příd. jm.', 'projevený, zjevný (vi+√añj)', 'a-m', '', 'part'],
  ['avyakta', 'avyakta', 'příd. / podst. jm.', 'neprojevený, skrytá prapříčina', 'a-n', '', 'adj'],
  ['kṣara', 'kṣara', 'příd. jm.', 'pomíjivý, rozpadající se', 'a-m', '', 'adj'],
  ['bāhya', 'bāhya', 'příd. jm.', 'vnější, zevní', 'a-m', '', 'adj'],
  ['ābhyantara', 'ābhyantara', 'příd. jm.', 'vnitřní, niterný', 'a-m', '', 'adj'],
  ['sāmānya', 'sāmānya', 'podst. jm. (stř.)', 'obecnost, obecná povaha', 'a-n', '', 'noun'],
  ['viśeṣa', 'viśeṣa', 'podst. jm. (muž.)', 'zvláštnost, odlišnost, specifikum', 'a-m', '', 'noun'],
  ['vṛddhi', 'vṛddhi', 'podst. jm. (žen.)', 'růst, vzrůst, zesílení', 'i-f', 'vrdh', 'noun'],
  ['kṣaya', 'kṣaya', 'podst. jm. (muž.)', 'úbytek, zánik, rozklad', 'a-m', '', 'noun'],
  ['hāni', 'hāni', 'podst. jm. (žen.)', 'ztráta, zánik, újma (√hā)', 'i-f', 'ha', 'noun'],
  ['sādhya', 'sādhya', 'gerundivum (-ya)', 'cíl, co má být dosaženo (√sādh)', 'a-n', '', 'part'],
  ['niyama', 'niyama', 'podst. jm. (muž.)', 'pravidlo, kázeň, vymezení', 'a-m', 'yam', 'noun'],
  ['dhāraṇa', 'dhāraṇa', 'podst. jm. (stř.)', 'udržování, nesení (√dhṛ)', 'a-n', 'dhr', 'noun'],
  ['svarga', 'svarga', 'podst. jm. (muž.)', 'nebe, nebeský svět požitků', 'a-m', '', 'noun'],
  ['nityatva', 'nityatva', 'podst. jm. (stř.)', 'věčnost, neproměnnost', 'a-n', '', 'noun'],
  ['mithyātva', 'mithyātva', 'podst. jm. (stř.)', 'zdánlivost, neskutečnost', 'a-n', '', 'noun'],
  ['ātmatva', 'ātmatva', 'podst. jm. (stř.)', 'povaha Já', 'a-n', '', 'noun'],
  ['brahmatva', 'brahmatva', 'podst. jm. (stř.)', 'povaha Brahman', 'a-n', '', 'noun'],
  ['śāṅkara', 'śāṅkara', 'příd. jm.', 'Šankarův (patřící Ádi Šankaráčárjovi)', 'a-m', '', 'adj'],
  ['śaṅkara', 'śaṅkara', 'podst. jm. (muž.)', 'Šankara (Ádi Šankaráčárja / Šiva)', 'a-m', '', 'noun'],
  ['jñāpaka', 'jñāpaka', 'příd. / podst. jm.', 'oznamující, prokazující, důkaz (√jñā)', 'a-n', 'jna', 'adj'],
  ['pratyavāya', 'pratyavāya', 'podst. jm. (muž.)', 'provinění, újma, hřích z opomenutí', 'a-m', '', 'noun'],
  ['akartṛ', 'akartṛ', 'podst. jm. (muž. -ṛ)', 'nekonatel (Já prosté konatelství)', 'r-m', 'kr', 'noun'],
  ['karmin', 'karmin', 'podst. jm. (muž. -in)', 'stoupenec činů, rituálně jednající člověk', 'in-m', 'kr', 'noun'],
  ['sāgara', 'sāgara', 'podst. jm. (muž.)', 'oceán, moře (śokasāgara)', 'a-m', '', 'noun'],
  ['vibhāga', 'vibhāga', 'podst. jm. (muž.)', 'rozdělení, oddělení, rozlišení (vi+√bhaj)', 'a-m', 'bhaj', 'noun'],
  ['vacana', 'vacana', 'podst. jm. (stř.)', 'výrok, slovo, vyslovení (√vac)', 'a-n', 'vac', 'noun'],
  ['āśraya', 'āśraya', 'podst. jm. (muž.)', 'opora, základ, sídlo, útočiště (ā+√śri)', 'a-m', 'sri', 'noun'],
  ['vyatirikta', 'vyatirikta', 'příčestí / příd. jm.', 'odlišný, oddělený, přesahující (vi+ati+√ric)', 'a-m', '', 'part'],
  ['vyatiriktatva', 'vyatiriktatva', 'podst. jm. (stř.)', 'odlišnost, oddělenost od něčeho', 'a-n', '', 'noun'],
  ['apekṣa', 'apekṣa', 'příd. / podst. jm.', 'vyžadující, předpokládající, vztažený k', 'a-m', 'iks', 'adj'],
  ['apekṣā', 'apekṣā', 'podst. jm. (žen.)', 'závislost, ohled, požadavek', 'aa-f', 'iks', 'noun'],
  ['sambhava', 'sambhava', 'podst. jm. (muž.)', 'možnost, vznik, souběžná existence (sam+√bhū)', 'a-m', 'bhu', 'noun'],
  ['asambhava', 'asambhava', 'podst. jm. (muž.)', 'nemožnost, neslučitelnost (a-+sambhava)', 'a-m', 'bhu', 'noun'],
  ['uddharaṇa', 'uddharaṇa', 'podst. jm. (stř.)', 'vyproštění, pozvednutí, záchrana (ud+√hṛ)', 'a-n', 'hr', 'noun'],
  ['sāṅkhya', 'sāṅkhya', 'podst. / příd. jm.', 'sánkhja, cesta rozlišujícího poznání Já', 'a-n', '', 'noun'],
  ['sāṃkhya', 'sāṅkhya', 'podst. / příd. jm.', 'sánkhja, cesta rozlišujícího poznání Já', 'a-n', '', 'noun'],
  ['bhāva', 'bhāva', 'podst. jm. (muž.)', 'bytí, existence, povaha, stav (√bhū)', 'a-m', 'bhu', 'noun'],
  ['abhāva', 'abhāva', 'podst. jm. (muž.)', 'nebytí, nepřítomnost, absence (a-+bhāva)', 'a-m', 'bhu', 'noun'],
  ['janma', 'janman', 'podst. jm. (stř.)', 'zrození, vznik, původ (√jan)', 'brahman', 'jan', 'noun'],
  ['bhoktṛtva', 'bhoktṛtva', 'podst. jm. (stř.)', 'zakoušitelství, pocit „já prožívám“ (√bhuj)', 'a-n', 'bhuj', 'noun'],
  ['nimagna', 'nimagna', 'příčestí min. (-na)', 'ponořený, tonoucí (ni+√majj)', 'a-m', '', 'part'],
  ['upodghāta', 'upodghāta', 'podst. jm. (muž.)', 'úvod, metodologický vstup do výkladu', 'a-m', '', 'noun'],
  ['vāda', 'vāda', 'podst. jm. (muž.)', 'nauka, filosofický výklad, rozprava (√vad)', 'a-m', 'vad', 'noun'],
  ['mahad', 'mahat', 'podst. / příd. jm. (sandhi t→d)', 'mahat (kosmický intelekt), velký', 'vat-m', '', 'noun'],
  ['tanmātra', 'tanmātra', 'podst. jm. (stř.)', 'jemný prvek (tanmátra)', 'a-n', '', 'noun'],
  ['ūrdhva', 'ūrdhva', 'příd. jm. / příslovce', 'horní, nahoře, směřující vzhůru', 'a-m', '', 'adj'],
  ['adhaḥ', 'adhas', 'příslovce', 'dolů, dole, spodní', '', '', 'avy'],
  ['adhas', 'adhas', 'příslovce', 'dolů, dole, spodní', '', '', 'avy'],
  ['śākhā', 'śākhā', 'podst. jm. (žen.)', 'větev, odnož', 'aa-f', '', 'noun'],
  ['vṛkṣa', 'vṛkṣa', 'podst. jm. (muž.)', 'strom', 'a-m', '', 'noun'],
  ['rakṣaṇa', 'rakṣaṇa', 'podst. jm. (stř.)', 'ochrana, udržování (√rakṣ)', 'a-n', '', 'noun'],
  ['pravṛtta', 'pravṛtta', 'příčestí min. (-ta)', 'rozvinutý, probíhající, trvající (pra+√vṛt)', 'a-m', 'vrt', 'part'],
  ['anādi', 'anādi', 'příd. jm.', 'bezpočátečný, bez počátku', 'i-m', '', 'adj'],
  ['ananta', 'ananta', 'příd. jm.', 'nekonečný, bez konce', 'a-m', '', 'adj'],
  ['saṃtāna', 'saṃtāna', 'podst. jm. (muž.)', 'nepřetržitý proud, řada', 'a-m', 'tan', 'noun'],
  ['santāna', 'saṃtāna', 'podst. jm. (muž.)', 'nepřetržitý proud, řada', 'a-m', 'tan', 'noun'],
  ['asi', 'asi', 'podst. jm. (muž.)', 'meč (samyagjñānāsi = meč pravého poznání)', 'i-m', '', 'noun'],
  ['śastra', 'śastra', 'podst. jm. (stř.)', 'zbraň, sekera, meč', 'a-n', '', 'noun'],
  ['asaṅga', 'asaṅga', 'podst. / příd. jm.', 'odpoutanost, nelpění', 'a-m', '', 'noun'],
  ['samūla', 'samūla', 'příd. jm.', 'i s kořenem, od kořene', 'a-m', '', 'adj'],
  ['pravāla', 'pravāla', 'podst. jm. (muž.)', 'výhonek, mladý pupen', 'a-m', '', 'noun'],
  ['pravṛddha', 'pravṛddha', 'příčestí min. (-ta)', 'vzrostlý, živený, zmohutnělý (pra+√vṛdh)', 'a-m', 'vrdh', 'part'],
  ['mukhya', 'mukhya', 'příd. jm.', 'hlavní, přední, prvotní', 'a-m', '', 'adj'],
  ['kṣaṇa', 'kṣaṇa', 'podst. jm. (muž.)', 'okamžik, prchavý moment', 'a-m', '', 'noun'],
  ['aṇu', 'aṇu', 'příd. / podst. jm.', 'nepatrný, atom, zrnko', 'u-m', '', 'adj'],
  ['manuṣya', 'manuṣya', 'podst. jm. (muž.)', 'člověk, lidský', 'a-m', '', 'noun'],
  ['adhikāra', 'adhikāra', 'podst. jm. (muž.)', 'způsobilost, oprávnění, oblast působnosti', 'a-m', 'kr', 'noun'],
  ['avāntara', 'avāntara', 'příd. jm.', 'druhotný, vedlejší, dílčí', 'a-m', '', 'adj'],
  ['jana', 'jana', 'podst. jm. (muž.)', 'lidé, lidstvo, živá bytost (√jan)', 'a-m', 'jan', 'noun'],
  ['adhipa', 'adhipa', 'podst. jm. (muž.)', 'vládce, pán, svrchovaný král (adhi+√pā)', 'a-m', 'pa', 'noun'],
  ['vināśa', 'vināśa', 'podst. jm. (muž.)', 'zánik, rozplynutí, zničení (vi+√naś)', 'a-m', 'nas', 'noun'],
  ['nāśa', 'nāśa', 'podst. jm. (muž.)', 'zánik, zkáza (√naś)', 'a-m', 'nas', 'noun'],
  ['abhiprāya', 'abhiprāya', 'podst. jm. (muž.)', 'záměr, úmysl, zamýšlený smysl (abhi+pra+√i)', 'a-m', 'i', 'noun'],
  ['bheda', 'bheda', 'podst. jm. (muž.)', 'rozdíl, rozmanitost, mnohost (√bhid)', 'a-m', 'bhid', 'noun'],
  ['ghaṭa', 'ghaṭa', 'podst. jm. (muž.)', 'hliněná nádoba, džbán (klasický příklad v advaitě)', 'a-m', '', 'noun'],
];
for (const [comp, lemma, pos, mean, pat, rootId, kind] of BHASHYA_PROSE_STEMS) {
  addStem(comp, lemma, pos, mean, pat, rootId, kind, 95);
}

// Exportuj jako kompaktní pole [comp, lemma, pos, mean, pat, rootId, kind]
const rows = Array.from(map.values()).map((x) => [
  x.comp,
  x.lemma,
  x.pos,
  x.mean,
  x.pat,
  x.rootId,
  x.kind,
]);

fs.writeFileSync(OUT_FILE, JSON.stringify(rows));
const sizeKB = Math.round(fs.statSync(OUT_FILE).size / 1024);
console.log(`Built ${OUT_FILE}: ${rows.length} clean Sanskrit compound stems (${sizeKB} KB)`);
