# Manutenzione SEO

## Controlli automatici (GitHub Actions)

Il workflow [`.github/workflows/seo-quality.yml`](../../.github/workflows/seo-quality.yml) gira a
ogni push su `main`, su ogni pull request, ogni lunedì alle 06:00 UTC e su richiesta manuale.
Non pubblica nulla: il deploy lo fa [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml).

## Cosa va online

Il workflow `pages.yml` pubblica su GitHub Pages solo un elenco chiuso di file: `index.html`, `404.html`,
`CNAME`, `robots.txt`, `sitemap.xml`, `llms.txt`, la chiave IndexNow, `assets/`, `articoli/`, `progetti/` e `.well-known/`.
`docs/`, `PRODUCT.md`, `scripts/` e `bump/` restano nel repository e sul sito rispondono 404. Un nuovo file
nella radice del sito va aggiunto all'elenco `PUBBLICO` del workflow, altrimenti non viene pubblicato.

| Job | Cosa controlla | Esito in caso di problema |
|---|---|---|
| SEO statico e HTML | `scripts/seo-check.mjs` (title, description, canonical, og:url, tag OG/Twitter, H1, alt, lang, JSON-LD valido e risolto per singola pagina, `@id` coerenti tra pagine, nomi visibili, URL immagini non a scadenza, `articoli/feed.xml`, duplicati, link e ancore interne, risorse, sitemap, robots) + `html-validate` (`index.html`, `404.html`, `progetti/**/*.html`, `articoli/**/*.html`) | **Bloccante** |
| SEO statico e HTML → "Sitemap aggiornata" | La sitemap rigenerata coincide con quella committata | Avviso |
| Link esterni | `lychee` su tutte le pagine e su `llms.txt` (esclusi social che bloccano i bot) | Avviso |
| Lighthouse CI | 3 run mobile per 6 URL (`/`, `/progetti/haste/`, `/progetti/nemici-miei/`, `/progetti/innovazione-digitale/`, `/articoli/`, `/articoli/civic-tech-partire-dai-problemi/`); SEO = 100 e Accessibility ≥ 95 e CLS ≤ 0,1 **bloccanti**; Performance ≥ 90, Best Practices ≥ 95, LCP ≤ 2,5 s, TBT ≤ 300 ms, peso JS/totale come avvisi | Misto |

I report Lighthouse (cartella `lighthouse-report/`) sono scaricabili come artifact `lighthouse-report` per 14 giorni. Non vengono
caricati su servizi esterni.

## Comandi locali

```bash
node scripts/seo-check.mjs
```

```bash
node scripts/seo-check.mjs --write-sitemap
```

```bash
npx --yes html-validate@11.21.1 --config .github/htmlvalidate.json index.html 404.html "progetti/**/*.html" "articoli/**/*.html"
```

```bash
npx --yes @lhci/cli@0.16.1 autorun --config=.github/lighthouserc.json
```

Rigenerare le immagini Open Graph (`assets/og-*.jpg`) dopo aver modificato `scripts/og/*.html` o `og.css`
(`puppeteer-core` viene installato in `.og-tmp/`, ignorata da git). Lo script genera tutte le card elencate in `JOBS` dentro `scripts/og/render.mjs`.

```bash
npm i --no-save --prefix .og-tmp puppeteer-core@24
```

```bash
NODE_PATH=.og-tmp/node_modules node scripts/og/render.mjs
```

Dopo il deploy, i social conservano in cache la vecchia anteprima: forzare l'aggiornamento con
il [Debugger di condivisione di Facebook](https://developers.facebook.com/tools/debug/) e il
[Post Inspector di LinkedIn](https://www.linkedin.com/post-inspector/).

## Quando modifichi il sito

| Modifica | Cosa fare |
|---|---|
| Testo della home o del caso studio | Aggiornare `dateModified` nel JSON-LD della pagina; rigenerare la sitemap; se cambiano fatti, aggiornare `llms.txt` |
| Nuova pagina | Seguire la checklist in [STRATEGY.md §7](STRATEGY.md#7-strategia-editoriale); usare percorsi assoluti (`/assets/…`) e `assets/css/pagina.css`; rigenerare la sitemap |
| Nuovo profilo social | Aggiungerlo a `sameAs` **e** come `<link rel="me">` solo se è autentico e linkato visibilmente |
| Ruolo/biografia | Cambiare in modo coerente: `<title>`, immagini Open Graph (`scripts/og/`), description, `og:*`, `twitter:*`, sottotitolo, `jobTitle`/`description` del Person, testo JS che aggiorna `document.title`, `llms.txt`, `site.webmanifest`, bio GitHub |
| Pagina da togliere dall'indice | Usare `<meta name="robots" content="noindex">` e lasciarla scansionabile; **non** usare `robots.txt` per rimuovere URL dall'indice |
| Pagina eliminata | Lasciare che risponda 404 (GitHub Pages non supporta redirect 301 lato server); se esiste un sostituto, linkarlo dalla 404 |

## Checklist periodica

**Mensile (10 minuti)**

- [ ] Ultimo run del workflow verde; leggere gli avvisi.
- [ ] Search Console → Pagine: le URL della sitemap sono indicizzate?
- [ ] Search Console → Sicurezza e azioni manuali: vuoto.
- [ ] `https://vincenzoallocca.dev/` e `/progetti/haste/` rispondono 200; `http://` reindirizza a
      `https://` (dopo l'attivazione di "Enforce HTTPS").

**Trimestrale**

- [ ] Report Prestazioni: query, impression, CTR; aggiornare la keyword map.
- [ ] Rich Results Test su entrambe le pagine.
- [ ] Rileggere i fatti del caso studio HASTE (stato pre-lancio, sezioni del sito, stack).
- [ ] Profili `sameAs` ancora attivi e con lo stesso nome.

**Annuale**

- [ ] Aggiornare le versioni fissate nel workflow (`actions/*`, `lychee-action`, `html-validate`,
      `@lhci/cli`).
- [ ] Rivedere [BACKLOG.md](BACKLOG.md).
