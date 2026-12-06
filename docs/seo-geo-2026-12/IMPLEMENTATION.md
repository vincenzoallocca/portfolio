# Implementazione — ciclo SEO/GEO dicembre 2026

Branch: `seo-geo/2026-12-identita-contenuti`. Nessuna modifica a haste.it, ad altri repository, a DNS o a Cloudflare.

## 1. Identità e disambiguazione

| Modifica | File |
|---|---|
| H1 della home = "Vincenzo **Cristiano** Allocca" (riga intermedia in stile più piccolo, `.h1-mid`; layout invariato) | `index.html` |
| Title home: "Vincenzo Cristiano Allocca – Software Developer \| Portfolio"; description, OG e Twitter riscritti sul lavoro (Cloudflare Workers, GitHub, HASTE) invece che sull'università | `index.html` |
| Lead della home: lavoro, GitHub `vincenzoallocca` e HASTE in apertura; l'università resta, in coda | `index.html` |
| "Chi sono": nome completo in grassetto + **nota sul nome** che esclude esplicitamente il docente omonimo di idrogeologia e rimanda a GitHub | `index.html` |
| Rimosso "Digital Entrepreneur" da `jobTitle`, descrizione, testo e `llms.txt` | `index.html`, `llms.txt` |
| `Person.name` = "Vincenzo Cristiano Allocca" su **tutte** le pagine (stesso `@id`), `alternateName` con "Vincenzo Allocca", `additionalName` "Cristiano" | tutte le pagine |
| `WebSite.name` e `og:site_name` = nome completo (`alternateName` con la forma breve) | tutte le pagine |
| Footer di ogni pagina interna con il nome completo; meta `author` aggiornato | pagine interne |
| `Person.identifier` ORCID (`PropertyValue`, confermato via API pubblica ORCID: il record punta a vincenzoallocca.dev) | `index.html` |
| `homeLocation` Napoli (dichiarata pubblicamente su GitHub e DEV), `nationality`, `knowsLanguage` it/en (articoli in inglese su DEV) | `index.html` |
| `disambiguatingDescription` basata su GitHub, HASTE, Marigliano/Campania e sull'esclusione dell'omonimo | `index.html` |
| `mainEntityOfPage` Person → ProfilePage; `primaryImageOfPage` → ImageObject condiviso | `index.html` |

## 2. Immagine profilo

- La foto più grande disponibile è l'avatar GitHub, **460×460** (stessa foto di `profilo.webp`). Non esiste un originale da almeno 800 px nel
  repository o nei profili (la foto del 2025 nella cronologia git ritrae un'altra persona ed è stata scartata; Gravatar ha solo il monogramma "VA").
- Creato `assets/profilo-460.webp` (460×460, 9 KB, WebP q84) senza upscaling. Usato in `Person.image`, `ProfilePage.primaryImageOfPage` e sitemap immagini.
  `profilo.webp` (256 px) resta per l'avatar visualizzato a 96 px.
- Un'immagine da almeno 800 px richiede una foto originale dell'utente: vedi [REMAINING.md](REMAINING.md).

## 3. Contenuti tecnici (sul dominio)

| Pagina | Fonte verificata |
|---|---|
| `/articoli/contatore-cloudflare-workers-d1/`: "Un contatore senza login su Cloudflare Workers e D1: un voto per dispositivo" | `bump/src/*.ts`, `bump/migrations/0001_bumps.sql`, `bump/wrangler.jsonc`, `bump/test/*`; Worker live su `bump.vincenzoallocca.dev` (header verificati), 12/12 test verdi |
| `/articoli/controlli-seo-sito-statico-github-actions/`: "Controlli SEO automatici per un sito statico su GitHub Actions" | `scripts/seo-check.mjs`, `.github/workflows/*.yml`, `.github/lighthouserc.json`, `.github/htmlvalidate.json` |

Ogni articolo ha: autore (`@id` Person), date reali di pubblicazione, canonical, `TechArticle` + `SoftwareSourceCode` (`codeRepository` pubblico),
BreadcrumbList, immagine OG dedicata (`assets/og-contatore-workers.jpg`, `assets/og-controlli-seo.jpg`, generate da `scripts/og/*.html`).
Inseriti nella home (sezione "Articoli tecnici"), in `/articoli/` (nuovo gruppo "Sviluppo software", `ItemList` a 5 elementi), nel feed Atom, in `llms.txt` e nella sitemap.
Aggiunto lo stile per i blocchi di codice (`pre`) in `assets/css/pagina.css`.

## 4. Indicizzazione e IndexNow

- Nessuna causa tecnica per i 4 URL non indicizzati (vedi [AUDIT.md](AUDIT.md)); sitemap rigenerata con `lastmod` aggiornati.
- `pages.yml`: nuovo job **`indexnow`** dopo il deploy. Invia ad `api.indexnow.org` solo gli URL delle pagine pubbliche modificate nel push
  (diff `github.event.before..github.sha`), esclude `/progetti/nemici-miei/gioco/` (`noindex`), `continue-on-error`.

## 5. Test anti-regressione (`scripts/seo-check.mjs`)

Nuovi controlli bloccanti:
- H1 della home = nome completo; title della home che inizia con il nome completo;
- `Person` della home con `alternateName` "Vincenzo Allocca", ORCID come `PropertyValue`, GitHub in `sameAs`;
- `disambiguatingDescription` presente e senza "Federico II";
- immagine del `Person` locale, esistente, ≥ 400 px, con dimensioni dichiarate = dimensioni reali (lette dall'intestazione WebP);
- "Digital Entrepreneur" vietato in tutte le pagine indicizzabili e in `llms.txt`;
- nome completo presente nel testo visibile di ogni pagina indicizzabile;
- `llms.txt` che inizia con `# Vincenzo Cristiano Allocca` ed elenca **tutte** le pagine indicizzabili;
- nessuna pagina indicizzabile orfana (almeno un link interno in ingresso);
- chiave IndexNow unica in radice, contenuto = nome del file, pubblicata da `pages.yml`.

Test negativo eseguito: reintroducendo "Digital Entrepreneur", togliendo "Cristiano" dall'H1, rimettendo l'università nella
disambiguazione e togliendo un articolo da `llms.txt`, lo script restituisce i 4 errori attesi.

`scripts/og/render.mjs`: argomenti opzionali per rigenerare solo alcuni modelli.

## 6. Policy crawler

`robots.txt` invariato: un solo gruppo `*` con `Allow: /`. Ricerca (OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot, Bingbot)
e training (GPTBot, ClaudeBot, Google-Extended, CCBot, Applebot-Extended) restano ammessi: nessuna motivazione concreta per cambiare la policy esistente.

## Verifiche locali eseguite

| Controllo | Esito |
|---|---|
| `node scripts/seo-check.mjs` | 0 errori, 0 avvisi (12 pagine, 12 indicizzabili) |
| `html-validate@11.21.1` (config del repo) | OK |
| `bump`: `npm test` / `npm run typecheck` | 12/12 / OK |
| `pages.yml` | YAML valido; mappatura file→URL di IndexNow provata su input di esempio |
| Link esterni nuovi (8) | tutti HTTP 200 |
| Screenshot desktop 1440 e mobile 390 (Chrome headless) | H1 su tre righe corretto, nessun overflow orizzontale, blocchi di codice scorrevoli |
| Console | unico errore: CORS del BUMP verso l'origine locale `127.0.0.1` (atteso: il Worker ammette solo il dominio di produzione) |
