// Výrazy s proměnnou (téma 2.49): zápis výrazu s proměnnými (2a, xy, 2(x + 1), x², −3x²),
// hodnota výrazu dosazením, tabulka hodnot, kdy výraz nemá smysl (dělení nulou), zápis situace
// výrazem a kontrola, jestli žákův výraz popisuje totéž (rovná se pro všechna čísla). Číselná část
// výpočtu po dosazení jde přes knihovnu pořadí operací (téma 2.15), a tak se postup nerozejde
// s kalkulačkou.
//
// Pojmy a pravidla ověřeny z více zdrojů, které se shodují:
//   - J. Coufalová a kol., Matematika pro osmý ročník ZŠ (Fortuna 2000, s. 116), cit. podle
//     J. Schánělec, Žákovské obtíže při řešení úloh vyžadujících substituci, DP PedF UK 2016
//     (vedoucí N. Vondrová): „Jestliže v číselném výrazu nahradíme jedno nebo více konkrétních čísel
//     písmenem, vznikne výraz s proměnnými.“, „Jestliže do výrazu s proměnnými dosadíme za všechny
//     proměnné konkrétní čísla, dostaneme hodnotu výrazu pro danou hodnotu proměnné.“;
//   - A. Pokorný, Výrazy s proměnnou v učivu základní školy, DP PedF UK 2017 (vedoucí N. Vondrová):
//     definice algebraického výrazu (Polák 2008: čísla a písmena spojená znaky operací, závorky
//     určují pořadí, „Každá proměnná v algebraickém výrazu zastupuje libovolné číslo z jisté (dané)
//     číselné množiny“), Ženatá 2010: písmena ve vzorci, „když chceme jedním způsobem zapsat všechny
//     výpočty, které se provádějí stejným způsobem“; vzor ze sirek (čtverce v řadě, každý další
//     přidá tři sirky: 13 sirek na 4 čtverce, 73 sirek na 24 čtverců), rostoucí vzor Perry a Cyrus
//     n + (n − 1) + (n − 1) = 2(n − 1) + n = 3(n − 1) + 1 = 3n − 2; chyba: strana b + 2 dosazená do
//     vzorce bez závorky;
//   - J. Schánělec (tamtéž): žáci zvládají dosadit přirozené číslo za x v 3x, potíže mají
//     s druhou mocninou (2x² × (2x)²) a hlavně se zápornými čísly za proměnnou se záporným
//     koeficientem (x = −2 do −3x, −2x²); TIMSS M04-03: téměř 45 % žáků dosadí b = −1 do −b a dostane
//     −1 místo 1 (Rendl, Vondrová 2014); „Při dosazování se ukázalo jako výhodné použití závorek.“;
//     doporučení ověřovat úpravy dosazením, i záporných čísel;
//   - ČŠI, Matematické úlohy pro druhý stupeň základního vzdělávání, kap. 2.1 Písmena místo čísel:
//     Petr p jedniček, Karel o 5 méně → p − 5; prkno o 3 cm kratší než dvojnásobek x → 2x − 3;
//     z o 1 větší než polovina m → z = m/2 + 1; z o 3 menší než dvojnásobek a → z + 3 = 2a; z třikrát
//     větší než čtvrtina x → z = 3 · x/4; obvod a obsah obrazců výrazem (o = 6m + 6n, S = 3mn);
//   - Wikipedie (cs), Násobení: „Při násobení proměnnou se zpravidla symbol násobení vynechává
//     úplně“ (5x, xy); Wikipedie (en), Multiplication: „implied multiplication“ 5x, xy, 5(2);
//     Expression (mathematics): „To evaluate an expression with a variable means to find the value
//     of the expression when the variable is substituted“, 4x² + 8 pro x = 3 je 44; „for some
//     combinations of values of the free variables, the value of the expression may be undefined“
//     (dělení nulou); Order of operations: zápis 1/2n je nejednoznačný, doporučuje se závorka
//     a/(bc) – proto web nejasný zápis odmítne a požádá o závorku;
//   - RVP ZV 2025, MAT-MAT-005-ZV9-017 „Modeluje reálné problémy pomocí výrazů, upravuje je
//     a vyhodnocuje.“, Splněno: „Používá výrazy pro znázornění problémových situací s více
//     proměnnými.“

import { zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { qZHodnoty, type Q } from './racionalni.ts';
import { ChybaP, hodnotaP, postupP, prectiVyrazP, texP, texVysledku, type Druh, type Op, type UzelP } from './poradi.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaV extends Error {}

const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Výraz s proměnnými

export type UzelV =
  | { t: 'c'; q: Q }
  /** proměnná: jedno malé písmeno */
  | { t: 'p'; jmeno: string }
  | { t: 'z'; druh: Druh; v: UzelV }
  | { t: 'neg'; v: UzelV }
  | { t: 'pow'; a: UzelV; n: number }
  | { t: 'frac'; c: UzelV; j: UzelV }
  /** impl: násobení bez znaménka (2a, xy, 2(x + 1)) */
  | { t: 'o'; op: Op; a: UzelV; b: UzelV; impl?: boolean };

type Tok =
  | { t: 'n'; q: Q; s: string }
  | { t: 'v'; jmeno: string }
  | { t: 'op'; v: Op }
  | { t: '/' }
  | { t: 'otv'; d: Druh }
  | { t: 'zav'; d: Druh }
  | { t: '^'; n: number };

const PAR: Record<string, Druh> = { '(': '(', '[': '[', '{': '{', ')': '(', ']': '[', '}': '{' };
const NAZEV_ZAVORKY: Record<Druh, string> = { '(': 'kulatou', '[': 'hranatou', '{': 'složenou' };

function normalizuj(s: string): string {
  return s
    .replace(/\\cdot|\\times/g, '·')
    .replace(/\\left|\\right/g, '')
    .replace(/\\\{/g, '{')
    .replace(/\\\}/g, '}')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×∙]/g, '·')
    .replace(/÷/g, ':')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\{,\}/g, ',')
    .trim();
}

function tokeny(vstup: string, maxMocnitel = 6, velka = false): Tok[] {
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
    let m = zbytek.match(/^(\d+)[,.](\d+)/);
    if (m) {
      if (m[2].length > 6 || m[1].length > 9) throw new ChybaV('Zadej menší čísla, nejvýš 6 desetinných míst.');
      out.push({ t: 'n', q: { h: zl(Number(m[1] + m[2]), 10 ** m[2].length), zapis: 'desetinne', d: m[2].length }, s: m[0] });
      i += m[0].length;
      continue;
    }
    m = zbytek.match(/^\d+/);
    if (m) {
      if (m[0].length > 9) throw new ChybaV('Zadej menší čísla.');
      const pred = out.at(-1);
      if (pred && (pred.t === 'v' || pred.t === 'zav')) {
        throw new ChybaV(pred.t === 'v' ? `Číslo piš před proměnnou: ${m[0]}${pred.jmeno}, ne ${pred.jmeno}${m[0]}. Mocninu piš se stříškou: ${pred.jmeno}^${m[0]}.` : 'Za závorku nepiš číslo bez znaménka. Násobení napiš hvězdičkou, třeba (x + 1) * 2, nebo dej číslo dopředu: 2(x + 1).');
      }
      out.push({ t: 'n', q: { h: zl(Number(m[0])), zapis: 'cele' }, s: m[0] });
      i += m[0].length;
      continue;
    }
    // dvojmístný mocnitel bez závorky (a^12) jen tam, kde mocnitel smí být větší než 9 (mnohočleny)
    m = zbytek.match(maxMocnitel > 9 ? /^\^\s*(?:\{\s*(\d{1,2})\s*\}|(\d{1,2}))/ : /^\^\s*(?:\{\s*(\d{1,2})\s*\}|(\d))/);
    if (m) {
      const n = Number(m[1] ?? m[2]);
      if (n < 1 || n > maxMocnitel) throw new ChybaV(`Mocnitel musí být přirozené číslo nejvýš ${maxMocnitel}.`);
      out.push({ t: '^', n });
      i += m[0].length;
      continue;
    }
    if (ch === '^') throw new ChybaV('Za znakem ^ napiš mocnitel, třeba x^2.');
    if (/[a-z]/.test(ch) || (velka && /[A-Zα-ω]/.test(ch))) {
      out.push({ t: 'v', jmeno: ch });
      i++;
      continue;
    }
    if (/[A-ZÀ-ž]/.test(ch)) throw new ChybaV(`Znaku „${ch}“ nerozumím. Proměnné piš malými písmeny bez háčků a čárek, třeba a, x, n.`);
    if ('+-·:'.includes(ch)) out.push({ t: 'op', v: ch as Op });
    else if (ch === '/') out.push({ t: '/' });
    else if ('([{'.includes(ch)) out.push({ t: 'otv', d: PAR[ch] });
    else if (')]}'.includes(ch)) out.push({ t: 'zav', d: PAR[ch] });
    else if (ch === '=') throw new ChybaV('Napiš jen výraz, bez rovnítka: třeba 3n + 1, ne p = 3n + 1.');
    else throw new ChybaV(`Znaku „${ch}“ nerozumím. Násobení piš * (nebo ho vynech: 3x), dělení : nebo /, mocninu ^ (x^2).`);
    i++;
  }
  return out;
}

const bezZavorky = (u: UzelV): UzelV => (u.t === 'z' && u.druh === '(' ? u.v : u);
const zacinaAtomem = (x: Tok | undefined) => !!x && (x.t === 'v' || x.t === 'otv');

/**
 * Přečte výraz: „3a + 5“, „2(x + 4)“, „x^2 - 3x“, „-2x^2“, „(a + b)/2“, „3 * a - 2b“.
 * Násobení bez znaménka (2a, xy, 2(x + 1)) váže víc než ostatní operace, jako jeden člen.
 */
/**
 * volby.maxMocnitel: největší mocnitel (výchozí 6); volby.delitelJednoclen: „: 2x“ znamená dělení
 * celým jednočlenem 2x, jak se píše u mnohočlenů (téma 2.50), místo odmítnutí jako nejasného zápisu;
 * volby.velka: proměnné smějí být i velká písmena a řecká písmena (π, ρ), jak se píšou ve vzorcích (S = a · b, o = 2πr, téma 2.52).
 */
export function prectiVyraz(vstup: string, volby: { maxMocnitel?: number; delitelJednoclen?: boolean; velka?: boolean } = {}): UzelV {
  const tok = tokeny(vstup, volby.maxMocnitel, volby.velka);
  if (!tok.length) throw new ChybaV('Napiš výraz.');
  let i = 0;
  const peek = () => tok[i];
  const ber = () => tok[i++];

  function vyraz(): UzelV {
    let u = clen();
    for (let x = peek(); x?.t === 'op' && (x.v === '+' || x.v === '-'); x = peek()) {
      ber();
      u = { t: 'o', op: x.v, a: u, b: clen() };
    }
    return u;
  }
  function clen(): UzelV {
    let u = unarni();
    for (;;) {
      const x = peek();
      if (x?.t === 'op' && (x.v === '·' || x.v === ':')) {
        ber();
        const b = unarni();
        if (x.v === ':' && b.t === 'o' && b.impl && !volby.delitelJednoclen) throw new ChybaV(`Zápis s dělením „: ${texV(b)}“ je nejasný. Napiš závorku, třeba x : (2a).`);
        u = { t: 'o', op: x.v, a: u, b };
        continue;
      }
      if (x?.t === 'n') throw new ChybaV('Mezi dvě čísla napiš znaménko operace, třeba 2 * 3. Bez znaménka se násobí jen číslo s proměnnou nebo se závorkou: 2x, 2(x + 1).');
      return u;
    }
  }
  function unarni(): UzelV {
    const x = peek();
    if (x?.t === 'op' && x.v === '-') {
      ber();
      const v = unarni();
      if (v.t === 'c' && v.q.h.c > 0) return { t: 'c', q: { ...v.q, h: zl(-v.q.h.c, v.q.h.j) } };
      return { t: 'neg', v };
    }
    if (x?.t === 'op' && x.v === '+') throw new ChybaV('Před číslem ani proměnnou nepiš znaménko +.');
    return soucin();
  }
  function soucin(): UzelV {
    let u = zlomek();
    while (zacinaAtomem(peek())) {
      if (u.t === 'frac') throw new ChybaV('Zápis se zlomkem a násobením bez znaménka je nejasný (1/2a může být 1/(2a) i (1/2)a). Napiš závorku, třeba 1/(2a) nebo (1/2)a, případně a/2.');
      const b = zlomek();
      u = { t: 'o', op: '·', a: u, b, impl: true };
    }
    return u;
  }
  function zlomek(): UzelV {
    let u = mocnina();
    while (peek()?.t === '/') {
      ber();
      u = { t: 'frac', c: bezZavorky(u), j: bezZavorky(mocnina()) };
    }
    return u;
  }
  function mocnina(): UzelV {
    const a = atom();
    const x = peek();
    if (x?.t === '^') {
      ber();
      if (peek()?.t === '^') throw new ChybaV('Mocninu mocniny piš se závorkou, třeba (x^2)^3.');
      return { t: 'pow', a, n: x.n };
    }
    return a;
  }
  function atom(): UzelV {
    const x = ber();
    if (!x) throw new ChybaV('Výraz nečekaně končí. Nechybí na konci číslo nebo proměnná?');
    if (x.t === 'n') return { t: 'c', q: x.q };
    if (x.t === 'v') return { t: 'p', jmeno: x.jmeno };
    if (x.t === 'otv') {
      if (peek()?.t === 'zav') throw new ChybaV('Závorka je prázdná.');
      const v = vyraz();
      const z = ber();
      if (!z || z.t !== 'zav') throw new ChybaV('Chybí zavírací závorka.');
      if (z.d !== x.d) throw new ChybaV(`Závorky nepasují: otevřel/a jsi ${NAZEV_ZAVORKY[x.d]} závorku a zavíráš ${NAZEV_ZAVORKY[z.d]}.`);
      return { t: 'z', druh: x.d, v };
    }
    if (x.t === 'zav') throw new ChybaV('Je tu zavírací závorka navíc, nebo chybí číslo.');
    throw new ChybaV('Tomuhle zápisu nerozumím. Zkontroluj znaménka a závorky.');
  }
  const u = vyraz();
  if (i !== tok.length) throw new ChybaV(tok[i].t === 'zav' ? 'Je tu zavírací závorka navíc.' : 'Tomuhle zápisu nerozumím. Zkontroluj znaménka a závorky.');
  return u;
}

// ---------------------------------------------------------------------------
// Zápis v LaTeXu

const vysoky = (t: string) => t.includes('\\frac') || t.includes('^');
const kulata = (t: string) => (vysoky(t) ? `\\left(${t}\\right)` : `(${t})`);
function zavorkaTex(d: Druh, t: string): string {
  const v = vysoky(t);
  if (d === '(') return v ? `\\left(${t}\\right)` : `(${t})`;
  if (d === '[') return v ? `\\left[${t}\\right]` : `[${t}]`;
  return v ? `\\left\\{${t}\\right\\}` : `\\{${t}\\}`;
}
const OP_TEX: Record<Op, string> = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };

/** Číslo v LaTeXu: desetinná čárka, mezery mezi trojicemi číslic. */
function texCislo(q: Q): string {
  return texP({ t: 'c', q: { ...q, h: zl(Math.abs(q.h.c), q.h.j) } }).replace(/^/, q.h.c < 0 ? '-' : '');
}

type Pozice = 'start' | 'jinde';

function texU(u: UzelV, poz: Pozice): string {
  switch (u.t) {
    case 'c': {
      const t = texCislo(u.q);
      return u.q.h.c < 0 && poz !== 'start' ? kulata(t) : t;
    }
    case 'p':
      return u.jmeno;
    case 'z':
      return zavorkaTex(u.druh, texU(u.v, 'start'));
    case 'neg': {
      const t = `-${texU(u.v, 'jinde')}`;
      return poz === 'start' ? t : kulata(t);
    }
    case 'pow': {
      const a = u.a;
      const zakl = a.t === 'p' || a.t === 'z' || (a.t === 'c' && a.q.h.c >= 0 && a.q.zapis !== 'zlomek') ? texU(a, 'start') : kulata(texU(a, 'start'));
      return `${zakl}^{${u.n}}`;
    }
    case 'frac':
      return `\\frac{${texU(u.c, 'start')}}{${texU(u.j, 'start')}}`;
    case 'o': {
      const levy = texU(u.a, poz);
      if (u.impl) {
        const pravy = texU(u.b, 'jinde');
        // před zlomkem a číslem musí tečka zůstat (2\frac{x}{3} by vypadalo jako smíšené číslo)
        return /^(\\frac|\d|\\left)/.test(pravy) && !pravy.startsWith('\\left(') ? `${levy} \\cdot ${pravy}` : `${levy}${pravy}`;
      }
      return `${levy} ${OP_TEX[u.op]} ${texU(u.b, 'jinde')}`;
    }
  }
}

/** Výraz v LaTeXu tak, jak se píše: 3a + 5, 2(x + 1), -2x^{2}. */
export const texV = (u: UzelV) => texU(u, 'start');

/** Náhled zápisu pro pole odpovědi a kalkulačku; null, když zápisu nerozumí. */
export function nahledV(s: string): string | null {
  try {
    return texV(prectiVyraz(s));
  } catch {
    return null;
  }
}

/** Proměnné ve výrazu v abecedním pořadí. */
export function promenne(u: UzelV): string[] {
  const out = new Set<string>();
  const projdi = (x: UzelV) => {
    if (x.t === 'p') out.add(x.jmeno);
    else if (x.t === 'z' || x.t === 'neg') projdi(x.v);
    else if (x.t === 'pow') projdi(x.a);
    else if (x.t === 'frac') {
      projdi(x.c);
      projdi(x.j);
    } else if (x.t === 'o') {
      projdi(x.a);
      projdi(x.b);
    }
  };
  projdi(u);
  return [...out].sort();
}

/** První násobení bez znaménka ve výrazu (2a, xy), nebo null. */
function prvniImpl(u: UzelV): UzelV | null {
  if (u.t === 'o') return u.impl ? u : prvniImpl(u.a) ?? prvniImpl(u.b);
  if (u.t === 'z' || u.t === 'neg') return prvniImpl(u.v);
  if (u.t === 'pow') return prvniImpl(u.a);
  if (u.t === 'frac') return prvniImpl(u.c) ?? prvniImpl(u.j);
  return null;
}

// ---------------------------------------------------------------------------
// Dosazení

/** Číslo, které se dosazuje: „3“, „-2“, „1/2“, „0,5“, „-3/4“. */
export function prectiHodnotu(s: string): Q {
  let u: UzelP;
  try {
    u = prectiVyrazP(s);
  } catch {
    throw new ChybaV(`Číslu „${s}“ nerozumím. Napiš třeba 3, -2, 0,5 nebo 1/2.`);
  }
  if (u.t === 'c') return u.q;
  if (u.t === 'neg' && u.v.t === 'c') return { ...u.v.q, h: zl(-u.v.q.h.c, u.v.q.h.j) };
  throw new ChybaV(`Dosazuj jedno číslo, ne výpočet: „${s}“.`);
}

export type Hodnoty = Record<string, Q>;

/** Výraz po dosazení: místo proměnných čísla, násobení bez znaménka s tečkou. */
export function dosad(u: UzelV, h: Hodnoty): UzelP {
  switch (u.t) {
    case 'c':
      return u;
    case 'p': {
      const q = h[u.jmeno];
      if (!q) throw new ChybaV(`Chybí hodnota proměnné ${u.jmeno}.`);
      return { t: 'c', q };
    }
    case 'z':
      return { t: 'z', druh: u.druh, v: dosad(u.v, h) };
    case 'neg': {
      // −2x pro x = −3 se píše −2 · (−3): minus patří k číslu před proměnnou
      const v = u.v;
      if (v.t === 'o' && v.op === '·' && v.a.t === 'c' && v.a.q.h.c > 0) {
        return { t: 'o', op: '·', a: { t: 'c', q: { ...v.a.q, h: zl(-v.a.q.h.c, v.a.q.h.j) } }, b: dosad(v.b, h) };
      }
      return { t: 'neg', v: dosad(v, h) };
    }
    case 'pow':
      return { t: 'pow', a: dosad(u.a, h), n: u.n };
    case 'frac':
      return { t: 'frac', c: dosad(u.c, h), j: dosad(u.j, h) };
    case 'o':
      return { t: 'o', op: u.op, a: dosad(u.a, h), b: dosad(u.b, h) };
  }
}

const hq = (z: Zlomek): Q => ({ h: z, zapis: z.j === 1 ? 'cele' : 'zlomek' });

/** Přesná hodnota výrazu pro dané hodnoty proměnných (ChybaP při dělení nulou). */
export function hodnotaV(u: UzelV, h: Hodnoty): Zlomek {
  return hodnotaP(dosad(u, h));
}

/** Hodnoty v LaTeXu: „a = 4, b = -1“. */
const texCisloV = (q: Q) => texCislo(q);
export const texHodnoty = (h: Hodnoty, poradi = Object.keys(h)) => poradi.map((k) => `${k} = ${texCisloV(h[k])}`).join(',\\ ');

export interface ReseniV extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** hodnota výrazu v základním tvaru */
  vysl: Zlomek;
  /** výsledek, jak ho zapíše postup (desetinné číslo, nebo zlomek) */
  vysTex: string;
}

/** Proměnné, které jsou přímo základem mocniny (x², ne (2x)²). */
function mocneneProm(u: UzelV, out = new Set<string>()): Set<string> {
  if (u.t === 'pow' && u.a.t === 'p') out.add(u.a.jmeno);
  if (u.t === 'pow') mocneneProm(u.a, out);
  else if (u.t === 'z' || u.t === 'neg') mocneneProm(u.v, out);
  else if (u.t === 'frac') {
    mocneneProm(u.c, out);
    mocneneProm(u.j, out);
  } else if (u.t === 'o') {
    mocneneProm(u.a, out);
    mocneneProm(u.b, out);
  }
  return out;
}

/** Popis dosazení podle toho, co se ve výrazu děje. */
function popisDosazeni(u: UzelV, h: Hodnoty): string {
  const pr = promenne(u);
  const co = pr.map((p) => `za ${$(p)} číslo ${$(texCisloV(h[p]))}`).join(' a ');
  const vety = [`Dosaď ${co}.`];
  const impl = prvniImpl(u);
  if (impl) vety.push(`Kde se násobí bez znaménka (${$(texV(impl))}), napiš mezi čísla tečku.`);
  const zaporne = pr.some((p) => h[p].h.c < 0);
  const mocnene = mocneneProm(u);
  const zlomek = pr.some((p) => mocnene.has(p) && h[p].h.j !== 1 && h[p].zapis !== 'desetinne');
  if (zaporne) vety.push('Záporné číslo dej do závorky, ať ti minus neuteče.');
  else if (zlomek) vety.push('Zlomek, který se umocňuje, dej do závorky.');
  return vety.join(' ');
}

/** Zápis výsledku hodnoty po dosazení. */
function vysledekTex(d: UzelP, v: Zlomek): string {
  return texVysledku(v, postupP(d).rez);
}

/** Hodnota výrazu: dosazení a výpočet podle pořadí operací. */
export function hodnotaPostup(zapis: string | UzelV, hodnoty: Record<string, string> | Hodnoty): ReseniV {
  const u = typeof zapis === 'string' ? prectiVyraz(zapis) : zapis;
  const h: Hodnoty = {};
  for (const [k, x] of Object.entries(hodnoty)) h[k] = typeof x === 'string' ? prectiHodnotu(x) : x;
  for (const p of promenne(u)) if (!h[p]) throw new ChybaV(`Chybí hodnota proměnné ${p}.`);
  const d = dosad(u, h);
  const vt = texV(u);
  const dt = texP(d);
  let r;
  try {
    r = postupP(d);
  } catch (e) {
    if (e instanceof ChybaP && /Nulou/.test(e.message)) throw new ChybaV(`Pro ${texHodnotyText(h, promenne(u))} výraz nemá smysl: dělilo by se nulou.`);
    if (e instanceof ChybaP) throw new ChybaV(e.message);
    throw e;
  }
  const kroky: Krok[] = [{ popis: popisDosazeni(u, h), latex: `${vt} = ${dt}` }, ...r.kroky.filter((k) => !/^Tady není co počítat/.test(k.popis))];
  const vys = texVysledku(r.vysl, r.rez);
  return {
    kroky,
    zadaniTex: vt,
    zaverTex: `${texHodnoty(h, promenne(u))}\\text{:}\\quad ${vt} = ${vys}`,
    vysl: r.vysl,
    vysTex: vys,
  };
}

const texHodnotyText = (h: Hodnoty, p: string[]) => p.map((k) => `${k} = ${texCisloV(h[k]).replace('{,}', ',').replace(/\\frac\{(\d+)\}\{(\d+)\}/, '$1/$2').replace(/\\,/g, ' ')}`).join(', ');

/** Výpočet v jednom řádku: 2x + 1 = 2 · (−2) + 1 = −4 + 1 = −3. */
export function retezV(u: UzelV, h: Hodnoty): { tex: string; vysl: Zlomek; vysTex: string } {
  const d = dosad(u, h);
  const r = postupP(d);
  const casti = [texV(u), texP(d)];
  for (const k of r.kroky) {
    if (!k.latex) continue;
    const i = k.latex.lastIndexOf(' = ');
    const t = i >= 0 ? k.latex.slice(i + 3) : k.latex;
    if (t !== casti.at(-1)) casti.push(t);
  }
  const vys = texVysledku(r.vysl, r.rez);
  if (casti.at(-1) !== vys) casti.push(vys);
  return { tex: casti.join(' = '), vysl: r.vysl, vysTex: vys };
}

/** Tabulka hodnot výrazu pro několik hodnot jedné proměnné. */
export function tabulkaPostup(zapis: string, promenna: string, hodnoty: string[]): ReseniV & { hodnoty: Zlomek[]; texy: string[]; tabulkaTex: string } {
  const u = prectiVyraz(zapis);
  const pr = promenne(u);
  if (pr.length !== 1 || pr[0] !== promenna) throw new ChybaV(`Výraz má mít jen proměnnou ${promenna}.`);
  const xs = hodnoty.map(prectiHodnotu);
  const kroky: Krok[] = [{ popis: `Za ${$(promenna)} dosazuj postupně čísla z horního řádku. Záporná čísla dávej do závorky a počítej podle pořadí operací:` }];
  const vals: Zlomek[] = [];
  const texy: string[] = [];
  for (const x of xs) {
    const r = retezV(u, { [promenna]: x });
    vals.push(r.vysl);
    texy.push(r.vysTex);
    kroky.push({ popis: `Pro ${$(`${promenna} = ${texCisloV(x)}`)}:`, latex: r.tex });
  }
  const vt = texV(u);
  const tab = (dolni: string[]) => `\\begin{array}{c|${'c'.repeat(xs.length)}} ${promenna} & ${xs.map(texCisloV).join(' & ')} \\\\ \\hline ${vt} & ${dolni.join(' & ')} \\end{array}`;
  return {
    kroky,
    zadaniTex: tab(xs.map(() => '?')),
    tabulkaTex: tab(texy),
    zaverTex: `${vt}\\text{: } ${texy.join(';\\ ')}`,
    vysl: vals[0],
    vysTex: texy[0],
    hodnoty: vals,
    texy,
  };
}

// ---------------------------------------------------------------------------
// Kdy výraz nemá smysl

/**
 * Pro které číslo nemá výraz smysl: jmenovatel (nebo dělitel) je lineární výraz s jednou proměnnou,
 * např. 12/(x − 3) nebo 5 : (2x + 1).
 */
export function smyslPostup(zapis: string): ReseniV & { nula: Zlomek; promenna: string } {
  const u = prectiVyraz(zapis);
  const pr = promenne(u);
  if (pr.length !== 1) throw new ChybaV('Výraz má mít jednu proměnnou.');
  const x = pr[0];
  // najdi dělitele
  const delitele: UzelV[] = [];
  const projdi = (v: UzelV) => {
    if (v.t === 'frac') {
      delitele.push(v.j);
      projdi(v.c);
      projdi(v.j);
    } else if (v.t === 'o') {
      if (v.op === ':') delitele.push(v.b);
      projdi(v.a);
      projdi(v.b);
    } else if (v.t === 'z' || v.t === 'neg') projdi(v.v);
    else if (v.t === 'pow') projdi(v.a);
  };
  projdi(u);
  const sProm = delitele.filter((d) => promenne(d).length);
  if (sProm.length !== 1) throw new ChybaV('Výraz má mít jednoho dělitele s proměnnou.');
  const dl = bezZavorky(sProm[0]);
  // dělitel je lineární: k · x + q, spočítáme z hodnot v 0 a 1
  const f = (t: number) => hodnotaV(dl, { [x]: hq(zl(t)) });
  const q0 = f(0);
  const k = zkrat(zl(f(1).c * q0.j - q0.c * f(1).j, f(1).j * q0.j));
  if (f(2).c * k.j * q0.j !== (2 * k.c * q0.j + q0.c * k.j) * f(2).j || k.c === 0) throw new ChybaV('Dělitel má být lineární výraz, třeba x − 3 nebo 2x + 1.');
  const nula = zkrat(zl(-q0.c * k.j, q0.j * k.c));
  const dt = texV(dl);
  const nq = qZHodnoty(nula, [1, 2, 4, 5, 10].includes(nula.j) ? 'des' : 'zlomek');
  const nt = texCislo(nq);
  const kroky: Krok[] = [
    { popis: `Nulou dělit nelze. Výraz nemá smysl, když je dělitel (jmenovatel) ${$(dt)} roven nule.` },
    { popis: 'Zjisti, pro které číslo je dělitel nula. Hledáš číslo, které po dosazení dá nulu:', latex: `${dt} = 0` },
  ];
  const r = retezV(dl, { [x]: nq });
  kroky.push({ popis: `To je ${$(`${x} = ${nt}`)}. Zkouška dosazením:`, latex: r.tex });
  kroky.push({ popis: `Pro všechna ostatní čísla je dělitel různý od nuly a výraz smysl má.` });
  return { kroky, zadaniTex: texV(u), zaverTex: `\\text{Výraz nemá smysl pro } ${x} = ${nt}`, vysl: nula, vysTex: nt, nula, promenna: x };
}

// ---------------------------------------------------------------------------
// Rovnají se dva výrazy? (kontrola zápisu situace)

/** Čísla, která se dosazují při kontrole, jestli se dva výrazy rovnají. */
const BODY: Zlomek[] = [zl(2), zl(3), zl(-1), zl(5), zl(1, 2), zl(-3), zl(7), zl(4, 3), zl(-5, 2), zl(11), zl(6), zl(-7)];

/** Rovnají se výrazy pro všechna čísla? Zkouší se dosazením mnoha různých čísel (přesně). */
export function rovnajiSe(a: UzelV, b: UzelV): boolean {
  const pr = [...new Set([...promenne(a), ...promenne(b)])].sort();
  let shod = 0;
  for (let k = 0; k < 12; k++) {
    const h: Hodnoty = {};
    pr.forEach((p, i) => (h[p] = hq(BODY[(k * 5 + i * 7) % BODY.length])));
    let va: Zlomek;
    let vb: Zlomek;
    try {
      va = hodnotaV(a, h);
      vb = hodnotaV(b, h);
    } catch {
      continue;
    }
    if (va.c * vb.j !== vb.c * va.j) return false;
    shod++;
  }
  return shod >= 6;
}

const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';
const neg = (u: UzelV): UzelV => ({ t: 'neg', v: { t: 'z', druh: '(', v: u } });

/** Kontrola výrazu, který žák napsal: musí popisovat totéž co správný výraz (rovnat se pro všechna čísla). */
export function zkontrolujVyraz(spravne: string, vstup: string): Hodnoceni {
  const S = prectiVyraz(spravne);
  let u: UzelV;
  try {
    u = prectiVyraz(vstup);
  } catch (e) {
    if (e instanceof ChybaV) return { stav: 'neplatne', zprava: e.message };
    throw e;
  }
  const ps = promenne(S);
  const pu = promenne(u);
  const jmena = (p: string[]) => p.join(' a ');
  if (!pu.length && ps.length) return { stav: 'spatne', zprava: `Napiš výraz s proměnnou ${jmena(ps)}, ne jedno číslo. Výraz má platit pro každé ${ps[0]}.` };
  const cizi = pu.filter((p) => !ps.includes(p));
  if (cizi.length) return { stav: 'spatne', zprava: `Ve výrazu má být ${ps.length === 1 ? `proměnná ${ps[0]}` : `proměnné ${jmena(ps)}`}, ne ${jmena(cizi)}.` };
  if (rovnajiSe(S, u)) return { stav: 'spravne', zprava: 'Správně!' };
  if (rovnajiSe(neg(S), u)) return { stav: 'spatne', zprava: 'Vyšel ti opačný výraz. Zkontroluj pořadí v rozdílu: „o 5 menší než x“ je x − 5, ne 5 − x.' };
  const chybi = ps.filter((p) => !pu.includes(p));
  if (chybi.length) return { stav: 'spatne', zprava: `${SPATNE} Ve výrazu chybí ${chybi.length === 1 ? `proměnná ${chybi[0]}` : `proměnné ${jmena(chybi)}`}.` };
  return { stav: 'spatne', zprava: `${SPATNE} Zkus si za proměnnou dosadit konkrétní číslo a ověř, jestli výraz dává to, co popisuje zadání.` };
}

// ---------------------------------------------------------------------------
// Zápis situace výrazem (řešený příklad ve výkladu)

/** Jedna část zápisu: slovní popis a výraz, který mu odpovídá. */
export interface CastZapisu {
  text: string;
  vyraz: string;
}

/**
 * Zápis situace výrazem: popis po částech, výsledný výraz a zkouška dosazením konkrétního čísla.
 * zkouska: hodnoty proměnných pro zkoušku, popisZkousky: co znamená výsledek (např. „Kč“).
 */
export function zapisPostup(casti: CastZapisu[], vyraz: string, zkouska: Record<string, string>, popisZkousky?: string): ReseniV {
  const u = prectiVyraz(vyraz);
  const kroky: Krok[] = casti.map((c) => ({ popis: c.text, latex: texV(prectiVyraz(c.vyraz)) }));
  const h: Hodnoty = {};
  for (const [k, x] of Object.entries(zkouska)) h[k] = prectiHodnotu(x);
  const r = retezV(u, h);
  kroky.push({
    popis: `Zkouška: dosaď třeba ${promenne(u).map((p) => $(`${p} = ${texCisloV(h[p])}`)).join(' a ')} a ověř, že výsledek odpovídá zadání${popisZkousky ? ` (${popisZkousky})` : ''}:`,
    latex: r.tex,
  });
  const vt = texV(u);
  return { kroky, zadaniTex: vt, zaverTex: vt, vysl: r.vysl, vysTex: r.vysTex };
}

// ---------------------------------------------------------------------------
// Rovnost dvou výrazů dosazením (výklad: různé zápisy téhož vzoru)

export function rovnostPostup(a: string, b: string, cisla: string[]): ReseniV & { rovnaji: boolean } {
  const A = prectiVyraz(a);
  const B = prectiVyraz(b);
  const pr = [...new Set([...promenne(A), ...promenne(B)])];
  if (pr.length !== 1) throw new ChybaV('Porovnávám výrazy s jednou proměnnou.');
  const x = pr[0];
  const kroky: Krok[] = [{ popis: 'Dosaď do obou výrazů stejná čísla a porovnej výsledky:' }];
  let rovnaji = true;
  for (const c of cisla) {
    const h = { [x]: prectiHodnotu(c) };
    const ra = retezV(A, h);
    const rb = retezV(B, h);
    const stejne = ra.vysl.c * rb.vysl.j === rb.vysl.c * ra.vysl.j;
    if (!stejne) rovnaji = false;
    kroky.push({ popis: `Pro ${$(`${x} = ${texCisloV(h[x])}`)}${stejne ? ' vyjde obojí stejně:' : ' vyjde něco jiného:'}`, latex: `${ra.tex} \\qquad ${rb.tex}` });
  }
  const spravne = rovnajiSe(A, B);
  if (rovnaji !== spravne && rovnaji) rovnaji = false;
  kroky.push({ popis: spravne ? 'Výrazy se rovnají pro každé číslo, jen jsou jinak zapsané. Úpravy výrazů, kterými se to dá ukázat, přijdou v tématu Mnohočleny.' : 'Stačí jedno číslo, pro které vyjde něco jiného, a výrazy se nerovnají.' });
  const at = texV(A);
  const bt = texV(B);
  return { kroky, zadaniTex: `${at} \\;?\\; ${bt}`, zaverTex: spravne ? `\\text{Ano, } ${at} = ${bt}` : `\\text{Ne, } ${at} \\neq ${bt}`, vysl: zl(0), vysTex: '', rovnaji: spravne };
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad a kalkulačku

export type ZadaniV =
  /** hodnota výrazu, např. {{ typ: 'hodnota', vyraz: '3a + 5', hodnoty: { a: '4' } }} */
  | { typ: 'hodnota'; vyraz: string; hodnoty: Record<string, string> }
  /** tabulka hodnot, např. {{ typ: 'tabulka', vyraz: '5 + 2u', promenna: 'u', hodnoty: ['-2', '0', '3'] }} */
  | { typ: 'tabulka'; vyraz: string; promenna: string; hodnoty: string[] }
  /** kdy výraz nemá smysl, např. {{ typ: 'smysl', vyraz: '12/(x - 3)' }} */
  | { typ: 'smysl'; vyraz: string }
  /** zápis situace výrazem po částech se zkouškou */
  | { typ: 'zapis'; casti: CastZapisu[]; vyraz: string; zkouska: Record<string, string>; popisZkousky?: string }
  /** rovnají se dva výrazy? dosazením několika čísel */
  | { typ: 'rovnost'; a: string; b: string; cisla: string[] }
  /** rostoucí vzor: výraz pro n-tý obrázek, počet v n-tém obrázku (n), nebo kolikátý obrázek má daný počet (pocet) */
  | { typ: 'vzor'; druh: DruhVzoru; n?: number; pocet?: number };

export function resV(z: ZadaniV): { r: ReseniV; titulek: string[] } {
  switch (z.typ) {
    case 'hodnota': {
      const r = hodnotaPostup(z.vyraz, z.hodnoty);
      const u = prectiVyraz(z.vyraz);
      const h: Hodnoty = {};
      for (const [k, x] of Object.entries(z.hodnoty)) h[k] = prectiHodnotu(x);
      return { r, titulek: ['hodnota výrazu ', r.zadaniTex, ' pro ', texHodnoty(h, promenne(u))] };
    }
    case 'tabulka': {
      const r = tabulkaPostup(z.vyraz, z.promenna, z.hodnoty);
      return { r: { ...r, zaverTex: r.tabulkaTex }, titulek: ['tabulka hodnot výrazu ', texV(prectiVyraz(z.vyraz))] };
    }
    case 'smysl': {
      const r = smyslPostup(z.vyraz);
      return { r, titulek: ['kdy nemá smysl výraz ', r.zadaniTex, '?'] };
    }
    case 'zapis': {
      const r = zapisPostup(z.casti, z.vyraz, z.zkouska, z.popisZkousky);
      return { r, titulek: ['zápis výrazem'] };
    }
    case 'rovnost': {
      const r = rovnostPostup(z.a, z.b, z.cisla);
      return { r, titulek: ['rovná se ', texV(prectiVyraz(z.a)), ' a ', texV(prectiVyraz(z.b)), '?'] };
    }
    case 'vzor': {
      const V = VZORY[z.druh];
      if (z.pocet) return { r: vzorZpetPostup(z.druh, z.pocet), titulek: [`kolikátý obrázek má ${z.pocet} ${tvarCo(z.druh, z.pocet)}?`] };
      if (z.n) return { r: vzorHodnotaPostup(z.druh, z.n), titulek: [`kolik ${V.co[2]} má ${z.n}. obrázek?`] };
      return { r: vzorVyrazPostup(z.druh), titulek: [`výraz pro počet ${V.co[2]} v n-tém obrázku`] };
    }
  }
}

export { hq };

// ---------------------------------------------------------------------------
// Rostoucí vzory (sirky, stoly, čtverečky): n-tý obrázek popsaný výrazem

export type DruhVzoru = 'ctverce' | 'trojuhelniky' | 'stoly' | 'T';

export interface Vzor {
  /** čeho se počítá: 2. pád množného čísla, 1. a 2.–4. tvar */
  co: [string, string, string];
  /** krátký název obrázku */
  nazev: string;
  /** výraz pro n-tý obrázek ve tvaru d · n + q */
  vyraz: string;
  d: number;
  q: number;
  /** jak vzor vidět: popis a výraz, který z toho vznikne */
  videni: { popis: string; vyraz: string }[];
}

export const VZORY: Record<DruhVzoru, Vzor> = {
  ctverce: {
    co: ['sirka', 'sirky', 'sirek'],
    nazev: 'čtverce ze sirek v řadě',
    vyraz: '3n + 1',
    d: 3,
    q: 1,
    videni: [
      { popis: 'Vlevo je jedna sirka a každý čtverec k ní přidá tři sirky (nahoře, dole a vpravo):', vyraz: '1 + 3n' },
      { popis: 'Nebo: první čtverec má 4 sirky a každý z dalších $n - 1$ čtverců přidá 3 sirky:', vyraz: '4 + 3(n - 1)' },
    ],
  },
  trojuhelniky: {
    co: ['sirka', 'sirky', 'sirek'],
    nazev: 'trojúhelníky ze sirek v pásu',
    vyraz: '2n + 1',
    d: 2,
    q: 1,
    videni: [
      { popis: 'Vlevo je jedna šikmá sirka a každý trojúhelník k ní přidá dvě sirky:', vyraz: '1 + 2n' },
      { popis: 'Nebo: první trojúhelník má 3 sirky a každý z dalších $n - 1$ trojúhelníků přidá 2 sirky:', vyraz: '3 + 2(n - 1)' },
    ],
  },
  stoly: {
    co: ['židle', 'židle', 'židlí'],
    nazev: 'stoly v řadě a židle kolem nich',
    vyraz: '2n + 2',
    d: 2,
    q: 2,
    videni: [
      { popis: 'U každého stolu sedí dva lidé naproti sobě (nahoře a dole) a na obou koncích řady je ještě jedna židle:', vyraz: '2n + 2' },
      { popis: 'Nebo: nahoře je $n$ židlí, dole $n$ židlí a na koncích 2 židle:', vyraz: 'n + n + 2' },
    ],
  },
  T: {
    co: ['čtvereček', 'čtverečky', 'čtverečků'],
    nazev: 'písmeno T ze čtverečků',
    vyraz: '3n - 2',
    d: 3,
    q: -2,
    videni: [
      { popis: 'Svislý sloupec má $n$ čtverečků a každé ze dvou ramen má o jeden méně, $n - 1$:', vyraz: 'n + (n - 1) + (n - 1)' },
      { popis: 'Nebo: tři ramena po $n$ čtverečcích, ale prostřední čtvereček je v nich započítaný třikrát, a tak dva odečteš:', vyraz: '3n - 2' },
    ],
  },
};

/** Počet v n-tém obrázku. */
export const pocetVzoru = (druh: DruhVzoru, n: number) => VZORY[druh].d * n + VZORY[druh].q;
/** Tvar slova podle čísla: 1 sirka, 2 sirky, 5 sirek. */
export const tvarCo = (druh: DruhVzoru, x: number) => {
  const c = VZORY[druh].co;
  return x === 1 ? c[0] : x >= 2 && x <= 4 ? c[1] : c[2];
};

/** Výraz pro n-tý obrázek vzoru: počty v prvních obrázcích, jak vzor vidět, zkouška. */
export function vzorVyrazPostup(druh: DruhVzoru): ReseniV {
  const V = VZORY[druh];
  const u = prectiVyraz(V.vyraz);
  const pocty = [1, 2, 3].map((n) => pocetVzoru(druh, n));
  const kroky: Krok[] = [
    { popis: `Spočítej ${V.co[1]} v prvních obrázcích: ${pocty.map((p, i) => `${i + 1}. obrázek ${p}`).join(', ')}. S každým dalším obrázkem přibudou ${V.d} ${tvarCo(druh, V.d)}.` },
    ...V.videni.map((v) => ({ popis: v.popis, latex: texV(prectiVyraz(v.vyraz)) })),
  ];
  const ruzne = V.videni.some((v) => texV(prectiVyraz(v.vyraz)) !== texV(u));
  if (ruzne) kroky.push({ popis: `Oba zápisy dávají pro každé $n$ stejný počet. Nejkratší zápis je ${$(texV(u))}.` });
  kroky.push({ popis: 'Zkouška: dosaď čísla obrázků a porovnej s obrázky:', latex: [1, 2, 3].map((n) => retezV(u, { n: hq(zl(n)) }).tex).join(' \\qquad ') });
  const vt = texV(u);
  return { kroky, zadaniTex: vt, zaverTex: `\\text{počet ${V.co[2]}} = ${vt}`, vysl: zl(0), vysTex: vt };
}

/** Kolik je v n-tém obrázku: dosazení do výrazu vzoru. */
export function vzorHodnotaPostup(druh: DruhVzoru, n: number): ReseniV {
  const V = VZORY[druh];
  const r = hodnotaPostup(V.vyraz, { n: hq(zl(n)) });
  return { ...r, kroky: [{ popis: `Počet ${V.co[2]} v $n$-tém obrázku je ${$(texV(prectiVyraz(V.vyraz)))}. Nemusíš kreslit ${n}. obrázek, stačí dosadit.` }, ...r.kroky] };
}

/** Kolikátý obrázek má daný počet: obrácená úvaha d · n + q = s. */
export function vzorZpetPostup(druh: DruhVzoru, s: number): ReseniV {
  const V = VZORY[druh];
  const n = (s - V.q) / V.d;
  if (!Number.isInteger(n) || n < 1) throw new ChybaV(`Z ${s} ${V.co[2]} obrázek vzoru nevznikne.`);
  const vt = texV(prectiVyraz(V.vyraz));
  const zbytek = s - V.q;
  const kroky: Krok[] = [
    { popis: `Počet ${V.co[2]} v $n$-tém obrázku je ${$(vt)}. Hledáš $n$, pro které vyjde ${s}.` },
    V.q >= 0
      ? { popis: `Jde to obráceně: ${V.q === 1 ? 'jednu sirku' : `${V.q} ${tvarCo(druh, V.q)}`} navíc odečti a zbytek rozděl po ${V.d}:`, latex: `${s} - ${V.q} = ${zbytek} \\qquad ${zbytek} : ${V.d} = ${n}` }
      : { popis: `Jde to obráceně: ${-V.q} ${tvarCo(druh, -V.q)} přičti zpátky a součet rozděl po ${V.d}:`, latex: `${s} + ${-V.q} = ${zbytek} \\qquad ${zbytek} : ${V.d} = ${n}` },
    { popis: 'Zkouška dosazením:', latex: retezV(prectiVyraz(V.vyraz), { n: hq(zl(n)) }).tex },
  ];
  return { kroky, zadaniTex: vt, zaverTex: `n = ${n}`, vysl: zl(n), vysTex: String(n) };
}
