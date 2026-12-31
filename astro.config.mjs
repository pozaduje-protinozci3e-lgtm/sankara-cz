import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import scriptureLinksIntegration from './src/plugins/scripture-links.mjs';
import seoJsonLdIntegration from './src/plugins/seo-jsonld.mjs';
import etymologyIndexIntegration from './src/plugins/etymology-index.mjs';

export default defineConfig({
  site: 'https://sankara.cz',
  integrations: [
    starlight({
      title: 'Ádi Šankaráčárja · sankara.cz',
      favicon: '/favicon.svg',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Čeština',
          lang: 'cs',
        },
      },
      head: [
        {
          tag: 'link',
          attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg?v=2' },
        },
        {
          tag: 'link',
          attrs: { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png?v=2' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image', content: 'https://sankara.cz/images/og-sankara.png' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:width', content: '1200' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:height', content: '630' },
        },
        {
          tag: 'meta',
          attrs: { property: 'og:image:alt', content: 'Ádi Šankaráčárja — Esence advaita-védánty | sankara.cz' },
        },
        {
          tag: 'meta',
          attrs: { name: 'twitter:image', content: 'https://sankara.cz/images/og-sankara.png' },
        },
        {
          tag: 'meta',
          attrs: { name: 'theme-color', content: '#7c3f1d' },
        },
        {
          tag: 'link',
          attrs: { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'preconnect',
            href: 'https://fonts.gstatic.com',
            crossorigin: '',
          },
        },
        {
          tag: 'link',
          attrs: {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700&family=Noto+Serif+Devanagari:wght@400;600;700&family=Noto+Serif:ital,wght@0,400;0,600;0,700;1,400;1,600&display=swap',
          },
        },
        {
          tag: 'script',
          content: `
            document.addEventListener('DOMContentLoaded', () => {
              const topList = document.querySelector('#starlight__sidebar ul.top-level');
              if (topList) {
                const isAlwaysOpen = (d) => d.querySelector(':scope > summary')?.textContent?.trim() === 'Studijní cesty';

                // 1. Po načtení stránky ponechat rozbalenou větev aktuálně otevřeného díla + stabilně otevřené Studijní cesty
                const allDetails = topList.querySelectorAll('details');
                allDetails.forEach((d) => {
                  d.open = isAlwaysOpen(d) || Boolean(d.querySelector('a[aria-current="page"]'));
                });

                // 2. Harmonika: rozbalení jednoho díla (nebo kapitoly) na stejné úrovni zavře ostatní sourozence (kromě Studijních cest)
                topList.addEventListener('toggle', (event) => {
                  const target = event.target;
                  if (!(target instanceof HTMLDetailsElement) || !target.open) return;
                  if (isAlwaysOpen(target)) return;
                  const parentList = target.closest('ul');
                  if (!parentList) return;
                  Array.from(parentList.children).forEach((li) => {
                    const sib = li.querySelector(':scope > details');
                    if (sib && sib !== target && sib.open && !isAlwaysOpen(sib)) {
                      sib.open = false;
                    }
                  });
                }, true);
              }

              // 3. Tichá lokální záložka „Pokračovat ve čtení“ (uloženo výhradně v prohlížeči čtenáře)
              try {
                const path = window.location.pathname;
                const skip = ['/pdf-soubory/', '/o-projektu/', '/sdilejte/', '/kontakty/', '/ochrana-soukromi/', '/404/'];
                if (path && path !== '/' && !skip.some((p) => path.startsWith(p))) {
                  const h1 = document.querySelector('h1#_top');
                  const title = h1 ? h1.textContent.trim() : document.title.replace(/\\s*\\|\\s*Ádi Šankaráčárja.*$/, '').trim();
                  const activeLink = topList ? topList.querySelector('a[aria-current="page"]') : null;
                  const topDetails = activeLink ? activeLink.closest('ul.top-level > li')?.querySelector(':scope > details > summary') : null;
                  const section = topDetails ? topDetails.textContent.trim() : '';
                  if (title) {
                    localStorage.setItem('sankara-last-read-v1', JSON.stringify({
                      url: path,
                      title,
                      section,
                      ts: Date.now(),
                    }));
                  }
                }
              } catch {}

              // 4. Čtenářský komfort: velikost písma (A− / A / A+) a soukromé oblíbené verše (localStorage)
              try {
                const SCALE_KEY = 'sankara-font-scale-v1';
                const FAV_KEY = 'sankara-favorites-v1';
                const SCALES = [0.88, 1, 1.14, 1.28, 1.42];
                const contentEl = document.querySelector('.sl-markdown-content');
                const path = window.location.pathname;
                const skipBar = ['/pdf-soubory/', '/sdilejte/', '/kontakty/', '/ochrana-soukromi/', '/404/'];

                let currentScale = Number(localStorage.getItem(SCALE_KEY) || '1');
                if (!SCALES.includes(currentScale)) currentScale = 1;
                document.documentElement.style.setProperty('--sankara-font-scale', String(currentScale));

                const loadFavs = () => {
                  try {
                    const arr = JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
                    return Array.isArray(arr) ? arr : [];
                  } catch { return []; }
                };
                const saveFavs = (arr) => {
                  try { localStorage.setItem(FAV_KEY, JSON.stringify(arr)); } catch {}
                };

                // Ovládání velikosti písma vždy po ruce v horní pevné liště (vedle přepínače motivu i na mobilu)
                const createFontGroup = (extraClass) => {
                  const wrap = document.createElement('div');
                  wrap.className = 'header-font-controls ' + extraClass;
                  wrap.setAttribute('data-pagefind-ignore', '');
                  wrap.setAttribute('aria-label', 'Velikost písma pro čtení');
                  wrap.innerHTML =
                    '<button type="button" class="rcb-btn" data-font-step="-1" title="Zmenšit písmo">A−</button>' +
                    '<button type="button" class="rcb-btn rcb-pct" data-font-reset="1" title="Výchozí velikost písma (100 %)">100 %</button>' +
                    '<button type="button" class="rcb-btn" data-font-step="1" title="Zvětšit písmo">A+</button>';
                  return wrap;
                };

                const EN_NATIVE_MAP = {
                  '/': '/en/',
                  '/advaita-vedanta/': '/en/advaita-vedanta/',
                  '/adi-sankaracarja/': '/en/adi-sankaracarja/',
                  '/klenoty-vedanty/': '/en/jewels-of-vedanta/',
                  '/mapa-vedomi/': '/en/map-of-consciousness/',
                  '/tattvabodha/': '/en/tattvabodha/',
                };
                const isTranslatedHost = window.location.hostname.endsWith('.translate.goog');

                const createLangPill = (extraClass) => {
                  const curPath = window.location.pathname || '/';
                  const curHash = window.location.hash || '';
                  if (isTranslatedHost) {
                    const a = document.createElement('a');
                    a.className = 'sl-lang-pill ' + extraClass;
                    a.href = 'https://sankara.cz' + curPath + curHash;
                    a.title = 'Zpět na český originál (sankara.cz)';
                    a.setAttribute('data-pagefind-ignore', '');
                    a.textContent = 'CZ';
                    return a;
                  }
                  if (EN_NATIVE_MAP[curPath]) {
                    const a = document.createElement('a');
                    a.className = 'sl-lang-pill ' + extraClass;
                    a.href = EN_NATIVE_MAP[curPath];
                    a.hreflang = 'en';
                    a.lang = 'en';
                    a.title = 'English version';
                    a.setAttribute('data-pagefind-ignore', '');
                    a.textContent = 'EN';
                    return a;
                  }

                  const wrap = document.createElement('div');
                  wrap.className = 'sl-lang-wrap ' + extraClass;
                  wrap.setAttribute('data-pagefind-ignore', '');

                  const translateUrl =
                    'https://sankara-cz.translate.goog' +
                    curPath +
                    '?_x_tr_sl=cs&_x_tr_tl=en&_x_tr_hl=en' +
                    curHash;

                  wrap.innerHTML =
                    '<button type="button" class="sl-lang-pill" aria-haspopup="menu" aria-expanded="false" title="English version / Translate this page">' +
                      'EN <span class="sl-lang-caret" aria-hidden="true">▾</span>' +
                    '</button>' +
                    '<div class="sl-lang-menu" role="menu" hidden>' +
                      '<a class="sl-lang-opt" role="menuitem" href="' + translateUrl + '" rel="nofollow noopener">' +
                        '<span class="sl-lo-title">Přeložit tuto stránku (EN)</span>' +
                        '<span class="sl-lo-sub">Read this page in English · Sanskrit protected</span>' +
                      '</a>' +
                      '<a class="sl-lang-opt" role="menuitem" href="/en/" hreflang="en" lang="en">' +
                        '<span class="sl-lo-title">English Overview (/en/)</span>' +
                        '<span class="sl-lo-sub">Úvodní přehled knihovny v angličtině</span>' +
                      '</a>' +
                    '</div>';

                  const btn = wrap.querySelector('button.sl-lang-pill');
                  const menu = wrap.querySelector('.sl-lang-menu');
                  const close = () => {
                    menu.hidden = true;
                    btn.setAttribute('aria-expanded', 'false');
                  };
                  btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const willOpen = menu.hidden;
                    document.querySelectorAll('.sl-lang-menu').forEach((m) => { m.hidden = true; });
                    menu.hidden = !willOpen;
                    btn.setAttribute('aria-expanded', String(willOpen));
                  });
                  document.addEventListener('click', (e) => {
                    if (!wrap.contains(e.target)) close();
                  });
                  document.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') close();
                  });
                  return wrap;
                };

                const rightGroup = document.querySelector('header.header .right-group');
                if (rightGroup) {
                  rightGroup.insertBefore(createLangPill('hfc-desktop'), rightGroup.firstChild);
                  rightGroup.insertBefore(createFontGroup('hfc-desktop'), rightGroup.firstChild);
                }
                const searchWrap = document.querySelector('header.header site-search')?.parentElement;
                if (searchWrap) {
                  searchWrap.appendChild(createFontGroup('hfc-mobile'));
                  searchWrap.appendChild(createLangPill('hfc-mobile'));
                }

                const syncFontUI = () => {
                  document.documentElement.style.setProperty('--sankara-font-scale', String(currentScale));
                  document.querySelectorAll('.header-font-controls .rcb-pct').forEach((btn) => {
                    btn.textContent = Math.round(currentScale * 100) + ' %';
                    btn.classList.toggle('is-active', currentScale !== 1);
                  });
                };
                syncFontUI();

                document.querySelectorAll('.header-font-controls [data-font-step]').forEach((b) => {
                  b.addEventListener('click', () => {
                    const delta = Number(b.getAttribute('data-font-step'));
                    const idx = Math.max(0, Math.min(SCALES.length - 1, SCALES.indexOf(currentScale) + delta));
                    currentScale = SCALES[idx];
                    syncFontUI();
                    try { localStorage.setItem(SCALE_KEY, String(currentScale)); } catch {}
                  });
                });

                document.querySelectorAll('.header-font-controls [data-font-reset]').forEach((b) => {
                  b.addEventListener('click', () => {
                    currentScale = 1;
                    syncFontUI();
                    try { localStorage.setItem(SCALE_KEY, '1'); } catch {}
                  });
                });

                if (contentEl && !skipBar.some((p) => path.startsWith(p))) {
                  const activeLink = topList ? topList.querySelector('a[aria-current="page"]') : null;
                  const topDetails = activeLink ? activeLink.closest('ul.top-level > li')?.querySelector(':scope > details > summary') : null;
                  const sectionName = topDetails ? topDetails.textContent.trim() : 'Knihovna sankara.cz';
                  const h1El = document.querySelector('h1#_top');
                  const pageTitle = h1El ? h1El.textContent.trim() : document.title.replace(/\\s*\\|\\s*Ádi Šankaráčárja.*$/, '').trim();

                  const bar = document.createElement('div');
                  bar.className = 'reading-comfort-bar';
                  bar.setAttribute('data-pagefind-ignore', '');
                  bar.innerHTML =
                    '<div class="rcb-hint">' +
                      '<strong>Osobní záložky:</strong> Kliknutím na <strong>☆</strong> u libovolného verše (nebo vpravo na celou stranu) si místo uložíte do soukromého sešitu <em>Oblíbených</em> — čistě ve vašem prohlížeči.' +
                    '</div>' +
                    '<div class="rcb-group">' +
                      '<button type="button" class="rcb-btn" id="rcb-save-page" title="Uložit tuto stránku do oblíbených">☆ Uložit stránku</button>' +
                      '<a class="rcb-fav-link" href="/oblibene/">★ Oblíbené (<span id="rcb-fav-count">0</span>)</a>' +
                    '</div>';

                  const banner = contentEl.querySelector('.pdf-edition-banner');
                  if (banner && banner.parentNode === contentEl) {
                    banner.insertAdjacentElement('afterend', bar);
                  } else {
                    contentEl.insertAdjacentElement('afterbegin', bar);
                  }

                  const countSpan = bar.querySelector('#rcb-fav-count');
                  const savePageBtn = bar.querySelector('#rcb-save-page');

                  const syncFavUI = () => {
                    const favs = loadFavs();
                    if (countSpan) countSpan.textContent = String(favs.length);
                    if (savePageBtn) {
                      const saved = favs.some((f) => f.url === path);
                      savePageBtn.textContent = saved ? '★ Uloženo' : '☆ Uložit stránku';
                      savePageBtn.classList.toggle('is-active', saved);
                    }
                    contentEl.querySelectorAll('.verse-fav-btn').forEach((btn) => {
                      const u = btn.getAttribute('data-fav-url');
                      const saved = favs.some((f) => f.url === u);
                      btn.textContent = saved ? '★' : '☆';
                      btn.classList.toggle('is-saved', saved);
                      btn.setAttribute('title', saved ? 'Odebrat z oblíbených veršů' : 'Uložit tento verš do oblíbených');
                    });
                  };

                  const toggleFav = (url, title, excerpt) => {
                    const favs = loadFavs();
                    const idx = favs.findIndex((f) => f.url === url);
                    if (idx >= 0) favs.splice(idx, 1);
                    else favs.unshift({ url, title, section: sectionName, excerpt: excerpt || '', note: '', ts: Date.now() });
                    saveFavs(favs);
                    syncFavUI();
                  };

                  savePageBtn?.addEventListener('click', () => {
                    toggleFav(path, pageTitle, '');
                  });

                  // Jemná hvězdička u nadpisů veršů (h2 s id)
                  contentEl.querySelectorAll('h2[id]').forEach((h2) => {
                    const id = h2.getAttribute('id');
                    if (!id) return;
                    const headingText = h2.textContent.trim();
                    const favUrl = path + '#' + id;
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'verse-fav-btn';
                    btn.setAttribute('data-fav-url', favUrl);
                    btn.setAttribute('data-pagefind-ignore', '');
                    btn.setAttribute('aria-label', 'Uložit do oblíbených: ' + headingText);
                    btn.textContent = '☆';
                    btn.addEventListener('click', (ev) => {
                      ev.preventDefault();
                      ev.stopPropagation();
                      toggleFav(favUrl, headingText, '');
                    });
                    h2.appendChild(btn);
                  });

                  syncFavUI();
                }

                // 5. Tradiční sanskrtská recitace Bhagavadgíty (Svámí Dajánanda Sarasvatí) a Māṇḍūkya-upaniṣady + Gauḍapāda-kāriky (Svámí Paramárthánanda)
                {
                  const GITA_AUDIO = {
                    '00': { id: '0f2AMcWnyGI', label: 'Celá Bhagavadgítá (všech 18 kapitol)', dur: 'kompletní recitace' },
                    '01': { id: 'a_No2Jusk-I', label: '1. kapitola Bhagavadgíty (Viṣādayoga)', dur: '9:50' },
                    '02': { id: 'e3XtMga-_9U', label: '2. kapitola Bhagavadgíty (Sāṅkhyayoga)', dur: '14:41' },
                    '03': { id: 'st6IK2Lr-Zk', label: '3. kapitola Bhagavadgíty (Karmayoga)', dur: '8:35' },
                    '04': { id: 'u0EUgRP6Unw', label: '4. kapitola Bhagavadgíty (Jñānakarmasaṃnyāsayoga)', dur: '9:08' },
                    '05': { id: 'bMPyPqIKj8Y', label: '5. kapitola Bhagavadgíty (Karmasaṃnyāsayoga)', dur: '6:19' },
                    '06': { id: 'WfvxwsdaU-g', label: '6. kapitola Bhagavadgíty (Dhyānayoga)', dur: '9:36' },
                    '07': { id: 'ULQlqowVgVk', label: '7. kapitola Bhagavadgíty (Jñānavijñānayoga)', dur: '5:49' },
                    '08': { id: '6zYNrBZmo-c', label: '8. kapitola Bhagavadgíty (Akṣarabrahmayoga)', dur: '5:30' },
                    '09': { id: 'pmqSnC9nVbw', label: '9. kapitola Bhagavadgíty (Rājavidyāyoga)', dur: '6:46' },
                    '10': { id: 'fL8NH2W75tg', label: '10. kapitola Bhagavadgíty (Vibhūtiyoga)', dur: '8:12' },
                    '11': { id: '1FNlUt09K3o', label: '11. kapitola Bhagavadgíty (Viśvarūpadarśanayoga)', dur: '12:42' },
                    '12': { id: 'gugvuUeQ4Qw', label: '12. kapitola Bhagavadgíty (Bhaktiyoga)', dur: '4:01' },
                    '13': { id: 'ZPm7KPIUSyw', label: '13. kapitola Bhagavadgíty (Kṣetrakṣetrajñayoga)', dur: '6:12' },
                    '14': { id: 'b8KBQrOd55U', label: '14. kapitola Bhagavadgíty (Guṇatrayavibhāgayoga)', dur: '6:10' },
                    '15': { id: 'heIwV-gVMHY', label: '15. kapitola Bhagavadgíty (Puruṣottamayoga)', dur: '4:22' },
                    '16': { id: 'dXHFacQHFNk', label: '16. kapitola Bhagavadgíty (Daivāsurasampadyoga)', dur: '4:57' },
                    '17': { id: 'R7PRhHEqwWo', label: '17. kapitola Bhagavadgíty (Śraddhātrayavibhāgayoga)', dur: '5:46' },
                    '18': { id: '2Gg985bs4LE', label: '18. kapitola Bhagavadgíty (Mokṣasaṃnyāsayoga)', dur: '17:10' },
                  };
                  const MANDUKYA_AUDIO = {
                    'mandukya-up': {
                      id: 'fWuKTnPDgNA',
                      label: 'Māṇḍūkya-upaniṣad (Śānti-pāṭha a všech 12 manter)',
                      dur: '5:12',
                      eyebrow: 'Védská recitace · Atharvaveda (12 manter)',
                      voice: 'Hlas: <strong>Svámí Paramárthánanda</strong> · Divyanadam (linie Svámího Dajánandy Sarasvatího)',
                      ytUrl: 'https://www.youtube.com/watch?v=fWuKTnPDgNA',
                      partWord: 'Māṇḍūkya-upaniṣady',
                      leaveWord: 'Māṇḍūkya-upaniṣadu',
                    },
                    'mandukya-karika': {
                      id: 'dnzImCUoSbo',
                      label: 'Gauḍapāda-kārikā — všechny 4 kapitoly (215 kārik)',
                      dur: '47:56',
                      eyebrow: 'Sanskrtská recitace · metrum anuṣṭubh (všechny 4 prakaraṇy)',
                      voice: 'Hlas: <strong>Svámí Paramárthánanda</strong> · Divyanadam (linie Svámího Dajánandy Sarasvatího)',
                      ytUrl: 'https://www.youtube.com/watch?v=dnzImCUoSbo',
                      partWord: 'Gauḍapāda-kāriky',
                      leaveWord: 'Gauḍapāda-kāriku',
                    },
                  };
                  const STOTRA_AUDIO = {
                    'bhaja-govindam': {
                      id: 'uW7CVOn_ACc',
                      label: 'Bhaja Govindam (Moha-mudgara) — kompletní zpívaná stotra (31 veršů)',
                      dur: '21:45',
                      eyebrow: 'Zhudebněná stotra · klasický karnátický zpěv (film Ádi Šankaráčárja 1983)',
                      voice: 'Zpěv a hudba: <strong>Dr. M. Balamuralikrishna</strong> · autor hudby k sanskrtskému filmu <em>Ádi Šankaráčárja</em> (1983)',
                      ytUrl: 'https://www.youtube.com/watch?v=uW7CVOn_ACc',
                      partWord: 'Bhaja Govindam',
                      leaveWord: 'Bhaja Govindam',
                    },
                    'nirvana-satkam': {
                      id: '6KXOkvLS-zk',
                      label: 'Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam) — kompletní zpívaná stotra (6 veršů)',
                      dur: '7:11',
                      eyebrow: 'Zhudebněná stotra · meditativní sanskrtský zpěv (Cidānanda-rūpaḥ Śivo ’ham)',
                      voice: 'Zpěv a hudba: <strong>Sounds of Isha</strong> · <em>Vairagya Reprise</em> (kompletních 6 veršů)',
                      ytUrl: 'https://www.youtube.com/watch?v=6KXOkvLS-zk',
                      partWord: 'Nirvāṇa-ṣaṭkam',
                      leaveWord: 'Nirvāṇa-ṣaṭkam',
                    },
                    'daksinamurti-stotra': {
                      id: 'zbzAkH_PthI',
                      label: 'Dakṣiṇāmūrti-stotra — kompletní zpívaná stotra (10 veršů)',
                      dur: '9:25',
                      eyebrow: 'Zhudebněná stotra · klasický karnátický zpěv (metrum śārdūlavikrīḍita)',
                      voice: 'Zpěv: <strong>Ranjani – Gayatri</strong> · tradiční klasické podání hymnu na Śrī Dakṣiṇāmūrtiho',
                      ytUrl: 'https://www.youtube.com/watch?v=zbzAkH_PthI',
                      partWord: 'Dakṣiṇāmūrti-stotry',
                      leaveWord: 'Dakṣiṇāmūrti-stotru',
                    },
                    'manisa-pancakam': {
                      id: 'Jtmk1QWhEhc',
                      label: 'Manīṣā-pañcakam — kompletní sanskrtská recitace (5 + 2 verše)',
                      dur: '6:08',
                      eyebrow: 'Sanskrtská recitace · setkání u Gangy ve Váránasí',
                      voice: 'Tradiční recitace: <strong>Manīṣā-pañcakam</strong> · úvodní dialog a pět veršů přesvědčení',
                      ytUrl: 'https://www.youtube.com/watch?v=Jtmk1QWhEhc',
                      partWord: 'Manīṣā-pañcakam',
                      leaveWord: 'Manīṣā-pañcakam',
                    },
                    'guru-astakam': {
                      id: 'pv7ZiedzncE',
                      label: 'Guru-aṣṭakam (Gurvaṣṭakam) — kompletní zpívaná stotra (8 + 1 verš)',
                      dur: '10:05',
                      eyebrow: 'Zhudebněná stotra · metrum bhujaṅgaprayāta (Manaś cen na lagnam)',
                      voice: 'Zpěv a hudba: <strong>Sounds of Isha</strong> · <em>Guru Ashtakam (Śarīraṃ surūpam)</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=pv7ZiedzncE',
                      partWord: 'Guru-aṣṭakam',
                      leaveWord: 'Guru-aṣṭakam',
                    },
                    'brahmajnanavalimala': {
                      id: 'lI-yryZGl9A',
                      label: 'Brahma-jñānāvalī-mālā — kompletní zpívaná stotra (21 veršů)',
                      dur: '9:47',
                      eyebrow: 'Zhudebněná stotra · tradiční indický sanskrtský zpěv (Asaṅgo ’ham · Vedānta-ḍiṇḍima)',
                      voice: 'Zpěv: <strong>Jaya Vidyasagar</strong> · tradiční indické podání všech 21 veršů <em>Brahma-jñānāvalī-mālā</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=lI-yryZGl9A',
                      partWord: 'Brahma-jñānāvalī-mālā',
                      leaveWord: 'Brahma-jñānāvalī-mālā',
                    },
                    'pratah-smarana': {
                      id: 'q-ZCXjbMJ34',
                      label: 'Prātaḥ-smaraṇa-stotra — kompletní ranní recitace (3 + 1 verš)',
                      dur: '2:15',
                      eyebrow: 'Sanskrtská recitace · ranní rozjímání o Ātmanu (brāhma-muhūrta)',
                      voice: 'Recitace: <strong>The Vedanta Channel</strong> · tradiční ranní hymnus <em>Prātaḥ-smaraṇa-stotra</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=q-ZCXjbMJ34',
                      partWord: 'Prātaḥ-smaraṇa-stotry',
                      leaveWord: 'Prātaḥ-smaraṇa-stotru',
                    },
                    'kasi-pancakam': {
                      id: 'PvzWDodrOE8',
                      label: 'Kāśī-pañcakam — kompletní zpívaná stotra (5 veršů)',
                      dur: '3:42',
                      eyebrow: 'Zhudebněná stotra · oficiální nahrávka kláštera Śṛṅgerī Śāradā Pīṭham',
                      voice: 'Zpěv: <strong>Śṛṅgerī Śāradā Pīṭham</strong> · vydáno při <em>Kāśī Vijaya Yātrā</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=PvzWDodrOE8',
                      partWord: 'Kāśī-pañcakam',
                      leaveWord: 'Kāśī-pañcakam',
                    },
                    'kanakadhara-stotra': {
                      id: 'Jy7kEj6QP2w',
                      label: 'Kanakadhārā-stotra — kompletní zpívaná stotra (22 veršů)',
                      dur: '8:51',
                      eyebrow: 'Zhudebněná stotra · legendární karnátický zpěv hymnu bohyni Mahālakṣmī',
                      voice: 'Zpěv: <strong>M. S. Subbulakshmi &amp; Radha Viswanathan</strong> · klasické podání <em>Śrī Kanakadhārā-stotry</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=Jy7kEj6QP2w',
                      partWord: 'Kanakadhārā-stotry',
                      leaveWord: 'Kanakadhārā-stotru',
                    },
                    'annapurna-stotra': {
                      id: '6KwCvAfUL3s',
                      label: 'Annapūrṇā-stotra — kompletní zpívaná stotra (12 veršů)',
                      dur: '8:56',
                      eyebrow: 'Zhudebněná stotra · oficiální nahrávka kláštera Śṛṅgerī Śāradā Pīṭham',
                      voice: 'Zpěv: <strong>Śṛṅgerī Śāradā Pīṭham</strong> · tradiční chrámové podání <em>Śrī Annapūrṇā Stuti</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=6KwCvAfUL3s',
                      partWord: 'Annapūrṇā-stotry',
                      leaveWord: 'Annapūrṇā-stotru',
                    },
                    'dasasloki': {
                      id: 'IK2hyTGVB1A',
                      label: 'Daśaślokī (Nirvāṇa-daśakam) — kompletní zpívaná stotra (10 veršů)',
                      dur: '4:34',
                      eyebrow: 'Zhudebněná stotra · metrum bhujaṅgaprayāta (Tad eko ’vaśiṣṭaḥ Śivaḥ kevalo ’ham)',
                      voice: 'Zpěv: <strong>Bhuvana &amp; Aparna</strong> · tradiční podání <em>Daśaślokī</em> (<em>Nirvāṇa-daśakam</em>)',
                      ytUrl: 'https://www.youtube.com/watch?v=IK2hyTGVB1A',
                      partWord: 'Daśaślokī',
                      leaveWord: 'Daśaślokī',
                    },
                    'kalabhairava-astakam': {
                      id: '7I-p_-RZikA',
                      label: 'Kāla-bhairava-aṣṭakam — kompletní zpívaná stotra (8 + 1 verš)',
                      dur: '3:19',
                      eyebrow: 'Zhudebněná stotra · oficiální nahrávka kláštera Śṛṅgerī Śāradā Pīṭham',
                      voice: 'Zpěv: <strong>Śṛṅgerī Śāradā Pīṭham</strong> · vydáno při <em>Vārāṇasī Vijaya Yātrā</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=7I-p_-RZikA',
                      partWord: 'Kāla-bhairava-aṣṭakam',
                      leaveWord: 'Kāla-bhairava-aṣṭakam',
                    },
                    'siva-pancaksara': {
                      id: 'diFnyW6KIJ8',
                      label: 'Śiva-pañcākṣara-stotra — kompletní sanskrtská recitace (5 + 1 verš)',
                      dur: '1:57',
                      eyebrow: 'Sanskrtská recitace · pět posvátných slabik Na–Maḥ–Śi–Vā–Ya',
                      voice: 'Recitace: <strong>Nirvana Academy</strong> · čistá sanskrtská výslovnost <em>Śiva-pañcākṣara-stotry</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=diFnyW6KIJ8',
                      partWord: 'Śiva-pañcākṣara-stotry',
                      leaveWord: 'Śiva-pañcākṣara-stotru',
                    },
                    'ganga-stotra': {
                      id: 'RhSStLVDrm0',
                      label: 'Gaṅgā-stotra — kompletní zpívaná stotra (14 veršů)',
                      dur: '4:51',
                      eyebrow: 'Zhudebněná stotra · metrum pajjhaṭikā (Devi Sureśvari Bhagavati Gaṅge)',
                      voice: 'Zpěv: <strong>Svámí Brahmánanda</strong> · <em>Chinmaya Mission</em> (klasické podání <em>Śrī Gaṅgā-stotry</em>)',
                      ytUrl: 'https://www.youtube.com/watch?v=RhSStLVDrm0',
                      partWord: 'Gaṅgā-stotry',
                      leaveWord: 'Gaṅgā-stotru',
                    },
                    'sivananda-lahari': {
                      id: 'azNsjQYMoiA',
                      label: 'Śivānanda-laharī — kompletní zpívaná stotra (všech 100 veršů)',
                      dur: '49:33',
                      eyebrow: 'Zhudebněná velká stotra · 100 veršů (Śrīśailam · Vlna blaženosti Šivy)',
                      voice: 'Zpěv: <strong>Bhuvana &amp; Aparna</strong> · kompletní tradiční podání všech 100 veršů <em>Śivānanda-laharī</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=azNsjQYMoiA',
                      partWord: 'Śivānanda-laharī',
                      leaveWord: 'Śivānanda-laharī',
                    },
                    'saundarya-lahari': {
                      id: 'RKEKnVyaDl0',
                      label: 'Saundarya-laharī — kompletní zpívaná stotra (všech 100 veršů)',
                      dur: '53:27',
                      eyebrow: 'Zhudebněná velká stotra · 100 veršů v metru śikhariṇī (Vlna krásy Matky)',
                      voice: 'Zpěv: <strong>Sivasri Skandaprasad</strong> · kompletní klasické karnátické podání všech 100 veršů <em>Saundarya-laharī</em>',
                      ytUrl: 'https://www.youtube.com/watch?v=RKEKnVyaDl0',
                      partWord: 'Saundarya-laharī',
                      leaveWord: 'Saundarya-laharī',
                    },
                  };
                  const PLAYER_KEY = 'sankara-gita-player-v1';
                  const VOL_KEY = 'sankara-audio-volume-v1';
                  const MUTE_KEY = 'sankara-audio-muted-v1';
                  const DEFAULT_VOL = 45;
                  const readVol = () => {
                    try {
                      const raw = localStorage.getItem(VOL_KEY);
                      if (raw === null) return DEFAULT_VOL;
                      const n = Number(raw);
                      return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : DEFAULT_VOL;
                    } catch { return DEFAULT_VOL; }
                  };
                  const writeVol = (v) => {
                    try { localStorage.setItem(VOL_KEY, String(v)); } catch {}
                  };
                  const readMuted = () => {
                    try { return localStorage.getItem(MUTE_KEY) === '1'; } catch { return false; }
                  };
                  const writeMuted = (m) => {
                    try { localStorage.setItem(MUTE_KEY, m ? '1' : '0'); } catch {}
                  };
                  const kapMatch = /^\\/kapitola-(\\d{2})(?:\\/|$)/.exec(path);
                  const isMandukyaKarika = /^\\/upanisady\\/mandukya\\/(?:0[3-9]|1[0-6])-/.test(path);
                  const isMandukyaUp = !isMandukyaKarika && /^\\/upanisady\\/mandukya(?:\\/|$)/.test(path);
                  const stotraMatch = /^\\/stotry\\/(bhaja-govindam|nirvana-satkam|daksinamurti-stotra|manisa-pancakam|guru-astakam|brahmajnanavalimala|pratah-smarana|kasi-pancakam|kanakadhara-stotra|annapurna-stotra|dasasloki|kalabhairava-astakam|siva-pancaksara|ganga-stotra|sivananda-lahari|saundarya-lahari)(?:\\/|$)/.exec(path);
                  const audioKey = path === '/bhagavadgita/'
                    ? '00'
                    : (kapMatch ? kapMatch[1] : (isMandukyaKarika ? 'mandukya-karika' : (isMandukyaUp ? 'mandukya-up' : (stotraMatch ? stotraMatch[1] : null))));
                  const track = audioKey ? (GITA_AUDIO[audioKey] || MANDUKYA_AUDIO[audioKey] || STOTRA_AUDIO[audioKey] || null) : null;

                  const readSaved = () => {
                    try {
                      const raw = sessionStorage.getItem(PLAYER_KEY);
                      return raw ? JSON.parse(raw) : null;
                    } catch { return null; }
                  };
                  const writeSaved = (obj) => {
                    try {
                      if (!obj) sessionStorage.removeItem(PLAYER_KEY);
                      else sessionStorage.setItem(PLAYER_KEY, JSON.stringify(obj));
                    } catch {}
                  };
                  const fmtTime = (sec) => {
                    const s = Math.max(0, Math.floor(sec || 0));
                    const m = Math.floor(s / 60);
                    const r = s % 60;
                    return m + ':' + (r < 10 ? '0' : '') + r;
                  };

                  // Pokud čtenář opustil danou kapitolu/oddíl, předchozí přehrávač se automaticky ukončí
                  const savedState = readSaved();
                  if (savedState && savedState.chapterKey !== audioKey) {
                    writeSaved(null);
                  }

                  if (contentEl && track) {
                    const box = document.createElement('section');
                    box.className = 'gita-audio-bar';
                    box.setAttribute('data-pagefind-ignore', '');
                    box.setAttribute('aria-label', 'Poslech sanskrtské recitace');
                    const ytUrl = track.ytUrl || ('https://www.youtube.com/watch?v=' + track.id + '&list=PLWz2Kp5vlIMT_5MrkNYmG2tA00QkXonVU');
                    const eyebrowText = track.eyebrow || 'Sanskrtská recitace · metra anuṣṭubh a triṣṭubh';
                    const voiceHtml = track.voice || 'Hlas: <strong>Svámí Dajánanda Sarasvatí</strong> · nácvik tradičního sanskrtského rytmu';
                    const performerName = (() => {
                      const m = /<strong>([^<]+)<\\/strong>/.exec(voiceHtml);
                      return m ? m[1] : 'Svámí Dajánanda Sarasvatí';
                    })();
                    const partText = track.partWord ? ('v rámci ' + track.partWord) : 'téže kapitoly';
                    const leaveText = track.leaveWord ? ('mimo ' + track.leaveWord) : 'do jiné kapitoly nebo mimo Bhagavadgítu';
                    const activeScopeText = track.partWord ? ('zůstává aktivní ' + partText) : 'zůstává aktivní pro celou kapitolu';
                    box.innerHTML =
                      '<div class="gab-top">' +
                        '<div class="gab-info">' +
                          '<span class="gab-eyebrow">' + eyebrowText + '</span>' +
                          '<div class="gab-title">' + track.label + ' <span class="gab-dur">(' + track.dur + ')</span></div>' +
                          '<div class="gab-voice">' + voiceHtml + '</div>' +
                        '</div>' +
                        '<div class="gab-actions">' +
                          '<button type="button" class="gab-play-btn" id="gab-play-btn">▶ Přehrát recitaci</button>' +
                          '<a class="gab-yt-link" href="' + ytUrl + '" target="_blank" rel="noopener noreferrer" title="Otevřít nahrávku na YouTube">YouTube ↗</a>' +
                        '</div>' +
                      '</div>' +
                      '<div class="gab-guide-box">' +
                        '<div class="gab-guide-head">Jak přehrávač funguje</div>' +
                        '<ul class="gab-guide">' +
                          '<li><strong>Plovoucí přehrávač:</strong> Po kliknutí na <em>Přehrát recitaci</em> se otevře v pravém dolním rohu — kdykoli jej můžete pozastavit, upravit hlasitost, zmenšit či zavřít.</li>' +
                          '<li><strong>Plynulé čtení oddílů:</strong> Při přechodu na další sadu veršů ' + partText + ' zůstane přehrávač v rohu pozastavený na přesné vteřině — stačí kliknout na <em>Pokračovat</em>.</li>' +
                          '<li><strong>Automatické ukončení:</strong> Jakmile přejdete ' + leaveText + ', přehrávač se sám zavře.</li>' +
                        '</ul>' +
                      '</div>';

                    const comfortBar = contentEl.querySelector('.reading-comfort-bar');
                    const banner = contentEl.querySelector('.pdf-edition-banner');
                    if (comfortBar) comfortBar.insertAdjacentElement('afterend', box);
                    else if (banner) banner.insertAdjacentElement('afterend', box);
                    else contentEl.insertAdjacentElement('afterbegin', box);

                    const playBtn = box.querySelector('#gab-play-btn');

                    // Plovoucí přehrávač připojený přímo na document.body (mimo Starlight panely, vždy 100 % klikatelný)
                    let dockEl = null;
                    let ytPlayer = null;
                    let playerReady = false;
                    let isPlaying = false;
                    let isMinimized = false;
                    let savedSec = 0;
                    let tickTimer = null;
                    let currentVol = readVol();
                    let isMuted = readMuted();
                    let volAppliedOnPlay = false;

                    const loadYTApi = (cb) => {
                      if (window.YT && window.YT.Player) { cb(); return; }
                      window.__sankaraYtQueue = window.__sankaraYtQueue || [];
                      window.__sankaraYtQueue.push(cb);
                      if (!document.getElementById('sankara-yt-api')) {
                        const prevReady = window.onYouTubeIframeAPIReady;
                        window.onYouTubeIframeAPIReady = () => {
                          if (typeof prevReady === 'function') prevReady();
                          const q = window.__sankaraYtQueue || [];
                          window.__sankaraYtQueue = [];
                          q.forEach((fn) => { try { fn(); } catch {} });
                        };
                        const s = document.createElement('script');
                        s.id = 'sankara-yt-api';
                        s.src = 'https://www.youtube.com/iframe_api';
                        document.head.appendChild(s);
                      }
                    };

                    const syncVolumeUI = () => {
                      if (!dockEl) return;
                      const muteBtn = dockEl.querySelector('#gab-mute-btn');
                      const slider = dockEl.querySelector('#gab-vol-slider');
                      const pctEl = dockEl.querySelector('#gab-vol-pct');
                      const effVol = isMuted ? 0 : currentVol;
                      if (muteBtn) {
                        muteBtn.textContent = effVol === 0 ? '🔇' : (effVol < 45 ? '🔉' : '🔊');
                        muteBtn.setAttribute('title', isMuted || currentVol === 0 ? 'Zapnout zvuk' : 'Ztlumit zvuk');
                        muteBtn.setAttribute('aria-pressed', String(isMuted || currentVol === 0));
                      }
                      if (slider) slider.value = String(effVol);
                      if (pctEl) pctEl.textContent = effVol + ' %';
                    };

                    const applyVolume = () => {
                      syncVolumeUI();
                      if (!ytPlayer || !playerReady) return;
                      try {
                        if (isMuted || currentVol === 0) {
                          if (typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(0);
                          if (typeof ytPlayer.mute === 'function') ytPlayer.mute();
                        } else {
                          if (typeof ytPlayer.unMute === 'function') ytPlayer.unMute();
                          if (typeof ytPlayer.setVolume === 'function') ytPlayer.setVolume(currentVol);
                        }
                      } catch {}
                    };

                    const persistNow = () => {
                      if (!dockEl) return;
                      if (ytPlayer && playerReady && typeof ytPlayer.getCurrentTime === 'function') {
                        const t = ytPlayer.getCurrentTime();
                        if (typeof t === 'number' && !Number.isNaN(t)) savedSec = Math.floor(t);
                      }
                      writeSaved({ chapterKey: audioKey, time: savedSec, minimized: isMinimized });
                      const timeEl = dockEl.querySelector('#gab-time');
                      if (timeEl) timeEl.textContent = fmtTime(savedSec);
                    };

                    const updateToggleBtn = () => {
                      if (!dockEl) return;
                      const tBtn = dockEl.querySelector('#gab-toggle-btn');
                      if (tBtn) tBtn.textContent = isPlaying ? '⏸ Pauza' : '▶ Pokračovat';
                    };

                    const closeDock = () => {
                      if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
                      if (ytPlayer && typeof ytPlayer.destroy === 'function') {
                        try { ytPlayer.destroy(); } catch {}
                      }
                      ytPlayer = null;
                      playerReady = false;
                      volAppliedOnPlay = false;
                      isPlaying = false;
                      if (dockEl) { dockEl.remove(); dockEl = null; }
                      writeSaved(null);
                      if (playBtn) playBtn.textContent = '▶ Přehrát recitaci';
                    };

                    const openDock = (startSec, autoPlay, minimized) => {
                      savedSec = Math.max(0, Math.floor(startSec || 0));
                      isMinimized = Boolean(minimized);

                      if (dockEl) {
                        if (ytPlayer && playerReady) {
                          if (isPlaying) ytPlayer.pauseVideo();
                          else ytPlayer.playVideo();
                        }
                        return;
                      }

                      volAppliedOnPlay = false;
                      dockEl = document.createElement('aside');
                      dockEl.className = 'gab-floating-dock' + (isMinimized ? ' is-minimized' : '');
                      dockEl.setAttribute('data-pagefind-ignore', '');
                      dockEl.setAttribute('aria-label', 'Přehrávač recitace: ' + track.label);
                      dockEl.innerHTML =
                        '<div class="gab-dock-head">' +
                          '<div class="gab-dock-title">' +
                            '<span>🔊 ' + track.label.split(' (')[0] + '</span>' +
                            '<span class="gab-dock-time" id="gab-time">' + fmtTime(savedSec) + '</span>' +
                          '</div>' +
                          '<div class="gab-dock-btns">' +
                            '<button type="button" class="gab-dock-btn gab-dock-btn-primary" id="gab-toggle-btn">' + (autoPlay ? '⏸ Pauza' : '▶ Pokračovat') + '</button>' +
                            '<button type="button" class="gab-dock-btn" id="gab-min-btn" title="Zmenšit nebo zobrazit okno videa">' + (isMinimized ? '⤢' : '−') + '</button>' +
                            '<button type="button" class="gab-dock-btn" id="gab-close-btn" title="Ukončit a zavřít recitaci">✕</button>' +
                          '</div>' +
                        '</div>' +
                        '<div class="gab-dock-vol" aria-label="Ovládání hlasitosti">' +
                          '<button type="button" class="gab-vol-mute" id="gab-mute-btn" title="Ztlumit zvuk" aria-label="Ztlumit nebo zapnout zvuk">🔉</button>' +
                          '<input type="range" class="gab-vol-slider" id="gab-vol-slider" min="0" max="100" step="1" value="' + (isMuted ? 0 : currentVol) + '" aria-label="Hlasitost přehrávače" />' +
                          '<span class="gab-vol-pct" id="gab-vol-pct">' + (isMuted ? 0 : currentVol) + ' %</span>' +
                        '</div>' +
                        '<div class="gab-dock-body">' +
                          '<div class="gab-iframe-wrap"><div id="gab-yt-mount"></div></div>' +
                          '<p class="gab-dock-status" id="gab-dock-status">' +
                            (autoPlay ? 'Načítám recitaci (' + performerName + ')…' : 'Pozastaveno na ' + fmtTime(savedSec) + ' — klikněte na ▶ Pokračovat.') +
                          '</p>' +
                        '</div>';

                      document.body.appendChild(dockEl);
                      syncVolumeUI();
                      if (playBtn) playBtn.textContent = '🔊 Přehrávač vpravo dole';

                      const toggleBtn = dockEl.querySelector('#gab-toggle-btn');
                      const minBtn = dockEl.querySelector('#gab-min-btn');
                      const closeBtn = dockEl.querySelector('#gab-close-btn');
                      const muteBtn = dockEl.querySelector('#gab-mute-btn');
                      const volSlider = dockEl.querySelector('#gab-vol-slider');
                      const statusEl = dockEl.querySelector('#gab-dock-status');

                      closeBtn?.addEventListener('click', closeDock);
                      minBtn?.addEventListener('click', () => {
                        if (!dockEl || !minBtn) return;
                        isMinimized = dockEl.classList.toggle('is-minimized');
                        minBtn.textContent = isMinimized ? '⤢' : '−';
                        persistNow();
                      });
                      toggleBtn?.addEventListener('click', () => {
                        if (!ytPlayer || !playerReady) return;
                        if (isPlaying) ytPlayer.pauseVideo();
                        else ytPlayer.playVideo();
                      });
                      muteBtn?.addEventListener('click', () => {
                        if (isMuted || currentVol === 0) {
                          isMuted = false;
                          if (currentVol === 0) {
                            currentVol = DEFAULT_VOL;
                            writeVol(currentVol);
                          }
                        } else {
                          isMuted = true;
                        }
                        writeMuted(isMuted);
                        applyVolume();
                      });
                      volSlider?.addEventListener('input', () => {
                        const val = Math.max(0, Math.min(100, Number(volSlider.value)));
                        currentVol = val;
                        isMuted = val === 0;
                        writeVol(currentVol);
                        writeMuted(isMuted);
                        applyVolume();
                      });

                      writeSaved({ chapterKey: audioKey, time: savedSec, minimized: isMinimized });

                      loadYTApi(() => {
                        const mount = document.getElementById('gab-yt-mount');
                        if (!mount || !dockEl) return;
                        ytPlayer = new window.YT.Player(mount, {
                          host: 'https://www.youtube-nocookie.com',
                          videoId: track.id,
                          playerVars: {
                            start: savedSec,
                            autoplay: autoPlay ? 1 : 0,
                            rel: 0,
                            playsinline: 1,
                            modestbranding: 1,
                            origin: window.location.origin,
                          },
                          events: {
                            onReady: () => {
                              playerReady = true;
                              applyVolume();
                              if (statusEl) {
                                statusEl.textContent = autoPlay
                                  ? 'Hlas: ' + performerName + ' · ' + activeScopeText
                                  : 'Připraveno na ' + fmtTime(savedSec) + ' — klikněte na ▶ Pokračovat.';
                              }
                            },
                            onStateChange: (ev) => {
                              // 1 = PLAYING, 2 = PAUSED, 0 = ENDED
                              isPlaying = ev.data === 1;
                              if (ev.data === 1 && !volAppliedOnPlay) {
                                volAppliedOnPlay = true;
                                applyVolume();
                              }
                              updateToggleBtn();
                              persistNow();
                              if (ev.data === 1 && statusEl) {
                                statusEl.textContent = 'Hlas: ' + performerName + ' · ' + activeScopeText;
                              } else if (ev.data === 2 && statusEl) {
                                statusEl.textContent = 'Pozastaveno na ' + fmtTime(savedSec) + ' — můžete přejít na další verše a pokračovat.';
                              } else if (ev.data === 0) {
                                closeDock();
                              }
                            },
                          },
                        });
                      });

                      tickTimer = setInterval(persistNow, 1500);
                    };

                    playBtn?.addEventListener('click', () => openDock(savedSec, true, false));
                    window.addEventListener('pagehide', persistNow);
                    window.addEventListener('beforeunload', persistNow);

                    // Obnovení připnutého přehrávače v zapauzovaném stavu při přechodu na další verše téže kapitoly
                    if (savedState && savedState.chapterKey === audioKey) {
                      openDock(savedState.time || 0, false, Boolean(savedState.minimized));
                    }
                  }
                }
              } catch {}
            });
          `,
        },
      ],
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 2,
      },
      components: {
        Search: './src/components/LiveSearch.astro',
      },
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: 'Knihovna',
          link: '/knihovna/',
        },
        {
          label: 'Bhagavadgítá',
          collapsed: true,
          items: [
            { label: 'Úvod a přehled (18 kapitol)', slug: 'bhagavadgita' },
            {
              label: '1. Kapitola: Viṣādayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (47 veršů)', slug: 'kapitola-01' },
                { label: 'Úvod k celé Gítě (Šankarova předmluva)', slug: 'kapitola-01/00-uvod-k-gite' },
                { label: 'Verše 1.1–1.11', slug: 'kapitola-01/01-verse-01-11' },
                { label: 'Verše 1.12–1.20', slug: 'kapitola-01/02-verse-12-20' },
                { label: 'Verše 1.21–1.30', slug: 'kapitola-01/03-verse-21-30' },
                { label: 'Verše 1.31–1.39', slug: 'kapitola-01/04-verse-31-39' },
                { label: 'Verše 1.40–1.47', slug: 'kapitola-01/05-verse-40-47' },
              ],
            },
            {
              label: '2. Kapitola: Sāṅkhyayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (72 veršů)', slug: 'kapitola-02' },
                { label: 'Verše 2.1–2.10 (Předehra)', slug: 'kapitola-02/01-verse-01-10' },
                { label: 'Upodghāta (Úvod před 2.11)', slug: 'kapitola-02/02-upodghata' },
                { label: 'Verše 2.11–2.20', slug: 'kapitola-02/03-verse-11-20' },
                { label: 'Verše 2.21–2.30', slug: 'kapitola-02/04-verse-21-30' },
                { label: 'Verše 2.31–2.40', slug: 'kapitola-02/05-verse-31-40' },
                { label: 'Verše 2.41–2.50', slug: 'kapitola-02/06-verse-41-50' },
                { label: 'Verše 2.51–2.60', slug: 'kapitola-02/07-verse-51-60' },
                { label: 'Verše 2.61–2.72', slug: 'kapitola-02/08-verse-61-72' },
              ],
            },
            {
              label: '3. Kapitola: Karmayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (43 veršů)', slug: 'kapitola-03' },
                { label: 'Verše 3.1–3.8', slug: 'kapitola-03/01-verse-01-08' },
                { label: 'Verše 3.9–3.16', slug: 'kapitola-03/02-verse-09-16' },
                { label: 'Verše 3.17–3.24', slug: 'kapitola-03/03-verse-17-24' },
                { label: 'Verše 3.25–3.35', slug: 'kapitola-03/04-verse-25-35' },
                { label: 'Verše 3.36–3.43', slug: 'kapitola-03/05-verse-36-43' },
              ],
            },
            {
              label: '4. Kapitola: Jñānakarmasaṃnyāsayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (42 veršů)', slug: 'kapitola-04' },
                { label: 'Verše 4.1–4.10', slug: 'kapitola-04/01-verse-01-10' },
                { label: 'Verše 4.11–4.18', slug: 'kapitola-04/02-verse-11-18' },
                { label: 'Verše 4.19–4.24', slug: 'kapitola-04/03-verse-19-24' },
                { label: 'Verše 4.25–4.33', slug: 'kapitola-04/04-verse-25-33' },
                { label: 'Verše 4.34–4.42', slug: 'kapitola-04/05-verse-34-42' },
              ],
            },
            {
              label: '5. Kapitola: Karmasaṃnyāsayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (29 veršů)', slug: 'kapitola-05' },
                { label: 'Verše 5.1–5.7', slug: 'kapitola-05/01-verse-01-07' },
                { label: 'Verše 5.8–5.12', slug: 'kapitola-05/02-verse-08-12' },
                { label: 'Verše 5.13–5.17', slug: 'kapitola-05/03-verse-13-17' },
                { label: 'Verše 5.18–5.23', slug: 'kapitola-05/04-verse-18-23' },
                { label: 'Verše 5.24–5.29', slug: 'kapitola-05/05-verse-24-29' },
              ],
            },
            {
              label: '6. Kapitola: Dhyānayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (47 veršů)', slug: 'kapitola-06' },
                { label: 'Verše 6.1–6.9', slug: 'kapitola-06/01-verse-01-09' },
                { label: 'Verše 6.10–6.19', slug: 'kapitola-06/02-verse-10-19' },
                { label: 'Verše 6.20–6.28', slug: 'kapitola-06/03-verse-20-28' },
                { label: 'Verše 6.29–6.36', slug: 'kapitola-06/04-verse-29-36' },
                { label: 'Verše 6.37–6.47', slug: 'kapitola-06/05-verse-37-47' },
              ],
            },
            {
              label: '7. Kapitola: Jñānavijñānayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (30 veršů)', slug: 'kapitola-07' },
                { label: 'Verše 7.1–7.7', slug: 'kapitola-07/01-verse-01-07' },
                { label: 'Verše 7.8–7.14', slug: 'kapitola-07/02-verse-08-14' },
                { label: 'Verše 7.15–7.19', slug: 'kapitola-07/03-verse-15-19' },
                { label: 'Verše 7.20–7.25', slug: 'kapitola-07/04-verse-20-25' },
                { label: 'Verše 7.26–7.30', slug: 'kapitola-07/05-verse-26-30' },
              ],
            },
            {
              label: '8. Kapitola: Akṣarabrahmayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (28 veršů)', slug: 'kapitola-08' },
                { label: 'Verše 8.1–8.7', slug: 'kapitola-08/01-verse-01-07' },
                { label: 'Verše 8.8–8.16', slug: 'kapitola-08/02-verse-08-16' },
                { label: 'Verše 8.17–8.22', slug: 'kapitola-08/03-verse-17-22' },
                { label: 'Verše 8.23–8.28', slug: 'kapitola-08/04-verse-23-28' },
              ],
            },
            {
              label: '9. Kapitola: Rājavidyārājaguhyayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (34 veršů)', slug: 'kapitola-09' },
                { label: 'Verše 9.1–9.10', slug: 'kapitola-09/01-verse-01-10' },
                { label: 'Verše 9.11–9.19', slug: 'kapitola-09/02-verse-11-19' },
                { label: 'Verše 9.20–9.26', slug: 'kapitola-09/03-verse-20-26' },
                { label: 'Verše 9.27–9.34', slug: 'kapitola-09/04-verse-27-34' },
              ],
            },
            {
              label: '10. Kapitola: Vibhūtiyoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (42 veršů)', slug: 'kapitola-10' },
                { label: 'Verše 10.1–10.11', slug: 'kapitola-10/01-verse-01-11' },
                { label: 'Verše 10.12–10.20', slug: 'kapitola-10/02-verse-12-20' },
                { label: 'Verše 10.21–10.31', slug: 'kapitola-10/03-verse-21-31' },
                { label: 'Verše 10.32–10.42', slug: 'kapitola-10/04-verse-32-42' },
              ],
            },
            {
              label: '11. Kapitola: Viśvarūpadarśanayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (55 veršů)', slug: 'kapitola-11' },
                { label: 'Verše 11.1–11.14', slug: 'kapitola-11/01-verse-01-14' },
                { label: 'Verše 11.15–11.25', slug: 'kapitola-11/02-verse-15-25' },
                { label: 'Verše 11.26–11.34', slug: 'kapitola-11/03-verse-26-34' },
                { label: 'Verše 11.35–11.46', slug: 'kapitola-11/04-verse-35-46' },
                { label: 'Verše 11.47–11.55', slug: 'kapitola-11/05-verse-47-55' },
              ],
            },
            {
              label: '12. Kapitola: Bhaktiyoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (20 veršů)', slug: 'kapitola-12' },
                { label: 'Verše 12.1–12.7', slug: 'kapitola-12/01-verse-01-07' },
                { label: 'Verše 12.8–12.12', slug: 'kapitola-12/02-verse-08-12' },
                { label: 'Verše 12.13–12.20', slug: 'kapitola-12/03-verse-13-20' },
              ],
            },
            {
              label: '13. Kapitola: Kṣetrakṣetrajñavibhāgayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (34 veršů)', slug: 'kapitola-13' },
                { label: 'Verše 13.1–13.6', slug: 'kapitola-13/01-verse-01-06' },
                { label: 'Verše 13.7–13.11', slug: 'kapitola-13/02-verse-07-11' },
                { label: 'Verše 13.12–13.18', slug: 'kapitola-13/03-verse-12-18' },
                { label: 'Verše 13.19–13.26', slug: 'kapitola-13/04-verse-19-26' },
                { label: 'Verše 13.27–13.34', slug: 'kapitola-13/05-verse-27-34' },
              ],
            },
            {
              label: '14. Kapitola: Guṇatrayavibhāgayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (27 veršů)', slug: 'kapitola-14' },
                { label: 'Verše 14.1–14.9', slug: 'kapitola-14/01-verse-01-09' },
                { label: 'Verše 14.10–14.18', slug: 'kapitola-14/02-verse-10-18' },
                { label: 'Verše 14.19–14.27', slug: 'kapitola-14/03-verse-19-27' },
              ],
            },
            {
              label: '15. Kapitola: Puruṣottamayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (20 veršů)', slug: 'kapitola-15' },
                { label: 'Verše 15.1–15.6', slug: 'kapitola-15/01-verse-01-06' },
                { label: 'Verše 15.7–15.11', slug: 'kapitola-15/02-verse-07-11' },
                { label: 'Verše 15.12–15.15', slug: 'kapitola-15/03-verse-12-15' },
                { label: 'Verše 15.16–15.20', slug: 'kapitola-15/04-verse-16-20' },
              ],
            },
            {
              label: '16. Kapitola: Daivāsurasampadvibhāgayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (24 veršů)', slug: 'kapitola-16' },
                { label: 'Verše 16.1–16.6', slug: 'kapitola-16/01-verse-01-06' },
                { label: 'Verše 16.7–16.18', slug: 'kapitola-16/02-verse-07-18' },
                { label: 'Verše 16.19–16.24', slug: 'kapitola-16/03-verse-19-24' },
              ],
            },
            {
              label: '17. Kapitola: Śraddhātrayavibhāgayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (28 veršů)', slug: 'kapitola-17' },
                { label: 'Verše 17.1–17.10', slug: 'kapitola-17/01-verse-01-10' },
                { label: 'Verše 17.11–17.19', slug: 'kapitola-17/02-verse-11-19' },
                { label: 'Verše 17.20–17.28', slug: 'kapitola-17/03-verse-20-28' },
              ],
            },
            {
              label: '18. Kapitola: Mokṣasaṃnyāsayoga',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (78 veršů)', slug: 'kapitola-18' },
                { label: 'Verše 18.1–18.12', slug: 'kapitola-18/01-verse-01-12' },
                { label: 'Verše 18.13–18.18', slug: 'kapitola-18/02-verse-13-18' },
                { label: 'Verše 18.19–18.28', slug: 'kapitola-18/03-verse-19-28' },
                { label: 'Verše 18.29–18.40', slug: 'kapitola-18/04-verse-29-40' },
                { label: 'Verše 18.41–18.48', slug: 'kapitola-18/05-verse-41-48' },
                { label: 'Verše 18.49–18.58', slug: 'kapitola-18/06-verse-49-58' },
                { label: 'Verše 18.59–18.66', slug: 'kapitola-18/07-verse-59-66' },
                { label: 'Verše 18.67–18.78', slug: 'kapitola-18/08-verse-67-78' },
              ],
            },
          ],
        },
        {
          label: 'Brahmasútra',
          collapsed: true,
          items: [
            { label: 'Úvod a přehled', slug: 'brahmasutra' },
            { label: 'Úvod: Adhyāsa-bhāṣya', slug: 'brahmasutra/00-adhyasa-bhasya' },
            {
              label: '1. Adhyāya: Samanvaya-adhyāya',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (134 súter)', slug: 'brahmasutra/adhyaya-01' },
                { label: '1.1.1–1.1.4 (Catuḥsūtrī)', slug: 'brahmasutra/adhyaya-01/01-pada-1-sutry-01-04' },
                { label: '1.1.5–1.1.19 (Īkṣati & Ānandamaya)', slug: 'brahmasutra/adhyaya-01/02-pada-1-sutry-05-19' },
                { label: '1.1.20–1.1.31 (Antara–Pratardana)', slug: 'brahmasutra/adhyaya-01/03-pada-1-sutry-20-31' },
                { label: '1.2.1–1.2.12 (Śāṇḍilya–Guhāpraviṣṭa)', slug: 'brahmasutra/adhyaya-01/04-pada-2-sutry-01-12' },
                { label: '1.2.13–1.2.23 (Upakosala–Adṛśyatva)', slug: 'brahmasutra/adhyaya-01/05-pada-2-sutry-13-23' },
                { label: '1.2.24–1.2.32 (Vaiśvānara)', slug: 'brahmasutra/adhyaya-01/06-pada-2-sutry-24-32' },
                { label: '1.3.1–1.3.13 (Dyubhvādi–Oṃ)', slug: 'brahmasutra/adhyaya-01/07-pada-3-sutry-01-13' },
                { label: '1.3.14–1.3.25 (Dahara–Pramita)', slug: 'brahmasutra/adhyaya-01/08-pada-3-sutry-14-25' },
                { label: '1.3.26–1.3.43 (Devatā–Suṣupti)', slug: 'brahmasutra/adhyaya-01/09-pada-3-sutry-26-43' },
                { label: '1.4.1–1.4.13 (Ānumānika–Pañcajanāḥ)', slug: 'brahmasutra/adhyaya-01/10-pada-4-sutry-01-13' },
                { label: '1.4.14–1.4.22 (Kāraṇatva–Maitreyī)', slug: 'brahmasutra/adhyaya-01/11-pada-4-sutry-14-22' },
                { label: '1.4.23–1.4.28 (Prakṛti a závěr)', slug: 'brahmasutra/adhyaya-01/12-pada-4-sutry-23-28' },
              ],
            },
            {
              label: '2. Adhyāya: Avirodha-adhyāya',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (157 súter)', slug: 'brahmasutra/adhyaya-02' },
                { label: '2.1.1–2.1.13 (Smṛti–Tarkāpratiṣṭhāna)', slug: 'brahmasutra/adhyaya-02/01-pada-1-sutry-01-13' },
                { label: '2.1.14–2.1.25 (Ārambhaṇa–Upasaṃhāra)', slug: 'brahmasutra/adhyaya-02/02-pada-1-sutry-14-25' },
                { label: '2.1.26–2.1.37 (Līlā & Vaiṣamya)', slug: 'brahmasutra/adhyaya-02/03-pada-1-sutry-26-37' },
                { label: '2.2.1–2.2.17 (Sāṅkhya & Vaiśeṣika)', slug: 'brahmasutra/adhyaya-02/04-pada-2-sutry-01-17' },
                { label: '2.2.18–2.2.32 (Buddhistické školy)', slug: 'brahmasutra/adhyaya-02/05-pada-2-sutry-18-32' },
                { label: '2.2.33–2.2.45 (Džinismus–Pāñcarātra)', slug: 'brahmasutra/adhyaya-02/06-pada-2-sutry-33-45' },
                { label: '2.3.1–2.3.18 (Živly a věčnost jīvy)', slug: 'brahmasutra/adhyaya-02/07-pada-3-sutry-01-18' },
                { label: '2.3.19–2.3.39 (Upādhi a kartṛtva)', slug: 'brahmasutra/adhyaya-02/08-pada-3-sutry-19-39' },
                { label: '2.3.40–2.3.53 (Takṣā & Ābhāsa)', slug: 'brahmasutra/adhyaya-02/09-pada-3-sutry-40-53' },
                { label: '2.4.1–2.4.13 (Smysly a hlavní prāṇa)', slug: 'brahmasutra/adhyaya-02/10-pada-4-sutry-01-13' },
                { label: '2.4.14–2.4.22 (Trivṛtkaraṇa a závěr)', slug: 'brahmasutra/adhyaya-02/11-pada-4-sutry-14-22' },
              ],
            },
            {
              label: '3. Adhyāya: Sādhana-adhyāya',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (186 súter)', slug: 'brahmasutra/adhyaya-03' },
                { label: '3.1.1–3.1.11 (Pañcāgnividyā & Anuśaya)', slug: 'brahmasutra/adhyaya-03/01-pada-1-sutry-01-11' },
                { label: '3.1.12–3.1.27 (Sestup duše a nový zrod)', slug: 'brahmasutra/adhyaya-03/02-pada-1-sutry-12-27' },
                { label: '3.2.1–3.2.10 (Sen, spánek a mdloba)', slug: 'brahmasutra/adhyaya-03/03-pada-2-sutry-01-10' },
                { label: '3.2.11–3.2.26 (Ubhayaliṅga & Neti neti)', slug: 'brahmasutra/adhyaya-03/04-pada-2-sutry-11-26' },
                { label: '3.2.27–3.2.41 (Brahman a dárce plodů)', slug: 'brahmasutra/adhyaya-03/05-pada-2-sutry-27-41' },
                { label: '3.3.1–3.3.17 (Jednota meditací)', slug: 'brahmasutra/adhyaya-03/06-pada-3-sutry-01-17' },
                { label: '3.3.18–3.3.33 (Sāmparāya & Akṣaradhi)', slug: 'brahmasutra/adhyaya-03/07-pada-3-sutry-18-33' },
                { label: '3.3.34–3.3.52 (Vyatihāra & Liṅgabhūyastva)', slug: 'brahmasutra/adhyaya-03/08-pada-3-sutry-34-52' },
                { label: '3.3.53–3.3.66 (Cārvāka & Vikalpa)', slug: 'brahmasutra/adhyaya-03/09-pada-3-sutry-53-66' },
                { label: '3.4.1–3.4.20 (Puruṣārtha & Saṃnyāsa)', slug: 'brahmasutra/adhyaya-03/10-pada-4-sutry-01-20' },
                { label: '3.4.21–3.4.39 (Śama-dama & Vidhura)', slug: 'brahmasutra/adhyaya-03/11-pada-4-sutry-21-39' },
                { label: '3.4.40–3.4.52 (Mauna, Aihika a závěr)', slug: 'brahmasutra/adhyaya-03/12-pada-4-sutry-40-52' },
              ],
            },
            {
              label: '4. Adhyāya: Phala-adhyāya',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (78 súter)', slug: 'brahmasutra/adhyaya-04' },
                { label: '4.1.1–4.1.12 (Āvṛtti, Pratīka & Āsīna)', slug: 'brahmasutra/adhyaya-04/01-pada-1-sutry-01-12' },
                { label: '4.1.13–4.1.19 (Zničení karmy & Prārabdha)', slug: 'brahmasutra/adhyaya-04/02-pada-1-sutry-13-19' },
                { label: '4.2.1–4.2.11 (Utkrānti a jemné živly)', slug: 'brahmasutra/adhyaya-04/03-pada-2-sutry-01-11' },
                { label: '4.2.12–4.2.21 (Nirguṇa & 101. nāḍī)', slug: 'brahmasutra/adhyaya-04/04-pada-2-sutry-12-21' },
                { label: '4.3.1–4.3.16 (Devayāna & Kramamukti)', slug: 'brahmasutra/adhyaya-04/05-pada-3-sutry-01-16' },
                { label: '4.4.1–4.4.11 (Āvirbhāva & Cititanmātra)', slug: 'brahmasutra/adhyaya-04/06-pada-4-sutry-01-11' },
                { label: '4.4.12–4.4.22 (Jagadvyāpāra & Anāvṛtti)', slug: 'brahmasutra/adhyaya-04/07-pada-4-sutry-12-22' },
              ],
            },
          ],
        },
        {
          label: 'Upanišady',
          collapsed: true,
          items: [
            { label: 'Úvod a přehled (Daśopaniṣad)', slug: 'upanisady' },
            {
              label: 'Īśāvāsya-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (18 manter)', slug: 'upanisady/isavasya' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/isavasya/00-santi-patha-a-uvod' },
                { label: 'Mantry 1–8 (Īśā vāsyam–Sa paryagāt)', slug: 'upanisady/isavasya/01-mantry-01-08' },
                { label: 'Mantry 9–18 (Vidyā–Agne naya)', slug: 'upanisady/isavasya/02-mantry-09-18' },
              ],
            },
            {
              label: 'Kena-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (35 manter)', slug: 'upanisady/kena' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/kena/00-santi-patha-a-uvod' },
                { label: '1. Khaṇḍa (Mantry 1.1–1.9)', slug: 'upanisady/kena/01-khanda-1' },
                { label: '2. Khaṇḍa (Mantry 2.1–2.5)', slug: 'upanisady/kena/02-khanda-2' },
                { label: '3. Khaṇḍa (Mantry 3.1–3.12)', slug: 'upanisady/kena/03-khanda-3' },
                { label: '4. Khaṇḍa (Mantry 4.1–4.9)', slug: 'upanisady/kena/04-khanda-4' },
              ],
            },
            {
              label: 'Kaṭha-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (119 manter)', slug: 'upanisady/katha' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/katha/00-santi-patha-a-uvod' },
                { label: '1.1 Vallī: Mantry 1.1.1–1.1.15', slug: 'upanisady/katha/01-valli-1-1-mantry-01-15' },
                { label: '1.1 Vallī: Mantry 1.1.16–1.1.29', slug: 'upanisady/katha/02-valli-1-1-mantry-16-29' },
                { label: '1.2 Vallī: Mantry 1.2.1–1.2.13', slug: 'upanisady/katha/03-valli-1-2-mantry-01-13' },
                { label: '1.2 Vallī: Mantry 1.2.14–1.2.25', slug: 'upanisady/katha/04-valli-1-2-mantry-14-25' },
                { label: '1.3 Vallī: Mantry 1.3.1–1.3.17', slug: 'upanisady/katha/05-valli-1-3-mantry-01-17' },
                { label: '2.1 Vallī: Mantry 2.1.1–2.1.15', slug: 'upanisady/katha/06-valli-2-1-mantry-01-15' },
                { label: '2.2 Vallī: Mantry 2.2.1–2.2.15', slug: 'upanisady/katha/07-valli-2-2-mantry-01-15' },
                { label: '2.3 Vallī: Mantry 2.3.1–2.3.18', slug: 'upanisady/katha/08-valli-2-3-mantry-01-18' },
              ],
            },
            {
              label: 'Praśna-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (67 manter)', slug: 'upanisady/prasna' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/prasna/00-santi-patha-a-uvod' },
                { label: '1. Praśna (Mantry 1.1–1.16)', slug: 'upanisady/prasna/01-prasna-1' },
                { label: '2. Praśna (Mantry 2.1–2.13)', slug: 'upanisady/prasna/02-prasna-2' },
                { label: '3. Praśna (Mantry 3.1–3.12)', slug: 'upanisady/prasna/03-prasna-3' },
                { label: '4. Praśna (Mantry 4.1–4.11)', slug: 'upanisady/prasna/04-prasna-4' },
                { label: '5. Praśna (Mantry 5.1–5.7)', slug: 'upanisady/prasna/05-prasna-5' },
                { label: '6. Praśna (Mantry 6.1–6.8)', slug: 'upanisady/prasna/06-prasna-6' },
              ],
            },
            {
              label: 'Muṇḍaka-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (64 manter)', slug: 'upanisady/mundaka' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/mundaka/00-santi-patha-a-uvod' },
                { label: '1.1 Khaṇḍa (Mantry 1.1.1–1.1.9)', slug: 'upanisady/mundaka/01-mundaka-1-1' },
                { label: '1.2 Khaṇḍa (Mantry 1.2.1–1.2.13)', slug: 'upanisady/mundaka/02-mundaka-1-2' },
                { label: '2.1 Khaṇḍa (Mantry 2.1.1–2.1.10)', slug: 'upanisady/mundaka/03-mundaka-2-1' },
                { label: '2.2 Khaṇḍa (Mantry 2.2.1–2.2.11)', slug: 'upanisady/mundaka/04-mundaka-2-2' },
                { label: '3.1 Khaṇḍa (Mantry 3.1.1–3.1.10)', slug: 'upanisady/mundaka/05-mundaka-3-1' },
                { label: '3.2 Khaṇḍa (Mantry 3.2.1–3.2.11)', slug: 'upanisady/mundaka/06-mundaka-3-2' },
              ],
            },
            {
              label: 'Māṇḍūkya-upaniṣad a Gauḍapāda-kārikā',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (12 manter + 215 kārik)', slug: 'upanisady/mandukya' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/mandukya/00-santi-patha-a-uvod' },
                { label: 'Mantry 1–7 (Tři stavy a Turīya)', slug: 'upanisady/mandukya/01-mantry-01-07' },
                { label: 'Mantry 8–12 (A–U–M, Amātra a syntéza)', slug: 'upanisady/mandukya/02-mantry-08-12' },
                {
                  label: '1. Āgama-prakaraṇa (29 kārik)',
                  collapsed: true,
                  items: [
                    { label: 'Kāriky 1.1–1.15 (Tři stavy a Turīya)', slug: 'upanisady/mandukya/03-agama-prakarana-01-15' },
                    { label: 'Kāriky 1.16–1.29 (Māyā a Praṇava Oṃ)', slug: 'upanisady/mandukya/04-agama-prakarana-16-29' },
                  ],
                },
                {
                  label: '2. Vaitathya-prakaraṇa (38 kārik)',
                  collapsed: true,
                  items: [
                    { label: 'Kāriky 2.1–2.13 (Sen, bdění a māyā)', slug: 'upanisady/mandukya/05-vaitathya-prakarana-01-13' },
                    { label: 'Kāriky 2.14–2.26 (Lano, had a školy)', slug: 'upanisady/mandukya/06-vaitathya-prakarana-14-26' },
                    { label: 'Kāriky 2.27–2.38 (Nezrozenost 2.32)', slug: 'upanisady/mandukya/07-vaitathya-prakarana-27-38' },
                  ],
                },
                {
                  label: '3. Advaita-prakaraṇa (48 kārik)',
                  collapsed: true,
                  items: [
                    { label: 'Kāriky 3.1–3.16 (Ghaṭākāśa a jednota)', slug: 'upanisady/mandukya/08-advaita-prakarana-01-16' },
                    { label: 'Kāriky 3.17–3.32 (Ajātivāda a amanībhāva)', slug: 'upanisady/mandukya/09-advaita-prakarana-17-32' },
                    { label: 'Kāriky 3.33–3.48 (Asparśa-yoga a závěr)', slug: 'upanisady/mandukya/10-advaita-prakarana-33-48' },
                  ],
                },
                {
                  label: '4. Alātaśānti-prakaraṇa (100 kārik)',
                  collapsed: true,
                  items: [
                    { label: 'Kāriky 4.1–4.17 (Kauzalita a semeno)', slug: 'upanisady/mandukya/11-alatasanti-prakarana-01-17' },
                    { label: 'Kāriky 4.18–4.34 (Objekt a snový rozbor)', slug: 'upanisady/mandukya/12-alatasanti-prakarana-18-34' },
                    { label: 'Kāriky 4.35–4.50 (Alātacakra — pochodeň)', slug: 'upanisady/mandukya/13-alatasanti-prakarana-35-50' },
                    { label: 'Kāriky 4.51–4.67 (Saṃvṛti a utišení)', slug: 'upanisady/mandukya/14-alatasanti-prakarana-51-67' },
                    { label: 'Kāriky 4.68–4.84 (Abhūtābhiniveśa a koṭi)', slug: 'upanisady/mandukya/15-alatasanti-prakarana-68-84' },
                    { label: 'Kāriky 4.85–4.100 (Trojí poznání a závěr)', slug: 'upanisady/mandukya/16-alatasanti-prakarana-85-100' },
                  ],
                },
              ],
            },
            {
              label: 'Taittirīya-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (3 vallí · 31 anuvāk)', slug: 'upanisady/taittiriya' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/taittiriya/00-santi-patha-a-uvod' },
                { label: '1. Vallī (Śikṣā): Anuvāky 1–6', slug: 'upanisady/taittiriya/01-siksa-valli-01-06' },
                { label: '1. Vallī (Śikṣā): Anuvāky 7–12', slug: 'upanisady/taittiriya/02-siksa-valli-07-12' },
                { label: '2. Vallī (Brahmānanda): Anuvāky 1–5', slug: 'upanisady/taittiriya/03-brahmananda-valli-01-05' },
                { label: '2. Vallī (Brahmānanda): Anuvāky 6–9', slug: 'upanisady/taittiriya/04-brahmananda-valli-06-09' },
                { label: '3. Vallī (Bhṛgu): Anuvāky 1–6', slug: 'upanisady/taittiriya/05-bhrgu-valli-01-06' },
                { label: '3. Vallī (Bhṛgu): Anuvāky 7–10', slug: 'upanisady/taittiriya/06-bhrgu-valli-07-10' },
              ],
            },
            {
              label: 'Aitareya-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (3 Adhyāye · 33 manter)', slug: 'upanisady/aitareya' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/aitareya/00-santi-patha-a-uvod' },
                { label: '1. Adhyāya · Khaṇḍy 1–2 (1.1.1–1.2.5)', slug: 'upanisady/aitareya/01-adhyaya-1-khandy-1-2' },
                { label: '1. Adhyāya · 3. Khaṇḍa (1.3.1–1.3.14)', slug: 'upanisady/aitareya/02-adhyaya-1-khanda-3' },
                { label: '2. Adhyāya: Trojí zrození a Vāmadeva', slug: 'upanisady/aitareya/03-adhyaya-2' },
                { label: '3. Adhyāya: Prajñānaṃ brahma', slug: 'upanisady/aitareya/04-adhyaya-3' },
              ],
            },
            {
              label: 'Chāndogya-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (8 Prapāṭhaků)', slug: 'upanisady/chandogya' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/chandogya/00-santi-patha-a-uvod' },
                {
                  label: '1. Prapāṭhaka: Udgītha-vidyā',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (104 manter)', slug: 'upanisady/chandogya/prapathaka-01' },
                    { label: '1.1 Khaṇḍa (1.1.1–1.1.10)', slug: 'upanisady/chandogya/prapathaka-01/01-khanda-01' },
                    { label: '1.2 Khaṇḍa (1.2.1–1.2.14)', slug: 'upanisady/chandogya/prapathaka-01/02-khanda-02' },
                    { label: '1.3–1.5 Khaṇḍy (1.3.1–1.5.5)', slug: 'upanisady/chandogya/prapathaka-01/03-khandy-03-05' },
                    { label: '1.6–1.7 Khaṇḍy (1.6.1–1.7.9)', slug: 'upanisady/chandogya/prapathaka-01/04-khandy-06-07' },
                    { label: '1.8–1.9 Khaṇḍy (1.8.1–1.9.4)', slug: 'upanisady/chandogya/prapathaka-01/05-khandy-08-09' },
                    { label: '1.10–1.11 Khaṇḍy (1.10.1–1.11.9)', slug: 'upanisady/chandogya/prapathaka-01/06-khandy-10-11' },
                    { label: '1.12–1.13 Khaṇḍy (1.12.1–1.13.4)', slug: 'upanisady/chandogya/prapathaka-01/07-khandy-12-13' },
                  ],
                },
                {
                  label: '2. Prapāṭhaka: Sāma-upāsanā',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (82 manter)', slug: 'upanisady/chandogya/prapathaka-02' },
                    { label: '2.1–2.7 Khaṇḍy (2.1.1–2.7.2)', slug: 'upanisady/chandogya/prapathaka-02/01-khandy-01-07' },
                    { label: '2.8–2.10 Khaṇḍy (2.8.1–2.10.6)', slug: 'upanisady/chandogya/prapathaka-02/02-khandy-08-10' },
                    { label: '2.11–2.20 Khaṇḍy (2.11.1–2.20.2)', slug: 'upanisady/chandogya/prapathaka-02/03-khandy-11-20' },
                    { label: '2.21–2.23 Khaṇḍy (2.21.1–2.23.3)', slug: 'upanisady/chandogya/prapathaka-02/04-khandy-21-23' },
                    { label: '2.24 Khaṇḍa (2.24.1–2.24.16)', slug: 'upanisady/chandogya/prapathaka-02/05-khanda-24' },
                  ],
                },
                {
                  label: '3. Prapāṭhaka: Madhu a Śāṇḍilya-vidyā',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (95 manter)', slug: 'upanisady/chandogya/prapathaka-03' },
                    { label: '3.1–3.5 Khaṇḍy (Madhu-vidyā)', slug: 'upanisady/chandogya/prapathaka-03/01-khandy-01-05' },
                    { label: '3.6–3.11 Khaṇḍy (Nektary a sakṛd divā)', slug: 'upanisady/chandogya/prapathaka-03/02-khandy-06-11' },
                    { label: '3.12–3.13 Khaṇḍy (Gāyatrī a Jyotiḥ)', slug: 'upanisady/chandogya/prapathaka-03/03-khandy-12-13' },
                    { label: '3.14–3.15 Khaṇḍy (Śāṇḍilya-vidyā)', slug: 'upanisady/chandogya/prapathaka-03/04-khandy-14-15' },
                    { label: '3.16–3.17 Khaṇḍy (Puruṣa-yajña)', slug: 'upanisady/chandogya/prapathaka-03/05-khandy-16-17' },
                    { label: '3.18–3.19 Khaṇḍy (Manas, Ākāśa, Āditya)', slug: 'upanisady/chandogya/prapathaka-03/06-khandy-18-19' },
                  ],
                },
                {
                  label: '4. Prapāṭhaka: Saṃvarga a Satyakāma',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (79 manter)', slug: 'upanisady/chandogya/prapathaka-04' },
                    { label: '4.1–4.3 Khaṇḍy (Saṃvarga-vidyā)', slug: 'upanisady/chandogya/prapathaka-04/01-khandy-01-03' },
                    { label: '4.4–4.9 Khaṇḍy (Satyakāma Jābāla)', slug: 'upanisady/chandogya/prapathaka-04/02-khandy-04-09' },
                    { label: '4.10–4.15 Khaṇḍy (Upakosala-vidyā)', slug: 'upanisady/chandogya/prapathaka-04/03-khandy-10-15' },
                    { label: '4.16–4.17 Khaṇḍy (Kněz Brahmā)', slug: 'upanisady/chandogya/prapathaka-04/04-khandy-16-17' },
                  ],
                },
                {
                  label: '5. Prapāṭhaka: Pañcāgni a Vaiśvānara',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (89 manter)', slug: 'upanisady/chandogya/prapathaka-05' },
                    { label: '5.1 Khaṇḍa (Prāṇa-saṃvāda)', slug: 'upanisady/chandogya/prapathaka-05/01-khanda-01' },
                    { label: '5.2 Khaṇḍa (Oděv Prāṇy a Mantha)', slug: 'upanisady/chandogya/prapathaka-05/01b-khanda-02' },
                    { label: '5.3–5.9 Khaṇḍy (Pañcāgni-vidyā)', slug: 'upanisady/chandogya/prapathaka-05/02-khandy-03-09' },
                    { label: '5.10 Khaṇḍa (Devayāna a Pitṛyāna)', slug: 'upanisady/chandogya/prapathaka-05/03-khanda-10' },
                    { label: '5.11–5.18 Khaṇḍy (Vaiśvānara-vidyā)', slug: 'upanisady/chandogya/prapathaka-05/04-khandy-11-18' },
                    { label: '5.19–5.24 Khaṇḍy (Prāṇāgnihotra)', slug: 'upanisady/chandogya/prapathaka-05/05-khandy-19-24' },
                  ],
                },
                {
                  label: '6. Prapāṭhaka: Sad-vidyā (Tat tvam asi)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (69 manter)', slug: 'upanisady/chandogya/prapathaka-06' },
                    { label: '6.1–6.3 Khaṇḍy (Vācārambhaṇa a Sat)', slug: 'upanisady/chandogya/prapathaka-06/01-khandy-01-03' },
                    { label: '6.4–6.6 Khaṇḍy (Prvky a mysl)', slug: 'upanisady/chandogya/prapathaka-06/02-khandy-04-06' },
                    { label: '6.7–6.8 Khaṇḍy (Spánek a 1. Tat tvam asi)', slug: 'upanisady/chandogya/prapathaka-06/03-khandy-07-08' },
                    { label: '6.9–6.12 Khaṇḍy (Med, oceán, fíkovník)', slug: 'upanisady/chandogya/prapathaka-06/04-khandy-09-12' },
                    { label: '6.13–6.16 Khaṇḍy (Sůl, Gandhāra, sekera)', slug: 'upanisady/chandogya/prapathaka-06/05-khandy-13-16' },
                  ],
                },
                {
                  label: '7. Prapāṭhaka: Bhūma-vidyā',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (51 manter)', slug: 'upanisady/chandogya/prapathaka-07' },
                    { label: '7.1–7.5 Khaṇḍy (Nārada a stupně 1–5)', slug: 'upanisady/chandogya/prapathaka-07/01-khandy-01-05' },
                    { label: '7.6–7.8 Khaṇḍy (Dhyāna, Vijñāna, Bala)', slug: 'upanisady/chandogya/prapathaka-07/02a-khandy-06-08' },
                    { label: '7.9–7.12 Khaṇḍy (Anna až Ākāśa)', slug: 'upanisady/chandogya/prapathaka-07/02b-khandy-09-12' },
                    { label: '7.13–7.22 Khaṇḍy (Prāṇa, Satya, štěstí)', slug: 'upanisady/chandogya/prapathaka-07/03-khandy-13-22' },
                    { label: '7.23–7.26 Khaṇḍy (Bhūman a Svarāṭ)', slug: 'upanisady/chandogya/prapathaka-07/04-khandy-23-26' },
                  ],
                },
                {
                  label: '8. Prapāṭhaka: Dahara a Prajāpati-vidyā',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (62 manter)', slug: 'upanisady/chandogya/prapathaka-08' },
                    { label: '8.1–8.2 Khaṇḍy (Dahara-vidyā)', slug: 'upanisady/chandogya/prapathaka-08/01-khandy-01-02' },
                    { label: '8.3–8.5 Khaṇḍy (Poklad, Most, Brahmacarya)', slug: 'upanisady/chandogya/prapathaka-08/02-khandy-03-05' },
                    { label: '8.6 Khaṇḍa (101 žil srdce)', slug: 'upanisady/chandogya/prapathaka-08/03-khanda-06' },
                    { label: '8.7–8.9 Khaṇḍy (Indra a Virocana)', slug: 'upanisady/chandogya/prapathaka-08/04-khandy-07-09' },
                    { label: '8.10–8.12 Khaṇḍy (Beztělesné Já)', slug: 'upanisady/chandogya/prapathaka-08/05-khandy-10-12' },
                    { label: '8.13–8.15 Khaṇḍy (Závěr a Na ca punar āvartate)', slug: 'upanisady/chandogya/prapathaka-08/06-khandy-13-15' },
                  ],
                },
              ],
            },
            {
              label: 'Bṛhadāraṇyaka-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (6 Adhyāy)', slug: 'upanisady/brihadaranyaka' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/brihadaranyaka/00-santi-patha-a-uvod' },
                {
                  label: '1. Adhyāya: Madhu-kāṇḍa I',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (80 manter)', slug: 'upanisady/brihadaranyaka/adhyaya-01' },
                    { label: '1.1–1.2 Brāhmaṇy (Aśvamedha a Agni)', slug: 'upanisady/brihadaranyaka/adhyaya-01/01-brahmany-1-2' },
                    { label: '1.3 Brāhmaṇa I (Udgītha a Prāṇa)', slug: 'upanisady/brihadaranyaka/adhyaya-01/02-brahmana-3a' },
                    { label: '1.3 Brāhmaṇa II (Asato mā sad gamaya)', slug: 'upanisady/brihadaranyaka/adhyaya-01/03-brahmana-3b' },
                    { label: '1.4 Brāhmaṇa I (Puruṣavidha a Avyākṛta)', slug: 'upanisady/brihadaranyaka/adhyaya-01/04-brahmana-4a' },
                    { label: '1.4 Brāhmaṇa II (Ahaṃ brahmāsmi)', slug: 'upanisady/brihadaranyaka/adhyaya-01/05-brahmana-4b' },
                    { label: '1.5 Brāhmaṇa I (Saptānna — Sedm potrav)', slug: 'upanisady/brihadaranyaka/adhyaya-01/06-brahmana-5a' },
                    { label: '1.5–1.6 Brāhmaṇy (Saṃpratti a Nāma-rūpa)', slug: 'upanisady/brihadaranyaka/adhyaya-01/07-brahmany-5b-6' },
                  ],
                },
                {
                  label: '2. Adhyāya: Madhu-kāṇḍa II',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (66 manter)', slug: 'upanisady/brihadaranyaka/adhyaya-02' },
                    { label: '2.1 Brāhmaṇa I (Bālāki a Ajātaśatru)', slug: 'upanisady/brihadaranyaka/adhyaya-02/01-brahmana-1a' },
                    { label: '2.1 Brāhmaṇa II (Spící muž a Satyasya satyam)', slug: 'upanisady/brihadaranyaka/adhyaya-02/02-brahmana-1b' },
                    { label: '2.2–2.3 Brāhmaṇy (Śiśu a Neti neti)', slug: 'upanisady/brihadaranyaka/adhyaya-02/03-brahmany-2-3' },
                    { label: '2.4 Brāhmaṇa (Rozhovor s Maitréjí)', slug: 'upanisady/brihadaranyaka/adhyaya-02/04-brahmana-4' },
                    { label: '2.5 Brāhmaṇa I (Madhu-vidyā)', slug: 'upanisady/brihadaranyaka/adhyaya-02/05-brahmana-5a' },
                    { label: '2.5–2.6 Brāhmaṇy (Indro māyābhiḥ a Vaṃśa)', slug: 'upanisady/brihadaranyaka/adhyaya-02/06-brahmany-5b-6' },
                  ],
                },
                {
                  label: '3. Adhyāya: Muni-kāṇḍa I (Debaty)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (92 manter)', slug: 'upanisady/brihadaranyaka/adhyaya-03' },
                    { label: '3.1 Brāhmaṇa (Aśvala — 1 000 krav)', slug: 'upanisady/brihadaranyaka/adhyaya-03/01-brahmana-1' },
                    { label: '3.2–3.3 Brāhmaṇy (Ārtabhāga a Bhujyu)', slug: 'upanisady/brihadaranyaka/adhyaya-03/02-brahmany-2-3' },
                    { label: '3.4–3.6 Brāhmaṇy (Uṣasta, Kahola, Gārgī I)', slug: 'upanisady/brihadaranyaka/adhyaya-03/03-brahmany-4-6' },
                    { label: '3.7 Brāhmaṇa I (Antaryāmin v kosmu)', slug: 'upanisady/brihadaranyaka/adhyaya-03/04-brahmana-7a' },
                    { label: '3.7 Brāhmaṇa II (Antaryāmin v bytostech)', slug: 'upanisady/brihadaranyaka/adhyaya-03/05-brahmana-7b' },
                    { label: '3.8 Brāhmaṇa (Gārgī II — Akṣara)', slug: 'upanisady/brihadaranyaka/adhyaya-03/06-brahmana-8' },
                    { label: '3.9 Brāhmaṇa I (Śākalya — 3 306 → 1)', slug: 'upanisady/brihadaranyaka/adhyaya-03/07-brahmana-9a' },
                    { label: '3.9 Brāhmaṇa II (Vijñānam ānandaṃ brahma)', slug: 'upanisady/brihadaranyaka/adhyaya-03/08-brahmana-9b' },
                  ],
                },
                {
                  label: '4. Adhyāya: Muni-kāṇḍa II (Džanaka)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (92 manter)', slug: 'upanisady/brihadaranyaka/adhyaya-04' },
                    { label: '4.1–4.2 Brāhmaṇy (Šest učitelů a Abhaya)', slug: 'upanisady/brihadaranyaka/adhyaya-04/01-brahmany-1-2' },
                    { label: '4.3 Brāhmaṇa I (Jyotir-brāhmaṇa)', slug: 'upanisady/brihadaranyaka/adhyaya-04/02-brahmana-3a' },
                    { label: '4.3 Brāhmaṇa II (Asaṅga Puruṣa)', slug: 'upanisady/brihadaranyaka/adhyaya-04/03-brahmana-3b' },
                    { label: '4.3 Brāhmaṇa III (Parama Ānanda)', slug: 'upanisady/brihadaranyaka/adhyaya-04/04-brahmana-3c' },
                    { label: '4.4 Brāhmaṇa I (Brahmaiva san brahmāpyeti)', slug: 'upanisady/brihadaranyaka/adhyaya-04/05-brahmana-4a' },
                    { label: '4.4 Brāhmaṇa II (Mahān aja ātmā)', slug: 'upanisady/brihadaranyaka/adhyaya-04/06-brahmana-4b' },
                    { label: '4.5 Brāhmaṇa I (Maitréjí II — 1. část)', slug: 'upanisady/brihadaranyaka/adhyaya-04/07-brahmana-5a' },
                    { label: '4.5–4.6 Brāhmaṇy (Avināśī Ātmā a Vaṃśa II)', slug: 'upanisady/brihadaranyaka/adhyaya-04/08-brahmany-5b-6' },
                  ],
                },
                {
                  label: '5. Adhyāya: Khila-kāṇḍa I',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (33 manter)', slug: 'upanisady/brihadaranyaka/adhyaya-05' },
                    { label: '5.1–5.5 Brāhmaṇy (Pūrṇam adaḥ a Da-da-da)', slug: 'upanisady/brihadaranyaka/adhyaya-05/01-brahmany-1-5' },
                    { label: '5.6–5.13 Brāhmaṇy (Manomaya, Tapas, Prāṇa)', slug: 'upanisady/brihadaranyaka/adhyaya-05/02-brahmany-6-13' },
                    { label: '5.14–5.15 Brāhmaṇy (Gāyatrī a Hiraṇmayena)', slug: 'upanisady/brihadaranyaka/adhyaya-05/03-brahmany-14-15' },
                  ],
                },
                {
                  label: '6. Adhyāya: Khila-kāṇḍa II',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (75 manter)', slug: 'upanisady/brihadaranyaka/adhyaya-06' },
                    { label: '6.1 Brāhmaṇa (Prāṇa-saṃvāda)', slug: 'upanisady/brihadaranyaka/adhyaya-06/01-brahmana-1' },
                    { label: '6.2 Brāhmaṇa (Pañcāgni-vidyā)', slug: 'upanisady/brihadaranyaka/adhyaya-06/02-brahmana-2' },
                    { label: '6.3 Brāhmaṇa (Obřad Mantha a Madhu)', slug: 'upanisady/brihadaranyaka/adhyaya-06/03-brahmana-3' },
                    { label: '6.4 Brāhmaṇa I (Rodinné obřady)', slug: 'upanisady/brihadaranyaka/adhyaya-06/04-brahmana-4a' },
                    { label: '6.4 Brāhmaṇa II (Paṇḍitā duhitā a Jātakarman)', slug: 'upanisady/brihadaranyaka/adhyaya-06/05-brahmana-4b' },
                    { label: '6.5 Brāhmaṇa (Závěrečný Vaṃśa)', slug: 'upanisady/brihadaranyaka/adhyaya-06/06-brahmana-5' },
                  ],
                },
              ],
            },
            {
              label: 'Śvetāśvatara-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (6 kapitol · 113 manter)', slug: 'upanisady/svetasvatara' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/svetasvatara/00-santi-patha-a-uvod' },
                { label: '1. Adhyāya (Mantry 1.1–1.16)', slug: 'upanisady/svetasvatara/01-adhyaya-01' },
                { label: '2. Adhyāya (Mantry 2.1–2.17)', slug: 'upanisady/svetasvatara/02-adhyaya-02' },
                { label: '3. Adhyāya (Mantry 3.1–3.21)', slug: 'upanisady/svetasvatara/03-adhyaya-03' },
                { label: '4. Adhyāya (Mantry 4.1–4.22)', slug: 'upanisady/svetasvatara/04-adhyaya-04' },
                { label: '5. Adhyāya (Mantry 5.1–5.14)', slug: 'upanisady/svetasvatara/05-adhyaya-05' },
                { label: '6. Adhyāya (Mantry 6.1–6.23)', slug: 'upanisady/svetasvatara/06-adhyaya-06' },
              ],
            },
            {
              label: 'Nṛsiṃha-pūrva-tāpanīya-upaniṣad',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (5 Upanišad · 31 oddílů)', slug: 'upanisady/nrsimha-purva-tapaniya' },
                { label: 'Śānti-pāṭha a Šankarův úvod', slug: 'upanisady/nrsimha-purva-tapaniya/00-santi-patha-a-uvod' },
                { label: '1. Upaniṣad (Prathamopaniṣad · 1.1–1.7)', slug: 'upanisady/nrsimha-purva-tapaniya/01-prathamopanisad' },
                { label: '2. Upaniṣad (Dvitīyopaniṣad · 2.1–2.4)', slug: 'upanisady/nrsimha-purva-tapaniya/02-dvitiyopanisad' },
                { label: '3. Upaniṣad (Tṛtīyopaniṣad · 3.1–3.6)', slug: 'upanisady/nrsimha-purva-tapaniya/03-trtiyopanisad' },
                { label: '4. Upaniṣad (Caturthopaniṣad · 4.1–4.4)', slug: 'upanisady/nrsimha-purva-tapaniya/04-caturthopanisad' },
                { label: '5. Upaniṣad (Pañcamopaniṣad · 5.1–5.10)', slug: 'upanisady/nrsimha-purva-tapaniya/05-pancamopanisad' },
              ],
            },
          ],
        },
        {
          label: 'Prakarana granthas',
          collapsed: true,
          items: [
            { label: 'Přehled pomocných textů', slug: 'prakarana-granthas' },
            {
              label: 'Átmabódha (Probuzení k Já)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (68 veršů)', slug: 'atmabodha' },
                { label: 'Verše 1–10', slug: 'atmabodha/01-verse-01-10' },
                { label: 'Verše 11–20', slug: 'atmabodha/02-verse-11-20' },
                { label: 'Verše 21–30', slug: 'atmabodha/03-verse-21-30' },
                { label: 'Verše 31–40', slug: 'atmabodha/04-verse-31-40' },
                { label: 'Verše 41–50', slug: 'atmabodha/05-verse-41-50' },
                { label: 'Verše 51–60', slug: 'atmabodha/06-verse-51-60' },
                { label: 'Verše 61–68', slug: 'atmabodha/07-verse-61-68' },
              ],
            },
            {
              label: 'Tattvabódha (Poznání pravdy)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (40 oddílů)', slug: 'tattvabodha' },
                { label: 'Oddíly 1–6 (Sādhana-catuṣṭaya)', slug: 'tattvabodha/01-uvod-a-sadhana-catustaya' },
                { label: 'Oddíly 7–12 (Tři těla a tři stavy)', slug: 'tattvabodha/02-tri-tela-a-tri-stavy' },
                { label: 'Oddíly 13–18 (Pět obalů a Sat-cit-ānanda)', slug: 'tattvabodha/03-pet-obalu-a-sat-cit-ananda' },
                { label: 'Oddíly 19–25 (Kosmologie a Pañcīkaraṇa)', slug: 'tattvabodha/04-stvoreni-vesmiru-a-pancikarana' },
                { label: 'Oddíly 26–30 (Velký výrok Tat tvam asi)', slug: 'tattvabodha/05-jednota-jivy-a-isvary-tat-tvam-asi' },
                { label: 'Oddíly 31–36 (Jīvanmukta a tři karmy)', slug: 'tattvabodha/06-jivanmukta-a-tri-druhy-karmy' },
                { label: 'Oddíly 37–40 (Videhamukti a závěr)', slug: 'tattvabodha/07-vyvrcholeni-poznani-a-phala-sruti' },
              ],
            },
            {
              label: 'Vivekačúdámani (Klenot rozlišování)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (580 veršů)', slug: 'vivekacudamani' },
                {
                  label: '1. část (Verše 1–107)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (1. část)', slug: 'vivekacudamani/cast-01' },
                    { label: 'Verše 1–18 (Maṅgalācaraṇa)', slug: 'vivekacudamani/cast-01/01-verse-001-018' },
                    { label: 'Verše 19–36 (Sādhana-catuṣṭaya a Bhakti)', slug: 'vivekacudamani/cast-01/02-verse-019-036' },
                    { label: 'Verše 37–54 (Setkání s guruem)', slug: 'vivekacudamani/cast-01/03-verse-037-054' },
                    { label: 'Verše 55–71 (Vlastní vhled)', slug: 'vivekacudamani/cast-01/04-verse-055-071' },
                    { label: 'Verše 72–89 (Hrubé tělo a smysly)', slug: 'vivekacudamani/cast-01/05-verse-072-089' },
                    { label: 'Verše 90–107 (Jemné tělo)', slug: 'vivekacudamani/cast-01/06-verse-090-107' },
                  ],
                },
                {
                  label: '2. část (Verše 108–212)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (2. část)', slug: 'vivekacudamani/cast-02' },
                    { label: 'Verše 108–124 (Māyā a guny)', slug: 'vivekacudamani/cast-02/01-verse-108-124' },
                    { label: 'Verše 125–141 (Ātman a Adhyāsa)', slug: 'vivekacudamani/cast-02/02-verse-125-141' },
                    { label: 'Verše 142–164 (Annamaya-kośa)', slug: 'vivekacudamani/cast-02/03-verse-142-164' },
                    { label: 'Verše 165–183 (Prāṇamaya a Manomaya)', slug: 'vivekacudamani/cast-02/04-verse-165-183' },
                    { label: 'Verše 184–199 (Vijñānamaya-kośa)', slug: 'vivekacudamani/cast-02/05-verse-184-199' },
                    { label: 'Verše 200–212 (Ānandamaya-kośa)', slug: 'vivekacudamani/cast-02/06-verse-200-212' },
                  ],
                },
                {
                  label: '3. část (Verše 213–315)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (3. část)', slug: 'vivekacudamani/cast-03' },
                    { label: 'Verše 213–229 (Podstata Brahman)', slug: 'vivekacudamani/cast-03/01-verse-213-229' },
                    { label: 'Verše 230–246 (Nedvojné Brahman)', slug: 'vivekacudamani/cast-03/02-verse-230-246' },
                    { label: 'Verše 247–264 (Tat tvam asi)', slug: 'vivekacudamani/cast-03/03-verse-247-264' },
                    { label: 'Verše 265–281 (Zánik trojích vāsan)', slug: 'vivekacudamani/cast-03/04-verse-265-281' },
                    { label: 'Verše 282–298 (Vykořenění ahaṅkāry)', slug: 'vivekacudamani/cast-03/05-verse-282-298' },
                    { label: 'Verše 299–315 (Vítězství nad egoismem)', slug: 'vivekacudamani/cast-03/06-verse-299-315' },
                  ],
                },
                {
                  label: '4. část (Verše 316–415)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (4. část)', slug: 'vivekacudamani/cast-04' },
                    { label: 'Verše 316–332 (Varování před pramādou)', slug: 'vivekacudamani/cast-04/01-verse-316-332' },
                    { label: 'Verše 333–349 (Bdělost a zánik klamu)', slug: 'vivekacudamani/cast-04/02-verse-333-349' },
                    { label: 'Verše 350–366 (Nirvikalpa-samādhi)', slug: 'vivekacudamani/cast-04/03-verse-350-366' },
                    { label: 'Verše 367–382 (Vācārambhaṇa)', slug: 'vivekacudamani/cast-04/04-verse-367-382' },
                    { label: 'Verše 383–399 (Ahaṃ brahmāsmi)', slug: 'vivekacudamani/cast-04/05-verse-383-399' },
                    { label: 'Verše 400–415 (Přímý vhled)', slug: 'vivekacudamani/cast-04/06-verse-400-415' },
                  ],
                },
                {
                  label: '5. část (Verše 416–496)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (5. část)', slug: 'vivekacudamani/cast-05' },
                    { label: 'Verše 416–432 (Znaky jīvanmukty)', slug: 'vivekacudamani/cast-05/01-verse-416-432' },
                    { label: 'Verše 433–448 (Svoboda od dvojnosti)', slug: 'vivekacudamani/cast-05/02-verse-433-448' },
                    { label: 'Verše 449–464 (Prārabdha-karma)', slug: 'vivekacudamani/cast-05/03-verse-449-464' },
                    { label: 'Verše 465–480 (Neposkvrněné Brahman)', slug: 'vivekacudamani/cast-05/04-verse-465-480' },
                    { label: 'Verše 481–496 (Probuzení po samādhi)', slug: 'vivekacudamani/cast-05/05-verse-481-496' },
                  ],
                },
                {
                  label: '6. část (Verše 497–580)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (6. část)', slug: 'vivekacudamani/cast-06' },
                    { label: 'Verše 497–513 (Radostný hymnus žáka)', slug: 'vivekacudamani/cast-06/01-verse-497-513' },
                    { label: 'Verše 514–530 (Odpověď učitele)', slug: 'vivekacudamani/cast-06/02-verse-514-530' },
                    { label: 'Verše 531–547 (Svobodný život mudrce)', slug: 'vivekacudamani/cast-06/03-verse-531-547' },
                    { label: 'Verše 548–564 (Videhamukti)', slug: 'vivekacudamani/cast-06/04-verse-548-564' },
                    { label: 'Verše 565–580 (Rozloučení a Phala-śruti)', slug: 'vivekacudamani/cast-06/05-verse-565-580' },
                  ],
                },
              ],
            },
            {
              label: 'Aparokṣānubhūti (Přímé zakoušení)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (144 veršů)', slug: 'aparoksanubhuti' },
                { label: 'Verše 1–18 (Příprava a Vicāra)', slug: 'aparoksanubhuti/01-verse-001-018' },
                { label: 'Verše 19–36 (Odmítnutí tělesnosti)', slug: 'aparoksanubhuti/02-verse-019-036' },
                { label: 'Verše 37–54 (Jednota Ātmanu a Brahman)', slug: 'aparoksanubhuti/03-verse-037-054' },
                { label: 'Verše 55–72 (Klam promítání — Adhyāsa)', slug: 'aparoksanubhuti/04-verse-055-072' },
                { label: 'Verše 73–90 (Příčina a účinek)', slug: 'aparoksanubhuti/05-verse-073-090' },
                { label: 'Verše 91–108 (Prārabdha a jóga I)', slug: 'aparoksanubhuti/06-verse-091-108' },
                { label: 'Verše 109–126 (Védántská jóga II)', slug: 'aparoksanubhuti/07-verse-109-126' },
                { label: 'Verše 127–144 (Samādhi a závěr)', slug: 'aparoksanubhuti/08-verse-127-144' },
              ],
            },
            {
              label: 'Upadéšasáhasrí (Tisíc poučení)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (6 svazků)', slug: 'upadesasahasri' },
                {
                  label: '1. svazek: Gadyabandha (§§ 1–116)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (1. svazek)', slug: 'upadesasahasri/gadya' },
                    { label: '1. kap. I: Metodika učitele (1.1–1.22)', slug: 'upadesasahasri/gadya/01-kapitola-1a-par-01-22' },
                    { label: '1. kap. II: Kvalifikace a praxe (1.23–1.44)', slug: 'upadesasahasri/gadya/02-kapitola-1b-par-23-44' },
                    { label: '2. kap. I: Dialog o saṃsáře (2.45–2.66)', slug: 'upadesasahasri/gadya/03-kapitola-2a-par-45-66' },
                    { label: '2. kap. II: Svědek a Avagati (2.67–2.88)', slug: 'upadesasahasri/gadya/04-kapitola-2b-par-67-88' },
                    { label: '2. kap. III: Rozpuštění omylu (2.89–2.111)', slug: 'upadesasahasri/gadya/05-kapitola-2c-par-89-111' },
                    { label: '3. kap.: Parisaṅkhyāna (3.112–3.116)', slug: 'upadesasahasri/gadya/06-kapitola-3-par-112-116' },
                  ],
                },
                {
                  label: '2. svazek: Padyabandha I (Kap. 1–13)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (2. svazek)', slug: 'upadesasahasri/padya-01-13' },
                    { label: '1. kap.: Upodghāta (1.1–1.26)', slug: 'upadesasahasri/padya-01-13/01-kapitola-01' },
                    { label: 'Kap. 2–6: Pratiṣedha–Viśeṣaṇāpoha', slug: 'upadesasahasri/padya-01-13/02-kapitoly-02-06' },
                    { label: 'Kap. 7–9: Buddhyārūḍha–Vyāpitva', slug: 'upadesasahasri/padya-01-13/03-kapitoly-07-09' },
                    { label: 'Kap. 10–11: Dṛśi a Īkṣitṛtva', slug: 'upadesasahasri/padya-01-13/04-kapitoly-10-11' },
                    { label: '12. kap.: Prakāśa (12.1–12.19)', slug: 'upadesasahasri/padya-01-13/05-kapitola-12' },
                    { label: '13. kap.: Acakṣuṣṭva (13.1–13.27)', slug: 'upadesasahasri/padya-01-13/06-kapitola-13' },
                  ],
                },
                {
                  label: '3. svazek: Padyabandha II (Kap. 14–15)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (3. svazek)', slug: 'upadesasahasri/padya-14-15' },
                    { label: '14. kap. I: Svapna-smṛti (14.1–14.25)', slug: 'upadesasahasri/padya-14-15/01-kapitola-14a-01-25' },
                    { label: '14. kap. II: Svapna-smṛti (14.26–14.50)', slug: 'upadesasahasri/padya-14-15/02-kapitola-14b-26-50' },
                    { label: '15. kap. I: Nānyad-anyat (15.1–15.27)', slug: 'upadesasahasri/padya-14-15/03-kapitola-15a-01-27' },
                    { label: '15. kap. II: Nānyad-anyat (15.28–15.54)', slug: 'upadesasahasri/padya-14-15/04-kapitola-15b-28-54' },
                  ],
                },
                {
                  label: '4. svazek: Padyabandha III (Kap. 16–17)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (4. svazek)', slug: 'upadesasahasri/padya-16-17' },
                    { label: '16. kap. I: Pārthiva (16.1–16.25)', slug: 'upadesasahasri/padya-16-17/01-kapitola-16a-01-25' },
                    { label: '16. kap. II: Pārthiva (16.26–16.50)', slug: 'upadesasahasri/padya-16-17/02-kapitola-16b-26-50' },
                    { label: '16. kap. III: Pārthiva (16.51–16.74)', slug: 'upadesasahasri/padya-16-17/03-kapitola-16c-51-74' },
                    { label: '17. kap. I: Samyag-mati (17.1–17.30)', slug: 'upadesasahasri/padya-16-17/04-kapitola-17a-01-30' },
                    { label: '17. kap. II: Samyag-mati (17.31–17.60)', slug: 'upadesasahasri/padya-16-17/05-kapitola-17b-31-60' },
                    { label: '17. kap. III: Samyag-mati (17.61–17.88)', slug: 'upadesasahasri/padya-16-17/06-kapitola-17c-61-89' },
                  ],
                },
                {
                  label: '5. svazek: Kap. 18 I (18.1–18.116)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (5. svazek)', slug: 'upadesasahasri/padya-18a' },
                    { label: 'Verše 18.1–18.20 (Niyoga a mokṣa)', slug: 'upadesasahasri/padya-18a/01-verse-001-020' },
                    { label: 'Verše 18.21–18.40 (Teorie odrazu)', slug: 'upadesasahasri/padya-18a/02-verse-021-040' },
                    { label: 'Verše 18.41–18.60 (Buddhi-vṛtti)', slug: 'upadesasahasri/padya-18a/03-verse-041-060' },
                    { label: 'Verše 18.61–18.80 (Slovo „já“)', slug: 'upadesasahasri/padya-18a/04-verse-061-080' },
                    { label: 'Verše 18.81–18.98 (Anvaya-vyatireka)', slug: 'upadesasahasri/padya-18a/05-verse-081-098' },
                    { label: 'Verše 18.99–18.116 (Śabda-pramāṇa)', slug: 'upadesasahasri/padya-18a/06-verse-099-116' },
                  ],
                },
                {
                  label: '6. svazek: Kap. 18 II a 19 (18.117–19.28)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (6. svazek)', slug: 'upadesasahasri/padya-18b-19' },
                    { label: 'Verše 18.117–18.136 (Přímý vhled)', slug: 'upadesasahasri/padya-18b-19/01-verse-117-136' },
                    { label: 'Verše 18.137–18.156 (Polemika)', slug: 'upadesasahasri/padya-18b-19/02-verse-137-156' },
                    { label: 'Verše 18.157–18.176 (Nīlotpala)', slug: 'upadesasahasri/padya-18b-19/03-verse-157-176' },
                    { label: 'Verše 18.177–18.196 (Desátý muž)', slug: 'upadesasahasri/padya-18b-19/04-verse-177-196' },
                    { label: 'Verše 18.197–18.211 (Ahaṃ brahmāsmi)', slug: 'upadesasahasri/padya-18b-19/05-verse-197-214' },
                    { label: 'Verše 18.212–18.229 (Závěr 18. kap.)', slug: 'upadesasahasri/padya-18b-19/06-verse-215-232' },
                    { label: '19. kap.: Jvara-nāśa (19.1–19.28)', slug: 'upadesasahasri/padya-18b-19/07-kapitola-19' },
                  ],
                },
              ],
            },
            {
              label: 'Pañcīkaraṇam',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (7 oddílů prózy)', slug: 'pancikaranam' },
                { label: 'Oddíly 1–7 (Pañcīkaraṇa, Oṃ a samādhi)', slug: 'pancikaranam/01-oddily-01-07' },
              ],
            },
            {
              label: 'Sādhana-pañcakam',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (5 veršů · 40 pokynů)', slug: 'sadhana-pancakam' },
                { label: 'Verše 1–5 (40 pokynů duchovní praxe)', slug: 'sadhana-pancakam/01-verse-01-05' },
              ],
            },
            {
              label: 'Hastāmalakīya',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (14 veršů)', slug: 'hastamalakiya' },
                { label: 'Verše 1–14 (Rozhovor Šankary s Hastāmalakou)', slug: 'hastamalakiya/01-verse-01-14' },
              ],
            },
            {
              label: 'Vākyavṛtti',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (53 veršů · Tat tvam asi)', slug: 'vakyavrtti' },
                { label: 'Verše 1–18 (Otázka žáka a tvam-pada)', slug: 'vakyavrtti/01-verse-01-18' },
                { label: 'Verše 19–36 (Pět obalů a Svědek sākṣī)', slug: 'vakyavrtti/02-verse-19-36' },
                { label: 'Verše 37–53 (Tat-pada, lakṣaṇā a jīvanmukti)', slug: 'vakyavrtti/03-verse-37-53' },
              ],
            },
            {
              label: 'Śataślokī (100 + 1 verš)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (100 + 1 verš)', slug: 'satasloki' },
                { label: 'Verše 1–20', slug: 'satasloki/01-verse-001-020' },
                { label: 'Verše 21–40', slug: 'satasloki/02-verse-021-040' },
                { label: 'Verše 41–60', slug: 'satasloki/03-verse-041-060' },
                { label: 'Verše 61–80', slug: 'satasloki/04-verse-061-080' },
                { label: 'Verše 81–101 (Závěr a kolofon)', slug: 'satasloki/05-verse-081-101' },
              ],
            },
            {
              label: 'Prabodha-sudhākara (257 veršů)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (19 oddílů · 257 veršů)', slug: 'prabodha-sudhakara' },
                { label: '1. oddíl: Deha-nindā (Verše 1–28)', slug: 'prabodha-sudhakara/01-kapitola-01' },
                { label: '2.–3. oddíl: Viṣaya- a Mano-nindā (29–54)', slug: 'prabodha-sudhakara/02-kapitoly-02-03' },
                { label: '4.–6. oddíl: Kázeň a vairāgya (55–85)', slug: 'prabodha-sudhakara/03-kapitoly-04-06' },
                { label: '7.–9. oddíl: Ātman, māyā a liṅgadeha (86–118)', slug: 'prabodha-sudhakara/04-kapitoly-07-09' },
                { label: '10.–12. oddíl: Advaita a svaprakāśatā (119–143)', slug: 'prabodha-sudhakara/05-kapitoly-10-12' },
                { label: '13.–15. oddíl: Nāda, manolaya a prabodha (144–165)', slug: 'prabodha-sudhakara/06-kapitoly-13-15' },
                { label: '16.–17. oddíl: Bhakti a dhyāna (166–193)', slug: 'prabodha-sudhakara/07-kapitoly-16-17' },
                { label: '18. oddíl: Jednota saguṇa a nirguṇa (194–226)', slug: 'prabodha-sudhakara/08-kapitola-18' },
                { label: '19. oddíl: Milost Pána a závěr (227–257)', slug: 'prabodha-sudhakara/09-kapitola-19' },
              ],
            },
            {
              label: 'Naiṣkarmyasiddhi (Stav bez činnosti)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (4 kapitoly · 423 veršů)', slug: 'naiskarmyasiddhi' },
                {
                  label: '1. část: 1. a 2. kapitola (219 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (1. část)', slug: 'naiskarmyasiddhi/cast-01' },
                    { label: '1. kap. I: Cesta činu a poznání (1.1–1.25)', slug: 'naiskarmyasiddhi/cast-01/01-kapitola-01a-01-25' },
                    { label: '1. kap. II: Očista mysli a samuccaya (1.26–1.50)', slug: 'naiskarmyasiddhi/cast-01/02-kapitola-01b-26-50' },
                    { label: '1. kap. III: Světlo poznání a karma (1.51–1.75)', slug: 'naiskarmyasiddhi/cast-01/03-kapitola-01c-51-75' },
                    { label: '1. kap. IV: Vyvrácení niyogy (1.76–1.100)', slug: 'naiskarmyasiddhi/cast-01/04-kapitola-01d-76-100' },
                    { label: '2. kap. I: Význam slova Tvam (2.1–2.30)', slug: 'naiskarmyasiddhi/cast-01/05-kapitola-02a-01-30' },
                    { label: '2. kap. II: Svědek a svaprakāśa (2.31–2.60)', slug: 'naiskarmyasiddhi/cast-01/06-kapitola-02b-31-60' },
                    { label: '2. kap. III: Sāṅkhya a nyāya (2.61–2.90)', slug: 'naiskarmyasiddhi/cast-01/07-kapitola-02c-61-90' },
                    { label: '2. kap. IV: Buddhismus a závěr (2.91–2.119)', slug: 'naiskarmyasiddhi/cast-01/08-kapitola-02d-91-119' },
                  ],
                },
                {
                  label: '2. část: 3. a 4. kapitola (204 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (2. část)', slug: 'naiskarmyasiddhi/cast-02' },
                    { label: '3. kap. I: Výrok Tat tvam asi (3.1–3.32)', slug: 'naiskarmyasiddhi/cast-02/01-kapitola-03a-01-32' },
                    { label: '3. kap. II: Avidyā a desátý muž (3.33–3.64)', slug: 'naiskarmyasiddhi/cast-02/02-kapitola-03b-33-64' },
                    { label: '3. kap. III: Zrcadlo a prasaṅkhyāna (3.65–3.95)', slug: 'naiskarmyasiddhi/cast-02/03-kapitola-03c-65-95' },
                    { label: '3. kap. IV: Zánik nevědomosti (3.96–3.126)', slug: 'naiskarmyasiddhi/cast-02/04-kapitola-03d-96-126' },
                    { label: '4. kap. I: Shrnutí 1. a 2. kap. (4.1–4.26)', slug: 'naiskarmyasiddhi/cast-02/05-kapitola-04a-01-26' },
                    { label: '4. kap. II: Šankara a Gauḍapāda (4.27–4.52)', slug: 'naiskarmyasiddhi/cast-02/06-kapitola-04b-27-52' },
                    { label: '4. kap. III: Jīvanmukta a závěr (4.53–4.78)', slug: 'naiskarmyasiddhi/cast-02/07-kapitola-04c-53-78' },
                  ],
                },
              ],
            },
            {
              label: 'Dṛg-dṛśya-viveka (Vidoucí a viděné)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (46 veršů)', slug: 'drg-drsya-viveka' },
                { label: 'Verše 1–15 (Dṛk–dṛśya a māyā)', slug: 'drg-drsya-viveka/01-verse-01-15' },
                { label: 'Verše 16–31 (Šest druhů samādhi)', slug: 'drg-drsya-viveka/02-verse-16-31' },
                { label: 'Verše 32–46 (Trojí jīva a jīvanmukti)', slug: 'drg-drsya-viveka/03-verse-32-46' },
              ],
            },
            {
              label: 'Pañcadaśī (Patnáct kapitol)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (15 kapitol)', slug: 'pancadasi' },
                {
                  label: '1. svazek: Kapitoly 1–2 (174 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (1. svazek)', slug: 'pancadasi/kapitoly-01-02' },
                    { label: '1. kap. I: Tattvaviveka (1.1–1.22)', slug: 'pancadasi/kapitoly-01-02/01-kapitola-01a-01-22' },
                    { label: '1. kap. II: Tattvaviveka (1.23–1.44)', slug: 'pancadasi/kapitoly-01-02/02-kapitola-01b-23-44' },
                    { label: '1. kap. III: Tattvaviveka (1.45–1.65)', slug: 'pancadasi/kapitoly-01-02/03-kapitola-01c-45-65' },
                    { label: '2. kap. I: Bhūtaviveka (2.1–2.28)', slug: 'pancadasi/kapitoly-01-02/04-kapitola-02a-01-28' },
                    { label: '2. kap. II: Bhūtaviveka (2.29–2.56)', slug: 'pancadasi/kapitoly-01-02/05-kapitola-02b-29-56' },
                    { label: '2. kap. III: Bhūtaviveka (2.57–2.83)', slug: 'pancadasi/kapitoly-01-02/06-kapitola-02c-57-83' },
                    { label: '2. kap. IV: Bhūtaviveka (2.84–2.109)', slug: 'pancadasi/kapitoly-01-02/07-kapitola-02d-84-109' },
                  ],
                },
                {
                  label: '2. svazek: Kapitoly 3–5 (120 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (2. svazek)', slug: 'pancadasi/kapitoly-03-05' },
                    { label: '3. kap. I: Pañcakośaviveka (3.1–3.22)', slug: 'pancadasi/kapitoly-03-05/01-kapitola-03a-01-22' },
                    { label: '3. kap. II: Pañcakośaviveka (3.23–3.43)', slug: 'pancadasi/kapitoly-03-05/02-kapitola-03b-23-43' },
                    { label: '4. kap. I: Dvaitaviveka (4.1–4.23)', slug: 'pancadasi/kapitoly-03-05/03-kapitola-04a-01-23' },
                    { label: '4. kap. II: Dvaitaviveka (4.24–4.46)', slug: 'pancadasi/kapitoly-03-05/04-kapitola-04b-24-46' },
                    { label: '4. kap. III: Dvaitaviveka (4.47–4.69)', slug: 'pancadasi/kapitoly-03-05/05-kapitola-04c-47-69' },
                    { label: '5. kap.: Mahāvākyaviveka (5.1–5.8)', slug: 'pancadasi/kapitoly-03-05/06-kapitola-05-01-08' },
                  ],
                },
                {
                  label: '3. svazek: 6. kap. Citradīpa I (6.1–6.145)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (3. svazek)', slug: 'pancadasi/kapitola-06a' },
                    { label: 'Verše 6.1–6.24 (Plátno a 4 prostory)', slug: 'pancadasi/kapitola-06a/01-verse-001-024' },
                    { label: 'Verše 6.25–6.48 (Kūṭastha a cidābhāsa)', slug: 'pancadasi/kapitola-06a/02-verse-025-048' },
                    { label: 'Verše 6.49–6.72 (Adhyāsa a Sākṣī)', slug: 'pancadasi/kapitola-06a/03-verse-049-072' },
                    { label: 'Verše 6.73–6.96 (Bhrānti a svaprakāśa)', slug: 'pancadasi/kapitola-06a/04-verse-073-096' },
                    { label: 'Verše 6.97–6.120 (Školy a Ātman)', slug: 'pancadasi/kapitola-06a/05-verse-097-120' },
                    { label: 'Verše 6.121–6.145 (Māyā a Īśvara)', slug: 'pancadasi/kapitola-06a/06-verse-121-145' },
                  ],
                },
                {
                  label: '4. svazek: 6. kap. Citradīpa II (6.146–6.290)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (4. svazek)', slug: 'pancadasi/kapitola-06b' },
                    { label: 'Verše 6.146–6.169 (Antaryāmī a sṛṣṭi)', slug: 'pancadasi/kapitola-06b/01-verse-146-169' },
                    { label: 'Verše 6.170–6.193 (Īśvara a Hiraṇyagarbha)', slug: 'pancadasi/kapitola-06b/02-verse-170-193' },
                    { label: 'Verše 6.194–6.217 (Virāṭ a Īśvara-sṛṣṭi)', slug: 'pancadasi/kapitola-06b/03-verse-194-217' },
                    { label: 'Verše 6.218–6.241 (Mithyātva a sākṣātkāra)', slug: 'pancadasi/kapitola-06b/04-verse-218-241' },
                    { label: 'Verše 6.242–6.265 (Vyvrácení dualismu)', slug: 'pancadasi/kapitola-06b/05-verse-242-265' },
                    { label: 'Verše 6.266–6.290 (Jīvanmukti a závěr)', slug: 'pancadasi/kapitola-06b/06-verse-266-290' },
                  ],
                },
                {
                  label: '5. svazek: 7. kap. Tṛptidīpa I (7.1–7.149)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (5. svazek)', slug: 'pancadasi/kapitola-07a' },
                    { label: 'Verše 7.1–7.25 (Mantra a desátý muž)', slug: 'pancadasi/kapitola-07a/01-verse-001-025' },
                    { label: 'Verše 7.26–7.50 (Sedm stavů vědomí)', slug: 'pancadasi/kapitola-07a/02-verse-026-050' },
                    { label: 'Verše 7.51–7.75 (Parokṣa vs. aparokṣa)', slug: 'pancadasi/kapitola-07a/03-verse-051-075' },
                    { label: 'Verše 7.76–7.100 (Vākyavṛtti a bhāgalakṣaṇā)', slug: 'pancadasi/kapitola-07a/04-verse-076-100' },
                    { label: 'Verše 7.101–7.125 (Śravaṇa–manana–abhyāsa)', slug: 'pancadasi/kapitola-07a/05-verse-101-125' },
                    { label: 'Verše 7.126–7.149 (Rozlišování a vairāgya)', slug: 'pancadasi/kapitola-07a/06-verse-126-149' },
                  ],
                },
                {
                  label: '6. svazek: 7. kap. Tṛptidīpa II (7.150–7.298)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (6. svazek)', slug: 'pancadasi/kapitola-07b' },
                    { label: 'Verše 7.150–7.174 (Král a indrajāla)', slug: 'pancadasi/kapitola-07b/01-verse-150-174' },
                    { label: 'Verše 7.175–7.199 (Prārabdha a poznání)', slug: 'pancadasi/kapitola-07b/02-verse-175-199' },
                    { label: 'Verše 7.200–7.224 (Kūṭastha a tři těla)', slug: 'pancadasi/kapitola-07b/03-verse-200-224' },
                    { label: 'Verše 7.225–7.249 (Tři těla a vastusthiti)', slug: 'pancadasi/kapitola-07b/04-verse-225-249' },
                    { label: 'Verše 7.250–7.274 (Śokamokṣa a kṛtakṛtya)', slug: 'pancadasi/kapitola-07b/05-verse-250-274' },
                    { label: 'Verše 7.275–7.298 (Dhanyo ’ham a závěr)', slug: 'pancadasi/kapitola-07b/06-verse-275-298' },
                  ],
                },
                {
                  label: '7. svazek: Kapitoly 8–10 (260 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (7. svazek)', slug: 'pancadasi/kapitoly-08-10' },
                    { label: '8. kap. I: Kūṭasthadīpa (8.1–8.26)', slug: 'pancadasi/kapitoly-08-10/01-kapitola-08a-01-26' },
                    { label: '8. kap. II: Kūṭasthadīpa (8.27–8.52)', slug: 'pancadasi/kapitoly-08-10/02-kapitola-08b-27-52' },
                    { label: '8. kap. III: Kūṭasthadīpa (8.53–8.76)', slug: 'pancadasi/kapitoly-08-10/03-kapitola-08c-53-76' },
                    { label: '9. kap. I: Dhyānadīpa (9.1–9.27)', slug: 'pancadasi/kapitoly-08-10/04-kapitola-09a-01-27' },
                    { label: '9. kap. II: Dhyānadīpa (9.28–9.54)', slug: 'pancadasi/kapitoly-08-10/05-kapitola-09b-28-54' },
                    { label: '9. kap. III: Dhyānadīpa (9.55–9.80)', slug: 'pancadasi/kapitoly-08-10/06-kapitola-09c-55-80' },
                    { label: '9. kap. IV: Dhyānadīpa (9.81–9.106)', slug: 'pancadasi/kapitoly-08-10/07-kapitola-09d-81-106' },
                    { label: '9. kap. V: Dhyānadīpa (9.107–9.132)', slug: 'pancadasi/kapitoly-08-10/08-kapitola-09e-107-132' },
                    { label: '9. kap. VI: Dhyānadīpa (9.133–9.158)', slug: 'pancadasi/kapitoly-08-10/09-kapitola-09f-133-158' },
                    { label: '10. kap.: Nāṭakadīpa (10.1–10.26)', slug: 'pancadasi/kapitoly-08-10/10-kapitola-10-01-26' },
                  ],
                },
                {
                  label: '8. svazek: Kapitoly 11–12 (224 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (8. svazek)', slug: 'pancadasi/kapitoly-11-12' },
                    { label: '11. kap. I: Yogānanda (11.1–11.27)', slug: 'pancadasi/kapitoly-11-12/01-kapitola-11a-01-27' },
                    { label: '11. kap. II: Yogānanda (11.28–11.54)', slug: 'pancadasi/kapitoly-11-12/02-kapitola-11b-28-54' },
                    { label: '11. kap. III: Yogānanda (11.55–11.81)', slug: 'pancadasi/kapitoly-11-12/03-kapitola-11c-55-81' },
                    { label: '11. kap. IV: Yogānanda (11.82–11.108)', slug: 'pancadasi/kapitoly-11-12/04-kapitola-11d-82-108' },
                    { label: '11. kap. V: Yogānanda (11.109–11.134)', slug: 'pancadasi/kapitoly-11-12/05-kapitola-11e-109-134' },
                    { label: '12. kap. I: Ātmānanda (12.1–12.23)', slug: 'pancadasi/kapitoly-11-12/06-kapitola-12a-01-23' },
                    { label: '12. kap. II: Ātmānanda (12.24–12.46)', slug: 'pancadasi/kapitoly-11-12/07-kapitola-12b-24-46' },
                    { label: '12. kap. III: Ātmānanda (12.47–12.68)', slug: 'pancadasi/kapitoly-11-12/08-kapitola-12c-47-68' },
                    { label: '12. kap. IV: Ātmānanda (12.69–12.90)', slug: 'pancadasi/kapitoly-11-12/09-kapitola-12d-69-90' },
                  ],
                },
                {
                  label: '9. svazek: Kapitoly 13–15 (205 veršů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (9. svazek)', slug: 'pancadasi/kapitoly-13-15' },
                    { label: '13. kap. I: Advaitānanda (13.1–13.26)', slug: 'pancadasi/kapitoly-13-15/01-kapitola-13a-01-26' },
                    { label: '13. kap. II: Advaitānanda (13.27–13.52)', slug: 'pancadasi/kapitoly-13-15/02-kapitola-13b-27-52' },
                    { label: '13. kap. III: Advaitānanda (13.53–13.78)', slug: 'pancadasi/kapitoly-13-15/03-kapitola-13c-53-78' },
                    { label: '13. kap. IV: Advaitānanda (13.79–13.105)', slug: 'pancadasi/kapitoly-13-15/04-kapitola-13d-79-105' },
                    { label: '14. kap. I: Vidyānanda (14.1–14.22)', slug: 'pancadasi/kapitoly-13-15/05-kapitola-14a-01-22' },
                    { label: '14. kap. II: Vidyānanda (14.23–14.44)', slug: 'pancadasi/kapitoly-13-15/06-kapitola-14b-23-44' },
                    { label: '14. kap. III: Vidyānanda (14.45–14.65)', slug: 'pancadasi/kapitoly-13-15/07-kapitola-14c-45-65' },
                    { label: '15. kap.: Viṣayānanda (15.1–15.35)', slug: 'pancadasi/kapitoly-13-15/08-kapitola-15-01-35' },
                  ],
                },
              ],
            },
            {
              label: 'Jīvanmuktiviveka (Osvobození zaživa)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (5 prakaraṇ · 160 oddílů)', slug: 'jivanmukti-viveka' },
                {
                  label: '1. část: 1. a 2. Prakaraṇa (80 oddílů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (1. část)', slug: 'jivanmukti-viveka/cast-01' },
                    { label: '1. Prak. I: Důkazy jīvanmukti (1.1–1.20)', slug: 'jivanmukti-viveka/cast-01/01-prakarana-01a-01-20' },
                    { label: '1. Prak. II: Sthitaprajña a guṇātīta (1.21–1.40)', slug: 'jivanmukti-viveka/cast-01/02-prakarana-01b-21-40' },
                    { label: '2. Prak. I: Tři pilíře a vāsany (2.1–2.20)', slug: 'jivanmukti-viveka/cast-01/03-prakarana-02a-01-20' },
                    { label: '2. Prak. II: Čisté vāsany a ctnosti (2.21–2.40)', slug: 'jivanmukti-viveka/cast-01/04-prakarana-02b-21-40' },
                  ],
                },
                {
                  label: '2. část: 3., 4. a 5. Prakaraṇa (80 oddílů)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (2. část)', slug: 'jivanmukti-viveka/cast-02' },
                    { label: '3. Prak. I: Mano-nāśa a jóga (3.1–3.20)', slug: 'jivanmukti-viveka/cast-02/01-prakarana-03a-01-20' },
                    { label: '3. Prak. II: Sedm jñāna-bhūmik (3.21–3.40)', slug: 'jivanmukti-viveka/cast-02/02-prakarana-03b-21-40' },
                    { label: '4. Prak.: Účel a plody jīvanmukti (4.1–4.20)', slug: 'jivanmukti-viveka/cast-02/03-prakarana-04-01-20' },
                    { label: '5. Prak.: Vidvat-saṃnyāsa a závěr (5.1–5.20)', slug: 'jivanmukti-viveka/cast-02/04-prakarana-05-01-20' },
                  ],
                },
              ],
            },
            {
              label: 'Vedāntasāra (Esence védánty)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (227 oddílů)', slug: 'vedantasara' },
                {
                  label: '1. část: Anubandha & Adhyāropa (§§ 1–115)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (1. část)', slug: 'vedantasara/cast-01' },
                    { label: 'Oddíly 1–19 (Anubandha-catuṣṭaya)', slug: 'vedantasara/cast-01/01-oddily-001-019' },
                    { label: 'Oddíly 20–38 (Sādhana & Adhyāropa)', slug: 'vedantasara/cast-01/02-oddily-020-038' },
                    { label: 'Oddíly 39–57 (Īśvara, Prājña & śakti)', slug: 'vedantasara/cast-01/03-oddily-039-057' },
                    { label: 'Oddíly 58–76 (Jemné tělo)', slug: 'vedantasara/cast-01/04-oddily-058-076' },
                    { label: 'Oddíly 77–96 (Taijasa & pañcīkaraṇa)', slug: 'vedantasara/cast-01/05-oddily-077-096' },
                    { label: 'Oddíly 97–115 (Virāṭ & Viśva)', slug: 'vedantasara/cast-01/06-oddily-097-115' },
                  ],
                },
                {
                  label: '2. část: Apavāda, Mahāvākya & Mukti (§§ 116–227)',
                  collapsed: true,
                  items: [
                    { label: 'Úvod a přehled (2. část)', slug: 'vedantasara/cast-02' },
                    { label: 'Oddíly 116–135 (Mylná pojetí Já)', slug: 'vedantasara/cast-02/01-oddily-116-135' },
                    { label: 'Oddíly 136–154 (Apavāda & Tat tvam asi)', slug: 'vedantasara/cast-02/02-oddily-136-154' },
                    { label: 'Oddíly 155–173 (Bhāgatyāga-lakṣaṇā)', slug: 'vedantasara/cast-02/03-oddily-155-173' },
                    { label: 'Oddíly 174–192 (Śravaṇa & 6 znaků)', slug: 'vedantasara/cast-02/04-oddily-174-192' },
                    { label: 'Oddíly 193–210 (Samādhi & překážky)', slug: 'vedantasara/cast-02/05-oddily-193-210' },
                    { label: 'Oddíly 211–227 (Jīvanmukti & závěr)', slug: 'vedantasara/cast-02/06-oddily-211-227' },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: 'Další bhāṣya (Mahābhārata)',
          collapsed: true,
          items: [
            {
              label: 'Sanatsujātīya (Udyoga-parva)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (4 Adhyāye · 131 veršů)', slug: 'sanatsujatiya' },
                { label: 'Šankarův úvod a přivolání Sanatsudžáty', slug: 'sanatsujatiya/00-uvod-vidura-a-sanatsujata' },
                { label: '1. Adhyāya I (Verše 1.1–1.20)', slug: 'sanatsujatiya/01-adhyaya-01a-verse-01-20' },
                { label: '1. Adhyāya II (Verše 1.21–1.41)', slug: 'sanatsujatiya/02-adhyaya-01b-verse-21-41' },
                { label: '2. Adhyāya (Verše 2.1–2.32)', slug: 'sanatsujatiya/03-adhyaya-02-verse-01-32' },
                { label: '3. Adhyāya (Verše 3.1–3.31)', slug: 'sanatsujatiya/04-adhyaya-03-verse-01-31' },
                { label: '4. Adhyāya (Verše 4.1–4.27)', slug: 'sanatsujatiya/05-adhyaya-04-verse-01-27' },
              ],
            },
            {
              label: 'Viṣṇu-sahasranāma (Anuśāsana-parva)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (107 veršů · 1 000 jmen)', slug: 'visnu-sahasranama' },
                { label: 'Upodghāta, 6 otázek Judhišthiry a Dhyāna', slug: 'visnu-sahasranama/00-upodghata-a-purva-pithika' },
                { label: 'Verše 1–12 (Viśvam až Vṛṣākṛtiḥ)', slug: 'visnu-sahasranama/01-sloky-001-012' },
                { label: 'Verše 13–24 (Rudraḥ až Sahasrapāt)', slug: 'visnu-sahasranama/02-sloky-013-024' },
                { label: 'Verše 25–36 (Āvartanaḥ až Purandaraḥ)', slug: 'visnu-sahasranama/03-sloky-025-036' },
                { label: 'Verše 37–48 (Aśokaḥ až Jñānam Uttamam)', slug: 'visnu-sahasranama/04-sloky-037-048' },
                { label: 'Verše 49–60 (Suvrataḥ až Gatisattamaḥ)', slug: 'visnu-sahasranama/05-sloky-049-060' },
                { label: 'Verše 61–72 (Sudhanvā až Mahāhaviḥ)', slug: 'visnu-sahasranama/06-sloky-061-072' },
                { label: 'Verše 73–84 (Stavyaḥ až Kṛtāgamaḥ)', slug: 'visnu-sahasranama/07-sloky-073-084' },
                { label: 'Verše 85–96 (Udbhavaḥ až Svastidakṣiṇaḥ)', slug: 'visnu-sahasranama/08-sloky-085-096' },
                { label: 'Verše 97–107 (Araudraḥ až Sarvapraharaṇāyudhaḥ)', slug: 'visnu-sahasranama/09-sloky-097-107' },
                { label: 'Uttara-pīṭhikā, Phala-śruti a kolofon', slug: 'visnu-sahasranama/10-phala-sruti' },
              ],
            },
          ],
        },
        {
          label: 'Šankarovy Stotry',
          collapsed: true,
          items: [
            { label: 'Přehled Šankarových stoter (16 děl)', slug: 'stotry' },
            {
              label: 'Bhaja Govindam (Moha-mudgara)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (31 veršů · se zpěvem)', slug: 'stotry/bhaja-govindam' },
                { label: 'Verše 1–12 (Dvādaśamañjarikā)', slug: 'stotry/bhaja-govindam/01-verse-01-12' },
                { label: 'Verše 13–22 (Caturdaśamañjarikā I)', slug: 'stotry/bhaja-govindam/02-verse-13-22' },
                { label: 'Verše 23–31 (Závěr a korunní syntéza)', slug: 'stotry/bhaja-govindam/03-verse-23-31' },
              ],
            },
            {
              label: 'Nirvāṇa-ṣaṭkam (Ātma-ṣaṭkam)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (6 veršů · se zpěvem)', slug: 'stotry/nirvana-satkam' },
                { label: 'Verše 1–6 (Kompletní text)', slug: 'stotry/nirvana-satkam/01-verse-01-06' },
              ],
            },
            {
              label: 'Dakṣiṇāmūrti-stotra',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (10 veršů · se zpěvem)', slug: 'stotry/daksinamurti-stotra' },
                { label: 'Verše 1–5 (Zrcadlo, semeno, světlo)', slug: 'stotry/daksinamurti-stotra/01-verse-01-05' },
                { label: 'Verše 6–10 (Spánek, Cin-mudrā, Sarvātmatva)', slug: 'stotry/daksinamurti-stotra/02-verse-06-10' },
              ],
            },
            {
              label: 'Manīṣā-pañcakam',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (5 + 3 verše · se zpěvem)', slug: 'stotry/manisa-pancakam' },
                { label: 'Dialog u Gangy a 5 veršů přesvědčení', slug: 'stotry/manisa-pancakam/01-verse-01-05' },
              ],
            },
            {
              label: 'Guru-aṣṭakam (Gurvaṣṭakam)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (8 + 1 verš · se zpěvem)', slug: 'stotry/guru-astakam' },
                { label: 'Verše 1–9 (Osmero o Guruovi a Phala-śruti)', slug: 'stotry/guru-astakam/01-verse-01-09' },
              ],
            },
            {
              label: 'Brahma-jñānāvalī-mālā',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (21 veršů · se zpěvem)', slug: 'stotry/brahmajnanavalimala' },
                { label: 'Verše 1–11 (Neulpívající Já)', slug: 'stotry/brahmajnanavalimala/01-verse-01-11' },
                { label: 'Verše 12–21 (Buben védánty a Světlo)', slug: 'stotry/brahmajnanavalimala/02-verse-12-21' },
              ],
            },
            {
              label: 'Prātaḥ-smaraṇa-stotra',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (3 + 1 verš · se zpěvem)', slug: 'stotry/pratah-smarana' },
                { label: 'Verše 1–4 (Ranní rozjímání o Ātmanu)', slug: 'stotry/pratah-smarana/01-verse-01-04' },
              ],
            },
            {
              label: 'Kāśī-pañcakam',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (5 veršů · se zpěvem)', slug: 'stotry/kasi-pancakam' },
                { label: 'Verše 1–5 (Vnitřní Váránasí Vědomí)', slug: 'stotry/kasi-pancakam/01-verse-01-05' },
              ],
            },
            {
              label: 'Kanakadhārā-stotra',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (22 veršů · se zpěvem)', slug: 'stotry/kanakadhara-stotra' },
                { label: 'Verše 1–11 (Soucitný pohled Mahālakṣmī)', slug: 'stotry/kanakadhara-stotra/01-verse-01-11' },
                { label: 'Verše 12–22 (Poklony Matce světů)', slug: 'stotry/kanakadhara-stotra/02-verse-12-22' },
              ],
            },
            {
              label: 'Annapūrṇā-stotra',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (12 veršů · se zpěvem)', slug: 'stotry/annapurna-stotra' },
                { label: 'Verše 1–6 (Matka plnosti a Paní Váránasí)', slug: 'stotry/annapurna-stotra/01-verse-01-06' },
                { label: 'Verše 7–12 (Almužna poznání a kosmická rodina)', slug: 'stotry/annapurna-stotra/02-verse-07-12' },
              ],
            },
            {
              label: 'Daśaślokī (Nirvāṇa-daśakam)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (10 veršů · se zpěvem)', slug: 'stotry/dasasloki' },
                { label: 'Verše 1–5 (Za živly, kasty i směry)', slug: 'stotry/dasasloki/01-verse-01-05' },
                { label: 'Verše 6–10 (Za barvy, stavy i jedno)', slug: 'stotry/dasasloki/02-verse-06-10' },
              ],
            },
            {
              label: 'Kāla-bhairava-aṣṭakam',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (8 + 1 verš · se zpěvem)', slug: 'stotry/kalabhairava-astakam' },
                { label: 'Verše 1–9 (Osmero k Pánu času v Kāśí)', slug: 'stotry/kalabhairava-astakam/01-verse-01-09' },
              ],
            },
            {
              label: 'Śiva-pañcākṣara-stotra',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (5 + 1 verš · se zpěvem)', slug: 'stotry/siva-pancaksara' },
                { label: 'Verše 1–6 (Pět slabik Na–Maḥ–Śi–Vā–Ya)', slug: 'stotry/siva-pancaksara/01-verse-01-06' },
              ],
            },
            {
              label: 'Gaṅgā-stotra',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (14 veršů · se zpěvem)', slug: 'stotry/ganga-stotra' },
                { label: 'Verše 1–7 (Matka Ganga ze Šivových kadeří)', slug: 'stotry/ganga-stotra/01-verse-01-07' },
                { label: 'Verše 8–14 (Útočiště a radost u Gangy)', slug: 'stotry/ganga-stotra/02-verse-08-14' },
              ],
            },
            {
              label: 'Śivānanda-laharī (100 veršů)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (100 veršů · se zpěvem)', slug: 'stotry/sivananda-lahari' },
                { label: 'Verše 1–10', slug: 'stotry/sivananda-lahari/01-verse-001-010' },
                { label: 'Verše 11–20', slug: 'stotry/sivananda-lahari/02-verse-011-020' },
                { label: 'Verše 21–30', slug: 'stotry/sivananda-lahari/03-verse-021-030' },
                { label: 'Verše 31–40', slug: 'stotry/sivananda-lahari/04-verse-031-040' },
                { label: 'Verše 41–50 (Śrīśailam)', slug: 'stotry/sivananda-lahari/05-verse-041-050' },
                { label: 'Verše 51–60', slug: 'stotry/sivananda-lahari/06-verse-051-060' },
                { label: 'Verše 61–70 (Definice bhakti)', slug: 'stotry/sivananda-lahari/07-verse-061-070' },
                { label: 'Verše 71–80', slug: 'stotry/sivananda-lahari/08-verse-071-080' },
                { label: 'Verše 81–90', slug: 'stotry/sivananda-lahari/09-verse-081-090' },
                { label: 'Verše 91–100 (Závěr a kolofon)', slug: 'stotry/sivananda-lahari/10-verse-091-100' },
              ],
            },
            {
              label: 'Saundarya-laharī (100 veršů)',
              collapsed: true,
              items: [
                { label: 'Úvod a přehled (100 veršů · se zpěvem)', slug: 'stotry/saundarya-lahari' },
                { label: 'Verše 1–10 (Ānanda-laharī I)', slug: 'stotry/saundarya-lahari/01-verse-001-010' },
                { label: 'Verše 11–20 (Ānanda-laharī II · Śrī-cakra)', slug: 'stotry/saundarya-lahari/02-verse-011-020' },
                { label: 'Verše 21–30 (Ānanda-laharī III · Japo jalpaḥ)', slug: 'stotry/saundarya-lahari/03-verse-021-030' },
                { label: 'Verše 31–41 (Ānanda-laharī IV · Šest čaker)', slug: 'stotry/saundarya-lahari/04-verse-031-041' },
                { label: 'Verše 42–50 (Saundarya-laharī I)', slug: 'stotry/saundarya-lahari/05-verse-042-050' },
                { label: 'Verše 51–60 (Saundarya-laharī II)', slug: 'stotry/saundarya-lahari/06-verse-051-060' },
                { label: 'Verše 61–70 (Saundarya-laharī III)', slug: 'stotry/saundarya-lahari/07-verse-061-070' },
                { label: 'Verše 71–80 (Saundarya-laharī IV · Draviḍa-śiśu)', slug: 'stotry/saundarya-lahari/08-verse-071-080' },
                { label: 'Verše 81–90 (Saundarya-laharī V · Lotosové nohy)', slug: 'stotry/saundarya-lahari/09-verse-081-090' },
                { label: 'Verše 91–100 (Závěr a kolofon)', slug: 'stotry/saundarya-lahari/10-verse-091-100' },
              ],
            },
          ],
        },
        {
          label: 'PDF & EPUB soubory',
          slug: 'pdf-soubory',
        },
        {
          label: 'Studijní cesty',
          collapsed: false,
          items: [
            { label: 'Přehled cest (3 stupně)', link: '/studijni-cesty/' },
            { label: '4 nástroje pro studium sanskrtu', link: '/nastroje/' },
            { label: 'Klenoty védánty (Mahāvākyas)', link: '/klenoty-vedanty/' },
            { label: 'Mapa vědomí (5 obalů)', link: '/mapa-vedomi/' },
            { label: 'Plátno vědomí (Kontemplace)', link: '/platno-vedomi/' },
            { label: 'Tematický kompas', link: '/temata/' },
            { label: 'Verš dne (60 rozjímání)', link: '/vers-dne/' },
            { label: 'Otázky hledajících (16 FAQ)', link: '/otazky/' },
            { label: 'Slovník pojmů (108 hesel)', link: '/slovnik/' },
            { label: 'Sanskrt & Kořeny (1 017 dhātu)', link: '/sanskrt/' },
            { label: 'Moje oblíbené verše', link: '/oblibene/' },
          ],
        },
        {
          label: 'O webu',
          collapsed: true,
          items: [
            { label: 'Co představuje advaita-védánta', slug: 'advaita-vedanta' },
            { label: 'Kdo je Ádi Šankaráčárja', slug: 'adi-sankaracarja' },
            { label: 'O projektu a metodice', slug: 'o-projektu' },
            { label: 'Sdílejte', slug: 'sdilejte' },
            { label: 'Kontakty', slug: 'kontakty' },
            { label: 'Ochrana soukromí', slug: 'ochrana-soukromi' },
          ],
        },
      ],
    }),
    scriptureLinksIntegration(),
    seoJsonLdIntegration(),
    etymologyIndexIntegration(),
  ],
});
