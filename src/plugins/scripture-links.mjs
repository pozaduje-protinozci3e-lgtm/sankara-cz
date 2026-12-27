import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getScriptureRegistry } from './scripture-index.mjs';

const DEVA_DIGITS = {
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',
};

function devaToInt(str) {
  return Number(str.replace(/[०-९]/g, (d) => DEVA_DIGITS[d]));
}

const SKIP_TAGS = new Set(['a', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'code', 'pre', 'script', 'style']);
const SKIP_CLASSES = new Set(['pdf-edition-banner', 'mula-box', 'colophon-box', 'sl-heading-wrapper']);
const BLOCK_TAGS = new Set([
  'p',
  'div',
  'li',
  'td',
  'th',
  'blockquote',
  'section',
  'article',
  'aside',
  'dd',
  'dt',
  'figcaption',
]);

// Ne-gítovská písma (Upanišady, Purány, Smṛti, Védy, Brahmasútry, Mahábhárata, Átmabódha aj.)
// Pozn.: Jakmile budou zpracovány bhāṣyi Brahmasúter a hlavních Upanišad,
// místo vyloučení se tato písma napojí na vlastní indexery v scripture-index.mjs.
const NON_GITA_SCRIPTURE_RE =
  /(?:upani[ṣšs]ad|opani[ṣšs]ad|pur[āáa][ṇn]|sa[ṃṁm]hit[āáa]|sm[ṛr]ti|[āáa]ra[ṇn]yak|br[āáa]hma[ṇn]a|yogas[ūúu]tr|brahmas[ūúu]tr|ved[āáa]ntas[ūúu]tr|mah[āáa]bh[āáa]rat|str[íiī]parva|[ṛr]gv[ée]d|s[āáa]mav[ée]d|yajurv[ée]d|atharvav[ée]d|kena|ka[ṭt]ha|mu[ṇn][ḍd]aka|ch[āáa]ndogya|b[ṛr]had[āáa]ra[ṇn]yaka|[śšs]vet[āáa][śšs]vatara|taittir[íiī]ya|[īíi][śšs]a|pra[śšs]na|m[āáa][ṇn][ḍd][ūúu]kya|aitareya|kau[ṣšs][íiī]taki|manusm[ṛr]ti|[áa]tmab[óo]dh)/i;

// Explicitní prefix Bhagavadgíty těsně před číslem verše (včetně situací přes <em>Bhagavadgītā</em> 4.37)
const EXPLICIT_GITA_BEFORE_RE =
  /(?:^|[^\p{L}])(?:BG|Bh\.?\s*G\.?|Bhagavadg[íiī]t[áaāěyu]|G[íiī]t[áaāěyu])[\s,:(]*$/iu;

function getTagName(node) {
  if (!node) return null;
  if (node.type === 'element') return node.tagName;
  if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') return node.name;
  return null;
}

function getClassList(node) {
  if (!node) return [];
  if (node.type === 'element') {
    const raw = node.properties?.class ?? node.properties?.className;
    if (Array.isArray(raw)) return raw.map(String);
    if (typeof raw === 'string') return raw.split(/\s+/).filter(Boolean);
    return [];
  }
  if (node.type === 'mdxJsxFlowElement' || node.type === 'mdxJsxTextElement') {
    const attrs = node.attributes || [];
    const clsAttr = attrs.find(
      (a) => a.type === 'mdxJsxAttribute' && (a.name === 'class' || a.name === 'className'),
    );
    if (clsAttr && typeof clsAttr.value === 'string') {
      return clsAttr.value.split(/\s+/).filter(Boolean);
    }
  }
  return [];
}

function shouldSkipNode(node) {
  const tag = getTagName(node);
  if (tag && SKIP_TAGS.has(tag)) return true;
  for (const cls of getClassList(node)) {
    if (SKIP_CLASSES.has(cls)) return true;
  }
  return false;
}

function isGitaContextFile(fileURL) {
  if (!fileURL) return false;
  let fsPath = '';
  try {
    fsPath = fileURLToPath(fileURL);
  } catch {
    fsPath = String(fileURL);
  }
  const norm = fsPath.split(path.sep).join('/');
  return /\/(?:kapitola-\d{2}|bhagavadgita|o-projektu)(?:\/|\.)/.test(norm);
}

/**
 * Zjistí, zda uzel leží uvnitř vynechaného kontejneru (odkaz, nadpis, banner, mūla),
 * a zároveň posbírá text předcházejících sourozenců v rámci téhož blokového prvku
 * (aby např. „<em>Bhagavadgītā</em> 4.37“ i „<em>Kena-upaniṣad</em> 1.6“ správně
 * rozlišilo předchozí název písma).
 */
function inspectAncestorsAndPrecedingText(textNode, ctx) {
  const chain = [];
  let cur = textNode;
  let blockFound = false;

  while (cur) {
    const parent = ctx.parent(cur);
    if (!parent) break;
    if (shouldSkipNode(parent)) {
      return { skip: true, precedingText: '' };
    }
    if (!blockFound) {
      chain.push({ child: cur, parent });
      const pTag = getTagName(parent);
      if (!pTag || parent.type === 'root' || BLOCK_TAGS.has(pTag)) {
        blockFound = true;
      }
    }
    cur = parent;
  }

  // Posbíráme text předcházejících sourozenců od vnějšího bloku směrem k textNode
  let preceding = '';
  for (let i = chain.length - 1; i >= 0; i--) {
    const { child, parent } = chain[i];
    const idx = ctx.indexOf(child);
    if (typeof idx === 'number' && idx > 0 && Array.isArray(parent.children)) {
      for (let j = 0; j < idx; j++) {
        preceding += ctx.textContent(parent.children[j]);
      }
    }
  }

  return { skip: false, precedingText: preceding };
}

function makeRefAnchor(label, entry, rangeEndVerse = null) {
  const tooltip = rangeEndVerse
    ? `Přejít na Bhagavadgítá ${entry.chapter}.${entry.verse}–${entry.chapter}.${rangeEndVerse} (${entry.heading})`
    : `Přejít na ${entry.heading}`;
  return {
    type: 'element',
    tagName: 'a',
    properties: {
      href: entry.url,
      class: 'scripture-ref gita-ref',
      title: tooltip,
      'data-scripture': 'gita',
      'data-ref': `${entry.chapter}.${entry.verse}`,
    },
    children: [{ type: 'text', value: label }],
  };
}

function hasNonGitaPrefix(precedingText) {
  const tail = precedingText.slice(-90);
  const lastClose = Math.max(tail.lastIndexOf(')'), tail.lastIndexOf(';'), tail.lastIndexOf('. '));
  const localClause = lastClose >= 0 ? tail.slice(lastClose + 1) : tail;
  if (NON_GITA_SCRIPTURE_RE.test(localClause)) return true;

  if (/\(\s*$/.test(tail)) {
    const beforeParen = tail.replace(/\(\s*$/, '');
    const prevBreak = Math.max(
      beforeParen.lastIndexOf(')'),
      beforeParen.lastIndexOf(';'),
      beforeParen.lastIndexOf('. '),
    );
    const clauseBeforeParen = prevBreak >= 0 ? beforeParen.slice(prevBreak + 1) : beforeParen;
    if (NON_GITA_SCRIPTURE_RE.test(clauseBeforeParen)) return true;
  }

  return false;
}

// 1) Dévanágarí citace Bhagavadgíty:
//    भ. गी. १८ । ६६ | गी. ४ । १८ | गीता ६.२५ | भ. गी. ७.२९–३० | गी. ४.३३
const DEVA_GITA_RE =
  /(?:भ\.\s*गी\.|गीता|गी\.)\s*([०-९]{1,2})\s*[।.]\s*([०-९]{1,2})(?:([–-])(?:([०-९]{1,2})\s*[।.]\s*)?([०-९]{1,2}))?/g;

// 2) Latinkové/české citace Bhagavadgíty:
//    BG 6.47 | Bh. G. 2.33 | Bhagavadgítá 2.45 | BG 5.27–28 | 1.1–2.10 | 12.13–20 | (7.17)
const LATIN_GITA_RE =
  /(?:(?<![\p{L}\d])(?<prefix>(?:BG|Bh\.?\s*G\.?|Bhagavadg[íiī]t[áaāěyu]|G[íiī]t[áaāěyu])\s+))?(?<![\d.])(?<ch>\d{1,2})\.(?<v>\d{1,2})(?![\d.])(?:(?<dash>[–-])(?:(?<ch2>\d{1,2})\.(?<v2>\d{1,2})(?![\d.])|(?<v2short>\d{1,2})(?![\d.])))?/gu;

function transformTextValue(text, blockPrefixText, gitaContext, gita) {
  const { index: gitaIndex, maxVerseByChapter } = gita;
  const matches = [];

  // A) Dévanágarí citace (vždy explicitní)
  DEVA_GITA_RE.lastIndex = 0;
  let dm;
  while ((dm = DEVA_GITA_RE.exec(text)) !== null) {
    const ch = devaToInt(dm[1]);
    const v = devaToInt(dm[2]);
    const entry = gitaIndex.get(`${ch}.${v}`);
    if (!entry) continue;

    let rangeEndVerse = null;
    if (dm[5] && !dm[4]) {
      const vEnd = devaToInt(dm[5]);
      const maxV = maxVerseByChapter.get(ch) || 0;
      if (vEnd > v && vEnd <= maxV) {
        rangeEndVerse = vEnd;
      }
    }

    matches.push({
      start: dm.index,
      end: dm.index + dm[0].length,
      nodes: [makeRefAnchor(dm[0], entry, rangeEndVerse)],
    });
  }

  // B) Latinkové/české citace
  LATIN_GITA_RE.lastIndex = 0;
  let lm;
  while ((lm = LATIN_GITA_RE.exec(text)) !== null) {
    const matchStart = lm.index;
    const matchEnd = lm.index + lm[0].length;
    if (matches.some((m) => matchStart < m.end && matchEnd > m.start)) continue;

    const g = lm.groups;
    const ch = Number(g.ch);
    const v = Number(g.v);
    const entry1 = gitaIndex.get(`${ch}.${v}`);
    if (!entry1) continue;

    const precedingAll = blockPrefixText + text.slice(0, matchStart);
    const hasInlinePrefix = Boolean(g.prefix);
    const hasSiblingExplicitPrefix = !hasInlinePrefix && EXPLICIT_GITA_BEFORE_RE.test(precedingAll);
    const isExplicit = hasInlinePrefix || hasSiblingExplicitPrefix;

    if (!isExplicit && !gitaContext) continue;
    if (!isExplicit && hasNonGitaPrefix(precedingAll)) continue;

    const nodes = [];
    const prefixStr = g.prefix || '';

    if (g.dash && g.ch2 && g.v2) {
      const ch2 = Number(g.ch2);
      const v2 = Number(g.v2);
      const entry2 = gitaIndex.get(`${ch2}.${v2}`);
      nodes.push(makeRefAnchor(`${prefixStr}${g.ch}.${g.v}`, entry1));
      nodes.push({ type: 'text', value: g.dash });
      if (entry2) {
        nodes.push(makeRefAnchor(`${g.ch2}.${g.v2}`, entry2));
      } else {
        nodes.push({ type: 'text', value: `${g.ch2}.${g.v2}` });
      }
    } else if (g.dash && g.v2short) {
      const v2s = Number(g.v2short);
      const maxV = maxVerseByChapter.get(ch) || 0;
      if (v2s > v && v2s <= maxV) {
        nodes.push(makeRefAnchor(lm[0], entry1, v2s));
      } else {
        nodes.push(makeRefAnchor(`${prefixStr}${g.ch}.${g.v}`, entry1));
        nodes.push({ type: 'text', value: `${g.dash}${g.v2short}` });
      }
    } else {
      nodes.push(makeRefAnchor(lm[0], entry1));
    }

    matches.push({ start: matchStart, end: matchEnd, nodes });
  }

  if (matches.length === 0) return null;
  matches.sort((a, b) => a.start - b.start);

  const out = [];
  let cursor = 0;
  for (const m of matches) {
    if (m.start > cursor) {
      out.push({ type: 'text', value: text.slice(cursor, m.start) });
    }
    out.push(...m.nodes);
    cursor = m.end;
  }
  if (cursor < text.length) {
    out.push({ type: 'text', value: text.slice(cursor) });
  }
  return out;
}

/**
 * Sätteri HAST plugin pro automatické prolinkování citací šlok.
 */
export function satteriScriptureLinksPlugin() {
  const registry = getScriptureRegistry();

  return ({ fileURL }) => {
    const gitaContext = isGitaContextFile(fileURL);

    return {
      name: 'sankara-scripture-links',
      text(node, ctx) {
        const value = node.value;
        if (!value || (!/\d\.\d/.test(value) && !/[०-९]/.test(value))) return;

        const { skip, precedingText } = inspectAncestorsAndPrecedingText(node, ctx);
        if (skip) return;

        const replacement = transformTextValue(value, precedingText, gitaContext, registry.gita);
        if (replacement) {
          ctx.replaceNode(node, replacement);
        }
      },
    };
  };
}

/**
 * Astro integrace: zaregistruje plugin do výchozího Sätteri procesoru Astro 7
 * (připraveno pro snadné přidání Brahmasúter a Upanišad v scripture-index.mjs).
 */
export default function scriptureLinksIntegration() {
  return {
    name: 'sankara-scripture-links',
    hooks: {
      'astro:config:setup': ({ config }) => {
        const proc = config.markdown?.processor;
        if (proc?.name === 'satteri' && Array.isArray(proc.options?.hastPlugins)) {
          proc.options.hastPlugins.push(satteriScriptureLinksPlugin());
        }
      },
    },
  };
}
