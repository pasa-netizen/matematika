// Lomené výrazy a rovnice s neznámou ve jmenovateli (téma 2.56): kdy má lomený výraz smysl, krácení
// a rozšiřování, sčítání a odčítání, násobení a dělení, složený lomený výraz, řešení rovnice
// s neznámou ve jmenovateli (podmínky, vynásobení společným jmenovatelem, porovnání kořene
// s podmínkami, zkouška). Čitatel i jmenovatel se počítají přesně jako mnohočleny (téma 2.50)
// a rozkládají na součin (téma 2.51), vzniklou lineární rovnici řeší knihovna rovnic (téma 2.52),
// a tak se postup, kalkulačka i kontrola odpovědi nerozejdou.
//
// Pojmy, postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - ZŠ Turany, M9, téma Lomené výrazy (SK): krácení: podmínky (jmenovatel ≠ 0), čitatele
//     i jmenovatele na součin (vytýkání, vzorce), zkrátit; společný jmenovatel je nejmenší společný
//     násobek rozložených jmenovatelů; (r² − 4)/(2r + 4), (3a² + 30a + 75)/(2a² − 50),
//     (k + 1)²/(k² + k), r/(r + 2) − 3/r, x/(x − 5) + 2/x, 5/(x − 3) − (2x + 6)/(x² − 9);
//   - Učím sa doma, Výrazy, zbierka riešených príkladov (SK), kap. 2: lomený výraz se rozšiřuje a krátí
//     jako zlomek, součin je nula, právě když je nula některý činitel; (3u² + 12u + 12)/(6u² − 24) =
//     (u + 2)/(2(u − 2)), u ≠ ±2; (4x² − 4xy)/(x² − y²) = 4x/(x + y), x ≠ ±y; (m² − 4)/(m² − 4m + 4) =
//     (m + 2)/(m − 2), m ≠ 2; (8 − 2x²)/(9x − 3(8 − x)) = −(x + 2)/6, x ≠ 2;
//     (a² − 16) · (a³ − 4a²)/(a² − 8a + 16) = a²(a + 4), a ≠ 4;
//   - Stejskal, pracovní list Lomené výrazy, shrnutí (9. ročník): krácení 15xy/(6x²y²), 3v/(2v² + v),
//     součin t³/6 · 15/t, m/(m − 1) · (m − 1)²/m², součet (3x − 2)/(x − 1) + (1 − 2x)/(x − 1),
//     podíl 2/v² : 4/v, 3x/(x + y) : 21/(x + y)², složené lomené výrazy;
//   - STARMAST (University of St Andrews), Introduction to algebraic fractions: 1/(x − 1) má podmínku
//     x ≠ 1, (x + 2)/((x − 1)(x + 4)) podmínky x ≠ 1, x ≠ −4; zlomek se nezmění, když se čitatel
//     i jmenovatel vynásobí nebo vydělí stejným nenulovým výrazem;
//   - OpenStax, Elementary Algebra 2e, 8.6 Solve Rational Equations: 1. hodnoty, pro které je
//     jmenovatel nula, 2. nejmenší společný jmenovatel, 3. vynásobit obě strany, 4. vyřešit, 5. vyřadit
//     hodnoty z kroku 1 a zbylé ověřit v původní rovnici; 1/x + 1/3 = 5/6 (x = 2), 5/(3u − 2) = 3/(2u)
//     (u = −6), 2/(p + 2) + 4/(p − 2) = (p − 1)/(p² − 4) (p = −1); nepravý kořen („extraneous solution“)
//     se vyřadí a rovnice pak nemusí mít řešení;
//   - VŠB-TU Ostrava, Math4U, Rovnice a nerovnice s neznámou ve jmenovateli: 2/(9x² − 9) = 0 nemá
//     řešení, (9x + 3)/(3x + 1) = 3 má řešení R ∖ {−1/3}, (x² − 6x + 9)/(x − 3) = 0 nemá řešení,
//     (4x² − 16)/(x − 2) = 0 má řešení {−2};
//   - FEL ČVUT, přípravný kurz: „Obě strany rovnice lze násobit tímtéž nenulovým výrazem.“, po
//     neekvivalentní úpravě je nutná zkouška.
// RVP ZV 2025 lomené výrazy nemá, osnova je vede jako rozšíření (⊕).
// Výsledky testy porovnávají s příklady ze zdrojů (lomene-vyrazy.test.ts).

import { nsd, nsn, precti, rovnaSe, zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, hodnotaPostup, prectiVyraz, promenne, texV, type UzelV } from './vyrazy.ts';
import { ChybaP } from './poradi.ts';
import { klic, kratMn, MAX_MOCNITEL, mnZUzlu, normuj, opacnyMn, prectiMn, rovnaMn, rozloz, soucetMn, stupenMn, texMn, type ChybaOdpovedi, type Clen, type Exp, type Mn } from './mnohocleny.ts';
import { ctverecDvojclenu, nejvetsiSpolecny, postupne, rozdilCtvercu, texSoucin } from './rozklad.ts';
import { dvaRadky, resRovnici, texCislo, zkouskaKrok, type DruhReseni, type Rovnice } from './rovnice.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaL extends ChybaV {}

const $ = (t: string) => `$${t}$`;
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

// ---------------------------------------------------------------------------
// Rozklad mnohočlenu na činitele

interface Cinitel {
  m: Mn;
  n: number;
}
/** Mnohočlen jako součin: celé číslo k, mocniny proměnných e a dvojčleny (mnohočleny) f s kladným prvním členem. */
export interface Fak {
  k: number;
  e: Exp;
  f: Cinitel[];
}
const JEDNA: Fak = { k: 1, e: {}, f: [] };
const jeJedna = (F: Fak) => F.k === 1 && !Object.keys(F.e).length && !F.f.length;

type Zpusob = 'vytknuti' | 'minus' | 'rozdil' | 'ctverec' | 'postupne' | 'trojclen';
const ZPUSOB: Record<Zpusob, string> = {
  vytknuti: 'vytknutím',
  minus: 'vytknutím $-1$',
  rozdil: 'podle vzorce $a^2 - b^2 = (a + b)(a - b)$',
  ctverec: 'podle vzorce pro $(a \\pm b)^2$',
  postupne: 'postupným vytýkáním',
  trojclen: 'do dvou závorek, ověř to roznásobením',
};

/** Celočíselné koeficienty: mnohočlen krát nejmenší společný jmenovatel. */
function naCela(m: Mn): { m: Mn; L: number } {
  const L = m.reduce((s, c) => nsn(s, zkrat(c.k).j), 1);
  return { m: normuj(m.map((c) => ({ k: zkrat(zl(c.k.c * L, c.k.j)), e: c.e }))), L };
}

function pridejCinitel(f: Cinitel[], m: Mn, n: number) {
  const x = f.find((c) => rovnaMn(c.m, m));
  if (x) x.n += n;
  else f.push({ m, n });
}

/** Dělení mnohočlenu jedné proměnné dvojčlenem qx − p, když vyjde beze zbytku (Hornerovo schéma). */
function vydelLinearnim(a: number[], p: number, q: number): number[] | null {
  const out: number[] = [];
  let r = 0;
  for (const x of a) {
    const y = x + r;
    if (out.length === a.length - 1) return y === 0 ? out : null;
    if (y % q) return null;
    out.push(y / q);
    r = (y / q) * p;
  }
  return null;
}

/** Mnohočlen s celými koeficienty na činitele: vytýkání, vzorce, postupné vytýkání, u jedné proměnné i racionální kořeny. */
export function rozlozFak(m0: Mn): { F: Fak; jak: Zpusob[] } {
  const jak = new Set<Zpusob>();
  if (!m0.length) return { F: { k: 0, e: {}, f: [] }, jak: [] };
  const F: Fak = { k: 1, e: {}, f: [] };
  const fronta: { m: Mn; n: number }[] = [{ m: m0, n: 1 }];
  let prvni = true;
  for (let x = fronta.shift(); x; x = fronta.shift()) {
    const { n } = x;
    const s = nejvetsiSpolecny(x.m);
    if (!s) throw new ChybaL('Koeficienty musí být celá čísla.');
    const zn = x.m[0].k.c < 0 ? -1 : 1;
    const g = zn * s.g;
    F.k *= g ** n;
    for (const [v, a] of Object.entries(s.e)) F.e[v] = (F.e[v] ?? 0) + a * n;
    if (x.m.length === 1) {
      prvni = false;
      continue;
    }
    if (Math.abs(g) > 1 || Object.keys(s.e).length) jak.add('vytknuti');
    else if (zn < 0 && prvni) jak.add('minus');
    prvni = false;
    const m: Mn = x.m.map((c) => {
      const e = { ...c.e };
      for (const [v, a] of Object.entries(s.e)) {
        e[v] -= a;
        if (!e[v]) delete e[v];
      }
      return { k: zl(c.k.c / g), e };
    });
    const r = rozdilCtvercu(m);
    if (r) {
      jak.add('rozdil');
      const B = { k: zl(-r.B.k.c, r.B.k.j), e: r.B.e };
      fronta.unshift({ m: normuj([r.A, r.B]), n }, { m: normuj([r.A, B]), n });
      continue;
    }
    const c = ctverecDvojclenu(m);
    if (c && 'ok' in c) {
      jak.add('ctverec');
      const { A, B, plus } = c.ok;
      fronta.unshift({ m: normuj([A, plus ? B : { k: zl(-B.k.c, B.k.j), e: B.e }]), n: 2 * n });
      continue;
    }
    const p = postupne(m);
    if (p) {
      jak.add('postupne');
      fronta.unshift({ m: normuj(p.B), n }, { m: normuj([p.D1, p.D2]), n });
      continue;
    }
    const pr = [...new Set(m.flatMap((t) => Object.keys(t.e)))];
    const st = stupenMn(m);
    if (pr.length === 1 && st > 1 && st <= 6) {
      const a = Array.from({ length: st + 1 }, (_, i) => m.find((t) => (t.e[pr[0]] ?? 0) === st - i)?.k.c ?? 0);
      const del = (y: number) => Array.from({ length: Math.min(Math.abs(y), 500) }, (_, i) => i + 1).filter((d) => y % d === 0);
      let nasel: { q: number[]; p: number; d: number } | null = null;
      hledani: for (const d of del(a[0])) {
        for (const c0 of del(a[st])) {
          for (const pp of [c0, -c0]) {
            if (nsd(pp, d) !== 1) continue;
            const q = vydelLinearnim(a, pp, d);
            if (q) {
              nasel = { q, p: pp, d };
              break hledani;
            }
          }
        }
      }
      if (nasel) {
        jak.add('trojclen');
        const X = pr[0];
        const { q } = nasel;
        fronta.unshift(
          { m: normuj([{ k: zl(nasel.d), e: { [X]: 1 } }, { k: zl(-nasel.p), e: {} }]), n },
          { m: normuj(q.map((k, i) => ({ k: zl(k), e: q.length - 1 - i ? { [X]: q.length - 1 - i } : {} }))), n },
        );
        continue;
      }
    }
    pridejCinitel(F.f, m, n);
  }
  return { F, jak: [...jak] };
}

const clenFak = (F: Fak): Clen => ({ k: zl(F.k), e: F.e });
/** Rozložený mnohočlen v LaTeXu: 2x(x + 3)(x - 3). */
export const texFak = (F: Fak) => (F.k === 0 ? '0' : texSoucin({ k: clenFak(F), f: F.f.map((c) => ({ cl: c.m, n: c.n })) }));
/** Zpět na mnohočlen. */
export const mnFak = (F: Fak): Mn => F.f.reduce((s, c) => Array.from({ length: c.n }).reduce<Mn>((t) => kratMn(t, c.m), s), F.k ? normuj([clenFak(F)]) : []);

function kratFak(A: Fak, B: Fak): Fak {
  const F: Fak = { k: A.k * B.k, e: { ...A.e }, f: A.f.map((c) => ({ ...c })) };
  for (const [v, n] of Object.entries(B.e)) F.e[v] = (F.e[v] ?? 0) + n;
  for (const c of B.f) pridejCinitel(F.f, c.m, c.n);
  return F;
}
const abs = (F: Fak): Fak => ({ ...F, k: Math.abs(F.k) });
const jeSoucet = (F: Fak) => F.f.length === 1 && F.f[0].n === 1 && F.k === 1 && !Object.keys(F.e).length;

/** Nejmenší společný násobek: každý činitel v nejvyšší mocnině, v jaké se vyskytuje. */
function nsnFak(a: Fak[]): Fak {
  const F: Fak = { k: 1, e: {}, f: [] };
  for (const x of a) {
    F.k = nsn(F.k, Math.abs(x.k));
    for (const [v, n] of Object.entries(x.e)) F.e[v] = Math.max(F.e[v] ?? 0, n);
    for (const c of x.f) {
      const y = F.f.find((d) => rovnaMn(d.m, c.m));
      if (y) y.n = Math.max(y.n, c.n);
      else F.f.push({ ...c });
    }
  }
  return F;
}
/** Společní činitelé dvou rozložených mnohočlenů (největší společný dělitel). */
function nsdFak(A: Fak, B: Fak): Fak {
  const F: Fak = { k: nsd(A.k, B.k), e: {}, f: [] };
  for (const [v, n] of Object.entries(A.e)) if (B.e[v]) F.e[v] = Math.min(n, B.e[v]);
  for (const c of A.f) {
    const d = B.f.find((x) => rovnaMn(x.m, c.m));
    if (d) F.f.push({ m: c.m, n: Math.min(c.n, d.n) });
  }
  return F;
}
/** Podíl rozložených mnohočlenů, D musí dělit A. */
function delFak(A: Fak, D: Fak): Fak {
  const F: Fak = { k: A.k / D.k, e: { ...A.e }, f: A.f.map((c) => ({ ...c })) };
  for (const [v, n] of Object.entries(D.e)) {
    F.e[v] -= n;
    if (!F.e[v]) delete F.e[v];
  }
  for (const c of D.f) F.f.find((x) => rovnaMn(x.m, c.m))!.n -= c.n;
  F.f = F.f.filter((c) => c.n > 0);
  return F;
}

// ---------------------------------------------------------------------------
// Lomený výraz

/** Lomený výraz: čitatel a jmenovatel rozložené na činitele, jmenovatel má kladné číslo vpředu. */
export interface Lom {
  c: Fak;
  j: Fak;
}

function lom(c: Fak, j: Fak): Lom {
  if (j.k === 0) throw new ChybaL('Jmenovatel je nula, výraz nemá smysl pro žádné číslo.');
  return j.k < 0 ? { c: { ...c, k: -c.k }, j: { ...j, k: -j.k } } : { c, j };
}
function lomZMn(c: Mn, j: Mn): Lom {
  const a = naCela(c);
  const b = naCela(j);
  const g = nsd(a.L, b.L) || 1;
  const C = rozlozFak(a.m).F;
  const J = rozlozFak(b.m).F;
  // c/j = (a.m / a.L) / (b.m / b.L)
  return lom({ ...C, k: C.k * (b.L / g) }, { ...J, k: J.k * (a.L / g) });
}
export function zkratLom(L: Lom): { L: Lom; D: Fak } {
  if (L.c.k === 0) return { L: { c: L.c, j: JEDNA }, D: L.j };
  const D = nsdFak(L.c, L.j);
  return { L: { c: delFak(L.c, D), j: delFak(L.j, D) }, D };
}
/** Lomený výraz v LaTeXu, minus před zlomkovou čárou; bez jmenovatele jen čitatel. */
export function texLom(L: Lom): string {
  if (L.c.k === 0) return '0';
  if (jeJedna(L.j)) return texFak(L.c);
  return `${L.c.k < 0 ? '-' : ''}\\frac{${texFak(abs(L.c))}}{${texFak(L.j)}}`;
}
/** Lomený výraz jako text, který jde znovu přečíst: „-(x + 2)/(6(x - 1))“. */
export function textLom(L: Lom): string {
  const t = (F: Fak) => texFak(F).replace(/\\,/g, '').replace(/\\cdot/g, '*').replace(/\^\{(\d+)\}/g, '^$1');
  if (L.c.k === 0) return '0';
  if (jeJedna(L.j)) return t(L.c);
  const z = (F: Fak) => (/^(\d+|[a-z])$/.test(t(F)) ? t(F) : `(${t(F)})`);
  return `${L.c.k < 0 ? '-' : ''}${z(abs(L.c))}/${z(L.j)}`;
}
const opacny = (L: Lom): Lom => ({ c: { ...L.c, k: -L.c.k }, j: L.j });

const bezZav = (u: UzelV): UzelV => (u.t === 'z' ? bezZav(u.v) : u);
/** Dělí se ve výrazu něčím, v čem je proměnná? */
function maJmenovatel(u: UzelV): boolean {
  switch (u.t) {
    case 'c':
    case 'p':
      return false;
    case 'z':
    case 'neg':
      return maJmenovatel(u.v);
    case 'pow':
      return maJmenovatel(u.a);
    case 'frac':
      return promenne(u.j).length > 0 || maJmenovatel(u.c) || maJmenovatel(u.j);
    case 'o':
      return (u.op === ':' && promenne(u.b).length > 0) || maJmenovatel(u.a) || maJmenovatel(u.b);
  }
}
/** Hodnota výrazu jako lomený výraz (bez postupu, nezkrácený zlomek zůstane nezkrácený). */
export function lomZUzlu(u: UzelV): Lom {
  if (u.t === 'z') return lomZUzlu(u.v);
  if (!maJmenovatel(u)) {
    // zlomek s číslem ve jmenovateli nechat nezkrácený: (2x + 4)/6
    if (u.t === 'frac') return lomZMn(mnZUzlu(u.c), mnZUzlu(u.j));
    return lomZMn(mnZUzlu(u), [{ k: zl(1), e: {} }]);
  }
  switch (u.t) {
    case 'neg':
      return opacny(lomZUzlu(u.v));
    case 'pow': {
      const a = lomZUzlu(u.a);
      let r: Lom = { c: JEDNA, j: JEDNA };
      for (let i = 0; i < u.n; i++) r = { c: kratFak(r.c, a.c), j: kratFak(r.j, a.j) };
      return r;
    }
    case 'frac':
      return podilLom(lomZUzlu(u.c), lomZUzlu(u.j));
    case 'o': {
      const a = lomZUzlu(u.a);
      const b = lomZUzlu(u.b);
      if (u.op === '·') return lom(kratFak(a.c, b.c), kratFak(a.j, b.j));
      if (u.op === ':') return podilLom(a, b);
      const j = nsnFak([a.j, b.j]);
      const x = kratMn(mnFak(a.c), mnFak(delFak(j, a.j)));
      const y = kratMn(mnFak(b.c), mnFak(delFak(j, b.j)));
      return lom(rozlozFak(soucetMn(x, u.op === '+' ? y : opacnyMn(y))).F, j);
    }
    default:
      throw new ChybaL('Tomuhle zápisu nerozumím.');
  }
}
function podilLom(a: Lom, b: Lom): Lom {
  if (b.c.k === 0) throw new ChybaL('Dělí se tu nulou, výraz nemá smysl pro žádné číslo.');
  return lom(kratFak(a.c, b.j), kratFak(a.j, b.c));
}

/** Přečte výraz se zlomky; zlomek píše žák lomítkem: (x + 3)/(x^2 - 9). */
export function prectiLom(s: string): UzelV {
  if (s.includes('=')) throw new ChybaL('Napiš jen výraz, bez rovnítka. Rovnici zadej v režimu Rovnice.');
  return srovnej(prectiVyraz(s, { maxMocnitel: MAX_MOCNITEL, delitelJednoclen: true }));
}
/**
 * Srovná zápis podle zvyku u lomených výrazů: 7a/(2a + 4) i 2(x + 1)/(x - 3) je jeden zlomek (celý
 * součin je čitatel) a závorka kolem samotného zlomku v součinu nebo součtu je zbytečná.
 */
function srovnej(u: UzelV): UzelV {
  switch (u.t) {
    case 'z':
      return { ...u, v: srovnej(u.v) };
    case 'neg':
      return { ...u, v: holyZlomek(srovnej(u.v)) };
    case 'pow':
      return { ...u, a: srovnej(u.a) };
    case 'frac':
      return { ...u, c: bezVnejsi(srovnej(u.c)), j: bezVnejsi(srovnej(u.j)) };
    case 'o': {
      const a = srovnej(u.a);
      const b = srovnej(u.b);
      if (u.impl && b.t === 'frac') return { t: 'frac', c: { ...u, a, b: jeSoucetV(b.c) ? { t: 'z', druh: '(', v: b.c } : b.c }, j: b.j };
      return u.impl ? { ...u, a, b } : { ...u, a: holyZlomek(a), b: holyZlomek(b) };
    }
    default:
      return u;
  }
}
const jeSoucetV = (u: UzelV) => u.t === 'neg' || (u.t === 'o' && (u.op === '+' || u.op === '-')) || (u.t === 'c' && u.q.h.c < 0);
const holyZlomek = (u: UzelV): UzelV => (u.t === 'z' && u.v.t === 'frac' ? u.v : u);
const bezVnejsi = (u: UzelV): UzelV => (u.t === 'z' ? u.v : u);

// ---------------------------------------------------------------------------
// Podmínky: kdy má výraz smysl

/** Podmínka: proměnná se nesmí rovnat číslu, nebo výrazu s jinou proměnnou; tex je „x \neq 3“. */
export interface Podminka {
  tex: string;
  x?: string;
  hodnota?: Zlomek;
}

function podminkaCinitele(m: Mn): Podminka | null {
  const pr = [...new Set(m.flatMap((c) => Object.keys(c.e)))].sort();
  if (pr.length === 1) {
    const st = stupenMn(m);
    const x = pr[0];
    const k = (n: number) => m.find((c) => (c.e[x] ?? 0) === n)?.k.c ?? 0;
    if (st === 1) {
      const v = zkrat(zl(-k(0), k(1)));
      return { tex: `${x} \\neq ${texCislo(v)}`, x, hodnota: v };
    }
    // kvadratický dvojčlen nebo trojčlen, který nikdy není nula (x² + 4)
    if (st === 2 && k(1) ** 2 - 4 * k(2) * k(0) < 0) return null;
    throw new ChybaL(`Neumím najít, kdy je $${texMn(m)}$ rovno nule: na závorky s celými čísly to rozložit nejde. Takové výrazy se učí až na střední škole.`);
  }
  for (const x of pr) {
    const s = m.filter((c) => c.e[x]);
    if (s.length === 1 && klic(s[0].e) === `${x}1`) {
      const k = s[0].k.c;
      const zb = normuj(m.filter((c) => !c.e[x]).map((c) => ({ k: zkrat(zl(-c.k.c * Math.sign(k), Math.abs(k))), e: c.e })));
      return { tex: `${x} \\neq ${texMn(zb)}` };
    }
  }
  return { tex: `${texMn(m)} \\neq 0` };
}

interface Delitel {
  /** zápis dělitele, jak je v zadání */
  tex: string;
  F: Fak;
  jak: Zpusob[];
}

/** Všechno, čím se ve výrazu dělí (jmenovatelé a dělitelé s proměnnou). */
function delitele(u: UzelV, out: Delitel[] = []): Delitel[] {
  const pridej = (d0: UzelV) => {
    const d = bezZav(d0);
    if (!promenne(d).length) return;
    if (!maJmenovatel(d)) {
      const cil = d.t === 'frac' ? d.c : d;
      const { F, jak } = rozlozFak(naCela(mnZUzlu(cil)).m);
      if (F.k === 0) throw new ChybaL('Dělí se tu nulou, výraz nemá smysl pro žádné číslo.');
      if (!out.some((x) => x.tex === texV(cil))) out.push({ tex: texV(cil), F, jak });
      return;
    }
    // dělí se zlomkem s proměnnou ve jmenovateli: nulou nesmí být ani jeho hodnota
    const cil = d.t === 'frac' && !maJmenovatel(d.c) && !maJmenovatel(d.j) ? bezZav(d.c) : null;
    const c = cil ? rozlozFak(naCela(mnZUzlu(cil)).m) : { F: zkratLom(lomZUzlu(d)).L.c, jak: [] };
    if (c.F.k === 0) throw new ChybaL('Dělí se tu nulou, výraz nemá smysl pro žádné číslo.');
    const t = cil ? texV(cil) : texFak(c.F);
    if ((c.F.f.length || Object.keys(c.F.e).length) && !out.some((x) => x.tex === t)) out.push({ tex: t, F: c.F, jak: c.jak });
  };
  switch (u.t) {
    case 'z':
    case 'neg':
      delitele(u.v, out);
      break;
    case 'pow':
      delitele(u.a, out);
      break;
    case 'frac':
      delitele(u.c, out);
      delitele(u.j, out);
      pridej(u.j);
      break;
    case 'o':
      delitele(u.a, out);
      delitele(u.b, out);
      if (u.op === ':') pridej(u.b);
      break;
  }
  return out;
}

function podminkyFak(F: Fak, out: Podminka[] = []): Podminka[] {
  const pridej = (p: Podminka | null) => {
    if (p && !out.some((x) => x.tex === p.tex)) out.push(p);
  };
  for (const v of Object.keys(F.e)) pridej({ tex: `${v} \\neq 0`, x: v, hodnota: zl(0) });
  for (const c of F.f) pridej(podminkaCinitele(c.m));
  return out;
}
const serad = (p: Podminka[]) =>
  [...p].sort((a, b) => (a.hodnota && b.hodnota && a.x === b.x ? a.hodnota.c / a.hodnota.j - b.hodnota.c / b.hodnota.j : 0));

/** Podmínky výrazu: pro které hodnoty proměnných nemá smysl. */
export function podminky(u: UzelV): Podminka[] {
  const out: Podminka[] = [];
  for (const d of delitele(u)) podminkyFak(d.F, out);
  return serad(out);
}
export const texPodminky = (p: Podminka[]) => p.map((x) => x.tex).join(',\\ ');

const rozkladText = (tex: string, F: Fak, jak: Zpusob[], duvod = true) =>
  jak.length && texFak(F) !== tex ? `${$(`${tex} = ${texFak(F)}`)}${duvod ? ` (${jak.map((j) => ZPUSOB[j]).join(', pak ')})` : ''}` : '';
/** Výčet: a, b a c. */
const vyjmenuj = (a: string[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} a ${a[a.length - 1]}`);

/** První krok každé úpravy: jmenovatelé nesmějí být nula. */
function podminkyKrok(u: UzelV, slovo: 'výraz' | 'rovnice' = 'výraz'): { krok: Krok | null; p: Podminka[] } {
  const d = delitele(u);
  const p = podminky(u);
  if (!d.length) return { krok: null, p };
  const roz = d.map((x) => rozkladText(x.tex, x.F, x.jak)).filter(Boolean);
  const nenula = d.filter((x) => !podminkyFak(x.F).length);
  const vety = [`Urči podmínky: ${d.length > 1 ? `výrazy ${vyjmenuj(d.map((x) => $(x.tex)))}, kterými se dělí,` : `výraz ${$(d[0].tex)}, kterým se dělí,`} ${d.length > 1 ? 'nesmějí' : 'nesmí'} být nula, jinak ${slovo} nemá smysl.`];
  if (roz.length) vety.push(`Rozlož na součin: ${roz.join(', ')}. Součin je nula, když je nula aspoň jeden činitel.`);
  if (nenula.length) vety.push(`${nenula.map((x) => $(x.tex)).join(' a ')} nikdy nula není: druhá mocnina není záporná a přičítá se k ní kladné číslo.`);
  if (!p.length) return { krok: { popis: `${vety.join(' ')} Žádné číslo tedy vyloučit nemusíš.` }, p };
  return { krok: { popis: vety.join(' '), latex: texPodminky(p) }, p };
}

// ---------------------------------------------------------------------------
// Úprava lomeného výrazu krok za krokem

export interface ReseniL extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek v LaTeXu */
  vysTex: string;
  /** výsledek jako text, který jde znovu přečíst */
  vysText: string;
  vysl: Lom;
  podminky: Podminka[];
}

/** Součet hotových kousků LaTeXu se znaménky. */
const texSouctu = (c: { zn: number; t: string }[]) => c.map((x, i) => (i ? `${x.zn < 0 ? ' - ' : ' + '}${x.t}` : `${x.zn < 0 ? '-' : ''}${x.t}`)).join('');

const seznamCinitelu = (D: Fak): string => {
  const c: string[] = [];
  if (Math.abs(D.k) !== 1) c.push(String(Math.abs(D.k)));
  for (const [v, n] of Object.entries(D.e)) c.push(n === 1 ? v : `${v}^{${n}}`);
  for (const x of D.f) c.push(`(${texMn(x.m)})${x.n > 1 ? `^{${x.n}}` : ''}`);
  return c.map($).join(', ');
};

/** Krácení jednoho zlomku; vlevo je jeho zápis. Vrátí zkrácený zlomek. */
function kratKroky(vlevo: string, citatel: { tex: string; jak: Zpusob[] } | null, jmenovatel: { tex: string; jak: Zpusob[] } | null, L: Lom, kroky: Krok[], jediny: boolean): Lom {
  const { L: V, D } = zkratLom(L);
  const nic = jeJedna(D);
  let akt = vlevo;
  const roz = texLom(L);
  if (roz !== vlevo && L.c.k !== 0) {
    const r = [citatel && rozkladText(citatel.tex, rozlozFak(naCela(mnTex(citatel.tex)).m).F, citatel.jak), jmenovatel && rozkladText(jmenovatel.tex, rozlozFak(naCela(mnTex(jmenovatel.tex)).m).F, jmenovatel.jak, false)].filter(Boolean);
    kroky.push({
      popis: r.length ? `${jediny ? 'Čitatele i jmenovatele rozlož na součin' : `Zlomek ${$(vlevo)} rozlož na součin`}: ${r.join(', ')}.` : 'Zapiš čitatele i jmenovatele jako součin:',
      latex: `${vlevo} = ${roz}`,
    });
    akt = roz;
  }
  if (L.c.k === 0) {
    kroky.push({ popis: 'Čitatel je nula, a tak je nula celý zlomek (pro všechna povolená čísla):', latex: `${akt} = 0` });
    return V;
  }
  if (nic) {
    if (jediny) kroky.push({ popis: 'Čitatel a jmenovatel nemají žádného společného činitele. Zlomek zkrátit nejde, je v základním tvaru.' });
    return V;
  }
  kroky.push({
    popis: `Zkrať společné činitele čitatele a jmenovatele: ${seznamCinitelu(D)}. Krátit smíš jen činitele součinu, ne členy součtu.`,
    latex: `${akt} = ${texLom(V)}`,
  });
  return V;
}
/** „číslem 3“, „výrazem x + 2“ */
const cim = (F: Fak) => `${F.f.length || Object.keys(F.e).length ? 'výrazem' : 'číslem'} ${$(texFak(F))}`;
const mnTex = (t: string) => mnZUzlu(prectiMn(t.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)')));

interface Clenek {
  zn: 1 | -1;
  tex: string;
  L: Lom;
  /** jmenovatel, jak je zapsaný v zadání, a jak se rozložil */
  jm?: { tex: string; jak: Zpusob[] };
  ct?: { tex: string; jak: Zpusob[] };
}

/** Část výrazu: elementární zlomek nebo mnohočlen bez postupu, složitější část se nejdřív upraví. */
function cast(u0: UzelV, kroky: Krok[]): Omit<Clenek, 'zn'> {
  const u = bezZav(u0);
  if (u.t === 'frac' && !maZlomek(u.c) && !maZlomek(u.j)) {
    const c = mnZUzlu(u.c);
    const j = mnZUzlu(u.j);
    return {
      tex: texV(u),
      L: lomZMn(c, j),
      ct: c.length ? { tex: texV(u.c), jak: rozlozFak(naCela(c).m).jak } : undefined,
      jm: j.length ? { tex: texV(u.j), jak: rozlozFak(naCela(j).m).jak } : undefined,
    };
  }
  if (!maZlomek(u)) return { tex: texV(u), L: lomZUzlu(u) };
  const L = uprav(u, kroky);
  return { tex: texLom(L), L };
}

/** Je ve výrazu zlomek s proměnnou (i jen v čitateli, s/20)? Čísla 1/2 nevadí. */
function maZlomek(u: UzelV): boolean {
  switch (u.t) {
    case 'z':
    case 'neg':
      return maZlomek(u.v);
    case 'pow':
      return maZlomek(u.a);
    case 'frac':
      return promenne(u).length > 0;
    case 'o':
      return maZlomek(u.a) || maZlomek(u.b) || (u.op === ':' && promenne(u.b).length > 0);
    default:
      return false;
  }
}
/** Čitatel krát výraz, kterým se zlomek rozšiřuje: 3(x + 2), (x + 1)(x - 1), 6x. */
function rozsirenyCitatel(c: Fak, k: Fak): { zn: number; t: string; holy: boolean; mn: Mn } {
  const cm = mnFak(c);
  if (!cm.length) return { zn: 1, t: '0', holy: false, mn: [] };
  let F: Fak;
  if (cm.length === 1) F = kratFak(c, k);
  else {
    // čitatel s více členy nechat jako závorku; kladný člen první (1 - 2x), samé záporné členy s minusem před závorkou
    const zn = cm.every((x) => x.k.c < 0) ? -1 : 1;
    F = { k: k.k * zn, e: k.e, f: [{ m: zn < 0 ? opacnyMn(cm) : [...cm.filter((x) => x.k.c > 0), ...cm.filter((x) => x.k.c < 0)], n: 1 }, ...k.f] };
  }
  return { zn: F.k < 0 ? -1 : 1, t: texFak(abs(F)), holy: jeSoucet(abs(F)), mn: mnFak(F) };
}

function soucetKroky(vlevo: string, casti: Clenek[], kroky: Krok[]): Lom {
  // zlomky, které jdou zkrátit, nejdřív zkrátit
  const cl = casti.map((c) => {
    const { D } = zkratLom(c.L);
    if (!c.jm || jeJedna(D) || c.L.c.k === 0) return c;
    const L = kratKroky(c.tex, c.ct ?? null, c.jm, c.L, kroky, false);
    return { zn: c.zn, tex: texLom(L), L } as Clenek;
  });
  const texCl = (x: Clenek[]) => texSouctu(x.map((c) => (c.tex.startsWith('-') ? { zn: -c.zn, t: c.tex.slice(1) } : { zn: c.zn, t: !c.jm && jeJedna(c.L.j) && x.indexOf(c) && mnFak(c.L.c).length > 1 ? `(${c.tex})` : c.tex })));
  let akt = cl.some((c, i) => c !== casti[i]) ? texCl(cl) : vlevo;
  const J = nsnFak(cl.map((c) => c.L.j));
  const stejne = cl.every((c) => texFak(c.L.j) === texFak(J));
  const jt = texFak(J);
  const roz = cl.map((c) => (c.jm ? rozkladText(c.jm.tex, abs(rozlozFak(naCela(mnTex(c.jm.tex)).m).F.k < 0 ? rozlozFak(naCela(mnTex(c.jm.tex)).m).F : c.L.j), c.jm.jak.filter((j) => j !== 'minus'), false) : '')).filter(Boolean);
  const opacne = cl.filter((c) => c.jm && rozlozFak(naCela(mnTex(c.jm.tex)).m).F.k < 0);
  const cit = cl.map((c) => {
    const k = delFak(J, c.L.j);
    return { c, k, ...rozsirenyCitatel(c.L.c, k) };
  });
  const sum = normuj(cit.flatMap((x) => (x.c.zn < 0 ? opacnyMn(x.mn) : x.mn)));
  if (jeJedna(J)) {
    // samé mnohočleny (zlomky se zkrátily)
    const L = lom(rozlozFak(sum).F, JEDNA);
    kroky.push({ popis: 'Zlomky se zkrátily, zbývá sečíst mnohočleny:', latex: `${akt} = ${sum.length ? texMn(sum) : '0'}` });
    return L;
  }
  if (opacne.length) {
    const bezMinusu = texSouctu(cl.map((c) => (opacne.includes(c) ? { zn: c.zn * Math.sign(c.L.c.k), t: `\\frac{${texFak(abs(c.L.c))}}{${texFak(c.L.j)}}` } : { zn: c.zn, t: c.tex })));
    kroky.push({ popis: `Ve jmenovateli ${opacne.map((c) => $(c.jm!.tex)).join(' a ')} vytkni $-1$: ${opacne.map((c) => $(`${c.jm!.tex} = ${texFak(rozlozFak(naCela(mnTex(c.jm!.tex)).m).F)}`)).join(', ')}. Minus ze jmenovatele napiš před zlomek, změní se jeho znaménko.`, latex: `${akt} = ${bezMinusu}` });
    akt = bezMinusu;
  }
  if (!stejne) {
    const popis: string[] = [];
    if (roz.length) popis.push(`Rozlož jmenovatele na součin: ${roz.join(', ')}.`);
    popis.push(`Společný jmenovatel je ${$(jt)}: obsahuje každého činitele všech jmenovatelů v nejvyšší mocnině, v jaké se vyskytuje.`);
    const rozs = cit.filter((x) => !jeJedna(x.k)).map((x) => `${$(x.c.tex)} ${cim(x.k)}`);
    popis.push(`Rozšiř ${rozs.join(', ')}:`);
    const zlomky = texSouctu(cit.map((x) => ({ zn: x.zn * x.c.zn, t: `\\frac{${x.t}}{${jt}}` })));
    kroky.push({ popis: popis.join(' '), latex: `${akt} = ${zlomky}` });
    akt = zlomky;
  }
  const jeden = texSouctu(cit.map((x) => ({ zn: x.zn * x.c.zn, t: x.holy && x.zn * x.c.zn < 0 ? `(${x.t})` : x.t })));
  const minus = cit.some((x) => x.zn * x.c.zn < 0 && x.mn.length > 1);
  const st = sum.length ? texMn(sum) : '0';
  const mez = jeden === st ? '' : `\\frac{${jeden}}{${jt}} = `;
  kroky.push({
    popis: `${stejne ? 'Jmenovatelé jsou stejní. Čitatele napiš na jednu zlomkovou čáru' : 'Napiš všechno na jednu zlomkovou čáru'}${minus ? ', odčítaný čitatel dej do závorky: minus změní znaménko každého jeho členu' : ''}. Pak čitatele uprav, jmenovatele jen opiš.`,
    latex: `${akt} = ${mez}${sum.length ? `\\frac{${st}}{${jt}}` : '0'}`,
  });
  if (!sum.length) return { c: { k: 0, e: {}, f: [] }, j: JEDNA };
  const { F, jak } = rozlozFak(sum);
  const L = lom(F, J);
  const { D } = zkratLom(L);
  const bezRoz = `\\frac{${st}}{${jt}}`;
  if (!jeJedna(D)) return kratKroky(bezRoz, { tex: st, jak }, null, L, kroky, false);
  if (texLom(L) !== bezRoz) kroky.push({ popis: `Čitatele ještě rozlož, ať vidíš, jestli jde zlomek zkrátit: ${rozkladText(st, F, jak)}. Společného činitele se jmenovatelem nemá, zkrátit nejde.`, latex: `${bezRoz} = ${texLom(L)}` });
  return L;
}

function retez(u: UzelV, op: '·' | ':', out: { op: '·' | ':'; u: UzelV }[] = []) {
  if (u.t === 'o' && (u.op === '·' || u.op === ':') && maJmenovatel(u)) {
    retez(u.a, op, out);
    out.push({ op: u.op, u: u.b });
  } else out.push({ op, u });
  return out;
}

/** Činitel v součinu: součet do závorky, záporný součin také. */
const vSoucinu = (F: Fak, prvni: boolean) => (jeSoucet(F) || (F.k < 0 && !prvni) ? `(${texFak(F)})` : texFak(F));

function soucinKroky(vlevo: string, casti: { op: '·' | ':'; c: Omit<Clenek, 'zn'> }[], kroky: Krok[]): Lom {
  let akt = vlevo;
  const zl1 = (c: Omit<Clenek, 'zn'>, i: number) => (!c.jm && jeJedna(c.L.j) && (jeSoucet(c.L.c) || mnFak(c.L.c).length > 1) && !/^\(.*\)$/.test(c.tex) ? `(${c.tex})` : i && c.tex.startsWith('-') ? `\\left(${c.tex}\\right)` : c.tex);
  const zapis = casti.map((x, i) => (i ? ` ${x.op === '·' ? '\\cdot' : ':'} ` : '') + zl1(x.c, i)).join('');
  if (zapis !== vlevo && kroky.some((k) => k.latex && !k.latex.includes('\\neq'))) akt = zapis;
  const dily: { L: Lom; tex: string; c: Omit<Clenek, 'zn'>; obr: boolean }[] = casti.map((x) => {
    if (x.op === '·') return { L: x.c.L, tex: x.c.tex, c: x.c, obr: false };
    if (x.c.L.c.k === 0) throw new ChybaL('Dělí se tu nulou, výraz nemá smysl pro žádné číslo.');
    const L = lom(x.c.L.j, x.c.L.c);
    const tex = x.c.jm && x.c.ct ? `\\frac{${x.c.jm.tex}}{${x.c.ct.tex}}` : texLom(L);
    return { L, tex, c: x.c, obr: true };
  });
  if (casti.some((x) => x.op === ':')) {
    const t = dily.map((d, i) => (i ? ' \\cdot ' : '') + (d.obr ? d.tex : zl1(d.c, i))).join('');
    kroky.push({ popis: `Dělit zlomkem znamená násobit převráceným zlomkem: u dělitele vyměň čitatele a jmenovatele.`, latex: `${akt} = ${t}` });
    akt = t;
  }
  const c = dily.map((d) => d.L.c);
  const j = dily.map((d) => d.L.j);
  const C = c.reduce(kratFak, JEDNA);
  const J = j.reduce(kratFak, JEDNA);
  if (C.k === 0) {
    kroky.push({ popis: 'Jeden činitel je nula, a tak je nula celý součin.', latex: `${akt} = 0` });
    return { c: { k: 0, e: {}, f: [] }, j: JEDNA };
  }
  const roz = [...new Set(casti.flatMap((x) => [x.c.ct, x.c.jm]).filter((x): x is { tex: string; jak: Zpusob[] } => !!x && x.jak.length > 0).map((x) => rozkladText(x.tex, rozlozFak(naCela(mnTex(x.tex)).m).F, x.jak)))].filter(Boolean);
  const pis = (a: Fak[]) => {
    const b = a.filter((F) => !jeJedna(F));
    if (!b.length) return '1';
    return b.length === 1 ? texFak(b[0]) : b.map((F, i) => vSoucinu(F, i === 0)).join(' \\cdot ');
  };
  const jm = pis(j);
  const jeden = jm === '1' ? pis(c) : `\\frac{${pis(c)}}{${jm}}`;
  kroky.push({ popis: `Násob čitatele čitatelem a jmenovatele jmenovatelem, ale součiny zatím neroznásobuj.${roz.length ? ` Všechno, co jde, rozlož na součin: ${roz.join(', ')}.` : ''}`, latex: `${akt} = ${jeden}` });
  const L = lom(C, J);
  const { L: V, D } = zkratLom(L);
  if (jeJedna(D)) {
    const t = texLom(V);
    if (t !== jeden) kroky.push({ popis: 'Zkrátit nejde nic. Součin zapiš přehledně:', latex: `${jeden} = ${t}` });
    return V;
  }
  kroky.push({ popis: `Zkrať společné činitele: ${seznamCinitelu(D)}.`, latex: `${jeden} = ${texLom(V)}` });
  return V;
}

/** Úprava výrazu s lomenými výrazy; kroky se přidávají, výsledek je zkrácený. */
function uprav(u0: UzelV, kroky: Krok[]): Lom {
  const u = bezZav(u0);
  if (!maJmenovatel(u) && u.t !== 'frac' && !(u.t === 'o' && (u.op === '+' || u.op === '-'))) return zkratLom(lomZUzlu(u)).L;
  if (u.t === 'neg') {
    const L = opacny(uprav(u.v, kroky));
    kroky.push({ popis: 'Nezapomeň na minus před celým výrazem:', latex: `${texV(u)} = ${texLom(L)}` });
    return L;
  }
  if (u.t === 'frac') {
    if (!maZlomek(u.c) && !maZlomek(u.j)) {
      const c = cast(u, kroky);
      return kratKroky(c.tex, c.ct ?? null, c.jm ?? null, c.L, kroky, true);
    }
    kroky.push({ popis: 'Tohle je složený lomený výraz: hlavní zlomková čára znamená dělení. Nejdřív uprav čitatele a jmenovatele zvlášť, pak je vyděl.' });
    const a = cast(u.c, kroky);
    const b = cast(u.j, kroky);
    return soucinKroky(texV(u), [
      { op: '·', c: a },
      { op: ':', c: b },
    ], kroky);
  }
  if (u.t === 'pow') {
    const a = cast(u.a, kroky);
    const Z = zkratLom(a.L).L;
    let r: Lom = { c: JEDNA, j: JEDNA };
    for (let i = 0; i < u.n; i++) r = { c: kratFak(r.c, Z.c), j: kratFak(r.j, Z.j) };
    kroky.push({ popis: `Umocni zlomek: umocni čitatele i jmenovatele${jeJedna(zkratLom(a.L).D) ? '' : ' (zlomek v závorce nejdřív zkrať)'}.`, latex: `${texV(u)} = ${texLom(r)}` });
    return r;
  }
  if (u.t === 'o' && (u.op === '·' || u.op === ':')) {
    const r = retez(u, '·').map((x) => ({ op: x.op, c: cast(x.u, kroky) }));
    return soucinKroky(texV(u), r, kroky);
  }
  // součet a rozdíl
  const casti: Clenek[] = rozloz(u).map((c) => ({ zn: c.zn, ...cast(c.u, kroky) }));
  const slozene = casti.some((c, i) => c.tex !== texV(bezZav(rozloz(u)[i].u)));
  const vlevo = slozene ? texSouctu(casti.map((c) => (c.tex.startsWith('-') ? { zn: -c.zn, t: c.tex.slice(1) } : { zn: c.zn, t: c.tex }))) : texV(u);
  return zkratLom(soucetKroky(vlevo, casti, kroky)).L;
}

/** Zkouška: zadání i výsledek pro jedno povolené číslo. */
function zkouskaUpravy(u: UzelV, vys: string, p: Podminka[]): Krok | null {
  const pr = promenne(u);
  if (!pr.length || pr.length > 2) return null;
  const v = prectiLom(vys);
  for (const [a, b] of [[2, 1], [1, 2], [3, 1], [4, 1], [5, 2], [6, 1]]) {
    const h: Record<string, string> = {};
    pr.forEach((x, i) => (h[x] = String(i ? b : a)));
    if (p.some((q) => q.x && q.hodnota && q.hodnota.c === Number(h[q.x]) * q.hodnota.j)) continue;
    try {
      const A = hodnotaPostup(u, h);
      const B = hodnotaPostup(v, Object.fromEntries(promenne(v).map((x) => [x, h[x]])));
      if (A.vysl.c * B.vysl.j !== B.vysl.c * A.vysl.j) throw new Error('Zkouška lomeného výrazu nevyšla.');
      if (A.vysl.c === 0) continue;
      return { popis: `Zkouška dosazením: zvol povolené číslo, třeba ${pr.map((x) => $(`${x} = ${h[x]}`)).join(' a ')}. Zadání i výsledek musí mít stejnou hodnotu: obojí vyjde ${$(texCislo(A.vysl))}.` };
    } catch (e) {
      if (e instanceof ChybaV || e instanceof ChybaP) continue;
      throw e;
    }
  }
  return null;
}

/** Úprava lomeného výrazu: podmínky, krácení, sčítání, odčítání, násobení, dělení, složený výraz. */
export function upravLom(zapis: string, volby: { zkouska?: boolean; bezPodminek?: boolean } = {}): ReseniL {
  const u = prectiLom(zapis);
  if (promenne(u).length > 3) throw new ChybaL('Výraz má moc proměnných, nejvýš tři.');
  const { krok, p } = podminkyKrok(u);
  const kroky: Krok[] = krok ? [krok] : [];
  const L = zkratLom(uprav(u, kroky)).L;
  if (!rovneLom(L, lomZUzlu(u))) throw new Error(`Úprava výrazu ${zapis} nevyšla.`);
  const zadaniTex = texV(u);
  const vysTex = texLom(L);
  const vysText = textLom(L);
  if (volby.zkouska) {
    const z = zkouskaUpravy(u, vysText, p);
    if (z) kroky.push(z);
  }
  if (!kroky.length) kroky.push({ popis: 'Ve výrazu není nic, čím by se dělilo proměnnou, a je už upravený.' });
  return { kroky, zadaniTex, zaverTex: `${p.length && !volby.bezPodminek ? `${texPodminky(p)}\\text{:}\\quad ` : ''}${zadaniTex} = ${vysTex}`, vysTex, vysText, vysl: L, podminky: p };
}

const rovneLom = (a: Lom, b: Lom) => rovnaMn(kratMn(mnFak(a.c), mnFak(b.j)), kratMn(mnFak(b.c), mnFak(a.j)));

// ---------------------------------------------------------------------------
// Kdy má výraz smysl, rozšiřování

/** Pro která čísla nemá výraz smysl: rozklad jmenovatele a nulové hodnoty činitelů. */
export function smyslLom(zapis: string): ReseniL {
  const u = prectiLom(zapis);
  const zadaniTex = texV(u);
  const d = delitele(u);
  const p = podminky(u);
  if (!d.length) throw new ChybaL('Ve výrazu se nedělí proměnnou, smysl má pro každé číslo.');
  const kroky: Krok[] = [{ popis: `Nulou dělit nelze. Výraz nemá smysl pro čísla, pro která je nula ${d.length > 1 ? 'některý z výrazů' : 'výraz'} ${vyjmenuj(d.map((x) => $(x.tex)))}, ${d.length > 1 ? 'kterými' : 'kterým'} se dělí. Na čitateli nezáleží.` }];
  for (const x of d) {
    const r = rozkladText(x.tex, x.F, x.jak);
    if (r) kroky.push({ popis: `Rozlož jmenovatele na součin (${x.jak.map((j) => ZPUSOB[j]).join(', pak ')}):`, latex: `${x.tex} = ${texFak(x.F)}` });
  }
  const cin = new Map<string, string>();
  for (const x of d) {
    for (const v of Object.keys(x.F.e)) cin.set(v, `${v} = 0`);
    for (const f of x.F.f) {
      const q = podminkaCinitele(f.m);
      const t = texMn(f.m);
      if (q) cin.set(t, `${t} = 0 \\quad\\Rightarrow\\quad ${q.tex.replace('\\neq', '=')}`);
      else kroky.push({ popis: `Výraz ${$(t)} není nula nikdy: druhá mocnina není záporná a přičítá se k ní kladné číslo.` });
    }
  }
  const radky = [...cin.values()];
  if (radky.length) kroky.push({ popis: radky.length > 1 ? 'Součin je nula, právě když je nula aspoň jeden jeho činitel. Zjisti to pro každého zvlášť:' : 'Najdi číslo, pro které je jmenovatel nula:', latex: radky.length > 1 ? `\\begin{gathered} ${radky.join(' \\\\ ')} \\end{gathered}` : radky[0] });
  const L = zkratLom(lomZUzlu(u)).L;
  const zaverTex = p.length ? `\\text{Výraz má smysl pro } ${texPodminky(p)}` : '\\text{Výraz má smysl pro každé číslo.}';
  if (p.length) kroky.push({ popis: 'Tahle čísla musíš vyloučit, pro všechna ostatní výraz smysl má:', latex: texPodminky(p) });
  return { kroky, zadaniTex, zaverTex, vysTex: texPodminky(p), vysText: '', vysl: L, podminky: p };
}

/** Rozšíření lomeného výrazu na daného jmenovatele; citatel je nový čitatel. */
export function rozsirLom(zapis: string, novy: string): ReseniL & { citatel: Mn; krat: Fak } {
  const u = bezZav(prectiLom(zapis));
  const n = prectiLom(novy);
  if (u.t !== 'frac') throw new ChybaL('Rozšiřuj jeden zlomek, třeba 3/(x - 2).');
  const c = mnZUzlu(u.c);
  const J = rozlozFak(naCela(mnZUzlu(u.j)).m).F;
  const N = rozlozFak(naCela(mnZUzlu(n)).m);
  const D = nsdFak(J, N.F);
  if (!jeJedna(delFak(J, { ...D, k: J.k })) || N.F.k % J.k) throw new ChybaL('Nový jmenovatel musí být násobkem původního.');
  const k = delFak(N.F, J);
  const cit = kratMn(c, mnFak(k));
  const p = podminky({ t: 'frac', c: u.c, j: n });
  const nt = texV(n);
  const kt = texFak(k);
  const roz = rozkladText(nt, N.F, N.jak);
  const kroky: Krok[] = [{ popis: `Zjisti, čím byl jmenovatel ${$(texV(u.j))} vynásobený.${roz ? ` Nového jmenovatele rozlož na součin: ${roz}.` : ''} Chybí v něm činitel ${$(kt)}.` }];
  const F = rozsirenyCitatel(rozlozFak(naCela(c).m).F, k);
  const ct = texMn(cit);
  const mez = `${F.zn < 0 ? '-' : ''}${F.t}`;
  kroky.push({ popis: `Vynásob ${cim(k)} čitatele i jmenovatele, hodnota zlomku se nezmění:`, latex: `${texV(u)} = \\frac{${mez}}{${texFak(kratFak(J, k))}}${mez === ct ? '' : ` = \\frac{${ct}}{${nt}}`}` });
  const zadaniTex = `${texV(u)} = \\frac{?}{${nt}}`;
  return { kroky, zadaniTex, zaverTex: `\\frac{?}{${nt}}\\text{:}\\quad ? = ${ct}`, vysTex: ct, vysText: ct, vysl: lomZUzlu(u), podminky: p, citatel: cit, krat: k };
}

// ---------------------------------------------------------------------------
// Rovnice s neznámou ve jmenovateli

export interface ReseniLR extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  x: string;
  druh: DruhReseni;
  /** řešení, když má rovnice právě jedno */
  koren?: Zlomek;
  /** kořen upravené rovnice, který vyloučily podmínky */
  nepravy?: Zlomek;
  podminky: Podminka[];
  /** upravená rovnice bez zlomků */
  bezZlomku: string;
}

/** Přečte rovnici, kde smí být neznámá i ve jmenovateli. */
export function prectiLomRovnici(s: string): Rovnice {
  const casti = s.replace(/[−–]/g, '-').split('=');
  if (casti.length !== 2 || !casti[0].trim() || !casti[1].trim()) throw new ChybaL('Rovnice musí mít jedno rovnítko a něco na obou stranách, třeba 6/x = 2.');
  const l = prectiLom(casti[0]);
  const p = prectiLom(casti[1]);
  const pr = [...new Set([...promenne(l), ...promenne(p)])].sort();
  if (!pr.length) throw new ChybaL('V rovnici chybí neznámá. Napiš ji písmenem, třeba 6/x = 2.');
  if (pr.length > 1) throw new ChybaL(`Rovnice má mít jednu neznámou, tady jsou ${pr.join(', ')}.`);
  return { l, p, x: pr[0] };
}

/** Řešení rovnice s neznámou ve jmenovateli: podmínky, vynásobení společným jmenovatelem, lineární rovnice, porovnání s podmínkami, zkouška. */
export function resLomRovnici(zapis: string, volby: { zkouska?: boolean } = {}): ReseniLR {
  const R = prectiLomRovnici(zapis);
  const { x } = R;
  const zadaniTex = `${texV(R.l)} = ${texV(R.p)}`;
  // podmínky obou stran najednou
  const oba: UzelV = { t: 'o', op: '+', a: R.l, b: R.p };
  const { krok, p } = podminkyKrok(oba, 'rovnice');
  const kroky: Krok[] = krok ? [krok] : [];

  // jednotlivé členy; zlomky, které jdou zkrátit, a složitější části se nejdřív upraví
  let zmena = false;
  const strana = (u: UzelV): Clenek[] =>
    rozloz(u).map((c) => {
      const pred = kroky.length;
      let d: Clenek = { zn: c.zn, ...cast(c.u, kroky) };
      const D = zkratLom(d.L).D;
      if (d.jm && d.L.c.k !== 0 && (D.f.length || Object.keys(D.e).length)) d = { zn: c.zn, tex: '', L: kratKroky(d.tex, d.ct ?? null, d.jm, d.L, kroky, false) };
      if (!d.tex) d.tex = texLom(d.L);
      if (kroky.length > pred) zmena = true;
      return d;
    });
  const l = strana(R.l);
  const pr = strana(R.p);
  const pis = (a: Clenek[]) => texSouctu(a.map((c, i) => (c.tex.startsWith('-') ? { zn: -c.zn, t: c.tex.slice(1) } : { zn: c.zn, t: (i || c.zn < 0) && !c.jm && jeJedna(c.L.j) && mnFak(c.L.c).length > 1 ? `(${c.tex})` : c.tex })));
  const lt = zmena ? pis(l) : texV(R.l);
  const pt = zmena ? pis(pr) : texV(R.p);

  // členy bez závorek a bez podobných členů rovnou od nejvyšší mocniny: 6 + 2x → 2x + 6
  const cti = (tex: string) => {
    const t = tex.replace(/\\,/g, ''); // mezery v číslech: 28\,800
    const u = prectiMn(t);
    const m = mnZUzlu(u);
    return m.length > 1 && m.length === rozloz(u).length && !t.includes('(') ? prectiMn(texMn(m)) : u;
  };
  const J = nsnFak([...l, ...pr].map((c) => c.L.j));
  let l2 = lt;
  let p2 = pt;
  if (!jeJedna(J)) {
    const nas = (a: Clenek[]) => {
      const t = a
        .map((c) => ({ c, ...rozsirenyCitatel(c.L.c, delFak(J, c.L.j)) }))
        .filter((v, _i, vse) => v.mn.length || vse.length === 1)
        .map((v) => ({ zn: v.zn * v.c.zn, t: v.holy && v.zn * v.c.zn < 0 ? `(${v.t})` : v.t }));
      return t.length ? texSouctu(t) : '0';
    };
    l2 = texV(cti(nas(l)));
    p2 = texV(cti(nas(pr)));
    const roz = [...new Set([...l, ...pr].filter((c) => c.jm).map((c) => rozkladText(c.jm!.tex, rozlozFak(naCela(mnTex(c.jm!.tex)).m).F, c.jm!.jak)))].filter(Boolean);
    const jt = texFak(J);
    const jednoduchy = !roz.length || !!krok;
    const opacne = [...l, ...pr].filter((c) => c.jm && rozlozFak(naCela(mnTex(c.jm.tex)).m).F.k < 0);
    const vic = [...l, ...pr].some((c) => jeJedna(c.L.j) && c.L.c.k !== 0);
    kroky.push({
      popis: `${jednoduchy ? '' : `Rozlož jmenovatele: ${roz.join(', ')}. `}Vynásob obě strany společným jmenovatelem ${$(jt)}. ${p.length ? 'Pro povolená čísla není nula, a tak je to ekvivalentní úprava. ' : ''}Násob každý člen${vic ? ', i ten bez zlomku' : ''}; jmenovatelé se zkrátí a zlomky zmizí.${[...l, ...pr].some((c) => mnFak(c.L.c).length > 1) ? ' Čitatele s více členy drž v závorce.' : ''}${opacne.map((c) => ` Jmenovatel ${$(c.jm!.tex)} je opačný ke společnému jmenovateli nebo jeho části, a tak se u tohoto zlomku změní znaménko.`).join('')}`,
      latex: dvaRadky([lt, pt], [l2, p2], `\\cdot ${jeSoucet(J) ? `(${jt})` : jt}`),
    });
  }
  const L = cti(l2);
  const P = cti(p2);
  const rozdil = soucetMn(mnZUzlu(L), opacnyMn(mnZUzlu(P)));
  if (stupenMn(rozdil) > 1) throw new ChybaL(`Po odstranění zlomků vyjde rovnice $${l2} = ${p2}$, ve které zůstane ${x}^2 nebo vyšší mocnina. Kvadratické rovnice se učí až na střední škole.`);
  const r = resRovnici({ l: L, p: P, x });
  kroky.push(...r.kroky.filter((k) => !k.popis.startsWith('Neznámá už je sama')));
  if (r.druh === 'vse') kroky[kroky.length - 1] = { popis: `Neznámá z rovnice zmizela a zbyla rovnost, která platí vždycky. Rovnici splní každé číslo, pro které má smysl.` };
  const zak = p.flatMap((q) => (q.hodnota ? [q.hodnota] : []));
  const spol = { kroky, zadaniTex, x, podminky: p, bezZlomku: `${l2} = ${p2}` };
  if (r.druh === 'zadne') return { ...spol, zaverTex: NEMA, druh: 'zadne' };
  if (r.druh === 'vse') {
    const bez = zak.map((z) => texCislo(z)).join(',\\ ');
    if (zak.length) kroky.push({ popis: 'Vyluč čísla, která zakazují podmínky:', latex: texPodminky(p) });
    return { ...spol, zaverTex: zak.length ? `\\text{Řešením je každé číslo kromě } ${bez}` : '\\text{Řešením je každé číslo.}', druh: 'vse' };
  }
  const v = r.koren!;
  const vt = texCislo(v);
  if (zak.some((z) => rovnaSe(z, v))) {
    kroky.push({ popis: `Porovnej výsledek s podmínkami. Číslo ${$(`${x} = ${vt}`)} jsi v prvním kroku vyloučil/a, protože by se dělilo nulou. Řešením původní rovnice proto být nemůže a jiné číslo nevyšlo: rovnice nemá řešení.` });
    return { ...spol, zaverTex: NEMA, druh: 'zadne', nepravy: v };
  }
  if (p.length) kroky.push({ popis: `Porovnej výsledek s podmínkami: ${$(`${x} = ${vt}`)} mezi vyloučenými čísly není, vyhovuje.`, latex: `${x} = ${vt} \\qquad ${texPodminky(p)}` });
  if (volby.zkouska) {
    const z = zkouskaKrok(R, v);
    if (!z.plati) throw new Error(`Zkouška rovnice ${zapis} nevyšla.`);
    kroky.push(z);
  }
  return { ...spol, zaverTex: `${x} = ${vt}`, druh: 'jedno', koren: v };
}
const NEMA = '\\text{Rovnice nemá řešení.}';

// ---------------------------------------------------------------------------
// Kontrola odpovědi

const maSoucetZlomku = (u: UzelV): boolean => {
  const c = rozloz(bezZav(u));
  if (c.length > 1) return c.some((x) => maJmenovatel(x.u) || bezZav(x.u).t === 'frac');
  const v = bezZav(c[0].u);
  if (v.t === 'frac') return maJmenovatel(v.c) || maJmenovatel(v.j);
  if (v.t === 'o') return v.op === ':' || maSoucetZlomku(v.a) || maSoucetZlomku(v.b);
  if (v.t === 'pow') return maSoucetZlomku(v.a);
  return false;
};

/** Kontrola lomeného výrazu: musí se rovnat, být jeden zlomek a být zkrácený. */
export function zkontrolujLom(spravne: string, vstup: string, chyby: ChybaOdpovedi[] = []): Hodnoceni {
  const S = lomZUzlu(prectiLom(spravne));
  let u: UzelV;
  let L: Lom;
  try {
    u = prectiLom(vstup);
  } catch (e) {
    if (e instanceof ChybaV) return { stav: 'neplatne', zprava: e.message };
    throw e;
  }
  try {
    L = lomZUzlu(u);
  } catch {
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (!rovneLom(L, S)) {
    for (const ch of chyby) if (rovneLom(L, lomZUzlu(prectiLom(ch.vyraz)))) return { stav: 'spatne', zprava: ch.zprava };
    if (rovneLom(L, opacny(S))) return { stav: 'spatne', zprava: 'Vyšel ti opačný výraz. Zkontroluj znaménka: minus před zlomkem nebo opačné závorky, třeba $3 - x = -(x - 3)$.' };
    if (S.c.k && rovneLom(L, { c: S.j, j: S.c })) return { stav: 'spatne', zprava: 'Máš obráceně čitatele a jmenovatele. Co zůstalo dole, patří pod zlomkovou čáru.' };
    return { stav: 'spatne', zprava: `${SPATNE} Zkouška ti poradí: dosaď za proměnnou povolené číslo do zadání i do svého výsledku, musí vyjít stejně.` };
  }
  if (maSoucetZlomku(u)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zapiš výsledek jako jeden zlomek bez dalšího sčítání a dělení.' };
  const { D } = zkratLom(L);
  if (!jeJedna(D) && L.c.k !== 0) return { stav: 'zkratit', zprava: `Hodnota sedí, ale zlomek jde ještě zkrátit: společný činitel čitatele a jmenovatele je ${seznamCinitelu(D)}.` };
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Zápis žáka „nemá řešení“. */
export const jeNemaReseni = (s: string) => /^(rovnice\s+)?(nem[aá]\s+[rř]e[sš]en[ií]|[zž][aá]dn[eé](\s+[rř]e[sš]en[ií])?|∅|\{\s*\})\.?$/i.test(s.trim());

/** Kořen rovnice s neznámou ve jmenovateli, nebo „nemá řešení“ (spravne = null). */
export function zkontrolujKorenL(rovnice: string, spravne: Zlomek | null, vstup: string): Hodnoceni {
  const R = prectiLomRovnici(rovnice);
  const { x } = R;
  let s = vstup.trim().replace(/[−–]/g, '-');
  if (jeNemaReseni(s)) {
    if (!spravne) return { stav: 'spravne', zprava: 'Správně!' };
    return { stav: 'spatne', zprava: 'Tahle rovnice řešení má. Zkontroluj úpravy a porovnej výsledek s podmínkami ještě jednou.' };
  }
  const m = s.match(/^([a-zA-Z])\s*=\s*(.*)$/);
  if (m) {
    if (m[1] !== x) return { stav: 'neplatne', zprava: `Neznámá v rovnici je ${x}. Napiš třeba ${x} = 3, nebo jen číslo.` };
    s = m[2];
  }
  const p = precti(s);
  if (!p) return { stav: 'neplatne', zprava: `Napiš jedno číslo, třeba ${x} = 3 nebo ${x} = 2/3. Když řešení neexistuje, napiš „nemá řešení“.` };
  if (spravne && rovnaSe(p.hodnota, spravne)) {
    if (p.zapis === 'zlomek' && zkrat(p.hodnota).j !== p.hodnota.j) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
    return { stav: 'spravne', zprava: 'Správně!' };
  }
  const t = texCislo(p.hodnota);
  if (podminky({ t: 'o', op: '+', a: R.l, b: R.p }).some((q) => q.hodnota && rovnaSe(q.hodnota, p.hodnota))) {
    return { stav: 'spatne', zprava: `Pro ${$(`${x} = ${t}`)} by byl některý jmenovatel nula. Tohle číslo podmínky zakazují, řešením být nemůže.` };
  }
  try {
    const z = zkouskaKrok(R, p.hodnota);
    if (!z.plati) return { stav: 'spatne', zprava: `To není správně. Dosaď ${$(`${x} = ${t}`)} do původní rovnice: levá a pravá strana nevyjdou stejně. Zkus to znovu, nebo si nech poradit.` };
  } catch (e) {
    if (!(e instanceof ChybaV || e instanceof ChybaP)) throw e;
  }
  return { stav: 'spatne', zprava: SPATNE };
}

/** Náhled zápisu pro pole odpovědi a kalkulačku; null, když zápisu nerozumí. */
export function nahledL(s: string): string | null {
  const c = s.split('=');
  if (c.length > 2) return null;
  try {
    return c.map((t) => (t.trim() ? texV(prectiLom(t)) : '')).join(' = ');
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

export type ZadaniL =
  /** pro která čísla nemá výraz smysl, např. {{ typ: 'smysl', zapis: '(x + 2)/((x - 1)(x + 4))' }} */
  | { typ: 'smysl'; zapis: string }
  /** úprava lomeného výrazu, např. {{ typ: 'uprav', zapis: 'x/(x - 5) + 2/x' }} */
  | { typ: 'uprav'; zapis: string; zkouska?: boolean }
  /** rozšíření na daného jmenovatele, např. {{ typ: 'rozsir', zapis: '3/(x - 2)', jmenovatel: 'x^2 - 4' }} */
  | { typ: 'rozsir'; zapis: string; jmenovatel: string }
  /** rovnice s neznámou ve jmenovateli, např. {{ typ: 'rovnice', zapis: '3/(x - 1) = 2/x', zkouska: true }} */
  | { typ: 'rovnice'; zapis: string; zkouska?: boolean };

export function resL(z: ZadaniL): { r: ReseniZobrazeni & { zadaniTex: string; zaverTex: string }; titulek: string[] } {
  switch (z.typ) {
    case 'smysl': {
      const r = smyslLom(z.zapis);
      return { r, titulek: ['kdy má smysl výraz ', r.zadaniTex, '?'] };
    }
    case 'uprav': {
      const r = upravLom(z.zapis, { zkouska: z.zkouska });
      return { r, titulek: ['uprav ', r.zadaniTex] };
    }
    case 'rozsir': {
      const r = rozsirLom(z.zapis, z.jmenovatel);
      return { r, titulek: ['doplň čitatele ', r.zadaniTex] };
    }
    case 'rovnice': {
      const r = resLomRovnici(z.zapis, { zkouska: z.zkouska });
      return { r, titulek: ['', r.zadaniTex] };
    }
  }
}

