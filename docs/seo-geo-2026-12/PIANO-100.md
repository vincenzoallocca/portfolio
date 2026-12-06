# Piano per portare i voti verso 100 (6/12/2026)

Base: la valutazione del 6/12/2026 (SEO sul sito 84/100, identità fuori dal sito 45/100, visibilità AI 22% su n=27).
Per ogni area: cosa dicono le fonti, cosa è stato fatto, cosa resta e chi deve farlo.

## Fonti usate

Fonti primarie:
- Google Search Central, [Optimizing your website for generative AI features on Google Search](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) (15/5/2026): per la Ricerca Google, ottimizzare per l'AI resta SEO. `llms.txt`, contenuti spezzati in blocchi e markup speciale non servono. Conta di più un contenuto unico e utile.
- Google Search Central, [Creating helpful, reliable, people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content): domande "Who, How, Why", autore chiaro e spiegazione di come è stato prodotto il contenuto.
- web.dev, [backdrop-filter](https://web.dev/articles/backdrop-filter) e Chrome for Developers, [animated blur](https://developer.chrome.com/blog/animated-blur): la sfocatura dal vivo costa sui dispositivi senza GPU potenti. Vanno sempre misurati i telefoni veri.

Libri (consigli di metodo, non dati):
- Austin Kleon, *Show Your Work!* (2014): pubblicare il processo con regolarità, non solo i risultati finiti.
- Mark Baker, *Every Page Is Page One* (2013): ogni pagina deve reggersi da sola, perché il lettore arriva da una ricerca e non dall'indice.
- Steve Krug, *Don't Make Me Think* (3ª ed. 2014): chiarezza prima dell'effetto.
- Ilya Grigorik, *High Performance Browser Networking* (O'Reilly, gratuito su hpbn.co): prestazioni misurate sul percorso critico, non a sensazione.

## Per area

| Area | Voto | Fatto il 6/12 | Resta da fare | Chi |
|---|---|---|---|---|
| Contenuti | 75 | Articolo italiano sulla migrazione a D1; articolo con dati originali sul benchmark dei motori AI (PR da rivedere) | Allungare Fridays for Future solo con fatti documentati (date, iniziative, fonti); un articolo al mese su lavoro reale (Kleon, Baker) | Tu: fatti e foto; io: struttura e pubblicazione |
| Prestazioni | 80 | Misura in laboratorio (CPU 4x, 412 px): tempo di blocco dopo il primo disegno 34–74 ms. C'è un layout da circa 300–690 ms (in ms rallentati) prima del primo disegno, di causa non isolata: non dipende da `text-wrap`, dalle container query o dal font | Isolare il layout iniziale con una traccia di DevTools su un telefono vero; servono dati reali (CrUX) quando ci sarà traffico | Io, con un telefono collegato |
| Immagini | 80 | — | Foto profilo originale almeno 800×800 | Tu: il file |
| Dati strutturati | 88 | VideoGame HASTE con author e publisher (PR #11 di haste.it) | Unire la PR #11 | Tu |
| Preparazione AI | 75 | Due risposte di riferimento sul dominio (migrazione D1, benchmark) | Nessun trucco: secondo Google, `llms.txt` e il chunking non contano | — |
| Identità fuori dal sito | 45 | Bio allineate su GitHub, DEV, haste.it, Bluesky, Gravatar; Bing Webmaster Tools attivo | Almeno un articolo di stampa con il nome completo (bozze in Documents); Bluesky ha 0 post: pubblicare con regolarità (Kleon) | Tu: invio e post |

## Cosa non fare

Niente profili creati solo per avere un link, niente menzioni comprate e niente voci su Wikidata o Wikipedia senza fonti indipendenti.
La guida di Google e la pratica di questi siti escludono tutte queste strade.

## Misure

Run Limelit il 13/12/2026, il 20/12/2026 e il 5/1/2027, confrontando solo i motori che rispondono in entrambe le date.
Con 13 prompt il run fa 65 risposte, oltre il tetto giornaliero di 60.
