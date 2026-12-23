// Konstrukce (téma 2.33): základní konstrukce kružítkem a pravítkem (osa úsečky, osa úhlu, úhly
// 60°, 120°, 30°, 90°, 45°…, kolmice, rovnoběžka v dané vzdálenosti), konstrukce trojúhelníků
// (sss, sus, usu, Ssu, s výškou a těžnicí) a čtyřúhelníků (rovnoběžníky, lichoběžníky, obecný).
//
// Každá konstrukce se opravdu sestrojí v souřadnicích: krok má symbolický zápis, slovní popis
// a nové prvky obrázku. Počet řešení se nikdy nepíše „z hlavy“, je to počet průsečíků, které leží
// ve zvolené polorovině. Délky a úhly ze zadání jsou přesné (R, vteřiny), souřadnice reálná čísla.
//
// Postupy, zápis a počty řešení ověřeny z více zdrojů, které se shodují:
//   - isspb.cz, Konstrukce trojúhelníků (sbírka se zápisy): „1. AB; |AB| = 7,6 cm  2. k; k(A; 5,6 cm)
//     3. l; l(B; 4,2 cm)  4. C; C ∈ k ∩ l  5. △ABC“, „v polorovině je právě 1 řešení“; ssu
//     |AB| = 5 cm, |AC| = 4,6 cm, β = 58°: „v polorovině právě 2 řešení“; c, v_c, t_c: „když t_c = v_c,
//     je v polorovině právě 1 řešení (kružnice se přímky dotýká), a pokud t_c > v_c, jsou v polorovině
//     právě 2 řešení“; příklady c = 6, v_c = 3, t_c = 5 cm a c = 7, v = 4, t = 5 cm (2 řešení);
//   - matika-note7.websnadno.cz: věty o sestrojitelnosti (trojúhelníková nerovnost, u sus úhel
//     menší než 180°, u usu součet úhlů menší než 180°), části řešení: rozbor, konstrukce, popis
//     konstrukce, ověření a diskuse;
//   - realisticky.cz, Základní konstrukce II a Konstrukce trojúhelníků II: 90° osou přímého úhlu, 60°
//     z rovnostranného trojúhelníku, 45° a 30° půlením, 135° = 180° − 45°; △EFG e = 7, f = 3,
//     g = 6 cm; a = 6,5, b = 4,7 cm, γ = 75°; α = 27°, β = 124°, c = 4 cm; α = 49°, a = 5,4, c = 6,8 cm
//     (2 řešení); c = 8, v_c = 4, t_c = 5 cm (2 řešení), a = 6 cm, γ = 60°, v_a = 4 cm (1 řešení);
//     zápis má sloužit k tomu, aby šlo ověřit, jak byl útvar narýsován, slovní zápis je také v pořádku;
//   - mozgo.cz a maths.cz: „1. AB; |AB| = 6 cm  2. k; k(A; 4 cm)…“, „∢BAX = 40°“, „C ∈ ↦AX ∩ ↦BY“;
//     souměrný trojúhelník pod přímkou je shodný, „úloha má v jedné polorovině jedno řešení“;
//   - osa úsečky: easymat.cz, bgv.cz a en.wikipedia (Bisection): kružnice se stejným poloměrem větším
//     než polovina úsečky, přímka jejich průsečíků; osa úhlu: matweb.cz a en.wikipedia (kružnice
//     z vrcholu, z průsečíků M, N dvě kružnice se stejným poloměrem, průsečík spojit s vrcholem);
//     úhel 60°: e-matematika.cz (oblouk z A, z bodu X oblouk o stejném poloměru, rameno AY);
//   - čtyřúhelníky: londynska.cz (rovnoběžník a = 60, d = 45, |BD| = 70 mm; 55 a 40 mm, 130°; 65 a 50 mm,
//     výška 45 mm: „2 řešení – p je sečnou kružnice k“; kosočtverec 30 mm, výška 20 mm: 2 řešení),
//     zskresomyslova.cz (lichoběžník a = 6, d = 3, c = 2,4 cm, |BD| = 4 cm; a = 6, d = 3 cm, 50°, 70°),
//     zsmostyujablunkova.cz (a = 5, b = 3, c = 2 cm, β = 80°);
//   - RVP ZV 2025, MAT-MAT-003-ZV9-009 („Navrhne a zapíše postup konstrukce (slovně nebo symbolicky),
//     diskutuje podmínky řešení a realizuje rýsováním.“, „Provádí základní konstrukce …“).
// Testy (konstrukce.test.ts) měří hotové útvary nezávisle ze souřadnic a porovnávají počty řešení.

import type { ReseniZobrazeni } from './priklad.ts';
import { ChybaS, delka, doplnUhly, jmS, konce, nactiTroj, texS, texUh, texUdaje, textUh, vnitrni, type Bod, type Troj, type UdajeZ } from './shodnost.ts';
import { STUPEN, texU } from './uhly.ts';
import { porovnejR, r, texR, textR, type R } from './mocniny-deseti.ts';

export { ChybaS };
export type { Bod };

// ---------------------------------------------------------------------------
// Prvky obrázku

export type PrvekK =
  /** prazdny = kroužek: bod, který do množiny nepatří (Thaletova kružnice, téma 2.34) */
  | { t: 'bod'; p: Bod; jm: string; smer?: Bod; prazdny?: boolean }
  /** strana útvaru, nebo tenká pomocná úsečka; popis (délka) se napíše nad její střed, s dolu pod její první polovinu */
  | { t: 'usecka'; a: Bod; b: Bod; pomocna?: boolean; popis?: string; dolu?: boolean }
  /** přímka nakreslená od a do b, jméno u konce b; osa se kreslí čerchovaně, hledaná množina bodů (téma 2.34) silně */
  | { t: 'primka'; a: Bod; b: Bod; jm?: string; osa?: boolean; mnozina?: boolean }
  /** polopřímka z bodu z, nakreslená po bod k; jméno pomocného bodu u konce */
  | { t: 'poloprimka'; z: Bod; k: Bod; jm?: string }
  /** kružnice; kolem = jen oblouky kolem těchto bodů (od tří bodů jeden souvislý oblouk), bez nich celá */
  | { t: 'kruznice'; s: Bod; r: number; jm?: string; kolem?: Bod[]; mnozina?: boolean }
  | { t: 'uhel'; v: Bod; p: Bod; q: Bod; popis?: string }
  | { t: 'utvar'; body: Bod[] };

export interface KrokK {
  /** symbolický zápis v LaTeXu, třeba „k;\ k(A;\ 4\ \text{cm})“ */
  zapis: string;
  /** slovní popis; matematika mezi $…$ */
  popis: string;
  prvky: PrvekK[];
}

/** Obrázek konstrukce: prvky po krocích. */
export interface ObrazekKon {
  kroky: PrvekK[][];
  popis: string;
}

export interface VysledekK {
  /** „trojúhelník ABC“, „osa úsečky AB“ */
  nazev: string;
  zadaniTex: string;
  /** věta, podle které je trojúhelník určený */
  veta?: 'sss' | 'sus' | 'usu' | 'Ssu' | 'ssu';
  /** rozbor: proč konstrukce takhle půjde */
  rozbor: string[];
  kroky: KrokK[];
  /** hotové útvary (souřadnice vrcholů); u základních konstrukcí prázdné */
  utvary: Bod[][];
  /** jména vrcholů útvaru */
  vrcholy: string[];
  /** počet řešení ve zvolené polorovině */
  pocet: number;
  /** zdůvodnění počtu řešení, u základních konstrukcí proč konstrukce funguje */
  diskuse: string;
  /** co má žák naměřit na hotovém obrázku */
  kontrola?: string;
}

// ---------------------------------------------------------------------------
// Geometrie

const rad = (d: number) => (d * Math.PI) / 180;
export const plus = (p: Bod, q: Bod): Bod => [p[0] + q[0], p[1] + q[1]];
export const minus = (p: Bod, q: Bod): Bod => [p[0] - q[0], p[1] - q[1]];
export const krat = (p: Bod, k: number): Bod => [p[0] * k, p[1] * k];
export const vzdal = (p: Bod, q: Bod) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const jedn = (p: Bod): Bod => krat(p, 1 / (Math.hypot(p[0], p[1]) || 1));
/** bod ve vzdálenosti d od p směrem ke q */
export const smerem = (p: Bod, q: Bod, d: number): Bod => plus(p, krat(jedn(minus(q, p)), d));
export const otoc = (v: Bod, uhel: number): Bod => {
  const f = rad(uhel);
  return [v[0] * Math.cos(f) - v[1] * Math.sin(f), v[0] * Math.sin(f) + v[1] * Math.cos(f)];
};
/** velikost úhlu PVQ ve stupních */
export function uhelStupne(P: Bod, V: Bod, Q: Bod): number {
  const a = jedn(minus(P, V));
  const b = jedn(minus(Q, V));
  return (Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) * 180) / Math.PI;
}

const EPS = 1e-9;

/** Průsečíky dvou kružnic (0, 1 dotyk, 2), horní první. */
export function prunikKK(s1: Bod, r1: number, s2: Bod, r2: number): Bod[] {
  const d = vzdal(s1, s2);
  const m = Math.max(d, r1, r2);
  if (d < EPS * m || d > r1 + r2 + EPS * m || d < Math.abs(r1 - r2) - EPS * m) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h2 = r1 * r1 - a * a;
  const u = jedn(minus(s2, s1));
  const P = plus(s1, krat(u, a));
  if (h2 <= EPS * m * m) return [P];
  const h = Math.sqrt(h2);
  const n: Bod = [-u[1], u[0]];
  return [plus(P, krat(n, h)), plus(P, krat(n, -h))].sort((x, y) => y[1] - x[1]) as Bod[];
}

/** Průsečíky kružnice s přímkou z + t·u (|u| = 1); vrací body podle rostoucího t. */
export function prunikKP(s: Bod, polomer: number, z: Bod, smer: Bod): { t: number; p: Bod }[] {
  const u = jedn(smer);
  const w = minus(s, z);
  const t0 = w[0] * u[0] + w[1] * u[1];
  const d2 = w[0] * w[0] + w[1] * w[1] - t0 * t0;
  const D = polomer * polomer - d2;
  const m2 = Math.max(polomer * polomer, 1e-12);
  if (D < -EPS * m2) return [];
  const mk = (t: number) => ({ t, p: plus(z, krat(u, t)) });
  if (D <= EPS * m2) return [mk(t0)];
  return [mk(t0 - Math.sqrt(D)), mk(t0 + Math.sqrt(D))];
}

/** Průsečík přímek a + s·u, b + t·v; null u rovnoběžek. */
export function prunikPP(a: Bod, u: Bod, b: Bod, v: Bod): { s: number; t: number; p: Bod } | null {
  const det = u[0] * v[1] - u[1] * v[0];
  if (Math.abs(det) < 1e-9 * Math.hypot(...u) * Math.hypot(...v)) return null;
  const w = minus(b, a);
  const s = (w[0] * v[1] - w[1] * v[0]) / det;
  const t = (w[0] * u[1] - w[1] * u[0]) / det;
  return { s, t, p: plus(a, krat(u, s)) };
}

// ---------------------------------------------------------------------------
// Zápis

export const num = (x: R) => Number(x.c) / Number(x.j);
export const tD = (x: R, j: string) => `${texR(x)}\\ \\text{${j}}`;
export const txD = (x: R, j: string) => `${textR(x)} ${j}`;
const st = (s: number) => s / STUPEN;

const DOLNI = '₀₁₂₃₄₅₆₇₈₉';

/** Symbolický zápis jako prostý text: „k; k(A; 4 cm)“, „C ∈ k ∩ ↦AX“ (volby v procvičování). */
export function zapisText(t: string): string {
  return t
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\sphericalangle\s*/g, '∢')
    .replace(/\{\\mapsto\}|\\mapsto\s*/g, '↦')
    .replace(/\{\\leftrightarrow\}|\\leftrightarrow\s*/g, '↔')
    .replace(/\\triangle\s*/g, '△')
    .replace(/\\notin\b/g, '∉')
    .replace(/\\in\b/g, '∈')
    .replace(/\\cap\b/g, '∩')
    .replace(/\\parallel\b/g, '∥')
    .replace(/\\perp\b/g, '⊥')
    .replace(/\{,\}/g, ',')
    .replace(/\^\\circ/g, '°')
    .replace(/_(\d)/g, (_m, d) => DOLNI[Number(d)])
    .replace(/\\neq\b/g, '≠')
    .replace(/\\cup\b/g, '∪')
    .replace(/\\dots\b/g, '…')
    .replace(/\\(alpha|beta|gamma|quad)\b/g, (_m, x) => ({ alpha: 'α', beta: 'β', gamma: 'γ' })[x as string] ?? ' ')
    .replace(/\\[ ,;]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const zUsecka = (jm: string, d: R, j: string) => `${jm};\\ |${jm}| = ${tD(d, j)}`;
export const zKruz = (k: string, s: string, d: R, j: string) => `${k};\\ ${k}(${s};\\ ${tD(d, j)})`;
export const zUhel = (jm: string, s: number) => `\\sphericalangle ${jm};\\ |\\sphericalangle ${jm}| = ${texU(s)}`;
export const zBod = (c: string, a: string, b: string) => `${c};\\ ${c} \\in ${a} \\cap ${b}`;

/** „1 řešení“, „2 řešení“, „žádné řešení“ */
export const textPocet = (n: number) => (n === 0 ? 'žádné řešení' : `${n} řešení`);

/** Jména bodů, když jich je víc: C → C₁, C₂. */
export const jmenaVariant = (c: string, n: number) => (n > 1 ? Array.from({ length: n }, (_x, i) => `${c}_${i + 1}`) : [c]);
export const zBody = (c: string, n: number, a: string, b: string) => {
  const J = jmenaVariant(c, n).join(', ');
  return `${J};\\ ${J} \\in ${a} \\cap ${b}`;
};

/** Pomocná jména bodů na ramenech, která se nepletou s vrcholy. */
const pomocna = (v: string[]) => ['X', 'Y', 'U', 'W', 'P', 'Q'].filter((x) => !v.includes(x));

// ---------------------------------------------------------------------------
// Základní konstrukce

const VODOROVNE: Bod = [1, 0];

/** poloměr větší než polovina úsečky: asi 0,65 délky, zaokrouhleno na půlky */
function vhodnyPolomer(d: R): R {
  const x = num(d);
  const krok = x >= 20 ? 5 : x >= 3 ? 0.5 : 0.1;
  const n = Math.max(Math.round((x * 0.65) / krok), Math.floor(x / 2 / krok) + 1);
  return krok === 5 ? r(n * 5) : krok === 0.5 ? r(n, 2) : r(n, 10);
}

export function osaUsecky(delkaU: string, polomer?: string, j = 'cm'): VysledekK {
  const d = delka(delkaU, 'Úsečka AB');
  const rr = polomer?.trim() ? delka(polomer, 'Poloměr') : vhodnyPolomer(d);
  const [D, R0] = [num(d), num(rr)];
  const A: Bod = [0, 0];
  const B: Bod = [D, 0];
  const P = prunikKK(A, R0, B, R0);
  const S: Bod = [D / 2, 0];
  const ok = P.length === 2;
  const kroky: KrokK[] = [
    { zapis: zUsecka('AB', d, j), popis: 'Narýsuj úsečku $AB$, ke které osu hledáš.', prvky: [{ t: 'usecka', a: A, b: B }, { t: 'bod', p: A, jm: 'A', smer: [-1, 0] }, { t: 'bod', p: B, jm: 'B', smer: [1, 0] }] },
    { zapis: zKruz('k', 'A', rr, j), popis: ok ? 'Do kružítka vezmi poloměr větší než polovina úsečky a zabodni ho v bodě $A$. Stačí oblouky nad úsečkou a pod ní.' : 'Zabodni kružítko v bodě $A$ a narýsuj kružnici.', prvky: [{ t: 'kruznice', s: A, r: R0, jm: 'k', kolem: ok ? P : undefined }] },
    { zapis: zKruz('l', 'B', rr, j), popis: 'Kružítko nepřestavuj. Se stejným poloměrem udělej oblouky z bodu $B$.', prvky: [{ t: 'kruznice', s: B, r: R0, jm: 'l', kolem: ok ? P : undefined }] },
  ];
  const vys: VysledekK = {
    nazev: 'osa úsečky AB',
    zadaniTex: `|AB| = ${tD(d, j)}`,
    rozbor: ['Osa úsečky prochází středem úsečky a je k ní kolmá. Hledáš dva body, které mají od $A$ i od $B$ stejnou vzdálenost. Dvěma body je přímka určená.'],
    kroky,
    utvary: [],
    vrcholy: [],
    pocet: ok ? 1 : 0,
    diskuse: '',
  };
  if (!ok) {
    vys.diskuse = `Poloměr ${txD(rr, j)} není větší než polovina úsečky (${txD(r(d.c, d.j * 2n), j)}). ${P.length === 1 ? 'Kružnice se jen dotknou v jednom bodě, a jedním bodem přímka určená není.' : 'Kružnice se neprotnou.'} Vezmi do kružítka větší poloměr.`;
    return vys;
  }
  const [X, Y] = P;
  const p = Math.max(0.12 * D, 0.2 * vzdal(X, Y));
  kroky.push(
    { zapis: 'X, Y;\\ X, Y \\in k \\cap l', popis: 'Oblouky se protnou ve dvou bodech $X$ a $Y$. Oba jsou od $A$ i od $B$ stejně daleko.', prvky: [{ t: 'bod', p: X, jm: 'X', smer: [1, 0] }, { t: 'bod', p: Y, jm: 'Y', smer: [1, 0] }] },
    { zapis: 'o;\\ o = {\\leftrightarrow}XY', popis: 'Body $X$ a $Y$ proložíš přímku. To je osa úsečky $o$.', prvky: [{ t: 'primka', a: [D / 2, X[1] + p], b: [D / 2, Y[1] - p], jm: 'o', osa: true }] },
    { zapis: 'S;\\ S \\in o \\cap AB', popis: 'Kde osa protne úsečku, tam je její střed $S$.', prvky: [{ t: 'bod', p: S, jm: 'S', smer: [1, -1] }, { t: 'uhel', v: S, p: B, q: X }] },
  );
  vys.diskuse = '$AXBY$ má všechny strany stejně dlouhé, je to kosočtverec. Jeho úhlopříčky jsou na sebe kolmé a půlí se. Úhlopříčka $XY$ proto leží na ose úsečky $AB$.';
  vys.kontrola = `Změř $|AS|$ a $|BS|$: obě délky mají být ${txD(r(d.c, d.j * 2n), j)}. Úhel mezi osou a úsečkou má být 90°.`;
  return vys;
}

export function osaUhlu(velikost: string): VysledekK {
  const s = vnitrni(velikost, 'AVB');
  const al = st(s);
  const V: Bod = [0, 0];
  const L = 6;
  const A: Bod = [L, 0];
  const B = otoc(A, al);
  const rk = 3;
  const M: Bod = [rk, 0];
  const N = otoc(M, al);
  const MN = vzdal(M, N);
  // průsečík oblouků z M a N má ležet dost daleko od V
  const r2 = Math.max(0.6 * MN, rk);
  const P = prunikKK(M, r2, N, r2);
  const smerO = otoc(VODOROVNE, al / 2);
  const O = P.reduce((a, b) => (a[0] * smerO[0] + a[1] * smerO[1] > b[0] * smerO[0] + b[1] * smerO[1] ? a : b));
  return {
    nazev: 'osa úhlu AVB',
    zadaniTex: `|\\sphericalangle AVB| = ${texU(s)}`,
    rozbor: ['Osa úhlu prochází vrcholem úhlu a dělí ho na dva shodné úhly. Vrchol $V$ znáš, stačí najít ještě jeden bod osy: takový, který je od obou ramen stejně daleko.'],
    kroky: [
      { zapis: zUhel('AVB', s), popis: 'Narýsuj úhel $AVB$, který chceš rozpůlit.', prvky: [{ t: 'poloprimka', z: V, k: A, jm: 'A' }, { t: 'poloprimka', z: V, k: B, jm: 'B' }, { t: 'bod', p: V, jm: 'V', smer: [-1, -0.6] }] },
      { zapis: 'k;\\ k(V;\\ r)', popis: 'Zabodni kružítko do vrcholu $V$ a libovolným poloměrem udělej oblouk přes obě ramena.', prvky: [{ t: 'kruznice', s: V, r: rk, jm: 'k', kolem: [M, N, otoc(M, al / 2)] }] },
      { zapis: 'M, N;\\ M \\in k \\cap {\\mapsto}VA,\\ N \\in k \\cap {\\mapsto}VB', popis: 'Oblouk protne ramena v bodech $M$ a $N$. Oba jsou od $V$ stejně daleko.', prvky: [{ t: 'bod', p: M, jm: 'M', smer: [0, -1] }, { t: 'bod', p: N, jm: 'N', smer: otoc([0, 1], al) }] },
      { zapis: 'l, m;\\ l(M;\\ r_1),\\ m(N;\\ r_1)', popis: 'Z bodů $M$ a $N$ udělej uvnitř úhlu dva oblouky se stejným poloměrem. Poloměr zvol dost velký, aby se protnuly.', prvky: [{ t: 'kruznice', s: M, r: r2, jm: 'l', kolem: [O] }, { t: 'kruznice', s: N, r: r2, jm: 'm', kolem: [O] }] },
      { zapis: 'O;\\ O \\in l \\cap m', popis: 'Průsečík oblouků označ $O$.', prvky: [{ t: 'bod', p: O, jm: 'O', smer: otoc([0, -1], al / 2) }] },
      { zapis: 'o;\\ o = {\\leftrightarrow}VO', popis: 'Přímka $VO$ je osa úhlu.', prvky: [{ t: 'primka', a: krat(smerO, -0.8), b: krat(smerO, Math.max(L, vzdal(V, O) + 1)), jm: 'o', osa: true }] },
    ],
    utvary: [],
    vrcholy: [],
    pocet: 1,
    diskuse: 'Trojúhelníky $VMO$ a $VNO$ se shodují ve všech třech stranách ($|VM| = |VN|$, $|MO| = |NO|$, $VO$ je společná). Podle věty sss jsou shodné, a proto jsou shodné i jejich úhly u vrcholu $V$.',
    kontrola: s % 2 === 0 ? `Změř oba úhly u vrcholu $V$: každý má mít $${texU(s / 2)}$.` : undefined,
  };
}

export type UhelKruzitkem = 60 | 120 | 30 | 90 | 45 | 135;
export const UHLY_KRUZITKEM: UhelKruzitkem[] = [60, 120, 30, 90, 45, 135];

/** Úhly bez úhloměru: 60° a 120° rovnostrannými trojúhelníky, 90° osou přímého úhlu, 30° a 45° půlením, 135° doplňkem. */
export function uhelKruzitkem(u: UhelKruzitkem): VysledekK {
  const V: Bod = [0, 0];
  const L = 6;
  const q = 3;
  const na = (f: number, d = q): Bod => krat(otoc(VODOROVNE, f), d);
  const vz = (nazev: string, rozbor: string, kroky: KrokK[], diskuse: string): VysledekK => ({ nazev, zadaniTex: `${u}^\\circ`, rozbor: [rozbor], kroky, utvary: [], vrcholy: [], pocet: 1, diskuse, kontrola: `Přilož úhloměr k vrcholu $V$: úhel má měřit $${u}^\\circ$.` });
  const kruz = (jm: string, s: Bod, rr: number, kolem: Bod[]): PrvekK => ({ t: 'kruznice', s, r: rr, jm, kolem });
  if (u === 60 || u === 120 || u === 30) {
    const A = na(0, L);
    const X = na(0);
    const Y = na(60);
    const k: KrokK[] = [
      { zapis: '{\\mapsto}VA', popis: 'Narýsuj polopřímku $VA$, první rameno úhlu.', prvky: [{ t: 'poloprimka', z: V, k: A, jm: 'A' }, { t: 'bod', p: V, jm: 'V', smer: [-1, -0.6] }] },
      { zapis: 'k;\\ k(V;\\ r)', popis: 'Z bodu $V$ udělej libovolným poloměrem $r$ velký oblouk.', prvky: [kruz('k', V, q, u === 120 ? [X, na(30), Y, na(90), na(120)] : [X, na(30), Y])] },
      { zapis: 'X;\\ X \\in k \\cap {\\mapsto}VA', popis: 'Oblouk protne rameno v bodě $X$.', prvky: [{ t: 'bod', p: X, jm: 'X', smer: [0.4, -1] }] },
      { zapis: 'l;\\ l(X;\\ r)', popis: 'Kružítko nepřestavuj! Se stejným poloměrem udělej oblouk z bodu $X$.', prvky: [kruz('l', X, q, [Y])] },
      { zapis: 'Y;\\ Y \\in k \\cap l', popis: 'Průsečík oblouků označ $Y$. Trojúhelník $VXY$ je rovnostranný.', prvky: [{ t: 'bod', p: Y, jm: 'Y', smer: u === 120 ? [0.9, 0.5] : [-0.7, 0.8] }] },
    ];
    if (u === 60) {
      k.push({ zapis: '{\\mapsto}VY;\\ |\\sphericalangle XVY| = 60^\\circ', popis: 'Polopřímka $VY$ je druhé rameno. Úhel $XVY$ měří $60^\\circ$.', prvky: [{ t: 'poloprimka', z: V, k: na(60, L) }, { t: 'uhel', v: V, p: X, q: Y, popis: '60°' }] });
      return vz('úhel 60°', 'Všechny úhly rovnostranného trojúhelníku měří $60^\\circ$. Stačí tedy sestrojit rovnostranný trojúhelník.', k, '$|VX| = |VY| = |XY| = r$, protože všechny oblouky mají stejný poloměr. Trojúhelník $VXY$ je rovnostranný a každý jeho úhel měří $180^\\circ : 3 = 60^\\circ$.');
    }
    if (u === 120) {
      const Z = na(120);
      k.push(
        { zapis: 'm;\\ m(Y;\\ r)', popis: 'Stejným poloměrem pokračuj z bodu $Y$ dál po oblouku $k$.', prvky: [kruz('m', Y, q, [Z])] },
        { zapis: 'Z;\\ Z \\in k \\cap m,\\ Z \\neq X', popis: 'Další průsečík na oblouku $k$ označ $Z$.', prvky: [{ t: 'bod', p: Z, jm: 'Z', smer: [-1, 0.3] }] },
        { zapis: '{\\mapsto}VZ;\\ |\\sphericalangle XVZ| = 120^\\circ', popis: 'Polopřímka $VZ$ je druhé rameno úhlu $120^\\circ$.', prvky: [{ t: 'poloprimka', z: V, k: na(120, L) }, { t: 'uhel', v: V, p: X, q: Z, popis: '120°' }] },
      );
      return vz('úhel 120°', 'Úhel $120^\\circ$ jsou dva úhly $60^\\circ$ vedle sebe. Sestrojíš dva rovnostranné trojúhelníky se společným vrcholem $V$.', k, 'Trojúhelníky $VXY$ a $VYZ$ jsou rovnostranné. Úhel $XVZ$ měří $60^\\circ + 60^\\circ = 120^\\circ$.');
    }
    const O = krat(plus(X, Y), 1);
    k.push(
      { zapis: 'm;\\ m(Y;\\ r)', popis: 'Úhel $XVY$ měří $60^\\circ$, teď ho rozpůlíš. Stejným poloměrem udělej oblouk z bodu $Y$. Protne oblouk $l$, který si protáhni.', prvky: [{ t: 'kruznice', s: X, r: q, kolem: [O] }, kruz('m', Y, q, [O])] },
      { zapis: 'O;\\ O \\in l \\cap m,\\ O \\neq V', popis: 'Průsečík oblouků uvnitř úhlu označ $O$.', prvky: [{ t: 'bod', p: O, jm: 'O', smer: [0.3, 1] }] },
      { zapis: '{\\mapsto}VO;\\ |\\sphericalangle XVO| = 30^\\circ', popis: 'Polopřímka $VO$ leží na ose úhlu $XVY$. Úhel $XVO$ měří $30^\\circ$.', prvky: [{ t: 'poloprimka', z: V, k: na(30, L) }, { t: 'uhel', v: V, p: X, q: O, popis: '30°' }] },
    );
    return vz('úhel 30°', 'Úhel $30^\\circ$ je polovina úhlu $60^\\circ$. Sestrojíš úhel $60^\\circ$ a jeho osu.', k, 'Osa úhlu dělí úhel $60^\\circ$ na dva shodné úhly, $60^\\circ : 2 = 30^\\circ$.');
  }
  // 90°, 45°, 135°: osa přímého úhlu
  const X = na(0);
  const Y = na(180);
  const R2 = 4.5;
  const Z: Bod = [0, Math.sqrt(R2 * R2 - q * q)];
  const vse = u === 90;
  const k: KrokK[] = [
    { zapis: 'p;\\ V \\in p', popis: 'Narýsuj přímku $p$ a zvol na ní bod $V$, vrchol úhlu.', prvky: [{ t: 'primka', a: na(180, L - 1), b: na(0, L - 0.6), jm: 'p' }, { t: 'bod', p: V, jm: 'V', smer: [0, -1] }] },
    { zapis: 'X, Y;\\ X, Y \\in p \\cap k(V;\\ r)', popis: 'Z bodu $V$ přenes kružítkem na obě strany stejnou vzdálenost. Vzniknou body $X$ a $Y$.', prvky: [kruz('k', V, q, vse ? [X, Y] : [X, na(90), Y]), { t: 'bod', p: X, jm: 'X', smer: [0, -1] }, { t: 'bod', p: Y, jm: 'Y', smer: [0, -1] }] },
    { zapis: 'l, m;\\ l(X;\\ r_1),\\ m(Y;\\ r_1)', popis: 'Vezmi větší poloměr a udělej z bodů $X$ a $Y$ dva stejné oblouky nad přímkou.', prvky: [kruz('l', X, R2, [Z]), kruz('m', Y, R2, [Z])] },
    { zapis: 'Z;\\ Z \\in l \\cap m', popis: 'Průsečík oblouků označ $Z$.', prvky: [{ t: 'bod', p: Z, jm: 'Z', smer: [1, 0.5] }] },
    { zapis: '{\\mapsto}VZ;\\ |\\sphericalangle XVZ| = 90^\\circ', popis: 'Polopřímka $VZ$ je kolmá k přímce $p$.', prvky: [{ t: 'poloprimka', z: V, k: na(90, vse ? L - 0.6 : 4.4) }, ...(vse ? [{ t: 'uhel', v: V, p: X, q: Z } as PrvekK] : [])] },
  ];
  if (u === 90) return vz('úhel 90°', 'Pravý úhel je polovina přímého úhlu $180^\\circ$. Sestrojíš osu přímého úhlu, a tím zároveň kolmici k přímce $p$ v bodě $V$.', k, 'Bod $V$ je střed úsečky $XY$ a bod $Z$ je od $X$ i od $Y$ stejně daleko. Přímka $VZ$ je osa úsečky $XY$, a ta je k ní kolmá.');
  const W = na(90);
  const O = plus(X, W);
  k.push(
    { zapis: 'W;\\ W \\in k \\cap {\\mapsto}VZ', popis: 'Úhel $XVZ$ měří $90^\\circ$, teď ho rozpůlíš. Oblouk $k$ protne polopřímku $VZ$ v bodě $W$.', prvky: [{ t: 'bod', p: W, jm: 'W', smer: [-1, 0.2] }] },
    { zapis: 'O;\\ O \\in m_1(X;\\ r) \\cap m_2(W;\\ r)', popis: 'Z bodů $X$ a $W$ udělej uvnitř úhlu dva oblouky se stejným poloměrem. Protnou se v bodě $O$.', prvky: [kruz('m₁', X, q, [O]), kruz('m₂', W, q, [O]), { t: 'bod', p: O, jm: 'O', smer: [1, 0.2] }] },
  );
  if (u === 45) {
    k.push({ zapis: '{\\mapsto}VO;\\ |\\sphericalangle XVO| = 45^\\circ', popis: 'Polopřímka $VO$ leží na ose pravého úhlu. Úhel $XVO$ měří $45^\\circ$.', prvky: [{ t: 'poloprimka', z: V, k: na(45, L) }, { t: 'uhel', v: V, p: X, q: O, popis: '45°' }] });
    return vz('úhel 45°', 'Úhel $45^\\circ$ je polovina pravého úhlu. Sestrojíš pravý úhel a jeho osu.', k, 'Osa úhlu dělí pravý úhel na dva shodné úhly, $90^\\circ : 2 = 45^\\circ$.');
  }
  k.push({ zapis: '{\\mapsto}VO;\\ |\\sphericalangle YVO| = 135^\\circ', popis: 'Úhel $XVO$ měří $45^\\circ$. Vedlejší úhel $YVO$ měří $135^\\circ$.', prvky: [{ t: 'poloprimka', z: V, k: na(45, L) }, { t: 'uhel', v: V, p: O, q: Y, popis: '135°' }] });
  return vz('úhel 135°', 'Úhel $135^\\circ$ je vedlejší k úhlu $45^\\circ$: $180^\\circ - 45^\\circ = 135^\\circ$. Sestrojíš úhel $45^\\circ$ a vezmeš úhel vedle něj.', k, 'Vedlejší úhly mají dohromady $180^\\circ$, takže $180^\\circ - 45^\\circ = 135^\\circ$. Také platí $90^\\circ + 45^\\circ = 135^\\circ$.');
}

/** Kolmice z bodu A k přímce p (bod A na přímce neleží). */
export function kolmiceZBodu(): VysledekK {
  const A: Bod = [0, 3];
  const q = 4.2;
  const h = Math.sqrt(q * q - 9);
  const X: Bod = [-h, 0];
  const Y: Bod = [h, 0];
  const Z: Bod = [0, -3];
  return {
    nazev: 'kolmice z bodu A k přímce p',
    zadaniTex: 'p,\\ A \\notin p',
    rozbor: ['Na přímce $p$ najdeš dva body stejně daleko od $A$. Osa úsečky, kterou určují, prochází bodem $A$ a je k přímce $p$ kolmá.'],
    kroky: [
      { zapis: 'p,\\ A;\\ A \\notin p', popis: 'Máš přímku $p$ a bod $A$, který na ní neleží.', prvky: [{ t: 'primka', a: [-5, 0], b: [5, 0], jm: 'p' }, { t: 'bod', p: A, jm: 'A', smer: [-0.8, 0.8] }] },
      { zapis: 'k;\\ k(A;\\ r)', popis: 'Z bodu $A$ udělej oblouk tak velký, aby přímku $p$ protnul dvakrát.', prvky: [{ t: 'kruznice', s: A, r: q, jm: 'k', kolem: [X, Y] }] },
      { zapis: 'X, Y;\\ X, Y \\in k \\cap p', popis: 'Průsečíky s přímkou označ $X$ a $Y$.', prvky: [{ t: 'bod', p: X, jm: 'X', smer: [-0.6, 1] }, { t: 'bod', p: Y, jm: 'Y', smer: [0.6, 1] }] },
      { zapis: 'l, m;\\ l(X;\\ r),\\ m(Y;\\ r)', popis: 'Stejným poloměrem udělej z bodů $X$ a $Y$ oblouky na druhé straně přímky.', prvky: [{ t: 'kruznice', s: X, r: q, jm: 'l', kolem: [Z] }, { t: 'kruznice', s: Y, r: q, jm: 'm', kolem: [Z] }] },
      { zapis: 'Z;\\ Z \\in l \\cap m', popis: 'Průsečík oblouků označ $Z$.', prvky: [{ t: 'bod', p: Z, jm: 'Z', smer: [1, 0] }] },
      { zapis: 'q;\\ q = {\\leftrightarrow}AZ,\\ q \\perp p', popis: 'Přímka $AZ$ je kolmá k přímce $p$. Kde ji protne, leží pata kolmice $P$. Délka $|AP|$ je vzdálenost bodu $A$ od přímky $p$.', prvky: [{ t: 'primka', a: [0, 4.2], b: [0, -4.2], jm: 'q' }, { t: 'uhel', v: [0, 0], p: Y, q: A }, { t: 'bod', p: [0, 0], jm: 'P', smer: [-1, 0.8] }] },
    ],
    utvary: [],
    vrcholy: [],
    pocet: 1,
    diskuse: '$AXZY$ má všechny strany stejně dlouhé, je to kosočtverec. Jeho úhlopříčky $AZ$ a $XY$ jsou na sebe kolmé. V praxi kolmici častěji narýsuješ trojúhelníkem s ryskou.',
    kontrola: 'Přilož trojúhelník s ryskou nebo úhloměr: úhel mezi přímkami má být 90°.',
  };
}

/** Rovnoběžka s přímkou p v dané vzdálenosti. */
export function rovnobezkaVeVzdalenosti(v: string, j = 'cm'): VysledekK {
  const d = delka(v, 'Vzdálenost');
  const D = num(d);
  const L = Math.max(1.4 * D, D + 2 * (D / 3));
  const N: Bod = [0, D];
  return {
    nazev: 'rovnoběžka s přímkou p v dané vzdálenosti',
    zadaniTex: `q \\parallel p,\\ |q, p| = ${tD(d, j)}`,
    rozbor: ['Vzdálenost rovnoběžek se měří na kolmici. Nejdřív narýsuješ kolmici k přímce $p$, na ni naneseš vzdálenost a koncovým bodem vedeš rovnoběžku.'],
    kroky: [
      { zapis: 'p;\\ M \\in p', popis: 'Na přímce $p$ zvol bod $M$.', prvky: [{ t: 'primka', a: [-0.5 * L, 0], b: [L, 0], jm: 'p' }, { t: 'bod', p: [0, 0], jm: 'M', smer: [0.4, -1] }] },
      { zapis: 'm;\\ m \\perp p,\\ M \\in m', popis: 'Bodem $M$ veď kolmici $m$ (trojúhelníkem s ryskou, nebo kružítkem).', prvky: [{ t: 'primka', a: [0, -0.15 * D], b: [0, 1.3 * D], jm: 'm' }, { t: 'uhel', v: [0, 0], p: [L, 0], q: N }] },
      { zapis: `N;\\ N \\in m,\\ |MN| = ${tD(d, j)}`, popis: `Na kolmici nanes od bodu $M$ vzdálenost $${tD(d, j)}$. Dostaneš bod $N$.`, prvky: [{ t: 'kruznice', s: [0, 0], r: D, kolem: [N] }, { t: 'bod', p: N, jm: 'N', smer: [-1, 0.8] }] },
      { zapis: 'q;\\ q \\parallel p,\\ N \\in q', popis: 'Bodem $N$ veď rovnoběžku $q$ s přímkou $p$ (posouváním trojúhelníku podél pravítka).', prvky: [{ t: 'primka', a: [-0.5 * L, D], b: [L, D], jm: 'q' }] },
    ],
    utvary: [],
    vrcholy: [],
    pocet: 2,
    diskuse: 'Druhá taková rovnoběžka leží na opačné straně přímky $p$. V zápisu většinou vynecháváme pomocné kroky a píšeme jen: $p;\\ p \\parallel AB,\\ |p, AB| = 4\\ \\text{cm}$.',
    kontrola: `Změř vzdálenost přímek na několika místech, vždy kolmo: všude má být ${txD(d, j)}.`,
  };
}

// ---------------------------------------------------------------------------
// Trojúhelníky

export interface TrojK extends UdajeZ {
  /** výška z vrcholu, třeba { C: '3' } */
  vyska?: Record<string, string | undefined>;
  /** těžnice z vrcholu, třeba { C: '5' } */
  teznice?: Record<string, string | undefined>;
}

function jedenPrvek(o: Record<string, string | undefined> | undefined, v: string[], co: string): { i: number; d: R } | null {
  const e = Object.entries(o ?? {}).filter(([, x]) => x !== undefined && x.trim());
  if (!e.length) return null;
  if (e.length > 1) throw new ChybaS(`Zadej nejvýš jednu ${co === 'výška' ? 'výšku' : 'těžnici'}.`);
  const i = v.indexOf(e[0][0]);
  if (i < 0) throw new ChybaS(`Vrchol ${e[0][0]} nepatří trojúhelníku ${v.join('')}.`);
  return { i, d: delka(e[0][1]!, `${co === 'výška' ? 'Výška' : 'Těžnice'} z vrcholu ${e[0][0]}`) };
}

const V_POLOROVINE = (z: string) => `Rýsuješ jen v jedné polorovině určené přímkou $${z}$. V opačné polorovině by vznikl souměrný, tedy shodný útvar, ten jako další řešení nepočítáme.`;

const POCET_VETA = (n: number) => (n === 0 ? 'Úloha nemá řešení.' : n === 1 ? 'Úloha má v polorovině 1 řešení.' : 'Úloha má v polorovině 2 řešení.');

/** Dokončí trojúhelník: vrchol W (jména L, R základny vlevo a vpravo) a hotové útvary. */
interface Zaklad {
  L: Bod;
  P: Bod;
  il: number;
  ip: number;
}

/** Zaokrouhlené číslo s desetinnou čárkou (na celé: 40 zůstane 40). */
const zaokrNa = (x: number, mist: number) => String(Number(x.toFixed(mist))).replace('.', ',');
export const zaokr = (x: number, j: string) => zaokrNa(x, j === 'mm' ? 0 : 1);

function kontrolaTroj(t: Troj, utvary: Bod[][], j: string, w: number): string | undefined {
  if (!utvary.length) return undefined;
  const cast = (T: Bod[], suf: string) => {
    const s: string[] = [];
    for (const i of [2, 0, 1]) {
      if (t.s[i]) continue;
      const [p, q] = konce(i);
      const jm = [p, q].map((k) => t.v[k] + (k === w && suf ? `_${suf}` : '')).join('');
      s.push(`$|${jm}|$ asi ${zaokr(vzdal(T[p], T[q]), j)} ${j}`);
    }
    for (let i = 0; i < 3; i++) {
      if (t.u[i] !== null) continue;
      const [p, q] = konce(i);
      const vrch = suf && i === w ? `${t.v[i]}_${suf}` : t.v[i];
      s.push(`úhel u $${vrch}$ asi ${zaokrNa(uhelStupne(T[p], T[i], T[q]), 0)}°`);
    }
    return s.join(', ');
  };
  if (utvary.length === 1) return `Změř, co v zadání nebylo. Má ti vyjít: ${cast(utvary[0], '')}.`;
  return `Změř, co v zadání nebylo. U trojúhelníku s vrcholem $${t.v[w]}_1$ ti má vyjít: ${cast(utvary[0], '1')}. U trojúhelníku s vrcholem $${t.v[w]}_2$: ${cast(utvary[1], '2')}.`;
}

export function trojuhelnik(z: TrojK, j = 'cm'): VysledekK {
  const t = nactiTroj(z);
  const v = t.v;
  const vys = jedenPrvek(z.vyska, v, 'výška');
  const tez = jedenPrvek(z.teznice, v, 'těžnice');
  const S = [0, 1, 2].filter((i) => t.s[i]);
  const U = [0, 1, 2].filter((i) => t.u[i] !== null);
  const pocetUdaju = S.length + U.length + (vys ? 1 : 0) + (tez ? 1 : 0);
  if (pocetUdaju < 3) throw new ChybaS(`Zadáváš jen ${pocetUdaju === 0 ? 'prázdná pole' : pocetUdaju === 1 ? 'jeden údaj' : 'dva údaje'}. Trojúhelník určí tři vhodné údaje.`);
  if (pocetUdaju > 3) throw new ChybaS('Zadej právě tři údaje. Z více údajů by si některé mohly odporovat.');
  if (U.length === 3) throw new ChybaS('Tři úhly trojúhelník neurčí. Takových trojúhelníků je nekonečně mnoho, liší se velikostí. Zadej aspoň jednu stranu.');
  const jm = v.join('');
  const zadaniTex = [texUdaje(t, j), vys ? `v_${stranaMala(v, vys.i)} = ${tD(vys.d, j)}` : '', tez ? `t_${stranaMala(v, tez.i)} = ${tD(tez.d, j)}` : ''].filter(Boolean).join(',\\ ');

  // --- společné stavební díly
  const zaklad = (i: number): Zaklad => {
    // strana i leží vodorovně, třetí vrchol i nad ní; vrcholy jdou proti směru hodinových ručiček
    const [il, ip] = i === 1 ? [2, 0] : konce(i);
    return { L: [0, 0], P: [num(t.s[i]!), 0], il, ip };
  };
  const krokStrana = (i: number, zz: Zaklad): KrokK => ({
    zapis: zUsecka(jmS(t, i), t.s[i]!, j),
    popis: `Narýsuj úsečku $${jmS(t, i)}$ dlouhou $${tD(t.s[i]!, j)}$.`,
    prvky: [
      { t: 'usecka', a: zz.L, b: zz.P },
      { t: 'bod', p: zz.L, jm: v[zz.il], smer: [-1, -0.7] },
      { t: 'bod', p: zz.P, jm: v[zz.ip], smer: [1, -0.7] },
    ],
  });
  const poloha = (zz: Zaklad, k: number) => (k === zz.il ? zz.L : zz.P);
  /** jednotkový směr ramene úhlu velikosti u ve vrcholu k základny */
  const rameno = (zz: Zaklad, k: number, u: number): Bod => (k === zz.il ? otoc([1, 0], u) : otoc([-1, 0], -u));
  const krokUhel = (zz: Zaklad, k: number, X: string, dosah: number): KrokK => {
    const druhy = k === zz.il ? zz.ip : zz.il;
    const V = poloha(zz, k);
    const s = rameno(zz, k, st(t.u[k]!));
    const nazev = `${v[druhy]}${v[k]}${X}`;
    return {
      zapis: zUhel(nazev, t.u[k]!),
      popis: `U bodu $${v[k]}$ sestroj úhel $${nazev}$ velikosti $${texU(t.u[k]!)}$. Dostaneš polopřímku $${v[k]}${X}$.`,
      prvky: [{ t: 'poloprimka', z: V, k: plus(V, krat(s, dosah)), jm: X }, { t: 'uhel', v: V, p: poloha(zz, druhy), q: plus(V, s), popis: textStupne(t.u[k]!) }],
    };
  };
  const krokBod = (w: number, T: Bod[], a: string, b: string, popis: string): KrokK => {
    const J = jmenaVariant(v[w], T.length);
    return { zapis: zBody(v[w], T.length, a, b), popis, prvky: T.map((p, i) => ({ t: 'bod', p, jm: zapisText(J[i]), smer: T.length > 1 ? [i ? 0.5 : -0.5, 1] : [0, 1] })) };
  };
  const hotovo = (zz: Zaklad, w: number, T: Bod[]): { krok: KrokK; utvary: Bod[][] } => {
    const J = jmenaVariant(v[w], T.length);
    const utvary = T.map((p) => {
      const u: Bod[] = [];
      u[zz.il] = zz.L;
      u[zz.ip] = zz.P;
      u[w] = p;
      return u;
    });
    const jmena = J.map((x) => v.map((y, i) => (i === w ? x : y)).join(''));
    return {
      krok: { zapis: jmena.map((x) => `\\triangle ${x}`).join(',\\ '), popis: T.length > 1 ? `Vytáhni oba trojúhelníky, $${jmena[0]}$ i $${jmena[1]}$. Oba vyhovují zadání.` : `Spoj body a trojúhelník $${jm}$ vytáhni silněji.`, prvky: utvary.map((body) => ({ t: 'utvar', body })) },
      utvary,
    };
  };
  const slozeni = (zz: Zaklad, w: number, T: Bod[], kroky: KrokK[], rozbor: string[], diskuse: string, veta?: VysledekK['veta'], t2: Troj = t): VysledekK => {
    let utvary: Bod[][] = [];
    if (T.length) {
      const h = hotovo(zz, w, T);
      kroky.push(h.krok);
      utvary = h.utvary;
    }
    return { nazev: `trojúhelník ${jm}`, zadaniTex, veta, rozbor, kroky, utvary, vrcholy: [...v], pocet: T.length, diskuse: `${diskuse} ${POCET_VETA(T.length)}${T.length ? ` ${V_POLOROVINE(jmS(t, w))}` : ''}`, kontrola: kontrolaTroj(t2, utvary, j, w) };
  };
  const [X, Y] = pomocna(v);
  const nadZ = (T: Bod[]) => T.filter((p) => p[1] > EPS);

  // --- výška nebo těžnice: musí patřit ke známé straně
  if (vys || tez) {
    const w = (vys ?? tez)!.i;
    if (vys && tez && vys.i !== tez.i) throw new ChybaS('Umím výšku a těžnici ze stejného vrcholu. Zadej obě ke stejné straně.');
    if (!t.s[w]) throw new ChybaS(`K ${vys ? 'výšce' : 'těžnici'} z vrcholu ${v[w]} zadej i stranu ${jmS(t, w)}, ke které patří.`);
    const zz = zaklad(w);
    const base = jmS(t, w);
    const kroky = [krokStrana(w, zz)];
    const rozbor: string[] = [`Stranu $${base}$ narýsuješ hned, znáš vrcholy $${v[konce(w)[0]]}$ a $${v[konce(w)[1]]}$. Hledáš bod $${v[w]}$.`];
    const zS = vzdal(zz.L, zz.P);
    const Sb: Bod = [zS / 2, 0];
    const dalsi = S.find((i) => i !== w);
    // strana „dalsi“ spojuje hledaný vrchol w s jedním krajním bodem základny
    const u = dalsi === undefined ? -1 : 3 - w - dalsi;
    const h = vys ? num(vys.d) : 0;
    const krokP = (body: Bod[]): KrokK => {
      const xs = [0, zS, ...body.map((p) => p[0])];
      const o = 0.14 * zS;
      return {
        zapis: `p;\\ p \\parallel ${base},\\ |p, ${base}| = ${tD(vys!.d, j)}`,
        popis: `Sestroj přímku $p$ rovnoběžnou s $${base}$ ve vzdálenosti $${tD(vys!.d, j)}$. Každý její bod je od přímky $${base}$ stejně daleko.`,
        prvky: [{ t: 'primka', a: [Math.min(...xs) - o, h], b: [Math.max(...xs) + o, h], jm: 'p' }],
      };
    };
    const krokS: KrokK = { zapis: `S;\\ S \\in ${base},\\ |${v[konce(w)[0]]}S| = |${v[konce(w)[1]]}S|`, popis: `Najdi střed $S$ strany $${base}$ (osou úsečky, nebo změřením).`, prvky: [{ t: 'bod', p: Sb, jm: 'S', smer: [0, -1] }] };
    const zVyska = `Výška z vrcholu $${v[w]}$ měří $${vys ? tD(vys.d, j) : ''}$, proto bod $${v[w]}$ leží na rovnoběžce $p$ s přímkou $${base}$ v této vzdálenosti.`;
    const zTez = `Těžnice spojuje bod $${v[w]}$ se středem $S$ strany $${base}$ a měří $${tez ? tD(tez.d, j) : ''}$, proto bod $${v[w]}$ leží na kružnici se středem $S$ a tímto poloměrem.`;
    const krokTez = (T: Bod[]): KrokK => ({ zapis: zKruz('k', 'S', tez!.d, j), popis: `Narýsuj kružnici $k$ se středem $S$ a poloměrem $${tD(tez!.d, j)}$ (délka těžnice).`, prvky: [{ t: 'kruznice', s: Sb, r: num(tez!.d), jm: 'k', kolem: T.length ? T : undefined }] });
    const krokStr = (k: string, T: Bod[]): KrokK => ({ zapis: zKruz(k, v[u], t.s[dalsi!]!, j), popis: `Narýsuj kružnici $${k}$ se středem $${v[u]}$ a poloměrem $${tD(t.s[dalsi!]!, j)}$ (strana $${jmS(t, dalsi!)}$).`, prvky: [{ t: 'kruznice', s: poloha(zz, u), r: num(t.s[dalsi!]!), jm: k, kolem: T.length ? T : undefined }] });
    if (vys && tez) {
      const T = prunikKP(Sb, num(tez.d), [0, h], VODOROVNE).map((x) => x.p);
      rozbor.push(zVyska, zTez);
      kroky.push(krokP(T), krokS, krokTez(T));
      const c = porovnejR(tez.d, vys.d);
      if (T.length) kroky.push(krokBod(w, T, 'k', 'p', T.length > 1 ? `Kružnice $k$ protne přímku $p$ ve dvou bodech, označ je $${v[w]}_1$ a $${v[w]}_2$.` : `Kružnice $k$ se přímky $p$ dotkne v jediném bodě $${v[w]}$.`));
      return slozeni(zz, w, T, kroky, rozbor, c > 0 ? `Těžnice je delší než výška ($${texR(tez.d)} > ${texR(vys.d)}$), kružnice $k$ protne přímku $p$ ve dvou bodech. Trojúhelníky jsou souměrné podle osy strany $${base}$, jen mají jinak umístěné vrcholy.` : c === 0 ? 'Těžnice je stejně dlouhá jako výška, kružnice $k$ se přímky $p$ jen dotkne. Trojúhelník je rovnoramenný.' : `Těžnice je kratší než výška ($${texR(tez.d)} < ${texR(vys.d)}$), kružnice $k$ na přímku $p$ nedosáhne.`);
    }
    if (vys && U.length) {
      const k = U[0];
      if (k === w) throw new ChybaS(`Úhel u vrcholu ${v[w]} leží proti straně ${base}. Takovou konstrukci (s množinou bodů) zatím neumím. Zadej úhel u ${v[zz.il]} nebo ${v[zz.ip]}.`);
      const s = rameno(zz, k, st(t.u[k]!));
      const T: Bod[] = [plus(poloha(zz, k), krat(s, h / s[1]))];
      rozbor.push(zVyska, `Úhel u vrcholu $${v[k]}$ měří $${texU(t.u[k]!)}$, proto bod $${v[w]}$ leží také na rameni tohoto úhlu.`);
      kroky.push(krokP(T), krokUhel(zz, k, X, vzdal(poloha(zz, k), T[0]) * 1.2), krokBod(w, T, 'p', `{\\mapsto}${v[k]}${X}`, `Bod $${v[w]}$ je průsečík přímky $p$ a polopřímky $${v[k]}${X}$.`));
      return slozeni(zz, w, T, kroky, rozbor, `Polopřímka $${v[k]}${X}$ protne rovnoběžku $p$ vždy právě jednou.`);
    }
    if (vys) {
      const T = prunikKP(poloha(zz, u), num(t.s[dalsi!]!), [0, h], VODOROVNE).map((x) => x.p);
      rozbor.push(zVyska, `Strana $${jmS(t, dalsi!)}$ měří $${tD(t.s[dalsi!]!, j)}$, proto bod $${v[w]}$ leží na kružnici se středem $${v[u]}$ a tímto poloměrem.`);
      kroky.push(krokP(T), krokStr('k', T));
      const c = porovnejR(t.s[dalsi!]!, vys.d);
      if (T.length) kroky.push(krokBod(w, T, 'k', 'p', T.length > 1 ? `Kružnice $k$ protne přímku $p$ ve dvou bodech, označ je $${v[w]}_1$ a $${v[w]}_2$.` : `Kružnice $k$ se přímky $p$ dotkne v jediném bodě $${v[w]}$.`));
      return slozeni(zz, w, T, kroky, rozbor, c > 0 ? `Strana je delší než výška ($${texR(t.s[dalsi!]!)} > ${texR(vys.d)}$), kružnice $k$ protne přímku $p$ dvakrát. Vzniknou dva různé trojúhelníky.` : c === 0 ? `Strana je stejně dlouhá jako výška, kružnice $k$ se přímky $p$ jen dotkne. U vrcholu $${v[u]}$ je pravý úhel.` : `Strana je kratší než výška ($${texR(t.s[dalsi!]!)} < ${texR(vys.d)}$), kružnice $k$ na přímku $p$ nedosáhne.`);
    }
    if (dalsi === undefined) throw new ChybaS('K těžnici zadej ještě jednu stranu nebo výšku. Těžnici s úhlem zatím neumím.');
    const T = nadZ(prunikKK(poloha(zz, u), num(t.s[dalsi]!), Sb, num(tez!.d)));
    rozbor.push(`Strana $${jmS(t, dalsi)}$ měří $${tD(t.s[dalsi]!, j)}$, proto bod $${v[w]}$ leží na kružnici se středem $${v[u]}$ a tímto poloměrem.`, zTez);
    kroky.push(krokS, krokTez(T), krokStr('l', T));
    if (T.length) kroky.push(krokBod(w, T, 'k', 'l', `Bod $${v[w]}$ je průsečík kružnic $k$ a $l$.`));
    return slozeni(zz, w, T, kroky, rozbor, T.length ? `Kružnice se v polorovině protnou jednou (trojúhelník $${v[u]}S${v[w]}$ sestrojíš podle věty sss).` : `Kružnice se neprotnou: trojúhelník $${v[u]}S${v[w]}$ nesplňuje trojúhelníkovou nerovnost.`);
  }

  // --- sss
  if (S.length === 3) {
    const zz = zaklad(2);
    const [a, b] = [t.s[0]!, t.s[1]!];
    const T = nadZ(prunikKK(zz.L, num(b), zz.P, num(a)));
    const serazene = [...(t.s as R[])].sort(porovnejR);
    const soucet = r(serazene[0].c * serazene[1].j + serazene[1].c * serazene[0].j, serazene[0].j * serazene[1].j);
    const c = porovnejR(soucet, serazene[2]);
    const ner = `${texR(serazene[0])} + ${texR(serazene[1])} = ${texR(soucet)}`;
    const rozbor = [
      c > 0
        ? `Znáš tři strany (věta sss). Nejdřív ověř trojúhelníkovou nerovnost: dvě kratší strany mají dohromady $${ner}$ a $${texR(soucet)} > ${texR(serazene[2])}$. Trojúhelník půjde sestrojit.`
        : `Znáš tři strany (věta sss). Nejdřív ověř trojúhelníkovou nerovnost: dvě kratší strany mají dohromady $${ner}$, ale nejdelší strana měří $${texR(serazene[2])}$. Trojúhelník sestrojit nepůjde.`,
      `Bod $${v[2]}$ je od $${v[0]}$ vzdálený $${tD(b, j)}$ a od $${v[1]}$ $${tD(a, j)}$, leží tedy na dvou kružnicích.`,
    ];
    const kolem = T.length ? T : undefined;
    const kroky: KrokK[] = [
      krokStrana(2, zz),
      { zapis: zKruz('k', v[0], b, j), popis: `Narýsuj kružnici $k$ se středem $${v[0]}$ a poloměrem $${tD(b, j)}$ (strana $${jmS(t, 1)}$). Stačí oblouk.`, prvky: [{ t: 'kruznice', s: zz.L, r: num(b), jm: 'k', kolem }] },
      { zapis: zKruz('l', v[1], a, j), popis: `Narýsuj kružnici $l$ se středem $${v[1]}$ a poloměrem $${tD(a, j)}$ (strana $${jmS(t, 0)}$).`, prvky: [{ t: 'kruznice', s: zz.P, r: num(a), jm: 'l', kolem }] },
    ];
    if (T.length) kroky.push(krokBod(2, T, 'k', 'l', `Bod $${v[2]}$ je průsečík kružnic $k$ a $l$.`));
    return slozeni(zz, 2, T, kroky, rozbor, c > 0 ? 'Kružnice se v polorovině protnou v jednom bodě.' : c === 0 ? 'Kružnice se jen dotknou v bodě, který leží na přímce. Trojúhelník nevznikne.' : 'Kružnice se neprotnou, protože strany nesplňují trojúhelníkovou nerovnost.', 'sss');
  }

  if (S.length === 2) {
    const k = 3 - S[0] - S[1]; // vrchol sevřený oběma stranami
    if (t.u[k] !== null) {
      // sus: základna je strana 2 (AB), když ji známe, jinak strana 0 (BC)
      const zi = S.includes(2) ? 2 : 0;
      const zz = zaklad(zi);
      const druha = S.find((i) => i !== zi)!;
      const d2 = num(t.s[druha]!);
      const Vk = poloha(zz, k);
      const T: Bod[] = [plus(Vk, krat(rameno(zz, k, st(t.u[k]!)), d2))];
      const kroky = [
        krokStrana(zi, zz),
        krokUhel(zz, k, X, Math.max(d2 * 1.25, 0.6 * num(t.s[zi]!))),
        { zapis: zKruz('k', v[k], t.s[druha]!, j), popis: `Narýsuj kružnici $k$ se středem $${v[k]}$ a poloměrem $${tD(t.s[druha]!, j)}$ (strana $${jmS(t, druha)}$).`, prvky: [{ t: 'kruznice', s: Vk, r: d2, jm: 'k', kolem: T }] } as KrokK,
        krokBod(zi, T, 'k', `{\\mapsto}${v[k]}${X}`, `Kde kružnice protne polopřímku $${v[k]}${X}$, leží bod $${v[zi]}$.`),
      ];
      return slozeni(zz, zi, T, kroky, [`Znáš dvě strany a úhel, který svírají (věta sus). Narýsuješ stranu $${jmS(t, zi)}$ a u bodu $${v[k]}$ úhel $${texUh(t, k)}$. Bod $${v[zi]}$ leží na jeho rameni ve vzdálenosti $${tD(t.s[druha]!, j)}$ od $${v[k]}$.`], `Polopřímka $${v[k]}${X}$ má s kružnicí $k$ právě jeden společný bod.`, 'sus');
    }
    // úhel proti jedné ze stran: základna je druhá strana
    const i = U[0]; // úhel leží proti straně i
    const zi = S.find((x) => x !== i)!;
    const zz = zaklad(zi);
    const druhy = 3 - i - zi; // střed kružnice: druhý krajní bod základny (strana i ho spojuje s vrcholem zi)
    const a = t.s[i]!;
    const smer = rameno(zz, i, st(t.u[i]!));
    const T = prunikKP(poloha(zz, druhy), num(a), poloha(zz, i), smer)
      .filter((x) => x.t > 1e-7 * num(a))
      .map((x) => x.p);
    const c = porovnejR(a, t.s[zi]!);
    const dosah = Math.max(1.15 * Math.max(0, ...T.map((p) => vzdal(p, poloha(zz, i)))), 1.1 * num(t.s[zi]!));
    const kroky = [
      krokStrana(zi, zz),
      krokUhel(zz, i, X, dosah),
      { zapis: zKruz('k', v[druhy], a, j), popis: `Narýsuj kružnici $k$ se středem $${v[druhy]}$ a poloměrem $${tD(a, j)}$ (strana $${jmS(t, i)}$).`, prvky: [{ t: 'kruznice', s: poloha(zz, druhy), r: num(a), jm: 'k', kolem: T.length ? T : undefined }] } as KrokK,
    ];
    if (T.length) kroky.push(krokBod(zi, T, 'k', `{\\mapsto}${v[i]}${X}`, T.length > 1 ? `Kružnice protne polopřímku $${v[i]}${X}$ dvakrát, označ průsečíky $${v[zi]}_1$ a $${v[zi]}_2$.` : `Kde kružnice protne polopřímku $${v[i]}${X}$, leží bod $${v[zi]}$.`));
    const srov = `$${texR(a)} ${c > 0 ? '>' : c < 0 ? '<' : '='} ${texR(t.s[zi]!)}$`;
    const diskuse =
      c > 0
        ? `Úhel leží proti větší ze zadaných stran (${srov}, věta Ssu). Druhý průsečík kružnice s přímkou by ležel až za bodem $${v[i]}$, na polopřímce není.`
        : T.length === 2
          ? `Úhel leží proti menší ze zadaných stran (${srov}). Kružnice protne polopřímku ve dvou bodech a vzniknou dva různé trojúhelníky.`
          : T.length === 1
            ? c === 0
              ? `Zadané strany jsou stejně dlouhé, trojúhelník je rovnoramenný. Kružnice prochází bodem $${v[i]}$ a polopřímku protne ještě jednou.`
              : `Kružnice se polopřímky jen dotkne, u vrcholu $${v[zi]}$ je pravý úhel.`
            : t.u[i]! >= 90 * STUPEN
            ? `Zadaný úhel je ${t.u[i]! === 90 * STUPEN ? 'pravý' : 'tupý'}, proto by proti němu musela ležet nejdelší strana. Strana $${jmS(t, i)}$ ale delší není (${srov}).`
            : `Strana $${jmS(t, i)}$ je na zadaný úhel moc krátká, kružnice na polopřímku $${v[i]}${X}$ nedosáhne.`;
    return slozeni(zz, zi, T, kroky, [`Znáš dvě strany a úhel proti straně $${jmS(t, i)}$. Narýsuješ stranu $${jmS(t, zi)}$ a u bodu $${v[i]}$ úhel $${texUh(t, i)}$. Bod $${v[zi]}$ leží na jeho rameni a zároveň na kružnici se středem $${v[druhy]}$ a poloměrem $${tD(a, j)}$.`], diskuse, c > 0 ? 'Ssu' : 'ssu');
  }

  // --- usu: strana a dva úhly
  const zi = S[0];
  const zz = zaklad(zi);
  const [p, q] = konce(zi);
  const rozbor: string[] = [];
  let t2: Troj = t;
  const soucet = t.u[U[0]]! + t.u[U[1]]!;
  if (t.u[p] === null || t.u[q] === null) {
    if (soucet >= 180 * STUPEN) throw new ChybaS(`Úhly ${textUh(t, U[0])} a ${textUh(t, U[1])} mají dohromady aspoň 180°. Takový trojúhelník neexistuje.`);
    const d = doplnUhly(t);
    t2 = d.t;
    const ch = t.u[p] === null ? p : q;
    rozbor.push(`Znáš stranu $${jmS(t, zi)}$, ale úhel $${texUh(t, zi)}$ u ní neleží. Dopočítej úhel u bodu $${v[ch]}$: $${texUh(t, ch)} = 180^\\circ - ${texU(t.u[zi]!)} - ${texU(t.u[3 - zi - ch]!)} = ${texU(t2.u[ch]!)}$. Teď znáš oba přilehlé úhly (věta usu).`);
  } else
    rozbor.push(
      soucet < 180 * STUPEN
        ? `Znáš stranu a oba úhly k ní přilehlé (věta usu). Ověř součet úhlů: $${texU(t.u[p]!)} + ${texU(t.u[q]!)} = ${texU(soucet)}$, to je méně než $180^\\circ$. Trojúhelník půjde sestrojit.`
        : `Znáš stranu a oba úhly k ní přilehlé (věta usu). Ověř součet úhlů: $${texU(t.u[p]!)} + ${texU(t.u[q]!)} = ${texU(soucet)}$, to není méně než $180^\\circ$. Trojúhelník sestrojit nepůjde.`,
    );
  rozbor.push(`Bod $${v[zi]}$ leží na ramenech obou úhlů.`);
  const sp = rameno(zz, p, st(t2.u[p]!));
  const sq = rameno(zz, q, st(t2.u[q]!));
  const pr = prunikPP(poloha(zz, p), sp, poloha(zz, q), sq);
  const T: Bod[] = pr && pr.s > EPS && pr.t > EPS && t2.u[p]! + t2.u[q]! < 180 * STUPEN ? [pr.p] : [];
  const tz: Troj = { ...t2 };
  const dos = (k: number) => (T.length ? 1.18 * vzdal(poloha(zz, k), T[0]) : 0.9 * num(t.s[zi]!));
  const uhelZ = (k: number, X0: string): KrokK => {
    const druhy = k === p ? q : p;
    const V = poloha(zz, k);
    const s = k === p ? sp : sq;
    const nazev = `${v[druhy]}${v[k]}${X0}`;
    return { zapis: zUhel(nazev, tz.u[k]!), popis: `U bodu $${v[k]}$ sestroj úhel $${nazev}$ velikosti $${texU(tz.u[k]!)}$.`, prvky: [{ t: 'poloprimka', z: V, k: plus(V, krat(s, dos(k))), jm: X0 }, { t: 'uhel', v: V, p: poloha(zz, druhy), q: plus(V, s), popis: textStupne(tz.u[k]!) }] };
  };
  const kroky = [krokStrana(zi, zz), uhelZ(p, X), uhelZ(q, Y)];
  if (T.length) kroky.push(krokBod(zi, T, `{\\mapsto}${v[p]}${X}`, `{\\mapsto}${v[q]}${Y}`, `Polopřímky $${v[p]}${X}$ a $${v[q]}${Y}$ se protnou v bodě $${v[zi]}$.`));
  return slozeni(zz, zi, T, kroky, rozbor, T.length ? 'Ramena úhlů se v polorovině protnou právě v jednom bodě.' : 'Ramena úhlů se v polorovině neprotnou.', 'usu', t2);
}

/** malé písmeno strany proti vrcholu: C → c */
const stranaMala = (v: string[], i: number) => v[i].toLowerCase();
const textStupne = (s: number) => (s % STUPEN === 0 ? `${s / STUPEN}°` : `${zaokrNa(s / STUPEN, 2)}°`);

// ---------------------------------------------------------------------------
// Čtyřúhelníky ABCD (AB vodorovně, C a D nad ní)

export type DruhC = 'rovnobeznik' | 'obdelnik' | 'ctverec' | 'kosoctverec' | 'lichobeznik' | 'obecny';

/** Údaje: strany a = |AB|, b = |BC|, c = |CD|, d = |DA|, úhlopříčky e = |AC|, f = |BD|, úhly α (u A), β (u B), výška v ke straně AB. */
export interface CtyrK {
  druh: DruhC;
  a?: string;
  b?: string;
  c?: string;
  d?: string;
  e?: string;
  f?: string;
  alfa?: string;
  beta?: string;
  v?: string;
}

export const NAZEV_C: Record<DruhC, string> = {
  rovnobeznik: 'rovnoběžník',
  obdelnik: 'obdélník',
  ctverec: 'čtverec',
  kosoctverec: 'kosočtverec',
  lichobeznik: 'lichoběžník',
  obecny: 'čtyřúhelník',
};

/** Které trojice (čtveřice) údajů konstrukce umí. */
export const SADY_UDAJU: Record<DruhC, string[][]> = {
  rovnobeznik: [['a', 'b', 'beta'], ['a', 'b', 'alfa'], ['a', 'b', 'e'], ['a', 'b', 'f'], ['a', 'b', 'v']],
  obdelnik: [['a', 'b'], ['a', 'e']],
  ctverec: [['a'], ['e']],
  kosoctverec: [['a', 'alfa'], ['a', 'beta'], ['a', 'e'], ['e', 'f'], ['a', 'v']],
  lichobeznik: [['a', 'b', 'c', 'beta'], ['a', 'c', 'd', 'alfa'], ['a', 'b', 'c', 'e'], ['a', 'c', 'd', 'f'], ['a', 'd', 'alfa', 'beta']],
  obecny: [['a', 'b', 'c', 'd', 'e']],
};

const JM_UDAJE: Record<string, string> = { a: 'a', b: 'b', c: 'c', d: 'd', e: '|AC|', f: '|BD|', alfa: 'α', beta: 'β', v: 'výška v' };
const TEX_UDAJE: Record<string, string> = { a: 'a', b: 'b', c: 'c', d: 'd', e: '|AC|', f: '|BD|', alfa: '\\alpha', beta: '\\beta', v: 'v' };

export function ctyruhelnik(z: CtyrK, j = 'cm'): VysledekK {
  const klice = (['a', 'b', 'c', 'd', 'e', 'f', 'alfa', 'beta', 'v'] as const).filter((k) => z[k]?.trim());
  const nazev = NAZEV_C[z.druh];
  const sada = SADY_UDAJU[z.druh].find((s) => s.length === klice.length && s.every((k) => (klice as string[]).includes(k)));
  if (!sada) throw new ChybaS(`Z těchhle údajů ${nazev} sestrojit neumím. Zadej jednu z možností: ${SADY_UDAJU[z.druh].map((s) => s.map((k) => JM_UDAJE[k]).join(', ')).join('; ')}.`);
  const D: Record<string, R> = {};
  const U: Record<string, number> = {};
  for (const k of klice) {
    if (k === 'alfa' || k === 'beta') U[k] = vnitrni(z[k]!, k === 'alfa' ? 'u vrcholu A' : 'u vrcholu B');
    else D[k] = delka(z[k]!, k === 'e' ? 'Úhlopříčka AC' : k === 'f' ? 'Úhlopříčka BD' : k === 'v' ? 'Výška' : `Strana ${k}`);
  }
  const zadaniTex = klice.map((k) => `${TEX_UDAJE[k]} = ${k in U ? texU(U[k]) : tD(D[k], j)}`).join(',\\ ');
  const kroky: KrokK[] = [];
  const A: Bod = [0, 0];
  const hotovo = (utvary: Bod[][], rozbor: string[], diskuse: string, zakladna = 'AB'): VysledekK => {
    const n = utvary.length;
    if (n) {
      const jm = n > 1 ? utvary.map((_x, i) => `ABC_${i + 1}D_${i + 1}`) : ['ABCD'];
      kroky.push({ zapis: `\\text{${nazev} }${jm.join(',\\ ')}`, popis: n > 1 ? 'Vytáhni oba útvary. Oba vyhovují zadání.' : `Spoj vrcholy a ${nazev} $ABCD$ vytáhni silněji.`, prvky: utvary.map((body) => ({ t: 'utvar', body })) });
    }
    return { nazev: `${nazev} ABCD`, zadaniTex, rozbor, kroky, utvary, vrcholy: ['A', 'B', 'C', 'D'], pocet: n, diskuse: `${diskuse} ${POCET_VETA(n)}${n ? ` ${V_POLOROVINE(zakladna)}` : ''}`, kontrola: kontrolaC(utvary, klice as string[], z.druh, j) };
  };
  const strana = (d: R): Bod => {
    const B: Bod = [num(d), 0];
    kroky.push({ zapis: zUsecka('AB', d, j), popis: `Narýsuj stranu $AB$ dlouhou $${tD(d, j)}$.`, prvky: [{ t: 'usecka', a: A, b: B }, { t: 'bod', p: A, jm: 'A', smer: [-1, -0.7] }, { t: 'bod', p: B, jm: 'B', smer: [1, -0.7] }] });
    return B;
  };
  const kruz = (k: string, jmS0: string, s: Bod, d: R, kolem: Bod[], proc: string) =>
    kroky.push({ zapis: zKruz(k, jmS0, d, j), popis: `Narýsuj kružnici $${k}$ se středem $${jmS0}$ a poloměrem $${tD(d, j)}$ (${proc}).`, prvky: [{ t: 'kruznice', s, r: num(d), jm: k, kolem: kolem.length ? kolem : undefined }] });
  const bod = (c: string, T: Bod[], a: string, b: string, popis: string) =>
    kroky.push({ zapis: zBody(c, T.length, a, b), popis, prvky: T.map((p, i) => ({ t: 'bod', p, jm: zapisText(jmenaVariant(c, T.length)[i]), smer: c === 'D' ? [-0.6, 1] : [0.6, 1] })) });
  const uhelU = (V: Bod, P: Bod, jm: string, u: number, dosah: number): Bod => {
    const s = V === A || V[0] < P[0] ? otoc([1, 0], st(u)) : otoc([-1, 0], -st(u));
    kroky.push({ zapis: zUhel(jm, u), popis: `U bodu $${jm[1]}$ sestroj úhel $${jm}$ velikosti $${texU(u)}$.`, prvky: [{ t: 'poloprimka', z: V, k: plus(V, krat(s, dosah)), jm: jm[2] }, { t: 'uhel', v: V, p: P, q: plus(V, s), popis: textStupne(u) }] });
    return s;
  };
  const primkaP = (y: number, xs: number[], jmBodu: string, a: number) => {
    const o = 0.14 * a;
    kroky.push({ zapis: `p;\\ p \\parallel AB,\\ ${jmBodu} \\in p`, popis: `Bodem $${jmBodu}$ veď přímku $p$ rovnoběžnou s $AB$.`, prvky: [{ t: 'primka', a: [Math.min(0, ...xs) - o, y], b: [Math.max(a, ...xs) + o, y], jm: 'p' }] });
  };
  /** Doplnění na rovnoběžník ze tří vrcholů: C (nebo D) už známe, případně dvě varianty; p už může být narýsovaná. */
  const doplnRovnobeznik = (B: Bod, zname: 'C' | 'D', T: Bod[], pUz = false): Bod[][] => {
    const a = B[0];
    const druhe = T.map((t) => (zname === 'C' ? minus(t, B) : plus(t, B)) as Bod);
    const cil = zname === 'C' ? 'D' : 'C';
    const [bodQ, strQ] = zname === 'C' ? ['A', 'BC'] : ['B', 'AD'];
    if (!pUz) primkaP(T[0][1], [...T, ...druhe].map((p) => p[0]), zname, a);
    const Q = zname === 'C' ? A : B;
    const n = T.length;
    const q = n > 1 ? ['q_1', 'q_2'] : ['q'];
    kroky.push({
      zapis: q.map((x, i) => `${x};\\ ${x} \\parallel ${n > 1 ? `${strQ}_${i + 1}` : strQ},\\ ${bodQ} \\in ${x}`).join(';\\quad '),
      popis: n > 1 ? `Bodem $${bodQ}$ veď rovnoběžku s úsečkou $${strQ}_1$ a rovnoběžku s úsečkou $${strQ}_2$.` : `Bodem $${bodQ}$ veď přímku $q$ rovnoběžnou s $${strQ}$.`,
      prvky: [...T.map((t): PrvekK => ({ t: 'usecka', a: zname === 'C' ? B : A, b: t, pomocna: true })), ...druhe.map((t, i): PrvekK => ({ t: 'primka', a: plus(Q, krat(minus(t, Q), 1.12)), b: plus(Q, krat(minus(t, Q), -0.35)), jm: zapisText(q[i]) }))],
    });
    kroky.push({ zapis: n > 1 ? `${cil}_1 \\in p \\cap q_1,\\ ${cil}_2 \\in p \\cap q_2` : zBod(cil, 'p', 'q'), popis: n > 1 ? `Kde rovnoběžky protnou přímku $p$, leží body $${cil}_1$ a $${cil}_2$.` : `Bod $${cil}$ je průsečík přímek $p$ a $q$. Protější strany jsou teď rovnoběžné.`, prvky: druhe.map((p, i) => ({ t: 'bod', p, jm: zapisText(jmenaVariant(cil, n)[i]), smer: cil === 'D' ? [-0.6, 1] : [0.6, 1] })) });
    return T.map((t, i) => (zname === 'C' ? [A, B, t, druhe[i]] : [A, B, druhe[i], t]));
  };
  const nad = (T: Bod[]) => T.filter((p) => p[1] > EPS);
  const je = (...k: string[]) => sada.length === k.length && k.every((x) => sada.includes(x));
  const ROV = z.druh === 'kosoctverec' ? 'Všechny strany kosočtverce jsou stejně dlouhé a protější strany jsou rovnoběžné.' : z.druh === 'ctverec' ? 'Čtverec má všechny strany stejně dlouhé a všechny úhly pravé.' : z.druh === 'obdelnik' ? 'Obdélník má všechny úhly pravé a protější strany rovnoběžné.' : 'Protější strany rovnoběžníku jsou rovnoběžné a stejně dlouhé.';

  // --- čtverec a kosočtverec z úhlopříček
  if (je('e') || je('e', 'f') || (z.druh === 'kosoctverec' && je('a', 'e'))) {
    const e = D.e;
    const E = num(e);
    // úhlopříčka AC vodorovně; B pod ní, D nad ní
    const C: Bod = [E, 0];
    kroky.push({ zapis: zUsecka('AC', e, j), popis: `Narýsuj úhlopříčku $AC$ dlouhou $${tD(e, j)}$.`, prvky: [{ t: 'usecka', a: A, b: C, pomocna: true }, { t: 'bod', p: A, jm: 'A', smer: [-1, 0] }, { t: 'bod', p: C, jm: 'C', smer: [1, 0] }] });
    if (z.a?.trim()) {
      const T = prunikKK(A, num(D.a), C, num(D.a));
      const ok = T.length === 2;
      kruz('k', 'A', A, D.a, ok ? T : [], 'strana kosočtverce');
      kruz('l', 'C', C, D.a, ok ? T : [], 'také strana kosočtverce');
      if (ok) kroky.push({ zapis: 'B, D;\\ B, D \\in k \\cap l', popis: 'Kružnice se protnou ve dvou bodech, to jsou zbývající vrcholy $B$ a $D$.', prvky: [{ t: 'bod', p: T[1], jm: 'B', smer: [0, -1] }, { t: 'bod', p: T[0], jm: 'D', smer: [0, 1] }] });
      return bezPoloroviny(hotovo(ok ? [[A, T[1], C, T[0]]] : [], ['Body $B$ a $D$ jsou od $A$ i od $C$ vzdálené o délku strany. Leží tedy na dvou kružnicích se stejným poloměrem.'], ok ? 'Kružnice se protnou ve dvou bodech. Oba patří do jednoho kosočtverce, leží na opačných stranách úhlopříčky.' : 'Dvě strany dohromady nejsou delší než úhlopříčka, trojúhelník $ABC$ nejde sestrojit.'));
    }
    const pul = z.druh === 'ctverec' ? r(e.c, e.j * 2n) : r(D.f.c, D.f.j * 2n);
    const h = num(pul);
    const S: Bod = [E / 2, 0];
    const [B, Dd]: Bod[] = [[E / 2, -h], [E / 2, h]];
    kroky.push({ zapis: 'o;\\ o \\text{ je osa úsečky } AC', popis: 'Sestroj osu úsečky $AC$. Je kolmá na úhlopříčku a prochází jejím středem.', prvky: [{ t: 'primka', a: [E / 2, -1.25 * h], b: [E / 2, 1.25 * h], jm: 'o', osa: true }] });
    kroky.push({ zapis: 'S;\\ S \\in o \\cap AC', popis: 'Průsečík osy a úhlopříčky je střed $S$.', prvky: [{ t: 'bod', p: S, jm: 'S', smer: [1, -1] }, { t: 'uhel', v: S, p: C, q: Dd }] });
    kruz('k', 'S', S, pul, [B, Dd], z.druh === 'ctverec' ? 'polovina úhlopříčky' : 'polovina úhlopříčky $BD$');
    kroky.push({ zapis: 'B, D;\\ B, D \\in k \\cap o', popis: 'Kružnice protne osu v bodech $B$ a $D$.', prvky: [{ t: 'bod', p: B, jm: 'B', smer: [-0.8, -0.8] }, { t: 'bod', p: Dd, jm: 'D', smer: [-0.8, 0.8] }] });
    return bezPoloroviny(hotovo([[A, B, C, Dd]], [z.druh === 'ctverec' ? 'Úhlopříčky čtverce jsou stejně dlouhé, kolmé a navzájem se půlí. Pozor, $AC$ je úhlopříčka, ne strana!' : 'Úhlopříčky kosočtverce jsou na sebe kolmé a navzájem se půlí.'], 'Osa i kružnice jsou určené jednoznačně.'));
  }

  // --- rovnoběžníky
  if (z.druh !== 'lichobeznik' && z.druh !== 'obecny') {
    const a = D.a;
    const b = z.druh === 'ctverec' || z.druh === 'kosoctverec' ? a : D.b;
    const bn = z.druh === 'ctverec' || z.druh === 'kosoctverec' ? 'všechny strany jsou stejně dlouhé' : 'strana $BC$';
    const B = strana(a);
    if (z.druh === 'obdelnik' && je('a', 'e')) {
      const s = uhelU(B, A, 'ABX', 90 * STUPEN, 1.2 * Math.sqrt(Math.max(num(D.e) ** 2 - num(a) ** 2, num(a) ** 2 / 4)));
      const T = porovnejR(D.e, a) > 0 ? prunikKP(A, num(D.e), B, s).filter((x) => x.t > EPS).map((x) => x.p) : [];
      kruz('k', 'A', A, D.e, T, 'úhlopříčka $AC$');
      if (T.length) bod('C', T, 'k', '{\\mapsto}BX', 'Bod $C$ je průsečík kružnice $k$ a polopřímky $BX$.');
      return hotovo(T.length ? doplnRovnobeznik(B, 'C', T) : [], ['Úhel u bodu $B$ je pravý. V trojúhelníku $ABC$ znáš stranu $AB$, úhlopříčku $AC$ a pravý úhel proti ní (věta Ssu).', ROV], T.length ? 'Úhlopříčka je delší než strana $AB$, kružnice protne polopřímku jednou.' : 'Úhlopříčka obdélníku musí být delší než jeho strana.');
    }
    const uh = je('a', 'b') || z.druh === 'ctverec' ? { beta: 90 * STUPEN } : U;
    if ('beta' in uh || 'alfa' in uh) {
      const uB = 'beta' in uh;
      const [V, P, jm] = uB ? [B, A, 'ABX'] : [A, B, 'BAX'];
      const u = (uh as Record<string, number>)[uB ? 'beta' : 'alfa'];
      const s = uhelU(V as Bod, P as Bod, jm as string, u, 1.25 * num(b));
      const T: Bod[] = [plus(V as Bod, krat(s, num(b)))];
      const c = uB ? 'C' : 'D';
      kruz('k', uB ? 'B' : 'A', V as Bod, b, T, uB || bn !== 'strana $BC$' ? bn : 'strana $AD$ je stejně dlouhá jako $BC$');
      bod(c, T, 'k', `{\\mapsto}${uB ? 'B' : 'A'}X`, `Kde kružnice protne polopřímku, leží bod $${c}$.`);
      return hotovo(doplnRovnobeznik(B, c, T), [`Nejdřív sestroj trojúhelník $${uB ? 'ABC' : 'ABD'}$: znáš dvě strany a úhel, který svírají (věta sus).`, ROV], 'Trojúhelník podle věty sus je určený jednoznačně a rovnoběžky se protnou v jednom bodě.');
    }
    if (D.v) {
      const h = num(D.v);
      const T = prunikKP(B, num(b), [0, h], VODOROVNE).map((x) => x.p);
      const o = 0.14 * num(a);
      const xs = [0, num(a), ...T.flatMap((p) => [p[0], p[0] - num(a)])];
      kroky.push({ zapis: `p;\\ p \\parallel AB,\\ |p, AB| = ${tD(D.v, j)}`, popis: `Sestroj přímku $p$ rovnoběžnou s $AB$ ve vzdálenosti $${tD(D.v, j)}$. Leží na ní strana $CD$.`, prvky: [{ t: 'primka', a: [Math.min(...xs) - o, h], b: [Math.max(...xs) + o, h], jm: 'p' }] });
      kruz('k', 'B', B, b, T, bn);
      if (T.length) bod('C', T, 'k', 'p', T.length > 1 ? 'Kružnice protne přímku $p$ dvakrát, označ průsečíky $C_1$ a $C_2$.' : 'Kružnice se přímky $p$ dotkne v bodě $C$.');
      const c = porovnejR(b, D.v);
      return hotovo(T.length ? doplnRovnobeznik(B, 'C', T, true) : [], ['Výška určuje, jak daleko od $AB$ leží protější strana $CD$. Bod $C$ leží na rovnoběžce $p$ a na kružnici se středem $B$.', ROV], c > 0 ? `Strana je delší než výška ($${texR(b)} > ${texR(D.v)}$), kružnice $k$ protne přímku $p$ dvakrát. Oba útvary jsou shodné, jeden se „naklání“ doleva a druhý doprava.` : c === 0 ? 'Strana je stejně dlouhá jako výška, kružnice $k$ se přímky $p$ jen dotkne. Vznikne pravoúhelník.' : `Strana je kratší než výška ($${texR(b)} < ${texR(D.v)}$), kružnice $k$ na přímku $p$ nedosáhne.`);
    }
    // úhlopříčka: trojúhelník ABC (e) nebo ABD (f) podle sss
    const sE = !!D.e;
    const [r1, r2] = sE ? [D.e, b] : [b, D.f];
    const T = nad(prunikKK(A, num(r1), B, num(r2)));
    kruz('k', 'A', A, r1, T, sE ? 'úhlopříčka $AC$' : 'strana $AD$ je stejně dlouhá jako $BC$');
    kruz('l', 'B', B, r2, T, sE ? 'strana $BC$' : 'úhlopříčka $BD$');
    const c = sE ? 'C' : 'D';
    if (T.length) bod(c, T, 'k', 'l', `Bod $${c}$ je průsečík kružnic $k$ a $l$.`);
    return hotovo(T.length ? doplnRovnobeznik(B, c, T) : [], [`Úhlopříčka rozdělí rovnoběžník na dva trojúhelníky. V trojúhelníku $${sE ? 'ABC' : 'ABD'}$ znáš všechny tři strany (věta sss).`, ROV], T.length ? 'Kružnice se v polorovině protnou jednou a rovnoběžky také.' : `Kružnice se neprotnou, trojúhelník $${sE ? 'ABC' : 'ABD'}$ nesplňuje trojúhelníkovou nerovnost.`);
  }

  // --- obecný čtyřúhelník: dva trojúhelníky podle sss
  if (z.druh === 'obecny') {
    const E = num(D.e);
    const C: Bod = [E, 0];
    kroky.push({ zapis: zUsecka('AC', D.e, j), popis: `Narýsuj úhlopříčku $AC$ dlouhou $${tD(D.e, j)}$.`, prvky: [{ t: 'usecka', a: A, b: C, pomocna: true }, { t: 'bod', p: A, jm: 'A', smer: [-1, 0] }, { t: 'bod', p: C, jm: 'C', smer: [1, 0] }] });
    const Bp = prunikKK(A, num(D.a), C, num(D.b)).filter((p) => p[1] < -EPS);
    kruz('k', 'A', A, D.a, Bp, 'strana $AB$');
    kruz('l', 'C', C, D.b, Bp, 'strana $BC$');
    if (Bp.length) kroky.push({ zapis: zBod('B', 'k', 'l'), popis: 'Bod $B$ je průsečík kružnic $k$ a $l$ v jedné polorovině, třeba pod přímkou $AC$.', prvky: [{ t: 'bod', p: Bp[0], jm: 'B', smer: [0, -1] }] });
    const Dp = Bp.length ? prunikKK(A, num(D.d), C, num(D.c)).filter((p) => p[1] > EPS) : [];
    if (Bp.length) {
      kruz('m', 'A', A, D.d, Dp, 'strana $AD$');
      kruz('n', 'C', C, D.c, Dp, 'strana $CD$');
      if (Dp.length) kroky.push({ zapis: `${zBod('D', 'm', 'n')},\\ D \\text{ v opačné polorovině než } B`, popis: 'Bod $D$ je průsečík kružnic $m$ a $n$ v opačné polorovině, než leží $B$.', prvky: [{ t: 'bod', p: Dp[0], jm: 'D', smer: [0, 1] }] });
    }
    return bezPoloroviny(hotovo(Dp.length ? [[A, Bp[0], C, Dp[0]]] : [], ['Úhlopříčka $AC$ rozdělí čtyřúhelník na trojúhelníky $ABC$ a $ACD$. V obou znáš všechny tři strany (věta sss).'], Dp.length ? 'Oba trojúhelníky jsou určené jednoznačně. Bod $D$ hledáš na opačné straně úhlopříčky než $B$, aby úhlopříčka $AC$ ležela uvnitř čtyřúhelníku.' : `Trojúhelník $${Bp.length ? 'ACD' : 'ABC'}$ nesplňuje trojúhelníkovou nerovnost.`));
  }

  // --- lichoběžník, základny AB ∥ CD
  const B = strana(D.a);
  const a = num(D.a);
  const ZAKL = 'Základny lichoběžníku jsou rovnoběžné, $AB \\parallel CD$.';
  if (D.c && porovnejR(D.a, D.c) === 0) throw new ChybaS('Základny lichoběžníku nejsou stejně dlouhé. Kdyby byly, vznikl by rovnoběžník.');
  if (je('a', 'd', 'alfa', 'beta')) {
    const s = uhelU(A, B, 'BAX', U.alfa, 1.25 * num(D.d));
    const Dd = krat(s, num(D.d));
    kruz('k', 'A', A, D.d, [Dd], 'rameno $AD$');
    bod('D', [Dd], 'k', '{\\mapsto}AX', 'Kde kružnice protne polopřímku $AX$, leží bod $D$.');
    const sb = otoc([-1, 0], -st(U.beta));
    const C: Bod = plus(B, krat(sb, Dd[1] / sb[1]));
    const ok = C[0] - Dd[0] > EPS * a;
    if (ok && Math.abs(C[0] - Dd[0] - a) < 1e-7 * a) throw new ChybaS('Úhly α a β mají dohromady 180°, ramena jsou rovnoběžná. Vznikl by rovnoběžník.');
    primkaP(Dd[1], [Dd[0], C[0]], 'D', a);
    uhelU(B, A, 'ABY', U.beta, 1.2 * vzdal(B, C));
    if (ok) bod('C', [C], 'p', '{\\mapsto}BY', 'Bod $C$ je průsečík přímky $p$ a polopřímky $BY$.');
    return hotovo(ok ? [[A, B, C, Dd]] : [], ['Trojúhelník $ABD$ sestrojíš podle věty sus ($a$, $\\alpha$, $d$). Bod $C$ leží na rovnoběžce s $AB$ bodem $D$ a na rameni úhlu $\\beta$.', ZAKL], ok ? 'Polopřímka $BY$ protne přímku $p$ právě jednou.' : 'Ramena se protnou dřív, než dosáhnou k přímce $p$. Lichoběžník s takovými údaji neexistuje.');
  }
  // třetí vrchol: C (ze strany b) nebo D (ze strany d), čtvrtý přes délku základny c
  const zC = !!D.b;
  const [V, jmV, zn, ram] = zC ? ([B, 'B', 'C', D.b] as const) : ([A, 'A', 'D', D.d] as const);
  let T: Bod[];
  let rozb: string;
  if ('beta' in U || 'alfa' in U) {
    const u = zC ? U.beta : U.alfa;
    const s = uhelU(V, zC ? A : B, zC ? 'ABX' : 'BAX', u, 1.25 * num(ram));
    T = [plus(V, krat(s, num(ram)))];
    kruz('k', jmV, V, ram, T, `rameno $${zC ? 'BC' : 'AD'}$`);
    bod(zn, T, 'k', `{\\mapsto}${jmV}X`, `Kde kružnice protne polopřímku, leží bod $${zn}$.`);
    rozb = `Trojúhelník $AB${zn}$ sestrojíš podle věty sus.`;
  } else {
    const [r1, r2] = zC ? [D.e, D.b] : [D.d, D.f];
    T = nad(prunikKK(A, num(r1), B, num(r2)));
    kruz('k', 'A', A, r1, T, zC ? 'úhlopříčka $AC$' : 'rameno $AD$');
    kruz('l', 'B', B, r2, T, zC ? 'rameno $BC$' : 'úhlopříčka $BD$');
    if (T.length) bod(zn, T, 'k', 'l', `Bod $${zn}$ je průsečík kružnic $k$ a $l$.`);
    rozb = `V trojúhelníku $AB${zn}$ znáš všechny tři strany (věta sss).`;
  }
  const rozbor = [rozb, `${ZAKL} Bod $${zC ? 'D' : 'C'}$ leží na rovnoběžce s $AB$ bodem $${zn}$ ve vzdálenosti $${tD(D.c, j)}$ od něj.`];
  if (!T.length) return hotovo([], rozbor, `Kružnice se neprotnou, trojúhelník $AB${zn}$ nesplňuje trojúhelníkovou nerovnost.`);
  const N = T[0];
  const ctvrty: Bod = [N[0] + (zC ? -1 : 1) * num(D.c), N[1]];
  const cil = zC ? 'D' : 'C';
  primkaP(N[1], [N[0], ctvrty[0]], zn, a);
  const ln = T.length && 'e' in D ? 'm' : 'f' in D ? 'm' : 'l';
  kruz(ln, zn, N, D.c, [ctvrty], 'základna $CD$');
  kroky.push({ zapis: zBod(cil, 'p', ln), popis: `Kružnice protne přímku $p$ na dvou místech. Bod $${cil}$ je ten průsečík, který leží ${zC ? 'nalevo od $C$ (na stejné straně jako $A$ od $B$)' : 'napravo od $D$ (na stejné straně jako $B$ od $A$)'}, aby se strany $BC$ a $AD$ nekřížily.`, prvky: [{ t: 'bod', p: ctvrty, jm: cil, smer: cil === 'D' ? [-0.6, 1] : [0.6, 1] }] });
  return hotovo([zC ? [A, B, N, ctvrty] : [A, B, ctvrty, N]], rozbor, `Trojúhelník $AB${zn}$ je určený jednoznačně a z průsečíků na přímce $p$ vyhovuje jen jeden.`);
}

/** Útvary narýsované od úhlopříčky: poznámka o polorovině se nehodí. */
function bezPoloroviny(x: VysledekK): VysledekK {
  return { ...x, diskuse: x.diskuse.replace(/ v polorovině/g, '').replace(/ Rýsuješ jen v jedné polorovině[\s\S]*$/, '') };
}

function kontrolaC(utvary: Bod[][], zname: string[], druh: DruhC, j: string): string | undefined {
  if (!utvary.length) return undefined;
  const mer = ([A, B, C, D]: Bod[]): string[] => {
    const x: [string, string, number][] = [
      ['a', '|AB|', vzdal(A, B)],
      ['b', '|BC|', vzdal(B, C)],
      ['c', '|CD|', vzdal(C, D)],
      ['d', '|DA|', vzdal(D, A)],
      ['e', '|AC|', vzdal(A, C)],
      ['f', '|BD|', vzdal(B, D)],
    ];
    // u rovnoběžníků mají protější strany (u kosočtverce všechny) stejnou délku, tu uvádět není třeba
    const zn = new Set(zname);
    if (druh === 'rovnobeznik' || druh === 'obdelnik') {
      if (zn.has('a')) zn.add('c');
      if (zn.has('b')) zn.add('d');
      else zn.add('d');
    }
    if (druh === 'ctverec' || druh === 'kosoctverec') {
      if (zn.has('a')) ['b', 'c', 'd'].forEach((k) => zn.add(k));
      else ['b', 'c', 'd'].forEach((k) => zn.add(k));
    }
    return x.filter(([k]) => !zn.has(k)).map(([, jm, d]) => `$${jm}$ asi ${zaokr(d, j)} ${j}`);
  };
  const s = mer(utvary[0]);
  if (!s.length) return undefined;
  if (utvary.length > 1) return `Změř úhlopříčky. U $ABC_1D_1$ má vyjít ${s.join(', ').replace(/C(?=\|)/, 'C_1').replace(/D(?=\|)/, 'D_1')}, u $ABC_2D_2$ ${mer(utvary[1]).join(', ').replace(/C(?=\|)/, 'C_2').replace(/D(?=\|)/, 'D_2')}.`;
  return `Změř, co v zadání nebylo. Má ti vyjít: ${s.join(', ')}.`;
}

// ---------------------------------------------------------------------------
// Zadání pro řešené příklady, model a kalkulačku

export type ZadaniKon =
  | { typ: 'osaUsecky'; delka: string; polomer?: string; jednotka?: string }
  | { typ: 'osaUhlu'; uhel: string }
  | { typ: 'uhel'; uhel: UhelKruzitkem }
  | { typ: 'kolmice' }
  | { typ: 'rovnobezka'; vzdalenost: string; jednotka?: string }
  | ({ typ: 'trojuhelnik'; jednotka?: string } & TrojK)
  | ({ typ: 'ctyruhelnik'; jednotka?: string } & CtyrK);

export function sestroj(z: ZadaniKon): VysledekK {
  switch (z.typ) {
    case 'osaUsecky':
      return osaUsecky(z.delka, z.polomer, z.jednotka);
    case 'osaUhlu':
      return osaUhlu(z.uhel);
    case 'uhel':
      return uhelKruzitkem(z.uhel);
    case 'kolmice':
      return kolmiceZBodu();
    case 'rovnobezka':
      return rovnobezkaVeVzdalenosti(z.vzdalenost, z.jednotka);
    case 'trojuhelnik':
      return trojuhelnik(z, z.jednotka);
    case 'ctyruhelnik':
      return ctyruhelnik(z, z.jednotka);
  }
}

/** Je to základní konstrukce (bez diskuse počtu řešení)? */
export const jeZakladni = (z: ZadaniKon) => z.typ !== 'trojuhelnik' && z.typ !== 'ctyruhelnik';

export function obrazekKonstrukce(v: VysledekK): ObrazekKon {
  return { kroky: v.kroky.map((k) => k.prvky), popis: `Konstrukce: ${v.nazev}. ${v.kroky.map((k, i) => `${i + 1}. ${zapisText(k.zapis)}`).join(', ')}.` };
}

/** Postup pro komponentu Postup: rozbor, očíslovaný zápis se slovním popisem, diskuse, kontrola. */
export function naReseni(v: VysledekK, zakladni: boolean, zaverTex?: string): ReseniZobrazeni {
  return {
    uvod: [{ nadpis: 'Rozbor', text: v.rozbor.join(' ') }],
    kroky: v.kroky.map((k) => ({ popis: k.popis, latex: k.zapis })),
    konstrukce: obrazekKonstrukce(v),
    dodatky: [{ nadpis: zakladni ? (v.pocet ? 'Proč to funguje' : 'Pozor') : 'Diskuse', text: v.diskuse }, ...(v.kontrola ? [{ nadpis: 'Zkouška', text: v.kontrola }] : [])],
    zadaniTex: v.zadaniTex,
    zaverTex: zaverTex ?? '',
  };
}

export function resKon(z: ZadaniKon): { r: ReseniZobrazeni & { zadaniTex: string }; titulek: string[]; v: VysledekK } {
  const v = sestroj(z);
  const zakladni = jeZakladni(z);
  const titulek =
    z.typ === 'osaUsecky' ? ['sestroj osu úsečky ', 'AB', ', když ', v.zadaniTex] : z.typ === 'osaUhlu' ? ['sestroj osu úhlu ', 'AVB', ', když ', v.zadaniTex] : z.typ === 'uhel' ? ['sestroj bez úhloměru úhel ', v.zadaniTex] : z.typ === 'kolmice' ? ['sestroj kolmici z bodu ', 'A', ' k přímce ', 'p'] : z.typ === 'rovnobezka' ? ['sestroj rovnoběžku ', v.zadaniTex] : [`sestroj ${v.nazev}, je-li dáno: `, v.zadaniTex];
  return { r: naReseni(v, zakladni), titulek, v };
}
