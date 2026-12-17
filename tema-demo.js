/* ==========================================================================
   SELETTORE TEMA DEMO (attivo solo quando ATTIVITA.demoTema === true)
   Permette di provare dal vivo palette colori e stili tipografici.
   ========================================================================== */
(function () {
  if (typeof ATTIVITA === "undefined" || !ATTIVITA.demoTema) return;

  const PALETTES = [
    {
      id: "salvia",
      nome: "Verde Salvia",
      vars: {
        "--cream": "#f5f7f4",
        "--flour": "#e6ece4",
        "--line": "#cfdbcc",
        "--bordeaux": "#1f4d3a",
        "--wine": "#356e56",
        "--mauve": "#5c7a6c",
        "--text-2": "#355c4a",
        "--ink": "#10241b",
        "--ink-soft": "#173628",
        "--blush": "#c8dfd3",
        "--blush-2": "#dcebe3",
        "--cream-light": "#fafcfa",
        "--cream-deep": "#ebf1ea",
      },
    },
    {
      id: "blu-notte",
      nome: "Blu Notte",
      vars: {
        "--cream": "#f4f6fa",
        "--flour": "#e4e9f2",
        "--line": "#cbd5e6",
        "--bordeaux": "#183059",
        "--wine": "#2e5288",
        "--mauve": "#5b6f8f",
        "--text-2": "#354c73",
        "--ink": "#0c182d",
        "--ink-soft": "#122342",
        "--blush": "#c7d6ed",
        "--blush-2": "#dbe5f5",
        "--cream-light": "#fafbfe",
        "--cream-deep": "#eaeff7",
      },
    },
    {
      id: "terracotta",
      nome: "Terracotta",
      vars: {
        "--cream": "#fbf5f2",
        "--flour": "#f2e4dc",
        "--line": "#e5ccc0",
        "--bordeaux": "#7a2e1d",
        "--wine": "#ad4b34",
        "--mauve": "#8f6258",
        "--text-2": "#6e392c",
        "--ink": "#2e110a",
        "--ink-soft": "#45190f",
        "--blush": "#efc9be",
        "--blush-2": "#f5dcd4",
        "--cream-light": "#fffaf7",
        "--cream-deep": "#f6ebe5",
      },
    },
    {
      id: "antracite",
      nome: "Antracite Minimal",
      vars: {
        "--cream": "#f6f7f8",
        "--flour": "#eaedf0",
        "--line": "#d3d8de",
        "--bordeaux": "#1f2328",
        "--wine": "#4b5563",
        "--mauve": "#6b7280",
        "--text-2": "#424a54",
        "--ink": "#111315",
        "--ink-soft": "#1b1f24",
        "--blush": "#d5dce4",
        "--blush-2": "#e5eaf0",
        "--cream-light": "#ffffff",
        "--cream-deep": "#eef1f4",
      },
    },
    {
      id: "notte-salvia",
      nome: "Notte Salvia",
      scheme: "dark",
      vars: {
        "--cream": "#0f1613",
        "--flour": "#17201c",
        "--line": "#29372f",
        "--bordeaux": "#1a2a24",
        "--wine": "#8fc7a6",
        "--mauve": "#90a99b",
        "--text-2": "#c2d2c8",
        "--ink": "#e9f1ec",
        "--ink-soft": "#d4e2d9",
        "--blush": "#cfe3d7",
        "--blush-2": "#21312a",
        "--cream-light": "#16211c",
        "--cream-deep": "#0a0f0c",
        /* nel tema scuro i pannelli sono scuri: il testo sopra non può essere --cream */
        "--on-dark": "#eef5f0",
        "--surface-strong": "#070b09",
        "--chip-bg": "#cfe3d7",
        /* il vetro smerigliato e il verde "aperto ora" devono seguire il fondo scuro */
        "--glass": "rgba(15, 22, 19, .65)",
        "--open": "#8fe0ae",
        "--open-light": "#a8e8c0",
      },
    },
  ];

  const FONTS = [
    {
      id: "editoriale",
      nome: "Editoriale (Serif + Sans)",
      display: '"Cormorant Garamond", Georgia, serif',
      body: '"Jost", "Avenir Next", "Helvetica Neue", Arial, sans-serif',
    },
    {
      id: "moderno",
      nome: "Moderno (Geometrico)",
      display: '"Jost", "Avenir Next", "Helvetica Neue", Arial, sans-serif',
      body: '"Jost", "Avenir Next", "Helvetica Neue", Arial, sans-serif',
    },
    {
      id: "classico",
      nome: "Classico (Sistema)",
      display: 'Georgia, "Times New Roman", serif',
      body: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    },
  ];

  /* Forma degli angoli: come le palette, ma per i raggi. */
  const FORME = [
    { id: "morbida", nome: "Morbida", vars: { "--shape-k": "1", "--shape-pill": "999px" } },
    { id: "netta", nome: "Netta", vars: { "--shape-k": "0.32", "--shape-pill": "10px" } },
    { id: "squadrata", nome: "Squadrata", vars: { "--shape-k": "0", "--shape-pill": "3px" } },
  ];

  const STORAGE_KEY = "sito-demo-tema";
  let state = { palette: "salvia", font: "editoriale", forma: "morbida" };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && PALETTES.some((p) => p.id === saved.palette)) state.palette = saved.palette;
    if (saved && FONTS.some((f) => f.id === saved.font)) state.font = saved.font;
    if (saved && FORME.some((f) => f.id === saved.forma)) state.forma = saved.forma;
  } catch (_) {}

  const svgCache = new Map();
  let currentPalette = PALETTES[0];

  function recolorSvgText(svgText, pal) {
    const map = {
      "#1f4d3a": pal.vars["--bordeaux"],
      "#2a634b": pal.vars["--wine"],
      "#f5f7f4": pal.vars["--cream"],
      "#c8dfd3": pal.vars["--blush"],
      "#e6ece4": pal.vars["--flour"],
      "#cfdbcc": pal.vars["--line"],
      "#ebf1ea": pal.vars["--cream-deep"],
      "#dce6da": pal.vars["--blush-2"],
      "#e2ebe0": pal.vars["--flour"],
      "#c8d6c5": pal.vars["--line"],
      "#173628": pal.vars["--ink-soft"],
    };
    let out = svgText;
    Object.entries(map).forEach(([srcHex, dstHex]) => {
      out = out.split(srcHex).join(dstHex);
    });
    return out;
  }

  function syncSvgImages() {
    if (location.protocol === "file:") return;
    document.querySelectorAll("img").forEach((img) => {
      const raw = img.getAttribute("src") || "";
      const orig = img.dataset.origSvg || (raw.endsWith(".svg") && !raw.includes("/social/") ? raw : "");
      if (!orig) return;
      img.dataset.origSvg = orig;
      if (currentPalette.id === "salvia") {
        if (img.getAttribute("src") !== orig) img.setAttribute("src", orig);
        return;
      }
      const apply = (txt) => {
        const uri = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(recolorSvgText(txt, currentPalette));
        if (img.getAttribute("src") !== uri) img.setAttribute("src", uri);
      };
      if (svgCache.has(orig)) {
        apply(svgCache.get(orig));
      } else {
        fetch(orig)
          .then((r) => (r.ok ? r.text() : ""))
          .then((txt) => {
            if (!txt) return;
            svgCache.set(orig, txt);
            apply(txt);
          })
          .catch(() => {});
      }
    });
  }

  function applyTheme() {
    const pal = PALETTES.find((p) => p.id === state.palette) || PALETTES[0];
    const fnt = FONTS.find((f) => f.id === state.font) || FONTS[0];
    currentPalette = pal;
    const root = document.documentElement;
    Object.entries(pal.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    const fr = FORME.find((f) => f.id === state.forma) || FORME[0];
    Object.entries(fr.vars).forEach(([k, v]) => root.style.setProperty(k, v));
    /* fa combaciare scrollbar, campi e menu di sistema con la palette scelta */
    root.style.colorScheme = pal.scheme === "dark" ? "dark" : "light";
    root.style.setProperty("--f-display", fnt.display);
    root.style.setProperty("--f-body", fnt.body);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", pal.vars["--bordeaux"]);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
    syncSvgImages();
    requestAnimationFrame(() => window.dispatchEvent(new Event("resize")));
  }

  function buildCssSnippet() {
    const pal = PALETTES.find((p) => p.id === state.palette) || PALETTES[0];
    const fnt = FONTS.find((f) => f.id === state.font) || FONTS[0];
    const lines = Object.entries(pal.vars).map(([k, v]) => `  ${k}: ${v};`);
    lines.push(`  color-scheme: ${pal.scheme === "dark" ? "dark" : "light"};`);
    lines.push(`  --f-display: ${fnt.display};`);
    lines.push(`  --f-body: ${fnt.body};`);
    const fr = FORME.find((f) => f.id === state.forma) || FORME[0];
    Object.entries(fr.vars).forEach(([k, v]) => lines.push(`  ${k}: ${v};`));
    return `:root {\n${lines.join("\n")}\n}`;
  }

  applyTheme();

  function mountUI() {
    const wrap = document.createElement("div");
    wrap.className = "demo-tema";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "demo-tema__toggle";
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "demo-tema-panel");
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.6-.7 1.6-1.6 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.9.7-1.6 1.6-1.6H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.6-10-8.6z"/></svg>' +
      "<span>Tema demo</span>";

    const panel = document.createElement("div");
    panel.id = "demo-tema-panel";
    panel.className = "demo-tema__panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-label", "Personalizza tema demo");

    const palButtons = PALETTES.map(
      (p) =>
        `<button type="button" class="demo-tema__swatch" data-pal="${p.id}" aria-pressed="${state.palette === p.id}" title="${p.nome}">` +
        `<span class="demo-tema__dot" style="background:${p.vars["--bordeaux"]};box-shadow:inset 0 0 0 3px ${p.vars["--cream"]}"></span>` +
        `<span>${p.nome}</span></button>`
    ).join("");

    const fontButtons = FONTS.map(
      (f) =>
        `<button type="button" class="demo-tema__font" data-font="${f.id}" aria-pressed="${state.font === f.id}">${f.nome}</button>`
    ).join("");

    const formaButtons = FORME.map(
      (f) => `<button type="button" class="demo-tema__font" data-forma="${f.id}" aria-pressed="${state.forma === f.id}">${f.nome}</button>`
    ).join("");

    panel.innerHTML =
      `<div class="demo-tema__head"><strong>Personalizza demo</strong><button type="button" class="demo-tema__close" aria-label="Chiudi pannello tema">&times;</button></div>` +
      `<p class="demo-tema__label">Palette colori (WCAG AA)</p><div class="demo-tema__grid">${palButtons}</div>` +
      `<p class="demo-tema__label">Stile tipografico</p><div class="demo-tema__fonts">${fontButtons}</div>` +
      `<p class="demo-tema__label">Forma</p><div class="demo-tema__fonts">${formaButtons}</div>` +
      `<div class="demo-tema__foot"><button type="button" class="demo-tema__copy">Copia CSS :root</button><button type="button" class="demo-tema__reset">Ripristina</button></div>`;

    wrap.appendChild(panel);
    wrap.appendChild(btn);
    document.body.appendChild(wrap);
    syncSvgImages();

    const observer = new MutationObserver(() => syncSvgImages());
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });

    function syncPressed() {
      panel.querySelectorAll("[data-pal]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.pal === state.palette)));
      panel.querySelectorAll("[data-font]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.font === state.font)));
      panel.querySelectorAll("[data-forma]").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.forma === state.forma)));
    }

    function setOpen(open) {
      panel.hidden = !open;
      btn.setAttribute("aria-expanded", String(open));
      if (open) panel.querySelector(".demo-tema__close").focus();
    }

    btn.addEventListener("click", () => setOpen(panel.hidden));
    panel.querySelector(".demo-tema__close").addEventListener("click", () => { setOpen(false); btn.focus(); });

    panel.addEventListener("click", (e) => {
      const pBtn = e.target.closest("[data-pal]");
      if (pBtn) { state.palette = pBtn.dataset.pal; applyTheme(); syncPressed(); return; }
      const fBtn = e.target.closest("[data-font]");
      const sBtn = e.target.closest("[data-forma]");
      if (fBtn) { state.font = fBtn.dataset.font; applyTheme(); syncPressed(); }
      if (sBtn) { state.forma = sBtn.dataset.forma; applyTheme(); syncPressed(); }
    });

    panel.querySelector(".demo-tema__reset").addEventListener("click", () => {
      state = { palette: "salvia", font: "editoriale", forma: "morbida" };
      applyTheme();
      syncPressed();
    });

    const copyBtn = panel.querySelector(".demo-tema__copy");
    copyBtn.addEventListener("click", () => {
      const esito = (ok) => {
        copyBtn.textContent = ok ? "CSS copiato!" : "Copia non riuscita: seleziona il CSS a mano";
        setTimeout(() => { copyBtn.textContent = "Copia CSS :root"; }, ok ? 2200 : 4500);
      };
      try { navigator.clipboard.writeText(buildCssSnippet()).then(() => esito(true), () => esito(false)); } catch (_) { esito(false); }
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
