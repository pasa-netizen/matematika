// Generátor příkladů k tématu 2.16: převody jednotek délky, obsahu a objemu, čtení stupnic.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-002-ZV9-004):
//   Na začátku „Přečte hodnoty ze stupnice na různých měřicích nástrojích (včetně úhloměru).“
//   Na cestě   „Vyjádří délku, obsah a objem v různých jednotkách stejné soustavy.“
//   Splněno    „Přečte hodnoty ze stupnice … i mezi vyznačenými dílky (interpolace).“, „Převádí
//              jednotky délky, obsahu a objemu v rámci standardní soustavy měření.“, „Vyjádří délku,
//              obsah a objem v jednotkách různých měrných soustav, pokud zná převodní vztahy.“
// Na webu:
//   1 = Na začátku – čtení stupnice na čárce (pravítko, teploměr, odměrný válec, váha, úhloměr),
//       hodnota dílku, převody délky mezi sousedními jednotkami
//   2 = Na cestě   – převody délky, obsahu a objemu (i litry a dm³), složený údaj (2 m 35 cm),
//       rozklad na dvě jednotky, porovnání údajů v různých jednotkách
//   3 = Splněno    – čtení mezi dílky, velké převody obsahu a objemu (km², ha, m³ ↔ ml), palce,
//       stopy, yardy a míle, sčítání údajů v různých jednotkách a slovní úlohy

import {
  cteniPostup,
  jednotka,
  operacePostup,
  porovnejPostup,
  prevodPostup,
  rozlozPostup,
  slozenyPostup,
  texJednotkyStupnice,
  texU,
  textU,
  type Jednotka,
  type Nastroj,
  type ReseniJ,
  type StupniceZadani,
  type Udaj,
} from './jednotky.ts';
import { delR, kratR, minusR, plusR, porovnejR, r, strR, texR, textR, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import type { Krok } from './zlomky.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const J = jednotka;
/** n/10^d jako přesné číslo */
const d = (n: number, mist = 0): R => r(n, 10 ** mist);

/** Odpověď: údaj v jednotce. */
const odpovedU = (v: R, j: Jednotka): Odpoved => ({ typ: 'velicina', hodnota: strR(v), jednotka: j.id, tex: texU(v, j) });

/** Náhodné číslo pro převod: celé, s jedním, nebo se dvěma desetinnými místy. */
function nahodne(r0: Rng, maxCele = 99, mist?: number): R {
  const m = mist ?? r0.vyber([0, 0, 1, 1, 2]);
  const k = 10 ** m;
  let n = r0.cislo(1, maxCele * k);
  if (m > 0 && n % 10 === 0) n += r0.cislo(1, 9);
  return d(n, m);
}

/** Číslo tak, aby převod dal rozumný výsledek (ne moc dlouhý zápis). */
function cisloProPrevod(r0: Rng, z: Jednotka, na: Jednotka): R {
  const k = delR(z.f, na.f);
  const nahoru = k.j !== 1n; // na větší jednotku
  if (!nahoru) return nahodne(r0, 99, r0.vyber([0, 1, 1, 2]));
  // na větší jednotku: celé číslo, většinou násobek desítek
  const n = r0.cislo(1, 9) * r0.vyber([1, 10, 10, 100]) + (r0.dalsi() < 0.4 ? r0.cislo(1, 9) : 0);
  return r(n);
}

const NAP_PREVOD = 'Na menší jednotku násobíš (vyjde větší číslo), na větší jednotku dělíš. Délka: schod je 10, mezi km a m 1 000. Obsah: schod je 100. Objem: schod je 1 000, $1\\ \\text{l} = 1\\ \\text{dm}^3$, $1\\ \\text{ml} = 1\\ \\text{cm}^3$.';
const NAP_STUPNICE = 'Vezmi dvě sousední popsané hodnoty, odečti je a rozdíl vyděl počtem dílků mezi nimi. To je hodnota jednoho dílku. Pak od popsané čárky přičti tolik dílků, kolik jich ukazatel ukazuje navíc.';

function prevodPriklad(id: string, u: Uroven, x: R, z: Jednotka, na: Jednotka, napoveda = NAP_PREVOD, pokyn = 'Převeď.'): Priklad {
  const res = prevodPostup(x, z, na);
  return {
    id,
    uroven: u,
    pokyn,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?\\ ${na.tex}`,
    odpoved: odpovedU(res.vysl!, na),
    reseni: [{ reseni: res }],
    jednotka: na.text,
    napoveda,
  };
}

/** Náhodná dvojice jednotek, náhodně obrácená. */
function dvojice(r0: Rng, seznam: [string, string][]): [Jednotka, Jednotka] {
  const [a, b] = r0.vyber(seznam);
  return r0.dalsi() < 0.5 ? [J(a), J(b)] : [J(b), J(a)];
}

// ---------------------------------------------------------------------------
// Stupnice

interface Sablona {
  nastroj: Nastroj;
  jednotka: string;
  od: R;
  dilek: R;
  dilku: number;
  popis: number;
}

function sablonaStupnice(r0: Rng, nastroj?: Nastroj): Sablona {
  const n = nastroj ?? r0.vyber<Nastroj>(['pravitko', 'teplomer', 'teplomer', 'valec', 'valec', 'vaha', 'uhlomer', 'obecna']);
  switch (n) {
    case 'pravitko':
      return { nastroj: n, jednotka: 'cm', od: r(0), dilek: d(1, 1), dilku: r0.vyber([50, 60, 80]), popis: 10 };
    case 'teplomer': {
      const t = r0.vyber([
        { od: -20, dilek: 1, dilku: 50, popis: 10 },
        { od: -10, dilek: 1, dilku: 40, popis: 5 },
        { od: -20, dilek: 2, dilku: 30, popis: 5 },
        { od: 30, dilek: 0.1, dilku: 60, popis: 10 },
        { od: -30, dilek: 2, dilku: 40, popis: 5 },
      ]);
      const dil = t.dilek === 0.1 ? d(1, 1) : r(t.dilek);
      return { nastroj: n, jednotka: '°C', od: r(t.od), dilek: dil, dilku: t.dilku, popis: t.popis };
    }
    case 'valec': {
      const t = r0.vyber([
        { dilek: 2, popis: 5, dilku: 50 },
        { dilek: 5, popis: 10, dilku: 40 },
        { dilek: 10, popis: 10, dilku: 50 },
        { dilek: 20, popis: 5, dilku: 50 },
        { dilek: 25, popis: 4, dilku: 40 },
      ]);
      return { nastroj: n, jednotka: 'ml', od: r(0), dilek: r(t.dilek), dilku: t.dilku, popis: t.popis };
    }
    case 'vaha': {
      const t = r0.vyber([
        { j: 'g', dilek: r(50), popis: 2, dilku: 20 },
        { j: 'g', dilek: r(20), popis: 5, dilku: 50 },
        { j: 'kg', dilek: d(1, 1), popis: 10, dilku: 50 },
        { j: 'kg', dilek: d(2, 1), popis: 5, dilku: 50 },
        { j: 'kg', dilek: d(5, 1), popis: 2, dilku: 40 },
      ]);
      return { nastroj: n, jednotka: t.j, od: r(0), dilek: t.dilek, dilku: t.dilku, popis: t.popis };
    }
    case 'uhlomer':
      return { nastroj: n, jednotka: '°', od: r(0), dilek: r(1), dilku: 180, popis: 10 };
    case 'obecna': {
      const t = r0.vyber([
        { od: 0, dilek: d(25, 2), popis: 4, dilku: 24, j: 'l' },
        { od: 100, dilek: r(25), popis: 4, dilku: 24, j: 'm' },
        { od: 0, dilek: d(5, 1), popis: 4, dilku: 24, j: 'km' },
        { od: 2, dilek: d(2, 1), popis: 5, dilku: 25, j: 'm' },
        { od: 0, dilek: r(250), popis: 4, dilku: 24, j: 'g' },
      ]);
      return { nastroj: n, jednotka: t.j, od: r(t.od), dilek: t.dilek, dilku: t.dilku, popis: t.popis };
    }
  }
}

/** Zadání stupnice s ukazatelem na čárce (k celé), nebo mezi čárkami (polovina). */
function stupniceZadani(r0: Rng, s: Sablona, pul: boolean): StupniceZadani {
  let k: number;
  do k = r0.cislo(1, s.dilku - 1);
  while (!pul && k % s.popis === 0 && r0.dalsi() < 0.85);
  const kk = pul ? r(2 * Math.min(k, s.dilku - 1) + 1, 2) : r(k);
  const h = plusR(s.od, kratR(s.dilek, kk));
  return { nastroj: s.nastroj, od: strR(s.od), dilek: strR(s.dilek), dilku: s.dilku, popis: s.popis, hodnota: strR(h), jednotka: s.jednotka };
}

const odpovedS = (v: R, j: string): Odpoved => ({ typ: 'velicina', hodnota: strR(v), jednotka: j, tex: `${texR(v)}${texJednotkyStupnice(j)}` });

const OTAZKY: Record<Nastroj, string> = {
  pravitko: 'Jak dlouhý je proužek u pravítka?',
  teplomer: 'Jakou teplotu ukazuje teploměr?',
  valec: 'Kolik mililitrů vody je v odměrném válci?',
  vaha: 'Kolik ukazuje ručička váhy?',
  uhlomer: 'Jak velký úhel ukazuje úhloměr?',
  obecna: 'Jakou hodnotu ukazuje šipka na stupnici?',
};

function cteni(r0: Rng, id: string, u: Uroven, pul: boolean): Priklad {
  const s = stupniceZadani(r0, sablonaStupnice(r0, pul ? r0.vyber<Nastroj>(['teplomer', 'valec', 'vaha', 'obecna']) : undefined), pul);
  const res = cteniPostup(s);
  return {
    id,
    uroven: u,
    pokyn: OTAZKY[s.nastroj] + (pul ? ' Ukazatel je mezi čárkami.' : ''),
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: odpovedS(res.vysl!, s.jednotka),
    reseni: [{ reseni: res }],
    jednotka: s.jednotka,
    stupnice: s,
    napoveda: pul ? `${NAP_STUPNICE} Když je ukazatel přesně uprostřed mezi čárkami, přičti ještě půl dílku.` : NAP_STUPNICE,
  };
}

function dilek(r0: Rng, id: string, u: Uroven): Priklad {
  const sab = sablonaStupnice(r0, r0.vyber<Nastroj>(['teplomer', 'valec', 'vaha', 'obecna']));
  const s = stupniceZadani(r0, sab, false);
  const res = cteniPostup(s, true);
  return {
    id,
    uroven: u,
    pokyn: 'Jaká je hodnota jednoho dílku stupnice?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: odpovedS(sab.dilek, s.jednotka),
    reseni: [{ reseni: res }],
    jednotka: s.jednotka,
    stupnice: s,
    napoveda: 'Vezmi dvě sousední popsané hodnoty a odečti je. Rozdíl vyděl počtem dílků (mezer mezi čárkami) mezi nimi.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 1

function stupnice1(r0: Rng, id: string, u: Uroven): Priklad {
  return cteni(r0, id, u, false);
}

function delka1(r0: Rng, id: string, u: Uroven): Priklad {
  const [z, na] = dvojice(r0, [['km', 'm'], ['m', 'dm'], ['m', 'cm'], ['dm', 'cm'], ['cm', 'mm'], ['m', 'mm']]);
  const nahoru = delR(z.f, na.f).j !== 1n;
  // na začátku jednodušší čísla: celá nebo s jedním desetinným místem
  const x = nahoru ? r(r0.cislo(1, 9) * r0.vyber([10, 100, 1000]) + (r0.dalsi() < 0.3 ? r0.cislo(1, 9) : 0)) : nahodne(r0, 20, r0.vyber([0, 1]));
  return prevodPriklad(id, u, x, z, na);
}

// ---------------------------------------------------------------------------
// Úroveň 2

const DELKA: [string, string][] = [['km', 'm'], ['km', 'cm'], ['m', 'cm'], ['m', 'mm'], ['dm', 'mm'], ['km', 'dm'], ['dm', 'cm'], ['cm', 'mm']];
const OBSAH: [string, string][] = [['m2', 'dm2'], ['m2', 'cm2'], ['dm2', 'cm2'], ['cm2', 'mm2'], ['dm2', 'mm2'], ['ha', 'a'], ['a', 'm2'], ['ha', 'm2']];
const OBJEM: [string, string][] = [['m3', 'dm3'], ['dm3', 'cm3'], ['cm3', 'mm3'], ['l', 'ml'], ['l', 'dl'], ['dl', 'ml'], ['hl', 'l'], ['l', 'dm3'], ['ml', 'cm3'], ['l', 'cm3'], ['dm3', 'ml'], ['m3', 'l']];

function prevodZ(seznam: [string, string][]) {
  return (r0: Rng, id: string, u: Uroven): Priklad => {
    const [z, na] = dvojice(r0, seznam);
    return prevodPriklad(id, u, cisloProPrevod(r0, z, na), z, na);
  };
}

const SLOZENE: [string, string, number][] = [
  ['m', 'cm', 100],
  ['km', 'm', 1000],
  ['m', 'mm', 1000],
  ['dm', 'cm', 10],
  ['l', 'ml', 1000],
  ['m2', 'dm2', 100],
  ['ha', 'a', 100],
  ['m3', 'dm3', 1000],
];

/** Počet menších jednotek, který ještě nedá celou větší (1 až k − 1). */
const zbytek = (r0: Rng, k: number) => (k <= 10 || r0.dalsi() < 0.3 ? r0.cislo(1, Math.min(9, k - 1)) : r0.cislo(10, k - 1));

function slozeny(r0: Rng, id: string, u: Uroven): Priklad {
  const [a, b, k] = r0.vyber(SLOZENE);
  const casti: Udaj[] = [
    { x: r(r0.cislo(1, 12)), j: J(a) },
    { x: r(zbytek(r0, k)), j: J(b) },
  ];
  const na = r0.dalsi() < 0.5 ? J(a) : J(b);
  const res = slozenyPostup(casti, na);
  return {
    id,
    uroven: u,
    pokyn: 'Převeď na jednu jednotku.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?\\ ${na.tex}`,
    odpoved: odpovedU(res.vysl!, na),
    reseni: [{ reseni: res }],
    jednotka: na.text,
    napoveda: `Převeď obě části na ${na.text} a sečti je. Pozor na nuly: třeba $5\\ \\text{cm} = 0{,}05\\ \\text{m}$, ne $0{,}5\\ \\text{m}$.`,
  };
}

function rozloz(r0: Rng, id: string, u: Uroven): Priklad {
  const [a, b, k] = r0.vyber(SLOZENE);
  const vetsi = J(a);
  const mensi = J(b);
  const cele = r0.cislo(1, 12);
  const zb = zbytek(r0, k);
  const vMensich = r(cele * k + zb);
  // zadání v menší, nebo ve větší jednotce
  const zMensi = r0.dalsi() < 0.5;
  const x = zMensi ? vMensich : delR(vMensich, r(k));
  const z = zMensi ? mensi : vetsi;
  const res = rozlozPostup(x, z, vetsi, mensi);
  return {
    id,
    uroven: u,
    pokyn: 'Doplň.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = ${texU(r(cele), vetsi)}\\ \\square\\ ${mensi.tex}`,
    odpoved: odpovedU(r(zb), mensi),
    reseni: [{ reseni: res }],
    jednotka: mensi.text,
    napoveda: `Celé ${vetsi.text} už jsou doplněné. Zbytek převeď na ${mensi.text}: $1\\ ${vetsi.tex} = ${texU(r(k), mensi)}$.`,
  };
}

function porovnej(r0: Rng, id: string, u: Uroven): Priklad {
  const [z, na] = dvojice(r0, [['km', 'm'], ['m', 'cm'], ['m', 'mm'], ['m2', 'dm2'], ['dm2', 'cm2'], ['ha', 'a'], ['a', 'm2'], ['l', 'ml'], ['dm3', 'cm3'], ['l', 'cm3'], ['m3', 'l'], ['hl', 'l']]);
  const x = cisloProPrevod(r0, z, na);
  const p = prevodPostup(x, z, na).vysl!;
  // druhý údaj: stejný, nebo trochu jiný (typická chyba o jeden řád, nebo blízké číslo)
  const t = r0.dalsi();
  let y: R;
  if (t < 0.25) y = p;
  else if (t < 0.55) y = r0.dalsi() < 0.5 ? kratR(p, r(10)) : delR(p, r(10));
  else {
    const krok = delR(p, r(r0.vyber([4, 5, 10, 20])));
    y = r0.dalsi() < 0.5 ? plusR(p, krok) : minusR(p, krok);
  }
  const a: Udaj = { x, j: z };
  const b: Udaj = { x: y, j: na };
  const [L, P] = r0.dalsi() < 0.5 ? [a, b] : [b, a];
  const res = porovnejPostup(L, P);
  return {
    id,
    uroven: u,
    pokyn: 'Porovnej.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex.replace('\\ ? \\', '\\ \\square \\'),
    odpoved: { typ: 'porovnani', znak: res.znak! },
    reseni: [{ reseni: res }],
    napoveda: 'Převeď oba údaje na stejnou jednotku (tu menší), pak porovnej čísla.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3

function stupnice3(r0: Rng, id: string, u: Uroven): Priklad {
  return cteni(r0, id, u, true);
}

const VELKE_OBSAH: [string, string][] = [['km2', 'ha'], ['km2', 'm2'], ['km2', 'a'], ['ha', 'm2'], ['ha', 'dm2'], ['m2', 'cm2'], ['m2', 'mm2'], ['a', 'dm2'], ['dm2', 'mm2']];
const VELKE_OBJEM: [string, string][] = [['m3', 'cm3'], ['m3', 'ml'], ['m3', 'hl'], ['hl', 'ml'], ['hl', 'dm3'], ['dm3', 'mm3'], ['l', 'mm3'], ['dl', 'cm3'], ['cl', 'ml'], ['m3', 'dl']];

const ANGLICKE: { z: string; na: string; zpet?: boolean }[] = [
  { z: 'in', na: 'cm' },
  { z: 'in', na: 'mm' },
  { z: 'ft', na: 'cm' },
  { z: 'ft', na: 'm' },
  { z: 'ft', na: 'in' },
  { z: 'yd', na: 'm' },
  { z: 'yd', na: 'ft' },
  { z: 'mi', na: 'm' },
  { z: 'mi', na: 'yd' },
  { z: 'in', na: 'cm', zpet: true },
  { z: 'ft', na: 'cm', zpet: true },
  { z: 'yd', na: 'm', zpet: true },
];

const VZTAH: Record<string, string> = {
  in: '1 palec (in) = 2,54 cm',
  ft: '1 stopa (ft) = 30,48 cm = 12 palců',
  yd: '1 yard (yd) = 0,9144 m = 3 stopy',
  mi: '1 míle (mi) = 1 609,344 m = 1 760 yardů',
};

function anglicke(r0: Rng, id: string, u: Uroven): Priklad {
  const v = r0.vyber(ANGLICKE);
  const a = J(v.z);
  const m = J(v.na);
  const n = r(v.z === 'mi' ? r0.cislo(1, 30) : r0.cislo(2, v.z === 'in' ? 60 : 40));
  if (v.zpet) {
    // metrický údaj, který vyjde v anglických jednotkách přesně
    const x = prevodPostup(n, a, m).vysl!;
    return prevodPriklad(id, u, x, m, a, `Převodní vztah: $1\\ ${a.tex} = ${a.id === 'yd' ? '0{,}9144\\ \\text{m}' : a.id === 'ft' ? '30{,}48\\ \\text{cm}' : '2{,}54\\ \\text{cm}'}$. Vyděl.`, `Převeď. Počítej s převodním vztahem ${VZTAH[a.id]}.`);
  }
  return prevodPriklad(id, u, n, a, m, 'Vynásob počet převodním vztahem. Když je převodní vztah v jiné jednotce, než chceš, převeď ještě výsledek.', `Převeď. Počítej s převodním vztahem ${VZTAH[a.id]}.`);
}

const OPERACE: [string, string, string][] = [
  ['m', 'cm', 'cm'],
  ['m', 'cm', 'm'],
  ['km', 'm', 'm'],
  ['km', 'm', 'km'],
  ['l', 'ml', 'ml'],
  ['l', 'ml', 'l'],
  ['l', 'dl', 'l'],
  ['ha', 'a', 'a'],
  ['m2', 'dm2', 'dm2'],
  ['m3', 'dm3', 'dm3'],
  ['dm3', 'ml', 'ml'],
];

function operace(r0: Rng, id: string, u: Uroven): Priklad {
  const [a, b, c] = r0.vyber(OPERACE);
  const A: Udaj = { x: nahodne(r0, 9, r0.vyber([0, 1])), j: J(a) };
  const k = delR(J(a).f, J(b).f);
  const B: Udaj = { x: r(r0.cislo(5, 95) * (k.c >= 1000n ? 10 : 1)), j: J(b) };
  const na = J(c);
  let op: '+' | '-' = r0.dalsi() < 0.5 ? '+' : '-';
  // rozdíl jen kladný
  if (op === '-' && porovnejR(kratR(A.x, A.j.f), kratR(B.x, B.j.f)) <= 0) op = '+';
  const res = operacePostup(A, op, B, na);
  return {
    id,
    uroven: u,
    pokyn: `Vypočítej a výsledek zapiš v ${na.text}.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?\\ ${na.tex}`,
    odpoved: odpovedU(res.vysl!, na),
    reseni: [{ reseni: res }],
    jednotka: na.text,
    napoveda: `Nejdřív převeď oba údaje na ${na.text}, teprve pak sčítej nebo odčítej.`,
  };
}

// ---------------------------------------------------------------------------
// Slovní úlohy

interface Slovni {
  text: string;
  uvaha: string;
  res: ReseniJ;
  odpoved: Odpoved;
  jednotka: string;
  napoveda: string;
}

/** Postup z kroků a převodu: nejdřív výpočet, pak převod výsledku. */
function sPrevodem(kroky: Krok[], x: R, z: Jednotka, na: Jednotka, zaverZleva: string): ReseniJ {
  const p = prevodPostup(x, z, na);
  return { zadaniTex: zaverZleva, kroky: [...kroky, { popis: `Převeď ${textU(x, z)} na ${na.text}.` }, ...p.kroky], zaverTex: `${zaverZleva} = ${texU(p.vysl!, na)}`, vysl: p.vysl, jednotka: na };
}

const SLOVNI: ((r0: Rng) => Slovni)[] = [
  // běh na oválu
  (r0) => {
    const L = r0.vyber([400, 250, 300]);
    const n = r0.cislo(3, 12);
    const m = J('m');
    const km = J('km');
    const res = sPrevodem([{ popis: `Uběhneš ${n}krát ${L} m:`, latex: `${n} \\cdot ${L} = ${n * L}` }], r(n * L), m, km, `${n} \\cdot ${L}\\ \\text{m}`);
    return {
      text: `Ovál na hřišti měří ${L} m. Kolik kilometrů uběhneš, když oběhneš ${n} kol?`,
      uvaha: 'Délku jednoho kola vynásobíme počtem kol a výsledek převedeme na kilometry.',
      res,
      odpoved: odpovedU(res.vysl!, km),
      jednotka: 'km',
      napoveda: `Spočítej, kolik metrů uběhneš, a převeď na km: $1\\ \\text{km} = 1\\,000\\ \\text{m}$.`,
    };
  },
  // pozemek v arech
  (r0) => {
    const a = r0.vyber([20, 25, 30, 40, 50]);
    const b = r0.vyber([10, 20, 40, 50, 60]);
    const ar = J('a');
    const res = sPrevodem([{ popis: 'Obsah obdélníku je délka krát šířka:', latex: `${a} \\cdot ${b} = ${a * b}` }], r(a * b), J('m2'), ar, `${a}\\ \\text{m} \\cdot ${b}\\ \\text{m}`);
    return {
      text: `Zahrada má tvar obdélníku ${a} m × ${b} m. Kolik arů má zahrada?`,
      uvaha: 'Spočítáme obsah v m² a převedeme ho na ary.',
      res,
      odpoved: odpovedU(res.vysl!, ar),
      jednotka: 'a',
      napoveda: 'Obsah obdélníku je délka krát šířka. Ar je čtverec 10 m × 10 m, tedy $1\\ \\text{a} = 100\\ \\text{m}^2$.',
    };
  },
  // nákup pití
  (r0) => {
    const n = r0.cislo(2, 6);
    const m = r0.cislo(2, 8);
    const ml = r0.vyber([330, 250, 500]);
    const l = J('l');
    const lahve = d(15 * n, 1);
    const plech = r(m * ml);
    const plechL = delR(plech, r(1000));
    const v = plusR(lahve, plechL);
    const res: ReseniJ = {
      zadaniTex: `${n} \\cdot 1{,}5\\ \\text{l} + ${m} \\cdot ${ml}\\ \\text{ml}`,
      kroky: [
        { popis: 'Láhve:', latex: `${n} \\cdot 1{,}5 = ${texR(lahve)}` },
        { popis: 'Plechovky:', latex: `${m} \\cdot ${ml} = ${texR(plech)}` },
        { popis: `Plechovky převeď na litry ($1\\ \\text{l} = 1\\,000\\ \\text{ml}$, vyděl 1 000):`, latex: `${texU(plech, J('ml'))} = ${texU(plechL, l)}` },
        { popis: 'Sečti:', latex: `${texR(lahve)} + ${texR(plechL)} = ${texR(v)}` },
      ],
      zaverTex: `${n} \\cdot 1{,}5\\ \\text{l} + ${m} \\cdot ${ml}\\ \\text{ml} = ${texU(v, l)}`,
      vysl: v,
      jednotka: l,
    };
    return {
      text: `Na oslavu jste koupili ${n} ${n <= 4 ? 'láhve' : 'láhví'} limonády po 1,5 l a ${m} ${m <= 4 ? 'plechovky' : 'plechovek'} džusu po ${ml} ml. Kolik litrů pití to je dohromady?`,
      uvaha: 'Spočítáme zvlášť láhve a plechovky, plechovky převedeme na litry a sečteme.',
      res,
      odpoved: odpovedU(v, l),
      jednotka: 'l',
      napoveda: 'Mililitry převeď na litry: vyděl 1 000. Pak sečti s litry z láhví.',
    };
  },
  // hrnky z konvice
  (r0) => {
    const h = r0.vyber([200, 250, 300]);
    const c = r0.cislo(4, 8);
    const V = delR(r(c * h), r(1000));
    const p = prevodPostup(V, J('l'), J('ml'));
    const res: ReseniJ = {
      zadaniTex: `${texU(V, J('l'))} : ${h}\\ \\text{ml}`,
      kroky: [{ popis: 'Objem konvice převeď na mililitry.' }, ...p.kroky, { popis: 'Vyděl objemem jednoho hrnku:', latex: `${texR(p.vysl!)} : ${h} = ${c}` }],
      zaverTex: `${texR(p.vysl!)} : ${h} = ${c}`,
    };
    return {
      text: `Do konvice se vejde ${textU(V, J('l'))} vody. Kolik hrnků po ${h} ml naplníš plnou konvicí?`,
      uvaha: 'Obě množství musí být ve stejné jednotce. Převedeme litry na mililitry a vydělíme.',
      res,
      odpoved: { typ: 'cislo', hodnota: c },
      jednotka: 'hrnků',
      napoveda: '$1\\ \\text{l} = 1\\,000\\ \\text{ml}$. Převeď objem konvice na ml a vyděl objemem hrnku.',
    };
  },
  // odhad délky kroky (nestandardní jednotka)
  (r0) => {
    const k = r0.cislo(55, 75);
    const n = r0.cislo(4, 20) * 10;
    const m = J('m');
    const res = sPrevodem([{ popis: `${n} kroků po ${k} cm:`, latex: `${n} \\cdot ${k} = ${n * k}` }], r(n * k), J('cm'), m, `${n} \\cdot ${k}\\ \\text{cm}`);
    return {
      text: `Tvůj krok měří asi ${k} cm. Chodbu školy jsi přešel/a na ${n} kroků. Kolik metrů asi měří chodba?`,
      uvaha: 'Délku jednoho kroku vynásobíme počtem kroků a centimetry převedeme na metry.',
      res,
      odpoved: odpovedU(res.vysl!, m),
      jednotka: 'm',
      napoveda: 'Vynásob počet kroků délkou kroku. Centimetry převeď na metry: vyděl 100.',
    };
  },
  // úhlopříčka televize v palcích
  (r0) => {
    const x = r0.vyber([32, 40, 43, 50, 55, 65, 75]);
    const cm = J('cm');
    const res = prevodPostup(r(x), J('in'), cm);
    return {
      text: `Úhlopříčka televize je ${x} palců. Kolik je to centimetrů? Počítej s tím, že 1 palec = 2,54 cm.`,
      uvaha: 'Počet palců vynásobíme převodním vztahem.',
      res,
      odpoved: odpovedU(res.vysl!, cm),
      jednotka: 'cm',
      napoveda: `Vynásob: $${x} \\cdot 2{,}54$.`,
    };
  },
  // letadlo ve stopách
  (r0) => {
    const x = r0.cislo(28, 40) * 1000;
    const m = J('m');
    const res = prevodPostup(r(x), J('ft'), m);
    return {
      text: `Letadlo letí ve výšce ${textR(r(x))} stop. Kolik je to metrů? Počítej s tím, že 1 stopa = 30,48 cm.`,
      uvaha: 'Výšku ve stopách vynásobíme převodním vztahem a centimetry převedeme na metry.',
      res,
      odpoved: odpovedU(res.vysl!, m),
      jednotka: 'm',
      napoveda: 'Vynásob počet stop číslem 30,48. Vyjde výška v cm, tu převeď na metry (vyděl 100).',
    };
  },
  // stuha
  (r0) => {
    const delka = r0.cislo(3, 8);
    const kus = r0.vyber([25, 30, 35, 40, 45]);
    const n = r0.cislo(2, Math.floor((delka * 100) / kus) - 1);
    const zbytek = delka * 100 - n * kus;
    const cm = J('cm');
    const res: ReseniJ = {
      zadaniTex: `${delka}\\ \\text{m} - ${n} \\cdot ${kus}\\ \\text{cm}`,
      kroky: [
        { popis: 'Celou stuhu převeď na centimetry:', latex: `${delka}\\ \\text{m} = ${delka * 100}\\ \\text{cm}` },
        { popis: 'Odstřižené kusy:', latex: `${n} \\cdot ${kus} = ${n * kus}` },
        { popis: 'Odečti:', latex: `${delka * 100} - ${n * kus} = ${zbytek}` },
      ],
      zaverTex: `${delka}\\ \\text{m} - ${n} \\cdot ${kus}\\ \\text{cm} = ${zbytek}\\ \\text{cm}`,
      vysl: r(zbytek),
      jednotka: cm,
    };
    return {
      text: `Stuha je dlouhá ${delka} m. Odstřihneš z ní ${n} ${n <= 4 ? 'kusy' : 'kusů'} po ${kus} cm. Kolik centimetrů stuhy zbude?`,
      uvaha: 'Délku stuhy převedeme na centimetry a odečteme všechny odstřižené kusy.',
      res,
      odpoved: odpovedU(r(zbytek), cm),
      jednotka: 'cm',
      napoveda: `$${delka}\\ \\text{m} = ${delka * 100}\\ \\text{cm}$. Odečti ${n}krát ${kus} cm.`,
    };
  },
  // sirup
  (r0) => {
    const davka = r0.vyber([5, 10]);
    const krat = r0.vyber([2, 3]);
    const dni = r0.vyber([5, 6, 8, 10]);
    const ml = davka * krat * dni;
    const V = delR(r(ml), r(1000));
    const p = prevodPostup(V, J('l'), J('ml'));
    const res: ReseniJ = {
      zadaniTex: `${texU(V, J('l'))}`,
      kroky: [
        { popis: 'Lahvičku převeď na mililitry.' },
        ...p.kroky,
        { popis: 'Za den vypiješ:', latex: `${krat} \\cdot ${davka} = ${krat * davka}` },
        { popis: 'Na kolik dní sirup vystačí:', latex: `${ml} : ${krat * davka} = ${dni}` },
      ],
      zaverTex: `${ml} : ${krat * davka} = ${dni}`,
    };
    return {
      text: `V lahvičce je ${textU(V, J('l'))} sirupu. Užíváš ${krat}krát denně ${davka} ml. Na kolik dní sirup vystačí?`,
      uvaha: 'Objem lahvičky převedeme na mililitry a vydělíme tím, co vypiješ za den.',
      res,
      odpoved: { typ: 'cislo', hodnota: dni },
      jednotka: 'dní',
      napoveda: '$1\\ \\text{l} = 1\\,000\\ \\text{ml}$. Spočítej, kolik ml vypiješ za den, a vyděl.',
    };
  },
  // pole v hektarech
  (r0) => {
    const x = nahodne(r0, 9, 1);
    const m2 = J('m2');
    const res = prevodPostup(x, J('ha'), m2);
    return {
      text: `Pole má rozlohu ${textU(x, J('ha'))}. Kolik je to metrů čtverečních?`,
      uvaha: 'Hektar je čtverec 100 m × 100 m, tedy 10 000 m².',
      res,
      odpoved: odpovedU(res.vysl!, m2),
      jednotka: 'm²',
      napoveda: '$1\\ \\text{ha} = 100\\ \\text{a} = 10\\,000\\ \\text{m}^2$. Násob 10 000.',
    };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(SLOVNI)(r0);
  return {
    id,
    uroven: u,
    slovni: x.text,
    zadaniTex: x.res.zadaniTex,
    odpoved: x.odpoved,
    reseni: [{ nadpis: x.uvaha, reseni: x.res }],
    jednotka: x.jednotka,
    napoveda: x.napoveda,
  };
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'stupnice'
  | 'dilek'
  | 'delka'
  | 'delka2'
  | 'obsah'
  | 'objem'
  | 'slozeny'
  | 'rozloz'
  | 'porovnej'
  | 'interpolace'
  | 'obsah3'
  | 'objem3'
  | 'anglicke'
  | 'operace'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { stupnice: stupnice1, dilek, delka: delka1 },
  2: { delka2: prevodZ(DELKA), obsah: prevodZ(OBSAH), objem: prevodZ(OBJEM), slozeny, rozloz, porovnej },
  3: { interpolace: stupnice3, obsah3: prevodZ(VELKE_OBSAH), objem3: prevodZ(VELKE_OBJEM), anglicke, operace, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['stupnice', 0.45], ['dilek', 0.2], ['delka', 0.35]],
  2: [['delka2', 0.17], ['obsah', 0.2], ['objem', 0.2], ['slozeny', 0.14], ['rozloz', 0.12], ['porovnej', 0.17]],
  3: [['interpolace', 0.18], ['obsah3', 0.14], ['objem3', 0.14], ['anglicke', 0.14], ['operace', 0.12], ['slovni', 0.28]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const t = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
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
  return TYPY[uroven][typ]!(r0, `j${uroven}-${typ}-${seed}`, uroven);
}
