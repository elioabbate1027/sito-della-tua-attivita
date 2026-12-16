/* Interfaccia del sito (non serve modificare questo file: le foto si aggiungono solo in foto.js) */

const Contact = Object.freeze({
  PHONE_DISPLAY: ATTIVITA.telefonoDisplay,
  PHONE_HREF: ATTIVITA.telefonoHref,
  WHATSAPP_HREF: ATTIVITA.whatsappHref,
  MAPS_HREF: ATTIVITA.mapsHref,
  INSTAGRAM_HREF: ATTIVITA.instagramHref,
  FACEBOOK_HREF: ATTIVITA.facebookHref,
  REVIEW_HREF: ATTIVITA.reviewHref,
});

const TIME_ZONE = 'Europe/Rome';

/* OPENING_HOURS è definito in dati.js */

/** Ordine di visualizzazione della settimana: da lunedì a domenica. */
const WEEK_ORDER = Object.freeze([1, 2, 3, 4, 5, 6, 0]);

const HOURS_AXIS = Object.freeze({ START_MIN: 360, END_MIN: 1200, TICKS: [420, 600, 780, 960, 1140] });

/** Proporzione di riserva per una foto assente dall'elenco generato in build. */
const FALLBACK_SIZE = Object.freeze([4, 3]);


/* Foto e categorie arrivano da foto.js e dati.js (CATEGORIE, FOTO, COPERTINE): per aggiungere foto basta modificare foto.js. */
const photo = (id, file, alt) => Object.freeze({
  src: 'foto/' + id + '/' + encodeURIComponent(file),
  thumb: 'foto/' + id + '/mini/' + encodeURIComponent(file),
  alt, width: 4, height: 3,
});
const altDi = (id, file, name) => (typeof DESCRIZIONI !== 'undefined' && DESCRIZIONI[id + '/' + file]) || descrizione(file, name);

const CATEGORIES = Object.freeze(CATEGORIE.map(([slug, name]) => {
  const files = elencoFoto(slug);
  const cov = ((typeof COPERTINE !== 'undefined' && COPERTINE[slug]) || []).find((f) => files.includes(f)) || files[0];
  const alts = files.map((f) => altDi(slug, f, name));
  /* se tante foto hanno la stessa descrizione generica (es. "Torta artigianale"), sotto la foto non si ripete */
  const photos = files.map((f, i) => {
    const p = photo(slug, f, alts[i]);
    return alts.filter((a) => a === alts[i]).length > 2 ? Object.freeze({ ...p, caption: '' }) : p;
  });
  const coverPhoto = cov ? photos[files.indexOf(cov)] : null;
  return { slug, name, about: (typeof DESCR_CATEGORIE !== 'undefined' && DESCR_CATEGORIE[slug]) || '', cover: coverPhoto, photos };
}).filter((c) => c.photos.length));

/** Foto del carosello "Per i vostri eventi": slide demo di esempio. */
const EVENT_SLIDES = Object.freeze(([
  ['evento-demo.svg', null, 'Proposte su misura per eventi e ricorrenze'],
  ['classici', '01-prodotto-classico.svg'],
  ['specialita', '01-specialita-della-casa.svg'],
  ['stagionali', '01-prodotto-stagionale.svg'],
  ['su-ordinazione', '01-creazione-su-misura.svg'],
].map(([a, b, alt]) => b === null
  ? Object.freeze({ src: a, alt, width: 4, height: 3 })
  : (elencoFoto(a).includes(b) ? photo(a, b, altDi(a, b, a)) : null))).filter(Boolean));

const ROUTE_PREFIX = 'c-';

/** Contatori a due cifre: "02 / 05". */
const ORDINAL_DIGITS = 2;
const formatOrdinal = (n) => String(n).padStart(ORDINAL_DIGITS, '0');

const Motion = Object.freeze({
  REDUCED: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
});

const PAGE_TITLE = ATTIVITA.titoloPagina;

/** Glifo ufficiale WhatsApp (Brand Resource Center): bianco su fondi scuri, verde su fondi chiari. */
const WhatsAppGlyph = Object.freeze({
  ON_DARK: 'img/social/whatsapp-white.svg',
  ON_LIGHT: 'img/social/whatsapp-green.svg',
  SIZE: 30,
});

const whatsappGlyph = (src) => `<img class="wa-glyph" src="${src}" alt="" width="${WhatsAppGlyph.SIZE}" height="${WhatsAppGlyph.SIZE}">`;

/* ------------------------------------------------------------------
 * BackgroundInert: quando si apre un livello sopra la pagina (menu,
 * categoria, foto a schermo intero) rende inerte tutto il resto, così
 * il tasto Tab e gli screen reader restano dentro il livello aperto.
 * I livelli si impilano: chiudendo l'ultimo torna attivo il precedente.
 * Un livello aperto sopra un altro (foto sopra la categoria) era stato
 * reso inerte dal livello sottostante: lo si riattiva e lo si ripristina
 * alla chiusura.
 * ------------------------------------------------------------------ */

class BackgroundInert {
  /** @type {{disabled: Element[], enabled: Element[]}[]} */
  static #layers = [];

  /** @param {Element[]} keep elementi di primo livello che restano utilizzabili */
  static push(keep) {
    const disabled = [...document.body.children].filter((element) => !keep.includes(element) && !element.inert);
    const enabled = keep.filter((element) => element.inert);
    BackgroundInert.#setInert(disabled, true);
    BackgroundInert.#setInert(enabled, false);
    BackgroundInert.#layers.push({ disabled, enabled });
  }

  static pop() {
    const layer = BackgroundInert.#layers.pop();
    if (!layer) return;
    BackgroundInert.#setInert(layer.disabled, false);
    BackgroundInert.#setInert(layer.enabled, true);
  }

  static #setInert(elements, inert) {
    elements.forEach((element) => { element.inert = inert; });
  }
}

/* ------------------------------------------------------------------
 * ImageReveal: mentre una foto carica, la sua cornice (.skeleton) mostra
 * un riflesso che scorre; a foto pronta il riflesso sparisce e la foto
 * compare in dissolvenza. Un solo ascoltatore in fase di cattura copre
 * tutte le immagini, anche quelle create dopo (schede, carte, miniature).
 * ------------------------------------------------------------------ */

const SkeletonClass = Object.freeze({
  FRAME: 'skeleton', LOADED: 'is-loaded', FAILED: 'is-failed', INSTANT: 'is-instant',
});

class ImageReveal {
  static start() {
    /* se manca la miniatura, si usa la foto intera */
    document.addEventListener('error', (event) => {
      const image = event.target;
      if (image instanceof HTMLImageElement && image.dataset.full && !image.src.endsWith(image.dataset.full)) {
        event.stopImmediatePropagation();
        image.src = image.dataset.full;
      }
    }, true);
    document.addEventListener('load', (event) => ImageReveal.#onSettled(event.target, SkeletonClass.LOADED), true);
    document.addEventListener('error', (event) => ImageReveal.#onSettled(event.target, SkeletonClass.FAILED), true);
  }

  /** Riporta la cornice allo stato "in caricamento", prima di cambiare la foto. */
  static reset(image) {
    ImageReveal.#frameOf(image)?.classList.remove(SkeletonClass.LOADED, SkeletonClass.FAILED, SkeletonClass.INSTANT);
  }

  /** Mostra subito, senza dissolvenza, le foto già pronte: serve alle transizioni condivise e alla cache. */
  static showNow(element) {
    if (!element) return;
    const images = element.tagName === 'IMG' ? [element] : [...element.querySelectorAll('img')];
    images.filter(ImageReveal.#isReady)
      .forEach((image) => ImageReveal.#frameOf(image)?.classList.add(SkeletonClass.LOADED, SkeletonClass.INSTANT));
  }

  static #onSettled(target, state) {
    if (!(target instanceof HTMLImageElement)) return;
    if (state === SkeletonClass.LOADED && !ImageReveal.#isReady(target)) return;
    ImageReveal.#frameOf(target)?.classList.add(state);
  }

  static #isReady(image) {
    return image.complete && image.naturalWidth > 0;
  }

  static #frameOf(image) {
    return image.closest(`.${SkeletonClass.FRAME}`);
  }
}

/* ------------------------------------------------------------------
 * Pager: frecce + segmenti d'avanzamento. Le frecce dicono la direzione,
 * i segmenti quanti elementi ci sono e quali si stanno guardando.
 * Unico componente per vetrina e carosello eventi.
 * ------------------------------------------------------------------ */

const PAGER_ACTIVE_CLASS = 'is-active';

class SegmentedProgress {
  /** @param {HTMLElement} container @param {number} total */
  constructor(container, total) {
    container.innerHTML = '<span></span>'.repeat(total);
    this.segments = [...container.children];
  }

  /** Accende i segmenti da first a last compresi. */
  show(first, last = first) {
    this.segments.forEach((segment, i) => segment.classList.toggle(PAGER_ACTIVE_CLASS, i >= first && i <= last));
  }
}

/* ------------------------------------------------------------------
 * AuraGlow: alone sfocato che prende i colori della foto corrente.
 * Due livelli in dissolvenza incrociata, così il cambio è morbido.
 * ------------------------------------------------------------------ */

const AURA_VISIBLE_CLASS = 'is-visible';

class AuraGlow {
  /** @param {HTMLImageElement[]} layers due immagini sovrapposte */
  constructor(layers) {
    this.layers = layers;
    this.active = 0;
  }

  show(src) {
    if (!this.layers.length) return;
    const next = (this.active + 1) % this.layers.length;
    this.layers[next].src = src;
    this.layers[next].classList.add(AURA_VISIBLE_CLASS);
    this.layers[this.active].classList.remove(AURA_VISIBLE_CLASS);
    this.active = next;
  }
}

/* ------------------------------------------------------------------
 * CardStack: foto impilate come carte. Quella in cima si trascina via
 * (dito o mouse) o si sfoglia con frecce e tastiera; le altre restano
 * sotto, inclinate. Usato dal carosello eventi e dal dettaglio prodotto.
 * Non conosce contatori né miniature: comunica solo l'indice corrente.
 * ------------------------------------------------------------------ */

const StackPos = Object.freeze({ TOP: '0', OUT_LEFT: 'out-left', OUT_RIGHT: 'out-right', VISIBLE_DEPTH: 3 });

const StackClass = Object.freeze({ CARD: 'stack__card', DRAGGING: 'is-dragging', INSTANT: 'is-instant' });

class CardStack {
  static SWIPE_RATIO = 0.22;
  static DRAG_ROTATION = 18;
  static LEAVE_MS = 520;
  static KEY_MOVES = Object.freeze({ ArrowRight: 1, ArrowLeft: -1 });

  /**
   * @param {HTMLElement} stage contenitore delle carte
   * @param {{ onChange: (index: number) => void, frameClass?: string }} options
   *   frameClass: classi aggiunte a ogni carta (es. la cornice di caricamento)
   */
  constructor(stage, { onChange, frameClass = '' }) {
    this.stage = stage;
    this.onChange = onChange;
    this.frameClass = frameClass;
    this.slides = [];
    this.cards = [];
    this.current = 0;
    this.drag = null;
  }

  /** La carta in cima: è la cornice della foto mostrata. */
  get top() { return this.cards[this.current] ?? null; }

  get canMove() { return this.slides.length > 1; }

  start() {
    this.stage.addEventListener('keydown', (event) => this.#onKey(event));
    this.stage.addEventListener('pointerdown', (event) => this.#onPointerDown(event));
    this.stage.addEventListener('pointermove', (event) => this.#onPointerMove(event));
    this.stage.addEventListener('pointerup', () => this.#onPointerUp());
    this.stage.addEventListener('pointercancel', () => this.#settle(0));
  }

  /** @param {readonly {src:string, alt:string, width:number, height:number}[]} slides */
  load(slides, index = 0) {
    this.slides = slides;
    this.current = index;
    this.drag = null;
    this.stage.innerHTML = slides.map((slide, i) => this.#cardMarkup(slide, i)).join('');
    this.cards = [...this.stage.children];
    this.#layout();
    this.onChange(this.current);
  }

  /** @param {1 | -1} direction 1 = foto successiva, -1 = precedente */
  step(direction) {
    if (!this.canMove) return;
    const total = this.slides.length;
    if (direction > 0) {
      this.#throwTop(StackPos.OUT_LEFT);
      this.current = (this.current + 1) % total;
    } else {
      this.current = (this.current - 1 + total) % total;
      this.#enterFrom(StackPos.OUT_LEFT);
    }
    this.#layout();
    this.onChange(this.current);
  }

  /** Salto diretto a una foto (miniature). */
  go(index) {
    if (index === this.current || !this.slides[index]) return;
    this.current = index;
    this.#layout();
    this.onChange(this.current);
  }

  #cardMarkup(slide, i) {
    const lazy = i < StackPos.VISIBLE_DEPTH ? '' : 'loading="lazy"';
    return `
      <figure class="${StackClass.CARD} ${this.frameClass}" data-card="${i}">
        <img src="${slide.src}" alt="${slide.alt}" width="${slide.width}" height="${slide.height}" draggable="false" ${lazy} decoding="async">
      </figure>`;
  }

  /** Profondità di ogni carta rispetto a quella corrente: 0 in cima, poi 1, 2… */
  #layout() {
    const total = this.slides.length;
    this.cards.forEach((card, i) => {
      if (card.dataset.pos === StackPos.OUT_LEFT || card.dataset.pos === StackPos.OUT_RIGHT) return;
      const depth = (i - this.current + total) % total;
      card.dataset.pos = String(Math.min(depth, StackPos.VISIBLE_DEPTH));
      card.setAttribute('aria-hidden', String(depth !== 0));
    });
  }

  #throwTop(outPos) {
    const top = this.top;
    top.style.removeProperty('transform');
    top.dataset.pos = outPos;
    window.setTimeout(() => {
      if (top.dataset.pos !== outPos) return;
      top.classList.add(StackClass.INSTANT);
      top.dataset.pos = String(StackPos.VISIBLE_DEPTH);
      top.getBoundingClientRect();
      top.classList.remove(StackClass.INSTANT);
      this.#layout();
    }, CardStack.LEAVE_MS);
  }

  #enterFrom(outPos) {
    const card = this.top;
    card.classList.add(StackClass.INSTANT);
    card.dataset.pos = outPos;
    card.getBoundingClientRect();
    card.classList.remove(StackClass.INSTANT);
    card.dataset.pos = StackPos.TOP;
  }

  #onKey(event) {
    const direction = CardStack.KEY_MOVES[event.key];
    if (!direction) return;
    event.preventDefault();
    this.step(direction);
  }

  #onPointerDown(event) {
    if (!this.canMove || event.button !== 0 || !event.target.closest(`.${StackClass.CARD}[data-pos="${StackPos.TOP}"]`)) return;
    this.drag = { startX: event.clientX, dx: 0, card: this.top };
    this.drag.card.classList.add(StackClass.DRAGGING);
    this.stage.setPointerCapture(event.pointerId);
  }

  #onPointerMove(event) {
    if (!this.drag) return;
    const dx = event.clientX - this.drag.startX;
    const ratio = Math.max(-1, Math.min(1, dx / this.stage.clientWidth));
    this.drag.dx = dx;
    this.drag.card.style.transform = `translate3d(${dx}px, ${Math.abs(dx) * -0.04}px, 0) rotate(${ratio * CardStack.DRAG_ROTATION}deg)`;
    this.stage.style.setProperty('--lift', Math.abs(ratio).toFixed(3));
  }

  #onPointerUp() {
    if (!this.drag) return;
    const threshold = this.stage.clientWidth * CardStack.SWIPE_RATIO;
    this.#settle(Math.abs(this.drag.dx) > threshold ? Math.sign(this.drag.dx) : 0);
  }

  /** @param {-1 | 0 | 1} fling direzione del lancio, 0 = torna al centro */
  #settle(fling) {
    if (!this.drag) return;
    const { card } = this.drag;
    card.classList.remove(StackClass.DRAGGING);
    this.stage.style.removeProperty('--lift');
    this.drag = null;
    if (fling === 0) {
      card.style.removeProperty('transform');
      return;
    }
    this.#throwTop(fling < 0 ? StackPos.OUT_LEFT : StackPos.OUT_RIGHT);
    /* trascinare a sinistra va avanti, a destra torna indietro */
    this.current = (this.current - fling + this.slides.length) % this.slides.length;
    this.#layout();
    this.onChange(this.current);
  }
}

/* ------------------------------------------------------------------
 * Showcase: la "vetrina" delle categorie. Fila orizzontale a scorrimento
 * libero (dito, trackpad o frecce): non blocca mai lo scorrimento della pagina.
 * Sotto, il pager: frecce e un segmento per scheda (accesi quelli in vista).
 * ------------------------------------------------------------------ */

class Showcase {
  /* Carosello prodotti: su computer la scheda centrale è più grande e lo zoom segue il mouse;
     scorre da solo ogni 3 secondi e si ferma quando ci passi sopra o tocchi. */
  constructor(section, categories) {
    this.section = section;
    this.categories = categories.filter((c) => c.cover);
  }

  start() {
    const box = this.section.querySelector('#schede');
    const prec = this.section.querySelector('[data-shelf-prev]');
    const succ = this.section.querySelector('[data-shelf-next]');
    const progress = this.section.querySelector('[data-shelf-progress]');
    box.innerHTML = this.categories.map((c) => `
      <a class="card" href="#${ROUTE_PREFIX}${c.slug}" data-slug="${c.slug}">
        <span class="dish__media skeleton"><img src="${c.cover.thumb}" data-full="${c.cover.src}" alt="" decoding="async" width="4" height="3"></span>
        <span class="card__txt"><span class="dish__name">${c.name}</span><span class="dish__more">Guarda le foto<span aria-hidden="true"> ›</span></span></span>
      </a>`).join('');
    const slide = [...box.children];
    progress.innerHTML = '<span></span>'.repeat(slide.length);
    const segs = [...progress.children];
    const fino = matchMedia('(hover:hover) and (pointer:fine)').matches;
    let idx = 0, foc = null, tFine = null, anim = 0, raf = 0;

    const passo = () => slide[0].offsetWidth + parseFloat(getComputedStyle(box).columnGap || 0);
    const quante = () => Math.max(1, Math.round(box.clientWidth / passo()));
    const maxIdx = () => Math.max(0, slide.length - quante());
    const accendi = (first, last) => segs.forEach((s, k) => s.classList.toggle(PAGER_ACTIVE_CLASS, k >= first && k <= last));

    const aggiorna = () => {
      if (fino) { accendi(idx, idx + quante() - 1); prec.disabled = idx <= 0; succ.disabled = idx >= maxIdx(); return; }
      const i = Math.round(box.scrollLeft / passo());
      accendi(i, i + quante() - 1);
      prec.disabled = box.scrollLeft < 4; succ.disabled = box.scrollLeft + box.clientWidth >= box.scrollWidth - 4;
    };

    /* computer: traslazione + zoom con transizioni CSS, nessuno scatto */
    const disp = () => {
      const p = passo(), n = quante(); idx = Math.min(Math.max(0, idx), maxIdx());
      slide.forEach((c, k) => {
        c.style.setProperty('--tx', (-idx * p) + 'px');
        c.style.setProperty('--s', n >= 3 ? (k === (foc !== null ? foc : idx + Math.floor(n / 2)) ? 1.075 : 0.93) : 1);
      });
      aggiorna();
    };
    const vaiIdx = (k) => {
      k = Math.min(Math.max(0, k), maxIdx()); if (k === idx) return;
      idx = k; foc = null; box.classList.add('scorre'); clearTimeout(tFine);
      tFine = setTimeout(() => box.classList.remove('scorre'), 1000); disp();
    };
    /* telefono: scorrimento col dito, la scheda centrale segue lo scorrimento */
    const vaiA = (x) => {
      if (fino) { vaiIdx(Math.round(x / passo())); return; }
      const da = box.scrollLeft, dist = x - da; if (Math.abs(dist) < 2) return; cancelAnimationFrame(anim);
      if (Motion.REDUCED) { box.scrollTo({ left: x, behavior: 'auto' }); return; }
      const t0 = performance.now(), dur = Math.min(1100, 750 + Math.abs(dist) / 3);
      box.classList.add('scorre'); box.style.scrollSnapType = 'none'; box.style.scrollBehavior = 'auto';
      const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const f = (now) => {
        const t = Math.min(1, (now - t0) / dur); box.scrollLeft = da + dist * ease(t);
        if (t < 1) anim = requestAnimationFrame(f); else { box.style.scrollSnapType = ''; box.style.scrollBehavior = ''; box.classList.remove('scorre'); }
      };
      f(t0);
    };
    const vai = (d) => {
      if (fino) { vaiIdx(idx + d); return; }
      const i = Math.round(box.scrollLeft / passo()), max = box.scrollWidth - box.clientWidth;
      vaiA(Math.min(Math.max(0, (i + d) * passo()), max));
    };
    const scala = () => {
      raf = 0; const p = passo(), n = quante(), c0 = ((n - 1) / 2) * p, f0 = slide[0].offsetLeft;
      slide.forEach((c) => {
        const d = Math.min(1, Math.abs(c.offsetLeft - f0 - box.scrollLeft - c0) / p);
        const s = n >= 3 ? 0.93 + 0.15 * (1 - d) : 1 - 0.08 * d;
        c.style.transform = 'scale(' + s.toFixed(4) + ')';
      });
    };

    prec.addEventListener('click', () => vai(-1));
    succ.addEventListener('click', () => vai(1));
    if (fino) {
      box.classList.add('man');
      window.addEventListener('resize', disp); disp();
      box.addEventListener('scroll', () => { box.scrollLeft = 0; }, { passive: true });
      let ruota = 0;
      box.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 8) {
          e.preventDefault(); const t = Date.now(); if (t - ruota > 650) { ruota = t; vai(e.deltaX > 0 ? 1 : -1); }
        }
      }, { passive: false });
      slide.forEach((c, k) => c.addEventListener('mouseenter', () => { if (box.classList.contains('scorre')) return; if (foc !== k) { foc = k; disp(); } }));
      box.addEventListener('mouseleave', () => { if (foc !== null) { foc = null; disp(); } });
      /* tastiera: la scheda che riceve il focus viene sempre portata in vista */
      slide.forEach((c, k) => c.addEventListener('focus', () => {
        const n = quante();
        if (k < idx || k >= idx + n) vaiIdx(k - Math.floor(n / 2));
        box.scrollLeft = 0;
      }));
    } else {
      box.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(scala); aggiorna(); }, { passive: true });
      window.addEventListener('resize', () => { scala(); aggiorna(); }); scala(); aggiorna();
    }

    /* scorrimento automatico */
    const INTERVALLO = 3000;
    let timer = null, fermo = false, visibile = false, rip = null;
    const catview = document.querySelector('[data-catview]');
    const avanti = () => {
      if (fermo || !visibile || document.hidden || (catview && !catview.hidden)) return;
      const fine = fino ? idx >= maxIdx() : box.scrollLeft + box.clientWidth >= box.scrollWidth - 4;
      if (fine) vaiA(0); else vai(1);
    };
    let pausaUtente = Motion.REDUCED;
    const parti = () => { clearInterval(timer); if (!pausaUtente) timer = setInterval(avanti, INTERVALLO); };
    /* pulsante per fermare o riavviare lo scorrimento automatico (WCAG 2.2.2) */
    const play = this.section.querySelector('[data-autoplay]');
    const etichetta = () => {
      play.setAttribute('aria-pressed', String(pausaUtente));
      play.querySelector('span').textContent = pausaUtente ? 'Riavvia lo scorrimento' : 'Ferma lo scorrimento';
      play.classList.toggle('is-paused', pausaUtente);
    };
    if (play) {
      etichetta();
      play.addEventListener('click', () => { pausaUtente = !pausaUtente; etichetta(); if (pausaUtente) clearInterval(timer); else { fermo = false; parti(); } });
    }
    const ferma = () => { fermo = true; clearTimeout(rip); };
    const riprendiTra = (ms) => { clearTimeout(rip); rip = setTimeout(() => { fermo = false; if (!pausaUtente) parti(); }, ms); };
    const car = box.closest('.carousel');
    car.addEventListener('mouseenter', ferma); car.addEventListener('mouseleave', () => riprendiTra(3000));
    car.addEventListener('focusin', ferma); car.addEventListener('focusout', () => riprendiTra(3000));
    car.addEventListener('touchstart', () => {
      ferma(); cancelAnimationFrame(anim); box.style.scrollSnapType = ''; box.style.scrollBehavior = ''; box.classList.remove('scorre');
    }, { passive: true });
    car.addEventListener('touchend', () => riprendiTra(3000), { passive: true });
    [prec, succ].forEach((el) => el.addEventListener('click', () => { ferma(); riprendiTra(3000); }));
    new IntersectionObserver((e) => { visibile = e[0].isIntersecting; }, { threshold: 0.4 }).observe(car);
    parti();
  }
}

/* ------------------------------------------------------------------
 * NavPill: nel menu in alto un cerchietto evidenzia la sezione attiva
 * e segue il mouse (solo computer).
 * ------------------------------------------------------------------ */

class NavPill {
  static start() {
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    document.querySelectorAll('.site-header .site-nav').forEach((nav) => {
      const pill = document.createElement('span');
      pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true');
      nav.prepend(pill); nav.classList.add('has-pill');
      const links = [...nav.querySelectorAll('a')];
      let hover = null;
      const place = (a) => {
        links.forEach((l) => l.classList.toggle('hot', l === a));
        if (!a) { pill.style.opacity = '0'; return; }
        pill.style.width = a.offsetWidth + 'px';
        pill.style.transform = `translateX(${a.offsetLeft}px)`;
        pill.style.opacity = '1';
      };
      const active = () => links.find((l) => l.classList.contains('is-active')) || null;
      links.forEach((l) => {
        l.addEventListener('mouseenter', () => { hover = l; place(l); });
        l.addEventListener('focus', () => place(l));
      });
      nav.addEventListener('mouseleave', () => { hover = null; place(active()); });
      new MutationObserver(() => { if (!hover) place(active()); }).observe(nav, { subtree: true, attributes: true, attributeFilter: ['class'] });
      window.addEventListener('resize', () => place(hover || active()));
      document.fonts?.ready.then(() => place(hover || active()));
      place(active());
    });
  }
}

/* ------------------------------------------------------------------
 * Orari: logica (OpeningSchedule), tabella settimanale (HoursChart)
 * e badge di stato aggiornati ogni minuto (OpenStatus).
 * ------------------------------------------------------------------ */

const WEEKDAY_INDEX = Object.freeze({ Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 });
const MINUTES_PER_DAY = 1440;
const REFRESH_MS = 60_000;

const formatMinutes = (minutes) => `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;

class OpeningSchedule {
  /** @param {readonly {name:string, ranges:number[][]}[]} week */
  constructor(week, timeZone) {
    this.week = week;
    this.formatter = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    this.dateFormatter = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' });
    this.closures = (typeof CHIUSURE !== 'undefined' ? CHIUSURE : []).map((c) => typeof c === 'string' ? ({ from: c, to: c, reason: '' }) : ({ from: c.da || c.dal, to: c.a || c.al || c.da || c.dal, reason: c.motivo || '' })).filter((c) => c.from);
  }

  /** Giorno (0 = domenica), minuti e data (AAAA-MM-GG) correnti nel fuso del negozio. */
  now(date = new Date()) {
    const parts = Object.fromEntries(this.formatter.formatToParts(date).map((p) => [p.type, p.value]));
    return { day: WEEKDAY_INDEX[parts.weekday], minutes: Number(parts.hour) * 60 + Number(parts.minute), date: this.dateFormatter.format(date) };
  }

  /** Chiusura straordinaria (ferie, festivi) che copre la data indicata, se c'è. */
  closureOn(isoDate) {
    return this.closures.find((c) => isoDate >= c.from && isoDate <= c.to) || null;
  }

  /** @returns {{open:boolean, label:string, detail:string}} */
  status(date = new Date()) {
    const { day, minutes, date: iso } = this.now(date);
    const closure = this.closureOn(iso);
    if (!closure) {
      const current = this.week[day].ranges.find(([from, to]) => minutes >= from && minutes < to);
      if (current) return { open: true, label: 'Aperto ora', detail: `chiude alle ${formatMinutes(current[1])}` };
    }
    const why = closure && closure.reason ? `${closure.reason}, ` : '';
    return { open: false, label: 'Chiuso', detail: why + this.#nextOpening(day, minutes, iso) };
  }

  static #addDays(iso, n) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
  }

  #nextOpening(day, minutes, iso) {
    for (let offset = 0; offset < 400; offset += 1) {
      const index = (day + offset) % 7;
      const when = OpeningSchedule.#addDays(iso, offset);
      if (this.closureOn(when)) continue;
      const range = this.week[index].ranges.find(([from]) => offset > 0 || from > minutes);
      if (range) return `riapre ${this.#dayLabel(offset, index, when)} alle ${formatMinutes(range[0])}`;
    }
    return '';
  }

  #dayLabel(offset, index, when) {
    if (offset === 0) return 'oggi';
    if (offset === 1) return 'domani';
    if (offset > 6) {
      const [y, m, d] = when.split('-').map(Number);
      return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
    }
    return this.week[index].name.toLowerCase();
  }
}

class HoursChart {
  /** @param {HTMLTableSectionElement} body @param {OpeningSchedule} schedule */
  constructor(body, schedule) {
    this.body = body;
    this.schedule = schedule;
  }

  render() {
    const { day, minutes } = this.schedule.now();
    this.body.innerHTML = WEEK_ORDER.map((index) => this.#row(index, index === day, minutes)).join('');
  }

  #row(index, isToday, minutes) {
    const { name, short, ranges } = OPENING_HOURS[index];
    const bars = ranges.map(([from, to]) =>
      `<span class="bar" style="--from:${this.#pct(from)};--to:${this.#pct(to)}"></span>`).join('');
    const now = isToday ? `<span class="now" style="--at:${this.#pct(minutes)}" title="Adesso"></span>` : '';
    const text = ranges.length ? ranges.map(([f, t]) => `${formatMinutes(f)} - ${formatMinutes(t)}`).join('<br>') : 'Chiuso';
    return `
      <tr class="${isToday ? 'is-today' : ''}"${isToday ? ' aria-current="date"' : ''}>
        <th scope="row"><span class="day-long">${name}</span><span class="day-short" aria-hidden="true">${short}</span>${isToday ? '<span class="tag">oggi</span>' : ''}</th>
        <td class="hours__track" aria-hidden="true">${bars}${now}</td>
        <td class="hours__time">${text}</td>
      </tr>`;
  }

  #pct(minutes) {
    const { START_MIN, END_MIN } = HOURS_AXIS;
    const clamped = Math.min(Math.max(minutes, START_MIN), END_MIN);
    return (((clamped - START_MIN) / (END_MIN - START_MIN)) * 100).toFixed(2) + '%';
  }
}

class OpenStatus {
  /** @param {OpeningSchedule} schedule @param {HoursChart} chart */
  constructor(schedule, chart) {
    this.schedule = schedule;
    this.chart = chart;
    this.targets = [...document.querySelectorAll('[data-open-status]')];
  }

  start() {
    this.refresh();
    setInterval(() => this.refresh(), REFRESH_MS);
  }

  refresh() {
    const status = this.schedule.status();
    this.targets.forEach((target) => {
      target.classList.toggle('is-open', status.open);
      target.classList.toggle('is-closed', !status.open);
      const html = `<span class="status__dot" aria-hidden="true"></span><strong>${status.label}</strong><span class="status__detail"> · ${status.detail}</span>`;
      if (target.innerHTML !== html) target.innerHTML = html;
    });
    this.chart.render();
  }
}

/** Etichette dell'asse orario della tabella. */
const renderHoursAxis = (row) => {
  const { START_MIN, END_MIN, TICKS } = HOURS_AXIS;
  row.innerHTML = TICKS.map((tick) =>
    `<span style="--at:${(((tick - START_MIN) / (END_MIN - START_MIN)) * 100).toFixed(2)}%">${formatMinutes(tick)}</span>`).join('');
};

/* ------------------------------------------------------------------
 * EventDeck: le foto degli eventi come un mazzo di vassoi impilati.
 * Compone CardStack (le carte), AuraGlow (l'alone dietro), il contatore,
 * la didascalia e i segmenti d'avanzamento. Nessun avanzamento automatico.
 * ------------------------------------------------------------------ */

class EventDeck {
  static Selector = Object.freeze({
    STAGE: '[data-deck-stage]', AURA: '[data-deck-aura]', INDEX: '[data-deck-index]', TOTAL: '[data-deck-total]',
    CAPTION: '[data-deck-caption]', PROGRESS: '[data-deck-progress]', PREV: '[data-deck-prev]', NEXT: '[data-deck-next]',
  });

  /**
   * @param {HTMLElement} root
   * @param {readonly {src:string, alt:string, width:number, height:number}[]} slides
   */
  constructor(root, slides) {
    const S = EventDeck.Selector;
    this.root = root;
    this.slides = slides;
    this.indexLabel = root.querySelector(S.INDEX);
    this.totalLabel = root.querySelector(S.TOTAL);
    this.caption = root.querySelector(S.CAPTION);
    this.progress = new SegmentedProgress(root.querySelector(S.PROGRESS), slides.length);
    this.aura = new AuraGlow([...root.querySelectorAll(S.AURA)]);
    this.stack = new CardStack(root.querySelector(S.STAGE), {
      onChange: (index) => this.#describe(index),
      frameClass: `${SkeletonClass.FRAME} skeleton--dark`,
    });
  }

  start() {
    const S = EventDeck.Selector;
    this.root.querySelector(S.PREV).addEventListener('click', () => this.stack.step(-1));
    this.root.querySelector(S.NEXT).addEventListener('click', () => this.stack.step(1));
    this.totalLabel.textContent = formatOrdinal(this.slides.length);
    this.stack.start();
    this.stack.load(this.slides);
  }

  #describe(index) {
    const slide = this.slides[index];
    this.indexLabel.textContent = formatOrdinal(index + 1);
    this.caption.textContent = slide.caption ?? slide.alt;
    this.progress.show(index);
    this.aura.show(slide.src);
  }
}

/* ------------------------------------------------------------------
 * SharedElementTransition: sposta una foto da un punto all'altro della
 * pagina con la View Transitions API. Il nome di transizione va sulla
 * cornice (che ha angoli arrotondati e ritaglio), mai sull'immagine,
 * e il passaggio parte solo quando la foto d'arrivo è già decodificata
 * (e mostrata senza dissolvenza): così non ci sono salti né fotogrammi vuoti.
 * ------------------------------------------------------------------ */

const IMAGE_READY_TIMEOUT_MS = 400;

/** Attende la decodifica delle immagini di un elemento, al massimo IMAGE_READY_TIMEOUT_MS. */
const imagesReady = (element) => {
  if (!element) return Promise.resolve();
  const images = element.tagName === 'IMG' ? [element] : [...element.querySelectorAll('img')];
  const decoded = Promise.all(images.map((image) => image.decode().catch(() => undefined)));
  const timeout = new Promise((resolve) => setTimeout(resolve, IMAGE_READY_TIMEOUT_MS));
  return Promise.race([decoded, timeout]);
};

class SharedElementTransition {
  /** @param {string} name nome della transizione, abbinato alle regole ::view-transition-*(name) */
  constructor(name) {
    this.name = name;
  }

  /**
   * @param {object} step
   * @param {HTMLElement | null} step.from cornice di partenza, nello stato attuale
   * @param {() => void} step.update modifica della pagina
   * @param {() => HTMLElement | null} step.to cornice d'arrivo, letta dopo l'update
   * @returns {Promise<void>} risolta a transizione conclusa
   */
  run({ from, update, to }) {
    if (!document.startViewTransition || Motion.REDUCED) {
      update();
      return Promise.resolve();
    }
    let target = null;
    this.#mark(from, true);
    const transition = document.startViewTransition(async () => {
      this.#mark(from, false);
      update();
      target = to();
      this.#mark(target, true);
      await imagesReady(target);
      ImageReveal.showNow(target);
    });
    return transition.finished.catch(() => undefined).finally(() => this.#mark(target, false));
  }

  #mark(element, on) {
    if (element) element.style.viewTransitionName = on ? this.name : '';
  }
}

/* ------------------------------------------------------------------
 * Visore del dettaglio prodotto: mazzo di foto (CardStack) con alone,
 * frecce, contatore "02 / 05", didascalia e miniature per scegliere.
 * ------------------------------------------------------------------ */

const THUMB_ACTIVE_CLASS = 'is-active';
const VIEWER_SINGLE_CLASS = 'is-single';

class ThumbStrip {
  /**
   * @param {HTMLElement} container
   * @param {(index: number) => void} onSelect
   */
  constructor(container, onSelect) {
    this.container = container;
    this.thumbs = [];
    container.addEventListener('click', (event) => {
      const thumb = event.target.closest('[data-thumb]');
      if (thumb) onSelect(Number(thumb.dataset.thumb));
    });
  }

  render(photos) {
    const total = photos.length;
    this.container.innerHTML = photos.map((photo, i) => `
      <button class="viewer__thumb ${SkeletonClass.FRAME}" type="button" data-thumb="${i}" aria-label="${i + 1} di ${total}: ${photo.alt}">
        <img src="${photo.thumb}" data-full="${photo.src}" alt="" width="${photo.width}" height="${photo.height}" loading="lazy" decoding="async">
      </button>`).join('');
    this.thumbs = [...this.container.children];
  }

  show(index) {
    this.thumbs.forEach((thumb, i) => {
      const active = i === index;
      thumb.classList.toggle(THUMB_ACTIVE_CLASS, active);
      if (active) thumb.setAttribute('aria-current', 'true');
      else thumb.removeAttribute('aria-current');
    });
    this.#reveal(this.thumbs[index]);
  }

  /** Porta in vista la miniatura attiva quando la fila scorre (telefono). */
  #reveal(thumb) {
    if (!thumb || this.container.scrollWidth <= this.container.clientWidth) return;
    const left = thumb.offsetLeft - (this.container.clientWidth - thumb.offsetWidth) / 2;
    this.container.scrollTo({ left, behavior: Motion.REDUCED ? 'auto' : 'smooth' });
  }
}

class PhotoViewer {
  static Selector = Object.freeze({
    STAGE: '[data-viewer-stage]', AURA: '[data-viewer-aura]', INDEX: '[data-viewer-index]', TOTAL: '[data-viewer-total]',
    CAPTION: '[data-viewer-caption]', THUMBS: '[data-viewer-thumbs]', PREV: '[data-viewer-prev]', NEXT: '[data-viewer-next]',
  });

  /**
   * @param {HTMLElement} root contenitore del visore
   * @param {HTMLElement} scope zona che contiene anche contatore, didascalia e alone
   */
  constructor(root, scope) {
    const S = PhotoViewer.Selector;
    this.root = root;
    this.photos = [];
    this.indexLabel = scope.querySelector(S.INDEX);
    this.totalLabel = scope.querySelector(S.TOTAL);
    this.caption = scope.querySelector(S.CAPTION);
    this.aura = new AuraGlow([...scope.querySelectorAll(S.AURA)]);
    this.thumbs = new ThumbStrip(root.querySelector(S.THUMBS), (index) => this.stack.go(index));
    this.stack = new CardStack(root.querySelector(S.STAGE), {
      onChange: (index) => this.#describe(index),
      frameClass: SkeletonClass.FRAME,
    });
  }

  /** Cornice della foto mostrata: punto d'arrivo e di partenza delle transizioni. */
  get frame() { return this.stack.top; }

  start() {
    const S = PhotoViewer.Selector;
    this.root.querySelector(S.PREV).addEventListener('click', () => this.stack.step(-1));
    this.root.querySelector(S.NEXT).addEventListener('click', () => this.stack.step(1));
    this.stack.start();
  }

  /** @param {readonly {src:string, alt:string, width:number, height:number}[]} photos */
  load(photos) {
    this.photos = photos;
    this.totalLabel.textContent = formatOrdinal(photos.length);
    this.root.classList.toggle(VIEWER_SINGLE_CLASS, photos.length < 2);
    this.thumbs.render(photos);
    this.stack.load(photos);
  }

  #describe(index) {
    const photo = this.photos[index];
    this.indexLabel.textContent = formatOrdinal(index + 1);
    this.caption.textContent = photo.caption ?? photo.alt;
    this.thumbs.show(index);
    this.aura.show(photo.src);
  }
}

/* ------------------------------------------------------------------
 * CategoryPicker: selettore a tendina delle categorie. Il pulsante mostra
 * la categoria aperta; la quantità ("1 di 9") è solo per le tecnologie
 * assistive. Toccandolo si apre l'elenco
 * completo, sempre tutto visibile. Tastiera: ↓/↑, Home/Fine, Esc.
 * ------------------------------------------------------------------ */

const PICK_CHECK_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

class CategoryPicker {
  static Selector = Object.freeze({
    TOGGLE: '[data-picker-toggle]', LABEL: '[data-picker-label]', LIST: '[data-picker-list]', ITEM: '[data-pick]',
  });

  static KEY_STEPS = Object.freeze({ ArrowDown: 1, ArrowUp: -1 });

  /**
   * @param {HTMLElement} root
   * @param {readonly {slug:string, name:string}[]} categories
   * @param {(slug: string) => void} onSelect
   */
  constructor(root, categories, onSelect) {
    const S = CategoryPicker.Selector;
    this.root = root;
    this.categories = categories;
    this.onSelect = onSelect;
    this.toggle = root.querySelector(S.TOGGLE);
    this.label = root.querySelector(S.LABEL);
    this.list = root.querySelector(S.LIST);
    this.list.innerHTML = categories.map((category) => `
      <li><a class="picker__item" href="#${ROUTE_PREFIX}${category.slug}" data-pick="${category.slug}">${PICK_CHECK_ICON}<span>${category.name}</span></a></li>`).join('');
    this.items = [...this.list.querySelectorAll(S.ITEM)];
  }

  get isOpen() { return !this.list.hidden; }

  start() {
    this.toggle.addEventListener('click', () => (this.isOpen ? this.close(true) : this.open()));
    this.list.addEventListener('click', (event) => this.#onPick(event));
    this.root.addEventListener('keydown', (event) => this.#onKey(event));
    this.root.addEventListener('focusout', (event) => {
      if (!this.root.contains(event.relatedTarget)) this.close(false);
    });
    document.addEventListener('pointerdown', (event) => {
      if (this.isOpen && !this.root.contains(event.target)) this.close(false);
    });
  }

  show(slug) {
    const index = this.categories.findIndex((category) => category.slug === slug);
    const { name } = this.categories[index];
    this.label.textContent = name;
    /* Il nome accessibile inizia con il testo visibile (WCAG 2.5.3) e aggiunge la posizione. */
    this.toggle.setAttribute('aria-label', `${name}, ${index + 1} di ${this.categories.length}`);
    this.items.forEach((item, i) => {
      if (i === index) item.setAttribute('aria-current', 'page');
      else item.removeAttribute('aria-current');
    });
  }

  open() {
    this.list.hidden = false;
    this.toggle.setAttribute('aria-expanded', 'true');
    (this.items.find((item) => item.hasAttribute('aria-current')) ?? this.items[0]).focus();
  }

  /** @param {boolean} returnFocus riporta il focus sul pulsante */
  close(returnFocus) {
    if (!this.isOpen) return;
    this.list.hidden = true;
    this.toggle.setAttribute('aria-expanded', 'false');
    if (returnFocus) this.toggle.focus();
  }

  #onPick(event) {
    const item = event.target.closest(CategoryPicker.Selector.ITEM);
    if (!item) return;
    event.preventDefault();
    this.close(true);
    this.onSelect(item.dataset.pick);
  }

  #onKey(event) {
    if (event.key === 'Escape' && this.isOpen) {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
      return;
    }
    if (!this.isOpen) {
      if (event.key === 'ArrowDown' && event.target === this.toggle) {
        event.preventDefault();
        this.open();
      }
      return;
    }
    const target = this.#targetFor(event.key);
    if (!target) return;
    event.preventDefault();
    target.focus();
  }

  #targetFor(key) {
    if (key === 'Home') return this.items[0];
    if (key === 'End') return this.items[this.items.length - 1];
    const step = CategoryPicker.KEY_STEPS[key];
    if (!step) return null;
    const index = this.items.indexOf(document.activeElement);
    return this.items[Math.min(Math.max(index + step, 0), this.items.length - 1)];
  }
}

/* ------------------------------------------------------------------
 * CategoryView: dettaglio di una categoria, aperto sopra la Home con
 * #c-<slug>. Compone il selettore delle categorie (CategoryPicker) e il visore (PhotoViewer);
 * la foto della scheda vola nel visore (View Transitions API).
 * "Contattaci" chiude il dettaglio e porta alla sezione Contatti.
 * ------------------------------------------------------------------ */

const CATEGORY_PHOTO_TRANSITION = 'cat-photo';
const CATVIEW_SWITCH_CLASS = 'is-switching';

class CategoryView {
  static Selector = Object.freeze({
    CLOSE: '[data-close]', TITLE: '[data-catview-title]', PICKER: '[data-category-picker]', VIEWER: '[data-viewer]',
    CONTACT: '[data-contact]', CARD_LINK: '[data-slug]', CARD_FRAME: '.dish__media',
  });

  /**
   * @param {HTMLElement} root contenitore del dettaglio
   * @param {readonly object[]} categories
   */
  constructor(root, categories) {
    const S = CategoryView.Selector;
    this.root = root;
    this.categories = categories;
    this.title = root.querySelector(S.TITLE);
    this.about = root.querySelector('[data-catview-about]');
    this.contact = root.querySelector(S.CONTACT);
    this.viewer = new PhotoViewer(root.querySelector(S.VIEWER), root);
    this.picker = new CategoryPicker(root.querySelector(S.PICKER), categories, (slug) => this.#switchTo(slug));
    this.current = null;
    this.sourceFrame = null;
    this.openedFromPage = false;
    this.afterCloseTarget = null;
    this.photoTransition = new SharedElementTransition(CATEGORY_PHOTO_TRANSITION);
  }

  start() {
    this.viewer.start();
    this.picker.start();
    document.addEventListener('click', (event) => this.#onDocumentClick(event));
    this.root.querySelector(CategoryView.Selector.CLOSE).addEventListener('click', () => this.requestClose());
    this.contact.addEventListener('click', (event) => this.#onContact(event));
    window.addEventListener('popstate', () => this.#syncWithRoute());
    window.addEventListener('hashchange', () => { if (location.hash.startsWith('#' + ROUTE_PREFIX)) this.#syncWithRoute(); });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && this.current) this.requestClose();
    });
    this.#syncWithRoute();
  }

  static #useHashRouting() {
    return location.protocol === 'file:' || location.hostname.endsWith('github.io') || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  }

  /* Indirizzi puliti su dominio con .htaccess, oppure #c-slug su file://, localhost e GitHub Pages */
  static routeSlug() {
    if (location.hash.startsWith('#' + ROUTE_PREFIX)) return location.hash.slice(ROUTE_PREFIX.length + 1);
    if (CategoryView.#useHashRouting()) return '';
    return decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, ''));
  }

  /** Cambia l'indirizzo senza ricaricare; usa #c-slug su host statici senza rewrite. */
  static setRoute(slug, replace = false) {
    const hashOnly = CategoryView.#useHashRouting();
    const url = hashOnly ? (slug ? '#' + ROUTE_PREFIX + slug : location.pathname + location.search) : '/' + slug + (slug ? '' : location.search);
    try { history[replace ? 'replaceState' : 'pushState']({ cat: slug }, '', url); } catch { location.hash = slug ? ROUTE_PREFIX + slug : ''; }
  }

  static #canonical(path) {
    const link = document.querySelector('link[rel="canonical"]');
    if (!link || !location.protocol.startsWith('http')) return;
    /* Cartella del sito: regge anche in sottocartella (GitHub Pages) e se il repo viene rinominato. */
    link.href = new URL('.', location.href).href + path;
  }

  requestClose() {
    if (this.openedFromPage) {
      history.back();
      return;
    }
    CategoryView.setRoute('', true);
    this.#close();
  }

  #onDocumentClick(event) {
    const link = event.target.closest(CategoryView.Selector.CARD_LINK);
    if (!link || this.root.contains(link)) return;
    event.preventDefault();
    this.sourceFrame = link.querySelector(CategoryView.Selector.CARD_FRAME);
    this.openedFromPage = true;
    CategoryView.setRoute(link.dataset.slug);
    this.#syncWithRoute();
  }

  #onContact(event) {
    event.preventDefault();
    this.afterCloseTarget = this.contact.hash.slice(1);
    this.requestClose();
  }

  #syncWithRoute() {
    const slug = CategoryView.routeSlug();
    const category = this.#find(slug);
    if (category && location.hash.startsWith('#' + ROUTE_PREFIX) && !CategoryView.#useHashRouting()) CategoryView.setRoute(slug, true);
    if (category) this.#open(category);
    else if (this.current) this.#close();
  }

  #open(category) {
    if (this.current) {
      this.#render(category);
      return;
    }
    this.photoTransition.run({
      from: this.sourceFrame,
      update: () => {
        this.#render(category);
        this.#show();
        this.title.focus({ preventScroll: true });
      },
      to: () => this.viewer.frame,
    });
  }

  /** Cambio categoria dal selettore: il dettaglio resta aperto, il contenuto rientra. */
  #switchTo(slug) {
    const category = this.#find(slug);
    if (!category || category === this.current) return;
    CategoryView.setRoute(slug, true);
    this.root.classList.remove(CATVIEW_SWITCH_CLASS);
    this.root.getBoundingClientRect();
    this.root.classList.add(CATVIEW_SWITCH_CLASS);
    this.#render(category);
  }

  #close() {
    const slug = this.current?.slug;
    const target = this.afterCloseTarget ? document.getElementById(this.afterCloseTarget) : null;
    this.photoTransition.run({
      from: target ? null : this.viewer.frame,
      update: () => {
        this.#hide();
        if (target) this.#goTo(target);
        else this.#focusCard(slug);
      },
      to: () => (target ? null : this.#cardFrame(slug)),
    });
    this.current = null;
    this.openedFromPage = false;
    this.sourceFrame = null;
    this.afterCloseTarget = null;
  }

  #render(category) {
    this.current = category;
    this.title.textContent = category.name;
    if (this.about) this.about.textContent = category.about;
    this.picker.show(category.slug);
    this.viewer.load(CategoryView.#orderedPhotos(category));
    this.root.scrollTop = 0;
    document.title = `${category.name} | ${PAGE_TITLE}`;
    CategoryView.#canonical(category.slug);
  }

  #show() {
    this.root.hidden = false;
    BackgroundInert.push([this.root]);
    document.documentElement.classList.add('is-locked');
  }

  #hide() {
    this.picker.close(false);
    this.root.hidden = true;
    this.root.classList.remove(CATVIEW_SWITCH_CLASS);
    BackgroundInert.pop();
    document.documentElement.classList.remove('is-locked');
    document.title = PAGE_TITLE;
    CategoryView.#canonical('');
  }

  /** Porta la pagina a una sezione (Contatti) e vi sposta il focus. */
  #goTo(section) {
    section.scrollIntoView({ block: 'start', behavior: 'instant' });
    const heading = section.querySelector('h2') ?? section;
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  #find(slug) { return this.categories.find((c) => c.slug === slug) ?? null; }

  #cardFrame(slug) { return slug ? document.querySelector(`#schede [data-slug="${slug}"] ${CategoryView.Selector.CARD_FRAME}`) : null; }

  #focusCard(slug) {
    const link = slug ? document.querySelector(`#schede [data-slug="${slug}"]`) : null;
    link?.focus({ preventScroll: true });
  }

  /** La copertina per prima, poi le altre foto. */
  static #orderedPhotos({ cover, photos }) {
    return [cover, ...photos.filter((p) => p.src !== cover.src)];
  }
}

/* ------------------------------------------------------------------
 * SiteHeader: gestisce il menu a tutto schermo su mobile.
 * ------------------------------------------------------------------ */

class SiteHeader {
  /** @param {HTMLElement} header */
  constructor(header) {
    this.header = header;
    this.toggle = header.querySelector('[data-menu-toggle]');
    this.menu = document.getElementById(this.toggle.getAttribute('aria-controls'));
  }

  start() {
    this.toggle.addEventListener('click', () => this.#setMenu(this.toggle.getAttribute('aria-expanded') !== 'true'));
    this.menu.addEventListener('click', (event) => { if (event.target.closest('a')) this.#setMenu(false); });
    window.matchMedia('(min-width: 900px)').addEventListener('change', (e) => { if (e.matches && !this.menu.hidden) this.#setMenu(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && !this.menu.hidden) { this.#setMenu(false); this.toggle.focus(); } });
  }

  #setMenu(open) {
    const isOpen = this.toggle.getAttribute('aria-expanded') === 'true';
    if (open === isOpen) return;
    this.toggle.setAttribute('aria-expanded', String(open));
    this.toggle.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    this.menu.hidden = !open;
    document.documentElement.classList.toggle('is-menu-open', open);
    if (open) BackgroundInert.push([this.header, this.menu]);
    else BackgroundInert.pop();
  }
}

/* ------------------------------------------------------------------
 * SectionNav: segna come attiva la voce di menu della sezione in vista
 * (Prodotti, Orari, Contatti), sia nell'header sia nel menu mobile.
 * Le sezioni senza voce di menu (Per i vostri eventi) non attivano nulla.
 * ------------------------------------------------------------------ */

class SectionNav {
  static Selector = Object.freeze({ CONTAINER: '[data-section-nav]', LINK: 'a[href^="#"]' });
  static ActiveClass = 'is-active';
  /** Linea di riferimento: la sezione che la attraversa è quella corrente. */
  static LINE_RATIO = 0.35;
  static CLICK_LOCK_MS = 1000;

  /** @param {HTMLElement} header usato per calcolare l'altezza da escludere */
  constructor(header) {
    this.header = header;
    this.links = [...document.querySelectorAll(`${SectionNav.Selector.CONTAINER} ${SectionNav.Selector.LINK}`)];
    this.sections = [...new Set(this.links.map((link) => link.hash))]
      .map((hash) => document.querySelector(hash))
      .filter(Boolean);
    this.current = null;
    this.lockedUntil = 0;
    this.ticking = false;
  }

  start() {
    const schedule = () => {
      if (this.ticking) return;
      this.ticking = true;
      requestAnimationFrame(() => { this.ticking = false; this.#update(); });
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    window.addEventListener('scrollend', () => { this.lockedUntil = 0; this.#update(); });
    this.links.forEach((link) => link.addEventListener('click', () => this.#onClick(link.hash)));
    this.#update();
  }

  #onClick(hash) {
    this.lockedUntil = performance.now() + SectionNav.CLICK_LOCK_MS;
    this.#setActive(hash.slice(1));
  }

  #update() {
    if (performance.now() < this.lockedUntil) return;
    this.#setActive(this.#sectionInView()?.id ?? null);
  }

  #sectionInView() {
    const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) return this.sections[this.sections.length - 1];
    const line = this.header.offsetHeight + window.innerHeight * SectionNav.LINE_RATIO;
    const current = this.sections.find((section) => {
      const rect = section.getBoundingClientRect();
      return rect.top <= line && rect.bottom > line;
    });
    return current ?? null;
  }

  #setActive(id) {
    if (id === this.current) return;
    this.current = id;
    this.links.forEach((link) => {
      const active = link.hash === `#${id}`;
      link.classList.toggle(SectionNav.ActiveClass, active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
}

/* ------------------------------------------------------------------
 * Avvio: compone i moduli della pagina.
 * ------------------------------------------------------------------ */

(function boot() {
  document.documentElement.lang = 'it';
  ImageReveal.start();
  const header = document.querySelector('[data-header]');
  new SiteHeader(header).start();
  new SectionNav(header).start();
  NavPill.start();
  new Showcase(document.querySelector('[data-showcase]'), CATEGORIES).start();
  new EventDeck(document.querySelector('[data-event-deck]'), EVENT_SLIDES).start();

  const schedule = new OpeningSchedule(OPENING_HOURS, TIME_ZONE);
  renderHoursAxis(document.querySelector('[data-hours-axis]'));
  new OpenStatus(schedule, new HoursChart(document.querySelector('[data-hours-body]'), schedule)).start();

  new CategoryView(document.querySelector('[data-catview]'), CATEGORIES).start();
})();

