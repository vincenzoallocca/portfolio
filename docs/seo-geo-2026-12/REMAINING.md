# Attività rimanenti e dipendenze esterne

Nessuna di queste attività è stata simulata o data per fatta. Ognuna richiede credenziali, un account o una decisione dell'utente.

## Richiedono un accesso che questa sessione non ha

| # | Attività | Perché non completata | Cosa fare (passi esatti) |
|---|---|---|---|
| R1 | **Post DEV duplicato con titolo rotto** (`dev.to/vincenzoallocca/-building-at-the-intersection-of-technology-and-civic-participation-ive-been-working-on-a-h9l`) | Nessuna chiave API DEV. Verificato via API pubblica DEV: il post rotto (id 5134654) ha il **corpo vuoto** (tutto il testo è finito nel titolo); la versione corretta `…-1b5` (id 5134658, 222 parole, stessa data) contiene il testo completo. Eliminarlo non perde contenuto | Da DEV → Dashboard → post "# Building at the intersection…" → **Unpublish** (reversibile) oppure Delete. Lasciare pubblicato `…-1b5`. È il primo risultato pertinente per il nome nell'indice web |
| R2 | Ripubblicare su DEV/Hashnode i due nuovi articoli con canonical verso il portfolio | Nessun accesso | In DEV: *New post* → impostazioni → **Canonical URL** = `https://vincenzoallocca.dev/articoli/contatore-cloudflare-workers-d1/` (e analogo per il secondo). In Hashnode: *Article settings → "Are you republishing?"* → URL originale. Valutare una versione in inglese |
| R3 | **Richiesta di indicizzazione** in Search Console per `/progetti/`, `/progetti/innovazione-digitale/`, `/articoli/mobilita-partecipazione-dati/`, `/progetti/fridays-for-future/` e i 2 nuovi articoli | L'API di Search Console non espone "Richiedi indicizzazione" (l'Indexing API è riservata a JobPosting/BroadcastEvent) | GSC → Controllo URL → incollare l'URL → *Richiedi indicizzazione* (un URL per volta, limite giornaliero) |
| R4 | **Bing Webmaster Tools** | Serve l'accesso con l'account dell'utente | bing.com/webmasters → *Importa da Google Search Console* (verifica automatica) → inviare `https://vincenzoallocca.dev/sitemap.xml`. IndexNow è già attivo dal deploy di questo ciclo |
| R5 | Foto profilo ≥ 800 px | Non esiste un originale più grande di 460 px | Fornire la foto originale (stesso scatto o nuovo ritratto). Poi: `assets/profilo-800.webp` + aggiornare l'`ImageObject` (il test controlla le dimensioni dichiarate) |
| R6 | Handle Instagram/Threads `vincenzooallocca` (doppia "o") diversi da `vincenzoallocca` | Cambiare un handle richiede l'account ed è una decisione dell'utente (il vecchio URL smette di funzionare) | Facoltativo. Se cambiato, aggiornare `sameAs`, `rel="me"`, `llms.txt` e la sezione Contatti nello stesso commit |
| R7 | LinkedIn: nome visualizzato | Non verificabile (LinkedIn blocca i client automatici, HTTP 999) | Verificare che il profilo mostri "Vincenzo Cristiano Allocca" o "Vincenzo Allocca" con il link a vincenzoallocca.dev nella sezione Contatti |
| R8 | ORCID: "Also known as" | Modifica dell'account | Facoltativo: aggiungere "Vincenzo Allocca" come *Other name* (il record ha già il sito e la bio corretti) |
| R9 | Benchmark AI multi-piattaforma | OpenSEO: 0 crediti; nessun altro accesso a ChatGPT/Gemini/Perplexity | Ricaricare crediti OpenSEO e seguire il protocollo di [GEO-BENCHMARK.md](GEO-BENCHMARK.md) |
| R11 | **Reinvio della sitemap** in Search Console | Il connettore GSC ha solo lo scope di lettura (HTTP 403 sull'invio) | GSC → Sitemap → `https://vincenzoallocca.dev/sitemap.xml` → Invia (12 URL, `lastmod` aggiornati) |
| R10 | PageSpeed Insights / CrUX in produzione | Quota pubblica esaurita, nessuna chiave API | Creare una chiave Google Cloud (PageSpeed Insights API) e impostarla come `GOOGLE_API_KEY`, oppure usare pagespeed.web.dev manualmente. Il traffico è troppo basso per avere dati di campo CrUX |

## Wikidata: valutazione

**Non creato.** Secondo i criteri di rilevanza di Wikidata (WD:N), un elemento deve riferirsi a un'entità "chiaramente identificabile"
e descrivibile con **fonti serie e pubblicamente disponibili**; per le persone viventi valgono anche le cautele sulla privacy.

Fonti disponibili oggi:
- ilMediano, 15/4/2024: menzione tra gli studenti delegati al Model European Parliament;
- La Provincia Online, 19/2/2026: elenco dei componenti del direttivo di un circolo locale;
- ORCID, GitHub, DEV, il portfolio: profili **autoprodotti**, non indipendenti.

Le due fonti terze sono menzioni in elenchi, non descrizioni della persona come sviluppatore. Un elemento con queste fonti sarebbe
fragile (rischio di cancellazione) e servirebbe solo come tecnica SEO, cosa esplicitamente esclusa.

Cosa servirebbe: almeno 2–3 fonti indipendenti che descrivano la persona o i suoi progetti, ad esempio un articolo di stampa
su HASTE o sulla petizione per il trasporto pubblico con il suo nome, un intervento a una conferenza o un meetup con pagina pubblica,
oppure un riconoscimento con pagina dell'ente che lo assegna.

## Opportunità di citazione reali (bozze da inviare solo dall'utente)

- **Testate locali** (ilMediano, La Provincia Online, altre testate dell'area nolana): comunicato su HASTE e sulla petizione per il trasporto
  Baiano–Napoli, con il nome completo e il link a vincenzoallocca.dev.
- **Community tecniche**: proporre il caso "contatore senza login su Workers e D1" a un meetup JavaScript o Cloudflare della Campania,
  o come post nel forum della community Cloudflare (sezione Developers), con link all'articolo.
- **README dei repository pubblici** (`nemici-miei`, `portfolio`, `haste-status-new`): una riga "Autore: Vincenzo Cristiano Allocca —
  vincenzoallocca.dev". È un intervento su altri repository dell'utente, quindi non eseguito in questo ciclo.

Nessun backlink acquistato, nessun profilo creato, nessun messaggio inviato.

## Backlog tecnico

| # | Attività | Priorità |
|---|---|---|
| T1 | Versione inglese `/en/` con hreflang (pubblico e query in inglese) | P3 |
| T2 | Cloudflare in proxy davanti a GitHub Pages per HSTS, CSP e cache più lunghe (modifica DNS: decisione dell'utente) | P3 |
| T4 | TBT mobile alto in laboratorio (2–3,7 s su questa macchina, preesistente; 0 in CI): profilare il costo degli effetti vetro (`backdrop-filter`, animazioni) con il pannello Performance e valutarne la riduzione su mobile | P2 |
| T3 | Link dalle pagine progetto (`/progetti/haste/`) ai nuovi articoli tecnici, quando ci saranno più articoli sullo stesso stack | P3 |
