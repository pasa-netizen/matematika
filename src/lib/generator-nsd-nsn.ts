// Generátor příkladů k tématu 2.02: nejmenší společný násobek, největší společný dělitel,
// čísla soudělná a nesoudělná. Úrovně podle metodické podpory RVP ZV (MAT-MAT-001-ZV9-002,
// „Určí dělitele a násobky přirozených čísel“), od jednoduchého ke složitějšímu:
//   1 = Na začátku – malá čísla: společní dělitelé a NSD výpisem dělitelů, NSN výpisem násobků,
//       soudělná / nesoudělná čísla do 30
//   2 = Na cestě   – NSD a NSN rozkladem na prvočinitele (čísla do 200), všichni společní dělitelé,
//       soudělnost čísel do 100 (i lichá složená čísla)
//   3 = Splněno    – tři čísla, větší čísla a slovní úlohy, kde žák sám pozná, jestli hledá NSD, nebo NSN

import { delitele, delitelePostup, type ReseniDel } from './delitelnost.ts';
import {
  jsouSoudelna,
  nsd,
  nsdRozkladPostup,
  nsdVypisPostup,
  nsn,
  nsnRozkladPostup,
  nsnVypisPostup,
  soudelnaPostup,
  texNsd,
  texNsn,
  vycet,
} from './nsd-nsn.ts';
import { nsd as nsd2 } from './zlomky.ts';
import type { Krok } from './zlomky.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const anoNe = (ano: boolean, zaver: string) => `\\text{${ano ? 'Ano' : 'Ne'}, } ${zaver}`;

/** Dvojice a = g · x, b = g · y s nesoudělnými x, y (NSD je přesně g). */
function dvojice(r: Rng, g: [number, number], x: [number, number], min: number, max: number): [number, number] {
  for (let i = 0; i < 300; i++) {
    const G = r.cislo(g[0], g[1]);
    const X = r.cislo(x[0], x[1]);
    const Y = r.cislo(x[0], x[1]);
    if (X === Y || nsd2(X, Y) !== 1) continue;
    const a = G * X;
    const b = G * Y;
    if (a < min || b < min || a > max || b > max) continue;
    return [a, b];
  }
  return [12, 18];
}

/** Dvojice, kde menší číslo dělí větší. */
function dvojiceDelitelna(r: Rng, min: number, max: number): [number, number] {
  for (let i = 0; i < 300; i++) {
    const a = r.cislo(min, Math.floor(max / 2));
    const k = r.cislo(2, 6);
    if (a * k <= max) return r.dalsi() < 0.5 ? [a, a * k] : [a * k, a];
  }
  return [12, 48];
}

/** Dvojice nesoudělných čísel (obě větší než 1). */
function dvojiceNesoudelna(r: Rng, min: number, max: number): [number, number] {
  for (let i = 0; i < 300; i++) {
    const a = r.cislo(min, max);
    const b = r.cislo(min, max);
    if (a !== b && nsd2(a, b) === 1) return [a, b];
  }
  return [8, 15];
}

// ---------------------------------------------------------------------------
// Společní dělitelé, NSD a NSN dvou čísel

function spolecniDeliteleP(r: Rng, id: string, uroven: Uroven): Priklad {
  const [a, b] = uroven === 1 ? dvojice(r, [2, 8], [1, 6], 4, 40) : dvojice(r, [6, 30], [1, 7], 20, 100);
  const g = nsd([a, b]);
  const D = delitele(g);
  const zaver = `\\text{společní dělitelé čísel } ${a} \\text{ a } ${b}\\text{: } ${D.join(', ')}`;
  const reseni: Priklad['reseni'] =
    uroven === 1
      ? [{ reseni: { ...nsdVypisPostup([a, b]), zaverTex: zaver } }]
      : [
          { nadpis: 'Nejdřív najdeme největší společný dělitel.', reseni: nsdRozkladPostup([a, b]) },
          {
            nadpis: `Každý společný dělitel čísel ${a} a ${b} dělí i jejich NSD. Společní dělitelé jsou proto právě všichni dělitelé čísla ${g}.`,
            reseni: { ...delitelePostup(g), zaverTex: zaver },
          },
        ];
  return {
    id,
    uroven,
    pokyn: `Napiš všechny společné dělitele čísel ${a} a ${b}.`,
    zadaniTex: `\\text{společní dělitelé } ${a}, ${b}`,
    zobrazeniTex: `${a} \\text{ a } ${b}\\text{: } \\;?`,
    odpoved: { typ: 'seznam', hodnoty: D },
    reseni,
    napoveda:
      uroven === 1
        ? `Vypiš všechny dělitele čísla ${a} a všechny dělitele čísla ${b}. Společní jsou ti, kteří jsou v obou seznamech. Jednička je společný dělitel vždycky.`
        : `Najdi NSD čísel ${a} a ${b}. Společní dělitelé jsou přesně všichni dělitelé tohoto NSD.`,
  };
}

function nsdP(r: Rng, id: string, uroven: Uroven): Priklad {
  let par: [number, number];
  const t = r.dalsi();
  if (uroven === 1) par = t < 0.1 ? dvojiceNesoudelna(r, 4, 30) : t < 0.2 ? dvojiceDelitelna(r, 3, 40) : dvojice(r, [2, 9], [2, 6], 4, 40);
  else if (uroven === 2) par = t < 0.15 ? dvojiceDelitelna(r, 8, 120) : t < 0.25 ? dvojiceNesoudelna(r, 10, 60) : dvojice(r, [4, 30], [2, 9], 20, 200);
  else par = dvojice(r, [12, 60], [3, 15], 100, 1000);
  const res = uroven === 1 ? nsdVypisPostup(par) : nsdRozkladPostup(par);
  return {
    id,
    uroven,
    pokyn: `Urči největší společný dělitel čísel ${par[0]} a ${par[1]}.`,
    zadaniTex: texNsd(par),
    zobrazeniTex: `${texNsd(par)} = \\;?`,
    odpoved: { typ: 'cislo', hodnota: nsd(par) },
    reseni: [{ reseni: res }],
    napoveda:
      uroven === 1
        ? `Vypiš dělitele obou čísel a najdi největší číslo, které je v obou seznamech.`
        : `Rozlož obě čísla na prvočinitele. NSD je součin prvočinitelů, kteří jsou v obou rozkladech. Když nemají žádného společného, NSD je 1.`,
  };
}

function nsnP(r: Rng, id: string, uroven: Uroven): Priklad {
  let par: [number, number];
  const t = r.dalsi();
  if (uroven === 1) {
    const delitelna = t < 0.15;
    do par = [r.cislo(2, 12), r.cislo(2, 12)];
    while (par[0] === par[1] || nsn(par) / Math.min(...par) > 12 || (nsn(par) === Math.max(...par)) !== delitelna);
  } else if (uroven === 2) {
    do par = t < 0.15 ? dvojiceDelitelna(r, 4, 60) : t < 0.3 ? dvojiceNesoudelna(r, 4, 20) : dvojice(r, [2, 12], [2, 9], 6, 60);
    while (nsn(par) > 600);
  } else {
    do par = dvojice(r, [4, 36], [3, 12], 30, 300);
    while (nsn(par) > 3000);
  }
  const res = uroven === 1 ? nsnVypisPostup(par) : nsnRozkladPostup(par);
  return {
    id,
    uroven,
    pokyn: `Urči nejmenší společný násobek čísel ${par[0]} a ${par[1]}.`,
    zadaniTex: texNsn(par),
    zobrazeniTex: `${texNsn(par)} = \\;?`,
    odpoved: { typ: 'cislo', hodnota: nsn(par) },
    reseni: [{ reseni: res }],
    napoveda:
      uroven === 1
        ? `Vypisuj násobky obou čísel (${par[0]}, ${2 * par[0]}, ${3 * par[0]}, … a ${par[1]}, ${2 * par[1]}, …), dokud nenajdeš první číslo, které je v obou řadách.`
        : `Rozlož obě čísla na prvočinitele. Vezmi celý rozklad většího čísla a připiš prvočinitele z menšího, kteří tam chybí.`,
  };
}

// ---------------------------------------------------------------------------
// Soudělná, nebo nesoudělná?

const LICHA_SOUDELNA: [number, number][] = [
  [21, 35], [15, 27], [33, 55], [39, 65], [49, 63], [51, 85], [57, 95], [45, 75], [27, 63], [35, 77], [91, 65], [21, 99],
];
const CHYTAKY_NESOUDELNA: [number, number][] = [
  [8, 9], [15, 28], [16, 27], [25, 36], [14, 45], [35, 48], [49, 50], [21, 40], [27, 64], [33, 56], [55, 63], [9, 100],
];

function soudelnaP(r: Rng, id: string, uroven: Uroven): Priklad {
  const ano = r.dalsi() < 0.5;
  let par: [number, number];
  if (uroven === 1) {
    do par = [r.cislo(2, 30), r.cislo(2, 30)];
    while (par[0] === par[1] || jsouSoudelna(par[0], par[1]) !== ano);
  } else if (r.dalsi() < 0.5) {
    par = r.vyber(ano ? LICHA_SOUDELNA : CHYTAKY_NESOUDELNA);
  } else {
    do par = [r.cislo(10, 100), r.cislo(10, 100)];
    while (par[0] === par[1] || jsouSoudelna(par[0], par[1]) !== ano);
  }
  const res = soudelnaPostup(par[0], par[1]);
  return {
    id,
    uroven,
    pokyn: `Jsou čísla ${par[0]} a ${par[1]} soudělná?`,
    zadaniTex: `${par[0]} \\text{ a } ${par[1]} \\text{ (soudělná?)}`,
    zobrazeniTex: `${par[0]} \\text{ a } ${par[1]}`,
    odpoved: { typ: 'anoNe', ano },
    reseni: [{ reseni: { ...res, zaverTex: anoNe(ano, res.zaverTex) } }],
    napoveda: 'Soudělná čísla mají společného dělitele většího než 1. Zkus, jestli obě čísla nejdou dělit 2, 3, 5 nebo 7, nebo je rozlož na prvočinitele.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3: tři čísla

function triP(r: Rng, id: string): Priklad {
  const coNsd = r.dalsi() < 0.5;
  let c: number[] = [];
  for (let i = 0; i < 500; i++) {
    if (coNsd) {
      const g = r.cislo(2, 24);
      const m = [r.cislo(1, 8), r.cislo(1, 8), r.cislo(1, 8)];
      if (new Set(m).size < 3 || nsd(m) !== 1) continue;
      c = m.map((x) => g * x);
      if (Math.max(...c) <= 300 && Math.min(...c) >= 6) break;
    } else {
      c = [r.cislo(2, 30), r.cislo(2, 30), r.cislo(2, 30)];
      if (new Set(c).size < 3 || nsn(c) > 400 || c.some((x) => nsn(c) === x)) continue;
      break;
    }
  }
  const h = coNsd ? nsd(c) : nsn(c);
  return {
    id,
    uroven: 3,
    pokyn: coNsd ? `Urči největší společný dělitel čísel ${vycet(c)}.` : `Urči nejmenší společný násobek čísel ${vycet(c)}.`,
    zadaniTex: coNsd ? texNsd(c) : texNsn(c),
    zobrazeniTex: `${coNsd ? texNsd(c) : texNsn(c)} = \\;?`,
    odpoved: { typ: 'cislo', hodnota: h },
    reseni: [{ reseni: coNsd ? nsdRozkladPostup(c) : nsnRozkladPostup(c) }],
    napoveda: coNsd
      ? 'Rozlož všechna tři čísla na prvočinitele. NSD je součin prvočinitelů, kteří jsou ve všech třech rozkladech.'
      : 'Rozlož všechna tři čísla na prvočinitele. Vezmi rozklad největšího čísla a postupně připiš prvočinitele z ostatních, kteří v něm chybí.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3: slovní úlohy

type Sablona = (r: Rng, id: string) => Priklad;

const deti = (n: number) => (n <= 4 ? 'děti' : 'dětí');
const dlazdic = (n: number) => (n === 1 ? 'dlaždice' : n <= 4 ? 'dlaždice' : 'dlaždic');

const uvahaNsd = (co: string) => `${co} Hledáme tedy největší společný dělitel.`;
const uvahaNsn = (co: string) => `${co} To je nejmenší společný násobek.`;

function slovniPriklad(
  id: string,
  text: string,
  cisla: number[],
  co: 'nsd' | 'nsn',
  uvaha: string,
  jednotka: string,
  dopocet?: { nadpis: string; kroky: Krok[]; hodnota: number; zaverTex: string },
): Priklad {
  const res: ReseniDel = co === 'nsd' ? nsdRozkladPostup(cisla) : nsnRozkladPostup(cisla);
  const h = co === 'nsd' ? nsd(cisla) : nsn(cisla);
  const reseni: Priklad['reseni'] = [{ nadpis: uvaha, reseni: res }];
  if (dopocet) reseni.push({ nadpis: dopocet.nadpis, reseni: { zadaniTex: '', kroky: dopocet.kroky, zaverTex: dopocet.zaverTex } });
  return {
    id,
    uroven: 3,
    slovni: text,
    zadaniTex: `${co === 'nsd' ? texNsd(cisla) : texNsn(cisla)} \\text{ (slovní)}`,
    odpoved: { typ: 'cislo', hodnota: dopocet ? dopocet.hodnota : h },
    jednotka,
    reseni,
    napoveda:
      co === 'nsd'
        ? 'Něco se dělí na stejné části beze zbytku a části mají být co největší (nebo jich má být co nejvíc). To je úloha na NSD.'
        : 'Něco se opakuje, dokud se to znovu nesejde, a hledáš první takový okamžik (nejmenší číslo). To je úloha na NSN.',
  };
}

const SLOVNI: Sablona[] = [
  // balíčky ze dvou nebo tří druhů: NSD = počet balíčků
  (r, id) => {
    const tri = r.dalsi() < 0.4;
    let c: number[];
    do {
      const g = r.cislo(4, 16);
      const m = tri ? [r.cislo(2, 7), r.cislo(2, 7), r.cislo(2, 7)] : [r.cislo(2, 9), r.cislo(2, 9)];
      c = m.map((x) => g * x);
      if (new Set(m).size === m.length && nsd(m) === 1) break;
    } while (true);
    const druhy = ['bonbonů', 'lízátek', 'sušenek'];
    const p = c.map((x, i) => `${x} ${druhy[i]}`);
    const text = `Maminka koupila ${p.length === 2 ? p.join(' a ') : `${p[0]}, ${p[1]} a ${p[2]}`}. Chce z nich připravit co nejvíc stejných balíčků (v každém stejně ${tri ? 'bonbonů, stejně lízátek a stejně sušenek' : 'bonbonů a stejně lízátek'}) tak, aby nic nezbylo. Kolik balíčků připraví?`;
    return slovniPriklad(
      id,
      text,
      c,
      'nsd',
      uvahaNsd(`Počet balíčků musí dělit beze zbytku ${tri ? 'všechna tři čísla' : 'obě čísla'} ${vycet(c)} a má být co největší.`),
      'balíčků',
    );
  },
  // tyče rozřezat na co nejdelší stejné kusy: NSD = délka kusu
  (r, id) => {
    const [a, b] = dvojice(r, [10, 40], [2, 9], 60, 400);
    return slovniPriklad(
      id,
      `Truhlář má dvě lišty, dlouhé ${a} cm a ${b} cm. Chce je rozřezat na stejně dlouhé kusy, které budou co nejdelší, a nic mu nesmí zbýt. Jak dlouhý bude jeden kus?`,
      [a, b],
      'nsd',
      uvahaNsd(`Délka kusu musí dělit ${a} i ${b} beze zbytku a má být co největší.`),
      'cm',
    );
  },
  // čtvercové dlaždice na obdélník: NSD = strana, případně počet dlaždic
  (r, id) => {
    let a = 0;
    let b = 0;
    do {
      const G = r.vyber([10, 15, 20, 25, 30, 40, 50, 60]);
      const X = r.cislo(2, 7);
      const Y = r.cislo(2, 7);
      [a, b] = [G * Math.max(X, Y), G * Math.min(X, Y)];
      if (X !== Y && nsd2(X, Y) === 1 && a <= 600 && b >= 60) break;
    } while (true);
    const g = nsd([a, b]);
    const pocet = r.dalsi() < 0.5;
    const text = `Podlaha má tvar obdélníku ${a} cm × ${b} cm. Chceme ji pokrýt stejnými čtvercovými dlaždicemi bez řezání a dlaždice mají být co největší. ${pocet ? 'Kolik dlaždic budeme potřebovat?' : 'Jak dlouhá bude strana jedné dlaždice?'}`;
    const uvaha = uvahaNsd(`Strana dlaždice musí dělit beze zbytku obě strany podlahy, ${a} cm i ${b} cm, a má být co největší.`);
    if (!pocet) return slovniPriklad(id, text, [a, b], 'nsd', uvaha, 'cm');
    return slovniPriklad(id, text, [a, b], 'nsd', uvaha, 'dlaždic', {
      nadpis: `Strana dlaždice je ${g} cm. Spočítáme, kolik dlaždic se vejde podél každé strany, a vynásobíme.`,
      kroky: [
        { popis: `Podél delší strany se vejde ${a / g} ${dlazdic(a / g)}, podél kratší ${b / g}.`, latex: `${a} : ${g} = ${a / g} \\qquad ${b} : ${g} = ${b / g}` },
        { popis: 'Dlaždice tvoří obdélník, jejich počet je součin.', latex: `${a / g} \\cdot ${b / g} = ${(a / g) * (b / g)}` },
      ],
      hodnota: (a / g) * (b / g),
      zaverTex: `\\text{potřebujeme } ${(a / g) * (b / g)} \\text{ dlaždic}`,
    });
  },
  // družstva: NSD = počet družstev
  (r, id) => {
    const [a, b] = dvojice(r, [3, 8], [2, 7], 8, 50);
    return slovniPriklad(
      id,
      `Na turnaj přišlo ${a} chlapců a ${b} dívek. Trenér chce vytvořit co nejvíc družstev tak, aby v každém byl stejný počet chlapců i stejný počet dívek a nikdo nezbyl. Kolik družstev vytvoří?`,
      [a, b],
      'nsd',
      uvahaNsd(`Počet družstev musí dělit ${a} i ${b} beze zbytku a má být co největší.`),
      'družstev',
    );
  },
  // autobusy: NSN = minuty
  (r, id) => {
    let a: number;
    let b: number;
    do {
      a = r.vyber([4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]);
      b = r.vyber([4, 5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30]);
    } while (a >= b || b % a === 0 || nsn([a, b]) > 120);
    return slovniPriklad(
      id,
      `Ze zastávky odjíždí autobus linky A každých ${a} minut a linky B každých ${b} minut. V 7:00 odjely oba autobusy současně. Za kolik minut odjedou zase současně?`,
      [a, b],
      'nsn',
      uvahaNsn(`Linka A odjíždí za ${a}, ${2 * a}, ${3 * a}, … minut, linka B za ${b}, ${2 * b}, … minut. Společný odjezd nastane v čase, který je násobkem ${a} i ${b}, a hledáme ten první.`),
      'minut',
    );
  },
  // kroky: NSN = vzdálenost
  (r, id) => {
    let a: number;
    let b: number;
    do {
      a = 5 * r.cislo(12, 18);
      b = 5 * r.cislo(8, 12);
    } while (nsn([a, b]) > 1500 || nsn([a, b]) === a * b || a % b === 0);
    return slovniPriklad(
      id,
      `Táta dělá kroky dlouhé ${a} cm, Petr kroky dlouhé ${b} cm. Vyrazí spolu ze stejného místa a stejnou nohou. Za kolik centimetrů poprvé šlápnou současně na stejné místo?`,
      [a, b],
      'nsn',
      uvahaNsn(`Táta šlape do vzdáleností ${a}, ${2 * a}, ${3 * a}, … cm, Petr do ${b}, ${2 * b}, … cm. Hledáme první vzdálenost, která je v obou řadách, tedy nejmenší číslo dělitelné ${a} i ${b}.`),
      'cm',
    );
  },
  // tréninky: NSN = dny
  (r, id) => {
    let a: number;
    let b: number;
    do {
      a = r.cislo(2, 8);
      b = r.cislo(3, 12);
    } while (a >= b || b % a === 0);
    return slovniPriklad(
      id,
      `Eva chodí plavat každý ${a}. den, Jana každý ${b}. den. Dnes se na bazénu potkaly. Za kolik dní se tam zase potkají?`,
      [a, b],
      'nsn',
      uvahaNsn(`Eva bude na bazénu za ${a}, ${2 * a}, ${3 * a}, … dní, Jana za ${b}, ${2 * b}, … dní. Hledáme první den, který je v obou řadách, tedy nejmenší číslo dělitelné ${a} i ${b}.`),
      'dní',
    );
  },
  // věže z kostek: NSN = výška
  (r, id) => {
    let a: number;
    let b: number;
    do {
      a = r.cislo(3, 12);
      b = r.cislo(3, 12);
    } while (a >= b || b % a === 0 || nsn([a, b]) === a * b);
    return slovniPriklad(
      id,
      `Ondra staví věž z kostek vysokých ${a} cm, Petr z kostek vysokých ${b} cm. Chtějí mít věže stejně vysoké a co nejnižší (aspoň jednu kostku). Jak vysoká bude každá věž?`,
      [a, b],
      'nsn',
      uvahaNsn(`Ondrova věž může být vysoká ${a}, ${2 * a}, ${3 * a}, … cm, Petrova ${b}, ${2 * b}, … cm. Hledáme nejmenší výšku, která je v obou řadách, tedy nejmenší číslo dělitelné ${a} i ${b}.`),
      'cm',
    );
  },
  // bonbony pro skupiny dětí: NSN
  (r, id) => {
    let a: number;
    let b: number;
    do {
      a = r.cislo(3, 10);
      b = r.cislo(4, 15);
    } while (a >= b || b % a === 0 || nsn([a, b]) > 120);
    return slovniPriklad(
      id,
      `Kolik nejméně bonbonů musí být v sáčku, aby šly rozdělit beze zbytku a rovným dílem mezi ${a} ${deti(a)} i mezi ${b} ${deti(b)}?`,
      [a, b],
      'nsn',
      uvahaNsn(`Počet bonbonů musí být dělitelný ${a} i ${b} a má být co nejmenší.`),
      'bonbonů',
    );
  },
];

function slovni(r: Rng, id: string): Priklad {
  return r.vyber(SLOVNI)(r, id);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'spolecniDelitele' | 'nsd' | 'nsn' | 'soudelna' | 'tri' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
  /** u úrovně 3: jen slovní úlohy (true), jen výpočty (false) */
  slovni?: boolean;
}

type Gen = (r: Rng, id: string) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: {
    spolecniDelitele: (r, id) => spolecniDeliteleP(r, id, 1),
    nsd: (r, id) => nsdP(r, id, 1),
    nsn: (r, id) => nsnP(r, id, 1),
    soudelna: (r, id) => soudelnaP(r, id, 1),
  },
  2: {
    nsd: (r, id) => nsdP(r, id, 2),
    nsn: (r, id) => nsnP(r, id, 2),
    soudelna: (r, id) => soudelnaP(r, id, 2),
    spolecniDelitele: (r, id) => spolecniDeliteleP(r, id, 2),
  },
  3: {
    tri: triP,
    nsd: (r, id) => nsdP(r, id, 3),
    nsn: (r, id) => nsnP(r, id, 3),
    slovni,
  },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['spolecniDelitele', 0.2], ['nsd', 0.25], ['nsn', 0.3], ['soudelna', 0.25]],
  2: [['nsd', 0.3], ['nsn', 0.3], ['soudelna', 0.2], ['spolecniDelitele', 0.2]],
  3: [['tri', 0.25], ['nsd', 0.1], ['nsn', 0.1], ['slovni', 0.55]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `n${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ && uroven === 3 && volby.slovni !== undefined) typ = volby.slovni ? 'slovni' : t < 0.5 ? 'tri' : t < 0.75 ? 'nsd' : 'nsn';
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (t < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r, id);
}
