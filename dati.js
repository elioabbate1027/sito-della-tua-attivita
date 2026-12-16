/* ==========================================================================
   DATI E CONFIGURAZIONE DELLA TUA ATTIVITA'
   Modifica questo file (insieme a foto.js) o chiedi all'AI seguendo PROMPT.md
   di aggiornarlo automaticamente per te.
   Nome, indirizzo, telefono ed email qui sotto vengono riportati in tutte le
   pagine da compila.js: i testi lunghi e i meta restano in index.html.
   ========================================================================== */

const ATTIVITA = Object.freeze({
  demoTema: true, // Imposta false sul sito reale per nascondere il selettore "Tema demo"
  accessibilitaWidget: true, // Imposta false per nascondere il pannello Accessibilità locale
  nome: "Bottega Artigiana",
  sottotitolo: "Laboratorio & Negozio",
  titoloPagina: "Bottega Artigiana | Sito Demo per Attività",
  indirizzo: "Via Roma 10, 00100 Città (PR)",
  telefonoDisplay: "+39 000 000 0000",
  telefonoHref: "tel:+390000000000",
  whatsappHref: "https://wa.me/390000000000",
  email: "info@esempio-attivita.it",
  mapsHref: "https://www.google.com/maps/search/?api=1&query=Via+Roma+10+Roma",
  wazeQuery: "Bottega Artigiana, Via Roma 10, Roma",
  instagramHref: "https://www.instagram.com/",
  facebookHref: "https://www.facebook.com/",
  reviewHref: "https://www.google.com/maps",
});

/** Fasce orarie in minuti dalla mezzanotte; indice 0 = domenica (come Date#getDay). */
const OPENING_HOURS = Object.freeze([
  { name: "Domenica", short: "Dom", ranges: [[420, 780]] },
  { name: "Lunedì", short: "Lun", ranges: [] },
  { name: "Martedì", short: "Mar", ranges: [[420, 810]] },
  { name: "Mercoledì", short: "Mer", ranges: [[420, 810]] },
  { name: "Giovedì", short: "Gio", ranges: [[420, 810]] },
  { name: "Venerdì", short: "Ven", ranges: [[420, 810]] },
  { name: "Sabato", short: "Sab", ranges: [[420, 810], [1020, 1140]] },
]);

const CATEGORIE = [
  ["classici", "I nostri classici"],
  ["specialita", "Specialità della casa"],
  ["stagionali", "Proposte stagionali"],
  ["su-ordinazione", "Creazioni su misura"],
];

const DESCR_CATEGORIE = {
  "classici": "I prodotti di tutti i giorni, realizzati con materie prime selezionate.",
  "specialita": "Le ricette e le lavorazioni che ci distinguono da sempre.",
  "stagionali": "Edizioni limitate che cambiano durante l'anno in base alla stagione.",
  "su-ordinazione": "Soluzioni personalizzate per eventi, regali e ricorrenze speciali.",
};

function elencoFoto(id) {
  return (typeof FOTO !== "undefined" && FOTO[id]) || [];
}

function descrizione(f, titolo) {
  const a = f.replace(/\.[^.]+$/, "").replace(/^\d+[-_ ]*/, "").replace(/[-_]/g, " ").trim();
  return a ? a.charAt(0).toUpperCase() + a.slice(1) : titolo;
}

/* ---- Telefono: da computer non apre l'app, mostra e copia il numero ---- */
(function () {
  if (window.matchMedia("(pointer:coarse)").matches) return;
  let t;
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href^="tel:"]');
    if (!a) return;
    e.preventDefault();
    const num = ATTIVITA.telefonoDisplay;
    let b = document.getElementById("avviso");
    if (!b) {
      b = document.createElement("div");
      b.id = "avviso";
      b.setAttribute("role", "status");
      document.body.appendChild(b);
    }
    const mostra = (ok) => {
      b.textContent = "Il nostro numero: " + num + (ok ? " (copiato)" : " (copia automatica non riuscita: selezionalo a mano)");
      b.classList.add("on");
      clearTimeout(t);
      t = setTimeout(() => b.classList.remove("on"), ok ? 3500 : 5000);
    };
    try { navigator.clipboard.writeText(num).then(() => mostra(true), () => mostra(false)); } catch (_) { mostra(false); }
  });
})();

/* ---- Indicazioni: da smartphone si sceglie tra Google Maps e Waze ---- */
(function () {
  if (!window.matchMedia("(pointer:coarse)").matches) return;
  const MAPS = ATTIVITA.mapsHref;
  const WAZE = "https://waze.com/ul?q=" + encodeURIComponent(ATTIVITA.wazeQuery) + "&navigate=yes";
  let foglio = null;
  let ritorno = null;

  function chiudi() {
    if (foglio) {
      foglio.classList.remove("on");
      setTimeout(() => { foglio && foglio.remove(); foglio = null; }, 250);
      if (ritorno && ritorno.focus) ritorno.focus();
    }
  }

  function apri() {
    if (foglio) return;
    foglio = document.createElement("div");
    foglio.className = "scelta-mappa";
    foglio.setAttribute("role", "dialog");
    foglio.setAttribute("aria-modal", "true");
    foglio.setAttribute("aria-label", "Scegli l'app per le indicazioni");
    foglio.innerHTML =
      '<div class="scelta-sfondo"></div><div class="scelta-box"><h3>Come vuoi arrivare?</h3>' +
      '<a class="scelta-btn" href="' + MAPS + '" target="_blank" rel="noopener">Apri con Google Maps</a>' +
      '<a class="scelta-btn" href="' + WAZE + '" target="_blank" rel="noopener">Apri con Waze</a>' +
      '<button type="button" class="scelta-annulla">Annulla</button></div>';
    document.body.appendChild(foglio);
    requestAnimationFrame(() => foglio.classList.add("on"));
    ritorno = document.activeElement;
    setTimeout(() => { const b = foglio && foglio.querySelector(".scelta-btn"); b && b.focus(); }, 50);
    foglio.querySelector(".scelta-sfondo").addEventListener("click", chiudi);
    foglio.querySelector(".scelta-annulla").addEventListener("click", chiudi);
    foglio.querySelectorAll(".scelta-btn").forEach((a) => a.addEventListener("click", () => setTimeout(chiudi, 300)));
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest('a[href*="google.com/maps"]');
    if (!a || a.closest(".scelta-mappa")) return;
    e.preventDefault();
    apri();
  });

  document.addEventListener("keydown", (e) => {
    if (!foglio) return;
    if (e.key === "Escape") chiudi();
    if (e.key === "Tab") {
      const f = [...foglio.querySelectorAll("a,button")];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
})();
