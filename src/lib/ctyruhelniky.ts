// Čtyřúhelníky (téma 2.31): třídění podle rovnoběžnosti stran (rovnoběžníky, lichoběžníky,
// různoběžníky), druhy rovnoběžníků (čtverec, obdélník, kosočtverec, kosodélník) a lichoběžníků
// (obecný, rovnoramenný, pravoúhlý), vlastnosti stran, úhlů a úhlopříček, osy a střed souměrnosti,
// součet vnitřních úhlů 360°, úhly rovnoběžníku a lichoběžníku, úhly s úhlopříčkami v kosočtverci
// a obdélníku, obvod. Úhly počítá knihovna uhly.ts (přesně ve vteřinách), délky jsou přesná
// racionální čísla (mocniny-deseti.ts). Geometrie pro obrázky a model (třídění, úhly, úhlopříčky
// a osy souměrnosti z vrcholů) je v reálných číslech.
//
// Pojmy, vztahy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-003-ZV9-007 „Rozpozná geometrické útvary a využívá jejich vlastnosti
//     k řešení problémů.“: Na začátku „Rozpozná a pojmenuje typy n-úhelníků.“, Splněno „Používá
//     definující vlastnosti dvourozměrných útvarů pro jejich klasifikaci.“;
//   - O. Odvárko, J. Robová: Čtyřúhelníky pod mikroskopem, Matematika – fyzika – informatika 24
//     (2015), 321–330 (MFF UK; O. Odvárko je autor učebnice Matematika pro 7. ročník ZŠ, Prometheus):
//     „ve školské matematice je rovnoběžník definován jako čtyřúhelník, jehož každé dvě protější
//     strany jsou navzájem rovnoběžné“; třídění rovnoběžníků na „Pravoúhelníky“ (čtverce
//     a „¬Čtverce, tj. Obdélníky“) a „Kosoúhelníky“; rozklad čtyřúhelníků „podle počtu dvojic
//     rovnoběžných stran“; tabulka vlastností (čtverec, obdélník, kosočtverec, kosodélník): protější
//     strany rovnoběžné a shodné, protější úhly shodné, „Součet velikostí každých dvou sousedních
//     úhlů je 180°“, „Úhlopříčky se půlí“ u všech čtyř; „Každé dvě sousední strany jsou shodné“ jen
//     čtverec a kosočtverec; „Všechny vnitřní úhly jsou pravé“ a „Úhlopříčky mají stejnou délku“ jen
//     čtverec a obdélník; „Úhlopříčky jsou k sobě kolmé“ a „Úhlopříčky půlí příslušné vnitřní úhly“
//     jen čtverec a kosočtverec; zdůvodnění přes střídavé a souhlasné úhly; kolmé úhlopříčky má
//     i deltoid, shodné úhlopříčky i rovnoramenný lichoběžník; „některé deltoidy a některé další
//     různoběžníky“;
//   - Wikipedie (cs), Čtyřúhelník: rovnoběžník „má protější … strany rovnoběžné v každé z obou
//     dvojic“, lichoběžník „pouze v jedné z obou dvojic“, různoběžník „žádné dvě strany nejsou
//     rovnoběžné“; nekonvexní čtyřúhelník „má právě jeden úhel větší než 180°“; Rovnoběžník:
//     „Součet velikostí vnitřních úhlů čtyřúhelníku je 360°“, „Protější strany rovnoběžníku jsou
//     shodné“, „Protější úhly rovnoběžníku jsou shodné“, „součet dvou sousedních úhlů je 180°“,
//     „Úhlopříčky rovnoběžníku se vzájemně půlí.“, „Čtyřúhelník je rovnoběžník, právě když má střed
//     souměrnosti.“; Obdélník: „Úhlopříčky obdélníku se půlí a jsou stejně dlouhé.“, dvě osy
//     souměrnosti; Kosočtverec: úhlopříčky „se navzájem půlí a jsou na sebe kolmé“, „dvě osy
//     souměrnosti, kterými jsou úhlopříčky“; Lichoběžník: „Rovnoběžné strany lichoběžníku se nazývají
//     základny a různoběžné strany ramena“, „Součet vnitřních úhlů při každém rameni lichoběžníku je
//     úhel přímý.“, „Úhlopříčky lichoběžníku se navzájem nepůlí.“, rovnoramenný: „ramena jsou
//     shodná“, pravoúhlý: „jedno rameno svírá se základnou pravý úhel“, rovnoramenný je „osově
//     souměrný podle jediné přímky, spojnice středů základen“ a má „shodná ramena, úhlopříčky i úhly
//     při základnách“; Deltoid: „dvě dvojice shodných sousedních stran“, „Úhlopříčky deltoidu jsou na
//     sebe kolmé.“, jediná osa souměrnosti (úhlopříčka);
//   - Wikipedia (en), Quadrilateral: „The interior angles of a simple (and planar) quadrilateral ABCD
//     add up to 360 degrees“, S = (n − 2) · 180°, konvexní: všechny úhly menší než 180° a obě
//     úhlopříčky uvnitř; nekonvexní: jeden úhel větší než 180°, jedna úhlopříčka vně; Trapezoid:
//     výlučná definice „exactly one pair of parallel sides“ (v ČR, viz výše) a zahrnující „at least
//     one pair“, „The parallel sides are called the bases“, „The other two sides are called the
//     legs“; Isosceles trapezoid: „The base angles … are equal“, „The diagonals … have the same
//     length“, jedna osa souměrnosti; Rhombus: „The two diagonals of a rhombus are perpendicular“,
//     „Its diagonals bisect opposite angles.“; Rectangle: úhlopříčky „equal in length and bisect each
//     other“, „two lines of reflectional symmetry and rotational symmetry of order 2“; Square: čtyři
//     osové souměrnosti, úhlopříčky „equal … bisect each other, meeting at 90°“; Kite: „reflection
//     symmetry across one of its diagonals“, kolmé úhlopříčky; Parallelogram: „Adjacent angles are
//     supplementary.“, „The diagonals bisect each other.“, rovnoběžník s právě dvěma osami
//     „must be a rhombus or an oblong“, se čtyřmi osami je čtverec;
//   - PdF MU, materiály k didaktice čtyřúhelníků (is.muni.cz): součet vnitřních úhlů čtyřúhelníku
//     je 360°, zdůvodnění úhlopříčkou rozdělující čtyřúhelník na dva trojúhelníky; rovnoběžníky
//     „pravoúhlé (obdélník nebo čtverec) a kosoúhlé (kosodélník nebo kosočtverec)“, „kosodélník je
//     kosoúhlý rovnoběžník, který nemá stejné délky sousedních stran“; „úhlopříčky mají stejnou
//     délku: čtverec, obdélník; … se navzájem půlí: čtverec, obdélník, kosočtverec, kosodélník; …
//     jsou k sobě kolmé: čtverec, kosočtverec“; „Lichoběžníku v obecném případě nelze kružnici ani
//     vepsat ani opsat.“
// Jednotlivé zdroje se liší jen v tom, zda je čtverec zvláštním obdélníkem (Wikipedie cs, Obdélník)
// nebo zda má obdélník sousední strany různé (Odvárko–Robová, PdF MU). Web drží školské třídění
// (obdélník ≠ čtverec), ale výslovně říká, že čtverec má všechny vlastnosti obdélníku i kosočtverce.
// Výsledky testy porovnávají se zdroji a s nezávislým výpočtem ze souřadnic (ctyruhelniky.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { STUPEN, texU, textU, uhel, vypocetPostup, ChybaU } from './uhly.ts';
import { kratR, plusR, prectiCislo, delR, r, texR, textR, type R } from './mocniny-deseti.ts';

export class ChybaC extends Error {}

// ---------------------------------------------------------------------------
// Druhy a vlastnosti

export type Skupina = 'rovnoběžník' | 'lichoběžník' | 'různoběžník';
export const SKUPINY: Skupina[] = ['rovnoběžník', 'lichoběžník', 'různoběžník'];

export type Druh =
  | 'čtverec'
  | 'obdélník'
  | 'kosočtverec'
  | 'kosodélník'
  | 'obecný lichoběžník'
  | 'rovnoramenný lichoběžník'
  | 'pravoúhlý lichoběžník'
  | 'deltoid'
  | 'různoběžník';

export const DRUHY: Druh[] = ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník', 'obecný lichoběžník', 'rovnoramenný lichoběžník', 'pravoúhlý lichoběžník', 'deltoid', 'různoběžník'];
export const ROVNOBEZNIKY: Druh[] = ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník'];
export const LICHOBEZNIKY: Druh[] = ['obecný lichoběžník', 'rovnoramenný lichoběžník', 'pravoúhlý lichoběžník'];

/** Jména pro pojmenování útvaru (bez rozlišení druhů lichoběžníku a deltoidu). */
export const NAZVY = ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník', 'lichoběžník', 'různoběžník'] as const;
export type Nazev = (typeof NAZVY)[number];

export function skupinaDruhu(d: Druh): Skupina {
  if (ROVNOBEZNIKY.includes(d)) return 'rovnoběžník';
  if (LICHOBEZNIKY.includes(d)) return 'lichoběžník';
  return 'různoběžník';
}

export function nazevDruhu(d: Druh): Nazev {
  if (ROVNOBEZNIKY.includes(d)) return d as Nazev;
  if (LICHOBEZNIKY.includes(d)) return 'lichoběžník';
  return 'různoběžník';
}

/** 2. pád: „čtverce“, „rovnoramenného lichoběžníku“. */
export const DRUH_2P: Record<Druh, string> = {
  čtverec: 'čtverce',
  obdélník: 'obdélníku',
  kosočtverec: 'kosočtverce',
  kosodélník: 'kosodélníku',
  'obecný lichoběžník': 'obecného lichoběžníku',
  'rovnoramenný lichoběžník': 'rovnoramenného lichoběžníku',
  'pravoúhlý lichoběžník': 'pravoúhlého lichoběžníku',
  deltoid: 'deltoidu',
  různoběžník: 'různoběžníku',
};

export type Vlastnost =
  | 'protejsiRovnobezne'
  | 'protejsiShodne'
  | 'vseStranyShodne'
  | 'vsePrave'
  | 'protejsiUhlyShodne'
  | 'sousedni180'
  | 'pulíSe'
  | 'shodneUhlopricky'
  | 'kolmeUhlopricky'
  | 'pulíUhly'
  | 'stredove';

/** Vlastnost jako věta o útvaru („má … “). */
export const VLASTNOSTI: Record<Vlastnost, string> = {
  protejsiRovnobezne: 'obě dvojice protějších stran rovnoběžné',
  protejsiShodne: 'protější strany shodné',
  vseStranyShodne: 'všechny strany shodné',
  vsePrave: 'všechny vnitřní úhly pravé',
  protejsiUhlyShodne: 'protější úhly shodné',
  sousedni180: 'každé dva sousední úhly se součtem $180^\\circ$',
  pulíSe: 'úhlopříčky, které se navzájem půlí',
  shodneUhlopricky: 'úhlopříčky stejně dlouhé',
  kolmeUhlopricky: 'úhlopříčky navzájem kolmé',
  pulíUhly: 'úhlopříčky, které půlí vnitřní úhly',
  stredove: 'střed souměrnosti (je středově souměrný)',
};

/**
 * Tabulka vlastností (Odvárko–Robová, tab. 1, pro rovnoběžníky; Wikipedie pro lichoběžníky
 * a deltoid). Testy ji ověřují geometricky na vzorových útvarech.
 */
export const TABULKA: Record<Exclude<Druh, 'různoběžník'>, Record<Vlastnost, boolean> & { osy: number }> = {
  čtverec: { protejsiRovnobezne: true, protejsiShodne: true, vseStranyShodne: true, vsePrave: true, protejsiUhlyShodne: true, sousedni180: true, pulíSe: true, shodneUhlopricky: true, kolmeUhlopricky: true, pulíUhly: true, stredove: true, osy: 4 },
  obdélník: { protejsiRovnobezne: true, protejsiShodne: true, vseStranyShodne: false, vsePrave: true, protejsiUhlyShodne: true, sousedni180: true, pulíSe: true, shodneUhlopricky: true, kolmeUhlopricky: false, pulíUhly: false, stredove: true, osy: 2 },
  kosočtverec: { protejsiRovnobezne: true, protejsiShodne: true, vseStranyShodne: true, vsePrave: false, protejsiUhlyShodne: true, sousedni180: true, pulíSe: true, shodneUhlopricky: false, kolmeUhlopricky: true, pulíUhly: true, stredove: true, osy: 2 },
  kosodélník: { protejsiRovnobezne: true, protejsiShodne: true, vseStranyShodne: false, vsePrave: false, protejsiUhlyShodne: true, sousedni180: true, pulíSe: true, shodneUhlopricky: false, kolmeUhlopricky: false, pulíUhly: false, stredove: true, osy: 0 },
  'obecný lichoběžník': { protejsiRovnobezne: false, protejsiShodne: false, vseStranyShodne: false, vsePrave: false, protejsiUhlyShodne: false, sousedni180: false, pulíSe: false, shodneUhlopricky: false, kolmeUhlopricky: false, pulíUhly: false, stredove: false, osy: 0 },
  'rovnoramenný lichoběžník': { protejsiRovnobezne: false, protejsiShodne: false, vseStranyShodne: false, vsePrave: false, protejsiUhlyShodne: false, sousedni180: false, pulíSe: false, shodneUhlopricky: true, kolmeUhlopricky: false, pulíUhly: false, stredove: false, osy: 1 },
  'pravoúhlý lichoběžník': { protejsiRovnobezne: false, protejsiShodne: false, vseStranyShodne: false, vsePrave: false, protejsiUhlyShodne: false, sousedni180: false, pulíSe: false, shodneUhlopricky: false, kolmeUhlopricky: false, pulíUhly: false, stredove: false, osy: 0 },
  deltoid: { protejsiRovnobezne: false, protejsiShodne: false, vseStranyShodne: false, vsePrave: false, protejsiUhlyShodne: false, sousedni180: false, pulíSe: false, shodneUhlopricky: false, kolmeUhlopricky: true, pulíUhly: false, stredove: false, osy: 1 },
};

/**
 * U obecného lichoběžníku a deltoidu některé vlastnosti „obecně neplatí“, ale u zvláštního tvaru
 * platit mohou (např. kolmé úhlopříčky lichoběžníku). Tvrzení „každý … má …“ je pak nepravdivé.
 */
export const plati = (d: Exclude<Druh, 'různoběžník'>, v: Vlastnost) => TABULKA[d][v];

// ---------------------------------------------------------------------------
// Geometrie (reálná čísla) pro třídění, obrázky a model

export type Bod = [number, number];
export type Ctverice = [Bod, Bod, Bod, Bod];

const minus = (p: Bod, q: Bod): Bod => [p[0] - q[0], p[1] - q[1]];
const skal = (p: Bod, q: Bod) => p[0] * q[0] + p[1] * q[1];
const vekt = (p: Bod, q: Bod) => p[0] * q[1] - p[1] * q[0];
export const vzdal = (p: Bod, q: Bod) => Math.hypot(p[0] - q[0], p[1] - q[1]);
export const stred = (p: Bod, q: Bod): Bod => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

/** Strany AB, BC, CD, DA jako dvojice indexů vrcholů. */
export const STRANY: [number, number][] = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
];

/** Protínají se úsečky PQ a RS ve vnitřním bodě obou? */
function protinaji(P: Bod, Q: Bod, R: Bod, S: Bod, eps: number): boolean {
  const d1 = vekt(minus(Q, P), minus(R, P));
  const d2 = vekt(minus(Q, P), minus(S, P));
  const d3 = vekt(minus(S, R), minus(P, R));
  const d4 = vekt(minus(S, R), minus(Q, R));
  return ((d1 > eps && d2 < -eps) || (d1 < -eps && d2 > eps)) && ((d3 > eps && d4 < -eps) || (d3 < -eps && d4 > eps));
}

/** Plocha (kladná při vrcholech proti směru hodinových ručiček). */
export function orientovanaPlocha(T: Bod[]): number {
  let s = 0;
  for (let i = 0; i < T.length; i++) s += vekt(T[i], T[(i + 1) % T.length]);
  return s / 2;
}

/** Vnitřní úhly ve stupních u A, B, C, D; u nekonvexního je jeden větší než 180°. */
export function uhlyBodu(T: Ctverice): [number, number, number, number] {
  const o = Math.sign(orientovanaPlocha(T)) || 1;
  return T.map((V, i) => {
    const P = T[(i + 3) % 4];
    const Q = T[(i + 1) % 4];
    const u = minus(Q, V);
    const v = minus(P, V);
    // úhel od směru k dalšímu vrcholu ke směru k předchozímu (proti směru hodinových ručiček)
    let a = (Math.atan2(vekt(u, v), skal(u, v)) * 180) / Math.PI;
    if (o < 0) a = -a;
    if (a < 0) a += 360;
    return a;
  }) as [number, number, number, number];
}

export interface Analyza {
  /** čtyřúhelník se neprotíná sám se sebou a žádné tři vrcholy neleží na přímce */
  platny: boolean;
  konvexni: boolean;
  /** dvojice rovnoběžných protějších stran: [AB ∥ CD, BC ∥ DA] */
  rovnobezne: [boolean, boolean];
  /** kolik dvojic stran je rovnoběžných */
  dvojic: 0 | 1 | 2;
  skupina: Skupina;
  druh: Druh;
  /** délky stran AB, BC, CD, DA */
  strany: [number, number, number, number];
  /** skupiny shodných stran (indexy stran), aspoň po dvou */
  shodneStrany: number[][];
  /** pravé vnitřní úhly (indexy vrcholů) */
  prave: number[];
  uhly: [number, number, number, number];
  /** úhlopříčky AC a BD */
  uhlopricky: [number, number];
  pulíSe: boolean;
  shodneUhlopricky: boolean;
  kolmeUhlopricky: boolean;
  /** osy souměrnosti jako dvojice bodů */
  osy: [Bod, Bod][];
  stredove: boolean;
}

/** Rozbor čtyřúhelníku ABCD z vrcholů: třídění a vlastnosti (s relativní tolerancí). */
export function analyza(T: Ctverice, tol = 1e-9): Analyza {
  const L = Math.max(...T.flatMap((p) => T.map((q) => vzdal(p, q)))) || 1;
  const eps = tol * L * L;
  const s = STRANY.map(([i, j]) => vzdal(T[i], T[j])) as [number, number, number, number];
  const sv = STRANY.map(([i, j]) => minus(T[j], T[i]));
  const eq = (x: number, y: number) => Math.abs(x - y) <= tol * L;
  // tři vrcholy na přímce nebo křížení stran
  const kolinearni = [0, 1, 2, 3].some((i) => Math.abs(vekt(minus(T[(i + 1) % 4], T[i]), minus(T[(i + 3) % 4], T[i]))) <= eps);
  const krizi = protinaji(T[0], T[1], T[2], T[3], eps) || protinaji(T[1], T[2], T[3], T[0], eps);
  const platny = !kolinearni && !krizi;
  const z = [0, 1, 2, 3].map((i) => vekt(minus(T[(i + 1) % 4], T[i]), minus(T[(i + 2) % 4], T[(i + 1) % 4])));
  const konvexni = platny && (z.every((x) => x > 0) || z.every((x) => x < 0));
  const rovnobezne: [boolean, boolean] = [Math.abs(vekt(sv[0], sv[2])) <= eps, Math.abs(vekt(sv[1], sv[3])) <= eps];
  const dvojic = (Number(rovnobezne[0]) + Number(rovnobezne[1])) as 0 | 1 | 2;
  const prave = [0, 1, 2, 3].filter((i) => Math.abs(skal(minus(T[(i + 1) % 4], T[i]), minus(T[(i + 3) % 4], T[i]))) <= eps);
  // skupiny shodných stran
  const shodneStrany: number[][] = [];
  const pouzite = new Set<number>();
  for (let i = 0; i < 4; i++) {
    if (pouzite.has(i)) continue;
    const g = [i, ...[0, 1, 2, 3].filter((j) => j > i && eq(s[i], s[j]))];
    if (g.length > 1) {
      g.forEach((j) => pouzite.add(j));
      shodneStrany.push(g);
    }
  }
  const e = vzdal(T[0], T[2]);
  const f = vzdal(T[1], T[3]);
  const Sac = stred(T[0], T[2]);
  const Sbd = stred(T[1], T[3]);
  const pulíSe = vzdal(Sac, Sbd) <= tol * L;
  const shodneUhlopricky = eq(e, f);
  const kolmeUhlopricky = Math.abs(skal(minus(T[2], T[0]), minus(T[3], T[1]))) <= eps;

  let skupina: Skupina = dvojic === 2 ? 'rovnoběžník' : dvojic === 1 ? 'lichoběžník' : 'různoběžník';
  let druh: Druh;
  if (dvojic === 2) {
    const pravy = prave.length > 0;
    const sousedni = eq(s[0], s[1]);
    druh = pravy ? (sousedni ? 'čtverec' : 'obdélník') : sousedni ? 'kosočtverec' : 'kosodélník';
  } else if (dvojic === 1) {
    // ramena jsou strany, které nejsou rovnoběžné
    const [r1, r2] = rovnobezne[0] ? [1, 3] : [0, 2];
    druh = eq(s[r1], s[r2]) ? 'rovnoramenný lichoběžník' : prave.length ? 'pravoúhlý lichoběžník' : 'obecný lichoběžník';
  } else {
    druh = (eq(s[0], s[1]) && eq(s[2], s[3])) || (eq(s[1], s[2]) && eq(s[3], s[0])) ? 'deltoid' : 'různoběžník';
  }
  if (!platny) skupina = 'různoběžník';

  // osy souměrnosti: přímky úhlopříček a spojnice středů protějších stran
  const kandidati: [Bod, Bod][] = [
    [T[0], T[2]],
    [T[1], T[3]],
    [stred(T[0], T[1]), stred(T[2], T[3])],
    [stred(T[1], T[2]), stred(T[3], T[0])],
  ];
  const zrcadli = (P: Bod, X: Bod, Y: Bod): Bod => {
    const d = minus(Y, X);
    const t = skal(minus(P, X), d) / skal(d, d);
    const Pa: Bod = [X[0] + t * d[0], X[1] + t * d[1]];
    return [2 * Pa[0] - P[0], 2 * Pa[1] - P[1]];
  };
  const mnozinaSedi = (obrazy: Bod[]) => obrazy.every((p) => T.some((q) => vzdal(p, q) <= tol * L * 10));
  // osa musí zachovat i strany (vrcholy, které spolu sousedí, se zobrazí na sousední vrcholy)
  const zachovaStrany = (obrazy: Bod[]) =>
    STRANY.every(([i, j]) => {
      const a = T.findIndex((q) => vzdal(q, obrazy[i]) <= tol * L * 10);
      const b = T.findIndex((q) => vzdal(q, obrazy[j]) <= tol * L * 10);
      return a >= 0 && b >= 0 && (Math.abs(a - b) === 1 || Math.abs(a - b) === 3);
    });
  const osy: [Bod, Bod][] = [];
  if (platny) {
    for (const [X, Y] of kandidati) {
      if (vzdal(X, Y) <= tol * L) continue;
      const obrazy = T.map((p) => zrcadli(p, X, Y));
      if (!mnozinaSedi(obrazy) || !zachovaStrany(obrazy)) continue;
      // stejná přímka už je mezi osami?
      const stejna = osy.some(([P, Q]) => Math.abs(vekt(minus(Q, P), minus(X, P))) <= eps && Math.abs(vekt(minus(Q, P), minus(Y, P))) <= eps);
      if (!stejna) osy.push([X, Y]);
    }
  }
  const stredove = platny && pulíSe;
  return { platny, konvexni, rovnobezne, dvojic, skupina, druh, strany: s, shodneStrany, prave, uhly: uhlyBodu(T), uhlopricky: [e, f], pulíSe, shodneUhlopricky, kolmeUhlopricky, osy, stredove };
}

/** Vzorový čtyřúhelník daného druhu (do obrázků, kalkulačky a testů). */
export function vzorovy(d: Druh): Ctverice {
  switch (d) {
    case 'čtverec':
      return [[0, 0], [4, 0], [4, 4], [0, 4]];
    case 'obdélník':
      return [[0, 0], [6, 0], [6, 3.5], [0, 3.5]];
    case 'kosočtverec':
      return [[0, 0], [5, 0], [8, 4], [3, 4]];
    case 'kosodélník':
      return [[0, 0], [6, 0], [7.5, 3.5], [1.5, 3.5]];
    case 'obecný lichoběžník':
      return [[0, 0], [7, 0], [5, 3.5], [1, 3.5]];
    case 'rovnoramenný lichoběžník':
      return [[0, 0], [7, 0], [5.5, 3.5], [1.5, 3.5]];
    case 'pravoúhlý lichoběžník':
      return [[0, 0], [7, 0], [4.5, 3.5], [0, 3.5]];
    case 'deltoid':
      return [[3, 0], [5.5, 2], [3, 6], [0.5, 2]];
    case 'různoběžník':
      return [[0, 0], [6.5, 0.8], [5, 4], [1.2, 3.2]];
  }
}

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniC extends ReseniZobrazeni {
  zadaniTex: string;
  /** výsledný úhel ve vteřinách */
  uhel?: number;
  /** výsledná délka */
  delka?: R;
  /** výsledek slovem: druh útvaru */
  slovo?: string;
  /** počet (os souměrnosti) */
  pocet?: number;
}

/** Zápis úhlu pro knihovnu uhly.ts. */
const zapisU = (s: number) => textU(s).replace(/′/g, "'").replace(/″/g, "''");

function vnitrni(x: string, jmeno: string, max = 360): number {
  let s: number;
  try {
    s = uhel(x);
  } catch (e) {
    throw new ChybaC(e instanceof ChybaU ? e.message : `Úhlu ${jmeno} nerozumím.`);
  }
  if (s <= 0 || s >= max * STUPEN) throw new ChybaC(`Vnitřní úhel ${jmeno} musí být větší než 0° a menší než ${max}°.`);
  if (s === 180 * STUPEN) throw new ChybaC(`Úhel ${jmeno} nemůže mít 180°. Vrchol by ležel na straně a čtyřúhelník by se stal trojúhelníkem.`);
  return s;
}

const RECKE = ['\\alpha', '\\beta', '\\gamma', '\\delta'];

/** Kroky pro rozdíl „180° − x“ nebo „360° − x“, když x má minuty. */
function odectiOd(cele: number, x: number): Krok[] {
  return x % STUPEN ? vypocetPostup(`${cele}°`, '-', zapisU(x)).kroky : [];
}

/** Čtvrtý vnitřní úhel čtyřúhelníku ze tří známých: 360° − (α + β + γ). */
export function ctvrtyUhelPostup(a: string, b: string, c: string): ReseniC {
  const U = [vnitrni(a, 'α'), vnitrni(b, 'β'), vnitrni(c, 'γ')];
  if (U.filter((x) => x > 180 * STUPEN).length > 1) throw new ChybaC('Čtyřúhelník může mít nejvýš jeden úhel větší než 180°.');
  const s2 = U[0] + U[1];
  const s3 = s2 + U[2];
  if (s3 >= 360 * STUPEN) throw new ChybaC('Součet tří úhlů musí být menší než 360°. Na čtvrtý úhel by nic nezbylo.');
  const D = 360 * STUPEN - s3;
  if (D === 180 * STUPEN) throw new ChybaC('Čtvrtý úhel by měl 180°. Vrchol D by ležel na straně, vznikl by trojúhelník.');
  if (D > 180 * STUPEN && U.some((x) => x > 180 * STUPEN)) throw new ChybaC('Vyšly by dva úhly větší než 180°. Takový čtyřúhelník neexistuje.');
  const kroky: Krok[] = [];
  const minuty = U.some((x) => x % STUPEN);
  kroky.push({ popis: 'Úhlopříčka rozdělí čtyřúhelník na dva trojúhelníky. Každý má součet úhlů $180^\\circ$, proto je součet vnitřních úhlů čtyřúhelníku $2 \\cdot 180^\\circ = 360^\\circ$. Nejdřív sečti tři známé úhly:' });
  if (minuty) {
    kroky.push(...vypocetPostup(zapisU(U[0]), '+', zapisU(U[1])).kroky);
    kroky.push(...vypocetPostup(zapisU(s2), '+', zapisU(U[2])).kroky);
  }
  kroky.push({ popis: 'Tři známé úhly dohromady:', latex: `\\alpha + \\beta + \\gamma = ${texU(U[0])} + ${texU(U[1])} + ${texU(U[2])} = ${texU(s3)}` });
  if (s3 % STUPEN) {
    kroky.push({ popis: 'Na úhel $\\delta$ zbývá do $360^\\circ$. Odečti od $360^\\circ$:' });
    kroky.push(...odectiOd(360, s3));
  }
  if (D > 180 * STUPEN) kroky.push({ popis: 'Úhel $\\delta$ je větší než $180^\\circ$. Čtyřúhelník je nekonvexní, vrchol $D$ je „vmáčknutý“ dovnitř.' });
  kroky.push({ popis: 'Kontrola: všechny čtyři úhly dohromady dají plný úhel.', latex: `${texU(U[0])} + ${texU(U[1])} + ${texU(U[2])} + ${texU(D)} = 360^\\circ` });
  return {
    kroky,
    zadaniTex: `\\alpha = ${texU(U[0])},\\ \\beta = ${texU(U[1])},\\ \\gamma = ${texU(U[2])}`,
    zaverTex: `\\delta = 360^\\circ - ${texU(s3)} = ${texU(D)}`,
    uhel: D,
  };
}

export type HledanyU = 'beta' | 'gama' | 'delta';

/** Úhly rovnoběžníku z úhlu α: protější shodné, sousední dají 180°. */
export function rovnobeznikPostup(a: string, hledam: HledanyU | 'vse' = 'vse'): ReseniC & { uhly: number[] } {
  const A = vnitrni(a, 'α', 180);
  const B = 180 * STUPEN - A;
  const kroky: Krok[] = [];
  const sousedni = (): Krok[] => {
    const pod = odectiOd(180, A);
    return [{ popis: `Úhly $\\alpha$ a $\\beta$ jsou sousední, leží u téže strany $AB$. Strany $AD$ a $BC$ jsou rovnoběžné, proto mají sousední úhly rovnoběžníku dohromady $180^\\circ$${pod.length ? ':' : '.'}` }, ...pod];
  };
  const uhly = [A, B, A, B];
  if (hledam === 'gama') {
    kroky.push({ popis: 'Úhly $\\alpha$ a $\\gamma$ jsou protější. Protější úhly rovnoběžníku jsou shodné.' });
    kroky.push({ popis: 'Kontrola přes sousední úhly:', latex: `\\beta = 180^\\circ - ${texU(A)} = ${texU(B)},\\quad \\gamma = 180^\\circ - \\beta = ${texU(A)}` });
    return { kroky, zadaniTex: `\\alpha = ${texU(A)}`, zaverTex: `\\gamma = \\alpha = ${texU(A)}`, uhel: A, uhly };
  }
  kroky.push(...sousedni());
  if (hledam === 'delta') {
    kroky.push({ popis: 'Úhel $\\delta$ je také sousední k úhlu $\\alpha$ (u strany $AD$). Má proto stejnou velikost jako $\\beta$.' });
  } else if (hledam === 'vse') {
    kroky.push({ popis: 'Protější úhly jsou shodné: $\\gamma = \\alpha$ a $\\delta = \\beta$.', latex: `\\gamma = ${texU(A)},\\quad \\delta = \\beta` });
  }
  kroky.push({ popis: 'Kontrola: součet všech čtyř úhlů je $360^\\circ$.', latex: `${texU(A)} + ${texU(B)} + ${texU(A)} + ${texU(B)} = 360^\\circ` });
  const jm = hledam === 'delta' ? '\\delta' : hledam === 'vse' ? '\\beta = \\delta' : '\\beta';
  return { kroky, zadaniTex: `\\alpha = ${texU(A)}`, zaverTex: `${jm} = 180^\\circ - ${texU(A)} = ${texU(B)}`, uhel: B, uhly };
}

export type DruhL = 'obecny' | 'rovnoramenny' | 'pravouhly';

/**
 * Úhly lichoběžníku ABCD se základnami AB ∥ CD: při rameni AD je α + δ = 180°, při rameni BC
 * β + γ = 180°. Obecný: dané α a β; rovnoramenný: dané α (β = α); pravoúhlý: pravé úhly u A a D,
 * dané β.
 */
export function lichobeznikPostup(druh: DruhL, x: string, y: string | undefined, hledam: HledanyU): ReseniC & { uhly: number[] } {
  let A: number;
  let B: number;
  const kroky: Krok[] = [];
  if (druh === 'pravouhly') {
    A = 90 * STUPEN;
    B = vnitrni(x, 'β', 180);
    if (B === 90 * STUPEN) throw new ChybaC('S pravým úhlem i u vrcholu B by to byl obdélník, ne lichoběžník.');
    kroky.push({ popis: 'Pravoúhlý lichoběžník má rameno $AD$ kolmé k oběma základnám. Úhly $\\alpha$ a $\\delta$ jsou pravé.' });
  } else {
    A = vnitrni(x, 'α', 180);
    if (druh === 'rovnoramenny') {
      if (A === 90 * STUPEN) throw new ChybaC('Rovnoramenný lichoběžník s pravým úhlem při základně by měl všechny úhly pravé. Byl by to obdélník.');
      B = A;
      kroky.push({ popis: 'Rovnoramenný lichoběžník je souměrný podle osy, která prochází středy základen. Úhly při základně jsou proto shodné:', latex: `\\beta = \\alpha = ${texU(A)}` });
    } else {
      if (y === undefined) throw new ChybaC('Zadej i úhel β.');
      B = vnitrni(y, 'β', 180);
    }
  }
  const C = 180 * STUPEN - B;
  const D = 180 * STUPEN - A;
  const uhly = [A, B, C, D];
  const rameno = (jm: 'gama' | 'delta') => {
    const pod = odectiOd(180, jm === 'delta' ? A : B);
    const [u1, u2, ram] = jm === 'delta' ? ['\\alpha', '\\delta', 'AD'] : ['\\beta', '\\gamma', 'BC'];
    kroky.push({ popis: `Úhly $${u1}$ a $${u2}$ leží u téhož ramene $${ram}$. Základny $AB$ a $CD$ jsou rovnoběžné, proto mají úhly při rameni dohromady $180^\\circ$${pod.length ? ':' : '.'}` });
    kroky.push(...pod);
  };
  if (druh === 'pravouhly' && hledam === 'delta') throw new ChybaC('V pravoúhlém lichoběžníku je úhel δ pravý.');
  if (hledam === 'beta') {
    if (druh !== 'rovnoramenny') throw new ChybaC('Úhel β se dá dopočítat jen u rovnoramenného lichoběžníku.');
    kroky.push({ popis: 'Kontrola: součet všech čtyř úhlů je $360^\\circ$.', latex: `${uhly.map(texU).join(' + ')} = 360^\\circ` });
    return { kroky, zadaniTex: `\\alpha = ${texU(A)}`, zaverTex: `\\beta = \\alpha = ${texU(A)}`, uhel: B, uhly };
  }
  rameno(hledam === 'gama' ? 'gama' : 'delta');
  if (druh === 'rovnoramenny') kroky.push({ popis: `Úhly při kratší základně jsou také shodné: $\\gamma = \\delta = ${texU(C)}$.` });
  kroky.push({ popis: 'Kontrola: součet všech čtyř úhlů je $360^\\circ$.', latex: `${uhly.map(texU).join(' + ')} = 360^\\circ` });
  const zadaniTex = druh === 'obecny' ? `\\alpha = ${texU(A)},\\ \\beta = ${texU(B)}` : druh === 'pravouhly' ? `\\beta = ${texU(B)}` : `\\alpha = ${texU(A)}`;
  const zaverTex = hledam === 'gama' ? `\\gamma = 180^\\circ - ${texU(B)} = ${texU(C)}` : `\\delta = 180^\\circ - ${texU(A)} = ${texU(D)}`;
  return { kroky, zadaniTex, zaverTex, uhel: hledam === 'gama' ? C : D, uhly };
}

/** Kosočtverec ABCD s úhlem α: úhel úhlopříčky AC se stranou AB (α/2), nebo BD se stranou AB (β/2). */
export function kosoctverecPostup(a: string, hledam: 'AC' | 'BD'): ReseniC {
  const A = vnitrni(a, 'α', 180);
  if (A === 90 * STUPEN) throw new ChybaC('Kosočtverec nemá pravý úhel. S pravým úhlem by to byl čtverec, úhlopříčka by se stranou svírala 45°.');
  const B = 180 * STUPEN - A;
  const kroky: Krok[] = [];
  let vysl: number;
  let zaverTex: string;
  if (hledam === 'AC') {
    kroky.push({ popis: 'Úhlopříčky kosočtverce půlí jeho vnitřní úhly. Kosočtverec je souměrný podle úhlopříčky $AC$, ta rozdělí úhel $\\alpha$ na dvě shodné části.' });
    if (A % (2 * 60)) kroky.push(...vypocetPostup(zapisU(A), ':', '2').kroky);
    vysl = A / 2;
    zaverTex = `|\\angle BAC| = \\alpha : 2 = ${texU(A)} : 2 = ${texU(vysl)}`;
  } else {
    if (A % STUPEN) {
      kroky.push({ popis: 'Nejdřív úhel $\\beta$ u vrcholu $B$. Sousední úhly kosočtverce mají dohromady $180^\\circ$:' });
      kroky.push(...odectiOd(180, A));
      kroky.push({ popis: 'Úhel $\\beta$:', latex: `\\beta = 180^\\circ - ${texU(A)} = ${texU(B)}` });
    } else kroky.push({ popis: 'Nejdřív úhel $\\beta$ u vrcholu $B$. Sousední úhly kosočtverce mají dohromady $180^\\circ$:', latex: `\\beta = 180^\\circ - ${texU(A)} = ${texU(B)}` });
    kroky.push({ popis: 'Úhlopříčka $BD$ půlí úhel $\\beta$:' });
    if (B % (2 * 60)) kroky.push(...vypocetPostup(zapisU(B), ':', '2').kroky);
    vysl = B / 2;
    zaverTex = `|\\angle ABD| = \\beta : 2 = ${texU(B)} : 2 = ${texU(vysl)}`;
  }
  kroky.push({
    popis: 'Kontrola: úhlopříčky kosočtverce jsou kolmé. V trojúhelníku $ABS$ ($S$ je průsečík úhlopříček) je proto pravý úhel u $S$ a zbylé dva úhly dají $90^\\circ$:',
    latex: `${texU(A / 2)} + ${texU(B / 2)} + 90^\\circ = 180^\\circ`,
  });
  return { kroky, zadaniTex: `\\alpha = ${texU(A)}`, zaverTex, uhel: vysl };
}

/** Obdélník ABCD: úhlopříčka AC svírá se stranou AB úhel φ; jaký úhel svírají úhlopříčky (∠ASB)? */
export function obdelnikPostup(phi: string): ReseniC {
  const F = vnitrni(phi, 'φ', 90);
  const kroky: Krok[] = [
    { popis: 'Úhlopříčky obdélníku jsou stejně dlouhé a navzájem se půlí. Úseky $SA$ a $SB$ jsou proto stejně dlouhé a trojúhelník $ABS$ je rovnoramenný se základnou $AB$.' },
    { popis: 'Úhly při základně rovnoramenného trojúhelníku jsou shodné:', latex: `|\\angle ABS| = |\\angle BAS| = ${texU(F)}` },
  ];
  if (F % STUPEN) kroky.push(...vypocetPostup(zapisU(F), '·', '2').kroky);
  kroky.push({ popis: 'Oba úhly při základně dohromady:', latex: `2 \\cdot ${texU(F)} = ${texU(2 * F)}` });
  if ((2 * F) % STUPEN) {
    kroky.push({ popis: 'Na úhel u vrcholu $S$ zbývá do $180^\\circ$:' });
    kroky.push(...odectiOd(180, 2 * F));
  }
  const S = 180 * STUPEN - 2 * F;
  kroky.push({ popis: 'Kontrola:', latex: `${texU(F)} + ${texU(F)} + ${texU(S)} = 180^\\circ` });
  return { kroky, zadaniTex: `\\varphi = ${texU(F)}`, zaverTex: `|\\angle ASB| = 180^\\circ - ${texU(2 * F)} = ${texU(S)}`, uhel: S };
}

export interface ZadaniDruhu {
  /** počet dvojic rovnoběžných stran */
  dvojic: 0 | 1 | 2;
  /** má aspoň jeden pravý úhel */
  pravy: boolean;
  /** u rovnoběžníku: sousední strany jsou shodné */
  sousedni?: boolean;
  /** u lichoběžníku: ramena jsou shodná */
  ramena?: boolean;
}

/** Druh čtyřúhelníku z definujících vlastností. */
export function druhPostup(z: ZadaniDruhu): ReseniC & { druh: Druh } {
  const kroky: Krok[] = [];
  let druh: Druh;
  if (z.dvojic === 2) {
    kroky.push({ popis: 'Obě dvojice protějších stran jsou rovnoběžné, je to rovnoběžník.' });
    if (z.pravy) kroky.push({ popis: 'Má pravý úhel. Sousední úhly rovnoběžníku dají dohromady $180^\\circ$, takže i ostatní úhly jsou pravé: $180^\\circ - 90^\\circ = 90^\\circ$. Je to pravoúhlý rovnoběžník.' });
    else kroky.push({ popis: 'Nemá pravý úhel. Je to kosoúhlý rovnoběžník.' });
    if (z.sousedni) kroky.push({ popis: 'Sousední strany jsou shodné. Protější strany rovnoběžníku jsou také shodné, proto jsou shodné všechny čtyři strany.' });
    else kroky.push({ popis: 'Sousední strany jsou různě dlouhé.' });
    druh = z.pravy ? (z.sousedni ? 'čtverec' : 'obdélník') : z.sousedni ? 'kosočtverec' : 'kosodélník';
  } else if (z.dvojic === 1) {
    kroky.push({ popis: 'Rovnoběžná je právě jedna dvojice stran, je to lichoběžník. Rovnoběžné strany jsou základny, zbylé dvě strany ramena.' });
    if (z.ramena && z.pravy) throw new ChybaC('Takový lichoběžník neexistuje. Rovnoramenný lichoběžník s pravým úhlem by měl všechny úhly pravé, byl by to obdélník.');
    if (z.ramena) kroky.push({ popis: 'Ramena jsou shodná, lichoběžník je rovnoramenný.' });
    else if (z.pravy) kroky.push({ popis: 'Jedno rameno je kolmé k základnám, lichoběžník je pravoúhlý.' });
    else kroky.push({ popis: 'Ramena nejsou shodná a žádný úhel není pravý, lichoběžník je obecný.' });
    druh = z.ramena ? 'rovnoramenný lichoběžník' : z.pravy ? 'pravoúhlý lichoběžník' : 'obecný lichoběžník';
  } else {
    kroky.push({ popis: 'Žádné dvě strany nejsou rovnoběžné, je to různoběžník.' });
    druh = 'různoběžník';
  }
  const popis = [
    z.dvojic === 2 ? 'dvě dvojice rovnoběžných stran' : z.dvojic === 1 ? 'jedna dvojice rovnoběžných stran' : 'žádné rovnoběžné strany',
    z.pravy ? 'pravý úhel' : 'bez pravého úhlu',
    ...(z.dvojic === 2 ? [z.sousedni ? 'sousední strany shodné' : 'sousední strany různé'] : []),
    ...(z.dvojic === 1 ? [z.ramena ? 'shodná ramena' : 'ramena různá'] : []),
  ];
  return { kroky, zadaniTex: `\\text{${popis.join(', ')}}`, zaverTex: `\\text{${druh}}`, slovo: druh, druh };
}

/** Počet os souměrnosti a středová souměrnost útvaru. */
export function osyPostup(d: Druh): ReseniC {
  if (d === 'různoběžník') throw new ChybaC('Obecný různoběžník nemá osu ani střed souměrnosti.');
  const t = TABULKA[d];
  const vysvetleni: Record<Exclude<Druh, 'různoběžník'>, string> = {
    čtverec: 'Čtverec je souměrný podle obou úhlopříček i podle obou spojnic středů protějších stran.',
    obdélník: 'Obdélník je souměrný podle obou spojnic středů protějších stran. Podle úhlopříčky ne: přeložený podél úhlopříčky se kratší strana nepřekryje s delší.',
    kosočtverec: 'Kosočtverec je souměrný podle obou úhlopříček. Podle spojnice středů stran ne, jeho úhly nejsou pravé.',
    kosodélník: 'Kosodélník nemá žádnou osu souměrnosti. Ať ho přeložíš podél úhlopříčky, nebo podél spojnice středů stran, poloviny se nepřekryjí.',
    'obecný lichoběžník': 'Obecný lichoběžník nemá žádnou osu souměrnosti, jeho ramena jsou různá.',
    'rovnoramenný lichoběžník': 'Rovnoramenný lichoběžník je souměrný podle jediné přímky: spojnice středů obou základen. Ta je k základnám kolmá.',
    'pravoúhlý lichoběžník': 'Pravoúhlý lichoběžník nemá žádnou osu souměrnosti. Jedno rameno je kolmé, druhé šikmé.',
    deltoid: 'Deltoid je souměrný podle jediné úhlopříčky, té, která spojuje vrcholy mezi shodnými stranami.',
  };
  const kroky: Krok[] = [{ popis: vysvetleni[d] }];
  kroky.push({ popis: t.stredove ? 'Je to rovnoběžník, proto je i středově souměrný. Střed souměrnosti je průsečík úhlopříček.' : 'Není to rovnoběžník, proto středově souměrný není.' });
  return { kroky, zadaniTex: `\\text{${d}}`, zaverTex: `\\text{počet os souměrnosti: } ${t.osy}`, pocet: t.osy };
}

/** Délka z textu („4,5“), kladná. */
export function delkaC(vstup: string, co = 'Délka'): R {
  const x = prectiCislo(vstup.replace(/\s*(cm|mm|dm|m|km)\s*$/, ''));
  if (!x) throw new ChybaC(`${co}: tomuhle zápisu nerozumím („${vstup}“). Piš číslo, třeba 4,5.`);
  if (x.c <= 0n) throw new ChybaC(`${co} musí být kladné číslo.`);
  return x;
}

/** Obvod rovnoběžníku o = 2 · (a + b), kosočtverce (a čtverce) o = 4 · a; nebo strana kosočtverce z obvodu. */
export function obvodPostup(druh: 'rovnobeznik' | 'kosoctverec' | 'stranaKosoctverce', a: string, b?: string): ReseniC {
  if (druh === 'stranaKosoctverce') {
    const o = delkaC(a, 'Obvod');
    const s = delR(o, r(4));
    return {
      kroky: [
        { popis: 'Kosočtverec má všechny čtyři strany shodné. Obvod je čtyřnásobek strany: $o = 4 \\cdot a$.' },
        { popis: 'Stranu dostaneš, když obvod vydělíš čtyřmi:' },
      ],
      zadaniTex: `o = ${texR(o)}`,
      zaverTex: `a = ${texR(o)} : 4 = ${texR(s)}`,
      delka: s,
    };
  }
  const A = delkaC(a, 'Strana a');
  if (druh === 'kosoctverec') {
    const o = kratR(A, r(4));
    return { kroky: [{ popis: 'Kosočtverec má všechny čtyři strany shodné. Obvod je čtyřnásobek strany:' }], zadaniTex: `a = ${texR(A)}`, zaverTex: `o = 4 \\cdot ${texR(A)} = ${texR(o)}`, delka: o };
  }
  const B = delkaC(b ?? '', 'Strana b');
  const s = plusR(A, B);
  const o = kratR(s, r(2));
  return {
    kroky: [
      { popis: 'Protější strany rovnoběžníku jsou shodné. Rovnoběžník má dvě strany délky $a$ a dvě strany délky $b$: $o = 2 \\cdot (a + b)$.' },
      { popis: 'Nejdřív sečti dvě sousední strany:', latex: `a + b = ${texR(A)} + ${texR(B)} = ${texR(s)}` },
    ],
    zadaniTex: `a = ${texR(A)},\\ b = ${texR(B)}`,
    zaverTex: `o = 2 \\cdot ${texR(s)} = ${texR(o)}`,
    delka: o,
  };
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí komponenta ObrazekCtyruhelnik)

export interface ObloukC {
  /** vrchol úhlu a body ramen: indexy vrcholů 0–3, nebo 4 = průsečík úhlopříček S */
  v: number;
  p: number;
  q: number;
  popisek: string;
}

export interface ObrazekC {
  /** vrcholy A, B, C, D (osa y nahoru) */
  body: Ctverice;
  vrcholy?: [string, string, string, string];
  /** popisky stran AB, BC, CD, DA */
  strany?: (string | null)[];
  /** popisky vnitřních úhlů u A, B, C, D (prázdný řetězec = jen oblouček) */
  uhly?: (string | null)[];
  /** úhlopříčky: obě, nebo jen jedna */
  uhlopricky?: boolean | 'AC' | 'BD';
  /** průsečík úhlopříček S */
  stredS?: boolean;
  /** značky: šipky na rovnoběžných stranách, čárky na shodných stranách, pravé úhly (výchozí ano) */
  znacky?: boolean;
  /** osy souměrnosti (spočítané z vrcholů) */
  osy?: boolean;
  /** další oblouky úhlů (u úhlopříček) */
  oblouky?: ObloukC[];
  /** čtvercová síť pod útvarem (vrcholy v celých číslech) */
  sit?: boolean;
  /** vybarvit dva trojúhelníky podle úhlopříčky AC (součet úhlů) */
  dvaTrojuhelniky?: boolean;
}

const st = (s: number) => s / STUPEN;

/** Body lichoběžníku ABCD (AB dole, délka 7) s úhly α a β ve stupních a výškou v. */
export function bodyLichobezniku(alfa: number, beta: number, v = 3.2, a = 7): Ctverice {
  const ra = (alfa * Math.PI) / 180;
  const rb = (beta * Math.PI) / 180;
  const D: Bod = [v / Math.tan(ra), v];
  const C: Bod = [a - v / Math.tan(rb), v];
  return [[0, 0], [a, 0], C, D];
}

/** Body rovnoběžníku ABCD s úhlem α (stupně), stranami a (AB) a b (AD). */
export function bodyRovnobezniku(alfa: number, a = 6, b = 3.8): Ctverice {
  const ra = (alfa * Math.PI) / 180;
  const D: Bod = [b * Math.cos(ra), b * Math.sin(ra)];
  return [[0, 0], [a, 0], [a + D[0], D[1]], D];
}

/**
 * Body konvexního čtyřúhelníku s úhly α, β, γ (stupně; δ = 360° − α − β − γ): AB = [0; 0]–[6; 0].
 * Jdeme po obvodu: strana AB má směr 0°, BC směr 180° − β, CD směr 360° − β − γ, AD směr α.
 * Délku AD volíme tak, aby strany byly co nejvyrovnanější.
 */
export function bodyZUhlu(alfa: number, beta: number, gama: number): Ctverice {
  const rad = Math.PI / 180;
  const u: Bod = [Math.cos((180 - beta) * rad), Math.sin((180 - beta) * rad)];
  const w: Bod = [Math.cos((360 - beta - gama) * rad), Math.sin((360 - beta - gama) * rad)];
  let nej: Ctverice | null = null;
  let chyba = Infinity;
  for (let d = 0.5; d <= 30; d += 0.05) {
    const D: Bod = [d * Math.cos(alfa * rad), d * Math.sin(alfa * rad)];
    // B + t·u = D − s·w  →  t·u + s·w = D − B
    const P: Bod = [D[0] - 6, D[1]];
    const det = u[0] * w[1] - u[1] * w[0];
    if (Math.abs(det) < 1e-12) continue;
    const t = (P[0] * w[1] - P[1] * w[0]) / det;
    const sv = (u[0] * P[1] - u[1] * P[0]) / det;
    if (t <= 0.2 || sv <= 0.2) continue;
    // co nejvyrovnanější strany: poměr nejdelší a nejkratší strany
    const e = Math.max(6, d, t, sv) / Math.min(6, d, t, sv);
    if (e < chyba) {
      chyba = e;
      nej = [[0, 0], [6, 0], [6 + t * u[0], t * u[1]], D];
    }
  }
  if (!nej) throw new ChybaC('Čtyřúhelník s takovými úhly nejde nakreslit.');
  return nej;
}

// ---------------------------------------------------------------------------
// Řešené příklady a kalkulačka

export type ZadaniC =
  | { typ: 'ctvrtyUhel'; alfa: string; beta: string; gama: string }
  | { typ: 'rovnobeznik'; alfa: string; hledam?: HledanyU | 'vse' }
  | { typ: 'lichobeznik'; druh: DruhL; x: string; y?: string; hledam: HledanyU }
  | { typ: 'kosoctverec'; alfa: string; hledam: 'AC' | 'BD' }
  | { typ: 'obdelnik'; phi: string }
  | ({ typ: 'druh' } & ZadaniDruhu)
  | { typ: 'osy'; druh: Druh }
  | { typ: 'obvod'; druh: 'rovnobeznik' | 'kosoctverec' | 'stranaKosoctverce'; a: string; b?: string };

const uhlyPopisky = (u: number[], nezname: number[] = [], skryte: number[] = []) =>
  u.map((x, i) => (skryte.includes(i) ? null : nezname.includes(i) ? `${'αβγδ'[i]} = ?` : `${'αβγδ'[i]} = ${textU(x)}`));

export function resC(z: ZadaniC): { r: ReseniC; titulek: string[]; obrazek?: ObrazekC } {
  switch (z.typ) {
    case 'ctvrtyUhel': {
      const res = ctvrtyUhelPostup(z.alfa, z.beta, z.gama);
      const U = [uhel(z.alfa), uhel(z.beta), uhel(z.gama), res.uhel!];
      const konvexni = U.every((x) => x < 180 * STUPEN);
      return {
        r: res,
        titulek: ['vypočítej úhel ', '\\delta', ' čtyřúhelníku, když ', res.zadaniTex],
        obrazek: konvexni ? { body: bodyZUhlu(st(U[0]), st(U[1]), st(U[2])), uhly: uhlyPopisky(U, [3]), znacky: false } : undefined,
      };
    }
    case 'rovnobeznik': {
      const hledam = z.hledam ?? 'vse';
      const res = rovnobeznikPostup(z.alfa, hledam);
      const A = st(uhel(z.alfa));
      const nez = hledam === 'vse' ? [1, 2, 3] : [{ beta: 1, gama: 2, delta: 3 }[hledam]];
      return {
        r: res,
        titulek: hledam === 'vse' ? ['úhly rovnoběžníku, když ', res.zadaniTex] : ['rovnoběžník: vypočítej ', { beta: '\\beta', gama: '\\gamma', delta: '\\delta' }[hledam], ', když ', res.zadaniTex],
        obrazek: { body: bodyRovnobezniku(A), uhly: uhlyPopisky(res.uhly, nez, hledam === 'vse' ? [] : [0, 1, 2, 3].filter((i) => i && !nez.includes(i))) },
      };
    }
    case 'lichobeznik': {
      const res = lichobeznikPostup(z.druh, z.x, z.y, z.hledam);
      const [A, B] = res.uhly.map(st);
      const i = { beta: 1, gama: 2, delta: 3 }[z.hledam];
      const dane = z.druh === 'obecny' ? [0, 1] : z.druh === 'pravouhly' ? [1] : [0];
      const pop = res.uhly.map((x, k) => (k === i ? `${'αβγδ'[k]} = ?` : dane.includes(k) ? `${'αβγδ'[k]} = ${textU(x)}` : z.druh === 'pravouhly' && (k === 0 || k === 3) ? '' : null));
      const nazev = { obecny: 'lichoběžník', rovnoramenny: 'rovnoramenný lichoběžník', pravouhly: 'pravoúhlý lichoběžník' }[z.druh];
      return {
        r: res,
        titulek: [`${nazev}: vypočítej `, { beta: '\\beta', gama: '\\gamma', delta: '\\delta' }[z.hledam], ', když ', res.zadaniTex],
        obrazek: { body: bodyLichobezniku(A, B), uhly: pop },
      };
    }
    case 'kosoctverec': {
      const res = kosoctverecPostup(z.alfa, z.hledam);
      const A = uhel(z.alfa);
      const body = bodyRovnobezniku(st(A), 5, 5);
      const oblouk: ObloukC = z.hledam === 'AC' ? { v: 0, p: 1, q: 2, popisek: '?' } : { v: 1, p: 0, q: 3, popisek: '?' };
      return {
        r: res,
        titulek: [`kosočtverec: úhel úhlopříčky ${z.hledam} se stranou AB, když `, res.zadaniTex],
        obrazek: { body, uhly: [`α = ${textU(A)}`, null, null, null], uhlopricky: z.hledam, oblouky: [oblouk] },
      };
    }
    case 'obdelnik': {
      const res = obdelnikPostup(z.phi);
      const F = uhel(z.phi);
      const body: Ctverice = [[0, 0], [6, 0], [6, 6 * Math.tan((st(F) * Math.PI) / 180)], [0, 6 * Math.tan((st(F) * Math.PI) / 180)]];
      return {
        r: res,
        titulek: ['obdélník: jaký úhel svírají úhlopříčky, když úhlopříčka svírá se stranou úhel ', res.zadaniTex, '?'],
        obrazek: { body, uhlopricky: true, stredS: true, oblouky: [{ v: 0, p: 1, q: 2, popisek: `φ = ${textU(F)}` }, { v: 4, p: 0, q: 1, popisek: '?' }] },
      };
    }
    case 'druh': {
      const res = druhPostup(z);
      return { r: res, titulek: [`jaký je čtyřúhelník, který má ${res.zadaniTex.slice(6, -1)}?`], obrazek: res.druh === 'různoběžník' ? undefined : { body: vzorovy(res.druh) } };
    }
    case 'osy': {
      const res = osyPostup(z.druh);
      return { r: res, titulek: [`kolik os souměrnosti má ${z.druh}?`], obrazek: { body: vzorovy(z.druh), osy: true, znacky: true } };
    }
    case 'obvod': {
      const res = obvodPostup(z.druh, z.a, z.b);
      if (z.druh === 'rovnobeznik') {
        const [A, B] = [delkaC(z.a), delkaC(z.b ?? '')];
        return { r: res, titulek: ['obvod rovnoběžníku, když ', res.zadaniTex], obrazek: { body: bodyRovnobezniku(62, Number(A.c) / Number(A.j), Number(B.c) / Number(B.j)), strany: [`a = ${textR(A)}`, null, null, `b = ${textR(B)}`] } };
      }
      if (z.druh === 'kosoctverec') {
        const A = delkaC(z.a);
        return { r: res, titulek: ['obvod kosočtverce, když ', res.zadaniTex], obrazek: { body: bodyRovnobezniku(62, 5, 5), strany: [`a = ${textR(A)}`, null, null, null] } };
      }
      return { r: res, titulek: ['strana kosočtverce, když ', res.zadaniTex], obrazek: { body: bodyRovnobezniku(62, 5, 5), strany: ['a = ?', null, null, null] } };
    }
  }
}

export { RECKE, zapisU };
