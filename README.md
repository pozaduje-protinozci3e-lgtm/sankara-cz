# Bhagavadgítá — Śāṅkara-bhāṣya (Startovací balíček)

Tento projekt je připravený základ webové studijní knihovny v systému **Astro Starlight**.

## Jak web spustit na svém počítači
1. Nainstalujte si **Node.js** (verze 20 nebo novější) z [nodejs.org](https://nodejs.org/).
2. Rozbalte tento balíček a otevřete složku v terminálu (nebo v editoru VS Code).
3. Spusťte instalaci balíčků:
   ```bash
   npm install
   ```
4. Spusťte lokální náhled webu:
   ```bash
   npm run dev
   ```
5. Otevřete v prohlížeči adresu `http://localhost:4321`.

## Jak vkládat další verše a PDF
- **Texty webu** upravujete ve složce `src/content/docs/` (soubory `.mdx`).
- **Hotové PDF soubory** ke stažení vložte do složky `public/pdf/` (např. `public/pdf/bhagavadgita-kapitola-02-dil-1.pdf`).

## Nasazení na bezplatný hosting (Cloudflare Pages / Vercel / Netlify)
1. Nahrajte složku projektu do bezplatného repozitáře na **GitHub**.
2. Přihlaste se na **Cloudflare Pages** nebo **Vercel** a propojte svůj GitHub repozitář.
3. Build příkaz je `npm run build` a výstupní složka je `dist` (hosting ji rozpozná automaticky).
