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

function devaToArabic(str) {
  return str.replace(/[०-९]/g, (d) => DEVA_DIGITS[d]);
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

/**
 * Pravidla pro rozpoznávání názvů písem (latinka/čeština i dévanágarí) v okolním textu.
 * Pořadí je důležité: delší a specifičtější vzory před kratšími.
 */
const SCRIPTURE_PATTERNS = [
  {
    id: 'gita',
    latinRe: /(?:BG|Bh\.?\s*G\.?|Bhagavadg[íiī]t[áaāěyu]|G[íiī]t[áaāěyu])/iu,
    devaRe: /(?:भ\.\s*गी\.|गीता|गी\.)/u,
  },
  {
    id: 'brahmasutra',
    latinRe: /(?:Brahmas[ūúu]tr(?:a|y|u|ou|ách|ám|ami|ě|er)?(?:-bh[āáa][ṣšs]y[aiě])?|Br\.\s*S\.|BS|Ved[āáa]ntas[ūúu]tr(?:a|y)?)/iu,
    devaRe: /(?:ब्र\.\s*सू\.|ब्रह्मसूत्र(?:म्)?|ब्रह्मसू\.)/u,
  },
  {
    id: 'atmabodha',
    latinRe: /(?:[ÁAĀ]tmab[óo]dh(?:a|y|ě|u|ou)?)/iu,
    devaRe: /(?:आत्मबोधः?|आत्मबो\.)/u,
  },
  {
    id: 'tattvabodha',
    latinRe: /(?:Tattvab[óo]dh(?:a|y|ě|u|ou)?)/iu,
    devaRe: /(?:तत्त्वबोधः?|तत्त्वबो\.)/u,
  },
  {
    id: 'vivekacudamani',
    latinRe: /(?:Viveka[čc][ūúu][ḍd][āáa]ma[ṇn][ií](?:ho|m|u)?|VC)/iu,
    devaRe: /(?:विवेकचूडामणिः?|वि\.\s*चू\.)/u,
  },
  {
    id: 'aparoksanubhuti',
    latinRe: /(?:Aparok[ṣšs][āáa]nubh[ūúu]t[ií](?:m|y)?|AA)/iu,
    devaRe: /(?:अपरोक्षानुभूतिः?|अप\.\s*अनु\.)/u,
  },
  {
    id: 'upadesasahasriGadya',
    latinRe: /(?:Upad[eé][śšs]as[āáa]hasr[īíi][-\s]+Gady(?:a|e|u)|Upad\.\s*Gadya)/iu,
    devaRe: /(?:उपदेशसाहस्री\s*गद्य|उप\.\s*सा\.\s*ग\.)/u,
  },
  {
    id: 'upadesasahasri',
    latinRe: /(?:Upad[eé][śšs]as[āáa]hasr[īíi](?:[-\s]+Pady(?:a|e|u))?|Upad\.\s*(?:Padya)?)/iu,
    devaRe: /(?:उपदेशसाहस्री|उप\.\s*सा\.)/u,
  },
  {
    id: 'drgdrsyaviveka',
    latinRe: /(?:D[ṛr]g[-\s]*d[ṛr][śšs]ya[-\s]*vivek(?:a|y|u|ou|ě)?|V[āáa]kyasudh[āáa]|DDV)/iu,
    devaRe: /(?:दृग्दृश्यविवेकः?|वाक्यसुधा)/u,
  },
  {
    id: 'pancadasi',
    latinRe: /(?:Pa[ñn][cč]ada[śšs][īíi]|Pančadaší|Panchadashi|PD)/iu,
    devaRe: /(?:पञ्चदशी|प\.\s*द\.)/u,
  },
  {
    id: 'vedantasara',
    latinRe: /(?:Ved[āáa]ntas[āáa]r(?:a|y|u|ou|ě)?|VS)/iu,
    devaRe: /(?:वेदान्तसारः?|वे\.\s*सा\.)/u,
  },
  {
    id: 'naiskarmyasiddhi',
    latinRe: /(?:Nai[ṣšs]karmya[-\s]*siddh[ií](?:m|y)?|NS)/iu,
    devaRe: /(?:नैष्कर्म्यसिद्धिः?|नै\.\s*सि\.)/u,
  },
  {
    id: 'jivanmuktiviveka',
    latinRe: /(?:J[īíi]vanmukti[-\s]*vivek(?:a|y|u|ou|ě)?|JMV)/iu,
    devaRe: /(?:जीवन्मुक्तिविवेकः?|जी\.\s*वि\.)/u,
  },
  {
    id: 'pancikaranam',
    latinRe: /(?:Pa[ñn][cč][īíi]kara[ṇn](?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:पञ्चीकरणम्|पञ्चीकरण)/u,
  },
  {
    id: 'sadhanapancakam',
    latinRe: /(?:S[āáa]dhana[-\s]*pa[ñn][cč]ak(?:am|a|u|y|ě)?|Upade[śšs]a[-\s]*pa[ñn][cč]ak(?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:साधनपञ्चकम्|उपदेशपञ्चकम्)/u,
  },
  {
    id: 'hastamalakiya',
    latinRe: /(?:Hast[āáa]malak[īíi]y(?:a|e|u|i|ou)?|Hast[āáa]malaka[-\s]*stotr(?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:हस्तामलकीय(?:म्|भाष्यम्)?|हस्तामलकस्तोत्रम्)/u,
  },
  {
    id: 'vakyavrtti',
    latinRe: /(?:V[āáa]kya[-\s]*v[ṛr]tt[ií](?:m|y|ḥ)?)/iu,
    devaRe: /(?:वाक्यवृत्तिः?)/u,
  },
  {
    id: 'satasloki',
    latinRe: /(?:[ŚŠS]ata[-\s]*[śšs]lok[īíi](?:m|y)?)/iu,
    devaRe: /(?:शतश्लोकी)/u,
  },
  {
    id: 'prabodhasudhakara',
    latinRe: /(?:Prabodha[-\s]*sudh[āáa]kar(?:a|u|y|e|am|ḥ)?)/iu,
    devaRe: /(?:प्रबोधसुधाकरः?)/u,
  },
  {
    id: 'sanatsujatiya',
    latinRe: /(?:Sanatsuj[āáa]t[īíi]y(?:a|e|u|i|ou)?|Sanatsud[žz][āáa]t[īíi]y(?:a|e|u|i)?)/iu,
    devaRe: /(?:सनत्सुजातीय(?:म्)?|स\.\s*सु\.)/u,
  },
  {
    id: 'visnusahasranama',
    latinRe: /(?:Vi[ṣšs][ṇn]u[-\s]*sahasran[āáa]m(?:a|e|u|y|i|ou)?|VSN)/iu,
    devaRe: /(?:विष्णुसहस्रनाम(?:स्तोत्रम्)?|वि\.\s*स\.)/u,
  },
  {
    id: 'bhajagovindam',
    latinRe: /(?:Bhaja[-\s]+Govind(?:am|a|u|y)?|Moha[-\s]*mudgar(?:a|u|e)?)/iu,
    devaRe: /(?:भजगोविन्दम्|भज\s+गोविन्दम्|मोहमुद्गरः?)/u,
  },
  {
    id: 'nirvanasatkam',
    latinRe: /(?:Nirv[āáa][ṇn]a[-\s]*[ṣšs]a[ṭt]k(?:am|a|u|y|ě)?|[ĀÁA]tma[-\s]*[ṣšs]a[ṭt]k(?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:निर्वाणषट्कम्|आत्मषट्कम्)/u,
  },
  {
    id: 'daksinamurti',
    latinRe: /(?:Dak[ṣšs]i[ṇn][āáa]m[ūúu]rti[-\s]*stotr(?:am|a|u|y|ě|e)?)/iu,
    devaRe: /(?:दक्षिणामूर्तिस्तोत्रम्|श्रीदक्षिणामूर्तिस्तोत्रम्)/u,
  },
  {
    id: 'manisapancakam',
    latinRe: /(?:Man[īíi][ṣšs][āáa][-\s]*pa[ñn][cč]ak(?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:मनीषापञ्चकम्|मनीषापंचकम्)/u,
  },
  {
    id: 'guruastakam',
    latinRe: /(?:Guru[-\s]*a[ṣšs][ṭt]ak(?:am|a|u|y|ě)?|Gurva[ṣšs][ṭt]ak(?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:गुर्वष्टकम्|गुरुअष्टकम्)/u,
  },
  {
    id: 'brahmajnanavalimala',
    latinRe: /(?:Brahma[-\s]*j[ñn][āáa]n[āáa]val[īíi][-\s]*m[āáa]l(?:[āáa]|y|e|u)?)/iu,
    devaRe: /(?:ब्रह्मज्ञानावलीमाला|ब्रह्मज्ञानावली)/u,
  },
  {
    id: 'pratahsmarana',
    latinRe: /(?:Pr[āáa]ta[ḥh][-\s]*smara[ṇn]a(?:[-\s]*stotr(?:am|a|u|y|ě|e)?)?)/iu,
    devaRe: /(?:प्रातःस्मरणस्तोत्रम्|प्रातःस्मरणम्)/u,
  },
  {
    id: 'kasipancakam',
    latinRe: /(?:K[āáa][śšs][īíi][-\s]*pa[ñn][cč]ak(?:am|a|u|y|ě)?)/iu,
    devaRe: /(?:काशीपञ्चकम्|काशीपंचकम्)/u,
  },
  {
    id: 'kanakadhara',
    latinRe: /(?:Kanakadh[āáa]r[āáa](?:[-\s]*stotr(?:am|a|u|y|ě|e)?)?)/iu,
    devaRe: /(?:कनकधारास्तोत्रम्|कनकधारास्तवः)/u,
  },
  {
    id: 'annapurna',
    latinRe: /(?:Annap[ūúu]r[ṇn][āáa](?:[-\s]*stotr(?:am|a|u|y|ě|e)?|[-\s]*a[ṣšs][ṭt]ak(?:am|a|u)?))/iu,
    devaRe: /(?:अन्नपूर्णास्तोत्रम्|अन्नपूर्णाष्टकम्)/u,
  },
  {
    id: 'dasasloki',
    latinRe: /(?:Da[śšs]a[śšs]lok[īíi]|Nirv[āáa][ṇn]a[-\s]*da[śšs]ak(?:am|a|u)?)/iu,
    devaRe: /(?:दशश्लोकी|निर्वाणदशकम्)/u,
  },
  {
    id: 'kalabhairava',
    latinRe: /(?:K[āáa]la[-\s]*bhairava[-\s]*a[ṣšs][ṭt]ak(?:am|a|u|y|ě)?|K[āáa]labhairav[āáa][ṣšs][ṭt]ak(?:am|a|u)?)/iu,
    devaRe: /(?:कालभैरवाष्टकम्|श्रीकालभैरवाष्टकम्)/u,
  },
  {
    id: 'sivapancaksara',
    latinRe: /(?:[ŚŠS]iva[-\s]*pa[ñn][cč][āáa]k[ṣšs]ara(?:[-\s]*stotr(?:am|a|u|y|ě|e)?)?)/iu,
    devaRe: /(?:शिवपञ्चाक्षरस्तोत्रम्|श्रीशिवपञ्चाक्षरस्तोत्रम्)/u,
  },
  {
    id: 'gangastotra',
    latinRe: /(?:Ga[ṅn]g[āáa][-\s]*stotr(?:am|a|u|y|ě|e)?)/iu,
    devaRe: /(?:गङ्गास्तोत्रम्|श्रीगङ्गास्तोत्रम्|गंगास्तोत्रम्)/u,
  },
  {
    id: 'sivanandalahari',
    latinRe: /(?:[ŚŠS]iv[āáa]nanda[-\s]*lahar[īíi])/iu,
    devaRe: /(?:शिवानन्दलहरी|श्रीशिवानन्दलहरी)/u,
  },
  {
    id: 'saundaryalahari',
    latinRe: /(?:Saundarya[-\s]*lahar[īíi]|[ĀÁA]nanda[-\s]*lahar[īíi])/iu,
    devaRe: /(?:सौन्दर्यलहरी|श्रीसौन्दर्यलहरी|आनन्दलहरी)/u,
  },
  {
    id: 'isavasya',
    latinRe: /(?:[ĪÍI][śšs][āáa]v[āáa]sy(?:a|o|i|e)?(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?)?|[ĪÍI][śšs]a[-\s]+upani[ṣšs]ad(?:[aěyu]|ou)?|[ĪÍI][śšs]a\s+Up\.?)/iu,
    devaRe: /(?:ई\.\s*उ\.|ईशा\.\s*उ\.|ईशा\.|ईश\.?)/u,
  },
  {
    id: 'kena',
    latinRe: /(?:Kena(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?)/iu,
    devaRe: /(?:के\.\s*उ\.|केन\.\s*उ\.|केन\.?)/u,
  },
  {
    id: 'katha',
    latinRe: /(?:Ka[ṭt]h(?:a|o|y)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?)/iu,
    devaRe: /(?:क\.\s*उ\.|कठ\.\s*उ\.|कठ\.?)/u,
  },
  {
    id: 'prasna',
    latinRe: /(?:Pra[śšs]n(?:a|o|y)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?)/iu,
    devaRe: /(?:प्र\.\s*उ\.|प्रश्न\.\s*उ\.|प्रश्न(?:म्)?|प्रश्न\.)/u,
  },
  {
    id: 'mundaka',
    latinRe: /(?:Mu[ṇn][ḍd]ak(?:a|o|y)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Mu[ṇn][ḍd]\.\s*(?:Up\.?)?)/iu,
    devaRe: /(?:मु\.\s*उ\.|मुण्ड\.\s*उ\.|मुण्डक(?:म्)?|मुण्ड\.)/u,
  },
  {
    id: 'gaudapada',
    latinRe: /(?:Gau[ḍd]ap[āáa]d(?:a|ov[aěyýu]|īya)[-\s]*k[āáa]rik(?:ou|[aěyu]*)?|M[āáa][ṇn][ḍd][ūúu]k[yj]a[-\s]*k[āáa]rik(?:ou|[aěyu]*)?|\bGK\b)/iu,
    devaRe: /(?:गौ\.\s*का\.|मा\.\s*का\.|माण्डूक्यकारिका|गौडपादकारिका|गौडपादाचार्य)/u,
  },
  {
    id: 'mandukya',
    latinRe: /(?:M[āáa][ṇn][ḍd][ūúu]ky(?:a|o|i)(?!\s*[-\s]k[āáa]rik)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?)/iu,
    devaRe: /(?:मा\.\s*उ\.|माण्डूक्य(?:म्)?|माण्डू\.\s*उ\.|माण्डू\.)/u,
  },
  {
    id: 'taittiriya',
    latinRe: /(?:Taittir[īíi]y(?:a|o|i)(?!\s*[-\s](?:sa[ṃṁm]hit|br[āáa]hma[ṇn]|[āáa]ra[ṇn]yak))(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Taitt\.\s*(?:Up\.?)?)/iu,
    devaRe: /(?:तै\.\s*उ\.|तैत्तिरीय(?:म्)?(?!संहिता|ब्राह्मण|आरण्यक)|तैत्ति\.)/u,
  },
  {
    id: 'aitareya',
    latinRe: /(?:Aitarey(?:a|o|i)(?!\s*[-\s](?:br[āáa]hma[ṇn]|[āáa]ra[ṇn]yak))(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Ait\.\s*(?:Up\.?)?)/iu,
    devaRe: /(?:ऐ\.\s*उ\.|ऐतरेय(?:म्)?(?!ब्राह्मण|आरण्यक)|ऐत\.)/u,
  },
  {
    id: 'chandogya',
    latinRe: /(?:Ch[āáa]ndogy(?:a|o|i)(?!\s*[-\s]br[āáa]hma[ṇn])(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|Ch[āáa]nd\.\s*(?:Up\.?)?)/iu,
    devaRe: /(?:छां?\.\s*उ\.|छान्दोग्य(?:म्)?|छान्दो\.)/u,
  },
  {
    id: 'brihadaranyaka',
    latinRe: /(?:B[ṛr]had[āáa]ra[ṇn]y(?:ak(?:a|o|y)|ace)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|B[ṛr]h\.\s*(?:Up\.?)?)/iu,
    devaRe: /(?:बृ\.\s*उ\.|बृह\.\s*उ\.|बृहदारण्यक(?:म्)?|बृह\.)/u,
  },
  {
    id: 'svetasvatara',
    latinRe: /(?:[ŚŠS]vet[āáa][śšs]vatar(?:a|o|y|e)?(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|[ŚŠS]vet\.\s*(?:Up\.?)?|[ŚŠS]v\.?\s*U\.?)/iu,
    devaRe: /(?:श्वे\.\s*उ\.|श्वेताश्वतर(?:म्)?|श्वेता\.)/u,
  },
  {
    id: 'nrsimhaputap',
    latinRe: /(?:N[ṛr]si[ṃṁm]ha[-\s]*p[ūúu]rva[-\s]*t[āáa]pan[īíi]y(?:a|o|e)?(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|NPTU)/iu,
    devaRe: /(?:नृ\.\s*पू\.\s*ता\.|नृसिंहपूर्वतापनीय(?:म्)?)/u,
  },
  // Jiná písma (zatím neindexovaná — zabraňuje falešným shodám při kontextových odkazech)
  {
    id: '__other__',
    latinRe:
      /(?:(?:Taittir[īíi]ya|Aitareya)[-\s]+(?:sa[ṃṁm]hit|br[āáa]hma[ṇn]|[āáa]ra[ṇn]yak)|Muktik[āáa]|Kau[ṣšs][īíi]tak|J[āáa]b[āáa]l|Mah[āáa]bh[āáa]rat|Pur[āáa][ṇn]|Sa[ṃṁm]hit[āáa]|Sm[ṛr]ti|[ĀÁA]ra[ṇn]yak|Br[āáa]hma[ṇn]a|Yogas[ūúu]tr|Manusm[ṛr]ti|[ṚR]gv[ée]d|S[āáa]mav[ée]d|Yajurv[ée]d|Atharvav[ée]d|M[īíi]m[āáa][ṃṁm]s[āáa]|P[ūúu]rvam[īíi]m[āáa]|Śatapatha|V[āáa]jasaney)/iu,
    devaRe: /(?:तै\.\s*सं\.|तै\.\s*ब्रा\.|तै\.\s*आ\.|ऐ\.\s*ब्रा\.|ऐ\.\s*आ\.|कौ\.\s*उ\.|जा\.\s*उ\.|मनु\.|ऋ\.\s*वे\.|श\.\s*ब्रा\.|यो\.\s*सू\.|जै\.\s*सू\.|मी\.\s*सू\.|न्या\.\s*सू\.|पा\.)/u,
  },
];

// Jednotky, které po čísle znamenají rozsah/počet (nikoli odkaz na 1-číselnou mantru)
const NON_REF_AFTER_SINGLE_RE =
  /^\s*(?:\.|,?\s*(?:kapitol|manter|mantry|veršů|verše|súter|sútry|stran|str\.|oddíl|pád|knih|adh|vall|khaṇḍ|praśn|MB|KB|%|tisíc|let|dní|nocí|božstev|prvků))/iu;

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

function detectPageContext(fileURL) {
  if (!fileURL) return null;
  let fsPath = '';
  try {
    fsPath = fileURLToPath(fileURL);
  } catch {
    fsPath = String(fileURL);
  }
  const norm = fsPath.split(path.sep).join('/');
  if (/\/(?:kapitola-\d{2}|bhagavadgita)(?:\/|\.)/.test(norm)) return 'gita';
  if (/\/brahmasutra(?:\/|\.)/.test(norm)) return 'brahmasutra';
  if (/\/atmabodha(?:\/|\.)/.test(norm)) return 'atmabodha';
  if (/\/tattvabodha(?:\/|\.)/.test(norm)) return 'tattvabodha';
  if (/\/vivekacudamani(?:\/|\.)/.test(norm)) return 'vivekacudamani';
  if (/\/aparoksanubhuti(?:\/|\.)/.test(norm)) return 'aparoksanubhuti';
  if (/\/upadesasahasri\/gadya(?:\/|\.)/.test(norm)) return 'upadesasahasriGadya';
  if (/\/upadesasahasri(?:\/|\.)/.test(norm)) return 'upadesasahasri';
  if (/\/drg-drsya-viveka(?:\/|\.)/.test(norm)) return 'drgdrsyaviveka';
  if (/\/pancadasi(?:\/|\.)/.test(norm)) return 'pancadasi';
  if (/\/vedantasara(?:\/|\.)/.test(norm)) return 'vedantasara';
  if (/\/naiskarmyasiddhi(?:\/|\.)/.test(norm)) return 'naiskarmyasiddhi';
  if (/\/jivanmukti-viveka(?:\/|\.)/.test(norm)) return 'jivanmuktiviveka';
  if (/\/sanatsujatiya(?:\/|\.)/.test(norm)) return 'sanatsujatiya';
  if (/\/visnu-sahasranama(?:\/|\.)/.test(norm)) return 'visnusahasranama';
  if (/\/stotry\/bhaja-govindam(?:\/|\.)/.test(norm)) return 'bhajagovindam';
  if (/\/stotry\/nirvana-satkam(?:\/|\.)/.test(norm)) return 'nirvanasatkam';
  if (/\/stotry\/daksinamurti-stotra(?:\/|\.)/.test(norm)) return 'daksinamurti';
  if (/\/stotry\/manisa-pancakam(?:\/|\.)/.test(norm)) return 'manisapancakam';
  if (/\/stotry\/guru-astakam(?:\/|\.)/.test(norm)) return 'guruastakam';
  if (/\/stotry\/brahmajnanavalimala(?:\/|\.)/.test(norm)) return 'brahmajnanavalimala';
  if (/\/stotry\/pratah-smarana(?:\/|\.)/.test(norm)) return 'pratahsmarana';
  if (/\/stotry\/kasi-pancakam(?:\/|\.)/.test(norm)) return 'kasipancakam';
  if (/\/stotry\/kanakadhara-stotra(?:\/|\.)/.test(norm)) return 'kanakadhara';
  if (/\/stotry\/annapurna-stotra(?:\/|\.)/.test(norm)) return 'annapurna';
  if (/\/stotry\/dasasloki(?:\/|\.)/.test(norm)) return 'dasasloki';
  if (/\/stotry\/kalabhairava-astakam(?:\/|\.)/.test(norm)) return 'kalabhairava';
  if (/\/stotry\/siva-pancaksara(?:\/|\.)/.test(norm)) return 'sivapancaksara';
  if (/\/stotry\/ganga-stotra(?:\/|\.)/.test(norm)) return 'gangastotra';
  if (/\/stotry\/sivananda-lahari(?:\/|\.)/.test(norm)) return 'sivanandalahari';
  if (/\/stotry\/saundarya-lahari(?:\/|\.)/.test(norm)) return 'saundaryalahari';
  if (/\/upanisady\/mandukya\/(?:0[3-9]|1[0-6])-/.test(norm)) return 'gaudapada';
  if (/\/upanisady\/nrsimha-purva-tapaniya(?:\/|\.)/.test(norm)) return 'nrsimhaputap';
  const um = /\/upanisady\/([a-z]+)(?:\/|\.)/.exec(norm);
  if (um) return um[1];
  return null;
}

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

function makeRefAnchor(label, entry, rangeEndLast = null) {
  let tooltip;
  if (rangeEndLast !== null) {
    const endRef =
      entry.parts.length > 1
        ? `${entry.parts.slice(0, -1).join('.')}.${rangeEndLast}`
        : `${rangeEndLast}`;
    tooltip = `Přejít na ${entry.displayName} ${entry.ref}–${endRef} (${entry.heading})`;
  } else {
    tooltip = `Přejít na ${entry.heading}`;
  }
  return {
    type: 'element',
    tagName: 'a',
    properties: {
      href: entry.url,
      class: `scripture-ref ${entry.scripture}-ref`,
      title: tooltip,
      'data-scripture': entry.scripture,
      'data-ref': entry.ref,
    },
    children: [{ type: 'text', value: label }],
  };
}

/**
 * Zjistí nejbližší explicitně zmíněné písmo v lokální větě/závorce před číselným odkazem.
 * Vrací { id, distance } nebo null.
 */
// Zkratky, jejichž tečka není koncem věty
const ABBR_PERIOD_RE = /(?:Up|Ch[āáa]nd|B[ṛr]h|[ŚŠS]vet|[ŚŠS]v|Br|Bh|G|S|Taitt|Ait|Mu[ṇn][ḍd]|srov|např|tj|č|sv|kap|str|viz|atd|aj)\.\s/giu;

function findLastSentencePeriod(str) {
  // Nahradíme tečky ve známých zkratkách mezerou stejné délky, aby neukončovaly větu
  const masked = str.replace(ABBR_PERIOD_RE, (m) => m.replace('.', ' '));
  return masked.lastIndexOf('. ');
}

function findClosestScriptureBefore(precedingText, mode = 'latin') {
  const tail = precedingText.slice(-140);
  // Omezíme se na aktuální klauzuli / závorku
  const lastSemi = tail.lastIndexOf(';');
  const lastPeriod =
    mode === 'deva'
      ? Math.max(tail.lastIndexOf('। '), tail.lastIndexOf('॥ '))
      : findLastSentencePeriod(tail);
  const lastClose = tail.lastIndexOf(')');
  let cut = Math.max(lastSemi, lastPeriod);

  // Pokud těsně před číslem stojí '(', zohledníme i název písma před touto závorkou
  const inFreshParen = /\(\s*(?:(?:mantr[ay]|verš[e]?|sútr[ay]|č\.|viz)\s+)?$/iu.test(tail);
  if (!inFreshParen && lastClose > cut) {
    cut = lastClose;
  }

  const clause = cut >= 0 ? tail.slice(cut + 1) : tail;

  let best = null;
  for (const spec of SCRIPTURE_PATTERNS) {
    const baseRe = mode === 'deva' ? spec.devaRe : spec.latinRe;
    const re = new RegExp(baseRe.source, baseRe.flags.includes('g') ? baseRe.flags : baseRe.flags + 'g');
    let m;
    while ((m = re.exec(clause)) !== null) {
      const endPos = m.index + m[0].length;
      const dist = clause.length - endPos;
      if (!best || dist < best.distance) {
        best = { id: spec.id, distance: dist, matchEnd: endPos, afterText: clause.slice(endPos) };
      }
    }
  }
  return best;
}

function lookupRangeEnd(store, key, endNum) {
  const parts = key.split('.').map(Number);
  const startLast = parts[parts.length - 1];
  const prefix = parts.length > 1 ? parts.slice(0, -1).join('.') : '';
  const maxLast = store.maxByPrefix.get(prefix) || 0;
  if (endNum > startLast && endNum <= maxLast) return endNum;
  return null;
}

// A) Dévanágarí citace se zkratkou nebo celým názvem písma:
//    भ. गी. १८.६६ | गी. ४ । १८ | ब्र. सू. ३.२.१८ | मा. का. २.३२ | गौ. का. १.१९–२० | क. उ. १.२.१८ | छान्दोग्य ६.२.१ | बृह. ४.४.६
const DEVA_CITE_RE =
  /(?<abbr>भ\.\s*गी\.|गीता|गी\.|ब्र\.\s*सू\.|ब्रह्मसूत्र(?:म्)?|ब्रह्मसू\.|आत्मबोधः?|आत्मबो\.|तत्त्वबोधः?|तत्त्वबो\.|विवेकचूडामणिः?|वि\.\s*चू\.|अपरोक्षानुभूतिः?|अप\.\s*अनु\.|उपदेशसाहस्री\s*गद्य|उप\.\s*सा\.\s*ग\.|उपदेशसाहस्री|उप\.\s*सा\.|दृग्दृश्यविवेकः?|वाक्यसुधा|पञ्चदशी|प\.\s*द\.|वेदान्तसारः?|वे\.\s*सा\.|नैष्कर्म्यसिद्धिः?|नै\.\s*सि\.|जीवन्मुक्तिविवेकः?|जी\.\s*वि\.|सनत्सुजातीय(?:म्)?|स\.\s*सु\.|विष्णुसहस्रनाम(?:स्तोत्रम्)?|वि\.\s*स\.|भजगोविन्दम्|भज\s+गोविन्दम्|मोहमुद्गरः?|निर्वाणषट्कम्|आत्मषट्कम्|श्रीदक्षिणामूर्तिस्तोत्रम्|दक्षिणामूर्तिस्तोत्रम्|मनीषापञ्चकम्|मनीषापंचकम्|गुर्वष्टकम्|गुरुअष्टकम्|ब्रह्मज्ञानावलीमाला|ब्रह्मज्ञानावली|प्रातःस्मरणस्तोत्रम्|प्रातःस्मरणम्|काशीपञ्चकम्|काशीपंचकम्|कनकधारास्तोत्रम्|कनकधारास्तवः|अन्नपूर्णास्तोत्रम्|अन्नपूर्णाष्टकम्|दशश्लोकी|निर्वाणदशकम्|श्रीकालभैरवाष्टकम्|कालभैरवाष्टकम्|श्रीशिवपञ्चाक्षरस्तोत्रम्|शिवपञ्चाक्षरस्तोत्रम्|श्रीगङ्गास्तोत्रम्|गङ्गास्तोत्रम्|गंगास्तोत्रम्|श्रीशिवानन्दलहरी|शिवानन्दलहरी|श्रीसौन्दर्यलहरी|सौन्दर्यलहरी|आनन्दलहरी|गौ\.\s*का\.|मा\.\s*का\.|माण्डूक्यकारिका|गौडपादकारिका|ई\.\s*उ\.|ईशा\.\s*उ\.|ईशा\.|ईश\.?|के\.\s*उ\.|केन\.\s*उ\.|केन\.?|क\.\s*उ\.|कठ\.\s*उ\.|कठ\.?|प्र\.\s*उ\.|प्रश्न\.\s*उ\.|प्रश्न(?:म्)?|प्रश्न\.|मु\.\s*उ\.|मुण्ड\.\s*उ\.|मुण्डक(?:म्)?|मुण्ड\.|मा\.\s*उ\.|माण्डूक्य(?:म्)?|माण्डू\.\s*उ\.|माण्डू\.|तै\.\s*उ\.|तैत्तिरीय(?:म्)?(?!संहिता|ब्राह्मण|आरण्यक)|तैत्ति\.|ऐ\.\s*उ\.|ऐतरेय(?:म्)?(?!ब्राह्मण|आरण्यक)|ऐत\.|छां?\.\s*उ\.|छान्दोग्य(?:म्)?|छान्दो\.|बृ\.\s*उ\.|बृह\.\s*उ\.|बृहदारण्यक(?:म्)?|बृह\.|श्वे\.\s*उ\.|श्वेताश्वतर(?:म्)?|श्वेता\.|नृ\.\s*पू\.\s*ता\.|नृसिंहपूर्वतापनीय(?:म्)?)\s*(?<n1>[०-९]{1,2})(?:\s*[।.]\s*(?<n2>[०-९]{1,3})(?:\s*[।.]\s*(?<n3>[०-९]{1,2}))?)?(?:(?<dash>[–-])(?<e1>[०-९]{1,2})(?:\s*[।.]\s*(?<e2>[०-९]{1,3})(?:\s*[।.]\s*(?<e3>[०-९]{1,2}))?)?)?/gu;

// A2) Holé (kontextové) dévanágarí 2-dílné a 3-dílné citace: (२.३२), (३.३–७), (४.४७–४८), (३.३९, ४.२), (मा. का. १.२, १.११), (१.१.१२)
const DEVA_MULTI_RE =
  /(?<![०-९.])(?<a1>[०-९]{1,2})\s*[।.]\s*(?<a2>[०-९]{1,3})(?:\s*[।.]\s*(?<a3>[०-९]{1,2}))?(?![०-९]|\.[०-९])(?:(?<dash>[–-])(?:(?<b1>[०-९]{1,2})\s*[।.]\s*(?<b2>[०-९]{1,3})(?:\s*[।.]\s*(?<b3>[०-९]{1,2}))?(?![०-९]|\.[०-९])|(?<bshort>[०-९]{1,3})(?![०-९]|\.[०-९])))?/gu;

function identifyDevaAbbr(abbr) {
  for (const spec of SCRIPTURE_PATTERNS) {
    if (spec.devaRe.test(abbr)) return spec.id;
  }
  return null;
}

// B) Latinkové/české 3-dílné a 2-dílné citace (s volitelným inline prefixem písma):
//    Např. BG 2.47 | Brahmasútra 3.2.18 | Gauḍapāda-kārikā 2.32 | Upadeśasāhasrī 18.1 | Pañcadaśī 1.1 | Kaṭha-upaniṣad 1.2.18
const LATIN_MULTI_RE =
  /(?:(?<![\p{L}\d])(?<prefix>(?:BG|Bh\.?\s*G\.?|Bhagavadg[íiī]t[áaāěyu]|G[íiī]t[áaāěyu]|Brahmas[ūúu]tr(?:a|y|u|ou|ách|ám|ami|ě|er)?(?:-bh[āáa][ṣšs]y[aiě])?|Br\.\s*S\.|BS|Gau[ḍd]ap[āáa]d(?:a|ov[aěyýu]|īya)[-\s]*k[āáa]rik(?:ou|[aěyu]*)?|M[āáa][ṇn][ḍd][ūúu]k[yj]a[-\s]*k[āáa]rik(?:ou|[aěyu]*)?|GK|Upad[eé][śšs]as[āáa]hasr[īíi][-\s]+Gady(?:a|e|u)|Upad\.\s*Gadya|Upad[eé][śšs]as[āáa]hasr[īíi](?:[-\s]+Pady(?:a|e|u))?|Upad\.\s*(?:Padya)?|Pa[ñn][cč]ada[śšs][īíi]|Pančadaší|Panchadashi|PD|Nai[ṣšs]karmya[-\s]*siddh[ií](?:m|y)?|NS|J[īíi]vanmukti[-\s]*vivek(?:a|y|u|ou|ě)?|JMV|Sanatsuj[āáa]t[īíi]y(?:a|e|u|i|ou)?|Sanatsud[žz][āáa]t[īíi]y(?:a|e|u|i)?|Kena(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Ka[ṭt]h(?:a|o|y)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Pra[śšs]n(?:a|o|y)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Mu[ṇn][ḍd]ak(?:a|o|y)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Mu[ṇn][ḍd]\.\s*(?:Up\.?)?|Taittir[īíi]y(?:a|o|i)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Taitt\.\s*(?:Up\.?)?|Aitarey(?:a|o|i)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|Ait\.\s*(?:Up\.?)?|Ch[āáa]ndogy(?:a|o|i)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|Ch[āáa]nd\.\s*(?:Up\.?)?|B[ṛr]had[āáa]ra[ṇn]y(?:ak(?:a|o|y)|ace)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|B[ṛr]h\.\s*(?:Up\.?)?|[ŚŠS]vet[āáa][śšs]vatar(?:a|o|y|e)?(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|[ŚŠS]vet\.\s*(?:Up\.?)?|[ŚŠS]v\.?\s*U\.?|N[ṛr]si[ṃṁm]ha[-\s]*p[ūúu]rva[-\s]*t[āáa]pan[īíi]y(?:a|o|e)?(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|[-\s]+Up\.?)?|NPTU)[,:\s]+))?(?<![\d.])(?<a1>\d{1,2})\.(?<a2>\d{1,3})(?:\.(?<a3>\d{1,2}))?(?!\d|\.\d)(?:(?<dash>[–-])(?:(?<b1>\d{1,2})\.(?<b2>\d{1,3})(?:\.(?<b3>\d{1,2}))?(?!\d|\.\d)|(?<bshort>\d{1,3})(?!\d|\.\d)))?/gu;

// C) Latinkové/české 1-dílné citace (jen pro 1-dílná písma: Īśāvāsya 1–18, Māṇḍūkya 1–12, Átmabódha 1–68)
//    Vyžadují vždy explicitní předchozí název daného písma těsně před číslem (nebo "mantra X" / "verš X" přímo na stránce toho písma).
const LATIN_SINGLE_RE =
  /(?:(?<![\p{L}\d])(?<prefix>(?:[ĪÍI][śšs][āáa]v[āáa]sy(?:a|o|i|e)?(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?)?|[ĪÍI][śšs]a[-\s]+upani[ṣšs]ad(?:[aěyu]|ou)?|[ĪÍI][śšs]a\s+Up\.?|M[āáa][ṇn][ḍd][ūúu]ky(?:a|o|i)(?:[-\s]*upani[ṣšs]ad(?:[aěyu]|ou)?|\s+Up\.?)?|[ÁAĀ]tmab[óo]dh(?:a|y|ě|u|ou)?|Tattvab[óo]dh(?:a|y|ě|u|ou)?|Viveka[čc][ūúu][ḍd][āáa]ma[ṇn][ií](?:ho|m|u)?|VC|Aparok[ṣšs][āáa]nubh[ūúu]t[ií](?:m|y)?|D[ṛr]g[-\s]*d[ṛr][śšs]ya[-\s]*vivek(?:a|y|u|ou|ě)?|V[āáa]kyasudh[āáa]|DDV|Vi[ṣšs][ṇn]u[-\s]*sahasran[āáa]m(?:a|e|u|y|i|ou)?|VSN|Bhaja[-\s]+Govind(?:am|a|u|y)?|Moha[-\s]*mudgar(?:a|u|e)?|Nirv[āáa][ṇn]a[-\s]*[ṣšs]a[ṭt]k(?:am|a|u|y|ě)?|[ĀÁA]tma[-\s]*[ṣšs]a[ṭt]k(?:am|a|u|y|ě)?|Dak[ṣšs]i[ṇn][āáa]m[ūúu]rti[-\s]*stotr(?:am|a|u|y|ě|e)?|Man[īíi][ṣšs][āáa][-\s]*pa[ñn][cč]ak(?:am|a|u|y|ě)?|Guru[-\s]*a[ṣšs][ṭt]ak(?:am|a|u|y|ě)?|Gurva[ṣšs][ṭt]ak(?:am|a|u|y|ě)?|Brahma[-\s]*j[ñn][āáa]n[āáa]val[īíi][-\s]*m[āáa]l(?:[āáa]|y|e|u)?|Pr[āáa]ta[ḥh][-\s]*smara[ṇn]a(?:[-\s]*stotr(?:am|a|u|y|ě|e)?)?|K[āáa][śšs][īíi][-\s]*pa[ñn][cč]ak(?:am|a|u|y|ě)?|Kanakadh[āáa]r[āáa](?:[-\s]*stotr(?:am|a|u|y|ě|e)?)?|Annap[ūúu]r[ṇn][āáa](?:[-\s]*stotr(?:am|a|u|y|ě|e)?|[-\s]*a[ṣšs][ṭt]ak(?:am|a|u)?)|Da[śšs]a[śšs]lok[īíi]|Nirv[āáa][ṇn]a[-\s]*da[śšs]ak(?:am|a|u)?|K[āáa]la[-\s]*bhairava[-\s]*a[ṣšs][ṭt]ak(?:am|a|u|y|ě)?|K[āáa]labhairav[āáa][ṣšs][ṭt]ak(?:am|a|u)?|[ŚŠS]iva[-\s]*pa[ñn][cč][āáa]k[ṣšs]ara(?:[-\s]*stotr(?:am|a|u|y|ě|e)?)?|Ga[ṅn]g[āáa][-\s]*stotr(?:am|a|u|y|ě|e)?|[ŚŠS]iv[āáa]nanda[-\s]*lahar[īíi]|Saundarya[-\s]*lahar[īíi]|[ĀÁA]nanda[-\s]*lahar[īíi])(?:[,:\s]+(?:mantr[ay]|verš[e]?|oddíl[uy]?|v\.)?|\s+)))(?<num>\d{1,3})(?!\d|\.\d)(?:(?<dash>[–-])(?<num2>\d{1,3})(?!\d|\.\d))?/gu;

// D) Jednoduché číslo za <em>Īśāvāsya-upaniṣad</em> 1 nebo (mantra 6) na stránce 1-dílného písma
const SIBLING_SINGLE_RE = /(?<![\d.])(?<num>\d{1,3})(?!\d|\.\d)(?:(?<dash>[–-])(?<num2>\d{1,3})(?!\d|\.\d))?/gu;

function identifyLatinPrefix(prefixText) {
  for (const spec of SCRIPTURE_PATTERNS) {
    if (spec.latinRe.test(prefixText)) return spec.id;
  }
  return null;
}

function transformTextValue(text, blockPrefixText, pageContext, registry) {
  const matches = [];
  const overlaps = (s, e) => matches.some((m) => s < m.end && e > m.start);

  // 1) Dévanágarí citace (všechna písma)
  DEVA_CITE_RE.lastIndex = 0;
  let dm;
  while ((dm = DEVA_CITE_RE.exec(text)) !== null) {
    const g = dm.groups;
    const scId = identifyDevaAbbr(g.abbr);
    if (!scId || scId === '__other__') continue;
    const store = registry[scId];
    if (!store || store.index.size === 0) continue;

    const parts = [g.n1, g.n2, g.n3].filter(Boolean).map((x) => String(Number(devaToArabic(x))));
    const key = parts.join('.');
    const isShortAnuvaka = store.arity === 3 && parts.length === 2 && store.index.has(`${key}.1`);
    if (parts.length !== store.arity && !isShortAnuvaka) continue;
    const entry = store.index.get(isShortAnuvaka ? `${key}.1` : key);
    if (!entry) continue;

    let rangeEndLast = null;
    if (g.dash && g.e1 && !g.e2) {
      const endN = Number(devaToArabic(g.e1));
      rangeEndLast = isShortAnuvaka
        ? store.index.has(`${parts[0]}.${endN}.1`)
          ? endN
          : null
        : lookupRangeEnd(store, key, endN);
    }

    matches.push({
      start: dm.index,
      end: dm.index + dm[0].length,
      nodes: [makeRefAnchor(dm[0], entry, rangeEndLast)],
    });
  }

  // 1b) Kontextové dévanágarí 2-dílné a 3-dílné citace (např. (२.३२), (३.३–७), (४.४७–४८), (३.३९, ४.२), (मा. का. १.२, १.११), (१.१.१२))
  DEVA_MULTI_RE.lastIndex = 0;
  let dmm;
  while ((dmm = DEVA_MULTI_RE.exec(text)) !== null) {
    const matchStart = dmm.index;
    const matchEnd = dmm.index + dmm[0].length;
    if (overlaps(matchStart, matchEnd)) continue;

    const g = dmm.groups;
    const arity = g.a3 ? 3 : 2;
    const n1 = Number(devaToArabic(g.a1));
    const n2 = Number(devaToArabic(g.a2));
    const n3 = g.a3 ? Number(devaToArabic(g.a3)) : null;
    const key1 = n3 !== null ? `${n1}.${n2}.${n3}` : `${n1}.${n2}`;

    const precedingAll = blockPrefixText + text.slice(0, matchStart);
    let targetId = null;
    let isExplicit = false;

    const closest = findClosestScriptureBefore(precedingAll, 'deva');
    if (closest) {
      const closestStore = registry[closest.id];
      if (closest.id === '__other__') {
        targetId = '__other__';
        isExplicit = true;
      } else if (
        closestStore &&
        (closestStore.arity === arity || (closestStore.arity === 3 && arity === 2 && closestStore.index.has(`${key1}.1`)))
      ) {
        if (closest.distance <= 80) {
          targetId = closest.id;
          isExplicit = true;
        }
      } else if (closest.distance <= 20) {
        targetId = '__other__';
        isExplicit = true;
      }
    }

    if (!isExplicit) {
      const fallbackCtx = pageContext === 'mandukya' && arity === 2 ? 'gaudapada' : pageContext;
      if (
        fallbackCtx &&
        registry[fallbackCtx] &&
        (registry[fallbackCtx].arity === arity ||
          (registry[fallbackCtx].arity === 3 && arity === 2 && registry[fallbackCtx].index.has(`${key1}.1`)))
      ) {
        targetId = fallbackCtx;
      } else {
        continue;
      }
    }

    if (!targetId || targetId === '__other__') continue;
    const store = registry[targetId];
    const isShortAnuvaka = store && store.arity === 3 && arity === 2 && store.index.has(`${key1}.1`);
    if (!store || (store.arity !== arity && !isShortAnuvaka) || store.index.size === 0) continue;

    const entry1 = store.index.get(isShortAnuvaka ? `${key1}.1` : key1);
    if (!entry1) continue;

    const nodes = [];
    const ref1Text = g.a3 ? `${g.a1}.${g.a2}.${g.a3}` : `${g.a1}.${g.a2}`;

    if (g.dash && g.b1 && g.b2) {
      const bn1 = Number(devaToArabic(g.b1));
      const bn2 = Number(devaToArabic(g.b2));
      const bn3 = g.b3 ? Number(devaToArabic(g.b3)) : null;
      const key2Raw = bn3 !== null ? `${bn1}.${bn2}.${bn3}` : `${bn1}.${bn2}`;
      const key2 = isShortAnuvaka && bn3 === null ? `${key2Raw}.1` : key2Raw;
      const ref2Text = g.b3 ? `${g.b1}.${g.b2}.${g.b3}` : `${g.b1}.${g.b2}`;
      const entry2 = store.index.get(key2);
      nodes.push(makeRefAnchor(ref1Text, entry1));
      nodes.push({ type: 'text', value: g.dash });
      if (entry2) {
        nodes.push(makeRefAnchor(ref2Text, entry2));
      } else {
        nodes.push({ type: 'text', value: ref2Text });
      }
    } else if (g.dash && g.bshort) {
      const endNum = isShortAnuvaka
        ? store.index.has(`${n1}.${Number(devaToArabic(g.bshort))}.1`)
          ? Number(devaToArabic(g.bshort))
          : null
        : lookupRangeEnd(store, key1, Number(devaToArabic(g.bshort)));
      if (endNum !== null) {
        nodes.push(makeRefAnchor(dmm[0], entry1, endNum));
      } else {
        nodes.push(makeRefAnchor(ref1Text, entry1));
        nodes.push({ type: 'text', value: `${g.dash}${g.bshort}` });
      }
    } else {
      nodes.push(makeRefAnchor(dmm[0], entry1));
    }

    matches.push({ start: matchStart, end: matchEnd, nodes });
  }

  // 2) Latinkové/české 2-dílné a 3-dílné citace (Bhagavadgítá, Brahmasútra, Kena, Kaṭha, Praśna, ...)
  LATIN_MULTI_RE.lastIndex = 0;
  let lm;
  while ((lm = LATIN_MULTI_RE.exec(text)) !== null) {
    const matchStart = lm.index;
    const matchEnd = lm.index + lm[0].length;
    if (overlaps(matchStart, matchEnd)) continue;

    const g = lm.groups;
    const arity = g.a3 ? 3 : 2;
    const key1 = g.a3
      ? `${Number(g.a1)}.${Number(g.a2)}.${Number(g.a3)}`
      : `${Number(g.a1)}.${Number(g.a2)}`;

    const precedingAll = blockPrefixText + text.slice(0, matchStart);
    let targetId = null;
    let isExplicit = false;

    if (g.prefix) {
      targetId = identifyLatinPrefix(g.prefix);
      isExplicit = true;
    } else {
      const closest = findClosestScriptureBefore(precedingAll, 'latin');
      if (closest) {
        // Explicitní písmo v aktuální větě / před závorkou (včetně přes <em>...</em>)
        const closestStore = registry[closest.id];
        if (closest.id === '__other__') {
          targetId = '__other__';
          isExplicit = true;
        } else if (closestStore && (closestStore.arity === arity || (closestStore.arity === 3 && arity === 2 && closestStore.index.has(`${key1}.1`)))) {
          // Přijmeme, pokud mezi názvem písma a číslem není nesouvisející text delší než 45 znaků
          if (closest.distance <= 45) {
            targetId = closest.id;
            isExplicit = true;
          }
        } else if (closest.distance <= 14) {
          // Těsně před číslem je jiné písmo odlišné arity -> nesmí spadnout do kontextu stránky
          targetId = '__other__';
          isExplicit = true;
        }
      }
    }

    if (!isExplicit) {
      // Kontextový odkaz podle aktuální stránky (např. holé 3.2.18 na stránce Brahmasúter nebo 2.47 v Gítě)
      const fallbackCtx = pageContext === 'mandukya' && arity === 2 ? 'gaudapada' : pageContext;
      if (
        fallbackCtx &&
        registry[fallbackCtx] &&
        (registry[fallbackCtx].arity === arity ||
          (registry[fallbackCtx].arity === 3 && arity === 2 && registry[fallbackCtx].index.has(`${key1}.1`)))
      ) {
        targetId = fallbackCtx;
      } else {
        continue;
      }
    }

    if (!targetId || targetId === '__other__') continue;
    const store = registry[targetId];
    const isShortAnuvaka = store && store.arity === 3 && arity === 2 && store.index.has(`${key1}.1`);
    if (!store || (store.arity !== arity && !isShortAnuvaka) || store.index.size === 0) continue;

    const entry1 = store.index.get(isShortAnuvaka ? `${key1}.1` : key1);
    if (!entry1) continue;

    const nodes = [];
    const prefixStr = g.prefix || '';
    const ref1Text = g.a3 ? `${g.a1}.${g.a2}.${g.a3}` : `${g.a1}.${g.a2}`;

    if (g.dash && g.b1 && g.b2) {
      const key2Raw = g.b3
        ? `${Number(g.b1)}.${Number(g.b2)}.${Number(g.b3)}`
        : `${Number(g.b1)}.${Number(g.b2)}`;
      const key2 = isShortAnuvaka && !g.b3 ? `${key2Raw}.1` : key2Raw;
      const ref2Text = g.b3 ? `${g.b1}.${g.b2}.${g.b3}` : `${g.b1}.${g.b2}`;
      const entry2 = store.index.get(key2);
      nodes.push(makeRefAnchor(`${prefixStr}${ref1Text}`, entry1));
      nodes.push({ type: 'text', value: g.dash });
      if (entry2) {
        nodes.push(makeRefAnchor(ref2Text, entry2));
      } else {
        nodes.push({ type: 'text', value: ref2Text });
      }
    } else if (g.dash && g.bshort) {
      const endNum = isShortAnuvaka
        ? store.index.has(`${Number(g.a1)}.${Number(g.bshort)}.1`)
          ? Number(g.bshort)
          : null
        : lookupRangeEnd(store, key1, Number(g.bshort));
      if (endNum !== null) {
        nodes.push(makeRefAnchor(lm[0], entry1, endNum));
      } else {
        nodes.push(makeRefAnchor(`${prefixStr}${ref1Text}`, entry1));
        nodes.push({ type: 'text', value: `${g.dash}${g.bshort}` });
      }
    } else {
      nodes.push(makeRefAnchor(lm[0], entry1));
    }

    matches.push({ start: matchStart, end: matchEnd, nodes });
  }

  // 3) Latinkové/české 1-dílné citace s inline prefixem (Īśāvāsya 1, Átmabódha 12, Māṇḍūkya 7)
  LATIN_SINGLE_RE.lastIndex = 0;
  let sm;
  while ((sm = LATIN_SINGLE_RE.exec(text)) !== null) {
    const matchStart = sm.index;
    const matchEnd = sm.index + sm[0].length;
    if (overlaps(matchStart, matchEnd)) continue;

    const after = text.slice(matchEnd);
    if (NON_REF_AFTER_SINGLE_RE.test(after)) continue;

    const g = sm.groups;
    const scId = identifyLatinPrefix(g.prefix);
    if (!scId || scId === '__other__') continue;
    const store = registry[scId];
    if (!store || store.arity !== 1 || store.index.size === 0) continue;

    const key = String(Number(g.num));
    const entry = store.index.get(key);
    if (!entry) continue;

    let rangeEnd = null;
    if (g.dash && g.num2) {
      rangeEnd = lookupRangeEnd(store, key, Number(g.num2));
    }
    matches.push({
      start: matchStart,
      end: matchEnd,
      nodes: [makeRefAnchor(sm[0], entry, rangeEnd)],
    });
  }

  // 4) 1-dílné citace hned za <em>Īśāvāsya-upaniṣad</em> (1) nebo "mantra 7" / "verš 12" na stránce 1-dílného písma
  SIBLING_SINGLE_RE.lastIndex = 0;
  let ssm;
  while ((ssm = SIBLING_SINGLE_RE.exec(text)) !== null) {
    const matchStart = ssm.index;
    const matchEnd = ssm.index + ssm[0].length;
    if (overlaps(matchStart, matchEnd)) continue;

    const after = text.slice(matchEnd);
    if (NON_REF_AFTER_SINGLE_RE.test(after)) continue;

    const precedingAll = blockPrefixText + text.slice(0, matchStart);
    const closest = findClosestScriptureBefore(precedingAll, 'latin');

    let targetStore = null;
    if (closest && closest.id !== '__other__') {
      const store = registry[closest.id];
      if (
        store &&
        store.arity === 1 &&
        store.index.size > 0 &&
        /^[\s,:(]*(?:mantr(?:a|y|u|ě|ou|ách|ami)\s+|verš(?:e|i|ů|ích|em)?\s+|oddíl(?:u|y|ů|ech|em)?\s+)?$/iu.test(closest.afterText)
      ) {
        targetStore = store;
      }
    }

    // Kontextový odkaz na 1-dílné stránce (Īśāvāsya, Māṇḍūkya, Átmabódha, Tattvabódha) při explicitním "mantra X" / "verš X" / "oddíl X"
    if (!targetStore && pageContext && registry[pageContext]?.arity === 1 && registry[pageContext].index.size > 0) {
      const blockedByOther = closest && closest.id !== pageContext && closest.distance <= 35;
      if (
        !blockedByOther &&
        /(?:^|[\s(,;:])(?:mantr(?:a|y|u|ě|ou|ách|ami)|verš(?:e|i|ů|ích|em)?|oddíl(?:u|y|ů|ech|em)?)\s+$/iu.test(precedingAll.slice(-40))
      ) {
        targetStore = registry[pageContext];
      }
    }

    if (!targetStore) continue;

    const key = String(Number(ssm.groups.num));
    const entry = targetStore.index.get(key);
    if (!entry) continue;

    let rangeEnd = null;
    if (ssm.groups.dash && ssm.groups.num2) {
      rangeEnd = lookupRangeEnd(targetStore, key, Number(ssm.groups.num2));
    }
    matches.push({
      start: matchStart,
      end: matchEnd,
      nodes: [makeRefAnchor(ssm[0], entry, rangeEnd)],
    });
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

function isAboutMethodologyPage(fileURL) {
  if (!fileURL) return false;
  let fsPath = '';
  try {
    fsPath = fileURLToPath(fileURL);
  } catch {
    fsPath = String(fileURL);
  }
  return /\/o-projektu\.mdx?$/i.test(fsPath.split(path.sep).join('/'));
}

const FORMAT4_BRAND_RE = /\bFORM[ÁA]T(?:U|EM|Y)?\s+4\b/gu;

function linkFormat4Nodes(nodes) {
  const result = [];
  let changed = false;
  for (const item of nodes) {
    if (item.type !== 'text' || !FORMAT4_BRAND_RE.test(item.value)) {
      FORMAT4_BRAND_RE.lastIndex = 0;
      result.push(item);
      continue;
    }
    FORMAT4_BRAND_RE.lastIndex = 0;
    const val = item.value;
    let cursor = 0;
    let m;
    while ((m = FORMAT4_BRAND_RE.exec(val)) !== null) {
      if (m.index > cursor) {
        result.push({ type: 'text', value: val.slice(cursor, m.index) });
      }
      result.push({
        type: 'element',
        tagName: 'a',
        properties: {
          href: '/o-projektu/#format4-heading',
          class: 'format4-pill format4-link',
          title: 'Co znamená FORMÁT 4? Přejít na vysvětlení metodiky na stránce O projektu',
        },
        children: [{ type: 'text', value: m[0] }],
      });
      cursor = m.index + m[0].length;
      changed = true;
    }
    if (cursor < val.length) {
      result.push({ type: 'text', value: val.slice(cursor) });
    }
  }
  return changed ? result : null;
}

function isInsideLinkOrHeading(node, ctx) {
  let cur = node;
  while (cur) {
    const parent = ctx.parent(cur);
    if (!parent) break;
    const tag = getTagName(parent);
    if (tag && SKIP_TAGS.has(tag)) return true;
    cur = parent;
  }
  return false;
}

/**
 * Sätteri HAST plugin pro automatické vzájemné prolinkování všech písem
 * a značky FORMÁT 4 na celém webu sankara.cz.
 */
export function satteriScriptureLinksPlugin() {
  const registry = getScriptureRegistry();

  return ({ fileURL }) => {
    const pageContext = detectPageContext(fileURL);
    const isMethodologyPage = isAboutMethodologyPage(fileURL);

    return {
      name: 'sankara-scripture-links',
      text(node, ctx) {
        const value = node.value;
        if (!value) return;

        const hasDigits = /\d/.test(value) || /[०-९]/.test(value);
        if (!hasDigits) return;

        const { skip, precedingText } = inspectAncestorsAndPrecedingText(node, ctx);
        let nodes = null;

        if (!skip) {
          nodes = transformTextValue(value, precedingText, pageContext, registry);
        }

        // Prolinkování značky FORMÁT 4 na všech stránkách kromě samotné stránky O projektu a metodice
        if (!isMethodologyPage && !isInsideLinkOrHeading(node, ctx)) {
          const base = nodes || [{ type: 'text', value }];
          const withFormat4 = linkFormat4Nodes(base);
          if (withFormat4) {
            nodes = withFormat4;
          }
        }

        if (nodes) {
          ctx.replaceNode(node, nodes);
        }
      },
    };
  };
}

/**
 * Astro integrace: zaregistruje plugin do výchozího Sätteri procesoru Astro 7.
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
