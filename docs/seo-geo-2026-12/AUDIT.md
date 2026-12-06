# Audit SEO + GEO — dicembre 2026

Sintesi dell'audit del 6/12/2026. Dati e metodologia in [BASELINE.md](BASELINE.md).

## Punteggio (prima delle modifiche)

| Area | Peso | Punteggio |
|---|---|---|
| SEO tecnica | 22% | 85 |
| Contenuti | 23% | 60 |
| On-page | 20% | 86 |
| Dati strutturati | 10% | 80 |
| Prestazioni | 10% | 88 (solo lab, misura non recente) |
| AI search readiness | 10% | 45 |
| Immagini | 5% | 80 |
| **SEO on-site** | | **76/100** |
| **Entità e GEO off-site** | | **35/100** |

I punteggi sono una valutazione euristica, non una previsione di posizionamento.

## Problema principale: omonimia

| Omonimo | Rischio |
|---|---|
| Prof. Vincenzo Allocca, idrogeologo, DiSTAR – Università Federico II (pubblicazioni, progetti di dottorato, ResearchGate, SciProfiles) | **Critico**: il sito usava "studente alla Federico II" come tratto distintivo, che è anche il suo |
| Vincenzo Allocca Fashion (vincenzoallocca.de, Germania) | Alto in SERP (dominio exact-match) |
| Imprese "Allocca Vincenzo" (Somma Vesuviana, Volla), account Instagram di un caseificio | Medio (stessa area geografica) |

## Problemi trovati

| # | Problema | Evidenza | Priorità |
|---|---|---|---|
| A1 | Disambiguazione basata sull'università condivisa con l'omonimo | `disambiguatingDescription`, `llms.txt`, lead della home | P1 |
| A2 | Nome completo poco visibile | 1 occorrenza nel testo visibile; H1 "Vincenzo Allocca" | P1 |
| A3 | Ruolo generico "Digital Entrepreneur" | `jobTitle`, descrizione, "Chi sono", `llms.txt` | P1 |
| A4 | 4 URL della sitemap non indicizzati | Ispezione GSC (vedi baseline) | P1 |
| A5 | IndexNow non usato (chiave presente) | nessun invio in CI | P1 |
| A6 | Contenuti tecnici quasi assenti dal dominio | gli articoli tecnici erano su DEV/Hashnode; sul dominio solo 3 articoli civici | P2 |
| A7 | Immagine `Person` 256 px | `assets/profilo.webp` | P2 |
| A8 | `Person` senza identificativi verificabili | nessun `identifier` ORCID, niente lingue/luogo | P2 |
| A9 | Post DEV duplicato con titolo rotto | `dev.to/vincenzoallocca/-building-at-the-intersection-…-h9l` (titolo = corpo markdown) | P1 (esterno) |
| A10 | Nessun item Wikidata, poche fonti terze | ricerca Wikidata vuota; 2 articoli di stampa locale | P2 (esterno) |
| A11 | Header di sicurezza e cache limitati | vincolo di GitHub Pages | P3 |

## Indicizzazione dei 4 URL: diagnosi

Verifica del 6/12/2026 con User-Agent Googlebot:

| URL | HTTP | Canonical | Robots | X-Robots-Tag | Link interni in ingresso |
|---|---|---|---|---|---|
| `/progetti/` | 200 | self | index,follow | — | 11 |
| `/progetti/innovazione-digitale/` | 200 | self | index,follow | — | 8 |
| `/articoli/mobilita-partecipazione-dati/` | 200 | self | index,follow | — | 5 |
| `/progetti/fridays-for-future/` | 200 | self | index,follow | — | 3 |

**Nessun blocco tecnico.** Le pagine hanno contenuto originale (347–885 parole visibili). `/progetti/` era `noindex` fino a un
ciclo precedente; le altre sono state pubblicate tra il 27/11 e il 3/12. La causa più probabile è la priorità di scansione
bassa di un dominio giovane, con pochi link esterni. Rimedi applicabili: sitemap con `lastmod` aggiornato, IndexNow per Bing,
richiesta di indicizzazione manuale in Search Console (non disponibile via API), più link esterni verso il dominio.
