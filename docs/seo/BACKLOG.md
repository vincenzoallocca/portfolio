# Backlog SEO

Attività rimaste in ordine di priorità. "Manuale" = richiede account o repository esterni al
portfolio; "Codice" = realizzabile nel repository.

## Completate nei cicli precedenti

| # | Attività | Verifica |
|---|---|---|
| B1 | Enforce HTTPS su GitHub Pages | `http://vincenzoallocca.dev/` → `301` → `https://vincenzoallocca.dev/` |
| B2 | Campo Website e nome sul profilo GitHub | `blog: https://vincenzoallocca.dev`, `name: Vincenzo Allocca` |
| B3 | Verifica Search Console e invio sitemap | Proprietà `sc-domain:vincenzoallocca.dev` verificata, sitemap inviata |
| B4 | Push e verifica workflow `SEO quality` e `Pages` | Run verdi su `main` (incl. `articoli/**/*.html` e 6 URL Lighthouse) |
| B5 | Ottimizzare le icone PWA (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) | Compressione lossless completata (~50 KB risparmiati) e `shortcuts` aggiunti in `site.webmanifest` |
| B10 | Rendere `/progetti/` indicizzabile | `index,follow`, in `sitemap.xml` e `llms.txt` con 4 sottopagine e `og-progetti.jpg` |
| B11 | Casi studio aggiuntivi | Pubblicati `/progetti/nemici-miei/`, `/progetti/fridays-for-future/` (asset locali) e `/progetti/innovazione-digitale/` |
| B12 | Sezione `/articoli/` e feed Atom | Pubblicati `/articoli/`, 3 approfondimenti completi con `og-*.jpg` dedicate e `/articoli/feed.xml` |
| B13 | Profilo LinkedIn in `sameAs`, `<link rel="me">` e `#contatti` | Presente in `index.html` e `llms.txt` |
| B16 | Aggiornamento JSON-LD su `haste.it` | Verificato live su `https://haste.it/`: `Person` collegato a `@id: https://vincenzoallocca.dev/#person` con `url` e `sameAs` |

## P1 (esterno / entità)

| # | Attività | Tipo | Perché | Come |
|---|---|---|---|---|
| B17 | Verificare visibilità ORCID (`0009-0002-3926-1948`) | Verifica | L'API pubblica ORCID (`pub.orcid.org`) conferma che `https://vincenzoallocca.dev/` è già in `researcher-urls` e `biography`, ma la pagina HTML di `orcid.org` è renderizzata lato client | Nessuna modifica necessaria su ORCID salvo aggiornare la descrizione se cambia il ruolo; tenere presente che i crawler senza JS potrebbero non leggere il link |
| B18 | Search Console: ispezione nuovi URL | Manuale | Verificare l'indicizzazione delle pagine aggiunte dopo il primo ciclo (`/progetti/`, `/progetti/innovazione-digitale/`, `/progetti/fridays-for-future/`, `/articoli/*`) | Richiedere eventuale indicizzazione prioritaria in Search Console e verificare i risultati avanzati (`Article`, `ProfilePage`, `BreadcrumbList`) |

## P2

| # | Attività | Tipo | Note |
|---|---|---|---|
| B6 | Ridurre il TBT mobile in produzione | Codice | Il costo principale è l'avvio della scena WebGL. Già rimandata a interazione/idle; ulteriori riduzioni cambiano l'esperienza visiva: decisione del proprietario |
| B7 | Content-Security-Policy via `<meta>` | Codice | GitHub Pages non consente header. Con script inline servono hash `sha256-…` da ricalcolare a ogni modifica: farlo solo insieme a un controllo automatico in `seo-check.mjs` |
| B8 | Frecce sinistra/destra che cambiano scheda a livello di pagina | Codice | Valutare di limitarle al focus dentro `main`/`nav` per non interferire con lo scorrimento orizzontale da tastiera |
| B9 | Cache più lunga per font e immagini | Manuale/infra | Max-age 600 s è fisso su GitHub Pages; serve una CDN davanti (es. Cloudflare in proxy), cioè una modifica DNS da valutare |

## P3

| # | Attività | Tipo | Note |
|---|---|---|---|
| B14 | Versione inglese | Codice + Contenuto | Solo con un obiettivo concreto. Progetto: `/en/` e `/en/projects/haste/`, `hreflang` it/en reciproci + `x-default` verso `/`, canonical per lingua, sitemap con `xhtml:link`, `og:locale:alternate`, selettore lingua, traduzione scritta a mano |
| B15 | Rivedere la keyword map con dati reali | Manuale | Dopo 4–8 settimane di dati Search Console (report Rendimenti) |
