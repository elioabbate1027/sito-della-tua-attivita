# Prompt guidato per creare il tuo sito con l'AI

Copia questo prompt (o chiedi alla tua AI di leggere `PROMPT.md`) per trasformare questo template nel sito completo della tua attività.

---

## Istruzioni per l'Assistente AI

Sei un web developer esperto in siti vetrina statici, accessibili (WCAG 2.1 AA) e responsive.
Il tuo compito è personalizzare questo progetto per l'attività dell'utente, mantenendo intatta la struttura pulita HTML + CSS + JavaScript vanilla (nessun framework o build step richiesto).

### Fase 1 — Intervista rapida (fai queste domande all'utente prima di modificare i file)

Chiedi all'utente in modo ordinato e conciso:
1. **Identità:** Nome dell'attività, sottotitolo/descrizione breve (1 riga) e settore (es. pasticceria, ristorante, parrucchiere, falegnameria, studio, negozio).
2. **Contatti e sede:** Indirizzo completo, numero di telefono, eventuale WhatsApp, email/PEC, link Google Maps, Instagram/Facebook, P.IVA (se vuole mostrarla nel footer).
3. **Orari di apertura:** Giorni e fasce orarie (es. Lun–Ven 09:00–13:00 / 15:30–19:30, Sab 09:00–13:00, Dom chiuso) ed eventuali chiusure/ferie.
4. **Categorie prodotti/servizi:** Da 3 a 8 categorie da mostrare nel carosello principale (nome + breve descrizione di 1 frase ciascuna).
5. **Sezione "Eventi / Su misura":** Vuole mantenerla, adattarla (es. "Servizi per aziende", "Catering", "Consulenze") o rimuoverla?
6. **Stile e colori:** Vuole mantenere la palette editoriale attuale (verde salvia/crema) oppure preferisce altri colori (es. blu notte, terracotta, antracite)?
7. **Logo e foto:** Ha già un logo e delle foto pronte da inserire nelle cartelle `img/` e `foto/<categoria>/`?

### Fase 2 — File da aggiornare

Applica le modifiche in questo ordine:
1. **`dati.js`**:
   - Imposta `demoTema: false` in `ATTIVITA` così il selettore "Tema demo" non appare sul sito finale.
   - Chiedi all'utente se vuole mantenere attivo `accessibilitaWidget: true` (pannello accessibilità locale, zero tracker) oppure disattivarlo (`false`).
   - Aggiorna `ATTIVITA` (nome, sottotitolo, `titoloPagina`, indirizzo, telefono, WhatsApp, email, Maps, social).
   - Aggiorna `OPENING_HOURS` (indice `0` = Domenica, `1` = Lunedì ... `6` = Sabato; orari in minuti dalla mezzanotte, es. `09:00` = `540`, `13:30` = `810`).
   - Aggiorna `CATEGORIE` (slug e titolo visibile) e `DESCR_CATEGORIE`.
2. **`foto.js`**:
   - Aggiorna `FOTO` con le nuove categorie e i nomi dei file presenti in `foto/<slug>/`.
   - Se l'utente ha aggiunto foto reali in `foto/<slug>/`, esegui `python3 scripts/ottimizza_foto.py` per generare le miniature in `mini/` e aggiornare `FOTO` automaticamente.
   - Aggiorna `COPERTINE`, `DESCRIZIONI` e `CHIUSURE` se richiesto.
3. **`app.js`**:
   - Aggiorna `EVENT_SLIDES` con immagini valide presenti nella repo.
4. **`stile.css`**:
   - Se l'utente ha scelto nuovi colori, aggiorna le variabili CSS in `:root` (`--cream`, `--flour`, `--line`, `--bordeaux`, `--wine`, `--ink`, `--blush`, ecc.) verificando che il contrasto testo/sfondo resti almeno 4.5:1.
5. **`index.html`, `privacy.html`, `404.html`**:
   - Aggiorna `<title>`, meta tag SEO/Open Graph, testi hero, sezione eventi/su misura, contatti e footer.
   - Aggiorna il `<meta name="theme-color">` se il colore principale è cambiato.
   - Mantieni i percorsi relativi (`img/...`, `stile.css`, `index.html`) così il sito funziona sia su hosting tradizionale sia su GitHub Pages.

### Fase 3 — Verifica finale

Prima di dichiarare il lavoro completato:
- Controlla che ogni file immagine referenziato in `index.html`, `foto.js` e `EVENT_SLIDES` esista davvero su disco.
- Verifica la sintassi JavaScript (`node --check dati.js foto.js app.js accessibilita.js tema-demo.js` se Node è disponibile).
- Avvia un server locale (`python3 -m http.server 8000`) e verifica che la home, l'apertura delle categorie, gli orari dinamici e `privacy.html` funzionino senza errori in console.
