/* ==========================================================================
   PANNELLO ACCESSIBILITA' LOCALE (attivo se ATTIVITA.accessibilitaWidget === true)
   Zero servizi esterni, zero cookie/tracker: salva le preferenze in localStorage.
   ========================================================================== */
(function () {
  if (typeof ATTIVITA === "undefined" || !ATTIVITA.accessibilitaWidget) return;

  const STORAGE_KEY = "sito-a11y-prefs";
  const DEFAULTS = { font: "normal", contrast: false, noMotion: false, links: false };
  let prefs = { ...DEFAULTS };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved) {
      if (["normal", "lg", "xl"].includes(saved.font)) prefs.font = saved.font;
      prefs.contrast = Boolean(saved.contrast);
      prefs.noMotion = Boolean(saved.noMotion);
      prefs.links = Boolean(saved.links);
    }
  } catch (_) {}

  function applyPrefs() {
    const root = document.documentElement;
    root.classList.toggle("a11y-font-lg", prefs.font === "lg");
    root.classList.toggle("a11y-font-xl", prefs.font === "xl");
    root.classList.toggle("a11y-contrast", prefs.contrast);
    root.classList.toggle("a11y-no-motion", prefs.noMotion);
    root.classList.toggle("a11y-links", prefs.links);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs)); } catch (_) {}
  }

  applyPrefs();

  function mountUI() {
    const wrap = document.createElement("div");
    wrap.className = "a11y-widget";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "a11y-widget__toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "a11y-panel");
    btn.setAttribute("aria-label", "Opzioni di accessibilità");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="5" r="2"/><path d="M5 9h14M12 9v6m-3 6 3-6 3 6"/></svg>' +
      "<span>Accessibilità</span>";

    const panel = document.createElement("div");
    panel.id = "a11y-panel";
    panel.className = "a11y-widget__panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Strumenti di accessibilità");

    panel.innerHTML =
      `<div class="a11y-widget__head"><strong>Accessibilità</strong><button type="button" class="a11y-widget__close" aria-label="Chiudi pannello accessibilità">&times;</button></div>` +
      `<p class="a11y-widget__label">Dimensione testo</p>` +
      `<div class="a11y-widget__sizes">` +
      `<button type="button" class="a11y-widget__opt" data-a11y-font="normal" aria-pressed="${prefs.font === "normal"}">Normale</button>` +
      `<button type="button" class="a11y-widget__opt" data-a11y-font="lg" aria-pressed="${prefs.font === "lg"}">Grande</button>` +
      `<button type="button" class="a11y-widget__opt" data-a11y-font="xl" aria-pressed="${prefs.font === "xl"}">Molto grande</button>` +
      `</div>` +
      `<p class="a11y-widget__label">Lettura e movimento</p>` +
      `<div class="a11y-widget__toggles">` +
      `<button type="button" class="a11y-widget__opt" data-a11y-toggle="contrast" aria-pressed="${prefs.contrast}">Alto contrasto</button>` +
      `<button type="button" class="a11y-widget__opt" data-a11y-toggle="noMotion" aria-pressed="${prefs.noMotion}">Riduci animazioni</button>` +
      `<button type="button" class="a11y-widget__opt" data-a11y-toggle="links" aria-pressed="${prefs.links}">Evidenzia link</button>` +
      `</div>` +
      `<div class="a11y-widget__foot"><button type="button" class="a11y-widget__reset">Ripristina impostazioni</button></div>`;

    wrap.appendChild(panel);
    wrap.appendChild(btn);
    document.body.appendChild(wrap);

    function syncPressed() {
      panel.querySelectorAll("[data-a11y-font]").forEach((el) => {
        el.setAttribute("aria-pressed", String(el.dataset.a11yFont === prefs.font));
      });
      panel.querySelectorAll("[data-a11y-toggle]").forEach((el) => {
        el.setAttribute("aria-pressed", String(Boolean(prefs[el.dataset.a11yToggle])));
      });
    }

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (open) panel.querySelector(".a11y-widget__close").focus();
    }

    btn.addEventListener("click", () => setOpen(panel.hidden));
    panel.querySelector(".a11y-widget__close").addEventListener("click", () => { setOpen(false); btn.focus(); });

    panel.addEventListener("click", (e) => {
      const fBtn = e.target.closest("[data-a11y-font]");
      if (fBtn) {
        prefs.font = fBtn.dataset.a11yFont;
        applyPrefs();
        syncPressed();
        return;
      }
      const tBtn = e.target.closest("[data-a11y-toggle]");
      if (tBtn) {
        const key = tBtn.dataset.a11yToggle;
        prefs[key] = !prefs[key];
        applyPrefs();
        syncPressed();
      }
    });

    panel.querySelector(".a11y-widget__reset").addEventListener("click", () => {
      prefs = { ...DEFAULTS };
      applyPrefs();
      syncPressed();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mountUI);
  } else {
    mountUI();
  }
})();
