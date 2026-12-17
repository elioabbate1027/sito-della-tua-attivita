/* ==========================================================================
   DATI DI dati.js RIPETUTI NELL'HTML

   Nome, indirizzo, telefono, email e link social sono scritti anche nelle
   pagine HTML, cosi' restano visibili a chi non usa JavaScript e ai motori di
   ricerca. Questo file li riallinea da solo ai valori di dati.js: cambi
   dati.js e la pagina cambia, senza toccare l'HTML.

   Va caricato per ultimo, dopo dati.js e app.js.

   In piu' fa funzionare il pulsante "Condividi" e quello di WhatsApp.
   shortcut: qui sotto sono elencati i testi del demo. Se modifichi quei testi
   nell'HTML, la voce corrispondente non trova piu' nulla e la pagina resta
   com'e': in quel caso aggiorna anche l'HTML a mano. Da rivedere se un giorno
   i testi verranno generati da uno script di build.
   ========================================================================== */
(function () {
  if (typeof ATTIVITA === "undefined") return;

  /* Dal testo piu' lungo al piu' corto: altrimenti le sostituzioni si accavallano. */
  const COPPIE = [
    ["Bottega Artigiana", ATTIVITA.nome],
    ["Laboratorio & Negozio", ATTIVITA.sottotitolo],
    ["Via Roma 10, 00100 Città (PR)", ATTIVITA.indirizzo],
    ["+39 000 000 0000", ATTIVITA.telefonoDisplay],
    ["tel:+390000000000", ATTIVITA.telefonoHref],
    ["info@esempio-attivita.it", ATTIVITA.email],
    ["https://wa.me/390000000000", ATTIVITA.whatsappHref],
    ["https://www.google.com/maps/search/?api=1&query=Via+Roma+10+Roma", ATTIVITA.mapsHref],
    ["https://www.instagram.com/", ATTIVITA.instagramHref],
    ["https://www.facebook.com/", ATTIVITA.facebookHref],
  ].filter(function (coppia) { return coppia[0] && coppia[1] && coppia[0] !== coppia[1]; });

  const ATTRIBUTI = ["href", "alt", "aria-label", "title", "content", "placeholder"];

  function cambia(testo) {
    for (let i = 0; i < COPPIE.length; i++) testo = testo.split(COPPIE[i][0]).join(COPPIE[i][1]);
    return testo;
  }

  function nuovoValore(testo) {
    const nuovo = cambia(testo);
    return nuovo === testo ? null : nuovo;
  }

  function fuoriDaScript(nodo) {
    const padre = nodo.parentNode && nodo.parentNode.nodeName;
    return padre !== "SCRIPT" && padre !== "STYLE";
  }

  function avvia() {
    const titolo = nuovoValore(document.title);
    if (titolo !== null) document.title = titolo;

    if (document.body) {
      const cammino = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let nodo = cammino.nextNode(); nodo; nodo = cammino.nextNode()) {
        if (!fuoriDaScript(nodo)) continue;
        const nuovo = nuovoValore(nodo.nodeValue);
        if (nuovo !== null) nodo.nodeValue = nuovo;
      }
    }

    document.querySelectorAll("[href],[alt],[aria-label],[title],[content],[placeholder]").forEach(function (el) {
      ATTRIBUTI.forEach(function (nome) {
        const valore = el.getAttribute(nome);
        if (!valore) return;
        const nuovo = nuovoValore(valore);
        if (nuovo !== null) el.setAttribute(nome, nuovo);
      });
    });

    /* Dati strutturati per Google: li aggiorno solo se restano JSON validi */
    document.querySelectorAll('script[type="application/ld+json"]').forEach(function (blocco) {
      const nuovo = nuovoValore(blocco.textContent);
      if (nuovo === null) return;
      try {
        JSON.parse(nuovo);
        blocco.textContent = nuovo;
      } catch (_) {}
    });
  }

  /* ---- Condividi la pagina: condivisione nativa dove c'è, altrimenti copia il link ---- */
  function avviaCondividi() {
    const bottone = document.querySelector("[data-condividi]");
    if (!bottone) return;
    const etichetta = bottone.textContent.trim();
    bottone.addEventListener("click", () => {
      const esito = (ok) => {
        if (ok === null) return;
        bottone.textContent = ok ? "Link copiato" : "Copia non riuscita: copia l'indirizzo dalla barra";
        setTimeout(() => { bottone.textContent = etichetta; }, ok ? 2200 : 4500);
      };
      if (navigator.share) {
        navigator.share({ title: document.title, url: location.href }).then(() => esito(null), () => esito(null));
        return;
      }
      try { navigator.clipboard.writeText(location.href).then(() => esito(true), () => esito(false)); } catch (_) { esito(false); }
    });
  }

  /* ---- WhatsApp: il pulsante compare solo se in dati.js c'è un indirizzo wa.me ---- */
  function avviaWhatsapp() {
    document.querySelectorAll("[data-whatsapp]").forEach(function (link) {
      if (ATTIVITA.whatsappHref) {
        link.href = ATTIVITA.whatsappHref;
        link.hidden = false;
      } else {
        link.remove();
      }
    });
  }

  /* ---- Recensione: il link usa ATTIVITA.reviewHref; se è vuoto, il pulsante sparisce ---- */
  function avviaRecensione() {
    document.querySelectorAll("[data-recensione]").forEach(function (link) {
      if (ATTIVITA.reviewHref) link.href = ATTIVITA.reviewHref;
      else link.remove();
    });
  }

  function avviaExtra() {
    avviaCondividi();
    avviaWhatsapp();
    avviaRecensione();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { avvia(); avviaExtra(); });
  else { avvia(); avviaExtra(); }
})();
