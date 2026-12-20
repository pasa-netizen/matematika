// Generátor příkladů k tématu 2.41 (aritmetický průměr). Úrovně podle metodické podpory RVP ZV 2025
// u MAT-MAT-004-ZV9-012:
//   Na začátku: „Určí aritmetický průměr souboru dat.“ (ilustrativní úloha: stránky přečtené od pondělí
//     do pátku, jeden den nula): průměr čísel, průměr ze slovní úlohy, průměr ze sloupcového diagramu,
//     součet z průměru;
//   Na cestě: „Řeší úlohy včetně úloh z reálného světa, ve kterých se počítá průměr …“, „Popíše dopad
//     přidání nebo odebrání určité hodnoty ze souboru dat na průměr …“ (ilustrativní úloha: Tereza a góly,
//     kolik nejméně v posledním zápase): průměr desetinných čísel, průměrná známka z tabulky, chybějící
//     hodnota, „aspoň“, nový průměr po přidání hodnoty, jak se průměr změní;
//   Splněno: „Určí a popíše aritmetický průměr … různých souborů dat“: společný průměr dvou skupin
//     (Wikipedie, Vážený průměr), průměr po odebrání hodnoty, oprava chybně zapsané hodnoty, průměr
//     z diagramu četností.
// Data jsou smyšlená (běžné situace ze školy a z domova), výpočty dělá knihovna statistika.ts.

import {
  chybejiciPostup,
  cS,
  mist,
  naRadText,
  opravaPostup,
  prumerPostup,
  seznamText,
  soucet,
  spojeniPostup,
  tabulkaHodnot,
  vazenyPostup,
  vlivPostup,
  xS,
  zmenaPrumeruPostup,
  osaSloupcu,
  SMERY,
  type ReseniS,
  type Smer,
} from './statistika.ts';
import type { DiagramZadani } from './grafy.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

export type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Společné pomůcky (používá i generator-median.ts)

export const zamichej = <T,>(rr: Rng, a: readonly T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Odpověď: desetinné (i celé) číslo; d = přesně tolik desetinných míst (zaokrouhlený výsledek). */
export function odpDes(x: number, d?: number): Odpoved {
  if (d !== undefined) return { typ: 'desetinne', hodnota: { n: Math.round(x * 10 ** d), d }, mist: d };
  const m = mist(x);
  return { typ: 'desetinne', hodnota: { n: Math.round(x * 10 ** m), d: m } };
}
export const odpCislo = (n: number): Odpoved => ({ typ: 'cislo', hodnota: n });

/** Tvar podstatného jména po číslovce: 1 den, 2–4 dny, 5 dní. */
export const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);

/** Krátký otisk textu (kontrolní test podle zadaniTex pozná, že se příklad opakuje). */
function otisk(t: string): string {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

export function priklad(id: string, u: Uroven, slovni: string, r: ReseniS, odpoved: Odpoved, napoveda: string, diagram?: DiagramZadani, jednotka?: string): Priklad {
  return { id, uroven: u, slovni, zadaniTex: `${r.zadaniTex}\\ \\text{${otisk(slovni + JSON.stringify(diagram ?? ''))}}`, odpoved, reseni: [{ reseni: r }], jednotka, diagram, napoveda };
}

/** Seznam „4, 8, 6 a 10“ (u desetinných čísel středníky). */
export function vycet(data: number[]): string {
  const t = seznamText(data);
  const sep = t.includes('; ') ? '; ' : ', ';
  const c = t.split(sep);
  return c.length < 2 ? t : `${c.slice(0, -1).join(sep)} a ${c.at(-1)}`;
}

/** n celých čísel v rozsahu [lo, hi] s celým průměrem (poslední se dopočítá). */
export function sCelymPrumerem(rr: Rng, n: number, lo: number, hi: number, volby: { nula?: boolean; ruzna?: boolean } = {}): number[] {
  for (let pokus = 0; pokus < 500; pokus++) {
    const d = Array.from({ length: n - 1 }, () => rr.cislo(lo, hi));
    if (volby.nula) d[rr.cislo(0, n - 2)] = 0;
    const s = d.reduce((a, b) => a + b, 0);
    const kandidati: number[] = [];
    for (let x = lo; x <= hi; x++) if ((s + x) % n === 0) kandidati.push(x);
    if (!kandidati.length) continue;
    const x = rr.vyber(kandidati);
    const vse = zamichej(rr, [...d, x]);
    if (volby.nula && vse[vse.length - 1] === 0) continue;
    if (volby.ruzna !== false && new Set(vse).size < Math.min(n, 3)) continue;
    return vse;
  }
  throw new Error('sCelymPrumerem: nepodařilo se');
}

// ---------------------------------------------------------------------------
// Kontexty

interface Kontext {
  /** úvodní věta s daty */
  veta: (data: number[], jmeno: Jmeno) => string;
  otazka: (jmeno: Jmeno) => string;
  jednotka: string;
  rozsah: [number, number];
  /** může mít jedna hodnota nulu (den bez čtení, zápas bez gólu) */
  nula?: boolean;
  /** popisky do sloupcového diagramu */
  kategorie?: string[];
  popisY?: string;
}
interface Jmeno {
  j: string;
  /** koncovka minulého času: „“ nebo „a“ */
  a: string;
  /** 2. pád */
  koho: string;
}
const JMENA: Jmeno[] = [
  { j: 'Jana', a: 'a', koho: 'Jany' },
  { j: 'Petr', a: '', koho: 'Petra' },
  { j: 'Eliška', a: 'a', koho: 'Elišky' },
  { j: 'Tomáš', a: '', koho: 'Tomáše' },
  { j: 'Adéla', a: 'a', koho: 'Adély' },
  { j: 'Matyáš', a: '', koho: 'Matyáše' },
];
const DNY = ['pondělí', 'úterý', 'středu', 'čtvrtek', 'pátek', 'sobotu', 'neděli'];
const DNY_K = ['po', 'út', 'st', 'čt', 'pá', 'so', 'ne'];
const KONTEXTY: Kontext[] = [
  {
    veta: (d, j) => `${j.j} četl${j.a} knihu. Od pondělí ${d.length === 5 ? 'do pátku' : `do ${['', '', '', 'středy', 'čtvrtka', 'pátku', 'soboty', 'neděle'][d.length]}`} přečetl${j.a} postupně ${vycet(d)} stran${d.includes(0) ? ' (v den s nulou nečetl' + j.a + ')' : ''}.`,
    otazka: (j) => `Kolik stran přečetl${j.a} ${j.j} v průměru za den?`,
    jednotka: 'stran',
    rozsah: [8, 40],
    nula: true,
    kategorie: DNY_K,
    popisY: 'počet stran',
  },
  {
    veta: (d) => `Fotbalový tým odehrál ${d.length} ${tvar(d.length, ['zápas', 'zápasy', 'zápasů'])}. Počty gólů, které v nich dal: ${vycet(d)}.`,
    otazka: () => 'Kolik gólů dal tým v průměru na zápas?',
    jednotka: 'gólů',
    rozsah: [1, 7],
    nula: true,
  },
  {
    veta: (d, j) => `${j.j} si ${d.length} ${tvar(d.length, ['den', 'dny', 'dní'])} zapisoval${j.a}, kolik minut trvala cesta do školy: ${vycet(d)} minut.`,
    otazka: () => 'Kolik minut trvala cesta v průměru?',
    jednotka: 'min',
    rozsah: [12, 30],
  },
  {
    veta: (d) => `V poledne naměřili na školním teploměru ${d.length} ${tvar(d.length, ['den', 'dny', 'dní'])} po sobě ${vycet(d)} °C.`,
    otazka: () => 'Jaká byla průměrná polední teplota?',
    jednotka: '°C',
    rozsah: [8, 26],
    kategorie: DNY_K,
    popisY: 'teplota (°C)',
  },
  {
    veta: (d) => `${d.length} ${tvar(d.length, ['kamarád si koupil', 'kamarádi si koupili', 'kamarádů si koupilo'])} svačinu. Utratili ${vycet(d)} Kč.`,
    otazka: () => 'Kolik korun utratil jeden kamarád v průměru?',
    jednotka: 'Kč',
    rozsah: [25, 90],
  },
  {
    veta: (d) => `Ve škole je ${d.length} tříd. Mají ${vycet(d)} žáků.`,
    otazka: () => 'Kolik žáků má jedna třída v průměru?',
    jednotka: 'žáků',
    rozsah: [18, 30],
  },
  {
    veta: (d, j) => `${j.j} hrál${j.a} ${d.length}krát počítačovou hru a získal${j.a} ${vycet(d)} bodů.`,
    otazka: (j) => `Kolik bodů získával${j.a} v průměru za jednu hru?`,
    jednotka: 'bodů',
    rozsah: [20, 95],
    kategorie: ['1. hra', '2. hra', '3. hra', '4. hra', '5. hra', '6. hra', '7. hra'],
    popisY: 'počet bodů',
  },
];

const NAPOVEDA_PRUMER = 'Sečti všechny hodnoty a součet vyděl tím, kolik hodnot je. Nulu taky počítej.';

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const prumerCisel: Gen = (rr, id, u) => {
  const n = rr.cislo(3, 6);
  const data = sCelymPrumerem(rr, n, 1, 30);
  const r = prumerPostup(data);
  return priklad(id, u, `Vypočítej aritmetický průměr čísel ${vycet(data)}.`, r, odpDes(r.prumer), NAPOVEDA_PRUMER);
};

const prumerSlovni: Gen = (rr, id, u) => {
  const k = rr.vyber(KONTEXTY);
  const j = rr.vyber(JMENA);
  const n = rr.cislo(4, k.kategorie ? Math.min(7, k.kategorie.length) : 7);
  const data = sCelymPrumerem(rr, n, k.rozsah[0], k.rozsah[1], { nula: k.nula && rr.dalsi() < 0.4 });
  const r = prumerPostup(data);
  return priklad(id, u, `${k.veta(data, j)} ${k.otazka(j)}`, r, odpDes(r.prumer), NAPOVEDA_PRUMER, undefined, k.jednotka);
};

const prumerZGrafu: Gen = (rr, id, u) => {
  const k = rr.vyber(KONTEXTY.filter((x) => x.kategorie));
  const j = rr.vyber(JMENA);
  const n = rr.cislo(4, 6);
  // hodnoty na dílcích osy: s dílkem 2 nebo 5 sudé / násobky pěti
  const krok = k.rozsah[1] > 30 ? 5 : 2;
  const lo = Math.ceil(k.rozsah[0] / krok);
  const hi = Math.floor(k.rozsah[1] / krok);
  const dilky = sCelymPrumerem(rr, n, lo, hi);
  const data = dilky.map((x) => x * krok);
  const osa: [number, number, number] = [0, (hi + 1) * krok, krok];
  const g: DiagramZadani = { druh: 'sloupcovy', kategorie: k.kategorie!.slice(0, n), rady: [{ nazev: k.popisY!, hodnoty: data }], osa, popisY: k.popisY };
  const r = prumerPostup(data);
  r.kroky.unshift({ popis: `Přečti hodnoty v diagramu (jeden dílek osy je ${krok}): ${vycet(data)}.` });
  const co = k.popisY === 'teplota (°C)' ? 'polední teplotu v několika dnech po sobě' : k.popisY === 'počet stran' ? `, kolik stran přečetl${j.a} ${j.j} v jednotlivých dnech` : `, kolik bodů získal${j.a} ${j.j} v jednotlivých hrách`;
  return priklad(id, u, `Diagram ukazuje${co.startsWith(',') ? '' : ' '}${co}. ${k.otazka(j)}`, r, odpDes(r.prumer), `Nejdřív přečti výšky všech sloupců (dílek je ${krok}). Pak je sečti a součet vyděl počtem sloupců.`, g, k.jednotka);
};

const soucetZPrumeru: Gen = (rr, id, u) => {
  const n = rr.cislo(3, 8);
  const p = rr.cislo(4, 60);
  const varianty = [
    { t: `Aritmetický průměr ${n} čísel je ${p}. Jaký je jejich součet?`, j: undefined },
    { t: `${n} ${tvar(n, ['kamarád utratil', 'kamarádi utratili', 'kamarádů utratilo'])} za lístky do kina v průměru ${p * 5} Kč. Kolik korun utratili dohromady?`, j: 'Kč', p: p * 5 },
    { t: `Turisté šli ${n} ${tvar(n, ['den', 'dny', 'dní'])} a ušli v průměru ${p > 30 ? p - 25 : p} km za den. Kolik kilometrů ušli celkem?`, j: 'km', p: p > 30 ? p - 25 : p },
  ];
  const v = rr.vyber(varianty);
  const pp = v.p ?? p;
  const s = pp * n;
  const r: ReseniS = {
    kroky: [
      { popis: `Průměr je součet dělený počtem hodnot. Platí proto i obráceně: součet je průměr krát počet hodnot.`, latex: `${cS(pp)} \\cdot ${n} = ${cS(s)}` },
      { popis: `Představ si, že by všechny hodnoty byly stejné, každá přesně ${xS(pp)}. Jejich součet je pak ${xS(s)}.` },
    ],
    zadaniTex: '\\text{součet}',
    zaverTex: `${cS(pp)} \\cdot ${n} = ${cS(s)}`,
  };
  return priklad(id, u, v.t, r, odpCislo(s), 'Průměr = součet : počet. Obráceně: součet = průměr · počet.', undefined, v.j);
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const prumerDesetinny: Gen = (rr, id, u) => {
  const varianty = [
    { veta: (d: number[]) => `Pět kamarádů skákalo do dálky. Skočili ${vycet(d)} m.`, otazka: 'Jaký byl průměrný skok?', j: 'm', lo: 25, hi: 42, n: 5 },
    { veta: (d: number[]) => `Běžci uběhli 60 m za ${vycet(d)} s.`, otazka: 'Jaký byl průměrný čas?', j: 's', lo: 78, hi: 112, n: 4 },
    { veta: (d: number[]) => `Balíčky s ovocem váží ${vycet(d)} kg.`, otazka: 'Kolik váží jeden balíček v průměru?', j: 'kg', lo: 8, hi: 30, n: 5 },
    { veta: (d: number[]) => `Rodina za čtyři týdny ujela autem ${vycet(d)} km.`, otazka: 'Kolik kilometrů ujela v průměru za týden?', j: 'km', lo: 1100, hi: 2600, n: 4 },
  ];
  const v = rr.vyber(varianty);
  let data: number[] = [];
  for (;;) {
    data = Array.from({ length: v.n }, () => rr.cislo(v.lo, v.hi) / 10);
    const p = soucet(data) / v.n;
    if (mist(p) <= 2 && new Set(data).size === v.n) break;
  }
  const r = prumerPostup(data);
  return priklad(id, u, `${v.veta(data)} ${v.otazka}`, r, odpDes(r.prumer), 'Desetinná čísla sečti pod sebou (čárka pod čárkou). Součet vyděl počtem hodnot.', undefined, v.j);
};

const prumerZnamek: Gen = (rr, id, u) => {
  let c: number[] = [];
  let r: ReturnType<typeof vazenyPostup>;
  for (;;) {
    c = [rr.cislo(2, 9), rr.cislo(3, 10), rr.cislo(2, 8), rr.cislo(0, 5), rr.cislo(0, 3)];
    r = vazenyPostup([1, 2, 3, 4, 5], c, { co: 'žáků' });
    if (soucet(c) >= 15 && soucet(c) <= 30) break;
  }
  const d = tabulkaHodnot('známka', [1, 2, 3, 4, 5], c);
  return priklad(
    id,
    u,
    `Tabulka ukazuje, jaké známky dostali žáci třídy z písemky. Jaká je průměrná známka třídy?${r.presne ? '' : ' Zaokrouhli ji na setiny.'}`,
    r,
    r.presne ? odpDes(r.prumer) : odpDes(r.prumer, 2),
    'Každou známku vynásob počtem žáků, kteří ji dostali, a součiny sečti. Součet vyděl počtem všech žáků, ne pěti.',
    d,
  );
};

const chybejici: Gen = (rr, id, u) => {
  const n = rr.cislo(4, 6);
  const data = sCelymPrumerem(rr, n, 3, 40);
  const p = soucet(data) / n;
  const zname = data.slice(0, -1);
  const r = chybejiciPostup(zname, p, n);
  const j = rr.vyber(JMENA);
  const varianty = [
    `Aritmetický průměr ${n} čísel je ${xS(p)}. Známe z nich čísla ${vycet(zname)}. Jaké je poslední číslo?`,
    `${j.j} psal${j.a} ${n} ${tvar(n, ['test', 'testy', 'testů'])} a má z nich průměr ${xS(p)} bodů. V prvních ${n - 1} testech získal${j.a} ${vycet(zname)} bodů. Kolik bodů získal${j.a} v posledním testu?`,
  ];
  const t = rr.vyber(varianty);
  return priklad(id, u, t, r, odpDes(r.hodnota), 'Spočítej součet všech hodnot: průměr krát počet. Pak od něj odečti součet známých hodnot.', undefined, t.includes('bodů') ? 'bodů' : undefined);
};

const aspon: Gen = (rr, id, u) => {
  const j = rr.vyber(JMENA);
  const varianty = [
    { co: 'gólů', cil: rr.cislo(2, 4), lo: 0, hi: 6, n: rr.cislo(4, 6), t: (z: number[], cil: number, n: number) => `${j.j} hraje hokej a chce mít na konci sezóny průměr aspoň ${cil} ${tvar(cil, ['gól', 'góly', 'gólů'])} na zápas. Počty ${j.a ? 'jejích' : 'jeho'} gólů v prvních ${n - 1} zápasech: ${vycet(z)}. Čeká ${j.a ? 'ji' : 'ho'} ještě jeden zápas. Kolik gólů musí dát nejméně?` },
    { co: 'bodů', cil: rr.cislo(14, 18), lo: 8, hi: 20, n: 5, t: (z: number[], cil: number, n: number) => `Na vysvědčení dostane ${j.j} jedničku, když bude mít z ${n} testů průměr aspoň ${cil} bodů. Z prvních ${n - 1} testů má ${vycet(z)} bodů. Každý test má nejvýš 20 bodů. Kolik bodů potřebuje v posledním testu nejméně?` },
  ];
  const v = rr.vyber(varianty);
  let z: number[] = [];
  let x = 0;
  for (;;) {
    z = Array.from({ length: v.n - 1 }, () => rr.cislo(v.lo, v.hi));
    x = v.cil * v.n - soucet(z);
    if (x > v.lo && x <= (v.co === 'bodů' ? 20 : v.hi + 2) && z.some((y) => y < v.cil)) break;
  }
  const r = chybejiciPostup(z, v.cil, v.n, { aspon: true });
  return priklad(id, u, v.t(z, v.cil, v.n), r, odpDes(r.hodnota), 'Aby průměr byl aspoň takový, musí být součet všech hodnot aspoň průměr krát počet. Odečti, co už má.', undefined, v.co);
};

const pridani: Gen = (rr, id, u) => {
  for (;;) {
    const n = rr.cislo(3, 9);
    const p = rr.cislo(5, 30);
    const p2 = p + rr.vyber([-3, -2, -1, 1, 2, 3, 4]);
    const x = p2 * (n + 1) - p * n;
    if (x <= 0 || x === p) continue;
    const r = zmenaPrumeruPostup(p, n, x, 'pridat');
    const j = rr.vyber(JMENA);
    const t = rr.vyber([
      `Průměr ${n} čísel je ${p}. Přidáme k nim číslo ${x}. Jaký bude průměr všech ${n + 1} čísel?`,
      `${j.j} napsal${j.a} ${n} ${tvar(n, ['test', 'testy', 'testů'])} a má z nich průměr ${p} bodů. V dalším testu získal${j.a} ${x} bodů. Jaký je ${j.a ? 'její' : 'jeho'} průměr teď?`,
    ]);
    return priklad(id, u, t, r, odpDes(r.prumer), 'Průměry nesčítej. Spočítej původní součet (průměr krát počet), přičti novou hodnotu a vyděl novým počtem.', undefined, t.includes('bodů') ? 'bodů' : undefined);
  }
};

const vlivPrumer: Gen = (rr, id, u) => {
  for (;;) {
    const n = rr.cislo(4, 6);
    const data = sCelymPrumerem(rr, n, 2, 30);
    const p = soucet(data) / n;
    const co = rr.vyber(['pridat', 'odebrat'] as const);
    let x: number;
    if (co === 'pridat') x = rr.vyber([p, p + rr.cislo(2, 9), Math.max(0, p - rr.cislo(2, 9))]);
    else x = rr.vyber(data);
    if (co === 'pridat' && x === p && rr.dalsi() < 0.5) continue;
    const r = vlivPostup(data, { co, x }, 'prumer');
    const moznosti = (['zvysi', 'snizi', 'stejne'] as Smer[]).map((s) => SMERY[s].charAt(0).toUpperCase() + SMERY[s].slice(1));
    r.zaverTex = `\\text{${moznosti[['zvysi', 'snizi', 'stejne'].indexOf(r.smer)]}}`;
    return priklad(
      id,
      u,
      `Čísla ${vycet(data)} mají průměr ${xS(p)}. ${co === 'pridat' ? `Přidáme k nim číslo ${xS(x)}.` : `Odebereme z nich číslo ${xS(x)}.`} Jak se změní průměr?`,
      r,
      { typ: 'volba', moznosti, spravne: ['zvysi', 'snizi', 'stejne'].indexOf(r.smer) },
      'Porovnej přidávanou (odebíranou) hodnotu s průměrem. Větší hodnota průměr táhne nahoru, menší dolů.',
    );
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const spojeni: Gen = (rr, id, u) => {
  const n1 = rr.cislo(12, 30);
  let n2 = rr.cislo(12, 30);
  if (n2 === n1) n2++;
  const p1 = rr.cislo(10, 40);
  let p2 = rr.cislo(10, 40);
  if (p2 === p1) p2 += 3;
  const r = spojeniPostup([
    { nazev: '6. A', n: n1, p: p1 },
    { nazev: '6. B', n: n2, p: p2 },
  ]);
  const presne = mist((n1 * p1 + n2 * p2) / (n1 + n2)) <= 2;
  return priklad(
    id,
    u,
    `Třída 6. A má ${n1} žáků a v testu získali v průměru ${p1} bodů. Třída 6. B má ${n2} žáků a průměr ${p2} bodů. Jaký je průměr bodů všech žáků obou tříd dohromady?${presne ? '' : ` Zaokrouhli ${naRadText(2)}.`}`,
    r,
    presne ? odpDes(r.prumer) : odpDes(r.prumer, 2),
    'Průměr průměrů nestačí, třídy jsou různě velké. Spočítej součet bodů každé třídy (průměr krát počet žáků), sečti a vyděl počtem všech žáků.',
    undefined,
    'bodů',
  );
};

const odebrani: Gen = (rr, id, u) => {
  for (;;) {
    const n = rr.cislo(5, 11);
    const p = rr.cislo(160, 190);
    const p2 = p + rr.vyber([-2, -1, 1, 2]);
    const x = p * n - p2 * (n - 1);
    if (x < 150 || x > 205) continue;
    const r = zmenaPrumeruPostup(p, n, x, 'odebrat');
    return priklad(
      id,
      u,
      `Průměrná výška ${n} hráčů basketbalového týmu je ${p} cm. Jeden hráč s výškou ${x} cm z týmu odešel. Jaká je průměrná výška zbylých hráčů?`,
      r,
      odpDes(r.prumer),
      'Spočítej součet výšek všech hráčů (průměr krát počet). Odečti výšku hráče, který odešel, a vyděl počtem zbylých hráčů.',
      undefined,
      'cm',
    );
  }
};

const oprava: Gen = (rr, id, u) => {
  for (;;) {
    const n = rr.vyber([10, 20, 25, 40, 50]);
    const p = rr.cislo(10, 30);
    const spatne = rr.cislo(2, 25);
    const spravne = rr.cislo(2, 30);
    if (spravne === spatne) continue;
    const p2 = (p * n - spatne + spravne) / n;
    if (mist(p2) > 2) continue;
    const r = opravaPostup(p, n, spatne, spravne);
    return priklad(
      id,
      u,
      `Učitel spočítal, že ${n} žáků získalo v testu v průměru ${p} bodů. Pak zjistil, že jednomu žákovi zapsal ${spatne} bodů místo ${spravne}. Jaký je správný průměr?`,
      r,
      odpDes(p2),
      'Z průměru spočítej součet bodů. Oprav v něm chybu (odečti špatnou hodnotu, přičti správnou) a znovu vyděl počtem žáků.',
      undefined,
      'bodů',
    );
  }
};

const vazenyZGrafu: Gen = (rr, id, u) => {
  const varianty = [
    { co: 'počet sourozenců', hodnoty: [0, 1, 2, 3, 4], kdo: 'žáků', otazka: 'Kolik sourozenců má žák v průměru?', j: 'sourozenců' },
    { co: 'počet gólů v zápase', hodnoty: [0, 1, 2, 3, 4, 5], kdo: 'zápasů', otazka: 'Kolik gólů padlo v průměru na zápas?', j: 'gólů' },
    { co: 'počet přečtených knih za měsíc', hodnoty: [1, 2, 3, 4, 5], kdo: 'žáků', otazka: 'Kolik knih přečetl žák v průměru?', j: 'knih' },
  ];
  const v = rr.vyber(varianty);
  for (;;) {
    const c = v.hodnoty.map(() => rr.cislo(1, 9));
    const n = soucet(c);
    const s = soucet(v.hodnoty.map((h, i) => h * c[i]));
    if (mist(s / n) > 2 || n < 12) continue;
    const g: DiagramZadani = { druh: 'sloupcovy', kategorie: v.hodnoty.map(String), rady: [{ nazev: `počet ${v.kdo}`, hodnoty: c }], osa: osaSloupcu(c), popisY: `počet ${v.kdo}`, popisX: v.co };
    const r = vazenyPostup(v.hodnoty, c, { co: v.kdo });
    r.kroky.unshift({ popis: `Pod sloupci jsou hodnoty (${v.co}), výška sloupce říká, kolikrát se hodnota vyskytuje (četnost): ${v.hodnoty.map((h, i) => `${h} … ${c[i]}×`).join(', ')}.` });
    return priklad(id, u, `Diagram ukazuje ${v.co} u ${n} ${v.kdo}. ${v.otazka}`, r, odpDes(r.prumer), 'Výška sloupce je četnost, ne hodnota. Každou hodnotu pod sloupcem vynásob výškou sloupce, součiny sečti a vyděl součtem všech výšek.', g, v.j);
  }
};

// ---------------------------------------------------------------------------

export const TYPY: Record<Uroven, [string, Gen][]> = {
  1: [
    ['prumerCisel', prumerCisel],
    ['prumerSlovni', prumerSlovni],
    ['prumerZGrafu', prumerZGrafu],
    ['soucetZPrumeru', soucetZPrumeru],
  ],
  2: [
    ['prumerDesetinny', prumerDesetinny],
    ['prumerZnamek', prumerZnamek],
    ['chybejici', chybejici],
    ['aspon', aspon],
    ['pridani', pridani],
    ['vlivPrumer', vlivPrumer],
  ],
  3: [
    ['spojeni', spojeni],
    ['odebrani', odebrani],
    ['oprava', oprava],
    ['vazenyZGrafu', vazenyZGrafu],
  ],
};

/** Příklad dané úrovně podle semínka; typ vynutí druh příkladu (kontrolní test). */
export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729 + 41);
  const typy = TYPY[uroven];
  const t = volby.typ ? typy.find(([n]) => n === volby.typ) : typy[Math.floor(rr.dalsi() * typy.length)];
  if (!t) throw new Error(`generator-prumer: neznámý typ ${volby.typ} na úrovni ${uroven}`);
  return t[1](rr, `prumer-${uroven}-${t[0]}-${seed}`, uroven);
}
