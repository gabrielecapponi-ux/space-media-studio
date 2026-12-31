const scenes = {
  shift: {
    title: 'SHIFT — Strumenti musicali', product: 'PHASE 01 / Campionatore stereo',
    html: `<div class="site phase-store">
      <header class="site-nav phase-nav"><a class="site-logo phase-logo" href="#site-title" aria-label="SHIFT Audio">SHIFT<span>AUDIO</span></a><nav aria-label="Navigazione SHIFT"><a href="#site-title">Strumento</a><a href="#details">Dettagli</a></nav><button class="nav-action" data-cart type="button">Carrello <span class="cart-count">0</span></button></header>
      <section class="phase-hero" aria-labelledby="site-title">
        <div class="phase-intro"><p class="phase-label"><i></i>CAMPIONATORE STEREO</p><h1 id="site-title">PHASE <span>01</span></h1><p class="phase-description">Gira la ghiera fino al primo colpo di cassa. Assegna il campione a uno dei sedici pad e suonalo.</p>
          <fieldset class="phase-editions"><legend>Configurazione</legend><button type="button" data-edition="Studio" aria-pressed="true">Studio</button><button type="button" data-edition="Live" aria-pressed="false">Live</button></fieldset>
          <p class="phase-bundle" data-bundle aria-live="polite">Strumento e alimentatore</p>
          <button class="phase-buy" data-buy type="button"><span>Aggiungi al carrello</span><span data-price>€690</span></button>
        </div>
        <figure class="phase-photo"><img src="./phase-01/hero.webp" alt="Sampler SHIFT PHASE 01 in alluminio, con sedici pad ambra, display di forma d’onda e ruota di controllo." width="1800" height="1350" fetchpriority="high" /></figure>
      </section>
      <section class="details-section phase-details" id="details"><div class="phase-detail-copy"><p class="phase-label"><i></i>I CONTROLLI</p><h2>Sotto<br />le dita</h2><p>Sul display vedi la forma d’onda mentre sposti l’attacco con la ghiera. Per cambiare intonazione, livello, filtro e drive hai quattro manopole, una per parametro.</p></div><figure><img src="./phase-01/overhead.webp" width="1800" height="1350" loading="lazy" alt="Vista dall’alto del pannello con matrice di pad, quattro encoder e controlli di trasporto." /></figure><figure class="phase-macro"><img src="./phase-01/detail.webp" width="1620" height="1080" loading="lazy" alt="Dettaglio del display, della ghiera lavorata e del cursore del volume." /></figure></section>
    </div>`
  },
  vela: {
    title: 'CACAO ATELIER — Cofanetto Origini', product: 'Cofanetto Origini · 12 assaggi', price: '€48',
    html: `<div class="site site-cacao site-vela">
      <header class="site-nav cacao-nav"><a class="site-logo cacao-logo" href="#site-title">CACAO<span>ATELIER</span></a><nav aria-label="Navigazione CACAO"><a href="#site-title">Origini</a><a href="#details">Gli assaggi</a></nav><button class="nav-action" data-cart type="button">Carrello <span class="cart-count">0</span></button></header>
      <section class="site-hero cacao-hero" aria-labelledby="site-title">
        <div class="hero-copy"><p class="kicker">CIOCCOLATO IN COFANETTO</p><h1 id="site-title">Dodici<br /><em>assaggi</em></h1><p class="hero-description">Il primo lo scegli dal colore. Per il secondo, prova a chiudere gli occhi.</p><div class="cacao-selection"><span>IL COFANETTO</span><strong>Origini</strong></div><button class="primary-action" data-buy type="button"><span>Aggiungi al carrello</span><span>€48</span></button><p class="product-note">4 € ad assaggio</p></div>
        <figure class="hero-visual cacao-visual"><img src="../images/director-brand.jpg" alt="Il cofanetto CACAO in color cacao e terracotta, con una selezione di cioccolatini e logo inciso." width="1920" height="1080" fetchpriority="high" /><figcaption><span>ORIGINI</span><span>Cioccolato inciso</span></figcaption></figure>
      </section>
      <section class="details-section cacao-details" id="details"><div><p class="kicker">DEGUSTAZIONE</p><h2>Da dove<br /><em>inizi?</em></h2><p>Se siete in due, dividete a metà il primo cioccolatino. Prima di passare al secondo, provate a descrivere il sapore. Avete sentito le stesse cose?</p><button class="text-action" data-buy type="button">Aggiungi il cofanetto al carrello</button></div><div class="cacao-notes"><p><span>01</span><strong>Il profumo</strong><small>Scalda il cioccolato tra le dita e avvicinalo al naso.</small></p><p><span>02</span><strong>Il suono</strong><small>Ascolta il rumore che fa quando si spezza.</small></p><p><span>03</span><strong>Il gusto</strong><small>Lascialo sciogliere. Quanto a lungo senti il cacao?</small></p></div></section>
    </div>`
  },
  nude: {
    title: 'LUMA — Studio fotografico e servizi creativi',
    html: `<div class="site site-luma site-nude">
      <header class="site-nav luma-nav"><a class="site-logo luma-logo" href="#site-title">LUMA<span>IMAGE STUDIO</span></a><nav aria-label="Navigazione LUMA"><a href="#site-title">Studio</a><a href="#details">Servizi</a></nav><button class="nav-action" data-consult type="button">Richiedi uno scatto</button></header>
      <section class="site-hero luma-hero" aria-labelledby="site-title"><div class="hero-copy"><p class="kicker">FOTOGRAFIA DI PRODOTTO</p><h1 id="site-title">Luce di<br /><em>taglio</em></h1><p class="hero-description">Spostiamo la luce di pochi centimetri, finché sul bordo dell’obiettivo compare un filo d’argento.</p><button class="primary-action" data-consult type="button"><span>Richiedi uno scatto</span><i class="focus-mark" aria-hidden="true"></i></button><p class="luma-coordinate">STILL LIFE IN STUDIO</p></div><figure class="hero-visual luma-visual"><img src="../images/elegant-product.webp" alt="Fotocamera LUMA in grafite e metallo, illuminata in studio con riflessi sul grande obiettivo." width="2560" height="1440" fetchpriority="high" /><figcaption><span>LUMA 01</span><span>Vetro e metallo</span></figcaption></figure></section>
      <section class="details-section luma-details" id="details"><div><p class="kicker">SERVIZI</p><h2>Che cosa<br /><em>ti serve?</em></h2><p>Possiamo fotografare un prodotto per il tuo catalogo, studiare lo stile di una campagna o girare un breve film in studio.</p></div><div class="luma-services"><button data-consult data-service="Fotografia di prodotto" type="button"><span>01</span><strong>Fotografia di prodotto</strong><span class="row-action">Scegli</span></button><button data-consult data-service="Direzione artistica" type="button"><span>02</span><strong>Direzione artistica</strong><span class="row-action">Scegli</span></button><button data-consult data-service="Film e movimento" type="button"><span>03</span><strong>Film e movimento</strong><span class="row-action">Scegli</span></button></div></section>
    </div>`
  },
  basilico: {
    title: 'BASILICO — Cucina e prenotazioni',
    html: `<div class="site site-basilico">
      <header class="site-nav basilico-nav"><a class="site-logo basilico-logo" href="#site-title">basilico.</a><nav aria-label="Navigazione BASILICO"><a href="#site-title">La cucina</a><a href="#details">Il menu</a></nav><button class="nav-action" data-book type="button">Prenota</button></header>
      <section class="site-hero basilico-hero" aria-labelledby="site-title"><div class="hero-copy"><p class="kicker">CUCINA DI STAGIONE</p><h1 id="site-title">Pasta<br /><em>fresca</em></h1><p class="hero-description">Tiriamo la sfoglia ogni mattina. Per il ripieno scegliamo le verdure al mercato.</p><button class="primary-action" data-book type="button"><span>Prenota un tavolo</span></button><a class="text-action basilico-menu-link" href="#details">Leggi il menu</a></div><figure class="hero-visual basilico-visual"><img src="../images/reel-food.jpg" alt="Ravioli con salvia e scaglie di formaggio in un piatto di ceramica sulla tovaglia color terra." width="1536" height="1024" fetchpriority="high" /><figcaption><span>DALLA CUCINA</span><span>Ravioli di ricotta e zucchine</span></figcaption></figure></section>
      <section class="details-section basilico-details" id="details"><div><p class="kicker">IL MENU</p><h2>Oggi<br /><em>in carta</em></h2><p>Possiamo portare i due primi al centro del tavolo, così li assaggiate entrambi.</p><button class="text-action" data-book type="button">Prenota un tavolo</button></div><div class="food-menu"><p><span>IL CLASSICO</span><strong>Spaghetto, pomodoro<br />e basilico</strong><small>Con un filo d’olio a crudo</small></p><p><span>DAL MERCATO</span><strong>Ravioli di ricotta e zucchine</strong><small>Burro, salvia e scaglie di Parmigiano</small></p><p><span>IL DOLCE</span><strong>Tiramisù per due</strong><small>Una coppa grande e due cucchiai</small></p></div></section>
    </div>`
  },
  oltre: {
    title: 'OLTRE — Incontri sonori',
    html: `<div class="site site-oltre">
      <header class="site-nav oltre-nav"><a class="site-logo oltre-logo" href="#site-title">OLTRE<span>INCONTRI SONORI</span></a><nav aria-label="Navigazione OLTRE"><a href="#details">Programma</a><a href="#community">Partecipa</a></nav><button class="nav-action" data-join type="button">Iscriviti</button></header>
      <section class="site-hero oltre-hero" aria-labelledby="site-title"><div class="hero-copy"><p class="kicker">INCONTRI SONORI</p><h1 id="site-title">DAL<br /> <em>VIVO</em></h1><p class="hero-description">Alle 18:30 ascoltiamo i suoni della città. Alle 20 li campioniamo. Alle 21:30 li portiamo sul palco.</p><button class="primary-action" data-join type="button"><span>Scegli un incontro</span><i class="orbit-mark" aria-hidden="true"></i></button><p class="oltre-edition">PROGRAMMA DIMOSTRATIVO</p></div><figure class="hero-visual oltre-visual"><img src="./oltre/orbit.webp" alt="Scultura originale color rame: tre orbite intrecciate, illuminate in uno studio 3D." width="1200" height="1200" fetchpriority="high" /><figcaption><span>OLTRE</span><span>Dalle 18:30</span></figcaption></figure></section>
      <section class="details-section oltre-program" id="details"><div class="program-heading"><p class="kicker">PROGRAMMA</p><h2>I suoni<br /><em>della città</em></h2><p>Puoi seguire l’intera serata o venire solo per il concerto. Scegli un orario per provare l’iscrizione.</p></div><div class="program-list"><button type="button" data-join data-program="Ascolto condiviso"><span class="program-time">18:30</span><span><small>ASCOLTO</small><strong>Ascolto condiviso</strong><em>Riconosci il quartiere da una registrazione?</em></span><span class="row-action">Scegli</span></button><button type="button" data-join data-program="Laboratorio aperto"><span class="program-time">20:00</span><span><small>LABORATORIO</small><strong>Laboratorio aperto</strong><em>Costruiamo un ritmo con i rumori della strada.</em></span><span class="row-action">Scegli</span></button><button type="button" data-join data-program="Incontri sonori"><span class="program-time">21:30</span><span><small>CONCERTO</small><strong>Incontri sonori</strong><em>Sul palco suoniamo i campioni raccolti insieme.</em></span><span class="row-action">Scegli</span></button></div></section>
      <section class="oltre-community" id="community"><p class="kicker">VOLONTARI</p><h2>Ci dai<br /><em>una mano?</em></h2><p>Per la prossima serata cerchiamo chi ci aiuti ad allestire la sala e ad accogliere il pubblico.</p><button class="primary-action" data-join data-program="Dare una mano" type="button"><span>Mi propongo come volontario</span></button></section>
    </div>`
  }
};
const validAliases = { lamp:'vela', cacao:'vela', skincare:'nude', nova:'nude', luma:'nude', food:'basilico', event:'oltre' };
const params = new URLSearchParams(location.search);
const wanted = params.get('scene') || 'shift';
const key = Object.hasOwn(scenes, wanted)
  ? wanted
  : Object.hasOwn(validAliases, wanted) ? validAliases[wanted] : 'shift';
const scene = scenes[key];
document.title = `${scene.title} — Concept Space Media Studio`;
document.body.dataset.scene = key;
if (params.get('capture') === '1') document.body.classList.add('capture');
document.querySelector('#demo').innerHTML = scene.html;
document.querySelectorAll('[data-scene-link]').forEach(link => { if(link.dataset.sceneLink===key) link.setAttribute('aria-current','page'); });
const dialog = document.querySelector('#demo-dialog');
const dialogTitle = document.querySelector('#dialog-title');
const dialogContent = document.querySelector('#dialog-content');
const status = document.querySelector('.demo-status');
const editions = {
  Studio: { price: 690, bundle: 'Strumento e alimentatore' },
  Live: { price: 790, bundle: 'Strumento, alimentatore e custodia da trasporto' }
};
let selectedEdition = 'Studio';
const cart = new Map();
const escape = text => String(text).replace(/[&<>"']/g, ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
let dialogTrigger;
function open(title, html, trigger) {
  dialogTrigger = trigger;
  dialogTitle.textContent = title;
  dialogContent.innerHTML = html;
  dialog.showModal();
  dialog.querySelector('.dialog-close').focus({ preventScroll: true });
}
dialog.addEventListener('close', () => {
  const trigger = dialogTrigger;
  dialogTrigger = undefined;
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
});
function cartContent() {
  if (!cart.size) return '<p>Il carrello è vuoto. Chiudi la finestra per tornare al prodotto.</p>';
  const rows = [...cart.entries()].map(([edition, quantity]) => {
    const name = key === 'shift' ? `${scene.product} · ${edition}` : scene.product;
    const amount = key === 'shift' ? editions[edition].price : Number(scene.price.slice(1));
    return `<div class="cart-line"><div><strong>${escape(name)}</strong><p>Quantità ${quantity}</p></div><span>€${amount * quantity}</span></div>`;
  }).join('');
  return rows + '<button class="dialog-primary" data-finish type="button">Concludi la simulazione</button>';
}
function formContent(type, selected = '') {
 const booking = type === 'book';
 const options = booking ? ['2 persone', '3 persone', '4 persone', '5 o più persone']
   : type === 'join' ? ['Ascolto condiviso', 'Laboratorio aperto', 'Incontri sonori', 'Dare una mano']
   : ['Fotografia di prodotto', 'Direzione artistica', 'Film e movimento'];
 return `<form class="demo-form" data-demo-form><label>${booking ? 'Data' : 'Nome di prova'}<input ${booking ? 'type="date"' : 'type="text" autocomplete="off"'} name="first" required /></label><label>${booking ? 'Quante persone?' : type === 'join' ? 'A cosa vuoi partecipare?' : 'Quale servizio ti serve?'}<select name="choice">${options.map(value => `<option${value === selected ? ' selected' : ''}>${value}</option>`).join('')}</select></label><button class="dialog-primary" type="submit">${booking ? 'Simula la prenotazione' : type === 'join' ? 'Simula l’iscrizione' : 'Simula la richiesta'}</button></form>`;
}
document.addEventListener('click', event => {
 const button=event.target.closest('button');if(!button)return;
 if (button.matches('[data-edition]')) {
   selectedEdition = button.dataset.edition;
   document.querySelectorAll('[data-edition]').forEach(el => el.setAttribute('aria-pressed', String(el === button)));
   document.querySelector('[data-price]').textContent = `€${editions[selectedEdition].price}`;
   document.querySelector('[data-bundle]').textContent = editions[selectedEdition].bundle;
 }
 if (button.matches('[data-buy]')) {
   const edition = key === 'shift' ? selectedEdition : key;
   cart.set(edition, (cart.get(edition) || 0) + 1);
   const quantity = [...cart.values()].reduce((total, count) => total + count, 0);
   document.querySelectorAll('.cart-count').forEach(el => el.textContent = String(quantity));
   open('Aggiunto al carrello', cartContent(), button);
 }
 if(button.matches('[data-cart]'))open('Carrello',cartContent(),button);
 if(button.matches('[data-consult]'))open('Richiesta allo studio',formContent('consult', button.dataset.service),button);
 if(button.matches('[data-book]'))open('Prenota un tavolo',formContent('book'),button);
 if(button.matches('[data-join]'))open('Iscriviti a OLTRE',formContent('join', button.dataset.program),button);
 if(button.matches('.dialog-close'))dialog.close();
 if(button.matches('[data-finish]')){dialog.close();status.textContent='Percorso demo completato. Nessun acquisto effettuato.';}
});
dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
dialog.addEventListener('submit',event=>{
  if(!event.target.matches('[data-demo-form]'))return;
  event.preventDefault();
  const choice = event.target.elements.choice.value;
  const summary = key === 'basilico'
    ? new Intl.DateTimeFormat('it-IT', { dateStyle: 'long', timeZone: 'UTC' }).format(event.target.elements.first.valueAsDate) + ' · ' + choice
    : choice;
  dialogTitle.textContent = 'Riepilogo della prova';
  dialogContent.innerHTML = '<p class="demo-confirmation" tabindex="-1"></p><a class="dialog-primary" href="../#atelier-idea-web">Parla del tuo sito con Space Media Studio</a>';
  dialogContent.querySelector('.demo-confirmation').textContent = summary;
  dialogContent.querySelector('.demo-confirmation').focus({ preventScroll: true });
});
if (document.body.classList.contains('capture')) {
  document.querySelectorAll('#demo img[loading=lazy]').forEach(image => { image.loading = 'eager'; });
}
window.__showcaseReady = Promise.all([document.fonts.ready,...[...document.querySelectorAll('#demo img')].map(image=>image.decode().catch(()=>{}))]).then(()=>{document.documentElement.dataset.ready='true';return {scene:key,images:[...document.querySelectorAll('#demo img')].map(image=>({src:image.getAttribute('src'),complete:image.complete&&image.naturalWidth>0}))};});

// One slow movement belongs to the transparent sculpture, never to a page frame.
// It runs only while visible and respects the reader's motion/data preferences.
const sculpture = document.querySelector('.oltre-visual');
if (sculpture && !document.body.classList.contains('capture')) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  const syncSculpture = () => sculpture.classList.toggle('is-onstage', inView && !motion.matches && !navigator.connection?.saveData && !document.hidden);
  const observer = new IntersectionObserver(entries => {
    inView = entries[0].isIntersecting;
    syncSculpture();
  }, { threshold: .04 });
  observer.observe(sculpture);
  motion.addEventListener('change', syncSculpture);
  navigator.connection?.addEventListener?.('change', syncSculpture);
  document.addEventListener('visibilitychange', syncSculpture);
  addEventListener('pagehide', () => sculpture.classList.remove('is-onstage'));
  addEventListener('pageshow', syncSculpture);
}
