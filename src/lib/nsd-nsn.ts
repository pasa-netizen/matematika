// Nejmenší společný násobek (NSN), největší společný dělitel (NSD), čísla soudělná a nesoudělná
// (téma 2.02). Všechno s postupem, jak ho žák píše do sešitu.
//
// Pojmy a postupy ověřeny ze tří nezávislých zdrojů, které se shodují:
//   - Česká televize, edu.ceskatelevize.cz, pracovní listy „Dělitelnost přirozených čísel – základní
//     pojmy, znaky dělitelnosti“ a „… – slovní úlohy“ (6. ročník): společný dělitel a násobek,
//     NSD a NSN, zápis D(24, 40) = 8 a n(5, 15) = 15 i NSD / NSN, postup rozkladem na prvočinitele:
//     „NSD je součin všech společných prvočinitelů“, „NSN je součin všech prvočinitelů, kteří se
//     vyskytují alespoň v jednom rozkladu“; vzorové příklady NSD(120, 126) = 6, NSN(72, 168) = 504,
//     NSN(45, 60) = 180, NSD(72, 96, 48) = 24; soudělná čísla 4 a 8, 25 a 15, nesoudělná 5 a 8, 25 a 3;
//   - Wikipedie, hesla Největší společný dělitel, Nejmenší společný násobek, Nesoudělná čísla:
//     stejné definice, NSD bere společné prvočinitele s menším exponentem, NSN všechny s větším,
//     NSD(a, b) · NSN(a, b) = a · b, nesoudělná čísla mají jediného společného dělitele 1,
//     číslo 1 je nesoudělné s každým číslem, Eukleidův algoritmus;
//   - matweb.cz, Největší společný dělitel a Nejmenší společný násobek: hledání NSN výpisem násobků
//     (3 a 4 → 12), Eukleidův algoritmus dělením se zbytkem (50 a 35 → 5), NSN = a · b : NSD.
// Každý výsledek testy porovnávají s přímým výpočtem (nsd-nsn.test.ts).

import { cText, cTex, delitele, rozklad } from './delitelnost.ts';
import type { ReseniDel } from './delitelnost.ts';
import type { Krok } from './zlomky.ts';
import { nsd as nsd2 } from './zlomky.ts';

export type { ReseniDel };

// ---------------------------------------------------------------------------
// Výpočty bez postupu

export function nsd(cisla: number[]): number {
  return cisla.reduce((g, x) => nsd2(g, x), 0);
}

export function nsn(cisla: number[]): number {
  return cisla.reduce((l, x) => (l / nsd2(l, x)) * x, 1);
}

/** Všichni společní dělitelé = dělitelé NSD. */
export function spolecniDelitele(cisla: number[]): number[] {
  return delitele(nsd(cisla));
}

export function jsouSoudelna(a: number, b: number): boolean {
  return nsd2(a, b) > 1;
}

/** Kolikrát je které prvočíslo v rozkladu. */
function mocniny(n: number): Map<number, number> {
  const m = new Map<number, number>();
  for (const p of rozklad(n)) m.set(p, (m.get(p) ?? 0) + 1);
  return m;
}

// ---------------------------------------------------------------------------
// Zápis

const argTex = (c: number[]) => c.map(cTex).join(', ');
export const texNsd = (c: number[]) => `\\text{NSD}(${argTex(c)})`;
export const texNsn = (c: number[]) => `\\text{NSN}(${argTex(c)})`;

/** „12 a 18“, „12, 18 a 24“ */
export function vycet(c: number[]): string {
  const t = c.map(cText);
  return t.length <= 1 ? t.join('') : `${t.slice(0, -1).join(', ')} a ${t.at(-1)}`;
}

const krat = (c: number[]) => c.map(cTex).join(' \\cdot ');

/** „obě čísla“ / „všechna tři čísla“ */
const vsechna = (k: number) => (k === 2 ? 'obě čísla' : k === 3 ? 'všechna tři čísla' : 'všechna čísla');

/** Řádek rozkladu „72 = 2 · 2 · 2 · 3 · 3“, vybraní prvočinitelé podtržení. */
function radekRozkladu(n: number, podtrhni?: Map<number, number>): string {
  const zbyva = new Map(podtrhni ?? []);
  const cinitele = rozklad(n).map((p) => {
    const k = zbyva.get(p) ?? 0;
    if (k > 0) {
      zbyva.set(p, k - 1);
      return `\\underline{${p}}`;
    }
    return String(p);
  });
  return `${cTex(n)} = ${cinitele.join(' \\cdot ')}`;
}

const pole = (radky: string[]) => `\\begin{array}{l} ${radky.join(' \\\\ ')} \\end{array}`;

/** Výsledek na dva řádky, aby se vešel i na úzký displej: „NSD(72, 168)“ a pod tím „= 2 · 2 · 2 · 3 = 24“. */
const naDvaRadky = (vlevo: string, vypocet: string) => pole([vlevo, `= ${vypocet}`]);

/** Řádky výpisu „12: 1, 2, 3, …“; dlouhý seznam se zalomí (asi po 24 znacích), aby se vešel na telefon. */
function radkySeznamu(n: number, polozky: string[]): string[] {
  const delka = (t: string) => t.replace(/\\underline\{|\}|\\,/g, '').length + 2;
  const kusy: string[][] = [[]];
  let znaku = String(n).length + 2;
  for (const t of polozky) {
    if (znaku + delka(t) > 26 && kusy.at(-1)!.length) {
      kusy.push([]);
      znaku = 4;
    }
    kusy.at(-1)!.push(t);
    znaku += delka(t);
  }
  return kusy.map((k, i) => (i === 0 ? `${cTex(n)}\\text{: } \\; ` : '\\quad \\; ') + k.join(', ') + (i < kusy.length - 1 ? ',' : ''));
}

/** Kontrola zadání: 2 až 4 přirozená čísla. */
function over(cisla: number[], min = 1) {
  if (cisla.length < 2 || cisla.length > 4) throw new Error('Zadej dvě až čtyři čísla.');
  if (!cisla.every((x) => Number.isInteger(x) && x >= min)) {
    throw new Error(min === 1 ? 'Zadej přirozená čísla.' : 'Zadej přirozená čísla větší než 1.');
  }
}

/** Krok rozkladu všech čísel na prvočinitele. */
function krokRozkladu(cisla: number[]): Krok {
  const prvo = cisla.filter((x) => rozklad(x).length === 1);
  const pozn = prvo.length
    ? ` ${prvo.length === 1 ? `Číslo ${cText(prvo[0])} je prvočíslo` : `Čísla ${vycet(prvo)} jsou prvočísla`}, ${prvo.length === 1 ? 'jeho rozklad tvoří jen ono samo' : 'jejich rozklad tvoří jen ona sama'}.`
    : '';
  return {
    popis: `Každé číslo rozložíme na prvočinitele: dělíme nejmenším prvočíslem, kterým to jde, a pokračujeme s podílem.${pozn}`,
    latex: pole(cisla.map((x) => radekRozkladu(x))),
  };
}

/** Krok zkoušky: výsledek vydělíme čísly, nebo čísla výsledkem. */
function krokZkousky(cisla: number[], vysledek: number, co: 'nsd' | 'nsn'): Krok {
  const radky = cisla.map((x) => (co === 'nsd' ? `${cTex(x)} : ${cTex(vysledek)} = ${cTex(x / vysledek)}` : `${cTex(vysledek)} : ${cTex(x)} = ${cTex(vysledek / x)}`));
  return {
    popis:
      co === 'nsd'
        ? `Zkouška: ${vysledek} musí dělit ${vsechna(cisla.length)} beze zbytku.`
        : `Zkouška: ${cText(vysledek)} musí být dělitelné ${cisla.length === 2 ? 'oběma čísly' : 'všemi čísly'} beze zbytku.`,
    latex: pole(radky),
  };
}

/** Zkratky: jedno číslo dělí ostatní / čísla jsou nesoudělná. */
function krokZkratky(cisla: number[], co: 'nsd' | 'nsn'): Krok | null {
  const min = Math.min(...cisla);
  const max = Math.max(...cisla);
  const ostatni = (x: number) => cisla.filter((y, i) => y !== x || cisla.indexOf(x) !== i);
  if (co === 'nsd' && min > 1 && cisla.every((x) => x % min === 0) && new Set(cisla).size > 1) {
    const o = ostatni(min);
    return {
      popis: `Zkratka na příště: ${o.length === 1 ? `číslo ${cText(o[0])} je násobkem` : `čísla ${vycet(o)} jsou násobky`} čísla ${cText(min)}. Proto je NSD přímo ${cText(min)}, nemusíš nic rozkládat.`,
    };
  }
  if (co === 'nsn' && cisla.every((x) => max % x === 0) && new Set(cisla).size > 1) {
    const o = ostatni(max);
    return {
      popis: `Zkratka na příště: ${cText(max)} je dělitelné ${o.length === 1 ? `číslem ${cText(o[0])}` : `čísly ${vycet(o)}`}. Proto je NSN přímo ${cText(max)}, nemusíš nic rozkládat.`,
    };
  }
  const soucin = cisla.reduce((a, b) => a * b, 1);
  if (co === 'nsn' && nsn(cisla) === soucin && min > 1) {
    return {
      popis:
        cisla.length === 2
          ? `Zkratka: čísla ${vycet(cisla)} jsou nesoudělná (jejich jediný společný dělitel je 1). NSN nesoudělných čísel je jejich součin.`
          : `Zkratka: žádná dvě z čísel ${vycet(cisla)} nemají společného dělitele kromě 1. NSN je proto součin všech čísel.`,
      latex: `${krat(cisla)} = ${cTex(soucin)}`,
    };
  }
  return null;
}

// ---------------------------------------------------------------------------
// NSD výpisem dělitelů

export function nsdVypisPostup(cisla: number[]): ReseniDel {
  over(cisla);
  const g = nsd(cisla);
  const S = new Set(delitele(g));
  const radky = cisla.flatMap((x) => radkySeznamu(x, delitele(x).map((d) => (S.has(d) ? `\\underline{${cTex(d)}}` : cTex(d)))));
  const kroky: Krok[] = [
    {
      popis: `Vypíšeme všechny dělitele každého čísla. Dělitele hledáme ve dvojicích, jak to znáš z tématu 2.01. Dělitele, které mají ${vsechna(cisla.length)}, podtrhneme.`,
      latex: pole(radky),
    },
  ];
  const sd = [...S];
  kroky.push({
    popis:
      g === 1
        ? `Jediný společný dělitel je 1. Proto NSD = 1 a čísla jsou nesoudělná.`
        : `Společní dělitelé jsou ${vycet(sd)}. Největší z nich je ${cText(g)}.`,
  });
  return { zadaniTex: texNsd(cisla), kroky, zaverTex: `${texNsd(cisla)} = ${cTex(g)}` };
}

// ---------------------------------------------------------------------------
// NSN výpisem násobků

/** Délka výpisu, při které je ještě rozumné násobky vypisovat. */
export const MAX_VYPIS_NASOBKU = 12;

export function nsnVypisMozny(cisla: number[]): boolean {
  return nsn(cisla) / Math.max(...cisla) <= 20;
}

export function nsnVypisPostup(cisla: number[]): ReseniDel {
  over(cisla);
  const L = nsn(cisla);
  const min = Math.min(...cisla);
  const max = Math.max(...cisla);
  const kroky: Krok[] = [];
  if (L / min <= MAX_VYPIS_NASOBKU) {
    const radky = cisla.flatMap((x) => {
      const n = Array.from({ length: L / x }, (_, i) => x * (i + 1));
      return radkySeznamu(x, n.map((m) => (m === L ? `\\underline{${cTex(m)}}` : cTex(m))));
    });
    kroky.push({
      popis: `Vypisujeme násobky každého čísla, dokud nenajdeme první číslo, které je ve všech řadách. Takové číslo je násobkem ${cisla.length === 2 ? 'obou čísel' : 'všech čísel'}.`,
      latex: pole(radky),
    });
    kroky.push({ popis: `První společný násobek je ${cText(L)}. Další společné násobky jsou ${cText(2 * L)}, ${cText(3 * L)}, … (násobky čísla ${cText(L)}).` });
  } else {
    if (!nsnVypisMozny(cisla)) throw new Error('Výpis násobků by byl moc dlouhý, použij rozklad na prvočinitele.');
    const ostatni = cisla.filter((x) => x !== max);
    const radky = Array.from({ length: L / max }, (_, i) => {
      const m = max * (i + 1);
      const ok = ostatni.every((x) => m % x === 0);
      return `${i + 1} \\cdot ${cTex(max)} = ${ok ? `\\underline{${cTex(m)}}` : cTex(m)}`;
    });
    kroky.push({
      popis: `Násobků menšího čísla by bylo moc. Rychlejší je psát násobky největšího čísla, ${cText(max)}, a u každého zkusit, jestli je dělitelný ${ostatni.length === 1 ? `číslem ${cText(ostatni[0])}` : `čísly ${vycet(ostatni)}`}.`,
      latex: pole(radky),
    });
    kroky.push({
      popis: `První násobek čísla ${cText(max)}, který je dělitelný i ${ostatni.length === 1 ? `číslem ${cText(ostatni[0])}` : `čísly ${vycet(ostatni)}`}, je ${cText(L)}.`,
      latex: pole(ostatni.map((x) => `${cTex(L)} : ${cTex(x)} = ${cTex(L / x)}`)),
    });
  }
  return { zadaniTex: texNsn(cisla), kroky, zaverTex: `${texNsn(cisla)} = ${cTex(L)}` };
}

// ---------------------------------------------------------------------------
// NSD a NSN rozkladem na prvočinitele

export function nsdRozkladPostup(cisla: number[]): ReseniDel {
  over(cisla, 2);
  const g = nsd(cisla);
  const M = cisla.map(mocniny);
  const spolecne = new Map<number, number>();
  for (const [p, k] of M[0]) {
    const minK = Math.min(...M.map((m) => m.get(p) ?? 0));
    if (minK > 0) spolecne.set(p, minK);
  }
  const kroky: Krok[] = [krokRozkladu(cisla)];
  if (g === 1) {
    kroky.push({
      popis: `Rozklady nemají žádného společného prvočinitele. Jediný společný dělitel je 1, čísla jsou nesoudělná.`,
    });
  } else {
    const opakuje = [...spolecne.keys()].some((p) => M.some((m) => (m.get(p) ?? 0) > 1));
    kroky.push({
      popis: `Podtrhneme prvočinitele, kteří jsou ${cisla.length === 2 ? 'v obou' : 've všech'} rozkladech.${opakuje ? ' Když se prvočinitel opakuje, podtrhneme ho tolikrát, kolikrát je v rozkladu, kde je ho nejméně.' : ''}`,
      latex: pole(cisla.map((x) => radekRozkladu(x, spolecne))),
    });
    const sc = [...spolecne].flatMap(([p, k]) => Array<number>(k).fill(p));
    kroky.push({
      popis: `NSD je součin podtržených prvočinitelů. Stačí je opsat z jednoho rozkladu, v každém jsou stejní.`,
      latex: sc.length > 1 ? naDvaRadky(texNsd(cisla), `${krat(sc)} = ${cTex(g)}`) : `${texNsd(cisla)} = ${cTex(g)}`,
    });
    kroky.push(krokZkousky(cisla, g, 'nsd'));
  }
  const z = krokZkratky(cisla, 'nsd');
  if (z) kroky.push(z);
  return { zadaniTex: texNsd(cisla), kroky, zaverTex: `${texNsd(cisla)} = ${cTex(g)}` };
}

export function nsnRozkladPostup(cisla: number[]): ReseniDel {
  over(cisla, 2);
  const L = nsn(cisla);
  const max = Math.max(...cisla);
  const iMax = cisla.indexOf(max);
  const kroky: Krok[] = [krokRozkladu(cisla)];
  // začneme rozkladem největšího čísla a přidáváme, co chybí
  const soucin = rozklad(max);
  const mam = mocniny(max);
  const pridano: string[] = [];
  cisla.forEach((x, i) => {
    if (i === iMax) return;
    const nove: number[] = [];
    for (const [p, k] of mocniny(x)) {
      const chybi = k - (mam.get(p) ?? 0);
      for (let j = 0; j < chybi; j++) nove.push(p);
      if (chybi > 0) mam.set(p, k);
    }
    soucin.push(...nove);
    pridano.push(nove.length ? `Z rozkladu čísla ${cText(x)} přidáme ${vycet(nove)}.` : `Z rozkladu čísla ${cText(x)} nepřidáme nic, všichni jeho prvočinitelé už v součinu jsou.`);
  });
  kroky.push({
    popis: `Vezmeme celý rozklad největšího čísla, ${cText(max)}. Pak připíšeme prvočinitele z ostatních rozkladů, kteří v součinu chybí (nebo jsou tam méněkrát). ${pridano.join(' ')}`,
    latex: soucin.length > 1 ? naDvaRadky(texNsn(cisla), `${krat(soucin)} = ${cTex(L)}`) : `${texNsn(cisla)} = ${cTex(L)}`,
  });
  kroky.push(krokZkousky(cisla, L, 'nsn'));
  const z = krokZkratky(cisla, 'nsn');
  if (z) kroky.push(z);
  return { zadaniTex: texNsn(cisla), kroky, zaverTex: `${texNsn(cisla)} = ${cTex(L)}` };
}

// ---------------------------------------------------------------------------
// Eukleidův algoritmus (pro zvídavé)

export function euklidPostup(a: number, b: number): ReseniDel {
  over([a, b]);
  let [x, y] = a >= b ? [a, b] : [b, a];
  const radky: string[] = [];
  while (y > 0) {
    const q = Math.floor(x / y);
    const z = x % y;
    radky.push(`${cTex(x)} = ${cTex(y)} \\cdot ${cTex(q)}${z ? ` + ${cTex(z)}` : ''}`);
    [x, y] = [y, z];
  }
  const g = x;
  const kroky: Krok[] = [
    {
      popis: 'Větší číslo vydělíme menším se zbytkem. Pak dělíme předchozího dělitele zbytkem a tak pořád dál, dokud nevyjde zbytek 0.',
      latex: pole(radky),
    },
    {
      popis:
        radky.length === 1
          ? `Dělení vyšlo hned beze zbytku, takže menší číslo ${cText(g)} dělí to větší. NSD je ${cText(g)}.`
          : `Poslední dělitel, u kterého vyšel zbytek 0, je ${cText(g)}. To je NSD.`,
    },
  ];
  return { zadaniTex: texNsd([a, b]), kroky, zaverTex: `${texNsd([a, b])} = ${cTex(g)}` };
}

// ---------------------------------------------------------------------------
// Soudělná, nebo nesoudělná?

export function soudelnaPostup(a: number, b: number): ReseniDel & { soudelna: boolean } {
  over([a, b]);
  const g = nsd2(a, b);
  const soudelna = g > 1;
  const zadaniTex = `${cTex(a)} \\text{ a } ${cTex(b)}`;
  const zaverTex = `${cTex(a)} \\text{ a } ${cTex(b)} \\text{ jsou ${soudelna ? 'soudělná' : 'nesoudělná'}}`;
  const kroky: Krok[] = [];
  if (a === 1 || b === 1) {
    kroky.push({ popis: 'Jednička má jediného dělitele, 1. Společný dělitel obou čísel proto může být jen 1, čísla jsou nesoudělná.' });
    return { zadaniTex, kroky, zaverTex, soudelna };
  }
  kroky.push({
    popis: 'Čísla jsou soudělná, když mají společného dělitele většího než 1. Stačí hledat společného prvočinitele, proto obě čísla rozložíme.',
    latex: pole([radekRozkladu(a), radekRozkladu(b)]),
  });
  if (soudelna) {
    const p = rozklad(g)[0];
    kroky.push({
      popis: `Obě čísla jsou dělitelná ${p}, mají tedy společného dělitele většího než 1. Jsou soudělná.${g !== p ? ` (Jejich NSD je ${cText(g)}.)` : ''}`,
      latex: pole([`${cTex(a)} = ${p} \\cdot ${cTex(a / p)}`, `${cTex(b)} = ${p} \\cdot ${cTex(b / p)}`]),
    });
  } else {
    kroky.push({ popis: 'Rozklady nemají žádného společného prvočinitele. Jediný společný dělitel je 1, čísla jsou nesoudělná.' });
    if (Math.abs(a - b) === 1) kroky.push({ popis: 'Mohli jsme to poznat i hned: dvě sousední čísla jsou vždycky nesoudělná.' });
  }
  return { zadaniTex, kroky, zaverTex, soudelna };
}

// ---------------------------------------------------------------------------
// Čtení zadání

/**
 * Přirozená čísla oddělená čárkou, středníkem, slovem „a“ nebo mezerou („12, 18“, „12 a 18“).
 * Když je v zápisu čárka nebo středník, mezery uvnitř čísla nevadí („12 000, 18 000“).
 */
export function prectiCisla(vstup: string): number[] | null {
  const s = vstup.trim().replace(/\s+(a|i)\s+/g, ',');
  if (!s) return null;
  const casti = /[,;]/.test(s) ? s.split(s.includes(';') ? ';' : ',').map((c) => c.replace(/[\s\u00a0]/g, '')) : s.split(/\s+/);
  if (!casti.every((c) => /^\d{1,9}$/.test(c))) return null;
  return casti.map(Number);
}
