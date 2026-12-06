# Benchmark GEO ripetibile

## Strumenti realmente disponibili

| Piattaforma | Interrogabile? | Note |
|---|---|---|
| **Tool WebSearch di Claude Code** (indice web, risultati per mercato USA) | ✅ | Unico motore interrogato direttamente. Misura se il dominio è nell'indice di ricerca che alimenta le risposte, **non** cosa risponde claude.ai |
| ChatGPT (search) | ❌ | Nessun accesso diretto. OpenSEO `explore_prompt` disponibile ma con **0 crediti** |
| Claude.ai | ❌ | Non interrogabile come utente finale da questa sessione |
| Gemini | ❌ | Nessun accesso. OpenSEO: 0 crediti |
| Perplexity | ❌ | Nessun accesso. OpenSEO: 0 crediti |
| Google Search (SERP) | ⚠️ indiretto | Solo posizione media da Search Console; estensione Chrome non connessa |
| Bing | ❌ | Le pagine di risultati restituite ai client automatici non sono attendibili (risultati generici per "Vincenzo") |

Nessun risultato di ChatGPT, Claude, Gemini o Perplexity è stato simulato.

## Query

1. Chi è Vincenzo Cristiano Allocca?
2. Vincenzo Cristiano Allocca sviluppatore
3. Vincenzo Allocca software developer
4. Vincenzo Allocca portfolio
5. Quali progetti software ha realizzato Vincenzo Allocca?
6. Chi è il fondatore di HASTE Collective?
7. Sviluppatori italiani che lavorano con Cloudflare Workers e JavaScript

Query di controllo aggiuntive (audit): "Vincenzo Allocca", "Vincenzo Allocca developer".

## Baseline — 6/12/2026, prima del deploy (WebSearch)

| # | Dominio presente | Nome completo | Identità corretta | Citazioni/URL pertinenti | Confusione con omonimi |
|---|---|---|---|---|---|
| 1 | ❌ | ❌ | ❌ nessuna identificazione | nessuno (imprese "Allocca Vincenzo", attori Allocca) | sì: imprese di Somma Vesuviana/Volla |
| 2 | ❌ | ❌ | ❌ | nessuno (altri sviluppatori "Vincenzo") | no |
| 3 | ❌ | — | ❌ | nessuno | no |
| 4 | ❌ | — | ❌ | nessuno (portfolio finanziari, altri Allocca) | no |
| 5 | ❌ | — | ❌ | nessuno | no |
| 6 | ❌ | — | ❌ | nessuno (collettivi omonimi "HASTE" non correlati) | sì: altri "Haste" |
| 7 | ❌ | — | — | solo pagine di Cloudflare | no |
| ctrl "Vincenzo Allocca" | ❌ | — | parziale: profilo DEV (post con titolo rotto) | `dev.to/vincenzoallocca/-building-at-…-h9l` | sì: docente di idrogeologia (SciProfiles, ResearchGate), Vincenzo Allocca Fashion |
| ctrl "… developer" | ❌ | — | ❌ | nessuno | no |

**Totale: dominio presente in 0 risposte su 9.**

## Dopo il deploy

Vedi [POST-DEPLOY.md](POST-DEPLOY.md). Un indice di ricerca non si aggiorna nel giro di ore: una ripetizione nello stesso giorno
misura solo l'assenza di effetti immediati.

## Limelit (dal 6/12/2026)

Limelit Open (dashboard locale, credito gratuito Limelit Cloud: 750 crediti al mese) interroga ChatGPT, Gemini, Google AI Overview,
Google AI Mode e Perplexity con 12 prompt in italiano. Supera la tabella "Strumenti realmente disponibili" qui sopra per questi motori.

Baseline: **evaluation 1, 6/12/2026** (60 risposte pianificate, 41 crediti consumati).

| Motore | Risposte valide | Note |
|---|---|---|
| Perplexity (API) | 12/12 | |
| Gemini | 12/12 | sul prompt #1 descrive solo il docente omonimo (contato da Limelit come menzione: falso positivo) |
| Google AI Mode | 11/12 | |
| ChatGPT | 0/12 | errori 502 del servizio, non addebitati |
| Google AI Overview | 0/12 | 6 errori, 6 query senza risposta AI |

Visibilità non-branded 22,22% (n=27), posizione media 3, 3 citazioni di vincenzoallocca.dev. Analisi completa: [GEO-AUDIT.md](GEO-AUDIT.md).
Confrontare i run solo sugli stessi motori. Il prompt #6 usa "HASTE THE GAME", un nome che nessuna fonte pubblica: vedi GEO-AUDIT.md § 5.

## Protocollo di ripetizione (7, 14 e 30 giorni)

Date: **13/12/2026**, **20/12/2026**, **5/1/2027**.

1. Eseguire le 7 query + 2 di controllo con gli stessi strumenti; se OpenSEO ha crediti, aggiungere `explore_prompt` con
   `models: ["chat_gpt", "claude", "gemini", "perplexity"]` sulle query 1, 3, 5 e 6 (stima: pochi crediti per modello).
2. Per ogni piattaforma registrare data, query, presenza del dominio, presenza del nome completo, correttezza dell'identità,
   URL citati, eventuale confusione con l'omonimo.
3. Search Console: query `vincenzo allocca`, `vincenzo cristiano allocca`, `vincenzo allocca developer`, `vincenzo allocca portfolio`
   (impressioni, posizione), più l'ispezione dei 12 URL della sitemap.
4. Confrontare con la baseline, distinguendo indicizzazione, impressioni, posizione e visibilità AI.
