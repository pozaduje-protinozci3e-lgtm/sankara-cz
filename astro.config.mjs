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
          label: 'Úvod do studia',
          items: [
            { label: 'O projektu a metodice', slug: 'index' },
          ],
        },
        {
          label: 'Kapitola 2: Sāṅkhyayoga',
          items: [
            { label: 'Verše 2.1–2.10 (Předehra)', slug: 'kapitola-02/01-predehra' },
            { label: 'Upodghāta (Úvod před 2.11)', slug: 'kapitola-02/02-upodghata' },
            { label: 'Verše 2.11–2.38', slug: 'kapitola-02/03-verse-11-38' },
            { label: 'Verše 2.39–2.72', slug: 'kapitola-02/04-verse-39-72' },
          ],
        },
      ],
    }),
  ],
});
