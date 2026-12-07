// Mocniny s přirozeným mocnitelem, zápis čísla pomocí mocnin deseti, velká a malá čísla (téma 2.14):
// mocnina jako součin stejných činitelů (i s velkým mocnitelem), první mocnina, mocnina nuly,
// jedničky a záporného čísla, zápis součinu mocninou, pravidla pro počítání s mocninami
// (součin a podíl mocnin se stejným základem, mocnina mocniny, mocnina součinu), mocniny deseti,
// rozvinutý zápis čísla, zápis čísla ve tvaru a · 10ⁿ (1 ≤ a < 10) pro velká i malá čísla,
// převody oběma směry, velká čísla slovy (tisíc, milion, miliarda, bilion), porovnávání
// a početní operace s čísly ve tvaru a · 10ⁿ. Všechno s postupem a přesně: čísla jsou zlomky
// v BigInt, takže se nezaokrouhlí ani 10²⁴.
//
// Pojmy, pravidla a příklady ověřeny ze zdrojů, které se shodují:
//   - Matematika – Výrazy a rovnice 1, kap. 1 Někdy násobíme stejné činitele (Nakladatelství Nová
//     škola, 2016, ukázka učebnice, nns.cz): „a · a · a · … · a = aⁿ (n činitelů)“, „Číslo a se
//     nazývá základ mocniny, přirozené číslo n mocnitel, popř. exponent. Zavádíme, že a¹ = a.“;
//     3¹ = 3; 5³ = 125; 1,2⁵ = 2,488 32; 2 · 2 · … · 2 (12 činitelů) = 4 096; (−2)⁵ = −32;
//     (−1/3)⁴ = 1/81; „Je-li základ mocniny záporné číslo a exponent číslo liché, jde o záporné
//     číslo. Je-li základ mocniny záporné číslo a exponent číslo sudé, jde o kladné číslo.“;
//     420 miliard = 420 000 000 000; kap. 2 Pravidla pro počítání s mocninami;
//   - Mocniny a odmocniny (matematik.cz): „Číslo vynásobíme mezi sebou tolikrát, kolik je hodnota
//     mocnitele“ 2⁴ = 16; „Cokoliv umocněné na prvou se rovná číslu samotnému“; „Při násobení mocnin
//     se stejným základem stačí umocnit základ součtem mocnitelů“ 2³ · 2⁴ = 2⁷ = 128,
//     3² · 3⁴ = 3⁶ = 729; „Při dělení … rozdílem mocnitelů“ 2⁸ : 2⁵ = 2³ = 8; „Mocninu umocníme tak,
//     že základ mocniny umocníme součinem mocnitelů“ (3²)² = 3⁴ = 81 (u (2²)³ = 2⁶ má zdroj tiskovou
//     chybu 72, správně je 64); „Pokud umocňujeme součin/podíl, můžeme umocnit každé číslo zvlášť“
//     (3 · 4)² = 3² · 4² = 144, (6 : 2)² = 6² : 2² = 9;
//   - Mocnina a odmocnina, výukový materiál DUM (dum.rvp.cz): aⁿ = a · a · … · a (n činitelů);
//     pravidla: součin a podíl mocnin se stejným základem, součin mocnin se stejným exponentem,
//     umocňování mocniny; „Vyjádřete ve tvaru a · 10ⁿ, kde 1 ≤ a < 10“: 620 000 000, počet mm³
//     v 1 m³, počet sekund ve 24 hodinách; malá čísla se zápornou mocninou deseti:
//     0,000 006 : 0,000 3 = 6 · 10⁻⁶ : 3 · 10⁻⁴ = 2 · 10⁻²;
//   - ŠVP ZŠ T. G. Masaryka Velim (8. ročník, Mocniny s přirozeným mocnitelem a operace s nimi):
//     „mocnina nuly, záporného a kladného čísla“, „Rozvinutý zápis čísla v desítkové soustavě“,
//     „Zapíše dané číslo v desítkové soustavě pomocí mocnin deseti ve zkráceném tvaru a · 10ⁿ pro
//     1 < a < 10, n je celé číslo“, „Operace s mocninami: sčítání, odčítání, násobení a dělení mocnin,
//     umocňování součinu, zlomku a mocniny“, „má základní znalosti mocnin se záporným mocnitelem“;
//     ŠVP ZŠ Ke Studánce, Orlová (8. ročník): „Mocniny s přirozeným mocnitelem, rozvinutý zápis
//     čísla, číselné výrazy s mocninami. Početní operace s mocninami: sčítání, odčítání, násobení,
//     dělení, (umocňování)“;
//   - RVP ZV 2025 a modelový ŠVP NPI (8. ročník), MAT-MAT-001-ZV9-003: „Užívá zápis mocnin (včetně
//     zápisu čísel pomocí mocnin deseti např.: 3,1 x 10^5)“, „Čte a zapisuje velká čísla (např. řádu
//     miliony, miliardy,...); porovnává je a provádí s nimi početní operace.“, „Porovná a uspořádá
//     velká a malá čísla včetně zápisu čísel pomocí mocnin deseti.“, „Sčítá a odčítá / Násobí
//     a dělí čísla vyjádřené jako mocniny, včetně zápisu čísel pomocí mocnin deseti.“;
//   - Předpony SI (TZB-info, Dekadické díly a jejich násobky; NIST, Metric SI prefixes): kilo 10³
//     (tisíc), mega 10⁶ (milion), giga 10⁹ (miliarda), tera 10¹² (bilion), mili 10⁻³, mikro 10⁻⁶,
//     nano 10⁻⁹ (miliardtina).
// Výsledky testy porovnávají s příklady ze zdrojů (mocniny-deseti.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaMD extends Error {}

const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Přesná čísla (zlomek v BigInt)

/** Racionální číslo c/j v základním tvaru, j > 0. */
export interface R {
  c: bigint;
  j: bigint;
}

const absB = (x: bigint) => (x < 0n ? -x : x);
function nsdB(a: bigint, b: bigint): bigint {
  a = absB(a);
  b = absB(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export const P10 = (k: number) => 10n ** BigInt(k);

export function r(c: bigint | number, j: bigint | number = 1n): R {
  let cc = BigInt(c);
  let jj = BigInt(j);
  if (jj === 0n) throw new ChybaMD('Nulou dělit nelze.');
  if (jj < 0n) [cc, jj] = [-cc, -jj];
  const d = nsdB(cc, jj) || 1n;
  return { c: cc / d, j: jj / d };
}
export const plusR = (a: R, b: R) => r(a.c * b.j + b.c * a.j, a.j * b.j);
export const minusR = (a: R, b: R) => r(a.c * b.j - b.c * a.j, a.j * b.j);
export const kratR = (a: R, b: R) => r(a.c * b.c, a.j * b.j);
export const delR = (a: R, b: R) => {
  if (b.c === 0n) throw new ChybaMD('Nulou dělit nelze.');
  return r(a.c * b.j, a.j * b.c);
};
/** Mocnina s celým mocnitelem (záporný jen pro nenulový základ). */
export function mocR(a: R, n: number): R {
  if (n < 0) return delR(r(1), mocR(a, -n));
  return r(a.c ** BigInt(n), a.j ** BigInt(n));
}
export const rovnaR = (a: R, b: R) => a.c === b.c && a.j === b.j;
/** a < b → −1, a = b → 0, a > b → 1 */
export function porovnejR(a: R, b: R): -1 | 0 | 1 {
  const d = a.c * b.j - b.c * a.j;
  return d < 0n ? -1 : d > 0n ? 1 : 0;
}
const absR = (a: R): R => ({ c: absB(a.c), j: a.j });
/** Zlomek v LaTeXu (celé číslo bez zlomkové čáry). */
export const texZlomek = (v: R) => (v.j === 1n ? texR(v) : `${v.c < 0n ? '-' : ''}\\frac{${texR(r(absB(v.c)))}}{${texR(r(v.j))}}`);
const negR = (a: R): R => ({ c: -a.c, j: a.j });

/** Hodnota a · 10ⁿ. */
export const vedHodnota = (v: Ved): R => kratR(v.a, mocR(r(10), v.n));

// ---------------------------------------------------------------------------
// Zápis čísel

/** Konečný desetinný rozvoj: číslice celé a desetinné části, nebo null. */
export function rozvoj(x: R): { zaporne: boolean; cela: string; des: string } | null {
  let j = x.j;
  let p = 0;
  let q = 0;
  while (j % 2n === 0n) {
    j /= 2n;
    p++;
  }
  while (j % 5n === 0n) {
    j /= 5n;
    q++;
  }
  if (j !== 1n) return null;
  const d = Math.max(p, q);
  const n = absB(x.c) * P10(d) / x.j;
  const s = n.toString().padStart(d + 1, '0');
  return { zaporne: x.c < 0n, cela: s.slice(0, s.length - d), des: s.slice(s.length - d) };
}

/** Skupiny po třech číslicích (od 5 číslic): celá část zprava, desetinná zleva. */
const skupinyCele = (s: string, mez: string) => (s.length >= 5 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, mez) : s);
const skupinyDes = (s: string, mez: string) => (s.length >= 5 ? s.replace(/(\d{3})(?=\d)/g, `$1${mez}`) : s);

/** Číslo v LaTeXu: 45\,000\,000, 0{,}000\,06, -32. Necelé nekonečné jako zlomek. */
export function texR(x: R): string {
  const v = rozvoj(x);
  if (!v) return `${x.c < 0n ? '-' : ''}\\frac{${absB(x.c)}}{${x.j}}`;
  return `${v.zaporne ? '-' : ''}${skupinyCele(v.cela, '\\,')}${v.des ? `{,}${skupinyDes(v.des, '\\,')}` : ''}`;
}

/** Číslo do věty: „45 000 000“, „0,000 06“, „−32“. */
export function textR(x: R): string {
  const v = rozvoj(x);
  if (!v) return `${x.c < 0n ? '−' : ''}${absB(x.c)}/${x.j}`;
  return `${v.zaporne ? '−' : ''}${skupinyCele(v.cela, ' ')}${v.des ? `,${skupinyDes(v.des, ' ')}` : ''}`;
}

/** Kanonický zápis pro uložení v odpovědi: „-0.0003“, „310000000“. */
export function strR(x: R): string {
  const v = rozvoj(x);
  if (!v) throw new ChybaMD('Číslo nemá konečný desetinný rozvoj.');
  return `${v.zaporne ? '-' : ''}${v.cela}${v.des ? `.${v.des}` : ''}`;
}

/** Mocnitel v LaTeXu: 10^5, 10^{12}, 10^{-4}. */
export const texExp = (n: number) => (n >= 0 && n <= 9 ? String(n) : `{${n}}`);
export const texMoc = (zakladTex: string, n: number) => `${zakladTex}^${texExp(n)}`;
/** Základ v závorce, když je záporný. */
const zakladT = (b: bigint) => (b < 0n ? `(${b})` : String(b));
export const texMocB = (b: bigint, n: number) => texMoc(zakladT(b), n);
/** Mocnina s mocnitelem zapsaným výrazem: 2^{3 + 4}. */
const texMocS = (zakladTex: string, expTex: string) => `${zakladTex}^{${expTex}}`;

/** Číslo ve tvaru a · 10ⁿ. */
export interface Ved {
  a: R;
  n: number;
}
export const texVed = (v: Ved) => `${texR(v.a)} \\cdot ${texMoc('10', v.n)}`;
export const textVed = (v: Ved) => `${textR(v.a)} · 10${horni(v.n)}`;
const HORNI: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻' };
/** Mocnitel horním indexem pro obyčejný text: 10⁻⁴. */
export const horni = (n: number) => String(n).replace(/./g, (c) => HORNI[c] ?? c);

/** Je číslo ve tvaru a · 10ⁿ s 1 ≤ a < 10? */
export const jeNormovany = (v: Ved) => porovnejR(absR(v.a), r(1)) >= 0 && porovnejR(absR(v.a), r(10)) < 0;

/** Řád nejvyšší nenulové číslice: 45 000 000 → 7, 0,000 3 → −4. */
export function rad(x: R): number {
  if (x.c === 0n) throw new ChybaMD('Nulu nejde zapsat ve tvaru a · 10ⁿ s 1 ≤ a < 10.');
  const a = absR(x);
  let k = a.c.toString().length - a.j.toString().length;
  // 10^k ≤ a < 10^(k+1)
  while (porovnejR(a, mocR(r(10), k)) < 0) k--;
  while (porovnejR(a, mocR(r(10), k + 1)) >= 0) k++;
  return k;
}

/** Číslo ve tvaru a · 10ⁿ s 1 ≤ a < 10. */
export function naVed(x: R): Ved {
  const n = rad(x);
  return { a: delR(x, mocR(r(10), n)), n };
}

// ---------------------------------------------------------------------------
// Čtení vstupu

/** Úprava vstupu: jiné znaky minus a krát, LaTeX, mezery mezi trojicemi číslic. */
function normalizuj(s: string): string {
  return s
    .replace(/\\cdot|\\times/g, '·')
    .replace(/\\left|\\right/g, '')
    .replace(/\{,\}/g, ',')
    .replace(/\\,/g, ' ')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×]/g, '·')
    .replace(/÷/g, ':')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => Object.keys(HORNI).find((k) => HORNI[k] === c)).join('')})`)
    .replace(/(\d)[\s  ]+(?=\d{3}(?!\d))/g, '$1')
    .replace(/,(\d{3})[\s  ]+(?=\d)/g, ',$1')
    .replace(/(,\d*?\d{3})[\s  ]+(?=\d)/g, '$1')
    .trim();
}

/** Desetinné nebo celé číslo bez mocniny: „45 000 000“, „0,000 3“, „-32“, „2.5“. */
export function prectiCislo(vstup: string): R | null {
  // mezery smí být jen mezi trojicemi číslic (ty už normalizuj spojil) a za znaménkem
  const s = normalizuj(vstup).replace(/^([+-])\s+/, '$1');
  const m = s.match(/^([+-])?(\d*)(?:[.,](\d+))?$/);
  if (!m || (!m[2] && !m[3])) return null;
  if ((m[2] ?? '').length + (m[3] ?? '').length > 40) return null;
  const des = m[3] ?? '';
  const x = r(BigInt((m[2] || '0') + des), P10(des.length));
  return m[1] === '-' ? negR(x) : x;
}

const EXP = String.raw`\^\s*(?:\{\s*([+-]?\s*\d+)\s*\}|\(\s*([+-]?\s*\d+)\s*\)|([+-]?\s*\d+))`;

/** Mocnitel ze skupin regulárního výrazu EXP. */
const expZ = (m: RegExpMatchArray, i: number) => Number((m[i] ?? m[i + 1] ?? m[i + 2]).replace(/\s+/g, ''));

/** Číslo zapsané pomocí mocniny deseti: „3,1 · 10^5“, „3,1*10^5“, „3,1 . 10^5“, „10^-4“, „3,1e5“. */
export function prectiVed(vstup: string): Ved | null {
  const s = normalizuj(vstup);
  let m = s.match(new RegExp(String.raw`^(.*?)\s*(?:·|\.|x)\s*10\s*${EXP}$`));
  if (m) {
    const a = prectiCislo(m[1]);
    const n = expZ(m, 2);
    if (!a || Math.abs(n) > 60) return null;
    return { a, n };
  }
  m = s.match(new RegExp(String.raw`^([+-])?\s*10\s*${EXP}$`));
  if (m) {
    const n = expZ(m, 2);
    if (Math.abs(n) > 60) return null;
    return { a: r(m[1] === '-' ? -1 : 1), n };
  }
  m = s.match(/^([+-]?\d*(?:[.,]\d+)?)\s*[eE]\s*([+-]?\d+)$/);
  if (m) {
    const a = prectiCislo(m[1]);
    const n = Number(m[2]);
    if (!a || Math.abs(n) > 60) return null;
    return { a, n };
  }
  return null;
}

/** Mocnina celého čísla: „2^7“, „(-2)^5“, „10^-3“, „10^{-3}“. */
export function prectiMocninu(vstup: string): { zaklad: bigint; n: number } | null {
  const s = normalizuj(vstup);
  const m = s.match(new RegExp(String.raw`^(?:\(\s*([+-]?\d+)\s*\)|(\d+))\s*${EXP}$`));
  if (!m) return null;
  const n = expZ(m, 3);
  if (Math.abs(n) > 200) return null;
  return { zaklad: BigInt(m[1] ?? m[2]), n };
}

/** Velké číslo slovy: „3,5 miliardy“, „420 miliard“, „2 miliony“, „1,2 bilionu“, „15 tisíc“. */
export function prectiSlovy(vstup: string): { a: R; n: 3 | 6 | 9 | 12 } | null {
  const s = normalizuj(vstup).toLowerCase();
  const m = s.match(/^(\d+(?:[.,]\d+)?)\s*(tisíc|tisíce|tis\.|milion|miliony|milionů|milionu|mil\.|miliarda|miliardy|miliard|mld\.|bilion|biliony|bilionů|bilionu)$/);
  if (!m) return null;
  const a = prectiCislo(m[1]);
  if (!a) return null;
  const w = m[2];
  const n = w.startsWith('tis') ? 3 : w.startsWith('miliard') || w === 'mld.' ? 9 : w.startsWith('bilion') ? 12 : 6;
  return { a, n };
}

// ---------------------------------------------------------------------------
// Velká čísla slovy

export const SLOVA_VELKA: { n: 3 | 6 | 9 | 12; tvary: [string, string, string, string]; jeden: string }[] = [
  // 1, 2–4, 5 a víc, desetinné číslo
  { n: 3, tvary: ['tisíc', 'tisíce', 'tisíc', 'tisíce'], jeden: 'Jeden tisíc' },
  { n: 6, tvary: ['milion', 'miliony', 'milionů', 'milionu'], jeden: 'Jeden milion' },
  { n: 9, tvary: ['miliarda', 'miliardy', 'miliard', 'miliardy'], jeden: 'Jedna miliarda' },
  { n: 12, tvary: ['bilion', 'biliony', 'bilionů', 'bilionu'], jeden: 'Jeden bilion' },
];

/** Tvar slova po čísle: 1 milion, 3 miliony, 5 milionů, 2,5 milionu. */
export function slovoPoCisle(a: R, tvary: [string, string, string, string]): string {
  if (a.j !== 1n) return tvary[3];
  const n = absB(a.c);
  if (n === 1n) return tvary[0];
  if (n >= 2n && n <= 4n) return tvary[1];
  return tvary[2];
}

/** Číslo slovy s milionem, miliardou …: 3 500 000 000 → „3,5 miliardy“ (nebo null). */
export function slovy(x: R): string | null {
  for (const s of [...SLOVA_VELKA].reverse()) {
    const a = delR(x, mocR(r(10), s.n));
    if (porovnejR(absR(a), r(1)) >= 0 && rozvoj(a) && (rozvoj(a)!.des.length <= 3)) return `${textR(a)} ${slovoPoCisle(a, s.tvary)}`;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniMD extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** přesná hodnota výsledku */
  vysl?: R;
  /** výsledek ve tvaru a · 10ⁿ */
  ved?: Ved;
  /** výsledek jako jedna mocnina */
  mocnina?: { zaklad: bigint; n: number };
  /** porovnání */
  znak?: '<' | '=' | '>';
}

const NAZVY_MOCNIN: Record<number, string> = { 1: 'první', 2: 'druhá', 3: 'třetí', 4: 'čtvrtá', 5: 'pátá', 6: 'šestá', 7: 'sedmá', 8: 'osmá', 9: 'devátá', 10: 'desátá' };
/** „pátá mocnina“, „12. mocnina“ */
export const nazevMocniny = (n: number) => `${NAZVY_MOCNIN[n] ?? `${n}.`} mocnina`;
/** „5 činitelů“, „3 činitelé“, „1 činitel“ */
export const cinitelu = (n: number) => `${n} ${n === 1 ? 'činitel' : n <= 4 ? 'činitelé' : 'činitelů'}`;
const mist = (k: number) => `${k} ${k === 1 ? 'místo' : k <= 4 ? 'místa' : 'míst'}`;
const nul = (k: number) => `${k} ${k === 1 ? 'nulu' : k <= 4 ? 'nuly' : 'nul'}`;
const soucin = (t: string, n: number) => Array.from({ length: n }, () => t).join(' \\cdot ');
/** Víc řádků pod sebou, aby se dlouhý výpočet vešel na úzký telefon. */
const podSebou = (radky: string[]) => (radky.length > 1 ? `\\begin{gathered} ${radky.join(' \\\\ ')} \\end{gathered}` : radky[0]);

/** Hlídá, aby čísla zůstala rozumně velká (zobrazení i výpočet). */
function hlidej(x: R) {
  if (x.c.toString().length > 45 || x.j.toString().length > 45) throw new ChybaMD('Výsledek je moc velký. Zkus menší čísla nebo menší mocnitel.');
}

/** Základ mocniny ze zápisu: celé, desetinné číslo nebo zlomek (i záporné). */
export interface Zaklad {
  h: R;
  /** jak je zapsaný v LaTeXu (bez závorky) */
  tex: string;
  druh: 'cele' | 'desetinne' | 'zlomek';
  /** zlomek: čitatel a jmenovatel, jak jsou napsané (bez znaménka) */
  zl?: [bigint, bigint];
}

export function prectiZaklad(vstup: string): Zaklad | null {
  const s = normalizuj(vstup).replace(/\s+/g, '');
  const m = s.match(/^([+-])?(\d+)\/(\d+)$/);
  if (m) {
    const h = r(BigInt(m[2]) * (m[1] === '-' ? -1n : 1n), BigInt(m[3]));
    if (m[3] === '0') return null;
    return { h, tex: `${m[1] === '-' ? '-' : ''}\\frac{${m[2]}}{${m[3]}}`, druh: 'zlomek', zl: [BigInt(m[2]), BigInt(m[3])] };
  }
  const x = prectiCislo(s);
  if (!x) return null;
  const des = (s.split(/[.,]/)[1] ?? '').length;
  if (des > 6) return null;
  return { h: x, tex: texR(x), druh: x.j === 1n && !des ? 'cele' : 'desetinne' };
}

/** Základ v LaTeXu se závorkou, když je záporný nebo zlomek. */
export function zakladTexZ(z: Zaklad): string {
  if (z.druh === 'zlomek') return `\\left(${z.tex}\\right)`;
  return z.h.c < 0n ? `(${z.tex})` : z.tex;
}

/** Postupné násobení: 3^4 = 3 · 3 · 3 · 3 = 9 · 3 · 3 = 27 · 3 = 81. */
function retezNasobeni(m: R, mT: string, n: number): string {
  const casti = [texMoc(mT, n), soucin(mT, n)];
  let v = m;
  for (let i = 2; i < n; i++) {
    v = kratR(v, m);
    casti.push(`${texR(v)} \\cdot ${soucin(mT, n - i)}`);
  }
  casti.push(texR(mocR(m, n)));
  return casti.join(' = ');
}

/** Mocnina nezáporného základu jako kroky postupu. */
function mocninaKladna(z: Zaklad, n: number, kroky: Krok[]): R {
  const h = z.h;
  const v = mocR(h, n);
  hlidej(v);
  const zt = zakladTexZ(z);
  if (n === 1) {
    kroky.push({ popis: 'První mocnina čísla je číslo samo. Součin má jediného činitele:', latex: `${texMoc(zt, 1)} = ${z.tex}` });
    return v;
  }
  if (h.c === 0n) {
    kroky.push({ popis: 'Násobíš samé nuly. Součin, ve kterém je nula, je vždy nula:', latex: `${texMoc(zt, n)} = ${soucin('0', Math.min(n, 5))}${n > 5 ? ' \\cdot \\ldots' : ''} = 0` });
    return v;
  }
  if (h.c === 1n && h.j === 1n) {
    kroky.push({ popis: 'Jednička vynásobená jedničkou je zase jednička, ať jich násobíš kolik chceš:', latex: `${texMoc(zt, n)} = ${soucin('1', Math.min(n, 5))}${n > 5 ? ' \\cdot \\ldots' : ''} = 1` });
    return v;
  }
  if (z.druh === 'cele' && h.c === 10n) {
    kroky.push({
      popis: `Každé násobení deseti připíše k číslu jednu nulu. Mocnina ${$(texMoc('10', n))} je proto jednička a za ní ${nul(n)}:`,
      latex: n <= 6 ? `${texMoc('10', n)} = ${soucin('10', n)} = ${texR(v)}` : `${texMoc('10', n)} = ${texR(v)}`,
    });
    return v;
  }
  if (z.druh === 'cele') {
    // číslo s nulami na konci
    let m = h.c;
    let k = 0;
    while (m % 10n === 0n) {
      m /= 10n;
      k++;
    }
    if (k > 0) {
      const mr = r(m);
      kroky.push({ popis: `Číslo ${textR(h)} končí ${k === 1 ? 'jednou nulou' : k === 2 ? 'dvěma nulami' : `${k} nulami`}. Umocni nejdřív číslo bez nul na konci:`, latex: n <= 4 ? retezNasobeni(mr, String(m), n) : `${texMocB(m, n)} = ${texR(mocR(mr, n))}` });
      kroky.push({
        popis: `Každá nula se při násobení ${n} stejných činitelů objeví ve výsledku ${n}krát. Za výsledek proto připiš ${n} · ${k} = ${nul(n * k)}:`,
        latex: `${texMoc(z.tex, n)} = ${texR(v)}`,
      });
      return v;
    }
    if (n <= 4) {
      kroky.push({ popis: `Mocnina s mocnitelem ${n} je součin ${cinitelu(n).replace(/ činitel.*/, '')} stejných činitelů. Násob postupně zleva:`, latex: retezNasobeni(h, z.tex, n) });
      return v;
    }
    kroky.push({ popis: `Mocnitel ${n} říká, že násobíš ${cinitelu(n)} ${$(z.tex)}:`, latex: `${texMoc(z.tex, n)} = ${n <= 6 ? soucin(z.tex, n) : `${soucin(z.tex, 3)} \\cdot \\ldots \\cdot ${z.tex}`}` });
    const radky: string[] = [];
    let radek: string[] = [];
    for (let i = 2; i <= n; i++) {
      radek.push(`${texMoc(z.tex, i)} = ${texR(mocR(h, i))}`);
      if (radek.length === 2 || i === n) {
        radky.push(radek.join(' \\qquad '));
        radek = [];
      }
    }
    kroky.push({ popis: `Násob postupně: každá další mocnina je ${textR(h)}krát větší než předchozí.`, latex: podSebou(radky) });
    return v;
  }
  if (z.druh === 'desetinne') {
    const d = (rozvoj(h)?.des ?? '').length;
    const N = h.c * P10(d) / h.j;
    const Nr = r(N);
    kroky.push({ popis: 'Umocni číslo bez desetinné čárky:', latex: n <= 3 ? retezNasobeni(Nr, String(N), n) : `${texMocB(N, n)} = ${texR(mocR(Nr, n))}` });
    kroky.push({
      popis: `Číslo ${textR(h)} má ${d === 1 ? 'jedno desetinné místo' : `${d} desetinná místa`}. Při násobení se počty desetinných míst sečtou, výsledek jich bude mít ${n} · ${d} = ${n * d}.${String(N ** BigInt(n)).length <= n * d ? ' Chybějící místa doplň nulami před číslem.' : ''}`,
      latex: `${texMoc(z.tex, n)} = ${texR(v)}`,
    });
    return v;
  }
  // zlomek
  const [c, j] = z.zl ?? [h.c, h.j];
  const cn = c ** BigInt(n);
  const jn = j ** BigInt(n);
  kroky.push({
    popis: 'Umocni zvlášť čitatele a zvlášť jmenovatele:',
    latex: `${texMoc(zt, n)} = \\frac{${texMocB(c, n)}}{${texMocB(j, n)}} = \\frac{${texR(r(cn))}}{${texR(r(jn))}}${r(cn, jn).j !== jn ? ` = ${texZlomek(v)}` : ''}`,
  });
  return v;
}

/** Mocnina s přirozeným mocnitelem. bezZavorky: −2⁴ (umocní se jen 2). */
function mocninaPostup_(z: Zaklad, n: number, volby: { bezZavorky?: boolean } = {}): ReseniMD {
  if (!Number.isInteger(n) || n < 1) throw new ChybaMD('Mocnitel musí být přirozené číslo: 1, 2, 3 …');
  if (n > 60) throw new ChybaMD('Zadej menší mocnitel (nejvýš 60).');
  const kroky: Krok[] = [];
  const abs: Zaklad = { ...z, h: absR(z.h), tex: z.tex.replace(/^-/, '') };
  let v: R;
  let zadaniTex: string;
  if (n === 1 && !volby.bezZavorky) {
    zadaniTex = texMoc(zakladTexZ(z), 1);
    kroky.push({ popis: 'První mocnina čísla je číslo samo. Součin má jediného činitele:', latex: `${zadaniTex} = ${z.tex}` });
    return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${z.tex}`, vysl: z.h };
  }
  if (z.h.c < 0n && volby.bezZavorky) {
    zadaniTex = `-${texMoc(zakladTexZ(abs), n)}`;
    kroky.push({ popis: `Bez závorky se umocňuje jen číslo ${$(abs.tex)}. Minus stojí před mocninou a jen se opíše.` });
    v = negR(mocninaKladna(abs, n, kroky));
  } else if (z.h.c < 0n) {
    zadaniTex = texMoc(zakladTexZ(z), n);
    const sude = n % 2 === 0;
    kroky.push({
      popis: `Násobíš ${n <= 4 ? `${n} záporné činitele` : `${n} záporných činitelů`}. ${sude ? 'Sudý počet záporných činitelů dá kladný výsledek.' : 'Lichý počet záporných činitelů dá záporný výsledek.'} Pak už umocníš číslo bez znaménka:`,
      latex: `${zadaniTex} = ${sude ? '' : '-'}${texMoc(zakladTexZ(abs), n)}`,
    });
    v = mocninaKladna(abs, n, kroky);
    if (!sude) v = negR(v);
  } else {
    zadaniTex = texMoc(zakladTexZ(z), n);
    v = mocninaKladna(z, n, kroky);
  }
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${z.druh === 'zlomek' ? texZlomek(v) : texR(v)}`, vysl: v };
}

/** Součin stejných činitelů zapsaný mocninou: 5 · 5 · 5 · 5 = 5⁴. */
function zapisMocninouPostup_(z: Zaklad, pocet: number): ReseniMD {
  const zt = zakladTexZ(z);
  const zadaniTex = soucin(zt, pocet);
  const v = mocR(z.h, pocet);
  const mT = texMoc(zt, pocet);
  return {
    kroky: [{ popis: `V součinu ${pocet >= 2 && pocet <= 4 ? 'jsou' : 'je'} ${cinitelu(pocet)} a ${pocet === 1 ? 'je jen jeden' : 'všichni jsou stejní'}. Činitel ${$(zt)} je základ mocniny, počet činitelů ${pocet} je mocnitel.` }],
    zadaniTex,
    zaverTex: `${zadaniTex} = ${mT}`,
    vysl: v,
    mocnina: z.druh === 'cele' ? { zaklad: z.h.c, n: pocet } : undefined,
  };
}

// ---------------------------------------------------------------------------
// Pravidla pro počítání s mocninami

/** Výraz z mocnin celých čísel: „2^3 · 2^4 : 2^5“, „(2^3)^2“, „2^4 · 5^4“, „(2 · 5)^3“. */
type UzelP = { t: 'c'; b: bigint } | { t: 'pow'; a: UzelP; n: number } | { t: 'o'; op: '·' | ':'; a: UzelP; b: UzelP } | { t: 'z'; v: UzelP };

export function prectiPravidlo(vstup: string): UzelP {
  const s = normalizuj(vstup).replace(/\s+/g, '').replace(/\{/g, '(').replace(/\}/g, ')');
  let i = 0;
  const chyba = () => new ChybaMD('Tomuhle zápisu nerozumím. Piš třeba 2^3 · 2^4, 3^7 : 3^2, (2^3)^2 nebo 2^4 · 5^4.');
  function vyraz(): UzelP {
    let u = mocnina();
    while (s[i] === '·' || s[i] === ':' || s[i] === '.') {
      const op = s[i] === ':' ? ':' : '·';
      i++;
      u = { t: 'o', op, a: u, b: mocnina() };
    }
    return u;
  }
  function mocnina(): UzelP {
    let u = atom();
    while (s[i] === '^') {
      i++;
      const m = s.slice(i).match(/^(?:\(([+-]?\d+)\)|([+-]?\d+))/);
      if (!m) throw chyba();
      i += m[0].length;
      const n = Number(m[1] ?? m[2]);
      if (n < 1) throw new ChybaMD('Mocnitel musí být přirozené číslo: 1, 2, 3 …');
      if (n > 60) throw new ChybaMD('Zadej menší mocnitel (nejvýš 60).');
      u = { t: 'pow', a: u, n };
    }
    return u;
  }
  function atom(): UzelP {
    if (s[i] === '(') {
      i++;
      // záporné číslo v závorce
      const m = s.slice(i).match(/^-(\d+)\)/);
      if (m) {
        i += m[0].length;
        return { t: 'c', b: -BigInt(m[1]) };
      }
      const v = vyraz();
      if (s[i] !== ')') throw chyba();
      i++;
      return { t: 'z', v };
    }
    const m = s.slice(i).match(/^\d+/);
    if (!m) throw chyba();
    i += m[0].length;
    if (m[0].length > 6) throw new ChybaMD('Zadej menší základ.');
    return { t: 'c', b: BigInt(m[0]) };
  }
  const u = vyraz();
  if (i !== s.length) throw chyba();
  return u;
}

export function texP(u: UzelP): string {
  switch (u.t) {
    case 'c':
      return zakladT(u.b);
    case 'z':
      return `(${texP(u.v)})`;
    case 'pow':
      return texMoc(u.a.t === 'pow' ? `(${texP(u.a)})` : texP(u.a), u.n);
    case 'o':
      return `${texP(u.a)} ${u.op === '·' ? '\\cdot' : ':'} ${texP(u.b)}`;
  }
}

/** Činitel řetězu: základ, mocnitel, násobí (true) nebo dělí. */
interface Cinitel {
  b: bigint;
  n: number;
  krat: boolean;
}

/** Řetěz násobení a dělení mocnin celých čísel (zleva), jinak null. */
function retezCinitelu(u: UzelP): Cinitel[] | null {
  const listy: UzelP[] = [];
  const ops: ('·' | ':')[] = [];
  const sber = (x: UzelP) => {
    if (x.t === 'o') {
      sber(x.a);
      ops.push(x.op);
      listy.push(x.b);
    } else listy.push(x);
  };
  sber(u);
  const out: Cinitel[] = [];
  for (const [i, x] of listy.entries()) {
    const krat = i === 0 || ops[i - 1] === '·';
    if (x.t === 'c') out.push({ b: x.b, n: 1, krat });
    else if (x.t === 'pow' && x.a.t === 'c') out.push({ b: x.a.b, n: x.n, krat });
    else return null;
  }
  return out;
}

const hodnotaP = (u: UzelP): R => {
  switch (u.t) {
    case 'c':
      return r(u.b);
    case 'z':
      return hodnotaP(u.v);
    case 'pow':
      return mocR(hodnotaP(u.a), u.n);
    case 'o':
      return u.op === '·' ? kratR(hodnotaP(u.a), hodnotaP(u.b)) : delR(hodnotaP(u.a), hodnotaP(u.b));
  }
};

/**
 * Zjednoduší výraz s mocninami podle pravidel: součin a podíl mocnin se stejným základem,
 * mocnina mocniny, součin mocnin se stejným mocnitelem, mocnina součinu a podílu.
 */
function pravidloPostup_(u: UzelP): ReseniMD {
  const zadaniTex = texP(u);
  const v = hodnotaP(u);
  hlidej(v);
  const kroky: Krok[] = [];
  const hotovo = (zaklad: bigint, n: number, popisVysl = true): ReseniMD => {
    const mt = texMocB(zaklad, n);
    if (popisVysl) kroky.push({ popis: 'Hodnota pro kontrolu:', latex: `${mt} = ${texR(mocR(r(zaklad), n))}` });
    return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${mt}`, vysl: v, mocnina: { zaklad, n } };
  };

  // mocnina mocniny (a^m)^n
  if (u.t === 'pow' && u.a.t === 'z' && u.a.v.t === 'pow' && u.a.v.a.t === 'c') {
    const b = u.a.v.a.b;
    const m = u.a.v.n;
    const n = u.n;
    const vnitrni = texMocB(b, m);
    kroky.push({
      popis: `Mocnina mocniny: ${cinitelu(n).replace(/ činitel.*/, '')}krát násobíš ${$(vnitrni)}. Mocnitele se při násobení sčítají, takže se vlastně násobí: ${m} · ${n} = ${m * n}.`,
      latex: n <= 4 ? `${zadaniTex} = ${soucin(vnitrni, n)} = ${texMocB(b, m * n)}` : `${zadaniTex} = ${texMocS(zakladT(b), `${m} \\cdot ${n}`)} = ${texMocB(b, m * n)}`,
    });
    return hotovo(b, m * n);
  }

  // mocnina součinu nebo podílu (a · b)^n, (a : b)^n
  if (u.t === 'pow' && u.a.t === 'z' && u.a.v.t === 'o' && u.a.v.a.t === 'c' && u.a.v.b.t === 'c') {
    const { op } = u.a.v;
    const a = u.a.v.a.b;
    const b = u.a.v.b.b;
    const n = u.n;
    const opT = op === '·' ? '\\cdot' : ':';
    const ma = mocR(r(a), n);
    const mb = mocR(r(b), n);
    kroky.push({
      popis: op === '·' ? 'Mocnina součinu: umocni každého činitele zvlášť.' : 'Mocnina podílu: umocni zvlášť dělence a dělitele.',
      latex: `${zadaniTex} = ${texMocB(a, n)} ${opT} ${texMocB(b, n)} = ${texR(ma)} ${opT} ${texR(mb)} = ${texR(v)}`,
    });
    const z = op === '·' ? a * b : b !== 0n && a % b === 0n ? a / b : null;
    if (z !== null) {
      kroky.push({ popis: `Kontrola: můžeš i nejdřív spočítat závorku a pak umocnit.`, latex: `${zadaniTex} = ${texMocB(z, n)} = ${texR(v)}` });
    }
    return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texR(v)}`, vysl: v };
  }

  // a : b · c se čte zleva jako (a : b) · c, takže dělí jen ten, kdo stojí hned za dvojtečkou
  const cin = retezCinitelu(u);
  if (!cin || cin.length < 2) throw new ChybaMD('Tenhle zápis neumím zjednodušit pravidly. Zkus třeba 2^3 · 2^4, 3^7 : 3^2, (2^3)^2 nebo 2^4 · 5^4.');

  const zaklady = [...new Set(cin.map((x) => x.b))];
  if (zaklady.length === 1) {
    const b = zaklady[0];
    const bT = zakladT(b);
    const n = cin.reduce((s, x) => s + (x.krat ? x.n : -x.n), 0);
    const jednicky = cin.filter((x) => x.n === 1);
    if (jednicky.length) kroky.push({ popis: `Číslo bez mocnitele je první mocnina: ${$(`${bT} = ${texMoc(bT, 1)}`)}.` });
    const exp = cin.map((x, i) => `${i === 0 ? '' : x.krat ? ' + ' : ' - '}${x.n}`).join('');
    const vsechnyKrat = cin.every((x) => x.krat);
    const vsechnyDel = cin.slice(1).every((x) => !x.krat);
    const popis = vsechnyKrat
      ? 'Součin mocnin se stejným základem: základ opiš a mocnitele sečti. Všech činitelů dohromady je tolik, kolik je součet mocnitelů.'
      : vsechnyDel && cin.length === 2
        ? 'Podíl mocnin se stejným základem: základ opiš a od mocnitele dělence odečti mocnitel dělitele. Stejní činitelé v dělenci a děliteli se vykrátí.'
        : 'Mocniny se stejným základem: základ opiš. Mocnitele činitelů, kterými násobíš, přičti, mocnitele těch, kterými dělíš, odečti.';
    if (n < 0 || (n === 0 && b !== 10n)) {
      throw new ChybaMD(n === 0 ? 'Výsledek je 1: dělenec a dělitel jsou stejné.' : 'Mocnitel by vyšel záporný. Takové mocniny umíme jen u desítky (malá čísla), zkus jiný příklad.');
    }
    // ukázka, proč pravidlo platí (u malých mocnitelů)
    if (cin.length === 2 && cin[0].n + cin[1].n <= 8) {
      const [x, y] = cin;
      if (y.krat) {
        kroky.push({
          popis: 'Proč to platí: rozepiš obě mocniny na součiny.',
          latex: `${zadaniTex} = (${soucin(bT, x.n)}) \\cdot (${soucin(bT, y.n)}) = ${texMoc(bT, x.n + y.n)}`,
        });
      } else if (x.n > y.n) {
        kroky.push({
          popis: `Proč to platí: rozepiš obě mocniny na součiny a zkrať ${y.n === 1 ? 'společného činitele' : `${y.n} společné činitele`}.`,
          latex: `${zadaniTex} = \\frac{${soucin(bT, x.n)}}{${soucin(bT, y.n)}} = ${texMoc(bT, x.n - y.n)}`,
        });
      }
    }
    kroky.push({ popis, latex: `${zadaniTex} = ${texMocS(bT, exp)} = ${texMocB(b, n)}` });
    return hotovo(b, n);
  }

  // součin (podíl) mocnin se stejným mocnitelem: a^n · b^n = (a · b)^n
  if (cin.length === 2 && cin[0].n === cin[1].n && cin[0].n > 1) {
    const [x, y] = cin;
    const n = x.n;
    if (y.krat) {
      const z = x.b * y.b;
      kroky.push({
        popis: `Obě mocniny mají stejný mocnitel ${n}. Spoj je do mocniny součinu: dvojice činitelů ${$(`${zakladT(x.b)} \\cdot ${zakladT(y.b)}`)} se ${n}krát opakuje.`,
        latex: `${zadaniTex} = (${zakladT(x.b)} \\cdot ${zakladT(y.b)})^${texExp(n)} = ${texMocB(z, n)}`,
      });
      return hotovo(z, n);
    }
    if (y.b !== 0n && x.b % y.b === 0n) {
      const z = x.b / y.b;
      kroky.push({
        popis: `Obě mocniny mají stejný mocnitel ${n}. Spoj je do mocniny podílu:`,
        latex: `${zadaniTex} = (${zakladT(x.b)} : ${zakladT(y.b)})^${texExp(n)} = ${texMocB(z, n)}`,
      });
      return hotovo(z, n);
    }
  }
  throw new ChybaMD('Tady mají mocniny různé základy i různé mocnitele, pravidla nepomohou. Spočítej každou mocninu zvlášť.');
}

// ---------------------------------------------------------------------------
// Mocniny deseti

/** 10ⁿ jako číslo (n může být i záporné: malá čísla). */
function mocninaDesetiPostup_(n: number): ReseniMD {
  if (!Number.isInteger(n) || Math.abs(n) > 40) throw new ChybaMD('Zadej mocnitel od −40 do 40.');
  const v = mocR(r(10), n);
  const zadaniTex = texMoc('10', n);
  const kroky: Krok[] = [];
  if (n > 0) {
    kroky.push({ popis: `Mocnina ${$(zadaniTex)} je součin ${n === 1 ? 'jedné desítky' : `${n} desítek`}. Každá desítka připíše jednu nulu, proto je to jednička a za ní ${nul(n)}.`, latex: n <= 5 ? `${zadaniTex} = ${soucin('10', n)} = ${texR(v)}` : undefined });
  } else if (n === 0) {
    kroky.push({ popis: 'Dohoda: nultá mocnina desítky je 1. Jednička a za ní žádná nula.' });
  } else {
    const k = -n;
    kroky.push({
      popis: `Záporný mocnitel je dohoda pro malá čísla: ${$(zadaniTex)} znamená ${$(`\\frac{1}{${texMoc('10', k)}}`)}, tedy jedna ${k === 1 ? 'desetina' : k === 2 ? 'setina' : k === 3 ? 'tisícina' : `děleno ${textR(mocR(r(10), k))}`}. Jednička je ${k === 1 ? 'na prvním' : `na ${k}.`} desetinném místě.`,
      latex: `${zadaniTex} = \\frac{1}{${texMoc('10', k)}} = \\frac{1}{${texR(mocR(r(10), k))}} = ${texR(v)}`,
    });
  }
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texR(v)}`, vysl: v, mocnina: { zaklad: 10n, n } };
}

/** 1 000 000 → 10⁶, 0,001 → 10⁻³. */
function naMocninuDesetiPostup_(x: R): ReseniMD {
  const n = rad(x);
  if (!rovnaR(x, mocR(r(10), n))) throw new ChybaMD(`Číslo ${textR(x)} není mocnina deseti (jednička s nulami). Zkus převod na tvar a · 10ⁿ.`);
  const zadaniTex = texR(x);
  const kroky: Krok[] =
    n >= 0
      ? [{ popis: `Spočítej nuly za jedničkou: je jich ${n}. Tolik desítek musíš vynásobit, a to je mocnitel.` }]
      : [{ popis: `Jednička je na ${-n}. desetinném místě, číslo je ${$(`\\frac{1}{${texMoc('10', -n)}}`)}. Pro malá čísla se píše mocnitel se znaménkem minus.`, latex: `${zadaniTex} = \\frac{1}{${texR(mocR(r(10), -n))}} = \\frac{1}{${texMoc('10', -n)}}` }];
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texMoc('10', n)}`, vysl: x, mocnina: { zaklad: 10n, n } };
}

/** Rozvinutý zápis přirozeného čísla: 3 507 = 3 · 10³ + 5 · 10² + 7. */
function rozvinutyPostup_(x: R): ReseniMD {
  if (x.j !== 1n || x.c <= 0n) throw new ChybaMD('Rozvinutý zápis umím u přirozených čísel.');
  if (x.c.toString().length > 13) throw new ChybaMD('Zadej menší číslo (nejvýš 13 číslic).');
  const s = x.c.toString();
  const cleny: string[] = [];
  const popisy: string[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    const k = s.length - 1 - i;
    if (c === '0') continue;
    cleny.push(k === 0 ? c : k === 1 ? `${c} \\cdot 10` : `${c} \\cdot ${texMoc('10', k)}`);
    popisy.push(k === 0 ? `${c} jednotek` : `${c} · ${textR(mocR(r(10), k))}`);
  }
  const zadaniTex = texR(x);
  const rozpis = cleny.join(' + ');
  return {
    kroky: [
      { popis: 'Rozlož číslo podle řádů: každá číslice říká, kolik je v čísle jednotek, desítek, stovek … Nuly vynechej.', latex: `${zadaniTex} = ${s.split('').map((c, i) => [c, s.length - 1 - i] as const).filter(([c]) => c !== '0').map(([c, k]) => (k === 0 ? c : `${c} \\cdot ${texR(mocR(r(10), k))}`)).join(' + ')}` },
      { popis: 'Řády zapiš mocninami deseti: desítka je 10, stovka je 10², tisícovka 10³ a tak dál.' },
    ],
    zadaniTex,
    zaverTex: `${zadaniTex} = ${rozpis}`,
    vysl: x,
  };
}

// ---------------------------------------------------------------------------
// Tvar a · 10ⁿ

/** Převod čísla na tvar a · 10ⁿ, kde 1 ≤ a < 10. */
function naTvarPostup_(x: R): ReseniMD {
  if (x.c <= 0n) throw new ChybaMD(x.c === 0n ? 'Nulu nejde zapsat ve tvaru a · 10ⁿ s 1 ≤ a < 10.' : 'Zadej kladné číslo.');
  if (!rozvoj(x)) throw new ChybaMD('Zadej celé nebo desetinné číslo.');
  hlidej(x);
  const v = naVed(x);
  const zadaniTex = texR(x);
  const kroky: Krok[] = [];
  const n = v.n;
  if (n > 0) {
    kroky.push({
      popis: `Hledáš číslo ${$('a')} od 1 do 10: v čísle ${textR(x)} posuň desetinnou čárku doleva tak, aby před ní zůstala jen první číslice. Dostaneš ${textR(v.a)}. Čárku jsi posunul/a o ${mist(n)}.`,
    });
    kroky.push({
      popis: `Posun čárky o ${mist(n)} doleva je dělení číslem ${textR(mocR(r(10), n))}. Aby se hodnota nezměnila, musíš jím zase násobit, a to je ${$(texMoc('10', n))}:`,
      latex: `${zadaniTex} = ${texR(v.a)} \\cdot ${texR(mocR(r(10), n))} = ${texVed(v)}`,
    });
  } else if (n === 0) {
    kroky.push({ popis: `Číslo ${textR(x)} už leží mezi 1 a 10. Čárku posouvat nemusíš, mocnitel je 0 (dohoda: ${$('10^0 = 1')}).`, latex: `${zadaniTex} = ${texVed(v)}` });
  } else {
    const k = -n;
    kroky.push({
      popis: `Malé číslo: posuň desetinnou čárku doprava za první nenulovou číslici. Dostaneš ${textR(v.a)}. Čárku jsi posunul/a o ${mist(k)}.`,
    });
    kroky.push({
      popis: `Posun čárky o ${mist(k)} doprava je násobení číslem ${textR(mocR(r(10), k))}. Aby se hodnota nezměnila, musíš jím zase dělit. Dělení číslem ${$(texMoc('10', k))} se zapíše jako násobení ${$(texMoc('10', -k))}:`,
      latex: `${zadaniTex} = \\frac{${texR(v.a)}}{${texR(mocR(r(10), k))}} = ${texVed(v)}`,
    });
  }
  kroky.push({ popis: `Kontrola: číslo před mocninou deseti musí být aspoň 1 a menší než 10. ${$(`1 \\le ${texR(v.a)} < 10`)} platí.` });
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texVed(v)}`, vysl: x, ved: v };
}

/** Číslo zapsané jako a · 10ⁿ (i s a mimo rozsah 1 až 10) převede na tvar s 1 ≤ a < 10. */
function upravTvarPostup_(v0: Ved): ReseniMD {
  const x = vedHodnota(v0);
  if (x.c <= 0n) throw new ChybaMD('Zadej kladné číslo.');
  const v = naVed(x);
  const zadaniTex = texVed(v0);
  if (jeNormovany(v0)) {
    return { kroky: [{ popis: `Číslo ${textR(v0.a)} už je aspoň 1 a menší než 10, zápis je v pořádku.` }], zadaniTex, zaverTex: `${zadaniTex} = ${texVed(v)}`, vysl: x, ved: v };
  }
  const posun = v.n - v0.n;
  const kroky: Krok[] = [];
  const a0 = texR(v0.a);
  if (posun > 0) {
    kroky.push({
      popis: `Číslo ${textR(v0.a)} je větší než 10. Zapiš ho samo ve tvaru a · 10ⁿ: ${$(`${a0} = ${texVed({ a: v.a, n: posun })}`)}.`,
    });
    kroky.push({ popis: 'Mocniny deseti vynásob: mocnitele se sečtou.', latex: `${zadaniTex} = ${texR(v.a)} \\cdot ${texMoc('10', posun)} \\cdot ${texMoc('10', v0.n)} = ${texVed(v)}` });
  } else {
    kroky.push({
      popis: `Číslo ${textR(v0.a)} je menší než 1. Zapiš ho samo ve tvaru a · 10ⁿ: ${$(`${a0} = ${texVed({ a: v.a, n: posun })}`)}.`,
    });
    kroky.push({ popis: 'Mocniny deseti vynásob: mocnitele se sečtou.', latex: `${zadaniTex} = ${texR(v.a)} \\cdot ${texMoc('10', posun)} \\cdot ${texMoc('10', v0.n)} = ${texVed(v)}` });
  }
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texVed(v)}`, vysl: x, ved: v };
}

/** Číslo ve tvaru a · 10ⁿ zapíše obyčejně: 3,1 · 10⁵ = 310 000. */
function zTvaruPostup_(v: Ved): ReseniMD {
  const x = vedHodnota(v);
  hlidej(x);
  const zadaniTex = texVed(v);
  const kroky: Krok[] = [];
  const n = v.n;
  const p = mocR(r(10), Math.abs(n));
  if (n >= 0) {
    kroky.push({
      popis: `${$(texMoc('10', n))} je ${textR(p)}. Násobení tímto číslem posune desetinnou čárku o ${mist(n)} doprava. Chybějící místa doplň nulami.`,
      latex: `${zadaniTex} = ${texR(v.a)} \\cdot ${texR(p)} = ${texR(x)}`,
    });
  } else {
    kroky.push({
      popis: `${$(texMoc('10', n))} znamená dělení číslem ${textR(p)}. To posune desetinnou čárku o ${mist(-n)} doleva. Chybějící místa doplň nulami před číslem.`,
      latex: `${zadaniTex} = \\frac{${texR(v.a)}}{${texR(p)}} = ${texR(x)}`,
    });
  }
  const sl = n >= 3 ? slovy(x) : null;
  if (sl) kroky.push({ popis: `Slovy: ${sl}.` });
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texR(x)}`, vysl: x };
}

/** Velké číslo slovy (3,5 miliardy) zapíše číslem a ve tvaru a · 10ⁿ. */
function zeSlovPostup_(a: R, n: 3 | 6 | 9 | 12): ReseniMD {
  const s = SLOVA_VELKA.find((x) => x.n === n)!;
  const slovo = `${textR(a)} ${slovoPoCisle(a, s.tvary)}`;
  const x = kratR(a, mocR(r(10), n));
  hlidej(x);
  const v = naVed(x);
  const jedna = s.tvary[0];
  const kroky: Krok[] = [
    { popis: `${s.jeden} má ${nul(n)}: ${$(`1\\ \\text{${jedna}} = ${texR(mocR(r(10), n))} = ${texMoc('10', n)}`)}.` },
    { popis: `Vynásob: ${slovo} je ${textR(a)} · ${textR(mocR(r(10), n))}.`, latex: `${texR(a)} \\cdot ${texMoc('10', n)} = ${texR(x)}` },
  ];
  if (!rovnaR(v.a, a)) kroky.push({ popis: 'Ve tvaru a · 10ⁿ musí být číslo před mocninou od 1 do 10:', latex: `${texR(x)} = ${texVed(v)}` });
  const zadaniTex = `\\text{${slovo}}`;
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texR(a)} \\cdot ${texMoc('10', n)} = ${texR(x)}${rovnaR(v.a, a) ? '' : ` = ${texVed(v)}`}`, vysl: x, ved: v };
}

// ---------------------------------------------------------------------------
// Porovnání a početní operace v tvaru a · 10ⁿ

const ZNAK = (k: -1 | 0 | 1) => (k < 0 ? '<' : k > 0 ? '>' : '=');

/** Porovnání dvou kladných čísel zapsaných pomocí mocnin deseti (nebo obyčejně). */
function porovnejVedPostup_(x: Ved, y: Ved): ReseniMD & { znak: '<' | '=' | '>' } {
  const zadaniTex = `${texVed(x)} \\ ? \\ ${texVed(y)}`;
  const kroky: Krok[] = [];
  const hx = vedHodnota(x);
  const hy = vedHodnota(y);
  if (hx.c <= 0n || hy.c <= 0n) throw new ChybaMD('Porovnávat umím kladná čísla.');
  const nx = naVed(hx);
  const ny = naVed(hy);
  if (!jeNormovany(x) || !jeNormovany(y)) {
    kroky.push({ popis: 'Nejdřív zapiš obě čísla ve tvaru, kde je před mocninou deseti číslo od 1 do 10:', latex: [x, y].filter((v) => !jeNormovany(v)).map((v) => `${texVed(v)} = ${texVed(naVed(vedHodnota(v)))}`).join(' \\qquad ') });
  }
  let znak: '<' | '=' | '>';
  if (nx.n !== ny.n) {
    znak = nx.n < ny.n ? '<' : '>';
    kroky.push({
      popis: `Mocnitele se liší: ${nx.n} a ${ny.n}. Rozhoduje větší mocnitel, protože číslo s mocnitelem ${Math.max(nx.n, ny.n)} je aspoň ${$(texMoc('10', Math.max(nx.n, ny.n)))}, kdežto druhé je menší než ${$(texMoc('10', Math.min(nx.n, ny.n) + 1))}. Na číslech před mocninou teď nezáleží.`,
      latex: `${texMoc('10', nx.n)} ${znak} ${texMoc('10', ny.n)}`,
    });
  } else {
    znak = ZNAK(porovnejR(nx.a, ny.a));
    kroky.push({ popis: `Mocnitele jsou stejné (${String(nx.n).replace('-', '−')}). Rozhodne číslo před mocninou deseti:`, latex: `${texR(nx.a)} ${znak} ${texR(ny.a)}` });
  }
  return { kroky, zadaniTex, zaverTex: `${texVed(x)} ${znak} ${texVed(y)}`, znak };
}

export type OpV = '+' | '-' | '·' | ':';

/** Početní operace se dvěma čísly ve tvaru a · 10ⁿ, výsledek zase ve tvaru a · 10ⁿ. */
function operaceVedPostup_(x: Ved, op: OpV, y: Ved): ReseniMD {
  const zx = texVed(x);
  const zy = texVed(y);
  const hx = vedHodnota(x);
  const hy = vedHodnota(y);
  const zadaniTex = op === '+' || op === '-' ? `${zx} ${op} ${zy}` : `(${zx}) ${op === '·' ? '\\cdot' : op} (${zy})`;
  const kroky: Krok[] = [];
  let v: R;
  if (op === '·' || op === ':') {
    const a = op === '·' ? kratR(x.a, y.a) : delR(x.a, y.a);
    if (!rozvoj(a)) throw new ChybaMD('Podíl čísel před mocninami nevyjde jako konečné desetinné číslo. Zkus jiná čísla.');
    const n = op === '·' ? x.n + y.n : x.n - y.n;
    const opT = op === '·' ? '\\cdot' : ':';
    kroky.push({
      popis:
        op === '·'
          ? 'Na pořadí činitelů nezáleží. Vynásob zvlášť čísla před mocninami a zvlášť mocniny deseti. U mocnin se stejným základem mocnitele sečti.'
          : 'Vyděl zvlášť čísla před mocninami a zvlášť mocniny deseti. U mocnin se stejným základem mocnitele odečti.',
      latex: `${zadaniTex} = (${texR(x.a)} ${opT} ${texR(y.a)}) \\cdot (${texMoc('10', x.n)} ${opT} ${texMoc('10', y.n)}) = ${texR(a)} \\cdot ${texMoc('10', n)}`,
    });
    v = kratR(a, mocR(r(10), n));
    const w = { a, n };
    if (!jeNormovany(w)) {
      const nv = naVed(v);
      kroky.push({
        popis: `Číslo ${textR(a)} ${porovnejR(absR(a), r(10)) >= 0 ? 'je větší než 10' : 'je menší než 1'}, ještě uprav tvar: ${$(`${texR(a)} = ${texVed({ a: nv.a, n: nv.n - n })}`)}. Mocnitele sečti.`,
        latex: `${texR(a)} \\cdot ${texMoc('10', n)} = ${texR(nv.a)} \\cdot ${texMoc('10', nv.n - n)} \\cdot ${texMoc('10', n)} = ${texVed(nv)}`,
      });
    }
  } else {
    // sčítání a odčítání: převést na stejnou (menší) mocninu deseti
    const m = Math.min(x.n, y.n);
    const ax = kratR(x.a, mocR(r(10), x.n - m));
    const ay = kratR(y.a, mocR(r(10), y.n - m));
    const opT = op;
    const s = op === '+' ? plusR(ax, ay) : minusR(ax, ay);
    if (x.n !== y.n) {
      const vetsi = x.n > y.n ? x : y;
      kroky.push({
        popis: `Sčítat a odčítat můžeš jen stejné „kusy“, jako když sčítáš metry s metry. Převeď ${x.n > y.n ? 'první' : 'druhé'} číslo na mocninu ${$(texMoc('10', m))}: ${$(`${texMoc('10', vetsi.n)} = ${texMoc('10', vetsi.n - m)} \\cdot ${texMoc('10', m)}`)}.`,
        latex: `${zadaniTex} = ${texR(ax)} \\cdot ${texMoc('10', m)} ${opT} ${texR(ay)} \\cdot ${texMoc('10', m)}`,
      });
    }
    kroky.push({
      popis: `Čísla před stejnou mocninou deseti ${op === '+' ? 'sečti' : 'odečti'}, mocninu deseti opiš (vytkni ji):`,
      latex: `${texR(ax)} \\cdot ${texMoc('10', m)} ${opT} ${texR(ay)} \\cdot ${texMoc('10', m)} = (${texR(ax)} ${opT} ${texR(ay)}) \\cdot ${texMoc('10', m)} = ${texR(s)} \\cdot ${texMoc('10', m)}`,
    });
    v = kratR(s, mocR(r(10), m));
    if (v.c <= 0n) throw new ChybaMD('Výsledek není kladné číslo. Zkus menší menšitel.');
    const w = { a: s, n: m };
    if (!jeNormovany(w)) {
      const nv = naVed(v);
      kroky.push({
        popis: `Číslo ${textR(s)} ${porovnejR(s, r(10)) >= 0 ? 'je větší než 10' : 'je menší než 1'}, uprav tvar: ${$(`${texR(s)} = ${texVed({ a: nv.a, n: nv.n - m })}`)}.`,
        latex: `${texR(s)} \\cdot ${texMoc('10', m)} = ${texVed(nv)}`,
      });
    }
  }
  hlidej(v);
  const ved = naVed(v);
  kroky.push({ popis: 'Zkouška obyčejnými čísly:', latex: `${texR(hx)} ${op === '·' ? '\\cdot' : op} ${texR(hy)} = ${texR(v)}` });
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texVed(ved)}`, vysl: v, ved };
}

// ---------------------------------------------------------------------------
// Zalomení dlouhých řetězů rovností (aby se vešly na telefon)

/** Přibližná šířka LaTeXu ve znacích. */
const sirka = (t: string) => t.replace(/\\(cdot|left|right|qquad|quad)/g, '·').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1').replace(/\\[a-z]+|[{}\\ ]/g, '').length;

/** Řetěz „a = b = c = d“ zalomí do více řádků, když je dlouhý. */
export function zalom(latex: string, max = 17): string {
  if (latex.includes('\\begin') || latex.includes('\\qquad') || sirka(latex) <= max) return latex;
  // rovnítka jen mimo složené závorky
  const casti: string[] = [];
  let hloubka = 0;
  let akt = '';
  for (let i = 0; i < latex.length; i++) {
    const ch = latex[i];
    if (ch === '{') hloubka++;
    if (ch === '}') hloubka--;
    if (hloubka === 0 && latex.startsWith(' = ', i)) {
      casti.push(akt);
      akt = '';
      i += 2;
      continue;
    }
    akt += ch;
  }
  casti.push(akt);
  if (casti.length < 2) return latex;
  // vejde se zadání s první úpravou na řádek? Další řádky začínají rovnítkem pod ním.
  if (casti.length > 2 && sirka(casti[0]) + sirka(casti[1]) + 1 <= max) {
    return `\\begin{aligned} ${casti[0]} &= ${casti[1]}${casti.slice(2).map((c) => ` \\\\ &= ${c}`).join('')} \\end{aligned}`;
  }
  // jinak každý člen na vlastní řádek, zarovnané vlevo
  return `\\begin{aligned} &${casti[0]}${casti.slice(1).map((c) => ` \\\\ &= ${c}`).join('')} \\end{aligned}`;
}

function zalomeno<A extends unknown[], T extends ReseniMD>(f: (...a: A) => T): (...a: A) => T {
  return (...a: A) => {
    const res = f(...a);
    return { ...res, kroky: res.kroky.map((k) => (k.latex ? { ...k, latex: zalom(k.latex) } : k)) };
  };
}

export const mocninaPostup = zalomeno(mocninaPostup_);
export const zapisMocninouPostup = zalomeno(zapisMocninouPostup_);
export const pravidloPostup = zalomeno(pravidloPostup_);
export const mocninaDesetiPostup = zalomeno(mocninaDesetiPostup_);
export const naMocninuDesetiPostup = zalomeno(naMocninuDesetiPostup_);
export const rozvinutyPostup = zalomeno(rozvinutyPostup_);
export const naTvarPostup = zalomeno(naTvarPostup_);
export const upravTvarPostup = zalomeno(upravTvarPostup_);
export const zTvaruPostup = zalomeno(zTvaruPostup_);
export const zeSlovPostup = zalomeno(zeSlovPostup_);
export const porovnejVedPostup = zalomeno(porovnejVedPostup_);
export const operaceVedPostup = zalomeno(operaceVedPostup_);

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniMD =
  /** mocnina, např. {{ typ: 'mocnina', x: '-2', n: 5 }}; bezZavorky: −2⁴ */
  | { typ: 'mocnina'; x: string; n: number; bezZavorky?: boolean }
  /** součin stejných činitelů zapsaný mocninou */
  | { typ: 'zapis'; x: string; pocet: number }
  /** zjednodušení podle pravidel, např. '2^3 · 2^4' */
  | { typ: 'pravidlo'; zapis: string }
  /** 10ⁿ jako číslo */
  | { typ: 'deseti'; n: number }
  /** číslo jako mocnina deseti, např. '1000000' */
  | { typ: 'naDeseti'; x: string }
  /** rozvinutý zápis čísla */
  | { typ: 'rozvinuty'; x: string }
  /** číslo na tvar a · 10ⁿ, např. '45000000' nebo '25 · 10^3' */
  | { typ: 'naTvar'; x: string }
  /** a · 10ⁿ na obyčejné číslo, např. '3,1 · 10^5' */
  | { typ: 'zTvaru'; x: string }
  /** velké číslo slovy, např. '3,5 miliardy' */
  | { typ: 'slovy'; x: string }
  /** porovnání */
  | { typ: 'porovnej'; a: string; b: string }
  /** operace s čísly ve tvaru a · 10ⁿ */
  | { typ: 'operace'; a: string; op: OpV; b: string };

/** Číslo pro operace: a · 10ⁿ, obyčejné číslo, nebo slovy. */
export function vedZVstupu(s: string): Ved {
  const v = prectiVed(s);
  if (v) return v;
  const sl = prectiSlovy(s);
  const x = prectiCislo(s) ?? (sl ? kratR(sl.a, mocR(r(10), sl.n)) : null);
  if (x) {
    if (x.c === 0n) return { a: x, n: 0 };
    return naVed(x);
  }
  throw new ChybaMD(`Číslu „${s}“ nerozumím. Piš třeba 3,1 · 10^5, 3,1*10^5, 310 000 nebo 0,000 3.`);
}

export function cisloZVstupu(s: string): R {
  const x = prectiCislo(s);
  if (!x) throw new ChybaMD(`Číslu „${s}“ nerozumím. Piš třeba 45 000 000 nebo 0,000 3.`);
  return x;
}

export function zakladZVstupu(s: string): Zaklad {
  const z = prectiZaklad(s);
  if (!z) throw new ChybaMD(`Základu „${s}“ nerozumím. Piš celé číslo (2, -3), desetinné číslo (0,5) nebo zlomek (2/3).`);
  return z;
}

export function resMD(z: ZadaniMD): { r: ReseniMD; titulek: string[] } {
  switch (z.typ) {
    case 'mocnina': {
      const res = mocninaPostup(zakladZVstupu(z.x), z.n, { bezZavorky: z.bezZavorky });
      return { r: res, titulek: ['', res.zadaniTex] };
    }
    case 'zapis': {
      const res = zapisMocninouPostup(zakladZVstupu(z.x), z.pocet);
      return { r: res, titulek: ['zapiš ', res.zadaniTex, ' mocninou'] };
    }
    case 'pravidlo': {
      const res = pravidloPostup(prectiPravidlo(z.zapis));
      return { r: res, titulek: res.mocnina ? ['zapiš ', res.zadaniTex, ' jako jednu mocninu'] : ['', res.zadaniTex] };
    }
    case 'deseti': {
      const res = mocninaDesetiPostup(z.n);
      return { r: res, titulek: ['', res.zadaniTex] };
    }
    case 'naDeseti': {
      const res = naMocninuDesetiPostup(cisloZVstupu(z.x));
      return { r: res, titulek: ['zapiš ', res.zadaniTex, ' jako mocninu deseti'] };
    }
    case 'rozvinuty': {
      const res = rozvinutyPostup(cisloZVstupu(z.x));
      return { r: res, titulek: ['rozvinutý zápis čísla ', res.zadaniTex] };
    }
    case 'naTvar': {
      const v = prectiVed(z.x);
      const res = v ? upravTvarPostup(v) : naTvarPostup(cisloZVstupu(z.x));
      return { r: res, titulek: ['zapiš ', res.zadaniTex, ' ve tvaru ', 'a \\cdot 10^n'] };
    }
    case 'zTvaru': {
      const res = zTvaruPostup(vedZVstupu(z.x));
      return { r: res, titulek: ['zapiš ', res.zadaniTex, ' bez mocniny deseti'] };
    }
    case 'slovy': {
      const sl = prectiSlovy(z.x);
      if (!sl) throw new ChybaMD(`Zápisu „${z.x}“ nerozumím. Piš třeba 3,5 miliardy.`);
      const res = zeSlovPostup(sl.a, sl.n);
      return { r: res, titulek: ['zapiš číslem: ', res.zadaniTex] };
    }
    case 'porovnej': {
      const res = porovnejVedPostup(vedZVstupu(z.a), vedZVstupu(z.b));
      return { r: res, titulek: ['porovnej ', res.zadaniTex.replace('\\ ? \\', '\\ \\square \\')] };
    }
    case 'operace': {
      const res = operaceVedPostup(vedZVstupu(z.a), z.op, vedZVstupu(z.b));
      return { r: res, titulek: ['', res.zadaniTex] };
    }
  }
}

/** Náhled vstupu žáka v LaTeXu (číslo, a · 10ⁿ nebo mocnina), nebo null. */
export function nahledVstupu(s: string): string | null {
  const m = prectiMocninu(s);
  if (m && !(m.zaklad === 10n && /[·.x*]/.test(s))) return texMocB(m.zaklad, m.n);
  const v = prectiVed(s);
  if (v) return texVed(v);
  const x = prectiCislo(s);
  if (x) return texR(x);
  const z = prectiZaklad(s);
  if (z) return z.tex;
  return null;
}
