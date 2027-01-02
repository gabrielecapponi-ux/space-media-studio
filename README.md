# Space Media Studio

Studio creativo di **Gabriele Capponi e Mattia Tanzi**, a Parma. [Apri il sito](https://gabrielecapponi-ux.github.io/space-media-studio/).

L’obiettivo Space 35 apre il percorso fra i sette servizi dello studio. La luce dello sfondo accompagna il passaggio da un progetto all’altro. Su telefono i film e le scene occupano tutta la larghezza dello schermo. Ogni servizio ha un modulo per preparare una bozza su WhatsApp. Le demo mostrano attività di fantasia. La pagina principale è `index.html`. La pagina `atelier.html` è esclusa dai motori di ricerca.

## Sviluppo e pubblicazione

HTML, CSS, JavaScript, Three.js 0.186.1 e Vite 8. Font e media sono locali; nessuna nuova dipendenza per questa revisione. La build usa gli asset già prodotti.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
npm run deploy -- --ref <commit-sorgenti-gia-inviato>
```

La suite controlla il percorso corrente, le regole di consegna, il modulo bandi e la compatibilità dei moduli precedenti. Per la verifica visiva provare lo scorrimento in entrambe le direzioni, l’apertura di un film, le cinque demo, la rotazione dello schermo, i moduli e il movimento ridotto.

Vite genera `dist/`. Il ramo `main` conserva i sorgenti e GitHub Pages pubblica `gh-pages`. Lo script di pubblicazione sostituisce solo i percorsi gestiti da Space. Esclude i file AppleDouble e mantiene le altre cartelle, tra cui `mrsmeet/`, e la configurazione del dominio.

## Percorso e offerta

La [guida della cartella](docs/WORKSPACE.md) distingue file attivi, archivi, memoria locale e siti cliente. `npm run assets:check` verifica gli asset attivi del manifest di consegna; `npm test` comprende anche le verifiche di asset e pubblicazione. `npm run context:backup` conserva una copia verificata della memoria locale. Il deploy usa esclusivamente un commit già presente su `main` remoto, costruito e testato in una cartella temporanea: le modifiche locali non entrano nel rilascio.

Il menu Servizi e la barra dei capitoli portano direttamente alle sette sezioni. I prodotti e le attività nelle demo sono esempi realizzati dallo studio.

| Servizio | Esempio visivo | Metodo |
| --- | --- | --- |
| Siti web ed e-commerce | PHASE 01, CACAO ATELIER, LUMA, BASILICO e OLTRE | Schermate delle cinque demo funzionanti. Fotografie Cycles del campionatore SHIFT PHASE 01 |
| Loghi e identità | CACAO ATELIER: cofanetto, cioccolato e identità coordinata | Geometria, materiali, cerniera e animazione Blender originali |
| Video e animazioni 3D | LUMA: corpo, obiettivo, diaframma e selettori in movimento | Geometria e meccanismi animati in Blender Cycles, fotogrammi nativi e composizione portrait dedicata |
| Social e campagne Meta Ads | SHIFT PHASE 01 in verticale, quadrato e banner | Artwork della campagna ricavati dallo stesso modello 3D usato nello shop |
| Google e AI | Un forno di quartiere visto dalla strada | Scena notturna in Three.js, edifici e insegna con materiali procedurali |
| Eventi privati e aziendali | Prova luci su un palco | Proiezione in prospettiva dei tralicci e dei fasci su Canvas 2D |
| Progetti e bandi | Idea, scrittura insieme, candidatura e progetto possibile | Percorso SVG, disegno Space e tavole Higgsfield, linea sul giallo e camera animata |

Le miniature WebP sono derivate dalle immagini dei progetti. La pagina usa i film locali elencati in `config/agency-assets.json`.

Le cinque demo web sono **PHASE 01**, **CACAO ATELIER**, **LUMA**, **BASILICO** e **OLTRE**. Le chiavi degli indirizzi precedenti sono mantenute per compatibilità. Il percorso è `public/showcase/index.html?scene=shift|vela|nude|basilico|oltre`; `nova` è un alias di `nude`. Carrello, prenotazioni e moduli sono dimostrativi e locali, senza pagamenti o invii esterni.

Ogni servizio propone una domanda specifica. Il modulo prepara una bozza per WhatsApp che il visitatore controlla prima di inviarla.

**Space Media Studio — Stradello Conrad Marca Relli 1, Parma. +39 347 962 3498.**

## Movimento e riproduzione

- `src/regia.js` coordina scene, scorrimento, indice, contatti e finestre di dialogo. `src/regia.css` adatta il layout al formato e lascia leggibile il documento con JavaScript disattivato.
- L’apertura mostra subito il poster e il testo. Il modulo Three.js e le scene si caricano separatamente. La navigazione rimane utilizzabile con movimento ridotto o se WebGL non è disponibile.
- `src/space-optic.js` costruisce in tempo reale la montatura, la ghiera e le lenti dello Space 35. Lo scorrimento separa i componenti. Il puntatore o un tocco laterale spostano l’inquadratura.
- `src/citta.js` e `src/palco.js` mostrano il negozio e il palco quando si raggiungono le sezioni Google e AI ed Eventi. `#search`, `#events`, `#ads`, `#organizzazione` e `#ricerca` aprono le rispettive sezioni o schede.
- `src/space-motion.js` descrive apertura, chiusura e passaggio fra capitoli. La posizione sul documento è la sorgente del movimento. Il comando Pausa ferma i film e il 3D.
- `src/space-media.js` sceglie i file per orientamento e connessione. Riproduce un solo film alla volta. Se il browser rifiuta l’avvio automatico compare «Avvia il film». I formati touch riducono la quantità di dati trasferiti. Il percorso bandi continua a usare `src/funding-journey.js`.

## OSKEN e provenienza

[OSKEN 1.0.0](https://horizonx.so/explore/osken) è stato acquisito il 5 novembre con approvazione dell’utente tramite la Premium Library HorizonX. Ricevuta e licenza sono in `outputs/horizon-osken-20261105/ACQUISITION.json`; `ADAPTATION.md` descrive il port.

La versione attiva reinterpreta l’espansione OSKEN nel controller `full()` di `src/regia.js`. Misura le due inquadrature e sposta la stessa superficie in 360 ms su telefono o 460 ms su desktop, mantenendo la posizione del film. Le opere, il codice privato, le credenziali e i font del template restano fuori dalla distribuzione.

[ASSET-SOURCES.md](./ASSET-SOURCES.md) documenta la produzione dei materiali.

---

Le verifiche successive sono l’archivio delle edizioni precedenti.

## Verifiche della trilogia cinema del 12 novembre

CACAO, SHIFT e l’ingresso Blackbox sono ora scene Blender native: cerniera e tavolette in movimento, sampler con controlli fisici e pannelli grafite, studio scuro con il simbolo Space giallo. Esportazioni QHD 60 fps e portrait 1080 nativo, senza interpolazione o upscale. Venti asset nuovi, 56.440.895 byte; manifest attivo di 67 file / 120,37 MiB, consegnati per profilo e su richiesta. Master e prove restano locali; ricette e manifest sono versionati. La goccia UHD e LUMA sono conservati.

Il 100% segue la fine effettiva del film o la posa completa del modello Blender, più il primo fotogramma della hero pronto. L’ultima immagine decodificata resta alla risoluzione nativa durante la breve attesa, senza i comandi replay che Safari può sovrapporre al video terminato. Se l’autoplay è vietato, resta il fallback GLB; errore, uscita rapida e preferenze statiche conservano una pagina accessibile. Il riavvio al passaggio del mouse riguarda la superficie del film: entrare direttamente sul comando Pausa non provoca più un riavvio prima del clic.

Build, 96 gruppi applicativi, controlli asset e 11 gruppi deploy superati. Il percorso Chrome/WebKit ha superato 46 controlli; 17 casi di resilienza contengono 103 verifiche su errori, recupero, tastiera, cronologia, orientamento e preferenze. Ventisette controlli di layout coprono 320×568, 393×852 e 852×393. La verifica del fotogramma finale Safari è separata e visiva. I fallimenti iniziali e le ripetizioni mirate sono conservati nel rapporto, senza considerarli successi retroattivi.

SHIFT portrait prepara tre secondi di buffer alla prima partenza e ha priorità sui capitoli vicini. A 4 Mbps nella pagina reale la correzione elimina le interruzioni ripetute del campione precedente, mantenendo 1080×1350; partenza dopo 4,356 s e una sola attesa di 5,1 ms al loop nei dodici secondi osservati. Su rete lenta la preparazione iniziale richiede più tempo.

Il confronto WebKit nello stesso elemento, con buffer completo, non dimostra una regressione rispetto ai vecchi film 720: i nuovi portrait 1080 presentano 148–149 fotogrammi nei campioni di cinque secondi. Chrome compact presenta 150 fotogrammi / cinque secondi senza scarti. I contatori generici dropped di WebKit sono incoerenti e non attestano da soli la fluidità. Le prove sono su Mac e mobile emulato, non su un iPhone fisico. La nuova costruzione dura 4,8 secondi: l’ingresso misurato è più lungo della precedente animazione, non viene presentato come un guadagno di velocità. Baseline, confronto, banchi rete e ricevute: `outputs/trilogy-cinema-20261112/QA.md` e `CONFRONTO.html`.

## Verifiche della hero e di LUMA del 12 novembre

Confronto e ricevute in `outputs/hero-luma-20261112/`; produzione in `outputs/luma-mechanics-20261112/`. La build e le suite applicative, degli asset e della pubblicazione passano. Il campione iniziale è stato confrontato nelle stesse dimensioni, poi esteso: 428 controlli statici di layout/menu/brief/no-JS e 58 di rifinitura landscape, oltre al confronto iniziale. Titolo, immagine e comandi rimangono separati; a 852×393 il film è visibile interamente nella prima schermata.

I due master LUMA sono riaperti e verificati per inquadratura, geometria ottica, pavimento e loop. Sono prodotti 900 fotogrammi Blender nativi; i quattro export contengono complessivamente 1.800 fotogrammi decodificati senza duplicati. Poster e miniatura hanno origini registrate, tutti i sette file e le ricette sono verificati per SHA-256. La riapertura non richiede texture esterne. Il nuovo portrait contiene 2,25 volte i pixel della precedente versione 720×900, mantenendo 30 fps.

Il percorso normale Chrome/WebKit conserva 100% prima della pagina, autoplay con recupero tramite gesto quando richiesto dal browser, CTA, cinema e navigazione. Il monitor è verificato anche durante un resize proporzionale 1440×900 → 720×450: ridisegna le parole nella nuova impaginazione e completa l’ingresso. Le prove sono sul Mac, con mobile emulato; non attestano un iPhone fisico o un audit con lettore di schermo. Le misure finali, condizioni e limiti sono riportati in `outputs/hero-luma-20261112/after/FINAL-QA.md`.

Nel campione desktop di cinque secondi, il nuovo QHD registra 300 frame e zero scarti. Nell’A/B WebKit a buffer completo, stesso elemento video e nessun altro film in riproduzione, il portrait nuovo registra 150 callback in entrambi i campioni, senza salti temporali oltre 50 ms; il precedente 720×900 registra 141 e 148 callback. I contatori generici degli scarti risultano incoerenti con i frame presentati su entrambi i film e sono conservati nel rapporto, senza usarli da soli per dichiarare una regressione o una fluidità perfetta. Non si estendono questi risultati all’hardware di un iPhone reale.

## Verifiche della revisione campagne/Web del 10 novembre

I report della revisione sono in `outputs/campaign-web-revision-20261110/`: baseline prima delle modifiche, campioni, screenshot nelle stesse dimensioni, ricette e manifest. Controlli applicativi (82 gruppi), asset attivi e 11 gruppi di pubblicazione superati. Verificati 404 controlli mobile/menu/statico, 40 combinazioni funzionali delle demo, 25 layout demo e 30 schede anteprima. Il percorso normale desktop/WebKit conferma 100% prima della pagina, goccia, menu, cinema, brief, bandi e storia di navigazione. La hero desktop a 1440×900 lascia al film 689,92 px di altezza rispetto ai precedenti 601,81, senza tagliarlo; portrait e comandi restano interi.

Il confronto dei film è seriale sul Mac, con profilo mobile emulato. Nell’ultimo campione Chrome di sei secondi, Web QHD e campagna hanno registrato rispettivamente 361 e 360 frame, zero scarti; il Web precedente era Full HD. Il primo campione della campagna aveva un picco isolato di circa 100 ms, comparso anche nella baseline successiva. WebKit emulato resta vicino a 30 callback/s e p95 35 ms, con contatori video scartati e un intervallo isolato di 133 ms nella campagna nuova. Non si dichiara eliminato ogni scatto su iPhone: manca un dispositivo fisico, e le misure emulate non ne certificano le prestazioni. Tutti gli otto nuovi export hanno cadenza nativa e decodifica completa, senza fotogrammi consecutivi duplicati.

## Verifiche della precedente edizione del 6 novembre (mattina)

La build Vite e tutti i 41 gruppi sono passati. Entrambe le pagine risolvono i 37 percorsi locali e le dieci ancore. La suite Chrome ha verificato l’autoplay dei cinque servizi a 1440×900, 393×852, 320×640 e 844×390. WebKit ha superato 16 controlli a 1440×900 e 393×852. Verificati separatamente replay, pausa, vista cinema, preferenze statiche e cambio automatico HD/UHD/portrait. Sul Mac di prova la misura conclusiva a 1440×900 registra 150 fotogrammi in 2,5 secondi per ciascuno dei cinque film, zero scarti. Dati e schermate sono in `outputs/flagship-20261106/qa/`. L’anteprima locale è sulla porta 5209.

## Verifiche del 5 novembre (versione precedente)

- **41 gruppi controller PASS**, inclusi associazione poster/sorgente, cambio formato, errori e riavvio; `final-tests.log`. **Build PASS**, `final-build.log`; 174 frammenti di testo e vincoli dei form preservati, 30 asset con hash coerenti fra produzione, `public/` e `dist/` in `final-assets-report.json`.
- **Dieci film CACAO/LUMA/SHIFT/web/funding verificati:** master riaperti, conteggi/cadenza dei file, decodifica completa, faststart e loop. Ricevute per profilo in `outputs/motion-refinement-20261105/`; web ha 600 frame e funding 720, senza frame adiacenti identici nell’analisi 96×54 e con posa periodica di guardia identica all’iniziale. Funding include tutti i 152 raccordi compositi per profilo.
- **30 casi autoplay PASS:** cinque film per tre viewport (1440×900, 393×852, 320×740) in Chrome e WebKit, con profili/durate corretti, avanzamento, pausa persistente e focus cinema. Nessun errore JavaScript/HTTP o overflow; `final-site-{chrome,webkit}.txt`. I gate separati `final-static-play-{chrome,webkit}.txt` confermano, dopo play manuale in reduced motion, `readyState` 4 e circa 0,60 s di avanzamento in entrambi i browser.
- **OSKEN e cinema PASS Chrome/WebKit:** ingresso, superficie poster/video, pausa, focus, resize e lifecycle. Rapporto corretto e nessun overflow a 1440×900, 393×852 e 844×390. Report `osken-surface-build-*`, `cinema-aspect-*` e `cinema-lifecycle-*` nella stessa cartella.
- **Sei percorsi statici PASS** in Chrome isolato a 1440×900 e 393×852: JavaScript disabilitato, SaveData emulato, movimento ridotto; cinque immagini complete, ancore e brief nativi. Nessun GLB/MP4 automatico; nei casi con JavaScript e SaveData/movimento ridotto parte soltanto il film richiesto dal gesto manuale. Il caso senza JavaScript resta statico. Report `static-browser-SUMMARY.md` e `static-browser-report.json`; questa prova strutturale precede l’ultima sostituzione web/funding.
- **Rete a cache fredda:** nella prova mobile 393×852, 4 Mbps/80 ms, il rilascio dell’ingresso passa da 11,24 a 7,57 s. Entrambe le misure avvengono durante render Blender concorrenti; ricevute `cold-network.txt` e `cold-network-final.txt`. È un confronto osservato, non una garanzia universale o una misura degli FPS.

L’intro geometrica conserva le verifiche export/reimport e fallback in `outputs/studio-blender-20261105/`. I report delle precedenti produzioni restano nell’archivio. Le prove Chrome/WebKit sono automatizzate, con viewport emulati; non attestano un iPhone fisico. Le prove lifecycle annotate usano eventi di visibilità simulati. Nessun form inviato.

**Cadenza osservata:** due campioni di cinque film per quattro secondi, su questo Mac a 1440×900 senza Blender concorrente. Il primo registra 1.205 frame decodificati e zero scarti; il secondo registra 1.202 frame al compositore e uno scarto totale, circa 60 fps nelle condizioni della prova. Le callback JavaScript hanno mediana 16,7 ms e p95 fino a 33,4 ms e possono aggregarsi: il loro numero non coincide necessariamente con i frame presentati. Ricevute `final-cadence-chrome.txt` e `final-cadence-compositor-chrome.txt`. Il risultato non garantisce la stessa cadenza su altri dispositivi.

**Consegna locale completata, QA finale PASS.** Riepilogo autorevole in `outputs/motion-refinement-20261105/FINAL-QA.json`, asset in `final-assets-report.json`, test e build nei log citati. Tutti i dieci film dei servizi sono attivi in entrambe le pagine HTML; nessun output privato è incluso nella build. La pubblicazione rimane separata e non è stata eseguita.
