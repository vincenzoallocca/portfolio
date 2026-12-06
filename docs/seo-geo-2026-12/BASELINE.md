# Baseline SEO/GEO — 6 dicembre 2026 (prima delle modifiche)

Stato registrato prima di qualsiasi modifica di questo ciclo. Fonti: Search Console (`sc-domain:vincenzoallocca.dev`),
sito live via HTTP, repository (`main` @ `3180641`), API pubbliche dei profili, tool WebSearch.

## Repository

| Voce | Valore |
|---|---|
| Branch | `main`, allineato a `origin/main` |
| Ultimo commit | `3180641` fix(ci): usa percorso locale /articoli/feed.xml… |
| Modifiche locali | solo `skills-lock.json` non tracciato (non appartiene a questa missione, preservato e non committato) |
| PR aperte | nessuna |
| Hosting | GitHub Pages via workflow `pages.yml` (lista di inclusione dei file pubblici) |
| CI | `SEO quality` (seo-check, html-validate, lychee, Lighthouse CI), `BUMP worker` (typecheck + test) |
| Ultime esecuzioni | tutte verdi (3/12/2026) |

## Search Console (dati reali)

- Dati disponibili solo dal **20/11/2026** (il CNAME del dominio è stato rimosso/ripristinato più volte nel 2026).
- Ultimi 90 giorni: **5 clic, 102 impressioni, CTR 4,9%, posizione media 4,9**.

| Query (180 gg) | Clic | Impr. | Pos. |
|---|---|---|---|
| vincenzo allocca | 3 | 53 | 4,9 |
| vincenzo alloca | 1 | 1 | 6 |
| vincenzo cristiano allocca | 0 | 0 | — |
| vincenzo allocca developer / software developer / portfolio | 0 | 0 | — |

Ispezione URL (6/12/2026):

| URL | Stato |
|---|---|
| `/` | Inviato e indicizzato (scansione 30/11) |
| `/progetti/` | **URL sconosciuto a Google** |
| `/progetti/haste/`, `/progetti/nemici-miei/` | Indicizzati (21/11) |
| `/progetti/fridays-for-future/` | **Rilevato, attualmente non indicizzato** |
| `/progetti/innovazione-digitale/` | **URL sconosciuto a Google** |
| `/articoli/`, `/articoli/civic-tech-…/`, `/articoli/dati-aperti-…/` | Indicizzati (28–29/11) |
| `/articoli/mobilita-partecipazione-dati/` | **URL sconosciuto a Google** |

Sitemap: valida, scaricata il 3/12/2026, 10 URL.

## Sito live

- HTTP→HTTPS e `www`→apex: 301. 404 reale. `/index.html` 200 (canonical su `/`).
- Header: solo quelli di GitHub Pages (`Cache-Control: max-age=600`, nessun HSTS/CSP).
- Crawler (User-Agent di test): GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot,
  Google-Extended, Googlebot, Bingbot, CCBot, Applebot-Extended → tutti **200**. `robots.txt`: un solo gruppo `*` con `Allow: /`.
- Lighthouse: nessuna misura di produzione recente. PageSpeed Insights: quota giornaliera esaurita (nessuna chiave API).

## Identità (prima)

- H1 home: "Vincenzo Allocca"; nome completo visibile una sola volta nel testo di "Chi sono".
- `Person.name` "Vincenzo Allocca"; `jobTitle` include "Digital Entrepreneur".
- `disambiguatingDescription` e `llms.txt` basati su "studente alla Federico II", **lo stesso tratto dell'omonimo**
  (Prof. Vincenzo Allocca, idrogeologo, DiSTAR, Università Federico II).
- Immagine `Person`: `profilo.webp` 256×256 (5 KB).
- Nessun identificativo `identifier`, nessun `homeLocation`/`knowsLanguage`.
- Wikidata: nessun item "Vincenzo Allocca".

## Benchmark GEO (prima)

Vedi [GEO-BENCHMARK.md](GEO-BENCHMARK.md): con il tool WebSearch il dominio è presente in **0 risposte su 12** query
(5 query di brand + 7 query del benchmark); l'unico contenuto pertinente trovato per il nome è un post DEV con titolo rotto.
