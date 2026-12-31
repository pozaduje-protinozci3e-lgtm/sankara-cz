import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SITE = 'https://sankara.cz';
const OG_IMAGE = `${SITE}/images/og-sankara.png`;

const SECTION_LABELS = {
  bhagavadgita: 'Bhagavadgítá',
  brahmasutra: 'Brahmasútra',
  upanisady: 'Upanišady',
  'prakarana-granthas': 'Prakaraṇa-granthas',
  atmabodha: 'Átmabódha',
  tattvabodha: 'Tattvabódha',
  aparoksanubhuti: 'Aparokṣānubhūti',
  vivekacudamani: 'Vivekačúdámani',
  upadesasahasri: 'Upadéšasáhasrí',
  'drg-drsya-viveka': 'Dṛg-dṛśya-viveka',
  pancadasi: 'Pañcadaśī',
  vedantasara: 'Vedāntasāra',
  naiskarmyasiddhi: 'Naiṣkarmyasiddhi',
  'jivanmukti-viveka': 'Jīvanmuktiviveka',
  pancikaranam: 'Pañcīkaraṇam',
  'sadhana-pancakam': 'Sādhana-pañcakam',
  hastamalakiya: 'Hastāmalakīya',
  vakyavrtti: 'Vākyavṛtti',
  satasloki: 'Śataślokī',
  'prabodha-sudhakara': 'Prabodha-sudhākara',
  sanatsujatiya: 'Sanatsujātīya-bhāṣya',
  'visnu-sahasranama': 'Viṣṇu-sahasranāma-bhāṣya',
  stotry: 'Šankarovy Stotry',
  'bhaja-govindam': 'Bhaja Govindam',
  'nirvana-satkam': 'Nirvāṇa-ṣaṭkam',
  'daksinamurti-stotra': 'Dakṣiṇāmūrti-stotra',
  'manisa-pancakam': 'Manīṣā-pañcakam',
  'guru-astakam': 'Guru-aṣṭakam',
  brahmajnanavalimala: 'Brahma-jñānāvalī-mālā',
  'pratah-smarana': 'Prātaḥ-smaraṇa-stotra',
  'kasi-pancakam': 'Kāśī-pañcakam',
  'kanakadhara-stotra': 'Kanakadhārā-stotra',
  'annapurna-stotra': 'Annapūrṇā-stotra',
  dasasloki: 'Daśaślokī',
  'kalabhairava-astakam': 'Kāla-bhairava-aṣṭakam',
  'siva-pancaksara': 'Śiva-pañcākṣara-stotra',
  'ganga-stotra': 'Gaṅgā-stotra',
  'sivananda-lahari': 'Śivānanda-laharī',
  'saundarya-lahari': 'Saundarya-laharī',
  'pdf-soubory': 'PDF a EPUB soubory',
  'advaita-vedanta': 'Advaita-védánta',
  'adi-sankaracarja': 'Ádi Šankaráčárja',
  'o-projektu': 'O projektu a metodice',
  sdilejte: 'Sdílejte',
  kontakty: 'Kontakty',
  'ochrana-soukromi': 'Ochrana soukromí',
  isavasya: 'Īśāvāsya-upaniṣad',
  kena: 'Kena-upaniṣad',
  katha: 'Kaṭha-upaniṣad',
  prasna: 'Praśna-upaniṣad',
  mundaka: 'Muṇḍaka-upaniṣad',
  mandukya: 'Māṇḍūkya-upaniṣad',
  taittiriya: 'Taittirīya-upaniṣad',
  aitareya: 'Aitareya-upaniṣad',
  chandogya: 'Chāndogya-upaniṣad',
  brihadaranyaka: 'Bṛhadāraṇyaka-upaniṣad',
  svetasvatara: 'Śvetāśvatara-upaniṣad',
  'nrsimha-purva-tapaniya': 'Nṛsiṃha-pūrva-tāpanīya-upaniṣad',
};

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');
}

function humanizeSegment(seg) {
  if (SECTION_LABELS[seg]) return SECTION_LABELS[seg];
  const kap = /^kapitola-(\d+)$/.exec(seg);
  if (kap) return `${Number(kap[1])}. kapitola Bhagavadgíty`;
  const adh = /^adhyaya-(\d+)$/.exec(seg);
  if (adh) return `${Number(adh[1])}. Adhyāya`;
  const prap = /^prapathaka-(\d+)$/.exec(seg);
  if (prap) return `${Number(prap[1])}. Prapāṭhaka`;
  const cast = /^cast-(\d+)$/.exec(seg);
  if (cast) return `${Number(cast[1])}. část`;
  return seg.replace(/-/g, ' ');
}

function walkHtml(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkHtml(full));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const SANSKRIT_CLASSES = new Set([
  'mula-box',
  'mula-devanagari',
  'mula-iast',
  'bhashya-box',
  'mangala-devanagari',
  'mangala-iast',
  'mv-mula',
  'mv-deva',
  'mv-iast',
  'vd-mula',
  'vd-deva',
  'vd-iast',
  'dw-mula',
  'dw-deva',
  'dw-iast',
  'term-deva',
  'term-iast',
  'qc-deva',
  'qc-iast',
  'sample-deva',
  'sample-iast',
  'track-sanskrit',
  'topic-iast',
  'dr-iast',
  'detail-iast',
  'center-iast',
]);

const DEVANAGARI_CLASSES = new Set([
  'mula-devanagari',
  'bhashya-box',
  'mangala-devanagari',
  'mv-deva',
  'vd-deva',
  'dw-deva',
  'term-deva',
  'qc-deva',
  'sample-deva',
]);

function protectSanskritFromTranslate(html) {
  let count = 0;
  const updated = html.replace(/<([a-zA-Z][a-zA-Z0-9-]*)(\s[^>]*?\bclass="([^"]+)"[^>]*)>/g, (full, tag, attrs, classList) => {
    const tokens = classList.split(/\s+/).filter(Boolean);
    const hasSanskrit = tokens.some((c) => SANSKRIT_CLASSES.has(c));
    if (!hasSanskrit) return full;

    let newAttrs = attrs;
    if (!tokens.includes('notranslate')) {
      newAttrs = newAttrs.replace(/\bclass="([^"]+)"/, `class="$1 notranslate"`);
    }
    if (!/\btranslate="/i.test(newAttrs)) {
      newAttrs += ' translate="no"';
    }
    if (tokens.some((c) => DEVANAGARI_CLASSES.has(c)) && !/\blang="/i.test(newAttrs)) {
      newAttrs += ' lang="sa"';
    }
    if (newAttrs !== attrs) count++;
    return `<${tag}${newAttrs}>`;
  });
  return { html: updated, count };
}

const CS_TO_EN_HREFLANG = {
  '/': '/en/',
  '/advaita-vedanta/': '/en/advaita-vedanta/',
  '/adi-sankaracarja/': '/en/adi-sankaracarja/',
  '/klenoty-vedanty/': '/en/jewels-of-vedanta/',
  '/mapa-vedomi/': '/en/map-of-consciousness/',
  '/tattvabodha/': '/en/tattvabodha/',
};

function injectHreflangForPairedCs(html) {
  if (html.includes('hreflang="en"')) return html;
  const canonMatch = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(html);
  if (!canonMatch) return html;
  let pathname = '/';
  try {
    pathname = new URL(canonMatch[1]).pathname;
  } catch {
    return html;
  }
  const enPath = CS_TO_EN_HREFLANG[pathname];
  if (!enPath) return html;
  const tags =
    `<link rel="alternate" hreflang="cs" href="${SITE}${pathname}">` +
    `<link rel="alternate" hreflang="en" href="${SITE}${enPath}">` +
    `<link rel="alternate" hreflang="x-default" href="${SITE}${pathname}">`;
  return html.replace('</head>', `${tags}</head>`);
}

function markOverviewTables(html) {
  let count = 0;
  const updated = html.replace(/<table(\s[^>]*)?>([\s\S]*?)<\/table>/gi, (full, attrs = '', inner) => {
    const theadMatch = /<thead[^>]*>([\s\S]*?)<\/thead>/i.exec(inner);
    if (!theadMatch) return full;
    const ths = [...theadMatch[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) =>
      m[1].replace(/<[^>]+>/g, '').trim()
    );
    let cls = null;
    if (ths.length === 3) {
      const isRangeCol2 = /^(?:Rozsah|Verše|Mantry|Paragrafy|Páda|Sútry|Oddíly)/i.test(ths[1]);
      const isTopicsCol3 = !/^Stav$/i.test(ths[2]);
      if (isRangeCol2 && isTopicsCol3) cls = 'overview-table-3col';
    } else if (ths.length === 4) {
      const isCol2Meta = /^(?:Rozsah|Véda|Verše|Oddíly|Mantry)/i.test(ths[1]) && !/obsah/i.test(ths[1]);
      const isCol3Wide = !/^Velikost$/i.test(ths[2]);
      const isCol4Status = /^(?:Stav|PDF)/i.test(ths[3]);
      if (isCol2Meta && isCol3Wide && isCol4Status) cls = 'overview-table-4col';
    }
    if (!cls) return full;
    if (new RegExp(`\\b${cls}\\b`).test(attrs)) return full;
    count++;
    if (/\bclass="/i.test(attrs)) {
      const nextAttrs = attrs.replace(/\bclass="([^"]*)"/i, `class="$1 ${cls}"`);
      return `<table${nextAttrs}>${inner}</table>`;
    }
    return `<table${attrs} class="${cls}">${inner}</table>`;
  });
  return { html: updated, count };
}

export default function seoJsonLdIntegration() {
  return {
    name: 'sankara-seo-jsonld',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const distDir = fileURLToPath(dir);
        const files = walkHtml(distDir);
        let injected = 0;
        let protectedElements = 0;
        let markedTables = 0;

        for (const file of files) {
          const rel = path.relative(distDir, file).split(path.sep).join('/');
          if (rel === '404.html') continue;

          const originalHtml = fs.readFileSync(file, 'utf8');
          const { html: protectedHtml, count } = protectSanskritFromTranslate(originalHtml);
          protectedElements += count;
          const { html: tableHtml, count: tableCount } = markOverviewTables(protectedHtml);
          markedTables += tableCount;
          let html = injectHreflangForPairedCs(tableHtml);

          if (!html.includes('application/ld+json')) {
            const titleMatch = /<title>([^<]+)<\/title>/i.exec(html);
            const descMatch = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
            const canonMatch = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(html);
            if (titleMatch && canonMatch) {
              const rawTitle = decodeEntities(titleMatch[1]).replace(/\s*\|\s*Ádi Šankaráčárja\s*·\s*sankara\.cz\s*$/, '');
              const description = descMatch ? decodeEntities(descMatch[1]) : rawTitle;
              const url = canonMatch[1];

              const pathname = new URL(url).pathname;
              const segments = pathname.split('/').filter(Boolean);

              const breadcrumbItems = [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Úvod',
                  item: `${SITE}/`,
                },
              ];

              // Pro kapitoly Bhagavadgíty vložíme rodičovskou položku Bhagavadgítá
              let pos = 2;
              if (segments.length >= 1 && /^kapitola-\d{2}$/.test(segments[0])) {
                breadcrumbItems.push({
                  '@type': 'ListItem',
                  position: pos++,
                  name: 'Bhagavadgítá',
                  item: `${SITE}/bhagavadgita/`,
                });
              }

              let acc = '';
              for (let i = 0; i < segments.length; i++) {
                acc += `/${segments[i]}`;
                const isLast = i === segments.length - 1;
                breadcrumbItems.push({
                  '@type': 'ListItem',
                  position: pos++,
                  name: isLast ? rawTitle : humanizeSegment(segments[i]),
                  item: `${SITE}${acc}/`,
                });
              }

              const graph = {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'ScholarlyArticle',
                    headline: rawTitle,
                    description,
                    inLanguage: 'cs',
                    url,
                    image: OG_IMAGE,
                    author: {
                      '@type': 'Person',
                      name: 'Ádi Šankaráčárja',
                      alternateName: ['Adi Shankaracharya', 'Śaṅkara'],
                    },
                    publisher: {
                      '@type': 'Organization',
                      name: 'sankara.cz — Studijní knihovna advaita-védánty',
                      url: `${SITE}/`,
                    },
                    isPartOf: {
                      '@type': 'WebSite',
                      name: 'Ádi Šankaráčárja · sankara.cz',
                      url: `${SITE}/`,
                    },
                  },
                  {
                    '@type': 'BreadcrumbList',
                    itemListElement: breadcrumbItems,
                  },
                ],
              };

              const jsonLd = `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;
              const withLd = html.replace('</head>', `${jsonLd}</head>`);
              if (withLd !== html) {
                html = withLd;
                injected++;
              }
            }
          }

          if (html !== originalHtml) {
            fs.writeFileSync(file, html, 'utf8');
          }
        }
        console.log(`[sankara-seo-jsonld] Injected JSON-LD into ${injected} pages; protected ${protectedElements} Sanskrit blocks (translate="no"); styled ${markedTables} 3-col overview tables (25%/20%/55%).`);
      },
    },
  };
}
