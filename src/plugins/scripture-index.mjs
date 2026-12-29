import fs from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';

const DOCS_ROOT = path.resolve(process.cwd(), 'src/content/docs');

/**
 * Odstraní základní inline Markdown formátování z textu nadpisu tak,
 * aby vygenerovaný slug 100% odpovídal Astro/Starlight heading ID.
 */
function stripInlineMarkdown(text) {
  return text
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/<[^>]+>/g, '')
    .trim();
}

/**
 * Rekurzivně najde všechny .mdx / .md soubory v dané složce.
 */
function walkMarkdownFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkMarkdownFiles(full, out);
    } else if (entry.isFile() && /\.(mdx|md)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Převede absolutní cestu k souboru v src/content/docs na veřejnou Starlight URL.
 */
function filePathToUrl(filePath) {
  const rel = path.relative(DOCS_ROOT, filePath).split(path.sep).join('/');
  const withoutExt = rel.replace(/\.(mdx|md)$/i, '');
  if (withoutExt === 'index') return '/';
  if (withoutExt.endsWith('/index')) {
    return '/' + withoutExt.slice(0, -'/index'.length) + '/';
  }
  return '/' + withoutExt + '/';
}

/**
 * Projde všechny nadpisy v souboru ve stejném pořadí jako Astro/Starlight
 * a pro každý H2 zavolá callback(cleanHeading, id, pageUrl).
 */
function scanFileHeadings(filePath, onH2) {
  const content = fs.readFileSync(filePath, 'utf8');
  const pageUrl = filePathToUrl(filePath);
  const slugger = new GithubSlugger();
  const lines = content.split(/\r?\n/);
  let inFrontmatter = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && line.trim() === '---') {
      inFrontmatter = true;
      continue;
    }
    if (inFrontmatter) {
      if (line.trim() === '---') inFrontmatter = false;
      continue;
    }
    const hm = /^(#{1,6})\s+(.+?)\s*$/.exec(line);
    if (!hm) continue;
    const level = hm[1].length;
    const cleanHeading = stripInlineMarkdown(hm[2]);
    const id = slugger.slug(cleanHeading);
    if (level === 2) {
      onH2(cleanHeading, id, pageUrl);
    }
  }
}

/**
 * Pomocná struktura pro jednotlivý index písma:
 *   index: Map<key, entry>
 *   maxByPrefix: Map<prefix, maxLastNum> (pro rozsahy typu 2.11–20 nebo 3.2.11–30)
 */
function createStore(scriptureId, displayName, arity) {
  const index = new Map();
  const maxByPrefix = new Map();

  function add(key, pageUrl, id, heading) {
    const parts = key.split('.').map(Number);
    const lastNum = parts[parts.length - 1];
    const prefix = parts.length > 1 ? parts.slice(0, -1).join('.') : '';
    index.set(key, {
      scripture: scriptureId,
      displayName,
      ref: key,
      parts,
      pageUrl,
      id,
      url: `${pageUrl}#${id}`,
      heading,
    });
    const prev = maxByPrefix.get(prefix) || 0;
    if (lastNum > prev) maxByPrefix.set(prefix, lastNum);
  }

  return { scriptureId, displayName, arity, index, maxByPrefix, add };
}

/**
 * 1. Bhagavadgítá (700 veršů: ch.v)
 */
export function buildGitaIndex() {
  const store = createStore('gita', 'Bhagavadgítá', 2);
  const entries = fs.existsSync(DOCS_ROOT) ? fs.readdirSync(DOCS_ROOT, { withFileTypes: true }) : [];
  const chapterDirs = entries
    .filter((e) => e.isDirectory() && /^kapitola-\d{2}$/.test(e.name))
    .map((e) => path.join(DOCS_ROOT, e.name))
    .sort();

  for (const chDir of chapterDirs) {
    for (const filePath of walkMarkdownFiles(chDir).sort()) {
      scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
        const vm = /^Bhagavadgítá\s+(\d+)\.(\d+)\b/.exec(cleanHeading);
        if (vm) {
          store.add(`${Number(vm[1])}.${Number(vm[2])}`, pageUrl, id, cleanHeading);
        }
      });
    }
  }
  return store;
}

/**
 * 2. Brahmasútra (555 súter: a.p.s)
 */
export function buildBrahmasutraIndex() {
  const store = createStore('brahmasutra', 'Brahmasútra', 3);
  const bsRoot = path.join(DOCS_ROOT, 'brahmasutra');
  if (!fs.existsSync(bsRoot)) return store;

  for (const filePath of walkMarkdownFiles(bsRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const sm = /^Brahmasútra\s+(\d+)\.(\d+)\.(\d+)\b/.exec(cleanHeading);
      if (sm) {
        store.add(`${Number(sm[1])}.${Number(sm[2])}.${Number(sm[3])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3. Átmabódha (68 veršů: v)
 */
export function buildAtmabodhaIndex() {
  const store = createStore('atmabodha', 'Átmabódha', 1);
  const abRoot = path.join(DOCS_ROOT, 'atmabodha');
  if (!fs.existsSync(abRoot)) return store;

  for (const filePath of walkMarkdownFiles(abRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:Verš|Átmabódha)\s+(\d+)\b/.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3b. Tattvabódha (40 oddílů: n)
 */
export function buildTattvabodhaIndex() {
  const store = createStore('tattvabodha', 'Tattvabódha', 1);
  const tbRoot = path.join(DOCS_ROOT, 'tattvabodha');
  if (!fs.existsSync(tbRoot)) return store;

  for (const filePath of walkMarkdownFiles(tbRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:Tattvabódha|Tattvabodha|Oddíl)\s+(\d+)\b/.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3c. Vivekačúdámani (580 veršů: n)
 */
export function buildVivekacudamaniIndex() {
  const store = createStore('vivekacudamani', 'Vivekačúdámani', 1);
  const vcRoot = path.join(DOCS_ROOT, 'vivekacudamani');
  if (!fs.existsSync(vcRoot)) return store;

  for (const filePath of walkMarkdownFiles(vcRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:Vivekačúdámani|Vivekacūḍāmaṇi|Verš)\s+(\d+)\b/.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3d. Aparokṣānubhūti (144 veršů: n)
 */
export function buildAparoksanubhutiIndex() {
  const store = createStore('aparoksanubhuti', 'Aparokṣānubhūti', 1);
  const apRoot = path.join(DOCS_ROOT, 'aparoksanubhuti');
  if (!fs.existsSync(apRoot)) return store;

  for (const filePath of walkMarkdownFiles(apRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:Aparokṣānubhūti|Aparoksanubhuti|Verš)\s+(\d+)\b/.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3e. Upadeśasāhasrī — Padyabandha (674 veršů: ch.v)
 */
export function buildUpadesasahasriIndex() {
  const store = createStore('upadesasahasri', 'Upadeśasāhasrī', 2);
  const usRoot = path.join(DOCS_ROOT, 'upadesasahasri');
  if (!fs.existsSync(usRoot)) return store;

  for (const filePath of walkMarkdownFiles(usRoot).sort()) {
    if (filePath.includes(`${path.sep}gadya${path.sep}`)) continue;
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:Upadeśasāhasrī|Upadéšasáhasrí|Upadesasahasri)\s+(\d+)\.(\d+)\b/.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}.${Number(vm[2])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3f. Upadeśasāhasrī — Gadyabandha (116 odstavců: ch.par)
 */
export function buildUpadesasahasriGadyaIndex() {
  const store = createStore('upadesasahasriGadya', 'Upadeśasāhasrī Gadya', 2);
  const gadyaRoot = path.join(DOCS_ROOT, 'upadesasahasri', 'gadya');
  if (!fs.existsSync(gadyaRoot)) return store;

  for (const filePath of walkMarkdownFiles(gadyaRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const gm = /^(?:Upadeśasāhasrī|Upadéšasáhasrí|Upadesasahasri)\s+Gadya\s+(\d+)\.(\d+)\b/.exec(cleanHeading);
      if (gm) {
        store.add(`${Number(gm[1])}.${Number(gm[2])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3g. Dṛg-dṛśya-viveka (46 veršů: n)
 */
export function buildDrgDrsyaVivekaIndex() {
  const store = createStore('drgdrsyaviveka', 'Dṛg-dṛśya-viveka', 1);
  const ddvRoot = path.join(DOCS_ROOT, 'drg-drsya-viveka');
  if (!fs.existsSync(ddvRoot)) return store;

  for (const filePath of walkMarkdownFiles(ddvRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:D[ṛr]g[-\s]*d[ṛr][śšs]ya[-\s]*viveka|Verš)\s+(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3h. Pañcadaśī (ch.v)
 */
export function buildPancadasiIndex() {
  const store = createStore('pancadasi', 'Pañcadaśī', 2);
  const pdRoot = path.join(DOCS_ROOT, 'pancadasi');
  if (!fs.existsSync(pdRoot)) return store;

  for (const filePath of walkMarkdownFiles(pdRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^(?:Pa[ñn][cč]ada[śšs][īíi]|Pančadaší)\s+(\d+)\.(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}.${Number(vm[2])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3i. Vedāntasāra (227 oddílů: n)
 */
export function buildVedantasaraIndex() {
  const store = createStore('vedantasara', 'Vedāntasāra', 1);
  const vsRoot = path.join(DOCS_ROOT, 'vedantasara');
  if (!fs.existsSync(vsRoot)) return store;

  for (const filePath of walkMarkdownFiles(vsRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^Ved[āáa]ntas[āáa]ra\s+(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3j. Naiṣkarmyasiddhi (4 kapitoly · 423 veršů: ch.v)
 */
export function buildNaiskarmyasiddhiIndex() {
  const store = createStore('naiskarmyasiddhi', 'Naiṣkarmyasiddhi', 2);
  const nsRoot = path.join(DOCS_ROOT, 'naiskarmyasiddhi');
  if (!fs.existsSync(nsRoot)) return store;

  for (const filePath of walkMarkdownFiles(nsRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^Nai[ṣšs]karmya[-\s]*siddhi\s+(\d+)\.(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}.${Number(vm[2])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3k. Jīvanmuktiviveka (5 prakaraṇ: ch.sec)
 */
export function buildJivanmuktivivekaIndex() {
  const store = createStore('jivanmuktiviveka', 'Jīvanmuktiviveka', 2);
  const jmvRoot = path.join(DOCS_ROOT, 'jivanmukti-viveka');
  if (!fs.existsSync(jmvRoot)) return store;

  for (const filePath of walkMarkdownFiles(jmvRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^J[īíi]vanmukti[-\s]*viveka\s+(\d+)\.(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}.${Number(vm[2])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3l. Sanatsujātīya-bhāṣya (4 Adhyāye · 131 veršů: ch.v)
 */
export function buildSanatsujatiyaIndex() {
  const store = createStore('sanatsujatiya', 'Sanatsujātīya', 2);
  const sjRoot = path.join(DOCS_ROOT, 'sanatsujatiya');
  if (!fs.existsSync(sjRoot)) return store;

  for (const filePath of walkMarkdownFiles(sjRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^Sanatsuj[āáa]t[īíi]ya\s+(\d+)\.(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}.${Number(vm[2])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3m. Viṣṇu-sahasranāma-bhāṣya (107 veršů · 1 000 jmen: n)
 */
export function buildVisnuSahasranamaIndex() {
  const store = createStore('visnusahasranama', 'Viṣṇu-sahasranāma', 1);
  const vsnRoot = path.join(DOCS_ROOT, 'visnu-sahasranama');
  if (!fs.existsSync(vsnRoot)) return store;

  for (const filePath of walkMarkdownFiles(vsnRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^Vi[ṣšs][ṇn]u[-\s]*sahasran[āáa]ma\s+(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3n. Bhaja Govindam (Moha-mudgara · 31 veršů: n)
 */
export function buildBhajaGovindamIndex() {
  const store = createStore('bhajagovindam', 'Bhaja Govindam', 1);
  const bgRoot = path.join(DOCS_ROOT, 'stotry', 'bhaja-govindam');
  if (!fs.existsSync(bgRoot)) return store;

  for (const filePath of walkMarkdownFiles(bgRoot).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = /^Bhaja\s+Govindam\s+(\d+)\b/i.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

/**
 * 3o. Další Šankarovy stotry (Nirvāṇa-ṣaṭkam, Dakṣiṇāmūrti-stotra, Manīṣā-pañcakam, Guru-aṣṭakam, Brahma-jñānāvalī-mālā)
 */
const STOTRA_SPECS = [
  {
    id: 'nirvanasatkam',
    dir: 'nirvana-satkam',
    displayName: 'Nirvāṇa-ṣaṭkam',
    h2Re: /^Nirv[āáa][ṇn]a[-\s]*[ṣšs]a[ṭt]kam\s+(\d+)\b/i,
  },
  {
    id: 'daksinamurti',
    dir: 'daksinamurti-stotra',
    displayName: 'Dakṣiṇāmūrti-stotra',
    h2Re: /^Dak[ṣšs]i[ṇn][āáa]m[ūúu]rti[-\s]*stotra(?:m)?\s+(\d+)\b/i,
  },
  {
    id: 'manisapancakam',
    dir: 'manisa-pancakam',
    displayName: 'Manīṣā-pañcakam',
    h2Re: /^Man[īíi][ṣšs][āáa][-\s]*pa[ñn][cč]akam\s+(\d+)\b/i,
  },
  {
    id: 'guruastakam',
    dir: 'guru-astakam',
    displayName: 'Guru-aṣṭakam',
    h2Re: /^(?:Guru[-\s]*a[ṣšs][ṭt]akam|Gurva[ṣšs][ṭt]akam)\s+(\d+)\b/i,
  },
  {
    id: 'brahmajnanavalimala',
    dir: 'brahmajnanavalimala',
    displayName: 'Brahma-jñānāvalī-mālā',
    h2Re: /^Brahma[-\s]*j[ñn][āáa]n[āáa]val[īíi][-\s]*m[āáa]l[āáa]\s+(\d+)\b/i,
  },
  {
    id: 'pratahsmarana',
    dir: 'pratah-smarana',
    displayName: 'Prātaḥ-smaraṇa-stotra',
    h2Re: /^Pr[āáa]ta[ḥh][-\s]*smara[ṇn]a[-\s]*stotra(?:m)?\s+(\d+)\b/i,
  },
  {
    id: 'kasipancakam',
    dir: 'kasi-pancakam',
    displayName: 'Kāśī-pañcakam',
    h2Re: /^K[āáa][śšs][īíi][-\s]*pa[ñn][cč]akam\s+(\d+)\b/i,
  },
  {
    id: 'kanakadhara',
    dir: 'kanakadhara-stotra',
    displayName: 'Kanakadhārā-stotra',
    h2Re: /^Kanakadh[āáa]r[āáa][-\s]*stotra(?:m)?\s+(\d+)\b/i,
  },
  {
    id: 'annapurna',
    dir: 'annapurna-stotra',
    displayName: 'Annapūrṇā-stotra',
    h2Re: /^Annap[ūúu]r[ṇn][āáa][-\s]*stotra(?:m)?\s+(\d+)\b/i,
  },
  {
    id: 'dasasloki',
    dir: 'dasasloki',
    displayName: 'Daśaślokī',
    h2Re: /^Da[śšs]a[śšs]lok[īíi]\s+(\d+)\b/i,
  },
  {
    id: 'kalabhairava',
    dir: 'kalabhairava-astakam',
    displayName: 'Kāla-bhairava-aṣṭakam',
    h2Re: /^K[āáa]la[-\s]*bhairava[-\s]*a[ṣšs][ṭt]akam\s+(\d+)\b/i,
  },
  {
    id: 'sivapancaksara',
    dir: 'siva-pancaksara',
    displayName: 'Śiva-pañcākṣara-stotra',
    h2Re: /^[ŚŠS]iva[-\s]*pa[ñn][cč][āáa]k[ṣšs]ara[-\s]*stotra(?:m)?\s+(\d+)\b/i,
  },
  {
    id: 'gangastotra',
    dir: 'ganga-stotra',
    displayName: 'Gaṅgā-stotra',
    h2Re: /^Ga[ṅn]g[āáa][-\s]*stotra(?:m)?\s+(\d+)\b/i,
  },
  {
    id: 'sivanandalahari',
    dir: 'sivananda-lahari',
    displayName: 'Śivānanda-laharī',
    h2Re: /^[ŚŠS]iv[āáa]nanda[-\s]*lahar[īíi]\s+(\d+)\b/i,
  },
  {
    id: 'saundaryalahari',
    dir: 'saundarya-lahari',
    displayName: 'Saundarya-laharī',
    h2Re: /^Saundarya[-\s]*lahar[īíi]\s+(\d+)\b/i,
  },
];

export function buildStotraIndices() {
  const map = {};
  const stRoot = path.join(DOCS_ROOT, 'stotry');
  for (const spec of STOTRA_SPECS) {
    const store = createStore(spec.id, spec.displayName, 1);
    const dirPath = path.join(stRoot, spec.dir);
    if (fs.existsSync(dirPath)) {
      for (const filePath of walkMarkdownFiles(dirPath).sort()) {
        scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
          const m = spec.h2Re.exec(cleanHeading);
          if (m) {
            store.add(`${Number(m[1])}`, pageUrl, id, cleanHeading);
          }
        });
      }
    }
    map[spec.id] = store;
  }
  return map;
}

/**
 * 4. Deset hlavních Upanišad (Daśopaniṣad) — automaticky indexuje každou
 *    dokončenou Upanišadu pod src/content/docs/upanisady/<slug>/
 */
const UPANISHAD_SPECS = [
  {
    id: 'isavasya',
    dir: 'isavasya',
    displayName: 'Īśāvāsya-upaniṣad',
    arity: 1,
    h2Re: /^Īśāvāsya-upaniṣad,\s*mantra\s+(\d+)\b/,
  },
  {
    id: 'kena',
    dir: 'kena',
    displayName: 'Kena-upaniṣad',
    arity: 2,
    h2Re: /^Kena-upaniṣad\s+(\d+\.\d+)\b/,
  },
  {
    id: 'katha',
    dir: 'katha',
    displayName: 'Kaṭha-upaniṣad',
    arity: 3,
    h2Re: /^Kaṭha-upaniṣad\s+(\d+\.\d+\.\d+)\b/,
  },
  {
    id: 'prasna',
    dir: 'prasna',
    displayName: 'Praśna-upaniṣad',
    arity: 2,
    h2Re: /^Praśna-upaniṣad\s+(\d+\.\d+)\b/,
  },
  {
    id: 'mundaka',
    dir: 'mundaka',
    displayName: 'Muṇḍaka-upaniṣad',
    arity: 3,
    h2Re: /^Muṇḍaka-upaniṣad\s+(\d+\.\d+\.\d+)\b/,
  },
  {
    id: 'mandukya',
    dir: 'mandukya',
    displayName: 'Māṇḍūkya-upaniṣad',
    arity: 1,
    h2Re: /^Māṇḍūkya-upaniṣad(?:,\s*mantra\s+|\s+)(\d+)\b/,
  },
  {
    id: 'gaudapada',
    dir: 'mandukya',
    displayName: 'Gauḍapāda-kārikā',
    arity: 2,
    h2Re: /^Gauḍapāda-kārikā\s+(\d+\.\d+)\b/,
  },
  {
    id: 'taittiriya',
    dir: 'taittiriya',
    displayName: 'Taittirīya-upaniṣad',
    arity: 3,
    h2Re: /^Taittirīya-upaniṣad\s+(\d+\.\d+\.\d+)\b/,
  },
  {
    id: 'aitareya',
    dir: 'aitareya',
    displayName: 'Aitareya-upaniṣad',
    arity: 3,
    h2Re: /^Aitareya-upaniṣad\s+(\d+\.\d+\.\d+)\b/,
  },
  {
    id: 'chandogya',
    dir: 'chandogya',
    displayName: 'Chāndogya-upaniṣad',
    arity: 3,
    h2Re: /^Chāndogya-upaniṣad\s+(\d+\.\d+\.\d+)\b/,
  },
  {
    id: 'brihadaranyaka',
    dir: 'brihadaranyaka',
    displayName: 'Bṛhadāraṇyaka-upaniṣad',
    arity: 3,
    h2Re: /^Bṛhadāraṇyaka-upaniṣad\s+(\d+\.\d+\.\d+)\b/,
  },
  {
    id: 'svetasvatara',
    dir: 'svetasvatara',
    displayName: 'Śvetāśvatara-upaniṣad',
    arity: 2,
    h2Re: /^Śvetāśvatara-upaniṣad\s+(\d+\.\d+)\b/,
  },
  {
    id: 'nrsimhaputap',
    dir: 'nrsimha-purva-tapaniya',
    displayName: 'Nṛsiṃha-pūrva-tāpanīya-upaniṣad',
    arity: 2,
    h2Re: /^Nṛsiṃha-pūrva-tāpanīya-upaniṣad\s+(\d+\.\d+)\b/,
  },
];

export function buildUpanishadIndices() {
  const map = {};
  const upRoot = path.join(DOCS_ROOT, 'upanisady');
  for (const spec of UPANISHAD_SPECS) {
    const store = createStore(spec.id, spec.displayName, spec.arity);
    const dirPath = path.join(upRoot, spec.dir);
    if (fs.existsSync(dirPath)) {
      for (const filePath of walkMarkdownFiles(dirPath).sort()) {
        scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
          const m = spec.h2Re.exec(cleanHeading);
          if (m) {
            const normKey = m[1]
              .split('.')
              .map((n) => String(Number(n)))
              .join('.');
            store.add(normKey, pageUrl, id, cleanHeading);
          }
        });
      }
    }
    map[spec.id] = store;
  }
  return map;
}

/**
 * Centrální registr všech indexů písem na sankara.cz.
 * Automaticky zahrnuje Bhagavadgítu, Brahmasútry, Átmabódhu a všechny
 * dokončené Upanišady pod src/content/docs/upanisady/.
 */
let cachedRegistry = null;

/**
 * Obecný builder pro jednoúrovňové Prakaraṇa-grantha (Pañcīkaraṇam, Sādhana-pañcakam, Hastāmalakīya, Vākyavṛtti, Śataślokī, Prabodha-sudhākara).
 */
export function buildSimplePrakaranaIndex(scriptureId, dirName, displayName, h2Re) {
  const store = createStore(scriptureId, displayName, 1);
  const root = path.join(DOCS_ROOT, dirName);
  if (!fs.existsSync(root)) return store;

  for (const filePath of walkMarkdownFiles(root).sort()) {
    scanFileHeadings(filePath, (cleanHeading, id, pageUrl) => {
      const vm = h2Re.exec(cleanHeading);
      if (vm) {
        store.add(`${Number(vm[1])}`, pageUrl, id, cleanHeading);
      }
    });
  }
  return store;
}

export function getScriptureRegistry() {
  if (!cachedRegistry) {
    const upanishads = buildUpanishadIndices();
    const stotras = buildStotraIndices();
    cachedRegistry = {
      gita: buildGitaIndex(),
      brahmasutra: buildBrahmasutraIndex(),
      atmabodha: buildAtmabodhaIndex(),
      tattvabodha: buildTattvabodhaIndex(),
      vivekacudamani: buildVivekacudamaniIndex(),
      aparoksanubhuti: buildAparoksanubhutiIndex(),
      upadesasahasri: buildUpadesasahasriIndex(),
      upadesasahasriGadya: buildUpadesasahasriGadyaIndex(),
      drgdrsyaviveka: buildDrgDrsyaVivekaIndex(),
      pancadasi: buildPancadasiIndex(),
      vedantasara: buildVedantasaraIndex(),
      naiskarmyasiddhi: buildNaiskarmyasiddhiIndex(),
      jivanmuktiviveka: buildJivanmuktivivekaIndex(),
      pancikaranam: buildSimplePrakaranaIndex('pancikaranam', 'pancikaranam', 'Pañcīkaraṇam', /^(?:Pañcīkaraṇam|Oddíl)\s+(\d+)\b/),
      sadhanapancakam: buildSimplePrakaranaIndex('sadhanapancakam', 'sadhana-pancakam', 'Sādhana-pañcakam', /^(?:Sādhana-pañcakam|Verš)\s+(\d+)\b/),
      hastamalakiya: buildSimplePrakaranaIndex('hastamalakiya', 'hastamalakiya', 'Hastāmalakīya', /^(?:Hastāmalakīya|Verš)\s+(\d+)\b/),
      vakyavrtti: buildSimplePrakaranaIndex('vakyavrtti', 'vakyavrtti', 'Vākyavṛtti', /^(?:Vākyavṛtti|Verš)\s+(\d+)\b/),
      satasloki: buildSimplePrakaranaIndex('satasloki', 'satasloki', 'Śataślokī', /^(?:Śataślokī|Verš)\s+(\d+)\b/),
      prabodhasudhakara: buildSimplePrakaranaIndex('prabodhasudhakara', 'prabodha-sudhakara', 'Prabodha-sudhākara', /^(?:Prabodha-sudhākara|Verš)\s+(\d+)\b/),
      sanatsujatiya: buildSanatsujatiyaIndex(),
      visnusahasranama: buildVisnuSahasranamaIndex(),
      bhajagovindam: buildBhajaGovindamIndex(),
      ...stotras,
      ...upanishads,
    };
  }
  return cachedRegistry;
}
