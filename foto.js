/* ============================================================
   ELENCO FOTO DEL SITO
   Per aggiornare in automatico questo file dalle tue immagini,
   puoi usare lo script: python3 scripts/ottimizza_foto.py
   ============================================================ */

const FOTO = {
  classici: [
    "01-prodotto-classico.svg",
    "02-lavorazione-artigianale.svg",
    "03-selezione-del-giorno.svg",
  ],
  specialita: [
    "01-specialita-della-casa.svg",
    "02-ricetta-tradizionale.svg",
    "03-edizione-limitata.svg",
  ],
  stagionali: [
    "01-prodotto-stagionale.svg",
    "02-proposta-del-mese.svg",
  ],
  "su-ordinazione": [
    "01-creazione-su-misura.svg",
    "02-confezione-regalo.svg",
  ],
};

/* Facoltativo: copertine personalizzate per ciascuna categoria */
const COPERTINE = {
  classici: ["01-prodotto-classico.svg"],
  specialita: ["01-specialita-della-casa.svg"],
};

/* Facoltativo: descrizioni personalizzate (testo alternativo per accessibilità) */
const DESCRIZIONI = {
  "classici/01-prodotto-classico.svg": "Prodotto classico di esempio realizzato in laboratorio",
};

/* Facoltativo: giorni di chiusura straordinaria (formato YYYY-MM-DD) */
const CHIUSURE = [
  // "2026-08-15",
  // { dal: "2026-08-10", al: "2026-08-20" },
];
