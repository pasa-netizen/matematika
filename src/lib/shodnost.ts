// Shodnost trojúhelníků (téma 2.32): zápis shodnosti a odpovídající si vrcholy, strany a úhly,
// věty sss, sus, usu a Ssu, dopočítání třetího úhlu (pak věta usu), rozhodnutí „shodné podle
// věty …“ / „nejsou shodné“ / „nelze rozhodnout“ (tři úhly, úhel proti kratší straně), dopočítání
// prvku ze shodnosti. Délky jsou přesná racionální čísla (mocniny-deseti.ts), úhly celé vteřiny
// (uhly.ts). Geometrie pro obrázky a model (souřadnice, sestrojení ze tří údajů) je v reálných
// číslech.
//
// Pojmy, věty a jejich předpoklady ověřeny z více zdrojů, které se shodují:
//   - N. Vondrová: Různé přístupy k výuce vět o shodných trojúhelnících, Učitel matematiky 21
//     (2013), č. 2, s. 107–116 (dml.cz/dmlcz/149499): „sss: Dva trojúhelníky, které se shodují ve
//     všech třech stranách, jsou shodné.“, „sus: … ve dvou stranách a úhlu jimi sevřeném …“,
//     „usu: … v jedné straně a úhlech přilehlých k této straně …“, „Ssu: … ve dvou stranách
//     a úhlu proti větší z nich …“; „tyto věty o shodnosti jsou zároveň i věty o jednoznačném
//     sestrojení trojúhelníka“, u sss „musí platit trojúhelníková nerovnost“, u sus a Ssu „musí
//     být úhel menší než 180°“, u usu „musí být součet obou úhlů menší než 180°“; tři úhly ke
//     shodnosti nestačí; „Jedna strana a dva úhly, ale nejde o větu usu“: třetí úhel se dopočítá
//     a situace se převede na větu usu;
//   - matweb.cz, Shodnost trojúhelníků: „U shodných trojúhelníků jsou odpovídající strany stejně
//     dlouhé a odpovídající úhly stejně velké.“, zápis △ABC ≅ △KLM: „Pořadí vrcholů v zápisu
//     není náhodné. Určuje, který vrchol padne na který: A na K, B na L a C na M.“; sus: „Úhel
//     musí ležet u vrcholu, kde se obě strany potkávají.“; „Tři stejné úhly jsou málo.“ (podobné
//     trojúhelníky); dvě strany a úhel proti menší z nich: kružnice protne rameno dvakrát,
//     „a přesto shodné nejsou“; měření šířky řeky pomocí věty usu;
//   - Wikipedia (en), Congruence (geometry): SSS, SAS, ASA, AAS („AAS is equivalent to an ASA
//     condition … since their sum should be 180°“), SSA „does not by itself prove congruence“,
//     kromě případu, kdy strana proti úhlu je aspoň tak dlouhá jako přilehlá; AAA „proves only
//     similarity and not congruence“;
//   - pracovní listy pro 7. ročník (matika-note7.websnadno.cz, 7.2–7.4): „Zapiš shodnost
//     trojúhelníků a větu shodnosti.“, např. ABC: |AB| = 30 mm, |BC| = 40 mm, |AC| = 50 mm;
//     KLM: |KL| = 40 mm, |KM| = 50 mm, |LM| = 30 mm; UVZ: |UV| = 40 mm, |UZ| = 50 mm,
//     úhel VUZ = 60°; OPR: |OP| = 40 mm, |PR| = 50 mm, úhel OPR = 60°;
//   - RVP ZV 2025, MAT-MAT-003-ZV9-007 (Na cestě: „Rozpozná dvojice shodných dvojrozměrných
//     útvarů …“, Splněno: „Používá definující vlastnosti dvourozměrných útvarů …“).
// Úhly při základně rovnoramenného trojúhelníku jsou shodné (téma 2.28, trojuhelnik.ts).
// Testy (shodnost.test.ts) porovnávají výsledky se zdroji a s nezávislým výpočtem ze souřadnic.

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { ChybaU, STUPEN, texU, textU, uhel } from './uhly.ts';
import { plusR, porovnejR, prectiCislo, texR, textR, type R } from './mocniny-deseti.ts';

export class ChybaS extends Error {}

export type Bod = [number, number];
export type Trojice<T> = [T, T, T];

/**
 * Údaje o trojúhelníku. Strana s[i] leží proti vrcholu i (u ABC: s[0] = |BC|, s[1] = |AC|,
 * s[2] = |AB|), úhel u[i] je vnitřní úhel u vrcholu i ve vteřinách.
 */
export interface Troj {
  v: Trojice<string>;
  s: Trojice<R | null>;
  u: Trojice<number | null>;
}

export type Veta = 'sss' | 'sus' | 'usu' | 'Ssu';
export const VETY: Veta[] = ['sss', 'sus', 'usu', 'Ssu'];

/** Znění vět podle zdrojů (Vondrová 2013). */
export const ZNENI: Record<Veta, string> = {
  sss: 'Dva trojúhelníky, které se shodují ve všech třech stranách, jsou shodné.',
  sus: 'Dva trojúhelníky, které se shodují ve dvou stranách a úhlu jimi sevřeném, jsou shodné.',
  usu: 'Dva trojúhelníky, které se shodují v jedné straně a úhlech k ní přilehlých, jsou shodné.',
  Ssu: 'Dva trojúhelníky, které se shodují ve dvou stranách a úhlu proti větší z nich, jsou shodné.',
};

const ROVNY = 180 * STUPEN;

// ---------------------------------------------------------------------------
// Jména vrcholů, stran a úhlů

/** „ABC“, „KLM“, „A'B'C'“ → tři jména vrcholů. */
export function prectiVrcholy(t: string): Trojice<string> {
  const m = t.replace(/[′’´]/g, "'").replace(/\s+/g, '').match(/[A-Z]'*/g);
  if (!m || m.length !== 3 || m.join('') !== t.replace(/[′’´]/g, "'").replace(/\s+/g, '') || new Set(m).size !== 3) throw new ChybaS(`Trojúhelník „${t}“: napiš tři různá velká písmena, třeba ABC.`);
  return m as Trojice<string>;
}

const RECKE: Record<string, [string, string]> = {
  A: ['\\alpha', 'α'],
  B: ['\\beta', 'β'],
  C: ['\\gamma', 'γ'],
  K: ['\\kappa', 'κ'],
  L: ['\\lambda', 'λ'],
  M: ['\\mu', 'μ'],
  D: ['\\delta', 'δ'],
  E: ['\\varepsilon', 'ε'],
  F: ['\\varphi', 'φ'],
};

/** Index strany mezi vrcholy p a q. */
export const stranaMezi = (p: number, q: number) => 3 - p - q;
/** Vrcholy strany i (krajní body). */
export const konce = (i: number): [number, number] => (i === 0 ? [1, 2] : i === 1 ? [0, 2] : [0, 1]);

/** Strana jménem: „BC“. */
export const jmS = (t: { v: Trojice<string> }, i: number) => konce(i).map((k) => t.v[k]).join('');
export const texS = (t: { v: Trojice<string> }, i: number) => `|${jmS(t, i)}|`;

/** Má trojúhelník řecká jména úhlů (α, β, γ; κ, λ, μ; α', β', γ')? */
const recka = (v: Trojice<string>) => v.every((x) => RECKE[x[0]]);

/** Úhel u vrcholu i v LaTeXu: \beta, \beta', nebo \sphericalangle VUZ. */
export function texUh(t: { v: Trojice<string> }, i: number): string {
  if (recka(t.v)) {
    const x = t.v[i];
    return RECKE[x[0]][0] + x.slice(1);
  }
  const [p, q] = konce(i);
  return `\\sphericalangle ${t.v[p]}${t.v[i]}${t.v[q]}`;
}
/** Úhel do věty: „β“, „∢VUZ“. */
export function textUh(t: { v: Trojice<string> }, i: number): string {
  if (recka(t.v)) {
    const x = t.v[i];
    return RECKE[x[0]][1] + x.slice(1).replace(/'/g, '′');
  }
  const [p, q] = konce(i);
  return `∢${t.v[p]}${t.v[i]}${t.v[q]}`;
}

export const texTroj = (v: Trojice<string>) => `\\triangle ${v.join('')}`;
export const textTroj = (v: Trojice<string>) => v.join('').replace(/'/g, '′');

const tD = (x: R, j: string) => `${texR(x)}\\ \\text{${j}}`;
const txD = (x: R, j: string) => `${textR(x)} ${j}`;

// ---------------------------------------------------------------------------
// Načtení zadání

/** Zadání trojúhelníku: vrcholy, strany podle jmen („AB“) a úhly podle vrcholů („C“). */
export interface UdajeZ {
  v: string;
  s?: Record<string, string | undefined>;
  u?: Record<string, string | undefined>;
}

export function delka(x: string, co: string): R {
  const d = prectiCislo(x.replace(/\s*(mm|cm|dm|km|m)\s*$/, ''));
  if (!d) throw new ChybaS(`${co}: tomuhle zápisu nerozumím („${x}“). Piš číslo, třeba 4,5.`);
  if (d.c <= 0n) throw new ChybaS(`${co} musí být kladné číslo.`);
  return d;
}

export function vnitrni(x: string, co: string): number {
  let s: number;
  try {
    s = uhel(x);
  } catch (e) {
    throw new ChybaS(e instanceof ChybaU ? e.message : `Úhlu ${co} nerozumím.`);
  }
  if (s <= 0 || s >= ROVNY) throw new ChybaS(`Úhel ${co} musí být větší než 0° a menší než 180°.`);
  return s;
}

export function nactiTroj(z: UdajeZ): Troj {
  const v = prectiVrcholy(z.v);
  const t: Troj = { v, s: [null, null, null], u: [null, null, null] };
  for (const [k, x] of Object.entries(z.s ?? {})) {
    if (x === undefined || !x.trim()) continue;
    const jm = prectiVrcholySeznam(k);
    const idx = jm.map((a) => v.indexOf(a));
    if (jm.length !== 2 || idx.some((i) => i < 0) || idx[0] === idx[1]) throw new ChybaS(`Strana ${k} nepatří trojúhelníku ${v.join('')}.`);
    t.s[stranaMezi(idx[0], idx[1])] = delka(x, `Strana ${k}`);
  }
  for (const [k, x] of Object.entries(z.u ?? {})) {
    if (x === undefined || !x.trim()) continue;
    const i = v.indexOf(k.replace(/[′’´]/g, "'"));
    if (i < 0) throw new ChybaS(`Vrchol ${k} nepatří trojúhelníku ${v.join('')}.`);
    t.u[i] = vnitrni(x, `u vrcholu ${k}`);
  }
  return t;
}

export function prectiVrcholySeznam(t: string): string[] {
  return t.replace(/[′’´]/g, "'").replace(/\s+/g, '').match(/[A-Z]'*/g) ?? [];
}

// ---------------------------------------------------------------------------
// Doplnění úhlů: rovnoramenný trojúhelník, součet úhlů 180°

export interface Doplneni {
  t: Troj;
  kroky: Krok[];
  /** které úhly byly dopočítané */
  dopoctene: number[];
}

/** Dopočítá, co jde bez měření: úhly při základně rovnoramenného trojúhelníku a třetí úhel. */
export function doplnUhly(t0: Troj): Doplneni {
  const t: Troj = { v: t0.v, s: [...t0.s] as Troj['s'], u: [...t0.u] as Troj['u'] };
  const kroky: Krok[] = [];
  const dopoctene: number[] = [];
  const T = textTroj(t.v);
  // rovnoramenný: proti shodným stranám leží shodné úhly
  for (const [i, j] of [[0, 1], [0, 2], [1, 2]] as [number, number][]) {
    const si = t.s[i];
    const sj = t.s[j];
    if (!si || !sj || porovnejR(si, sj) !== 0) continue;
    const [zn, nez] = t.u[i] !== null && t.u[j] === null ? [i, j] : t.u[j] !== null && t.u[i] === null ? [j, i] : [-1, -1];
    if (zn < 0) continue;
    if (t.u[zn]! >= 90 * STUPEN) throw new ChybaS(`V trojúhelníku ${T} jsou strany ${jmS(t, i)} a ${jmS(t, j)} stejně dlouhé, takže úhly proti nim jsou shodné. Dva takové úhly by měly dohromady aspoň 180°, to nejde.`);
    t.u[nez] = t.u[zn];
    dopoctene.push(nez);
    kroky.push({
      popis: `V trojúhelníku ${T} jsou strany $${texS(t, i)}$ a $${texS(t, j)}$ stejně dlouhé, trojúhelník je rovnoramenný. Úhly proti shodným stranám (úhly při základně) jsou shodné:`,
      latex: `${texUh(t, nez)} = ${texUh(t, zn)} = ${texU(t.u[zn]!)}`,
    });
  }
  const zname = [0, 1, 2].filter((i) => t.u[i] !== null);
  if (zname.length === 3) {
    const soucet = t.u[0]! + t.u[1]! + t.u[2]!;
    if (soucet !== ROVNY) throw new ChybaS(`Úhly trojúhelníku ${T} mají dohromady ${textU(soucet)}. Součet vnitřních úhlů trojúhelníku je vždy 180°.`);
  } else if (zname.length === 2) {
    const [p, q] = zname;
    const k = 3 - p - q;
    const soucet = t.u[p]! + t.u[q]!;
    if (soucet >= ROVNY) throw new ChybaS(`Úhly ${textUh(t, p)} a ${textUh(t, q)} mají dohromady ${textU(soucet)}. Součet dvou úhlů trojúhelníku musí být menší než 180°.`);
    t.u[k] = ROVNY - soucet;
    dopoctene.push(k);
    kroky.push({
      popis: `V trojúhelníku ${T} znáš dva úhly. Třetí dopočítáš ze součtu vnitřních úhlů $180^\\circ$:`,
      latex: `${texUh(t, k)} = 180^\\circ - ${texU(t.u[p]!)} - ${texU(t.u[q]!)} = ${texU(t.u[k]!)}`,
    });
  }
  return { t, kroky, dopoctene };
}

// ---------------------------------------------------------------------------
// Sestrojení ze tří údajů (reálná čísla): kolik trojúhelníků údaje určí

export interface NumT {
  /** strany proti vrcholům A, B, C */
  s: Trojice<number>;
  /** úhly ve stupních */
  u: Trojice<number>;
}

const EPS = 1e-9;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (x: number) => (x * 180) / Math.PI;
const num = (x: R) => Number(x.c) / Number(x.j);

/** Úhly ze tří stran (kosinová věta). */
export function uhlyZeStran(a: number, b: number, c: number): Trojice<number> {
  const al = deg(Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))));
  const be = deg(Math.acos(Math.max(-1, Math.min(1, (a * a + c * c - b * b) / (2 * a * c)))));
  return [al, be, 180 - al - be];
}

const zeStran = (s: Trojice<number>): NumT => ({ s, u: uhlyZeStran(...s) });

export type Reseni =
  | { typ: 'jeden'; t: NumT; veta: Veta }
  | { typ: 'dva'; t: [NumT, NumT] }
  | { typ: 'zadny'; proc: string }
  | { typ: 'neurceny'; uuu: boolean };

/**
 * Kolik trojúhelníků určí údaje (po doplnění úhlů): sss, sus, usu (strana a všechny úhly),
 * dvě strany a úhel proti jedné z nich (Ssu: jeden; proti kratší: žádný, jeden nebo dva).
 */
export function vyres(t: Troj): Reseni {
  const S = t.s.map((x) => (x ? num(x) : null));
  const U = t.u.map((x) => (x !== null ? x / STUPEN : null));
  const ns = S.filter((x) => x !== null).length;
  const nu = U.filter((x) => x !== null).length;
  if (ns === 3) {
    const [a, b, c] = S as number[];
    const m = Math.max(a, b, c);
    if (a + b + c - m <= m + EPS) return { typ: 'zadny', proc: 'Strany nesplňují trojúhelníkovou nerovnost: součet dvou kratších stran musí být větší než nejdelší strana.' };
    return { typ: 'jeden', t: zeStran([a, b, c]), veta: 'sss' };
  }
  if (ns >= 1 && nu === 3) {
    const i = S.findIndex((x) => x !== null);
    const k = S[i]! / Math.sin(rad(U[i]!));
    const s = U.map((x) => k * Math.sin(rad(x!))) as Trojice<number>;
    return { typ: 'jeden', t: { s, u: U as Trojice<number> }, veta: 'usu' };
  }
  if (ns === 2) {
    const k = S.findIndex((x) => x === null);
    const [i, j] = [0, 1, 2].filter((x) => x !== k);
    if (U[k] !== null) {
      // sus: úhel sevřený stranami i, j leží u vrcholu k
      const x = Math.sqrt(S[i]! ** 2 + S[j]! ** 2 - 2 * S[i]! * S[j]! * Math.cos(rad(U[k]!)));
      const s = [0, 0, 0] as Trojice<number>;
      s[i] = S[i]!;
      s[j] = S[j]!;
      s[k] = x;
      return { typ: 'jeden', t: zeStran(s), veta: 'sus' };
    }
    // úhel proti jedné ze známých stran
    const p = U[i] !== null ? i : U[j] !== null ? j : -1;
    if (p >= 0) {
      const q = p === i ? j : i;
      const sinQ = (S[q]! * Math.sin(rad(U[p]!))) / S[p]!;
      const mk = (uq: number): NumT => {
        const u = [0, 0, 0] as Trojice<number>;
        u[p] = U[p]!;
        u[q] = uq;
        u[k] = 180 - U[p]! - uq;
        const s = [0, 0, 0] as Trojice<number>;
        s[p] = S[p]!;
        s[q] = S[q]!;
        s[k] = (S[p]! * Math.sin(rad(u[k]))) / Math.sin(rad(U[p]!));
        return { s, u };
      };
      if (S[p]! > S[q]! + EPS) return { typ: 'jeden', t: mk(deg(Math.asin(sinQ))), veta: 'Ssu' };
      if (U[p]! >= 90 - EPS || sinQ > 1 + EPS) return { typ: 'zadny', proc: `Strana proti úhlu je moc krátká, na druhé rameno úhlu nedosáhne.` };
      if (Math.abs(sinQ - 1) <= EPS) return { typ: 'jeden', t: mk(90), veta: 'Ssu' };
      const q1 = deg(Math.asin(sinQ));
      return { typ: 'dva', t: [mk(q1), mk(180 - q1)] };
    }
  }
  return { typ: 'neurceny', uuu: nu === 3 };
}

/** Jsou dva (numericky dané) trojúhelníky shodné? Porovná seřazené strany. */
export function shodneNum(a: NumT, b: NumT): boolean {
  const x = [...a.s].sort((p, q) => p - q);
  const y = [...b.s].sort((p, q) => p - q);
  return x.every((v, i) => Math.abs(v - y[i]) <= 1e-7 * Math.max(1, v));
}

/** Údaje si neodporují s jednoznačně určeným trojúhelníkem? */
export function kontrolaUdaju(t: Troj, n: NumT) {
  for (let i = 0; i < 3; i++) {
    const s = t.s[i];
    if (s && Math.abs(num(s) - n.s[i]) > 1e-6 * Math.max(1, n.s[i])) throw new ChybaS(`Údaje o trojúhelníku ${textTroj(t.v)} si odporují: z ostatních údajů vychází strana ${jmS(t, i)} přibližně ${cz(n.s[i])}, ne ${textR(s)}. Stačí zadat tři údaje.`);
    const u = t.u[i];
    if (u !== null && Math.abs(u / STUPEN - n.u[i]) > 1e-5) throw new ChybaS(`Údaje o trojúhelníku ${textTroj(t.v)} si odporují: z ostatních údajů vychází úhel ${textUh(t, i)} přibližně ${cz(n.u[i])}°, ne ${textU(u)}. Stačí zadat tři údaje.`);
  }
}

export const cz = (x: number, d = 2) => {
  const t = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace(/\.?0+$/, '');
  return t.replace('.', ',');
};

// ---------------------------------------------------------------------------
// Přiřazení vrcholů a věty

/** Permutace: vrchol i prvního trojúhelníku odpovídá vrcholu p[i] druhého. Nejdřív v pořadí zápisu. */
export const PERMUTACE: Trojice<number>[] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

export interface Shoda {
  veta: Veta;
  p: Trojice<number>;
  /** strany prvního trojúhelníku, ve kterých se shodují (indexy) */
  strany: number[];
  /** úhly prvního trojúhelníku, ve kterých se shodují */
  uhly: number[];
}

const rovnaR = (a: R | null, b: R | null) => !!a && !!b && porovnejR(a, b) === 0;

/** Najde větu a přiřazení vrcholů, podle kterých jsou (doplněné) trojúhelníky shodné. */
export function najdiShodu(t1: Troj, t2: Troj): Shoda | null {
  const kandidati: Shoda[] = [];
  for (const p of PERMUTACE) {
    // odporují si odpovídající údaje?
    let spor = false;
    for (let i = 0; i < 3; i++) {
      const a = t1.s[i];
      const b = t2.s[p[i]];
      if (a && b && porovnejR(a, b) !== 0) spor = true;
      const x = t1.u[i];
      const y = t2.u[p[i]];
      if (x !== null && y !== null && x !== y) spor = true;
    }
    if (spor) continue;
    const S = [0, 1, 2].filter((i) => rovnaR(t1.s[i], t2.s[p[i]]));
    const U = [0, 1, 2].filter((i) => t1.u[i] !== null && t1.u[i] === t2.u[p[i]]);
    if (S.length === 3) {
      kandidati.push({ veta: 'sss', p, strany: [0, 1, 2], uhly: [] });
      continue;
    }
    if (S.length === 2) {
      const k = 3 - S[0] - S[1];
      if (U.includes(k)) {
        kandidati.push({ veta: 'sus', p, strany: S, uhly: [k] });
        continue;
      }
    }
    const usu = S.find((i) => konce(i).every((k) => U.includes(k)));
    if (usu !== undefined) {
      kandidati.push({ veta: 'usu', p, strany: [usu], uhly: konce(usu) });
      continue;
    }
    if (S.length === 2) {
      const [i, j] = S;
      const vetsi = porovnejR(t1.s[i]!, t1.s[j]!) > 0 ? i : porovnejR(t1.s[j]!, t1.s[i]!) > 0 ? j : -1;
      if (vetsi >= 0 && U.includes(vetsi)) kandidati.push({ veta: 'Ssu', p, strany: [vetsi, vetsi === i ? j : i], uhly: [vetsi] });
    }
  }
  for (const v of VETY) {
    const k = kandidati.find((x) => x.veta === v);
    if (k) return k;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Postup: jsou trojúhelníky shodné?

export type Verdikt = Veta | 'nejsou shodné' | 'nelze rozhodnout';
export const MOZNOSTI_VERDIKTU: Verdikt[] = ['sss', 'sus', 'usu', 'Ssu', 'nejsou shodné', 'nelze rozhodnout'];

export interface ReseniS extends ReseniZobrazeni {
  zadaniTex: string;
  verdikt?: Verdikt;
  /** u shodných: vrchol i prvního trojúhelníku odpovídá vrcholu p[i] druhého */
  p?: Trojice<number>;
  /** výsledná délka nebo úhel (vteřiny) */
  delka?: R;
  uhel?: number;
  /** výsledek volbou (odpovídající strana, vrchol) */
  slovo?: string;
  /** dva trojúhelníky (u „nelze rozhodnout“ ukázka, že údaje určí různé trojúhelníky) */
  obrazy?: [NumT, NumT];
}

/** Údaje trojúhelníku v LaTeXu: „|BC| = 5\ \text{cm},\ \gamma = 50^\circ“. */
export function texUdaje(t: Troj, j = 'cm'): string {
  const c: string[] = [];
  for (const i of [2, 0, 1]) if (t.s[i]) c.push(`${texS(t, i)} = ${tD(t.s[i]!, j)}`);
  for (let i = 0; i < 3; i++) if (t.u[i] !== null) c.push(`${texUh(t, i)} = ${texU(t.u[i]!)}`);
  return c.join(',\\ ');
}

/** Zápis shodnosti: △ABC ≅ △LKM pro přiřazení p. */
export const texZapis = (t1: Troj, t2: Troj, p: Trojice<number>) => `${texTroj(t1.v)} \\cong \\triangle ${p.map((k) => t2.v[k]).join('')}`;

const VETA_POPIS: Record<Veta, string> = {
  sss: 've všech třech stranách',
  sus: 've dvou stranách a v úhlu, který tyto strany svírají',
  usu: 'v jedné straně a ve dvou úhlech k ní přilehlých',
  Ssu: 've dvou stranách a v úhlu proti větší z nich',
};

/** Proč si vrcholy odpovídají (jeden řádek). */
function vysvetliVrcholy(t1: Troj, t2: Troj, s: Shoda, j: string): string {
  const casti: string[] = [];
  for (let i = 0; i < 3; i++) {
    const k = s.p[i];
    const pr = `$${t1.v[i]} \\leftrightarrow ${t2.v[k]}$`;
    if (s.uhly.includes(i)) casti.push(`${pr} (shodné úhly $${texUh(t1, i)}$ a $${texUh(t2, k)}$)`);
    else {
      const strany = [0, 1, 2].filter((x) => x !== i && s.strany.includes(x));
      if (strany.length === 2) casti.push(`${pr} (společný vrchol stran ${strany.map((x) => textR(t1.s[x]!)).join(' a ')} ${j})`);
      else casti.push(`${pr} (zbývající vrchol)`);
    }
  }
  return casti.join(', ');
}

function postupShody(t1: Troj, t2: Troj, s: Shoda, j: string): Krok[] {
  const kroky: Krok[] = [];
  const radky: string[] = [];
  // strana proti vrcholu i odpovídá straně proti vrcholu p[i]
  const PORADI = [2, 0, 1];
  for (const i of [...s.strany].sort((x, y) => (s.veta === 'sss' ? PORADI.indexOf(x) - PORADI.indexOf(y) : 0))) {
    const k = s.p[i];
    radky.push(`${texS(t1, i)} = ${texS(t2, k)} = ${tD(t1.s[i]!, j)}`);
  }
  for (const i of s.uhly) radky.push(`${texUh(t1, i)} = ${texUh(t2, s.p[i])} = ${texU(t1.u[i]!)}`);
  kroky.push({ popis: 'Najdi údaje, které jsou v obou trojúhelnících stejné:', latex: `\\begin{array}{l} ${radky.join(' \\\\ ')} \\end{array}` });
  if (s.veta === 'sus') {
    const k = s.uhly[0];
    kroky.push({ popis: `Úhel $${texUh(t1, k)}$ leží u vrcholu $${t1.v[k]}$, kde se strany $${s.strany.map((i) => jmS(t1, i)).join('$ a $')}$ potkávají. Je to úhel sevřený těmito stranami.` });
  } else if (s.veta === 'usu') {
    const i = s.strany[0];
    kroky.push({ popis: `Úhly $${s.uhly.map((k) => texUh(t1, k)).join('$ a $')}$ leží u obou konců strany $${jmS(t1, i)}$, jsou k ní přilehlé.` });
  } else if (s.veta === 'Ssu') {
    const [v, m] = s.strany;
    kroky.push({ popis: `Úhel $${texUh(t1, s.uhly[0])}$ leží proti straně $${jmS(t1, v)}$. Ta je větší než strana $${jmS(t1, m)}$: $${texR(t1.s[v]!)} > ${texR(t1.s[m]!)}$.` });
  }
  kroky.push({ popis: `Trojúhelníky se shodují ${VETA_POPIS[s.veta]}. Podle věty ${s.veta} jsou shodné.` });
  kroky.push({ popis: `Odpovídající vrcholy: ${vysvetliVrcholy(t1, t2, s, j)}. V zápisu shodnosti píšeš odpovídající vrcholy ve stejném pořadí.` });
  return kroky;
}

/** Strany nebo úhly seřazené podle velikosti do věty. */
const seznamStran = (x: number[], j: string) => `${x.map((v) => cz(v)).join('; ')} ${j}`;
const seznamUhlu = (x: number[]) => x.map((v) => `${cz(v)}°`).join(', ');

export function rozhodniPostup(z1: UdajeZ, z2: UdajeZ, j = 'cm'): ReseniS {
  const p1 = nactiTroj(z1);
  const p2 = nactiTroj(z2);
  if (p1.v.join('') === p2.v.join('')) throw new ChybaS('Pojmenuj trojúhelníky různě, třeba ABC a KLM.');
  const d1 = doplnUhly(p1);
  const d2 = doplnUhly(p2);
  const [t1, t2] = [d1.t, d2.t];
  const r1 = vyres(t1);
  const r2 = vyres(t2);
  for (const [t, rr] of [[t1, r1], [t2, r2]] as [Troj, Reseni][]) {
    if (rr.typ === 'zadny') throw new ChybaS(`Trojúhelník ${textTroj(t.v)} s takovými údaji neexistuje. ${rr.proc}`);
    if (rr.typ === 'jeden') kontrolaUdaju(t, rr.t);
  }
  const zadaniTex = `${texTroj(p1.v)}:\\ ${texUdaje(p1, j)};\\quad ${texTroj(p2.v)}:\\ ${texUdaje(p2, j)}`;
  const kroky: Krok[] = [...d1.kroky, ...d2.kroky];
  if (kroky.length) kroky.unshift({ popis: 'Nejdřív dopočítej, co z údajů plyne:' });
  const s = najdiShodu(t1, t2);
  if (s) {
    kroky.push(...postupShody(t1, t2, s, j));
    return { kroky, zadaniTex, zaverTex: `\\text{${s.veta}: } ${texZapis(t1, t2, s.p)}`, verdikt: s.veta, p: s.p };
  }
  const T1 = textTroj(t1.v);
  const T2 = textTroj(t2.v);
  const ne = (duvod: string, obrazy?: [NumT, NumT]): ReseniS => {
    kroky.push({ popis: 'Shodné trojúhelníky mají shodné všechny odpovídající si strany a úhly.' });
    kroky.push({ popis: duvod });
    return { kroky, zadaniTex, zaverTex: '\\text{nejsou shodné}', verdikt: 'nejsou shodné', obrazy };
  };
  // úhly: v obou známé všechny, ale liší se
  if (t1.u.every((x) => x !== null) && t2.u.every((x) => x !== null)) {
    const a = [...t1.u].sort((x, y) => x! - y!) as number[];
    const b = [...t2.u].sort((x, y) => x! - y!) as number[];
    if (a.some((x, i) => x !== b[i])) return ne(`Úhly trojúhelníku ${T1} jsou ${a.map(textU).join(', ')}, úhly trojúhelníku ${T2} jsou ${b.map(textU).join(', ')}. Liší se, proto trojúhelníky shodné nejsou.`);
  }
  // strany: v obou známé všechny, ale liší se
  if (t1.s.every((x) => x) && t2.s.every((x) => x)) {
    const a = [...t1.s].sort((x, y) => porovnejR(x!, y!)) as R[];
    const b = [...t2.s].sort((x, y) => porovnejR(x!, y!)) as R[];
    return ne(`Strany seřazené podle velikosti: ${T1} má ${a.map(textR).join('; ')} ${j}, ${T2} má ${b.map(textR).join('; ')} ${j}. Liší se, proto trojúhelníky shodné nejsou.`);
  }
  if (r1.typ === 'jeden' && r2.typ === 'jeden') {
    if (shodneNum(r1.t, r2.t)) {
      kroky.push({ popis: `Každý trojúhelník je zadaný jinými údaji. Věty o shodnosti porovnávají stejné údaje v obou trojúhelnících, tady je přímo nepoužiješ. (Když oba trojúhelníky přesně sestrojíš, vyjdou shodné. Doplň údaje tak, aby si odpovídaly.)` });
      return { kroky, zadaniTex, zaverTex: '\\text{nelze rozhodnout}', verdikt: 'nelze rozhodnout', obrazy: [r1.t, r2.t] };
    }
    const sus = susRozdil(t1, t2);
    if (sus) return ne(sus, [r1.t, r2.t]);
    return ne(`Každý z trojúhelníků je svými údaji určený (${T1} podle věty ${r1.veta}, ${T2} podle věty ${r2.veta}). Když je přesně sestrojíš a změříš, vyjdou strany přibližně ${T1}: ${seznamStran([...r1.t.s].sort((a, b) => a - b), j)}, ${T2}: ${seznamStran([...r2.t.s].sort((a, b) => a - b), j)}, úhly ${T1}: ${seznamUhlu([...r1.t.u].sort((a, b) => a - b))}, ${T2}: ${seznamUhlu([...r2.t.u].sort((a, b) => a - b))}. Liší se, proto trojúhelníky shodné nejsou.`, [r1.t, r2.t]);
  }
  // jeden je určený a druhý má údaj, který v něm není
  for (const [a, ra, b] of [[t1, r1, t2], [t2, r2, t1]] as [Troj, Reseni, Troj][]) {
    if (ra.typ !== 'jeden') continue;
    const cizi = b.s.find((x) => x && !ra.t.s.some((y) => Math.abs(y - num(x)) <= 1e-7 * Math.max(1, y)));
    if (cizi) return ne(`Trojúhelník ${textTroj(a.v)} je svými údaji určený (věta ${ra.veta}). Jeho strany měří přibližně ${seznamStran([...ra.t.s].sort((x, y) => x - y), j)}. Trojúhelník ${textTroj(b.v)} má stranu ${txD(cizi, j)}, takovou ${textTroj(a.v)} nemá.`);
    const ciziU = b.u.find((x) => x !== null && !ra.t.u.some((y) => Math.abs(y - x / STUPEN) <= 1e-6));
    if (ciziU !== undefined && ciziU !== null) return ne(`Trojúhelník ${textTroj(a.v)} je svými údaji určený (věta ${ra.veta}). Jeho úhly měří přibližně ${seznamUhlu([...ra.t.u].sort((x, y) => x - y))}. Trojúhelník ${textTroj(b.v)} má úhel ${textU(ciziU)}, takový ${textTroj(a.v)} nemá.`);
  }
  // nelze rozhodnout
  const nelze = (popis: string, obrazy?: [NumT, NumT]): ReseniS => {
    kroky.push({ popis });
    return { kroky, zadaniTex, zaverTex: '\\text{nelze rozhodnout}', verdikt: 'nelze rozhodnout', obrazy };
  };
  if (r1.typ === 'neurceny' && r1.uuu && r2.typ === 'neurceny' && r2.uuu)
    return nelze(`Trojúhelníky se shodují jen v úhlech, žádnou stranu neznáš. Trojúhelníky se stejnými úhly mají stejný tvar, ale mohou být různě velké (jsou podobné). Ke shodnosti potřebuješ aspoň jednu stranu.`, [uhlyNum(t1, 4), uhlyNum(t1, 6)]);
  const dva = r1.typ === 'dva' ? r1 : r2.typ === 'dva' ? r2 : null;
  if (dva && dva.typ === 'dva') {
    const t = r1.typ === 'dva' ? t1 : t2;
    const k = [0, 1, 2].find((i) => t.u[i] !== null)!;
    const druha = [0, 1, 2].find((i) => i !== k && t.s[i])!;
    return nelze(`Úhel $${texUh(t, k)}$ leží proti straně $${jmS(t, k)}$, a ta je kratší než strana $${jmS(t, druha)}$: $${texR(t.s[k]!)} < ${texR(t.s[druha]!)}$. Věta Ssu potřebuje úhel proti větší straně. Z takových údajů jdou sestrojit dva různé trojúhelníky, takže shodnost nejde rozhodnout.`, dva.t);
  }
  return nelze('Údaje nestačí ani na jednu z vět sss, sus, usu, Ssu. Shodnost z nich nejde rozhodnout.');
}

/** Ukázkový trojúhelník se stejnými úhly a nejdelší stranou délky d (pro „tři úhly nestačí“). */
export function uhlyNum(t: Troj, d: number): NumT {
  const u = t.u.map((x) => x! / STUPEN) as Trojice<number>;
  const m = Math.max(...u.map((x) => Math.sin(rad(x))));
  return { u, s: u.map((x) => (d * Math.sin(rad(x))) / m) as Trojice<number> };
}

/**
 * Stejné dvě strany (různě dlouhé) a v obou trojúhelnících známý úhel, který svírají, ale jiný:
 * vysvětlení bez dopočítávání třetí strany. Platí jen tehdy, když se třetí strana neshoduje
 * s žádnou ze dvou známých (jinak by šlo strany přiřadit jinak).
 */
function susRozdil(t1: Troj, t2: Troj): string | null {
  const k1 = [0, 1, 2].find((i) => !t1.s[i]);
  const k2 = [0, 1, 2].find((i) => !t2.s[i]);
  if (k1 === undefined || k2 === undefined || t1.u[k1] === null || t2.u[k2] === null) return null;
  const a = t1.s.filter(Boolean) as R[];
  const b = t2.s.filter(Boolean) as R[];
  if (a.length !== 2 || b.length !== 2) return null;
  const [a1, a2] = [...a].sort(porovnejR);
  const [b1, b2] = [...b].sort(porovnejR);
  if (porovnejR(a1, b1) || porovnejR(a2, b2) || !porovnejR(a1, a2)) return null;
  const r1 = vyres(t1);
  const r2 = vyres(t2);
  if (r1.typ !== 'jeden' || r2.typ !== 'jeden') return null;
  const blizko = (x: number, y: R) => Math.abs(x - num(y)) < 1e-6;
  if ([r1.t.s[k1], r2.t.s[k2]].some((x) => blizko(x, a1) || blizko(x, a2))) return null;
  return `V obou trojúhelnících jsou strany ${textR(a1)} a ${textR(a2)}. V ${textTroj(t1.v)} svírají úhel ${textU(t1.u[k1]!)}, v ${textTroj(t2.v)} úhel ${textU(t2.u[k2]!)}. Kdyby byly trojúhelníky shodné, svíraly by stejně dlouhé strany stejný úhel. Trojúhelníky shodné nejsou.`;
}

// ---------------------------------------------------------------------------
// Zápis shodnosti: odpovídající si vrcholy, strany a úhly

/** Přiřazení z obou zápisů: △ABC ≅ △KLM → vrchol i ↔ vrchol i. */
export function zapisTroj(zapis: [string, string]): [Trojice<string>, Trojice<string>] {
  const a = prectiVrcholy(zapis[0]);
  const b = prectiVrcholy(zapis[1]);
  // společný vrchol (třeba S v △ABS ≅ △KLS) smí být, ale jen na stejném místě zápisu
  if (a.some((x, i) => b.includes(x) && b[i] !== x)) throw new ChybaS('Stejné písmeno je v zápisu na různých místech. Pojmenuj trojúhelníky jinými písmeny, třeba ABC a KLM.');
  return [a, b];
}

const texZapisV = (a: Trojice<string>, b: Trojice<string>) => `\\triangle ${a.join('')} \\cong \\triangle ${b.join('')}`;

function krokZapis(a: Trojice<string>, b: Trojice<string>): Krok {
  return {
    popis: `Pořadí vrcholů v zápisu $${texZapisV(a, b)}$ říká, které vrcholy si odpovídají: první s prvním, druhý s druhým, třetí se třetím.`,
    latex: a.map((x, i) => `${x} \\leftrightarrow ${b[i]}`).join(',\\ \\ '),
  };
}

/** Kterému prvku druhého trojúhelníku odpovídá strana („AB“) nebo úhel u vrcholu („B“) prvního? */
export function odpovidajiciPostup(zapis: [string, string], prvek: string): ReseniS {
  const [a, b] = zapisTroj(zapis);
  const jm = prectiVrcholySeznam(prvek);
  const idx = jm.map((x) => a.indexOf(x));
  if (!jm.length || jm.length > 2 || idx.some((i) => i < 0) || (jm.length === 2 && idx[0] === idx[1])) throw new ChybaS(`Prvek „${prvek}“: napiš stranu (třeba AB) nebo vrchol úhlu (třeba B) trojúhelníku ${a.join('')}.`);
  const kroky: Krok[] = [krokZapis(a, b)];
  if (jm.length === 2) {
    const o = idx.map((i) => b[i]).join('');
    kroky.push({ popis: `Strana $${jm.join('')}$ spojuje vrcholy $${jm[0]}$ a $${jm[1]}$. Odpovídá jí strana, která spojuje vrcholy $${b[idx[0]]}$ a $${b[idx[1]]}$.` });
    return { kroky, zadaniTex: texZapisV(a, b), zaverTex: `\\text{${o}}: |${jm.join('')}| = |${o}|`, slovo: o };
  }
  const i = idx[0];
  const T1 = { v: a };
  const T2 = { v: b };
  kroky.push({ popis: `Úhel $${texUh(T1, i)}$ leží u vrcholu $${a[i]}$. Odpovídá mu úhel u vrcholu $${b[i]}$.` });
  return { kroky, zadaniTex: texZapisV(a, b), zaverTex: `\\text{${b[i]}}: ${texUh(T1, i)} = ${texUh(T2, i)}`, slovo: b[i] };
}

/**
 * Dopočítání prvku druhého trojúhelníku ze shodnosti: strana („KL“), úhel („M“) nebo obvod.
 * t1 jsou údaje prvního trojúhelníku (jeho vrcholy musí být první v zápisu).
 */
export function dopocitejPostup(zapis: [string, string], t1z: UdajeZ, hledam: string, j = 'cm'): ReseniS {
  const [a, b] = zapisTroj(zapis);
  const p1 = nactiTroj({ ...t1z, v: a.join('') });
  const rr = vyres(doplnUhly(p1).t);
  if (rr.typ === 'zadny') throw new ChybaS(`Trojúhelník ${textTroj(a)} s takovými údaji neexistuje. ${rr.proc}`);
  if (rr.typ === 'jeden') kontrolaUdaju(p1, rr.t);
  const kroky: Krok[] = [krokZapis(a, b)];
  const T2 = { v: b };
  const zadaniTex = `${texZapisV(a, b)};\\ ${texUdaje(p1, j)}`;
  if (hledam === 'obvod') {
    const d = doplnUhly(p1);
    if (d.t.s.some((x) => !x)) throw new ChybaS('Na obvod potřebuješ znát všechny tři strany.');
    const [x, y, z] = [d.t.s[2]!, d.t.s[0]!, d.t.s[1]!];
    const o = plusR(plusR(x, y), z);
    kroky.push({ popis: `Shodné trojúhelníky mají stejně dlouhé odpovídající strany, a proto i stejný obvod. Obvod trojúhelníku ${b.join('')} je stejný jako obvod ${a.join('')}:` });
    return { kroky, zadaniTex, zaverTex: `o = ${texR(x)} + ${texR(y)} + ${texR(z)} = ${tD(o, j)}`, delka: o };
  }
  const jm = prectiVrcholySeznam(hledam);
  const idx = jm.map((x) => b.indexOf(x));
  if (!jm.length || jm.length > 2 || idx.some((i) => i < 0) || (jm.length === 2 && idx[0] === idx[1])) throw new ChybaS(`Hledám „${hledam}“: napiš stranu (třeba KL), vrchol úhlu (třeba M) nebo slovo obvod.`);
  if (jm.length === 2) {
    const i = stranaMezi(idx[0], idx[1]);
    const v = p1.s[i];
    const st = `${jm.join('')}`;
    const od = konce(i).map((k) => a[k]).join('');
    kroky.push({ popis: `Strana $${st}$ spojuje vrcholy $${jm[0]}$ a $${jm[1]}$. Odpovídají jim vrcholy $${a[idx[0]]}$ a $${a[idx[1]]}$, takže straně $${st}$ odpovídá strana $${od}$.` });
    if (!v) throw new ChybaS(`Straně ${st} odpovídá strana ${od}, ale tu v zadání nemáš.`);
    kroky.push({ popis: 'Odpovídající strany shodných trojúhelníků jsou stejně dlouhé.' });
    return { kroky, zadaniTex, zaverTex: `|${st}| = |${od}| = ${tD(v, j)}`, delka: v };
  }
  const i = idx[0];
  const T1 = { v: a };
  kroky.push({ popis: `Úhel $${texUh(T2, i)}$ leží u vrcholu $${b[i]}$. Odpovídá mu úhel $${texUh(T1, i)}$ u vrcholu $${a[i]}$. Odpovídající úhly shodných trojúhelníků jsou shodné.` });
  if (p1.u[i] !== null) return { kroky, zadaniTex, zaverTex: `${texUh(T2, i)} = ${texUh(T1, i)} = ${texU(p1.u[i]!)}`, uhel: p1.u[i]! };
  const d = doplnUhly(p1);
  if (d.t.u[i] === null) throw new ChybaS(`Úhel ${textUh(T1, i)} ze zadání nejde určit. Zadej dva úhly trojúhelníku ${a.join('')}.`);
  kroky.push(...d.kroky);
  return { kroky, zadaniTex, zaverTex: `${texUh(T2, i)} = ${texUh(T1, i)} = ${texU(d.t.u[i]!)}`, uhel: d.t.u[i]! };
}

// ---------------------------------------------------------------------------
// Souřadnice pro obrázky

/** Vrcholy trojúhelníku se stranami a, b, c: A = [0, 0], B = [c, 0], C nahoře. */
export function bodyZeStran(s: Trojice<number>): Trojice<Bod> {
  const [a, b, c] = s;
  const x = (b * b + c * c - a * a) / (2 * c);
  const y = Math.sqrt(Math.max(0, b * b - x * x));
  return [[0, 0], [c, 0], [x, y]];
}

/** Otočení o úhel (stupně) kolem počátku a případně překlopení podle osy y. */
export function premisti(T: Trojice<Bod>, otoceni: number, zrcadlo = false): Trojice<Bod> {
  const f = rad(otoceni);
  return T.map(([x0, y]) => {
    const x = zrcadlo ? -x0 : x0;
    return [x * Math.cos(f) - y * Math.sin(f), x * Math.sin(f) + y * Math.cos(f)];
  }) as Trojice<Bod>;
}

/** Délky stran a úhly (stupně) ze souřadnic. */
export function zBodu(T: Trojice<Bod>): NumT {
  const d = (p: Bod, q: Bod) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  return zeStran([d(T[1], T[2]), d(T[0], T[2]), d(T[0], T[1])]);
}

/** Jeden trojúhelník v obrázku. */
export interface TrojObr {
  body: Trojice<Bod>;
  v: Trojice<string>;
  /** popisky stran proti vrcholům (strana 0 = BC) */
  strany?: Trojice<string | null>;
  /** popisky úhlů (prázdný řetězec = jen oblouček) */
  uhly?: Trojice<string | null>;
  /** počet čárek na straně (shodné strany) */
  carky?: Trojice<number>;
  /** počet oblouků u úhlu (shodné úhly) */
  oblouky?: Trojice<number>;
  /** zvýrazněné strany a úhly (model, odpovídající prvky) */
  zvyrazni?: { strany?: number[]; uhly?: number[] };
  /** barva výplně */
  barva?: 'a' | 'b' | 'c';
  /** popisek pod trojúhelníkem */
  titulek?: string;
}

export interface ObrazekS {
  troj: TrojObr[];
  /** všechny trojúhelníky v jedné soustavě souřadnic (útvar rozdělený na trojúhelníky); jinak každý zvlášť vedle sebe ve stejném měřítku */
  spolecne?: boolean;
  /** trojúhelníky vedle sebe se na úzkém displeji nezmenšují, ale zalomí pod sebe, aby seděl jejich poměr (téma 2.38) */
  stejneMeritko?: boolean;
  /** poznámka pod obrázkem, třeba že jde o náčrtek */
  poznamka?: string;
  popis?: string;
}

/** Obrázek dvou trojúhelníků s popisky ze zadání. */
export function obrazekDvou(t1: Troj, n1: NumT, t2: Troj, n2: NumT, j = 'cm', poloha: { otoceni: number; zrcadlo: boolean } = { otoceni: 0, zrcadlo: false }): ObrazekS {
  const pop = (t: Troj): Pick<TrojObr, 'strany' | 'uhly'> => ({
    strany: t.s.map((x) => (x ? `${textR(x)} ${j}` : null)) as Trojice<string | null>,
    uhly: t.u.map((x, i) => (x !== null ? `${textUh(t, i)} = ${textU(x)}` : null)) as Trojice<string | null>,
  });
  return {
    troj: [
      { body: bodyZeStran(n1.s), v: t1.v, ...pop(t1), barva: 'a' },
      { body: premisti(bodyZeStran(n2.s), poloha.otoceni, poloha.zrcadlo), v: t2.v, ...pop(t2), barva: 'b' },
    ],
  };
}

// ---------------------------------------------------------------------------
// Zadání pro řešené příklady a kalkulačku

export type ZadaniS =
  | { typ: 'rozhodni'; t1: UdajeZ; t2: UdajeZ; jednotka?: string; otoceni?: number; zrcadlo?: boolean }
  | { typ: 'odpovidajici'; zapis: [string, string]; prvek: string }
  | { typ: 'dopocitej'; zapis: [string, string]; t1: UdajeZ; hledam: string; jednotka?: string; otoceni?: number; zrcadlo?: boolean };

export function resS(z: ZadaniS): { r: ReseniS; titulek: string[]; obrazek?: ObrazekS } {
  const j = 'jednotka' in z && z.jednotka ? z.jednotka : 'cm';
  switch (z.typ) {
    case 'rozhodni': {
      const res = rozhodniPostup(z.t1, z.t2, j);
      const t1 = nactiTroj(z.t1);
      const t2 = nactiTroj(z.t2);
      const poloha = { otoceni: z.otoceni ?? 0, zrcadlo: z.zrcadlo ?? false };
      let obrazek: ObrazekS | undefined;
      if (res.obrazy) obrazek = obrazekDvou(t1, res.obrazy[0], t2, res.obrazy[1], j, poloha);
      else {
        const r1 = vyres(doplnUhly(t1).t);
        const r2 = vyres(doplnUhly(t2).t);
        if (r1.typ === 'jeden' && r2.typ === 'jeden') obrazek = obrazekDvou(t1, r1.t, t2, r2.t, j, poloha);
      }
      return { r: res, titulek: [`jsou trojúhelníky ${textTroj(t1.v)} a ${textTroj(t2.v)} shodné? `, res.zadaniTex], obrazek };
    }
    case 'odpovidajici': {
      const res = odpovidajiciPostup(z.zapis, z.prvek);
      return { r: res, titulek: ['co odpovídá prvku ', prectiVrcholySeznam(z.prvek).length === 2 ? `|${z.prvek}|` : texUh({ v: prectiVrcholy(z.zapis[0]) }, prectiVrcholy(z.zapis[0]).indexOf(z.prvek)), ', když ', res.zadaniTex] };
    }
    case 'dopocitej': {
      const res = dopocitejPostup(z.zapis, z.t1, z.hledam, j);
      const [a, b] = zapisTroj(z.zapis);
      const t1 = nactiTroj({ ...z.t1, v: a.join('') });
      const d = doplnUhly(t1);
      const rr = vyres(d.t);
      let obrazek: ObrazekS | undefined;
      if (rr.typ === 'jeden') {
        const t2: Troj = { v: b, s: [null, null, null], u: [null, null, null] };
        const hl = prectiVrcholySeznam(z.hledam).map((x) => b.indexOf(x));
        const o = obrazekDvou(t1, rr.t, t2, rr.t, j, { otoceni: z.otoceni ?? 0, zrcadlo: z.zrcadlo ?? false });
        if (hl.length === 2) o.troj[1].strany = [0, 1, 2].map((i) => (i === stranaMezi(hl[0], hl[1]) ? `${hl.map((k) => b[k]).join('')} = ?` : null)) as Trojice<string | null>;
        if (hl.length === 1) o.troj[1].uhly = [0, 1, 2].map((i) => (i === hl[0] ? `${textUh({ v: b }, i)} = ?` : null)) as Trojice<string | null>;
        obrazek = o;
      }
      const hl = prectiVrcholySeznam(z.hledam);
      const titulek =
        z.hledam === 'obvod'
          ? [`vypočítej obvod trojúhelníku ${textTroj(b)}, když `, res.zadaniTex]
          : ['vypočítej ', hl.length === 2 ? `|${hl.join('')}|` : texUh({ v: b }, b.indexOf(hl[0])), ', když ', res.zadaniTex];
      return { r: res, titulek, obrazek };
    }
  }
}
