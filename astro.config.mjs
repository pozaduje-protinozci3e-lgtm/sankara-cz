import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';

export default defineConfig({
  integrations: [
    starlight({
      title: 'Bhagavadgítá – Šaṅkara-bhāṣya',
      defaultLocale: 'root',
      locales: {
        root: {
          label: 'Čeština',
          lang: 'cs',
        },
      },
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
            {
              label: 'Verš 1–10',
              collapsed: true,
              items: [{ label: 'Verše 2.1–2.10', slug: 'kapitola-02/01-verse-01-10' }],
            },
            {
              label: 'Upodghāta (za 10. veršem)',
              collapsed: true,
              items: [{ label: 'Úvodní výklad před 2.11', slug: 'kapitola-02/02-upodghata' }],
            },
            {
              label: 'Verš 11–20',
              collapsed: true,
              items: [{ label: 'Verše 2.11–2.20', slug: 'kapitola-02/03-verse-11-20' }],
            },
            {
              label: 'Verš 21–30',
              collapsed: true,
              items: [{ label: 'Verše 2.21–2.30', slug: 'kapitola-02/04-verse-21-30' }],
            },
            {
              label: 'Verš 31–40',
              collapsed: true,
              items: [{ label: 'Verše 2.31–2.40', slug: 'kapitola-02/05-verse-31-40' }],
            },
            {
              label: 'Verš 41–50',
              collapsed: true,
              items: [{ label: 'Verše 2.41–2.50', slug: 'kapitola-02/06-verse-41-50' }],
            },
            {
              label: 'Verš 51–60',
              collapsed: true,
              items: [{ label: 'Verše 2.51–2.60', slug: 'kapitola-02/07-verse-51-60' }],
            },
            {
              label: 'Verš 61–72',
              collapsed: true,
              items: [{ label: 'Verše 2.61–2.72', slug: 'kapitola-02/08-verse-61-72' }],
            },
          ],
        },
      ],
    }),
  ],
});
