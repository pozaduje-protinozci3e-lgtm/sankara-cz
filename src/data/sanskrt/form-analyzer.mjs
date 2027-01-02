// ============================================================================
// Inteligentní morfologický analyzátor sanskrtských slovesných tvarů (Vyākaraṇa)
// pro sankara.cz/sanskrt/
//
// Umožňuje studentovi zadat LIBOVOLNÝ tvar z textu (v IAST, bez diakritiky
// i v dévanágarí — např. "prahur", "prāhur", "प्राहुर्", "proktam", "dṛśyante",
// "vyapnoti", "uttisthati", "upadaya", "kuryad", "uvaca", "vidur", "pasyanty")
// a okamžitě rozpozná:
//   1. vnější koncové sandhi (-ur → -uḥ, -o → -aḥ, -d → -t, -y → -i, avagraha)
//   2. až 3 předpony (upasarga) včetně vnitřního samohláskového i souhláskového
//      sandhi (prā- → pra+ā, pro- → pra+u, vy- → vi+, uttiṣṭh- → ud+tiṣṭh-…)
//   3. přesný čas, způsob, rod, osobu, číslo (ze všech 1 017 kořenů × ~130 000
//      vyčasovaných tvarů + 300+ perfektních/aoristových tvarů + příčestí,
//      gerundií, infinitivů, gerundiv, kauzativ a desiderativ)
// ============================================================================

import { conjugateRoot, iastToDeva, TWENTY_UPASARGAS } from './grammar-engine.mjs';

// ----------------------------------------------------------------------------
// 1. Převod Dévanágarí -> IAST a normalizace vstupu
// ----------------------------------------------------------------------------
const DEVA_VOWELS = {
  'अ': 'a', 'आ': 'ā', 'इ': 'i', 'ई': 'ī', 'उ': 'u', 'ऊ': 'ū',
  'ऋ': 'ṛ', 'ॠ': 'ṝ', 'ऌ': 'ḷ', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
};
const DEVA_MATRAS = {
  'ा': 'ā', 'ि': 'i', 'ी': 'ī', 'ु': 'u', 'ू': 'ū',
  'ृ': 'ṛ', 'ॄ': 'ṝ', 'ॢ': 'ḷ', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
};
const DEVA_CONS = {
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ṅ',
  'च': 'c', 'छ': 'ch', 'ज': 'j', 'झ': 'jh', 'ञ': 'ñ',
  'ट': 'ṭ', 'ठ': 'ṭh', 'ड': 'ḍ', 'ढ': 'ḍh', 'ण': 'ṇ',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'ḷ', 'व': 'v',
  'श': 'ś', 'ष': 'ṣ', 'स': 's', 'ह': 'h',
};

export function devaToIast(input) {
  const s = String(input || '');
  if (!/[\u0900-\u097F]/.test(s)) return s;
  let out = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (DEVA_CONS[ch]) {
      out += DEVA_CONS[ch];
      const next = s[i + 1];
      if (next === '्') {
        i++; // virāma: potlačí inherentní 'a'
      } else if (DEVA_MATRAS[next]) {
        out += DEVA_MATRAS[next];
        i++;
      } else {
        out += 'a';
      }
    } else if (DEVA_VOWELS[ch]) {
      out += DEVA_VOWELS[ch];
    } else if (ch === 'ं') {
      out += 'ṃ';
    } else if (ch === 'ः') {
      out += 'ḥ';
    } else if (ch === 'ँ') {
      out += 'm̐';
    } else if (ch === 'ऽ') {
      out += "'";
    } else if (ch === '।') {
      out += ' ';
    } else if (ch === '॥') {
      out += ' ';
    } else {
      out += ch;
    }
  }
  return out;
}

export function toAsciiKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z]/g, '');
}

function cleanInputIast(raw) {
  const iast = devaToIast(String(raw || '').trim())
    .replace(/^[√\s.,;:!?()\[\]„“"'"«»—–-]+/, (m) => (m.includes("'") || m.includes('’') ? "'" : ''))
    .replace(/[\s.,;:!?()\[\]„“""«»—–।॥0-9-]+$/g, '')
    .toLowerCase();
  return iast;
}

// ----------------------------------------------------------------------------
// 2. České gramatické popisky časů, rodů, osob a předpon
// ----------------------------------------------------------------------------
export const TENSE_LABELS = {
  lat: 'Přítomný čas (Laṭ)',
  lan: 'Imperfektum · minulý čas (Laṅ)',
  lot: 'Rozkazovací způsob (Loṭ)',
  vidhilin: 'Optativ · „měl by / kéž by“ (Vidhiliṅ)',
  lrt: 'Budoucí čas (Lṛṭ)',
  lit: 'Perfektum · minulý/gnómický čas (Liṭ)',
  lun: 'Aorist · dějový minulý čas (Luṅ)',
  inj: 'Injunktiv aoristu · zákazový rozkazovací způsob (mā + Luṅ)',
  pp: 'Příčestí minulé trpné (Kta · -ta/-na)',
  ger: 'Přechodník / gerundium (Ktvā / Lyap)',
  inf: 'Infinitiv (Tumun · -tum)',
  presPart: 'Příčestí přítomné (Śatṛ / Śānac)',
  gerundive: 'Gerundivum · „hodný / má být“ (Kṛtya)',
  caus: 'Kauzativ · přiměvací tvar (Ṇic · -aya-)',
  'caus-lat': 'Kauzativ · přítomný čas (Ṇic · Laṭ)',
  'caus-lan': 'Kauzativ · minulý čas (Ṇic · Laṅ)',
  'caus-lot': 'Kauzativ · rozkazovací způsob (Ṇic · Loṭ)',
  'caus-vidhilin': 'Kauzativ · optativ (Ṇic · Vidhiliṅ)',
  desid: 'Desiderativ · přací tvar (San · „touží…“)',
};

export const VOICE_LABELS = {
  P: 'Parasmaipada (činný rod)',
  A: 'Ātmanepada (střední rod)',
  PASS: 'Karmaṇi (trpný rod · pasivum)',
};

const PERSON_NUM_LABELS = [
  ['3. os. j. č. (on/ona/ono)', '3. os. duál (oni dva)', '3. os. mn. č. (oni / mudrci)'],
  ['2. os. j. č. (ty)', '2. os. duál (vy dva)', '2. os. mn. č. (vy)'],
  ['1. os. j. č. (já)', '1. os. duál (my dva)', '1. os. mn. č. (my)'],
];

// Mapa 20 předpon + doplňkových předpon pro lidsky srozumitelný výklad
const UPASARGA_META = new Map();
for (const u of TWENTY_UPASARGAS) {
  const key = toAsciiKey(u.pre.split('/')[0]);
  UPASARGA_META.set(key, { pre: u.pre, deva: u.deva, sense: u.sense });
}
UPASARGA_META.set('nir', { pre: 'nir- / niḥ-', deva: 'निर्', sense: 'ven, bez, prostý čeho' });
UPASARGA_META.set('nis', { pre: 'niḥ- / nis-', deva: 'निस्', sense: 'ven, bez, prostý čeho' });
UPASARGA_META.set('dur', { pre: 'dur- / duḥ-', deva: 'दुर्', sense: 'těžce, zle, obtížně' });
UPASARGA_META.set('dus', { pre: 'duḥ- / dus-', deva: 'दुस्', sense: 'těžce, zle, obtížně' });
UPASARGA_META.set('ud', { pre: 'ud- / ut-', deva: 'उद्', sense: 'vzhůru, ven, povznést' });
UPASARGA_META.set('ut', { pre: 'ut- / ud-', deva: 'उत्', sense: 'vzhůru, ven, povznést' });
UPASARGA_META.set('aa', { pre: 'ā-', deva: 'आ', sense: 'k sobě, zcela, až po' });
UPASARGA_META.set('neg-a', { pre: 'a- (zápor)', deva: 'अ', sense: 'ne-, bez- (záporná předpona)' });
UPASARGA_META.set('neg-an', { pre: 'an- (zápor)', deva: 'अन्', sense: 'ne-, bez- (záporná předpona před samohláskou)' });
UPASARGA_META.set('srad', { pre: 'śrad-', deva: 'श्रद्', sense: 'vložit srdce, důvěřovat (śraddhā)' });
UPASARGA_META.set('antar', { pre: 'antar-', deva: 'अन्तर्', sense: 'uvnitř, mezi, do nitra' });
UPASARGA_META.set('punar', { pre: 'punar-', deva: 'पुनर्', sense: 'znovu, opět, zpět' });
UPASARGA_META.set('avis', { pre: 'āvis- / āvir-', deva: 'आविस्', sense: 'zjevně, na povrch, projevit se' });
UPASARGA_META.set('tiras', { pre: 'tiras-', deva: 'तिरस्', sense: 'stranou, zakrýt, přehlédnout' });
UPASARGA_META.set('puras', { pre: 'puras-', deva: 'पुरस्', sense: 'vpředu, před sebe' });
UPASARGA_META.set('alam', { pre: 'alam-', deva: 'अलम्', sense: 'dostatečně, ozdobit' });

// ----------------------------------------------------------------------------
// 3. Kurátorovaná databáze perfekta (Liṭ), aoristu (Luṅ) a nepravidelných tvarů
//    (nejčastější slovesné tvary Bhagavadgíty, Upanišad a Šankarových bhāṣyí)
// ----------------------------------------------------------------------------
// Formát: [rootId, iastForm, tense, voice, personIdx (0=3.,1=2.,2=1.), numIdx (0=sg,1=du,2=pl), extraNote?]
const CURATED_FORMS = [
  // √ah — defektivní perfektum (ext-ah) — KLÍČOVÉ v Gítě a bhāṣyách (prāhuḥ / prāhur / prāha / āha / āhuḥ)
  ['ext-ah', 'āha', 'lit', 'P', 0, 0, 'Defektivní perfektum s přítomným významem „praví / řekl / učí“ (v ostatních časech se doplňuje kořeny √brū a √vac).'],
  ['ext-ah', 'āhatuḥ', 'lit', 'P', 0, 1, 'Defektivní perfektum (oni dva praví / řekli).'],
  ['ext-ah', 'āhuḥ', 'lit', 'P', 0, 2, 'Defektivní perfektum s přítomným významem „praví / říkají / učí (mudrci, písma)“ — s předponou pra-: prāhuḥ / prāhur.'],
  ['ext-ah', 'āttha', 'lit', 'P', 1, 0, 'Defektivní perfektum (ty pravíš / jsi řekl).'],
  ['ext-ah', 'āhathuḥ', 'lit', 'P', 1, 1, 'Defektivní perfektum (vy dva pravíte).'],

  // √brū — nepravidelné tvary (ext-bru)
  ['ext-bru', 'bravīti', 'lat', 'P', 0, 0],
  ['ext-bru', 'brūtaḥ', 'lat', 'P', 0, 1],
  ['ext-bru', 'bruvanti', 'lat', 'P', 0, 2],
  ['ext-bru', 'bravīṣi', 'lat', 'P', 1, 0],
  ['ext-bru', 'bravīmi', 'lat', 'P', 2, 0],
  ['ext-bru', 'brūmaḥ', 'lat', 'P', 2, 2],
  ['ext-bru', 'brūte', 'lat', 'A', 0, 0],
  ['ext-bru', 'bruvate', 'lat', 'A', 0, 2],
  ['ext-bru', 'bruve', 'lat', 'A', 2, 0],
  ['ext-bru', 'abravīt', 'lan', 'P', 0, 0],
  ['ext-bru', 'abruvan', 'lan', 'P', 0, 2],
  ['ext-bru', 'abravam', 'lan', 'P', 2, 0],
  ['ext-bru', 'abrūta', 'lan', 'A', 0, 0],
  ['ext-bru', 'brūhi', 'lot', 'P', 1, 0],
  ['ext-bru', 'bravītu', 'lot', 'P', 0, 0],
  ['ext-bru', 'brūyāt', 'vidhilin', 'P', 0, 0],
  ['ext-bru', 'brūyuḥ', 'vidhilin', 'P', 0, 2],
  ['ext-bru', 'brūyām', 'vidhilin', 'P', 2, 0],

  // √vac — uvāca, ūcuḥ, avocat
  ['vac', 'uvāca', 'lit', 'P', 0, 0],
  ['vac', 'ūcatuḥ', 'lit', 'P', 0, 1],
  ['vac', 'ūcuḥ', 'lit', 'P', 0, 2],
  ['vac', 'uvaktha', 'lit', 'P', 1, 0],
  ['vac', 'ūce', 'lit', 'A', 0, 0],
  ['vac', 'ūcire', 'lit', 'A', 0, 2],
  ['vac', 'avocat', 'lun', 'P', 0, 0],
  ['vac', 'avocan', 'lun', 'P', 0, 2],
  ['vac', 'avocam', 'lun', 'P', 2, 0],
  ['vac', 'vācya', 'gerundive', 'PASS', -1, -1],

  // √vid — defektivní perfektum veda / viduḥ / vidma
  ['vid', 'veda', 'lit', 'P', 0, 0, 'Perfektum s přítomným významem (3. i 1. os. j. č.): „ví / zná“ (známé jako Veda — vědění).'],
  ['vid', 'vettha', 'lit', 'P', 1, 0],
  ['vid', 'vidatuḥ', 'lit', 'P', 0, 1],
  ['vid', 'viduḥ', 'lit', 'P', 0, 2, 'Perfektum s přítomným významem: „vědí / znají (moudří)“ — často v sandhi jako vidur.'],
  ['vid', 'vidma', 'lit', 'P', 2, 2],
  ['vid', 'vidmaḥ', 'lit', 'P', 2, 2],
  ['vid', 'viddhi', 'lot', 'P', 1, 0],
  ['vid', 'vidyāt', 'vidhilin', 'P', 0, 0],
  ['vid', 'vidyuḥ', 'vidhilin', 'P', 0, 2],
  ['vid', 'vedya', 'gerundive', 'PASS', -1, -1],

  // √bhū — babhūva, abhūt, bhūyāt, injunktiv bhūḥ/bhūt (mā bhūr = nebuď!)
  ['bhu', 'babhūva', 'lit', 'P', 0, 0],
  ['bhu', 'babhūvatuḥ', 'lit', 'P', 0, 1],
  ['bhu', 'babhūvuḥ', 'lit', 'P', 0, 2],
  ['bhu', 'babhūvitha', 'lit', 'P', 1, 0],
  ['bhu', 'babhūvima', 'lit', 'P', 2, 2],
  ['bhu', 'abhūt', 'lun', 'P', 0, 0],
  ['bhu', 'abhūvan', 'lun', 'P', 0, 2],
  ['bhu', 'abhūvam', 'lun', 'P', 2, 0],
  ['bhu', 'bhūḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu bez augmentu (Pāṇini 3.3.175): ve spojení se zákazovou částicí mā znamená „nebuď!“ (BG 2.47: mā karmaphalahetur bhūr).'],
  ['bhu', 'bhūt', 'inj', 'P', 0, 0, 'Injunktiv aoristu bez augmentu: s částicí mā znamená „nechť není / nechť se nestane!“ (mā bhūt).'],
  ['bhu', 'bhūyāt', 'vidhilin', 'P', 0, 0],
  ['bhu', 'bhavya', 'gerundive', 'PASS', -1, -1],

  // Další klíčové injunktivy aoristu po zákazové částici mā (Pāṇini 3.3.175)
  ['suc', 'śucaḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „netruchli! nermuť se!“ (BG 18.66: mā śucaḥ).'],
  ['gam', 'gamaḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „nechoď! neupadej!“ (BG 2.3: klaibyaṃ mā sma gamaḥ).'],
  ['gam', 'gāḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „nechoď! neupadej!“'],
  ['kr', 'kṛthāḥ', 'inj', 'A', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „nečiň! nedělej!“'],
  ['da', 'dāḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „nedávej!“'],
  ['stha', 'sthāḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „nestůj! neotálej!“'],
  ['vac', 'vocaḥ', 'inj', 'P', 1, 0, 'Injunktiv aoristu: s částicí mā znamená „neříkej!“'],

  // √hu — 3. třída (juhotyādi) nepravidelné 3. mn. č. bez -n- (juhvati!)
  ['ext-hu', 'juhvati', 'lat', 'P', 0, 2],
  ['ext-hu', 'juhvatu', 'lot', 'P', 0, 2],
  ['ext-hu', 'ajuhavuḥ', 'lan', 'P', 0, 2],

  // √as — āsa, āsuḥ, edhi
  ['as', 'āsa', 'lit', 'P', 0, 0],
  ['as', 'āsatuḥ', 'lit', 'P', 0, 1],
  ['as', 'āsuḥ', 'lit', 'P', 0, 2],
  ['as', 'edhi', 'lot', 'P', 1, 0],
  ['as', 'sat', 'presPart', 'P', -1, -1],
  ['as', 'santaḥ', 'presPart', 'P', -1, -1],
  ['as', 'sataḥ', 'presPart', 'P', -1, -1],
  ['as', 'sati', 'presPart', 'P', -1, -1],
  ['as', 'satī', 'presPart', 'P', -1, -1],

  // √kṛ — cakāra, cakruḥ, cakre, akārṣīt, kārya
  ['kr', 'cakāra', 'lit', 'P', 0, 0],
  ['kr', 'cakratuḥ', 'lit', 'P', 0, 1],
  ['kr', 'cakruḥ', 'lit', 'P', 0, 2],
  ['kr', 'cakartha', 'lit', 'P', 1, 0],
  ['kr', 'cakre', 'lit', 'A', 0, 0],
  ['kr', 'cakrire', 'lit', 'A', 0, 2],
  ['kr', 'akārṣīt', 'lun', 'P', 0, 0],
  ['kr', 'akārṣuḥ', 'lun', 'P', 0, 2],
  ['kr', 'akṛta', 'lun', 'A', 0, 0],
  ['kr', 'kurvan', 'presPart', 'P', -1, -1],
  ['kr', 'kurvāṇa', 'presPart', 'A', -1, -1],
  ['kr', 'kārya', 'gerundive', 'PASS', -1, -1],
  ['kr', 'kṛtya', 'ger', 'P', -1, -1],

  // √gam — jagāma, jagmuḥ, agamat
  ['gam', 'jagāma', 'lit', 'P', 0, 0],
  ['gam', 'jagmatuḥ', 'lit', 'P', 0, 1],
  ['gam', 'jagmuḥ', 'lit', 'P', 0, 2],
  ['gam', 'agamat', 'lun', 'P', 0, 0],
  ['gam', 'agaman', 'lun', 'P', 0, 2],
  ['gam', 'agamam', 'lun', 'P', 2, 0],
  ['gam', 'gamya', 'ger', 'P', -1, -1],

  // √dṛś — dadarśa, dadṛśuḥ, adrākṣīt, dṛśya
  ['drs', 'dadarśa', 'lit', 'P', 0, 0],
  ['drs', 'dadṛśatuḥ', 'lit', 'P', 0, 1],
  ['drs', 'dadṛśuḥ', 'lit', 'P', 0, 2],
  ['drs', 'dadṛśe', 'lit', 'A', 0, 0],
  ['drs', 'dadṛśire', 'lit', 'A', 0, 2],
  ['drs', 'adrākṣīt', 'lun', 'P', 0, 0],
  ['drs', 'adrākṣuḥ', 'lun', 'P', 0, 2],
  ['drs', 'adarśat', 'lun', 'P', 0, 0],
  ['drs', 'dṛśya', 'gerundive', 'PASS', -1, -1],

  // √jñā — jajñau, jajñuḥ, ajñāsīt, jñeya
  ['jna', 'jajñau', 'lit', 'P', 0, 0],
  ['jna', 'jajñatuḥ', 'lit', 'P', 0, 1],
  ['jna', 'jajñuḥ', 'lit', 'P', 0, 2],
  ['jna', 'jajñe', 'lit', 'A', 0, 0],
  ['jna', 'ajñāsīt', 'lun', 'P', 0, 0],
  ['jna', 'jñeya', 'gerundive', 'PASS', -1, -1],
  ['jna', 'jñāya', 'ger', 'P', -1, -1],
  ['jna', 'jānan', 'presPart', 'P', -1, -1],
  ['jna', 'jānantaḥ', 'presPart', 'P', -1, -1],

  // √jan — jajñe, jajñire, ajaniṣṭa
  ['jan', 'jajñe', 'lit', 'A', 0, 0],
  ['jan', 'jajñire', 'lit', 'A', 0, 2],
  ['jan', 'ajaniṣṭa', 'lun', 'A', 0, 0],

  // √śru — śuśrāva, śuśruvuḥ, aśrauṣīt
  ['sru', 'śuśrāva', 'lit', 'P', 0, 0],
  ['sru', 'śuśruvuḥ', 'lit', 'P', 0, 2],
  ['sru', 'śuśruve', 'lit', 'A', 0, 0],
  ['sru', 'aśrauṣīt', 'lun', 'P', 0, 0],
  ['sru', 'śrāvya', 'gerundive', 'PASS', -1, -1],
  ['sru', 'śrutya', 'ger', 'P', -1, -1],
  ['sru', 'śṛṇvan', 'presPart', 'P', -1, -1],

  // √dā — dadau, daduḥ, dade, adāt, deya, dāya
  ['da', 'dadau', 'lit', 'P', 0, 0],
  ['da', 'daduḥ', 'lit', 'P', 0, 2],
  ['da', 'dade', 'lit', 'A', 0, 0],
  ['da', 'dadire', 'lit', 'A', 0, 2],
  ['da', 'adāt', 'lun', 'P', 0, 0],
  ['da', 'aduḥ', 'lun', 'P', 0, 2],
  ['da', 'deya', 'gerundive', 'PASS', -1, -1],
  ['da', 'dāya', 'ger', 'P', -1, -1],

  // √dhā — dadhau, dadhuḥ, dadhe, adhāt, dheya, dhāya, hita
  ['dha', 'dadhau', 'lit', 'P', 0, 0],
  ['dha', 'dadhuḥ', 'lit', 'P', 0, 2],
  ['dha', 'dadhe', 'lit', 'A', 0, 0],
  ['dha', 'dadhire', 'lit', 'A', 0, 2],
  ['dha', 'adhāt', 'lun', 'P', 0, 0],
  ['dha', 'adhuḥ', 'lun', 'P', 0, 2],
  ['dha', 'dheya', 'gerundive', 'PASS', -1, -1],
  ['dha', 'dhāya', 'ger', 'P', -1, -1],
  ['dha', 'hita', 'pp', 'PASS', -1, -1],

  // √sthā — tasthau, tasthuḥ, asthāt, sthāya
  ['stha', 'tasthau', 'lit', 'P', 0, 0],
  ['stha', 'tasthuḥ', 'lit', 'P', 0, 2],
  ['stha', 'tasthire', 'lit', 'A', 0, 2],
  ['stha', 'asthāt', 'lun', 'P', 0, 0],
  ['stha', 'sthāya', 'ger', 'P', -1, -1],
  ['stha', 'stheyam', 'gerundive', 'PASS', -1, -1],

  // √āp — āpa, āpuḥ, āpat, āpya
  ['ap', 'āpa', 'lit', 'P', 0, 0],
  ['ap', 'āpuḥ', 'lit', 'P', 0, 2],
  ['ap', 'āpatuḥ', 'lit', 'P', 0, 1],
  ['ap', 'āpat', 'lun', 'P', 0, 0],
  ['ap', 'āpya', 'ger', 'P', -1, -1],

  // √grah — jagrāha, jagṛhuḥ, jagṛhe, grāhya, gṛhya
  ['grah', 'jagrāha', 'lit', 'P', 0, 0],
  ['grah', 'jagṛhuḥ', 'lit', 'P', 0, 2],
  ['grah', 'jagṛhe', 'lit', 'A', 0, 0],
  ['grah', 'gṛhya', 'ger', 'P', -1, -1],
  ['grah', 'grāhya', 'gerundive', 'PASS', -1, -1],

  // √prach — papraccha, papracchuḥ
  ['ext-prach', 'papraccha', 'lit', 'P', 0, 0],
  ['ext-prach', 'papracchuḥ', 'lit', 'P', 0, 2],

  // √han — jaghāna, jaghnuḥ, hatya
  ['han', 'jaghāna', 'lit', 'P', 0, 0],
  ['han', 'jaghnuḥ', 'lit', 'P', 0, 2],
  ['han', 'hatya', 'ger', 'P', -1, -1],

  // √man — mene, menire
  ['man', 'mene', 'lit', 'A', 0, 0],
  ['man', 'menire', 'lit', 'A', 0, 2],
  ['man', 'manya', 'ger', 'P', -1, -1],

  // √labh — lebhe, lebhire, alabdha, labhya
  ['labh', 'lebhe', 'lit', 'A', 0, 0],
  ['labh', 'lebhire', 'lit', 'A', 0, 2],
  ['labh', 'alabdha', 'lun', 'A', 0, 0],
  ['labh', 'labhya', 'ger', 'P', -1, -1],

  // √muc — mumoca, mumucuḥ, mumuce, mucya
  ['muc', 'mumoca', 'lit', 'P', 0, 0],
  ['muc', 'mumucuḥ', 'lit', 'P', 0, 2],
  ['muc', 'mumuce', 'lit', 'A', 0, 0],
  ['muc', 'mucya', 'ger', 'P', -1, -1],
  ['muc', 'mumukṣu', 'desid', 'P', -1, -1],

  // √yuj — yuyoja, yuyujuḥ, yuyuje, yujya
  ['yuj', 'yuyoja', 'lit', 'P', 0, 0],
  ['yuj', 'yuyujuḥ', 'lit', 'P', 0, 2],
  ['yuj', 'yuyuje', 'lit', 'A', 0, 0],
  ['yuj', 'yujya', 'ger', 'P', -1, -1],
  ['yuj', 'yogya', 'gerundive', 'PASS', -1, -1],

  // √sṛj — sasarja, sasṛjuḥ, sṛjya
  ['srj', 'sasarja', 'lit', 'P', 0, 0],
  ['srj', 'sasṛjuḥ', 'lit', 'P', 0, 2],
  ['srj', 'sṛjya', 'ger', 'P', -1, -1],

  // √tyaj — tatyāja, tatyajuḥ, tyajya, tyājya
  ['tyaj', 'tatyāja', 'lit', 'P', 0, 0],
  ['tyaj', 'tatyajuḥ', 'lit', 'P', 0, 2],
  ['tyaj', 'tyajya', 'ger', 'P', -1, -1],
  ['tyaj', 'tyājya', 'gerundive', 'PASS', -1, -1],

  // √smṛ — sasmāra, sasmaruḥ, smṛtya
  ['smr', 'sasmāra', 'lit', 'P', 0, 0],
  ['smr', 'sasmaruḥ', 'lit', 'P', 0, 2],
  ['smr', 'smṛtya', 'ger', 'P', -1, -1],

  // √vṛt — vavṛte, vavṛtire, vṛtya
  ['vrt', 'vavṛte', 'lit', 'A', 0, 0],
  ['vrt', 'vavṛtire', 'lit', 'A', 0, 2],
  ['vrt', 'vṛtya', 'ger', 'P', -1, -1],

  // √budh — bubudhe, bubudhire, budhya
  ['budh', 'bubudhe', 'lit', 'A', 0, 0],
  ['budh', 'bubudhire', 'lit', 'A', 0, 2],
  ['budh', 'budhya', 'ger', 'P', -1, -1],
  ['budh', 'boddhavya', 'gerundive', 'PASS', -1, -1],

  // √i — iyāya, īyuḥ, itya, adhīte, adhītya
  ['i', 'iyāya', 'lit', 'P', 0, 0],
  ['i', 'īyuḥ', 'lit', 'P', 0, 2],
  ['i', 'itya', 'ger', 'P', -1, -1],
  ['i', 'īte', 'lat', 'A', 0, 0],
  ['i', 'īyate', 'lat', 'A', 0, 2],
  ['i', 'ītya', 'ger', 'P', -1, -1],

  // √yā — yayau, yayuḥ, yāya
  ['ext-yaa', 'yayau', 'lit', 'P', 0, 0],
  ['ext-yaa', 'yayuḥ', 'lit', 'P', 0, 2],
  ['ext-yaa', 'yāya', 'ger', 'P', -1, -1],

  // √hā — jahau, jahuḥ, hāya, heya
  ['ha', 'jahau', 'lit', 'P', 0, 0],
  ['ha', 'jahuḥ', 'lit', 'P', 0, 2],
  ['ha', 'hāya', 'ger', 'P', -1, -1],
  ['ha', 'heya', 'gerundive', 'PASS', -1, -1],

  // √sad — sasāda, seduḥ, sadya
  ['sad', 'sasāda', 'lit', 'P', 0, 0],
  ['sad', 'seduḥ', 'lit', 'P', 0, 2],
  ['sad', 'sadya', 'ger', 'P', -1, -1],

  // √nī — nināya, ninyuḥ, nīya
  ['ni', 'nināya', 'lit', 'P', 0, 0],
  ['ni', 'ninyuḥ', 'lit', 'P', 0, 2],
  ['ni', 'nīya', 'ger', 'P', -1, -1],

  // √hṛ — jahāra, jahruḥ, hṛtya
  ['hr', 'jahāra', 'lit', 'P', 0, 0],
  ['hr', 'jahruḥ', 'lit', 'P', 0, 2],
  ['hr', 'hṛtya', 'ger', 'P', -1, -1],

  // √śri — śiśrāya, śiśriyuḥ, śritya
  ['sri', 'śiśrāya', 'lit', 'P', 0, 0],
  ['sri', 'śiśriyuḥ', 'lit', 'P', 0, 2],
  ['sri', 'śritya', 'ger', 'P', -1, -1],

  // √viś — viveśa, viviśuḥ, viśya
  ['vis', 'viveśa', 'lit', 'P', 0, 0],
  ['vis', 'viviśuḥ', 'lit', 'P', 0, 2],
  ['vis', 'viśya', 'ger', 'P', -1, -1],

  // √diś — dideśa, didiśuḥ, diśya
  ['dis', 'dideśa', 'lit', 'P', 0, 0],
  ['dis', 'didiśuḥ', 'lit', 'P', 0, 2],
  ['dis', 'diśya', 'ger', 'P', -1, -1],

  // √pad — pede, pedire, padya
  ['pad', 'pede', 'lit', 'A', 0, 0],
  ['pad', 'pedire', 'lit', 'A', 0, 2],
  ['pad', 'padya', 'ger', 'P', -1, -1],

  // √vad — uvāda, ūduḥ, udya
  ['vad', 'uvāda', 'lit', 'P', 0, 0],
  ['vad', 'ūduḥ', 'lit', 'P', 0, 2],

  // √vas — uvāsa, ūṣuḥ, uṣya
  ['vas', 'uvāsa', 'lit', 'P', 0, 0],
  ['vas', 'ūṣuḥ', 'lit', 'P', 0, 2],
  ['vas', 'uṣya', 'ger', 'P', -1, -1],

  // √śak — śaśāka, śekuḥ, śakya
  ['sak', 'śaśāka', 'lit', 'P', 0, 0],
  ['sak', 'śekuḥ', 'lit', 'P', 0, 2],
  ['sak', 'śakya', 'gerundive', 'PASS', -1, -1],

  // √dhyai — dadhyau, dhyeya, dhyāya
  ['dhyai', 'dadhyau', 'lit', 'P', 0, 0],
  ['dhyai', 'dhyeya', 'gerundive', 'PASS', -1, -1],
  ['dhyai', 'dhyāya', 'ger', 'P', -1, -1],

  // √rūp / √ruh — rūpya, ropya, ruhya
  ['rup', 'rūpya', 'ger', 'P', -1, -1],
  ['ruh', 'ropya', 'ger', 'P', -1, -1],
  ['ruh', 'ruhya', 'ger', 'P', -1, -1],

  // √chid / √bhid / √bandh / √kṣip / √dhṛ / √tṛ / √car / √pat / √ram / √bhaj / √īkṣ / √ās / √śī
  ['chid', 'ciccheda', 'lit', 'P', 0, 0],
  ['chid', 'chidya', 'ger', 'P', -1, -1],
  ['bhid', 'bibheda', 'lit', 'P', 0, 0],
  ['bhid', 'bhidya', 'ger', 'P', -1, -1],
  ['bandh', 'babandha', 'lit', 'P', 0, 0],
  ['bandh', 'badhya', 'ger', 'P', -1, -1],
  ['ext-ksip', 'cikṣepa', 'lit', 'P', 0, 0],
  ['ext-ksip', 'kṣipya', 'ger', 'P', -1, -1],
  ['dhr', 'dadhāra', 'lit', 'P', 0, 0],
  ['dhr', 'dadhre', 'lit', 'A', 0, 0],
  ['dhr', 'dhṛtya', 'ger', 'P', -1, -1],
  ['tr', 'tatāra', 'lit', 'P', 0, 0],
  ['tr', 'teruḥ', 'lit', 'P', 0, 2],
  ['tr', 'tīrya', 'ger', 'P', -1, -1],
  ['car', 'cacāra', 'lit', 'P', 0, 0],
  ['car', 'ceruḥ', 'lit', 'P', 0, 2],
  ['car', 'carya', 'ger', 'P', -1, -1],
  ['ext-pat', 'papāta', 'lit', 'P', 0, 0],
  ['ext-pat', 'petuḥ', 'lit', 'P', 0, 2],
  ['ext-pat', 'patya', 'ger', 'P', -1, -1],
  ['ram', 'reme', 'lit', 'A', 0, 0],
  ['ram', 'remire', 'lit', 'A', 0, 2],
  ['bhaj', 'babhāja', 'lit', 'P', 0, 0],
  ['bhaj', 'bheje', 'lit', 'A', 0, 0],
  ['bhaj', 'bhajya', 'ger', 'P', -1, -1],
  ['iks', 'īkṣāñcakre', 'lit', 'A', 0, 0],
  ['iks', 'īkṣya', 'ger', 'P', -1, -1],
  ['as-sit', 'āsāñcakre', 'lit', 'A', 0, 0],
  ['as-sit', 'āsya', 'ger', 'P', -1, -1],
  ['si', 'śiśye', 'lit', 'A', 0, 0],
  ['si', 'śayya', 'ger', 'P', -1, -1],
  ['mr', 'mamāra', 'lit', 'P', 0, 0],
  ['mr', 'mamruḥ', 'lit', 'P', 0, 2],
  ['mr', 'amṛta', 'lun', 'A', 0, 0],
  ['cint', 'cintya', 'ger', 'P', -1, -1],
  ['ext-nam', 'nanāma', 'lit', 'P', 0, 0],
  ['ext-nam', 'nemuḥ', 'lit', 'P', 0, 2],
  ['ext-nam', 'namya', 'ger', 'P', -1, -1],
  ['yam', 'yayāma', 'lit', 'P', 0, 0],
  ['yam', 'yamya', 'ger', 'P', -1, -1],
  ['khya', 'cakhyau', 'lit', 'P', 0, 0],
  ['khya', 'khyāya', 'ger', 'P', -1, -1],
  ['ext-caks', 'ācakṣate', 'lat', 'A', 0, 2],
  ['ext-caks', 'cakṣate', 'lat', 'A', 0, 2],
  ['ext-caks', 'caṣṭe', 'lat', 'A', 0, 0],
  ['ext-caks', 'cakṣāṇa', 'presPart', 'A', -1, -1],
  ['ext-sas', 'śāsti', 'lat', 'P', 0, 0],
  ['ext-sas', 'śāsati', 'lat', 'P', 0, 2],
  ['ext-sas', 'śiṣya', 'gerundive', 'PASS', -1, -1],
  ['ext-ji', 'jigāya', 'lit', 'P', 0, 0],
  ['ext-ji', 'jigyuḥ', 'lit', 'P', 0, 2],
  ['ext-ji', 'jitya', 'ger', 'P', -1, -1],
  ['pa', 'papau', 'lit', 'P', 0, 0],
  ['pa', 'papuḥ', 'lit', 'P', 0, 2],
  ['pa', 'peya', 'gerundive', 'PASS', -1, -1],
  ['ext-bhr', 'babhāra', 'lit', 'P', 0, 0],
  ['ext-bhr', 'babhruḥ', 'lit', 'P', 0, 2],
  ['ext-bhr', 'bhṛtya', 'ger', 'P', -1, -1],
  ['ext-stu', 'tuṣṭāva', 'lit', 'P', 0, 0],
  ['ext-stu', 'stutya', 'ger', 'P', -1, -1],
  ['sr', 'sasāra', 'lit', 'P', 0, 0],
  ['sr', 'sṛtya', 'ger', 'P', -1, -1],
  ['svap', 'suṣvāpa', 'lit', 'P', 0, 0],
  ['svap', 'suṣupuḥ', 'lit', 'P', 0, 2],
  ['ext-yaj', 'iyāja', 'lit', 'P', 0, 0],
  ['ext-yaj', 'ījuḥ', 'lit', 'P', 0, 2],
  ['kram', 'cakrāma', 'lit', 'P', 0, 0],
  ['kram', 'kramya', 'ger', 'P', -1, -1],
  ['jna', 'jijñāsu', 'desid', 'P', -1, -1],
  ['jna', 'jijñāsate', 'desid', 'A', 0, 0],
  ['jna', 'jijñāsante', 'desid', 'A', 0, 2],
  ['muc', 'mumukṣati', 'desid', 'P', 0, 0],
  ['muc', 'mumukṣate', 'desid', 'A', 0, 0],
];

// Koncovky jmen pro příčestí (-ta/-na), gerundiva (-tavya/-anīya/-ya) a přítomná příčestí (-māna/-ant)
const NOMINAL_A_ENDINGS = [
  { suf: 'abhyam', label: 'duál inst./dat./abl. (-ābhyām)' },
  { suf: 'anam', label: 'mn. č. gen. (-ānām)' },
  { suf: 'ebhyah', label: 'mn. č. dat./abl. (-ebhyaḥ)' },
  { suf: 'asya', label: 'j. č. gen. (-asya)' },
  { suf: 'ayah', label: 'žen. j. č. abl./gen. (-āyāḥ)' },
  { suf: 'ayam', label: 'žen. j. č. lok. (-āyām)' },
  { suf: 'ayoh', label: 'duál gen./lok. (-ayoḥ)' },
  { suf: 'esu', label: 'mn. č. lok. (-eṣu)' },
  { suf: 'ani', label: 'stř. mn. č. nom./ak. (-āni)' },
  { suf: 'ena', label: 'j. č. inst. (-ena / -eṇa)' },
  { suf: 'aya', label: 'j. č. dat./žen. inst. (-āya / -ayā)' },
  { suf: 'aih', label: 'mn. č. inst. (-aiḥ)' },
  { suf: 'asu', label: 'žen. mn. č. lok. (-āsu)' },
  { suf: 'ah', label: 'nom. j./mn. č. (-aḥ / -āḥ)' },
  { suf: 'am', label: 'ak. / stř. nom. (-am / -ām)' },
  { suf: 'at', label: 'j. č. abl. (-āt)' },
  { suf: 'an', label: 'muž. mn. č. ak. (-ān)' },
  { suf: 'au', label: 'duál nom./ak. (-au)' },
  { suf: 'o', label: 'nom. v sandhi (-aḥ → -o)' },
  { suf: 'e', label: 'lok. j. č. / duál (-e)' },
  { suf: 'a', label: 'kmen / žen. nom. (-a / -ā)' },
];

// ----------------------------------------------------------------------------
// 4. Sestavení zpětného indexu pro všech 1 017 kořenů (~70 ms, jednou v paměti)
// ----------------------------------------------------------------------------
export class SanskritFormAnalyzer {
  constructor(allRoots) {
    this.roots = allRoots;
    this.rootMap = new Map();
    for (const r of allRoots) this.rootMap.set(r.id, r);

    // asciiForm -> Array<Entry>
    this.finiteMap = new Map();
    // asciiStem (končící na 'a' nebo kmen) -> Array<Entry> pro příčestí/gerundia/gerundiva/infinitivy
    this.krdantaMap = new Map();
    // asciiPrefixForm (např. prāha, saṃsāra...) -> rootIds z pole prefixes/derived
    this._buildIndex();
  }

  _add(map, key, entry) {
    if (!key || key.length < 2) return;
    let arr = map.get(key);
    if (!arr) {
      arr = [];
      map.set(key, arr);
    }
    // Zamez přesným duplicitám stejného kořene, času a tvaru
    if (arr.length < 10 && !arr.some((x) => x.r === entry.r && x.t === entry.t && x.v === entry.v && x.p === entry.p && x.n === entry.n)) {
      arr.push(entry);
    }
  }

  _indexGrid(root, grid, tense, voice, prioBase) {
    if (!grid || !grid.length) return;
    for (let p = 0; p < grid.length; p++) {
      const row = grid[p];
      if (!row) continue;
      for (let n = 0; n < row.length; n++) {
        const cell = row[n];
        if (!cell) continue;
        const form = `${cell[0]}${cell[1]}`;
        const key = toAsciiKey(form);
        if (key.length < 2) continue;
        // Duál (n === 1) je ve védántské próze mnohem vzácnější než j. č. a mn. č.
        // (např. āsate 3. mn. č. před āsāte 3. duál)
        const numAdj = n === 1 ? -4 : 0;
        this._add(this.finiteMap, key, {
          r: root.id,
          t: tense,
          v: voice,
          p,
          n,
          f: form,
          prio: prioBase + numAdj,
        });
      }
    }
  }

  _buildIndex() {
    const TENSES = ['lat', 'lan', 'lot', 'vidhilin', 'lrt'];

    for (const r of this.roots) {
      const c = r.conj;
      const coreBonus = r.core ? 12 : (r.libCount > 0 ? 5 : 0);
      const primaryPada = c?.pada || c?.voice || r.pada || 'P';

      if (c) {
        // 1. Všechny finitní tvary P / A / PASS
        for (const voice of ['P', 'A', 'PASS']) {
          const isPrimaryVoice =
            voice === 'PASS' ? false : primaryPada === 'U' || primaryPada === voice;
          const vBonus = isPrimaryVoice ? 8 : voice === 'PASS' ? 6 : 2;
          const tList = voice === 'PASS' ? ['lat', 'lan', 'lot', 'vidhilin'] : TENSES;
          for (const tense of tList) {
            const grid = conjugateRoot(c, tense, voice);
            this._indexGrid(r, grid, tense, voice, 80 + coreBonus + vBonus);
          }
        }

        // 2. Tematická příčestí přítomná (Śatṛ / Śānac) pro aktivní i pasivní kmen
        if (c.type === 'thematic' && c.stem && c.stem.endsWith('a')) {
          const base = c.stem.slice(0, -1);
          const partBase = toAsciiKey(base);
          if (partBase.length >= 2) {
            // Śatṛ (-an, -antaḥ, -antam, -atī)
            for (const [end, iastEnd] of [
              ['an', 'an'],
              ['antam', 'antam'],
              ['antah', 'antaḥ'],
              ['anta', 'anta'],
              ['ati', 'atī'],
              ['atah', 'ataḥ'],
              ['ata', 'atā'],
            ]) {
              this._add(this.finiteMap, partBase + end, {
                r: r.id,
                t: 'presPart',
                v: 'P',
                p: -1,
                n: -1,
                f: base + iastEnd,
                prio: 58 + coreBonus,
              });
            }
            // Śānac (-amāna)
            this._add(this.krdantaMap, partBase + 'amana', {
              r: r.id,
              t: 'presPart',
              v: 'A',
              p: -1,
              n: -1,
              f: base + 'amāna',
              prio: 60 + coreBonus,
            });
          }
        }
        if (c.passStem && c.passStem.endsWith('a')) {
          const pBase = c.passStem.slice(0, -1);
          const pKey = toAsciiKey(pBase);
          if (pKey.length >= 2) {
            this._add(this.krdantaMap, pKey + 'amana', {
              r: r.id,
              t: 'presPart',
              v: 'PASS',
              p: -1,
              n: -1,
              f: pBase + 'amāna',
              prio: 62 + coreBonus,
            });
          }
        }
      }

      // 3. Perfektum z pole perf3 (Zlatých 108)
      if (r.perf3 && r.perf3 !== '—') {
        for (const piece of String(r.perf3).split('/')) {
          const f = piece.trim();
          const k = toAsciiKey(f);
          if (k.length >= 3) {
            this._add(this.finiteMap, k, {
              r: r.id,
              t: 'lit',
              v: f.endsWith('e') ? 'A' : 'P',
              p: 0,
              n: 0,
              f,
              prio: 88 + coreBonus,
            });
          }
        }
      }

      // 4. Příčestí minulé (pp), Gerundium (ger), Infinitiv (inf), Gerundivum (-tavya), Kauzativ (caus), Desiderativ (desid)
      if (r.pp && r.pp !== '—') {
        for (const piece of String(r.pp).split('/')) {
          const f = piece.trim();
          const k = toAsciiKey(f);
          if (k.length >= 2) {
            this._add(this.krdantaMap, k, {
              r: r.id,
              t: 'pp',
              v: 'PASS',
              p: -1,
              n: -1,
              f,
              prio: 74 + coreBonus,
            });
            // Automaticky odvoď pravidelné gerundium -tvā z pp pro rozšířené kořeny, které nemají vlastní pole ger
            if (!r.ger) {
              let autoGer = '';
              if (f.endsWith('ta')) autoGer = f.slice(0, -2) + 'tvā';
              else if (f.endsWith('ṭa')) autoGer = f.slice(0, -2) + 'ṭvā';
              else if (f.endsWith('dha')) autoGer = f.slice(0, -3) + 'dhvā';
              if (autoGer) {
                this._add(this.finiteMap, toAsciiKey(autoGer), {
                  r: r.id,
                  t: 'ger',
                  v: 'P',
                  p: -1,
                  n: -1,
                  f: autoGer,
                  prio: 70 + coreBonus,
                });
              }
            }
          }
        }
      }

      if (r.ger && r.ger !== '—') {
        for (const piece of String(r.ger).split('/')) {
          const f = piece.trim().replace(/^[-]/, '');
          const k = toAsciiKey(f);
          if (k.length >= 3) {
            this._add(this.finiteMap, k, {
              r: r.id,
              t: 'ger',
              v: 'P',
              p: -1,
              n: -1,
              f,
              prio: 76 + coreBonus,
            });
          }
        }
      }

      if (r.inf && r.inf !== '—') {
        for (const piece of String(r.inf).split('/')) {
          const f = piece.trim();
          const k = toAsciiKey(f);
          if (k.length >= 4) {
            this._add(this.finiteMap, k, {
              r: r.id,
              t: 'inf',
              v: 'P',
              p: -1,
              n: -1,
              f,
              prio: 76 + coreBonus,
            });
            // Odvoď gerundivum -tavya ze stejného kmene (-tum -> -tavya)
            if (f.endsWith('tum')) {
              const tavya = f.slice(0, -3) + 'tavya';
              this._add(this.krdantaMap, toAsciiKey(tavya), {
                r: r.id,
                t: 'gerundive',
                v: 'PASS',
                p: -1,
                n: -1,
                f: tavya,
                prio: 72 + coreBonus,
              });
            } else if (f.endsWith('ṭum')) {
              const tavya = f.slice(0, -3) + 'ṭavya';
              this._add(this.krdantaMap, toAsciiKey(tavya), {
                r: r.id,
                t: 'gerundive',
                v: 'PASS',
                p: -1,
                n: -1,
                f: tavya,
                prio: 72 + coreBonus,
              });
            } else if (f.endsWith('dhum')) {
              const tavya = f.slice(0, -4) + 'dhavya';
              this._add(this.krdantaMap, toAsciiKey(tavya), {
                r: r.id,
                t: 'gerundive',
                v: 'PASS',
                p: -1,
                n: -1,
                f: tavya,
                prio: 72 + coreBonus,
              });
            }
          }
        }
      }

      // 4b. Pro rozšířené kořeny bez pole inf odvoď pravidelný infinitiv -itum a gerundivum -itavya z fut3
      if (!r.inf && r.fut3 && r.fut3 !== '—') {
        const firstFut = String(r.fut3).split('/')[0].trim();
        if (firstFut.endsWith('iṣyati') || firstFut.endsWith('iṣyate')) {
          const baseFut = firstFut.slice(0, -6);
          const autoInf = baseFut + 'itum';
          const autoTavya = baseFut + 'itavya';
          this._add(this.finiteMap, toAsciiKey(autoInf), {
            r: r.id, t: 'inf', v: 'P', p: -1, n: -1, f: autoInf, prio: 68 + coreBonus,
          });
          this._add(this.krdantaMap, toAsciiKey(autoTavya), {
            r: r.id, t: 'gerundive', v: 'PASS', p: -1, n: -1, f: autoTavya, prio: 66 + coreBonus,
          });
        }
      }

      // 5. Kauzativ (caus) — plné časování v přítomném, imperfektu, rozkazovacím a optativu
      if (r.caus && r.caus !== '—') {
        const firstCaus = String(r.caus).split('/')[0].trim();
        if (firstCaus.endsWith('ayati') || firstCaus.endsWith('ayate')) {
          const causStem = firstCaus.slice(0, -2); // např. "bhāvaya", "darśaya", "kāraya"
          const causConj = { type: 'thematic', stem: causStem, pada: 'U', futStem: causStem + 'iṣya', passStem: causStem.slice(0, -3) + 'ya' };
          for (const t of ['lat', 'lan', 'lot', 'vidhilin']) {
            const gP = conjugateRoot(causConj, t, 'P');
            this._indexGrid(r, gP, `caus-${t}`, 'P', 68 + coreBonus);
            const gA = conjugateRoot(causConj, t, 'A');
            this._indexGrid(r, gA, `caus-${t}`, 'A', 64 + coreBonus);
          }
        }
      }

      // 6. Desiderativ (desid)
      if (r.desid && r.desid !== '—') {
        const firstDes = String(r.desid).split('/')[0].trim();
        if (firstDes.endsWith('ati') || firstDes.endsWith('ate')) {
          const dStem = firstDes.slice(0, -2);
          const dConj = { type: 'thematic', stem: dStem, pada: firstDes.endsWith('ate') ? 'A' : 'P', futStem: dStem + 'iṣya', passStem: dStem + 'ya' };
          this._indexGrid(r, conjugateRoot(dConj, 'lat', firstDes.endsWith('ate') ? 'A' : 'P'), 'desid', firstDes.endsWith('ate') ? 'A' : 'P', 70 + coreBonus);
        }
      }
    }

    // 7. Kurátorované tvary (nejvyšší priorita — přesné perfekty, aoristy, defektivní tvary jako āhuḥ/prāhur)
    for (const item of CURATED_FORMS) {
      const [rootId, form, tense, voice, p, n, note] = item;
      if (!this.rootMap.has(rootId)) continue;
      const key = toAsciiKey(form);
      const entry = {
        r: rootId,
        t: tense,
        v: voice,
        p,
        n,
        f: form,
        prio: tense === 'presPart' && rootId === 'as' ? 100 : 112,
        note: note || '',
      };
      if (tense === 'pp' || tense === 'gerundive' || (tense === 'presPart' && form.endsWith('a'))) {
        this._add(this.krdantaMap, key, entry);
      } else {
        this._add(this.finiteMap, key, entry);
      }
    }
  }

  // --------------------------------------------------------------------------
  // 5. Reverze vnějšího koncového sandhi (prahur -> prahuh, bhavaty -> bhavati…)
  // --------------------------------------------------------------------------
  _externalSandhiCandidates(ascii, hasLeadingAvagraha) {
    const out = [];
    const seen = new Set();
    const push = (word, note, penalty = 0) => {
      if (!word || word.length < 2 || seen.has(word)) return;
      seen.add(word);
      out.push({ word, note, penalty });
    };

    if (hasLeadingAvagraha) {
      push('a' + ascii, 'avagraha (’ → obnoveno počáteční a-)', 1);
    }
    push(ascii, null, 0);

    // Visarga rotacismus (-ur/-ir/-ar -> -uḥ/-iḥ/-aḥ) — např. prāhur → prāhuḥ, vidur → viduḥ, ūcur → ūcuḥ, bhaveyur → bhaveyuḥ
    if (/(u|i|a)r$/.test(ascii) && ascii.length >= 4) {
      const v = ascii[ascii.length - 2];
      push(ascii.slice(0, -1) + 'h', `visarga-sandhi (-${v}ḥ → -${v}r před znělou hláskou)`, 2);
    }
    // Visarga -aḥ → -o (např. ukto → uktaḥ, bhūto → bhūtaḥ, prāpto → prāptaḥ)
    if (ascii.endsWith('o') && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 'ah', 'visarga-sandhi (-aḥ → -o)', 3);
    }
    // Visarga -ḥ → -s / -ś / -ṣ před t/c (např. prāhuś → prāhuḥ, dhīras → dhīraḥ)
    if (ascii.endsWith('s') && ascii.length >= 4) {
      push(ascii.slice(0, -1) + 'h', 'visarga-sandhi (-ḥ → -s/-ś/-ṣ)', 3);
    }
    // Koncové znělé sandhi -t → -d (např. abhavad → abhavat, bhaved → bhavet, kuryād → kuryāt, syād → syāt, āsīd → āsīt)
    if (ascii.endsWith('d') && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 't', 'koncové znělé sandhi (-t → -d)', 2);
    }
    // Koncové yaṇ-sandhi -i → -y před samohláskou (např. bhavaty → bhavati, paśyanty → paśyanti, asty → asti)
    if (ascii.endsWith('y') && ascii.length >= 4) {
      push(ascii.slice(0, -1) + 'i', 'yaṇ-sandhi (-i → -y před samohláskou)', 2);
    }
    // Koncové yaṇ-sandhi -u → -v před samohláskou (např. bhavatv → bhavatu, astv → astu)
    if (ascii.endsWith('v') && ascii.length >= 4) {
      push(ascii.slice(0, -1) + 'u', 'yaṇ-sandhi (-u → -v před samohláskou)', 2);
    }
    // Koncové -m → -n před dentálou (např. uktan → uktam)
    if (ascii.endsWith('n') && ascii.length >= 4) {
      push(ascii.slice(0, -1) + 'm', 'nosové sandhi (-m → -n)', 4);
    }
    // Zánik visargy -aḥ → -a před jinou samohláskou (např. veda / bhavata → bhavataḥ)
    if (ascii.endsWith('a') && ascii.length >= 4) {
      push(ascii + 'h', 'zánik koncové visargy (-aḥ → -a)', 6);
    }

    return out;
  }

  // --------------------------------------------------------------------------
  // 6. Rekurzivní odlupování předpon (Upasarga) se sandhi reverzí (0–3 předpony)
  // --------------------------------------------------------------------------
  _peelPrefixes(word, depth = 0, accPrefixes = [], accSandhi = [], out = [], visited = new Set()) {
    const stateKey = `${word}|${accPrefixes.join('+')}`;
    if (visited.has(stateKey)) return;
    visited.add(stateKey);

    out.push({
      stem: word,
      prefixes: accPrefixes,
      sandhi: accSandhi,
    });

    if (depth >= 3 || word.length < 4) return;

    const tryNext = (preKey, nextWord, sandhiNote = null) => {
      if (!nextWord || nextWord.length < 2) return;
      // Zabraň nesmyslnému zdvojení téže předpony
      if (accPrefixes[accPrefixes.length - 1] === preKey) return;
      this._peelPrefixes(
        nextWord,
        depth + 1,
        [...accPrefixes, preKey],
        sandhiNote ? [...accSandhi, sandhiNote] : accSandhi,
        out,
        visited
      );
    };

    // A) Speciální vnitřní samohláskové & yaṇ sandhi na hranici předpony
    // pro- -> pra + u/ū (proktam = pra + uktam, procyate = pra + ucyate, provāca = pra + uvāca)
    if (word.startsWith('pro') && word.length >= 5) {
      tryNext('pra', 'u' + word.slice(3), 'guṇa-sandhi (pra + u/ū → pro)');
    }
    // pre- -> pra + i/ī/e (prekṣate = pra + īkṣate, preti = pra + eti)
    if (word.startsWith('pre') && word.length >= 5) {
      tryNext('pra', 'i' + word.slice(3), 'guṇa-sandhi (pra + i/ī → pre)');
      tryNext('pra', 'e' + word.slice(3), 'vṛddhi/guṇa-sandhi (pra + e → pre)');
    }
    // upo- -> upa + u/ū, upe- -> upa + i/ī/e, upai- -> upa + e (upaiti = upa + eti)
    if (word.startsWith('upo') && word.length >= 5) {
      tryNext('upa', 'u' + word.slice(3), 'guṇa-sandhi (upa + u/ū → upo)');
    }
    if (word.startsWith('upai') && word.length >= 6) {
      tryNext('upa', 'e' + word.slice(4), 'vṛddhi-sandhi (upa + e → upai)');
    }
    if (word.startsWith('upe') && word.length >= 5) {
      tryNext('upa', 'i' + word.slice(3), 'guṇa-sandhi (upa + i/ī → upe)');
      tryNext('upa', 'e' + word.slice(3), 'sandhi (upa + e → upe)');
    }
    // ave- -> ava + i/ī (avekṣate = ava + īkṣate)
    if (word.startsWith('ave') && word.length >= 5) {
      tryNext('ava', 'i' + word.slice(3), 'guṇa-sandhi (ava + i/ī → ave)');
    }
    // ape- -> apa + i/ī (apekṣate = apa + īkṣate)
    if (word.startsWith('ape') && word.length >= 5) {
      tryNext('apa', 'i' + word.slice(3), 'guṇa-sandhi (apa + i/ī → ape)');
    }

    // Yaṇ-sandhi na hranici předpony (vy-, adhy-, abhy-, praty-, pary-, aty-, anv-, ny-)
    const YAN_RULES = [
      ['praty', 'prati', 'yaṇ-sandhi (prati + samohl. → praty-)'],
      ['adhy', 'adhi', 'yaṇ-sandhi (adhi + samohl. → adhy-)'],
      ['abhy', 'abhi', 'yaṇ-sandhi (abhi + samohl. → abhy-)'],
      ['pary', 'pari', 'yaṇ-sandhi (pari + samohl. → pary-)'],
      ['aty', 'ati', 'yaṇ-sandhi (ati + samohl. → aty-)'],
      ['anv', 'anu', 'yaṇ-sandhi (anu + samohl. → anv-)'],
      ['vy', 'vi', 'yaṇ-sandhi (vi + samohl. → vy-)'],
      ['ny', 'ni', 'yaṇ-sandhi (ni + samohl. → ny-)'],
    ];
    for (const [pat, preKey, note] of YAN_RULES) {
      if (word.startsWith(pat) && word.length >= pat.length + 2 && /^[aeiou]/.test(word[pat.length])) {
        tryNext(preKey, word.slice(pat.length), note);
      }
    }

    // B) Souhláskové sandhi předpon ud- a sam-
    // uttiṣṭhati = ud + tiṣṭhati / utthita = ud + sthita
    if (word.startsWith('utth') && word.length >= 6) {
      tryNext('ud', 'sth' + word.slice(4), 'sandhi (ud + sth- → utth-)');
    }
    if (word.startsWith('utt') && word.length >= 6) {
      tryNext('ud', word.slice(2), 'sandhi (ud + t- → utt-)');
    }
    // uddh- = ud + h- (uddharati = ud + harati, uddhṛta = ud + hṛta)
    if (word.startsWith('uddh') && word.length >= 6) {
      tryNext('ud', 'h' + word.slice(4), 'sandhi (ud + h- → uddh-)');
    }
    // ucch- = ud + ch- / ud + ś- (ucchidyate = ud + chidyate, ucchvāsa)
    if (word.startsWith('ucch') && word.length >= 6) {
      tryNext('ud', 'ch' + word.slice(4), 'sandhi (ud + ch-/ś- → ucch-)');
      tryNext('ud', 's' + word.slice(4), 'sandhi (ud + ś- → ucch-)');
    }
    // ujj- = ud + j-, ull- = ud + l-, unm-/unn- = ud + m-/n-
    if (word.startsWith('ujj') && word.length >= 5) {
      tryNext('ud', word.slice(2), 'sandhi (ud + j- → ujj-)');
    }
    if (word.startsWith('ull') && word.length >= 5) {
      tryNext('ud', word.slice(2), 'sandhi (ud + l- → ull-)');
    }
    if ((word.startsWith('unm') || word.startsWith('unn')) && word.length >= 5) {
      tryNext('ud', word.slice(2), 'nosové sandhi (ud + m-/n- → un-)');
    }
    // saṃsk- = sam + k- (saṃskaroti = sam + karoti, saṃskṛta = sam + kṛta)
    if (word.startsWith('samsk') && word.length >= 7) {
      tryNext('sam', word.slice(4), 'vsuvka -s- (sam + √kṛ → saṃsk-)');
    }
    // pariṣk- = pari + k-
    if (word.startsWith('parisk') && word.length >= 8) {
      tryNext('pari', word.slice(5), 'vsuvka -ṣ- (pari + √kṛ → pariṣk-)');
    }
    // niśc-/niṣṭ- -> nis/nir
    if (word.startsWith('nis') && word.length >= 5) {
      tryNext('nis', word.slice(3));
    }
    if (word.startsWith('nir') && word.length >= 5) {
      tryNext('nir', word.slice(3));
    }
    if (word.startsWith('nih') && word.length >= 5) {
      tryNext('nis', word.slice(3));
    }
    if (word.startsWith('dus') && word.length >= 5) {
      tryNext('dus', word.slice(3));
    }
    if (word.startsWith('dur') && word.length >= 5) {
      tryNext('dur', word.slice(3));
    }

    // C) Přímé předpony + savarṇa-dīrgha sandhi (pra + ā → prā, upa + ā → upā, adhi + ī → adhī…)
    const DIRECT_A_END = [
      ['prati', 'prati'],
      ['para', 'para'],
      ['upa', 'upa'],
      ['ava', 'ava'],
      ['apa', 'apa'],
      ['pra', 'pra'],
    ];
    for (const [pat, preKey] of DIRECT_A_END) {
      if (word.startsWith(pat) && word.length >= pat.length + 2) {
        const rest = word.slice(pat.length);
        tryNext(preKey, rest);
        // Savarṇa-dīrgha (např. prāhur = pra + āhuḥ, prāpnoti = pra + āpnoti, prābhavat = pra + abhavat, upāste = upa + āste)
        if (pat.endsWith('a') && !rest.startsWith('a')) {
          tryNext(preKey, 'a' + rest, `samohláskové sandhi (${pat} + a/ā → ${pat.slice(0, -1)}ā)`);
        }
      }
    }

    const DIRECT_I_END = [
      ['prati', 'prati'],
      ['abhi', 'abhi'],
      ['adhi', 'adhi'],
      ['pari', 'pari'],
      ['api', 'api'],
      ['ati', 'ati'],
      ['vi', 'vi'],
      ['ni', 'ni'],
    ];
    for (const [pat, preKey] of DIRECT_I_END) {
      if (word.startsWith(pat) && word.length >= pat.length + 2) {
        const rest = word.slice(pat.length);
        tryNext(preKey, rest);
        // Savarṇa-dīrgha i + i/ī -> ī (např. adhīte = adhi + īte, pratīkṣate = prati + īkṣate, vīkṣate = vi + īkṣate)
        if (!rest.startsWith('i')) {
          tryNext(preKey, 'i' + rest, `samohláskové sandhi (${pat} + i/ī → ${pat.slice(0, -1)}ī)`);
        }
      }
    }

    const DIRECT_OTHER = [
      ['antar', 'antar'],
      ['punar', 'punar'],
      ['puras', 'puras'],
      ['tiras', 'tiras'],
      ['srad', 'srad'],
      ['avis', 'avis'],
      ['avir', 'avis'],
      ['alam', 'alam'],
      ['sam', 'sam'],
      ['san', 'sam'],
      ['anu', 'anu'],
      ['ud', 'ud'],
      ['ut', 'ut'],
      ['su', 'su'],
    ];
    for (const [pat, preKey] of DIRECT_OTHER) {
      if (word.startsWith(pat) && word.length >= pat.length + 2) {
        const rest = word.slice(pat.length);
        // Pro "san" povol jen před c/j/t/d/n/y/s/k/g (nosová asimilace sam-)
        if (pat === 'san' && !/^[cjtdnkgsy]/.test(rest)) continue;
        tryNext(preKey, rest, pat === 'san' ? 'nosová asimilace (sam- → sañ-/saṅ-/san-)' : null);
        // anu + u/ū -> anū
        if (pat === 'anu' && !rest.startsWith('u')) {
          tryNext(preKey, 'u' + rest, 'samohláskové sandhi (anu + u/ū → anū)');
        }
      }
    }

    // Předpona ā- (např. ādāya = ā + dāya, āgacchati = ā + gacchati, āśritya = ā + śritya, ācakṣate)
    // a záporné a- / an- pro příčestí (adṛṣṭa, anukta, ajñāta)
    if (word.startsWith('an') && word.length >= 5 && /^[aeiou]/.test(word[2]) && depth === 0) {
      tryNext('neg-an', word.slice(2));
    }
    if (word.startsWith('a') && word.length >= 4 && !/^a[aeiou]/.test(word)) {
      tryNext('aa', word.slice(1));
    }
  }

  // --------------------------------------------------------------------------
  // 7. Vyhledání v tabulce kṛdanta (příčestí -ta/-na, gerundivum, -māna) se skloňováním
  // --------------------------------------------------------------------------
  _lookupKrdanta(stemWord) {
    const results = [];
    // Přímá shoda kmene (např. "ukta", "bhuta", "drsta", "veditavya")
    const direct = this.krdantaMap.get(stemWord);
    if (direct) {
      for (const e of direct) {
        results.push({ entry: e, caseNote: null, penalty: 0 });
      }
    }
    // Skloňovaný tvar příčestí / gerundiva (např. "uktam", "proktam", "drstah", "bhutani", "veditavyam", "vartamanah")
    for (const end of NOMINAL_A_ENDINGS) {
      if (stemWord.endsWith(end.suf) && stemWord.length > end.suf.length + 1) {
        const candStem = stemWord.slice(0, -end.suf.length) + 'a';
        if (candStem === stemWord) continue;
        const hits = this.krdantaMap.get(candStem);
        if (hits) {
          for (const e of hits) {
            results.push({ entry: e, caseNote: end.label, penalty: 1 });
          }
        }
      }
    }
    return results;
  }

  // --------------------------------------------------------------------------
  // 8. Hlavní vstupní bod: analyze(rawQuery) -> pole seřazených rozborů
  // --------------------------------------------------------------------------
  analyze(rawQuery) {
    const raw = String(rawQuery || '').trim();
    if (!raw) return [];
    // Česká diakritika se v sanskrtském IAST nevyskytuje (IAST používá ā/ī/ū/ś/ṣ/č nemá) -> český dotaz neanalyzuj jako tvar
    if (/[ěščřžýáíéóúůďťň]/i.test(raw)) return [];

    // Pokud má dotaz mezery (více slov), vezmi první smysluplné slovo
    const singleToken = raw.split(/\s+/)[0] || raw;
    const cleanedIast = cleanInputIast(singleToken);
    const hasLeadingAvagraha = cleanedIast.startsWith("'");
    const ascii = toAsciiKey(cleanedIast);
    if (ascii.length < 2) return [];

    const hasDiacritics = /[āīūṛṝḷṅñṭḍṇśṣṃṁḥ]/.test(cleanedIast);
    const extCands = this._externalSandhiCandidates(ascii, hasLeadingAvagraha);

    const rawMatches = [];

    for (const ext of extCands) {
      const peeled = [];
      this._peelPrefixes(ext.word, 0, [], ext.note ? [ext.note] : [], peeled, new Set());

      for (const p of peeled) {
        // 1. Přesná shoda ve finitních tvarech, gerundiích, infinitivech, kauzativech, perfektech
        const fHits = this.finiteMap.get(p.stem);
        if (fHits) {
          for (const entry of fHits) {
            const pCopy = { ...p, prefixes: [...p.prefixes] };
            const isParticiple = entry.t === 'presPart' || entry.t === 'pp' || entry.t === 'gerundive';
            // Záporná předpona an- patří jen k příčestím / gerundivům, ne k určitým slovesným tvarům
            if (pCopy.prefixes[0] === 'neg-an' && !isParticiple) continue;
            // Pro 'aa' (ā-): potlač falešné odloupnutí u imperfekta/aoristu
            if (pCopy.prefixes[0] === 'aa' && (entry.t === 'lan' || entry.t === 'lun' || entry.t === 'caus-lan')) {
              continue;
            }
            // Krátké počáteční a- (bez délky ā-):
            // - u příčestí (např. asataḥ / asato) jde o ZÁPORNOU předponu a- (nañ), NIKOLI o předponu ā-!
            // - u určitých sloves je předpona ā- vždy DLOUHÁ; bez diakritiky povol jen prověřené kořeny s ā- (āgacchati, ādāya, āśritya…)
            if (pCopy.prefixes[0] === 'aa' && !cleanedIast.startsWith('ā')) {
              if (isParticiple) {
                pCopy.prefixes[0] = 'neg-a';
              } else if (hasDiacritics) {
                continue;
              } else {
                const AA_CORE_ROOTS = new Set(['gam', 'da', 'sri', 'rabh', 'as', 'khya', 'car', 'dis', 'hr', 'ni', 'ap', 'ruh', 'vr', 'kr', 'yat', 'dha', 'pad', 'vrt', 'krs', 'ksip', 'jna', 'sas', 'svas', 'hva']);
                const rBase = String(entry.r || '').replace(/^ext-/, '');
                if (!AA_CORE_ROOTS.has(rBase) || entry.t === 'ger') continue;
              }
            }
            // Ženský 3. pád na dlouhé -ayā (sevayā, apekṣayā, kalpanayā, vidyayā) NIKDY není 2. os. rozkazovací způsob (-aya s krátkým -a)!
            if (cleanedIast.endsWith('ā') && (entry.t === 'lot' || entry.t === 'caus-lot') && entry.p === 1 && entry.n === 0 && !entry.f.endsWith('ā')) {
              continue;
            }
            const score = this._scoreMatch(entry, pCopy, ext, cleanedIast, hasDiacritics);
            rawMatches.push({ entry, peeled: pCopy, caseNote: null, score });
          }
        }

        // 2. Shoda v příčestích (Kta -ta/-na), gerundivech (-tavya) a příčestích přítomných (-māna)
        const kHits = this._lookupKrdanta(p.stem);
        for (const kh of kHits) {
          // Privative a- / an- dává smysl právě u příčestí & gerundiv (adṛṣṭa, anukta, ajñāta, asataḥ)
          const pCopy = { ...p, prefixes: [...p.prefixes] };
          if (
            pCopy.prefixes[0] === 'aa' &&
            !cleanedIast.startsWith('ā') &&
            (kh.entry.t === 'pp' || kh.entry.t === 'gerundive' || kh.entry.t === 'presPart')
          ) {
            pCopy.prefixes[0] = 'neg-a';
          }
          const score = this._scoreMatch(kh.entry, pCopy, ext, cleanedIast, hasDiacritics) - kh.penalty;
          rawMatches.push({ entry: kh.entry, peeled: pCopy, caseNote: kh.caseNote, score });
        }
      }
    }

    if (!rawMatches.length) return [];

    // Seřaď od nejvyššího skóre
    rawMatches.sort((a, b) => b.score - a.score);

    // Deduplikuj podle rootId (nech nejlepší rozbor pro každý kořen; max 4 nejlepší výsledky)
    const bestByRoot = new Map();
    for (const m of rawMatches) {
      if (!bestByRoot.has(m.entry.r)) {
        bestByRoot.set(m.entry.r, m);
      }
    }

    const top = Array.from(bestByRoot.values())
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    // Pokud je nejlepší shoda hodně silná (např. perfektní shoda 110+), odfiltruj slabé náhodné shody
    const bestScore = top[0].score;
    const filtered = top.filter((m, idx) => idx === 0 || m.score >= bestScore - 36);

    return filtered.map((m) => this._formatResult(m, singleToken, cleanedIast));
  }

  _scoreMatch(entry, peeled, ext, cleanedIast, hasDiacritics) {
    let score = entry.prio;

    // Bonus za délku rozpoznaného slovesného kmene (delší kmen = mnohem menší šance náhody)
    score += Math.min(peeled.stem.length * 3, 24);

    // Mírná penalizace za každou předponu a vnější sandhi (upřednostní přímou shodu, pokud existuje)
    score -= peeled.prefixes.length * 4;
    score -= ext.penalty * 3;
    score -= Math.max(0, peeled.sandhi.length - 1) * 2;

    // Pokud má kořen 1 předponu 'aa' a uživatel zadal krátké 'a' (např. abhavat), penalizuj falešné ā- vs přímé imperfektum
    if (peeled.prefixes.includes('aa') && hasDiacritics && !cleanedIast.startsWith('ā')) {
      score -= 18;
    }

    // Přísná kontrola IAST diakritiky (ṭ≠t, ḍ≠d, ṇ≠n, ś/ṣ≠s, ā≠a) i u předponových tvarů (anusantatāni -> √tan, NIKOLI √taṭ / √tā!)
    if (hasDiacritics) {
      const toChars = (s) => {
        const arr = [];
        for (const ch of String(s || '').toLowerCase()) {
          const a = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
          for (const c of a) if (c >= 'a' && c <= 'z') arr.push(ch);
        }
        return arr;
      };
      const inChars = toChars(cleanedIast);
      const fChars = toChars(entry.f);
      // Zarovnej konec kmenové části (u kṛdanty -ta/-na se skloňovanou koncovkou srovnej před-koncovou část)
      const isKrdanta = entry.t === 'pp' || entry.t === 'gerundive' || entry.t === 'presPart';
      const stemAsciiLen = peeled.stem.length;
      const startIn = inChars.length - stemAsciiLen;
      if (startIn >= 0) {
        const cmpLen = isKrdanta ? Math.max(0, fChars.length - 1) : Math.max(0, fChars.length - (ext.penalty > 0 ? 1 : 0));
        let badCons = 0;
        let badVowel = 0;
        for (let k = 0; k < cmpLen && startIn + k < inChars.length; k++) {
          const fc = fChars[k];
          const ic = inChars[startIn + k];
          if (fc === ic) continue;
          // Retroflex / palatální souhláska v kořeni vs. zubná ve vstupu (např. taṭāni vs. tatāni!)
          if (/[ṭḍṇśṣ]/.test(fc) && /[tdns]/.test(ic)) badCons++;
          else if (/[ṭḍśṣ]/.test(ic) && /[tds]/.test(fc)) badCons++;
          // Dlouhá samohláska uvnitř kmene vs. krátká ve vstupu (např. tāta vs. tata!)
          else if (/[āīū]/.test(fc) && /[aiu]/.test(ic) && k < fChars.length - 1) badVowel++;
        }
        score -= badCons * 34 + badVowel * 18;
        if (badCons === 0 && badVowel === 0) {
          score += peeled.prefixes.length === 0 ? 24 : 14;
        }
      }
      if (peeled.prefixes.length === 0) {
        if (cleanedIast === entry.f.toLowerCase()) score += 8;
        else if (cleanedIast.replace(/r$/, 'ḥ') === entry.f.toLowerCase()) score += 6;
      }
    }

    // Bonus pro kurátorované kořeny s výskyty v knihovně
    const root = this.rootMap.get(entry.r);
    if (root && root.libCount > 0) {
      score += Math.min(6, Math.floor(Math.log10(root.libCount + 1) * 3));
    }

    return score;
  }

  _formatResult(m, rawInput, cleanedIast) {
    const { entry, peeled, caseNote } = m;
    const root = this.rootMap.get(entry.r);

    const prefixMeta = peeled.prefixes.map((pk) => {
      const meta = UPASARGA_META.get(pk) || { pre: pk + '-', deva: iastToDeva(pk), sense: '' };
      return { key: pk, ...meta };
    });

    const personLabel =
      entry.p >= 0 && entry.n >= 0 && PERSON_NUM_LABELS[entry.p]?.[entry.n]
        ? PERSON_NUM_LABELS[entry.p][entry.n]
        : null;

    // Urči, do jakého času/rodu můžeme rovnou přepnout časovač
    const conjSupportedTenses = new Set(['lat', 'lan', 'lot', 'vidhilin', 'lrt']);
    const baseTense = String(entry.t || '').replace(/^caus-/, '');
    const conjTense = conjSupportedTenses.has(baseTense) ? baseTense : 'lat';
    const conjVoice =
      entry.v === 'PASS' && conjSupportedTenses.has(baseTense)
        ? 'PASS'
        : entry.v === 'A'
          ? 'A'
          : root?.pada === 'A'
            ? 'A'
            : 'P';

    // Vyhledej odpovídající kontextovou předponu v datech kořene (z prefixes nebo derived)
    let derivedHint = '';
    const fullKey = toAsciiKey(cleanedIast);
    const baseKey = toAsciiKey(entry.f);
    if (Array.isArray(root?.prefixes) && root.prefixes.length && peeled.prefixes.length) {
      const firstPre = peeled.prefixes[0];
      for (const pf of root.prefixes) {
        const pfPreKey = toAsciiKey(String(pf.pre || '').split('-')[0]);
        if (pfPreKey && pfPreKey === firstPre) {
          derivedHint = `${pf.form} — ${pf.cz}`;
          break;
        }
      }
    }
    if (!derivedHint && root?.derived) {
      // Rozděl podle čárek mimo závorky, aby se neutnul překlad uvnitř závorek
      const parts = [];
      let cur = '';
      let depth = 0;
      for (const ch of String(root.derived)) {
        if (ch === '(') depth++;
        else if (ch === ')' && depth > 0) depth--;
        if (ch === ',' && depth === 0) {
          if (cur.trim()) parts.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
      if (cur.trim()) parts.push(cur.trim());
      for (const part of parts) {
        const pk = toAsciiKey(part.split('(')[0]);
        if (pk && (pk === fullKey || (peeled.prefixes.length > 0 && pk.startsWith(peeled.prefixes[0]) && pk.includes(baseKey.slice(0, 3))) || pk === baseKey)) {
          derivedHint = part.trim();
          break;
        }
      }
    }

    const displayInput = /[\u0900-\u097F]/.test(rawInput) ? `${cleanedIast} (${rawInput})` : rawInput;

    return {
      rawInput: displayInput,
      root,
      rootId: root.id,
      prefixes: prefixMeta,
      baseIast: entry.f,
      baseDeva: iastToDeva(entry.f),
      tense: entry.t,
      tenseLabel: TENSE_LABELS[entry.t] || entry.t,
      voice: entry.v,
      voiceLabel: entry.v ? VOICE_LABELS[entry.v] || '' : '',
      personLabel,
      caseNote,
      sandhiNotes: peeled.sandhi,
      extraNote: entry.note || '',
      derivedHint,
      score: m.score,
      conjugatorTarget: {
        rootId: root.id,
        tense: conjTense,
        voice: conjVoice,
        highlightForm: conjSupportedTenses.has(entry.t) ? toAsciiKey(entry.f) : '',
      },
    };
  }
}
