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
 * Vybuduje mapu všech 700 šlok Bhagavadgíty:
 *   key: "ch.v" (např. "4.18")
 *   value: { chapter, verse, pageUrl, id, url, heading }
 */
export function buildGitaIndex() {
  const index = new Map();
  const maxVerseByChapter = new Map();

  const entries = fs.existsSync(DOCS_ROOT) ? fs.readdirSync(DOCS_ROOT, { withFileTypes: true }) : [];
  const chapterDirs = entries
    .filter((e) => e.isDirectory() && /^kapitola-\d{2}$/.test(e.name))
    .map((e) => path.join(DOCS_ROOT, e.name))
    .sort();

  for (const chDir of chapterDirs) {
    const files = walkMarkdownFiles(chDir).sort();
    for (const filePath of files) {
      const content = fs.readFileSync(filePath, 'utf8');
      const pageUrl = filePathToUrl(filePath);
      const slugger = new GithubSlugger();

      // Procházíme nadpisy mimo YAML frontmatter ve stejném pořadí jako Astro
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
          const vm = /^Bhagavadgítá\s+(\d+)\.(\d+)\b/.exec(cleanHeading);
          if (vm) {
            const chapter = Number(vm[1]);
            const verse = Number(vm[2]);
            const key = `${chapter}.${verse}`;
            index.set(key, {
              scripture: 'gita',
              chapter,
              verse,
              pageUrl,
              id,
              url: `${pageUrl}#${id}`,
              heading: cleanHeading,
            });
            const prevMax = maxVerseByChapter.get(chapter) || 0;
            if (verse > prevMax) maxVerseByChapter.set(chapter, verse);
          }
        }
      }
    }
  }

  return { index, maxVerseByChapter };
}

/**
 * Centrální registr indexů písem.
 * Připraveno pro budoucí rozšíření o Brahmasútry a hlavní Upanišady:
 * jakmile přibudou příslušné sekce v src/content/docs/, stačí zde
 * doplnit jejich indexery (např. brahmasutra, upanishads) a pravidla v pluginu.
 */
let cachedRegistry = null;

export function getScriptureRegistry() {
  if (!cachedRegistry) {
    cachedRegistry = {
      gita: buildGitaIndex(),
      // Budoucí rozšíření:
      // brahmasutra: buildBrahmasutraIndex(),
      // upanishads: buildUpanishadIndex(),
    };
  }
  return cachedRegistry;
}
