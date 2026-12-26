import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const DIST_DIR = path.resolve('dist');
const PDF_DIR = path.resolve('public/pdf');
const PODKLADY_DIR = path.resolve('podklady');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const CHAPTERS = [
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

function buildCombinedHtml(chapter, customCss) {
  const sectionsHtml = chapter.parts
    .map((part, idx) => {
      const htmlPath = path.join(DIST_DIR, part.slug, 'index.html');
      if (!fs.existsSync(htmlPath)) {
        throw new Error(`Missing built page: ${htmlPath}`);
      }
      const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
      const content = stripBannerAndAnchors(extractMarkdownContent(rawHtml));
      const breakClass = idx === 0 ? 'chapter-part' : 'chapter-part chapter-part-break';
      return `<section class="${breakClass}">
        <div class="part-divider">${part.sectionTitle}</div>
        ${content}
      </section>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="cs" data-theme="light">
<head>
  <meta charset="utf-8" />
  <title>${chapter.title}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap" />
  <style>
${customCss}

@page {
  size: A4 portrait;
  margin: 18mm 17mm 20mm 17mm;
  @bottom-left {
    content: "${chapter.footerLeft}";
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

* { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
html, body { margin: 0; padding: 0; background: #ffffff; color: #1f2421; font-family: var(--sl-font); }

.book-header {
  padding-bottom: 11pt;
  border-bottom: 1.8pt solid #7c3f1d;
  margin-bottom: 14pt;
}
.book-eyebrow {
  font-family: var(--sl-font-ui);
  font-size: 8pt;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #8b4513;
  margin: 0 0 5pt;
}
.book-title {
  font-family: var(--sl-font-deva), var(--sl-font);
  font-size: 18pt;
  font-weight: 700;
  line-height: 1.28;
  color: #4a2511;
  margin: 0 0 5pt;
}
.book-subtitle {
  font-family: var(--sl-font);
  font-style: italic;
  font-size: 9.6pt;
  color: #5c4b3b;
  margin: 0;
}
.book-intro {
  font-family: var(--sl-font);
  font-size: 9.8pt;
  line-height: 1.68;
  color: #2b2118;
  margin: 0 0 14pt;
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
  <header class="book-header">
    <p class="book-eyebrow">${chapter.eyebrow}</p>
    <h1 class="book-title">${chapter.title}</h1>
    <p class="book-subtitle">${chapter.subtitle}</p>
  </header>
  <p class="book-intro">${chapter.intro}</p>
  <main class="sl-markdown-content">
    ${sectionsHtml}
  </main>
</body>
</html>`;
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
  const server = http.createServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(activeHtml);
  });

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();

  const filterArg = process.argv[2];
  const targets = filterArg ? CHAPTERS.filter((c) => c.id === filterArg) : CHAPTERS;
  if (!targets.length) {
    throw new Error(`Unknown chapter filter: ${filterArg}`);
  }

  try {
    for (const chapter of targets) {
      activeHtml = buildCombinedHtml(chapter, customCss);
      const outPdf = path.join(PDF_DIR, chapter.pdf);
      const podkladyPdf = path.join(PODKLADY_DIR, chapter.pdf);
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
        { timeout: 60000 }
      );
      fs.copyFileSync(outPdf, podkladyPdf);
      const sizeKb = Math.round(fs.statSync(outPdf).size / 1024);
      console.log(`Generated ${chapter.pdf} (${sizeKb} KB) -> public/pdf/ & podklady/`);
    }
  } finally {
    server.close();
    fs.rmSync(tmpProfile, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
