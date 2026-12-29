// Aggiorna docs/sw.js prima di pubblicare: elenco dei file da tenere sul telefono
// e nome della copia, che cambia a ogni modifica così il telefono scarica la versione nuova.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const docs = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs');
const files = readdirSync(docs).filter(f => !f.startsWith('.') && f !== 'sw.js' && f !== 'index.html').sort();

const hash = createHash('sha256');
for (const f of ['index.html', ...files]) hash.update(f).update(readFileSync(join(docs, f)));
const version = 'scheda-' + hash.digest('hex').slice(0, 10);

const swPath = join(docs, 'sw.js');
const sw = readFileSync(swPath, 'utf8');
const line = /const V='[^']*',F=\[[^\]]*\];/;
if (!line.test(sw)) throw new Error('sw.js: riga con versione ed elenco dei file non trovata');
writeFileSync(swPath, sw.replace(line, `const V='${version}',F=${JSON.stringify(['./', ...files])};`));
console.log(version, '-', files.length + 1, 'file in copia');
