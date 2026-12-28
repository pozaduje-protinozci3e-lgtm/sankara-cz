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

export default function seoJsonLdIntegration() {
  return {
    name: 'sankara-seo-jsonld',
    hooks: {
      'astro:build:done': ({ dir }) => {
        const distDir = fileURLToPath(dir);
        const files = walkHtml(distDir);
        let injected = 0;

        for (const file of files) {
          const rel = path.relative(distDir, file).split(path.sep).join('/');
          if (rel === '404.html') continue;

          const html = fs.readFileSync(file, 'utf8');
          if (html.includes('application/ld+json')) continue;

          const titleMatch = /<title>([^<]+)<\/title>/i.exec(html);
          const descMatch = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html);
          const canonMatch = /<link\s+rel="canonical"\s+href="([^"]+)"/i.exec(html);
          if (!titleMatch || !canonMatch) continue;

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
          const updated = html.replace('</head>', `${jsonLd}</head>`);
          if (updated !== html) {
            fs.writeFileSync(file, updated, 'utf8');
            injected++;
          }
        }
        console.log(`[sankara-seo-jsonld] Injected JSON-LD structured data into ${injected} pages.`);
      },
    },
  };
}
