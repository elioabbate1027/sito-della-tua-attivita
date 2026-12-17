# Istruzioni per l'agente (Claude / Antigravity / Cursor / Codex)

Questo repository è un template statico (HTML, CSS, JavaScript vanilla) pensato per creare siti vetrina per attività locali e artigianali.

## Quando l'utente chiede di creare o personalizzare il sito
Leggi e segui passo passo [PROMPT.md](PROMPT.md): fai prima l'intervista (identità, contatti, orari, categorie, dominio, immagini), poi aggiorna in modo coerente `dati.js`, `foto.js`, `app.js`, `stile.css`, gli HTML e — se cambiano nome o colori — `og.png`, le icone e `site.webmanifest`.

## Da dove arrivano i testi
- `dati.js` è la fonte di nome, indirizzo, telefono, WhatsApp, email e orari (`OPENING_HOURS`).
- `compila.js` (ultimo script caricato) riporta quei valori nell'HTML a ogni caricamento, sostituendo i testi del demo elencati in `COPPIE`. Basta aggiornare `dati.js`; aggiornare anche l'HTML serve per chi non ha JavaScript e per i motori di ricerca, e rende inattiva (innocua) la voce corrispondente in `COPPIE`.
- I testi lunghi (hero, sezioni, footer) vivono negli HTML e si modificano a mano.

## Architettura essenziale
- `dati.js`: `ATTIVITA` (con `whatsappHref`), `OPENING_HOURS`, `CATEGORIE`, `DESCR_CATEGORIE`, flag `demoTema` e `accessibilitaWidget`; gestione click su telefono (desktop) e scelta Google Maps/Waze (mobile).
- `foto.js`: `FOTO` (categorie → file immagini), `COPERTINE`, `DESCRIZIONI`, `CHIUSURE`.
- `app.js`: logica UI (carosello categorie, galleria `CategoryView`, orari con `OpeningSchedule`/`HoursChart`/`OpenStatus`, carosello eventi `EVENT_SLIDES`, `BackgroundInert`), menu mobile.
- `compila.js`: riallinea nome e contatti su tutte le pagine, aggiorna i dati strutturati se restano JSON validi, fa funzionare il pulsante *Condividi*.
- `tema-demo.js`: 4 palette + la scura *Notte Salvia*, 3 stili font e 3 forme degli angoli (attivo solo con `ATTIVITA.demoTema === true`).
- `accessibilita.js`: pannello locale accessibilità (testo, contrasto, riduci animazioni, evidenzia link; zero tracker).
- `stile.css`: design system a variabili in `:root`, font locali in `font/`, foglio di stampa `@media print` in fondo.
- Forma degli angoli: `--shape-k` moltiplica i raggi (1 = com'è ora), `--shape-pill` vale per i pulsanti; il pannello *Tema demo* ha la voce *Forma*.
- `site.webmanifest` + `img/icon-*.png` + `og.png`: icona su telefono e anteprima nelle condivisioni.
- `strumenti/anteprima.html`: pagina di servizio, non fa parte del sito. Genera `og.png` e le icone dal nome e dai colori reali, con pulsanti di scaricamento. Per le immagini rimanda sempre l'utente qui: non chiedergli comandi, programmi o immagini già pronte.
- `scripts/ottimizza_foto.py`: ridimensiona le foto in `foto/<categoria>/`, genera `mini/` e aggiorna `FOTO` in `foto.js` (sovrascrive: fare una copia prima).

## Regole di compatibilità
- Non introdurre framework, bundler o dipendenze esterne; nessun build step.
- Ordine degli script: `foto.js`, `dati.js`, `tema-demo.js`, `accessibilita.js`, `app.js`, `compila.js` — `compila.js` per ultimo.
- `accessibilita.js` è identico nei 4 template della suite: non riscriverlo.
- Usa percorsi relativi (`img/...`, `foto/...`, `index.html`, `privacy.html`) per compatibilità con GitHub Pages e sottocartelle.
- Rispetta i requisiti di accessibilità (WCAG 2.1 AA: contrasti testo 4.5:1 e outline 3:1, `aria-*`, tastiera, `prefers-reduced-motion`).
- Non usare `.sr-only` su `<caption>`: i browser non lo nascondono, usa `aria-label` sulla tabella.
- Il blocco JSON-LD deve restare JSON valido.
