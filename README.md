# Sito della tua attività (AI-Ready Starter)

Template statico open source (HTML, CSS, JavaScript vanilla) pensato per **attività locali, negozi, ristoranti, pasticcerie e laboratori artigianali** — pronto per essere personalizzato a mano oppure **direttamente da un'AI** (Claude, ChatGPT, Antigravity, Cursor).

> **Ambito d'uso:** questo layout è ottimizzato per attività B2C/locali (catalogo fotografico, orari con stato *"Aperto ora"*, WhatsApp e Google Maps). Per aziende industriali B2B o studi professionali è preferibile usare un layout dedicato.

- **Demo live (GitHub Pages):** https://elioabbate1027.github.io/sito-della-tua-attivita/

## Caratteristiche principali
- **Zero dipendenze / zero build:** solo file statici caricabili su qualsiasi hosting (GitHub Pages, Netlify, Cloudflare Pages, OVH, IONOS, Aruba).
- **Separazione contenuti / codice:** nome attività, contatti, orari e categorie in [`dati.js`](dati.js), elenco foto e chiusure straordinarie in [`foto.js`](foto.js).
- **Accessibile e responsive:** progettato secondo le linee guida WCAG 2.1 AA (navigazione da tastiera, gestione focus nei modali, contrasti verificati, supporto `prefers-reduced-motion`), più un pannello opzionale locale in [`accessibilita.js`](accessibilita.js) (dimensione testo, alto contrasto, riduci animazioni, evidenzia link).
- **Selettore Tema demo:** nella demo è incluso [`tema-demo.js`](tema-demo.js) per provare dal vivo 4 palette WCAG AA, 3 stili tipografici e 3 forme degli angoli e copiare subito le variabili `:root` in [`stile.css`](stile.css) (disattivabile con `demoTema: false` in `dati.js`).
- **Orari dinamici:** badge in tempo reale *"Aperto ora / Chiuso"* basato su giorno, fascia oraria e chiusure straordinarie.
- **Privacy-first:** font locali in [`font/`](font/), nessun cookie di profilazione o tracker esterni.
- **Pronto per l'AI:** include [`PROMPT.md`](PROMPT.md), [`CLAUDE.md`](CLAUDE.md) e [`AGENTS.md`](AGENTS.md): l'assistente fa le domande (dati, orari, WhatsApp, dominio di pubblicazione, immagini) e personalizza il sito per intero.

## Come usarlo con la tua AI preferita
1. Clona o scarica questo repository:
   ```bash
   git clone https://github.com/elioabbate1027/sito-della-tua-attivita.git
   cd sito-della-tua-attivita
   ```
2. Apri la cartella con Claude Code, Antigravity, Cursor (oppure carica `PROMPT.md` su Claude / ChatGPT) e scrivi:
   > *"Leggi `PROMPT.md` e crea il sito per la mia attività."*
3. Rispondi alle domande dell'AI (nome, contatti, orari, categorie, colori) e metti le tue immagini nelle cartelle dentro `foto/`.
4. Se aggiungi foto reali, genera le miniature e aggiorna `foto.js` automaticamente:
   ```bash
   python3 scripts/ottimizza_foto.py
   ```

## Personalizzazione manuale rapida
- **Dati, orari e categorie:** modifica [`dati.js`](dati.js)
- **Nome e contatti (`compila.js`):** i valori in [`dati.js`](dati.js) — nome, indirizzo, telefono, email — vengono riportati in tutte le pagine da [`compila.js`](compila.js): non serve ricopiarli nell'HTML
- **Palette scura, stampa e condivisione:** nel pannello *Tema demo* c'è anche una palette notte con contrasti verificati; `@media print` fa uscire la pagina in bianco e nero senza menu e pannelli; il pulsante *Condividi* usa la condivisione nativa del telefono.
- **Intervista AI aggiornata:** [`PROMPT.md`](PROMPT.md), [`CLAUDE.md`](CLAUDE.md) e [`AGENTS.md`](AGENTS.md) guidano l'assistente sulle domande da fare (dati, orari, WhatsApp, dominio di pubblicazione, immagini) e su cosa aggiornare, dati strutturati e anteprima delle condivisioni compresi. Per le immagini ti indirizza alla pagina `strumenti/anteprima.html`, che le crea con un pulsante.
- **Foto e chiusure:** modifica [`foto.js`](foto.js) (o usa `scripts/ottimizza_foto.py`)
- **Colori, font e forma:** scegli dal pannello *Tema demo*, clicca *"Copia CSS :root"*, incolla in [`stile.css`](stile.css) e imposta `demoTema: false` in [`dati.js`](dati.js)
- **Testi principali e SEO:** modifica [`index.html`](index.html) e [`privacy.html`](privacy.html)

## Anteprima locale
```bash
python3 -m http.server 8000
```
Poi apri `http://localhost:8000` nel browser.

## Cosa sostituire prima di pubblicare
- [ ] **`dati.js`**: nome, sottotitolo, indirizzo, telefono, email, WhatsApp (`whatsappHref`), Maps (`mapsHref`, `wazeQuery`), link social (`instagramHref`, `facebookHref`) e recensione (`reviewHref`). Compaiono in tutte le pagine da soli, grazie a [`compila.js`](compila.js).
- [ ] **`foto/<categoria>/`**: sostituisci i segnaposto con le tue foto (max ~1600 px), aggiungi il nome del file in [`foto.js`](foto.js) e lancia `python3 scripts/ottimizza_foto.py`, che rigenera anche le miniature.
- [ ] **Anteprima e icone:** apri [`strumenti/anteprima.html`](strumenti/anteprima.html) nel browser (doppio clic sul file), premi *Scarica* e metti i file che ottieni al posto di `og.png` e di `img/icon-*.png`: la pagina spiega ogni passaggio. Prima di pubblicare puoi anche cancellare la cartella `strumenti/`.
- [ ] **P.IVA e orari**: la P.IVA sta nel footer di `index.html`, `privacy.html` e `404.html`; gli orari in `OPENING_HOURS` di `dati.js`.
- [ ] **`<title>`, meta description, canonical e `og:url`**: in `index.html` e `privacy.html`, cerca `esempio` e `elioabbate1027.github.io`.
- [ ] **`privacy.html`**: titolare del trattamento e riferimenti reali.
- [ ] **Pannelli demo**: metti `demoTema: false` e `accessibilitaWidget: false` in `dati.js` se non li vuoi sul sito pubblicato.
- [ ] **File non necessari**: puoi cancellare `PROMPT.md`, `CLAUDE.md` e `AGENTS.md`.
- [ ] **GitHub Pages**: repo → *Settings* → *Pages* → *Deploy from a branch* → `main` e cartella `/ (root)`.

## Licenza
Distribuito con licenza [MIT](LICENSE) per il codice.
I font in [`font/`](font/) sono di terze parti e usano la SIL Open Font License 1.1:
vedi [`font/LICENZE-FONT.txt`](font/LICENZE-FONT.txt).

---

## Tutti i template della suite
| Caso d'uso | Repository | Demo live |
|---|---|---|
| **Attività locali, negozi, ristoranti e laboratori** *(questo repo)* | [sito-della-tua-attivita](https://github.com/elioabbate1027/sito-della-tua-attivita) | [Demo](https://elioabbate1027.github.io/sito-della-tua-attivita/) |
| **Aziende & Industrie B2B** | [sito-azienda-b2b](https://github.com/elioabbate1027/sito-azienda-b2b) | [Demo](https://elioabbate1027.github.io/sito-azienda-b2b/) |
| **Studi Professionali & Casi Studio** | [sito-studio-professionale](https://github.com/elioabbate1027/sito-studio-professionale) | [Demo](https://elioabbate1027.github.io/sito-studio-professionale/) |
| **Portfolio Personale** | [sito-portfolio-personale](https://github.com/elioabbate1027/sito-portfolio-personale) | [Demo](https://elioabbate1027.github.io/sito-portfolio-personale/) |
