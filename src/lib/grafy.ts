// Grafy a diagramy (téma 2.40): tabulka četností, relativní četnost v procentech, sloupcový diagram,
// kruhový (výsečový) diagram a středové úhly výsečí, spojnicový graf (změny v čase, největší nárůst
// a pokles), bodový graf (body splňující podmínku, kladná a záporná závislost), Vennův diagram pro dvě
// a tři množiny (oblasti od průniku ven) a volba vhodného druhu grafu.
//
// Pojmy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-004-ZV9-011 „Interpretuje a vytváří různě graficky prezentovaná data.“,
//     Na začátku: „Čte a vytvoří grafický záznam souboru dat (tabulky, grafy, schémata, Vennovy diagramy
//     pro dvě i tři množiny).“; Splněno: „Získá data ze sloupcového, kruhového a Vennova diagramu a ze
//     spojnicových grafů a bodových grafů.“, „Uspořádá data a sestrojí sloupcové, kruhové diagramy
//     a Vennovy diagramy, spojnicové a bodové grafy“, „Popíše vztahy v rámci zobrazení dat.“;
//   - NPI ČR, Předmětový modelový ŠVP Matematika pro 2. stupeň (2025): 7. ročník „Čte a vytvoří grafický
//     záznam souboru dat (tabulky, grafy, schémata, Vennovy diagramy pro dvě i tři množiny)“, 9. ročník
//     „Získá data ze sloupcového, kruhového a Vennova diagramu a ze spojnicových grafů a bodových grafů“;
//   - CERMAT, Specifikace požadavků JPZ 2022/2023, matematika: „doplňuje a vytváří tabulky, orientuje se
//     v tabulkách, v sloupcových a kruhových diagramech, vytvoří vhodný diagram ze vstupních dat“,
//     „určí četnost …, zvolí vhodnou tabulku a vhodný diagram k jejich znázornění“;
//   - ČŠI, Úlohy pro rozvoj matematické gramotnosti, kap. 19 Grafické znázornění statistických dat:
//     sčítání vozidel před školou (208, 195, 147, 122, 81, 76, 164), „Nejvhodnější je spojnicový diagram
//     … Umožňuje sledovat změny … v průběhu celé doby“, „Kruhový diagram neukazuje časovou návaznost“,
//     sloupcový graf je nevhodný, když „rozdíly v hodnotách údajů jsou příliš velké“, kruhový, když je
//     výsečí moc; domácnosti s internetem podle ČSÚ 2001–2008 (5,8; 7,9; 11,0; 12,4; 16,9; 22,3; 29,9;
//     39,5 %); u kruhového diagramu „porovnání údajů v procentech s velikostí středových úhlů“;
//   - Wikipedie (cs): Kruhový diagram („Kruhový (výsečový nebo koláčový) diagram“, „výseče zobrazují
//     podíl dílčích hodnot na celkovém objemu dat“), Sloupcový graf („délka proporcionálně odpovídá
//     velikosti hodnot“, zavádějící je „absence měřítka …, že graf nemá počátek v nule“), Liniový graf
//     („spojnicový graf“, „Jednotlivá data jsou spojená čárou“), Korelační diagram („bodový graf“,
//     „zobrazuje v kartézských souřadnicích hodnoty dvou proměnných“), Vennův diagram (univerzum je
//     obdélník, průnik je „oblast překrytí“, pro n množin 2ⁿ polí, tedy 4 a 8);
//   - Math is Fun, Pie Charts: úhel výseče = hodnota : celek · 360°, filmy 4, 5, 6, 1, 4 z 20 →
//     72°, 90°, 108°, 18°, 72°, součet 360°; Scatter (x,y) Plots: zmrzlina a teplota (12 dní),
//     „positive correlation“, když hodnoty rostou spolu, „negative“, když jedna klesá a druhá roste;
//   - Wikipedie (en), Scatter plot: kladná závislost „slopes from lower left to upper right“, záporná
//     „from upper left to lower right“, graf ukazuje závislost, „not causation“;
//   - MFF UK (A. Slavík, Kombinatorika), princip inkluze a exkluze: |A ∪ B| = |A| + |B| − |A ∩ B|,
//     u tří množin se přičte i trojný průnik; MFF UK (M. Morávka), Množiny: průnik, sjednocení, rozdíl,
//     doplněk, Vennovy diagramy.
// Výsledky testy porovnávají s příklady ze zdrojů (grafy.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { cT, cX } from './funkce.ts';

export { cT, cX };

const $ = (t: string) => `$${t}$`;
/** Text do LaTeXu: \text{…} (bez znaků, které LaTeX nepřečte). */
export const tx = (s: string) => `\\text{${s.replace(/[{}\\$%&#_^~]/g, '')}}`;
const R6 = (n: number) => Math.round(n * 1e6) / 1e6;
const soucet = (a: number[]) => R6(a.reduce((s, x) => s + x, 0));
/** Číslo zaokrouhlené na d desetinných míst. */
export const zaokr = (n: number, d: number) => Math.round(n * 10 ** d + 1e-9) / 10 ** d;
const celeC = (n: number) => Math.abs(n - Math.round(n)) < 1e-9;

export class ChybaG extends Error {}

// ---------------------------------------------------------------------------
// Diagramy (co nakreslí komponenta Diagram)

/** Rozsah a krok osy: [od, do, krok]. */
export type Osa = [number, number, number];
export interface Rada {
  nazev: string;
  hodnoty: number[];
}

export type DiagramZadani =
  /** sloupcový diagram: kategorie na vodorovné ose, jedna nebo víc řad (sloupce vedle sebe) */
  | { druh: 'sloupcovy'; kategorie: string[]; rady: Rada[]; osa: Osa; popisY?: string; popisX?: string; hodnotyNad?: boolean; zvyraznit?: number[]; cara?: { hodnota: number; popis: string } }
  /** kruhový diagram: popisky výsečí v procentech, hodnotách, stupních, nebo jen názvy; skryt: místo čísla „?“ */
  | { druh: 'kruhovy'; kategorie: string[]; hodnoty: number[]; popisky: 'procenta' | 'hodnoty' | 'uhly' | 'nazvy'; skryt?: number[]; zvyraznit?: number[] }
  /** spojnicový graf: kategorie (časy) na vodorovné ose, jedna nebo dvě řady */
  | { druh: 'spojnicovy'; kategorie: string[]; rady: Rada[]; osa: Osa; popisY?: string; popisX?: string; zvyraznit?: number[]; hodnoty?: boolean }
  /** bodový graf: body [x; y], pomocná vodorovná a svislá čára, přímka trendu [x1, y1, x2, y2] */
  | { druh: 'bodovy'; body: [number, number][]; osaX: Osa; osaY: Osa; popisX: string; popisY: string; vodorovna?: number; svisla?: number; trend?: [number, number, number, number]; zvyraznit?: number[] }
  /** Vennův diagram: 2 množiny (oblasti jen A, jen B, A∩B, mimo) nebo 3 (jen A, jen B, jen C, A∩B, A∩C, B∩C, A∩B∩C, mimo); null = „?“ */
  | { druh: 'venn'; mnoziny: string[]; oblasti: (number | null)[]; univerzum: string; zvyraznit?: number[] }
  /** tečkový diagram (témata 2.41 a 2.42): hodnoty na číselné ose, stejné hodnoty nad sebou; značky průměru a mediánu */
  | { druh: 'teckovy'; hodnoty: number[]; osa: Osa; popis?: string; prumer?: number; median?: number; zvyraznit?: number[] }
  /** tabulka: hlavička a řádky (text, matematika mezi $…$); zvyraznitBunky: [řádek, sloupec] se zvýrazní, ztlumitBunky se ztlumí (sloupec 0 je záhlaví řádku); souhrnnySloupec: poslední sloupec je součet (téma 2.44); mrizka: stejně široké sloupce (tabulka dvou kostek) */
  | { druh: 'tabulka'; hlavicka: string[]; radky: string[][]; zvyraznitRadek?: number; zvyraznitBunky?: [number, number][]; ztlumitBunky?: [number, number][]; souhrnnySloupec?: boolean; mrizka?: boolean }
  /** stromový diagram (téma 2.43): větve zleva doprava, každá cesta od kořene k listu je jeden výsledek; urovne: popisky sloupců (1. tah, 2. tah) */
  | { druh: 'strom'; deti: UzelStromu[]; urovne?: string[] }
  /** stupnice pravděpodobnosti od 0 (nemožný) do 1 (jistý) s vyznačenými jevy (téma 2.44); p je zlomek [čitatel, jmenovatel] */
  | { druh: 'stupnicePst'; body: { p: [number, number]; popis: string }[] }
  /** stromový diagram s pravděpodobnostmi (téma 2.44): na větvích pravděpodobnosti, na konci každé cesty součin; nadpisy sloupců (1. tah, 2. tah) */
  | { druh: 'stromPst'; uzly: UzelStromuPst[]; urovne?: string[]; desetinne?: boolean };

/** Uzel stromového diagramu: popisek větve, další větve, u listu výsledek (celá cesta). */
export interface UzelStromu {
  popis: string;
  deti?: UzelStromu[];
  /** text výsledku u listu, např. „AB“ */
  vysledek?: string;
  /** list (cesta), který splňuje podmínku úlohy */
  zvyraznit?: boolean;
}

/** Uzel stromu s pravděpodobnostmi (téma 2.44): název výsledku, pravděpodobnost větve, která do něj vede, a pokračování. */
export interface UzelStromuPst {
  nazev: string;
  p: [number, number];
  deti?: UzelStromuPst[];
  /** u listu: zápis celé cesty (ČČ) a pravděpodobnost cesty */
  konec?: string;
  soucin?: [number, number];
  /** cesta patří k hledanému jevu */
  zvyraznit?: boolean;
}

/** Názvy oblastí Vennova diagramu v pořadí, v jakém je čte diagram. */
export function oblastiVenn(m: string[]): string[] {
  if (m.length === 2) return [`jen ${m[0]}`, `jen ${m[1]}`, `${m[0]} i ${m[1]}`, 'ani jedno'];
  return [`jen ${m[0]}`, `jen ${m[1]}`, `jen ${m[2]}`, `jen ${m[0]} a ${m[1]}`, `jen ${m[0]} a ${m[2]}`, `jen ${m[1]} a ${m[2]}`, 'všechny tři', 'nic z toho'];
}

/** Pěkný krok osy: 1, 2, 5, 10, 20, 50 … aspoň x. */
function peknyKrok(x: number): number {
  if (x <= 1) return 1;
  const r = 10 ** Math.floor(Math.log10(x));
  for (const m of [1, 2, 2.5, 5, 10]) if (m * r >= x - 1e-9 && Number.isInteger(m * r)) return m * r;
  return 10 * r;
}

/** Svislá osa od nuly s pěkným krokem, nejvýš asi 8 dílků, nahoře aspoň kus nad největší hodnotou. */
export function osaOdNuly(hodnoty: number[], dilku = 8): Osa {
  const hi = Math.max(1, ...hodnoty);
  const krok = peknyKrok(hi / dilku);
  return [0, Math.ceil(hi / krok - 1e-9) * krok + (celeC(hi / krok) ? krok : 0), krok];
}

// ---------------------------------------------------------------------------
// Četnosti

/** Četnosti kategorií v datech (v pořadí kategorií; když chybí, v pořadí prvního výskytu). */
export function cetnosti(data: string[], kategorie?: string[]): { kategorie: string[]; cetnosti: number[] } {
  const kat = kategorie ?? [...new Set(data)];
  const nezname = data.filter((d) => !kat.includes(d));
  if (nezname.length) throw new ChybaG(`Hodnota „${nezname[0]}“ není mezi kategoriemi.`);
  return { kategorie: kat, cetnosti: kat.map((k) => data.filter((d) => d === k).length) };
}

/** Relativní četnost v procentech (přesně). */
export const procento = (c: number, n: number) => R6((c / n) * 100);
/** Středový úhel výseče ve stupních (přesně). */
export const uhel = (c: number, n: number) => R6((c / n) * 360);

/** Relativní četnost c/n v procentech v LaTeXu: „\frac{6}{20} = 30\,\%“, nekonečné desetinné číslo zaokrouhlené na desetiny s ≐. */
export function texRelativni(c: number, n: number): string {
  const p = procento(c, n);
  if (celeC(p * 10)) return `\\frac{${cT(c)}}{${cT(n)}} = ${cT(p)}\\,\\%`;
  return `\\frac{${cT(c)}}{${cT(n)}} \\doteq ${cT(zaokr(p, 1))}\\,\\%`;
}

/** Procento zaokrouhlené na desetiny (tak, jak ho postup napíše). */
export const procentoZ = (c: number, n: number) => zaokr(procento(c, n), 1);

/** Úhel výseče v LaTeXu: „\frac{6}{20} \cdot 360^\circ = 108^\circ“ (nebo ≐ s jedním desetinným místem). */
export function texUhlu(c: number, n: number): string {
  const u = uhel(c, n);
  return celeC(u * 10) ? `\\frac{${cT(c)}}{${cT(n)}} \\cdot 360^\\circ = ${cT(u)}^\\circ` : `\\frac{${cT(c)}}{${cT(n)}} \\cdot 360^\\circ \\doteq ${cT(zaokr(u, 1))}^\\circ`;
}
export const uhelZ = (c: number, n: number) => zaokr(uhel(c, n), 1);

// ---------------------------------------------------------------------------
// Vennovy diagramy

export interface Venn2 {
  celkem: number;
  a: number;
  b: number;
  ab: number;
}
/** Oblasti Vennova diagramu dvou množin: [jen A, jen B, A∩B, mimo]. */
export function oblasti2(v: Venn2): number[] {
  const jenA = v.a - v.ab;
  const jenB = v.b - v.ab;
  const mimo = v.celkem - (jenA + jenB + v.ab);
  if (v.ab < 0 || jenA < 0 || jenB < 0) throw new ChybaG('Průnik nemůže být větší než některá z množin.');
  if (mimo < 0) throw new ChybaG(`Množiny dohromady mají ${v.a + v.b - v.ab} prvků, to je víc než celkem (${v.celkem}).`);
  return [jenA, jenB, v.ab, mimo];
}

export interface Venn3 {
  celkem: number;
  a: number;
  b: number;
  c: number;
  /** průniky dvojic (včetně těch, kdo jsou ve všech třech) */
  ab: number;
  ac: number;
  bc: number;
  abc: number;
}
/** Oblasti Vennova diagramu tří množin: [jen A, jen B, jen C, jen A∩B, jen A∩C, jen B∩C, A∩B∩C, mimo]. */
export function oblasti3(v: Venn3): number[] {
  const ab = v.ab - v.abc;
  const ac = v.ac - v.abc;
  const bc = v.bc - v.abc;
  const jenA = v.a - ab - ac - v.abc;
  const jenB = v.b - ab - bc - v.abc;
  const jenC = v.c - ac - bc - v.abc;
  const o = [jenA, jenB, jenC, ab, ac, bc, v.abc];
  if (o.some((x) => x < 0)) throw new ChybaG('Takové počty nejdou: některá oblast diagramu by vyšla záporná. Zkontroluj, jestli průniky nejsou větší než množiny.');
  const mimo = v.celkem - soucet(o);
  if (mimo < 0) throw new ChybaG(`Množiny dohromady mají ${soucet(o)} prvků, to je víc než celkem (${v.celkem}).`);
  return [...o, mimo];
}

// ---------------------------------------------------------------------------
// Spojnicový graf: změny

/** Změny mezi sousedními hodnotami (druhá − první). */
export const zmeny = (h: number[]) => h.slice(1).map((x, i) => R6(x - h[i]));

/** Index úseku (mezi i a i+1) s největším nárůstem, nebo poklesem. */
export function nejvetsiZmena(h: number[], co: 'narust' | 'pokles'): number {
  const z = zmeny(h);
  let best = 0;
  for (let i = 1; i < z.length; i++) if (co === 'narust' ? z[i] > z[best] : z[i] < z[best]) best = i;
  return best;
}

// ---------------------------------------------------------------------------
// Bodový graf: závislost

/** Pearsonův korelační koeficient (k rozhodnutí o druhu závislosti v generátoru a testech). */
export function korelace(b: [number, number][]): number {
  const n = b.length;
  const mx = soucet(b.map((p) => p[0])) / n;
  const my = soucet(b.map((p) => p[1])) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of b) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxx && syy ? sxy / Math.sqrt(sxx * syy) : 0;
}

export type Zavislost = 'kladna' | 'zaporna' | 'zadna';
/** Druh závislosti podle korelace: |r| ≥ 0,6 je zřetelná závislost, |r| < 0,3 žádná, mezi tím nejasné (null). */
export function druhZavislosti(b: [number, number][]): Zavislost | null {
  const r = korelace(b);
  if (r >= 0.6) return 'kladna';
  if (r <= -0.6) return 'zaporna';
  if (Math.abs(r) < 0.3) return 'zadna';
  return null;
}

/** Přímka trendu metodou nejmenších čtverců: y = k·x + q. */
export function primkaTrendu(b: [number, number][]): { k: number; q: number } {
  const n = b.length;
  const mx = soucet(b.map((p) => p[0])) / n;
  const my = soucet(b.map((p) => p[1])) / n;
  let sxy = 0;
  let sxx = 0;
  for (const [x, y] of b) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
  }
  const k = sxx ? sxy / sxx : 0;
  return { k, q: my - k * mx };
}

// ---------------------------------------------------------------------------
// Data ze zdrojů (výklad, model, kalkulačka)

/** Filmy (Math is Fun, Pie Charts): oblíbený druh filmu, 20 kamarádů. */
export const FILMY = { kategorie: ['komedie', 'akční', 'romantický', 'drama', 'sci-fi'], cetnosti: [4, 5, 6, 1, 4] };
/** Vozidla před školou za 10 minut (ČŠI, Úlohy pro rozvoj matematické gramotnosti, kap. 19). */
export const DOPRAVA = { kategorie: ['7.30', '8.30', '9.30', '10.30', '11.30', '12.30', '13.30'], hodnoty: [208, 195, 147, 122, 81, 76, 164] };
/** Domácnosti s internetem v ČR v procentech (ČSÚ, převzato v ČŠI, kap. 19). */
export const INTERNET = { kategorie: ['2001', '2002', '2003', '2004', '2005', '2006', '2007', '2008'], hodnoty: [5.8, 7.9, 11.0, 12.4, 16.9, 22.3, 29.9, 39.5] };
/** Zmrzlinárna (Math is Fun, Scatter (x,y) Plots): teplota v °C a tržba v dolarech za 12 dní. */
export const ZMRZLINA: [number, number][] = [
  [14.2, 215], [16.4, 325], [11.9, 185], [15.2, 332], [18.5, 406], [22.1, 522],
  [19.4, 412], [25.1, 614], [23.4, 544], [18.1, 421], [22.6, 445], [17.2, 408],
];

export const DIAGRAMY = {
  filmySloupce: { druh: 'sloupcovy', kategorie: FILMY.kategorie, rady: [{ nazev: 'počet kamarádů', hodnoty: FILMY.cetnosti }], osa: [0, 7, 1], popisY: 'počet kamarádů', popisX: 'oblíbený druh filmu' },
  filmyKruh: { druh: 'kruhovy', kategorie: FILMY.kategorie, hodnoty: [20, 25, 30, 5, 20], popisky: 'procenta' },
  doprava: { druh: 'spojnicovy', kategorie: DOPRAVA.kategorie, rady: [{ nazev: 'počet vozidel', hodnoty: DOPRAVA.hodnoty }], osa: [0, 250, 50], popisY: 'počet vozidel za 10 min', popisX: 'začátek měření (h)', hodnoty: true },
  internet: { druh: 'spojnicovy', kategorie: INTERNET.kategorie, rady: [{ nazev: 'domácnosti s internetem (%)', hodnoty: INTERNET.hodnoty }], osa: [0, 45, 5], popisY: 'domácnosti s internetem (%)', popisX: 'rok', hodnoty: true },
  zmrzlina: { druh: 'bodovy', body: ZMRZLINA, osaX: [10, 26, 2], osaY: [0, 700, 100], popisX: 'teplota (°C)', popisY: 'tržba (USD)' },
} satisfies Record<string, DiagramZadani>;
export type NazevDiagramu = keyof typeof DIAGRAMY;

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniG extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

const velke = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const plus = (a: number[]) => a.map(cT).join(' + ');

/** Tabulka četností (a relativních četností, úhlů) jako diagram typu tabulka. */
export function tabulkaCetnosti(znak: string, kategorie: string[], c: number[], volby: { procenta?: boolean; uhly?: boolean } = {}): DiagramZadani {
  const n = soucet(c);
  const hlavicka = [velke(znak), 'četnost'];
  if (volby.procenta) hlavicka.push('relativní četnost');
  if (volby.uhly) hlavicka.push('úhel');
  const radek = (k: string, x: number) => {
    const r = [k, cX(x)];
    if (volby.procenta) r.push(`${cX(procentoZ(x, n))} %`);
    if (volby.uhly) r.push(`${cX(uhelZ(x, n))}°`);
    return r;
  };
  const radky = kategorie.map((k, i) => radek(k, c[i]));
  const celkem = ['celkem', cX(n)];
  if (volby.procenta) celkem.push('100 %');
  if (volby.uhly) celkem.push('360°');
  return { druh: 'tabulka', hlavicka, radky: [...radky, celkem], zvyraznitRadek: radky.length };
}

/** Sestavení tabulky četností z dat (nebo ze známých četností), relativní četnosti, úhly a diagramy. */
export function tabulkaPostup(
  znak: string,
  kategorie: string[],
  c: number[],
  volby: { data?: string[]; procenta?: boolean; uhly?: boolean; diagram?: 'sloupcovy' | 'kruhovy' | 'oba' } = {},
): ReseniG {
  const n = soucet(c);
  const kroky: Krok[] = [];
  if (volby.data) {
    kroky.push({
      popis: `Projdi data jedno po druhém a ke každé hodnotě udělej čárku do řádku její kategorie. Počet čárek je četnost kategorie: ${kategorie.map((k, i) => `${k} ${$(cT(c[i]))}`).join(', ')}.`,
    });
  }
  kroky.push({ popis: `Zkontroluj součet: všechny četnosti dohromady musí dát počet všech hodnot${volby.data ? ` (${volby.data.length})` : ''}.`, latex: `${plus(c)} = ${cT(n)}` });
  if (volby.procenta) {
    kroky.push({
      popis: `Relativní četnost je četnost dělená počtem všech hodnot (${$(cT(n))}). V procentech ji dostaneš vynásobením stem:`,
      latex: `\\begin{aligned} ${kategorie.map((k, i) => `${tx(k)} &\\quad ${texRelativni(c[i], n)}`).join(' \\\\ ')} \\end{aligned}`,
    });
  }
  if (volby.uhly) {
    const naJednoho = R6(360 / n);
    if (celeC(naJednoho * 10)) {
      kroky.push({ popis: `Celý kruh má $360^\\circ$ a patří všem ${$(cT(n))}. Na jednoho připadá:`, latex: `360^\\circ : ${cT(n)} = ${cT(naJednoho)}^\\circ` });
      kroky.push({
        popis: 'Každá výseč dostane tolikrát víc, kolik má četnost:',
        latex: `\\begin{aligned} ${kategorie.map((k, i) => `${tx(k)} &\\quad ${cT(c[i])} \\cdot ${cT(naJednoho)}^\\circ = ${cT(uhel(c[i], n))}^\\circ`).join(' \\\\ ')} \\end{aligned}`,
      });
    } else {
      kroky.push({
        popis: 'Celý kruh má $360^\\circ$. Každá výseč dostane takovou část kruhu, jakou částí celku je její četnost:',
        latex: `\\begin{aligned} ${kategorie.map((k, i) => `${tx(k)} &\\quad ${texUhlu(c[i], n)}`).join(' \\\\ ')} \\end{aligned}`,
      });
    }
    const uhly = c.map((x) => uhelZ(x, n));
    if (uhly.every((u) => celeC(u))) kroky.push({ popis: `Kontrola: úhly všech výsečí dají dohromady celý kruh, ${$(`${uhly.map((u) => `${cT(u)}^\\circ`).join(' + ')} = 360^\\circ`)}.` });
  }
  kroky.push({ popis: 'Výsledná tabulka:', diagram: tabulkaCetnosti(znak, kategorie, c, { procenta: volby.procenta, uhly: volby.uhly }) });
  if (volby.diagram === 'sloupcovy' || volby.diagram === 'oba') {
    kroky.push({
      popis: 'Sloupcový diagram: každá kategorie má sloupec stejné šířky, výška sloupce je četnost. Svislá osa začíná nulou.',
      diagram: { druh: 'sloupcovy', kategorie, rady: [{ nazev: 'četnost', hodnoty: c }], osa: osaOdNuly(c), popisY: 'četnost', popisX: znak, hodnotyNad: true },
    });
  }
  if (volby.diagram === 'kruhovy' || volby.diagram === 'oba') {
    const popisky = volby.procenta ? 'procenta' : volby.uhly ? 'uhly' : 'hodnoty';
    const hodnoty = popisky === 'procenta' ? c.map((x) => procentoZ(x, n)) : popisky === 'uhly' ? c.map((x) => uhelZ(x, n)) : c;
    kroky.push({ popis: `Kruhový diagram: výseče s vypočítanými úhly, popsané ${popisky === 'procenta' ? 'relativními četnostmi v procentech' : popisky === 'uhly' ? 'úhly' : 'četnostmi'}.`, diagram: { druh: 'kruhovy', kategorie, hodnoty, popisky } });
  }
  return { kroky, zadaniTex: `${tx(znak)}`, zaverTex: `${tx('celkem')}\\quad ${plus(c)} = ${cT(n)}` };
}

/** Úhel jedné výseče (z četností nebo z procent). */
export function uhelPostup(kategorie: string[], hodnoty: number[], i: number, volby: { procenta?: boolean } = {}): ReseniG & { uhel: number } {
  const kroky: Krok[] = [];
  let u: number;
  if (volby.procenta) {
    const p = hodnoty[i];
    u = R6(p * 3.6);
    kroky.push({ popis: `Celý kruh je $100\\,\\%$, to je $360^\\circ$. Jedno procento je proto $360^\\circ : 100 = 3{,}6^\\circ$.` });
    kroky.push({ popis: `Výseč „${kategorie[i]}“ zabírá ${$(`${cT(p)}\\,\\%`)} kruhu:`, latex: `${cT(p)} \\cdot 3{,}6^\\circ ${celeC(u * 10) ? '=' : '\\doteq'} ${cT(zaokr(u, 1))}^\\circ` });
    u = zaokr(u, 1);
  } else {
    const n = soucet(hodnoty);
    kroky.push({ popis: 'Nejdřív spočítej celek, součet všech četností:', latex: `${plus(hodnoty)} = ${cT(n)}` });
    kroky.push({ popis: `Výseč „${kategorie[i]}“ dostane takovou část z $360^\\circ$, jakou částí celku je její četnost ${$(cT(hodnoty[i]))}:`, latex: texUhlu(hodnoty[i], n) });
    u = uhelZ(hodnoty[i], n);
  }
  return { kroky, zadaniTex: tx(kategorie[i]), zaverTex: `${tx(kategorie[i])}${celeC(uhel(hodnoty[i], volby.procenta ? 100 : soucet(hodnoty)) * 10) ? ' = ' : ' \\doteq '}${cT(u)}^\\circ`, uhel: u };
}

/** Kolik prvků patří k výseči, když znáš celek a procento nebo úhel výseče (případně chybí jedno procento). */
export function zKruhuPostup(z: { kategorie: string[]; hodnoty: (number | null)[]; jednotky: 'procenta' | 'uhly'; celek: number; i: number; coCelek?: string }): ReseniG & { pocet: number; podil: number } {
  const kroky: Krok[] = [];
  const plny = z.jednotky === 'procenta' ? 100 : 360;
  const zn = (x: number) => (z.jednotky === 'procenta' ? `${cT(x)}\\,\\%` : `${cT(x)}^\\circ`);
  let p = z.hodnoty[z.i];
  if (p === null) {
    const zname = z.hodnoty.filter((x): x is number => x !== null);
    p = R6(plny - soucet(zname));
    kroky.push({
      popis: `Údaj u výseče „${z.kategorie[z.i]}“ chybí. Všechny výseče dohromady dají ${z.jednotky === 'procenta' ? 'celek, $100\\,\\%$' : 'celý kruh, $360^\\circ$'}. Známé údaje dají ${$(`${zname.map(zn).join(' + ')} = ${zn(soucet(zname))}`)}, zbytek je:`,
      latex: `${zn(plny)} - ${zn(soucet(zname))} = ${zn(p)}`,
    });
  }
  const pocet = R6((p / plny) * z.celek);
  const co = z.coCelek ? ` ${z.coCelek}` : '';
  if (z.jednotky === 'procenta') {
    kroky.push({ popis: `Výseč „${z.kategorie[z.i]}“ je ${$(zn(p))} z celku ${$(cT(z.celek))}${co}. Procento je setina celku:`, latex: `\\frac{${cT(p)}}{100} \\cdot ${cT(z.celek)} = ${cT(pocet)}` });
  } else {
    kroky.push({ popis: `Výseč „${z.kategorie[z.i]}“ má úhel ${$(zn(p))}, a tak je to ${$(`\\frac{${cT(p)}}{360}`)} kruhu. Stejná část připadá na ${z.kategorie[z.i]} z celku ${$(cT(z.celek))}${co}:`, latex: `\\frac{${cT(p)}}{360} \\cdot ${cT(z.celek)} = ${cT(pocet)}` });
  }
  return { kroky, zadaniTex: tx(z.kategorie[z.i]), zaverTex: `${tx(z.kategorie[z.i])}\\quad \\frac{${cT(p)}}{${plny}} \\cdot ${cT(z.celek)} = ${cT(pocet)}`, pocet, podil: p };
}

/** Graf s kategoriemi (sloupcový i spojnicový): čtení hodnoty, rozdíl, kolikrát, součet. */
type GrafKat = Extract<DiagramZadani, { druh: 'sloupcovy' | 'spojnicovy' }>;

function cteniKrok(g: GrafKat, i: number, r = 0): Krok {
  const v = g.rady[r].hodnoty[i];
  const dilek = g.osa[2];
  const co = g.druh === 'sloupcovy' ? `vrcholu sloupce „${g.kategorie[i]}“` : `bodu nad „${g.kategorie[i]}“`;
  return { popis: `Z ${co} jdi vodorovně na svislou osu. Jeden dílek osy je ${$(cT(dilek))}${dilek === 1 ? '' : ', čti pozorně'}: ${g.kategorie[i]} ${$(cT(v))}.` };
}

export function hodnotaPostup(g: GrafKat, i: number, r = 0): ReseniG & { hodnota: number } {
  const v = g.rady[r].hodnoty[i];
  return { kroky: [cteniKrok(g, i, r)], zadaniTex: tx(g.kategorie[i]), zaverTex: `${tx(g.kategorie[i])}\\quad ${cT(v)}`, hodnota: v };
}

export function rozdilPostup(g: GrafKat, i: number, j: number, r = 0): ReseniG & { rozdil: number } {
  const [a, b] = [g.rady[r].hodnoty[i], g.rady[r].hodnoty[j]];
  const d = R6(a - b);
  const casovy = g.druh === 'spojnicovy';
  return {
    kroky: [cteniKrok(g, i, r), cteniKrok(g, j, r), { popis: casovy ? `Změna je pozdější hodnota minus dřívější. ${d > 0 ? 'Vyšla kladná: hodnota vzrostla.' : d < 0 ? 'Vyšla záporná: hodnota klesla.' : 'Hodnota se nezměnila.'}` : 'Rozdíl „o kolik víc“ je větší hodnota minus menší:', latex: `${cT(a)} - ${cT(b)} = ${cT(d)}` }],
    zadaniTex: `${tx(g.kategorie[i])} - ${tx(g.kategorie[j])}`,
    zaverTex: `${cT(a)} - ${cT(b)} = ${cT(d)}`,
    rozdil: d,
  };
}

export function kolikratPostup(g: GrafKat, i: number, j: number, r = 0): ReseniG & { podil: number } {
  const [a, b] = [g.rady[r].hodnoty[i], g.rady[r].hodnoty[j]];
  const k = R6(a / b);
  return {
    kroky: [cteniKrok(g, i, r), cteniKrok(g, j, r), { popis: '„Kolikrát víc“ zjistíš dělením:', latex: `${cT(a)} : ${cT(b)} = ${cT(k)}` }],
    zadaniTex: `${tx(g.kategorie[i])} : ${tx(g.kategorie[j])}`,
    zaverTex: `${cT(a)} : ${cT(b)} = ${cT(k)}`,
    podil: k,
  };
}

export function soucetPostup(g: GrafKat, r = 0): ReseniG & { soucet: number } {
  const h = g.rady[r].hodnoty;
  const s = soucet(h);
  return {
    kroky: [{ popis: `Přečti výšky všech ${g.druh === 'sloupcovy' ? 'sloupců' : 'bodů'}: ${g.kategorie.map((k, i) => `${k} ${$(cT(h[i]))}`).join(', ')}.` }, { popis: 'Sečti je:', latex: `${plus(h)} = ${cT(s)}` }],
    zadaniTex: tx('celkem'),
    zaverTex: `${plus(h)} = ${cT(s)}`,
    soucet: s,
  };
}

/** Spojnicový graf: největší nárůst, nebo pokles mezi sousedními body. */
export function nejvetsiZmenaPostup(g: GrafKat, co: 'narust' | 'pokles', r = 0): ReseniG & { i: number; zmena: number } {
  const h = g.rady[r].hodnoty;
  const z = zmeny(h);
  const i = nejvetsiZmena(h, co);
  const kroky: Krok[] = [
    { popis: `Přečti hodnoty v grafu: ${g.kategorie.map((k, j) => `${k} ${$(cT(h[j]))}`).join(', ')}.` },
    {
      popis: 'Spočítej změnu mezi každými dvěma sousedními body zleva doprava (pozdější minus dřívější). Kladné číslo je nárůst, záporné pokles:',
      latex: `\\begin{aligned} ${z.map((d, j) => `${cT(h[j + 1])} - ${cT(h[j])} &= ${cT(d)}`).join(' \\\\ ')} \\end{aligned}`,
    },
    {
      popis: co === 'narust' ? `Největší kladné číslo je ${$(cT(z[i]))}, mezi ${g.kategorie[i]} a ${g.kategorie[i + 1]}. V grafu je tam čára nejstrmější směrem nahoru.` : `Nejmenší (nejvíc záporné) číslo je ${$(cT(z[i]))}, mezi ${g.kategorie[i]} a ${g.kategorie[i + 1]}. V grafu tam čára nejprudčeji klesá.`,
      diagram: { ...g, zvyraznit: [i, i + 1] },
    },
  ];
  const usek = `${g.kategorie[i]} až ${g.kategorie[i + 1]}`;
  return { kroky, zadaniTex: tx(usek), zaverTex: `${tx(usek)}\\quad ${cT(h[i + 1])} - ${cT(h[i])} = ${cT(z[i])}`, i, zmena: z[i] };
}

/** Bodový graf: kolik bodů leží nad (pod, vpravo, vlevo od) danou hodnotou. */
export function pocetBoduPostup(g: Extract<DiagramZadani, { druh: 'bodovy' }>, osa: 'x' | 'y', znak: '>' | '<', hodnota: number): ReseniG & { pocet: number; indexy: number[] } {
  const k = osa === 'x' ? 0 : 1;
  const indexy = g.body.map((b, i) => [b, i] as const).filter(([b]) => (znak === '>' ? b[k] > hodnota : b[k] < hodnota)).map(([, i]) => i);
  const kde = osa === 'y' ? (znak === '>' ? 'nad' : 'pod') : znak === '>' ? 'vpravo od' : 'vlevo od';
  const popisOsy = osa === 'y' ? g.popisY : g.popisX;
  const kroky: Krok[] = [
    {
      popis: `Na ${osa === 'y' ? 'svislé' : 'vodorovné'} ose „${popisOsy}“ najdi ${$(cT(hodnota))} a veď tudy ${osa === 'y' ? 'vodorovnou' : 'svislou'} čáru. Spočítej body, které leží ${kde} ní. Každý bod je jeden záznam (jedna dvojice hodnot).`,
      diagram: { ...g, vodorovna: osa === 'y' ? hodnota : undefined, svisla: osa === 'x' ? hodnota : undefined, zvyraznit: indexy },
    },
  ];
  return { kroky, zadaniTex: tx(`${kde} ${cX(hodnota)}`), zaverTex: `${tx('počet bodů')}\\quad ${indexy.length}`, pocet: indexy.length, indexy };
}

const ZAV_INDEX: Record<Zavislost, number> = { kladna: 0, zaporna: 1, zadna: 2 };

/** Bodový graf: druh závislosti (rozhodne korelace; graf s nejasnou závislostí vyhodí chybu). texty: kladná a záporná závislost slovy. */
export function zavislostPostup(g: Extract<DiagramZadani, { druh: 'bodovy' }>, texty: [string, string] = ['čím větší x, tím větší y', 'čím větší x, tím menší y']): ReseniG & { druh: Zavislost; moznosti: string[]; spravne: number } {
  const d = druhZavislosti(g.body);
  if (!d) throw new ChybaG('Závislost v grafu není zřetelná.');
  const moznosti = [texty[0], texty[1], 'žádná závislost'];
  const t = primkaTrendu(g.body);
  const [x0, x1] = [g.osaX[0], g.osaX[1]];
  const trend: [number, number, number, number] = [x0, R6(t.k * x0 + t.q), x1, R6(t.k * x1 + t.q)];
  const kroky: Krok[] = [
    { popis: 'Projdi graf zleva doprava: tak roste první veličina na vodorovné ose. Sleduj, kam se přitom posouvá „mrak“ bodů.' },
    d === 'zadna'
      ? { popis: 'Body jsou rozházené bez pořádku: vpravo jsou vysoko i nízko stejně jako vlevo. Mezi veličinami žádná závislost není vidět.', diagram: g }
      : {
          popis: d === 'kladna' ? 'Body stoupají zleva dole doprava nahoru. Čím větší je první veličina, tím většinou větší je i druhá. Neplatí to pro každou dvojici bodů, ale pro většinu ano.' : 'Body klesají zleva nahoře doprava dolů. Čím větší je první veličina, tím většinou menší je druhá.',
          diagram: { ...g, trend },
        },
  ];
  return { kroky, zadaniTex: tx('závislost'), zaverTex: `${tx(moznosti[ZAV_INDEX[d]])}`, druh: d, moznosti, spravne: ZAV_INDEX[d] };
}

/** Vennův diagram dvou množin: oblasti od průniku ven. */
export function venn2Postup(z: { mnoziny: [string, string]; univerzum: string; celkem: number; a: number; b: number; ab?: number; mimo?: number }): ReseniG & { oblasti: number[] } {
  const [A, B] = z.mnoziny;
  const kroky: Krok[] = [];
  let ab = z.ab;
  if (ab === undefined) {
    if (z.mimo === undefined) throw new ChybaG('Zadej průnik, nebo kolik prvků nepatří do žádné množiny.');
    const aspon = z.celkem - z.mimo;
    ab = z.a + z.b - aspon;
    kroky.push({ popis: `Do aspoň jedné skupiny patří všichni kromě těch, kdo nejsou v žádné:`, latex: `${cT(z.celkem)} - ${cT(z.mimo)} = ${cT(aspon)}` });
    kroky.push({ popis: `Když sečteš počty ve skupinách „${A}“ a „${B}“, ty, kdo jsou v obou, započítáš dvakrát. O kolik je součet větší než ${$(cT(aspon))}, tolik jich je v obou:`, latex: `${cT(z.a)} + ${cT(z.b)} - ${cT(aspon)} = ${cT(ab)}` });
  } else {
    kroky.push({ popis: `Začni uprostřed. Do obou skupin („${A}“ i „${B}“) patří ${$(cT(ab))}. Toto číslo napiš do části, kde se kruhy překrývají (průnik).` });
  }
  const o = oblasti2({ celkem: z.celkem, a: z.a, b: z.b, ab });
  kroky.push({ popis: `Kruh „${A}“ má dohromady ${$(cT(z.a))}, z toho ${$(cT(ab))} je v průniku. Jen „${A}“:`, latex: `${cT(z.a)} - ${cT(ab)} = ${cT(o[0])}` });
  kroky.push({ popis: `Stejně pro kruh „${B}“. Jen „${B}“:`, latex: `${cT(z.b)} - ${cT(ab)} = ${cT(o[1])}` });
  kroky.push({ popis: 'Mimo oba kruhy jsou ti, kdo zbyli z celku:', latex: `${cT(z.celkem)} - (${cT(o[0])} + ${cT(o[1])} + ${cT(ab)}) = ${cT(o[3])}` });
  kroky.push({ popis: 'Hotový Vennův diagram. Kontrola: všechny čtyři oblasti dají celek.', latex: `${plus(o)} = ${cT(z.celkem)}`, diagram: { druh: 'venn', mnoziny: [A, B], oblasti: o, univerzum: z.univerzum } });
  return { kroky, zadaniTex: tx('Vennův diagram'), zaverTex: `${plus(o)} = ${cT(z.celkem)}`, oblasti: o };
}

/** Vennův diagram tří množin: od trojného průniku přes průniky dvojic k „jen jedné“ a nakonec mimo. */
export function venn3Postup(z: { mnoziny: [string, string, string]; univerzum: string } & Venn3): ReseniG & { oblasti: number[] } {
  const [A, B, C] = z.mnoziny;
  const o = oblasti3(z);
  const vKruzich = soucet(o.slice(0, 7));
  const kroky: Krok[] = [
    { popis: `Začni úplně uprostřed: do všech tří skupin („${A}“, „${B}“ i „${C}“) patří ${$(cT(z.abc))}.` },
    { popis: `Průniky dvojic obsahují i ty uprostřed. Odečti je. Jen „${A}“ a „${B}“ (bez „${C}“):`, latex: `${cT(z.ab)} - ${cT(z.abc)} = ${cT(o[3])}` },
    { popis: `Jen „${A}“ a „${C}“ (bez „${B}“):`, latex: `${cT(z.ac)} - ${cT(z.abc)} = ${cT(o[4])}` },
    { popis: `Jen „${B}“ a „${C}“ (bez „${A}“):`, latex: `${cT(z.bc)} - ${cT(z.abc)} = ${cT(o[5])}` },
    { popis: `Celý kruh „${A}“ obsahuje část „jen ${A}“, dvě části s jednou další skupinou a střed. Odečti je. Jen „${A}“:`, latex: `${cT(z.a)} - (${cT(o[3])} + ${cT(o[4])} + ${cT(z.abc)}) = ${cT(o[0])}` },
    { popis: `Stejně jen „${B}“:`, latex: `${cT(z.b)} - (${cT(o[3])} + ${cT(o[5])} + ${cT(z.abc)}) = ${cT(o[1])}` },
    { popis: `A jen „${C}“:`, latex: `${cT(z.c)} - (${cT(o[4])} + ${cT(o[5])} + ${cT(z.abc)}) = ${cT(o[2])}` },
    { popis: `Sečti všechna čísla v kruzích: ${$(`${plus(o.slice(0, 7))} = ${cT(vKruzich)}`)}. Mimo kruhy je zbytek do celku:`, latex: `${cT(z.celkem)} - ${cT(vKruzich)} = ${cT(o[7])}` },
    { popis: 'Hotový diagram. Všech osm částí dohromady dá celek.', diagram: { druh: 'venn', mnoziny: [A, B, C], oblasti: o, univerzum: z.univerzum } },
  ];
  return { kroky, zadaniTex: tx('Vennův diagram'), zaverTex: `${plus(o)} = ${cT(z.celkem)}`, oblasti: o };
}

/** Čtení z hotového Vennova diagramu: součet vybraných oblastí. */
export function vennCteniPostup(d: Extract<DiagramZadani, { druh: 'venn' }>, oblasti: number[], otazka: string): ReseniG & { pocet: number } {
  const n = d.oblasti.map((x) => x ?? 0);
  const nazvy = oblastiVenn(d.mnoziny);
  const vysl = soucet(oblasti.map((i) => n[i]));
  const kroky: Krok[] = [
    {
      popis: oblasti.length === 1 ? `${velke(otazka)} je jedna část diagramu: „${nazvy[oblasti[0]]}“. Přečti číslo v ní.` : `${velke(otazka)} jsou části: ${oblasti.map((i) => `„${nazvy[i]}“ (${$(cT(n[i]))})`).join(', ')}. Sečti je.`,
      latex: oblasti.length > 1 ? `${plus(oblasti.map((i) => n[i]))} = ${cT(vysl)}` : undefined,
      diagram: { ...d, zvyraznit: oblasti },
    },
  ];
  return { kroky, zadaniTex: tx(otazka), zaverTex: oblasti.length > 1 ? `${plus(oblasti.map((i) => n[i]))} = ${cT(vysl)}` : `${tx(nazvy[oblasti[0]])}\\quad ${cT(vysl)}`, pocet: vysl };
}

// ---------------------------------------------------------------------------
// Volba vhodného grafu

export type DruhGrafu = 'sloupcovy' | 'kruhovy' | 'spojnicovy' | 'bodovy' | 'venn';
export const NAZVY_GRAFU: Record<DruhGrafu, string> = {
  sloupcovy: 'sloupcový diagram',
  kruhovy: 'kruhový diagram',
  spojnicovy: 'spojnicový graf',
  bodovy: 'bodový graf',
  venn: 'Vennův diagram',
};
export const PROC_GRAF: Record<DruhGrafu, string> = {
  sloupcovy: 'Porovnáváš velikost několika samostatných kategorií. Výšky sloupců se porovnávají nejlépe.',
  kruhovy: 'Data tvoří celek (100 %) a zajímá tě, jakou část celku tvoří každá kategorie.',
  spojnicovy: 'Hodnoty jdou v čase za sebou a zajímá tě, jak se měnily. Čára ukáže nárůst i pokles.',
  bodovy: 'U každého jedince máš dvě čísla a zajímá tě, jestli spolu souvisejí.',
  venn: 'Prvky patří do skupin, které se překrývají: někdo může být ve dvou skupinách zároveň.',
};

export function volbaGrafuPostup(situace: string, druh: DruhGrafu): ReseniG {
  const jine: Record<DruhGrafu, string> = {
    sloupcovy: 'Kruhový diagram by se hodil jen pro části jednoho celku, spojnicový graf jen pro data v čase.',
    kruhovy: 'Sloupce by sice ukázaly velikosti, ale ne to, jakou část celku každá kategorie tvoří.',
    spojnicovy: 'Kruhový diagram neukazuje, jak šly údaje za sebou (ČŠI). Sloupce se dají použít taky, čára ale změny ukáže nejlépe.',
    bodovy: 'Sloupcový ani kruhový diagram dvojice hodnot nezobrazí.',
    venn: 'V ostatních diagramech by se ti, kdo patří do dvou skupin, započítali dvakrát.',
  };
  return {
    kroky: [{ popis: `Situace: ${situace} ${PROC_GRAF[druh]}` }, { popis: jine[druh] }],
    zadaniTex: tx('vhodný graf'),
    zaverTex: tx(velke(NAZVY_GRAFU[druh])),
  };
}

// ---------------------------------------------------------------------------
// Řešené příklady ve výkladu (ResenyPriklad)

export type ZadaniG =
  | { typ: 'tabulka'; znak: string; data?: string[]; kategorie?: string[]; cetnosti?: number[]; procenta?: boolean; uhly?: boolean; diagram?: 'sloupcovy' | 'kruhovy' | 'oba' }
  | { typ: 'uhel'; kategorie: string[]; hodnoty: number[]; i: number; procenta?: boolean }
  | { typ: 'zKruhu'; kategorie: string[]; hodnoty: (number | null)[]; jednotky: 'procenta' | 'uhly'; celek: number; i: number; coCelek?: string }
  | { typ: 'hodnota' | 'rozdil' | 'kolikrat' | 'soucet'; graf: NazevDiagramu | GrafKat; i?: number; j?: number }
  | { typ: 'zmena'; graf: NazevDiagramu | GrafKat; co: 'narust' | 'pokles' }
  | { typ: 'pocetBodu'; graf: NazevDiagramu | Extract<DiagramZadani, { druh: 'bodovy' }>; osa: 'x' | 'y'; znak: '>' | '<'; hodnota: number }
  | { typ: 'zavislost'; graf: NazevDiagramu | Extract<DiagramZadani, { druh: 'bodovy' }>; texty?: [string, string] }
  | { typ: 'venn2'; mnoziny: [string, string]; univerzum: string; celkem: number; a: number; b: number; ab?: number; mimo?: number }
  | ({ typ: 'venn3'; mnoziny: [string, string, string]; univerzum: string } & Venn3)
  | { typ: 'vennCteni'; mnoziny: string[]; oblasti: number[]; univerzum: string; ktere: number[]; otazka: string }
  | { typ: 'volba'; situace: string; druh: DruhGrafu };

const graf = <T extends DiagramZadani>(g: NazevDiagramu | T): T => (typeof g === 'string' ? (DIAGRAMY[g] as unknown as T) : g);

/** Řešený příklad: postup, titulek (liché položky LaTeX) a diagram, který patří k zadání. */
export function resG(z: ZadaniG): { r: ReseniG; titulek: string[]; diagram?: DiagramZadani } {
  if (z.typ === 'tabulka') {
    const k = z.data ? cetnosti(z.data, z.kategorie) : { kategorie: z.kategorie!, cetnosti: z.cetnosti! };
    const r = tabulkaPostup(z.znak, k.kategorie, k.cetnosti, { data: z.data, procenta: z.procenta, uhly: z.uhly, diagram: z.diagram });
    return { r, titulek: [`tabulka četností${z.uhly ? ' a úhly výsečí' : z.procenta ? ' a relativní četnosti' : ''}`] };
  }
  if (z.typ === 'uhel') return { r: uhelPostup(z.kategorie, z.hodnoty, z.i, { procenta: z.procenta }), titulek: [`úhel výseče „${z.kategorie[z.i]}“`] };
  if (z.typ === 'zKruhu') {
    const r = zKruhuPostup(z);
    return { r, titulek: [`kolik je „${z.kategorie[z.i]}“`], diagram: { druh: 'kruhovy', kategorie: z.kategorie, hodnoty: z.hodnoty.map((h) => h ?? 0), popisky: z.jednotky === 'procenta' ? 'procenta' : 'uhly', skryt: z.hodnoty.map((h, i) => (h === null ? i : -1)).filter((i) => i >= 0) } };
  }
  if (z.typ === 'hodnota' || z.typ === 'rozdil' || z.typ === 'kolikrat' || z.typ === 'soucet') {
    const g = graf<GrafKat>(z.graf);
    const i = z.i ?? 0;
    const j = z.j ?? 1;
    const r = z.typ === 'hodnota' ? hodnotaPostup(g, i) : z.typ === 'rozdil' ? rozdilPostup(g, i, j) : z.typ === 'kolikrat' ? kolikratPostup(g, i, j) : soucetPostup(g);
    const titulek = z.typ === 'hodnota' ? `hodnota „${g.kategorie[i]}“` : z.typ === 'rozdil' ? (g.druh === 'spojnicovy' ? `změna od ${g.kategorie[j]} do ${g.kategorie[i]}` : `o kolik víc „${g.kategorie[i]}“ než „${g.kategorie[j]}“`) : z.typ === 'kolikrat' ? `kolikrát víc „${g.kategorie[i]}“ než „${g.kategorie[j]}“` : 'součet všech hodnot';
    return { r, titulek: [titulek], diagram: g };
  }
  if (z.typ === 'zmena') {
    const g = graf<GrafKat>(z.graf);
    return { r: nejvetsiZmenaPostup(g, z.co), titulek: [z.co === 'narust' ? 'kdy hodnota nejvíc vzrostla' : 'kdy hodnota nejvíc klesla'], diagram: g };
  }
  if (z.typ === 'pocetBodu') {
    const g = graf<Extract<DiagramZadani, { druh: 'bodovy' }>>(z.graf);
    return { r: pocetBoduPostup(g, z.osa, z.znak, z.hodnota), titulek: [`kolik bodů leží ${z.osa === 'y' ? (z.znak === '>' ? 'nad' : 'pod') : z.znak === '>' ? 'vpravo od' : 'vlevo od'} ${cX(z.hodnota)}`], diagram: g };
  }
  if (z.typ === 'zavislost') {
    const g = graf<Extract<DiagramZadani, { druh: 'bodovy' }>>(z.graf);
    return { r: zavislostPostup(g, z.texty), titulek: ['jaká je závislost'], diagram: g };
  }
  if (z.typ === 'venn2') return { r: venn2Postup(z), titulek: ['Vennův diagram dvou množin'] };
  if (z.typ === 'venn3') return { r: venn3Postup(z), titulek: ['Vennův diagram tří množin'] };
  if (z.typ === 'vennCteni') {
    const d: Extract<DiagramZadani, { druh: 'venn' }> = { druh: 'venn', mnoziny: z.mnoziny, oblasti: z.oblasti, univerzum: z.univerzum };
    return { r: vennCteniPostup(d, z.ktere, z.otazka), titulek: [z.otazka], diagram: d };
  }
  if (z.typ === 'volba') return { r: volbaGrafuPostup(z.situace, z.druh), titulek: ['který graf se hodí'] };
  throw new ChybaG('Neznámý typ příkladu.');
}
