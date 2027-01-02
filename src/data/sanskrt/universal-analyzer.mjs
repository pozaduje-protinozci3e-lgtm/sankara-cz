// ============================================================================
// Univerzální gramatický analyzátor sanskrtu pro celý web sankara.cz
// (Fulltextové vyhledávání + Kapesní překlad & etymologie)
//
// Rozpozná libovolný sanskrtský tvar zadaný s diakritikou, bez diakritiky
// i v dévanágarí:
//   1. SLOVESA (všech 1 017 √dhātu × ~153 000 vyčasovaných tvarů + příčestí,
//      gerundia, infinitivy, gerundiva, kauzativa, desiderativa, perfekta,
//      aoristy, až 3 předpony a sandhi) -> postupný rozklad až ke kořeni √dhātu
//      + přímé odkazy do Kořenů a Časovače (se zvýrazněním tvaru)
//   2. PODSTATNÁ A PŘÍDAVNÁ JMÉNA (Subanta · 16 vzorů + 200+ pilířových pojmů
//      védánty + algoritmický rozbor libovolného skloňovaného tvaru vč. ṇatva
//      a vnějšího sandhi) -> pád, číslo, rod, vzor + odkaz do Skloňovače
//   3. ZÁJMENA (Sarvanāma: aham, tvam, tad, idam, etad, yad, kim, sarva…)
//   4. NEOHEBNÉ ČÁSTICE A PŘÍSLOVCE (Avyaya: eva, iti, api, yathā, tathā, nanu…)
// ============================================================================

import {
  CASE_META,
  DECLENSION_PATTERNS,
  iastToDeva,
} from './grammar-engine.mjs';
import {
  SanskritFormAnalyzer,
  devaToIast,
  toAsciiKey,
} from './form-analyzer.mjs';
import { SamasaAnalyzer } from './samasa-analyzer.mjs';
import { inflectCzechSubanta, lowercaseCzGloss, sktCaseBracketToCz } from './czech-vigraha.mjs';

const NUM_LABELS = ['jednotné číslo (j. č.)', 'dvojné číslo (duál)', 'množné číslo (mn. č.)'];
const NUM_SHORT = ['j. č.', 'duál', 'mn. č.'];

// Běžná česká slova bez diakritiky, aby fulltext v češtině nespouštěl falešné sanskrtské rozbory
const CZECH_STOPWORDS = new Set([
  'jak', 'proc', 'kdy', 'kde', 'kdo', 'co', 'byt', 'mit', 'dat', 'jit', 'rict', 'videt', 'vedet',
  'cesta', 'svet', 'mysl', 'telo', 'duse', 'zivot', 'smrt', 'pravda', 'laska', 'klid', 'mir',
  'sila', 'sen', 'cas', 'slovo', 'kniha', 'kapitola', 'vers', 'komentar', 'preklad', 'poznani',
  'vedomi', 'svoboda', 'utrpeni', 'bolest', 'radost', 'clovek', 'buh', 'pan', 'ucitel', 'zak',
  'skola', 'text', 'vyznam', 'pojem', 'slovnik', 'koren', 'tabulka', 'stranka', 'uvod', 'zaver',
  'proto', 'nebo', 'ale', 'tak', 'jen', 'take', 'pouze', 'jeste', 'uz', 'pak', 'zde', 'tam',
  'stale', 'nikdy', 'vzdy', 'vse', 'nic', 'neco', 'nekdo', 'nikdo', 'jiny', 'muj', 'tvuj', 'nas',
  'vas', 'jeho', 'jeji', 'jejich', 'tento', 'tato', 'toto', 'ktery', 'jaky', 'velky', 'maly',
  'dobry', 'zly', 'novy', 'stary', 'prvni', 'druhy', 'treti', 'cely', 'kazdy', 'zadny', 'mnoho',
  'malo', 'vice', 'mene', 'dobre', 'spatne', 'snadno', 'tezko', 'primo', 'nahore', 'dole',
  'venku', 'uvnitr', 'pred', 'pod', 'nad', 'mezi', 'bez', 'proti', 'podle', 'kolem', 'skrz',
  'pres', 'pri', 'pro', 'od', 'do', 've', 'ze', 'ke', 'se', 'si', 'je', 'jsou', 'byl', 'byla',
  'bylo', 'byli', 'bude', 'budou', 'maji', 'mel', 'muze', 'musi', 'chce', 'chtel', 'vi', 'vedi',
  'rika', 'dela', 'vidi', 'slysi', 'citi', 'mysli', 'veri', 'hleda', 'nasel', 'pise', 'cte',
  'studuje', 'uci', 'chape', 'rozumim', 'dekuji', 'prosim', 'ahoj', 'meditace', 'joga', 'otazka',
  'odpoved', 'duch', 'srdce', 'hlava', 'oko', 'oci', 'ruka', 'noha', 'voda', 'ohen', 'zeme',
  'vzduch', 'prostor', 'nebe', 'slunce', 'mesic', 'noc', 'den', 'rok', 'lidsky', 'bozsky',
  'vecny', 'nekonecny', 'cisty', 'tichy', 'jasny', 'temny', 'klam', 'iluze', 'sen', 'spanek',
  'bdeni', 'smysl', 'smysly', 'touha', 'hnev', 'strach', 'zal', 'ctnost', 'cin', 'ciny', 'osud',
  'vule', 'rozum', 'intelekt', 'ego', 'osobnost', 'podstata', 'skutecnost', 'realita', 'jednota',
  'dvojnost', 'nedvojnost', 'osvobozeni', 'spasa', 'mistr', 'mudrc', 'svetec', 'bhasya', 'pismo',
]);

// ----------------------------------------------------------------------------
// 1. Pravidlo ṇatva (Pāṇini 8.4.1–2) pro skloňování kmenů
// ----------------------------------------------------------------------------
function needsNatva(base) {
  const m = String(base || '').match(/.*[rṛṝṣ]([^rṛṝṣ]*)$/);
  if (!m) return false;
  return !/[cjñśṭḍṇtdnls]/.test(m[1]);
}

function extractStemBase(word, stemEnd) {
  const clean = String(word || '').trim().toLowerCase();
  if (!clean) return '';
  if (stemEnd && clean.endsWith(stemEnd) && clean.length > stemEnd.length) {
    return clean.slice(0, -stemEnd.length);
  }
  return clean;
}

// ----------------------------------------------------------------------------
// 2. Kurátorovaná zásobárna klíčových jmen advaita-védánty (~180 pilířových kmenů)
//    [stem, patternId, genderLabel, meaningCz]
// ----------------------------------------------------------------------------
const CURATED_NOUNS = [
  // Nepravidelné kmeny na -an (atman / brahman)
  ['ātman', 'atman', 'mužský (-an)', 'Já, nejvyšší Vědomí, pravá podstata bytosti'],
  ['paramātman', 'atman', 'mužský (-an)', 'Nejvyšší Já, absolutní Vědomí'],
  ['jīvātman', 'atman', 'mužský (-an)', 'individuální já, vtělená bytost'],
  ['pratyagātman', 'atman', 'mužský (-an)', 'vnitřní Já, bezprostřední svědek'],
  ['brahman', 'brahman', 'střední (-an)', 'Brahman, nekonečné nedvojné Absolutno'],
  ['karman', 'brahman', 'střední (-an)', 'čin, jednání, zákon příčiny a následku'],
  ['nāman', 'brahman', 'střední (-an)', 'jméno, pojmenování (nāma-rūpa)'],
  ['janman', 'brahman', 'střední (-an)', 'zrození, původ, existence'],
  ['vyoman', 'brahman', 'střední (-an)', 'nebe, prostor, éter'],
  ['dharman', 'brahman', 'střední (-an)', 'řád, vlastnost, přirozenost'],

  // Střední kmeny na -as (manas)
  ['manas', 'as-n', 'střední (-as)', 'mysl (rozvažující, pochybující složka vnitřního nástroje)'],
  ['cetas', 'as-n', 'střední (-as)', 'mysl, vědomí, nitro'],
  ['tapas', 'as-n', 'střední (-as)', 'askeze, duchovní žár, soustředěné úsilí'],
  ['tejas', 'as-n', 'střední (-as)', 'zář, jas, oheň, duchovní síla'],
  ['tamas', 'as-n', 'střední (-as)', 'temnota, netečnost (třetí z guṇ)'],
  ['rajas', 'as-n', 'střední (-as)', 'vášeň, aktivita, neklid (druhá z guṇ)'],
  ['ojas', 'as-n', 'střední (-as)', 'životní síla, jas, energie'],
  ['śiras', 'as-n', 'střední (-as)', 'hlava, vrchol'],
  ['yaśas', 'as-n', 'střední (-as)', 'sláva, věhlas'],
  ['vayas', 'as-n', 'střední (-as)', 'věk, mládí, životní síla'],
  ['nabhas', 'as-n', 'střední (-as)', 'nebe, prostor, obloha'],
  ['payas', 'as-n', 'střední (-as)', 'voda, mléko'],
  ['saras', 'as-n', 'střední (-as)', 'jezero, tůň'],
  ['chandas', 'as-n', 'střední (-as)', 'védský hymnus, posvátné metrum (mn. č. chandāṃsi)'],
  ['retas', 'as-n', 'střední (-as)', 'semeno, tvůrčí životní esence'],
  ['śreyas', 'as-n', 'střední (-as)', 'nejvyšší dobro, duchovní blaho, spása'],
  ['pāpman', 'brahman', 'muž./stř. (-an)', 'hřích, poskvrna, zlo, nepravost'],
  ['sāman', 'brahman', 'střední (-an)', 'Sámavéda, posvátný zpěv'],
  ['candramas', 'as-n', 'mužský (-as)', 'měsíc, měsíční božstvo'],
  ['antaryāmin', 'in-m', 'mužský (-in)', 'Vnitřní vládce (Brahman řídící vše z nitra — Bṛhadāraṇyaka 3.7)'],
  ['sukhin', 'in-m', 'mužský (-in)', 'šťastný, prožívající štěstí'],
  ['pūrvapakṣin', 'in-m', 'mužský (-in)', 'oponent v disputaci (zastánce námitky pūrvapakṣa)'],
  ['brahmacārin', 'in-m', 'mužský (-in)', 'student Véd žijící v kázni a zdrženlivosti'],
  ['vikārin', 'in-m', 'mužský (-in)', 'proměnlivý, podléhající modifikacím'],

  // Kmeny na -in (yogin / sākṣin / dehin)
  ['yogin', 'in-m', 'mužský (-in)', 'jogín, uskutečňovatel jógy a sjednocení'],
  ['sākṣin', 'in-m', 'mužský (-in)', 'svědek, čisté pozorující Vědomí'],
  ['dehin', 'in-m', 'mužský (-in)', 'vtělený, nositel těla (jīva / Já v těle)'],
  ['śarīrin', 'in-m', 'mužský (-in)', 'vtělená bytost, obyvatel těla'],
  ['jñānin', 'in-m', 'mužský (-in)', 'mudrc, ten, kdo dosáhl poznání Brahman'],
  ['sannyāsin', 'in-m', 'mužský (-in)', 'odříkavec, poutník na cestě úplného zřeknutí'],
  ['tyāgin', 'in-m', 'mužský (-in)', 'ten, kdo se zřekl plodů činů'],
  ['prāṇin', 'in-m', 'mužský (-in)', 'živá bytost, tvor nadaný dechem'],
  ['svāmin', 'in-m', 'mužský (-in)', 'pán, mistr, svrchovaný vládce sebe sama'],
  ['saṃsārin', 'in-m', 'mužský (-in)', 'bytost putující koloběhem znovuzrozování'],
  ['adhikārin', 'in-m', 'mužský (-in)', 'způsobilý žák zralý ke studiu védánty'],
  ['mantrin', 'in-m', 'mužský (-in)', 'rádce, znalec manter'],
  ['balin', 'in-m', 'mužský (-in)', 'silný, mocný'],

  // Kmeny na -vat / -mat (bhagavat)
  ['bhagavat', 'vat-m', 'mužský (-vat)', 'Vznešený, Pán nadaný šesti svrchovanými dokonalostmi'],
  ['ātmanvat', 'vat-m', 'mužský (-vat)', 'sebeovládaný, zakotvený v Já'],
  ['buddhimat', 'vat-m', 'mužský (-mat)', 'moudrý, obdařený rozlišujícím intelektem'],
  ['dhīmat', 'vat-m', 'mužský (-mat)', 'moudrý, prozíravý'],
  ['śrīmat', 'vat-m', 'mužský (-mat)', 'vznešený, požehnaný, zářící'],

  // Kmeny na -ṛ (kartṛ / draṣṭṛ)
  ['kartṛ', 'r-m', 'mužský (-ṛ)', 'konatel, činitel'],
  ['akartṛ', 'r-m', 'mužský (-ṛ)', 'nekonatel (Já prosté konatelství)'],
  ['karmin', 'in-m', 'mužský (-in)', 'stoupenec činů, rituálně jednající člověk'],
  ['bhoktṛ', 'r-m', 'mužský (-ṛ)', 'zakusitel, prožívající'],
  ['draṣṭṛ', 'r-m', 'mužský (-ṛ)', 'vidoucí, pozorovatel'],
  ['pramātṛ', 'r-m', 'mužský (-ṛ)', 'poznávající subjekt'],
  ['śrotṛ', 'r-m', 'mužský (-ṛ)', 'posluchač, slyšící'],
  ['mantṛ', 'r-m', 'mužský (-ṛ)', 'myslící, rozjímající'],
  ['vijñātṛ', 'r-m', 'mužský (-ṛ)', 'poznávající, vědoucí'],
  ['pitṛ', 'r-m', 'mužský (-ṛ)', 'otec, předek'],
  ['bhrātṛ', 'r-m', 'mužský (-ṛ)', 'bratr'],
  ['vaktṛ', 'r-m', 'mužský (-ṛ)', 'mluvčí, vykladač, učitel (√vac)'],

  // Mužské kmeny na -a (deva)
  ['deva', 'a-m', 'mužský (-a)', 'bůh, zářící božstvo, zářivá bytost'],
  ['jīva', 'a-m', 'mužský (-a)', 'individuální duše, živá bytost podmíněná upādhi'],
  ['īśvara', 'a-m', 'mužský (-a)', 'Pán, Stvořitel, Brahman s tvořivou mocí māyi'],
  ['deha', 'a-m', 'mužský (-a)', 'tělo (hrubé, jemné i příčinné)'],
  ['ahaṅkāra', 'a-m', 'mužský (-a)', 'ego, jáství, pocit „já konám“'],
  ['prāṇa', 'a-m', 'mužský (-a)', 'životní dech, vitální energie'],
  ['kośa', 'a-m', 'mužský (-a)', 'pouzdro, obal (pět obalů Já — pañcakośa)'],
  ['guṇa', 'a-m', 'mužský (-a)', 'vlastnost, složka prakṛti (sattva, rajas, tamas)'],
  ['dharma', 'a-m', 'mužský (-a)', 'řád, povinnost, přirozenost, spravedlnost'],
  ['adharma', 'a-m', 'mužský (-a)', 'bezpráví, narušení řádu'],
  ['mokṣa', 'a-m', 'mužský (-a)', 'osvobození z koloběhu znovuzrozování'],
  ['bandha', 'a-m', 'mužský (-a)', 'pouto, svázanost nevědomostí'],
  ['saṃsāra', 'a-m', 'mužský (-a)', 'koloběh zrození a smrti, pomíjivý svět'],
  ['ānanda', 'a-m', 'mužský (-a)', 'blaženost, bezmezná plnost bytí'],
  ['veda', 'a-m', 'mužský (-a)', 'Véda, posvátné vědění, zjevení'],
  ['vedānta', 'a-m', 'mužský (-a)', 'védánta, dovršení Véd (upanišady a jejich filosofie)'],
  ['śiṣya', 'a-m', 'mužský (-a)', 'žák, uchazeč o poznání'],
  ['ācārya', 'a-m', 'mužský (-a)', 'učitel, duchovní mistr tradice'],
  ['artha', 'a-m', 'mužský (-a)', 'význam, smysl, cíl, účel, věc'],
  ['anta', 'a-m', 'mužský (-a)', 'konec, závěr, mez, dovršení'],
  ['loka', 'a-m', 'mužský (-a)', 'svět, rovina existence, lidé'],
  ['kāla', 'a-m', 'mužský (-a)', 'čas'],
  ['deśa', 'a-m', 'mužský (-a)', 'místo, prostor'],
  ['ākāśa', 'a-m', 'mužský (-a)', 'prostor, éter (první z pěti živlů)'],
  ['prakāśa', 'a-m', 'mužský (-a)', 'světlo, jas, sebeosvětlující záře Vědomí'],
  ['svapna', 'a-m', 'mužský (-a)', 'sen, snový stav vědomí'],
  ['adhyāsa', 'a-m', 'mužský (-a)', 'projekce, připsání vlastností jednoho na druhé'],
  ['ābhāsa', 'a-m', 'mužský (-a)', 'odlesk, zdánlivý obraz vědomí'],
  ['vivarta', 'a-m', 'mužský (-a)', 'zdánlivá proměna bez skutečné změny podkladu'],
  ['pariṇāma', 'a-m', 'mužský (-a)', 'skutečná hmotná proměna (např. mléka v tvaroh)'],
  ['vikāra', 'a-m', 'mužský (-a)', 'modifikace, proměna, pouhé jméno a tvar'],
  ['bheda', 'a-m', 'mužský (-a)', 'rozdíl, odlišnost, mnohost'],
  ['abheda', 'a-m', 'mužský (-a)', 'nerozdílnost, jednota'],
  ['yoga', 'a-m', 'mužský (-a)', 'jóga, sjednocení, duchovní kázeň'],
  ['viveka', 'a-m', 'mužský (-a)', 'rozlišování mezi věčným a pomíjivým'],
  ['anubhava', 'a-m', 'mužský (-a)', 'přímá zkušenost, vnitřní prožitek'],
  ['bodha', 'a-m', 'mužský (-a)', 'probuzení, jasné poznání, vědomí'],
  ['puruṣa', 'a-m', 'mužský (-a)', 'Duch, Vědomí, člověk, Nejvyšší bytost'],
  ['nāśa', 'a-m', 'mužský (-a)', 'zánik, zničení'],
  ['dhīra', 'a-m', 'mužský (-a)', 'mudrc, pevný a neotřesitelný člověk'],
  ['paṇḍita', 'a-m', 'mužský (-a)', 'mudrc, učenec vidoucí jednotu Já'],
  ['śabda', 'a-m', 'mužský (-a)', 'slovo, zvuk, svědectví písma'],
  ['prapañca', 'a-m', 'mužský (-a)', 'rozvinutý svět jevů a mnohosti'],
  ['upadeśa', 'a-m', 'mužský (-a)', 'poučení, bezprostřední učení mistra'],
  ['viṣaya', 'a-m', 'mužský (-a)', 'předmět smyslů, objekt vnímání'],
  ['kāma', 'a-m', 'mužský (-a)', 'touha, žádost'],
  ['krodha', 'a-m', 'mužský (-a)', 'hněv'],
  ['lobha', 'a-m', 'mužský (-a)', 'chamtivost'],
  ['moha', 'a-m', 'mužský (-a)', 'zaslepenost, zmatení, klam'],
  ['śoka', 'a-m', 'mužský (-a)', 'žal, zármutek'],
  ['rāga', 'a-m', 'mužský (-a)', 'lpění, přitažlivost, vášeň'],
  ['dveṣa', 'a-m', 'mužský (-a)', 'odpor, nenávist'],
  ['śama', 'a-m', 'mužský (-a)', 'uklidnění mysli'],
  ['dama', 'a-m', 'mužský (-a)', 'ovládnutí smyslů'],
  ['abhyāsa', 'a-m', 'mužský (-a)', 'vytrvalá duchovní praxe'],
  ['saṃskāra', 'a-m', 'mužský (-a)', 'jemný mentální otisk minulých činů'],
  ['saṃśaya', 'a-m', 'mužský (-a)', 'pochybnost'],
  ['vikalpa', 'a-m', 'mužský (-a)', 'myšlenková konstrukce, pojmové dělení'],
  ['pratyaya', 'a-m', 'mužský (-a)', 'představa, myšlenka, pojem'],
  ['pakṣa', 'a-m', 'mužský (-a)', 'stanovisko, strana sporu'],
  ['siddhānta', 'a-m', 'mužský (-a)', 'konečný prokázaný závěr (nauka védánty)'],
  ['pūrvapakṣa', 'a-m', 'mužský (-a)', 'námitka oponenta v disputaci'],
  ['dṛṣṭānta', 'a-m', 'mužský (-a)', 'přirovnání, názorný příklad'],
  ['vāda', 'a-m', 'mužský (-a)', 'nauka, filosofický výklad, rozprava'],
  ['doṣa', 'a-m', 'mužský (-a)', 'chyba, nedostatek, poskvrna'],
  ['kṛṣṇa', 'a-m', 'mužský (-a)', 'Kršna, Pán Bhagavadgíty'],
  ['arjuna', 'a-m', 'mužský (-a)', 'Ardžuna, žák v Bhagavadgítě'],
  ['sañjaya', 'a-m', 'mužský (-a)', 'Sañdžaja, vypravěč Bhagavadgíty (nadaný jasnozřivým zrakem)'],
  ['śiva', 'a-m', 'mužský (-a)', 'Šiva, blahodárný, čisté Vědomí'],
  ['rāma', 'a-m', 'mužský (-a)', 'Ráma, potěšení v Já'],
  ['sūrya', 'a-m', 'mužský (-a)', 'slunce'],
  ['candra', 'a-m', 'mužský (-a)', 'měsíc'],
  ['samudra', 'a-m', 'mužský (-a)', 'oceán'],
  ['vṛkṣa', 'a-m', 'mužský (-a)', 'strom'],
  ['aśvattha', 'a-m', 'mužský (-a)', 'posvátný fíkovník aśvattha, symbol kosmického stromu bytí („nevydrží ani do zítřka“)'] ,
  ['pravāla', 'a-m', 'mužský (-a)', 'výhonek, mladý pupen'],
  ['yajña', 'a-m', 'mužský (-a)', 'oběť, posvátný úkon'],
  ['āśrama', 'a-m', 'mužský (-a)', 'životní stadium, poustevna'],
  ['varṇa', 'a-m', 'mužský (-a)', 'stav, barva, hláska'],
  ['kṣetrajña', 'a-m', 'mužský (-a)', 'znalec pole (vědomý svědek těla a mysli)'],
  ['nara', 'a-m', 'mužský (-a)', 'člověk, muž'],
  ['putra', 'a-m', 'mužský (-a)', 'syn, potomek'],
  ['prakāra', 'a-m', 'mužský (-a)', 'způsob, druh, podoba'],
  ['prakarṣa', 'a-m', 'mužský (-a)', 'převaha, vrchol, dokonalá míra'],
  ['eka', 'a-m', 'číslovka / příd. jm. (-a)', 'jeden, jediný, nedvojný'],
  ['sva', 'a-m', 'zájmeno / příd. jm. (-a)', 'vlastní, přirozený, svůj'],
  ['indra', 'a-m', 'mužský (-a)', 'Indra — král bohů, v upanišadách symbol nejvyššího Já a vitální síly'],
  ['varuṇa', 'a-m', 'mužský (-a)', 'Varuṇa — strážce kosmického řádu (ṛta) a vod'],
  ['îśa', 'a-m', 'mužský (-a)', 'Pán, svrchovaný vládce všeho (Īśā-upanišad)'],
  ['īśa', 'a-m', 'mužský (-a)', 'Pán, svrchovaný vládce všeho (Īśā-upanišad)'],
  ['saṃvatsara', 'a-m', 'mužský (-a)', 'rok, úplný koloběh času'],
  ['dhūma', 'a-m', 'mužský (-a)', 'kouř, dým (klasický příklad v úsudku anumāna: kouř → oheň)'],
  ['kāya', 'a-m', 'mužský (-a)', 'tělo, tělesná schránka'],
  ['garbha', 'a-m', 'mužský (-a)', 'lůno, zárodek, nitro (Hiraṇyagarbha)'],
  ['lābha', 'a-m', 'mužský (-a)', 'zisk, nabytí, dosažení'],
  ['viniścaya', 'a-m', 'mužský (-a)', 'pevný závěr, rozhodné zjištění, jistota'],
  ['samuccaya', 'a-m', 'mužský (-a)', 'sloučení, kombinace (např. jñāna-karma-samuccaya)'],
  ['jaimini', 'i-m', 'mužský (-i)', 'mudrc Džaimini (autor Mīmāṃsā-sūter)'],
  ['ādi', 'i-m', 'mužský (-i)', 'počátek, začátek (ādau = na počátku; na konci složenin „a další“)'],
  ['mūrti', 'i-f', 'ženský (-i)', 'podoba, ztělesněný tvar, forma'],
  ['prīti', 'i-f', 'ženský (-i)', 'radost, potěšení, láska, zalíbení'],
  ['stuti', 'i-f', 'ženský (-i)', 'chvála, oslavný hymnus, velebení'],
  ['kṣati', 'i-f', 'ženský (-i)', 'újma, ztráta, poškození'],
  ['setu', 'u-m', 'mužský (-u)', 'most, hráz (v upanišadách Já jako most přes oceán smrtelnosti)'],
  ['bahu', 'u-m', 'příd. jm. (-u)', 'mnohý, hojný, velký'],
  ['bhikṣā', 'aa-f', 'ženský (-ā)', 'almužna (pokrm přijímaný poutníkem-saṃnyāsinem)'],
  ['daivī', 'ii-f', 'příd. jm. žen. (-ī)', 'božská, nebeská (daivī sampat — božský poklad ctností)'],
  ['śrī', 'ii-f', 'ženský (-ī)', 'vznešenost, záře, požehnání, hojnost'],

  // Střední kmeny na -a (jñāna)
  ['jñāna', 'a-n', 'střední (-a)', 'poznání, přímé vědění o Brahman'],
  ['ajñāna', 'a-n', 'střední (-a)', 'nevědomost, nepoznání Já'],
  ['vijñāna', 'a-n', 'střední (-a)', 'rozlišující poznání, přímý uskutečněný vhled'],
  ['śarīra', 'a-n', 'střední (-a)', 'tělo (pomíjivé, rozpadající se)'],
  ['indriya', 'a-n', 'střední (-a)', 'smysl, smyslový orgán'],
  ['citta', 'a-n', 'střední (-a)', 'mysl, paměť, vědomá složka nitra'],
  ['antaḥkaraṇa', 'a-n', 'střední (-a)', 'vnitřní nástroj (manas, buddhi, citta, ahaṅkāra)'],
  ['sattva', 'a-n', 'střední (-a)', 'čistota, jas, harmonie (první z guṇ)'],
  ['duḥkha', 'a-n', 'střední (-a)', 'utrpení, strast, nespokojenost'],
  ['sukha', 'a-n', 'střední (-a)', 'štěstí, radost, blaho'],
  ['satya', 'a-n', 'střední (-a)', 'pravda, skutečnost, neproměnné Bytí'],
  ['asatya', 'a-n', 'střední (-a)', 'nepravda, klamné zdání'],
  ['amṛta', 'a-n', 'střední (-a)', 'nesmrtelnost, nektar nesmrtelnosti (a- + mṛta · prostý smrti)'],
  ['mṛta', 'a-m', 'příd. / podst. jm. (-a)', 'mrtvý, smrtelný, pomíjivý (příčestí √mṛ)'],
  ['nirvāṇa', 'a-n', 'střední (-a)', 'nirvána, vyhasnutí iluze, nejvyšší mír a osvobození'],
  ['abhaya', 'a-n', 'střední / příd. jm. (-a)', 'nebojácnost, bezbázňovost, stav prostý strachu (Brahman)'],
  ['anitya', 'a-m', 'příd. jm. (-a)', 'pomíjivý, nestálý, ne-věčný (opak nitya)'],
  ['acala', 'a-m', 'příd. jm. (-a)', 'nehybný, neotřesitelný, stálý'],
  ['acintya', 'a-m', 'příd. jm. (-a)', 'nemyslitelný, neuchopitelný pojmovou myslí'],
  ['aprameya', 'a-m', 'příd. jm. (-a)', 'nezměřitelný, nepostižitelný běžnými prostředky poznání'],
  ['akhila', 'a-m', 'příd. jm. (-a)', 'celý, veškerý, úplný bez výjimky'],
  ['ananta', 'a-m', 'příd. / podst. jm. (-a)', 'nekonečný, bezmezný, bez konce (satyaṃ jñānam anantaṃ brahma)'],
  ['asaṅga', 'a-m', 'příd. jm. (-a)', 'nepřipoutaný, nedotčený, bez vazby (asaṅgo hy ayaṃ puruṣaḥ)'],
  ['svarūpa', 'a-n', 'střední (-a)', 'vlastní podstata, pravá přirozenost'],
  ['daśaka', 'a-n', 'střední (-a)', 'desítka, soubor deseti veršů (např. Daśaślokī / Prātaḥsmaraṇa)'],
  ['pramāda', 'a-m', 'mužský (-a)', 'nedbalost, nepozornost, zapomnění na Já'],
  ['sañcita', 'a-n', 'příčestí / podst. jm. (-a)', 'nahromaděný (sañcita-karma — nahromaděné plody činů z minulých životů)'],
  ['vega', 'a-m', 'mužský (-a)', 'nápor, prudký proud, síla (např. nápor vášní)'],
  ['anātman', 'atman', 'mužský (-an)', 'ne-Já, vše předmětné a pomíjivé odlišné od Átman'],
  ['loman', 'brahman', 'střední (-an)', 'vlas, chloupek na těle (mn. č. lomāni)'],
  ['akarman', 'brahman', 'střední (-an)', 'nečinnost, nekonání, prostota činů (BG 2.47, 4.18)'],
  ['sevā', 'aa-f', 'ženský (-ā)', 'služba, oddaná péče (sevayā = službou)'],
  ['apekṣā', 'aa-f', 'ženský (-ā)', 'ohled, závislost, předpoklad (apekṣayā = s ohledem na)'],
  ['devatā', 'aa-f', 'ženský (-ā)', 'božstvo, zářící kosmická síla'],
  ['paramparā', 'aa-f', 'ženský (-ā)', 'nepřerušená linie učitelů a žáků, duchovní tradice'],
  ['pūjā', 'aa-f', 'ženský (-ā)', 'uctívání, posvátná bohoslužba, oddaná pocta'],
  ['śaṅkā', 'aa-f', 'ženský (-ā)', 'pochybnost, obava, námitka'],
  ['vividiṣā', 'aa-f', 'ženský (-ā)', 'hluboká touha po poznání Brahman (vividiṣā-saṃnyāsa)'],
  ['gaṅgā', 'aa-f', 'ženský (-ā)', 'posvátná řeka Ganga (symbol proudu čistého poznání)'],
  ['medhā', 'aa-f', 'ženský (-ā)', 'bystrost mysli, pronikavý chápavý rozum'],
  ['siddhi', 'i-f', 'ženský (-i)', 'dovršení, dokonalost, úspěšné dosažení cíle'],
  ['bhūmi', 'i-f', 'ženský (-i)', 'země, půda, úroveň duchovní zralosti'],
  ['gāyatrī', 'ii-f', 'ženský (-ī)', 'Gájatrí — nejposvátnější védská mantra a metrum'],
  ['kāśī', 'ii-f', 'ženský (-ī)', 'Káší (Váránasí) — posvátné město světla a osvobození'],
  ['strī', 'ii-f', 'ženský (-ī)', 'žena'],
  ['rajju', 'u-m', 'muž./žen. (-u)', 'provaz (klasické advaitové přirovnání provazu zaměněného za hada)'],
  ['paśu', 'u-m', 'mužský (-u)', 'zvíře, tvor; nevědomá bytost'],
  ['jñātṛ', 'r-m', 'mužský (-ṛ)', 'poznávající subjekt, vědoucí'],
  ['vettṛ', 'r-m', 'mužský (-ṛ)', 'znalec, ten, kdo zná (√vid · vettā = znalec)'],
  ['ūrdhva', 'a-n', 'příd. jm. / příslovce (-a)', 'horní, nahoře, vzhůru (ūrdhvam = nahoru, nahoře)'],
  ['kāṇḍa', 'a-n', 'střední (-a)', 'oddíl, část Véd (karmakāṇḍa / jñānakāṇḍa)'],
  ['cakra', 'a-n', 'střední (-a)', 'kolo, kruh, energetické centrum čakra'],
  ['ṣaṭka', 'a-n', 'střední (-a)', 'šestice, soubor šesti veršů (Nirvāṇa-ṣaṭkam)'],
  ['māṃsa', 'a-n', 'střední (-a)', 'maso, tělesná tkáň'],
  ['aśeṣa', 'a-m', 'příd. jm. (-a)', 'bezezbytkový, úplný, veškerý'],
  ['ādhibhautika', 'a-n', 'příd. jm. (-a)', 'pocházející od bytostí a živlů (jedna ze tří strastí tāpatraya)'],
  ['svārājya', 'a-n', 'střední (-a)', 'svrchovaná vnitřní svoboda, vláda v Já'],
  ['viśeṣya', 'a-n', 'střední (-a)', 'určovaný pojem, podmět bližšího určení'],
  ['maṅgalācaraṇa', 'a-n', 'střední (-a)', 'úvodní požehnání a vzývání na počátku díla'],
  ['parjanya', 'a-m', 'mužský (-a)', 'dešťový mrak, bůh deště'],
  ['vyāghra', 'a-m', 'mužský (-a)', 'tygr'],
  ['videha', 'a-m', 'příd. jm. (-a)', 'beztělesný, prostý ztotožnění s tělem (videhamukti)'],
  ['parivrājaka', 'a-m', 'mužský (-a)', 'putující mnich-odříkavec (saṃnyāsin)'],
  ['smaraṇa', 'a-n', 'střední (-a)', 'rozpomínání, paměť, tiché připomínání Já'],
  ['punarjanma', 'brahman', 'střední (-an)', 'znovuzrození, opětovný vstup do těla'],
  ['śleṣa', 'a-m', 'mužský (-a)', 'slovní hříčka, dvojvýznamnost, přilnutí'],
  ['śāstra', 'a-n', 'střední (-a)', 'písmo, posvátná nauka, traktát'],
  ['sūtra', 'a-n', 'střední (-a)', 'sútra, hutný aforismus (např. Brahmasútra)'],
  ['bhāṣya', 'a-n', 'střední (-a)', 'bhášja, výkladový komentář (např. Šankarův)'],
  ['pramāṇa', 'a-n', 'střední (-a)', 'platný zdroj poznání'],
  ['prameya', 'a-n', 'střední (-a)', 'předmět poznání'],
  ['pratyakṣa', 'a-n', 'střední (-a)', 'přímé smyslové vnímání'],
  ['anumāna', 'a-n', 'střední (-a)', 'úsudek, logické vyvození'],
  ['vākya', 'a-n', 'střední (-a)', 'věta, výrok (mahāvākya — Velký výrok)'],
  ['mahāvākya', 'a-n', 'střední (-a)', 'Velký výrok upanišad o jednotě Átman a Brahman'],
  ['rūpa', 'a-n', 'střední (-a)', 'tvar, podoba, forma'],
  ['bhūta', 'a-n', 'střední (-a)', 'živel (pět prvků), živá bytost'],
  ['tattva', 'a-n', 'střední (-a)', 'skutečnost, pravá podstata, princip'],
  ['kāraṇa', 'a-n', 'střední (-a)', 'příčina'],
  ['upādāna', 'a-n', 'střední (-a)', 'hmotná (látková) příčina, ze které svět vyvstává'],
  ['kārya', 'a-n', 'střední (-a)', 'účinek, následek; to, co má být vykonáno'],
  ['phala', 'a-n', 'střední (-a)', 'plod, ovoce, výsledek činu'],
  ['bīja', 'a-n', 'střední (-a)', 'semeno, zárodek'],
  ['jala', 'a-n', 'střední (-a)', 'voda'],
  ['adhiṣṭhāna', 'a-n', 'střední (-a)', 'skutečný podklad (na nějž se promítá iluze)'],
  ['pratibimba', 'a-n', 'střední (-a)', 'odraz (např. vědomí v mysli)'],
  ['dvaita', 'a-n', 'střední (-a)', 'dvojnost, dualita'],
  ['advaita', 'a-n', 'střední (-a)', 'nedvojnost, jednota bez druhého'],
  ['ekatva', 'a-n', 'střední (-a)', 'jednota, jedinost'],
  ['dhyāna', 'a-n', 'střední (-a)', 'meditace, soustředěné rozjímání'],
  ['vairāgya', 'a-n', 'střední (-a)', 'nelpění, odvrácení od pomíjivých požitků'],
  ['dāna', 'a-n', 'střední (-a)', 'dar, štědrost'],
  ['bhaya', 'a-n', 'střední (-a)', 'strach, bázeň'],
  ['caitanya', 'a-n', 'střední (-a)', 'čisté Vědomí'],
  ['kṣetra', 'a-n', 'střední (-a)', 'pole (tělo a mysl jako předmět poznání)'],
  ['hṛdaya', 'a-n', 'střední (-a)', 'srdce, duchovní střed bytosti'],
  ['kaumāra', 'a-n', 'střední (-a)', 'dětství, chlapecký věk (BG 2.13)'],
  ['yauvana', 'a-n', 'střední (-a)', 'mládí, jinošský věk (BG 2.13)'],
  ['avyaya', 'a-n', 'příd. / podst. jm. (-a)', 'neubývající, nepomíjivý, nehynoucí, neměnný (a- + vyaya z vi + √i)'],
  ['parṇa', 'a-n', 'střední (-a)', 'list, listoví (v BG 15.1 obraz védských hymnů na stromu saṃsāry)'],
  ['mūla', 'a-n', 'střední (-a)', 'kořen, původ, prvotní základ'],
  ['śastra', 'a-n', 'střední (-a)', 'zbraň, meč, sekera (asaṅgaśastra = zbraň odpoutanosti)'],
  ['madhya', 'a-n', 'střední (-a)', 'střed, prostředek (madhye = uprostřed)'],
  ['advaya', 'a-n', 'příd. / podst. jm. (-a)', 'nedvojný, jediný bez druhého'],
  ['bhadra', 'a-n', 'příd. / podst. jm. (-a)', 'blahodárný, dobrý, příznivý'],
  ['prayojana', 'a-n', 'střední (-a)', 'účel, cíl, smysl, užitek'],
  ['śaraṇa', 'a-n', 'střední (-a)', 'útočiště, ochrana'],
  ['nidhana', 'a-n', 'střední (-a)', 'zánik, konec, smrt'],
  ['mukha', 'a-n', 'střední (-a)', 'ústa, tvář, vstup, začátek'],
  ['ubhaya', 'a-n', 'příd. / zájmeno (-a)', 'obojí, oba'],
  ['tṛtīya', 'a-n', 'číslovka (-a)', 'třetí'],
  ['caturtha', 'a-n', 'číslovka (-a)', 'čtvrtý (turīya = Čtvrtý stav čistého Vědomí)'],
  ['pañcama', 'a-n', 'číslovka (-a)', 'pátý'],
  ['vivarjita', 'a-m', 'příčestí / příd. jm. (-a)', 'prostý, zbavený, zcela osvobozený od (vi + √vṛj)'],
  ['hasta', 'a-m', 'mužský (-a)', 'ruka, dlaň'],
  ['mithuna', 'a-n', 'střední (-a)', 'dvojice, pár (mužský a ženský princip v upanišadách)'],
  ['darśin', 'in-m', 'mužský (-in)', 'vidoucí, pozorovatel, znalec (tattvadarśī = znalec pravdy)'],
  ['rātri', 'i-f', 'ženský (-i)', 'noc'],
  ['dūra', 'a-n', 'příd. jm. (-a)', 'daleký, vzdálený (dūram = daleko)'],
  ['vīrya', 'a-n', 'střední (-a)', 'vnitřní síla, statečnost, duchovní energie'],
  ['prayatna', 'a-m', 'mužský (-a)', 'úsilí, snaha, vědomé snažení'],
  ['śīla', 'a-n', 'střední (-a)', 'ctnost, ušlechtilý charakter, mravní řád'],
  ['pātra', 'a-n', 'střední (-a)', 'nádoba, číše, schránka (hiraṇmayena pātreṇa v Īśa-upanišad)'],
  ['jantu', 'u-m', 'mužský (-u)', 'živý tvor, zrozená bytost'],
  ['bandhana', 'a-n', 'střední (-a)', 'pouto, svázanost, připoutání'],
  ['bhojya', 'a-n', 'příd. / podst. jm. (-a)', 'pokrm, předmět zakoušení a požitku'],
  ['pṛṣṭha', 'a-n', 'střední (-a)', 'hřbet, povrch, zadní strana, vrchol'],
  ['vaktra', 'a-n', 'střední (-a)', 'ústa, tvář, vstup'],
  ['yoni', 'i-f', 'ženský (-i)', 'lůno, zdroj, prapůvod, původ vzniku'],
  ['śukti', 'i-f', 'ženský (-i)', 'perleťová lastura (klasické přirovnání stříbra v lastuře — śuktikārajata)'],
  ['vicikitsā', 'aa-f', 'ženský (-ā)', 'pochybnost, váhání, nejistota'],
  ['vimukti', 'i-f', 'ženský (-i)', 'úplné vysvobození, osvobození z pout'],
  ['rakṣā', 'aa-f', 'ženský (-ā)', 'ochrana, střežení'],
  ['yoṣā', 'aa-f', 'ženský (-ā)', 'žena (v upanišadovém přirovnání pěti ohňů)'],
  ['dvitīya', 'a-m', 'číslovka (-a)', 'druhý (dvitīyā = druhá; ekam evādvitīyam = jediné bez druhého)'],
  ['mūrta', 'a-n', 'příd. jm. (-a)', 'zhmotnělý, mající tvar a ohraničení (mūrta × amūrta v Bṛhadāraṇyace)'],
  ['mamatva', 'a-n', 'střední (-a)', 'pocit „moje“, vlastnění, přivlastňování'],
  ['mamakāra', 'a-m', 'mužský (-a)', 'pocit „moje“, ulpívání na vlastnictví (opak nirmama)'],
  ['bhautika', 'a-n', 'příd. jm. (-a)', 'hmotný, složený z pěti živlů (bhūta)'],
  ['asparśa', 'a-m', 'příd. jm. (-a)', 'nedotčený, bez dotyku a vazby (asparśayoga v Gauḍapādových kārikách)'],
  ['dīrgha', 'a-m', 'příd. jm. (-a)', 'dlouhý, rozsáhlý'],
  ['kīdṛśa', 'a-m', 'příd. jm. (-a)', 'jaký? jakého druhu?'],
  ['īśāna', 'a-m', 'mužský (-a)', 'vládce, svrchovaný Pán (Íšána)'],
  ['janaka', 'a-m', 'mužský (-a)', 'král Džanaka (osvícený vládce Vidéhy v Bṛhadāraṇyace)'],
  ['dyuloka', 'a-m', 'mužský (-a)', 'nebeský svět, sféra světla'],
  ['pitṛloka', 'a-m', 'mužský (-a)', 'svět předků'],
  ['deśāntara', 'a-n', 'střední (-a)', 'jiné místo, jiný kraj'],
  ['brahmavarcasa', 'a-n', 'střední (-a)', 'duchovní záře a lesk poznání Brahman'],
  ['hiṅkāra', 'a-m', 'mužský (-a)', 'posvátný úvodní zpěv hiṅkāra (první z pěti dílů sámanu v Chāndogyi)'],
  ['bhūtabhavya', 'a-n', 'střední (-a)', 'minulé i budoucí (vše, co bylo a bude)'],
  ['ajātaśatru', 'u-m', 'mužský (-u)', 'král Adžátašatru z Káší (dialog s Gárgyou v Bṛhadāraṇyace 2.1)'],
  ['madhu', 'u-m', 'střední (-u)', 'med, nektar, sladká esence (Madhu-vidyā v Bṛhadāraṇyace)'],
  ['agra', 'a-n', 'střední (-a)', 'vrchol, špička, začátek (agre = zpočátku, předtím)'],
  ['āyatana', 'a-n', 'střední (-a)', 'sídlo, opora, příbytek, základ'],
  ['kalyāṇa', 'a-n', 'příd. / podst. jm. (-a)', 'blahodárný, příznivý, dobro'],
  ['guhya', 'a-n', 'příd. / podst. jm. (-a)', 'tajný, skrytý, hluboké tajemství'],
  ['acetana', 'a-n', 'příd. jm. (-a)', 'nevědomý, neživý, hmotný (opak cetana)'],
  ['gṛha', 'a-n', 'střední (-a)', 'dům, domov, obydlí'],
  ['bhogya', 'a-n', 'gerundivum (-ya)', 'předmět prožívání, to, co je zakoušeno'],
  ['śukla', 'a-n', 'příd. jm. (-a)', 'bílý, čistý, zářivý'],
  ['nīla', 'a-n', 'příd. jm. (-a)', 'modrý, tmavý'],
  ['arūpa', 'a-n', 'příd. jm. (-a)', 'beztvarý, prostý podoby'],
  ['śobhana', 'a-n', 'příd. jm. (-a)', 'krásný, dobrý, ušlechtilý'],
  ['yakṣa', 'a-n', 'střední/mužský (-a)', 'jakša — podivuhodná nadpřirozená bytost (Kena-upanišad 3)'],
  ['hiraṇmaya', 'a-m', 'příd. jm. (-a)', 'zlatý, zářící zlatým světlem (hiraṇmayena pātreṇa)'],
  ['gamana', 'a-n', 'střední (-a)', 'chůze, pohyb, putování, dosažení (√gam)'],
  ['sāmya', 'a-n', 'střední (-a)', 'rovnost, vyrovnanost, totožnost'],
  ['tulya', 'a-m', 'příd. jm. (-a)', 'rovný, stejný, srovnatelný'],
  ['dhana', 'a-n', 'střední (-a)', 'bohatství, majetek, poklad'],
  ['viṣa', 'a-n', 'střední (-a)', 'jed'],
  ['kha', 'a-n', 'střední (-a)', 'prostor, éter, nebe (khaṃ brahma — Chāndogya 4.10)'],
  ['īdṛśa', 'a-m', 'příd. jm. (-a)', 'takový, takového druhu'],
  ['āpekṣika', 'a-n', 'příd. jm. (-a)', 'relativní, podmíněný, závislý na vztahu'],
  ['vaiṣṇava', 'a-n', 'příd. jm. (-a)', 'Višnuův, náležející Všeprostupujícímu'],
  ['trivṛtkaraṇa', 'a-n', 'střední (-a)', 'ztrojnásobení tří živlů (ohně, vody, země — Chāndogya 6.3)'],
  ['viparilopa', 'a-m', 'mužský (-a)', 'ztráta, zánik, vyhasnutí (Bṛhadāraṇyaka 4.3.23: na hi draṣṭur dṛṣṭer viparilopo vidyate)'],
  ['turīya', 'a-n', 'střední (-a)', 'Čtvrtý — čisté nedvojné Vědomí za třemi stavy'],
  ['mitra', 'a-n', 'střední (-a)', 'přítel'],
  ['kula', 'a-n', 'střední (-a)', 'rod, rodina'],
  ['ātmatva', 'a-n', 'střední (-a)', 'povaha Já'],
  ['brahmatva', 'a-n', 'střední (-a)', 'povaha Brahman'],
  ['nityatva', 'a-n', 'střední (-a)', 'věčnost'],
  ['kartṛtva', 'a-n', 'střední (-a)', 'konatelství, pocit „já jsem konatel“'],
  ['bhoktṛtva', 'a-n', 'střední (-a)', 'prožívatelství, pocit „já zakouším“'],

  // Ženské kmeny na -ā (māyā / vidyā)
  ['māyā', 'aa-f', 'ženský (-ā)', 'májá, klamná a tvořivá moc zdání'],
  ['vidyā', 'aa-f', 'ženský (-ā)', 'poznání, vědění, duchovní nauka'],
  ['avidyā', 'aa-f', 'ženský (-ā)', 'nevědomost, prvotní nepoznání skutečnosti'],
  ['prajñā', 'aa-f', 'ženský (-ā)', 'moudrost, jasný vhled, vědomí'],
  ['śraddhā', 'aa-f', 'ženský (-ā)', 'důvěra, víra v pravdu písem a mistra'],
  ['vāsanā', 'aa-f', 'ženský (-ā)', 'jemný sklon, utajený otisk přání v mysli'],
  ['kalpanā', 'aa-f', 'ženský (-ā)', 'výtvor mysli, představa, projekce'],
  ['avasthā', 'aa-f', 'ženský (-ā)', 'stav vědomí (bdění, sen, hluboký spánek)'],
  ['chāyā', 'aa-f', 'ženský (-ā)', 'stín, odlesk'],
  ['jarā', 'aa-f', 'ženský (-ā)', 'stáří (BG 2.13)'],
  ['titikṣā', 'aa-f', 'ženský (-ā)', 'trpělivá snášenlivost protikladů bez nářku'],
  ['upāsanā', 'aa-f', 'ženský (-ā)', 'kontemplace, oddané rozjímání'],
  ['jijñāsā', 'aa-f', 'ženský (-ā)', 'touha po poznání (brahma-jijñāsā)'],
  ['sādhanā', 'aa-f', 'ženský (-ā)', 'duchovní praxe, prostředek k poznání'],
  ['bhāvanā', 'aa-f', 'ženský (-ā)', 'rozjímání, vnitřní představa, postoj mysli'],
  ['icchā', 'aa-f', 'ženský (-ā)', 'přání, vůle, touha'],
  ['kriyā', 'aa-f', 'ženský (-ā)', 'činnost, úkon, rituál'],
  ['dayā', 'aa-f', 'ženský (-ā)', 'soucit'],
  ['kṣamā', 'aa-f', 'ženský (-ā)', 'trpělivost, odpuštění'],
  ['śākhā', 'aa-f', 'ženský (-ā)', 'větev, odnož'],
  ['pratiṣṭhā', 'aa-f', 'ženský (-ā)', 'pevná opora, základ, spočinutí'],
  ['sampratiṣṭhā', 'aa-f', 'ženský (-ā)', 'pevná opora, stálost, spočinutí (BG 15.3)'],
  ['gītā', 'aa-f', 'ženský (-ā)', 'píseň (Bhagavadgítá)'],

  // Mužské kmeny na -i (muni)
  ['muni', 'i-m', 'mužský (-i)', 'tichý mudrc, zřec'],
  ['ṛṣi', 'i-m', 'mužský (-i)', 'zřec védských manter'],
  ['agni', 'i-m', 'mužský (-i)', 'oheň'],
  ['samādhi', 'i-m', 'mužský (-i)', 'hluboké pohroužení, sjednocení mysli'],
  ['upādhi', 'i-m', 'mužský (-i)', 'podmiňující přívažek (zdánlivě omezuje Já)'],
  ['hari', 'i-m', 'mužský (-i)', 'Hari (Višnu), ten, kdo snímá nevědomost'],
  ['pati', 'i-m', 'mužský (-i)', 'pán, vládce'],
  ['vidhi', 'i-m', 'mužský (-i)', 'příkaz písma, předpis'],

  // Ženské kmeny na -i (buddhi / śruti)
  ['buddhi', 'i-f', 'ženský (-i)', 'intelekt, rozlišující mysl, rozhodovací schopnost'],
  ['śruti', 'i-f', 'ženský (-i)', 'šruti — zjevené védské písmo (upanišady)'],
  ['smṛti', 'i-f', 'ženský (-i)', 'smrti — tradice (Bhagavadgítá), paměť'],
  ['mukti', 'i-f', 'ženský (-i)', 'vysvobození, svoboda (jīvanmukti)'],
  ['bhakti', 'i-f', 'ženský (-i)', 'oddanost, láska k Nejvyššímu'],
  ['śānti', 'i-f', 'ženský (-i)', 'mír, hluboký vnitřní klid'],
  ['śakti', 'i-f', 'ženský (-i)', 'síla, moc, tvůrčí schopnost'],
  ['prakṛti', 'i-f', 'ženský (-i)', 'prapříroda, tvořivá přírodní síla (tři guṇy)'],
  ['vṛtti', 'i-f', 'ženský (-i)', 'myšlenkový pohyb, vlna mysli'],
  ['suṣupti', 'i-f', 'ženský (-i)', 'hluboký beze snový spánek'],
  ['utpatti', 'i-f', 'ženský (-i)', 'vznik, zrod'],
  ['sthiti', 'i-f', 'ženský (-i)', 'trvání, pevné spočinutí'],
  ['prāpti', 'i-f', 'ženský (-i)', 'dosažení, nabytí'],
  ['gati', 'i-f', 'ženský (-i)', 'cesta, cíl, stav, odchod'],
  ['mati', 'i-f', 'ženský (-i)', 'mysl, úsudek, pochopení'],
  ['dṛṣṭi', 'i-f', 'ženský (-i)', 'pohled, vidění, náhled'],
  ['sṛṣṭi', 'i-f', 'ženský (-i)', 'stvoření, vyzařování světa'],
  ['yukti', 'i-f', 'ženský (-i)', 'logický důvod, rozumné zdůvodnění'],
  ['bhrānti', 'i-f', 'ženský (-i)', 'blud, klam, omyl'],
  ['kīrti', 'i-f', 'ženský (-i)', 'sláva'],
  ['dhṛti', 'i-f', 'ženský (-i)', 'vytrvalost, pevnost'],
  ['kṣānti', 'i-f', 'ženský (-i)', 'trpělivost, snášenlivost'],
  ['nivṛtti', 'i-f', 'ženský (-i)', 'odvrácení od zevního, cesta návratu k Já'],
  ['pravṛtti', 'i-f', 'ženský (-i)', 'činné zapojení do světa'],
  ['avagati', 'i-f', 'ženský (-i)', 'úplné bezprostřední poznání'],

  // Ženské kmeny na -ī (devī / nadī)
  ['devī', 'ii-f', 'ženský (-ī)', 'bohyně, zářící božská moc'],
  ['nadī', 'ii-f', 'ženský (-ī)', 'řeka'],
  ['pṛthivī', 'ii-f', 'ženský (-ī)', 'země (pátý živel)'],
  ['vāṇī', 'ii-f', 'ženský (-ī)', 'řeč, hlas'],

  // Mužské kmeny na -u (guru)
  ['guru', 'u-m', 'mužský (-u)', 'duchovní učitel, ten, kdo rozptyluje temnotu nevědomosti'],
  ['hetu', 'u-m', 'mužský (-u)', 'příčina, důvod, logický argument'],
  ['vāyu', 'u-m', 'mužský (-u)', 'vzduch, vítr, životní dech'],
  ['mṛtyu', 'u-m', 'mužský (-u)', 'smrt'],
  ['sādhu', 'u-m', 'mužský (-u)', 'ctnostný, dobrý člověk, světec'],
  ['viṣṇu', 'u-m', 'mužský (-u)', 'Višnu, Všeprostupující'],
  ['śatru', 'u-m', 'mužský (-u)', 'nepřítel'],
  ['bindu', 'u-m', 'mužský (-u)', 'kapka, bod'],
  ['prabhu', 'u-m', 'mužský (-u)', 'Pán, všemocný vládce'],
];

// ----------------------------------------------------------------------------
// 2b. Souhláskové kmeny advaita-védánty (-t, -d, -is, -us, -c, -ś, -vas)
//     Každý kmen obsahuje přesné pádové tvary, aby sat/asat/jyotis/jagat/vāc/hṛd
//     byly rozpoznány jako plnohodnotná substantiva s pádovým českým překladem!
// ----------------------------------------------------------------------------
const CURATED_CONSONANT_NOUNS = [
  {
    stem: 'sat',
    patternId: 'vat-m',
    gender: 'střední (-at · substantivizované)',
    meaning: 'skutečné, čisté bytí, Jsoucno (ve védántě neproměnná Skutečnost / Brahman)',
    prio: 114,
    forms: [
      ['sat', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['satā', ['3. pád j. č. (Instrumentál)']],
      ['sate', ['4. pád j. č. (Dativ)']],
      ['sataḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['sati', ['7. pád j. č. (Lokativ)']],
      ['santi', ['1. pád mn. č. (Nominativ)', '2. pád mn. č. (Akuzativ)']],
      ['santaḥ', ['1. pád mn. č. (Nominativ · muž.)']],
      ['satām', ['6. pád mn. č. (Genitiv)']],
      ['satsu', ['7. pád mn. č. (Lokativ)']],
      ['sadbhiḥ', ['3. pád mn. č. (Instrumentál)']],
      ['sadbhyaḥ', ['4. pád mn. č. (Dativ)', '5. pád mn. č. (Ablativ)']],
    ],
  },
  {
    stem: 'asat',
    patternId: 'vat-m',
    gender: 'střední (-at · zápor a- + sat)',
    meaning: 'neskutečné, nebytí, pomíjivé zdání (záporná předpona a- + sat)',
    prio: 116,
    forms: [
      ['asat', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['asatā', ['3. pád j. č. (Instrumentál)']],
      ['asate', ['4. pád j. č. (Dativ)']],
      ['asataḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['asati', ['7. pád j. č. (Lokativ)']],
      ['asanti', ['1. pád mn. č. (Nominativ)', '2. pád mn. č. (Akuzativ)']],
      ['asantaḥ', ['1. pád mn. č. (Nominativ · muž.)']],
      ['asatām', ['6. pád mn. č. (Genitiv)']],
      ['asatsu', ['7. pád mn. č. (Lokativ)']],
      ['asadbhiḥ', ['3. pád mn. č. (Instrumentál)']],
      ['asadbhyaḥ', ['4. pád mn. č. (Dativ)', '5. pád mn. č. (Ablativ)']],
    ],
  },
  {
    stem: 'jagat',
    patternId: 'vat-m',
    gender: 'střední (-at)',
    meaning: 'svět, vesmír, vše pomíjivé a proměnlivé',
    prio: 114,
    forms: [
      ['jagat', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['jagatā', ['3. pád j. č. (Instrumentál)']],
      ['jagate', ['4. pád j. č. (Dativ)']],
      ['jagataḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['jagati', ['7. pád j. č. (Lokativ)']],
      ['jaganti', ['1. pád mn. č. (Nominativ)', '2. pád mn. č. (Akuzativ)']],
      ['jagatām', ['6. pád mn. č. (Genitiv)']],
      ['jagatsu', ['7. pád mn. č. (Lokativ)']],
      ['jagadbhiḥ', ['3. pád mn. č. (Instrumentál)']],
    ],
  },
  {
    stem: 'mahat',
    patternId: 'vat-m',
    gender: 'muž./stř. (-at)',
    meaning: 'velký, vznešený; kosmický princip mahat',
    prio: 112,
    forms: [
      ['mahat', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['mahān', ['1. pád j. č. (Nominativ · muž.)']],
      ['mahantam', ['2. pád j. č. (Akuzativ · muž.)']],
      ['mahatā', ['3. pád j. č. (Instrumentál)']],
      ['mahate', ['4. pád j. č. (Dativ)']],
      ['mahataḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['mahati', ['7. pád j. č. (Lokativ)']],
      ['mahāntaḥ', ['1. pád mn. č. (Nominativ · muž.)']],
      ['mahanti', ['1. pád mn. č. (Nominativ · stř.)']],
      ['mahatām', ['6. pád mn. č. (Genitiv)']],
      ['mahatsu', ['7. pád mn. č. (Lokativ)']],
    ],
  },
  {
    stem: 'cit',
    patternId: 'vat-m',
    gender: 'ženský (-t)',
    meaning: 'čisté Vědomí, bezprostřední uvědomování',
    prio: 114,
    forms: [
      ['cit', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['citā', ['3. pád j. č. (Instrumentál)']],
      ['cite', ['4. pád j. č. (Dativ)']],
      ['citaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['citi', ['7. pád j. č. (Lokativ)']],
    ],
  },
  {
    stem: 'vidvat',
    patternId: 'vat-m',
    gender: 'mužský (-vas)',
    meaning: 'mudrc, moudrý, ten, kdo zná Brahman',
    prio: 112,
    forms: [
      ['vidvān', ['1. pád j. č. (Nominativ)']],
      ['vidvāṃsam', ['2. pád j. č. (Akuzativ)']],
      ['viduṣā', ['3. pád j. č. (Instrumentál)']],
      ['viduṣe', ['4. pád j. č. (Dativ)']],
      ['viduṣaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['viduṣi', ['7. pád j. č. (Lokativ)']],
      ['vidvāṃsaḥ', ['1. pád mn. č. (Nominativ)']],
      ['viduṣām', ['6. pád mn. č. (Genitiv)']],
      ['vidvatsu', ['7. pád mn. č. (Lokativ)']],
    ],
  },
  {
    stem: 'jyotis',
    patternId: 'as-n',
    gender: 'střední (-is)',
    meaning: 'světlo, jas, sebeosvětlující záře Vědomí',
    prio: 114,
    forms: [
      ['jyotiḥ', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['jyotis', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['jyotiṣā', ['3. pád j. č. (Instrumentál)']],
      ['jyotiṣe', ['4. pád j. č. (Dativ)']],
      ['jyotiṣaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['jyotiṣi', ['7. pád j. č. (Lokativ)']],
      ['jyotīṃṣi', ['1. pád mn. č. (Nominativ)', '2. pád mn. č. (Akuzativ)']],
      ['jyotiṣām', ['6. pád mn. č. (Genitiv)']],
      ['jyotirbhiḥ', ['3. pád mn. č. (Instrumentál)']],
    ],
  },
  {
    stem: 'cakṣus',
    patternId: 'as-n',
    gender: 'střední (-us)',
    meaning: 'oko, smysl zraku',
    prio: 112,
    forms: [
      ['cakṣuḥ', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['cakṣus', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['cakṣuṣā', ['3. pád j. č. (Instrumentál)']],
      ['cakṣuṣe', ['4. pád j. č. (Dativ)']],
      ['cakṣuṣaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['cakṣuṣi', ['7. pád j. č. (Lokativ)']],
      ['cakṣūṃṣi', ['1. pád mn. č. (Nominativ)', '2. pád mn. č. (Akuzativ)']],
      ['cakṣuṣām', ['6. pád mn. č. (Genitiv)']],
    ],
  },
  {
    stem: 'āyus',
    patternId: 'as-n',
    gender: 'střední (-us)',
    meaning: 'život, délka života, vitalita',
    prio: 110,
    forms: [
      ['āyuḥ', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['āyus', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['āyuṣā', ['3. pád j. č. (Instrumentál)']],
      ['āyuṣe', ['4. pád j. č. (Dativ)']],
      ['āyuṣaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['āyuṣi', ['7. pád j. č. (Lokativ)']],
      ['āyūṃṣi', ['1. pád mn. č. (Nominativ)', '2. pád mn. č. (Akuzativ)']],
    ],
  },
  {
    stem: 'vāc',
    patternId: 'as-n',
    gender: 'ženský (-c)',
    meaning: 'řeč, slovo, hlas',
    prio: 114,
    forms: [
      ['vāk', ['1. pád j. č. (Nominativ)']],
      ['vāg', ['1. pád j. č. (Nominativ · sandhi)']],
      ['vācam', ['2. pád j. č. (Akuzativ)']],
      ['vācā', ['3. pád j. č. (Instrumentál)']],
      ['vāce', ['4. pád j. č. (Dativ)']],
      ['vācaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['vāci', ['7. pád j. č. (Lokativ)']],
      ['vācām', ['6. pád mn. č. (Genitiv)']],
      ['vāgbhiḥ', ['3. pád mn. č. (Instrumentál)']],
      ['vākṣu', ['7. pád mn. č. (Lokativ)']],
    ],
  },
  {
    stem: 'upaniṣad',
    patternId: 'as-n',
    gender: 'ženský (-d)',
    meaning: 'upanišada, posvátná nauka o jednotě Átman a Brahman',
    prio: 114,
    forms: [
      ['upaniṣat', ['1. pád j. č. (Nominativ)']],
      ['upaniṣad', ['1. pád j. č. (Nominativ · sandhi)']],
      ['upaniṣadam', ['2. pád j. č. (Akuzativ)']],
      ['upaniṣadā', ['3. pád j. č. (Instrumentál)']],
      ['upaniṣade', ['4. pád j. č. (Dativ)']],
      ['upaniṣadaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['upaniṣadi', ['7. pád j. č. (Lokativ)']],
      ['upaniṣadām', ['6. pád mn. č. (Genitiv)']],
      ['upaniṣatsu', ['7. pád mn. č. (Lokativ)']],
    ],
  },
  {
    stem: 'sampad',
    patternId: 'as-n',
    gender: 'ženský (-d)',
    meaning: 'poklad, bohatství, duchovní dokonalost',
    prio: 110,
    forms: [
      ['sampat', ['1. pád j. č. (Nominativ)']],
      ['sampad', ['1. pád j. č. (Nominativ · sandhi)']],
      ['sampadam', ['2. pád j. č. (Akuzativ)']],
      ['sampadā', ['3. pád j. č. (Instrumentál)']],
      ['sampadaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['sampadi', ['7. pád j. č. (Lokativ)']],
    ],
  },
  {
    stem: 'diś',
    patternId: 'as-n',
    gender: 'ženský (-ś)',
    meaning: 'směr, světová strana',
    prio: 110,
    forms: [
      ['dik', ['1. pád j. č. (Nominativ)']],
      ['dig', ['1. pád j. č. (Nominativ · sandhi)']],
      ['diśam', ['2. pád j. č. (Akuzativ)']],
      ['diśā', ['3. pád j. č. (Instrumentál)']],
      ['diśaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['diśi', ['7. pád j. č. (Lokativ)']],
      ['diśām', ['6. pád mn. č. (Genitiv)']],
      ['digbhiḥ', ['3. pád mn. č. (Instrumentál)']],
    ],
  },
  {
    stem: 'hṛd',
    patternId: 'as-n',
    gender: 'střední (-d)',
    meaning: 'srdce, nejhlubší duchovní nitro',
    prio: 114,
    forms: [
      ['hṛt', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['hṛd', ['1. pád j. č. (Nominativ)', '2. pád j. č. (Akuzativ)']],
      ['hṛdā', ['3. pád j. č. (Instrumentál)']],
      ['hṛde', ['4. pád j. č. (Dativ)']],
      ['hṛdaḥ', ['5. pád j. č. (Ablativ)', '6. pád j. č. (Genitiv)']],
      ['hṛdi', ['7. pád j. č. (Lokativ)']],
      ['hṛdām', ['6. pád mn. č. (Genitiv)']],
      ['hṛtsu', ['7. pád mn. č. (Lokativ)']],
    ],
  },
];

// ----------------------------------------------------------------------------
// 3. Zájmena (Sarvanāma) — úplná tabulka nejčastějších tvarů v textech
//    [formIast, lemma, patternId, gramInfo, meaningCz]
// ----------------------------------------------------------------------------
const CURATED_PRONOUNS = [
  // idam (tento / toto)
  ['ayam', 'idam', 'tad-n', '1. pád j. č. (mužský)', 'tento (zde, bezprostředně přítomný)'],
  ['idam', 'idam', 'tad-n', '1./2. pád j. č. (střední)', 'toto (zde přítomné, tento svět)'],
  ['iyam', 'idam', 'tad-n', '1. pád j. č. (ženský)', 'tato'],
  ['imam', 'idam', 'tad-n', '2. pád j. č. (mužský)', 'tohoto'],
  ['imām', 'idam', 'tad-n', '2. pád j. č. (ženský)', 'tuto'],
  ['anena', 'idam', 'tad-n', '3. pád j. č. (muž./stř.)', 'tímto, skrze tohoto'],
  ['anayā', 'idam', 'tad-n', '3. pád j. č. (ženský)', 'touto'],
  ['asmai', 'idam', 'tad-n', '4. pád j. č. (muž./stř.)', 'tomuto'],
  ['asmāt', 'idam', 'tad-n', '5. pád j. č. (muž./stř.)', 'od tohoto, z tohoto'],
  ['asya', 'idam', 'tad-n', '6. pád j. č. (muž./stř.)', 'tohoto, jeho'],
  ['asyāḥ', 'idam', 'tad-n', '5./6. pád j. č. (ženský)', 'této, od této'],
  ['asmin', 'idam', 'tad-n', '7. pád j. č. (muž./stř.)', 'v tomto (např. dehino ’smin dehe — v tomto těle)'],
  ['asyām', 'idam', 'tad-n', '7. pád j. č. (ženský)', 'v této'],
  ['ime', 'idam', 'tad-n', '1. pád mn. č. (muž.) / 1./2. duál', 'tito / tyto dva'],
  ['imān', 'idam', 'tad-n', '2. pád mn. č. (mužský)', 'tyto'],
  ['imāni', 'idam', 'tad-n', '1./2. pád mn. č. (střední)', 'tato (všechna)'],
  ['ebhiḥ', 'idam', 'tad-n', '3. pád mn. č. (muž./stř.)', 'těmito'],
  ['ebhyaḥ', 'idam', 'tad-n', '4./5. pád mn. č. (muž./stř.)', 'těmto / od těchto'],
  ['eṣām', 'idam', 'tad-n', '6. pád mn. č. (muž./stř.)', 'těchto, jejich'],
  ['eṣu', 'idam', 'tad-n', '7. pád mn. č. (muž./stř.)', 'v těchto'],

  // etad (právě tento)
  ['eṣaḥ', 'etad', 'tad-n', '1. pád j. č. (mužský)', 'právě tento (v sandhi často eṣa)'],
  ['eṣa', 'etad', 'tad-n', '1. pád j. č. (mužský · sandhi)', 'právě tento (eṣaḥ před souhláskou)'],
  ['etat', 'etad', 'tad-n', '1./2. pád j. č. (střední)', 'právě toto'],
  ['etad', 'etad', 'tad-n', '1./2. pád j. č. (střední · sandhi)', 'právě toto (před znělou hláskou)'],
  ['eṣā', 'etad', 'tad-n', '1. pád j. č. (ženský)', 'právě tato'],
  ['etam', 'etad', 'tad-n', '2. pád j. č. (mužský)', 'právě tohoto'],
  ['etena', 'etad', 'tad-n', '3. pád j. č. (muž./stř.)', 'právě tímto'],
  ['etasmāt', 'etad', 'tad-n', '5. pád j. č. (muž./stř.)', 'právě z tohoto'],
  ['etasya', 'etad', 'tad-n', '6. pád j. č. (muž./stř.)', 'právě tohoto'],
  ['etasmin', 'etad', 'tad-n', '7. pád j. č. (muž./stř.)', 'právě v tomto'],
  ['ete', 'etad', 'tad-n', '1. pád mn. č. (mužský)', 'právě tito'],
  ['etāni', 'etad', 'tad-n', '1./2. pád mn. č. (střední)', 'právě tato'],
  ['eteṣām', 'etad', 'tad-n', '6. pád mn. č. (muž./stř.)', 'právě těchto'],

  // tad — mužský i ženský rod (rozlišujeme krátké tam = muž. „jej“ vs. dlouhé tām = žen. „ji“)
  ['sa', 'tad', 'tad-n', '1. pád j. č. (mužský · sandhi)', 'on, ten (saḥ ztrácí visargu před souhláskou)'],
  ['saḥ', 'tad', 'tad-n', '1. pád j. č. (mužský)', 'on, ten (často so ’ham = saḥ + aham)'],
  ['tam', 'tad', 'tad-n', '2. pád j. č. (mužský)', 'jej, jeho, toho (při dlouhém tām ženský rod: ji, tu)'],
  ['tān', 'tad', 'tad-n', '2. pád mn. č. (mužský)', 'je, ty (mužský rod)'],
  ['tau', 'tad', 'tad-n', '1./2. pád duálu (mužský)', 'ti dva, ty dva'],
  ['tayoḥ', 'tad', 'tad-n', '6./7. pád duálu', 'těch dvou / v těch dvou (v sandhi tayor)'],
  ['tac', 'tad', 'tad-n', '1./2. pád j. č. (střední · sandhi)', 'to, ono (tat před c/ch)'],
  ['enam', 'idam / etad', 'tad-n', '2. pád j. č. (mužský)', 'jej, tohoto (enklitický akuzativ)'],
  ['sā', 'tad', 'tad-n', '1. pád j. č. (ženský)', 'ona, ta'],
  ['tām', 'tad', 'tad-n', '2. pád j. č. (ženský)', 'ji, tu (s dlouhým ā; krátké tam/taṃ je muž. „jej, toho“ )'],
  ['tā', 'tad', 'tad-n', '1./2. pád mn. č. (ženský · sandhi)', 'ony, ty (tāḥ před znělou hláskou)'],
  ['yac', 'yad', 'tad-n', '1./2. pád j. č. (střední · sandhi)', 'které, jež, co (yat před c/ch)'],
  ['kiñcit', 'kim + cit', 'tad-n', 'neurčité zájmeno (střední)', 'něco, cokoliv, jakkoliv málo'],
  ['kiñcid', 'kim + cit', 'tad-n', 'neurčité zájmeno (sandhi)', 'něco, cokoliv (před znělou hláskou)'],
  ['kaścit', 'kaḥ + cit', 'tad-n', 'neurčité zájmeno (mužský)', 'někdo, kdokoliv, některý'],
  ['kaścid', 'kaḥ + cit', 'tad-n', 'neurčité zájmeno (sandhi)', 'někdo, kdokoliv (před znělou hláskou)'],
  ['pañca', 'pañcan', 'tad-n', 'číslovka', 'pět (např. pañca bhūtāni — pět živlů)'],
  ['ekam', 'eka', 'a-n', '1./2. pád j. č. (stř./muž.)', 'jedno, jediného, nedvojného'],
  ['ekaḥ', 'eka', 'a-m', '1. pád j. č. (mužský)', 'jeden, jediný (v sandhi eko)'],
  ['ekā', 'eka', 'aa-f', '1. pád j. č. (ženský)', 'jedna, jediná'],
  ['ekasmin', 'eka', 'a-m', '7. pád j. č. (muž./stř.)', 'v jednom, v jediném'],
  ['ekasyām', 'eka', 'aa-f', '7. pád j. č. (ženský)', 'v jedné, v jediné'],
  ['svasmin', 'sva', 'a-m', '7. pád j. č. (muž./stř.)', 've svém vlastním, v sobě'],
  ['svasmāt', 'sva', 'a-m', '5. pád j. č. (muž./stř.)', 'ze svého vlastního, od sebe'],
  ['parasmāt', 'para', 'a-m', '5. pád j. č. (muž./stř.)', 'od Nejvyššího, z vyššího'],
  ['sarvasmāt', 'sarva', 'tad-n', '5. pád j. č. (muž./stř.)', 'ode všeho, ze všeho'],
  ['kaścana', 'kaḥ + cana', 'tad-n', 'neurčité zájmeno (mužský)', 'někdo, kdokoliv (na kaścana = nikdo)'],
  ['kasyacit', 'kasya + cit', 'tad-n', '6. pád j. č. (neurčité)', 'něčí, někoho (v sandhi kasyacid)'],
  ['kasyacid', 'kasya + cit', 'tad-n', '6. pád j. č. (sandhi)', 'něčí, někoho'],
  ['kenacit', 'kena + cit', 'tad-n', '3. pád j. č. (neurčité)', 'někým, něčím (na kenacit = nikým)'],
  ['kācid', 'kā + cit', 'tad-n', '1. pád j. č. žen. (neurčité)', 'některá, jakási'],
  ['dvau', 'dvi', 'tad-n', '1./2. pád duálu (mužský)', 'dva'],
  ['dvayoḥ', 'dvi', 'tad-n', '6./7. pád duálu', 'dvou / ve dvou (v sandhi dvayor)'],
  ['ubhe', 'ubha', 'tad-n', '1./2. pád duálu (stř./žen.)', 'obě, obojí'],
  ['ubhau', 'ubha', 'tad-n', '1./2. pád duálu (mužský)', 'oba'],
  ['triṣu', 'tri', 'tad-n', '7. pád mn. č.', 've třech (např. triṣu lokeṣu / avasthāsu)'],
  ['catvāraḥ', 'catur', 'tad-n', '1. pád mn. č. (mužský)', 'čtyři (v sandhi catvāro)'],
  ['etau', 'etad', 'tad-n', '1./2. pád duálu (mužský)', 'právě tito dva'],
  ['etaiḥ', 'etad', 'tad-n', '3. pád mn. č. (muž./stř.)', 'právě těmito'],
  ['etasyām', 'etad', 'tad-n', '7. pád j. č. (ženský)', 'právě v této'],
  ['anayoḥ', 'idam', 'tad-n', '6./7. pád duálu', 'těchto dvou / v těchto dvou'],
  ['asau', 'adas', 'tad-n', '1. pád j. č. (muž./žen.)', 'onen, tamten, ona (v sandhi sāv)'],
  ['adaḥ', 'adas', 'tad-n', '1./2. pád j. č. (střední)', 'ono, tamto (pūrṇam adaḥ = Ono je plnost!)'],
  ['amī', 'adas', 'tad-n', '1. pád mn. č. (mužský)', 'oni, tamti'],
  ['amum', 'adas', 'tad-n', '2. pád j. č. (mužský)', 'onoho, tamtoho'],
  ['amuṣya', 'adas', 'tad-n', '6. pád j. č. (muž./stř.)', 'onoho, tamtoho'],
  ['tāvān', 'tāvat', 'vat-m', '1. pád j. č. (mužský)', 'tak veliký, tolika rozměrů'],
  ['yāvān', 'yāvat', 'vat-m', '1. pád j. č. (mužský)', 'jak veliký, jak dalece'],
  // anya (jiný, odlišný) — zabraňuje záměně anyad za optativ od √an!
  ['anyat', 'anya', 'tad-n', '1./2. pád j. č. (střední)', 'jiné, něco jiného, odlišné'],
  ['anyad', 'anya', 'tad-n', '1./2. pád j. č. (střední · sandhi)', 'jiné, něco jiného (před znělou hláskou)'],
  ['anyaḥ', 'anya', 'tad-n', '1. pád j. č. (mužský)', 'jiný, někdo jiný, odlišný (v sandhi anyo)'],
  ['anyā', 'anya', 'tad-n', '1. pád j. č. (ženský)', 'jiná, odlišná'],
  ['anyam', 'anya', 'tad-n', '2. pád j. č. (mužský)', 'jiného'],
  ['anyena', 'anya', 'tad-n', '3. pád j. č. (muž./stř.)', 'jiným, skrze jiného'],
  ['anyasmāt', 'anya', 'tad-n', '5. pád j. č. (muž./stř.)', 'od jiného, kromě jiného'],
  ['anyasya', 'anya', 'tad-n', '6. pád j. č. (muž./stř.)', 'jiného'],
  ['anyasmin', 'anya', 'tad-n', '7. pád j. č. (muž./stř.)', 'v jiném'],
  ['anye', 'anya', 'tad-n', '1. pád mn. č. (mužský)', 'jiní, ostatní'],
  ['anyāni', 'anya', 'tad-n', '1./2. pád mn. č. (střední)', 'jiná, ostatní'],
  ['eteṣu', 'etad', 'tad-n', '7. pád mn. č. (muž./stř.)', 'právě v těchto'],
  ['etayoḥ', 'etad', 'tad-n', '6./7. pád duálu', 'právě těchto dvou / v těchto dvou'],
  ['kiṃcid', 'kim + cit', 'tad-n', 'neurčité zájmeno (střední)', 'něco, cokoliv, jakkoliv málo'],
  ['kiñcin', 'kim + cit', 'tad-n', 'neurčité zájmeno (sandhi)', 'něco, cokoliv (před n/m)'],
  ['kīdṛśa', 'kīdṛśa', 'a-m', 'tázací příd. jm.', 'jaký? jakého druhu?'],
  ['tayā', 'tad', 'tad-n', '3. pád j. č. (ženský)', 'jí, tou'],
  ['tasyai', 'tad', 'tad-n', '4. pád j. č. (ženský)', 'jí, té'],
  ['tasyāḥ', 'tad', 'tad-n', '5./6. pád j. č. (ženský)', 'od ní / její, té'],
  ['tasyām', 'tad', 'tad-n', '7. pád j. č. (ženský)', 'v ní, v té'],
  ['tāḥ', 'tad', 'tad-n', '1./2. pád mn. č. (ženský)', 'ony, ty'],
  ['tābhiḥ', 'tad', 'tad-n', '3. pád mn. č. (ženský)', 'jimi, těmi (ž. · česky 7. p. mn. č.)'],
  ['tābhyaḥ', 'tad', 'tad-n', '4./5. pád mn. č. (ženský)', 'jim, těm / od nich (ž. · česky 3./2. p. mn. č.)'],
  ['tāsām', 'tad', 'tad-n', '6. pád mn. č. (ženský)', 'jich, těch (ž. · česky 2. p. mn. č.)'],
  ['tāsu', 'tad', 'tad-n', '7. pád mn. č. (ženský)', 'v nich, v těch (ž. · česky 6. p. mn. č.)'],
  ['yābhiḥ', 'yad', 'tad-n', '3. pád mn. č. (ženský)', 'kterými, jimiž (ž. · česky 7. p. mn. č.)'],
  ['yāsām', 'yad', 'tad-n', '6. pád mn. č. (ženský)', 'kterých, jejichž (ž. · česky 2. p. mn. č.)'],
  ['yāsu', 'yad', 'tad-n', '7. pád mn. č. (ženský)', 've kterých, v nichž (ž. · česky 6. p. mn. č.)'],
  ['ābhiḥ', 'idam', 'tad-n', '3. pád mn. č. (ženský)', 'těmito (ž. · česky 7. p. mn. č.)'],
  ['etābhiḥ', 'etad', 'tad-n', '3. pád mn. č. (ženský)', 'právě těmito (ž. · česky 7. p. mn. č.)'],

  // yad (který / jenž)
  ['yaḥ', 'yad', 'tad-n', '1. pád j. č. (mužský)', 'který, jenž, kdo (v sandhi často yo)'],
  ['yat', 'yad', 'tad-n', '1./2. pád j. č. (střední)', 'které, jež, co; spojka „že / poněvadž“'],
  ['yad', 'yad', 'tad-n', '1./2. pád j. č. (střední · sandhi)', 'které, jež, co'],
  ['yā', 'yad', 'tad-n', '1. pád j. č. (ženský)', 'která, jež'],
  ['yam', 'yad', 'tad-n', '2. pád j. č. (mužský)', 'kterého, jehož'],
  ['yena', 'yad', 'tad-n', '3. pád j. č. (muž./stř.)', 'kterým, jímž, skrze nějž'],
  ['yasmai', 'yad', 'tad-n', '4. pád j. č. (muž./stř.)', 'kterému, jemuž'],
  ['yasmāt', 'yad', 'tad-n', '5. pád j. č. (muž./stř.)', 'ze kterého, od něhož; poněvadž'],
  ['yasya', 'yad', 'tad-n', '6. pád j. č. (muž./stř.)', 'kterého, jehož'],
  ['yasmin', 'yad', 'tad-n', '7. pád j. č. (muž./stř.)', 've kterém, v němž'],
  ['ye', 'yad', 'tad-n', '1. pád mn. č. (mužský)', 'kteří, již'],
  ['yān', 'yad', 'tad-n', '2. pád mn. č. (mužský)', 'které, jež'],
  ['yāni', 'yad', 'tad-n', '1./2. pád mn. č. (střední)', 'která, jež'],
  ['yaiḥ', 'yad', 'tad-n', '3. pád mn. č. (muž./stř.)', 'kterými, jimiž'],
  ['yeṣām', 'yad', 'tad-n', '6. pád mn. č. (muž./stř.)', 'kterých, jejichž'],
  ['yeṣu', 'yad', 'tad-n', '7. pád mn. č. (muž./stř.)', 've kterých, v nichž'],

  // kim (kdo / co / jaký)
  ['kaḥ', 'kim', 'tad-n', '1. pád j. č. (mužský)', 'kdo? jaký? (v sandhi ko)'],
  ['kim', 'kim', 'tad-n', '1./2. pád j. č. (střední)', 'co? jaký? zda? (tázací částice)'],
  ['kā', 'kim', 'tad-n', '1. pád j. č. (ženský)', 'která? jaká?'],
  ['kam', 'kim', 'tad-n', '2. pád j. č. (mužský)', 'koho?'],
  ['kena', 'kim', 'tad-n', '3. pád j. č. (muž./stř.)', 'kým? čím? (Kena-upanišad!)'],
  ['kasmai', 'kim', 'tad-n', '4. pád j. č. (muž./stř.)', 'komu?'],
  ['kasmāt', 'kim', 'tad-n', '5. pád j. č. (muž./stř.)', 'z čeho? proč?'],
  ['kasya', 'kim', 'tad-n', '6. pád j. č. (muž./stř.)', 'čí? koho?'],
  ['kasmin', 'kim', 'tad-n', '7. pád j. č. (muž./stř.)', 'v kom? v čem?'],
  ['ke', 'kim', 'tad-n', '1. pád mn. č. (mužský)', 'kdo (mn. č.)? kteří?'],
  ['keṣām', 'kim', 'tad-n', '6. pád mn. č. (muž./stř.)', 'kterých? čích?'],

  // sarva (všechen / vše)
  ['sarvaḥ', 'sarva', 'tad-n', '1. pád j. č. (mužský)', 'všechen, celý, každý'],
  ['sarvam', 'sarva', 'tad-n', '1./2. pád j. č. (stř./muž.)', 'vše, všechno, celé (sarvaṃ khalv idaṃ brahma)'],
  ['sarvā', 'sarva', 'tad-n', '1. pád j. č. (ženský)', 'všechna, celá'],
  ['sarve', 'sarva', 'tad-n', '1. pád mn. č. (mužský)', 'všichni'],
  ['sarvāṇi', 'sarva', 'tad-n', '1./2. pád mn. č. (střední)', 'všechna, všechny věci'],
  ['sarvasya', 'sarva', 'tad-n', '6. pád j. č. (muž./stř.)', 'všeho, každého'],
  ['sarvasmin', 'sarva', 'tad-n', '7. pád j. č. (muž./stř.)', 've všem'],
  ['sarveṣām', 'sarva', 'tad-n', '6. pád mn. č. (muž./stř.)', 'všech'],
  ['sarveṣu', 'sarva', 'tad-n', '7. pád mn. č. (muž./stř.)', 've všech'],
  ['sarvaiḥ', 'sarva', 'tad-n', '3. pád mn. č. (muž./stř.)', 'všemi'],
];

// ----------------------------------------------------------------------------
// 4. Neohebné výrazy (Avyaya — příslovce, spojky, částice)
// ----------------------------------------------------------------------------
const CURATED_INDECLINABLES = [
  ['eva', 'zdůrazňovací částice (avyaya)', 'právě, jedině, vskutku, výhradně (klíčová částice vymezení v advaitě)'],
  ['iti', 'citační částice (avyaya)', 'tak, takto (uzavírá přímou řeč, citaci šruti či myšlenku)'],
  ['api', 'příslovečná částice (avyaya)', 'také, i, ba i, ačkoliv'],
  ['ca', 'spojka (avyaya)', 'a, i (stojí za spojovaným slovem)'],
  ['tu', 'odporovací částice (avyaya)', 'avšak, však, naproti tomu'],
  ['hi', 'důvodová částice (avyaya)', 'neboť, zajisté, vždyť'],
  ['vā', 'vylučovací spojka (avyaya)', 'nebo, či, buď'],
  ['na', 'zápor (avyaya)', 'ne, nikoli (neti neti = na iti, na iti)'],
  ['mā', 'zákazová částice (avyaya)', 'kéž ne, nechť ne (zákaz s rozkazovacím/aoristem)'],
  ['atha', 'úvodní částice (avyaya)', 'nyní, potom, tedy (slavnostní začátek — athāto brahmajijñāsā)'],
  ['ataḥ', 'příslovce (avyaya)', 'proto, z toho důvodu, odtud'],
  ['tataḥ', 'příslovce (avyaya)', 'potom, odtud, z toho'],
  ['tatra', 'příslovce místa (avyaya)', 'tam, v tom, v tomto případě'],
  ['yatra', 'vztažné příslovce (avyaya)', 'kde, v čem, tam kde'],
  ['atra', 'příslovce místa (avyaya)', 'zde, v tomto případě, na tomto místě'],
  ['iha', 'příslovce místa (avyaya)', 'zde, v tomto světě, v tomto životě'],
  ['kutra', 'tázací příslovce (avyaya)', 'kde? kam?'],
  ['tathā', 'příslovce způsobu (avyaya)', 'tak, stejně tak, rovněž'],
  ['yathā', 'vztažné příslovce (avyaya)', 'jako, jak, podobně jako (často ve dvojici yathā … tathā)'],
  ['tathāpi', 'spojka (avyaya)', 'a přece, nicméně, i přesto (tathā + api)'],
  ['yadi', 'podmínková spojka (avyaya)', 'jestliže, pokud, kdyby'],
  ['cet', 'podmínková částice (avyaya)', 'jestliže, pakliže (stojí za slovem v bhāṣyi — na cet)'],
  ['tarhi', 'důsledková spojka (avyaya)', 'pak tedy, v tom případě'],
  ['katham', 'tázací příslovce (avyaya)', 'jak? jakým způsobem?'],
  ['kutaḥ', 'tázací příslovce (avyaya)', 'odkud? proč? jak by vůbec?'],
  ['sadā', 'příslovce času (avyaya)', 'vždy, neustále, po všechny časy'],
  ['sarvadā', 'příslovce času (avyaya)', 'vždy, za všech okolností'],
  ['sarvatra', 'příslovce místa (avyaya)', 'všude, ve všech věcech'],
  ['yadā', 'vztažné příslovce času (avyaya)', 'když, kdykoliv'],
  ['tadā', 'příslovce času (avyaya)', 'tehdy, v ten čas'],
  ['kadā', 'tázací příslovce času (avyaya)', 'kdy?'],
  ['punar', 'příslovce (avyaya)', 'znovu, opět, naproti tomu (punaḥ v sandhi)'],
  ['punaḥ', 'příslovce (avyaya)', 'znovu, opět, naproti tomu'],
  ['iva', 'srovnávací částice (avyaya)', 'jako, jakoby (zdánlivá podobnost)'],
  ['khalu', 'zdůrazňovací částice (avyaya)', 'zajisté, vskutku, věru (sarvaṃ khalv idaṃ brahma)'],
  ['nanu', 'diskusní částice (avyaya)', 'cožpak ne? avšak… (typicky uvozuje námitku pūrvapakṣy v Šankarově bhāṣyi)'],
  ['vinā', 'předložka/příslovce (avyaya)', 'bez (pojí se s 2., 3. nebo 5. pádem)'],
  ['saha', 'předložka/příslovce (avyaya)', 'spolu s (pojí se s 3. pádem)'],
  ['bahiḥ', 'příslovce (avyaya)', 'vně, venku'],
  ['antaḥ', 'příslovce (avyaya)', 'uvnitř, v nitru'],
  ['ūrdhvam', 'příslovce (avyaya)', 'vzhůru, nad, po'],
  ['adhaḥ', 'příslovce (avyaya)', 'dole, pod'],
  ['pūrvam', 'příslovce (avyaya)', 'dříve, předtím'],
  ['paścāt', 'příslovce (avyaya)', 'poté, později, vzadu'],
  ['mithyā', 'příslovce (avyaya)', 'klamně, zdánlivě, neskutečně (jagan mithyā)'],
  ['mṛṣā', 'příslovce (avyaya)', 'marně, klamně, neskutečně'],
  ['svayam', 'příslovce (avyaya)', 'sám od sebe, vlastním světlem (svayamprakāśa)'],
  ['sākṣāt', 'příslovce (avyaya)', 'přímo, bezprostředně, tváří v tvář'],
  ['kevalam', 'příslovce (avyaya)', 'pouze, jedině, výhradně'],
  ['evam', 'příslovce (avyaya)', 'takto, tímto způsobem'],
  ['namaḥ', 'zvolání (avyaya)', 'klaním se, pocta, pozdrav (pojí se se 4. pádem)'],
  ['oṃ', 'posvátná slabika (praṇava)', 'Óm — nejvyšší zvukový symbol (pratīka) Brahman'],
  ['om', 'posvátná slabika (praṇava)', 'Óm — nejvyšší zvukový symbol (pratīka) Brahman'],
  ['nityam', 'příslovce (avyaya)', 'věčně, neustále, vždy'],
  ['satatam', 'příslovce (avyaya)', 'ustavičně, bez přestání'],
  // Další nejčastější částice, příslovce, oslovení a sandhi spojení v 48 knihách
  ['idānīm', 'příslovce času (avyaya)', 'nyní, právě teď, v tuto chvíli (často atha idānīm)'],
  ['adhunā', 'příslovce času (avyaya)', 'nyní, právě nyní, v současné chvíli'],
  ['vai', 'zdůrazňovací částice (avyaya)', 'vskutku, zajisté, věru (velmi častá v upanišadách)'],
  ['ha', 'vyprávěcí částice (avyaya)', 'vskutku, kdysi, zajisté (často ha uvāca → hovāca)'],
  ['he', 'oslovovací částice (avyaya)', 'ó! hej! (oslovení žáka či božstva)'],
  ['nu', 'tázací/zdůrazňovací částice (avyaya)', 'nuže, pak tedy, snad, zdali'],
  ['aho', 'zvolání (avyaya)', 'ach! ó! jak podivuhodné!'],
  ['pi', 'částice (sandhi ’pi = api)', 'také, i, dokonce, byť jen (po -e/-o s avagrahou)'],
  ['py', 'částice (yaṇ-sandhi api → ’py)', 'také, i, dokonce (api před samohláskou)'],
  ['hy', 'částice (yaṇ-sandhi hi → hy)', 'neboť, zajisté, vždyť (hi před samohláskou)'],
  ['tv', 'částice (yaṇ-sandhi tu → tv)', 'avšak, však, naproti tomu (tu před samohláskou)'],
  ['ham', 'zájmeno (sandhi ’ham = aham)', 'já (aham po -o/-e s avagrahou, např. so ’ham)'],
  ['sti', 'sloveso (sandhi ’sti = asti)', 'je, jest, existuje (3. os. j. č. od √as po -o/-e)'],
  ['tato', 'příslovce (sandhi tataḥ → tato)', 'potom, odtud, z toho důvodu'],
  ['cen', 'spojka (sandhi cet → cen)', 'jestliže, pakliže (cet před n/m)'],
  ['tasmān', 'zájmeno (sandhi tasmāt → tasmān)', 'proto, z toho důvodu (5. pád od tad před n/m)'],
  ['athavā', 'spojka (avyaya)', 'anebo, či spíše, jinak řečeno (atha + vā)'],
  ['pṛthak', 'příslovce (avyaya)', 'odděleně, zvlášť, samostatně'],
  ['samyak', 'příslovce (avyaya)', 'správně, úplně, dokonale (v sandhi samyag)'],
  ['samyag', 'příslovce (sandhi samyak → samyag)', 'správně, úplně, dokonale'],
  ['prāk', 'příslovce / předložka (avyaya)', 'dříve, před, předtím (s 5. pádem; v sandhi prāg)'],
  ['prāg', 'příslovce (sandhi prāk → prāg)', 'dříve, před, předtím (s 5. pádem)'],
  ['tāvat', 'příslovce (avyaya)', 'potud, natolik, zatím, nejprve (v sandhi tāvad)'],
  ['tāvad', 'příslovce (sandhi tāvat → tāvad)', 'potud, natolik, zatím, nejprve'],
  ['yāvat', 'příslovce (avyaya)', 'dokud, pokud, až po (v sandhi yāvad / yāvan)'],
  ['yāvad', 'příslovce (sandhi yāvat → yāvad)', 'dokud, pokud, až po'],
  ['yāvan', 'příslovce (sandhi yāvat → yāvan)', 'dokud, pokud (před n/m)'],
  ['etāvad', 'příslovce / zájmeno (avyaya)', 'tolik, až potud, právě tolik'],
  ['bhūyaḥ', 'příslovce (avyaya)', 'znovu, opět, ještě více (v sandhi bhūyo)'],
  ['bhūyo', 'příslovce (sandhi bhūyaḥ → bhūyo)', 'znovu, opět, ještě více'],
  ['ittham', 'příslovce (avyaya)', 'takto, tímto způsobem'],
  ['ciram', 'příslovce (avyaya)', 'dlouho, po dlouhou dobu'],
  ['śanaiḥ', 'příslovce (avyaya)', 'pomalu, pozvolna, tiše'],
  ['kvacit', 'příslovce (avyaya)', 'někde, kdykoliv, někdy (na kvacit = nikde)'],
  ['kiñca', 'spojka (kim + ca)', 'a nadto, kromě toho, ba co víc'],
  // Nejčastější dvoudílná sandhi spojení v upanišadách a bhāṣyích
  ['hovāca', 'sandhi spojení (ha + uvāca)', 'vskutku pravil, tehdy řekl (ha + 3. j. č. perfektum √vac)'],
  ['nāsti', 'sandhi spojení (na + asti)', 'není, neexistuje (zápor na + 3. j. č. přít. √as)'],
  ['naiva', 'sandhi spojení (na + eva)', 'vůbec ne, nikoli, zajisté ne (na + eva)'],
  ['caiva', 'sandhi spojení (ca + eva)', 'a právě, a vskutku, a rovněž (ca + eva)'],
  ['ceti', 'sandhi spojení (ca + iti)', 'a takto, a toť vše (ca + iti)'],
  ['cāpi', 'sandhi spojení (ca + api)', 'a také, a rovněž (ca + api)'],
  ['tathaiva', 'sandhi spojení (tathā + eva)', 'právě tak, stejně tak (tathā + eva)'],
  ['neti', 'sandhi spojení (na + iti)', 'nikoli takto, „ne toto“ (na + iti — slavné neti neti!)'],
  ['nāpi', 'sandhi spojení (na + api)', 'ani, a ani ne (na + api)'],
  ['nāham', 'sandhi spojení (na + aham)', 'já ne / já nejsem (na + aham)'],
  ['evāyam', 'sandhi spojení (eva + ayam)', 'právě tento (eva + ayam)'],
  ['evedam', 'sandhi spojení (eva + idam)', 'právě toto (eva + idam)'],
  ['cāyam', 'sandhi spojení (ca + ayam)', 'a tento (ca + ayam)'],
  ['nānyat', 'sandhi spojení (na + anyat)', 'nic jiného, ne jiné (na + anyat)'],
  ['nānyad', 'sandhi spojení (na + anyat)', 'nic jiného, ne jiné (na + anyat před znělou)'],
  ['nānyaḥ', 'sandhi spojení (na + anyaḥ)', 'žádný jiný, nikdo jiný (na + anyaḥ)'],
  ['nānyo', 'sandhi spojení (na + anyaḥ)', 'žádný jiný, nikdo jiný (na + anyaḥ před znělou)'],
  ['nāyam', 'sandhi spojení (na + ayam)', 'tento není / nikoli tento (na + ayam)'],
  ['nainam', 'sandhi spojení (na + enam)', 'jej ne / tohoto ne (na + enam, např. BG 2.23)'],
  ['hainam', 'sandhi spojení (ha + enam)', 'vskutku jej (ha + enam)'],
  ['hīdam', 'sandhi spojení (hi + idam)', 'neboť toto (hi + idam)'],
  ['brahmeti', 'sandhi spojení (brahma + iti)', '„Brahman“ — takto (brahma + citační iti)'],
  ['brahmety', 'sandhi spojení (brahma + iti)', '„Brahman“ — takto (před samohláskou)'],
  ['asmīti', 'sandhi spojení (asmi + iti)', '„jsem“ — takto (1. j. č. √as + citační iti)'],
  // Nepravidelná klíčová souhlásková jména a příčestí ve stovkách výskytů
  ['jagat', 'podst. jm. (stř. -at)', 'svět, vesmír (dosl. „to, co se ustavičně pohybuje a mění“, √gam)'],
  ['jagad', 'podst. jm. (sandhi jagat → jagad)', 'svět, vesmír (znělé sandhi před samohláskou či znělou souhláskou)'],
  ['vāk', 'podst. jm. (žen. -c)', 'řeč, slovo, hlas (1. pád j. č. od vāc; v sandhi vāg)'],
  ['vāg', 'podst. jm. (sandhi vāk → vāg)', 'řeč, slovo, hlas (1. pád j. č. od vāc před znělou hláskou)'],
  ['vācā', 'podst. jm. (3. pád žen. od vāc)', 'řečí, slovem'],
  ['vācaḥ', 'podst. jm. (5./6. j. / 1./2. mn. od vāc)', 'řeči, slova, slov'],
  ['san', 'příčestí přít. (1. pád muž. od sat · √as)', 'jsoucí, jsouce, jsa (od kořene √as „být“)'],
  ['vidvān', 'příčestí / podst. jm. (1. pád muž. · √vid)', 'vědoucí, znalec, mudrc (ten, kdo poznal Brahman)'],
  ['pumān', 'podst. jm. (1. pád muž. od puṃs)', 'člověk, duch, puruṣa, vědomá bytost'],
  ['puṃsaḥ', 'podst. jm. (5./6. j. / 2. mn. od puṃs)', 'člověka, bytosti (od puṃs)'],
  ['hṛdi', 'podst. jm. (7. pád j. č. od hṛd)', 'v srdci, v nejhlubším nitru bytosti'],
  ['diśaḥ', 'podst. jm. (1./2. mn. / 5./6. j. od diś)', 'světové strany, směry (v sandhi diśo)'],
  ['diśo', 'podst. jm. (sandhi diśaḥ → diśo)', 'světové strany, směry'],
  ['virāṭ', 'podst. jm. (muž. -j)', 'Virāṭ — kosmické hrubé tělo vesmíru (souhrn všech hrubých těl)'],
  ['jāgrat', 'příčestí / podst. jm. (stř.)', 'bdělý stav vědomí (první ze tří stavů vědomí v Māṇḍūkyi)'],
  ['dhīḥ', 'podst. jm. (1. pád žen. od dhī)', 'intelekt, moudrost, rozlišující mysl'],
  ['dhiyaḥ', 'podst. jm. (5./6. j. / 1./2. mn. od dhī)', 'intelektu, moudrosti, myšlenek (od dhī)'],
  ['mahābāho', 'oslovení (8. pád muž. bahuvrīhi)', 'ó velkopažý! (čestné oslovení Ardžuny v Bhagavadgítě)'],
  ['pārtha', 'oslovení (8. pád muž.)', 'ó Pártho! (synu Pṛthy/Kuntí — čestné oslovení Ardžuny v Bhagavadgítě)'],
  ['khalv', 'částice (yaṇ-sandhi khalu → khalv)', 'zajisté, vskutku, věru (např. sarvaṃ khalv idaṃ brahma)'],
  ['pṛthag', 'příslovce (sandhi pṛthak → pṛthag)', 'odděleně, zvlášť, samostatně'],
  ['tasyaiva', 'sandhi spojení (tasya + eva)', 'právě jeho, právě toho (6. pád tad + eva)'],
  ['evāsya', 'sandhi spojení (eva + asya)', 'právě jeho, právě tohoto (eva + asya)'],
  ['eveti', 'sandhi spojení (eva + iti)', '„právě tak“ (eva + citační iti)'],
  ['vāpi', 'sandhi spojení (vā + api)', 'anebo také, či dokonce (vā + api)'],
  ['kintu', 'spojka (kim + tu)', 'avšak, nýbrž, ale'],
  ['kiñcana', 'neurčité zájmeno (kim + cana)', 'cokoliv, cokoliv vůbec (na kiñcana = vůbec nic)'],
  ['kadācid', 'příslovce (avyaya)', 'někdy, kdykoliv (na kadācid = nikdy)'],
  ['bahudhā', 'příslovce (avyaya)', 'mnohým způsobem, rozmanitě, mnohonásobně'],
  ['dve', 'číslovka (stř./žen. duál)', 'dvě, dvoje (např. dve vidye, dve niṣṭhe)'],
  ['svāhā', 'obětní zvolání (avyaya)', 'sváhá! (posvátné zvolání při védské oběti ohni)'],
  ['are', 'oslovovací částice (avyaya)', 'ó milý/milá! (důvěrné oslovení v upanišadách, např. na vā are…)'],
  ['ādau', 'podst. jm. (7. pád j. č. od ādi)', 'na počátku, nejprve, na začátku'],
  ['smin', 'zájmeno (sandhi ’smin = asmin)', 'v tomto (asmin po -o/-e s avagrahou)'],
  ['smi', 'sloveso (sandhi ’smi = asmi)', 'jsem (1. os. j. č. √as po -o/-e s avagrahou, např. brahmāsmi)'],
  ['si', 'sloveso (sandhi ’si = asi)', 'jsi (2. os. j. č. √as po -o/-e s avagrahou)'],
  ['stu', 'sloveso (sandhi ’stu = astu)', 'nechť je! budiž! (3. os. j. č. imperativ √as po -o/-e)'],
  ['tra', 'příslovce (sandhi ’tra = atra)', 'zde, v tomto případě (atra po -o/-e s avagrahou)'],
  ['bhūya', 'příslovce (sandhi bhūyaḥ → bhūya)', 'znovu, opět, ještě více'],
  // 2. kolo auditu celého webu (častá příslovce, oslovení, -us/-is kmeny a nepravidelné tvary)
  ['cakṣuḥ', 'podst. jm. (1./2. j. č. stř. -us)', 'oko, smysl zraku (v sandhi cakṣur)'],
  ['cakṣur', 'podst. jm. (sandhi cakṣuḥ → cakṣur)', 'oko, smysl zraku'],
  ['āyuḥ', 'podst. jm. (1./2. j. č. stř. -us)', 'život, délka života, životní síla (v sandhi āyur)'],
  ['āyur', 'podst. jm. (sandhi āyuḥ → āyur)', 'život, délka života, životní síla'],
  ['arciḥ', 'podst. jm. (1./2. j. č. stř. -is)', 'plamen, zář, paprsek světla (cesta světla arci-mārga)'],
  ['dṛk', 'podst. jm. (1. pád žen. od dṛś · √dṛś)', 'vidění, zrak, čisté pozorující Vědomí (Dṛg-dṛśya-viveka!)'],
  ['mūrdhā', 'podst. jm. (1. pád muž. od mūrdhan)', 'hlava, temeno, vrchol'],
  ['vāci', 'podst. jm. (7. pád j. č. od vāc)', 'v řeči, ve slově'],
  ['vāṅ', 'podst. jm. (sandhi vāk → vāṅ)', 'řeč, slovo (před nosovkou, např. vāṅ-manas)'],
  ['divi', 'podst. jm. (7. pád j. č. od div)', 'na nebi, v nebeské sféře'],
  ['divaḥ', 'podst. jm. (5./6. j. č. od div)', 'z nebe, nebe'],
  ['apsu', 'podst. jm. (7. pád mn. č. od ap)', 've vodách'],
  ['adbhyaḥ', 'podst. jm. (4./5. pád mn. č. od ap)', 'z vod, vodám'],
  ['bhūḥ', 'podst. jm. (vyāhṛti) / sloveso (mā bhūḥ)', 'země; první posvátná slabika (bhūr bhuvaḥ svaḥ) · se zákazovým „mā“: nebuď! (√bhū)'],
  ['bhūr', 'sandhi (bhūḥ → bhūr)', 'země (bhūr bhuvaḥ svaḥ) · se zákazovým „mā“: nebuď! (injunktiv aoristu √bhū)'],
  ['mṛdo', 'podst. jm. (5./6. j. č. od mṛd)', 'z hlíny, hlíny (klasický příklad příčiny a účinku v Chāndogyi 6.1)'],
  ['nṛṇām', 'podst. jm. (6. pád mn. č. od nṛ)', 'lidí, mužů, smrtelníků'],
  ['rājño', 'podst. jm. (5./6. j. č. od rājan)', 'krále, vládce'],
  ['samrāṭ', 'podst. jm. (1. pád muž. od samrāj)', 'svrchovaný vládce, císař (v sandhi samrāḍ)'],
  ['samrāḍ', 'podst. jm. (sandhi samrāṭ → samrāḍ)', 'svrchovaný vládce, císař'],
  ['sampat', 'podst. jm. (1. pád žen. od sampad)', 'poklad, bohatství, souhrn ctností (daivī sampat)'],
  ['dhī', 'podst. jm. (kmen / 1. pád žen.)', 'intelekt, rozlišující moudrost, myšlenka (v Gāyatrī)'],
  ['dhiyā', 'podst. jm. (3. pád j. č. od dhī)', 'intelektem, moudrostí, čistým vhledem'],
  ['jñaḥ', 'příd. / podst. jm. (√jñā)', 'znající, vědoucí, svědek (často v kṣetrajñaḥ / sarvajñaḥ)'],
  ['jyāyān', 'příd. jm. (2. stupeň, 1. j. muž.)', 'větší, nadřazenější, vznešenější'],
  ['śreyān', 'příd. jm. (2. stupeň, 1. j. muž.)', 'lepší, vznešenější, blahodárnější'],
  ['bhūyān', 'příd. jm. (2. stupeň, 1. j. muž.)', 'větší, hojnější, bohatší'],
  ['dhīmān', 'příd. jm. (1. j. muž. od dhīmat)', 'moudrý, prozíravý, obdařený rozlišujícím intelektem'],
  ['anyatra', 'příslovce místa (avyaya)', 'jinde, mimo, kromě (např. anyatra ātmajñānāt)'],
  ['dvidhā', 'příslovce (avyaya)', 'dvojím způsobem, na dvě části'],
  ['kva', 'tázací příslovce (avyaya)', 'kde? kam?'],
  ['añjasā', 'příslovce (avyaya)', 'přímo, bezprostředně, snadno, vpravdě'],
  ['svasti', 'požehnání (avyaya)', 'nechť je blaho! mír a zdar!'],
  ['anu', 'předložka / předpona (avyaya)', 'po, podle, podél, v souladu s'],
  ['kila', 'částice (avyaya)', 'zajisté, vskutku, jak známo'],
  ['sma', 'částice (avyaya)', 'kdysi (přesouvá přítomný čas slovesa do minulosti)'],
  ['sakṛd', 'příslovce (avyaya)', 'jednou, jedinkrát, najednou'],
  ['tūṣṇīm', 'příslovce (avyaya)', 'tiše, mlčky, v tichu'],
  ['yugapat', 'příslovce (avyaya)', 'současně, najednou, v témže okamžiku (v sandhi yugapad)'],
  ['yugapad', 'příslovce (sandhi yugapat → yugapad)', 'současně, najednou, v témže okamžiku'],
  ['kadācit', 'příslovce (avyaya)', 'někdy, kdykoliv'],
  ['kadācana', 'příslovce (avyaya)', 'kdykoliv (na kadācana = nikdy)'],
  ['uccaiḥ', 'příslovce (avyaya)', 'vysoko, hlasitě, nahlas'],
  ['bhṛśam', 'příslovce (avyaya)', 'velmi, silně, hluboce'],
  ['muhuḥ', 'příslovce (avyaya)', 'opětovně, znovu a znovu, každou chvíli'],
  ['nūnam', 'příslovce (avyaya)', 'zajisté, bezpochyby, vskutku'],
  ['nitarām', 'příslovce (avyaya)', 'zcela, svrchovaně, nanejvýš'],
  ['śam', 'požehnání (avyaya)', 'mír, klid, blaho (śaṃ no mitraḥ — Taittirīya 1.1)'],
  ['dhi', 'předpona (sandhi ’dhi = adhi)', 'nad, svrchovaně, ohledně (adhi po -o/-e s avagrahou)'],
  ['dhy', 'předpona (yaṇ-sandhi adhi → ’dhy)', 'nad, svrchovaně (před samohláskou)'],
  ['nv', 'částice (yaṇ-sandhi nu → nv)', 'nuže, snad, zdali (před samohláskou)'],
  ['bhārata', 'oslovení (8. pád muž.)', 'ó potomku Bharaty! (čestné oslovení Ardžuny v Bhagavadgítě)'],
  ['kaunteya', 'oslovení (8. pád muž.)', 'ó synu Kuntí! (oslovení Ardžuny v Bhagavadgítě)'],
  ['dhanañjaya', 'oslovení (8. pád muž.)', 'ó vítězi bohatství (Dhanañjajo)! (oslovení Ardžuny)'],
  ['śambho', 'oslovení (8. pád muž. od śambhu)', 'ó Šambhu! (dárce blaha — oslovení Šivy)'],
  ['śvetaketo', 'oslovení (8. pád muž. od śvetaketu)', 'ó Švétakétu! (oslovení syna v Chāndogya-upanišad 6: Tat tvam asi!)'],
  ['naciketaḥ', 'oslovení (8. pád muž. od naciketas)', 'ó Načiketo! (oslovení žáka bohem Jamou v Kaṭha-upanišad)'],
  ['bhagava', 'oslovení (od bhagavat)', 'ó Vznešený!'],
  ['brahmāsmi', 'mahāvākya (brahma + asmi)', '„Já jsem Brahman“ (ahaṃ brahmāsmi — Bṛhadāraṇyaka 1.4.10)'],
  ['hocuḥ', 'sandhi spojení (ha + ūcuḥ)', 'vskutku řekli, pravili (ha + 3. mn. perfektum √vac)'],
  ['mahīyate', 'sloveso (3. j. č. přít. A)', 'je veleben, stává se velikým, dosahuje slávy'],
  ['nānāsti', 'sandhi spojení (nānā + asti)', 'rozmanitost jest (v neha nānāsti kiñcana = není tu žádná mnohost!)'],
  ['nānyathā', 'sandhi spojení (na + anyathā)', 'nikoli jinak, nelze jinak (na + anyathā)'],
  ['neha', 'sandhi spojení (na + iha)', 'nikoli zde, zde není (na + iha)'],
  ['naiṣa', 'sandhi spojení (na + eṣa)', 'tento ne, nikoli tento (na + eṣa)'],
  ['naivam', 'sandhi spojení (na + evam)', 'nikoli takto (na + evam)'],
  ['caivam', 'sandhi spojení (ca + evam)', 'a takto, a stejně tak (ca + evam)'],
  ['nedam', 'sandhi spojení (na + idam)', 'nikoli toto (na + idam)'],
  ['seyam', 'sandhi spojení (sā + iyam)', 'právě tato (sā + iyam)'],
  ['saiṣā', 'sandhi spojení (sā + eṣā)', 'právě tato (sā + eṣā)'],
  ['yenedam', 'sandhi spojení (yena + idam)', 'jímž toto (3. pád yad + idam)'],
  ['tatrāsya', 'sandhi spojení (tatra + asya)', 'tam jeho / v tom případě jeho (tatra + asya)'],
  ['hāsya', 'sandhi spojení (ha + asya)', 'vskutku jeho (ha + asya)'],
  ['yadyapi', 'spojka (yadi + api)', 'ačkoliv, i když, třebaže (yadi + api)'],
  ['kvāpi', 'sandhi spojení (kva + api)', 'někde, kdykoliv, vůbec někde (na kvāpi = nikde)'],
  ['naitad', 'sandhi spojení (na + etad)', 'nikoli toto, toto ne (na + etad)'],
  ['sīti', 'sandhi spojení (’si + iti)', '„jsi“ — takto (2. j. č. √as po -o/-e + citační iti)'],
  ['jāgrati', 'příčestí / 7. pád j. č.', 'v bdělém stavu vědomí / bdící'],
  ['bahūni', 'příd. jm. (1./2. mn. stř. od bahu)', 'mnohá, četná, mnohé věci'],
  ['candramā', 'podst. jm. (1. pád muž. od candramas)', 'měsíc, měsíční božstvo'],
  ['tredhā', 'příslovce (avyaya)', 'trojím způsobem, na tři části'],
  ['jña', 'příd. / podst. jm. (√jñā)', 'znající, vědoucí, čistý svědek'],
  ['sparśa', 'podst. jm. (muž.)', 'dotek, hmatový vjem'],
  ['divā', 'příslovce (avyaya)', 've dne, za dne'],
  ['rātrau', 'podst. jm. (7. pád žen. od rātri)', 'v noci'],
  ['ahar', 'podst. jm. (stř. od ahan)', 'den (ahorātra = den a noc)'],
  ['puri', 'podst. jm. (7. pád žen. od pur)', 've městě (těle jako devítibránovém městě — BG 5.13)'],
  ['pratyaṅ', 'příd. jm. (1. pád muž. od pratyañc)', 'obrácený dovnitř, vnitřní (pratyagātman)'],
  ['aprāṇo', 'bahuvrīhi (a- + prāṇaḥ)', 'bez dechu, bez životní energie (Muṇḍaka 2.1.2: aprāṇo hy amanāḥ śubhraḥ)'],
  ['pañcavidham', 'bahuvrīhi (pañca + vidha)', 'paterý, pětinásobný, pěti druhů'],
  ['gautama', 'oslovení (8. pád muž.)', 'ó Gautamo! (oslovení v upanišadách, např. Kaṭha 2.2.6)'],
  ['adya', 'příslovce (avyaya)', 'dnes, nyní'],
  ['svataḥ', 'příslovce (sva + -tas)', 'sám od sebe, samou svou přirozeností, nezávisle na vnější příčině'],
  ['tadvat', 'příslovce (tad + -vat)', 'stejně tak, obdobně, podobně tomu (v sandhi tadvad)'],
  ['māmṛtam', 'sandhi spojení (mā + amṛtam)', 'mě k nesmrtelnosti (mā = mě + amṛtam = nesmrtelnost)'],
  ['brahmaiva', 'sandhi spojení (brahma + eva)', 'jedině Brahman, výlučně nejvyšší Absolutno (jīvo brahmaiva nāparaḥ)'],
  ['nāparaḥ', 'sandhi spojení (na + aparaḥ)', 'nikoli jiný, ne jiný než (jīvo brahmaiva nāparaḥ)'],
  ['ātmaiva', 'sandhi spojení (ātmā + eva)', 'jedině Já, samotný Átman (ātmā + eva)'],
  ['ātmeti', 'sandhi spojení (ātmā + iti)', '„Já“ — takto (ātmā + citační částice iti)'],
  ['evāham', 'sandhi spojení (eva + aham)', 'právě já, jedině já (eva + aham)'],
  ['evaiṣa', 'sandhi spojení (eva + eṣa)', 'právě tento, jedině tento (eva + eṣa)'],
  ['haiva', 'sandhi spojení (ha + eva)', 'vskutku právě, zajisté jedině (ha + eva)'],
  ['saiva', 'sandhi spojení (sā + eva)', 'právě ona, jedině ta (sā + eva)'],
  ['yadvā', 'sandhi spojení (yad + vā)', 'anebo, či případně (yad + vā)'],
  ['caitad', 'sandhi spojení (ca + etad)', 'a právě toto (ca + etad)'],
  ['pratyak', 'příd. jm. / příslovce (pratyañc)', 'dovnitř obrácený, vnitřní, bezprostředně přítomný (pratyagātman)'],
  ['pratyag', 'příd. jm. (sandhi pratyak → pratyag)', 'dovnitř obrácený, vnitřní, bezprostřední (pratyagātman)'],
  ['dṛk', 'podst. jm. (ž. rod od dṛś)', 'vidoucí, čisté pozorující Vědomí (Dṛg-dṛśya-viveka)'],
  ['dṛg', 'podst. jm. (sandhi dṛk → dṛg)', 'vidoucí, čisté pozorující Vědomí (Dṛg-dṛśya-viveka)'],
  ['vidyut', 'podst. jm. (ž. rod -t)', 'blesk, náhlý záblesk světla'],
  ['tvak', 'podst. jm. (ž. rod od tvac)', 'kůže, smysl hmatu'],
  ['saṃvit', 'podst. jm. (ž. rod od saṃvid)', 'čisté Vědomí, bezprostřední uvědomování'],
  ['saṃvid', 'podst. jm. (ž. rod -d)', 'čisté Vědomí, bezprostřední uvědomování'],
  ['mṛd', 'podst. jm. (ž. rod -d)', 'hlína (klasický podklad v přirovnání hlíny a nádob — Chāndogya 6.1)'],
  ['mṛt', 'podst. jm. (ž. rod od mṛd)', 'hlína (v sandhi před neznělou souhláskou)'],
  ['aprāpya', 'gerundium (a- + pra + √āp)', 'nedosáhnuvše, aniž by dosáhla (Taittirīya 2.4: yato vāco nivartante aprāpya manasā saha)'],
  ['vicchidya', 'gerundium (vi + √chid)', 'protnuv, rozťav, odříznuv'],
  ['nānā', 'příslovce (avyaya)', 'rozmanitě, mnohost, rozdílnost (neha nānāsti kiñcana)'],
  ['hanta', 'citoslovce (avyaya)', 'hle!, nuže!, ó!'],
  ['kecit', 'neurčité zájmeno (ke + cit)', 'někteří (1. pád mn. č. muž.)'],
  ['kecid', 'neurčité zájmeno (sandhi kecit → kecid)', 'někteří (1. pád mn. č. muž.)'],
  ['etāḥ', 'zájmeno (1./2. mn. žen. od etad)', 'právě tyto'],
  ['etā', 'zájmeno (sandhi etāḥ → etā)', 'právě tyto (před znělou hláskou)'],
  ['bhuvi', 'podst. jm. (7. pád j. č. od bhū)', 'na zemi, na tomto světě'],
  ['upari', 'příslovce / předložka (avyaya)', 'nahoře, nad, svrchu'],
  ['ūrdhvam', 'příslovce (avyaya)', 'nahoru, nahoře, vzhůru'],
  ['tisraḥ', 'číslovka (ženský rod)', 'tři (ženský rod · v sandhi tisro)'],
  ['dvādaśa', 'číslovka', 'dvanáct'],
  ['suṣṭhu', 'příslovce (avyaya)', 'dobře, pevně, důkladně'],
  ['bahuvrīhi', 'mluvnický termín (samāsa)', 'přivlastňovací složenina („mající to a to“ — odkazuje na vnějšího nositele)'],
  ['ātmanepada', 'mluvnický termín (slovesný rod)', 'střední slovesný rod („pro sebe“ — plod děje směřuje k činiteli)'],
  ['sandhi', 'mluvnický termín', 'hláskové splývání na hranicích slov a kmenů (Pāṇiniho pravidla spojení)'],
  ['asy', 'sloveso (yaṇ-sandhi asi → asy)', 'jsi (2. os. j. č. √as před samohláskou)'],
  ['ṛcy', 'podst. jm. (yaṇ-sandhi ṛci → ṛcy)', 've védském verši / hymnu (7. pád j. č. od ṛc)'],
  ['ṛcaḥ', 'podst. jm. (1./2. mn. / 5./6. j. od ṛc)', 'védské hymny / verše Rgvédu'],
  ['yajūṃṣi', 'podst. jm. (1./2. mn. stř. od yajus)', 'obětní formule Jadžurvédu'],
  ['dhanuḥ', 'podst. jm. (1./2. j. stř. od dhanus)', 'luk (praṇavo dhanuḥ = slabika Óm je luk v Muṇḍaka-upanišad)'],
  ['haviḥ', 'podst. jm. (1./2. j. stř. od havis)', 'obětní dar, obětina vkládaná do posvátného ohně'],
  ['sahasā', 'příslovce (avyaya)', 'náhle, znenadání, prudce, bez rozmyslu'],
  ['tasmā', 'zájmeno (sandhi tasmāt → tasmā)', 'proto, z toho důvodu, od toho'],
  ['parasmin', 'příd. jm. (7. pád j. č. od para)', 'v Nejvyšším, v jiném, v tom vyšším (česky 6. p.)'],
  ['trīn', 'číslovka (2. pád mn. č. muž. od tri)', 'tři (česky 4. p.)'],
  ['trīṇi', 'číslovka (1./2. pád mn. č. stř. od tri)', 'tři (střední rod)'],
  ['dvitīyā', 'číslovka (1. pád j. žen.)', 'druhá'],
  ['ṣaṣṭhī', 'číslovka (1. pád j. žen.)', 'šestá'],
  ['ṣoḍaśa', 'číslovka', 'šestnáct (např. ṣoḍaśakalaḥ puruṣaḥ v Praśna-upanišad)'],
  ['kathaṃcana', 'příslovce (avyaya)', 'nějak, jakkoliv (na kathaṃcana = nijak, žádným způsobem)'],
  ['kathañcana', 'příslovce (avyaya)', 'nějak, jakkoliv (na kathañcana = nijak, žádným způsobem)'],
  ['kiṃcit', 'neurčité zájmeno (kim + cit)', 'něco, cokoliv, jakkoliv málo (na kiṃcit = vůbec nic)'],
  ['evaṃvit', 'příd. / podst. jm. (evam + √vid)', 'ten, kdo takto zná, vědoucí mudrc (v sandhi evaṃvid)'],
  ['evaṃvid', 'příd. / podst. jm. (sandhi evaṃvit → evaṃvid)', 'ten, kdo takto zná, vědoucí mudrc'],
  ['sakṛt', 'příslovce (avyaya)', 'jednou, jedinkrát, najednou (v sandhi sakṛd)'],
  ['tadānīm', 'příslovce času (avyaya)', 'tehdy, v oné době, v onom čase'],
  ['vibho', 'oslovení (8. pád j. č. od vibhu)', 'ó Všeprostupující! ó Všemocný! (česky 5. p. oslovení)'],
  ['pūṣā', 'podst. jm. (1. pád muž. od pūṣan)', 'Púšan — živitel, sluneční božstvo (Īśa-upanišad 15–16)'],
  ['bharatarṣabha', 'oslovení (8. pád muž.)', 'ó nejlepší z Bharatovců! (čestné oslovení Ardžuny v Bhagavadgítě)'],
  ['gārgi', 'oslovení (8. pád žen.)', 'ó Gárgí! (mudrkyně Gárgí v dialogu s Jádžňavalkjou v Bṛhadāraṇyace)'],
  ['attā', 'podst. jm. (1. pád muž. od attṛ · √ad)', 'poživatel, stravovatel (v Kaṭha a Bṛhadāraṇyaka-upanišad)'],
  ['ajā', 'příd. / podst. jm. (1. pád žen.)', 'nezrozená (ve Švétašvatara-upanišad označení prakṛti / máyi)'],
  ['samit', 'podst. jm. (1. pád žen. od samidh)', 'obětní dřevo, polínko přikládané do posvátného ohně'],
  ['otam', 'příčestí min. (√ve · ota)', 'vetkané, protkané (otaṃ ca protaṃ ca — vetkáno jako osnova a útek)'],
  ['enat', 'zájmeno (2. pád j. stř.)', 'toto, ono (enklitické zájmeno)'],
  ['tejasvi', 'příd. jm. (1./2. j. stř. od tejasvin)', 'zářivé, plné duchovní síly a jasu (tejasvi nāv adhītam astu)'],
  ['bata', 'citoslovce (avyaya)', 'ach!, žel!, hle!'],
  ['sākam', 'předložka / příslovce (avyaya)', 'spolu s, společně s (pojí se s instrumentálem)'],
  ['adhastāt', 'příslovce místa (avyaya)', 'dole, zespodu, níže'],
  ['paścān', 'příslovce (sandhi paścāt → paścān)', 'poté, později, vzadu'],
  ['dvābhyām', 'číslovka (3./4./5. duál od dvi)', 'dvěma, od dvou'],
  ['sarvāṃś', 'zájmeno (sandhi sarvān → sarvāṃś)', 'všechny (česky 4. p. mn. č.)'],
  ['tāṃs', 'zájmeno (sandhi tān → tāṃs)', 'je, ty (česky 4. p. mn. č.)'],
  ['somya', 'oslovení (8. pád muž.)', 'ó milý! ó drahý! (otcovské oslovení žáka v Chāndogya-upanišad)'],
  ['bhīṣā', 'podst. jm. (3. pád žen. od bhīṣā)', 'ze strachu, bázní před (bhīṣāsmād vātaḥ pavate — Taittirīya 2.8)'],
  ['ditya', 'podst. jm. (sandhi ’ditya / āditya)', 'slunce, sluneční božstvo Áditja'],
  ['praiti', 'sloveso (pra + √i · 3. j. č. přít.)', 'odchází, ubírá se, směřuje k (pra + eti → praiti)'],
];

// ----------------------------------------------------------------------------
// 5. Obecný algoritmický analyzátor pro jakékoli skloňované sanskrtské jméno
// ----------------------------------------------------------------------------
const ALGO_NOUN_RULES = [
  // Specifické jednoznačné koncovky (seřazeno od nejdelších!)
  { suf: 'abhyam', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '3./4./5. pád duálu (-ābhyām)', strong: true },
  { suf: 'ebhyah', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '4./5. pád mn. č. (-ebhyaḥ · dativ / ablativ)', strong: true },
  { suf: 'anam', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '6. pád mn. č. (-ānām / -āṇām · genitiv)', strong: true },
  { suf: 'asya', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '6. pád j. č. (-asya · genitiv)', strong: true },
  { suf: 'ayah', stemAdd: 'ā', pattern: 'aa-f', gender: 'ženský (-ā)', caseText: '5./6. pád j. č. (-āyāḥ · ablativ / genitiv)', strong: true },
  { suf: 'ayam', stemAdd: 'ā', pattern: 'aa-f', gender: 'ženský (-ā)', caseText: '7. pád j. č. (-āyām · lokativ)', strong: true },
  { suf: 'ayoh', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '6./7. pád duálu (-ayoḥ · genitiv / lokativ)', strong: true },
  { suf: 'abhi', stemAdd: 'ā', pattern: 'aa-f', gender: 'ženský (-ā)', caseText: '3. pád mn. č. (-ābhiḥ)', strong: false },
  { suf: 'abhih', stemAdd: 'ā', pattern: 'aa-f', gender: 'ženský (-ā)', caseText: '3. pád mn. č. (-ābhiḥ · instrumentál)', strong: true },
  { suf: 'ibhyah', stemAdd: 'i', pattern: 'i-m', gender: 'muž./žen. (-i)', caseText: '4./5. pád mn. č. (-ibhyaḥ · dativ / ablativ)', strong: true },
  { suf: 'ubhyah', stemAdd: 'u', pattern: 'u-m', gender: 'mužský (-u)', caseText: '4./5. pád mn. č. (-ubhyaḥ · dativ / ablativ)', strong: true },
  { suf: 'inam', stemAdd: 'i', pattern: 'i-m', gender: 'muž./žen. (-i)', caseText: '6. pád mn. č. (-īnām · genitiv)', strong: true },
  { suf: 'unam', stemAdd: 'u', pattern: 'u-m', gender: 'mužský (-u)', caseText: '6. pád mn. č. (-ūnām · genitiv)', strong: true },
  { suf: 'esu', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '7. pád mn. č. (-eṣu · lokativ)', strong: true },
  { suf: 'isu', stemAdd: 'i', pattern: 'i-m', gender: 'muž./žen. (-i)', caseText: '7. pád mn. č. (-iṣu · lokativ)', strong: true },
  { suf: 'usu', stemAdd: 'u', pattern: 'u-m', gender: 'mužský (-u)', caseText: '7. pád mn. č. (-uṣu · lokativ)', strong: true },
  { suf: 'asu', stemAdd: 'ā', pattern: 'aa-f', gender: 'ženský (-ā)', caseText: '7. pád mn. č. (-āsu · lokativ)', strong: true },
  { suf: 'ani', stemAdd: 'a', pattern: 'a-n', gender: 'střední (-a)', caseText: '1./2. pád mn. č. (-āni / -āṇi · nom. / ak.)', strong: true },
  { suf: 'ena', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '3. pád j. č. (-ena / -eṇa · instrumentál)', strong: true },
  { suf: 'ina', stemAdd: 'i', pattern: 'i-m', gender: 'mužský (-i)', caseText: '3. pád j. č. (-inā / -iṇā · instrumentál)', strong: true },
  { suf: 'una', stemAdd: 'u', pattern: 'u-m', gender: 'mužský (-u)', caseText: '3. pád j. č. (-unā / -uṇā · instrumentál)', strong: true },
  { suf: 'aya', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a) nebo žen. (-ā)', caseText: '4. pád j. č. (-āya · dativ) / 3. pád žen. (-ayā)', strong: true },
  { suf: 'aih', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '3. pád mn. č. (-aiḥ · instrumentál)', strong: true },
  { suf: 'at', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '5. pád j. č. (-āt · ablativ)', strong: false },
  { suf: 'ah', stemAdd: 'a', pattern: 'a-m', gender: 'mužský (-a)', caseText: '1. pád j./mn. č. (-aḥ / -āḥ · nominativ)', strong: false },
  { suf: 'am', stemAdd: 'a', pattern: 'a-n', gender: 'střední/mužský (-a)', caseText: '1./2. pád j. č. (-am · nom. stř. / ak. muž.)', strong: false },
  { suf: 'an', stemAdd: 'a', pattern: 'a-m', gender: 'mužský (-a)', caseText: '2. pád mn. č. (-ān · akuzativ)', strong: false },
  { suf: 'ih', stemAdd: 'i', pattern: 'i-f', gender: 'ženský/mužský (-i)', caseText: '1. pád j. č. (-iḥ · nominativ)', strong: false },
  { suf: 'uh', stemAdd: 'u', pattern: 'u-m', gender: 'mužský (-u)', caseText: '1. pád j. č. (-uḥ · nominativ)', strong: false },
  { suf: 'eh', stemAdd: 'i', pattern: 'i-f', gender: 'ženský/mužský (-i)', caseText: '5./6. pád j. č. (-eḥ · ablativ / genitiv)', strong: false },
  { suf: 'oh', stemAdd: 'u', pattern: 'u-m', gender: 'mužský (-u)', caseText: '5./6. pád j. č. (-oḥ · ablativ / genitiv)', strong: false },
  { suf: 'e', stemAdd: 'a', pattern: 'a-m', gender: 'muž./stř. (-a)', caseText: '7. pád j. č. (-e · lokativ)', strong: false },
];

function toExactIastKey(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[ṃṁ]/g, 'm')
    .replace(/[ṅñ]/g, 'n')
    .replace(/[śṣ]/g, 's')
    .replace(/ṭ/g, 't')
    .replace(/ḍ/g, 'd')
    .replace(/ṇ/g, 'n')
    .replace(/[ṛṝ]/g, 'r')
    .replace(/ḷ/g, 'l')
    .replace(/[^a-zāīūḥ]/g, '');
}

// Přesné české významy jednotlivých pádů nejčastějších zájmen (aham, tvam, tad)
// (vždy v ČESKÉM číslování pádů 1.–7., aby nedocházelo k záměně se sanskrtskou vibhakti!)
const PRONOUN_CASE_CZ = {
  aham: 'já (česky 1. p.)',
  mām: 'mě, mne (česky 4. p.)',
  mā: 'mě, mne (česky 4. p. · též zákazová částice „ne-“)',
  mayā: 'mnou (česky 7. p.)',
  mahyam: 'mně, mi (česky 3. p.)',
  me: 'mně, mi (česky 3. p.) · můj, mého (česky 2. p.)',
  mat: 'ode mne, ze mne (česky 2. p. · ablativ)',
  mama: 'můj, mého (česky 2. p.)',
  mayi: 've mně (česky 6. p.)',
  vayam: 'my (česky 1. p. mn. č.)',
  asmān: 'nás (česky 4. p. mn. č.)',
  naḥ: 'nás / nám / náš (enklitické mn. č.)',
  asmābhiḥ: 'námi (česky 7. p. mn. č.)',
  asmabhyam: 'nám (česky 3. p. mn. č.)',
  asmat: 'od nás (česky 2. p. mn. č. · ablativ)',
  asmākam: 'náš, našich (česky 2. p. mn. č.)',
  asmāsu: 'v nás (česky 6. p. mn. č.)',
  tvam: 'ty (česky 1. p. · Tat tvam asi)',
  tvām: 'tě, tebe (česky 4. p.)',
  tvā: 'tě, tebe (česky 4. p.)',
  tvayā: 'tebou (česky 7. p.)',
  tubhyam: 'tobě, ti (česky 3. p.)',
  te: 'tobě / tvůj (česky 3./2. p. od tvam) · oni, ti (česky 1. p. mn. č. od tad)',
  tvat: 'od tebe (česky 2. p. · ablativ)',
  tava: 'tvůj, tvého (česky 2. p.)',
  tvayi: 'v tobě (česky 6. p.)',
  yūyam: 'vy (česky 1. p. mn. č.)',
  yuṣmān: 'vás (česky 4. p. mn. č.)',
  vaḥ: 'vás / vám / váš (enklitické mn. č.)',
  yuṣmābhiḥ: 'vámi (česky 7. p. mn. č.)',
  yuṣmabhyam: 'vám (česky 3. p. mn. č.)',
  yuṣmākam: 'váš, vašich (česky 2. p. mn. č.)',
  tat: 'to, ono (česky 1./4. p. stř. · ve védántě Brahman — Tat tvam asi)',
  tad: 'to, ono (sandhi od tat · ve védántě Brahman)',
  tena: 'tím, jím, proto (česky 7. p.)',
  tasmai: 'tomu, jemu (česky 3. p.)',
  tasmāt: 'z toho, od toho, proto (česky 2. p. · ablativ)',
  tasya: 'toho, jeho (česky 2. p.)',
  tasmin: 'v tom, v něm (česky 6. p.)',
  tāni: 'ta, tato (česky 1./4. p. mn. č. stř.)',
  taiḥ: 'těmi, jimi (česky 7. p. mn. č.)',
  tebhyaḥ: 'těm / od těch (česky 3./2. p. mn. č.)',
  teṣām: 'těch, jejich (česky 2. p. mn. č.)',
  teṣu: 'v těch, v nich (česky 6. p. mn. č.)',
};

// ----------------------------------------------------------------------------
// 6. Třída UniversalSanskritAnalyzer
// ----------------------------------------------------------------------------
export class UniversalSanskritAnalyzer {
  constructor(allRoots, samasaVocabRows = [], samasaCorpus = null) {
    this.verbAnalyzer = new SanskritFormAnalyzer(allRoots);
    this.samasaAnalyzer = new SamasaAnalyzer(samasaVocabRows, samasaCorpus);
    this.nominalMap = new Map(); // asciiForm -> Array<NominalHit>
    this.nominalExactMap = new Map(); // exactIast (zachovává ā/ī/ū/ḥ) -> Array<NominalHit>
    this.pronounMap = new Map(); // asciiForm -> PronounHit
    this.pronounExactMap = new Map(); // iastForm (bez ṃ/ṁ -> m, ale se zachováním délky ā/ī/ū) -> PronounHit
    this.indeclMap = new Map(); // asciiForm -> IndeclHit
    this._buildNominalIndex();
  }

  _addNomToMap(targetMap, key, hit) {
    if (!key || key.length < 2) return;
    let arr = targetMap.get(key);
    if (!arr) {
      arr = [];
      targetMap.set(key, arr);
    }
    const existing = arr.find((x) => x.stem === hit.stem && x.patternId === hit.patternId);
    if (existing) {
      if (!existing.cases.includes(hit.caseLabel)) existing.cases.push(hit.caseLabel);
      return;
    }
    if (arr.length < 6) {
      arr.push({
        stem: hit.stem,
        patternId: hit.patternId,
        customizable: hit.customizable,
        gender: hit.gender,
        meaning: hit.meaning,
        formIast: hit.formIast,
        natva: hit.natva,
        cases: [hit.caseLabel],
        prio: hit.prio,
      });
    }
  }

  _addNom(key, hit) {
    this._addNomToMap(this.nominalMap, key, hit);
    const exKey = toExactIastKey(hit.formIast);
    if (exKey) this._addNomToMap(this.nominalExactMap, exKey, hit);
  }

  _indexPatternWord(stem, pat, gender, meaning, prioBase) {
    const base = pat.customizable ? extractStemBase(stem, pat.stemEnd) : '';
    const useNatva =
      pat.customizable &&
      ['a-m', 'a-n', 'aa-f', 'i-m', 'i-f', 'ii-f', 'u-m', 'brahman'].includes(pat.id) &&
      needsNatva(base);
    const nChar = useNatva ? 'ṇ' : 'n';
    const grid = pat.forms(base, nChar);
    if (!grid) return;

    // Indexuj i samotný slovníkový kmen (prātipadika)
    const stemKey = toAsciiKey(stem);
    this._addNom(stemKey, {
      stem,
      patternId: pat.id,
      customizable: pat.customizable,
      gender,
      meaning,
      formIast: stem,
      natva: false,
      caseLabel: 'základní kmen (prātipadika)',
      prio: prioBase + 2,
    });

    for (let c = 0; c < grid.length; c++) {
      const row = grid[c];
      const caseNum = c + 1;
      const caseShort = CASE_META[c]?.cz.replace(/^\d+\.\s*pád\s*·\s*/, '') || `${caseNum}. pád`;
      for (let n = 0; n < row.length; n++) {
        const [st, end] = row[n];
        if (!st || st === '—') continue;
        // Některé buňky zájmen mají varianty v závorce (např. "mām (mā)") -> indexuj obě
        const variants = `${st}${end}`
          .replace(/\(([^)]+)\)/g, ', $1')
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean);
        for (const vf of variants) {
          const fk = toAsciiKey(vf);
          if (fk.length < 2) continue;
          const isNatvaForm = useNatva && vf.includes('ṇ') && !stem.includes('ṇ');
          const numAdj = n === 1 ? -3 : 0; // j. č. a mn. č. před duálem
          this._addNom(fk, {
            stem,
            patternId: pat.id,
            customizable: pat.customizable,
            gender,
            meaning,
            formIast: vf,
            natva: isNatvaForm,
            caseLabel: `${caseNum}. pád ${NUM_SHORT[n]} (${caseShort})`,
            prio: prioBase + numAdj,
          });
        }
      }
    }
  }

  _buildNominalIndex() {
    const patById = new Map(DECLENSION_PATTERNS.map((p) => [p.id, p]));

    // 1. Všech 220+ pilířových podstatných a přídavných jmen védánty (plně vyskloňovaných × 24 tvarů!)
    const patAm = patById.get('a-m');
    const patAn = patById.get('a-n');
    for (const [stem, patId, gender, meaning] of CURATED_NOUNS) {
      const pat = patById.get(patId);
      if (!pat) continue;
      const basePrio = patId === 'brahman' || patId === 'atman' || stem === 'sañjaya' ? 114 : 106;
      this._indexPatternWord(stem, pat, gender, meaning, basePrio);
      // Přídavná jména / číslovky / příčestí na -a mají v sanskrtu mužské (-aḥ, -ān) i střední (-am, -āni) tvary -> indexuj oba!
      if (patId === 'a-n' && patAm && /příd\.|číslovka|příčestí|gerundiv/i.test(gender)) {
        this._indexPatternWord(stem, patAm, gender, meaning, basePrio - 1);
      } else if (patId === 'a-m' && patAn && /příd\.|číslovka|příčestí|gerundiv/i.test(gender)) {
        this._indexPatternWord(stem, patAn, gender, meaning, basePrio - 1);
      }
    }

    // 1b. Souhláskové kmeny advaita-védánty (sat, asat, jagat, mahat, cit, jyotis, cakṣus, vāc, upaniṣad, hṛd…)
    for (const cn of CURATED_CONSONANT_NOUNS) {
      for (const [formIast, casesArr] of cn.forms) {
        const fk = toAsciiKey(formIast);
        for (const cLabel of casesArr) {
          this._addNom(fk, {
            stem: cn.stem,
            patternId: cn.patternId,
            customizable: false,
            gender: cn.gender,
            meaning: cn.meaning,
            formIast,
            natva: false,
            caseLabel: cLabel,
            prio: cn.prio,
          });
        }
      }
    }

    // 2. Zájmena z DECLENSION_PATTERNS (aham, tvam, tad-n)
    for (const [patId, lemma, meaning] of [
      ['aham', 'aham (asmad)', 'osobní zájmeno 1. osoby: „já / můj / my“'],
      ['tvam', 'tvam (yuṣmad)', 'osobní zájmeno 2. osoby: „ty / tvůj / vy“ (Tat tvam asi)'],
      ['tad-n', 'tad', 'ukazovací zájmeno: „ten / to / Ono Brahman“ (Tat tvam asi)'],
    ]) {
      const pat = patById.get(patId);
      if (!pat) continue;
      const grid = pat.forms('', 'n');
      for (let c = 0; c < grid.length; c++) {
        const row = grid[c];
        const caseNum = c + 1;
        const caseShort = CASE_META[c]?.cz.replace(/^\d+\.\s*pád\s*·\s*/, '') || `${caseNum}. pád`;
        for (let n = 0; n < row.length; n++) {
          const [st, end] = row[n];
          if (!st || st === '—') continue;
          const variants = `${st}${end}`
            .replace(/\(([^)]+)\)/g, ', $1')
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean);
          for (const vf of variants) {
            const fk = toAsciiKey(vf);
            if (fk.length < 2) continue;
            const formExactKey = vf.toLowerCase().replace(/[ṃṁ]/g, 'm');
            const specificMean = PRONOUN_CASE_CZ[formExactKey] || meaning;
            const prev = this.pronounMap.get(fk);
            const label = `${caseNum}. pád ${NUM_SHORT[n]} (${caseShort})`;
            const exPrev = this.pronounExactMap.get(formExactKey);
            if (exPrev && exPrev.lemma === lemma) {
              if (!exPrev.cases.includes(label)) exPrev.cases.push(label);
            } else if (!exPrev) {
              this.pronounExactMap.set(formExactKey, {
                lemma,
                patternId: patId,
                formIast: vf,
                cases: [label],
                meaning: specificMean,
              });
            }
            if (prev && prev.lemma === lemma) {
              if (!prev.cases.includes(label)) prev.cases.push(label);
            } else if (!prev) {
              this.pronounMap.set(fk, {
                lemma,
                patternId: patId,
                formIast: vf,
                cases: [label],
                meaning: specificMean,
              });
            }
          }
        }
      }
    }

    // 3. Doplňková zájmena (idam, etad, yad, kim, sarva, mužský i ženský rod tad)
    for (const [formIast, lemma, patId, gramInfo, meaning] of CURATED_PRONOUNS) {
      const exactKey = formIast.toLowerCase().replace(/[ṃṁ]/g, 'm');
      const rec = {
        lemma,
        patternId: patId,
        formIast,
        cases: [gramInfo],
        meaning,
      };
      if (!this.pronounExactMap.has(exactKey)) {
        this.pronounExactMap.set(exactKey, rec);
      }
      const fk = toAsciiKey(formIast);
      if (!this.pronounMap.has(fk)) {
        this.pronounMap.set(fk, rec);
      }
    }

    // 4. Neohebné částice a příslovce (Avyaya)
    for (const [formIast, kind, meaning] of CURATED_INDECLINABLES) {
      const fk = toAsciiKey(formIast);
      if (!this.indeclMap.has(fk)) {
        this.indeclMap.set(fk, { formIast, kind, meaning });
      }
    }
  }

  // Vnější koncové sandhi kandidáti pro jména i zájmena
  _nominalSandhiCandidates(ascii) {
    const out = [{ word: ascii, sandhi: null, penalty: 0 }];
    const seen = new Set([ascii]);
    const push = (w, s, p) => {
      if (!w || w.length < 2 || seen.has(w)) return;
      seen.add(w);
      out.push({ word: w, sandhi: s, penalty: p });
    };
    // Zdvojené koncové -nn před samohláskou (tasminn -> tasmin, asminn -> asmin, ekasminn -> ekasmin, sann -> san)
    if (ascii.endsWith('nn') && ascii.length >= 4) {
      push(ascii.slice(0, -1), 'sandhi zdvojení (-n → -nn před samohláskou)', 1);
    }
    // -o -> -ah (dehino -> dehinaḥ, dhīro -> dhīraḥ, ātmāno, bhūto, yo -> yaḥ, so -> saḥ)
    if (ascii.endsWith('o') && ascii.length >= 2) {
      push(ascii.slice(0, -1) + 'ah', 'visarga-sandhi (-aḥ → -o před znělou hláskou)', 1);
    }
    // -ur / -ir / -ar / -er / -or -> -uh / -ih / -ah / -eh / -oh (gurur -> guruḥ, buddher -> buddheḥ, tayor -> tayoḥ, mṛtyor -> mṛtyoḥ)
    if (/(u|i|a|e|o)r$/.test(ascii) && ascii.length >= 3) {
      const v = ascii[ascii.length - 2];
      push(ascii.slice(0, -1) + 'h', `visarga-sandhi (-${v}ḥ → -${v}r)`, 1);
    }
    // -s / -ś / -ṣ -> -h (dhīras -> dhīraḥ, ātmānas -> ātmānaḥ, manaś -> manaḥ)
    if (ascii.endsWith('s') && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 'h', 'visarga-sandhi (-ḥ → -s/-ś/-ṣ)', 2);
    }
    // -d / -c / -j -> -t (tad -> tat, yad -> yat, tasmāc -> tasmāt, tasmāj -> tasmāt, taj -> tat, yaj -> yat)
    if (/[dcj]$/.test(ascii) && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 't', `souhláskové sandhi (-t → -${ascii[ascii.length - 1]})`, 1);
    }
    // -n -> -t před nosovkou (jagan -> jagat, yasmān -> yasmāt, tasmān -> tasmāt, svasmān -> svasmāt, tan -> tat, yan -> yat, etan -> etat)
    if (/(?:sm|t|y|g|s)an$/.test(ascii) && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 't', 'nosovkové sandhi (-t → -n před n/m)', 1);
    }
    // -y -> -i (ity -> iti, śruty -> śruti, buddhy -> buddhi)
    if (ascii.endsWith('y') && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 'i', 'yaṇ-sandhi (-i → -y před samohláskou)', 1);
    }
    // -v -> -u (khalv -> khalu, sāv -> sau)
    if (ascii.endsWith('v') && ascii.length >= 3) {
      push(ascii.slice(0, -1) + 'u', 'yaṇ-sandhi (-u → -v před samohláskou)', 1);
    }
    return out;
  }

  // Sandhi kandidáti se zachováním délky samohlásek (ā/ī/ū) — rozliší jīvaḥ/jīvo (j. č.) od jīvāḥ (mn. č.) a śāntiḥ (j. č.) od śāntīḥ (mn. č.)!
  _nominalExactSandhiCandidates(exactKey) {
    const out = [{ word: exactKey, sandhi: null, penalty: 0 }];
    const seen = new Set([exactKey]);
    const push = (w, s, p) => {
      if (!w || w.length < 2 || seen.has(w)) return;
      seen.add(w);
      out.push({ word: w, sandhi: s, penalty: p });
    };
    if (exactKey.endsWith('nn') && exactKey.length >= 4) {
      push(exactKey.slice(0, -1), 'sandhi zdvojení (-n → -nn před samohláskou)', 1);
    }
    // -o VŽDY pochází z krátkého -aḥ (NIKOLI z dlouhého -āḥ!)
    if (exactKey.endsWith('o') && exactKey.length >= 2) {
      push(exactKey.slice(0, -1) + 'aḥ', 'visarga-sandhi (-aḥ → -o před znělou hláskou)', 1);
    }
    if (/(u|i|a|e|o|ā|ī|ū)r$/.test(exactKey) && exactKey.length >= 3) {
      const v = exactKey[exactKey.length - 2];
      push(exactKey.slice(0, -1) + 'ḥ', `visarga-sandhi (-${v}ḥ → -${v}r)`, 1);
    }
    if (exactKey.endsWith('s') && exactKey.length >= 3) {
      push(exactKey.slice(0, -1) + 'ḥ', 'visarga-sandhi (-ḥ → -s/-ś/-ṣ)', 2);
    }
    if (/[dcj]$/.test(exactKey) && exactKey.length >= 3) {
      push(exactKey.slice(0, -1) + 't', `souhláskové sandhi (-t → -${exactKey[exactKey.length - 1]})`, 1);
    }
    if (/(?:smā|t|y|g|s)n$|an$/.test(exactKey) && exactKey.length >= 3) {
      push(exactKey.slice(0, -1) + 't', 'nosovkové sandhi (-t → -n před n/m)', 1);
    }
    // Pāṇini 8.3.17 (visarga-lopa): koncové -āḥ u mužských kmenů na -a ztrácí visargu před samohláskou či znělou souhláskou
    // (např. aṅkurā iva = aṅkurāḥ iva, pravālā iva, guṇā iva, viṣayā eva, devā iva, lokā bhavanti!)
    if (exactKey.endsWith('ā') && exactKey.length >= 3) {
      push(exactKey + 'ḥ', 'visarga-lopa (-āḥ → -ā před samohláskou či znělou souhláskou · Pāṇini 8.3.17)', 1);
    }
    if (exactKey.endsWith('y') && exactKey.length >= 3) {
      push(exactKey.slice(0, -1) + 'i', 'yaṇ-sandhi (-i → -y před samohláskou)', 1);
    }
    if (exactKey.endsWith('v') && exactKey.length >= 3) {
      push(exactKey.slice(0, -1) + 'u', 'yaṇ-sandhi (-u → -v před samohláskou)', 1);
    }
    return out;
  }

  _analyzeNominal(ascii, cleanedIast, dictLookup) {
    const cands = this._nominalSandhiCandidates(ascii);
    const exactIast = toExactIastKey(cleanedIast);
    const hasExactDiacritics = /[āīūḥo]$|[āīū]/.test(exactIast);
    const exactCands = this._nominalExactSandhiCandidates(exactIast);

    // 1. Zájmeno (Sarvanāma) — nejprve přesná shoda délky samohlásek (taṃ/tam = muž. „jej“ vs. tām = žen. „ji“!)
    const exactPronKey = cleanedIast.toLowerCase().replace(/[ṃṁ]/g, 'm');
    const exactPr = this.pronounExactMap.get(exactPronKey);
    if (exactPr) {
      return {
        kind: 'pronoun',
        score: 120,
        formIast: exactPr.formIast,
        formDeva: iastToDeva(exactPr.formIast),
        lemma: exactPr.lemma,
        lemmaDeva: iastToDeva(exactPr.lemma.split(' ')[0]),
        cases: exactPr.cases,
        meaning: exactPr.meaning,
        sandhi: null,
        sklonovacUrl: `/sanskrt/?pattern=${encodeURIComponent(exactPr.patternId)}&form=${encodeURIComponent(toAsciiKey(exactPr.formIast))}#sklonovac`,
      };
    }

    // Zájmeno v ASCII fallbacku NEPŘEBÍJÍ přesnou IAST shodu v nominalExactMap (např. māyā ≠ mayā!)
    if (!(hasExactDiacritics && this.nominalExactMap.has(exactIast))) {
      for (const c of cands) {
        const pr = this.pronounMap.get(c.word);
        if (pr) {
          return {
            kind: 'pronoun',
            score: 118 - c.penalty * 3,
            formIast: pr.formIast,
            formDeva: iastToDeva(pr.formIast),
            lemma: pr.lemma,
            lemmaDeva: iastToDeva(pr.lemma.split(' ')[0]),
            cases: pr.cases,
            meaning: pr.meaning,
            sandhi: c.sandhi,
            sklonovacUrl: `/sanskrt/?pattern=${encodeURIComponent(pr.patternId)}&form=${encodeURIComponent(toAsciiKey(pr.formIast))}#sklonovac`,
          };
        }
      }
    }

    // 2. Kurátorované podstatné / přídavné jméno (všech 200+ pilířových kmenů × 24 tvarů + souhláskové kmeny!)
    //    Nejprve přesná shoda se zachováním délky samohlásek (jīvo -> jen j. č., śāntiḥ -> jen 1. j. č., nikdy mn. č. śāntīḥ!)
    for (const ec of exactCands) {
      const exHits = this.nominalExactMap.get(ec.word);
      if (exHits && exHits.length) {
        const best = exHits.slice().sort((a, b) => b.prio - a.prio)[0];
        const url = best.customizable
          ? `/sanskrt/?pattern=${encodeURIComponent(best.patternId)}&word=${encodeURIComponent(best.stem)}&form=${encodeURIComponent(toAsciiKey(best.formIast))}#sklonovac`
          : `/sanskrt/?pattern=${encodeURIComponent(best.patternId)}&form=${encodeURIComponent(toAsciiKey(best.formIast))}#sklonovac`;
        return {
          kind: 'noun',
          isCurated: true,
          score: best.prio + 12 - ec.penalty * 3,
          formIast: best.formIast,
          formDeva: iastToDeva(best.formIast),
          stem: best.stem,
          stemDeva: iastToDeva(best.stem),
          gender: best.gender,
          patternId: best.patternId,
          cases: best.cases.slice(0, 4),
          meaning: best.meaning,
          natva: best.natva,
          sandhi: ec.sandhi,
          sklonovacUrl: url,
        };
      }
    }

    if (!hasExactDiacritics) {
      for (const c of cands) {
        const hits = this.nominalMap.get(c.word);
        if (hits && hits.length) {
          const best = hits.slice().sort((a, b) => b.prio - a.prio)[0];
          const url = best.customizable
            ? `/sanskrt/?pattern=${encodeURIComponent(best.patternId)}&word=${encodeURIComponent(best.stem)}&form=${encodeURIComponent(toAsciiKey(best.formIast))}#sklonovac`
            : `/sanskrt/?pattern=${encodeURIComponent(best.patternId)}&form=${encodeURIComponent(toAsciiKey(best.formIast))}#sklonovac`;
          return {
            kind: 'noun',
            isCurated: true,
            score: best.prio + 10 - c.penalty * 3,
            formIast: best.formIast,
            formDeva: iastToDeva(best.formIast),
            stem: best.stem,
            stemDeva: iastToDeva(best.stem),
            gender: best.gender,
            patternId: best.patternId,
            cases: best.cases.slice(0, 4),
            meaning: best.meaning,
            natva: best.natva,
            sandhi: c.sandhi,
            sklonovacUrl: url,
          };
        }
      }
    } else {
      // I s diakritikou zkus ASCII fallback pro případ drobného rozdílu v nosovce/retroflexu, ale jen po selhání exactMap
      for (const c of cands) {
        const hits = this.nominalMap.get(c.word);
        if (hits && hits.length) {
          const best = hits.slice().sort((a, b) => b.prio - a.prio)[0];
          const url = best.customizable
            ? `/sanskrt/?pattern=${encodeURIComponent(best.patternId)}&word=${encodeURIComponent(best.stem)}&form=${encodeURIComponent(toAsciiKey(best.formIast))}#sklonovac`
            : `/sanskrt/?pattern=${encodeURIComponent(best.patternId)}&form=${encodeURIComponent(toAsciiKey(best.formIast))}#sklonovac`;
          return {
            kind: 'noun',
            isCurated: true,
            score: best.prio + 8 - c.penalty * 3,
            formIast: best.formIast,
            formDeva: iastToDeva(best.formIast),
            stem: best.stem,
            stemDeva: iastToDeva(best.stem),
            gender: best.gender,
            patternId: best.patternId,
            cases: best.cases.slice(0, 4),
            meaning: best.meaning,
            natva: best.natva,
            sandhi: c.sandhi,
            sklonovacUrl: url,
          };
        }
      }
    }

    // 3. Neohebná částice / příslovce (Avyaya)
    for (const c of cands) {
      const ind = this.indeclMap.get(c.word);
      if (ind) {
        return {
          kind: 'indeclinable',
          score: 114 - c.penalty * 3,
          formIast: ind.formIast,
          formDeva: iastToDeva(ind.formIast),
          partOfSpeech: ind.kind,
          meaning: ind.meaning,
          sandhi: c.sandhi,
          gramatikaUrl: '/sanskrt/#gramatika',
        };
      }
    }

    // 4. Přímá shoda jednoho kmene v rozšířeném 5 500členném slovníku védánty (např. kaivalya, aṅkurā, pravālā)
    for (const c of cands) {
      const lexExact = this.samasaAnalyzer.lexMap.get(c.word);
      if (lexExact && lexExact.pat && c.word.length >= 4 && !['pre', 'neg', 'suffix'].includes(lexExact.kind)) {
        // Pāṇini 8.3.17 (visarga-lopa): mužský kmen na -a (a-m) zakončený dlouhým -ā (aṅkurā iva, pravālā iva!)
        // je VŽDY 1. pád mn. č. (-āḥ → -ā před znělou hláskou či samohláskou), NIKOLI holý kmen!
        let detectedCases = ['základní kmen (prātipadika)'];
        let detectedSandhi = c.sandhi;
        if (c.penalty === 0 && cleanedIast.endsWith('ā') && lexExact.pat === 'a-m') {
          detectedCases = ['1. pád mn. č. (-āḥ → -ā · nominativ)'];
          detectedSandhi = 'visarga-lopa (-āḥ → -ā před samohláskou či znělou souhláskou · Pāṇini 8.3.17)';
        } else if (c.penalty === 0 && cleanedIast.endsWith('ā') && lexExact.pat === 'aa-f') {
          detectedCases = ['1. pád j. č. (-ā · nominativ)'];
        }
        return {
          kind: 'noun',
          score: 94 - c.penalty * 3,
          formIast: c.penalty === 0 ? cleanedIast : c.word,
          formDeva: iastToDeva(c.penalty === 0 ? cleanedIast : c.word),
          stem: lexExact.lemma,
          stemDeva: iastToDeva(lexExact.lemma),
          gender: lexExact.pos || 'jméno',
          patternId: lexExact.pat,
          cases: detectedCases,
          meaning: lexExact.meaning || '',
          natva: false,
          sandhi: detectedSandhi,
          sklonovacUrl: `/sanskrt/?pattern=${encodeURIComponent(lexExact.pat)}&word=${encodeURIComponent(lexExact.lemma)}&form=${encodeURIComponent(c.word)}#sklonovac`,
        };
      }
    }

    // 5. Obecný algoritmický analyzátor pro libovolné další skloňované jméno (např. samuccayaḥ, viniścayaḥ, kṣatriyasya)
    //    VŽDY upřednostni pravidlo, jehož kmen existuje v našem slovníku/korpusu (zabrání chybnému -ayaḥ místo -aḥ u samuccayaḥ!)
    if (ascii.length >= 4) {
      let bestHit = null;
      for (const c of cands) {
        for (const rule of ALGO_NOUN_RULES) {
          if (c.word.endsWith(rule.suf) && c.word.length >= rule.suf.length + 3) {
            // Slovesné tvary na -yate / -ate / -ante / -īte nikdy neposílej do -e (7. pád j. č.)
            if (rule.suf === 'e' && /(?:yate|ate|ante|ite|ete)$/.test(c.word)) continue;
            const rawBase = c.word.slice(0, -rule.suf.length);
            const iastCand =
              c.penalty === 0 && cleanedIast.length >= rule.suf.length + 3
                ? cleanedIast.slice(0, -rule.suf.length) + rule.stemAdd
                : rawBase + rule.stemAdd;
            const stemAscii = rawBase + toAsciiKey(rule.stemAdd);

            const dictEntry = typeof dictLookup === 'function' ? dictLookup(stemAscii, c.word, ascii) : null;
            const lexFallback = this.samasaAnalyzer.lexMap.get(stemAscii) || null;
            const corpusFallback = this.samasaAnalyzer.corpusMap
              ? this.samasaAnalyzer.corpusMap[c.word] || this.samasaAnalyzer.corpusMap[stemAscii] || null
              : null;
            if (!rule.strong && !dictEntry && !lexFallback && !corpusFallback && !/[āīūṛṝḷṅñṭḍṇśṣṃṁḥ]/.test(cleanedIast)) {
              continue;
            }
            const prettyStem = dictEntry?.word || lexFallback?.lemma || iastCand;
            let chosenPat = lexFallback?.pat || rule.pattern;
            let chosenCase = rule.caseText;
            if (rule.suf === 'aya') {
              if (cleanedIast.endsWith('ayā') || chosenPat === 'aa-f') {
                chosenPat = 'aa-f';
                chosenCase = '3. pád j. č. žen. (-ayā · instrumentál)';
              } else if (cleanedIast.endsWith('āya')) {
                chosenCase = '4. pád j. č. (-āya · dativ)';
              }
            }
            const natvaNote =
              (rule.suf === 'ena' || rule.suf === 'anam' || rule.suf === 'ani' || rule.suf === 'ina' || rule.suf === 'una') &&
              needsNatva(rawBase);

            const meaning = dictEntry?.meaning || lexFallback?.meaning || (corpusFallback ? corpusFallback[0] : '');
            const hitScore = (meaning ? 98 : 74) - c.penalty * 4;
            const candHit = {
              kind: 'noun',
              score: hitScore,
              formIast: c.penalty === 0 ? cleanedIast : c.word,
              formDeva: iastToDeva(c.penalty === 0 ? cleanedIast : c.word),
              stem: prettyStem,
              stemDeva: iastToDeva(prettyStem),
              gender: lexFallback?.pos || rule.gender,
              patternId: chosenPat,
              cases: [chosenCase],
              meaning,
              natva: natvaNote,
              sandhi: c.sandhi,
              sklonovacUrl: `/sanskrt/?pattern=${encodeURIComponent(chosenPat)}&word=${encodeURIComponent(prettyStem)}&form=${encodeURIComponent(c.word)}#sklonovac`,
            };
            if (!bestHit || candHit.score > bestHit.score) {
              bestHit = candHit;
              if (meaning && c.penalty === 0) return bestHit;
            }
          }
        }
      }
      if (bestHit) return bestHit;
    }

    return null;
  }

  // --------------------------------------------------------------------------
  // 6b. Úplný rozkladač Pāṇiniho vnějšího sandhi dvou slov:
  //     - pravé spojky/částice: -iti/-īti/-eti, -eva/-aiva, -api/-apy/-āpi, -iva
  //     - levé spojky/částice s pravidly savarṇa-dīrgha, guṇa (a+i=e, a+u=o), vṛddhi (a+e=ai) a yaṇ (i/u -> y/v):
  //       ca (cā/ce/co/cai), na (nā/ne/no/nai), eva (evā/eve/evo/evai), atra/tatra/yatra (atrā/atro/atrai…),
  //       tathā/yathā/atha (tatho/tathe/tathai, yatho/yathe/yathai, atho/athai), vā (vā/ve/vo/vai),
  //       tu (tv-), hi (hy-), iti (ity-), api (apy-)
  //     - avagraha elize počátečního a- po -e/-o
  // --------------------------------------------------------------------------
  _analyzeExternalSandhiFusion(ascii, cleanedIast, dictLookup, opts) {
    if (!ascii || ascii.length < 3) return null;
    const subOpts = { ...(opts || {}), forceSanskrit: true, _noFusion: true };

    const tryPair = (leftWord, particleWord, particleCz, sandhiDesc, particleOnLeft = false) => {
      if (!leftWord || leftWord.length < 2) return null;
      const sub = this.analyze(leftWord, dictLookup, subOpts);
      if (!sub || !sub.primary) return null;
      const p = sub.primary;
      const hasRealMeaning = Boolean(p.wholeMeaning || p.meaning || p.czechForm);
      if (!hasRealMeaning) return null;
      // Nepřijímej slabé náhodné shody u krátkých levých částic
      if (p.score < 90 && !p.isCurated && p.kind !== 'verb' && p.kind !== 'pronoun' && p.kind !== 'indeclinable') {
        return null;
      }

      // Obohať vrácenou kartu o přesnou poznámku o sandhi spojení se spojkou/částicí
      const cloned = { ...p };
      const descPart = sandhiDesc ? ` · ${sandhiDesc}` : '';
      const tag = particleOnLeft
        ? `sandhi (${particleWord} + ${leftWord} → ${cleanedIast} · „${particleCz}“${descPart})`
        : `sandhi (${leftWord} + ${particleWord} → ${cleanedIast} · „${particleCz}“${descPart})`;
      if (cloned.kind === 'verb') {
        cloned.sandhiNotes = [...(cloned.sandhiNotes || []), tag];
        if (cloned.czechForm) {
          cloned.czechForm = particleOnLeft
            ? `${particleCz}: ${cloned.czechForm}`
            : `${cloned.czechForm} (${particleCz})`;
        }
      } else if (cloned.kind === 'samasa') {
        cloned.sandhiNotes = [...(cloned.sandhiNotes || []), tag];
        if (cloned.wholeMeaning) {
          cloned.wholeMeaning = particleOnLeft
            ? `${particleCz} · ${cloned.wholeMeaning}`
            : `${cloned.wholeMeaning} (${particleCz})`;
        }
      } else {
        cloned.sandhi = cloned.sandhi ? `${cloned.sandhi} · ${tag}` : tag;
        if (cloned.czechForm) {
          cloned.czechForm = particleOnLeft
            ? `${particleCz} · ${cloned.czechForm}`
            : `${cloned.czechForm} (+ ${particleWord}: ${particleCz})`;
        }
        if (cloned.meaning) {
          cloned.meaning = particleOnLeft
            ? `${particleCz} · ${cloned.meaning}`
            : `${cloned.meaning} (+ ${particleWord}: ${particleCz})`;
        }
      }
      return { primary: cloned, secondary: null };
    };

    // 1. Koncové citační -iti / -ity / -eti / -ety
    if (/(?:iti|ity)$/.test(ascii) && ascii.length >= 5) {
      const base = ascii.slice(0, -3);
      const res =
        tryPair(base + 'i', 'iti', 'takto — uzavření citace', 'savarṇa-dīrgha i+i→ī') ||
        tryPair(base, 'iti', 'takto — uzavření citace', 'přímé spojení');
      if (res) return res;
    }
    if (/(?:eti|ety)$/.test(ascii) && ascii.length >= 5) {
      const base = ascii.slice(0, -3);
      const res = tryPair(base + 'a', 'iti', 'takto — uzavření citace', 'guṇa a+i→e');
      if (res) return res;
    }

    // 2. Koncové zdůrazňovací -eva / -aiva
    if (ascii.endsWith('aiva') && ascii.length >= 6) {
      const base = ascii.slice(0, -4);
      const res = tryPair(base + 'a', 'eva', 'právě, jedině', 'vṛddhi a+e→ai');
      if (res) return res;
    }
    if (ascii.endsWith('eva') && ascii.length >= 6) {
      const base = ascii.slice(0, -3);
      const res = tryPair(base, 'eva', 'právě, jedině', 'přímé spojení');
      if (res) return res;
    }

    // 3. Koncové -api / -apy a přirovnávací -iva
    if (/(?:api|apy)$/.test(ascii) && ascii.length >= 6) {
      const base = ascii.slice(0, -3);
      const res =
        tryPair(base + 'a', 'api', 'také, i, dokonce', 'savarṇa-dīrgha a+a→ā') ||
        (base.endsWith('y') ? tryPair(base.slice(0, -1) + 'i', 'api', 'také, i, ačkoliv', 'yaṇ i+a→ya') : null) ||
        tryPair(base, 'api', 'také, i, dokonce', 'přímé spojení');
      if (res) return res;
    }
    if (ascii.endsWith('iva') && ascii.length >= 6) {
      const base = ascii.slice(0, -3);
      const res =
        tryPair(base + 'i', 'iva', 'jako, jakoby', 'savarṇa-dīrgha i+i→ī') ||
        tryPair(base, 'iva', 'jako, jakoby', 'přímé spojení');
      if (res) return res;
    }

    // 3b. Koncové -eha (-a + iha „zde“, např. asyeha = asya + iha, tasyeha = tasya + iha, yasyeha = yasya + iha)
    if (ascii.endsWith('eha') && ascii.length >= 6) {
      const base = ascii.slice(0, -3);
      const res = tryPair(base + 'a', 'iha', 'zde, v tomto světě', 'guṇa a+i→e');
      if (res) return res;
    }

    // 4. Všechna Pāṇiniho samohlásková sandhi na LEVÉ hranici spojky/částice
    //    (savarṇa-dīrgha a+a=ā · guṇa a+i=e, a+u=o · vṛddhi a+e=ai · yaṇ i/u=y/v)
    //    Např. cordhvaṃ = ca + ūrdhvam · atrocyate = atra + ucyate · tathopalabhyate = tathā + upalabhyate · ityuktam = iti + uktam
    const LEFT_SANDHI_RULES = [
      // Delší příslovce/spojky (tathā, yathā, tatra, yatra, atra, atha, eva)
      { pre: 'tathā', p: 'tathā', cz: 'tak, stejně tak', add: ['a', 'ā'], desc: 'savarṇa-dīrgha', min: 7 },
      { pre: 'tatho', p: 'tathā', cz: 'tak, stejně tak', add: ['u', 'ū'], desc: 'guṇa (ā+u/ū→o)', min: 7 },
      { pre: 'tathe', p: 'tathā', cz: 'tak, stejně tak', add: ['i', 'ī'], desc: 'guṇa (ā+i/ī→e)', min: 7 },
      { pre: 'tathai', p: 'tathā', cz: 'tak, stejně tak', add: ['e'], desc: 'vṛddhi (ā+e→ai)', min: 8 },
      { pre: 'yathā', p: 'yathā', cz: 'jak, jako', add: ['a', 'ā'], desc: 'savarṇa-dīrgha', min: 7 },
      { pre: 'yatho', p: 'yathā', cz: 'jak, jako', add: ['u', 'ū'], desc: 'guṇa (ā+u/ū→o)', min: 7 },
      { pre: 'yathe', p: 'yathā', cz: 'jak, jako', add: ['i', 'ī'], desc: 'guṇa (ā+i/ī→e)', min: 7 },
      { pre: 'yathai', p: 'yathā', cz: 'jak, jako', add: ['e'], desc: 'vṛddhi (ā+e→ai)', min: 8 },
      { pre: 'tatrā', p: 'tatra', cz: 'tam, v tom', add: ['a', 'ā'], desc: 'savarṇa-dīrgha', min: 7 },
      { pre: 'tatro', p: 'tatra', cz: 'tam, v tom', add: ['u', 'ū'], desc: 'guṇa (a+u/ū→o)', min: 7 },
      { pre: 'tatre', p: 'tatra', cz: 'tam, v tom', add: ['i', 'ī'], desc: 'guṇa (a+i/ī→e)', min: 7 },
      { pre: 'tatrai', p: 'tatra', cz: 'tam, v tom', add: ['e'], desc: 'vṛddhi (a+e→ai)', min: 8 },
      { pre: 'yatrā', p: 'yatra', cz: 'kde', add: ['a', 'ā'], desc: 'savarṇa-dīrgha', min: 7 },
      { pre: 'yatro', p: 'yatra', cz: 'kde', add: ['u', 'ū'], desc: 'guṇa (a+u/ū→o)', min: 7 },
      { pre: 'yatrai', p: 'yatra', cz: 'kde', add: ['e'], desc: 'vṛddhi (a+e→ai)', min: 8 },
      { pre: 'atrā', p: 'atra', cz: 'zde', add: ['a', 'ā'], desc: 'savarṇa-dīrgha', min: 6 },
      { pre: 'atro', p: 'atra', cz: 'zde', add: ['u', 'ū'], desc: 'guṇa (a+u/ū→o)', min: 6 },
      { pre: 'atre', p: 'atra', cz: 'zde', add: ['i', 'ī'], desc: 'guṇa (a+i/ī→e)', min: 6 },
      { pre: 'atrai', p: 'atra', cz: 'zde', add: ['e'], desc: 'vṛddhi (a+e→ai)', min: 7 },
      { pre: 'atho', p: 'atha', cz: 'nyní, poté', add: ['u', 'ū'], desc: 'guṇa (a+u/ū→o)', min: 6 },
      { pre: 'athai', p: 'atha', cz: 'nyní, poté', add: ['e'], desc: 'vṛddhi (a+e→ai)', min: 7 },
      { pre: 'evā', p: 'eva', cz: 'právě, jedině', add: ['a', 'ā'], desc: 'savarṇa-dīrgha', min: 6 },
      { pre: 'evo', p: 'eva', cz: 'právě, jedině', add: ['u', 'ū'], desc: 'guṇa (a+u/ū→o)', min: 6 },
      { pre: 'eve', p: 'eva', cz: 'právě, jedině', add: ['i', 'ī'], desc: 'guṇa (a+i/ī→e)', min: 6 },
      { pre: 'evai', p: 'eva', cz: 'právě, jedině', add: ['e'], desc: 'vṛddhi (a+e→ai)', min: 7 },
      // Yaṇ-sandhi částic (iti -> ity-, api -> apy-, tu -> tv-, hi -> hy-)
      { pre: 'ity', p: 'iti', cz: 'takto', add: [''], desc: 'yaṇ-sandhi (iti+samohl.→ity)', min: 6, vowelAfter: true },
      { pre: 'apy', p: 'api', cz: 'také, i', add: [''], desc: 'yaṇ-sandhi (api+samohl.→apy)', min: 6, vowelAfter: true },
      { pre: 'tv', p: 'tu', cz: 'avšak', add: [''], desc: 'yaṇ-sandhi (tu+samohl.→tv)', min: 5, vowelAfter: true },
      { pre: 'hy', p: 'hi', cz: 'neboť, zajisté', add: [''], desc: 'yaṇ-sandhi (hi+samohl.→hy)', min: 5, vowelAfter: true },
      // Krátké klíčové částice ca (a, i) a na (ne, nikoli) a vā (nebo)
      { pre: 'cā', p: 'ca', cz: 'a, i', add: ['a', 'ā'], desc: 'savarṇa-dīrgha (ca+a/ā→cā)', min: 5 },
      { pre: 'co', p: 'ca', cz: 'a, i', add: ['ū', 'u'], desc: 'guṇa (ca+u/ū→co)', min: 5 },
      { pre: 'ce', p: 'ca', cz: 'a, i', add: ['i', 'ī'], desc: 'guṇa (ca+i/ī→ce)', min: 5 },
      { pre: 'cai', p: 'ca', cz: 'a, i', add: ['e'], desc: 'vṛddhi (ca+e→cai)', min: 6 },
      { pre: 'nā', p: 'na', cz: 'ne, nikoli', add: ['a', 'ā'], desc: 'savarṇa-dīrgha (na+a/ā→nā)', min: 5 },
      { pre: 'no', p: 'na', cz: 'ne, nikoli', add: ['u', 'ū'], desc: 'guṇa (na+u/ū→no)', min: 5 },
      { pre: 'ne', p: 'na', cz: 'ne, nikoli', add: ['i', 'ī'], desc: 'guṇa (na+i/ī→ne)', min: 5 },
      { pre: 'nai', p: 'na', cz: 'ne, nikoli', add: ['e'], desc: 'vṛddhi (na+e→nai)', min: 6 },
      { pre: 'vā', p: 'vā', cz: 'nebo', add: ['a', 'ā'], desc: 'savarṇa-dīrgha (vā+a/ā→vā)', min: 6 },
      { pre: 'vo', p: 'vā', cz: 'nebo', add: ['u', 'ū'], desc: 'guṇa (vā+u/ū→vo)', min: 6 },
      { pre: 've', p: 'vā', cz: 'nebo', add: ['i', 'ī'], desc: 'guṇa (vā+i/ī→ve)', min: 6 },
      { pre: 'vai', p: 'vā', cz: 'nebo', add: ['e'], desc: 'vṛddhi (vā+e→vai)', min: 6 },
    ];

    for (const rule of LEFT_SANDHI_RULES) {
      if (cleanedIast.startsWith(rule.pre) && ascii.length >= rule.min) {
        const restIast = cleanedIast.slice(rule.pre.length);
        if (!restIast || restIast.length < 2) continue;
        if (rule.vowelAfter && !/^[aāiīuūṛeo]/.test(restIast)) continue;
        for (const v of rule.add) {
          const res = tryPair(v + restIast, rule.p, rule.cz, rule.desc, true);
          if (res) return res;
        }
      }
    }

    // 5. Avagraha elize počátečního a- po -e / -o (např. ’nyat -> anyat, ’sau -> asau, ’tha -> atha, ’bhūt -> abhūt, ’rthaḥ -> arthaḥ)
    //    NIKDY negeneruj falešnou samásu pouhým přilepením a- (jagan ≠ a-jagan!)
    if (ascii.length >= 3 && !/^[aeiou]/.test(ascii)) {
      const avRes = this.analyze('a' + cleanedIast, dictLookup, subOpts);
      if (avRes && avRes.primary && avRes.primary.kind !== 'samasa') {
        const p = avRes.primary;
        const hasReal = Boolean(p.wholeMeaning || p.meaning || p.czechForm || p.root?.meaning);
        if (hasReal && p.score >= 98) {
          const cloned = { ...p };
          const avNote = `avagraha-sandhi (’${cleanedIast} = a${cleanedIast} po koncovém -e / -o)`;
          if (cloned.kind === 'verb') cloned.sandhiNotes = [...(cloned.sandhiNotes || []), avNote];
          else cloned.sandhi = cloned.sandhi ? `${cloned.sandhi} · ${avNote}` : avNote;
          return { primary: cloned, secondary: null };
        }
      }
    }

    // 6. Pāṇini 8.4.63 počáteční souhláskové sandhi ś → ch po -t/-c/-n (např. charīrāt -> śarīrāt, chṛṇu -> śṛṇu, chāstrāt -> śāstrāt)
    if (cleanedIast.startsWith('ch') && ascii.length >= 4) {
      const shWord = 'ś' + cleanedIast.slice(2);
      const shRes = this.analyze(shWord, dictLookup, subOpts);
      if (shRes && shRes.primary && Boolean(shRes.primary.czechForm || shRes.primary.wholeMeaning || shRes.primary.meaning)) {
        const cloned = { ...shRes.primary };
        const chNote = `souhláskové sandhi (ś → ch po předchozím -t/-c/-n · Pāṇini 8.4.63: ${cleanedIast} = ${shWord})`;
        if (cloned.kind === 'verb') cloned.sandhiNotes = [...(cloned.sandhiNotes || []), chNote];
        else cloned.sandhi = cloned.sandhi ? `${cloned.sandhi} · ${chNote}` : chNote;
        return { primary: cloned, secondary: null };
      }
    }

    // 7. OBECNÝ PĀṆINIHO ROZKLADAČ VNĚJŠÍHO SANDHI DVOU SLOV (např. tasyaitasya = tasya + etasya, tasyaiṣa = tasya + eṣa,
    //    ātmaivedaṃ = ātmaiva + idam, apīdaṃ = api + idam, hīme = hi + ime, viśvasyaikaṃ = viśvasya + ekam, hovācājātaśatruḥ = hovāca + ajātaśatruḥ)
    const pairHit = this._analyzeGeneralTwoWordSandhi(cleanedIast, dictLookup, opts);
    if (pairHit) return pairHit;

    return null;
  }

  _analyzeGeneralTwoWordSandhi(cleanedIast, dictLookup, opts) {
    if (!cleanedIast || cleanedIast.length < 4 || cleanedIast.includes('-')) return null;
    const subOpts = { ...(opts || {}), forceSanskrit: true, _noFusion: true };
    const candidates = [];

    // Vygeneruj všechna Pāṇiniho možná rozhraní 2 slov uvnitř cleanedIast (od i=1 pro 2znakové částice hi/ca/na/vā/tu/sa)
    for (let i = 1; i <= cleanedIast.length - 2; i++) {
      const ch = cleanedIast[i];
      const ch2 = cleanedIast.slice(i, i + 2);
      const pre = cleanedIast.slice(0, i);
      const post1 = cleanedIast.slice(i + 1);
      const post2 = cleanedIast.slice(i + 2);

      // Vṛddhi: ai -> a/ā + e, au -> a/ā + o (např. tasyaitasya = tasya + etasya, viśvasyaikaṃ = viśvasya + ekam)
      if (ch2 === 'ai' && post2.length >= 2) {
        candidates.push([pre + 'a', 'e' + post2, 'vṛddhi-sandhi (a + e → ai)']);
        candidates.push([pre + 'ā', 'e' + post2, 'vṛddhi-sandhi (ā + e → ai)']);
      } else if (ch2 === 'au' && post2.length >= 2) {
        candidates.push([pre + 'a', 'o' + post2, 'vṛddhi-sandhi (a + o → au)']);
      }
      // Guṇa: e -> a/ā + i/ī, o -> a/ā + u/ū (např. ātmaivedaṃ = ātmaiva + idam, somyedam = somya + idam, eveha = eva + iha)
      if (ch === 'e' && post1.length >= 2) {
        candidates.push([pre + 'a', 'i' + post1, 'guṇa-sandhi (a + i → e)']);
        candidates.push([pre + 'ā', 'i' + post1, 'guṇa-sandhi (ā + i → e)']);
        candidates.push([pre + 'a', 'ī' + post1, 'guṇa-sandhi (a + ī → e)']);
      } else if (ch === 'o' && post1.length >= 2) {
        candidates.push([pre + 'a', 'u' + post1, 'guṇa-sandhi (a + u → o)']);
        candidates.push([pre + 'ā', 'u' + post1, 'guṇa-sandhi (ā + u → o)']);
        candidates.push([pre + 'a', 'ū' + post1, 'guṇa-sandhi (a + ū → o)']);
      }
      // Savarṇa-dīrgha: ā -> a/ā + a/ā, ī -> i/ī + i/ī, ū -> u/ū + u/ū (např. apīdaṃ = api + idam, hīme = hi + ime, bhīṣāsmād = bhīṣā + asmād)
      if (ch === 'ā' && post1.length >= 2) {
        candidates.push([pre + 'a', 'a' + post1, 'savarṇa-dīrgha (a + a → ā)']);
        candidates.push([pre + 'a', 'ā' + post1, 'savarṇa-dīrgha (a + ā → ā)']);
        candidates.push([pre + 'ā', 'a' + post1, 'savarṇa-dīrgha (ā + a → ā)']);
      } else if (ch === 'ī' && post1.length >= 2) {
        candidates.push([pre + 'i', 'i' + post1, 'savarṇa-dīrgha (i + i → ī)']);
        candidates.push([pre + 'i', 'ī' + post1, 'savarṇa-dīrgha (i + ī → ī)']);
      } else if (ch === 'ū' && post1.length >= 2) {
        candidates.push([pre + 'u', 'u' + post1, 'savarṇa-dīrgha (u + u → ū)']);
      }
      // Souhláskové spojení na hranici -d / -t / -m / -n / -r / -o (např. tasmādapi, yadidam, tadetat, kiñcidapi)
      if (/[dtmnsr]/.test(ch) && post1.length >= 2 && i >= 2) {
        candidates.push([pre + ch, post1, 'vnější sandhi spojení dvou slov']);
      }
    }

    const getTrans = (p) => {
      if (!p) return '';
      return String(p.czechForm || p.wholeMeaning || p.meaning || '').trim();
    };
    const isSolidWord = (p) => {
      if (!p) return false;
      const tr = getTrans(p);
      if (!tr) return false;
      if (p.kind === 'pronoun' || p.kind === 'indeclinable') return p.score >= 104;
      if (p.kind === 'noun') return Boolean(p.isCurated || p.score >= 96);
      if (p.kind === 'verb') return p.score >= 106;
      return false;
    };

    let best = null;
    const seenPairs = new Set();
    for (const [w1, w2, ruleDesc] of candidates) {
      const pk = `${w1}|${w2}`;
      if (seenPairs.has(pk)) continue;
      seenPairs.add(pk);
      if (w1.length < 2 || w2.length < 2) continue;

      const r1 = this.analyze(w1, dictLookup, subOpts);
      if (!r1 || !isSolidWord(r1.primary)) continue;
      const r2 = this.analyze(w2, dictLookup, subOpts);
      if (!r2 || !isSolidWord(r2.primary)) continue;

      const p1 = r1.primary;
      const p2 = r2.primary;
      const bonus =
        (p1.kind === 'pronoun' || p1.kind === 'indeclinable' ? 14 : p1.isCurated ? 10 : 0) +
        (p2.kind === 'pronoun' || p2.kind === 'indeclinable' ? 14 : p2.isCurated ? 10 : 0);
      const totalScore = p1.score + p2.score + bonus;

      if (!best || totalScore > best.totalScore) {
        best = { w1, w2, ruleDesc, p1, p2, totalScore };
      }
    }

    if (!best) return null;

    const cleanCzPiece = (p) => {
      const raw = getTrans(p).replace(/\s*\([^)]*\)\s*$/g, '').trim();
      return lowercaseCzGloss(raw || getTrans(p));
    };
    const buildItemSummary = (w, p, num) => {
      const links = [];
      if (p.sklonovacUrl) links.push({ kind: 'decl', label: 'Skloňovač', href: p.sklonovacUrl });
      if (p.korenyUrl) links.push({ kind: 'root', label: 'Kořen', href: p.korenyUrl });
      if (p.casovacUrl) links.push({ kind: 'conj', label: 'Časovač', href: p.casovacUrl });
      if (p.gramatikaUrl) links.push({ kind: 'gram', label: 'Mluvnice', href: p.gramatikaUrl });
      const pos =
        p.kind === 'pronoun'
          ? `zájmeno (${p.lemma})`
          : p.kind === 'indeclinable'
          ? p.partOfSpeech || 'neohebný výraz'
          : p.kind === 'verb'
          ? `sloveso (${p.root?.root || ''})`
          : `jméno (${p.stem || w})`;
      const firstCase =
        p.kind === 'verb'
          ? [p.tenseLabel, p.personLabel].filter(Boolean).join(' · ')
          : p.cases?.[0] || '';
      return {
        num,
        wordIast: w,
        deva: iastToDeva(w),
        pos,
        caseTag: firstCase,
        meaning: lowercaseCzGloss(getTrans(p)),
        links,
      };
    };

    const m1 = buildItemSummary(best.w1, best.p1, 1);
    const m2 = buildItemSummary(best.w2, best.p2, 2);
    const combinedCz = `${cleanCzPiece(best.p1)} + ${cleanCzPiece(best.p2)}`;

    return {
      primary: {
        kind: 'sandhi_pair',
        score: 112,
        rawInput: cleanedIast,
        fullDeva: iastToDeva(cleanedIast),
        sandhiRule: best.ruleDesc,
        wholeMeaning: combinedCz,
        members: [m1, m2],
        sandhiUrl: '/sanskrt/#sandhi',
      },
      secondary: null,
    };
  }

  // --------------------------------------------------------------------------
  // 7. Hlavní metoda analyze(rawQuery, dictLookup?, opts?)
  //    Vrací buď { primary, secondary } nebo null (pro běžné české dotazy)
  // --------------------------------------------------------------------------
  analyze(rawQuery, dictLookup = null, opts = null) {
    const raw = String(rawQuery || '').trim();
    if (!raw || raw.length < 2) return null;

    // 1. Vyluč české výrazy s českou diakritikou
    if (/[ěščřžýáíéóúůďťň]/i.test(raw)) return null;

    // 2. Víceslovné dotazy bez sanskrtské diakritiky/dévanágarí vynech (typicky český fulltext)
    const hasSktScript = /[\u0900-\u097Fāīūṛṝḷṅñṭḍṇśṣṃṁḥ]/.test(raw);
    const forceSkt = Boolean(opts && opts.forceSanskrit);
    if (/\s+/.test(raw) && !hasSktScript && !forceSkt) return null;

    const firstToken = raw.split(/\s+/)[0] || raw;
    const cleanedIast = devaToIast(firstToken)
      .replace(/^[√\s.,;:!?()\[\]„“"«»—–*_-]+/, '')
      .replace(/[\s.,;:!?()\[\]„“"«»—–।॥0-9*_-]+$/g, '')
      .toLowerCase();
    const ascii = toAsciiKey(cleanedIast);
    if (ascii.length < 2) return null;

    // 3. Česká stop-slova bez diakritiky (když není zadaný sanskrt ani vynuceno kliknutím na sanskrtské slovo)
    if (!hasSktScript && !forceSkt && CZECH_STOPWORDS.has(ascii)) return null;

    // 4. Spusť souběžně slovesný, jmenný/zájmenný i samásový rozbor
    //    U zjevných vnějších sandhi částic (ity + samohláska, např. ityuktam/ityāha) zkus nejprve sandhi rozklad, aby je neroztrhala samāsa!
    if (!opts?._noFusion && /^(?:ity|apy)[aāiīuūṛeo]/.test(cleanedIast) && ascii.length >= 6) {
      const earlyFusion = this._analyzeExternalSandhiFusion(ascii, cleanedIast, dictLookup, opts);
      if (earlyFusion) return earlyFusion;
    }

    let verbMatches = this.verbAnalyzer.analyze(firstToken);
    // Slovesné koncové sandhi (-nn -> -n u příčestí paśyann/kurvann, -en/-yan/-ac/-aj -> -t u optativu bhaven/syāc)
    if (!verbMatches.length && ascii.endsWith('nn') && ascii.length >= 5) {
      verbMatches = this.verbAnalyzer.analyze(cleanedIast.slice(0, -1));
    } else if (!verbMatches.length && /(?:en|yan|ac|aj)$/.test(ascii) && ascii.length >= 4) {
      verbMatches = this.verbAnalyzer.analyze(cleanedIast.slice(0, -1) + 't');
    }
    const topVerb = verbMatches[0] || null;
    const nomMatch = this._analyzeNominal(ascii, cleanedIast, dictLookup);

    // Získej případný vědecký záznam celé složeniny ze slovníku (etymology-index.json) pro přesný typ samásy a celkový překlad
    const wholeDict = typeof dictLookup === 'function' ? dictLookup(ascii, ascii, ascii) : null;
    // Cvi-složeniny (sādhāraṇīkaroti, ekībhavati, viṣayīkaroti…) rozpoznej vždy jako první!
    const cviMatch = ascii.length >= 6 ? this.samasaAnalyzer.analyzeCvi(ascii, cleanedIast, this.verbAnalyzer) : null;
    // Běžný samāsa rozbor spouštěj u delších slov (nebo slov se spojovníkem), když nejde o jednoznačné prosté sloveso/příčestí, zájmeno/částici ani kurátorované jednoduché jméno (tamaso, manasā, tapasā, tattva, samādhi…)
    const isStrongSimpleVerb = Boolean(
      topVerb &&
      !cleanedIast.includes('-') &&
      (topVerb.score >= 112 || (topVerb.root?.core && topVerb.score >= 106) || (topVerb.score >= 100 && ascii.length <= 7))
    );
    const isPronounOrIndecl = Boolean(nomMatch && (nomMatch.kind === 'pronoun' || nomMatch.kind === 'indeclinable'));
    const isCuratedSimpleNoun = Boolean(
      nomMatch && nomMatch.isCurated && !cleanedIast.includes('-') && nomMatch.score >= 106
    );
    const samasaMatch =
      cviMatch ||
      (!isStrongSimpleVerb && !isPronounOrIndecl && !isCuratedSimpleNoun && ascii.length >= 6
        ? this.samasaAnalyzer.analyze(ascii, cleanedIast, wholeDict, this.verbAnalyzer)
        : null);

    const verbRes = topVerb ? this._wrapVerb(topVerb, firstToken) : null;

    // Pokud byla úspěšně rozložena smysluplná složenina (2+ členy), dej jí prioritu před generickým rozborem celku jako jednoho slova!
    // ZLATÉ PRAVIDLO ŽIVÉ STRÁNKY: pokud máme přímý autentický překlad této samásy z 3. oddílu téže stránky, použij jej na 1. místě!
    if (samasaMatch) {
      if (opts?.pageContext?.directGloss) {
        samasaMatch.wholeMeaning = opts.pageContext.directGloss;
        samasaMatch.corpusSource = 'překlad z tohoto verše';
      }
      // BRONZOVÉ PRAVIDLO: i když překlad samásy pochází z korpusu nebo z verše, doplň k němu český pád a číslo!
      if (samasaMatch.wholeMeaning && samasaMatch.wholeCase && !/\[česky\s/i.test(samasaMatch.wholeMeaning)) {
        const br = sktCaseBracketToCz(samasaMatch.wholeCase);
        if (br) samasaMatch.wholeMeaning = `${samasaMatch.wholeMeaning}${br}`;
      }
      const sec = verbRes && verbRes.score >= 100 ? verbRes : null;
      return { primary: samasaMatch, secondary: sec };
    }

    // Pokud nic silného nenašlo (nebo jen prázdné generické jméno BEZ českého překladu — STŘÍBRNÉ PRAVIDLO!),
    // zkus rozdělit vnější sandhi (-iti, -eva, -api, cā-, nā-, ch->ś, obecné dvousloví tasyaitasya = tasya + etasya, avagraha ’X)!
    const nomHasMeaning = Boolean(nomMatch && (nomMatch.meaning || nomMatch.czechForm));
    if (!opts?._noFusion && ((!verbRes && !nomMatch) || (!verbRes && nomMatch && !nomHasMeaning))) {
      const fusion = this._analyzeExternalSandhiFusion(ascii, cleanedIast, dictLookup, opts);
      if (fusion) return fusion;
    }

    // STŘÍBRNÉ PRAVIDLO: Tmavé okno gramatického rozboru NESMÍ NIKDY zobrazit vymyšlený kmen bez českého překladu!
    const enforceSilverRule = (resObj) => {
      if (!resObj || !resObj.primary) return null;
      const p = resObj.primary;
      const hasTrans = Boolean(p.czechForm || p.wholeMeaning || p.meaning);
      if (hasTrans) return resObj;
      // Pokud selhalo na chybějícím překladu, ještě naposledy zkus obecné sandhi rozložení (pokud nebylo blokováno)
      if (!opts?._noFusion) {
        const lastTry = this._analyzeExternalSandhiFusion(ascii, cleanedIast, dictLookup, opts);
        if (lastTry && lastTry.primary && Boolean(lastTry.primary.czechForm || lastTry.primary.wholeMeaning || lastTry.primary.meaning)) {
          return lastTry;
        }
      }
      return null;
    };

    if (!verbRes && !nomMatch) return null;
    if (verbRes && !nomMatch) {
      this._enrichCzechForm(verbRes, ascii, wholeDict);
      this._applyPageContextDisambiguation(verbRes, null, verbRes, null, opts?.pageContext, ascii);
      return enforceSilverRule({ primary: verbRes, secondary: null });
    }
    if (nomMatch && !verbRes) {
      this._enrichCzechForm(nomMatch, ascii, wholeDict);
      this._applyPageContextDisambiguation(nomMatch, null, null, nomMatch, opts?.pageContext, ascii);
      return enforceSilverRule({ primary: nomMatch, secondary: null });
    }

    // Obě možnosti existují — rozhodni inteligentně, co je hlavní gramatický výklad:
    // - Zájmena (asmin, tasya, aham, tvam, yat, kim) a částice (eva, iti, yathā, tathā, nanu) mají přednost před náhodnou slovesnou shodou
    // - Pilířové podstatné jméno (ātmanaḥ, brahmaṇaḥ, kaumāram, śāstreṇa, dehinaḥ, dhīras, jñānena, karmaṇā) má přednost, pokud sloveso není přímý kurátorovaný tvar
    let primary = verbRes;
    let secondary = nomMatch;

    if (nomMatch.kind === 'pronoun' || nomMatch.kind === 'indeclinable') {
      if (nomMatch.score >= verbRes.score - 12) {
        primary = nomMatch;
        secondary = verbRes;
      }
    } else if (
      nomMatch.score > verbRes.score ||
      (nomMatch.meaning && !verbRes.root.core && verbRes.tense === 'lan') ||
      (nomMatch.isCurated &&
        ['jīva', 'ācārya', 'amṛta', 'mūla', 'guṇa', 'kārya', 'sat', 'upādāna', 'rāma', 'sañjaya', 'pakṣa', 'kāya', 'yakṣa', 'bodha', 'sāmya', 'nīla'].includes(nomMatch.stem) &&
        (['lot', 'caus-lot', 'ger', 'lun', 'lat'].includes(verbRes.tense) || /gerundiv|příčestí přít/i.test(verbRes.tenseLabel || '')))
    ) {
      primary = nomMatch;
      secondary = verbRes;
    }

    // ZLATÉ PRAVIDLO ŽIVÉ STRÁNKY: Pokud se slovo nachází přímo na stránce, odkud student otevřel
    // okno etymologie, použij okolní sanskrtská slova i český překlad na této stránce k jednoznačnému určení kontextu!
    this._enrichCzechForm(verbRes, ascii, wholeDict);
    this._enrichCzechForm(nomMatch, ascii, wholeDict);
    const disamb = this._applyPageContextDisambiguation(primary, secondary, verbRes, nomMatch, opts?.pageContext, ascii);
    if (disamb) {
      primary = disamb.primary;
      secondary = disamb.secondary;
    }

    // Sekundární výklad uveď jen tehdy, pokud je skutečně smysluplný (ne náhodný)
    if (secondary && !disamb?.swapped && primary.score - secondary.score > 28) {
      secondary = null;
    }

    return enforceSilverRule({ primary, secondary });
  }

  // ZLATÉ PRAVIDLO ŽIVÉ STRÁNKY: kontextová disambiguace tvaru podle právě čteného verše/překladu na téže stránce
  _applyPageContextDisambiguation(primary, secondary, verbRes, nomMatch, pageContext, ascii) {
    if (!pageContext || !pageContext.onPage) return null;
    const prev = Array.isArray(pageContext.prevWords) ? pageContext.prevWords : [];
    const next = Array.isArray(pageContext.nextWords) ? pageContext.nextWords : [];
    const czRaw = String(pageContext.czechText || '');
    const cz = czRaw.toLowerCase();
    const nearPrevHasMa = prev.slice(-5).includes('ma');
    const nearNextHasBhuva = next.slice(0, 3).some((w) => w.startsWith('bhuv') || w.startsWith('sva'));

    // A) Zákazové „mā“ + injunktiv aoristu (Pāṇini 3.3.175: mā karmaphalahetur bhūr = nebuď!, mā śucaḥ = netruchli!, mā sma gamaḥ = neupadej!)
    if (verbRes && verbRes.tense === 'inj') {
      const czHasProhib = /\b(nebuď|nebudeš|netruchli|nermuť|nečiň|nedělej|nechoď|neupadej|nestůj|neříkej|nechť není|nikdy neb)/i.test(cz);
      if (nearPrevHasMa || (czHasProhib && !nearNextHasBhuva)) {
        verbRes.verifiedSource = 'kontext z této stránky (mā + rozkazovací způsob)';
        if (ascii === 'bhur' || ascii === 'bhuh') {
          verbRes.czechForm = 'buď! (ve spojení s „mā“ v tomto verši: nebuď!)';
        }
        return { primary: verbRes, secondary: nomMatch || null, swapped: primary !== verbRes };
      }
      if ((ascii === 'bhur' || ascii === 'bhuh') && (nearNextHasBhuva || /\bzem[ěei]\b/i.test(cz)) && nomMatch) {
        nomMatch.czechForm = 'země; první posvátná slabika (bhūr bhuvaḥ svaḥ)';
        nomMatch.verifiedSource = 'kontext z této stránky';
        return { primary: nomMatch, secondary: verbRes, swapped: primary !== nomMatch };
      }
    }

    // B) Částice/zájmeno „mā“: zákazová částice „ne-“ (mā bhūr, mā te, mā śucaḥ) vs. zájmeno 2. p. „mě, mne“ (asato mā sad gamaya)
    if (ascii === 'ma' && primary) {
      const nextIsProhib = next.slice(0, 5).some((w) => ['bhur', 'bhuh', 'sucah', 'gamah', 'sma', 'krthah', 'te', 'sango'].includes(w));
      const nextIsMantraMe = next.slice(0, 4).some((w) => ['sad', 'sat', 'jyotir', 'gamaya', 'amrtam'].includes(w));
      if (nextIsProhib || (/\b(nebuď|nelpi|netruchli|neupadej|ani ne)/i.test(cz) && !/\b(mě|mne|nás)\b/i.test(cz))) {
        const prohibIndecl = {
          kind: 'indeclinable',
          score: 125,
          formIast: 'mā',
          formDeva: iastToDeva('mā'),
          partOfSpeech: 'zákazová částice (avyaya · před rozkazovacím způsobem)',
          meaning: 'ne-, nikoli (zákazová částice před rozkazovacím způsobem / injunktivem v tomto verši)',
          czechForm: 'ne-, nikoli (zákazová částice před rozkazovacím způsobem v tomto verši)',
          verifiedSource: 'kontext z této stránky',
          sandhi: null,
          gramatikaUrl: '/sanskrt/#gramatika',
        };
        return { primary: prohibIndecl, secondary: null, swapped: true };
      }
      if (nextIsMantraMe || /\b(mě|mne|nás)\b/i.test(cz)) {
        primary.czechForm = 'mě, mne (védský 2. pád zájmena aham v tomto verši)';
        primary.verifiedSource = 'kontext z této stránky';
        return { primary, secondary, swapped: false };
      }
    }

    // C) „veda“: v živé sanskrtské větě (např. yas taṃ veda sa vedavit, ya evaṃ veda, samūlaṃ veda, na veda)
    //    je holý tvar „veda“ bez pádové koncovky (-ḥ/-o/-m) VŽDY určité sloveso √vid („ví, zná, pozná“),
    //    nikoli nesklonný kmen podst. jm. Véda (to má ve větě tvary vedaḥ / vedo / vedam / vedāḥ)!
    if (ascii === 'veda' && verbRes && nomMatch) {
      const inSanskritSentence = prev.length > 0 || next.length > 0;
      const czHasKnow = /\b(ví|zná|pozná|poznává|vědět|znal|věděl)\b/i.test(cz);
      if (inSanskritSentence || czHasKnow) {
        verbRes.czechForm = 'zná, ví (pozná · 3. i 1. os. j. č.)';
        verbRes.verifiedSource = 'kontext z této stránky (sloveso ve větě)';
        return { primary: verbRes, secondary: nomMatch, swapped: primary !== verbRes };
      }
      if (/\bvéd/i.test(cz)) {
        nomMatch.verifiedSource = 'kontext z této stránky';
        return { primary: nomMatch, secondary: verbRes, swapped: primary !== nomMatch };
      }
    }

    // D) „te“: 4./6. pád od tvam („tobě, ti / tvůj“ — např. mā te saṅgo) vs. 1. pád mn. č. od tad („oni, ti“)
    if (ascii === 'te' && primary) {
      if (prev.slice(-2).includes('ma') || /\b(tvůj|tvá|tvé|tvém|tvoje|tobě|máš|nelpi|nebuď)\b/i.test(cz)) {
        primary.czechForm = 'tobě, ti · tvůj (4./6. pád j. č. od tvam v tomto verši)';
        primary.verifiedSource = 'kontext z této stránky';
        return { primary, secondary, swapped: false };
      }
      if (/\b(oni|kteří|tito|ti,)\b/i.test(cz)) {
        primary.czechForm = 'oni, ti (1. pád mn. č. od tad v tomto verši)';
        primary.verifiedSource = 'kontext z této stránky';
        return { primary, secondary, swapped: false };
      }
    }

    // E) Vlastní jméno „sañjaya“ v Bhagavadgítě vs. kauzativ √sañj
    if (ascii === 'sanjaya' && nomMatch) {
      if (next.slice(0, 2).includes('uvaca') || /sañdžaj|sandžaj/i.test(cz)) {
        nomMatch.verifiedSource = 'kontext z této stránky';
        return { primary: nomMatch, secondary: verbRes || null, swapped: primary !== nomMatch };
      }
    }

    // F) Obecné Zlaté pravidlo pro jakékoli dvojznačné slovo (sloveso vs. jméno):
    //    pokud se kořen českého překladu jedné varianty skutečně vyskytuje v českém překladu téže stránky a druhá ne, zvol tu kontextovou!
    if (verbRes && nomMatch && cz.length >= 12 && Math.abs(verbRes.score - nomMatch.score) <= 24) {
      const extractStems = (txt) =>
        String(txt || '')
          .toLowerCase()
          .replace(/\([^)]*\)/g, ' ')
          .split(/[^a-záčďéěíňóřšťúůýž]+/)
          .filter((w) => w.length >= 4)
          .slice(0, 3)
          .map((w) => w.slice(0, Math.min(5, w.length - 1)));
      const vHit = extractStems(verbRes.czechForm).some((st) => cz.includes(st));
      const nHit = extractStems(nomMatch.czechForm).some((st) => cz.includes(st));
      if (vHit && !nHit && primary !== verbRes) {
        verbRes.verifiedSource = 'kontext z této stránky';
        return { primary: verbRes, secondary: nomMatch, swapped: true };
      }
      if (nHit && !vHit && primary !== nomMatch) {
        nomMatch.verifiedSource = 'kontext z této stránky';
        return { primary: nomMatch, secondary: verbRes, swapped: true };
      }
    }

    // F2) Pāṇini 8.3.19 (lopaḥ śākalyasya): mužský kmen na -a zakončený krátkým -a před samohláskou (např. deva iva, vṛkṣa iva)
    //     je ve větě 1. pád j. č. (-aḥ → -a), nikoli holý kmen!
    if (
      primary &&
      primary.kind === 'noun' &&
      primary.patternId === 'a-m' &&
      primary.cases?.[0] === 'základní kmen (prātipadika)' &&
      next.length > 0 &&
      /^[aeiou]/.test(next[0])
    ) {
      primary.cases = ['1. pád j. č. (-aḥ → -a · nominativ)'];
      primary.sandhi = 'visarga-lopa (-aḥ → -a před samohláskou · Pāṇini 8.3.19)';
      const inf = inflectCzechSubanta(toAsciiKey(primary.stem || ''), primary.meaning, primary.cases);
      if (inf) primary.czechForm = inf;
    }

    // G) ZLATÉ PRAVIDLO PŘÍMÉHO PŘEKLADU Z TÉŽE STRÁNKY:
    //    Pokud máme z 3. oddílu (Český překlad) či .samasa-boxu na téže stránce přímý překlad právě tohoto 1 slova,
    //    použij jej v zeleném pásku (s výjimkou výše vyřešených pevných slov jako bhūr/mā/veda/te, kde už máme přesný rozbor).
    if (pageContext.directGloss && primary && !primary.verifiedSource) {
      const dg = String(pageContext.directGloss).trim();
      if (dg.length >= 2 && dg.length <= 95) {
        // BRONZOVÉ PRAVIDLO: i k přímému překladu z verše zachovej gramatický tvar (pád + číslo / osobu)!
        const gramTag =
          primary.kind === 'noun' || primary.kind === 'pronoun'
            ? sktCaseBracketToCz(primary.cases?.[0] || '').replace(/^ \[|\]$/g, '')
            : primary.kind === 'verb'
            ? [primary.personLabel, primary.tenseLabel?.split(' (')[0]].filter(Boolean).join(' · ')
            : '';
        primary.czechForm = gramTag && !/\(česky\s|p\.\s*(j\.|mn\.)/i.test(dg) ? `${dg} (${gramTag})` : dg;
        primary.verifiedSource = 'překlad z tohoto verše';
        return { primary, secondary, swapped: false };
      }
    }

    return null;
  }

  // Příslovečné instrumentály (česky 7. p.) nesmírně časté v Šankarových bhāṣyích:
  // zachovávají plný rozbor podstatného jména (kmen, ṇatva, skloňovač), ale v překladu uvádějí i přirozený příslovečný význam!
  _enrichCzechForm(item, ascii, wholeDict) {
    if (!item || item.kind === 'samasa') return;

    const ADVERBIAL_INSTR_CZ = {
      prakarsena: 'velmi, intenzivně, důrazně, do široka, v nejvyšší míře (příslovečný 7. p. · dosl. „převahou“)',
      visesena: 'zvláště, obzvláště, zejména, přednostně (příslovečný 7. p. · dosl. „rozlišením“)',
      samanyena: 'obecně, povšechně, v obecné rovině (příslovečný 7. p.)',
      kramena: 'postupně, krok za krokem, v řádném sledu (příslovečný 7. p.)',
      sukhena: 'snadno, bez námahy, s lehkostí, radostně (příslovečný 7. p.)',
      duhkena: 'stěží, s obtížemi, bolestně (příslovečný 7. p.)',
      duhkhena: 'stěží, s obtížemi, bolestně (příslovečný 7. p.)',
      yatnena: 'usilovně, pečlivě, s vynaložením úsilí (příslovečný 7. p.)',
      prayatnena: 'usilovně, vědomým úsilím, s námahou (příslovečný 7. p.)',
      upacarena: 'obrazně, přeneseně, druhotně (příslovečný 7. p.)',
      asesena: 'bezezbytku, zcela, úplně (příslovečný 7. p.)',
      kartsnyena: 'v úplnosti, cele, bezezbytku (příslovečný 7. p.)',
      niscayena: 's jistotou, nepochybně, rozhodně (příslovečný 7. p.)',
      svarupena: 'svou vlastní podstatou, samo o sobě, ze své přirozenosti (česky 7. p.)',
      paramarthena: 'v nejvyšší skutečnosti, z hlediska absolutní pravdy (česky 7. p.)',
      vyavaharena: 'z hlediska běžné zkušenosti, v relativní rovině (česky 7. p.)',
      yuktya: 'rozumovým zdůvodněním, logicky, úsudkem (česky 7. p.)',
    };

    // Zlaté pravidlo: přesný kurátorovaný překlad TOHOTO konkrétního tvaru (PARTICLES nebo přesný tvar pro ne-kurátorovaná jména)
    const exactCurated =
      wholeDict && wholeDict.exactForm && wholeDict.meaning && wholeDict.meaning.length <= 120
        ? wholeDict.meaning
        : '';

    if (item.kind === 'noun') {
      if (ADVERBIAL_INSTR_CZ[ascii]) {
        item.czechForm = ADVERBIAL_INSTR_CZ[ascii];
      } else if (exactCurated && (wholeDict.fromParticle || !item.isCurated)) {
        item.czechForm = exactCurated;
        item.verifiedSource = wholeDict.source || 'přesný rozbor v knihovně';
      } else {
        const stemAscii = toAsciiKey(item.stem || '');
        const inflected = inflectCzechSubanta(stemAscii, item.meaning, item.cases);
        if (inflected) item.czechForm = inflected;
        else if (exactCurated) {
          item.czechForm = exactCurated;
          item.verifiedSource = wholeDict.source || 'přesný rozbor v knihovně';
        }
      }
    } else if (item.kind === 'verb') {
      if (exactCurated && (wholeDict.fromParticle || !item.czechForm)) {
        item.czechForm = exactCurated;
        item.verifiedSource = wholeDict.source || 'přesný rozbor v knihovně';
      }
      // BRONZOVÉ PRAVIDLO: u slovesného tvaru vždy připoj stručný gramatický údaj (osoba + čas/způsob)
      if (item.czechForm && !/\((?:1\.|2\.|3\.|příčestí|gerundium|infinitiv|rozkaz|minul|přítom|budouc|optativ)/i.test(item.czechForm)) {
        const shortTense = String(item.tenseLabel || '').split(' (')[0].trim().toLowerCase();
        const vTag = [item.personLabel, item.caseNote, shortTense].filter(Boolean).join(' · ');
        if (vTag) item.czechForm = `${item.czechForm} (${vTag})`;
      }
    } else if (item.kind === 'pronoun' || item.kind === 'indeclinable') {
      if (exactCurated && wholeDict.fromParticle) {
        item.czechForm = exactCurated;
      } else if (item.meaning) {
        item.czechForm = item.meaning;
      }
      // BRONZOVÉ PRAVIDLO: u zájmena vždy uveď i český pád a číslo, pokud už v popisku není!
      if (item.kind === 'pronoun' && item.czechForm && !/česky\s+\d|p\.\s*(j\.|mn\.)/i.test(item.czechForm)) {
        const br = sktCaseBracketToCz(item.cases?.[0] || '').replace(/^ \[|\]$/g, '');
        if (br) item.czechForm = `${item.czechForm} (${br})`;
      }
    }
  }

  _wrapVerb(a, rawToken) {
    const ct = a.conjugatorTarget;
    const conjParams = new URLSearchParams();
    conjParams.set('root', ct.rootId);
    if (ct.tense) conjParams.set('tense', ct.tense);
    if (ct.voice) conjParams.set('voice', ct.voice);
    if (ct.highlightForm) conjParams.set('form', ct.highlightForm);

    return {
      kind: 'verb',
      score: a.score,
      rawInput: a.rawInput,
      root: a.root,
      rootId: a.rootId,
      prefixes: a.prefixes,
      baseIast: a.baseIast,
      baseDeva: a.baseDeva,
      tense: a.tense,
      tenseLabel: a.tenseLabel,
      voice: a.voice,
      voiceLabel: a.voiceLabel,
      personLabel: a.personLabel,
      caseNote: a.caseNote,
      czechForm: conjugateCzechVerbForm(a.root, a.tense, a.voice, a.personLabel, a.tenseLabel, a.prefixes),
      sandhiNotes: a.sandhiNotes,
      extraNote: a.extraNote,
      derivedHint: a.derivedHint,
      korenyUrl: `/sanskrt/?q=${encodeURIComponent(rawToken)}#koreny`,
      casovacUrl: `/sanskrt/?${conjParams.toString()}#casovac`,
    };
  }
}

// ----------------------------------------------------------------------------
// 7b. Automatický český překlad vyčasovaného slovesného tvaru (pro všech 1 017 √dhātu!)
//     Např. varṇayati -> „popisuje, líčí“ · gamaya -> „veď!, doveď!, přiveď!“ · dṛśyante -> „jsou viděni“
// ----------------------------------------------------------------------------
// Kurátorované významy KAUZATIV (Ṇic · -aya-) klíčových kořenů advaita-védánty
const CAUSATIVE_CZ_MAP = {
  gam: ['vést', 'dovést', 'přivést'],
  drs: ['ukazovat', 'zjevovat'],
  budh: ['probouzet', 'poučovat'],
  jna: ['oznamovat', 'dávat poznat'],
  bhu: ['rozjímat', 'vytvářet', 'vyvolávat'],
  kr: ['dávat učinit', 'působit'],
  stha: ['ustavovat', 'klást', 'upevňovat'],
  smr: ['připomínat'],
  vrt: ['uvádět v pohyb', 'udržovat'],
  sru: ['přednášet', 'sdělovat'],
  jan: ['plodit', 'vyvolávat', 'rodit'],
  nas: ['ničit', 'odstraňovat'],
  muc: ['osvobozovat', 'propouštět'],
  yuj: ['spojovat', 'sjednocovat'],
  dhr: ['nést', 'udržovat'],
  vid: ['oznamovat', 'vyjevovat'],
  sam: ['tišit', 'uklidňovat'],
  dam: ['krotit', 'ovládat'],
  kas: ['osvětlovat', 'zjevovat'],
  dip: ['rozsvěcet', 'osvětlovat'],
  vis: ['vkládat', 'uvádět'],
  pad: ['přivádět', 'dokazovat'],
  ap: ['přivádět k dosažení'],
  tyaj: ['přimět opustit'],
  sudh: ['očišťovat'],
  pu: ['očišťovat'],
  tr: ['převádět přes'],
  pat: ['srážet', 'svrhávat'],
  nam: ['sklánět'],
  jiv: ['oživovat'],
  mr: ['usmrcovat'],
  man: ['uctívat', 'dávat znát'],
  car: ['konat', 'uvádět v praxi'],
  ram: ['těšit', 'uklidňovat'],
  tap: ['rozpalovat', 'trápit'],
  vrdh: ['rozmnožovat', 'rozvíjet'],
  pr: ['naplňovat'],
  bhid: ['štěpit', 'rozdělovat'],
  chid: ['dávat protnout'],
  sr: ['vysílat', 'uvádět do proudu'],
  srj: ['dávat vznikat'],
  cal: ['uvádět do pohybu'],
  kamp: ['rozechvívat'],
  bha: ['ozařovat'],
  dyut: ['ozařovat'],
  sphur: ['rozzářit'],
  sad: ['usazovat', 'klást'],
  si: ['ukládat ke spánku'],
  svap: ['uspávat'],
  path: ['vyučovat'],
  bhi: ['děsit'],
  hrs: ['rozradostňovat'],
  ruh: ['pěstovat', 'dávat růst'],
  ni: ['dávat vést'],
  da: ['dávat podat'],
  dha: ['klást', 'ustavovat'],
  vac: ['dávat promluvit'],
  as: ['rozjímat', 'vytvářet', 'vyvolávat'],
  klp: ['představovat si', 'promítat', 'utvářet'],
  bhas: ['osvětlovat', 'ozařovat', 'zjevovat'],
  sidh: ['uskutečňovat', 'dokazovat', 'dovršovat'],
  sanj: ['spojovat', 'připoutávat'],
  pra: ['přivádět k dosažení'],
  kram: ['převádět'],
  bhram: ['uvádět v blud'],
  bhrams: ['svrhávat'],
  ksubh: ['rozbouřit'],
  arp: ['odevzdávat', 'klást'],
  r: ['odevzdávat', 'vkládat'],
};

const IRREG_CZ_VERBS = {
  být: { p1s: 'jsem', p2s: 'jsi', p3s: 'je', p1p: 'jsme', p2p: 'jste', p3p: 'jsou', pastS: 'byl', pastP: 'byli', futS: 'bude', futP: 'budou', impS: 'buď!', impP: 'buďte!', passS: 'je', passP: 'jsou', pp: 'stavší se / jsoucí', presP: 'jsoucí' },
  jít: { p1s: 'jdu', p2s: 'jdeš', p3s: 'jde', p1p: 'jdeme', p2p: 'jdete', p3p: 'jdou', pastS: 'šel', pastP: 'šli', futS: 'půjde', futP: 'půjdou', impS: 'jdi!', impP: 'jděte!', pp: 'odešlý / došlý', presP: 'jdoucí' },
  vést: { p1s: 'vedu', p2s: 'vedeš', p3s: 'vede', p1p: 'vedeme', p2p: 'vedete', p3p: 'vedou', pastS: 'vedl', pastP: 'vedli', impS: 'veď!', impP: 'veďte!', passS: 'je veden', passP: 'jsou vedeni', pp: 'vedený', presP: 'vedoucí' },
  dovést: { p1s: 'dovedu', p2s: 'dovedeš', p3s: 'dovede', p1p: 'dovedeme', p2p: 'dovedete', p3p: 'dovedou', pastS: 'dovedl', pastP: 'dovedli', impS: 'doveď!', impP: 'doveďte!', passS: 'je doveden', passP: 'jsou dovedeni', pp: 'dovedený', presP: 'dovádějící' },
  přivést: { p1s: 'přivedu', p2s: 'přivedeš', p3s: 'přivede', p1p: 'přivedeme', p2p: 'přivedete', p3p: 'přivedou', pastS: 'přivedl', pastP: 'přivedli', impS: 'přiveď!', impP: 'přiveďte!', passS: 'je přiveden', passP: 'jsou přivedeni', pp: 'přivedený', presP: 'přivádějící' },
  nést: { p1s: 'nesu', p2s: 'neseš', p3s: 'nese', p1p: 'neseme', p2p: 'nesete', p3p: 'nesou', pastS: 'nesl', pastP: 'nesli', impS: 'nes!', impP: 'neste!', passS: 'je nesen', passP: 'jsou neseni', pp: 'nesený', presP: 'nesoucí' },
  klást: { p1s: 'kladu', p2s: 'kladeš', p3s: 'klade', p1p: 'klademe', p2p: 'kladete', p3p: 'kladou', pastS: 'kladl', pastP: 'kladli', impS: 'klaď!', impP: 'klaďte!', pp: 'kladený', presP: 'kladoucí' },
  vědět: { p1s: 'vím', p2s: 'víš', p3s: 'ví', p1p: 'víme', p2p: 'víte', p3p: 'vědí', pastS: 'věděl', pastP: 'věděli', impS: 'věz!', impP: 'vězte!', passS: 'je znám', passP: 'jsou známi', pp: 'poznaný / známý', presP: 'vědoucí' },
  znát: { p1s: 'znám', p2s: 'znáš', p3s: 'zná', p1p: 'známe', p2p: 'znáte', p3p: 'znají', pastS: 'znal', pastP: 'znali', impS: 'znej!', impP: 'znejte!', passS: 'je poznán', passP: 'jsou poznáni', pp: 'poznaný / známý', presP: 'znající' },
  vidět: { p1s: 'vidím', p2s: 'vidíš', p3s: 'vidí', p1p: 'vidíme', p2p: 'vidíte', p3p: 'vidí', pastS: 'viděl', pastP: 'viděli', impS: 'viď!', impP: 'viďte!', passS: 'je viděn / jeví se', passP: 'jsou viděni / jeví se', pp: 'viděný / spatřený', presP: 'vidící' },
  slyšet: { p1s: 'slyším', p2s: 'slyšíš', p3s: 'slyší', p1p: 'slyšíme', p2p: 'slyšíte', p3p: 'slyší', pastS: 'slyšel', pastP: 'slyšeli', impS: 'slyš!', impP: 'slyšte!', passS: 'je slyšen', passP: 'jsou slyšeni', pp: 'slyšený / vyslechnutý', presP: 'slyšící' },
  říci: { p1s: 'říkám', p2s: 'říkáš', p3s: 'říká', p1p: 'říkáme', p2p: 'říkáte', p3p: 'říkají', pastS: 'řekl / pravil', pastP: 'řekli / říkají', impS: 'řekni!', impP: 'řekněte!', passS: 'je řečen / nazývá se', passP: 'jsou řečeni', pp: 'řečený / vyslovený', presP: 'říkající' },
  říct: { p1s: 'říkám', p2s: 'říkáš', p3s: 'říká', p1p: 'říkáme', p2p: 'říkáte', p3p: 'říkají', pastS: 'řekl / pravil', pastP: 'řekli / říkají', impS: 'řekni!', impP: 'řekněte!', passS: 'je řečen', passP: 'jsou řečeni', pp: 'řečený / vyslovený', presP: 'říkající' },
  říkat: { p1s: 'říkám', p2s: 'říkáš', p3s: 'říká', p1p: 'říkáme', p2p: 'říkáte', p3p: 'říkají', pastS: 'říkal', pastP: 'říkali', impS: 'říkej!', impP: 'říkejte!', passS: 'je řečen', passP: 'jsou řečeni', pp: 'řečený / vyslovený', presP: 'říkající' },
  mluvit: { p1s: 'mluvím', p2s: 'mluvíš', p3s: 'mluví', p1p: 'mluvíme', p2p: 'mluvíte', p3p: 'mluví', pastS: 'mluvil / pravil', pastP: 'mluvili / pravili', impS: 'mluv!', impP: 'mluvte!', passS: 'je vysloven / nazývá se', passP: 'jsou vysloveni', pp: 'řečený / vyslovený', presP: 'mluvící' },
  vyslovovat: { p1s: 'vyslovuji', p2s: 'vyslovuješ', p3s: 'vyslovuje', p1p: 'vyslovujeme', p2p: 'vyslovujete', p3p: 'vyslovují', pastS: 'vyslovoval', pastP: 'vyslovovali', pp: 'vyslovený', presP: 'vyslovující' },
  vykládat: { p1s: 'vykládám', p2s: 'vykládáš', p3s: 'vykládá', p1p: 'vykládáme', p2p: 'vykládáte', p3p: 'vykládají', pastS: 'vykládal', pastP: 'vykládali', pp: 'vyložený', presP: 'vykládající' },
  činit: { p1s: 'činím', p2s: 'činíš', p3s: 'činí', p1p: 'činíme', p2p: 'činíte', p3p: 'činí', pastS: 'činil / učinil', pastP: 'činili / učinili', impS: 'čiň!', impP: 'čiňte!', passS: 'je činěn / koná se', passP: 'jsou činěni', pp: 'učiněný / vykonaný', presP: 'činící' },
  konat: { p1s: 'konám', p2s: 'konáš', p3s: 'koná', p1p: 'konáme', p2p: 'konáte', p3p: 'konají', pastS: 'konal', pastP: 'konali', impS: 'konej!', impP: 'konejte!', passS: 'je konán', passP: 'jsou konáni', pp: 'vykonaný / konaný', presP: 'konající' },
  stát: { p1s: 'stojím', p2s: 'stojíš', p3s: 'stojí', p1p: 'stojíme', p2p: 'stojíte', p3p: 'stojí', pastS: 'stál', pastP: 'stáli', impS: 'stůj!', impP: 'stůjte!', pp: 'stojící / zakotvený', presP: 'stojící' },
  dát: { p1s: 'dávám', p2s: 'dáváš', p3s: 'dává', p1p: 'dáváme', p2p: 'dáváte', p3p: 'dávají', pastS: 'dal', pastP: 'dali', impS: 'dej!', impP: 'dejte!', passS: 'je dán', passP: 'jsou dáni', pp: 'daný', presP: 'dávající' },
  moci: { p1s: 'mohu', p2s: 'můžeš', p3s: 'může', p1p: 'můžeme', p2p: 'můžete', p3p: 'mohou', pastS: 'mohl', pastP: 'mohli', pp: 'schopný', presP: 'mohoucí' },
  chtít: { p1s: 'chci', p2s: 'chceš', p3s: 'chce', p1p: 'chceme', p2p: 'chcete', p3p: 'chtějí', pastS: 'chtěl', pastP: 'chtěli', pp: 'chtěný / žádaný', presP: 'chtějící' },
  žít: { p1s: 'žiji', p2s: 'žiješ', p3s: 'žije', p1p: 'žijeme', p2p: 'žijete', p3p: 'žijí', pastS: 'žil', pastP: 'žili', impS: 'žij!', impP: 'žijte!', pp: 'prožitý', presP: 'žijící' },
  chránit: { p1s: 'chráním', p2s: 'chráníš', p3s: 'chrání', p1p: 'chráníme', p2p: 'chráníte', p3p: 'chrání', pastS: 'chránil', pastP: 'chránili', impS: 'chraň!', impP: 'chraňte!', passS: 'je chráněn', passP: 'jsou chráněni', pp: 'chráněný', presP: 'chránící' },
  přijímat: { p1s: 'přijímám', p2s: 'přijímáš', p3s: 'přijímá', p1p: 'přijímáme', p2p: 'přijímáte', p3p: 'přijímají', pastS: 'přijímal', pastP: 'přijímali', pp: 'přijatý', presP: 'přijímající' },
  poznat: { p1s: 'poznávám', p2s: 'poznáváš', p3s: 'poznává', p1p: 'poznáváme', p2p: 'poznáváte', p3p: 'poznávají', pastS: 'poznal', pastP: 'poznali', impS: 'poznej!', impP: 'poznejte!', passS: 'je poznán', passP: 'jsou poznáni', pp: 'poznaný', presP: 'poznávající' },
  stávat: { p1s: 'stávám', p2s: 'stáváš', p3s: 'stává', p1p: 'stáváme', p2p: 'stáváte', p3p: 'stávají', pastS: 'stával', pastP: 'stávali', pp: 'stavší se', presP: 'stávající se' },
  osvobodit: { p1s: 'osvobozuji', p2s: 'osvobozuješ', p3s: 'osvobozuje', p1p: 'osvobozujeme', p2p: 'osvobozujete', p3p: 'osvobozují', pastS: 'osvobodil', pastP: 'osvobodili', impS: 'osvoboď!', impP: 'osvoboďte!', pp: 'osvobozený', presP: 'osvobozující' },
  propustit: { p1s: 'propouštím', p2s: 'propouštíš', p3s: 'propouští', p1p: 'propouštíme', p2p: 'propouštíte', p3p: 'propouští', pastS: 'propustil', pastP: 'propustili', impS: 'propusť!', impP: 'propusťte!', pp: 'propuštěný / osvobozený', presP: 'propouštějící' },
  dosáhnout: { p1s: 'dosahuji', p2s: 'dosahuješ', p3s: 'dosahuje', p1p: 'dosahujeme', p2p: 'dosahujete', p3p: 'dosahují', pastS: 'dosáhl', pastP: 'dosáhli', impS: 'dosáhni!', impP: 'dosáhněte!', pp: 'dosažený', presP: 'dosahující' },
  působit: { p1s: 'působím', p2s: 'působíš', p3s: 'působí', p1p: 'působíme', p2p: 'působíte', p3p: 'působí', pastS: 'působil', pastP: 'působili', impS: 'působ!', impP: 'působte!', pp: 'způsobený', presP: 'působící' },
  ničit: { p1s: 'ničím', p2s: 'ničíš', p3s: 'ničí', p1p: 'ničíme', p2p: 'ničíte', p3p: 'ničí', pastS: 'ničil', pastP: 'ničili', impS: 'znič!', impP: 'zničte!', pp: 'zničený', presP: 'ničící' },
  tišit: { p1s: 'tiším', p2s: 'tišíš', p3s: 'tiší', p1p: 'tišíme', p2p: 'tišíte', p3p: 'tiší', pastS: 'tišil', pastP: 'tišili', impS: 'tiš!', impP: 'tište!', pp: 'utišený', presP: 'tišící' },
  krotit: { p1s: 'krotím', p2s: 'krotíš', p3s: 'krotí', p1p: 'krotíme', p2p: 'krotíte', p3p: 'krotí', pastS: 'krotil', pastP: 'krotili', impS: 'kroť!', impP: 'kroťte!', pp: 'zkrocený', presP: 'krotící' },
  probouzet: { p1s: 'probouzím', p2s: 'probouzíš', p3s: 'probouzí', p1p: 'probouzíme', p2p: 'probouzíte', p3p: 'probouzí', pastS: 'probouzel', pastP: 'probouzeli', impS: 'probuď!', impP: 'probuďte!', pp: 'probuzený', presP: 'probouzející' },
  ukazovat: { p1s: 'ukazuji', p2s: 'ukazuješ', p3s: 'ukazuje', p1p: 'ukazujeme', p2p: 'ukazujete', p3p: 'ukazují', pastS: 'ukazoval', pastP: 'ukazovali', impS: 'ukaž!', impP: 'ukažte!', pp: 'ukázaný', presP: 'ukazující' },
  zjevovat: { p1s: 'zjevuji', p2s: 'zjevuješ', p3s: 'zjevuje', p1p: 'zjevujeme', p2p: 'zjevujete', p3p: 'zjevují', pastS: 'zjevoval', pastP: 'zjevovali', impS: 'zjev!', impP: 'zjevte!', pp: 'zjevený', presP: 'zjevující' },
};

function makeCzParticiple(rawInf, mode) {
  const parts = String(rawInf || '').trim().split(/\s+/);
  if (!parts.length) return '';
  const verb = parts[0].toLowerCase();
  const ir = IRREG_CZ_VERBS[verb];

  if (mode === 'pp') {
    if (ir && ir.pp) return ir.pp;
    if (verb.endsWith('ovat') && verb.length >= 6) return verb.slice(0, -4) + 'ovaný';
    if (verb.endsWith('at') && verb.length >= 4) return verb.slice(0, -2) + 'aný';
    if (verb.endsWith('it') && verb.length >= 4) {
      const st = verb.slice(0, -2);
      return st.endsWith('n') ? st + 'ěný' : st + 'ený';
    }
    if (verb.endsWith('ět') && verb.length >= 4) return verb.slice(0, -2) + 'ěný';
    if (verb.endsWith('nout') && verb.length >= 6) return verb.slice(0, -4) + 'nutý';
    return '';
  }
  if (mode === 'presP') {
    if (ir && ir.presP) return ir.presP;
    if (verb.endsWith('ovat') && verb.length >= 6) return verb.slice(0, -4) + 'ující';
    if (verb.endsWith('at') && verb.length >= 4) return verb.slice(0, -2) + 'ající';
    if ((verb.endsWith('it') || verb.endsWith('ět') || verb.endsWith('et')) && verb.length >= 4) return verb.slice(0, -2) + 'ící';
    if (verb.endsWith('nout') && verb.length >= 6) return verb.slice(0, -4) + 'noucí';
    return '';
  }
  if (mode === 'gerundive') {
    const ppRaw = makeCzParticiple(rawInf, 'pp');
    const pp = ppRaw ? ppRaw.split(/\s*\/\s*/)[0].trim() : '';
    if (pp) return `má být ${pp.replace(/ý$/, '')} (hodný toho, aby byl ${pp})`;
    return `má být (${rawInf})`;
  }
  return '';
}

function inflectOneCzInf(rawInf, personNum, isPl, tense, isPass) {
  const parts = String(rawInf || '').trim().split(/\s+/);
  if (!parts.length) return '';
  const verb = parts[0].toLowerCase();
  const refl = parts[1] === 'se' || parts[1] === 'si' ? ' ' + parts[1] : '';
  const ir = IRREG_CZ_VERBS[verb];

  // Pasivum
  if (isPass) {
    if (ir && ir.passS) return isPl ? ir.passP : ir.passS;
    if (verb.endsWith('ovat')) return (isPl ? 'jsou ' : 'je ') + verb.slice(0, -4) + (isPl ? 'ováni' : 'ován');
    if (verb.endsWith('at')) return (isPl ? 'jsou ' : 'je ') + verb.slice(0, -2) + (isPl ? 'áni' : 'án');
    if (verb.endsWith('it') || verb.endsWith('ět')) return (isPl ? 'jsou ' : 'je ') + verb.slice(0, -2) + (isPl ? 'eni' : 'en');
    return `${isPl ? 'jsou' : 'je'} (${rawInf})`;
  }

  // Neurčité tvary (infinitiv, gerundium, příčestí)
  if (tense === 'inf') return rawInf;
  if (tense === 'ger') {
    if (verb.endsWith('at')) return verb.slice(0, -2) + 'av' + refl;
    if (verb.endsWith('it')) return verb.slice(0, -2) + 'iv' + refl;
    return `po (${rawInf})`;
  }

  // Minulý čas / Imperfektum / Perfektum / Aorist
  if (tense === 'lan' || tense === 'lit' || tense === 'aor') {
    let basePast = '';
    if (ir && ir.pastS) {
      basePast = isPl ? ir.pastP : ir.pastS;
    } else if (verb.endsWith('t') && verb.length >= 4) {
      basePast = verb.slice(0, -1) + (isPl ? 'li' : 'l');
    } else {
      return rawInf;
    }
    const aux =
      personNum === 1 ? (isPl ? ' jsme' : ' jsem') : personNum === 2 ? (isPl ? ' jste' : ' jsi') : '';
    return `${basePast}${aux}${refl}`;
  }

  // Budoucí čas
  if (tense === 'lrt') {
    if (ir && ir.futS && personNum === 3) return (isPl ? ir.futP : ir.futS) + refl;
    const aux =
      personNum === 1 ? (isPl ? 'budeme' : 'budu') : personNum === 2 ? (isPl ? 'budete' : 'budeš') : isPl ? 'budou' : 'bude';
    return `${aux} ${verb}${refl}`;
  }

  // Optativ (Vidhiliṅ)
  if (tense === 'vidhilin') {
    const mod =
      personNum === 1 ? (isPl ? 'měli bychom' : 'měl bych') : personNum === 2 ? (isPl ? 'měli byste' : 'měl bys') : isPl ? 'měli by' : 'měl by';
    return `${mod} ${verb}${refl}`;
  }

  // Imperativ (Loṭ)
  if (tense === 'lot') {
    if (personNum === 2) {
      if (ir && ir.impS) return (isPl ? ir.impP : ir.impS) + refl;
      if (verb.endsWith('ovat')) return verb.slice(0, -4) + (isPl ? 'ujte!' : 'uj!') + refl;
      if (verb.endsWith('at')) return verb.slice(0, -2) + (isPl ? 'ejte!' : 'ej!') + refl;
      if (verb.endsWith('it')) return verb.slice(0, -2) + (isPl ? 'te!' : '!') + refl;
    }
    const pres3 = inflectOneCzInf(rawInf, personNum, isPl, 'lat', false);
    return `nechť ${pres3}`;
  }

  // Přítomný čas (Laṭ)
  const key = `p${personNum}${isPl ? 'p' : 's'}`;
  if (ir && ir[key]) return ir[key] + refl;

  if (verb.endsWith('ovat') && verb.length >= 6) {
    const st = verb.slice(0, -4);
    const ends = { p1s: 'uji', p2s: 'uješ', p3s: 'uje', p1p: 'ujeme', p2p: 'ujete', p3p: 'ují' };
    return st + ends[key] + refl;
  }
  if (verb.endsWith('at') && verb.length >= 4) {
    const st = verb.slice(0, -2);
    const ends = { p1s: 'ám', p2s: 'áš', p3s: 'á', p1p: 'áme', p2p: 'áte', p3p: 'ají' };
    return st + ends[key] + refl;
  }
  if ((verb.endsWith('it') || verb.endsWith('ět') || verb.endsWith('et')) && verb.length >= 4) {
    const st = verb.slice(0, -2);
    const ends = { p1s: 'ím', p2s: 'íš', p3s: 'í', p1p: 'íme', p2p: 'íte', p3p: 'í' };
    return st + ends[key] + refl;
  }
  if (verb.endsWith('nout') && verb.length >= 6) {
    const st = verb.slice(0, -4);
    const ends = { p1s: 'nu', p2s: 'neš', p3s: 'ne', p1p: 'neme', p2p: 'nete', p3p: 'nou' };
    return st + ends[key] + refl;
  }
  return '';
}

function negateCzParticiple(txt) {
  return String(txt || '')
    .split(/\s*,\s*/)
    .map((piece) =>
      piece
        .split(/\s*\/\s*/)
        .map((sub) => {
          const s = sub.trim();
          if (!s) return s;
          if (/^má být\b/i.test(s)) return s.replace(/^má být/i, 'nemá být');
          if (/^ne/i.test(s)) return s;
          return 'ne' + s;
        })
        .join(' / ')
    )
    .join(', ');
}

function conjugateCzechVerbForm(root, tense, voice, personLabel, tenseLabel, prefixes = []) {
  if (!root || !root.meaning) return '';
  const tl = String(tenseLabel || '').toLowerCase();
  const isGerundive = /gerundiv/.test(tl);
  const isPastPart = /příčestí minul/.test(tl);
  const isPresPart = /příčestí přít/.test(tl);
  const isGer = /přechodník|gerundium/.test(tl);
  const isInf = /infinitiv/.test(tl);
  const isNeg = Array.isArray(prefixes) && prefixes.some((pr) => pr.key === 'neg-a' || pr.key === 'neg-an');

  const isCaus = String(tense || '').startsWith('caus') || /kauzativ/i.test(tl);
  const rawTense = String(tense || 'lat').replace(/^caus-?/, '') || 'lat';
  const rootKey = String(root.id || '').replace(/^ext-/, '').toLowerCase();

  const infs = isCaus && CAUSATIVE_CZ_MAP[rootKey]
    ? CAUSATIVE_CZ_MAP[rootKey]
    : String(root.meaning)
        .replace(/\([^)]*\)/g, '')
        .split(/[,;]/)
        .map((x) => x.trim())
        .filter((x) => /^[a-záčďéěíňóřšťúůýž]+(\s+[a-záčďéěíňóřšťúůýž]+){0,3}$/i.test(x))
        .slice(0, 3);

  // Defektivní perfekta s přítomným významem: √vid (veda = ví/zná, viduḥ = vědí) a √ah (āha = praví/řekl, āhuḥ = praví/říkají)
  const isPresMeaningPerf =
    tense === 'lit' && (rootKey === 'vid' || rootKey === 'ah');
  const effRawTense = isPresMeaningPerf ? 'lat' : rawTense;

  if (isPastPart || isPresPart || isGerundive) {
    const mode = isGerundive ? 'gerundive' : isPastPart ? 'pp' : 'presP';
    const forms = [];
    for (const inf of infs) {
      const tok = inf.split(/\s+/);
      const fHead = makeCzParticiple(tok[0], mode);
      const f = fHead && tok.length >= 2 && tok[1] !== 'se' && tok[1] !== 'si'
        ? `${fHead} ${tok.slice(1).join(' ')}`
        : fHead;
      if (f && !forms.some((prev) => prev.includes(f) || f.includes(prev))) forms.push(f);
      if (forms.length >= (isGerundive ? 1 : 2)) break;
    }
    const joined = forms.join(', ');
    return isNeg && joined ? negateCzParticiple(joined) : joined;
  }

  let personNum = 3;
  let isPl = false;
  const pl = String(personLabel || '');
  if (/1\.\s*os/.test(pl)) personNum = 1;
  else if (/2\.\s*os/.test(pl)) personNum = 2;
  if (/mn\.\s*č\.|duál/.test(pl)) isPl = true;

  const isPass = voice === 'PASS' || /pasiv/i.test(tl);
  const isInj = tense === 'inj' || /injunktiv/i.test(tl);
  const effTense = isInf ? 'inf' : isGer ? 'ger' : isInj ? 'lot' : effRawTense;

  // Pokud je kauzativ u kořene mimo CAUSATIVE_CZ_MAP, použij přirozenou kauzativní opisnou vazbu („působí, aby …“)
  if (isCaus && !CAUSATIVE_CZ_MAP[rootKey] && infs.length) {
    const causeHead = inflectOneCzInf('působit', personNum, isPl, effTense, false);
    if (causeHead) return `${causeHead}, aby (${infs[0]})`;
  }

  const forms = [];
  const limit = isCaus && CAUSATIVE_CZ_MAP[rootKey] ? 3 : 2;
  for (const inf of infs.slice(0, limit)) {
    // U dvouslovných/víceslovných výrazů (např. „dávat poznat“, „obětovat do ohně“) vyčasuj první sloveso a připoj zbytek
    const tok = inf.split(/\s+/);
    let f = '';
    if (tok.length >= 2 && tok[1] !== 'se' && tok[1] !== 'si') {
      const headF = inflectOneCzInf(tok[0], personNum, isPl, effTense, isPass);
      f = headF ? `${headF.replace(/!$/, '')} ${tok.slice(1).join(' ')}${headF.endsWith('!') ? '!' : ''}` : '';
    } else {
      f = inflectOneCzInf(inf, personNum, isPl, effTense, isPass);
    }
    if (f && !forms.includes(f)) forms.push(f);
  }
  const joined = forms.join(', ');
  if (isInj && joined) {
    const firstImp = forms[0].replace(/!$/, '');
    const negImp = firstImp.startsWith('nechť ')
      ? firstImp.replace(/^nechť\s+/, 'nechť ne')
      : `ne${firstImp}`;
    return `${forms[0]} (ve spojení s „mā“: ${negImp}!)`;
  }
  return joined;
}

// ----------------------------------------------------------------------------
// 8. Sdílený líný singleton (0 KB při načtení stránky, 1× fetch pro celý web!)
// ----------------------------------------------------------------------------
let sharedPromise = null;

export function getSharedUniversalAnalyzer() {
  if (typeof window !== 'undefined' && window.__sankaraUniversalAnalyzer) {
    return Promise.resolve(window.__sankaraUniversalAnalyzer);
  }
  if (!sharedPromise) {
    sharedPromise = Promise.all([
      fetch('/data/sanskrt-dhatu-all.json').then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      }),
      fetch('/data/samasa-vocab.json')
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
      fetch('/data/samasa-corpus.json')
        .then((res) => (res.ok ? res.json() : null))
        .catch(() => null),
    ])
      .then(([allRoots, samasaVocab, samasaCorpus]) => {
        const inst = new UniversalSanskritAnalyzer(allRoots, samasaVocab, samasaCorpus);
        if (typeof window !== 'undefined') {
          window.__sankaraUniversalAnalyzer = inst;
        }
        return inst;
      })
      .catch(() => null);
  }
  return sharedPromise;
}

// ----------------------------------------------------------------------------
// 8. Jednotné HTML vykreslení prioritního gramatického rámečku
//    (sdílené pro Fulltext i Kapesní etymologii!)
// ----------------------------------------------------------------------------
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Přehledný štítek pádu pro české studenty: vždy jasně ukáže ČESKÝ pád i sanskrtskou vibhakti,
// aby nedocházelo k záměně (např. sanskrtský 3. p. instrumentál = český 7. pád!)
const SKT_CASE_NAME = {
  1: 'Nominativ',
  2: 'Akuzativ',
  3: 'Instrumentál',
  4: 'Dativ',
  5: 'Ablativ',
  6: 'Genitiv',
  7: 'Lokativ',
  8: 'Vokativ',
};
const SKT_TO_CZ_NUM = { 1: '1.', 2: '4.', 3: '7.', 4: '3.', 5: '2.', 6: '2.', 7: '6.', 8: '5.' };

function formatCaseTagForStudent(rawCaseStr) {
  const s = String(rawCaseStr || '').trim();
  if (!s || /^základní/i.test(s)) return s;
  const m = s.match(/^([1-8])(?:\.\/([1-8]))?\.\s*pád\s*(j\.\s*č\.|mn\.\s*č\.|j\.\/mn\.\s*č\.|duálu|duál)?\s*(.*)$/i);
  if (!m) return s;
  const s1 = Number(m[1]);
  const s2 = m[2] ? Number(m[2]) : null;
  const numPart = m[3] ? ` ${m[3].trim()}` : '';
  const tail = (m[4] || '').trim();

  // Vytáhni koncovku (-aiḥ, -ena, -āt...) nebo rod (ženský, muž./stř., sandhi) ze závorky
  let endingNote = '';
  let extraNote = '';
  const parenM = tail.match(/\(([^)]+)\)/);
  if (parenM) {
    const parts = parenM[1].split('·').map((x) => x.trim()).filter(Boolean);
    for (const pt of parts) {
      if (/^-/.test(pt)) endingNote = pt;
      else if (!/^(nominativ|akuzativ|instrumentál|dativ|ablativ|genitiv|lokativ|vokativ|oslovení|nom\.|ak\.|dativ\s*\/\s*ablativ|ablativ\s*\/\s*genitiv)/i.test(pt)) {
        extraNote = extraNote ? `${extraNote}, ${pt}` : pt;
      }
    }
  }

  const namePart = s2 ? `${SKT_CASE_NAME[s1]} / ${SKT_CASE_NAME[s2]}` : SKT_CASE_NAME[s1];
  const cz1 = SKT_TO_CZ_NUM[s1];
  const cz2 = s2 ? SKT_TO_CZ_NUM[s2] : null;
  const czPair = cz2 && cz2 !== cz1 ? `${cz1}/${cz2}` : cz1;
  const sktPair = s2 ? `${s1}./${s2}.` : `${s1}.`;

  // 1. pád (Nominativ) má v češtině i sanskrtu stejné číslo
  if (!s2 && s1 === 1) {
    const bits = ['1. pád'];
    if (extraNote) bits.push(extraNote);
    if (endingNote) bits.push(endingNote);
    return `${namePart}${numPart} (${bits.join(' · ')})`;
  }

  const czHint =
    !s2 && s1 === 5 ? 'česky 2. p. z/od'
    : !s2 && s1 === 7 ? 'česky 6. p. v/na'
    : !s2 && s1 === 8 ? 'česky 5. p. oslovení'
    : `česky ${czPair} p.`;

  const bits = [czHint, `sanskrt ${sktPair} p.`];
  if (extraNote) bits.push(extraNote);
  if (endingNote) bits.push(endingNote);
  return `${namePart}${numPart} (${bits.join(' · ')})`;
}

export function renderUniversalGrammarCard(result, rawQuery) {
  if (!result || !result.primary) return '';
  const p = result.primary;
  const sec = result.secondary;

  let bodyHtml = '';
  let badgeTitle = '✦ GRAMATICKÝ ROZBOR SANSKRTU (VYĀKARAṆA)';

  if (p.kind === 'samasa') {
    badgeTitle = `✦ SLOŽENINA (${p.samasaType.toUpperCase()}) · ROZKLAD SAMĀSY A JEDNOTLIVÝCH SLOV`;
    const eqChain = p.members
      .map(
        (m, i) =>
          `${i > 0 ? '<span class="ug-op">+</span>' : ''}<span class="ug-samasa-part">${esc(m.compIast)}</span>`
      )
      .join('');
    const sandhiLine = p.sandhiNotes.length
      ? `<div class="ug-line"><strong>Sandhi ve složenině:</strong> ${esc(p.sandhiNotes.join(' · '))}</div>`
      : '';
    const corpusBadge = p.corpusSource
      ? `<span class="ug-corpus-tag" title="Autentický překlad z naší knihovny 48 knih">★ Ověřeno z knihovny (${esc(p.corpusSource)})</span>`
      : '';
    const wholeTransBox = p.wholeMeaning
      ? `<div class="ug-whole-trans"><span class="ug-whole-lbl">Český překlad složeniny:</span> <span class="ug-whole-val">${esc(lowercaseCzGloss(p.wholeMeaning))}</span>${corpusBadge}</div>`
      : '';
    const vigrahaBox =
      Array.isArray(p.vigrahaSteps) && p.vigrahaSteps.length >= 2
        ? `<div class="ug-vigraha-box">
            <div class="ug-members-title">Vnořená stavba samás (samāsa-vigraha — postupně odvnitř ven):</div>
            <ol class="ug-vigraha-list">
              ${p.vigrahaSteps
                .map(
                  (st) => `<li class="ug-vigraha-row">
                    <span class="ug-m-num">${st.step}.</span>
                    <span class="ug-v-formula">${esc(st.formula)}</span>
                    <span class="ug-v-type">${esc(st.type)}</span>
                    <span class="ug-op">→</span>
                    <span class="ug-v-cz">${esc(st.cz)}</span>
                  </li>`
                )
                .join('')}
            </ol>
          </div>`
        : '';
    const isCvi = p.gramatikaUrl === '/sanskrt/#cvi';
    const gramBtnLabel = isCvi
      ? 'Přehled Cvi-složenin s √kṛ a √bhū (Pāṇini 5.4.50) →'
      : 'Přehled 6 druhů složenin (Samāsa) →';

    const membersHtml = p.members
      .map((m) => {
        const linksHtml = m.links
          .map(
            (lk) =>
              `<a class="ug-mini-link ug-mini-${esc(lk.kind)}" href="${esc(lk.href)}">${esc(lk.label)} →</a>`
          )
          .join('');
        const caseBadge = m.finalCase
          ? `<span class="ug-m-case">${esc(formatCaseTagForStudent(m.finalCase))}</span>`
          : '';
        return `<li class="ug-member-row">
          <div class="ug-member-main">
            <span class="ug-m-num">${m.num}.</span>
            <strong class="ug-m-word">${esc(m.lemmaIast)}</strong>
            <span class="ug-deva" lang="sa" translate="no">${esc(m.deva)}</span>
            <span class="ug-m-pos">${esc(m.pos)}</span>
            ${caseBadge}
            <span class="ug-m-sep">—</span>
            <span class="ug-m-mean">${esc(m.meaning)}</span>
          </div>
          ${linksHtml ? `<div class="ug-member-links">${linksHtml}</div>` : ''}
        </li>`;
      })
      .join('');

    bodyHtml = `
      <div class="ug-eq">
        <span class="ug-word">${esc(rawQuery.trim())}</span>
        <span class="ug-deva" lang="sa" translate="no">${esc(p.fullDeva)}</span>
        <span class="ug-op">=</span>
        ${eqChain}
      </div>
      <div class="ug-tags">
        <span class="ug-tag ug-tag-main">Samāsa: ${esc(p.samasaType)}</span>
        <span class="ug-tag ug-tag-sec">${isCvi ? 'Tvar celku' : 'Pád celku'}: ${esc(formatCaseTagForStudent(p.wholeCase))}</span>
      </div>
      ${wholeTransBox}
      ${vigrahaBox}
      <div class="ug-line"><strong>Charakter složeniny:</strong> ${esc(p.samasaDesc)}</div>
      ${sandhiLine}
      <div class="ug-members-box">
        <div class="ug-members-title">Rozbor jednotlivých členů složeniny (s přímými odkazy do mluvnické dílny):</div>
        <ol class="ug-members-list">${membersHtml}</ol>
      </div>
      <div class="ug-links">
        <a class="ug-link ug-link-sec" href="${esc(p.gramatikaUrl)}">${gramBtnLabel}</a>
        ${p.sandhiNotes.length ? `<a class="ug-link ug-link-sec" href="${esc(p.sandhiUrl || '/sanskrt/#sandhi')}">Sandhi kalkulačka →</a>` : ''}
      </div>`;
  } else if (p.kind === 'verb') {
    badgeTitle = '✦ SLOVESNÝ TVAR · POSTUPNÝ ROZKLAD KE KOŘENI √DHĀTU';
    const preChain = p.prefixes.length
      ? p.prefixes
          .map(
            (pr) =>
              `<span class="ug-chip-pre" title="${esc(pr.sense || '')}">${esc(pr.pre)}</span><span class="ug-op">+</span>`
          )
          .join('')
      : '';
    const preMeaning = p.prefixes.length
      ? `<div class="ug-line"><strong>Předpona:</strong> ${p.prefixes
          .map((pr) => `<code>${esc(pr.pre)}</code> (${esc(pr.sense || '')})`)
          .join(' · ')}</div>`
      : '';
    const sandhiLine = p.sandhiNotes.length
      ? `<div class="ug-line"><strong>Sandhi:</strong> ${esc(p.sandhiNotes.join(' · '))}</div>`
      : '';
    const hintLine = p.derivedHint
      ? `<div class="ug-line ug-hint"><strong>Kontext v textech:</strong> ${esc(p.derivedHint)}</div>`
      : '';
    const noteLine = p.extraNote
      ? `<div class="ug-line ug-note"><strong>Poznámka:</strong> ${esc(p.extraNote)}</div>`
      : '';

    const verbVerified = p.verifiedSource
      ? `<span class="ug-corpus-tag" title="Ověřený překlad z knihovny">★ ${esc(p.verifiedSource)}</span>`
      : '';
    const verbCzBox = p.czechForm
      ? `<div class="ug-whole-trans"><span class="ug-whole-lbl">Český překlad tvaru:</span> <span class="ug-whole-val">${esc(p.czechForm)}</span>${verbVerified}</div>`
      : '';

    bodyHtml = `
      <div class="ug-eq">
        <span class="ug-word">${esc(p.rawInput)}</span>
        <span class="ug-op">→</span>
        ${preChain}
        <span class="ug-base"><strong>${esc(p.baseIast)}</strong> <span class="ug-deva" lang="sa" translate="no">${esc(p.baseDeva)}</span></span>
        <span class="ug-op">→</span>
        <span class="ug-root"><strong>${esc(p.root.root)}</strong> <span class="ug-deva" lang="sa" translate="no">${esc(p.root.deva)}</span></span>
        <span class="ug-gana">${esc(p.root.ganaLabel)}</span>
      </div>
      <div class="ug-tags">
        <span class="ug-tag ug-tag-main">${esc(p.tenseLabel)}</span>
        ${p.personLabel ? `<span class="ug-tag ug-tag-sec">${esc(p.personLabel)}</span>` : ''}
        ${p.caseNote ? `<span class="ug-tag ug-tag-sec">${esc(p.caseNote)}</span>` : ''}
        ${p.voiceLabel ? `<span class="ug-tag ug-tag-muted">${esc(p.voiceLabel)}</span>` : ''}
      </div>
      ${verbCzBox}
      <p class="ug-mean"><strong>Význam kořene ${esc(p.root.root)}:</strong> ${esc(p.root.meaning)}</p>
      ${preMeaning}
      ${hintLine}
      ${sandhiLine}
      ${noteLine}
      <div class="ug-links">
        <a class="ug-link ug-link-primary" href="${esc(p.korenyUrl)}">Kořen ${esc(p.root.root)} v databázi →</a>
        <a class="ug-link ug-link-sec" href="${esc(p.casovacUrl)}">Otevřít v časovači (10 tříd) →</a>
      </div>`;
  } else if (p.kind === 'noun') {
    badgeTitle = '✦ PODSTATNÉ / PŘÍDAVNÉ JMÉNO · GRAMATICKÝ ROZBOR (SUBANTA)';
    const sandhiLine = p.sandhi ? `<div class="ug-line"><strong>Sandhi:</strong> ${esc(p.sandhi)}</div>` : '';
    const natvaLine = p.natva
      ? `<div class="ug-line"><strong>Hláskové pravidlo ṇatva:</strong> po <em>r / ṛ / ṣ</em> se <em>n</em> mění na cerebrální <em>ṇ</em> (Pāṇini 8.4.1).</div>`
      : '';
    const nounVerified = p.verifiedSource
      ? `<span class="ug-corpus-tag" title="Ověřený překlad z knihovny">★ ${esc(p.verifiedSource)}</span>`
      : '';
    const nounCzBox = p.czechForm
      ? `<div class="ug-whole-trans"><span class="ug-whole-lbl">Český překlad tvaru:</span> <span class="ug-whole-val">${esc(lowercaseCzGloss(p.czechForm))}</span>${nounVerified}</div>`
      : '';
    const sortedCases = (p.cases || []).slice().sort((a, b) => {
      const aDu = /duál/i.test(a) && !/j\.\s*č\.|mn\.\s*č\./i.test(a) ? 1 : 0;
      const bDu = /duál/i.test(b) && !/j\.\s*č\.|mn\.\s*č\./i.test(b) ? 1 : 0;
      return aDu - bDu;
    });
    bodyHtml = `
      <div class="ug-eq">
        <span class="ug-word">${esc(rawQuery.trim())}</span>
        <span class="ug-op">→</span>
        <span class="ug-root">kmen <strong>${esc(p.stem)}</strong> <span class="ug-deva" lang="sa" translate="no">${esc(p.stemDeva)}</span></span>
        <span class="ug-gana">${esc(p.gender)}</span>
      </div>
      <div class="ug-tags">
        ${sortedCases.map((c) => `<span class="ug-tag ug-tag-main">${esc(formatCaseTagForStudent(c))}</span>`).join('')}
      </div>
      ${nounCzBox}
      ${p.meaning ? `<p class="ug-mean"><strong>Základní význam kmene:</strong> ${esc(p.meaning)}</p>` : ''}
      ${sandhiLine}
      ${natvaLine}
      <div class="ug-links">
        <a class="ug-link ug-link-primary" href="${esc(p.sklonovacUrl)}">Otevřít „${esc(p.stem)}“ ve skloňovači (8 pádů) →</a>
      </div>`;
  } else if (p.kind === 'pronoun') {
    badgeTitle = '✦ ZÁJMENO · GRAMATICKÝ ROZBOR (SARVANĀMA)';
    const sandhiLine = p.sandhi ? `<div class="ug-line"><strong>Sandhi:</strong> ${esc(p.sandhi)}</div>` : '';
    const pronVerified = p.verifiedSource
      ? `<span class="ug-corpus-tag" title="Určeno podle kontextu textu na této stránce">★ ${esc(p.verifiedSource)}</span>`
      : '';
    const pronCzBox = p.czechForm
      ? `<div class="ug-whole-trans"><span class="ug-whole-lbl">Český překlad tvaru:</span> <span class="ug-whole-val">${esc(lowercaseCzGloss(p.czechForm))}</span>${pronVerified}</div>`
      : '';
    bodyHtml = `
      <div class="ug-eq">
        <span class="ug-word">${esc(rawQuery.trim())}</span>
        <span class="ug-op">→</span>
        <span class="ug-root">zájmeno <strong>${esc(p.lemma)}</strong> <span class="ug-deva" lang="sa" translate="no">${esc(p.lemmaDeva)}</span></span>
      </div>
      <div class="ug-tags">
        ${p.cases.slice(0, 4).map((c) => `<span class="ug-tag ug-tag-main">${esc(formatCaseTagForStudent(c))}</span>`).join('')}
      </div>
      ${pronCzBox}
      ${sandhiLine}
      <div class="ug-links">
        <a class="ug-link ug-link-primary" href="${esc(p.sklonovacUrl)}">Otevřít tabulku skloňování zájmen →</a>
      </div>`;
  } else if (p.kind === 'sandhi_pair') {
    badgeTitle = '✦ SANDHI SPOJENÍ DVOU SLOV · PĀṆINIHO ROZKLAD';
    const eqChain = p.members
      .map(
        (m, i) =>
          `${i > 0 ? '<span class="ug-op">+</span>' : ''}<span class="ug-samasa-part">${esc(m.wordIast)}</span>`
      )
      .join('');
    const wholeTransBox = p.wholeMeaning
      ? `<div class="ug-whole-trans"><span class="ug-whole-lbl">Český překlad spojení:</span> <span class="ug-whole-val">${esc(lowercaseCzGloss(p.wholeMeaning))}</span></div>`
      : '';
    const membersHtml = p.members
      .map((m) => {
        const linksHtml = m.links
          .map(
            (lk) =>
              `<a class="ug-mini-link ug-mini-${esc(lk.kind)}" href="${esc(lk.href)}">${esc(lk.label)} →</a>`
          )
          .join('');
        const caseBadge = m.caseTag
          ? `<span class="ug-m-case">${esc(formatCaseTagForStudent(m.caseTag))}</span>`
          : '';
        return `<li class="ug-member-row">
          <div class="ug-member-main">
            <span class="ug-m-num">${m.num}.</span>
            <strong class="ug-m-word">${esc(m.wordIast)}</strong>
            <span class="ug-deva" lang="sa" translate="no">${esc(m.deva)}</span>
            <span class="ug-m-pos">${esc(m.pos)}</span>
            ${caseBadge}
            <span class="ug-m-sep">—</span>
            <span class="ug-m-mean">${esc(m.meaning)}</span>
          </div>
          ${linksHtml ? `<div class="ug-member-links">${linksHtml}</div>` : ''}
        </li>`;
      })
      .join('');
    bodyHtml = `
      <div class="ug-eq">
        <span class="ug-word">${esc(rawQuery.trim())}</span>
        <span class="ug-deva" lang="sa" translate="no">${esc(p.fullDeva)}</span>
        <span class="ug-op">=</span>
        ${eqChain}
      </div>
      <div class="ug-tags">
        <span class="ug-tag ug-tag-main">${esc(p.sandhiRule)}</span>
      </div>
      ${wholeTransBox}
      <div class="ug-members-box">
        <div class="ug-members-title">Rozbor obou spojených slov (s přímými odkazy do mluvnické dílny):</div>
        <ol class="ug-members-list">${membersHtml}</ol>
      </div>
      <div class="ug-links">
        <a class="ug-link ug-link-sec" href="${esc(p.sandhiUrl || '/sanskrt/#sandhi')}">Sandhi kalkulačka →</a>
      </div>`;
  } else if (p.kind === 'indeclinable') {
    badgeTitle = '✦ NEOHEBNÝ VÝRAZ · GRAMATICKÝ ROZBOR (AVYAYA)';
    const sandhiLine = p.sandhi ? `<div class="ug-line"><strong>Sandhi:</strong> ${esc(p.sandhi)}</div>` : '';
    const indVerified = p.verifiedSource
      ? `<span class="ug-corpus-tag" title="Určeno podle kontextu textu na této stránce">★ ${esc(p.verifiedSource)}</span>`
      : '';
    const indCzBox = p.czechForm
      ? `<div class="ug-whole-trans"><span class="ug-whole-lbl">Český překlad:</span> <span class="ug-whole-val">${esc(lowercaseCzGloss(p.czechForm))}</span>${indVerified}</div>`
      : '';
    bodyHtml = `
      <div class="ug-eq">
        <span class="ug-word">${esc(p.formIast)}</span>
        <span class="ug-deva" lang="sa" translate="no">${esc(p.formDeva)}</span>
        <span class="ug-gana">${esc(p.partOfSpeech)}</span>
      </div>
      ${indCzBox}
      ${sandhiLine}
      <div class="ug-links">
        <a class="ug-link ug-link-primary" href="${esc(p.gramatikaUrl)}">Základy sanskrtské mluvnice &amp; sandhi →</a>
      </div>`;
  }

  let secHtml = '';
  if (sec) {
    if (sec.kind === 'verb') {
      secHtml = `<div class="ug-alt">Souvisí také se slovesným kořenem <a href="${esc(sec.korenyUrl)}"><strong>${esc(sec.root.root)}</strong></a> (${esc(sec.tenseLabel)} · ${esc(sec.root.meaning)}).</div>`;
    } else if (sec.kind === 'noun') {
      secHtml = `<div class="ug-alt">Možný i jmenný tvar kmene <a href="${esc(sec.sklonovacUrl)}"><strong>${esc(sec.stem)}</strong></a> (${esc(sec.cases[0] || '')}).</div>`;
    } else if (sec.kind === 'pronoun') {
      secHtml = `<div class="ug-alt">Případně zájmeno <a href="${esc(sec.sklonovacUrl)}"><strong>${esc(sec.lemma)}</strong></a> (${esc(sec.cases[0] || '')}).</div>`;
    }
  }

  return `<div class="ug-priority-card" data-ug-kind="${esc(p.kind)}">
    <div class="ug-head">
      <span class="ug-badge">${badgeTitle}</span>
    </div>
    ${bodyHtml}
    ${secHtml}
  </div>`;
}
