// ============================================================================
// Sanskrtský gramatický engine pro sankara.cz:
//  1. Přesný převodník IAST -> Dévanágarí (s ligaturami, virámou, avagrahou)
//  2. Konjugátor sloves (Tiṅanta) — všech 10 tříd (gaṇa I–X), 5 časů/způsobů,
//     Parasmaipada / Ātmanepada / Karmaṇi (pasivum)
//  3. Skloňovač jmen & zájmen (Subanta) — 16 klíčových vzorů advaita-védánty
//     vč. živého skloňování vlastního pravidelného kmene + pravidla ṇatva
//  4. Interaktivní Sandhi kalkulačka (Svara-sandhi + Visarga-sandhi)
//  5. Základy gramatiky (Guṇa/Vṛddhi, 6 typů Samāsa, 20 předpon Upasarga)
// ============================================================================

export const SANSKRIT_ALPHABET = [
  { key: 'a', label: 'a', deva: 'अ' },
  { key: 'ā', label: 'ā', deva: 'आ' },
  { key: 'i', label: 'i', deva: 'इ' },
  { key: 'ī', label: 'ī', deva: 'ई' },
  { key: 'ṛ', label: 'ṛ', deva: 'ऋ' },
  { key: 'k', label: 'k', deva: 'क' },
  { key: 'kh', label: 'kh', deva: 'ख' },
  { key: 'g', label: 'g', deva: 'ग' },
  { key: 'c', label: 'c', deva: 'च' },
  { key: 'ch', label: 'ch', deva: 'छ' },
  { key: 'j', label: 'j', deva: 'ज' },
  { key: 't', label: 't', deva: 'त' },
  { key: 'd', label: 'd', deva: 'द' },
  { key: 'dh', label: 'dh', deva: 'ध' },
  { key: 'n', label: 'n', deva: 'न' },
  { key: 'p', label: 'p', deva: 'प' },
  { key: 'b', label: 'b', deva: 'ब' },
  { key: 'bh', label: 'bh', deva: 'भ' },
  { key: 'm', label: 'm', deva: 'म' },
  { key: 'y', label: 'y', deva: 'य' },
  { key: 'r', label: 'r', deva: 'र' },
  { key: 'l', label: 'l', deva: 'ल' },
  { key: 'v', label: 'v', deva: 'व' },
  { key: 'ś', label: 'ś', deva: 'श' },
  { key: 's', label: 's', deva: 'स' },
  { key: 'h', label: 'h', deva: 'ह' },
];

export const SANSKRIT_ALPHABET_FULL = [
  { key: 'a', label: 'a', deva: 'अ' },
  { key: 'ā', label: 'ā', deva: 'आ' },
  { key: 'i', label: 'i', deva: 'इ' },
  { key: 'ī', label: 'ī', deva: 'ई' },
  { key: 'u', label: 'u', deva: 'उ' },
  { key: 'ū', label: 'ū', deva: 'ऊ' },
  { key: 'ṛ', label: 'ṛ', deva: 'ऋ' },
  { key: 'e', label: 'e', deva: 'ए' },
  { key: 'k', label: 'k', deva: 'क' },
  { key: 'kh', label: 'kh', deva: 'ख' },
  { key: 'g', label: 'g', deva: 'ग' },
  { key: 'gh', label: 'gh', deva: 'घ' },
  { key: 'c', label: 'c', deva: 'च' },
  { key: 'ch', label: 'ch', deva: 'छ' },
  { key: 'j', label: 'j', deva: 'ज' },
  { key: 'jh', label: 'jh', deva: 'झ' },
  { key: 'ṭ', label: 'ṭ', deva: 'ट' },
  { key: 'ḍ', label: 'ḍ', deva: 'ड' },
  { key: 'ḍh', label: 'ḍh', deva: 'ढ' },
  { key: 't', label: 't', deva: 'त' },
  { key: 'd', label: 'd', deva: 'द' },
  { key: 'dh', label: 'dh', deva: 'ध' },
  { key: 'n', label: 'n', deva: 'न' },
  { key: 'p', label: 'p', deva: 'प' },
  { key: 'ph', label: 'ph', deva: 'फ' },
  { key: 'b', label: 'b', deva: 'ब' },
  { key: 'bh', label: 'bh', deva: 'भ' },
  { key: 'm', label: 'm', deva: 'म' },
  { key: 'y', label: 'y', deva: 'य' },
  { key: 'r', label: 'r', deva: 'र' },
  { key: 'l', label: 'l', deva: 'ल' },
  { key: 'v', label: 'v', deva: 'व' },
  { key: 'ś', label: 'ś', deva: 'श' },
  { key: 'ṣ', label: 'ṣ', deva: 'ष' },
  { key: 's', label: 's', deva: 'स' },
  { key: 'h', label: 'h', deva: 'ह' },
];

export const TEN_GANAS = [
  { num: 1, roman: 'I', name: 'bhvādi', deva: 'भ्वादि', group: 'tematická', rule: 'kořen na stupni guṇa + -a-', example: '√bhū → bhavati (být, stávat se)', rootId: 'bhu' },
  { num: 2, roman: 'II', name: 'adādi', deva: 'अदादि', group: 'atematická', rule: 'koncovky přímo ke kořeni (silný/slabý kmen)', example: '√as → asti (být), √vid → vetti (znát)', rootId: 'as' },
  { num: 3, roman: 'III', name: 'juhotyādi', deva: 'जुहोत्यादि', group: 'atematická', rule: 'zdvojení (reduplikace) kořene + koncovky', example: '√dā → dadāti (dát), √dhā → dadhāti (klást)', rootId: 'dha' },
  { num: 4, roman: 'IV', name: 'divādi', deva: 'दिवादि', group: 'tematická', rule: 'slabý kořen + -ya-', example: '√budh → budhyate (probouzet se), √man → manyate', rootId: 'man' },
  { num: 5, roman: 'V', name: 'svādi', deva: 'स्वादि', group: 'atematická', rule: 'kořen + -no- (silný) / -nu- (slabý)', example: '√śru → śṛṇoti (slyšet), √āp → āpnoti (dosáhnout)', rootId: 'sru' },
  { num: 6, roman: 'VI', name: 'tudādi', deva: 'तुदादि', group: 'tematická', rule: 'slabý kořen (bez guṇy) + -a-', example: '√muc → muñcati (osvobodit), √viś → viśati (vstoupit)', rootId: 'muc' },
  { num: 7, roman: 'VII', name: 'rudhādi', deva: 'रुधादि', group: 'atematická', rule: 'vsuvka -na- (silný) / -n- (slabý) dovnitř kořene', example: '√yuj → yunakti (spojit), √bhid → bhinatti (dělit)', rootId: 'yuj' },
  { num: 8, roman: 'VIII', name: 'tanādi', deva: 'तनादि', group: 'atematická', rule: 'kořen + -o- (silný) / -u- (slabý)', example: '√kṛ → karoti / kurute (činit), √tan → tanoti', rootId: 'kr' },
  { num: 9, roman: 'IX', name: 'kryādi', deva: 'क्र्यादि', group: 'atematická', rule: 'kořen + -nā- (silný) / -nī- / -n- (slabý)', example: '√jñā → jānāti (poznat), √grah → gṛhṇāti (uchopit)', rootId: 'jna' },
  { num: 10, roman: 'X', name: 'curādi', deva: 'चुरादि', group: 'tematická', rule: 'zesílený kořen + -aya- (shodné s kauzativem)', example: '√cint → cintayati (rozjímat), √rūp → rūpayati', rootId: 'cint' },
];

// ----------------------------------------------------------------------------
// 1. Převodník IAST -> Dévanágarí (čistý, bez závislostí, použitelný i v prohlížeči)
// ----------------------------------------------------------------------------
export function iastToDeva(input) {
  const s = String(input || '').trim().toLowerCase();
  if (!s) return '';

  const VOWELS_IND = [
    ['ai', 'ऐ'], ['au', 'औ'],
    ['ā', 'आ'], ['ī', 'ई'], ['ū', 'ऊ'], ['ṝ', 'ॠ'], ['ḹ', 'ॡ'],
    ['a', 'अ'], ['i', 'इ'], ['u', 'उ'], ['ṛ', 'ऋ'], ['ḷ', 'ऌ'],
    ['e', 'ए'], ['o', 'ओ'],
  ];
  const VOWELS_MATRA = [
    ['ai', 'ै'], ['au', 'ौ'],
    ['ā', 'ा'], ['ī', 'ी'], ['ū', 'ू'], ['ṝ', 'ॄ'], ['ḹ', 'ॣ'],
    ['a', ''], ['i', 'ि'], ['u', 'ु'], ['ṛ', 'ृ'], ['ḷ', 'ॢ'],
    ['e', 'े'], ['o', 'ो'],
  ];
  const CONSONANTS = [
    ['kh', 'ख'], ['gh', 'घ'], ['ch', 'छ'], ['jh', 'झ'],
    ['ṭh', 'ठ'], ['ḍh', 'ढ'], ['th', 'थ'], ['dh', 'ध'],
    ['ph', 'फ'], ['bh', 'भ'],
    ['k', 'क'], ['g', 'ग'], ['ṅ', 'ङ'],
    ['c', 'च'], ['j', 'ज'], ['ñ', 'ञ'],
    ['ṭ', 'ट'], ['ḍ', 'ड'], ['ṇ', 'ण'],
    ['t', 'त'], ['d', 'द'], ['n', 'न'],
    ['p', 'प'], ['b', 'ब'], ['m', 'म'],
    ['y', 'य'], ['r', 'र'], ['l', 'ल'], ['v', 'व'],
    ['ś', 'श'], ['ṣ', 'ष'], ['s', 'स'], ['h', 'ह'],
  ];

  const VIRAMA = '्';
  let out = '';
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (ch === ' ' || ch === '/' || ch === '-' || ch === '(' || ch === ')' || ch === ',' || ch === '·') {
      out += ch;
      i++;
      continue;
    }
    if (ch === "'" || ch === '’') {
      out += 'ऽ';
      i++;
      continue;
    }
    if (ch === 'ṃ' || ch === 'ṁ') {
      out += 'ं';
      i++;
      continue;
    }
    if (ch === 'ḥ') {
      out += 'ः';
      i++;
      continue;
    }
    if (ch === '√') {
      out += '√';
      i++;
      continue;
    }

    // Try consonant
    let matchedCons = null;
    for (const [lat, dev] of CONSONANTS) {
      if (s.startsWith(lat, i)) {
        matchedCons = [lat, dev];
        break;
      }
    }
    if (matchedCons) {
      out += matchedCons[1];
      i += matchedCons[0].length;
      // Check following vowel
      let matchedMatra = null;
      for (const [lat, matra] of VOWELS_MATRA) {
        if (s.startsWith(lat, i)) {
          matchedMatra = [lat, matra];
          break;
        }
      }
      if (matchedMatra) {
        out += matchedMatra[1];
        i += matchedMatra[0].length;
      } else {
        out += VIRAMA;
      }
      continue;
    }

    // Try independent vowel
    let matchedVowel = null;
    for (const [lat, dev] of VOWELS_IND) {
      if (s.startsWith(lat, i)) {
        matchedVowel = [lat, dev];
        break;
      }
    }
    if (matchedVowel) {
      out += matchedVowel[1];
      i += matchedVowel[0].length;
      continue;
    }

    out += ch;
    i++;
  }
  return out;
}

// ----------------------------------------------------------------------------
// 2. Tematické koncovky a přesná atematická paradigmata (Tiṅanta)
// ----------------------------------------------------------------------------
export function addAugment(stem) {
  if (stem.startsWith('a')) return 'ā' + stem.slice(1);
  if (stem.startsWith('ā')) return 'ā' + stem.slice(1);
  if (stem.startsWith('i') || stem.startsWith('ī')) return 'ai' + stem.slice(1);
  if (stem.startsWith('u') || stem.startsWith('ū')) return 'au' + stem.slice(1);
  if (stem.startsWith('ṛ')) return 'ār' + stem.slice(1);
  if (stem.startsWith('e')) return 'ai' + stem.slice(1);
  if (stem.startsWith('o')) return 'au' + stem.slice(1);
  if (stem.startsWith('ch')) return 'ac' + stem;
  return 'a' + stem;
}

export function conjugateThematic(stemWithA, tense, voice) {
  // stemWithA končí na 'a' (např. "bhava", "bodha", "muñca", "cintaya")
  const base = stemWithA.endsWith('a') ? stemWithA.slice(0, -1) : stemWithA;
  const augBase = addAugment(base);

  if (voice === 'P') {
    if (tense === 'lat') {
      return [
        [[base + 'a', 'ti'], [base + 'a', 'taḥ'], [base + 'a', 'nti']],
        [[base + 'a', 'si'], [base + 'a', 'thaḥ'], [base + 'a', 'tha']],
        [[base + 'ā', 'mi'], [base + 'ā', 'vaḥ'], [base + 'ā', 'maḥ']],
      ];
    }
    if (tense === 'lan') {
      return [
        [[augBase + 'a', 't'], [augBase + 'a', 'tām'], [augBase + 'a', 'n']],
        [[augBase + 'a', 'ḥ'], [augBase + 'a', 'tam'], [augBase + 'a', 'ta']],
        [[augBase + 'a', 'm'], [augBase + 'ā', 'va'], [augBase + 'ā', 'ma']],
      ];
    }
    if (tense === 'lot') {
      return [
        [[base + 'a', 'tu'], [base + 'a', 'tām'], [base + 'a', 'ntu']],
        [[base + 'a', ''], [base + 'a', 'tam'], [base + 'a', 'ta']],
        [[base + 'ā', 'ni'], [base + 'ā', 'va'], [base + 'ā', 'ma']],
      ];
    }
    if (tense === 'vidhilin') {
      return [
        [[base + 'e', 't'], [base + 'e', 'tām'], [base + 'e', 'yuḥ']],
        [[base + 'e', 'ḥ'], [base + 'e', 'tam'], [base + 'e', 'ta']],
        [[base + 'e', 'yam'], [base + 'e', 'va'], [base + 'e', 'ma']],
      ];
    }
  } else {
    // Ātmanepada (a rovněž pasivum s -ya- kmenem)
    if (tense === 'lat') {
      return [
        [[base + 'a', 'te'], [base + 'e', 'te'], [base + 'a', 'nte']],
        [[base + 'a', 'se'], [base + 'e', 'the'], [base + 'a', 'dhve']],
        [[base + '', 'e'], [base + 'ā', 'vahe'], [base + 'ā', 'mahe']],
      ];
    }
    if (tense === 'lan') {
      return [
        [[augBase + 'a', 'ta'], [augBase + 'e', 'tām'], [augBase + 'a', 'nta']],
        [[augBase + 'a', 'thāḥ'], [augBase + 'e', 'thām'], [augBase + 'a', 'dhvam']],
        [[augBase + '', 'e'], [augBase + 'ā', 'vahi'], [augBase + 'ā', 'mahi']],
      ];
    }
    if (tense === 'lot') {
      return [
        [[base + 'a', 'tām'], [base + 'e', 'tām'], [base + 'a', 'ntām']],
        [[base + 'a', 'sva'], [base + 'e', 'thām'], [base + 'a', 'dhvam']],
        [[base + '', 'ai'], [base + 'ā', 'vahai'], [base + 'ā', 'mahai']],
      ];
    }
    if (tense === 'vidhilin') {
      return [
        [[base + 'e', 'ta'], [base + 'e', 'yātām'], [base + 'e', 'ran']],
        [[base + 'e', 'thāḥ'], [base + 'e', 'yāthām'], [base + 'e', 'dhvam']],
        [[base + 'e', 'ya'], [base + 'e', 'vahi'], [base + 'e', 'mahi']],
      ];
    }
  }
  return [];
}

// Pomocný test pravidla ṇatva pro přípony tříd V (-no-/-nu-) a IX (-nā-/-nī-)
function needsNatvaStem(base) {
  const m = String(base || '').match(/.*[rṛṝṣ]([^rṛṝṣ]*)$/);
  if (!m) return false;
  return !/[cjñśṭḍṇtdnls]/.test(m[1]);
}

function endsInVowel(s) {
  return /[aāiīuūṛṝḷeo]$/.test(String(s || ''));
}

// Generický konjugátor pro V. třídu (svādi: -no- / -nu-)
export function conjugateGana5(rootStem, tense, voice) {
  const n = needsNatvaStem(rootStem) ? 'ṇ' : 'n';
  const vow = endsInVowel(rootStem);
  const str = rootStem + n + 'o';
  const wk = rootStem + n + 'u';
  const prevVow = vow ? rootStem + n + 'v' : rootStem + n + 'uv';
  const imp2s = vow ? [wk, ''] : [wk, 'hi'];
  const aStr = addAugment(str);
  const aWk = addAugment(wk);
  const aPrev = addAugment(prevVow);
  const av1 = rootStem + n + 'av';
  const aAv1 = addAugment(av1);

  if (voice === 'P') {
    if (tense === 'lat') return [[[str, 'ti'], [wk, 'taḥ'], [prevVow, 'anti']], [[str, 'ṣi'], [wk, 'thaḥ'], [wk, 'tha']], [[str, 'mi'], [wk, 'vaḥ'], [wk, 'maḥ']]];
    if (tense === 'lan') return [[[aStr, 't'], [aWk, 'tām'], [aPrev, 'an']], [[aStr, 'ḥ'], [aWk, 'tam'], [aWk, 'ta']], [[aAv1, 'am'], [aWk, 'va'], [aWk, 'ma']]];
    if (tense === 'lot') return [[[str, 'tu'], [wk, 'tām'], [prevVow, 'antu']], [imp2s, [wk, 'tam'], [wk, 'ta']], [[av1, 'āni'], [av1, 'āva'], [av1, 'āma']]];
    if (tense === 'vidhilin') return [[[wk + 'yā', 't'], [wk + 'yā', 'tām'], [wk + 'yu', 'ḥ']], [[wk + 'yā', 'ḥ'], [wk + 'yā', 'tam'], [wk + 'yā', 'ta']], [[wk + 'yā', 'm'], [wk + 'yā', 'va'], [wk + 'yā', 'ma']]];
  } else {
    if (tense === 'lat') return [[[wk, 'te'], [prevVow, 'āte'], [prevVow, 'ate']], [[wk, 'ṣe'], [prevVow, 'āthe'], [wk, 'dhve']], [[prevVow, 'e'], [wk, 'vahe'], [wk, 'mahe']]];
    if (tense === 'lan') return [[[aWk, 'ta'], [aPrev, 'ātām'], [aPrev, 'ata']], [[aWk, 'thāḥ'], [aPrev, 'āthām'], [aWk, 'dhvam']], [[aPrev, 'i'], [aWk, 'vahi'], [aWk, 'mahi']]];
    if (tense === 'lot') return [[[wk, 'tām'], [prevVow, 'ātām'], [prevVow, 'atām']], [[wk, 'ṣva'], [prevVow, 'āthām'], [wk, 'dhvam']], [[av1, 'ai'], [av1, 'āvahai'], [av1, 'āmahai']]];
    if (tense === 'vidhilin') return [[[prevVow + 'ī', 'ta'], [prevVow + 'ī', 'yātām'], [prevVow + 'ī', 'ran']], [[prevVow + 'ī', 'thāḥ'], [prevVow + 'ī', 'yāthām'], [prevVow + 'ī', 'dhvam']], [[prevVow + 'ī', 'ya'], [prevVow + 'ī', 'vahi'], [prevVow + 'ī', 'mahi']]];
  }
  return [];
}

// Generický konjugátor pro VIII. třídu (tanādi: -o- / -u-)
export function conjugateGana8(rootStem, tense, voice) {
  const str = rootStem + 'o';
  const wk = rootStem + 'u';
  const prevVow = rootStem + 'v';
  const aStr = addAugment(str);
  const aWk = addAugment(wk);
  const aPrev = addAugment(prevVow);
  const av1 = rootStem + 'av';
  const aAv1 = addAugment(av1);

  if (voice === 'P') {
    if (tense === 'lat') return [[[str, 'ti'], [wk, 'taḥ'], [prevVow, 'anti']], [[str, 'ṣi'], [wk, 'thaḥ'], [wk, 'tha']], [[str, 'mi'], [wk, 'vaḥ'], [wk, 'maḥ']]];
    if (tense === 'lan') return [[[aStr, 't'], [aWk, 'tām'], [aPrev, 'an']], [[aStr, 'ḥ'], [aWk, 'tam'], [aWk, 'ta']], [[aAv1, 'am'], [aWk, 'va'], [aWk, 'ma']]];
    if (tense === 'lot') return [[[str, 'tu'], [wk, 'tām'], [prevVow, 'antu']], [[wk, ''], [wk, 'tam'], [wk, 'ta']], [[av1, 'āni'], [av1, 'āva'], [av1, 'āma']]];
    if (tense === 'vidhilin') return [[[wk + 'yā', 't'], [wk + 'yā', 'tām'], [wk + 'yu', 'ḥ']], [[wk + 'yā', 'ḥ'], [wk + 'yā', 'tam'], [wk + 'yā', 'ta']], [[wk + 'yā', 'm'], [wk + 'yā', 'va'], [wk + 'yā', 'ma']]];
  } else {
    if (tense === 'lat') return [[[wk, 'te'], [prevVow, 'āte'], [prevVow, 'ate']], [[wk, 'ṣe'], [prevVow, 'āthe'], [wk, 'dhve']], [[prevVow, 'e'], [wk, 'vahe'], [wk, 'mahe']]];
    if (tense === 'lan') return [[[aWk, 'ta'], [aPrev, 'ātām'], [aPrev, 'ata']], [[aWk, 'thāḥ'], [aPrev, 'āthām'], [aWk, 'dhvam']], [[aPrev, 'i'], [aWk, 'vahi'], [aWk, 'mahi']]];
    if (tense === 'lot') return [[[wk, 'tām'], [prevVow, 'ātām'], [prevVow, 'atām']], [[wk, 'ṣva'], [prevVow, 'āthām'], [wk, 'dhvam']], [[av1, 'ai'], [av1, 'āvahai'], [av1, 'āmahai']]];
    if (tense === 'vidhilin') return [[[prevVow + 'ī', 'ta'], [prevVow + 'ī', 'yātām'], [prevVow + 'ī', 'ran']], [[prevVow + 'ī', 'thāḥ'], [prevVow + 'ī', 'yāthām'], [prevVow + 'ī', 'dhvam']], [[prevVow + 'ī', 'ya'], [prevVow + 'ī', 'vahi'], [prevVow + 'ī', 'mahi']]];
  }
  return [];
}

// Generický konjugátor pro IX. třídu (kryādi: -nā- / -nī- / -n-)
export function conjugateGana9(rootStem, tense, voice) {
  const n = needsNatvaStem(rootStem) ? 'ṇ' : 'n';
  const vow = endsInVowel(rootStem);
  const str = rootStem + n + 'ā';
  const wk = rootStem + n + 'ī';
  const preV = rootStem + n;
  const aStr = addAugment(str);
  const aWk = addAugment(wk);
  const aPreV = addAugment(preV);
  const imp2s = vow ? [wk, 'hi'] : [rootStem + 'ā', n + 'a'];

  if (voice === 'P') {
    if (tense === 'lat') return [[[str, 'ti'], [wk, 'taḥ'], [preV, 'anti']], [[str, 'si'], [wk, 'thaḥ'], [wk, 'tha']], [[str, 'mi'], [wk, 'vaḥ'], [wk, 'maḥ']]];
    if (tense === 'lan') return [[[aStr, 't'], [aWk, 'tām'], [aPreV, 'an']], [[aStr, 'ḥ'], [aWk, 'tam'], [aWk, 'ta']], [[aStr, 'm'], [aWk, 'va'], [aWk, 'ma']]];
    if (tense === 'lot') return [[[str, 'tu'], [wk, 'tām'], [preV, 'antu']], [imp2s, [wk, 'tam'], [wk, 'ta']], [[preV, 'āni'], [preV, 'āva'], [preV, 'āma']]];
    if (tense === 'vidhilin') return [[[wk + 'yā', 't'], [wk + 'yā', 'tām'], [wk + 'yu', 'ḥ']], [[wk + 'yā', 'ḥ'], [wk + 'yā', 'tam'], [wk + 'yā', 'ta']], [[wk + 'yā', 'm'], [wk + 'yā', 'va'], [wk + 'yā', 'ma']]];
  } else {
    if (tense === 'lat') return [[[wk, 'te'], [preV, 'āte'], [preV, 'ate']], [[wk, 'ṣe'], [preV, 'āthe'], [wk, 'dhve']], [[preV, 'e'], [wk, 'vahe'], [wk, 'mahe']]];
    if (tense === 'lan') return [[[aWk, 'ta'], [aPreV, 'ātām'], [aPreV, 'ata']], [[aWk, 'thāḥ'], [aPreV, 'āthām'], [aWk, 'dhvam']], [[aPreV, 'i'], [aWk, 'vahi'], [aWk, 'mahi']]];
    if (tense === 'lot') return [[[wk, 'tām'], [preV, 'ātām'], [preV, 'atām']], [[wk, 'ṣva'], [preV, 'āthām'], [wk, 'dhvam']], [[preV, 'ai'], [preV, 'āvahai'], [preV, 'āmahai']]];
    if (tense === 'vidhilin') return [[[wk, 'ta'], [wk, 'yātām'], [wk, 'ran']], [[wk, 'thāḥ'], [wk, 'yāthām'], [wk, 'dhvam']], [[wk, 'ya'], [wk, 'vahi'], [wk, 'mahi']]];
  }
  return [];
}

// Generický konjugátor pro II. třídu kořenů na -ā (yā, pā, snā, vā, trā…)
export function conjugateAthematicAA(stem, tense, voice) {
  const aStem = addAugment(stem);
  if (voice === 'P') {
    if (tense === 'lat') return [[[stem, 'ti'], [stem, 'taḥ'], [stem, 'nti']], [[stem, 'si'], [stem, 'thaḥ'], [stem, 'tha']], [[stem, 'mi'], [stem, 'vaḥ'], [stem, 'maḥ']]];
    if (tense === 'lan') return [[[aStem, 't'], [aStem, 'tām'], [aStem, 'n']], [[aStem, 'ḥ'], [aStem, 'tam'], [aStem, 'ta']], [[aStem, 'm'], [aStem, 'va'], [aStem, 'ma']]];
    if (tense === 'lot') return [[[stem, 'tu'], [stem, 'tām'], [stem, 'ntu']], [[stem, 'hi'], [stem, 'tam'], [stem, 'ta']], [[stem, 'ni'], [stem, 'va'], [stem, 'ma']]];
    if (tense === 'vidhilin') return [[[stem + 'yā', 't'], [stem + 'yā', 'tām'], [stem + 'yu', 'ḥ']], [[stem + 'yā', 'ḥ'], [stem + 'yā', 'tam'], [stem + 'yā', 'ta']], [[stem + 'yā', 'm'], [stem + 'yā', 'va'], [stem + 'yā', 'ma']]];
  } else {
    if (tense === 'lat') return [[[stem, 'te'], [stem, 'āte'], [stem, 'ate']], [[stem, 'se'], [stem, 'āthe'], [stem, 'dhve']], [[stem, 'e'], [stem, 'vahe'], [stem, 'mahe']]];
    if (tense === 'lan') return [[[aStem, 'ta'], [aStem, 'ātām'], [aStem, 'ata']], [[aStem, 'thāḥ'], [aStem, 'āthām'], [aStem, 'dhvam']], [[aStem, 'i'], [aStem, 'vahi'], [aStem, 'mahi']]];
    if (tense === 'lot') return [[[stem, 'tām'], [stem, 'ātām'], [stem, 'atām']], [[stem, 'sva'], [stem, 'āthām'], [stem, 'dhvam']], [[stem, 'ai'], [stem, 'āvahai'], [stem, 'āmahai']]];
    if (tense === 'vidhilin') return [[[stem + 'yī', 'ta'], [stem + 'yī', 'yātām'], [stem + 'yī', 'ran']], [[stem + 'yī', 'thāḥ'], [stem + 'yī', 'yāthām'], [stem + 'yī', 'dhvam']], [[stem + 'yī', 'ya'], [stem + 'yī', 'vahi'], [stem + 'yī', 'mahi']]];
  }
  return [];
}

// Generický konjugátor pro ostatní atematické kořeny (II, III, VII) ze silného a slabého kmene
export function conjugateAthematicSW(strong, weak, pres3s, tense, voice) {
  const s = strong || weak || '';
  const w = weak || strong || '';
  const aS = addAugment(s);
  const aW = addAugment(w);
  const retro = /[iīuūṛṝkṣr]$/.test(s);
  const siEnd = retro ? 'ṣi' : 'si';
  const seEnd = /[iīuūṛṝkṣr]$/.test(w) ? 'ṣe' : 'se';
  const svaEnd = /[iīuūṛṝkṣr]$/.test(w) ? 'ṣva' : 'sva';
  const t = w.endsWith('ṣ') ? 'ṭ' : 't';
  const p3 = pres3s && pres3s.endsWith('ti') ? [pres3s.slice(0, -2), 'ti'] : pres3s && pres3s.endsWith('ṭi') ? [pres3s.slice(0, -2), 'ṭi'] : pres3s && pres3s.endsWith('dhi') ? [pres3s.slice(0, -3), 'dhi'] : [s, t + 'i'];
  const p3Lot = [p3[0], p3[1].replace(/i$/, 'u')];

  if (voice === 'P') {
    if (tense === 'lat') return [[p3, [w, t + 'aḥ'], [w, 'anti']], [[s, siEnd], [w, t + 'haḥ'], [w, t + 'ha']], [[s, 'mi'], [w, 'vaḥ'], [w, 'maḥ']]];
    if (tense === 'lan') return [[[aS, t], [aW, t + 'ām'], [aW, 'an']], [[aS, 'ḥ'], [aW, t + 'am'], [aW, t + 'a']], [[aS, 'am'], [aW, 'va'], [aW, 'ma']]];
    if (tense === 'lot') return [[p3Lot, [w, t + 'ām'], [w, 'antu']], [[w, endsInVowel(w) ? 'hi' : 'dhi'], [w, t + 'am'], [w, t + 'a']], [[s, 'āni'], [s, 'āva'], [s, 'āma']]];
    if (tense === 'vidhilin') return [[[w + 'yā', 't'], [w + 'yā', 'tām'], [w + 'yu', 'ḥ']], [[w + 'yā', 'ḥ'], [w + 'yā', 'tam'], [w + 'yā', 'ta']], [[w + 'yā', 'm'], [w + 'yā', 'va'], [w + 'yā', 'ma']]];
  } else {
    if (tense === 'lat') return [[[w, t + 'e'], [w, 'āte'], [w, 'ate']], [[w, seEnd], [w, 'āthe'], [w, 'dhve']], [[w, 'e'], [w, 'vahe'], [w, 'mahe']]];
    if (tense === 'lan') return [[[aW, t + 'a'], [aW, 'ātām'], [aW, 'ata']], [[aW, t + 'hāḥ'], [aW, 'āthām'], [aW, 'dhvam']], [[aW, 'i'], [aW, 'vahi'], [aW, 'mahi']]];
    if (tense === 'lot') return [[[w, t + 'ām'], [w, 'ātām'], [w, 'atām']], [[w, svaEnd], [w, 'āthām'], [w, 'dhvam']], [[s, 'ai'], [s, 'āvahai'], [s, 'āmahai']]];
    if (tense === 'vidhilin') return [[[w + 'ī', 'ta'], [w + 'ī', 'yātām'], [w + 'ī', 'ran']], [[w + 'ī', 'thāḥ'], [w + 'ī', 'yāthām'], [w + 'ī', 'dhvam']], [[w + 'ī', 'ya'], [w + 'ī', 'vahi'], [w + 'ī', 'mahi']]];
  }
  return [];
}

// Jednotný vstupní bod konjugátoru pro všech ~1000 kořenů
export function conjugateRoot(conj, tense, voice) {
  if (!conj) return [];
  if (voice === 'PASS') {
    const passTense = tense === 'lrt' ? 'lat' : tense;
    return conjugateThematic(conj.passStem, passTense, 'A');
  }
  if (tense === 'lrt') {
    return conjugateThematic(conj.futStem, 'lat', voice === 'A' ? 'A' : 'P');
  }
  if (conj.type === 'athematic') {
    const paradigm = ATHEMATIC_PARADIGMS[conj.key];
    const voiceObj = paradigm?.[voice] || paradigm?.P || paradigm?.A;
    return voiceObj?.[tense] || [];
  }
  if (conj.type === 'thematic') {
    return conjugateThematic(conj.stem, tense, voice);
  }
  if (conj.type === 'gana5') {
    return conjugateGana5(conj.rootStem, tense, voice);
  }
  if (conj.type === 'gana8') {
    return conjugateGana8(conj.rootStem, tense, voice);
  }
  if (conj.type === 'gana9') {
    return conjugateGana9(conj.rootStem, tense, voice);
  }
  if (conj.type === 'athematic-aa') {
    return conjugateAthematicAA(conj.stem, tense, voice);
  }
  if (conj.type === 'athematic-sw') {
    return conjugateAthematicSW(conj.strong, conj.weak, conj.pres3s, tense, voice);
  }
  return [];
}

// Přesná ručně ověřená atematická paradigmata (třídy II, III, V, VII, VIII, IX)
export const ATHEMATIC_PARADIGMS = {
  as: {
    label: '√as (II · adādi · být)',
    defaultVoice: 'P',
    P: {
      lat: [[['as', 'ti'], ['s', 'taḥ'], ['s', 'anti']], [['a', 'si'], ['s', 'thaḥ'], ['s', 'tha']], [['as', 'mi'], ['s', 'vaḥ'], ['s', 'maḥ']]],
      lan: [[['ās', 'īt'], ['ās', 'tām'], ['ās', 'an']], [['ās', 'īḥ'], ['ās', 'tam'], ['ās', 'ta']], [['ās', 'am'], ['ās', 'va'], ['ās', 'ma']]],
      lot: [[['as', 'tu'], ['s', 'tām'], ['s', 'antu']], [['e', 'dhi'], ['s', 'tam'], ['s', 'ta']], [['as', 'āni'], ['as', 'āva'], ['as', 'āma']]],
      vidhilin: [[['syā', 't'], ['syā', 'tām'], ['syu', 'ḥ']], [['syā', 'ḥ'], ['syā', 'tam'], ['syā', 'ta']], [['syā', 'm'], ['syā', 'va'], ['syā', 'ma']]],
    },
  },
  vid: {
    label: '√vid (II · adādi · znát, vědět)',
    defaultVoice: 'P',
    P: {
      lat: [[['vet', 'ti'], ['vit', 'taḥ'], ['vid', 'anti']], [['vet', 'si'], ['vit', 'thaḥ'], ['vit', 'tha']], [['ved', 'mi'], ['vid', 'vaḥ'], ['vid', 'maḥ']]],
      lan: [[['avet', ''], ['avit', 'tām'], ['avid', 'uḥ']], [['aveḥ', ''], ['avit', 'tam'], ['avit', 'ta']], [['aved', 'am'], ['avid', 'va'], ['avid', 'ma']]],
      lot: [[['vet', 'tu'], ['vit', 'tām'], ['vid', 'antu']], [['vid', 'dhi'], ['vit', 'tam'], ['vit', 'ta']], [['ved', 'āni'], ['ved', 'āva'], ['ved', 'āma']]],
      vidhilin: [[['vidyā', 't'], ['vidyā', 'tām'], ['vidyu', 'ḥ']], [['vidyā', 'ḥ'], ['vidyā', 'tam'], ['vidyā', 'ta']], [['vidyā', 'm'], ['vidyā', 'va'], ['vidyā', 'ma']]],
    },
  },
  i: {
    label: '√i (II · adādi · jít)',
    defaultVoice: 'P',
    P: {
      lat: [[['e', 'ti'], ['i', 'taḥ'], ['y', 'anti']], [['e', 'ṣi'], ['i', 'thaḥ'], ['i', 'tha']], [['e', 'mi'], ['i', 'vaḥ'], ['i', 'maḥ']]],
      lan: [[['ai', 't'], ['ai', 'tām'], ['āy', 'an']], [['ai', 'ḥ'], ['ai', 'tam'], ['ai', 'ta']], [['āy', 'am'], ['ai', 'va'], ['ai', 'ma']]],
      lot: [[['e', 'tu'], ['i', 'tām'], ['y', 'antu']], [['i', 'hi'], ['i', 'tam'], ['i', 'ta']], [['ay', 'āni'], ['ay', 'āva'], ['ay', 'āma']]],
      vidhilin: [[['iyā', 't'], ['iyā', 'tām'], ['iyu', 'ḥ']], [['iyā', 'ḥ'], ['iyā', 'tam'], ['iyā', 'ta']], [['iyā', 'm'], ['iyā', 'va'], ['iyā', 'ma']]],
    },
  },
  'as-sit': {
    label: '√ās (II · adādi · sedět, spočívat)',
    defaultVoice: 'A',
    A: {
      lat: [[['ās', 'te'], ['ās', 'āte'], ['ās', 'ate']], [['ās', 'se'], ['ās', 'āthe'], ['ā', 'ddhve']], [['ās', 'e'], ['ās', 'vahe'], ['ās', 'mahe']]],
      lan: [[['ās', 'ta'], ['ās', 'ātām'], ['ās', 'ata']], [['ās', 'thāḥ'], ['ās', 'āthām'], ['ā', 'ddhvam']], [['ās', 'i'], ['ās', 'vahi'], ['ās', 'mahi']]],
      lot: [[['ās', 'tām'], ['ās', 'ātām'], ['ās', 'atām']], [['ās', 'sva'], ['ās', 'āthām'], ['ā', 'ddhvam']], [['ās', 'ai'], ['ās', 'āvahai'], ['ās', 'āmahai']]],
      vidhilin: [[['āsī', 'ta'], ['āsī', 'yātām'], ['āsī', 'ran']], [['āsī', 'thāḥ'], ['āsī', 'yāthām'], ['āsī', 'dhvam']], [['āsī', 'ya'], ['āsī', 'vahi'], ['āsī', 'mahi']]],
    },
  },
  dha: {
    label: '√dhā (III · juhotyādi · klást, vkládat)',
    defaultVoice: 'U',
    P: {
      lat: [[['dadhā', 'ti'], ['dhat', 'taḥ'], ['dadh', 'ati']], [['dadhā', 'si'], ['dhat', 'thaḥ'], ['dhat', 'tha']], [['dadhā', 'mi'], ['dadh', 'vaḥ'], ['dadh', 'maḥ']]],
      lan: [[['adadhā', 't'], ['adhat', 'tām'], ['adadh', 'uḥ']], [['adadhā', 'ḥ'], ['adhat', 'tam'], ['adhat', 'ta']], [['adadhā', 'm'], ['adadh', 'va'], ['adadh', 'ma']]],
      lot: [[['dadhā', 'tu'], ['dhat', 'tām'], ['dadh', 'atu']], [['dhe', 'hi'], ['dhat', 'tam'], ['dhat', 'ta']], [['dadh', 'āni'], ['dadh', 'āva'], ['dadh', 'āma']]],
      vidhilin: [[['dadhyā', 't'], ['dadhyā', 'tām'], ['dadhyu', 'ḥ']], [['dadhyā', 'ḥ'], ['dadhyā', 'tam'], ['dadhyā', 'ta']], [['dadhyā', 'm'], ['dadhyā', 'va'], ['dadhyā', 'ma']]],
    },
    A: {
      lat: [[['dhat', 'te'], ['dadh', 'āte'], ['dadh', 'ate']], [['dhat', 'se'], ['dadh', 'āthe'], ['dhad', 'dhve']], [['dadh', 'e'], ['dadh', 'vahe'], ['dadh', 'mahe']]],
      lan: [[['adhat', 'ta'], ['adadh', 'ātām'], ['adadh', 'ata']], [['adhat', 'thāḥ'], ['adadh', 'āthām'], ['adhad', 'dhvam']], [['adadh', 'i'], ['adadh', 'vahi'], ['adadh', 'mahi']]],
      lot: [[['dhat', 'tām'], ['dadh', 'ātām'], ['dadh', 'atām']], [['dhat', 'sva'], ['dadh', 'āthām'], ['dhad', 'dhvam']], [['dadh', 'ai'], ['dadh', 'āvahai'], ['dadh', 'āmahai']]],
      vidhilin: [[['dadhī', 'ta'], ['dadhī', 'yātām'], ['dadhī', 'ran']], [['dadhī', 'thāḥ'], ['dadhī', 'yāthām'], ['dadhī', 'dhvam']], [['dadhī', 'ya'], ['dadhī', 'vahi'], ['dadhī', 'mahi']]],
    },
  },
  da: {
    label: '√dā (III · juhotyādi · dávat)',
    defaultVoice: 'U',
    P: {
      lat: [[['dadā', 'ti'], ['dat', 'taḥ'], ['dad', 'ati']], [['dadā', 'si'], ['dat', 'thaḥ'], ['dat', 'tha']], [['dadā', 'mi'], ['dad', 'vaḥ'], ['dad', 'maḥ']]],
      lan: [[['adadā', 't'], ['adat', 'tām'], ['adad', 'uḥ']], [['adadā', 'ḥ'], ['adat', 'tam'], ['adat', 'ta']], [['adadā', 'm'], ['adad', 'va'], ['adad', 'ma']]],
      lot: [[['dadā', 'tu'], ['dat', 'tām'], ['dad', 'atu']], [['de', 'hi'], ['dat', 'tam'], ['dat', 'ta']], [['dad', 'āni'], ['dad', 'āva'], ['dad', 'āma']]],
      vidhilin: [[['dadyā', 't'], ['dadyā', 'tām'], ['dadyu', 'ḥ']], [['dadyā', 'ḥ'], ['dadyā', 'tam'], ['dadyā', 'ta']], [['dadyā', 'm'], ['dadyā', 'va'], ['dadyā', 'ma']]],
    },
    A: {
      lat: [[['dat', 'te'], ['dad', 'āte'], ['dad', 'ate']], [['dat', 'se'], ['dad', 'āthe'], ['dad', 'dhve']], [['dad', 'e'], ['dad', 'vahe'], ['dad', 'mahe']]],
      lan: [[['adat', 'ta'], ['adad', 'ātām'], ['adad', 'ata']], [['adat', 'thāḥ'], ['adad', 'āthām'], ['adad', 'dhvam']], [['adad', 'i'], ['adad', 'vahi'], ['adad', 'mahi']]],
      lot: [[['dat', 'tām'], ['dad', 'ātām'], ['dad', 'atām']], [['dat', 'sva'], ['dad', 'āthām'], ['dad', 'dhvam']], [['dad', 'ai'], ['dad', 'āvahai'], ['dad', 'āmahai']]],
      vidhilin: [[['dadī', 'ta'], ['dadī', 'yātām'], ['dadī', 'ran']], [['dadī', 'thāḥ'], ['dadī', 'yāthām'], ['dadī', 'dhvam']], [['dadī', 'ya'], ['dadī', 'vahi'], ['dadī', 'mahi']]],
    },
  },
  sru: {
    label: '√śru (V · svādi · slyšet, naslouchat)',
    defaultVoice: 'P',
    P: {
      lat: [[['śṛṇo', 'ti'], ['śṛṇu', 'taḥ'], ['śṛṇv', 'anti']], [['śṛṇo', 'ṣi'], ['śṛṇu', 'thaḥ'], ['śṛṇu', 'tha']], [['śṛṇo', 'mi'], ['śṛṇu', 'vaḥ'], ['śṛṇu', 'maḥ']]],
      lan: [[['aśṛṇo', 't'], ['aśṛṇu', 'tām'], ['aśṛṇv', 'an']], [['aśṛṇo', 'ḥ'], ['aśṛṇu', 'tam'], ['aśṛṇu', 'ta']], [['aśṛṇav', 'am'], ['aśṛṇu', 'va'], ['aśṛṇu', 'ma']]],
      lot: [[['śṛṇo', 'tu'], ['śṛṇu', 'tām'], ['śṛṇv', 'antu']], [['śṛṇu', ''], ['śṛṇu', 'tam'], ['śṛṇu', 'ta']], [['śṛṇav', 'āni'], ['śṛṇav', 'āva'], ['śṛṇav', 'āma']]],
      vidhilin: [[['śṛṇuyā', 't'], ['śṛṇuyā', 'tām'], ['śṛṇuyu', 'ḥ']], [['śṛṇuyā', 'ḥ'], ['śṛṇuyā', 'tam'], ['śṛṇuyā', 'ta']], [['śṛṇuyā', 'm'], ['śṛṇuyā', 'va'], ['śṛṇuyā', 'ma']]],
    },
  },
  ap: {
    label: '√āp (V · svādi · dosáhnout, proniknout)',
    defaultVoice: 'P',
    P: {
      lat: [[['āpno', 'ti'], ['āpnu', 'taḥ'], ['āpnuv', 'anti']], [['āpno', 'ṣi'], ['āpnu', 'thaḥ'], ['āpnu', 'tha']], [['āpno', 'mi'], ['āpnu', 'vaḥ'], ['āpnu', 'maḥ']]],
      lan: [[['āpno', 't'], ['āpnu', 'tām'], ['āpnuv', 'an']], [['āpno', 'ḥ'], ['āpnu', 'tam'], ['āpnu', 'ta']], [['āpnav', 'am'], ['āpnu', 'va'], ['āpnu', 'ma']]],
      lot: [[['āpno', 'tu'], ['āpnu', 'tām'], ['āpnuv', 'antu']], [['āpnu', 'hi'], ['āpnu', 'tam'], ['āpnu', 'ta']], [['āpnav', 'āni'], ['āpnav', 'āva'], ['āpnav', 'āma']]],
      vidhilin: [[['āpnuyā', 't'], ['āpnuyā', 'tām'], ['āpnuyu', 'ḥ']], [['āpnuyā', 'ḥ'], ['āpnuyā', 'tam'], ['āpnuyā', 'ta']], [['āpnuyā', 'm'], ['āpnuyā', 'va'], ['āpnuyā', 'ma']]],
    },
  },
  yuj: {
    label: '√yuj (VII · rudhādi · spojit, zapřáhnout)',
    defaultVoice: 'U',
    P: {
      lat: [[['yunak', 'ti'], ['yuṅk', 'taḥ'], ['yuñj', 'anti']], [['yunak', 'ṣi'], ['yuṅk', 'thaḥ'], ['yuṅk', 'tha']], [['yunaj', 'mi'], ['yuñj', 'vaḥ'], ['yuñj', 'maḥ']]],
      lan: [[['ayunak', ''], ['ayuṅk', 'tām'], ['ayuñj', 'an']], [['ayunak', ''], ['ayuṅk', 'tam'], ['ayuṅk', 'ta']], [['ayunaj', 'am'], ['ayuñj', 'va'], ['ayuñj', 'ma']]],
      lot: [[['yunak', 'tu'], ['yuṅk', 'tām'], ['yuñj', 'antu']], [['yuṅg', 'dhi'], ['yuṅk', 'tam'], ['yuṅk', 'ta']], [['yunaj', 'āni'], ['yunaj', 'āva'], ['yunaj', 'āma']]],
      vidhilin: [[['yuñjyā', 't'], ['yuñjyā', 'tām'], ['yuñjyu', 'ḥ']], [['yuñjyā', 'ḥ'], ['yuñjyā', 'tam'], ['yuñjyā', 'ta']], [['yuñjyā', 'm'], ['yuñjyā', 'va'], ['yuñjyā', 'ma']]],
    },
    A: {
      lat: [[['yuṅk', 'te'], ['yuñj', 'āte'], ['yuñj', 'ate']], [['yuṅk', 'ṣe'], ['yuñj', 'āthe'], ['yuṅg', 'dhve']], [['yuñj', 'e'], ['yuñj', 'vahe'], ['yuñj', 'mahe']]],
      lan: [[['ayuṅk', 'ta'], ['ayuñj', 'ātām'], ['ayuñj', 'ata']], [['ayuṅk', 'thāḥ'], ['ayuñj', 'āthām'], ['ayuṅg', 'dhvam']], [['ayuñj', 'i'], ['ayuñj', 'vahi'], ['ayuñj', 'mahi']]],
      lot: [[['yuṅk', 'tām'], ['yuñj', 'ātām'], ['yuñj', 'atām']], [['yuṅk', 'ṣva'], ['yuñj', 'āthām'], ['yuṅg', 'dhvam']], [['yunaj', 'ai'], ['yunaj', 'āvahai'], ['yunaj', 'āmahai']]],
      vidhilin: [[['yuñjī', 'ta'], ['yuñjī', 'yātām'], ['yuñjī', 'ran']], [['yuñjī', 'thāḥ'], ['yuñjī', 'yāthām'], ['yuñjī', 'dhvam']], [['yuñjī', 'ya'], ['yuñjī', 'vahi'], ['yuñjī', 'mahi']]],
    },
  },
  kr: {
    label: '√kṛ (VIII · tanādi · činit, tvořit)',
    defaultVoice: 'U',
    P: {
      lat: [[['karo', 'ti'], ['kuru', 'taḥ'], ['kurv', 'anti']], [['karo', 'ṣi'], ['kuru', 'thaḥ'], ['kuru', 'tha']], [['karo', 'mi'], ['kur', 'vaḥ'], ['kur', 'maḥ']]],
      lan: [[['akaro', 't'], ['akuru', 'tām'], ['akurv', 'an']], [['akaro', 'ḥ'], ['akuru', 'tam'], ['akuru', 'ta']], [['akarav', 'am'], ['akur', 'va'], ['akur', 'ma']]],
      lot: [[['karo', 'tu'], ['kuru', 'tām'], ['kurv', 'antu']], [['kuru', ''], ['kuru', 'tam'], ['kuru', 'ta']], [['karav', 'āni'], ['karav', 'āva'], ['karav', 'āma']]],
      vidhilin: [[['kuryā', 't'], ['kuryā', 'tām'], ['kuryu', 'ḥ']], [['kuryā', 'ḥ'], ['kuryā', 'tam'], ['kuryā', 'ta']], [['kuryā', 'm'], ['kuryā', 'va'], ['kuryā', 'ma']]],
    },
    A: {
      lat: [[['kuru', 'te'], ['kurv', 'āte'], ['kurv', 'ate']], [['kuru', 'ṣe'], ['kurv', 'āthe'], ['kuru', 'dhve']], [['kurv', 'e'], ['kur', 'vahe'], ['kur', 'mahe']]],
      lan: [[['akuru', 'ta'], ['akurv', 'ātām'], ['akurv', 'ata']], [['akuru', 'thāḥ'], ['akurv', 'āthām'], ['akuru', 'dhvam']], [['akurv', 'i'], ['akur', 'vahi'], ['akur', 'mahi']]],
      lot: [[['kuru', 'tām'], ['kurv', 'ātām'], ['kurv', 'atām']], [['kuru', 'ṣva'], ['kurv', 'āthām'], ['kuru', 'dhvam']], [['karav', 'ai'], ['karav', 'āvahai'], ['karav', 'āmahai']]],
      vidhilin: [[['kurvī', 'ta'], ['kurvī', 'yātām'], ['kurvī', 'ran']], [['kurvī', 'thāḥ'], ['kurvī', 'yāthām'], ['kurvī', 'dhvam']], [['kurvī', 'ya'], ['kurvī', 'vahi'], ['kurvī', 'mahi']]],
    },
  },
  jna: {
    label: '√jñā (IX · kryādi · poznat, vědět)',
    defaultVoice: 'U',
    P: {
      lat: [[['jānā', 'ti'], ['jānī', 'taḥ'], ['jān', 'anti']], [['jānā', 'si'], ['jānī', 'thaḥ'], ['jānī', 'tha']], [['jānā', 'mi'], ['jānī', 'vaḥ'], ['jānī', 'maḥ']]],
      lan: [[['ajānā', 't'], ['ajānī', 'tām'], ['ajān', 'an']], [['ajānā', 'ḥ'], ['ajānī', 'tam'], ['ajānī', 'ta']], [['ajānā', 'm'], ['ajānī', 'va'], ['ajānī', 'ma']]],
      lot: [[['jānā', 'tu'], ['jānī', 'tām'], ['jān', 'antu']], [['jānī', 'hi'], ['jānī', 'tam'], ['jānī', 'ta']], [['jān', 'āni'], ['jān', 'āva'], ['jān', 'āma']]],
      vidhilin: [[['jānīyā', 't'], ['jānīyā', 'tām'], ['jānīyu', 'ḥ']], [['jānīyā', 'ḥ'], ['jānīyā', 'tam'], ['jānīyā', 'ta']], [['jānīyā', 'm'], ['jānīyā', 'va'], ['jānīyā', 'ma']]],
    },
    A: {
      lat: [[['jānī', 'te'], ['jān', 'āte'], ['jān', 'ate']], [['jānī', 'ṣe'], ['jān', 'āthe'], ['jānī', 'dhve']], [['jān', 'e'], ['jānī', 'vahe'], ['jānī', 'mahe']]],
      lan: [[['ajānī', 'ta'], ['ajān', 'ātām'], ['ajān', 'ata']], [['ajānī', 'thāḥ'], ['ajān', 'āthām'], ['ajānī', 'dhvam']], [['ajān', 'i'], ['ajānī', 'vahi'], ['ajānī', 'mahi']]],
      lot: [[['jānī', 'tām'], ['jān', 'ātām'], ['jān', 'atām']], [['jānī', 'ṣva'], ['jān', 'āthām'], ['jānī', 'dhvam']], [['jān', 'ai'], ['jān', 'āvahai'], ['jān', 'āmahai']]],
      vidhilin: [[['jānī', 'ta'], ['jānī', 'yātām'], ['jānī', 'ran']], [['jānī', 'thāḥ'], ['jānī', 'yāthām'], ['jānī', 'dhvam']], [['jānī', 'ya'], ['jānī', 'vahi'], ['jānī', 'mahi']]],
    },
  },
  grah: {
    label: '√grah (IX · kryādi · uchopit, pojmout)',
    defaultVoice: 'U',
    P: {
      lat: [[['gṛhṇā', 'ti'], ['gṛhṇī', 'taḥ'], ['gṛhṇ', 'anti']], [['gṛhṇā', 'si'], ['gṛhṇī', 'thaḥ'], ['gṛhṇī', 'tha']], [['gṛhṇā', 'mi'], ['gṛhṇī', 'vaḥ'], ['gṛhṇī', 'maḥ']]],
      lan: [[['agṛhṇā', 't'], ['agṛhṇī', 'tām'], ['agṛhṇ', 'an']], [['agṛhṇā', 'ḥ'], ['agṛhṇī', 'tam'], ['agṛhṇī', 'ta']], [['agṛhṇā', 'm'], ['agṛhṇī', 'va'], ['agṛhṇī', 'ma']]],
      lot: [[['gṛhṇā', 'tu'], ['gṛhṇī', 'tām'], ['gṛhṇ', 'antu']], [['gṛhā', 'ṇa'], ['gṛhṇī', 'tam'], ['gṛhṇī', 'ta']], [['gṛhṇ', 'āni'], ['gṛhṇ', 'āva'], ['gṛhṇ', 'āma']]],
      vidhilin: [[['gṛhṇīyā', 't'], ['gṛhṇīyā', 'tām'], ['gṛhṇīyu', 'ḥ']], [['gṛhṇīyā', 'ḥ'], ['gṛhṇīyā', 'tam'], ['gṛhṇīyā', 'ta']], [['gṛhṇīyā', 'm'], ['gṛhṇīyā', 'va'], ['gṛhṇīyā', 'ma']]],
    },
    A: {
      lat: [[['gṛhṇī', 'te'], ['gṛhṇ', 'āte'], ['gṛhṇ', 'ate']], [['gṛhṇī', 'ṣe'], ['gṛhṇ', 'āthe'], ['gṛhṇī', 'dhve']], [['gṛhṇ', 'e'], ['gṛhṇī', 'vahe'], ['gṛhṇī', 'mahe']]],
      lan: [[['agṛhṇī', 'ta'], ['agṛhṇ', 'ātām'], ['agṛhṇ', 'ata']], [['agṛhṇī', 'thāḥ'], ['agṛhṇ', 'āthām'], ['agṛhṇī', 'dhvam']], [['agṛhṇ', 'i'], ['agṛhṇī', 'vahi'], ['agṛhṇī', 'mahi']]],
      lot: [[['gṛhṇī', 'tām'], ['gṛhṇ', 'ātām'], ['gṛhṇ', 'atām']], [['gṛhṇī', 'ṣva'], ['gṛhṇ', 'āthām'], ['gṛhṇī', 'dhvam']], [['gṛhṇ', 'ai'], ['gṛhṇ', 'āvahai'], ['gṛhṇ', 'āmahai']]],
      vidhilin: [[['gṛhṇī', 'ta'], ['gṛhṇī', 'yātām'], ['gṛhṇī', 'ran']], [['gṛhṇī', 'thāḥ'], ['gṛhṇī', 'yāthām'], ['gṛhṇī', 'dhvam']], [['gṛhṇī', 'ya'], ['gṛhṇī', 'vahi'], ['gṛhṇī', 'mahi']]],
    },
  },
  han: {
    label: '√han (II · adādi · bít, ničit)',
    defaultVoice: 'P',
    P: {
      lat: [[['han', 'ti'], ['ha', 'taḥ'], ['ghn', 'anti']], [['haṃ', 'si'], ['ha', 'thaḥ'], ['ha', 'tha']], [['han', 'mi'], ['han', 'vaḥ'], ['han', 'maḥ']]],
      lan: [[['ahan', ''], ['aha', 'tām'], ['aghn', 'an']], [['ahan', ''], ['aha', 'tam'], ['aha', 'ta']], [['ahan', 'am'], ['ahan', 'va'], ['ahan', 'ma']]],
      lot: [[['han', 'tu'], ['ha', 'tām'], ['ghn', 'antu']], [['ja', 'hi'], ['ha', 'tam'], ['ha', 'ta']], [['han', 'āni'], ['han', 'āva'], ['han', 'āma']]],
      vidhilin: [[['hanyā', 't'], ['hanyā', 'tām'], ['hanyu', 'ḥ']], [['hanyā', 'ḥ'], ['hanyā', 'tam'], ['hanyā', 'ta']], [['hanyā', 'm'], ['hanyā', 'va'], ['hanyā', 'ma']]],
    },
  },
  si: {
    label: '√śī (II · adādi · ležet, spočívat)',
    defaultVoice: 'A',
    A: {
      lat: [[['śe', 'te'], ['śay', 'āte'], ['śe', 'rate']], [['śe', 'ṣe'], ['śay', 'āthe'], ['śe', 'dhve']], [['śay', 'e'], ['śe', 'vahe'], ['śe', 'mahe']]],
      lan: [[['aśe', 'ta'], ['aśay', 'ātām'], ['aśe', 'rata']], [['aśe', 'thāḥ'], ['aśay', 'āthām'], ['aśe', 'dhvam']], [['aśay', 'i'], ['aśe', 'vahi'], ['aśe', 'mahi']]],
      lot: [[['śe', 'tām'], ['śay', 'ātām'], ['śe', 'ratām']], [['śe', 'ṣva'], ['śay', 'āthām'], ['śe', 'dhvam']], [['śay', 'ai'], ['śay', 'āvahai'], ['śay', 'āmahai']]],
      vidhilin: [[['śayī', 'ta'], ['śayī', 'yātām'], ['śayī', 'ran']], [['śayī', 'thāḥ'], ['śayī', 'yāthām'], ['śayī', 'dhvam']], [['śayī', 'ya'], ['śayī', 'vahi'], ['śayī', 'mahi']]],
    },
  },
  sak: {
    label: '√śak (V · svādi · moci, být schopen)',
    defaultVoice: 'P',
    P: {
      lat: [[['śakno', 'ti'], ['śaknu', 'taḥ'], ['śaknuv', 'anti']], [['śakno', 'ṣi'], ['śaknu', 'thaḥ'], ['śaknu', 'tha']], [['śakno', 'mi'], ['śaknu', 'vaḥ'], ['śaknu', 'maḥ']]],
      lan: [[['aśakno', 't'], ['aśaknu', 'tām'], ['aśaknuv', 'an']], [['aśakno', 'ḥ'], ['aśaknu', 'tam'], ['aśaknu', 'ta']], [['aśaknav', 'am'], ['aśaknu', 'va'], ['aśaknu', 'ma']]],
      lot: [[['śakno', 'tu'], ['śaknu', 'tām'], ['śaknuv', 'antu']], [['śaknu', 'hi'], ['śaknu', 'tam'], ['śaknu', 'ta']], [['śaknav', 'āni'], ['śaknav', 'āva'], ['śaknav', 'āma']]],
      vidhilin: [[['śaknuyā', 't'], ['śaknuyā', 'tām'], ['śaknuyu', 'ḥ']], [['śaknuyā', 'ḥ'], ['śaknuyā', 'tam'], ['śaknuyā', 'ta']], [['śaknuyā', 'm'], ['śaknuyā', 'va'], ['śaknuyā', 'ma']]],
    },
  },
  vr: {
    label: '√vṛ (V · svādi · zahalovat, volit)',
    defaultVoice: 'U',
    P: {
      lat: [[['vṛṇo', 'ti'], ['vṛṇu', 'taḥ'], ['vṛṇv', 'anti']], [['vṛṇo', 'ṣi'], ['vṛṇu', 'thaḥ'], ['vṛṇu', 'tha']], [['vṛṇo', 'mi'], ['vṛṇu', 'vaḥ'], ['vṛṇu', 'maḥ']]],
      lan: [[['avṛṇo', 't'], ['avṛṇu', 'tām'], ['avṛṇv', 'an']], [['avṛṇo', 'ḥ'], ['avṛṇu', 'tam'], ['avṛṇu', 'ta']], [['avṛṇav', 'am'], ['avṛṇu', 'va'], ['avṛṇu', 'ma']]],
      lot: [[['vṛṇo', 'tu'], ['vṛṇu', 'tām'], ['vṛṇv', 'antu']], [['vṛṇu', ''], ['vṛṇu', 'tam'], ['vṛṇu', 'ta']], [['vṛṇav', 'āni'], ['vṛṇav', 'āva'], ['vṛṇav', 'āma']]],
      vidhilin: [[['vṛṇuyā', 't'], ['vṛṇuyā', 'tām'], ['vṛṇuyu', 'ḥ']], [['vṛṇuyā', 'ḥ'], ['vṛṇuyā', 'tam'], ['vṛṇuyā', 'ta']], [['vṛṇuyā', 'm'], ['vṛṇuyā', 'va'], ['vṛṇuyā', 'ma']]],
    },
    A: {
      lat: [[['vṛṇu', 'te'], ['vṛṇv', 'āte'], ['vṛṇv', 'ate']], [['vṛṇu', 'ṣe'], ['vṛṇv', 'āthe'], ['vṛṇu', 'dhve']], [['vṛṇv', 'e'], ['vṛṇu', 'vahe'], ['vṛṇu', 'mahe']]],
      lan: [[['avṛṇu', 'ta'], ['avṛṇv', 'ātām'], ['avṛṇv', 'ata']], [['avṛṇu', 'thāḥ'], ['avṛṇv', 'āthām'], ['avṛṇu', 'dhvam']], [['avṛṇv', 'i'], ['avṛṇu', 'vahi'], ['avṛṇu', 'mahi']]],
      lot: [[['vṛṇu', 'tām'], ['vṛṇv', 'ātām'], ['vṛṇv', 'atām']], [['vṛṇu', 'ṣva'], ['vṛṇv', 'āthām'], ['vṛṇu', 'dhvam']], [['vṛṇav', 'ai'], ['vṛṇav', 'āvahai'], ['vṛṇav', 'āmahai']]],
      vidhilin: [[['vṛṇvī', 'ta'], ['vṛṇvī', 'yātām'], ['vṛṇvī', 'ran']], [['vṛṇvī', 'thāḥ'], ['vṛṇvī', 'yāthām'], ['vṛṇvī', 'dhvam']], [['vṛṇvī', 'ya'], ['vṛṇvī', 'vahi'], ['vṛṇvī', 'mahi']]],
    },
  },
  tan: {
    label: '√tan (VIII · tanādi · rozpínat, tvořit)',
    defaultVoice: 'U',
    P: {
      lat: [[['tano', 'ti'], ['tanu', 'taḥ'], ['tanv', 'anti']], [['tano', 'ṣi'], ['tanu', 'thaḥ'], ['tanu', 'tha']], [['tano', 'mi'], ['tanu', 'vaḥ'], ['tanu', 'maḥ']]],
      lan: [[['atano', 't'], ['atanu', 'tām'], ['atanv', 'an']], [['atano', 'ḥ'], ['atanu', 'tam'], ['atanu', 'ta']], [['atanav', 'am'], ['atanu', 'va'], ['atanu', 'ma']]],
      lot: [[['tano', 'tu'], ['tanu', 'tām'], ['tanv', 'antu']], [['tanu', ''], ['tanu', 'tam'], ['tanu', 'ta']], [['tanav', 'āni'], ['tanav', 'āva'], ['tanav', 'āma']]],
      vidhilin: [[['tanuyā', 't'], ['tanuyā', 'tām'], ['tanuyu', 'ḥ']], [['tanuyā', 'ḥ'], ['tanuyā', 'tam'], ['tanuyā', 'ta']], [['tanuyā', 'm'], ['tanuyā', 'va'], ['tanuyā', 'ma']]],
    },
    A: {
      lat: [[['tanu', 'te'], ['tanv', 'āte'], ['tanv', 'ate']], [['tanu', 'ṣe'], ['tanv', 'āthe'], ['tanu', 'dhve']], [['tanv', 'e'], ['tanu', 'vahe'], ['tanu', 'mahe']]],
      lan: [[['atanu', 'ta'], ['atanv', 'ātām'], ['atanv', 'ata']], [['atanu', 'thāḥ'], ['atanv', 'āthām'], ['atanu', 'dhvam']], [['atanv', 'i'], ['atanu', 'vahi'], ['atanu', 'mahi']]],
      lot: [[['tanu', 'tām'], ['tanv', 'ātām'], ['tanv', 'atām']], [['tanu', 'ṣva'], ['tanv', 'āthām'], ['tanu', 'dhvam']], [['tanav', 'ai'], ['tanav', 'āvahai'], ['tanav', 'āmahai']]],
      vidhilin: [[['tanvī', 'ta'], ['tanvī', 'yātām'], ['tanvī', 'ran']], [['tanvī', 'thāḥ'], ['tanvī', 'yāthām'], ['tanvī', 'dhvam']], [['tanvī', 'ya'], ['tanvī', 'vahi'], ['tanvī', 'mahi']]],
    },
  },
  bandh: {
    label: '√bandh (IX · kryādi · poutat, vázat)',
    defaultVoice: 'P',
    P: {
      lat: [[['badhnā', 'ti'], ['badhnī', 'taḥ'], ['badhn', 'anti']], [['badhnā', 'si'], ['badhnī', 'thaḥ'], ['badhnī', 'tha']], [['badhnā', 'mi'], ['badhnī', 'vaḥ'], ['badhnī', 'maḥ']]],
      lan: [[['abadhnā', 't'], ['abadhnī', 'tām'], ['abadhn', 'an']], [['abadhnā', 'ḥ'], ['abadhnī', 'tam'], ['abadhnī', 'ta']], [['abadhnā', 'm'], ['abadhnī', 'va'], ['abadhnī', 'ma']]],
      lot: [[['badhnā', 'tu'], ['badhnī', 'tām'], ['badhn', 'antu']], [['badhā', 'na'], ['badhnī', 'tam'], ['badhnī', 'ta']], [['badhn', 'āni'], ['badhn', 'āva'], ['badhn', 'āma']]],
      vidhilin: [[['badhnīyā', 't'], ['badhnīyā', 'tām'], ['badhnīyu', 'ḥ']], [['badhnīyā', 'ḥ'], ['badhnīyā', 'tam'], ['badhnīyā', 'ta']], [['badhnīyā', 'm'], ['badhnīyā', 'va'], ['badhnīyā', 'ma']]],
    },
  },
  bhid: {
    label: '√bhid (VII · rudhādi · štěpit, rozlišovat)',
    defaultVoice: 'U',
    P: {
      lat: [[['bhinat', 'ti'], ['bhint', 'taḥ'], ['bhind', 'anti']], [['bhinat', 'si'], ['bhint', 'thaḥ'], ['bhint', 'tha']], [['bhinad', 'mi'], ['bhind', 'vaḥ'], ['bhind', 'maḥ']]],
      lan: [[['abhinat', ''], ['abhint', 'tām'], ['abhind', 'an']], [['abhinaḥ', ''], ['abhint', 'tam'], ['abhint', 'ta']], [['abhinad', 'am'], ['abhind', 'va'], ['abhind', 'ma']]],
      lot: [[['bhinat', 'tu'], ['bhint', 'tām'], ['bhind', 'antu']], [['bhind', 'dhi'], ['bhint', 'tam'], ['bhint', 'ta']], [['bhinad', 'āni'], ['bhinad', 'āva'], ['bhinad', 'āma']]],
      vidhilin: [[['bhindyā', 't'], ['bhindyā', 'tām'], ['bhindyu', 'ḥ']], [['bhindyā', 'ḥ'], ['bhindyā', 'tam'], ['bhindyā', 'ta']], [['bhindyā', 'm'], ['bhindyā', 'va'], ['bhindyā', 'ma']]],
    },
    A: {
      lat: [[['bhint', 'te'], ['bhind', 'āte'], ['bhind', 'ate']], [['bhint', 'se'], ['bhind', 'āthe'], ['bhind', 'dhve']], [['bhind', 'e'], ['bhind', 'vahe'], ['bhind', 'mahe']]],
      lan: [[['abhint', 'ta'], ['abhind', 'ātām'], ['abhind', 'ata']], [['abhint', 'thāḥ'], ['abhind', 'āthām'], ['abhind', 'dhvam']], [['abhind', 'i'], ['abhind', 'vahi'], ['abhind', 'mahi']]],
      lot: [[['bhint', 'tām'], ['bhind', 'ātām'], ['bhind', 'atām']], [['bhint', 'sva'], ['bhind', 'āthām'], ['bhind', 'dhvam']], [['bhinad', 'ai'], ['bhinad', 'āvahai'], ['bhinad', 'āmahai']]],
      vidhilin: [[['bhindī', 'ta'], ['bhindī', 'yātām'], ['bhindī', 'ran']], [['bhindī', 'thāḥ'], ['bhindī', 'yāthām'], ['bhindī', 'dhvam']], [['bhindī', 'ya'], ['bhindī', 'vahi'], ['bhindī', 'mahi']]],
    },
  },
  bhuj: {
    label: '√bhuj (VII · rudhādi · prožívat, jíst)',
    defaultVoice: 'U',
    P: {
      lat: [[['bhunak', 'ti'], ['bhuṅk', 'taḥ'], ['bhuñj', 'anti']], [['bhunak', 'ṣi'], ['bhuṅk', 'thaḥ'], ['bhuṅk', 'tha']], [['bhunaj', 'mi'], ['bhuñj', 'vaḥ'], ['bhuñj', 'maḥ']]],
      lan: [[['abhunak', ''], ['abhuṅk', 'tām'], ['abhuñj', 'an']], [['abhunak', ''], ['abhuṅk', 'tam'], ['abhuṅk', 'ta']], [['abhunaj', 'am'], ['abhuñj', 'va'], ['abhuñj', 'ma']]],
      lot: [[['bhunak', 'tu'], ['bhuṅk', 'tām'], ['bhuñj', 'antu']], [['bhuṅg', 'dhi'], ['bhuṅk', 'tam'], ['bhuṅk', 'ta']], [['bhunaj', 'āni'], ['bhunaj', 'āva'], ['bhunaj', 'āma']]],
      vidhilin: [[['bhuñjyā', 't'], ['bhuñjyā', 'tām'], ['bhuñjyu', 'ḥ']], [['bhuñjyā', 'ḥ'], ['bhuñjyā', 'tam'], ['bhuñjyā', 'ta']], [['bhuñjyā', 'm'], ['bhuñjyā', 'va'], ['bhuñjyā', 'ma']]],
    },
    A: {
      lat: [[['bhuṅk', 'te'], ['bhuñj', 'āte'], ['bhuñj', 'ate']], [['bhuṅk', 'ṣe'], ['bhuñj', 'āthe'], ['bhuṅg', 'dhve']], [['bhuñj', 'e'], ['bhuñj', 'vahe'], ['bhuñj', 'mahe']]],
      lan: [[['abhuṅk', 'ta'], ['abhuñj', 'ātām'], ['abhuñj', 'ata']], [['abhuṅk', 'thāḥ'], ['abhuñj', 'āthām'], ['abhuṅg', 'dhvam']], [['abhuñj', 'i'], ['abhuñj', 'vahi'], ['abhuñj', 'mahi']]],
      lot: [[['bhuṅk', 'tām'], ['bhuñj', 'ātām'], ['bhuñj', 'atām']], [['bhuṅk', 'ṣva'], ['bhuñj', 'āthām'], ['bhuṅg', 'dhvam']], [['bhunaj', 'ai'], ['bhunaj', 'āvahai'], ['bhunaj', 'āmahai']]],
      vidhilin: [[['bhuñjī', 'ta'], ['bhuñjī', 'yātām'], ['bhuñjī', 'ran']], [['bhuñjī', 'thāḥ'], ['bhuñjī', 'yāthām'], ['bhuñjī', 'dhvam']], [['bhuñjī', 'ya'], ['bhuñjī', 'vahi'], ['bhuñjī', 'mahi']]],
    },
  },
  rudh: {
    label: '√rudh (VII · rudhādi · zadržovat, ztišovat)',
    defaultVoice: 'U',
    P: {
      lat: [[['ruṇad', 'dhi'], ['rund', 'dhaḥ'], ['rundh', 'anti']], [['ruṇat', 'si'], ['rund', 'dhaḥ'], ['rund', 'dha']], [['ruṇadh', 'mi'], ['rundh', 'vaḥ'], ['rundh', 'maḥ']]],
      lan: [[['aruṇat', ''], ['arund', 'dhām'], ['arundh', 'an']], [['aruṇaḥ', ''], ['arund', 'dham'], ['arund', 'dha']], [['aruṇadh', 'am'], ['arundh', 'va'], ['arundh', 'ma']]],
      lot: [[['ruṇad', 'dhu'], ['rund', 'dhām'], ['rundh', 'antu']], [['rund', 'dhi'], ['rund', 'dham'], ['rund', 'dha']], [['ruṇadh', 'āni'], ['ruṇadh', 'āva'], ['ruṇadh', 'āma']]],
      vidhilin: [[['rundhyā', 't'], ['rundhyā', 'tām'], ['rundhyu', 'ḥ']], [['rundhyā', 'ḥ'], ['rundhyā', 'tam'], ['rundhyā', 'ta']], [['rundhyā', 'm'], ['rundhyā', 'va'], ['rundhyā', 'ma']]],
    },
    A: {
      lat: [[['rund', 'dhe'], ['rundh', 'āte'], ['rundh', 'ate']], [['runt', 'se'], ['rundh', 'āthe'], ['rund', 'dhve']], [['rundh', 'e'], ['rundh', 'vahe'], ['rundh', 'mahe']]],
      lan: [[['arund', 'dha'], ['arundh', 'ātām'], ['arundh', 'ata']], [['arund', 'dhāḥ'], ['arundh', 'āthām'], ['arund', 'dhvam']], [['arundh', 'i'], ['arundh', 'vahi'], ['arundh', 'mahi']]],
      lot: [[['rund', 'dhām'], ['rundh', 'ātām'], ['rundh', 'atām']], [['runt', 'sva'], ['rundh', 'āthām'], ['rund', 'dhvam']], [['ruṇadh', 'ai'], ['ruṇadh', 'āvahai'], ['ruṇadh', 'āmahai']]],
      vidhilin: [[['rundhī', 'ta'], ['rundhī', 'yātām'], ['rundhī', 'ran']], [['rundhī', 'thāḥ'], ['rundhī', 'yāthām'], ['rundhī', 'dhvam']], [['rundhī', 'ya'], ['rundhī', 'vahi'], ['rundhī', 'mahi']]],
    },
  },
  ha: {
    label: '√hā (III · juhotyādi · opouštět, zanechávat)',
    defaultVoice: 'P',
    P: {
      lat: [[['jahā', 'ti'], ['jahī', 'taḥ'], ['jah', 'ati']], [['jahā', 'si'], ['jahī', 'thaḥ'], ['jahī', 'tha']], [['jahā', 'mi'], ['jahī', 'vaḥ'], ['jahī', 'maḥ']]],
      lan: [[['ajahā', 't'], ['ajahī', 'tām'], ['ajah', 'uḥ']], [['ajahā', 'ḥ'], ['ajahī', 'tam'], ['ajahī', 'ta']], [['ajahā', 'm'], ['ajahī', 'va'], ['ajahī', 'ma']]],
      lot: [[['jahā', 'tu'], ['jahī', 'tām'], ['jah', 'atu']], [['jahī', 'hi'], ['jahī', 'tam'], ['jahī', 'ta']], [['jah', 'āni'], ['jah', 'āva'], ['jah', 'āma']]],
      vidhilin: [[['jahyā', 't'], ['jahyā', 'tām'], ['jahyu', 'ḥ']], [['jahyā', 'ḥ'], ['jahyā', 'tam'], ['jahyā', 'ta']], [['jahyā', 'm'], ['jahyā', 'va'], ['jahyā', 'ma']]],
    },
  },
  bha: {
    label: '√bhā (II · adādi · zářit, svítit)',
    defaultVoice: 'P',
    P: {
      lat: [[['bhā', 'ti'], ['bhā', 'taḥ'], ['bhā', 'nti']], [['bhā', 'si'], ['bhā', 'thaḥ'], ['bhā', 'tha']], [['bhā', 'mi'], ['bhā', 'vaḥ'], ['bhā', 'maḥ']]],
      lan: [[['abhā', 't'], ['abhā', 'tām'], ['abhā', 'n']], [['abhā', 'ḥ'], ['abhā', 'tam'], ['abhā', 'ta']], [['abhā', 'm'], ['abhā', 'va'], ['abhā', 'ma']]],
      lot: [[['bhā', 'tu'], ['bhā', 'tām'], ['bhā', 'ntu']], [['bhā', 'hi'], ['bhā', 'tam'], ['bhā', 'ta']], [['bhā', 'ni'], ['bhā', 'va'], ['bhā', 'ma']]],
      vidhilin: [[['bhāyā', 't'], ['bhāyā', 'tām'], ['bhāyu', 'ḥ']], [['bhāyā', 'ḥ'], ['bhāyā', 'tam'], ['bhāyā', 'ta']], [['bhāyā', 'm'], ['bhāyā', 'va'], ['bhāyā', 'ma']]],
    },
  },
  ma: {
    label: '√mā (II · adādi · měřit, vymezovat)',
    defaultVoice: 'P',
    P: {
      lat: [[['mā', 'ti'], ['mā', 'taḥ'], ['mā', 'nti']], [['mā', 'si'], ['mā', 'thaḥ'], ['mā', 'tha']], [['mā', 'mi'], ['mā', 'vaḥ'], ['mā', 'maḥ']]],
      lan: [[['amā', 't'], ['amā', 'tām'], ['amā', 'n']], [['amā', 'ḥ'], ['amā', 'tam'], ['amā', 'ta']], [['amā', 'm'], ['amā', 'va'], ['amā', 'ma']]],
      lot: [[['mā', 'tu'], ['mā', 'tām'], ['mā', 'ntu']], [['mā', 'hi'], ['mā', 'tam'], ['mā', 'ta']], [['mā', 'ni'], ['mā', 'va'], ['mā', 'ma']]],
      vidhilin: [[['māyā', 't'], ['māyā', 'tām'], ['māyu', 'ḥ']], [['māyā', 'ḥ'], ['māyā', 'tam'], ['māyā', 'ta']], [['māyā', 'm'], ['māyā', 'va'], ['māyā', 'ma']]],
    },
  },
  vac: {
    label: '√vac (II · adādi · mluvit, říkat)',
    defaultVoice: 'P',
    P: {
      lat: [[['vak', 'ti'], ['vak', 'taḥ'], ['bruv', 'anti']], [['vak', 'ṣi'], ['vak', 'thaḥ'], ['vak', 'tha']], [['vac', 'mi'], ['vac', 'vaḥ'], ['vac', 'maḥ']]],
      lan: [[['avak', ''], ['avak', 'tām'], ['abruv', 'an']], [['avak', ''], ['avak', 'tam'], ['avak', 'ta']], [['avac', 'am'], ['avac', 'va'], ['avac', 'ma']]],
      lot: [[['vak', 'tu'], ['vak', 'tām'], ['bruv', 'antu']], [['vag', 'dhi'], ['vak', 'tam'], ['vak', 'ta']], [['vac', 'āni'], ['vac', 'āva'], ['vac', 'āma']]],
      vidhilin: [[['vacyā', 't'], ['vacyā', 'tām'], ['vacyu', 'ḥ']], [['vacyā', 'ḥ'], ['vacyā', 'tam'], ['vacyā', 'ta']], [['vacyā', 'm'], ['vacyā', 'va'], ['vacyā', 'ma']]],
    },
  },
  sas: {
    label: '√śās (II · adādi · poučovat, vládnout)',
    defaultVoice: 'P',
    P: {
      lat: [[['śās', 'ti'], ['śiṣ', 'ṭaḥ'], ['śās', 'ati']], [['śās', 'si'], ['śiṣ', 'ṭhaḥ'], ['śiṣ', 'ṭha']], [['śās', 'mi'], ['śiṣ', 'vaḥ'], ['śiṣ', 'maḥ']]],
      lan: [[['aśā', 't'], ['aśiṣ', 'ṭām'], ['aśās', 'uḥ']], [['aśā', 'ḥ'], ['aśiṣ', 'ṭam'], ['aśiṣ', 'ṭa']], [['aśās', 'am'], ['aśiṣ', 'va'], ['aśiṣ', 'ma']]],
      lot: [[['śās', 'tu'], ['śiṣ', 'ṭām'], ['śās', 'atu']], [['śā', 'dhi'], ['śiṣ', 'ṭam'], ['śiṣ', 'ṭa']], [['śās', 'āni'], ['śās', 'āva'], ['śās', 'āma']]],
      vidhilin: [[['śiṣyā', 't'], ['śiṣyā', 'tām'], ['śiṣyu', 'ḥ']], [['śiṣyā', 'ḥ'], ['śiṣyā', 'tam'], ['śiṣyā', 'ta']], [['śiṣyā', 'm'], ['śiṣyā', 'va'], ['śiṣyā', 'ma']]],
    },
  },
  bhi: {
    label: '√bhī (III · juhotyādi · bát se)',
    defaultVoice: 'P',
    P: {
      lat: [[['bibhe', 'ti'], ['bibhī', 'taḥ'], ['bibhy', 'ati']], [['bibhe', 'ṣi'], ['bibhī', 'thaḥ'], ['bibhī', 'tha']], [['bibhe', 'mi'], ['bibhī', 'vaḥ'], ['bibhī', 'maḥ']]],
      lan: [[['abibhe', 't'], ['abibhī', 'tām'], ['abibhay', 'uḥ']], [['abibhe', 'ḥ'], ['abibhī', 'tam'], ['abibhī', 'ta']], [['abibhay', 'am'], ['abibhī', 'va'], ['abibhī', 'ma']]],
      lot: [[['bibhe', 'tu'], ['bibhī', 'tām'], ['bibhy', 'atu']], [['bibhī', 'hi'], ['bibhī', 'tam'], ['bibhī', 'ta']], [['bibhay', 'āni'], ['bibhay', 'āva'], ['bibhay', 'āma']]],
      vidhilin: [[['bibhīyā', 't'], ['bibhīyā', 'tām'], ['bibhīyu', 'ḥ']], [['bibhīyā', 'ḥ'], ['bibhīyā', 'tam'], ['bibhīyā', 'ta']], [['bibhīyā', 'm'], ['bibhīyā', 'va'], ['bibhīyā', 'ma']]],
    },
  },
  svap: {
    label: '√svap (II · adādi · spát)',
    defaultVoice: 'P',
    P: {
      lat: [[['svapi', 'ti'], ['svapi', 'taḥ'], ['svap', 'anti']], [['svapi', 'ṣi'], ['svapi', 'thaḥ'], ['svapi', 'tha']], [['svapi', 'mi'], ['svapi', 'vaḥ'], ['svapi', 'maḥ']]],
      lan: [[['asvap', 'īt'], ['asvapi', 'tām'], ['asvap', 'an']], [['asvap', 'īḥ'], ['asvapi', 'tam'], ['asvapi', 'ta']], [['asvap', 'am'], ['asvapi', 'va'], ['asvapi', 'ma']]],
      lot: [[['svapi', 'tu'], ['svapi', 'tām'], ['svap', 'antu']], [['svapi', 'hi'], ['svapi', 'tam'], ['svapi', 'ta']], [['svap', 'āni'], ['svap', 'āva'], ['svap', 'āma']]],
      vidhilin: [[['svapyā', 't'], ['svapyā', 'tām'], ['svapyu', 'ḥ']], [['svapyā', 'ḥ'], ['svapyā', 'tam'], ['svapyā', 'ta']], [['svapyā', 'm'], ['svapyā', 'va'], ['svapyā', 'ma']]],
    },
  },
  'is-rule': {
    label: '√īś (II · adādi · vládnout, být Pánem)',
    defaultVoice: 'A',
    A: {
      lat: [[['īṣ', 'ṭe'], ['īś', 'āte'], ['īś', 'ate']], [['īśi', 'ṣe'], ['īś', 'āthe'], ['īśi', 'dhve']], [['īś', 'e'], ['īś', 'vahe'], ['īś', 'mahe']]],
      lan: [[['aiṣ', 'ṭa'], ['aiś', 'ātām'], ['aiś', 'ata']], [['aiśi', 'ṭhāḥ'], ['aiś', 'āthām'], ['aiśi', 'dhvam']], [['aiś', 'i'], ['aiś', 'vahi'], ['aiś', 'mahi']]],
      lot: [[['īṣ', 'ṭām'], ['īś', 'ātām'], ['īś', 'atām']], [['īśi', 'ṣva'], ['īś', 'āthām'], ['īśi', 'dhvam']], [['īś', 'ai'], ['īś', 'āvahai'], ['īś', 'āmahai']]],
      vidhilin: [[['īśī', 'ta'], ['īśī', 'yātām'], ['īśī', 'ran']], [['īśī', 'thāḥ'], ['īśī', 'yāthām'], ['īśī', 'dhvam']], [['īśī', 'ya'], ['īśī', 'vahi'], ['īśī', 'mahi']]],
    },
  },
  anj: {
    label: '√añj (VII · rudhādi · pomazávat, projevovat)',
    defaultVoice: 'P',
    P: {
      lat: [[['anak', 'ti'], ['aṅk', 'taḥ'], ['añj', 'anti']], [['anak', 'ṣi'], ['aṅk', 'thaḥ'], ['aṅk', 'tha']], [['anaj', 'mi'], ['añj', 'vaḥ'], ['añj', 'maḥ']]],
      lan: [[['ānak', ''], ['āṅk', 'tām'], ['āñj', 'an']], [['ānak', ''], ['āṅk', 'tam'], ['āṅk', 'ta']], [['ānaj', 'am'], ['āñj', 'va'], ['āñj', 'ma']]],
      lot: [[['anak', 'tu'], ['aṅk', 'tām'], ['añj', 'antu']], [['aṅg', 'dhi'], ['aṅk', 'tam'], ['aṅk', 'ta']], [['anaj', 'āni'], ['anaj', 'āva'], ['anaj', 'āma']]],
      vidhilin: [[['añjyā', 't'], ['añjyā', 'tām'], ['añjyu', 'ḥ']], [['añjyā', 'ḥ'], ['añjyā', 'tam'], ['añjyā', 'ta']], [['añjyā', 'm'], ['añjyā', 'va'], ['añjyā', 'ma']]],
    },
  },
  an: {
    label: '√an (II · adādi · dýchat, žít — prāṇa)',
    defaultVoice: 'P',
    P: {
      lat: [[['ani', 'ti'], ['ani', 'taḥ'], ['an', 'anti']], [['ani', 'ṣi'], ['ani', 'thaḥ'], ['ani', 'tha']], [['ani', 'mi'], ['ani', 'vaḥ'], ['ani', 'maḥ']]],
      lan: [[['ān', 'īt'], ['āni', 'tām'], ['ān', 'an']], [['ān', 'īḥ'], ['āni', 'tam'], ['āni', 'ta']], [['ān', 'am'], ['āni', 'va'], ['āni', 'ma']]],
      lot: [[['ani', 'tu'], ['ani', 'tām'], ['an', 'antu']], [['ani', 'hi'], ['ani', 'tam'], ['ani', 'ta']], [['an', 'āni'], ['an', 'āva'], ['an', 'āma']]],
      vidhilin: [[['anyā', 't'], ['anyā', 'tām'], ['anyu', 'ḥ']], [['anyā', 'ḥ'], ['anyā', 'tam'], ['anyā', 'ta']], [['anyā', 'm'], ['anyā', 'va'], ['anyā', 'ma']]],
    },
  },
  'as-attain': {
    label: '√aś (V · svādi · dosáhnout, pronikat)',
    defaultVoice: 'A',
    A: {
      lat: [[['aśnu', 'te'], ['aśnuv', 'āte'], ['aśnuv', 'ate']], [['aśnu', 'ṣe'], ['aśnuv', 'āthe'], ['aśnu', 'dhve']], [['aśnuv', 'e'], ['aśnu', 'vahe'], ['aśnu', 'mahe']]],
      lan: [[['āśnu', 'ta'], ['āśnuv', 'ātām'], ['āśnuv', 'ata']], [['āśnu', 'thāḥ'], ['āśnuv', 'āthām'], ['āśnu', 'dhvam']], [['āśnuv', 'i'], ['āśnu', 'vahi'], ['āśnu', 'mahi']]],
      lot: [[['aśnu', 'tām'], ['aśnuv', 'ātām'], ['aśnuv', 'atām']], [['aśnu', 'ṣva'], ['aśnuv', 'āthām'], ['aśnu', 'dhvam']], [['aśnav', 'ai'], ['aśnav', 'āvahai'], ['aśnav', 'āmahai']]],
      vidhilin: [[['aśnuvī', 'ta'], ['aśnuvī', 'yātām'], ['aśnuvī', 'ran']], [['aśnuvī', 'thāḥ'], ['aśnuvī', 'yāthām'], ['aśnuvī', 'dhvam']], [['aśnuvī', 'ya'], ['aśnuvī', 'vahi'], ['aśnuvī', 'mahi']]],
    },
  },
  r: {
    label: '√ṛ (III · juhotyādi · pohybovat se, povstávat)',
    defaultVoice: 'P',
    P: {
      lat: [[['iyar', 'ti'], ['iyṛ', 'taḥ'], ['iyr', 'ati']], [['iyar', 'ṣi'], ['iyṛ', 'thaḥ'], ['iyṛ', 'tha']], [['iyar', 'mi'], ['iyṛ', 'vaḥ'], ['iyṛ', 'maḥ']]],
      lan: [[['aiyar', ''], ['aiyṛ', 'tām'], ['aiyr', 'uḥ']], [['aiyaḥ', ''], ['aiyṛ', 'tam'], ['aiyṛ', 'ta']], [['aiyar', 'am'], ['aiyṛ', 'va'], ['aiyṛ', 'ma']]],
      lot: [[['iyar', 'tu'], ['iyṛ', 'tām'], ['iyr', 'atu']], [['iyṛ', 'hi'], ['iyṛ', 'tam'], ['iyṛ', 'ta']], [['iyar', 'āni'], ['iyar', 'āva'], ['iyar', 'āma']]],
      vidhilin: [[['iyṛyā', 't'], ['iyṛyā', 'tām'], ['iyṛyu', 'ḥ']], [['iyṛyā', 'ḥ'], ['iyṛyā', 'tam'], ['iyṛyā', 'ta']], [['iyṛyā', 'm'], ['iyṛyā', 'va'], ['iyṛyā', 'ma']]],
    },
  },
  khya: {
    label: '√khyā (II · adādi · nazývat, vypravovat, vyjevovat)',
    defaultVoice: 'P',
    P: {
      lat: [[['khyā', 'ti'], ['khyā', 'taḥ'], ['khyā', 'nti']], [['khyā', 'si'], ['khyā', 'thaḥ'], ['khyā', 'tha']], [['khyā', 'mi'], ['khyā', 'vaḥ'], ['khyā', 'maḥ']]],
      lan: [[['akhyā', 't'], ['akhyā', 'tām'], ['akhyā', 'n']], [['akhyā', 'ḥ'], ['akhyā', 'tam'], ['akhyā', 'ta']], [['akhyā', 'm'], ['akhyā', 'va'], ['akhyā', 'ma']]],
      lot: [[['khyā', 'tu'], ['khyā', 'tām'], ['khyā', 'ntu']], [['khyā', 'hi'], ['khyā', 'tam'], ['khyā', 'ta']], [['khyā', 'ni'], ['khyā', 'va'], ['khyā', 'ma']]],
      vidhilin: [[['khyāyā', 't'], ['khyāyā', 'tām'], ['khyāyu', 'ḥ']], [['khyāyā', 'ḥ'], ['khyāyā', 'tam'], ['khyāyā', 'ta']], [['khyāyā', 'm'], ['khyāyā', 'va'], ['khyāyā', 'ma']]],
    },
  },
  ci: {
    label: '√ci (V · svādi · shromažďovat, vnímat, usuzovat)',
    defaultVoice: 'U',
    P: {
      lat: [[['cino', 'ti'], ['cinu', 'taḥ'], ['cinv', 'anti']], [['cino', 'ṣi'], ['cinu', 'thaḥ'], ['cinu', 'tha']], [['cino', 'mi'], ['cinu', 'vaḥ'], ['cinu', 'maḥ']]],
      lan: [[['acino', 't'], ['acinu', 'tām'], ['acinv', 'an']], [['acino', 'ḥ'], ['acinu', 'tam'], ['acinu', 'ta']], [['acinav', 'am'], ['acinu', 'va'], ['acinu', 'ma']]],
      lot: [[['cino', 'tu'], ['cinu', 'tām'], ['cinv', 'antu']], [['cinu', ''], ['cinu', 'tam'], ['cinu', 'ta']], [['cinav', 'āni'], ['cinav', 'āva'], ['cinav', 'āma']]],
      vidhilin: [[['cinuyā', 't'], ['cinuyā', 'tām'], ['cinuyu', 'ḥ']], [['cinuyā', 'ḥ'], ['cinuyā', 'tam'], ['cinuyā', 'ta']], [['cinuyā', 'm'], ['cinuyā', 'va'], ['cinuyā', 'ma']]],
    },
    A: {
      lat: [[['cinu', 'te'], ['cinv', 'āte'], ['cinv', 'ate']], [['cinu', 'ṣe'], ['cinv', 'āthe'], ['cinu', 'dhve']], [['cinv', 'e'], ['cinu', 'vahe'], ['cinu', 'mahe']]],
      lan: [[['acinu', 'ta'], ['acinv', 'ātām'], ['acinv', 'ata']], [['acinu', 'thāḥ'], ['acinv', 'āthām'], ['acinu', 'dhvam']], [['acinv', 'i'], ['acinu', 'vahi'], ['acinu', 'mahi']]],
      lot: [[['cinu', 'tām'], ['cinv', 'ātām'], ['cinv', 'atām']], [['cinu', 'ṣva'], ['cinv', 'āthām'], ['cinu', 'dhvam']], [['cinav', 'ai'], ['cinav', 'āvahai'], ['cinav', 'āmahai']]],
      vidhilin: [[['cinvī', 'ta'], ['cinvī', 'yātām'], ['cinvī', 'ran']], [['cinvī', 'thāḥ'], ['cinvī', 'yāthām'], ['cinvī', 'dhvam']], [['cinvī', 'ya'], ['cinvī', 'vahi'], ['cinvī', 'mahi']]],
    },
  },
  chid: {
    label: '√chid (VII · rudhādi · protínat, odsekávat)',
    defaultVoice: 'U',
    P: {
      lat: [[['chinat', 'ti'], ['chint', 'taḥ'], ['chind', 'anti']], [['chinat', 'si'], ['chint', 'thaḥ'], ['chint', 'tha']], [['chinad', 'mi'], ['chind', 'vaḥ'], ['chind', 'maḥ']]],
      lan: [[['acchinat', ''], ['acchint', 'tām'], ['acchind', 'an']], [['acchinaḥ', ''], ['acchint', 'tam'], ['acchint', 'ta']], [['acchinad', 'am'], ['acchind', 'va'], ['acchind', 'ma']]],
      lot: [[['chinat', 'tu'], ['chint', 'tām'], ['chind', 'antu']], [['chind', 'dhi'], ['chint', 'tam'], ['chint', 'ta']], [['chinad', 'āni'], ['chinad', 'āva'], ['chinad', 'āma']]],
      vidhilin: [[['chindyā', 't'], ['chindyā', 'tām'], ['chindyu', 'ḥ']], [['chindyā', 'ḥ'], ['chindyā', 'tam'], ['chindyā', 'ta']], [['chindyā', 'm'], ['chindyā', 'va'], ['chindyā', 'ma']]],
    },
    A: {
      lat: [[['chint', 'te'], ['chind', 'āte'], ['chind', 'ate']], [['chint', 'se'], ['chind', 'āthe'], ['chind', 'dhve']], [['chind', 'e'], ['chind', 'vahe'], ['chind', 'mahe']]],
      lan: [[['acchint', 'ta'], ['acchind', 'ātām'], ['acchind', 'ata']], [['acchint', 'thāḥ'], ['acchind', 'āthām'], ['acchind', 'dhvam']], [['acchind', 'i'], ['acchind', 'vahi'], ['acchind', 'mahi']]],
      lot: [[['chint', 'tām'], ['chind', 'ātām'], ['chind', 'atām']], [['chint', 'sva'], ['chind', 'āthām'], ['chind', 'dhvam']], [['chinad', 'ai'], ['chinad', 'āvahai'], ['chinad', 'āmahai']]],
      vidhilin: [[['chindī', 'ta'], ['chindī', 'yātām'], ['chindī', 'ran']], [['chindī', 'thāḥ'], ['chindī', 'yāthām'], ['chindī', 'dhvam']], [['chindī', 'ya'], ['chindī', 'vahi'], ['chindī', 'mahi']]],
    },
  },
  dih: {
    label: '√dih (II · adādi · natírat, hromadit — deha)',
    defaultVoice: 'U',
    P: {
      lat: [[['deg', 'dhi'], ['dig', 'dhaḥ'], ['dih', 'anti']], [['dhek', 'ṣi'], ['dig', 'dhaḥ'], ['dig', 'dha']], [['deh', 'mi'], ['dih', 'vaḥ'], ['dih', 'maḥ']]],
      lan: [[['adhek', ''], ['adig', 'dhām'], ['adih', 'an']], [['adhek', ''], ['adig', 'dham'], ['adig', 'dha']], [['adeh', 'am'], ['adih', 'va'], ['adih', 'ma']]],
      lot: [[['deg', 'dhu'], ['dig', 'dhām'], ['dih', 'antu']], [['dig', 'dhi'], ['dig', 'dham'], ['dig', 'dha']], [['deh', 'āni'], ['deh', 'āva'], ['deh', 'āma']]],
      vidhilin: [[['dihyā', 't'], ['dihyā', 'tām'], ['dihyu', 'ḥ']], [['dihyā', 'ḥ'], ['dihyā', 'tam'], ['dihyā', 'ta']], [['dihyā', 'm'], ['dihyā', 'va'], ['dihyā', 'ma']]],
    },
    A: {
      lat: [[['dig', 'dhe'], ['dih', 'āte'], ['dih', 'ate']], [['dhik', 'ṣe'], ['dih', 'āthe'], ['dhig', 'dhve']], [['dih', 'e'], ['dih', 'vahe'], ['dih', 'mahe']]],
      lan: [[['adig', 'dha'], ['adih', 'ātām'], ['adih', 'ata']], [['adig', 'dhāḥ'], ['adih', 'āthām'], ['adhig', 'dhvam']], [['adih', 'i'], ['adih', 'vahi'], ['adih', 'mahi']]],
      lot: [[['dig', 'dhām'], ['dih', 'ātām'], ['dih', 'atām']], [['dhik', 'ṣva'], ['dih', 'āthām'], ['dhig', 'dhvam']], [['deh', 'ai'], ['deh', 'āvahai'], ['deh', 'āmahai']]],
      vidhilin: [[['dihī', 'ta'], ['dihī', 'yātām'], ['dihī', 'ran']], [['dihī', 'thāḥ'], ['dihī', 'yāthām'], ['dihī', 'dhvam']], [['dihī', 'ya'], ['dihī', 'vahi'], ['dihī', 'mahi']]],
    },
  },
  vic: {
    label: '√vic (VII · rudhādi · rozlišovat, oddělovat — viveka)',
    defaultVoice: 'P',
    P: {
      lat: [[['vinak', 'ti'], ['viṅk', 'taḥ'], ['viñc', 'anti']], [['vinak', 'ṣi'], ['viṅk', 'thaḥ'], ['viṅk', 'tha']], [['vinac', 'mi'], ['viñc', 'vaḥ'], ['viñc', 'maḥ']]],
      lan: [[['avinak', ''], ['aviṅk', 'tām'], ['aviñc', 'an']], [['avinak', ''], ['aviṅk', 'tam'], ['aviṅk', 'ta']], [['avinac', 'am'], ['aviñc', 'va'], ['aviñc', 'ma']]],
      lot: [[['vinak', 'tu'], ['viṅk', 'tām'], ['viñc', 'antu']], [['viṅg', 'dhi'], ['viṅk', 'tam'], ['viṅk', 'ta']], [['vinac', 'āni'], ['vinac', 'āva'], ['vinac', 'āma']]],
      vidhilin: [[['viñcyā', 't'], ['viñcyā', 'tām'], ['viñcyu', 'ḥ']], [['viñcyā', 'ḥ'], ['viñcyā', 'tam'], ['viñcyā', 'ta']], [['viñcyā', 'm'], ['viñcyā', 'va'], ['viñcyā', 'ma']]],
    },
  },
  sis: {
    label: '√śiṣ (VII · rudhādi · ponechávat, vymezovat — viśeṣa)',
    defaultVoice: 'P',
    P: {
      lat: [[['śinaṣ', 'ṭi'], ['śiṃṣ', 'ṭaḥ'], ['śiṃṣ', 'anti']], [['śinak', 'ṣi'], ['śiṃṣ', 'ṭhaḥ'], ['śiṃṣ', 'ṭha']], [['śinaṣ', 'mi'], ['śiṃṣ', 'vaḥ'], ['śiṃṣ', 'maḥ']]],
      lan: [[['aśinaṭ', ''], ['aśiṃṣ', 'ṭām'], ['aśiṃṣ', 'an']], [['aśinaṭ', ''], ['aśiṃṣ', 'ṭam'], ['aśiṃṣ', 'ṭa']], [['aśinaṣ', 'am'], ['aśiṃṣ', 'va'], ['aśiṃṣ', 'ma']]],
      lot: [[['śinaṣ', 'ṭu'], ['śiṃṣ', 'ṭām'], ['śiṃṣ', 'antu']], [['śiṇḍ', 'ḍhi'], ['śiṃṣ', 'ṭam'], ['śiṃṣ', 'ṭa']], [['śinaṣ', 'āni'], ['śinaṣ', 'āva'], ['śinaṣ', 'āma']]],
      vidhilin: [[['śiṃṣyā', 't'], ['śiṃṣyā', 'tām'], ['śiṃṣyu', 'ḥ']], [['śiṃṣyā', 'ḥ'], ['śiṃṣyā', 'tam'], ['śiṃṣyā', 'ta']], [['śiṃṣyā', 'm'], ['śiṃṣyā', 'va'], ['śiṃṣyā', 'ma']]],
    },
  },
  sadh: {
    label: '√sādh (V · svādi · dovršovat, uskutečňovat — sādhana)',
    defaultVoice: 'P',
    P: {
      lat: [[['sādhno', 'ti'], ['sādhnu', 'taḥ'], ['sādhnuv', 'anti']], [['sādhno', 'ṣi'], ['sādhnu', 'thaḥ'], ['sādhnu', 'tha']], [['sādhno', 'mi'], ['sādhnu', 'vaḥ'], ['sādhnu', 'maḥ']]],
      lan: [[['asādhno', 't'], ['asādhnu', 'tām'], ['asādhnuv', 'an']], [['asādhno', 'ḥ'], ['asādhnu', 'tam'], ['asādhnu', 'ta']], [['asādhnav', 'am'], ['asādhnu', 'va'], ['asādhnu', 'ma']]],
      lot: [[['sādhno', 'tu'], ['sādhnu', 'tām'], ['sādhnuv', 'antu']], [['sādhnu', 'hi'], ['sādhnu', 'tam'], ['sādhnu', 'ta']], [['sādhnav', 'āni'], ['sādhnav', 'āva'], ['sādhnav', 'āma']]],
      vidhilin: [[['sādhnuyā', 't'], ['sādhnuyā', 'tām'], ['sādhnuyu', 'ḥ']], [['sādhnuyā', 'ḥ'], ['sādhnuyā', 'tam'], ['sādhnuyā', 'ta']], [['sādhnuyā', 'm'], ['sādhnuyā', 'va'], ['sādhnuyā', 'ma']]],
    },
  },
};

// ----------------------------------------------------------------------------
// 3. Skloňování jmen a zájmen (Subanta) — 16 pilířových vzorů advaita-védánty
// ----------------------------------------------------------------------------
export const CASE_META = [
  { num: 1, skt: 'Prathamā', cz: '1. pád · Nominativ', hint: 'podmět věty (kdo, co) — např. ātmā brahmaiva (Já je samotné Brahman)' },
  { num: 2, skt: 'Dvitīyā', cz: '2. pád · Akuzativ', hint: 'přímý předmět (koho, co) nebo směr — např. ātmānaṃ viddhi (poznej Já)' },
  { num: 3, skt: 'Tṛtīyā', cz: '3. pád · Instrumentál', hint: 'prostředek, příčina či konatel v pasivu (kým, čím) — např. jñānena (poznáním)' },
  { num: 4, skt: 'Caturthī', cz: '4. pád · Dativ', hint: 'účel, prospěch, uctění (komu, čemu) — např. śrī-gurave namaḥ (poklona Guruovi)' },
  { num: 5, skt: 'Pañcamī', cz: '5. pád · Ablativ', hint: 'původ, oddělení, důvod i srovnání (od čeho, z důvodu) — např. jñānān mokṣaḥ' },
  { num: 6, skt: 'Ṣaṣṭhī', cz: '6. pád · Genitiv', hint: 'přivlastnění a vztah (koho, čeho) — např. brahmaṇaḥ svarūpam (podstata Brahman)' },
  { num: 7, skt: 'Saptamī', cz: '7. pád · Lokativ', hint: 'místo, čas, předmět i lokativ absolutní (v čem, při čem) — např. ātmani (v Já)' },
  { num: 8, skt: 'Sambodhana', cz: '8. pád · Vokativ', hint: 'oslovení v rozhovoru učitele a žáka — např. he saumya (ó milý), Pārtha, Arjuna' },
];

export const DECLENSION_PATTERNS = [
  // ==========================================================================
  // A. SAMOHLÁSKOVÉ KMENY (AJANTA · 17 vzorů — všechny rody i dvojhlásky)
  // ==========================================================================
  {
    id: 'a-m',
    group: 'ajanta',
    label: 'deva (-a, mužský)',
    deva: 'देव',
    stemEnd: 'a',
    gender: 'maskulinum',
    customizable: true,
    examples: 'jīva, ātmajña, loka, yoga, viveka, mokṣa, dharma, īśvara',
    note: 'Nejčastější vzor v sanskrtu. Po r / ṛ / ṣ se koncové -n- mění na cerebrální -ṇ- (pravidlo ṇatva, např. īśvareṇa, śāstreṇa).',
    forms: (b, n) => [
      [[b, 'aḥ'], [b, 'au'], [b, 'āḥ']],
      [[b, 'am'], [b, 'au'], [b, 'ān']],
      [[b, 'e' + n + 'a'], [b, 'ābhyām'], [b, 'aiḥ']],
      [[b, 'āya'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'āt'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'asya'], [b, 'ayoḥ'], [b, 'ā' + n + 'ām']],
      [[b, 'e'], [b, 'ayoḥ'], [b, 'eṣu']],
      [[b, 'a'], [b, 'au'], [b, 'āḥ']],
    ],
    defaultWord: 'deva',
  },
  {
    id: 'a-n',
    group: 'ajanta',
    label: 'jñāna (-a, střední)',
    deva: 'ज्ञान',
    stemEnd: 'a',
    gender: 'neutrum',
    customizable: true,
    examples: 'brahmajñāna, tattva, phala, śāstra, rūpa, citta, adhiṣṭhāna',
    note: 'Liší se od mužského vzoru deva pouze v 1., 2. a 8. pádě (-am / -e / -āni). Všechny ostatní pády jsou shodné.',
    forms: (b, n) => [
      [[b, 'am'], [b, 'e'], [b, 'ā' + n + 'i']],
      [[b, 'am'], [b, 'e'], [b, 'ā' + n + 'i']],
      [[b, 'e' + n + 'a'], [b, 'ābhyām'], [b, 'aiḥ']],
      [[b, 'āya'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'āt'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'asya'], [b, 'ayoḥ'], [b, 'ā' + n + 'ām']],
      [[b, 'e'], [b, 'ayoḥ'], [b, 'eṣu']],
      [[b, 'a'], [b, 'e'], [b, 'ā' + n + 'i']],
    ],
    defaultWord: 'jñāna',
  },
  {
    id: 'aa-f',
    group: 'ajanta',
    label: 'māyā / vidyā (-ā, ženský)',
    deva: 'माया',
    stemEnd: 'ā',
    gender: 'femininum',
    customizable: true,
    examples: 'māyā, vidyā, avidyā, prajñā, śraddhā, vāsanā, bhāṣā, gītā',
    note: 'Základní ženský vzor: 1. pád j. č. nemá visargu (māyā), 3. pád j. č. končí na -ayā (māyayā), 7. pád na -āyām.',
    forms: (b, n) => [
      [[b, 'ā'], [b, 'e'], [b, 'āḥ']],
      [[b, 'ām'], [b, 'e'], [b, 'āḥ']],
      [[b, 'ayā'], [b, 'ābhyām'], [b, 'ābhiḥ']],
      [[b, 'āyai'], [b, 'ābhyām'], [b, 'ābhyaḥ']],
      [[b, 'āyāḥ'], [b, 'ābhyām'], [b, 'ābhyaḥ']],
      [[b, 'āyāḥ'], [b, 'ayoḥ'], [b, 'ā' + n + 'ām']],
      [[b, 'āyām'], [b, 'ayoḥ'], [b, 'āsu']],
      [[b, 'e'], [b, 'e'], [b, 'āḥ']],
    ],
    defaultWord: 'māyā',
  },
  {
    id: 'aa-m',
    group: 'ajanta',
    label: 'viśvapā / gopā (-ā kořenový, mužský)',
    deva: 'विश्वपा',
    stemEnd: 'ā',
    gender: 'maskulinum',
    customizable: true,
    examples: 'viśvapā, gopā, somapā, śaṅkhadhmā',
    note: 'Mužské kořenové kmeny na dlouhé -ā (viśvapā = ochránce vesmíru, somapā = pijící sómu, Pāṇini 6.4.140): před slabými samohláskovými koncovkami se -ā odsouvá (viśvapaḥ, viśvapā, viśvape, viśvapi).',
    forms: (b) => [
      [[b, 'āḥ'], [b, 'au'], [b, 'āḥ']],
      [[b, 'ām'], [b, 'au'], [b, 'aḥ']],
      [[b, 'ā'], [b, 'ābhyām'], [b, 'ābhiḥ']],
      [[b, 'e'], [b, 'ābhyām'], [b, 'ābhyaḥ']],
      [[b, 'aḥ'], [b, 'ābhyām'], [b, 'ābhyaḥ']],
      [[b, 'aḥ'], [b, 'oḥ'], [b, 'ām']],
      [[b, 'i'], [b, 'oḥ'], [b, 'āsu']],
      [[b, 'āḥ'], [b, 'au'], [b, 'āḥ']],
    ],
    defaultWord: 'viśvapā',
  },
  {
    id: 'i-m',
    group: 'ajanta',
    label: 'muni (-i, mužský)',
    deva: 'मुनि',
    stemEnd: 'i',
    gender: 'maskulinum',
    customizable: true,
    examples: 'muni, ṛṣi, agni, hari, samādhi, upādhi, yati, vyādhi',
    note: 'Typický pro pojmy samādhi, upādhi, muni, yati. Všimněte si 7. pádu na -au (samādhau — v samádhi).',
    forms: (b, n) => [
      [[b, 'iḥ'], [b, 'ī'], [b, 'ayaḥ']],
      [[b, 'im'], [b, 'ī'], [b, 'īn']],
      [[b, 'i' + n + 'ā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'aye'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'eḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'eḥ'], [b, 'yoḥ'], [b, 'ī' + n + 'ām']],
      [[b, 'au'], [b, 'yoḥ'], [b, 'iṣu']],
      [[b, 'e'], [b, 'ī'], [b, 'ayaḥ']],
    ],
    defaultWord: 'muni',
  },
  {
    id: 'i-f',
    group: 'ajanta',
    label: 'buddhi / śruti (-i, ženský)',
    deva: 'बुद्धि',
    stemEnd: 'i',
    gender: 'femininum',
    customizable: true,
    examples: 'buddhi, śruti, smṛti, bhakti, mukti, śānti, śakti, vṛtti, dṛṣṭi',
    note: 'Nesmírně častý ženský vzor abstrakt na -ti (buddhi, bhakti, mukti, śruti, vṛtti). 3. pád j. č. má tvar buddhyā; ve 4.–7. p. j. č. jsou přípustné i delší ženské tvary (-yai, -yāḥ, -yām).',
    forms: (b, n) => [
      [[b, 'iḥ'], [b, 'ī'], [b, 'ayaḥ']],
      [[b, 'im'], [b, 'ī'], [b, 'īḥ']],
      [[b, 'yā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'aye (' + b + 'yai)'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'eḥ (' + b + 'yāḥ)'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'eḥ (' + b + 'yāḥ)'], [b, 'yoḥ'], [b, 'ī' + n + 'ām']],
      [[b, 'au (' + b + 'yām)'], [b, 'yoḥ'], [b, 'iṣu']],
      [[b, 'e'], [b, 'ī'], [b, 'ayaḥ']],
    ],
    defaultWord: 'buddhi',
  },
  {
    id: 'i-n',
    group: 'ajanta',
    label: 'vāri (-i, střední)',
    deva: 'वारि',
    stemEnd: 'i',
    gender: 'neutrum',
    customizable: true,
    examples: 'vāri, śuci, surabhi',
    note: 'Střední rod na krátké -i (vāri = voda): před samohláskovou koncovkou vkládá -n- / -ṇ- (vāriṇī, vārīṇi, vāriṇā, vāriṇe, vāriṇaḥ, vāriṇi).',
    forms: (b, n) => [
      [[b, 'i'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
      [[b, 'i'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
      [[b, 'i' + n + 'ā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'i' + n + 'e'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'i' + n + 'aḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'i' + n + 'aḥ'], [b, 'i' + n + 'oḥ'], [b, 'ī' + n + 'ām']],
      [[b, 'i' + n + 'i'], [b, 'i' + n + 'oḥ'], [b, 'iṣu']],
      [[b, 'i (' + b + 'e)'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
    ],
    defaultWord: 'vāri',
  },
  {
    id: 'aksi',
    group: 'ajanta',
    label: 'akṣi / asthi (-i/-an nepravid., střední)',
    deva: 'अक्षि',
    stemEnd: 'i',
    gender: 'neutrum',
    customizable: true,
    examples: 'akṣi, asthi, dadhi, sakthi',
    note: 'Čtveřice slavných nepravidelných kmenů na -i (akṣi = oko, asthi = kost, dadhi = tvaroh, sakthi = stehno, Pāṇini 7.1.75): v nejslabších pádech od 3. p. přechází na souhláskový kmen na -an (akṣṇā, akṣṇe, akṣṇaḥ, akṣṇi; asthnā, dadhnā)!',
    forms: (b, n) => [
      [[b, 'i'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
      [[b, 'i'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
      [[b, n + 'ā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, n + 'e'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, n + 'aḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, n + 'aḥ'], [b, n + 'oḥ'], [b, n + 'ām']],
      [[b, n + 'i (' + b + 'a' + n + 'i)'], [b, n + 'oḥ'], [b, 'iṣu']],
      [[b, 'i (' + b + 'e)'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
    ],
    defaultWord: 'akṣi',
  },
  {
    id: 'sakhi',
    group: 'ajanta',
    label: 'sakhi (-i nepravid., mužský · přítel)',
    deva: 'सखि',
    stemEnd: 'i',
    gender: 'maskulinum',
    customizable: false,
    examples: 'sakhi (přítel, druh — viz sakhā v BG 4.3!)',
    note: 'Slavný nepravidelný mužský kmen na -i (Pāṇini 7.1.92–93): v silných pádech má stupňování vṛddhi (sakhā, sakhāyau, sakhāyaḥ, sakhāyam), v slabých sakhyā, sakhye, sakhyuḥ, sakhyau, oslovení sakhe.',
    forms: () => [
      [['sakh', 'ā'], ['sakh', 'āyau'], ['sakh', 'āyaḥ']],
      [['sakh', 'āyam'], ['sakh', 'āyau'], ['sakh', 'īn']],
      [['sakh', 'yā'], ['sakh', 'ibhyām'], ['sakh', 'ibhiḥ']],
      [['sakh', 'ye'], ['sakh', 'ibhyām'], ['sakh', 'ibhyaḥ']],
      [['sakh', 'yuḥ'], ['sakh', 'ibhyām'], ['sakh', 'ibhyaḥ']],
      [['sakh', 'yuḥ'], ['sakh', 'yoḥ'], ['sakh', 'īnām']],
      [['sakh', 'yau'], ['sakh', 'yoḥ'], ['sakh', 'iṣu']],
      [['sakh', 'e'], ['sakh', 'āyau'], ['sakh', 'āyaḥ']],
    ],
    defaultWord: 'sakhi',
  },
  {
    id: 'pati',
    group: 'ajanta',
    label: 'pati (-i nepravid., mužský · pán)',
    deva: 'पति',
    stemEnd: 'i',
    gender: 'maskulinum',
    customizable: false,
    examples: 'pati (samostatně: pán, manžel; na konci složeniny jako prajāpati jde podle muni!)',
    note: 'Samostatné pati („pán, manžel“) má nepravidelné 3.–7. pády j. č. (patyā, patye, patyuḥ, patyau — Pāṇini 1.4.8). Na konci složeniny (např. prajāpati, bhūpati) se ale skloňuje pravidelně podle muni (prajāpatinā)!',
    forms: () => [
      [['pat', 'iḥ'], ['pat', 'ī'], ['pat', 'ayaḥ']],
      [['pat', 'im'], ['pat', 'ī'], ['pat', 'īn']],
      [['pat', 'yā'], ['pat', 'ibhyām'], ['pat', 'ibhiḥ']],
      [['pat', 'ye'], ['pat', 'ibhyām'], ['pat', 'ibhyaḥ']],
      [['pat', 'yuḥ'], ['pat', 'ibhyām'], ['pat', 'ibhyaḥ']],
      [['pat', 'yuḥ'], ['pat', 'yoḥ'], ['pat', 'īnām']],
      [['pat', 'yau'], ['pat', 'yoḥ'], ['pat', 'iṣu']],
      [['pat', 'e'], ['pat', 'ī'], ['pat', 'ayaḥ']],
    ],
    defaultWord: 'pati',
  },
  {
    id: 'ii-f',
    group: 'ajanta',
    label: 'devī / nadī (-ī, ženský)',
    deva: 'देवी',
    stemEnd: 'ī',
    gender: 'femininum',
    customizable: true,
    examples: 'devī, nadī, nārī, rājñī, bhaginī, nagarī, jananī, vāṇī, sakhī, dhātrī, siṃhī, śarvarī',
    note: 'Hlavní víceslabičný ženský vzor na dlouhé -ī (devī, nadī, nārī, rājñī, bhaginī, nagarī, jananī, vāṇī, sakhī, dhātrī, siṃhī, śarvarī, gaurī, pārvatī). 1. pád j. č. nemá visargu, 8. pád se zkracuje (-i).',
    forms: (b, n) => [
      [[b, 'ī'], [b, 'yau'], [b, 'yaḥ']],
      [[b, 'īm'], [b, 'yau'], [b, 'īḥ']],
      [[b, 'yā'], [b, 'ībhyām'], [b, 'ībhiḥ']],
      [[b, 'yai'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'yāḥ'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'yāḥ'], [b, 'yoḥ'], [b, 'ī' + n + 'ām']],
      [[b, 'yām'], [b, 'yoḥ'], [b, 'īṣu']],
      [[b, 'i'], [b, 'yau'], [b, 'yaḥ']],
    ],
    defaultWord: 'devī',
  },
  {
    id: 'laksmi',
    group: 'ajanta',
    label: 'lakṣmī (-ī s visargou, ženský)',
    deva: 'लक्ष्मी',
    stemEnd: 'ī',
    gender: 'femininum',
    customizable: true,
    examples: 'lakṣmī, tantrī, tarī, starī',
    note: 'Malá skupina ženských jmen na -ī (lakṣmī, tantrī = struna, tarī = loďka), která si na rozdíl od devī ponechávají v 1. pádě j. č. visargu (lakṣmīḥ); všechny ostatní pády jsou shodné s devī.',
    forms: (b, n) => [
      [[b, 'īḥ'], [b, 'yau'], [b, 'yaḥ']],
      [[b, 'īm'], [b, 'yau'], [b, 'īḥ']],
      [[b, 'yā'], [b, 'ībhyām'], [b, 'ībhiḥ']],
      [[b, 'yai'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'yāḥ'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'yāḥ'], [b, 'yoḥ'], [b, 'ī' + n + 'ām']],
      [[b, 'yām'], [b, 'yoḥ'], [b, 'īṣu']],
      [[b, 'i'], [b, 'yau'], [b, 'yaḥ']],
    ],
    defaultWord: 'lakṣmī',
  },
  {
    id: 'ii-mono',
    group: 'ajanta',
    label: 'śrī / dhī (-ī jednoslab., ženský)',
    deva: 'श्री',
    stemEnd: 'ī',
    gender: 'femininum',
    customizable: true,
    examples: 'śrī, dhī, hrī, bhī',
    note: 'Jednoslabičné kmeny na dlouhé -ī (śrī = krása/štěstí, dhī = intelekt/vhled): 1. pád j. č. MÁ visargu (śrīḥ, dhīḥ) a před samohláskou se -ī rozkládá na -iy- (śriyā, dhiyā).',
    forms: (b, n) => [
      [[b, 'īḥ'], [b, 'iyau'], [b, 'iyaḥ']],
      [[b, 'iyam'], [b, 'iyau'], [b, 'iyaḥ']],
      [[b, 'iyā'], [b, 'ībhyām'], [b, 'ībhiḥ']],
      [[b, 'iye (' + b + 'iyai)'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'iyaḥ (' + b + 'iyāḥ)'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'iyaḥ (' + b + 'iyāḥ)'], [b, 'iyoḥ'], [b, 'iyām (' + b + 'ī' + n + 'ām)']],
      [[b, 'iyi (' + b + 'iyām)'], [b, 'iyoḥ'], [b, 'īṣu']],
      [[b, 'īḥ'], [b, 'iyau'], [b, 'iyaḥ']],
    ],
    defaultWord: 'śrī',
  },
  {
    id: 'sudhi',
    group: 'ajanta',
    label: 'sudhī (-ī kořenový, mužský · moudrý)',
    deva: 'सुधी',
    stemEnd: 'ī',
    gender: 'maskulinum',
    customizable: true,
    examples: 'sudhī, senānī, grāmaṇī',
    note: 'Víceslabičná mužská jména na dlouhé -ī zakončená kořenem (sudhī = moudrý/bystrý, Pāṇini 6.4.82): před samohláskou rozkládají -ī na -iy- (sudhiyau, sudhiyaḥ, sudhiyā, sudhiye, sudhiyi).',
    forms: (b) => [
      [[b, 'īḥ'], [b, 'iyau'], [b, 'iyaḥ']],
      [[b, 'iyam'], [b, 'iyau'], [b, 'iyaḥ']],
      [[b, 'iyā'], [b, 'ībhyām'], [b, 'ībhiḥ']],
      [[b, 'iye'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'iyaḥ'], [b, 'ībhyām'], [b, 'ībhyaḥ']],
      [[b, 'iyaḥ'], [b, 'iyoḥ'], [b, 'iyām']],
      [[b, 'iyi'], [b, 'iyoḥ'], [b, 'īṣu']],
      [[b, 'īḥ'], [b, 'iyau'], [b, 'iyaḥ']],
    ],
    defaultWord: 'sudhī',
  },
  {
    id: 'stri',
    group: 'ajanta',
    label: 'strī (-ī nepravid., ženský · žena)',
    deva: 'स्त्री',
    stemEnd: 'ī',
    gender: 'femininum',
    customizable: false,
    examples: 'strī (žena, ženský rod)',
    note: 'Nepravidelné jednoslabičné strī („žena“): 1. pád j. č. BEZ visargy (strī), ve 2. pádě má dvojtvary (striyam / strīm, striyaḥ / strīḥ), v 4.–7. p. delší ženské koncovky (striyai, striyāḥ, strīṇām, striyām), oslovení stri.',
    forms: () => [
      [['str', 'ī'], ['str', 'iyau'], ['str', 'iyaḥ']],
      [['str', 'iyam (strīm)'], ['str', 'iyau'], ['str', 'iyaḥ (strīḥ)']],
      [['str', 'iyā'], ['str', 'ībhyām'], ['str', 'ībhiḥ']],
      [['str', 'iyai'], ['str', 'ībhyām'], ['str', 'ībhyaḥ']],
      [['str', 'iyāḥ'], ['str', 'ībhyām'], ['str', 'ībhyaḥ']],
      [['str', 'iyāḥ'], ['str', 'iyoḥ'], ['str', 'īṇām']],
      [['str', 'iyām'], ['str', 'iyoḥ'], ['str', 'īṣu']],
      [['str', 'i'], ['str', 'iyau'], ['str', 'iyaḥ']],
    ],
    defaultWord: 'strī',
  },
  {
    id: 'u-m',
    group: 'ajanta',
    label: 'guru (-u, mužský)',
    deva: 'गुरु',
    stemEnd: 'u',
    gender: 'maskulinum',
    customizable: true,
    examples: 'guru, viṣṇu, prabhu, sādhu, mumukṣu, hetu, bindu, bhānu',
    note: 'Krásně pravidelný vzor pro guru, mumukṣu, hetu (důvod) a Viṣṇu. Dativ: gurave (gurave namaḥ).',
    forms: (b, n) => [
      [[b, 'uḥ'], [b, 'ū'], [b, 'avaḥ']],
      [[b, 'um'], [b, 'ū'], [b, 'ūn']],
      [[b, 'u' + n + 'ā'], [b, 'ubhyām'], [b, 'ubhiḥ']],
      [[b, 'ave'], [b, 'ubhyām'], [b, 'ubhyaḥ']],
      [[b, 'oḥ'], [b, 'ubhyām'], [b, 'ubhyaḥ']],
      [[b, 'oḥ'], [b, 'voḥ'], [b, 'ū' + n + 'ām']],
      [[b, 'au'], [b, 'voḥ'], [b, 'uṣu']],
      [[b, 'o'], [b, 'ū'], [b, 'avaḥ']],
    ],
    defaultWord: 'guru',
  },
  {
    id: 'u-f',
    group: 'ajanta',
    label: 'dhenu (-u, ženský)',
    deva: 'धेनु',
    stemEnd: 'u',
    gender: 'femininum',
    customizable: true,
    examples: 'dhenu, tanu, rajju, reṇu, hanu',
    note: 'Ženský rod na krátké -u (dhenu = kráva, rajju = provaz v slavném advaitovém přirovnání provazu a hada!). 3. pád j. č. je na -vā (dhenvā, rajjvā).',
    forms: (b, n) => [
      [[b, 'uḥ'], [b, 'ū'], [b, 'avaḥ']],
      [[b, 'um'], [b, 'ū'], [b, 'ūḥ']],
      [[b, 'vā'], [b, 'ubhyām'], [b, 'ubhiḥ']],
      [[b, 'ave (' + b + 'vai)'], [b, 'ubhyām'], [b, 'ubhyaḥ']],
      [[b, 'oḥ (' + b + 'vāḥ)'], [b, 'ubhyām'], [b, 'ubhyaḥ']],
      [[b, 'oḥ (' + b + 'vāḥ)'], [b, 'voḥ'], [b, 'ū' + n + 'ām']],
      [[b, 'au (' + b + 'vām)'], [b, 'voḥ'], [b, 'uṣu']],
      [[b, 'o'], [b, 'ū'], [b, 'avaḥ']],
    ],
    defaultWord: 'dhenu',
  },
  {
    id: 'u-n',
    group: 'ajanta',
    label: 'madhu / vastu (-u, střední)',
    deva: 'मधु',
    stemEnd: 'u',
    gender: 'neutrum',
    customizable: true,
    examples: 'madhu, vastu, aśru, jānu, dāru, āyu',
    note: 'Střední rod na krátké -u (vastu = skutečná věc/podstata, madhu = med/nektar v Bṛhadāraṇyace): před samohláskou vkládá -n- / -ṇ- (vastunā, madhunī, madhūni).',
    forms: (b, n) => [
      [[b, 'u'], [b, 'u' + n + 'ī'], [b, 'ū' + n + 'i']],
      [[b, 'u'], [b, 'u' + n + 'ī'], [b, 'ū' + n + 'i']],
      [[b, 'u' + n + 'ā'], [b, 'ubhyām'], [b, 'ubhiḥ']],
      [[b, 'u' + n + 'e'], [b, 'ubhyām'], [b, 'ubhyaḥ']],
      [[b, 'u' + n + 'aḥ'], [b, 'ubhyām'], [b, 'ubhyaḥ']],
      [[b, 'u' + n + 'aḥ'], [b, 'u' + n + 'oḥ'], [b, 'ū' + n + 'ām']],
      [[b, 'u' + n + 'i'], [b, 'u' + n + 'oḥ'], [b, 'uṣu']],
      [[b, 'u (' + b + 'o)'], [b, 'u' + n + 'ī'], [b, 'ū' + n + 'i']],
    ],
    defaultWord: 'madhu',
  },
  {
    id: 'uu-f',
    group: 'ajanta',
    label: 'camū / vadhū (-ū, ženský)',
    deva: 'चमू',
    stemEnd: 'ū',
    gender: 'femininum',
    customizable: true,
    examples: 'camū, vadhū, tanū, śvaśrū, sarayū',
    note: 'Víceslabičný ženský rod na dlouhé -ū (camū = vojsko/šik, vadhū = nevěsta, tanū = tělo): podle Pāṇiniho má 1. pád j. č. visargu (camūḥ), před samohláskou se -ū mění na -v- (camvā, camvai, camvāḥ, camvām) a oslovení se zkracuje (camu).',
    forms: (b, n) => [
      [[b, 'ūḥ'], [b, 'vau'], [b, 'vaḥ']],
      [[b, 'ūm'], [b, 'vau'], [b, 'ūḥ']],
      [[b, 'vā'], [b, 'ūbhyām'], [b, 'ūbhiḥ']],
      [[b, 'vai'], [b, 'ūbhyām'], [b, 'ūbhyaḥ']],
      [[b, 'vāḥ'], [b, 'ūbhyām'], [b, 'ūbhyaḥ']],
      [[b, 'vāḥ'], [b, 'voḥ'], [b, 'ū' + n + 'ām']],
      [[b, 'vām'], [b, 'voḥ'], [b, 'ūṣu']],
      [[b, 'u'], [b, 'vau'], [b, 'vaḥ']],
    ],
    defaultWord: 'camū',
  },
  {
    id: 'uu-mono',
    group: 'ajanta',
    label: 'bhū (-ū jednoslab., ženský · země)',
    deva: 'भू',
    stemEnd: 'ū',
    gender: 'femininum',
    customizable: true,
    examples: 'bhū, bhrū',
    note: 'Jednoslabičné ženské kmeny na dlouhé -ū (bhū = země, bhrū = obočí): na rozdíl od víceslabičného camū se před samohláskou -ū rozkládá na -uv- (bhuvau, bhuvaḥ, bhuvam, bhuvā, bhuve/bhuvai, bhuvi/bhuvām).',
    forms: (b, n) => [
      [[b, 'ūḥ'], [b, 'uvau'], [b, 'uvaḥ']],
      [[b, 'uvam'], [b, 'uvau'], [b, 'uvaḥ']],
      [[b, 'uvā'], [b, 'ūbhyām'], [b, 'ūbhiḥ']],
      [[b, 'uve (' + b + 'uvai)'], [b, 'ūbhyām'], [b, 'ūbhyaḥ']],
      [[b, 'uvaḥ (' + b + 'uvāḥ)'], [b, 'ūbhyām'], [b, 'ūbhyaḥ']],
      [[b, 'uvaḥ (' + b + 'uvāḥ)'], [b, 'uvoḥ'], [b, 'uvām (' + b + 'ū' + n + 'ām)']],
      [[b, 'uvi (' + b + 'uvām)'], [b, 'uvoḥ'], [b, 'ūṣu']],
      [[b, 'ūḥ'], [b, 'uvau'], [b, 'uvaḥ']],
    ],
    defaultWord: 'bhū',
  },
  {
    id: 'svayambhu',
    group: 'ajanta',
    label: 'svayambhū (-ū kořenový, mužský)',
    deva: 'स्वयम्भू',
    stemEnd: 'ū',
    gender: 'maskulinum',
    customizable: true,
    examples: 'svayambhū, vibhū, śambhū, prabhū',
    note: 'Mužská kořenová jména na dlouhé -ū (svayambhū = Samobytný, přízvisko Brahman/Brahmá v Īśa-upaniṣadě!): před samohláskou rozkládají -ū na -uv- (svayambhuvau, svayambhuvaḥ, svayambhuvā, svayambhuve).',
    forms: (b) => [
      [[b, 'ūḥ'], [b, 'uvau'], [b, 'uvaḥ']],
      [[b, 'uvam'], [b, 'uvau'], [b, 'uvaḥ']],
      [[b, 'uvā'], [b, 'ūbhyām'], [b, 'ūbhiḥ']],
      [[b, 'uve'], [b, 'ūbhyām'], [b, 'ūbhyaḥ']],
      [[b, 'uvaḥ'], [b, 'ūbhyām'], [b, 'ūbhyaḥ']],
      [[b, 'uvaḥ'], [b, 'uvoḥ'], [b, 'uvām']],
      [[b, 'uvi'], [b, 'uvoḥ'], [b, 'ūṣu']],
      [[b, 'ūḥ'], [b, 'uvau'], [b, 'uvaḥ']],
    ],
    defaultWord: 'svayambhū',
  },
  {
    id: 'r-m',
    group: 'ajanta',
    label: 'kartṛ / draṣṭṛ (-ṛ činitel., mužský)',
    deva: 'कर्तृ',
    stemEnd: 'ṛ',
    gender: 'maskulinum',
    customizable: true,
    examples: 'kartṛ, bhoktṛ, draṣṭṛ, pramātṛ, dātṛ, netṛ, śrotṛ',
    note: 'Činitelská jména na -tṛ (kartā = konatel, bhoktā = proživatel, draṣṭā = vidoucí): v silných pádech mají dlouhé -ār- (kartārau, kartāraḥ, kartāram).',
    forms: (b) => [
      [[b, 'ā'], [b, 'ārau'], [b, 'āraḥ']],
      [[b, 'āram'], [b, 'ārau'], [b, 'ṝn']],
      [[b, 'rā'], [b, 'ṛbhyām'], [b, 'ṛbhiḥ']],
      [[b, 're'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'uḥ'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'uḥ'], [b, 'roḥ'], [b, 'ṝṇām']],
      [[b, 'ari'], [b, 'roḥ'], [b, 'ṛṣu']],
      [[b, 'aḥ'], [b, 'ārau'], [b, 'āraḥ']],
    ],
    defaultWord: 'kartṛ',
  },
  {
    id: 'r-kin-m',
    group: 'ajanta',
    label: 'pitṛ (-ṛ příbuz., mužský)',
    deva: 'पितृ',
    stemEnd: 'ṛ',
    gender: 'maskulinum',
    customizable: true,
    examples: 'pitṛ, bhrātṛ, jāmātṛ, devar',
    note: 'Příbuzenská mužská jména na -ṛ (pitṛ = otec, bhrātṛ = bratr): na rozdíl od činitelských (kartārau) mají v silných pádech krátké -ar- (pitarau, pitaraḥ, pitaram).',
    forms: (b) => [
      [[b, 'ā'], [b, 'arau'], [b, 'araḥ']],
      [[b, 'aram'], [b, 'arau'], [b, 'ṝn']],
      [[b, 'rā'], [b, 'ṛbhyām'], [b, 'ṛbhiḥ']],
      [[b, 're'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'uḥ'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'uḥ'], [b, 'roḥ'], [b, 'ṝṇām']],
      [[b, 'ari'], [b, 'roḥ'], [b, 'ṛṣu']],
      [[b, 'aḥ'], [b, 'arau'], [b, 'araḥ']],
    ],
    defaultWord: 'pitṛ',
  },
  {
    id: 'r-f',
    group: 'ajanta',
    label: 'mātṛ (-ṛ, ženský)',
    deva: 'मातृ',
    stemEnd: 'ṛ',
    gender: 'femininum',
    customizable: true,
    examples: 'mātṛ, duhitṛ, nanāndṛ',
    note: 'Ženská jména na -ṛ (mātṛ = matka, duhitṛ = dcera): od pitṛ se liší ve 2. pádě mn. č., kde mají ženské zakončení -ṝḥ (mātṝḥ) místo mužského -ṝn.',
    forms: (b) => [
      [[b, 'ā'], [b, 'arau'], [b, 'araḥ']],
      [[b, 'aram'], [b, 'arau'], [b, 'ṝḥ']],
      [[b, 'rā'], [b, 'ṛbhyām'], [b, 'ṛbhiḥ']],
      [[b, 're'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'uḥ'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'uḥ'], [b, 'roḥ'], [b, 'ṝṇām']],
      [[b, 'ari'], [b, 'roḥ'], [b, 'ṛṣu']],
      [[b, 'aḥ'], [b, 'arau'], [b, 'araḥ']],
    ],
    defaultWord: 'mātṛ',
  },
  {
    id: 'r-n',
    group: 'ajanta',
    label: 'dātṛ / kartṛ (-ṛ, střední)',
    deva: 'दातृ',
    stemEnd: 'ṛ',
    gender: 'neutrum',
    customizable: true,
    examples: 'dātṛ, kartṛ, bhartṛ, dhātṛ',
    note: 'Střední rod činitelských kmenů na -ṛ: podobně jako vāri/madhu vkládá před samohláskami -ṇ- (dātṛ, dātṛṇī, dātṝṇi, dātṛṇā, dātṛṇe, dātṛṇaḥ, dātṛṇi).',
    forms: (b) => [
      [[b, 'ṛ'], [b, 'ṛṇī'], [b, 'ṝṇi']],
      [[b, 'ṛ'], [b, 'ṛṇī'], [b, 'ṝṇi']],
      [[b, 'ṛṇā'], [b, 'ṛbhyām'], [b, 'ṛbhiḥ']],
      [[b, 'ṛṇe'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'ṛṇaḥ'], [b, 'ṛbhyām'], [b, 'ṛbhyaḥ']],
      [[b, 'ṛṇaḥ'], [b, 'ṛṇoḥ'], [b, 'ṝṇām']],
      [[b, 'ṛṇi'], [b, 'ṛṇoḥ'], [b, 'ṛṣu']],
      [[b, 'ṛ (' + b + 'aḥ)'], [b, 'ṛṇī'], [b, 'ṝṇi']],
    ],
    defaultWord: 'dātṛ',
  },
  {
    id: 'nr',
    group: 'ajanta',
    label: 'nṛ (-ṛ jednoslab., mužský · muž/člověk)',
    deva: 'नृ',
    stemEnd: 'ṛ',
    gender: 'maskulinum',
    customizable: false,
    examples: 'nṛ (muž, člověk, hrdina — nā, narau, naraḥ, nṝṇām / nṛṇām)',
    note: 'Jednoslabičný kmen nṛ („člověk, muž“, Pāṇini 6.4.6): skloňuje se jako pitṛ, ale v 6. pádě mn. č. má slavný dvojitý tvar s dlouhým i krátkým ṛ (nṝṇām i nṛṇām)!',
    forms: () => [
      [['n', 'ā'], ['n', 'arau'], ['n', 'araḥ']],
      [['n', 'aram'], ['n', 'arau'], ['n', 'ṝn']],
      [['n', 'rā'], ['n', 'ṛbhyām'], ['n', 'ṛbhiḥ']],
      [['n', 're'], ['n', 'ṛbhyām'], ['n', 'ṛbhyaḥ']],
      [['n', 'uḥ'], ['n', 'ṛbhyām'], ['n', 'ṛbhyaḥ']],
      [['n', 'uḥ'], ['n', 'roḥ'], ['n', 'ṝṇām (nṛṇām)']],
      [['n', 'ari'], ['n', 'roḥ'], ['n', 'ṛṣu']],
      [['n', 'aḥ'], ['n', 'arau'], ['n', 'araḥ']],
    ],
    defaultWord: 'nṛ',
  },
  {
    id: 'krostr',
    group: 'ajanta',
    label: 'kroṣṭṛ (-ṛ/-u nepravid., mužský · šakal)',
    deva: 'क्रोष्टृ',
    stemEnd: 'ṛ',
    gender: 'maskulinum',
    customizable: false,
    examples: 'kroṣṭṛ (šakal — míchá kmeny kroṣṭṛ a kroṣṭu)',
    note: 'Učebnicový heteroklitický vzor Siddhānta-kaumudī (Pāṇini 7.1.95–97): silné pády jdou podle kartṛ (kroṣṭā, kroṣṭārau, kroṣṭāraḥ), slabé přecházejí na -u kmen kroṣṭu (kroṣṭūn, kroṣṭunā/kroṣṭrā, kroṣṭubhiḥ, kroṣṭave/kroṣṭre).',
    forms: () => [
      [['kroṣṭ', 'ā'], ['kroṣṭ', 'ārau'], ['kroṣṭ', 'āraḥ']],
      [['kroṣṭ', 'āram'], ['kroṣṭ', 'ārau'], ['kroṣṭ', 'ūn']],
      [['kroṣṭ', 'unā (kroṣṭrā)'], ['kroṣṭ', 'ubhyām'], ['kroṣṭ', 'ubhiḥ']],
      [['kroṣṭ', 'ave (kroṣṭre)'], ['kroṣṭ', 'ubhyām'], ['kroṣṭ', 'ubhyaḥ']],
      [['kroṣṭ', 'oḥ (kroṣṭuḥ)'], ['kroṣṭ', 'ubhyām'], ['kroṣṭ', 'ubhyaḥ']],
      [['kroṣṭ', 'oḥ (kroṣṭuḥ)'], ['kroṣṭ', 'voḥ (kroṣṭroḥ)'], ['kroṣṭ', 'ūnām']],
      [['kroṣṭ', 'au (kroṣṭari)'], ['kroṣṭ', 'voḥ (kroṣṭroḥ)'], ['kroṣṭ', 'uṣu']],
      [['kroṣṭ', 'aḥ'], ['kroṣṭ', 'ārau'], ['kroṣṭ', 'āraḥ']],
    ],
    defaultWord: 'kroṣṭṛ',
  },
  {
    id: 'go',
    group: 'ajanta',
    label: 'go (-o, dvojhláskový m./f.)',
    deva: 'गो',
    stemEnd: 'o',
    gender: 'm./f.',
    customizable: false,
    examples: 'go (kráva, země, paprsek, smysl, řeč)',
    note: 'Klasický dvojhláskový kmen na -o (Pāṇini 7.1.90): gauḥ, gāvau, gāvaḥ, akuzativ gām / gāḥ, instrumentál gavā, genitiv goḥ.',
    forms: () => [
      [['g', 'auḥ'], ['g', 'āvau'], ['g', 'āvaḥ']],
      [['g', 'ām'], ['g', 'āvau'], ['g', 'āḥ']],
      [['g', 'avā'], ['g', 'obhyām'], ['g', 'obhiḥ']],
      [['g', 'ave'], ['g', 'obhyām'], ['g', 'obhyaḥ']],
      [['g', 'oḥ'], ['g', 'obhyām'], ['g', 'obhyaḥ']],
      [['g', 'oḥ'], ['g', 'avoḥ'], ['g', 'avām']],
      [['g', 'avi'], ['g', 'avoḥ'], ['g', 'oṣu']],
      [['g', 'auḥ'], ['g', 'āvau'], ['g', 'āvaḥ']],
    ],
    defaultWord: 'go',
  },
  {
    id: 'rai',
    group: 'ajanta',
    label: 'rai (-ai, dvojhláskový m./f. · bohatství)',
    deva: 'रै',
    stemEnd: 'ai',
    gender: 'm./f.',
    customizable: false,
    examples: 'rai (bohatství, majetek, hojnost — rāḥ, rāyau, rāyaḥ, rāyā, rābhiḥ)',
    note: 'Dvojhláskový kmen na -ai (Pāṇini 7.2.85): před souhláskou a na konci slova se -ai mění na -ā- (rāḥ, rābhyām, rābhiḥ, rāsu), před samohláskou na -āy- (rāyau, rāyaḥ, rāyam, rāyā, rāye, rāyi).',
    forms: () => [
      [['r', 'āḥ'], ['r', 'āyau'], ['r', 'āyaḥ']],
      [['r', 'āyam'], ['r', 'āyau'], ['r', 'āyaḥ']],
      [['r', 'āyā'], ['r', 'ābhyām'], ['r', 'ābhiḥ']],
      [['r', 'āye'], ['r', 'ābhyām'], ['r', 'ābhyaḥ']],
      [['r', 'āyaḥ'], ['r', 'ābhyām'], ['r', 'ābhyaḥ']],
      [['r', 'āyaḥ'], ['r', 'āyoḥ'], ['r', 'āyām']],
      [['r', 'āyi'], ['r', 'āyoḥ'], ['r', 'āsu']],
      [['r', 'āḥ'], ['r', 'āyau'], ['r', 'āyaḥ']],
    ],
    defaultWord: 'rai',
  },
  {
    id: 'nau',
    group: 'ajanta',
    label: 'nau (-au, dvojhláskový ženský)',
    deva: 'नौ',
    stemEnd: 'au',
    gender: 'femininum',
    customizable: true,
    examples: 'nau, glau',
    note: 'Pravidelný dvojhláskový vzor na -au (nau = loď, člun — častý obraz přeplutí oceánu samsáry): před samohláskou se -au mění na -āv- (nāvam, nāvā, nāvi).',
    forms: (b) => [
      [[b, 'auḥ'], [b, 'āvau'], [b, 'āvaḥ']],
      [[b, 'āvam'], [b, 'āvau'], [b, 'āvaḥ']],
      [[b, 'āvā'], [b, 'aubhyām'], [b, 'aubhiḥ']],
      [[b, 'āve'], [b, 'aubhyām'], [b, 'aubhyaḥ']],
      [[b, 'āvaḥ'], [b, 'aubhyām'], [b, 'aubhyaḥ']],
      [[b, 'āvaḥ'], [b, 'āvoḥ'], [b, 'āvām']],
      [[b, 'āvi'], [b, 'āvoḥ'], [b, 'auṣu']],
      [[b, 'auḥ'], [b, 'āvau'], [b, 'āvaḥ']],
    ],
    defaultWord: 'nau',
  },

  // ==========================================================================
  // B. SOUHLÁSKOVÉ KMENY (HALANTA · 14 vzorů)
  // ==========================================================================
  {
    id: 'atman',
    group: 'halanta',
    label: 'ātman (-an bez synkopy, mužský)',
    deva: 'आत्मन्',
    stemEnd: 'an',
    gender: 'maskulinum',
    customizable: true,
    examples: 'ātman, paramātman, pratyagātman, antarātman, jīvātman',
    note: 'Nejdůležitější souhláskový kmen advaita-védánty! Protože před -an stojí souhlásková skupina (-tm-), zachovává se -a- ve slabých pádech (ātmanā, ātmane, ātmanaḥ, ātmani — nikoli *ātmnā).',
    forms: (base) => {
      const b = base || 'ātm';
      return [
        [[b, 'ā'], [b, 'ānau'], [b, 'ānaḥ']],
        [[b, 'ānam'], [b, 'ānau'], [b, 'anaḥ']],
        [[b, 'anā'], [b, 'abhyām'], [b, 'abhiḥ']],
        [[b, 'ane'], [b, 'abhyām'], [b, 'abhyaḥ']],
        [[b, 'anaḥ'], [b, 'abhyām'], [b, 'abhyaḥ']],
        [[b, 'anaḥ'], [b, 'anoḥ'], [b, 'anām']],
        [[b, 'ani'], [b, 'anoḥ'], [b, 'asu']],
        [[b, 'an'], [b, 'ānau'], [b, 'ānaḥ']],
      ];
    },
    defaultWord: 'ātman',
  },
  {
    id: 'rajan',
    group: 'halanta',
    label: 'rājan (-an se synkopou, mužský)',
    deva: 'राजन्',
    stemEnd: 'an',
    gender: 'maskulinum',
    customizable: true,
    examples: 'rājan, mūrdhan, takṣan, adhvān',
    note: 'Mužské kmeny na -an s jedinou souhláskou před -an (rājan = král): ve slabých pádech vypadává -a- (synkopa), a u rājan se j + n mění na palatální jñ (rājñā, rājñe, rājñaḥ, rājñi).',
    forms: (base) => {
      const b = base || 'rāj';
      const nasal = b.endsWith('j') ? 'ñ' : 'n';
      return [
        [[b, 'ā'], [b, 'ānau'], [b, 'ānaḥ']],
        [[b, 'ānam'], [b, 'ānau'], [b, nasal + 'aḥ']],
        [[b, nasal + 'ā'], [b, 'abhyām'], [b, 'abhiḥ']],
        [[b, nasal + 'e'], [b, 'abhyām'], [b, 'abhyaḥ']],
        [[b, nasal + 'aḥ'], [b, 'abhyām'], [b, 'abhyaḥ']],
        [[b, nasal + 'aḥ'], [b, nasal + 'oḥ'], [b, nasal + 'ām']],
        [[b, nasal + 'i (' + b + 'ani)'], [b, nasal + 'oḥ'], [b, 'asu']],
        [[b, 'an'], [b, 'ānau'], [b, 'ānaḥ']],
      ];
    },
    defaultWord: 'rājan',
  },
  {
    id: 'brahman',
    group: 'halanta',
    label: 'brahman / karman (-an, střední)',
    deva: 'ब्रह्मन्',
    stemEnd: 'an',
    gender: 'neutrum',
    customizable: true,
    examples: 'brahman, parabrahman, karman, janman, nāman',
    note: 'Střední rod na -an (brahman, karman, nāman): 1. i 2. pád j. č. je bez -n (brahma, karma). Po skupině souhlásek zůstává -a- (brahmaṇā, karmaṇā), po jediné vypadává (nāmnā).',
    forms: (base, n = 'ṇ') => {
      const b = base || 'brahm';
      const keepsA = /[^aāiīuūṛṝeo]{2}$/.test(b);
      const wk = keepsA ? 'a' + n : n;
      return [
        [[b, 'a'], [b, wk + 'ī'], [b, 'ā' + n + 'i']],
        [[b, 'a'], [b, wk + 'ī'], [b, 'ā' + n + 'i']],
        [[b, wk + 'ā'], [b, 'abhyām'], [b, 'abhiḥ']],
        [[b, wk + 'e'], [b, 'abhyām'], [b, 'abhyaḥ']],
        [[b, wk + 'aḥ'], [b, 'abhyām'], [b, 'abhyaḥ']],
        [[b, wk + 'aḥ'], [b, wk + 'oḥ'], [b, wk + 'ām']],
        [[b, wk + 'i'], [b, wk + 'oḥ'], [b, 'asu']],
        [[b, 'an (' + b + 'a)'], [b, wk + 'ī'], [b, 'ā' + n + 'i']],
      ];
    },
    defaultWord: 'brahman',
  },
  {
    id: 'ahan',
    group: 'halanta',
    label: 'ahan (nepravid. střední · den)',
    deva: 'अहन्',
    stemEnd: '',
    gender: 'neutrum',
    customizable: false,
    examples: 'ahan (den — ahaḥ, ahnā, ahobhiḥ)',
    note: 'Heteroklitický kmen ahan („den“): v 1.–2. p. j. č. a před koncovkami se souhláskou přechází na kmen ahas- (ahaḥ, ahobhyām, ahobhiḥ, ahaḥsu), v ostatních pádech na ahan- / ahn- (ahnā, ahne, ahnaḥ, ahāni).',
    forms: () => [
      [['ah', 'aḥ'], ['ah', 'nī (ahanī)'], ['ah', 'āni']],
      [['ah', 'aḥ'], ['ah', 'nī (ahanī)'], ['ah', 'āni']],
      [['ah', 'nā'], ['ah', 'obhyām'], ['ah', 'obhiḥ']],
      [['ah', 'ne'], ['ah', 'obhyām'], ['ah', 'obhyaḥ']],
      [['ah', 'naḥ'], ['ah', 'obhyām'], ['ah', 'obhyaḥ']],
      [['ah', 'naḥ'], ['ah', 'noḥ'], ['ah', 'nām']],
      [['ah', 'ni (ahani)'], ['ah', 'noḥ'], ['ah', 'aḥsu']],
      [['ah', 'aḥ'], ['ah', 'nī (ahanī)'], ['ah', 'āni']],
    ],
    defaultWord: 'ahan',
  },
  {
    id: 'svan',
    group: 'halanta',
    label: 'śvan (samprasāraṇa -an, m. · pes)',
    deva: 'श्वन्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'śvan (pes — śvā, śvānau, śunaḥ, śunā)',
    note: 'Klasický Pāṇiniho vzor s hláskovou změnou samprasāraṇa (va → u, Pāṇini 6.4.133): silné pády śvā / śvānau / śvānam, slabé pády śunaḥ / śunā / śune / śuni.',
    forms: () => [
      [['śv', 'ā'], ['śv', 'ānau'], ['śv', 'ānaḥ']],
      [['śv', 'ānam'], ['śv', 'ānau'], ['śun', 'aḥ']],
      [['śun', 'ā'], ['śva', 'bhyām'], ['śva', 'bhiḥ']],
      [['śun', 'e'], ['śva', 'bhyām'], ['śva', 'bhyaḥ']],
      [['śun', 'aḥ'], ['śva', 'bhyām'], ['śva', 'bhyaḥ']],
      [['śun', 'aḥ'], ['śun', 'oḥ'], ['śun', 'ām']],
      [['śun', 'i'], ['śun', 'oḥ'], ['śva', 'su']],
      [['śv', 'an'], ['śv', 'ānau'], ['śv', 'ānaḥ']],
    ],
    defaultWord: 'śvan',
  },
  {
    id: 'yuvan',
    group: 'halanta',
    label: 'yuvan (samprasāraṇa -an, m. · mladík)',
    deva: 'युवन्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'yuvan (mladík, mladý — yuvā, yūnaḥ, yūnā)',
    note: 'Nepravidelný kmen yuvan („mladý, mladík“): v nejslabších pádech se -uva- stahuje samprasāraṇou na dlouhé -ū- (yūnaḥ, yūnā, yūne, yūni, yūnām).',
    forms: () => [
      [['yuv', 'ā'], ['yuv', 'ānau'], ['yuv', 'ānaḥ']],
      [['yuv', 'ānam'], ['yuv', 'ānau'], ['yūn', 'aḥ']],
      [['yūn', 'ā'], ['yuva', 'bhyām'], ['yuva', 'bhiḥ']],
      [['yūn', 'e'], ['yuva', 'bhyām'], ['yuva', 'bhyaḥ']],
      [['yūn', 'aḥ'], ['yuva', 'bhyām'], ['yuva', 'bhyaḥ']],
      [['yūn', 'aḥ'], ['yūn', 'oḥ'], ['yūn', 'ām']],
      [['yūn', 'i'], ['yūn', 'oḥ'], ['yuva', 'su']],
      [['yuv', 'an'], ['yuv', 'ānau'], ['yuv', 'ānaḥ']],
    ],
    defaultWord: 'yuvan',
  },
  {
    id: 'maghavan',
    group: 'halanta',
    label: 'maghavan (samprasāraṇa -an, m. · Indra)',
    deva: 'मघवन्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'maghavan (Štědrý, přízvisko boha Indry — maghavā, maghonaḥ, maghonā)',
    note: 'Klasické védské jméno Indry (Pāṇini 6.4.128): ve slabých samohláskových pádech nastává samprasāraṇa a stažení -ava- → -o- (maghonaḥ, maghonā, maghone, maghoni, maghonām)!',
    forms: () => [
      [['maghav', 'ā'], ['maghav', 'ānau'], ['maghav', 'ānaḥ']],
      [['maghav', 'ānam'], ['maghav', 'ānau'], ['maghon', 'aḥ']],
      [['maghon', 'ā'], ['maghava', 'bhyām'], ['maghava', 'bhiḥ']],
      [['maghon', 'e'], ['maghava', 'bhyām'], ['maghava', 'bhyaḥ']],
      [['maghon', 'aḥ'], ['maghava', 'bhyām'], ['maghava', 'bhyaḥ']],
      [['maghon', 'aḥ'], ['maghon', 'oḥ'], ['maghon', 'ām']],
      [['maghon', 'i'], ['maghon', 'oḥ'], ['maghava', 'su']],
      [['maghav', 'an'], ['maghav', 'ānau'], ['maghav', 'ānaḥ']],
    ],
    defaultWord: 'maghavan',
  },
  {
    id: 'as-n',
    group: 'halanta',
    label: 'manas (-as, střední)',
    deva: 'मनस्',
    stemEnd: 'as',
    gender: 'neutrum',
    customizable: true,
    examples: 'manas, tapas, tejas, tamas, rajas, cetas, vacas, namas',
    note: 'Vzor pro manas (mysl), tapas, tamas, rajas, tejas. Instrumentál manasā („myslí“), lokativ manasi („v mysli“), mn. č. manāṃsi.',
    forms: (b) => [
      [[b, 'aḥ'], [b, 'asī'], [b, 'āṃsi']],
      [[b, 'aḥ'], [b, 'asī'], [b, 'āṃsi']],
      [[b, 'asā'], [b, 'obhyām'], [b, 'obhiḥ']],
      [[b, 'ase'], [b, 'obhyām'], [b, 'obhyaḥ']],
      [[b, 'asaḥ'], [b, 'obhyām'], [b, 'obhyaḥ']],
      [[b, 'asaḥ'], [b, 'asoḥ'], [b, 'asām']],
      [[b, 'asi'], [b, 'asoḥ'], [b, 'aḥsu']],
      [[b, 'aḥ'], [b, 'asī'], [b, 'āṃsi']],
    ],
    defaultWord: 'manas',
  },
  {
    id: 'as-m',
    group: 'halanta',
    label: 'vedhas / candramas (-as, m./f.)',
    deva: 'वेधस्',
    stemEnd: 'as',
    gender: 'm./f.',
    customizable: true,
    examples: 'vedhas, candramas, sumanas, durmanas, āṅgiras, apsaras, uṣas',
    note: 'Mužská a ženská jména (a bahuvrīhi složeniny jako sumanas) na -as: 1. pád j. č. má dlouhé -āḥ (vedhāḥ, candramāḥ, sumanāḥ), oslovení krátké -aḥ (vedhaḥ).',
    forms: (b) => [
      [[b, 'āḥ'], [b, 'asau'], [b, 'asaḥ']],
      [[b, 'asam'], [b, 'asau'], [b, 'asaḥ']],
      [[b, 'asā'], [b, 'obhyām'], [b, 'obhiḥ']],
      [[b, 'ase'], [b, 'obhyām'], [b, 'obhyaḥ']],
      [[b, 'asaḥ'], [b, 'obhyām'], [b, 'obhyaḥ']],
      [[b, 'asaḥ'], [b, 'asoḥ'], [b, 'asām']],
      [[b, 'asi'], [b, 'asoḥ'], [b, 'aḥsu']],
      [[b, 'aḥ'], [b, 'asau'], [b, 'asaḥ']],
    ],
    defaultWord: 'vedhas',
  },
  {
    id: 'iyas-m',
    group: 'halanta',
    label: 'śreyas / garīyas (-īyas komparativ, m.)',
    deva: 'श्रेयस्',
    stemEnd: 'as',
    gender: 'maskulinum',
    customizable: true,
    examples: 'śreyas, garīyas, jyāyas, bhūyas, kanīyas, laghīyas',
    note: '2. stupeň přídavných jmen (komparativ na -īyas / -yas, např. śreyas = lepší/blahodárnější v BG 3.35 a Kaṭha-upaniṣadě!): v silných pádech má vsuvku -ṃ- a dlouhé -ā- (śreyān, śreyāṃsau, śreyāṃsaḥ, śreyāṃsam).',
    forms: (b) => [
      [[b, 'ān'], [b, 'āṃsau'], [b, 'āṃsaḥ']],
      [[b, 'āṃsam'], [b, 'āṃsau'], [b, 'asaḥ']],
      [[b, 'asā'], [b, 'obhyām'], [b, 'obhiḥ']],
      [[b, 'ase'], [b, 'obhyām'], [b, 'obhyaḥ']],
      [[b, 'asaḥ'], [b, 'obhyām'], [b, 'obhyaḥ']],
      [[b, 'asaḥ'], [b, 'asoḥ'], [b, 'asām']],
      [[b, 'asi'], [b, 'asoḥ'], [b, 'aḥsu']],
      [[b, 'an'], [b, 'āṃsau'], [b, 'āṃsaḥ']],
    ],
    defaultWord: 'śreyas',
  },
  {
    id: 'is-n',
    group: 'halanta',
    label: 'havis (-is, střední)',
    deva: 'हविस्',
    stemEnd: 'is',
    gender: 'neutrum',
    customizable: true,
    examples: 'havis, jyotis, sarpis, arcis',
    note: 'Střední rod na -is (havis = obětina, jyotis = světlo/zář v Bṛhadāraṇyace): po -i- se podle pravidla ruki mění s → ṣ (haviṣā, jyotiṣā, jyotīṃṣi) a před bh- na -r- (jyotirbhiḥ).',
    forms: (b) => [
      [[b, 'iḥ'], [b, 'iṣī'], [b, 'īṃṣi']],
      [[b, 'iḥ'], [b, 'iṣī'], [b, 'īṃṣi']],
      [[b, 'iṣā'], [b, 'irbhyām'], [b, 'irbhiḥ']],
      [[b, 'iṣe'], [b, 'irbhyām'], [b, 'irbhyaḥ']],
      [[b, 'iṣaḥ'], [b, 'irbhyām'], [b, 'irbhyaḥ']],
      [[b, 'iṣaḥ'], [b, 'iṣoḥ'], [b, 'iṣām']],
      [[b, 'iṣi'], [b, 'iṣoḥ'], [b, 'iḥṣu']],
      [[b, 'iḥ'], [b, 'iṣī'], [b, 'īṃṣi']],
    ],
    defaultWord: 'havis',
  },
  {
    id: 'is-f',
    group: 'halanta',
    label: 'āśis (-is s dloužením, ženský · požehnání)',
    deva: 'आशिस्',
    stemEnd: 'is',
    gender: 'femininum',
    customizable: true,
    examples: 'āśis',
    note: 'Ženský kmen na -is (āśis = požehnání, Pāṇini 8.2.76): v 1. p. j. č. a před souhláskou se -i- prodlužuje na dlouhé -ī- (āśīḥ, āśīrbhyām, āśīrbhiḥ, āśīḥṣu), před samohláskou se -s- mění na -ṣ- (āśiṣau, āśiṣā).',
    forms: (b) => [
      [[b, 'īḥ'], [b, 'iṣau'], [b, 'iṣaḥ']],
      [[b, 'iṣam'], [b, 'iṣau'], [b, 'iṣaḥ']],
      [[b, 'iṣā'], [b, 'īrbhyām'], [b, 'īrbhiḥ']],
      [[b, 'iṣe'], [b, 'īrbhyām'], [b, 'īrbhyaḥ']],
      [[b, 'iṣaḥ'], [b, 'īrbhyām'], [b, 'īrbhyaḥ']],
      [[b, 'iṣaḥ'], [b, 'iṣoḥ'], [b, 'iṣām']],
      [[b, 'iṣi'], [b, 'iṣoḥ'], [b, 'īḥṣu']],
      [[b, 'īḥ'], [b, 'iṣau'], [b, 'iṣaḥ']],
    ],
    defaultWord: 'āśis',
  },
  {
    id: 'ir-f',
    group: 'halanta',
    label: 'gīr / gir (-ir s dloužením, ženský · řeč)',
    deva: 'गिर्',
    stemEnd: 'ir',
    gender: 'femininum',
    customizable: true,
    examples: 'gir, gīr',
    note: 'Souhláskový kmen na -ir (gir = řeč, hlas, chvalozpěv, Pāṇini 8.2.76): na konci slova a před souhláskou se samohláska dlouží na -ī- (gīḥ, gīrbhyām, gīrbhiḥ, gīrṣu), před samohláskou zůstává krátká (girau, girā, giri).',
    forms: (b) => {
      const p = b === 'gī' ? 'g' : b || 'g';
      return [
        [[p, 'īḥ'], [p, 'irau'], [p, 'iraḥ']],
        [[p, 'iram'], [p, 'irau'], [p, 'iraḥ']],
        [[p, 'irā'], [p, 'īrbhyām'], [p, 'īrbhiḥ']],
        [[p, 'ire'], [p, 'īrbhyām'], [p, 'īrbhyaḥ']],
        [[p, 'iraḥ'], [p, 'īrbhyām'], [p, 'īrbhyaḥ']],
        [[p, 'iraḥ'], [p, 'iroḥ'], [p, 'irām']],
        [[p, 'iri'], [p, 'iroḥ'], [p, 'īrṣu']],
        [[p, 'īḥ'], [p, 'irau'], [p, 'iraḥ']],
      ];
    },
    defaultWord: 'gir',
  },
  {
    id: 'ur-f',
    group: 'halanta',
    label: 'dhūr / dhur / pur (-ur s dloužením, f.)',
    deva: 'धुर्',
    stemEnd: 'ur',
    gender: 'femininum',
    customizable: true,
    examples: 'dhur, pur',
    note: 'Souhláskové kmeny na -ur (dhur = jho/břemeno, pur = město/pevnost, Pāṇini 8.2.76): v 1. p. j. č. a před souhláskou se -u- dlouží na -ū- (dhūḥ, dhūrbhiḥ, dhūrṣu; pūḥ, pūrbhiḥ, pūrṣu), před samohláskou zůstává krátké (dhurā, purā).',
    forms: (b) => {
      const p = b === 'dhū' ? 'dh' : b === 'pū' ? 'p' : b || 'dh';
      return [
        [[p, 'ūḥ'], [p, 'urau'], [p, 'uraḥ']],
        [[p, 'uram'], [p, 'urau'], [p, 'uraḥ']],
        [[p, 'urā'], [p, 'ūrbhyām'], [p, 'ūrbhiḥ']],
        [[p, 'ure'], [p, 'ūrbhyām'], [p, 'ūrbhyaḥ']],
        [[p, 'uraḥ'], [p, 'ūrbhyām'], [p, 'ūrbhyaḥ']],
        [[p, 'uraḥ'], [p, 'uroḥ'], [p, 'urām']],
        [[p, 'uri'], [p, 'uroḥ'], [p, 'ūrṣu']],
        [[p, 'ūḥ'], [p, 'urau'], [p, 'uraḥ']],
      ];
    },
    defaultWord: 'dhur',
  },
  {
    id: 'us-n',
    group: 'halanta',
    label: 'cakṣus (-us, střední)',
    deva: 'चक्षुस्',
    stemEnd: 'us',
    gender: 'neutrum',
    customizable: true,
    examples: 'cakṣus, āyus, vapus, dhanus, yajus',
    note: 'Střední rod na -us (cakṣus = zrak/oko, āyus = životní věk, yajus = obětní formule): po -u- se s mění na ṣ (cakṣuṣā, cakṣuṣi, cakṣūṃṣi) a před bh- na -r- (cakṣurbhiḥ).',
    forms: (b) => [
      [[b, 'uḥ'], [b, 'uṣī'], [b, 'ūṃṣi']],
      [[b, 'uḥ'], [b, 'uṣī'], [b, 'ūṃṣi']],
      [[b, 'uṣā'], [b, 'urbhyām'], [b, 'urbhiḥ']],
      [[b, 'uṣe'], [b, 'urbhyām'], [b, 'urbhyaḥ']],
      [[b, 'uṣaḥ'], [b, 'urbhyām'], [b, 'urbhyaḥ']],
      [[b, 'uṣaḥ'], [b, 'uṣoḥ'], [b, 'uṣām']],
      [[b, 'uṣi'], [b, 'uṣoḥ'], [b, 'uḥṣu']],
      [[b, 'uḥ'], [b, 'uṣī'], [b, 'ūṃṣi']],
    ],
    defaultWord: 'cakṣus',
  },
  {
    id: 'in-m',
    group: 'halanta',
    label: 'yogin / sākṣin (-in, mužský)',
    deva: 'योगिन्',
    stemEnd: 'in',
    gender: 'maskulinum',
    customizable: true,
    examples: 'yogin, sākṣin, jñānin, sannyāsin, dehin, prāṇin, antaryāmin, dvipāyin',
    note: 'Vzor pro sākṣī (Svědek), yogī (jogín), jñānī (mudrc), dehin (vtělený). 1. pád j. č. má dlouhé -ī bez -n.',
    forms: (b, n = 'n') => [
      [[b, 'ī'], [b, 'i' + n + 'au'], [b, 'i' + n + 'aḥ']],
      [[b, 'i' + n + 'am'], [b, 'i' + n + 'au'], [b, 'i' + n + 'aḥ']],
      [[b, 'i' + n + 'ā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'i' + n + 'e'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'i' + n + 'aḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'i' + n + 'aḥ'], [b, 'i' + n + 'oḥ'], [b, 'i' + n + 'ām']],
      [[b, 'i' + n + 'i'], [b, 'i' + n + 'oḥ'], [b, 'iṣu']],
      [[b, 'in'], [b, 'i' + n + 'au'], [b, 'i' + n + 'aḥ']],
    ],
    defaultWord: 'yogin',
  },
  {
    id: 'in-n',
    group: 'halanta',
    label: 'prāṇin / dhanin (-in, střední)',
    deva: 'प्राणिन्',
    stemEnd: 'in',
    gender: 'neutrum',
    customizable: true,
    examples: 'prāṇin, dhanin, karmaphalin, kāmin',
    note: 'Střední rod přídavných a podstatných jmen na -in: v 1. a 2. pádě má tvary -i / -inī / -īni, v ostatních pádech se shoduje s mužským vzorem yogin.',
    forms: (b, n = 'n') => [
      [[b, 'i'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
      [[b, 'i'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
      [[b, 'i' + n + 'ā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'i' + n + 'e'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'i' + n + 'aḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'i' + n + 'aḥ'], [b, 'i' + n + 'oḥ'], [b, 'i' + n + 'ām']],
      [[b, 'i' + n + 'i'], [b, 'i' + n + 'oḥ'], [b, 'iṣu']],
      [[b, 'i (' + b + 'in)'], [b, 'i' + n + 'ī'], [b, 'ī' + n + 'i']],
    ],
    defaultWord: 'prāṇin',
  },
  {
    id: 'pathin',
    group: 'halanta',
    label: 'pathin (nepravid. mužský · cesta)',
    deva: 'पथिन्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'pathin (cesta, stezka — panthāḥ, pathā, pathi)',
    note: 'Nepravidelný kmen pathin („cesta“ — Pāṇini 7.1.85–88): střídá tři podoby kmene — panthān- (panthāḥ, panthānau, panthānaḥ, panthānam), path- (pathaḥ, pathā, pathe, pathi) a pathi- (pathibhiḥ, pathiṣu).',
    forms: () => [
      [['panth', 'āḥ'], ['panth', 'ānau'], ['panth', 'ānaḥ']],
      [['panth', 'ānam'], ['panth', 'ānau'], ['path', 'aḥ']],
      [['path', 'ā'], ['pathi', 'bhyām'], ['pathi', 'bhiḥ']],
      [['path', 'e'], ['pathi', 'bhyām'], ['pathi', 'bhyaḥ']],
      [['path', 'aḥ'], ['pathi', 'bhyām'], ['pathi', 'bhyaḥ']],
      [['path', 'aḥ'], ['path', 'oḥ'], ['path', 'ām']],
      [['path', 'i'], ['path', 'oḥ'], ['pathi', 'ṣu']],
      [['panth', 'āḥ'], ['panth', 'ānau'], ['panth', 'ānaḥ']],
    ],
    defaultWord: 'pathin',
  },
  {
    id: 'vat-m',
    group: 'halanta',
    label: 'bhagavat / śrīmat (-vat/-mat, mužský)',
    deva: 'भगवत्',
    stemEnd: 'at',
    gender: 'maskulinum',
    customizable: true,
    examples: 'bhagavat, ātmavat, śrīmat, buddhimat, dhīmat, hanumat',
    note: 'Přivlastňovací přípona -vat / -mat („mající co“): 1. pád j. č. má dlouhé -ān (bhagavān, śrīmān, buddhimān), oslovení krátké -an (bhagavan). Funguje pro kmeny na -vat i -mat!',
    forms: (b) => [
      [[b, 'ān'], [b, 'antau'], [b, 'antaḥ']],
      [[b, 'antam'], [b, 'antau'], [b, 'ataḥ']],
      [[b, 'atā'], [b, 'adbhyām'], [b, 'adbhiḥ']],
      [[b, 'ate'], [b, 'adbhyām'], [b, 'adbhyaḥ']],
      [[b, 'ataḥ'], [b, 'adbhyām'], [b, 'adbhyaḥ']],
      [[b, 'ataḥ'], [b, 'atoḥ'], [b, 'atām']],
      [[b, 'ati'], [b, 'atoḥ'], [b, 'atsu']],
      [[b, 'an'], [b, 'antau'], [b, 'antaḥ']],
    ],
    defaultWord: 'bhagavat',
  },
  {
    id: 'at-m',
    group: 'halanta',
    label: 'sat / gacchat (-at příčestí, mužský)',
    deva: 'सत्',
    stemEnd: 'at',
    gender: 'maskulinum',
    customizable: true,
    examples: 'sat, bhavat, gacchat, paśyat, jānat, tiṣṭhat',
    note: 'Příčestí přítomné činné (śatṛ) na -at / -ant (sat = jsoucí, moudrý; gacchat = jdoucí): na rozdíl od bhagavat má v 1. pádě j. č. krátké -an (san, gacchan, paśyan).',
    forms: (b) => [
      [[b, 'an'], [b, 'antau'], [b, 'antaḥ']],
      [[b, 'antam'], [b, 'antau'], [b, 'ataḥ']],
      [[b, 'atā'], [b, 'adbhyām'], [b, 'adbhiḥ']],
      [[b, 'ate'], [b, 'adbhyām'], [b, 'adbhyaḥ']],
      [[b, 'ataḥ'], [b, 'adbhyām'], [b, 'adbhyaḥ']],
      [[b, 'ataḥ'], [b, 'atoḥ'], [b, 'atām']],
      [[b, 'ati'], [b, 'atoḥ'], [b, 'atsu']],
      [[b, 'an'], [b, 'antau'], [b, 'antaḥ']],
    ],
    defaultWord: 'sat',
  },
  {
    id: 'mahat',
    group: 'halanta',
    label: 'mahat (-at nepravid., mužský · velký)',
    deva: 'महत्',
    stemEnd: 'at',
    gender: 'maskulinum',
    customizable: false,
    examples: 'mahat (velký — mahān, mahāntau, mahāntaḥ, mahatā)',
    note: 'Nepravidelné přídavné jméno mahat („velký“, v sánkhji kosmický intelekt): na rozdíl od bhagavat má dlouhé -ā- ve všech pěti silných pádech (mahān, mahāntau, mahāntaḥ, mahāntam)!',
    forms: () => [
      [['mah', 'ān'], ['mah', 'āntau'], ['mah', 'āntaḥ']],
      [['mah', 'āntam'], ['mah', 'āntau'], ['mah', 'ataḥ']],
      [['mah', 'atā'], ['mah', 'adbhyām'], ['mah', 'adbhiḥ']],
      [['mah', 'ate'], ['mah', 'adbhyām'], ['mah', 'adbhyaḥ']],
      [['mah', 'ataḥ'], ['mah', 'adbhyām'], ['mah', 'adbhyaḥ']],
      [['mah', 'ataḥ'], ['mah', 'atoḥ'], ['mah', 'atām']],
      [['mah', 'ati'], ['mah', 'atoḥ'], ['mah', 'atsu']],
      [['mah', 'an'], ['mah', 'āntau'], ['mah', 'āntaḥ']],
    ],
    defaultWord: 'mahat',
  },
  {
    id: 'bhavat',
    group: 'halanta',
    label: 'bhavat (uctivé „Vy“, mužský)',
    deva: 'भवत्',
    stemEnd: 'at',
    gender: 'maskulinum',
    customizable: false,
    examples: 'bhavat (uctivé Vy — bhavān, bhavantau, bhavantaḥ, bhavatā; ž. r. bhavatī)',
    note: 'Uctivé oslovení „Vy / Vaše ctihodnost“ (Pāṇini 6.4.14): pojí se se slovesem ve 3. osobě! V 1. p. j. č. má dlouhé -ān (bhavān), oslovení bhavan nebo bhoḥ (ženský rod bhavatī jde podle devī).',
    forms: () => [
      [['bhav', 'ān'], ['bhav', 'antau'], ['bhav', 'antaḥ']],
      [['bhav', 'antam'], ['bhav', 'antau'], ['bhav', 'ataḥ']],
      [['bhav', 'atā'], ['bhav', 'adbhyām'], ['bhav', 'adbhiḥ']],
      [['bhav', 'ate'], ['bhav', 'adbhyām'], ['bhav', 'adbhyaḥ']],
      [['bhav', 'ataḥ'], ['bhav', 'adbhyām'], ['bhav', 'adbhyaḥ']],
      [['bhav', 'ataḥ'], ['bhav', 'atoḥ'], ['bhav', 'atām']],
      [['bhav', 'ati'], ['bhav', 'atoḥ'], ['bhav', 'atsu']],
      [['bhav', 'an (bhoḥ)'], ['bhav', 'antau'], ['bhav', 'antaḥ']],
    ],
    defaultWord: 'bhavat',
  },
  {
    id: 'dadat',
    group: 'halanta',
    label: 'dadat (příčestí 3. tř. bez -n-, m.)',
    deva: 'ददत्',
    stemEnd: 'at',
    gender: 'maskulinum',
    customizable: true,
    examples: 'dadat, dadhat, juhvat, jakṣat, śāsat, bibhrat',
    note: 'Příčestí přítomná reduplikované 3. slovesné třídy (dadat = dávající, dadhat = kladoucí, Pāṇini 7.1.78): v silných pádech NEMÁ vsuvku -n- (dadat, dadatau, dadataḥ, dadatam — nikoli *dadan)!',
    forms: (b) => [
      [[b, 'at'], [b, 'atau'], [b, 'ataḥ']],
      [[b, 'atam'], [b, 'atau'], [b, 'ataḥ']],
      [[b, 'atā'], [b, 'adbhyām'], [b, 'adbhiḥ']],
      [[b, 'ate'], [b, 'adbhyām'], [b, 'adbhyaḥ']],
      [[b, 'ataḥ'], [b, 'adbhyām'], [b, 'adbhyaḥ']],
      [[b, 'ataḥ'], [b, 'atoḥ'], [b, 'atām']],
      [[b, 'ati'], [b, 'atoḥ'], [b, 'atsu']],
      [[b, 'at'], [b, 'atau'], [b, 'ataḥ']],
    ],
    defaultWord: 'dadat',
  },
  {
    id: 't-m',
    group: 'halanta',
    label: 'marut / bhūbhṛt (-t pravid., mužský)',
    deva: 'मरुत्',
    stemEnd: 't',
    gender: 'maskulinum',
    customizable: true,
    examples: 'marut, bhūbhṛt, sarit, vidyut, ṛtvij',
    note: 'Pravidelné souhláskové kmeny na -t (marut = vítr/Marut, bhūbhṛt = král/hora, sarit = řeka, vidyut = blesk): bez zesílení kmene, před bh- se -t mění na -d- (marudbhiḥ).',
    forms: (b) => [
      [[b, 't'], [b, 'tau'], [b, 'taḥ']],
      [[b, 'tam'], [b, 'tau'], [b, 'taḥ']],
      [[b, 'tā'], [b, 'dbhyām'], [b, 'dbhiḥ']],
      [[b, 'te'], [b, 'dbhyām'], [b, 'dbhyaḥ']],
      [[b, 'taḥ'], [b, 'dbhyām'], [b, 'dbhyaḥ']],
      [[b, 'taḥ'], [b, 'toḥ'], [b, 'tām']],
      [[b, 'ti'], [b, 'toḥ'], [b, 'tsu']],
      [[b, 't'], [b, 'tau'], [b, 'taḥ']],
    ],
    defaultWord: 'marut',
  },
  {
    id: 't-n',
    group: 'halanta',
    label: 'jagat (-t, střední · svět)',
    deva: 'जगत्',
    stemEnd: 't',
    gender: 'neutrum',
    customizable: true,
    examples: 'jagat, sat, mahat, bṛhat',
    note: 'Klíčový souhláskový vzor pro jagat (vesmír, proměnlivý svět) a sat (Jsoucno): 1. p. mn. č. jaganti, instrumentál jagatā, ablativ/genitiv jagataḥ, před bh- se t mění na znělé d (jagadbhiḥ).',
    forms: (b) => [
      [[b, 't'], [b, 'tī'], [b, 'nti']],
      [[b, 't'], [b, 'tī'], [b, 'nti']],
      [[b, 'tā'], [b, 'dbhyām'], [b, 'dbhiḥ']],
      [[b, 'te'], [b, 'dbhyām'], [b, 'dbhyaḥ']],
      [[b, 'taḥ'], [b, 'dbhyām'], [b, 'dbhyaḥ']],
      [[b, 'taḥ'], [b, 'toḥ'], [b, 'tām']],
      [[b, 'ti'], [b, 'toḥ'], [b, 'tsu']],
      [[b, 't'], [b, 'tī'], [b, 'nti']],
    ],
    defaultWord: 'jagat',
  },
  {
    id: 'yakrt',
    group: 'halanta',
    label: 'yakṛt / śakṛt (-t/-an nepravid., střední)',
    deva: 'यकृत्',
    stemEnd: 'ṛt',
    gender: 'neutrum',
    customizable: true,
    examples: 'yakṛt, śakṛt',
    note: 'Starobylý heteroklitický kmen na -ṛt / -an (yakṛt = játra, Pāṇini 6.1.63): v 1.–2. p. má kmen yakṛt-, od 3. p. přechází na kmen yakan- (yaknā, yakne, yaknaḥ, yakni, yakabhiḥ, yakasu).',
    forms: (b) => [
      [[b, 'ṛt'], [b, 'ṛtī'], [b, 'ṛnti']],
      [[b, 'ṛt'], [b, 'ṛtī'], [b, 'ṛnti']],
      [[b, 'nā'], [b, 'abhyām'], [b, 'abhiḥ']],
      [[b, 'ne'], [b, 'abhyām'], [b, 'abhyaḥ']],
      [[b, 'naḥ'], [b, 'abhyām'], [b, 'abhyaḥ']],
      [[b, 'naḥ'], [b, 'noḥ'], [b, 'nām']],
      [[b, 'ni (' + b + 'ani)'], [b, 'noḥ'], [b, 'asu']],
      [[b, 'ṛt'], [b, 'ṛtī'], [b, 'ṛnti']],
    ],
    defaultWord: 'yakṛt',
  },
  {
    id: 'pad',
    group: 'halanta',
    label: 'pad (-d s dloužením, mužský · noha)',
    deva: 'पद्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'pad (noha, stopa, krok — pāt, pādau, pādaḥ, padā, padbhiḥ, patsu)',
    note: 'Klasický vzor s prodlužováním kmenové samohlásky v silných pádech (Pāṇini 6.4.130): pāt, pādau, pādaḥ, pādam — ve slabých pádech krátké a (padaḥ, padā, pade, padi, padbhiḥ, patsu).',
    forms: () => [
      [['p', 'āt'], ['p', 'ādau'], ['p', 'ādaḥ']],
      [['p', 'ādam'], ['p', 'ādau'], ['p', 'adaḥ']],
      [['p', 'adā'], ['p', 'adbhyām'], ['p', 'adbhiḥ']],
      [['p', 'ade'], ['p', 'adbhyām'], ['p', 'adbhyaḥ']],
      [['p', 'adaḥ'], ['p', 'adbhyām'], ['p', 'adbhyaḥ']],
      [['p', 'adaḥ'], ['p', 'adoḥ'], ['p', 'adām']],
      [['p', 'adi'], ['p', 'adoḥ'], ['p', 'atsu']],
      [['p', 'āt'], ['p', 'ādau'], ['p', 'ādaḥ']],
    ],
    defaultWord: 'pad',
  },
  {
    id: 'd-f',
    group: 'halanta',
    label: 'upaniṣad / sampad (-d, ženský)',
    deva: 'उपनिषद्',
    stemEnd: 'd',
    gender: 'femininum',
    customizable: true,
    examples: 'upaniṣad, sampad, āpad, vipād, śarad, hṛd',
    note: 'Souhláskové kmeny na -d (upaniṣad = Upanišada, sampad = duchovní poklad/ctnost): v 1. pádě j. č. a před -su se -d mění na neznělé -t (upaniṣat, upaniṣatsu).',
    forms: (b) => [
      [[b, 't'], [b, 'dau'], [b, 'daḥ']],
      [[b, 'dam'], [b, 'dau'], [b, 'daḥ']],
      [[b, 'dā'], [b, 'dbhyām'], [b, 'dbhiḥ']],
      [[b, 'de'], [b, 'dbhyām'], [b, 'dbhyaḥ']],
      [[b, 'daḥ'], [b, 'dbhyām'], [b, 'dbhyaḥ']],
      [[b, 'daḥ'], [b, 'doḥ'], [b, 'dām']],
      [[b, 'di'], [b, 'doḥ'], [b, 'tsu']],
      [[b, 't'], [b, 'dau'], [b, 'daḥ']],
    ],
    defaultWord: 'upaniṣad',
  },
  {
    id: 'c-f',
    group: 'halanta',
    label: 'vāc / ṛc (-c → k/g, ženský)',
    deva: 'वाच्',
    stemEnd: 'c',
    gender: 'femininum',
    customizable: true,
    examples: 'vāc, ṛc, tvac, sruc',
    note: 'Palatální souhláskový vzor na -c (vāc = řeč/slovo, ṛc = rgvédský verš): v 1. pádě j. č. se -c mění na velární -k (vāk, ṛk), před bh- na -g- (vāgbhiḥ, ṛgbhiḥ) a v 7. p. mn. č. na -kṣu (vākṣu, ṛkṣu).',
    forms: (b) => [
      [[b, 'k'], [b, 'cau'], [b, 'caḥ']],
      [[b, 'cam'], [b, 'cau'], [b, 'caḥ']],
      [[b, 'cā'], [b, 'gbhyām'], [b, 'gbhiḥ']],
      [[b, 'ce'], [b, 'gbhyām'], [b, 'gbhyaḥ']],
      [[b, 'caḥ'], [b, 'gbhyām'], [b, 'gbhyaḥ']],
      [[b, 'caḥ'], [b, 'coḥ'], [b, 'cām']],
      [[b, 'ci'], [b, 'coḥ'], [b, 'kṣu']],
      [[b, 'k'], [b, 'cau'], [b, 'caḥ']],
    ],
    defaultWord: 'vāc',
  },
  {
    id: 'pratyac',
    group: 'halanta',
    label: 'pratyac / pratyañc (-añc, m. · vnitřní)',
    deva: 'प्रत्यञ्च्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'pratyac (obrácený dovnitř — základ pratyagātman v advaitě! pratyaṅ, pratīcā, pratyagbhiḥ)',
    note: 'Klíčové směrové jméno v advaita-védántě (pratyac = „vnitřní, obrácený k Já“, Pāṇini 6.3.138): silný kmen pratyañc- (pratyaṅ, pratyañcau, pratyañcaḥ), slabý samohláskový pratīc- (pratīcaḥ, pratīcā, pratīci), střední pratyak-/pratyag- (pratyagbhiḥ, pratyakṣu)!',
    forms: () => [
      [['pratya', 'ṅ'], ['pratyañc', 'au'], ['pratyañc', 'aḥ']],
      [['pratyañc', 'am'], ['pratyañc', 'au'], ['pratīc', 'aḥ']],
      [['pratīc', 'ā'], ['pratyag', 'bhyām'], ['pratyag', 'bhiḥ']],
      [['pratīc', 'e'], ['pratyag', 'bhyām'], ['pratyag', 'bhyaḥ']],
      [['pratīc', 'aḥ'], ['pratyag', 'bhyām'], ['pratyag', 'bhyaḥ']],
      [['pratīc', 'aḥ'], ['pratīc', 'oḥ'], ['pratīc', 'ām']],
      [['pratīc', 'i'], ['pratīc', 'oḥ'], ['pratyak', 'ṣu']],
      [['pratya', 'ṅ'], ['pratyañc', 'au'], ['pratyañc', 'aḥ']],
    ],
    defaultWord: 'pratyac',
  },
  {
    id: 'pranc',
    group: 'halanta',
    label: 'prāñc / prāc (-añc, m. · východní)',
    deva: 'प्राञ्च्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'prāñc (východní, přední, dávný — prāṅ, prāñcau, prācaḥ, prācā, prāgbhiḥ)',
    note: 'Směrové jméno na -añc se dvěma stupni kmene (prāñc- / prāc-): silný prāṅ / prāñcau / prāñcaḥ, slabý prācaḥ / prācā / prāce / prāci, střední prāgbhiḥ / prākṣu (stejně avāñc = dolní).',
    forms: () => [
      [['prā', 'ṅ'], ['prāñc', 'au'], ['prāñc', 'aḥ']],
      [['prāñc', 'am'], ['prāñc', 'au'], ['prāc', 'aḥ']],
      [['prāc', 'ā'], ['prāg', 'bhyām'], ['prāg', 'bhiḥ']],
      [['prāc', 'e'], ['prāg', 'bhyām'], ['prāg', 'bhyaḥ']],
      [['prāc', 'aḥ'], ['prāg', 'bhyām'], ['prāg', 'bhyaḥ']],
      [['prāc', 'aḥ'], ['prāc', 'oḥ'], ['prāc', 'ām']],
      [['prāc', 'i'], ['prāc', 'oḥ'], ['prāk', 'ṣu']],
      [['prā', 'ṅ'], ['prāñc', 'au'], ['prāñc', 'aḥ']],
    ],
    defaultWord: 'prāñc',
  },
  {
    id: 'tiryanc',
    group: 'halanta',
    label: 'tiryañc (-añc nepravid., m. · zvíře)',
    deva: 'तिर्यञ्च्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'tiryañc (příčný, vodorovný, zvíře — tiryaṅ, tiraścaḥ, tiraścā, tiryagbhiḥ)',
    note: 'Směrové jméno tiryañc („příčný, živočich“ — v Šankarově bhāṣyi třída bytostí vedle bohů a lidí): v nejslabších pádech má zcela nepravidelný kmen tiraśc- (tiraścaḥ, tiraścā, tiraśce, tiraści)!',
    forms: () => [
      [['tirya', 'ṅ'], ['tiryañc', 'au'], ['tiryañc', 'aḥ']],
      [['tiryañc', 'am'], ['tiryañc', 'au'], ['tiraśc', 'aḥ']],
      [['tiraśc', 'ā'], ['tiryag', 'bhyām'], ['tiryag', 'bhiḥ']],
      [['tiraśc', 'e'], ['tiryag', 'bhyām'], ['tiryag', 'bhyaḥ']],
      [['tiraśc', 'aḥ'], ['tiryag', 'bhyām'], ['tiryag', 'bhyaḥ']],
      [['tiraśc', 'aḥ'], ['tiraśc', 'oḥ'], ['tiraśc', 'ām']],
      [['tiraśc', 'i'], ['tiraśc', 'oḥ'], ['tiryak', 'ṣu']],
      [['tirya', 'ṅ'], ['tiryañc', 'au'], ['tiryañc', 'aḥ']],
    ],
    defaultWord: 'tiryañc',
  },
  {
    id: 'j-k-f',
    group: 'halanta',
    label: 'sraj (-j → k/g, ženský · věnec)',
    deva: 'स्रज्',
    stemEnd: 'j',
    gender: 'femininum',
    customizable: true,
    examples: 'sraj, bhuj, yuj, ṛtvij, vaṇij',
    note: 'Palatální souhláskové kmeny na -j přecházející v velární -k / -g (sraj = věnec, ṛtvij = obětní kněz, Pāṇini 8.2.30): 1. p. srak, 3. p. srajā, před bh- sragbhiḥ, 7. p. mn. č. srakṣu.',
    forms: (b) => [
      [[b, 'k'], [b, 'jau'], [b, 'jaḥ']],
      [[b, 'jam'], [b, 'jau'], [b, 'jaḥ']],
      [[b, 'jā'], [b, 'gbhyām'], [b, 'gbhiḥ']],
      [[b, 'je'], [b, 'gbhyām'], [b, 'gbhyaḥ']],
      [[b, 'jaḥ'], [b, 'gbhyām'], [b, 'gbhyaḥ']],
      [[b, 'jaḥ'], [b, 'joḥ'], [b, 'jām']],
      [[b, 'ji'], [b, 'joḥ'], [b, 'kṣu']],
      [[b, 'k'], [b, 'jau'], [b, 'jaḥ']],
    ],
    defaultWord: 'sraj',
  },
  {
    id: 'j-t-m',
    group: 'halanta',
    label: 'samrāj / parivrāj (-j → ṭ/ḍ, mužský)',
    deva: 'सम्राज्',
    stemEnd: 'j',
    gender: 'maskulinum',
    customizable: true,
    examples: 'samrāj, parivrāj, virāj, svarāj, devayaj',
    note: 'Slavná Pāṇiniho třída kmenů na -j od kořenů √rāj, √vraj, √yaj, √sṛj (Pāṇini 8.2.36): koncové -j se mění na cerebrální -ṭ / -ḍ (samrāṭ, samrāḍbhiḥ, samrāṭsu; parivrāṭ, parivrāḍbhiḥ, parivrāṭsu)!',
    forms: (b) => [
      [[b, 'ṭ'], [b, 'jau'], [b, 'jaḥ']],
      [[b, 'jam'], [b, 'jau'], [b, 'jaḥ']],
      [[b, 'jā'], [b, 'ḍbhyām'], [b, 'ḍbhiḥ']],
      [[b, 'je'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'jaḥ'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'jaḥ'], [b, 'joḥ'], [b, 'jām']],
      [[b, 'ji'], [b, 'joḥ'], [b, 'ṭsu']],
      [[b, 'ṭ'], [b, 'jau'], [b, 'jaḥ']],
    ],
    defaultWord: 'samrāj',
  },
  {
    id: 's-f',
    group: 'halanta',
    label: 'diś / dṛś (-ś → k/g, ženský)',
    deva: 'दिश्',
    stemEnd: 'ś',
    gender: 'femininum',
    customizable: true,
    examples: 'diś, dṛś, spṛś',
    note: 'Souhláskový vzor na palatální -ś přecházející v -k / -g (diś = světová strana, dṛś = zrak/Vědomí): 1. p. dik / dṛk, před bh- digbhiḥ, 7. p. mn. č. dikṣu.',
    forms: (b) => [
      [[b, 'k'], [b, 'śau'], [b, 'śaḥ']],
      [[b, 'śam'], [b, 'śau'], [b, 'śaḥ']],
      [[b, 'śā'], [b, 'gbhyām'], [b, 'gbhiḥ']],
      [[b, 'śe'], [b, 'gbhyām'], [b, 'gbhyaḥ']],
      [[b, 'śaḥ'], [b, 'gbhyām'], [b, 'gbhyaḥ']],
      [[b, 'śaḥ'], [b, 'śoḥ'], [b, 'śām']],
      [[b, 'śi'], [b, 'śoḥ'], [b, 'kṣu']],
      [[b, 'k'], [b, 'śau'], [b, 'śaḥ']],
    ],
    defaultWord: 'diś',
  },
  {
    id: 's-t-f',
    group: 'halanta',
    label: 'viś (-ś → ṭ/ḍ, ženský/mužský · lid)',
    deva: 'विश्',
    stemEnd: 'ś',
    gender: 'femininum',
    customizable: true,
    examples: 'viś, dṛś (srov. diś)',
    note: 'Druhá Pāṇiniho třída kmenů na -ś (viś = lid/osada/vaišja, Pāṇini 8.2.36): na rozdíl od diś (dik) se koncové -ś mění na cerebrální -ṭ / -ḍ (viṭ, viḍbhyām, viḍbhiḥ, viṭsu)!',
    forms: (b) => [
      [[b, 'ṭ'], [b, 'śau'], [b, 'śaḥ']],
      [[b, 'śam'], [b, 'śau'], [b, 'śaḥ']],
      [[b, 'śā'], [b, 'ḍbhyām'], [b, 'ḍbhiḥ']],
      [[b, 'śe'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'śaḥ'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'śaḥ'], [b, 'śoḥ'], [b, 'śām']],
      [[b, 'śi'], [b, 'śoḥ'], [b, 'ṭsu']],
      [[b, 'ṭ'], [b, 'śau'], [b, 'śaḥ']],
    ],
    defaultWord: 'viś',
  },
  {
    id: 'z-t-m',
    group: 'halanta',
    label: 'dviṣ (-ṣ → ṭ/ḍ, mužský · nepřítel)',
    deva: 'द्विष्',
    stemEnd: 'ṣ',
    gender: 'maskulinum',
    customizable: true,
    examples: 'dviṣ, prāvṛṣ, tviṣ',
    note: 'Cerebrální sykavkové kmeny na -ṣ (dviṣ = nepřítel, tviṣ = záře, prāvṛṣ = období dešťů): v 1. p. j. č. a před -su přechází -ṣ na -ṭ (dviṭ, dviṭsu), před bh- na -ḍ- (dviḍbhiḥ).',
    forms: (b) => [
      [[b, 'ṭ'], [b, 'ṣau'], [b, 'ṣaḥ']],
      [[b, 'ṣam'], [b, 'ṣau'], [b, 'ṣaḥ']],
      [[b, 'ṣā'], [b, 'ḍbhyām'], [b, 'ḍbhiḥ']],
      [[b, 'ṣe'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'ṣaḥ'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'ṣaḥ'], [b, 'ṣoḥ'], [b, 'ṣām']],
      [[b, 'ṣi'], [b, 'ṣoḥ'], [b, 'ṭsu']],
      [[b, 'ṭ'], [b, 'ṣau'], [b, 'ṣaḥ']],
    ],
    defaultWord: 'dviṣ',
  },
  {
    id: 'dh-m',
    group: 'halanta',
    label: 'budh (-dh s přesunem přídechu, m./f.)',
    deva: 'बुध्',
    stemEnd: 'dh',
    gender: 'm./f.',
    customizable: false,
    examples: 'budh (probuzený, znalec — bhut, budhau, budhā, bhudbhiḥ, bhutsu)',
    note: 'Učebnicový příklad Grassmannova pravidla zpětného přesunu přídechu (Pāṇini 8.2.37): jakmile -dh ztratí přídech na konci slova nebo před bh-/s-, přídech přeskočí na počáteční b- → bh- (bhut, bhudbhyām, bhudbhiḥ, bhutsu)!',
    forms: () => [
      [['bh', 'ut'], ['budh', 'au'], ['budh', 'aḥ']],
      [['budh', 'am'], ['budh', 'au'], ['budh', 'aḥ']],
      [['budh', 'ā'], ['bhud', 'bhyām'], ['bhud', 'bhiḥ']],
      [['budh', 'e'], ['bhud', 'bhyām'], ['bhud', 'bhyaḥ']],
      [['budh', 'aḥ'], ['bhud', 'bhyām'], ['bhud', 'bhyaḥ']],
      [['budh', 'aḥ'], ['budh', 'oḥ'], ['budh', 'ām']],
      [['budh', 'i'], ['budh', 'oḥ'], ['bhut', 'su']],
      [['bh', 'ut'], ['budh', 'au'], ['budh', 'aḥ']],
    ],
    defaultWord: 'budh',
  },
  {
    id: 'bh-f',
    group: 'halanta',
    label: 'kakubh (-bh → p/b, ženský · vrchol)',
    deva: 'ककुभ्',
    stemEnd: 'bh',
    gender: 'femininum',
    customizable: true,
    examples: 'kakubh, triṣṭubh, anuṣṭubh',
    note: 'Rejtnicové (labiální) souhláskové kmeny na -bh (kakubh = vrchol/směr, anuṣṭubh a triṣṭubh = hlavní védská metra!): v 1. p. a před -su ztrácí přídech i znělost (kakup, kakupsu), před bh- na -b- (kakubbhiḥ).',
    forms: (b) => [
      [[b, 'p'], [b, 'bhau'], [b, 'bhaḥ']],
      [[b, 'bham'], [b, 'bhau'], [b, 'bhaḥ']],
      [[b, 'bhā'], [b, 'bbhyām'], [b, 'bbhiḥ']],
      [[b, 'bhe'], [b, 'bbhyām'], [b, 'bbhyaḥ']],
      [[b, 'bhaḥ'], [b, 'bbhyām'], [b, 'bbhyaḥ']],
      [[b, 'bhaḥ'], [b, 'bhoḥ'], [b, 'bhām']],
      [[b, 'bhi'], [b, 'bhoḥ'], [b, 'psu']],
      [[b, 'p'], [b, 'bhau'], [b, 'bhaḥ']],
    ],
    defaultWord: 'kakubh',
  },
  {
    id: 'h-t-m',
    group: 'halanta',
    label: 'lih (-h → ṭ/ḍ, mužský/ženský)',
    deva: 'लिह्',
    stemEnd: 'h',
    gender: 'm./f.',
    customizable: true,
    examples: 'lih, madhulih, vāh',
    note: 'Kmeny na -h přecházející podle Pāṇiniho 8.2.31 na cerebrální -ṭ / -ḍ (lih = lízající, madhulih = včela): 1. p. liṭ, před bh- liḍbhiḥ, 7. p. mn. č. liṭsu.',
    forms: (b) => [
      [[b, 'ṭ'], [b, 'hau'], [b, 'haḥ']],
      [[b, 'ham'], [b, 'hau'], [b, 'haḥ']],
      [[b, 'hā'], [b, 'ḍbhyām'], [b, 'ḍbhiḥ']],
      [[b, 'he'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'haḥ'], [b, 'ḍbhyām'], [b, 'ḍbhyaḥ']],
      [[b, 'haḥ'], [b, 'hoḥ'], [b, 'hām']],
      [[b, 'hi'], [b, 'hoḥ'], [b, 'ṭsu']],
      [[b, 'ṭ'], [b, 'hau'], [b, 'haḥ']],
    ],
    defaultWord: 'lih',
  },
  {
    id: 'h-k-f',
    group: 'halanta',
    label: 'duh (-h → k/g s přesunem přídechu, f.)',
    deva: 'दुह्',
    stemEnd: 'h',
    gender: 'femininum',
    customizable: false,
    examples: 'duh (dojící — kāmaduh = kráva plnící přání: dhuk, duhā, dhugbhiḥ, dhukṣu)',
    note: 'Kmeny na -h začínající na d- (Pāṇini 8.2.32 + 8.2.37): koncové -h se mění na -k / -g a přídech se přesouvá zpět na d- → dh- (dhuk, dhugbhyām, dhugbhiḥ, dhukṣu; ve složenině kāmadhuk)!',
    forms: () => [
      [['dh', 'uk'], ['duh', 'au'], ['duh', 'aḥ']],
      [['duh', 'am'], ['duh', 'au'], ['duh', 'aḥ']],
      [['duh', 'ā'], ['dhug', 'bhyām'], ['dhug', 'bhiḥ']],
      [['duh', 'e'], ['dhug', 'bhyām'], ['dhug', 'bhyaḥ']],
      [['duh', 'aḥ'], ['dhug', 'bhyām'], ['dhug', 'bhyaḥ']],
      [['duh', 'aḥ'], ['duh', 'oḥ'], ['duh', 'ām']],
      [['duh', 'i'], ['duh', 'oḥ'], ['dhuk', 'ṣu']],
      [['dh', 'uk'], ['duh', 'au'], ['duh', 'aḥ']],
    ],
    defaultWord: 'duh',
  },
  {
    id: 'upanah',
    group: 'halanta',
    label: 'upānah (-h → t/d, ženský · sandál)',
    deva: 'उपानह्',
    stemEnd: '',
    gender: 'femininum',
    customizable: false,
    examples: 'upānah (sandál, obuv — upānat, upānahau, upānahā, upānadbhiḥ, upānatsu)',
    note: 'Třetí Pāṇiniho třída kmenů na -h (od √nah „vázat“, Pāṇini 8.2.34): koncové -h se na konci slova a před souhláskou mění na zubné -t / -d (upānat, upānadbhyām, upānadbhiḥ, upānatsu)!',
    forms: () => [
      [['upāna', 't'], ['upānah', 'au'], ['upānah', 'aḥ']],
      [['upānah', 'am'], ['upānah', 'au'], ['upānah', 'aḥ']],
      [['upānah', 'ā'], ['upānad', 'bhyām'], ['upānad', 'bhiḥ']],
      [['upānah', 'e'], ['upānad', 'bhyām'], ['upānad', 'bhyaḥ']],
      [['upānah', 'aḥ'], ['upānad', 'bhyām'], ['upānad', 'bhyaḥ']],
      [['upānah', 'aḥ'], ['upānah', 'oḥ'], ['upānah', 'ām']],
      [['upānah', 'i'], ['upānah', 'oḥ'], ['upānat', 'su']],
      [['upāna', 't'], ['upānah', 'au'], ['upānah', 'aḥ']],
    ],
    defaultWord: 'upānah',
  },
  {
    id: 'anaduh',
    group: 'halanta',
    label: 'anaḍuh (nepravid. mužský · býk)',
    deva: 'अनडुह्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'anaḍuh (tažný býk, vůl — anaḍvān, anaḍvāhau, anaḍuhā, anaḍudbhiḥ)',
    note: 'Proslulý nepravidelný vzor ze Siddhānta-kaumudī (Pāṇini 7.1.82 + 7.1.98): v 1. p. j. č. anaḍvān, v silných pádech anaḍvāh- (anaḍvāhau, anaḍvāhaḥ, anaḍvāham), v oslovení anaḍvan, před bh- anaḍudbhiḥ!',
    forms: () => [
      [['anaḍv', 'ān'], ['anaḍvāh', 'au'], ['anaḍvāh', 'aḥ']],
      [['anaḍvāh', 'am'], ['anaḍvāh', 'au'], ['anaḍuh', 'aḥ']],
      [['anaḍuh', 'ā'], ['anaḍud', 'bhyām'], ['anaḍud', 'bhiḥ']],
      [['anaḍuh', 'e'], ['anaḍud', 'bhyām'], ['anaḍud', 'bhyaḥ']],
      [['anaḍuh', 'aḥ'], ['anaḍud', 'bhyām'], ['anaḍud', 'bhyaḥ']],
      [['anaḍuh', 'aḥ'], ['anaḍuh', 'oḥ'], ['anaḍuh', 'ām']],
      [['anaḍuh', 'i'], ['anaḍuh', 'oḥ'], ['anaḍut', 'su']],
      [['anaḍv', 'an'], ['anaḍvāh', 'au'], ['anaḍvāh', 'aḥ']],
    ],
    defaultWord: 'anaḍuh',
  },
  {
    id: 'div',
    group: 'halanta',
    label: 'div / dyo (nepravid. ženský · nebe)',
    deva: 'दिव्',
    stemEnd: '',
    gender: 'femininum',
    customizable: false,
    examples: 'div (nebe, nebeská sféra, den — dyauḥ, divam, divā, divi)',
    note: 'Prastarý indoevropský kmen div („nebe, zářící obloha“, srov. dyuloka): 1. pád j. č. dyauḥ, 2. pád divam (dyām), před souhláskou kmen dyu- (dyubhyām, dyubhiḥ, dyuṣu).',
    forms: () => [
      [['dy', 'auḥ'], ['div', 'au'], ['div', 'aḥ']],
      [['div', 'am (dyām)'], ['div', 'au'], ['div', 'aḥ']],
      [['div', 'ā'], ['dyu', 'bhyām'], ['dyu', 'bhiḥ']],
      [['div', 'e'], ['dyu', 'bhyām'], ['dyu', 'bhyaḥ']],
      [['div', 'aḥ'], ['dyu', 'bhyām'], ['dyu', 'bhyaḥ']],
      [['div', 'aḥ'], ['div', 'oḥ'], ['div', 'ām']],
      [['div', 'i'], ['div', 'oḥ'], ['dyu', 'ṣu']],
      [['dy', 'auḥ'], ['div', 'au'], ['div', 'aḥ']],
    ],
    defaultWord: 'div',
  },
  {
    id: 'ap',
    group: 'halanta',
    label: 'ap (pomnožné ženský · vody)',
    deva: 'अप्',
    stemEnd: '',
    gender: 'femininum',
    customizable: false,
    examples: 'ap (voda, živlové vody — v sanskrtu jen v mn. č.: āpaḥ, apaḥ, adbhiḥ, apām, apsu)',
    note: 'Slovo ap („voda, prapůvodní vody“ v upanišadách) se vyskytuje výhradně v množném čísle: 1. p. āpaḥ, 2. p. apaḥ, 3. p. adbhiḥ (p → d před bh!), 4.–5. p. adbhyaḥ, 6. p. apām, 7. p. apsu.',
    forms: () => [
      [['—', ''], ['—', ''], ['āp', 'aḥ']],
      [['—', ''], ['—', ''], ['ap', 'aḥ']],
      [['—', ''], ['—', ''], ['ad', 'bhiḥ']],
      [['—', ''], ['—', ''], ['ad', 'bhyaḥ']],
      [['—', ''], ['—', ''], ['ad', 'bhyaḥ']],
      [['—', ''], ['—', ''], ['ap', 'ām']],
      [['—', ''], ['—', ''], ['ap', 'su']],
      [['—', ''], ['—', ''], ['āp', 'aḥ']],
    ],
    defaultWord: 'ap',
  },
  {
    id: 'pums',
    group: 'halanta',
    label: 'puṃs (nepravid. mužský · muž/duch)',
    deva: 'पुंस्',
    stemEnd: '',
    gender: 'maskulinum',
    customizable: false,
    examples: 'puṃs (muž, lidská bytost, vědomý duch — pumān, puṃsā, puṃbhiḥ)',
    note: 'Nepravidelný mužský kmen puṃs („muž, osoba“ — v BG 2.62 puṃsaḥ saṅgas teṣūpajāyate): 1. p. pumān, silné pády pumāṃs- (pumāṃsau, pumāṃsaḥ, pumāṃsam), slabé puṃs- (puṃsā, puṃsaḥ, puṃsi), před bh- puṃbhiḥ.',
    forms: () => [
      [['pum', 'ān'], ['pumāṃs', 'au'], ['pumāṃs', 'aḥ']],
      [['pumāṃs', 'am'], ['pumāṃs', 'au'], ['puṃs', 'aḥ']],
      [['puṃs', 'ā'], ['puṃ', 'bhyām'], ['puṃ', 'bhiḥ']],
      [['puṃs', 'e'], ['puṃ', 'bhyām'], ['puṃ', 'bhyaḥ']],
      [['puṃs', 'aḥ'], ['puṃ', 'bhyām'], ['puṃ', 'bhyaḥ']],
      [['puṃs', 'aḥ'], ['puṃs', 'oḥ'], ['puṃs', 'ām']],
      [['puṃs', 'i'], ['puṃs', 'oḥ'], ['puṃ', 'su']],
      [['pum', 'an'], ['pumāṃs', 'au'], ['pumāṃs', 'aḥ']],
    ],
    defaultWord: 'puṃs',
  },
  {
    id: 'vas-m',
    group: 'halanta',
    label: 'vidvas (-vas příčestí perfekta, m.)',
    deva: 'विद्वस्',
    stemEnd: 'vas',
    gender: 'maskulinum',
    customizable: true,
    examples: 'vidvas, brahmavidvas',
    note: 'Klíčové slovo védánty vidvas („mudrc, znalec Brahman“ — příčestí perfekta od √vid): střídá tři stupně kmene — silný vidvāṃs- (vidvān, vidvāṃsaḥ), slabý viduṣ- (viduṣā, viduṣaḥ) a střední vidvad- (vidvadbhiḥ).',
    forms: (b) => {
      const p = b || 'vid';
      return [
        [[p, 'vān'], [p, 'vāṃsau'], [p, 'vāṃsaḥ']],
        [[p, 'vāṃsam'], [p, 'vāṃsau'], [p, 'uṣaḥ']],
        [[p, 'uṣā'], [p, 'vadbhyām'], [p, 'vadbhiḥ']],
        [[p, 'uṣe'], [p, 'vadbhyām'], [p, 'vadbhyaḥ']],
        [[p, 'uṣaḥ'], [p, 'vadbhyām'], [p, 'vadbhyaḥ']],
        [[p, 'uṣaḥ'], [p, 'uṣoḥ'], [p, 'uṣām']],
        [[p, 'uṣi'], [p, 'uṣoḥ'], [p, 'vatsu']],
        [[p, 'van'], [p, 'vāṃsau'], [p, 'vāṃsaḥ']],
      ];
    },
    defaultWord: 'vidvas',
  },

  // ==========================================================================
  // C. ZÁJMENA A ZÁJMENNÁ PŘÍDAVNÁ JMÉNA (SARVANĀMA · 22 vzorů — všechny rody!)
  // ==========================================================================
  {
    id: 'aham',
    group: 'sarvanama',
    label: 'aham (1. os. · já · asmad)',
    deva: 'अहम्',
    stemEnd: '',
    gender: 'zájmeno (1. os.)',
    customizable: false,
    examples: 'Ahaṃ brahmāsmi · Śivo ’ham · Aham ātmā',
    note: 'Osobní zájmeno „já“ (kmen asmad, společné pro všechny rody) — základ mahāvākyi Ahaṃ brahmāsmi. V závorkách jsou časté příklonné tvary (mā, me, naḥ).',
    forms: () => [
      [['aham', ''], ['āvām', ''], ['vayam', '']],
      [['mām', ' (mā)'], ['āvām', ' (nau)'], ['asmān', ' (naḥ)']],
      [['mayā', ''], ['āvābhyām', ''], ['asmābhiḥ', '']],
      [['mahyam', ' (me)'], ['āvābhyām', ' (nau)'], ['asmabhyam', ' (naḥ)']],
      [['mat', ''], ['āvābhyām', ''], ['asmat', '']],
      [['mama', ' (me)'], ['āvayoḥ', ' (nau)'], ['asmākam', ' (naḥ)']],
      [['mayi', ''], ['āvayoḥ', ''], ['asmāsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'aham',
  },
  {
    id: 'tvam',
    group: 'sarvanama',
    label: 'tvam (2. os. · ty · yuṣmad)',
    deva: 'त्वम्',
    stemEnd: '',
    gender: 'zájmeno (2. os.)',
    customizable: false,
    examples: 'Tat tvam asi · Tava prasādāt · Tvayi',
    note: 'Osobní zájmeno „ty“ (kmen yuṣmad, společné pro všechny rody) — srdce mahāvākyi Tat tvam asi („To jsi ty“) v Chāndogya-upaniṣadě.',
    forms: () => [
      [['tvam', ''], ['yuvām', ''], ['yūyam', '']],
      [['tvām', ' (tvā)'], ['yuvām', ' (vām)'], ['yuṣmān', ' (vaḥ)']],
      [['tvayā', ''], ['yuvābhyām', ''], ['yuṣmābhiḥ', '']],
      [['tubhyam', ' (te)'], ['yuvābhyām', ' (vām)'], ['yuṣmabhyam', ' (vaḥ)']],
      [['tvat', ''], ['yuvābhyām', ''], ['yuṣmat', '']],
      [['tava', ' (te)'], ['yuvayoḥ', ' (vām)'], ['yuṣmākam', ' (vaḥ)']],
      [['tvayi', ''], ['yuvayoḥ', ''], ['yuṣmāsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'tvam',
  },
  {
    id: 'tad-m',
    group: 'sarvanama',
    label: 'saḥ / tad („ten, on“ · mužský)',
    deva: 'सः',
    stemEnd: '',
    gender: 'zájmeno (m.)',
    customizable: false,
    examples: 'saḥ, tam, tena, tasmai, tasmāt, tasya, tasmin',
    note: 'Ukazovací zájmeno tad v mužském rodě („ten, on“): v 1. p. j. č. saḥ (před souhláskou v sandhi ztrácí visargu: sa eva, sa ātmā).',
    forms: () => [
      [['saḥ', ''], ['tau', ''], ['te', '']],
      [['tam', ''], ['tau', ''], ['tān', '']],
      [['tena', ''], ['tābhyām', ''], ['taiḥ', '']],
      [['tasmai', ''], ['tābhyām', ''], ['tebhyaḥ', '']],
      [['tasmāt', ''], ['tābhyām', ''], ['tebhyaḥ', '']],
      [['tasya', ''], ['tayoḥ', ''], ['teṣām', '']],
      [['tasmin', ''], ['tayoḥ', ''], ['teṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'saḥ',
  },
  {
    id: 'tad-f',
    group: 'sarvanama',
    label: 'sā / tad („ta, ona“ · ženský)',
    deva: 'सा',
    stemEnd: '',
    gender: 'zájmeno (f.)',
    customizable: false,
    examples: 'sā, tām, tayā, tasyai, tasyāḥ, tāsām, tasyām',
    note: 'Ukazovací zájmeno tad v ženském rodě („ta, ona“): typické ženské zájmenné koncovky -syai, -syāḥ, -sām, -syām (tasyai, tasyāḥ, tāsām, tasyām).',
    forms: () => [
      [['sā', ''], ['te', ''], ['tāḥ', '']],
      [['tām', ''], ['te', ''], ['tāḥ', '']],
      [['tayā', ''], ['tābhyām', ''], ['tābhiḥ', '']],
      [['tasyai', ''], ['tābhyām', ''], ['tābhyaḥ', '']],
      [['tasyāḥ', ''], ['tābhyām', ''], ['tābhyaḥ', '']],
      [['tasyāḥ', ''], ['tayoḥ', ''], ['tāsām', '']],
      [['tasyām', ''], ['tayoḥ', ''], ['tāsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'sā',
  },
  {
    id: 'tad-n',
    group: 'sarvanama',
    label: 'tat / tad („to“ · střední)',
    deva: 'तत्',
    stemEnd: '',
    gender: 'zájmeno (n.)',
    customizable: false,
    examples: 'Tat tvam asi · Tasmāt · Tasmin · Tena',
    note: 'Ukazovací zájmeno tat („To“ — označení transcendentního Brahman v Tat tvam asi). Od 3. do 7. pádu je shodné s mužským rodem (saḥ).',
    forms: () => [
      [['tat', ''], ['te', ''], ['tāni', '']],
      [['tat', ''], ['te', ''], ['tāni', '']],
      [['tena', ''], ['tābhyām', ''], ['taiḥ', '']],
      [['tasmai', ''], ['tābhyām', ''], ['tebhyaḥ', '']],
      [['tasmāt', ''], ['tābhyām', ''], ['tebhyaḥ', '']],
      [['tasya', ''], ['tayoḥ', ''], ['teṣām', '']],
      [['tasmin', ''], ['tayoḥ', ''], ['teṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'tat',
  },
  {
    id: 'idam-m',
    group: 'sarvanama',
    label: 'ayam / idam („tento“ · mužský)',
    deva: 'अयम्',
    stemEnd: '',
    gender: 'zájmeno (m.)',
    customizable: false,
    examples: 'Ayam ātmā brahma · imam · anena · asmai · asya · asmin',
    note: 'Blízké ukazovací zájmeno idam v mužském rodě (známé z mahāvākyi Ayam ātmā brahma!): střídá suppletivní kmeny ayam / ima- / ana- / a- (imam, anena, asmai, asmāt, asya, asmin, ebhiḥ, eṣām, eṣu).',
    forms: () => [
      [['ayam', ''], ['imau', ''], ['ime', '']],
      [['imam', ''], ['imau', ''], ['imān', '']],
      [['anena', ''], ['ābhyām', ''], ['ebhiḥ', '']],
      [['asmai', ''], ['ābhyām', ''], ['ebhyaḥ', '']],
      [['asmāt', ''], ['ābhyām', ''], ['ebhyaḥ', '']],
      [['asya', ''], ['anayoḥ', ''], ['eṣām', '']],
      [['asmin', ''], ['anayoḥ', ''], ['eṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'ayam',
  },
  {
    id: 'idam-f',
    group: 'sarvanama',
    label: 'iyam / idam („tato“ · ženský)',
    deva: 'इयम्',
    stemEnd: '',
    gender: 'zájmeno (f.)',
    customizable: false,
    examples: 'iyam, imām, anayā, asyai, asyāḥ, āsām, asyām',
    note: 'Blízké ukazovací zájmeno idam v ženském rodě („tato“): 1. p. iyam, 2. p. imām, 3. p. anayā, 4. p. asyai, 5.–6. p. asyāḥ, 6. p. mn. č. āsām, 7. p. asyām.',
    forms: () => [
      [['iyam', ''], ['ime', ''], ['imāḥ', '']],
      [['imām', ''], ['ime', ''], ['imāḥ', '']],
      [['anayā', ''], ['ābhyām', ''], ['ābhiḥ', '']],
      [['asyai', ''], ['ābhyām', ''], ['ābhyaḥ', '']],
      [['asyāḥ', ''], ['ābhyām', ''], ['ābhyaḥ', '']],
      [['asyāḥ', ''], ['anayoḥ', ''], ['āsām', '']],
      [['asyām', ''], ['anayoḥ', ''], ['āsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'iyam',
  },
  {
    id: 'idam-n',
    group: 'sarvanama',
    label: 'idam („toto“ · střední)',
    deva: 'इदम्',
    stemEnd: '',
    gender: 'zájmeno (n.)',
    customizable: false,
    examples: 'Sarvaṃ khalv idaṃ brahma · ime · imāni · anena · asya',
    note: 'Blízké ukazovací zájmeno idam ve středním rodě („toto vše“ — Sarvaṃ khalv idaṃ brahma): 1.–2. pád idam / ime / imāni, od 3. do 7. pádu shodné s ayam.',
    forms: () => [
      [['idam', ''], ['ime', ''], ['imāni', '']],
      [['idam', ''], ['ime', ''], ['imāni', '']],
      [['anena', ''], ['ābhyām', ''], ['ebhiḥ', '']],
      [['asmai', ''], ['ābhyām', ''], ['ebhyaḥ', '']],
      [['asmāt', ''], ['ābhyām', ''], ['ebhyaḥ', '']],
      [['asya', ''], ['anayoḥ', ''], ['eṣām', '']],
      [['asmin', ''], ['anayoḥ', ''], ['eṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'idam',
  },
  {
    id: 'etad-m',
    group: 'sarvanama',
    label: 'eṣaḥ / etad („tento zde“ · mužský)',
    deva: 'एषः',
    stemEnd: '',
    gender: 'zájmeno (m.)',
    customizable: false,
    examples: 'eṣaḥ, etam, etena, etasmai, etasmāt, etasya, etasmin',
    note: 'Důrazné ukazovací zájmeno etad („tento přímo zde“, eṣa ātmā): skloňuje se stejně jako saḥ s předponou e- (1. p. j. č. eṣaḥ se s → ṣ po e-).',
    forms: () => [
      [['eṣaḥ', ''], ['etau', ''], ['ete', '']],
      [['etam', ''], ['etau', ''], ['etān', '']],
      [['etena', ''], ['etābhyām', ''], ['etaiḥ', '']],
      [['etasmai', ''], ['etābhyām', ''], ['etebhyaḥ', '']],
      [['etasmāt', ''], ['etābhyām', ''], ['etebhyaḥ', '']],
      [['etasya', ''], ['etayoḥ', ''], ['eteṣām', '']],
      [['etasmin', ''], ['etayoḥ', ''], ['eteṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'eṣaḥ',
  },
  {
    id: 'etad-f',
    group: 'sarvanama',
    label: 'eṣā / etad („tato zde“ · ženský)',
    deva: 'एषा',
    stemEnd: '',
    gender: 'zájmeno (f.)',
    customizable: false,
    examples: 'eṣā, etām, etayā, etasyai, etasyāḥ, etāsām, etasyām',
    note: 'Důrazné ukazovací zájmeno etad v ženském rodě („tato přímo zde“ — např. eṣā brāhmī sthitiḥ v BG 2.72).',
    forms: () => [
      [['eṣā', ''], ['ete', ''], ['etāḥ', '']],
      [['etām', ''], ['ete', ''], ['etāḥ', '']],
      [['etayā', ''], ['etābhyām', ''], ['etābhiḥ', '']],
      [['etasyai', ''], ['etābhyām', ''], ['etābhyaḥ', '']],
      [['etasyāḥ', ''], ['etābhyām', ''], ['etābhyaḥ', '']],
      [['etasyāḥ', ''], ['etayoḥ', ''], ['etāsām', '']],
      [['etasyām', ''], ['etayoḥ', ''], ['etāsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'eṣā',
  },
  {
    id: 'etad-n',
    group: 'sarvanama',
    label: 'etat / etad („toto zde“ · střední)',
    deva: 'एतत्',
    stemEnd: '',
    gender: 'zájmeno (n.)',
    customizable: false,
    examples: 'etat, ete, etāni, etena, etasya, etasmin',
    note: 'Důrazné ukazovací zájmeno etad ve středním rodě („toto přímo zde“ — etad vai tat v Kaṭha-upaniṣadě!).',
    forms: () => [
      [['etat', ''], ['ete', ''], ['etāni', '']],
      [['etat', ''], ['ete', ''], ['etāni', '']],
      [['etena', ''], ['etābhyām', ''], ['etaiḥ', '']],
      [['etasmai', ''], ['etābhyām', ''], ['etebhyaḥ', '']],
      [['etasmāt', ''], ['etābhyām', ''], ['etebhyaḥ', '']],
      [['etasya', ''], ['etayoḥ', ''], ['eteṣām', '']],
      [['etasmin', ''], ['etayoḥ', ''], ['eteṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'etat',
  },
  {
    id: 'adas-m',
    group: 'sarvanama',
    label: 'asau / adas („onen tam“ · mužský)',
    deva: 'असौ',
    stemEnd: '',
    gender: 'zájmeno (m.)',
    customizable: false,
    examples: 'asau, amū, amī, amum, amunā, amuṣmai, amuṣya, amīṣām',
    note: 'Vzdálené ukazovací zájmeno adas („onen vzdálený / tamten“) v mužském rodě: kmen amu- / amī- (1. p. asau, mn. č. amī, 3. p. amunā, 4. p. amuṣmai, 6. p. amuṣya).',
    forms: () => [
      [['asau', ''], ['amū', ''], ['amī', '']],
      [['amum', ''], ['amū', ''], ['amūn', '']],
      [['amunā', ''], ['amūbhyām', ''], ['amībhiḥ', '']],
      [['amuṣmai', ''], ['amūbhyām', ''], ['amībhyaḥ', '']],
      [['amuṣmāt', ''], ['amūbhyām', ''], ['amībhyaḥ', '']],
      [['amuṣya', ''], ['amuyoḥ', ''], ['amīṣām', '']],
      [['amuṣmin', ''], ['amuyoḥ', ''], ['amīṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'asau',
  },
  {
    id: 'adas-f',
    group: 'sarvanama',
    label: 'asau / adas („ona tam“ · ženský)',
    deva: 'असौ',
    stemEnd: '',
    gender: 'zájmeno (f.)',
    customizable: false,
    examples: 'asau, amū, amūḥ, amūm, amuyā, amuṣyai, amūṣām',
    note: 'Vzdálené ukazovací zájmeno adas v ženském rodě: 1. p. j. č. je rovněž asau, ale 2. p. j. č. amūm, 3. p. amuyā, 4. p. amuṣyai, 6. p. mn. č. amūṣām.',
    forms: () => [
      [['asau', ''], ['amū', ''], ['amūḥ', '']],
      [['amūm', ''], ['amū', ''], ['amūḥ', '']],
      [['amuyā', ''], ['amūbhyām', ''], ['amūbhiḥ', '']],
      [['amuṣyai', ''], ['amūbhyām', ''], ['amūbhyaḥ', '']],
      [['amuṣyāḥ', ''], ['amūbhyām', ''], ['amūbhyaḥ', '']],
      [['amuṣyāḥ', ''], ['amuyoḥ', ''], ['amūṣām', '']],
      [['amuṣyām', ''], ['amuyoḥ', ''], ['amūṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'asau',
  },
  {
    id: 'adas-n',
    group: 'sarvanama',
    label: 'adaḥ / adas („ono tam“ · střední)',
    deva: 'अदः',
    stemEnd: '',
    gender: 'zájmeno (n.)',
    customizable: false,
    examples: 'adaḥ, amū, amūni, amunā, amuṣya, amīṣām',
    note: 'Vzdálené ukazovací zájmeno adas ve středním rodě (známé z úvodní mantry Īśa-upaniṣady: Pūrṇam adaḥ, pūrṇam idam — „Ono je plné, toto je plné“!).',
    forms: () => [
      [['adaḥ', ''], ['amū', ''], ['amūni', '']],
      [['adaḥ', ''], ['amū', ''], ['amūni', '']],
      [['amunā', ''], ['amūbhyām', ''], ['amībhiḥ', '']],
      [['amuṣmai', ''], ['amūbhyām', ''], ['amībhyaḥ', '']],
      [['amuṣmāt', ''], ['amūbhyām', ''], ['amībhyaḥ', '']],
      [['amuṣya', ''], ['amuyoḥ', ''], ['amīṣām', '']],
      [['amuṣmin', ''], ['amuyoḥ', ''], ['amīṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'adaḥ',
  },
  {
    id: 'yad-m',
    group: 'sarvanama',
    label: 'yaḥ / yad („který, jenž“ · mužský)',
    deva: 'यः',
    stemEnd: '',
    gender: 'zájmeno (m.)',
    customizable: false,
    examples: 'yaḥ, yam, yena, yasmai, yasmāt, yasya, yasmin',
    note: 'Vztažné zájmeno yad („kdo, který, jenž“) v mužském rodě — v sanskrtských šlókách a Šankarově bhāṣyi vždy ve dvojici yaḥ … saḥ („kdo …, ten …“).',
    forms: () => [
      [['yaḥ', ''], ['yau', ''], ['ye', '']],
      [['yam', ''], ['yau', ''], ['yān', '']],
      [['yena', ''], ['yābhyām', ''], ['yaiḥ', '']],
      [['yasmai', ''], ['yābhyām', ''], ['yebhyaḥ', '']],
      [['yasmāt', ''], ['yābhyām', ''], ['yebhyaḥ', '']],
      [['yasya', ''], ['yayoḥ', ''], ['yeṣām', '']],
      [['yasmin', ''], ['yayoḥ', ''], ['yeṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'yaḥ',
  },
  {
    id: 'yad-f',
    group: 'sarvanama',
    label: 'yā / yad („která, jež“ · ženský)',
    deva: 'या',
    stemEnd: '',
    gender: 'zájmeno (f.)',
    customizable: false,
    examples: 'yā, yām, yayā, yasyai, yasyāḥ, yāsām, yasyām',
    note: 'Vztažné zájmeno yad v ženském rodě („která, jež“ — např. yā niśā sarvabhūtānām v BG 2.69).',
    forms: () => [
      [['yā', ''], ['ye', ''], ['yāḥ', '']],
      [['yām', ''], ['ye', ''], ['yāḥ', '']],
      [['yayā', ''], ['yābhyām', ''], ['yābhiḥ', '']],
      [['yasyai', ''], ['yābhyām', ''], ['yābhyaḥ', '']],
      [['yasyāḥ', ''], ['yābhyām', ''], ['yābhyaḥ', '']],
      [['yasyāḥ', ''], ['yayoḥ', ''], ['yāsām', '']],
      [['yasyām', ''], ['yayoḥ', ''], ['yāsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'yā',
  },
  {
    id: 'yad-n',
    group: 'sarvanama',
    label: 'yat / yad („které, co“ · střední)',
    deva: 'यत्',
    stemEnd: '',
    gender: 'zájmeno (n.)',
    customizable: false,
    examples: 'yat, ye, yāni, yena, yasmāt, yasya, yasmin',
    note: 'Vztažné zájmeno yad ve středním rodě („co, které, jež“ — dvojice yat … tat; také spojka „že, protože“).',
    forms: () => [
      [['yat', ''], ['ye', ''], ['yāni', '']],
      [['yat', ''], ['ye', ''], ['yāni', '']],
      [['yena', ''], ['yābhyām', ''], ['yaiḥ', '']],
      [['yasmai', ''], ['yābhyām', ''], ['yebhyaḥ', '']],
      [['yasmāt', ''], ['yābhyām', ''], ['yebhyaḥ', '']],
      [['yasya', ''], ['yayoḥ', ''], ['yeṣām', '']],
      [['yasmin', ''], ['yayoḥ', ''], ['yeṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'yat',
  },
  {
    id: 'kim-m',
    group: 'sarvanama',
    label: 'kaḥ / kim („kdo? jaký?“ · mužský)',
    deva: 'कः',
    stemEnd: '',
    gender: 'zájmeno (m.)',
    customizable: false,
    examples: 'kaḥ, kam, kena, kasmai, kasmāt, kasya, kasmin',
    note: 'Tázací zájmeno kim („kdo? který?“) v mužském rodě — s částicemi cit / api / cana tvoří neurčité zájmeno „někdo“ (kaścit, ko ’pi).',
    forms: () => [
      [['kaḥ', ''], ['kau', ''], ['ke', '']],
      [['kam', ''], ['kau', ''], ['kān', '']],
      [['kena', ''], ['kābhyām', ''], ['kaiḥ', '']],
      [['kasmai', ''], ['kābhyām', ''], ['kebhyaḥ', '']],
      [['kasmāt', ''], ['kābhyām', ''], ['kebhyaḥ', '']],
      [['kasya', ''], ['kayoḥ', ''], ['keṣām', '']],
      [['kasmin', ''], ['kayoḥ', ''], ['keṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'kaḥ',
  },
  {
    id: 'kim-f',
    group: 'sarvanama',
    label: 'kā / kim („která? jaká?“ · ženský)',
    deva: 'का',
    stemEnd: '',
    gender: 'zájmeno (f.)',
    customizable: false,
    examples: 'kā, kām, kayā, kasyai, kasyāḥ, kāsām, kasyām',
    note: 'Tázací zájmeno kim v ženském rodě („která? jaká?“ — např. kā te kāntā kaste putraḥ v Bhaja Govindam!).',
    forms: () => [
      [['kā', ''], ['ke', ''], ['kāḥ', '']],
      [['kām', ''], ['ke', ''], ['kāḥ', '']],
      [['kayā', ''], ['kābhyām', ''], ['kābhiḥ', '']],
      [['kasyai', ''], ['kābhyām', ''], ['kābhyaḥ', '']],
      [['kasyāḥ', ''], ['kābhyām', ''], ['kābhyaḥ', '']],
      [['kasyāḥ', ''], ['kayoḥ', ''], ['kāsām', '']],
      [['kasyām', ''], ['kayoḥ', ''], ['kāsu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'kā',
  },
  {
    id: 'kim-n',
    group: 'sarvanama',
    label: 'kim („co? proč?“ · střední)',
    deva: 'किम्',
    stemEnd: '',
    gender: 'zájmeno (n.)',
    customizable: false,
    examples: 'kim, ke, kāni, kena, kasmāt, kasya, kasmin',
    note: 'Tázací zájmeno kim ve středním rodě („co? proč?“ — např. Kena-upaniṣad začíná instrumentálem kena = „kým / čím poháněna“!).',
    forms: () => [
      [['kim', ''], ['ke', ''], ['kāni', '']],
      [['kim', ''], ['ke', ''], ['kāni', '']],
      [['kena', ''], ['kābhyām', ''], ['kaiḥ', '']],
      [['kasmai', ''], ['kābhyām', ''], ['kebhyaḥ', '']],
      [['kasmāt', ''], ['kābhyām', ''], ['kebhyaḥ', '']],
      [['kasya', ''], ['kayoḥ', ''], ['keṣām', '']],
      [['kasmin', ''], ['kayoḥ', ''], ['keṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'kim',
  },
  {
    id: 'sarva-m',
    group: 'sarvanama',
    label: 'sarva (zájmen. -a, mužský)',
    deva: 'सर्व',
    stemEnd: 'a',
    gender: 'zájmeno (m.)',
    customizable: true,
    examples: 'sarva, viśva, anya, eka, para, pūrva, uttara, sva, itara',
    note: 'Zájmenná přídavná jména na -a (sarva = všechen/každý, anya = jiný, eka = jeden, para = nejvyšší/jiný): na rozdíl od vzoru deva mají 1. p. mn. č. -e (sarve), 4. p. -asmai, 5. p. -asmāt, 6. p. mn. č. -eṣām, 7. p. -asmin!',
    forms: (b, n) => [
      [[b, 'aḥ'], [b, 'au'], [b, 'e']],
      [[b, 'am'], [b, 'au'], [b, 'ān']],
      [[b, 'e' + n + 'a'], [b, 'ābhyām'], [b, 'aiḥ']],
      [[b, 'asmai'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'asmāt'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'asya'], [b, 'ayoḥ'], [b, 'eṣām']],
      [[b, 'asmin'], [b, 'ayoḥ'], [b, 'eṣu']],
      [[b, 'a'], [b, 'au'], [b, 'e']],
    ],
    defaultWord: 'sarva',
  },
  {
    id: 'sarva-f',
    group: 'sarvanama',
    label: 'sarvā (zájmen. -ā, ženský)',
    deva: 'सर्वा',
    stemEnd: 'ā',
    gender: 'zájmeno (f.)',
    customizable: true,
    examples: 'sarvā, viśvā, anyā, ekā, parā, pūrvā, svā',
    note: 'Ženský rod zájmenných přídavných jmen (sarvā, anyā, ekā, parā): na rozdíl od vzoru māyā mají tvary -asyai, -asyāḥ, -āsām, -asyām (sarvasyai, sarvasyāḥ, sarvāsām, sarvasyām).',
    forms: (b) => [
      [[b, 'ā'], [b, 'e'], [b, 'āḥ']],
      [[b, 'ām'], [b, 'e'], [b, 'āḥ']],
      [[b, 'ayā'], [b, 'ābhyām'], [b, 'ābhiḥ']],
      [[b, 'asyai'], [b, 'ābhyām'], [b, 'ābhyaḥ']],
      [[b, 'asyāḥ'], [b, 'ābhyām'], [b, 'ābhyaḥ']],
      [[b, 'asyāḥ'], [b, 'ayoḥ'], [b, 'āsām']],
      [[b, 'asyām'], [b, 'ayoḥ'], [b, 'āsu']],
      [[b, 'e'], [b, 'e'], [b, 'āḥ']],
    ],
    defaultWord: 'sarvā',
  },
  {
    id: 'sarva-n',
    group: 'sarvanama',
    label: 'sarva (zájmen. -a, střední)',
    deva: 'सर्व',
    stemEnd: 'a',
    gender: 'zájmeno (n.)',
    customizable: true,
    examples: 'sarva, viśva, eka, para, pūrva, sva',
    note: 'Střední rod zájmenných přídavných jmen (sarvam = vše, ekam = jediné): v 1.–2. p. -am / -e / -āni (u anya / itara je 1.–2. p. j. č. anyat / itarat!), v 4.–7. p. zájmenné koncovky -asmai, -asmāt, -eṣām, -asmin.',
    forms: (b, n) => [
      [[b, 'am'], [b, 'e'], [b, 'ā' + n + 'i']],
      [[b, 'am'], [b, 'e'], [b, 'ā' + n + 'i']],
      [[b, 'e' + n + 'a'], [b, 'ābhyām'], [b, 'aiḥ']],
      [[b, 'asmai'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'asmāt'], [b, 'ābhyām'], [b, 'ebhyaḥ']],
      [[b, 'asya'], [b, 'ayoḥ'], [b, 'eṣām']],
      [[b, 'asmin'], [b, 'ayoḥ'], [b, 'eṣu']],
      [[b, 'a'], [b, 'e'], [b, 'ā' + n + 'i']],
    ],
    defaultWord: 'sarva',
  },

  // ==========================================================================
  // D. ČÍSLOVKY (SAṄKHYĀ · 8 vzorů — kompletní skloňování 2 až 19!)
  // ==========================================================================
  {
    id: 'dvi',
    group: 'sankhya',
    label: 'dvi („dva, dvě“ · jen duál · m./f./n.)',
    deva: 'द्वि',
    stemEnd: '',
    gender: 'číslovka (duál)',
    customizable: false,
    examples: 'dvi (dva, dvě — jen dvojné číslo: m. dvau, f./n. dve, dvābhyām, dvayoḥ)',
    note: 'Číslovka dvi („dva, dvě“) se skloňuje výhradně v dvojném čísle (duálu): v 1.–2. pádě je mužský rod dvau, ženský a střední rod dve; ostatní pády jsou pro všechny tři rody shodné (dvābhyām, dvayoḥ). Číslovka eka („jeden“) jde podle vzoru sarva!',
    forms: () => [
      [['—', ''], ['dvau', ' (f./n. dve)'], ['—', '']],
      [['—', ''], ['dvau', ' (f./n. dve)'], ['—', '']],
      [['—', ''], ['dvābhyām', ''], ['—', '']],
      [['—', ''], ['dvābhyām', ''], ['—', '']],
      [['—', ''], ['dvābhyām', ''], ['—', '']],
      [['—', ''], ['dvayoḥ', ''], ['—', '']],
      [['—', ''], ['dvayoḥ', ''], ['—', '']],
      [['—', ''], ['dvau', ' (f./n. dve)'], ['—', '']],
    ],
    defaultWord: 'dvi',
  },
  {
    id: 'tri-m',
    group: 'sankhya',
    label: 'tri („tři“ · mužský / střední · mn. č.)',
    deva: 'त्रि',
    stemEnd: '',
    gender: 'číslovka (m./n.)',
    customizable: false,
    examples: 'tri (tři — trayaḥ, trīn, tribhiḥ, trayāṇām, triṣu; stř. r. trīṇi)',
    note: 'Číslovka tri („tři“) se skloňuje jen v množném čísle: mužský rod trayaḥ / trīn, střední rod trīṇi (v závorce); 3.–7. pád je společný pro m. i n. (tribhiḥ, tribhyaḥ, trayāṇām, triṣu).',
    forms: () => [
      [['—', ''], ['—', ''], ['trayaḥ', ' (n. trīṇi)']],
      [['—', ''], ['—', ''], ['trīn', ' (n. trīṇi)']],
      [['—', ''], ['—', ''], ['tribhiḥ', '']],
      [['—', ''], ['—', ''], ['tribhyaḥ', '']],
      [['—', ''], ['—', ''], ['tribhyaḥ', '']],
      [['—', ''], ['—', ''], ['trayāṇām', '']],
      [['—', ''], ['—', ''], ['triṣu', '']],
      [['—', ''], ['—', ''], ['trayaḥ', ' (n. trīṇi)']],
    ],
    defaultWord: 'tri',
  },
  {
    id: 'tri-f',
    group: 'sankhya',
    label: 'tisraḥ / tri („tři“ · ženský · mn. č.)',
    deva: 'तिस्रः',
    stemEnd: '',
    gender: 'číslovka (f.)',
    customizable: false,
    examples: 'tisraḥ (tři — ženský kmen tisṛ-: tisraḥ, tisṛbhiḥ, tisṛṇām, tisṛṣu)',
    note: 'Ženský rod číslovky „tři“ používá zvláštní kmen tisṛ- (Pāṇini 7.2.99): 1.–2. p. tisraḥ, 3. p. tisṛbhiḥ, 6. p. tisṛṇām (s krátkým ṛ!), 7. p. tisṛṣu.',
    forms: () => [
      [['—', ''], ['—', ''], ['tisraḥ', '']],
      [['—', ''], ['—', ''], ['tisraḥ', '']],
      [['—', ''], ['—', ''], ['tisṛbhiḥ', '']],
      [['—', ''], ['—', ''], ['tisṛbhyaḥ', '']],
      [['—', ''], ['—', ''], ['tisṛbhyaḥ', '']],
      [['—', ''], ['—', ''], ['tisṛṇām', '']],
      [['—', ''], ['—', ''], ['tisṛṣu', '']],
      [['—', ''], ['—', ''], ['tisraḥ', '']],
    ],
    defaultWord: 'tisraḥ',
  },
  {
    id: 'catur-m',
    group: 'sankhya',
    label: 'catur („čtyři“ · mužský / střední · mn. č.)',
    deva: 'चतुर्',
    stemEnd: '',
    gender: 'číslovka (m./n.)',
    customizable: false,
    examples: 'catur (čtyři — catvāraḥ, caturaḥ, caturbhiḥ, caturṇām, caturṣu; stř. r. catvāri)',
    note: 'Číslovka catur („čtyři“, známá z čtveřice Véd i čtyř stavů vědomí): mužský 1. p. catvāraḥ, 2. p. caturaḥ, střední 1.–2. p. catvāri; 6. p. caturṇām (Pāṇini 7.1.55).',
    forms: () => [
      [['—', ''], ['—', ''], ['catvāraḥ', ' (n. catvāri)']],
      [['—', ''], ['—', ''], ['caturaḥ', ' (n. catvāri)']],
      [['—', ''], ['—', ''], ['caturbhiḥ', '']],
      [['—', ''], ['—', ''], ['caturbhyaḥ', '']],
      [['—', ''], ['—', ''], ['caturbhyaḥ', '']],
      [['—', ''], ['—', ''], ['caturṇām', '']],
      [['—', ''], ['—', ''], ['caturṣu', '']],
      [['—', ''], ['—', ''], ['catvāraḥ', ' (n. catvāri)']],
    ],
    defaultWord: 'catur',
  },
  {
    id: 'catur-f',
    group: 'sankhya',
    label: 'catasraḥ / catur („čtyři“ · ženský · mn. č.)',
    deva: 'चतस्रः',
    stemEnd: '',
    gender: 'číslovka (f.)',
    customizable: false,
    examples: 'catasraḥ (čtyři — ženský kmen catasṛ-: catasraḥ, catasṛbhiḥ, catasṛṇām)',
    note: 'Ženský rod číslovky „čtyři“ používá kmen catasṛ- (obdobně jako tisṛ-): 1.–2. p. catasraḥ, 3. p. catasṛbhiḥ, 6. p. catasṛṇām (krátké ṛ!), 7. p. catasṛṣu.',
    forms: () => [
      [['—', ''], ['—', ''], ['catasraḥ', '']],
      [['—', ''], ['—', ''], ['catasraḥ', '']],
      [['—', ''], ['—', ''], ['catasṛbhiḥ', '']],
      [['—', ''], ['—', ''], ['catasṛbhyaḥ', '']],
      [['—', ''], ['—', ''], ['catasṛbhyaḥ', '']],
      [['—', ''], ['—', ''], ['catasṛṇām', '']],
      [['—', ''], ['—', ''], ['catasṛṣu', '']],
      [['—', ''], ['—', ''], ['catasraḥ', '']],
    ],
    defaultWord: 'catasraḥ',
  },
  {
    id: 'pancan',
    group: 'sankhya',
    label: 'pañcan („pět“ · vzor pro 5–19 · m./f./n.)',
    deva: 'पञ्चन्',
    stemEnd: 'an',
    gender: 'číslovka (mn. č.)',
    customizable: true,
    examples: 'pañcan, saptan, navan, daśan, ekādaśan, dvādaśan, aṣṭādaśan',
    note: 'Společný vzor pro všechny číslovky 5, 7, 9, 10 až 19 (pañcan, saptan, navan, daśan, aṣṭādaśan — 18 kapitol Gíty!) bez rozdílu rodu: 1.–2. p. pañca, 3. p. pañcabhiḥ, 6. p. pañcānām, 7. p. pañcasu.',
    forms: (b) => [
      [['—', ''], ['—', ''], [b, 'a']],
      [['—', ''], ['—', ''], [b, 'a']],
      [['—', ''], ['—', ''], [b, 'abhiḥ']],
      [['—', ''], ['—', ''], [b, 'abhyaḥ']],
      [['—', ''], ['—', ''], [b, 'abhyaḥ']],
      [['—', ''], ['—', ''], [b, 'ānām']],
      [['—', ''], ['—', ''], [b, 'asu']],
      [['—', ''], ['—', ''], [b, 'a']],
    ],
    defaultWord: 'pañcan',
  },
  {
    id: 'sas',
    group: 'sankhya',
    label: 'ṣaṣ („šest“ · m./f./n. · mn. č.)',
    deva: 'षष्',
    stemEnd: '',
    gender: 'číslovka (mn. č.)',
    customizable: false,
    examples: 'ṣaṣ (šest — ṣaṭ, ṣaḍbhiḥ, ṣaḍbhyaḥ, ṣaṇṇām, ṣaṭsu)',
    note: 'Číslovka ṣaṣ („šest“, např. ṣaḍ-darśana = 6 škol filosofie, ṣaṭ-sampatti = 6 duchovních pokladů!): 1.–2. p. ṣaṭ, 3. p. ṣaḍbhiḥ, 6. p. ṣaṇṇām (asimilace ḍ + n → ṇṇ!), 7. p. ṣaṭsu.',
    forms: () => [
      [['—', ''], ['—', ''], ['ṣaṭ', '']],
      [['—', ''], ['—', ''], ['ṣaṭ', '']],
      [['—', ''], ['—', ''], ['ṣaḍbhiḥ', '']],
      [['—', ''], ['—', ''], ['ṣaḍbhyaḥ', '']],
      [['—', ''], ['—', ''], ['ṣaḍbhyaḥ', '']],
      [['—', ''], ['—', ''], ['ṣaṇṇām', '']],
      [['—', ''], ['—', ''], ['ṣaṭsu', '']],
      [['—', ''], ['—', ''], ['ṣaṭ', '']],
    ],
    defaultWord: 'ṣaṣ',
  },
  {
    id: 'astan',
    group: 'sankhya',
    label: 'aṣṭan („osm“ · m./f./n. · mn. č.)',
    deva: 'अष्टन्',
    stemEnd: '',
    gender: 'číslovka (mn. č.)',
    customizable: false,
    examples: 'aṣṭan (osm — aṣṭau / aṣṭa, aṣṭābhiḥ / aṣṭabhiḥ, aṣṭānām, aṣṭāsu)',
    note: 'Číslovka aṣṭan („osm“, např. Aṣṭādhyāyī, Aṣṭāvakra-gītā, aṣṭāṅga-yoga): má v klasickém sanskrtu dvojí tvary — delší aṣṭau / aṣṭābhiḥ / aṣṭāsu i pravidelné aṣṭa / aṣṭabhiḥ / aṣṭasu!',
    forms: () => [
      [['—', ''], ['—', ''], ['aṣṭau', ' (aṣṭa)']],
      [['—', ''], ['—', ''], ['aṣṭau', ' (aṣṭa)']],
      [['—', ''], ['—', ''], ['aṣṭābhiḥ', ' (aṣṭabhiḥ)']],
      [['—', ''], ['—', ''], ['aṣṭābhyaḥ', ' (aṣṭabhyaḥ)']],
      [['—', ''], ['—', ''], ['aṣṭābhyaḥ', ' (aṣṭabhyaḥ)']],
      [['—', ''], ['—', ''], ['aṣṭānām', '']],
      [['—', ''], ['—', ''], ['aṣṭāsu', ' (aṣṭasu)']],
      [['—', ''], ['—', ''], ['aṣṭau', ' (aṣṭa)']],
    ],
    defaultWord: 'aṣṭan',
  },
];

// ----------------------------------------------------------------------------
// 4. Základy gramatiky: Guṇa & Vṛddhi, Samāsa (složeniny), 20 Upasarga předpon
// ----------------------------------------------------------------------------
export const GUNA_VRDDHI = [
  { base: 'a / ā', guna: 'a', vrddhi: 'ā', example: '√man → manas (mysl) → mānasa (mentální)' },
  { base: 'i / ī', guna: 'e (ay)', vrddhi: 'ai (āy)', example: '√vid → veda (vědění) → vaidika (védský); √ci → caya' },
  { base: 'u / ū', guna: 'o (av)', vrddhi: 'au (āv)', example: '√budh → bodha (vhled) → bauddha; √bhū → bhava → bhāva' },
  { base: 'ṛ / ṝ', guna: 'ar', vrddhi: 'ār', example: '√kṛ → karman (čin) → kārya (účinek); √smṛ → smaraṇa → smārta' },
  { base: 'ḷ', guna: 'al', vrddhi: 'āl', example: '√kḷp → kalpa / kalpanā (představa, projekce mysli)' },
];

export const SAMASA_TYPES = [
  {
    name: 'Tatpuruṣa (určovací pádová)',
    deva: 'तत्पुरुषः',
    rule: 'Druhý člen je hlavní, první ho blíže určuje některým z pádů (2.–7.).',
    examples: [
      'ātma-jñāna = ātmanaḥ jñānam („poznání Já“, 6. pád)',
      'brahma-vidyā = brahmaṇaḥ vidyā („vědění o Brahman“)',
      'jñāna-agni = jñānena agniḥ / jñānasya agniḥ („oheň poznání“)',
    ],
  },
  {
    name: 'Karmadhāraya (přívlastková)',
    deva: 'कर्मधारयः',
    rule: 'Oba členy stojí v témže pádě — první je přívlastkem nebo přirovnáním druhého.',
    examples: [
      'paramātman = paramaḥ ātmā („Nejvyšší Já“)',
      'mahāvākya = mahat vākyam („Velký výrok“)',
      'śānta-citta = śāntam cittam („ztišená mysl“)',
    ],
  },
  {
    name: 'Bahuvrīhi (přivlastňovací)',
    deva: 'बहुव्रीहिः',
    rule: 'Celá složenina je přídavným jménem označujícím nositele vlastnosti, který stojí vně složeniny („mající X“).',
    examples: [
      'sthita-prajña = sthitā prajñā yasya saḥ („ten, jehož moudrost je pevná“ — BG 2.54)',
      'vīta-rāga = vītaḥ rāgaḥ yasmāt saḥ („ten, od něhož odešlo ulpívání“ — Átmabódha 1)',
      'niṣ-kāma = nirgatāḥ kāmāḥ yasmāt („prostý tužeb“)',
    ],
  },
  {
    name: 'Dvandva (slučovací)',
    deva: 'द्वन्द्वः',
    rule: 'Dva nebo více rovnocenných členů spojených významem „a“ (ca).',
    examples: [
      'nāma-rūpa = nāma ca rūpaṃ ca („jméno a forma“)',
      'sukha-duḥkha = sukhaṃ ca duḥkhaṃ ca („radost a bolest“)',
      'dṛk-dṛśya = dṛk ca dṛśyaṃ ca („Vidoucí a viděné“)',
    ],
  },
  {
    name: 'Nañ-tatpuruṣa (záporná)',
    deva: 'नञ्-तत्पुरुषः',
    rule: 'Předpona a- (před souhláskou) nebo an- (před samohláskou) popírá nebo překračuje druhý člen.',
    examples: [
      'a-dvaita = na dvaitam („nedvojnost“)',
      'a-vidyā = na vidyā („nevědomost“)',
      'an-ātman = na ātmā („ne-Já“); an-anta („nekonečný“)',
    ],
  },
  {
    name: 'Avyayībhāva (příslovečná)',
    deva: 'अव्ययीभावः',
    rule: 'Prvním členem je nesklonná předpona či částice; celá složenina funguje jako příslovce ve středním rodě.',
    examples: [
      'yathā-śakti („podle sil“), yathā-bhūtam („jak to skutečně je“)',
      'adhy-ātmam („vzhledem k Já, uvnitř Já“)',
      'praty-akṣam („přímo před očima, bezprostředně“)',
    ],
  },
];

export const TWENTY_UPASARGAS = [
  { pre: 'pra-', deva: 'प्र', sense: 'vpřed, naplno, vyvstat', advaita: 'prajñā (jasný vhled), prabodha (probuzení), prapañca (rozvinutý svět), pramāṇa (zdroj poznání)' },
  { pre: 'parā-', deva: 'परा', sense: 'zpět, mimo, překonání', advaita: 'parā-vidyā (vyšší poznání Brahman), parābhava' },
  { pre: 'apa-', deva: 'अप', sense: 'pryč, odstranit, zrušit', advaita: 'apavāda (odvolání iluze), aparokṣa (bezprostřední, nikoli skrytý)' },
  { pre: 'sam-', deva: 'सम्', sense: 'dohromady, úplně, dokonale', advaita: 'samādhi (sjednocení mysli), saṃsāra (koloběh), samyag-darśana (úplný vhled)' },
  { pre: 'anu-', deva: 'अनु', sense: 'podle, v souladu, přímo za', advaita: 'anubhava (přímá zkušenost), anumāna (úsudek), anuvṛtti (pokračování)' },
  { pre: 'ava-', deva: 'अव', sense: 'dolů, proniknout, odlišit', advaita: 'avagati (plné poznání), avasthā (stav vědomí), avaccheda (vymezení)' },
  { pre: 'niḥ- / nir-', deva: 'निस् / निर्', sense: 'ven, bez, prostý čeho', advaita: 'nirguṇa (bez vlastností), nirvāṇa (vyhasnutí), nirvikalpa (bez myšlenkových dělení)' },
  { pre: 'duḥ- / dur-', deva: 'दुस् / दुर्', sense: 'těžce, zle, obtížně', advaita: 'duḥkha (utrpení), durvijñeya (nesnadno poznatelný)' },
  { pre: 'vi-', deva: 'वि', sense: 'od sebe, rozlišit, rozprostřít', advaita: 'viveka (rozlišování), vidyā (poznání), vikṣepa (rozptýlení/projekce), vivarta (zdánlivá proměna)' },
  { pre: 'ā-', deva: 'आ', sense: 'k sobě, zcela, až po', advaita: 'ānanda (blaženost), ābhāsa (odlesk vědomí), āvaraṇa (zahalenost), āropa (připsání)' },
  { pre: 'ni-', deva: 'नि', sense: 'dovnitř, dolů, pevně', advaita: 'nididhyāsana (hluboké rozjímání), nivṛtti (návrat/odvrácení), nitya (věčný)' },
  { pre: 'adhi-', deva: 'अधि', sense: 'nad, na, opíraje se o', advaita: 'adhyāsa (projekce na podklad), adhiṣṭhāna (podklad), adhikāra (způsobilost žáka)' },
  { pre: 'api-', deva: 'अपि', sense: 'přikrýt, také, k tomu', advaita: 'apidhāna (zakrytí, závoj), api (také, ba i)' },
  { pre: 'ati-', deva: 'अति', sense: 'přes, nad, za hranici', advaita: 'guṇātīta (přesahující tři guny), atindriya (nadsmyslový)' },
  { pre: 'su-', deva: 'सु', sense: 'dobře, snadno, hluboce', advaita: 'suṣupti (hluboký spánek), sukha (štěstí), subodha (snadno pochopitelný)' },
  { pre: 'ut- / ud-', deva: 'उद्', sense: 'vzhůru, ven, povznést', advaita: 'udgītha (chvalozpěv Óm), utpatti (vznik), unmanī (stav nad myslí)' },
  { pre: 'abhi-', deva: 'अभि', sense: 'vstříc, tváří v tvář, zcela', advaita: 'abhimāna (ztotožnění ega), abhyāsa (vytrvalá praxe), abhivyakti (zjevení)' },
  { pre: 'prati-', deva: 'प्रति', sense: 'proti, zpět, k nitru', advaita: 'pratyagātman (vnitřní Já), pratibimba (odraz), pratyakṣa (přímé vnímání), pratiṣedha (popření)' },
  { pre: 'pari-', deva: 'परि', sense: 'kolem dokola, úplně', advaita: 'paripūrṇa (zcela plný), pariṇāma (skutečná proměna), parisaṅkhyāna (rozjímání odloučením)' },
  { pre: 'upa-', deva: 'उप', sense: 'blízko, vedle, u nohou', advaita: 'upaniṣad (usednutí u učitele), upādhi (podmiňující přívažek), upāsanā (meditace), upadeśa (poučení)' },
];

export const SANDHI_RULES = {
  svara: [
    { a: 'a / ā', b: 'a / ā', res: 'ā', rule: 'Savarṇa-dīrgha (splynutí stejnorodých)', ex: 'parama + ātman → paramātman' },
    { a: 'i / ī', b: 'i / ī', res: 'ī', rule: 'Savarṇa-dīrgha', ex: 'muni + īśvara → munīśvara' },
    { a: 'u / ū', b: 'u / ū', res: 'ū', rule: 'Savarṇa-dīrgha', ex: 'guru + upadeśa → gurūpadeśa' },
    { a: 'a / ā', b: 'i / ī', res: 'e', rule: 'Guṇa-sandhi (Pāṇ. 6.1.87)', ex: 'mahā + īśvara → maheśvara; na + iti → neti' },
    { a: 'a / ā', b: 'u / ū', res: 'o', rule: 'Guṇa-sandhi', ex: 'ātma + upadeśa → ātmopadeśa' },
    { a: 'a / ā', b: 'ṛ', res: 'ar', rule: 'Guṇa-sandhi', ex: 'mahā + ṛṣi → maharṣi; brahma + ṛṣi → brahmarṣi' },
    { a: 'a / ā', b: 'e / ai', res: 'ai', rule: 'Vṛddhi-sandhi (Pāṇ. 6.1.88)', ex: 'brahma + eva → brahmaiva; tad + eva → tadeva' },
    { a: 'a / ā', b: 'o / au', res: 'au', rule: 'Vṛddhi-sandhi', ex: 'jñāna + ogha → jñānaugha' },
    { a: 'i / ī', b: 'jiná samohl.', res: 'y + samohl.', rule: 'Yaṇ-sandhi (Pāṇ. 6.1.77)', ex: 'prati + akṣa → pratyakṣa; adhi + āsa → adhyāsa' },
    { a: 'u / ū', b: 'jiná samohl.', res: 'v + samohl.', rule: 'Yaṇ-sandhi', ex: 'anu + aya → anvaya; khalu + idam → khalv idam' },
    { a: 'ṛ', b: 'jiná samohl.', res: 'r + samohl.', rule: 'Yaṇ-sandhi', ex: 'mātṛ + ānanda → mātrānanda' },
    { a: 'e / o', b: 'a', res: "e ’ / o ’", rule: 'Pūrvarūpa (avagraha ऽ)', ex: 'te + api → te ’pi; śivo + aham → śivo ’ham' },
    { a: 'e', b: 'jiná samohl.', res: 'a + samohl.', rule: 'Ayādi (zánik -y-)', ex: 'te + āhuḥ → ta āhuḥ' },
    { a: 'ai / au', b: 'samohl.', res: 'āy / āv', rule: 'Ayādi-sandhi', ex: 'tasmai + uktam → tasmā uktam; dvau + api → dvāv api' },
  ],
  visarga: [
    { a: '-aḥ', b: 'a-', res: "-o ’-", rule: 'Pāṇ. 6.1.113 (nejčastější v šlókách!)', ex: 'śivaḥ + aham → śivo ’ham; ātmā + ...; jīvaḥ + ayam → jīvo ’yam' },
    { a: '-aḥ', b: 'znělá souhl. (g,j,d,b,m,y,r,v,h…)', res: '-o + souhl.', rule: 'Znělá změna -aḥ → -o', ex: 'jīvaḥ + brahma → jīvo brahma; manaḥ + nāśaḥ → mano-nāśaḥ' },
    { a: '-aḥ', b: 'jiná samohl. (ne a-)', res: '-a + samohl.', rule: 'Zánik visargy', ex: 'kṛṣṇaḥ + uvāca → kṛṣṇa uvāca' },
    { a: '-āḥ', b: 'samohl. / znělá souhl.', res: '-ā + ...', rule: 'Zánik visargy po dlouhém ā', ex: 'devāḥ + ūcuḥ → devā ūcuḥ; guṇāḥ + vartante → guṇā vartante' },
    { a: '-iḥ / -uḥ', b: 'samohl. / znělá souhl.', res: '-ir / -ur', rule: 'Rotacismus (ne před r-!)', ex: 'muniḥ + uvāca → munir uvāca; guruḥ + brahma → gurur brahma' },
    { a: '-ḥ', b: 'c / ch', res: '-ś c / -ś ch', rule: 'Palatalizace sykavky', ex: 'manaḥ + ca → manaś ca; kaḥ + cit → kaścit' },
    { a: '-ḥ', b: 't / th', res: '-s t / -s th', rule: 'Dentální sykavka', ex: 'namaḥ + te → namas te; tataḥ + tu → tatas tu' },
    { a: '-ḥ', b: 'k / kh / p / ph', res: '-ḥ (beze změny)', rule: 'Zachování visargy', ex: 'duḥkha, antaḥkaraṇa, prātaḥ-smaraṇa' },
  ],
};
