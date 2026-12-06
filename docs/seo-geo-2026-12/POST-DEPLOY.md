# Verifica post-deploy — 6/12/2026

Deploy: PR #14 (`3fc2805`, 00:18 UTC) e PR #15 (`e92a13e`, correzione CLS). Workflow `Pages` verdi (prepara, pubblica, IndexNow).

## Produzione (HTTP reale, User-Agent Googlebot)

| Controllo | Esito |
|---|---|
| 12 URL della sitemap | tutti **200**, canonical = URL, `index,follow` |
| `Person.name` su tutte le pagine | "Vincenzo Cristiano Allocca" (stesso `@id`) |
| Nome completo nel testo visibile | 12/12 pagine |
| "Digital Entrepreneur" | assente da pagine e `llms.txt` |
| H1 home | "Vincenzo Cristiano Allocca" |
| `llms.txt` | prima riga `# Vincenzo Cristiano Allocca`, contiene i 2 nuovi articoli |
| Risorse nuove | `profilo-460.webp` (image/webp, 9 KB), `og-contatore-workers.jpg`, `og-controlli-seo.jpg`, chiave IndexNow, `feed.xml`: tutte 200 |
| Redirect | `http://` → 301 https; `www.` → 301 apex; percorso senza `/` finale → 301; inesistente → 404 |
| `/progetti/nemici-miei/gioco/` | 200, resta `noindex` |

## IndexNow

Job `indexnow` dopo il deploy di #14: **HTTP 200** da `api.indexnow.org` per 13 URL (12 pagine + `llms.txt`); dopo #15: HTTP 200 per la home.
HTTP 200 significa che la richiesta è stata accettata, non che le pagine sono già indicizzate da Bing/Yandex.

## Search Console

- **Reinvio sitemap via API: non riuscito** (HTTP 403 "insufficient authentication scopes": il connettore ha solo accesso in lettura). Da fare a mano: GSC → Sitemap → reinviare `sitemap.xml`.
- Ispezione URL (00:35 UTC, subito dopo il deploy):

| URL | Stato |
|---|---|
| `/` | Inviato e indicizzato (ultima scansione 30/11: Google non ha ancora visto il nuovo title/H1) |
| `/progetti/`, `/articoli/mobilita-partecipazione-dati/` | Rilevato, attualmente non indicizzato |
| `/progetti/innovazione-digitale/`, `/progetti/fridays-for-future/` | URL sconosciuto a Google |
| 2 nuovi articoli | URL sconosciuto a Google (pubblicati da pochi minuti) |

Nessun miglioramento dell'indicizzazione è ancora misurabile.

## Lighthouse in produzione (Lighthouse 12.8.2 locale, Chrome headless; PSI non disponibile: quota esaurita)

| Pagina | Profilo | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|---|
| `/` dopo #14 | desktop | 69 | 100 | 100 | 100 | 1,1 s | **0,108** | 630 ms |
| `/` dopo #15 | desktop | 76–79 | 100 | 100 | 100 | 1,09 s | **0,005** | 416–504 ms |
| `/` dopo #15 | mobile | 66–68 | 100 | 100 | 100 | 2,7–2,8 s | 0,001 | 2,2–2,7 s |
| `/articoli/contatore-…/` | desktop | 86 | 100 | 100 | 100 | 0,9 s | 0 | 300 ms |
| `/articoli/contatore-…/` | mobile | 69 | 100 | 100 | 100 | 2,8 s | 0 | 1,6 s |

- **Regressione trovata e corretta**: dopo #14 la riga aggiuntiva dell'H1 abbassava la card in evidenza, che si spostava allo scambio del font (CLS 0,108).
  Corretta in #15 con un fallback metrico di Mona Sans. Confronto locale con la versione precedente al ciclo: CLS 0,025 → 0,005 (1350 px).
- **TBT mobile alto: preesistente, non introdotto da questo ciclo.** A/B locale sulla stessa macchina: versione `3180641` 3,3 s, versione attuale 2,1–3,7 s
  (rumore elevato). Il lavoro è quasi tutto "Unattributable" (rendering/compositing degli effetti vetro, non JavaScript). In CI (LHCI) TBT = 0:
  la misura dipende molto dalla GPU della macchina. Vedi T4 in [REMAINING.md](REMAINING.md).
- Le misure sono di laboratorio; nessun dato di campo (CrUX) per traffico insufficiente.

## Benchmark GEO lo stesso giorno (WebSearch, 00:50 UTC)

| Query | Dominio presente | Note |
|---|---|---|
| Vincenzo Cristiano Allocca | ❌ | imprese "Allocca Vincenzo", attori Allocca |
| Vincenzo Allocca software developer | ❌ | altri sviluppatori "Vincenzo" |
| Vincenzo Allocca portfolio | ❌ | portfolio finanziari |
| Vincenzo Allocca | ❌ | imprese, attori; il post DEV non compare più in questa esecuzione |
| fondatore HASTE Collective | ❌ | altri "Haste" |

**0/5, invariato rispetto alla baseline.** Atteso: l'indice non ha ancora riscansionato il sito. Le ripetizioni a 7, 14 e 30 giorni seguono
[GEO-BENCHMARK.md](GEO-BENCHMARK.md). ChatGPT, Claude.ai, Gemini e Perplexity non sono stati interrogati (nessun accesso; OpenSEO senza crediti).
