# Scheda allenamento

App da telefono per seguire la scheda di allenamento, il piano pasti, il peso e le misure.
Si installa dalla pagina web (in Safari: Condividi, poi "Aggiungi alla schermata Home") e funziona anche senza connessione.

I dati inseriti restano sul telefono: qui ci sono solo il codice, la scheda e il piano pasti.
Dalla pagina Storico si salva e si ripristina un file di backup.

## Salvataggio automatico

Dalla pagina Storico si può collegare un archivio **privato** su GitHub: ogni modifica viene copiata lì da sola
e un telefono nuovo ritrova tutto appena viene collegato. Serve una chiave di accesso (fine-grained personal access token)
valida solo per quell'archivio, con il permesso "Contents: Read and write". La chiave resta sul dispositivo.

Nell'archivio ogni documento è un file `dati/<raccolta>/<id>.json`. Tra due versioni vince la più recente (campo `u`);
un documento eliminato lascia il segno `{"x":1,"u":momento}`. L'app rifiuta di inviare dati a un archivio pubblico.
Il codice è in `docs/sync.js`.

## Cartelle

- `docs/` è l'app così come viene pubblicata.
- `tools/build.mjs` aggiorna la copia offline (`docs/sw.js`). Va lanciato dopo ogni modifica ai file in `docs/`, prima di pubblicare:

```bash
node tools/build.mjs
```

I file `backup*.json` non vanno mai aggiunti al repository: contengono lo storico personale.
