// Mnohočleny (téma 2.50): jednočlen a mnohočlen, podobné členy, sčítání a odčítání mnohočlenů
// (opačný mnohočlen), násobení jednočlenů a pravidla pro mocniny, násobení mnohočlenu jednočlenem
// a mnohočlenem, dělení jednočlenem, zjednodušení a hodnota mocninných výrazů. Každá úprava má postup
// po krocích; mnohočlen se počítá přesně (koeficienty jsou zlomky), takže postup, kalkulačka i kontrola
// odpovědi dávají vždy totéž. Zkouška dosazením jde přes knihovnu výrazů (téma 2.49).
//
// Pojmy, pravidla a příklady ověřeny z více zdrojů, které se shodují:
//   - O. Odvárko, J. Kadleček, Přehled matematiky pro ZŠ (2004, s. 66), cit. podle G. Kuchaříková
//     (DP PedF UK 2022) a V. Bílek (DP PedF UK 2015): „Výrazy 3x; −6ab; 1,4k²lm⁵; y; −29; 6 jsou
//     příklady jednočlenů. Koeficient jednočlenu je číslo. Mnohočlen se nazývá jednočlen nebo výraz,
//     který je vyjádřen jako součet jednočlenů.“; Kuzma a Reiterová (2017, s. 52): „Za mnohočleny
//     považujeme výrazy, které jsou součtem nebo rozdílem několika jednočlenů.“; učebnice Odvárko,
//     Kadleček (Prometheus) k sčítání mnohočlenů: „Nelze sčítat jablka s hruškami.“ (Konrádová 2020);
//   - L. Otipková, Mnohočleny, DUM, Metodický portál RVP (dum.rvp.cz): „Mnohočlen je speciální případ
//     výrazu, je to součet konečného počtu jednočlenů.“, „Opačný mnohočlen je takový mnohočlen, který
//     má … u každého členu opačné znaménko.“, dělení jednočlenu jednočlenem a mnohočlenu jednočlenem
//     „a uveďte podmínky, kdy výraz má smysl“;
//   - L. Konrádová, Výrazy s proměnnou za pomoci algebraických dlaždic, DP PedF UK 2020 (vedoucí
//     N. Vondrová): dlaždice x² (čtverec o straně x), x (obdélník 1 × x), 1 (čtverec o straně 1),
//     zelená kladné a červená záporné, „dva stejné tvary s různými barvami … se vynulují“;
//     (x² + 2x − 3) + (2x² − 3x + 5) = 3x² − x + 2; „Odečíst mnohočlen znamená přičíst opačný
//     mnohočlen“: (2x² − x + 4) − (x² − 2x + 2) = (2x² − x + 4) + (−x² + 2x − 2) = x² + x + 2;
//     násobení jako obdélník, jehož strany jsou násobené výrazy: (x + 2)·(x − 1) = x² − x + 2x − 2
//     = x² + x − 2; dělení opačně, známý obsah a jedna strana: (2x² + 6x) : 2x = x + 3;
//     chyby podle Hejného (1990): 6(x + 2) = 6x + 14 (numerická), 12 − (5 + x) = 12 − 5 + x
//     (úkonová, minus před závorkou), (4 + b)² = 4² + b²; ze žákovské práce (2a + 4)(3a − 5);
//   - G. Kuchaříková, Výuka algebraických výrazů pomocí algebraických dlaždic, DP PedF UK 2022
//     (vedoucí N. Vondrová): odčítání „přepsat na přičítání opačného členu“, „stejný počet … zelených
//     a červených dlaždic … se tzv. vyruší“, násobení v tabulce, kde záporný činitel „převrátí“ barvu
//     sloupce nebo řádku; žák o podobných členech: „To X nebo X² je vlastně jednotka … když sčítáte
//     centimetry a centimetry“; chyby (Hejný): 3 · (X + 2) = 3X + 5, 1 + 2X − 3X + 4 = 1X + 5,
//     chyba velkého skoku 3 · (4 + X) − 2X + 8 · (X + 2) = 20 + 7X (správně 9X + 28);
//   - V. Bílek, Žákovské obtíže a chyby při úpravách algebraických výrazů, DP PedF UK 2015: TIMSS
//     M04-07 (Rendl, Vondrová 2014), „Nečastější nesprávné odpovědi odpovídají tomu, že žák nezměnil
//     znaménko u některého členu druhého dvojčlenu.“; M10-08: obsah obdélníku, „Žáci nechápou výraz
//     v závorce jako jeden celek.“; učebnice Herman a kol.: dělení mnohočlenu jednočlenem přes zlomek,
//     důraz na podmínky, kdy má výraz smysl;
//   - RVP ZV 2025, MAT-MAT-005-ZV9-017, Splněno: „Násobí mnohočlen jednočlenem i mnohočlenem.“,
//     „Dělí mnohočlen jednočlenem.“, „Určí hodnotu a zjednoduší mocninné výrazy, použije k tomu
//     pravidla pro umocňování.“; ilustrativní úlohy 2x(3x + 4) a (3x + 4y)(2x + 5y);
//   - Wikipedie (en), Algebra tile: (2x + 1)(x + 2) = 2x² + 5x + 2 jako obdélník (area model);
//     Wikipedie (cs), Polynom: násobení „každý člen jednoho polynomu každým členem druhého“;
//   - VŠCHT Praha, Připrav se – Matematika, Úpravy výrazů: mnohočleny (řešení):
//     (x − y + z)(2x + 3y − 4z) = 2x² − 3y² − 4z² + xy − 2xz + 7yz,
//     (2 − y)(2 − x)(2 − z) = 8 − 4x − 4y − 4z + 2xy + 2yz + 2zx − xyz;
//   - pravidla pro mocniny jsou stejná jako v tématu 2.14 (mocniny-deseti.ts, tam s jeho zdroji).
// Výsledky testy porovnávají s příklady ze zdrojů (mnohocleny.test.ts).

import { zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, hodnotaPostup, prectiVyraz, promenne, retezV, rovnajiSe, texV, type UzelV } from './vyrazy.ts';
import type { Q } from './racionalni.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaM extends Error {}

const $ = (t: string) => `$${t}$`;
/** Největší povolený mocnitel v zápisu (výsledky pravidel pro mocniny bývají větší než 6). */
export const MAX_MOCNITEL = 60;

// ---------------------------------------------------------------------------
// Zlomky (koeficienty)

const zSoucet = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j + b.c * a.j, a.j * b.j));
const zSoucin = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.c, a.j * b.j));
function zPodil(a: Zlomek, b: Zlomek): Zlomek {
  if (b.c === 0) throw new ChybaM('Nulou dělit nelze.');
  return zkrat(zl(a.c * b.j * Math.sign(b.c), a.j * Math.abs(b.c)));
}
const zNeg = (a: Zlomek) => zl(-a.c, a.j);
const zAbs = (a: Zlomek) => zl(Math.abs(a.c), a.j);

// ---------------------------------------------------------------------------
// Jednočlen a mnohočlen

/** Mocnitele proměnných v jednočlenu, např. { a: 2, b: 1 } je a²b. */
export type Exp = Record<string, number>;
/** Jednočlen: koeficient a proměnné s mocniteli. */
export interface Clen {
  k: Zlomek;
  e: Exp;
}
/** Mnohočlen v základním tvaru: podobné členy sečtené, bez nulových členů, seřazený. */
export type Mn = Clen[];

export const klic = (e: Exp) =>
  Object.keys(e)
    .sort()
    .map((v) => `${v}${e[v]}`)
    .join('');
const stupenClenu = (e: Exp) => Object.values(e).reduce((s, n) => s + n, 0);

/**
 * Pořadí členů podle mocnin první proměnné (podle abecedy), pak druhé atd.: x², xy, x, y², y, 1.
 * U jedné proměnné je to od nejvyšší mocniny (3x² − x + 2), u více proměnných jako v učebnicích
 * (20a³b³ − 15a²b⁵, 6x² + 23xy + 20y²).
 */
function poradiClenu(a: Exp, b: Exp): number {
  for (const v of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) {
    const r = (b[v] ?? 0) - (a[v] ?? 0);
    if (r) return r;
  }
  return 0;
}

/** Sečte podobné členy, vynechá nulové a seřadí. */
export function normuj(cl: Clen[]): Mn {
  const m = new Map<string, Clen>();
  for (const c of cl) {
    const k = klic(c.e);
    const x = m.get(k);
    m.set(k, x ? { k: zSoucet(x.k, c.k), e: x.e } : { k: zkrat(c.k), e: { ...c.e } });
  }
  return [...m.values()].filter((c) => c.k.c !== 0).sort((a, b) => poradiClenu(a.e, b.e));
}

export function krat1(a: Clen, b: Clen): Clen {
  const e = { ...a.e };
  for (const [v, n] of Object.entries(b.e)) e[v] = (e[v] ?? 0) + n;
  if (Object.values(e).some((n) => n > 60)) throw new ChybaM('Mocnitel vychází příliš velký.');
  return { k: zSoucin(a.k, b.k), e };
}

function deleno1(a: Clen, b: Clen): Clen {
  if (b.k.c === 0) throw new ChybaM('Nulou dělit nelze.');
  const e = { ...a.e };
  for (const [v, n] of Object.entries(b.e)) {
    const r = (e[v] ?? 0) - n;
    if (r < 0) throw new ChybaM(`Jednočlen ${texClen(a)} nejde jednočlenem ${texClen(b)} vydělit tak, aby vyšel jednočlen: proměnná ${v} by zůstala ve jmenovateli. Takový podíl je lomený výraz (téma 2.56).`);
    if (r === 0) delete e[v];
    else e[v] = r;
  }
  return { k: zPodil(a.k, b.k), e };
}

export const soucetMn = (a: Mn, b: Mn): Mn => normuj([...a, ...b]);
export const opacnyMn = (a: Mn): Mn => a.map((c) => ({ k: zNeg(c.k), e: c.e }));
export const kratMn = (a: Mn, b: Mn): Mn => normuj(a.flatMap((x) => b.map((y) => krat1(x, y))));
function mocninaMn(a: Mn, n: number): Mn {
  let r: Mn = [{ k: zl(1), e: {} }];
  for (let i = 0; i < n; i++) r = kratMn(r, a);
  return r;
}
function delenoMn(a: Mn, d: Mn): Mn {
  if (!d.length) throw new ChybaM('Nulou dělit nelze.');
  if (d.length !== 1) throw new ChybaM('Dělit umím jen jednočlenem, třeba (6x^2 - 4x) : 2x.');
  return normuj(a.map((c) => deleno1(c, d[0])));
}

/** Mnohočlen ze stromu výrazu (přesně). Dělit lze jen jednočlenem a beze zbytku proměnných. */
export function mnZUzlu(u: UzelV): Mn {
  switch (u.t) {
    case 'c':
      return normuj([{ k: u.q.h, e: {} }]);
    case 'p':
      return [{ k: zl(1), e: { [u.jmeno]: 1 } }];
    case 'z':
      return mnZUzlu(u.v);
    case 'neg':
      return opacnyMn(mnZUzlu(u.v));
    case 'pow':
      return mocninaMn(mnZUzlu(u.a), u.n);
    case 'frac':
      return delenoMn(mnZUzlu(u.c), mnZUzlu(u.j));
    case 'o': {
      const a = mnZUzlu(u.a);
      const b = mnZUzlu(u.b);
      if (u.op === '+') return soucetMn(a, b);
      if (u.op === '-') return soucetMn(a, opacnyMn(b));
      if (u.op === '·') return kratMn(a, b);
      return delenoMn(a, b);
    }
  }
}

export const prectiMn = (s: string): UzelV => prectiVyraz(s, { maxMocnitel: MAX_MOCNITEL, delitelJednoclen: true });
/** Mnohočlen ze zápisu, např. „(x + 2)(x - 1)“. */
export const mn = (s: string): Mn => mnZUzlu(prectiMn(s));

export const rovnaMn = (a: Mn, b: Mn) => a.length === b.length && a.every((c, i) => klic(c.e) === klic(b[i].e) && c.k.c * b[i].k.j === b[i].k.c * c.k.j);

/** Stupeň mnohočlenu: nejvyšší stupeň jeho členů (součet mocnitelů). */
export const stupenMn = (m: Mn) => Math.max(0, ...m.map((c) => stupenClenu(c.e)));

// ---------------------------------------------------------------------------
// Zápis (strom pro texV z knihovny výrazů, aby zápis vypadal všude stejně)

const qZ = (z: Zlomek): Q => ({ h: z, zapis: z.j === 1 ? 'cele' : 'zlomek' });

/** Jednočlen jako strom: 3x², −a²b, ½x. Záporný jednočlen je opačné číslo (v součinu se závorkuje). */
export function clenUzel(c: Clen): UzelV {
  const abs = zAbs(c.k);
  const vars = Object.keys(c.e).sort();
  let u: UzelV | null = abs.c === 1 && abs.j === 1 && vars.length ? null : { t: 'c', q: qZ(abs) };
  for (const v of vars) {
    const f: UzelV = c.e[v] === 1 ? { t: 'p', jmeno: v } : { t: 'pow', a: { t: 'p', jmeno: v }, n: c.e[v] };
    u = u ? { t: 'o', op: '·', a: u, b: f, impl: true } : f;
  }
  return c.k.c < 0 ? { t: 'neg', v: u! } : u!;
}

/** Člen součtu se znaménkem: zn = −1 znamená „− u“. */
export interface Cast {
  zn: 1 | -1;
  u: UzelV;
}

/** Součet ze členů se znaménky. */
export function slozSoucet(casti: Cast[]): UzelV {
  if (!casti.length) return { t: 'c', q: qZ(zl(0)) };
  let acc: UzelV | null = null;
  for (const c of casti) {
    if (!acc) {
      if (c.zn > 0) acc = c.u;
      else if (c.u.t === 'c') acc = { t: 'c', q: { ...c.u.q, h: zNeg(c.u.q.h) } };
      else acc = { t: 'neg', v: c.u };
    } else acc = { t: 'o', op: c.zn > 0 ? '+' : '-', a: acc, b: c.u };
  }
  return acc!;
}

export const castClenu = (c: Clen): Cast => ({ zn: c.k.c < 0 ? -1 : 1, u: clenUzel({ k: zAbs(c.k), e: c.e }) });
export const mnUzel = (m: Mn): UzelV => slozSoucet(m.map(castClenu));
export const texMn = (m: Mn) => texV(mnUzel(m));
export const texClen = (c: Clen) => texV(clenUzel(c));

/** Rozloží výraz na členy součtu se znaménky (závorky nechá být). */
export function rozloz(u: UzelV, zn: 1 | -1 = 1, out: Cast[] = []): Cast[] {
  if (u.t === 'o' && (u.op === '+' || u.op === '-')) {
    rozloz(u.a, zn, out);
    rozloz(u.b, u.op === '+' ? zn : ((-zn) as 1 | -1), out);
  } else if (u.t === 'neg') out.push({ zn: (-zn) as 1 | -1, u: u.v });
  else if (u.t === 'c' && u.q.h.c < 0) out.push({ zn: (-zn) as 1 | -1, u: { t: 'c', q: { ...u.q, h: zNeg(u.q.h) } } });
  else out.push({ zn, u });
  return out;
}

/** Obsahuje výraz někde součet nebo rozdíl (tedy závorku, kterou je třeba upravit)? */
export function obsahujeSoucet(u: UzelV): boolean {
  switch (u.t) {
    case 'c':
    case 'p':
      return false;
    case 'z':
    case 'neg':
      return obsahujeSoucet(u.v);
    case 'pow':
      return obsahujeSoucet(u.a);
    case 'frac':
      return obsahujeSoucet(u.c) || obsahujeSoucet(u.j);
    case 'o':
      return u.op === '+' || u.op === '-' || obsahujeSoucet(u.a) || obsahujeSoucet(u.b);
  }
}

/**
 * Je člen už upravený? Číslo, nebo číslo (nanejvýš jedno, vpředu) krát proměnné, každá jen jednou.
 * prisne: násobení jen bez znaménka (3x, ne 3 · x) a proměnné podle abecedy, jak je píše postup.
 */
export function jeHotovyClen(u: UzelV, prisne = true): boolean {
  if (u.t === 'c') return true;
  if (!prisne && u.t === 'frac') return jeHotovyClen(u.c, false) && u.j.t === 'c' && u.j.q.h.c > 0;
  const f: UzelV[] = [];
  const projdi = (x: UzelV): boolean => {
    if (x.t === 'o' && x.op === '·') {
      if (prisne && !x.impl) return false;
      return projdi(x.a) && projdi(x.b);
    }
    f.push(x);
    return true;
  };
  if (!projdi(u)) return false;
  const vars: string[] = [];
  for (let i = 0; i < f.length; i++) {
    const x = f[i];
    if (x.t === 'c') {
      if (i > 0 || x.q.h.c <= 0 || (prisne && x.q.h.c === 1 && x.q.h.j === 1 && f.length > 1)) return false;
    } else if (x.t === 'p') vars.push(x.jmeno);
    else if (x.t === 'pow' && x.a.t === 'p') vars.push(x.a.jmeno);
    else return false;
  }
  if (new Set(vars).size !== vars.length) return false;
  if (prisne && vars.join('') !== [...vars].sort().join('')) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Operace s jednočleny (pravidla pro mocniny) s popisem

/** Mocnitele zapsané v LaTeXu: „a^{2 + 1} = a^{3}“ apod. */
const texMoc = (v: string, n: number) => (n === 1 ? v : `${v}^{${n}}`);

/** Umocnění jednočlenu: (−2a²b)³ = (−2)³ · (a²)³ · b³ = −8a⁶b³. */
function mocninaJednoclenu(zaklad: Clen, n: number): { mezikrok: string; vysl: Clen; popis: string[] } {
  const cinitele: string[] = [];
  const popis: string[] = [];
  const k = zaklad.k;
  if (!(k.c === 1 && k.j === 1)) {
    const kt = texV({ t: 'c', q: qZ(k) });
    cinitele.push(k.c < 0 || k.j !== 1 ? `\\left(${kt}\\right)^{${n}}` : `${kt}^{${n}}`);
  }
  for (const v of Object.keys(zaklad.e).sort()) {
    const m = zaklad.e[v];
    if (m === 1) cinitele.push(`${v}^{${n}}`);
    else {
      cinitele.push(`(${v}^{${m}})^{${n}}`);
      popis.push(`(${v}^{${m}})^{${n}} = ${v}^{${m} \\cdot ${n}} = ${texMoc(v, m * n)}`);
    }
  }
  const vysl = mnZUzlu({ t: 'pow', a: { t: 'z', druh: '(', v: clenUzel(zaklad) }, n })[0];
  if (!(k.c === 1 && k.j === 1)) popis.unshift(`${cinitele[0]} = ${texV({ t: 'c', q: qZ(vysl.k) })}`);
  const vs = Object.keys(zaklad.e);
  if (cinitele.length === 1 && vs.length === 1 && zaklad.e[vs[0]] > 1) {
    // mocnina mocniny: (b³)³ = b^{3 · 3}
    return { mezikrok: `${vs[0]}^{${zaklad.e[vs[0]]} \\cdot ${n}}`, vysl, popis: [] };
  }
  return { mezikrok: cinitele.join(' \\cdot '), vysl, popis };
}

interface DetailJ {
  kroky: Krok[];
  vysl: Clen | null;
  /** jednořádkový popis pro výpis v delším příkladu */
  radek: string;
  deleni: boolean;
  mocnina: boolean;
  podminky: string[];
}

/** Je v součinu bez znaménka závorka (2x(−3x))? Pak se násobí jako dva jednočleny. */
const maZavorku = (x: UzelV): boolean => x.t === 'z' || (x.t === 'pow' && x.a.t === 'z') || (x.t === 'o' && x.op === '·' && !!x.impl && (maZavorku(x.a) || maZavorku(x.b)));

/** Činitelé řetězu násobení a dělení jednočlenů: 2a² · 3a : 4a³ → [{·, 2a²}, {·, 3a}, {:, 4a³}]. */
function retezJ(u: UzelV, op: '·' | ':' = '·', out: { op: '·' | ':'; u: UzelV }[] = []) {
  if (u.t === 'o' && (u.op === ':' || (u.op === '·' && (!u.impl || maZavorku(u))))) {
    retezJ(u.a, op, out);
    retezJ(u.b, u.op === ':' ? ':' : '·', out);
  } else if (u.t === 'frac') {
    retezJ(u.c, op, out);
    retezJ(u.j, ':', out);
  } else out.push({ op, u });
  return out;
}

/** Popis násobení (nebo dělení) dvou jednočlenů: koeficienty zvlášť, mocniny se stejným základem zvlášť. */
function dvaJednoclenyPopis(a: Clen, op: '·' | ':', b: Clen): string[] {
  const out: string[] = [];
  const ka = texV({ t: 'c', q: qZ(a.k) });
  const kb = texV({ t: 'c', q: qZ(b.k) });
  const zav = (t: string) => (t.startsWith('-') ? `(${t})` : t);
  const jedna = (k: Zlomek) => k.c === 1 && k.j === 1;
  if (!jedna(a.k) && !jedna(b.k)) {
    const v = op === '·' ? zSoucin(a.k, b.k) : zPodil(a.k, b.k);
    out.push(`${zav(ka)} ${op === '·' ? '\\cdot' : ':'} ${zav(kb)} = ${texV({ t: 'c', q: qZ(v) })}`);
  }
  for (const v of [...new Set([...Object.keys(a.e), ...Object.keys(b.e)])].sort()) {
    const m = a.e[v] ?? 0;
    const n = b.e[v] ?? 0;
    if (!m || !n) continue;
    if (op === '·') out.push(`${texMoc(v, m)} \\cdot ${texMoc(v, n)} = ${v}^{${m} + ${n}} = ${texMoc(v, m + n)}`);
    else out.push(m === n ? `\\frac{${texMoc(v, m)}}{${texMoc(v, n)}} = 1` : `\\frac{${texMoc(v, m)}}{${texMoc(v, n)}} = ${v}^{${m} - ${n}} = ${texMoc(v, m - n)}`);
  }
  return out;
}

const souhrn = (casti: string[]) => casti.map((t) => $(t)).join(', ');

/** Výpočet výrazu bez součtů (násobení, dělení a mocniny jednočlenů) krok za krokem. */
function jednoclenPostup(u0: UzelV): DetailJ {
  const kroky: Krok[] = [];
  const podminky = new Set<string>();
  let deleni = false;
  let mocnina = false;
  // 1. mocniny jednočlenů, které ještě nejsou hotové (mocnina součinu, mocnina mocniny)
  const mocniny: string[] = [];
  const nahradMocniny = (x: UzelV): UzelV => {
    switch (x.t) {
      case 'pow': {
        const a = x.a.t === 'z' ? x.a.v : x.a;
        if (a.t === 'p') return x;
        const zaklad = mnZUzlu(a);
        if (zaklad.length !== 1) return x;
        const r = mocninaJednoclenu(zaklad[0], x.n);
        mocnina = true;
        mocniny.push(`${texV(x)} = ${r.mezikrok} = ${texClen(r.vysl)}`);
        const c = clenUzel(r.vysl);
        return c.t === 'neg' ? { t: 'z', druh: '(', v: c } : c;
      }
      case 'z':
        return { ...x, v: nahradMocniny(x.v) };
      case 'neg':
        return { ...x, v: nahradMocniny(x.v) };
      case 'frac':
        return { ...x, c: nahradMocniny(x.c), j: nahradMocniny(x.j) };
      case 'o':
        return { ...x, a: nahradMocniny(x.a), b: nahradMocniny(x.b) };
      default:
        return x;
    }
  };
  let u = nahradMocniny(u0);
  if (mocniny.length) {
    const r1 = mocniny.length === 1 && texV(u0) === mocniny[0].split(' = ')[0];
    const jenMocMoc = mocniny.every((m) => /^\\left\([a-z]\^\{\d+\}\\right\)\^\{\d+\} = /.test(m));
    const mocMoc = mocniny.some((m) => /\)\^\{\d+\}|[a-z]\^\{\d+ \\cdot \d+\}/.test(m.split(' = ').slice(1).join(' = ')));
    kroky.push({
      popis: `${jenMocMoc ? 'Umocni mocninu: mocnitele vynásob, protože $(a^m)^n = a^{m \\cdot n}$.' : `Umocni jednočlen: umocni každého činitele zvlášť${mocMoc ? ', a u mocniny mocniny mocnitele vynásob' : ''}.`}${r1 ? '' : ` ${souhrn(mocniny)}.`}`,
      latex: r1 ? mocniny[0] : `${texV(u0)} = ${texV(u)}`,
    });
  }
  // 2. řetěz násobení a dělení, zleva doprava
  const neg = u.t === 'neg';
  if (neg) u = (u as { v: UzelV }).v;
  const ret = retezJ(u).map((x) => ({ op: x.op, c: mnZUzlu(x.u) }));
  if (ret.some((x) => x.op === ':' && !x.c.length)) throw new ChybaM('Nulou dělit nelze.');
  const clen = (m: Mn): Clen => m[0] ?? { k: zl(0), e: {} };
  let acc = clen(ret[0].c);
  const vsechnoKrat = ret.every((x, i) => i === 0 || x.op === '·');
  if (ret.length > 1 && vsechnoKrat) {
    const vysl = ret.slice(1).reduce((s, x) => krat1(s, clen(x.c)), acc);
    // koeficienty k sobě, mocniny se stejným základem k sobě
    const cin: string[] = [];
    const koef = ret.map((x) => clen(x.c).k).filter((k) => !(k.c === 1 && k.j === 1));
    for (const k of koef) cin.push(k.c < 0 ? `(${texV({ t: 'c', q: qZ(k) })})` : texV({ t: 'c', q: qZ(k) }));
    const vs = [...new Set(ret.flatMap((x) => Object.keys(clen(x.c).e)))].sort();
    const det: string[] = [];
    for (const v of vs) {
      const ms = ret.map((x) => clen(x.c).e[v]).filter((n): n is number => !!n);
      for (const m of ms) cin.push(texMoc(v, m));
      if (ms.length > 1) det.push(`${ms.map((m) => texMoc(v, m)).join(' \\cdot ')} = ${v}^{${ms.join(' + ')}} = ${texMoc(v, ms.reduce((s, m) => s + m, 0))}`);
    }
    const kt = koef.length > 1 ? `${koef.map((k) => (k.c < 0 ? `(${texV({ t: 'c', q: qZ(k) })})` : texV({ t: 'c', q: qZ(k) }))).join(' \\cdot ')} = ${texV({ t: 'c', q: qZ(vysl.k) })}` : '';
    const mezi = cin.join(' \\cdot ') || '1';
    const pravidlo = '$a^m \\cdot a^n = a^{m+n}$';
    kroky.push({
      popis: `${koef.length ? `Násob zvlášť koeficienty a zvlášť mocniny se stejným základem (u nich mocnitele sečti, protože ${pravidlo}).` : `Mocniny se stejným základem vynásobíš tak, že mocnitele sečteš: ${pravidlo}.`}${[kt, ...det].filter(Boolean).length ? ` ${souhrn([kt, ...det].filter(Boolean))}.` : ''}`,
      latex: mezi === texV(u) ? `${texV(u)} = ${texClen(vysl)}` : `${texV(u)} = ${mezi} = ${texClen(vysl)}`,
    });
    acc = vysl;
  } else if (ret.length > 1) {
    // zleva doprava po dvou
    for (let i = 1; i < ret.length; i++) {
      const b = clen(ret[i].c);
      const op = ret[i].op;
      if (op === ':') {
        deleni = true;
        for (const v of Object.keys(b.e)) podminky.add(v);
      }
      const vysl = op === '·' ? krat1(acc, b) : deleno1(acc, b);
      const det = dvaJednoclenyPopis(acc, op, b);
      const zap = op === '·' ? `${texClen(acc)} \\cdot ${texV(zavorkujClen(b))}` : `\\frac{${texClen(acc)}}{${texClen(b)}}`;
      kroky.push({
        popis:
          op === '·'
            ? `Vynásob jednočleny: koeficienty vynásob, u mocnin se stejným základem mocnitele sečti. ${souhrn(det)}.`
            : `Vyděl jednočleny: koeficienty vyděl, u mocnin se stejným základem mocnitele odečti ($a^m : a^n = a^{m-n}$). ${souhrn(det)}.`,
        latex: `${zap} = ${texClen(vysl)}`,
      });
      acc = vysl;
    }
  }
  const vysl = neg ? { k: zNeg(acc.k), e: acc.e } : acc;
  if (neg && kroky.length) kroky.push({ popis: 'Nezapomeň na minus před celým výrazem:', latex: `${texV(u0)} = ${texClen(vysl)}` });
  const nula = vysl.k.c === 0;
  return {
    kroky,
    vysl: nula ? null : vysl,
    radek: `${texV(u0)} = ${nula ? '0' : texClen(vysl)}`,
    deleni,
    mocnina,
    podminky: [...podminky].sort(),
  };
}

/** Záporný jednočlen jako první činitel součinu: v součtu se bude závorkovat sám (texV). */
const zavorkujClenNaZacatku = (c: Clen): UzelV => clenUzel(c);

/** Záporný jednočlen jako činitel v závorce: 2x · (−3x). */
function zavorkujClen(c: Clen): UzelV {
  const u = clenUzel(c);
  return u.t === 'neg' ? { t: 'z', druh: '(', v: u } : u;
}

// ---------------------------------------------------------------------------
// Úprava výrazu po průchodech: závorky, roznásobení, dělení, pak podobné členy

interface Info {
  plus: number;
  minus: number;
  /** jednočlen krát mnohočlen: „3(x + 4) = 3x + 12“ */
  roznasob: string[];
  /** mnohočlen krát mnohočlen */
  roznasobMn: string[];
  /** výpočty s jednočleny */
  jednoclen: string[];
  jednoclenDeleni: boolean;
  jednoclenMocnina: boolean;
  /** mnohočlen děleno jednočlenem */
  deleni: string[];
  delitel: string[];
  /** mocnina mnohočlenu přepsaná na součin */
  mocnina: string[];
  podminky: Set<string>;
  /** mezikrok pro výraz z jediné operace (každý člen s každým) */
  mezikrok?: string;
}

const noveInfo = (): Info => ({ plus: 0, minus: 0, roznasob: [], roznasobMn: [], jednoclen: [], jednoclenDeleni: false, jednoclenMocnina: false, deleni: [], delitel: [], mocnina: [], podminky: new Set() });

/** Je závorka hotová k odstranění (uvnitř jen upravené členy)? */
const plochaZavorka = (u: UzelV) => u.t === 'z' && rozloz(u.v).every((c) => jeHotovyClen(c.u));
/** Činitel, se kterým se dá násobit: jednočlen bez součtu, nebo závorka s upravenými členy. */
const pripraveny = (u: UzelV) => !obsahujeSoucet(u) || plochaZavorka(u);

export function cinitele(u: UzelV, out: UzelV[] = []): UzelV[] {
  if (u.t === 'o' && u.op === '·') {
    cinitele(u.a, out);
    cinitele(u.b, out);
  } else out.push(u);
  return out;
}

/** Členy mnohočlenu v závorce nebo součtu jako jednočleny (se znaménkem, neupravené jen přečtené). */
function clenyZavorky(u: UzelV): Clen[] {
  return rozloz(u.t === 'z' ? u.v : u).map((c) => {
    const m = mnZUzlu(c.u)[0] ?? { k: zl(0), e: {} };
    return c.zn < 0 ? { k: zNeg(m.k), e: m.e } : m;
  });
}

const casti = (cl: Clen[]): Cast[] => cl.map((c) => (c.k.c === 0 ? { zn: 1, u: { t: 'c', q: qZ(zl(0)) } } : castClenu(c)));
const texClenu = (cl: Clen[]) => texV(slozSoucet(casti(cl)));

function pruchod(u: UzelV, info: Info, jediny: boolean): UzelV {
  const cs = rozloz(u);
  const jen = jediny && cs.length === 1;
  return slozSoucet(cs.flatMap((c) => upravCast(c, info, jen)));
}

function upravCast(c: Cast, info: Info, jediny: boolean): Cast[] {
  const u = c.u;
  if (jeHotovyClen(u)) return [c];
  // výraz bez součtů: násobení, dělení a mocniny jednočlenů
  if (!obsahujeSoucet(u)) {
    const d = jednoclenPostup(u);
    info.jednoclen.push(d.radek);
    if (d.deleni) info.jednoclenDeleni = true;
    if (d.mocnina) info.jednoclenMocnina = true;
    d.podminky.forEach((p) => info.podminky.add(p));
    if (!d.vysl) return [{ zn: 1, u: { t: 'c', q: qZ(zl(0)) } }];
    const x = castClenu(d.vysl);
    return [{ zn: (x.zn * c.zn) as 1 | -1, u: x.u }];
  }
  // závorka
  if (u.t === 'z') {
    if (plochaZavorka(u)) {
      if (c.zn < 0) info.minus++;
      else info.plus++;
      return rozloz(u.v).map((x) => ({ zn: (x.zn * c.zn) as 1 | -1, u: x.u }));
    }
    return [{ zn: c.zn, u: { t: 'z', druh: u.druh, v: pruchod(u.v, info, false) } }];
  }
  // mocnina mnohočlenu: součin stejných činitelů
  if (u.t === 'pow') {
    if (plochaZavorka(u.a)) {
      let s: UzelV = u.a;
      for (let i = 1; i < u.n; i++) s = { t: 'o', op: '·', a: s, b: u.a, impl: true };
      info.mocnina.push(`${texV(u)} = ${texV(s)}`);
      return [{ zn: c.zn, u: s }];
    }
    return [{ zn: c.zn, u: { ...u, a: upravCinitel(u.a, info) } }];
  }
  // dělení jednočlenem
  if ((u.t === 'o' && u.op === ':') || u.t === 'frac') {
    const D = u.t === 'frac' ? u.c : u.a;
    const d = u.t === 'frac' ? u.j : u.b;
    if (obsahujeSoucet(d)) throw new ChybaM('Dělit umím jen jednočlenem, třeba (6x^2 - 4x) : 2x. Dělení mnohočlenem se učí později.');
    const dm = mnZUzlu(d);
    if (!dm.length) throw new ChybaM('Nulou dělit nelze.');
    const Dplochy = D.t === 'z' ? plochaZavorka(D) : rozloz(D).every((x) => jeHotovyClen(x.u));
    if (!Dplochy) return [{ zn: c.zn, u: u.t === 'frac' ? { ...u, c: pruchod(u.c, info, false) } : { ...u, a: upravCinitel(u.a, info) } }];
    const cl = clenyZavorky(D);
    const vysl = cl.map((x) => deleno1(x, dm[0]));
    const dt = texClen(dm[0]);
    const mezi = slozSoucet(cl.map((x) => ({ zn: x.k.c < 0 ? -1 : 1, u: { t: 'frac', c: clenUzel({ k: zAbs(x.k), e: x.e }), j: clenUzel(dm[0]) } })));
    info.deleni.push(`${texV(u)} = ${texV(mezi)} = ${texClenu(vysl)}`);
    if (!info.delitel.includes(dt)) info.delitel.push(dt);
    for (const v of Object.keys(dm[0].e)) info.podminky.add(v);
    if (jediny) info.mezikrok = texV(mezi);
    return casti(vysl.map((x) => (c.zn < 0 ? { k: zNeg(x.k), e: x.e } : x)));
  }
  // součin
  const fs = cinitele(u);
  if (!fs.every(pripraveny)) return [{ zn: c.zn, u: slozSoucin(fs.map((f) => (pripraveny(f) ? f : upravCinitel(f, info)))) }];
  const soucty = fs.filter((f) => obsahujeSoucet(f));
  const jedn = fs.filter((f) => !obsahujeSoucet(f));
  const M: Clen = jedn.reduce((s, f) => krat1(s, mnZUzlu(f)[0] ?? { k: zl(0), e: {} }), { k: zl(1), e: {} } as Clen);
  if (soucty.length === 1) {
    // jednočlen krát mnohočlen: každý člen v závorce (i se znaménkem minus před součinem)
    const Mz: Clen = c.zn < 0 ? { k: zNeg(M.k), e: M.e } : M;
    const cl = clenyZavorky(soucty[0]);
    const vysl = cl.map((x) => krat1(Mz, x));
    const zaJednoclenem = fs.indexOf(soucty[0]) === 0;
    const mezi = slozSoucet(cl.map((x) => ({ zn: 1, u: zaJednoclenem ? { t: 'o', op: '·', a: zavorkujClenNaZacatku(x), b: zavorkujClen(Mz) } : { t: 'o', op: '·', a: clenUzel(Mz), b: zavorkujClen(x) } })));
    const zapis = c.zn < 0 ? `-${texV(u)}` : texV(u);
    info.roznasob.push(`${zapis} = ${texClenu(vysl)}`);
    if (jediny) info.mezikrok = texV(mezi);
    return casti(vysl);
  }
  // mnohočlen krát mnohočlen: první dva mnohočleny, každý člen s každým
  const [A, B] = soucty;
  const ca = clenyZavorky(A);
  const cb = clenyZavorky(B);
  const soucin: Clen[] = [];
  const mezi: Cast[] = [];
  for (const x of ca) {
    for (const y of cb) {
      soucin.push(krat1(x, y));
      mezi.push({ zn: 1, u: { t: 'o', op: '·', a: zavorkujClen(x), b: zavorkujClen(y) } });
    }
  }
  const zap = texV({ t: 'o', op: '·', a: A, b: B, impl: true });
  info.roznasobMn.push(`${zap} = ${texClenu(soucin)}`);
  const zbytek = [...jedn, ...soucty.slice(2)];
  if (jediny && !zbytek.length && c.zn > 0) {
    info.mezikrok = texV(slozSoucet(mezi));
    return casti(c.zn < 0 ? soucin.map((x) => ({ k: zNeg(x.k), e: x.e })) : soucin);
  }
  const z: UzelV = { t: 'z', druh: '(', v: slozSoucet(casti(soucin)) };
  if (!zbytek.length) {
    if (c.zn > 0) return casti(soucin);
    return [{ zn: c.zn, u: z }];
  }
  return [{ zn: c.zn, u: slozSoucin([...jedn, z, ...soucty.slice(2)]) }];
}

function slozSoucin(fs: UzelV[]): UzelV {
  return fs.reduce((a, b) => ({ t: 'o', op: '·', a, b, impl: b.t === 'z' || b.t === 'p' || b.t === 'pow' }) as UzelV);
}

function upravCinitel(f: UzelV, info: Info): UzelV {
  if (f.t === 'z') return { t: 'z', druh: f.druh, v: pruchod(f.v, info, false) };
  return pruchod(f, info, false);
}

function popisPruchodu(info: Info, jediny: boolean): string {
  const vety: string[] = [];
  if (info.mocnina.length) vety.push(`Mocnina je součin stejných činitelů: ${souhrn(info.mocnina)}.`);
  if (info.jednoclen.length) {
    const co = info.jednoclenMocnina ? 'Umocni a vynásob jednočleny' : info.jednoclenDeleni ? 'Vyděl jednočleny' : 'Vynásob jednočleny';
    vety.push(`${co}: koeficienty zvlášť, mocniny se stejným základem zvlášť (při násobení mocnitele sečti${info.jednoclenDeleni ? ', při dělení odečti' : ''}). ${souhrn(info.jednoclen)}.`);
  }
  if (info.roznasob.length) {
    vety.push(
      jediny
        ? 'Roznásob závorku: jednočlenem vynásob každý člen v závorce.'
        : `Roznásob ${info.roznasob.length > 1 ? 'závorky' : 'závorku'}: jednočlenem vynásob každý člen v závorce, i se znaménkem před ním. ${souhrn(info.roznasob)}.`,
    );
  }
  if (info.roznasobMn.length) {
    vety.push(
      jediny ? 'Vynásob každý člen prvního mnohočlenu každým členem druhého a součiny sečti.' : `Vynásob mnohočleny: každý člen prvního mnohočlenu každým členem druhého. ${souhrn(info.roznasobMn)}.`,
    );
  }
  if (info.deleni.length) {
    const p = [...info.podminky].sort();
    vety.push(
      `${jediny ? `Vyděl jednočlenem ${$(info.delitel[0])} každý člen mnohočlenu: koeficienty vyděl, u mocnin se stejným základem mocnitele odečti.` : `Vyděl jednočlenem každý člen mnohočlenu. ${souhrn(info.deleni)}.`}${p.length ? ` Nulou dělit nelze, a tak musí být ${p.map((v) => $(`${v} \\neq 0`)).join(' a ')}.` : ''}`,
    );
  }
  if (info.minus || info.plus) {
    if (info.minus && info.plus) vety.push('Odstraň závorky. Když je před závorkou +, členy jen opiš. Když je před závorkou −, odečítáš celý mnohočlen: přičti opačný mnohočlen, tedy změň znaménko u každého členu v závorce.');
    else if (info.minus) vety.push(`Odstraň ${info.minus > 1 ? 'závorky se znaménkem minus' : 'závorku se znaménkem minus'} před sebou. Odečíst mnohočlen znamená přičíst opačný mnohočlen: změň znaménko u každého členu v závorce.`);
    else vety.push(`Odstraň ${info.plus > 1 ? 'závorky' : 'závorku'}: před ${info.plus > 1 ? 'nimi' : 'ní'} je +, a tak členy jen opiš.`);
  }
  return vety.join(' ');
}

export interface ReseniM extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  vysl: Mn;
  vysTex: string;
  /** proměnné, které nesmějí být nula (dělení) */
  podminky: string[];
}

/** Sečtení podobných členů na konci úpravy. */
function podobneKroky(u: UzelV): Krok[] {
  const cs = rozloz(u);
  const cl = cs.map((c) => {
    const m = mnZUzlu(c.u)[0] ?? { k: zl(0), e: {} };
    return { k: c.zn < 0 ? zNeg(m.k) : m.k, e: m.e };
  });
  const skupiny = new Map<string, Clen[]>();
  for (const c of cl) {
    const k = klic(c.e);
    skupiny.set(k, [...(skupiny.get(k) ?? []), c]);
  }
  const serazene = [...skupiny.values()].sort((a, b) => poradiClenu(a[0].e, b[0].e));
  const seskupene = serazene.flat();
  const vysl = normuj(cl);
  const kroky: Krok[] = [];
  const pred = texV(u);
  const podobne = serazene.some((s) => s.length > 1);
  const nula = cl.some((c) => c.k.c === 0);
  if (!podobne && !nula) {
    const t = texMn(vysl);
    if (t !== pred) kroky.push({ popis: 'Podobné členy tu nejsou. Členy zapiš od nejvyšší mocniny:', latex: `${pred} = ${t}` });
    return kroky;
  }
  let akt = pred;
  const sesT = texClenu(seskupene);
  if (sesT !== pred) {
    kroky.push({
      popis: 'Seskup podobné členy, tedy členy se stejnými proměnnými se stejnými mocniteli. Každý člen přesouvej i se znaménkem před ním.',
      latex: `${pred} = ${sesT}`,
    });
    akt = sesT;
  }
  const det = serazene
    .filter((s) => s.length > 1)
    .map((s) => {
      const v = normuj(s);
      return `${texClenu(s)} = ${v.length ? texMn(v) : '0'}`;
    });
  const nuly = serazene.filter((s) => s.length > 1 && !normuj(s).length).length;
  kroky.push({
    popis: `Sečti podobné členy: sečti jejich koeficienty a proměnné s mocniteli opiš. ${souhrn(det)}.${nuly ? ` Členy, které dají dohromady nulu, se odečtou a ve výsledku nebudou${vysl.length ? '' : ', zbude jen 0'}.` : ''}`,
    latex: `${akt} = ${texMn(vysl)}`,
  });
  return kroky;
}

/** Čísla pro zkoušku dosazením: malá, různá, nenulová. */
const ZKOUSKA = [2, 3, -1, 5, 4, -2];

/** Zkouška: zadání i výsledek mají pro zvolená čísla stejnou hodnotu. */
export function zkouskaKrok(u: UzelV, vysl: Mn): Krok | null {
  const pr = [...new Set([...promenne(u), ...vysl.flatMap((c) => Object.keys(c.e))])].sort();
  if (!pr.length || pr.length > 3) return null;
  const h: Record<string, Q> = {};
  pr.forEach((p, i) => (h[p] = qZ(zl(ZKOUSKA[i]))));
  try {
    const a = retezV(u, h);
    const b = retezV(mnUzel(vysl), h);
    if (a.tex.length > 160) {
      return { popis: `Zkouška dosazením: pro ${pr.map((p) => $(`${p} = ${ZKOUSKA[pr.indexOf(p)]}`)).join(' a ')} má zadání hodnotu ${$(a.vysTex)} a výsledek také:`, latex: b.tex };
    }
    return { popis: `Zkouška dosazením: zvol třeba ${pr.map((p) => $(`${p} = ${ZKOUSKA[pr.indexOf(p)]}`)).join(' a ')}. Zadání i výsledek musí mít stejnou hodnotu:`, latex: `\\begin{gathered} ${a.tex} \\\\ ${b.tex} \\end{gathered}` };
  } catch {
    return null;
  }
}

/**
 * Úprava výrazu s mnohočleny: odstraní závorky, roznásobí, vydělí jednočlenem, vynásobí a umocní
 * jednočleny a sečte podobné členy. Každý průchod je jeden krok postupu.
 */
export function upravPostup(zapis: string | UzelV, volby: { zkouska?: boolean } = {}): ReseniM {
  const u0 = typeof zapis === 'string' ? prectiMn(zapis) : zapis;
  const vysl = mnZUzlu(u0);
  const kroky: Krok[] = [];
  const podminky = new Set<string>();
  let u = u0;
  const cs0 = rozloz(u0);
  // výraz jen s jednočleny (násobení, dělení, mocnina): podrobný postup podle pravidel pro mocniny
  if (cs0.length === 1 && !obsahujeSoucet(u0) && !jeHotovyClen(cs0[0].u)) {
    const d = jednoclenPostup(u0);
    kroky.push(...d.kroky);
    d.podminky.forEach((p) => podminky.add(p));
    u = d.vysl ? mnUzel([d.vysl]) : { t: 'c', q: qZ(zl(0)) };
    if (d.podminky.length) kroky.unshift({ popis: `Dělit nulou nelze, a tak musí být ${d.podminky.map((v) => $(`${v} \\neq 0`)).join(' a ')}.` });
  } else {
    for (let i = 0; i < 12; i++) {
      const cs = rozloz(u);
      if (cs.every((c) => jeHotovyClen(c.u))) break;
      const info = noveInfo();
      const jediny = cs.length === 1;
      const novy = pruchod(u, info, jediny);
      info.podminky.forEach((p) => podminky.add(p));
      const pred = texV(u);
      const po = texV(novy);
      kroky.push({ popis: popisPruchodu(info, jediny && !!info.mezikrok), latex: info.mezikrok && jediny ? `${pred} = ${info.mezikrok} = ${po}` : `${pred} = ${po}` });
      u = novy;
    }
  }
  kroky.push(...podobneKroky(u));
  const vysTex = vysl.length ? texMn(vysl) : '0';
  if (!kroky.length) kroky.push({ popis: 'Výraz je už upravený: nemá závorky ani podobné členy.' });
  if (volby.zkouska) {
    const z = zkouskaKrok(u0, vysl);
    if (z) kroky.push(z);
  }
  const p = [...podminky].sort();
  const zadaniTex = texV(u0);
  return {
    kroky,
    zadaniTex,
    zaverTex: `${p.length ? `${p.map((v) => `${v} \\neq 0`).join(',\\ ')}\\text{:}\\quad ` : ''}${zadaniTex} = ${vysTex}`,
    vysl,
    vysTex,
    podminky: p,
  };
}

/** Zjednoduš a urči hodnotu výrazu pro daná čísla (mocninné výrazy, RVP Splněno). */
export function hodnotaMnPostup(zapis: string, hodnoty: Record<string, string>): ReseniM & { hodnota: Zlomek; hodnotaTex: string } {
  const r = upravPostup(zapis);
  const pro = Object.entries(hodnoty)
    .map(([k, v]) => `${k} = ${v}`)
    .join(',\\ ');
  if (!r.vysl.some((c) => Object.keys(c.e).length)) {
    // proměnné se odečetly: hodnota nezávisí na dosazených číslech
    const k = r.vysl[0]?.k ?? zl(0);
    const t = r.vysTex;
    return {
      ...r,
      kroky: [{ popis: 'Výraz nejdřív zjednoduš, pak se bude dosazovat snadno.' }, ...r.kroky, { popis: `Proměnné se odečetly. Výraz má hodnotu ${$(t)} pro každé dosazené číslo, i pro ${pro.replace(/,\\ /g, ', ').replace(/^/, '$').replace(/$/, '$')}.` }],
      zaverTex: `${pro}\\text{:}\\quad ${r.zadaniTex} = ${t}`,
      hodnota: k,
      hodnotaTex: t,
    };
  }
  const h = hodnotaPostup(mnUzel(r.vysl), Object.fromEntries(Object.entries(hodnoty).filter(([k]) => r.vysl.some((c) => k in c.e))));
  const kroky: Krok[] = [{ popis: 'Výraz nejdřív zjednoduš, pak se bude dosazovat snadno.' }, ...r.kroky, ...h.kroky.map((k, i) => (i === 0 ? { ...k, popis: `Do zjednodušeného výrazu ${k.popis.charAt(0).toLowerCase()}${k.popis.slice(1)}` } : k))];
  return { ...r, kroky, zaverTex: `${pro}\\text{:}\\quad ${r.zadaniTex} = ${r.vysTex} = ${h.vysTex}`, hodnota: h.vysl, hodnotaTex: h.vysTex };
}

// ---------------------------------------------------------------------------
// Pravidla pro mocniny odvozená z definice (výklad)

export type DruhPravidla = 'soucin' | 'podil' | 'mocnina' | 'soucinu';

const cinitelu = (v: string, n: number) => Array.from({ length: n }, () => v).join(' \\cdot ');

/** Proč pravidlo platí: mocnina jako součin stejných činitelů. */
export function pravidloPostup(druh: DruhPravidla, m: number, n: number, v = 'a', w = 'b'): ReseniM {
  const kroky: Krok[] = [];
  let zadani: string;
  let zaver: string;
  let vysl: Mn;
  if (druh === 'soucin') {
    zadani = `${v}^{${m}} \\cdot ${v}^{${n}}`;
    kroky.push({ popis: `Mocnina je součin stejných činitelů: ${$(`${v}^{${m}}`)} je součin ${m} činitelů ${$(v)} a ${$(`${v}^{${n}}`)} součin ${n} činitelů ${$(v)}.`, latex: `${zadani} = (${cinitelu(v, m)}) \\cdot (${cinitelu(v, n)})` });
    kroky.push({ popis: `Dohromady je to ${m} + ${n} = ${m + n} činitelů ${$(v)}:`, latex: `(${cinitelu(v, m)}) \\cdot (${cinitelu(v, n)}) = ${v}^{${m + n}}` });
    zaver = `${zadani} = ${v}^{${m} + ${n}} = ${v}^{${m + n}}`;
    vysl = mn(`${v}^${m + n}`);
  } else if (druh === 'podil') {
    if (m <= n) throw new ChybaM('U podílu má být první mocnitel větší.');
    zadani = `${v}^{${m}} : ${v}^{${n}}`;
    kroky.push({ popis: `Pro ${$(`${v} \\neq 0`)} zapiš podíl jako zlomek a mocniny jako součiny:`, latex: `\\frac{${v}^{${m}}}{${v}^{${n}}} = \\frac{${cinitelu(v, m)}}{${cinitelu(v, n)}}` });
    kroky.push({ popis: `Zkrať ${n} ${n < 5 ? 'činitele' : 'činitelů'} ${$(v)}. Zbude ${m} − ${n} = ${m - n} ${m - n === 1 ? 'činitel' : m - n < 5 ? 'činitele' : 'činitelů'}:`, latex: `\\frac{${cinitelu(v, m)}}{${cinitelu(v, n)}} = ${texMoc(v, m - n)}` });
    zaver = `${zadani} = ${v}^{${m} - ${n}} = ${texMoc(v, m - n)}`;
    vysl = mn(`${v}^${m - n}`);
  } else if (druh === 'mocnina') {
    zadani = `(${v}^{${m}})^{${n}}`;
    const s = Array.from({ length: n }, () => `${v}^{${m}}`).join(' \\cdot ');
    kroky.push({ popis: `Umocnit na ${n}. znamená vynásobit ${n}krát stejného činitele ${$(`${v}^{${m}}`)}:`, latex: `${zadani} = ${s}` });
    kroky.push({ popis: `Mocnitele se při násobení sčítají. Sčítáš ${n}krát číslo ${m}, a to je totéž jako ${m} krát ${n}:`, latex: `${s} = ${v}^{${Array.from({ length: n }, () => m).join(' + ')}} = ${v}^{${m * n}}` });
    zaver = `${zadani} = ${v}^{${m} \\cdot ${n}} = ${v}^{${m * n}}`;
    vysl = mn(`${v}^${m * n}`);
  } else {
    zadani = `(${v}${w})^{${n}}`;
    const s = Array.from({ length: n }, () => `${v}${w}`).join(' \\cdot ');
    kroky.push({ popis: `Umocnit součin na ${n} znamená vynásobit ${n}krát činitele ${$(`${v}${w}`)}:`, latex: `${zadani} = ${s}` });
    kroky.push({ popis: 'Na pořadí činitelů nezáleží. Dej k sobě stejná písmena:', latex: `${s} = ${cinitelu(v, n)} \\cdot ${cinitelu(w, n)} = ${v}^{${n}}${w}^{${n}}` });
    zaver = `${zadani} = ${v}^{${n}}${w}^{${n}}`;
    vysl = mn(`${v}^${n}${w}^${n}`);
  }
  return { kroky, zadaniTex: zadani, zaverTex: zaver, vysl, vysTex: texMn(vysl), podminky: druh === 'podil' ? [v] : [] };
}

// ---------------------------------------------------------------------------
// Algebraické dlaždice (Konrádová 2020, Kuchaříková 2022): x², x a 1, kladné a záporné

/** ax² + bx + c */
export interface Trojclen {
  a: number;
  b: number;
  c: number;
}
/** dx + c (strana obdélníku) */
export interface Dvojclen {
  x: number;
  c: number;
}

export type DlazdiceZadani =
  /** jeden nebo dva mnohočleny z dlaždic, mezi nimi + nebo − */
  | { typ: 'skupiny'; skupiny: Trojclen[]; op?: '+' | '-'; popisky?: boolean }
  /** obdélník: strany jsou násobené mnohočleny, uvnitř součin; skryj: horní strana je neznámá (dělení), 'obe': neznámé jsou obě strany (rozklad, téma 2.51) */
  | { typ: 'obdelnik'; radek: Dvojclen; sloupec: Dvojclen; skryj?: boolean | 'obe'; popisky?: boolean };

export const trojclenZapis = (t: Trojclen) => texMn(normuj([{ k: zl(t.a), e: { x: 2 } }, { k: zl(t.b), e: { x: 1 } }, { k: zl(t.c), e: {} }]));
export const dvojclenZapis = (d: Dvojclen) => texMn(normuj([{ k: zl(d.x), e: { x: 1 } }, { k: zl(d.c), e: {} }]));
const tvarZapis = (t: string) => t.replace(/\^\{(\d+)\}/g, '^$1').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)');
export const trojclenText = (t: Trojclen) => tvarZapis(trojclenZapis(t));
export const dvojclenText = (d: Dvojclen) => tvarZapis(dvojclenZapis(d));

const pocet = (n: number, tvary: [string, string, string]) => `${n} ${n === 1 ? tvary[0] : n < 5 ? tvary[1] : tvary[2]}`;
const barvy = (n: number) => (n > 0 ? 'zelen' : 'červen');

/** Jak přečíst mnohočlen z dlaždic. */
export function dlazdicePostup(t: Trojclen): ReseniM {
  const kroky: Krok[] = [{ popis: 'Velký čtverec má stranu $x$, jeho obsah je $x^2$. Obdélník má strany $x$ a 1, obsah $x$. Malý čtverec má stranu 1, obsah 1. Zelené dlaždice jsou kladné, červené (šrafované) záporné.' }];
  const det: string[] = [];
  const tvar = (n: number, jm: [string, string, string], clen: string) => {
    if (!n) return;
    const p = pocet(Math.abs(n), jm);
    const konc = Math.abs(n) === 1 ? 'ý' : Math.abs(n) < 5 ? 'é' : 'ých';
    det.push(`${p.replace(/^(\d+) /, `$1 ${barvy(n)}${konc} `)}: ${$(clen)}`);
  };
  tvar(t.a, ['velký čtverec', 'velké čtverce', 'velkých čtverců'], texMn(normuj([{ k: zl(t.a), e: { x: 2 } }])));
  tvar(t.b, ['obdélník', 'obdélníky', 'obdélníků'], texMn(normuj([{ k: zl(t.b), e: { x: 1 } }])));
  tvar(t.c, ['malý čtverec', 'malé čtverce', 'malých čtverců'], String(t.c));
  kroky.push({ popis: `Spočítej dlaždice každého tvaru: ${det.join('; ')}.` });
  const vysl = mn(trojclenText(t));
  const vysTex = texMn(vysl);
  kroky.push({ popis: 'Každý tvar je jeden člen. Členy sečti:', latex: vysTex });
  return { kroky, zadaniTex: vysTex, zaverTex: vysTex, vysl, vysTex, podminky: [] };
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi

/** Typická chybná odpověď a rada k ní. */
export interface ChybaOdpovedi {
  vyraz: string;
  zprava: string;
}

const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

/**
 * Je zápis upravený mnohočlen? Bez závorek, každý člen upravený (číslo krát proměnné, každá jednou),
 * žádné dva podobné členy.
 */
export function jeUpraveny(u: UzelV): string | null {
  const cs = rozloz(u);
  for (const c of cs) {
    if (jeHotovyClen(c.u, false)) continue;
    if (obsahujeSoucet(c.u)) return 'Hodnota sedí, ale ve výsledku zůstala závorka. Roznásob ji, nebo ji odstraň, a sečti podobné členy.';
    return `Hodnota sedí, ale člen ${$(texV(c.u))} ještě uprav: vynásob čísla a stejné proměnné zapiš jako jednu mocninu.`;
  }
  const videno = new Map<string, string>();
  const seZnamenkem = (c: Cast) => `${c.zn < 0 ? '-' : ''}${texV(c.u)}`;
  for (const c of cs) {
    const m = mnZUzlu(c.u);
    if (!m.length) {
      if (cs.length > 1) return 'Hodnota sedí, ale nulu do výsledku nepiš.';
      continue;
    }
    const k = klic(m[0].e);
    const pred = videno.get(k);
    if (pred) return k ? `Hodnota sedí, ale podobné členy ${$(pred)} a ${$(seZnamenkem(c))} ještě sečti.` : 'Hodnota sedí, ale čísla bez proměnné ještě sečti.';
    videno.set(k, seZnamenkem(c));
  }
  return null;
}

/** Kontrola mnohočlenu, který žák napsal: hodnota (rovnost pro všechna čísla) i upravený tvar. */
export function zkontrolujMnohoclen(spravne: string, vstup: string, chyby: ChybaOdpovedi[] = []): Hodnoceni {
  const S = mn(spravne);
  let u: UzelV;
  try {
    u = prectiMn(vstup);
  } catch (e) {
    if (e instanceof ChybaV) return { stav: 'neplatne', zprava: e.message };
    throw e;
  }
  let m: Mn;
  try {
    m = mnZUzlu(u);
  } catch {
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (!rovnaMn(m, S)) {
    for (const ch of chyby) if (rovnaMn(m, mn(ch.vyraz))) return { stav: 'spatne', zprava: ch.zprava };
    if (rovnaMn(m, opacnyMn(S))) return { stav: 'spatne', zprava: 'Vyšel ti opačný mnohočlen: všechna znaménka máš obráceně. Zkontroluj minus před závorkou nebo před součinem.' };
    const ps = [...new Set(S.flatMap((c) => Object.keys(c.e)))].sort();
    const pu = [...new Set(m.flatMap((c) => Object.keys(c.e)))].sort();
    const cizi = pu.filter((p) => !ps.includes(p));
    if (cizi.length) return { stav: 'spatne', zprava: `${SPATNE} Ve výsledku nemá být proměnná ${cizi.join(' ani ')}.` };
    const dobre = m.filter((c) => S.some((d) => klic(d.e) === klic(c.e) && d.k.c * c.k.j === c.k.c * d.k.j)).length;
    const rada = ps.length ? ` Zkouška ti poradí: dosaď za ${ps[0]} třeba 2 do zadání i do svého výsledku, musí vyjít stejné číslo.` : '';
    if (dobre && m.length === S.length) return { stav: 'spatne', zprava: `${dobre === 1 ? 'Jeden člen máš správně' : `${dobre} ${dobre < 5 ? 'členy máš' : 'členů máš'} správně`}, ostatní ne.${rada}` };
    return { stav: 'spatne', zprava: `${SPATNE}${rada}` };
  }
  const neupraveny = jeUpraveny(u);
  if (neupraveny) return { stav: 'zkratit', zprava: neupraveny };
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Náhled zápisu pro pole odpovědi a kalkulačku; null, když zápisu nerozumí. */
export function nahledMn(s: string): string | null {
  try {
    return texV(prectiMn(s));
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Ověření výkladu: rovnost dvou výrazů s proměnnými (overeni-tex.ts)

/** Celočíselná aritmetika v mocniteli: ^{2 + 3}, ^{2 \cdot 3}, ^{5 - 2}. */
function mocnitelSPocty(s: string): string {
  return s.replace(/\^\{([^{}]+)\}/g, (m, t: string) => {
    const x = t.replace(/\\cdot/g, '*').replace(/\s+/g, '');
    if (!/^\d+([+\-*]\d+)*$/.test(x)) return m;
    const v = x
      .split(/(?=[+-])/)
      .map((c) => (c.startsWith('-') ? -1 : 1) * c.replace(/^[+-]/, '').split('*').reduce((p, n) => p * Number(n), 1))
      .reduce((a, b) => a + b, 0);
    return v >= 1 ? `^{${v}}` : m;
  });
}

/** Jedna strana vztahu v LaTeXu přepsaná na zápis, který umí číst prectiVyraz; null, když to výraz s proměnnou není. */
function texNaZapis(t: string): string | null {
  let s = mocnitelSPocty(t);
  const sk = '((?:[^{}]|\\{[^{}]*\\})*)';
  for (let i = 0; i < 6; i++) s = s.replace(new RegExp(`\\\\frac\\{${sk}\\}\\{${sk}\\}`, 'g'), '(($1)/($2))');
  s = s.replace(/\\cdot/g, '*').replace(/\\left|\\right/g, '').replace(/\\\{/g, '(').replace(/\\\}/g, ')');
  return /\\[a-zA-Z]/.test(s) || !/[a-z]/.test(s) ? null : s;
}

/** Mnohočlen z jedné strany vztahu v LaTeXu, nebo null, když to mnohočlen není. */
export function texNaMn(t: string): { m: Mn; pr: string[] } | null {
  const s = texNaZapis(t);
  if (s === null) return null;
  try {
    const u = prectiMn(s);
    return { m: mnZUzlu(u), pr: promenne(u) };
  } catch {
    return null;
  }
}

/** Platí rovnost lomených výrazů (téma 2.56)? Ověří se přesným dosazením mnoha čísel, pro která mají obě strany smysl. */
function porovnejLomene(a: string, b: string): boolean | null {
  const A = texNaZapis(a);
  const B = texNaZapis(b);
  // jedna strana může být číslo: (3 - x)/(x - 3) = -1
  const cislo = (t: string) => (/^-?(\d+|\\frac\{\d+\}\{\d+\})$/.test(t.trim()) ? t.trim().replace(/\\frac\{(\d+)\}\{(\d+)\}/, '($1/$2)') : null);
  const za = A ?? cislo(a);
  const zb = B ?? cislo(b);
  if (za === null || zb === null || (A === null && B === null)) return null;
  if (!`${A ?? ''}${B ?? ''}`.includes('/')) return null;
  try {
    const u = prectiVyraz(za, { maxMocnitel: 12, delitelJednoclen: true });
    const v = prectiVyraz(zb, { maxMocnitel: 12, delitelJednoclen: true });
    return rovnajiSe(u, v);
  } catch {
    return null;
  }
}

/** Platí rovnost dvou výrazů s proměnnými? null, když to nejde rozhodnout (nejsou to výrazy se stejnými proměnnými). */
export function porovnejTex(a: string, b: string): boolean | null {
  const A = texNaMn(a);
  const B = texNaMn(b);
  if (!A || !B) return porovnejLomene(a, b);
  if (!A.pr.length || !B.pr.length) return null;
  // po zkrácení může proměnná zmizet: 10xy/(6y) = 5x/3
  const vic = A.pr.length > B.pr.length ? A.pr : B.pr;
  if (A.pr.join() !== B.pr.join()) return vic.includes(A.pr[0]) && [...A.pr, ...B.pr].every((x) => vic.includes(x)) ? porovnejLomene(a, b) : null;
  return rovnaMn(A.m, B.m);
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

export type ZadaniMn =
  /** úprava výrazu, např. {{ typ: 'uprav', zapis: '(x + 2)(x - 1)' }} */
  | { typ: 'uprav'; zapis: string; zkouska?: boolean }
  /** zjednodušení a hodnota výrazu, např. {{ typ: 'hodnota', zapis: 'a^7 : a^4 * a', hodnoty: { a: '-2' } }} */
  | { typ: 'hodnota'; zapis: string; hodnoty: Record<string, string> }
  /** proč platí pravidlo pro mocniny, např. {{ typ: 'pravidlo', druh: 'soucin', m: 3, n: 2 }} */
  | { typ: 'pravidlo'; druh: DruhPravidla; m: number; n: number; v?: string; w?: string }
  /** mnohočlen z dlaždic, např. {{ typ: 'dlazdice', t: { a: 2, b: -3, c: 1 } }} */
  | { typ: 'dlazdice'; t: Trojclen };

export function resMn(z: ZadaniMn): { r: ReseniM; titulek: string[] } {
  switch (z.typ) {
    case 'uprav': {
      const r = upravPostup(z.zapis, { zkouska: z.zkouska });
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'hodnota': {
      const r = hodnotaMnPostup(z.zapis, z.hodnoty);
      const pro = Object.entries(z.hodnoty)
        .map(([k, v]) => `${k} = ${v}`)
        .join(',\\ ');
      return { r, titulek: ['hodnota výrazu ', r.zadaniTex, ' pro ', pro] };
    }
    case 'pravidlo': {
      const r = pravidloPostup(z.druh, z.m, z.n, z.v, z.w);
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'dlazdice': {
      const r = dlazdicePostup(z.t);
      return { r, titulek: ['mnohočlen z dlaždic'] };
    }
  }
}
