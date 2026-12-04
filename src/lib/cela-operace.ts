// Počítání s celými čísly (téma 2.11): sčítání, odčítání, násobení a dělení, víc sčítanců
// najednou, pořadí operací, doplnění chybějícího čísla. Všechno s postupem, jak ho žák píše
// do sešitu.
//
// Pravidla a příklady ověřeny z pěti zdrojů, které se shodují:
//   - Matematik.cz, Rychlý přehled – celá čísla (PDF): 5 − (−3) = 5 + 3 = 8, −6 − (−4) = −6 + 4 = −2
//     „Znaménka − − se mění na +“; 5 + (−3) = 5 − 3 = 2, 6 + (−7) = 6 − 7 = −1 „Znaménka + − se
//     mění na −“; „výsledné znaménko se určí dle počtu záporných znamének v součinu/podílu. Pokud je
//     součet lichý, je výsledek záporný. Pokud je součet záporných znamének sudý, je výsledek kladný.“
//     2 · (−8) = −16, (−8) · (−2) = 16, (−2) · (−4) · 2 = 16, (−16) : 8 = −2, (−16) : (−8) = 2,
//     16 : (−4) : 2 = −2, „Záporná čísla píšeme v závorkách!“; přednost: „Nejvyšší přednost mají
//     závorky, následuje násobení a dělení a nakonec sčítání a odčítání.“ 5 + 6 : 3 − 2 · 4 = −1,
//     (−3) · 5 − (−6) : 2 = −15 − (−3) = −15 + 3 = −12;
//   - Matematika 7, Celá čísla II a III (matika-note7.websnadno.cz/cela_cisla/m7_cela_cisla_2.pdf
//     a _3.pdf): sčítání „stejné znaménko u sčítanců – sečtěme absolutní hodnoty čísel a k výsledku
//     připíšeme stejné znaménko“, „různé znaménko u sčítanců – odečteme absolutní hodnoty čísel
//     a k výsledku připíšeme znaménko, které je u čísla s větší absolutní hodnotou“,
//     (−3) + (−8) = −11, (−3) + 5 = 2, (−13) + (+5) = −8, (+3) + (−8) = −5, „Součet dvou opačných
//     čísel je vždy nula“; víc sčítanců: „nejdříve sečteme kladné sčítance a zvlášť záporné
//     sčítance a potom sečteme tyto dva součty“; odčítání „převedeme na sčítání opačného čísla“,
//     (−1) − (+3) = (−1) + (−3) = −4, (−1) − (−2) = (−1) + (+2) = 1; „stejné znaménka nahradíme
//     znaménkem +, různé znaménka nahradíme znaménkem −“; násobení „nejprve mezi sebou vynásobíme
//     samotná čísla (bez znamének), pak se podíváme na znaménka“, (−1) · (−2) = +2, 8 · (−3) = −24,
//     „násobení sudého počtu záporných čísel = +“, „lichého počtu = −“; dělení stejně, (−12) : 3 = −4,
//     8 : (−4) = −2; „to, s čím nepočítáte, musíte vždy opsat“, 10 + (−3) · 2 − 5 = 10 − 6 − 5 = −1,
//     [(2 − 4) · (3 − 5) + 8] · [(2 − 3) · (−4)] − 5 = 43, 10 + (−30) · 2 : (−5) = 22;
//   - G. Stejskalová, Pracovní list Celá čísla, 7. ročník: sčítání a odčítání se závorkami,
//     tabulka násobení a dělení, výrazy se závorkami;
//   - L. Bejčková: Obtíže žáků 7. a 8. ročníku při práci se zápornými čísly (diplomová práce,
//     PedF UK 2015): model panáčka na ose (2 − 1 − (−7 + 4) + 2 = 6), všechny analyzované
//     učebnice zavádějí odčítání přičtením opačného čísla, násobení řadou součinů, ve které se
//     druhý činitel zmenšuje o 1, dělení zkouškou násobením; úlohy a chyby 185 žáků:
//     20 · (30 − 20 · 3) − 700 (správně −1 300, 47 žáků −100), 20 − 3 · (30 − 30 : 2) (správně −25,
//     30 žáků 25), 2 · 3 + 3 · (2 − (−1)), □ : (−6) = 12 (TIMSS, 34 žáků 72 místo −72),
//     □ · 10 − 15 = −85, 5 − (−3) + (−4) = 4, −2 · 5 − 6 : (−3) − (−8) = 0, „mínus a mínus dává
//     plus“ použité u sčítání;
//   - Wikipedie, Celé číslo: součet, rozdíl i součin celých čísel je celé číslo, „podíl dvou
//     celých čísel už nemusí být celé číslo“.
// Výsledky testy porovnávají s příklady ze zdrojů (cela-operace.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { dilku, textC } from './cela-cisla.ts';

export interface ReseniOp extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  vysl: number;
}

const $ = (t: string) => `$${t}$`;
/** Číslo za znaménkem operace: záporné v závorce. */
const zav = (n: number) => (n < 0 ? `(${n})` : String(n));

// ---------------------------------------------------------------------------
// Výraz: čtení a zápis

export type Op = '+' | '-' | '·' | ':';

export type Uzel =
  /** číslo; plus = v zadání bylo napsané se znaménkem plus, např. (+5) */
  | { t: 'c'; n: number; plus?: boolean }
  /** závorka napsaná v zadání (hran = hranatá) */
  | { t: 'z'; v: Uzel; hran?: boolean }
  /** opačné číslo k závorce: −(…) */
  | { t: 'neg'; v: Uzel }
  | { t: 'o'; op: Op; a: Uzel; b: Uzel };

export class ChybaVyrazu extends Error {}

const OP_TEX: Record<Op, string> = { '+': '+', '-': '-', '·': '\\cdot', ':': ':' };

/** Kde ve výrazu člen stojí: na začátku, za znaménkem + nebo −, nebo u násobení a dělení. */
type Pozice = 'start' | 'pravy' | 'krat';

/** Výraz v LaTeXu. Záporné číslo za znaménkem operace a u násobení a dělení dá do závorky. */
export function texU(u: Uzel, poz: Pozice = 'start'): string {
  switch (u.t) {
    case 'c': {
      const s = u.n < 0 ? `-${-u.n}` : u.plus ? `+${u.n}` : String(u.n);
      return (u.n < 0 || u.plus) && poz !== 'start' ? `(${s})` : s;
    }
    case 'z':
      return u.hran ? `[${texU(u.v)}]` : `(${texU(u.v)})`;
    case 'neg': {
      const v = u.v.t === 'z' ? u.v.v : u.v;
      return `-${u.v.t === 'z' && u.v.hran ? `[${texU(v)}]` : `(${texU(v)})`}`;
    }
    case 'o':
      if (u.op === '+' || u.op === '-') return `${texU(u.a, poz)} ${OP_TEX[u.op]} ${texU(u.b, 'pravy')}`;
      return `${texU(u.a, 'krat')} ${OP_TEX[u.op]} ${texU(u.b, 'krat')}`;
  }
}

export function hodnota(u: Uzel): number {
  switch (u.t) {
    case 'c':
      return u.n;
    case 'z':
      return hodnota(u.v);
    case 'neg':
      return 0 - hodnota(u.v);
    case 'o': {
      const a = hodnota(u.a);
      const b = hodnota(u.b);
      if (u.op === '+') return a + b;
      if (u.op === '-') return a - b;
      if (u.op === '·') return a * b;
      if (b === 0) throw new ChybaVyrazu('Nulou dělit nelze.');
      if (a % b !== 0) {
        throw new ChybaVyrazu(`Podíl ${textC(a)} : ${textC(b)} není celé číslo. S takovými čísly se počítá v tématu racionální čísla (2.12).`);
      }
      return a / b === 0 ? 0 : a / b;
    }
  }
}

type Tok = { t: 'n'; n: number } | { t: 'op'; v: Op } | { t: '(' | ')' | '[' | ']' };

function tokeny(s: string): Tok[] {
  const t = s
    .replace(/\\cdot/g, '·')
    .replace(/\\left|\\right/g, '')
    .replace(/[−–—]/g, '-')
    .replace(/[*⋅×]/g, '·')
    .replace(/\//g, ':');
  const out: Tok[] = [];
  let i = 0;
  while (i < t.length) {
    const ch = t[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const m = t.slice(i).match(/^\d+/);
    if (m) {
      // mezery mezi trojicemi číslic (4 500) patří k číslu
      let cislo = m[0];
      i += cislo.length;
      for (;;) {
        const d = t.slice(i).match(/^ (\d{3})(?!\d)/);
        if (!d) break;
        cislo += d[1];
        i += 4;
      }
      if (cislo.length > 9) throw new ChybaVyrazu('Zadej menší čísla.');
      out.push({ t: 'n', n: Number(cislo) });
      continue;
    }
    if ('+-·:'.includes(ch)) out.push({ t: 'op', v: ch as Op });
    else if ('()[]'.includes(ch)) out.push({ t: ch as '(' | ')' | '[' | ']' });
    else throw new ChybaVyrazu(`Znaku „${ch}“ nerozumím. Piš čísla, znaménka + − · : a závorky.`);
    i++;
  }
  return out;
}

/** Přečte výpočet „-5 + (-3)“, „(-6) · 7“, „10 + (-3)*2 - 5“, „[(2-4)·(3-5)+8]“. */
export function prectiVypocet(s: string): Uzel {
  const tok = tokeny(s);
  if (!tok.length) throw new ChybaVyrazu('Napiš příklad, třeba -5 + (-3).');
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
    if (!k || k.t !== (hran ? ']' : ')')) throw new ChybaVyrazu(`Chybí zavírací závorka ${hran ? ']' : ')'}.`);
    return { t: 'z', v, hran };
  }
  function cinitel(znamenko: boolean): Uzel {
    const x = peek();
    if (!x) throw new ChybaVyrazu('Příklad nečekaně končí. Nechybí na konci číslo?');
    if (x.t === 'op' && (x.v === '+' || x.v === '-')) {
      if (!znamenko) throw new ChybaVyrazu('Dvě znaménka vedle sebe nepiš. Záporné číslo dej do závorky: 3 - (-5).');
      i++;
      const y = peek();
      if (y?.t === 'n') {
        i++;
        return x.v === '-' ? { t: 'c', n: y.n === 0 ? 0 : -y.n } : { t: 'c', n: y.n, plus: true };
      }
      if (y && (y.t === '(' || y.t === '[')) return x.v === '-' ? { t: 'neg', v: zavorka() } : zavorka();
      throw new ChybaVyrazu('Za znaménkem má být číslo nebo závorka.');
    }
    if (x.t === 'n') {
      i++;
      return { t: 'c', n: x.n };
    }
    if (x.t === '(' || x.t === '[') return zavorka();
    throw new ChybaVyrazu('Tady má být číslo nebo závorka.');
  }

  const u = vyraz();
  if (i !== tok.length) {
    const x = tok[i];
    throw new ChybaVyrazu(x.t === ')' || x.t === ']' ? 'Je tu závorka navíc.' : 'Mezi čísly chybí znaménko operace.');
  }
  hodnota(u); // ověří dělení
  return u;
}

// ---------------------------------------------------------------------------
// Pravidla pro dvě čísla

/** Číslo je list výrazu: číslo, číslo v závorce, opačné číslo k číslu. */
const jeList = (u: Uzel): boolean => u.t === 'c' || ((u.t === 'z' || u.t === 'neg') && jeList(u.v));

const strana = (n: number) => (n < 0 ? 'doleva' : 'doprava');

/** Slovní pravidlo pro součet x + y (y může být záporné), s ověřitelnými výpočty v $…$. */
export function pravidloSoucet(x: number, y: number): string {
  const v = x + y;
  if (x === 0 || y === 0) return 'Přičtení nuly číslo nezmění.';
  if (x > 0 && y > 0) return 'Obě čísla jsou kladná, sčítáme jako obvykle.';
  if (x < 0 && y < 0) {
    return `Obě čísla jsou záporná. Sečteme jejich absolutní hodnoty, ${$(`${-x} + ${-y} = ${-v}`)}, a výsledek je záporný jako oba sčítance.`;
  }
  if (Math.abs(x) === Math.abs(y)) return 'Sčítáme dvě opačná čísla. Jejich součet je vždy nula.';
  const [vetsi, mensi] = Math.abs(x) > Math.abs(y) ? [x, y] : [y, x];
  return `Čísla mají různá znaménka. Od větší absolutní hodnoty odečteme menší, ${$(`${Math.abs(vetsi)} - ${Math.abs(mensi)} = ${Math.abs(v)}`)}. Výsledek má znaménko čísla s větší absolutní hodnotou (${textC(vetsi)}), proto je ${v < 0 ? 'záporný' : 'kladný'}.`;
}

/** Pravidlo pro dvě čísla spojená znaménkem + nebo − (b je číslo za znaménkem). */
export function pravidloDvou(a: number, op: '+' | '-', b: number): string {
  if (op === '+') return pravidloSoucet(a, b);
  if (b === 0) return 'Odečtení nuly číslo nezmění.';
  if (b > 0 && a >= b) return 'Od většího kladného čísla odečítáme menší, počítáme jako s přirozenými čísly.';
  return `${b < 0 ? 'Odečíst záporné číslo je totéž jako přičíst číslo opačné.' : 'Odečíst kladné číslo je totéž jako přičíst opačné, záporné číslo.'} ${pravidloSoucet(a, -b)}`;
}

/** „x + y“ se zjednodušenými znaménky: 6 + (−7) → 6 − 7. */
const soucetTex = (x: number, y: number) => `${x} ${y < 0 ? '-' : '+'} ${Math.abs(y)}`;

/** Sčítání dvou celých čísel s modelem na ose a pravidlem. */
export function scitaniPostup(a: number, b: number, zadaniTex = `${a} + ${zav(b)}`): ReseniOp {
  const v = a + b;
  const kroky: Krok[] = [];
  if (b !== 0) {
    kroky.push({
      popis: `Na číselné ose začneš na čísle ${textC(a)} a posuneš se o ${dilku(Math.abs(b))} ${strana(b)}. ${b < 0 ? 'Přičítáš záporné číslo, výsledek bude menší.' : 'Přičítáš kladné číslo, výsledek bude větší.'}`,
    });
  }
  kroky.push({
    popis: pravidloSoucet(a, b),
    latex: b < 0 ? `${zadaniTex} = ${soucetTex(a, b)} = ${v}` : `${zadaniTex} = ${v}`,
  });
  return { zadaniTex, kroky, vysl: v, zaverTex: `${zadaniTex} = ${v}` };
}

/** Odčítání: převedeme na přičtení opačného čísla. */
export function odcitaniPostup(a: number, b: number, zadaniTex = `${a} - ${zav(b)}`): ReseniOp {
  const v = a - b;
  const kroky: Krok[] = [];
  if (b === 0) {
    kroky.push({ popis: 'Odečtení nuly číslo nezmění.', latex: `${zadaniTex} = ${v}` });
    return { zadaniTex, kroky, vysl: v, zaverTex: `${zadaniTex} = ${v}` };
  }
  if (b > 0 && a >= b) {
    kroky.push({ popis: 'Od většího kladného čísla odečítáme menší, počítáme jako s přirozenými čísly.', latex: `${zadaniTex} = ${v}` });
    return { zadaniTex, kroky, vysl: v, zaverTex: `${zadaniTex} = ${v}` };
  }
  if (b < 0) {
    kroky.push({
      popis: `Odečíst číslo je totéž jako přičíst číslo opačné. Opačné číslo k ${textC(b)} je ${-b}: dvě znaménka mínus vedle sebe se změní na plus. Na ose se proto posuneš o ${dilku(-b)} doprava a výsledek bude větší.`,
      latex: `${zadaniTex} = ${a} + ${-b}`,
    });
  } else {
    kroky.push({
      popis: `Odečíst ${b} je totéž jako přičíst opačné číslo ${textC(-b)}. Na ose začneš na čísle ${textC(a)} a posuneš se o ${dilku(b)} doleva.`,
      latex: `${zadaniTex} = ${a} + (${-b})`,
    });
  }
  kroky.push({ popis: pravidloSoucet(a, -b), latex: `${a} + ${zav(-b)} = ${v}` });
  return { zadaniTex, kroky, vysl: v, zaverTex: `${zadaniTex} = ${v}` };
}

/** Kolik je záporných čísel a jaké znaménko má výsledek. */
function znamenkoText(pocetZap: number, nasobeni: boolean): string {
  const co = nasobeni ? 'činitel' : 'číslo';
  if (pocetZap === 0) return `Žádné ${co} není záporné, výsledek je kladný.`;
  const lichy = pocetZap % 2 === 1;
  const kolik =
    pocetZap === 1
      ? `Záporné je jedno ${co}`
      : `Záporná jsou ${pocetZap <= 4 ? ['', '', 'dvě', 'tři', 'čtyři'][pocetZap] : pocetZap} čísla`;
  return `${kolik}, to je ${lichy ? 'lichý' : 'sudý'} počet. Výsledek je proto ${lichy ? 'záporný' : 'kladný'}.`;
}

/** Násobení a dělení dvou nebo více celých čísel: nejdřív bez znamének, pak znaménko podle počtu záporných. */
export function soucinPostup(cisla: number[], ops: ('·' | ':')[], zadaniTex?: string): ReseniOp {
  const zt = zadaniTex ?? cisla.map((n, i) => (i === 0 ? zav(n) : `${OP_TEX[ops[i - 1]]} ${zav(n)}`)).join(' ');
  const jenNasobeni = ops.every((o) => o === '·');
  const jenDeleni = ops.every((o) => o === ':');
  // hodnota zleva doprava, zároveň kontrola dělení
  let v = cisla[0];
  for (let i = 1; i < cisla.length; i++) {
    const b = cisla[i];
    if (ops[i - 1] === '·') v *= b;
    else {
      if (b === 0) throw new ChybaVyrazu('Nulou dělit nelze.');
      if (v % b !== 0) throw new ChybaVyrazu(`Podíl ${textC(v)} : ${textC(b)} není celé číslo. S takovými čísly se počítá v tématu racionální čísla (2.12).`);
      v /= b;
    }
  }
  if (v === 0) v = 0;
  const kroky: Krok[] = [];
  const nula = cisla.indexOf(0);
  if (nula >= 0) {
    kroky.push({
      popis: nula === 0 && jenDeleni ? 'Nulu dělíme nenulovým číslem, výsledek je 0.' : 'Jedno z čísel je nula. Součin s nulou je vždycky 0, nula nemá znaménko.',
      latex: `${zt} = 0`,
    });
    return { zadaniTex: zt, kroky, vysl: 0, zaverTex: `${zt} = 0` };
  }
  const abs = cisla.map(Math.abs);
  const absTex = abs.map((n, i) => (i === 0 ? String(n) : `${OP_TEX[ops[i - 1]]} ${n}`)).join(' ');
  kroky.push({
    popis: `Nejdřív ${jenNasobeni ? 'vynásobíme' : jenDeleni ? 'vydělíme' : 'spočítáme'} samotná čísla bez znamének (jejich absolutní hodnoty).`,
    latex: `${absTex} = ${Math.abs(v)}`,
  });
  const zap = cisla.filter((n) => n < 0).length;
  kroky.push({
    popis:
      cisla.length === 2
        ? zap === 0
          ? 'Obě čísla jsou kladná, výsledek je kladný.'
          : zap === 2
            ? `Obě čísla jsou záporná. Stejná znaménka dají plus: výsledek je kladný.`
            : `Jedno číslo je kladné a druhé záporné. Různá znaménka dají mínus: výsledek je záporný.`
        : znamenkoText(zap, jenNasobeni),
    latex: `${zt} = ${v}`,
  });
  if (jenDeleni && cisla.length === 2) {
    kroky.push({ popis: 'Zkouška násobením: podíl krát dělitel musí dát dělenec.', latex: `${zav(v)} \\cdot ${zav(cisla[1])} = ${cisla[0]}` });
  }
  return { zadaniTex: zt, kroky, vysl: v, zaverTex: `${zt} = ${v}` };
}

export const nasobeniPostup = (a: number, b: number) => soucinPostup([a, b], ['·']);
export const deleniPostup = (a: number, b: number) => soucinPostup([a, b], [':']);

// ---------------------------------------------------------------------------
// Víc sčítanců: kladná zvlášť, záporná zvlášť

/** Členy řetězce sčítání a odčítání se znaménkem (−5 + 8 − (−3) → [−5, 8, 3]). */
function clenyRetezu(u: Uzel): number[] {
  if (u.t === 'o' && (u.op === '+' || u.op === '-')) {
    const b = hodnota(u.b);
    return [...clenyRetezu(u.a), u.op === '+' ? b : -b];
  }
  return [hodnota(u)];
}

/** Zjednodušený zápis řetězce: −5 + 8 + 3 − 2. */
const retezTex = (c: number[]) => c.map((n, i) => (i === 0 ? String(n) : `${n < 0 ? '-' : '+'} ${Math.abs(n)}`)).join(' ');

/** Kladné a záporné členy zvlášť: „15 - 10 = 5“ a popis s mezisoučty. */
function kladneZaporne(c: number[]): { popis: string; latex: string; v: number } {
  const kl = c.filter((n) => n > 0);
  const zap = c.filter((n) => n < 0);
  const P = kl.reduce((s, n) => s + n, 0);
  const N = -zap.reduce((s, n) => s + n, 0);
  const v = P - N;
  const casti: string[] = [];
  if (kl.length > 1) casti.push(`kladná čísla dají ${$(`${kl.join(' + ')} = ${P}`)}`);
  else if (kl.length === 1) casti.push(`kladné číslo je jen ${P}`);
  if (zap.length > 1) casti.push(`záporná čísla dají ${$(`${zap.map((n, i) => (i === 0 ? String(n) : `- ${-n}`)).join(' ')} = ${-N}`)}`);
  else if (zap.length === 1) casti.push(`záporné číslo je jen ${textC(-N)}`);
  if (!kl.length || !zap.length) {
    return {
      popis: `Všechna čísla jsou ${kl.length ? 'kladná' : 'záporná'}${zap.length ? ': sečteme jejich absolutní hodnoty a výsledek je záporný' : ''}.`,
      latex: zap.length ? `-(${zap.map((n) => -n).join(' + ')}) = ${v}` : `${retezTex(c)} = ${v}`,
      v,
    };
  }
  return {
    popis: `Sečteme zvlášť kladná a zvlášť záporná čísla${casti.length ? `: ${casti.join(', ')}` : ''}. Pak oba výsledky sečteme. ${pravidloSoucet(P, -N)}`,
    latex: `${P} - ${N} = ${v}`,
    v,
  };
}

/** Řetězec sčítání a odčítání (tři a víc čísel). */
export function retezPostup(u: Uzel): ReseniOp {
  const zadaniTex = texU(u);
  const c = clenyRetezu(u);
  const kroky: Krok[] = [];
  const zjedn = retezTex(c);
  if (zjedn !== zadaniTex) {
    kroky.push({
      popis: 'Nejdřív zjednodušíme znaménka. Dvě stejná znaménka vedle sebe nahradíme plusem, dvě různá mínusem: − (−) dá +, + (−) dá −.',
      latex: `${zadaniTex} = ${zjedn}`,
    });
  }
  const kz = kladneZaporne(c);
  kroky.push({ popis: kz.popis, latex: kz.latex });
  return { zadaniTex, kroky, vysl: kz.v, zaverTex: `${zadaniTex} = ${kz.v}` };
}

// ---------------------------------------------------------------------------
// Pořadí operací: závorky, pak násobení a dělení, nakonec sčítání a odčítání

const jeNasobeni = (u: Uzel) => u.t === 'o' && (u.op === '·' || u.op === ':');
const jeScitani = (u: Uzel) => u.t === 'o' && (u.op === '+' || u.op === '-');

/** Obsahuje závorku, ve které ještě je co počítat? */
function maZavorku(u: Uzel): boolean {
  if (u.t === 'c') return false;
  if (u.t === 'z' || u.t === 'neg') return !jeList(u.v) || maZavorku(u.v);
  return maZavorku(u.a) || maZavorku(u.b);
}
function maNasobeni(u: Uzel): boolean {
  if (u.t === 'c') return false;
  if (u.t === 'z' || u.t === 'neg') return maNasobeni(u.v);
  return jeNasobeni(u) || maNasobeni(u.a) || maNasobeni(u.b);
}

/** Řetězec násobení a dělení jako čísla a operace (zleva doprava). */
function retezNasobeni(u: Uzel): { cisla: number[]; ops: ('·' | ':')[] } {
  if (u.t === 'o' && (u.op === '·' || u.op === ':')) {
    const l = retezNasobeni(u.a);
    return { cisla: [...l.cisla, hodnota(u.b)], ops: [...l.ops, u.op] };
  }
  return { cisla: [hodnota(u)], ops: [] };
}

/** Dílčí výpočet v kroku; pravidlo se vypíše, jen když je výpočet v kroku jediný. */
interface Detail {
  tex: string;
  pravidlo?: string;
}

interface Krok1 {
  u: Uzel;
  detaily: Detail[];
  /** v závorce se násobilo nebo dělilo */
  nasobeniVZavorce?: boolean;
}

/** Krátké vysvětlení znaménka součinu nebo podílu. */
function detailNasobeni(sub: Uzel): Detail {
  const { cisla, ops } = retezNasobeni(sub);
  const v = hodnota(sub);
  // mezivýsledky zleva doprava
  let akt = cisla[0];
  const rad = [texU(sub)];
  for (let i = 1; i < cisla.length - 1; i++) {
    akt = ops[i - 1] === '·' ? akt * cisla[i] : akt / cisla[i];
    rad.push([zav(akt), ...cisla.slice(i + 1).map((n, k) => `${OP_TEX[ops[i + k]]} ${zav(n)}`)].join(' '));
  }
  rad.push(String(v));
  const zap = cisla.filter((n) => n < 0).length;
  const slovy = ['', 'jedno záporné číslo', 'dvě záporná čísla', 'tři záporná čísla', 'čtyři záporná čísla'][zap] ?? `${zap} záporných čísel`;
  const pozn = cisla.includes(0) ? 'násobíme nulou' : zap === 0 ? 'bez záporných čísel' : `${slovy}, výsledek ${zap % 2 ? 'záporný' : 'kladný'}`;
  return { tex: `${$(rad.join(' = '))} (${pozn})` };
}

/** Spočítá všechna násobení a dělení najednou (každý řetězec zleva doprava). */
function provedNasobeni(u: Uzel, det: Detail[]): Uzel {
  if (jeNasobeni(u)) {
    det.push(detailNasobeni(u));
    return { t: 'c', n: hodnota(u) };
  }
  if (u.t === 'o') return { ...u, a: provedNasobeni(u.a, det), b: provedNasobeni(u.b, det) };
  return u;
}

/** Spočítá sčítání a odčítání v rovném výrazu (bez závorek k počítání a bez násobení). */
function provedScitani(u: Uzel, det: Detail[]): Uzel {
  const c = clenyRetezu(u);
  const v = hodnota(u);
  const t = texU(u);
  const z = retezTex(c);
  if (c.length === 2 && u.t === 'o' && (u.op === '+' || u.op === '-')) {
    det.push({ tex: $(z === t ? `${t} = ${v}` : `${t} = ${z} = ${v}`), pravidlo: pravidloDvou(c[0], u.op, hodnota(u.b)) });
  } else {
    det.push({ tex: $(`${t}${z === t ? '' : ` = ${z}`} = ${kladneZaporne(c).latex}`) });
  }
  return { t: 'c', n: v };
}

/** Jeden krok rovného výrazu: buď všechna násobení a dělení, nebo sčítání a odčítání. */
function stupen(u: Uzel, det: Detail[]): { u: Uzel; nasobeni: boolean } {
  if (maNasobeni(u)) return { u: provedNasobeni(u, det), nasobeni: true };
  if (jeScitani(u)) return { u: provedScitani(u, det), nasobeni: false };
  return { u: { t: 'c', n: hodnota(u) }, nasobeni: false };
}

/** Spočítá jeden krok ve všech nejvnitřnějších závorkách, ve kterých je co počítat. */
function provedZavorky(u: Uzel, k: Krok1): Uzel {
  if (u.t === 'c') return u;
  if (u.t === 'z' || u.t === 'neg') {
    if (jeList(u.v)) return u;
    if (!maZavorku(u.v)) {
      const s = stupen(u.v, k.detaily);
      if (s.nasobeni) k.nasobeniVZavorce = true;
      // závorka, ve které zbylo jen číslo, zmizí (záporné číslo dostane závorku při zápisu)
      if (s.u.t === 'c') return u.t === 'neg' ? { t: 'neg', v: s.u } : s.u;
      return { ...u, v: s.u };
    }
    return { ...u, v: provedZavorky(u.v, k) };
  }
  return { ...u, a: provedZavorky(u.a, k), b: provedZavorky(u.b, k) };
}

/** Postup výpočtu výrazu po krocích podle pořadí operací. */
export function poradiPostup(u0: Uzel): ReseniOp {
  const zadaniTex = texU(u0);
  const vysl = hodnota(u0);
  const kroky: Krok[] = [];
  let u = u0;
  for (let i = 0; i < 30 && !(u.t === 'c'); i++) {
    const pred = texU(u);
    const k: Krok1 = { u, detaily: [] };
    let popis: string;
    if (maZavorku(u)) {
      u = provedZavorky(u, k);
      popis = `Nejdřív počítáme v závorkách.${k.nasobeniVZavorce ? ' I v závorce má násobení a dělení přednost před sčítáním a odčítáním.' : ''}`;
    } else if (maNasobeni(u)) {
      u = provedNasobeni(u, k.detaily);
      popis = 'Násobení a dělení má přednost před sčítáním a odčítáním. Co zatím nepočítáme, opíšeme.';
    } else if (u.t === 'neg' || u.t === 'z') {
      u = { t: 'c', n: hodnota(u) };
      popis = 'Opačné číslo.';
    } else {
      const c = clenyRetezu(u);
      if (c.length > 2) {
        const z = retezTex(c);
        const kz = kladneZaporne(c);
        kroky.push({
          popis: `Nakonec sčítání a odčítání. ${z === pred ? '' : 'Zjednodušíme znaménka (− (−) dá +, + (−) dá −). '}${kz.popis}`,
          latex: `${pred}${z === pred ? '' : ` = ${z}`} = ${kz.latex}`,
        });
        u = { t: 'c', n: vysl };
        break;
      }
      const z = retezTex(c);
      kroky.push({
        popis: `Nakonec ${u.t === 'o' && u.op === '-' ? 'odčítání' : 'sčítání'}. ${u.t === 'o' && (u.op === '+' || u.op === '-') ? pravidloDvou(c[0], u.op, hodnota(u.b)) : pravidloSoucet(c[0], c[1])}`,
        latex: `${pred}${z === pred ? '' : ` = ${z}`} = ${vysl}`,
      });
      u = { t: 'c', n: vysl };
      break;
    }
    const d = k.detaily;
    const det = d.length === 1 ? ` Tady: ${d[0].tex}.${d[0].pravidlo ? ` ${d[0].pravidlo}` : ''}` : d.length ? ` Postupně: ${d.map((x) => x.tex).join('; ')}.` : '';
    kroky.push({ popis: popis + det, latex: `${pred} = ${texU(u)}` });
  }
  return { zadaniTex, kroky, vysl, zaverTex: `${zadaniTex} = ${vysl}` };
}

// ---------------------------------------------------------------------------
// Vhodný postup podle tvaru výrazu

/** Hodnota listu, a jestli je to obyčejné číslo (ne opačné k závorce). */
const cisloListu = (u: Uzel): number | null => (u.t === 'c' ? u.n : u.t === 'z' ? cisloListu(u.v) : null);

/** Řetězec samých násobení a dělení obyčejných čísel? */
function jenNasobeniCisel(u: Uzel): boolean {
  if (u.t === 'o' && (u.op === '·' || u.op === ':')) return jenNasobeniCisel(u.a) && cisloListu(u.b) !== null;
  return cisloListu(u) !== null;
}
function jenScitaniCisel(u: Uzel): boolean {
  if (u.t === 'o' && (u.op === '+' || u.op === '-')) return jenScitaniCisel(u.a) && cisloListu(u.b) !== null;
  return cisloListu(u) !== null;
}

/** Postup k libovolnému výpočtu s celými čísly. Vybere nejnázornější vysvětlení. */
export function resVypocet(u: Uzel): ReseniOp {
  if (u.t === 'o' && cisloListu(u.a) !== null && cisloListu(u.b) !== null) {
    const a = cisloListu(u.a)!;
    const b = cisloListu(u.b)!;
    const zt = texU(u);
    if (u.op === '+') return scitaniPostup(a, b, zt);
    if (u.op === '-') return odcitaniPostup(a, b, zt);
    return soucinPostup([a, b], [u.op], zt);
  }
  if (u.t === 'o' && jenNasobeniCisel(u)) {
    const { cisla, ops } = retezNasobeni(u);
    return soucinPostup(cisla, ops, texU(u));
  }
  if (u.t === 'o' && jenScitaniCisel(u)) return retezPostup(u);
  return poradiPostup(u);
}

export const resText = (s: string) => resVypocet(prectiVypocet(s));

// ---------------------------------------------------------------------------
// Doplň chybějící číslo: −7 + □ = 3, □ : (−6) = 12

export interface Doplneni {
  /** známá čísla; null je hledané číslo */
  a: number | null;
  op: Op;
  b: number | null;
  c: number;
}

/** Zadání s okénkem: □ : (−6) = 12. */
export function texDoplneni(d: Doplneni, okenko = '\\square'): string {
  const krat = d.op === '·' || d.op === ':';
  const a = d.a === null ? okenko : krat ? zav(d.a) : String(d.a);
  const b = d.b === null ? okenko : zav(d.b);
  return `${a} ${OP_TEX[d.op]} ${b} = ${d.c}`;
}

export function resDoplneni(d: Doplneni): number {
  const { a, op, b, c } = d;
  if (a === null && b !== null) return op === '+' ? c - b : op === '-' ? c + b : op === '·' ? c / b : c * b;
  if (b === null && a !== null) return op === '+' ? c - a : op === '-' ? a - c : op === '·' ? c / a : a / c;
  throw new Error('Doplnění: právě jedno číslo musí chybět');
}

export function doplnPostup(d: Doplneni): ReseniOp {
  const x = resDoplneni(d);
  if (!Number.isInteger(x)) throw new ChybaVyrazu('Chybějící číslo není celé.');
  const v = x === 0 ? 0 : x;
  const { a, op, b, c } = d;
  const hledame = a === null ? 'a' : 'b';
  let pravidlo: string;
  let vypocet: Uzel;
  const C = (n: number): Uzel => ({ t: 'c', n });
  if (op === '+') {
    pravidlo = 'Neznámý sčítanec dostaneme, když od součtu odečteme známý sčítanec.';
    vypocet = { t: 'o', op: '-', a: C(c), b: C(hledame === 'a' ? b! : a!) };
  } else if (op === '-' && hledame === 'a') {
    pravidlo = 'Neznámý menšenec dostaneme, když k rozdílu přičteme menšitel.';
    vypocet = { t: 'o', op: '+', a: C(c), b: C(b!) };
  } else if (op === '-') {
    pravidlo = 'Neznámý menšitel dostaneme, když od menšence odečteme rozdíl.';
    vypocet = { t: 'o', op: '-', a: C(a!), b: C(c) };
  } else if (op === '·') {
    pravidlo = 'Neznámý činitel dostaneme, když součin vydělíme známým činitelem.';
    vypocet = { t: 'o', op: ':', a: C(c), b: C(hledame === 'a' ? b! : a!) };
  } else if (hledame === 'a') {
    pravidlo = 'Neznámý dělenec dostaneme, když podíl vynásobíme dělitelem.';
    vypocet = { t: 'o', op: '·', a: C(c), b: C(b!) };
  } else {
    pravidlo = 'Neznámý dělitel dostaneme, když dělenec vydělíme podílem.';
    vypocet = { t: 'o', op: ':', a: C(a!), b: C(c) };
  }
  const r = resVypocet(vypocet);
  const kroky: Krok[] = [{ popis: pravidlo, latex: `\\square = ${r.zadaniTex}` }, ...r.kroky];
  const zk = texDoplneni(d, zav(v)).replace(/^\((-\d+)\) ([+-])/, '$1 $2');
  kroky.push({ popis: 'Zkouška: doplněné číslo dosadíme do zadání.', latex: zk });
  return { zadaniTex: texDoplneni(d), kroky, vysl: v, zaverTex: `\\square = ${v}` };
}

// ---------------------------------------------------------------------------
// Model na ose: posun při sčítání a odčítání

/** Kam se na ose posuneš: od a o kolik dílků (kladné = doprava). */
export function posun(a: number, op: '+' | '-', b: number): { od: number; o: number; do: number } {
  const o = op === '+' ? b : -b;
  return { od: a, o, do: a + o };
}
