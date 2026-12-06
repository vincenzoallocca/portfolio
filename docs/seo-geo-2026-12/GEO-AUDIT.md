# GEO audit — dopo il benchmark Limelit del 6/12/2026

Audit in sola lettura. Nessun file del sito modificato, nessun deploy, nessun benchmark lanciato.
Completa i documenti dello stesso ciclo ([AUDIT.md](AUDIT.md), [IMPLEMENTATION.md](IMPLEMENTATION.md), [REMAINING.md](REMAINING.md)):
quello che è già stato fatto lì non viene riproposto.

## 1. Executive summary

Il lavoro di identità del ciclo di dicembre (nome completo, `Person` unico, ORCID, nota sull'omonimo, articoli tecnici sul dominio) è
corretto e verificato in produzione. Il benchmark Limelit mostra però tre problemi che il sito da solo non risolve ancora:

1. **"Chi è Vincenzo Allocca?" resta dominata dagli omonimi** (docente di geologia applicata/idrogeologia della Federico II; in AI Mode anche un
   caso di cronaca del 2015). Le fonti che i motori trovano per il nome breve sono esterne (docenti.unina.it, Scholar, LinkedIn di omonimi),
   e i profili esterni dell'utente (GitHub, DEV) usano ancora "studente alla Federico II" come primo tratto, lo stesso dell'omonimo.
2. **"HASTE THE GAME" non è un nome pubblicato da nessuna parte.** Il gioco su haste.it si chiama **"HASTE"** (`haste.it/gioco`, `VideoGame`
   "HASTE", MMORPG in pixel art, in sviluppo), non indica chi lo sviluppa e non è citato nel portfolio. Il prompt Limelit misura quindi un'etichetta che
   nessuna fonte collega al collettivo: i motori la associano, correttamente dal loro punto di vista, a *Haste: Broken Worlds* di Landfall.
> **Aggiornamento 6/12/2026:** l'utente ha confermato di essere il fondatore di HASTE. I punti 3, E1 ed E2 sono superati sul portfolio; resta da verificare `Organization.founder` su haste.it.
3. **Attribuzione di HASTE Collective non allineata alla fonte ufficiale.** haste.it dichiara tre fondatori (Vincenzo Allocca, R. Sdino, F. Aliperti);
   il portfolio dice "Ho fondato HASTE" in home e in `/progetti/`, e il suo JSON-LD dichiara un solo `founder`. La pagina caso studio, invece, dice già
   correttamente "insieme ad altre persone".

Le pagine sul dominio sono già citabili (TechArticle con codice, 1.300–1.600 parole) ma sono troppo recenti per essere state scoperte: l'articolo
sul contatore è stato pubblicato il 6/12 e il prompt Limelit #7 sullo stesso tema non lo trova ancora.

## 2. Stato attuale (verificato il 6/12/2026)

| Area | Stato | Fonte |
|---|---|---|
| Rendering | HTML statico su GitHub Pages, nessun contenuto dipendente da JavaScript | file del repository |
| `robots.txt` | un solo gruppo `*` con `Allow: /`: crawler di ricerca (OAI-SearchBot, Claude-SearchBot, PerplexityBot, Googlebot) e di training (GPTBot, ClaudeBot, Google-Extended, CCBot) ammessi | `robots.txt` |
| Sitemap | 12 URL, `lastmod` 2026-12-06; gioco `noindex` escluso | `sitemap.xml` |
| `llms.txt` | presente, completo, con sezione omonimi (file facoltativo: Google lo ignora) | `llms.txt` |
| `Person` | un solo `@id` `https://vincenzoallocca.dev/#person`, `name` completo, `alternateName`, ORCID, `disambiguatingDescription`, 13 `sameAs` | `index.html` |
| Canonical, OG, Twitter | self-canonical su tutte le pagine, `og:type` coerente | tutte le pagine |
| Contenuti | 5 articoli (3 civici ~800 parole, 2 tecnici 1.300–1.600) + 4 casi studio (310–610 parole) | `articoli/`, `progetti/` |
| Controlli automatici | `scripts/seo-check.mjs` blocca regressioni su nome, H1, ORCID, `llms.txt`, orfani | `scripts/seo-check.mjs` |

### Benchmark Limelit (evaluation 1, 6/12/2026)

Motori con risposte: Perplexity (API, 12/12), Gemini (12/12), Google AI Mode (11/12). **ChatGPT 0/12 (errori 502) e AI Overview 0/12
(6 errori, 6 senza risposta AI): i risultati non rappresentano questi due motori.**

| Indicatore | Valore |
|---|---|
| Visibilità non-branded | 22,22% (n=27) |
| Posizione media | 3 |
| Citation share di vincenzoallocca.dev | 2% (3 citazioni: `/progetti/haste/` ×2, `/` ×1) |
| Fonte più citata a nome dell'utente | `dev.to/vincenzoallocca/moving-a-php-sqlite-site-…` (Perplexity, AI Mode) |
| Prompt senza alcuna menzione | #3, #6, #7, #8, #10, #11 |

## 3. Evidenze e problemi

| # | File / posizione | Evidenza | Impatto GEO/SEO | Gravità | Correzione proposta | Dipendenze |
|---|---|---|---|---|---|---|
| E1 | `index.html` (lead "Chi sono", sezione HASTE), `progetti/index.html`, `llms.txt` § HASTE | "Ho fondato HASTE…", "Vincenzo Allocca l'ha fondato"; haste.it (`Organization.founder`) elenca 3 fondatori con ruoli | Contraddizione tra sito personale e fonte ufficiale: un motore che confronta le due fonti può scartare l'attribuzione o considerarla autopromozionale | **P0** | "Ho co-fondato HASTE" / "tra i fondatori", come già in `progetti/haste/` ("insieme ad altre persone del collettivo") | Nessuna |
| E2 | `index.html` e `progetti/haste/index.html`, JSON-LD `Organization` `https://haste.it/#organization` | `founder` = solo `#person`; su haste.it lo stesso `@id` ha 3 `founder` | Due grafi con lo stesso `@id` e dati diversi | **P0** | Allineare a haste.it: `founder` con le tre persone come pubblicate da haste.it (iniziali incluse), oppure togliere `founder` dal portfolio e lasciare `memberOf` + il ruolo | Conferma dell'utente sulla forma dei nomi |
| E3 | Profilo GitHub (bio), profilo DEV (summary) | GitHub: "Computer Engineering student at University of Naples Federico II \| Founder & Developer of HASTE"; DEV: "…student at University of Naples Federico II. Founder of HASTE Collective…" | Il primo tratto distintivo è lo stesso dell'omonimo docente (Federico II); il sito ha già tolto questo tratto dalla disambiguazione (A1 di [AUDIT.md](AUDIT.md)), i profili esterni no | **P0** | Bio che apre con "Software developer (Cloudflare Workers, TypeScript) · co-founder of HASTE Collective · vincenzoallocca.dev", università in coda. Nome visualizzato "Vincenzo Cristiano Allocca" | Account dell'utente (fuori repository) |
| E4 | `haste.it/u/vincenzo-allocca` (`ProfilePage.mainEntity`) | `jobTitle` "Founder", descrizione "Militante e attivista civico. Mi occupo di comunicazione digitale, politica e informazione…"; nessun riferimento allo sviluppo software | La fonte esterna più autorevole collegata allo stesso `@id` descrive un profilo diverso da quello del portfolio | **P1** | Descrizione coerente: direzione editoriale e sviluppo della piattaforma di HASTE, link a vincenzoallocca.dev. `jobTitle` uguale a quello di `Organization.founder` ("Direzione editoriale") | Repository di haste.it (fuori ambito) |
| E5 | `haste.it/gioco` (`VideoGame` "HASTE") | Nessun `author`, `creator`, `publisher` o `developer`; `meta author` = HASTE Collective; il nome "HASTE THE GAME" non compare | Il gioco non è collegabile né al collettivo (nel grafo) né a una persona; il nome è identico al titolo di Landfall | **P1** | Su haste.it: `publisher` `{"@id":"https://haste.it/#organization"}`, `alternateName` con le forme usate ("HASTE – il gioco", eventualmente "HASTE: Ordine contro Fronte Popolare"), `sameAs` verso il repository o il devlog se pubblici. Il portfolio lo menziona **solo se l'utente conferma il proprio ruolo** e con una fonte (commit, devlog firmato) | Conferma dell'utente; repository di haste.it |
| E6 | `progetti/nemici-miei/index.html`, JSON-LD `VideoGame` e `SoftwareSourceCode` | `author` = solo `#person`; il testo dice "progetto di gruppo per il PCTO 2024–2025" e "l'abbiamo realizzata in gruppo" | Il dato strutturato attribuisce all'utente un lavoro che la pagina stessa descrive come di gruppo | **P1** | `VideoGame`: `author` → `contributor` per l'utente (o `author` con le persone del gruppo se l'utente le autorizza); `SoftwareSourceCode` della riscrittura in Rust può restare `author` se la riscrittura è sua (verificabile dai commit) | Verifica dei commit di `nemici-miei`; consenso dei compagni per i nomi |
| E7 | `index.html` `Person.award`, `llms.txt` § Profilo | "1° posto PCTO in sviluppo di videogiochi (2025)" senza fonte, mentre MEP e direttivo hanno `subjectOf` con articolo | Affermazione non verificabile nello stesso grafo in cui le altre sono documentate | **P2** | Aggiungere la fonte (pagina della scuola o dell'ente) oppure lasciarla solo nel testo visibile | Fonte da fornire dall'utente |
| E8 | `index.html`, "Nota sul nome"; `Person.disambiguatingDescription`; `llms.txt` | Omonimo descritto come docente "di idrogeologia". Gemini e AI Mode lo descrivono come "geologia applicata, DiSTAR" | Corretta ma meno specifica di come i motori lo descrivono: il confronto testuale riesce meglio con gli stessi termini | **P3** | "docente di geologia applicata e idrogeologia (DiSTAR, Federico II)" nei tre punti; aggiornare il controllo in `seo-check.mjs` se dipende dal testo | Nessuna |
| E9 | Nessuna pagina sul dominio per la migrazione PHP → Workers + D1 | L'unica versione è su DEV (inglese), ed è la fonte più citata dai motori per il prompt #4 | Le citazioni vanno a DEV e non al dominio; il prompt è in italiano | **P2** | Caso tecnico in italiano sul dominio (o sezione della pagina HASTE) con dati propri della migrazione, link reciproco con DEV. **Non** duplicare il testo: cambia lingua, pubblico e dettaglio | Materiale reale della migrazione (repo di haste.it) |
| E10 | Post DEV duplicato con titolo rotto (`…-h9l`) | Ancora pubblicato al 6/12 (API pubblica DEV); Perplexity lo cita per "Chi è Vincenzo Allocca?" | Già tracciato come R1 in [REMAINING.md](REMAINING.md) | P1 (esterno) | Vedi R1 | Account DEV |
| E11 | `docs/seo-geo-2026-12/GEO-BENCHMARK.md` | Dice che ChatGPT, Gemini e Perplexity non sono interrogabili; ora Limelit li interroga | Documentazione superata | **P3** | Aggiungere Limelit come strumento e i risultati di evaluation 1 come baseline | Nessuna |

Controlli che hanno dato esito positivo (nessun intervento): `sameAs` tutti dell'utente (GitHub, LinkedIn, ORCID, Bluesky con handle sul dominio,
DEV, Hashnode, Peerlist, itch.io, Gravatar, Threads/Instagram con l'handle `vincenzooallocca` già segnalato in R6, Facebook); canonical e
`@id` coerenti; nessuna pagina orfana; nessun contenuto dietro JavaScript; date di pubblicazione e modifica presenti.

## 4. Disambiguazione

| Query (Limelit) | Esito | Lettura |
|---|---|---|
| "Chi è Vincenzo Allocca?" | Gemini: solo il docente (contata come menzione: falso positivo). AI Mode: docente + caso di cronaca, nessuna fonte dell'utente. Perplexity: più omonimi, utente incluso tramite DEV | Il nome breve è conteso da fonti istituzionali (docenti.unina.it, Scholar). Il sito non può vincere da solo questa query in tempi brevi |
| "Di cosa si occupa Vincenzo Cristiano Allocca…" | Gemini e Perplexity corretti | Il nome completo funziona: è il tratto da diffondere sulle fonti esterne |
| "Cosa scrive Vincenzo Allocca su tecnologia e partecipazione civica?" | Corretto su 3/3 | Il contesto tematico (civic tech, HASTE) disambigua |

Cosa manca, in ordine di effetto atteso:
1. **Coerenza delle fonti esterne** (E3, E4): oggi GitHub e DEV propongono la Federico II come primo tratto; è proprio quello che i motori usano per
   descrivere il docente.
2. **Il nome completo sulle fonti terze**: le menzioni indipendenti restano due (ilMediano, La Provincia Online, vedi Wikidata in REMAINING.md).
3. Sul sito il lavoro è già fatto. Ulteriori modifiche on-site hanno un effetto marginale su questa query.

Vincolo rispettato in tutto il report: nessuna informazione dell'omonimo viene attribuita all'utente, né il contrario.

## 5. Progetti

| Progetto | Pagina | Riconoscimento AI (Limelit) | Problema |
|---|---|---|---|
| HASTE Collective | `progetti/haste/` | 3/3 motori validi (prompt #5); Perplexity anche sul prompt #9 | Attribuzione da allineare (E1, E2) |
| HASTE, il gioco ("HASTE THE GAME" nel prompt) | nessuna | 0/3; tutti rispondono con Landfall | Nome ambiguo, nessuna attribuzione su haste.it (E5), assente dal portfolio |
| Nemici Miei | `progetti/nemici-miei/` | non misurato da Limelit | `author` da correggere (E6) |
| Contatore BUMP (Workers + D1) | `articoli/contatore-cloudflare-workers-d1/` | 0/3 (prompt #7) | Pubblicato il 6/12: non ancora scansionato (era "URL sconosciuto" in GSC) |
| Petizione e dati aperti | `articoli/dati-aperti-privacy-partecipazione/`, `articoli/mobilita-partecipazione-dati/` | 0/3 (prompt #10, #11) | Le pagine rispondono ai prompt ma non sono ancora indicizzate (vedi A4 in AUDIT.md) |

**HASTE e HASTE il gioco sono entità distinte** su haste.it (`Organization` e `VideoGame` con `@id` diversi), ma il gioco non è collegato
all'organizzazione nel grafo. Il nome "HASTE" da solo collide con *Haste: Broken Worlds*. Raccomandazione per il benchmark (non applicata):
sostituire il prompt #6 con una formulazione che usi il nome pubblicato, per esempio "Chi sviluppa il gioco HASTE di HASTE Collective, l'MMORPG
Ordine contro Fronte Popolare?", e tenere il prompt attuale solo come controllo di ambiguità.

## 6. Fonti e citabilità

- **Fonti che i motori usano già per l'utente**: DEV (migrazione PHP → D1, post civic tech), haste.it (home, manifesto, press),
  `vincenzoallocca.dev/progetti/haste/`, GitHub.
- **Il dominio è citato poco (3 volte) perché è giovane e poco indicizzato**, non per carenze di contenuto: le due pagine tecniche hanno
  1.300–1.600 parole, codice, `TechArticle` + `SoftwareSourceCode`, date e autore. Gli articoli civici (~800 parole, 8 H2) coprono già i prompt
  #10 e #11.
- **Cosa rende una pagina più citabile qui**: dati propri e verificabili (numeri della migrazione, firme della petizione da `haste.it/petizione/dati`,
  misure del contatore), una risposta diretta nelle prime righe di ogni sezione, link al codice. Sono già presenti nelle pagine tecniche;
  mancano nella pagina HASTE per la parte di migrazione (E9).
- **Coerenza portfolio ↔ GitHub ↔ fonti esterne**: buona su link e handle; da correggere su ruolo (E1–E4) e sul tratto distintivo (E3).

## 7. Piano di intervento

### P0 — identità

| Intervento | Risultato atteso | Verifica |
|---|---|---|
| E1 + E2: "co-fondatore" nel testo e `founder` allineato a haste.it | Nessuna contraddizione tra le due fonti con lo stesso `@id` | Confronto JSON-LD portfolio/haste.it; nuovo controllo in `seo-check.mjs` che vieti "Ho fondato HASTE" senza qualificazione |
| E3: bio GitHub e DEV con apertura da sviluppatore, nome completo, università in coda (azione dell'utente) | Il primo tratto letto dai motori non coincide più con quello del docente | API pubbliche GitHub/DEV; Limelit prompt #1 e #2 al prossimo run |

### P1 — GEO ad alto impatto

| Intervento | Risultato atteso | Verifica |
|---|---|---|
| E6: `contributor`/`author` corretti per Nemici Miei | Dati strutturati coerenti con il testo | Rich Results Test / validator schema.org |
| E5: `publisher` e `alternateName` sul `VideoGame` di haste.it; decisione dell'utente sul proprio ruolo nel gioco | Il gioco collegato al collettivo; base per distinguerlo da Landfall | JSON-LD di `haste.it/gioco`; prompt #6 riformulato |
| E4: profilo autore su haste.it coerente con il portfolio | La fonte esterna principale conferma lo stesso profilo | JSON-LD di `haste.it/u/vincenzo-allocca` |
| R1 (già in REMAINING.md): rimuovere il post DEV rotto | Perplexity smette di citare il duplicato | API DEV |
| R3/R11 (già in REMAINING.md): indicizzazione manuale e reinvio sitemap | Le pagine che rispondono ai prompt #7, #10, #11 entrano nell'indice | GSC, ispezione URL |

### P2 — contenuti e autorevolezza esterna

| Intervento | Risultato atteso | Verifica |
|---|---|---|
| E9: caso tecnico in italiano sulla migrazione di HASTE, con dati reali | Una fonte sul dominio per il prompt #4 | Limelit: citazioni del dominio sul prompt #4 |
| E7: fonte per il premio PCTO o rimozione dal JSON-LD | Ogni affermazione del grafo è documentata | Revisione del JSON-LD |
| Opportunità già elencate in REMAINING.md (stampa locale su HASTE e petizione, meetup Cloudflare, README dei repository) | Menzioni indipendenti con il nome completo | Ricerca del nome completo; Limelit prompt #1 |

### P3 — ottimizzazioni secondarie

| Intervento | Risultato atteso | Verifica |
|---|---|---|
| E8: "geologia applicata e idrogeologia (DiSTAR)" nella nota sul nome | Disambiguazione con gli stessi termini usati dai motori | Testo pagina, `llms.txt` |
| E11: aggiornare GEO-BENCHMARK.md con Limelit e la baseline | Protocollo ripetibile e documentato | Revisione del documento |

## 8. Metriche

Baseline: Limelit evaluation 1 (6/12/2026). Confrontare solo a parità di motori: escludere ChatGPT e AI Overview finché non restituiscono risposte.

| Metrica | Baseline | Fonte | Obiettivo verificabile |
|---|---|---|---|
| Visibilità non-branded | 22,22% (n=27) | `get_overview_kpis` | in crescita, con n ≥ 20 per confronto |
| Citazioni di vincenzoallocca.dev | 3 (2%) | `list_source_urls value=vincenzoallocca.dev` | almeno un articolo tecnico citato |
| Prompt #1: risposte che identificano lo sviluppatore | 1/3 (solo Perplexity) | `get_chat` prompt 1 | 2/3 |
| Prompt #6: risposte che collegano il gioco a HASTE Collective | 0/3 | `get_chat` prompt 6 (riformulato) | ≥ 1/3 |
| Prompt #7, #10, #11: menzioni o citazioni del dominio | 0/9 | matrice Limelit | ≥ 1 |
| URL della sitemap indicizzati | vedi POST-DEPLOY.md | Search Console | 12/12 |
| Impressioni per "vincenzo cristiano allocca" | vedi BASELINE.md | Search Console | in crescita |

Cadenza: stesse date del protocollo esistente (13/12, 20/12/2026, 5/1/2027). Ogni run consuma 41–60 crediti Limelit su 750 al mese.

## 9. File da modificare nella fase successiva

| File | Interventi |
|---|---|
| `index.html` | E1 (testo), E2 (`Organization.founder`), E7 (`award`), E8 (nota sul nome, `disambiguatingDescription`) |
| `progetti/index.html` | E1 |
| `progetti/haste/index.html` | E2 (JSON-LD); eventuale sezione migrazione (E9) |
| `progetti/nemici-miei/index.html` | E6 |
| `llms.txt` | E1, E7, E8 |
| `scripts/seo-check.mjs` | controllo anti-regressione per E1/E2 e, se serve, per E8 |
| `docs/seo-geo-2026-12/GEO-BENCHMARK.md` | E11 |
| Fuori repository (azione dell'utente) | bio GitHub e DEV (E3), profilo autore e `VideoGame` su haste.it (E4, E5), post DEV R1 |

## Implementazione (6/12/2026, branch `seo-geo/2026-12-geo-audit`)

| # | Stato | Cosa è stato fatto |
|---|---|---|
| E1 | ❌ annullato | Applicato e poi ripristinato: l'utente ha confermato il 6/12/2026 di essere il fondatore di HASTE. Testi, `llms.txt` e immagini OG restano con "fondatore" |
| E2 | ❌ annullato | Ripristinato `founder` = `#person` nel JSON-LD del portfolio. Il disallineamento è su haste.it, che elenca anche R. Sdino e F. Aliperti come `founder`: va corretto lì (decisione dell'utente) |
| E6 | ✅ | `VideoGame` Nemici Miei: `author` → `contributor`. `SoftwareSourceCode` (riscrittura in Rust) invariato |
| E7 | ✅ | `award` tolto dal JSON-LD (nessuna fonte); il premio resta nel testo visibile e in `llms.txt` |
| E8 | ✅ | "geologia applicata e idrogeologia" in nota sul nome, `disambiguatingDescription` e `llms.txt` (senza citare l'università, come richiede il controllo esistente) |
| E11 | ✅ | Sezione Limelit e baseline in [GEO-BENCHMARK.md](GEO-BENCHMARK.md) |
| Test | ✅ | `node scripts/seo-check.mjs`: 0 errori, 0 avvisi. Il controllo "cofondatore" aggiunto in un primo momento è stato rimosso insieme a E1 |
| E3, E4, E5, R1, R3, R11 | ⏳ utente | Account GitHub/DEV, repository di haste.it e Search Console: fuori da questo repository |
| E3 (GitHub) | ✅ | Nome "Vincenzo Cristiano Allocca"; bio "Software developer · Cloudflare Workers, TypeScript, D1 · Founder of HASTE (haste.it) · Computer Engineering student, Federico II" (verificata via API pubblica) |
| E4 | ✅ | Profilo autore haste.it: ruolo "Fondatore · direzione editoriale e sviluppo della piattaforma", biografia da sviluppatore con link al portfolio (verificato nel JSON-LD pubblico) |
| R3 | ✅ | Indicizzazione richiesta in GSC per `/progetti/`, `/progetti/innovazione-digitale/`, `/progetti/fridays-for-future/`, `/articoli/mobilita-partecipazione-dati/` e i 2 articoli tecnici |
| Prompt #6 | ✅ | Aggiunto in Limelit "Chi sviluppa il gioco HASTE di HASTE Collective, l'MMORPG Ordine contro Fronte Popolare?"; il #6 resta come controllo. Ora 13 prompt × 5 motori = 65 risposte, oltre il tetto giornaliero di 60 |
| E7 | — | Nessuna fonte disponibile per il premio PCTO: resta solo nel testo visibile |
| E9 | ⏳ | Richiede dati reali della migrazione di HASTE |
| Prompt #6 Limelit | ⏳ utente | Da riformulare nel dashboard (vedi § 5) |

Nota: `og-home.jpg` mostra ancora "Vincenzo Allocca" e la riga sulla Federico II (modello invariato in questo ciclo, salvo il ruolo).

## I cinque interventi con il miglior rapporto impatto/costo

1. **Bio di GitHub e DEV** (E3): pochi minuti; toglie dal primo tratto il riferimento che i motori associano al docente.
2. ~~"Co-fondatore" e `founder` allineato a haste.it~~ (E1, E2): annullato, l'utente è il fondatore. Resta da allineare il JSON-LD di haste.it.
3. **Gioco HASTE collegato al collettivo su haste.it e prompt #6 riformulato** (E5): un blocco JSON-LD; rende misurabile e attribuibile il progetto oggi confuso con Landfall.
4. **Rimozione del post DEV rotto e indicizzazione manuale** (R1, R3, R11 di REMAINING.md): nessun codice; accelera l'ingresso nell'indice delle pagine che rispondono già ai prompt #7, #10, #11.
5. **`contributor` per Nemici Miei** (E6): una riga; i dati strutturati smettono di attribuire all'utente un lavoro di gruppo.
