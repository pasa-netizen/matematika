// Číselné řady a pravidelnosti (téma 2.60): další členy, chybějící člen, vetřelec, výraz pro n-tý člen,
// patří číslo do řady?, rostoucí obrazce (čtvercová, obdélníková a trojúhelníková čísla), opakující se
// vzor a poslední číslice mocniny. Vše s postupem krok za krokem a přesně (zlomky v BigInt).
//
// Zdroje a kontrolní hodnoty (viz rady.test.ts):
//   ČŠI, Matematické úlohy pro druhý stupeň ZV, kap. 2.2.2 až 2.2.5: další členy (4, 7, 10, 13, 16 → 19, 22),
//     vetřelec (5, 8, 10, 14, 17 → 11), pravidlo „krát 3 minus 1“ (2, 5, 14, 41), výraz 3n + 1, figurální
//     čísla n², n(n + 1), n(n + 1)/2 (padesátá: 2 500, 2 550, 1 275), poslední číslice 2⁸³ → 8, 7⁸⁴ → 1;
//   OECD PISA, uvolněná úloha M136 Jabloně: n² jabloní, 8n jehličnanů, stejně jich je pro n = 8;
//   J. Barton (A25): druhé rozdíly řady an² + bn + c jsou 2a; 3, 13, 27, 45, 67 je 2n² + 4n − 3;
//   Moserova úloha o kruhu: 1, 2, 4, 8, 16, 31 (řada nemusí pokračovat podle prvního dojmu).
// Žákovi říkáme „číselná řada“ jako RVP; na střední škole se totéž jmenuje posloupnost.

import { delR, kratR, minusR, mocR, plusR, porovnejR, r, rovnaR, rozvoj, texR, textR, type R } from './mocniny-deseti.ts';
import { hodnotaPostup, hodnotaV, hq, prectiVyraz, promenne, retezV, texV, ChybaV, type UzelV } from './vyrazy.ts';
import { zl, type Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import type { DiagramZadani } from './grafy.ts';

export class ChybaRad extends Error {}

const $ = (t: string) => `$${t}$`;
const JEDNA = r(1);
const celeR = (x: R) => x.j === 1n;
const cislo = (x: R) => Number(x.c) / Number(x.j);
const zaporne = (x: R) => x.c < 0n;
const minus1 = (x: R) => r(-x.c, x.j);
const absR = (x: R) => (zaporne(x) ? minus1(x) : x);

/** Obrázek řady s obloučky: členy, rozdíly mezi sousedy a případně rozdíly rozdílů. */
export interface RozdilyZadani {
  cleny: string[];
  /** popisky obloučků mezi sousedními členy */
  skoky?: string[];
  /** popisky mezi sousedními skoky (rozdíly rozdílů) */
  skoky2?: string[];
  /** od kterého členu (index) jsou členy nově dopočítané, a tak zvýrazněné */
  nove?: number;
  /** jednotlivé zvýrazněné členy (doplněný člen, vetřelec) */
  zvyraznit?: number[];
}

export interface ReseniRad extends ReseniZobrazeni {
  /** výsledek v LaTeXu, kterým končí zaverTex */
  tex: string;
  /** vypočítané hodnoty */
  hodnoty: R[];
}

// ---------------------------------------------------------------------------
// Zápis

/** Řada do věty: „1, 4, 9, 16, …“; když je v ní necelé číslo, odděluje se středníkem. */
export function radaText(x: (R | null)[], tecky = true): string {
  const odd = x.every((c) => !c || celeR(c)) ? ', ' : '; ';
  return x.map((c) => (c ? textR(c) : '?')).join(odd) + (tecky ? `${odd}…` : '');
}
/** Hodnoty odpovědi: vždy středník, jak je žák píše. */
export const hodnotyTex = (x: R[]) => x.map(texR).join(';\\ \\allowbreak ');
const sZnam = (x: R) => (zaporne(x) ? textR(x) : `+${textR(x)}`);
/** „84 − 9“, „84 + 9“ */
const plusTex = (a: R, b: R) => `${texR(a)} ${zaporne(b) ? '-' : '+'} ${texR(absR(b))}`;
const vZav = (x: R) => (zaporne(x) ? `(${texR(x)})` : texR(x));
/** Násobení číslem; jednou polovinou (třetinou …) se dělí. */
function kratTex(a: R, k: R): string {
  if (k.j !== 1n && (k.c === 1n || k.c === -1n)) return `${texR(a)} : ${vZav(r(k.c * k.j))}`;
  return `${texR(a)} \\cdot ${vZav(k)}`;
}
const kratRozkaz = (k: R) => (k.j !== 1n && (k.c === 1n || k.c === -1n) ? `vyděl číslem ${textR(r(k.c * k.j))}` : `vynásob číslem ${textR(k)}`);
const kratSlovy = (k: R) => (k.j !== 1n && (k.c === 1n || k.c === -1n) ? `vydělíš číslem ${textR(r(k.c * k.j))}` : `vynásobíš číslem ${textR(k)}`);

/** Koeficient a proměnná jako text pro prectiVyraz: 3n, -n^2, (3n)/2. Bez znaménka. */
function clenV(k: R, v: string): string {
  const a = absR(k);
  if (celeR(a)) return a.c === 1n ? v : `${a.c}${v}`;
  if (a.j > 4n && rozvoj(a)) return `${textR(a).replace(/\s/g, '')}${v}`;
  return a.c === 1n ? `${v}/${a.j}` : `(${a.c}${v})/${a.j}`;
}
const cisloV = (k: R) => textR(absR(k)).replace(/\s/g, '');
/** Součet členů se znaménky: [[2, n^2], [4, n], [-3, '']] → „2n^2 + 4n - 3“. */
function soucetV(cl: [R, string][]): string {
  let out = '';
  for (const [k, v] of cl) {
    if (k.c === 0n) continue;
    const t = v ? clenV(k, v) : cisloV(k);
    out += out ? ` ${zaporne(k) ? '-' : '+'} ${t}` : `${zaporne(k) ? '-' : ''}${t}`;
  }
  return out || '0';
}

// ---------------------------------------------------------------------------
// Pravidlo řady

export type Pravidlo =
  /** stálý rozdíl: každý další člen je o d větší */
  | { typ: 'plus'; d: R }
  /** každý další člen je q-násobek předchozího */
  | { typ: 'krat'; q: R }
  /** n-tý člen je an² + bn + c, a ≠ 0 */
  | { typ: 'kvadr'; a: R; b: R; c: R }
  /** n-tý člen je n³ + c */
  | { typ: 'treti'; c: R }
  /** další člen = předchozí · a + b */
  | { typ: 'rekur'; a: R; b: R }
  /** každý člen je součet dvou předchozích */
  | { typ: 'soucet' };

const N = (i: number) => r(i + 1);

/** Nejjednodušší pravidlo, kterému vyhovují všechny známé členy (null = chybí), nebo null. */
export function najdiPravidlo(cl: (R | null)[], jen?: Pravidlo['typ'][]): Pravidlo | null {
  const zn = cl.map((x, i) => ({ i, x })).filter((y): y is { i: number; x: R } => !!y.x);
  const smi = (t: Pravidlo['typ']) => !jen || jen.includes(t);
  const vse = zn.length === cl.length;
  const sedi = (p: Pravidlo) => zn.every(({ i, x }) => rovnaR(clen(p, zn[0], i + 1), x));
  if (zn.length < 3) return null;
  if (smi('plus')) {
    const p: Pravidlo = { typ: 'plus', d: delR(minusR(zn[1].x, zn[0].x), r(zn[1].i - zn[0].i)) };
    if (sedi(p)) return p;
  }
  if (smi('krat')) {
    const k = zn.findIndex((y, i) => i > 0 && y.i === zn[i - 1].i + 1);
    if (k > 0 && zn.every((y) => y.x.c !== 0n)) {
      const p: Pravidlo = { typ: 'krat', q: delR(zn[k].x, zn[k - 1].x) };
      if (sedi(p)) return p;
    }
  }
  if (smi('kvadr') && zn.length >= 4) {
    // Lagrangeova interpolace třemi členy
    const [p0, p1, p2] = zn;
    const f = (p: typeof p0, q: typeof p0) => delR(minusR(q.x, p.x), minusR(N(q.i), N(p.i)));
    const s = f(p0, p1);
    const a = delR(minusR(f(p1, p2), s), minusR(N(p2.i), N(p0.i)));
    const b = minusR(s, kratR(a, plusR(N(p0.i), N(p1.i))));
    const c = minusR(p0.x, plusR(kratR(a, mocR(N(p0.i), 2)), kratR(b, N(p0.i))));
    const p: Pravidlo = { typ: 'kvadr', a, b, c };
    if (a.c !== 0n && sedi(p)) return p;
  }
  if (smi('treti') && zn.length >= 3) {
    const c = minusR(zn[0].x, mocR(N(zn[0].i), 3));
    const p: Pravidlo = { typ: 'treti', c };
    if ((c.c === 0n || zn.length >= 4) && sedi(p)) return p;
  }
  if (smi('rekur') && vse && cl.length >= 4) {
    const [x, y, z] = zn.map((q) => q.x);
    if (!rovnaR(x, y)) {
      const a = delR(minusR(z, y), minusR(y, x));
      const p: Pravidlo = { typ: 'rekur', a, b: minusR(y, kratR(a, x)) };
      if (a.c !== 0n && sedi(p)) return p;
    }
  }
  if (smi('soucet') && vse && cl.length >= 5 && zn.every((y, i) => i < 2 || rovnaR(y.x, plusR(zn[i - 1].x, zn[i - 2].x)))) return { typ: 'soucet' };
  return null;
}

/** n-tý člen (od 1), když znáš pravidlo a jeden člen (index od 0). */
function clen(p: Pravidlo, ref: { i: number; x: R }, n: number): R {
  const k = n - 1 - ref.i;
  if (p.typ === 'plus') return plusR(ref.x, kratR(p.d, r(k)));
  if (p.typ === 'krat') return k >= 0 ? kratR(ref.x, mocR(p.q, k)) : delR(ref.x, mocR(p.q, -k));
  if (p.typ === 'kvadr') return plusR(plusR(kratR(p.a, r(n * n)), kratR(p.b, r(n))), p.c);
  if (p.typ === 'treti') return plusR(r(n ** 3), p.c);
  if (p.typ === 'rekur') {
    let x = ref.x;
    for (let i = 0; i < k; i++) x = plusR(kratR(x, p.a), p.b);
    return x;
  }
  throw new Error('součet dvou předchozích nejde počítat z jednoho členu');
}

/** Doplní chybějící členy a přidá pocet dalších. */
export function pokracuj(cl: (R | null)[], p: Pravidlo, pocet: number): R[] {
  if (p.typ === 'soucet') {
    const x = cl.map((c) => c!);
    for (let i = 0; i < pocet; i++) x.push(plusR(x.at(-1)!, x.at(-2)!));
    return x;
  }
  const i = cl.findIndex((x) => x);
  return Array.from({ length: cl.length + pocet }, (_, k) => cl[k] ?? clen(p, { i, x: cl[i]! }, k + 1));
}

const rozdily = (x: R[]) => x.slice(1).map((c, i) => minusR(c, x[i]));
const jsouStejne = (x: R[]) => x.every((c) => rovnaR(c, x[0]));
export const jeLinearni = (p: Pravidlo) => p.typ === 'plus';

/** Pravidlo slovy, jak ho řekne žák. */
export function pravidloSlovy(p: Pravidlo): string {
  if (p.typ === 'plus') return p.d.c === 0n ? 'všechny členy jsou stejné' : `každý další člen je o ${textR(absR(p.d))} ${zaporne(p.d) ? 'menší' : 'větší'}`;
  if (p.typ === 'krat') return `každý další člen dostaneš, když předchozí ${kratSlovy(p.q)}`;
  if (p.typ === 'treti') return p.c.c === 0n ? 'jsou to třetí mocniny pořadí členu' : `ke třetí mocnině pořadí ${zaporne(p.c) ? 'se odečítá' : 'se přičítá'} ${textR(absR(p.c))}`;
  if (p.typ === 'rekur') return `předchozí člen ${kratRozkaz(p.a)} a potom ${zaporne(p.b) ? 'odečti' : 'přičti'} ${textR(absR(p.b))}`;
  if (p.typ === 'soucet') return 'každý člen je součtem dvou předchozích';
  return poznamka(p) ?? `rozdíly se mění pravidelně, vždy ${zaporne(p.a) ? 'klesnou' : 'vzrostou'} o ${textR(absR(kratR(p.a, r(2))))}`;
}

/** U řad s druhou mocninou: jak souvisí s čísly n². */
function poznamka(p: Pravidlo): string | null {
  if (p.typ !== 'kvadr') return null;
  const { a, b, c } = p;
  const jedna = rovnaR(a, JEDNA);
  if (b.c === 0n) {
    if (jedna && c.c === 0n) return 'jsou to druhé mocniny pořadí členu';
    if (jedna) return `každý člen je o ${textR(absR(c))} ${zaporne(c) ? 'menší' : 'větší'} než druhá mocnina jeho pořadí`;
    if (rovnaR(a, r(-1))) return `od čísla ${textR(c)} se odečítají druhé mocniny pořadí`;
    if (c.c === 0n && celeR(a) && !zaporne(a)) return `každý člen je ${textR(a)}násobek druhé mocniny jeho pořadí`;
  }
  if (jedna && b.j === 1n && b.c > 0n && b.c % 2n === 0n && rovnaR(c, r((b.c / 2n) ** 2n))) return `jsou to druhé mocniny, první je ${$(`${1n + b.c / 2n}^2`)}`;
  if (c.c === 0n && jedna && rovnaR(b, JEDNA)) return 'každý člen je součin pořadí a čísla o 1 většího (obdélníková čísla)';
  if (c.c === 0n && rovnaR(a, r(1, 2)) && rovnaR(b, r(1, 2))) return 'jsou to trojúhelníková čísla: pokaždé přičítáš o 1 víc';
  return null;
}

/** Výraz pro n-tý člen jako text pro prectiVyraz, nebo null (násobení, součet dvou předchozích). */
export function vyrazPravidla(p: Pravidlo, prvni: R): string | null {
  if (p.typ === 'plus') return soucetV([[p.d, 'n'], [minusR(prvni, p.d), '']]);
  if (p.typ === 'treti') return soucetV([[JEDNA, 'n^3'], [p.c, '']]);
  if (p.typ !== 'kvadr') return null;
  const { a, b, c } = p;
  if (rovnaR(a, JEDNA) && b.j === 1n && b.c > 0n && b.c % 2n === 0n && rovnaR(c, r((b.c / 2n) ** 2n))) return `(n + ${b.c / 2n})^2`;
  if (c.c === 0n && rovnaR(b, JEDNA) && rovnaR(a, JEDNA)) return 'n(n + 1)';
  if (c.c === 0n && rovnaR(b, r(1, 2)) && rovnaR(a, r(1, 2))) return '(n(n + 1))/2';
  if (b.c === 0n && zaporne(a) && c.c > 0n) return `${cisloV(c)} - ${clenV(a, 'n^2')}`;
  return soucetV([[a, 'n^2'], [b, 'n'], [c, '']]);
}

// ---------------------------------------------------------------------------
// Rozbor řady: rozdíly, podíly, druhé rozdíly

const obr = (x: R[], nove: number | undefined, v: Partial<RozdilyZadani> = {}): RozdilyZadani => ({ cleny: x.map(textR), skoky: rozdily(x).map(sZnam), nove, ...v });

function rozbor(cl: R[], p: Pravidlo): Krok[] {
  const d = rozdily(cl);
  const dt = d.map(textR).join('; ');
  const uvod = 'Spočítej rozdíly sousedních členů:';
  if (p.typ === 'plus') return [{ popis: uvod, rozdily: obr(cl, undefined) }, { popis: `Rozdíl je pořád stejný, ${textR(p.d)}. Řada je lineární: ${pravidloSlovy(p)}.` }];
  if (p.typ === 'krat') {
    const n = Math.min(cl.length - 1, 3);
    return [
      { popis: `${uvod.slice(0, -1)}. Stejné nejsou (${dt}), a tak zkus sousední členy vydělit, vždy další předchozím:`, latex: Array.from({ length: n }, (_, i) => `${texR(cl[i + 1])} : ${vZav(cl[i])} = ${texR(p.q)}`).join(' \\qquad ') },
      { popis: `Podíl je pořád stejný. Pravidlo: ${pravidloSlovy(p)}. Řada není lineární.` },
    ];
  }
  if (p.typ === 'kvadr') {
    const d2 = kratR(p.a, r(2));
    const pz = poznamka(p);
    return [
      { popis: 'Spočítej rozdíly sousedních členů a pod ně rozdíly těchto rozdílů:', rozdily: obr(cl, undefined, { skoky2: rozdily(d).map(sZnam) }) },
      { popis: `Rozdíly stejné nejsou, řada tedy není lineární. Mění se ale pravidelně, vždy o ${sZnam(d2)}. Tak se chovají řady s druhou mocninou.${pz ? ` Jinak řečeno: ${pz}.` : ''}` },
    ];
  }
  if (p.typ === 'treti') {
    const k = Math.min(4, cl.length);
    return [
      { popis: `${uvod.slice(0, -1)}. Rostou rychle (${dt}) a pravidelně se nemění ani jejich rozdíly. Zkus proto třetí mocniny:`, latex: Array.from({ length: k }, (_, i) => `${i + 1}^3${p.c.c === 0n ? '' : ` ${zaporne(p.c) ? '-' : '+'} ${texR(absR(p.c))}`} = ${texR(cl[i])}`).join(' \\qquad ') },
      { popis: `Sedí to: ${pravidloSlovy(p)}.` },
    ];
  }
  if (p.typ === 'soucet') {
    return [
      { popis: `Rozdíly sousedních členů jsou ${dt}. Vypadají skoro jako sama řada. Zkus proto sečíst dva členy za sebou:`, latex: Array.from({ length: Math.min(3, cl.length - 2) }, (_, i) => `${plusTex(cl[i], cl[i + 1])} = ${texR(cl[i + 2])}`).join(' \\qquad ') },
      { popis: `Pravidlo: ${pravidloSlovy(p)}.` },
    ];
  }
  return [
    { popis: 'Spočítej rozdíly sousedních členů:', rozdily: obr(cl, undefined) },
    { popis: `Rozdíly se násobí: každý další je ${textR(p.a)}násobek předchozího. Zkus tedy členy násobit číslem ${textR(p.a)} a výsledek opravit:`, latex: Array.from({ length: Math.min(3, cl.length - 1) }, (_, i) => `${kratTex(cl[i], p.a)} ${zaporne(p.b) ? '-' : '+'} ${texR(absR(p.b))} = ${texR(cl[i + 1])}`).join(' \\qquad ') },
    { popis: `Pravidlo: ${pravidloSlovy(p)}.` },
  ];
}

/** Výpočet dalších členů od indexu od. */
function dopocet(x: R[], p: Pravidlo, od: number): Krok[] {
  const kroky: Krok[] = [];
  const radky: string[] = [];
  const spoj = () => radky.join(' \\qquad ');
  if (p.typ === 'kvadr') {
    const d = rozdily(x);
    const d2 = kratR(p.a, r(2));
    kroky.push({ popis: 'Nejdřív pokračuj v rozdílech:', latex: Array.from({ length: x.length - od }, (_, i) => `${plusTex(d[od - 2 + i], d2)} = ${texR(d[od - 1 + i])}`).join(' \\qquad ') });
    for (let i = od; i < x.length; i++) radky.push(`${plusTex(x[i - 1], d[i - 1])} = ${texR(x[i])}`);
    kroky.push({ popis: 'Teď je přičti k posledním členům:', latex: spoj(), rozdily: obr(x, od) });
    return kroky;
  }
  for (let i = od; i < x.length; i++) {
    if (p.typ === 'plus') radky.push(`${plusTex(x[i - 1], p.d)} = ${texR(x[i])}`);
    else if (p.typ === 'krat') radky.push(`${kratTex(x[i - 1], p.q)} = ${texR(x[i])}`);
    else if (p.typ === 'treti') radky.push(`${i + 1}^3${p.c.c === 0n ? '' : ` ${zaporne(p.c) ? '-' : '+'} ${texR(absR(p.c))}`} = ${texR(x[i])}`);
    else if (p.typ === 'soucet') radky.push(`${texR(x[i - 2])} + ${vZav(x[i - 1])} = ${texR(x[i])}`);
    else radky.push(`${kratTex(x[i - 1], p.a)} ${zaporne(p.b) ? '-' : '+'} ${texR(absR(p.b))} = ${texR(x[i])}`);
  }
  kroky.push({ popis: 'Pokračuj podle pravidla:', latex: spoj() });
  return kroky;
}

const NENASEL = 'Jednoduché pravidlo jsem v téhle řadě nenašel. Umím stálý rozdíl, násobení, druhé a třetí mocniny, „vynásob a přičti“ a součet dvou předchozích členů. Zkontroluj zápis, nebo přidej víc členů.';

function over(cl: (R | null)[], min: number, max = 10) {
  if (cl.length < min) throw new ChybaRad(`Napiš aspoň ${min} ${min < 5 ? 'členy' : 'členů'} řady.`);
  if (cl.length > max) throw new ChybaRad(`Napiš nejvýš ${max} členů řady.`);
}

/** Další členy řady. */
export function dalsiPostup(cl: R[], pocet = 2): ReseniRad {
  over(cl, 3);
  const p = najdiPravidlo(cl);
  if (!p) throw new ChybaRad(NENASEL);
  const x = pokracuj(cl, p, pocet);
  const nove = x.slice(cl.length);
  const t = hodnotyTex(nove);
  return { kroky: [...rozbor(cl, p), ...dopocet(x, p, cl.length)], zadaniTex: cl.map(texR).join(';\\ '), zaverTex: `\\text{${nove.length === 1 ? 'další člen' : 'další členy'}: } ${t}`, tex: t, hodnoty: nove };
}

/** Výpočet i-tého členu od souseda vlevo, nebo (zprava) od souseda vpravo. */
function vypocetClenu(x: R[], i: number, p: Pravidlo, zprava: boolean): string {
  const s = zprava ? x[i + 1] : x[i - 1];
  const t = p.typ === 'treti' ? `${i + 1}^3${p.c.c === 0n ? '' : ` ${zaporne(p.c) ? '-' : '+'} ${texR(absR(p.c))}`}` : p.typ === 'krat' ? kratTex(s, zprava ? delR(JEDNA, p.q) : p.q) : plusTex(s, minusR(x[i], s));
  return `${t} = ${texR(x[i])}`;
}

/** Chybějící členy řady (null). */
export function chybiPostup(cl: (R | null)[]): ReseniRad {
  over(cl, 4);
  const mezery = cl.flatMap((c, i) => (c ? [] : [i]));
  if (!mezery.length) throw new ChybaRad('Chybějící člen označ otazníkem, třeba 1, 4, ?, 16, 25.');
  if (cl.length - mezery.length < 3) throw new ChybaRad('Aspoň tři členy musíš znát, jinak se pravidlo nedá poznat.');
  const p = najdiPravidlo(cl);
  if (!p) throw new ChybaRad('Ze známých členů pravidlo nepoznám. U řad s druhou mocninou potřebuješ znát aspoň čtyři členy, u násobení dva sousední.');
  const x = pokracuj(cl, p, 0);
  const kroky: Krok[] = [];
  const sousedi = cl.slice(1).map((c, i) => (c && cl[i] ? minusR(c, cl[i]!) : null));
  const skoky = sousedi.map((d) => (d ? sZnam(d) : '?'));
  const cleny = cl.map((c) => (c ? textR(c) : '?'));
  const kresli = { cleny, skoky, zvyraznit: mezery };
  if (p.typ === 'plus') {
    kroky.push({ popis: 'Spočítej rozdíly mezi známými sousedy:', rozdily: kresli });
    if (sousedi.some((d) => d)) kroky.push({ popis: `Známé rozdíly jsou stejné, ${textR(p.d)}. Zkus tedy stálý rozdíl i přes mezeru.` });
    else {
      const zn = cl.flatMap((c, i) => (c ? [i] : []));
      kroky.push({ popis: `Mezi ${zn[0] + 1}. a ${zn[1] + 1}. členem ${zn[1] - zn[0] < 5 ? `jsou ${zn[1] - zn[0]} skoky` : `je ${zn[1] - zn[0]} skoků`}. Celý rozdíl na ně rozděl:`, latex: `(${plusTex(cl[zn[1]]!, minus1(cl[zn[0]]!))}) : ${zn[1] - zn[0]} = ${texR(p.d)}` });
    }
  } else if (p.typ === 'krat') {
    const k = cl.findIndex((c, i) => i > 0 && c && cl[i - 1]);
    kroky.push({ popis: 'Rozdíly známých sousedů stejné nejsou. Zkus dva sousední členy vydělit:', latex: `${texR(cl[k]!)} : ${vZav(cl[k - 1]!)} = ${texR(p.q)}` });
    kroky.push({ popis: `Pravidlo, které vyhovuje všem známým členům: ${pravidloSlovy(p)}.` });
  } else if (p.typ === 'kvadr') {
    const d = rozdily(x);
    kroky.push({ popis: 'Spočítej rozdíly mezi známými sousedy:', rozdily: kresli });
    kroky.push({ popis: `Známé rozdíly nejsou stejné. Doplň chybějící tak, aby se měnily pravidelně, tady vždy o ${sZnam(kratR(p.a, r(2)))}: ${d.map(textR).join('; ')}.` });
    const pz = poznamka(p);
    if (pz) kroky.push({ popis: `Pomůže i jiný pohled: ${pz}.` });
  } else {
    kroky.push({ popis: `Vyzkoušej známé členy: ${pravidloSlovy(p)}.` });
  }
  // od souseda vlevo; členy na začátku řady zpátky od souseda vpravo
  const prvniZnamy = cl.findIndex((c) => c);
  const poradi = [...mezery.filter((i) => i > prvniZnamy), ...mezery.filter((i) => i < prvniZnamy).reverse()];
  const radky = poradi.map((i) => vypocetClenu(x, i, p, i < prvniZnamy));
  kroky.push({ popis: mezery.length > 1 ? 'Dopočítej chybějící členy:' : 'Dopočítej chybějící člen:', latex: radky.join(' \\qquad ') });
  kroky.push({ popis: 'Zkontroluj celou řadu:', rozdily: { cleny: x.map(textR), skoky: p.typ === 'krat' || p.typ === 'treti' ? undefined : rozdily(x).map(sZnam), zvyraznit: mezery } });
  const nove = mezery.map((i) => x[i]);
  const t = hodnotyTex(nove);
  return { kroky, zadaniTex: cl.map((c) => (c ? texR(c) : '\\square')).join(';\\ '), zaverTex: nove.length === 1 ? `\\square = ${t}` : `\\text{chybí } ${t}`, tex: t, hodnoty: nove };
}

/** Najde jediný člen, který kazí pravidlo; [index, správné číslo, pravidlo], nebo null. */
export function najdiVetrelce(cl: R[]): { i: number; spravne: R; p: Pravidlo } | null {
  if (najdiPravidlo(cl)) return null;
  for (const typy of [['plus'], ['krat'], ['kvadr'], ['treti']] as Pravidlo['typ'][][]) {
    const kand = cl.flatMap((_, i) => {
      const bez = cl.map((c, k) => (k === i ? null : c));
      const p = najdiPravidlo(bez, typy);
      return p ? [{ i, spravne: pokracuj(bez, p, 0)[i], p }] : [];
    });
    if (kand.length === 1) return kand[0];
    if (kand.length > 1) return null;
  }
  return null;
}

/** Vetřelec: který člen do řady nepatří a co má být místo něj. */
export function vetrelecPostup(cl: R[]): ReseniRad {
  over(cl, 5);
  if (najdiPravidlo(cl)) throw new ChybaRad('V téhle řadě vetřelec není, všechny členy vyhovují jednomu pravidlu.');
  const v = najdiVetrelce(cl);
  if (!v) throw new ChybaRad('Vetřelce tu nepoznám jednoznačně. Napiš delší řadu, ve které je špatně jen jedno číslo.');
  const x = cl.map((c, i) => (i === v.i ? v.spravne : c));
  const kroky: Krok[] = [];
  const krat = v.p.typ === 'krat';
  kroky.push({ popis: 'Spočítej rozdíly sousedních členů:', rozdily: obr(cl, undefined, { zvyraznit: [v.i] }) });
  const chyb = v.i === 0 ? 'první rozdíl' : v.i === cl.length - 1 ? 'poslední rozdíl' : 'rozdíly';
  if (v.p.typ === 'plus') kroky.push({ popis: `Většina rozdílů je ${textR(v.p.d)}. Nesedí jen ${v.i === 0 ? 'první rozdíl' : v.i === cl.length - 1 ? 'poslední rozdíl' : 'rozdíly'} u čísla ${textR(cl[v.i])}.` });
  else if (v.p.typ === 'krat') kroky.push({ popis: `Rozdíly stejné nejsou, a tak zkus násobení. Pravidlo „${pravidloSlovy(v.p)}“ splní všechny členy kromě čísla ${textR(cl[v.i])}.` });
  else if (v.p.typ === 'kvadr') kroky.push({ popis: `Rozdíly by se měly měnit pravidelně o ${sZnam(kratR(v.p.a, r(2)))}. Pravidelnost kazí ${chyb} u čísla ${textR(cl[v.i])}.${poznamka(v.p) ? ` U ostatních členů platí: ${poznamka(v.p)}.` : ''}` });
  else kroky.push({ popis: `Zkus třetí mocniny: ${pravidloSlovy(v.p)}. Nesedí jen číslo ${textR(cl[v.i])}.` });
  const i = v.i;
  kroky.push({ popis: `Na ${i + 1}. místě má být:`, latex: vypocetClenu(x, i, v.p, i === 0) });
  kroky.push({ popis: 'Opravená řada:', rozdily: { cleny: x.map(textR), skoky: krat ? undefined : rozdily(x).map(sZnam), zvyraznit: [i] } });
  const t = hodnotyTex([cl[i], x[i]]);
  return { kroky, zadaniTex: cl.map(texR).join(';\\ '), zaverTex: `\\text{vetřelec a správné číslo: }\\allowbreak ${t}`, tex: t, hodnoty: [cl[i], x[i]] };
}

// ---------------------------------------------------------------------------
// Výraz pro n-tý člen

const nq = (n: number) => ({ n: hq(zl(n)) });
const hodnotaN = (u: UzelV, n: number): R => {
  const z = hodnotaV(u, nq(n));
  return r(BigInt(z.c), BigInt(z.j));
};
const retez = (u: UzelV, n: number) => retezV(u, nq(n)).tex;
/** Zkouška: jen dosazení, bez opakování výrazu na začátku (vejde se na telefon). */
const zkouska = (u: UzelV, n: number) => retez(u, n).slice(texV(u).length + 3);
const tab = (radky: string[][]): DiagramZadani => ({ druh: 'tabulka', hlavicka: radky[0], radky: radky.slice(1) });

/** Výraz pro n-tý člen řady. */
export function vyrazPostup(cl: R[]): ReseniRad & { vyraz: string } {
  over(cl, 3, 8);
  const p = najdiPravidlo(cl);
  if (!p) throw new ChybaRad(NENASEL);
  const v = vyrazPravidla(p, cl[0]);
  if (!v) {
    if (p.typ === 'krat') throw new ChybaRad(`Tady ${pravidloSlovy(p)}. Výraz pro n-tý člen by měl n v mocniteli, a to je učivo střední školy. Další členy ale spočítat umím.`);
    throw new ChybaRad(`Pravidlo je: ${pravidloSlovy(p)}. Jednoduchý výraz pro n-tý člen taková řada nemá, počítá se z předchozích členů.`);
  }
  const u = prectiVyraz(v);
  const vt = texV(u);
  const poradi = ['pořadí $n$', ...cl.map((_, i) => String(i + 1))];
  const clenyR = ['člen řady', ...cl.map((c) => $(texR(c)))];
  const kroky: Krok[] = rozbor(cl, p);
  if (p.typ === 'plus') {
    const q = minusR(cl[0], p.d);
    const nas = soucetV([[p.d, 'n']]);
    if (p.d.c === 0n) kroky.push({ popis: `Všechny členy jsou stejné, na pořadí nezáleží: ${$(vt)}.` });
    else {
      const nt = $(texV(prectiVyraz(nas)));
      kroky.push({ popis: `S každým krokem se člen změní o ${sZnam(p.d)}, stejně jako výraz ${nt}. Porovnej řadu s ním:`, diagram: tab([poradi, [nt, ...cl.map((_, i) => $(texR(kratR(p.d, N(i)))))], clenyR]) });
      kroky.push({ popis: q.c === 0n ? `Čísla se shodují, nic opravovat nemusíš:` : `Člen řady je vždy o ${textR(absR(q))} ${zaporne(q) ? 'menší' : 'větší'}, a tak ${zaporne(q) ? 'odečti' : 'přičti'} ${textR(absR(q))}:`, latex: vt });
    }
  } else if (p.typ === 'treti') kroky.push({ popis: 'Zapiš to výrazem:', latex: vt });
  else if (p.typ === 'kvadr') {
    const { a, b, c } = p;
    const posun = v.startsWith('(n + ');
    if (v === 'n(n + 1)') kroky.push({ popis: 'Rozlož členy na součin dvou sousedních čísel:', latex: cl.slice(0, 4).map((x, i) => `${texR(x)} = ${i + 1} \\cdot ${i + 2}`).join(' \\qquad ') }, { popis: 'První číslo je pořadí členu, druhé je o 1 větší:', latex: vt });
    else if (v === '(n(n + 1))/2') kroky.push({ popis: 'Zdvojnásob členy a rozlož je na součin dvou sousedních čísel:', latex: cl.slice(0, 4).map((x, i) => `2 \\cdot ${texR(x)} = ${i + 1} \\cdot ${i + 2}`).join(' \\qquad ') }, { popis: 'Dvojnásobek členu je pořadí krát číslo o 1 větší. Člen sám je polovina:', latex: vt });
    else if (posun) {
      const k = b.c / 2n;
      kroky.push({ popis: 'Zapiš členy jako druhé mocniny:', latex: cl.slice(0, 4).map((x, i) => `${texR(x)} = ${BigInt(i + 1) + k}^2`).join(' \\qquad ') }, { popis: `Umocňuje se číslo o ${k} větší než pořadí členu:`, latex: vt });
    } else {
      const an = texV(prectiVyraz(soucetV([[a, 'n^2']])));
      kroky.push({ popis: `Výraz bude obsahovat ${$('n^2')}. Číslo před ním je polovina čísla, o které se mění rozdíly:`, latex: `${texR(kratR(a, r(2)))} : 2 = ${texR(a)}` });
      const zb = cl.map((x, i) => minusR(x, kratR(a, r((i + 1) ** 2))));
      const bezZbytku = b.c === 0n && c.c === 0n;
      kroky.push({ popis: `Porovnej řadu s výrazem ${$(an)}${bezZbytku ? '' : ' a spočítej, co zbývá'}:`, diagram: tab([poradi, [$(an), ...cl.map((_, i) => $(texR(kratR(a, r((i + 1) ** 2)))))], clenyR, ...(bezZbytku ? [] : [['zbývá', ...zb.map((x) => $(texR(x)))]])]) });
      if (bezZbytku) kroky.push({ popis: 'Čísla se shodují:', latex: vt });
      else if (b.c === 0n) kroky.push({ popis: `Zbývá pořád ${textR(c)}, a tak ${zaporne(c) ? `odečti ${textR(absR(c))}` : `přičti ${textR(c)}`}:`, latex: vt });
      else kroky.push({ popis: `Zbytek je lineární řada s rozdílem ${textR(b)}, její výraz je ${$(texV(prectiVyraz(soucetV([[b, 'n'], [c, '']]))))}. Přidej ho:`, latex: vt });
    }
  }
  kroky.push({ popis: 'Zkouška: dosaď pořadí prvního a posledního zapsaného členu.', latex: `${zkouska(u, 1)} \\qquad ${zkouska(u, cl.length)}` });
  return { kroky, zadaniTex: cl.map(texR).join(';\\ '), zaverTex: `n\\text{-tý člen: } ${vt}`, tex: vt, hodnoty: [], vyraz: v };
}

function vyrazN(zapis: string): UzelV {
  const u = prectiVyraz(zapis);
  const p = promenne(u);
  if (p.length !== 1 || p[0] !== 'n') throw new ChybaRad('Výraz pro n-tý člen musí obsahovat proměnnou n a žádnou jinou, třeba n^2 + 1.');
  return u;
}

/** První členy řady podle výrazu. */
export function clenyPostup(zapis: string, pocet = 5): ReseniRad {
  const u = vyrazN(zapis);
  const x = Array.from({ length: pocet }, (_, i) => hodnotaN(u, i + 1));
  const kroky: Krok[] = [{ popis: `Za ${$('n')} dosaď pořadí členu: pro první člen 1, pro druhý 2 a tak dál.` }, ...x.map((_, i) => ({ popis: `${i + 1}. člen:`, latex: retez(u, i + 1) }))];
  const t = hodnotyTex(x);
  return { kroky, zadaniTex: texV(u), zaverTex: `\\text{řada: } ${t}`, tex: t, hodnoty: x };
}

/** Jeden člen podle výrazu. */
export function clenPostup(zapis: string, n: number): ReseniRad {
  if (!Number.isInteger(n) || n < 1 || n > 10000) throw new ChybaRad('Pořadí členu je přirozené číslo, tady nejvýš 10 000.');
  const u = vyrazN(zapis);
  const h = hodnotaPostup(u, nq(n));
  return { ...h, tex: h.vysTex, hodnoty: [r(BigInt(h.vysl.c), BigInt(h.vysl.j))] };
}

/** Daleký člen řady zadané prvními členy: nejdřív výraz, pak dosazení. */
export function dalekyPostup(cl: R[], n: number): ReseniRad {
  const v = vyrazPostup(cl);
  const c = clenPostup(v.vyraz, n);
  return { ...c, kroky: [...v.kroky.slice(0, -1), { ...c.kroky[0], popis: `Teď stačí dosadit pořadí: ${c.kroky[0].popis[0].toLowerCase()}${c.kroky[0].popis.slice(1)}` }, ...c.kroky.slice(1)] };
}

/** Řada podle slovního pravidla: první člen a „předchozí člen · a + b“. */
export function podlePravidlaPostup(start: R, a: R, b: R, pocet = 5): ReseniRad {
  if (pocet < 2 || pocet > 10) throw new ChybaRad('Počet členů zvol od 2 do 10.');
  const x = [start];
  const kroky: Krok[] = [{ popis: `První člen je zadaný, ${textR(start)}. Každý další počítej z předchozího:` }];
  const bezA = rovnaR(a, JEDNA);
  for (let i = 1; i < pocet; i++) {
    const p = x[i - 1];
    const y = plusR(kratR(p, a), b);
    const t = bezA ? plusTex(p, b) : b.c === 0n ? kratTex(p, a) : `${kratTex(p, a)} ${zaporne(b) ? '-' : '+'} ${texR(absR(b))}`;
    kroky.push({ popis: `${i + 1}. člen:`, latex: `${t} = ${texR(y)}` });
    x.push(y);
  }
  const t = hodnotyTex(x);
  return { kroky, zadaniTex: texR(start), zaverTex: `\\text{řada: } ${t}`, tex: t, hodnoty: x };
}

/** Patří číslo do řady zadané výrazem, a kolikátý je to člen? */
export function patriPostup(zapis: string, x: R): ReseniRad & { n: number | null } {
  const u = vyrazN(zapis);
  const [f1, f2, f3, f4] = [1, 2, 3, 4].map((k) => hodnotaN(u, k));
  const a = delR(minusR(minusR(f3, f2), minusR(f2, f1)), r(2));
  if (!rovnaR(minusR(minusR(f4, f3), minusR(f3, f2)), kratR(a, r(2)))) throw new ChybaRad('Tady umím jen lineární řady a řady s druhou mocninou, třeba 3n + 1 nebo n^2 - 2.');
  const b = minusR(minusR(f2, f1), kratR(a, r(3)));
  const c = minusR(f1, plusR(a, b));
  if (a.c === 0n && b.c === 0n) throw new ChybaRad('Všechny členy téhle řady jsou stejné.');
  const vt = texV(u);
  const kroky: Krok[] = [{ popis: `Hledáš pořadí ${$('n')}, pro které výraz dá ${textR(x)}. Sestav rovnici:`, latex: `${vt} = ${texR(x)}` }];
  let n: number | null = null;
  const jePoradi = (v: R) => celeR(v) && v.c >= 1n;
  const ne = (proc: string) => kroky.push({ popis: proc });
  if (a.c === 0n) {
    const pr = minusR(x, c);
    const v = delR(pr, b);
    const bn = texV(prectiVyraz(soucetV([[b, 'n']])));
    if (rovnaR(b, JEDNA)) {
      if (c.c !== 0n) kroky.push({ popis: `Osamostatni ${$('n')}:`, latex: `n = ${texR(v)}` });
    } else kroky.push({ popis: c.c === 0n ? 'Vyděl číslem před $n$:' : `Osamostatni člen s ${$('n')} a vyděl číslem před ním:`, latex: `${c.c === 0n ? '' : `${bn} = ${texR(pr)} \\qquad `}n = ${texR(pr)} : ${vZav(b)} = ${texR(v)}` });
    if (jePoradi(v)) n = Number(v.c);
    else ne(`Pořadí členu musí být přirozené číslo, ${textR(v)} jím není. Číslo ${textR(x)} do řady nepatří.`);
  } else if (b.c === 0n) {
    const v = delR(minusR(x, c), a);
    if (c.c !== 0n || !rovnaR(a, JEDNA)) kroky.push({ popis: `Osamostatni ${$('n^2')}:`, latex: `n^2 = ${texR(v)}` });
    const s = zaporne(v) ? -1 : Math.floor(Math.sqrt(cislo(v)) + 1e-9);
    if (celeR(v) && s >= 1 && BigInt(s) * BigInt(s) === v.c) {
      n = s;
      kroky.push({ popis: 'Které přirozené číslo má takovou druhou mocninu?', latex: `n = \\sqrt{${texR(v)}} = ${n}` });
    } else if (s < 1) ne(`Druhá mocnina pořadí členu je aspoň 1. Číslo ${textR(x)} do řady nepatří.`);
    else {
      kroky.push({ popis: `Hledej mezi druhými mocninami přirozených čísel:`, latex: `${s}^2 = ${texR(r(s * s))} \\qquad ${s + 1}^2 = ${texR(r((s + 1) ** 2))}` });
      ne(`Číslo ${textR(v)} leží mezi nimi, není druhou mocninou přirozeného čísla. Číslo ${textR(x)} do řady nepatří.`);
    }
  } else {
    const roste = a.c > 0n;
    if (porovnejR(f2, f1) !== (roste ? 1 : -1)) throw new ChybaRad('Tahle řada zpočátku klesá a pak roste (nebo naopak). Vypiš si raději její členy.');
    let k = 1;
    while (k < 5000 && porovnejR(hodnotaN(u, k + 1), x) !== (roste ? 1 : -1)) k++;
    if (k >= 5000) throw new ChybaRad('Číslo je moc velké, tady hledám jen mezi prvními 5 000 členy.');
    if (rovnaR(hodnotaN(u, k), x)) {
      n = k;
      const od = Math.max(1, k - 1);
      kroky.push({ popis: 'Zkoušej dosazovat a přibližuj se:', latex: Array.from({ length: k - od + 1 }, (_, i) => retez(u, od + i)).join(' \\qquad ') });
    } else if (porovnejR(f1, x) === (roste ? 1 : -1)) {
      kroky.push({ popis: 'Spočítej první člen:', latex: retez(u, 1) });
      ne(`Řada ${roste ? 'roste' : 'klesá'}, a tak se na číslo ${textR(x)} nikdy nedostane.`);
    } else {
      kroky.push({ popis: 'Zkoušej dosazovat a přibližuj se:', latex: `${retez(u, k)} \\qquad ${retez(u, k + 1)}` });
      ne(`Číslo ${textR(x)} leží mezi ${k}. a ${k + 1}. členem, do řady nepatří.`);
    }
  }
  if (n !== null) kroky.push({ popis: 'Zkouška:', latex: retez(u, n) });
  return { kroky, zadaniTex: vt, zaverTex: n !== null ? `\\text{Ano, } n = ${n}` : '\\text{Ne, do řady nepatří.}', tex: n !== null ? String(n) : '', hodnoty: n !== null ? [r(n)] : [], n };
}

// ---------------------------------------------------------------------------
// Opakující se vzor

/** Co je na n-tém místě, když se vzor pořád opakuje: dělení se zbytkem. */
export function opakovaniPostup(vzor: string[], n: number): ReseniRad & { co: string } {
  const k = vzor.length;
  if (k < 2 || k > 12) throw new ChybaRad('Opakující se část má mít 2 až 12 položek.');
  if (!Number.isInteger(n) || n < 1 || n > 1e9) throw new ChybaRad('Místo zadej jako přirozené číslo, třeba 50.');
  const zb = n % k;
  const co = vzor[(n - 1) % k];
  const kroky: Krok[] = [
    { popis: `Opakuje se ${k <= 4 ? `skupina ${k === 2 ? 'dvou' : k === 3 ? 'tří' : 'čtyř'} položek` : `skupina ${k} položek`}: ${vzor.join(', ')}. Zjisti, kolik celých skupin se vejde do ${textR(r(n))} míst a kolik míst zbude:`, latex: `${texR(r(n))} : ${k} = ${texR(r(Math.floor(n / k)))}\\ (\\text{zb.}\\ ${zb})` },
    { popis: zb === 0 ? 'Zbytek je 0. Na posledním místě skupina právě končí, a tak hledáš její poslední položku.' : `Zbytek je ${zb}. Po celých skupinách začíná vzor znovu a hledáš ${zb}. položku skupiny.` },
  ];
  return { kroky, zadaniTex: '', zaverTex: `\\text{${co}}`, tex: `\\text{${co}}`, hodnoty: [], co };
}

/** Poslední číslice mocniny z^n: opakují se. */
export function cislicePostup(z: number, n: number): ReseniRad {
  if (!Number.isInteger(z) || z < 0 || z > 1e6) throw new ChybaRad('Základ zadej jako přirozené číslo, třeba 2.');
  if (!Number.isInteger(n) || n < 1 || n > 1e9) throw new ChybaRad('Mocnitel zadej jako přirozené číslo, třeba 83.');
  const p = z % 10;
  const cyk: number[] = [];
  for (let x = p; !cyk.includes(x); x = (x * p) % 10) cyk.push(x);
  const k = cyk.length;
  const vysl = cyk[(n - 1) % k];
  const kroky: Krok[] = [];
  if (z > 9) kroky.push({ popis: `Na poslední číslici součinu mají vliv jen poslední číslice činitelů. Stačí sledovat mocniny čísla ${p}.` });
  const ukaz = Math.min(5, Math.max(k + 1, 3));
  kroky.push({ popis: 'Spočítej prvních několik mocnin a sleduj poslední číslice:', latex: Array.from({ length: ukaz }, (_, i) => `${p}^${i + 1} = ${texR(r(BigInt(p) ** BigInt(i + 1)))}`).join(' \\qquad ') });
  if (k === 1) kroky.push({ popis: `Poslední číslice je pořád ${vysl}.` });
  else {
    kroky.push({ popis: `Poslední číslice se opakují ve skupině ${cyk.join(', ')}. Skupina má ${k} čísla. Vyděl mocnitele počtem čísel ve skupině:`, latex: `${texR(r(n))} : ${k} = ${texR(r(Math.floor(n / k)))}\\ (\\text{zb.}\\ ${n % k})` });
    kroky.push({ popis: n % k === 0 ? `Zbytek je 0, a tak je to poslední číslo skupiny: ${vysl}.` : `Zbytek je ${n % k}, a tak je to ${n % k}. číslo skupiny: ${vysl}.` });
  }
  const mt = `${z}^{${n}}`;
  return { kroky, zadaniTex: mt, zaverTex: `\\text{poslední číslice čísla }\\allowbreak ${mt} \\text{ je } ${vysl}`, tex: String(vysl), hodnoty: [r(vysl)] };
}

// ---------------------------------------------------------------------------
// Rostoucí obrazce

export type DruhObrazce = 'ctverce' | 'obdelniky' | 'trojuhelniky' | 'schody' | 'ramecek' | 'jablone';

export interface Obrazec {
  nazev: string;
  /** co se počítá: 1, 2–4, 5 a víc */
  co: [string, string, string];
  /** výraz pro n-tý obrázek */
  vyraz: string;
  /** jak vzor vidět */
  videni: { popis: string; vyraz: string }[];
  /** co a kolik přibude v n-tém obrázku proti předchozímu */
  prirustek: string;
  /** druhá řada v témže obrázku */
  druha?: { co: [string, string, string]; vyraz: string; popis: string };
}

const TECKY: [string, string, string] = ['tečka', 'tečky', 'teček'];
export const OBRAZCE: Record<DruhObrazce, Obrazec> = {
  ctverce: {
    nazev: 'čtvercová čísla',
    co: TECKY,
    vyraz: 'n^2',
    videni: [{ popis: 'V $n$-tém čtverci je $n$ řad a v každé $n$ teček:', vyraz: 'n^2' }],
    prirustek: '2n - 1',
  },
  obdelniky: {
    nazev: 'obdélníková čísla',
    co: TECKY,
    vyraz: 'n(n + 1)',
    videni: [{ popis: 'V $n$-tém obdélníku je $n$ řad a v každé o jednu tečku víc, $n + 1$:', vyraz: 'n(n + 1)' }],
    prirustek: '2n',
  },
  trojuhelniky: {
    nazev: 'trojúhelníková čísla',
    co: TECKY,
    vyraz: '(n(n + 1))/2',
    videni: [
      { popis: 'Polož k trojúhelníku druhý stejný, otočený. Dohromady dají obdélník s $n$ řadami po $n + 1$ tečkách:', vyraz: 'n(n + 1)' },
      { popis: 'Trojúhelník je polovina obdélníku:', vyraz: '(n(n + 1))/2' },
    ],
    prirustek: 'n',
  },
  schody: {
    nazev: 'dvojité schody',
    co: ['krychle', 'krychle', 'krychlí'],
    vyraz: 'n^2',
    videni: [{ popis: 'Schody mají $n$ sloupců nalevo i s prostředním a $n - 1$ sloupců napravo. Pravou část otoč a polož na levou: vznikne čtverec s $n$ řadami po $n$ krychlích.', vyraz: 'n^2' }],
    prirustek: '2n - 1',
  },
  ramecek: {
    nazev: 'rámeček z tmavých dlaždic',
    co: ['tmavá dlaždice', 'tmavé dlaždice', 'tmavých dlaždic'],
    vyraz: '4n + 4',
    videni: [{ popis: 'Podél každé ze čtyř stran vnitřního čtverce je $n$ tmavých dlaždic a k tomu 4 rohy:', vyraz: '4n + 4' }],
    prirustek: '4',
    druha: { co: ['světlá dlaždice', 'světlé dlaždice', 'světlých dlaždic'], vyraz: 'n^2', popis: 'Světlé dlaždice tvoří čtverec s $n$ řadami po $n$ dlaždicích:' },
  },
  jablone: {
    nazev: 'sad s jabloněmi a jehličnany',
    co: ['jabloň', 'jabloně', 'jabloní'],
    vyraz: 'n^2',
    videni: [{ popis: 'Jabloně tvoří čtverec, $n$ řad po $n$ stromech:', vyraz: 'n^2' }],
    prirustek: '2n - 1',
    druha: { co: ['jehličnan', 'jehličnany', 'jehličnanů'], vyraz: '8n', popis: 'Na každé ze čtyř stran sadu přibude s každým obrázkem 2 jehličnany, celkem 8. První sad jich má 8:' },
  },
};

const vyrazObrazce = (d: DruhObrazce, druha = false) => (druha ? OBRAZCE[d].druha!.vyraz : OBRAZCE[d].vyraz);
export const pocetObrazce = (d: DruhObrazce, n: number, druha = false): number => cislo(hodnotaN(prectiVyraz(vyrazObrazce(d, druha)), n));
export const tvarSlova = (co: readonly [string, string, string], x: number) => (x === 1 ? co[0] : x >= 2 && x <= 4 ? co[1] : co[2]);
export const coObrazce = (d: DruhObrazce, x: number, druha = false) => tvarSlova(druha ? OBRAZCE[d].druha!.co : OBRAZCE[d].co, x);

function videni(d: DruhObrazce, druha: boolean): { popis: string; vyraz: string }[] {
  const O = OBRAZCE[d];
  return druha ? [{ popis: O.druha!.popis, vyraz: O.druha!.vyraz }] : O.videni;
}

/** Obrázky 1 až 3, jak rostou, a kolik jich je v dalších: řada bez výrazu. */
export function obrazecRadaPostup(d: DruhObrazce, znam: number, pocet: number, druha = false): ReseniRad {
  const x = Array.from({ length: znam + pocet }, (_, i) => r(pocetObrazce(d, i + 1, druha)));
  const co = druha ? OBRAZCE[d].druha!.co : OBRAZCE[d].co;
  const dd = rozdily(x);
  const lin = jsouStejne(dd);
  const kroky: Krok[] = [
    { popis: `Spočítej ${co[1]} v prvních obrázcích a zapiš řadu i s rozdíly:`, rozdily: obr(x.slice(0, znam), undefined) },
    lin
      ? { popis: `S každým obrázkem přibude stejný počet, ${textR(dd[0])}.` }
      : { popis: `Přibývá pokaždé víc: ${dd.slice(0, znam - 1).map(textR).join(', ')}. Podívej se do obrázku, odkud se to bere, a pokračuj: ${dd.slice(znam - 1).map(textR).join(', ')}.` },
    { popis: 'Přičítej dál:', latex: Array.from({ length: pocet }, (_, i) => `${plusTex(x[znam - 1 + i], dd[znam - 1 + i])} = ${texR(x[znam + i])}`).join(' \\qquad ') },
  ];
  const v = videni(d, druha).at(-1)!;
  const u = prectiVyraz(v.vyraz);
  kroky.push({ popis: `Kontrola jinou cestou. ${v.popis}`, latex: retez(u, znam + pocet) });
  const nove = x.slice(znam);
  const t = hodnotyTex(nove);
  return { kroky, zadaniTex: texV(u), zaverTex: `\\text{další počty: } ${t}`, tex: t, hodnoty: nove };
}

/** Výraz pro n-tý obrázek; s n i počet, s pocet i pořadí obrázku. */
export function obrazecPostup(d: DruhObrazce, z: { n?: number; pocet?: number; druha?: boolean } = {}): ReseniRad {
  const druha = !!z.druha;
  const co = druha ? OBRAZCE[d].druha!.co : OBRAZCE[d].co;
  const v = vyrazObrazce(d, druha);
  const u = prectiVyraz(v);
  const vt = texV(u);
  const uvod: Krok[] = [{ popis: `Spočítej ${co[1]} v prvních obrázcích: v 1. je ${pocetObrazce(d, 1, druha)}, ve 2. ${pocetObrazce(d, 2, druha)} a ve 3. ${pocetObrazce(d, 3, druha)}.` }, ...videni(d, druha).map((x) => ({ popis: x.popis, latex: texV(prectiVyraz(x.vyraz)) }))];
  if (z.pocet) {
    const p = patriPostup(v, r(z.pocet));
    if (p.n === null) throw new ChybaRad(`Obrázek, ve kterém je ${z.pocet} ${tvarSlova(co, z.pocet)}, v téhle řadě není.`);
    return { ...p, kroky: [...uvod, ...p.kroky], zaverTex: `n = ${p.n}` };
  }
  if (z.n) {
    const c = clenPostup(v, z.n);
    return { ...c, kroky: [...uvod, ...c.kroky] };
  }
  return { kroky: [...uvod, { popis: `Zkouška: za ${$('n')} dosaď 1, 2 a 3.`, latex: [1, 2, 3].map((k) => zkouska(u, k)).join(' \\qquad ') }], zadaniTex: vt, zaverTex: `n\\text{-tý obrázek: } ${vt}`, tex: vt, hodnoty: [] };
}

/** Kdy jsou v obrázku obě řady stejně velké (PISA Jabloně: n² = 8n). */
export function stejnePostup(): ReseniRad {
  const kroky: Krok[] = [
    { popis: 'Jabloní je v $n$-tém obrázku $n^2$, jehličnanů $8n$. Hledáš $n$, pro které se počty rovnají:', latex: 'n^2 = 8n' },
    { popis: 'Rozepiš druhou mocninu. Na obou stranách se násobí číslem $n$, a to není nula (aspoň jedna řada stromů tam je):', latex: 'n \\cdot n = 8 \\cdot n' },
    { popis: 'Součiny se rovnají, když se rovnají i zbylí činitelé:', latex: 'n = 8' },
    { popis: 'Zkouška:', latex: '8^2 = 64 \\qquad 8 \\cdot 8 = 64' },
  ];
  return { kroky, zadaniTex: 'n^2 = 8n', zaverTex: 'n = 8', tex: '8', hodnoty: [r(8)] };
}

// ---------------------------------------------------------------------------
// Čtení zápisu a zadání pro řešený příklad a kalkulačku

/** Číslo řady: 3, -2, 0,5, 1/3, −3/4; otazník je chybějící člen. */
function prectiClen(s: string): R | null {
  const t = s.trim().replace(/[−–]/g, '-').replace(/(\d)[\s\u00a0\u202f](?=\d{3})/g, '$1');
  if (/^[?x_□]$/.test(t)) return null;
  const m = t.match(/^(-?)\s*(\d{1,15})(?:[.,](\d{1,8})|\s*\/\s*(\d{1,9}))?$/);
  if (!m) throw new ChybaRad(`Členu „${s.trim()}“ nerozumím. Piš čísla jako 12, -3, 0,5 nebo 1/3.`);
  if (m[4] && Number(m[4]) === 0) throw new ChybaRad('Ve jmenovateli zlomku nesmí být nula.');
  const x = m[3] ? r(BigInt(m[2] + m[3]), 10n ** BigInt(m[3].length)) : r(BigInt(m[2]), BigInt(m[4] ?? 1));
  return m[1] ? minus1(x) : x;
}

/** Řada ze vstupu: „1, 4, 9, 16“, „0,5; 1; 1,5“, „1 4 9 16“. Tečky na konci nevadí. */
export function prectiRadu(vstup: string): (R | null)[] {
  const s = vstup.trim().replace(/[;,\s]*(…|\.{3})\s*$/, '').replace(/[;,\s]+$/, '');
  if (!s) throw new ChybaRad('Napiš členy řady oddělené čárkou nebo středníkem, třeba 1, 4, 9, 16.');
  const casti = s.includes(';') ? s.split(';') : /,\s/.test(s) ? s.split(/,\s+/) : /\s/.test(s) ? s.split(/\s+/) : s.split(',');
  return casti.map(prectiClen);
}
/** Řada bez chybějících členů. */
export function prectiCelouRadu(vstup: string): R[] {
  const x = prectiRadu(vstup);
  if (x.some((c) => !c)) throw new ChybaRad('Tady napiš jen známé členy, bez otazníků.');
  return x as R[];
}
export function prectiJedno(vstup: string): R {
  const x = prectiClen(vstup);
  if (!x) throw new ChybaRad('Napiš číslo, třeba 100.');
  return x;
}

export type ZadaniRad =
  /** další členy, např. {{ typ: 'dalsi', rada: '1, 4, 9, 16', pocet: 2 }} */
  | { typ: 'dalsi'; rada: string; pocet?: number }
  /** chybějící členy (otazník), např. {{ typ: 'chybi', rada: '3, 6, ?, 18, 27' }} */
  | { typ: 'chybi'; rada: string }
  /** který člen do řady nepatří */
  | { typ: 'vetrelec'; rada: string }
  /** výraz pro n-tý člen */
  | { typ: 'vyraz'; rada: string }
  /** daleký člen řady zadané prvními členy */
  | { typ: 'daleky'; rada: string; n: number }
  /** první členy podle výrazu */
  | { typ: 'cleny'; vyraz: string; pocet?: number }
  /** jeden člen podle výrazu */
  | { typ: 'clen'; vyraz: string; n: number }
  /** řada podle pravidla „předchozí · krat + plus“ */
  | { typ: 'pravidlo'; prvni: string; krat?: string; plus?: string; pocet?: number }
  /** patří číslo do řady dané výrazem? */
  | { typ: 'patri'; vyraz: string; cislo: string }
  /** co je na n-tém místě opakujícího se vzoru */
  | { typ: 'opakovani'; vzor: string[]; n: number }
  /** poslední číslice mocniny */
  | { typ: 'cislice'; zaklad: number; n: number }
  /** rostoucí obrazec: výraz, počet v n-tém obrázku, nebo pořadí obrázku s daným počtem */
  | { typ: 'obrazec'; druh: DruhObrazce; n?: number; pocet?: number; druha?: boolean }
  /** další počty v rostoucím obrazci bez výrazu */
  | { typ: 'obrazecRada'; druh: DruhObrazce; pocet?: number; druha?: boolean }
  /** kdy je v sadu stejně jabloní a jehličnanů */
  | { typ: 'stejne' };

/** Víc výpočtů v jednom kroku se na telefonu smí zalomit pod sebe. */
export const lamavy = <T extends ReseniZobrazeni>(x: T): T => ({ ...x, kroky: x.kroky.map((k) => (k.latex?.includes(' \\qquad ') ? { ...k, lamat: true } : k)) });

export function resRad(z: ZadaniRad): { r: ReseniRad; titulek: string[] } {
  const x = resRadu(z);
  return { ...x, r: lamavy(x.r) };
}

function resRadu(z: ZadaniRad): { r: ReseniRad; titulek: string[] } {
  const rt = (s: string) => radaText(prectiRadu(s));
  switch (z.typ) {
    case 'dalsi':
      return { r: dalsiPostup(prectiCelouRadu(z.rada), z.pocet ?? 2), titulek: [`další členy řady ${rt(z.rada)}`] };
    case 'chybi':
      return { r: chybiPostup(prectiRadu(z.rada)), titulek: [`co chybí v řadě ${rt(z.rada)}`] };
    case 'vetrelec':
      return { r: vetrelecPostup(prectiCelouRadu(z.rada)), titulek: [`vetřelec v řadě ${rt(z.rada)}`] };
    case 'vyraz':
      return { r: vyrazPostup(prectiCelouRadu(z.rada)), titulek: [`výraz pro n-tý člen řady ${rt(z.rada)}`] };
    case 'daleky':
      return { r: dalekyPostup(prectiCelouRadu(z.rada), z.n), titulek: [`${z.n}. člen řady ${rt(z.rada)}`] };
    case 'cleny':
      return { r: clenyPostup(z.vyraz, z.pocet ?? 5), titulek: ['řada, jejíž n-tý člen je ', texV(prectiVyraz(z.vyraz))] };
    case 'clen':
      return { r: clenPostup(z.vyraz, z.n), titulek: [`${z.n}. člen řady `, texV(prectiVyraz(z.vyraz))] };
    case 'pravidlo': {
      const a = prectiJedno(z.krat || '1');
      const b = prectiJedno(z.plus || '0');
      const x = prectiJedno(z.prvni);
      const casti = [rovnaR(a, JEDNA) ? '' : kratRozkaz(a), b.c === 0n ? '' : `${zaporne(b) ? 'odečti' : 'přičti'} ${textR(absR(b))}`].filter(Boolean);
      return { r: podlePravidlaPostup(x, a, b, z.pocet ?? 5), titulek: [`řada začíná číslem ${textR(x)}, pravidlo: ${casti.join(' a ') || 'opiš předchozí člen'}`] };
    }
    case 'patri':
      return { r: patriPostup(z.vyraz, prectiJedno(z.cislo)), titulek: [`patří číslo ${textR(prectiJedno(z.cislo))} do řady `, texV(prectiVyraz(z.vyraz)), '?'] };
    case 'opakovani':
      return { r: opakovaniPostup(z.vzor, z.n), titulek: [`co je na ${textR(r(z.n))}. místě?`] };
    case 'cislice':
      return { r: cislicePostup(z.zaklad, z.n), titulek: ['poslední číslice čísla ', `${z.zaklad}^{${z.n}}`] };
    case 'obrazec': {
      const co = z.druha ? OBRAZCE[z.druh].druha!.co : OBRAZCE[z.druh].co;
      return { r: obrazecPostup(z.druh, z), titulek: [z.pocet ? `kolikátý obrázek má ${z.pocet} ${tvarSlova(co, z.pocet)}?` : z.n ? `kolik ${co[2]} má ${z.n}. obrázek?` : `výraz pro počet ${co[2]} v n-tém obrázku`] };
    }
    case 'obrazecRada': {
      const co = z.druha ? OBRAZCE[z.druh].druha!.co : OBRAZCE[z.druh].co;
      return { r: obrazecRadaPostup(z.druh, 3, z.pocet ?? 2, z.druha), titulek: [`kolik ${co[2]} bude v dalších obrázcích?`] };
    }
    case 'stejne':
      return { r: stejnePostup(), titulek: ['kdy je jabloní a jehličnanů stejně?'] };
  }
}

export { ChybaV };
