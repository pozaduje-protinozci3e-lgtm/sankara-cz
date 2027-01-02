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
  jiva: { nom: 'individuální duše', gen: 'individuální duše', dat: 'individuální duši', acc: 'individuální duši', loc: 'individuální duši', ins: 'individuální duší', g: 'f', plNom: 'individuální duše', plGen: 'individuálních duší', plDat: 'individuálním duším', plIns: 'individuálními dušemi', plLoc: 'individuálních duších' },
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
  rupa: { nom: 'tvar, podoba', gen: 'tvaru, podoby', dat: 'tvaru, podobě', acc: 'tvar, podobu', loc: 'tvaru, podobě', ins: 'tvarem, podobou', g: 'm', plNom: 'tvary, podoby', plGen: 'tvarů, podob', plDat: 'tvarům, podobám', plIns: 'tvary, podobami', plLoc: 'tvarech, podobách' },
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
  buddhi: { nom: 'intelekt (porozumění)', gen: 'intelektu', dat: 'intelektu', acc: 'intelekt', loc: 'intelektu', ins: 'intelektem', g: 'm', plNom: 'intelekty', plGen: 'intelektů', plDat: 'intelektům', plIns: 'intelekty', plLoc: 'intelektech' },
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
  guna: { nom: 'vlastnost (guṇa)', gen: 'vlastnosti', dat: 'vlastnosti', acc: 'vlastnost', loc: 'vlastnosti', ins: 'vlastností', g: 'f', plNom: 'vlastnosti', plGen: 'vlastností', plDat: 'vlastnostem', plIns: 'vlastnostmi', plLoc: 'vlastnostech' },
  himsa: { nom: 'násilí', gen: 'násilí', ins: 'násilím', g: 'n' },
  agnihotra: { nom: 'oběť agnihótra', gen: 'oběti agnihótry', ins: 'obětí agnihótrou', g: 'f' },
  yoga: { nom: 'jóga', gen: 'jógy', ins: 'jógou', g: 'f' },
  sankhya: { nom: 'sánkhja', gen: 'sánkhji', ins: 'sánkhjou', g: 'f' },
  samkhya: { nom: 'sánkhja', gen: 'sánkhji', ins: 'sánkhjou', g: 'f' },
  veda: { nom: 'Véda', gen: 'Védu', ins: 'Védem', g: 'm' },
  sruti: { nom: 'zjevení (śruti)', gen: 'zjevení', ins: 'zjevením', g: 'n' },
  smrti: { nom: 'tradice (smṛti)', gen: 'tradice', ins: 'tradicí', g: 'f' },
  sastra: { nom: 'písmo', gen: 'písma', dat: 'písmu', acc: 'písmo', loc: 'písmu', ins: 'písmem', g: 'n', plNom: 'písma', plGen: 'písem', plDat: 'písmům', plIns: 'písmy', plLoc: 'písmech' },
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
  karana: { nom: 'příčina', gen: 'příčiny', dat: 'příčině', acc: 'příčinu', loc: 'příčině', ins: 'příčinou', g: 'f', plNom: 'příčiny', plGen: 'příčin', plDat: 'příčinám', plIns: 'příčinami', plLoc: 'příčinách' },
  upadana: { nom: 'hmotná (látková) příčina', gen: 'hmotné (látkové) příčiny', dat: 'hmotné (látkové) příčině', acc: 'hmotnou (látkovou) příčinu', loc: 'hmotné (látkové) příčině', ins: 'hmotnou (látkovou) příčinou', g: 'f', plNom: 'hmotné (látkové) příčiny', plGen: 'hmotných (látkových) příčin', plDat: 'hmotným (látkovým) příčinám', plIns: 'hmotnými (látkovými) příčinami', plLoc: 'hmotných (látkových) příčinách' },
  karya: { nom: 'účinek', gen: 'účinku', dat: 'účinku', acc: 'účinek', loc: 'účinku', ins: 'účinkem', g: 'm', plNom: 'účinky', plGen: 'účinků', plDat: 'účinkům', plIns: 'účinky', plLoc: 'účincích' },
  vrksa: { nom: 'strom', gen: 'stromu', dat: 'stromu', acc: 'strom', loc: 'stromě', ins: 'stromem', g: 'm', plNom: 'stromy', plGen: 'stromů', plDat: 'stromům', plIns: 'stromy', plLoc: 'stromech' },
  sakha: { nom: 'větev', gen: 'větve', dat: 'větvi', acc: 'větev', loc: 'větvi', ins: 'větví', g: 'f', plNom: 'větve', plGen: 'větví', plDat: 'větvím', plIns: 'větvemi', plLoc: 'větvích' },
  mula: { nom: 'kořen', gen: 'kořene', dat: 'kořeni', acc: 'kořen', loc: 'kořeni', ins: 'kořenem', g: 'm', plNom: 'kořeny', plGen: 'kořenů', plDat: 'kořenům', plIns: 'kořeny', plLoc: 'kořenech' },
  kalpana: { nom: 'představa', gen: 'představy', ins: 'představou', g: 'f' },
  raksana: { nom: 'ochrana', gen: 'ochrany', ins: 'ochranou', g: 'f' },
  asi: { nom: 'meč', gen: 'meče', ins: 'mečem', g: 'm' },
  asanga: { nom: 'odpoutanost', gen: 'odpoutanosti', ins: 'odpoutaností', g: 'f' },
  pravala: { nom: 'výhonek', gen: 'výhonku', ins: 'výhonkem', g: 'm' },
  vasana: { nom: 'sklon', gen: 'sklonu', ins: 'sklonem', g: 'm', plNom: 'sklony', plGen: 'sklonů', plIns: 'sklony' },
  santana: { nom: 'nepřetržitý proud', gen: 'nepřetržitého proudu', ins: 'nepřetržitým proudem', g: 'm' },
  samtana: { nom: 'nepřetržitý proud', gen: 'nepřetržitého proudu', ins: 'nepřetržitým proudem', g: 'm' },
  kala: { nom: 'čas', gen: 'času', loc: 'čase', ins: 'časem', g: 'm' },
  desa: { nom: 'místo', gen: 'místa', loc: 'místě', ins: 'místem', g: 'n' },
  loka: { nom: 'svět', gen: 'světa', dat: 'světu', loc: 'světě', ins: 'světem', g: 'm', plNom: 'světy', plGen: 'světů', plIns: 'světy', plLoc: 'světech' },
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

  // Další klíčová jména advaita-védánty pro přímý pádový překlad (Subanta)
  asat: { nom: 'neskutečné, nebytí', gen: 'neskutečného, nebytí', dat: 'neskutečnému, nebytí', loc: 'neskutečném, nebytí', ins: 'neskutečným, nebytím', g: 'n' },
  asad: { nom: 'neskutečné, nebytí', gen: 'neskutečného, nebytí', dat: 'neskutečnému, nebytí', loc: 'neskutečném, nebytí', ins: 'neskutečným, nebytím', g: 'n' },
  jyotis: { nom: 'světlo, jas', gen: 'světla', dat: 'světlu', acc: 'světlo', loc: 'světle', ins: 'světlem', g: 'n', plNom: 'světla', plGen: 'světel', plIns: 'světly' },
  amrtam: { nom: 'nesmrtelnost', gen: 'nesmrtelnosti', dat: 'nesmrtelnosti', acc: 'nesmrtelnost', loc: 'nesmrtelnosti', ins: 'nesmrtelností', g: 'f' },
  amrta: { nom: 'nesmrtelnost', gen: 'nesmrtelnosti', dat: 'nesmrtelnosti', acc: 'nesmrtelnost', loc: 'nesmrtelnosti', ins: 'nesmrtelností', g: 'f' },
  jagat: { nom: 'svět, vesmír', gen: 'světa', dat: 'světu', acc: 'svět', loc: 'světě', ins: 'světem', g: 'm', plNom: 'světy', plGen: 'světů', plIns: 'světy', plLoc: 'světech' },
  jagad: { nom: 'svět, vesmír', gen: 'světa', dat: 'světu', acc: 'svět', loc: 'světě', ins: 'světem', g: 'm' },
  prakasa: { nom: 'světlo, jas', gen: 'světla', dat: 'světlu', loc: 'světle', ins: 'světlem', g: 'n' },
  santi: { nom: 'mír, vnitřní klid', gen: 'míru', dat: 'míru', loc: 'míru', ins: 'mírem', g: 'm' },
  bhakti: { nom: 'oddanost', gen: 'oddanosti', dat: 'oddanosti', loc: 'oddanosti', ins: 'oddaností', g: 'f' },
  upadhi: { nom: 'podmiňující přívažek', gen: 'podmiňujícího přívažku', dat: 'podmiňujícímu přívažku', acc: 'podmiňující přívažek', loc: 'podmiňujícím přívažku', ins: 'podmiňujícím přívažkem', g: 'm', plNom: 'podmiňující přívažky', plGen: 'podmiňujících přívažků', plDat: 'podmiňujícím přívažkům', plIns: 'podmiňujícími přívažky', plLoc: 'podmiňujících přívažcích' },
  adhyasa: { nom: 'projekce (adhyāsa)', gen: 'projekce', loc: 'projekci', ins: 'projekcí', g: 'f' },
  vrtti: { nom: 'myšlenkový pohyb', gen: 'myšlenkového pohybu', loc: 'myšlenkovém pohybu', ins: 'myšlenkovým pohybem', g: 'm' },
  hrd: { nom: 'srdce', gen: 'srdce', dat: 'srdci', loc: 'srdci', ins: 'srdcem', g: 'n' },
  vac: { nom: 'řeč, slovo', gen: 'řeči', dat: 'řeči', loc: 'řeči', ins: 'řečí', g: 'f' },
  upanisad: { nom: 'upanišada', gen: 'upanišady', dat: 'upanišadě', acc: 'upanišadu', loc: 'upanišadě', ins: 'upanišadou', g: 'f', plNom: 'upanišady', plGen: 'upanišad', plLoc: 'upanišadách' },
  sampad: { nom: 'poklad, bohatství', gen: 'pokladu', loc: 'pokladu', ins: 'pokladem', g: 'm' },
  dis: { nom: 'směr, světová strana', gen: 'směru', loc: 'směru', ins: 'směrem', g: 'm', plNom: 'směry', plGen: 'směrů', plLoc: 'směrech' },
  ayus: { nom: 'život', gen: 'života', dat: 'životu', loc: 'životě', ins: 'životem', g: 'm' },
  guru: { nom: 'učitel (guru)', gen: 'učitele', dat: 'učiteli', acc: 'učitele', loc: 'učiteli', ins: 'učitelem', g: 'm' },
  sisya: { nom: 'žák', gen: 'žáka', dat: 'žáku', acc: 'žáka', loc: 'žákovi', ins: 'žákem', g: 'm' },
  muni: { nom: 'mudrc', gen: 'mudrce', dat: 'mudrci', acc: 'mudrce', loc: 'mudrci', ins: 'mudrcem', g: 'm', plNom: 'mudrci', plGen: 'mudrců', plIns: 'mudrci' },
  rsi: { nom: 'zřec', gen: 'zřece', dat: 'zřeci', acc: 'zřece', loc: 'zřeci', ins: 'zřecem', g: 'm', plNom: 'zřeci', plGen: 'zřeců' },
  akasa: { nom: 'prostor (éter)', gen: 'prostoru', dat: 'prostoru', loc: 'prostoru', ins: 'prostorem', g: 'm' },
  agni: { nom: 'oheň', gen: 'ohně', dat: 'ohni', acc: 'oheň', loc: 'ohni', ins: 'ohněm', g: 'm' },
  vayu: { nom: 'vítr, vzduch', gen: 'větru', dat: 'větru', loc: 'větru', ins: 'větrem', g: 'm' },
  jala: { nom: 'voda', gen: 'vody', dat: 'vodě', acc: 'vodu', loc: 'vodě', ins: 'vodou', g: 'f' },
  prthivi: { nom: 'země', gen: 'země', dat: 'zemi', acc: 'zemi', loc: 'zemi', ins: 'zemí', g: 'f' },
  surya: { nom: 'slunce', gen: 'slunce', dat: 'slunci', loc: 'slunci', ins: 'sluncem', g: 'n' },
  candra: { nom: 'měsíc', gen: 'měsíce', dat: 'měsíci', loc: 'měsíci', ins: 'měsícem', g: 'm' },
  svapna: { nom: 'sen', gen: 'snu', dat: 'snu', loc: 'snu', ins: 'snem', g: 'm' },
  susupti: { nom: 'hluboký spánek', gen: 'hlubokého spánku', loc: 'hlubokém spánku', ins: 'hlubokým spánkem', g: 'm' },
  turiya: { nom: 'Čtvrtý (čisté Vědomí)', gen: 'Čtvrtého', loc: 'Čtvrtém', ins: 'Čtvrtým', g: 'm' },
  vakya: { nom: 'věta, výrok', gen: 'věty', dat: 'větě', acc: 'větu', loc: 'větě', ins: 'větou', g: 'f' },
  pramana: { nom: 'zdroj poznání', gen: 'zdroje poznání', dat: 'zdroji poznání', acc: 'zdroj poznání', loc: 'zdroji poznání', ins: 'zdrojem poznání', g: 'm', plNom: 'zdroje poznání', plGen: 'zdrojů poznání', plDat: 'zdrojům poznání', plIns: 'zdroji poznání', plLoc: 'zdrojích poznání' },
  sutra: { nom: 'sútra', gen: 'sútry', dat: 'sútře', acc: 'sútru', loc: 'sútře', ins: 'sútrou', g: 'f' },
  samadhi: { nom: 'hluboké pohroužení (samádhi)', gen: 'pohroužení', loc: 'pohroužení', ins: 'pohroužením', g: 'n' },
  dhyana: { nom: 'meditace', gen: 'meditace', dat: 'meditaci', acc: 'meditaci', loc: 'meditaci', ins: 'meditací', g: 'f' },
  sraddha: { nom: 'důvěra, víra', gen: 'důvěry', dat: 'důvěře', acc: 'důvěru', loc: 'důvěře', ins: 'důvěrou', g: 'f' },
  bhaya: { nom: 'strach', gen: 'strachu', dat: 'strachu', loc: 'strachu', ins: 'strachem', g: 'm' },
  parna: { nom: 'list', gen: 'listu', loc: 'listu', ins: 'listem', g: 'm', plNom: 'listy', plGen: 'listů', plIns: 'listy', plLoc: 'listech' },
  chandas: { nom: 'védský hymnus', gen: 'védského hymnu', loc: 'védském hymnu', ins: 'védským hymnem', g: 'm', plNom: 'védské hymny', plGen: 'védských hymnů', plIns: 'védskými hymny' },
  nara: { nom: 'člověk', gen: 'člověka', dat: 'člověku', acc: 'člověka', loc: 'člověku', ins: 'člověkem', g: 'm', plNom: 'lidé', plGen: 'lidí', plIns: 'lidmi' },
  putra: { nom: 'syn', gen: 'syna', dat: 'synu', acc: 'syna', loc: 'synovi', ins: 'synem', g: 'm' },
  mitra: { nom: 'přítel', gen: 'přítele', dat: 'příteli', acc: 'přítele', loc: 'příteli', ins: 'přítelem', g: 'm' },
  grha: { nom: 'dům', gen: 'domu', dat: 'domu', loc: 'domě', ins: 'domem', g: 'm' },
  ksetra: { nom: 'pole', gen: 'pole', dat: 'poli', loc: 'poli', ins: 'polem', g: 'n' },
  kaumara: { nom: 'dětství', gen: 'dětství', loc: 'dětství', ins: 'dětstvím', g: 'n' },
  yauvana: { nom: 'mládí', gen: 'mládí', loc: 'mládí', ins: 'mládím', g: 'n' },
  jara: { nom: 'stáří', gen: 'stáří', loc: 'stáří', ins: 'stářím', g: 'n' },
  dhira: { nom: 'mudrc', gen: 'mudrce', dat: 'mudrci', acc: 'mudrce', loc: 'mudrci', ins: 'mudrcem', g: 'm', plNom: 'mudrci', plGen: 'mudrců' },
  pandita: { nom: 'mudrc, učenec', gen: 'mudrce', dat: 'mudrci', acc: 'mudrce', loc: 'mudrci', ins: 'mudrcem', g: 'm', plNom: 'mudrci', plGen: 'mudrců' },
  yogin: { nom: 'jogín', gen: 'jogína', dat: 'jogínovi', acc: 'jogína', loc: 'jogínovi', ins: 'jogínem', g: 'm', plNom: 'jogíni', plGen: 'jogínů' },
  saksin: { nom: 'svědek', gen: 'svědka', dat: 'svědkovi', acc: 'svědka', loc: 'svědkovi', ins: 'svědkem', g: 'm' },
  dehin: { nom: 'vtělený (nositel těla)', gen: 'vtěleného', dat: 'vtělenému', acc: 'vtěleného', loc: 'vtěleném', ins: 'vtěleným', g: 'm' },
  jnanin: { nom: 'mudrc (znalec Brahman)', gen: 'mudrce', dat: 'mudrci', acc: 'mudrce', loc: 'mudrci', ins: 'mudrcem', g: 'm' },
  kartr: { nom: 'konatel', gen: 'konatele', dat: 'konateli', acc: 'konatele', loc: 'konateli', ins: 'konatelem', g: 'm' },
  bhoktr: { nom: 'zakusitel', gen: 'zakusitele', dat: 'zakusiteli', acc: 'zakusitele', loc: 'zakusiteli', ins: 'zakusitelem', g: 'm' },
  drastr: { nom: 'vidoucí (pozorovatel)', gen: 'vidoucího', dat: 'vidoucímu', acc: 'vidoucího', loc: 'vidoucím', ins: 'vidoucím', g: 'm' },
  bhagavat: { nom: 'Vznešený (Pán)', gen: 'Vznešeného', dat: 'Vznešenému', acc: 'Vznešeného', loc: 'Vznešeném', ins: 'Vznešeným', g: 'm' },
  tejas: { nom: 'zář, jas', gen: 'záře', loc: 'záři', ins: 'září', g: 'f' },
  tapas: { nom: 'askeze, duchovní žár', gen: 'askeze', loc: 'askezi', ins: 'askezí', g: 'f' },
  bandha: { nom: 'pouto', gen: 'pouta', loc: 'poutu', ins: 'poutem', g: 'n', plNom: 'pouta', plGen: 'pout', plIns: 'pouty' },
  deha: { nom: 'tělo', gen: 'těla', dat: 'tělu', acc: 'tělo', loc: 'těle', ins: 'tělem', g: 'n', plNom: 'těla', plGen: 'těl', plIns: 'těly', plLoc: 'tělech' },
  sarira: { nom: 'tělo', gen: 'těla', dat: 'tělu', acc: 'tělo', loc: 'těle', ins: 'tělem', g: 'n', plNom: 'těla', plGen: 'těl', plIns: 'těly', plLoc: 'tělech' },
  nirvana: { nom: 'nirvána (vyhasnutí iluze, nejvyšší mír)', gen: 'nirvány', dat: 'nirváně', acc: 'nirvánu', loc: 'nirváně', ins: 'nirvánou', g: 'f' },
  abhaya: { nom: 'nebojácnost, bezbázňovost', gen: 'nebojácnosti', dat: 'nebojácnosti', acc: 'nebojácnost', loc: 'nebojácnosti', ins: 'nebojácností', g: 'f' },
  seva: { nom: 'služba, oddaná péče', gen: 'služby', dat: 'službě', acc: 'službu', loc: 'službě', ins: 'službou', g: 'f' },
  apeksa: { nom: 'ohled, závislost, předpoklad', gen: 'ohledu', dat: 'ohledu', acc: 'ohled', loc: 'ohledu', ins: 'ohledem', g: 'm' },
  anatman: { nom: 'ne-Já (pomíjivé, předmětné)', gen: 'ne-Já', dat: 'ne-Já', acc: 'ne-Já', loc: 'ne-Já', ins: 'ne-Já', g: 'n' },
  devata: { nom: 'božstvo', gen: 'božstva', dat: 'božstvu', acc: 'božstvo', loc: 'božstvu', ins: 'božstvem', g: 'n', plNom: 'božstva', plGen: 'božstev', plIns: 'božstvy', plLoc: 'božstvech' },
  dasaka: { nom: 'desítka (soubor deseti veršů)', gen: 'desítky', dat: 'desítce', acc: 'desítku', loc: 'desítce', ins: 'desítkou', g: 'f' },
  pramada: { nom: 'nedbalost, nepozornost', gen: 'nedbalosti', dat: 'nedbalosti', acc: 'nedbalost', loc: 'nedbalosti', ins: 'nedbalostí', g: 'f' },
  vega: { nom: 'nápor, prudký proud, síla', gen: 'náporu', dat: 'náporu', acc: 'nápor', loc: 'náporu', ins: 'náporem', g: 'm' },
  loman: { nom: 'vlas, chloupek na těle', gen: 'vlasu', loc: 'vlasu', ins: 'vlasem', g: 'm', plNom: 'vlasy, chloupky', plGen: 'vlasů', plIns: 'vlasy' },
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
  if (usePl) {
    const fullH = h.plNom ? h : computeFullDecl(h, h.nom);
    headStr = cas === 'gen' ? fullH.plGen : cas === 'ins' ? fullH.plIns : fullH.plNom;
  } else if (ph.numGenPl && cas === 'nom') {
    const fullH = h.plGen ? h : computeFullDecl(h, h.nom);
    headStr = fullH.plGen;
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
// Hromadné / druhové kmeny v sanskrtských složeninách Tatpuruṣa: v češtině stojí přirozeně v množném čísle
// (manuṣyaloka = lidský svět / svět lidí, nikoli „svět člověka“; devaloka = svět bohů; karmaphala = plod činů)
const COLLECTIVE_COMP_GEN = {
  manusya: 'lidí',
  nara: 'lidí',
  deva: 'bohů',
  devata: 'božstev',
  bhuta: 'bytostí',
  pitr: 'předků',
  indriya: 'smyslů',
  visaya: 'smyslových předmětů',
  guna: 'gun (vlastností)',
  karma: 'činů',
  karman: 'činů',
  vasana: 'sklonů',
  dosa: 'vad',
  muni: 'mudrců',
  rsi: 'zřeců',
  veda: 'Véd',
  sastra: 'písem',
};

const COLLECTIVE_COMP_INS = {
  guna: 'gunami (vlastnostmi)',
  karma: 'činy',
  karman: 'činy',
  visaya: 'smyslovými předměty',
  indriya: 'smysly',
  vasana: 'sklony',
  dosa: 'vadami',
};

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
        ph = { fixed: { nom: cz, gen: cz, ins: cz }, adiBase: prev.phrase };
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
      // Tṛtīyā-tatpuruṣa (jméno + příčestí minulé -ta/-na: guṇapravṛddha = vzrostlý/živený vlastnostmi, avidyākalpita = vytvořený nevědomostí)
      // vs. genitivní vazba u plný/prostý/zbavený (aśrupūrṇa = plný slz, guṇarahita = prostý vlastností)
      const GEN_ADJS = new Set(['purna', 'hina', 'rahita', 'sunya', 'varjita', 'mukta', 'vyatirikta', 'vihina', 'nirvak']);
      const bAdj = b.phrase.adjs?.[0] ? declineCzAdj(b.phrase.adjs[0], 'm', 'nom') : renderPhrase(b.phrase, 'nom');
      let czTxt = '';
      if (b.rawKey === 'sammudha') {
        czTxt = `zmatený ohledně ${renderPhrase(a.phrase, 'gen')}`;
        relType = 'Saptamī-tatpuruṣa';
      } else if (GEN_ADJS.has(b.rawKey)) {
        czTxt = `${bAdj} ${renderPhrase(a.phrase, 'gen')}`;
        relType = 'Ṣaṣṭhī-tatpuruṣa';
      } else if (b.kind === 'part' || /(?:ný|tý|lý)$/.test(bAdj)) {
        const compIns = a.isAtom && COLLECTIVE_COMP_INS[a.rawKey] ? COLLECTIVE_COMP_INS[a.rawKey] : renderPhrase(a.phrase, 'ins');
        czTxt = `${bAdj} ${compIns}`;
        relType = 'Tṛtīyā-tatpuruṣa';
      } else {
        const compGen = a.isAtom && COLLECTIVE_COMP_GEN[a.rawKey] ? COLLECTIVE_COMP_GEN[a.rawKey] : renderPhrase(a.phrase, 'gen');
        czTxt = `${bAdj} ${compGen}`;
        relType = 'Tatpuruṣa';
      }
      combined = { fixed: { nom: czTxt, gen: czTxt, ins: czTxt } };
    } else if (a.isAtom && a.rawKey === 'manusya' && b.rawKey === 'loka') {
      // Idiomatická čeština: manuṣya + loka → „lidský svět“ (svět lidí)
      combined = {
        ...b.phrase,
        adjs: [{ adj: 'lidský' }, ...(b.phrase.adjs || [])],
      };
      relType = 'Ṣaṣṭhī-tatpuruṣa';
    } else if (a.isAtom && a.rawKey === 'deva' && b.rawKey === 'loka') {
      combined = {
        ...b.phrase,
        postTail: b.phrase.postTail ? `bohů ${b.phrase.postTail}` : 'bohů',
      };
      relType = 'Ṣaṣṭhī-tatpuruṣa';
    } else if (b.rawKey === 'rupa' && nodes.length === 2) {
      // Bahuvrīhi zakončené na -rūpa (např. rāgadveṣādivāsanārūpāṇi = mající podobu sklonů počínaje touhou a odporem)
      const aGen = a.isAtom && COLLECTIVE_COMP_GEN[a.rawKey] ? COLLECTIVE_COMP_GEN[a.rawKey] : renderPhrase(a.phrase, 'gen');
      combined = {
        adjs: [],
        head: { nom: 'mající podobu (povahu)', gen: 'majícího podobu (povahu)', dat: 'majícímu podobu (povahu)', acc: 'mající podobu (povahu)', loc: 'majícím podobu (povahu)', ins: 'majícím podobu (povahu)', g: 'f', plNom: 'mající podobu (povahu)', plGen: 'majících podobu (povahu)', plDat: 'majícím podobu (povahu)', plIns: 'majícími podobu (povahu)', plLoc: 'majících podobu (povahu)' },
        postTail: aGen,
      };
      relType = 'Bahuvrīhi (-rūpa)';
    } else {
      // Standardní Ṣaṣṭhī-tatpuruṣa: B (gen(A)) — u druhových/hromadných kmenů (manuṣya, deva, bhūta, indriya, guṇa, karma, veda…)
      // používáme přirozený český 2. pád množného čísla („svět lidí“, „svět bohů“, „plod činů“, „předměty smyslů“)!
      const aGen = a.isAtom && COLLECTIVE_COMP_GEN[a.rawKey] ? COLLECTIVE_COMP_GEN[a.rawKey] : renderPhrase(a.phrase, 'gen');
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

  // --- KROK 11: Zohledni koncový pád i číslo celku v češtině (3. pád instr., 4. pád dat., 5. pád abl., 6. pád gen., 7. pád lok., mn. č., api) ---
  const wc = wholeCase || '';
  const wcMain = wc.split(' / ')[0];
  const isPlWhole = /mn\.\s*č\./i.test(wcMain) && !/j\.\/mn\.\s*č\./i.test(wcMain);
  const phrForCase = isPlWhole && !cur.phrase.fixed ? { ...cur.phrase, plural: true } : cur.phrase;
  let finalCz = renderPhrase(phrForCase, 'nom');
  if (cur.phrase.adiBase) {
    // Bahuvrīhi na -ādi (dehādayaḥ, śabdādayaḥ, dehādīnām, dehādibhiḥ, dehādiṣu) skloňuj v přesném pádě i čísle!
    const basePl = isPlWhole && !cur.phrase.adiBase.fixed && !cur.phrase.adiBase.dvandvaItems
      ? { ...cur.phrase.adiBase, plural: true }
      : cur.phrase.adiBase;
    const baseInsSg = renderPhrase(cur.phrase.adiBase, 'ins');
    if (/^3\.\s*pád/.test(wcMain)) {
      const insForm = renderPhrase(basePl, 'ins');
      finalCz = isPlWhole
        ? `${insForm} a dalšími`
        : `${insForm} a podobně (${czPrepS(insForm)} ${insForm} a dalšími)`;
    } else if (/^5\.\s*pád/.test(wcMain)) {
      const g = renderPhrase(basePl, 'gen');
      finalCz = `${czPrepZ(g)} ${g} a dalších`;
    } else if (/^6\.\s*pád/.test(wcMain)) {
      finalCz = `${renderPhrase(basePl, 'gen')} a dalších`;
    } else if (/^4\.\s*pád/.test(wcMain)) {
      finalCz = `pro ${renderPhrase(basePl, 'nom')} a další`;
    } else if (/^4\.\/5\.\s*pád/.test(wcMain)) {
      const g = renderPhrase(basePl, 'gen');
      finalCz = `${czPrepZ(g)} ${g} a dalších`;
    } else if (/^7\.\s*pád/.test(wcMain)) {
      const l = renderPhraseLoc(basePl);
      finalCz = `${czPrepV(l)} ${l} a dalších`;
    } else if (isPlWhole) {
      const nPl = renderPhrase(basePl, 'nom');
      finalCz = `počínaje ${baseInsSg} (${nPl} a další)`;
    } else {
      finalCz = `počínaje ${baseInsSg} (${renderPhrase(cur.phrase.adiBase, 'nom')} a další)`;
    }
  } else if (!phrForCase.fixed) {
    if (/^3\.\s*pád/.test(wcMain)) {
      finalCz = renderPhrase(phrForCase, 'ins');
    } else if (/^5\.\s*pád/.test(wcMain)) {
      const genPh = renderPhrase(phrForCase, 'gen');
      finalCz = `${czPrepZ(genPh)} ${genPh}`;
    } else if (/^6\.\s*pád/.test(wcMain)) {
      finalCz = renderPhrase(phrForCase, 'gen');
    } else if (/^4\.\s*pád/.test(wcMain)) {
      finalCz = `pro ${renderPhrase(phrForCase, 'nom')}`;
    } else if (/^4\.\/5\.\s*pád/.test(wcMain)) {
      const genPh = renderPhrase(phrForCase, 'gen');
      finalCz = `${czPrepZ(genPh)} ${genPh}`;
    } else if (/^7\.\s*pád/.test(wcMain)) {
      const locPh = renderPhraseLoc(phrForCase);
      finalCz = `${czPrepV(locPh)} ${locPh}`;
    }
  }

  // Pokud je v `cur.phrase.fixed` vedoucí příčestí (např. „vzrostlý gunami“) a celek je v množném čísle, dej příčestí do množného čísla („vzrostlé gunami“)!
  if (cur.phrase.fixed && isPlWhole && !cur.phrase.adiBase) {
    const fTok = finalCz.split(' ');
    if (fTok.length >= 2 && /[ý]$/.test(fTok[0]) && !/^(obdařený|předcházený|spojený|prostý)$/.test(fTok[0])) {
      fTok[0] = fTok[0].slice(0, -1) + 'é';
      finalCz = fTok.join(' ');
    }
  }
  const encNote = enclitic === 'api' ? ' (byť i / také)' : '';

  return {
    czech: `${lowercaseCzGloss(finalCz)}${encNote}`,
    steps,
  };
}

// ----------------------------------------------------------------------------
// 4. Úplný český skloňovací motor (všech 7 českých pádů × j. č. i mn. č.,
//    podstatná jména, přídavná jména, zájmena i víceslovné fráze typu
//    „hmotná (látková) příčina“ či „platný zdroj poznání“)
//    + přesný převod sanskrtských pádů (1.–8. vibhakti) na české pády (1.–7. p.)!
// ----------------------------------------------------------------------------

// Vlastní jména a posvátné pojmy, u nichž se v češtině zachovává velké počáteční písmeno
const PROPER_CZ_STARTS = new Set([
  'Brahman', 'Brahmanu', 'Brahmanem', 'Átman', 'Átmana', 'Átmanem', 'Átmanu', 'Átmanovi',
  'Já', 'Pán', 'Pána', 'Pánu', 'Pánovi', 'Pánem', 'Íšvara', 'Íšvary', 'Íšvarovi', 'Íšvarou',
  'Krišna', 'Krišny', 'Krišnovi', 'Krišnou', 'Ardžuna', 'Ardžuny', 'Ardžunovi', 'Ardžunou',
  'Šiva', 'Šivy', 'Šivovi', 'Šivou', 'Višnu', 'Višnua', 'Višnuův', 'Ráma', 'Rámy', 'Brahmá',
  'Indra', 'Agni', 'Varuna', 'Jama', 'Súrja', 'Ganga', 'Gájatrí', 'Káší',
  'Šankara', 'Šankary', 'Šankarův', 'Šankarova', 'Šankarovo', 'Šankarovy',
  'Véda', 'Védu', 'Védem', 'Védy', 'Véd', 'Védách', 'Védami', 'Védám',
  'Upanišad', 'Upanišady', 'Bhagavadgítá', 'Bhagavadgíty', 'Gítá', 'Brahmasútra',
  'Pártha', 'Bharata', 'Kaunteja', 'Kuru', 'Pándu', 'Džaimini', 'Virāṭ', 'Hari', 'Óm',
  'Jsoucno', 'Jsoucna', 'Jsoucnu', 'Jsoucnem', 'Vědomí', 'Vědomím', 'Čtvrtý', 'Čtvrtého', 'Čtvrtým',
  'Vznešený', 'Vznešeného', 'Vznešenému', 'Vznešeným', 'Bůh', 'Boha', 'Bohu', 'Bohem',
  'Nejvyšší', 'Nejvyššího', 'Nejvyššímu', 'Nejvyšším', 'Absolutno', 'Absolutna', 'Absolutnem',
  'Hiraṇyagarbha', 'Švétakétu', 'Načiketa', 'Gautama', 'Šambhu', 'Dhanañjaja',
  'Džanaka', 'Jádžňavalkja', 'Uddálaka', 'Sanatkumára', 'Nárada', 'Dakṣiṇāmūrti',
  'Māṇḍūkya', 'Chāndogya', 'Bṛhadāraṇyaka', 'Taittirīya', 'Kaṭha', 'Kena', 'Īśa', 'Muṇḍaka', 'Praśna', 'Aitareya', 'Śvetāśvatara',
]);

export function lowercaseCzGloss(str) {
  const s = String(str || '').trim();
  if (!s) return '';
  const firstWord = s.split(/[\s,;:()/„“"–—]+/)[0];
  if (PROPER_CZ_STARTS.has(firstWord)) return s;
  if (/^[A-ZÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ]/.test(s)) {
    return s[0].toLowerCase() + s.slice(1);
  }
  return s;
}

// Převod sanskrtského označení pádu v samāse na český pádový popisek v závorce
export function sktCaseBracketToCz(wc) {
  const s = String(wc || '').trim();
  if (!s || /^základní/i.test(s)) return '';
  const mainPart = s.split(' / ')[0];
  const isSgPl = /j\.\/mn\.\s*č\./i.test(mainPart);
  const isPl = /mn\.\s*č\./i.test(mainPart) && !isSgPl;
  const isDu = /duál/i.test(mainPart) && !/j\.\s*č\./i.test(mainPart);
  const numStr = isSgPl ? ' j./mn. č.' : isPl ? ' mn. č.' : isDu ? ' duál' : ' j. č.';
  const m = mainPart.match(/^([1-8])(?:\.\/([1-8]))?\.\s*pád/);
  if (!m) return '';
  const sktToCz = { 1: '1.', 2: '4.', 3: '7.', 4: '3.', 5: '2. (ablativ)', 6: '2.', 7: '6.', 8: '5. (oslovení)' };
  const c1 = sktToCz[Number(m[1])];
  const c2 = m[2] ? sktToCz[Number(m[2])] : null;
  if (c2 && c1 !== c2) {
    return ` [česky ${c1.split(' ')[0]}/${c2} p.${numStr}]`;
  }
  if (c1.includes('(')) {
    const [nPart, notePart] = c1.split(' ');
    return ` [česky ${nPart} p.${numStr} · ${notePart.replace(/[()]/g, '')}]`;
  }
  return ` [česky ${c1} p.${numStr}]`;
}

function czPrepZ(word) {
  const w = String(word || '').trim().toLowerCase();
  return /^(s|z|š|ž|vš|mn)/.test(w) ? 'ze' : 'z';
}

function czPrepS(word) {
  const w = String(word || '').trim().toLowerCase();
  return /^(s|z|š|ž|vš|mn)/.test(w) ? 'se' : 's';
}

function czPrepV(word) {
  const w = String(word || '').trim().toLowerCase();
  if (/^(v|f)/.test(w)) return 've';
  if (/^(s|z|š|ž)[bcčdďfghjklmnňpqrřsštťvwxzž]/.test(w)) return 've';
  return 'v';
}

function czPrepK(word) {
  const w = String(word || '').trim().toLowerCase();
  if (/^(k|g)/.test(w)) return 'ke';
  if (/^(s|z|š|ž|v|f|c|č)[bcčdďfghjklmnňpqrřsštťvwxzž]/.test(w)) return 'ke';
  if (/^(mn|dn|tm|tv|dv|pt|tk|ct|čt|st|sk|sv|sp|sl|sr)/.test(w)) return 'ke';
  return 'k';
}

// Vyčisti slovníkový význam pro skloňování: zachovej vnořené české adjektivní synonymum v závorce
// typu „Hmotná (látková) příčina“, odstraň sanskrtské a technické poznámky v závorce
function cleanGlossForInflection(meaning) {
  let s = String(meaning || '').trim();
  if (!s) return '';
  // Odstraň závorky, které jsou na konci nebo obsahují sanskrtské/technické znaky či více než 1 slovo
  s = s.replace(/\(([^)]*)\)/g, (full, inner, offset, whole) => {
    const inn = inner.trim();
    const after = whole.slice(offset + full.length).trim();
    // Ponech jen jednoslovné české adjektivum stojící UPROSTŘED fráze před dalším slovem (např. „hmotná (látková) příčina“)
    if (
      offset > 0 &&
      after &&
      /^[a-záčďéěíňóřšťúůýž]+(ý|á|é|í)$/i.test(inn) &&
      !/[āīūṛṝḷṅñṭḍṇśṣṃṁḥ√+0-9]/.test(inn) &&
      /^[a-záčďéěíňóřšťúůýž]/i.test(after)
    ) {
      return `(${inn})`;
    }
    return '';
  });
  s = s
    .split(/[,;—–]/)[0]
    .replace(/\s+/g, ' ')
    .replace(/\.+$/, '')
    .trim();
  return lowercaseCzGloss(s);
}

// Nepravidelná a klíčová česká podstatná jména — úplné 7pádové tabulky [sg1..sg7, pl1..pl7, g, anim?]
const CZ_IRREG_NOUNS = {
  příčina:   { sg: ['příčina','příčiny','příčině','příčinu','příčino','příčině','příčinou'], pl: ['příčiny','příčin','příčinám','příčiny','příčiny','příčinách','příčinami'], g: 'f' },
  duše:      { sg: ['duše','duše','duši','duši','duše','duši','duší'], pl: ['duše','duší','duším','duše','duše','duších','dušemi'], g: 'f' },
  mysl:      { sg: ['mysl','mysli','mysli','mysl','mysli','mysli','myslí'], pl: ['mysli','myslí','myslím','mysli','mysli','myslích','myslemi'], g: 'f' },
  věc:       { sg: ['věc','věci','věci','věc','věci','věci','věcí'], pl: ['věci','věcí','věcem','věci','věci','věcech','věcmi'], g: 'f' },
  moc:       { sg: ['moc','moci','moci','moc','moci','moci','mocí'], pl: ['moci','mocí','mocem','moci','moci','mocech','mocmi'], g: 'f' },
  noc:       { sg: ['noc','noci','noci','noc','noci','noci','nocí'], pl: ['noci','nocí','nocím','noci','noci','nocích','nocemi'], g: 'f' },
  oběť:      { sg: ['oběť','oběti','oběti','oběť','oběti','oběti','obětí'], pl: ['oběti','obětí','obětem','oběti','oběti','obětech','oběťmi'], g: 'f' },
  smrt:      { sg: ['smrt','smrti','smrti','smrt','smrti','smrti','smrtí'], pl: ['smrti','smrtí','smrtím','smrti','smrti','smrtích','smrtmi'], g: 'f' },
  řeč:       { sg: ['řeč','řeči','řeči','řeč','řeči','řeči','řečí'], pl: ['řeči','řečí','řečem','řeči','řeči','řečech','řečmi'], g: 'f' },
  větev:     { sg: ['větev','větve','větvi','větev','větvi','větvi','větví'], pl: ['větve','větví','větvím','větve','větve','větvích','větvemi'], g: 'f' },
  země:      { sg: ['země','země','zemi','zemi','země','zemi','zemí'], pl: ['země','zemí','zemím','země','země','zemích','zeměmi'], g: 'f' },
  kůže:      { sg: ['kůže','kůže','kůži','kůži','kůže','kůži','kůží'], pl: ['kůže','kůží','kůžím','kůže','kůže','kůžích','kůžemi'], g: 'f' },
  vůle:      { sg: ['vůle','vůle','vůli','vůli','vůle','vůli','vůlí'], pl: ['vůle','vůlí','vůlím','vůle','vůle','vůlích','vůlemi'], g: 'f' },
  síla:      { sg: ['síla','síly','síle','sílu','sílo','síle','silou'], pl: ['síly','sil','silám','síly','síly','silách','silami'], g: 'f' },
  víra:      { sg: ['víra','víry','víře','víru','víro','víře','vírou'], pl: ['víry','věr','vírám','víry','víry','vírách','vírami'], g: 'f' },
  voda:      { sg: ['voda','vody','vodě','vodu','vodo','vodě','vodou'], pl: ['vody','vod','vodám','vody','vody','vodách','vodami'], g: 'f' },
  pochodeň:  { sg: ['pochodeň','pochodně','pochodni','pochodeň','pochodni','pochodni','pochodní'], pl: ['pochodně','pochodní','pochodním','pochodně','pochodně','pochodních','pochodněmi'], g: 'f' },
  tělo:      { sg: ['tělo','těla','tělu','tělo','tělo','těle','tělem'], pl: ['těla','těl','tělům','těla','těla','tělech','těly'], g: 'n' },
  písmo:     { sg: ['písmo','písma','písmu','písmo','písmo','písmu','písmem'], pl: ['písma','písem','písmům','písma','písma','písmech','písmy'], g: 'n' },
  slovo:     { sg: ['slovo','slova','slovu','slovo','slovo','slově','slovem'], pl: ['slova','slov','slovům','slova','slova','slovech','slovy'], g: 'n' },
  světlo:    { sg: ['světlo','světla','světlu','světlo','světlo','světle','světlem'], pl: ['světla','světel','světlům','světla','světla','světlech','světly'], g: 'n' },
  místo:     { sg: ['místo','místa','místu','místo','místo','místě','místem'], pl: ['místa','míst','místům','místa','místa','místech','místy'], g: 'n' },
  dobro:     { sg: ['dobro','dobra','dobru','dobro','dobro','dobru','dobrem'], pl: ['dobra','dober','dobrům','dobra','dobra','dobrech','dobry'], g: 'n' },
  jméno:     { sg: ['jméno','jména','jménu','jméno','jméno','jménu','jménem'], pl: ['jména','jmen','jménům','jména','jména','jménech','jmény'], g: 'n' },
  semeno:    { sg: ['semeno','semene','semeni','semeno','semeno','semeni','semenem'], pl: ['semena','semen','semenům','semena','semena','semenech','semeny'], g: 'n' },
  oko:       { sg: ['oko','oka','oku','oko','oko','oku','okem'], pl: ['oči','očí','očím','oči','oči','očích','očima'], g: 'n' },
  srdce:     { sg: ['srdce','srdce','srdci','srdce','srdce','srdci','srdcem'], pl: ['srdce','srdcí','srdcím','srdce','srdce','srdcích','srdci'], g: 'n' },
  slunce:    { sg: ['slunce','slunce','slunci','slunce','slunce','slunci','sluncem'], pl: ['slunce','sluncí','sluncím','slunce','slunce','sluncích','slunci'], g: 'n' },
  moře:      { sg: ['moře','moře','moři','moře','moře','moři','mořem'], pl: ['moře','moří','mořím','moře','moře','mořích','moři'], g: 'n' },
  pole:      { sg: ['pole','pole','poli','pole','pole','poli','polem'], pl: ['pole','polí','polím','pole','pole','polích','poli'], g: 'n' },
  nebe:      { sg: ['nebe','nebe','nebi','nebe','nebe','nebi','nebem'], pl: ['nebesa','nebes','nebesům','nebesa','nebesa','nebesech','nebesy'], g: 'n' },
  svět:      { sg: ['svět','světa','světu','svět','světe','světě','světem'], pl: ['světy','světů','světům','světy','světy','světech','světy'], g: 'm' },
  život:     { sg: ['život','života','životu','život','živote','životě','životem'], pl: ['životy','životů','životům','životy','životy','životech','životy'], g: 'm' },
  čas:       { sg: ['čas','času','času','čas','čase','čase','časem'], pl: ['časy','časů','časům','časy','časy','časech','časy'], g: 'm' },
  dům:       { sg: ['dům','domu','domu','dům','dome','domě','domem'], pl: ['domy','domů','domům','domy','domy','domech','domy'], g: 'm' },
  sen:       { sg: ['sen','snu','snu','sen','sne','snu','snem'], pl: ['sny','snů','snům','sny','sny','snech','sny'], g: 'm' },
  den:       { sg: ['den','dne','dni','den','dni','dni','dnem'], pl: ['dny','dnů','dnům','dny','dny','dnech','dny'], g: 'm' },
  oheň:      { sg: ['oheň','ohně','ohni','oheň','ohni','ohni','ohněm'], pl: ['ohně','ohňů','ohňům','ohně','ohně','ohních','ohni'], g: 'm' },
  vítr:      { sg: ['vítr','větru','větru','vítr','větře','větru','větrem'], pl: ['větry','větrů','větrům','větry','větry','větrech','větry'], g: 'm' },
  kořen:     { sg: ['kořen','kořene','kořeni','kořen','kořeni','kořeni','kořenem'], pl: ['kořeny','kořenů','kořenům','kořeny','kořeny','kořenech','kořeny'], g: 'm' },
  plamen:    { sg: ['plamen','plamene','plameni','plamen','plameni','plameni','plamenem'], pl: ['plameny','plamenů','plamenům','plameny','plameny','plamenech','plameny'], g: 'm' },
  kámen:     { sg: ['kámen','kamene','kameni','kámen','kameni','kameni','kamenem'], pl: ['kameny','kamenů','kamenům','kameny','kameny','kamenech','kameny'], g: 'm' },
  živel:     { sg: ['živel','živlu','živlu','živel','živle','živlu','živlem'], pl: ['živly','živlů','živlům','živly','živly','živlech','živly'], g: 'm' },
  pojem:     { sg: ['pojem','pojmu','pojmu','pojem','pojme','pojmu','pojmem'], pl: ['pojmy','pojmů','pojmům','pojmy','pojmy','pojmech','pojmy'], g: 'm' },
  smysl:     { sg: ['smysl','smyslu','smyslu','smysl','smysle','smyslu','smyslem'], pl: ['smysly','smyslů','smyslům','smysly','smysly','smyslech','smysly'], g: 'm' },
  zdroj:     { sg: ['zdroj','zdroje','zdroji','zdroj','zdroji','zdroji','zdrojem'], pl: ['zdroje','zdrojů','zdrojům','zdroje','zdroje','zdrojích','zdroji'], g: 'm' },
  cíl:       { sg: ['cíl','cíle','cíli','cíl','cíli','cíli','cílem'], pl: ['cíle','cílů','cílům','cíle','cíle','cílích','cíli'], g: 'm' },
  člověk:    { sg: ['člověk','člověka','člověku','člověka','člověče','člověku','člověkem'], pl: ['lidé','lidí','lidem','lidi','lidé','lidech','lidmi'], g: 'm', anim: true },
  mistr:     { sg: ['mistr','mistra','mistrovi','mistra','mistře','mistrovi','mistrem'], pl: ['mistři','mistrů','mistrům','mistry','mistři','mistrech','mistry'], g: 'm', anim: true },
  mudrc:     { sg: ['mudrc','mudrce','mudrci','mudrce','mudrci','mudrci','mudrcem'], pl: ['mudrci','mudrců','mudrcům','mudrce','mudrci','mudrcích','mudrci'], g: 'm', anim: true },
  zřec:      { sg: ['zřec','zřece','zřeci','zřece','zřeci','zřeci','zřecem'], pl: ['zřeci','zřeců','zřecům','zřece','zřeci','zřecích','zřeci'], g: 'm', anim: true },
  žák:       { sg: ['žák','žáka','žákovi','žáka','žáku','žákovi','žákem'], pl: ['žáci','žáků','žákům','žáky','žáci','žácích','žáky'], g: 'm', anim: true },
  přítel:    { sg: ['přítel','přítele','příteli','přítele','příteli','příteli','přítelem'], pl: ['přátelé','přátel','přátelům','přátele','přátelé','přátelích','přáteli'], g: 'm', anim: true },
  syn:       { sg: ['syn','syna','synovi','syna','synu','synovi','synem'], pl: ['synové','synů','synům','syny','synové','synech','syny'], g: 'm', anim: true },
  otec:      { sg: ['otec','otce','otci','otce','otče','otci','otcem'], pl: ['otcové','otců','otcům','otce','otcové','otcích','otci'], g: 'm', anim: true },
  svědek:    { sg: ['svědek','svědka','svědkovi','svědka','svědku','svědkovi','svědkem'], pl: ['svědci','svědků','svědkům','svědky','svědci','svědcích','svědky'], g: 'm', anim: true },
  duch:      { sg: ['duch','ducha','duchovi','ducha','duchu','duchovi','duchem'], pl: ['duchové','duchů','duchům','duchy','duchové','duších','duchy'], g: 'm', anim: true },
  bůh:       { sg: ['bůh','boha','bohu','boha','bože','bohu','bohem'], pl: ['bohové','bohů','bohům','bohy','bohové','bozích','bohy'], g: 'm', anim: true },
  Bůh:       { sg: ['Bůh','Boha','Bohu','Boha','Bože','Bohu','Bohem'], pl: ['Bohové','Bohů','Bohům','Bohy','Bohové','Bozích','Bohy'], g: 'm', anim: true },
  pán:       { sg: ['pán','pána','pánovi','pána','pane','pánovi','pánem'], pl: ['páni','pánů','pánům','pány','páni','pánech','pány'], g: 'm', anim: true },
  Pán:       { sg: ['Pán','Pána','Pánu','Pána','Pane','Pánu','Pánem'], pl: ['Páni','Pánů','Pánům','Pány','Páni','Pánech','Pány'], g: 'm', anim: true },
  Brahman:   { sg: ['Brahman','Brahman','Brahman','Brahman','Brahman','Brahman','Brahman'], pl: ['Brahman','Brahman','Brahman','Brahman','Brahman','Brahman','Brahman'], g: 'n' },
  Já:        { sg: ['Já','Já','Já','Já','Já','Já','Já'], pl: ['Já','Já','Já','Já','Já','Já','Já'], g: 'n' },
  Átman:     { sg: ['Átman','Átmana','Átmanu','Átmana','Átmane','Átmanu','Átmanem'], pl: ['Átman','Átman','Átman','Átman','Átman','Átman','Átman'], g: 'm' },
  ego:       { sg: ['ego','ega','egu','ego','ego','egu','egem'], pl: ['ega','eg','egům','ega','ega','egách','egy'], g: 'n' },
  Vědomí:    { sg: ['Vědomí','Vědomí','Vědomí','Vědomí','Vědomí','Vědomí','Vědomím'], pl: ['Vědomí','Vědomí','Vědomím','Vědomí','Vědomí','Vědomích','Vědomími'], g: 'n' },
  Jsoucno:   { sg: ['Jsoucno','Jsoucna','Jsoucnu','Jsoucno','Jsoucno','Jsoucnu','Jsoucnem'], pl: ['Jsoucna','Jsoucen','Jsoucnům','Jsoucna','Jsoucna','Jsoucnech','Jsoucny'], g: 'n' },
  májá:      { sg: ['májá','máyi','máyi','máju','májo','máyi','májou'], pl: ['máyi','máj','májám','máyi','máyi','májách','májami'], g: 'f' },
};

// Úplné 7pádové skloňování jednoho českého přídavného jména / zájmena (czCase: 1..7)
function declineCzAdj7(rawAdj, gender, czCase, plural = false, animate = false) {
  const w = String(rawAdj || '').trim();
  if (!w) return '';
  const low = w.toLowerCase();
  const isCap = w[0] !== low[0];
  const fixCase = (out) => (isCap && out ? out[0].toUpperCase() + out.slice(1) : out);

  // Nepravidelná zájmena / determinátory
  const IRREG_DET = {
    všechen:  { m: ['všechen','všeho','všemu','všechen','všechen','všem','vším'], f: ['všechna','vší','vší','všechnu','všechna','vší','vší'], n: ['všechno','všeho','všemu','všechno','všechno','všem','vším'], pl: ['všechny','všech','všem','všechny','všechny','všech','všemi'], plMa: 'všichni', plN: 'všechna' },
    všechna:  'všechen', všechno: 'všechen',
    ten:      { m: ['ten','toho','tomu','ten','ten','tom','tím'], f: ['ta','té','té','tu','ta','té','tou'], n: ['to','toho','tomu','to','to','tom','tím'], pl: ['ty','těch','těm','ty','ty','těch','těmi'], plMa: 'ti', plN: 'ta' },
    tento:    { m: ['tento','tohoto','tomuto','tento','tento','tomto','tímto'], f: ['tato','této','této','tuto','tato','této','touto'], n: ['toto','tohoto','tomuto','toto','toto','tomto','tímto'], pl: ['tyto','těchto','těmto','tyto','tyto','těchto','těmito'], plMa: 'tito', plN: 'tato' },
    jeden:    { m: ['jeden','jednoho','jednomu','jeden','jeden','jednom','jedním'], f: ['jedna','jedné','jedné','jednu','jedna','jedné','jednou'], n: ['jedno','jednoho','jednomu','jedno','jedno','jednom','jedním'], pl: ['jedny','jedněch','jedněm','jedny','jedny','jedněch','jedněmi'], plMa: 'jedni', plN: 'jedna' },
    jedna:    'jeden', jedno: 'jeden',
    můj:      { m: ['můj','mého','mému','můj','můj','mém','mým'], f: ['moje','mé','mé','moji','moje','mé','mou'], n: ['moje','mého','mému','moje','moje','mém','mým'], pl: ['moje','mých','mým','moje','moje','mých','mými'], plMa: 'moji', plN: 'moje' },
    svůj:     { m: ['svůj','svého','svému','svůj','svůj','svém','svým'], f: ['svá','své','své','svou','svá','své','svou'], n: ['své','svého','svému','své','své','svém','svým'], pl: ['své','svých','svým','své','své','svých','svými'], plMa: 'sví', plN: 'svá' },
    náš:      { m: ['náš','našeho','našemu','náš','náš','našem','naším'], f: ['naše','naší','naší','naši','naše','naší','naší'], n: ['naše','našeho','našemu','naše','naše','našem','naším'], pl: ['naše','našich','našim','naše','naše','našich','našimi'], plMa: 'naši', plN: 'naše' },
    sám:      { m: ['sám','samého','samému','sám','sám','samém','samým'], f: ['sama','samé','samé','samu','sama','samé','samou'], n: ['samo','samého','samému','samo','samo','samém','samým'], pl: ['samy','samých','samým','samy','samy','samých','samými'], plMa: 'sami', plN: 'sama' },
  };
  let det = IRREG_DET[low];
  if (typeof det === 'string') det = IRREG_DET[det];
  if (det) {
    const idx = czCase - 1;
    if (plural) {
      if ((czCase === 1 || czCase === 5) && gender === 'm' && animate) return fixCase(det.plMa);
      if ((czCase === 1 || czCase === 4 || czCase === 5) && gender === 'n') return fixCase(det.plN);
      return fixCase(det.pl[idx]);
    }
    if (czCase === 4 && gender === 'm' && animate) return fixCase(det.m[1]);
    return fixCase((gender === 'f' ? det.f : gender === 'n' ? det.n : det.m)[idx]);
  }

  // Měkké přídavné jméno (-í: duchovní, vlastní, vnitřní, individuální, nejvyšší, podmiňující…)
  if (low.endsWith('í') && low.length >= 3) {
    const st = w.slice(0, -1);
    if (plural) {
      if (czCase === 2 || czCase === 6) return st + 'ích';
      if (czCase === 3) return st + 'ím';
      if (czCase === 7) return st + 'ími';
      return st + 'í';
    }
    if (gender === 'f') return st + 'í';
    if (czCase === 2) return st + 'ího';
    if (czCase === 3) return st + 'ímu';
    if (czCase === 4 && gender === 'm' && animate) return st + 'ího';
    if (czCase === 6 || czCase === 7) return st + 'ím';
    return st + 'í';
  }

  // Tvrdé přídavné jméno (-ý / -á / -é: hmotný/hmotná/hmotné, látková, skutečný, hluboké…)
  if (/[ýáé]$/.test(low) && low.length >= 3) {
    const st = w.slice(0, -1);
    if (plural) {
      if (czCase === 2 || czCase === 6) return st + 'ých';
      if (czCase === 3) return st + 'ým';
      if (czCase === 7) return st + 'ými';
      if ((czCase === 1 || czCase === 5) && gender === 'm' && animate) {
        if (st.endsWith('sk')) return st.slice(0, -2) + 'ští';
        if (st.endsWith('ck')) return st.slice(0, -2) + 'čtí';
        if (st.endsWith('k')) return st.slice(0, -1) + 'cí';
        if (st.endsWith('h')) return st.slice(0, -1) + 'zí';
        if (st.endsWith('ch')) return st.slice(0, -2) + 'ší';
        if (st.endsWith('r')) return st.slice(0, -1) + 'ří';
        return st + 'í';
      }
      if ((czCase === 1 || czCase === 4 || czCase === 5) && gender === 'n') return st + 'á';
      return st + 'é';
    }
    if (gender === 'f') {
      if (czCase === 1 || czCase === 5) return st + 'á';
      if (czCase === 4 || czCase === 7) return st + 'ou';
      return st + 'é';
    }
    if (gender === 'n') {
      if (czCase === 1 || czCase === 4 || czCase === 5) return st + 'é';
      if (czCase === 2) return st + 'ého';
      if (czCase === 3) return st + 'ému';
      if (czCase === 6) return st + 'ém';
      return st + 'ým';
    }
    // mužský
    if (czCase === 1 || czCase === 5) return st + 'ý';
    if (czCase === 2) return st + 'ého';
    if (czCase === 3) return st + 'ému';
    if (czCase === 4) return animate ? st + 'ého' : st + 'ý';
    if (czCase === 6) return st + 'ém';
    return st + 'ým';
  }

  return w;
}

// Úplné 7pádové skloňování jednoho českého podstatného jména (vrací { sg[7], pl[7], g, anim })
function declineCzSingleNoun7(rawWord) {
  const w = String(rawWord || '').trim();
  if (!w) return { sg: Array(7).fill(''), pl: Array(7).fill(''), g: 'm', anim: false };
  if (CZ_IRREG_NOUNS[w]) return CZ_IRREG_NOUNS[w];
  const low = w.toLowerCase();
  if (CZ_IRREG_NOUNS[low]) {
    const rec = CZ_IRREG_NOUNS[low];
    const cap = w[0] !== low[0];
    if (!cap) return rec;
    const up = (arr) => arr.map((x) => (x ? x[0].toUpperCase() + x.slice(1) : x));
    return { sg: up(rec.sg), pl: up(rec.pl), g: rec.g, anim: rec.anim };
  }

  // 1. Vzor stavení (-ání, -ění, -ení, -utí, -ství, -í)
  if (/(ání|ění|utí|ení|ství|í)$/.test(low)) {
    return {
      sg: [w, w, w, w, w, w, w + 'm'],
      pl: [w, w, w + 'm', w, w, w + 'ch', w + 'mi'],
      g: 'n',
      anim: false,
    };
  }

  // 2. Vzor kost (-ost, -ť)
  if (low.endsWith('ost') || low.endsWith('ť')) {
    return {
      sg: [w, w + 'i', w + 'i', w, w + 'i', w + 'i', w + 'í'],
      pl: [w + 'i', w + 'í', w + 'em', w + 'i', w + 'i', w + 'ech', w + 'mi'],
      g: 'f',
      anim: false,
    };
  }

  // 3. Ženská jména na -a (žena)
  if (low.endsWith('a') && w.length >= 3) {
    const st = w.slice(0, -1);
    const last = st.slice(-1).toLowerCase();
    const soft = /[cčžšřjě]/.test(last);
    const genSg = st + (soft ? 'i' : 'y');
    let datSg = st + 'ě';
    if (last === 'k') datSg = st.slice(0, -1) + 'ce';
    else if (last === 'h') datSg = st.slice(0, -1) + 'ze';
    else if (st.toLowerCase().endsWith('ch')) datSg = st.slice(0, -2) + 'še';
    else if (last === 'r') datSg = st.slice(0, -1) + 'ře';
    else if (/[cčžšřjlsz]/.test(last)) datSg = st + 'e';
    let genPl = st;
    if (/[bcdfghjklmnpqrstvwxzčďňřšťž]k$/i.test(st)) genPl = st.slice(0, -1) + 'ek';
    else if (/[bcdfghjklmnpqrstvwxzčďňřšťž][dn]$/i.test(st) && !/[aeiouyáéíóúůý][lr][dn]$/i.test(st)) genPl = st.slice(0, -1) + 'e' + st.slice(-1);
    return {
      sg: [w, genSg, datSg, st + 'u', st + 'o', datSg, st + 'ou'],
      pl: [genSg, genPl, st + 'ám', genSg, genSg, st + 'ách', st + 'ami'],
      g: 'f',
      anim: false,
    };
  }

  // 4. Mužský životný na -ce (vládce, tvůrce, průvodce, soudce)
  if (/(vládce|tvůrce|průvodce|soudce|dárce|správce|zástupce|obhájce|vůdce)$/.test(low)) {
    const st = w.slice(0, -1);
    return {
      sg: [w, w, st + 'i', w, st + 'i', st + 'i', st + 'em'],
      pl: [st + 'i', st + 'ů', st + 'ům', w, st + 'i', st + 'ích', st + 'i'],
      g: 'm',
      anim: true,
    };
  }

  // 5. Ženská jména na -e (růže / praxe / projekce / tradice / iluze / meditace / rovina…)
  if (low.endsWith('e') && w.length >= 4) {
    const st = w.slice(0, -1);
    return {
      sg: [w, w, st + 'i', st + 'i', w, st + 'i', st + 'í'],
      pl: [w, st + 'í', st + 'ím', w, w, st + 'ích', st + 'emi'],
      g: 'f',
      anim: false,
    };
  }

  // 6. Střední jména na -o (město)
  if (low.endsWith('o') && w.length >= 3) {
    const st = w.slice(0, -1);
    const last = st.slice(-1).toLowerCase();
    let locSg = st + 'ě';
    if (/[kgh]/.test(last) || st.toLowerCase().endsWith('ch')) locSg = st + 'u';
    else if (last === 'r') locSg = st.slice(0, -1) + 'ře';
    else if (/[lsz]/.test(last)) locSg = st + 'e';
    let genPl = st;
    if (/[bcdfghjklmnpqrstvwxzčďňřšťž][lmn]$/i.test(st)) genPl = st.slice(0, -1) + 'e' + st.slice(-1);
    const locPl = /[kgh]$/.test(last) ? st + 'ách' : st + 'ech';
    return {
      sg: [w, st + 'a', st + 'u', w, w, locSg, st + 'em'],
      pl: [st + 'a', genPl, st + 'ům', st + 'a', st + 'a', locPl, st + 'y'],
      g: 'n',
      anim: false,
    };
  }

  // 7. Mužský životný činitelský na -tel (učitel, konatel, poživatel, činitel, nositel, zakusitel…)
  if (low.endsWith('tel') && w.length >= 5) {
    return {
      sg: [w, w + 'e', w + 'i', w + 'e', w + 'i', w + 'i', w + 'em'],
      pl: [w + 'é', w + 'ů', w + 'ům', w + 'e', w + 'é', w + 'ích', w + 'i'],
      g: 'm',
      anim: true,
    };
  }

  // 8. Mužský neživotný s vkladným -e- na -ek (přívažek, prostředek, účinek, počátek, výsledek, prvek, výhonek…)
  if (low.endsWith('ek') && w.length >= 5 && !/[aeiouyáéíóúůý]ek$/.test(low)) {
    const st = w.slice(0, -2) + 'k';
    return {
      sg: [w, st + 'u', st + 'u', w, st + 'u', st + 'u', st + 'em'],
      pl: [st + 'y', st + 'ů', st + 'ům', st + 'y', st + 'y', st.slice(0, -1) + 'cích', st + 'y'],
      g: 'm',
      anim: false,
    };
  }

  // 9. Mužský měkký neživotný (-j, -č, -š, -ž, -ř, -ň: stroj, zdroj, meč, klíč…)
  if (/[jčšžřň]$/.test(low) && w.length >= 3) {
    return {
      sg: [w, w + 'e', w + 'i', w, w + 'i', w + 'i', w + 'em'],
      pl: [w + 'e', w + 'ů', w + 'ům', w + 'e', w + 'e', w + 'ích', w + 'i'],
      g: 'm',
      anim: false,
    };
  }

  // 10. Mužský tvrdý neživotný (hrad: podklad, základ, princip, sklon, předmět, stav, vztah, otisk, bod, kruh…)
  if (/[bcdfghklmnpqrstvwxz]$/.test(low) && w.length >= 3) {
    let locPl = w + 'ech';
    if (low.endsWith('k')) locPl = w.slice(0, -1) + 'cích';
    else if (low.endsWith('h')) locPl = w.slice(0, -1) + 'zích';
    else if (low.endsWith('ch')) locPl = w.slice(0, -2) + 'ších';
    return {
      sg: [w, w + 'u', w + 'u', w, w + 'e', w + 'u', w + 'em'],
      pl: [w + 'y', w + 'ů', w + 'ům', w + 'y', w + 'y', locPl, w + 'y'],
      g: 'm',
      anim: false,
    };
  }

  return { sg: Array(7).fill(w), pl: Array(7).fill(w), g: 'm', anim: false };
}

// Je daný token českým přídavným jménem / determinátorem před podstatným jménem?
const CZ_DET_WORDS = new Set([
  'všechen', 'všechna', 'všechno', 'ten', 'ta', 'to', 'tento', 'tato', 'toto',
  'jeden', 'jedna', 'jedno', 'můj', 'moje', 'svůj', 'svá', 'své', 'náš', 'naše', 'sám', 'sama', 'samo',
]);

function isLeadingCzAdj(token) {
  const low = token.toLowerCase();
  if (CZ_DET_WORDS.has(low)) return true;
  if (CZ_IRREG_NOUNS[token] || CZ_IRREG_NOUNS[low]) return false;
  if (/(ání|ění|utí|ení|ství)$/.test(low)) return false;
  if (low.length < 3) return false;
  if (/[ýáéí]$/.test(low)) {
    // Vyluč zjevná podstatná jména na -a/-e/-í (např. vědomí, poznání, májá, jóga, síla, duše, slunce, pole)
    if (low.endsWith('a') && !low.endsWith('á')) return false;
    if (low.endsWith('e') && !low.endsWith('é')) return false;
    if (/(vědomí|poznání|bytí|nebytí|zrození|zjevení|štěstí|utrpení|násilí|mládí|stáří|dětství|útočiště|sídlo)$/.test(low)) return false;
    return true;
  }
  return false;
}

// Skloňuj celou českou jmennou frázi (např. „hmotná (látková) příčina“, „platný zdroj poznání“, „hluboké lpění na tělesném životě“)
// Vrací plný objekt { nom, gen, dat, acc, voc, loc, ins, plNom, plGen, plDat, plAcc, plLoc, plIns, g }
function declineCzNounPhraseFull(rawPhrase) {
  const clean = String(rawPhrase || '').replace(/\s+/g, ' ').trim();
  if (!clean) return null;

  // Pokud fráze neobsahuje mezery, použij přímo jednoslovný skloňovač (nebo zájmenný skloňovač pro všechen/ten/jeden…)
  if (!clean.includes(' ')) {
    if (CZ_DET_WORDS.has(clean.toLowerCase())) {
      return {
        nom: declineCzAdj7(clean, 'n', 1, false),
        gen: declineCzAdj7(clean, 'n', 2, false),
        dat: declineCzAdj7(clean, 'n', 3, false),
        acc: declineCzAdj7(clean, 'n', 4, false),
        voc: declineCzAdj7(clean, 'n', 5, false),
        loc: declineCzAdj7(clean, 'n', 6, false),
        ins: declineCzAdj7(clean, 'n', 7, false),
        plNom: declineCzAdj7(clean, 'n', 1, true),
        plGen: declineCzAdj7(clean, 'n', 2, true),
        plDat: declineCzAdj7(clean, 'n', 3, true),
        plAcc: declineCzAdj7(clean, 'n', 4, true),
        plLoc: declineCzAdj7(clean, 'n', 6, true),
        plIns: declineCzAdj7(clean, 'n', 7, true),
        g: 'n',
      };
    }
    const n = declineCzSingleNoun7(clean);
    return {
      nom: n.sg[0], gen: n.sg[1], dat: n.sg[2], acc: n.sg[3], voc: n.sg[4], loc: n.sg[5], ins: n.sg[6],
      plNom: n.pl[0], plGen: n.pl[1], plDat: n.pl[2], plAcc: n.pl[3], plLoc: n.pl[5], plIns: n.pl[6],
      g: n.g,
    };
  }

  const tokens = clean.split(' ');
  const mods = []; // { word, paren: boolean }
  let i = 0;

  while (i < tokens.length - 1) {
    const tk = tokens[i];
    if (tk.startsWith('(') && tk.endsWith(')')) {
      const inner = tk.slice(1, -1);
      if (isLeadingCzAdj(inner)) {
        mods.push({ word: inner, paren: true });
        i++;
        continue;
      }
      break;
    }
    if (isLeadingCzAdj(tk)) {
      mods.push({ word: tk, paren: false });
      i++;
      continue;
    }
    break;
  }

  // Pokud všechna slova vypadala jako adjektiva, poslední může být podstatné jméno (např. „čisté Vědomí“, „duchovní cvičení“, „hluboké lpění“)
  const headWord = tokens[i];
  const tailTokens = tokens.slice(i + 1);
  // Pokud za hlavním jménem stojí čistě nesklonná předložka/zájmeno/genitiv (např. „poznání“, „smrti“, „na tělesném životě“, „o nezrozenosti“, „„já““), nech tail neměnný!
  // Pokud za ním ale stojí „a <další nominativní fráze>“ jako slovníková dvojice („vytrvalé duchovní cvičení a opakovaná praxe“), pro pádové skloňování použij čistou 1. frázi!
  let tail = tailTokens.join(' ');
  if (tailTokens.length >= 2 && tailTokens[0] === 'a' && isLeadingCzAdj(tailTokens[1])) {
    tail = '';
  }

  const headDecl = declineCzSingleNoun7(headWord);
  const g = headDecl.g;
  const anim = Boolean(headDecl.anim);

  const buildCase = (czCase, pl) => {
    const hForm = pl ? headDecl.pl[czCase - 1] : headDecl.sg[czCase - 1];
    const modStr = mods
      .map((m) => {
        const dAdj = declineCzAdj7(m.word, g, czCase, pl, anim);
        return m.paren ? `(${dAdj})` : dAdj;
      })
      .join(' ');
    return [modStr, hForm, tail].filter(Boolean).join(' ').trim();
  };

  return {
    nom: buildCase(1, false),
    gen: buildCase(2, false),
    dat: buildCase(3, false),
    acc: buildCase(4, false),
    voc: buildCase(5, false),
    loc: buildCase(6, false),
    ins: buildCase(7, false),
    plNom: buildCase(1, true),
    plGen: buildCase(2, true),
    plDat: buildCase(3, true),
    plAcc: buildCase(4, true),
    plLoc: buildCase(6, true),
    plIns: buildCase(7, true),
    g,
  };
}

function computeFullDecl(spec, rawWord) {
  const cleanRaw = rawWord ? cleanGlossForInflection(rawWord) : '';
  // Pokud máme plně kurátorovaný záznam v CZ_NOUNS, použij ho a chybějící pády/množné číslo dopočítej naším NP skloňovačem
  if (spec) {
    const baseNom = cleanGlossForInflection(spec.nom || cleanRaw) || spec.nom || cleanRaw;
    const autoNP = declineCzNounPhraseFull(baseNom);
    return {
      nom: spec.nom || autoNP?.nom || '',
      gen: spec.gen || autoNP?.gen || spec.nom || '',
      dat: spec.dat || autoNP?.dat || spec.gen || spec.nom || '',
      acc: spec.acc || autoNP?.acc || spec.nom || '',
      voc: spec.voc || autoNP?.voc || spec.nom || '',
      loc: spec.loc || autoNP?.loc || spec.dat || spec.gen || spec.nom || '',
      ins: spec.ins || autoNP?.ins || spec.nom || '',
      plNom: spec.plNom || autoNP?.plNom || spec.nom || '',
      plGen: spec.plGen || autoNP?.plGen || spec.gen || spec.nom || '',
      plDat: spec.plDat || autoNP?.plDat || autoNP?.dat || spec.dat || spec.nom || '',
      plAcc: spec.plAcc || spec.plNom || autoNP?.plAcc || spec.nom || '',
      plLoc: spec.plLoc || autoNP?.plLoc || spec.loc || spec.nom || '',
      plIns: spec.plIns || autoNP?.plIns || spec.ins || spec.nom || '',
      g: spec.g || autoNP?.g || 'm',
    };
  }
  const np = declineCzNounPhraseFull(cleanRaw);
  if (np) return np;
  const fallback = autoDeclineCzNoun(cleanRaw);
  return {
    nom: fallback.nom, gen: fallback.gen, dat: fallback.gen, acc: fallback.nom, voc: fallback.nom, loc: fallback.gen, ins: fallback.ins,
    plNom: fallback.nom, plGen: fallback.gen, plDat: fallback.gen, plAcc: fallback.nom, plLoc: fallback.gen, plIns: fallback.ins,
    g: fallback.g || 'm',
  };
}

function renderPhraseLoc(ph) {
  if (!ph || ph.fixed || ph.dvandvaItems || ph.isAdjOnly || !ph.head) {
    return renderPhrase(ph, 'gen');
  }
  const full = computeFullDecl(ph.head, ph.head.nom);
  const locHead = ph.plural ? full.plLoc : full.loc;
  const g = full.g || 'm';
  const adjStr = (ph.adjs || [])
    .map((a) => declineCzAdj7(a.adj || a.m || '', g, 6, Boolean(ph.plural), false) || declineCzAdj(a, g, 'gen', Boolean(ph.plural)))
    .filter(Boolean)
    .join(' ');
  const body = `${adjStr ? adjStr + ' ' : ''}${locHead}`.trim();
  return ph.postTail ? `${body} ${ph.postTail}` : body;
}

// Vygeneruj přirozený český pádový překlad jednoho podstatného / přídavného jména (VŽDY malými písmeny
// mimo vlastní jména a VŽDY s ČESKÝM číslováním pádů: 1., 2., 3., 4., 5., 6., 7. pád!)
export function inflectCzechSubanta(sktStemAscii, meaning, cases) {
  if (!Array.isArray(cases) || !cases.length) return '';
  const k = String(sktStemAscii || '').toLowerCase();
  const baseMeaning = cleanGlossForInflection(meaning);
  const spec = CZ_NOUNS[k] || null;
  if (!spec && !baseMeaning) return '';

  // Čisté jednoslovné přídavné jméno (končí na -ý / -í, ne verbal noun) a není v CZ_NOUNS
  if (!spec && /^[a-záčďéěíňóřšťúůýž]+(ý|á|é|í)$/i.test(baseMeaning) && !/(ání|ění|utí|ení|ství)$/.test(baseMeaning)) {
    const firstCase = cases[0] || '';
    if (/základní kmen/i.test(firstCase)) return lowercaseCzGloss(baseMeaning);
    const parsedAdj = [];
    for (const c of cases) {
      const str = String(c);
      const isPl = /mn\.\s*č\.|duál/i.test(str) && !/j\.\s*č\./i.test(str);
      const m = str.match(/^([1-8])(?:\.\/([1-8]))?\.\s*pád/);
      if (m) {
        parsedAdj.push({ num: Number(m[1]), pl: isPl });
        if (m[2]) parsedAdj.push({ num: Number(m[2]), pl: isPl });
      }
    }
    const gHint = /žensk/i.test(firstCase) ? 'f' : /středn/i.test(firstCase) ? 'n' : 'm';
    const first = parsedAdj[0];
    if (!first) return lowercaseCzGloss(baseMeaning);
    if (first.num === 3) {
      return declineCzAdj7(baseMeaning, gHint, 7, first.pl);
    }
    if (first.num === 5) {
      const g = declineCzAdj7(baseMeaning, 'n', 2, first.pl);
      return `${czPrepZ(g)} ${g}, od ${g}`;
    }
    if (first.num === 6) {
      return declineCzAdj7(baseMeaning, gHint, 2, first.pl);
    }
    if (first.num === 7) {
      const l = declineCzAdj7(baseMeaning, gHint, 6, first.pl);
      return `${czPrepV(l)} ${l}`;
    }
    if (first.num === 4) {
      return declineCzAdj7(baseMeaning, gHint, 3, first.pl);
    }
    if (first.num === 2) {
      return declineCzAdj7(baseMeaning, gHint, 4, first.pl);
    }
    return lowercaseCzGloss(declineCzAdj7(baseMeaning, gHint, 1, first.pl));
  }

  const d = computeFullDecl(spec, baseMeaning);
  // U složených tvarů s čárkou (např. „neskutečné, nebytí“) rozlož na první 2 synonyma jen pro čisté předložky
  const firstNom = d.nom.split(',')[0].trim();
  const firstGen = d.gen.split(',')[0].trim();
  const secondGen = d.gen.includes(',') ? d.gen.split(',')[1].trim() : '';
  const firstLoc = d.loc.split(',')[0].trim();
  const firstDat = d.dat.split(',')[0].trim();
  const firstAcc = d.acc.split(',')[0].trim();
  const firstIns = d.ins.split(',')[0].trim();

  // Pokud je tvar základním kmenem (prātipadika) bez jiného pádového významu než 8. p. oslovení, vrať čisté podstatné jméno
  if (cases.some((c) => /základní kmen/i.test(String(c))) && cases.every((c) => /základní kmen|8\.\s*pád/i.test(String(c)))) {
    return lowercaseCzGloss(d.nom);
  }

  // Parsuj sanskrtské pády ze seznamu `cases`
  const parsed = [];
  for (const c of cases) {
    const str = String(c || '');
    if (/základní kmen/i.test(str)) {
      parsed.push({ num: 1, pl: false, dual: false, raw: str, isStem: true });
      continue;
    }
    const isDual = /duál/i.test(str) && !/j\.\s*č\.|mn\.\s*č\./i.test(str);
    const isPl = (/mn\.\s*č\./i.test(str) || isDual) && !/j\.\s*č\./i.test(str);
    const m = str.match(/^([1-8])(?:\.\/([1-8]))?\.\s*pád/);
    if (m) {
      parsed.push({ num: Number(m[1]), pl: isPl, dual: isDual, raw: str });
      if (m[2]) parsed.push({ num: Number(m[2]), pl: isPl, dual: isDual, raw: str });
    }
  }
  if (!parsed.length) return lowercaseCzGloss(d.nom);

  // Priorita reálných tvarů v textech:
  // 1) Pokud má tvar 7. pád j. č. (Lokativ, např. citte, dehe, loke) a zároveň duál, VŽDY upřednostni lokativ j. č. před vzácným duálem!
  // 2) Pokud má tvar 5./6. pád j. č. (např. ātmanaḥ), upřednostni 5./6. j. č. před 2. mn. č.
  const hasLocSg = parsed.some((x) => x.num === 7 && !x.pl);
  const hasAblGenSg = parsed.some((x) => (x.num === 5 || x.num === 6) && !x.pl);
  let ordered = parsed.slice();
  if (hasLocSg) {
    ordered = ordered.filter((x) => !x.dual);
  }
  if (hasAblGenSg) {
    ordered = ordered.filter((x) => !(x.num === 2 && x.pl)).sort((a, b) => (a.pl ? 1 : 0) - (b.pl ? 1 : 0) || a.num - b.num);
  }

  const pieces = [];
  const seenKey = new Set();
  const seenFormText = new Set();

  for (const item of ordered) {
    const key = `${item.num}-${item.pl ? 'pl' : 'sg'}`;
    if (seenKey.has(key)) continue;
    seenKey.add(key);

    let outStr = '';
    let coreTxt = '';

    // V modrém poli zobrazujeme ČISTÝ český překlad ve správném pádu a čísle (gramatický popis je vždy v zeleném štítku nad ním!)
    if (item.num === 1) {
      const form = lowercaseCzGloss(item.pl ? d.plNom : d.nom);
      coreTxt = form;
      const hasAccToo = ordered.some((x) => x.num === 2 && x.pl === item.pl);
      if (hasAccToo) {
        seenKey.add(`2-${item.pl ? 'pl' : 'sg'}`);
        if (!item.pl && (k === 'sat' || k === 'sad')) {
          outStr = 'skutečné, čisté bytí / Jsoucno (též „ke skutečnému“)';
        } else if (!item.pl && ['jyotis', 'amrta', 'amrtam', 'brahma', 'brahman', 'moksa', 'mukti'].includes(k)) {
          outStr = `${form} (též „${czPrepK(firstDat)} ${lowercaseCzGloss(firstDat)}“)`;
        } else {
          outStr = form;
        }
      } else {
        outStr = form;
      }
    } else if (item.num === 2) {
      const form = lowercaseCzGloss(item.pl ? d.plAcc : firstAcc);
      coreTxt = form;
      outStr = form;
    } else if (item.num === 3) {
      const insForm = lowercaseCzGloss(item.pl ? d.plIns : firstIns);
      const accForm = lowercaseCzGloss(item.pl ? d.plAcc : firstAcc);
      coreTxt = insForm;
      outStr = `${insForm}, skrze ${accForm}`;
    } else if (item.num === 4) {
      const datForm = lowercaseCzGloss(item.pl ? d.plDat : firstDat);
      const accForm = lowercaseCzGloss(item.pl ? d.plAcc : firstAcc);
      coreTxt = datForm;
      outStr = `${datForm}, pro ${accForm}`;
    } else if (item.num === 5) {
      const g1 = lowercaseCzGloss(item.pl ? d.plGen : firstGen);
      const abl = secondGen && !item.pl
        ? `${czPrepZ(g1)} ${g1}, od ${lowercaseCzGloss(secondGen)}`
        : `${czPrepZ(g1)} ${g1}, od ${g1}`;
      coreTxt = abl;
      outStr = abl;
    } else if (item.num === 6) {
      const g1 = lowercaseCzGloss(item.pl ? d.plGen : d.gen);
      coreTxt = g1;
      outStr = g1;
    } else if (item.num === 7) {
      const l1 = lowercaseCzGloss(item.pl ? d.plLoc : firstLoc);
      coreTxt = `${czPrepV(l1)} ${l1}`;
      outStr = `${czPrepV(l1)} ${l1}`;
    } else if (item.num === 8) {
      if (pieces.length > 0) continue;
      const v1 = lowercaseCzGloss(item.pl ? d.plNom : (d.voc || firstNom));
      coreTxt = `ó ${v1}!`;
      outStr = `ó ${v1}!`;
    }

    if (outStr && !seenFormText.has(coreTxt.toLowerCase())) {
      seenFormText.add(coreTxt.toLowerCase());
      pieces.push(outStr);
    }

    if (pieces.length >= 2) break;
  }

  return pieces.join(' · ');
}
