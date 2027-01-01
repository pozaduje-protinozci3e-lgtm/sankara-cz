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
  {
    id: 'a-m',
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
    id: 'i-m',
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
    label: 'buddhi / śruti (-i, ženský)',
    deva: 'बुद्धि',
    stemEnd: 'i',
    gender: 'femininum',
    customizable: true,
    examples: 'buddhi, śruti, smṛti, bhakti, mukti, śānti, śakti, vṛtti, dṛṣṭi',
    note: 'Nesmírně častý ženský vzor abstrakt na -ti (buddhi, bhakti, mukti, śruti, vṛtti). 3. pád j. č. má tvar buddhyā (z -i + ā).',
    forms: (b, n) => [
      [[b, 'iḥ'], [b, 'ī'], [b, 'ayaḥ']],
      [[b, 'im'], [b, 'ī'], [b, 'īḥ']],
      [[b, 'yā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'aye'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'eḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'eḥ'], [b, 'yoḥ'], [b, 'ī' + n + 'ām']],
      [[b, 'au'], [b, 'yoḥ'], [b, 'iṣu']],
      [[b, 'e'], [b, 'ī'], [b, 'ayaḥ']],
    ],
    defaultWord: 'buddhi',
  },
  {
    id: 'ii-f',
    label: 'devī / nadī (-ī, ženský)',
    deva: 'देवी',
    stemEnd: 'ī',
    gender: 'femininum',
    customizable: true,
    examples: 'devī, nadī, vāṇī, gaurī, laharī, pañcadaśī, upadeśasāhasrī',
    note: 'Vzor pro devī, laharī (Saundarya-laharī), Pañcadaśī. V 1. pádě j. č. nemá visargu (devī).',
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
    id: 'u-m',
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
    id: 'r-m',
    label: 'kartṛ / draṣṭṛ (-ṛ, mužský)',
    deva: 'कर्तृ',
    stemEnd: 'ṛ',
    gender: 'maskulinum',
    customizable: true,
    examples: 'kartṛ (konatel), bhoktṛ (proživatel), draṣṭṛ (vidoucí), pramātṛ',
    note: 'Klíčový vzor pro činitelská jména v advaitě: kartā (konatel), bhoktā (proživatel), draṣṭā (vidoucí), pramātā (poznávající).',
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
    id: 'atman',
    label: 'ātman (-an, mužský · Já)',
    deva: 'आत्मन्',
    stemEnd: 'an',
    gender: 'maskulinum',
    customizable: true,
    examples: 'ātman, paramātman, pratyagātman, antarātman, jīvātman',
    note: 'Nejdůležitější souhláskový kmen advaita-védánty! Všimněte si zachování -a- před -n- (ātmanā, ātmane, ātmanaḥ, ātmani — nikoli *ātmnā).',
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
    id: 'brahman',
    label: 'brahman / karman (-an, střední)',
    deva: 'ब्रह्मन्',
    stemEnd: 'an',
    gender: 'neutrum',
    customizable: true,
    examples: 'brahman, parabrahman, karman, janman, nāman',
    note: 'Střední rod na -an (brahman, karman, nāman): 1. i 2. pád j. č. je bez -n (brahma, karma). Po r se n mění na cerebrální ṇ (brahmaṇā, karmaṇā).',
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
        [[b, 'an'], [b, wk + 'ī'], [b, 'ā' + n + 'i']],
      ];
    },
    defaultWord: 'brahman',
  },
  {
    id: 'as-n',
    label: 'manas (-as, střední · mysl)',
    deva: 'मनस्',
    stemEnd: 'as',
    gender: 'neutrum',
    customizable: true,
    examples: 'manas, tapas, tejas, tamas, rajas, cetas, vacas, namas, śreyas',
    note: 'Vzor pro manas (mysl), tapas, tamas, rajas, tejas. Instrumentál manasā („myslí“), lokativ manasi („v mysli“).',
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
    id: 'in-m',
    label: 'yogin / sākṣin (-in, mužský)',
    deva: 'योगिन्',
    stemEnd: 'in',
    gender: 'maskulinum',
    customizable: true,
    examples: 'yogin, sākṣin (Svědek), jñānin, sannyāsin, dehin, prāṇin, antaryāmin',
    note: 'Vzor pro sākṣī (Svědek), yogī (jogín), jñānī (mudrc), dehin (vtělený). 1. pád j. č. má dlouhé -ī bez -n.',
    forms: (b) => [
      [[b, 'ī'], [b, 'inau'], [b, 'inaḥ']],
      [[b, 'inam'], [b, 'inau'], [b, 'inaḥ']],
      [[b, 'inā'], [b, 'ibhyām'], [b, 'ibhiḥ']],
      [[b, 'ine'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'inaḥ'], [b, 'ibhyām'], [b, 'ibhyaḥ']],
      [[b, 'inaḥ'], [b, 'inoḥ'], [b, 'inām']],
      [[b, 'ini'], [b, 'inoḥ'], [b, 'iṣu']],
      [[b, 'in'], [b, 'inau'], [b, 'inaḥ']],
    ],
    defaultWord: 'yogin',
  },
  {
    id: 'vat-m',
    label: 'bhagavat (-vat/-mat, mužský)',
    deva: 'भगवत्',
    stemEnd: 'vat',
    gender: 'maskulinum',
    customizable: true,
    examples: 'bhagavat, ātmavat, śrīmat, buddhimat, dhīmat',
    note: '1. pád j. č. je bhagavān („Vznešený Pán“ — śrī-bhagavān uvāca v Bhagavadgítě!), oslovení bhagavan.',
    forms: (b) => [
      [[b, 'vān'], [b, 'vantau'], [b, 'vantaḥ']],
      [[b, 'vantam'], [b, 'vantau'], [b, 'vataḥ']],
      [[b, 'vatā'], [b, 'vadbhyām'], [b, 'vadbhiḥ']],
      [[b, 'vate'], [b, 'vadbhyām'], [b, 'vadbhyaḥ']],
      [[b, 'vataḥ'], [b, 'vadbhyām'], [b, 'vadbhyaḥ']],
      [[b, 'vataḥ'], [b, 'vatoḥ'], [b, 'vatām']],
      [[b, 'vati'], [b, 'vatoḥ'], [b, 'vatsu']],
      [[b, 'van'], [b, 'vantau'], [b, 'vantaḥ']],
    ],
    defaultWord: 'bhagavat',
  },
  {
    id: 'aham',
    label: 'aham (zájmeno 1. os. · já)',
    deva: 'अहम्',
    stemEnd: '',
    gender: 'zájmeno (1. os.)',
    customizable: false,
    examples: 'Ahaṃ brahmāsmi · Śivo ’ham · Aham ātmā',
    note: 'Zájmeno „já“ (kmen asmad) — základ mahāvākyi Ahaṃ brahmāsmi. V závorkách jsou časté příklonné tvary (mā, me, naḥ).',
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
    label: 'tvam (zájmeno 2. os. · ty)',
    deva: 'त्वम्',
    stemEnd: '',
    gender: 'zájmeno (2. os.)',
    customizable: false,
    examples: 'Tat tvam asi · Tava prasādāt · Tvayi',
    note: 'Zájmeno „ty“ (kmen yuṣmad) — srdce mahāvākyi Tat tvam asi („To jsi ty“) v Chāndogya-upaniṣadě.',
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
    id: 'tad-n',
    label: 'tad (zájmeno „to“ · m./n.)',
    deva: 'तद्',
    stemEnd: '',
    gender: 'zájmeno (neutrum)',
    customizable: false,
    examples: 'Tat tvam asi · Tasmāt · Tasmin · Tena',
    note: 'Ukazovací zájmeno tat („To“ — označení transcendentního Brahman v Tat tvam asi). Mužský 1. pád j. č. je saḥ (v sandhi často sa), ženský sā.',
    forms: () => [
      [['tat', ' (m. saḥ)'], ['te', ' (m. tau)'], ['tāni', ' (m. te)']],
      [['tat', ' (m. tam)'], ['te', ' (m. tau)'], ['tāni', ' (m. tān)']],
      [['tena', ''], ['tābhyām', ''], ['taiḥ', '']],
      [['tasmai', ''], ['tābhyām', ''], ['tebhyaḥ', '']],
      [['tasmāt', ''], ['tābhyām', ''], ['tebhyaḥ', '']],
      [['tasya', ''], ['tayoḥ', ''], ['teṣām', '']],
      [['tasmin', ''], ['tayoḥ', ''], ['teṣu', '']],
      [['—', ''], ['—', ''], ['—', '']],
    ],
    defaultWord: 'tat',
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
