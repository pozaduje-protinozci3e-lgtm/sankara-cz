import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { CHAPTERS } from './generate-pdfs.mjs';

const DIST_DIR = path.resolve('dist');
const EPUB_DIR = path.resolve('public/epub');
const PODKLADY_EPUB_DIR = path.resolve('podklady/epub');
const COVERS_DIR = path.resolve('obrazky/Obálky knih');

function resolveBookCoverJpg(bookId) {
  const files = fs.existsSync(COVERS_DIR) ? fs.readdirSync(COVERS_DIR) : [];
  const match = files.find((f) => f.endsWith(`-${bookId}.jpg`));
  if (!match) {
    throw new Error(`Chybí JPG obálka pro "${bookId}" v ${COVERS_DIR}. Spusť nejdříve node scripts/generate-covers.mjs.`);
  }
  return path.join(COVERS_DIR, match);
}

export const BOOKS = [
  // 1. Prasthānatrayī
  {
    id: 'bhagavadgita',
    file: 'bhagavadgita.epub',
    title: 'Šrímad Bhagavadgítá — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletních 18 kapitol · 700 veršů ve FORMÁTU 4',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Smṛti-prasthāna',
    chapterIds: Array.from({ length: 18 }, (_, i) => `kapitola-${String(i + 1).padStart(2, '0')}`),
  },
  {
    id: 'brahmasutra',
    file: 'brahmasutra.epub',
    title: 'Brahmasútra — komentář Ádi Šankaráčárji',
    subtitle: 'Adhyāsa-bhāṣya a kompletních 555 súter ve 4 Adhyāyách',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Nyāya-prasthāna',
    chapterIds: ['brahmasutra-adhyasa', 'brahmasutra-adhyaya-01', 'brahmasutra-adhyaya-02', 'brahmasutra-adhyaya-03', 'brahmasutra-adhyaya-04'],
  },
  {
    id: 'isavasya-upanisad',
    file: 'isavasya-upanisad.epub',
    title: 'Īśāvāsya-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Śānti-pāṭha, předmluva a všech 18 manter',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['isavasya-upanisad'],
  },
  {
    id: 'kena-upanisad',
    file: 'kena-upanisad.epub',
    title: 'Kena-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Śānti-pāṭha, předmluva a všechny 4 khaṇḍy (35 manter)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['kena-upanisad'],
  },
  {
    id: 'katha-upanisad',
    file: 'katha-upanisad.epub',
    title: 'Kaṭha-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Všech 6 vallī ve 2 Adhyāyách (119 manter)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['katha-upanisad'],
  },
  {
    id: 'prasna-upanisad',
    file: 'prasna-upanisad.epub',
    title: 'Praśna-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Všech 6 otázek mudrci Pippaládovi (67 manter)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['prasna-upanisad'],
  },
  {
    id: 'mundaka-upanisad',
    file: 'mundaka-upanisad.epub',
    title: 'Muṇḍaka-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Všechny 3 muṇḍaky (64 manter)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['mundaka-upanisad'],
  },
  {
    id: 'mandukya-upanisad',
    file: 'mandukya-upanisad.epub',
    title: 'Māṇḍūkya-upaniṣad a Gauḍapāda-kārikā — komentář Ádi Šankaráčárji',
    subtitle: 'Všech 12 manter (Turīya a Oṃ) a všech 215 veršů Gauḍapādovy Kāriky (4 prakaraṇy)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['mandukya-upanisad'],
  },
  {
    id: 'taittiriya-upanisad',
    file: 'taittiriya-upanisad.epub',
    title: 'Taittirīya-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Všechny 3 vallī (Śikṣā, Brahmānanda, Bhṛgu)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['taittiriya-upanisad'],
  },
  {
    id: 'aitareya-upanisad',
    file: 'aitareya-upanisad.epub',
    title: 'Aitareya-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Všechny 3 Adhyāye (33 manter · Prajñānaṃ brahma)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: ['aitareya-upanisad'],
  },
  {
    id: 'chandogya-upanisad',
    file: 'chandogya-upanisad.epub',
    title: 'Chāndogya-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletních 8 Prapāṭhaků (Tat tvam asi, Bhūma-vidyā, Dahara-vidyā)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: Array.from({ length: 8 }, (_, i) => `chandogya-prapathaka-${String(i + 1).padStart(2, '0')}`),
  },
  {
    id: 'brihadaranyaka-upanisad',
    file: 'brihadaranyaka-upanisad.epub',
    title: 'Bṛhadāraṇyaka-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletních 6 Adhyāy (Ahaṃ brahmāsmi, Maitréjí, Gárgí, Džanaka)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Daśopaniṣad',
    chapterIds: Array.from({ length: 6 }, (_, i) => `brihadaranyaka-adhyaya-${String(i + 1).padStart(2, '0')}`),
  },
  {
    id: 'svetasvatara-upanisad',
    file: 'svetasvatara-upanisad.epub',
    title: 'Śvetāśvatara-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletních 6 Adhyāy (113 manter · Māyā, Dhyāna-yoga, Sākṣī, Guru-bhakti)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Ekādaśopaniṣad',
    chapterIds: ['svetasvatara-upanisad'],
  },
  {
    id: 'nrsimha-purva-tapaniya-upanisad',
    file: 'nrsimha-purva-tapaniya-upanisad.epub',
    title: 'Nṛsiṃha-pūrva-tāpanīya-upaniṣad — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletních 5 Upanišad (31 oddílů · Mantrarāja, Oṃ, Aṅga-mantry, Mahācakra)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prasthānatrayī · Dvādaśopaniṣad',
    chapterIds: ['nrsimha-purva-tapaniya-upanisad'],
  },
  // 2. Prakaraṇa-granthas
  {
    id: 'atmabodha',
    file: 'atmabodha.epub',
    title: 'Átmabódha (Probuzení k Já)',
    subtitle: 'Kompletních 68 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['atmabodha'],
  },
  {
    id: 'tattvabodha',
    file: 'tattvabodha.epub',
    title: 'Tattvabódha (Poznání pravdy)',
    subtitle: 'Kompletních 40 oddílů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['tattvabodha'],
  },
  {
    id: 'aparoksanubhuti',
    file: 'aparoksanubhuti.epub',
    title: 'Aparokṣānubhūti (Bezprostřední zakoušení Skutečnosti)',
    subtitle: 'Kompletních 144 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['aparoksanubhuti'],
  },
  {
    id: 'vivekacudamani',
    file: 'vivekacudamani.epub',
    title: 'Vivekačúdámani (Klenot rozlišování)',
    subtitle: 'Kompletních 580 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['vivekacudamani-01', 'vivekacudamani-02', 'vivekacudamani-03', 'vivekacudamani-04', 'vivekacudamani-05', 'vivekacudamani-06'],
  },
  {
    id: 'upadesasahasri',
    file: 'upadesasahasri.epub',
    title: 'Upadéšasáhasrí (Tisíc poučení)',
    subtitle: 'Kompletní Gadyabandha (§§ 1–116) i Padyabandha (19 kapitol · 670 veršů)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['upadesasahasri-01', 'upadesasahasri-02', 'upadesasahasri-03', 'upadesasahasri-04', 'upadesasahasri-05', 'upadesasahasri-06'],
  },
  {
    id: 'drg-drsya-viveka',
    file: 'drg-drsya-viveka.epub',
    title: 'Dṛg-dṛśya-viveka (Rozlišení Vidoucího a viděného)',
    subtitle: 'Kompletních 46 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Tradice advaita-védánty',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['drg-drsya-viveka'],
  },
  {
    id: 'pancadasi',
    file: 'pancadasi.epub',
    title: 'Pañcadaśī (Patnáct kapitol védánty)',
    subtitle: 'Kompletních 15 kapitol · 1 571 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Svámí Vidyāraṇya',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['pancadasi-01', 'pancadasi-02', 'pancadasi-03', 'pancadasi-04', 'pancadasi-05', 'pancadasi-06', 'pancadasi-07', 'pancadasi-08', 'pancadasi-09'],
  },
  {
    id: 'jivanmukti-viveka',
    file: 'jivanmukti-viveka.epub',
    title: 'Jīvanmuktiviveka (Rozlišení osvobození zaživa)',
    subtitle: 'Kompletních 5 prakaraṇ · 160 oddílů ve FORMÁTU 4 s etymologií slov',
    author: 'Svámí Vidyāraṇya',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['jivanmukti-viveka-01', 'jivanmukti-viveka-02'],
  },
  {
    id: 'vedantasara',
    file: 'vedantasara.epub',
    title: 'Vedāntasāra (Esence védánty)',
    subtitle: 'Kompletních 227 oddílů ve FORMÁTU 4 s etymologií slov',
    author: 'Sadānanda Yogīndra',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['vedantasara-01', 'vedantasara-02'],
  },
  {
    id: 'naiskarmyasiddhi',
    file: 'naiskarmyasiddhi.epub',
    title: 'Naiṣkarmyasiddhi (Dosažení stavu bez činnosti)',
    subtitle: 'Kompletní 4 kapitoly · 423 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Suréšvaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['naiskarmyasiddhi-01', 'naiskarmyasiddhi-02'],
  },
  {
    id: 'pancikaranam',
    file: 'pancikaranam.epub',
    title: 'Pañcīkaraṇam (Pět živlů, slabika Oṃ a samādhi)',
    subtitle: 'Kompletních 7 oddílů prózy ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['pancikaranam'],
  },
  {
    id: 'sadhana-pancakam',
    file: 'sadhana-pancakam.epub',
    title: 'Sādhana-pañcakam (40 pokynů duchovní praxe)',
    subtitle: 'Kompletních 5 veršů · 40 pokynů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['sadhana-pancakam'],
  },
  {
    id: 'hastamalakiya',
    file: 'hastamalakiya.epub',
    title: 'Hastāmalakīya (Rozhovor Šankary s Hastāmalakou)',
    subtitle: 'Kompletních 14 veršů ve světle Šankarovy bhāṣyi ve FORMÁTU 4 s etymologií slov',
    author: 'Hastāmalaka & Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['hastamalakiya'],
  },
  {
    id: 'vakyavrtti',
    file: 'vakyavrtti.epub',
    title: 'Vākyavṛtti (Výklad velké věty Tat tvam asi)',
    subtitle: 'Kompletních 53 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['vakyavrtti'],
  },
  {
    id: 'satasloki',
    file: 'satasloki.epub',
    title: 'Śataślokī (Sto veršů podobenství a poznání)',
    subtitle: 'Kompletních 100 + 1 verš v metru sragdharā ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['satasloki'],
  },
  {
    id: 'prabodha-sudhakara',
    file: 'prabodha-sudhakara.epub',
    title: 'Prabodha-sudhākara (Nektarový oceán probuzení)',
    subtitle: 'Kompletních 19 oddílů · 257 veršů ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Prakaraṇa-grantha',
    chapterIds: ['prabodha-sudhakara'],
  },
  // 3. Další Šankarova bhāṣya (Itihāsa · Mahābhārata)
  {
    id: 'sanatsujatiya',
    file: 'sanatsujatiya.epub',
    title: 'Sanatsujātīya — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletní 4 Adhyāye · 131 veršů (Mahābhārata · Udyoga-parva)',
    author: 'Ádi Šankaráčárja',
    pillar: 'Itihāsa-bhāṣya · Mahābhārata',
    chapterIds: ['sanatsujatiya'],
  },
  {
    id: 'visnu-sahasranama',
    file: 'visnu-sahasranama.epub',
    title: 'Viṣṇu-sahasranāma — komentář Ádi Šankaráčárji',
    subtitle: 'Kompletních 107 veršů · 1 000 svatých jmen včetně Pūrva-pīṭhiky a Phala-śruti',
    author: 'Ádi Šankaráčárja',
    pillar: 'Itihāsa-bhāṣya · Mahābhārata',
    chapterIds: ['visnu-sahasranama'],
  },
  // 4. Šankarovy Stotry (Stotra-sāhitya)
  {
    id: 'bhaja-govindam',
    file: 'bhaja-govindam.epub',
    title: 'Bhaja Govindam (Moha-mudgara)',
    subtitle: 'Kompletních 31 veršů Ádi Šankaráčárji a jeho žáků ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['bhaja-govindam'],
  },
  {
    id: 'nirvana-satkam',
    file: 'nirvana-satkam.epub',
    title: 'Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam)',
    subtitle: 'Kompletních 6 veršů (Cidānanda-rūpaḥ Śivo ’ham) ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['nirvana-satkam'],
  },
  {
    id: 'daksinamurti-stotra',
    file: 'daksinamurti-stotra.epub',
    title: 'Dakṣiṇāmūrti-stotra',
    subtitle: 'Kompletních 10 veršů hymnu na Tichého Učitele ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['daksinamurti-stotra'],
  },
  {
    id: 'manisa-pancakam',
    file: 'manisa-pancakam.epub',
    title: 'Manīṣā-pañcakam',
    subtitle: 'Dialog u Gangy a 5 veršů pevného přesvědčení ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['manisa-pancakam'],
  },
  {
    id: 'guru-astakam',
    file: 'guru-astakam.epub',
    title: 'Guru-aṣṭakam (Gurvaṣṭakam)',
    subtitle: 'Kompletních 8 + 1 verš (Manaś cen na lagnaṃ guror aṅghripadme) ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['guru-astakam'],
  },
  {
    id: 'brahmajnanavalimala',
    file: 'brahmajnanavalimala.epub',
    title: 'Brahma-jñānāvalī-mālā',
    subtitle: 'Kompletních 21 veršů (Asaṅgo ’ham · Brahma satyaṃ jagan mithyā) ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['brahmajnanavalimala'],
  },
  {
    id: 'pratah-smarana',
    file: 'pratah-smarana.epub',
    title: 'Prātaḥ-smaraṇa-stotra',
    subtitle: 'Ranní rozjímání o Ātmanu (3 + 1 verš) ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['pratah-smarana'],
  },
  {
    id: 'kasi-pancakam',
    file: 'kasi-pancakam.epub',
    title: 'Kāśī-pañcakam',
    subtitle: 'Pět veršů o vnitřním Váránasí Vědomí ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['kasi-pancakam'],
  },
  {
    id: 'kanakadhara-stotra',
    file: 'kanakadhara-stotra.epub',
    title: 'Kanakadhārā-stotra',
    subtitle: 'Kompletních 22 veršů hymnu bohyni Mahālakṣmī ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['kanakadhara-stotra'],
  },
  {
    id: 'annapurna-stotra',
    file: 'annapurna-stotra.epub',
    title: 'Annapūrṇā-stotra',
    subtitle: 'Kompletních 12 veršů hymnu k Matce Annapūrṇě v Kāśī ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['annapurna-stotra'],
  },
  {
    id: 'dasasloki',
    file: 'dasasloki.epub',
    title: 'Daśaślokī (Nirvāṇa-daśakam)',
    subtitle: 'Kompletních 10 veršů (Tad eko ’vaśiṣṭaḥ Śivaḥ kevalo ’ham) ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['dasasloki'],
  },
  {
    id: 'kalabhairava-astakam',
    file: 'kalabhairava-astakam.epub',
    title: 'Kāla-bhairava-aṣṭakam',
    subtitle: 'Kompletních 8 + 1 verš hymnu k Pánu času v Kāśí ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['kalabhairava-astakam'],
  },
  {
    id: 'siva-pancaksara',
    file: 'siva-pancaksara.epub',
    title: 'Śiva-pañcākṣara-stotra',
    subtitle: 'Kompletních 5 + 1 verš na pět posvátných slabik Na–Maḥ–Śi–Vā–Ya ve FORMÁTU 4',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['siva-pancaksara'],
  },
  {
    id: 'ganga-stotra',
    file: 'ganga-stotra.epub',
    title: 'Gaṅgā-stotra',
    subtitle: 'Kompletních 14 veršů ódy na posvátnou Matku Gangu ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Stotra-sāhitya',
    chapterIds: ['ganga-stotra'],
  },
  {
    id: 'sivananda-lahari',
    file: 'sivananda-lahari.epub',
    title: 'Śivānanda-laharī (Vlna blaženosti Šivy)',
    subtitle: 'Kompletních 100 veršů Ádi Šankaráčárji ze Śrīśailamu ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Velká stotra',
    chapterIds: ['sivananda-lahari'],
  },
  {
    id: 'saundarya-lahari',
    file: 'saundarya-lahari.epub',
    title: 'Saundarya-laharī (Vlna krásy Matky)',
    subtitle: 'Kompletních 100 veršů (Ānanda-laharī 1–41 a Saundarya-laharī 42–100) ve FORMÁTU 4 s etymologií slov',
    author: 'Ádi Šankaráčárja',
    pillar: 'Šankarovy Stotry · Velká stotra',
    chapterIds: ['saundarya-lahari'],
  },
];

const EPUB_CSS = `
@charset "UTF-8";
body {
  font-family: Georgia, "Noto Serif", "Times New Roman", serif;
  line-height: 1.62;
  color: #1f1b16;
  margin: 0;
  padding: 0 0.4em;
}
h1, h2, h3, h4 {
  font-family: Georgia, "Noto Serif", serif;
  color: #4a2511;
  line-height: 1.28;
  page-break-after: avoid;
  break-after: avoid;
}
h1 {
  font-size: 1.55em;
  border-bottom: 2px solid #7c3f1d;
  padding-bottom: 0.35em;
  margin-top: 0.4em;
}
h2 {
  font-size: 1.22em;
  color: #7c3f1d;
  border-bottom: 1px solid #dccbb3;
  padding-bottom: 0.25em;
  margin-top: 1.6em;
  margin-bottom: 0.7em;
}
h3 {
  font-size: 0.96em;
  color: #6b3b1e;
  text-transform: none;
  margin-top: 1.05em;
  margin-bottom: 0.4em;
}
p {
  margin: 0.45em 0 0.75em;
}
.title-page {
  text-align: center;
  padding: 2.5em 0.8em;
}
.cover-page {
  margin: 0;
  padding: 0;
  text-align: center;
}
.cover-img {
  max-width: 100%;
  max-height: 98vh;
  width: auto;
  height: auto;
  display: block;
  margin: 0 auto;
}
.toc-page {
  padding: 0.4em 0.2em 1.2em;
}
.toc-header {
  border-bottom: 2px solid #7c3f1d;
  padding-bottom: 0.55em;
  margin-bottom: 0.9em;
}
.toc-eyebrow {
  font-size: 0.74em;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: #8b4513;
  margin: 0 0 0.35em;
}
.toc-book-title {
  font-size: 1.45em;
  border: none;
  padding: 0;
  margin: 0 0 0.25em;
  color: #4a2511;
}
.toc-book-sub {
  font-style: italic;
  font-size: 0.92em;
  color: #5c4b3b;
  margin: 0 0 0.3em;
}
.toc-book-author {
  font-weight: bold;
  font-size: 0.9em;
  color: #4a2511;
  margin: 0;
}
.toc-heading {
  font-size: 1.05em;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: #7c3f1d;
  border-bottom: 1px solid #dccbb3;
  padding-bottom: 0.25em;
  margin: 0.8em 0 0.55em;
}
.toc-group-title {
  font-weight: bold;
  font-size: 0.92em;
  color: #4a2511;
  margin: 0.85em 0 0.3em;
}
.toc-group-title a {
  color: #4a2511;
  text-decoration: none;
}
.toc-verse-list {
  list-style: none;
  margin: 0 0 0.5em;
  padding: 0 0 0 0.6em;
}
.toc-verse-list li {
  margin: 0.22em 0;
  font-size: 0.88em;
  line-height: 1.42;
  border-bottom: 1px dotted #e2d4bf;
  padding-bottom: 0.18em;
}
.toc-verse-list li a {
  color: #2b2118;
  text-decoration: none;
}
.tp-eyebrow {
  font-size: 0.78em;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #8b4513;
  margin-bottom: 1em;
}
.tp-title {
  font-size: 1.75em;
  border: none;
  margin: 0.4em 0 0.5em;
}
.tp-sub {
  font-style: italic;
  color: #5c4b3b;
  margin-bottom: 1.6em;
}
.tp-author {
  font-weight: bold;
  font-size: 1.05em;
  color: #4a2511;
  margin-bottom: 2.2em;
}
.tp-colophon {
  font-size: 0.84em;
  color: #5c4b3b;
  border-top: 1px solid #d6c3a5;
  padding-top: 1em;
  text-align: left;
}
.chapter-eyebrow {
  font-size: 0.76em;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #8b4513;
  margin-bottom: 0.2em;
}
.mula-box {
  background-color: #fbf4ea;
  border-left: 3px solid #8b4513;
  padding: 0.7em 0.9em;
  margin: 0.6em 0 0.9em;
}
.mula-devanagari {
  font-family: "Noto Serif Devanagari", "Kohinoor Devanagari", serif;
  font-size: 1.08em;
  line-height: 1.75;
  margin-bottom: 0.45em;
}
.mula-iast {
  font-style: italic;
  font-size: 0.94em;
  color: #4a3727;
  border-top: 1px solid #e4d4be;
  padding-top: 0.4em;
}
.bhasya-box,
.samasa-box,
.etymology-box {
  background-color: #faf7f1;
  border-left: 3px solid #b48a54;
  padding: 0.65em 0.9em;
  margin: 0.6em 0 0.9em;
  font-size: 0.95em;
}
.bhasya-box {
  font-family: "Noto Serif Devanagari", "Kohinoor Devanagari", serif;
  line-height: 1.78;
}
blockquote {
  margin: 0.7em 0 0.9em;
  padding: 0.6em 0.9em;
  border-left: 3px solid #7c3f1d;
  background-color: #fbf8f3;
}
.starlight-aside {
  background-color: #f3f7f4;
  border-left: 3px solid #1b5e43;
  padding: 0.65em 0.9em;
  margin: 0.7em 0 1em;
}
.starlight-aside__title {
  font-weight: bold;
  color: #1b5e43;
  margin-bottom: 0.35em;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 0.8em 0;
  font-size: 0.9em;
}
th, td {
  border: 1px solid #d9cbb6;
  padding: 0.35em 0.5em;
  text-align: left;
  vertical-align: top;
}
th {
  background-color: #f6efe2;
  color: #4a2511;
}
a {
  color: #7c3f1d;
  text-decoration: underline;
}
hr {
  border: none;
  border-top: 1px solid #dfd0b8;
  margin: 1.2em 0;
}
`;

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function extractMarkdownContent(html) {
  const marker = '<div class="sl-markdown-content">';
  const start = html.indexOf(marker);
  if (start === -1) throw new Error('Could not find .sl-markdown-content');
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
      if (depth === 0) return html.slice(start + marker.length, nextClose);
      i = nextClose + 6;
    }
  }
  throw new Error('Unclosed .sl-markdown-content');
}

function htmlToXhtml(fragment) {
  let out = fragment;
  // Remove PDF edition banner, anchor links, SVGs, scripts, styles
  out = out.replace(/<div class="pdf-edition-banner">[\s\S]*?<\/div>\s*<\/div>/g, '');
  out = out.replace(/<a class="sl-anchor-link"[\s\S]*?<\/a>/g, '');
  out = out.replace(/<svg[\s\S]*?<\/svg>/g, '');
  out = out.replace(/<script[\s\S]*?<\/script>/g, '');
  out = out.replace(/<style[\s\S]*?<\/style>/g, '');
  // Convert Starlight heading wrapper divs cleanly or keep them (they are balanced divs)
  // Remove data-astro-cid-* and data-pagefind-* and astro-island attributes
  out = out.replace(/\s+data-astro-[a-z0-9-]+(?:="[^"]*")?/gi, '');
  out = out.replace(/\s+data-pagefind-[a-z0-9-]+(?:="[^"]*")?/gi, '');
  // Remove HTML named entities not defined in XML (except amp, lt, gt, quot, apos)
  const namedEntities = {
    nbsp: '&#160;',
    ndash: '&#8211;',
    mdash: '&#8212;',
    lsquo: '&#8216;',
    rsquo: '&#8217;',
    ldquo: '&#8220;',
    rdquo: '&#8221;',
    bdquo: '&#8222;',
    hellip: '&#8230;',
    times: '&#215;',
    rarr: '&#8594;',
    larr: '&#8592;',
    darr: '&#8595;',
    copy: '&#169;',
    middot: '&#183;',
  };
  out = out.replace(/&([a-zA-Z]+);/g, (m, name) => {
    if (name === 'amp' || name === 'lt' || name === 'gt' || name === 'quot' || name === 'apos') return m;
    return namedEntities[name] || '';
  });
  // Escape stray bare ampersands
  out = out.replace(/&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/g, '&amp;');
  // Convert relative hrefs to full https://sankara.cz URLs so links work in e-readers
  out = out.replace(/href="\/([^"]*)"/g, 'href="https://sankara.cz/$1"');
  // Remove <img> tags that reference web-only assets not embedded in EPUB
  out = out.replace(/<img\b[^>]*>/gi, '');
  // Self-close HTML void elements (<br>, <hr>, <col>, <input>, <source>, <wbr>)
  out = out.replace(/<(br|hr|col|wbr)(\s[^>]*)?\s*\/?>/gi, '<$1$2/>');
  // Fix boolean attributes (e.g. aria-hidden without value, or empty attributes)
  out = out.replace(/\s(disabled|hidden|open|checked|readonly)(?=[\s/>])/gi, ' $1="$1"');
  // Replace XML-invalid duplicate IDs within the same XHTML file
  const seenIds = new Set();
  out = out.replace(/\sid="([^"]+)"/g, (_, idVal) => {
    // Ensure valid XML NCName-friendly id
    let safe = idVal.replace(/[^\p{L}\p{N}_.-]/gu, '-');
    if (!/^[\p{L}_]/u.test(safe)) safe = `id-${safe}`;
    let candidate = safe;
    let n = 2;
    while (seenIds.has(candidate)) {
      candidate = `${safe}-${n++}`;
    }
    seenIds.add(candidate);
    return ` id="${candidate}"`;
  });
  return out.trim();
}

function buildXhtmlDoc(title, bodyHtml) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="cs" lang="cs">
<head>
  <meta charset="UTF-8"/>
  <title>${escapeXml(title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
${bodyHtml}
</body>
</html>
`;
}

function stripXmlTags(str) {
  return String(str)
    .replace(/<[^>]+>/g, '')
    .replace(/&#160;/g, ' ')
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function generateBook(book, chapterMap, modifiedIso) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `sankara-epub-${book.id}-`));
  try {
    const metaInf = path.join(tmpDir, 'META-INF');
    const oebps = path.join(tmpDir, 'OEBPS');
    fs.mkdirSync(metaInf, { recursive: true });
    fs.mkdirSync(oebps, { recursive: true });

    // 1. mimetype (must be first, uncompressed, no trailing newline)
    fs.writeFileSync(path.join(tmpDir, 'mimetype'), 'application/epub+zip', 'utf8');

    // 2. META-INF/container.xml
    fs.writeFileSync(
      path.join(metaInf, 'container.xml'),
      `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>
`,
      'utf8'
    );

    // 3. styles.css + barevná obálka cover.jpg
    fs.writeFileSync(path.join(oebps, 'styles.css'), EPUB_CSS.trim() + '\n', 'utf8');
    const coverSrc = resolveBookCoverJpg(book.id);
    fs.copyFileSync(coverSrc, path.join(oebps, 'cover.jpg'));

    // 4. STRANA 1: cover.xhtml (plná barevná obálka knihy)
    const coverBody = `<section class="cover-page" epub:type="cover">
  <img class="cover-img" src="cover.jpg" alt="${escapeXml(book.title)}"/>
</section>`;
    fs.writeFileSync(path.join(oebps, 'cover.xhtml'), buildXhtmlDoc(`Obálka — ${book.title}`, coverBody), 'utf8');

    // 5. Chapter XHTML files + extrakce všech <h2> veršů/oddílů pro klikatelný obsah a interní vnitroknižní odkazy
    const items = [];
    const internalEpubMap = new Map();
    const safeDecode = (s) => { try { return decodeURIComponent(s); } catch { return s; } };
    const regEpubRoute = (key, target) => {
      if (!key) return;
      internalEpubMap.set(key, target);
      const dec = safeDecode(key);
      if (dec !== key) internalEpubMap.set(dec, target);
    };
    let partCounter = 0;

    for (const chId of book.chapterIds) {
      const ch = chapterMap.get(chId);
      if (!ch) throw new Error(`Unknown chapterId ${chId} in book ${book.id}`);
      const showGroupPrefix = book.chapterIds.length > 1;
      for (const part of ch.parts) {
        partCounter++;
        const htmlPath = path.join(DIST_DIR, part.slug, 'index.html');
        if (!fs.existsSync(htmlPath)) {
          throw new Error(`Missing built page: ${htmlPath}`);
        }
        const rawHtml = fs.readFileSync(htmlPath, 'utf8');
        // Nejdřív zachyť původní <h2> ID před htmlToXhtml, aby vnitroknižní odkazy mířily na správné místo
        const extracted = extractMarkdownContent(rawHtml);
        const origIds = [...extracted.matchAll(/<h2\b[^>]*\sid="([^"]+)"[^>]*>/g)].map((m) => m[1]);
        let cleaned = htmlToXhtml(extracted);
        const filename = `ch-${String(partCounter).padStart(3, '0')}.xhtml`;
        const groupPrefix = ch.footerLeft.replace(/\s*—\s*sankara\.cz\s*$/i, '').trim();
        const tocTitle = showGroupPrefix ? `${groupPrefix} — ${part.sectionTitle}` : part.sectionTitle;

        regEpubRoute(`/${part.slug}/`, filename);
        regEpubRoute(`/${part.slug}`, filename);

        const verses = [];
        let vIdx = 0;
        cleaned = cleaned.replace(/<h2\b([^>]*)>([\s\S]*?)<\/h2>/g, (full, attrs, inner) => {
          const origId = origIds[vIdx] || null;
          vIdx++;
          const vid = `v-${vIdx}`;
          const label = stripXmlTags(inner);
          if (label) {
            verses.push({ id: vid, href: `${filename}#${vid}`, title: label });
          }
          if (origId) {
            regEpubRoute(`/${part.slug}/#${origId}`, `${filename}#${vid}`);
            regEpubRoute(`/${part.slug}#${origId}`, `${filename}#${vid}`);
          }
          const cleanAttrs = attrs.replace(/\sid="[^"]*"/g, '');
          return `<h2 id="${vid}"${cleanAttrs}>${inner}</h2>`;
        });

        items.push({ id: `ch${String(partCounter).padStart(3, '0')}`, href: filename, title: tocTitle, eyebrow: ch.eyebrow, cleaned, verses });
      }
    }

    // 2. průchod nad všemi kapitolami EPUB: odkazy v rámci téže knihy přepiš z https://sankara.cz/... na lokální offline ch-NNN.xhtml#v-M
    for (const it of items) {
      const rewritten = it.cleaned.replace(/href="https:\/\/sankara\.cz(\/[^"]*)"/g, (full, rawHref) => {
        const [rawPath, rawHash] = rawHref.split('#');
        const normPath = rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
        const candidates = rawHash !== undefined
          ? [`${normPath}#${rawHash}`, `${normPath}#${safeDecode(rawHash)}`, `${rawPath}#${rawHash}`, `${rawPath}#${safeDecode(rawHash)}`]
          : [normPath, rawPath];
        for (const key of candidates) {
          const hit = internalEpubMap.get(key);
          if (hit) return `href="${hit}"`;
        }
        if (rawHash !== undefined) {
          const pageHit = internalEpubMap.get(normPath) || internalEpubMap.get(rawPath);
          if (pageHit) return `href="${pageHit}"`;
        }
        return full;
      });
      const body = `<section epub:type="chapter">
  <p class="chapter-eyebrow">${escapeXml(it.eyebrow)}</p>
  <h1>${escapeXml(it.title)}</h1>
  ${rewritten}
</section>`;
      fs.writeFileSync(path.join(oebps, it.href), buildXhtmlDoc(it.title, body), 'utf8');
    }

    // 5b. STRANA 2: toc-page.xhtml (hlavička + kompletní klikatelný Obsah všech oddílů a veršů)
    const showPartGroups = items.length > 1;
    const tocSectionsHtml = items
      .map((it) => {
        const groupHead = showPartGroups
          ? `<p class="toc-group-title"><a href="${it.href}">${escapeXml(it.title)}</a></p>`
          : '';
        const verseLis = it.verses.length
          ? `<ul class="toc-verse-list">\n${it.verses
              .map((v) => `    <li><a href="${v.href}">${escapeXml(v.title)}</a></li>`)
              .join('\n')}\n  </ul>`
          : showPartGroups
            ? ''
            : `<ul class="toc-verse-list"><li><a href="${it.href}">${escapeXml(it.title)}</a></li></ul>`;
        return `${groupHead}\n${verseLis}`;
      })
      .join('\n');

    const tocPageBody = `<section class="toc-page" epub:type="toc">
  <div class="toc-header">
    <p class="toc-eyebrow">${escapeXml(book.pillar)} · sankara.cz</p>
    <h1 class="toc-book-title">${escapeXml(book.title)}</h1>
    <p class="toc-book-sub">${escapeXml(book.subtitle)}</p>
    <p class="toc-book-author">${escapeXml(book.author)}</p>
  </div>
  <h2 class="toc-heading">Obsah — přehled veršů a oddílů</h2>
  ${tocSectionsHtml}
  <div class="tp-colophon">
    <p><strong>Studijní knihovna advaita-védánty · sankara.cz</strong></p>
    <p>Jednotný studijní FORMÁT 4: sanskrtský originál (dévanágarí a IAST), autentická Śāṅkara-bhāṣya či etymologie klíčových slov, český překlad a filosofický výklad v duchu advaita-védánty.</p>
    <p>Online edice s plnotextovým vyhledáváním a živým prolinkováním písem: <a href="https://sankara.cz/">https://sankara.cz</a></p>
  </div>
</section>`;
    fs.writeFileSync(path.join(oebps, 'toc-page.xhtml'), buildXhtmlDoc(`Obsah — ${book.title}`, tocPageBody), 'utf8');

    // 6. nav.xhtml (EPUB 3 navigation — včetně vnořených odkazů na jednotlivé verše)
    const navList = items
      .map((it) => {
        if (!it.verses.length) {
          return `      <li><a href="${it.href}">${escapeXml(it.title)}</a></li>`;
        }
        const sub = it.verses
          .map((v) => `          <li><a href="${v.href}">${escapeXml(v.title)}</a></li>`)
          .join('\n');
        return `      <li>\n        <a href="${it.href}">${escapeXml(it.title)}</a>\n        <ol>\n${sub}\n        </ol>\n      </li>`;
      })
      .join('\n');
    const navXhtml = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="cs" lang="cs">
<head>
  <meta charset="UTF-8"/>
  <title>Obsah — ${escapeXml(book.title)}</title>
  <link rel="stylesheet" type="text/css" href="styles.css"/>
</head>
<body>
  <nav epub:type="toc" id="toc">
    <h1>Obsah</h1>
    <ol>
      <li><a href="cover.xhtml">Obálka</a></li>
      <li><a href="toc-page.xhtml">Obsah knihy</a></li>
${navList}
    </ol>
  </nav>
</body>
</html>
`;
    fs.writeFileSync(path.join(oebps, 'nav.xhtml'), navXhtml, 'utf8');

    // 7. toc.ncx (EPUB 2 compatibility for Kindle / PocketBook)
    let playOrder = 1;
    const navPoints = [
      `    <navPoint id="np-cover" playOrder="${playOrder++}">
      <navLabel><text>Obálka</text></navLabel>
      <content src="cover.xhtml"/>
    </navPoint>`,
      `    <navPoint id="np-toc" playOrder="${playOrder++}">
      <navLabel><text>Obsah knihy</text></navLabel>
      <content src="toc-page.xhtml"/>
    </navPoint>`,
      ...items.map((it, idx) => {
        const chOrder = playOrder++;
        const childPoints = it.verses
          .map(
            (v, vi) => `      <navPoint id="np-${idx + 1}-v-${vi + 1}" playOrder="${playOrder++}">
        <navLabel><text>${escapeXml(v.title)}</text></navLabel>
        <content src="${v.href}"/>
      </navPoint>`
          )
          .join('\n');
        return `    <navPoint id="np-ch-${idx + 1}" playOrder="${chOrder}">
      <navLabel><text>${escapeXml(it.title)}</text></navLabel>
      <content src="${it.href}"/>
${childPoints}
    </navPoint>`;
      }),
    ].join('\n');

    const ncxXml = `<?xml version="1.0" encoding="UTF-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1">
  <head>
    <meta name="dtb:uid" content="urn:sankara-cz:epub:${book.id}"/>
    <meta name="dtb:depth" content="2"/>
    <meta name="dtb:totalPageCount" content="0"/>
    <meta name="dtb:maxPageNumber" content="0"/>
  </head>
  <docTitle><text>${escapeXml(book.title)}</text></docTitle>
  <navMap>
${navPoints}
  </navMap>
</ncx>
`;
    fs.writeFileSync(path.join(oebps, 'toc.ncx'), ncxXml, 'utf8');

    // 8. content.opf
    const manifestItems = items
      .map((it) => `    <item id="${it.id}" href="${it.href}" media-type="application/xhtml+xml"/>`)
      .join('\n');
    const spineItems = items.map((it) => `    <itemref idref="${it.id}"/>`).join('\n');

    const opfXml = `<?xml version="1.0" encoding="UTF-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid" xml:lang="cs">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:sankara-cz:epub:${book.id}</dc:identifier>
    <dc:title>${escapeXml(book.title)}</dc:title>
    <dc:creator>${escapeXml(book.author)}</dc:creator>
    <dc:language>cs</dc:language>
    <dc:publisher>sankara.cz — Studijní knihovna advaita-védánty</dc:publisher>
    <dc:description>${escapeXml(book.subtitle)}</dc:description>
    <meta property="dcterms:modified">${modifiedIso}</meta>
    <meta name="cover" content="cover-img"/>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
    <item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>
    <item id="css" href="styles.css" media-type="text/css"/>
    <item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>
    <item id="cover" href="cover.xhtml" media-type="application/xhtml+xml"/>
    <item id="toc-page" href="toc-page.xhtml" media-type="application/xhtml+xml"/>
${manifestItems}
  </manifest>
  <spine toc="ncx">
    <itemref idref="cover"/>
    <itemref idref="toc-page"/>
${spineItems}
  </spine>
  <guide>
    <reference type="cover" title="Obálka" href="cover.xhtml"/>
    <reference type="toc" title="Obsah" href="toc-page.xhtml"/>
  </guide>
</package>
`;
    fs.writeFileSync(path.join(oebps, 'content.opf'), opfXml, 'utf8');

    // 9. Strict XML validation of EVERY XML/XHTML file before zipping
    execFileSync(
      'python3',
      [
        '-c',
        `import glob, os, sys, xml.etree.ElementTree as ET
root = sys.argv[1]
files = glob.glob(os.path.join(root, '**', '*.xhtml'), recursive=True) + glob.glob(os.path.join(root, '**', '*.xml'), recursive=True) + glob.glob(os.path.join(root, '**', '*.opf'), recursive=True) + glob.glob(os.path.join(root, '**', '*.ncx'), recursive=True)
for f in files:
    try:
        ET.parse(f)
    except Exception as e:
        print(f"XML ERROR in {f}: {e}", file=sys.stderr)
        sys.exit(1)
`,
        tmpDir,
      ],
      { stdio: 'inherit' }
    );

    // 10. Package into valid EPUB zip (mimetype uncompressed first, then META-INF and OEBPS compressed)
    const outPath = path.join(EPUB_DIR, book.file);
    if (fs.existsSync(outPath)) fs.unlinkSync(outPath);
    execFileSync('zip', ['-0', '-X', '-q', outPath, 'mimetype'], { cwd: tmpDir });
    execFileSync('zip', ['-r', '-9', '-X', '-q', outPath, 'META-INF', 'OEBPS'], { cwd: tmpDir });

    const podkladyOut = path.join(PODKLADY_EPUB_DIR, book.file);
    fs.copyFileSync(outPath, podkladyOut);

    const bytes = fs.statSync(outPath).size;
    return { file: book.file, chapters: items.length, bytes };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error('Missing dist/ directory. Run `npm run build` first.');
  }
  fs.mkdirSync(EPUB_DIR, { recursive: true });
  fs.mkdirSync(PODKLADY_EPUB_DIR, { recursive: true });

  const chapterMap = new Map(CHAPTERS.map((c) => [c.id, c]));
  const modifiedIso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');

  const filterArgs = process.argv.slice(2);
  const targets = filterArgs.length ? BOOKS.filter((b) => filterArgs.includes(b.id)) : BOOKS;
  if (!targets.length) throw new Error(`Unknown EPUB filter: ${filterArgs.join(', ')}`);

  let totalBytes = 0;
  for (const book of targets) {
    const res = generateBook(book, chapterMap, modifiedIso);
    totalBytes += res.bytes;
    const sizeLabel = res.bytes >= 1024 * 1024 ? `${(res.bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.round(res.bytes / 1024)} KB`;
    console.log(`Generated ${res.file} (${res.chapters} oddílů · ${sizeLabel}) -> public/epub/ & podklady/epub/`);
  }
  console.log(`\nDone! Generated ${targets.length} valid EPUB 3.0 e-books (total ${(totalBytes / 1024 / 1024).toFixed(2)} MB).`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
