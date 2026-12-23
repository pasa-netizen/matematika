// Vytýkání a vzorce (téma 2.51): rozklad mnohočlenu na součin vytýkáním (čísla, jednočlenu, závorky,
// postupné vytýkání), vzorce (a ± b)² = a² ± 2ab + b² a (a + b)(a − b) = a² − b², rozklad podle nich
// a jejich kombinace, počítání zpaměti pomocí vytýkání a vzorců. Každá úprava má postup po krocích;
// mnohočleny se počítají přesně knihovnou mnohočlenů (téma 2.50), takže postup, kalkulačka i kontrola
// odpovědi dávají vždy totéž.
//
// Pojmy, postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-017: Na cestě „Upraví mocninné výrazy i mnohočleny například
//     rozkladem a vytýkáním pomocí vizualizace.“, Splněno „Rozkládá lineární a mocninné výrazy na součin
//     vytýkáním.“ Vzorce (a ± b)², a² − b² nový RVP výslovně nemá, osnova je vede jako rozšíření (⊕).
//   - L. Konrádová, Výrazy s proměnnou za pomoci algebraických dlaždic, DP PedF UK 2020 (vedoucí
//     N. Vondrová), s. 44–46: „Rozkladem mnohočlenu na součin rozumíme vyjádření daného mnohočlenu jako
//     součinu jednodušších mnohočlenů.“, „Vytýkání je hledání činitelů společných všem členům mnohočlenu.“;
//     dlaždice do obdélníku: 2x² + 6x = 2x(x + 3); do čtverce: x² + 2x + 1 = (x + 1)(x + 1),
//     x² − 4 = (x + 2)(x − 2); podle Odvárka a Kadlečka 4a + 8b = 4 · (a + 2b),
//     ab + ac + bc + b² = (a + b) · (b + c); chyba podle Hejného (4 + b)² = 4² + b²; plán hodin:
//     4x − 8 = 4 · (… − …), 3x² + 5x = x · (… + …), vytýkání závorky (m − n)r − (m − n)s,
//     b(2y − 3) − 5(3 − 2y); (5 + z)(z − 5) = (z + 5)(z − 5); u (a + b)² žáci „neumocnili celý člen,
//     ale jen proměnnou“; rozklad trojčlenu: krajní členy „odmocnili a pak provedli kontrolu, jestli
//     prostřední člen mnohočlenu odpovídá“.
//   - G. Kuchaříková, Výuka algebraických výrazů pomocí algebraických dlaždic, DP PedF UK 2022
//     (vedoucí N. Vondrová), s. 81–98: (x + 2)² ≠ x² + 2², žák počítal 12² jako 10² + 2² = 104;
//     dlaždice A², B², AB do čtverce; vytýkání jako opak roznásobení se zkouškou roznásobením:
//     3X + 9, 4X + 2 = 2(2X + 1), 6 − 3X, X² + X = X(X + 1), X − X², −2X² − 2X; záměna X² a 2X.
//   - V. Bílek, Žákovské obtíže a chyby při úpravách algebraických výrazů, DP PedF UK 2014 (vedoucí
//     N. Vondrová): učebnice připodobňují rozklad mnohočlenu k rozkladu čísla na prvočinitele, hledají
//     největší společný činitel a radí, „že nejvhodnější je vytýkat vše, co se dá“.
//   - J. Vyhlídalová, Rozklad výrazů na součin I a II, SOŠ Litovel 2013 (podle E. Caldy a sbírky
//     M. Hudcové, L. Kubičíkové): vytýkání, „když všechny členy výrazu jsou násobkem stejného činitele“,
//     „Vytýkáme-li před závorku celý člen výrazu, zůstane po něm číslo 1!!“: x²y + xy − xy² =
//     xy(x + 1 − y), 25y³ − 10y² = 5y²(5y − 2), −6r²s² − 15r²s − 9rs² + 21rs = −3rs(2rs + 5r + 3s − 7);
//     35 · 101 − 35 = 3 500; postupné vytýkání rs − 6r + 24 − 4s = (s − 6)(r − 4); vzorce:
//     x² + 10x + 25 = (x + 5)², 64 − 16y + y² = (8 − y)², −a² + 6a − 9 = −(a − 3)², 64c² − 8c + 1
//     „nelze rozložit“, 1 − z² = (1 − z)(1 + z), 25 + z² „nelze rozložit!“, x⁴ − y⁴.
//   - ZŠ Jihlava, Matematika 8.A, Úpravy mnohočlenů na součin (2020): x(m + n) − y(m + n) =
//     (m + n) · (x − y), a − y + x(a − y) = (a − y) · (1 + x), ax + ay + 3x + 3y = (x + y) · (a + 3),
//     9x² + 12x + 4 = (3x + 2)², ale 9x² + 6x + 4 „NEJDE“, 4a² − 25b² = (2a + 5b) · (2a − 5b).
//   - VŠCHT Praha, Připrav se – Matematika, Úpravy výrazů: mnohočleny: 16(d − c)² − (c − d)² =
//     15(d − c)², a⁸ − b⁸ = (a⁴ + b⁴)(a² + b²)(a + b)(a − b).
//   - ČVUT, Vybrané vzorce ze středoškolské matematiky: (a + b)² = a² + 2ab + b²,
//     (a − b)² = a² − 2ab + b², a² − b² = (a − b)(a + b).
//   - Wikipedie (en), Difference of two squares: a² − b² = (a + b)(a − b), důkaz rozstřižením čtverce;
//     Algebra tile: x² + 3x + 2 jako obdélník se stranami x + 1 a x + 2.
// Výsledky testy porovnávají s příklady ze zdrojů (rozklad.test.ts).

import { zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, promenne, texV, type UzelV } from './vyrazy.ts';
import {
  castClenu,
  ChybaM,
  cinitele,
  clenUzel,
  klic,
  krat1,
  mn,
  mnZUzlu,
  normuj,
  obsahujeSoucet,
  opacnyMn,
  prectiMn,
  rovnaMn,
  rozloz,
  slozSoucet,
  texClen,
  texMn,
  upravPostup,
  type ChybaOdpovedi,
  type Clen,
  type Mn,
} from './mnohocleny.ts';
import type { ReseniZobrazeni } from './priklad.ts';

const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Čísla a jednočleny

const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : Math.abs(a));
const JEDNA: Clen = { k: zl(1), e: {} };
const MINUS_JEDNA: Clen = { k: zl(-1), e: {} };
const jeJedna = (c: Clen) => c.k.c === 1 && c.k.j === 1 && !Object.keys(c.e).length;
const jeMinusJedna = (c: Clen) => c.k.c === -1 && c.k.j === 1 && !Object.keys(c.e).length;
const neg = (c: Clen): Clen => ({ k: zl(-c.k.c, c.k.j), e: c.e });
const abs = (c: Clen): Clen => ({ k: zl(Math.abs(c.k.c), c.k.j), e: c.e });
const stejne = (a: Clen, b: Clen) => klic(a.e) === klic(b.e) && a.k.c * b.k.j === b.k.c * a.k.j;
const jeCislo = (c: Clen) => !Object.keys(c.e).length;

/** Podíl jednočlenů, který je zase jednočlen (koeficienty i mocnitele beze zbytku). */
function podil(a: Clen, d: Clen): Clen {
  const e = { ...a.e };
  for (const [v, n] of Object.entries(d.e)) {
    const r = (e[v] ?? 0) - n;
    if (r < 0) throw new ChybaM('Podíl není jednočlen.');
    if (r) e[v] = r;
    else delete e[v];
  }
  return { k: zkrat(zl(a.k.c * d.k.j * Math.sign(d.k.c), a.k.j * Math.abs(d.k.c))), e };
}

/** Celočíselná odmocnina, nebo null. */
function odmocninaCisla(n: number): number | null {
  if (n < 0) return null;
  const r = Math.round(Math.sqrt(n));
  return r * r === n ? r : null;
}

/** Jednočlen A s kladným koeficientem, pro který A² = c; null, když c není druhá mocnina jednočlenu. */
export function odmocnina(c: Clen): Clen | null {
  if (c.k.c <= 0) return null;
  const a = odmocninaCisla(c.k.c);
  const b = odmocninaCisla(c.k.j);
  if (a === null || b === null) return null;
  const e: Record<string, number> = {};
  for (const [v, n] of Object.entries(c.e)) {
    if (n % 2) return null;
    e[v] = n / 2;
  }
  return { k: zl(a, b), e };
}

/** Největší společný činitel členů: NSD koeficientů a proměnné, které jsou ve všech členech, s nejnižším mocnitelem. */
export function nejvetsiSpolecny(cl: Clen[]): { g: number; e: Record<string, number> } | null {
  if (cl.some((c) => c.k.j !== 1)) return null;
  const g = cl.reduce((s, c) => nsd(s, c.k.c), 0);
  const e: Record<string, number> = {};
  for (const v of Object.keys(cl[0].e)) {
    if (cl.every((c) => c.e[v])) e[v] = Math.min(...cl.map((c) => c.e[v]));
  }
  return { g, e };
}

// ---------------------------------------------------------------------------
// Zápis

/** Součet členů v daném pořadí (ne seřazený). */
export const texCl = (cl: Clen[]) => (cl.length ? texV(slozSoucet(cl.map(castClenu))) : '0');

/** Součet hotových kousků LaTeXu se znaménky: „x^{2} + 2 \cdot x \cdot 5 + 5^{2}“. */
function texSouctu(casti: { zn: number; t: string }[]): string {
  return casti.map((c, i) => (i === 0 ? (c.zn < 0 ? `-${c.t}` : c.t) : `${c.zn < 0 ? ' - ' : ' + '}${c.t}`)).join('');
}

/** Druhá mocnina jednočlenu zapsaná jako mocnina: 5², x², (3m)², (x²)². */
export function texNaDruhou(a: Clen): string {
  const t = texClen(a);
  if (jeCislo(a) && a.k.j === 1 && a.k.c > 0) return `${t}^{2}`;
  const vs = Object.keys(a.e);
  if (vs.length === 1 && a.e[vs[0]] === 1 && a.k.c === 1 && a.k.j === 1) return `${t}^{2}`;
  return `(${t})^{2}`;
}

/** Člen a² jako druhá mocnina: „25 = 5^{2}“, „9m^{2} = (3m)^{2}“, u x² jen „x^{2}“. */
function jakoCtverec(a: Clen): string {
  const c = texClen(krat1(a, a));
  const s = texNaDruhou(a);
  return c === s ? s : `${c} = ${s}`;
}

/** Činitel v součinu „2 · a · b“: záporný do závorky. */
const cinitelTex = (a: Clen) => (a.k.c < 0 ? `(${texClen(a)})` : texClen(a));

/** Číslo s mezerami po trojicích: 3\,500. */
export function texN(n: number): string {
  const s = String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return n < 0 ? `-${s}` : s;
}

// ---------------------------------------------------------------------------
// Součin: jednočlen krát závorky

interface Zavorka {
  cl: Clen[];
  n: number;
}
/** Výraz ve tvaru součinu: jednočlen k krát závorky. Jediná závorka s k = 1 a n = 1 je jen mnohočlen. */
export interface Soucin {
  k: Clen;
  f: Zavorka[];
}

const holy = (S: Soucin) => S.f.length === 1 && S.f[0].n === 1 && jeJedna(S.k);

/** Zápis součinu; prepis nahradí zápis i-té závorky (bez závorek kolem). */
export function texSoucin(S: Soucin, prepis: Record<number, string> = {}): string {
  if (holy(S)) return prepis[0] ?? texCl(S.f[0].cl);
  const pred = jeJedna(S.k) ? '' : jeMinusJedna(S.k) ? '-' : texClen(S.k);
  if (!S.f.length) return texClen(S.k);
  return pred + S.f.map((z, i) => `(${prepis[i] ?? texCl(z.cl)})${z.n > 1 ? `^{${z.n}}` : ''}`).join('');
}

export const mnSoucinu = (S: Soucin): Mn => mn(texSoucin(S).replace(/\\cdot/g, '*'));

const kopie = (S: Soucin): Soucin => ({ k: S.k, f: S.f.map((z) => ({ cl: [...z.cl], n: z.n })) });

// ---------------------------------------------------------------------------
// Jednotlivé kroky rozkladu

interface Vytknuti {
  D: Clen;
  q: Clen[];
  /** popis společného činitele: NSD a proměnné */
  hledani: string;
}

/**
 * Vytknutí největšího společného činitele. Když je první člen záporný, vytkne se i minus
 * (−3rs(2rs + 5r + …)); samotné −1 jen tehdy, když jsou záporné všechny členy.
 */
function vytknuti(cl: Clen[]): Vytknuti | null {
  if (cl.length < 2) return null;
  const s = nejvetsiSpolecny(cl);
  if (!s) return null;
  const vsechnyZaporne = cl.every((c) => c.k.c < 0);
  const netrivialni = s.g > 1 || Object.keys(s.e).length > 0;
  if (!netrivialni && !vsechnyZaporne) return null;
  const minus = cl[0].k.c < 0;
  const D: Clen = { k: zl(minus ? -s.g : s.g), e: s.e };
  const q = cl.map((c) => podil(c, D));
  const casti: string[] = [];
  const koef = cl.map((c) => Math.abs(c.k.c));
  if (s.g > 1) casti.push(`největší společný dělitel koeficientů je ${$(`\\text{NSD}(${koef.join(', ')}) = ${s.g}`)}`);
  else if (netrivialni) casti.push('koeficienty nemají společného dělitele většího než 1');
  const vs = [...new Set(cl.flatMap((c) => Object.keys(c.e)))].sort();
  const ve = vs.filter((v) => s.e[v]);
  const neni = vs.filter((v) => !s.e[v]);
  for (const v of ve) {
    const m = s.e[v];
    casti.push(`proměnná ${$(v)} je ve všech členech, nejnižší mocnina je ${$(m === 1 ? v : `${v}^{${m}}`)}`);
  }
  if (neni.length && netrivialni) casti.push(`${neni.length === 1 ? 'proměnná' : 'proměnné'} ${neni.map((v) => $(v)).join(' a ')} ${neni.length === 1 ? 'není' : 'nejsou'} ve všech členech`);
  let hledani = casti.length ? `${casti[0].charAt(0).toUpperCase()}${casti[0].slice(1)}${casti.length > 1 ? `, ${casti.slice(1).join(', ')}` : ''}.` : '';
  if (!netrivialni) hledani = 'Všechny členy jsou záporné. Vytkni ${-1}$, v závorce pak budou kladné.'.replace('${-1}', '−1');
  else if (minus) hledani += ' První člen je záporný, a tak vytkni i minus.';
  return { D, q, hledani };
}

interface RozdilCtvercu {
  A: Clen;
  B: Clen;
  /** pořadí v zápisu: je kladný člen první? */
  kladnyPrvni: boolean;
}

/** Dvojčlen a² − b² (v jakémkoli pořadí). */
export function rozdilCtvercu(cl: Clen[]): RozdilCtvercu | null {
  if (cl.length !== 2) return null;
  const [p, q] = cl;
  if (Math.sign(p.k.c) === Math.sign(q.k.c)) return null;
  const kl = p.k.c > 0 ? p : q;
  const za = p.k.c > 0 ? q : p;
  const A = odmocnina(kl);
  const B = odmocnina(neg(za));
  return A && B ? { A, B, kladnyPrvni: p.k.c > 0 } : null;
}

interface CtverecDvojclenu {
  A: Clen;
  B: Clen;
  plus: boolean;
  /** indexy členů a², prostředního a b² v zápisu */
  i: number;
  m: number;
  j: number;
}

/** Trojčlen a² ± 2ab + b² s kladnými druhými mocninami; nesoulad: druhé mocniny tam jsou, prostřední člen nesedí. */
export function ctverecDvojclenu(cl: Clen[]): { ok: CtverecDvojclenu } | { nesedi: { A: Clen; B: Clen; m: number; ocek: Clen } } | null {
  if (cl.length !== 3) return null;
  let nesedi: { A: Clen; B: Clen; m: number; ocek: Clen } | null = null;
  for (const m of [1, 0, 2]) {
    const [i, j] = [0, 1, 2].filter((x) => x !== m);
    const A = odmocnina(cl[i]);
    const B = odmocnina(cl[j]);
    if (!A || !B) continue;
    const dva = krat1(krat1({ k: zl(2), e: {} }, A), B);
    if (stejne(dva, abs(cl[m]))) return { ok: { A, B, plus: cl[m].k.c > 0, i, m, j } };
    nesedi ??= { A, B, m, ocek: dva };
  }
  return nesedi ? { nesedi } : null;
}

interface Postupne {
  poradi: number[];
  D1: Clen;
  D2: Clen;
  B: Clen[];
}

/** Postupné vytýkání čtyřčlenu: dvě dvojice se stejnou závorkou. */
export function postupne(cl: Clen[]): Postupne | null {
  if (cl.length !== 4) return null;
  for (const poradi of [
    [0, 1, 2, 3],
    [0, 2, 1, 3],
    [0, 3, 1, 2],
  ]) {
    const p = [cl[poradi[0]], cl[poradi[1]]];
    const q = [cl[poradi[2]], cl[poradi[3]]];
    const v1 = vytknuti(p);
    const v2 = vytknuti(q);
    if (!v1 && !v2) continue;
    const D1 = v1?.D ?? JEDNA;
    let D2 = v2?.D ?? JEDNA;
    const B1 = v1?.q ?? p;
    const B2 = v2?.q ?? q;
    const n1 = normuj(B1);
    const n2 = normuj(B2);
    if (!rovnaMn(n1, n2)) {
      if (!rovnaMn(opacnyMn(n1), n2)) continue;
      D2 = neg(D2);
    }
    return { poradi, D1, D2, B: B1 };
  }
  return null;
}

// ---------------------------------------------------------------------------
// Rozklad krok za krokem

export interface VolbyRozkladu {
  /** rozkládat i podle vzorců (a ± b)², a² − b² */
  vzorce?: boolean;
  /** postupné vytýkání čtyřčlenu */
  postupne?: boolean;
  /** zkouška roznásobením na konci */
  zkouska?: boolean;
}

export interface ReseniR extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek v LaTeXu (součin, nebo mnohočlen u vzorců) */
  vysTex: string;
  /** výsledek jako text, který se dá zase přečíst */
  vysText: string;
  /** hodnota výrazu jako mnohočlen */
  vysl: Mn;
  /** výraz rozložit nejde */
  nelze?: boolean;
}

const VZOREC_ROZDIL = '$a^2 - b^2 = (a + b)(a - b)$';
const VZOREC_PLUS = '$a^2 + 2ab + b^2 = (a + b)^2$';
const VZOREC_MINUS = '$a^2 - 2ab + b^2 = (a - b)^2$';

/**
 * Když jsou ve výrazu písmena a nebo b, píše se vzorec velkými písmeny A, B, aby se nepletl se zadáním
 * (Kuchaříková 2022 z téhož důvodu volila dlaždice A², B², AB).
 */
const velka = (pr: string[]) => pr.includes('a') || pr.includes('b');
const vz = (vzorec: string, v: boolean) => (v ? vzorec.replace(/[ab]/g, (m) => m.toUpperCase()) : vzorec);
/** „pro a = 3x a b = 2“ */
const proAB = (A: Clen, B: Clen, v: boolean) => `pro ${$(`${v ? 'A' : 'a'} = ${texClen(A)}`)} a ${$(`${v ? 'B' : 'b'} = ${texClen(B)}`)}`;
const promenneS = (S: Soucin) => [...new Set([...Object.keys(S.k.e), ...S.f.flatMap((z) => z.cl.flatMap((c) => Object.keys(c.e)))])];

/** Jeden krok rozkladu některé závorky součinu; null, když už nic nejde. */
function dalsiKrok(S: Soucin, volby: VolbyRozkladu, kroky: Krok[]): Soucin | null {
  const pred = texSoucin(S);
  const top = holy(S);
  const V = velka(promenneS(S));
  for (let i = 0; i < S.f.length; i++) {
    const z = S.f[i];
    const kde = top ? '' : ` v závorce ${$(`(${texCl(z.cl)})`)}`;
    // 1. vytknutí
    const v = vytknuti(z.cl);
    if (v) {
      const N = kopie(S);
      let Dn = v.D;
      for (let j = 1; j < z.n; j++) Dn = krat1(Dn, v.D);
      N.k = krat1(S.k, Dn);
      N.f[i] = { cl: v.q, n: z.n };
      // znaménko: vytknuté −1 se spojí s předchozím
      if (top) {
        kroky.push({ popis: `Hledej, co mají všechny členy společné. ${v.hledani} Společný činitel je ${$(texClen(v.D))}.` });
        const deleni = z.cl.map((c, j) => `${texClen(c)} : ${cinitelTex(v.D)} = ${texClen(v.q[j])}`);
        const rozpis = texSouctu(z.cl.map((c) => ({ zn: c.k.c, t: `${texClen(abs(v.D))} \\cdot ${texClen(abs(podil(c, v.D)))}` })));
        const jedna = v.q.some((c) => jeJedna(c) || jeMinusJedna(c));
        kroky.push({
          popis: `Každý člen vyděl společným činitelem: ${deleni.map((t) => $(t)).join(', ')}. Každý člen je tak součinem ${$(texClen(v.D))} a podílu.${jedna ? ' Když vytýkáš celý člen, zůstane po něm v závorce 1.' : ''}`,
          latex: `${pred} = ${rozpis}`,
        });
        kroky.push({ popis: `Vytkni ${$(texClen(v.D))} před závorku. V závorce zůstanou podíly, i se znaménky:`, latex: `${rozpis} = ${texSoucin(N)}` });
      } else {
        kroky.push({ popis: `${v.D.k.c < 0 && !Object.keys(v.D.e).length && Math.abs(v.D.k.c) === 1 ? `Všechny členy${kde} jsou záporné: vytkni ${$('-1')}.` : `Ze závorky ${$(`(${texCl(z.cl)})`)} jde ještě vytknout ${$(texClen(v.D))}.`} ${v.hledani.startsWith('Všechny') ? '' : v.hledani}`.trim(), latex: `${pred} = ${texSoucin(N)}` });
      }
      return N;
    }
    if (volby.vzorce) {
      // 2. rozdíl druhých mocnin
      const r = rozdilCtvercu(z.cl);
      if (r) {
        const N = kopie(S);
        N.f.splice(i, 1, { cl: [r.A, r.B], n: z.n }, { cl: [r.A, neg(r.B)], n: z.n });
        const mez = texSouctu(r.kladnyPrvni ? [{ zn: 1, t: texNaDruhou(r.A) }, { zn: -1, t: texNaDruhou(r.B) }] : [{ zn: -1, t: texNaDruhou(r.B) }, { zn: 1, t: texNaDruhou(r.A) }]);
        kroky.push({
          popis: `${top ? 'Dvojčlen' : `Závorka ${$(`(${texCl(z.cl)})`)}`} je rozdíl druhých mocnin: ${$(jakoCtverec(r.A))} a ${$(jakoCtverec(r.B))}. Rozlož ${top ? 'ho' : 'ji'} podle vzorce ${vz(VZOREC_ROZDIL, V)} ${proAB(r.A, r.B, V)}:`,
          latex: texSoucin(S, { [i]: mez }) === pred ? `${pred} = ${texSoucin(N)}` : `${pred} = ${texSoucin(S, { [i]: mez })} = ${texSoucin(N)}`,
        });
        return N;
      }
      // 3. druhá mocnina dvojčlenu
      const c = ctverecDvojclenu(z.cl);
      if (c && 'ok' in c) {
        const { A, B, plus, i: ia, m, j } = c.ok;
        const N = kopie(S);
        N.f[i] = { cl: [A, plus ? B : neg(B)], n: 2 * z.n };
        const mez = texSouctu(
          z.cl.map((_, x) => (x === ia ? { zn: 1, t: texNaDruhou(A) } : x === j ? { zn: 1, t: texNaDruhou(B) } : { zn: plus ? 1 : -1, t: `2 \\cdot ${cinitelTex(A)} \\cdot ${cinitelTex(B)}` })),
        );
        const dva = krat1(krat1({ k: zl(2), e: {} }, A), B);
        kroky.push({
          popis: `${top ? 'V trojčlenu' : `V závorce ${$(`(${texCl(z.cl)})`)}`} jsou dva členy druhé mocniny: ${$(jakoCtverec(A))} a ${$(jakoCtverec(B))}. Zkontroluj prostřední člen: ${$(`2 \\cdot ${cinitelTex(A)} \\cdot ${cinitelTex(B)} = ${texClen(dva)}`)}. Sedí, a tak jde o vzorec ${vz(plus ? VZOREC_PLUS : VZOREC_MINUS, V)} ${proAB(A, B, V)}:`,
          latex: `${pred} = ${texSoucin(S, { [i]: mez })} = ${texSoucin(N)}`,
        });
        void m;
        return N;
      }
      // druhé mocniny se zápornými znaménky: nejdřív −1
      if (z.cl.length === 3 && z.cl.filter((x) => x.k.c < 0).length >= 2) {
        const opacne = z.cl.map(neg);
        const c2 = ctverecDvojclenu(opacne);
        if (c2 && 'ok' in c2) {
          const N = kopie(S);
          N.k = z.n % 2 ? neg(S.k) : S.k;
          N.f[i] = { cl: opacne, n: z.n };
          kroky.push({ popis: `Druhé mocniny${kde} mají znaménko minus. Vytkni nejdřív ${$('-1')}, v závorce se změní všechna znaménka:`, latex: `${pred} = ${texSoucin(N)}` });
          return N;
        }
      }
    }
    // 4. postupné vytýkání
    if (volby.postupne && z.cl.length === 4) {
      const p = postupne(z.cl);
      if (p) {
        const prerovnane = p.poradi.map((x) => z.cl[x]);
        const zaSebou = p.poradi.join() === '0,1,2,3';
        if (!zaSebou) {
          kroky.push({ popis: 'Přeskup členy tak, aby vedle sebe byly dvojice, které mají společného činitele. Každý člen přesouvej i se znaménkem:', latex: `${pred} = ${texSoucin(S, { [i]: texCl(prerovnane) })}` });
        }
        const clenDvojice = (D: Clen, zn: number) => ({ zn, t: `${jeJedna(abs(D)) ? '' : texClen(abs(D))}(${texCl(p.B)})` });
        const dvojice = texSouctu([clenDvojice(p.D1, p.D1.k.c), clenDvojice(p.D2, p.D2.k.c)]);
        const N = kopie(S);
        N.f.splice(i, 1, { cl: p.B, n: z.n }, { cl: [p.D1, p.D2], n: z.n });
        const zPrvni = jeJedna(p.D1) ? 'První dvojice už je závorka (vytkni z ní 1)' : `Z první dvojice vytkni ${$(texClen(p.D1))}`;
        const zDruhe = jeJedna(p.D2) ? 'druhá dvojice už je závorka (vytkni z ní 1)' : `z druhé ${$(texClen(p.D2))}`;
        kroky.push({
          popis: `${zPrvni}, ${zDruhe}${p.D2.k.c < 0 ? ', i se znaménkem minus, aby v obou závorkách zůstalo totéž' : ''}:`,
          latex: `${texSoucin(S, { [i]: texCl(prerovnane) })} = ${top ? dvojice : texSoucin(S, { [i]: dvojice })}`,
        });
        kroky.push({ popis: `Oba členy mají společného činitele, závorku ${$(`(${texCl(p.B)})`)}. Vytkni ji:`, latex: `${top ? dvojice : texSoucin(S, { [i]: dvojice })} = ${texSoucin(N)}` });
        return N;
      }
    }
  }
  // stejné závorky jako mocnina
  for (let i = 0; i < S.f.length; i++) {
    for (let j = i + 1; j < S.f.length; j++) {
      if (rovnaMn(normuj(S.f[i].cl), normuj(S.f[j].cl)) && texCl(S.f[i].cl) === texCl(S.f[j].cl)) {
        const N = kopie(S);
        N.f[i] = { cl: S.f[i].cl, n: S.f[i].n + S.f[j].n };
        N.f.splice(j, 1);
        kroky.push({ popis: 'Stejné závorky zapiš jako mocninu:', latex: `${pred} = ${texSoucin(N)}` });
        return N;
      }
    }
  }
  return null;
}

/** Proč výraz rozložit nejde (vysvětlení pro kalkulačku a úlohy „nelze“). */
function procNelze(cl: Clen[], volby: VolbyRozkladu): string {
  const vety = ['Členy nemají žádného společného činitele kromě 1, a tak vytknout nejde.'];
  if (volby.vzorce) {
    if (cl.length === 2) {
      const [p, q] = cl;
      if (p.k.c > 0 && q.k.c > 0 && odmocnina(p) && odmocnina(q)) vety.push(`Je to součet druhých mocnin ${$(`${texNaDruhou(odmocnina(p)!)} + ${texNaDruhou(odmocnina(q)!)}`)}. Pro součet žádný vzorec není, rozložit se dá jen rozdíl ${$('a^2 - b^2')}.`);
      else vety.push('Není to rozdíl druhých mocnin: oba členy by musely být druhé mocniny a mezi nimi minus.');
    } else if (cl.length === 3) {
      const c = ctverecDvojclenu(cl);
      if (c && 'nesedi' in c) {
        const { A, B, m, ocek } = c.nesedi;
        vety.push(`Krajní členy jsou druhé mocniny ${$(texNaDruhou(A))} a ${$(texNaDruhou(B))}, ale prostřední člen by musel být ${$(`2 \\cdot ${cinitelTex(A)} \\cdot ${cinitelTex(B)} = ${texClen(ocek)}`)}, a on je ${$(texClen(abs(cl[m])))}. Podle vzorce to nejde.`);
      } else vety.push('Trojčlen nemá dva členy, které by byly druhé mocniny, a tak to není vzorec $(a \\pm b)^2$.');
    }
  }
  return vety.join(' ');
}

/** Členy mnohočlenu v pořadí zápisu (podobné členy sečtené na místě prvního z nich). */
function clenyVPoradi(u: UzelV): Clen[] {
  const cl = rozloz(u).map((c) => {
    if (obsahujeSoucet(c.u)) throw new ChybaM('Zápis obsahuje závorku.');
    const m = mnZUzlu(c.u)[0] ?? { k: zl(0), e: {} };
    return c.zn < 0 ? neg(m) : m;
  });
  const out: Clen[] = [];
  for (const c of cl) {
    const x = out.findIndex((d) => klic(d.e) === klic(c.e));
    if (x >= 0) out[x] = normuj([out[x], c])[0] ?? { k: zl(0), e: out[x].e };
    else out.push(c);
  }
  return out.filter((c) => c.k.c !== 0);
}

/** Vytknutí společné závorky ze zápisu: x(m + n) − y(m + n), a − y + x(a − y), b(2y − 3) − 5(3 − 2y). */
function zavorkaPostup(u0: UzelV, kroky: Krok[]): Soucin | null {
  const cs = rozloz(u0);
  if (cs.length < 2) return null;
  interface Info {
    zn: 1 | -1;
    zav: { cl: Clen[]; m: Mn; n: number; t: string }[];
    zbytek: UzelV[];
    u: UzelV;
  }
  const info: Info[] = [];
  for (const c of cs) {
    const zav: Info['zav'] = [];
    const zbytek: UzelV[] = [];
    for (const f of cinitele(c.u)) {
      if (f.t === 'z' && obsahujeSoucet(f.v)) zav.push({ cl: clenyVPoradi(f.v), m: mnZUzlu(f.v), n: 1, t: texV(f.v) });
      else if (f.t === 'pow' && f.a.t === 'z' && obsahujeSoucet(f.a.v)) zav.push({ cl: clenyVPoradi(f.a.v), m: mnZUzlu(f.a.v), n: f.n, t: texV(f.a.v) });
      else if (obsahujeSoucet(f)) return null;
      else zbytek.push(f);
    }
    info.push({ zn: c.zn, zav, zbytek, u: c.u });
  }
  const prvni = info.find((x) => x.zav.length);
  if (!prvni) return null;
  for (const kand of prvni.zav) {
    const B = kand.cl;
    const Bm = kand.m;
    const n = kand.n;
    const koef: ({ c: Clen; t: string; opacna?: string } | null)[] = [];
    const volne: Clen[] = [];
    let ok = true;
    for (const x of info) {
      const idx = x.zav.findIndex((z) => z.n === n && (rovnaMn(z.m, Bm) || rovnaMn(z.m, opacnyMn(Bm))));
      if (idx < 0) {
        if (x.zav.length) {
          ok = false;
          break;
        }
        const m = mnZUzlu(x.u)[0];
        if (!m) continue;
        volne.push(x.zn < 0 ? neg(m) : m);
        koef.push(null);
        continue;
      }
      if (x.zav.length > 1) {
        ok = false;
        break;
      }
      const zb = x.zbytek.length ? mnZUzlu(x.zbytek.reduce((a, b) => ({ t: 'o', op: '·', a, b, impl: true }) as UzelV)) : [JEDNA];
      let c: Clen = zb[0] ?? { k: zl(0), e: {} };
      if (x.zn < 0) c = neg(c);
      const z = x.zav[idx];
      const opacna = !rovnaMn(z.m, Bm);
      if (opacna && n % 2) c = neg(c);
      koef.push({ c, t: x.zbytek.length ? texV(x.zbytek.reduce((a, b) => ({ t: 'o', op: '·', a, b, impl: true }) as UzelV)) : '', opacna: opacna ? z.t : undefined });
    }
    if (!ok || koef.filter(Boolean).length < 1) continue;
    // volné členy musí dát dohromady r-násobek závorky
    let r: Clen | null = null;
    if (volne.length) {
      if (n !== 1) continue;
      const L = normuj(volne);
      if (L.length !== Bm.length || !L.length) continue;
      const pomer = zkrat(zl(L[0].k.c * Bm[0].k.j, L[0].k.j * Bm[0].k.c));
      if (!L.every((c, i) => klic(c.e) === klic(Bm[i].e) && c.k.c * Bm[i].k.j * pomer.j === Bm[i].k.c * c.k.j * pomer.c)) continue;
      r = { k: pomer, e: {} };
    }
    if (koef.filter(Boolean).length + (r ? 1 : 0) < 2) continue;
    const Bt = `(${texCl(B)})${n > 1 ? `^{${n}}` : ''}`;
    const zadani = texV(u0);
    // zápis, kde je všude stejná závorka B
    const prepsany = (): string => {
      const casti: { zn: number; t: string }[] = [];
      let volneHotove = false;
      for (const k of koef) {
        if (!k) {
          if (volneHotove) continue;
          volneHotove = true;
          casti.push({ zn: r!.k.c, t: `${texClen(abs(r!))} \\cdot ${Bt}` });
          continue;
        }
        const a = abs(k.c);
        casti.push({ zn: k.c.k.c, t: `${jeJedna(a) ? '' : k.t && !k.opacna ? k.t : texClen(a)}${Bt}` });
      }
      return texSouctu(casti);
    };
    let akt = zadani;
    if (r) {
      const vt = texCl(volne);
      const nove = prepsany();
      kroky.push({
        popis: `Členy ${$(vt)} dávají dohromady ${jeJedna(r) ? 'stejnou závorku' : `${$(texClen(r))}krát stejnou závorku`} ${$(`(${texCl(B)})`)}. Zapiš je jako ${$(`${texClen(r)} \\cdot (${texCl(B)})`)}, ať je závorka ve všech členech:`,
        latex: `${akt} = ${nove}`,
      });
      akt = nove;
    }
    const op = koef.find((k) => k?.opacna);
    if (op) {
      const nove = prepsany();
      kroky.push({
        popis:
          n % 2
            ? `Závorky ${$(`(${texCl(B)})`)} a ${$(`(${op.opacna})`)} jsou opačné: ${$(`${op.opacna} = -(${texCl(B)})`)}. Minus z opačné závorky přesuň před člen, změní se jeho znaménko:`
            : `Závorky ${$(`(${texCl(B)})`)} a ${$(`(${op.opacna})`)} jsou opačné, ale jsou na druhou: ${$(`(${op.opacna})^{${n}} = (${texCl(B)})^{${n}}`)}, protože ${$(`(-1)^{${n}} = 1`)}.`,
        latex: `${akt} = ${nove}`,
      });
      akt = nove;
    }
    const C: Clen[] = [];
    let volneHotove = false;
    for (const k of koef) {
      if (k) C.push(k.c);
      else if (!volneHotove) {
        volneHotove = true;
        C.push(r!);
      }
    }
    const S: Soucin = { k: JEDNA, f: [{ cl: B, n }, { cl: C, n: 1 }] };
    kroky.push({ popis: `Všechny členy mají společného činitele, závorku ${$(Bt)}. Vytkni ji před závorku. Do druhé závorky napiš, čím je násobená v jednotlivých členech:`, latex: `${akt} = ${texSoucin(S)}` });
    // podobné členy ve druhé závorce
    const Cn = normuj(C);
    if (Cn.length < C.length) {
      const N: Soucin = Cn.length === 1 ? { k: Cn[0], f: [{ cl: B, n }] } : Cn.length === 0 ? { k: { k: zl(0), e: {} }, f: [] } : { k: JEDNA, f: [{ cl: B, n }, { cl: Cn, n: 1 }] };
      kroky.push({ popis: 'Ve druhé závorce sečti podobné členy:', latex: `${texSoucin(S)} = ${texSoucin(N)}` });
      return N;
    }
    return S;
  }
  return null;
}

/**
 * Rozklad na součin: vytknutí společné závorky, vytknutí společného činitele, vzorce a postupné
 * vytýkání, dokud jde něco rozložit. Každý krok je zapsaný celým výrazem.
 */
export function rozlozPostup(zapis: string, volby: VolbyRozkladu = {}): ReseniR {
  const u0 = prectiMn(zapis);
  const vysl = mnZUzlu(u0);
  const zadaniTex = texV(u0);
  const kroky: Krok[] = [];
  let S: Soucin | null = null;
  let zeZavorky = false;
  if (rozloz(u0).some((c) => obsahujeSoucet(c.u))) {
    S = zavorkaPostup(u0, kroky);
    zeZavorky = !!S;
    if (!S) {
      const r = upravPostup(u0);
      kroky.push({ popis: 'Výraz nejdřív uprav: roznásob závorky a sečti podobné členy.' }, ...r.kroky);
      S = { k: JEDNA, f: [{ cl: clenyVPoradi(prectiMn(r.vysTex.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)'))), n: 1 }] };
    }
  } else {
    const cl = clenyVPoradi(u0);
    const puv = rozloz(u0).length;
    S = { k: JEDNA, f: [{ cl, n: 1 }] };
    if (cl.length < puv) kroky.push({ popis: 'Nejdřív sečti podobné členy:', latex: `${zadaniTex} = ${texCl(cl)}` });
  }
  if (!S.f.length || (holy(S) && S.f[0].cl.length < 2)) {
    const t = texSoucin(S);
    return { kroky: [...kroky, { popis: 'Výraz je jednočlen, ten se na součin nerozkládá.' }], zadaniTex, zaverTex: `${zadaniTex} = ${t}`, vysTex: t, vysText: t, vysl, nelze: true };
  }
  const zacatek = texSoucin(S);
  const v: VolbyRozkladu = { vzorce: volby.vzorce ?? true, postupne: volby.postupne ?? true };
  for (let i = 0; i < 12; i++) {
    const N = dalsiKrok(S, v, kroky);
    if (!N) break;
    S = N;
  }
  if (holy(S)) {
    kroky.push({ popis: procNelze(S.f[0].cl, v) });
    const t = texSoucin(S);
    return { kroky, zadaniTex, zaverTex: `${zadaniTex}\\ \\text{rozložit nejde}`, vysTex: t, vysText: t, vysl, nelze: true };
  }
  const vysTex = texSoucin(S);
  if (volby.zkouska) {
    kroky.push(
      zeZavorky
        ? { popis: 'Zkouška: roznásob druhou závorku. Vytýkání a roznásobení jsou opačné úpravy, a tak musí vyjít zadání:', latex: `${vysTex} = ${zadaniTex}` }
        : { popis: 'Zkouška: roznásob součin. Vytýkání a roznásobení jsou opačné úpravy, a tak musí vyjít zadání:', latex: `${vysTex} = ${texMn(mnSoucinu(S))}` },
    );
  }
  void zacatek;
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${vysTex}`, vysTex, vysText: vysTex, vysl };
}

/** Jen vytknutí (bez vzorců a postupného vytýkání), se zkouškou. */
export const vytkniPostup = (zapis: string, zkouska = true) => rozlozPostup(zapis, { vzorce: false, postupne: false, zkouska });

/** Doplnění do závorky: 4x − 8 = 4 · (…). */
export function doplnPostup(zapis: string, cinitel: string): ReseniR & { zavorka: Clen[] } {
  const u0 = prectiMn(zapis);
  const cl = clenyVPoradi(u0);
  const D = mn(cinitel)[0];
  if (!D || mn(cinitel).length !== 1) throw new ChybaM('Činitel musí být jednočlen.');
  const q = cl.map((c) => podil(c, D));
  const zadaniTex = texCl(cl);
  const deleni = cl.map((c, j) => `${texClen(c)} : ${cinitelTex(D)} = ${texClen(q[j])}`);
  const S: Soucin = { k: D, f: [{ cl: q, n: 1 }] };
  const jedna = q.some((c) => jeJedna(c) || jeMinusJedna(c));
  const kroky: Krok[] = [
    { popis: `Do závorky patří to, čím se ${$(texClen(D))} násobí v každém členu. Každý člen proto vyděl ${$(texClen(D))}: ${deleni.map((t) => $(t)).join(', ')}.${jedna ? ' Po celém vytknutém členu zůstane 1.' : ''}` },
    { popis: 'Podíly napiš do závorky, i se znaménky. Zkouška: roznásob závorku, musí vyjít zadání.', latex: `${texSoucin(S)} = ${zadaniTex}` },
  ];
  const t = texCl(q);
  return { kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texSoucin(S)}\\quad\\text{do závorky patří } ${t}`, vysTex: t, vysText: t, vysl: normuj(q), zavorka: q };
}

// ---------------------------------------------------------------------------
// Vzorce: umocnění dvojčlenu a součin součtu a rozdílu

/** Dvojčlen ze závorky jako dva jednočleny se znaménky. */
function dvojclenZavorky(u: UzelV): [Clen, Clen] | null {
  const v = u.t === 'z' ? u.v : null;
  if (!v) return null;
  const cl = rozloz(v).map((c) => {
    if (obsahujeSoucet(c.u)) return null;
    const m = mnZUzlu(c.u)[0];
    if (!m) return null;
    return c.zn < 0 ? neg(m) : m;
  });
  if (cl.length !== 2 || cl.some((c) => !c)) return null;
  return cl as [Clen, Clen];
}

/**
 * Umocnění dvojčlenu (a ± b)² a součin (a + b)(a − b) podle vzorců. Když výraz takový není,
 * upraví ho knihovna mnohočlenů (každý člen s každým).
 */
export function vzorecPostup(zapis: string, volby: { zkouska?: boolean } = {}): ReseniR {
  const u0 = prectiMn(zapis);
  const vysl = mnZUzlu(u0);
  const zadaniTex = texV(u0);
  const vysTex = vysl.length ? texMn(vysl) : '0';
  const kroky: Krok[] = [];
  const V = velka(promenne(u0));
  const hotovo = (): ReseniR => ({ kroky, zadaniTex, zaverTex: `${zadaniTex} = ${vysTex}`, vysTex, vysText: vysTex, vysl });
  // (a ± b)²
  if (u0.t === 'pow' && u0.n === 2) {
    const d = dvojclenZavorky(u0.a);
    if (d) {
      const [a, b0] = d;
      const plus = b0.k.c > 0;
      const b = abs(b0);
      const mez = texSouctu([
        { zn: 1, t: texNaDruhou(a) },
        { zn: plus ? 1 : -1, t: `2 \\cdot ${cinitelTex(a)} \\cdot ${texClen(b)}` },
        { zn: 1, t: texNaDruhou(b) },
      ]);
      const a2 = krat1(a, a);
      const ab2 = krat1(krat1({ k: zl(2), e: {} }, a), b);
      const b2 = krat1(b, b);
      kroky.push({
        popis: `Použij vzorec ${vz(plus ? '$(a + b)^2 = a^2 + 2ab + b^2$' : '$(a - b)^2 = a^2 - 2ab + b^2$', V)} ${proAB(a, b, V)}. Umocni celý člen, i jeho koeficient.`,
        latex: `${zadaniTex} = ${mez}`,
      });
      const clenyV = texSouctu([
        { zn: a2.k.c, t: texClen(abs(a2)) },
        { zn: (plus ? 1 : -1) * ab2.k.c, t: texClen(abs(ab2)) },
        { zn: 1, t: texClen(b2) },
      ]);
      const vypocty = [`${texNaDruhou(a)} = ${texClen(a2)}`, `2 \\cdot ${cinitelTex(a)} \\cdot ${texClen(b)} = ${texClen(ab2)}`, `${texNaDruhou(b)} = ${texClen(b2)}`].filter((t) => t.split(' = ')[0] !== t.split(' = ')[1]);
      kroky.push({ popis: `Vypočítej jednotlivé členy: ${vypocty.map((t) => $(t)).join(', ')}:`, latex: `${mez} = ${clenyV}` });
      // výsledek v pořadí vzorce (a² + 2ab + b²); jen když je a číslo, od nejvyšší mocniny
      const vys = jeCislo(a) ? vysTex : clenyV;
      if (vys !== clenyV) kroky.push({ popis: 'Členy zapiš od nejvyšší mocniny:', latex: `${clenyV} = ${vys}` });
      if (volby.zkouska) {
        const z = `(${texCl([a, b0])})(${texCl([a, b0])})`;
        const ctyri = texSouctu([
          { zn: a2.k.c, t: texClen(abs(a2)) },
          { zn: krat1(a, b0).k.c, t: texClen(abs(krat1(a, b0))) },
          { zn: krat1(b0, a).k.c, t: texClen(abs(krat1(b0, a))) },
          { zn: 1, t: texClen(b2) },
        ]);
        kroky.push({ popis: 'Kontrola roznásobením, každý člen s každým. Prostřední člen vznikne dvakrát, proto je ve vzorci $2ab$:', latex: `${z} = ${ctyri} = ${vys}` });
      }
      return { ...hotovo(), zaverTex: `${zadaniTex} = ${vys}`, vysTex: vys, vysText: vys };
    }
  }
  // (a + b)(a − b)
  if (u0.t === 'o' && u0.op === '·') {
    const P = dvojclenZavorky(u0.a);
    const Q = dvojclenZavorky(u0.b);
    if (P && Q) {
      for (const [ip, iq] of [
        [0, 0],
        [0, 1],
        [1, 0],
        [1, 1],
      ]) {
        if (!stejne(P[ip], Q[iq])) continue;
        const bp = P[1 - ip];
        const bq = Q[1 - iq];
        if (!stejne(bp, neg(bq))) continue;
        const a = P[ip];
        const b = abs(bp);
        const Pp = [a, bp];
        const Qp = [a, bq];
        let akt = zadaniTex;
        if (ip !== 0 || iq !== 0) {
          const t = `(${texCl(Pp)})(${texCl(Qp)})`;
          kroky.push({ popis: 'Na pořadí sčítanců nezáleží. Přeskup členy v závorkách, aby byl stejný člen první:', latex: `${akt} = ${t}` });
          akt = t;
        }
        const mez = `${texNaDruhou(a)} - ${texNaDruhou(b)}`;
        const a2 = krat1(a, a);
        const vys = jeCislo(a) ? vysTex : texSouctu([{ zn: a2.k.c, t: texClen(abs(a2)) }, { zn: -1, t: texClen(krat1(b, b)) }]);
        kroky.push({
          popis: `Závorky mají stejné členy a liší se jen znaménkem u druhého z nich. Je to součin součtu a rozdílu: použij vzorec ${vz('$(a + b)(a - b) = a^2 - b^2$', V)} ${proAB(a, b, V)}.`,
          latex: mez === vys ? `${akt} = ${vys}` : `${akt} = ${mez} = ${vys}`,
        });
        if (volby.zkouska) {
          const s1 = krat1(a, bq);
          const s2 = krat1(bp, a);
          const ctyri = texSouctu([
            { zn: 1, t: texClen(krat1(a, a)) },
            { zn: s1.k.c, t: texClen(abs(s1)) },
            { zn: s2.k.c, t: texClen(abs(s2)) },
            { zn: -1, t: texClen(krat1(b, b)) },
          ]);
          kroky.push({ popis: 'Kontrola roznásobením, každý člen s každým. Prostřední členy jsou opačné, odečtou se:', latex: `(${texCl(Pp)})(${texCl(Qp)}) = ${ctyri} = ${vys}` });
        }
        return { ...hotovo(), zaverTex: `${zadaniTex} = ${vys}`, vysTex: vys, vysText: vys };
      }
    }
  }
  const r = upravPostup(u0, { zkouska: volby.zkouska });
  return { kroky: [{ popis: 'Tady se žádný vzorec použít nedá. Vynásob každý člen s každým:' }, ...r.kroky], zadaniTex, zaverTex: r.zaverTex, vysTex: r.vysTex, vysText: r.vysTex, vysl };
}

/** Je výraz umocnění dvojčlenu nebo součin součtu a rozdílu (pro kalkulačku)? */
export function jeVzorec(zapis: string): boolean {
  try {
    return !vzorecPostup(zapis).kroky[0]?.popis.startsWith('Tady se žádný');
  } catch {
    return false;
  }
}

// ---------------------------------------------------------------------------
// Počítání zpaměti: vytýkání a vzorce s čísly

/** Číselný výpočet zpaměti: 35 · 101 − 35, 12², 51 · 49, 47² − 43². */
export function zpametiPostup(zapis: string): ReseniR & { hodnota: number } {
  const u = prectiMn(zapis);
  const zadaniTex = texV(u);
  const kroky: Krok[] = [];
  const cislo = (x: UzelV): number | null => (x.t === 'c' && x.q.h.j === 1 ? x.q.h.c : null);
  const fin = (hodnota: number, posledni: string): ReseniR & { hodnota: number } => ({ kroky, zadaniTex, zaverTex: `${zadaniTex} = ${texN(hodnota)}`, vysTex: texN(hodnota), vysText: String(hodnota), vysl: [{ k: zl(hodnota), e: {} }], hodnota, ...(posledni ? {} : {}) });
  // a² − b²
  if (u.t === 'o' && u.op === '-' && u.a.t === 'pow' && u.b.t === 'pow' && u.a.n === 2 && u.b.n === 2) {
    const a = cislo(u.a.a);
    const b = cislo(u.b.a);
    if (a !== null && b !== null) {
      kroky.push({ popis: `Rozdíl druhých mocnin rozlož podle vzorce ${VZOREC_ROZDIL}. Pak se počítá snadno:`, latex: `${zadaniTex} = (${a} + ${b})(${a} - ${b}) = ${a + b} \\cdot ${a - b} = ${texN((a + b) * (a - b))}` });
      return fin((a + b) * (a - b), '');
    }
  }
  // n²: (kulaté ± d)²
  if (u.t === 'pow' && u.n === 2) {
    const n = cislo(u.a);
    if (n !== null && n > 10) {
      const rad = n >= 100 ? 100 : 10;
      const kul = Math.round(n / rad) * rad;
      const d = n - kul;
      if (d) {
        const plus = d > 0;
        const b = Math.abs(d);
        kroky.push({
          popis: `Zapiš ${n} jako ${plus ? 'součet' : 'rozdíl'} kulatého čísla a malého čísla a použij vzorec ${plus ? '$(a + b)^2 = a^2 + 2ab + b^2$' : '$(a - b)^2 = a^2 - 2ab + b^2$'}:`,
          latex: `${zadaniTex} = (${kul} ${plus ? '+' : '-'} ${b})^{2} = ${kul}^{2} ${plus ? '+' : '-'} 2 \\cdot ${kul} \\cdot ${b} + ${b}^{2} = ${texN(kul * kul)} ${plus ? '+' : '-'} ${texN(2 * kul * b)} + ${b * b} = ${texN(n * n)}`,
        });
        return fin(n * n, '');
      }
    }
  }
  if (u.t === 'o' && u.op === '·') {
    // (s + d)(s − d)
    const a = cislo(u.a);
    const b = cislo(u.b);
    if (a !== null && b !== null && (a + b) % 2 === 0 && a !== b) {
      const s = (a + b) / 2;
      const d = Math.abs(a - s);
      kroky.push({
        popis: `Čísla ${a} a ${b} jsou stejně daleko od ${s}: ${$(`${a} = ${s} ${a > s ? '+' : '-'} ${d}`)}, ${$(`${b} = ${s} ${b > s ? '+' : '-'} ${d}`)}. Použij vzorec $(a + b)(a - b) = a^2 - b^2$:`,
        latex: `${zadaniTex} = (${s} + ${d})(${s} - ${d}) = ${s}^{2} - ${d}^{2} = ${texN(s * s)} - ${d * d} = ${texN(a * b)}`,
      });
      return fin(a * b, '');
    }
  }
  // vytknutí: a · b ± a · c
  const cs = rozloz(u);
  if (cs.length >= 2) {
    const fs = cs.map((c) => cinitele(c.u).map(cislo));
    if (fs.every((f) => f.every((x) => x !== null))) {
      const spol = (fs[0] as number[]).filter((x) => fs.every((f) => f.includes(x))).sort((p, q) => q - p)[0];
      if (spol !== undefined && spol > 1) {
        const zbytky = fs.map((f) => {
          const g = [...(f as number[])];
          g.splice(g.indexOf(spol), 1);
          return g.reduce((p, q) => p * q, 1);
        });
        const zavorka = texSouctu(zbytky.map((z, i) => ({ zn: cs[i].zn, t: String(z) })));
        const soucet = zbytky.reduce((s, z, i) => s + cs[i].zn * z, 0);
        const jedna = fs.some((f) => f.length === 1);
        kroky.push({
          popis: `Všechny členy mají společného činitele ${spol}. Vytkni ho před závorku${jedna ? `, po samotném čísle ${spol} zůstane v závorce 1` : ''}. Závorka pak vyjde jako kulaté číslo:`,
          latex: `${zadaniTex} = ${spol} \\cdot (${zavorka}) = ${spol} \\cdot ${texN(soucet)} = ${texN(spol * soucet)}`,
        });
        return fin(spol * soucet, '');
      }
    }
  }
  throw new ChybaM('Tady nevím, jak si výpočet zjednodušit vytýkáním nebo vzorcem.');
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi ve tvaru součinu

const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

/** Rozloží zápis žáka na jednočlen a závorky; null, když to není součin. */
function soucinZeZapisu(u: UzelV): { k: Clen; f: { m: Mn; t: string; n: number }[] } | null {
  const cs = rozloz(u);
  if (cs.length !== 1) return null;
  const { zn, u: x } = cs[0];
  let k: Clen = zn < 0 ? MINUS_JEDNA : JEDNA;
  const f: { m: Mn; t: string; n: number }[] = [];
  const pridej = (v: UzelV, n: number): boolean => {
    if (obsahujeSoucet(v)) {
      const vn = v.t === 'z' ? v.v : v;
      if (rozloz(vn).some((c) => obsahujeSoucet(c.u))) return false;
      f.push({ m: mnZUzlu(vn), t: texV(vn), n });
      return true;
    }
    const m = mnZUzlu(n === 1 ? v : { t: 'pow', a: v, n });
    k = krat1(k, m[0] ?? { k: zl(0), e: {} });
    return true;
  };
  for (const c of cinitele(x)) {
    if (c.t === 'pow') {
      if (!pridej(c.a, c.n)) return null;
    } else if (c.t === 'neg') {
      k = neg(k);
      if (!pridej(c.v, 1)) return null;
    } else if (!pridej(c, 1)) return null;
  }
  return { k, f };
}

/** Jde závorku ještě rozložit? Vrátí radu, nebo null. */
function radaKRozkladu(m: Mn, t: string, vzorce: boolean): string | null {
  if (m.some((c) => c.k.j !== 1)) return `Hodnota sedí, ale v závorce ${$(`(${t})`)} mají zůstat celá čísla. Vytkni jen to, co mají všechny členy opravdu společné.`;
  const v = vytknuti(m);
  if (v && !(Math.abs(v.D.k.c) === 1 && !Object.keys(v.D.e).length)) return `Součin sedí, ale ze závorky ${$(`(${t})`)} jde ještě vytknout ${$(texClen(abs(v.D)))}. Vytkni všechno, co mají členy společné.`;
  if (vzorce) {
    if (rozdilCtvercu(m)) return `Součin sedí, ale závorku ${$(`(${t})`)} jde ještě rozložit podle vzorce ${VZOREC_ROZDIL}.`;
    const c = ctverecDvojclenu(m);
    const c2 = ctverecDvojclenu(m.map(neg));
    if ((c && 'ok' in c) || (c2 && 'ok' in c2)) return `Součin sedí, ale závorku ${$(`(${t})`)} jde ještě rozložit podle vzorce $(a \\pm b)^2$.`;
    if (m.length === 4 && postupne(m)) return `Součin sedí, ale závorku ${$(`(${t})`)} jde ještě rozložit postupným vytýkáním.`;
  }
  return null;
}

/**
 * Kontrola rozkladu, který napsal žák: hodnota se musí rovnat zadání, zápis musí být součin
 * a žádná závorka nesmí jít dál rozložit (vytknutím, s vzorce i podle vzorců).
 */
export function zkontrolujSoucin(spravne: string, vstup: string, volby: { vzorce?: boolean; chyby?: ChybaOdpovedi[] } = {}): Hodnoceni {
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
    for (const ch of volby.chyby ?? []) if (rovnaMn(m, mn(ch.vyraz))) return { stav: 'spatne', zprava: ch.zprava };
    if (rovnaMn(m, opacnyMn(S))) return { stav: 'spatne', zprava: 'Vyšel ti opačný výraz: všechna znaménka máš obráceně. Zkontroluj minus, který jsi vytkl/a, nebo znaménka v závorce.' };
    return { stav: 'spatne', zprava: `${SPATNE} Zkouška ti poradí: roznásob svůj součin, musí vyjít zadání.` };
  }
  const s = soucinZeZapisu(u);
  if (!s || !s.f.length) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale výraz zapiš jako součin: vytkni společného činitele před závorku.' };
  for (const z of s.f) {
    if (z.m.length < 2) continue;
    const rada = radaKRozkladu(z.m, z.t, !!volby.vzorce);
    if (rada) return { stav: 'zkratit', zprava: rada };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

export type ZadaniR =
  /** rozklad na součin, např. {{ typ: 'rozloz', zapis: '12x^2 - 8x' }} (vytýkání se zkouškou: vytkni: true) */
  | { typ: 'rozloz'; zapis: string; vytkni?: boolean; zkouska?: boolean }
  /** umocnění nebo součin podle vzorce, např. {{ typ: 'vzorec', zapis: '(3x + 2)^2' }} */
  | { typ: 'vzorec'; zapis: string; zkouska?: boolean }
  /** doplnění závorky, např. {{ typ: 'dopln', zapis: '4x - 8', cinitel: '4' }} */
  | { typ: 'dopln'; zapis: string; cinitel: string }
  /** počítání zpaměti, např. {{ typ: 'zpameti', zapis: '35 * 101 - 35' }} */
  | { typ: 'zpameti'; zapis: string };

export function resR(z: ZadaniR): { r: ReseniR; titulek: string[] } {
  switch (z.typ) {
    case 'rozloz': {
      const r = z.vytkni ? vytkniPostup(z.zapis, z.zkouska ?? true) : rozlozPostup(z.zapis, { zkouska: z.zkouska });
      return { r, titulek: [z.vytkni ? 'vytkni ' : 'rozlož na součin ', r.zadaniTex] };
    }
    case 'vzorec': {
      const r = vzorecPostup(z.zapis, { zkouska: z.zkouska });
      return { r, titulek: ['', r.zadaniTex] };
    }
    case 'dopln': {
      const r = doplnPostup(z.zapis, z.cinitel);
      return { r, titulek: ['doplň ', `${r.zadaniTex} = ${texClen(mn(z.cinitel)[0])} \\cdot (\\;\\ldots\\;)`] };
    }
    case 'zpameti': {
      const r = zpametiPostup(z.zapis);
      return { r, titulek: ['spočítej zpaměti ', r.zadaniTex] };
    }
  }
}
