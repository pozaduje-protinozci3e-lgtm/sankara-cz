import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

function stripDiacritics(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

function stripAllTags(html) {
  return decodeHtmlEntities(String(html || '').replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeInlineHtml(html) {
  // Keep only clean <em> and <strong> tags, strip links/spans/attributes injected by plugins
  let s = String(html || '');
  s = s.replace(/<\/?(?!em\b|strong\b)[a-z][a-z0-9-]*\b[^>]*>/gi, '');
  s = s.replace(/<(em|strong)\b[^>]*>/gi, '<$1>');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

function extractRoots(text) {
  const roots = new Set();
  for (const m of String(text || '').matchAll(/√\s*([a-zA-Zāīūṛṝḷḹṅñṭḍṇśṣḥṃṁṅ]+)/gu)) {
    const clean = m[1].replace(/[.,;:!?)'"]+$/, '');
    if (clean) roots.add('√' + clean);
  }
  return Array.from(roots);
}

function walkHtmlFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_astro' || entry.name === 'pdf' || entry.name === 'epub') continue;
      walkHtmlFiles(full, out);
    } else if (entry.name === 'index.html') {
      out.push(full);
    }
  }
  return out;
}

function formatShortBookTitle(h1Text, relUrl) {
  const cleanH1 = stripAllTags(h1Text);
  if (cleanH1) {
    // Keep concise book/chapter title without long parenthetical subtitles
    return cleanH1.split('—')[0].trim().slice(0, 48);
  }
  return relUrl.replace(/^\/|\/$/g, '');
}

function formatShortVerseLabel(h2Text) {
  const clean = stripAllTags(h2Text);
  if (!clean) return '';
  // e.g. "Verš 1 — Kdo je připraven..." -> "Verš 1"
  const m = clean.match(/^((?:Verš|Sútra|Mantra|Šlóka|Oddíl|Kārikā|Brāhmaṇa|Khaṇḍa|Anuvāka|Vallī|Kapitola)\s+[\d.,–-]+)/i);
  if (m) return m[1];
  return clean.split('—')[0].trim().slice(0, 36);
}

function loadGlossaryTerms(rootDir) {
  const dir = path.join(rootDir, 'src', 'data', 'slovnik');
  if (!fs.existsSync(dir)) return [];
  const allFiles = fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort();
  // Core 108 soubory (01–06) načti první, aby měly vždy přednost při deduplikaci
  const coreFiles = allFiles.filter((f) => /^0[1-6]-/.test(f));
  const extFiles = allFiles.filter((f) => !/^0[1-6]-/.test(f));
  const seen = new Set();
  const terms = [];
  for (const [list, isCore] of [[coreFiles, true], [extFiles, false]]) {
    for (const f of list) {
      const arr = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      for (const t of arr) {
        const key = stripDiacritics(t.headword || t.iast).replace(/[^a-z]/g, '');
        if (!isCore && seen.has(key)) continue;
        seen.add(key);
        const roots =
          Array.isArray(t.roots) && t.roots.length
            ? t.roots
            : extractRoots(t.etymology || '');
        const entry = {
          id: t.id,
          h: t.headword,
          i: t.iast,
          d: t.sanskrit,
          a: Array.isArray(t.aliases) ? t.aliases : [],
          t: t.czShort,
          e: t.etymology || '',
          v: t.vyakarana || '',
          m: t.amarakosha || '',
          c: t.advaitaContext || '',
          r: roots,
        };
        if (!isCore) entry.k = false;
        terms.push(entry);
      }
    }
  }
  terms.sort((a, b) => stripDiacritics(a.h).localeCompare(stripDiacritics(b.h), 'en'));
  return terms;
}

export default function etymologyIndexIntegration() {
  let rootDir = process.cwd();

  return {
    name: 'sankara-etymology-index',
    hooks: {
      'astro:config:resolved': ({ config }) => {
        rootDir = fileURLToPath(config.root);
      },
      'astro:build:done': ({ dir }) => {
        const outDir = fileURLToPath(dir);
        const glossary = loadGlossaryTerms(rootDir);
        const htmlFiles = walkHtmlFiles(outDir);

        // Map normalized Sanskrit headword -> best entry + additional verse occurrences
        const wordMap = new Map();
        let totalOccurrences = 0;

        for (const filePath of htmlFiles) {
          const html = fs.readFileSync(filePath, 'utf8');
          if (!html.includes('samasa-box')) continue;

          const relPath = path.relative(outDir, filePath).replace(/\\/g, '/');
          const pageUrl = '/' + relPath.replace(/index\.html$/, '');
          if (pageUrl.startsWith('/en/')) continue;

          const h1Match = html.match(/<h1[^>]*id="_top"[^>]*>([\s\S]*?)<\/h1>/i);
          const bookLabel = formatShortBookTitle(h1Match ? h1Match[1] : '', pageUrl);

          // Collect all h2 headings with their offsets so each samasa-box links to the exact verse!
          const headings = [];
          for (const hm of html.matchAll(/<h2[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/h2>/gi)) {
            if (hm[1] === 'starlight__on-this-page') continue;
            headings.push({
              pos: hm.index,
              id: hm[1],
              label: formatShortVerseLabel(hm[2]),
            });
          }

          for (const bm of html.matchAll(/<div class="samasa-box">([\s\S]*?)<\/div>/gi)) {
            const boxPos = bm.index;
            let currentHeading = null;
            for (let k = headings.length - 1; k >= 0; k--) {
              if (headings[k].pos < boxPos) {
                currentHeading = headings[k];
                break;
              }
            }
            const href = currentHeading ? `${pageUrl}#${currentHeading.id}` : pageUrl;
            const sourceLabel = currentHeading?.label
              ? `${bookLabel} · ${currentHeading.label}`
              : bookLabel;

            const boxHtml = bm[1];
            for (const lm of boxHtml.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)) {
              const li = lm[1];
              const headMatch = li.match(/<span class="samasa-head">([\s\S]*?)<\/span>/i);
              if (!headMatch) continue;

              const word = stripAllTags(headMatch[1]);
              if (!word) continue;

              const devaMatch = li.match(/<span class="samasa-deva">([\s\S]*?)<\/span>/i);
              const deva = devaMatch ? stripAllTags(devaMatch[1]) : '';

              const detailMatches = [...li.matchAll(/<p class="samasa-detail">([\s\S]*?)<\/p>/gi)];
              let translation = '';
              let etymHtml = '';

              for (const dm of detailMatches) {
                const body = dm[1];
                if (/<strong>\s*Překlad:\s*<\/strong>/i.test(body)) {
                  translation = stripAllTags(body.replace(/<strong>\s*Překlad:\s*<\/strong>/i, ''));
                } else if (/<strong>\s*Etymologie:\s*<\/strong>/i.test(body)) {
                  etymHtml = sanitizeInlineHtml(body.replace(/<strong>\s*Etymologie:\s*<\/strong>/i, ''));
                }
              }

              if (!translation && !etymHtml) continue;
              totalOccurrences++;

              const normKey = stripDiacritics(word).replace(/[^a-z0-9]/g, '');
              if (!normKey) continue;

              const roots = extractRoots(stripAllTags(etymHtml));
              const score = (roots.length > 0 ? 1000 : 0) + etymHtml.length + (deva ? 50 : 0);

              const existing = wordMap.get(normKey);
              if (!existing) {
                wordMap.set(normKey, {
                  w: word,
                  d: deva,
                  t: translation,
                  e: etymHtml,
                  r: roots,
                  u: href,
                  s: sourceLabel,
                  n: 1,
                  o: [],
                  _score: score,
                });
              } else {
                existing.n += 1;
                // Keep richer etymology explanation as primary card, moving old primary into additional occurrences
                if (score > existing._score) {
                  if (existing.u !== href && existing.o.length < 5 && !existing.o.some((x) => x[1] === existing.u)) {
                    existing.o.push([existing.s, existing.u]);
                  }
                  existing.w = word;
                  if (deva) existing.d = deva;
                  if (translation) existing.t = translation;
                  if (etymHtml) existing.e = etymHtml;
                  if (roots.length) existing.r = Array.from(new Set([...existing.r, ...roots]));
                  existing.u = href;
                  existing.s = sourceLabel;
                  existing._score = score;
                } else if (existing.u !== href && existing.o.length < 5 && !existing.o.some((x) => x[1] === href)) {
                  existing.o.push([sourceLabel, href]);
                  if (roots.length) existing.r = Array.from(new Set([...existing.r, ...roots]));
                }
              }
            }
          }
        }

        const words = Array.from(wordMap.values())
          .sort((a, b) => stripDiacritics(a.w).localeCompare(stripDiacritics(b.w), 'en'))
          .map(({ _score, o, r, ...rest }) => {
            const out = { ...rest };
            if (r.length) out.r = r;
            if (o.length) out.o = o;
            return out;
          });

        const payload = {
          meta: {
            glossaryCount: glossary.length,
            uniqueWords: words.length,
            totalOccurrences,
          },
          glossary,
          words,
        };

        const outFile = path.join(outDir, 'etymology-index.json');
        fs.writeFileSync(outFile, JSON.stringify(payload), 'utf8');
        const sizeMB = (fs.statSync(outFile).size / (1024 * 1024)).toFixed(2);
        console.log(
          `[sankara-etymology-index] Generated etymology-index.json (${sizeMB} MB): ${glossary.length} glossary terms + ${words.length} unique Sanskrit words (${totalOccurrences} total occurrences).`
        );
      },
    },
  };
}
