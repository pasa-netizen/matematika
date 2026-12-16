// Nepřímá úměrnost a kvadratická funkce y = ax² jako funkce (téma 2.59): rozpoznání druhu funkce
// z předpisu (lineární, nepřímá úměrnost y = k/x, kvadratická y = ax² a ryze kvadratická y = ax² + c),
// hodnota funkce, tabulka hodnot a graf (hyperbola, parabola) z bodů spojených plynulou křivkou,
// vlastnosti (definiční obor, obor hodnot, kvadranty, vrchol, kde roste a kde klesá, souměrnost,
// průsečíky s osami), leží bod na grafu?, pro která x má funkce danou hodnotu, předpis z bodu
// (k = x · y, a = (y − c) : x²), druh funkce z tabulky (stejné změny, stálý součin x · y, stálý podíl
// y : x²), přiřazení předpisu ke grafu, grafu k předpisu a předpisu k tabulce; kontrola předpisu
// v odpovědi. Dosazování počítá stejná knihovna jako v tématech 2.49, 2.57 a 2.58, kreslení křivek
// stejná jako v tématu 2.57, takže se postupy nerozejdou.
//
// Pojmy, vlastnosti a příklady ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-019 „Řeší reálné problémy pomocí funkcí.“, Splněno: „Přiřadí funkci
//     (lineární, nepřímá úměrnost a ryze kvadratická) vyjádřenou předpisem k příslušnému grafu nebo
//     tabulce a naopak.“, „Využívá znalosti o funkcích k řešení reálných problémů.“; Na cestě:
//     „Sestaví tabulku vyjadřující vztah závislosti dvou veličin podle daného předpisu.“, „Přiřadí
//     tabulku funkčních hodnot k příslušnému grafu funkce a naopak.“;
//   - LF UK Hradec Králové, Základní funkce – výklad, Definice 1.5: „Nepřímá úměrnost je každá funkce
//     na množině R − {0}, která je dána předpisem y = k/x, kde k ∈ R − {0}. Grafem každé funkce nepřímá
//     úměrnost je křivka zvaná hyperbola.“, os x a y „se daná hyperbola nedotkne v žádném bodě“;
//     Definice 1.3: grafem kvadratické funkce je parabola, „pro funkci y = a · x² je grafem parabola
//     s vrcholem V o souřadnicích [0, 0] souměrná podle osy y“, y = a · x² + c má vrchol [0, c]
//     a vznikne „posunutím ve směru osy y“; tabulka y = 3/x: x −3, −1, 1, 3 → y −1, −3, 3, 1;
//   - Wikipedie (cs), Přímá a nepřímá úměrnost: y = k/x, k ≠ 0 „koeficient nepřímé úměrnosti“, graf
//     rovnoosá hyperbola, definiční obor všechna nenulová reálná čísla, funkce je na (−∞; 0)
//     a (0; ∞) klesající pro k > 0 a rostoucí pro k < 0, „středově souměrná vůči počátku“, součin
//     veličin je konstantní; obsah čtverce S = a² není přímá ani nepřímá úměrnost, ale „jejich
//     závislost na druhé mocnině strany … již přímou úměrností je“; Kvadratická funkce: „Ryze
//     kvadratická funkce je pak funkce bez lineárního členu x, například y = 3x² − 10“; Volný pád:
//     s = ½ g t²;
//   - V. Moravcová, MFF UK, Přehled funkcí: kvadratická funkce, D = R, graf parabola; lineární
//     lomená funkce, graf hyperbola, „je-li a = d = 0, b ≠ 0, jde o tzv. nepřímou úměrnost“;
//   - VŠB-TU Ostrava, Matematika s radostí, test Funkce – nepřímá úměrnost: y = −4/x a body
//     [1; −4], [−2; 2], [4; 1], [2; 2]; y = k/x bodem [−1; −3]; 6/x = 2; y = −8/x a f(−4);
//     y = −10/x a f(−5) · f(2); −3/x = 6; g(2) = 2f(−2) pro f = −2/x, g = k/x;
//   - Math4Teacher, VŠB-TU Ostrava (sada PřF UP Olomouc), Procvičování – kvadratická funkce:
//     y = 6x² + 3 má vrchol [0; 3]; y = −3x² + 2 „roste na intervalu (−∞; 0⟩ a klesá na ⟨0; ∞)“;
//     f(x) = ax² + 2 je rostoucí na (0; ∞) pro a > 0; bod [0,6; 0,36] na grafu y = x²;
//   - ČŠI, TALIS 2013 – Přímá a nepřímá úměrnost (lesson study): auto má ujet 150 km rychlostí 30,
//     40, 50, 60 km/h → 5; 3,75; 3; 2,5 h, odhad pro 120 km/h; „Žáci mohou mít problém se spojováním
//     bodů v grafu; budou mít tendenci je spojovat úsečkami či graf ‚linearizovat‘. Po vynesení bodů
//     spojujeme hladkou ‚nelomenou‘ čarou.“; žáci se snaží nepřímou úměrnost „napasovat na rámec
//     přímé úměrnosti“; 3 dělníci za 6 dní;
//   - Přehled učiva Matematika 6.–9. ročník (ukázka, Palmknihy): „Grafem nepřímé úměrnosti je vždy
//     hyperbola nebo její část (i jednotlivé body). Nikdy neprochází počátkem soustavy souřadnic.“,
//     body y = 1/x pro x = 1 … 6 „nesmíme je spojit“, když jiná x v úloze nejsou;
//   - Masarykova univerzita, metodika Kvadratická funkce (citace ve výsledcích vyhledávání): na ZŠ
//     v 9. třídě „omezen pouze na práci s funkcí typu f: y = ax² a okrajově s f: y = ± x² + c“;
//     U of Utah, Parabolas a další: větší |a| dává užší parabolu, menší |a| širší.
// Výsledky testy porovnávají s příklady ze zdrojů (neprima-kvadraticka.test.ts).

import { zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, prectiVyraz, promenne, texV } from './vyrazy.ts';
import { ChybaM, mnUzel, mnZUzlu, normuj, upravPostup, type Mn } from './mnohocleny.ts';
import { koef, qZ, stranaPoDosazeni } from './rovnice.ts';
import { ChybaP } from './poradi.ts';
import { hodnotaPresne, krivkaFunkce, prectiFunkci, textPredpisu, type FunkceP } from './funkce.ts';
import { konecne, rozsahKrok, tc, textCisla, texTabulky, type BodG, type GrafFunkceZadani, type KrivkaG } from './linearni-funkce.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaNK extends ChybaV {}

const $ = (t: string) => `$${t}$`;
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

// ---------------------------------------------------------------------------
// Počítání se zlomky

const z = (c: number, j = 1) => zkrat(zl(c === 0 ? 0 : c, j));
const nula = (a: Zlomek) => a.c === 0;
const rovno = (a: Zlomek, b: Zlomek) => a.c * b.j === b.c * a.j;
const plus = (a: Zlomek, b: Zlomek) => z(a.c * b.j + b.c * a.j, a.j * b.j);
const minus = (a: Zlomek, b: Zlomek) => z(a.c * b.j - b.c * a.j, a.j * b.j);
const krat = (a: Zlomek, b: Zlomek) => z(a.c * b.c, a.j * b.j);
const deleno = (a: Zlomek, b: Zlomek) => z(a.c * b.j * Math.sign(b.c), a.j * Math.abs(b.c));
const neg = (a: Zlomek) => z(-a.c, a.j);
const abs = (a: Zlomek) => z(Math.abs(a.c), a.j);
const num = (a: Zlomek) => a.c / a.j;
const tcZ = (a: Zlomek, des = false) => (a.c < 0 ? `(${tc(a, des)})` : tc(a, des));
/** Druhá mocnina zlomku v LaTeXu: 3^2, (−2)^2, \left(\frac{1}{2}\right)^2. */
const texNaDruhou = (a: Zlomek, des = false) => {
  const t = tc(a, des);
  if (a.c < 0 || (a.j !== 1 && !(des && konecne(a)))) return a.j !== 1 && !(des && konecne(a)) ? `\\left(${t}\\right)^{2}` : `(${t})^{2}`;
  return `${t}^{2}`;
};

/** Přesná odmocnina zlomku, nebo null. */
export function odmocnina(a: Zlomek): Zlomek | null {
  const x = zkrat(a);
  if (x.c < 0) return null;
  const c = Math.round(Math.sqrt(x.c));
  const j = Math.round(Math.sqrt(x.j));
  return c * c === x.c && j * j === x.j ? z(c, j) : null;
}

/** Číslo zaokrouhlené na setiny v LaTeXu: 1{,}41. */
const texSetiny = (n: number) => {
  const v = Math.round(n * 100) / 100;
  return tc(z(Math.round(v * 100), 100), true);
};

// ---------------------------------------------------------------------------
// Druh funkce podle předpisu

export type Druh = 'prima' | 'linearni' | 'konstantni' | 'neprima' | 'kvadraticka' | 'kvadratickaObecna' | 'jina';

export interface Rozpoznani {
  druh: Druh;
  /** lineární: y = kx + q; nepřímá úměrnost: y = k/x */
  k?: Zlomek;
  q?: Zlomek;
  /** kvadratická: y = ax² + bx + c */
  a?: Zlomek;
  b?: Zlomek;
  c?: Zlomek;
  /** mnohočlen po úpravě (když předpis je mnohočlen) */
  mn?: Mn;
}

/** Vzorová x pro rozpoznání nepřímé úměrnosti (přesně, se zlomky). */
const VZORKY: Zlomek[] = [z(1), z(2), z(3), z(-1), z(-2), z(5), z(1, 2), z(-3, 4), z(7, 3)];

/** Druh funkce: mnohočlen se rozloží na členy, u x ve jmenovateli se zkusí y = k/x dosazením. */
export function rozpoznej(f: FunkceP): Rozpoznani {
  let m: Mn | null = null;
  try {
    m = mnZUzlu(f.u);
  } catch (e) {
    if (!(e instanceof ChybaM)) throw e;
  }
  if (m) {
    const st = Math.max(0, ...m.map((c) => c.e[f.x] ?? 0));
    if (st >= 3) return { druh: 'jina', mn: m };
    if (st === 2) {
      const a = koef(m, 2, f.x);
      const b = koef(m, 1, f.x);
      const c = koef(m, 0, f.x);
      return { druh: nula(b) ? 'kvadraticka' : 'kvadratickaObecna', a, b, c, mn: m };
    }
    const k = koef(m, 1, f.x);
    const q = koef(m, 0, f.x);
    return { druh: nula(k) ? 'konstantni' : nula(q) ? 'prima' : 'linearni', k, q, mn: m };
  }
  // x je ve jmenovateli: je součin x · y pořád stejný?
  if (hodnotaPresne(f, z(0)) !== null) return { druh: 'jina' };
  const h1 = hodnotaPresne(f, z(1));
  if (!h1 || nula(h1)) return { druh: 'jina' };
  const ok = VZORKY.every((x) => {
    const h = hodnotaPresne(f, x);
    return h !== null && rovno(krat(h, x), h1);
  });
  return ok ? { druh: 'neprima', k: h1 } : { druh: 'jina' };
}

/** Funkce tématu: nepřímá úměrnost y = k/x, nebo ryze kvadratická funkce y = ax² + c (často c = 0). */
export interface NK {
  druh: 'neprima' | 'kvadraticka';
  /** k u nepřímé úměrnosti, a u kvadratické funkce */
  a: Zlomek;
  /** posunutí paraboly (vrchol [0; c]); u nepřímé úměrnosti 0 */
  c: Zlomek;
  x: string;
  y: string;
  des: boolean;
  /** předpis, jak byl zadaný (do něj se dosazuje) */
  f: FunkceP;
}

/** Text čísla, který jde znovu přečíst, s desetinnou čárkou. */
const txt = (a: Zlomek, des: boolean) => textCisla(a, des).replace('.', ',');

/** Předpis jako text: „12/x“, „-6/x“, „1/(2x)“, „2x^2 - 3“, „x^2/2“, „0,5x^2“. */
export function textNK(druh: 'neprima' | 'kvadraticka', a0: Zlomek, c0: Zlomek = z(0), x = 'x', des = false): string {
  const a = zkrat(a0);
  const c = zkrat(c0);
  const zn = a.c < 0 ? '-' : '';
  const A = abs(a);
  let t: string;
  if (druh === 'neprima') {
    if (A.j === 1 || (des && konecne(A))) t = `${zn}${txt(A, des)}/${x}`;
    else t = `${zn}${A.c}/(${A.j}${x})`;
  } else {
    if (A.c === 1 && A.j === 1) t = `${zn}${x}^2`;
    else if (A.j === 1 || (des && konecne(A))) t = `${zn}${txt(A, des)}${x}^2`;
    else t = `${zn}${A.c === 1 ? '' : A.c}${x}^2/${A.j}`;
    if (!nula(c)) t += c.c < 0 ? ` - ${txt(abs(c), des)}` : ` + ${txt(c, des)}`;
  }
  return t;
}

/** Funkce z čísel: nepřímá úměrnost s k = a, nebo kvadratická y = ax² + c. */
export function nk(druh: 'neprima' | 'kvadraticka', a: Zlomek | number, c: Zlomek | number = 0, volby: { x?: string; y?: string; des?: boolean } = {}): NK {
  const aa = typeof a === 'number' ? z(a) : zkrat(a);
  const cc = typeof c === 'number' ? z(c) : zkrat(c);
  if (nula(aa)) throw new ChybaNK(druh === 'neprima' ? 'Koeficient k nesmí být 0.' : 'Koeficient a nesmí být 0.');
  const x = volby.x ?? 'x';
  const y = volby.y ?? 'y';
  const des = volby.des ?? false;
  let f: FunkceP;
  if (druh === 'kvadraticka' && aa.j !== 1 && !(des && konecne(aa) && konecne(cc))) {
    // zlomek před x²: \frac{1}{2}x^{2}, ne \frac{x^{2}}{2}
    const u = mnUzel(normuj([{ k: aa, e: { [x]: 2 } }, { k: cc, e: {} }]));
    f = { u, x, y, zadaniTex: `${y} = ${texV(u)}`, des };
  } else f = prectiFunkci(`${y} = ${textNK(druh, aa, cc, x, des)}`);
  return { druh, a: aa, c: druh === 'neprima' ? z(0) : cc, x, y, des, f };
}

const NAZEV: Record<Druh, string> = {
  prima: 'přímá úměrnost (lineární funkce)',
  linearni: 'lineární funkce',
  konstantni: 'konstantní funkce',
  neprima: 'nepřímá úměrnost',
  kvadraticka: 'kvadratická funkce',
  kvadratickaObecna: 'kvadratická funkce',
  jina: 'jiná funkce',
};

/** Přečte předpis nepřímé úměrnosti nebo ryze kvadratické funkce: „y = 12/x“, „f(x) = -2x^2“, „S = a^2“. */
export function prectiNK(s: string, volby: { x?: string; y?: string; des?: boolean } = {}): NK {
  const f = prectiFunkci(s, volby);
  const r = rozpoznej(f);
  const des = volby.des ?? f.des;
  if (r.druh === 'neprima') return { druh: 'neprima', a: r.k!, c: z(0), x: f.x, y: f.y, des, f };
  if (r.druh === 'kvadraticka') return { druh: 'kvadraticka', a: r.a!, c: r.c!, x: f.x, y: f.y, des, f };
  if (r.druh === 'kvadratickaObecna') throw new ChybaNK(`Tohle je kvadratická funkce se členem s ${f.x} v první mocnině. Na základní škole stačí funkce bez něj, třeba y = 2x^2 nebo y = x^2 - 3.`);
  throw new ChybaNK(`Tohle je ${NAZEV[r.druh]}. Napiš nepřímou úměrnost (třeba y = 12/x) nebo kvadratickou funkci (třeba y = 2x^2).`);
}

/** Předpis v LaTeXu tak, jak byl zadaný. */
export const texNK = (f: NK) => f.f.zadaniTex;
/** Předpis v základním tvaru: y = \frac{12}{x}, y = 2x^{2} - 3. */
export const texZakladNK = (f: NK) => nk(f.druh, f.a, f.c, f).f.zadaniTex;

// ---------------------------------------------------------------------------
// Graf

/** Rozsah osy souměrně kolem nuly: aspoň ±5, nejvýš 7 dílků na každou stranu. */
function osaSym(m: number): { od: number; do: number; krok: number } {
  // nejvýš 6 dílků na každou stranu: popisky po dvou dílcích pak padnou na sudá čísla a nesrazí se s nulou
  const n = Math.max(5, Math.ceil(m - 1e-9));
  const krok = n <= 6 ? 1 : n <= 12 ? 2 : n <= 18 ? 3 : n <= 30 ? 5 : 10;
  const k = Math.min(6, Math.ceil(n / krok));
  return { od: -k * krok, do: k * krok, krok };
}

/** Graf jedné nebo více funkcí (křivky) s body. kladne: jen kladná čísla (slovní úloha). */
export function grafNK(
  fs: FunkceP[],
  body: BodG[] = [],
  volby: { x?: [number, number]; y?: [number, number]; krokX?: number; krokY?: number; kladne?: boolean; jmena?: string[]; barvy?: number[]; carkovane?: boolean[]; legenda?: boolean; popisX?: string; popisY?: string; vzor?: [number, number][] } = {},
): GrafFunkceZadani {
  let rx = volby.x;
  let ry = volby.y;
  let kx = volby.krokX;
  let ky = volby.krokY;
  const vse: [number, number][] = [...(volby.vzor ?? []), ...body.map((b) => [b.x, b.y] as [number, number])];
  if (!rx || !ry) {
    if (volby.kladne) {
      const r = rozsahKrok(vse.length ? vse : [[1, 1]]);
      rx ??= r.x;
      ry ??= r.y;
      kx ??= r.krokX;
      ky ??= r.krokY;
    } else {
      const X = osaSym(Math.max(0, ...vse.map((b) => Math.abs(b[0]))));
      const Y = osaSym(Math.max(0, ...vse.map((b) => Math.abs(b[1]))));
      rx ??= [X.od, X.do];
      ry ??= [Y.od, Y.do];
      kx ??= X.krok;
      ky ??= Y.krok;
    }
  }
  const mez = Math.max(Math.abs(ry[0]), Math.abs(ry[1])) * 4;
  const krivky: KrivkaG[] = fs.flatMap((f, i) =>
    krivkaFunkce(f, rx![0], rx![1], mez, 480).map((c, j) => ({
      body: c,
      barva: volby.barvy?.[i] ?? i,
      jmeno: j === 0 ? volby.jmena?.[i] : undefined,
      carkovana: volby.carkovane?.[i],
      tex: j === 0 && volby.legenda ? f.zadaniTex : undefined,
      popis: `graf funkce ${textPredpisu(f)}`,
    })),
  );
  return {
    x: rx,
    y: ry,
    krokX: kx,
    krokY: ky,
    popisX: volby.popisX ?? fs[0]?.x ?? 'x',
    popisY: volby.popisY ?? fs[0]?.y ?? 'y',
    cary: [],
    krivky,
    body,
    legenda: volby.legenda ?? false,
  };
}

/** x pro tabulku a graf: u nepřímé úměrnosti dělitelé k (a opačná čísla), u paraboly −3 … 3. */
export function xsGrafu(f: NK, mez = 7): Zlomek[] {
  if (f.druh === 'neprima') {
    const kand = [z(1, 2), z(1), z(2), z(3), z(4), z(5), z(6), z(8), z(10), z(12)];
    const dobre = kand.filter((x) => {
      const y = deleno(f.a, x);
      return (y.j === 1 || (f.des && konecne(y))) && Math.abs(num(y)) <= Math.max(mez, Math.abs(num(f.a))) && num(x) <= Math.max(mez, Math.abs(num(f.a)));
    });
    // nejvýš tři kladná x, rozložená od blízka osy y daleko
    let kl = dobre.filter((x) => x.j === 1);
    if (kl.length > 3) kl = [kl[0], kl[Math.floor(kl.length / 2)], kl[kl.length - 1]];
    if (kl.length < 3 && dobre.some((x) => x.j !== 1) && Math.abs(num(f.a)) <= 3) kl = [z(1, 2), ...kl].slice(0, 3);
    if (!kl.length) kl = [z(1), z(2)];
    kl.sort((p, q) => num(p) - num(q));
    return [...kl.map(neg).reverse(), ...kl];
  }
  for (const n of [3, 2]) {
    const xs = Array.from({ length: 2 * n + 1 }, (_, i) => z(i - n));
    if (xs.every((x) => Math.abs(num(hodnota(f, x)!)) <= mez + 0.01)) return xs;
  }
  return [-2, -1, 0, 1, 2].map((v) => z(v));
}

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniNK extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  graf?: GrafFunkceZadani;
}

export const hodnota = (f: NK, x0: Zlomek): Zlomek | null => hodnotaPresne(f.f, x0);

/** Dosazení: y = \frac{12}{-2} = -6; null při dělení nulou. */
export function dosazeni(f: NK, x0: Zlomek): { tex: string; h: Zlomek } | null {
  try {
    const d = stranaPoDosazeni(f.f.u, { [f.x]: qZ(zkrat(x0), f.des && konecne(x0)) });
    const h = zkrat(d.hodnota);
    // u slovní úlohy s desetinnými čísly zlomek dopočítej i desetinně: \frac{16}{5} = 3{,}2
    const konec = f.des && h.j !== 1 && konecne(h) && !d.tex.endsWith(tc(h, true)) ? ` = ${tc(h, true)}` : '';
    return { tex: `${f.y} = ${d.tex}${konec}`, h };
  } catch (e) {
    if (e instanceof ChybaP) return null;
    throw e;
  }
}

/** Krok „předpis zapsaný jinak“: y = 6 : x = 6/x. */
function upravKroky(f: NK): Krok[] {
  const t = texV(f.f.u);
  const cil = texZakladNK(f).replace(/^[^=]*= /, '');
  if (t === cil) return [];
  if (f.druh === 'kvadraticka') {
    const r = upravPostup(f.f.u);
    if (r.kroky.length > 1) return [{ popis: `Uprav předpis: roznásob závorky a sečti podobné členy.` }, ...r.kroky, { popis: 'Upravený předpis:', latex: `${f.y} = ${t} = ${cil}` }];
  }
  return [{ popis: 'Předpis zapiš v základním tvaru:', latex: `${f.y} = ${t} = ${cil}` }];
}

/** Hodnota funkce pro dané x. */
export function hodnotaPostup(f: NK, x0: Zlomek): ReseniNK & { hodnota: Zlomek | null } {
  const d = dosazeni(f, x0);
  const xT = `${f.x} = ${tc(x0, f.des)}`;
  if (!d) {
    return {
      kroky: [{ popis: `Za ${$(f.x)} by se dosadila nula do jmenovatele. Nulou dělit nelze, a tak pro ${$(xT)} funkce hodnotu nemá: číslo 0 nepatří do definičního oboru. Graf nepřímé úměrnosti osu ${$(f.y)} nikdy neprotne.` }],
      zadaniTex: texNK(f),
      zaverTex: `\\text{pro } ${xT} \\text{ funkce hodnotu nemá}`,
      hodnota: null,
    };
  }
  const pozor = f.druh === 'kvadraticka' && x0.c < 0 ? ' Záporné číslo dej do závorky: druhá mocnina záporného čísla je kladná.' : x0.c < 0 ? ' Záporné číslo dej do závorky.' : '';
  return {
    kroky: [{ popis: `Dosaď ${$(xT)} do předpisu za ${$(f.x)} a spočítej ${$(f.y)}.${f.druh === 'kvadraticka' ? ' Nejdřív umocni, pak násob.' : ''}${pozor}`, latex: d.tex }],
    zadaniTex: texNK(f),
    zaverTex: `${f.y} = ${tc(d.h, f.des)}`,
    hodnota: d.h,
  };
}

/** Body tabulky jako body grafu. */
const bodyGrafu = (xs: Zlomek[], ys: (Zlomek | null)[], barva = 0): BodG[] => xs.flatMap((x, i) => (ys[i] ? [{ x: num(x), y: num(ys[i]!), barva }] : []));

/** Jak spojit body: hladká křivka, ne úsečky; u hyperboly ne přes osu y. */
function spojeni(f: NK): string {
  if (f.druh === 'neprima') return `Body spoj plynulou křivkou, ne úsečkami: mezi body se graf ohýbá. Body vlevo a vpravo od osy ${$(f.y)} nespojuj: pro ${$(`${f.x} = 0`)} funkce hodnotu nemá, a tak má graf dvě oddělené části (větve). Čím blíž je ${$(f.x)} k nule, tím je ${$(f.y)} dál od osy ${$(f.x)}, a čím je ${$(f.x)} dál od nuly, tím blíž je graf k ose ${$(f.x)}. Osy ale nikdy neprotne.`;
  return `Body spoj plynulou křivkou, ne úsečkami: v okolí vrcholu se graf zaobluje, žádnou špičku nemá.`;
}

/** Popis tvaru grafu. */
export function popisTvaru(f: NK): string {
  if (f.druh === 'neprima') {
    const kl = f.a.c > 0;
    return `Grafem nepřímé úměrnosti je hyperbola. ${kl ? `Je ${$(`k = ${tc(f.a, f.des)} > 0`)}: kladné ${$(f.x)} dává kladné ${$(f.y)} a záporné ${$(f.x)} záporné ${$(f.y)}, a tak leží větve v I. a III. kvadrantu.` : `Je ${$(`k = ${tc(f.a, f.des)} < 0`)}: kladné ${$(f.x)} dává záporné ${$(f.y)} a záporné ${$(f.x)} kladné ${$(f.y)}, a tak leží větve ve II. a IV. kvadrantu.`}`;
  }
  const V = `V[0;\\ ${tc(f.c, f.des)}]`;
  const nahoru = f.a.c > 0;
  return `Grafem je parabola s vrcholem ${$(V)}, souměrná podle osy ${$(f.y)}. Je ${$(`a = ${tc(f.a, f.des)} ${nahoru ? '>' : '<'} 0`)}, a tak je otevřená ${nahoru ? 'nahoru: vrchol je nejnižší bod grafu' : 'dolů: vrchol je nejvyšší bod grafu'}.`;
}

/** Tabulka hodnot pro daná x (pro x = 0 u hyperboly hodnota není). */
export function tabulkaPostup(f: NK, xs: Zlomek[], volby: { graf?: boolean } = {}): ReseniNK & { ys: (Zlomek | null)[]; texy: string[] } {
  const kroky: Krok[] = [{ popis: `Každé ${$(f.x)} z tabulky dosaď do předpisu ${$(texNK(f))} a spočítej ${$(f.y)}.${f.druh === 'kvadraticka' ? ' Nejdřív umocni, pak násob. Záporné číslo dej do závorky: (−2)² = 4.' : ''}` }];
  const ys: (Zlomek | null)[] = [];
  for (const x0 of xs) {
    const d = dosazeni(f, x0);
    ys.push(d ? d.h : null);
    kroky.push(d ? { popis: `${$(`${f.x} = ${tc(x0, f.des)}`)}:`, latex: d.tex } : { popis: `${$(`${f.x} = 0`)}: nulou dělit nelze, hodnota v tabulce nebude.` });
  }
  const texy = ys.map((v) => (v ? tc(v, f.des) : '\\text{–}'));
  kroky.push({ popis: 'Tabulka hodnot:', latex: texTabulky(f.x, f.y, xs.map((v) => tc(v, f.des)), texy) });
  let graf: GrafFunkceZadani | undefined;
  if (volby.graf) {
    const body = bodyGrafu(xs, ys);
    // ve slovní úloze (jen kladná čísla) stačí první kvadrant s větším krokem mřížky
    const kladne = xs.every((x) => x.c >= 0) && ys.every((y) => !y || y.c >= 0);
    graf = grafNK([f.f], body, { kladne });
    kroky.push({ popis: `Body z tabulky vyznač v soustavě souřadnic. ${kladne && f.druh === 'neprima' ? 'Body spoj plynulou křivkou, ne úsečkami: mezi body se graf ohýbá. Je to část hyperboly, záporná čísla v úloze smysl nemají.' : spojeni(f)}`, grafFunkce: graf });
  }
  return { kroky, zadaniTex: texNK(f), zaverTex: `${f.y}\\colon\\ ${texy.join(';\\ ')}`, ys, texy, graf };
}

/** Graf funkce: tabulka, body, plynulá křivka, popis tvaru. */
export function grafPostup(f: NK): ReseniNK {
  const xs = xsGrafu(f);
  const kroky: Krok[] = [...upravKroky(f)];
  kroky.push({ popis: `Graf není přímka, a tak dva body nestačí. Spočítej hodnoty pro několik ${$(f.x)}${f.druh === 'neprima' ? ' na obou stranách od nuly (nula do definičního oboru nepatří)' : ', kladná i záporná, i pro nulu'}:`, latex: `\\begin{gathered} ${xs.map((x) => dosazeni(f, x)!.tex).join(' \\\\ ')} \\end{gathered}` });
  const ys = xs.map((x) => hodnota(f, x)!);
  kroky.push({ popis: 'Zapiš body do tabulky:', latex: texTabulky(f.x, f.y, xs.map((v) => tc(v, f.des)), ys.map((v) => tc(v, f.des))) });
  const body = bodyGrafu(xs, ys);
  if (f.druh === 'kvadraticka') body.find((b) => b.x === 0)!.jmeno = 'V';
  const graf = grafNK([f.f], body);
  kroky.push({ popis: `Body vyznač v soustavě souřadnic. ${spojeni(f)}`, grafFunkce: graf });
  kroky.push({ popis: popisTvaru(f) });
  const zaverTex =
    f.druh === 'neprima'
      ? `\\text{hyperbola ${f.a.c > 0 ? 'v I. a III.' : 've II. a IV.'} kvadrantu}`
      : `\\text{parabola s vrcholem } V[0;\\ ${tc(f.c, f.des)}]\\text{, otevřená ${f.a.c > 0 ? 'nahoru' : 'dolů'}}`;
  return { kroky, zadaniTex: texNK(f), zaverTex, graf };
}

/** Průsečíky paraboly y = ax² + c s osou x. */
export function pruseciky(f: NK): { druh: 'zadny' | 'jeden' | 'dva'; x?: Zlomek; presne: boolean; s: Zlomek } {
  const s = deleno(neg(f.c), f.a);
  if (nula(s)) return { druh: 'jeden', x: z(0), presne: true, s };
  if (s.c < 0) return { druh: 'zadny', presne: true, s };
  const r = odmocnina(s);
  return { druh: 'dva', x: r ?? undefined, presne: !!r, s };
}

/** Vlastnosti funkce (kalkulačka a výklad): definiční obor, obor hodnot, tvar, monotonie, souměrnost, průsečíky. */
export function vlastnostiPostup(f: NK): ReseniNK {
  const kroky: Krok[] = [...upravKroky(f)];
  const xn = f.x;
  const yn = f.y;
  let zaverTex: string;
  let graf: GrafFunkceZadani;
  if (f.druh === 'neprima') {
    const k = f.a;
    const kl = k.c > 0;
    kroky.push({ popis: `Předpis má tvar ${$(`${yn} = \\frac{k}{${xn}}`)} s ${$(`k = ${tc(k, f.des)}`)}: je to nepřímá úměrnost. Součin ${$(`${xn} \\cdot ${yn}`)} je pro všechny body grafu stejný, rovná se ${$('k')}.` });
    kroky.push({ popis: `Definiční obor: za ${$(xn)} nesmíš dosadit nulu, protože nulou dělit nelze. Obor hodnot: ani ${$(yn)} nikdy není nula, protože zlomek ${$(`\\frac{${tc(k, f.des)}}{${xn}}`)} s nenulovým čitatelem nulu nedá.`, latex: `D = \\mathbb{R} \\setminus \\{0\\},\\quad H = \\mathbb{R} \\setminus \\{0\\}` });
    kroky.push({ popis: popisTvaru(f) });
    const xs = [z(1), z(2), z(4)];
    const hs = xs.map((x) => hodnota(f, x)!);
    kroky.push({
      popis: `${kl ? 'Klesající' : 'Rostoucí'} na každé větvi zvlášť: ${kl ? 'čím větší' : 'čím větší'} ${$(xn)}, tím ${kl ? 'menší' : 'větší'} ${$(yn)}. Kolikrát se ${$(xn)} zvětší, tolikrát se ${$(yn)} zmenší (v absolutní hodnotě):`,
      latex: texTabulky(xn, yn, xs.map((x) => tc(x)), hs.map((h) => tc(h, f.des))),
    });
    const m1 = hodnota(f, z(-1))!;
    const p1 = hodnota(f, z(1))!;
    kroky.push({ popis: `Pozor: na celém definičním oboru ${kl ? 'klesající' : 'rostoucí'} není. Třeba ${$(`f(-1) = ${tc(m1, f.des)}`)} a ${$(`f(1) = ${tc(p1, f.des)}`)}: ${kl ? 'větší' : 'menší'} ${$(xn)} tu dává ${kl ? 'větší' : 'menší'} ${$(yn)}. Proto se říká, že je ${kl ? 'klesající' : 'rostoucí'} na ${$('(-\\infty;\\ 0)')} a na ${$('(0;\\ \\infty)')}, každém zvlášť.` });
    kroky.push({ popis: `Souměrnost: s bodem ${$(`[${xn};\\ ${yn}]`)} leží na grafu i bod ${$(`[-${xn};\\ -${yn}]`)}, třeba ${$(`[1;\\ ${tc(p1, f.des)}]`)} a ${$(`[-1;\\ ${tc(m1, f.des)}]`)}. Graf je souměrný podle počátku (středově souměrný).` });
    kroky.push({ popis: `Průsečíky s osami: žádné. Na ose ${$(yn)} by muselo být ${$(`${xn} = 0`)} a na ose ${$(xn)} zase ${$(`${yn} = 0`)}, a to nejde. Hyperbola se k osám jen blíží.` });
    const body: BodG[] = [
      { x: 1, y: num(p1), jmeno: 'A', barva: 2 },
      { x: -1, y: num(m1), jmeno: 'A\'', barva: 2 },
    ];
    graf = grafNK([f.f], body, { vzor: xsGrafu(f).map((x) => [num(x), num(hodnota(f, x)!)]) });
    kroky.push({ popis: `Graf: body ${$('A')} a ${$("A'")} jsou souměrné podle počátku.`, grafFunkce: graf });
    zaverTex = `\\text{nepřímá úměrnost, } k = ${tc(k, f.des)}\\text{, ${kl ? 'I. a III.' : 'II. a IV.'} kvadrant}`;
  } else {
    const a = f.a;
    const c = f.c;
    const nahoru = a.c > 0;
    const ryze = nula(c);
    kroky.push({ popis: `Předpis má tvar ${$(`${yn} = a${xn}^{2}${ryze ? '' : ' + c'}`)} s ${$(`a = ${tc(a, f.des)}`)}${ryze ? '' : ` a ${$(`c = ${tc(c, f.des)}`)}`}: je to kvadratická funkce${ryze ? '' : ' bez členu s první mocninou x (ryze kvadratická)'}.` });
    kroky.push({ popis: popisTvaru(f) });
    const V = `[0;\\ ${tc(c, f.des)}]`;
    const H = nahoru ? `\\langle ${tc(c, f.des)};\\ \\infty)` : `(-\\infty;\\ ${tc(c, f.des)} \\rangle`;
    kroky.push({ popis: `Definiční obor: dosadit můžeš každé číslo. Obor hodnot: ${$(`${xn}^{2}`)} není nikdy záporné, a tak ${$(yn)} ${nahoru ? `nikdy neklesne pod` : `nikdy nevystoupí nad`} hodnotu ve vrcholu ${$(`${yn} = ${tc(c, f.des)}`)}. To je ${nahoru ? 'nejmenší' : 'největší'} hodnota funkce.`, latex: `D = \\mathbb{R},\\quad H = ${H}` });
    kroky.push({ popis: `Kde roste a kde klesá: projdi graf zleva doprava. ${nahoru ? 'Do vrcholu klesá, od vrcholu roste' : 'Do vrcholu roste, od vrcholu klesá'}.`, latex: nahoru ? `\\text{klesá na } (-\\infty;\\ 0\\rangle,\\ \\text{roste na } \\langle 0;\\ \\infty)` : `\\text{roste na } (-\\infty;\\ 0\\rangle,\\ \\text{klesá na } \\langle 0;\\ \\infty)` });
    const f2 = hodnota(f, z(2))!;
    kroky.push({ popis: `Souměrnost podle osy ${$(yn)}: čísla ${$(xn)} a ${$(`-${xn}`)} mají stejnou druhou mocninu, a tak i stejné ${$(yn)}. Třeba ${$(`f(-2) = f(2) = ${tc(f2, f.des)}`)}.` });
    const A1 = abs(a);
    if (!rovno(A1, z(1))) kroky.push({ popis: `Tvar: ${$(`|a| = ${tc(A1, f.des)}`)} ${num(A1) > 1 ? 'je větší než 1, a tak je parabola užší (strmější) než graf' : 'je menší než 1, a tak je parabola širší (plošší) než graf'} ${$(`${yn} = ${xn}^{2}`)}.` });
    if (!ryze) kroky.push({ popis: `Graf je parabola ${$(texZakladNK(nk('kvadraticka', a, 0, { x: xn, y: yn, des: f.des })))} posunutá o ${$(tc(abs(c), f.des))} ${c.c > 0 ? 'nahoru' : 'dolů'} (ve směru osy ${$(yn)}).` });
    const p = pruseciky(f);
    const body: BodG[] = [{ x: 0, y: num(c), jmeno: 'V', barva: 2, popisek: 'vpravoDole' }];
    let prus = `Průsečík s osou ${$(yn)} je vrchol ${$(`V${V}`)}. `;
    if (p.druh === 'jeden') prus += `Osu ${$(xn)} graf protíná jen ve vrcholu.`;
    else if (p.druh === 'zadny') prus += `Osu ${$(xn)} graf neprotne: ${nahoru ? `celý leží nad ní (nejmenší hodnota ${$(tc(c, f.des))} je kladná)` : `celý leží pod ní (největší hodnota ${$(tc(c, f.des))} je záporná)`}.`;
    else {
      const t = p.presne ? tc(p.x!, f.des) : `\\sqrt{${tc(p.s, f.des)}}`;
      prus += `Na ose ${$(xn)} je ${$(`${yn} = 0`)}: z rovnice ${$(`${texV(f.f.u)} = 0`)} vyjde ${$(`${xn}^{2} = ${tc(p.s, f.des)}`)}, a tak ${$(`${xn} = ${t}`)} nebo ${$(`${xn} = -${t}`)}${p.presne ? '' : `, přibližně ${$(`\\pm ${texSetiny(Math.sqrt(num(p.s)))}`)}`}.`;
      if (p.presne) body.push({ x: num(p.x!), y: 0, jmeno: 'P', barva: 1 }, { x: -num(p.x!), y: 0, jmeno: "P'", barva: 1, popisek: 'vlevo' });
    }
    kroky.push({ popis: prus });
    const vzor = xsGrafu(f).map((x) => [num(x), num(hodnota(f, x)!)] as [number, number]);
    const srovnani = !(rovno(a, z(1)) && ryze);
    graf = grafNK(srovnani ? [f.f, prectiFunkci(`${yn} = ${xn}^2`)] : [f.f], body, { vzor, barvy: [0, 2], carkovane: [false, true], legenda: srovnani });
    kroky.push({ popis: srovnani ? `Graf${srovnani ? `, čárkovaně pro srovnání ${$(`${yn} = ${xn}^{2}`)}` : ''}:` : 'Graf:', grafFunkce: graf });
    zaverTex = `\\text{parabola, } V${V}\\text{, otevřená ${nahoru ? 'nahoru' : 'dolů'}}`;
  }
  return { kroky, zadaniTex: texNK(f), zaverTex, graf };
}

/** Leží bod na grafu? */
export function naGrafuPostup(f: NK, bx: Zlomek, by: Zlomek): ReseniNK & { lezi: boolean } {
  const d = dosazeni(f, bx);
  const B = $(`B[${tc(bx, f.des)};\\ ${tc(by, f.des)}]`);
  if (!d) {
    return {
      kroky: [{ popis: `Bod má ${$(`${f.x} = 0`)}, ale pro nulu nepřímá úměrnost hodnotu nemá (nulou dělit nelze). Bod ${B} na grafu neleží: hyperbola osu ${$(f.y)} neprotíná.` }],
      zadaniTex: texNK(f),
      zaverTex: '\\text{Ne, bod na grafu neleží.}',
      lezi: false,
    };
  }
  const lezi = rovno(d.h, by);
  return {
    kroky: [
      { popis: `Bod leží na grafu, když jeho souřadnice splní předpis. Dosaď ${$(`${f.x} = ${tc(bx, f.des)}`)} a porovnej výsledek s ${$(`${f.y} = ${tc(by, f.des)}`)}:`, latex: d.tex },
      {
        popis: lezi
          ? `Vyšlo ${$(tc(d.h, f.des))}, stejně jako ${$(f.y)} bodu. Bod ${B} na grafu leží.`
          : `Vyšlo ${$(tc(d.h, f.des))}, ale bod má ${$(`${f.y} = ${tc(by, f.des)}`)}: ${$(`${tc(d.h, f.des)} \\neq ${tc(by, f.des)}`)}. Bod ${B} na grafu neleží.`,
      },
    ],
    zadaniTex: texNK(f),
    zaverTex: lezi ? '\\text{Ano, bod leží na grafu.}' : '\\text{Ne, bod na grafu neleží.}',
    lezi,
  };
}

/** Pro která x má funkce hodnotu y0? kladne: jen kladná řešení (čas, délka ve slovní úloze). */
export function hodnotaXPostup(f: NK, y0: Zlomek, volby: { kladne?: boolean } = {}): ReseniNK & { xs: Zlomek[]; priblizne?: number[] } {
  const xn = f.x;
  const yT = tc(y0, f.des);
  const kroky: Krok[] = [];
  if (f.druh === 'neprima') {
    const k = f.a;
    if (nula(y0)) {
      kroky.push({ popis: `Zlomek ${$(`\\frac{${tc(k, f.des)}}{${xn}}`)} s nenulovým čitatelem nikdy nevyjde nula. Hodnotu 0 funkce nemá pro žádné ${$(xn)}: hyperbola osu ${$(xn)} neprotíná.` });
      return { kroky, zadaniTex: texNK(f), zaverTex: `\\text{pro žádné } ${xn}`, xs: [] };
    }
    const x0 = deleno(k, y0);
    kroky.push({
      popis: `Dosaď ${$(yT)} za ${$(f.y)}. Obě strany rovnice vynásob ${$(xn)} (víš, že ${$(`${xn} \\neq 0`)}) a pak vyděl číslem ${$(yT)}:`,
      latex: `\\begin{aligned} ${yT} &= \\frac{${tc(k, f.des)}}{${xn}} \\\\ ${yT} \\cdot ${xn} &= ${tc(k, f.des)} \\\\ ${xn} &= ${tc(k, f.des)} : ${tcZ(y0, f.des)} = ${tc(x0, f.des)} \\end{aligned}`,
    });
    const d = dosazeni(f, x0)!;
    kroky.push({ popis: `Zkouška: dosaď ${$(`${xn} = ${tc(x0, f.des)}`)} do předpisu. Musí vyjít ${$(yT)}.`, latex: d.tex });
    return { kroky, zadaniTex: texNK(f), zaverTex: `${xn} = ${tc(x0, f.des)}`, xs: [x0] };
  }
  const a = f.a;
  const c = f.c;
  const s = deleno(minus(y0, c), a);
  const jedna = rovno(a, z(1));
  const r1 = nula(c) ? `${yT} &= ${texV(f.f.u)}` : `${yT} &= ${texV(f.f.u)} \\\\ ${tc(minus(y0, c), f.des)} &= ${texZakladNK(nk('kvadraticka', a, 0, { x: xn, y: f.y, des: f.des })).replace(/^[^=]*= /, '')}`;
  const posun = nula(c) ? '' : c.c > 0 ? `, odečti ${$(tc(abs(c), f.des))} od obou stran` : `, přičti ${$(tc(abs(c), f.des))} k oběma stranám`;
  kroky.push({
    popis: `Dosaď ${$(yT)} za ${$(f.y)}${posun}${jedna ? '' : ` a vyděl obě strany číslem ${$(tc(a, f.des))}`}:`,
    latex: `\\begin{aligned} ${r1} \\\\ ${xn}^{2} &= ${jedna ? tc(s, f.des) : `${tc(minus(y0, c), f.des)} : ${tcZ(a, f.des)} = ${tc(s, f.des)}`} \\end{aligned}`,
  });
  if (s.c < 0) {
    kroky.push({ popis: `Druhá mocnina žádného čísla není záporná, a tak rovnice nemá řešení. Hodnotu ${$(yT)} funkce nemá: ${a.c > 0 ? `nejmenší hodnota je ${$(tc(c, f.des))}` : `největší hodnota je ${$(tc(c, f.des))}`}.` });
    return { kroky, zadaniTex: texNK(f), zaverTex: `\\text{pro žádné } ${xn}`, xs: [] };
  }
  if (nula(s)) {
    kroky.push({ popis: `Druhou mocninu 0 má jen nula. Hodnotu ${$(yT)} má funkce jen ve vrcholu.` });
    return { kroky, zadaniTex: texNK(f), zaverTex: `${xn} = 0`, xs: [z(0)] };
  }
  const r = odmocnina(s);
  if (!r) {
    const p = Math.sqrt(num(s));
    if (volby.kladne) {
      kroky.push({ popis: `Číslo ${$(tc(s, f.des))} není druhou mocninou celého ani desetinného čísla. Hledáš kladné číslo, jehož druhá mocnina je ${$(tc(s, f.des))}: je to ${$(`\\sqrt{${tc(s, f.des)}}`)}. Záporné řešení ve slovní úloze smysl nemá.`, latex: `${xn} = \\sqrt{${tc(s, f.des)}} \\doteq ${texSetiny(p)}` });
      return { kroky, zadaniTex: texNK(f), zaverTex: `${xn} \\doteq ${texSetiny(p)}`, xs: [], priblizne: [p] };
    }
    kroky.push({ popis: `Druhou mocninu ${$(tc(s, f.des))} mají dvě čísla, kladné a záporné: ${$(`\\sqrt{${tc(s, f.des)}}`)} a ${$(`-\\sqrt{${tc(s, f.des)}}`)}. Zaokrouhli je na setiny:`, latex: `${xn} = \\sqrt{${tc(s, f.des)}} \\doteq ${texSetiny(p)},\\quad ${xn} = -\\sqrt{${tc(s, f.des)}} \\doteq -${texSetiny(p)}` });
    return { kroky, zadaniTex: texNK(f), zaverTex: `${xn} \\doteq -${texSetiny(p)}\\ \\text{nebo}\\ ${xn} \\doteq ${texSetiny(p)}`, xs: [], priblizne: [-p, p] };
  }
  if (volby.kladne) {
    kroky.push({ popis: `Druhou mocninu ${$(tc(s, f.des))} mají čísla ${$(tc(r, f.des))} a ${$(tc(neg(r), f.des))}, protože ${$(`${texNaDruhou(r, f.des)} = ${texNaDruhou(neg(r), f.des)} = ${tc(s, f.des)}`)}. Záporné řešení ve slovní úloze smysl nemá.` });
    const d = dosazeni(f, r)!;
    kroky.push({ popis: `Zkouška: dosaď ${$(`${xn} = ${tc(r, f.des)}`)}. Musí vyjít ${$(yT)}.`, latex: d.tex });
    return { kroky, zadaniTex: texNK(f), zaverTex: `${xn} = ${tc(r, f.des)}`, xs: [r] };
  }
  kroky.push({ popis: `Pozor, řešení jsou dvě: druhou mocninu ${$(tc(s, f.des))} má číslo ${$(tc(r, f.des))} i číslo ${$(tc(neg(r), f.des))}, protože ${$(`${texNaDruhou(r, f.des)} = ${texNaDruhou(neg(r), f.des)} = ${tc(s, f.des)}`)}. Parabola je souměrná podle osy ${$(f.y)}.` });
  const d1 = dosazeni(f, neg(r))!;
  const d2 = dosazeni(f, r)!;
  kroky.push({ popis: `Zkouška: dosaď obě čísla. Musí vyjít ${$(yT)}.`, latex: `\\begin{gathered} ${d1.tex} \\\\ ${d2.tex} \\end{gathered}` });
  return { kroky, zadaniTex: texNK(f), zaverTex: `${xn} = ${tc(neg(r), f.des)}\\ \\text{nebo}\\ ${xn} = ${tc(r, f.des)}`, xs: [neg(r), r] };
}

/** Předpis z jednoho bodu: k = x · y u nepřímé úměrnosti, a = (y − c) : x² u paraboly s vrcholem [0; c]. */
export function zBoduPostup(
  druh: 'neprima' | 'kvadraticka',
  bod: [Zlomek, Zlomek],
  volby: { c?: Zlomek; x?: string; y?: string; des?: boolean; jmeno?: string; graf?: boolean } = {},
): ReseniNK & { f: NK } {
  const [x0, y0] = bod.map(zkrat);
  const xn = volby.x ?? 'x';
  const yn = volby.y ?? 'y';
  const des = volby.des ?? false;
  const c = zkrat(volby.c ?? z(0));
  const jm = volby.jmeno ?? 'A';
  const A = `${jm}[${tc(x0, des)};\\ ${tc(y0, des)}]`;
  const kroky: Krok[] = [];
  let f: NK;
  if (druh === 'neprima') {
    if (nula(x0) || nula(y0)) throw new ChybaNK('Graf nepřímé úměrnosti neprotíná osy: bod na něm nemůže mít souřadnici 0.');
    const k = krat(x0, y0);
    f = nk('neprima', k, 0, { x: xn, y: yn, des });
    kroky.push({ popis: `Předpis hledáš ve tvaru ${$(`${yn} = \\frac{k}{${xn}}`)}. Bod ${$(A)} leží na grafu, a tak splní předpis. U nepřímé úměrnosti je součin ${$(`${xn} \\cdot ${yn}`)} pořád stejný a rovná se ${$('k')}:`, latex: `k = ${xn} \\cdot ${yn} = ${tc(x0, des)} \\cdot ${tcZ(y0, des)} = ${tc(k, des)}` });
  } else {
    if (nula(x0)) throw new ChybaNK('Bod na ose y je vrchol, z něj a nezjistíš. Vezmi jiný bod grafu.');
    const a = deleno(minus(y0, c), krat(x0, x0));
    if (nula(a)) throw new ChybaNK('Bod leží ve výšce vrcholu, parabolu neurčuje. Vezmi jiný bod.');
    f = nk('kvadraticka', a, c, { x: xn, y: yn, des });
    const tvar = nula(c) ? `${yn} = a${xn}^{2}` : `${yn} = a${xn}^{2} ${c.c < 0 ? '-' : '+'} ${tc(abs(c), des)}`;
    kroky.push({
      popis: nula(c)
        ? `Parabola má vrchol v počátku, a tak předpis hledáš ve tvaru ${$(`${yn} = a${xn}^{2}`)}. Dosaď souřadnice bodu ${$(A)} a vypočítej ${$('a')}:`
        : `Vrchol je ${$(`V[0;\\ ${tc(c, des)}]`)}, a tak předpis hledáš ve tvaru ${$(tvar)} (parabola posunutá o ${$(tc(abs(c), des))} ${c.c > 0 ? 'nahoru' : 'dolů'}). Dosaď souřadnice bodu ${$(A)} a vypočítej ${$('a')}:`,
      latex: `\\begin{aligned} ${tc(y0, des)} &= a \\cdot ${texNaDruhou(x0, des)}${nula(c) ? '' : ` ${c.c < 0 ? '-' : '+'} ${tc(abs(c), des)}`} \\\\ ${tc(minus(y0, c), des)} &= ${tc(krat(x0, x0), des)}a \\\\ a &= ${tc(minus(y0, c), des)} : ${tc(krat(x0, x0), des)} = ${tc(a, des)} \\end{aligned}`,
    });
  }
  const zaverTex = texZakladNK(f);
  kroky.push({ popis: `Dosaď ${$(druh === 'neprima' ? `k = ${tc(f.a, des)}` : `a = ${tc(f.a, des)}`)} do předpisu:`, latex: zaverTex });
  const d = dosazeni(f, x0)!;
  kroky.push({ popis: `Zkouška: dosaď ${$(`${xn} = ${tc(x0, des)}`)}. Musí vyjít ${$(tc(y0, des))}.`, latex: d.tex });
  let graf: GrafFunkceZadani | undefined;
  if (volby.graf ?? true) {
    const body: BodG[] = [{ x: num(x0), y: num(y0), jmeno: jm, barva: 2 }];
    if (druh === 'kvadraticka' && !nula(c)) body.push({ x: 0, y: num(c), jmeno: 'V', barva: 2, popisek: 'vpravoDole' });
    graf = grafNK([f.f], body, { vzor: xsGrafu(f).map((x) => [num(x), num(hodnota(f, x)!)]) });
    kroky.push({ popis: `Graf prochází bodem ${$(jm)}.`, grafFunkce: graf });
  }
  return { kroky, zadaniTex: A, zaverTex, f, graf };
}

// ---------------------------------------------------------------------------
// Druh funkce z předpisu a z tabulky

/** Možnosti při určování druhu (pořadí = index odpovědi). */
export const MOZNOSTI_DRUHU = ['Lineární funkce', 'Nepřímá úměrnost', 'Kvadratická funkce', 'Žádná z nich'];
const indexDruhu = (d: Druh): number => (d === 'prima' || d === 'linearni' || d === 'konstantni' ? 0 : d === 'neprima' ? 1 : d === 'kvadraticka' || d === 'kvadratickaObecna' ? 2 : 3);

/** Druh funkce podle předpisu: lineární, nepřímá úměrnost, kvadratická, nebo jiná. */
export function druhPredpisuPostup(zapis: string): ReseniNK & { druh: Druh; spravne: number } {
  const f = prectiFunkci(zapis);
  const r = rozpoznej(f);
  const xn = f.x;
  const kroky: Krok[] = [];
  if (r.mn) {
    const t = texV(f.u);
    const u = upravPostup(f.u);
    if (t !== u.vysTex) kroky.push({ popis: 'Nejdřív předpis uprav:', latex: `${f.y} = ${t} = ${u.vysTex}` });
  }
  let popis: string;
  switch (r.druh) {
    case 'prima':
    case 'linearni':
    case 'konstantni':
      popis = `${xn === 'x' ? 'Proměnná' : `Proměnná ${$(xn)}`} je v předpisu nejvýš v první mocnině a není ve jmenovateli: předpis má tvar ${$(`${f.y} = k${xn} + q`)}, a tak je to lineární funkce${r.druh === 'prima' ? ' (s q = 0 přímá úměrnost)' : r.druh === 'konstantni' ? ' (s k = 0 konstantní)' : ''}. Grafem je přímka.`;
      break;
    case 'neprima':
      popis = `Proměnná ${$(xn)} je ve jmenovateli a předpis jde zapsat jako ${$(`${f.y} = \\frac{k}{${xn}}`)} s ${$(`k = ${tc(r.k!, f.des)}`)}: součin ${$(`${xn} \\cdot ${f.y}`)} je pořád ${$(tc(r.k!, f.des))}. Je to nepřímá úměrnost, grafem je hyperbola.`;
      break;
    case 'kvadraticka':
      popis = `Nejvyšší mocnina ${$(xn)} je druhá a předpis má tvar ${$(`${f.y} = a${xn}^{2}${nula(r.c!) ? '' : ' + c'}`)} s ${$(`a = ${tc(r.a!, f.des)}`)}${nula(r.c!) ? '' : ` a ${$(`c = ${tc(r.c!, f.des)}`)}`}. Je to kvadratická funkce, grafem je parabola.`;
      break;
    case 'kvadratickaObecna':
      popis = `Nejvyšší mocnina ${$(xn)} je druhá: je to kvadratická funkce, grafem je parabola. (Člen s první mocninou ${$(xn)} parabolu posune i do strany, to se učí až na střední škole.)`;
      break;
    default:
      popis = r.mn
        ? `V předpisu je ${$(`${xn}^{3}`)}: není to lineární, nepřímá úměrnost ani kvadratická funkce.`
        : `Proměnná ${$(xn)} je ve jmenovateli, ale součin ${$(`${xn} \\cdot ${f.y}`)} není pořád stejný (třeba ${$(`${xn}^{2}`)} ve jmenovateli nebo číslo přičtené ke zlomku). Není to nepřímá úměrnost, ani lineární nebo kvadratická funkce.`;
  }
  kroky.push({ popis });
  const spravne = indexDruhu(r.druh);
  return { kroky, zadaniTex: f.zadaniTex, zaverTex: `\\text{${MOZNOSTI_DRUHU[spravne]}}`, druh: r.druh, spravne };
}

/** Rozbor tabulky: lineární funkce, nepřímá úměrnost, kvadratická funkce y = ax² + c, nebo nic z toho. */
export function tabulkaDruhPostup(xs: Zlomek[], ys: Zlomek[], volby: { x?: string; y?: string } = {}): ReseniNK & { druh: 'linearni' | 'prima' | 'neprima' | 'kvadraticka' | 'jina'; spravne: number; predpis?: string } {
  const xn = volby.x ?? 'x';
  const yn = volby.y ?? 'y';
  const zadaniTex = texTabulky(xn, yn, xs.map((v) => tc(v, true)), ys.map((v) => tc(v, true)));
  const kroky: Krok[] = [];
  const t = (v: Zlomek) => tc(v, true);
  const tZ = (v: Zlomek) => tcZ(v, true);
  // 1. lineární: podíl změn je stálý
  const ks: Zlomek[] = [];
  const radky: string[] = [];
  for (let i = 0; i + 1 < xs.length; i++) {
    const k = deleno(minus(ys[i + 1], ys[i]), minus(xs[i + 1], xs[i]));
    ks.push(k);
    radky.push(`\\frac{${t(ys[i + 1])} - ${tZ(ys[i])}}{${t(xs[i + 1])} - ${tZ(xs[i])}} = ${t(k)}`);
  }
  const lin = ks.every((k) => rovno(k, ks[0]));
  kroky.push({ popis: `Lineární funkce? Podíl změny ${$(yn)} a změny ${$(xn)} by musel být pořád stejný (směrnice):`, latex: `\\begin{gathered} ${radky.join(' \\\\ ')} \\end{gathered}` });
  if (lin) {
    const k = ks[0];
    const q = minus(ys[0], krat(k, xs[0]));
    const pr = `${yn} = ${texV(prectiVyraz(`${textCisla(k)}*${xn} + ${textCisla(q)}`.replace('+ -', '- ')))}`;
    kroky.push({ popis: `Podíly jsou stejné: je to lineární funkce s ${$(`k = ${t(k)}`)}${nula(q) ? ' a q = 0, tedy přímá úměrnost' : ''}. Body leží na přímce.` });
    return { kroky, zadaniTex, zaverTex: `\\text{${MOZNOSTI_DRUHU[0]}}`, druh: nula(q) ? 'prima' : 'linearni', spravne: 0, predpis: pr };
  }
  kroky.push({ popis: 'Podíly se liší: lineární funkce to není, body na přímce neleží.' });
  // 2. nepřímá úměrnost: součin x · y je stálý
  if (xs.every((x) => !nula(x)) && ys.every((y) => !nula(y))) {
    const s = xs.map((x, i) => krat(x, ys[i]));
    const ok = s.every((v) => rovno(v, s[0]));
    kroky.push({ popis: `Nepřímá úměrnost? Součin ${$(`${xn} \\cdot ${yn}`)} by musel být ve všech sloupcích stejný:`, latex: xs.map((x, i) => `${tZ(x)} \\cdot ${tZ(ys[i])} = ${t(s[i])}`).join(',\\quad ') });
    if (ok) {
      const f = nk('neprima', s[0], 0, { x: xn, y: yn, des: true });
      kroky.push({ popis: `Součin je pořád ${$(t(s[0]))}: je to nepřímá úměrnost s ${$(`k = ${t(s[0])}`)}, předpis ${$(texZakladNK(f))}.` });
      return { kroky, zadaniTex, zaverTex: `\\text{${MOZNOSTI_DRUHU[1]}: } ${texZakladNK(f)}`, druh: 'neprima', spravne: 1, predpis: texZakladNK(f) };
    }
    kroky.push({ popis: 'Součiny se liší: nepřímá úměrnost to není.' });
  } else kroky.push({ popis: `V tabulce je nula, a tak to nepřímá úměrnost být nemůže: ${$(xn)} ani ${$(yn)} u ní nulové být nemůže.` });
  // 3. kvadratická y = ax² + c
  const i0 = xs.findIndex((x) => nula(x));
  let c: Zlomek | null = i0 >= 0 ? ys[i0] : null;
  if (c === null) {
    const i = 0;
    const j = xs.findIndex((x) => !rovno(krat(x, x), krat(xs[0], xs[0])));
    if (j > 0) {
      const a = deleno(minus(ys[j], ys[i]), minus(krat(xs[j], xs[j]), krat(xs[i], xs[i])));
      c = minus(ys[i], krat(a, krat(xs[i], xs[i])));
    }
  }
  if (c !== null) {
    const idx = xs.map((_, i) => i).filter((i) => !nula(xs[i]));
    const pod = idx.map((i) => deleno(minus(ys[i], c!), krat(xs[i], xs[i])));
    const ok = pod.every((p) => rovno(p, pod[0])) && !nula(pod[0]);
    const posun = !nula(c);
    kroky.push({
      popis: posun
        ? `Kvadratická funkce ${$(`${yn} = a${xn}^{2} + c`)}? ${i0 >= 0 ? `Pro ${$(`${xn} = 0`)} je ${$(`${yn} = ${t(c)}`)}, a tak by bylo ${$(`c = ${t(c)}`)}` : `Z prvních sloupců by vyšlo ${$(`c = ${t(c)}`)}`}. Podíl ${$(`(${yn} - c) : ${xn}^{2}`)} by pak musel být pořád stejný:`
        : `Kvadratická funkce ${$(`${yn} = a${xn}^{2}`)}? ${i0 >= 0 ? `Pro ${$(`${xn} = 0`)} je ${$(`${yn} = 0`)}, to sedí. ` : ''}Podíl ${$(`${yn} : ${xn}^{2}`)} by musel být pořád stejný (${$(yn)} je přímo úměrné druhé mocnině ${$(xn)}):`,
      latex: idx.map((i, n) => (posun ? `(${t(ys[i])} - ${tZ(c!)}) : ${texNaDruhou(xs[i], true)} = ${t(pod[n])}` : `${t(ys[i])} : ${texNaDruhou(xs[i], true)} = ${t(pod[n])}`)).join(',\\quad '),
    });
    if (ok) {
      const f = nk('kvadraticka', pod[0], c, { x: xn, y: yn, des: true });
      kroky.push({ popis: `Podíl je pořád ${$(t(pod[0]))}: je to kvadratická funkce s ${$(`a = ${t(pod[0])}`)}, předpis ${$(texZakladNK(f))}. Body leží na parabole.${idx.length < xs.length || xs.some((x, i) => xs.some((x2, j) => j !== i && rovno(x2, neg(x)))) ? ` Všimni si souměrnosti: opačná ${$(xn)} mají stejné ${$(yn)}.` : ''}` });
      return { kroky, zadaniTex, zaverTex: `\\text{${MOZNOSTI_DRUHU[2]}: } ${texZakladNK(f)}`, druh: 'kvadraticka', spravne: 2, predpis: texZakladNK(f) };
    }
    kroky.push({ popis: 'Podíly se liší: kvadratická funkce bez členu s první mocninou to není.' });
  }
  kroky.push({ popis: 'Tabulka nepatří žádné z těchto funkcí.' });
  return { kroky, zadaniTex, zaverTex: `\\text{${MOZNOSTI_DRUHU[3]}}`, druh: 'jina', spravne: 3 };
}

// ---------------------------------------------------------------------------
// Přiřazování: předpis ke grafu, graf k předpisu, předpis k tabulce

const TVAR: Record<number, string> = { 0: 'přímka', 1: 'hyperbola', 2: 'parabola', 3: 'jiná křivka' };
const TVAR_2P: Record<number, string> = { 0: 'přímku', 1: 'hyperbolu', 2: 'parabolu', 3: 'jinou křivku' };

/** Body grafu v mřížce (celá x i y) v rozsahu, nejdřív blízko počátku. */
export function bodyVMrizce(f: FunkceP, rx: [number, number], ry: [number, number], n = 2): [number, number][] {
  const out: [number, number][] = [];
  for (const x of [1, -1, 2, -2, 3, -3, 4, -4, 0, 5, -5, 6, -6]) {
    if (x < rx[0] || x > rx[1]) continue;
    const h = hodnotaPresne(f, z(x));
    if (!h || h.j !== 1 || h.c < ry[0] || h.c > ry[1]) continue;
    out.push([x, h.c]);
    if (out.length >= n) break;
  }
  return out;
}

const textBodu = (b: [number, number]) => `[${tc(z(b[0]))};\\ ${tc(z(b[1]))}]`;

/** Který předpis patří ke grafu: nejdřív podle tvaru (přímka, hyperbola, parabola), pak podle bodů. */
export function predpisKGrafuPostup(spravna: FunkceP, kandidati: FunkceP[], rx: [number, number] = [-6, 6], ry: [number, number] = [-6, 6]): ReseniNK & { spravne: number } {
  const ds = kandidati.map((f) => indexDruhu(rozpoznej(f).druh));
  const d0 = indexDruhu(rozpoznej(spravna).druh);
  const body = bodyVMrizce(spravna, rx, ry);
  const graf = grafNK([spravna], body.map(([x, y]) => ({ x, y, barva: 2 })), { x: rx, y: ry });
  const kroky: Krok[] = [
    {
      popis: `Nejdřív podle tvaru: grafem lineární funkce je přímka, nepřímé úměrnosti hyperbola (dvě větve, osy neprotíná), kvadratické funkce parabola (souměrná podle osy y, s vrcholem). Na obrázku je ${TVAR[d0]}${d0 === 2 ? ` otevřená ${hodnotaPresne(spravna, z(1))!.c / hodnotaPresne(spravna, z(1))!.j > hodnotaPresne(spravna, z(0))!.c / hodnotaPresne(spravna, z(0))!.j ? 'nahoru' : 'dolů'}` : d0 === 1 ? ` ${num(hodnotaPresne(spravna, z(1))!) > 0 ? 've I. a III. kvadrantu' : 've II. a IV. kvadrantu'}` : ''}. Pak z grafu přečti body, které leží přesně v mřížce: ${body.map((b) => $(textBodu(b))).join(' a ')}.`,
      grafFunkce: graf,
    },
  ];
  let spravne = -1;
  kandidati.forEach((f, i) => {
    if (ds[i] !== d0) {
      kroky.push({ popis: `${$(f.zadaniTex)}: grafem je ${TVAR[ds[i]]}, ne ${TVAR[d0]}. Nepatří.` });
      return;
    }
    const vadny = body.find(([x, y]) => {
      const h = hodnotaPresne(f, z(x));
      return !h || !rovno(h, z(y));
    });
    const dd = body.map(([x]) => `${f.y} = ${stranaPoDosazeni(f.u, { [f.x]: qZ(z(x)) }).tex}`);
    if (!vadny) {
      spravne = i;
      kroky.push({ popis: `${$(f.zadaniTex)}: grafem je ${TVAR[ds[i]]} a oba body sedí. Patří ke grafu.`, latex: `\\begin{gathered} ${dd.join(' \\\\ ')} \\end{gathered}` });
    } else {
      const h = hodnotaPresne(f, z(vadny[0]))!;
      kroky.push({ popis: `${$(f.zadaniTex)}: ${TVAR[ds[i]]} to je, ale pro ${$(`x = ${vadny[0]}`)} vyjde ${$(`${f.y} = ${tc(h)}`)}, a graf prochází bodem ${$(textBodu(vadny))}. Nepatří.`, latex: `${f.y} = ${stranaPoDosazeni(f.u, { [f.x]: qZ(z(vadny[0])) }).tex}` });
    }
  });
  return { kroky, zadaniTex: spravna.zadaniTex, zaverTex: `\\text{${textPredpisu(kandidati[spravne])}}`, spravne, graf };
}

/** Který graf (a, b, c) patří k předpisu: podle tvaru a pak podle bodu, který z předpisu spočítáš. */
export function grafKPredpisuPostup(f: FunkceP, kandidati: FunkceP[], rx: [number, number] = [-6, 6], ry: [number, number] = [-6, 6], jmena = ['a', 'b', 'c', 'd']): ReseniNK & { spravne: number } {
  const d0 = indexDruhu(rozpoznej(f).druh);
  const ds = kandidati.map((g) => indexDruhu(rozpoznej(g).druh));
  const body = bodyVMrizce(f, rx, ry);
  const kroky: Krok[] = [{ popis: `Podle předpisu je to ${NAZEV[rozpoznej(f).druh]}, a tak hledáš ${TVAR_2P[d0]}. Z předpisu spočítej body grafu:`, latex: `\\begin{gathered} ${body.map(([x]) => `${f.y} = ${stranaPoDosazeni(f.u, { [f.x]: qZ(z(x)) }).tex}`).join(' \\\\ ')} \\end{gathered}` }];
  let spravne = -1;
  kandidati.forEach((g, i) => {
    if (ds[i] !== d0) {
      kroky.push({ popis: `Graf ${$(jmena[i])} je ${TVAR[ds[i]]}, ne ${TVAR[d0]}. Nepatří.` });
      return;
    }
    const vadny = body.find(([x, y]) => {
      const h = hodnotaPresne(g, z(x));
      return !h || !rovno(h, z(y));
    });
    if (!vadny) {
      spravne = i;
      kroky.push({ popis: `Graf ${$(jmena[i])} je ${TVAR[ds[i]]} a prochází body ${body.map((b) => $(textBodu(b))).join(' a ')}. Patří k předpisu.` });
    } else {
      const h = hodnotaPresne(g, z(vadny[0]));
      kroky.push({ popis: `Graf ${$(jmena[i])} je také ${TVAR[ds[i]]}, ale bodem ${$(textBodu(vadny))} neprochází${h ? `: pro ${$(`x = ${vadny[0]}`)} je na něm ${$(`y = ${tc(h)}`)}` : ''}. Nepatří.` });
    }
  });
  const graf = grafNK(kandidati, body.map(([x, y]) => ({ x, y, duty: true })), { x: rx, y: ry, jmena });
  kroky.push({ popis: 'Kontrola: spočítané body (kroužky) leží jen na jednom grafu.', grafFunkce: graf });
  return { kroky, zadaniTex: f.zadaniTex, zaverTex: `\\text{Graf ${jmena[spravne]}}`, spravne, graf };
}

/** Který předpis patří k tabulce: každé x z tabulky dosaď do předpisu a porovnej y. */
export function predpisKTabulcePostup(xs: Zlomek[], ys: Zlomek[], kandidati: FunkceP[]): ReseniNK & { spravne: number } {
  const zadaniTex = texTabulky('x', 'y', xs.map((v) => tc(v)), ys.map((v) => tc(v)));
  const kroky: Krok[] = [{ popis: 'Předpis patří k tabulce, když pro každé x z tabulky dá správné y. Stačí jedno x, pro které vyjde jiné y, a předpis můžeš vyřadit. Výhodné je začít číslem, které předpisy nejvíc rozliší.' }];
  let spravne = -1;
  kandidati.forEach((f, i) => {
    const j = xs.findIndex((x, n) => {
      const h = hodnotaPresne(f, x);
      return !h || !rovno(h, ys[n]);
    });
    if (j < 0) {
      spravne = i;
      kroky.push({ popis: `${$(f.zadaniTex)}: všechny sloupce sedí. Patří k tabulce.`, latex: `\\begin{gathered} ${xs.map((x) => `${f.y} = ${stranaPoDosazeni(f.u, { [f.x]: qZ(x) }).tex}`).join(' \\\\ ')} \\end{gathered}` });
    } else {
      const h = hodnotaPresne(f, xs[j]);
      kroky.push(
        h
          ? { popis: `${$(f.zadaniTex)}: pro ${$(`x = ${tc(xs[j])}`)} vyjde ${$(`y = ${tc(h)}`)}, ale v tabulce je ${$(`y = ${tc(ys[j])}`)}. Nepatří.`, latex: `${f.y} = ${stranaPoDosazeni(f.u, { [f.x]: qZ(xs[j]) }).tex}` }
          : { popis: `${$(f.zadaniTex)}: pro ${$(`x = ${tc(xs[j])}`)} by se dělilo nulou, ale v tabulce hodnota je. Nepatří.` },
      );
    }
  });
  return { kroky, zadaniTex, zaverTex: `\\text{${textPredpisu(kandidati[spravne])}}`, spravne };
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi: předpis

export interface OdpovedNK {
  druh: 'neprima' | 'kvadraticka';
  a: Zlomek;
  c: Zlomek;
  x: string;
  y: string;
}

/** Kontrola předpisu nepřímé úměrnosti nebo kvadratické funkce: „y = 12/x“, „12/x“, „y = 2x^2 - 3“. */
export function zkontrolujPredpisNK(o: OdpovedNK, vstup: string): Hodnoceni {
  const vz = o.druh === 'neprima' ? `${o.y} = 12/${o.x}` : `${o.y} = 2${o.x}^2`;
  if (!vstup.trim()) return { stav: 'neplatne', zprava: `Napiš předpis, třeba ${vz}.` };
  let f: FunkceP;
  try {
    f = prectiFunkci(vstup.replace(/:/g, '/'), { x: o.x, y: o.y });
  } catch (e) {
    if (e instanceof ChybaV) return { stav: 'neplatne', zprava: e.message };
    throw e;
  }
  if (promenne(f.u).length && f.x !== o.x) return { stav: 'neplatne', zprava: `Proměnná je ${o.x}: piš třeba ${vz}.` };
  const r = rozpoznej(f);
  if (o.druh === 'neprima') {
    if (r.druh !== 'neprima') {
      if (r.druh === 'prima' && rovno(r.k!, o.a)) return { stav: 'spatne', zprava: `Tohle je přímá úměrnost. U nepřímé úměrnosti je ${o.x} ve jmenovateli: ${o.y} = k/${o.x}.` };
      return { stav: 'spatne', zprava: `Hledáš nepřímou úměrnost: předpis ${o.y} = k/${o.x}, kde k je číslo.` };
    }
    if (rovno(r.k!, o.a)) return { stav: 'spravne', zprava: 'Správně!' };
    if (rovno(r.k!, neg(o.a))) return { stav: 'spatne', zprava: `Koeficient k má opačné znaménko. Graf leží ${o.a.c > 0 ? 've I. a III. kvadrantu, a tak k > 0' : 've II. a IV. kvadrantu, a tak k < 0'}.` };
    return { stav: 'spatne', zprava: `Tvar je správně, ale k nesedí. U nepřímé úměrnosti je k = ${o.x} · ${o.y} pro každý bod grafu.` };
  }
  if (r.druh !== 'kvadraticka') {
    if (r.druh === 'kvadratickaObecna') return { stav: 'spatne', zprava: `Vrchol paraboly je na ose ${o.y}, a tak v předpisu člen s ${o.x} v první mocnině není: ${o.y} = a${o.x}^2${nula(o.c) ? '' : ' + c'}.` };
    if (r.druh === 'prima' && rovno(r.k!, o.a)) return { stav: 'spatne', zprava: `Tohle je přímá úměrnost, graf by byl přímka. U paraboly je ${o.x} na druhou: ${o.y} = a${o.x}^2.` };
    return { stav: 'spatne', zprava: `Hledáš kvadratickou funkci: předpis ${o.y} = a${o.x}^2${nula(o.c) ? '' : ' + c'}.` };
  }
  const okA = rovno(r.a!, o.a);
  const okC = rovno(r.c!, o.c);
  if (okA && okC) return { stav: 'spravne', zprava: 'Správně!' };
  if (okA) return { stav: 'spatne', zprava: `Číslo a je správně, ale vrchol ne. Vrchol paraboly je [0; c]: c je hodnota pro ${o.x} = 0.` };
  if (okC && rovno(r.a!, neg(o.a))) return { stav: 'spatne', zprava: `Číslo a má opačné znaménko. Parabola je otevřená ${o.a.c > 0 ? 'nahoru, a tak a > 0' : 'dolů, a tak a < 0'}.` };
  if (okC) return { stav: 'spatne', zprava: `Vrchol sedí, číslo a ne. Dosaď bod grafu: a = (${o.y} − c) : ${o.x}².` };
  return { stav: 'spatne', zprava: SPATNE };
}

export function nahledNK(s: string): string | null {
  try {
    return prectiFunkci(s.replace(/:/g, '/')).zadaniTex;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

const cislo = (s: string | number): Zlomek => {
  const t = String(s).trim().replace('−', '-').replace(',', '.');
  if (t.includes('/')) {
    const [c, j] = t.split('/').map(Number);
    return z(c, j);
  }
  const d = (t.split('.')[1] ?? '').length;
  return z(Math.round(Number(t) * 10 ** d), 10 ** d);
};
type C = string | number;

export type ZadaniNK =
  /** hodnota funkce, např. {{ typ: 'hodnota', predpis: 'y = 12/x', x: -3 }} */
  | { typ: 'hodnota'; predpis: string; x: C; des?: boolean }
  /** tabulka hodnot, např. {{ typ: 'tabulka', predpis: 'y = 2x^2', xs: [-2, -1, 0, 1, 2], graf: true }} */
  | { typ: 'tabulka'; predpis: string; xs: C[]; graf?: boolean; des?: boolean }
  /** graf z tabulky a popis tvaru */
  | { typ: 'graf'; predpis: string }
  /** vlastnosti: D, H, kvadranty, vrchol, monotonie, souměrnost, průsečíky */
  | { typ: 'vlastnosti'; predpis: string }
  /** leží bod na grafu? */
  | { typ: 'naGrafu'; predpis: string; bod: [C, C] }
  /** pro která x má funkce hodnotu y */
  | { typ: 'hodnotaX'; predpis: string; y: C; kladne?: boolean; des?: boolean }
  /** předpis z bodu (u paraboly s vrcholem [0; c]) */
  | { typ: 'zBodu'; druh: 'neprima' | 'kvadraticka'; bod: [C, C]; c?: C; x?: string; y?: string; des?: boolean; graf?: boolean }
  /** druh funkce z předpisu */
  | { typ: 'druh'; predpis: string }
  /** druh funkce z tabulky */
  | { typ: 'tabulkaDruh'; xs: C[]; ys: C[]; x?: string; y?: string }
  /** který předpis patří ke grafu (graf prvního předpisu ze seznamu, nebo spravny) */
  | { typ: 'predpisKGrafu'; predpisy: string[]; spravny?: number }
  /** který graf patří k předpisu */
  | { typ: 'grafKPredpisu'; predpis: string; grafy: string[] }
  /** který předpis patří k tabulce */
  | { typ: 'predpisKTabulce'; xs: C[]; ys: C[]; predpisy: string[] };

export function resNK(zd: ZadaniNK): { r: ReseniNK; titulek: string[] } {
  switch (zd.typ) {
    case 'hodnota': {
      const f = prectiNK(zd.predpis, { des: zd.des });
      const x0 = cislo(zd.x);
      return { r: hodnotaPostup(f, x0), titulek: ['hodnota funkce ', texNK(f), ' pro ', `${f.x} = ${tc(x0, f.des)}`] };
    }
    case 'tabulka': {
      const f = prectiNK(zd.predpis, { des: zd.des });
      return { r: tabulkaPostup(f, zd.xs.map(cislo), { graf: zd.graf }), titulek: ['tabulka hodnot funkce ', texNK(f)] };
    }
    case 'graf': {
      const f = prectiNK(zd.predpis);
      return { r: grafPostup(f), titulek: ['graf funkce ', texNK(f)] };
    }
    case 'vlastnosti': {
      const f = prectiNK(zd.predpis);
      return { r: vlastnostiPostup(f), titulek: ['vlastnosti funkce ', texNK(f)] };
    }
    case 'naGrafu': {
      const f = prectiNK(zd.predpis);
      const [bx, by] = zd.bod.map(cislo);
      return { r: naGrafuPostup(f, bx, by), titulek: ['leží bod ', `B[${tc(bx, f.des)};\\ ${tc(by, f.des)}]`, ' na grafu funkce ', texNK(f), '?'] };
    }
    case 'hodnotaX': {
      const f = prectiNK(zd.predpis, { des: zd.des });
      const y0 = cislo(zd.y);
      return { r: hodnotaXPostup(f, y0, { kladne: zd.kladne }), titulek: ['pro která ', f.x, ' má funkce ', texNK(f), ' hodnotu ', tc(y0, f.des), '?'] };
    }
    case 'zBodu': {
      const b = zd.bod.map(cislo) as [Zlomek, Zlomek];
      const r = zBoduPostup(zd.druh, b, { c: zd.c !== undefined ? cislo(zd.c) : undefined, x: zd.x, y: zd.y, des: zd.des, graf: zd.graf });
      return { r, titulek: [zd.druh === 'neprima' ? 'předpis nepřímé úměrnosti, jejíž graf prochází bodem ' : 'předpis kvadratické funkce, jejíž graf prochází bodem ', r.zadaniTex] };
    }
    case 'druh': {
      const r = druhPredpisuPostup(zd.predpis);
      return { r, titulek: ['jaká je to funkce: ', r.zadaniTex, '?'] };
    }
    case 'tabulkaDruh': {
      const r = tabulkaDruhPostup(zd.xs.map(cislo), zd.ys.map(cislo), zd);
      return { r, titulek: ['jaké funkci patří tabulka?'] };
    }
    case 'predpisKGrafu': {
      const fs = zd.predpisy.map((p) => prectiFunkci(p));
      const r = predpisKGrafuPostup(fs[zd.spravny ?? 0], fs);
      return { r, titulek: ['který předpis patří ke grafu?'] };
    }
    case 'grafKPredpisu': {
      const f = prectiFunkci(zd.predpis);
      const r = grafKPredpisuPostup(f, zd.grafy.map((p) => prectiFunkci(p)));
      return { r, titulek: ['který graf patří k funkci ', f.zadaniTex, '?'] };
    }
    case 'predpisKTabulce': {
      const r = predpisKTabulcePostup(zd.xs.map(cislo), zd.ys.map(cislo), zd.predpisy.map((p) => prectiFunkci(p)));
      return { r, titulek: ['který předpis patří k tabulce?'] };
    }
  }
}
