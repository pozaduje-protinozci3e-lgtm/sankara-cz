// ============================================================================
// Sandhi-vědomý rozkladač sanskrtských složenin (Samāsa-vigraha) a Cvi-tvarů
// pro sankara.cz — napojený na ~5 500 kmenů z celého korpusu 48 knih
//
// Umí:
//   1. Cvi-složeniny s kořeny √kṛ a √bhū (Pāṇini 5.4.50): sādhāraṇīkaroti,
//      viṣayīkaroti, ekībhavati, pañcīkaraṇa, bhasmīkṛta, vaśīkaroti, svīkaroti…
//   2. Složeniny se spojovníky (sattva-śuddhi, akartṛtva-ekatva, ṣaḍ-vikriyā)
//   3. Dlouhé souvislé složeniny (2 až 10 členů!) metodou Viterbi DP se sandhi
//      reverzí (savarṇa-dīrgha, guṇa, vṛddhi, yaṇ, souhláskové sandhi, ṇatva,
//      koncové -api/-eva, souhláskové pádové koncovky -cetas-aḥ, -arthin-ā…)
//   4. Určení druhu samásy + český překlad CELÉ složeniny pod zeleným štítkem
//      + rozbor každého jednotlivého členu s odkazy na Kořeny, Časovač a Skloňovač
// ============================================================================

import { iastToDeva } from './grammar-engine.mjs';
import { toAsciiKey } from './form-analyzer.mjs';
import { buildVigrahaAndCzech } from './czech-vigraha.mjs';

// ----------------------------------------------------------------------------
// 1. Jádrová kurátorovaná zásobárna členů složenin (nejvyšší priorita)
//    Formát: [compFormIast, lemmaIast, pos, meaningCz, opts?]
// ----------------------------------------------------------------------------
const SAMASA_LEXICON = [
  // Číslovky (pro Dvigu)
  ['eka', 'eka', 'číslovka / příd. jm.', 'jeden, jediný, nedvojný', { kind: 'num', pat: 'a-m' }],
  ['dvi', 'dvi', 'číslovka', 'dva, dvojí', { kind: 'num' }],
  ['dvaya', 'dvaya', 'podst. jm. (stř.)', 'dvojice, dvojnost', { kind: 'noun', pat: 'a-n' }],
  ['tri', 'tri', 'číslovka', 'tři, trojí', { kind: 'num' }],
  ['traya', 'traya', 'podst. jm. (stř.)', 'trojice', { kind: 'noun', pat: 'a-n' }],
  ['trayī', 'trayī', 'podst. jm. (žen.)', 'trojice (Prasthānatrayī)', { kind: 'noun', pat: 'ii-f' }],
  ['catur', 'catur', 'číslovka', 'čtyři, čtverý', { kind: 'num' }],
  ['catuṣṭaya', 'catuṣṭaya', 'podst. jm. (stř.)', 'čtveřice (sādhana-catuṣṭaya)', { kind: 'noun', pat: 'a-n' }],
  ['pañca', 'pañcan', 'číslovka', 'pět, paterý', { kind: 'num' }],
  ['ṣaṭ', 'ṣaṣ', 'číslovka', 'šest, šesterý', { kind: 'num' }],
  ['ṣaḍ', 'ṣaṣ', 'číslovka', 'šest (znělé sandhi)', { kind: 'num' }],
  ['sapta', 'saptan', 'číslovka', 'sedm', { kind: 'num' }],
  ['aṣṭa', 'aṣṭan', 'číslovka', 'osm', { kind: 'num' }],
  ['nava', 'navan', 'číslovka', 'devět', { kind: 'num' }],
  ['daśa', 'daśan', 'číslovka', 'deset', { kind: 'num' }],
  ['śata', 'śata', 'číslovka / podst. jm.', 'sto', { kind: 'num', pat: 'a-n' }],
  ['sahasra', 'sahasra', 'číslovka / podst. jm.', 'tisíc', { kind: 'num', pat: 'a-n' }],
  ['sāhasrī', 'sāhasrī', 'podst. jm. (žen.)', 'tisíciverší', { kind: 'noun', pat: 'ii-f' }],

  // Příslovečné a předložkové první členy (Avyayībhāva & Bahuvrīhi)
  ['yathā', 'yathā', 'příslovce (avyaya)', 'podle, jak, v souladu s', { kind: 'avy' }],
  ['yāvat', 'yāvat', 'příslovce (avyaya)', 'po celou dobu, dokud', { kind: 'avy' }],
  ['yāvaj', 'yāvat', 'příslovce (sandhi t→j)', 'po celou dobu, dokud (yāvaj-jīvam)', { kind: 'avy' }],
  ['prati', 'prati', 'předpona / příslovce', 'proti, ke každému, zpět', { kind: 'avy' }],
  ['pratyak', 'pratyañc', 'příd. jm. / příslovce', 'obrácený dovnitř, vnitřní', { kind: 'adj' }],
  ['pratyag', 'pratyañc', 'příd. jm. (sandhi k→g)', 'obrácený dovnitř, vnitřní', { kind: 'adj' }],
  ['antar', 'antar', 'příslovce / předpona', 'uvnitř, vnitřní', { kind: 'adj' }],
  ['bahir', 'bahis', 'příslovce / předpona', 'vně, vnější', { kind: 'adj' }],
  ['svayam', 'svayam', 'příslovce (avyaya)', 'sám od sebe, vlastním světlem', { kind: 'avy' }],
  ['sākṣāt', 'sākṣāt', 'příslovce (avyaya)', 'přímo, bezprostředně', { kind: 'avy' }],
  ['īṣat', 'īṣat', 'příslovce (avyaya)', 'nepatrně, maličko', { kind: 'avy' }],
  ['īṣan', 'īṣat', 'příslovce (sandhi t→n)', 'nepatrně, maličko (před m/n)', { kind: 'avy' }],
  ['nir', 'niḥ / nir', 'předpona (bez-)', 'prostý, bez, zbavený čeho', { kind: 'neg' }],
  ['niḥ', 'niḥ / nis', 'předpona (bez-)', 'prostý, bez', { kind: 'neg' }],
  ['niṣ', 'niḥ / nis', 'předpona (bez-)', 'prostý, bez', { kind: 'neg' }],
  ['nis', 'niḥ / nis', 'předpona (bez-)', 'prostý, bez', { kind: 'neg' }],
  ['dur', 'duḥ / dur', 'předpona', 'těžko, obtížně, zlý', { kind: 'pre' }],
  ['su', 'su', 'předpona', 'dobře, snadno, vznešený', { kind: 'pre' }],
  ['sa', 'saha / sa-', 'předpona (s-)', 'spolu s, obdařený čím', { kind: 'pre' }],
  ['an', 'an- (nañ)', 'záporná předpona', 'ne-, bez- (před samohláskou)', { kind: 'neg' }],

  // Klíčová přídavná jména a první členy Karmadhāraya
  ['parama', 'parama', 'příd. jm.', 'nejvyšší, absolutní', { kind: 'adj', pat: 'a-m' }],
  ['para', 'para', 'příd. jm.', 'vyšší, nejvyšší, jiný', { kind: 'adj', pat: 'a-m' }],
  ['apara', 'apara', 'příd. jm.', 'nižší, jiný', { kind: 'adj', pat: 'a-m' }],
  ['mahā', 'mahat', 'příd. jm.', 'velký, vznešený', { kind: 'adj', pat: 'vat-m' }],
  ['mahat', 'mahat', 'příd. jm.', 'velký, rozsáhlý', { kind: 'adj', pat: 'vat-m' }],
  ['sva', 'sva', 'zájmeno / příd. jm.', 'vlastní, přirozený', { kind: 'pron', pat: 'a-m' }],
  ['sarva', 'sarva', 'zájmeno / příd. jm.', 'všechen, veškerý, celý', { kind: 'pron', pat: 'tad-n' }],
  ['viśva', 'viśva', 'příd. / podst. jm.', 'všechen, vesmírný', { kind: 'adj', pat: 'a-m' }],
  ['nitya', 'nitya', 'příd. jm.', 'věčný, neproměnný', { kind: 'adj', pat: 'a-m' }],
  ['anitya', 'anitya', 'příd. jm.', 'pomíjivý, nestálý', { kind: 'adj', pat: 'a-m' }],
  ['śuddha', 'śuddha', 'příčestí / příd. jm.', 'čistý, neposkvrněný (√śudh)', { kind: 'part', pat: 'a-m', rootId: 'ext-sudh' }],
  ['pūrṇa', 'pūrṇa', 'příčestí / příd. jm.', 'plný, zalitý, dokonalý (√pṝ)', { kind: 'part', pat: 'a-m', rootId: 'ext-pr-fill' }],
  ['kevala', 'kevala', 'příd. jm.', 'jediný, čistý', { kind: 'adj', pat: 'a-m' }],
  ['advaita', 'advaita', 'příd. / podst. jm.', 'nedvojný, nedvojnost', { kind: 'adj', pat: 'a-n' }],
  ['advitīya', 'advitīya', 'příd. jm.', 'bez druhého, jedinečný', { kind: 'adj', pat: 'a-m' }],
  ['sthūla', 'sthūla', 'příd. jm.', 'hrubý, hmotný', { kind: 'adj', pat: 'a-m' }],
  ['sūkṣma', 'sūkṣma', 'příd. jm.', 'jemný, subtilní', { kind: 'adj', pat: 'a-m' }],
  ['pūrva', 'pūrva', 'příd. jm.', 'předchozí, prvotní', { kind: 'adj', pat: 'a-m' }],
  ['pūrvaka', 'pūrvaka', 'příd. jm. (zadní člen)', 'předcházený čím, mající za základ', { kind: 'adj', pat: 'a-m' }],
  ['sahita', 'sahita', 'příčestí / příd. jm.', 'spojený s, doprovázený čím', { kind: 'part', pat: 'a-m' }],
  ['uttara', 'uttara', 'příd. jm.', 'následující, vyšší', { kind: 'adj', pat: 'a-m' }],
  ['uttama', 'uttama', 'příd. jm.', 'nejlepší, nejvyšší', { kind: 'adj', pat: 'a-m' }],
  ['antara', 'antara', 'příd. / podst. jm.', 'jiný, další, vnitřní', { kind: 'adj', pat: 'a-n' }],
  ['anya', 'anya', 'zájmeno / příd. jm.', 'jiný, odlišný', { kind: 'pron', pat: 'a-m' }],
  ['sama', 'sama', 'příd. jm.', 'stejný, vyrovnaný', { kind: 'adj', pat: 'a-m' }],
  ['samyak', 'samyañc', 'příd. jm. / příslovce', 'správný, úplný', { kind: 'adj' }],
  ['samyag', 'samyañc', 'příd. jm. (sandhi k→g)', 'správný, úplný', { kind: 'adj' }],
  ['mithyā', 'mithyā', 'příslovce', 'klamný, zdánlivý', { kind: 'adj' }],
  ['śīta', 'śīta', 'příd. / podst. jm.', 'chlad, studený', { kind: 'adj', pat: 'a-n' }],
  ['uṣṇa', 'uṣṇa', 'příd. / podst. jm.', 'horko, žár', { kind: 'adj', pat: 'a-n' }],
  ['sthira', 'sthira', 'příd. jm.', 'pevný, stálý', { kind: 'adj', pat: 'a-m' }],
  ['acala', 'acala', 'příd. jm.', 'nehybný, pevný', { kind: 'adj', pat: 'a-m' }],
  ['amṛta', 'amṛta', 'příd. / podst. jm.', 'nesmrtelný, nektar', { kind: 'adj', pat: 'a-n', rootId: 'mr' }],
  ['akṣara', 'akṣara', 'příd. / podst. jm.', 'nepomíjivý, slabika Óm', { kind: 'adj', pat: 'a-n' }],
  ['parokṣa', 'parokṣa', 'příd. jm.', 'nepřímý, skrytý', { kind: 'adj', pat: 'a-m' }],
  ['aparokṣa', 'aparokṣa', 'příd. jm.', 'bezprostřední, přímý', { kind: 'adj', pat: 'a-m' }],
  ['pratyakṣa', 'pratyakṣa', 'příd. / podst. jm.', 'přímý, smyslové vnímání', { kind: 'adj', pat: 'a-n' }],
  ['niḥśreyasa', 'niḥśreyasa', 'podst. jm. (stř.)', 'nejvyšší dobro, osvobození', { kind: 'noun', pat: 'a-n' }],
  ['ānantarya', 'ānantarya', 'podst. jm. (stř.)', 'bezprostřední následnost', { kind: 'noun', pat: 'a-n' }],
  ['tat', 'tad', 'zájmeno', 'to, ono, Brahman', { kind: 'pron', pat: 'tad-n', firstOnly: true }],
  ['tad', 'tad', 'zájmeno (sandhi t→d)', 'to, ono, Brahman', { kind: 'pron', pat: 'tad-n', firstOnly: true }],
  ['mat', 'asmad', 'zájmeno 1. os.', 'můj, mně', { kind: 'pron', pat: 'aham', firstOnly: true }],
  ['mad', 'asmad', 'zájmeno 1. os.', 'můj, mně', { kind: 'pron', pat: 'aham', firstOnly: true }],
  ['tvat', 'yuṣmad', 'zájmeno 2. os.', 'tvůj, tebe', { kind: 'pron', pat: 'tvam', firstOnly: true }],

  // Slovesná příčestí a dějové členy
  ['sat', 'sat', 'příčestí / podst. jm.', 'Jsoucno, čisté Bytí (√as)', { kind: 'part', rootId: 'as' }],
  ['sac', 'sat', 'příčestí (sandhi t→c)', 'Jsoucno, čisté Bytí (√as)', { kind: 'part', rootId: 'as' }],
  ['sad', 'sat', 'příčestí (sandhi t→d)', 'Jsoucno, čisté Bytí (√as)', { kind: 'part', rootId: 'as' }],
  ['asat', 'asat', 'příd. / podst. jm.', 'nejsoucí, klamné zdání', { kind: 'adj', rootId: 'as' }],
  ['cit', 'cit', 'podst. jm. (žen.)', 'čisté Vědomí (√cit)', { kind: 'noun', rootId: 'cit' }],
  ['cid', 'cit', 'podst. jm. (sandhi t→d)', 'čisté Vědomí (√cit)', { kind: 'noun', rootId: 'cit' }],
  ['cin', 'cit', 'podst. jm. (sandhi t→n)', 'čisté Vědomí (√cit)', { kind: 'noun', rootId: 'cit' }],
  ['sthita', 'sthita', 'příčestí min. (-ta)', 'pevný, zakotvený (√sthā)', { kind: 'part', pat: 'a-m', rootId: 'stha' }],
  ['mukta', 'mukta', 'příčestí min. (-ta)', 'osvobozený, oproštěný (√muc)', { kind: 'part', pat: 'a-m', rootId: 'muc' }],
  ['yukta', 'yukta', 'příčestí min. (-ta)', 'spojený, soustředěný (√yuj)', { kind: 'part', pat: 'a-m', rootId: 'yuj' }],
  ['baddha', 'baddha', 'příčestí min. (-ta)', 'spoutaný, svázaný (√bandh)', { kind: 'part', pat: 'a-m', rootId: 'bandh' }],
  ['siddha', 'siddha', 'příčestí min. (-ta)', 'dovršený, prokázaný (√sidh)', { kind: 'part', pat: 'a-m', rootId: 'sidh' }],
  ['jīvan', 'jīvat', 'příčestí přít. (-ant)', 'žijící, zaživa (√jīv)', { kind: 'part', rootId: 'jiv' }],
  ['gata', 'gata', 'příčestí min. (-ta)', 'odešlý, zbavený (√gam)', { kind: 'part', pat: 'a-m', rootId: 'gam' }],
  ['prāpta', 'prāpta', 'příčestí min. (-ta)', 'dosažený, nabytý (pra+√āp)', { kind: 'part', pat: 'a-m', rootId: 'ap' }],
  ['vyāpta', 'vyāpta', 'příčestí min. (-ta)', 'prostoupený (vi+√āp)', { kind: 'part', pat: 'a-m', rootId: 'ap' }],
  ['kṛta', 'kṛta', 'příčestí min. (-ta)', 'vykonaný, učiněný (√kṛ)', { kind: 'part', pat: 'a-n', rootId: 'kr' }],
  ['ukta', 'ukta', 'příčestí min. (-ta)', 'řečený, vyřčený (√vac)', { kind: 'part', pat: 'a-n', rootId: 'vac' }],
  ['prokta', 'prokta', 'příčestí min. (-ta)', 'vyložený, prohlášený (pra+√vac)', { kind: 'part', pat: 'a-n', rootId: 'vac' }],
  ['jñāta', 'jñāta', 'příčestí min. (-ta)', 'poznaný, známý (√jñā)', { kind: 'part', pat: 'a-n', rootId: 'jna' }],
  ['dṛṣṭa', 'dṛṣṭa', 'příčestí min. (-ta)', 'spatřený, viděný (√dṛś)', { kind: 'part', pat: 'a-n', rootId: 'drs' }],
  ['śruta', 'śruta', 'příčestí min. (-ta)', 'slyšený, zjevený (√śru)', { kind: 'part', pat: 'a-n', rootId: 'sru' }],
  ['jāta', 'jāta', 'příčestí min. (-ta)', 'zrozený, vzniklý (√jan)', { kind: 'part', pat: 'a-m', rootId: 'jan' }],
  ['janya', 'janya', 'gerundivum (-ya)', 'zrozený z, způsobený (√jan)', { kind: 'part', pat: 'a-m', rootId: 'jan' }],
  ['bhūta', 'bhūta', 'příčestí / podst. jm.', 'vzniklý; bytost, živel (√bhū)', { kind: 'noun', pat: 'a-n', rootId: 'bhu' }],
  ['jita', 'jita', 'příčestí min. (-ta)', 'přemožený, ovládnutý (√ji)', { kind: 'part', pat: 'a-m', rootId: 'ext-ji' }],
  ['chinna', 'chinna', 'příčestí min. (-na)', 'proťatý, přerušený (√chid)', { kind: 'part', pat: 'a-m', rootId: 'chid' }],
  ['śānta', 'śānta', 'příčestí min. (-ta)', 'utišený, klidný (√śam)', { kind: 'part', pat: 'a-m', rootId: 'sam' }],
  ['dānta', 'dānta', 'příčestí min. (-ta)', 'sebeovládaný (√dam)', { kind: 'part', pat: 'a-m', rootId: 'ext-dam' }],
  ['tyakta', 'tyakta', 'příčestí min. (-ta)', 'zanechaný, opuštěný (√tyaj)', { kind: 'part', pat: 'a-m', rootId: 'tyaj' }],
  ['samāhita', 'samāhita', 'příčestí min. (-ta)', 'soustředěný v samādhi (sam+ā+√dhā)', { kind: 'part', pat: 'a-m', rootId: 'dha' }],
  ['vihita', 'vihita', 'příčestí min. (-ta)', 'předepsaný (vi+√dhā)', { kind: 'part', pat: 'a-n', rootId: 'dha' }],
  ['nihita', 'nihita', 'příčestí min. (-ta)', 'uložený uvnitř (ni+√dhā)', { kind: 'part', pat: 'a-m', rootId: 'dha' }],
  ['āśrita', 'āśrita', 'příčestí min. (-ta)', 'opřený o (ā+√śri)', { kind: 'part', pat: 'a-m', rootId: 'sri' }],
  ['sammūḍha', 'sammūḍha', 'příčestí min. (-ta)', 'zcela zmatený, zaslepený (sam+√muh)', { kind: 'part', pat: 'a-m', rootId: 'ext-muh' }],
  ['mūḍha', 'mūḍha', 'příčestí min. (-ta)', 'zmatený, zaslepený (√muh)', { kind: 'part', pat: 'a-m', rootId: 'ext-muh' }],
  ['āviṣṭa', 'āviṣṭa', 'příčestí min. (-ta)', 'přemožený, prostoupený (ā+√viś)', { kind: 'part', pat: 'a-m', rootId: 'vis' }],
  ['juṣṭa', 'juṣṭa', 'příčestí min. (-ta)', 'vyhledávaný, pěstovaný (√juṣ)', { kind: 'part', pat: 'a-m' }],
  ['upaśama', 'upaśama', 'podst. jm. (muž.)', 'utišení, zklidnění (upa+√śam)', { kind: 'noun', pat: 'a-m', rootId: 'sam' }],

  // Kmenové formy podstatných jmen na -an/-in/-as/-t
  ['ātma', 'ātman', 'podst. jm. (muž. -an)', 'Já, nejvyšší Vědomí', { kind: 'noun', pat: 'atman' }],
  ['ātman', 'ātman', 'podst. jm. (muž. -an)', 'Já, nejvyšší Vědomí', { kind: 'noun', pat: 'atman' }],
  ['brahma', 'brahman', 'podst. jm. (stř. -an)', 'Brahman, nekonečné Absolutno', { kind: 'noun', pat: 'brahman' }],
  ['brahman', 'brahman', 'podst. jm. (stř. -an)', 'Brahman, nekonečné Absolutno', { kind: 'noun', pat: 'brahman' }],
  ['karma', 'karman', 'podst. jm. (stř. -an)', 'čin, jednání', { kind: 'noun', pat: 'brahman' }],
  ['nāma', 'nāman', 'podst. jm. (stř. -an)', 'jméno, pojmenování', { kind: 'noun', pat: 'brahman' }],
  ['janma', 'janman', 'podst. jm. (stř. -an)', 'zrození, původ', { kind: 'noun', pat: 'brahman' }],
  ['yogi', 'yogin', 'podst. jm. (muž. -in)', 'jogín', { kind: 'noun', pat: 'in-m' }],
  ['sākṣi', 'sākṣin', 'podst. jm. (muž. -in)', 'svědek, pozorující Vědomí', { kind: 'noun', pat: 'in-m' }],
  ['dehi', 'dehin', 'podst. jm. (muž. -in)', 'vtělený, nositel těla', { kind: 'noun', pat: 'in-m' }],
  ['prāṇi', 'prāṇin', 'podst. jm. (muž. -in)', 'živá bytost', { kind: 'noun', pat: 'in-m' }],
  ['arthin', 'arthin', 'příd. / podst. jm. (-in)', 'usilující o, toužící po', { kind: 'adj', pat: 'in-m' }],
  ['mano', 'manas', 'podst. jm. (sandhi -as→-o)', 'mysl', { kind: 'noun', pat: 'as-n' }],
  ['manas', 'manas', 'podst. jm. (stř. -as)', 'mysl', { kind: 'noun', pat: 'as-n' }],
  ['cetas', 'cetas', 'podst. jm. (stř. -as)', 'mysl, vědomí, nitro', { kind: 'noun', pat: 'as-n', rootId: 'cit' }],
  ['tapo', 'tapas', 'podst. jm. (sandhi -as→-o)', 'askeze, duchovní žár', { kind: 'noun', pat: 'as-n' }],
  ['tapas', 'tapas', 'podst. jm. (stř. -as)', 'askeze, duchovní žár', { kind: 'noun', pat: 'as-n' }],
  ['tejo', 'tejas', 'podst. jm. (sandhi -as→-o)', 'zář, jas, oheň', { kind: 'noun', pat: 'as-n' }],
  ['tejas', 'tejas', 'podst. jm. (stř. -as)', 'zář, jas, oheň', { kind: 'noun', pat: 'as-n' }],
  ['tamo', 'tamas', 'podst. jm. (sandhi -as→-o)', 'temnota, netečnost', { kind: 'noun', pat: 'as-n' }],
  ['tamas', 'tamas', 'podst. jm. (stř. -as)', 'temnota, netečnost', { kind: 'noun', pat: 'as-n' }],
  ['rajo', 'rajas', 'podst. jm. (sandhi -as→-o)', 'vášeň, aktivita', { kind: 'noun', pat: 'as-n' }],
  ['rajas', 'rajas', 'podst. jm. (stř. -as)', 'vášeň, aktivita', { kind: 'noun', pat: 'as-n' }],
  ['jagat', 'jagat', 'podst. jm. (stř.)', 'svět, vesmír', { kind: 'noun' }],
  ['jagad', 'jagat', 'podst. jm. (sandhi t→d)', 'svět, vesmír', { kind: 'noun' }],
  ['vāk', 'vāc', 'podst. jm. (žen.)', 'řeč, slovo', { kind: 'noun' }],
  ['vāg', 'vāc', 'podst. jm. (sandhi k→g)', 'řeč, slovo', { kind: 'noun' }],

  // Jádrová podstatná jména
  ['artha', 'artha', 'podst. jm. (muž.)', 'význam, skutečnost, cíl, účel', { kind: 'noun', pat: 'a-m' }],
  ['rūpa', 'rūpa', 'podst. jm. (stř.)', 'tvar, podoba, podstata', { kind: 'noun', pat: 'a-n' }],
  ['bhāva', 'bhāva', 'podst. jm. (muž.)', 'bytí, stav, povaha (√bhū)', { kind: 'noun', pat: 'a-m', rootId: 'bhu' }],
  ['abhāva', 'abhāva', 'podst. jm. (muž.)', 'nebytí, nepřítomnost', { kind: 'noun', pat: 'a-m', rootId: 'bhu' }],
  ['deha', 'deha', 'podst. jm. (muž.)', 'tělo', { kind: 'noun', pat: 'a-m' }],
  ['śarīra', 'śarīra', 'podst. jm. (stř.)', 'tělo (pomíjivé)', { kind: 'noun', pat: 'a-n' }],
  ['indriya', 'indriya', 'podst. jm. (stř.)', 'smysl, smyslový orgán', { kind: 'noun', pat: 'a-n' }],
  ['buddhi', 'buddhi', 'podst. jm. (žen.)', 'intelekt, rozlišující mysl', { kind: 'noun', pat: 'i-f' }],
  ['citta', 'citta', 'podst. jm. (stř.)', 'mysl, vědomí', { kind: 'noun', pat: 'a-n' }],
  ['prāṇa', 'prāṇa', 'podst. jm. (muž.)', 'životní dech', { kind: 'noun', pat: 'a-m' }],
  ['kośa', 'kośa', 'podst. jm. (muž.)', 'obal, pouzdro', { kind: 'noun', pat: 'a-m' }],
  ['guṇa', 'guṇa', 'podst. jm. (muž.)', 'vlastnost, složka přírody', { kind: 'noun', pat: 'a-m' }],
  ['sattva', 'sattva', 'podst. jm. (stř.)', 'čistota, jas, harmonie', { kind: 'noun', pat: 'a-n' }],
  ['dharma', 'dharma', 'podst. jm. (muž.)', 'řád, povinnost, přirozenost', { kind: 'noun', pat: 'a-m' }],
  ['adharma', 'adharma', 'podst. jm. (muž.)', 'bezpráví, neřád', { kind: 'noun', pat: 'a-m' }],
  ['jñāna', 'jñāna', 'podst. jm. (stř.)', 'poznání, vědění (√jñā)', { kind: 'noun', pat: 'a-n', rootId: 'jna' }],
  ['ajñāna', 'ajñāna', 'podst. jm. (stř.)', 'nevědomost', { kind: 'noun', pat: 'a-n', rootId: 'jna' }],
  ['vijñāna', 'vijñāna', 'podst. jm. (stř.)', 'rozlišující poznání', { kind: 'noun', pat: 'a-n', rootId: 'jna' }],
  ['prajñā', 'prajñā', 'podst. jm. (žen.)', 'moudrost, jasné vědomí', { kind: 'noun', pat: 'aa-f', rootId: 'jna' }],
  ['prajña', 'prajñā', 'člen složeniny (bahuvrīhi)', 'moudrost, jasné vědomí', { kind: 'noun', pat: 'aa-f', rootId: 'jna' }],
  ['vidyā', 'vidyā', 'podst. jm. (žen.)', 'poznání, vědění (√vid)', { kind: 'noun', pat: 'aa-f', rootId: 'vid' }],
  ['avidyā', 'avidyā', 'podst. jm. (žen.)', 'nevědomost', { kind: 'noun', pat: 'aa-f', rootId: 'vid' }],
  ['māyā', 'māyā', 'podst. jm. (žen.)', 'májá, klamná moc zdání', { kind: 'noun', pat: 'aa-f' }],
  ['jīva', 'jīva', 'podst. jm. (muž.)', 'individuální duše, život', { kind: 'noun', pat: 'a-m', rootId: 'jiv' }],
  ['īśvara', 'īśvara', 'podst. jm. (muž.)', 'Pán, Stvořitel', { kind: 'noun', pat: 'a-m', rootId: 'is' }],
  ['īśa', 'īśa', 'podst. jm. (muž.)', 'Pán, vládce', { kind: 'noun', pat: 'a-m', rootId: 'is' }],
  ['veda', 'veda', 'podst. jm. (muž.)', 'Véda, posvátné vědění', { kind: 'noun', pat: 'a-m', rootId: 'vid' }],
  ['anta', 'anta', 'podst. jm. (muž.)', 'konec, dovršení, závěr', { kind: 'noun', pat: 'a-m' }],
  ['śāstra', 'śāstra', 'podst. jm. (stř.)', 'písmo, posvátná nauka', { kind: 'noun', pat: 'a-n' }],
  ['śruti', 'śruti', 'podst. jm. (žen.)', 'zjevené písmo (√śru)', { kind: 'noun', pat: 'i-f', rootId: 'sru' }],
  ['smṛti', 'smṛti', 'podst. jm. (žen.)', 'tradice, paměť (√smṛ)', { kind: 'noun', pat: 'i-f', rootId: 'smr' }],
  ['vākya', 'vākya', 'podst. jm. (stř.)', 'výrok, věta (√vac)', { kind: 'noun', pat: 'a-n', rootId: 'vac' }],
  ['jijñāsā', 'jijñāsā', 'podst. jm. (žen.)', 'touha poznat (√jñā)', { kind: 'noun', pat: 'aa-f', rootId: 'jna' }],
  ['mokṣa', 'mokṣa', 'podst. jm. (muž.)', 'osvobození (√muc)', { kind: 'noun', pat: 'a-m', rootId: 'muc' }],
  ['mukti', 'mukti', 'podst. jm. (žen.)', 'vysvobození, svoboda (√muc)', { kind: 'noun', pat: 'i-f', rootId: 'muc' }],
  ['kaivalya', 'kaivalya', 'podst. jm. (stř.)', 'naprostá jednota, osvobození', { kind: 'noun', pat: 'a-n' }],
  ['saṃnyāsa', 'saṃnyāsa', 'podst. jm. (muž.)', 'zřeknutí se činů', { kind: 'noun', pat: 'a-m' }],
  ['sannyāsa', 'saṃnyāsa', 'podst. jm. (muž.)', 'zřeknutí se činů', { kind: 'noun', pat: 'a-m' }],
  ['niṣṭhā', 'niṣṭhā', 'podst. jm. (žen.)', 'pevné spočinutí, zakotvení', { kind: 'noun', pat: 'aa-f', rootId: 'stha' }],
  ['niṣṭha', 'niṣṭhā', 'podst. jm. / příd. jm.', 'pevně zakotvený v', { kind: 'noun', pat: 'aa-f', rootId: 'stha' }],
  ['lakṣaṇa', 'lakṣaṇa', 'podst. jm. (stř.)', 'znak, povaha, vymezení', { kind: 'noun', pat: 'a-n' }],
  ['nirūpaṇa', 'nirūpaṇa', 'podst. jm. (stř.)', 'vyložení, určení povahy', { kind: 'noun', pat: 'a-n', rootId: 'rup' }],
  ['anuṣṭhāna', 'anuṣṭhāna', 'podst. jm. (stř.)', 'vykonávání, praktická praxe', { kind: 'noun', pat: 'a-n', rootId: 'stha' }],
  ['pradarśana', 'pradarśana', 'podst. jm. (stř.)', 'názorné ukázání, předvedení', { kind: 'noun', pat: 'a-n', rootId: 'drs' }],
  ['hiṃsā', 'hiṃsā', 'podst. jm. (žen.)', 'ubližování, násilí', { kind: 'noun', pat: 'aa-f' }],
  ['agnihotra', 'agnihotra', 'podst. jm. (stř.)', 'védská oběť ohni', { kind: 'noun', pat: 'a-n' }],
  ['śrauta', 'śrauta', 'příd. jm.', 'védský (podle śruti)', { kind: 'adj', pat: 'a-m', rootId: 'sru' }],
  ['smārta', 'smārta', 'příd. jm.', 'tradiční (podle smṛti)', { kind: 'adj', pat: 'a-m', rootId: 'smr' }],
  ['sukha', 'sukha', 'podst. jm. (stř.)', 'štěstí, radost', { kind: 'noun', pat: 'a-n' }],
  ['duḥkha', 'duḥkha', 'podst. jm. (stř.)', 'utrpení, strast', { kind: 'noun', pat: 'a-n' }],
  ['ānanda', 'ānanda', 'podst. jm. (muž.)', 'blaženost, plnost', { kind: 'noun', pat: 'a-m' }],
  ['śānti', 'śānti', 'podst. jm. (žen.)', 'mír, klid (√śam)', { kind: 'noun', pat: 'i-f', rootId: 'sam' }],
  ['satya', 'satya', 'podst. jm. (stř.)', 'pravda, skutečnost', { kind: 'noun', pat: 'a-n' }],
  ['tattva', 'tattva', 'podst. jm. (stř.)', 'skutečnost, pravá podstata', { kind: 'noun', pat: 'a-n' }],
  ['bodha', 'bodha', 'podst. jm. (muž.)', 'probuzení, poznání (√budh)', { kind: 'noun', pat: 'a-m', rootId: 'budh' }],
  ['phala', 'phala', 'podst. jm. (stř.)', 'plod, výsledek', { kind: 'noun', pat: 'a-n' }],
  ['prāpti', 'prāpti', 'podst. jm. (žen.)', 'dosažení, nabytí (pra+√āp)', { kind: 'noun', pat: 'i-f', rootId: 'ap' }],
  // Živly, příroda a klasické advaitové přirovnávací pojmy v samásách (jalādinā, mṛdādi, ghaṭākāśa, rajjusarpa…)
  ['jala', 'jala', 'podst. jm. (stř.)', 'voda', { kind: 'noun', pat: 'a-n' }],
  ['agni', 'agni', 'podst. jm. (muž.)', 'oheň', { kind: 'noun', pat: 'i-m' }],
  ['vāyu', 'vāyu', 'podst. jm. (muž.)', 'vítr, vzduch', { kind: 'noun', pat: 'u-m' }],
  ['ākāśa', 'ākāśa', 'podst. jm. (muž.)', 'prostor, éter', { kind: 'noun', pat: 'a-m' }],
  ['pṛthivī', 'pṛthivī', 'podst. jm. (žen.)', 'země', { kind: 'noun', pat: 'ii-f' }],
  ['mṛd', 'mṛd', 'podst. jm. (žen.)', 'hlína', { kind: 'noun' }],
  ['ghaṭa', 'ghaṭa', 'podst. jm. (muž.)', 'hliněná nádoba, džbán', { kind: 'noun', pat: 'a-m' }],
  ['paṭa', 'paṭa', 'podst. jm. (muž.)', 'látka, tkanina', { kind: 'noun', pat: 'a-m' }],
  ['rajju', 'rajju', 'podst. jm. (žen.)', 'provaz', { kind: 'noun', pat: 'u-m' }],
  ['sarpa', 'sarpa', 'podst. jm. (muž.)', 'had', { kind: 'noun', pat: 'a-m' }],
  ['śukti', 'śukti', 'podst. jm. (žen.)', 'perleťová lastura', { kind: 'noun', pat: 'i-f' }],
  ['rajata', 'rajata', 'podst. jm. (stř.)', 'stříbro', { kind: 'noun', pat: 'a-n' }],
  ['suvarṇa', 'suvarṇa', 'podst. jm. (stř.)', 'zlato', { kind: 'noun', pat: 'a-n' }],
  ['kāṣṭha', 'kāṣṭha', 'podst. jm. (stř.)', 'dřevo', { kind: 'noun', pat: 'a-n' }],
  ['anna', 'anna', 'podst. jm. (stř.)', 'pokrm, potrava', { kind: 'noun', pat: 'a-n' }],
  ['vṛkṣa', 'vṛkṣa', 'podst. jm. (muž.)', 'strom', { kind: 'noun', pat: 'a-m' }],
  ['śākhā', 'śākhā', 'podst. jm. (žen.)', 'větev', { kind: 'noun', pat: 'aa-f' }],
  ['mūla', 'mūla', 'podst. jm. (stř.)', 'kořen', { kind: 'noun', pat: 'a-n' }],
  ['parṇa', 'parṇa', 'podst. jm. (stř.)', 'list', { kind: 'noun', pat: 'a-n' }],
  ['puṣpa', 'puṣpa', 'podst. jm. (stř.)', 'květ', { kind: 'noun', pat: 'a-n' }],
  ['sūrya', 'sūrya', 'podst. jm. (muž.)', 'slunce', { kind: 'noun', pat: 'a-m' }],
  ['candra', 'candra', 'podst. jm. (muž.)', 'měsíc', { kind: 'noun', pat: 'a-m' }],
  ['dīpa', 'dīpa', 'podst. jm. (muž.)', 'lampa, světlo', { kind: 'noun', pat: 'a-m' }],
  ['darpaṇa', 'darpaṇa', 'podst. jm. (muž.)', 'zrcadlo', { kind: 'noun', pat: 'a-m' }],
  ['svapna', 'svapna', 'podst. jm. (muž.)', 'sen, snový stav', { kind: 'noun', pat: 'a-m' }],
  ['suṣupti', 'suṣupti', 'podst. jm. (žen.)', 'hluboký spánek', { kind: 'noun', pat: 'i-f' }],
  ['jāgrat', 'jāgrat', 'podst. jm. (stř.)', 'bdělý stav vědomí', { kind: 'noun' }],
  ['śabda', 'śabda', 'podst. jm. (muž.)', 'zvuk, slovo', { kind: 'noun', pat: 'a-m' }],
  ['sparśa', 'sparśa', 'podst. jm. (muž.)', 'dotek', { kind: 'noun', pat: 'a-m' }],
  ['gandha', 'gandha', 'podst. jm. (muž.)', 'vůně', { kind: 'noun', pat: 'a-m' }],
  ['kāma', 'kāma', 'podst. jm. (muž.)', 'touha, žádost', { kind: 'noun', pat: 'a-m' }],
  ['krodha', 'krodha', 'podst. jm. (muž.)', 'hněv', { kind: 'noun', pat: 'a-m' }],
  ['lobha', 'lobha', 'podst. jm. (muž.)', 'chamtivost', { kind: 'noun', pat: 'a-m' }],
  ['bhaya', 'bhaya', 'podst. jm. (stř.)', 'strach', { kind: 'noun', pat: 'a-n' }],
  ['bhakti', 'bhakti', 'podst. jm. (žen.)', 'oddanost', { kind: 'noun', pat: 'i-f' }],
  ['śraddhā', 'śraddhā', 'podst. jm. (žen.)', 'důvěra, víra', { kind: 'noun', pat: 'aa-f' }],
  ['dhyāna', 'dhyāna', 'podst. jm. (stř.)', 'meditace', { kind: 'noun', pat: 'a-n' }],
  ['samādhi', 'samādhi', 'podst. jm. (muž.)', 'hluboké pohroužení', { kind: 'noun', pat: 'i-m' }],
  ['guru', 'guru', 'podst. jm. (muž.)', 'učitel, duchovní mistr', { kind: 'noun', pat: 'u-m' }],
  ['śiṣya', 'śiṣya', 'podst. jm. (muž.)', 'žák', { kind: 'noun', pat: 'a-m' }],
  ['upādāna', 'upādāna', 'podst. jm. (stř.)', 'hmotná (látková) příčina', { kind: 'noun', pat: 'a-n' }],
  ['nimitta', 'nimitta', 'podst. jm. (stř.)', 'účinná příčina, podnět', { kind: 'noun', pat: 'a-n' }],
  ['kṣetra', 'kṣetra', 'podst. jm. (stř.)', 'pole (tělo, dějiště)', { kind: 'noun', pat: 'a-n' }],
  ['kuru', 'kuru', 'vl. jm. (muž.)', 'rod Kuruovců', { kind: 'noun', pat: 'u-m' }],
  ['sādhana', 'sādhana', 'podst. jm. (stř.)', 'prostředek, duchovní praxe', { kind: 'noun', pat: 'a-n' }],
  ['viveka', 'viveka', 'podst. jm. (muž.)', 'rozlišování', { kind: 'noun', pat: 'a-m' }],
  ['cūḍāmaṇi', 'cūḍāmaṇi', 'podst. jm. (muž.)', 'korunní klenot', { kind: 'noun', pat: 'i-m' }],
  ['saṃsāra', 'saṃsāra', 'podst. jm. (muž.)', 'koloběh zrození a smrti', { kind: 'noun', pat: 'a-m' }],
  ['sāgara', 'sāgara', 'podst. jm. (muž.)', 'oceán, moře', { kind: 'noun', pat: 'a-m' }],
  ['prapañca', 'prapañca', 'podst. jm. (muž.)', 'rozvinutý svět mnohosti', { kind: 'noun', pat: 'a-m' }],
  ['timira', 'timira', 'podst. jm. (stř.)', 'temnota, zákal', { kind: 'noun', pat: 'a-n' }],
  ['śakti', 'śakti', 'podst. jm. (žen.)', 'síla, moc', { kind: 'noun', pat: 'i-f', rootId: 'sak' }],
  ['pakṣa', 'pakṣa', 'podst. jm. (muž.)', 'stanovisko, strana', { kind: 'noun', pat: 'a-m' }],
  ['rāga', 'rāga', 'podst. jm. (muž.)', 'lpění, přitažlivost', { kind: 'noun', pat: 'a-m' }],
  ['dveṣa', 'dveṣa', 'podst. jm. (muž.)', 'odpor, nenávist', { kind: 'noun', pat: 'a-m' }],
  ['śoka', 'śoka', 'podst. jm. (muž.)', 'žal, zármutek', { kind: 'noun', pat: 'a-m' }],
  ['moha', 'moha', 'podst. jm. (muž.)', 'zaslepenost, klam', { kind: 'noun', pat: 'a-m' }],
  ['bīja', 'bīja', 'podst. jm. (stř.)', 'semeno, zárodek', { kind: 'noun', pat: 'a-n' }],
  ['doṣa', 'doṣa', 'podst. jm. (muž.)', 'vada, chyba, poskvrna', { kind: 'noun', pat: 'a-m' }],
  ['rasa', 'rasa', 'podst. jm. (muž.)', 'šťáva, výživná míza', { kind: 'noun', pat: 'a-m' }],
  ['rudhira', 'rudhira', 'podst. jm. (stř.)', 'krev', { kind: 'noun', pat: 'a-n' }],
  ['śukra', 'śukra', 'podst. jm. (stř.)', 'plodivá esence', { kind: 'noun', pat: 'a-n' }],
  ['purīṣa', 'purīṣa', 'podst. jm. (stř.)', 'odpadní látky těla', { kind: 'noun', pat: 'a-n' }],
  ['ṛṣi', 'ṛṣi', 'podst. jm. (muž.)', 'zřec védských manter', { kind: 'noun', pat: 'i-m' }],
  ['aśru', 'aśru', 'podst. jm. (stř.)', 'slzy', { kind: 'noun', pat: 'u-m' }],
  ['ākula', 'ākula', 'příd. jm.', 'zkalený, rozrušený', { kind: 'adj', pat: 'a-m' }],
  ['īkṣaṇa', 'īkṣaṇa', 'podst. jm. (stř.)', 'oko, pohled (√īkṣ)', { kind: 'noun', pat: 'a-n', rootId: 'iks' }],
  ['kṛpā', 'kṛpā', 'podst. jm. (žen.)', 'lítost, soucit', { kind: 'noun', pat: 'aa-f' }],
  ['śuddhi', 'śuddhi', 'podst. jm. (žen.)', 'očista, čistota', { kind: 'noun', pat: 'i-f', rootId: 'ext-sudh' }],
  ['samuccaya', 'samuccaya', 'podst. jm. (muž.)', 'spojení, kombinace', { kind: 'noun', pat: 'a-m' }],
  ['niṣedha', 'niṣedha', 'podst. jm. (muž.)', 'popření, odmítnutí', { kind: 'noun', pat: 'a-m', rootId: 'sidh' }],
  ['vikriyā', 'vikriyā', 'podst. jm. (žen.)', 'proměna, modifikace', { kind: 'noun', pat: 'aa-f', rootId: 'kr' }],
  ['kartṛtva', 'kartṛtva', 'podst. jm. (stř.)', 'konatelství', { kind: 'noun', pat: 'a-n', rootId: 'kr' }],
  ['akartṛtva', 'akartṛtva', 'podst. jm. (stř.)', 'nekonatelství', { kind: 'noun', pat: 'a-n', rootId: 'kr' }],
  ['ekatva', 'ekatva', 'podst. jm. (stř.)', 'jednota, jedinost', { kind: 'noun', pat: 'a-n' }],
  ['anekatva', 'anekatva', 'podst. jm. (stř.)', 'mnohost, rozrůzněnost', { kind: 'noun', pat: 'a-n' }],

  // Typické ZADNÍ členy složenin (Upapada, Bahuvrīhi, přípony)
  ['ādi', 'ādi', 'zadní člen (bahuvrīhi)', 'a podobně, a další, počínaje', { kind: 'bahuvrihiEnd', pat: 'i-m' }],
  ['ātmaka', 'ātmaka', 'zadní člen (bahuvrīhi)', 'mající povahu čeho', { kind: 'bahuvrihiEnd', pat: 'a-m' }],
  ['maya', 'maya', 'přípona (-maya)', 'sestávající z, plný čeho', { kind: 'adj', pat: 'a-m' }],
  ['mātra', 'mātra', 'zadní člen', 'pouhý, jen, jedině', { kind: 'adj', pat: 'a-n' }],
  ['jña', '-jña (√jñā)', 'slovesný člen (upapada)', 'znající, znalec (√jñā)', { kind: 'upapada', pat: 'a-m', rootId: 'jna' }],
  ['vid', '-vid (√vid)', 'slovesný člen (upapada)', 'znalec, vědoucí (√vid)', { kind: 'upapada', rootId: 'vid' }],
  ['da', '-da (√dā)', 'slovesný člen (upapada)', 'dávající, přinášející (√dā)', { kind: 'upapada', pat: 'a-m', rootId: 'da' }],
  ['ga', '-ga (√gam)', 'slovesný člen (upapada)', 'jdoucí, směřující (√gam)', { kind: 'upapada', pat: 'a-m', rootId: 'gam' }],
  ['stha', '-stha (√sthā)', 'slovesný člen (upapada)', 'spočívající v (√sthā)', { kind: 'upapada', pat: 'a-m', rootId: 'stha' }],
  ['ja', '-ja (√jan)', 'slovesný člen (upapada)', 'zrozený z (√jan)', { kind: 'upapada', pat: 'a-m', rootId: 'jan' }],
  ['kāra', '-kāra (√kṛ)', 'slovesný člen (upapada)', 'tvůrce, původce (√kṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'kr' }],
  ['kara', '-kara (√kṛ)', 'slovesný člen (upapada)', 'činící, působící (√kṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'kr' }],
  ['hara', '-hara (√hṛ)', 'slovesný člen (upapada)', 'odnímající, ničící (√hṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'hr' }],
  ['dhara', '-dhara (√dhṛ)', 'slovesný člen (upapada)', 'nesoucí, udržující (√dhṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'dhr' }],
  ['darśin', '-darśin (√dṛś)', 'slovesný člen (upapada)', 'vidoucí, nazírající (√dṛś)', { kind: 'upapada', pat: 'in-m', rootId: 'drs' }],
  ['vid', '-vid (√vid)', 'slovesný člen (upapada)', 'znalec, znající (√vid)', { kind: 'upapada', rootId: 'vid' }],
  ['vit', '-vid (√vid · sandhi d→t)', 'slovesný člen (upapada)', 'znalec, znající (√vid)', { kind: 'upapada', rootId: 'vid' }],
  ['vādin', '-vādin (√vad)', 'slovesný člen (upapada)', 'zastánce nauky (√vad)', { kind: 'upapada', pat: 'in-m', rootId: 'vad' }],
  ['gāmin', '-gāmin (√gam)', 'slovesný člen (upapada)', 'kráčející, vedoucí k (√gam)', { kind: 'upapada', pat: 'in-m', rootId: 'gam' }],
  ['tva', '-tva', 'abstraktní přípona (stř.)', 'povaha / stav „býti čím“ (-ost)', { kind: 'suffix', pat: 'a-n' }],
  ['tā', '-tā', 'abstraktní přípona (žen.)', 'povaha / stav „býti čím“ (-ost)', { kind: 'suffix', pat: 'aa-f' }],
  ['vat', '-vat (m. -vān, stř. -vat)', 'přivlastňovací přípona (matup)', 'obdařený čím, mající (např. mithyājñānavat / bhagavān)', { kind: 'suffix', pat: 'vat-m' }],
  ['mat', '-mat (m. -mān, stř. -mat)', 'přivlastňovací přípona (matup)', 'obdařený čím, nadaný čím (např. śaktimat / śaktimān = nadaný silou)', { kind: 'suffix', pat: 'vat-m' }],
];

// Dvojice pro automatické rozpoznání Dvandva (slučovací složeniny A + B)
const DVANDVA_PAIRS = new Set([
  'sukha+duhkha', 'sita+usna', 'raga+dvesa', 'kama+krodha', 'nama+rupa',
  'dharma+adharma', 'satya+asatya', 'vidya+avidya', 'jnana+vijnana', 'sama+dama',
  'desa+kala', 'karya+karana', 'janma+mrtyu', 'sruti+smrti', 'sat+cit', 'cit+ananda',
  'sattva+rajas', 'rajas+tamas', 'sravana+manana', 'manana+nididhyasana',
  'rasa+rudhira', 'rudhira+sukra', 'sukra+purisa', 'bhuta+bhavya', 'soka+moha',
  'jnana+karma', 'srauta+smarta', 'akartrtva+ekatva', 'kartrtva+anekatva',
  'punya+papa', 'subha+asubha', 'ista+anista', 'priya+apriya',
]);

// Koncovky posledního členu složeniny (VČETNĚ souhláskových kmenů -as/-in/-an!)
const LAST_MEMBER_INFLECTIONS = [
  // Specifické abstraktní koncovky -tā / -tva
  { suf: 'tvena', stemAdd: 'tva', caseLabel: '3. pád j. č. stř. (-tvena · „svou povahou“)' },
  { suf: 'taya', stemAdd: 'ta', caseLabel: '3. pád j. č. žen. (-tayā · „jakožto / svou povahou“)' },
  { suf: 'tvat', stemAdd: 'tva', caseLabel: '5. pád j. č. stř. (-tvāt · „protože má povahu…“)' },
  { suf: 'tvam', stemAdd: 'tva', caseLabel: '1./2. pád j. č. stř. (-tvam · abstraktní stav)' },
  { suf: 'tve', stemAdd: 'tva', caseLabel: '7. pád j. č. stř. (-tve · „při / v povaze…“)' },
  // Souhláskové kmeny (-as: cetasaḥ/manasaḥ; -vat/-mat: śaktimān/mithyājñānavataḥ; -in: arthinā/dehinaḥ)
  { suf: 'mantah', stemAdd: 'mat', caseLabel: '1. pád mn. č. muž. (-mantaḥ · kmen -mat)' },
  { suf: 'vantah', stemAdd: 'vat', caseLabel: '1. pád mn. č. muž. (-vantaḥ · kmen -vat)' },
  { suf: 'mantam', stemAdd: 'mat', caseLabel: '2. pád j. č. muž. (-mantam · akuzativ kmene -mat)' },
  { suf: 'vantam', stemAdd: 'vat', caseLabel: '2. pád j. č. muž. (-vantam · akuzativ kmene -vat)' },
  { suf: 'man', stemAdd: 'mat', caseLabel: '1. pád j. č. muž. (-mān · nominativ kmene -mat)' },
  { suf: 'van', stemAdd: 'vat', caseLabel: '1. pád j. č. muž. (-vān · nominativ kmene -vat)' },
  { suf: 'obhih', stemAdd: 'as', caseLabel: '3. pád mn. č. (-obhiḥ · instrumentál kmene na -as)' },
  { suf: 'obhyah', stemAdd: 'as', caseLabel: '4./5. pád mn. č. (-obhyaḥ · dativ / ablativ kmene na -as)' },
  { suf: 'obhyam', stemAdd: 'as', caseLabel: '3./4./5. pád duálu (-obhyām · kmen na -as)' },
  { suf: 'asam', stemAdd: 'as', caseLabel: '6. pád mn. č. (-asām · genitiv kmene na -as)' },
  { suf: 'ahsu', stemAdd: 'as', caseLabel: '7. pád mn. č. (-aḥsu · lokativ kmene na -as)' },
  { suf: 'amsi', stemAdd: 'as', caseLabel: '1./2. pád mn. č. stř. (-āṃsi · kmen na -as)' },
  { suf: 'asah', stemAdd: 'as', caseLabel: '5./6. pád j. č. (-asaḥ · genitiv / ablativ kmene na -as)' },
  { suf: 'asa', stemAdd: 'as', caseLabel: '3. pád j. č. (-asā · instrumentál kmene na -as)' },
  { suf: 'ase', stemAdd: 'as', caseLabel: '4. pád j. č. (-ase · dativ kmene na -as)' },
  { suf: 'asi', stemAdd: 'as', caseLabel: '7. pád j. č. (-asi · lokativ kmene na -as)' },
  // Kmeny na -an (ātman, brahman, karman, nāman, janman: paramātmanā, paramātmanaḥ, svakarmabhiḥ, parabrahmaṇi)
  { suf: 'anah', stemAdd: 'an', caseLabel: '5./6. pád j. č. (-anaḥ / -aṇaḥ · kmen na -an)' },
  { suf: 'ana', stemAdd: 'an', caseLabel: '3. pád j. č. (-anā / -aṇā · instrumentál kmene na -an)' },
  { suf: 'ani', stemAdd: 'an', caseLabel: '7. pád j. č. (-ani / -aṇi · lokativ kmene na -an)' },
  { suf: 'anam', stemAdd: 'an', caseLabel: '2. pád j. č. (-ānam · kmen na -an)' },
  { suf: 'abhyah', stemAdd: 'an', caseLabel: '4./5. pád mn. č. (-abhyaḥ · kmen na -an)' },
  { suf: 'abhih', stemAdd: 'an', caseLabel: '3. pád mn. č. (-abhiḥ · instrumentál kmene na -an)' },
  { suf: 'asu', stemAdd: 'an', caseLabel: '7. pád mn. č. (-asu · lokativ kmene na -an)' },
  { suf: 'atah', stemAdd: 'at', caseLabel: '5./6. pád j. č. (-ataḥ · genitiv / ablativ kmene -vat/-mat)' },
  { suf: 'ata', stemAdd: 'at', caseLabel: '3. pád j. č. (-atā · instrumentál kmene -vat/-mat)' },
  { suf: 'ati', stemAdd: 'at', caseLabel: '7. pád j. č. (-ati · lokativ kmene -vat/-mat)' },
  { suf: 'ina', stemAdd: 'in', caseLabel: '3. pád j. č. (-inā / -iṇā · instrumentál kmene na -in)' },
  { suf: 'inah', stemAdd: 'in', caseLabel: '5./6. pád j. č. / 1. mn. č. (-inaḥ · kmen na -in)' },
  { suf: 'ini', stemAdd: 'in', caseLabel: '7. pád j. č. (-ini · lokativ kmene na -in)' },
  { suf: 'inam', stemAdd: 'in', caseLabel: '2. pád j. č. (-inam) / 6. mn. č. (-inām)' },
  // Standardní samohláskové koncovky (-a/-ā/-i/-u)
  { suf: 'abhyam', stemAdd: 'a', caseLabel: '3./4./5. pád duálu (-ābhyām)' },
  { suf: 'ebhyah', stemAdd: 'a', caseLabel: '4./5. pád mn. č. (-ebhyaḥ · dativ / ablativ)' },
  { suf: 'ibhyah', stemAdd: 'i', caseLabel: '4./5. pád mn. č. (-ibhyaḥ · dativ / ablativ)' },
  { suf: 'ubhyah', stemAdd: 'u', caseLabel: '4./5. pád mn. č. (-ubhyaḥ · dativ / ablativ)' },
  { suf: 'anam', stemAdd: 'a', caseLabel: '6. pád mn. č. (-ānām / -āṇām · genitiv)' },
  { suf: 'inam', stemAdd: 'i', caseLabel: '6. pád mn. č. (-īnām · genitiv)' },
  { suf: 'unam', stemAdd: 'u', caseLabel: '6. pád mn. č. (-ūnām · genitiv)' },
  { suf: 'asya', stemAdd: 'a', caseLabel: '6. pád j. č. (-asya · genitiv)' },
  { suf: 'ayah', stemAdd: 'a', caseLabel: '5./6. pád j. č. žen. (-āyāḥ · ablativ / genitiv)' },
  { suf: 'ayah', stemAdd: 'i', caseLabel: '1. pád mn. č. (-ayaḥ · nominativ mn. č. kmene -i)' },
  { suf: 'abhyah', stemAdd: 'a', caseLabel: '4./5. pád mn. č. žen. (-ābhyaḥ · dativ / ablativ)' },
  { suf: 'ayam', stemAdd: 'a', caseLabel: '7. pád j. č. žen. (-āyām · lokativ)' },
  { suf: 'ayoh', stemAdd: 'a', caseLabel: '6./7. pád duálu (-ayoḥ · genitiv / lokativ dvojice)' },
  { suf: 'abhih', stemAdd: 'a', caseLabel: '3. pád mn. č. žen. (-ābhiḥ · instrumentál)' },
  { suf: 'ibhih', stemAdd: 'i', caseLabel: '3. pád mn. č. (-ibhiḥ · instrumentál kmene -i)' },
  { suf: 'ubhih', stemAdd: 'u', caseLabel: '3. pád mn. č. (-ubhiḥ · instrumentál kmene -u)' },
  { suf: 'esu', stemAdd: 'a', caseLabel: '7. pád mn. č. (-eṣu · lokativ)' },
  { suf: 'isu', stemAdd: 'i', caseLabel: '7. pád mn. č. (-iṣu · lokativ)' },
  { suf: 'usu', stemAdd: 'u', caseLabel: '7. pád mn. č. (-uṣu · lokativ)' },
  { suf: 'asu', stemAdd: 'a', caseLabel: '7. pád mn. č. žen. (-āsu · lokativ)' },
  { suf: 'ani', stemAdd: 'a', caseLabel: '1./2. pád mn. č. stř. (-āni / -āṇi)' },
  { suf: 'ena', stemAdd: 'a', caseLabel: '3. pád j. č. (-ena / -eṇa · instrumentál)' },
  { suf: 'ina', stemAdd: 'i', caseLabel: '3. pád j. č. (-inā / -iṇā · instrumentál)' },
  { suf: 'una', stemAdd: 'u', caseLabel: '3. pád j. č. (-unā / -uṇā · instrumentál)' },
  { suf: 'aya', stemAdd: 'a', caseLabel: '4. pád j. č. (-āya · dativ) / 3. pád žen. (-ayā)' },
  { suf: 'aih', stemAdd: 'a', caseLabel: '3. pád mn. č. (-aiḥ · instrumentál)' },
  { suf: 'at', stemAdd: 'a', caseLabel: '5. pád j. č. (-āt · ablativ)' },
  { suf: 'ah', stemAdd: 'a', caseLabel: '1. pád j./mn. č. (-aḥ / -āḥ · nominativ)' },
  { suf: 'am', stemAdd: 'a', caseLabel: '1./2. pád j. č. (-am / -ām · nom. stř. / ak.)' },
  { suf: 'an', stemAdd: 'a', caseLabel: '2. pád mn. č. (-ān · akuzativ)' },
  { suf: 'au', stemAdd: 'a', caseLabel: '1./2. pád duálu (-au · dvojice)' },
  { suf: 'ih', stemAdd: 'i', caseLabel: '1. pád j. č. (-iḥ · nominativ)' },
  { suf: 'im', stemAdd: 'i', caseLabel: '2. pád j. č. (-im · akuzativ)' },
  { suf: 'uh', stemAdd: 'u', caseLabel: '1. pád j. č. (-uḥ · nominativ)' },
  { suf: 'um', stemAdd: 'u', caseLabel: '2. pád j. č. (-um · akuzativ)' },
  { suf: 'eh', stemAdd: 'i', caseLabel: '5./6. pád j. č. (-eḥ · ablativ / genitiv)' },
  { suf: 'e', stemAdd: 'a', caseLabel: '7. pád j. č. (-e · lokativ) / 1./2. duál stř.' },
];

// Pravidlo ṇatva
function needsNatva(base) {
  const m = String(base || '').match(/.*[rṛṝṣ]([^rṛṝṣ]*)$/);
  if (!m) return false;
  return !/[cjñśṭḍṇtdnls]/.test(m[1]);
}

function shortGloss(meaning) {
  return String(meaning || '')
    .replace(/\([^)]*\)/g, '')
    .split(/[,;]/)[0]
    .trim();
}

function buildLongVowelMask(iast) {
  const mask = [];
  for (const ch of String(iast || '').toLowerCase()) {
    if (ch === 'ā' || ch === 'ī' || ch === 'ū') {
      mask.push(true);
    } else {
      const a = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      for (const c of a) {
        if (c >= 'a' && c <= 'z') mask.push(false);
      }
    }
  }
  return mask;
}

// ----------------------------------------------------------------------------
// 2. Třída SamasaAnalyzer (5 500+ kmenů + Cvi-složeniny + Viterbi DP + překlad)
// ----------------------------------------------------------------------------
export class SamasaAnalyzer {
  constructor(extraVocabRows = [], corpusMap = null) {
    this.lexMap = new Map();
    this.endSuffixMap = new Map();
    this.corpusMap = corpusMap && typeof corpusMap === 'object' ? corpusMap : null;
    for (const [comp, lemma, pos, meaning, opts = {}] of SAMASA_LEXICON) {
      const k = toAsciiKey(comp);
      if (!k) continue;
      const entry = {
        key: k,
        comp,
        lemma,
        pos,
        meaning,
        kind: opts.kind || 'noun',
        pat: opts.pat || null,
        rootId: opts.rootId || null,
        firstOnly: Boolean(opts.firstOnly),
        core: true,
      };
      if (entry.kind === 'suffix') {
        this.endSuffixMap.set(k, entry);
      }
      if (!this.lexMap.has(k)) {
        this.lexMap.set(k, entry);
      }
    }
    if (Array.isArray(extraVocabRows) && extraVocabRows.length) {
      this.loadExtraVocab(extraVocabRows);
    }
  }

  loadExtraVocab(rows) {
    if (!Array.isArray(rows)) return;
    for (const row of rows) {
      if (!Array.isArray(row) || row.length < 4) continue;
      const [comp, lemma, pos, meaning, pat, rootId, kind] = row;
      const k = toAsciiKey(comp);
      if (!k || k.length < 2 || this.lexMap.has(k)) continue;
      this.lexMap.set(k, {
        key: k,
        comp,
        lemma,
        pos: pos || 'podst. jm.',
        meaning,
        kind: kind || 'noun',
        pat: pat || null,
        rootId: rootId || null,
        core: false,
      });
    }
  }

  // --------------------------------------------------------------------------
  // A) Cvi-složeniny (Pāṇini 5.4.50: -ī- + √kṛ / √bhū)
  //    Např. sādhāraṇīkaroti, viṣayīkaroti, ekībhavati, pañcīkaraṇa, bhasmīkṛta,
  //    vaśīkaroti, aṅgīkaroti, svīkaroti, prakaṭībhavati, sākṣātkṛtya…
  // --------------------------------------------------------------------------
  analyzeCvi(ascii, cleanedIast, verbAnalyzer) {
    if (!ascii || ascii.length < 7) return null;

    // Vzorce pro cvi-tvar: <prefixStem> + i + <tvar od √kṛ nebo √bhū>
    // (a rovněž sākṣāt + <tvar od √kṛ>)
    const CVI_VERB_SUFFIXES = [
      // √kṛ konečné i neurčité tvary
      { pat: /ikaroti$/, rootId: 'kr', root: '√kṛ', baseForm: 'karoti', verbLabel: 'přítomný 3. j. č. (Laṭ · P)', czVerb: 'činí / proměňuje v', tense: 'lat', voice: 'P', hl: 'karoti' },
      { pat: /ikurute$/, rootId: 'kr', root: '√kṛ', baseForm: 'kurute', verbLabel: 'přítomný 3. j. č. (Laṭ · A)', czVerb: 'činí pro sebe / přijímá za', tense: 'lat', voice: 'A', hl: 'kurute' },
      { pat: /ikurvanti$/, rootId: 'kr', root: '√kṛ', baseForm: 'kurvanti', verbLabel: 'přítomný 3. mn. č. (Laṭ · P)', czVerb: 'činí / proměňují v', tense: 'lat', voice: 'P', hl: 'kurvanti' },
      { pat: /ikaromi$/, rootId: 'kr', root: '√kṛ', baseForm: 'karomi', verbLabel: 'přítomný 1. j. č. (Laṭ · P)', czVerb: 'činím / proměňuji v', tense: 'lat', voice: 'P', hl: 'karomi' },
      { pat: /ikuryat$/, rootId: 'kr', root: '√kṛ', baseForm: 'kuryāt', verbLabel: 'optativ 3. j. č. (Vidhiliṅ)', czVerb: 'měl by učinit', tense: 'vidhilin', voice: 'P', hl: 'kuryat' },
      { pat: /ikuryad$/, rootId: 'kr', root: '√kṛ', baseForm: 'kuryāt', verbLabel: 'optativ 3. j. č. (Vidhiliṅ)', czVerb: 'měl by učinit', tense: 'vidhilin', voice: 'P', hl: 'kuryat' },
      { pat: /ikriyate$/, rootId: 'kr', root: '√kṛ', baseForm: 'kriyate', verbLabel: 'pasivum 3. j. č. (Karmaṇi)', czVerb: 'je činěn / proměňován v', tense: 'lat', voice: 'PASS', hl: 'kriyate' },
      { pat: /ikriyante$/, rootId: 'kr', root: '√kṛ', baseForm: 'kriyante', verbLabel: 'pasivum 3. mn. č. (Karmaṇi)', czVerb: 'jsou činěni / proměňováni v', tense: 'lat', voice: 'PASS', hl: 'kriyante' },
      { pat: /ikrtya$/, rootId: 'kr', root: '√kṛ', baseForm: 'kṛtya', verbLabel: 'přechodník / gerundium (-tya)', czVerb: 'učiniv / proměniv v', tense: 'lat', voice: 'P', hl: '' },
      { pat: /ikrtva$/, rootId: 'kr', root: '√kṛ', baseForm: 'kṛtvā', verbLabel: 'přechodník / gerundium (-tvā)', czVerb: 'učiniv / proměniv v', tense: 'lat', voice: 'P', hl: '' },
      { pat: /ikartum$/, rootId: 'kr', root: '√kṛ', baseForm: 'kartum', verbLabel: 'infinitiv (-tum)', czVerb: 'učinit / proměnit v', tense: 'lat', voice: 'P', hl: '' },
      { pat: /ikrt(?:a[hmns]?|ena|at|asya|e|ani)$/, rootId: 'kr', root: '√kṛ', baseForm: 'kṛta', verbLabel: 'příčestí minulé trpné (-ta)', czVerb: 'učiněný / proměněný v', tense: 'lat', voice: 'PASS', hl: '' },
      { pat: /ikaran(?:a[hmns]?|ena|at|asya|e)$/, rootId: 'kr', root: '√kṛ', baseForm: 'karaṇa', verbLabel: 'dějové podst. jméno (-ana)', czVerb: 'učinění / přeměna v', tense: 'lat', voice: 'P', hl: '' },
      // √bhū konečné i neurčité tvary
      { pat: /ibhavati$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhavati', verbLabel: 'přítomný 3. j. č. (Laṭ · P)', czVerb: 'stává se / proměňuje se v', tense: 'lat', voice: 'P', hl: 'bhavati' },
      { pat: /ibhavanti$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhavanti', verbLabel: 'přítomný 3. mn. č. (Laṭ · P)', czVerb: 'stávají se / proměňují se v', tense: 'lat', voice: 'P', hl: 'bhavanti' },
      { pat: /ibhavet$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhavet', verbLabel: 'optativ 3. j. č. (Vidhiliṅ)', czVerb: 'měl by se stát', tense: 'vidhilin', voice: 'P', hl: 'bhavet' },
      { pat: /ibhaved$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhavet', verbLabel: 'optativ 3. j. č. (Vidhiliṅ)', czVerb: 'měl by se stát', tense: 'vidhilin', voice: 'P', hl: 'bhavet' },
      { pat: /ibhuya$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhūya', verbLabel: 'přechodník / gerundium (-ya)', czVerb: 'stav se / proměniv se v', tense: 'lat', voice: 'P', hl: '' },
      { pat: /ibhut(?:a[hmns]?|ena|at|asya|e|ani)$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhūta', verbLabel: 'příčestí minulé (-ta)', czVerb: 'stavší se / proměněný v', tense: 'lat', voice: 'P', hl: '' },
      { pat: /ibhav(?:a[hmns]?|ena|at|asya|e)$/, rootId: 'bhu', root: '√bhū', baseForm: 'bhāva', verbLabel: 'dějové podst. jméno (-bhāva)', czVerb: 'stání se / přeměna v', tense: 'lat', voice: 'P', hl: '' },
    ];

    let matchedRule = null;
    let rawPre = '';
    for (const rule of CVI_VERB_SUFFIXES) {
      const m = ascii.match(rule.pat);
      if (m) {
        const pre = ascii.slice(0, m.index);
        if (pre.length >= 2) {
          matchedRule = rule;
          rawPre = pre;
          break;
        }
      }
    }
    if (!matchedRule) return null;

    // Zrekonstruuj původní kmen před cvi-příponou -ī- (a/ā/i -> ī: sādhāraṇa -> sādhāraṇī, eka -> ekī, bhasman -> bhasmī, sva -> svī)
    const preLex =
      this.lexMap.get(rawPre + 'a') ||
      this.lexMap.get(rawPre + 'i') ||
      this.lexMap.get(rawPre + 'an') ||
      this.lexMap.get(rawPre) ||
      null;

    // Zabraň falešnému cvi u obyčejných slov končících na -ikṛta apod., pokud základ není známý a nemá ani ≥4 znaky
    if (!preLex && rawPre.length < 4) return null;

    const baseLemma = preLex ? preLex.lemma : rawPre + 'a';
    const baseMeaning = preLex ? preLex.meaning : 'základní pojem před cvi-přeměnou (-ī-)';
    const basePos = preLex ? preLex.pos : 'podst./příd. jm.';
    const basePat = preLex?.pat || 'a-m';

    const conjParams = new URLSearchParams();
    conjParams.set('root', matchedRule.rootId);
    conjParams.set('tense', matchedRule.tense);
    conjParams.set('voice', matchedRule.voice);
    if (matchedRule.hl) conjParams.set('form', matchedRule.hl);

    const declParams = new URLSearchParams();
    declParams.set('pattern', basePat);
    if (!['aham', 'tvam', 'tad-n'].includes(basePat)) declParams.set('word', baseLemma);

    const cviFirstIast = baseLemma.replace(/(?:an|[aāiīuū])$/, '') + 'ī';

    const members = [
      {
        num: 1,
        compIast: cviFirstIast,
        lemmaIast: baseLemma,
        deva: iastToDeva(baseLemma),
        pos: basePos,
        meaning: baseMeaning,
        isFinal: false,
        finalCase: null,
        links: [
          {
            label: 'Skloňovač',
            href: `/sanskrt/?${declParams.toString()}#sklonovac`,
            kind: 'decl',
          },
        ],
      },
      {
        num: 2,
        compIast: matchedRule.baseForm,
        lemmaIast: `${matchedRule.baseForm} (${matchedRule.root})`,
        deva: iastToDeva(matchedRule.baseForm),
        pos: matchedRule.verbLabel,
        meaning: matchedRule.root === '√kṛ' ? 'činit, přetvářet, způsobovat' : 'být, stávat se, proměňovat se',
        isFinal: true,
        finalCase: null,
        links: [
          {
            label: `Kořen ${matchedRule.root}`,
            href: `/sanskrt/?q=${encodeURIComponent(matchedRule.root.replace('√', ''))}#koreny`,
            kind: 'root',
          },
          {
            label: 'Časovač',
            href: `/sanskrt/?${conjParams.toString()}#casovac`,
            kind: 'conj',
          },
        ],
      },
    ];

    const wholeTranslation = `${matchedRule.czVerb} „${shortGloss(baseMeaning)}“ (cvi-přeměna: stav, jímž věc dříve nebyla)`;

    return {
      kind: 'samasa',
      score: 132,
      rawInput: cleanedIast,
      fullDeva: iastToDeva(cleanedIast),
      samasaType: 'Cvi-složenina (Pāṇini 5.4.50)',
      samasaDesc: `slovesná přeměnová složenina s příponou -ī- (cvi) a kořenem ${matchedRule.root} — vyjadřuje proměnu v to, čím předmět předtím nebyl (abhūta-tad-bhāva)`,
      wholeCase: matchedRule.verbLabel,
      wholeMeaning: wholeTranslation,
      sandhiNotes: [`cvi-pratyaya (${baseLemma} → ${cviFirstIast}- před ${matchedRule.root})`],
      members,
      gramatikaUrl: '/sanskrt/#cvi',
      sandhiUrl: '/sanskrt/#sandhi',
    };
  }

  // Odloupni vnější koncové sandhi + koncové enklitikum (-āpi / -eva)
  _externalSandhiVariants(ascii) {
    const out = [{ word: ascii, note: null, enclitic: null, penalty: 0 }];
    const seen = new Set([ascii]);
    const push = (w, n, enc, p) => {
      if (!w || w.length < 4 || seen.has(w)) return;
      const key = w + '|' + (enc || '');
      if (seen.has(key)) return;
      seen.add(key);
      out.push({ word: w, note: n, enclitic: enc, penalty: p });
    };
    // Koncové -āpi = -a + api (např. īṣanmātreṇāpi -> īṣanmātreṇa + api)
    if (ascii.endsWith('api') && ascii.length >= 8) {
      push(ascii.slice(0, -2), 'savarṇa-dīrgha (-a + api → -āpi)', 'api', 1);
    }
    if (/(u|i|a)r$/.test(ascii)) {
      const v = ascii[ascii.length - 2];
      push(ascii.slice(0, -1) + 'h', `visarga-sandhi (-${v}ḥ → -${v}r)`, null, 1);
    }
    if (ascii.endsWith('o')) {
      push(ascii.slice(0, -1) + 'ah', 'visarga-sandhi (-aḥ → -o)', null, 1);
    }
    if (ascii.endsWith('s')) {
      push(ascii.slice(0, -1) + 'h', 'visarga-sandhi (-ḥ → -s/-ś/-ṣ)', null, 2);
    }
    if (ascii.endsWith('d')) {
      push(ascii.slice(0, -1) + 't', 'koncové znělé sandhi (-t → -d)', null, 1);
    }
    return out;
  }

  // Získej kandidáty na základní kmen celé složeniny — NIKDY nezahazuj kratší -am/-e/-a, když existuje i -anam/-ena!
  _inflectionVariants(word) {
    const out = [{ stem: word, caseLabel: 'základní tvar (prātipadika)', suf: '', penalty: 0 }];
    const seen = new Set([word + '|']);
    for (const rule of LAST_MEMBER_INFLECTIONS) {
      if (word.endsWith(rule.suf) && word.length >= rule.suf.length + 4) {
        const cand = word.slice(0, -rule.suf.length) + rule.stemAdd;
        const k = cand + '|' + rule.suf;
        if (!seen.has(k)) {
          seen.add(k);
          out.push({
            stem: cand,
            caseLabel: rule.caseLabel,
            suf: rule.suf,
            penalty: 0,
          });
        }
      }
    }
    return out;
  }

  // Sandhi-vědomý stavový Viterbi DP rozkladač (zvládá libovolné řetězce 2..10 za sebou jdoucích sandhi!)
  // Stavy: (pos, req), kde req ∈ {'', 'a', 'i', 'u', 'r', 'e', 'ai'} je přenesená počáteční hláska dalšího členu
  _splitDP(stemWord, longMask = null, iastChars = null, inflSuf = '') {
    const n = stemWord.length;
    const REQS = ['', 'a', 'i', 'u', 'r', 'e', 'ai'];
    const dp = new Map();
    dp.set('0|', { score: 0, parts: [], pendingSandhi: null, diacErrs: 0 });

    const update = (pos, req, cand) => {
      const key = `${pos}|${req}`;
      const cur = dp.get(key);
      if (!cur || cand.score > cur.score) {
        dp.set(key, cand);
      }
    };

    for (let i = 0; i < n; i++) {
      for (const req of REQS) {
        const base = dp.get(`${i}|${req}`);
        if (!base) continue;
        if (base.parts.length >= 10) continue;

        const prevPart = base.parts.length ? base.parts[base.parts.length - 1] : null;
        const maxJ = Math.min(n, i + 16);

        for (let j = i + (req ? 1 : 2); j <= maxJ; j++) {
          // Nikdy nedovol rozkladači spolknout celý vstup jako jediný nerozložený kus
          if (i === 0 && j === n && !req) continue;
          const rawSeg = stemWord.slice(i, j);
          const surface = req + rawSeg;
          const isLast = j === n;
          const consumed = j - i;

          const tryEmit = (lex, nextPos, nextReq, sandhiOut, extraPenalty = 0) => {
            if (!lex) return;
            const okPos =
              (lex.firstOnly && i > 0 ? false : true) &&
              (lex.kind === 'upapada' && !isLast && lex.key.length <= 2 ? false : true) &&
              (lex.kind === 'suffix' && !isLast && lex.key !== 'tva' ? false : true) &&
              (lex.kind === 'neg' && i > 0 && lex.key === 'an' ? false : true) &&
              (lex.key === 'sa' && i > 0 ? false : true);
            if (!okPos) return;

            // Ženská abstraktní přípona -tā NIKDY nemůže mít střední/mužskou pádovou koncovku (-āni, -ena, -asya, -āt)!
            if (isLast && lex.key === 'ta' && lex.kind === 'suffix' && /^(ani|ena|asya|at|ebhyah|esu|aih)$/.test(inflSuf)) {
              return;
            }

            // Přísná kontrola IAST diakritiky členu vůči vstupnímu slovu (zabrání nesmyslům aṇu+śānta vs. anusan-, śāstra vs. śastra!)
            let diacPenalty = 0;
            let localDiacErr = 0;
            if (iastChars && lex.comp) {
              const cArr = [];
              for (const ch of lex.comp.toLowerCase()) {
                const a = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
                for (const c of a) if (c >= 'a' && c <= 'z') cArr.push(ch);
              }
              const offset = req ? req.length : 0;
              const cmpEnd = Math.min(cArr.length - (sandhiOut || isLast ? 1 : 0), offset + (j - i));
              for (let k = offset; k < cmpEnd; k++) {
                const inIdx = i + (k - offset);
                if (inIdx >= iastChars.length) break;
                const cc = cArr[k];
                const ic = iastChars[inIdx];
                if (cc === ic) continue;
                // Retroflexní/palatální souhláska v lexikonu (ṇ, ś, ṣ, ṭ, ḍ) nesmí pasovat na zubnou (n, s, t, d)
                if ((cc === 'ṇ' && ic === 'n') || (/[śṣ]/.test(cc) && ic === 's') || (/[ṭḍ]/.test(cc) && /[td]/.test(ic))) {
                  diacPenalty += 48;
                  localDiacErr++;
                } else if ((/[śṣ]/.test(ic) && cc === 's' && k < cArr.length - 1) || (/[ṭḍ]/.test(ic) && /[td]/.test(cc) && k < cArr.length - 1)) {
                  diacPenalty += 40;
                  localDiacErr++;
                } else if (/[āīū]/.test(cc) && /[aiu]/.test(ic) && k < cArr.length - 1) {
                  // Vnitřní dlouhá samohláska (śānta, śāstra, kāma) nesmí pasovat na krátkou (santa, śastra, kama)!
                  diacPenalty += 36;
                  localDiacErr++;
                }
              }
            }
            if (localDiacErr >= 2) return;

            // Zabraň nesmyslnému zdvojení téhož kmene (dharma + dharma místo dharma + adharma)
            const dupPenalty = prevPart && prevPart.lex.key === lex.key ? -40 : 0;
            // Odměň klasickou antonymní dvojici X + aX (dharma + adharma, bhāva + abhāva, satya + asatya)
            const antonymBonus =
              req === 'a' && prevPart && (lex.key === 'a' + prevPart.lex.key || lex.key === 'an' + prevPart.lex.key)
                ? 14
                : 0;
            // Pokud v IAST stojí dlouhé ā/ī/ū na švu (např. dehādi, -tvāsambhava, vikriyābhāva),
            // krátký kmen bez sandhi zde nemůže končit dlouhou samohláskou -> zvýhodni savarṇa-dīrgha!
            let longSeamAdj = 0;
            if (longMask && j > 0 && longMask[j - 1] === true) {
              const compEndsLong = /[āīū]$/.test(lex.comp);
              if (sandhiOut && sandhiOut.kind === 'savarṇa-dīrgha') {
                longSeamAdj = compEndsLong ? 0 : 18;
              } else if (!sandhiOut && !isLast && !compEndsLong && /[aiu]$/.test(lex.key)) {
                longSeamAdj = -16;
              }
            }
            const coreBonus = lex.core ? 6 : 0;
            const suffixEndBonus = isLast && lex.kind === 'suffix' && (lex.key === 'vat' || lex.key === 'mat') ? 22 : 0;
            const lenBonus = consumed * 10 + (lex.key.length >= 4 ? 14 : 0) + coreBonus + suffixEndBonus - (lex.kind === 'upapada' ? 4 : 0);

            let noteForThis = null;
            if (base.pendingSandhi) {
              noteForThis = `${base.pendingSandhi.kind} (${prevPart.lex.comp} + ${lex.comp} → ${base.pendingSandhi.rule})`;
            }
            const nextPending = sandhiOut ? { kind: sandhiOut.kind, rule: sandhiOut.rule } : null;

            update(nextPos, nextReq, {
              score: base.score + lenBonus - 8 + dupPenalty + antonymBonus + longSeamAdj - extraPenalty - diacPenalty,
              parts: [...base.parts, { lex, surface: lex.key, sandhiNote: noteForThis }],
              pendingSandhi: nextPending,
              diacErrs: (base.diacErrs || 0) + localDiacErr,
            });
          };

          // 1. Přímá shoda celého segmentu `surface` (na konci upřednostni koncové přípony -mat / -vat před zájmenem mat)
          const directLex =
            (isLast && i > 0 && this.endSuffixMap.get(surface)) || this.lexMap.get(surface);
          if (directLex) {
            tryEmit(directLex, j, '', null, 0);

            // A) Savarṇa-dīrgha na pravém okraji: ...a + a... → ...a..., i+i→i, u+u→u
            const lastCh = surface[surface.length - 1];
            if (
              !isLast &&
              (lastCh === 'a' || lastCh === 'i' || lastCh === 'u') &&
              directLex.kind !== 'upapada' &&
              (directLex.kind !== 'suffix' || directLex.key === 'tva')
            ) {
              const ruleTxt = lastCh === 'a' ? 'a/ā + a/ā = ā' : lastCh === 'i' ? 'i/ī + i/ī = ī' : 'u/ū + u/ū = ū';
              tryEmit(directLex, j, lastCh, { kind: 'savarṇa-dīrgha', rule: ruleTxt }, 6);
            }
          }

          if (!isLast && surface.length >= 3) {
            const lastCh = surface[surface.length - 1];

            // B) Guṇa-sandhi: ...a + i/ī → ...e..., ...a + u/ū → ...o...
            if (lastCh === 'e' || lastCh === 'o') {
              const leftLex = this.lexMap.get(surface.slice(0, -1) + 'a');
              if (leftLex && leftLex.kind !== 'upapada' && leftLex.kind !== 'suffix') {
                const nextV = lastCh === 'e' ? 'i' : 'u';
                const ruleTxt = lastCh === 'e' ? 'a + i/ī = e' : 'a + u/ū = o';
                tryEmit(leftLex, j, nextV, { kind: 'guṇa-sandhi', rule: ruleTxt }, 4);
              }
            }

            // C) Guṇa-sandhi a/ā + ṛ → ar (např. mahā + ṛṣi → maharṣi)
            if (surface.endsWith('ar') && surface.length >= 4) {
              const leftLex = this.lexMap.get(surface.slice(0, -2) + 'a');
              if (leftLex && leftLex.kind !== 'upapada' && leftLex.kind !== 'suffix') {
                tryEmit(leftLex, j, 'r', { kind: 'guṇa-sandhi', rule: 'a/ā + ṛ = ar' }, 4);
              }
            }

            // D) Vṛddhi-sandhi a/ā + e/ai → ai (např. brahma + aikya → brahmaikya)
            if (surface.endsWith('ai') && surface.length >= 4) {
              const leftLex = this.lexMap.get(surface.slice(0, -2) + 'a');
              if (leftLex && leftLex.kind !== 'upapada' && leftLex.kind !== 'suffix') {
                tryEmit(leftLex, j, 'ai', { kind: 'vṛddhi-sandhi', rule: 'a/ā + ai = ai' }, 5);
                tryEmit(leftLex, j, 'e', { kind: 'vṛddhi-sandhi', rule: 'a/ā + e = ai' }, 5);
              }
            }

            // E) Yaṇ-sandhi: i → y, u → v před samohláskou (např. ādi + apekṣa → ādyapekṣa, buddhi + āśraya → buddhyāśraya)
            if ((lastCh === 'y' || lastCh === 'v') && j < n && 'aiueo'.includes(stemWord[j])) {
              const origV = lastCh === 'y' ? 'i' : 'u';
              const leftLex = this.lexMap.get(surface.slice(0, -1) + origV);
              if (leftLex && leftLex.kind !== 'upapada' && leftLex.kind !== 'suffix') {
                const ruleTxt = lastCh === 'y' ? 'i/ī + samohláska = y' : 'u/ū + samohláska = v';
                tryEmit(leftLex, j, '', { kind: 'yaṇ-sandhi', rule: ruleTxt }, 4);
              }
            }
          }
        }
      }
    }

    const best = dp.get(`${n}|`);
    if (!best || best.parts.length < 2) return null;
    return best;
  }

  // Klasifikace druhu samásy
  _classifySamasa(parts, dictEtym) {
    if (dictEtym) {
      const e = String(dictEtym);
      if (/upapada[-\s]*tatpuru/i.test(e)) return { type: 'Upapada-tatpuruṣa', desc: 'slovesně-jmenná složenina (2. člen vyjadřuje děj odvozený ze slovesného kořene)' };
      if (/bahuvr[iīí]hi/i.test(e)) return { type: 'Bahuvrīhi', desc: 'přivlastňovací složenina („ten, kdo má / je obdařen…“) — celek funguje jako přídavné jméno' };
      if (/avyay[iīí]bh[aāá]va/i.test(e)) return { type: 'Avyayībhāva', desc: 'příslovečná složenina — 1. člen je příslovce či předložka a určuje celý výraz' };
      if (/dvigu/i.test(e)) return { type: 'Dvigu', desc: 'číslovková složenina — 1. člen je číslovka udávající ucelený soubor' };
      if (/dvandva/i.test(e)) return { type: 'Dvandva', desc: 'slučovací složenina („A a B“) — všechny členy jsou si rovnocenné' };
      if (/karmadh[aāá]raya/i.test(e)) return { type: 'Karmadhāraya', desc: 'přívlastková složenina („jaký + co“) — oba členy popisují tentýž předmět' };
      if (/nañ[-\s]*tatpuru/i.test(e)) return { type: 'Nañ-tatpuruṣa', desc: 'záporná určovací složenina (zápor a-/an- + pojem)' };
      if (/tatpuru[sṣš]a/i.test(e)) return { type: 'Tatpuruṣa', desc: 'určovací složenina — předchozí člen blíže určuje hlavní závěrečný pojem' };
    }

    const first = parts[0].lex;
    const last = parts[parts.length - 1].lex;
    const effectiveLast = last.kind === 'suffix' && parts.length >= 3 ? parts[parts.length - 2].lex : last;

    if (last.kind === 'suffix' && (last.key === 'mat' || last.key === 'vat')) {
      return {
        type: 'Matup-složenina (-mat / -vat)',
        desc: 'přivlastňovací tvar s příponou -mat / -vat („obdařený čím, nadaný čím“; 1. pád muž. -mān / -vān, stř. -mat / -vat)',
      };
    }

    if (first.kind === 'num') {
      return { type: 'Dvigu', desc: 'číslovková složenina — 1. člen je číslovka udávající ucelený soubor' };
    }
    if (first.kind === 'avy' && ['yatha', 'yavat', 'yavaj', 'prati', 'isat', 'isan'].includes(first.key)) {
      return { type: 'Avyayībhāva', desc: 'příslovečná složenina — 1. člen je příslovce či předložka a určuje celý výraz' };
    }
    if (effectiveLast.kind === 'upapada') {
      return { type: 'Upapada-tatpuruṣa', desc: 'slovesně-jmenná složenina — závěrečný člen je odvozen přímo ze slovesného kořene' };
    }
    if (
      effectiveLast.kind === 'bahuvrihiEnd' ||
      ['purvaka', 'laksana', 'sahita', 'arthin'].includes(effectiveLast.key) ||
      ['nir', 'nih', 'nis', 'sa'].includes(first.key) ||
      (first.kind === 'part' && effectiveLast.kind === 'noun' && ['prajna', 'buddhi', 'manas', 'cetas', 'citta', 'indriya', 'sanga', 'samsaya', 'samdeha', 'krtya', 'caksus', 'aksa', 'iksana'].includes(effectiveLast.key)) ||
      (parts.length >= 3 && ['cetas', 'manas', 'iksana', 'buddhi'].includes(effectiveLast.key))
    ) {
      return { type: 'Bahuvrīhi', desc: 'přivlastňovací složenina („ten, kdo má / vyznačuje se…“) — celek ukazuje na nositele vlastnosti' };
    }
    if (first.kind === 'neg') {
      return { type: 'Nañ-tatpuruṣa', desc: 'záporná složenina — záporná předpona obrací nebo přesahuje význam pojmu' };
    }

    let dvandvaHits = 0;
    for (let i = 0; i < parts.length - 1; i++) {
      const k1 = parts[i].lex.key;
      const k2 = parts[i + 1].lex.key;
      const l1 = toAsciiKey(parts[i].lex.lemma);
      const l2 = toAsciiKey(parts[i + 1].lex.lemma);
      if (DVANDVA_PAIRS.has(`${k1}+${k2}`) || DVANDVA_PAIRS.has(`${l1}+${l2}`)) dvandvaHits++;
    }
    if (dvandvaHits > 0) {
      if (parts.length === 2 || dvandvaHits >= parts.length - 1) {
        return { type: 'Dvandva', desc: 'slučovací složenina („A a B“) — všechny členy jsou si rovnocenné' };
      }
      return { type: 'Dvandva + Tatpuruṣa', desc: 'složená samāsa — slučovací dvojice (Dvandva) určující závěrečný hlavní pojem (Tatpuruṣa)' };
    }

    if (first.kind === 'adj' || first.kind === 'pron') {
      if (parts.length >= 3 && effectiveLast.kind === 'noun') {
        return { type: 'Karmadhāraya + Tatpuruṣa', desc: 'vícestupňová složenina — přívlastkový základ (Karmadhāraya) určující další pojem (Tatpuruṣa)' };
      }
      return { type: 'Karmadhāraya', desc: 'přívlastková složenina („jaký + co“) — oba členy popisují tutéž skutečnost' };
    }

    return { type: 'Tatpuruṣa', desc: 'určovací složenina — předchozí člen blíže určuje následující hlavní pojem (často v 6. pádu „čeho“)' };
  }

  // Syntéza srozumitelného českého překladu CELÉ samásy (když slovník nemá přesné heslo pro daný tvar)
  _synthesizeWholeCzech(parts, samasaType, wholeCase, dictMeaning, enclitic) {
    if (dictMeaning) return dictMeaning;

    const glosses = parts.map((p) => shortGloss(p.lex.meaning));
    const caseShort = wholeCase && !wholeCase.startsWith('základní') ? ` [${wholeCase.split(' (')[0]}]` : '';
    const encNote = enclitic === 'api' ? ' (a také / i)' : '';

    const lastPart = parts[parts.length - 1];
    if (lastPart.lex.kind === 'suffix' && (lastPart.lex.key === 'mat' || lastPart.lex.key === 'vat') && parts.length >= 2) {
      return `obdařený / nadaný čím: ${glosses.slice(0, -1).join(' · ')}${caseShort}${encNote}`;
    }

    if (samasaType === 'Dvandva + Tatpuruṣa' && glosses.length >= 3) {
      if (glosses.length === 3) {
        return `${glosses[2]} ← (${glosses[0]} a ${glosses[1]})${caseShort}${encNote}`;
      }
      return `${glosses[glosses.length - 1]} ← (${glosses[0]} a ${glosses[1]}) · ${glosses.slice(2, -1).join(' · ')}${caseShort}${encNote}`;
    }
    if (samasaType === 'Dvandva') {
      const joined =
        glosses.length === 2
          ? `${glosses[0]} a ${glosses[1]}`
          : `${glosses.slice(0, -1).join(', ')} a ${glosses[glosses.length - 1]}`;
      return `${joined}${caseShort}${encNote}`;
    }
    if (samasaType === 'Dvigu' || samasaType === 'Avyayībhāva' || samasaType === 'Karmadhāraya') {
      return `${glosses.join(' ')}${caseShort}${encNote}`;
    }
    if (samasaType === 'Upapada-tatpuruṣa') {
      const verbPart = glosses[glosses.length - 1];
      const objParts = glosses.slice(0, -1).join(', ');
      return `${verbPart}: ${objParts}${caseShort}${encNote}`;
    }
    if (samasaType === 'Bahuvrīhi') {
      const lastKey = parts[parts.length - 1].lex.key;
      if (lastKey === 'adi') {
        return `${glosses.slice(0, -1).join(', ')} a další${caseShort}${encNote}`;
      }
      if (['nir', 'nih', 'nis'].includes(parts[0].lex.key)) {
        return `prostý / bez: ${glosses.slice(1).join(' · ')}${caseShort}${encNote}`;
      }
      if (lastKey === 'laksana') {
        return `vyznačující se povahou: ${glosses.slice(0, -1).join(' · ')}${caseShort}${encNote}`;
      }
      if (lastKey === 'purvaka') {
        return `předcházený / mající za základ: ${glosses.slice(0, -1).join(' · ')}${caseShort}${encNote}`;
      }
      if (lastKey === 'sahita') {
        return `spojený s: ${glosses.slice(0, -1).join(' · ')}${caseShort}${encNote}`;
      }
      return `ten, kdo má / vyznačuje se: ${glosses.join(' · ')}${caseShort}${encNote}`;
    }

    // Tatpuruṣa / Karmadhāraya + Tatpuruṣa: čti zprava doleva (tradiční pořadí určování v sanskrtu!)
    if (lastPart.lex.kind === 'suffix' && parts.length >= 2) {
      return `povaha / stav: ${glosses.slice(0, -1).join(' ')}${caseShort}${encNote}`;
    }
    if (parts.length === 2) {
      return `${glosses[1]} (${glosses[0]})${caseShort}${encNote}`;
    }
    return `${glosses[glosses.length - 1]} ← ${glosses.slice(0, -1).join(' · ')}${caseShort}${encNote}`;
  }

  // Pomocník pro složeniny psané se spojovníkem (např. sattva-śuddhi, akartṛtva-ekatva, ṣaḍ-vikriyā)
  _analyzeHyphenated(cleanedIast, dictEntry) {
    const segs = cleanedIast
      .split('-')
      .map((s) => s.trim())
      .filter((s) => s.length >= 2);
    if (segs.length < 2) return null;

    const parts = [];
    let finalCase = 'základní tvar (prātipadika)';
    let finalSuf = '';
    const sandhiNotes = [];

    for (let idx = 0; idx < segs.length; idx++) {
      const isLast = idx === segs.length - 1;
      const segAscii = toAsciiKey(segs[idx]);
      if (!segAscii) return null;

      let matchedLex = this.lexMap.get(segAscii);
      if (!matchedLex && isLast) {
        for (const ext of this._externalSandhiVariants(segAscii)) {
          for (const infl of this._inflectionVariants(ext.word)) {
            const cand = this.lexMap.get(infl.stem);
            if (cand) {
              matchedLex = cand;
              finalCase = infl.caseLabel;
              finalSuf = infl.suf;
              if (ext.note) sandhiNotes.push(ext.note);
              break;
            }
          }
          if (matchedLex) break;
        }
      }
      if (matchedLex) {
        parts.push({ lex: matchedLex, surface: segAscii, sandhiNote: null });
      } else {
        // Zkus pod-složeninu uvnitř spojovníkového segmentu (vč. pádové koncovky na konci!)
        const segMask = /[āīū]/.test(segs[idx]) ? buildLongVowelMask(segs[idx]) : null;
        let subDp = this._splitDP(segAscii, segMask);
        if (!subDp && isLast) {
          for (const ext of this._externalSandhiVariants(segAscii)) {
            for (const infl of this._inflectionVariants(ext.word)) {
              const tryDp = this._splitDP(infl.stem, segMask);
              if (tryDp) {
                subDp = tryDp;
                finalCase = infl.caseLabel;
                finalSuf = infl.suf;
                if (ext.note) sandhiNotes.push(ext.note);
                break;
              }
            }
            if (subDp) break;
          }
        }
        if (subDp) {
          parts.push(...subDp.parts);
        } else {
          return null;
        }
      }
    }

    if (parts.length < 2) return null;
    return this._buildResult(parts, cleanedIast, finalCase, finalSuf, sandhiNotes, null, dictEntry);
  }

  _buildResult(parts, cleanedIast, wholeCase, finalSuf, sandhiNotes, enclitic, dictEntry) {
    const samasaInfo = this._classifySamasa(parts, dictEntry?.etym || '');

    const allSandhi = [];
    for (const p of parts) {
      if (p.sandhiNote) allSandhi.push(p.sandhiNote);
    }
    for (const s of sandhiNotes) {
      if (s && !allSandhi.includes(s)) allSandhi.push(s);
    }

    const lastPart = parts[parts.length - 1];
    if (finalSuf === 'aya') {
      if (cleanedIast.endsWith('ayā') || lastPart.lex.pat === 'aa-f') {
        wholeCase = '3. pád j. č. žen. (-ayā · instrumentál)';
      } else if (cleanedIast.endsWith('āya')) {
        wholeCase = '4. pád j. č. (-āya · dativ)';
      }
    }
    if (finalSuf === 'ah') {
      if (/(?:āḥ|ās|āś|āṣ|ār)$/.test(cleanedIast)) {
        wholeCase = '1. pád mn. č. (-āḥ · nominativ)';
      } else if (/(?:aḥ|o|as|aś|aṣ|ar)$/.test(cleanedIast)) {
        wholeCase = '1. pád j. č. (-aḥ · nominativ)';
      }
    }
    if (!finalSuf && cleanedIast.endsWith('ā') && lastPart.lex.pat === 'a-m') {
      // Pāṇini 8.3.17 (visarga-lopa): u mužského kmene na -a ztrácí mn. č. -āḥ visargu před samohláskou či znělou souhláskou
      // (např. viṣayapravālā iva = viṣayapravālāḥ iva, guṇapravṛddhā iva = guṇapravṛddhāḥ iva!)
      wholeCase = '1. pád mn. č. (-āḥ → -ā · nominativ)';
      allSandhi.push('visarga-lopa (-āḥ → -ā před samohláskou či znělou hláskou · Pāṇini 8.3.17)');
    }
    if (!finalSuf && lastPart.lex.kind === 'suffix' && (lastPart.lex.key === 'mat' || lastPart.lex.key === 'vat')) {
      wholeCase = 'základní kmen / 1.–2. pád stř. (-mat / -vat; 1. pád muž. -mān / -vān)';
    }
    const hasNatva =
      (finalSuf === 'ena' || finalSuf === 'anam' || finalSuf === 'ani' || finalSuf === 'ina' || finalSuf === 'una') &&
      needsNatva(lastPart.lex.lemma.replace(/[aāiīuū]$/, ''));
    if (hasNatva) {
      allSandhi.push('pravidlo ṇatva (n → ṇ po r / ṛ / ṣ)');
    }

    const members = parts.map((p, idx) => {
      const lex = p.lex;
      const isFinal = idx === parts.length - 1;
      const links = [];

      if (lex.rootId) {
        links.push({
          label: 'Kořen',
          href: `/sanskrt/?q=${encodeURIComponent(lex.lemma.replace(/^-|\s*\(.*\)$/g, ''))}#koreny`,
          kind: 'root',
        });
        links.push({
          label: 'Časovač',
          href: `/sanskrt/?root=${encodeURIComponent(lex.rootId)}#casovac`,
          kind: 'conj',
        });
      }
      if (lex.pat) {
        const isCust = !['aham', 'tvam', 'tad-n', 'vat-m'].includes(lex.pat) && lex.kind !== 'suffix';
        const cleanLemma = lex.lemma.replace(/^-|\s*\(.*\)$/g, '');
        const targetForm = isFinal && finalSuf && isCust ? toAsciiKey(cleanLemma.replace(/[aāiīuū]$/, '') + finalSuf) : '';
        const params = new URLSearchParams();
        params.set('pattern', lex.pat);
        if (isCust) params.set('word', cleanLemma);
        if (targetForm) params.set('form', targetForm);
        links.push({
          label: isFinal && finalSuf && isCust ? 'Skloňovač (vč. pádu)' : 'Skloňovač',
          href: `/sanskrt/?${params.toString()}#sklonovac`,
          kind: 'decl',
        });
      }

      return {
        num: idx + 1,
        compIast: lex.comp,
        lemmaIast: lex.lemma,
        deva: iastToDeva(lex.lemma.replace(/^-|\s*\(.*\)$/g, '')),
        pos: lex.pos,
        meaning: lex.meaning,
        isFinal,
        finalCase: isFinal && finalSuf ? wholeCase : null,
        links,
      };
    });

    if (enclitic === 'api') {
      members.push({
        num: members.length + 1,
        compIast: 'api',
        lemmaIast: 'api',
        deva: 'अपि',
        pos: 'částice (avyaya)',
        meaning: 'také, i, dokonce, byť jen',
        isFinal: false,
        finalCase: null,
        links: [],
      });
    }

    const rawKey = toAsciiKey(cleanedIast);
    let corpusHit = this.corpusMap
      ? this.corpusMap[rawKey] ||
        this.corpusMap[rawKey + 'h'] ||
        this.corpusMap[rawKey + 'm'] ||
        this.corpusMap[rawKey.replace(/o$/, 'ah')] ||
        this.corpusMap[rawKey.replace(/[rs]$/, 'h')] ||
        this.corpusMap[rawKey.replace(/[hmns]$/, '')] ||
        null
      : null;

    // Zabraň metaforickým parafrázím z jiné knihy (např. „Obraz stromu saṃsāry“ u saṃsāravṛkṣaḥ, kde není rūpa/citra)
    if (
      corpusHit &&
      /^(?:obraz|metafora|přirovnání|symbol)\s/i.test(corpusHit[0]) &&
      !/(?:rupa|citra|upama|pratika|kalpana)/.test(rawKey)
    ) {
      corpusHit = null;
    }
    // Také nenech cizí parafrázi z jiného pádu přepsat přesný 3./5. pád instrumentálu/ablativu dlouhé složeniny
    if (
      dictEntry?.meaning &&
      /^(?:obraz|metafora|přirovnání|symbol)\s/i.test(dictEntry.meaning) &&
      !/(?:rupa|citra|upama|pratika|kalpana)/.test(rawKey)
    ) {
      dictEntry = null;
    }

    const vigraha = buildVigrahaAndCzech(parts, samasaInfo.type, wholeCase, enclitic);
    const wholeMeaning =
      dictEntry?.meaning ||
      (corpusHit ? corpusHit[0] : '') ||
      vigraha.czech ||
      this._synthesizeWholeCzech(parts, samasaInfo.type, wholeCase, '', enclitic);
    const corpusSource = !dictEntry?.meaning && corpusHit ? corpusHit[1] : null;
    // Pokud korpus 48 knih uvádí přesnější typ samásy a analyzátor našel obecnou Tatpuruṣu, upřesni typ!
    if (corpusHit && corpusHit[2] && samasaInfo.type === 'Tatpuruṣa') {
      samasaInfo.type = corpusHit[2];
    }

    return {
      kind: 'samasa',
      score: 124,
      rawInput: cleanedIast,
      fullDeva: iastToDeva(cleanedIast),
      samasaType: samasaInfo.type,
      samasaDesc: samasaInfo.desc,
      wholeCase,
      wholeMeaning,
      corpusSource,
      vigrahaSteps: vigraha.steps || [],
      sandhiNotes: allSandhi,
      members,
      gramatikaUrl: '/sanskrt/#samasa',
      sandhiUrl: '/sanskrt/#sandhi',
    };
  }

  // Hlavní vstupní bod: analyze(ascii, cleanedIast, dictEntry?, verbAnalyzer?)
  analyze(ascii, cleanedIast, dictEntry = null, verbAnalyzer = null) {
    if (!ascii || ascii.length < 6) return null;

    // 1. Cvi-složeniny (sādhāraṇīkaroti, ekībhavati, viṣayīkaroti, pañcīkaraṇa…)
    const cvi = this.analyzeCvi(ascii, cleanedIast, verbAnalyzer);
    if (cvi) return cvi;

    // 2. Složeniny zapsané se spojovníkem (sattva-śuddhi, akartṛtva-ekatva, ṣaḍ-vikriyā)
    if (cleanedIast.includes('-')) {
      const hyph = this._analyzeHyphenated(cleanedIast, dictEntry);
      if (hyph) return hyph;
    }

    // 3. Souvislé složeniny (Viterbi DP se sandhi reverzí + přísným ověřením IAST diakritiky a délek ā/ī/ū)
    const longMask = /[āīū]/.test(cleanedIast) ? buildLongVowelMask(cleanedIast) : null;
    let iastChars = null;
    if (/[āīūṛṝḷṅñṭḍṇśṣṃṁḥ]/.test(cleanedIast)) {
      iastChars = [];
      for (const ch of String(cleanedIast || '').toLowerCase()) {
        const a = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        for (const c of a) if (c >= 'a' && c <= 'z') iastChars.push(ch);
      }
    }
    const extCands = this._externalSandhiVariants(ascii);
    let bestSolution = null;

    for (const ext of extCands) {
      const inflCands = this._inflectionVariants(ext.word);
      for (const infl of inflCands) {
        const dpRes = this._splitDP(infl.stem, longMask, iastChars, infl.suf);
        if (!dpRes) continue;
        if (dpRes.diacErrs >= 2 || dpRes.score < 20) continue;
        const totalScore = dpRes.score + infl.suf.length * 4 - ext.penalty * 8 - (infl.suf ? 0 : 2);
        if (!bestSolution || totalScore > bestSolution.score) {
          bestSolution = { score: totalScore, dp: dpRes, ext, infl };
        }
      }
    }

    if (!bestSolution) return null;

    const { dp, ext, infl } = bestSolution;
    const parts = dp.parts;
    if (parts.length < 2) return null;
    if (parts.length === 2 && parts[0].lex.key.length <= 2 && parts[1].lex.key.length <= 3) return null;

    return this._buildResult(
      parts,
      cleanedIast,
      infl.caseLabel,
      infl.suf,
      ext.note ? [ext.note] : [],
      ext.enclitic,
      dictEntry
    );
  }
}
