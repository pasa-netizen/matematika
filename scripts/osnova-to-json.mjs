// Převede tabulky z docs/osnova.md na src/data/temata.json.
// Spouští se příkazem: npm run osnova
// Osnova v docs/osnova.md je jediný zdroj pravdy o tématech, ročnících a vazbách na RVP.

import { readFileSync, writeFileSync } from 'node:fs';

const md = readFileSync(new URL('../docs/osnova.md', import.meta.url), 'utf8');
const radky = md.split('\n');

const OKRUHY = {
  'Číslo a početní operace': 'cislo',
  'Měření a výpočty': 'mereni',
  'Geometrie v rovině a v prostoru': 'geometrie',
  'Statistika a pravděpodobnost': 'statistika',
  Algebra: 'algebra',
};

/** ZV9-005 → MAT-MAT-002-ZV9-005 (číslo okruhu podle rozsahu OVU v RVP) */
function plnyKod(kratky) {
  const n = Number(kratky.slice(4));
  const okruhCislo = n <= 3 ? 1 : n <= 6 ? 2 : n <= 10 ? 3 : n <= 14 ? 4 : 5;
  return `MAT-MAT-00${okruhCislo}-${kratky}`;
}

const temata = [];
let okruh = null;
for (const r of radky) {
  const h = r.match(/^## (.+)$/);
  if (h) {
    okruh = OKRUHY[h[1].trim()] ?? null;
    continue;
  }
  if (!okruh || !/^\| 2\.\d\d /.test(r)) continue;
  const b = r.replace(/^\||\|$/g, '').split('|').map((x) => x.trim());
  const [id, nazevRaw, rocnikRaw, , , , ovuRaw, nastrojRaw] = b;
  const novy = nazevRaw.includes('★');
  const rozsireni = nazevRaw.startsWith('⊕') || ovuRaw.trim() === 'rozšíření';
  const nazev = nazevRaw.replace(/[★⊕]\s*/g, '').trim();
  const rocnik = rocnikRaw.replace(/\*/g, '').trim();
  const rocniky = [...rocnik.matchAll(/\d/g)].map((m) => Number(m[0]));
  const [od, doR] = [Math.min(...rocniky), Math.max(...rocniky)];
  const rocnikySeznam = [];
  for (let x = od; x <= doR; x++) rocnikySeznam.push(x);
  temata.push({
    id,
    nazev,
    okruh,
    rocnik,
    rocniky: rocnik.includes('/') ? rocniky : rocnikySeznam,
    ovu: [...ovuRaw.matchAll(/ZV9-\d{3}/g)].map((m) => plnyKod(m[0])),
    nastroje: nastrojRaw.split(',').map((x) => x.trim().charAt(0)).filter((x) => 'GKI'.includes(x)),
    novy,
    rozsireni,
  });
}

writeFileSync(new URL('../src/data/temata.json', import.meta.url), JSON.stringify(temata, null, 2) + '\n');
console.log(`Zapsáno ${temata.length} témat do src/data/temata.json`);

// Znění OVU z docs/rvp-matematika-ovu.md → src/data/rvp-ovu.json
const rvp = readFileSync(new URL('../docs/rvp-matematika-ovu.md', import.meta.url), 'utf8');
const ovu = {};
for (const m of rvp.matchAll(/^### (MAT-MAT-\d{3}-ZV\d-\d{3}) – (.+)$/gm)) ovu[m[1]] = m[2].trim();
writeFileSync(new URL('../src/data/rvp-ovu.json', import.meta.url), JSON.stringify(ovu, null, 2) + '\n');
console.log(`Zapsáno ${Object.keys(ovu).length} OVU do src/data/rvp-ovu.json`);
