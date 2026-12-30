import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const DIST_DIR = path.resolve('dist');
const PDF_DIR = path.resolve('public/pdf');
const PODKLADY_DIR = path.resolve('podklady');
const COVERS_DIR = path.resolve('obrazky/Obálky knih');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const TRADITION_DARK_COVERS = new Set([
  'drg-drsya-viveka',
  'pancadasi',
  'jivanmukti-viveka',
  'vedantasara',
  'naiskarmyasiddhi',
]);

const STOTRA_COVER_IDS = new Set([
  'bhaja-govindam',
  'nirvana-satkam',
  'daksinamurti-stotra',
  'manisa-pancakam',
  'guru-astakam',
  'brahmajnanavalimala',
  'pratah-smarana',
  'kasi-pancakam',
  'kanakadhara-stotra',
  'annapurna-stotra',
  'dasasloki',
  'kalabhairava-astakam',
  'siva-pancaksara',
  'ganga-stotra',
  'sivananda-lahari',
  'saundarya-lahari',
]);

function resolveCoverInfo(chapter) {
  let bookId = chapter.id;
  let isMultiVolume = false;

  if (chapter.id.startsWith('kapitola-')) {
    bookId = 'bhagavadgita';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('brahmasutra-')) {
    bookId = 'brahmasutra';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('chandogya-')) {
    bookId = 'chandogya-upanisad';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('brihadaranyaka-')) {
    bookId = 'brihadaranyaka-upanisad';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('vivekacudamani-')) {
    bookId = 'vivekacudamani';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('upadesasahasri-')) {
    bookId = 'upadesasahasri';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('pancadasi-')) {
    bookId = 'pancadasi';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('jivanmukti-viveka-')) {
    bookId = 'jivanmukti-viveka';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('vedantasara-')) {
    bookId = 'vedantasara';
    isMultiVolume = true;
  } else if (chapter.id.startsWith('naiskarmyasiddhi-')) {
    bookId = 'naiskarmyasiddhi';
    isMultiVolume = true;
  }

  const allCovers = fs.existsSync(COVERS_DIR) ? fs.readdirSync(COVERS_DIR) : [];
  const match = allCovers.find((f) => f.endsWith(`-${bookId}.jpg`));
  if (!match) {
    throw new Error(`Chybí JPG obálka pro bookId="${bookId}" ve složce ${COVERS_DIR}. Spusť nejdříve node scripts/generate-covers.mjs.`);
  }

  let bgColor = '#ebd8b8';
  const fitMode = 'contain';
  if (bookId === 'bhagavadgita') {
    bgColor = '#fdf8ee';
  } else if (bookId === 'brahmasutra') {
    bgColor = '#441b17';
  } else if (bookId.endsWith('-upanisad')) {
    bgColor = '#153428';
  } else if (bookId === 'sanatsujatiya' || bookId === 'visnu-sahasranama') {
    bgColor = '#1f3250';
  } else if (STOTRA_COVER_IDS.has(bookId)) {
    bgColor = '#661d31';
  } else if (TRADITION_DARK_COVERS.has(bookId)) {
    bgColor = '#d4b17d';
  }

  const volumeBadge = isMultiVolume ? chapter.footerLeft.replace(/\s*—\s*sankara\.cz\s*$/i, '').trim() : '';
  return {
    bookId,
    coverPath: path.join(COVERS_DIR, match),
    bgColor,
    fitMode,
    volumeBadge,
  };
}

export const CHAPTERS = [
  {
    id: 'kapitola-01',
    pdf: 'bhagavadgita-kapitola-01.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'प्रथमोऽध्यायः · विषादयोगः — 1. kapitola: Viṣādayoga',
    subtitle: 'Šankarův obecný úvod k celé Bhagavadgítě a kompletní 1. kapitola (verše 1.1–1.47)',
    footerLeft: 'Bhagavadgítá 1. kapitola (Viṣādayoga) — sankara.cz',
    intro:
      'První kapitola Bhagavadgíty (Viṣādayoga) otevírá celou edici autentickou obecnou předmluvou Ádi Šankaráčárji k celé Bhagavadgítě (Gītā-bhāṣya-upodghāta — dvojí védská dharma pravṛtti a nivṛtti, smysl vtělení Pána a konečný cíl spisu) a přináší všech 47 veršů dramatické předehry na Kurukšétře s kanonickou mūlou (dévanágarí a IAST), přesným českým překladem a filosofickým rozborem v duchu advaita-védánty.',
    parts: [
      { slug: 'kapitola-01/00-uvod-k-gite', sectionTitle: 'Úvod k celé Bhagavadgítě (Šankarova předmluva)' },
      { slug: 'kapitola-01/01-verse-01-11', sectionTitle: 'I. Verše 1.1–1.11 (Dhṛtaráštrova otázka a přehlídka vojsk)' },
      { slug: 'kapitola-01/02-verse-12-20', sectionTitle: 'II. Verše 1.12–1.20 (Zatroubení na válečné lastury)' },
      { slug: 'kapitola-01/03-verse-21-30', sectionTitle: 'III. Verše 1.21–1.30 (Vůz mezi vojsky a Ardžunův otřes)' },
      { slug: 'kapitola-01/04-verse-31-39', sectionTitle: 'IV. Verše 1.31–1.39 (Ardžunovy námitky proti zabíjení příbuzných)' },
      { slug: 'kapitola-01/05-verse-40-47', sectionTitle: 'V. Verše 1.40–1.47 (Rozpad rodové dharmy a složení luku)' },
    ],
  },
  {
    id: 'kapitola-02',
    pdf: 'bhagavadgita-kapitola-02.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'द्वितीयोऽध्यायः · सांख्ययोगः — 2. kapitola: Sāṅkhyayoga',
    subtitle: 'Kompletní studijní edice celé 2. kapitoly (verše 2.1–2.72 a Šankarova Upodghāta)',
    footerLeft: 'Bhagavadgítá 2. kapitola (Sāṅkhyayoga) — sankara.cz',
    intro:
      'Druhá kapitola Bhagavadgíty (Sāṅkhyayoga) představuje úhelný kámen celé védántové interpretace Gíty. Obsahuje dějovou předehru (2.1–2.10), proslulou Šankarovu metodologickou předmluvu (Upodghāta), výklad čisté védántové ontologie (sāṅkhya-buddhi, 2.11–30), pohled kšatrijské povinnosti (2.31–38), učení o karma-józe (2.39–53) a portrét mudrce upevněného v poznání (sthitaprajña, 2.54–72).',
    parts: [
      { slug: 'kapitola-02/01-verse-01-10', sectionTitle: 'I. Verše 2.1–2.10 (Předehra)' },
      { slug: 'kapitola-02/02-upodghata', sectionTitle: 'II. Šankarova Upodghāta (Úvod před veršem 2.11)' },
      { slug: 'kapitola-02/03-verse-11-20', sectionTitle: 'III. Verše 2.11–2.20' },
      { slug: 'kapitola-02/04-verse-21-30', sectionTitle: 'IV. Verše 2.21–2.30' },
      { slug: 'kapitola-02/05-verse-31-40', sectionTitle: 'V. Verše 2.31–2.40' },
      { slug: 'kapitola-02/06-verse-41-50', sectionTitle: 'VI. Verše 2.41–2.50' },
      { slug: 'kapitola-02/07-verse-51-60', sectionTitle: 'VII. Verše 2.51–2.60' },
      { slug: 'kapitola-02/08-verse-61-72', sectionTitle: 'VIII. Verše 2.61–2.72' },
    ],
  },
  {
    id: 'kapitola-03',
    pdf: 'bhagavadgita-kapitola-03.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'तृतीयोऽध्यायः · कर्मयोगः — 3. kapitola: Karmayoga',
    subtitle: 'Kompletní studijní edice celé 3. kapitoly (verše 3.1–3.43)',
    footerLeft: 'Bhagavadgítá 3. kapitola (Karmayoga) — sankara.cz',
    intro:
      'Třetí kapitola Bhagavadgíty (Karmayoga) vymezuje dvě odlišná duchovní zakotvení (jñāna-niṣṭhā a karma-niṣṭhā), odmítá falešné vnější odříkání (mithyācāra), vysvětluje nezištný čin jako oběť (yajña) a jednání mudrců pro udržení řádu světa (lokasaṅgraha), objasňuje působení gun přírody a v závěru odhaluje žádostivost a hněv (kāma-krodha) jako kořenového nepřítele, jenž je překonán poznáním Já.',
    parts: [
      { slug: 'kapitola-03/01-verse-01-08', sectionTitle: 'I. Verše 3.1–3.8 (Dvě zakotvení a odmítnutí falešného odříkání)' },
      { slug: 'kapitola-03/02-verse-09-16', sectionTitle: 'II. Verše 3.9–3.16 (Čin jako oběť a kosmický koloběh)' },
      { slug: 'kapitola-03/03-verse-17-24', sectionTitle: 'III. Verše 3.17–3.24 (Svoboda znalce Já a lokasaṅgraha)' },
      { slug: 'kapitola-03/04-verse-25-35', sectionTitle: 'IV. Verše 3.25–3.35 (Působení gun a bezpečnost svadharmy)' },
      { slug: 'kapitola-03/05-verse-36-43', sectionTitle: 'V. Verše 3.36–3.43 (Žádost a hněv a vítězství skrze Já)' },
    ],
  },
  {
    id: 'kapitola-04',
    pdf: 'bhagavadgita-kapitola-04.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'चतुर्थोऽध्यायः · ज्ञानकर्मसंन्यासयोगः — 4. kapitola: Jñānakarmasaṃnyāsayoga',
    subtitle: 'Kompletní studijní edice celé 4. kapitoly (verše 4.1–4.42)',
    footerLeft: 'Bhagavadgítá 4. kapitola (Jñānakarmasaṃnyāsayoga) — sankara.cz',
    intro:
      'Čtvrtá kapitola Bhagavadgíty (Jñānakarmasaṃnyāsayoga) odkrývá linii předávání učení (guru-paramparā), tajemství božského vtělení (avatāra), rozlišení činu a nečinění (akarma), portrét mudrce, jehož činy shořely v ohni poznání (brahmārpaṇam), rozmanité podoby vnitřní oběti (yajña) a vyvrcholení v oběti poznání, jež jako loď převáží přes oceán provinění a mečem poznání rozetne všechny pochybnosti.',
    parts: [
      { slug: 'kapitola-04/01-verse-01-10', sectionTitle: 'I. Verše 4.1–4.10 (Linie učitelů a tajemství avatárů)' },
      { slug: 'kapitola-04/02-verse-11-18', sectionTitle: 'II. Verše 4.11–4.18 (Čtyři varny a nečinění v činu — akarma)' },
      { slug: 'kapitola-04/03-verse-19-24', sectionTitle: 'III. Verše 4.19–4.24 (Osvobozený mudrc a brahmārpaṇam)' },
      { slug: 'kapitola-04/04-verse-25-33', sectionTitle: 'IV. Verše 4.25–4.33 (Podoby oběti a nadřazenost jñāna-yajñy)' },
      { slug: 'kapitola-04/05-verse-34-42', sectionTitle: 'V. Verše 4.34–4.42 (Učitel, oheň poznání a konec pochybností)' },
    ],
  },
  {
    id: 'kapitola-05',
    pdf: 'bhagavadgita-kapitola-05.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'पञ्चमोऽध्यायः · कर्मसंन्यासयोगः — 5. kapitola: Karmasaṃnyāsayoga',
    subtitle: 'Kompletní studijní edice celé 5. kapitoly (verše 5.1–5.29)',
    footerLeft: 'Bhagavadgítá 5. kapitola (Karmasaṃnyāsayoga) — sankara.cz',
    intro:
      'Pátá kapitola Bhagavadgíty (Karmasaṃnyāsayoga) porovnává úplné zřeknutí se činů (karmasaṃnyāsa) a nezištné jednání (karma-yoga), vysvětluje postoj znalce „nic nekonám“ a nedotčenost lotosového listu na vodě, vyjevuje absolutní nekonatelství Já v „městě o devíti branách“, rozvíjí rovnost pohledu (samadarśana) napříč všemi bytostmi a vrcholí v dosažení brahmanirvāṇy a přípravě k meditaci.',
    parts: [
      { slug: 'kapitola-05/01-verse-01-07', sectionTitle: 'I. Verše 5.1–5.7 (Srovnání karmasaṃnyāsy a karma-jógy)' },
      { slug: 'kapitola-05/02-verse-08-12', sectionTitle: 'II. Verše 5.8–5.12 (Postoj „nic nekonám“ a lotosový list)' },
      { slug: 'kapitola-05/03-verse-13-17', sectionTitle: 'III. Verše 5.13–5.17 (Město o devíti branách a slunce poznání)' },
      { slug: 'kapitola-05/04-verse-18-23', sectionTitle: 'IV. Verše 5.18–5.23 (Rovnost pohledu a přemožení touhy a hněvu)' },
      { slug: 'kapitola-05/05-verse-24-29', sectionTitle: 'V. Verše 5.24–5.29 (Brahmanirvāṇa a příprava k meditaci)' },
    ],
  },
  {
    id: 'kapitola-06',
    pdf: 'bhagavadgita-kapitola-06.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'षष्ठोऽध्यायः · ध्यानयोगः — 6. kapitola: Dhyānayoga',
    subtitle: 'Kompletní studijní edice celé 6. kapitoly (verše 6.1–6.47)',
    footerLeft: 'Bhagavadgítá 6. kapitola (Dhyānayoga) — sankara.cz',
    intro:
      'Šestá kapitola Bhagavadgíty (Dhyānayoga) přináší ucelený návod ke kázni mysli a meditačnímu spočinutí (dhyāna). Vymezuje pravého saṃnyāsina a jógina, rozdíl mezi výstupem na horu jógy (ārurukṣu) a zakotvením v ní (yogārūḍha), uměřenost (yuktāhāravihāra), obraz plamene lampy v bezvětří, definici jógy jako rozpojení od spojení s utrpením (duḥkhasaṃyogaviyoga), vidění jediného Já ve všech bytostech, zvládnutí mysli praxí a odpoutaností (abhyāsa a vairāgya) i jistotu, že úsilí nedokončeného jógina (yogabhraṣṭa) nikdy nepřijde vniveč.',
    parts: [
      { slug: 'kapitola-06/01-verse-01-09', sectionTitle: 'I. Verše 6.1–6.9 (Pravý saṃnyāsī, mysl jako přítel i nepřítel)' },
      { slug: 'kapitola-06/02-verse-10-19', sectionTitle: 'II. Verše 6.10–6.19 (Kázeň meditace, uměřenost a lampa v bezvětří)' },
      { slug: 'kapitola-06/03-verse-20-28', sectionTitle: 'III. Verše 6.20–6.28 (Rozpojení od utrpení a blaženost Brahman)' },
      { slug: 'kapitola-06/04-verse-29-36', sectionTitle: 'IV. Verše 6.29–6.36 (Jednota vidění Já, abhyāsa a vairāgya)' },
      { slug: 'kapitola-06/05-verse-37-47', sectionTitle: 'V. Verše 6.37–6.47 (Osud yogabhraṣṭy a chvála meditujícího)' },
    ],
  },
  {
    id: 'kapitola-07',
    pdf: 'bhagavadgita-kapitola-07.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'सप्तमोऽध्यायः · ज्ञानविज्ञानयोगः — 7. kapitola: Jñānavijñānayoga',
    subtitle: 'Kompletní studijní edice celé 7. kapitoly (verše 7.1–7.30)',
    footerLeft: 'Bhagavadgítá 7. kapitola (Jñānavijñānayoga) — sankara.cz',
    intro:
      'Sedmá kapitola Bhagavadgíty (Jñānavijñānayoga) odhaluje povahu Nejvyšší Skutečnosti (Īśvara / Brahman) a její vztah ke světu: rozlišuje nižší a vyšší prakṛti Pána, ukazuje svět spočívající v Pánu jako perly na niti, vyjevuje moc božské māyi ze tří gun, rozděluje čtyři druhy oddaných s výjimečným postavením znalce (jñānī = ātmaiva me matam) a vysvětluje pomíjivost zištného uctívání i klam protikladů (dvandvamoha).',
    parts: [
      { slug: 'kapitola-07/01-verse-01-07', sectionTitle: 'I. Verše 7.1–7.7 (Jñāna a vijñāna, dvojí prakṛti a perly na niti)' },
      { slug: 'kapitola-07/02-verse-08-14', sectionTitle: 'II. Verše 7.8–7.14 (Podstata Pána ve stvoření a božská māyā)' },
      { slug: 'kapitola-07/03-verse-15-19', sectionTitle: 'III. Verše 7.15–7.19 (Čtyři druhy oddaných a znalec jako Já Pána)' },
      { slug: 'kapitola-07/04-verse-20-25', sectionTitle: 'IV. Verše 7.20–7.25 (Zištné uctívání a zahalení yogamāyou)' },
      { slug: 'kapitola-07/05-verse-26-30', sectionTitle: 'V. Verše 7.26–7.30 (Klam protikladů a poznání Pána v hodině odchodu)' },
    ],
  },
  {
    id: 'kapitola-08',
    pdf: 'bhagavadgita-kapitola-08.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'अष्टमोऽध्यायः · अक्षरब्रह्मयोगः — 8. kapitola: Akṣarabrahmayoga',
    subtitle: 'Kompletní studijní edice celé 8. kapitoly (verše 8.1–8.28)',
    footerLeft: 'Bhagavadgítá 8. kapitola (Akṣarabrahmayoga) — sankara.cz',
    intro:
      'Osmá kapitola Bhagavadgíty (Akṣarabrahmayoga) podává přesné definice sedmi klíčových pojmů (akṣara brahma, adhyātma, karma, adhibhūta, adhidaiva, adhiyajña a prayāṇakāla), vykládá zákon poslední myšlenky a stálou pamětlivost Pána, kontemplaci Nejvyššího Puruṣy a jednoslabičného Óm, kosmický den a noc Brahmy, rozlišení věčného Neprojeveného (avyakta) a obě upanišadové cesty po odchodu — cestu světla (uttarāyaṇa) a cestu dýmu (dakṣiṇāyana).',
    parts: [
      { slug: 'kapitola-08/01-verse-01-07', sectionTitle: 'I. Verše 8.1–8.7 (Sedm definic a zákon poslední myšlenky)' },
      { slug: 'kapitola-08/02-verse-08-16', sectionTitle: 'II. Verše 8.8–8.16 (Kontemplace Puruṣy, slabika Óm a konec znovuzrození)' },
      { slug: 'kapitola-08/03-verse-17-22', sectionTitle: 'III. Verše 8.17–8.22 (Den a noc Brahmy a věčné Neprojevené)' },
      { slug: 'kapitola-08/04-verse-23-28', sectionTitle: 'IV. Verše 8.23–8.28 (Cesta světla a temnoty a plod jógického poznání)' },
    ],
  },
  {
    id: 'kapitola-09',
    pdf: 'bhagavadgita-kapitola-09.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'नवमोऽध्यायः · राजविद्याराजगुह्ययोगः — 9. kapitola: Rājavidyārājaguhyayoga',
    subtitle: 'Kompletní studijní edice celé 9. kapitoly (verše 9.1–9.34)',
    footerLeft: 'Bhagavadgítá 9. kapitola (Rājavidyārājaguhyayoga) — sankara.cz',
    intro:
      'Devátá kapitola Bhagavadgíty (Rājavidyārājaguhyayoga) oslavuje poznání nedvojného Brahman jako královskou vědu a tajemství bezprostředně ověřitelné přímou zkušeností (pratyakṣāvagamam). Vykládá paradox imanence a transcendence (příměr větru v prostoru), neulpívání Pána na tvoření skrze prakṛti, trojí oběť poznání (ekatvena, pṛthaktvena, viśvatomukham), dočasnost nebeských světů, příslib yogakṣema, čistou oběť lístku, květu, plodu či vody i univerzální otevřenost nejvyššího cíle všem bytostem.',
    parts: [
      { slug: 'kapitola-09/01-verse-01-10', sectionTitle: 'I. Verše 9.1–9.10 (Královské poznání a paradox imanence a transcendence)' },
      { slug: 'kapitola-09/02-verse-11-19', sectionTitle: 'II. Verše 9.11–9.19 (Uctívání mahātmů, oběť poznání a Pán jako celek)' },
      { slug: 'kapitola-09/03-verse-20-26', sectionTitle: 'III. Verše 9.20–9.26 (Dočasnost nebe, yogakṣema a oběť čistého srdce)' },
      { slug: 'kapitola-09/04-verse-27-34', sectionTitle: 'IV. Verše 9.27–9.34 (Odevzdání činů, rovnost Pána a univerzální cesta)' },
    ],
  },
  {
    id: 'kapitola-10',
    pdf: 'bhagavadgita-kapitola-10.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'दशमोऽध्यायः · विभूतियोगः — 10. kapitola: Vibhūtiyoga',
    subtitle: 'Kompletní studijní edice celé 10. kapitoly (verše 10.1–10.42)',
    footerLeft: 'Bhagavadgítá 10. kapitola (Vibhūtiyoga) — sankara.cz',
    intro:
      'Desátá kapitola Bhagavadgíty (Vibhūtiyoga) učí mysl poznávat jedinou Skutečnost uprostřed rozmanitosti světa skrze kontemplaci jejích nejvýraznějších projevů (vibhūti). Obsahuje čtyři jádrové verše Gíty (catuḥślokī Gītā, 10.8–10.11) o buddhi-józe a lampě poznání v srdci, výrok „Jsem Já v srdci všech bytostí“ (10.20), výčet vrcholných projevů v přírodě, Védách i vědách (adhyātmavidyā) a závěrečné shrnutí, že celý vesmír je nesen jediným zlomkem Pána (ekāṃśena sthito jagat).',
    parts: [
      { slug: 'kapitola-10/01-verse-01-11', sectionTitle: 'I. Verše 10.1–10.11 (Prvotní zdroj a catuḥślokī Gītā)' },
      { slug: 'kapitola-10/02-verse-12-20', sectionTitle: 'II. Verše 10.12–10.20 (Ardžunova chvála a Já v srdci všech bytostí)' },
      { slug: 'kapitola-10/03-verse-21-31', sectionTitle: 'III. Verše 10.21–10.31 (Božské projevy mezi bohy, Védami a živly)' },
      { slug: 'kapitola-10/04-verse-32-42', sectionTitle: 'IV. Verše 10.32–10.42 (Poznání Já mezi vědami a vesmír v jediném zlomku)' },
    ],
  },
  {
    id: 'kapitola-11',
    pdf: 'bhagavadgita-kapitola-11.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'एकादशोऽध्यायः · विश्वरूपदर्शनयोगः — 11. kapitola: Viśvarūpadarśanayoga',
    subtitle: 'Kompletní studijní edice celé 11. kapitoly (verše 11.1–11.55)',
    footerLeft: 'Bhagavadgítá 11. kapitola (Viśvarūpadarśanayoga) — sankara.cz',
    intro:
      'Jedenáctá kapitola Bhagavadgíty (Viśvarūpadarśanayoga) zachycuje velkolepé zjevení vesmírné podoby Pána (viśvarūpa) darované božským zrakem (divyaṃ cakṣuḥ): záři tisíce sluncí, nezadržitelný proud času (kālo ’smi lokakṣayakṛt pravṛddhaḥ), výzvu k odložení egoistického konatelství (nimittamātraṃ bhava), Ardžunův chvalozpěv, návrat k vlídné lidské podobě Učitele a vrcholný závěrečný verš 11.55 — esenci celé Gíty.',
    parts: [
      { slug: 'kapitola-11/01-verse-01-14', sectionTitle: 'I. Verše 11.1–11.14 (Dar božského zraku a záře tisíce sluncí)' },
      { slug: 'kapitola-11/02-verse-15-25', sectionTitle: 'II. Verše 11.15–11.25 (Zření vesmírného těla a zachvění tří světů)' },
      { slug: 'kapitola-11/03-verse-26-34', sectionTitle: 'III. Verše 11.26–11.34 (Proud času a výzva „buď pouhým nástrojem“)' },
      { slug: 'kapitola-11/04-verse-35-46', sectionTitle: 'IV. Verše 11.35–11.46 (Ardžunův chvalozpěv a prosba o vlídnou podobu)' },
      { slug: 'kapitola-11/05-verse-47-55', sectionTitle: 'V. Verše 11.47–11.55 (Návrat Učitele, výlučná oddanost a esence Gíty)' },
    ],
  },
  {
    id: 'kapitola-12',
    pdf: 'bhagavadgita-kapitola-12.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'द्वादशोऽध्यायः · भक्तियोगः — 12. kapitola: Bhaktiyoga',
    subtitle: 'Kompletní studijní edice celé 12. kapitoly (verše 12.1–12.20)',
    footerLeft: 'Bhagavadgítá 12. kapitola (Bhaktiyoga) — sankara.cz',
    intro:
      'Dvanáctá kapitola Bhagavadgíty (Bhaktiyoga) porovnává uctívání osobního Pána (saguṇa) a rozjímání o neprojeveném, nehynoucím Brahman (akṣaram avyaktam), předkládá stupňovitou praktickou škálu pro různé stupně duchovní zralosti (soustředění mysli, abhyāsa-yoga, jednání pro Pána a odložení plodů všech činů) a vrcholí nesmrtelným portrétem osvobozeného mudrce a oddaného (adveṣṭā sarvabhūtānām, sa me priyaḥ).',
    parts: [
      { slug: 'kapitola-12/01-verse-01-07', sectionTitle: 'I. Verše 12.1–12.7 (Osobní Pán vs. neprojevené Nehynoucí)' },
      { slug: 'kapitola-12/02-verse-08-12', sectionTitle: 'II. Verše 12.8–12.12 (Stupňovitá praktická škála oddanosti)' },
      { slug: 'kapitola-12/03-verse-13-20', sectionTitle: 'III. Verše 12.13–12.20 (Portrét osvobozeného mudrce a nektar dharmy)' },
    ],
  },
  {
    id: 'kapitola-13',
    pdf: 'bhagavadgita-kapitola-13.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'त्रयोदशोऽध्यायः · क्षेत्रक्षेत्रज्ञविभागयोगः — 13. kapitola: Kṣetrakṣetrajñavibhāgayoga',
    subtitle: 'Kompletní studijní edice celé 13. kapitoly (verše 13.1–13.34 dle Šankarova číslování)',
    footerLeft: 'Bhagavadgítá 13. kapitola (Kṣetrakṣetrajñavibhāgayoga) — sankara.cz',
    intro:
      'Třináctá kapitola Bhagavadgíty (Kṣetrakṣetrajñavibhāgayoga) vymezuje zásadní védántové rozlišení mezi polem (kṣetra — tělo, smysly, mysl a její stavy) a Znalcem pole (kṣetrajña), odhaluje totožnost Znalce s Nejvyšším (13.2 se slavným Šankarovým rozborem avidyi), vyjmenovává dvacet ctností poznání (amānitva…), popisuje nejvyšší Brahman (jñeya) mimo sat i asat a uzavírá obrazem nedotčeného prostoru a jediného slunce vědomí.',
    parts: [
      { slug: 'kapitola-13/01-verse-01-06', sectionTitle: 'I. Verše 13.1–13.6 (Pole, Znalec pole a 24 prvků pole)' },
      { slug: 'kapitola-13/02-verse-07-11', sectionTitle: 'II. Verše 13.7–13.11 (Dvacet ctností vedoucích k poznání)' },
      { slug: 'kapitola-13/03-verse-12-18', sectionTitle: 'III. Verše 13.12–13.18 (Nejvyšší Brahman mimo sat i asat)' },
      { slug: 'kapitola-13/04-verse-19-26', sectionTitle: 'IV. Verše 13.19–13.26 (Prakṛti a puruṣa, cesty nazření Já)' },
      { slug: 'kapitola-13/05-verse-27-34', sectionTitle: 'V. Verše 13.27–13.34 (Nedotčenost prostoru a slunce vědomí)' },
    ],
  },
  {
    id: 'kapitola-14',
    pdf: 'bhagavadgita-kapitola-14.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'चतुर्दशोऽध्यायः · गुणत्रयविभागयोगः — 14. kapitola: Guṇatrayavibhāgayoga',
    subtitle: 'Kompletní studijní edice celé 14. kapitoly (verše 14.1–14.27)',
    footerLeft: 'Bhagavadgítá 14. kapitola (Guṇatrayavibhāgayoga) — sankara.cz',
    intro:
      'Čtrnáctá kapitola Bhagavadgíty (Guṇatrayavibhāgayoga) odkrývá původ bytostí z mahad brahma a podrobně analyzuje tři kvality přírody — sattvu, rajas a tamas — jež poutají duši k tělu, určují plody činů i posmrtný směr bytosti, a v druhé polovině kreslí portrét mudrce, který všechny tři guny překročil (guṇātīta) a spočívá v nesmrtelném základu Brahman.',
    parts: [
      { slug: 'kapitola-14/01-verse-01-09', sectionTitle: 'I. Verše 14.1–14.9 (Mahad brahma a podstata tří gun)' },
      { slug: 'kapitola-14/02-verse-10-18', sectionTitle: 'II. Verše 14.10–14.18 (Příznaky převahy gun a plody činů)' },
      { slug: 'kapitola-14/03-verse-19-27', sectionTitle: 'III. Verše 14.19–14.27 (Překročení gun a portrét guṇātīty)' },
    ],
  },
  {
    id: 'kapitola-15',
    pdf: 'bhagavadgita-kapitola-15.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'पञ्चदशोऽध्यायः · पुरुषोत्तमयोगः — 15. kapitola: Puruṣottamayoga',
    subtitle: 'Kompletní studijní edice celé 15. kapitoly (verše 15.1–15.20)',
    footerLeft: 'Bhagavadgítá 15. kapitola (Puruṣottamayoga) — sankara.cz',
    intro:
      'Patnáctá kapitola Bhagavadgíty (Puruṣottamayoga), v tradici uctívaná jako ucelené śāstra celé védánty, začíná obrazem obráceného kosmického stromu saṃsāry (aśvattha), jenž má být proťat sekerou odpoutanosti, vysvětluje povahu vtělené duše (jīva), všudypřítomnost Pána v záři slunce i v srdci bytostí a vrcholí rozlišením kṣara, akṣara a Nejvyššího Já (Puruṣottama).',
    parts: [
      { slug: 'kapitola-15/01-verse-01-06', sectionTitle: 'I. Verše 15.1–15.6 (Obrácený strom aśvattha a sídlo bez návratu)' },
      { slug: 'kapitola-15/02-verse-07-11', sectionTitle: 'II. Verše 15.7–15.11 (Vtělené Já a oko poznání)' },
      { slug: 'kapitola-15/03-verse-12-15', sectionTitle: 'III. Verše 15.12–15.15 (Záře slunce, oheň vaiśvānara a Pán v srdci)' },
      { slug: 'kapitola-15/04-verse-16-20', sectionTitle: 'IV. Verše 15.16–15.20 (Kṣara, akṣara a Puruṣottama)' },
    ],
  },
  {
    id: 'kapitola-16',
    pdf: 'bhagavadgita-kapitola-16.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'षोडशोऽध्यायः · दैवासुरसम्पद्विभागयोगः — 16. kapitola: Daivāsurasampadvibhāgayoga',
    subtitle: 'Kompletní studijní edice celé 16. kapitoly (verše 16.1–16.24)',
    footerLeft: 'Bhagavadgítá 16. kapitola (Daivāsurasampadvibhāgayoga) — sankara.cz',
    intro:
      'Šestnáctá kapitola Bhagavadgíty (Daivāsurasampadvibhāgayoga) klade proti sobě dvacet šest ctností božského bohatství (daivī sampat) vedoucího k vysvobození a psychologický portrét démonské povahy (āsurī sampat) zrozené z pýchy, chtivosti a popření řádu, odhaluje trojí bránu záhuby (kāma, krodha, lobha) a stanoví Písmo (śāstra) jako spolehlivé měřítko jednání.',
    parts: [
      { slug: 'kapitola-16/01-verse-01-06', sectionTitle: 'I. Verše 16.1–16.6 (Dvacet šest ctností božské povahy)' },
      { slug: 'kapitola-16/02-verse-07-18', sectionTitle: 'II. Verše 16.7–16.18 (Psychologický portrét démonské povahy)' },
      { slug: 'kapitola-16/03-verse-19-24', sectionTitle: 'III. Verše 16.19–16.24 (Trojí brána záhuby a měřítko Písma)' },
    ],
  },
  {
    id: 'kapitola-17',
    pdf: 'bhagavadgita-kapitola-17.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'सप्तदशोऽध्यायः · श्रद्धात्रयविभागयोगः — 17. kapitola: Śraddhātrayavibhāgayoga',
    subtitle: 'Kompletní studijní edice celé 17. kapitoly (verše 17.1–17.28)',
    footerLeft: 'Bhagavadgítá 17. kapitola (Śraddhātrayavibhāgayoga) — sankara.cz',
    intro:
      'Sedmnáctá kapitola Bhagavadgíty (Śraddhātrayavibhāgayoga) rozlišuje trojí přirozenou víru člověka (sāttvickou, rājasickou a tāmasickou), promítá působení tří gun do každodenní stravy, oběti, trojí kázně těla, řeči a mysli (tapas) i způsobu darování (dāna) a vrcholí výkladem posvátného trojího označení Brahman — Oṃ Tat Sat.',
    parts: [
      { slug: 'kapitola-17/01-verse-01-10', sectionTitle: 'I. Verše 17.1–17.10 (Trojí víra a rozlišení tří druhů stravy)' },
      { slug: 'kapitola-17/02-verse-11-19', sectionTitle: 'II. Verše 17.11–17.19 (Trojí oběť a kázeň těla, řeči a mysli)' },
      { slug: 'kapitola-17/03-verse-20-28', sectionTitle: 'III. Verše 17.20–17.28 (Trojí darování a posvátné Oṃ Tat Sat)' },
    ],
  },
  {
    id: 'kapitola-18',
    pdf: 'bhagavadgita-kapitola-18.pdf',
    eyebrow: 'Šrímad Bhagavadgítá se Šankarovým komentářem (Śāṅkara-bhāṣya)',
    title: 'अष्टादशोऽध्यायः · मोक्षसंन्यासयोगः — 18. kapitola: Mokṣasaṃnyāsayoga',
    subtitle: 'Kompletní studijní edice celé 18. kapitoly (verše 18.1–18.78)',
    footerLeft: 'Bhagavadgítá 18. kapitola (Mokṣasaṃnyāsayoga) — sankara.cz',
    intro:
      'Osmnáctá kapitola Bhagavadgíty (Mokṣasaṃnyāsayoga) představuje velkou syntézu celého spisu: rozlišuje saṃnyāsu a tyāgu, odhaluje pět příčin činu, třídí poznání, čin, konatele, intelekt, vytrvalost i štěstí podle tří gun, vykládá vrchol cesty poznání (parā jñāna-niṣṭhā, 18.49–55) i korunní výrok sarvadharmān parityajya (18.66) a uzavírá celou Gítu Ardžunovým osvobozujícím zvoláním naṣṭo mohaḥ smṛtir labdhā.',
    parts: [
      { slug: 'kapitola-18/01-verse-01-12', sectionTitle: 'I. Verše 18.1–18.12 (Saṃnyāsa, tyāga a trojí zřeknutí)' },
      { slug: 'kapitola-18/02-verse-13-18', sectionTitle: 'II. Verše 18.13–18.18 (Pět příčin činu a nekonatelství Já)' },
      { slug: 'kapitola-18/03-verse-19-28', sectionTitle: 'III. Verše 18.19–18.28 (Trojí poznání, čin a konatel)' },
      { slug: 'kapitola-18/04-verse-29-40', sectionTitle: 'IV. Verše 18.29–18.40 (Trojí intelekt, vytrvalost a štěstí)' },
      { slug: 'kapitola-18/05-verse-41-48', sectionTitle: 'V. Verše 18.41–18.48 (Přirozené povinnosti jako uctívání Pána)' },
      { slug: 'kapitola-18/06-verse-49-58', sectionTitle: 'VI. Verše 18.49–18.58 (Vrchol poznání — parā jñāna-niṣṭhā)' },
      { slug: 'kapitola-18/07-verse-59-66', sectionTitle: 'VII. Verše 18.59–18.66 (Pán v srdci bytostí a závěrečné útočiště)' },
      { slug: 'kapitola-18/08-verse-67-78', sectionTitle: 'VIII. Verše 18.67–18.78 (Předávání učení, naṣṭo mohaḥ a epilog)' },
    ],
  },
  {
    id: 'atmabodha',
    pdf: 'atmabodha.pdf',
    eyebrow: 'Ádi Šankaráčárja · Prakaraṇa-grantha advaita-védánty',
    title: 'आत्मबोधः · Átmabódha (Probuzení k Já)',
    subtitle: 'Kompletní studijní edice všech 68 veršů — Mūla (dévanágarí a IAST), doslovný český překlad, význam slov s etymologií a filosofický popis',
    footerLeft: 'Átmabódha (Probuzení k Já) — sankara.cz',
    intro:
      'Spis Ātmabodha („Probuzení k Já“) patří mezi nejvýznamnější úvodní pojednání (prakaraṇa-grantha) klasické advaita-védánty připisovaná Ádi Šankaráčárjovi. V šedesáti osmi verších v metru anuṣṭubh systematicky provádí hledajícího od duchovní zralosti (adhikāra) a poznání (jñāna) přes analýzu tří těl, pěti obalů (pañcakośa) a mylného přenosu (adhyāsa) až k meditaci Ahaṃ brahmāsmi, osvobození zaživa (jīvanmukti) a rozpoznání všudypřítomného nedvojného Brahman.',
    parts: [
      { slug: 'atmabodha/01-verse-01-10', sectionTitle: 'I. Verše 1–10 (Adhikāra, poznání a povaha zdání)' },
      { slug: 'atmabodha/02-verse-11-20', sectionTitle: 'II. Verše 11–20 (Tři těla, pět obalů a královský Svědek)' },
      { slug: 'atmabodha/03-verse-21-30', sectionTitle: 'III. Verše 21–30 (Adhyāsa, hluboký spánek, provaz a had, neti neti)' },
      { slug: 'atmabodha/04-verse-31-40', sectionTitle: 'IV. Verše 31–40 (Meditace Ahaṃ brahmāsmi a nididhyāsana)' },
      { slug: 'atmabodha/05-verse-41-50', sectionTitle: 'V. Verše 41–50 (Oheň poznání, zrak poznání a jīvanmukti)' },
      { slug: 'atmabodha/06-verse-51-60', sectionTitle: 'VI. Verše 51–60 (Lampa v nádobě, videhamukti a definice Brahman)' },
      { slug: 'atmabodha/07-verse-61-68', sectionTitle: 'VII. Verše 61–68 (Světlo všech světel, fata morgána a svātma-tīrtha)' },
    ],
  },
  {
    id: 'tattvabodha',
    pdf: 'tattvabodha.pdf',
    eyebrow: 'Ádi Šankaráčárja · Prakaraṇa-grantha advaita-védánty',
    title: 'तत्त्वबोधः · Tattvabódha (Poznání pravdy)',
    subtitle: 'Kompletní studijní edice všech 40 oddílů — Mūla (dévanágarí a IAST), doslovný český překlad, význam slov s etymologií a filosofický popis',
    footerLeft: 'Tattvabódha (Poznání pravdy) — sankara.cz',
    intro:
      'Spis Tattvabodha („Poznání pravdy“) je nejproslulejším úvodním katechismem (prakaraṇa-grantha) klasické advaita-védánty připisovaným Ádi Šankaráčárjovi. Formou jasných otázek a odpovědí ve čtyřiceti oddílech provází hledajícího celým pojmovým systémem nedvojné filosofie — od čtveré přípravy (sādhana-catuṣṭaya), tří těl, tří stavů a pěti obalů (pañca-kośa) přes kosmologii (pañcīkaraṇa) a velký výrok Tat tvam asi až k osvobození zaživa (jīvanmukti) a nauce o třech druzích karmy — doplněným o význam klíčových sanskrtských slov a jejich etymologii.',
    parts: [
      { slug: 'tattvabodha/01-uvod-a-sadhana-catustaya', sectionTitle: 'I. Oddíly 1–6 (Úvod a čtverá příprava — Sādhana-catuṣṭaya)' },
      { slug: 'tattvabodha/02-tri-tela-a-tri-stavy', sectionTitle: 'II. Oddíly 7–12 (Já, tři těla a tři stavy vědomí)' },
      { slug: 'tattvabodha/03-pet-obalu-a-sat-cit-ananda', sectionTitle: 'III. Oddíly 13–18 (Pět obalů a podstata Já — Sat-cit-ānanda)' },
      { slug: 'tattvabodha/04-stvoreni-vesmiru-a-pancikarana', sectionTitle: 'IV. Oddíly 19–25 (Kosmologie, Māyā a Pañcīkaraṇa)' },
      { slug: 'tattvabodha/05-jednota-jivy-a-isvary-tat-tvam-asi', sectionTitle: 'V. Oddíly 26–30 (Velký výrok Tat tvam asi)' },
      { slug: 'tattvabodha/06-jivanmukta-a-tri-druhy-karmy', sectionTitle: 'VI. Oddíly 31–36 (Jīvanmukta a tři druhy karmy)' },
      { slug: 'tattvabodha/07-vyvrcholeni-poznani-a-phala-sruti', sectionTitle: 'VII. Oddíly 37–40 (Videhamukti, nezávislost na místě a závěr)' },
    ],
  },
  {
    id: 'vivekacudamani-01',
    pdf: 'vivekacudamani-cast-01.pdf',
    eyebrow: 'Ádi Šankaráčárja · Vivekacūḍāmaṇi · 1. část',
    title: 'विवेकचूडामणिः · Vivekačúdámani — 1. část (Verše 1–107)',
    subtitle: 'Adhikāra, sādhana-catuṣṭaya, definice bhakti, setkání s učitelem a rozbor hrubého i jemného těla (FORMÁT 4 s etymologií slov)',
    footerLeft: 'Vivekačúdámani — 1. část (verše 1–107) — sankara.cz',
    intro:
      'První část spisu Vivekacūḍāmaṇi („Korunní klenot rozlišování“, verše 1–107) otevírá dílo poklonou Sadguruovi, vyzdvihuje vzácnost lidského zrození (durlabhaṃ trayam evaitat), vymezuje čtverou přípravu (sādhana-catuṣṭaya) i advaitovou definici oddanosti (bhakti), zachycuje dramatické setkání žáka s učitelem a přechází k rozboru hrubého těla, nebezpečí pěti smyslů a stavby jemného těla.',
    parts: [
      { slug: 'vivekacudamani/cast-01/01-verse-001-018', sectionTitle: 'I. Verše 1–18 (Maṅgalācaraṇa a vzácnost lidského zrození)' },
      { slug: 'vivekacudamani/cast-01/02-verse-019-036', sectionTitle: 'II. Verše 19–36 (Sādhana-catuṣṭaya a definice bhakti)' },
      { slug: 'vivekacudamani/cast-01/03-verse-037-054', sectionTitle: 'III. Verše 37–54 (Setkání s učitelem a sedm otázek žáka)' },
      { slug: 'vivekacudamani/cast-01/04-verse-055-071', sectionTitle: 'IV. Verše 55–71 (Vlastní vhled nad prázdnou učeností)' },
      { slug: 'vivekacudamani/cast-01/05-verse-072-089', sectionTitle: 'V. Verše 72–89 (Hrubé tělo a nebezpečí pěti smyslů)' },
      { slug: 'vivekacudamani/cast-01/06-verse-090-107', sectionTitle: 'VI. Verše 90–107 (Jemné tělo a vnitřní nástroj)' },
    ],
  },
  {
    id: 'vivekacudamani-02',
    pdf: 'vivekacudamani-cast-02.pdf',
    eyebrow: 'Ádi Šankaráčárja · Vivekacūḍāmaṇi · 2. část',
    title: 'विवेकचूडामणिः · Vivekačúdámani — 2. část (Verše 108–212)',
    subtitle: 'Māyā, tři guny, sebezářivý Ātman, adhyāsa a podrobný rozbor všech pěti obalů Já (FORMÁT 4 s etymologií slov)',
    footerLeft: 'Vivekačúdámani — 2. část (verše 108–212) — sankara.cz',
    intro:
      'Druhá část spisu Vivekacūḍāmaṇi (verše 108–212) objasňuje povahu kosmické iluze (Māyā) a jejích tří gun, vyjevuje sebezářivého Svědka (Ātman), odhaluje mylný přenos (adhyāsa) a postupně rozebírá všech pět obalů (pañca-kośa) včetně slavné pasáže o mysli coby jediné příčině pout i osvobození.',
    parts: [
      { slug: 'vivekacudamani/cast-02/01-verse-108-124', sectionTitle: 'I. Verše 108–124 (Māyā, tři guny a příčinné tělo)' },
      { slug: 'vivekacudamani/cast-02/02-verse-125-141', sectionTitle: 'II. Verše 125–141 (Sebezářivý Ātman a Adhyāsa)' },
      { slug: 'vivekacudamani/cast-02/03-verse-142-164', sectionTitle: 'III. Verše 142–164 (Odmítnutí tělesnosti a Annamaya-kośa)' },
      { slug: 'vivekacudamani/cast-02/04-verse-165-183', sectionTitle: 'IV. Verše 165–183 (Prāṇamaya a Manomaya-kośa)' },
      { slug: 'vivekacudamani/cast-02/05-verse-184-199', sectionTitle: 'V. Verše 184–199 (Vijñānamaya-kośa a odraz Vědomí)' },
      { slug: 'vivekacudamani/cast-02/06-verse-200-212', sectionTitle: 'VI. Verše 200–212 (Hranice intelektu a Ānandamaya-kośa)' },
    ],
  },
  {
    id: 'vivekacudamani-03',
    pdf: 'vivekacudamani-cast-03.pdf',
    eyebrow: 'Ádi Šankaráčárja · Vivekacūḍāmaṇi · 3. část',
    title: 'विवेकचूडामणिः · Vivekačúdámani — 3. část (Verše 213–315)',
    subtitle: 'Vyvrácení prázdnoty, podstata Brahman, rozbor Tat tvam asi, zánik trojích vāsan a vykořenění ahaṅkāry',
    footerLeft: 'Vivekačúdámani — 3. část (verše 213–315) — sankara.cz',
    intro:
      'Třetí část spisu Vivekacūḍāmaṇi (verše 213–315) tvoří filosofické jádro celého díla: vyvrací obavu z nicoty (śūnya-vāda), definuje nedvojné Brahman, podává mistrovský rozbor velkého výroku Tat tvam asi (bhāga-tyāga-lakṣaṇā) a vede studenta k vykořenění trojích sklonů (vāsanā) i samotného egoismu (ahaṅkāra).',
    parts: [
      { slug: 'vivekacudamani/cast-03/01-verse-213-229', sectionTitle: 'I. Verše 213–229 (Vyvrácení prázdnoty a podstata Brahman)' },
      { slug: 'vivekacudamani/cast-03/02-verse-230-246', sectionTitle: 'II. Verše 230–246 (Nedvojné Brahman a úvod k Tat tvam asi)' },
      { slug: 'vivekacudamani/cast-03/03-verse-247-264', sectionTitle: 'III. Verše 247–264 (Bhāga-tyāga-lakṣaṇā a Tat tvam asi)' },
      { slug: 'vivekacudamani/cast-03/04-verse-265-281', sectionTitle: 'IV. Verše 265–281 (Zánik trojích vāsan)' },
      { slug: 'vivekacudamani/cast-03/05-verse-282-298', sectionTitle: 'V. Verše 282–298 (Vykořenění ahaṅkāry)' },
      { slug: 'vivekacudamani/cast-03/06-verse-299-315', sectionTitle: 'VI. Verše 299–315 (Vítězství nad egoismem)' },
    ],
  },
  {
    id: 'vivekacudamani-04',
    pdf: 'vivekacudamani-cast-04.pdf',
    eyebrow: 'Ádi Šankaráčárja · Vivekacūḍāmaṇi · 4. část',
    title: 'विवेकचूडामणिः · Vivekačúdámani — 4. část (Verše 316–415)',
    subtitle: 'Varování před pramādou, rozjímání (nididhyāsana), nirvikalpa-samādhi a praxe Ahaṃ brahmāsmi',
    footerLeft: 'Vivekačúdámani — 4. část (verše 316–415) — sankara.cz',
    intro:
      'Čtvrtá část spisu Vivekacūḍāmaṇi (verše 316–415) spojuje naléhavé varování před nepozorností (pramādo vai mṛtyuḥ) s praktickým návodem k soustředěnému rozjímání (nididhyāsana), spočinutí v nirvikalpa-samādhi, pochopení vācārambhaṇy a bezprostřednímu zakoušení Ahaṃ brahmāsmi.',
    parts: [
      { slug: 'vivekacudamani/cast-04/01-verse-316-332', sectionTitle: 'I. Verše 316–332 (Varování před nepozorností — Pramāda)' },
      { slug: 'vivekacudamani/cast-04/02-verse-333-349', sectionTitle: 'II. Verše 333–349 (Bdělost a rozpuštění klamu)' },
      { slug: 'vivekacudamani/cast-04/03-verse-350-366', sectionTitle: 'III. Verše 350–366 (Nirvikalpa-samādhi a ztišení mysli)' },
      { slug: 'vivekacudamani/cast-04/04-verse-367-382', sectionTitle: 'IV. Verše 367–382 (Vācārambhaṇa a prostor v džbánu)' },
      { slug: 'vivekacudamani/cast-04/05-verse-383-399', sectionTitle: 'V. Verše 383–399 (Brahmābhyāsa a Ahaṃ brahmāsmi)' },
      { slug: 'vivekacudamani/cast-04/06-verse-400-415', sectionTitle: 'VI. Verše 400–415 (Svoboda od pochybností a přímý vhled)' },
    ],
  },
  {
    id: 'vivekacudamani-05',
    pdf: 'vivekacudamani-cast-05.pdf',
    eyebrow: 'Ádi Šankaráčárja · Vivekacūḍāmaṇi · 5. část',
    title: 'विवेकचूडामणिः · Vivekačúdámani — 5. část (Verše 416–496)',
    subtitle: 'Znaky osvobozeného zaživa (jīvanmukta), hluboká rozprava o prārabdha-karmě a probuzení ze samādhi',
    footerLeft: 'Vivekačúdámani — 5. část (verše 416–496) — sankara.cz',
    intro:
      'Pátá část spisu Vivekacūḍāmaṇi (verše 416–496) vykresluje portrét osvobozeného zaživa (jīvanmukta), rozebírá nauku o prārabdha-karmě z hlediska nejvyšší pravdy (probuzení ze sna, vystřelený šíp) a vrcholí vstupem žáka do nirvikalpa-samādhi a jeho prvním radostným zvoláním po probuzení.',
    parts: [
      { slug: 'vivekacudamani/cast-05/01-verse-416-432', sectionTitle: 'I. Verše 416–432 (Znaky osvobozeného zaživa — Jīvanmukta)' },
      { slug: 'vivekacudamani/cast-05/02-verse-433-448', sectionTitle: 'II. Verše 433–448 (Svoboda od dvojnosti a počátek prārabdhy)' },
      { slug: 'vivekacudamani/cast-05/03-verse-449-464', sectionTitle: 'III. Verše 449–464 (Prārabdha-karma z pohledu nejvyšší pravdy)' },
      { slug: 'vivekacudamani/cast-05/04-verse-465-480', sectionTitle: 'IV. Verše 465–480 (Neposkvrněnost Brahman a konec iluze)' },
      { slug: 'vivekacudamani/cast-05/05-verse-481-496', sectionTitle: 'V. Verše 481–496 (Probuzení ze samādhi a počátek hymnu)' },
    ],
  },
  {
    id: 'vivekacudamani-06',
    pdf: 'vivekacudamani-cast-06.pdf',
    eyebrow: 'Ádi Šankaráčárja · Vivekacūḍāmaṇi · 6. část',
    title: 'विवेकचूडामणिः · Vivekačúdámani — 6. část (Verše 497–580)',
    subtitle: 'Radostný hymnus probuzeného žáka, svobodný život mudrce, videhamukti, závěrečné rozloučení a phala-śruti',
    footerLeft: 'Vivekačúdámani — 6. část (verše 497–580) — sankara.cz',
    intro:
      'Šestá a závěrečná část spisu Vivekacūḍāmaṇi (verše 497–580) přináší pokračování vítězného hymnu probuzeného žáka, radostnou odpověď gurua, poetické líčení svobodného života jīvanmukty i beztělesného osvobození (videhamukti), tiché rozloučení mistra se žákem a závěrečné požehnání (phala-śruti).',
    parts: [
      { slug: 'vivekacudamani/cast-06/01-verse-497-513', sectionTitle: 'I. Verše 497–513 (Radostný hymnus probuzeného žáka)' },
      { slug: 'vivekacudamani/cast-06/02-verse-514-530', sectionTitle: 'II. Verše 514–530 (Vyvrcholení hymnu a odpověď učitele)' },
      { slug: 'vivekacudamani/cast-06/03-verse-531-547', sectionTitle: 'III. Verše 531–547 (Svobodný život jīvanmukty)' },
      { slug: 'vivekacudamani/cast-06/04-verse-548-564', sectionTitle: 'IV. Verše 548–564 (Beztělesná svoboda — Videhamukti)' },
      { slug: 'vivekacudamani/cast-06/05-verse-565-580', sectionTitle: 'V. Verše 565–580 (Rozloučení, Phala-śruti a kolofon)' },
    ],
  },
  {
    id: 'aparoksanubhuti',
    pdf: 'aparoksanubhuti.pdf',
    eyebrow: 'Ádi Šankaráčárja · Prakaraṇa-grantha advaita-védánty',
    title: 'अपरोक्षानुभूतिः · Aparokṣānubhūti (Bezprostřední zakoušení Skutečnosti)',
    subtitle: 'Kompletní studijní edice všech 144 veršů — Mūla (dévanágarí a IAST), doslovný český překlad, význam slov s etymologií a filosofický popis',
    footerLeft: 'Aparokṣānubhūti (Bezprostřední zakoušení Skutečnosti) — sankara.cz',
    intro:
      'Spis Aparokṣānubhūti („Bezprostřední zakoušení Skutečnosti“) patří k nejprůzračnějším traktátům (prakaraṇa-grantha) Ádi Šankaráčárji. Ve 144 verších vede hledajícího od čtveré přípravy (sādhana-catuṣṭaya) a přímého zkoumání Já (vicāra) přes vyvrácení ztotožnění s tělem, odhalení klamu promítání (adhyāsa) a nekompromisní rozbor prārabdha-karmy až k patnácti stupňům védántské jógy (Pañcadaśāṅga-yoga), která převádí tradiční jógu přímo do kontemplace nedvojného Brahman.',
    parts: [
      { slug: 'aparoksanubhuti/01-verse-001-018', sectionTitle: 'I. Verše 1–18 (Příprava a zkoumání Vicāra)' },
      { slug: 'aparoksanubhuti/02-verse-019-036', sectionTitle: 'II. Verše 19–36 (Odmítnutí ztotožnění s tělem)' },
      { slug: 'aparoksanubhuti/03-verse-037-054', sectionTitle: 'III. Verše 37–54 (Jednota Ātmanu a Brahman)' },
      { slug: 'aparoksanubhuti/04-verse-055-072', sectionTitle: 'IV. Verše 55–72 (Klam promítání — Adhyāsa)' },
      { slug: 'aparoksanubhuti/05-verse-073-090', sectionTitle: 'V. Verše 73–90 (Jednota příčiny a účinku)' },
      { slug: 'aparoksanubhuti/06-verse-091-108', sectionTitle: 'VI. Verše 91–108 (Prārabdha a Pañcadaśāṅga-yoga I)' },
      { slug: 'aparoksanubhuti/07-verse-109-126', sectionTitle: 'VII. Verše 109–126 (Pañcadaśāṅga-yoga II)' },
      { slug: 'aparoksanubhuti/08-verse-127-144', sectionTitle: 'VIII. Verše 127–144 (Samādhi, jednota jógy a závěr)' },
    ],
  },
  {
    id: 'brahmasutra-adhyasa',
    pdf: 'brahmasutra-adhyasa-bhasya.pdf',
    eyebrow: 'Brahmasūtra-śāṅkara-bhāṣya · Úvodní pojednání',
    title: 'अध्यासभाष्यम् · Adhyāsa-bhāṣya',
    subtitle: 'Úvodní pojednání Ádi Šankaráčárji k Brahmasútrám — kompletní studijní edice (8 oddílů v čtyřbodovém formátu)',
    footerLeft: 'Brahmasútra — Úvod: Adhyāsa-bhāṣya — sankara.cz',
    intro:
      'Adhyāsa-bhāṣya tvoří slavný filosofický práh velkého komentáře Ádi Šankaráčárji k Brahmasútrám (Śārīraka-mīmāṃsā). V osmi souvislých oddílech Šankara odhaluje absolutní protiklad mezi vědomým subjektem (viṣayī) a poznávaným objektem (viṣaya), definuje mylný přenos (adhyāsa) coby podstatu nevědomosti (avidyā), vysvětluje působení prostředků poznání i Písma v oblasti zkušenosti a vymezuje jediný cíl všech Upanišad: poznání nedvojné jednoty Já (ātmaikatva-vidyā).',
    parts: [
      { slug: 'brahmasutra/00-adhyasa-bhasya', sectionTitle: 'Úvodní pojednání k Brahmasútrám (Adhyāsa-bhāṣya I–VIII)' },
    ],
  },
  {
    id: 'brahmasutra-adhyaya-01',
    pdf: 'brahmasutra-adhyaya-01.pdf',
    eyebrow: 'Brahmasūtra-śāṅkara-bhāṣya · 1. Adhyāya',
    title: 'प्रथमोऽध्यायः · समन्वयाध्यायः — 1. Adhyāya: Samanvaya-adhyāya',
    subtitle: 'Kompletní studijní edice celé 1. Adhyāyi Brahmasúter (všechny 4 pády · 134 súter v čtyřbodovém formátu)',
    footerLeft: 'Brahmasútra — 1. Adhyāya (Samanvaya-adhyāya) — sankara.cz',
    intro:
      'První kniha Brahmasúter (Samanvaya-adhyāya) systematicky dokazuje ve 134 sútrách rozdělených do čtyř pádů, že všechny hlavní výroky Upanišad (vedānta-vākyāni) se harmonicky sbíhají (samanvaya) v jediném nejvyšším základu skutečnosti — v nedvojném, vědomém Brahman, které je současně působící i látkovou příčinou celého vesmíru (abhinna-nimitta-upādāna-kāraṇa).',
    parts: [
      { slug: 'brahmasutra/adhyaya-01/01-pada-1-sutry-01-04', sectionTitle: '1. Páda · Oddíl I: Catuḥsūtrī (Sútry 1.1.1–1.1.4)' },
      { slug: 'brahmasutra/adhyaya-01/02-pada-1-sutry-05-19', sectionTitle: '1. Páda · Oddíl II: Īkṣati a Ānandamaya (Sútry 1.1.5–1.1.19)' },
      { slug: 'brahmasutra/adhyaya-01/03-pada-1-sutry-20-31', sectionTitle: '1. Páda · Oddíl III: Antara, Ākāśa, Prāṇa, Jyotis a Pratardana (Sútry 1.1.20–1.1.31)' },
      { slug: 'brahmasutra/adhyaya-01/04-pada-2-sutry-01-12', sectionTitle: '2. Páda · Oddíl IV: Śāṇḍilya, Attṛ a Guhāpraviṣṭa (Sútry 1.2.1–1.2.12)' },
      { slug: 'brahmasutra/adhyaya-01/05-pada-2-sutry-13-23', sectionTitle: '2. Páda · Oddíl V: Upakosala, Antaryāmin a Adṛśyatva (Sútry 1.2.13–1.2.23)' },
      { slug: 'brahmasutra/adhyaya-01/06-pada-2-sutry-24-32', sectionTitle: '2. Páda · Oddíl VI: Vaiśvānarādhikaraṇa (Sútry 1.2.24–1.2.32)' },
      { slug: 'brahmasutra/adhyaya-01/07-pada-3-sutry-01-13', sectionTitle: '3. Páda · Oddíl VII: Dyubhvādi, Bhūman, Akṣara a Oṃ (Sútry 1.3.1–1.3.13)' },
      { slug: 'brahmasutra/adhyaya-01/08-pada-3-sutry-14-25', sectionTitle: '3. Páda · Oddíl VIII: Dahara, Anukṛti a Pramita (Sútry 1.3.14–1.3.25)' },
      { slug: 'brahmasutra/adhyaya-01/09-pada-3-sutry-26-43', sectionTitle: '3. Páda · Oddíl IX: Devatā, Apaśūdra, Kampana, Jyotis a Suṣupti (Sútry 1.3.26–1.3.43)' },
      { slug: 'brahmasutra/adhyaya-01/10-pada-4-sutry-01-13', sectionTitle: '4. Páda · Oddíl X: Ānumānika, Camasa a Saṅkhyopasaṅgraha (Sútry 1.4.1–1.4.13)' },
      { slug: 'brahmasutra/adhyaya-01/11-pada-4-sutry-14-22', sectionTitle: '4. Páda · Oddíl XI: Kāraṇatva, Balāki a Maitréjí (Sútry 1.4.14–1.4.22)' },
      { slug: 'brahmasutra/adhyaya-01/12-pada-4-sutry-23-28', sectionTitle: '4. Páda · Oddíl XII: Prakṛtyadhikaraṇa a závěr 1. Adhyāyi (Sútry 1.4.23–1.4.28)' },
    ],
  },
  {
    id: 'brahmasutra-adhyaya-02',
    pdf: 'brahmasutra-adhyaya-02.pdf',
    eyebrow: 'Brahmasūtra-śāṅkara-bhāṣya · 2. Adhyāya',
    title: 'द्वितीयोऽध्यायः · अविरोधाध्यायः — 2. Adhyāya: Avirodha-adhyāya',
    subtitle: 'Kompletní studijní edice celé 2. Adhyāyi Brahmasúter (všechny 4 pády · 157 súter v čtyřbodovém formátu)',
    footerLeft: 'Brahmasútra — 2. Adhyāya (Avirodha-adhyāya) — sankara.cz',
    intro:
      'Druhá kniha Brahmasúter (Avirodha-adhyāya) ve 157 sútrách rozdělených do čtyř pádů prokazuje bezrozpornost advaita-védánty vůči smṛti i rozumu (Ārambhaṇādhikaraṇa, tarkāpratiṣṭhāna, līlākaivalya), vede v Tarkapádě filosofický dialog s ostatními indickými školami (Sāṅkhya, Vaiśeṣika, buddhismus, džinismus, Pāśupata, Pāñcarātra) a objasňuje vznik pěti živlů, věčnou přirozenost jīvy (takṣā, ābhāsa eva ca), smyslových orgánů, hlavního prāṇy a trojitého míšení živlů (trivṛtkaraṇa).',
    parts: [
      { slug: 'brahmasutra/adhyaya-02/01-pada-1-sutry-01-13', sectionTitle: '1. Páda · Oddíl I: Smṛti, Yoga, Vilakṣaṇatva a Tarkāpratiṣṭhāna (Sútry 2.1.1–2.1.13)' },
      { slug: 'brahmasutra/adhyaya-02/02-pada-1-sutry-14-25', sectionTitle: '1. Páda · Oddíl II: Ārambhaṇādhikaraṇa a Itaravyapadeśa (Sútry 2.1.14–2.1.25)' },
      { slug: 'brahmasutra/adhyaya-02/03-pada-1-sutry-26-37', sectionTitle: '1. Páda · Oddíl III: Kṛtsnaprasakti, Līlākaivalya a Vaiṣamyanairghṛṇya (Sútry 2.1.26–2.1.37)' },
      { slug: 'brahmasutra/adhyaya-02/04-pada-2-sutry-01-17', sectionTitle: '2. Páda (Tarkapāda) · Oddíl IV: Sāṅkhya a Vaiśeṣika (Sútry 2.2.1–2.2.17)' },
      { slug: 'brahmasutra/adhyaya-02/05-pada-2-sutry-18-32', sectionTitle: '2. Páda (Tarkapāda) · Oddíl V: Buddhistické školy (Sútry 2.2.18–2.2.32)' },
      { slug: 'brahmasutra/adhyaya-02/06-pada-2-sutry-33-45', sectionTitle: '2. Páda (Tarkapāda) · Oddíl VI: Džinismus, Pāśupata a Pāñcarātra (Sútry 2.2.33–2.2.45)' },
      { slug: 'brahmasutra/adhyaya-02/07-pada-3-sutry-01-18', sectionTitle: '3. Páda · Oddíl VII: Původ živlů a věčnost jīvy (Sútry 2.3.1–2.3.18)' },
      { slug: 'brahmasutra/adhyaya-02/08-pada-3-sutry-19-39', sectionTitle: '3. Páda · Oddíl VIII: Upādhi intelektu a konatelství kartṛtva (Sútry 2.3.19–2.3.39)' },
      { slug: 'brahmasutra/adhyaya-02/09-pada-3-sutry-40-53', sectionTitle: '3. Páda · Oddíl IX: Příměr tesaře a jīva jako odraz ābhāsa (Sútry 2.3.40–2.3.53)' },
      { slug: 'brahmasutra/adhyaya-02/10-pada-4-sutry-01-13', sectionTitle: '4. Páda · Oddíl X: Smysly a hlavní prāṇa (Sútry 2.4.1–2.4.13)' },
      { slug: 'brahmasutra/adhyaya-02/11-pada-4-sutry-14-22', sectionTitle: '4. Páda · Oddíl XI: Božstva smyslů, trivṛtkaraṇa a závěr 2. Adhyāyi (Sútry 2.4.14–2.4.22)' },
    ],
  },
  {
    id: 'brahmasutra-adhyaya-03',
    pdf: 'brahmasutra-adhyaya-03.pdf',
    eyebrow: 'Brahmasūtra-śāṅkara-bhāṣya · 3. Adhyāya',
    title: 'तृतीयोऽध्यायः · साधनाध्यायः — 3. Adhyāya: Sādhana-adhyāya',
    subtitle: 'Kompletní studijní edice celé 3. Adhyāyi Brahmasúter (všechny 4 pády · 186 súter v čtyřbodovém formátu)',
    footerLeft: 'Brahmasútra — 3. Adhyāya (Sādhana-adhyāya) — sankara.cz',
    intro:
      'Třetí kniha Brahmasúter (Sādhana-adhyāya) ve 186 sútrách rozdělených do čtyř pádů vykládá cestu a prostředky vedoucí k přímému poznání nedvojného Brahman: pěstuje odpoutanost skrze analýzu koloběhu saṃsāry a pañcāgnividyi (1. páda), osvětluje povahu snu (māyāmātra), hlubokého spánku, bezpřívlastkového nirguṇa Brahman (neti neti) i úlohu Īśvary jako dárce plodů činů (2. páda), sjednocuje meditační nauky (vidyā) napříč Upanišadami a vyvrací materialismus (3. páda) a v 4. pádě prokazuje nezávislost osvobozujícího poznání na obřadech (Puruṣārtha), hodnotu vnitřní kázně (śama-dama), stupně pāṇḍitya–bālya–mauna i nedělitelnost konečného osvobození.',
    parts: [
      { slug: 'brahmasutra/adhyaya-03/01-pada-1-sutry-01-11', sectionTitle: '1. Páda · Oddíl I: Pañcāgnividyā a zbytek karmy anuśaya (Sútry 3.1.1–3.1.11)' },
      { slug: 'brahmasutra/adhyaya-03/02-pada-1-sutry-12-27', sectionTitle: '1. Páda · Oddíl II: Aniṣṭādikārin, sestup duše a nový zrod (Sútry 3.1.12–3.1.27)' },
      { slug: 'brahmasutra/adhyaya-03/03-pada-2-sutry-01-10', sectionTitle: '2. Páda · Oddíl III: Sen (māyāmātra), hluboký spánek a mdloba (Sútry 3.2.1–3.2.10)' },
      { slug: 'brahmasutra/adhyaya-03/04-pada-2-sutry-11-26', sectionTitle: '2. Páda · Oddíl IV: Ubhayaliṅgādhikaraṇa a výklad neti neti (Sútry 3.2.11–3.2.26)' },
      { slug: 'brahmasutra/adhyaya-03/05-pada-2-sutry-27-41', sectionTitle: '2. Páda · Oddíl V: Beztvarost Brahman a Īśvara jako dárce plodů (Sútry 3.2.27–3.2.41)' },
      { slug: 'brahmasutra/adhyaya-03/06-pada-3-sutry-01-17', sectionTitle: '3. Páda · Oddíl VI: Jednota meditací a syntéza atributů (Sútry 3.3.1–3.3.17)' },
      { slug: 'brahmasutra/adhyaya-03/07-pada-3-sutry-18-33', sectionTitle: '3. Páda · Oddíl VII: Sāmparāya, Yāvadadhikāra a Akṣaradhi (Sútry 3.3.18–3.3.33)' },
      { slug: 'brahmasutra/adhyaya-03/08-pada-3-sutry-34-52', sectionTitle: '3. Páda · Oddíl VIII: Antaratva, Vyatihāra, Kāmādi a Liṅgabhūyastva (Sútry 3.3.34–3.3.52)' },
      { slug: 'brahmasutra/adhyaya-03/09-pada-3-sutry-53-66', sectionTitle: '3. Páda · Oddíl IX: Vyvrácení čárvákovského materialismu a svoboda volby meditací (Sútry 3.3.53–3.3.66)' },
      { slug: 'brahmasutra/adhyaya-03/10-pada-4-sutry-01-20', sectionTitle: '4. Páda · Oddíl X: Puruṣārthādhikaraṇa a védské oprávnění saṃnyāsy (Sútry 3.4.1–3.4.20)' },
      { slug: 'brahmasutra/adhyaya-03/11-pada-4-sutry-21-39', sectionTitle: '4. Páda · Oddíl XI: Pomocná role činů, vnitřní kázeň śama-dama a Vidhura (Sútry 3.4.21–3.4.39)' },
      { slug: 'brahmasutra/adhyaya-03/12-pada-4-sutry-40-52', sectionTitle: '4. Páda · Oddíl XII: Pāṇḍitya–bālya–mauna, Aihika a závěr 3. Adhyāyi (Sútry 3.4.40–3.4.52)' },
    ],
  },
  {
    id: 'brahmasutra-adhyaya-04',
    pdf: 'brahmasutra-adhyaya-04.pdf',
    eyebrow: 'Brahmasūtra-śāṅkara-bhāṣya · 4. Adhyāya',
    title: 'चतुर्थोऽध्यायः · फलाध्यायः — 4. Adhyāya: Phala-adhyāya',
    subtitle: 'Kompletní studijní edice závěrečné 4. Adhyāyi Brahmasúter (všechny 4 pády · 78 súter v čtyřbodovém formátu)',
    footerLeft: 'Brahmasútra — 4. Adhyāya (Phala-adhyāya) — sankara.cz',
    intro:
      'Čtvrtá, závěrečná kniha Brahmasúter (Phala-adhyāya) v 78 sútrách rozdělených do čtyř pádů korunuje celé Brahmasūtra-śāṅkara-bhāṣya (555 súter): objasňuje opakování meditace (āvṛtti), zničení minulé i budoucí karmy poznáním a doznívání prārabdhy zaživa (1. páda), postupné ponoření smyslů při odchodu i neodcházení prāṇ u znalce nirguṇa Brahman (2. páda), cestu světla Arcirādi-mārga a rozlišení Kārya-brahman a Para-brahman (3. páda) a vrcholí odhalením vlastní věčné přirozenosti Já (svena rūpeṇa), čistého vědomí (cititanmātra), výhradou kosmického tvoření pro Pána (jagadvyāpāravarjam) a závěrečným výrokem anāvṛttiḥ śabdāt — bez návratu do saṃsāry.',
    parts: [
      { slug: 'brahmasutra/adhyaya-04/01-pada-1-sutry-01-12', sectionTitle: '1. Páda · Oddíl I: Āvṛtti, Ātmatva, Pratīka, Āsīna a Āprāyaṇa (Sútry 4.1.1–4.1.12)' },
      { slug: 'brahmasutra/adhyaya-04/02-pada-1-sutry-13-19', sectionTitle: '1. Páda · Oddíl II: Tadadhigama, zničení karmy a doznívání prārabdhy (Sútry 4.1.13–4.1.19)' },
      { slug: 'brahmasutra/adhyaya-04/03-pada-2-sutry-01-11', sectionTitle: '2. Páda · Oddíl III: Utkrānti — ponoření smyslů, mysli, prāṇy a jemných živlů (Sútry 4.2.1–4.2.11)' },
      { slug: 'brahmasutra/adhyaya-04/04-pada-2-sutry-12-21', sectionTitle: '2. Páda · Oddíl IV: Neodcházení prāṇ u znalce nirguṇa Brahman a cesta 101. nāḍī (Sútry 4.2.12–4.2.21)' },
      { slug: 'brahmasutra/adhyaya-04/05-pada-3-sutry-01-16', sectionTitle: '3. Páda · Oddíl V: Cesta světla (Arcirādi-mārga) a cíl Kārya-brahman vs. Para-brahman (Sútry 4.3.1–4.3.16)' },
      { slug: 'brahmasutra/adhyaya-04/06-pada-4-sutry-01-11', sectionTitle: '4. Páda · Oddíl VI: Odhalení pravé přirozenosti Já (Āvirbhāva) a Cititanmātra (Sútry 4.4.1–4.4.11)' },
      { slug: 'brahmasutra/adhyaya-04/07-pada-4-sutry-12-22', sectionTitle: '4. Páda · Oddíl VII: Pradīpavat, Jagadvyāpāravarjam, Anāvṛttiḥ śabdāt a závěr Brahmasúter (Sútry 4.4.12–4.4.22)' },
    ],
  },
  {
    id: 'isavasya-upanisad',
    pdf: 'isavasya-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Śukla Yajurveda (Kāṇva)',
    title: 'ईशावास्योपनिषद् · Īśāvāsya-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta a všech 18 manter ve FORMÁTU 4)',
    footerLeft: 'Īśāvāsya-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Īśāvāsya-upaniṣad (40. kapitola Vājasaneyi-saṃhity Bílé Jadžurvédy) zahajuje kánon deseti hlavních Upanišad (Daśopaniṣad). V osmnácti hutných mantrách odhaluje svět prostoupený jediným Pánem (īśā vāsyam idaṃ sarvam), vymezuje rozdíl mezi cestou poznání (jñāna-niṣṭhā) a cestou činu (karma-niṣṭhā), překonává klam a žal nazřením jednoty (ekatva-darśana) a vrcholí prosbou o odhalení tváře Pravdy skryté za zlatým kotoučem (hiraṇmayena pātreṇa). Součástí edice je mírová mantra Śānti-pāṭha, Šankarova předmluva (Upodghāta) i závěrečné vyvrácení kombinace poznání a obřadu.',
    parts: [
      { slug: 'upanisady/isavasya/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Pūrṇam adaḥ) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/isavasya/01-mantry-01-08', sectionTitle: 'I. Mantry 1–8 (Īśā vāsyam, dvojí cesta, Anejad ekam a Ekatva-darśana)' },
      { slug: 'upanisady/isavasya/02-mantry-09-18', sectionTitle: 'II. Mantry 9–18 (Vidyā a avidyā, Sambhūti, Hiraṇmayena pātreṇa a závěr)' },
    ],
  },
  {
    id: 'kena-upanisad',
    pdf: 'kena-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Sāmaveda (Talavakāra)',
    title: 'केनोपनिषद् · Kena-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 4 khaṇḍy · 35 manter ve FORMÁTU 4)',
    footerLeft: 'Kena-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Kena-upaniṣad (Talavakāra-upaniṣad Sāmavédy) ve čtyřech oddílech (35 manter) rozvíjí otázku „Kým je poháněna mysl?“ až k odhalení nedvojného Vědomí (Brahman), jež je uchem ucha, myslí mysli a řečí řeči. Přináší Šankarovo klasické Pada-bhāṣya s klíčovými postřehy z Vākya-bhāṣyi: od překročení známého i neznámého (1. khaṇḍa) přes paradox poznání a výrok pratibodha-viditam (2. khaṇḍa) až po podobenství o zjevení Jakši bohům a Umě Haimavatī (3. a 4. khaṇḍa).',
    parts: [
      { slug: 'upanisady/kena/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Ā pyāyantu) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/kena/01-khanda-1', sectionTitle: '1. Khaṇḍa: Kým je poháněna mysl? (Mantry 1.1–1.9)' },
      { slug: 'upanisady/kena/02-khanda-2', sectionTitle: '2. Khaṇḍa: Paradox poznání a pratibodha-viditam (Mantry 2.1–2.5)' },
      { slug: 'upanisady/kena/03-khanda-3', sectionTitle: '3. Khaṇḍa: Podobenství o Jakšovi, Agnim, Vájuovi a Indrovi (Mantry 3.1–3.12)' },
      { slug: 'upanisady/kena/04-khanda-4', sectionTitle: '4. Khaṇḍa: Zjevení Umy Haimavatī, Tadvana a základy Upanišady (Mantry 4.1–4.9)' },
    ],
  },
  {
    id: 'katha-upanisad',
    pdf: 'katha-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Kṛṣṇa Yajurveda (Kaṭha)',
    title: 'कठोपनिषद् · Kaṭha-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 2 Adhyāyi · 6 Vallī · 119 manter ve FORMÁTU 4)',
    footerLeft: 'Kaṭha-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Kaṭha-upaniṣad (Kāṭhakopaniṣad z Kṛṣṇa Yajurvédy) ve dvou knihách (6 vallī, 119 manter) líčí nesmrtelný rozhovor Načikéty s bohem smrti Jamou o povaze Já přesahujícího smrt. Zahrnuje Šankarovu slavnou předmluvu s etymologií slova Upaniṣad, volbu śreyas vs. preyas, učení o slabice Oṃ, podobenství o voze, výzvu Uttiṣṭhata jāgrata, obrácení zraku dovnitř (āvṛttacakṣuḥ), hymnus na tatra sūryo bhāti, obrácený strom aśvattha i rozetnutí uzlů srdce (hṛdayagranthi).',
    parts: [
      { slug: 'upanisady/katha/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Saha nāv avatu) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/katha/01-valli-1-1-mantry-01-15', sectionTitle: '1. Adhyāya · 1. Vallī (I): Načikétův odchod k Jamovi a první dvě přání (Mantry 1.1.1–1.1.15)' },
      { slug: 'upanisady/katha/02-valli-1-1-mantry-16-29', sectionTitle: '1. Adhyāya · 1. Vallī (II): Třetí přání o smrti a odmítnutí svodů (Mantry 1.1.16–1.1.29)' },
      { slug: 'upanisady/katha/03-valli-1-2-mantry-01-13', sectionTitle: '1. Adhyāya · 2. Vallī (I): Śreyas a Preyas, vzácný učitel a Adhyātma-yoga (Mantry 1.2.1–1.2.13)' },
      { slug: 'upanisady/katha/04-valli-1-2-mantry-14-25', sectionTitle: '1. Adhyāya · 2. Vallī (II): Slabika Oṃ, nezrozené Já a aṇor aṇīyān (Mantry 1.2.14–1.2.25)' },
      { slug: 'upanisady/katha/05-valli-1-3-mantry-01-17', sectionTitle: '1. Adhyāya · 3. Vallī: Podobenství o voze a cesta ostrá jako břitva (Mantry 1.3.1–1.3.17)' },
      { slug: 'upanisady/katha/06-valli-2-1-mantry-01-15', sectionTitle: '2. Adhyāya · 1. Vallī: Obrácení zraku dovnitř a aṅguṣṭhamātraḥ puruṣaḥ (Mantry 2.1.1–2.1.15)' },
      { slug: 'upanisady/katha/07-valli-2-2-mantry-01-15', sectionTitle: '2. Adhyāya · 2. Vallī: Město o jedenácti branách a na tatra sūryo bhāti (Mantry 2.2.1–2.2.15)' },
      { slug: 'upanisady/katha/08-valli-2-3-mantry-01-18', sectionTitle: '2. Adhyāya · 3. Vallī: Obrácený strom aśvattha, rozetnutí uzlů srdce a závěr (Mantry 2.3.1–2.3.18)' },
    ],
  },
  {
    id: 'prasna-upanisad',
    pdf: 'prasna-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Atharvaveda (Pippalāda)',
    title: 'प्रश्नोपनिषद् · Praśna-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 6 praśn · 67 manter ve FORMÁTU 4)',
    footerLeft: 'Praśna-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Praśna-upaniṣad (škola Pippalāda z Atharvavédy) v šesti otázkách žáků mudrci Pippaládovi (67 manter) systematicky odkrývá kosmickou dvojici Rayi a Prāṇa, svrchovanost životního dechu (Prāṇa-stuti), pět prāṇ, tajemství bdění, snu a hlubokého spánku, meditaci na trojdílnou slabiku Oṃ i nejvyšší poznání Puruši o šestnácti částech (Ṣoḍaśakala Puruṣa), v němž se všechny projevy rozplývají jako řeky v oceánu.',
    parts: [
      { slug: 'upanisady/prasna/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Bhadraṃ karṇebhiḥ) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/prasna/01-prasna-1', sectionTitle: '1. Praśna: Původ stvoření, Rayi a Prāṇa (Mantry 1.1–1.16)' },
      { slug: 'upanisady/prasna/02-prasna-2', sectionTitle: '2. Praśna: Svrchovanost Prāṇy a Prāṇa-stuti (Mantry 2.1–2.13)' },
      { slug: 'upanisady/prasna/03-prasna-3', sectionTitle: '3. Praśna: Zrod Prāṇy z Já a rozdělení pěti prāṇ (Mantry 3.1–3.12)' },
      { slug: 'upanisady/prasna/04-prasna-4', sectionTitle: '4. Praśna: Bdění, sen, hluboký spánek a Para Akṣara (Mantry 4.1–4.11)' },
      { slug: 'upanisady/prasna/05-prasna-5', sectionTitle: '5. Praśna: Meditace na slabiku Oṃ a její tři mātry (Mantry 5.1–5.7)' },
      { slug: 'upanisady/prasna/06-prasna-6', sectionTitle: '6. Praśna: Ṣoḍaśakala Puruṣa, řeky v oceánu a závěr (Mantry 6.1–6.8)' },
    ],
  },
  {
    id: 'mundaka-upanisad',
    pdf: 'mundaka-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Atharvaveda (Śaunaka)',
    title: 'मुण्डकोपनिषद् · Muṇḍaka-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 3 muṇḍaky · 64 manter ve FORMÁTU 4)',
    footerLeft: 'Muṇḍaka-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Muṇḍaka-upaniṣad (Atharvaveda) ve třech knihách (6 khaṇḍ, 64 manter) předkládá rozpravu mudrce Aṅgirase se Śaunakou o poznání, jímž je poznáno vše. Zahrnuje rozlišení parā a aparā vidyā, vratký člun obětí a příchod k učiteli (1.2.12), jiskry z ohně, luk slabiky Oṃ (praṇavo dhanuḥ), rozetnutí uzlu srdce (bhidyate hṛdayagranthiḥ), dva ptáky na stromě, satyameva jayate i korunní výrok brahma veda brahmaiva bhavati.',
    parts: [
      { slug: 'upanisady/mundaka/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Bhadraṃ karṇebhiḥ) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/mundaka/01-mundaka-1-1', sectionTitle: '1. Muṇḍaka · 1. Khaṇḍa: Parā a Aparā Vidyā a Akṣara (Mantry 1.1.1–1.1.9)' },
      { slug: 'upanisady/mundaka/02-mundaka-1-2', sectionTitle: '1. Muṇḍaka · 2. Khaṇḍa: Vratký člun rituálů a příchod k učiteli (Mantry 1.2.1–1.2.13)' },
      { slug: 'upanisady/mundaka/03-mundaka-2-1', sectionTitle: '2. Muṇḍaka · 1. Khaṇḍa: Jiskry z ohně a kosmický Puruṣa (Mantry 2.1.1–2.1.10)' },
      { slug: 'upanisady/mundaka/04-mundaka-2-2', sectionTitle: '2. Muṇḍaka · 2. Khaṇḍa: Luk Óm a rozetnutí uzlu srdce (Mantry 2.2.1–2.2.11)' },
      { slug: 'upanisady/mundaka/05-mundaka-3-1', sectionTitle: '3. Muṇḍaka · 1. Khaṇḍa: Dva ptáci na stromě a Satyameva jayate (Mantry 3.1.1–3.1.10)' },
      { slug: 'upanisady/mundaka/06-mundaka-3-2', sectionTitle: '3. Muṇḍaka · 2. Khaṇḍa: Řeky v oceánu, Brahmaiva bhavati a závěr (Mantry 3.2.1–3.2.11)' },
    ],
  },
  {
    id: 'mandukya-upanisad',
    pdf: 'mandukya-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Atharvaveda',
    title: 'माण्डूक्योपनिषद् · Māṇḍūkya-upaniṣad a Gauḍapāda-kārikā',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 12 manter a všech 215 kārik ve 4 prakaraṇách ve FORMÁTU 4)',
    footerLeft: 'Māṇḍūkya-upaniṣad a Gauḍapāda-kārikā (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Māṇḍūkya-upaniṣad (Atharvaveda) spolu se všemi čtyřmi kapitolami (215 verši) Gauḍapādovy Kāriky a úplným komentářem Ádi Šankaráčárji (Śāṅkara-bhāṣya) tvoří nejhlubší systematický klenot advaita-védánty. V jediném souvislém svazku přináší všech 12 manter Upanišady (Ayam ātmā brahma, tři stavy vědomí, Turīya a slabika Oṃ) i kompletní výklad 1. Āgama-prakaraṇy (29 kārik), 2. Vaitathya-prakaraṇy (38 kārik), 3. Advaita-prakaraṇy (48 kārik) a 4. Alātaśānti-prakaraṇy (100 kārik).',
    parts: [
      { slug: 'upanisady/mandukya/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Bhadraṃ karṇebhiḥ) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/mandukya/01-mantry-01-07', sectionTitle: 'Māṇḍūkya-upaniṣad I: Mantry 1–7 (Oṃ, Ayam ātmā brahma, tři stavy a Turīya)' },
      { slug: 'upanisady/mandukya/02-mantry-08-12', sectionTitle: 'Māṇḍūkya-upaniṣad II: Mantry 8–12 (A–U–M a Amātra) a vstupní syntéza Kāriky' },
      { slug: 'upanisady/mandukya/03-agama-prakarana-01-15', sectionTitle: '1. Āgama-prakaraṇa I: Kāriky 1.1–1.15 (Tři stavy vědomí, stvoření a Turīya)' },
      { slug: 'upanisady/mandukya/04-agama-prakarana-16-29', sectionTitle: '1. Āgama-prakaraṇa II: Kāriky 1.16–1.29 (Probuzení z māyi a Praṇava Oṃ)' },
      { slug: 'upanisady/mandukya/05-vaitathya-prakarana-01-13', sectionTitle: '2. Vaitathya-prakaraṇa I: Kāriky 2.1–2.13 (Neskutečnost snu i bdění a māyā)' },
      { slug: 'upanisady/mandukya/06-vaitathya-prakarana-14-26', sectionTitle: '2. Vaitathya-prakaraṇa II: Kāriky 2.14–2.26 (Lano a had a filosofické školy)' },
      { slug: 'upanisady/mandukya/07-vaitathya-prakarana-27-38', sectionTitle: '2. Vaitathya-prakaraṇa III: Kāriky 2.27–2.38 (Nezrozenost 2.32 a svoboda mudrce)' },
      { slug: 'upanisady/mandukya/08-advaita-prakarana-01-16', sectionTitle: '3. Advaita-prakaraṇa I: Kāriky 3.1–3.16 (Ghaṭākāśa — prostor ve džbánu a jednota)' },
      { slug: 'upanisady/mandukya/09-advaita-prakarana-17-32', sectionTitle: '3. Advaita-prakaraṇa II: Kāriky 3.17–3.32 (Ajātivāda a stav amanībhāva)' },
      { slug: 'upanisady/mandukya/10-advaita-prakarana-33-48', sectionTitle: '3. Advaita-prakaraṇa III: Kāriky 3.33–3.48 (Asparśa-yoga a závěr 3. kapitoly)' },
      { slug: 'upanisady/mandukya/11-alatasanti-prakarana-01-17', sectionTitle: '4. Alātaśānti-prakaraṇa I: Kāriky 4.1–4.17 (Poklona asparśa-józe a kauzalita)' },
      { slug: 'upanisady/mandukya/12-alatasanti-prakarana-18-34', sectionTitle: '4. Alātaśānti-prakaraṇa II: Kāriky 4.18–4.34 (Příčina, objekt a snový rozbor)' },
      { slug: 'upanisady/mandukya/13-alatasanti-prakarana-35-50', sectionTitle: '4. Alātaśānti-prakaraṇa III: Kāriky 4.35–4.50 (Iluzorní slon a Alātacakra)' },
      { slug: 'upanisady/mandukya/14-alatasanti-prakarana-51-67', sectionTitle: '4. Alātaśānti-prakaraṇa IV: Kāriky 4.51–4.67 (Utišení pochodně a saṃvṛti)' },
      { slug: 'upanisady/mandukya/15-alatasanti-prakarana-68-84', sectionTitle: '4. Alātaśānti-prakaraṇa V: Kāriky 4.68–4.84 (Abhūtābhiniveśa a catuṣkoṭi)' },
      { slug: 'upanisady/mandukya/16-alatasanti-prakarana-85-100', sectionTitle: '4. Alātaśānti-prakaraṇa VI: Kāriky 4.85–4.100 (Trojí poznání a závěr díla)' },
    ],
  },
  {
    id: 'taittiriya-upanisad',
    pdf: 'taittiriya-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Kṛṣṇa Yajurveda',
    title: 'तैत्तिरीयोपनिषद् · Taittirīya-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 3 vallí · 31 anuvāk / 51 oddílů ve FORMÁTU 4)',
    footerLeft: 'Taittirīya-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Taittirīya-upaniṣad (Kṛṣṇa Yajurveda) ve třech kapitolách (Śikṣā-vallī, Brahmānanda-vallī a Bhṛgu-vallī · 31 anuvāk) spojuje védskou disciplínu a absolventskou řeč učitele (satyaṃ vada, dharmaṃ cara) s jedním z nejslavnějších Šankarových komentářů k definici Brahman Satyaṃ jñānam anantaṃ brahma, rozlišením pěti obalů Já (pañcakośa), stupnicí blaženosti (ānanda-mīmāṃsā), definicí yato vā imāni bhūtāni jāyante (3.1.1) a závěrečným zpěvem jednoty (aham annam).',
    parts: [
      { slug: 'upanisady/taittiriya/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Śaṃ no mitraḥ a Saha nāv avatu) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/taittiriya/01-siksa-valli-01-06', sectionTitle: '1. Vallī (Śikṣā-vallī) · Anuvāky 1–6 (1.1.1–1.6.2)' },
      { slug: 'upanisady/taittiriya/02-siksa-valli-07-12', sectionTitle: '1. Vallī (Śikṣā-vallī) · Anuvāky 7–12 (1.7.1–1.12.1)' },
      { slug: 'upanisady/taittiriya/03-brahmananda-valli-01-05', sectionTitle: '2. Vallī (Brahmānanda-vallī) · Anuvāky 1–5: Satyaṃ jñānam anantaṃ brahma a pět obalů (2.1.1–2.5.1)' },
      { slug: 'upanisady/taittiriya/04-brahmananda-valli-06-09', sectionTitle: '2. Vallī (Brahmānanda-vallī) · Anuvāky 6–9: Raso vai saḥ a Ānanda-mīmāṃsā (2.6.1–2.9.1)' },
      { slug: 'upanisady/taittiriya/05-bhrgu-valli-01-06', sectionTitle: '3. Vallī (Bhṛgu-vallī) · Anuvāky 1–6: Bhṛguův tapas a Bhārgavī Vāruṇī vidyā (3.1.1–3.6.1)' },
      { slug: 'upanisady/taittiriya/06-bhrgu-valli-07-10', sectionTitle: '3. Vallī (Bhṛgu-vallī) · Anuvāky 7–10: Úcta k potravě a Sāma-zpěv jednoty (3.7.1–3.10.6)' },
    ],
  },
  {
    id: 'aitareya-upanisad',
    pdf: 'aitareya-upanisad.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Ṛgveda',
    title: 'ऐतरेयोपनिषद् · Aitareya-upaniṣad',
    subtitle: 'Kompletní studijní edice se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 3 Adhyāye · 33 manter ve FORMÁTU 4)',
    footerLeft: 'Aitareya-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Aitareya-upaniṣad (Ṛgveda) ve třech kapitolách (5 khaṇḍ, 33 manter) líčí stvoření světů, kosmických strážců a lidského těla z jediného Já (Ātmā vā idam eka evāgra āsīt), vstup Já do těla bránou vidṛti a jeho poznání jako Idandra, rozbor trojího zrození a osvobození mudrce Vāmadevy i vrcholnou mahāvākyu Ṛgvédy Prajñānaṃ brahma („Vědomí jest Brahman“, 3.1.3).',
    parts: [
      { slug: 'upanisady/aitareya/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Vāṅ me manasi pratiṣṭhitā) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/aitareya/01-adhyaya-1-khandy-1-2', sectionTitle: '1. Adhyāya · Khaṇḍy 1–2: Stvoření světů, kosmických strážců a lidského těla (1.1.1–1.2.5)' },
      { slug: 'upanisady/aitareya/02-adhyaya-1-khanda-3', sectionTitle: '1. Adhyāya · 3. Khaṇḍa: Stvoření potravy, vstup Já a jméno Idandra (1.3.1–1.3.14)' },
      { slug: 'upanisady/aitareya/03-adhyaya-2', sectionTitle: '2. Adhyāya: Trojí zrození člověka a osvobození mudrce Vāmadevy (2.1.1–2.1.6)' },
      { slug: 'upanisady/aitareya/04-adhyaya-3', sectionTitle: '3. Adhyāya: Prajñānaṃ brahma — Vědomí jest Brahman (3.1.1–3.1.4)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-01',
    pdf: 'chandogya-prapathaka-01.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · प्रथमः प्रपाठकः — 1. Prapāṭhaka (Udgītha-vidyā)',
    subtitle: 'Kompletní studijní edice úvodu a 1. Prapāṭhaky se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 13 khaṇḍ · 104 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 1. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'První Prapāṭhaka Chāndogya-upaniṣady (Udgītha-vidyā, 13 khaṇḍ · 104 manter) vykládá kontemplaci posvátné slabiky Oṃ jako esence všech esencí (rasatama), neporazitelnost hlavního životního dechu (mukhya prāṇa), Zlatého Puruṣu ve Slunci i v oku (1.6.6–1.7.5), prostor Ākāśu jako nejvyšší Brahman (1.9.1), příběh Uṣastiho Cākrāyaṇy (1.10–1.11), Śauva Udgīthu i třináct mystických stobh.',
    parts: [
      { slug: 'upanisady/chandogya/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Āpyāyantu mamāṅgāni) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/chandogya/prapathaka-01/01-khanda-01', sectionTitle: '1.1 Khaṇḍa: Esence všech esencí — Oṃ a Udgītha (1.1.1–1.1.10)' },
      { slug: 'upanisady/chandogya/prapathaka-01/02-khanda-02', sectionTitle: '1.2 Khaṇḍa: Zápas bohů a asurů — Mukhya Prāṇa (1.2.1–1.2.14)' },
      { slug: 'upanisady/chandogya/prapathaka-01/03-khandy-03-05', sectionTitle: '1.3–1.5 Khaṇḍy: Vyāna, útočiště v Oṃ a Kauṣītaki (1.3.1–1.5.5)' },
      { slug: 'upanisady/chandogya/prapathaka-01/04-khandy-06-07', sectionTitle: '1.6–1.7 Khaṇḍy: Zlatý Puruṣa ve Slunci a v oku (1.6.1–1.7.9)' },
      { slug: 'upanisady/chandogya/prapathaka-01/05-khandy-08-09', sectionTitle: '1.8–1.9 Khaṇḍy: Pravāhaṇa Jaivali a Ākāśa jako Brahman (1.8.1–1.9.4)' },
      { slug: 'upanisady/chandogya/prapathaka-01/06-khandy-10-11', sectionTitle: '1.10–1.11 Khaṇḍy: Uṣasti Cākrāyaṇa a božstva zpěvů (1.10.1–1.11.9)' },
      { slug: 'upanisady/chandogya/prapathaka-01/07-khandy-12-13', sectionTitle: '1.12–1.13 Khaṇḍy: Śauva Udgītha a mystické stobhy (1.12.1–1.13.4)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-02',
    pdf: 'chandogya-prapathaka-02.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · द्वितीयः प्रपाठकः — 2. Prapāṭhaka (Sāma-upāsanā)',
    subtitle: 'Kompletní studijní edice 2. Prapāṭhaky se Šankarovým komentářem (24 khaṇḍ · 82 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 2. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Druhý Prapāṭhaka Chāndogya-upaniṣady (Sāma-upāsanā, 24 khaṇḍ · 82 manter) vyloží pětinásobnou a sedminásobnou meditaci na posvátný zpěv Sāman, deset klasických védských melodií a jejich sliby (vrata), božstva hlásek, slavnou 23. khaṇḍu o trojím dharmaskandhu, nesmrtelnosti zakotveného v Brahman (brahmasaṃstho ’mṛtatvam eti, 2.23.1) a všeprostoupené slabice Oṃ (2.23.3) i tři obětní savany.',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-02/01-khandy-01-07', sectionTitle: '2.1–2.7 Khaṇḍy: Pětinásobná meditace na Sāman (2.1.1–2.7.2)' },
      { slug: 'upanisady/chandogya/prapathaka-02/02-khandy-08-10', sectionTitle: '2.8–2.10 Khaṇḍy: Sedminásobný Sāman a překonání smrti (2.8.1–2.10.6)' },
      { slug: 'upanisady/chandogya/prapathaka-02/03-khandy-11-20', sectionTitle: '2.11–2.20 Khaṇḍy: Deset posvátných melodií Sāman (2.11.1–2.20.2)' },
      { slug: 'upanisady/chandogya/prapathaka-02/04-khandy-21-23', sectionTitle: '2.21–2.23 Khaṇḍy: Brahmasaṃstha a Oṃ jako vše (2.21.1–2.23.3)' },
      { slug: 'upanisady/chandogya/prapathaka-02/05-khanda-24', sectionTitle: '2.24 Khaṇḍa: Tři obětní savany a brány světů (2.24.1–2.24.16)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-03',
    pdf: 'chandogya-prapathaka-03.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · तृतीयः प्रपाठकः — 3. Prapāṭhaka (Madhu a Śāṇḍilya-vidyā)',
    subtitle: 'Kompletní studijní edice 3. Prapāṭhaky se Šankarovým komentářem (19 khaṇḍ · 95 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 3. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Třetí Prapāṭhaka Chāndogya-upaniṣady (19 khaṇḍ · 95 manter) přináší slavnou Madhu-vidyi o Slunci bez západu (sakṛd divā), Gāyatrī-vidyi a nejvyšší Světlo (3.13.7), korunní Śāṇḍilya-vidyi (Sarvaṃ khalv idaṃ brahma tajjalān, 3.14), nauku o lidském životě jako oběti (Puruṣa-yajña) předanou Kṛṣṇovi, synu Devakī (3.17.6), i meditaci na Mysl, Prostor a kosmické vejce Slunce.',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-03/01-khandy-01-05', sectionTitle: '3.1–3.5 Khaṇḍy: Madhu-vidyā — Slunce jako med bohů (3.1.1–3.5.4)' },
      { slug: 'upanisady/chandogya/prapathaka-03/02-khandy-06-11', sectionTitle: '3.6–3.11 Khaṇḍy: Pět nektarů bohů a Slunce bez západu (3.6.1–3.11.6)' },
      { slug: 'upanisady/chandogya/prapathaka-03/03-khandy-12-13', sectionTitle: '3.12–3.13 Khaṇḍy: Gāyatrī-vidyā, brány srdce a nejvyšší Světlo (3.12.1–3.13.8)' },
      { slug: 'upanisady/chandogya/prapathaka-03/04-khandy-14-15', sectionTitle: '3.14–3.15 Khaṇḍy: Śāṇḍilya-vidyā (Sarvaṃ khalv idaṃ brahma) a Kośa-vidyā (3.14.1–3.15.7)' },
      { slug: 'upanisady/chandogya/prapathaka-03/05-khandy-16-17', sectionTitle: '3.16–3.17 Khaṇḍy: Puruṣa-yajña a poučení Kṛṣṇovi Devakīputrovi (3.16.1–3.17.7)' },
      { slug: 'upanisady/chandogya/prapathaka-03/06-khandy-18-19', sectionTitle: '3.18–3.19 Khaṇḍy: Mysl, Prostor a kosmické vejce Slunce (3.18.1–3.19.4)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-04',
    pdf: 'chandogya-prapathaka-04.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · चतुर्थः प्रपाठकः — 4. Prapāṭhaka (Saṃvarga a Satyakāma)',
    subtitle: 'Kompletní studijní edice 4. Prapāṭhaky se Šankarovým komentářem (17 khaṇḍ · 79 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 4. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Čtvrtý Prapāṭhaka Chāndogya-upaniṣady (17 khaṇḍ · 79 manter) zahrnuje Saṃvarga-vidyi mudrce Raikvy s vozem, nesmrtelný příběh pravdomluvného Satyakāmy Jābāly (Ṣoḍaśakala-vidyā, 4.4–4.9), Upakosala-vidyi se třemi posvátnými ohni, Puruṣou v oku (Saṃyadvāma, Vāmanī, Bhāmanī) a cestou světla Devayāna (4.15.5) i pojednání o mlčícím knězi Brahmā.',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-04/01-khandy-01-03', sectionTitle: '4.1–4.3 Khaṇḍy: Saṃvarga-vidyā — Jānaśruti a mudrc Raikva (4.1.1–4.3.8)' },
      { slug: 'upanisady/chandogya/prapathaka-04/02-khandy-04-09', sectionTitle: '4.4–4.9 Khaṇḍy: Příběh Satyakāmy Jābāly — Ṣoḍaśakala-vidyā (4.4.1–4.9.3)' },
      { slug: 'upanisady/chandogya/prapathaka-04/03-khandy-10-15', sectionTitle: '4.10–4.15 Khaṇḍy: Upakosala-vidyā, Puruṣa v oku a cesta světla (4.10.1–4.15.6)' },
      { slug: 'upanisady/chandogya/prapathaka-04/04-khandy-16-17', sectionTitle: '4.16–4.17 Khaṇḍy: Kněz Brahmā a léčení oběti skrze vyāhṛti (4.16.1–4.17.10)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-05',
    pdf: 'chandogya-prapathaka-05.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · पञ्चमः प्रपाठकः — 5. Prapāṭhaka (Pañcāgni a Vaiśvānara)',
    subtitle: 'Kompletní studijní edice 5. Prapāṭhaky se Šankarovým komentářem (24 khaṇḍ · 89 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 5. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Pátý Prapāṭhaka Chāndogya-upaniṣady (24 khaṇḍ · 89 manter) zahrnuje dramatický spor smyslů o prvenství životního dechu (Prāṇa-saṃvāda, 5.1–5.2), proslulou Pañcāgni-vidyi o pěti kosmických ohních a dvou cestách duše (Devayāna a Pitṛyāna, 5.3–5.10) i velkolepou Vaiśvānara-vidyi krále Aśvapatiho Kaikeyi se šesti mudrci a naukou o každodenní Prāṇāgnihotře (5.11–5.24).',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-05/01-khanda-01', sectionTitle: '5.1 Khaṇḍa: Prāṇa-saṃvāda — Spor smyslů o prvenství (5.1.1–5.1.15)' },
      { slug: 'upanisady/chandogya/prapathaka-05/01b-khanda-02', sectionTitle: '5.2 Khaṇḍa: Potrava a oděv Prāṇy a obřad Mantha (5.2.1–5.2.9)' },
      { slug: 'upanisady/chandogya/prapathaka-05/02-khandy-03-09', sectionTitle: '5.3–5.9 Khaṇḍy: Pañcāgni-vidyā — Pět otázek a pět kosmických ohňů (5.3.1–5.9.2)' },
      { slug: 'upanisady/chandogya/prapathaka-05/03-khanda-10', sectionTitle: '5.10 Khaṇḍa: Dvě cesty duše — Devayāna, Pitṛyāna a znovuzrození (5.10.1–5.10.10)' },
      { slug: 'upanisady/chandogya/prapathaka-05/04-khandy-11-18', sectionTitle: '5.11–5.18 Khaṇḍy: Vaiśvānara-vidyā — Král Aśvapati a šest mudrců (5.11.1–5.18.2)' },
      { slug: 'upanisady/chandogya/prapathaka-05/05-khandy-19-24', sectionTitle: '5.19–5.24 Khaṇḍy: Prāṇāgnihotra a jednota všech bytostí (5.19.1–5.24.5)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-06',
    pdf: 'chandogya-prapathaka-06.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · षष्ठः प्रपाठकः — 6. Prapāṭhaka (Sad-vidyā · Tat tvam asi)',
    subtitle: 'Kompletní studijní edice 6. Prapāṭhaky se Šankarovým komentářem (16 khaṇḍ · 69 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 6. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Šestý Prapāṭhaka Chāndogya-upaniṣady (Sad-vidyā, 16 khaṇḍ · 69 manter) je korunním klenotem advaita-védánty: v rozpravě Uddālaky Āruṇiho se synem Śvetaketuem vyloží příměr hlíny (vācārambhaṇaṃ vikāro nāmadheyam, 6.1.4), jediné bezdruhé Bytí (sadeva somyedam agra āsīt ekam evādvitīyam, 6.2.1), povahu spánku (svapiti, 6.8.1) a devět nesmrtelných podobenství s velkým prohlášením Sāmavédy Tat tvam asi („To jsi ty“).',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-06/01-khandy-01-03', sectionTitle: '6.1–6.3 Khaṇḍy: Vācārambhaṇa, Sadeva somya a Trivṛtkaraṇa (6.1.1–6.3.4)' },
      { slug: 'upanisady/chandogya/prapathaka-06/02-khandy-04-06', sectionTitle: '6.4–6.6 Khaṇḍy: Trojí barvy prvků, annamayaṃ manaḥ a stloukání másla (6.4.1–6.6.5)' },
      { slug: 'upanisady/chandogya/prapathaka-06/03-khandy-07-08', sectionTitle: '6.7–6.8 Khaṇḍy: Patnáctidenní půst, hluboký spánek a 1. Tat tvam asi (6.7.1–6.8.7)' },
      { slug: 'upanisady/chandogya/prapathaka-06/04-khandy-09-12', sectionTitle: '6.9–6.12 Khaṇḍy: Med, oceán, živoucí strom a semínko fíkovníku (6.9.1–6.12.3)' },
      { slug: 'upanisady/chandogya/prapathaka-06/05-khandy-13-16', sectionTitle: '6.13–6.16 Khaṇḍy: Sůl ve vodě, muž z Gandhāry, smrt a zkouška sekerou (6.13.1–6.16.3)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-07',
    pdf: 'chandogya-prapathaka-07.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · सप्तमः प्रपाठकः — 7. Prapāṭhaka (Bhūma-vidyā)',
    subtitle: 'Kompletní studijní edice 7. Prapāṭhaky se Šankarovým komentářem (26 khaṇḍ · 51 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 7. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Sedmý Prapāṭhaka Chāndogya-upaniṣady (Bhūma-vidyā, 26 khaṇḍ · 51 manter) zachycuje slavnou rozpravu mudrce Nārady (mantravid evāsmi nātmavit, 7.1.3) s věčně mladým učitelem Sanatkumārou: přes patnáct stupňů od jména k životnímu dechu Prāṇě a řetězec Pravdy (Satya) až k nedvojnému Nekonečnému (Yo vai bhūmā tat sukham, 7.23.1), svrchovanosti Svarāṭ (7.25.2) a zlatému výroku āhāraśuddhau sattvaśuddhiḥ (7.26.2).',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-07/01-khandy-01-05', sectionTitle: '7.1–7.5 Khaṇḍy: Nāradovo vyznání a stupně 1–5 (7.1.1–7.5.3)' },
      { slug: 'upanisady/chandogya/prapathaka-07/02a-khandy-06-08', sectionTitle: '7.6–7.8 Khaṇḍy: Dhyāna, Vijñāna a Síla (7.6.1–7.8.2)' },
      { slug: 'upanisady/chandogya/prapathaka-07/02b-khandy-09-12', sectionTitle: '7.9–7.12 Khaṇḍy: Potrava, voda, žár a prostor Ākāśa (7.9.1–7.12.2)' },
      { slug: 'upanisady/chandogya/prapathaka-07/03-khandy-13-22', sectionTitle: '7.13–7.22 Khaṇḍy: Od Prāṇy k Pravdě (Satya) a touze po štěstí (7.13.1–7.22.1)' },
      { slug: 'upanisady/chandogya/prapathaka-07/04-khandy-23-26', sectionTitle: '7.23–7.26 Khaṇḍy: Bhūman — Nekonečné, Svarāṭ a Āhāraśuddhi (7.23.1–7.26.2)' },
    ],
  },
  {
    id: 'chandogya-prapathaka-08',
    pdf: 'chandogya-prapathaka-08.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Chāndogya-upaniṣad (Sāmaveda)',
    title: 'छान्दोग्योपनिषद् · अष्टमः प्रपाठकः — 8. Prapāṭhaka (Dahara a Prajāpati-vidyā)',
    subtitle: 'Kompletní studijní edice 8. Prapāṭhaky se Šankarovým komentářem (15 khaṇḍ · 62 manter ve FORMÁTU 4)',
    footerLeft: 'Chāndogya-upaniṣad · 8. Prapāṭhaka (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Osmý a závěrečný Prapāṭhaka Chāndogya-upaniṣady (15 khaṇḍ · 62 manter) spojuje proslulou Dahara-vidyi o prostoru v lotosu srdce (8.1–8.6, podobenství o zakopaném pokladu zlata, mostu nesmrtelnosti a 101 žilách srdce) se 101letým učením Pradžápatiho Indrovi a Viročanovi (8.7–8.12: překonání těla, snu a spánku až k beztělesnému Já — aśarīraṃ vāva santaṃ na priyāpriye spṛśataḥ) a vrcholí výrokem ākāśo vai nāma nāmarūpayor nirvahitā (8.14.1) a závěrečnou pečetí osvobození na ca punar āvartate (8.15.1).',
    parts: [
      { slug: 'upanisady/chandogya/prapathaka-08/01-khandy-01-02', sectionTitle: '8.1–8.2 Khaṇḍy: Dahara-vidyā a světy zrozené ze saṅkalpy (8.1.1–8.2.10)' },
      { slug: 'upanisady/chandogya/prapathaka-08/02-khandy-03-05', sectionTitle: '8.3–8.5 Khaṇḍy: Zakopaný poklad zlata, Most nesmrtelnosti a Brahmacarya (8.3.1–8.5.4)' },
      { slug: 'upanisady/chandogya/prapathaka-08/03-khanda-06', sectionTitle: '8.6 Khaṇḍa: Sto jedna žil srdce, sluneční paprsky a odchod duše (8.6.1–8.6.6)' },
      { slug: 'upanisady/chandogya/prapathaka-08/04-khandy-07-09', sectionTitle: '8.7–8.9 Khaṇḍy: Prajāpati-vidyā I — Indra, Virocana a tělesné Já (8.7.1–8.9.3)' },
      { slug: 'upanisady/chandogya/prapathaka-08/05-khandy-10-12', sectionTitle: '8.10–8.12 Khaṇḍy: Prajāpati-vidyā II — Sen, hluboký spánek a beztělesné Já (8.10.1–8.12.6)' },
      { slug: 'upanisady/chandogya/prapathaka-08/06-khandy-13-15', sectionTitle: '8.13–8.15 Khaṇḍy: Ākāśa, Guru-paramparā, Na ca punar āvartate a závěr Upanišady (8.13.1–8.15.1)' },
    ],
  },
  {
    id: 'brihadaranyaka-adhyaya-01',
    pdf: 'brihadaranyaka-adhyaya-01.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Bṛhadāraṇyaka-upaniṣad (Śukla Yajurveda)',
    title: 'बृहदारण्यकोपनिषद् · प्रथमोऽध्यायः — 1. Adhyāya (Madhu-kāṇḍa I)',
    subtitle: 'Kompletní studijní edice 1. Adhyāyi se Šankarovým komentářem (Śānti-pāṭha, Upodghāta · 6 Brāhmaṇ · 80 manter ve FORMÁTU 4)',
    footerLeft: 'Bṛhadāraṇyaka-upaniṣad · 1. Adhyāya (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'První Adhyāya Bṛhadāraṇyaka-upaniṣady (Madhu-kāṇḍa I · 6 Brāhmaṇ · 80 manter) zahrnuje mírové vzývání Pūrṇam adaḥ, Šankarovu předmluvu (Upodghāta), meditaci nad kosmickým koněm Aśvamedhou (1.1–1.2), spor bohů a asurů vrcholící modlitbou Asato mā sad gamaya (1.3.28), vrcholnou Puruṣavidha-brāhmaṇu s velkým prohlášením Yajurvédy Ahaṃ brahmāsmi (1.4.10), sedm potrav Saptānna (1.5) i trojici jména, tvaru a činu (1.6).',
    parts: [
      { slug: 'upanisady/brihadaranyaka/00-santi-patha-a-uvod', sectionTitle: 'Úvod: Śānti-pāṭha (Pūrṇam adaḥ) a Šankarova předmluva (Upodghāta)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/01-brahmany-1-2', sectionTitle: '1.1–1.2 Brāhmaṇy: Kosmický kůň Aśvamedha a Agni/Smrt (1.1.1–1.2.7)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/02-brahmana-3a', sectionTitle: '1.3 Brāhmaṇa (I): Udgītha — Bohové, asurové a Mukhya Prāṇa (1.3.1–1.3.14)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/03-brahmana-3b', sectionTitle: '1.3 Brāhmaṇa (II): Aṅgirasa, Bṛhaspati a Asato mā sad gamaya (1.3.15–1.3.28)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/04-brahmana-4a', sectionTitle: '1.4 Brāhmaṇa (I): Puruṣavidha, Dvitīyād vai bhayam a Avyākṛta (1.4.1–1.4.9)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/05-brahmana-4b', sectionTitle: '1.4 Brāhmaṇa (II): Ahaṃ brahmāsmi, Dharma a Pañcamahāyajña (1.4.10–1.4.17)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/06-brahmana-5a', sectionTitle: '1.5 Brāhmaṇa (I): Saptānna — Sedm potrav, mysl a Prāṇa (1.5.1–1.5.12)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-01/07-brahmany-5b-6', sectionTitle: '1.5–1.6 Brāhmaṇy: Saṃpratti, Prāṇa-vrata a Nāma-rūpa-karma (1.5.13–1.6.3)' },
    ],
  },
  {
    id: 'brihadaranyaka-adhyaya-02',
    pdf: 'brihadaranyaka-adhyaya-02.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Bṛhadāraṇyaka-upaniṣad (Śukla Yajurveda)',
    title: 'बृहदारण्यकोपनिषद् · द्वितीयोऽध्यायः — 2. Adhyāya (Madhu-kāṇḍa II)',
    subtitle: 'Kompletní studijní edice 2. Adhyāyi se Šankarovým komentářem (6 Brāhmaṇ · 66 manter ve FORMÁTU 4)',
    footerLeft: 'Bṛhadāraṇyaka-upaniṣad · 2. Adhyāya (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Druhá Adhyāya Bṛhadāraṇyaka-upaniṣady (Madhu-kāṇḍa II · 6 Brāhmaṇ · 66 manter) přináší rozhovor Gārgya Bālākiho s králem Ajātaśatruem nad spícím mužem (Satyasya satyam, 2.1.20), první výrok Neti neti (2.3.6), nesmrtelný rozhovor Jádžňavalkji s Maitréjí (Ātmanas tu kāmāya sarvaṃ priyaṃ bhavati, 2.4.5; yatra hi dvaitam iva bhavati, 2.4.14), Madhu-vidyi (Indro māyābhiḥ, 2.5.19) a první učitelskou posloupnost Vaṃśa (2.6).',
    parts: [
      { slug: 'upanisady/brihadaranyaka/adhyaya-02/01-brahmana-1a', sectionTitle: '2.1 Brāhmaṇa (I): Bālāki a Ajātaśatru — První vymezení (2.1.1–2.1.10)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-02/02-brahmana-1b', sectionTitle: '2.1 Brāhmaṇa (II): Spící muž, 72 000 žil a Satyasya satyam (2.1.11–2.1.20)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-02/03-brahmany-2-3', sectionTitle: '2.2–2.3 Brāhmaṇy: Śiśu (Prāṇa) a Mūrtāmūrta — Neti neti (2.2.1–2.3.6)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-02/04-brahmana-4', sectionTitle: '2.4 Brāhmaṇa: Rozhovor Jádžňavalkji s Maitréjí (2.4.1–2.4.14)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-02/05-brahmana-5a', sectionTitle: '2.5 Brāhmaṇa (I): Madhu-vidyā — Vše je medem všech bytostí (2.5.1–2.5.12)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-02/06-brahmany-5b-6', sectionTitle: '2.5–2.6 Brāhmaṇy: Náboj kola, Indro māyābhiḥ a Vaṃśa (2.5.13–2.6.3)' },
    ],
  },
  {
    id: 'brihadaranyaka-adhyaya-03',
    pdf: 'brihadaranyaka-adhyaya-03.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Bṛhadāraṇyaka-upaniṣad (Śukla Yajurveda)',
    title: 'बृहदारण्यकोपनिषद् · तृतीयोऽध्यायः — 3. Adhyāya (Muni-kāṇḍa I)',
    subtitle: 'Kompletní studijní edice 3. Adhyāyi se Šankarovým komentářem (9 Brāhmaṇ · 92 manter ve FORMÁTU 4)',
    footerLeft: 'Bṛhadāraṇyaka-upaniṣad · 3. Adhyāya (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Třetí Adhyāya Bṛhadāraṇyaka-upaniṣady (Muni-kāṇḍa I · 9 Brāhmaṇ · 92 manter) líčí osm slavných filosofických debat mudrce Jádžňavalkji na dvoře krále Džanaky z Vidéhy: od Aśvaly a tajemství karmy (Ārtabhāga, 3.2.13) přes Sākṣād aparokṣād brahma (Uṣasta, 3.4), odříkání (Kahola, 3.5), Vnitřního vládce Antaryāmina (Uddālaka, 3.7) a Nepomíjivé Akṣara (Gārgī, 3.8) až po Śākalyu a korunní definici Vijñānam ānandaṃ brahma (3.9.28).',
    parts: [
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/01-brahmana-1', sectionTitle: '3.1 Brāhmaṇa: Aśvala — Tisíc krav a čtyři osvobození (3.1.1–3.1.10)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/02-brahmany-2-3', sectionTitle: '3.2–3.3 Brāhmaṇy: Ārtabhāga (Karma) a Bhujyu (Vāyu) (3.2.1–3.3.2)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/03-brahmany-4-6', sectionTitle: '3.4–3.6 Brāhmaṇy: Uṣasta, Kahola a Gārgī I (3.4.1–3.6.1)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/04-brahmana-7a', sectionTitle: '3.7 Brāhmaṇa (I): Antaryāmin — Vnitřní vládce v kosmu (3.7.1–3.7.12)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/05-brahmana-7b', sectionTitle: '3.7 Brāhmaṇa (II): Antaryāmin v bytostech a Adṛṣṭo draṣṭā (3.7.13–3.7.23)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/06-brahmana-8', sectionTitle: '3.8 Brāhmaṇa: Gārgī (II) — Nepomíjivé Akṣara (3.8.1–3.8.12)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/07-brahmana-9a', sectionTitle: '3.9 Brāhmaṇa (I): Śākalya — Od 3 306 bohů k jedinému Prāṇovi (3.9.1–3.9.14)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-03/08-brahmana-9b', sectionTitle: '3.9 Brāhmaṇa (II): Śākalya — Neti neti a Vijñānam ānandaṃ brahma (3.9.15–3.9.28)' },
    ],
  },
  {
    id: 'brihadaranyaka-adhyaya-04',
    pdf: 'brihadaranyaka-adhyaya-04.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Bṛhadāraṇyaka-upaniṣad (Śukla Yajurveda)',
    title: 'बृहदारण्यकोपनिषद् · चतुर्थोऽध्यायः — 4. Adhyāya (Muni-kāṇḍa II)',
    subtitle: 'Kompletní studijní edice 4. Adhyāyi se Šankarovým komentářem (6 Brāhmaṇ · 92 manter ve FORMÁTU 4)',
    footerLeft: 'Bṛhadāraṇyaka-upaniṣad · 4. Adhyāya (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Čtvrtá Adhyāya Bṛhadāraṇyaka-upaniṣady (Muni-kāṇḍa II · 6 Brāhmaṇ · 92 manter) představuje vrchol celé Upanišady: důvěrné rozhovory Jádžňavalkji s králem Džanakou (Abhayaṃ vai janaka prāpto ’si, 4.2.4; Jyotir-brāhmaṇa — Ātmaivāsya jyotiḥ, asaṅgo hy ayaṃ puruṣaḥ, parama ānandaḥ, 4.3; Śārīraka-brāhmaṇa — brahmaiva san brahmāpyeti, neha nānāsti kiñcana, sa vā eṣa mahān aja ātmā, 4.4.22) i závěrečné loučení s Maitréjí (4.5–4.6).',
    parts: [
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/01-brahmany-1-2', sectionTitle: '4.1–4.2 Brāhmaṇy: Šest učitelů a Abhayaṃ vai janaka (4.1.1–4.2.4)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/02-brahmana-3a', sectionTitle: '4.3 Brāhmaṇa (I): Jyotir-brāhmaṇa — Sebe-světlé Já a sen (4.3.1–4.3.13)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/03-brahmana-3b', sectionTitle: '4.3 Brāhmaṇa (II): Asaṅga Puruṣa a věčný Zřitel (4.3.14–4.3.25)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/04-brahmana-3c', sectionTitle: '4.3 Brāhmaṇa (III): Parama Ānanda a odchod duše (4.3.26–4.3.38)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/05-brahmana-4a', sectionTitle: '4.4 Brāhmaṇa (I): Housenka, karma a Brahmaiva san brahmāpyeti (4.4.1–4.4.12)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/06-brahmana-4b', sectionTitle: '4.4 Brāhmaṇa (II): Neha nānāsti kiñcana a Mahān aja ātmā (4.4.13–4.4.25)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/07-brahmana-5a', sectionTitle: '4.5 Brāhmaṇa (I): Závěrečný rozhovor s Maitréjí — Láska k Já (4.5.1–4.5.9)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-04/08-brahmany-5b-6', sectionTitle: '4.5–4.6 Brāhmaṇy: Avināśī Ātmā, Vijñātāram kena a Vaṃśa II (4.5.10–4.6.3)' },
    ],
  },
  {
    id: 'brihadaranyaka-adhyaya-05',
    pdf: 'brihadaranyaka-adhyaya-05.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Bṛhadāraṇyaka-upaniṣad (Śukla Yajurveda)',
    title: 'बृहदारण्यकोपनिषद् · पञ्चमोऽध्यायः — 5. Adhyāya (Khila-kāṇḍa I)',
    subtitle: 'Kompletní studijní edice 5. Adhyāyi se Šankarovým komentářem (15 Brāhmaṇ · 33 manter ve FORMÁTU 4)',
    footerLeft: 'Bṛhadāraṇyaka-upaniṣad · 5. Adhyāya (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Pátá Adhyāya Bṛhadāraṇyaka-upaniṣady (Khila-kāṇḍa I · 15 Brāhmaṇ · 33 manter) shromažďuje slavné meditace a etické klenoty Yajurvédy: invokaci plnosti Pūrṇam adaḥ pūrṇam idam (5.1.1), trojí hřmění slabiky Da — Dāmyata, Datta, Dayadhvam (5.2), tajemství srdce hṛ-da-ya (5.3), Satya-vidyi (5.4–5.5), čtyři stopy posvátné Gāyatrī (5.14) a modlitbu umírajícího mudrce Hiraṇmayena pātreṇa (5.15).',
    parts: [
      { slug: 'upanisady/brihadaranyaka/adhyaya-05/01-brahmany-1-5', sectionTitle: '5.1–5.5 Brāhmaṇy: Pūrṇam adaḥ, Trojí Da a Satya-vidyā (5.1.1–5.5.4)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-05/02-brahmany-6-13', sectionTitle: '5.6–5.13 Brāhmaṇy: Manomaya, Vaiśvānara, Tapas a Prāṇa (5.6.1–5.13.4)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-05/03-brahmany-14-15', sectionTitle: '5.14–5.15 Brāhmaṇy: Gāyatrī-vidyā a Hiraṇmayena pātreṇa (5.14.1–5.15.4)' },
    ],
  },
  {
    id: 'brihadaranyaka-adhyaya-06',
    pdf: 'brihadaranyaka-adhyaya-06.pdf',
    eyebrow: 'Daśopaniṣad-śāṅkara-bhāṣya · Bṛhadāraṇyaka-upaniṣad (Śukla Yajurveda)',
    title: 'बृहदारण्यकोपनिषद् · षष्ठोऽध्यायः — 6. Adhyāya (Khila-kāṇḍa II)',
    subtitle: 'Kompletní studijní edice 6. Adhyāyi se Šankarovým komentářem (5 Brāhmaṇ · 75 manter ve FORMÁTU 4)',
    footerLeft: 'Bṛhadāraṇyaka-upaniṣad · 6. Adhyāya (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Šestá a závěrečná Adhyāya Bṛhadāraṇyaka-upaniṣady (Khila-kāṇḍa II · 5 Brāhmaṇ · 75 manter) přináší spor smyslů o prvenství životního dechu (Prāṇa-saṃvāda, 6.1), proslulou Pañcāgni-vidyi s cestami Devayāna (6.2.15) a Pitṛyāna (6.2.16), obřad Mantha s hymnem Madhu vātā ṛtāyate (6.3), védské posvěcení rodinného života včetně přání učené dcery (paṇḍitā duhitā, 6.4.17) a velký závěrečný rodokmen učitelů Śukla Yajurvédy (Vaṃśa, 6.5).',
    parts: [
      { slug: 'upanisady/brihadaranyaka/adhyaya-06/01-brahmana-1', sectionTitle: '6.1 Brāhmaṇa: Prāṇa-saṃvāda — Spor smyslů o prvenství (6.1.1–6.1.14)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-06/02-brahmana-2', sectionTitle: '6.2 Brāhmaṇa: Pañcāgni-vidyā — Pět ohňů, Devayāna a Pitṛyāna (6.2.1–6.2.16)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-06/03-brahmana-3', sectionTitle: '6.3 Brāhmaṇa: Obřad Mantha a hymnus Madhu vātā ṛtāyate (6.3.1–6.3.13)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-06/04-brahmana-4a', sectionTitle: '6.4 Brāhmaṇa (I): Posvěcení rodinného života (6.4.1–6.4.14)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-06/05-brahmana-4b', sectionTitle: '6.4 Brāhmaṇa (II): Paṇḍitā duhitā a Jātakarman (6.4.15–6.4.28)' },
      { slug: 'upanisady/brihadaranyaka/adhyaya-06/06-brahmana-5', sectionTitle: '6.5 Brāhmaṇa: Závěrečný Vaṃśa a kolofon celé Upanišady (6.5.1–6.5.4)' },
    ],
  },
  {
    id: 'svetasvatara-upanisad',
    pdf: 'svetasvatara-upanisad.pdf',
    eyebrow: 'Ekādaśopaniṣad-śāṅkara-bhāṣya · Śvetāśvatara-upaniṣad (Kṛṣṇa Yajurveda)',
    title: 'श्वेताश्वतरोपनिषद् — Śvetāśvatara-upaniṣad',
    subtitle: 'Kompletní studijní edice všech 6 Adhyāy (113 manter) se Šankarovým komentářem ve FORMÁTU 4',
    footerLeft: 'Śvetāśvatara-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Śvetāśvatara-upaniṣad (Kṛṣṇa Yajurveda · 6 Adhyāy · 113 manter) je v živé indické tradici advaita-védánty (Gita Press, Anandashrama) jedenáctou hlavní Upanišadou s komentářem Ádi Šankaráčárji. Spojuje vrcholnou nedvojnou filosofii (nirguṇa Brahman, māyā jako prakṛti a Pán jako māyin) s metodou meditace (dhyāna-yoga) a hlubokou oddaností k Bohu i učiteli (parā bhakti a guru-bhakti). Zahrnuje proslulé mantry Śṛṇvantu viśve amṛtasya putrāḥ (2.5), Māyāṃ tu prakṛtiṃ vidyāt (4.10), Eko devaḥ sarvabhūteṣu gūḍhaḥ — sākṣī cetā kevalo nirguṇaś ca (6.11) a Yasya deve parā bhaktiḥ (6.23).',
    parts: [
      { slug: 'upanisady/svetasvatara/00-santi-patha-a-uvod', sectionTitle: 'Śānti-pāṭha a Šankarův úvod (Upodghāta)' },
      { slug: 'upanisady/svetasvatara/01-adhyaya-01', sectionTitle: '1. Adhyāya: Kolo Brahman a trojí základ (Mantry 1.1–1.16)' },
      { slug: 'upanisady/svetasvatara/02-adhyaya-02', sectionTitle: '2. Adhyāya: Dhyāna-yoga a záře poznání (Mantry 2.1–2.17)' },
      { slug: 'upanisady/svetasvatara/03-adhyaya-03', sectionTitle: '3. Adhyāya: Puruṣa a jediný Pán Rudra-Śiva (Mantry 3.1–3.21)' },
      { slug: 'upanisady/svetasvatara/04-adhyaya-04', sectionTitle: '4. Adhyāya: Māyā jako prakṛti a dva ptáci na stromě (Mantry 4.1–4.22)' },
      { slug: 'upanisady/svetasvatara/05-adhyaya-05', sectionTitle: '5. Adhyāya: Vidyā a avidyā, tajemství individuální duše (Mantry 5.1–5.14)' },
      { slug: 'upanisady/svetasvatara/06-adhyaya-06', sectionTitle: '6. Adhyāya: Sākṣī cetā kevalo nirguṇaś ca a guru-bhakti (Mantry 6.1–6.23)' },
    ],
  },
  {
    id: 'nrsimha-purva-tapaniya-upanisad',
    pdf: 'nrsimha-purva-tapaniya-upanisad.pdf',
    eyebrow: 'Dvādaśopaniṣad-śāṅkara-bhāṣya · Nṛsiṃha-pūrva-tāpanīya-upaniṣad (Atharvaveda)',
    title: 'नृसिंहपूर्वतापनीयोपनिषत् — Nṛsiṃha-pūrva-tāpanīya-upaniṣad',
    subtitle: 'Kompletní studijní edice všech 5 Upanišad (31 oddílů) se Šankarovým komentářem ve FORMÁTU 4',
    footerLeft: 'Nṛsiṃha-pūrva-tāpanīya-upaniṣad (Śāṅkara-bhāṣya) — sankara.cz',
    intro:
      'Nṛsiṃha-pūrva-tāpanīya-upaniṣad (Atharvaveda · 5 Upanišad · 31 oddílů) je dvanáctou a závěrečnou tradiční Upanišadou se Śāṅkara-bhāṣyou, oficiálně zařazenou klášterem Śṛṅgerī Śāradā Pīṭham do souborného vydání Complete Works of Sri Sankaracharya (Vani Vilas Press, 10. svazek) i Anandashramy a bez výhrad uznávanou Svámím Vidyāraṇyou. V pěti vzestupných oddílech vykládá 32slabičného krále manter Nṛsiṃha-anuṣṭubh-mantrarāja (Ugraṃ vīraṃ mahāviṣṇuṃ...), jeho nedvojnou jednotu se slabikou Oṃ a Turīyou, čtyři doprovodné aṅga-mantry i posvátnou Mahācakru vedoucí k bezprostřednímu poznání sa brahma bhavati.',
    parts: [
      { slug: 'upanisady/nrsimha-purva-tapaniya/00-santi-patha-a-uvod', sectionTitle: 'Śānti-pāṭha a Šankarův úvod (Upodghāta)' },
      { slug: 'upanisady/nrsimha-purva-tapaniya/01-prathamopanisad', sectionTitle: '1. Upaniṣad (Prathamopaniṣad): Prvotní vody, Prajāpati a Ṛtaṃ satyaṃ paraṃ brahma (1.1–1.7)' },
      { slug: 'upanisady/nrsimha-purva-tapaniya/02-dvitiyopanisad', sectionTitle: '2. Upaniṣad (Dvitīyopaniṣad): Zjevení krále manter Nṛsiṃha-anuṣṭubh-mantrarāja (2.1–2.4)' },
      { slug: 'upanisady/nrsimha-purva-tapaniya/03-trtiyopanisad', sectionTitle: '3. Upaniṣad (Tṛtīyopaniṣad): Rozbor všech 11 slov Mantrarāji, Śakti a Bīja (3.1–3.6)' },
      { slug: 'upanisady/nrsimha-purva-tapaniya/04-caturthopanisad', sectionTitle: '4. Upaniṣad (Caturthopaniṣad): Čtyři aṅga-mantry — Praṇava, Sāvitrī, Yajur-lakṣmī a Nṛsiṃha-gāyatrī (4.1–4.4)' },
      { slug: 'upanisady/nrsimha-purva-tapaniya/05-pancamopanisad', sectionTitle: '5. Upaniṣad (Pañcamopaniṣad): Posvátná Mahācakra, lotos srdce a sa brahma bhavati (5.1–5.10)' },
    ],
  },
  {
    id: 'upadesasahasri-01',
    pdf: 'upadesasahasri-01-gadya.pdf',
    eyebrow: 'Ádi Šankaráčárja · Upadeśasāhasrī · 1. svazek (Gadyabandha)',
    title: 'उपदेशसाहस्री · गद्यबन्धः — 1. svazek: Prozaická část (Gadyabandha)',
    subtitle: 'Kompletní studijní edice prozaické části Upadeśasāhasrī (3 kapitoly · §§ 1–116) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Upadeśasāhasrī · 1. svazek: Gadyabandha (§§ 1–116) — sankara.cz',
    intro:
      'První svazek Upadeśasāhasrī („Tisíce poučení“) přináší kompletní prozaickou část (Gadyabandha, 3 kapitoly, 116 odstavců): 1. kapitolu o metodice učitele a kvalifikaci žáka (Śiṣyānuśāsana-vidhi, 1.1–1.44), 2. kapitolu jako živý rozhovor učitele a žáka o příčině saṃsāry a čistém Vědomí Avagati (Avagati-prakaraṇa, 2.45–2.111) a 3. kapitolu o kontemplaci rozlišování (Parisaṅkhyāna-prakaraṇa, 3.112–3.116).',
    parts: [
      { slug: 'upadesasahasri/gadya/01-kapitola-1a-par-01-22', sectionTitle: '1. kapitola I: Metodika učitele a smysl písma (Gadya 1.1–1.22)' },
      { slug: 'upadesasahasri/gadya/02-kapitola-1b-par-23-44', sectionTitle: '1. kapitola II: Kvalifikace žáka a praxe (Gadya 1.23–1.44)' },
      { slug: 'upadesasahasri/gadya/03-kapitola-2a-par-45-66', sectionTitle: '2. kapitola I: Dialog učitele a žáka o saṃsáře (Gadya 2.45–2.66)' },
      { slug: 'upadesasahasri/gadya/04-kapitola-2b-par-67-88', sectionTitle: '2. kapitola II: Rozlišení Svědka a Avagati (Gadya 2.67–2.88)' },
      { slug: 'upadesasahasri/gadya/05-kapitola-2c-par-89-111', sectionTitle: '2. kapitola III: Vyvrácení přenosu a rozpuštění omylu (Gadya 2.89–2.111)' },
      { slug: 'upadesasahasri/gadya/06-kapitola-3-par-112-116', sectionTitle: '3. kapitola: Parisaṅkhyāna — Meditace rozlišování (Gadya 3.112–3.116)' },
    ],
  },
  {
    id: 'upadesasahasri-02',
    pdf: 'upadesasahasri-02-padya-01-13.pdf',
    eyebrow: 'Ádi Šankaráčárja · Upadeśasāhasrī · 2. svazek (Padyabandha I)',
    title: 'उपदेशसाहस्री · पद्यबन्धः (१–१३) — 2. svazek: Kapitoly 1–13',
    subtitle: 'Kompletní studijní edice 1.–13. kapitoly veršované části (147 veršů) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Upadeśasāhasrī · 2. svazek: Padyabandha (Kapitoly 1–13) — sankara.cz',
    intro:
      'Druhý svazek otevírá veršovanou část (Padyabandha) spisu Upadeśasāhasrī prvními třinácti kapitolami (147 veršů): úvodní Upodghātou proti kombinaci činů a poznání (jñāna-karma-samuccaya), krátkými traktáty kapitol 2–9 o odstranění falešných přívlastků a ztišení mysli i hlubokými rozpravami o podstatě Zření (Dṛśi, kap. 10), Svědka (Īkṣitṛ, kap. 11), Světla Vědomí (Prakāśa, kap. 12) a bezsmyslového Já (Acakṣuṣṭva, kap. 13).',
    parts: [
      { slug: 'upadesasahasri/padya-01-13/01-kapitola-01', sectionTitle: '1. kapitola: Upodghāta (Verše 1.1–1.26)' },
      { slug: 'upadesasahasri/padya-01-13/02-kapitoly-02-06', sectionTitle: 'Kapitoly 2–6: Pratiṣedha, Īśvara, Pratyaya, Bhrānti, Viśeṣaṇāpoha (2.1–6.6)' },
      { slug: 'upadesasahasri/padya-01-13/03-kapitoly-07-09', sectionTitle: 'Kapitoly 7–9: Buddhyārūḍha, Mativilāpana, Sūkṣmatā-vyāpitva (7.1–9.9)' },
      { slug: 'upadesasahasri/padya-01-13/04-kapitoly-10-11', sectionTitle: 'Kapitoly 10–11: Dṛśi-svarūpa a Īkṣitṛtva (10.1–11.16)' },
      { slug: 'upadesasahasri/padya-01-13/05-kapitola-12', sectionTitle: '12. kapitola: Prakāśa — Světlo Vědomí (Verše 12.1–12.19)' },
      { slug: 'upadesasahasri/padya-01-13/06-kapitola-13', sectionTitle: '13. kapitola: Acakṣuṣṭva — Bez očí (Verše 13.1–13.27)' },
    ],
  },
  {
    id: 'upadesasahasri-03',
    pdf: 'upadesasahasri-03-padya-14-15.pdf',
    eyebrow: 'Ádi Šankaráčárja · Upadeśasāhasrī · 3. svazek (Padyabandha II)',
    title: 'उपदेशसाहस्री · पद्यबन्धः (१४–१५) — 3. svazek: Kapitoly 14–15',
    subtitle: 'Kompletní studijní edice 14. kapitoly (Svapna-smṛti) a 15. kapitoly (Nānyad-anyat) — 104 veršů ve FORMÁTU 4',
    footerLeft: 'Upadeśasāhasrī · 3. svazek: Padyabandha (Kapitoly 14–15) — sankara.cz',
    intro:
      'Třetí svazek Upadeśasāhasrī přináší dvě rozsáhlé epistemologické kapitoly (104 veršů): 14. kapitolu Svapna-smṛti (50 veršů) dokazující neproměnnost věčného Svědka rozborem snu a paměti, a 15. kapitolu Nānyad-anyat (54 veršů) o ontologické neměnnosti vlastní podstaty (svabhāva) a sebezářivosti Ātmanu.',
    parts: [
      { slug: 'upadesasahasri/padya-14-15/01-kapitola-14a-01-25', sectionTitle: '14. kapitola I: Svapna-smṛti (Verše 14.1–14.25)' },
      { slug: 'upadesasahasri/padya-14-15/02-kapitola-14b-26-50', sectionTitle: '14. kapitola II: Svapna-smṛti (Verše 14.26–14.50)' },
      { slug: 'upadesasahasri/padya-14-15/03-kapitola-15a-01-27', sectionTitle: '15. kapitola I: Nānyad-anyat (Verše 15.1–15.27)' },
      { slug: 'upadesasahasri/padya-14-15/04-kapitola-15b-28-54', sectionTitle: '15. kapitola II: Nānyad-anyat (Verše 15.28–15.54)' },
    ],
  },
  {
    id: 'upadesasahasri-04',
    pdf: 'upadesasahasri-04-padya-16-17.pdf',
    eyebrow: 'Ádi Šankaráčárja · Upadeśasāhasrī · 4. svazek (Padyabandha III)',
    title: 'उपदेशसाहस्री · पद्यबन्धः (१६–१७) — 4. svazek: Kapitoly 16–17',
    subtitle: 'Kompletní studijní edice 16. kapitoly (Pārthiva) a 17. kapitoly (Samyag-mati) — 162 veršů ve FORMÁTU 4',
    footerLeft: 'Upadeśasāhasrī · 4. svazek: Padyabandha (Kapitoly 16–17) — sankara.cz',
    intro:
      'Čtvrtý svazek Upadeśasāhasrī sdružuje 16. kapitolu Pārthiva (74 veršů) o složené povaze těla a pěti živlů včetně polemiky se školami sāṅkhya, vaiśeṣika a vijñāna-vāda, a 17. kapitolu Samyag-mati (88 veršů) o mechanismu pravého poznání (samyag-jñāna), třech stavech vědomí a rozpuštění klamu avidyi.',
    parts: [
      { slug: 'upadesasahasri/padya-16-17/01-kapitola-16a-01-25', sectionTitle: '16. kapitola I: Pārthiva (Verše 16.1–16.25)' },
      { slug: 'upadesasahasri/padya-16-17/02-kapitola-16b-26-50', sectionTitle: '16. kapitola II: Pārthiva (Verše 16.26–16.50)' },
      { slug: 'upadesasahasri/padya-16-17/03-kapitola-16c-51-74', sectionTitle: '16. kapitola III: Pārthiva (Verše 16.51–16.74)' },
      { slug: 'upadesasahasri/padya-16-17/04-kapitola-17a-01-30', sectionTitle: '17. kapitola I: Samyag-mati (Verše 17.1–17.30)' },
      { slug: 'upadesasahasri/padya-16-17/05-kapitola-17b-31-60', sectionTitle: '17. kapitola II: Samyag-mati (Verše 17.31–17.60)' },
      { slug: 'upadesasahasri/padya-16-17/06-kapitola-17c-61-89', sectionTitle: '17. kapitola III: Samyag-mati (Verše 17.61–17.88)' },
    ],
  },
  {
    id: 'upadesasahasri-05',
    pdf: 'upadesasahasri-05-padya-18a.pdf',
    eyebrow: 'Ádi Šankaráčárja · Upadeśasāhasrī · 5. svazek (Padyabandha IV)',
    title: 'उपदेशसाहस्री · तत्त्वमसिप्रकरणम् (१८.१–११६) — 5. svazek: Kapitola 18 I',
    subtitle: 'První polovina proslulé 18. kapitoly Tat tvam asi (verše 18.1–18.116) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Upadeśasāhasrī · 5. svazek: Kapitola 18 I (18.1–18.116) — sankara.cz',
    intro:
      'Pátý svazek přináší první polovinu monumentální 18. kapitoly (Tat tvam asi-prakaraṇa, verše 18.1–18.116): vyvrácení závislosti poznání na příkazu (niyoga / prasaṅkhyāna), slavnou Šankarovu teorii odrazu Vědomí v intelektu (ābhāsa-vāda — tvář v zrcadle), analýzu slova „já“ (ahaṃ-śabda) a metodu anvaya-vyatireka.',
    parts: [
      { slug: 'upadesasahasri/padya-18a/01-verse-001-020', sectionTitle: '18. kapitola · Verše 18.1–18.20 (Niyoga a nezávislost mokṣy)' },
      { slug: 'upadesasahasri/padya-18a/02-verse-021-040', sectionTitle: '18. kapitola · Verše 18.21–18.40 (Teorie odrazu — ābhāsa-vāda)' },
      { slug: 'upadesasahasri/padya-18a/03-verse-041-060', sectionTitle: '18. kapitola · Verše 18.41–18.60 (Buddhi-vṛtti a prasaṅkhyāna)' },
      { slug: 'upadesasahasri/padya-18a/04-verse-061-080', sectionTitle: '18. kapitola · Verše 18.61–18.80 (Slovo „já“ a intelekt)' },
      { slug: 'upadesasahasri/padya-18a/05-verse-081-098', sectionTitle: '18. kapitola · Verše 18.81–18.98 (Metoda anvaya-vyatireka)' },
      { slug: 'upadesasahasri/padya-18a/06-verse-099-116', sectionTitle: '18. kapitola · Verše 18.99–18.116 (Śabda-pramāṇa a desátý muž)' },
    ],
  },
  {
    id: 'upadesasahasri-06',
    pdf: 'upadesasahasri-06-padya-18b-19.pdf',
    eyebrow: 'Ádi Šankaráčárja · Upadeśasāhasrī · 6. svazek (Padyabandha V)',
    title: 'उपदेशसाहस्री · तत्त्वमसि (१८.११७–२२९) व ज्वरनाश (१९) — 6. svazek',
    subtitle: 'Dokončení 18. kapitoly Tat tvam asi (18.117–18.229) a závěrečná 19. kapitola Jvara-nāśa (19.1–19.28) ve FORMÁTU 4',
    footerLeft: 'Upadeśasāhasrī · 6. svazek: Kapitola 18 II a 19 — sankara.cz',
    intro:
      'Šestý a závěrečný svazek Upadeśasāhasrī dovršuje 18. kapitolu (Tat tvam asi, verše 18.117–18.229) rozborem sāmānādhikaraṇyi, modrého lotosu (nīlotpala), podobenství o desátém muži i bezprostřední jistoty Ahaṃ brahmāsmi, a uzavírá celý spis poetickou 19. kapitolou Jvara-nāśa (28 veršů) — laskavým rozhovorem Já s vlastní myslí, v němž mizí horečka saṃsāry.',
    parts: [
      { slug: 'upadesasahasri/padya-18b-19/01-verse-117-136', sectionTitle: '18. kapitola · Verše 18.117–18.136 (Přímý vhled z Tat tvam asi)' },
      { slug: 'upadesasahasri/padya-18b-19/02-verse-137-156', sectionTitle: '18. kapitola · Verše 18.137–18.156 (Polemika s mīmāṃsou a nyāyou)' },
      { slug: 'upadesasahasri/padya-18b-19/03-verse-157-176', sectionTitle: '18. kapitola · Verše 18.157–18.176 (Sāmānādhikaraṇya a nīlotpala)' },
      { slug: 'upadesasahasri/padya-18b-19/04-verse-177-196', sectionTitle: '18. kapitola · Verše 18.177–18.196 (Desátý muž a konec utrpení)' },
      { slug: 'upadesasahasri/padya-18b-19/05-verse-197-214', sectionTitle: '18. kapitola · Verše 18.197–18.211 (Bezprostřední Ahaṃ brahmāsmi)' },
      { slug: 'upadesasahasri/padya-18b-19/06-verse-215-232', sectionTitle: '18. kapitola · Verše 18.212–18.229 (Závěrečná syntéza 18. kapitoly)' },
      { slug: 'upadesasahasri/padya-18b-19/07-kapitola-19', sectionTitle: '19. kapitola: Jvara-nāśa — Dialog Já a mysli (Verše 19.1–19.28)' },
    ],
  },
  {
    id: 'drg-drsya-viveka',
    pdf: 'drg-drsya-viveka.pdf',
    eyebrow: 'Prakaraṇa-grantha advaita-védánty · Bhāratītīrtha / Svámí Vidyāraṇya',
    title: 'दृग्दृश्यविवेकः · Dṛg-dṛśya-viveka (Vākyasudhā)',
    subtitle: 'Kompletní studijní edice všech 46 veršů (Vidoucí a viděné, šest druhů samādhi a trojí jīva) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Dṛg-dṛśya-viveka (Rozlišení Vidoucího a viděného) — sankara.cz',
    intro:
      'Dṛg-dṛśya-viveka („Rozlišení Vidoucího a viděného“, zvaný též Vākyasudhā) je křišťálově přesný 46veršový traktát klasické Šankarovy advaita-védánty. Vede hledajícího od prostého pozorování zraku a mysli k neproměnnému Svědkovi (sākṣī), vysvětluje odraz Vědomí (cidābhāsa), dvojí moc māyi (āvaraṇa a vikṣepa), pět aspektů bytí (asti-bhāti-priya-nāma-rūpa), šest druhů vnitřního i vnějšího samādhi a rozlišení tří úrovní individuálního já (jīva) v jednotě Tat tvam asi.',
    parts: [
      { slug: 'drg-drsya-viveka/01-verse-01-15', sectionTitle: 'I. Verše 1–15: Vidoucí, viděné, odraz Vědomí a dvě síly māyi' },
      { slug: 'drg-drsya-viveka/02-verse-16-31', sectionTitle: 'II. Verše 16–31: Sat-cit-ānanda a šest druhů samādhi' },
      { slug: 'drg-drsya-viveka/03-verse-32-46', sectionTitle: 'III. Verše 32–46: Trojí jīva, Tat tvam asi a jīvanmukti' },
    ],
  },
  {
    id: 'pancadasi-01',
    pdf: 'pancadasi-01-kapitoly-01-02.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 1. svazek (Viveka-pañcaka I)',
    title: 'पञ्चदशी · तत्त्वविवेकः व पञ्चमहाभूतविवेकः — Kapitoly 1–2',
    subtitle: 'Kompletní studijní edice 1. kapitoly (Tattvaviveka, 65 v.) a 2. kapitoly (Pañcamahābhūtaviveka, 109 v.) — 174 veršů ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 1. svazek: Kapitoly 1–2 (Viveka-pañcaka I) — sankara.cz',
    intro:
      'První svazek monumentální učebnice advaita-védánty Pañcadaśī Svámího Vidyāraṇyi přináší první dvě kapitoly z pětice rozlišování (Viveka-pañcaka, celkem 174 veršů): 1. kapitolu Tattvaviveka (65 veršů) o jednotě Vědomí, māyi a avidyā, pañcīkaraṇě, pěti obalech a výkladu Tat tvam asi, a 2. kapitolu Pañcamahābhūtaviveka (109 veršů) o pěti živlech, vyvrácení śūnya-vādy a bezrozměrném nedvojném Bytí (Sad-brahma).',
    parts: [
      { slug: 'pancadasi/kapitoly-01-02/01-kapitola-01a-01-22', sectionTitle: '1. kapitola I: Tattvaviveka (Verše 1.1–1.22)' },
      { slug: 'pancadasi/kapitoly-01-02/02-kapitola-01b-23-44', sectionTitle: '1. kapitola II: Tattvaviveka (Verše 1.23–1.44)' },
      { slug: 'pancadasi/kapitoly-01-02/03-kapitola-01c-45-65', sectionTitle: '1. kapitola III: Tattvaviveka (Verše 1.45–1.65)' },
      { slug: 'pancadasi/kapitoly-01-02/04-kapitola-02a-01-28', sectionTitle: '2. kapitola I: Pañcamahābhūtaviveka (Verše 2.1–2.28)' },
      { slug: 'pancadasi/kapitoly-01-02/05-kapitola-02b-29-56', sectionTitle: '2. kapitola II: Pañcamahābhūtaviveka (Verše 2.29–2.56)' },
      { slug: 'pancadasi/kapitoly-01-02/06-kapitola-02c-57-83', sectionTitle: '2. kapitola III: Pañcamahābhūtaviveka (Verše 2.57–2.83)' },
      { slug: 'pancadasi/kapitoly-01-02/07-kapitola-02d-84-109', sectionTitle: '2. kapitola IV: Pañcamahābhūtaviveka (Verše 2.84–2.109)' },
    ],
  },
  {
    id: 'pancadasi-02',
    pdf: 'pancadasi-02-kapitoly-03-05.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 2. svazek (Viveka-pañcaka II)',
    title: 'पञ्चदशी · पञ्चकोश-, द्वैत- व महावाक्यविवेकः — Kapitoly 3–5',
    subtitle: 'Kompletní studijní edice 3. kapitoly (Pañcakośaviveka, 43 v.), 4. kapitoly (Dvaitaviveka, 69 v.) a 5. kapitoly (Mahāvākyaviveka, 8 v.) — 120 veršů ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 2. svazek: Kapitoly 3–5 (Viveka-pañcaka II) — sankara.cz',
    intro:
      'Druhý svazek dovršuje celý 1. oddíl Pañcadaśī (Viveka-pañcaka, kapitoly 3–5 · 120 veršů): 3. kapitolu Pañcakośaviveka (43 veršů) o rozlišení pěti obalů a Sat-cit-ānandě skryté v jeskyni srdce, 4. kapitolu Dvaitaviveka (69 veršů) o zásadním rozdílu mezi dvojností stvořenou Īśvarou a poutavým světem představ jīvy, a 5. kapitolu Mahāvākyaviveka (8 veršů) shrnující všechny čtyři velké výroky čtyř Véd.',
    parts: [
      { slug: 'pancadasi/kapitoly-03-05/01-kapitola-03a-01-22', sectionTitle: '3. kapitola I: Pañcakośaviveka (Verše 3.1–3.22)' },
      { slug: 'pancadasi/kapitoly-03-05/02-kapitola-03b-23-43', sectionTitle: '3. kapitola II: Pañcakośaviveka (Verše 3.23–3.43)' },
      { slug: 'pancadasi/kapitoly-03-05/03-kapitola-04a-01-23', sectionTitle: '4. kapitola I: Dvaitaviveka (Verše 4.1–4.23)' },
      { slug: 'pancadasi/kapitoly-03-05/04-kapitola-04b-24-46', sectionTitle: '4. kapitola II: Dvaitaviveka (Verše 4.24–4.46)' },
      { slug: 'pancadasi/kapitoly-03-05/05-kapitola-04c-47-69', sectionTitle: '4. kapitola III: Dvaitaviveka (Verše 4.47–4.69)' },
      { slug: 'pancadasi/kapitoly-03-05/06-kapitola-05-01-08', sectionTitle: '5. kapitola: Mahāvākyaviveka — Čtyři velké výroky (Verše 5.1–5.8)' },
    ],
  },
  {
    id: 'pancadasi-03',
    pdf: 'pancadasi-03-citradipa-a.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 3. svazek (Dīpa-pañcaka I)',
    title: 'पञ्चदशी · चित्रदीपः (भाग १) — 6. kapitola: Citradīpa I (6.1–6.145)',
    subtitle: 'První polovina 6. kapitoly Citradīpa (145 veršů — podobenství malovaného plátna, Kūṭastha, cidābhāsa a māyā) ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 3. svazek: 6. kapitola Citradīpa I (6.1–6.145) — sankara.cz',
    intro:
      'Třetí svazek zahajuje druhý oddíl Pañcadaśī (Dīpa-pañcaka) první polovinou slavné 6. kapitoly Citradīpa (145 veršů). Na názorném příměru čtyř fází malovaného plátna a čtyř prostorů rozlišuje Kūṭasthu od cidābhāsy, odhaluje vzájemné přenášení (adhyāsa), kritizuje dualistické a realistické školy a vykládá neuchopitelnou moc māyi a Īśvary.',
    parts: [
      { slug: 'pancadasi/kapitola-06a/01-verse-001-024', sectionTitle: '6. kapitola I: Malované plátno a čtvero Vědomí (Verše 6.1–6.24)' },
      { slug: 'pancadasi/kapitola-06a/02-verse-025-048', sectionTitle: '6. kapitola II: Kūṭastha, cidābhāsa a přirovnání prostorů (Verše 6.25–6.48)' },
      { slug: 'pancadasi/kapitola-06a/03-verse-049-072', sectionTitle: '6. kapitola III: Vzájemné přenášení (adhyāsa) a Svědek (Verše 6.49–6.72)' },
      { slug: 'pancadasi/kapitola-06a/04-verse-073-096', sectionTitle: '6. kapitola IV: Klam, sebepotvrzující Vědomí a pravda (Verše 6.73–6.96)' },
      { slug: 'pancadasi/kapitola-06a/05-verse-097-120', sectionTitle: '6. kapitola V: Přehled indických filosofických škol (Verše 6.97–6.120)' },
      { slug: 'pancadasi/kapitola-06a/06-verse-121-145', sectionTitle: '6. kapitola VI: Tři pohledy na māyu a Īśvara (Verše 6.121–6.145)' },
    ],
  },
  {
    id: 'pancadasi-04',
    pdf: 'pancadasi-04-citradipa-b.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 4. svazek (Dīpa-pañcaka II)',
    title: 'पञ्चदशी · चित्रदीपः (भाग २) — 6. kapitola: Citradīpa II (6.146–6.290)',
    subtitle: 'Druhá polovina 6. kapitoly Citradīpa (145 veršů — Antaryāmī, Īśvara-sṛṣṭi, vyvrácení dualismu a jīvanmukti) ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 4. svazek: 6. kapitola Citradīpa II (6.146–6.290) — sankara.cz',
    intro:
      'Čtvrtý svazek dovršuje 6. kapitolu Citradīpa (verše 6.146–6.290 · 145 veršů). Líčí vševědoucího Vnitřního vládce (Antaryāmī), Hiraṇyagarbhu a Virāṭa, objasňuje rozdíl mezi Īśvarovým a jīvovým tvořením, vyvrací námitky dualismu a vrcholí obrazem jīvanmukty žijícího svobodně uprostřed namalovaného plátna světa.',
    parts: [
      { slug: 'pancadasi/kapitola-06b/01-verse-146-169', sectionTitle: '6. kapitola VII: Vnitřní vládce (Antaryāmī) a kosmický řád (Verše 6.146–6.169)' },
      { slug: 'pancadasi/kapitola-06b/02-verse-170-193', sectionTitle: '6. kapitola VIII: Īśvara, Hiraṇyagarbha a sūtrātmā (Verše 6.170–6.193)' },
      { slug: 'pancadasi/kapitola-06b/03-verse-194-217', sectionTitle: '6. kapitola IX: Virāṭ a Īśvara-sṛṣṭi vs. jīva-sṛṣṭi (Verše 6.194–6.217)' },
      { slug: 'pancadasi/kapitola-06b/04-verse-218-241', sectionTitle: '6. kapitola X: Mithyātva světa a přímé poznání (Verše 6.218–6.241)' },
      { slug: 'pancadasi/kapitola-06b/05-verse-242-265', sectionTitle: '6. kapitola XI: Vyvrácení dualismu a opakování viveky (Verše 6.242–6.265)' },
      { slug: 'pancadasi/kapitola-06b/06-verse-266-290', sectionTitle: '6. kapitola XII: Svoboda jīvanmukty a závěr Citradīpy (Verše 6.266–6.290)' },
    ],
  },
  {
    id: 'pancadasi-05',
    pdf: 'pancadasi-05-trptidipa-a.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 5. svazek (Dīpa-pañcaka III)',
    title: 'पञ्चदशी · तृप्तिदीपः (भाग १) — 7. kapitola: Tṛptidīpa I (7.1–7.149)',
    subtitle: 'První polovina 7. kapitoly Tṛptidīpa (149 veršů — sedm stavů vědomí, desátý muž, mahāvākya a vairāgya) ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 5. svazek: 7. kapitola Tṛptidīpa I (7.1–7.149) — sankara.cz',
    intro:
      'Pátý svazek přináší první polovinu nejrozsáhlejší kapitoly Pañcadaśī — 7. kapitoly Tṛptidīpa („Lampa dokonalého naplnění“, verše 7.1–7.149). Na základě mantry Bṛhadāraṇyaka-upaniṣad 4.4.12 a podobenství o desátém muži vykládá sedm stavů vědomí, rozdíl parokṣa a aparokṣa poznání, bhāgalakṣaṇu, trojí cestu śravaṇa–manana–nididhyāsana i sílu odpoutanosti.',
    parts: [
      { slug: 'pancadasi/kapitola-07a/01-verse-001-025', sectionTitle: '7. kapitola I: Úvodní mantra a podobenství desátého muže (Verše 7.1–7.25)' },
      { slug: 'pancadasi/kapitola-07a/02-verse-026-050', sectionTitle: '7. kapitola II: Sedm stavů jīvy od nevědomosti k naplnění (Verše 7.26–7.50)' },
      { slug: 'pancadasi/kapitola-07a/03-verse-051-075', sectionTitle: '7. kapitola III: Parokṣa vs. aparokṣa poznání a Vākyavṛtti (Verše 7.51–7.75)' },
      { slug: 'pancadasi/kapitola-07a/04-verse-076-100', sectionTitle: '7. kapitola IV: Bhāgalakṣaṇā, akhaṇḍārtha a ayam asmi (Verše 7.76–7.100)' },
      { slug: 'pancadasi/kapitola-07a/05-verse-101-125', sectionTitle: '7. kapitola V: Śravaṇa, manana a stálé brahmābhyāsa (Verše 7.101–7.125)' },
      { slug: 'pancadasi/kapitola-07a/06-verse-126-149', sectionTitle: '7. kapitola VI: Rozlišování, neuhasitelná touha a vairāgya (Verše 7.126–7.149)' },
    ],
  },
  {
    id: 'pancadasi-06',
    pdf: 'pancadasi-06-trptidipa-b.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 6. svazek (Dīpa-pañcaka IV)',
    title: 'पञ्चदशी · तृप्तिदीपः (भाग २) — 7. kapitola: Tṛptidīpa II (7.150–7.298)',
    subtitle: 'Druhá polovina 7. kapitoly Tṛptidīpa (149 veršů — prārabdha-karma, jīvanmukti, vastusthiti a zpěv Dhanyo ’ham) ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 6. svazek: 7. kapitola Tṛptidīpa II (7.150–7.298) — sankara.cz',
    intro:
      'Šestý svazek dovršuje 7. kapitolu Tṛptidīpa (verše 7.150–7.298 · 149 veršů). Hluboce rozebírá působení prārabdha-karmy u osvobozeného mudrce, slavnou zásadu jīvanmuktivrataṃ nedaṃ kintu vastusthitiḥ khalu, zbavení žalu (śoka-mokṣa) a vrcholí radostným zpěvem naplnění Dhanyo ’ham („Šťasten jsem, šťasten jsem!“).',
    parts: [
      { slug: 'pancadasi/kapitola-07b/01-verse-150-174', sectionTitle: '7. kapitola VII: Osvobozený král, upražené semeno a indrajāla (Verše 7.150–7.174)' },
      { slug: 'pancadasi/kapitola-07b/02-verse-175-199', sectionTitle: '7. kapitola VIII: Prārabdha-karma a neotřesitelné poznání (Verše 7.175–7.199)' },
      { slug: 'pancadasi/kapitola-07b/03-verse-200-224', sectionTitle: '7. kapitola IX: Pravdivost Kūṭasthy a analýza tří těl (Verše 7.200–7.224)' },
      { slug: 'pancadasi/kapitola-07b/04-verse-225-249', sectionTitle: '7. kapitola X: Jvara tří těl, vastusthiti a rána desátého muže (Verše 7.225–7.249)' },
      { slug: 'pancadasi/kapitola-07b/05-verse-250-274', sectionTitle: '7. kapitola XI: Śoka-mokṣa, kṛtakṛtyatva a vyavahāra mudrce (Verše 7.250–7.274)' },
      { slug: 'pancadasi/kapitola-07b/06-verse-275-298', sectionTitle: '7. kapitola XII: Zpěv naplnění Dhanyo ’ham a závěr Tṛptidīpy (Verše 7.275–7.298)' },
    ],
  },
  {
    id: 'pancadasi-07',
    pdf: 'pancadasi-07-kapitoly-08-10.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 7. svazek (Dīpa-pañcaka V)',
    title: 'पञ्चदशी · कूटस्थ-, ध्यान- व नाटकदीपः — Kapitoly 8–10',
    subtitle: 'Kompletní studijní edice 8. kapitoly (Kūṭasthadīpa, 76 v.), 9. kapitoly (Dhyānadīpa, 158 v.) a 10. kapitoly (Nāṭakadīpa, 26 v.) — 260 veršů ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 7. svazek: Kapitoly 8–10 (Dīpa-pañcaka V) — sankara.cz',
    intro:
      'Sedmý svazek uzavírá celý druhý oddíl Pañcadaśī (Dīpa-pañcaka, kapitoly 8–10 · 260 veršů): 8. kapitolu Kūṭasthadīpa (76 veršů) s příměrem slunečního svitu na zdi a rozborem vṛtti-vyāpti a phala-vyāpti, 9. kapitolu Dhyānadīpa (158 veršů) o síle upāsany, saṃvādi-bhramě a nepřetržitém proudu meditace, a 10. kapitolu Nāṭakadīpa (26 veršů) se slavným obrazem divadelní lampy jako věčného Svědka.',
    parts: [
      { slug: 'pancadasi/kapitoly-08-10/01-kapitola-08a-01-26', sectionTitle: '8. kapitola I: Kūṭasthadīpa — Sluneční svit na zdi a cidābhāsa (Verše 8.1–8.26)' },
      { slug: 'pancadasi/kapitoly-08-10/02-kapitola-08b-27-52', sectionTitle: '8. kapitola II: Kūṭasthadīpa — Vṛtti-vyāpti a phala-vyāpti (Verše 8.27–8.52)' },
      { slug: 'pancadasi/kapitoly-08-10/03-kapitola-08c-53-76', sectionTitle: '8. kapitola III: Kūṭasthadīpa — Jednota Kūṭasthy a Brahman (Verše 8.53–8.76)' },
      { slug: 'pancadasi/kapitoly-08-10/04-kapitola-09a-01-27', sectionTitle: '9. kapitola I: Dhyānadīpa — Saṃvādi-bhrama a záře drahokamu (Verše 9.1–9.27)' },
      { slug: 'pancadasi/kapitoly-08-10/05-kapitola-09b-28-54', sectionTitle: '9. kapitola II: Dhyānadīpa — Kvalifikace a nirguṇa-upāsanā (Verše 9.28–9.54)' },
      { slug: 'pancadasi/kapitoly-08-10/06-kapitola-09c-55-80', sectionTitle: '9. kapitola III: Dhyānadīpa — Saguṇa i nirguṇa meditace (Verše 9.55–9.80)' },
      { slug: 'pancadasi/kapitoly-08-10/07-kapitola-09d-81-106', sectionTitle: '9. kapitola IV: Dhyānadīpa — Ahaṃ brahmāsmi a krama-mukti (Verše 9.81–9.106)' },
      { slug: 'pancadasi/kapitoly-08-10/08-kapitola-09e-107-132', sectionTitle: '9. kapitola V: Dhyānadīpa — Proud tailadhārāvat a svoboda (Verše 9.107–9.132)' },
      { slug: 'pancadasi/kapitoly-08-10/09-kapitola-09f-133-158', sectionTitle: '9. kapitola VI: Dhyānadīpa — Dovršení meditace a závěr (Verše 9.133–9.158)' },
      { slug: 'pancadasi/kapitoly-08-10/10-kapitola-10-01-26', sectionTitle: '10. kapitola: Nāṭakadīpa — Lampa na divadelním jevišti (Verše 10.1–10.26)' },
    ],
  },
  {
    id: 'pancadasi-08',
    pdf: 'pancadasi-08-kapitoly-11-12.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 8. svazek (Ānanda-pañcaka I)',
    title: 'पञ्चदशी · योगानन्दः व आत्मानन्दः — Kapitoly 11–12',
    subtitle: 'Kompletní studijní edice 11. kapitoly (Yogānanda, 134 v.) a 12. kapitoly (Ātmānanda, 90 v.) — 224 veršů ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 8. svazek: Kapitoly 11–12 (Ānanda-pañcaka I) — sankara.cz',
    intro:
      'Osmý svazek zahajuje třetí a závěrečný oddíl Pañcadaśī (Ānanda-pañcaka, kapitoly 11–12 · 224 veršů): 11. kapitolu Yogānanda (134 veršů) o trojí blaženosti, hlubokém spánku, ānandamaya-kośe a odlesku Brahmānandy v utišené mysli samādhi, a 12. kapitolu Ātmānanda (90 veršů) o Yājñavalkyově nauce Maitreyī, že jedině vlastní Já (Ātman) je nejvyšším a bezpodmínečným předmětem lásky.',
    parts: [
      { slug: 'pancadasi/kapitoly-11-12/01-kapitola-11a-01-27', sectionTitle: '11. kapitola I: Yogānanda — Trojí blaženost a Taittirīya-upaniṣad (Verše 11.1–11.27)' },
      { slug: 'pancadasi/kapitoly-11-12/02-kapitola-11b-28-54', sectionTitle: '11. kapitola II: Yogānanda — Hluboký spánek a ānandamaya-kośa (Verše 11.28–11.54)' },
      { slug: 'pancadasi/kapitoly-11-12/03-kapitola-11c-55-81', sectionTitle: '11. kapitola III: Yogānanda — Pět obalů a Māṇḍūkya-upaniṣad (Verše 11.55–11.81)' },
      { slug: 'pancadasi/kapitoly-11-12/04-kapitola-11d-82-108', sectionTitle: '11. kapitola IV: Yogānanda — Sattvická mysl a odlesk blaženosti (Verše 11.82–11.108)' },
      { slug: 'pancadasi/kapitoly-11-12/05-kapitola-11e-109-134', sectionTitle: '11. kapitola V: Yogānanda — Samādhi a závěr 11. kapitoly (Verše 11.109–11.134)' },
      { slug: 'pancadasi/kapitoly-11-12/06-kapitola-12a-01-23', sectionTitle: '12. kapitola I: Ātmānanda — Yājñavalkyova nauka Maitreyī (Verše 12.1–12.23)' },
      { slug: 'pancadasi/kapitoly-11-12/07-kapitola-12b-24-46', sectionTitle: '12. kapitola II: Ātmānanda — Trojí já a stupně lásky (Verše 12.24–12.46)' },
      { slug: 'pancadasi/kapitoly-11-12/08-kapitola-12c-47-68', sectionTitle: '12. kapitola III: Ātmānanda — Přirozená láska k vlastnímu bytí (Verše 12.47–12.68)' },
      { slug: 'pancadasi/kapitoly-11-12/09-kapitola-12d-69-90', sectionTitle: '12. kapitola IV: Ātmānanda — Bezpodmínečná láska a závěr (Verše 12.69–12.90)' },
    ],
  },
  {
    id: 'pancadasi-09',
    pdf: 'pancadasi-09-kapitoly-13-15.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Pañcadaśī · 9. svazek (Ānanda-pañcaka II — Závěr díla)',
    title: 'पञ्चदशी · अद्वैत-, विद्या- व विषयानन्दः — Kapitoly 13–15',
    subtitle: 'Kompletní studijní edice 13. kapitoly (Advaitānanda, 105 v.), 14. kapitoly (Vidyānanda, 65 v.) a 15. kapitoly (Viṣayānanda, 35 v.) — 205 veršů ve FORMÁTU 4',
    footerLeft: 'Pañcadaśī · 9. svazek: Kapitoly 13–15 (Závěr Pañcadaśī) — sankara.cz',
    intro:
      'Devátý a závěrečný svazek korunuje celé dílo Pañcadaśī (15 kapitol · 1 571 veršů) závěrečnými třemi kapitolami oddílu Ānanda-pañcaka (205 veršů): 13. kapitolou Advaitānanda (105 veršů) o nedvojné blaženosti Brahman bez rozporů, 14. kapitolou Vidyānanda (65 veršů) o čtyřech plodech poznání a stupnici blaženosti Taittirīya-upaniṣad a 15. kapitolou Viṣayānanda (35 veršů) odhalující každý záblesk světské radosti jako odlesk jediného Brahmānandy.',
    parts: [
      { slug: 'pancadasi/kapitoly-13-15/01-kapitola-13a-01-26', sectionTitle: '13. kapitola I: Advaitānanda — Ākāśa, māyā a śakti v Brahman (Verše 13.1–13.26)' },
      { slug: 'pancadasi/kapitoly-13-15/02-kapitola-13b-27-52', sectionTitle: '13. kapitola II: Advaitānanda — Ārambhaṇa-śruti, hlína a nádoby (Verše 13.27–13.52)' },
      { slug: 'pancadasi/kapitoly-13-15/03-kapitola-13c-53-78', sectionTitle: '13. kapitola III: Advaitānanda — Příměr snu, zrcadla a zlata (Verše 13.53–13.78)' },
      { slug: 'pancadasi/kapitoly-13-15/04-kapitola-13d-79-105', sectionTitle: '13. kapitola IV: Advaitānanda — Moře a vlny, závěr 13. kapitoly (Verše 13.79–13.105)' },
      { slug: 'pancadasi/kapitoly-13-15/05-kapitola-14a-01-22', sectionTitle: '14. kapitola I: Vidyānanda — Čtyři plody osvobozujícího poznání (Verše 14.1–14.22)' },
      { slug: 'pancadasi/kapitoly-13-15/06-kapitola-14b-23-44', sectionTitle: '14. kapitola II: Vidyānanda — Stupnice blaženosti Taittirīya-upaniṣad (Verše 14.23–14.44)' },
      { slug: 'pancadasi/kapitoly-13-15/07-kapitola-14c-45-65', sectionTitle: '14. kapitola III: Vidyānanda — Bezmezná blaženost śrotriyi a závěr (Verše 14.45–14.65)' },
      { slug: 'pancadasi/kapitoly-13-15/08-kapitola-15-01-35', sectionTitle: '15. kapitola: Viṣayānanda — Odlesk Brahmānandy a závěr Pañcadaśī (Verše 15.1–15.35)' },
    ],
  },
  {
    id: 'vedantasara-01',
    pdf: 'vedantasara-01.pdf',
    eyebrow: 'Sadānanda Yogīndra · Vedāntasāra · 1. část (Oddíly 1–115)',
    title: 'वेदान्तसारः (भाग १) · Vedāntasāra — 1. část (§§ 1–115)',
    subtitle: 'Kompletní studijní edice 1. části (Anubandha-catuṣṭaya, Sādhana-catuṣṭaya a Adhyāropa · 115 oddílů ve FORMÁTU 4)',
    footerLeft: 'Vedāntasāra · 1. část (§§ 1–115) — sankara.cz',
    intro:
      'První část klasické učebnice Vedāntasāra („Esence védánty“) Sadānandy Yogīndry (oddíly 1–115) systematicky představuje čtyři předběžné náležitosti studia (anubandha-catuṣṭaya), čtverou průpravu žáka (sādhana-catuṣṭaya) a metodiku přenesení (adhyāropa): nevědomost ajñāna se silami āvaraṇa a vikṣepa, Īśvaru a Prājñu, jemné tělo s pěti prāṇami (Hiraṇyagarbha a Taijasa), zpěternění živlů (pañcīkaraṇa) a hrubý vesmír (Virāṭ a Viśva).',
    parts: [
      { slug: 'vedantasara/cast-01/01-oddily-001-019', sectionTitle: 'I. Úvod a Anubandha-catuṣṭaya (Oddíly 1–19)' },
      { slug: 'vedantasara/cast-01/02-oddily-020-038', sectionTitle: 'II. Sādhana-catuṣṭaya a úvod k Adhyāropě (Oddíly 20–38)' },
      { slug: 'vedantasara/cast-01/03-oddily-039-057', sectionTitle: 'III. Īśvara, Prājña, Turīya a dvě síly nevědomosti (Oddíly 39–57)' },
      { slug: 'vedantasara/cast-01/04-oddily-058-076', sectionTitle: 'IV. Jemné živly a sedmnáctičlenné jemné tělo (Oddíly 58–76)' },
      { slug: 'vedantasara/cast-01/05-oddily-077-096', sectionTitle: 'V. Hiraṇyagarbha, Taijasa a pañcīkaraṇa (Oddíly 77–96)' },
      { slug: 'vedantasara/cast-01/06-oddily-097-115', sectionTitle: 'VI. Hrubý vesmír, Vaiśvānara a Viśva (Oddíly 97–115)' },
    ],
  },
  {
    id: 'vedantasara-02',
    pdf: 'vedantasara-02.pdf',
    eyebrow: 'Sadānanda Yogīndra · Vedāntasāra · 2. část (Oddíly 116–227)',
    title: 'वेदान्तसारः (भाग २) · Vedāntasāra — 2. část (§§ 116–227)',
    subtitle: 'Kompletní studijní edice 2. části (Apavāda, Mahāvākya Tat tvam asi, Samādhi a Jīvanmukti · 112 oddílů ve FORMÁTU 4)',
    footerLeft: 'Vedāntasāra · 2. část (§§ 116–227) — sankara.cz',
    intro:
      'Druhá část uzavírá klasický traktát Vedāntasāra (oddíly 116–227): po vyvrácení mylných pojetí Já rozvíjí zrušení přenesení (apavāda), podrobný rozbor velkých výroků Tat tvam asi (bhāgatyāga-lakṣaṇā) a Ahaṃ brahmāsmi, šest znaků správného výkladu (ṣaḍvidha-liṅga), osmidílnou praxi savikalpa a nirvikalpa-samādhi, překonání čtyř překážek meditace i vrcholný obraz osvobození zaživa (jīvanmukti) a konečné svobody (videhamukti).',
    parts: [
      { slug: 'vedantasara/cast-02/01-oddily-116-135', sectionTitle: 'VII. Přehled a vyvrácení mylných pojetí Já (Oddíly 116–135)' },
      { slug: 'vedantasara/cast-02/02-oddily-136-154', sectionTitle: 'VIII. Apavāda a úvod k výroku Tat tvam asi (Oddíly 136–154)' },
      { slug: 'vedantasara/cast-02/03-oddily-155-173', sectionTitle: 'IX. Bhāgatyāga-lakṣaṇā a Ahaṃ brahmāsmi (Oddíly 155–173)' },
      { slug: 'vedantasara/cast-02/04-oddily-174-192', sectionTitle: 'X. Brahmākāra-vṛtti, śravaṇa a šest znaků (Oddíly 174–192)' },
      { slug: 'vedantasara/cast-02/05-oddily-193-210', sectionTitle: 'XI. Savikalpa a nirvikalpa-samādhi a překážky (Oddíly 193–210)' },
      { slug: 'vedantasara/cast-02/06-oddily-211-227', sectionTitle: 'XII. Jīvanmukti, videhamukti a závěr spisu (Oddíly 211–227)' },
    ],
  },
  {
    id: 'naiskarmyasiddhi-01',
    pdf: 'naiskarmyasiddhi-01.pdf',
    eyebrow: 'Suréšvaráčárja · Naiṣkarmyasiddhi · 1. část (Kapitoly 1–2)',
    title: 'नैष्कर्म्यसिद्धिः (भाग १) · Naiṣkarmyasiddhi — 1. a 2. kapitola',
    subtitle: 'Kompletní studijní edice 1. kapitoly (100 veršů) a 2. kapitoly (119 veršů) — 219 veršů ve FORMÁTU 4',
    footerLeft: 'Naiṣkarmyasiddhi · 1. část (1. a 2. kapitola) — sankara.cz',
    intro:
      'První svazek proslulého traktátu Naiṣkarmyasiddhi Suréšvaráčárji, přímého žáka Ádi Šankaráčárji (219 veršů): v 1. kapitole (100 veršů) autor vyvrací možnost dosáhnout osvobození obřadním činem nebo kombinací poznání a karmy (jñāna-karma-samuccaya) a vymezuje karmu jako očistu mysli; ve 2. kapitole (119 veršů) pak metodou anvaya-vyatireka odlišuje sebezářivého Svědka (Pratyagātman) od těla, smyslů i ahaṅkāry a vyvrací námitky sāṅkhyi, nyāyi a buddhismu.',
    parts: [
      { slug: 'naiskarmyasiddhi/cast-01/01-kapitola-01a-01-25', sectionTitle: '1. kapitola I: Úvod, cesta činu a poznání (Verše 1.1–1.25)' },
      { slug: 'naiskarmyasiddhi/cast-01/02-kapitola-01b-26-50', sectionTitle: '1. kapitola II: Očista mysli a jñāna-karma-samuccaya (Verše 1.26–1.50)' },
      { slug: 'naiskarmyasiddhi/cast-01/03-kapitola-01c-51-75', sectionTitle: '1. kapitola III: Světlo poznání a temnota karmy (Verše 1.51–1.75)' },
      { slug: 'naiskarmyasiddhi/cast-01/04-kapitola-01d-76-100', sectionTitle: '1. kapitola IV: Vyvrácení niyogy a závěr 1. kapitoly (Verše 1.76–1.100)' },
      { slug: 'naiskarmyasiddhi/cast-01/05-kapitola-02a-01-30', sectionTitle: '2. kapitola I: Zkoumání významu slova Tvam (Verše 2.1–2.30)' },
      { slug: 'naiskarmyasiddhi/cast-01/06-kapitola-02b-31-60', sectionTitle: '2. kapitola II: Svědek a sebezářivost Vědomí (Verše 2.31–2.60)' },
      { slug: 'naiskarmyasiddhi/cast-01/07-kapitola-02c-61-90', sectionTitle: '2. kapitola III: Polemika se sāṅkhyou a nyāyou (Verše 2.61–2.90)' },
      { slug: 'naiskarmyasiddhi/cast-01/08-kapitola-02d-91-119', sectionTitle: '2. kapitola IV: Vyvrácení buddhismu a závěr 2. kapitoly (Verše 2.91–2.119)' },
    ],
  },
  {
    id: 'naiskarmyasiddhi-02',
    pdf: 'naiskarmyasiddhi-02.pdf',
    eyebrow: 'Suréšvaráčárja · Naiṣkarmyasiddhi · 2. část (Kapitoly 3–4)',
    title: 'नैष्कर्म्यसिद्धिः (भाग २) · Naiṣkarmyasiddhi — 3. a 4. kapitola',
    subtitle: 'Kompletní studijní edice 3. kapitoly (126 veršů) a 4. kapitoly (78 veršů) — 204 veršů ve FORMÁTU 4',
    footerLeft: 'Naiṣkarmyasiddhi · 2. část (3. a 4. kapitola) — sankara.cz',
    intro:
      'Druhý svazek dovršuje celý traktát Naiṣkarmyasiddhi Suréšvaráčárji (204 veršů): ve 3. kapitole (126 veršů) rozebírá velký výrok Tat tvam asi trojím sémantickým vztahem, povahu avidyā a slavné podobenství desátého muže (daśama-dṛṣṭānta), a ve 4. kapitole (78 veršů) shrnuje celé dílo, cituje Ádi Šankaráčárju a Gauḍapádu a oslavuje přirozené ctnosti i svobodu jīvanmukty.',
    parts: [
      { slug: 'naiskarmyasiddhi/cast-02/01-kapitola-03a-01-32', sectionTitle: '3. kapitola I: Velký výrok Tat tvam asi (Verše 3.1–3.32)' },
      { slug: 'naiskarmyasiddhi/cast-02/02-kapitola-03b-33-64', sectionTitle: '3. kapitola II: Povaha avidyā a desátý muž (Verše 3.33–3.64)' },
      { slug: 'naiskarmyasiddhi/cast-02/03-kapitola-03c-65-95', sectionTitle: '3. kapitola III: Zrcadlo, světlo a vyvrácení prasaṅkhyāny (Verše 3.65–3.95)' },
      { slug: 'naiskarmyasiddhi/cast-02/04-kapitola-03d-96-126', sectionTitle: '3. kapitola IV: Rozpuštění nevědomosti a závěr 3. kapitoly (Verše 3.96–3.126)' },
      { slug: 'naiskarmyasiddhi/cast-02/05-kapitola-04a-01-26', sectionTitle: '4. kapitola I: Shrnutí 1. a 2. kapitoly (Verše 4.1–4.26)' },
      { slug: 'naiskarmyasiddhi/cast-02/06-kapitola-04b-27-52', sectionTitle: '4. kapitola II: Svědectví Šankary a Gauḍapády (Verše 4.27–4.52)' },
      { slug: 'naiskarmyasiddhi/cast-02/07-kapitola-04c-53-78', sectionTitle: '4. kapitola III: Znaky jīvanmukty a závěr díla (Verše 4.53–4.78)' },
    ],
  },
  {
    id: 'jivanmukti-viveka-01',
    pdf: 'jivanmukti-viveka-01.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Prakaraṇa-grantha advaita-védánty · 1. část',
    title: 'जीवन्मुक्तिविवेकः · Jīvanmuktiviveka — 1. část (1. a 2. Prakaraṇa)',
    subtitle: 'Kompletní studijní edice 1. a 2. Prakaraṇy (Jīvanmukti-pramāṇa a Vāsanā-kṣaya · 80 oddílů ve FORMÁTU 4 s etymologií slov)',
    footerLeft: 'Jīvanmuktiviveka · 1. část (1. a 2. Prakaraṇa) — sankara.cz',
    intro:
      'První svazek spisu Jīvanmuktiviveka Svámího Vidyāraṇyi (80 oddílů) přináší 1. Prakaraṇu (Jīvanmukti-pramāṇa, 1.1–1.40) s důkazy osvobození zaživa z Upanišad, Bhagavadgíty, Yogavāsiṣṭhy a Bhāgavatapurāṇy i rozlišením vividīṣā- a vidvat-saṃnyāsy, a 2. Prakaraṇu (Vāsanā-kṣaya, 2.1–2.40) o trojici tattvajñāna–vāsanākṣaya–manonāśa, překonání trojí nečisté vāsany a pěstování čistých sklonů srdce.',
    parts: [
      { slug: 'jivanmukti-viveka/cast-01/01-prakarana-01a-01-20', sectionTitle: '1. Prakaraṇa I: Důkazy jīvanmukti ze śruti a dvojí saṃnyāsa (1.1–1.20)' },
      { slug: 'jivanmukti-viveka/cast-01/02-prakarana-01b-21-40', sectionTitle: '1. Prakaraṇa II: Sthitaprajña, guṇātīta a znaky jīvanmukty (1.21–1.40)' },
      { slug: 'jivanmukti-viveka/cast-01/03-prakarana-02a-01-20', sectionTitle: '2. Prakaraṇa I: Tři pilíře jīvanmukti a trojí nečistá vāsanā (2.1–2.20)' },
      { slug: 'jivanmukti-viveka/cast-01/04-prakarana-02b-21-40', sectionTitle: '2. Prakaraṇa II: Čisté vāsany, ctnosti srdce a vykořenění sklonů (2.21–2.40)' },
    ],
  },
  {
    id: 'jivanmukti-viveka-02',
    pdf: 'jivanmukti-viveka-02.pdf',
    eyebrow: 'Svámí Vidyāraṇya · Prakaraṇa-grantha advaita-védánty · 2. část',
    title: 'जीवन्मुक्तिविवेकः · Jīvanmuktiviveka — 2. část (3., 4. a 5. Prakaraṇa)',
    subtitle: 'Kompletní studijní edice 3., 4. a 5. Prakaraṇy (Mano-nāśa, Svarūpa-siddhi-prayojana a Vidvat-saṃnyāsa · 80 oddílů ve FORMÁTU 4 s etymologií slov)',
    footerLeft: 'Jīvanmuktiviveka · 2. část (3.–5. Prakaraṇa) — sankara.cz',
    intro:
      'Druhý svazek spisu Jīvanmuktiviveka Svámího Vidyāraṇyi (80 oddílů) obsahuje 3. Prakaraṇu (Mano-nāśa, 3.1–3.40) o rozpuštění mysli poznáním, Patañjaliho jógou, prāṇāyāmou a sedmi jñāna-bhūmikami, 4. Prakaraṇu (Svarūpa-siddhi-prayojana, 4.1–4.20) o pěti vznešených účelech jīvanmukti a 5. Prakaraṇu (Vidvat-saṃnyāsa, 5.1–5.20) o odříkání mudrce, paramahaṃsovi, avadhūtovi a závěru celého díla.',
    parts: [
      { slug: 'jivanmukti-viveka/cast-02/01-prakarana-03a-01-20', sectionTitle: '3. Prakaraṇa I: Rozpuštění mysli, Patañjaliho jóga a prāṇāyāma (3.1–3.20)' },
      { slug: 'jivanmukti-viveka/cast-02/02-prakarana-03b-21-40', sectionTitle: '3. Prakaraṇa II: Svarūpa- vs. arūpa-manonāśa a sedm jñāna-bhūmik (3.21–3.40)' },
      { slug: 'jivanmukti-viveka/cast-02/03-prakarana-04-01-20', sectionTitle: '4. Prakaraṇa: Pět účelů a plodů jīvanmukti — Svarūpa-siddhi-prayojana (4.1–4.20)' },
      { slug: 'jivanmukti-viveka/cast-02/04-prakarana-05-01-20', sectionTitle: '5. Prakaraṇa: Vidvat-saṃnyāsa, paramahaṃsa, avadhūta a závěr díla (5.1–5.20)' },
    ],
  },
  {
    id: 'sanatsujatiya',
    pdf: 'sanatsujatiya.pdf',
    eyebrow: 'Itihāsa-bhāṣyāṇi · Mahābhārata (Udyoga-parva) · Śāṅkara-bhāṣya',
    title: 'सनत्सुजातीयभाष्यम् — Sanatsujātīya (Komentář Ádi Šankaráčárji)',
    subtitle: 'Kompletní studijní edice všech 4 Adhyāy (131 veršů) se Šankarovým komentářem ve FORMÁTU 4',
    footerLeft: 'Sanatsujātīya-śāṅkara-bhāṣya (Mahābhārata · Udyoga-parva) — sankara.cz',
    intro:
      'Sanatsujātīya (Mahābhārata, Udyoga-parva · 4 Adhyāye · 131 veršů) je jedním ze dvou vrcholných mahābháratských spisů (vedle Viṣṇu-sahasranāma), které Ádi Šankaráčárja opatřil samostatným komentářem (Śāṅkara-bhāṣya) mimo rámec Bhagavadgíty. V tajném nočním rozhovoru bezseného krále Dhṛtarāṣṭry s věčným mudrcem Sanatsudžátou odhaluje, že pravou smrtí není zánik těla, nýbrž nepozornost vůči Já (pramāda), a pravou nesmrtelností stálá bdělost v poznání Brahman (apramāda), vykládá pravé ticho (mauna), dvanáct neřestí a dvanáct ctností, čtyři čtvrtiny zrání poznání v brahmacaryi a vrcholí světelným hymnem na věčné Brahman (Yoginas taṃ prapaśyanti bhagavantaṃ sanātanam).',
    parts: [
      { slug: 'sanatsujatiya/00-uvod-vidura-a-sanatsujata', sectionTitle: 'Šankarův úvod (Upodghāta) a přivolání mudrce Sanatsudžáty (Udyoga-parva 41)' },
      { slug: 'sanatsujatiya/01-adhyaya-01a-verse-01-20', sectionTitle: '1. Adhyāya I: Pramāda je smrt, Apramāda nesmrtelnost (Verše 1.1–1.20)' },
      { slug: 'sanatsujatiya/02-adhyaya-01b-verse-21-41', sectionTitle: '1. Adhyāya II: Pomíjivost obětí a znaky pravého znalce Brahman (Verše 1.21–1.41)' },
      { slug: 'sanatsujatiya/03-adhyaya-02-verse-01-32', sectionTitle: '2. Adhyāya: Pravé Mauna, 12 neřestí a 12 ctností (Verše 2.1–2.32)' },
      { slug: 'sanatsujatiya/04-adhyaya-03-verse-01-31', sectionTitle: '3. Adhyāya: Brahmacarya, 4 čtvrtiny poznání a vnitřní Puruṣa (Verše 3.1–3.31)' },
      { slug: 'sanatsujatiya/05-adhyaya-04-verse-01-27', sectionTitle: '4. Adhyāya: Mahad yaśaḥ — Yoginas taṃ prapaśyanti a závěr díla (Verše 4.1–4.27)' },
    ],
  },
  {
    id: 'visnu-sahasranama',
    pdf: 'visnu-sahasranama.pdf',
    eyebrow: 'Itihāsa-bhāṣyāṇi · Mahābhārata (Anuśāsana-parva) · Śāṅkara-bhāṣya',
    title: 'श्रीविष्णुसहस्रनामभाष्यम् — Viṣṇu-sahasranāma (Komentář Ádi Šankaráčárji)',
    subtitle: 'Kompletní studijní edice všech 107 kanonických veršů (1 000 svatých jmen) včetně Upodghāty, Pūrva-pīṭhiky, Dhyāny a Phala-śruti ve FORMÁTU 4',
    footerLeft: 'Viṣṇu-sahasranāma-śāṅkara-bhāṣya (Mahābhārata · Anuśāsana-parva) — sankara.cz',
    intro:
      'Śrī Viṣṇu-sahasranāma-bhāṣya (Mahābhārata, Anuśāsana-parva · Adhyāya 149 · 107 veršů · 1 000 svatých jmen) je jedním z nejmilovanějších a nejvlivnějších komentářů Ádi Šankaráčárji. V odpovědi umírajícího děda Bhīṣmy na šest zásadních otázek krále Yudhiṣṭhiry (Kim ekaṃ daivataṃ loke?) předkládá tisíc posvátných jmen Pána Viṣṇua od Viśvam (1) až po Sarvapraharaṇāyudhaḥ (1000) a v Šankarově nedvojném výkladu odhaluje, že každé božské jméno, ctnost i kosmický čin ukazují k jedinému bezpřívlastkovému Parabrahman totožnému s naším pravým Já (Ātman).',
    parts: [
      { slug: 'visnu-sahasranama/00-upodghata-a-purva-pithika', sectionTitle: 'Šankarova předmluva (Upodghāta), 6 otázek Judhišthiry (Pūrva-pīṭhikā) a Dhyāna' },
      { slug: 'visnu-sahasranama/01-sloky-001-012', sectionTitle: 'Verše 1–12: Viśvam, Viṣṇuḥ, Vaṣaṭkāraḥ až Vṛṣākṛtiḥ' },
      { slug: 'visnu-sahasranama/02-sloky-013-024', sectionTitle: 'Verše 13–24: Rudraḥ, Bahuśirāḥ až Sahasramūrdhā Viśvātmā Sahasrapāt' },
      { slug: 'visnu-sahasranama/03-sloky-025-036', sectionTitle: 'Verše 25–36: Āvartanaḥ, Nivṛttātmā až Vāsudevaḥ Purandaraḥ' },
      { slug: 'visnu-sahasranama/04-sloky-037-048', sectionTitle: 'Verše 37–48: Aśokaḥ, Tāraṇaḥ až Sarvajño Jñānam Uttamam' },
      { slug: 'visnu-sahasranama/05-sloky-049-060', sectionTitle: 'Verše 49–60: Suvrataḥ, Sumukhaḥ až Bhagavān Sahiṣṇur Gatisattamaḥ' },
      { slug: 'visnu-sahasranama/06-sloky-061-072', sectionTitle: 'Verše 61–72: Sudhanvā, Khaṇḍaparaśuḥ až Mahāyajño Mahāhaviḥ' },
      { slug: 'visnu-sahasranama/07-sloky-073-084', sectionTitle: 'Verše 73–84: Stavyaḥ, Pūrṇaḥ až Indrakarmā Kṛtāgamaḥ' },
      { slug: 'visnu-sahasranama/08-sloky-085-096', sectionTitle: 'Verše 85–96: Udbhavaḥ, Sundaraḥ až Svastibhuk Svastidakṣiṇaḥ' },
      { slug: 'visnu-sahasranama/09-sloky-097-107', sectionTitle: 'Verše 97–107: Araudraḥ, Tattvaṃ Tattvavid Ekātmā až Sarvapraharaṇāyudhaḥ (1000. jméno)' },
      { slug: 'visnu-sahasranama/10-phala-sruti', sectionTitle: 'Uttara-pīṭhikā, Phala-śruti (Vanamālī, Śrī Rāma Rāma Rāmeti, Kāyena vācā) a závěrečný kolofon' },
    ],
  },
  {
    id: 'bhaja-govindam',
    pdf: 'bhaja-govindam.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Moha-mudgara',
    title: 'भज गोविन्दम् (मोहमुद्गरः) — Bhaja Govindam',
    subtitle: 'Kompletní studijní edice všech 31 veršů (Dvādaśa- a Caturdaśamañjarikā + závěrečná syntéza) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Bhaja Govindam (Moha-mudgara) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Bhaja Govindam (Moha-mudgara, „Kladivo na zaslepenost“ · 31 veršů) je nejslavnějším duchovním hymnem Ádi Šankaráčárji a jeho čtrnácti žáků. Zrodil se na břehu Gangy ve Váránasí jako soucitné probuzení z marné honby za majetkem, mládím a suchou učeností (Dukṛñ-karaṇe) k vroucí oddanosti Bohu (bhakti), společnosti moudrých (satsaṅga), zpěvu Bhagavadgíty a Viṣṇu-sahasranāmy a přímému poznání nedvojného Brahman.',
    parts: [
      { slug: 'stotry/bhaja-govindam/01-verse-01-12', sectionTitle: 'Verše 1–12: Dvādaśamañjarikā — 12 základních veršů Ádi Šankaráčárji' },
      { slug: 'stotry/bhaja-govindam/02-verse-13-22', sectionTitle: 'Verše 13–22: Caturdaśamañjarikā I — Odpoutanost, satsaṅga a Punarapi jananam' },
      { slug: 'stotry/bhaja-govindam/03-verse-23-31', sectionTitle: 'Verše 23–31: Caturdaśamañjarikā II, korunní syntéza Ádi Šankaráčárji a závěrečný refrén' },
    ],
  },
  {
    id: 'nirvana-satkam',
    pdf: 'nirvana-satkam.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Ātma-ṣaṭkam',
    title: 'निर्वाणषट्कम् — Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam)',
    subtitle: 'Kompletní studijní edice všech 6 veršů (Cidānanda-rūpaḥ Śivo ’ham) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam, „Šestice o Nirváně“ · 6 veršů) je slavnou odpovědí osmiletého Ádi Šankaráčárji jeho učiteli Govindapádovi na břehu řeky Narmady. Skrze průzračnou cestu vyčleňování neti neti odkládá mysl, smysly, živly, prány, vášně i rituální role a končí čistým spočinutím v nedvojném Vědomí: Cidānanda-rūpaḥ Śivo ’haṃ Śivo ’ham.',
    parts: [
      { slug: 'stotry/nirvana-satkam/01-verse-01-06', sectionTitle: 'Verše 1–6: Kompletní text Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam)' },
    ],
  },
  {
    id: 'daksinamurti-stotra',
    pdf: 'daksinamurti-stotra.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Śrī Gurumūrti',
    title: 'श्रीदक्षिणामूर्तिस्तोत्रम् — Dakṣiṇāmūrti-stotra',
    subtitle: 'Kompletní studijní edice všech 10 veršů hymnu na Tichého Učitele ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Dakṣiṇāmūrti-stotra — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Dakṣiṇāmūrti-stotra (10 veršů v majestátním metru śārdūlavikrīḍita) je nejhlubším filosofickým hymnem Ádi Šankaráčárji — oslavou tichého Učitele Śrī Dakṣiṇāmūrtiho pod fíkovníkem (vaṭavṛkṣa). Od obrazu města v zrcadle (darpaṇa-nagarī) přes semeno a výhonek, výrok Tat tvam asi, lampu v děravém džbánu, cin-mudru až po poznání všejednoty (sarvātmatva) zhutňuje celé poselství advaita-védánty.',
    parts: [
      { slug: 'stotry/daksinamurti-stotra/01-verse-01-05', sectionTitle: 'Verše 1–5: Město v zrcadle, semeno, Tat tvam asi a světlo poznání' },
      { slug: 'stotry/daksinamurti-stotra/02-verse-06-10', sectionTitle: 'Verše 6–10: Hluboký spánek, Cin-mudrā, Aṣṭamūrti a Sarvātmatva' },
    ],
  },
  {
    id: 'manisa-pancakam',
    pdf: 'manisa-pancakam.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Kāśī',
    title: 'मनीषापञ्चकम् — Manīṣā-pañcakam',
    subtitle: 'Kompletní studijní edice dialogu u Gangy ve Váránasí a 5 veršů pevného přesvědčení ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Manīṣā-pañcakam — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Manīṣā-pañcakam („Pětice pevného přesvědčení“) uchovává slavné setkání Ádi Šankaráčárji u Gangy ve Váránasí s Pánem Šivou v podobě nedotknutelného caṇḍály. Po dvou břitkých otázkách o jednotě Vědomí Šankara klesá k jeho nohám a vyhlašuje, že každý, kdo je pevně zakotven v nedvojném Já — ať je caṇḍāla či bráhman —, je jeho pravým Guruem.',
    parts: [
      { slug: 'stotry/manisa-pancakam/01-verse-01-05', sectionTitle: 'Úvodní dialog u Gangy, pět veršů Manīṣā-pañcakam a závěrečný verš' },
    ],
  },
  {
    id: 'guru-astakam',
    pdf: 'guru-astakam.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Gurvaṣṭakam',
    title: 'गुर्वष्टकम् — Guru-aṣṭakam (Gurvaṣṭakam)',
    subtitle: 'Kompletní studijní edice všech 8 veršů a Phala-śruti (Manaś cen na lagnaṃ guror aṅghripadme) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Guru-aṣṭakam (Gurvaṣṭakam) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Guru-aṣṭakam (8 veršů + závěrečná phala-śruti v rytmickém metru bhujaṅgaprayāta) klade za každým dosažením světa — od krásy, rodiny, bohatství a učenosti až po královskou slávu i vysokou odpoutanost — naléhavou otázku: „Není-li mysl upnuta k lotosovým nohám Gurua, k čemu to vše?“ Závěrečný verš objasňuje jádro advaity: nejde o kult osoby, nýbrž o zakotvení mysli v živém slově učitele (guror uktavākya), které probouzí poznání Brahman.',
    parts: [
      { slug: 'stotry/guru-astakam/01-verse-01-09', sectionTitle: 'Verše 1–9: Osmero o Guruovi a závěrečná Phala-śruti' },
    ],
  },
  {
    id: 'brahmajnanavalimala',
    pdf: 'brahmajnanavalimala.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Vedānta-ḍiṇḍima',
    title: 'ब्रह्मज्ञानावलीमाला — Brahma-jñānāvalī-mālā',
    subtitle: 'Kompletní studijní edice všech 21 veršů (Asaṅgo ’ham · Brahma satyaṃ jagan mithyā) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Brahma-jñānāvalī-mālā — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Brahma-jñānāvalī-mālā („Věnec řady veršů poznání Brahman“ · 21 veršů) je klenotem každodenního rozjímání (nididhyāsana) v advaita-védántě. Od mocného refrénu Asaṅgo ’ham („Neulpívající jsem“) vrcholí čtyřmi „bubny védánty“ (vedānta-ḍiṇḍimaḥ) včetně nejslavnějšího půlverše celé tradice Brahma satyaṃ jagan mithyā jīvo brahmaiva nāparaḥ (verš 20) a hymnem sebeosvětlujícího Světla (verš 21).',
    parts: [
      { slug: 'stotry/brahmajnanavalimala/01-verse-01-11', sectionTitle: 'Verše 1–11: Rozjímání o neulpívajícím Já (Asaṅgo ’ham)' },
      { slug: 'stotry/brahmajnanavalimala/02-verse-12-21', sectionTitle: 'Verše 12–21: Čtyři bubny védánty a hymnus Vnitřního světla' },
    ],
  },
  {
    id: 'pratah-smarana',
    pdf: 'pratah-smarana.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Brāhma-muhūrta',
    title: 'प्रातःस्मरणस्तोत्रम् — Prātaḥ-smaraṇa-stotra',
    subtitle: 'Kompletní studijní edice ranního rozjímání o Ātmanu (3 + 1 verš) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Prātaḥ-smaraṇa-stotra — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Prātaḥ-smaraṇa-stotra (3 základní sloky a závěrečná phala-śruti) je tradičním ranním rozjímáním advaita-védánty pro čas úsvitu (brāhma-muhūrta). Sjednocuje tři lidské mohutnosti — mysl (prātaḥ smarāmi), řeč (prātar bhajāmi) a tělesnou poklonu (prātar namāmi) — v tichém zakotvení v sebezářivém Turīyi za temnotou, na němž se svět jeví jen jako had na provazu.',
    parts: [
      { slug: 'stotry/pratah-smarana/01-verse-01-04', sectionTitle: 'Verše 1–4: Ranní rozjímání o Ātmanu a Phala-śruti' },
    ],
  },
  {
    id: 'kasi-pancakam',
    pdf: 'kasi-pancakam.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Váránasí',
    title: 'काशीपञ्चकम् — Kāśī-pañcakam',
    subtitle: 'Kompletní studijní edice pěti veršů o vnitřním Váránasí Vědomí ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Kāśī-pañcakam — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Kāśī-pañcakam („Pětice o Kāśí“ · 5 veršů) odhaluje vnitřní duchovní smysl posvátného Váránasí (od kořene √kāś, „zářit“). Utišení mysli je pravou Maṇikarṇikou, proud poznání pravou Gangou, pět obalů sídlem Bhavání a tichý Svědek Turīya Pánem Viśveśvarou — pravou Kāśí je samo přirozené Sebepoznání (Sā Kāśikāhaṃ nijabodha-rūpā).',
    parts: [
      { slug: 'stotry/kasi-pancakam/01-verse-01-05', sectionTitle: 'Verše 1–5: Vnitřní Váránasí Vědomí (Sā Kāśikāhaṃ nijabodha-rūpā)' },
    ],
  },
  {
    id: 'kanakadhara-stotra',
    pdf: 'kanakadhara-stotra.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Śrī Mahālakṣmī',
    title: 'श्रीकनकधारास्तोत्रम् — Kanakadhārā-stotra',
    subtitle: 'Kompletní studijní edice všech 22 veršů hymnu bohyni Mahālakṣmī ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Kanakadhārā-stotra — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Kanakadhārā-stotra („Hymnus zlatého deště milosti“ · 22 veršů) je jedním z nejproslulejších zpěvů mladého Ádi Šankaráčárji z Kālaḍī, jímž vyprosil milost Bohyně Mahālakṣmī pro chudou ženu, která mu ze soucitu darovala jediný usušený plod āmalaka. Oslavuje Śrī nikoli jako pouhé hmotné bohatství, nýbrž jako živou milost Parabrahman, matku Véd (Śruti) a jedinou Śakti všech tří světů.',
    parts: [
      { slug: 'stotry/kanakadhara-stotra/01-verse-01-11', sectionTitle: 'Verše 1–11: Soucitný pohled Mahālakṣmī a jednota trojí Śakti' },
      { slug: 'stotry/kanakadhara-stotra/02-verse-12-22', sectionTitle: 'Verše 12–22: Poklony Matce světů, modlitba pokory a Phala-śruti' },
    ],
  },
  {
    id: 'annapurna-stotra',
    pdf: 'annapurna-stotra.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Kāśīpurādhīśvarī',
    title: 'अन्नपूर्णास्तोत्रम् — Annapūrṇā-stotra',
    subtitle: 'Kompletní studijní edice 12 kanonických veršů hymnu k Matce Annapūrṇě ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Annapūrṇā-stotra — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Annapūrṇā-stotra (12 kanonických veršů dle tradice kláštera Śṛṅgerī Śāradā Pīṭham) je vroucí prosbou Ádi Šankaráčárji k Božské Matce plnosti v Kāśī o „almužnu poznání a odpoutanosti“ (jñāna-vairāgya-siddhyarthaṃ bhikṣāṃ dehi ca pārvati). Vrcholí nesmrtelným vyznáním univerzální rodiny ducha: „Matkou je Bohyně Pārvatī, otcem Pán Maheśvara, příbuznými oddaní Šivy a mou vlastí všechny tři světy.“',
    parts: [
      { slug: 'stotry/annapurna-stotra/01-verse-01-06', sectionTitle: 'Verše 1–6: Matka plnosti a Paní posvátného Váránasí' },
      { slug: 'stotry/annapurna-stotra/02-verse-07-12', sectionTitle: 'Verše 7–12: Almužna poznání a odpoutanosti a kosmická rodina' },
    ],
  },
  {
    id: 'dasasloki',
    pdf: 'dasasloki.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Nirvāṇa-daśakam',
    title: 'दशश्लोकी — Daśaślokī (Nirvāṇa-daśakam)',
    subtitle: 'Kompletní studijní edice všech 10 veršů (Tad eko ’vaśiṣṭaḥ Śivaḥ kevalo ’ham) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Daśaślokī (Nirvāṇa-daśakam) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Daśaślokī (Nirvāṇa-daśakam · 10 veršů v metru bhujaṅgaprayāta) je jedním z nejostřejších filosofických klenotů Ádi Šankaráčárji, k němuž Madhusūdana Sarasvatī napsal slavný komentář Siddhānta-bindu. Skrze desatero průzračných slok s refrénem Tad eko ’vaśiṣṭaḥ Śivaḥ kevalo ’ham překračuje živly, společenské role, filosofické školy, směry prostoru i tři stavy vědomí až k závěrečnému verši 10 za jedním i prázdnotou.',
    parts: [
      { slug: 'stotry/dasasloki/01-verse-01-05', sectionTitle: 'Verše 1–5: Za živly, kasty, školy i směry prostoru' },
      { slug: 'stotry/dasasloki/02-verse-06-10', sectionTitle: 'Verše 6–10: Za barvy, tři stavy, jedno i prázdnotu' },
    ],
  },
  {
    id: 'kalabhairava-astakam',
    pdf: 'kalabhairava-astakam.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Kāśikāpurādhinātha',
    title: 'कालभैरवाष्टकम् — Kāla-bhairava-aṣṭakam',
    subtitle: 'Kompletní studijní edice 8 + 1 verše hymnu k Pánu času v Kāśí ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Kāla-bhairava-aṣṭakam — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Kāla-bhairava-aṣṭakam (8 veršů + závěrečná phala-śruti) oslavuje Śrī Kālabhairavu — strážce posvátného Váránasí (Kāśikāpurādhinātha) a přemožitele samotného času i strachu ze smrti (Kāla-kāla, mṛtyu-darpa-nāśana). Pod mocnou symbolikou odhaluje věčné, nedvojné a neposkvrněné Božství (nityam advitīyam iṣṭadaivataṃ nirañjanam), které osvobozuje z pout karmy.',
    parts: [
      { slug: 'stotry/kalabhairava-astakam/01-verse-01-09', sectionTitle: 'Verše 1–9: Osmero k Pánu času v Kāśí a Phala-śruti' },
    ],
  },
  {
    id: 'siva-pancaksara',
    pdf: 'siva-pancaksara.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Na–Maḥ–Śi–Vā–Ya',
    title: 'शिवपञ्चाक्षरस्तोत्रम् — Śiva-pañcākṣara-stotra',
    subtitle: 'Kompletní studijní edice pěti posvátných slabik (5 + 1 verš) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Śiva-pañcākṣara-stotra — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Śiva-pañcākṣara-stotra (5 základních veršů na slabiky Na–Maḥ–Śi–Vā–Ya + phala-śruti) rozvíjí védskou pětislabičnou mantru Namaḥ Śivāya ze Śrī Rudram. Každá sloka uctívá jednu z pěti slabik i odpovídající živel a společně zjevují Pána Šivu jako věčné, čisté, prostorem oděné Vědomí (Nityāya śuddhāya digambarāya).',
    parts: [
      { slug: 'stotry/siva-pancaksara/01-verse-01-06', sectionTitle: 'Verše 1–6: Pět posvátných slabik Na–Maḥ–Śi–Vā–Ya a Phala-śruti' },
    ],
  },
  {
    id: 'ganga-stotra',
    pdf: 'ganga-stotra.pdf',
    eyebrow: 'Šankarovy Stotry · Stotra-sāhitya · Bhagavatī Gaṅgā',
    title: 'श्रीगङ्गास्तोत्रम् — Gaṅgā-stotra',
    subtitle: 'Kompletní studijní edice všech 14 veršů ódy na Matku Gangu ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Gaṅgā-stotra — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Gaṅgā-stotra (14 veršů v plynoucím metru pajjhaṭikā, Devi Sureśvari Bhagavati Gaṅge) je nesmrtelnou ódou Ádi Šankaráčárji na posvátnou řeku Gangu — pramenící z Viṣṇuových nohou a Šivových kadeří, utišující strach ze samsáry, přijímající s rovností každého bez ohledu na původ a symbolizující očistný proud poznání (jñāna-gaṅgā).',
    parts: [
      { slug: 'stotry/ganga-stotra/01-verse-01-07', sectionTitle: 'Verše 1–7: Matka Ganga, pramen ze Šivových kadeří' },
      { slug: 'stotry/ganga-stotra/02-verse-08-14', sectionTitle: 'Verše 8–14: Útočiště v samsáře a radost z blízkosti Gangy' },
    ],
  },
  {
    id: 'sivananda-lahari',
    pdf: 'sivananda-lahari.pdf',
    eyebrow: 'Šankarovy Stotry · Velká stotra · Śrīśailam',
    title: 'शिवानन्दलहरी — Śivānanda-laharī (Vlna blaženosti Šivy)',
    subtitle: 'Kompletní studijní edice všech 100 veršů ve FORMÁTU 4 s etymologií slov a výkladem advaita-védánty',
    footerLeft: 'Śivānanda-laharī (100 veršů) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Śivānanda-laharī („Vlna blaženosti Šivy“ · 100 veršů) je jedním ze dvou stoveršových korunních klenotů hymnického díla Ádi Šankaráčárji, podle tradice složeným v posvátném Śrīśailamu před Pánem Mallikārjunou. S nesmírnou básnickou i filosofickou silou spojuje nejvroucnější oddanost (parā bhakti) s nedvojným poznáním advaita-védánty — obsahuje i nesmrtelnou definici bhakti v pěti přírodních podobenstvích (verš 61) a slavný příběh lovce Kannappy Nāyanāra (verš 63).',
    parts: [
      { slug: 'stotry/sivananda-lahari/01-verse-001-010', sectionTitle: 'Verše 1–10: Poklona Šivovi a Šakti a řeka oddanosti' },
      { slug: 'stotry/sivananda-lahari/02-verse-011-020', sectionTitle: 'Verše 11–20: Vnitřní odevzdání a neklidná opice mysli' },
      { slug: 'stotry/sivananda-lahari/03-verse-021-030', sectionTitle: 'Verše 21–30: Láska k lotosovým nohám a hra kosmického Pána' },
      { slug: 'stotry/sivananda-lahari/04-verse-031-040', sectionTitle: 'Verše 31–40: Soucit Pána a očista srdce v oddanosti' },
      { slug: 'stotry/sivananda-lahari/05-verse-041-050', sectionTitle: 'Verše 41–50: Hon mysli a zjevení Mallikārjuny ve Śrīśailamu' },
      { slug: 'stotry/sivananda-lahari/06-verse-051-060', sectionTitle: 'Verše 51–60: Útočiště v milosti a svoboda od samsáry' },
      { slug: 'stotry/sivananda-lahari/07-verse-061-070', sectionTitle: 'Verše 61–70: Pět podobenství bhakti a oddanost lovce Kannappy' },
      { slug: 'stotry/sivananda-lahari/08-verse-071-080', sectionTitle: 'Verše 71–80: Pokladnice srdce a něžná oddanost Šivovi' },
      { slug: 'stotry/sivananda-lahari/09-verse-081-090', sectionTitle: 'Verše 81–90: Všudypřítomný Sadāśiva a zánik dvojnosti' },
      { slug: 'stotry/sivananda-lahari/10-verse-091-100', sectionTitle: 'Verše 91–100: Spoutání mysli, nevěsta poezie a kolofon' },
    ],
  },
  {
    id: 'saundarya-lahari',
    pdf: 'saundarya-lahari.pdf',
    eyebrow: 'Šankarovy Stotry · Velká stotra · Śrī Tripurasundarī',
    title: 'सौन्दर्यलहरी — Saundarya-laharī (Vlna krásy Matky)',
    subtitle: 'Kompletní studijní edice všech 100 veršů (Ānanda-laharī 1–41 a Saundarya-laharī 42–100) v metru śikhariṇī ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Saundarya-laharī (100 veršů) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Saundarya-laharī („Vlna krásy Matky“ · 100 veršů v majestátním 17slabičném metru śikhariṇī) je druhým stoveršovým korunním klenotem Ádi Šankaráčárji, uctívaným jako jednota advaita-védánty, Śrī-vidyi a nejvyšší sanskrtské poezie. První část (Ānanda-laharī, verše 1–41) vyjevuje nedělitelnou jednotu Śivy a Śakti (v. 1), geometrii Śrī-cakry (v. 11), posvěcení celého života jako bohoslužby (Japo jalpaḥ, v. 27) a šest čaker; druhá část (Saundarya-laharī, verše 42–100) rozjímá o záři Śrī Tripurasundarī od koruny k lotosovým nohám až po pokorné finále Pradīpa-jvālābhiḥ (v. 100).',
    parts: [
      { slug: 'stotry/saundarya-lahari/01-verse-001-010', sectionTitle: 'Verše 1–10: Ānanda-laharī I — Jednota Śiva–Śakti a cesta Kuṇḍalinī' },
      { slug: 'stotry/saundarya-lahari/02-verse-011-020', sectionTitle: 'Verše 11–20: Ānanda-laharī II — Śrī-cakra a kontemplace Kāmakalā' },
      { slug: 'stotry/saundarya-lahari/03-verse-021-030', sectionTitle: 'Verše 21–30: Ānanda-laharī III — Bhavāni tvaṃ dāse a Japo jalpaḥ' },
      { slug: 'stotry/saundarya-lahari/04-verse-031-041', sectionTitle: 'Verše 31–41: Ānanda-laharī IV — Pañcadaśī a šest čaker' },
      { slug: 'stotry/saundarya-lahari/05-verse-042-050', sectionTitle: 'Verše 42–50: Saundarya-laharī I — Koruna, kadeře a oči Matky' },
      { slug: 'stotry/saundarya-lahari/06-verse-051-060', sectionTitle: 'Verše 51–60: Saundarya-laharī II — Pohledy milosti a uši Matky' },
      { slug: 'stotry/saundarya-lahari/07-verse-061-070', sectionTitle: 'Verše 61–70: Saundarya-laharī III — Úsměv, hlas vīṇy a ramena' },
      { slug: 'stotry/saundarya-lahari/08-verse-071-080', sectionTitle: 'Verše 71–80: Saundarya-laharī IV — Mateřská milost a Draviḍa-śiśu' },
      { slug: 'stotry/saundarya-lahari/09-verse-081-090', sectionTitle: 'Verše 81–90: Saundarya-laharī V — Lotosové nohy Śrī Tripurasundarī' },
      { slug: 'stotry/saundarya-lahari/10-verse-091-100', sectionTitle: 'Verše 91–100: Saundarya-laharī VI — Pañcabrahma, Pradīpa-jvālābhiḥ a kolofon' },
    ],
  },
  {
    id: 'pancikaranam',
    pdf: 'pancikaranam.pdf',
    eyebrow: 'Prakaraṇa-grantha · Ádi Šankaráčárja',
    title: 'पञ्चीकरणम् — Pañcīkaraṇam (Pět živlů, slabika Oṃ a samādhi)',
    subtitle: 'Kompletní studijní edice všech 7 oddílů prózy ve FORMÁTU 4 s etymologií slov a výkladem advaita-védánty',
    footerLeft: 'Pañcīkaraṇam (7 oddílů) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Pañcīkaraṇam je hutná a mimořádně ceněná prozaická příručka Ádi Šankaráčárji věnovaná metodě rozjímání (samādhi-vidhi) pro paramahaṃsy. Od kosmogeneze a pětinásobného smísení živlů (pañcīkaraṇa) vede čtenáře přes tři těla (Virāṭ, Hiraṇyagarbha, Avyākṛta) k postupnému rozpuštění posvátné slabiky Oṃ (a → u → m → Oṃ → Já) až k bezprostřednímu spočinutí v nedvojném Vědomí.',
    parts: [
      { slug: 'pancikaranam/01-oddily-01-07', sectionTitle: 'Oddíly 1–7: Kosmogeneze, pañcīkaraṇa, tři těla, slabika Oṃ a samādhi' },
    ],
  },
  {
    id: 'sadhana-pancakam',
    pdf: 'sadhana-pancakam.pdf',
    eyebrow: 'Prakaraṇa-grantha · Ádi Šankaráčárja',
    title: 'साधनपञ्चकम् — Sādhana-pañcakam (40 pokynů duchovní praxe)',
    subtitle: 'Kompletní studijní edice všech 5 veršů (40 pokynů v metru śārdūlavikrīḍita) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Sādhana-pañcakam (5 veršů · 40 pokynů) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Sādhana-pañcakam (Upadeśa-pañcakam) je proslulý „zlatý manuál každodenního života hledajícího“, v němž Ádi Šankaráčárja vtěsnal do pouhých pěti majestátních slok přesně čtyřicet konkrétních životních pokynů — od každodenního studia Véd, karma-yogy a bhakti přes vyhledání učitele, rozlišování a vnitřní skromnost až po tiché spočinutí v nejvyšším Brahman.',
    parts: [
      { slug: 'sadhana-pancakam/01-verse-01-05', sectionTitle: 'Verše 1–5: Čtyřicet pokynů od každodenní kázně po spočinutí v Brahman' },
    ],
  },
  {
    id: 'hastamalakiya',
    pdf: 'hastamalakiya.pdf',
    eyebrow: 'Prakaraṇa-grantha · Hastāmalaka & Ádi Šankaráčárja',
    title: 'हस्तामलकीयम् — Hastāmalakīya (Rozhovor Šankary s Hastāmalakou)',
    subtitle: 'Kompletní studijní edice všech 14 veršů ve světle Šankarovy bhāṣyi ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Hastāmalakīya (14 veršů) — Hastāmalaka & Ádi Šankaráčárja · sankara.cz',
    intro:
      'Hastāmalakīya zachycuje jeden z nejslavnějších okamžiků života Ádi Šankaráčárji: na otázku „Kdo jsi, chlapče?“ (Kas tvaṃ śiśo?) odpovídá dosud mlčenlivý třináctiletý chlapec dvanácti jiskřivými verši čiré advaity s refrénem Sa nityopalabdhi-svarūpo ’ham ātmā („Jsem to Já, jehož podstatou je věčné přímé Vědomí“), jež Šankara osobně okomentoval ve své Hastāmalakīya-bhāṣyi.',
    parts: [
      { slug: 'hastamalakiya/01-verse-01-14', sectionTitle: 'Verše 1–14: Šankarova otázka, dvanáct odpovědí Hastāmalaky a závěr' },
    ],
  },
  {
    id: 'vakyavrtti',
    pdf: 'vakyavrtti.pdf',
    eyebrow: 'Prakaraṇa-grantha · Ádi Šankaráčárja',
    title: 'वाक्यवृत्तिः — Vākyavṛtti (Výklad velké věty Tat tvam asi)',
    subtitle: 'Kompletní studijní edice všech 53 veršů ve FORMÁTU 4 s etymologií slov a výkladem advaita-védánty',
    footerLeft: 'Vākyavṛtti (53 veršů) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Vākyavṛtti („Objasnění výroku“ · 53 veršů) je krystalicky jasný traktát Ádi Šankaráčárji zasvěcený výhradně rozboru velké upanišadové věty Tat tvam asi („To jsi ty“). Systematicky očišťuje význam slova tvam (neproměnný Svědek sākṣī odlišný od pěti obalů), vykládá význam slova tat (Satyaṃ jñānam anantaṃ brahma) a ukazuje jejich jednotu metodou bhāga-tyāga-lakṣaṇā až k jīvanmukti.',
    parts: [
      { slug: 'vakyavrtti/01-verse-01-18', sectionTitle: 'Verše 1–18: Maṅgalācaraṇa, prosba žáka a očištění významu tvam' },
      { slug: 'vakyavrtti/02-verse-19-36', sectionTitle: 'Verše 19–36: Pět obalů (pañca-kośa) a pravý Svědek (sākṣī)' },
      { slug: 'vakyavrtti/03-verse-37-53', sectionTitle: 'Verše 37–53: Tat-pada, metoda lakṣaṇā, jīvanmukti a kolofon' },
    ],
  },
  {
    id: 'satasloki',
    pdf: 'satasloki.pdf',
    eyebrow: 'Prakaraṇa-grantha · Ádi Šankaráčárja',
    title: 'शतश्लोकी — Śataślokī (Sto veršů podobenství a poznání)',
    subtitle: 'Kompletní studijní edice všech 100 + 1 veršů v metru sragdharā ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Śataślokī (100 + 1 verš) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Śataślokī („Sto veršů“ · 100 + 1 slok v majestátním 21slabičném metru sragdharā) je pokročilá poetická syntéza advaita-védánty Ádi Šankaráčárji, proslulá nesčetnými zářivými podobenstvími — od slavného úvodního přirovnání pravého Gurua ke kameni mudrců (sparśamaṇi, v. 1), přes rozbor klamu, pěti živlů, tří stavů a zrcadlení vědomí až po tiché spočinutí v nedvojném Brahman.',
    parts: [
      { slug: 'satasloki/01-verse-001-020', sectionTitle: 'Verše 1–20: Milost Gurua, rozlišení Já a ne-já a překonání klamu' },
      { slug: 'satasloki/02-verse-021-040', sectionTitle: 'Verše 21–40: Klam perleti a stříbra, přímé poznání a odpoutanost' },
      { slug: 'satasloki/03-verse-041-060', sectionTitle: 'Verše 41–60: Svědek, tři stavy vědomí a jednota v prostoru' },
      { slug: 'satasloki/04-verse-061-080', sectionTitle: 'Verše 61–80: Upanišadová podobenství, prārabdha a svoboda mysli' },
      { slug: 'satasloki/05-verse-081-101', sectionTitle: 'Verše 81–101: Plnost nedvojnosti, jīvanmukti, závěr a kolofon' },
    ],
  },
  {
    id: 'prabodha-sudhakara',
    pdf: 'prabodha-sudhakara.pdf',
    eyebrow: 'Prakaraṇa-grantha · Ádi Šankaráčárja',
    title: 'प्रबोधसुधाकरः — Prabodha-sudhākara (Nektarový oceán probuzení)',
    subtitle: 'Kompletní studijní edice všech 19 oddílů (257 veršů) ve FORMÁTU 4 s etymologií slov',
    footerLeft: 'Prabodha-sudhākara (19 oddílů · 257 veršů) — Ádi Šankaráčárja · sankara.cz',
    intro:
      'Prabodha-sudhākara („Nektarový oceán probuzení“ · 19 tematických prakaraṇ · 257 veršů) je jedním z nejmilovanějších děl indické advaitové tradice. Vede čtenáře krok za krokem od pevného odpoutání od těla, smyslových předmětů a neklidné mysli (oddíly 1–6) přes filosofické důkazy Ātmanu, māyi, nedvojnosti a sebezářivosti Vědomí (oddíly 7–12) a praxi nādānusandhāny, manolayi a probuzení (oddíly 13–15) až po hlubokou syntézu dvojí bhakti, meditace a jednoty saguṇa i nirguṇa Brahman v milosti Šrí Kršny (oddíly 16–19).',
    parts: [
      { slug: 'prabodha-sudhakara/01-kapitola-01', sectionTitle: '1. oddíl: Deha-nindā — odpoutání od těla (verše 1–28)' },
      { slug: 'prabodha-sudhakara/02-kapitoly-02-03', sectionTitle: '2.–3. oddíl: Viṣaya-nindā a Mano-nindā (verše 29–54)' },
      { slug: 'prabodha-sudhakara/03-kapitoly-04-06', sectionTitle: '4.–6. oddíl: Kázeň smyslů, mysli a vairāgya (verše 55–85)' },
      { slug: 'prabodha-sudhakara/04-kapitoly-07-09', sectionTitle: '7.–9. oddíl: Ātma-siddhi, Māyā-siddhi a Liṅgadeha (verše 86–118)' },
      { slug: 'prabodha-sudhakara/05-kapitoly-10-12', sectionTitle: '10.–12. oddíl: Advaita, nekonatelství a sebezářivost (verše 119–143)' },
      { slug: 'prabodha-sudhakara/06-kapitoly-13-15', sectionTitle: '13.–15. oddíl: Nādānusandhāna, Manolaya a Probuzení (verše 144–165)' },
      { slug: 'prabodha-sudhakara/07-kapitoly-16-17', sectionTitle: '16.–17. oddíl: Dvojí bhakti a metoda meditace (verše 166–193)' },
      { slug: 'prabodha-sudhakara/08-kapitola-18', sectionTitle: '18. oddíl: Jednota saguṇa a nirguṇa Brahman (verše 194–226)' },
      { slug: 'prabodha-sudhakara/09-kapitola-19', sectionTitle: '19. oddíl: Milost Pána, závěr a kolofon (verše 227–257)' },
    ],
  },
];

function extractMarkdownContent(html) {
  const marker = '<div class="sl-markdown-content">';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error('Could not find .sl-markdown-content in built HTML');
  let i = start + marker.length;
  let depth = 1;
  while (i < html.length && depth > 0) {
    const nextOpen = html.indexOf('<div', i);
    const nextClose = html.indexOf('</div>', i);
    if (nextClose === -1) break;
    if (nextOpen !== -1 && nextOpen < nextClose) {
      depth++;
      i = nextOpen + 4;
    } else {
      depth--;
      if (depth === 0) {
        return html.slice(start + marker.length, nextClose);
      }
      i = nextClose + 6;
    }
  }
  throw new Error('Unclosed .sl-markdown-content div');
}

function stripBannerAndAnchors(fragment) {
  // Remove .pdf-edition-banner div
  let out = fragment.replace(/<div class="pdf-edition-banner">[\s\S]*?<\/div>\s*<\/div>/g, '');
  // Remove Starlight heading anchor links
  out = out.replace(/<a class="sl-anchor-link"[\s\S]*?<\/a>/g, '');
  return out.trim();
}

function escapeHtmlText(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(html) {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Z binárního PDF vygenerovaného Chromem zjistí přesné číslo strany pro každou kotvu (#toc-...).
 * Čte tabulku objektů (/Pages strom + /Dests nebo /Names nebo /Subtype /Link anotace).
 */
function extractDestinationPageNumbers(pdfPath, tocEntries) {
  const raw = fs.readFileSync(pdfPath).toString('latin1');
  // 1. Extrahuj slovníky všech nepřímých objektů bez binárních streamů
  const objMap = new Map();
  const objRe = /(\d+)\s+0\s+obj\b([\s\S]*?)endobj/g;
  let m;
  while ((m = objRe.exec(raw)) !== null) {
    const objNum = Number(m[1]);
    let body = m[2];
    const streamIdx = body.indexOf('stream');
    if (streamIdx !== -1) body = body.slice(0, streamIdx);
    objMap.set(objNum, body);
  }

  // 2. Sestav přesné pořadí stránek rekurzivním průchodem kořenového /Type /Pages
  const pagesNodes = [];
  const referencedAsKid = new Set();
  for (const [objNum, body] of objMap.entries()) {
    if (/\/Type\s*\/Pages\b/.test(body)) {
      pagesNodes.push(objNum);
      const kidsM = body.match(/\/Kids\s*\[([\s\S]*?)\]/);
      if (kidsM) {
        for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R/g)) {
          referencedAsKid.add(Number(km[1]));
        }
      }
    }
  }
  const rootPagesObj = pagesNodes.find((n) => !referencedAsKid.has(n)) ?? pagesNodes[0];
  const orderedPageObjs = [];
  function walkPages(nodeNum) {
    const body = objMap.get(nodeNum);
    if (!body) return;
    if (/\/Type\s*\/Pages\b/.test(body)) {
      const kidsM = body.match(/\/Kids\s*\[([\s\S]*?)\]/);
      if (!kidsM) return;
      for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R/g)) {
        walkPages(Number(km[1]));
      }
    } else if (/\/Type\s*\/Page\b/.test(body)) {
      orderedPageObjs.push(nodeNum);
    }
  }
  if (rootPagesObj !== undefined) walkPages(rootPagesObj);
  const pageObjToNum = new Map(orderedPageObjs.map((objNum, idx) => [objNum, idx + 1]));

  // 3. Získej mapu pojmenovaných destinací (toc-...) -> číslo strany
  const destPageMap = new Map();

  function resolveDestRefToPage(destStr) {
    // Přímé pole [ 12 0 R /XYZ ... ]
    const direct = destStr.match(/\[\s*(\d+)\s+0\s+R/);
    if (direct) return pageObjToNum.get(Number(direct[1])) || null;
    // Odkaz na jiný objekt obsahující /D [ 12 0 R ... ] nebo [ 12 0 R ... ]
    const ref = destStr.match(/^(\d+)\s+0\s+R$/);
    if (ref) {
      const targetBody = objMap.get(Number(ref[1])) || '';
      const tm = targetBody.match(/\[\s*(\d+)\s+0\s+R/);
      if (tm) return pageObjToNum.get(Number(tm[1])) || null;
    }
    return null;
  }

  // Prohledej všechny /Names pole v PDF (strom pojmenovaných destinací)
  for (const [, body] of objMap.entries()) {
    const namesM = body.match(/\/Names\s*\[([\s\S]*?)\](?=\s*(?:\/|>>))/);
    if (!namesM) continue;
    const content = namesM[1];
    // Dvojice: (name) [ 12 0 R ... ] nebo (name) 34 0 R nebo <hex> [ 12 0 R ... ]
    const pairRe = /(?:\(([^)]+)\)|<([0-9A-Fa-f]+)>)\s*(\[[^\]]*\]|\d+\s+0\s+R)/g;
    let pm;
    while ((pm = pairRe.exec(content)) !== null) {
      let name = pm[1];
      if (!name && pm[2]) {
        name = Buffer.from(pm[2], 'hex').toString('utf8');
      }
      if (!name) continue;
      const pNum = resolveDestRefToPage(pm[3].trim());
      if (pNum) destPageMap.set(name, pNum);
    }
  }

  // Zkontroluj přímý slovník /Dests z /Catalog (standardní výstup Chromia: /Dests 215 0 R -> <</toc-v-1 [64 0 R /XYZ ...]>>)
  for (const [, body] of objMap.entries()) {
    if (/\/Type\s*\/Catalog\b/.test(body)) {
      const destsRef = body.match(/\/Dests\s+(\d+)\s+0\s+R/);
      if (destsRef) {
        const destsBody = objMap.get(Number(destsRef[1])) || '';
        const pairRe = /\/(toc-[a-z0-9-]+)\s*(\[[^\]]*\]|\d+\s+0\s+R)/g;
        let pm;
        while ((pm = pairRe.exec(destsBody)) !== null) {
          const pNum = resolveDestRefToPage(pm[2].trim());
          if (pNum) destPageMap.set(pm[1], pNum);
        }
      }
    }
  }

  // Záloha: přímý inline slovník /Dests << /toc-... [ 12 0 R ... ] >>
  for (const [, body] of objMap.entries()) {
    if (!body.includes('/toc-')) continue;
    const pairRe = /\/(toc-[a-z0-9-]+)\s*(\[\s*\d+\s+0\s+R[^\]]*\])/g;
    let pm;
    while ((pm = pairRe.exec(body)) !== null) {
      const pNum = resolveDestRefToPage(pm[2].trim());
      if (pNum && !destPageMap.has(pm[1])) destPageMap.set(pm[1], pNum);
    }
  }

  // Fallback: pokud Chromium uložil přímé /Dest [ P 0 R /XYZ ... ] přímo v /Subtype /Link anotacích stránek obsahu
  if (destPageMap.size < tocEntries.length) {
    const tocLinkPages = [];
    // Projdeme stránky obsahu (strana 2 až dokud nenajdeme odkazy)
    for (let pIdx = 1; pIdx < orderedPageObjs.length; pIdx++) {
      const pageBody = objMap.get(orderedPageObjs[pIdx]) || '';
      const annotsM = pageBody.match(/\/Annots\s*\[([\s\S]*?)\]/);
      let annotRefs = [];
      if (annotsM) {
        annotRefs = [...annotsM[1].matchAll(/(\d+)\s+0\s+R/g)].map((x) => Number(x[1]));
      } else {
        const annotRefM = pageBody.match(/\/Annots\s+(\d+)\s+0\s+R/);
        if (annotRefM) {
          const arrBody = objMap.get(Number(annotRefM[1])) || '';
          annotRefs = [...arrBody.matchAll(/(\d+)\s+0\s+R/g)].map((x) => Number(x[1]));
        }
      }
      let foundInternalOnPage = false;
      for (const aObj of annotRefs) {
        const aBody = objMap.get(aObj) || '';
        if (!/\/Subtype\s*\/Link\b/.test(aBody)) continue;
        // Ignoruj externí /URI odkazy
        if (/\/URI\b/.test(aBody)) continue;
        let targetPage = null;
        const dArr = aBody.match(/\/(?:Dest|D)\s*\[\s*(\d+)\s+0\s+R/);
        if (dArr) {
          targetPage = pageObjToNum.get(Number(dArr[1])) || null;
        } else {
          const dName = aBody.match(/\/(?:Dest|D)\s*\(([^)]+)\)/);
          if (dName && destPageMap.has(dName[1])) {
            targetPage = destPageMap.get(dName[1]);
          }
        }
        if (targetPage) {
          foundInternalOnPage = true;
          tocLinkPages.push(targetPage);
        }
      }
      if (!foundInternalOnPage && tocLinkPages.length > 0) break;
    }

    if (tocLinkPages.length === tocEntries.length) {
      tocEntries.forEach((entry, idx) => {
        if (!destPageMap.has(entry.id)) {
          destPageMap.set(entry.id, tocLinkPages[idx]);
        }
      });
    }
  }

  return destPageMap;
}

function safeDecode(str) {
  try {
    return decodeURIComponent(str);
  } catch {
    return str;
  }
}

function registerInternalRoute(map, key, target) {
  if (!key) return;
  map.set(key, target);
  const decoded = safeDecode(key);
  if (decoded !== key) map.set(decoded, target);
}

function rewriteBodyLinks(html, internalMap) {
  return html.replace(/href="(\/[^"]*)"/g, (full, rawHref) => {
    const [rawPath, rawHash] = rawHref.split('#');
    const normPath = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
    const candidates = rawHash !== undefined
      ? [
          `${normPath}#${rawHash}`,
          `${normPath}#${safeDecode(rawHash)}`,
          `${rawPath}#${rawHash}`,
          `${rawPath}#${safeDecode(rawHash)}`,
        ]
      : [normPath, rawPath];

    for (const key of candidates) {
      const hit = internalMap.get(key);
      if (hit) return `href="${hit}"`;
    }
    if (rawHash !== undefined) {
      const pageHit = internalMap.get(normPath) || internalMap.get(rawPath);
      if (pageHit) return `href="${pageHit}"`;
    }
    return `href="https://sankara.cz${rawHref}"`;
  });
}

function prepareChapterContent(chapter) {
  const tocEntries = [];
  const internalMap = new Map();
  let verseIdx = 0;
  const multiPart = chapter.parts.length > 1;

  const rawSections = chapter.parts.map((part, idx) => {
    const htmlPath = path.join(DIST_DIR, part.slug, 'index.html');
    if (!fs.existsSync(htmlPath)) {
      throw new Error(`Missing built page: ${htmlPath}`);
    }
    const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
    let content = stripBannerAndAnchors(extractMarkdownContent(rawHtml));

    const partId = `toc-p-${idx + 1}`;
    if (multiPart) {
      tocEntries.push({
        id: partId,
        title: part.sectionTitle,
        isPartHeader: true,
      });
    }
    registerInternalRoute(internalMap, `/${part.slug}/`, `#${partId}`);
    registerInternalRoute(internalMap, `/${part.slug}`, `#${partId}`);

    // Přiřaď jednoznačné PDF kotvy všem <h2> (verše, mantry, sútry, oddíly = pravý panel „Na této stránce“)
    const localIdMap = new Map();
    content = content.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (full, attrs, inner) => {
      verseIdx++;
      const anchorId = `toc-v-${verseIdx}`;
      const origIdMatch = attrs.match(/\sid="([^"]+)"/);
      if (origIdMatch) {
        const origId = origIdMatch[1];
        localIdMap.set(origId, `#${anchorId}`);
        registerInternalRoute(internalMap, `/${part.slug}/#${origId}`, `#${anchorId}`);
        registerInternalRoute(internalMap, `/${part.slug}#${origId}`, `#${anchorId}`);
      }
      const cleanTitle = stripTags(inner);
      if (cleanTitle) {
        tocEntries.push({
          id: anchorId,
          title: cleanTitle,
          isPartHeader: false,
        });
      }
      const cleanedAttrs = attrs.replace(/\sid="[^"]*"/g, '');
      return `<h2 id="${anchorId}"${cleanedAttrs}>${inner}</h2>`;
    });

    if (localIdMap.size > 0) {
      content = content.replace(/href="#([^"]+)"/g, (m, h) => {
        const mapped = localIdMap.get(h) || localIdMap.get(safeDecode(h));
        return mapped ? `href="${mapped}"` : m;
      });
    }

    const breakClass = idx === 0 ? 'chapter-part' : 'chapter-part chapter-part-break';
    return `<section class="${breakClass}">
        <div id="${partId}" class="part-divider">${escapeHtmlText(part.sectionTitle)}</div>
        ${content}
      </section>`;
  });

  // Přepiš odkazy v rámci téhož PDF na lokální kotvy (#toc-...) a ostatní na živou https://sankara.cz/...
  const sectionsHtml = rewriteBodyLinks(rawSections.join('\n'), internalMap);

  return { sectionsHtml, tocEntries };
}

function buildCombinedHtml(chapter, customCss, coverInfo, prepared, pageMap = null) {
  const { sectionsHtml, tocEntries } = prepared;
  const isDenseToc = tocEntries.length > 34;

  const tocRowsHtml = tocEntries
    .map((entry) => {
      const pageLabel = pageMap && pageMap.get(entry.id) ? String(pageMap.get(entry.id)) : '000';
      if (entry.isPartHeader) {
        return `<a class="toc-row toc-row-part" href="#${entry.id}">
          <span class="toc-title">${escapeHtmlText(entry.title)}</span>
          <span class="toc-dots" aria-hidden="true"></span>
          <span class="toc-page">${pageLabel}</span>
        </a>`;
      }
      return `<a class="toc-row toc-row-verse" href="#${entry.id}">
        <span class="toc-title">${escapeHtmlText(entry.title)}</span>
        <span class="toc-dots" aria-hidden="true"></span>
        <span class="toc-page">${pageLabel}</span>
      </a>`;
    })
    .join('\n');

  const volumeRibbonHtml = coverInfo.volumeBadge
    ? `<div class="pdf-cover-ribbon">${escapeHtmlText(coverInfo.volumeBadge)}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="cs" data-theme="light">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtmlText(chapter.title)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" />
  <style>
${customCss}

@page {
  size: A4 portrait;
  margin: 18mm 17mm 20mm 17mm;
  @bottom-left {
    content: "${chapter.footerLeft.replace(/"/g, '\\"')}";
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 8pt;
    color: #7c6a58;
    border-top: 0.5pt solid #e2d1b8;
    padding-top: 6pt;
    vertical-align: top;
  }
  @bottom-right {
    content: "Strana " counter(page) " z " counter(pages);
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    font-size: 8pt;
    color: #7c6a58;
    border-top: 0.5pt solid #e2d1b8;
    padding-top: 6pt;
    vertical-align: top;
  }
}

@page cover {
  size: A4 portrait;
  margin: 0;
  @bottom-left { content: none; }
  @bottom-right { content: none; }
}

* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
html, body { margin: 0; padding: 0; background: #ffffff; color: #1f2421; font-family: var(--sl-font); }

/* STRANA 1: PLNOSTRÁNKOVÁ BAREVNÁ OBÁLKA KNIHY */
.pdf-cover-page {
  page: cover;
  width: 210mm;
  height: 297mm;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: ${coverInfo.bgColor};
  break-after: page;
  page-break-after: always;
}
.pdf-cover-img {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  height: 100%;
  object-fit: ${coverInfo.fitMode};
  display: block;
}
.pdf-cover-ribbon {
  flex: 0 0 auto;
  width: calc(100% - 28mm);
  margin: 2mm 14mm 7mm;
  text-align: center;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  font-size: 9.8pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #fbf0d9;
  background: #2b1a10;
  border: 1pt solid #d8b06a;
  border-radius: 4pt;
  padding: 5.5pt 12pt;
}

/* STRANA 2+: HLAVIČKA KNIHY + KLIKATELNÝ OBSAH S ČÍSLY STRAN */
.toc-front-page {
  break-after: page;
  page-break-after: always;
}
.book-header {
  padding-bottom: 9pt;
  border-bottom: 1.8pt solid #7c3f1d;
  margin-bottom: 10pt;
}
.book-eyebrow {
  font-family: var(--sl-font-ui);
  font-size: 7.8pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #8b4513;
  margin: 0 0 4pt;
}
.book-title {
  font-family: var(--sl-font-deva), var(--sl-font);
  font-size: 16.5pt;
  font-weight: 700;
  line-height: 1.26;
  color: #4a2511;
  margin: 0 0 4pt;
}
.book-subtitle {
  font-family: var(--sl-font);
  font-style: italic;
  font-size: 9.2pt;
  color: #5c4b3b;
  margin: 0;
}
.book-intro {
  font-family: var(--sl-font);
  font-size: 9pt;
  line-height: 1.56;
  color: #2b2118;
  margin: 0 0 12pt;
}
.pdf-toc-box {
  background: #fdfaf3;
  border: 0.8pt solid #e2d1b8;
  border-top: 2.5pt solid #7c3f1d;
  border-radius: 4pt;
  padding: 11pt 13pt 12pt;
}
.pdf-toc-heading {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin: 0 0 8pt;
  padding-bottom: 5pt;
  border-bottom: 0.75pt solid #e2d1b8;
}
.pdf-toc-heading h2 {
  margin: 0 !important;
  padding: 0 !important;
  border: none !important;
  font-family: var(--sl-font-ui);
  font-size: 9.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #4a2511;
}
.pdf-toc-hint {
  font-family: var(--sl-font-ui);
  font-size: 7.4pt;
  color: #7c6a58;
}
.pdf-toc-list {
  display: flex;
  flex-direction: column;
  gap: ${isDenseToc ? '2.2pt' : '3.6pt'};
}
.toc-row {
  display: flex;
  align-items: baseline;
  gap: 5pt;
  text-decoration: none;
  color: #231d17;
  font-family: var(--sl-font);
  font-size: ${isDenseToc ? '8.3pt' : '9pt'};
  line-height: ${isDenseToc ? '1.32' : '1.4'};
  break-inside: avoid;
  page-break-inside: avoid;
}
.toc-row-part {
  margin-top: ${isDenseToc ? '5pt' : '7pt'};
  padding-top: 3pt;
  border-top: 0.5pt solid #eadcc8;
  font-family: var(--sl-font-ui);
  font-size: ${isDenseToc ? '7.9pt' : '8.4pt'};
  font-weight: 700;
  color: #7c3f1d;
}
.toc-row-part:first-child {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
}
.toc-row-verse {
  padding-left: ${chapter.parts.length > 1 ? '8pt' : '0'};
}
.toc-title {
  flex: 0 1 auto;
}
.toc-dots {
  flex: 1 1 auto;
  min-width: 14pt;
  border-bottom: 0.8pt dotted #c8b397;
  transform: translateY(-2pt);
}
.toc-page {
  flex: 0 0 auto;
  font-family: var(--sl-font-ui);
  font-size: ${isDenseToc ? '8pt' : '8.5pt'};
  font-weight: 700;
  color: #7c3f1d;
  min-width: 20pt;
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.part-divider {
  font-family: var(--sl-font-ui);
  font-size: 8.5pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #7c3f1d;
  background: #fbf4ea;
  border: 0.75pt solid #e6d5c1;
  border-inline-start: 3.5pt solid #7c3f1d;
  padding: 5pt 10pt;
  border-radius: 3pt;
  margin: 14pt 0 10pt;
  break-after: avoid;
  page-break-after: avoid;
}
.chapter-part-break {
  break-before: page;
  page-break-before: always;
}
.chapter-part-break .part-divider {
  margin-top: 0;
}
.sl-markdown-content {
  width: 100%;
}
.sl-markdown-content .starlight-aside {
  display: block;
}
  </style>
</head>
<body>
  <section class="pdf-cover-page" aria-label="Titulní obálka">
    <img class="pdf-cover-img" src="/cover.jpg" alt="${escapeHtmlText(chapter.title)}" />
    ${volumeRibbonHtml}
  </section>

  <section class="toc-front-page" aria-label="Obsah">
    <header class="book-header">
      <p class="book-eyebrow">${escapeHtmlText(chapter.eyebrow)}</p>
      <h1 class="book-title">${escapeHtmlText(chapter.title)}</h1>
      <p class="book-subtitle">${escapeHtmlText(chapter.subtitle)}</p>
    </header>
    <p class="book-intro">${escapeHtmlText(chapter.intro)}</p>
    <nav class="pdf-toc-box">
      <div class="pdf-toc-heading">
        <h2>Obsah svazku</h2>
        <span class="pdf-toc-hint">Kliknutím na řádek nebo číslo strany skočíte přímo na verš</span>
      </div>
      <div class="pdf-toc-list">
        ${tocRowsHtml}
      </div>
    </nav>
  </section>

  <main class="sl-markdown-content">
    ${sectionsHtml}
  </main>
</body>
</html>`;
}

async function printPdfWithChrome(port, outPdf, tmpProfile) {
  await execFileAsync(
    CHROME,
    [
      '--headless=new',
      `--user-data-dir=${tmpProfile}`,
      '--disable-gpu',
      '--no-first-run',
      '--no-default-browser-check',
      '--no-pdf-header-footer',
      '--run-all-compositor-stages-before-draw',
      '--virtual-time-budget=4000',
      `--print-to-pdf=${outPdf}`,
      `http://127.0.0.1:${port}/`,
    ],
    { timeout: 90000 }
  );
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Missing dist/ directory. Run `npm run build` first.');
  }
  if (!fs.existsSync(CHROME)) {
    throw new Error(`Google Chrome not found at: ${CHROME}`);
  }
  fs.mkdirSync(PDF_DIR, { recursive: true });
  fs.mkdirSync(PODKLADY_DIR, { recursive: true });

  const customCss = fs.readFileSync(path.resolve('src/styles/custom.css'), 'utf-8');
  const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'sankara-chrome-'));

  let activeHtml = '';
  let activeCoverBuf = Buffer.alloc(0);
  const server = http.createServer((req, res) => {
    if (req.url === '/cover.jpg') {
      res.writeHead(200, { 'Content-Type': 'image/jpeg', 'Content-Length': activeCoverBuf.length });
      res.end(activeCoverBuf);
      return;
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(activeHtml);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  const filterArgs = process.argv.slice(2);
  const targets = filterArgs.length ? CHAPTERS.filter((c) => filterArgs.includes(c.id)) : CHAPTERS;
  if (!targets.length) {
    throw new Error(`Unknown chapter filter: ${filterArgs.join(', ')}`);
  }

  try {
    for (const chapter of targets) {
      const coverInfo = resolveCoverInfo(chapter);
      activeCoverBuf = fs.readFileSync(coverInfo.coverPath);
      const prepared = prepareChapterContent(chapter);
      const outPdf = path.join(PDF_DIR, chapter.pdf);
      const podkladyPdf = path.join(PODKLADY_DIR, chapter.pdf);
      const pass1Pdf = path.join(tmpProfile, 'pass1.pdf');

      // 1. průchod: vygeneruj dočasné PDF pro zjištění přesných čísel stran všech kotv #toc-*
      activeHtml = buildCombinedHtml(chapter, customCss, coverInfo, prepared, null);
      await printPdfWithChrome(port, pass1Pdf, tmpProfile);
      const pageMap = extractDestinationPageNumbers(pass1Pdf, prepared.tocEntries);

      // 2. průchod: dosaď zjištěná přesná čísla stran a vygeneruj finální PDF
      activeHtml = buildCombinedHtml(chapter, customCss, coverInfo, prepared, pageMap);
      await printPdfWithChrome(port, outPdf, tmpProfile);
      fs.copyFileSync(outPdf, podkladyPdf);

      const sizeKb = Math.round(fs.statSync(outPdf).size / 1024);
      const resolvedCount = prepared.tocEntries.filter((e) => pageMap.has(e.id)).length;
      console.log(
        `Generated ${chapter.pdf} (${sizeKb} KB · obsah ${resolvedCount}/${prepared.tocEntries.length} přesných stran) -> public/pdf/ & podklady/`
      );
    }
  } finally {
    server.close();
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
