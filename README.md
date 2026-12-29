# Scheda allenamento

App da telefono per seguire la scheda di allenamento, il piano pasti, il peso e le misure.
Si installa dalla pagina web (in Safari: Condividi, poi "Aggiungi alla schermata Home") e funziona anche senza connessione.

I dati inseriti restano sul telefono: qui ci sono solo il codice, la scheda e il piano pasti.
Dalla pagina Storico si salva e si ripristina un file di backup.

## Cartelle

- `docs/` è l'app così come viene pubblicata.
- `tools/build.mjs` aggiorna la copia offline (`docs/sw.js`). Va lanciato dopo ogni modifica ai file in `docs/`, prima di pubblicare:

```bash
node tools/build.mjs
```

I file `backup*.json` non vanno mai aggiunti al repository: contengono lo storico personale.
