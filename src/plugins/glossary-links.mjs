import { getScriptureRegistry } from './scripture-index.mjs';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const BOOK_URLS = {
  gita: '/bhagavadgita/',
  brahmasutra: '/brahmasutra/',
  adhyasa: '/brahmasutra/00-adhyasa-bhasya/',
  isavasya: '/upanisady/isavasya/',
  kena: '/upanisady/kena/',
  katha: '/upanisady/katha/',
  prasna: '/upanisady/prasna/',
  mundaka: '/upanisady/mundaka/',
  mandukya: '/upanisady/mandukya/',
  gaudapada: '/upanisady/mandukya/03-agama-prakarana-01-15/',
  taittiriya: '/upanisady/taittiriya/',
  aitareya: '/upanisady/aitareya/',
  chandogya: '/upanisady/chandogya/',
  brihadaranyaka: '/upanisady/brihadaranyaka/',
  svetasvatara: '/upanisady/svetasvatara/',
  nrsimhaputap: '/upanisady/nrsimha-purva-tapaniya/',
  atmabodha: '/atmabodha/',
  tattvabodha: '/tattvabodha/',
  vivekacudamani: '/vivekacudamani/',
  aparoksanubhuti: '/aparoksanubhuti/',
  upadesasahasri: '/upadesasahasri/',
  drgdrsyaviveka: '/drg-drsya-viveka/',
  pancadasi: '/pancadasi/',
  vedantasara: '/vedantasara/',
  naiskarmyasiddhi: '/naiskarmyasiddhi/',
  jivanmuktiviveka: '/jivanmukti-viveka/',
  sanatsujatiya: '/sanatsujatiya/',
  visnusahasranama: '/visnu-sahasranama/',
  bhajagovindam: '/stotry/bhaja-govindam/',
};

const HREF_TO_SCRIPTURE = {
  '/bhagavadgita/': 'gita',
  '/brahmasutra/': 'brahmasutra',
  '/upanisady/isavasya/': 'isavasya',
  '/upanisady/kena/': 'kena',
  '/upanisady/katha/': 'katha',
  '/upanisady/prasna/': 'prasna',
  '/upanisady/mundaka/': 'mundaka',
  '/upanisady/mandukya/': 'mandukya',
  '/upanisady/taittiriya/': 'taittiriya',
  '/upanisady/aitareya/': 'aitareya',
  '/upanisady/chandogya/': 'chandogya',
  '/upanisady/brihadaranyaka/': 'brihadaranyaka',
  '/upanisady/svetasvatara/': 'svetasvatara',
  '/upanisady/nrsimha-purva-tapaniya/': 'nrsimhaputap',
  '/atmabodha/': 'atmabodha',
  '/tattvabodha/': 'tattvabodha',
  '/vivekacudamani/': 'vivekacudamani',
  '/aparoksanubhuti/': 'aparoksanubhuti',
  '/upadesasahasri/': 'upadesasahasri',
  '/drg-drsya-viveka/': 'drgdrsyaviveka',
  '/pancadasi/': 'pancadasi',
  '/vedantasara/': 'vedantasara',
  '/naiskarmyasiddhi/': 'naiskarmyasiddhi',
  '/jivanmukti-viveka/': 'jivanmuktiviveka',
  '/sanatsujatiya/': 'sanatsujatiya',
  '/visnu-sahasranama/': 'visnusahasranama',
  '/stotry/bhaja-govindam/': 'bhajagovindam',
};

const SCRIPTURE_PATTERNS = [
  { id: 'adhyasa', re: /Adhy[āáa]sa-?bh[āáa][ṣšs]y(?:ou|[aěiyů]*)|Adhj[āáa]sa-?bh[āáa][ṣšs]j(?:ou|[aeiuyů]*)/i },
  { id: 'gita', re: /(?:[ŠŚS]r[īíi]mad\s+)?Bhagavad-?g[īíi]t(?:ou|[áaěuy]*)(?:-?bh[āáa][ṣšs][yj][aeiy]*)?/i },
  { id: 'brahmasutra', re: /Brahma-?s[ūúu](?:ter|tř[eě]|tr(?:ech|ám|ami|a|y|u|ů|e|ě)?)(?:-?[śšs][āáa][ṅn]kara)?(?:-?bh[āáa][ṣšs][yj][aeiy]*)?/i },
  { id: 'brihadaranyaka', re: /B[ṛr]had[āáa]ra[ṇn][yj]ak(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:bh[āáa][ṣšs][yj][aeiy]*)?(?:ou|[aěyu]*))/i },
  { id: 'chandogya', re: /(?:Ch|Čh)[āáa]nd[oó]g[yj](?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'taittiriya', re: /Taittir[īíi][yj](?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'katha', re: /Ka[ṭt]h(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'mundaka', re: /Mu[ṇn][ḍd]ak(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'mandukya', re: /M[āáa][ṇn][ḍd][ūúu]k[yj](?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'gaudapada', re: /Gau[ḍd]ap[āáa]dov(?:y|ých|a|ě|ou)\s+K[āáa]rik(?:y|ách|ám|ou|a)?|Gau[ḍd]ap[āáa]da-?k[āáa]rik(?:ou|[aěy]*)|M[āáa][ṇn][ḍd][ūúu]k[yj]a-?k[āáa]rik(?:ou|[aěy]*)/i },
  { id: 'aitareya', re: /Aitar[eé][yj](?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'isavasya', re: /[ĪÍI][śšs][āáa]v[āáa]s[yj](?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'kena', re: /Ken(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'prasna', re: /Pra[śšs]n(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*))/i },
  { id: 'svetasvatara', re: /[ŚŠS]vet[āáa][śšs]vatar(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*)|[aěyu]*)/i },
  { id: 'nrsimhaputap', re: /N[ṛr]si[ṃṁm]ha-?p[ūúu]rva-?t[āáa]pan[īíi]y(?:a-?upani[ṣšs]ad(?:ou|[aěyu]*)|[óo]pani[ṣšs]ad(?:ou|[aěyu]*)|[aěyu]*)/i },
  { id: 'atmabodha', re: /[ĀÁA]tmab[óo]dh(?:ou|[aěyu]*)/i },
  { id: 'tattvabodha', re: /Tattvab[óo]dh(?:ou|[aěyu]*)/i },
  { id: 'vivekacudamani', re: /Viv[eé]ka[čc][ūúu][ḍd][āáa]ma[ṇn][ií]*/i },
  { id: 'aparoksanubhuti', re: /Aparok[ṣšs][āáa]nubh[ūúu]t[ií]*/i },
  { id: 'upadesasahasri', re: /Upad[eé][śšs]as[āáa]hasr[īíi]*/i },
  { id: 'drgdrsyaviveka', re: /D[ṛr]g-?d[ṛr][śšs]ya-?vive(?:ce|k(?:ou|[aěyu]*))/i },
  { id: 'pancadasi', re: /Pa[ñňn][čc]ada[śšs][īíi]*/i },
  { id: 'vedantasara', re: /Ved[āáa]ntas[āáa](?:ře|r(?:ou|[aěyu]*))/i },
  { id: 'naiskarmyasiddhi', re: /Nai[ṣšs]karmyasiddh[ií]*/i },
  { id: 'jivanmuktiviveka', re: /(?:J[īíi]|D[žz][īíi])vanmuktivive(?:ce|k(?:ou|[aěyu]*))/i },
  { id: 'sanatsujatiya', re: /Sanatsuj[āáa]t[īíi]y(?:a|e|u|i|ou)?|Sanatsud[žz][āáa]t[īíi]y(?:a|e|u|i)?/i },
  { id: 'visnusahasranama', re: /Vi[ṣšs][ṇn]u-?sahasran[āáa]m(?:a|e|u|y|i|ou)?/i },
  { id: 'bhajagovindam', re: /Bhaja[-\s]+Govind(?:am|a|u|y)?|Moha-?mudgar(?:a|u|e)?/i },
];

const COMBINED_SCRIPTURE_RE = new RegExp(
  SCRIPTURE_PATTERNS.map((p, i) => `(?<s${i}>${p.re.source})`).join('|'),
  'giu'
);

function normalizeNumericRef(raw) {
  // Rozdělí rozsah "4.1.13–14" → vezme počáteční "4.1.13"
  const startPart = raw.split(/[–-]/)[0].trim();
  return startPart
    .split('.')
    .map((n) => String(Number(n)))
    .join('.');
}

function lookupEntry(scriptureId, rawRef, registry) {
  if (scriptureId === 'gaudapada') {
    return {
      url: BOOK_URLS.gaudapada,
      heading: 'Māṇḍūkya-upaniṣad a syntéza Gauḍapādovy Kāriky',
    };
  }
  const store = registry[scriptureId];
  if (!store) return null;

  const key = normalizeNumericRef(rawRef);
  if (store.index.has(key)) return store.index.get(key);

  // Pokud jde o odkaz na kapitolu / brāhmaṇu / anuvāku (např. Bṛhadāraṇyaka 3.7 → 3.7.1, Taittirīya 2.1 → 2.1.1)
  if (store.index.has(`${key}.1`)) return store.index.get(`${key}.1`);
  if (store.index.has(`${key}.1.1`)) return store.index.get(`${key}.1.1`);

  // Kapitolové rozcestníky pro 1číselné odkazy (např. Gítá kap. 14, Chāndogya 6. kap., Praśna 5. otázka)
  const n = Number(key);
  if (Number.isInteger(n) && n >= 1) {
    if (scriptureId === 'gita' && n <= 18) {
      return { url: `/kapitola-${String(n).padStart(2, '0')}/`, heading: `Bhagavadgítá – ${n}. kapitola` };
    }
    if (scriptureId === 'brahmasutra' && n <= 4) {
      return { url: `/brahmasutra/adhyaya-${String(n).padStart(2, '0')}/`, heading: `Brahmasútra – ${n}. Adhyāya` };
    }
    if (scriptureId === 'chandogya' && n <= 8) {
      return { url: `/upanisady/chandogya/prapathaka-${String(n).padStart(2, '0')}/`, heading: `Chāndogya-upaniṣad – ${n}. Prapāṭhaka` };
    }
    if (scriptureId === 'brihadaranyaka' && n <= 6) {
      return { url: `/upanisady/brihadaranyaka/adhyaya-${String(n).padStart(2, '0')}/`, heading: `Bṛhadāraṇyaka-upaniṣad – ${n}. Adhyāya` };
    }
    if (scriptureId === 'prasna' && n <= 6) {
      return { url: `/upanisady/prasna/0${n}-prasna-${n}/`, heading: `Praśna-upaniṣad – ${n}. Praśna` };
    }
    if (scriptureId === 'svetasvatara' && n <= 6) {
      return { url: `/upanisady/svetasvatara/0${n}-adhyaya-0${n}/`, heading: `Śvetāśvatara-upaniṣad – ${n}. Adhyāya` };
    }
    if (scriptureId === 'nrsimhaputap' && n <= 5) {
      const slugs = ['01-prathamopanisad', '02-dvitiyopanisad', '03-trtiyopanisad', '04-caturthopanisad', '05-pancamopanisad'];
      return { url: `/upanisady/nrsimha-purva-tapaniya/${slugs[n - 1]}/`, heading: `Nṛsiṃha-pūrva-tāpanīya-upaniṣad – ${n}. Upaniṣad` };
    }
    if (scriptureId === 'sanatsujatiya' && n <= 4) {
      const slugs = ['01-adhyaya-01a-verse-01-20', '03-adhyaya-02-verse-01-32', '04-adhyaya-03-verse-01-31', '05-adhyaya-04-verse-01-27'];
      return { url: `/sanatsujatiya/${slugs[n - 1]}/`, heading: `Sanatsujātīya – ${n}. Adhyāya` };
    }
  }

  return null;
}

function makeLink(labelHtml, url, title) {
  return `<a class="scripture-ref" href="${url}" title="${escapeHtml(title)}">${labelHtml}</a>`;
}

// Hledá jeden či více číselných odkazů oddělených čárkou nebo „ a “: např. "4.1.13–14", "6.8, 12.3, 15.16", "1.1.11 a 3.2.11"
const NUM_LIST_RE = /^(\s*\(?\s*)(\d+(?:\.\d+)*(?:[–-]\d+(?:\.\d+)*)?(?:(?:\s*,\s*|\s+a\s+)\d+(?:\.\d+)*(?:[–-]\d+(?:\.\d+)*)?)*)/u;

/**
 * Promění všechny citace písem a veršů v textu slovníkového hesla na živé prokliky
 * přímo na příslušné verše, sútry, mantry či knihy na sankara.cz.
 */
export function linkGlossaryContext(plainText) {
  const registry = getScriptureRegistry();
  let out = '';
  let cursor = 0;

  COMBINED_SCRIPTURE_RE.lastIndex = 0;
  let match;
  while ((match = COMBINED_SCRIPTURE_RE.exec(plainText)) !== null) {
    if (match.index < cursor) continue;

    // Zjistit ID písma podle pojmenované zachytávací skupiny
    let scriptureId = null;
    for (let i = 0; i < SCRIPTURE_PATTERNS.length; i++) {
      if (match.groups?.[`s${i}`]) {
        scriptureId = SCRIPTURE_PATTERNS[i].id;
        break;
      }
    }
    if (!scriptureId) continue;

    out += escapeHtml(plainText.slice(cursor, match.index));
    const matchedName = match[0];
    const afterStart = match.index + matchedName.length;
    const afterSlice = plainText.slice(afterStart);

    const numMatch = NUM_LIST_RE.exec(afterSlice);
    if (numMatch) {
      const sep = numMatch[1]; // např. " " nebo " ("
      const listStr = numMatch[2]; // např. "4.1.13–14" nebo "6.8, 12.3, 15.16"
      const tokens = listStr.split(/(\s*,\s*|\s+a\s+)/);

      // Pokud je za jménem jediný odkaz bez otevírací závorky (např. "Čhándógjópanišad 4.14.3"), prolinkujeme celý výraz dohromady
      const hasOpenParen = sep.includes('(');
      const singleToken = tokens.length === 1;

      if (!hasOpenParen && singleToken) {
        const entry = lookupEntry(scriptureId, tokens[0], registry);
        if (entry) {
          out += makeLink(escapeHtml(`${matchedName}${sep}${tokens[0]}`), entry.url, `Přejít na ${entry.heading}`);
          cursor = afterStart + numMatch[0].length;
          continue;
        }
      }

      // Jinak prolinkujeme název knihy (pokud je pro ni URL) a každé jednotlivé číslo verše přímo na jeho kotvu
      const bookUrl = BOOK_URLS[scriptureId];
      const firstEntry = lookupEntry(scriptureId, tokens[0], registry);
      if (bookUrl) {
        out += makeLink(escapeHtml(matchedName), firstEntry ? firstEntry.url : bookUrl, firstEntry ? `Přejít na ${firstEntry.heading}` : `Otevřít ${matchedName}`);
      } else {
        out += escapeHtml(matchedName);
      }

      out += escapeHtml(sep);
      for (let i = 0; i < tokens.length; i++) {
        const tok = tokens[i];
        if (i % 2 === 1) {
          out += escapeHtml(tok);
        } else {
          const entry = lookupEntry(scriptureId, tok, registry);
          if (entry) {
            out += makeLink(escapeHtml(tok), entry.url, `Přejít na ${entry.heading}`);
          } else {
            out += escapeHtml(tok);
          }
        }
      }
      cursor = afterStart + numMatch[0].length;
      continue;
    }

    // Samostatná zmínka díla bez čísla verše (např. "Adhyāsabhāṣya", "Upadéšasáhasrí", "Bhagavadgítě")
    const bookUrl = BOOK_URLS[scriptureId];
    if (bookUrl) {
      out += makeLink(escapeHtml(matchedName), bookUrl, `Otevřít v knihovně: ${matchedName}`);
    } else {
      out += escapeHtml(matchedName);
    }
    cursor = afterStart;
  }

  out += escapeHtml(plainText.slice(cursor));
  return out;
}

/**
 * Zpřesní odkazy v pilulkách `refs` (Studovat v knihovně) přímo na konkrétní verš,
 * sútru, mantru či kapitolu, pokud jej popisek uvádí.
 */
export function resolveGlossaryRef(ref) {
  const registry = getScriptureRegistry();
  const scriptureId = HREF_TO_SCRIPTURE[ref.href];
  if (!scriptureId) return ref;

  const label = ref.label || '';

  // 1. Hledá tečkovaný odkaz (např. "4.1.13–14", "4.3.32", "18.61", "3.7", "2.1")
  const dotted = /\b(\d+\.\d+(?:\.\d+)?)(?:[–-]\d+(?:\.\d+)*)?/.exec(label);
  if (dotted) {
    const entry = lookupEntry(scriptureId, dotted[1], registry);
    if (entry) return { ...ref, href: entry.url };
  }

  // 2. Hledá "verš 2", "verše 108–111", "7. verš", "1. verš"
  const verseM =
    /\bverš[eů]?\s+(\d+)/i.exec(label) ||
    /\b(\d+)\.\s*verš/i.exec(label);
  if (verseM) {
    const entry = lookupEntry(scriptureId, verseM[1], registry);
    if (entry) return { ...ref, href: entry.url };
  }

  // 3. Hledá kapitolu / otázku ("8. kapitola", "kap. 14", "5. otázka", "kap. 2–3")
  const chapM =
    /\b(\d+)\.\s*(?:kapitola|otázka)/i.exec(label) ||
    /\bkap\.\s*(\d+)/i.exec(label);
  if (chapM) {
    const entry = lookupEntry(scriptureId, chapM[1], registry);
    if (entry) return { ...ref, href: entry.url };
  }

  return ref;
}
