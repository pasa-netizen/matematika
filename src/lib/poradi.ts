// Pořadí operací s různými typy čísel (téma 2.15): výpočty se závorkami (kulatými, hranatými
// i složenými), mocninami a odmocninami, zlomkovou čarou a s celými a desetinnými čísly, zlomky
// a smíšenými čísly v jednom příkladu. Postup ukazuje krok za krokem, jak se příklad píše do sešitu:
// nejdřív nejvnitřnější závorky (i čitatel a jmenovatel pod zlomkovou čarou a číslo pod odmocninou),
// pak mocniny a odmocniny, pak násobení a dělení zleva doprava, nakonec sčítání a odčítání zleva
// doprava. Počítá přesně (zlomky v celých číslech). Knihovna slouží i interaktivnímu modelu
// (žák kliká na operaci, kterou spočítá jako další) a kontrole doplněných závorek.
//
// Pravidla a příklady ověřeny z osmi zdrojů, které se shodují:
//   - Wikipedie, Order of operations: pořadí „Parentheses, Exponentiation, Multiplication and
//     division, Addition and subtraction“; „Operations of the same precedence are conventionally
//     evaluated from left to right.“; „Parentheses can be nested, and should be evaluated from the
//     inside outward.“, s nimi se používají i hranaté [ ] a složené { } závorky; „In written or
//     printed mathematics, the expression −3² is interpreted to mean −(3²) = −9.“; vodorovná
//     zlomková čára seskupuje čitatel a jmenovatel, pruh odmocniny seskupuje odmocněnec;
//     1 + 2 · 3 = 7, (1 + 2) · 3 = 9, 1 − 2 · 3⁴ = −161, [2 · (3 + 4)] − 5 = 9, (3 + 5)² = 64,
//     1 + 2^(3 + 4) = 129;
//   - Wikipedie (česky), Precedence: „Precedence každé operace je otázkou vzájemné domluvy –
//     konvence.“; umocňování a odmocňování, pak „násobení a dělení, zleva doprava, nakonec pak
//     sčítání a odečítání, také zleva doprava“; hranaté a složené závorky, když je dvojic kulatých
//     závorek víc; 8 : 2 · 3 = 12, 7 − 2 − 4 + 1 = 2, (4 + 10 : 2) : 9 = 1;
//   - Casio fx-570ES PLUS, návod, Posloupnost předností výpočtů: výrazy v závorkách, pak mocniny
//     a odmocniny, pak násobení a dělení, nakonec sčítání a odčítání; „Pokud je přednost dvou výrazů
//     stejná, výpočet se provádí zleva doprava.“; druhá mocnina má vyšší přednost než záporné
//     znaménko, proto se záporné číslo umocňuje v závorce;
//   - T. Bártlová, A. Michl: Když dva počítají totéž, není to úplně totéž. Kolik se rovná
//     8 ÷ 2(2 + 2)? (ČNB / Forbes, 30. 6. 2021): „nejdřív musíme odstranit závorky“, „má přednost
//     násobení a dělení před sčítáním a odčítáním“, „Když jsou násobení a dělení na stejné úrovni,
//     pak je třeba řešit výpočet zleva doprava.“ 8 : 2 · 4 = 16;
//   - ČT edu, Přijímačky z matematiky 2024 – test s postupem (úloha 3): „Dávám pozor na přednost
//     závorek, dále na přednost násobení a dělení před sčítáním a odčítáním.“, „Celá a desetinná
//     čísla si dám pro jistotu do tvaru zlomků“, u složeného zlomku „opisuji velkou zlomkovou čáru
//     a zjednodušuji čitatel a jmenovatel, dokud to jde. Následně využiji pravidlo o dělení zlomků.“;
//   - ČT edu, Přijímačky z matematiky 2025 – test s postupem: „Násobení a dělení má přednost před
//     sčítáním a odčítáním, to bývá nejčastější chyba v tomto typu příkladů.“; (−3) · (3/4 − 5/6),
//     kolikrát je součet čísel 16 a 4 větší než druhá odmocnina z jejich součinu;
//   - G. Stejskalová: Zlomky – přehled (ZŠ): zlomková čára znamená dělení, složený zlomek
//     (a/b)/(c/d) = a/b : c/d = a/b · d/c; výpočty se zlomky i desetinnými čísly 1,3 + 1/6,
//     0,4 + 1/4, 0,3 · 5/4, 0,9 : 1/2, složený zlomek (1/5 − 2/3)/(−4);
//   - Matematika 7, Celá čísla III (matika-note7.websnadno.cz): „to, s čím nepočítáte, musíte vždy
//     opsat“, [(2 − 4) · (3 − 5) + 8] · [(2 − 3) · (−4)] − 5 = 43.
// Výsledky testy porovnávají s příklady ze zdrojů (poradi.test.ts).

import { nsd, nsn, tex, zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { desHodnota, qZHodnoty, texV, type Q, type Rezim } from './racionalni.ts';
import { tq, zakladTex } from './mocniny.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaP extends Error {}

const P10 = (k: number) => 10 ** k;
const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Výraz

export type Op = '+' | '-' | '·' | ':';
/** druh závorky podle otevírací závorky */
export type Druh = '(' | '[' | '{';

export type UzelP =
  | { t: 'c'; q: Q }
  /** závorka napsaná v zadání */
  | { t: 'z'; druh: Druh; v: UzelP }
  /** minus před mocninou, odmocninou, zlomkem nebo závorkou: −3², −(…) */
  | { t: 'neg'; v: UzelP }
  | { t: 'pow'; a: UzelP; n: number }
  | { t: 'sqrt'; v: UzelP }
  /** zlomková čára, nad ní i pod ní může být výpočet */
  | { t: 'frac'; c: UzelP; j: UzelP }
  | { t: 'o'; op: Op; a: UzelP; b: UzelP };

type Tok = { t: 'n'; q: Q } | { t: 'op'; v: Op } | { t: '/' } | { t: 'otv'; d: Druh } | { t: 'zav'; d: Druh } | { t: '√' } | { t: '^'; n: number };

const PAR: Record<string, Druh> = { '(': '(', '[': '[', '{': '{', ')': '(', ']': '[', '}': '{' };
const NAZEV_ZAVORKY: Record<Druh, string> = { '(': 'kulatou', '[': 'hranatou', '{': 'složenou' };

function normalizuj(s: string): string {
  return s
    .replace(/\\cdot|\\times/g, '·')
    .replace(/\\sqrt/g, '√')
    .replace(/\\left|\\right/g, '')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×]/g, '·')
    .replace(/÷/g, ':')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\b(sqrt|odm)\s*/gi, '√')
    .replace(/(\d)[\s  ]+(?=\d{3}(?![\d/]))/g, '$1')
    .replace(/\{,\}/g, ',')
    .trim();
}

function tokeny(vstup: string): Tok[] {
  const s = normalizuj(vstup);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const zbytek = s.slice(i);
    const pred = out.at(-1);
    // číslo smí stát jen na začátku, za operací nebo za otevírací závorkou
    const muzeCislo = !pred || pred.t === 'op' || pred.t === 'otv' || pred.t === '/' || pred.t === '√';
    let m = zbytek.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)(?![\d,.])/);
    if (m && muzeCislo) {
      const j = Number(m[3]);
      if (j === 0) throw new ChybaP('Jmenovatel nesmí být nula.');
      if (Number(m[2]) >= j) throw new ChybaP(`Ve smíšeném čísle musí být zlomek menší než 1: ${m[2]}/${m[3]} není.`);
      out.push({ t: 'n', q: { h: zl(Number(m[1]) * j + Number(m[2]), j), zapis: 'smisene' } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^(\d+)\s*\/\s*(\d+)(?![\d,.])/);
    if (m && muzeCislo) {
      const j = Number(m[2]);
      if (j === 0) throw new ChybaP('Jmenovatel nesmí být nula.');
      if (m[1].length > 6 || m[2].length > 6) throw new ChybaP('Zadej menší čísla.');
      out.push({ t: 'n', q: { h: zl(Number(m[1]), j), zapis: 'zlomek' } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^(\d+)[,.](\d+)/);
    if (m) {
      if (m[2].length > 6) throw new ChybaP('Zadej nejvýš 6 desetinných míst.');
      if (m[1].length > 9) throw new ChybaP('Zadej menší čísla.');
      out.push({ t: 'n', q: { h: zl(Number(m[1] + m[2]), P10(m[2].length)), zapis: 'desetinne', d: m[2].length } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^\d+/);
    if (m) {
      if (m[0].length > 9) throw new ChybaP('Zadej menší čísla.');
      out.push({ t: 'n', q: { h: zl(Number(m[0])), zapis: 'cele' } });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^\^\s*(?:\{\s*(\d{1,2})\s*\}|(\d))/);
    if (m) {
      const n = Number(m[1] ?? m[2]);
      if (n < 1 || n > 12) throw new ChybaP('Mocnitel musí být přirozené číslo nejvýš 12.');
      out.push({ t: '^', n });
      i += m[0].length;
      continue;
    }
    if (ch === '^') throw new ChybaP('Za znakem ^ napiš mocnitel, třeba 3^2.');
    if ('+-·:'.includes(ch)) out.push({ t: 'op', v: ch as Op });
    else if (ch === '/') out.push({ t: '/' });
    else if ('([{'.includes(ch)) out.push({ t: 'otv', d: PAR[ch] });
    else if (')]}'.includes(ch)) out.push({ t: 'zav', d: PAR[ch] });
    else if (ch === '√') out.push({ t: '√' });
    else throw new ChybaP(`Znaku „${ch}“ nerozumím. Násobení piš jako *, dělení jako :, zlomek jako 3/4, mocninu jako 2^3, odmocninu jako √49 nebo sqrt(49).`);
    i++;
  }
  return out;
}

/** Bez kulaté závorky, která jen seskupuje čitatel, jmenovatel nebo číslo pod odmocninou. */
const bezZavorky = (u: UzelP): UzelP => (u.t === 'z' && u.druh === '(' ? u.v : u);

/**
 * Přečte výpočet: „2 + 3 · 4“, „[(2 - 4) · 3 + 8] : 2“, „0,5 + 3/4 · 2“, „-3^2 + (-3)^2“,
 * „(1 + 2)/(3 + 4)“ (lomítko mezi závorkami je zlomková čára), „√(16 + 9)“.
 */
export function prectiVyrazP(vstup: string): UzelP {
  const tok = tokeny(vstup);
  if (!tok.length) throw new ChybaP('Napiš příklad.');
  let i = 0;
  const peek = () => tok[i];
  const ber = () => tok[i++];

  function vyraz(): UzelP {
    let u = clen();
    for (let x = peek(); x?.t === 'op' && (x.v === '+' || x.v === '-'); x = peek()) {
      ber();
      u = { t: 'o', op: x.v, a: u, b: clen() };
    }
    return u;
  }
  function clen(): UzelP {
    let u = unarni();
    for (;;) {
      const x = peek();
      if (x?.t === 'op' && (x.v === '·' || x.v === ':')) {
        ber();
        u = { t: 'o', op: x.v, a: u, b: unarni() };
        continue;
      }
      if (x && (x.t === 'n' || x.t === 'otv' || x.t === '√')) throw new ChybaP('Mezi čísla a závorky napiš znaménko operace, třeba 2 * (3 + 4). Násobení se nevynechává.');
      return u;
    }
  }
  function unarni(): UzelP {
    const x = peek();
    if (x?.t === 'op' && x.v === '-') {
      ber();
      const v = unarni();
      if (v.t === 'c' && v.q.h.c > 0) return { t: 'c', q: { ...v.q, h: zl(-v.q.h.c, v.q.h.j) } };
      return { t: 'neg', v };
    }
    if (x?.t === 'op' && x.v === '+') throw new ChybaP('Před číslem nepiš znaménko +.');
    return zlomek();
  }
  function zlomek(): UzelP {
    let u = mocnina();
    while (peek()?.t === '/') {
      ber();
      u = { t: 'frac', c: bezZavorky(u), j: bezZavorky(mocnina()) };
    }
    return u;
  }
  function mocnina(): UzelP {
    const a = atom();
    const x = peek();
    if (x?.t === '^') {
      ber();
      if (peek()?.t === '^') throw new ChybaP('Mocninu mocniny piš se závorkou, třeba (2^3)^2.');
      return { t: 'pow', a, n: x.n };
    }
    return a;
  }
  function atom(): UzelP {
    const x = ber();
    if (!x) throw new ChybaP('Příklad nečekaně končí. Nechybí na konci číslo?');
    if (x.t === 'n') return { t: 'c', q: x.q };
    if (x.t === 'otv') {
      if (peek()?.t === 'zav') throw new ChybaP('Závorka je prázdná.');
      const v = vyraz();
      const z = ber();
      if (!z || z.t !== 'zav') throw new ChybaP('Chybí zavírací závorka.');
      if (z.d !== x.d) throw new ChybaP(`Závorky nepasují: otevřel/a jsi ${NAZEV_ZAVORKY[x.d]} závorku a zavíráš ${NAZEV_ZAVORKY[z.d]}.`);
      return { t: 'z', druh: x.d, v };
    }
    if (x.t === '√') {
      const a = atom();
      return { t: 'sqrt', v: bezZavorky(a) };
    }
    if (x.t === 'zav') throw new ChybaP('Je tu zavírací závorka navíc, nebo chybí číslo.');
    throw new ChybaP('Tomuhle zápisu nerozumím. Zkontroluj znaménka a závorky.');
  }
  const u = vyraz();
  if (i !== tok.length) throw new ChybaP(tok[i].t === 'zav' ? 'Je tu zavírací závorka navíc.' : 'Tomuhle zápisu nerozumím. Zkontroluj znaménka a závorky.');
  return u;
}

// ---------------------------------------------------------------------------
// Zápis v LaTeXu

type Pozice = 'start' | 'pravy' | 'krat';

/** Volby pro interaktivní model: operace jako klikací místa, zvýraznění. */
export interface VolbyTex {
  /** obalit operace značkou \htmlData{op=cesta} */
  klik?: boolean;
  /** cesta uzlu, který se zvýrazní jako chybně zvolený */
  spatne?: string;
  /** cesta čísla, které právě vzniklo */
  nove?: string;
}

const vysoky = (t: string) => t.includes('\\frac') || t.includes('\\sqrt') || t.includes('^');
const kulata = (t: string) => (vysoky(t) ? `\\left(${t}\\right)` : `(${t})`);

function zavorkaTex(d: Druh, t: string): string {
  const v = vysoky(t);
  if (d === '(') return v ? `\\left(${t}\\right)` : `(${t})`;
  if (d === '[') return v ? `\\left[${t}\\right]` : `[${t}]`;
  return v ? `\\left\\{${t}\\right\\}` : `\\{${t}\\}`;
}

const OP_TEX: Record<Op, string> = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };

/** Číslo tak, jak je zapsané (celé číslo s mezerami mezi trojicemi). */
const texCislo = (q: Q) => tq(q);

function texU(u: UzelP, poz: Pozice, cesta: string, v: VolbyTex): string {
  const klik = (t: string) => (v.klik ? `\\htmlData{op=${cesta}}{${t}}` : t);
  const oznac = (t: string) => (v.spatne === cesta ? `\\htmlClass{mp-spatne}{${t}}` : v.nove === cesta ? `\\htmlClass{mp-nove}{${t}}` : t);
  switch (u.t) {
    case 'c': {
      const t = texCislo(u.q);
      return oznac(u.q.h.c < 0 && poz !== 'start' ? kulata(t) : t);
    }
    case 'z':
      return oznac(zavorkaTex(u.druh, texU(u.v, 'start', `${cesta}.v`, v)));
    case 'neg': {
      const t = `${klik('-')}${texU(u.v, 'krat', `${cesta}.v`, v)}`;
      return oznac(poz === 'start' ? t : kulata(t));
    }
    case 'pow': {
      const a = u.a;
      const zakl = a.t === 'c' ? oznacC(zakladTex(a.q), `${cesta}.a`, v) : a.t === 'z' ? texU(a, 'start', `${cesta}.a`, v) : kulata(texU(a, 'start', `${cesta}.a`, v));
      return oznac(`${zakl}^{${klik(String(u.n))}}`);
    }
    case 'sqrt':
      return oznac(klik(`\\sqrt{${texU(u.v, 'start', `${cesta}.v`, v)}}`));
    case 'frac':
      return oznac(klik(`\\frac{${texU(u.c, 'start', `${cesta}.c`, v)}}{${texU(u.j, 'start', `${cesta}.j`, v)}}`));
    case 'o': {
      const krat = u.op === '·' || u.op === ':';
      const levy = texU(u.a, krat && u.a.t === 'c' ? 'krat' : poz === 'start' ? 'start' : poz, `${cesta}.a`, v);
      const pravy = texU(u.b, krat ? 'krat' : 'pravy', `${cesta}.b`, v);
      return oznac(`${levy} ${v.klik ? `\\mathbin{${klik(OP_TEX[u.op])}}` : OP_TEX[u.op]} ${pravy}`);
    }
  }
}

const oznacC = (t: string, cesta: string, v: VolbyTex) => (v.spatne === cesta ? `\\htmlClass{mp-spatne}{${t}}` : v.nove === cesta ? `\\htmlClass{mp-nove}{${t}}` : t);

/** Výraz v LaTeXu. */
export const texP = (u: UzelP, volby: VolbyTex = {}) => texU(u, 'start', 'r', volby);

// ---------------------------------------------------------------------------
// Hodnota

const plusZ = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j + b.c * a.j, a.j * b.j));
const negZ = (a: Zlomek) => zl(a.c === 0 ? 0 : -a.c, a.j);
const kratZ = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.c, a.j * b.j));
function delZ(a: Zlomek, b: Zlomek): Zlomek {
  if (b.c === 0) throw new ChybaP('Nulou dělit nelze.');
  return zkrat(zl(a.c * b.j, a.j * b.c));
}
const mocZ = (a: Zlomek, n: number) => zkrat(zl(a.c ** n, a.j ** n));

function celaOdm(n: number): number | null {
  if (n < 0) return null;
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? r : null;
}

function hlidej(v: Zlomek): Zlomek {
  if (Math.abs(v.c) > 1e12 || v.j > 1e12) throw new ChybaP('Čísla jsou moc velká. Zkus menší čísla.');
  return v;
}

/** Přesná hodnota výrazu v základním tvaru. */
export function hodnotaP(u: UzelP): Zlomek {
  switch (u.t) {
    case 'c':
      return zkrat(u.q.h);
    case 'z':
      return hodnotaP(u.v);
    case 'neg':
      return negZ(hodnotaP(u.v));
    case 'pow':
      return hlidej(mocZ(hodnotaP(u.a), u.n));
    case 'sqrt': {
      const x = hodnotaP(u.v);
      if (x.c < 0) throw new ChybaP('Odmocnina ze záporného čísla neexistuje.');
      const c = celaOdm(x.c);
      const j = celaOdm(x.j);
      if (c === null || j === null) throw new ChybaP(`Odmocnina $\\sqrt{${texV(x, 'des')}}$ nevyjde přesně. Tady počítáme jen s odmocninami, které vyjdou přesně.`);
      return zl(c, j);
    }
    case 'frac':
      return hlidej(delZ(hodnotaP(u.c), hodnotaP(u.j)));
    case 'o': {
      const a = hodnotaP(u.a);
      const b = hodnotaP(u.b);
      if (u.op === '+') return hlidej(plusZ(a, b));
      if (u.op === '-') return hlidej(plusZ(a, negZ(b)));
      if (u.op === '·') return hlidej(kratZ(a, b));
      return hlidej(delZ(a, b));
    }
  }
}

// ---------------------------------------------------------------------------
// Pomocné průchody stromem

function deti(u: UzelP): [string, UzelP][] {
  switch (u.t) {
    case 'c':
      return [];
    case 'z':
    case 'neg':
    case 'sqrt':
      return [['v', u.v]];
    case 'pow':
      return [['a', u.a]];
    case 'frac':
      return [
        ['c', u.c],
        ['j', u.j],
      ];
    case 'o':
      return [
        ['a', u.a],
        ['b', u.b],
      ];
  }
}

function sDetmi(u: UzelP, f: (k: string, d: UzelP) => UzelP): UzelP {
  switch (u.t) {
    case 'c':
      return u;
    case 'z':
    case 'neg':
    case 'sqrt':
      return { ...u, v: f('v', u.v) };
    case 'pow':
      return { ...u, a: f('a', u.a) };
    case 'frac':
      return { ...u, c: f('c', u.c), j: f('j', u.j) };
    case 'o':
      return { ...u, a: f('a', u.a), b: f('b', u.b) };
  }
}

/** Uzel na cestě „r.a.b“, nebo null. */
export function uzelNa(u: UzelP, cesta: string): UzelP | null {
  const casti = cesta.split('.').slice(1);
  let x: UzelP | null = u;
  for (const k of casti) {
    if (!x) return null;
    x = deti(x).find(([kk]) => kk === k)?.[1] ?? null;
  }
  return x;
}

function nahradNa(u: UzelP, casti: string[], novy: UzelP): UzelP {
  if (!casti.length) return novy;
  return sDetmi(u, (k, d) => (k === casti[0] ? nahradNa(d, casti.slice(1), novy) : d));
}

function listy(u: UzelP): Q[] {
  return u.t === 'c' ? [u.q] : deti(u).flatMap(([, d]) => listy(d));
}

const jeC = (u: UzelP): u is { t: 'c'; q: Q } => u.t === 'c';
const jeCele = (q: Q) => q.h.c % q.h.j === 0;

/** Závorka kolem čísla, minus před kladným číslem a zlomek z celých čísel v základním tvaru už nic nepočítají. */
function uklid(u: UzelP): UzelP {
  const x = sDetmi(u, (_k, d) => uklid(d));
  if (x.t === 'z' && x.v.t === 'c') return x.v;
  if (x.t === 'neg' && x.v.t === 'c' && x.v.q.h.c >= 0) return { t: 'c', q: { ...x.v.q, h: negZ(x.v.q.h) } };
  // zlomek z celých čísel je prostě číslo (zkrátí se, až se s ním bude počítat)
  if (x.t === 'frac' && jeC(x.c) && jeC(x.j) && jeCele(x.c.q) && jeCele(x.j.q)) {
    const c = x.c.q.h.c / x.c.q.h.j;
    const j = x.j.q.h.c / x.j.q.h.j;
    if (j > 0) return { t: 'c', q: c === 0 ? { h: zl(0), zapis: 'cele' } : { h: zl(c, j), zapis: 'zlomek' } };
  }
  return x;
}

// ---------------------------------------------------------------------------
// Převod čísel na stejný tvar

/** Režim výpočtu: když jsou v zadání jen celá a desetinná čísla, počítá se s desetinnými čísly. */
export const rezimP = (u: UzelP): Rezim => (listy(u).every((q) => q.zapis === 'cele' || q.zapis === 'desetinne') ? 'des' : 'zlomek');

/** Zlomek, který jde snadno zapsat desetinným číslem (nejvýš dvě desetinná místa). */
const snadnyDes = (q: Q) => {
  const d = desHodnota(q.h);
  return !!d && d.d <= 2;
};

export interface Prevod {
  u: UzelP;
  rez: Rezim;
  /** krok s převodem, když byl potřeba */
  krok?: Krok;
}

/**
 * Převede čísla na stejný tvar. Desetinná čísla a zlomky v jednom příkladu: všechno na zlomky
 * (cil 'zlomek'), nebo na desetinná čísla (cil 'des'); bez volby na desetinná čísla, jen když jdou
 * všechny zlomky zapsat nejvýš dvěma desetinnými místy. Smíšená čísla se převedou na nepravé zlomky.
 */
export function prevedP(u0: UzelP, cil?: Rezim): Prevod {
  const ls = listy(u0);
  const maDes = ls.some((q) => q.zapis === 'desetinne');
  const zlomky = ls.filter((q) => q.zapis === 'zlomek' || q.zapis === 'smisene');
  const smisene = ls.some((q) => q.zapis === 'smisene');
  if (!(maDes && zlomky.length) && !smisene) return { u: u0, rez: rezimP(u0) };
  let rez: Rezim = 'zlomek';
  if (maDes && zlomky.length) {
    if (cil === 'des' && !zlomky.every((q) => desHodnota(q.h))) throw new ChybaP('Některý zlomek nejde zapsat konečným desetinným číslem. Počítej se zlomky.');
    rez = cil ?? (zlomky.every(snadnyDes) ? 'des' : 'zlomek');
  }
  const det: string[] = [];
  const zmen = (u: UzelP): UzelP => {
    if (u.t !== 'c') return sDetmi(u, (_k, d) => zmen(d));
    const q = u.q;
    let n: Q | null = null;
    if (rez === 'zlomek' && q.zapis === 'desetinne') n = qZHodnoty(q.h, 'zlomek');
    else if (rez === 'zlomek' && q.zapis === 'smisene') n = { h: q.h, zapis: 'zlomek' };
    else if (rez === 'des' && (q.zapis === 'zlomek' || q.zapis === 'smisene')) n = qZHodnoty(q.h, 'des');
    if (!n) return u;
    const t = `${texCislo(q)} = ${texCislo(n)}`;
    if (!det.includes(t)) det.push(t);
    return { t: 'c', q: n };
  };
  const u = zmen(u0);
  let popis: string;
  if (maDes && zlomky.length) {
    popis =
      rez === 'zlomek'
        ? `V příkladu jsou zlomky i desetinná čísla. Převeď je na stejný tvar. Bezpečnější je převést desetinná čísla na zlomky, protože ne každý zlomek jde zapsat konečným desetinným číslem${smisene ? '. Smíšená čísla převeď na nepravé zlomky' : ''}:`
        : 'V příkladu jsou zlomky i desetinná čísla. Převeď je na stejný tvar. Tyhle zlomky jdou snadno zapsat desetinným číslem, počítej proto s desetinnými čísly:';
  } else popis = 'Smíšená čísla převeď na nepravé zlomky, s nimi se líp násobí i dělí:';
  return { u, rez, krok: { popis: `${popis} ${det.map($).join(', ')}.`, latex: `${texP(u0)} = ${texP(u)}` } };
}

// ---------------------------------------------------------------------------
// Jedna operace s mezikroky

/** Číslo jako uzel podle režimu (desetinné číslo, když jde, jinak zlomek). */
const cislo = (v: Zlomek, rez: Rezim): UzelP => ({ t: 'c', q: qZHodnoty(v, rez) });
const tc = (v: Zlomek, rez: Rezim) => texCislo(qZHodnoty(v, rez));
/** Hodnota, jak by se psala za znaménkem operace (záporná v závorce). */
const tcz = (v: Zlomek, rez: Rezim) => (v.c < 0 ? kulata(tc(v, rez)) : tc(v, rez));

const jeDes = (v: Zlomek) => !!desHodnota(v);

/** Zápis operandu je obyčejný zlomek (nebo celé číslo) v základním tvaru, případně v závorce. */
const stejne = (t: string, z: Zlomek) => [tex(z), `(${tex(z)})`, `\\left(${tex(z)}\\right)`].includes(t);

/** Součin nebo podíl dvou čísel s mezikrokem (tx a ty jsou zápisy operandů). */
function binDet(x: Zlomek, op: '·' | ':', y: Zlomek, tx: string, ty: string, rez: Rezim): string {
  const v = op === '·' ? kratZ(x, y) : delZ(x, y);
  const zac = `${tx} ${OP_TEX[op]} ${ty}`;
  const vys = tc(v, rez);
  const cele = x.j === 1 && y.j === 1;
  if (op === '·' && (cele || (rez === 'des' && jeDes(x) && jeDes(y)))) return `${zac} = ${vys}`;
  if (op === ':' && rez === 'des' && jeDes(x) && jeDes(y) && jeDes(v)) return `${zac} = ${vys}`;
  if (op === ':' && cele) {
    if (y.c === 0) throw new ChybaP('Nulou dělit nelze.');
    if (v.j === 1) return `${zac} = ${vys}`;
    const zlom = `${(x.c < 0) !== (y.c < 0) ? '-' : ''}\\frac{${Math.abs(x.c)}}{${Math.abs(y.c)}}`;
    return zlom === vys ? `${zac} = ${vys}` : `${zac} = ${zlom} = ${vys}`;
  }
  // zlomky: dělení převedeme na násobení převráceným číslem
  const zn = v.c < 0 ? '-' : '';
  const fx = tex(x);
  let a = x;
  let b = y;
  const casti = [zac];
  if (op === ':') {
    if (y.c === 0) throw new ChybaP('Nulou dělit nelze.');
    b = zl(y.j, y.c);
    casti.push(`${fx} \\cdot ${b.c < 0 ? kulata(tex(b)) : tex(b)}`);
  } else if (!stejne(tx, x) || !stejne(ty, y)) {
    casti.push(`${fx} \\cdot ${y.c < 0 ? kulata(tex(y)) : tex(y)}`);
  }
  a = zl(Math.abs(a.c), a.j);
  b = zl(Math.abs(b.c), b.j);
  const jm = [a.j, b.j].filter((j) => j !== 1);
  const surovy = zl(a.c * b.c, a.j * b.j);
  casti.push(`${zn}\\frac{${a.c} \\cdot ${b.c}}{${jm.length ? jm.join(' \\cdot ') : 1}}`);
  if (nsd(surovy.c, surovy.j) > 1 && surovy.c !== 0) casti.push(`${zn}${tex(surovy)}`);
  casti.push(vys);
  return casti.join(' = ');
}

/** Součet a rozdíl více čísel: znaménka, společný jmenovatel, výsledek. */
function soucetDet(cleny: Zlomek[], zacTex: string, rez: Rezim): string {
  const v = cleny.reduce(plusZ, zl(0));
  const casti = [zacTex];
  const desetinne = rez === 'des' && cleny.every(jeDes);
  const zapis = (vals: Zlomek[], f: (z: Zlomek) => string) => vals.map((z, i) => (i === 0 ? f(z) : `${z.c < 0 ? '-' : '+'} ${f(zl(Math.abs(z.c), z.j))}`)).join(' ');
  const vysl = tc(v, rez);
  if (desetinne || cleny.every((z) => z.j === 1)) {
    const zj = zapis(cleny, (z) => tc(z, rez));
    if (zj !== zacTex) casti.push(zj);
  } else {
    const L = cleny.reduce((s, z) => nsn(s, z.j), 1);
    const zj = zapis(cleny, (z) => tex(z));
    if (zj !== zacTex) casti.push(zj);
    const rozs = zapis(
      cleny.map((z) => zl((z.c * L) / z.j, L)),
      (z) => `${z.c < 0 ? '-' : ''}\\frac{${Math.abs(z.c)}}{${z.j}}`,
    );
    if (rozs !== casti.at(-1)) casti.push(rozs);
    const sur = zl((v.c * L) / v.j, L);
    const surT = `${sur.c < 0 ? '-' : ''}\\frac{${Math.abs(sur.c)}}{${L}}`;
    if (surT !== vysl) casti.push(surT);
  }
  if (casti.at(-1) !== vysl) casti.push(vysl);
  return casti.join(' = ');
}

// ---------------------------------------------------------------------------
// Krok výpočtu

type Trida = 'mocnina' | 'nasobeni' | 'scitani';
const PORADI: Trida[] = ['mocnina', 'nasobeni', 'scitani'];

function tridaUzlu(u: UzelP): Trida | null {
  if (u.t === 'pow' || u.t === 'sqrt') return 'mocnina';
  if (u.t === 'neg' || u.t === 'frac') return 'nasobeni';
  if (u.t === 'o') return u.op === '·' || u.op === ':' ? 'nasobeni' : 'scitani';
  return null;
}

/** Členy řetězu stejných operací (zleva): 12 : 3 · 2 → 12, 3, 2 a znaménka :, ·. */
function retez(u: UzelP, tr: Trida): { cleny: UzelP[]; ops: Op[] } {
  if (u.t !== 'o' || tridaUzlu(u) !== tr) return { cleny: [u], ops: [] };
  const l = retez(u.a, tr);
  return { cleny: [...l.cleny, u.b], ops: [...l.ops, u.op] };
}

/** Je operace v uzlu připravená: všechny její operandy jsou už čísla? */
export function pripraveny(u: UzelP): boolean {
  if (u.t === 'c' || u.t === 'z') return false;
  return deti(u).every(([, d]) => d.t === 'c');
}

/** Spočítá jeden uzel, jehož operandy jsou čísla. */
function spocitej(u: UzelP, rez: Rezim): { v: Zlomek; det: string } {
  const v = hodnotaP(u);
  const t = texP(u);
  if (u.t === 'o' && jeC(u.a) && jeC(u.b)) {
    if (u.op === '·' || u.op === ':') return { v, det: binDet(zkrat(u.a.q.h), u.op, zkrat(u.b.q.h), texU(u.a, 'krat', 'r', {}), texU(u.b, 'krat', 'r', {}), rez) };
    return { v, det: soucetDet([zkrat(u.a.q.h), u.op === '+' ? zkrat(u.b.q.h) : negZ(zkrat(u.b.q.h))], t, rez) };
  }
  if (u.t === 'frac' && jeC(u.c) && jeC(u.j)) {
    const c = zkrat(u.c.q.h);
    const j = zkrat(u.j.q.h);
    if (c.j === 1 && j.j === 1) return { v, det: `${t} = ${tc(v, rez)}` };
    const d = binDet(c, ':', j, texCislo(u.c.q), texU(u.j, 'krat', 'r', {}), rez);
    return { v, det: `${t} = ${d}` };
  }
  if (u.t === 'pow' && jeC(u.a) && u.n <= 3 && (u.a.q.h.c < 0 || u.a.q.h.j !== 1 || u.n === 3)) {
    const z = zakladTex(u.a.q);
    return { v, det: `${t} = ${Array.from({ length: u.n }, () => z).join(' \\cdot ')} = ${tc(v, rez)}` };
  }
  return { v, det: `${t} = ${tc(v, rez)}` };
}

interface StupenInfo {
  det: string[];
  /** v řetězu byly aspoň dvě operace (zleva doprava) */
  retez: boolean;
  odmocnina: boolean;
  mocnina: boolean;
  /** počet spočítaných opačných čísel −(−3) a ostatních operací (téma 2.49: dosazení do −x) */
  opacne: number;
  jine: number;
}

/** Provede všechny operace dané třídy, které už mají za operandy jen čísla (řetěz zleva doprava). */
function stupen(u: UzelP, tr: Trida, rez: Rezim, info: StupenInfo): UzelP {
  if (u.t === 'c') return u;
  if (tridaUzlu(u) === tr) {
    if (u.t === 'o') {
      const r = retez(u, tr);
      if (r.cleny.every(jeC)) {
        const vals = r.cleny.map((c) => zkrat((c as { q: Q }).q.h));
        info.jine++;
        if (tr === 'scitani') {
          const cl = vals.map((x, i) => (i > 0 && r.ops[i - 1] === '-' ? negZ(x) : x));
          info.det.push($(soucetDet(cl, texP(u), rez)));
          if (r.ops.length > 1) info.retez = true;
          return cislo(cl.reduce(plusZ, zl(0)), rez);
        }
        // násobení a dělení zleva doprava, každá operace zvlášť
        let acc = vals[0];
        let accT = texU(r.cleny[0], 'krat', 'r', {});
        for (let i = 0; i < r.ops.length; i++) {
          const op = r.ops[i] as '·' | ':';
          const d = binDet(acc, op, vals[i + 1], accT, texU(r.cleny[i + 1], 'krat', 'r', {}), rez);
          info.det.push($(d));
          acc = op === '·' ? kratZ(acc, vals[i + 1]) : delZ(acc, vals[i + 1]);
          hlidej(acc);
          accT = tcz(acc, rez);
        }
        if (r.ops.length > 1) info.retez = true;
        return cislo(acc, rez);
      }
    } else if (pripraveny(u)) {
      const s = spocitej(u, rez);
      if (u.t === 'neg') info.opacne++;
      else info.jine++;
      if (u.t === 'sqrt') info.odmocnina = true;
      if (u.t === 'pow') info.mocnina = true;
      info.det.push($(s.det));
      return cislo(s.v, rez);
    }
  }
  return sDetmi(u, (_k, d) => stupen(d, tr, rez, info));
}

/** Třídy operací, které ve výrazu jsou (bez započítání vnořených skupin). */
function tridy(u: UzelP, out = new Set<Trida>()): Set<Trida> {
  const t = tridaUzlu(u);
  if (t) out.add(t);
  for (const [, d] of deti(u)) tridy(d, out);
  return out;
}

/** Skupina: závorka, zlomková čára nebo odmocnina, ve které se ještě počítá. */
const obsahySkupiny = (u: UzelP): UzelP[] => (u.t === 'z' || u.t === 'sqrt' ? [u.v] : u.t === 'frac' ? [u.c, u.j] : []);
function maSkupinu(u: UzelP): boolean {
  if (obsahySkupiny(u).some((x) => x.t !== 'c')) return true;
  return deti(u).some(([, d]) => maSkupinu(d));
}

type Kde = 'zavorka' | 'zlomek' | 'odmocnina';

interface KrokInfo {
  det: string[];
  /** počítaná závorka je uvnitř jiné závorky */
  vnorene: boolean;
  kde: Kde[];
  /** třída operací v kroku a jestli byly ve stejné části i operace nižší úrovně */
  tr: Trida;
  /** všechny třídy operací v kroku (v různých závorkách mohou být různé) */
  trs: Set<Trida>;
  nizsi: boolean;
  retez: boolean;
  odmocnina: boolean;
  mocnina: boolean;
  opacne: number;
  jine: number;
}

/** Nejvyšší třída operací v části výrazu a jejich provedení. */
function stupenNejvyssi(u: UzelP, rez: Rezim, k: KrokInfo): UzelP {
  const ts = tridy(u);
  const tr = PORADI.find((t) => ts.has(t))!;
  const info: StupenInfo = { det: k.det, retez: false, odmocnina: false, mocnina: false, opacne: 0, jine: 0 };
  const u2 = stupen(u, tr, rez, info);
  k.tr = tr;
  k.trs.add(tr);
  if (PORADI.indexOf(tr) < 2 && [...ts].some((t) => PORADI.indexOf(t) > PORADI.indexOf(tr))) k.nizsi = true;
  if (info.retez) k.retez = true;
  if (info.odmocnina) k.odmocnina = true;
  if (info.mocnina) k.mocnina = true;
  k.opacne += info.opacne;
  k.jine += info.jine;
  return u2;
}

function zpracujSkupiny(u: UzelP, rez: Rezim, k: KrokInfo, vZavorce = false): UzelP {
  const obsahy = obsahySkupiny(u);
  if (obsahy.length && obsahy.some((x) => x.t !== 'c') && !obsahy.some(maSkupinu)) {
    k.kde.push(u.t === 'z' ? 'zavorka' : u.t === 'frac' ? 'zlomek' : 'odmocnina');
    if (u.t === 'z' && vZavorce) k.vnorene = true;
    return sDetmi(u, (_kk, d) => (d.t === 'c' ? d : stupenNejvyssi(d, rez, k)));
  }
  return sDetmi(u, (_kk, d) => zpracujSkupiny(d, rez, k, vZavorce || u.t === 'z'));
}

function popisKroku(k: KrokInfo, prvni: boolean): string {
  const kde: string[] = [];
  const z = k.kde.filter((x) => x === 'zavorka').length;
  if (z) kde.push(k.vnorene ? `Závorky počítej od vnitřní k vnější. Teď ${z === 1 ? 'nejvnitřnější závorka' : 'nejvnitřnější závorky'}` : `${prvni ? 'Nejdřív počítej' : 'Počítej'} ${z === 1 ? 'v závorce' : 'v závorkách'}`);
  if (k.kde.includes('zlomek')) kde.push('Zlomková čára funguje jako závorka: nejdřív spočítej, co je nad ní a pod ní');
  if (k.kde.includes('odmocnina')) kde.push('Pod odmocninou počítej jako v závorce');
  let co: string;
  if (k.trs.size > 1) co = 'spočítej je';
  else if (k.tr === 'mocnina') {
    const nazev = k.odmocnina && k.mocnina ? 'umocni a odmocni' : k.odmocnina ? 'odmocni' : 'umocni';
    co = k.nizsi ? `mocniny a odmocniny mají přednost před ostatními operacemi, ${nazev}` : nazev;
  } else if (k.tr === 'nasobeni' && k.opacne && !k.jine) {
    co = 'opačné číslo k zápornému číslu je kladné';
  } else if (k.tr === 'nasobeni') {
    co = k.nizsi ? 'násobení a dělení má přednost před sčítáním a odčítáním' : 'vynásob a vyděl';
    if (k.retez) co += ', zleva doprava';
  } else co = k.retez ? 'sečti a odečti zleva doprava' : 'sečti a odečti';
  const velke = (s: string) => s[0].toUpperCase() + s.slice(1);
  const uvod = kde.length ? `${kde.join('. ')}. ${velke(co)}` : velke(co);
  return `${uvod}: ${k.det.join(', ')}.`;
}

/** Jeden krok výpočtu: nejvnitřnější skupiny, jinak celý výraz; vždy jedna úroveň operací. */
export function krokP(u: UzelP, rez: Rezim, prvni = true): { u: UzelP; popis: string } {
  const k: KrokInfo = { det: [], vnorene: false, kde: [], tr: 'scitani', trs: new Set(), nizsi: false, retez: false, odmocnina: false, mocnina: false, opacne: 0, jine: 0 };
  const u2 = maSkupinu(u) ? zpracujSkupiny(u, rez, k) : stupenNejvyssi(u, rez, k);
  return { u: uklid(u2), popis: popisKroku(k, prvni) };
}

export interface ReseniP extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek v základním tvaru */
  vysl: Zlomek;
  rez: Rezim;
}

/** Výsledek tak, jak se zapíše: desetinné číslo v režimu des, jinak zlomek v základním tvaru. */
export const texVysledku = (v: Zlomek, rez: Rezim) => tc(zkrat(v), rez);

/** Celý postup výpočtu podle pořadí operací. */
export function postupP(u0: UzelP, volby: { prevod?: Rezim } = {}): ReseniP {
  const zadaniTex = texP(u0);
  const vysl = hodnotaP(u0);
  const kroky: Krok[] = [];
  const pr = prevedP(uklid(u0), volby.prevod);
  if (pr.krok) kroky.push(pr.krok);
  const rez = pr.rez;
  let u = pr.u;
  for (let i = 0; i < 40 && u.t !== 'c'; i++) {
    const pred = texP(u);
    const k = krokP(u, rez, i === 0);
    u = k.u;
    kroky.push({ popis: k.popis, latex: `${pred} = ${texP(u)}` });
  }
  if (u.t !== 'c') throw new ChybaP('Tenhle příklad je moc dlouhý.');
  const vys = texVysledku(vysl, rez);
  const posl = texP(u);
  if (posl !== vys) {
    const popis =
      vysl.j === 1 ? 'Zlomková čára znamená dělení. Vyděl čitatele jmenovatelem, vyjde celé číslo.' : rez === 'des' && jeDes(vysl) ? 'Výsledek zapiš desetinným číslem: vyděl čitatele jmenovatelem.' : 'Výsledek zkrať na základní tvar.';
    kroky.push({ popis, latex: `${posl} = ${vys}` });
  }
  if (!kroky.length) kroky.push({ popis: 'Tady není co počítat, je to jen číslo.', latex: `${zadaniTex} = ${vys}` });
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${vys}`, vysl, rez };
}

export const postupTextP = (s: string, volby: { prevod?: Rezim } = {}) => postupP(prectiVyrazP(s), volby);

// ---------------------------------------------------------------------------
// Interaktivní model: žák vybírá, kterou operaci spočítá jako další

/** Cesty všech operací ve výrazu (v pořadí zleva). */
export function cestyOperaci(u: UzelP, cesta = 'r'): string[] {
  const vlastni = u.t === 'c' || u.t === 'z' ? [] : [cesta];
  const dalsi = deti(u).flatMap(([k, d]) => cestyOperaci(d, `${cesta}.${k}`));
  return u.t === 'o' ? [...cestyOperaci(u.a, `${cesta}.a`), cesta, ...cestyOperaci(u.b, `${cesta}.b`)] : [...vlastni, ...dalsi];
}

const SYMBOL: Record<Op, string> = { '+': 'sčítání', '-': 'odčítání', '·': 'násobení', ':': 'dělení' };

/** Krátký název operace pro čtečku a hlášky. */
export function nazevOperace(u: UzelP): string {
  switch (u.t) {
    case 'o':
      return SYMBOL[u.op];
    case 'pow':
      return 'mocnina';
    case 'sqrt':
      return 'odmocnina';
    case 'frac':
      return 'zlomek';
    case 'neg':
      return 'opačné číslo';
    default:
      return 'číslo';
  }
}

/** Proč operaci v uzlu ještě nejde spočítat. */
export function procNe(u0: UzelP, cesta: string): string {
  const u = uzelNa(u0, cesta);
  if (!u) return '';
  if (u.t === 'frac') return 'Zlomková čára funguje jako závorka. Nejdřív spočítej, co je nad ní a pod ní.';
  if (u.t === 'sqrt') return 'Odmocnina je jako závorka. Nejdřív spočítej, co je pod ní.';
  for (const [, d] of deti(u)) {
    if (d.t === 'c') continue;
    if (d.t === 'z') return 'Nejdřív musíš spočítat, co je v závorce.';
    if (d.t === 'frac') return 'Nejdřív spočítej zlomek. Zlomková čára funguje jako závorka.';
    if (d.t === 'pow' || d.t === 'sqrt') return `${d.t === 'pow' ? 'Mocnina' : 'Odmocnina'} má přednost před ${u.t === 'neg' ? 'znaménkem minus' : u.t === 'o' && (u.op === '+' || u.op === '-') ? 'sčítáním a odčítáním' : 'násobením a dělením'}. Spočítej ji dřív.`;
    if (d.t === 'neg') return 'Nejdřív spočítej, co je za znaménkem minus.';
    if (d.t === 'o') {
      const tu = tridaUzlu(u);
      const td = tridaUzlu(d);
      if (tu === td) return `Operace stejné úrovně se počítají zleva doprava. Tady je dřív ${SYMBOL[d.op]}.`;
      return 'Násobení a dělení má přednost před sčítáním a odčítáním.';
    }
  }
  return '';
}

/** Provede operaci na dané cestě (musí být připravená). Vrátí nový výraz, mezivýpočet a cestu výsledku. */
export function provedNa(u0: UzelP, cesta: string, rez: Rezim): { u: UzelP; det: string; nove: string } | null {
  const u = uzelNa(u0, cesta);
  if (!u || !pripraveny(u)) return null;
  const s = spocitej(u, rez);
  const u2 = uklid(nahradNa(u0, cesta.split('.').slice(1), cislo(s.v, rez)));
  // výsledek se mohl posunout výš (zmizela závorka kolem něj)
  let nove = cesta;
  while (nove.includes('.') && uzelNa(u2, nove)?.t !== 'c') nove = nove.slice(0, nove.lastIndexOf('.'));
  return { u: u2, det: s.det, nove };
}

/** Výraz připravený pro model: uklizený a s převedenými čísly. */
export function startModelu(s: string, cil?: Rezim): Prevod {
  return prevedP(uklid(prectiVyrazP(s)), cil);
}

// ---------------------------------------------------------------------------
// Platí rovnost? Doplň závorky

/** Platí rovnost levá = pravá? Postup spočítá levou stranu. */
export function rovnostPostup(leva: string, prava: string): ReseniP & { plati: boolean } {
  const L = prectiVyrazP(leva);
  const P = prectiVyrazP(prava);
  const r = postupP(L);
  const vp = hodnotaP(P);
  const plati = r.vysl.c * vp.j === vp.c * r.vysl.j;
  const lt = texP(L);
  const pt = texP(P);
  const kroky = [...r.kroky];
  kroky.push({
    popis: plati ? 'Levá strana se rovná pravé, rovnost platí.' : `Levá strana vyšla ${$(texVysledku(r.vysl, r.rez))}, pravá strana je ${$(pt)}. Rovnost neplatí.`,
  });
  return {
    ...r,
    kroky,
    zadaniTex: `${lt} = ${pt}`,
    zaverTex: plati ? `\\text{Ano, } ${lt} = ${pt}` : `\\text{Ne, } ${lt} = ${texVysledku(r.vysl, r.rez)} \\neq ${pt}`,
    plati,
  };
}

/** Zápis tokenů bez závorek: podle něj se pozná, že žák jen doplnil závorky. */
function bezZavorekKlic(s: string): string {
  return tokeny(s)
    .filter((t) => t.t !== 'otv' && t.t !== 'zav')
    .map((t) => (t.t === 'n' ? `${t.q.h.c}/${t.q.h.j}` : t.t === 'op' ? t.v : t.t === '^' ? `^${t.n}` : t.t))
    .join(' ');
}

/** Zadání úlohy „doplň závorky“: řešení se závorkami bez závorek. */
export const bezZavorek = (s: string) => s.replace(/[()[\]{}]/g, '').replace(/\s+/g, ' ').trim();

/** Kontrola úlohy „doplň závorky, aby platila rovnost“. */
export function zkontrolujZavorky(zadani: string, cil: Zlomek, vstup: string): Hodnoceni {
  let u: UzelP;
  try {
    u = prectiVyrazP(vstup);
  } catch (e) {
    if (e instanceof ChybaP) return { stav: 'neplatne', zprava: `${e.message} Opiš příklad a doplň do něj závorky, třeba (2 + 3) * 4.` };
    throw e;
  }
  let klicVstup: string;
  try {
    klicVstup = bezZavorekKlic(vstup);
  } catch {
    return { stav: 'neplatne', zprava: 'Opiš příklad a doplň do něj závorky, třeba (2 + 3) * 4.' };
  }
  if (klicVstup !== bezZavorekKlic(zadani)) return { stav: 'spatne', zprava: 'Čísla a znaménka musí zůstat stejná a ve stejném pořadí. Jen doplň závorky.' };
  if (!/[([{]/.test(vstup)) return { stav: 'spatne', zprava: 'Zatím jsi nedoplnil/a žádnou závorku. Bez závorek vyjde jiné číslo.' };
  let v: Zlomek;
  try {
    v = hodnotaP(u);
  } catch (e) {
    if (e instanceof ChybaP) return { stav: 'spatne', zprava: e.message };
    throw e;
  }
  if (v.c * cil.j === cil.c * v.j) return { stav: 'spravne', zprava: 'Správně!' };
  return { stav: 'spatne', zprava: `S těmito závorkami vyjde ${texVysledku(v, rezimP(u)).replace('{,}', ',').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2')}. Zkus je dát jinam.` };
}

/** Postup k úloze „doplň závorky“: bez závorek vyjde něco jiného, se závorkami správně. */
export function zavorkyPostup(reseni: string): ReseniP & { cil: Zlomek; zadani: string } {
  const zadani = bezZavorek(reseni);
  const bez = postupP(prectiVyrazP(zadani));
  const se = postupP(prectiVyrazP(reseni));
  const cilT = texVysledku(se.vysl, se.rez);
  const kroky: Krok[] = [
    {
      popis: `Bez závorek se počítá podle pořadí operací a vyjde ${$(texVysledku(bez.vysl, bez.rez))}, ne ${$(cilT)}. Závorkou musíš změnit pořadí: dát dovnitř tu operaci, která se má počítat dřív.`,
      latex: bez.zaverTex,
    },
    { popis: 'Zkus závorky tady a spočítej, jestli vyjde správné číslo:' },
    ...se.kroky,
  ];
  return { ...se, kroky, zadaniTex: `${bez.zadaniTex} = ${cilT}`, zaverTex: `${se.zadaniTex} = ${cilT}`, cil: se.vysl, zadani };
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad a kalkulačku

export type ZadaniP =
  /** výpočet, např. '2 + 3 · 4'; prevod: s čím počítat, když jsou v příkladu zlomky i desetinná čísla */
  | { typ: 'vypocet'; zapis: string; prevod?: Rezim }
  /** platí rovnost? */
  | { typ: 'rovnost'; leva: string; prava: string }
  /** doplň závorky: řešení se závorkami, např. '(2 + 3) · 4' */
  | { typ: 'zavorky'; reseni: string };

export function resP(z: ZadaniP): { r: ReseniP; titulek: string[] } {
  switch (z.typ) {
    case 'vypocet': {
      const r = postupTextP(z.zapis, { prevod: z.prevod });
      return { r, titulek: ['', r.zadaniTex, z.prevod === 'des' ? ' (s desetinnými čísly)' : z.prevod === 'zlomek' ? ' (se zlomky)' : ''] };
    }
    case 'rovnost': {
      const r = rovnostPostup(z.leva, z.prava);
      return { r, titulek: ['platí ', r.zadaniTex, '?'] };
    }
    case 'zavorky': {
      const r = zavorkyPostup(z.reseni);
      return { r, titulek: ['doplň závorky, aby platilo ', r.zadaniTex] };
    }
  }
}

/** Náhled zápisu pro pole odpovědi a kalkulačku; null, když zápisu nerozumí. */
export function nahledP(s: string): string | null {
  try {
    return texP(prectiVyrazP(s));
  } catch {
    return null;
  }
}
