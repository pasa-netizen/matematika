// Funkce: závislost dvou veličin, tabulka, graf, čtení z grafu (téma 2.57). Tabulka hodnot podle
// předpisu (i nelineárního, třeba y = x² − 3 nebo y = 12/x), je to funkce? (z tabulky i z grafu,
// svislá přímka), definiční obor a obor hodnot, čtení z grafu (hodnota pro dané x, pro která x má
// funkce danou hodnotu, největší a nejmenší hodnota, kde roste a kde klesá), graf z jednotlivých bodů,
// souvislá čára a schodovitá funkce (parkovné, plný a prázdný kroužek), přiřazení tabulky ke grafu
// a předpisu ke grafu, graf příběhu (vzdálenost od domova v čase: stání, návrat, rychlost).
// Dosazování do předpisu počítá stejná knihovna jako v tématech 2.49 a 2.58, takže se postupy nerozejdou.
//
// Pojmy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-019 „Řeší reálné problémy pomocí funkcí.“, Na začátku: „Rozpozná
//     závislost mezi dvěma veličinami.“, „Vyčte z tabulky nebo grafu závislosti požadované informace.“;
//     Na cestě: „Sestaví tabulku vyjadřující vztah závislosti dvou veličin podle daného předpisu.“,
//     „Přiřadí tabulku funkčních hodnot k příslušnému grafu funkce a naopak.“; Splněno: „Určí předpis
//     po částech … ať už v podobě množiny bodů, nebo souvislé čáry (přímky nebo křivky).“, „Přiřadí
//     funkci … vyjádřenou předpisem k příslušnému grafu nebo tabulce a naopak.“, „Využívá znalosti
//     o funkcích k řešení reálných problémů.“;
//   - NPI ČR, Předmětový modelový ŠVP Matematika pro 2. stupeň (2025): v 7. ročníku „Rozpozná závislost
//     mezi dvěma veličinami; vyčte z tabulky nebo grafu závislosti požadované informace.“, zbytek OVU
//     v 9. ročníku;
//   - CERMAT, Specifikace požadavků JPZ, matematika (čtyřleté obory): „posoudí typ závislosti mezi
//     dvěma veličinami …, uvede příklady z běžného života, určí hodnoty funkce, … odhalí funkční vztah
//     v textu úlohy, využívá znalostí o funkcích k řešení praktických úloh“;
//   - B. Morávková, VUT Brno FAST, Matematika I, 1.1 Funkce a její graf: „každému x ∈ A je přiřazena
//     právě jedna reálná hodnota závisle proměnné y“, A = D(f) definiční obor, H(f) obor funkčních
//     hodnot; „Každá rovnoběžka s osou y protne graf funkce nejvýše v jednom bodě.“; rostoucí:
//     x₁ < x₂ ⇒ f(x₁) < f(x₂), klesající: x₁ < x₂ ⇒ f(x₁) > f(x₂);
//   - Wikipedie (cs), Funkce (matematika): „každému prvku x ∈ D je přiřazeno právě jeden prvek y“;
//     obor hodnot je množina y, ke kterým existuje aspoň jedno x; zadání tabulkou: x 1, 2, 5, 7, 9
//     a y 2, 4, 5, 3, 3 má D = {1, 2, 5, 7, 9} a H = {2, 3, 4, 5};
//   - NPI ČR, modul Funkce I (2025): pojmy „předpis funkce, závisle proměnná veličina, nezávisle
//     proměnná veličina, … definiční obor funkce, obor hodnot funkce, graf funkce, funkce rostoucí,
//     funkce klesající, funkce konstantní“, „Z grafu funkce určí požadované hodnoty veličin.“;
//   - ČŠI, TALIS 2013, Přímá a nepřímá úměrnost (lesson study): „je zvykem dávat na osu x nezávisle
//     proměnnou a na osu y závislou proměnnou“, zda má smysl body propojovat (cena zboží podle počtu
//     kusů ne), u grafu dráhy v čase vodorovný úsek znamená, že auto stojí; žáci mají tendenci body
//     spojovat úsečkami;
//   - K. Starý a kol. (MFF UK, ČŠI), Úlohy pro rozvoj dovedností: kyvadlo (doba kmitu na hmotnosti
//     NEZÁVISÍ, na délce závisí, „zvětšováním délky … se doba kmitu zvětšuje, ale ne rovnoměrně“),
//     PISA Projížďka autem (čtení největší hodnoty a okamžiku z grafu rychlosti v čase);
//   - UK PedF, diplomová práce Interpretace fyzikálních grafů (oční kamera): častá chybná představa
//     „grafu jako náčrtu reálné situace, nebo obrázku, který fyzickou situaci připomíná“.
// Výsledky testy porovnávají s příklady ze zdrojů (funkce.test.ts).

import { zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, hodnotaV, prectiVyraz, promenne, texV, type UzelV } from './vyrazy.ts';
import { maDesetinna, maZlomky, qZ, stranaPoDosazeni } from './rovnice.ts';
import { ChybaP } from './poradi.ts';
import { konecne, tc, texTabulky, type BodG, type GrafFunkceZadani, type KrivkaG } from './linearni-funkce.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaF extends ChybaV {}

const $ = (t: string) => `$${t}$`;
export type Bod = [number, number];

// ---------------------------------------------------------------------------
// Čísla

const R6 = (n: number) => Math.round(n * 1e6) / 1e6;
const rovno = (a: number, b: number) => Math.abs(a - b) < 1e-9;

/** Číslo v LaTeXu: −3 → „-3“, 2,5 → „2{,}5“, 1500 → „1\,500“. */
export function cT(n: number): string {
  const v = R6(n);
  const [c0, d] = String(Math.abs(v)).split('.');
  const c = c0.length >= 4 ? c0.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : c0;
  const s = d ? `${c}{,}${d}` : c;
  return v < 0 ? `-${s}` : s;
}

/** Číslo jako text: „−3“, „2,5“, „1 500“. */
export function cX(n: number): string {
  const v = R6(n);
  const [c0, d] = String(Math.abs(v)).split('.');
  const c = c0.length >= 4 ? c0.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : c0;
  return `${v < 0 ? '−' : ''}${c}${d ? `,${d}` : ''}`;
}

/** Číslo v závorce, je-li záporné: (−3). */
const cTZ = (n: number) => (n < 0 ? `(${cT(n)})` : cT(n));

// ---------------------------------------------------------------------------
// Veličiny a graf závislosti

/** Veličina na ose: značka, název a jednotka, např. { zn: 't', nazev: 'čas', jednotka: 'h' }. */
export interface Velicina {
  zn: string;
  nazev?: string;
  jednotka?: string;
}
export const VX: Velicina = { zn: 'x' };
export const VY: Velicina = { zn: 'y' };

/** „$t = 10$ h“ */
const sJ = (v: Velicina, n: number) => `${$(`${v.zn} = ${cT(n)}`)}${v.jednotka ? ` ${v.jednotka}` : ''}`;
/** „10 h“ (číslo s jednotkou v textu) */
const nJ = (v: Velicina, n: number) => `${$(cT(n))}${v.jednotka ? ` ${v.jednotka}` : ''}`;
const naOse = (v: Velicina) => (v.nazev ? ` (${v.nazev})` : '');
export const popisOsy = (v: Velicina) => (v.jednotka ? `${v.zn} (${v.jednotka})` : v.zn);

/** Jeden schod schodovité funkce: na úseku od–do má hodnotu y; patří krajní body ke grafu? */
export interface Schod {
  od: number;
  do: number;
  y: number;
  odPatri: boolean;
  doPatri: boolean;
}

/** Graf závislosti: souvislá lomená čára, jednotlivé body, nebo schody. */
export interface GrafZ {
  druh: 'cara' | 'body' | 'schody';
  /** cara: vrcholy lomené čáry zleva doprava; body: body grafu */
  body?: Bod[];
  schody?: Schod[];
  x: Velicina;
  y: Velicina;
  /** rozsah a krok mřížky: [od, do, krok] */
  osaX: [number, number, number];
  osaY: [number, number, number];
}

/** Pěkný krok mřížky: 1, 2, 5, 10, 20, 50 … aspoň x. */
function peknyKrok(x: number): number {
  if (x <= 1) return 1;
  const r = 10 ** Math.floor(Math.log10(x));
  for (const m of [1, 2, 5, 10]) if (m * r >= x - 1e-9) return m * r;
  return 10 * r;
}

/** Rozsah osy pro dané hodnoty: od nuly (nebo od záporného čísla), krok 1, 2, 5, 10 … nejvýš 12 dílků a dílek navíc pro šipku. */
export function osaAuto(vals: number[]): [number, number, number] {
  const lo = Math.min(0, ...vals);
  const hi = Math.max(0, ...vals);
  const krok = peknyKrok((hi - lo) / 12);
  const od = Math.floor(lo / krok + 1e-9) * krok;
  const doo = Math.ceil(hi / krok - 1e-9) * krok + krok;
  return [R6(od), R6(doo), krok];
}

/** Graf zadaný body (lomená čára, jednotlivé body) s rozsahem os podle bodů. */
export function grafZBodu(body: Bod[], volby: { druh?: 'cara' | 'body'; x?: Velicina; y?: Velicina } = {}): GrafZ {
  const druh = volby.druh ?? 'cara';
  const b = [...body].sort((p, q) => p[0] - q[0]);
  return { druh, body: b, x: volby.x ?? VX, y: volby.y ?? VY, osaX: osaAuto(b.map((p) => p[0])), osaY: osaAuto(b.map((p) => p[1])) };
}

/** Hodnota funkce z grafu pro dané x, nebo null (pro toto x graf není). */
export function hodnotaGrafu(g: GrafZ, x0: number): number | null {
  if (g.druh === 'body') return g.body!.find((b) => rovno(b[0], x0))?.[1] ?? null;
  if (g.druh === 'schody') {
    for (const s of g.schody!) {
      const zleva = x0 > s.od + 1e-9 || (rovno(x0, s.od) && s.odPatri);
      const zprava = x0 < s.do - 1e-9 || (rovno(x0, s.do) && s.doPatri);
      if (zleva && zprava) return s.y;
    }
    return null;
  }
  const b = g.body!;
  for (let i = 0; i + 1 < b.length; i++) {
    const [xa, ya] = b[i];
    const [xb, yb] = b[i + 1];
    if (x0 >= xa - 1e-9 && x0 <= xb + 1e-9) return R6(ya + ((yb - ya) * (x0 - xa)) / (xb - xa));
  }
  return null;
}

/** Všechna x, pro která má funkce danou hodnotu: jednotlivá čísla a úseky (graf leží přímo na vodorovné čáře). */
export function xProHodnotu(g: GrafZ, y0: number): { xs: number[]; useky: [number, number][] } {
  const xs: number[] = [];
  const useky: [number, number][] = [];
  const pridejUsek = (a: number, b: number) => {
    const p = useky.at(-1);
    if (p && rovno(p[1], a)) p[1] = b;
    else useky.push([a, b]);
  };
  if (g.druh === 'body') {
    for (const [x, y] of g.body!) if (rovno(y, y0)) xs.push(x);
  } else if (g.druh === 'schody') {
    for (const s of g.schody!) if (rovno(s.y, y0)) pridejUsek(s.od, s.do);
  } else {
    const b = g.body!;
    for (let i = 0; i + 1 < b.length; i++) {
      const [xa, ya] = b[i];
      const [xb, yb] = b[i + 1];
      if (rovno(ya, y0) && rovno(yb, y0)) pridejUsek(xa, xb);
      else if ((y0 - ya) * (y0 - yb) <= 1e-12) xs.push(R6(xa + ((y0 - ya) * (xb - xa)) / (yb - ya)));
    }
  }
  const jedinecna = [...new Set(xs.map(R6))].filter((x) => !useky.some(([a, b]) => x >= a - 1e-9 && x <= b + 1e-9));
  return { xs: jedinecna.sort((a, b) => a - b), useky };
}

/** Všechny body grafu, ve kterých se mění sklon, a hodnoty (pro extrémy). */
function vrcholy(g: GrafZ): Bod[] {
  if (g.druh === 'schody') return g.schody!.flatMap((s) => [[s.od, s.y] as Bod, [s.do, s.y] as Bod]);
  return g.body!;
}

/** Největší a nejmenší hodnota: x, ve kterých ji funkce má, a úseky, na kterých ji má celou dobu (vodorovná čára). */
export function extremy(g: GrafZ): { max: number; xMax: number[]; uMax: [number, number][]; min: number; xMin: number[]; uMin: [number, number][] } {
  const v = vrcholy(g);
  const max = Math.max(...v.map((b) => b[1]));
  const min = Math.min(...v.map((b) => b[1]));
  const kde = (h: number): { xs: number[]; u: [number, number][] } => {
    if (g.druh === 'body') return { xs: v.filter((b) => rovno(b[1], h)).map((b) => b[0]), u: [] };
    if (g.druh === 'schody') return { xs: [], u: g.schody!.filter((s) => rovno(s.y, h)).map((s) => [s.od, s.do]) };
    const r = xProHodnotu(g, h);
    return { xs: r.xs, u: r.useky };
  };
  const a = kde(max);
  const b = kde(min);
  return { max, xMax: a.xs, uMax: a.u, min, xMin: b.xs, uMin: b.u };
}

export type Smer = 'roste' | 'klesa' | 'stale';
export interface Usek {
  od: number;
  do: number;
  ya: number;
  yb: number;
  smer: Smer;
}

/** Úsečky lomené čáry se směrem. */
export function useky(g: GrafZ): Usek[] {
  const b = g.body!;
  const u: Usek[] = [];
  for (let i = 0; i + 1 < b.length; i++) {
    const [od, ya] = b[i];
    const [doo, yb] = b[i + 1];
    u.push({ od, do: doo, ya, yb, smer: rovno(ya, yb) ? 'stale' : yb > ya ? 'roste' : 'klesa' });
  }
  return u;
}

/** Úseky, kde funkce roste, klesá, nebo je konstantní (sousední úsečky se stejným směrem spojené). */
export function monotonie(g: GrafZ): Usek[] {
  const m: Usek[] = [];
  for (const u of useky(g)) {
    const p = m.at(-1);
    if (p && p.smer === u.smer) {
      p.do = u.do;
      p.yb = u.yb;
    } else m.push({ ...u });
  }
  return m;
}

const texMnoziny = (v: number[]) => `\\{${[...new Set(v.map(R6))].sort((a, b) => a - b).map(cT).join(';\\ ')}\\}`;
export const texInterval = (a: number, b: number, l = true, p = true) => `${l ? '\\langle' : '('} ${cT(a)};\\ ${cT(b)} ${p ? '\\rangle' : ')'}`;

/** Definiční obor a obor hodnot funkce dané grafem (LaTeX). */
export function obory(g: GrafZ): { D: string; H: string } {
  if (g.druh === 'body') return { D: texMnoziny(g.body!.map((b) => b[0])), H: texMnoziny(g.body!.map((b) => b[1])) };
  if (g.druh === 'schody') {
    const s = g.schody!;
    return { D: texInterval(s[0].od, s.at(-1)!.do, s[0].odPatri, s.at(-1)!.doPatri), H: texMnoziny(s.map((x) => x.y)) };
  }
  const e = extremy(g);
  const b = g.body!;
  return { D: texInterval(b[0][0], b.at(-1)![0]), H: texInterval(e.min, e.max) };
}

// ---------------------------------------------------------------------------
// Kreslení

const BARVA_SMERU: Record<Smer, number> = { roste: 0, klesa: 1, stale: 2 };

/** Vodorovná poloha osy x a svislá poloha osy y v grafu. */
function polohaOs(g: GrafZ): { osaX: number; osaY: number } {
  return { osaX: g.osaY[0] <= 0 && g.osaY[1] >= 0 ? 0 : g.osaY[0], osaY: g.osaX[0] <= 0 && g.osaX[1] >= 0 ? 0 : g.osaX[0] };
}

/** Graf závislosti pro komponentu GrafFunkce; volitelně s úseky obarvenými podle směru, body a pomocnými čarami. */
export function kresli(g: GrafZ, extra: { body?: BodG[]; pomocne?: [number, number, number, number][]; smery?: boolean; krivky?: KrivkaG[] } = {}): GrafFunkceZadani {
  // dlouhý název osy x (t (min)) potřebuje vpravo místo: o dílek delší osa, aby byl vidět popisek posledního čísla grafu
  const navic = popisOsy(g.x).length > 2 ? g.osaX[2] : 0;
  const z: GrafFunkceZadani = {
    x: [g.osaX[0], g.osaX[1] + navic],
    y: [g.osaY[0], g.osaY[1]],
    krokX: g.osaX[2],
    krokY: g.osaY[2],
    popisX: popisOsy(g.x),
    popisY: popisOsy(g.y),
    cary: [],
    body: [],
    krivky: [],
    legenda: false,
  };
  if (g.druh === 'cara') {
    if (extra.smery) {
      for (const u of monotonie(g)) z.krivky!.push({ body: g.body!.filter((b) => b[0] >= u.od - 1e-9 && b[0] <= u.do + 1e-9), barva: BARVA_SMERU[u.smer] });
    } else z.krivky!.push({ body: g.body!, barva: 0 });
  } else if (g.druh === 'body') {
    for (const [x, y] of g.body!) z.body!.push({ x, y, barva: 0 });
  } else {
    for (const s of g.schody!) {
      z.cary.push({ k: 0, q: s.y, od: s.od, do: s.do, barva: 0 });
      z.body!.push({ x: s.od, y: s.y, barva: 0, prazdny: !s.odPatri }, { x: s.do, y: s.y, barva: 0, prazdny: !s.doPatri });
    }
  }
  z.krivky!.push(...(extra.krivky ?? []));
  z.body!.push(...(extra.body ?? []));
  if (extra.pomocne?.length) z.pomocne = extra.pomocne;
  return z;
}

// ---------------------------------------------------------------------------
// Čtení z grafu

export interface ReseniF extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

const NA_BODECH: Record<number, string> = { 2: 've dvou bodech', 3: 've třech bodech', 4: 've čtyřech bodech', 5: 'v pěti bodech', 6: 'v šesti bodech' };

/** Hodnota funkce pro dané x přečtená z grafu: od osy x svisle ke grafu a vodorovně na osu y. */
export function hodnotaPostup(g: GrafZ, x0: number): ReseniF & { y: number | null } {
  const y = hodnotaGrafu(g, x0);
  const { osaX, osaY } = polohaOs(g);
  const zadaniTex = `${g.x.zn} = ${cT(x0)}`;
  if (y === null) {
    return {
      kroky: [{ popis: `Na vodorovné ose${naOse(g.x)} najdi ${sJ(g.x, x0)}. Nad ani pod tímto číslem žádný bod grafu není, a tak pro ně funkce hodnotu nemá: číslo nepatří do definičního oboru.`, grafFunkce: kresli(g, { pomocne: [[x0, g.osaY[0], x0, g.osaY[1]]] }) }],
      zadaniTex,
      zaverTex: `\\text{pro } ${zadaniTex} \\text{ funkce hodnotu nemá}`,
      y,
    };
  }
  let p = `Na vodorovné ose${naOse(g.x)} najdi ${sJ(g.x, x0)}. Jdi od ní svisle ${y >= osaX ? 'nahoru' : 'dolů'} až ke grafu`;
  if (g.druh === 'body') p += '. Nad tímto číslem je jeden bod grafu';
  if (g.druh === 'schody') {
    const hranice = g.schody!.find((s) => rovno(s.od, x0) || rovno(s.do, x0));
    if (hranice) p += `. Tady jeden schod končí a další začíná. Plný kroužek znamená, že bod ke grafu patří, prázdný kroužek, že nepatří. Platí hodnota u plného kroužku`;
  }
  p += `. Od bodu grafu jdi vodorovně na svislou osu${naOse(g.y)}.`;
  const kroky: Krok[] = [
    { popis: p, grafFunkce: kresli(g, { body: [{ x: x0, y, barva: 2 }], pomocne: [[x0, osaX, x0, y], [x0, y, osaY, y]] }) },
    { popis: `Na svislé ose přečteš ${sJ(g.y, y)}.` },
  ];
  return { kroky, zadaniTex, zaverTex: `${g.y.zn} = ${cT(y)}`, y };
}

/** Pro která x má funkce danou hodnotu: vodorovná čára přes celý graf, ne jen první průsečík. */
export function xPostup(g: GrafZ, y0: number): ReseniF & { xs: number[]; useky: [number, number][] } {
  const r = xProHodnotu(g, y0);
  const { osaX, osaY } = polohaOs(g);
  const pomocne: [number, number, number, number][] = [[osaY, y0, g.osaX[1], y0]];
  const body: BodG[] = [];
  for (const x of r.xs) {
    pomocne.push([x, y0, x, osaX]);
    body.push({ x, y: y0, barva: 2 });
  }
  for (const [a, b] of r.useky) for (const x of [a, b]) pomocne.push([x, y0, x, osaX]);
  const kroky: Krok[] = [{ popis: `Na svislé ose${naOse(g.y)} najdi ${sJ(g.y, y0)}. Veď od ní vodorovnou čáru přes celý graf, ne jen k prvnímu bodu.`, grafFunkce: kresli(g, { body, pomocne }) }];
  const casti: string[] = r.xs.map((x) => `${g.x.zn} = ${cT(x)}`);
  const zn = g.x.zn;
  if (!r.xs.length && !r.useky.length) {
    kroky.push({ popis: `Čára graf nikde neprotne, a tak funkce hodnotu ${nJ(g.y, y0)} nemá pro žádné ${$(zn)}.` });
    return { kroky, zadaniTex: `${g.y.zn} = ${cT(y0)}`, zaverTex: `\\text{pro žádné } ${zn}`, ...r };
  }
  if (r.xs.length === 1) kroky.push({ popis: `Čára protne graf v jednom bodě. Od něj jdi svisle na vodorovnou osu${naOse(g.x)}: ${sJ(g.x, r.xs[0])}.` });
  else if (r.xs.length > 1) kroky.push({ popis: `Čára protne graf ${NA_BODECH[r.xs.length] ?? `v ${r.xs.length} bodech`}. Z každého jdi svisle na vodorovnou osu${naOse(g.x)}: ${r.xs.map((x) => sJ(g.x, x)).join(' a ')}.` });
  for (const [a, b] of r.useky) {
    kroky.push({ popis: `Od ${sJ(g.x, a)} do ${sJ(g.x, b)} leží graf přímo na čáře: hodnotu ${nJ(g.y, y0)} má funkce po celou tu dobu.` });
    casti.push(`${cT(a)} \\le ${zn} \\le ${cT(b)}`);
  }
  return { kroky, zadaniTex: `${g.y.zn} = ${cT(y0)}`, zaverTex: casti.join('\\ \\text{nebo}\\ '), ...r };
}

/** Největší nebo nejmenší hodnota funkce z grafu a kdy ji funkce má. */
export function extremPostup(g: GrafZ, co: 'max' | 'min', ptat: 'x' | 'y' = 'y'): ReseniF & { hodnota: number; xs: number[]; useky: [number, number][] } {
  const e = extremy(g);
  const h = co === 'max' ? e.max : e.min;
  const xs = co === 'max' ? e.xMax : e.xMin;
  const us = co === 'max' ? e.uMax : e.uMin;
  const { osaX, osaY } = polohaOs(g);
  const pomocne: [number, number, number, number][] = [...xs, ...us.flat()].map((x) => [x, osaX, x, h] as [number, number, number, number]);
  pomocne.push([osaY, h, Math.max(...xs, ...us.flat()), h]);
  const nej = co === 'max' ? 'nejvyšší' : 'nejnižší';
  const casti = [...xs.map((x) => $(`[${cT(x)};\\ ${cT(h)}]`)), ...us.map(([a, b]) => `vodorovný úsek od ${$(`[${cT(a)};\\ ${cT(h)}]`)} do ${$(`[${cT(b)};\\ ${cT(h)}]`)}`)];
  const kdy = [...xs.map((x) => sJ(g.x, x)), ...us.map(([a, b]) => `celou dobu od ${sJ(g.x, a)} do ${sJ(g.x, b)}`)];
  const kroky: Krok[] = [
    {
      popis: `Najdi ${nej} ${casti.length > 1 ? 'místa' : us.length ? 'místo' : 'bod'} grafu: ${casti.join(' a ')}. ${co === 'max' ? 'Výš' : 'Níž'} už graf nikde není.`,
      grafFunkce: kresli(g, { body: [...xs.map((x) => ({ x, y: h, barva: 2 })), ...us.flat().map((x) => ({ x, y: h, barva: 2 }))], pomocne }),
    },
    { popis: `${co === 'max' ? 'Největší' : 'Nejmenší'} hodnota je ${sJ(g.y, h)}. Funkce ji má ${kdy.length === 1 && xs.length === 1 ? 'pro ' : ''}${kdy.join(' a ')}.` },
  ];
  const zx = [...xs.map((x) => `${g.x.zn} = ${cT(x)}`), ...us.map(([a, b]) => `${cT(a)} \\le ${g.x.zn} \\le ${cT(b)}`)];
  const zaverTex = ptat === 'y' ? `${g.y.zn}_{\\${co}} = ${cT(h)}` : zx.join('\\ \\text{a}\\ ');
  return { kroky, zadaniTex: `${g.y.zn}_{\\${co}}`, zaverTex, hodnota: h, xs, useky: us };
}

const SLOVESA: Record<Smer, string> = { roste: 'roste', klesa: 'klesá', stale: 'je konstantní' };

/** Kde funkce roste, kde klesá a kde je konstantní (graf zleva doprava). */
export function monotoniePostup(g: GrafZ): ReseniF & { m: Usek[] } {
  const m = monotonie(g);
  const kroky: Krok[] = [
    {
      popis: 'Projdi graf zleva doprava, jako když čteš. Kde graf stoupá, funkce roste. Kde klesá, funkce klesá. Kde je graf vodorovný, hodnota se nemění a funkce je tam konstantní. V grafu jsou úseky obarvené: rostoucí, klesající a konstantní.',
      grafFunkce: kresli(g, { smery: true }),
    },
  ];
  for (const u of m) {
    const co = u.smer === 'roste' ? `graf stoupá, ${$(g.y.zn)} roste z ${nJ(g.y, u.ya)} na ${nJ(g.y, u.yb)}` : u.smer === 'klesa' ? `graf klesá, ${$(g.y.zn)} klesá z ${nJ(g.y, u.ya)} na ${nJ(g.y, u.yb)}` : `graf je vodorovný, ${$(g.y.zn)} je pořád ${nJ(g.y, u.ya)}`;
    kroky.push({ popis: `Od ${sJ(g.x, u.od)} do ${sJ(g.x, u.do)}: ${co}.` });
  }
  const casti = (['roste', 'klesa', 'stale'] as Smer[])
    .map((s) => {
      const i = m.filter((u) => u.smer === s);
      return i.length ? `\\text{${SLOVESA[s]}: } ${i.map((u) => texInterval(u.od, u.do)).join(',\\ ')}` : '';
    })
    .filter(Boolean);
  return { kroky, zadaniTex: '', zaverTex: casti.join(';\\ '), m };
}

/** Definiční obor a obor hodnot z grafu. */
export function oboryPostup(g: GrafZ): ReseniF & { D: string; H: string } {
  const o = obory(g);
  const e = extremy(g);
  const kroky: Krok[] = [];
  if (g.druh === 'body') {
    kroky.push({ popis: `Graf tvoří jen jednotlivé body. Definiční obor jsou první souřadnice bodů (čísla ${$(g.x.zn)}), obor hodnot jejich druhé souřadnice (čísla ${$(g.y.zn)}), každé napiš jednou.`, grafFunkce: kresli(g) });
  } else {
    const b = vrcholy(g);
    const pomocne: [number, number, number, number][] = [
      [b[0][0], g.osaY[0], b[0][0], g.osaY[1]],
      [b.at(-1)![0], g.osaY[0], b.at(-1)![0], g.osaY[1]],
      [g.osaX[0], e.min, g.osaX[1], e.min],
      [g.osaX[0], e.max, g.osaX[1], e.max],
    ];
    kroky.push({
      popis: `Definiční obor jsou všechna ${$(g.x.zn)}, nad kterými (nebo pod kterými) graf je: od nejlevějšího bodu ${$(`${g.x.zn} = ${cT(b[0][0])}`)} po nejpravější ${$(`${g.x.zn} = ${cT(b.at(-1)![0])}`)}${g.druh === 'schody' ? '. Prázdný kroužek na kraji znamená, že krajní číslo do definičního oboru nepatří (kulatá závorka)' : ''}. Obor hodnot jsou všechna ${$(g.y.zn)}, kterých funkce nabývá: ${g.druh === 'schody' ? 'u schodovité funkce jen výšky schodů' : `od nejnižšího bodu ${$(`${g.y.zn} = ${cT(e.min)}`)} po nejvyšší ${$(`${g.y.zn} = ${cT(e.max)}`)}. Čára je souvislá, a tak funkce nabývá i všech hodnot mezi nimi`}.`,
      grafFunkce: kresli(g, { pomocne }),
    });
  }
  kroky.push({ popis: 'Definiční obor a obor hodnot:', latex: `D = ${o.D},\\quad H = ${o.H}` });
  return { kroky, zadaniTex: '', zaverTex: `D = ${o.D},\\ H = ${o.H}`, ...o };
}

// ---------------------------------------------------------------------------
// Graf příběhu: vzdálenost v čase

/** Rychlost na úseku grafu vzdálenosti v čase v jednotkách grafu (km a min → km/h). */
export function rychlostUseku(g: GrafZ, u: Usek): { v: number; latex: string; jednotka: string } {
  const ds = Math.abs(u.yb - u.ya);
  const dt = u.do - u.od;
  const jy = g.y.jednotka ?? '';
  const jx = g.x.jednotka ?? '';
  if (jx === 'min' && jy === 'km') {
    const v = R6((ds / dt) * 60);
    return { v, latex: `v = ${cT(ds)} : ${cT(dt)} \\cdot 60 = ${cT(v)}`, jednotka: 'km/h' };
  }
  const v = R6(ds / dt);
  return { v, latex: `v = ${cT(ds)} : ${cT(dt)} = ${cT(v)}`, jednotka: jy && jx ? `${jy}/${jx}` : '' };
}

/** Co dělá ten, o kom graf vypráví, na jednom úseku (vzdálenost od místa, kde začal). */
function cinnost(u: Usek, kde: string): string {
  if (u.smer === 'stale') return `vzdálenost se nemění: stojí na místě`;
  if (u.smer === 'roste') return `vzdálenost od ${kde} roste: vzdaluje se`;
  return u.yb === 0 ? `vzdálenost klesá až na nulu: vrací se ${kde === 'domova' ? 'domů' : `zpět do ${kde}`}` : `vzdálenost od ${kde} klesá: vrací se`;
}

/** Příběh grafu vzdálenosti v čase úsek po úseku: kdy se vzdaluje, kdy stojí, kdy se vrací a jak rychle. */
export function pribehPostup(g: GrafZ, kde = 'domova'): ReseniF & { u: Usek[] } {
  const u = useky(g);
  const kroky: Krok[] = [
    {
      popis: `Graf není obrázek cesty, ale záznam: pro každý čas ${$(g.x.zn)} ukazuje, jak daleko od ${kde} právě je. Stoupající úsek znamená vzdalování, vodorovný stání, klesající návrat. Čím strmější úsek, tím rychlejší pohyb.`,
      grafFunkce: kresli(g, { smery: true }),
    },
  ];
  for (const x of u) {
    const r = x.smer === 'stale' ? null : rychlostUseku(g, x);
    kroky.push({
      popis: `Od ${sJ(g.x, x.od)} do ${sJ(g.x, x.do)}: ${cinnost(x, kde)}${r ? `. Za ${nJ(g.x, x.do - x.od)} urazí ${nJ(g.y, Math.abs(x.yb - x.ya))}, rychlost${r.jednotka ? ` v ${r.jednotka}` : ''}:` : '.'}`,
      latex: r?.latex,
    });
  }
  return { kroky, zadaniTex: '', zaverTex: `\\text{${u.length} úseků}`, u };
}

/** Rychlost na i-tém úseku grafu vzdálenosti v čase (úseky číslované od 0). */
export function rychlostPostup(g: GrafZ, i: number): ReseniF & { v: number } {
  const u = useky(g)[i];
  const r = rychlostUseku(g, u);
  const ds = Math.abs(u.yb - u.ya);
  const dt = u.do - u.od;
  const lo = Math.min(u.ya, u.yb);
  const hi = Math.max(u.ya, u.yb);
  const jx = g.x.jednotka ? `\\ \\text{${g.x.jednotka}}` : '';
  const jy = g.y.jednotka ? `\\ \\text{${g.y.jednotka}}` : '';
  const kroky: Krok[] = [
    {
      popis: `Na úseku od ${sJ(g.x, u.od)} do ${sJ(g.x, u.do)} se vzdálenost změnila z ${nJ(g.y, u.ya)} na ${nJ(g.y, u.yb)}. Odečti, jakou dráhu urazil a za jak dlouho:`,
      latex: `s = ${cT(hi)} - ${cT(lo)} = ${cT(ds)}${jy},\\quad t = ${cT(u.do)} - ${cT(u.od)} = ${cT(dt)}${jx}`,
      grafFunkce: kresli(g, { body: [{ x: u.od, y: u.ya, barva: 2 }, { x: u.do, y: u.yb, barva: 2 }], pomocne: [[u.od, u.ya, u.do, u.ya], [u.do, u.ya, u.do, u.yb]] }),
    },
    {
      popis:
        g.x.jednotka === 'min' && g.y.jednotka === 'km'
          ? `Rychlost v km/h je dráha, kterou by urazil za 60 minut (1 hodinu): za 1 minutu urazí ${$(`${cT(ds)} : ${cT(dt)}`)} km, za 60 minut 60krát víc.`
          : `Rychlost je dráha dělená časem:`,
      latex: r.latex,
    },
  ];
  return { kroky, zadaniTex: '', zaverTex: `v = ${cT(r.v)}`, v: r.v };
}

/** Jak dlouho celkem stál: součet délek vodorovných úseků grafu vzdálenosti v čase. */
export function staniPostup(g: GrafZ): ReseniF & { doba: number } {
  const st = useky(g).filter((u) => u.smer === 'stale');
  const doba = R6(st.reduce((s, u) => s + u.do - u.od, 0));
  const kroky: Krok[] = [
    {
      popis: `Stání poznáš v grafu podle vodorovného úseku: čas běží, ale vzdálenost se nemění. ${st.length === 0 ? 'Graf žádný vodorovný úsek nemá.' : st.length === 1 ? 'Graf má jeden vodorovný úsek.' : `Graf má ${st.length} vodorovné úseky.`}`,
      grafFunkce: kresli(g, { smery: true }),
    },
  ];
  const delky = st.map((u) => `${cT(u.do)} - ${cT(u.od)} = ${cT(u.do - u.od)}`);
  if (st.length) kroky.push({ popis: `Délka ${st.length === 1 ? 'úseku' : 'každého úseku'} je rozdíl času na jeho konci a na začátku${g.x.jednotka ? ` (v ${g.x.jednotka})` : ''}:`, latex: delky.length > 1 ? `\\begin{gathered} ${delky.join(' \\\\ ')} \\end{gathered}` : delky[0] });
  const zaverTex = st.length > 1 ? `${st.map((u) => cT(u.do - u.od)).join(' + ')} = ${cT(doba)}` : st.length ? `${cT(st[0].do)} - ${cT(st[0].od)} = ${cT(doba)}` : `t = 0`;
  if (st.length > 1) kroky.push({ popis: 'Celkem stál:', latex: zaverTex });
  return { kroky, zadaniTex: '', zaverTex, doba };
}

// ---------------------------------------------------------------------------
// Je to funkce? (tabulka, graf)

/** Je tabulka (dvojice x, y) tabulkou funkce? Definiční obor a obor hodnot. */
export function tabulkaFunkcePostup(
  xs: number[],
  ys: number[],
  volby: { x?: string; y?: string; zaver?: 'funkce' | 'D' | 'H' } = {},
): ReseniF & { funkce: boolean; D: number[]; H: number[] } {
  const vx = volby.x ?? 'x';
  const vy = volby.y ?? 'y';
  const tab = texTabulky(vx, vy, xs.map(cT), ys.map(cT));
  const kroky: Krok[] = [{ popis: `Funkce přiřazuje každému ${$(vx)} právě jedno ${$(vy)}. Projdi první řádek tabulky a hledej, jestli se v něm nějaké ${$(vx)} neopakuje s jiným ${$(vy)}.`, latex: tab }];
  const D = [...new Set(xs.map(R6))].sort((a, b) => a - b);
  const H = [...new Set(ys.map(R6))].sort((a, b) => a - b);
  for (const x of D) {
    const h = [...new Set(xs.flatMap((v, i) => (rovno(v, x) ? [R6(ys[i])] : [])))];
    if (h.length > 1) {
      kroky.push({ popis: `Číslo ${$(`${vx} = ${cT(x)}`)} je v tabulce víckrát a patří k němu různé hodnoty: ${h.map((v) => $(`${vy} = ${cT(v)}`)).join(' a ')}. K jednomu ${$(vx)} nesmějí patřit dvě různá ${$(vy)}, a tak to funkce není.` });
      return { kroky, zadaniTex: tab, zaverTex: '\\text{Ne, není to funkce.}', funkce: false, D, H };
    }
  }
  const opak = H.length < ys.length;
  kroky.push({ popis: `Každé ${$(vx)} má v tabulce jediné ${$(vy)}, a tak tabulka popisuje funkci.${opak ? ` Že se některé ${$(vy)} opakuje, nevadí: různá ${$(vx)} mohou mít stejnou hodnotu.` : ''}` });
  kroky.push({ popis: `Definiční obor ${$('D')} jsou všechna čísla z prvního řádku (každé jednou), obor hodnot ${$('H')} všechna čísla z druhého řádku (každé jednou):`, latex: `D = ${texMnoziny(D)},\\quad H = ${texMnoziny(H)}` });
  const zaverTex = volby.zaver === 'D' ? `D = ${texMnoziny(D)}` : volby.zaver === 'H' ? `H = ${texMnoziny(H)}` : '\\text{Ano, je to funkce.}';
  return { kroky, zadaniTex: tab, zaverTex, funkce: true, D, H };
}

/** Útvar v rovině: lomené čáry (i křivka zadaná hustými body). */
export interface Utvar {
  cary: Bod[][];
  /** popis pro čtečku obrazovky */
  popis?: string;
}

/** Průsečíky svislé přímky x = a s útvarem (různé y). */
export function prusecikySvisle(u: Utvar, a: number): number[] | 'usecka' {
  const ys: number[] = [];
  for (const c of u.cary) {
    for (let i = 0; i + 1 < c.length; i++) {
      const [xa, ya] = c[i];
      const [xb, yb] = c[i + 1];
      if (rovno(xa, xb)) {
        if (rovno(xa, a) && !rovno(ya, yb)) return 'usecka';
        continue;
      }
      if ((a - xa) * (a - xb) <= 1e-12) ys.push(ya + ((yb - ya) * (a - xa)) / (xb - xa));
    }
  }
  const r: number[] = [];
  for (const y of ys.sort((p, q) => p - q)) if (!r.length || Math.abs(r.at(-1)! - y) > 1e-6) r.push(y);
  return r;
}

/** Je útvar grafem funkce? Svislé přímky v polovinách mezi všemi vrcholy a ve vrcholech. */
export function jeGrafemFunkce(u: Utvar): { funkce: boolean; svisla?: number; ys?: number[] } {
  const xs = [...new Set(u.cary.flat().map((b) => R6(b[0])))].sort((a, b) => a - b);
  const kand = [...xs, ...xs.slice(1).map((x, i) => R6((x + xs[i]) / 2))];
  const stred = (xs[0] + xs.at(-1)!) / 2;
  let nej: { a: number; ys: number[] } | null = null;
  for (const a of kand) {
    const p = prusecikySvisle(u, a);
    if (p === 'usecka') return { funkce: false, svisla: a, ys: u.cary.flat().filter((b) => rovno(b[0], a)).map((b) => b[1]) };
    if (p.length >= 2 && (!nej || Math.abs(a - stred) < Math.abs(nej.a - stred))) nej = { a, ys: p };
  }
  return nej ? { funkce: false, svisla: nej.a, ys: nej.ys } : { funkce: true };
}

/** Graf útvaru (rozsah podle bodů, mřížka po 1). */
export function kresliUtvar(u: Utvar, extra: { body?: BodG[]; pomocne?: [number, number, number, number][] } = {}): GrafFunkceZadani {
  const b = u.cary.flat();
  const rx = [Math.floor(Math.min(0, ...b.map((p) => p[0]))) - 1, Math.ceil(Math.max(0, ...b.map((p) => p[0]))) + 1];
  const ry = [Math.floor(Math.min(0, ...b.map((p) => p[1]))) - 1, Math.ceil(Math.max(0, ...b.map((p) => p[1]))) + 1];
  return {
    x: [rx[0], rx[1]],
    y: [ry[0], ry[1]],
    cary: [],
    krivky: u.cary.map((c) => ({ body: c, barva: 0, popis: u.popis })),
    body: extra.body ?? [],
    pomocne: extra.pomocne,
    legenda: false,
  };
}

/** Je čára grafem funkce? Test svislou přímkou. */
export function utvarPostup(u: Utvar): ReseniF & { funkce: boolean } {
  const r = jeGrafemFunkce(u);
  const g0 = kresliUtvar(u);
  const kroky: Krok[] = [{ popis: 'Graf funkce protne každá svislá přímka (rovnoběžka s osou $y$) nejvýš v jednom bodě: k jednomu $x$ patří nejvýš jedno $y$. Posouvej v duchu svislou přímku zleva doprava přes celou čáru.' }];
  if (!r.funkce) {
    const a = r.svisla!;
    kroky.push({
      popis: `Svislá přímka ${$(`x = ${cT(a)}`)} protne čáru ${r.ys!.length > 6 ? 'v nekonečně mnoha bodech (čára je na ní svislá)' : NA_BODECH[r.ys!.length] ?? `v ${r.ys!.length} bodech`}. K jednomu číslu ${$(`x = ${cT(a)}`)} by patřilo víc hodnot ${$('y')}, a tak čára není grafem funkce.`,
      grafFunkce: { ...g0, pomocne: [[a, g0.y[0], a, g0.y[1]]], body: r.ys!.slice(0, 6).map((y) => ({ x: a, y, barva: 2 })) },
    });
    return { kroky, zadaniTex: '', zaverTex: '\\text{Ne, není to graf funkce.}', funkce: false };
  }
  const xs = u.cary.flat().map((b) => b[0]);
  const a = R6(Math.round(((Math.min(...xs) + Math.max(...xs)) / 2) * 2) / 2);
  const p = prusecikySvisle(u, a) as number[];
  kroky.push({
    popis: `Ať svislou přímku postavíš kamkoli, protne čáru nejvýš v jednom bodě. Třeba přímka ${$(`x = ${cT(a)}`)} ji protne v jednom bodě. Čára je grafem funkce.`,
    grafFunkce: { ...g0, pomocne: [[a, g0.y[0], a, g0.y[1]]], body: p.map((y) => ({ x: a, y, barva: 2 })) },
  });
  return { kroky, zadaniTex: '', zaverTex: '\\text{Ano, je to graf funkce.}', funkce: true };
}

/** Kružnice jako hustá lomená čára. */
export function kruznice(sx: number, sy: number, r: number, n = 72): Bod[] {
  return Array.from({ length: n + 1 }, (_, i) => [R6(sx + r * Math.cos((2 * Math.PI * i) / n)), R6(sy + r * Math.sin((2 * Math.PI * i) / n))] as Bod);
}

// ---------------------------------------------------------------------------
// Funkce daná předpisem (i nelineární)

export interface FunkceP {
  u: UzelV;
  x: string;
  y: string;
  /** předpis v LaTeXu, např. „y = x^{2} - 3“ */
  zadaniTex: string;
  /** desetinná čísla v předpisu: výsledky psát desetinně */
  des: boolean;
}

/** Přečte předpis funkce: „y = x^2 - 3“, „f(x) = 12/x“, „V = 2t + 5“, nebo jen pravou stranu. */
export function prectiFunkci(s0: string, volby: { x?: string; y?: string } = {}): FunkceP {
  const s = s0.trim().replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/\s+/g, ' ');
  let y: string | undefined;
  let x: string | undefined;
  let prava = s;
  let m = s.match(/^[a-zA-Z]\s*\(\s*([a-z])\s*\)\s*=(.*)$/);
  if (m) {
    x = m[1];
    prava = m[2];
  } else if ((m = s.match(/^([a-zA-Z])\s*=(.*)$/))) {
    y = m[1];
    prava = m[2];
  } else if (s.includes('=')) throw new ChybaF('Předpis piš jako y = x^2 - 3 (vlevo jen y), nebo jen pravou stranu x^2 - 3.');
  if (!prava.trim()) throw new ChybaF('Napiš předpis funkce, třeba y = x^2 - 3.');
  const u = prectiVyraz(prava, { maxMocnitel: 3 });
  const pr = promenne(u);
  if (pr.length > 1) throw new ChybaF(`V předpisu má být jedna proměnná, tady jsou ${pr.join(', ')}.`);
  const xv = pr[0] ?? x ?? volby.x ?? 'x';
  const yv = y ?? volby.y ?? 'y';
  if (xv === yv) throw new ChybaF(`Vlevo i vpravo je ${xv}. Piš třeba y = x^2 - 3.`);
  return { u, x: xv, y: yv, zadaniTex: `${yv} = ${texV(u)}`, des: maDesetinna(u) && !maZlomky(u) };
}

/** Přibližná hodnota výrazu pro kreslení (NaN při dělení nulou). */
function cisloU(u: UzelV, x: number): number {
  switch (u.t) {
    case 'c':
      return u.q.h.c / u.q.h.j;
    case 'p':
      return x;
    case 'z':
      return cisloU(u.v, x);
    case 'neg':
      return -cisloU(u.v, x);
    case 'pow':
      return cisloU(u.a, x) ** u.n;
    case 'frac': {
      const j = cisloU(u.j, x);
      return Math.abs(j) < 1e-12 ? NaN : cisloU(u.c, x) / j;
    }
    case 'o': {
      const a = cisloU(u.a, x);
      const b = cisloU(u.b, x);
      if (u.op === '+') return a + b;
      if (u.op === '-') return a - b;
      if (u.op === '·') return a * b;
      return Math.abs(b) < 1e-12 ? NaN : a / b;
    }
  }
}
export const hodnotaCislo = (f: FunkceP, x: number) => cisloU(f.u, x);

/** Přesná hodnota funkce, nebo null (dělení nulou). */
export function hodnotaPresne(f: FunkceP, x: Zlomek): Zlomek | null {
  try {
    return zkrat(hodnotaV(f.u, { [f.x]: qZ(zkrat(x)) }));
  } catch (e) {
    if (e instanceof ChybaP) return null;
    throw e;
  }
}

/** Body křivky pro kreslení; u dělení nulou a velkých skoků se čára rozdělí. */
export function krivkaFunkce(f: FunkceP, od: number, doo: number, mez = 1e3, n = 160): Bod[][] {
  const casti: Bod[][] = [];
  let c: Bod[] = [];
  for (let i = 0; i <= n; i++) {
    const x = od + ((doo - od) * i) / n;
    const y = cisloU(f.u, x);
    if (!Number.isFinite(y) || Math.abs(y) > mez) {
      if (c.length > 1) casti.push(c);
      c = [];
      continue;
    }
    const p = c.at(-1);
    if (p && Math.sign(p[1]) !== Math.sign(y) && Math.abs(p[1] - y) > mez / 4) {
      if (c.length > 1) casti.push(c);
      c = [];
    }
    c.push([R6(x), R6(y)]);
  }
  if (c.length > 1) casti.push(c);
  return casti;
}

const tcZ = (a: Zlomek, des: boolean) => (a.c < 0 ? `(${tc(a, des)})` : tc(a, des));

/** Tabulka hodnot funkce podle předpisu (i nelineárního); pro x, kde dělíme nulou, hodnota není. */
export function tabulkaPredpisuPostup(f0: FunkceP | string, xs: Zlomek[], volby: { graf?: 'body' | 'cara' } = {}): ReseniF & { ys: (Zlomek | null)[]; texy: string[] } {
  const f = typeof f0 === 'string' ? prectiFunkci(f0) : f0;
  const kroky: Krok[] = [{ popis: `Každé ${$(f.x)} z tabulky dosaď do předpisu ${$(f.zadaniTex)} a spočítej ${$(f.y)}. Záporné číslo dej do závorky a dodrž pořadí operací: nejdřív mocnina, pak násobení a dělení, nakonec sčítání a odčítání.` }];
  const ys: (Zlomek | null)[] = [];
  for (const x0 of xs) {
    const des = f.des && konecne(x0);
    try {
      const d = stranaPoDosazeni(f.u, { [f.x]: qZ(zkrat(x0), des) });
      ys.push(zkrat(d.hodnota));
      kroky.push({ popis: `${$(`${f.x} = ${tc(x0, des)}`)}:`, latex: `${f.y} = ${d.tex}` });
    } catch (e) {
      if (!(e instanceof ChybaP)) throw e;
      ys.push(null);
      kroky.push({ popis: `${$(`${f.x} = ${tc(x0, des)}`)}: po dosazení by se dělilo nulou, a to nejde. Pro toto ${$(f.x)} funkce hodnotu nemá, číslo nepatří do definičního oboru.` });
    }
  }
  const texy = ys.map((v, i) => (v ? tc(v, f.des && konecne(v) && konecne(xs[i])) : '\\text{–}'));
  const tab = texTabulky(f.x, f.y, xs.map((v) => tc(v, f.des && konecne(v))), texy);
  kroky.push({ popis: 'Tabulka hodnot:', latex: tab });
  if (volby.graf) {
    const body: Bod[] = xs.flatMap((x0, i) => (ys[i] ? [[x0.c / x0.j, ys[i]!.c / ys[i]!.j] as Bod] : []));
    const ox = osaSym(body.map((b) => b[0]));
    const oy = osaSym(body.map((b) => b[1]));
    const g: GrafFunkceZadani = {
      x: [ox[0], ox[1]],
      y: [oy[0], oy[1]],
      krokX: ox[2],
      krokY: oy[2],
      popisX: f.x,
      popisY: f.y,
      cary: [],
      krivky: volby.graf === 'cara' ? krivkaFunkce(f, ox[0], ox[1], Math.max(Math.abs(oy[0]), Math.abs(oy[1])) * 4).map((c) => ({ body: c, barva: 0 })) : [],
      body: body.map(([x, y]) => ({ x, y, barva: volby.graf === 'cara' ? 2 : 0 })),
      legenda: false,
    };
    kroky.push({
      popis:
        volby.graf === 'cara'
          ? `Body z tabulky vyznač v soustavě souřadnic. Za ${$(f.x)} lze dosadit i čísla mezi nimi, a tak body spoj čarou. Graf ${funkceNelin(f) ? 'není přímka: body spoj plynulou křivkou, ne úsečkami. Pro přesnější tvar spočítej víc bodů.' : 'je přímka.'}`
          : `Body z tabulky vyznač v soustavě souřadnic. Graf tvoří jen tyto body, protože jiná ${$(f.x)} v úloze nejsou.`,
      grafFunkce: g,
    });
  }
  return { kroky, zadaniTex: f.zadaniTex, zaverTex: `${f.y}\\colon\\ ${texy.join(';\\ ')}`, ys, texy };
}

/** Je předpis jiný než lineární (mocnina nebo x ve jmenovateli)? */
function funkceNelin(f: FunkceP): boolean {
  const y = [0, 1, 2, 3].map((x) => cisloU(f.u, x));
  return !y.every(Number.isFinite) || !rovno(y[1] - y[0], y[2] - y[1]) || !rovno(y[2] - y[1], y[3] - y[2]);
}

/** Souměrný rozsah osy pro body z tabulky (mřížka 1, u velkých čísel větší). */
function osaSym(v: number[]): [number, number, number] {
  const lo = Math.min(0, ...v);
  const hi = Math.max(0, ...v);
  const krok = peknyKrok((hi - lo) / 12);
  return [Math.floor(lo / krok) * krok - krok, Math.ceil(hi / krok) * krok + krok, krok];
}

/** Graf několika funkcí daných předpisem (křivky a, b, c) v daném rozsahu. */
export function kresliFunkce(fs: FunkceP[], rx: [number, number], ry: [number, number], volby: { jmena?: string[]; body?: BodG[]; krokX?: number; krokY?: number } = {}): GrafFunkceZadani {
  const mez = Math.max(Math.abs(ry[0]), Math.abs(ry[1])) * 4;
  return {
    x: rx,
    y: ry,
    krokX: volby.krokX,
    krokY: volby.krokY,
    cary: [],
    krivky: fs.flatMap((f, i) => krivkaFunkce(f, rx[0], rx[1], mez).map((c, k) => ({ body: c, barva: i, jmeno: k === 0 ? volby.jmena?.[i] : undefined }))),
    body: volby.body ?? [],
    legenda: false,
  };
}

const textBodu = (x: Zlomek, y: Zlomek) => `[${tc(x)};\\ ${tc(y)}]`;

/** Který z grafů (předpisů a, b, c) patří k tabulce: graf musí projít všemi body tabulky. */
export function priradTabulkuPostup(
  xs: Zlomek[],
  ys: Zlomek[],
  kandidati: FunkceP[],
  volby: { jmena?: string[]; x?: [number, number]; y?: [number, number] } = {},
): ReseniF & { spravne: number } {
  const jmena = volby.jmena ?? ['a', 'b', 'c', 'd'];
  const rx = volby.x ?? [-5, 5];
  const ry = volby.y ?? [-5, 5];
  const body: BodG[] = xs.map((x, i) => ({ x: x.c / x.j, y: ys[i].c / ys[i].j, duty: true }));
  const kroky: Krok[] = [
    {
      popis: 'Body z tabulky vyznač v grafu (kroužky). Graf, který k tabulce patří, musí procházet všemi body. Stačí jeden bod, kterým graf neprochází, a graf můžeš vyřadit.',
      grafFunkce: kresliFunkce(kandidati, rx, ry, { jmena, body }),
    },
  ];
  let spravne = -1;
  kandidati.forEach((f, i) => {
    const j = xs.findIndex((x, k) => {
      const h = hodnotaPresne(f, x);
      return !h || h.c * ys[k].j !== ys[k].c * h.j;
    });
    if (j < 0) {
      spravne = i;
      kroky.push({ popis: `Graf ${$(jmena[i])} prochází všemi body tabulky: ${xs.map((x, k) => $(textBodu(x, ys[k]))).join(', ')}. Patří k tabulce.` });
    } else {
      const h = hodnotaPresne(f, xs[j]);
      kroky.push({ popis: `Graf ${$(jmena[i])}: ${h ? `pro ${$(`x = ${tc(xs[j])}`)} prochází bodem ${$(textBodu(xs[j], h))}, ale v tabulce je ${$(`y = ${tc(ys[j])}`)}` : `pro ${$(`x = ${tc(xs[j])}`)} hodnotu nemá`}. Nepatří.` });
    }
  });
  return { kroky, zadaniTex: texTabulky('x', 'y', xs.map((v) => tc(v)), ys.map((v) => tc(v))), zaverTex: spravne >= 0 ? `\\text{Graf ${jmena[spravne]}}` : '\\text{Žádný graf}', spravne };
}

/** Text předpisu pro tlačítko: „y = x² − 1“. */
export function textPredpisu(f: FunkceP): string {
  return f.zadaniTex
    .replace(/\^\{2\}/g, '²')
    .replace(/\^\{3\}/g, '³')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, c, j) => `${/[+\- ]/.test(c) ? `(${c})` : c}/${/[+\- ]/.test(j) ? `(${j})` : j}`)
    .replace(/\\cdot/g, '·')
    .replace(/\{,\}/g, ',')
    .replace(/\s*-\s*/g, ' − ')
    .replace(/= − /, '= −')
    .replace(/\( − /g, '(−')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Který předpis patří ke grafu: z grafu přečti body a dosaď je do každého předpisu. */
export function priradPredpisPostup(spravna: FunkceP, kandidati: FunkceP[], bodyX: number[], rx: [number, number], ry: [number, number]): ReseniF & { spravne: number } {
  const body = bodyX.map((x) => [zl(x), hodnotaPresne(spravna, zl(x))!] as [Zlomek, Zlomek]);
  const kroky: Krok[] = [
    {
      popis: `Z grafu přečti několik bodů, které leží přesně v mřížce: ${body.map(([x, y]) => $(textBodu(x, y))).join(', ')}. Pak každý bod dosaď do předpisů. Předpis, který ke grafu patří, musí dát u všech bodů správné ${$('y')}.`,
      grafFunkce: kresliFunkce([spravna], rx, ry, { body: body.map(([x, y]) => ({ x: x.c / x.j, y: y.c / y.j, barva: 2 })) }),
    },
  ];
  let spravne = -1;
  kandidati.forEach((f, i) => {
    const vadny = body.find(([x, y]) => {
      const h = hodnotaPresne(f, x);
      return !h || h.c * y.j !== y.c * h.j;
    });
    if (!vadny) {
      spravne = i;
      const d = body.map(([x]) => stranaPoDosazeni(f.u, { [f.x]: qZ(x) }).tex);
      kroky.push({ popis: `${$(f.zadaniTex)}: všechny body sedí.`, latex: `\\begin{gathered} ${d.map((t) => `${f.y} = ${t}`).join(' \\\\ ')} \\end{gathered}` });
    } else {
      const [x, y] = vadny;
      let d = '';
      try {
        d = `${f.y} = ${stranaPoDosazeni(f.u, { [f.x]: qZ(x) }).tex}`;
      } catch (e) {
        if (!(e instanceof ChybaP)) throw e;
      }
      kroky.push(
        d
          ? { popis: `${$(f.zadaniTex)}: pro ${$(`x = ${tc(x)}`)} vyjde ${$(`${f.y} = ${tc(hodnotaPresne(f, x)!)}`)}, ale graf prochází bodem ${$(textBodu(x, y))}. Nepatří.`, latex: d }
          : { popis: `${$(f.zadaniTex)}: pro ${$(`x = ${tc(x)}`)} by se dělilo nulou, ale graf bodem ${$(textBodu(x, y))} prochází. Nepatří.` },
      );
    }
  });
  return { kroky, zadaniTex: spravna.zadaniTex, zaverTex: `\\text{${textPredpisu(kandidati[spravne])}}`, spravne };
}

// ---------------------------------------------------------------------------
// Grafy ze života (výklad, model, kalkulačka)

const H: Velicina = { zn: 't', nazev: 'čas', jednotka: 'h' };

/** Hotové grafy závislostí, na které odkazuje výklad a model. */
export const GRAFY: Record<string, GrafZ> = {
  /** teplota během dne v hodinách 0–24 */
  teplota: {
    druh: 'cara',
    body: [[0, 4], [2, 3], [4, 2], [6, 2], [8, 5], [10, 9], [12, 12], [14, 14], [16, 13], [18, 10], [20, 7], [22, 5], [24, 4]],
    x: H,
    y: { zn: 'T', nazev: 'teplota', jednotka: '°C' },
    osaX: [0, 26, 2],
    osaY: [0, 16, 2],
  },
  /** výlet na kole: vzdálenost od domova v minutách */
  vylet: {
    druh: 'cara',
    body: [[0, 0], [30, 9], [45, 9], [75, 15], [90, 15], [135, 0]],
    x: { zn: 't', nazev: 'čas', jednotka: 'min' },
    y: { zn: 's', nazev: 'vzdálenost od domova', jednotka: 'km' },
    osaX: [0, 150, 15],
    osaY: [0, 18, 3],
  },
  /** parkovné: první hodina 20 Kč, každá další započatá hodina 30 Kč */
  parkovne: {
    druh: 'schody',
    schody: [
      { od: 0, do: 1, y: 20, odPatri: false, doPatri: true },
      { od: 1, do: 2, y: 50, odPatri: false, doPatri: true },
      { od: 2, do: 3, y: 80, odPatri: false, doPatri: true },
      { od: 3, do: 4, y: 110, odPatri: false, doPatri: true },
    ],
    x: { zn: 't', nazev: 'doba parkování', jednotka: 'h' },
    y: { zn: 'c', nazev: 'cena', jednotka: 'Kč' },
    osaX: [0, 5, 1],
    osaY: [0, 130, 10],
  },
  /** jogurty: cena podle počtu kusů (jednotlivé body) */
  jogurty: {
    druh: 'body',
    body: [[1, 8], [2, 16], [3, 24], [4, 32], [5, 40], [6, 48]],
    x: { zn: 'n', nazev: 'počet jogurtů', jednotka: 'ks' },
    y: { zn: 'c', nazev: 'cena', jednotka: 'Kč' },
    osaX: [0, 7, 1],
    osaY: [0, 56, 8],
  },
  /** nabíjení mobilu: stav baterie v procentech */
  nabijeni: {
    druh: 'cara',
    body: [[0, 20], [20, 50], [40, 80], [60, 95], [80, 100], [100, 100]],
    x: { zn: 't', nazev: 'čas', jednotka: 'min' },
    y: { zn: 'b', nazev: 'stav baterie', jednotka: '%' },
    osaX: [0, 110, 10],
    osaY: [0, 110, 10],
  },
};

// ---------------------------------------------------------------------------
// Zadání pro texty (ResenyPriklad)

type GrafVstup = string | GrafZ;
const graf = (g: GrafVstup): GrafZ => {
  if (typeof g !== 'string') return g;
  const r = GRAFY[g];
  if (!r) throw new Error(`Neznámý graf ${g}`);
  return r;
};
const cisloZ = (s: string | number): Zlomek => {
  const t = String(s).trim().replace('−', '-').replace(',', '.');
  if (t.includes('/')) {
    const [c, j] = t.split('/').map(Number);
    return zkrat(zl(c, j));
  }
  const d = (t.split('.')[1] ?? '').length;
  return zkrat(zl(Math.round(Number(t) * 10 ** d), 10 ** d));
};

export type ZadaniF =
  /** tabulka podle předpisu, např. {{ typ: 'tabulka', predpis: 'y = x^2 - 3', xs: [-2, -1, 0, 1, 2], graf: 'cara' }} */
  | { typ: 'tabulka'; predpis: string; xs: (string | number)[]; graf?: 'body' | 'cara' }
  /** je tabulka funkcí? D a H, např. {{ typ: 'jeFunkce', xs: [1, 2, 5, 7, 9], ys: [2, 4, 5, 3, 3] }} */
  | { typ: 'jeFunkce'; xs: number[]; ys: number[]; x?: string; y?: string }
  /** je čára grafem funkce? např. {{ typ: 'utvar', utvar: 'kruznice' }} */
  | { typ: 'utvar'; utvar: string | Utvar }
  /** hodnota z grafu, např. {{ typ: 'hodnota', graf: 'teplota', x: 10 }} */
  | { typ: 'hodnota'; graf: GrafVstup; x: number }
  /** pro která x má funkce hodnotu, např. {{ typ: 'xProHodnotu', graf: 'teplota', y: 9 }} */
  | { typ: 'xProHodnotu'; graf: GrafVstup; y: number }
  /** největší / nejmenší hodnota, např. {{ typ: 'extrem', graf: 'teplota', co: 'max' }} */
  | { typ: 'extrem'; graf: GrafVstup; co: 'max' | 'min'; ptat?: 'x' | 'y' }
  /** kde roste a kde klesá, např. {{ typ: 'monotonie', graf: 'teplota' }} */
  | { typ: 'monotonie'; graf: GrafVstup }
  /** definiční obor a obor hodnot z grafu */
  | { typ: 'obory'; graf: GrafVstup }
  /** příběh grafu vzdálenosti v čase, např. {{ typ: 'pribeh', graf: 'vylet' }} */
  | { typ: 'pribeh'; graf: GrafVstup; kde?: string }
  /** rychlost na úseku grafu vzdálenosti v čase (úseky od 0) */
  | { typ: 'rychlost'; graf: GrafVstup; usek: number }
  /** jak dlouho stál */
  | { typ: 'stani'; graf: GrafVstup }
  /** který graf patří k tabulce, např. {{ typ: 'priradTabulku', xs: [-2, 0, 2], ys: [4, 0, 4], predpisy: ['y = 2x', 'y = x^2', 'y = x + 2'] }} */
  | { typ: 'priradTabulku'; xs: (string | number)[]; ys: (string | number)[]; predpisy: string[]; x?: [number, number]; y?: [number, number] }
  /** který předpis patří ke grafu: graf prvního předpisu ze seznamu, body přečtené z grafu */
  | { typ: 'priradPredpis'; predpisy: string[]; spravny: number; bodyX: number[]; x?: [number, number]; y?: [number, number] };

/** Útvary k otázce „je to graf funkce?“ */
export const UTVARY: Record<string, Utvar> = {
  kruznice: { cary: [kruznice(0, 0, 3)], popis: 'kružnice se středem [0; 0] a poloměrem 3' },
  vlnka: { cary: [[[-4, -1], [-2, 2], [0, 1], [2, 3], [4, 0]]], popis: 'lomená čára přes body [−4; −1], [−2; 2], [0; 1], [2; 3], [4; 0]' },
  esko: { cary: [[[-3, -3], [2, -2], [-2, 1], [3, 3]]], popis: 'lomená čára přes body [−3; −3], [2; −2], [−2; 1], [3; 3], která se vrací doleva' },
};

/** Postup a titulek pro řešený příklad v textu. */
export function resF(zd: ZadaniF): { r: ReseniF; titulek: string[]; graf?: GrafFunkceZadani } {
  switch (zd.typ) {
    case 'tabulka': {
      const f = prectiFunkci(zd.predpis);
      return { r: tabulkaPredpisuPostup(f, zd.xs.map(cisloZ), { graf: zd.graf }), titulek: ['tabulka hodnot funkce ', f.zadaniTex] };
    }
    case 'jeFunkce':
      return { r: tabulkaFunkcePostup(zd.xs, zd.ys, { x: zd.x, y: zd.y }), titulek: ['popisuje tabulka funkci?'] };
    case 'utvar': {
      const u = typeof zd.utvar === 'string' ? UTVARY[zd.utvar] : zd.utvar;
      return { r: utvarPostup(u), titulek: ['je čára grafem funkce?'], graf: kresliUtvar(u) };
    }
    case 'hodnota': {
      const g = graf(zd.graf);
      return { r: hodnotaPostup(g, zd.x), titulek: [`${g.y.nazev ?? 'hodnota'} pro `, `${g.x.zn} = ${cT(zd.x)}${g.x.jednotka ? `\\ \\text{${g.x.jednotka}}` : ''}`], graf: kresli(g) };
    }
    case 'xProHodnotu': {
      const g = graf(zd.graf);
      return { r: xPostup(g, zd.y), titulek: [`kdy je `, `${g.y.zn} = ${cT(zd.y)}${g.y.jednotka ? `\\ \\text{${g.y.jednotka}}` : ''}`, '?'], graf: kresli(g) };
    }
    case 'extrem': {
      const g = graf(zd.graf);
      return { r: extremPostup(g, zd.co, zd.ptat), titulek: [zd.co === 'max' ? 'největší hodnota' : 'nejmenší hodnota'], graf: kresli(g) };
    }
    case 'monotonie': {
      const g = graf(zd.graf);
      return { r: monotoniePostup(g), titulek: ['kde funkce roste a kde klesá'], graf: kresli(g) };
    }
    case 'obory': {
      const g = graf(zd.graf);
      return { r: oboryPostup(g), titulek: ['definiční obor a obor hodnot'], graf: kresli(g) };
    }
    case 'pribeh': {
      const g = graf(zd.graf);
      return { r: pribehPostup(g, zd.kde), titulek: ['co vypráví graf'], graf: kresli(g) };
    }
    case 'rychlost': {
      const g = graf(zd.graf);
      return { r: rychlostPostup(g, zd.usek), titulek: ['rychlost z grafu'], graf: kresli(g) };
    }
    case 'stani': {
      const g = graf(zd.graf);
      return { r: staniPostup(g), titulek: ['jak dlouho stál'], graf: kresli(g) };
    }
    case 'priradTabulku': {
      const fs = zd.predpisy.map((p) => prectiFunkci(p));
      const r = priradTabulkuPostup(zd.xs.map(cisloZ), zd.ys.map(cisloZ), fs, { x: zd.x, y: zd.y });
      return { r, titulek: ['který graf patří k tabulce ', r.zadaniTex], graf: kresliFunkce(fs, zd.x ?? [-5, 5], zd.y ?? [-5, 5], { jmena: ['a', 'b', 'c', 'd'] }) };
    }
    case 'priradPredpis': {
      const fs = zd.predpisy.map((p) => prectiFunkci(p));
      const rx = zd.x ?? [-5, 5];
      const ry = zd.y ?? [-5, 5];
      return { r: priradPredpisPostup(fs[zd.spravny], fs, zd.bodyX, rx, ry), titulek: ['který předpis patří ke grafu'], graf: kresliFunkce([fs[zd.spravny]], rx, ry) };
    }
  }
}
