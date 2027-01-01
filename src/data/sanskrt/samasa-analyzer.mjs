// ============================================================================
// Sandhi-vědomý rozkladač sanskrtských složenin (Samāsa-vigraha) pro sankara.cz
//
// Rozloží dlouhé sanskrtské složeniny (např. paramārthasvarūpeṇa, dehāntaraprāptir,
// parameśvareṇa, brahmajijñāsā, niḥśreyasaphalam, pratyagātmatayā, saccidānandaḥ,
// sthitaprajñasya, śītoṣṇasukhaduḥkhadāḥ, jīvanmuktiḥ, pañcakośānām, karmaphalam…)
// metodou dynamického programování (Viterbi) s reverzí vnitřního i vnějšího sandhi,
// určí přesný druh samásy (Tatpuruṣa, Karmadhāraya, Bahuvrīhi, Dvandva, Dvigu,
// Avyayībhāva, Nañ-tatpuruṣa, Upapada-tatpuruṣa) a rozebere každý jednotlivý člen
// s českým překladem, slovním druhem, tvarem a odkazy do Kořenů, Časovače a Skloňovače.
// ============================================================================

import { iastToDeva } from './grammar-engine.mjs';
import { toAsciiKey } from './form-analyzer.mjs';

// ----------------------------------------------------------------------------
// 1. Slovní zásoba členů složenin (Samāsa-pada) — ~320 pilířových kmenů védánty
//    Formát: [compFormIast, lemmaIast, pos, meaningCz, opts?]
//    opts: { pat?: patternId, rootId?: string, kind?: 'num'|'adj'|'noun'|'part'|'neg'|'avy'|'upapada'|'pron'|'pre', gender?: string }
// ----------------------------------------------------------------------------
const SAMASA_LEXICON = [
  // Číslovky (pro Dvigu)
  ['eka', 'eka', 'číslovka / příd. jm.', 'jeden, jediný, nedvojný', { kind: 'num', pat: 'a-m' }],
  ['dvi', 'dvi', 'číslovka', 'dva, dvojí', { kind: 'num' }],
  ['dvaya', 'dvaya', 'podst. jm. (stř.)', 'dvojice, dvojnost', { kind: 'noun', pat: 'a-n' }],
  ['tri', 'tri', 'číslovka', 'tři, trojí', { kind: 'num' }],
  ['traya', 'traya', 'podst. jm. (stř.)', 'trojice (Prasthānatrayī)', { kind: 'noun', pat: 'a-n' }],
  ['trayī', 'trayī', 'podst. jm. (žen.)', 'trojice (tři Védy / Prasthānatrayī)', { kind: 'noun', pat: 'ii-f' }],
  ['catur', 'catur', 'číslovka', 'čtyři, čtverý', { kind: 'num' }],
  ['catuṣṭaya', 'catuṣṭaya', 'podst. jm. (stř.)', 'čtveřice (sādhana-catuṣṭaya)', { kind: 'noun', pat: 'a-n' }],
  ['pañca', 'pañcan', 'číslovka', 'pět, paterý (pañca-kośa, pañca-bhūta)', { kind: 'num' }],
  ['ṣaṭ', 'ṣaṣ', 'číslovka', 'šest, šesterý', { kind: 'num' }],
  ['ṣaḍ', 'ṣaṣ', 'číslovka', 'šest (znělé sandhi)', { kind: 'num' }],
  ['sapta', 'saptan', 'číslovka', 'sedm', { kind: 'num' }],
  ['aṣṭa', 'aṣṭan', 'číslovka', 'osm (aṣṭāṅga)', { kind: 'num' }],
  ['nava', 'navan', 'číslovka', 'devět', { kind: 'num' }],
  ['daśa', 'daśan', 'číslovka', 'deset', { kind: 'num' }],
  ['śata', 'śata', 'číslovka / podst. jm.', 'sto', { kind: 'num', pat: 'a-n' }],
  ['sahasra', 'sahasra', 'číslovka / podst. jm.', 'tisíc', { kind: 'num', pat: 'a-n' }],
  ['sāhasrī', 'sāhasrī', 'podst. jm. (žen.)', 'tisíciverší (Upadeśasāhasrī)', { kind: 'noun', pat: 'ii-f' }],

  // Příslovečné a předložkové první členy (Avyayībhāva & Bahuvrīhi)
  ['yathā', 'yathā', 'příslovce (avyaya)', 'podle, jak, v souladu s', { kind: 'avy' }],
  ['yāvat', 'yāvat', 'příslovce (avyaya)', 'nakolik, dokud, až po', { kind: 'avy' }],
  ['prati', 'prati', 'předpona / příslovce', 'proti, ke každému, zpět', { kind: 'avy' }],
  ['pratyak', 'pratyañc', 'příd. jm. / příslovce', 'obrácený dovnitř, vnitřní', { kind: 'adj' }],
  ['pratyag', 'pratyañc', 'příd. jm. (sandhi k→g)', 'obrácený dovnitř, vnitřní (pratyag-ātman)', { kind: 'adj' }],
  ['antar', 'antar', 'příslovce / předpona', 'uvnitř, vnitřní, v nitru', { kind: 'adj' }],
  ['bahir', 'bahis', 'příslovce / předpona', 'vně, vnější, obrácený ven', { kind: 'adj' }],
  ['svayam', 'svayam', 'příslovce (avyaya)', 'sám od sebe, vlastním světlem', { kind: 'avy' }],
  ['sākṣāt', 'sākṣāt', 'příslovce (avyaya)', 'přímo, bezprostředně', { kind: 'avy' }],
  ['nir', 'niḥ / nir', 'předpona (bez-)', 'prostý, bez, zbavený čeho', { kind: 'neg' }],
  ['niḥ', 'niḥ / nis', 'předpona (bez-)', 'prostý, bez, zbavený čeho', { kind: 'neg' }],
  ['niṣ', 'niḥ / nis', 'předpona (bez-)', 'prostý, bez (před k/p/ṭ)', { kind: 'neg' }],
  ['nis', 'niḥ / nis', 'předpona (bez-)', 'prostý, bez', { kind: 'neg' }],
  ['dur', 'duḥ / dur', 'předpona', 'těžko, obtížně, zlý', { kind: 'pre' }],
  ['su', 'su', 'předpona', 'dobře, snadno, krásný, vznešený', { kind: 'pre' }],
  ['sa', 'saha / sa-', 'předpona (s-)', 'spolu s, obdařený čím (saguṇa)', { kind: 'pre' }],
  ['an', 'an- (nañ)', 'záporná předpona', 'ne-, bez- (před samohláskou)', { kind: 'neg' }],

  // Klíčová přídavná jména a první členy Karmadhāraya
  ['parama', 'parama', 'příd. jm.', 'nejvyšší, absolutní, svrchovaný', { kind: 'adj', pat: 'a-m' }],
  ['para', 'para', 'příd. jm.', 'vyšší, nejvyšší, druhý, jiný', { kind: 'adj', pat: 'a-m' }],
  ['apara', 'apara', 'příd. jm.', 'nižší, jiný, bez druhého', { kind: 'adj', pat: 'a-m' }],
  ['mahā', 'mahat', 'příd. jm.', 'velký, vznešený, mocný', { kind: 'adj', pat: 'vat-m' }],
  ['mahat', 'mahat', 'příd. jm.', 'velký, rozsáhlý', { kind: 'adj', pat: 'vat-m' }],
  ['sva', 'sva', 'zájmeno / příd. jm.', 'vlastní, přirozený, sobě vlastní', { kind: 'pron', pat: 'a-m' }],
  ['sarva', 'sarva', 'zájmeno / příd. jm.', 'všechen, všeho, celý, všeobjímající', { kind: 'pron', pat: 'tad-n' }],
  ['viśva', 'viśva', 'příd. / podst. jm.', 'všechen, vesmírný, Bdící (Vaiśvānara)', { kind: 'adj', pat: 'a-m' }],
  ['nitya', 'nitya', 'příd. jm.', 'věčný, neproměnný, stálý', { kind: 'adj', pat: 'a-m' }],
  ['anitya', 'anitya', 'příd. jm.', 'pomíjivý, nestálý', { kind: 'adj', pat: 'a-m' }],
  ['śuddha', 'śuddha', 'příčestí / příd. jm.', 'čistý, neposkvrněný (√śudh)', { kind: 'part', pat: 'a-m', rootId: 'ext-sudh' }],
  ['pūrṇa', 'pūrṇa', 'příčestí / příd. jm.', 'plný, dokonalý, celistvý (√pṝ)', { kind: 'part', pat: 'a-m', rootId: 'ext-pr-fill' }],
  ['kevala', 'kevala', 'příd. jm.', 'jediný, čistý, ničím nepodmíněný', { kind: 'adj', pat: 'a-m' }],
  ['advaita', 'advaita', 'příd. / podst. jm.', 'nedvojný, nedvojnost', { kind: 'adj', pat: 'a-n' }],
  ['advitīya', 'advitīya', 'příd. jm.', 'bez druhého, jedinečný', { kind: 'adj', pat: 'a-m' }],
  ['sthūla', 'sthūla', 'příd. jm.', 'hrubý, hmotný (sthūla-śarīra)', { kind: 'adj', pat: 'a-m' }],
  ['sūkṣma', 'sūkṣma', 'příd. jm.', 'jemný, subtilní (sūkṣma-śarīra)', { kind: 'adj', pat: 'a-m' }],
  ['pūrva', 'pūrva', 'příd. jm.', 'předchozí, prvotní, východní', { kind: 'adj', pat: 'a-m' }],
  ['uttara', 'uttara', 'příd. jm.', 'následující, vyšší, konečný', { kind: 'adj', pat: 'a-m' }],
  ['uttama', 'uttama', 'příd. jm.', 'nejlepší, nejvyšší (puruṣottama)', { kind: 'adj', pat: 'a-m' }],
  ['antara', 'antara', 'příd. / podst. jm.', 'jiný, další, vnitřní, odlišný', { kind: 'adj', pat: 'a-n' }],
  ['anya', 'anya', 'zájmeno / příd. jm.', 'jiný, odlišný', { kind: 'pron', pat: 'a-m' }],
  ['sama', 'sama', 'příd. jm.', 'stejný, vyrovnaný, rovný', { kind: 'adj', pat: 'a-m' }],
  ['samyak', 'samyañc', 'příd. jm. / příslovce', 'správný, úplný, dokonalý', { kind: 'adj' }],
  ['samyag', 'samyañc', 'příd. jm. (sandhi k→g)', 'správný, úplný, dokonalý', { kind: 'adj' }],
  ['mithyā', 'mithyā', 'příslovce', 'klamný, zdánlivý, neskutečný', { kind: 'adj' }],
  ['śīta', 'śīta', 'příd. / podst. jm.', 'chlad, studený', { kind: 'adj', pat: 'a-n' }],
  ['uṣṇa', 'uṣṇa', 'příd. / podst. jm.', 'horko, žár, teplý', { kind: 'adj', pat: 'a-n' }],
  ['sthira', 'sthira', 'příd. jm.', 'pevný, stálý, neotřesitelný', { kind: 'adj', pat: 'a-m' }],
  ['acala', 'acala', 'příd. jm.', 'nehybný, pevný', { kind: 'adj', pat: 'a-m' }],
  ['amṛta', 'amṛta', 'příd. / podst. jm.', 'nesmrtelný, nektar nesmrtelnosti', { kind: 'adj', pat: 'a-n', rootId: 'mr' }],
  ['akṣara', 'akṣara', 'příd. / podst. jm.', 'nepomíjivý, slabika Óm', { kind: 'adj', pat: 'a-n' }],
  ['parokṣa', 'parokṣa', 'příd. jm.', 'nepřímý, skrytý za zrakem', { kind: 'adj', pat: 'a-m' }],
  ['aparokṣa', 'aparokṣa', 'příd. jm.', 'bezprostřední, přímý (ne-skrytý)', { kind: 'adj', pat: 'a-m' }],
  ['pratyakṣa', 'pratyakṣa', 'příd. / podst. jm.', 'přímý, před očima, smyslové vnímání', { kind: 'adj', pat: 'a-n' }],
  ['niḥśreyasa', 'niḥśreyasa', 'podst. jm. (stř.)', 'nejvyšší dobro, konečné osvobození (mokṣa)', { kind: 'noun', pat: 'a-n' }],
  ['ānantarya', 'ānantarya', 'podst. jm. (stř.)', 'bezprostřední následnost (bez mezery)', { kind: 'noun', pat: 'a-n' }],
  ['tat', 'tad', 'zájmeno', 'to, ono, Brahman', { kind: 'pron', pat: 'tad-n' }],
  ['tad', 'tad', 'zájmeno (sandhi t→d)', 'to, ono, Brahman', { kind: 'pron', pat: 'tad-n' }],
  ['mat', 'asmad', 'zájmeno 1. os.', 'můj, mně, ve mně (mat-para)', { kind: 'pron', pat: 'aham' }],
  ['mad', 'asmad', 'zájmeno 1. os.', 'můj, mně, ke mně (mad-bhakta)', { kind: 'pron', pat: 'aham' }],
  ['tvat', 'yuṣmad', 'zájmeno 2. os.', 'tvůj, tebe', { kind: 'pron', pat: 'tvam' }],

  // Slovesná příčestí a dějové členy časté v samásách (s přímým rootId!)
  ['sat', 'sat', 'příčestí / podst. jm.', 'Jsoucno, čisté Bytí, pravý (√as)', { kind: 'part', rootId: 'as' }],
  ['sac', 'sat', 'příčestí (sandhi t→c)', 'Jsoucno, čisté Bytí (sat + cit → saccit)', { kind: 'part', rootId: 'as' }],
  ['sad', 'sat', 'příčestí (sandhi t→d)', 'Jsoucno, čisté Bytí (√as)', { kind: 'part', rootId: 'as' }],
  ['asat', 'asat', 'příd. / podst. jm.', 'nejsoucí, klamné zdání (a- + √as)', { kind: 'adj', rootId: 'as' }],
  ['cit', 'cit', 'podst. jm. (žen.)', 'čisté Vědomí, duch (√cit)', { kind: 'noun', rootId: 'cit' }],
  ['cid', 'cit', 'podst. jm. (sandhi t→d)', 'čisté Vědomí (cit + ānanda → cidānanda)', { kind: 'noun', rootId: 'cit' }],
  ['cin', 'cit', 'podst. jm. (sandhi t→n)', 'čisté Vědomí (cit + maya → cinmaya)', { kind: 'noun', rootId: 'cit' }],
  ['sthita', 'sthita', 'příčestí min. (-ta)', 'stojící pevně, zakotvený, stálý (√sthā)', { kind: 'part', pat: 'a-m', rootId: 'stha' }],
  ['mukta', 'mukta', 'příčestí min. (-ta)', 'osvobozený, oproštěný (√muc)', { kind: 'part', pat: 'a-m', rootId: 'muc' }],
  ['yukta', 'yukta', 'příčestí min. (-ta)', 'spojený, soustředěný v józe (√yuj)', { kind: 'part', pat: 'a-m', rootId: 'yuj' }],
  ['baddha', 'baddha', 'příčestí min. (-ta)', 'spoutaný, svázaný (√bandh)', { kind: 'part', pat: 'a-m', rootId: 'bandh' }],
  ['siddha', 'siddha', 'příčestí min. (-ta)', 'dovršený, prokázaný, dokonalý (√sidh)', { kind: 'part', pat: 'a-m', rootId: 'sidh' }],
  ['jīvan', 'jīvat', 'příčestí přít. (-ant)', 'žijící, zaživa (√jīv)', { kind: 'part', rootId: 'jiv' }],
  ['gata', 'gata', 'příčestí min. (-ta)', 'odešlý, dospělý, zbavený (√gam)', { kind: 'part', pat: 'a-m', rootId: 'gam' }],
  ['prāpta', 'prāpta', 'příčestí min. (-ta)', 'dosažený, nabytý (pra + √āp)', { kind: 'part', pat: 'a-m', rootId: 'ap' }],
  ['vyāpta', 'vyāpta', 'příčestí min. (-ta)', 'prostoupený, proniknutý (vi + √āp)', { kind: 'part', pat: 'a-m', rootId: 'ap' }],
  ['kṛta', 'kṛta', 'příčestí min. (-ta)', 'vykonaný, učiněný (√kṛ)', { kind: 'part', pat: 'a-n', rootId: 'kr' }],
  ['ukta', 'ukta', 'příčestí min. (-ta)', 'řečený, vyřčený (√vac)', { kind: 'part', pat: 'a-n', rootId: 'vac' }],
  ['prokta', 'prokta', 'příčestí min. (-ta)', 'vyložený, prohlášený (pra + √vac)', { kind: 'part', pat: 'a-n', rootId: 'vac' }],
  ['jñāta', 'jñāta', 'příčestí min. (-ta)', 'poznaný, známý (√jñā)', { kind: 'part', pat: 'a-n', rootId: 'jna' }],
  ['dṛṣṭa', 'dṛṣṭa', 'příčestí min. (-ta)', 'spatřený, viděný (√dṛś)', { kind: 'part', pat: 'a-n', rootId: 'drs' }],
  ['śruta', 'śruta', 'příčestí min. (-ta)', 'slyšený, zjevený (√śru)', { kind: 'part', pat: 'a-n', rootId: 'sru' }],
  ['jāta', 'jāta', 'příčestí min. (-ta)', 'zrozený, vzniklý (√jan)', { kind: 'part', pat: 'a-m', rootId: 'jan' }],
  ['janya', 'janya', 'gerundivum (-ya)', 'zrozený z, způsobený čím (√jan)', { kind: 'part', pat: 'a-m', rootId: 'jan' }],
  ['bhūta', 'bhūta', 'příčestí / podst. jm.', 'vzniklý; bytost, živel (√bhū)', { kind: 'noun', pat: 'a-n', rootId: 'bhu' }],
  ['jita', 'jita', 'příčestí min. (-ta)', 'přemožený, ovládnutý (√ji)', { kind: 'part', pat: 'a-m', rootId: 'ext-ji' }],
  ['chinna', 'chinna', 'příčestí min. (-na)', 'proťatý, přerušený (√chid)', { kind: 'part', pat: 'a-m', rootId: 'chid' }],
  ['śānta', 'śānta', 'příčestí min. (-ta)', 'utišený, klidný, mírumilovný (√śam)', { kind: 'part', pat: 'a-m', rootId: 'sam' }],
  ['dānta', 'dānta', 'příčestí min. (-ta)', 'sebeovládaný, zkrocený (√dam)', { kind: 'part', pat: 'a-m', rootId: 'ext-dam' }],
  ['tyakta', 'tyakta', 'příčestí min. (-ta)', 'zanechaný, opuštěný (√tyaj)', { kind: 'part', pat: 'a-m', rootId: 'tyaj' }],
  ['samāhita', 'samāhita', 'příčestí min. (-ta)', 'soustředěný, spočívající v samādhi (sam+ā+√dhā)', { kind: 'part', pat: 'a-m', rootId: 'dha' }],
  ['vihita', 'vihita', 'příčestí min. (-ta)', 'předepsaný, stanovený (vi+√dhā)', { kind: 'part', pat: 'a-n', rootId: 'dha' }],
  ['nihita', 'nihita', 'příčestí min. (-ta)', 'uložený, skrytý uvnitř (ni+√dhā)', { kind: 'part', pat: 'a-m', rootId: 'dha' }],
  ['āśrita', 'āśrita', 'příčestí min. (-ta)', 'opřený o, uchýlivší se k (ā+√śri)', { kind: 'part', pat: 'a-m', rootId: 'sri' }],
  ['upaśama', 'upaśama', 'podst. jm. (muž.)', 'utišení, zklidnění, zánik mnohosti (upa+√śam)', { kind: 'noun', pat: 'a-m', rootId: 'sam' }],

  // Kmenové formy podstatných jmen na -an/-in/-as/-t v předních členech složenin
  ['ātma', 'ātman', 'podst. jm. (muž. -an)', 'Já, nejvyšší Vědomí', { kind: 'noun', pat: 'atman' }],
  ['ātman', 'ātman', 'podst. jm. (muž. -an)', 'Já, nejvyšší Vědomí', { kind: 'noun', pat: 'atman' }],
  ['brahma', 'brahman', 'podst. jm. (stř. -an)', 'Brahman, nekonečné Absolutno', { kind: 'noun', pat: 'brahman' }],
  ['brahman', 'brahman', 'podst. jm. (stř. -an)', 'Brahman, nekonečné Absolutno', { kind: 'noun', pat: 'brahman' }],
  ['karma', 'karman', 'podst. jm. (stř. -an)', 'čin, jednání, zákon příčiny a následku', { kind: 'noun', pat: 'brahman' }],
  ['nāma', 'nāman', 'podst. jm. (stř. -an)', 'jméno, pojmenování', { kind: 'noun', pat: 'brahman' }],
  ['janma', 'janman', 'podst. jm. (stř. -an)', 'zrození, původ', { kind: 'noun', pat: 'brahman' }],
  ['yogi', 'yogin', 'podst. jm. (muž. -in)', 'jogín, uskutečňovatel jógy', { kind: 'noun', pat: 'in-m' }],
  ['sākṣi', 'sākṣin', 'podst. jm. (muž. -in)', 'svědek, čisté pozorující Vědomí', { kind: 'noun', pat: 'in-m' }],
  ['dehi', 'dehin', 'podst. jm. (muž. -in)', 'vtělený, nositel těla', { kind: 'noun', pat: 'in-m' }],
  ['prāṇi', 'prāṇin', 'podst. jm. (muž. -in)', 'živá bytost', { kind: 'noun', pat: 'in-m' }],
  ['mano', 'manas', 'podst. jm. (sandhi -as→-o)', 'mysl (rozvažující složka nitra)', { kind: 'noun', pat: 'as-n' }],
  ['manas', 'manas', 'podst. jm. (stř. -as)', 'mysl', { kind: 'noun', pat: 'as-n' }],
  ['tapo', 'tapas', 'podst. jm. (sandhi -as→-o)', 'askeze, duchovní žár', { kind: 'noun', pat: 'as-n' }],
  ['tejo', 'tejas', 'podst. jm. (sandhi -as→-o)', 'zář, jas, oheň', { kind: 'noun', pat: 'as-n' }],
  ['tamo', 'tamas', 'podst. jm. (sandhi -as→-o)', 'temnota, netečnost (guṇa)', { kind: 'noun', pat: 'as-n' }],
  ['rajo', 'rajas', 'podst. jm. (sandhi -as→-o)', 'vášeň, aktivita (guṇa)', { kind: 'noun', pat: 'as-n' }],
  ['jagat', 'jagat', 'podst. jm. (stř.)', 'svět, proměnlivý vesmír', { kind: 'noun' }],
  ['jagad', 'jagat', 'podst. jm. (sandhi t→d)', 'svět, proměnlivý vesmír', { kind: 'noun' }],
  ['vāk', 'vāc', 'podst. jm. (žen.)', 'řeč, slovo', { kind: 'noun' }],
  ['vāg', 'vāc', 'podst. jm. (sandhi k→g)', 'řeč, slovo', { kind: 'noun' }],

  // Pilířová podstatná jména védánty (pro přední i zadní členy)
  ['artha', 'artha', 'podst. jm. (muž.)', 'význam, smysl, skutečnost, cíl, věc', { kind: 'noun', pat: 'a-m' }],
  ['rūpa', 'rūpa', 'podst. jm. (stř.)', 'tvar, podoba, forma, podstata', { kind: 'noun', pat: 'a-n' }],
  ['svarūpa', 'svarūpa', 'podst. jm. (stř.)', 'vlastní podstata, pravá přirozenost', { kind: 'noun', pat: 'a-n' }],
  ['svabhāva', 'svabhāva', 'podst. jm. (muž.)', 'vlastní přirozenost, bytostná povaha', { kind: 'noun', pat: 'a-m' }],
  ['bhāva', 'bhāva', 'podst. jm. (muž.)', 'bytí, stav, povaha, postoj (√bhū)', { kind: 'noun', pat: 'a-m', rootId: 'bhu' }],
  ['abhāva', 'abhāva', 'podst. jm. (muž.)', 'nebytí, nepřítomnost, neexistence', { kind: 'noun', pat: 'a-m', rootId: 'bhu' }],
  ['deha', 'deha', 'podst. jm. (muž.)', 'tělo', { kind: 'noun', pat: 'a-m' }],
  ['śarīra', 'śarīra', 'podst. jm. (stř.)', 'tělo (pomíjivé)', { kind: 'noun', pat: 'a-n' }],
  ['indriya', 'indriya', 'podst. jm. (stř.)', 'smysl, smyslový orgán', { kind: 'noun', pat: 'a-n' }],
  ['buddhi', 'buddhi', 'podst. jm. (žen.)', 'intelekt, rozlišující mysl', { kind: 'noun', pat: 'i-f' }],
  ['citta', 'citta', 'podst. jm. (stř.)', 'mysl, vědomí, paměť', { kind: 'noun', pat: 'a-n' }],
  ['ahaṅkāra', 'ahaṅkāra', 'podst. jm. (muž.)', 'ego, pocit „já konám“', { kind: 'noun', pat: 'a-m' }],
  ['prāṇa', 'prāṇa', 'podst. jm. (muž.)', 'životní dech, vitální síla', { kind: 'noun', pat: 'a-m' }],
  ['kośa', 'kośa', 'podst. jm. (muž.)', 'pouzdro, obal (pañca-kośa)', { kind: 'noun', pat: 'a-m' }],
  ['guṇa', 'guṇa', 'podst. jm. (muž.)', 'vlastnost, složka přírody (guṇa)', { kind: 'noun', pat: 'a-m' }],
  ['sattva', 'sattva', 'podst. jm. (stř.)', 'čistota, jas, bytostnost', { kind: 'noun', pat: 'a-n' }],
  ['dharma', 'dharma', 'podst. jm. (muž.)', 'řád, povinnost, přirozenost', { kind: 'noun', pat: 'a-m' }],
  ['adharma', 'adharma', 'podst. jm. (muž.)', 'bezpráví, neřád', { kind: 'noun', pat: 'a-m' }],
  ['jñāna', 'jñāna', 'podst. jm. (stř.)', 'poznání, přímé vědění (√jñā)', { kind: 'noun', pat: 'a-n', rootId: 'jna' }],
  ['ajñāna', 'ajñāna', 'podst. jm. (stř.)', 'nevědomost, nepoznání Já', { kind: 'noun', pat: 'a-n', rootId: 'jna' }],
  ['vijñāna', 'vijñāna', 'podst. jm. (stř.)', 'rozlišující poznání, uskutečněný vhled', { kind: 'noun', pat: 'a-n', rootId: 'jna' }],
  ['prajñā', 'prajñā', 'podst. jm. (žen.)', 'moudrost, jasné vědomí (pra+√jñā)', { kind: 'noun', pat: 'aa-f', rootId: 'jna' }],
  ['prajña', 'prajñā', 'člen složeniny (bahuvrīhi)', 'moudrost, jasné vědomí (v bahuvrīhi zkrácené na -a)', { kind: 'noun', pat: 'aa-f', rootId: 'jna' }],
  ['vidyā', 'vidyā', 'podst. jm. (žen.)', 'poznání, vědění (√vid)', { kind: 'noun', pat: 'aa-f', rootId: 'vid' }],
  ['avidyā', 'avidyā', 'podst. jm. (žen.)', 'nevědomost, nepoznání skutečnosti', { kind: 'noun', pat: 'aa-f', rootId: 'vid' }],
  ['māyā', 'māyā', 'podst. jm. (žen.)', 'májá, klamná tvořivá moc zdání', { kind: 'noun', pat: 'aa-f' }],
  ['jīva', 'jīva', 'podst. jm. (muž.)', 'individuální duše, živá bytost', { kind: 'noun', pat: 'a-m', rootId: 'jiv' }],
  ['īśvara', 'īśvara', 'podst. jm. (muž.)', 'Pán, Stvořitel, vládce vesmíru', { kind: 'noun', pat: 'a-m', rootId: 'is' }],
  ['īśa', 'īśa', 'podst. jm. (muž.)', 'Pán, vládce (√īś)', { kind: 'noun', pat: 'a-m', rootId: 'is' }],
  ['deva', 'deva', 'podst. jm. (muž.)', 'bůh, zářící božstvo', { kind: 'noun', pat: 'a-m' }],
  ['guru', 'guru', 'podst. jm. (muž.)', 'duchovní učitel, rozptylovatel tmy', { kind: 'noun', pat: 'u-m' }],
  ['śiṣya', 'śiṣya', 'podst. jm. (muž.)', 'žák, student', { kind: 'noun', pat: 'a-m' }],
  ['ācārya', 'ācārya', 'podst. jm. (muž.)', 'mistr, učitel tradice', { kind: 'noun', pat: 'a-m' }],
  ['muni', 'muni', 'podst. jm. (muž.)', 'tichý mudrc', { kind: 'noun', pat: 'i-m' }],
  ['ṛṣi', 'ṛṣi', 'podst. jm. (muž.)', 'zřec védských manter', { kind: 'noun', pat: 'i-m' }],
  ['veda', 'veda', 'podst. jm. (muž.)', 'Véda, posvátné vědění (√vid)', { kind: 'noun', pat: 'a-m', rootId: 'vid' }],
  ['anta', 'anta', 'podst. jm. (muž.)', 'konec, dovršení, vrchol, závěr', { kind: 'noun', pat: 'a-m' }],
  ['vedānta', 'vedānta', 'podst. jm. (muž.)', 'védánta, dovršení Véd', { kind: 'noun', pat: 'a-m' }],
  ['śāstra', 'śāstra', 'podst. jm. (stř.)', 'písmo, posvátná nauka', { kind: 'noun', pat: 'a-n' }],
  ['śruti', 'śruti', 'podst. jm. (žen.)', 'šruti — zjevené písmo (√śru)', { kind: 'noun', pat: 'i-f', rootId: 'sru' }],
  ['smṛti', 'smṛti', 'podst. jm. (žen.)', 'smrti — tradice, paměť (√smṛ)', { kind: 'noun', pat: 'i-f', rootId: 'smr' }],
  ['sūtra', 'sūtra', 'podst. jm. (stř.)', 'sútra, hutný aforismus', { kind: 'noun', pat: 'a-n' }],
  ['bhāṣya', 'bhāṣya', 'podst. jm. (stř.)', 'komentář, výklad', { kind: 'noun', pat: 'a-n' }],
  ['vākya', 'vākya', 'podst. jm. (stř.)', 'výrok, věta (√vac)', { kind: 'noun', pat: 'a-n', rootId: 'vac' }],
  ['śabda', 'śabda', 'podst. jm. (muž.)', 'slovo, zvuk, svědectví písma', { kind: 'noun', pat: 'a-m' }],
  ['pramāṇa', 'pramāṇa', 'podst. jm. (stř.)', 'platný zdroj poznání', { kind: 'noun', pat: 'a-n' }],
  ['jijñāsā', 'jijñāsā', 'podst. jm. (žen.)', 'touha poznat, hluboké tázání (desid. √jñā)', { kind: 'noun', pat: 'aa-f', rootId: 'jna' }],
  ['mokṣa', 'mokṣa', 'podst. jm. (muž.)', 'osvobození (√muc)', { kind: 'noun', pat: 'a-m', rootId: 'muc' }],
  ['mukti', 'mukti', 'podst. jm. (žen.)', 'vysvobození, svoboda (√muc)', { kind: 'noun', pat: 'i-f', rootId: 'muc' }],
  ['bandha', 'bandha', 'podst. jm. (muž.)', 'pouto, svázanost (√bandh)', { kind: 'noun', pat: 'a-m', rootId: 'bandh' }],
  ['saṃsāra', 'saṃsāra', 'podst. jm. (muž.)', 'koloběh zrození a smrti', { kind: 'noun', pat: 'a-m' }],
  ['sāgara', 'sāgara', 'podst. jm. (muž.)', 'oceán, moře', { kind: 'noun', pat: 'a-m' }],
  ['sukha', 'sukha', 'podst. jm. (stř.)', 'štěstí, radost, příjemné', { kind: 'noun', pat: 'a-n' }],
  ['duḥkha', 'duḥkha', 'podst. jm. (stř.)', 'utrpení, strast, nepříjemné', { kind: 'noun', pat: 'a-n' }],
  ['ānanda', 'ānanda', 'podst. jm. (muž.)', 'blaženost, bezmezná plnost', { kind: 'noun', pat: 'a-m' }],
  ['śānti', 'śānti', 'podst. jm. (žen.)', 'mír, hluboký klid (√śam)', { kind: 'noun', pat: 'i-f', rootId: 'sam' }],
  ['satya', 'satya', 'podst. jm. (stř.)', 'pravda, skutečnost', { kind: 'noun', pat: 'a-n' }],
  ['tattva', 'tattva', 'podst. jm. (stř.)', 'skutečnost, pravá podstata', { kind: 'noun', pat: 'a-n' }],
  ['bodha', 'bodha', 'podst. jm. (muž.)', 'probuzení, jasné poznání (√budh)', { kind: 'noun', pat: 'a-m', rootId: 'budh' }],
  ['anubhava', 'anubhava', 'podst. jm. (muž.)', 'přímá zkušenost (anu+√bhū)', { kind: 'noun', pat: 'a-m', rootId: 'bhu' }],
  ['anubhūti', 'anubhūti', 'podst. jm. (žen.)', 'přímé uskutečnění, bezprostřední prožitek', { kind: 'noun', pat: 'i-f', rootId: 'bhu' }],
  ['caitanya', 'caitanya', 'podst. jm. (stř.)', 'čisté Vědomí', { kind: 'noun', pat: 'a-n', rootId: 'cit' }],
  ['phala', 'phala', 'podst. jm. (stř.)', 'plod, ovoce, výsledek', { kind: 'noun', pat: 'a-n' }],
  ['kāraṇa', 'kāraṇa', 'podst. jm. (stř.)', 'příčina (√kṛ)', { kind: 'noun', pat: 'a-n', rootId: 'kr' }],
  ['kārya', 'kārya', 'podst. jm. (stř.)', 'účinek, následek; úkol (√kṛ)', { kind: 'noun', pat: 'a-n', rootId: 'kr' }],
  ['prāpti', 'prāpti', 'podst. jm. (žen.)', 'dosažení, nabytí (pra+√āp)', { kind: 'noun', pat: 'i-f', rootId: 'ap' }],
  ['utpatti', 'utpatti', 'podst. jm. (žen.)', 'vznik, zrod (ud+√pad)', { kind: 'noun', pat: 'i-f', rootId: 'pad' }],
  ['sthiti', 'sthiti', 'podst. jm. (žen.)', 'trvání, pevné spočinutí (√sthā)', { kind: 'noun', pat: 'i-f', rootId: 'stha' }],
  ['laya', 'laya', 'podst. jm. (muž.)', 'rozplynutí, návrat do zdroje (√lī)', { kind: 'noun', pat: 'a-m', rootId: 'li' }],
  ['nāśa', 'nāśa', 'podst. jm. (muž.)', 'zánik, zničení (√naś)', { kind: 'noun', pat: 'a-m', rootId: 'nas' }],
  ['kṣetra', 'kṣetra', 'podst. jm. (stř.)', 'pole (tělo, dějiště)', { kind: 'noun', pat: 'a-n' }],
  ['kuru', 'kuru', 'vl. jm. (muž.)', 'rod Kuruovců (Kurukṣetra)', { kind: 'noun', pat: 'u-m' }],
  ['loka', 'loka', 'podst. jm. (muž.)', 'svět, rovina existence', { kind: 'noun', pat: 'a-m' }],
  ['kāla', 'kāla', 'podst. jm. (muž.)', 'čas', { kind: 'noun', pat: 'a-m' }],
  ['deśa', 'deśa', 'podst. jm. (muž.)', 'místo, prostor', { kind: 'noun', pat: 'a-m' }],
  ['ākāśa', 'ākāśa', 'podst. jm. (muž.)', 'prostor, éter', { kind: 'noun', pat: 'a-m' }],
  ['prakāśa', 'prakāśa', 'podst. jm. (muž.)', 'světlo, jas, záření', { kind: 'noun', pat: 'a-m' }],
  ['timira', 'timira', 'podst. jm. (stř.)', 'temnota, zákal zraku', { kind: 'noun', pat: 'a-n' }],
  ['sādhana', 'sādhana', 'podst. jm. (stř.)', 'prostředek, duchovní praxe (√sādh)', { kind: 'noun', pat: 'a-n' }],
  ['viveka', 'viveka', 'podst. jm. (muž.)', 'rozlišování mezi věčným a pomíjivým', { kind: 'noun', pat: 'a-m' }],
  ['vairāgya', 'vairāgya', 'podst. jm. (stř.)', 'nelpění, odvrácení od pomíjivého', { kind: 'noun', pat: 'a-n' }],
  ['cūḍāmaṇi', 'cūḍāmaṇi', 'podst. jm. (muž.)', 'korunní klenot (Vivekacūḍāmaṇi)', { kind: 'noun', pat: 'i-m' }],
  ['upadeśa', 'upadeśa', 'podst. jm. (muž.)', 'poučení, bezprostřední učení (upa+√diś)', { kind: 'noun', pat: 'a-m', rootId: 'dis' }],
  ['prapañca', 'prapañca', 'podst. jm. (muž.)', 'rozvinutý svět jevů a mnohosti', { kind: 'noun', pat: 'a-m' }],
  ['viṣaya', 'viṣaya', 'podst. jm. (muž.)', 'předmět smyslů, objekt', { kind: 'noun', pat: 'a-m' }],
  ['vṛtti', 'vṛtti', 'podst. jm. (žen.)', 'myšlenkový pohyb, vlna mysli (√vṛt)', { kind: 'noun', pat: 'i-f', rootId: 'vrt' }],
  ['vāsanā', 'vāsanā', 'podst. jm. (žen.)', 'jemný sklon, utajený otisk přání', { kind: 'noun', pat: 'aa-f' }],
  ['saṃskāra', 'saṃskāra', 'podst. jm. (muž.)', 'jemný otisk činů v mysli', { kind: 'noun', pat: 'a-m', rootId: 'kr' }],
  ['adhyāsa', 'adhyāsa', 'podst. jm. (muž.)', 'projekce, připsání na podklad', { kind: 'noun', pat: 'a-m' }],
  ['adhiṣṭhāna', 'adhiṣṭhāna', 'podst. jm. (stř.)', 'skutečný podklad (adhi+√sthā)', { kind: 'noun', pat: 'a-n', rootId: 'stha' }],
  ['upādhi', 'upādhi', 'podst. jm. (muž.)', 'podmiňující přívažek', { kind: 'noun', pat: 'i-m' }],
  ['ābhāsa', 'ābhāsa', 'podst. jm. (muž.)', 'odlesk, zdánlivý obraz (ā+√bhās)', { kind: 'noun', pat: 'a-m' }],
  ['pratibimba', 'pratibimba', 'podst. jm. (stř.)', 'odraz', { kind: 'noun', pat: 'a-n' }],
  ['vikalpa', 'vikalpa', 'podst. jm. (muž.)', 'myšlenková konstrukce, dělení', { kind: 'noun', pat: 'a-m' }],
  ['ākāra', 'ākāra', 'podst. jm. (muž.)', 'tvar, podoba, forma', { kind: 'noun', pat: 'a-m' }],
  ['āśraya', 'āśraya', 'podst. jm. (muž.)', 'opora, útočiště, sídlo (ā+√śri)', { kind: 'noun', pat: 'a-m', rootId: 'sri' }],
  ['saṅga', 'saṅga', 'podst. jm. (muž.)', 'lpění, připoutanost (√sañj)', { kind: 'noun', pat: 'a-m' }],
  ['kāma', 'kāma', 'podst. jm. (muž.)', 'touha, žádost', { kind: 'noun', pat: 'a-m' }],
  ['krodha', 'krodha', 'podst. jm. (muž.)', 'hněv', { kind: 'noun', pat: 'a-m' }],
  ['lobha', 'lobha', 'podst. jm. (muž.)', 'chamtivost', { kind: 'noun', pat: 'a-m' }],
  ['moha', 'moha', 'podst. jm. (muž.)', 'zaslepenost, klam', { kind: 'noun', pat: 'a-m' }],
  ['rāga', 'rāga', 'podst. jm. (muž.)', 'lpění, přitažlivost', { kind: 'noun', pat: 'a-m' }],
  ['dveṣa', 'dveṣa', 'podst. jm. (muž.)', 'odpor, nenávist', { kind: 'noun', pat: 'a-m' }],
  ['śoka', 'śoka', 'podst. jm. (muž.)', 'žal, zármutek', { kind: 'noun', pat: 'a-m' }],
  ['bhaya', 'bhaya', 'podst. jm. (stř.)', 'strach, bázeň', { kind: 'noun', pat: 'a-n' }],
  ['śama', 'śama', 'podst. jm. (muž.)', 'uklidnění mysli (√śam)', { kind: 'noun', pat: 'a-m', rootId: 'sam' }],
  ['dama', 'dama', 'podst. jm. (muž.)', 'ovládnutí smyslů (√dam)', { kind: 'noun', pat: 'a-m' }],
  ['śravaṇa', 'śravaṇa', 'podst. jm. (stř.)', 'naslouchání písmu (√śru)', { kind: 'noun', pat: 'a-n', rootId: 'sru' }],
  ['manana', 'manana', 'podst. jm. (stř.)', 'hluboké uvažování (√man)', { kind: 'noun', pat: 'a-n', rootId: 'man' }],
  ['nididhyāsana', 'nididhyāsana', 'podst. jm. (stř.)', 'vytrvalé rozjímání v Já (ni+√dhyai)', { kind: 'noun', pat: 'a-n', rootId: 'dhyai' }],
  ['dhyāna', 'dhyāna', 'podst. jm. (stř.)', 'meditace, rozjímání (√dhyai)', { kind: 'noun', pat: 'a-n', rootId: 'dhyai' }],
  ['yoga', 'yoga', 'podst. jm. (muž.)', 'jóga, sjednocení, kázeň (√yuj)', { kind: 'noun', pat: 'a-m', rootId: 'yuj' }],
  ['bhakti', 'bhakti', 'podst. jm. (žen.)', 'oddanost, láska k Nejvyššímu', { kind: 'noun', pat: 'i-f' }],
  ['samādhi', 'samādhi', 'podst. jm. (muž.)', 'hluboké pohroužení, sjednocení', { kind: 'noun', pat: 'i-m' }],
  ['śakti', 'śakti', 'podst. jm. (žen.)', 'síla, moc, schopnost (√śak)', { kind: 'noun', pat: 'i-f', rootId: 'sak' }],
  ['vidhi', 'vidhi', 'podst. jm. (muž.)', 'předpis, způsob, řád', { kind: 'noun', pat: 'i-m' }],
  ['pakṣa', 'pakṣa', 'podst. jm. (muž.)', 'stanovisko, strana sporu', { kind: 'noun', pat: 'a-m' }],
  ['siddhānta', 'siddhānta', 'podst. jm. (muž.)', 'konečný prokázaný závěr', { kind: 'noun', pat: 'a-m' }],
  ['puruṣa', 'puruṣa', 'podst. jm. (muž.)', 'Duch, Vědomí, bytost', { kind: 'noun', pat: 'a-m' }],
  ['prakṛti', 'prakṛti', 'podst. jm. (žen.)', 'prapříroda (tři guṇy)', { kind: 'noun', pat: 'i-f' }],
  ['hṛdaya', 'hṛdaya', 'podst. jm. (stř.)', 'srdce, duchovní střed', { kind: 'noun', pat: 'a-n' }],
  ['aṅga', 'aṅga', 'podst. jm. (stř.)', 'úd, složka, stupeň (aṣṭāṅga)', { kind: 'noun', pat: 'a-n' }],
  ['mṛtyu', 'mṛtyu', 'podst. jm. (muž.)', 'smrt (√mṛ)', { kind: 'noun', pat: 'u-m', rootId: 'mr' }],
  ['dṛṣṭi', 'dṛṣṭi', 'podst. jm. (žen.)', 'pohled, vidění (√dṛś)', { kind: 'noun', pat: 'i-f', rootId: 'drs' }],
  ['darśana', 'darśana', 'podst. jm. (stř.)', 'vidění, vhled, filosofická škola (√dṛś)', { kind: 'noun', pat: 'a-n', rootId: 'drs' }],
  ['gati', 'gati', 'podst. jm. (žen.)', 'cesta, cíl, stav (√gam)', { kind: 'noun', pat: 'i-f', rootId: 'gam' }],
  ['rasa', 'rasa', 'podst. jm. (muž.)', 'šťáva, esence, výživná míza', { kind: 'noun', pat: 'a-m' }],
  ['rudhira', 'rudhira', 'podst. jm. (stř.)', 'krev', { kind: 'noun', pat: 'a-n' }],
  ['śukra', 'śukra', 'podst. jm. (stř.)', 'plodivá esence, jas', { kind: 'noun', pat: 'a-n' }],
  ['purīṣa', 'purīṣa', 'podst. jm. (stř.)', 'odpadní látky těla', { kind: 'noun', pat: 'a-n' }],
  ['saṃdeha', 'saṃdeha', 'podst. jm. (muž.)', 'pochybnost, nejistota', { kind: 'noun', pat: 'a-m' }],
  ['saṃśaya', 'saṃśaya', 'podst. jm. (muž.)', 'pochybnost', { kind: 'noun', pat: 'a-m' }],
  ['kṛtya', 'kṛtya', 'podst. jm. (stř.)', 'úkol, co má být vykonáno (√kṛ)', { kind: 'noun', pat: 'a-n', rootId: 'kr' }],
  ['cakṣus', 'cakṣus', 'podst. jm. (stř.)', 'oko, zrak', { kind: 'noun' }],
  ['akṣa', 'akṣi', 'člen složeniny', 'oko, zrak (pratyakṣa, kamalākṣa)', { kind: 'noun', pat: 'a-n' }],
  ['mārga', 'mārga', 'podst. jm. (muž.)', 'cesta, stezka', { kind: 'noun', pat: 'a-m' }],
  ['jana', 'jana', 'podst. jm. (muž.)', 'člověk, bytost, lidé', { kind: 'noun', pat: 'a-m' }],
  ['nātha', 'nātha', 'podst. jm. (muž.)', 'pán, ochránce', { kind: 'noun', pat: 'a-m' }],
  ['svapna', 'svapna', 'podst. jm. (muž.)', 'sen, snový stav', { kind: 'noun', pat: 'a-m' }],
  ['jāgrat', 'jāgrat', 'příčestí / podst. jm.', 'bdělý stav vědomí', { kind: 'part' }],
  ['suṣupti', 'suṣupti', 'podst. jm. (žen.)', 'hluboký spánek beze snů', { kind: 'noun', pat: 'i-f' }],
  ['avasthā', 'avasthā', 'podst. jm. (žen.)', 'stav vědomí', { kind: 'noun', pat: 'aa-f' }],
  ['bīja', 'bīja', 'podst. jm. (stř.)', 'semeno, zárodek', { kind: 'noun', pat: 'a-n' }],
  ['dīpa', 'dīpa', 'podst. jm. (muž.)', 'lampa, svítilna', { kind: 'noun', pat: 'a-m' }],
  ['bheda', 'bheda', 'podst. jm. (muž.)', 'rozdíl, mnohost', { kind: 'noun', pat: 'a-m' }],
  ['abheda', 'abheda', 'podst. jm. (muž.)', 'jednota, nerozdílnost', { kind: 'noun', pat: 'a-m' }],
  ['aikya', 'aikya', 'podst. jm. (stř.)', 'jednota, totožnost', { kind: 'noun', pat: 'a-n' }],
  ['udaya', 'udaya', 'podst. jm. (muž.)', 'východ, vznik, vyvstání', { kind: 'noun', pat: 'a-m' }],
  ['candra', 'candra', 'podst. jm. (muž.)', 'měsíc', { kind: 'noun', pat: 'a-m' }],
  ['sūrya', 'sūrya', 'podst. jm. (muž.)', 'slunce', { kind: 'noun', pat: 'a-m' }],
  ['bala', 'bala', 'podst. jm. (stř.)', 'síla, moc', { kind: 'noun', pat: 'a-n' }],
  ['sāra', 'sāra', 'podst. jm. (muž.)', 'esence, jádro, podstata (Vedāntasāra)', { kind: 'noun', pat: 'a-m' }],

  // Typické ZADNÍ členy složenin (Upapada, Bahuvrīhi a abstraktní přípony)
  ['ādi', 'ādi', 'zadní člen (bahuvrīhi)', 'a další, počínaje (…a ostatní)', { kind: 'bahuvrihiEnd', pat: 'i-m' }],
  ['ātmaka', 'ātmaka', 'zadní člen (bahuvrīhi)', 'mající povahu / podstatu čeho', { kind: 'bahuvrihiEnd', pat: 'a-m' }],
  ['maya', 'maya', 'přípona (-maya)', 'utvořený z, sestávající z, plný čeho', { kind: 'adj', pat: 'a-m' }],
  ['mātra', 'mātra', 'zadní člen', 'pouhý, jen, jedině (čisté…)', { kind: 'adj', pat: 'a-n' }],
  ['jña', '-jña (√jñā)', 'slovesný člen (upapada)', 'znající, znalec (od √jñā)', { kind: 'upapada', pat: 'a-m', rootId: 'jna' }],
  ['vid', '-vid (√vid)', 'slovesný člen (upapada)', 'znalec, vědoucí (od √vid)', { kind: 'upapada', rootId: 'vid' }],
  ['da', '-da (√dā)', 'slovesný člen (upapada)', 'dávající, přinášející (od √dā)', { kind: 'upapada', pat: 'a-m', rootId: 'da' }],
  ['ga', '-ga (√gam)', 'slovesný člen (upapada)', 'jdoucí, směřující (od √gam)', { kind: 'upapada', pat: 'a-m', rootId: 'gam' }],
  ['stha', '-stha (√sthā)', 'slovesný člen (upapada)', 'stojící v, spočívající v (od √sthā)', { kind: 'upapada', pat: 'a-m', rootId: 'stha' }],
  ['ja', '-ja (√jan)', 'slovesný člen (upapada)', 'zrozený z, pocházející z (od √jan)', { kind: 'upapada', pat: 'a-m', rootId: 'jan' }],
  ['kāra', '-kāra (√kṛ)', 'slovesný člen (upapada)', 'tvůrce, původce, způsobující (od √kṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'kr' }],
  ['kara', '-kara (√kṛ)', 'slovesný člen (upapada)', 'činící, působící (od √kṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'kr' }],
  ['hara', '-hara (√hṛ)', 'slovesný člen (upapada)', 'odnímající, ničící (od √hṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'hr' }],
  ['dhara', '-dhara (√dhṛ)', 'slovesný člen (upapada)', 'nesoucí, udržující (od √dhṛ)', { kind: 'upapada', pat: 'a-m', rootId: 'dhr' }],
  ['darśin', '-darśin (√dṛś)', 'slovesný člen (upapada)', 'vidoucí, nazírající (od √dṛś)', { kind: 'upapada', pat: 'in-m', rootId: 'drs' }],
  ['vādin', '-vādin (√vad)', 'slovesný člen (upapada)', 'hlásající, zastánce nauky (od √vad)', { kind: 'upapada', pat: 'in-m', rootId: 'vad' }],
  ['gāmin', '-gāmin (√gam)', 'slovesný člen (upapada)', 'kráčející, vedoucí k (od √gam)', { kind: 'upapada', pat: 'in-m', rootId: 'gam' }],
  ['tva', '-tva', 'abstraktní přípona (stř.)', 'stav / povaha „býti čím“ (-ost, -ství)', { kind: 'suffix', pat: 'a-n' }],
  ['tā', '-tā', 'abstraktní přípona (žen.)', 'stav / povaha „býti čím“ (-ost, -ství)', { kind: 'suffix', pat: 'aa-f' }],
];

// Dvojice pro automatické rozpoznání Dvandva (slučovací složeniny A + B)
const DVANDVA_PAIRS = new Set([
  'sukha+duhkha', 'sita+usna', 'raga+dvesa', 'kama+krodha', 'nama+rupa',
  'dharma+adharma', 'satya+asatya', 'vidya+avidya', 'jnana+vijnana', 'sama+dama',
  'desa+kala', 'karya+karana', 'janma+mrtyu', 'sruti+smrti', 'sat+cit', 'cit+ananda',
  'sattva+rajas', 'rajas+tamas', 'sravana+manana', 'manana+nididhyasana',
  'rasa+rudhira', 'rudhira+sukra', 'sukra+purisa', 'bhuta+bhavya',
]);

// Koncovky posledního členu složeniny (určují pád celé samásy!)
const LAST_MEMBER_INFLECTIONS = [
  // Specifické abstraktní koncovky -tā / -tva (např. pratyagātmatayā, nityatvāt) — musí být před kratším -aya/-at!
  { suf: 'tvena', stemAdd: 'tva', caseLabel: '3. pád j. č. stř. (-tvena · „svou povahou“)' },
  { suf: 'taya', stemAdd: 'ta', caseLabel: '3. pád j. č. žen. (-tayā · „jakožto / svou povahou“)' },
  { suf: 'tvat', stemAdd: 'tva', caseLabel: '5. pád j. č. stř. (-tvāt · „protože má povahu…“)' },
  { suf: 'tvam', stemAdd: 'tva', caseLabel: '1./2. pád j. č. stř. (-tvam · abstraktní stav)' },
  { suf: 'tve', stemAdd: 'tva', caseLabel: '7. pád j. č. stř. (-tve · „při / v povaze…“)' },
  // Dlouhé jednoznačné koncovky
  { suf: 'abhyam', stemAdd: 'a', caseLabel: '3./4./5. pád duálu (-ābhyām)' },
  { suf: 'ebhyah', stemAdd: 'a', caseLabel: '4./5. pád mn. č. (-ebhyaḥ · dativ / ablativ)' },
  { suf: 'ibhyah', stemAdd: 'i', caseLabel: '4./5. pád mn. č. (-ibhyaḥ · dativ / ablativ)' },
  { suf: 'ubhyah', stemAdd: 'u', caseLabel: '4./5. pád mn. č. (-ubhyaḥ · dativ / ablativ)' },
  { suf: 'anam', stemAdd: 'a', caseLabel: '6. pád mn. č. (-ānām / -āṇām · genitiv)' },
  { suf: 'inam', stemAdd: 'i', caseLabel: '6. pád mn. č. (-īnām · genitiv)' },
  { suf: 'unam', stemAdd: 'u', caseLabel: '6. pád mn. č. (-ūnām · genitiv)' },
  { suf: 'asya', stemAdd: 'a', caseLabel: '6. pád j. č. (-asya · genitiv)' },
  { suf: 'ayah', stemAdd: 'a', caseLabel: '5./6. pád j. č. žen. (-āyāḥ · ablativ / genitiv)' },
  { suf: 'ayam', stemAdd: 'a', caseLabel: '7. pád j. č. žen. (-āyām · lokativ)' },
  { suf: 'ayoh', stemAdd: 'a', caseLabel: '6./7. pád duálu (-ayoḥ · genitiv / lokativ)' },
  { suf: 'abhih', stemAdd: 'a', caseLabel: '3. pád mn. č. žen. (-ābhiḥ · instrumentál)' },
  { suf: 'esu', stemAdd: 'a', caseLabel: '7. pád mn. č. (-eṣu · lokativ)' },
  { suf: 'isu', stemAdd: 'i', caseLabel: '7. pád mn. č. (-iṣu · lokativ)' },
  { suf: 'usu', stemAdd: 'u', caseLabel: '7. pád mn. č. (-uṣu · lokativ)' },
  { suf: 'asu', stemAdd: 'a', caseLabel: '7. pád mn. č. žen. (-āsu · lokativ)' },
  { suf: 'ani', stemAdd: 'a', caseLabel: '1./2. pád mn. č. stř. (-āni / -āṇi)' },
  { suf: 'ena', stemAdd: 'a', caseLabel: '3. pád j. č. (-ena / -eṇa · instrumentál)' },
  { suf: 'ina', stemAdd: 'i', caseLabel: '3. pád j. č. (-inā / -iṇā · instrumentál)' },
  { suf: 'una', stemAdd: 'u', caseLabel: '3. pád j. č. (-unā / -uṇā · instrumentál)' },
  { suf: 'aya', stemAdd: 'a', caseLabel: '4. pád j. č. (-āya · dativ) / 3. pád j. č. žen. (-ayā)' },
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

// Pravidlo ṇatva pro popis instrumentálu (-eṇa) a genitivu (-āṇām)
function needsNatva(base) {
  const m = String(base || '').match(/.*[rṛṝṣ]([^rṛṝṣ]*)$/);
  if (!m) return false;
  return !/[cjñśṭḍṇtdnls]/.test(m[1]);
}

// ----------------------------------------------------------------------------
// 2. Třída SamasaAnalyzer (DP Viterbi rozklad + klasifikace druhu samásy)
// ----------------------------------------------------------------------------
export class SamasaAnalyzer {
  constructor() {
    // asciiKey -> lexeme entry
    this.lexMap = new Map();
    for (const [comp, lemma, pos, meaning, opts = {}] of SAMASA_LEXICON) {
      const k = toAsciiKey(comp);
      if (!k) continue;
      if (!this.lexMap.has(k)) {
        this.lexMap.set(k, {
          key: k,
          comp,
          lemma,
          pos,
          meaning,
          kind: opts.kind || 'noun',
          pat: opts.pat || null,
          rootId: opts.rootId || null,
        });
      }
    }
  }

  // Odloupni vnější koncové sandhi celé složeniny
  _externalSandhiVariants(ascii) {
    const out = [{ word: ascii, note: null, penalty: 0 }];
    const seen = new Set([ascii]);
    const push = (w, n, p) => {
      if (!w || w.length < 4 || seen.has(w)) return;
      seen.add(w);
      out.push({ word: w, note: n, penalty: p });
    };
    if (/(u|i|a)r$/.test(ascii)) {
      const v = ascii[ascii.length - 2];
      push(ascii.slice(0, -1) + 'h', `visarga-sandhi (-${v}ḥ → -${v}r)`, 1);
    }
    if (ascii.endsWith('o')) {
      push(ascii.slice(0, -1) + 'ah', 'visarga-sandhi (-aḥ → -o)', 1);
    }
    if (ascii.endsWith('s')) {
      push(ascii.slice(0, -1) + 'h', 'visarga-sandhi (-ḥ → -s/-ś/-ṣ)', 2);
    }
    if (ascii.endsWith('d')) {
      push(ascii.slice(0, -1) + 't', 'koncové znělé sandhi (-t → -d)', 1);
    }
    return out;
  }

  // Získej kandidáty na základní kmen celé složeniny (odříznutím pádové koncovky POSLEDNÍHO členu)
  _inflectionVariants(word) {
    const out = [{ stem: word, caseLabel: 'základní tvar (prātipadika)', inflectedSurface: null, suf: '', penalty: 0 }];
    const seen = new Set([word]);
    for (const rule of LAST_MEMBER_INFLECTIONS) {
      if (word.endsWith(rule.suf) && word.length >= rule.suf.length + 4) {
        const cand = word.slice(0, -rule.suf.length) + rule.stemAdd;
        if (!seen.has(cand)) {
          seen.add(cand);
          out.push({
            stem: cand,
            caseLabel: rule.caseLabel,
            inflectedSurface: word,
            suf: rule.suf,
            penalty: 0,
          });
        }
      }
    }
    return out;
  }

  // Sandhi-vědomý Viterbi DP rozkladač na 2..6 členů
  _splitDP(stemWord) {
    const n = stemWord.length;
    // dp[i] = nejlepší cesta pokrývající stemWord[0..i)
    // Každý uzel: { score, parts: Array<{ lex, surface, sandhiNote? }> }
    const dp = new Array(n + 1).fill(null);
    dp[0] = { score: 0, parts: [] };

    const update = (nextPos, cand) => {
      const cur = dp[nextPos];
      if (!cur || cand.score > cur.score) {
        dp[nextPos] = cand;
      }
    };

    for (let i = 0; i < n; i++) {
      if (!dp[i]) continue;
      const base = dp[i];
      if (base.parts.length >= 6) continue;

      for (let j = i + 2; j <= Math.min(n, i + 16); j++) {
        const slice = stemWord.slice(i, j);
        const isLast = j === n;

        // 1. Přímá shoda segmentu v lexikonu
        const lex = this.lexMap.get(slice);
        if (lex) {
          // Ochrana: 2písmenné upapady (da, ga, ja) a přípony (tā) dávej jen na konec, předpony (sa, su, an) jen na začátek
          const okPos =
            (lex.kind === 'upapada' && !isLast && slice.length <= 2 ? false : true) &&
            (lex.kind === 'suffix' && !isLast ? false : true) &&
            (lex.kind === 'neg' && i > 0 && slice === 'an' ? false : true) &&
            (lex.key === 'sa' && i > 0 ? false : true);
          if (okPos) {
            const lenBonus = slice.length * 10 + (slice.length >= 4 ? 14 : 0) - (lex.kind === 'upapada' ? 4 : 0);
            update(j, {
              score: base.score + lenBonus - 6, // -6 per boundary prefers fewer, longer real words
              parts: [...base.parts, { lex, surface: slice, sandhiNote: null }],
            });
          }
        }

        // 2. Vnitřní samohláskové SANDHI na hranici j (jen pokud nejsme na konci slova!)
        if (!isLast && j < n - 1) {
          const ch = stemWord[j - 1];

          // A) Savarṇa-dīrgha: ...a + a... → ...a... (v ASCII má 'ā' délku 1 znak 'a'!)
          //    Např. paramartha = parama + artha, dehantara = deha + antara, vedanta = veda + anta, anantaryartha = anantarya + artha
          if (ch === 'a' || ch === 'i' || ch === 'u') {
            const leftLex = this.lexMap.get(slice);
            if (leftLex && leftLex.kind !== 'upapada' && leftLex.kind !== 'suffix') {
              // Zkus, jestli zbytek od j-1 (s překryvem samohlásky ch) začíná platným členem!
              const lenBonus = slice.length * 10 + (slice.length >= 4 ? 14 : 0) - 9;
              // Překryv: další člen začne na j-1 (tj. na téže samohlásce a/i/u)!
              // Pozor: v DP musíme uložit stav na j-1 jen přes speciální větev, abychom nezacyklili — vyřešíme přímým spárováním následujícího slova!
              for (let k = j + 1; k <= Math.min(n, j + 14); k++) {
                const rightSlice = ch + stemWord.slice(j, k);
                const rightLex = this.lexMap.get(rightSlice);
                if (!rightLex) continue;
                const rOk = (rightLex.kind !== 'suffix' || k === n) && (rightLex.kind !== 'upapada' || k === n || rightSlice.length > 2);
                if (!rOk) continue;
                // DŮLEŽITÉ: započítej jen skutečně nově pokryté znaky (k - j), nikoli zdvojenou samohlásku ch!
                // Zabrání falešnému brahma + avidyā místo čistého brahma + vidyā!
                const rBonus = (k - j) * 10 + (rightSlice.length >= 4 ? 12 : 0) - 6;
                const note =
                  ch === 'a'
                    ? `savarṇa-dīrgha (${leftLex.comp} + ${rightLex.comp} → a/ā + a/ā = ā)`
                    : ch === 'i'
                      ? `savarṇa-dīrgha (${leftLex.comp} + ${rightLex.comp} → i/ī + i/ī = ī)`
                      : `savarṇa-dīrgha (${leftLex.comp} + ${rightLex.comp} → u/ū + u/ū = ū)`;
                update(k, {
                  score: base.score + lenBonus + rBonus - 10,
                  parts: [
                    ...base.parts,
                    { lex: leftLex, surface: slice, sandhiNote: null },
                    { lex: rightLex, surface: rightSlice, sandhiNote: note },
                  ],
                });
              }
            }
          }

          // B) Guṇa-sandhi: ...a + i/ī → ...e..., ...a + u/ū → ...o...
          //    Např. paramesvara = parama + isvara, sitosna = sita + usna, atmopadesa = atma + upadesa, prapancopasama = prapanca + upasama
          if (ch === 'e' || ch === 'o') {
            const leftCand = slice.slice(0, -1) + 'a';
            const leftLex = this.lexMap.get(leftCand);
            if (leftLex && leftLex.kind !== 'upapada' && leftLex.kind !== 'suffix') {
              const rightStart = ch === 'e' ? 'i' : 'u';
              const lenBonus = leftCand.length * 10 + (leftCand.length >= 4 ? 14 : 0) - 9;
              for (let k = j + 1; k <= Math.min(n, j + 14); k++) {
                const rightSlice = rightStart + stemWord.slice(j, k);
                const rightLex = this.lexMap.get(rightSlice);
                if (!rightLex) continue;
                const rOk = (rightLex.kind !== 'suffix' || k === n) && (rightLex.kind !== 'upapada' || k === n || rightSlice.length > 2);
                if (!rOk) continue;
                const rBonus = rightSlice.length * 10 + (rightSlice.length >= 4 ? 14 : 0);
                const note =
                  ch === 'e'
                    ? `guṇa-sandhi (${leftLex.comp} + ${rightLex.comp} → a + i/ī = e)`
                    : `guṇa-sandhi (${leftLex.comp} + ${rightLex.comp} → a + u/ū = o)`;
                update(k, {
                  score: base.score + lenBonus + rBonus - 7,
                  parts: [
                    ...base.parts,
                    { lex: leftLex, surface: leftCand, sandhiNote: null },
                    { lex: rightLex, surface: rightSlice, sandhiNote: note },
                  ],
                });
              }
            }
          }

          // C) Guṇa-sandhi a + ṛ → ar (maharṣi = mahā + ṛṣi, brahmarṣi = brahma + ṛṣi)
          if (slice.endsWith('ar') && j < n) {
            const leftCand = slice.slice(0, -2) + 'a';
            const leftLex = this.lexMap.get(leftCand);
            if (leftLex) {
              for (let k = j + 1; k <= Math.min(n, j + 10); k++) {
                const rightSlice = 'r' + stemWord.slice(j, k);
                const rightLex = this.lexMap.get(rightSlice);
                if (!rightLex) continue;
                const note = `guṇa-sandhi (${leftLex.comp} + ${rightLex.comp} → a/ā + ṛ = ar)`;
                update(k, {
                  score: base.score + leftCand.length * 10 + rightSlice.length * 10 + 16,
                  parts: [
                    ...base.parts,
                    { lex: leftLex, surface: leftCand, sandhiNote: null },
                    { lex: rightLex, surface: rightSlice, sandhiNote: note },
                  ],
                });
              }
            }
          }

          // D) Yaṇ-sandhi: ...i + V → ...yV (buddhyādi = buddhi + ādi, śrutyartha = śruti + artha)
          if (ch === 'y' && /^[aeiou]/.test(stemWord[j])) {
            const leftCand = slice.slice(0, -1) + 'i';
            const leftLex = this.lexMap.get(leftCand);
            if (leftLex) {
              update(j, {
                score: base.score + leftCand.length * 10 + 6,
                parts: [...base.parts, { lex: leftLex, surface: leftCand, sandhiNote: `yaṇ-sandhi (${leftLex.comp} → -y před samohláskou)` }],
              });
            }
          }
          // Yaṇ-sandhi: ...u + V → ...vV (gurvājñā)
          if (ch === 'v' && /^[aeiou]/.test(stemWord[j])) {
            const leftCand = slice.slice(0, -1) + 'u';
            const leftLex = this.lexMap.get(leftCand);
            if (leftLex) {
              update(j, {
                score: base.score + leftCand.length * 10 + 6,
                parts: [...base.parts, { lex: leftLex, surface: leftCand, sandhiNote: `yaṇ-sandhi (${leftLex.comp} → -v před samohláskou)` }],
              });
            }
          }

          // E) Vṛddhi-sandhi: ...a + ai/e → ...ai (brahmaikya = brahma + aikya)
          if (slice.endsWith('ai') && j < n) {
            const leftCand = slice.slice(0, -2) + 'a';
            const leftLex = this.lexMap.get(leftCand);
            if (leftLex) {
              for (let k = j + 1; k <= Math.min(n, j + 10); k++) {
                const rightSlice = 'ai' + stemWord.slice(j, k);
                const rightLex = this.lexMap.get(rightSlice);
                if (!rightLex) continue;
                const note = `vṛddhi-sandhi (${leftLex.comp} + ${rightLex.comp} → a + ai = ai)`;
                update(k, {
                  score: base.score + leftCand.length * 10 + rightSlice.length * 10 + 14,
                  parts: [
                    ...base.parts,
                    { lex: leftLex, surface: leftCand, sandhiNote: null },
                    { lex: rightLex, surface: rightSlice, sandhiNote: note },
                  ],
                });
              }
            }
          }
        }
      }
    }

    const best = dp[n];
    if (!best || best.parts.length < 2) return null;
    return best;
  }

  // Klasifikace druhu samásy podle Pāṇiniho + případného vědeckého určení z etymology-index.json
  _classifySamasa(parts, dictEtym) {
    // 1. Pokud etymologický index knihovny již druh samásy výslovně uvádí, převezmi ho!
    if (dictEtym) {
      const e = String(dictEtym);
      if (/upapada[-\s]*tatpuru/i.test(e)) {
        return {
          type: 'Upapada-tatpuruṣa',
          desc: 'slovesně-jmenná složenina (2. člen vyjadřuje děj odvozený ze slovesného kořene)',
        };
      }
      if (/bahuvr[iīí]hi/i.test(e)) {
        return {
          type: 'Bahuvrīhi',
          desc: 'přivlastňovací složenina („ten, kdo má / je obdařen…“) — celek funguje jako přídavné jméno',
        };
      }
      if (/avyay[iīí]bh[aāá]va/i.test(e)) {
        return {
          type: 'Avyayībhāva',
          desc: 'příslovečná složenina — 1. člen je příslovce či předložka a určuje celý výraz',
        };
      }
      if (/dvigu/i.test(e)) {
        return {
          type: 'Dvigu',
          desc: 'číslovková složenina — 1. člen je číslovka udávající ucelený soubor',
        };
      }
      if (/dvandva/i.test(e)) {
        return {
          type: 'Dvandva',
          desc: 'slučovací složenina („A a B“) — všechny členy jsou si rovnocenné',
        };
      }
      if (/karmadh[aāá]raya/i.test(e)) {
        return {
          type: 'Karmadhāraya',
          desc: 'přívlastková složenina („jaký + co“) — oba členy popisují tentýž předmět',
        };
      }
      if (/nañ[-\s]*tatpuru/i.test(e)) {
        return {
          type: 'Nañ-tatpuruṣa',
          desc: 'záporná určovací složenina (zápor a-/an- + pojem)',
        };
      }
      if (/tatpuru[sṣš]a/i.test(e)) {
        return {
          type: 'Tatpuruṣa',
          desc: 'určovací složenina — 1. člen blíže určuje 2. člen (nejčastěji v 6. pádu „čeho / koho“)',
        };
      }
    }

    // 2. Strukturální klasifikace podle Pāṇiniho pravidel
    const first = parts[0].lex;
    const last = parts[parts.length - 1].lex;
    const effectiveLast = last.kind === 'suffix' && parts.length >= 3 ? parts[parts.length - 2].lex : last;

    if (first.kind === 'num') {
      return {
        type: 'Dvigu',
        desc: 'číslovková složenina — 1. člen je číslovka udávající ucelený soubor',
      };
    }
    if (first.kind === 'avy' && ['yatha', 'yavat', 'prati'].includes(first.key)) {
      return {
        type: 'Avyayībhāva',
        desc: 'příslovečná složenina — 1. člen je příslovce či předložka a určuje celý výraz',
      };
    }
    if (effectiveLast.kind === 'upapada') {
      return {
        type: 'Upapada-tatpuruṣa',
        desc: 'slovesně-jmenná složenina — závěrečný člen je odvozen přímo ze slovesného kořene',
      };
    }
    if (
      effectiveLast.kind === 'bahuvrihiEnd' ||
      first.key === 'nir' ||
      first.key === 'nih' ||
      first.key === 'nis' ||
      first.key === 'sa' ||
      (first.kind === 'part' && effectiveLast.kind === 'noun' && ['prajna', 'buddhi', 'manas', 'citta', 'indriya', 'sanga', 'samsaya', 'samdeha', 'krtya', 'caksus', 'aksa'].includes(effectiveLast.key))
    ) {
      return {
        type: 'Bahuvrīhi',
        desc: 'přivlastňovací složenina („ten, kdo má / je bez…“) — celek ukazuje na nositele vlastnosti',
      };
    }
    if (first.kind === 'neg') {
      return {
        type: 'Nañ-tatpuruṣa',
        desc: 'záporná složenina — záporná předpona obrací nebo přesahuje význam pojmu',
      };
    }

    // Zkontroluj Dvandva dvojice (porovnávej přes základní lemma i klíč, aby chytlo i sac+cid+ānanda → sat+cit+ānanda!)
    let dvandvaHits = 0;
    for (let i = 0; i < parts.length - 1; i++) {
      const k1 = parts[i].lex.key;
      const k2 = parts[i + 1].lex.key;
      const l1 = toAsciiKey(parts[i].lex.lemma);
      const l2 = toAsciiKey(parts[i + 1].lex.lemma);
      if (DVANDVA_PAIRS.has(`${k1}+${k2}`) || DVANDVA_PAIRS.has(`${l1}+${l2}`)) dvandvaHits++;
    }
    if (dvandvaHits > 0 && (parts.length === 2 || dvandvaHits >= Math.floor(parts.length / 2))) {
      return {
        type: 'Dvandva',
        desc: 'slučovací složenina („A a B“) — všechny členy jsou si rovnocenné',
      };
    }

    if (first.kind === 'adj' || first.kind === 'pron') {
      if (parts.length >= 3 && effectiveLast.kind === 'noun') {
        return {
          type: 'Karmadhāraya + Tatpuruṣa',
          desc: 'vícestupňová složenina — přívlastkový základ (Karmadhāraya) určující další pojem (Tatpuruṣa)',
        };
      }
      return {
        type: 'Karmadhāraya',
        desc: 'přívlastková složenina („jaký + co“) — oba členy popisují tutéž skutečnost',
      };
    }

    return {
      type: 'Tatpuruṣa',
      desc: 'určovací složenina — předchozí člen blíže určuje následující hlavní pojem (často v 6. pádu „čeho“)',
    };
  }

  // Hlavní vstupní bod: analyzeCompound(ascii, cleanedIast, dictEntry?)
  analyze(ascii, cleanedIast, dictEntry = null) {
    if (!ascii || ascii.length < 6) return null;

    // Pokud je slovo zapsáno se spojovníky (např. sādhana-catuṣṭaya, dharma-kṣetre), zachovej vodítko!
    const hyphenClean = ascii;
    const extCands = this._externalSandhiVariants(hyphenClean);

    let bestSolution = null;

    for (const ext of extCands) {
      const inflCands = this._inflectionVariants(ext.word);
      for (const infl of inflCands) {
        const dpRes = this._splitDP(infl.stem);
        if (!dpRes) continue;
        // Přičti penalizaci za vnější sandhi a upřednostni rozklad s dobrým pokrytím
        const totalScore = dpRes.score - ext.penalty * 8 - (infl.suf ? 0 : 2);
        if (!bestSolution || totalScore > bestSolution.score) {
          bestSolution = {
            score: totalScore,
            dp: dpRes,
            ext,
            infl,
          };
        }
      }
    }

    if (!bestSolution) return null;

    const { dp, ext, infl } = bestSolution;
    const parts = dp.parts;

    // Zabraň falešnému rozkladu u jednoslovných tvarů, které se jen rozpadnou na 2 krátké kousky bez reálného významu
    if (parts.length < 2) return null;
    // Pokud jde o prosté "a-" + 1 slovo nebo 2 velmi krátké slabiky (např. celkem <= 5 znaků), nech běžný analyzátor
    if (parts.length === 2 && parts[0].lex.key.length <= 2 && parts[1].lex.key.length <= 3) return null;

    const samasaInfo = this._classifySamasa(parts, dictEntry?.etym || '');

    // Sestav vnitřní + vnější sandhi poznámky
    const sandhiNotes = [];
    for (const p of parts) {
      if (p.sandhiNote) sandhiNotes.push(p.sandhiNote);
    }
    if (ext.note) sandhiNotes.push(ext.note);

    // Zkontroluj ṇatva na koncovce posledního členu (-ena → -eṇa, -anam → -āṇām)
    const lastPart = parts[parts.length - 1];
    const hasNatva =
      (infl.suf === 'ena' || infl.suf === 'anam' || infl.suf === 'ani' || infl.suf === 'ina' || infl.suf === 'una') &&
      needsNatva(lastPart.lex.lemma.replace(/[aāiīuū]$/, ''));
    if (hasNatva) {
      sandhiNotes.push('pravidlo ṇatva (n → ṇ po r / ṛ / ṣ)');
    }

    // Vytvoř detailní rozbor každého jednotlivého členu s přímými odkazy do Kořenů / Časovače / Skloňovače!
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
        const isCust = !['aham', 'tvam', 'tad-n'].includes(lex.pat);
        const targetForm = isFinal && infl.suf ? toAsciiKey(lex.lemma.replace(/[aāiīuū]$/, '') + infl.suf) : '';
        const params = new URLSearchParams();
        params.set('pattern', lex.pat);
        if (isCust) params.set('word', lex.lemma);
        if (targetForm) params.set('form', targetForm);
        links.push({
          label: isFinal && infl.suf ? 'Skloňovač (vč. pádu)' : 'Skloňovač',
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
        finalCase: isFinal && infl.suf ? infl.caseLabel : null,
        links,
      };
    });

    return {
      kind: 'samasa',
      score: 124, // Priorita před generickým rozborem celku jako jednoho neznámého jména
      rawInput: cleanedIast,
      fullDeva: iastToDeva(cleanedIast),
      samasaType: samasaInfo.type,
      samasaDesc: samasaInfo.desc,
      wholeCase: infl.caseLabel,
      wholeMeaning: dictEntry?.meaning || '',
      sandhiNotes,
      members,
      gramatikaUrl: '/sanskrt/#samasa',
      sandhiUrl: '/sanskrt/#sandhi',
    };
  }
}
