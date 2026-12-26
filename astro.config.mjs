import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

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
      ],
      tableOfContents: {
        minHeadingLevel: 2,
        maxHeadingLevel: 2,
      },
      customCss: ['./src/styles/custom.css'],
      sidebar: [
        {
          label: '1. Kapitola: Viṣādayoga',
          collapsed: true,
          items: [],
        },
        {
          label: '2. Kapitola: Sāṅkhyayoga',
          collapsed: false,
          items: [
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
          label: 'Átmabódha (Probuzení k Já)',
          collapsed: false,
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
          label: 'O webu',
          collapsed: true,
          items: [
            { label: 'O projektu a metodice', slug: 'o-projektu' },
            { label: 'Podpořte nás', slug: 'podporte-nas' },
            { label: 'Kontakty', slug: 'kontakty' },
            { label: 'Ochrana soukromí', slug: 'ochrana-soukromi' },
          ],
        },
      ],
    }),
  ],
});
