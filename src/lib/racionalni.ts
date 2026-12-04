// Racionální čísla a periodická čísla (téma 2.12): co je racionální číslo, kladné i záporné zlomky
// a desetinná čísla na číselné ose, opačné číslo a absolutní hodnota, porovnávání a seřazení,
// sčítání, odčítání, násobení a dělení se znaménky, pořadí operací a převod periodického čísla
// na zlomek. Všechno s postupem, jak ho žák píše do sešitu, a přesně v celých číslech.
//
// Pojmy, pravidla a příklady ověřeny z osmi zdrojů, které se shodují:
//   - Matematika 7, Racionální čísla (matika-note7.websnadno.cz, m7_my_racionalni_cisla.docx):
//     „Každé číslo, které lze vyjádřit jako podíl dvou celých čísel, je číslo racionální.“ Podíl je
//     celé číslo (14 : 2 = 7), desetinné číslo (4 : 5 = 0,8), nebo je dělení neukončené: ryze
//     periodické číslo 8 : 3 = 2,666… („perioda je číslice 6“) a neryze periodické
//     4229 : 3300 = 1,2815151515… („skupinu číslic 15 nazýváme perioda, skupinu číslic 28 …
//     předperioda“); „Při počítání s racionálními čísly vlastně využíváme poznatky, které jsme
//     získali při výpočtech s čísly desetinnými, zlomky a čísly celými.“;
//   - G. Stejskalová: Zlomky a racionální čísla – přehled (stejskalovag.websnadno.cz): „Racionální
//     číslo je každé číslo, které lze zapsat zlomkem“ (0,5 = 1/2; 0,3̄ = 1/3), přehled oborů
//     N, Z, Q a iracionální čísla (π), „Každé přirozené číslo i zároveň celé, racionální, reálné“;
//     opačné číslo k a/b je −a/b, „součet čísla a k němu opačného je nula“ (3/8 + (−3/8) = 0);
//     „zbytek vyjde 0 – desetinný rozvoj je ukončený“, jinak „neukončený a periodický“
//     (1/3 = 0,3̄; 16/11 = 1,4̄5̄); úlohy se zápornými zlomky a desetinnými čísly;
//   - DUM RVP, Expertní skupiny (dum.rvp.cz): 4 + (−3) = 4 − 3 = 1, 4 − (−3) = 4 + 3 = 7,
//     (−4) · (−3) = 12; „Pro dělení platí stejné znaménkové zásady jako pro násobení.“
//     „Pro zlomky a desetinná čísla platí stejné znaménkové zásady jako pro čísla celá.“;
//   - O. Holpuch: Převod periodických desetinných čísel na zlomek (SPŠ strojnická Olomouc, DUM):
//     perioda se zapisuje jednou a označí pruhem; „Každé desetinné periodické číslo je číslem
//     racionálním“; „každou číslici periody nahradíme číslicí 9“, před periodou nuly připíšeme
//     do jmenovatele: 0,1̄2̄ = 12/99 = 4/33; 0,00(220) = 220/99 900 = 11/4 995;
//     2,0(305) = 2 + 305/9 990 = 4 057/1 998; 1,05(28) = 1,05 + 28/9 900 = 10 423/9 900;
//     proč to funguje: 1/9 = 0,1̄, 1/99 = 0,0̄1̄, 5/9 = 5 · 0,1̄ = 0,5̄, 5/90 = 5/9 : 10 = 0,05̄;
//   - KM PF UJEP, Aritmetika s didaktikou II, přednáška 10: desetinné rozvoje jsou „ukončené – to
//     jsou desetinná čísla“ a „nekonečné periodické – to jsou racionální čísla, která nejsou
//     desetinná“; 1 : 7 = 0,142857…; 0,777… = 7/9; 1,5232323… = 3/2 + 23/1000 · 100/99;
//     1 = 0,9̄; hierarchie N ⊂ Z ⊂ D ⊂ Q ⊂ R;
//   - M. Kučera: „Devítková“ vlastnost prvočísel, Rozhledy matematicko-fyzikální 99 (2024):
//     periodu značíme pruhem, ryze periodické číslo (1/3 = 0,3̄), předperioda (1/6 = 0,16̄);
//     „Za periodická nepovažujeme čísla s periodou 9, neboť např. 1 = 0,9̄.“;
//   - Wikipedie: Racionální číslo (číslo, „které lze vyjádřit jako zlomek, tedy podíl celého čísla
//     a přirozeného čísla“, „Desetinný rozvoj racionálního čísla je periodický.“) a Repeating
//     decimal (x = 0,333…, 10x = 3,333…, 9x = 3, x = 3/9 = 1/3; 0,8363636… = 828/990 = 46/55;
//     zkratka 1,23444… = (1234 − 123)/900 = 1111/900 a 0,3789789… = (3789 − 3)/9990 = 631/1665,
//     „denominator has one 9 and two 0s because one digit repeats and there are two non-repeating
//     digits“; 0,999… = 9/9 = 1);
//   - I. Šestáková: Zlomky ve výuce matematiky (diplomová práce, PedF JČU 2011): racionální čísla
//     lze vyjádřit jako desetinné číslo, zlomek, smíšené číslo nebo periodické číslo.
// Výsledky testy porovnávají s příklady ze zdrojů a s nezávislým výpočtem (racionalni.test.ts).

import { jeNepravy, nsd, nsn, tex, zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import { jeKonecny, naDesetinnePostup, rozvoj, texRozvoj, textRozvoj, type Rozvoj } from './prevody.ts';
import { bezNul, mist, texD, textD, type Des } from './desetinna.ts';
import { pravidloSoucet } from './cela-operace.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export interface ReseniQ extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

export class ChybaQ extends Error {}

const P10 = (k: number) => 10 ** k;
const $ = (t: string) => `$${t}$`;
/**
 * Víc řádků pod sebou (dlouhý výpočet se vejde i na úzký telefon). Zlomky jsou v plné velikosti
 * a mezi řádky se zlomky je mezera navíc, jinak by se v KaTeXu řádky pole překrývaly.
 */
function podSebou(...r: string[]): string {
  if (r.length === 1) return r[0];
  const radky = r.map((x, i) => (i === 0 ? '' : r[i - 1].includes('\\frac') || x.includes('\\frac') ? ' \\\\[1.2em] ' : ' \\\\ ') + `\\displaystyle ${x}`);
  return `\\begin{array}{l} ${radky.join('')} \\end{array}`;
}

// ---------------------------------------------------------------------------
// Přesné počítání se zlomky (výsledek vždy v základním tvaru)

const plus = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j + b.c * a.j, a.j * b.j));
const minus = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j - b.c * a.j, a.j * b.j));
const krat = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.c, a.j * b.j));
function deleno(a: Zlomek, b: Zlomek): Zlomek {
  if (b.c === 0) throw new ChybaQ('Nulou dělit nelze.');
  return zkrat(zl(a.c * b.j, a.j * b.c));
}
/** −1, 0, 1 podle toho, jestli je a menší, rovno, nebo větší než b. */
export const porovnejZ = (a: Zlomek, b: Zlomek): -1 | 0 | 1 => Math.sign(a.c * b.j - b.c * a.j) as -1 | 0 | 1;
const absZ = (a: Zlomek) => zl(Math.abs(a.c), a.j);
const negZ = (a: Zlomek) => zl(a.c === 0 ? 0 : -a.c, a.j);

// ---------------------------------------------------------------------------
// Racionální číslo tak, jak je zapsané

/** Jak je číslo zapsané: celé číslo, zlomek, smíšené číslo, desetinné číslo, periodické číslo. */
export type Zapis = 'cele' | 'zlomek' | 'smisene' | 'des' | 'per';

export interface Q {
  /** hodnota (zlomek nemusí být v základním tvaru, když ho tak žák zapsal) */
  v: Zlomek;
  z: Zapis;
  /** u desetinného čísla počet desetinných míst */
  d?: number;
  /** u periodického čísla rozvoj, jak je zapsaný */
  r?: Rozvoj;
}

/** Hodnota periodického (nebo konečného) desetinného rozvoje jako zlomek v základním tvaru. */
export function hodnotaRozvoje(r: Rozvoj): Zlomek {
  const m = r.pred.length;
  const n = r.perioda.length;
  const zn = r.zaporne ? -1 : 1;
  if (!n) return zkrat(zl(zn * Number(`${r.cele}${r.pred}`), P10(m)));
  const jm = (P10(n) - 1) * P10(m);
  const cit = r.cele * jm + Number(r.pred + r.perioda) - Number(r.pred || '0');
  return zkrat(zl(zn * cit, jm));
}

export const qCele = (n: number): Q => ({ v: zl(n === 0 ? 0 : n), z: 'cele' });
export const qZlomek = (v: Zlomek): Q => (v.j === 1 ? qCele(v.c) : { v, z: 'zlomek' });
export const qDes = (x: Des): Q => (x.d === 0 ? qCele(x.n) : { v: zl(x.n, P10(x.d)), z: 'des', d: x.d });
export const qPer = (r: Rozvoj): Q => ({ v: hodnotaRozvoje(r), z: 'per', r });
export const qSmisene = (v: Zlomek): Q => (v.j === 1 || !jeNepravy(v) ? qZlomek(v) : { v, z: 'smisene' });

/** Desetinné číslo (jen u zápisu 'des' nebo 'cele'). */
export function desQ(q: Q): Des {
  const d = q.z === 'des' ? q.d ?? 0 : 0;
  return { n: (q.v.c * P10(d)) / q.v.j, d };
}

export const jeZap = (q: Q) => q.v.c < 0;

/** Opačné číslo se stejným zápisem. */
export function negQ(q: Q): Q {
  const v = negZ(q.v);
  return q.r ? { ...q, v, r: { ...q.r, zaporne: !q.r.zaporne && v.c !== 0 } } : { ...q, v };
}
export const absQ = (q: Q): Q => (jeZap(q) ? negQ(q) : q);

/** LaTeX čísla tak, jak je zapsané. */
export function texQ(q: Q): string {
  switch (q.z) {
    case 'cele':
      return String(q.v.c / q.v.j);
    case 'zlomek':
      return tex(q.v);
    case 'smisene':
      return tex(q.v, { smisene: true });
    case 'des':
      return texD(desQ(q));
    case 'per':
      return texRozvoj(q.r!);
  }
}

/** Text čísla s typografickým minus (do SVG a hlášek). */
export function textQ(q: Q): string {
  const zn = jeZap(q) ? '−' : '';
  const a = absQ(q);
  switch (q.z) {
    case 'cele':
      return zn + String(a.v.c / a.v.j);
    case 'zlomek':
      return `${zn}${a.v.c}/${a.v.j}`;
    case 'smisene': {
      const c = Math.floor(a.v.c / a.v.j);
      return `${zn}${c} ${a.v.c % a.v.j}/${a.v.j}`;
    }
    case 'des':
      return textD(desQ(q)).replace('-', '−');
    case 'per':
      return textRozvoj(q.r!);
  }
}

/** Záporné číslo za znaménkem operace dáme do závorky. */
export function zavQ(q: Q): string {
  const t = texQ(q);
  if (!jeZap(q)) return t;
  return q.z === 'zlomek' || q.z === 'smisene' ? `\\left(${t}\\right)` : `(${t})`;
}

/** Zlomek vždy se zlomkovou čarou, i když je celý (−2 = −8/4 po rozšíření). */
const texF = (z: Zlomek) => `${z.c < 0 ? '-' : ''}\\frac{${Math.abs(z.c)}}{${z.j}}`;
const zavF = (z: Zlomek) => (z.c < 0 ? `\\left(${texF(z)}\\right)` : texF(z));

/**
 * Přečte číslo, jak ho napíše žák: „-3/4“, „−1 1/2“, „-2,5“, „0,8(3)“, „-0,(3)“, „7“.
 * Perioda se píše do závorky. Vrací null, když zápis nedává smysl.
 */
export function prectiQ(vstup: string): Q | null {
  const s = vstup
    .trim()
    .replace(/[−–—]/g, '-')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ');
  if (!s) return null;
  const zn = (m: string | undefined) => (m ? -1 : 1);
  const kratke = (...t: (string | undefined)[]) => t.every((x) => (x ?? '').length <= 8);
  let m = s.match(/^(-)?(\d+)$/);
  if (m && kratke(m[2])) return qCele(zn(m[1]) * Number(m[2]));
  m = s.match(/^(-)?(\d+)\/(\d+)$/);
  if (m && kratke(m[2], m[3])) {
    if (Number(m[3]) === 0) return null;
    return { v: zl(zn(m[1]) * Number(m[2]), Number(m[3])), z: 'zlomek' };
  }
  m = s.match(/^(-)?(\d+) (\d+)\/(\d+)$/);
  if (m && kratke(m[2], m[3], m[4])) {
    const j = Number(m[4]);
    const c = Number(m[3]);
    if (j === 0 || c >= j || c === 0) return null;
    return { v: zl(zn(m[1]) * (Number(m[2]) * j + c), j), z: 'smisene' };
  }
  m = s.match(/^(-)?(\d*)[,.](\d*)\((\d+)\)$/);
  if (m && kratke(m[2], m[3], m[4]) && m[3].length + m[4].length <= 8) {
    if (/^0+$/.test(m[4])) return m[3] ? prectiQ(`${m[1] ?? ''}${m[2] || '0'},${m[3]}`) : prectiQ(`${m[1] ?? ''}${m[2] || '0'}`);
    const r: Rozvoj = { zaporne: !!m[1], cele: Number(m[2] || '0'), pred: m[3], perioda: m[4] };
    const q = qPer(r);
    if (q.v.c === 0) return qCele(0);
    return q;
  }
  m = s.match(/^(-)?(\d*)[,.](\d+)$/);
  if (m && kratke(m[2]) && m[3].length <= 6) {
    const n = Number((m[2] || '0') + m[3]) * zn(m[1]);
    return qDes({ n: n === 0 ? 0 : n, d: m[3].length });
  }
  return null;
}

/** Číslo ze zápisu (pro texty a testy; při chybě vyhodí výjimku). */
export function q(zapis: string): Q {
  const x = prectiQ(zapis);
  if (!x) throw new Error(`Neplatné racionální číslo: ${zapis}`);
  return x;
}

/** Hodnota jako zápis do výsledku: celé číslo, desetinné číslo (když to jde a chceme), nebo zlomek. */
export function vysledekQ(v: Zlomek, desetinne: boolean): Q {
  const z = zkrat(v);
  if (z.j === 1) return qCele(z.c);
  if (desetinne && jeKonecny(z)) {
    const r = rozvoj(z);
    if (r.pred.length <= 6) {
      const n = Number(`${r.cele}${r.pred}`);
      return qDes({ n: r.zaporne ? -n : n, d: r.pred.length });
    }
  }
  return qZlomek(z);
}

// ---------------------------------------------------------------------------
// Převody zápisu (krátce, do postupu výpočtu)

/** „0{,}8\overline{3} = \frac{83 - 8}{90} = \frac{75}{90} = \frac{5}{6}“ */
export function perNaZlomekTex(r: Rozvoj): string {
  const m = r.pred.length;
  const n = r.perioda.length;
  const jm = (P10(n) - 1) * P10(m);
  const vse = Number(`${r.cele}${r.pred}${r.perioda}`);
  const bez = Number(`${r.cele}${r.pred}`);
  const zn = r.zaporne ? '-' : '';
  const raw = zl(vse - bez, jm);
  const z = zkrat(raw);
  const cast = bez ? `${zn}\\frac{${vse} - ${bez}}{${jm}} = ` : '';
  const zakladni = nsd(raw.c, raw.j) > 1 ? ` = ${zn}${tex(z)}` : '';
  return `${texRozvoj(r)} = ${cast}${zn}\\frac{${raw.c}}{${jm}}${zakladni}`;
}

/** Převod jednoho čísla na zlomek, jak se zapíše do postupu. */
function naZlomekTex(x: Q): string {
  if (x.z === 'per') return perNaZlomekTex(x.r!);
  if (x.z === 'smisene') {
    const a = absZ(x.v);
    const c = Math.floor(a.c / a.j);
    const zn = jeZap(x) ? '-' : '';
    return `${texQ(x)} = ${zn}\\frac{${c} \\cdot ${a.j} + ${a.c % a.j}}{${a.j}} = ${tex(x.v)}`;
  }
  if (x.z === 'des') {
    const d = desQ(x);
    const zn = d.n < 0 ? '-' : '';
    const raw = `${zn}\\frac{${Math.abs(d.n)}}{${P10(d.d)}}`;
    const z = zkrat(x.v);
    return z.j === P10(d.d) ? `${texQ(x)} = ${raw}` : `${texQ(x)} = ${raw} = ${tex(z)}`;
  }
  return texQ(x);
}

// ---------------------------------------------------------------------------
// Výraz: čtení a zápis

export type Op = '+' | '-' | '·' | ':';

export type Uzel =
  | { t: 'c'; q: Q; plus?: boolean }
  | { t: 'z'; v: Uzel; hran?: boolean }
  | { t: 'neg'; v: Uzel }
  | { t: 'o'; op: Op; a: Uzel; b: Uzel };

const OP_TEX: Record<Op, string> = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };

type Pozice = 'start' | 'pravy' | 'krat';

/** Výraz v LaTeXu; záporné číslo za znaménkem operace a u násobení a dělení dá do závorky. */
export function texU(u: Uzel, poz: Pozice = 'start'): string {
  switch (u.t) {
    case 'c': {
      if (u.plus) return poz === 'start' ? `+${texQ(u.q)}` : `(+${texQ(u.q)})`;
      return poz === 'start' ? texQ(u.q) : zavQ(u.q);
    }
    case 'z':
      if (!u.hran && u.v.t === 'c' && !u.v.plus && jeZap(u.v.q)) return zavQ(u.v.q);
      if (u.hran) return `[${texU(u.v)}]`;
      return texU(u.v).includes('\\frac') ? `\\left(${texU(u.v)}\\right)` : `(${texU(u.v)})`;
    case 'neg': {
      const v = u.v.t === 'z' ? u.v.v : u.v;
      return `-${u.v.t === 'z' && u.v.hran ? `[${texU(v)}]` : `(${texU(v)})`}`;
    }
    case 'o':
      if (u.op === '+' || u.op === '-') return `${texU(u.a, poz)} ${OP_TEX[u.op]} ${texU(u.b, 'pravy')}`;
      return `${texU(u.a, 'krat')} ${OP_TEX[u.op]} ${texU(u.b, 'krat')}`;
  }
}

export function hodnotaU(u: Uzel): Zlomek {
  switch (u.t) {
    case 'c':
      return u.q.v;
    case 'z':
      return hodnotaU(u.v);
    case 'neg':
      return negZ(hodnotaU(u.v));
    case 'o': {
      const a = hodnotaU(u.a);
      const b = hodnotaU(u.b);
      if (u.op === '+') return plus(a, b);
      if (u.op === '-') return minus(a, b);
      if (u.op === '·') return krat(a, b);
      return deleno(a, b);
    }
  }
}

type Tok = { t: 'n'; q: Q } | { t: 'op'; v: Op } | { t: '(' | ')' | '[' | ']' };

function tokeny(s0: string): Tok[] {
  const s = s0
    .replace(/\\cdot/g, '·')
    .replace(/\\left|\\right/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×]/g, '·')
    .replace(/\s+/g, ' ');
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === ' ') {
      i++;
      continue;
    }
    const zbytek = s.slice(i);
    const m =
      zbytek.match(/^\d*[,.]\d*\(\d+\)/) ??
      zbytek.match(/^\d*[,.]\d+/) ??
      zbytek.match(/^\d+ \d+\/\d+(?![\d,.])/) ??
      zbytek.match(/^\d+\/\d+(?![\d,.])/) ??
      zbytek.match(/^\d+(?![\d,.])/);
    if (m) {
      const qq = prectiQ(m[0]);
      if (!qq) throw new ChybaQ(`Číslu „${m[0]}“ nerozumím. Zlomek piš 3/4, smíšené číslo 1 1/2, desetinné číslo 2,5 a periodické 0,8(3).`);
      out.push({ t: 'n', q: qq });
      i += m[0].length;
      continue;
    }
    if (ch === '/') throw new ChybaQ('Lomítko piš jen uvnitř zlomku (3/4). Dělení piš dvojtečkou :');
    if ('+-·:'.includes(ch)) out.push({ t: 'op', v: ch as Op });
    else if ('()[]'.includes(ch)) out.push({ t: ch as '(' | ')' | '[' | ']' });
    else throw new ChybaQ(`Znaku „${ch}“ nerozumím. Piš čísla, znaménka + − · : a závorky.`);
    i++;
  }
  return out;
}

/** Přečte výpočet „(-3/4) + 5/6“, „-2,5 · 0,4“, „0,(3) + 1/6“, „(-1/2 + 3/4) : (-5/8)“. */
export function prectiVypocetQ(s: string): Uzel {
  const tok = tokeny(s);
  if (!tok.length) throw new ChybaQ('Napiš příklad, třeba (-3/4) + 5/6.');
  let i = 0;
  const peek = () => tok[i];

  function vyraz(): Uzel {
    let u = clen(true);
    for (;;) {
      const x = peek();
      if (x?.t !== 'op' || (x.v !== '+' && x.v !== '-')) return u;
      i++;
      u = { t: 'o', op: x.v, a: u, b: clen(false) };
    }
  }
  function clen(znamenko: boolean): Uzel {
    let u = cinitel(znamenko);
    for (;;) {
      const x = peek();
      if (x?.t !== 'op' || (x.v !== '·' && x.v !== ':')) return u;
      i++;
      u = { t: 'o', op: x.v, a: u, b: cinitel(false) };
    }
  }
  function zavorka(): Uzel {
    const x = tok[i++];
    const hran = x.t === '[';
    const v = vyraz();
    const k = tok[i++];
    if (!k || k.t !== (hran ? ']' : ')')) throw new ChybaQ(`Chybí zavírací závorka ${hran ? ']' : ')'}.`);
    return { t: 'z', v, hran };
  }
  function cinitel(znamenko: boolean): Uzel {
    const x = peek();
    if (!x) throw new ChybaQ('Příklad nečekaně končí. Nechybí na konci číslo?');
    if (x.t === 'op' && (x.v === '+' || x.v === '-')) {
      if (!znamenko) throw new ChybaQ('Dvě znaménka vedle sebe nepiš. Záporné číslo dej do závorky: 3/4 - (-1/2).');
      i++;
      const y = peek();
      if (y?.t === 'n') {
        i++;
        return x.v === '-' ? { t: 'c', q: negQ(y.q) } : { t: 'c', q: y.q, plus: true };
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
  hodnotaU(u); // ověří dělení nulou
  return u;
}

// ---------------------------------------------------------------------------
// Sjednocení zápisu: periodická a smíšená čísla na zlomky, desetinná čísla na zlomky, když jsou
// ve výpočtu i zlomky

function listy(u: Uzel): Q[] {
  if (u.t === 'c') return [u.q];
  if (u.t === 'z' || u.t === 'neg') return listy(u.v);
  return [...listy(u.a), ...listy(u.b)];
}

function mapListy(u: Uzel, f: (q: Q) => Q): Uzel {
  if (u.t === 'c') return { ...u, q: f(u.q), plus: u.plus };
  if (u.t === 'z' || u.t === 'neg') return { ...u, v: mapListy(u.v, f) };
  return { ...u, a: mapListy(u.a, f), b: mapListy(u.b, f) };
}

/** Počítá se s desetinnými čísly (jsou tam desetinná čísla a žádné zlomky)? */
export function desetinnyRezim(u: Uzel): boolean {
  const l = listy(u);
  return l.some((x) => x.z === 'des') && l.every((x) => x.z === 'des' || x.z === 'cele');
}

/** Vrátí výraz, ve kterém jsou jen celá a desetinná čísla, nebo jen celá čísla a zlomky. */
function sjednot(u: Uzel, kroky: Krok[]): { u: Uzel; des: boolean } {
  const l = listy(u);
  const des = desetinnyRezim(u);
  const maZlomky = l.some((x) => x.z === 'zlomek' || x.z === 'smisene' || x.z === 'per');
  const prevest = (x: Q) => x.z === 'per' || x.z === 'smisene' || (x.z === 'des' && maZlomky);
  const kPrevodu = l.filter(prevest);
  if (!kPrevodu.length) return { u, des };
  const vety: string[] = [];
  if (kPrevodu.some((x) => x.z === 'per')) vety.push('Periodické číslo převedeme na zlomek: do jmenovatele tolik devítek, kolik číslic má perioda, a tolik nul, kolik číslic je mezi čárkou a periodou.');
  if (kPrevodu.some((x) => x.z === 'des')) vety.push('Ve výpočtu jsou zlomky i desetinná čísla. Desetinná čísla zapíšeme zlomky: kolik desetinných míst, tolik nul ve jmenovateli.');
  if (kPrevodu.some((x) => x.z === 'smisene')) vety.push('Smíšená čísla převedeme na nepravé zlomky.');
  const prevody = [...new Set(kPrevodu.map((x) => naZlomekTex(absQ(x))))];
  const u2 = mapListy(u, (x) => (prevest(x) ? qZlomek(zkrat(x.v)) : x));
  kroky.push({ popis: vety.join(' '), latex: podSebou(...prevody, `${texU(u)} = ${texU(u2)}`) });
  return { u: u2, des: false };
}

// ---------------------------------------------------------------------------
// Sčítání a odčítání dvou čísel

/** Součet x + y: postup podle pravidel pro celá čísla (se zlomky přes společného jmenovatele). */
function soucetKroky(x: Q, y: Q, des: boolean, kroky: Krok[], uvod: string): Q {
  const v = plus(x.v, y.v);
  const vq = vysledekQ(v, des);
  const zt = `${texQ(x)} + ${zavQ(y)}`;
  if (des) {
    const X = desQ(absQ(x));
    const Y = desQ(absQ(y));
    const T = (d: Des) => texD(bezNul(d));
    const sX = jeZap(x);
    const sY = jeZap(y);
    if (x.v.c === 0 || y.v.c === 0) {
      kroky.push({ popis: `${uvod}Přičtení nuly číslo nezmění.`, latex: `${zt} = ${texQ(vq)}` });
    } else if (!sX && !sY) {
      kroky.push({ popis: `${uvod}Obě čísla jsou kladná, sečteme je jako desetinná čísla (čárka pod čárku).`, latex: `${zt} = ${texQ(vq)}` });
    } else if (sX && sY) {
      kroky.push({
        popis: `${uvod}Obě čísla jsou záporná. Sečteme jejich absolutní hodnoty a výsledek bude záporný jako oba sčítance.`,
        latex: `${zt} = -(${T(X)} + ${T(Y)}) = ${texQ(vq)}`,
      });
    } else if (porovnejZ(absZ(x.v), absZ(y.v)) === 0) {
      kroky.push({ popis: `${uvod}Sčítáme dvě opačná čísla. Jejich součet je vždycky nula.`, latex: `${zt} = 0` });
    } else {
      const [vetsi, mensi] = porovnejZ(absZ(x.v), absZ(y.v)) > 0 ? [x, y] : [y, x];
      const B = T(desQ(absQ(vetsi)));
      const S = T(desQ(absQ(mensi)));
      kroky.push({
        popis: `${uvod}Čísla mají různá znaménka. Od větší absolutní hodnoty odečteme menší. Výsledek má znaménko čísla s větší absolutní hodnotou (${$(texQ(vetsi))}), proto je ${jeZap(vetsi) ? 'záporný' : 'kladný'}.`,
        latex: `${zt} = ${jeZap(vetsi) ? `-(${B} - ${S})` : `${B} - ${S}`} = ${texQ(vq)}`,
      });
    }
    return vq;
  }
  // zlomky (a celá čísla)
  const L = nsn(x.v.j, y.v.j);
  if (L === 1) {
    kroky.push({ popis: uvod + pravidloSoucet(x.v.c, y.v.c), latex: `${zt} = ${texQ(vq)}` });
    return vq;
  }
  const xL = zl(x.v.c * (L / x.v.j), L);
  const yL = zl(y.v.c * (L / y.v.j), L);
  let pred = zt;
  if (x.v.j !== L || y.v.j !== L || x.z !== 'zlomek' || y.z !== 'zlomek') {
    kroky.push({
      popis: `${uvod}${x.v.j === y.v.j ? 'Jmenovatelé jsou stejní.' : `Najdeme společného jmenovatele, nejmenší je NSN(${x.v.j}, ${y.v.j}) = ${L}.`} Zlomky rozšíříme tak, aby měly jmenovatele ${L}. Znaménko zůstane u čitatele.`,
      latex: `${zt} = ${texF(xL)} + ${zavF(yL)}`,
    });
    pred = `${texF(xL)} + ${zavF(yL)}`;
    uvod = '';
  }
  const raw = zl(xL.c + yL.c, L);
  const citatel = `${xL.c} ${yL.c < 0 ? '-' : '+'} ${Math.abs(yL.c)}`;
  kroky.push({
    popis: `${uvod}Sečteme čitatele, jmenovatel opíšeme. S čitateli počítáme jako s celými čísly: ${pravidloSoucet(xL.c, yL.c)}`,
    latex: `${pred} = \\frac{${citatel}}{${L}} = ${raw.c === 0 ? '0' : texF(raw)}`,
  });
  const g = nsd(raw.c, raw.j);
  if (raw.c !== 0 && g > 1) {
    kroky.push({
      popis: g === raw.j ? `Čitatel je dělitelný jmenovatelem, výsledek je celé číslo.` : `Výsledek zkrátíme číslem ${g}.`,
      latex: `${texF(raw)} = ${texQ(vq)}`,
    });
  }
  return vq;
}

/** Sčítání nebo odčítání dvou čísel. */
function dvaScitaniKroky(a: Q, op: '+' | '-', b: Q, des: boolean, kroky: Krok[]): Q {
  if (op === '+') return soucetKroky(a, b, des, kroky, '');
  const zt = `${texQ(a)} - ${zavQ(b)}`;
  const y = negQ(b);
  if (b.v.c === 0) {
    kroky.push({ popis: 'Odečtení nuly číslo nezmění.', latex: `${zt} = ${texQ(a)}` });
    return a;
  }
  if (!jeZap(a) && !jeZap(b) && porovnejZ(a.v, b.v) >= 0) {
    // od většího kladného čísla menší: počítáme jako dřív (zlomky přes společného jmenovatele)
    const v = minus(a.v, b.v);
    const vq = vysledekQ(v, des);
    if (des || nsn(a.v.j, b.v.j) === 1) {
      kroky.push({ popis: 'Od většího kladného čísla odečítáme menší, počítáme jako dosud. Výsledek je kladný.', latex: `${zt} = ${texQ(vq)}` });
      return vq;
    }
    const L = nsn(a.v.j, b.v.j);
    const aL = zl(a.v.c * (L / a.v.j), L);
    const bL = zl(b.v.c * (L / b.v.j), L);
    const raw = zl(aL.c - bL.c, L);
    kroky.push({
      popis: `Od většího kladného čísla odečítáme menší, výsledek bude kladný. Zlomky převedeme na společného jmenovatele ${L} a odečteme čitatele.`,
      latex: podSebou(`${zt} = ${texF(aL)} - ${texF(bL)}`, `\\phantom{${zt}} = \\frac{${aL.c} - ${bL.c}}{${L}} = ${raw.c === 0 ? '0' : texF(raw)}${nsd(raw.c, raw.j) > 1 && raw.c !== 0 ? ` = ${texQ(vq)}` : ''}`),
    });
    return vq;
  }
  kroky.push({
    popis: jeZap(b)
      ? `Odečíst záporné číslo je totéž jako přičíst číslo opačné. Opačné číslo k ${$(texQ(b))} je ${$(texQ(y))}: dvě znaménka mínus vedle sebe se změní na plus.`
      : `Odečíst kladné číslo je totéž jako přičíst opačné, záporné číslo ${$(texQ(y))}.`,
    latex: `${zt} = ${texQ(a)} + ${zavQ(y)}`,
  });
  return soucetKroky(a, y, des, kroky, '');
}

// ---------------------------------------------------------------------------
// Násobení a dělení dvou čísel

function znamenkoVety(zap: number, dvaCisla: boolean): string {
  if (dvaCisla) {
    if (zap === 0) return 'Obě čísla jsou kladná, výsledek je kladný.';
    if (zap === 2) return 'Obě čísla jsou záporná. Stejná znaménka dají plus: výsledek bude kladný.';
    return 'Jedno číslo je kladné a druhé záporné. Různá znaménka dají mínus: výsledek bude záporný.';
  }
  if (zap === 0) return 'Žádné číslo není záporné, výsledek je kladný.';
  const slovy = ['', 'jedno záporné číslo', 'dvě záporná čísla', 'tři záporná čísla', 'čtyři záporná čísla'][zap] ?? `${zap} záporných čísel`;
  return `Je tu ${slovy}, to je ${zap % 2 ? 'lichý' : 'sudý'} počet. Výsledek bude ${zap % 2 ? 'záporný' : 'kladný'}.`;
}

/** Součin nebo podíl dvou čísel bez znamének (kladných), s krátkým vysvětlením. */
function nasobBezZnamenek(X: Q, op: '·' | ':', Y: Q, des: boolean): { popis: string; latex: string; v: Q } {
  const v = op === '·' ? krat(X.v, Y.v) : deleno(X.v, Y.v);
  if (des) {
    const A = desQ(X);
    const B = desQ(Y);
    if (op === '·') {
      const n = A.n * B.n;
      const d = A.d + B.d;
      const vq = vysledekQ(v, true);
      return {
        popis: `Vynásobíme bez znamének a bez desetinných čárek: ${$(`${A.n} \\cdot ${B.n} = ${n}`)}. Činitelé mají dohromady ${mist(d)}, tolik jich oddělíme i ve výsledku.`,
        latex: `${texQ(X)} \\cdot ${texQ(Y)} = ${texD({ n, d })}${bezNul({ n, d }).d !== d ? ` = ${texQ(vq)}` : ''}`,
        v: vq,
      };
    }
    const vq = vysledekQ(v, true);
    const podil = vq.z === 'des' || vq.z === 'cele' ? texQ(vq) : `${tex(vq.v)} = ${texRozvoj(rozvoj(vq.v))}`;
    const konec = vq.z === 'zlomek' ? ' Podíl není konečné desetinné číslo, zapíšeme ho zlomkem nebo periodickým číslem.' : '';
    if (B.d === 0) return { popis: `Vydělíme bez znamének, desetinné číslo dělíme celým číslem.${konec}`, latex: `${texQ(X)} : ${texQ(Y)} = ${podil}`, v: vq };
    const k = B.d;
    const A2: Des = { n: A.n * P10(Math.max(0, k - A.d)), d: Math.max(0, A.d - k) };
    return {
      popis: `Vydělíme bez znamének. Dělitel ${$(texQ(Y))} má ${mist(k)}: posuneme desetinnou čárku u dělitele i u dělence o ${k} ${k === 1 ? 'místo' : 'místa'} doprava (obě čísla vynásobíme ${P10(k)}). Podíl se tím nezmění.${konec}`,
      latex: `${texQ(X)} : ${texQ(Y)} = ${texD(A2)} : ${B.n} = ${podil}`,
      v: vq,
    };
  }
  // zlomky a celá čísla
  const vq = vysledekQ(v, false);
  let x = X.v;
  let y = Y.v;
  let zacatek = `${texQ(X)} ${op === '·' ? '\\cdot' : ':'} ${texQ(Y)}`;
  let popis = '';
  if (op === ':') {
    const p = zl(y.j, y.c);
    popis = `Dělit číslem je totéž jako násobit číslem převráceným: převrácené číslo k ${$(texQ(Y))} je ${$(tex(p))}. `;
    zacatek += ` = ${texQ(X)} \\cdot ${tex(p)}`;
    y = p;
  }
  if (x.j === 1 && y.j === 1) {
    return { popis: popis + 'Vynásobíme čísla bez znamének.', latex: `${zacatek} = ${texQ(vq)}`, v: vq };
  }
  const cit = `${x.c} \\cdot ${y.c}`;
  const jm = x.j === 1 ? `${y.j}` : y.j === 1 ? `${x.j}` : `${x.j} \\cdot ${y.j}`;
  const raw = zl(x.c * y.c, x.j * y.j);
  const zkratit = nsd(raw.c, raw.j) > 1;
  return {
    popis: `${popis}Vynásobíme bez znamének: čitatel krát čitatel, jmenovatel krát jmenovatel${zkratit ? ', a výsledek zkrátíme (krátit můžeš i dřív, křížem)' : ''}.`,
    latex: `${zacatek} = \\frac{${cit}}{${jm}} = \\frac{${raw.c}}{${raw.j}}${zkratit ? ` = ${texQ(vq)}` : ''}`,
    v: vq,
  };
}

function dvaNasobeniKroky(a: Q, op: '·' | ':', b: Q, des: boolean, kroky: Krok[]): Q {
  const zt = `${zavQ(a)} ${op === '·' ? '\\cdot' : ':'} ${zavQ(b)}`;
  if (op === ':' && b.v.c === 0) throw new ChybaQ('Nulou dělit nelze.');
  if (a.v.c === 0 || b.v.c === 0) {
    kroky.push({ popis: op === ':' ? 'Nulu dělíme nenulovým číslem, výsledek je 0.' : 'Jedno z čísel je nula. Součin s nulou je vždycky 0, nula nemá znaménko.', latex: `${zt} = 0` });
    return qCele(0);
  }
  const zap = [a, b].filter(jeZap).length;
  kroky.push({ popis: `Nejdřív znaménko, stejně jako u celých čísel. ${znamenkoVety(zap, true)}` });
  const n = nasobBezZnamenek(absQ(a), op, absQ(b), des);
  kroky.push({ popis: n.popis, latex: n.latex });
  const vq = zap % 2 ? negQ(n.v) : n.v;
  kroky.push({ popis: zap % 2 ? 'Výsledku dáme znaménko mínus.' : 'Výsledek je kladný.', latex: `${zt} = ${texQ(vq)}` });
  return vq;
}

// ---------------------------------------------------------------------------
// Delší výpočty: pořadí operací

/** Číslo je list výrazu: číslo nebo číslo v závorce. */
const jeList = (u: Uzel): boolean => u.t === 'c' || (u.t === 'z' && jeList(u.v));
const cisloListu = (u: Uzel): Q | null => (u.t === 'c' ? u.q : u.t === 'z' ? cisloListu(u.v) : null);

function maZavorku(u: Uzel): boolean {
  if (u.t === 'c') return false;
  if (u.t === 'z' || u.t === 'neg') return !jeList(u.v) || maZavorku(u.v);
  return maZavorku(u.a) || maZavorku(u.b);
}
const jeNasobeni = (u: Uzel) => u.t === 'o' && (u.op === '·' || u.op === ':');
function maNasobeni(u: Uzel): boolean {
  if (u.t === 'c') return false;
  if (u.t === 'z' || u.t === 'neg') return maNasobeni(u.v);
  return jeNasobeni(u) || maNasobeni(u.a) || maNasobeni(u.b);
}

/** Členy řetězce sčítání a odčítání se znaménkem. */
function clenyRetezu(u: Uzel): Q[] {
  if (u.t === 'o' && (u.op === '+' || u.op === '-')) {
    const b = cisloListu(u.b) ?? vysledekQ(hodnotaU(u.b), false);
    return [...clenyRetezu(u.a), u.op === '+' ? b : negQ(b)];
  }
  if (u.t === 'neg') {
    const v = cisloListu(u.v);
    if (v) return [negQ(v)];
  }
  return [cisloListu(u) ?? vysledekQ(hodnotaU(u), false)];
}

/** Zjednodušený zápis řetězce: −1/2 + 2/3 − 1/4. */
const retezTex = (c: Q[]) => c.map((x, i) => (i === 0 ? texQ(x) : `${jeZap(x) ? '-' : '+'} ${texQ(absQ(x))}`)).join(' ');

/** Spočítá řetězec sčítání a odčítání; vrátí výsledek a zápis výpočtu. */
function spocitejRetez(u: Uzel, des: boolean): { v: Q; tex: string } {
  const c = clenyRetezu(u);
  const t = texU(u);
  const z = retezTex(c);
  const v = c.reduce((s, x) => plus(s, x.v), zl(0));
  const vq = vysledekQ(v, des);
  const casti = [t];
  if (z !== t) casti.push(z);
  if (des) {
    const P = c.filter((x) => !jeZap(x)).reduce((s, x) => plus(s, x.v), zl(0));
    const N = c.filter(jeZap).reduce((s, x) => plus(s, absZ(x.v)), zl(0));
    if (P.c !== 0 && N.c !== 0) {
      const tP = texQ(vysledekQ(P, true));
      const tN = texQ(vysledekQ(N, true));
      const krok = porovnejZ(P, N) < 0 ? `-(${tN} - ${tP})` : `${tP} - ${tN}`;
      if (krok !== casti[casti.length - 1]) casti.push(krok);
    }
  } else {
    const L = c.reduce((s, x) => nsn(s, x.v.j), 1);
    if (L > 1) {
      const cit = c.map((x, i) => {
        const n = (x.v.c * L) / x.v.j;
        return i === 0 ? String(n) : `${n < 0 ? '-' : '+'} ${Math.abs(n)}`;
      });
      casti.push(`\\frac{${cit.join(' ')}}{${L}}`);
      const raw = zl(v.c * (L / v.j), L);
      if (nsd(raw.c, raw.j) > 1 && raw.c !== 0) casti.push(texF(raw));
    }
  }
  casti.push(texQ(vq));
  return { v: vq, tex: casti.join(' = ') };
}

/** Řetězec násobení a dělení jako čísla a operace (zleva doprava). */
function retezNasobeni(u: Uzel): { cisla: Q[]; ops: ('·' | ':')[] } {
  if (u.t === 'o' && (u.op === '·' || u.op === ':')) {
    const l = retezNasobeni(u.a);
    return { cisla: [...l.cisla, cisloListu(u.b) ?? vysledekQ(hodnotaU(u.b), false)], ops: [...l.ops, u.op] };
  }
  return { cisla: [cisloListu(u) ?? vysledekQ(hodnotaU(u), false)], ops: [] };
}

function spocitejNasobeni(u: Uzel, des: boolean): { v: Q; tex: string } {
  const { cisla, ops } = retezNasobeni(u);
  const v = hodnotaU(u);
  const zapor = cisla.filter(jeZap).length;
  const vq = vysledekQ(v, des && ops.every((o) => o === '·') ? true : des && jeKonecny(v));
  const casti = [texU(u)];
  // dělení zlomkem: převrácené číslo
  if (!des && ops.includes(':')) {
    casti.push(cisla.map((x, i) => (i === 0 ? zavQ(x) : `\\cdot ${ops[i - 1] === ':' ? zavF(zl(x.v.j, x.v.c)) : zavQ(x)}`)).join(' '));
  }
  casti.push(texQ(vq));
  const pozn = cisla.some((x) => x.v.c === 0) ? 'násobíme nulou' : zapor === 0 ? 'bez záporných čísel' : `${['', 'jedno záporné číslo', 'dvě záporná čísla', 'tři záporná čísla'][zapor] ?? `${zapor} záporných čísel`}, výsledek ${zapor % 2 ? 'záporný' : 'kladný'}`;
  return { v: vq, tex: `${$(casti.join(' = '))} (${pozn})` };
}

interface Stav {
  det: string[];
  nasobeniVZavorce: boolean;
}

function provedNasobeni(u: Uzel, des: boolean, st: Stav): Uzel {
  if (jeNasobeni(u)) {
    const r = spocitejNasobeni(u, des);
    st.det.push(r.tex);
    return { t: 'c', q: r.v };
  }
  if (u.t === 'o') return { ...u, a: provedNasobeni(u.a, des, st), b: provedNasobeni(u.b, des, st) };
  return u;
}

function stupen(u: Uzel, des: boolean, st: Stav): { u: Uzel; nasobeni: boolean } {
  if (maNasobeni(u)) return { u: provedNasobeni(u, des, st), nasobeni: true };
  if (u.t === 'o') {
    const r = spocitejRetez(u, des);
    st.det.push($(r.tex));
    return { u: { t: 'c', q: r.v }, nasobeni: false };
  }
  return { u: { t: 'c', q: vysledekQ(hodnotaU(u), des) }, nasobeni: false };
}

function provedZavorky(u: Uzel, des: boolean, st: Stav): Uzel {
  if (u.t === 'c') return u;
  if (u.t === 'z' || u.t === 'neg') {
    if (jeList(u.v)) return u;
    if (!maZavorku(u.v)) {
      const s = stupen(u.v, des, st);
      if (s.nasobeni) st.nasobeniVZavorce = true;
      if (s.u.t === 'c') return u.t === 'neg' ? { t: 'c', q: negQ(s.u.q) } : s.u;
      return { ...u, v: s.u };
    }
    return { ...u, v: provedZavorky(u.v, des, st) };
  }
  return { ...u, a: provedZavorky(u.a, des, st), b: provedZavorky(u.b, des, st) };
}

/** Odstraní závorky kolem samotného čísla a opačná čísla k číslu (−(−1/2) → 1/2). */
function uklid(u: Uzel): Uzel {
  if (u.t === 'c') return u;
  if (u.t === 'z') return jeList(u.v) ? { t: 'c', q: cisloListu(u.v)! } : { ...u, v: uklid(u.v) };
  if (u.t === 'neg') {
    const v = uklid(u.v);
    return v.t === 'c' ? { t: 'c', q: negQ(v.q) } : { ...u, v };
  }
  return { ...u, a: uklid(u.a), b: uklid(u.b) };
}

function poradiKroky(u0: Uzel, des: boolean, kroky: Krok[]): Q {
  let u = u0;
  for (let i = 0; i < 30 && u.t !== 'c'; i++) {
    const pred = texU(u);
    const st: Stav = { det: [], nasobeniVZavorce: false };
    let popis: string;
    if (maZavorku(u)) {
      u = provedZavorky(u, des, st);
      popis = `Nejdřív počítáme v závorkách.${st.nasobeniVZavorce ? ' I v závorce má násobení a dělení přednost před sčítáním a odčítáním.' : ''}`;
    } else if (maNasobeni(u)) {
      u = provedNasobeni(u, des, st);
      popis = 'Násobení a dělení má přednost před sčítáním a odčítáním. Znaménko určíme jako u celých čísel. Co zatím nepočítáme, opíšeme.';
    } else {
      const r = spocitejRetez(u, des);
      const c = clenyRetezu(u);
      kroky.push({
        popis: `Nakonec sčítání a odčítání. ${c.length > 2 || !des ? (des ? 'Zjednodušíme znaménka (− (−) dá +, + (−) dá −) a sečteme.' : 'Všechna čísla převedeme na společného jmenovatele a sečteme čitatele podle pravidel pro celá čísla.') : 'Počítáme podle pravidel pro celá čísla.'}`,
        latex: r.tex,
      });
      u = { t: 'c', q: r.v };
      break;
    }
    u = uklid(u);
    const det = st.det.length === 1 ? ` Tady: ${st.det[0]}.` : st.det.length ? ` Postupně: ${st.det.join('; ')}.` : '';
    kroky.push({ popis: popis + det, latex: `${pred} = ${texU(u)}` });
  }
  if (u.t !== 'c') throw new Error('poradiKroky: výpočet neskončil');
  return u.q;
}

// ---------------------------------------------------------------------------
// Libovolný výpočet

export interface ReseniVypoctu extends ReseniQ {
  vysl: Q;
  /** počítalo se s desetinnými čísly (výsledek je desetinné číslo) */
  desetinne: boolean;
}

/** Postup k libovolnému výpočtu s racionálními čísly. Vybere nejnázornější vysvětlení. */
export function resVypocetQ(u0: Uzel): ReseniVypoctu {
  const zadaniTex = texU(u0);
  const kroky: Krok[] = [];
  const { u, des } = sjednot(u0, kroky);
  let vysl: Q;
  const a = u.t === 'o' ? cisloListu(u.a) : null;
  const b = u.t === 'o' ? cisloListu(u.b) : null;
  if (u.t === 'o' && a && b) {
    vysl = u.op === '+' || u.op === '-' ? dvaScitaniKroky(a, u.op, b, des, kroky) : dvaNasobeniKroky(a, u.op, b, des, kroky);
  } else if (u.t === 'c') {
    vysl = u.q;
  } else {
    vysl = poradiKroky(u, des, kroky);
  }
  // kontrola: postup musí vést ke správné hodnotě
  if (porovnejZ(vysl.v, hodnotaU(u0)) !== 0) throw new Error(`resVypocetQ: postup nevede k výsledku (${zadaniTex})`);
  let zaver = `${zadaniTex} = ${texQ(vysl)}`;
  if (vysl.z === 'zlomek' && jeNepravy(vysl.v)) zaver += ` = ${tex(vysl.v, { smisene: true })}`;
  return { zadaniTex, kroky, zaverTex: zaver, vysl, desetinne: des && (vysl.z === 'des' || vysl.z === 'cele') };
}

export const resTextQ = (s: string) => resVypocetQ(prectiVypocetQ(s));

// ---------------------------------------------------------------------------
// Co je racionální číslo

export type Obor = 'prirozene' | 'cele' | 'racionalni';

const NAZEV_OBORU: Record<Obor, string> = { prirozene: 'přirozené', cele: 'celé', racionalni: 'racionální' };

/** Patří číslo do oboru? */
export function patri(x: Q, obor: Obor): boolean {
  const z = zkrat(x.v);
  if (obor === 'racionalni') return true;
  if (z.j !== 1) return false;
  return obor === 'cele' || z.c > 0;
}

/** Je číslo přirozené / celé / racionální? */
export function zaradPostup(x: Q, obor: Obor): ReseniQ & { ano: boolean } {
  const kroky: Krok[] = [];
  const t = texQ(x);
  const z = zkrat(x.v);
  const ano = patri(x, obor);
  const nazev = NAZEV_OBORU[obor];
  // hodnota čísla
  if (x.z === 'zlomek' && z.j === 1) {
    kroky.push({ popis: 'Zlomek může být jen jiný zápis celého čísla: zlomková čára znamená dělení.', latex: `${t} = ${x.v.c} : ${x.v.j} = ${z.c}` });
  } else if (x.z === 'zlomek' || x.z === 'smisene') {
    kroky.push({ popis: `Zlomek ${$(t)} není celé číslo: ${$(`${Math.abs(x.v.c)} : ${x.v.j}`)} nevyjde beze zbytku, číslo leží na ose mezi dvěma celými čísly.` });
  } else if (x.z === 'des') {
    kroky.push({ popis: `Desetinné číslo ${$(t)} má za čárkou nenulové číslice, není celé. Dá se zapsat zlomkem (desetinným zlomkem).`, latex: naZlomekTex(x) });
  } else if (x.z === 'per') {
    kroky.push({ popis: `Periodické číslo ${$(t)} není celé. Dá se zapsat zlomkem: devítky ve jmenovateli.`, latex: perNaZlomekTex(x.r!) });
  } else {
    kroky.push({ popis: `${$(t)} je celé číslo${z.c > 0 ? ', a protože je kladné, je i přirozené' : z.c === 0 ? '. Nula není kladná, mezi přirozená čísla ji neřadíme' : ', ale záporné, mezi přirozená čísla nepatří'}.` });
  }
  let zaver: string;
  if (obor === 'racionalni') {
    zaver = `Každé číslo, které jde zapsat zlomkem (podílem celého čísla a přirozeného čísla), je racionální. ${x.z === 'cele' || z.j === 1 ? `Celé číslo zapíšeš zlomkem se jmenovatelem 1: ${$(`${z.c} = \\frac{${z.c}}{1}`)}.` : ''}`;
  } else if (obor === 'cele') {
    zaver = ano ? 'Číslo je celé.' : 'Celá čísla jsou jen …, −2, −1, 0, 1, 2, … Toto číslo mezi ně nepatří.';
  } else {
    zaver = ano ? 'Přirozená čísla jsou 1, 2, 3, … Toto číslo mezi ně patří.' : 'Přirozená čísla jsou jen 1, 2, 3, … (kladná celá čísla). Toto číslo mezi ně nepatří.';
  }
  kroky.push({ popis: zaver.trim() });
  return { zadaniTex: t, kroky, ano, zaverTex: `\\text{${ano ? 'Ano' : 'Ne'}: } ${t} ${ano ? '\\text{ je}' : '\\text{ není}'}\\text{ ${nazev} číslo}` };
}

// ---------------------------------------------------------------------------
// Číselná osa, opačné číslo, absolutní hodnota

/** Bod na ose: úsek mezi celými čísly je rozdělený na j dílků, bod je k dílků od nuly. */
export function osaPostup(bod: Zlomek, j: number): ReseniQ & { vysl: Zlomek } {
  const k = (bod.c * j) / bod.j;
  if (!Number.isInteger(k)) throw new Error('osaPostup: bod neleží na dílku');
  const kroky: Krok[] = [];
  const vysl = zkrat(bod);
  kroky.push({ popis: `Úsek mezi dvěma sousedními celými čísly je rozdělený na ${j} ${j <= 4 ? 'stejné dílky' : 'stejných dílků'}. Jeden dílek je ${$(`\\frac{1}{${j}}`)}.` });
  kroky.push({
    popis: `Bod leží ${Math.abs(k)} ${Math.abs(k) === 1 ? 'dílek' : Math.abs(k) <= 4 ? 'dílky' : 'dílků'} ${k < 0 ? 'vlevo' : 'vpravo'} od nuly. ${k < 0 ? 'Vlevo od nuly jsou záporná čísla, proto je číslo záporné.' : ''}`.trim(),
    latex: `${k < 0 ? '-' : ''}\\frac{${Math.abs(k)}}{${j}}${nsd(k, j) > 1 ? ` = ${tex(vysl)}` : ''}`,
  });
  return { zadaniTex: '?', kroky, vysl, zaverTex: `A = ${tex(vysl, { smisene: false })}` };
}

export function opacnePostupQ(x: Q): ReseniQ & { vysl: Q } {
  const vysl = negQ(x);
  const kroky: Krok[] = [
    {
      popis: `Opačné číslo leží na ose na druhé straně od nuly, ve stejné vzdálenosti. Liší se jen znaménkem${x.v.c === 0 ? '. Nula je opačná sama k sobě' : ''}.`,
      latex: `-${zavQ(x)} = ${texQ(vysl)}`,
    },
    { popis: 'Součet čísla a čísla k němu opačného je nula.', latex: `${texQ(x)} + ${zavQ(vysl)} = 0` },
  ];
  return { zadaniTex: texQ(x), kroky, vysl, zaverTex: `-${zavQ(x)} = ${texQ(vysl)}` };
}

export function absPostupQ(x: Q): ReseniQ & { vysl: Q } {
  const vysl = absQ(x);
  const abs = `\\left\\lvert ${texQ(x)} \\right\\rvert`;
  const kroky: Krok[] = [
    {
      popis: `Absolutní hodnota je vzdálenost čísla od nuly na číselné ose. Vzdálenost nikdy není záporná: ${jeZap(x) ? 'u záporného čísla vynecháme minus' : 'kladné číslo (i nula) zůstane, jak je'}.`,
      latex: `${abs} = ${texQ(vysl)}`,
    },
  ];
  return { zadaniTex: abs, kroky, vysl, zaverTex: `${abs} = ${texQ(vysl)}` };
}

// ---------------------------------------------------------------------------
// Porovnání a seřazení

export type ZnakQ = '<' | '=' | '>';
const znakZ = (a: Zlomek, b: Zlomek): ZnakQ => (['<', '=', '>'] as const)[porovnejZ(a, b) + 1];

/** Obě čísla zapsaná stejně: desetinnými čísly se stejným počtem míst, nebo zlomky se společným jmenovatelem. */
function stejnyZapis(a: Q, b: Q): { ta: string; tb: string; prevod: string[]; popis: string; ca: number; cb: number } {
  const des = (x: Q) => x.z === 'des' || x.z === 'cele';
  if (des(a) && des(b)) {
    const A = desQ(a);
    const B = desQ(b);
    const k = Math.max(A.d, B.d);
    const pA = { n: A.n * P10(k - A.d), d: k };
    const pB = { n: B.n * P10(k - B.d), d: k };
    const doplnit = A.d !== B.d;
    return {
      ta: texD(pA),
      tb: texD(pB),
      prevod: [],
      popis: doplnit ? 'Obě čísla zapíšeme se stejným počtem desetinných míst (chybějící místa doplníme nulami).' : '',
      ca: Math.abs(pA.n),
      cb: Math.abs(pB.n),
    };
  }
  const za = zkrat(a.v);
  const zb = zkrat(b.v);
  const L = nsn(za.j, zb.j);
  const fa = zl((za.c * L) / za.j, L);
  const fb = zl((zb.c * L) / zb.j, L);
  const prevod: string[] = [];
  for (const [x, f] of [
    [a, fa],
    [b, fb],
  ] as const) {
    if (x.z === 'zlomek' && x.v.j === L) continue;
    let retez = x.z === 'des' || x.z === 'per' || x.z === 'smisene' ? naZlomekTex(x).split(' = ') : [texQ(x)];
    const kde = retez.indexOf(texF(f));
    if (kde > 0) retez = retez.slice(0, kde + 1);
    else retez.push(texF(f));
    prevod.push(retez.join(' = '));
  }
  return {
    ta: texF(fa),
    tb: texF(fb),
    prevod,
    popis: `Obě čísla zapíšeme jako zlomky se společným jmenovatelem ${L}.`,
    ca: Math.abs(fa.c),
    cb: Math.abs(fb.c),
  };
}

export function porovnejPostupQ(a: Q, b: Q): ReseniQ & { znak: ZnakQ } {
  const znak = znakZ(a.v, b.v);
  const zadaniTex = `${texQ(a)} \\;?\\; ${texQ(b)}`;
  const zaverTex = `${texQ(a)} ${znak} ${texQ(b)}`;
  const kroky: Krok[] = [];
  const sa = Math.sign(a.v.c);
  const sb = Math.sign(b.v.c);
  if (sa !== sb) {
    const [zap, druhe] = sa < sb ? [a, b] : [b, a];
    kroky.push({
      popis: `${$(texQ(zap))} je záporné číslo, ${$(texQ(druhe))} je ${druhe.v.c === 0 ? 'nula' : 'kladné'}. Na ose leží záporná čísla vlevo od nuly, kladná vpravo. Záporné číslo je vždycky menší než nula i než každé kladné číslo.`,
      latex: zaverTex,
    });
    return { zadaniTex, kroky, znak, zaverTex };
  }
  const s = stejnyZapis(a, b);
  if (s.popis || s.prevod.length) kroky.push({ popis: s.popis, latex: s.prevod.length ? podSebou(...s.prevod) : `${texQ(a)} = ${s.ta} \\qquad ${texQ(b)} = ${s.tb}` });
  const absZnak: ZnakQ = s.ca < s.cb ? '<' : s.ca > s.cb ? '>' : '=';
  if (znak === '=') {
    kroky.push({ popis: 'Po úpravě jsou čísla stejná. Jsou to dva zápisy téhož čísla.', latex: `${s.ta} = ${s.tb}` });
  } else if (sa > 0) {
    kroky.push({
      popis: s.ta.includes('frac') ? `Obě čísla jsou kladná. Se stejným jmenovatelem je větší zlomek s větším čitatelem.` : 'Obě čísla jsou kladná. Porovnáme je po řádech zleva.',
      latex: `${s.ta} ${znak} ${s.tb}`,
    });
  } else {
    const ta = s.ta.replace(/^-/, '');
    const tb = s.tb.replace(/^-/, '');
    kroky.push({
      popis: `Obě čísla jsou záporná. Větší je to, které je na ose blíž nule, tedy to s menší absolutní hodnotou. Nejdřív porovnáme čísla bez znamének: ${$(`${ta} ${absZnak} ${tb}`)}. U záporných čísel je to naopak.`,
      latex: `${s.ta} ${znak} ${s.tb}`,
    });
  }
  return { zadaniTex, kroky, znak, zaverTex };
}

/** Desetinný zápis čísla pro seřazení (periodické s pruhem). */
function desZapis(x: Q): string {
  if (x.z === 'des' || x.z === 'cele' || x.z === 'per') return texQ(x);
  return texRozvoj(rozvoj(x.v));
}

export function seradPostupQ(cisla: Q[], smer: 'vzestupne' | 'sestupne' = 'vzestupne'): ReseniQ & { poradi: Q[] } {
  const kroky: Krok[] = [];
  const zadaniTex = cisla.map(texQ).join(';\\; ');
  const prevody = cisla.filter((x) => x.z === 'zlomek' || x.z === 'smisene').map((x) => `${texQ(x)} = ${desZapis(x)}`);
  if (prevody.length) {
    kroky.push({
      popis: 'Abychom čísla snadno porovnali, zapíšeme zlomky desetinnými čísly (čitatel vydělíme jmenovatelem; periodu označíme pruhem).',
      latex: podSebou(...prevody),
    });
  }
  const zap = cisla.filter((x) => x.v.c < 0);
  const nez = cisla.filter((x) => x.v.c >= 0);
  const vzest = [...cisla].sort((x, y) => porovnejZ(x.v, y.v));
  kroky.push({
    popis: `Záporná čísla jsou menší než nula i než všechna kladná čísla${zap.length ? `: ${zap.map((x) => $(desZapis(x))).join(', ')}` : ''}. ${zap.length > 1 ? 'Mezi zápornými čísly je menší to, které má větší absolutní hodnotu (je dál od nuly).' : ''} ${nez.length > 1 ? 'Mezi kladnými je menší to, které je blíž nule.' : ''}`.trim(),
  });
  const poradi = smer === 'vzestupne' ? vzest : [...vzest].reverse();
  const z = smer === 'vzestupne' ? '<' : '>';
  const ret = (f: (x: Q) => string) =>
    poradi.map((x, i) => (i === 0 ? f(x) : `${porovnejZ(poradi[i - 1].v, x.v) === 0 ? '=' : z} ${f(x)}`)).join(' ');
  kroky.push({ popis: smer === 'vzestupne' ? 'Seřadíme od nejmenšího po největší.' : 'Seřadíme od největšího po nejmenší.', latex: ret(desZapis) });
  return { zadaniTex, kroky, poradi, zaverTex: ret(texQ) };
}

// ---------------------------------------------------------------------------
// Zlomek → desetinné (i periodické) číslo, se znaménkem

export function naDesPostupQ(z0: Zlomek): ReseniQ & { rozvoj: Rozvoj } {
  const z = z0;
  const zap = z.c < 0;
  const r = naDesetinnePostup({ hodnota: absZ(z), zapis: z.j === 1 ? 'cele' : 'zlomek' });
  const kroky: Krok[] = [];
  if (zap) kroky.push({ popis: 'Číslo je záporné. Převedeme ho bez znaménka a minus připíšeme na konec.' });
  kroky.push(...r.kroky);
  const roz = rozvoj(z);
  if (zap) kroky.push({ popis: 'Připíšeme znaménko minus.', latex: `${tex(z)} = ${texRozvoj(roz)}` });
  return { zadaniTex: tex(z), kroky, rozvoj: roz, zaverTex: `${tex(z)} = ${texRozvoj(roz)}` };
}

// ---------------------------------------------------------------------------
// Periodické číslo → zlomek

/** Jmenovatel: n devítek a m nul. */
const devitky = (n: number, m: number) => (P10(n) - 1) * P10(m);

export function perNaZlomekPostup(r: Rozvoj): ReseniQ & { vysledek: Zlomek } {
  if (!r.perioda) throw new Error('perNaZlomekPostup: číslo není periodické');
  const kroky: Krok[] = [];
  const zap = r.zaporne;
  const R: Rozvoj = { ...r, zaporne: false };
  const zadaniTex = texRozvoj(r);
  const n = r.perioda.length;
  const m = r.pred.length;
  const p = Number(r.perioda);
  const vysl = hodnotaRozvoje(R);
  if (zap) kroky.push({ popis: 'Číslo je záporné. Převedeme ho bez znaménka a minus připíšeme nakonec.' });
  const jedna = `0{,}\\overline{${'0'.repeat(n - 1)}1}`;
  const devTxt = n === 1 ? 'jednu devítku' : n <= 4 ? `${n} devítky` : `${n} devítek`;
  // ryze periodická část 0,(p) = p / 99…9
  const ryze = `0{,}\\overline{${r.perioda}}`;
  const ryzeZl = zl(p, devitky(n, 0));
  const krokRyze: Krok = {
    popis:
      `Perioda ${r.perioda} má ${n === 1 ? 'jednu číslici' : n <= 4 ? `${n} číslice` : `${n} číslic`}. Víme, že ${$(`1 : ${devitky(n, 0)} = ${jedna}`)}, tedy ${$(`\\frac{1}{${devitky(n, 0)}} = ${jedna}`)}. ` +
      `Číslo ${$(ryze)} je ${p}krát větší, proto je to ${$(`\\frac{${p}}{${devitky(n, 0)}}`)}: do čitatele napíšeme periodu, do jmenovatele ${devTxt}.`,
    latex: `${ryze} = ${texF(ryzeZl)}`,
  };
  if (!m) kroky.push(krokRyze);
  const vysledekTex = (z: Zlomek) => `${tex(z)}${jeNepravy(z) && z.j !== 1 ? ` = ${tex(z, { smisene: true })}` : ''}`;
  let zaver: string;
  if (!m && r.cele === 0) {
    const g = nsd(p, devitky(n, 0));
    if (g > 1) kroky.push({ popis: `Zlomek zkrátíme číslem ${g}.`, latex: `${texF(ryzeZl)} = ${tex(vysl)}` });
    zaver = `${texF(ryzeZl)}${g > 1 ? ` = ${tex(vysl)}` : ''}`;
  } else if (!m) {
    // celá část a hned perioda: 2,(6) = 2 + 6/9
    const z = zkrat(ryzeZl);
    kroky.push({
      popis: `Celá část ${r.cele} zůstane, zlomkem zapíšeme jen periodickou část.${nsd(p, devitky(n, 0)) > 1 ? ' Zlomek hned zkrátíme.' : ''} Smíšené číslo nakonec převedeme na nepravý zlomek.`,
      latex: `${texRozvoj(R)} = ${r.cele} + ${texF(ryzeZl)}${nsd(p, devitky(n, 0)) > 1 ? ` = ${r.cele} + ${tex(z)}` : ''} = ${r.cele}${tex(z)} = ${tex(vysl)}`,
    });
    zaver = tex(vysl);
  } else {
    // předperioda: rozdělíme na konečnou a periodickou část
    const konecna = `${r.cele}{,}${r.pred}`;
    const kZl = zl(Number(`${r.cele}${r.pred}`), P10(m));
    const perCast = `0{,}${'0'.repeat(m)}\\overline{${r.perioda}}`;
    const J = devitky(n, m);
    const perZl = zl(p, J);
    kroky.push({
      popis: `Číslo rozdělíme na konečné desetinné číslo a periodickou část, ve které jsou před periodou nuly: ${$(`${texRozvoj(R)} = ${konecna} + ${perCast}`)}.`,
      latex: `${texRozvoj(R)} = ${konecna} + ${perCast}`,
    });
    kroky.push(krokRyze);
    kroky.push({
      popis: `Periodická část ${$(perCast)} je ${P10(m)}krát menší než ${$(ryze)}, protože se perioda posunula o ${m} ${m === 1 ? 'místo' : m <= 4 ? 'místa' : 'míst'} doprava. K ${n === 1 ? 'devítce' : 'devítkám'} ve jmenovateli proto připíšeme ${m === 1 ? 'jednu nulu' : m <= 4 ? `${m} nuly` : `${m} nul`}. Konečnou část zapíšeme desetinným zlomkem.`,
      latex: `${perCast} = ${texF(perZl)} \\qquad ${konecna} = ${texF(kZl)}`,
    });
    const kL = zl(kZl.c * (J / kZl.j), J);
    const soucet = zl(kL.c + p, J);
    kroky.push({
      popis: `Zlomky sečteme. Společný jmenovatel je ${J}${kZl.j !== J ? `, první zlomek rozšíříme číslem ${J / kZl.j}` : ''}.${nsd(soucet.c, soucet.j) > 1 ? ' Výsledek zkrátíme.' : ''}`,
      latex: podSebou(
        `${texF(kZl)} + ${texF(perZl)} = ${texF(kL)} + ${texF(perZl)}`,
        `\\phantom{${texF(kZl)} + ${texF(perZl)}} = ${texF(soucet)}${nsd(soucet.c, soucet.j) > 1 ? ` = ${tex(vysl)}` : ''}`,
      ),
    });
    const vse = Number(`${r.cele}${r.pred}${r.perioda}`);
    const bez = Number(`${r.cele}${r.pred}`);
    kroky.push({
      popis: `Zkratka, která dá totéž: do čitatele napiš číslo ze všech číslic až po konec první periody (bez čárky) a odečti od něj číslo z číslic před periodou. Do jmenovatele napiš ${devTxt} a ${m === 1 ? 'jednu nulu' : m <= 4 ? `${m} nuly` : `${m} nul`}.`,
      latex: `${texRozvoj(R)} = \\frac{${vse} - ${bez}}{${J}} = ${texF(soucet)}`,
    });
    zaver = `${texF(soucet)}${nsd(soucet.c, soucet.j) > 1 ? ` = ${tex(vysl)}` : ''}`;
  }
  // zkouška dělením
  const zr = rozvoj(vysl);
  if (zr.pred === R.pred && zr.perioda === R.perioda && zr.cele === R.cele) {
    kroky.push({ popis: 'Zkouška: čitatel vydělíme jmenovatelem a musí vyjít původní periodické číslo.', latex: `${tex(vysl)} = ${vysl.c} : ${vysl.j} = ${texRozvoj(zr)}` });
  } else if (zr.perioda) {
    kroky.push({
      popis: `Zkouška: čitatel vydělíme jmenovatelem. Vyjde stejné číslo, jen perioda je zapsaná od dřívějšího místa: ${$(`${texRozvoj(zr)} = ${texRozvoj(R)}`)}. Obvykle se zapisuje co nejkratší a co nejdřív.`,
      latex: `${tex(vysl)} = ${vysl.c} : ${vysl.j} = ${texRozvoj(zr)}`,
    });
  } else if (porovnejZ(vysl, hodnotaRozvoje(zr)) === 0 && !zr.perioda) {
    kroky.push({ popis: `Zajímavost: vyšlo konečné číslo. Periodické číslo s periodou 9 je jen jiný zápis čísla ${$(texRozvoj(zr))}.` });
  }
  const vysledek = zap ? negZ(vysl) : vysl;
  if (zap) kroky.push({ popis: 'Připíšeme znaménko minus.', latex: `${zadaniTex} = ${vysledekTex(vysledek)}` });
  return {
    zadaniTex,
    kroky,
    vysledek,
    zaverTex: zap ? `${zadaniTex} = ${vysledekTex(vysledek)}` : `${zadaniTex} = ${zaver}${jeNepravy(vysl) && vysl.j !== 1 ? ` = ${tex(vysl, { smisene: true })}` : ''}`,
  };
}

/** Zápis periodického čísla do vstupu: 0,8(3). */
export const textPerVstup = (r: Rozvoj) => `${r.zaporne ? '-' : ''}${r.cele},${r.pred}(${r.perioda})`;

// ---------------------------------------------------------------------------
// Kontrola odpovědí

/** Seznam racionálních čísel oddělených středníkem: „-3/4; -0,5; 1/3“. */
export function prectiSeznamQ(vstup: string): Q[] | null {
  const casti = vstup.split(/;/).map((s) => s.trim()).filter(Boolean);
  if (!casti.length) return null;
  const out: Q[] = [];
  for (const c of casti) {
    const x = prectiQ(c);
    if (!x) return null;
    out.push(x);
  }
  return out;
}

/** Stejný desetinný rozvoj (perioda zapsaná co nejkratší)? */
export function stejnyRozvoj(a: Rozvoj, b: Rozvoj): boolean {
  return a.zaporne === b.zaporne && a.cele === b.cele && a.pred === b.pred && a.perioda === b.perioda;
}
