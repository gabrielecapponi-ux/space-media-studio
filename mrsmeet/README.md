# Mr Smeet — Parma

Sorgenti del sito Mr Smeet ospitato nella cartella `/mrsmeet/` di [Space Media Studio](https://gabrielecapponi-ux.github.io/space-media-studio/mrsmeet/). HTML, CSS e JavaScript, con build Vite. La build viene generata in `dist/`; l'aggiornamento dei sorgenti non pubblica automaticamente GitHub Pages.

```sh
npm ci
npm run dev
npm run build
npm run preview
```

## Tabellone ferroviario

Il tabellone compone i nomi in blocchi fissi di tre righe, più l’ultima riga singola. Quando un blocco entra nella zona di lettura durante lo scorrimento, le tessere attraversano quattro caratteri in 500 ms e si fermano sul nome corretto. Non attende la fine del gesto e non riparte tornando indietro nella stessa pagina. Se la riproduzione viene interrotta, il nome viene completato subito; con movimento ridotto resta statico. Testo accessibile, prezzi e ordine sono presenti nell’HTML anche senza JavaScript.

## Dati strutturati

Il prebuild esegue `scripts/build-structured-data.mjs --write` e aggiorna un unico blocco JSON-LD nelle sei pagine. Le tre homepage descrivono il ristorante, il menù, tre sezioni e dieci prodotti. Le pagine del sacchetto descrivono il locale e collegano il menù senza dichiarare prodotti assenti dal loro contenuto.

Le fonti del generatore sono:

- `data/menu.json` per nomi, ingredienti e prezzi approvati.
- `data/menu-presentation.json` per l'ordine di menù completi, panini e contorni.
- `data/appetite-media.json` per le fotografie statiche dei prodotti.
- `src/cart.js` per il calcolo del prezzo corrente, il telefono e la destinazione Glovo.
- `src/opening-hours.js` per gli orari ordinari, condivisi con la testata.
- `data/business.json` per nome, indirizzo, contatti e collegamenti verificati.

L'identità e i contatti sono confrontati con il [sito ufficiale Mr Smeet](https://mrsmeet.it/). Gli orari sono trascritti dal [cartello ufficiale](https://mrsmeet.it/wp-content/uploads/2025/11/orari-mrsmeet.jpg), verificato il 9 novembre 2026. Lunedì chiuso; martedì–giovedì 12:00–14:30 e 19:00–22:30; venerdì–sabato 12:00–14:30 e 19:00–23:30; domenica 19:00–23:00. Le aperture festive non sono note e restano da verificare con il locale.

Le offerte usano gli stessi prezzi visibili nelle schede e nel sacchetto. Non vengono inventate scadenze promozionali o disponibilità. Solo il prodotto esplicitamente denominato «100% vegano» riceve l'indicazione VeganDiet. Il markup non dichiara recensioni, fondatori, coordinate, valori nutrizionali o un checkout operativo.

Per verificare che il markup sia aggiornato e coerente:

```sh
npm run check:schema
```

Il comando controlla le sei pagine ed esegue nove test versionati in `scripts/structured-data.test.mjs`, inclusi corrispondenza di prezzi e orari, ordine dei prodotti, immagini esistenti, idempotenza ed escaping. Dopo una modifica ai dati, eseguire `npm run build` per rigenerare il JSON-LD prima del controllo. Il generatore senza argomenti prepara copie di revisione locali senza modificare le pagine.

I tipi seguono [Schema.org MenuItem](https://schema.org/MenuItem) e le [indicazioni Google per LocalBusiness](https://developers.google.com/search/docs/appearance/structured-data/local-business). Il 9 novembre 2026 il validatore Schema.org ha riportato zero errori e zero avvisi per i due tipi di pagina. Il Rich Results Test di Google ha richiesto accesso e non ha prodotto un risultato. La correttezza del markup non garantisce la comparsa di risultati avanzati nella ricerca.

## Apertura e food truck · 30 dicembre 2026

La home e le varianti hanno un unico film muto di 16,6 secondi a 30 fps. Il montaggio è indipendente dallo scroll. La prima visita avvia il film quando è in vista. Pausa, replay, visibilità della pagina, finestre di dialogo, movimento ridotto e risparmio dati sono gestiti da `src/festival.js`. Il video è facoltativo per l’ordine. Le ancore principali sono `#menu`, `#truck`, `#dove-siamo` e `#orari`.

I quattro MP4 in `public/festival` derivano dalla scena originale in `src/palco.js`, con mascotte, carico, clienti e ambiente in `attore.js`, `carico.js`, `fila.js` e `scenografia.js`. Il master HDR parte dal buffer lineare a virgola mobile. La conversione in BT.2020 e PQ precede la codifica HEVC a 10 bit, con H.264 BT.709 per i dispositivi standard. Le versioni mobile hanno un’inquadratura 4:3. Il server deve accettare richieste Range sui video e il MIME video/mp4. La build ordinaria riusa i film già esportati. Lo sviluppo della scena e i master restano separati dalla pubblicazione.

`src/smeet-truck.js` carica la scena interattiva in prossimità della sezione. Tre ambienti e tre viste, trascinamento orizzontale, tasti freccia e Home. In assenza di WebGL restano le illustrazioni e il contatto. La scelta prepara una mail, che l’utente deve inviare. Le ambientazioni sono illustrative.

Il sacchetto memorizza la lista localmente. Il collegamento HTTPS a [Mr Smeet su Glovo](https://glovoapp.com/it/it/parma/stores/mr-smeet-pmf) apre la scheda del locale sul web o nell’app secondo il dispositivo. Le [API partner](https://qcommerce.developer.glovoapp.com/api-specifications) consultate non documentano un’importazione pubblica del carrello. La copia della lista è separata e i prezzi sono indicativi. Il ritiro si concorda per telefono.
