// Lineární funkce, přímá úměrnost jako lineární funkce (téma 2.58): čtení předpisu y = kx + q,
// hodnota funkce a tabulka hodnot, graf ze dvou bodů, směrnice a absolutní člen (rostoucí, klesající,
// konstantní), průsečíky grafu s osami, leží bod na grafu?, pro které x má funkce danou hodnotu,
// předpis ze dvou bodů (rozdílem i soustavou rovnic), předpis po částech lineární funkce z grafu,
// průsečík grafů dvou funkcí, rozpoznání lineární funkce a přímé úměrnosti z předpisu a z tabulky;
// kontrola odpovědí (předpis, bod). Rovnice se řeší stejnou knihovnou jako v tématu 2.52 a soustava
// stejnou knihovnou jako v tématu 2.55, takže se postupy nerozejdou.
//
// Pojmy, postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-019 „Řeší reálné problémy pomocí funkcí.“, Na začátku: „Rozpozná
//     závislost mezi dvěma veličinami.“, „Vyčte z tabulky nebo grafu závislosti požadované informace.“;
//     Na cestě: „Sestaví tabulku vyjadřující vztah závislosti dvou veličin podle daného předpisu.“,
//     „Přiřadí tabulku funkčních hodnot k příslušnému grafu funkce a naopak.“, „Zobrazí lineární funkci
//     graficky a určí průsečíky grafu s osou x a y.“; Splněno: „Určí předpis po částech lineární
//     funkce znázorněné grafem …“, „Rozpozná lineární funkci z textu, z grafu a z předpisu.“,
//     „Využívá znalosti o funkcích k řešení reálných problémů.“;
//   - ČVUT FEL, Přípravný kurz (Funkce a jejich grafy, 2.2): „Lineární funkce je funkce daná
//     předpisem: y = kx + q, k, q ∈ R, Df = R. Grafem je přímka“; k > 0 rostoucí, k < 0 klesající,
//     k = 0 konstantní (graf rovnoběžný s osou x, protíná osu y v q);
//   - LF UK Hradec Králové, Základní funkce – výklad, Definice 1.2: „Lineární funkce je každá funkce
//     na množině R, která je dána předpisem y = a · x + b, kde a, b ∈ R. Speciálně když a = 0, pak
//     y = b a tuto funkci nazýváme konstantní funkce. Když b = 0, pak y = a · x a lineární funkci pak
//     nazýváme přímá úměrnost.“; graf přímé úměrnosti prochází počátkem; „Ke konstrukci grafu obecné
//     lineární funkce stačí dva různé body.“; průsečíky s osami dosazením x = 0 a y = 0 (y = 2x − 1:
//     body [0; −1] a [0,5; 0]);
//   - V. Moravcová, MFF UK, Přehled funkcí: lineární funkce y = ax + b, D = R, graf přímka, „pro a > 0
//     rostoucí, pro a < 0 klesající“, „je-li b = 0, jde o tzv. přímou úměrnost“; konstantní funkce
//     „lze definovat jako speciální případ lineární funkce“ (některé texty ji počítají zvlášť);
//   - Wikipedie, Lineární funkce (podle P. Čermák, Odmaturuj! z matematiky, Didaktis): y = ax + b,
//     a = 0 konstantní, b = 0 přímá úměrnost, graf prochází bodem [0; b];
//   - Math4Teacher, VŠB-TU Ostrava (sada PřF UP Olomouc), Procvičování – lineární funkce: f(x) = 3x − 15
//     má průsečík s osou x v x = 5; graf procházející body A[2; 3], B[−1; 6] je y = −x + 5;
//     y = −4/3 x + 4 protíná osu x v [3; 0]; f(x) = −4x + 3 má hodnotu −9 pro x = 3; f(x) = kx + 3
//     a f(6) = 15 dává k = 2; na grafu y = −5x + 4 leží 3 z bodů [1; −1], [−2; −14], [3; −11],
//     [−4; 24]; f(2) = 4, f(1) = 0 → průsečík s osou y [0; −4]; f(x) = 2x + 1 a g(x) = x + 5 se
//     protínají v [4; 9];
//   - VŠB-TU Ostrava, Matematika s radostí: Lineární funkce zadána dvěma body (f(1) = −1, f(−1) = 3);
//     test Lineární funkce – základní vlastnosti a slovní úlohy (nádrž: 6 l a 1 l za 3 s, zboží za
//     15 Kč nebo o 2 Kč levněji s poštovným 125 Kč, rovnoběžné grafy mají stejné číslo u x);
//   - ČŠI, Úlohy pro rozvoj matematické gramotnosti (misky, pohárky, květináče): „zkoumání vztahu
//     mezi koeficientem lineárního členu a růstem (resp. klesáním) funkce, zkoumání významu
//     absolutního členu“; misky 7 cm, pět misek 9 cm → jedna miska přidá 0,5 cm.
// Výsledky testy porovnávají s příklady ze zdrojů (linearni-funkce.test.ts).

import { precti, zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, prectiVyraz, promenne, texV, type Hodnoty, type UzelV } from './vyrazy.ts';
import { ChybaM, mnUzel, mnZUzlu, normuj, upravPostup, type Mn } from './mnohocleny.ts';
import { maDesetinna, maZlomky, qZ, resRovnici, stranaPoDosazeni, texCislo } from './rovnice.ts';
import { prectiDvojici, prectiSoustavu, resSoustavu } from './soustavy.ts';
import type { ReseniZobrazeni } from './priklad.ts';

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
const jeCele = (a: Zlomek) => zkrat(a).j === 1;
const num = (a: Zlomek) => a.c / a.j;
/** Konečné desetinné číslo (jmenovatel jen s dvojkami a pětkami)? */
export function konecne(a: Zlomek): boolean {
  let j = zkrat(a).j;
  while (j % 2 === 0) j /= 2;
  while (j % 5 === 0) j /= 5;
  return j === 1;
}
/** Číslo v LaTeXu; u funkce s desetinnými čísly desetinně, když to jde. */
export const tc = (a: Zlomek, des = false) => texCislo(zkrat(a), des && konecne(a));
/** Záporné číslo v závorce (za znaménkem operace). */
const tcZ = (a: Zlomek, des = false) => (a.c < 0 ? `(${tc(a, des)})` : tc(a, des));
/** Číslo jako text, který jde znovu přečíst: „-3“, „5/2“, „2.5“. */
export function textCisla(a: Zlomek, des = false): string {
  const x = zkrat(a);
  if (x.j === 1) return String(x.c);
  if (des && konecne(x)) return String(Math.round((x.c / x.j) * 1e6) / 1e6);
  return `${x.c}/${x.j}`;
}

// ---------------------------------------------------------------------------
// Předpis

export class ChybaLF extends ChybaV {}

/** Lineární funkce y = kx + q. */
export interface LF {
  k: Zlomek;
  q: Zlomek;
  /** nezávisle proměnná (x, t, n …) */
  x: string;
  /** závisle proměnná (y, V, c …) */
  y: string;
  /** v zadání byla desetinná čísla (a žádné zlomky): výsledky desetinně */
  des: boolean;
  /** pravá strana tak, jak byla zadaná (do ní se dosazuje) */
  u: UzelV;
}

/** Pravá strana kx + q jako text, který jde přečíst (desetinně, když to jde a des). */
export function textKQ(k: Zlomek, q: Zlomek, x = 'x', des = false): string {
  const cast: string[] = [];
  if (!nula(k)) {
    const a = zkrat(k);
    const abs = z(Math.abs(a.c), a.j);
    let t: string;
    if (abs.c === 1 && abs.j === 1) t = x;
    else if (abs.j === 1 || (des && konecne(abs))) t = `${textCisla(abs, des)}${x}`;
    else t = `${abs.c}${x}/${abs.j}`;
    cast.push(a.c < 0 ? `-${t}` : t);
  }
  if (!nula(q) || !cast.length) {
    const b = zkrat(q);
    const t = textCisla(z(Math.abs(b.c), b.j), des);
    cast.push(cast.length ? (b.c < 0 ? ` - ${t}` : ` + ${t}`) : b.c < 0 ? `-${t}` : t);
  }
  return cast.join('');
}

/** Pravá strana kx + q v LaTeXu: „-\frac{4}{3}x + 4“, „1{,}8x + 32“, „-x“, „5“. */
export function texKQ(k: Zlomek, q: Zlomek, x = 'x', des = false): string {
  if (des && konecne(k) && konecne(q)) return texV(prectiVyraz(textKQ(k, q, x, true).replace(/\./g, ',')));
  const m: Mn = normuj([
    { k: zkrat(k), e: { [x]: 1 } },
    { k: zkrat(q), e: {} },
  ]);
  return m.length ? texV(mnUzel(m)) : '0';
}

/** Pravá strana kx + q jako výraz (do něj se dosazuje). */
export function uzelKQ(k: Zlomek, q: Zlomek, x = 'x', des = false): UzelV {
  if (des && konecne(k) && konecne(q)) return prectiVyraz(textKQ(k, q, x, true).replace(/\./g, ','));
  const m: Mn = normuj([
    { k: zkrat(k), e: { [x]: 1 } },
    { k: zkrat(q), e: {} },
  ]);
  return m.length ? mnUzel(m) : prectiVyraz('0');
}

/** Funkce z čísel k a q. */
export function lf(k: Zlomek | number, q: Zlomek | number, volby: { x?: string; y?: string; des?: boolean } = {}): LF {
  const kk = typeof k === 'number' ? zl(k) : zkrat(k);
  const qq = typeof q === 'number' ? zl(q) : zkrat(q);
  const x = volby.x ?? 'x';
  const des = volby.des ?? false;
  return { k: kk, q: qq, x, y: volby.y ?? 'y', des, u: uzelKQ(kk, qq, x, des) };
}

export const texPravaLF = (f: LF) => texKQ(f.k, f.q, f.x, f.des);
export const texLF = (f: LF) => `${f.y} = ${texKQ(f.k, f.q, f.x, f.des)}`;
export const textLF = (f: LF) => `${f.y} = ${textKQ(f.k, f.q, f.x, f.des)}`;
/** Předpis tak, jak byl zadaný: „y = 3 - 2x“. */
export const texZadaniLF = (f: LF) => `${f.y} = ${texV(f.u)}`;

/** Odstraní levou stranu předpisu: „y =“, „f(x) =“, „f: y =“, „V =“. Vrátí jméno y a x (z f(x)). */
function rozdelPredpis(s0: string): { y?: string; x?: string; prava: string } {
  const s = s0.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  let m = s.match(/^[a-zA-Z]\s*:\s*([a-zA-Z])\s*=(.*)$/);
  if (m) return { y: m[1], prava: m[2] };
  m = s.match(/^[a-zA-Z]\s*\(\s*([a-z])\s*\)\s*=(.*)$/);
  if (m) return { x: m[1], prava: m[2] };
  m = s.match(/^([a-zA-Z])\s*=(.*)$/);
  if (m) return { y: m[1], prava: m[2] };
  if (s.includes('=')) throw new ChybaLF('Předpis piš jako y = 2x - 3 (vlevo jen y), nebo jen pravou stranu 2x - 3.');
  return { prava: s };
}

/** Pravá strana předpisu jako mnohočlen (bez dělení proměnnou). */
function mnPravy(u: UzelV): Mn {
  try {
    return mnZUzlu(u);
  } catch (e) {
    if (e instanceof ChybaM) throw new ChybaLF('Proměnná je ve jmenovateli, a tak to není lineární funkce. Třeba y = 12/x je nepřímá úměrnost (téma 2.59).');
    throw e;
  }
}

function prectiPravou(prava: string): UzelV {
  if (!prava.trim()) throw new ChybaLF('Napiš předpis funkce, třeba y = 2x - 3.');
  try {
    return prectiVyraz(prava, { maxMocnitel: 3 });
  } catch (e) {
    if (e instanceof ChybaV && /nejde jednočlenem|ve jmenovateli/.test(e.message)) throw new ChybaLF('Proměnná je ve jmenovateli, a tak to není lineární funkce. Třeba y = 12/x je nepřímá úměrnost (téma 2.59).');
    throw e;
  }
}

/**
 * Přečte předpis lineární funkce: „y = 2x - 3“, „f(x) = -x/2 + 1“, „3 - 2x“, „V = 6 + t/3“, „y = 5“.
 * Nezávisle proměnná je jedno malé písmeno; po úpravě smí být nejvýš v první mocnině.
 */
export function prectiPredpis(s: string, volby: { x?: string; y?: string } = {}): LF {
  const d = rozdelPredpis(s);
  const u = prectiPravou(d.prava);
  const pr = promenne(u);
  if (pr.length > 1) throw new ChybaLF(`V předpisu má být jedna proměnná, tady jsou ${pr.join(', ')}.`);
  const x = pr[0] ?? d.x ?? volby.x ?? 'x';
  const y = d.y ?? volby.y ?? 'y';
  if (y === x) throw new ChybaLF(`Vlevo i vpravo je ${x}. Piš třeba y = 2x - 3.`);
  const m = mnPravy(u);
  if (m.some((c) => (c.e[x] ?? 0) > 1)) throw new ChybaLF(`To není lineární funkce: po úpravě v předpisu zůstane ${x}^2 nebo vyšší mocnina. Funkce y = ax² je kvadratická (téma 2.59).`);
  const k = m.find((c) => c.e[x] === 1)?.k ?? zl(0);
  const q = m.find((c) => !Object.keys(c.e).length)?.k ?? zl(0);
  const des = maDesetinna(u) && !maZlomky(u);
  return { k: zkrat(k), q: zkrat(q), x, y, des, u };
}

export function nahledPredpis(s: string): string | null {
  try {
    const f = prectiPredpis(s);
    return texZadaniLF(f);
  } catch {
    return null;
  }
}

/** Druh funkce podle předpisu (rozpozná i funkce, které lineární nejsou). */
export type DruhFunkce = 'prima' | 'linearni' | 'konstantni' | 'kvadraticka' | 'neprima' | 'jina';
export const NAZVY_DRUHU: Record<DruhFunkce, string> = {
  prima: 'přímá úměrnost',
  linearni: 'lineární funkce, ale ne přímá úměrnost',
  konstantni: 'konstantní funkce',
  kvadraticka: 'není lineární (kvadratická funkce)',
  neprima: 'není lineární (nepřímá úměrnost)',
  jina: 'není lineární',
};

export function druhLF(f: LF): 'prima' | 'linearni' | 'konstantni' {
  if (nula(f.k)) return 'konstantni';
  return nula(f.q) ? 'prima' : 'linearni';
}

// ---------------------------------------------------------------------------
// Graf

export interface CaraG {
  /** y = kx + q, nebo svislá přímka x = svisla */
  k: number;
  q: number;
  /** úsečka od x do x (po částech lineární funkce); bez nich celá přímka */
  od?: number;
  do?: number;
  /** popis v legendě (LaTeX) */
  tex?: string;
  /** jméno u přímky v grafu (a, b, c) */
  jmeno?: string;
  barva?: number;
  carkovana?: boolean;
}
export interface BodG {
  x: number;
  y: number;
  /** jméno bodu: „A“, „P_x“ */
  jmeno?: string;
  barva?: number;
  /** jen kolečko bez výplně (zkoušený bod) */
  duty?: boolean;
  /** prázdný kroužek v barvě čáry: krajní bod, který ke grafu nepatří (schodovitá funkce, téma 2.57) */
  prazdny?: boolean;
  /** kde má být jméno bodu (výchozí vpravo nahoře, u pravého okraje vlevo) */
  popisek?: 'vlevo' | 'vpravo' | 'vlevoDole' | 'vpravoDole';
}
export interface GrafFunkceZadani {
  /** rozsah os v jednotkách os */
  x: [number, number];
  y: [number, number];
  /** vzdálenost čar mřížky (výchozí 1) */
  krokX?: number;
  krokY?: number;
  /** jména os, např. „x“, „t (h)“ */
  popisX?: string;
  popisY?: string;
  cary: CaraG[];
  body?: BodG[];
  /** schod: z bodu [x; y] o dx doprava a o dy nahoru (dolů), ukazuje k */
  schod?: { x: number; y: number; dx: number; dy: number };
  /** legenda s předpisy (výchozí ano, když mají čáry tex) */
  legenda?: boolean;
  /** lomené čáry a křivky zadané body (téma 2.57: graf závislosti, nelineární funkce, útvar, který není grafem funkce) */
  krivky?: KrivkaG[];
  /** čárkované pomocné úsečky [x1, y1, x2, y2]: cesta od osy ke grafu a zpět při čtení z grafu, svislá přímka */
  pomocne?: [number, number, number, number][];
}

/** Lomená čára nebo křivka (hustě zvolené body) v grafu. */
export interface KrivkaG {
  body: [number, number][];
  barva?: number;
  /** jméno u čáry (a, b, c) */
  jmeno?: string;
  /** popis v legendě (LaTeX) */
  tex?: string;
  carkovana?: boolean;
  /** popis pro čtečku obrazovky, např. „kružnice se středem [0; 0] a poloměrem 3“ */
  popis?: string;
}

/** Pěkný krok mřížky: 1, 2, 5, 10, 20, 50 … aspoň x. */
function peknyKrok(x: number): number {
  const r = 10 ** Math.floor(Math.log10(x));
  for (const m of [1, 2, 5, 10]) if (m * r >= x - 1e-9) return m * r;
  return 10 * r;
}

/** Rozsah jedné osy: malá čísla po jedné (aspoň 8 dílků), velká s krokem 2, 5, 10, 20 … */
function rozsahOsy(v: number[], odNuly = false): { od: number; do: number; krok: number } {
  const lo = Math.min(0, ...v);
  const hi = Math.max(0, ...v);
  if (odNuly && lo >= 0 && hi <= 14) return { od: 0, do: Math.max(Math.ceil(hi) + 1, 5), krok: 1 };
  if (hi - lo <= 14) {
    let od = Math.floor(lo) - 1;
    let doo = Math.ceil(hi) + 1;
    while (doo - od < 8) {
      if (-od <= doo) od--;
      else doo++;
    }
    return { od, do: doo, krok: 1 };
  }
  const krok = peknyKrok((hi - lo) / 8);
  const od = lo < 0 ? Math.floor(lo / krok) * krok - krok : 0;
  const doo = Math.ceil(hi / krok) * krok + krok;
  return { od, do: doo, krok };
}

/** Rozsah a mřížka grafu pro dané body (velká čísla s větším krokem). */
export function rozsahKrok(body: [number, number][]): Pick<GrafFunkceZadani, 'x' | 'y' | 'krokX' | 'krokY'> {
  const velka = (i: 0 | 1) => body.some((b) => Math.abs(b[i]) > 14);
  const X = rozsahOsy(body.map((b) => b[0]), velka(1));
  const Y = rozsahOsy(body.map((b) => b[1]), velka(0));
  return { x: [X.od, X.do], y: [Y.od, Y.do], krokX: X.krok, krokY: Y.krok };
}

/** Dvě x pro tabulku a graf: celé y blízko počátku, nejlépe x = 0 a další aspoň o 2 dál. */
export function dvaBodyGrafu(f: LF): [Zlomek, Zlomek][] {
  const kand = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 8, -8, 10, -10];
  const y = (x: number) => plus(krat(f.k, zl(x)), f.q);
  const cele = kand.filter((x) => jeCele(y(x)) && Math.abs(num(y(x))) <= 12);
  let xs: number[];
  if (cele.length >= 2) {
    const prvni = cele[0];
    const druhy = cele.find((x) => Math.abs(x - prvni) >= 2 && Math.abs(num(y(x))) <= 9) ?? cele.find((x) => x !== prvni)!;
    xs = [prvni, druhy].sort((a, b) => a - b);
  } else xs = [0, 2];
  return xs.map((x) => [zl(x), y(x)]);
}

const BARVY = 3;

/** Graf jedné nebo více funkcí s body; rozsah podle bodů. */
export function grafFunkci(fs: LF[], body: BodG[] = [], volby: { jmena?: string[]; legenda?: boolean } = {}): GrafFunkceZadani {
  const vse: [number, number][] = body.map((b) => [b.x, b.y]);
  const velka = vse.some(([a, b]) => Math.abs(a) > 14 || Math.abs(b) > 14);
  for (const f of fs) {
    if (!velka) for (const [bx, by] of dvaBodyGrafu(f)) vse.push([num(bx), num(by)]);
    vse.push([0, num(f.q)]);
  }
  const r = rozsahKrok(velka ? vse : vse.filter(([a, b]) => Math.abs(a) <= 14 && Math.abs(b) <= 14));
  return {
    ...r,
    popisX: fs[0]?.x ?? 'x',
    popisY: fs[0]?.y ?? 'y',
    cary: fs.map((f, i) => ({ k: num(f.k), q: num(f.q), tex: texLF(f), barva: i % BARVY, jmeno: volby.jmena?.[i] })),
    body,
    legenda: volby.legenda,
  };
}

/** Tabulka hodnot v LaTeXu: první řádek x, druhý y. */
export function texTabulky(x: string, y: string, xs: string[], ys: string[]): string {
  return `\\begin{array}{c|${xs.map(() => 'c').join('|')}} ${x} & ${xs.join(' & ')} \\\\ \\hline ${y} & ${ys.join(' & ')} \\end{array}`;
}

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniLF extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  graf?: GrafFunkceZadani;
}

const velke = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Krok „uprav předpis na tvar y = kx + q“, když je předpis zapsaný jinak. */
function upravKroky(f: LF): Krok[] {
  const t = texV(f.u);
  const cil = texPravaLF(f);
  if (t === cil) return [];
  const r = upravPostup(f.u);
  if (r.kroky.length <= 1) return [{ popis: `Zapiš předpis v tvaru ${$(`${f.y} = k${f.x} + q`)}, se směrnicí a absolutním členem:`, latex: `${f.y} = ${t} = ${cil}` }];
  const kroky: Krok[] = [{ popis: `Uprav předpis na tvar ${$(`${f.y} = k${f.x} + q`)}: roznásob závorky, sečti podobné členy a člen s ${$(f.x)} napiš na začátek.` }];
  kroky.push(...r.kroky);
  kroky.push({ popis: 'Předpis v tvaru se směrnicí a absolutním členem:', latex: `${f.y} = ${t} = ${cil}` });
  return kroky;
}

/** Dosazení x do předpisu: y = 2 · 3 − 3 = 3. */
export function dosazeni(f: LF, x0: Zlomek): { tex: string; h: Zlomek } {
  const h: Hodnoty = { [f.x]: qZ(zkrat(x0), f.des && konecne(x0)) };
  const d = stranaPoDosazeni(f.u, h);
  return { tex: `${f.y} = ${d.tex}`, h: d.hodnota };
}

/** Hodnota funkce pro dané x. */
export function hodnotaPostup(f: LF, x0: Zlomek): ReseniLF & { hodnota: Zlomek } {
  const d = dosazeni(f, x0);
  return {
    kroky: [{ popis: `Dosaď ${$(`${f.x} = ${tc(x0, f.des)}`)} do předpisu za ${$(f.x)} a spočítej ${$(f.y)}.${x0.c < 0 ? ' Záporné číslo dej do závorky.' : ''}`, latex: d.tex }],
    zadaniTex: texZadaniLF(f),
    zaverTex: `${f.y} = ${tc(d.h, f.des)}`,
    hodnota: d.h,
  };
}

/** Tabulka hodnot funkce pro daná x. */
export function tabulkaPostup(f: LF, xs: Zlomek[], volby: { graf?: boolean } = {}): ReseniLF & { ys: Zlomek[]; texy: string[] } {
  const kroky: Krok[] = [{ popis: `Každé ${$(f.x)} z tabulky dosaď do předpisu ${$(texZadaniLF(f))} a spočítej ${$(f.y)}.` }];
  const ys: Zlomek[] = [];
  for (const x0 of xs) {
    const d = dosazeni(f, x0);
    ys.push(d.h);
    kroky.push({ popis: `${$(`${f.x} = ${tc(x0, f.des)}`)}:`, latex: d.tex });
  }
  const texy = ys.map((v) => tc(v, f.des));
  const tab = texTabulky(f.x, f.y, xs.map((v) => tc(v, f.des)), texy);
  kroky.push({ popis: 'Tabulka hodnot:', latex: tab });
  let graf: GrafFunkceZadani | undefined;
  if (volby.graf) {
    const body = xs.map((x0, i) => ({ x: num(x0), y: num(ys[i]), barva: 0 }));
    graf = grafFunkci([f], body);
    kroky.push({ popis: 'Body z tabulky leží na jedné přímce: to je graf funkce.', grafFunkce: graf });
  }
  return { kroky, zadaniTex: texZadaniLF(f), zaverTex: `${f.y}\\colon\\ ${texy.join(';\\ ')}`, ys, texy, graf };
}

/** Popis směrnice: rostoucí, klesající, konstantní. */
function popisK(f: LF): string {
  const k = tc(f.k, f.des);
  if (nula(f.k)) return `Směrnice je ${$('k = 0')}: hodnota ${$(f.y)} se nemění, funkce je konstantní. Graf je přímka rovnoběžná s osou ${$(f.x)}.`;
  const o = f.k.c > 0 ? 'vzroste' : 'klesne';
  const abs = tc(z(Math.abs(f.k.c), f.k.j), f.des);
  return `Směrnice je ${$(`k = ${k}`)}${f.k.c > 0 ? ', kladné číslo' : ', záporné číslo'}: když ${$(f.x)} vzroste o 1, ${$(f.y)} ${o} o ${$(abs)}. Funkce je ${f.k.c > 0 ? 'rostoucí' : 'klesající'}, graf jde zleva doprava ${f.k.c > 0 ? 'nahoru' : 'dolů'}.`;
}

export const MOZNOSTI_MONOTONIE = ['Rostoucí', 'Klesající', 'Konstantní'];

/** Je funkce rostoucí, klesající, nebo konstantní? Rozhoduje znaménko směrnice. */
export function monotoniePostup(f: LF): ReseniLF & { spravne: number } {
  const kroky: Krok[] = [...upravKroky(f)];
  kroky.push({ popis: `Směrnice ${$('k')} je číslo u ${$(f.x)}${texV(f.u) === texPravaLF(f) ? '' : ' v upraveném předpisu'}: ${$(`k = ${tc(f.k, f.des)}`)}. Pozor, nemusí být na začátku předpisu.` });
  kroky.push({ popis: popisK(f) });
  const spravne = nula(f.k) ? 2 : f.k.c > 0 ? 0 : 1;
  const vztah = nula(f.k) ? 'k = 0' : `k = ${tc(f.k, f.des)} ${f.k.c > 0 ? '>' : '<'} 0`;
  return { kroky, zadaniTex: texZadaniLF(f), zaverTex: `\\text{${MOZNOSTI_MONOTONIE[spravne]}: } ${vztah}`, spravne };
}

/** Graf lineární funkce ze dvou bodů. */
export function grafPostup(f: LF): ReseniLF {
  const kroky: Krok[] = [...upravKroky(f)];
  const b = dvaBodyGrafu(f);
  kroky.push({ popis: `Grafem lineární funkce je přímka a na nakreslení stačí dva body. Zvol dvě ${$(f.x)} (s nulou se počítá nejsnáz) a dopočítej ${$(f.y)}:`, latex: `\\begin{gathered} ${b.map(([x0]) => dosazeni(f, x0).tex).join(' \\\\ ')} \\end{gathered}` });
  kroky.push({ popis: 'Zapiš body do tabulky:', latex: texTabulky(f.x, f.y, b.map(([x0]) => tc(x0, f.des)), b.map(([, y0]) => tc(y0, f.des))) });
  const graf = grafFunkci([f], b.map(([x0, y0], i) => ({ x: num(x0), y: num(y0), jmeno: i ? 'B' : 'A', barva: 0 })));
  kroky.push({ popis: `Body ${$(`A[${tc(b[0][0], f.des)};\\ ${tc(b[0][1], f.des)}]`)} a ${$(`B[${tc(b[1][0], f.des)};\\ ${tc(b[1][1], f.des)}]`)} nakresli do soustavy souřadnic a spoj je přímkou. Přímku protáhni za oba body: funkce je definovaná pro všechna čísla.`, grafFunkce: graf });
  kroky.push({ popis: `Kontrola: ${popisK(f)}` });
  return { kroky, zadaniTex: texZadaniLF(f), zaverTex: `A${texBod(b[0][0], b[0][1], f.des)},\\ B${texBod(b[1][0], b[1][1], f.des)}`, graf };
}

/** Bod v LaTeXu: [2; 0]. */
export const texBod = (x: Zlomek, y: Zlomek, des = false) => `[${tc(x, des)};\\ ${tc(y, des)}]`;

export interface Pruseciky {
  /** průsečík s osou x; null = žádný, 'osa' = graf je osa x */
  px: Zlomek | null | 'osa';
  py: Zlomek;
}

export function pruseciky(f: LF): Pruseciky {
  if (nula(f.k)) return { px: nula(f.q) ? 'osa' : null, py: f.q };
  return { px: deleno(neg(f.q), f.k), py: f.q };
}

/** Kroky výpočtu průsečíků (bez úpravy předpisu a grafu). */
function prusecikyKroky(f: LF, co: 'oba' | 'x' | 'y'): { kroky: Krok[]; zaver: string[]; body: BodG[]; p: Pruseciky } {
  const kroky: Krok[] = [];
  const p = pruseciky(f);
  const zaver: string[] = [];
  const body: BodG[] = [];
  if (co !== 'x') {
    const d = dosazeni(f, zl(0));
    kroky.push({
      popis: `Průsečík s osou ${$(f.y)}: každý bod na ose ${$(f.y)} má ${$(`${f.x} = 0`)}. Dosaď ${$(`${f.x} = 0`)}:`,
      latex: d.tex,
    });
    kroky.push({ popis: `Průsečík s osou ${$(f.y)} je ${$(`P_${f.y}${texBod(zl(0), p.py, f.des)}`)}. Číslo ${$(tc(p.py, f.des))} je absolutní člen ${$('q')}${texV(f.u) === texPravaLF(f) ? ': dá se přečíst rovnou z předpisu' : ''}.` });
    zaver.push(`P_${f.y} = ${texBod(zl(0), p.py, f.des)}`);
    body.push({ x: 0, y: num(p.py), jmeno: `P_${f.y}`, barva: 0 });
  }
  if (co !== 'y') {
    if (p.px === null) {
      kroky.push({ popis: `Průsečík s osou ${$(f.x)}: body na ose ${$(f.x)} mají ${$(`${f.y} = 0`)}. Funkce je ale konstantní, ${$(`${f.y} = ${tc(f.q, f.des)}`)} pro každé ${$(f.x)}, a nula nevyjde nikdy. Graf je přímka rovnoběžná s osou ${$(f.x)} a osu ${$(f.x)} neprotne: průsečík s osou ${$(f.x)} neexistuje.` });
      zaver.push(`P_${f.x}\\ \\text{neexistuje}`);
    } else if (p.px === 'osa') {
      kroky.push({ popis: `Funkce je ${$(`${f.y} = 0`)} pro každé ${$(f.x)}: graf leží celý na ose ${$(f.x)}. Společné s ní má všechny body.` });
      zaver.push(`\\text{graf je osa } ${f.x}`);
    } else {
      kroky.push({ popis: `Průsečík s osou ${$(f.x)}: každý bod na ose ${$(f.x)} má ${$(`${f.y} = 0`)}. Dosaď ${$(`${f.y} = 0`)} a vyřeš rovnici:`, latex: `0 = ${texV(f.u)}` });
      const r = resRovnici({ l: prectiVyraz('0'), p: f.u, x: f.x });
      kroky.push(...r.kroky);
      kroky.push({ popis: `Průsečík s osou ${$(f.x)} je ${$(`P_${f.x}${texBod(p.px, zl(0), f.des)}`)}. Pozor na pořadí: první je ${$(f.x)}, druhé ${$(f.y)}, a na ose ${$(f.x)} je ${$(`${f.y} = 0`)}.` });
      zaver.push(`P_${f.x} = ${texBod(p.px, zl(0), f.des)}`);
      body.push({ x: num(p.px), y: 0, jmeno: `P_${f.x}`, barva: 1 });
    }
  }
  return { kroky, zaver, body, p };
}

/** Průsečíky grafu s osami. co: oba, jen s osou x, jen s osou y. */
export function prusecikyPostup(f: LF, co: 'oba' | 'x' | 'y' = 'oba'): ReseniLF & { p: Pruseciky } {
  const P = prusecikyKroky(f, co);
  const kroky: Krok[] = [...upravKroky(f), ...P.kroky];
  const graf = grafFunkci([f], P.body);
  kroky.push({ popis: 'Kontrola v grafu: přímka protíná osy právě v nalezených bodech.', grafFunkce: graf });
  const zaver = P.zaver;
  return { kroky, zadaniTex: texZadaniLF(f), zaverTex: co === 'oba' ? zaver.join(',\\quad ') : zaver[0], graf, p: P.p };
}

/** Leží bod na grafu funkce? */
export function naGrafuPostup(f: LF, bx: Zlomek, by: Zlomek): ReseniLF & { lezi: boolean } {
  const d = dosazeni(f, bx);
  const lezi = rovno(d.h, by);
  const B = $(`B${texBod(bx, by, f.des)}`);
  return {
    kroky: [
      { popis: `Bod leží na grafu, když jeho souřadnice splní předpis. Dosaď ${$(`${f.x} = ${tc(bx, f.des)}`)} a porovnej výsledek s ${$(`${f.y} = ${tc(by, f.des)}`)}:`, latex: d.tex },
      {
        popis: lezi
          ? `Vyšlo ${$(tc(d.h, f.des))}, stejně jako ${$(f.y)} bodu. Bod ${B} na grafu leží.`
          : `Vyšlo ${$(tc(d.h, f.des))}, ale bod má ${$(`${f.y} = ${tc(by, f.des)}`)}: ${$(`${tc(d.h, f.des)} \\neq ${tc(by, f.des)}`)}. Bod ${B} na grafu neleží. Na grafu leží bod ${$(texBod(bx, d.h, f.des))}.`,
      },
    ],
    zadaniTex: texZadaniLF(f),
    zaverTex: lezi ? '\\text{Ano, bod leží na grafu.}' : '\\text{Ne, bod na grafu neleží.}',
    lezi,
  };
}

/** Pro které x má funkce hodnotu y0? */
export function hodnotaXPostup(f: LF, y0: Zlomek): ReseniLF & { x0?: Zlomek; druh: 'jedno' | 'zadne' | 'vse' } {
  const yu = prectiVyraz(textCisla(y0, f.des).replace('.', ','));
  const kroky: Krok[] = [{ popis: `Hledáš ${$(f.x)}, pro které je ${$(`${f.y} = ${tc(y0, f.des)}`)}. Dosaď ${$(tc(y0, f.des))} za ${$(f.y)} a vyřeš rovnici:`, latex: `${texV(yu)} = ${texV(f.u)}` }];
  const r = resRovnici({ l: yu, p: f.u, x: f.x });
  kroky.push(...r.kroky);
  if (r.druh !== 'jedno') {
    kroky.push({ popis: r.druh === 'zadne' ? `Funkce je konstantní a hodnotu ${$(tc(y0, f.des))} nemá pro žádné ${$(f.x)}.` : `Funkce má hodnotu ${$(tc(y0, f.des))} pro každé ${$(f.x)}.` });
    return { kroky, zadaniTex: texZadaniLF(f), zaverTex: r.zaverTex, druh: r.druh };
  }
  const x0 = r.koren!;
  const d = dosazeni(f, x0);
  kroky.push({ popis: `Zkouška: dosaď ${$(`${f.x} = ${tc(x0, f.des)}`)} do předpisu. Musí vyjít ${$(tc(y0, f.des))}.`, latex: d.tex });
  return { kroky, zadaniTex: texZadaniLF(f), zaverTex: `${f.x} = ${tc(x0, f.des)}`, x0, druh: 'jedno' };
}

/** Podíl změn \frac{dy}{dx} a jeho hodnota, když se liší zápisem: \frac{3}{-3} = -1. */
function texPodil(dy: Zlomek, dx: Zlomek, des: boolean): string {
  const t = `\\frac{${tc(dy, des)}}{${tc(dx, des)}}`;
  const k = tc(deleno(dy, dx), des);
  return t === k ? t : `${t} = ${k}`;
}

/** Rozdíl dvou čísel v LaTeXu, záporný menšitel v závorce: 6 − (−1). */
const texRozdil = (a: Zlomek, b: Zlomek, des: boolean) => `${tc(a, des)} - ${tcZ(b, des)}`;

/** Text členu k·x pro soustavu: „2k“, „-k“, „k/2“. */
function textClenu(a: Zlomek, x: string): string {
  const k = zkrat(a);
  if (k.c === 0) return '';
  const abs = z(Math.abs(k.c), k.j);
  const t = abs.c === 1 && abs.j === 1 ? x : abs.j === 1 ? `${abs.c}${x}` : `${abs.c}${x}/${abs.j}`;
  return k.c < 0 ? `-${t}` : t;
}

export type MetodaDvou = 'rozdil' | 'soustava';

/**
 * Předpis lineární funkce, jejíž graf prochází dvěma body. Metoda rozdil: k = (y_B − y_A)/(x_B − x_A),
 * q dosazením bodu A; metoda soustava: oba body dosadit do y = kx + q a vyřešit soustavu (téma 2.55).
 */
export function dvaBodyPostup(A: [Zlomek, Zlomek], B: [Zlomek, Zlomek], volby: { metoda?: MetodaDvou; jmena?: [string, string]; x?: string; y?: string; des?: boolean; graf?: boolean } = {}): ReseniLF & { f: LF } {
  const [nA, nB] = volby.jmena ?? ['A', 'B'];
  const xv = volby.x ?? 'x';
  const yv = volby.y ?? 'y';
  const des = volby.des ?? false;
  const [xa, ya] = A.map(zkrat);
  const [xb, yb] = B.map(zkrat);
  if (rovno(xa, xb)) {
    if (rovno(ya, yb)) throw new ChybaLF('Body jsou stejné. Přímku určují dva různé body.');
    throw new ChybaLF(`Body mají stejné ${xv}, a tak leží na svislé přímce. Ta není grafem funkce: k jednomu ${xv} by patřila dvě různá ${yv}.`);
  }
  const k = deleno(minus(yb, ya), minus(xb, xa));
  const q = minus(ya, krat(k, xa));
  const f = lf(k, q, { x: xv, y: yv, des });
  const bA = $(`${nA}${texBod(xa, ya, des)}`);
  const bB = $(`${nB}${texBod(xb, yb, des)}`);
  const kroky: Krok[] = [];
  const zadaniTex = `${nA}${texBod(xa, ya, des)},\\ ${nB}${texBod(xb, yb, des)}`;
  if ((volby.metoda ?? 'rozdil') === 'soustava') {
    const rov = (x0: Zlomek, y0: Zlomek) => {
      const t = textClenu(x0, 'k');
      return `${t ? `${t} + q` : 'q'} = ${textCisla(y0)}`;
    };
    const r1 = rov(xa, ya);
    const r2 = rov(xb, yb);
    kroky.push({ popis: `Předpis hledáš ve tvaru ${$(`${yv} = k${xv} + q`)}. Oba body leží na grafu, a tak jejich souřadnice předpis splní. Dosaď za ${$(xv)} a ${$(yv)} souřadnice bodu ${bA} a pak bodu ${bB}. Vznikne soustava dvou rovnic s neznámými ${$('k')} a ${$('q')}:`, latex: `\\begin{aligned} ${tc(ya, des)} &= k \\cdot ${tcZ(xa, des)} + q \\\\ ${tc(yb, des)} &= k \\cdot ${tcZ(xb, des)} + q \\end{aligned}` });
    const S = prectiSoustavu(r1, r2);
    kroky.push({ popis: 'Rovnice zapiš v základním tvaru, neznámé vlevo:', latex: `\\begin{aligned} ${[r1, r2].map((t) => { const [l, pp] = t.split(' = '); return `${texV(prectiVyraz(l))} &= ${texV(prectiVyraz(pp))}`; }).join(' \\\\ ')} \\end{aligned}` });
    const metoda = nula(xa) || nula(xb) ? 'dosazovaci' : 'scitaci';
    const R = resSoustavu(S, metoda, { zkouska: false });
    kroky.push({ popis: `Uprav rovnice a soustavu vyřeš ${metoda === 'scitaci' ? 'sčítací' : 'dosazovací'} metodou (téma 2.55).` });
    kroky.push(...R.kroky.filter((kk) => !/^Řešením soustavy je/.test(kk.popis)));
    kroky.push({ popis: `Vyšlo ${$(`k = ${tc(k, des)}`)} a ${$(`q = ${tc(q, des)}`)}. Dosaď je do ${$(`${yv} = k${xv} + q`)}.`, latex: texLF(f) });
  } else {
    const dy = minus(yb, ya);
    const dx = minus(xb, xa);
    kroky.push({
      popis: `Směrnice ${$('k')} říká, o kolik se změní ${$(yv)}, když ${$(xv)} vzroste o 1. Z bodu ${$(nA)} do bodu ${$(nB)} se ${$(xv)} změní o ${$(`${texRozdil(xb, xa, des)} = ${tc(dx, des)}`)} a ${$(yv)} o ${$(`${texRozdil(yb, ya, des)} = ${tc(dy, des)}`)}. Směrnice je podíl změny ${$(yv)} a změny ${$(xv)}:`,
      latex: `k = \\frac{${texRozdil(yb, ya, des)}}{${texRozdil(xb, xa, des)}} = ${texPodil(dy, dx, des)}`,
    });
    if (nula(xa) || nula(xb)) {
      const [y0, n0] = nula(xa) ? [ya, nA] : [yb, nB];
      kroky.push({ popis: `Bod ${$(n0)} leží na ose ${$(yv)} (má ${$(`${xv} = 0`)}), a tak je to průsečík s osou ${$(yv)}: absolutní člen je ${$(`q = ${tc(y0, des)}`)}.` });
    } else {
      const kx = krat(k, xa);
      kroky.push({
        popis: `Absolutní člen ${$('q')} dopočítej: dosaď ${$(`k = ${tc(k, des)}`)} a souřadnice bodu ${bA} do ${$(`${yv} = k${xv} + q`)}.`,
        latex: `\\begin{aligned} ${tc(ya, des)} &= ${tcZ(k, des)} \\cdot ${tcZ(xa, des)} + q \\\\ ${tc(ya, des)} &= ${tc(kx, des)} + q \\\\ q &= ${texRozdil(ya, kx, des)} = ${tc(q, des)} \\end{aligned}`,
      });
    }
    kroky.push({ popis: `Dosaď ${$(`k = ${tc(k, des)}`)} a ${$(`q = ${tc(q, des)}`)} do ${$(`${yv} = k${xv} + q`)}:`, latex: texLF(f) });
  }
  // zkouška druhým bodem (nebo oběma u soustavy)
  const zk = [A, B].map(([x0, y0], i) => ({ d: dosazeni(f, x0), y0, n: i ? nB : nA }));
  kroky.push({
    popis: `Zkouška: dosaď ${$(xv)} obou bodů do předpisu. Musí vyjít jejich ${$(yv)}: ${$(tc(ya, des))} a ${$(tc(yb, des))}.`,
    latex: `\\begin{gathered} ${zk.map((x) => x.d.tex).join(' \\\\ ')} \\end{gathered}`,
  });
  let graf: GrafFunkceZadani | undefined;
  if (volby.graf ?? true) {
    graf = grafFunkci([f], [
      { x: num(xa), y: num(ya), jmeno: nA, barva: 0 },
      { x: num(xb), y: num(yb), jmeno: nB, barva: 0 },
    ]);
    kroky.push({ popis: 'Graf: přímka prochází oběma body.', grafFunkce: graf });
  }
  return { kroky, zadaniTex, zaverTex: texLF(f), f, graf };
}

/** Interval ⟨a; b⟩ v LaTeXu. */
const texInterval = (a: Zlomek, b: Zlomek, des = false) => `\\langle ${tc(a, des)};\\ ${tc(b, des)} \\rangle`;

export interface UsekLF {
  od: Zlomek;
  do: Zlomek;
  f: LF;
}

/**
 * Předpis po částech lineární funkce z lomené čáry (body grafu v pořadí zleva doprava). Každý úsek
 * je úsečka: předpis ze dvou krajních bodů, platí pro x z intervalu ⟨x₁; x₂⟩.
 */
export function poCastechPostup(body: [Zlomek, Zlomek][], volby: { x?: string; y?: string; des?: boolean; krokX?: number; krokY?: number; popisX?: string; popisY?: string } = {}): ReseniLF & { useky: UsekLF[] } {
  const xv = volby.x ?? 'x';
  const yv = volby.y ?? 'y';
  const des = volby.des ?? false;
  if (body.length < 3) throw new ChybaLF('Lomená čára má mít aspoň tři body.');
  for (let i = 1; i < body.length; i++) if (num(body[i][0]) <= num(body[i - 1][0])) throw new ChybaLF(`Body piš zleva doprava, s rostoucím ${xv}.`);
  const kroky: Krok[] = [];
  const useky: UsekLF[] = [];
  const pocet = ['', '', 'ze dvou', 'ze tří', 'ze čtyř', 'z pěti', 'ze šesti'][body.length - 1] ?? `z ${body.length - 1}`;
  const graf = grafPoCastech(body, volby);
  kroky.push({ popis: `Graf se skládá ${pocet} úseček. Na každé úsečce je funkce lineární, a tak pro každou najdi předpis ze dvou krajních bodů. Předpis platí jen pro ${$(xv)} od začátku do konce úsečky.`, grafFunkce: graf });
  for (let i = 0; i + 1 < body.length; i++) {
    const [xa, ya] = body[i].map(zkrat);
    const [xb, yb] = body[i + 1].map(zkrat);
    const k = deleno(minus(yb, ya), minus(xb, xa));
    const q = minus(ya, krat(k, xa));
    const f = lf(k, q, { x: xv, y: yv, des });
    useky.push({ od: xa, do: xb, f });
    const dy = minus(yb, ya);
    const dx = minus(xb, xa);
    const qText = nula(xa) ? `Úsečka začíná na ose ${$(yv)}, a tak ${$(`q = ${tc(ya, des)}`)}.` : `Dosaď bod ${$(texBod(xa, ya, des))}: ${$(`${tc(ya, des)} = ${tcZ(k, des)} \\cdot ${tcZ(xa, des)} + q`)}, a tak ${$(`q = ${texRozdil(ya, krat(k, xa), des)} = ${tc(q, des)}`)}.`;
    kroky.push({
      popis: `${i + 1}. úsečka z bodu ${$(texBod(xa, ya, des))} do bodu ${$(texBod(xb, yb, des))}: ${nula(dy) ? `${$(yv)} se nemění, funkce je tu konstantní, ${$(`k = 0`)} a ${$(`q = ${tc(ya, des)}`)}.` : `${$(xv)} se změní o ${$(tc(dx, des))}, ${$(yv)} o ${$(tc(dy, des))}, a tak ${$(`k = ${texPodil(dy, dx, des)}`)}. ${qText}`}`,
      latex: `${texLF(f)}\\quad \\text{pro } ${xv} \\in ${texInterval(xa, xb, des)}`,
    });
  }
  const zaverTex = `\\begin{aligned} ${useky.map((s) => `${texLF(s.f)} &\\quad \\text{pro } ${xv} \\in ${texInterval(s.od, s.do, des)}`).join(' \\\\ ')} \\end{aligned}`;
  kroky.push({ popis: 'Krajní body úseček patří do dvou intervalů: v nich se oba předpisy shodnou, takže je jedno, který použiješ.' });
  return { kroky, zadaniTex: body.map(([a, b]) => texBod(a, b, des)).join(',\\ '), zaverTex, useky, graf };
}

/** Graf lomené čáry. */
export function grafPoCastech(body: [Zlomek, Zlomek][], volby: { x?: string; y?: string; krokX?: number; krokY?: number; popisX?: string; popisY?: string; bezBodu?: boolean } = {}): GrafFunkceZadani {
  const kx = volby.krokX ?? 1;
  const ky = volby.krokY ?? 1;
  const xs = body.map((b) => num(b[0]));
  const ys = body.map((b) => num(b[1]));
  const x0 = Math.min(0, Math.floor(Math.min(...xs) / kx) * kx);
  const x1 = Math.ceil(Math.max(...xs) / kx) * kx + kx;
  const y0 = Math.min(0, Math.floor(Math.min(...ys) / ky) * ky);
  const y1 = Math.ceil(Math.max(...ys) / ky) * ky + ky;
  const cary: CaraG[] = [];
  for (let i = 0; i + 1 < body.length; i++) {
    const k = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
    cary.push({ k, q: ys[i] - k * xs[i], od: xs[i], do: xs[i + 1], barva: 0 });
  }
  return {
    x: [x0, x1],
    y: [y0, y1],
    krokX: kx,
    krokY: ky,
    popisX: volby.popisX ?? volby.x ?? 'x',
    popisY: volby.popisY ?? volby.y ?? 'y',
    cary,
    body: volby.bezBodu ? [] : body.map((b) => ({ x: num(b[0]), y: num(b[1]), barva: 0 })),
    legenda: false,
  };
}

/** Průsečík grafů dvou lineárních funkcí: řešení rovnice f(x) = g(x). */
export function prusecikDvouPostup(f: LF, g: LF): ReseniLF & { druh: 'jedno' | 'zadne' | 'vse'; P?: [Zlomek, Zlomek] } {
  const kroky: Krok[] = [{ popis: `V průsečíku mají obě funkce stejné ${$(f.x)} i stejné ${$(f.y)}. Pravé strany předpisů se proto rovnají. Vyřeš rovnici:`, latex: `${texV(f.u)} = ${texV(g.u)}` }];
  const r = resRovnici({ l: f.u, p: g.u, x: f.x });
  kroky.push(...r.kroky);
  const zadaniTex = `${texZadaniLF(f)},\\quad ${texZadaniLF(g).replace(/^[a-zA-Z]/, f.y)}`;
  const graf = grafFunkci([f, g], [], { legenda: true });
  if (r.druh !== 'jedno') {
    const zadne = r.druh === 'zadne';
    kroky.push({ popis: zadne ? `Rovnice nemá řešení: přímky mají stejnou směrnici ${$(`k = ${tc(f.k, f.des)}`)}, jsou rovnoběžné a neprotnou se.` : 'Rovnice platí pro každé číslo: oba předpisy popisují stejnou funkci a grafy splývají.', grafFunkce: graf });
    return { kroky, zadaniTex, zaverTex: zadne ? '\\text{Grafy se neprotínají.}' : '\\text{Grafy splývají.}', druh: r.druh, graf };
  }
  const x0 = r.koren!;
  const d = dosazeni(f, x0);
  const e = dosazeni(g, x0);
  kroky.push({ popis: `Dopočítej ${$(f.y)}: dosaď ${$(`${f.x} = ${tc(x0, f.des)}`)} do obou předpisů. Musí vyjít stejně (to je zároveň zkouška).`, latex: `\\begin{gathered} ${d.tex} \\\\ ${e.tex} \\end{gathered}` });
  graf.body = [{ x: num(x0), y: num(d.h), jmeno: 'P', barva: 2 }];
  const vse: [number, number][] = [[num(x0), num(d.h)], [0, num(f.q)], [0, num(g.q)]];
  if (vse.every(([a, b]) => Math.abs(a) <= 14 && Math.abs(b) <= 14)) vse.push(...[...dvaBodyGrafu(f), ...dvaBodyGrafu(g)].map(([a, b]) => [num(a), num(b)] as [number, number]).filter(([a, b]) => Math.abs(a) <= 14 && Math.abs(b) <= 14));
  Object.assign(graf, rozsahKrok(vse));
  const desetinne = !f.des && (x0.j !== 1 || d.h.j !== 1) && konecne(x0) && konecne(d.h) ? `, desetinnými čísly ${$(`P${texBod(x0, d.h, true)}`)}` : '';
  kroky.push({ popis: `Grafy se protínají v bodě ${$(`P${texBod(x0, d.h, f.des)}`)}${desetinne}.`, grafFunkce: graf });
  return { kroky, zadaniTex, zaverTex: `P = ${texBod(x0, d.h, f.des)}`, druh: 'jedno', P: [x0, d.h], graf };
}

/** Rozbor funkce (kalkulačka): tvar, k a q, monotonie, přímá úměrnost, průsečíky, tabulka a graf. */
export function rozborPostup(f: LF): ReseniLF {
  const kroky: Krok[] = [...upravKroky(f)];
  const druh = druhLF(f);
  kroky.push({ popis: `Porovnej s ${$(`${f.y} = k${f.x} + q`)}: směrnice (číslo u ${$(f.x)}) je ${$(`k = ${tc(f.k, f.des)}`)}, absolutní člen (číslo bez ${$(f.x)}) je ${$(`q = ${tc(f.q, f.des)}`)}.` });
  kroky.push({ popis: popisK(f) });
  kroky.push({
    popis:
      druh === 'prima'
        ? `Absolutní člen je ${$('q = 0')}: funkce je přímá úměrnost ${$(`${f.y} = ${texPravaLF(f)}`)}. Graf prochází počátkem ${$('[0;\\ 0]')}, a když ${$(f.x)} zvětšíš dvakrát, zvětší se dvakrát i ${$(f.y)}.`
        : druh === 'konstantni'
          ? `Konstantní funkce je zvláštní případ lineární funkce (některé učebnice ji uvádějí zvlášť). Přímá úměrnost to není.`
          : `Absolutní člen ${$(`q = ${tc(f.q, f.des)}`)} není nula: graf neprochází počátkem, a tak to není přímá úměrnost. Když ${$(f.x)} zvětšíš dvakrát, ${$(f.y)} se dvakrát nezvětší.`,
  });
  const p = prusecikyKroky(f, 'oba');
  kroky.push(...p.kroky);
  const t = tabulkaPostup(f, [-2, -1, 0, 1, 2].map((v) => zl(v)));
  kroky.push({ popis: 'Tabulka hodnot pro několik čísel:', latex: t.kroky[t.kroky.length - 1].latex });
  const body: BodG[] = [{ x: 0, y: num(p.p.py), jmeno: `P_${f.y}`, barva: 0, popisek: 'vlevo' }];
  if (p.p.px !== null && p.p.px !== 'osa' && !nula(p.p.px)) body.push({ x: num(p.p.px), y: 0, jmeno: `P_${f.x}`, barva: 1, popisek: f.k.c > 0 ? 'vlevo' : 'vpravo' });
  const graf = grafFunkci([f], body);
  if (!nula(f.k)) graf.schod = { x: 0, y: num(f.q), dx: 1, dy: num(f.k) };
  kroky.push({ popis: `Graf s průsečíky. Schod ukazuje směrnici: o 1 doprava a o ${$(tc(z(Math.abs(f.k.c), f.k.j), f.des))} ${f.k.c >= 0 ? 'nahoru' : 'dolů'}.`, grafFunkce: graf });
  const nazev = druh === 'prima' ? 'přímá úměrnost' : druh === 'konstantni' ? 'konstantní funkce' : f.k.c > 0 ? 'rostoucí lineární funkce' : 'klesající lineární funkce';
  return { kroky, zadaniTex: texZadaniLF(f), zaverTex: `k = ${tc(f.k, f.des)},\\ q = ${tc(f.q, f.des)}\\text{: ${nazev}}`, graf };
}

/** Je funkce daná předpisem lineární? Je to přímá úměrnost? */
export function rozpoznejPostup(zapis: string): ReseniLF & { druh: DruhFunkce } {
  const d = rozdelPredpis(zapis);
  const u = prectiVyraz(d.prava, { maxMocnitel: 3 });
  const yv = d.y ?? 'y';
  const zadaniTex = `${yv} = ${texV(u)}`;
  const x = promenne(u)[0] ?? 'x';
  let m: Mn | null = null;
  try {
    m = mnZUzlu(u);
  } catch (e) {
    if (!(e instanceof ChybaM)) throw e;
  }
  if (!m) {
    return {
      kroky: [{ popis: `Proměnná ${$(x)} je ve jmenovateli zlomku. Taková funkce není lineární a její graf není přímka. Funkce ${$('y = \\frac{k}{x}')} je nepřímá úměrnost (téma 2.59).` }],
      zadaniTex,
      zaverTex: `\\text{${velke(NAZVY_DRUHU.neprima)}}`,
      druh: 'neprima',
    };
  }
  if (m.some((c) => (c.e[x] ?? 0) > 1)) {
    const r = upravPostup(u);
    const kv = m.length === 1 && m[0].e[x] === 2;
    return {
      kroky: [
        ...(texV(u) !== r.vysTex ? [{ popis: 'Uprav předpis:', latex: `${yv} = ${texV(u)} = ${r.vysTex}` }] : []),
        { popis: `V předpisu je ${$(`${x}^{2}`)} nebo vyšší mocnina. Taková funkce není lineární a její graf není přímka.${kv ? ` Funkce ${$('y = ax^{2}')} je kvadratická (téma 2.59).` : ''}` },
      ],
      zadaniTex,
      zaverTex: `\\text{${velke(kv ? NAZVY_DRUHU.kvadraticka : NAZVY_DRUHU.jina)}}`,
      druh: kv ? 'kvadraticka' : 'jina',
    };
  }
  const f = prectiPredpis(zapis);
  const druh = druhLF(f);
  const kroky: Krok[] = [...upravKroky(f)];
  kroky.push({ popis: `Předpis má tvar ${$(`${f.y} = k${f.x} + q`)} s ${$(`k = ${tc(f.k, f.des)}`)} a ${$(`q = ${tc(f.q, f.des)}`)}, a tak je to lineární funkce.` });
  kroky.push({
    popis:
      druh === 'prima'
        ? `Absolutní člen je ${$('q = 0')} a ${$('k \\neq 0')}: je to přímá úměrnost. Graf prochází počátkem.`
        : druh === 'konstantni'
          ? `Je ${$('k = 0')}: je to konstantní funkce, zvláštní případ lineární funkce. Přímá úměrnost to není.`
          : `Je ${$(`q = ${tc(f.q, f.des)} \\neq 0`)}: graf neprochází počátkem, a tak to není přímá úměrnost.`,
  });
  return { kroky, zadaniTex, zaverTex: `\\text{${velke(NAZVY_DRUHU[druh])}}`, druh };
}

/** Je tabulka tabulkou lineární funkce? Je to přímá úměrnost? (stejné změny y na stejné změny x) */
export function tabulkaRozpoznejPostup(xs: Zlomek[], ys: Zlomek[], volby: { x?: string; y?: string } = {}): ReseniLF & { druh: 'prima' | 'linearni' | 'konstantni' | 'jina'; f?: LF } {
  const xv = volby.x ?? 'x';
  const yv = volby.y ?? 'y';
  const kroky: Krok[] = [];
  const ks: Zlomek[] = [];
  const radky: string[] = [];
  for (let i = 0; i + 1 < xs.length; i++) {
    const dx = minus(xs[i + 1], xs[i]);
    const dy = minus(ys[i + 1], ys[i]);
    const k = deleno(dy, dx);
    ks.push(k);
    radky.push(`\\frac{${texRozdil(ys[i + 1], ys[i], false)}}{${texRozdil(xs[i + 1], xs[i], false)}} = ${texPodil(dy, dx, false)}`);
  }
  kroky.push({ popis: `U lineární funkce se ${$(yv)} mění rovnoměrně: podíl změny ${$(yv)} a změny ${$(xv)} je pořád stejný (je to směrnice ${$('k')}). Spočítej ho pro sousední sloupce tabulky:`, latex: `\\begin{gathered} ${radky.join(' \\\\ ')} \\end{gathered}` });
  const zadaniTex = texTabulky(xv, yv, xs.map((v) => tc(v)), ys.map((v) => tc(v)));
  if (!ks.every((k) => rovno(k, ks[0]))) {
    kroky.push({ popis: 'Podíly nejsou stejné: body neleží na jedné přímce a tabulka nepatří lineární funkci.' });
    return { kroky, zadaniTex, zaverTex: '\\text{Není to lineární funkce.}', druh: 'jina' };
  }
  const k = ks[0];
  const q = minus(ys[0], krat(k, xs[0]));
  const f = lf(k, q, { x: xv, y: yv });
  const druh = druhLF(f);
  const i0 = xs.findIndex((v) => nula(v));
  const qText = i0 >= 0 ? `Pro ${$(`${xv} = 0`)} je ${$(`${yv} = ${tc(ys[i0])}`)}, a tak ${$(`q = ${tc(q)}`)}` : `Absolutní člen dopočítej z prvního sloupce: ${$(`${tc(ys[0])} = ${tcZ(k)} \\cdot ${tcZ(xs[0])} + q`)}, a tak ${$(`q = ${texRozdil(ys[0], krat(k, xs[0]), false)} = ${tc(q)}`)}`;
  kroky.push({ popis: `Podíly jsou stejné, ${$(`k = ${tc(k)}`)}: je to lineární funkce. ${qText}. Předpis je ${$(texLF(f))}.` });
  kroky.push({
    popis:
      druh === 'prima'
        ? `Je ${$('q = 0')}: je to přímá úměrnost. Podíl ${$(`${yv} : ${xv}`)} je ve všech sloupcích stejný (kromě ${$(`${xv} = 0`)}) a graf prochází počátkem.`
        : druh === 'konstantni'
          ? `Je ${$('k = 0')}: ${$(yv)} je pořád stejné, funkce je konstantní.`
          : `Je ${$(`q = ${tc(q)} \\neq 0`)}: přímá úměrnost to není, graf neprochází počátkem.`,
  });
  const nazev = druh === 'prima' ? 'Přímá úměrnost' : druh === 'konstantni' ? 'Konstantní funkce' : 'Lineární funkce, ale ne přímá úměrnost';
  return { kroky, zadaniTex, zaverTex: `\\text{${nazev}: } ${texLF(f)}`, druh, f };
}

// ---------------------------------------------------------------------------
// Kontrola odpovědí

export interface OdpovedPredpis {
  k: Zlomek;
  q: Zlomek;
  x: string;
  y: string;
  /** dva body, kterými graf prochází (rada u špatné odpovědi) */
  body?: [[Zlomek, Zlomek], [Zlomek, Zlomek]];
}

/** Kontrola předpisu: „y = -x + 5“, „-x + 5“, „5 - x“, „f(x) = 5 - x“. */
export function zkontrolujPredpis(o: OdpovedPredpis, vstup: string): Hodnoceni {
  if (!vstup.trim()) return { stav: 'neplatne', zprava: `Napiš předpis, třeba ${o.y} = 2${o.x} - 3.` };
  let f: LF;
  try {
    f = prectiPredpis(vstup, { x: o.x, y: o.y });
  } catch (e) {
    if (e instanceof ChybaV) return { stav: 'neplatne', zprava: e.message };
    throw e;
  }
  if (promenne(f.u).length && f.x !== o.x) return { stav: 'neplatne', zprava: `Proměnná je ${o.x}: piš třeba ${o.y} = 2${o.x} - 3.` };
  const okK = rovno(f.k, o.k);
  const okQ = rovno(f.q, o.q);
  if (okK && okQ) return { stav: 'spravne', zprava: 'Správně!' };
  if (rovno(f.k, o.q) && rovno(f.q, o.k)) return { stav: 'spatne', zprava: `Čísla jsi prohodil/a. Směrnice k je číslo u ${o.x}, absolutní člen q je číslo bez ${o.x}: ${o.y} = k${o.x} + q.` };
  if (okK) return { stav: 'spatne', zprava: `Směrnice k je správně, absolutní člen q ne. ${o.body ? 'Dosaď do předpisu jeden bod a q dopočítej znovu.' : 'Zkontroluj, kde graf protíná osu y.'}` };
  if (okQ) {
    if (rovno(f.k, neg(o.k))) return { stav: 'spatne', zprava: `Absolutní člen q je správně, ale směrnice má opačné znaménko. Funkce je ${o.k.c > 0 ? 'rostoucí, a tak k > 0' : 'klesající, a tak k < 0'}.` };
    if (!nula(f.k) && !nula(o.k) && rovno(krat(f.k, o.k), zl(1))) return { stav: 'spatne', zprava: `Absolutní člen q je správně, ale směrnici máš převrácenou. Směrnice je změna ${o.y} dělená změnou ${o.x}, ne naopak.` };
    return { stav: 'spatne', zprava: `Absolutní člen q je správně, směrnice k ne. Spočítej, o kolik se změní ${o.y}, když ${o.x} vzroste o 1.` };
  }
  if (!nula(f.k) && !nula(o.k) && rovno(krat(f.k, o.k), zl(1))) return { stav: 'spatne', zprava: `Směrnici máš převrácenou: k = změna ${o.y} : změna ${o.x}, ne naopak. Pak dopočítej q.` };
  if (rovno(f.k, neg(o.k))) return { stav: 'spatne', zprava: `Směrnice má opačné znaménko. Funkce je ${o.k.c > 0 ? 'rostoucí, a tak k > 0' : 'klesající, a tak k < 0'}. Pak znovu dopočítej q.` };
  if (o.body) {
    const sedi = o.body.filter(([bx, by]) => rovno(plus(krat(f.k, bx), f.q), by)).length;
    if (sedi === 1) return { stav: 'spatne', zprava: 'Tvůj graf prochází jen jedním z bodů. Dosaď do svého předpisu oba body a zkontroluj směrnici.' };
  }
  return { stav: 'spatne', zprava: SPATNE };
}

export interface OdpovedBod {
  x: Zlomek;
  y: Zlomek;
  /** průsečík s osou x nebo y (rada u prohozených souřadnic) */
  osa?: 'x' | 'y';
  /** rady k typickým chybným bodům (téma 2.37) */
  rady?: { x: number; y: number; zprava: string }[];
}

/** Kontrola bodu: „[2; 0]“, „2; 0“, „x = 2, y = 0“. */
export function zkontrolujBod(o: OdpovedBod, vstup: string): Hodnoceni {
  const r = prectiDvojici(vstup);
  if (!r) return { stav: 'neplatne', zprava: 'Napiš souřadnice bodu, třeba [2; 0]: nejdřív x, pak y.' };
  if ('chyba' in r) return { stav: 'neplatne', zprava: r.chyba.replace('Uspořádaná dvojice', 'Bod').replace(/: nejdřív x, pak y\.?$/, '.') };
  if ('slovy' in r) return { stav: 'spatne', zprava: 'Tenhle průsečík existuje. Najdi ho a napiš jeho souřadnice, třeba [2; 0].' };
  const okx = rovno(r.x, o.x);
  const oky = rovno(r.y, o.y);
  if (okx && oky) return { stav: 'spravne', zprava: 'Správně!' };
  const rada = o.rady?.find((b) => num(r.x) === b.x && num(r.y) === b.y);
  if (rada) return { stav: 'spatne', zprava: rada.zprava };
  if (rovno(r.x, o.y) && rovno(r.y, o.x)) return { stav: 'spatne', zprava: `Souřadnice máš v opačném pořadí: nejdřív x, pak y.${o.osa === 'x' ? ' Bod na ose x má y = 0.' : o.osa === 'y' ? ' Bod na ose y má x = 0.' : ''}` };
  if (o.osa === 'x' && !nula(r.y)) return { stav: 'spatne', zprava: 'Bod na ose x má y = 0. Dosaď y = 0 do předpisu a vyřeš rovnici.' };
  if (o.osa === 'y' && !nula(r.x)) return { stav: 'spatne', zprava: 'Bod na ose y má x = 0. Dosaď x = 0 do předpisu.' };
  if (okx !== oky) return { stav: 'spatne', zprava: `Souřadnice ${okx ? 'x' : 'y'} je správně, ${okx ? 'y' : 'x'} ne. Zkus to znovu.` };
  return { stav: 'spatne', zprava: SPATNE };
}

export function nahledBod(s: string): string | null {
  const r = prectiDvojici(s);
  if (!r || 'chyba' in r || 'slovy' in r) return null;
  return texBod(r.x, r.y);
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

const cislo = (s: string | number): Zlomek => {
  if (typeof s === 'number') return zl(s);
  const p = precti(s);
  if (!p) throw new ChybaLF(`Číslu „${s}“ nerozumím.`);
  return zkrat(p.hodnota);
};
const bod = (b: [string | number, string | number]): [Zlomek, Zlomek] => [cislo(b[0]), cislo(b[1])];

export type ZadaniLF =
  /** hodnota funkce pro dané x, např. {{ typ: 'hodnota', predpis: 'y = 2x - 3', x: '4' }} */
  | { typ: 'hodnota'; predpis: string; x: string | number }
  /** tabulka hodnot, např. {{ typ: 'tabulka', predpis: 'y = 2x - 3', xs: [-1, 0, 1, 2], graf: true }} */
  | { typ: 'tabulka'; predpis: string; xs: (string | number)[]; graf?: boolean }
  /** graf ze dvou bodů */
  | { typ: 'graf'; predpis: string }
  /** průsečíky grafu s osami */
  | { typ: 'pruseciky'; predpis: string; co?: 'oba' | 'x' | 'y' }
  /** leží bod na grafu? */
  | { typ: 'naGrafu'; predpis: string; bod: [string | number, string | number] }
  /** pro které x má funkce hodnotu y */
  | { typ: 'hodnotaX'; predpis: string; y: string | number }
  /** předpis ze dvou bodů */
  | { typ: 'dvaBody'; body: [[string | number, string | number], [string | number, string | number]]; metoda?: MetodaDvou; jmena?: [string, string]; x?: string; y?: string; des?: boolean; zGrafu?: boolean }
  /** předpis po částech lineární funkce z lomené čáry */
  | { typ: 'poCastech'; body: [string | number, string | number][]; x?: string; y?: string; krokX?: number; krokY?: number; popisX?: string; popisY?: string }
  /** průsečík grafů dvou funkcí */
  | { typ: 'prusecik'; predpisy: [string, string] }
  /** rozbor funkce: k, q, rostoucí/klesající, průsečíky, graf */
  | { typ: 'rozbor'; predpis: string }
  /** je funkce lineární? přímá úměrnost? */
  | { typ: 'rozpoznej'; predpis: string }
  /** je tabulka tabulkou lineární funkce? */
  | { typ: 'tabulkaRozpoznej'; xs: (string | number)[]; ys: (string | number)[]; x?: string; y?: string };

export function resLF(zd: ZadaniLF): { r: ReseniLF; titulek: string[] } {
  switch (zd.typ) {
    case 'hodnota': {
      const f = prectiPredpis(zd.predpis);
      const x0 = cislo(zd.x);
      return { r: hodnotaPostup(f, x0), titulek: ['hodnota funkce ', texZadaniLF(f), ` pro `, `${f.x} = ${tc(x0, f.des)}`] };
    }
    case 'tabulka': {
      const f = prectiPredpis(zd.predpis);
      return { r: tabulkaPostup(f, zd.xs.map(cislo), { graf: zd.graf }), titulek: ['tabulka hodnot funkce ', texZadaniLF(f)] };
    }
    case 'graf': {
      const f = prectiPredpis(zd.predpis);
      return { r: grafPostup(f), titulek: ['graf funkce ', texZadaniLF(f)] };
    }
    case 'pruseciky': {
      const f = prectiPredpis(zd.predpis);
      const co = zd.co ?? 'oba';
      return { r: prusecikyPostup(f, co), titulek: [co === 'oba' ? 'průsečíky grafu funkce ' : `průsečík grafu funkce `, texZadaniLF(f), co === 'oba' ? ' s osami' : ` s osou ${co === 'x' ? f.x : f.y}`] };
    }
    case 'naGrafu': {
      const f = prectiPredpis(zd.predpis);
      const [bx, by] = bod(zd.bod);
      return { r: naGrafuPostup(f, bx, by), titulek: ['leží bod ', `B${texBod(bx, by, f.des)}`, ' na grafu funkce ', texZadaniLF(f), '?'] };
    }
    case 'hodnotaX': {
      const f = prectiPredpis(zd.predpis);
      const y0 = cislo(zd.y);
      return { r: hodnotaXPostup(f, y0), titulek: ['pro které ', f.x, ' má funkce ', texZadaniLF(f), ' hodnotu ', tc(y0, f.des), '?'] };
    }
    case 'dvaBody': {
      const A = bod(zd.body[0]);
      const B = bod(zd.body[1]);
      const r = dvaBodyPostup(A, B, { metoda: zd.metoda, jmena: zd.jmena, x: zd.x, y: zd.y, des: zd.des, graf: !zd.zGrafu });
      if (zd.zGrafu) {
        const [nA, nB] = zd.jmena ?? ['A', 'B'];
        const g = grafFunkci([r.f], [
          { x: num(A[0]), y: num(A[1]), jmeno: nA, barva: 0 },
          { x: num(B[0]), y: num(B[1]), jmeno: nB, barva: 0 },
        ], { legenda: false });
        r.kroky.unshift({ popis: `Z grafu přečti dva body, které leží přesně v mřížce: ${$(`${nA}${texBod(A[0], A[1], r.f.des)}`)} a ${$(`${nB}${texBod(B[0], B[1], r.f.des)}`)}. Nejvýhodnější je průsečík s osou ${$(r.f.y)}: z něj rovnou přečteš ${$('q')}.`, grafFunkce: g });
        return { r, titulek: ['předpis lineární funkce z grafu'] };
      }
      return { r, titulek: ['předpis lineární funkce, jejíž graf prochází body ', r.zadaniTex, zd.metoda === 'soustava' ? ' (soustavou rovnic)' : ''] };
    }
    case 'poCastech': {
      const r = poCastechPostup(zd.body.map(bod), zd);
      return { r, titulek: ['předpis po částech lineární funkce z grafu'] };
    }
    case 'prusecik': {
      const f = prectiPredpis(zd.predpisy[0]);
      const g = prectiPredpis(zd.predpisy[1], { y: f.y });
      return { r: prusecikDvouPostup(f, g), titulek: ['průsečík grafů funkcí ', texZadaniLF(f), ' a ', texZadaniLF(g)] };
    }
    case 'rozbor': {
      const f = prectiPredpis(zd.predpis);
      return { r: rozborPostup(f), titulek: ['vlastnosti funkce ', texZadaniLF(f)] };
    }
    case 'rozpoznej': {
      const r = rozpoznejPostup(zd.predpis);
      return { r, titulek: ['je funkce ', r.zadaniTex, ' lineární? Je to přímá úměrnost?'] };
    }
    case 'tabulkaRozpoznej': {
      const r = tabulkaRozpoznejPostup(zd.xs.map(cislo), zd.ys.map(cislo), zd);
      return { r, titulek: ['patří tabulka lineární funkci?'] };
    }
  }
}

