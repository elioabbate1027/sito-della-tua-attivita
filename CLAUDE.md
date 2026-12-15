# Istruzioni per l'agente (Claude / Antigravity / Cursor / Codex)

Questo repository è un template statico (HTML, CSS, JavaScript vanilla) pensato per creare siti vetrina per attività locali e artigianali.

## Quando l'utente chiede di creare o personalizzare il sito
Leggi e segui passo passo [PROMPT.md](PROMPT.md): fai prima le domande dell'intervista rapida, poi aggiorna in modo coerente `dati.js`, `foto.js`, `app.js`, `stile.css`, `index.html`, `privacy.html` e `404.html`.

## Architettura essenziale
- `dati.js`: dati dell'attività (`ATTIVITA`), flag `demoTema` e `accessibilitaWidget`, elenco categorie (`CATEGORIE`, `DESCR_CATEGORIE`), gestione click su telefono/mappe.
- `tema-demo.js`: selettore live di palette e font per la demo (attivo solo se `ATTIVITA.demoTema === true`).
- `accessibilita.js`: pannello locale di accessibilità (dimensione testo, alto contrasto, riduci animazioni, evidenzia link; zero tracker).
- `foto.js`: mappa `FOTO` (categorie → file immagini), `COPERTINE`, `DESCRIZIONI`, `CHIUSURE`.
- `app.js`: logica UI (carosello categorie, modale galleria `CategoryView`, timeline orari `OPENING_HOURS`, carosello eventi `EVENT_SLIDES`, accessibilità `BackgroundInert`).
- `stile.css`: design system basato su variabili CSS in `:root` e font locali in `font/`.
- `scripts/ottimizza_foto.py`: ridimensiona le foto caricate in `foto/<categoria>/`, genera `mini/` e aggiorna `FOTO` in `foto.js`.

## Regole di compatibilità
- Non introdurre framework, bundler o dipendenze esterne.
- Usa percorsi relativi (`img/...`, `index.html`, `privacy.html`) per mantenere compatibilità con GitHub Pages e sottocartelle.
- Rispetta i requisiti di accessibilità (WCAG 2.1 AA: contrasti, `aria-*`, supporto tastiera e `prefers-reduced-motion`).
