// Racionální čísla a periodická čísla (téma 2.12): co je racionální číslo a jak ho zapsat,
// opačné číslo a absolutní hodnota, porovnání a seřazení (i záporných zlomků a desetinných čísel),
// sčítání, odčítání, násobení a dělení se znaménky, pořadí operací a převod periodického čísla
// na zlomek. Všechno s postupem, jak ho žák píše do sešitu, a přesně (zlomky v celých číslech).
//
// Pojmy, pravidla a příklady ověřeny ze sedmi zdrojů, které se shodují:
//   - M. Krynický: Matematika pro 7. ročník, lekce 2.2.30 Racionální čísla (realisticky.cz):
//     „Racionální čísla můžeme zapsat zlomkem jako podíl celého čísla a přirozeného čísla.
//     Značíme je Q.“; 1,2 : 1,44 = 5/6 = 0,83̄; 0,3 : 0,18 = 5/3 = 1,6̄; 0,09 : 0,027 = 10/3 = 3,3̄;
//   - M. Krynický: Matematika pro SŠ, lekce 1.2.3 a 1.2.4 Racionální čísla I a II: „Racionální jsou
//     všechna čísla, která můžeme zapsat ve tvaru zlomku p/q, kde p ∈ Z, q ∈ N“; 2/3 = 6/9 = 36/54
//     je jedno racionální číslo; další zápisy: desetinné číslo, nekonečný periodický rozvoj
//     s vyznačenou periodou, smíšené číslo; 9/11 = 0,8̄1̄ „ryze periodický rozvoj, perioda je 81“,
//     11/12 = 0,916̄ „neryze periodický rozvoj, perioda 6, předperioda 91“; převrácené číslo
//     k −1/12 je −12; −2 4/5 = −(2 + 4/5) = −14/5; −25/3 = −8 1/3; porovnání převodem
//     na společného jmenovatele nebo na desetinná čísla (1/3 < 0,34 < 11/32); „Vzdálenost čísla
//     od počátku se rovná jeho absolutní hodnotě, kladná čísla kreslíme napravo, záporná nalevo.“
//     „Každé racionální číslo dokážeme zobrazit na osu.“;
//   - Matematika 7, Racionální čísla (matika-note7.websnadno.cz): „Každé číslo, které lze vyjádřit
//     jako podíl dvou celých čísel, je číslo racionální.“ 14 : 2 = 7, 4 : 5 = 0,8, 8 : 3 = 2,666…
//     ryze periodické, 4229 : 3300 = 1,28151515… neryze periodické (perioda 15, předperioda 28);
//     „Při počítání s racionálními čísly vlastně využíváme poznatky, které jsme získali při výpočtech
//     s čísly desetinnými, zlomky a čísly celými.“;
//   - ZŠ Kasejovice, Opakování učiva 7. ročníku: periodické číslo na zlomek: „per. číslo vynásobíme
//     10 → 10 · 0,3̄ = 3,3̄, pak odečteme od 0,3̄“, „rozdíl 3,3̄ − 0,3̄ = 3 (celé číslo!)“, 9 · číslo = 3,
//     číslo = 3/9 = 1/3; racionální čísla: znaménko patří k číslu, absolutní hodnota je vzdálenost
//     od nuly, −35,64 + 41,29 = 5,65, −201,42 + 184,24 = −17,18, pravidla pro znaménka u násobení
//     a dělení;
//   - O. Holpuch: Převod periodických desetinných čísel na zlomek (SPŠ strojnická Olomouc, 2012):
//     perioda se značí pruhem, „Každé desetinné periodické číslo je číslem racionálním“;
//     0,1̄2̄ = 12/99 = 4/33 („každou číslici periody nahradíme číslicí 9“), 0,002̄2̄0̄ = 220/99900
//     = 11/4995 (za devítky přidáme tolik nul, kolik číslic předchází periodě), 2,03̄0̄5̄ = 2 + 305/9990
//     = 2 + 61/1998 = 4057/1998;
//   - Katedra matematiky PF UJEP: Aritmetika s didaktikou II, přednáška 10: racionální čísla jsou
//     zlomky s celým čitatelem a nenulovým jmenovatelem; rozvoje jsou „ukončené“, nebo „nekonečné
//     periodické“; 0,777… = 7/9; 1,5232323… = 3/2 + 23/990; 1 = 0,999…;
//   - M. Kučera: „Devítková“ vlastnost prvočísel (Rozhledy matematicko-fyzikální 99, 2024):
//     „Má-li číslo prázdnou předperiodu, nazýváme je ryze periodické“; 1/3 = 0,3̄, 1/6 = 0,16̄;
//     „Za periodická nepovažujeme čísla s periodou 9, neboť např. 1 = 0,9̄.“
// Výsledky testy porovnávají s příklady ze zdrojů (racionalni.test.ts).

import { jeNepravy, naSmisene, nsd, nsn, operand, tex, zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import { bezNul, mist, texD, type Des } from './desetinna.ts';
import { naDesetinne, naDesetinnePostup, naZlomekPostup, rozvoj, texRozvoj } from './prevody.ts';
import { nasobDelPostup, prevracene } from './zlomky-nasobeni.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaQ extends Error {}

const P10 = (k: number) => 10 ** k;
const $ = (t: string) => `$${t}$`;
/** Víc řádků pod sebou (dlouhý výpočet se vejde i na úzký telefon). */
const podSebou = (r: string[]) => (r.length > 1 ? `\\begin{gathered} ${r.join(' \\\\ ')} \\end{gathered}` : r[0]);

// ---------------------------------------------------------------------------
// Racionální číslo a jeho zápis

export type ZapisQ = 'cele' | 'zlomek' | 'smisene' | 'desetinne' | 'periodicke';

/** Racionální číslo tak, jak je zapsané. Hodnota h nemusí být v základním tvaru (−6/8). */
export interface Q {
  h: Zlomek;
  zapis: ZapisQ;
  /** desetinné číslo: počet desetinných míst v zápisu */
  d?: number;
  /** periodické číslo: celá část, předperioda a perioda tak, jak jsou napsané */
  cele?: string;
  pred?: string;
  perioda?: string;
}

export type Rezim = 'des' | 'zlomek';

export interface ReseniQ extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek v základním tvaru */
  vysl: Zlomek;
  /** výsledek zapsaný desetinným číslem (des), nebo zlomkem */
  rez: Rezim;
}

const absZ = (z: Zlomek): Zlomek => zl(Math.abs(z.c), z.j);
const negZ = (z: Zlomek): Zlomek => zl(z.c === 0 ? 0 : -z.c, z.j);
const plusZ = (a: Zlomek, b: Zlomek): Zlomek => zkrat(zl(a.c * b.j + b.c * a.j, a.j * b.j));
const kratZ = (a: Zlomek, b: Zlomek): Zlomek => zkrat(zl(a.c * b.c, a.j * b.j));
const delZ = (a: Zlomek, b: Zlomek): Zlomek => {
  if (b.c === 0) throw new ChybaQ('Nulou dělit nelze.');
  return zkrat(zl(a.c * b.j, a.j * b.c));
};
/** a < b → −1, a = b → 0, a > b → 1 */
export const porovnejZ = (a: Zlomek, b: Zlomek): -1 | 0 | 1 => {
  const d = a.c * b.j - b.c * a.j;
  return d < 0 ? -1 : d > 0 ? 1 : 0;
};

/** Periodické číslo z celé části, předperiody a periody (posun o periodu a odečtení). */
export function hodnotaPeriodicke(cele: string, pred: string, per: string): Zlomek {
  const jm = (P10(per.length) - 1) * P10(pred.length);
  return zkrat(zl(Number(cele) * jm + Number(pred + per) - Number(pred || '0'), jm));
}

/** Desetinné číslo s hodnotou z (z musí mít konečný rozvoj) na d míst. */
function desZ(z: Zlomek, d: number): Des {
  const n = (z.c * P10(d)) / z.j;
  if (!Number.isInteger(n)) throw new Error('desZ: hodnota nemá konečný rozvoj na tolik míst');
  return { n, d };
}

/** Konečné desetinné číslo s hodnotou z (nejvýš 6 míst), jinak null. */
export function desHodnota(z: Zlomek): Des | null {
  const x = naDesetinne(zkrat(z));
  return x && x.d <= 6 ? x : null;
}

/** Racionální číslo v LaTeXu tak, jak je zapsané. */
export function texQ(q: Q): string {
  const h = q.h;
  switch (q.zapis) {
    case 'cele':
      return String(h.c / h.j);
    case 'zlomek':
      return h.j === 1 ? String(h.c) : tex(h);
    case 'smisene':
      return tex(h, { smisene: true });
    case 'desetinne':
      return texD(desZ(h, q.d ?? 0));
    case 'periodicke':
      return `${h.c < 0 ? '-' : ''}${q.cele}{,}${q.pred}\\overline{${q.perioda}}`;
  }
}

/** Hodnota výpočtu: v režimu des desetinným číslem (když je konečné), jinak zlomkem v základním tvaru. */
export function texV(v: Zlomek, rez: Rezim): string {
  const z = zkrat(v);
  if (rez === 'des') {
    const x = desHodnota(z);
    if (x) return texD(x);
  }
  return tex(z);
}

/** Záporné číslo za znaménkem operace do závorky (u zlomku vysoké závorky). */
export const zavT = (t: string, zaporne: boolean) => (zaporne ? (t.includes('\\frac') ? `\\left(${t}\\right)` : `(${t})`) : t);

/** Číslo jako zápis Q podle hodnoty (výsledek mezikroku). */
export function qZHodnoty(v: Zlomek, rez: Rezim): Q {
  const z = zkrat(v);
  if (rez === 'des') {
    const x = desHodnota(z);
    if (x) return { h: z, zapis: x.d ? 'desetinne' : 'cele', d: x.d };
  }
  return { h: z, zapis: z.j === 1 ? 'cele' : 'zlomek' };
}

/** Opačné číslo ve stejném zápisu. */
export function opacneQ(q: Q): Q {
  return { ...q, h: negZ(q.h) };
}
export function absQ(q: Q): Q {
  return { ...q, h: absZ(q.h) };
}

// ---------------------------------------------------------------------------
// Čtení zápisu

/** Číslo na začátku textu: periodické 0,8(3), smíšené 2 1/3, zlomek 3/4, desetinné 2,5, celé 7. */
function prectiCisloNaZacatku(s: string): { q: Q; delka: number } | null {
  let m = s.match(/^(\d+)[,.](\d*)\((\d+)\)/);
  if (m) {
    const [, cele, pred, per] = m;
    if (pred.length > 4 || per.length > 6 || cele.length > 6) throw new ChybaQ('Zadej kratší periodu (nejvýš 6 číslic) a předperiodu (nejvýš 4 číslice).');
    if (/^9+$/.test(per)) throw new ChybaQ('Perioda z devítek se nepíše: třeba 0,(9) je přesně 1 a 0,4(9) je 0,5.');
    if (/^0+$/.test(per)) throw new ChybaQ('Perioda z nul nic nepřidá: číslo je konečné desetinné číslo.');
    return { q: { h: hodnotaPeriodicke(cele, pred, per), zapis: 'periodicke', cele: String(Number(cele)), pred, perioda: per }, delka: m[0].length };
  }
  m = s.match(/^(\d+) +(\d+)\/(\d+)/);
  if (m) {
    const j = Number(m[3]);
    if (j === 0) throw new ChybaQ('Jmenovatel nesmí být nula.');
    if (Number(m[2]) >= j) throw new ChybaQ(`Ve smíšeném čísle musí být zlomek menší než 1: ${m[2]}/${m[3]} není.`);
    return { q: { h: zl(Number(m[1]) * j + Number(m[2]), j), zapis: 'smisene' }, delka: m[0].length };
  }
  m = s.match(/^(\d+)\/(\d+)/);
  if (m) {
    const j = Number(m[2]);
    if (j === 0) throw new ChybaQ('Jmenovatel nesmí být nula.');
    return { q: { h: zl(Number(m[1]), j), zapis: 'zlomek' }, delka: m[0].length };
  }
  m = s.match(/^(\d+)[,.](\d+)/);
  if (m) {
    if (m[2].length > 6) throw new ChybaQ('Zadej nejvýš 6 desetinných míst.');
    const d = m[2].length;
    return { q: { h: zl(Number(m[1] + m[2]), P10(d)), zapis: 'desetinne', d }, delka: m[0].length };
  }
  m = s.match(/^\d+/);
  if (m) {
    if (m[0].length > 9) throw new ChybaQ('Zadej menší čísla.');
    return { q: { h: zl(Number(m[0])), zapis: 'cele' }, delka: m[0].length };
  }
  return null;
}

/** Úprava vstupu: jiné znaky minus a krát, LaTeX. */
function normalizujVstup(s: string): string {
  return s
    .replace(/\\cdot/g, '·')
    .replace(/\\left|\\right/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×]/g, '·')
    .replace(/÷/g, ':')
    .replace(/\s*\/\s*/g, '/')
    .trim();
}

/** Přečte jedno racionální číslo: „-3/4“, „-2 1/3“, „-0,75“, „0,8(3)“, „5“. Vrací null, když zápis nedává smysl. */
export function prectiQ(vstup: string): Q | null {
  const s = normalizujVstup(vstup);
  const minus = s.startsWith('-');
  const t = s.replace(/^[-+]\s*/, '');
  try {
    const x = prectiCisloNaZacatku(t);
    if (!x || x.delka !== t.length) return null;
    return minus ? opacneQ(x.q) : x.q;
  } catch {
    return null;
  }
}

/** Jako prectiQ, ale při chybě vyhodí výjimku s vysvětlením (pro texty a kalkulačku). */
export function q(vstup: string): Q {
  const s = normalizujVstup(vstup);
  const minus = s.startsWith('-');
  const t = s.replace(/^[-+]\s*/, '');
  const x = prectiCisloNaZacatku(t);
  if (!x || x.delka !== t.length) throw new ChybaQ(`Číslu „${vstup}“ nerozumím. Piš třeba -3/4, -2 1/3, -0,75 nebo 0,8(3).`);
  return minus ? opacneQ(x.q) : x.q;
}

// ---------------------------------------------------------------------------
// Výraz: čtení a zápis

export type Op = '+' | '-' | '·' | ':';

export type UzelQ =
  | { t: 'c'; q: Q }
  /** závorka napsaná v zadání (hran = hranatá) */
  | { t: 'z'; v: UzelQ; hran?: boolean }
  /** opačné číslo k závorce: −(…) */
  | { t: 'neg'; v: UzelQ }
  | { t: 'o'; op: Op; a: UzelQ; b: UzelQ };

const OP_TEX: Record<Op, string> = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };
type Pozice = 'start' | 'pravy' | 'krat';

/** Výraz v LaTeXu. Záporné číslo za znaménkem operace a u násobení a dělení dá do závorky. */
export function texUQ(u: UzelQ, poz: Pozice = 'start'): string {
  switch (u.t) {
    case 'c':
      return zavT(texQ(u.q), u.q.h.c < 0 && poz !== 'start');
    case 'z':
      return u.hran ? `\\left[${texUQ(u.v)}\\right]` : `\\left(${texUQ(u.v)}\\right)`;
    case 'neg': {
      const v = u.v.t === 'z' ? u.v.v : u.v;
      return `-${u.v.t === 'z' && u.v.hran ? `\\left[${texUQ(v)}\\right]` : `\\left(${texUQ(v)}\\right)`}`;
    }
    case 'o':
      if (u.op === '+' || u.op === '-') return `${texUQ(u.a, poz)} ${OP_TEX[u.op]} ${texUQ(u.b, 'pravy')}`;
      return `${texUQ(u.a, 'krat')} ${OP_TEX[u.op]} ${texUQ(u.b, 'krat')}`;
  }
}

export function hodnotaUQ(u: UzelQ): Zlomek {
  switch (u.t) {
    case 'c':
      return zkrat(u.q.h);
    case 'z':
      return hodnotaUQ(u.v);
    case 'neg':
      return negZ(hodnotaUQ(u.v));
    case 'o': {
      const a = hodnotaUQ(u.a);
      const b = hodnotaUQ(u.b);
      if (u.op === '+') return plusZ(a, b);
      if (u.op === '-') return plusZ(a, negZ(b));
      if (u.op === '·') return kratZ(a, b);
      return delZ(a, b);
    }
  }
}

function listy(u: UzelQ): Q[] {
  if (u.t === 'c') return [u.q];
  if (u.t === 'z' || u.t === 'neg') return listy(u.v);
  return [...listy(u.a), ...listy(u.b)];
}

/** Výsledek zapíšeme desetinným číslem, když jsou v zadání jen desetinná a celá čísla (aspoň jedno desetinné). */
export function rezimU(u: UzelQ): Rezim {
  const l = listy(u);
  return l.every((x) => x.zapis === 'desetinne' || x.zapis === 'cele') && l.some((x) => x.zapis === 'desetinne') ? 'des' : 'zlomek';
}

type Tok = { t: 'n'; q: Q } | { t: 'op'; v: Op } | { t: '(' | ')' | '[' | ']' };

function tokeny(vstup: string): Tok[] {
  const s = normalizujVstup(vstup);
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if (/\d/.test(ch)) {
      const x = prectiCisloNaZacatku(s.slice(i));
      if (!x) throw new ChybaQ('Tomuhle číslu nerozumím.');
      out.push({ t: 'n', q: x.q });
      i += x.delka;
      continue;
    }
    if (ch === '/') throw new ChybaQ('Zlomkovou čáru piš jen mezi dvě čísla (3/4). Dělení piš dvojtečkou.');
    if (ch === ',' || ch === '.') throw new ChybaQ('Desetinné číslo piš s nulou před čárkou: 0,5.');
    if ('+-·:'.includes(ch)) out.push({ t: 'op', v: ch as Op });
    else if ('()[]'.includes(ch)) out.push({ t: ch as '(' | ')' | '[' | ']' });
    else throw new ChybaQ(`Znaku „${ch}“ nerozumím. Piš čísla (3/4, -2,5, 1 1/2, 0,(3)), znaménka + − · : a závorky.`);
    i++;
  }
  return out;
}

/** Přečte výpočet „-1/2 + 1/3“, „(-2,5) · 0,4“, „(1/2 - 3/4) · (-4)“, „-2 1/3 : 7/9“. */
export function prectiVyrazQ(s: string): UzelQ {
  const tok = tokeny(s);
  if (!tok.length) throw new ChybaQ('Napiš příklad, třeba -1/2 + 1/3.');
  let i = 0;
  const peek = () => tok[i];

  function vyraz(): UzelQ {
    let u = clen(true);
    for (;;) {
      const x = peek();
      if (x?.t !== 'op' || (x.v !== '+' && x.v !== '-')) return u;
      i++;
      u = { t: 'o', op: x.v, a: u, b: clen(false) };
    }
  }
  function clen(znamenko: boolean): UzelQ {
    let u = cinitel(znamenko);
    for (;;) {
      const x = peek();
      if (x?.t !== 'op' || (x.v !== '·' && x.v !== ':')) return u;
      i++;
      u = { t: 'o', op: x.v, a: u, b: cinitel(false) };
    }
  }
  function zavorka(): UzelQ {
    const x = tok[i++];
    const hran = x.t === '[';
    const v = vyraz();
    const k = tok[i++];
    if (!k || k.t !== (hran ? ']' : ')')) throw new ChybaQ(`Chybí zavírací závorka ${hran ? ']' : ')'}.`);
    return { t: 'z', v, hran };
  }
  function cinitel(znamenko: boolean): UzelQ {
    const x = peek();
    if (!x) throw new ChybaQ('Příklad nečekaně končí. Nechybí na konci číslo?');
    if (x.t === 'op' && (x.v === '+' || x.v === '-')) {
      if (!znamenko) throw new ChybaQ('Dvě znaménka vedle sebe nepiš. Záporné číslo dej do závorky: 1/2 - (-1/3).');
      i++;
      const y = peek();
      if (y?.t === 'n') {
        i++;
        return { t: 'c', q: x.v === '-' ? opacneQ(y.q) : y.q };
      }
      if (y && (y.t === '(' || y.t === '[')) return x.v === '-' ? { t: 'neg', v: zavorka() } : zavorka();
      throw new ChybaQ('Za znaménkem má být číslo nebo závorka.');
    }
    if (x.t === 'n') {
      i++;
      return { t: 'c', q: x.q };
    }
    if (x.t === '(' || x.t === '[') return zavorka();
    throw new ChybaQ('Tady má být číslo nebo závorka.');
  }

  const u = vyraz();
  if (i !== tok.length) {
    const x = tok[i];
    throw new ChybaQ(x.t === ')' || x.t === ']' ? 'Je tu závorka navíc.' : 'Mezi čísly chybí znaménko operace.');
  }
  hodnotaUQ(u); // ověří dělení nulou
  return u;
}

// ---------------------------------------------------------------------------
// Převody zápisů před počítáním

/** Zlomek se zlomkovou čarou tak, jak je (nekrácený), celé číslo bez čáry. */
const texZr = (v: Zlomek) => (v.j === 1 || v.c === 0 ? String(v.c / v.j) : `${v.c < 0 ? '-' : ''}\\frac{${Math.abs(v.c)}}{${v.j}}`);

/**
 * Smíšená čísla na nepravé zlomky, v režimu zlomek i desetinná a periodická čísla na zlomky.
 * Vrátí hodnoty, se kterými se dál počítá (nemusí být v základním tvaru, třeba −6/8).
 */
function prevody(qs: Q[], rez: Rezim, kroky: Krok[]): Zlomek[] {
  const radky: string[] = [];
  const druhy = new Set<string>();
  const out = qs.map((x) => {
    const zn = x.h.c < 0 ? '-' : '';
    if (x.zapis === 'smisene' && jeNepravy(x.h) && x.h.j !== 1) {
      const s = naSmisene(x.h);
      radky.push(`${zn}${s.cele}\\frac{${s.c}}{${s.j}} = ${zn}\\frac{${s.cele} \\cdot ${s.j} + ${s.c}}{${s.j}} = ${texZr(x.h)}`);
      druhy.add('smisene');
      return x.h;
    }
    if (rez === 'zlomek' && x.zapis === 'desetinne' && (x.d ?? 0) > 0) {
      const v = zkrat(x.h);
      const desZl = `${zn}\\frac{${Math.abs(x.h.c)}}{${x.h.j}}`;
      radky.push(v.j === x.h.j ? `${texQ(x)} = ${desZl}` : `${texQ(x)} = ${desZl} = ${tex(v)}`);
      druhy.add('des');
      return v;
    }
    if (rez === 'zlomek' && x.zapis === 'periodicke') {
      radky.push(`${texQ(x)} = ${tex(zkrat(x.h))}`);
      druhy.add('per');
      return zkrat(x.h);
    }
    return x.h;
  });
  if (radky.length) {
    const vety: string[] = [];
    if (druhy.has('smisene')) vety.push('Smíšené číslo převedeme na nepravý zlomek: celou část vynásobíme jmenovatelem a přičteme čitatele. Minus patří k celému smíšenému číslu, třeba $-2\\frac{1}{3} = -\\left(2 + \\frac{1}{3}\\right)$.');
    if (druhy.has('des')) vety.push('Desetinné číslo zapíšeme zlomkem: do jmenovatele 10, 100, 1 000 (kolik desetinných míst, tolik nul) a zkrátíme.');
    if (druhy.has('per')) vety.push('Periodické číslo zapíšeme zlomkem (postup je v části o periodických číslech).');
    if (druhy.has('des') || druhy.has('per')) vety.push('Počítat budeme se zlomky, ty jsou vždycky přesné.');
    kroky.push({ popis: vety.join(' '), latex: radky.join('\\qquad ') });
  }
  return out;
}

/** Hodnota zapsaná jako ve výpočtu: v režimu des desetinným číslem, jinak zlomkem tak, jak je. */
function texH(v: Zlomek, rez: Rezim): string {
  if (rez === 'des') {
    const x = desHodnota(v);
    if (x) return texD(x);
  }
  return texZr(v);
}

/** Člen součtu se znaménkem: první „−3/6“, další „− 3/6“ nebo „+ 3/6“. */
function clen(v: Zlomek, rez: Rezim, prvni: boolean): string {
  const t = texH(absZ(v), rez);
  if (prvni) return v.c < 0 ? `-${t}` : t;
  return `${v.c < 0 ? '-' : '+'} ${t}`;
}
const soucetTex = (cl: Zlomek[], rez: Rezim) => cl.map((v, i) => clen(v, rez, i === 0)).join(' ');

// ---------------------------------------------------------------------------
// Sčítání a odčítání

/** Slovní pravidlo pro součet x + y se znaménky (výpočty v $…$ jdou ověřit). */
export function pravidloSoucetQ(x: Zlomek, y: Zlomek, rez: Rezim): string {
  const s = zl(x.j === y.j ? x.c + y.c : x.c * y.j + y.c * x.j, x.j === y.j ? x.j : x.j * y.j);
  const A = texH(absZ(x), rez);
  const B = texH(absZ(y), rez);
  const S = texH(absZ(x.j === y.j ? s : zkrat(s)), rez);
  if (x.c === 0 || y.c === 0) return 'Přičtení nuly číslo nezmění.';
  if (x.c > 0 && y.c > 0) return 'Obě čísla jsou kladná, sčítáme jako obvykle.';
  if (x.c < 0 && y.c < 0) return `Obě čísla jsou záporná. Sečteme jejich absolutní hodnoty, ${$(`${A} + ${B} = ${S}`)}, a výsledek je záporný jako obě čísla.`;
  if (porovnejZ(absZ(x), absZ(y)) === 0) return 'Sčítáme dvě opačná čísla, jejich součet je nula.';
  const xVetsi = porovnejZ(absZ(x), absZ(y)) > 0;
  const [V, M] = xVetsi ? [A, B] : [B, A];
  const vetsi = xVetsi ? x : y;
  return `Čísla mají různá znaménka. Od větší absolutní hodnoty odečteme menší, ${$(`${V} - ${M} = ${S}`)}. Výsledek má znaménko čísla s větší absolutní hodnotou (${$(clen(vetsi, rez, true))}), proto je ${vetsi.c < 0 ? 'záporný' : 'kladný'}.`;
}

/** Součet x + y, kde zápis „x ± |y|“ už je v kroku start (znaménka zjednodušená). */
function soucetKroky(x: Zlomek, y: Zlomek, rez: Rezim, kroky: Krok[], obycejne = false): Zlomek {
  let X = x;
  let Y = y;
  let start = soucetTex([x, y], rez);
  if (rez === 'zlomek' && x.j !== y.j) {
    const L = nsn(x.j, y.j);
    X = zl((x.c * L) / x.j, L);
    Y = zl((y.c * L) / y.j, L);
    const cele = [x, y].filter((v) => v.j === 1);
    kroky.push({
      popis:
        cele.length === 1
          ? `Celé číslo zapíšeme jako zlomek se jmenovatelem ${L}, pak můžeme sčítat.`
          : `Zlomky převedeme na společného jmenovatele ${L} (nejmenší společný násobek jmenovatelů ${x.j} a ${y.j}). Znaménka se rozšířením nemění.`,
      latex: `${start} = ${soucetTex([X, Y], rez)}`,
    });
    start = soucetTex([X, Y], rez);
  }
  const surovy = X.j === Y.j ? zl(X.c + Y.c, X.j) : plusZ(X, Y);
  const v = zkrat(surovy);
  kroky.push({ popis: obycejne ? 'Od většího kladného čísla odečítáme menší, počítáme jako dřív.' : pravidloSoucetQ(X, Y, rez), latex: `${start} = ${texH(rez === 'des' ? v : surovy, rez)}` });
  if (rez === 'zlomek' && surovy.c !== 0 && nsd(surovy.c, surovy.j) > 1) {
    kroky.push({
      popis: v.j === 1 ? `Zlomek zkrátíme, vyjde celé číslo.` : `Výsledek zkrátíme číslem ${nsd(surovy.c, surovy.j)}.`,
      latex: `${texZr(surovy)} = ${tex(v)}`,
    });
  }
  return v;
}

/** Závěr: zadání = výsledek (u nepravého zlomku i smíšeným číslem). */
function zaver(zadaniTex: string, v: Zlomek, rez: Rezim): string {
  const t = texV(v, rez);
  const z = zkrat(v);
  const des = rez === 'des' && desHodnota(z);
  if (!des && z.j !== 1 && jeNepravy(z)) return `${zadaniTex} = ${t} = ${tex(z, { smisene: true })}`;
  return `${zadaniTex} = ${t}`;
}

/** Sčítání nebo odčítání dvou racionálních čísel. */
export function plusMinusPostup(a: Q, op: '+' | '-', b: Q, zadaniTex = `${texQ(a)} ${op} ${zavT(texQ(b), b.h.c < 0)}`, rez0?: Rezim): ReseniQ {
  const rez = rez0 ?? (rezimU({ t: 'o', op, a: { t: 'c', q: a }, b: { t: 'c', q: b } }));
  const kroky: Krok[] = [];
  const [x, y] = prevody([a, b], rez, kroky);
  const vysl = op === '+' ? plusZ(x, y) : plusZ(x, negZ(y));
  const ret = (r: Zlomek) => ({ zadaniTex, kroky, vysl: zkrat(r), rez, zaverTex: zaver(zadaniTex, r, rez) });
  const cur = `${texH(x, rez)} ${op} ${zavT(texH(y, rez), y.c < 0)}`;
  if (y.c === 0) {
    kroky.push({ popis: op === '+' ? 'Přičtení nuly číslo nezmění.' : 'Odečtení nuly číslo nezmění.', latex: `${cur} = ${texV(x, rez)}` });
    return ret(x);
  }
  if (x.c === 0) {
    kroky.push({
      popis: op === '+' ? 'Nula plus číslo je to číslo.' : 'Od nuly odečítáme: výsledek je číslo opačné k odečítanému číslu.',
      latex: `${cur} = ${texV(vysl, rez)}`,
    });
    return ret(vysl);
  }
  const y2 = op === '+' ? y : negZ(y);
  if (y.c < 0) {
    kroky.push({
      popis:
        op === '-'
          ? 'Odečíst záporné číslo je totéž jako přičíst číslo opačné. Dvě znaménka mínus vedle sebe nahradíme plusem.'
          : 'Přičíst záporné číslo je totéž jako odečíst číslo opačné. Znaménka + (−) vedle sebe nahradíme mínusem.',
      latex: `${cur} = ${soucetTex([x, y2], rez)}`,
    });
  } else if (op === '-' && x.c > 0 && porovnejZ(x, y) < 0) {
    kroky.push({
      popis: `Od menšího čísla odečítáme větší, výsledek bude záporný. Odečíst ${$(texH(y, rez))} je totéž jako přičíst opačné číslo ${$(clen(y2, rez, true))}.`,
    });
  } else if (op === '-' && x.c < 0) {
    kroky.push({
      popis: `Odečíst kladné číslo je totéž jako přičíst opačné, záporné číslo: ${$(`${cur} = ${texH(x, rez)} + ${zavT(clen(y2, rez, true), true)}`)}. Na ose jdeme od záporného čísla ještě dál doleva.`,
    });
  }
  const v = soucetKroky(x, y2, rez, kroky, op === '-' && x.c > 0 && y.c > 0 && porovnejZ(x, y) >= 0);
  return ret(v);
}

// ---------------------------------------------------------------------------
// Násobení a dělení

const znamenkoVety = (zap: number, deleni: boolean) =>
  zap === 0
    ? 'Obě čísla jsou kladná, výsledek bude kladný.'
    : zap === 2
      ? 'Obě čísla jsou záporná. Stejná znaménka dají plus: výsledek bude kladný.'
      : `Jedno číslo je kladné a druhé záporné. Různá znaménka dají mínus: výsledek bude záporný. Platí to stejně jako u celých čísel, u ${deleni ? 'dělení' : 'násobení'} zlomků i desetinných čísel.`;

/** Násobení nebo dělení dvou racionálních čísel: znaménko, pak počítání bez znamének. */
export function kratDelPostup(a: Q, op: '·' | ':', b: Q, zadaniTex = `${zavT(texQ(a), a.h.c < 0)} ${OP_TEX[op]} ${zavT(texQ(b), b.h.c < 0)}`, rez0?: Rezim): ReseniQ {
  let rez = rez0 ?? rezimU({ t: 'o', op, a: { t: 'c', q: a }, b: { t: 'c', q: b } });
  if (op === ':' && b.h.c === 0) throw new ChybaQ('Nulou dělit nelze.');
  const vysl = op === '·' ? kratZ(a.h, b.h) : delZ(a.h, b.h);
  // podíl desetinných čísel, který nevyjde konečný: počítáme se zlomky
  let pozn: Krok | null = null;
  if (rez === 'des' && !desHodnota(vysl)) {
    rez = 'zlomek';
    pozn = { popis: `Podíl nevyjde jako konečné desetinné číslo (dělení by nikdy neskončilo). Proto budeme počítat se zlomky a výsledek zapíšeme zlomkem.` };
  }
  const kroky: Krok[] = pozn ? [pozn] : [];
  const [x, y] = prevody([a, b], rez, kroky);
  const ret = () => ({ zadaniTex, kroky, vysl, rez, zaverTex: zaver(zadaniTex, vysl, rez) + (pozn ? ` = ${texRozvoj(rozvoj(vysl))}` : '') });
  if (x.c === 0 || (op === '·' && y.c === 0)) {
    kroky.push({
      popis: x.c === 0 && op === ':' ? 'Nulu dělíme nenulovým číslem, výsledek je 0.' : 'Jedno z čísel je nula, součin s nulou je vždycky 0.',
      latex: `${zadaniTex} = 0`,
    });
    return ret();
  }
  const zap = (x.c < 0 ? 1 : 0) + (y.c < 0 ? 1 : 0);
  kroky.push({ popis: `${znamenkoVety(zap, op === ':')} Teď počítáme bez znamének, s absolutními hodnotami.` });
  const ax = absZ(x);
  const ay = absZ(y);
  const absV = absZ(vysl);
  if (rez === 'des') {
    const A = desHodnota(ax)!;
    const B = desHodnota(ay)!;
    if (op === '·') {
      const d = A.d + B.d;
      kroky.push({
        popis: `Vynásobíme čísla, jako by neměla desetinnou čárku: ${$(`${A.n} \\cdot ${B.n} = ${A.n * B.n}`)}. Činitelé mají dohromady ${mist(d)}, tolik desetinných míst oddělíme i ve výsledku.`,
        latex: `${texD(A)} \\cdot ${texD(B)} = ${texD(bezNul({ n: A.n * B.n, d }))}`,
      });
    } else {
      const k = B.d;
      const A2x: Des = A.d >= k ? { n: A.n, d: A.d - k } : { n: A.n * P10(k - A.d), d: 0 };
      kroky.push({
        popis:
          k > 0
            ? `Dělitel je desetinné číslo. Desetinnou čárku u dělence i dělitele posuneme o ${k === 1 ? 'jedno místo' : `${k} místa`} doprava (obě čísla vynásobíme ${P10(k)}), podíl se nezmění. Pak dělíme celým číslem.`
            : 'Dělíme celým číslem jako u desetinných čísel.',
        latex: k > 0 ? `${texD(A)} : ${texD(B)} = ${texD(A2x)} : ${B.n} = ${texV(absV, 'des')}` : `${texD(A)} : ${texD(B)} = ${texV(absV, 'des')}`,
      });
    }
  } else {
    const r = nasobDelPostup(operand(ax), op, operand(ay));
    kroky.push(...r.kroky);
  }
  kroky.push({
    popis: zap === 1 ? 'Výsledek dostane znaménko mínus.' : 'Výsledek je kladný.',
    latex: `${zadaniTex} = ${texV(vysl, rez)}`,
  });
  return ret();
}

// ---------------------------------------------------------------------------
// Delší výpočty: víc sčítanců, pořadí operací

const jeListU = (u: UzelQ): Q | null => (u.t === 'c' ? u.q : u.t === 'z' ? jeListU(u.v) : null);

/** Členy řetězce sčítání a odčítání se znaménkem (vnitřek je už spočítaný). */
function clenyRetezu(u: UzelQ): Zlomek[] {
  if (u.t === 'o' && (u.op === '+' || u.op === '-')) {
    const b = hodnotaUQ(u.b);
    return [...clenyRetezu(u.a), u.op === '+' ? b : negZ(b)];
  }
  return [hodnotaUQ(u)];
}

function jenScitaniListu(u: UzelQ): boolean {
  if (u.t === 'o' && (u.op === '+' || u.op === '-')) return jenScitaniListu(u.a) && jeListU(u.b) !== null;
  return jeListU(u) !== null;
}

/** Kladná zvlášť a záporná zvlášť (v režimu zlomek mají všechny členy stejného jmenovatele). */
function kladneZaporne(cl: Zlomek[], rez: Rezim): { popis: string; latex: string; v: Zlomek } {
  const kl = cl.filter((v) => v.c > 0);
  const zap = cl.filter((v) => v.c < 0);
  const J = cl[0].j;
  const soucet = (a: Zlomek[]): Zlomek => (rez === 'zlomek' ? zl(a.reduce((s, v) => s + v.c, 0), J) : a.reduce(plusZ, zl(0)));
  const P = soucet(kl);
  const N = absZ(soucet(zap));
  const v = zkrat(plusZ(P, negZ(N)));
  const vys = rez === 'zlomek' ? texZr(zl(P.c - N.c, J)) : texH(v, rez);
  const casti: string[] = [];
  if (kl.length > 1) casti.push(`kladná čísla dají ${$(`${kl.map((x) => texH(x, rez)).join(' + ')} = ${texH(P, rez)}`)}`);
  else if (kl.length === 1) casti.push(`kladné číslo je jen ${$(texH(P, rez))}`);
  if (zap.length > 1) casti.push(`záporná čísla dají ${$(`${soucetTex(zap, rez)} = -${texH(N, rez)}`)}`);
  else if (zap.length === 1) casti.push(`záporné číslo je jen ${$(`-${texH(N, rez)}`)}`);
  if (!kl.length || !zap.length) {
    return {
      popis: `Všechna čísla jsou ${kl.length ? 'kladná, sečteme je' : 'záporná: sečteme jejich absolutní hodnoty a výsledek je záporný'}.`,
      latex: `${soucetTex(cl, rez)} = ${vys}`,
      v,
    };
  }
  return {
    popis: `Sečteme zvlášť kladná a zvlášť záporná čísla: ${casti.join(', ')}. Pak oba výsledky sečteme. ${pravidloSoucetQ(P, negZ(N), rez)}`,
    latex: `${texH(P, rez)} - ${texH(N, rez)} = ${vys}`,
    v,
  };
}

/** Řetězec sčítání a odčítání (tři a víc čísel). */
export function retezPostupQ(u: UzelQ): ReseniQ {
  const zadaniTex = texUQ(u);
  const rez = rezimU(u);
  const kroky: Krok[] = [];
  // převody listů a znaménka
  const qs: { q: Q; op: '+' | '-' }[] = [];
  (function sber(x: UzelQ) {
    if (x.t === 'o' && (x.op === '+' || x.op === '-')) {
      sber(x.a);
      qs.push({ q: jeListU(x.b)!, op: x.op });
    } else qs.push({ q: jeListU(x)!, op: '+' });
  })(u);
  const hodn = prevody(
    qs.map((x) => x.q),
    rez,
    kroky,
  );
  let cl = hodn.map((v, i) => (qs[i].op === '-' ? negZ(v) : v));
  const zjedn = soucetTex(cl, rez);
  const puvodni = hodn.map((v, i) => (i === 0 ? texH(v, rez) : `${qs[i].op} ${zavT(texH(v, rez), v.c < 0)}`)).join(' ');
  if (zjedn !== puvodni) {
    kroky.push({
      popis: 'Nejdřív zjednodušíme znaménka. Dvě stejná znaménka vedle sebe nahradíme plusem, dvě různá mínusem: − (−) dá +, + (−) dá −.',
      latex: `${puvodni} = ${zjedn}`,
    });
  }
  if (rez === 'zlomek' && new Set(cl.map((v) => v.j)).size > 1) {
    const L = cl.reduce((s, v) => nsn(s, v.j), 1);
    const nove = cl.map((v) => zl((v.c * L) / v.j, L));
    kroky.push({
      popis: `Všechna čísla převedeme na společného jmenovatele ${L}.`,
      latex: `${soucetTex(cl, rez)} = ${soucetTex(nove, rez)}`,
    });
    cl = nove;
  }
  const kz = kladneZaporne(cl, rez);
  kroky.push({ popis: kz.popis, latex: kz.latex });
  const posl = kz.latex.split(' = ').at(-1)!;
  if (rez === 'zlomek' && posl !== tex(kz.v) && kz.v.c !== 0) {
    kroky.push({ popis: kz.v.j === 1 ? 'Zlomek zkrátíme, vyjde celé číslo.' : 'Výsledek zkrátíme.', latex: `${posl} = ${tex(kz.v)}` });
  }
  return { zadaniTex, kroky, vysl: kz.v, rez, zaverTex: zaver(zadaniTex, kz.v, rez) };
}

const jeNasobeniU = (u: UzelQ) => u.t === 'o' && (u.op === '·' || u.op === ':');

function maZavorku(u: UzelQ): boolean {
  if (u.t === 'c') return false;
  if (u.t === 'z' || u.t === 'neg') return jeListU(u.v) === null || maZavorku(u.v);
  return maZavorku(u.a) || maZavorku(u.b);
}
function maNasobeni(u: UzelQ): boolean {
  if (u.t === 'c') return false;
  if (u.t === 'z' || u.t === 'neg') return maNasobeni(u.v);
  return jeNasobeniU(u) || maNasobeni(u.a) || maNasobeni(u.b);
}

/** Krátký zápis součinu nebo podílu dvou čísel se mezikrokem (pro pořadí operací). */
function kratkyKrat(x: Zlomek, op: '·' | ':', y: Zlomek, rez: Rezim): string {
  const t = `${texV(x, rez)} ${OP_TEX[op]} ${zavT(texV(y, rez), y.c < 0)}`;
  const v = op === '·' ? kratZ(x, y) : delZ(x, y);
  const des = rez === 'des' && desHodnota(x) && desHodnota(y) && desHodnota(v);
  if (des || (x.j === 1 && y.j === 1 && op === '·')) return `${t} = ${texV(v, rez)}`;
  const zn = v.c < 0 ? '-' : '';
  if (op === ':') {
    const p = prevracene(y)!;
    return `${t} = ${tex(x)} \\cdot ${zavT(tex(p), p.c < 0)} = ${texV(v, rez === 'des' && desHodnota(v) ? 'des' : 'zlomek')}`;
  }
  const ax = absZ(x);
  const ay = absZ(y);
  return `${t} = ${zn}\\frac{${ax.c} \\cdot ${ay.c}}{${ax.j} \\cdot ${ay.j}} = ${texV(v, 'zlomek')}`;
}

/** Spočítá všechna násobení a dělení (každý řetězec zleva doprava), detaily do pole. */
function provedNasobeni(u: UzelQ, det: string[], rez: Rezim): UzelQ {
  if (jeNasobeniU(u) && u.t === 'o') {
    const a = provedNasobeni(u.a, det, rez);
    const x = hodnotaUQ(a);
    const y = hodnotaUQ(u.b);
    det.push($(kratkyKrat(x, u.op as '·' | ':', y, rez)));
    const v = u.op === '·' ? kratZ(x, y) : delZ(x, y);
    return { t: 'c', q: qZHodnoty(v, rez) };
  }
  if (u.t === 'o') return { ...u, a: provedNasobeni(u.a, det, rez), b: provedNasobeni(u.b, det, rez) };
  return u;
}

/** Sčítání a odčítání v rovném výrazu jako jeden krok s mezivýsledkem. */
function kratkySoucet(u: UzelQ, rez: Rezim): string {
  const cl = clenyRetezu(u);
  const t = texUQ(u);
  const z = soucetTex(cl, rez);
  const v = cl.reduce(plusZ, zl(0));
  const casti = [t];
  if (z !== t) casti.push(z);
  const vsechnaDes = rez === 'des' && cl.every((x) => desHodnota(x));
  if (!vsechnaDes && new Set(cl.map((x) => x.j)).size > 1) {
    const L = cl.reduce((s, x) => nsn(s, x.j), 1);
    casti.push(soucetTex(cl.map((x) => zl((x.c * L) / x.j, L)), 'zlomek'));
    const sur = zl((v.c * L) / v.j, L);
    if (sur.j !== zkrat(sur).j) casti.push(texZr(sur));
  }
  casti.push(texV(v, vsechnaDes ? 'des' : rez));
  return $(casti.join(' = '));
}

function provedScitani(u: UzelQ, det: string[], rez: Rezim): UzelQ {
  det.push(kratkySoucet(u, rez));
  return { t: 'c', q: qZHodnoty(hodnotaUQ(u), rez) };
}

function stupen(u: UzelQ, det: string[], rez: Rezim): UzelQ {
  if (maNasobeni(u)) return provedNasobeni(u, det, rez);
  if (u.t === 'o') return provedScitani(u, det, rez);
  return { t: 'c', q: qZHodnoty(hodnotaUQ(u), rez) };
}

function provedZavorky(u: UzelQ, det: string[], rez: Rezim): UzelQ {
  if (u.t === 'c') return u;
  if (u.t === 'z' || u.t === 'neg') {
    if (jeListU(u.v) !== null) {
      if (u.t === 'neg') return { t: 'c', q: qZHodnoty(hodnotaUQ(u), rez) };
      return u;
    }
    if (!maZavorku(u.v)) {
      const s = stupen(u.v, det, rez);
      if (s.t === 'c') return u.t === 'neg' ? { t: 'c', q: opacneQ(s.q) } : s;
      return { ...u, v: s };
    }
    return { ...u, v: provedZavorky(u.v, det, rez) };
  }
  return { ...u, a: provedZavorky(u.a, det, rez), b: provedZavorky(u.b, det, rez) };
}

/** Postup výpočtu výrazu po krocích podle pořadí operací. */
export function poradiPostupQ(u0: UzelQ): ReseniQ {
  const zadaniTex = texUQ(u0);
  const rez = rezimU(u0);
  const vysl = hodnotaUQ(u0);
  const kroky: Krok[] = [];
  let u = u0;
  for (let i = 0; i < 30 && u.t !== 'c'; i++) {
    const pred = texUQ(u);
    const det: string[] = [];
    let popis: string;
    if (maZavorku(u)) {
      u = provedZavorky(u, det, rez);
      popis = 'Nejdřív počítáme v závorkách.';
    } else if (maNasobeni(u)) {
      u = provedNasobeni(u, det, rez);
      popis = 'Násobení a dělení má přednost před sčítáním a odčítáním. Co zatím nepočítáme, opíšeme.';
    } else if (u.t === 'o') {
      u = provedScitani(u, det, rez);
      popis = 'Nakonec sčítání a odčítání.';
    } else {
      u = { t: 'c', q: qZHodnoty(hodnotaUQ(u), rez) };
      popis = 'Opačné číslo.';
    }
    const dt = det.length === 1 ? ` Tady: ${det[0]}.` : det.length ? ` Postupně: ${det.join('; ')}.` : '';
    kroky.push({ popis: popis + dt, latex: `${pred} = ${texUQ(u)}` });
  }
  return { zadaniTex, kroky, vysl, rez, zaverTex: zaver(zadaniTex, vysl, rez) };
}

/** Postup k libovolnému výpočtu s racionálními čísly. Vybere nejnázornější vysvětlení. */
export function resVypocetQ(u: UzelQ): ReseniQ {
  if (u.t === 'o') {
    const a = jeListU(u.a);
    const b = jeListU(u.b);
    if (a && b) {
      const zt = texUQ(u);
      if (u.op === '+' || u.op === '-') return plusMinusPostup(a, u.op, b, zt);
      return kratDelPostup(a, u.op, b, zt);
    }
    if ((u.op === '+' || u.op === '-') && jenScitaniListu(u)) return retezPostupQ(u);
  }
  return poradiPostupQ(u);
}

export const resTextQ = (s: string) => resVypocetQ(prectiVyrazQ(s));

// ---------------------------------------------------------------------------
// Opačné číslo a absolutní hodnota

export function opacnePostupQ(x: Q): ReseniQ {
  const t = texQ(x);
  const o = opacneQ(x);
  const zadaniTex = `-${zavT(t, true)}`;
  const kroky: Krok[] = [
    {
      popis:
        x.h.c === 0
          ? 'Nula je opačná sama sobě.'
          : `Opačné číslo leží na číselné ose stejně daleko od nuly, ale na druhé straně. Od čísla ${$(t)} se liší jen znaménkem: ${x.h.c < 0 ? 'minus vynecháme' : 'připíšeme minus'}.`,
      latex: `${zadaniTex} = ${texQ(o)}`,
    },
  ];
  return { zadaniTex, kroky, vysl: zkrat(o.h), rez: x.zapis === 'desetinne' ? 'des' : 'zlomek', zaverTex: `${zadaniTex} = ${texQ(o)}` };
}

export function absPostupQ(x: Q): ReseniQ {
  const t = texQ(x);
  const a = absQ(x);
  const zadaniTex = `\\left|${t}\\right|`;
  const kroky: Krok[] = [
    {
      popis: `Absolutní hodnota je vzdálenost čísla od nuly na číselné ose. Vzdálenost nemůže být záporná, ${x.h.c < 0 ? 'proto znaménko minus vynecháme' : 'kladné číslo se proto nezmění'}.`,
      latex: `${zadaniTex} = ${texQ(a)}`,
    },
  ];
  return { zadaniTex, kroky, vysl: zkrat(a.h), rez: x.zapis === 'desetinne' ? 'des' : 'zlomek', zaverTex: `${zadaniTex} = ${texQ(a)}` };
}

// ---------------------------------------------------------------------------
// Různé zápisy: desetinné číslo ↔ zlomek, i záporné

/** Záporná strana: −a = −b = −c. */
const zapornyZaver = (z: string) =>
  z
    .split(' = ')
    .map((s) => `-${s}`)
    .join(' = ');

const ODLOZ = 'Číslo je záporné. Znaménko minus jen opíšeme a převedeme číslo bez znaménka (jeho absolutní hodnotu).';

/** Desetinné číslo (i záporné) zapíše zlomkem v základním tvaru. */
export function naZlomekPostupQ(x: Q): ReseniQ {
  if (x.zapis !== 'desetinne') throw new ChybaQ('Zadej desetinné číslo, třeba -0,75.');
  const r = naZlomekPostup(desZ(absZ(x.h), x.d ?? 0));
  const zap = x.h.c < 0;
  const vysl = zap ? negZ(r.vysledek) : r.vysledek;
  const kroky: Krok[] = zap ? [{ popis: ODLOZ }, ...r.kroky] : [...r.kroky];
  if (zap) kroky.push({ popis: 'Nakonec připíšeme znaménko minus.', latex: `${texQ(x)} = ${tex(vysl)}` });
  return { zadaniTex: texQ(x), kroky, vysl, rez: 'zlomek', zaverTex: zap ? zapornyZaver(r.zaverTex) : r.zaverTex };
}

/** Zlomek nebo smíšené číslo (i záporné) zapíše desetinným číslem, konečným nebo periodickým. */
export function naDesetinnePostupQ(x: Q, metoda?: 'rozsireni' | 'deleni'): ReseniQ & { periodicke: boolean } {
  const zap = x.h.c < 0;
  const o = operand(absZ(x.h), x.zapis === 'smisene' ? 'smisene' : x.zapis === 'cele' ? 'cele' : 'zlomek');
  const r = naDesetinnePostup(o, { metoda });
  const vysl = zkrat(x.h);
  const vys = r.vysl ? texD(r.vysl) : texRozvoj(rozvoj(absZ(vysl)));
  const kroky: Krok[] = zap ? [{ popis: ODLOZ }, ...r.kroky] : [...r.kroky];
  if (zap) kroky.push({ popis: 'Nakonec připíšeme znaménko minus.', latex: `${texQ(x)} = -${vys}` });
  return { zadaniTex: texQ(x), kroky, vysl, rez: r.vysl ? 'des' : 'zlomek', zaverTex: zap ? zapornyZaver(r.zaverTex) : r.zaverTex, periodicke: !r.vysl };
}

// ---------------------------------------------------------------------------
// Porovnání a seřazení

export type ZnakQ = '<' | '=' | '>';
const znakZ = (a: Zlomek, b: Zlomek): ZnakQ => (['<', '=', '>'] as const)[porovnejZ(a, b) + 1];

/** Porovná dvě kladná čísla (zápisy ta, tb) převodem na desetinná čísla nebo na společného jmenovatele. */
function porovnejKladne(a: Q, b: Q, kroky: Krok[]): ZnakQ {
  const x = zkrat(a.h);
  const y = zkrat(b.h);
  const znak = znakZ(x, y);
  const des = [a, b].some((v) => v.zapis === 'desetinne') && desHodnota(x) && desHodnota(y);
  if (des) {
    const A = desHodnota(x)!;
    const B = desHodnota(y)!;
    const d = Math.max(A.d, B.d);
    const pa: Des = { n: A.n * P10(d - A.d), d };
    const pb: Des = { n: B.n * P10(d - B.d), d };
    const prevod = [a, b].filter((v) => v.zapis !== 'desetinne').map((v) => `${texQ(v)} = ${texD(desHodnota(zkrat(v.h))!)}`);
    kroky.push({
      popis: `${prevod.length ? 'Zlomek zapíšeme desetinným číslem. ' : ''}Obě čísla zapíšeme se stejným počtem desetinných míst (nuly na konci hodnotu nemění) a porovnáme je po řádech zleva.`,
      latex: [...prevod, `${texD(pa)} ${znak} ${texD(pb)}`].join('\\qquad '),
    });
    return znak;
  }
  // zlomky (desetinná a periodická čísla nejdřív převedeme)
  const prevody: string[] = [];
  for (const v of [a, b]) {
    if (v.zapis === 'desetinne' || v.zapis === 'periodicke' || v.zapis === 'smisene') prevody.push(`${texQ(v)} = ${tex(zkrat(v.h))}`);
  }
  if (prevody.length) {
    const co = [...new Set([a, b].filter((v) => v.zapis !== 'zlomek' && v.zapis !== 'cele').map((v) => (v.zapis === 'smisene' ? 'smíšené číslo nepravým zlomkem' : v.zapis === 'periodicke' ? 'periodické číslo zlomkem' : 'desetinné číslo zlomkem')))];
    const periodZl = [a, b].find((v) => (v.zapis === 'zlomek' || v.zapis === 'smisene') && !desHodnota(v.h));
    kroky.push({
      popis: `Porovnáme zlomky, proto zapíšeme ${co.join(' a ')}.${periodZl && co.some((c) => c.startsWith('desetinné')) ? ` Převádět zlomek ${$(texQ(periodZl))} na desetinné číslo by nešlo přesně, vyšel by periodický.` : ''}`,
      latex: prevody.join('\\qquad ') });
  }
  if (x.j === y.j) {
    kroky.push({ popis: 'Zlomky mají stejného jmenovatele. Větší je ten, který má většího čitatele.', latex: `${tex(x)} ${znak} ${tex(y)}` });
    return znak;
  }
  const L = nsn(x.j, y.j);
  const X = zl((x.c * L) / x.j, L);
  const Y = zl((y.c * L) / y.j, L);
  kroky.push({
    popis: `Zlomky převedeme na společného jmenovatele ${L}. Pak porovnáme čitatele.`,
    latex: `${tex(x)} = ${texZr(X)} \\qquad ${tex(y)} = ${texZr(Y)} \\qquad ${texZr(X)} ${znak} ${texZr(Y)}`,
  });
  return znak;
}

/** Porovná dvě racionální čísla (zlomky, smíšená, desetinná i periodická čísla, i záporná). */
export function porovnejPostupQ(a: Q, b: Q): ReseniQ & { znak: ZnakQ } {
  const ta = texQ(a);
  const tb = texQ(b);
  const x = a.h;
  const y = b.h;
  const znak = znakZ(x, y);
  // pravé číslo ve složených závorkách, aby se minus za okénkem nesázelo jako odčítání
  const zadaniTex = `${ta} \\;?\\; {${tb}}`;
  const kroky: Krok[] = [];
  const zaverTex = `${ta} ${znak} ${tb}`;
  const ret = { zadaniTex, kroky, vysl: zl(0), rez: 'zlomek' as Rezim, zaverTex, znak };
  if ((x.c < 0) !== (y.c < 0) || x.c === 0 || y.c === 0) {
    if (x.c === 0 && y.c === 0) kroky.push({ popis: 'Obě čísla jsou nula.', latex: zaverTex });
    else {
      const zap = x.c < 0 ? ta : tb;
      const druhe = x.c < 0 ? y : x;
      kroky.push({
        popis: `Číslo ${$(zap)} je záporné, ${druhe.c === 0 ? 'druhé číslo je nula' : 'druhé číslo je kladné'}. Záporné číslo je vždycky menší než nula i než každé kladné číslo: na ose leží víc vlevo.`,
        latex: zaverTex,
      });
    }
    return ret;
  }
  if (x.c > 0) {
    kroky.push({ popis: 'Obě čísla jsou kladná, porovnáme je jako dřív.' });
    porovnejKladne(a, b, kroky);
    kroky.push({ popis: 'Výsledek porovnání:', latex: zaverTex });
    return ret;
  }
  kroky.push({
    popis: 'Obě čísla jsou záporná. Větší je to, které je blíž nule, tedy to s menší absolutní hodnotou. Proto nejdřív porovnáme absolutní hodnoty (čísla bez znaménka minus).',
  });
  const zAbs = porovnejKladne(absQ(a), absQ(b), kroky);
  kroky.push({
    popis: zAbs === '=' ? 'Absolutní hodnoty se rovnají, čísla jsou stejná.' : 'U záporných čísel je pořadí opačné: větší absolutní hodnota znamená menší číslo.',
    latex: zaverTex,
  });
  return ret;
}

/** Seřadí racionální čísla vzestupně: všechna zapíše desetinným číslem a porovná. */
export function seradPostupQ(cisla: Q[]): ReseniQ & { poradi: Q[] } {
  const kroky: Krok[] = [];
  const zadaniTex = cisla.map(texQ).join(';\\; ');
  const desTex = (v: Q) => {
    const z = zkrat(v.h);
    const d = desHodnota(z);
    return d ? texD(d) : texRozvoj(rozvoj(z));
  };
  const prevest = cisla.filter((v) => v.zapis !== 'desetinne' && v.zapis !== 'cele');
  if (prevest.length) {
    kroky.push({
      popis: `Čísla zapíšeme stejně, nejlépe desetinným číslem. Zlomek převedeme dělením nebo rozšířením na 10, 100, 1 000.${prevest.some((v) => !desHodnota(v.h)) ? ' U periodického čísla si představ víc číslic: třeba $0{,}\\overline{3} = 0{,}333\\ldots$, a porovnávej po řádech jako obvykle.' : ''}`,
      latex: podSebou(prevest.map((v) => `${texQ(v)} = ${desTex(v)}`)),
    });
  }
  const poradi = [...cisla].sort((p, r) => porovnejZ(p.h, r.h));
  const zap = poradi.filter((v) => v.h.c < 0);
  const kl = poradi.filter((v) => v.h.c >= 0);
  const vety: string[] = [];
  if (zap.length && kl.length) vety.push('Záporná čísla jsou menší než nula a kladná čísla.');
  if (zap.length > 1) vety.push('Ze záporných čísel je nejmenší to s největší absolutní hodnotou (je nejdál vlevo od nuly).');
  if (kl.length > 1) vety.push('Kladná čísla porovnáme po řádech zleva.');
  // dlouhou řadu rozdělíme na dva řádky (prostřední číslo je na obou), aby se vešla na telefon
  const dt = poradi.map(desTex);
  const pul = Math.ceil(dt.length / 2) - 1;
  const desRada = dt.length > 3 ? podSebou([dt.slice(0, pul + 1).join(' < '), dt.slice(pul).join(' < ')]) : dt.join(' < ');
  kroky.push({ popis: vety.join(' ') || 'Porovnáme po řádech zleva.', latex: desRada });
  const zaverTex = poradi.map(texQ).join(' < ');
  return { zadaniTex, kroky, vysl: zl(0), rez: 'zlomek', zaverTex, poradi };
}

// ---------------------------------------------------------------------------
// Periodické číslo na zlomek

const misto = (k: number) => (k === 1 ? 'jedno místo' : k <= 4 ? `${k} místa` : `${k} míst`);
/** číslo v textu s mezerou mezi trojicemi číslic */
const tisT = (n: number) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : String(n));
const tisice = (n: number) => (n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : String(n));

/**
 * Periodické číslo převede na zlomek. Metoda posun: x vynásobíme 10^m (čárka před periodu)
 * a 10^(m+n) (čárka za první periodu), odečteme a zbude celé číslo. Metoda pravidlo: zkratka
 * s devítkami ve jmenovateli.
 */
export function periodickePostup(x: Q, metoda: 'posun' | 'pravidlo' = 'posun'): ReseniQ {
  if (x.zapis !== 'periodicke' || x.cele === undefined || x.pred === undefined || !x.perioda) throw new ChybaQ('Zadej periodické číslo, třeba 0,8(3).');
  const zap = x.h.c < 0;
  const cele = x.cele;
  const pred = x.pred;
  const per = x.perioda;
  const m = pred.length;
  const n = per.length;
  const T = `${cele}{,}${pred}\\overline{${per}}`;
  const kroky: Krok[] = [];
  const v = absZ(zkrat(x.h));
  if (zap) kroky.push({ popis: 'Číslo je záporné. Znaménko minus si zatím odložíme, převedeme číslo bez znaménka a minus nakonec připíšeme ke zlomku.' });
  const perText = n === 1 ? `číslice ${per}` : `skupina číslic ${per}`;
  let citatel: number;
  let jm: number;
  if (metoda === 'posun') {
    kroky.push({
      popis: `Hledané číslo označíme $x$. Za desetinnou čárkou se donekonečna opakuje ${perText}${m ? `, před ní je předperioda ${pred}` : ''}.`,
      latex: `x = ${T}`,
    });
    const A = `${Number(cele + pred)}{,}\\overline{${per}}`;
    const B = `${tisice(Number(cele + pred + per))}{,}\\overline{${per}}`;
    if (m) {
      kroky.push({
        popis: `Vynásobíme $x$ číslem ${tisT(P10(m))}: desetinná čárka se posune o ${misto(m)} doprava, hned před periodu.`,
        latex: `${tisice(P10(m))}x = ${A}`,
      });
    }
    kroky.push({
      popis: `Vynásobíme $x$ číslem ${tisT(P10(m + n))}: čárka se posune o ${misto(m + n)} doprava, ${m ? 'za první periodu' : 'o celou periodu'}. Za čárkou je pořád stejná nekonečná řada číslic ${per}${per}${per}…`,
      latex: `${tisice(P10(m + n))}x = ${B}`,
    });
    citatel = Number(cele + pred + per) - Number(cele + pred);
    jm = P10(m + n) - P10(m);
    kroky.push({
      popis: `Od většího čísla odečteme menší. Číslice za desetinnou čárkou jsou u obou čísel stejné, odečtou se a zbude celé číslo. Současně ${tisT(P10(m + n))}krát $x$ minus ${m ? `${tisT(P10(m))}krát $x$` : '$x$'} je ${tisT(jm)}krát $x$.`,
      latex: `${B} - ${m ? A : T} = ${tisice(citatel)} \\qquad ${tisice(P10(m + n))}x - ${m ? `${tisice(P10(m))}x` : 'x'} = ${tisice(jm)}x`,
    });
    kroky.push({
      popis: `Víme tedy, že ${tisT(jm)}krát $x$ je ${tisT(citatel)}. Číslo $x$ dostaneme dělením: $x = ${tisice(citatel)} : ${tisice(jm)}$. Podíl zapíšeme zlomkem${nsd(citatel, jm) > 1 ? ' a zkrátíme' : ''}.`,
      latex: nsd(citatel, jm) > 1 ? `x = \\frac{${tisice(citatel)}}{${tisice(jm)}} = ${tex(v)}` : `x = \\frac{${tisice(citatel)}}{${tisice(jm)}}`,
    });
  } else {
    citatel = Number(pred + per) - Number(pred || '0');
    jm = (P10(n) - 1) * P10(m);
    const c0 = Number(cele);
    const sCelou = (t: string) => (c0 ? `${c0} + ${t}` : t);
    const casti = [T, sCelou(`\\frac{${pred ? `${tisice(Number(pred + per))} - ${tisice(Number(pred))}` : tisice(Number(per))}}{${tisice(jm)}}`)];
    if (pred) casti.push(sCelou(`\\frac{${tisice(citatel)}}{${tisice(jm)}}`));
    const kratky = zkrat(zl(citatel, jm));
    if (kratky.j !== jm) casti.push(sCelou(tex(kratky)));
    if (c0) casti.push(tex(v, { smisene: true }), tex(v));
    kroky.push({
      popis: `Zkratka: do čitatele napíšeme číslo z číslic ${m ? `předperiody a periody (${tisT(Number(pred + per))}) a odečteme od něj předperiodu (${tisT(Number(pred))})` : `periody (${tisT(Number(per))})`}. Do jmenovatele napíšeme tolik devítek, kolik číslic má perioda (${n})${m ? `, a za ně tolik nul, kolik číslic má předperioda (${m})` : ''}.${c0 ? ` Celou část ${c0} připočteme zvlášť.` : ''}${kratky.j !== jm ? ' Zlomek nakonec zkrátíme.' : ''}`,
      latex: casti.join(' = '),
    });
  }
  // zkouška
  kroky.push({
    popis: 'Zkouška: když čitatele vydělíme jmenovatelem, vyjde zase původní periodické číslo.',
    latex: `${tex(v)} = ${T}`,
  });
  const vysl = zap ? negZ(v) : v;
  if (zap) kroky.push({ popis: 'Nakonec připíšeme znaménko minus.', latex: `${texQ(x)} = ${tex(vysl)}` });
  const zaverTex = `${texQ(x)} = ${tex(vysl)}${v.j !== 1 && jeNepravy(v) ? ` = ${tex(vysl, { smisene: true })}` : ''}`;
  return { zadaniTex: texQ(x), kroky, vysl, rez: 'zlomek', zaverTex };
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad a kalkulačku

export type ZadaniQ =
  | { typ: 'vypocet'; zapis: string }
  | { typ: 'porovnej'; a: string; b: string }
  | { typ: 'serad'; cisla: string[] }
  | { typ: 'opacne'; x: string }
  | { typ: 'abs'; x: string }
  | { typ: 'naZlomek'; x: string }
  | { typ: 'naDesetinne'; x: string; metoda?: 'rozsireni' | 'deleni' }
  | { typ: 'periodicke'; x: string; metoda?: 'posun' | 'pravidlo' };

/** Postup a titulek řešeného příkladu (titulek: liché položky jsou LaTeX). */
export function resQ(z: ZadaniQ): { r: ReseniQ; titulek: string[] } {
  switch (z.typ) {
    case 'vypocet': {
      const r = resTextQ(z.zapis);
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'porovnej': {
      const r = porovnejPostupQ(q(z.a), q(z.b));
      return { r, titulek: ['porovnej ', r.zadaniTex.replace('?', '\\square')] };
    }
    case 'serad': {
      const r = seradPostupQ(z.cisla.map(q));
      return { r, titulek: ['seřaď od nejmenšího ', r.zadaniTex] };
    }
    case 'opacne': {
      const x = q(z.x);
      return { r: opacnePostupQ(x), titulek: ['opačné číslo k ', texQ(x)] };
    }
    case 'abs': {
      const r = absPostupQ(q(z.x));
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'naZlomek': {
      const r = naZlomekPostupQ(q(z.x));
      return { r, titulek: ['zapiš ', r.zadaniTex, ' zlomkem'] };
    }
    case 'naDesetinne': {
      const r = naDesetinnePostupQ(q(z.x), z.metoda);
      return { r, titulek: ['zapiš ', r.zadaniTex, ' desetinným číslem'] };
    }
    case 'periodicke': {
      const r = periodickePostup(q(z.x), z.metoda);
      return { r, titulek: ['zapiš ', r.zadaniTex, ` zlomkem${z.metoda === 'pravidlo' ? ' (zkratkou)' : ''}`] };
    }
  }
}

/** Seznam racionálních čísel oddělených středníkem (čárka je desetinná): „-3/4; -0,7; 1/3“. */
export function prectiSeznamQ(vstup: string): Q[] | null {
  const casti = vstup
    .split(/[;\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!casti.length) return null;
  const out: Q[] = [];
  for (const c of casti) {
    const x = prectiQ(c);
    if (!x) return null;
    out.push(x);
  }
  return out;
}
