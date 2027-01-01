// ============================================================================
// Hierarchický Samāsa-vigraha analyzátor + český skloňovací mikro-modul
// pro sankara.cz (Šankarova advaita-védánta)
//
// Skládá rozložené členy samásy odvnitř ven (garbha-samāsa):
//   1. Karmadhāraya / Dvigu (příd. jm. / číslovka / zájmeno + jméno) se shodou rodu
//   2. Dvandva (slučovací řady pojmů A a B)
//   3. Bahuvrīhi / -ādi / -artha / -pūrvaka / -lakṣaṇa / -sahita / -mat / -vat
//   4. Ṣaṣṭhī-tatpuruṣa (podřízené řetězce s českým 2. pádem / genitivem)
//   5. Vnější pádová úprava celku (3. pád instrumentál aj.)
//
// Vrací přirozený český překlad CELÉ složeniny + přehled kroků vnořené vigrahy!
// ============================================================================

// ----------------------------------------------------------------------------
// 1. Kurátorovaný český morfologický slovník klíčových pojmů védánty
//    Podstatná jména: { nom, gen, ins, g: 'm'|'f'|'n', pl?: true, genPl?: ... }
//    Přídavná jména:  { adj: 'neprojevený' } (automaticky vygeneruje všechny rody a pády)
// ----------------------------------------------------------------------------
const CZ_NOUNS = {
  // Základní metafyzické pojmy
  brahma: { nom: 'Brahman', gen: 'Brahman', ins: 'Brahman', g: 'n' },
  brahman: { nom: 'Brahman', gen: 'Brahman', ins: 'Brahman', g: 'n' },
  atma: { nom: 'Já (Átman)', gen: 'Já', ins: 'Já', g: 'n' },
  atman: { nom: 'Já (Átman)', gen: 'Já', ins: 'Já', g: 'n' },
  jiva: { nom: 'individuální duše', gen: 'individuální duše', ins: 'individuální duší', g: 'f' },
  isvara: { nom: 'Pán (Íšvara)', gen: 'Pána', ins: 'Pánem', g: 'm' },
  maya: { nom: 'májá', gen: 'máyi', ins: 'májou', g: 'f' },
  sakti: { nom: 'síla', gen: 'síly', ins: 'silou', g: 'f' },
  prakrti: { nom: 'prapříroda', gen: 'prapřírody', ins: 'prapřírodou', g: 'f' },
  purusa: { nom: 'osoba (duch)', gen: 'osoby', ins: 'osobou', g: 'f' },
  deva: { nom: 'božstvo', gen: 'božstva', ins: 'božstvem', g: 'n' },
  samsara: { nom: 'koloběh zrození', gen: 'koloběhu zrození', ins: 'koloběhem zrození', g: 'm' },
  moksa: { nom: 'osvobození', gen: 'osvobození', ins: 'osvobozením', g: 'n' },
  mukti: { nom: 'vysvobození', gen: 'vysvobození', ins: 'vysvobozením', g: 'n' },
  kaivalya: { nom: 'absolutní jednota', gen: 'absolutní jednoty', ins: 'absolutní jednotou', g: 'f' },
  nihsreyasa: { nom: 'nejvyšší dobro', gen: 'nejvyššího dobra', ins: 'nejvyšším dobrem', g: 'n' },
  ananda: { nom: 'blaženost', gen: 'blaženosti', ins: 'blažeností', g: 'f' },
  sat: { nom: 'Jsoucno', gen: 'Jsoucna', ins: 'Jsoucnem', g: 'n' },
  sac: { nom: 'Jsoucno', gen: 'Jsoucna', ins: 'Jsoucnem', g: 'n' },
  sad: { nom: 'Jsoucno', gen: 'Jsoucna', ins: 'Jsoucnem', g: 'n' },
  cit: { nom: 'Vědomí', gen: 'Vědomí', ins: 'Vědomím', g: 'n' },
  cid: { nom: 'Vědomí', gen: 'Vědomí', ins: 'Vědomím', g: 'n' },
  cin: { nom: 'Vědomí', gen: 'Vědomí', ins: 'Vědomím', g: 'n' },
  caitanya: { nom: 'čisté Vědomí', gen: 'čistého Vědomí', ins: 'čistým Vědomím', g: 'n' },
  tattva: { nom: 'skutečnost', gen: 'skutečnosti', ins: 'skutečností', g: 'f' },
  satya: { nom: 'pravda', gen: 'pravdy', ins: 'pravdou', g: 'f' },
  asatya: { nom: 'nepravda', gen: 'nepravdy', ins: 'nepravdou', g: 'f' },
  artha: { nom: 'pravda', gen: 'pravdy', ins: 'pravdou', g: 'f' },
  rupa: { nom: 'podstata', gen: 'podstaty', ins: 'podstatou', g: 'f' },
  svarupa: { nom: 'vlastní podstata', gen: 'vlastní podstaty', ins: 'vlastní podstatou', g: 'f' },
  nama: { nom: 'jméno', gen: 'jména', ins: 'jménem', g: 'n' },
  naman: { nom: 'jméno', gen: 'jména', ins: 'jménem', g: 'n' },

  // Poznání, mysl, tělo, smysly
  jnana: { nom: 'poznání', gen: 'poznání', ins: 'poznáním', g: 'n' },
  ajnana: { nom: 'nevědomost', gen: 'nevědomosti', ins: 'nevědomostí', g: 'f' },
  vijnana: { nom: 'vhled', gen: 'vhledu', ins: 'vhledem', g: 'm' },
  vidya: { nom: 'poznání', gen: 'poznání', ins: 'poznáním', g: 'n' },
  avidya: { nom: 'nevědomost', gen: 'nevědomosti', ins: 'nevědomostí', g: 'f' },
  prajna: { nom: 'moudrost', gen: 'moudrosti', ins: 'moudrostí', g: 'f' },
  bodha: { nom: 'probuzení', gen: 'probuzení', ins: 'probuzením', g: 'n' },
  viveka: { nom: 'rozlišování', gen: 'rozlišování', ins: 'rozlišováním', g: 'n' },
  vairagya: { nom: 'odpoutanost', gen: 'odpoutanosti', ins: 'odpoutaností', g: 'f' },
  buddhi: { nom: 'porozumění (intelekt)', gen: 'porozumění', ins: 'porozuměním', g: 'n' },
  manas: { nom: 'mysl', gen: 'mysli', ins: 'myslí', g: 'f' },
  mano: { nom: 'mysl', gen: 'mysli', ins: 'myslí', g: 'f' },
  cetas: { nom: 'mysl', gen: 'mysli', ins: 'myslí', g: 'f' },
  citta: { nom: 'mysl', gen: 'mysli', ins: 'myslí', g: 'f' },
  ahankara: { nom: 'ego (jáství)', gen: 'ega', ins: 'egem', g: 'n' },
  ahamkara: { nom: 'ego (jáství)', gen: 'ega', ins: 'egem', g: 'n' },
  mahad: { nom: 'mahat (kosmický intelekt)', gen: 'mahatu', ins: 'mahatem', g: 'm' },
  tanmatra: { nom: 'jemné prvky (tanmátry)', gen: 'jemných prvků', ins: 'jemnými prvky', g: 'm', pl: true },
  indriya: { nom: 'smysl', gen: 'smyslu', ins: 'smyslem', g: 'm' },
  visaya: { nom: 'předmět', gen: 'předmětu', ins: 'předmětem', g: 'm' },
  deha: { nom: 'tělo', gen: 'těla', ins: 'tělem', g: 'n' },
  sarira: { nom: 'tělo', gen: 'těla', ins: 'tělem', g: 'n' },
  kosa: { nom: 'obal', gen: 'obalu', ins: 'obalem', g: 'm' },
  prana: { nom: 'životní dech', gen: 'životního dechu', ins: 'životním dechem', g: 'm' },
  hrdaya: { nom: 'srdce', gen: 'srdce', ins: 'srdcem', g: 'n' },
  iksana: { nom: 'oko', gen: 'oka', ins: 'okem', g: 'n' },
  caksus: { nom: 'oko', gen: 'oka', ins: 'okem', g: 'n' },
  asru: { nom: 'slzy', gen: 'slz', ins: 'slzami', g: 'f', pl: true },

  // Činy, dharma, praxe, filosofické pojmy z bhāṣye
  karma: { nom: 'čin', gen: 'činu', ins: 'činem', g: 'm', plNom: 'činy', plGen: 'činů', plIns: 'činy' },
  karman: { nom: 'čin', gen: 'činu', ins: 'činem', g: 'm', plNom: 'činy', plGen: 'činů', plIns: 'činy' },
  dharma: { nom: 'dharma (řád)', gen: 'dharmy', ins: 'dharmou', g: 'f' },
  adharma: { nom: 'adharma (bezpráví)', gen: 'adharmy', ins: 'adharmou', g: 'f' },
  samnyasa: { nom: 'zřeknutí se', gen: 'zřeknutí se', ins: 'zřeknutím se', g: 'n' },
  sannyasa: { nom: 'zřeknutí se', gen: 'zřeknutí se', ins: 'zřeknutím se', g: 'n' },
  nistha: { nom: 'zakotvení', gen: 'zakotvení', ins: 'zakotvením', g: 'n' },
  sadhana: { nom: 'prostředek', gen: 'prostředku', ins: 'prostředkem', g: 'm' },
  anusthana: { nom: 'vykonávání', gen: 'vykonávání', ins: 'vykonáváním', g: 'n' },
  nirupana: { nom: 'vyložení', gen: 'vyložení', ins: 'vyložením', g: 'n' },
  pradarsana: { nom: 'názorné ukázání', gen: 'názorného ukázání', ins: 'názorným ukázáním', g: 'n' },
  prapti: { nom: 'dosažení', gen: 'dosažení', ins: 'dosažením', g: 'n' },
  uddharan: { nom: 'vyproštění', gen: 'vyproštění', ins: 'vyproštěním', g: 'n' },
  uddharana: { nom: 'vyproštění', gen: 'vyproštění', ins: 'vyproštěním', g: 'n' },
  samuccaya: { nom: 'sloučení', gen: 'sloučení', ins: 'sloučením', g: 'n' },
  nisedha: { nom: 'popření', gen: 'popření', ins: 'popřením', g: 'n' },
  suddhi: { nom: 'očista', gen: 'očisty', ins: 'očistou', g: 'f' },
  sattva: { nom: 'čistota (sattva)', gen: 'čistoty (sattvy)', ins: 'čistotou (sattvou)', g: 'f' },
  rajas: { nom: 'vášeň (radžas)', gen: 'vášně', ins: 'vášní', g: 'f' },
  tamas: { nom: 'temnota (tamas)', gen: 'temnoty', ins: 'temnotou', g: 'f' },
  guna: { nom: 'vlastnost (guṇa)', gen: 'vlastnosti', ins: 'vlastností', g: 'f' },
  himsa: { nom: 'násilí', gen: 'násilí', ins: 'násilím', g: 'n' },
  agnihotra: { nom: 'oběť agnihótra', gen: 'oběti agnihótry', ins: 'obětí agnihótrou', g: 'f' },
  yoga: { nom: 'jóga', gen: 'jógy', ins: 'jógou', g: 'f' },
  sankhya: { nom: 'sánkhja', gen: 'sánkhji', ins: 'sánkhjou', g: 'f' },
  samkhya: { nom: 'sánkhja', gen: 'sánkhji', ins: 'sánkhjou', g: 'f' },
  veda: { nom: 'Véda', gen: 'Védu', ins: 'Védem', g: 'm' },
  sruti: { nom: 'zjevení (śruti)', gen: 'zjevení', ins: 'zjevením', g: 'n' },
  smrti: { nom: 'tradice (smṛti)', gen: 'tradice', ins: 'tradicí', g: 'f' },
  sastra: { nom: 'písmo', gen: 'písma', ins: 'písmem', g: 'n' },
  bhasya: { nom: 'komentář (bhāṣya)', gen: 'komentáře', ins: 'komentářem', g: 'm' },
  vada: { nom: 'nauka', gen: 'nauky', ins: 'naukou', g: 'f' },
  paksa: { nom: 'stanovisko', gen: 'stanoviska', ins: 'stanoviskem', g: 'n' },
  anta: { nom: 'závěr', gen: 'závěru', ins: 'závěrem', g: 'm' },
  vibhaga: { nom: 'rozdělení', gen: 'rozdělení', ins: 'rozdělením', g: 'n' },
  vacana: { nom: 'výrok', gen: 'výroku', ins: 'výrokem', g: 'm' },
  asraya: { nom: 'opora', gen: 'opory', ins: 'oporou', g: 'f' },
  dvaya: { nom: 'dvojice', gen: 'dvojice', ins: 'dvojicí', g: 'f' },
  traya: { nom: 'trojice', gen: 'trojice', ins: 'trojicí', g: 'f' },
  catustaya: { nom: 'čtveřice', gen: 'čtveřice', ins: 'čtveřicí', g: 'f' },
  janma: { nom: 'zrození', gen: 'zrození', ins: 'zrozením', g: 'n' },
  mrtyu: { nom: 'smrt', gen: 'smrti', ins: 'smrtí', g: 'f' },
  vikriya: { nom: 'proměna', gen: 'proměny', ins: 'proměnou', g: 'f', plNom: 'proměny', plGen: 'proměn', plIns: 'proměnami' },
  bhava: { nom: 'bytí', gen: 'bytí', ins: 'bytím', g: 'n' },
  abhava: { nom: 'nebytí', gen: 'nebytí', ins: 'nebytím', g: 'n' },
  sambhava: { nom: 'možnost', gen: 'možnosti', ins: 'možností', g: 'f' },
  asambhava: { nom: 'nemožnost', gen: 'nemožnosti', ins: 'nemožností', g: 'f' },
  kartrtva: { nom: 'konatelství', gen: 'konatelství', ins: 'konatelstvím', g: 'n' },
  akartrtva: { nom: 'nekonatelství', gen: 'nekonatelství', ins: 'nekonatelstvím', g: 'n' },
  bhoktrtva: { nom: 'zakoušitelství', gen: 'zakoušitelství', ins: 'zakoušitelstvím', g: 'n' },
  vyatiriktatva: { nom: 'odlišnost', gen: 'odlišnosti', ins: 'odlišností', g: 'f' },
  ekatva: { nom: 'jednota', gen: 'jednoty', ins: 'jednotou', g: 'f' },
  anekatva: { nom: 'mnohost', gen: 'mnohosti', ins: 'mnohostí', g: 'f' },
  soka: { nom: 'žal', gen: 'žalu', ins: 'žalem', g: 'm' },
  moha: { nom: 'zaslepenost', gen: 'zaslepenosti', ins: 'zaslepeností', g: 'f' },
  raga: { nom: 'touha', gen: 'touhy', ins: 'touhou', g: 'f' },
  dvesa: { nom: 'odpor', gen: 'odporu', ins: 'odporem', g: 'm' },
  kama: { nom: 'žádost', gen: 'žádosti', ins: 'žádostí', g: 'f' },
  krodha: { nom: 'hněv', gen: 'hněvu', ins: 'hněvem', g: 'm' },
  sukha: { nom: 'štěstí', gen: 'štěstí', ins: 'štěstím', g: 'n' },
  duhkha: { nom: 'utrpení', gen: 'utrpení', ins: 'utrpením', g: 'n' },
  sagara: { nom: 'oceán', gen: 'oceánu', ins: 'oceánem', g: 'm' },
  bija: { nom: 'semeno', gen: 'semene', ins: 'semenem', g: 'n' },
  dosa: { nom: 'vada', gen: 'vady', ins: 'vadou', g: 'f' },
  phala: { nom: 'plod', gen: 'plodu', ins: 'plodem', g: 'm' },
  hetu: { nom: 'příčina', gen: 'příčiny', ins: 'příčinou', g: 'f' },
  karana: { nom: 'příčina', gen: 'příčiny', ins: 'příčinou', g: 'f' },
  karya: { nom: 'účinek', gen: 'účinku', ins: 'účinkem', g: 'm' },
  vrksa: { nom: 'strom', gen: 'stromu', ins: 'stromem', g: 'm' },
  sakha: { nom: 'větev', gen: 'větve', ins: 'větví', g: 'f', plNom: 'větve', plGen: 'větví', plIns: 'větvemi' },
  mula: { nom: 'kořen', gen: 'kořene', ins: 'kořenem', g: 'm' },
  kalpana: { nom: 'představa', gen: 'představy', ins: 'představou', g: 'f' },
  raksana: { nom: 'ochrana', gen: 'ochrany', ins: 'ochranou', g: 'f' },
  asi: { nom: 'meč', gen: 'meče', ins: 'mečem', g: 'm' },
  asanga: { nom: 'odpoutanost', gen: 'odpoutanosti', ins: 'odpoutaností', g: 'f' },
  pravala: { nom: 'výhonek', gen: 'výhonku', ins: 'výhonkem', g: 'm' },
  vasana: { nom: 'sklon', gen: 'sklonu', ins: 'sklonem', g: 'm', plNom: 'sklony', plGen: 'sklonů', plIns: 'sklony' },
  santana: { nom: 'nepřetržitý proud', gen: 'nepřetržitého proudu', ins: 'nepřetržitým proudem', g: 'm' },
  samtana: { nom: 'nepřetržitý proud', gen: 'nepřetržitého proudu', ins: 'nepřetržitým proudem', g: 'm' },
  kala: { nom: 'čas', gen: 'času', ins: 'časem', g: 'm' },
  desa: { nom: 'místo', gen: 'místa', ins: 'místem', g: 'n' },
  loka: { nom: 'svět', gen: 'světa', ins: 'světem', g: 'm' },
  manusya: { nom: 'člověk', gen: 'člověka', ins: 'člověkem', g: 'm' },
  adhikara: { nom: 'způsobilost', gen: 'způsobilosti', ins: 'způsobilostí', g: 'f' },
  sabda: { nom: 'zvuk', gen: 'zvuku', ins: 'zvukem', g: 'm' },
  matra: { nom: 'pouhá míra', gen: 'pouhé míry', ins: 'pouhou mírou', g: 'f' },
  jana: { nom: 'lidé', gen: 'lidí', ins: 'lidmi', g: 'm', pl: true },
  adhipa: { nom: 'vládce', gen: 'vládce', ins: 'vládcem', g: 'm', plNom: 'vládci', plGen: 'vládců', plIns: 'vládci' },
  vinasa: { nom: 'zánik', gen: 'zániku', ins: 'zánikem', g: 'm' },
  nasa: { nom: 'zánik', gen: 'zániku', ins: 'zánikem', g: 'm' },
  abhipraya: { nom: 'záměr', gen: 'záměru', ins: 'záměrem', g: 'm' },
  bheda: { nom: 'mnohost (rozdíl)', gen: 'mnohosti', ins: 'mnohostí', g: 'f' },
  ghata: { nom: 'hliněná nádoba', gen: 'hliněné nádoby', ins: 'hliněnou nádobou', g: 'f' },
};

// Kurátorovaná přídavná jména a zájmena (základ muž. j. č. na -ý / -í nebo nepravidelná)
const CZ_ADJS = {
  parama: { adj: 'nejvyšší' },
  para: { adj: 'vyšší' },
  apara: { adj: 'nižší' },
  sva: { adj: 'vlastní' },
  avyakta: { adj: 'neprojevený' },
  vyakta: { adj: 'projevený' },
  nitya: { adj: 'věčný' },
  anitya: { adj: 'pomíjivý' },
  suddha: { adj: 'čistý' },
  purna: { adj: 'plný' },
  akula: { adj: 'zkalený' },
  sammudha: { adj: 'zmatený' },
  mudha: { adj: 'zaslepený' },
  sthita: { adj: 'pevný' },
  sthula: { adj: 'hrubý' },
  suksma: { adj: 'jemný' },
  purva: { adj: 'předchozí' },
  uttara: { adj: 'následující' },
  uttama: { adj: 'nejvyšší' },
  antara: { adj: 'jiný' },
  anya: { adj: 'jiný' },
  sama: { adj: 'stejný' },
  samyak: { adj: 'pravý' },
  samyag: { adj: 'pravý' },
  mithya: { adj: 'klamný' },
  kevala: { adj: 'pouhý' },
  advaita: { adj: 'nedvojný' },
  maha: { adj: 'velký' },
  mahat: { adj: 'velký' },
  srauta: { adj: 'védský' },
  smarta: { adj: 'tradiční' },
  sankara: { adj: 'Šankarův', f: 'Šankarova', n: 'Šankarovo', gM: 'Šankarova', gF: 'Šankarovy', gN: 'Šankarova', iM: 'Šankarovým', iF: 'Šankarovou', iN: 'Šankarovým' },
  anadi: { adj: 'bezpočátečný' },
  ananta: { adj: 'nekonečný' },
  urdhva: { adj: 'horní' },
  mukhya: { adj: 'hlavní' },
  samula: { adj: 'úplný' },
  pravrtta: { adj: 'rozvinutý' },
  pravrddha: { adj: 'vzrostlý' },
  sarva: {
    plForce: true,
    m: 'všechen', f: 'všechna', n: 'všechno', pl: 'všechny',
    gM: 'všeho', gF: 'vší', gN: 'všeho', gPl: 'všech',
    iM: 'vším', iF: 'vší', iN: 'vším', iPl: 'všemi',
  },
  eka: {
    m: 'jediný', f: 'jediná', n: 'jediné', pl: 'jediné',
    gM: 'jediného', gF: 'jediné', gN: 'jediného', gPl: 'jediných',
    iM: 'jediným', iF: 'jedinou', iN: 'jediným', iPl: 'jedinými',
  },
  tad: {
    m: 'ten', f: 'ta', n: 'to', pl: 'ty',
    gM: 'toho', gF: 'té', gN: 'toho', gPl: 'těch',
    iM: 'tím', iF: 'tou', iN: 'tím', iPl: 'těmi',
  },
  tat: {
    m: 'ten', f: 'ta', n: 'to', pl: 'ty',
    gM: 'toho', gF: 'té', gN: 'toho', gPl: 'těch',
    iM: 'tím', iF: 'tou', iN: 'tím', iPl: 'těmi',
  },
  mat: {
    m: 'můj', f: 'moje', n: 'moje', pl: 'moje',
    gM: 'mého', gF: 'mé', gN: 'mého', gPl: 'mých',
    iM: 'mým', iF: 'mou', iN: 'mým', iPl: 'mými',
  },
  mad: {
    m: 'můj', f: 'moje', n: 'moje', pl: 'moje',
    gM: 'mého', gF: 'mé', gN: 'mého', gPl: 'mých',
    iM: 'mým', iF: 'mou', iN: 'mým', iPl: 'mými',
  },
};

const CZ_NUMS = {
  dvi: { nom: 'dva', gen: 'dvou', ins: 'dvěma', plMode: 'small' },
  tri: { nom: 'tři', gen: 'tří', ins: 'třemi', plMode: 'small' },
  catur: { nom: 'čtyři', gen: 'čtyř', ins: 'čtyřmi', plMode: 'small' },
  panca: { nom: 'pět', gen: 'pěti', ins: 'pěti', plMode: 'genPl' },
  sat: { nom: 'šest', gen: 'šesti', ins: 'šesti', plMode: 'genPl' },
  sad: { nom: 'šest', gen: 'šesti', ins: 'šesti', plMode: 'genPl' },
  sapta: { nom: 'sedm', gen: 'sedmi', ins: 'sedmi', plMode: 'genPl' },
  asta: { nom: 'osm', gen: 'osmi', ins: 'osmi', plMode: 'genPl' },
  nava: { nom: 'devět', gen: 'devíti', ins: 'devíti', plMode: 'genPl' },
  dasa: { nom: 'deset', gen: 'deseti', ins: 'deseti', plMode: 'genPl' },
};

// ----------------------------------------------------------------------------
// 2. Algoritmický český skloňovač přídavných a podstatných jmen
// ----------------------------------------------------------------------------
function declineCzAdj(spec, gender, cas, plural = false) {
  if (!spec) return '';
  if (spec.m && spec.gM) {
    if (plural) return cas === 'gen' ? spec.gPl : cas === 'ins' ? spec.iPl : spec.pl;
    if (cas === 'nom') return gender === 'f' ? spec.f : gender === 'n' ? spec.n : spec.m;
    if (cas === 'gen') return gender === 'f' ? spec.gF : gender === 'n' ? spec.gN : spec.gM;
    return gender === 'f' ? spec.iF : gender === 'n' ? spec.iN : spec.iM;
  }
  const baseAdj = String(spec.adj || spec || '').trim();
  if (spec.f && cas === 'nom' && gender === 'f') return spec.f;
  if (spec.n && cas === 'nom' && gender === 'n') return spec.n;
  if (spec.gF && cas === 'gen' && gender === 'f') return spec.gF;
  if (spec.gM && cas === 'gen' && gender !== 'f') return spec.gM;
  if (spec.iF && cas === 'ins' && gender === 'f') return spec.iF;
  if (spec.iM && cas === 'ins' && gender !== 'f') return spec.iM;

  if (baseAdj.endsWith('í')) {
    const stem = baseAdj.slice(0, -1);
    if (plural) return cas === 'gen' ? stem + 'ích' : cas === 'ins' ? stem + 'ími' : stem + 'í';
    if (cas === 'nom') return stem + 'í';
    if (cas === 'gen') return gender === 'f' ? stem + 'í' : stem + 'ího';
    return gender === 'f' ? stem + 'í' : stem + 'ím';
  }
  if (baseAdj.endsWith('ý')) {
    const stem = baseAdj.slice(0, -1);
    if (plural) return cas === 'gen' ? stem + 'ých' : cas === 'ins' ? stem + 'ými' : stem + 'é';
    if (cas === 'nom') return gender === 'f' ? stem + 'á' : gender === 'n' ? stem + 'é' : stem + 'ý';
    if (cas === 'gen') return gender === 'f' ? stem + 'é' : stem + 'ého';
    return gender === 'f' ? stem + 'ou' : stem + 'ým';
  }
  return baseAdj;
}

function autoDeclineCzNoun(rawWord) {
  const w = String(rawWord || '').trim();
  if (!w) return { nom: '', gen: '', ins: '', g: 'm' };
  const lower = w.toLowerCase();
  // Víceslovné fráze z popisků necháme bezpečně jak jsou (pokud první slovo není zjevné -ání/-ost)
  if (w.includes(' ')) {
    const parts = w.split(/\s+/);
    const first = parts[0];
    const rest = parts.slice(1).join(' ');
    if (/(ání|ění|utí|ení|ství|í)$/.test(first)) {
      return { nom: w, gen: w, ins: `${first}m ${rest}`, g: 'n' };
    }
    return { nom: w, gen: w, ins: w, g: 'm' };
  }
  if (/(ání|ění|utí|ení|ství|í)$/.test(lower)) {
    return { nom: w, gen: w, ins: w + 'm', g: 'n' };
  }
  if (lower.endsWith('ost')) {
    return { nom: w, gen: w + 'i', ins: w + 'í', g: 'f' };
  }
  if (lower.endsWith('a') && w.length >= 3) {
    const stem = w.slice(0, -1);
    const soft = /[cčžšřjě]$/.test(stem.toLowerCase());
    return { nom: w, gen: stem + (soft ? 'i' : 'y'), ins: stem + 'ou', g: 'f' };
  }
  if (lower.endsWith('e') && w.length >= 4) {
    return { nom: w, gen: w, ins: w.slice(0, -1) + 'í', g: 'f' };
  }
  if (lower.endsWith('o') && w.length >= 3) {
    const stem = w.slice(0, -1);
    return { nom: w, gen: stem + 'a', ins: stem + 'em', g: 'n' };
  }
  if (/[bcdfghjklmnpqrstvwxzčďňřšťž]$/.test(lower) && w.length >= 3) {
    return { nom: w, gen: w + 'u', ins: w + 'em', g: 'm' };
  }
  return { nom: w, gen: w, ins: w, g: 'm' };
}

function shortGloss(meaning) {
  return String(meaning || '')
    .replace(/\([^)]*\)/g, '')
    .split(/[,;]/)[0]
    .trim();
}

function makePhraseFromLex(lex) {
  const k = lex.key;
  if (CZ_NOUNS[k]) {
    const n = CZ_NOUNS[k];
    return {
      adjs: [],
      head: { ...n },
      postTail: '',
      isAdjOnly: false,
      plural: Boolean(n.pl),
    };
  }
  if (CZ_ADJS[k]) {
    const a = CZ_ADJS[k];
    const nomAdj = declineCzAdj(a, 'm', 'nom', false);
    return {
      adjs: [a],
      head: null,
      postTail: '',
      isAdjOnly: true,
      fallbackText: nomAdj,
      plural: Boolean(a.plForce),
    };
  }
  const gl = shortGloss(lex.meaning);
  const firstWord = gl.split(/\s+/)[0] || '';
  if ((lex.kind === 'adj' || lex.kind === 'part') && /^[a-záčďéěíňóřšťúůýž]+(ý|í)$/i.test(firstWord) && !gl.includes(' ')) {
    return {
      adjs: [{ adj: gl }],
      head: null,
      postTail: '',
      isAdjOnly: true,
      fallbackText: gl,
      plural: false,
    };
  }
  const decl = autoDeclineCzNoun(gl);
  return {
    adjs: [],
    head: decl,
    postTail: '',
    isAdjOnly: false,
    plural: false,
  };
}

function renderPhrase(ph, cas = 'nom') {
  if (!ph) return '';
  if (ph.fixed) {
    return ph.fixed[cas] || ph.fixed.nom || '';
  }
  if (ph.dvandvaItems) {
    const rendered = ph.dvandvaItems.map((item) => renderPhrase(item, cas));
    const core =
      rendered.length === 2
        ? `${rendered[0]} a ${rendered[1]}`
        : `${rendered.slice(0, -1).join(', ')} a ${rendered[rendered.length - 1]}`;
    return ph.postTail ? `${core} ${ph.postTail}` : core;
  }
  if (ph.isAdjOnly) {
    const adjTxt = ph.adjs.map((a) => declineCzAdj(a, 'm', cas, ph.plural)).join(' ');
    return ph.postTail ? `${adjTxt} ${ph.postTail}` : adjTxt || ph.fallbackText || '';
  }
  const h = ph.head;
  const g = h.g || 'm';
  const usePl = Boolean(ph.plural);
  let headStr = '';
  if (usePl && h.plNom) {
    headStr = cas === 'gen' ? h.plGen : cas === 'ins' ? h.plIns : h.plNom;
  } else if (ph.numGenPl && cas === 'nom' && h.plGen) {
    headStr = h.plGen;
  } else {
    headStr = cas === 'gen' ? h.gen : cas === 'ins' ? h.ins : h.nom;
  }

  const adjStr = ph.adjs
    .map((a) => declineCzAdj(a, g, cas, usePl))
    .filter(Boolean)
    .join(' ');
  const prefix = ph.numPrefix ? `${ph.numPrefix[cas] || ph.numPrefix.nom} ` : '';
  const body = `${prefix}${adjStr ? adjStr + ' ' : ''}${headStr}`.trim();
  return ph.postTail ? `${body} ${ph.postTail}` : body;
}

// ----------------------------------------------------------------------------
// 3. Hierarchický bottom-up Samāsa-vigraha parser (garbha-samāsa)
// ----------------------------------------------------------------------------
const DVANDVA_PAIRS = new Set([
  'sukha+duhkha', 'sita+usna', 'raga+dvesa', 'kama+krodha', 'nama+rupa',
  'dharma+adharma', 'satya+asatya', 'vidya+avidya', 'jnana+vijnana', 'sama+dama',
  'desa+kala', 'karya+karana', 'janma+mrtyu', 'sruti+smrti', 'sat+cit', 'cit+ananda',
  'sattva+rajas', 'rajas+tamas', 'sravana+manana', 'manana+nididhyasana',
  'soka+moha', 'jnana+karma', 'srauta+smarta', 'akartrtva+ekatva', 'kartrtva+anekatva',
  'punya+papa', 'subha+asubha', 'ista+anista', 'priya+apriya',
  'mahad+ahankara', 'mahad+ahamkara', 'ahankara+tanmatra', 'ahamkara+tanmatra',
  'kartrtva+bhoktrtva', 'vyatiriktatva+kartrtva', 'anadi+ananta',
]);

function isDvandvaPair(a, b) {
  const k1 = a.rawKey;
  const k2 = b.rawKey;
  return DVANDVA_PAIRS.has(`${k1}+${k2}`);
}

export function buildVigrahaAndCzech(parts, samasaType, wholeCase, enclitic = null) {
  if (!Array.isArray(parts) || parts.length < 2) {
    return { czech: '', steps: [] };
  }

  let nodes = parts.map((p) => ({
    skt: p.lex.comp,
    rawKey: p.lex.key,
    kind: p.lex.kind,
    lex: p.lex,
    phrase: makePhraseFromLex(p.lex),
    isAtom: true,
  }));

  const steps = [];
  const pushStep = (formula, type, cz) => {
    steps.push({ step: steps.length + 1, formula, type, cz });
  };

  // --- KROK 1: Číslovka + jméno (Dvigu: ṣaḍ + vikriyā → šest proměn, pañca + kośa → pět obalů) ---
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    if (a.kind === 'num' && CZ_NUMS[a.rawKey] && b.kind === 'noun') {
      const num = CZ_NUMS[a.rawKey];
      const combined = {
        ...b.phrase,
        numPrefix: num,
        numGenPl: num.plMode === 'genPl',
        plural: num.plMode === 'small',
      };
      const cz = renderPhrase(combined, 'nom');
      const formula = `(${a.skt} + ${b.skt})`;
      pushStep(formula, 'Dvigu', cz);
      nodes.splice(i, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: b.rawKey,
        kind: 'noun',
        phrase: combined,
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 2: Sloučení po sobě jdoucích přídavných jmen v Dvandvě (śrauta + smārta → védské a tradiční) ---
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    if (a.phrase.isAdjOnly && b.phrase.isAdjOnly && isDvandvaPair(a, b)) {
      const combinedAdj = {
        m: `${declineCzAdj(a.phrase.adjs[0], 'm', 'nom')} a ${declineCzAdj(b.phrase.adjs[0], 'm', 'nom')}`,
        f: `${declineCzAdj(a.phrase.adjs[0], 'f', 'nom')} a ${declineCzAdj(b.phrase.adjs[0], 'f', 'nom')}`,
        n: `${declineCzAdj(a.phrase.adjs[0], 'n', 'nom')} a ${declineCzAdj(b.phrase.adjs[0], 'n', 'nom')}`,
        pl: `${declineCzAdj(a.phrase.adjs[0], 'm', 'nom', true)} a ${declineCzAdj(b.phrase.adjs[0], 'm', 'nom', true)}`,
        gM: `${declineCzAdj(a.phrase.adjs[0], 'm', 'gen')} a ${declineCzAdj(b.phrase.adjs[0], 'm', 'gen')}`,
        gF: `${declineCzAdj(a.phrase.adjs[0], 'f', 'gen')} a ${declineCzAdj(b.phrase.adjs[0], 'f', 'gen')}`,
        gN: `${declineCzAdj(a.phrase.adjs[0], 'n', 'gen')} a ${declineCzAdj(b.phrase.adjs[0], 'n', 'gen')}`,
        gPl: `${declineCzAdj(a.phrase.adjs[0], 'm', 'gen', true)} a ${declineCzAdj(b.phrase.adjs[0], 'm', 'gen', true)}`,
        iM: `${declineCzAdj(a.phrase.adjs[0], 'm', 'ins')} a ${declineCzAdj(b.phrase.adjs[0], 'm', 'ins')}`,
        iF: `${declineCzAdj(a.phrase.adjs[0], 'f', 'ins')} a ${declineCzAdj(b.phrase.adjs[0], 'f', 'ins')}`,
        iN: `${declineCzAdj(a.phrase.adjs[0], 'n', 'ins')} a ${declineCzAdj(b.phrase.adjs[0], 'n', 'ins')}`,
        iPl: `${declineCzAdj(a.phrase.adjs[0], 'm', 'ins', true)} a ${declineCzAdj(b.phrase.adjs[0], 'm', 'ins', true)}`,
        plForce: true,
      };
      const ph = { adjs: [combinedAdj], head: null, postTail: '', isAdjOnly: true, plural: true };
      const cz = combinedAdj.pl;
      pushStep(`(${a.skt} + ${b.skt})`, 'Dvandva (příd. jm.)', cz);
      nodes.splice(i, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: b.rawKey,
        kind: 'adj',
        phrase: ph,
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 2b: Postponované „antara“ (deha + antara → jiné tělo, janma + antara → jiné zrození) ---
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    if (a.kind === 'noun' && !a.phrase.isAdjOnly && b.rawKey === 'antara') {
      const combined = {
        ...a.phrase,
        adjs: [CZ_ADJS.antara, ...(a.phrase.adjs || [])],
      };
      const cz = renderPhrase(combined, 'nom');
      pushStep(`(${a.skt} + ${b.skt})`, 'Karmadhāraya', cz);
      nodes.splice(i, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: a.rawKey,
        kind: 'noun',
        phrase: combined,
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 2c: Noun + příčestí (dharma + sammūḍha → zmatený ohledně dharmy; aśru + pūrṇa → plný slz) ---
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    if (a.kind === 'noun' && !a.phrase.isAdjOnly && ['sammudha', 'purna'].includes(b.rawKey)) {
      const aGen = renderPhrase(a.phrase, 'gen');
      const adjSpec =
        b.rawKey === 'sammudha'
          ? {
              m: `zmatený ohledně ${aGen}`,
              f: `zmatená ohledně ${aGen}`,
              n: `zmatené ohledně ${aGen}`,
              pl: `zmatené ohledně ${aGen}`,
              gM: `zmateného ohledně ${aGen}`,
              gF: `zmatené ohledně ${aGen}`,
              gN: `zmateného ohledně ${aGen}`,
              gPl: `zmatených ohledně ${aGen}`,
              iM: `zmateným ohledně ${aGen}`,
              iF: `zmatenou ohledně ${aGen}`,
              iN: `zmateným ohledně ${aGen}`,
              iPl: `zmatenými ohledně ${aGen}`,
            }
          : {
              m: `plný ${aGen}`,
              f: `plná ${aGen}`,
              n: `plné ${aGen}`,
              pl: `plné ${aGen}`,
              gM: `plného ${aGen}`,
              gF: `plné ${aGen}`,
              gN: `plného ${aGen}`,
              gPl: `plných ${aGen}`,
              iM: `plným ${aGen}`,
              iF: `plnou ${aGen}`,
              iN: `plným ${aGen}`,
              iPl: `plnými ${aGen}`,
            };
      const cz = adjSpec.m;
      pushStep(`(${a.skt} + ${b.skt})`, 'Tatpuruṣa', cz);
      nodes.splice(i, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: b.rawKey,
        kind: 'adj',
        phrase: { adjs: [adjSpec], head: null, postTail: '', isAdjOnly: true, plural: false },
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 3: Přídavné jméno / zájmeno + podstatné jméno (Karmadhāraya: avyakta + māyā → neprojevená májá) ---
  for (let i = 0; i < nodes.length - 1; i++) {
    const a = nodes[i];
    const b = nodes[i + 1];
    const aIsMod =
      (a.phrase.isAdjOnly || a.kind === 'adj' || a.kind === 'pron' || (a.kind === 'part' && a.phrase.isAdjOnly)) &&
      a.rawKey !== 'arthin' &&
      a.rawKey !== 'purvaka' &&
      a.rawKey !== 'sahita' &&
      a.rawKey !== 'apeksa';
    const bIsNoun = (b.kind === 'noun' || b.kind === 'part') && !b.phrase.isAdjOnly && b.rawKey !== 'adi' && b.rawKey !== 'artha' && b.rawKey !== 'matra' && b.rawKey !== 'laksana';
    if (aIsMod && bIsNoun && a.phrase.adjs && a.phrase.adjs.length) {
      const forcePl = Boolean(a.phrase.plural && b.phrase.head && b.phrase.head.plNom);
      const combined = {
        ...b.phrase,
        adjs: [...a.phrase.adjs, ...(b.phrase.adjs || [])],
        plural: b.phrase.plural || forcePl,
      };
      const cz = renderPhrase(combined, 'nom');
      const formula = `(${a.skt} + ${b.skt})`;
      pushStep(formula, 'Karmadhāraya', cz);
      nodes.splice(i, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: b.rawKey,
        kind: 'noun',
        phrase: combined,
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 4: Slučovací řady Dvandva (dharma + adharma, śoka + moha, mahad + ahaṅkāra + tanmātra, sat + cit + ānanda) ---
  for (let i = 0; i < nodes.length - 1; i++) {
    if (isDvandvaPair(nodes[i], nodes[i + 1])) {
      let end = i + 1;
      while (end + 1 < nodes.length && isDvandvaPair(nodes[end], nodes[end + 1])) {
        end++;
      }
      const group = nodes.slice(i, end + 1);
      const combined = { dvandvaItems: group.map((g) => g.phrase), postTail: '' };
      const cz = renderPhrase(combined, 'nom');
      const formula = `(${group.map((g) => g.skt).join(' + ')})`;
      pushStep(formula, 'Dvandva', cz);
      nodes.splice(i, group.length, {
        skt: `[${group.map((g) => g.skt).join('-')}]`,
        rawKey: group[group.length - 1].rawKey,
        kind: 'dvandva',
        phrase: combined,
        isAtom: false,
      });
    }
  }

  // --- KROK 5: Vnitřní Bahuvrīhi „… + ādi“ (śokamohādi → počínaje žalem a zaslepeností; na konci → … a další) ---
  for (let i = 1; i < nodes.length; i++) {
    if (nodes[i].rawKey === 'adi') {
      const prev = nodes[i - 1];
      const isFinalAdi = i === nodes.length - 1;
      let cz = '';
      let ph = null;
      if (isFinalAdi) {
        if (prev.phrase.dvandvaItems) {
          const list = prev.phrase.dvandvaItems.map((it) => renderPhrase(it, 'nom')).join(', ');
          cz = `${list} a další`;
        } else {
          cz = `${renderPhrase(prev.phrase, 'nom')} a další`;
        }
        ph = { fixed: { nom: cz, gen: cz, ins: cz } };
      } else {
        const insPrev = renderPhrase(prev.phrase, 'ins');
        cz = `počínaje ${insPrev}`;
        ph = { fixed: { nom: cz, gen: cz, ins: cz }, isAdiMod: true };
      }
      pushStep(`(${prev.skt} + ādi)`, 'Bahuvrīhi (-ādi)', cz);
      nodes.splice(i - 1, 2, {
        skt: `[${prev.skt}-ādi]`,
        rawKey: 'adi',
        kind: isFinalAdi ? 'bahuvrihi' : 'adimod',
        phrase: ph,
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 6: Vnitřní přípona -tva / -tā (āśraya + -tva → povaha opory) ---
  for (let i = 1; i < nodes.length; i++) {
    if (nodes[i].kind === 'suffix' && (nodes[i].rawKey === 'tva' || nodes[i].rawKey === 'ta')) {
      const prev = nodes[i - 1];
      const ph = {
        adjs: [],
        head: { nom: 'povaha', gen: 'povahy', ins: 'povahou', g: 'f' },
        postTail: renderPhrase(prev.phrase, 'gen'),
      };
      const cz = renderPhrase(ph, 'nom');
      pushStep(`(${prev.skt} + -${nodes[i].rawKey})`, 'Abstraktum (-tva/-tā)', cz);
      nodes.splice(i - 1, 2, {
        skt: `[${prev.skt}-${nodes[i].rawKey}]`,
        rawKey: 'tva',
        kind: 'noun',
        phrase: ph,
        isAtom: false,
      });
      i--;
    }
  }

  // --- KROK 7: Odloupni a uschovej vnější obal (-mat/-vat, -pūrvaka, -lakṣaṇa, -sahita, -artha, -arthin, -mātra, upapada, nir-/sa-, avyayībhāva) ---
  const outerSuffixes = [];
  while (nodes.length >= 2) {
    const last = nodes[nodes.length - 1];
    if (
      (last.kind === 'suffix' && (last.rawKey === 'mat' || last.rawKey === 'vat')) ||
      ['purvaka', 'laksana', 'sahita', 'arthin', 'matra', 'apeksa'].includes(last.rawKey) ||
      (last.rawKey === 'artha' && outerSuffixes.length === 0) ||
      last.kind === 'upapada'
    ) {
      outerSuffixes.unshift(nodes.pop());
    } else {
      break;
    }
  }

  let outerPrefix = null;
  if (
    nodes.length >= 2 &&
    (['nir', 'nih', 'nis', 'sa', 'yatha', 'yavat', 'yavaj', 'isan', 'isat'].includes(nodes[0].rawKey) ||
      nodes[0].kind === 'neg')
  ) {
    outerPrefix = nodes.shift();
  }

  // --- KROK 8: Slož zbývající jádro jako řetězec Ṣaṣṭhī-tatpuruṣy zleva doprava ---
  // (A + B → B [gen(A)]; pak + C → C [gen(B [gen(A)])]!)
  while (nodes.length >= 2) {
    const a = nodes[0];
    const b = nodes[1];

    // Speciální případ: vnitřní `počínaje X` (adimod) se připojí ZA hlavní jméno B!
    if (a.kind === 'adimod') {
      const bTail = b.phrase.postTail ? `${b.phrase.postTail} ${renderPhrase(a.phrase, 'nom')}` : renderPhrase(a.phrase, 'nom');
      const combined = { ...b.phrase, postTail: bTail };
      const cz = renderPhrase(combined, 'nom');
      pushStep(`(${a.skt} + ${b.skt})`, 'Karmadhāraya (-ādi)', cz);
      nodes.splice(0, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: b.rawKey,
        kind: b.kind,
        phrase: combined,
        isAtom: false,
      });
      continue;
    }

    // Speciální případ: Bahuvrīhi zakončené na mysl / oko / moudrost (sammūḍha + cetas, sthita + prajñā, pūrṇa + ākula + īkṣaṇa)
    if (
      nodes.length === 2 &&
      ['cetas', 'manas', 'prajna', 'iksana', 'caksus'].includes(b.rawKey) &&
      (a.kind === 'part' || a.kind === 'adj' || a.phrase.isAdjOnly)
    ) {
      const bNom = renderPhrase(b.phrase, 'nom');
      const aAdj = a.phrase.adjs?.[0]
        ? declineCzAdj(a.phrase.adjs[0], b.phrase.head?.g || 'f', 'ins')
        : renderPhrase(a.phrase, 'ins');
      const bIns = renderPhrase(b.phrase, 'ins');
      const cz = `mající ${bNom} (${aAdj} ${bIns})`;
      const niceCz =
        b.rawKey === 'prajna'
          ? `ten, jehož moudrost je pevná`
          : `s ${aAdj} ${bIns}`;
      const ph = { fixed: { nom: niceCz, gen: niceCz, ins: niceCz } };
      pushStep(`(${a.skt} + ${b.skt})`, 'Bahuvrīhi', niceCz);
      nodes.splice(0, 2, {
        skt: `[${a.skt}-${b.skt}]`,
        rawKey: b.rawKey,
        kind: 'bahuvrihi',
        phrase: ph,
        isAtom: false,
      });
      continue;
    }

    // Speciální případ: `niṣṭhā` („zakotvení v čem“)
    let combined;
    let relType = 'Ṣaṣṭhī-tatpuruṣa';
    if (b.rawKey === 'nistha') {
      combined = {
        adjs: [],
        head: { nom: 'zakotvení', gen: 'zakotvení', ins: 'zakotvením', g: 'n' },
        postTail: `v ${renderPhrase(a.phrase, 'gen')}`,
      };
      relType = 'Saptamī-tatpuruṣa';
    } else if (a.phrase.isAdjOnly && !b.phrase.isAdjOnly) {
      combined = {
        ...b.phrase,
        adjs: [...(a.phrase.adjs || []), ...(b.phrase.adjs || [])],
      };
      relType = 'Karmadhāraya';
    } else if (b.phrase.isAdjOnly) {
      // Např. `aśru + pūrṇa` („plný slz“), `dharma + sammūḍha` („zmatený ohledně dharmy“)
      const aGen = renderPhrase(a.phrase, 'gen');
      const bAdj = b.phrase.adjs?.[0] ? declineCzAdj(b.phrase.adjs[0], 'm', 'nom') : renderPhrase(b.phrase, 'nom');
      const czTxt = b.rawKey === 'sammudha' ? `zmatený ohledně ${aGen}` : `${bAdj} ${aGen}`;
      combined = { fixed: { nom: czTxt, gen: czTxt, ins: czTxt } };
      relType = 'Tatpuruṣa';
    } else {
      // Standardní Ṣaṣṭhī-tatpuruṣa: B (gen(A)) -> např. [neprojevená májá] + síla => síla neprojevené máyi!
      const aGen = renderPhrase(a.phrase, 'gen');
      const prevTail = b.phrase.postTail ? `${aGen} ${b.phrase.postTail}` : aGen;
      combined = {
        ...b.phrase,
        postTail: prevTail,
      };
    }

    const cz = renderPhrase(combined, 'nom');
    pushStep(`(${a.skt} + ${b.skt})`, relType, cz);
    nodes.splice(0, 2, {
      skt: `[${a.skt}-${b.skt}]`,
      rawKey: b.rawKey,
      kind: 'noun',
      phrase: combined,
      isAtom: false,
    });
  }

  let cur = nodes[0];

  // --- KROK 9: Aplikuj vnější předponu (nir-, sa-, yāvaj-, yathā-, īṣan-, a-/an-) ---
  if (outerPrefix && cur) {
    let cz = '';
    let pType = 'Bahuvrīhi';
    if (['nir', 'nih', 'nis'].includes(outerPrefix.rawKey)) {
      cz = `prostý ${renderPhrase(cur.phrase, 'gen')}`;
      pType = 'Prādi-bahuvrīhi (nir-)';
    } else if (outerPrefix.rawKey === 'sa') {
      cz = `spojený s ${renderPhrase(cur.phrase, 'ins')}`;
      pType = 'Sahabahuvrīhi (sa-)';
    } else if (outerPrefix.rawKey === 'yavaj' || outerPrefix.rawKey === 'yavat') {
      cz = `po celý život (${renderPhrase(cur.phrase, 'nom')})`;
      pType = 'Avyayībhāva';
    } else if (outerPrefix.rawKey === 'yatha') {
      cz = `podle ${renderPhrase(cur.phrase, 'gen')}`;
      pType = 'Avyayībhāva';
    } else if (outerPrefix.rawKey === 'isan' || outerPrefix.rawKey === 'isat') {
      cz = `nepatrně (${renderPhrase(cur.phrase, 'nom')})`;
      pType = 'Avyayībhāva';
    } else {
      cz = `ne-${renderPhrase(cur.phrase, 'nom')}`;
      pType = 'Nañ-tatpuruṣa';
    }
    pushStep(`(${outerPrefix.skt} + ${cur.skt})`, pType, cz);
    cur = {
      skt: `[${outerPrefix.skt}-${cur.skt}]`,
      rawKey: cur.rawKey,
      kind: 'bahuvrihi',
      phrase: { fixed: { nom: cz, gen: cz, ins: cz } },
    };
  }

  // --- KROK 10: Aplikuj vnější obal (-mat/-vat, -pūrvaka, -lakṣaṇa, -sahita, -artha, -arthin, -mātra, upapada) ---
  for (const suf of outerSuffixes) {
    let cz = '';
    let sType = 'Bahuvrīhi';
    if (suf.kind === 'suffix' && (suf.rawKey === 'mat' || suf.rawKey === 'vat')) {
      cz = `obdařený ${renderPhrase(cur.phrase, 'ins')}`;
      sType = 'Matup (-mat / -vat)';
    } else if (suf.rawKey === 'purvaka') {
      cz = `předcházený ${renderPhrase(cur.phrase, 'ins')}`;
      sType = 'Bahuvrīhi (-pūrvaka)';
    } else if (suf.rawKey === 'laksana') {
      cz = `vyznačující se ${renderPhrase(cur.phrase, 'ins')}`;
      sType = 'Bahuvrīhi (-lakṣaṇa)';
    } else if (suf.rawKey === 'sahita') {
      cz = `spojený s ${renderPhrase(cur.phrase, 'ins')}`;
      sType = 'Bahuvrīhi (-sahita)';
    } else if (suf.rawKey === 'apeksa') {
      cz = `předpokládající ${renderPhrase(cur.phrase, 'nom')}`;
      sType = 'Bahuvrīhi (-apekṣa)';
    } else if (suf.rawKey === 'artha') {
      cz = `za účelem ${renderPhrase(cur.phrase, 'gen')}`;
      sType = 'Caturthī-tatpuruṣa (-artha)';
    } else if (suf.rawKey === 'arthin') {
      cz = `usilující o ${renderPhrase(cur.phrase, 'nom')}`;
      sType = 'Tatpuruṣa (-arthin)';
    } else if (suf.rawKey === 'matra') {
      cz = `pouhé ${renderPhrase(cur.phrase, 'nom')}`;
      sType = 'Karmadhāraya (-mātra)';
    } else if (suf.kind === 'upapada') {
      const verbGloss = shortGloss(suf.lex.meaning);
      cz = `${verbGloss} ${renderPhrase(cur.phrase, 'gen')}`;
      sType = 'Upapada-tatpuruṣa';
    } else {
      cz = `${renderPhrase(cur.phrase, 'nom')} (${shortGloss(suf.lex.meaning)})`;
    }
    pushStep(`(${cur.skt} + ${suf.skt})`, sType, cz);
    cur = {
      skt: `[${cur.skt}-${suf.skt}]`,
      rawKey: suf.rawKey,
      kind: 'bahuvrihi',
      phrase: { fixed: { nom: cz, gen: cz, ins: cz } },
    };
  }

  // --- KROK 11: Zohledni koncový pád celku v češtině (3. pád instrumentál, 4. pád dativ, 5. pád ablativ, 7. pád lokativ, api) ---
  let finalCz = renderPhrase(cur.phrase, 'nom');
  const wc = wholeCase || '';
  if (!cur.phrase.fixed) {
    if (/^3\.\s*pád/.test(wc)) {
      finalCz = renderPhrase(cur.phrase, 'ins');
    } else if (/^5\.\s*pád/.test(wc)) {
      const genPh = renderPhrase(cur.phrase, 'gen');
      const prep = /^[szžš]/i.test(genPh) ? 'ze' : 'z';
      finalCz = `${prep} ${genPh}`;
    } else if (/^4\.\s*pád/.test(wc)) {
      finalCz = `pro ${renderPhrase(cur.phrase, 'nom')}`;
    } else if (/^7\.\s*pád/.test(wc)) {
      const genPh = renderPhrase(cur.phrase, 'gen');
      const prep = /^[vf]/i.test(genPh) ? 've' : 'v';
      finalCz = `${prep} ${genPh}`;
    }
  }

  const caseShort =
    wc && !wc.startsWith('základní') ? ` [${wc.split(' (')[0]}]` : '';
  const encNote = enclitic === 'api' ? ' (byť i / také)' : '';

  return {
    czech: `${finalCz}${caseShort}${encNote}`,
    steps,
  };
}
