// Generátor příkladů k tématu 2.40 (grafy a diagramy). Úrovně podle metodické podpory RVP ZV 2025
// u MAT-MAT-004-ZV9-011:
//   Na začátku: „Čte a vytvoří grafický záznam souboru dat (tabulky, grafy, schémata, Vennovy diagramy
//     pro dvě i tři množiny).“, „Získá informace z organizovaného souboru dat“: hodnota a rozdíl ze
//     sloupcového diagramu, součet, četnost z dat, hodnota ze spojnicového grafu, čtení z Vennova diagramu;
//   Na cestě: „Získá informace z organizovaného souboru dat.“ a výpočty, které k tomu vedou: relativní
//     četnost v procentech, úhel výseče, počet z procent v kruhovém diagramu, největší nárůst a pokles ve
//     spojnicovém grafu, body nad hranicí v bodovém grafu, doplnění Vennova diagramu, volba grafu (ČŠI);
//   Splněno: „Získá data ze sloupcového, kruhového a Vennova diagramu a ze spojnicových grafů a bodových
//     grafů.“, „Popíše vztahy v rámci zobrazení dat.“, „Řeší úlohy z reálného života“: počet z úhlu výseče,
//     chybějící výseč, průnik ze známého počtu „v žádné“, oblast Vennova diagramu tří množin, druh
//     závislosti v bodovém grafu, kolikrát víc.
// Data jsou smyšlená (ankety ve třídě, měření), výpočty dělá knihovna grafy.ts, aby se generátor
// nerozešel s výkladem a kalkulačkou.

import {
  NAZVY_GRAFU,
  cT,
  cX,
  druhZavislosti,
  hodnotaPostup,
  kolikratPostup,
  nejvetsiZmenaPostup,
  oblasti2,
  oblasti3,
  oblastiVenn,
  pocetBoduPostup,
  procento,
  rozdilPostup,
  soucetPostup,
  tabulkaCetnosti,
  tabulkaPostup,
  uhelPostup,
  venn2Postup,
  venn3Postup,
  vennCteniPostup,
  volbaGrafuPostup,
  zKruhuPostup,
  zavislostPostup,
  zmeny,
  type DiagramZadani,
  type DruhGrafu,
  type Osa,
  type ReseniG,
} from './grafy.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Kontexty

interface KontextK {
  znak: string;
  otazka: string;
  kategorie: string[];
  kdo: string;
  /** tvar „kolik žáků“ (2. pád množného čísla) */
  jednotka: string;
  /** „Každý žák zvolil“ */
  kazdy: string;
}
const KATEGORIE: KontextK[] = [
  { znak: 'oblíbený sport', otazka: 'jaký sport mají nejraději', kategorie: ['fotbal', 'florbal', 'volejbal', 'basketbal', 'tenis'], kdo: 'žáci', jednotka: 'žáků', kazdy: 'Každý žák zvolil' },
  { znak: 'cesta do školy', otazka: 'jak se dopravují do školy', kategorie: ['pěšky', 'autobus', 'kolo', 'auto', 'tramvaj'], kdo: 'žáci', jednotka: 'žáků', kazdy: 'Každý žák zvolil' },
  { znak: 'oblíbené ovoce', otazka: 'jaké ovoce mají nejraději', kategorie: ['jablko', 'banán', 'hruška', 'pomeranč', 'jahody'], kdo: 'žáci', jednotka: 'žáků', kazdy: 'Každý žák zvolil' },
  { znak: 'domácí zvíře', otazka: 'jaké domácí zvíře chtějí', kategorie: ['pes', 'kočka', 'rybičky', 'morče', 'papoušek'], kdo: 'děti', jednotka: 'dětí', kazdy: 'Každé dítě zvolilo' },
  { znak: 'oblíbený předmět', otazka: 'jaký předmět mají nejraději', kategorie: ['matematika', 'čeština', 'tělocvik', 'výtvarka', 'dějepis'], kdo: 'žáci', jednotka: 'žáků', kazdy: 'Každý žák zvolil' },
  { znak: 'druh knihy', otazka: 'jaké knihy čtou nejraději', kategorie: ['fantasy', 'detektivky', 'komiksy', 'dobrodružné', 'naučné'], kdo: 'čtenáři', jednotka: 'čtenářů', kazdy: 'Každý čtenář zvolil' },
];

interface KontextC {
  co: string;
  /** „Graf ukazuje teplotu vzduchu …“ (4. pád) */
  coAk: string;
  /** „v 6 h“, „v lednu“, „ve středu“ pro každou kategorii */
  kdy: string[];
  /** otázka na hodnotu v daném okamžiku */
  otazka: (kdy: string) => string;
  kategorie: string[];
  popisX: string;
  popisY: string;
  /** jednotka hodnoty do políčka odpovědi (prázdná = počet) */
  jednotka: string;
  /** možné kroky svislé osy */
  kroky: number[];
  /** rozsah hodnot v dílcích: od, do */
  dilky: [number, number];
}
const CASOVE: KontextC[] = [
  { co: 'teplota vzduchu během dne', coAk: 'teplotu vzduchu během dne', kdy: ['v 6 h', 'v 8 h', 'v 10 h', 've 12 h', 've 14 h', 'v 16 h', 'v 18 h'], otazka: (k) => `Jaká byla teplota ${k}?`, kategorie: ['6 h', '8 h', '10 h', '12 h', '14 h', '16 h', '18 h'], popisX: 'čas', popisY: 'teplota (°C)', jednotka: '°C', kroky: [2, 5], dilky: [1, 6] },
  { co: 'počet návštěvníků knihovny', coAk: 'počet návštěvníků knihovny', kdy: ['v lednu', 'v únoru', 'v březnu', 'v dubnu', 'v květnu', 'v červnu'], otazka: (k) => `Kolik návštěvníků přišlo do knihovny ${k}?`, kategorie: ['leden', 'únor', 'březen', 'duben', 'květen', 'červen'], popisX: 'měsíc', popisY: 'počet návštěvníků', jednotka: 'návštěvníků', kroky: [20, 50, 100], dilky: [2, 8] },
  { co: 'tržba stánku s limonádou', coAk: 'tržbu stánku s limonádou', kdy: ['v pondělí', 'v úterý', 've středu', 've čtvrtek', 'v pátek', 'v sobotu', 'v neděli'], otazka: (k) => `Jaká byla tržba ${k}?`, kategorie: ['po', 'út', 'st', 'čt', 'pá', 'so', 'ne'], popisX: 'den', popisY: 'tržba (Kč)', jednotka: 'Kč', kroky: [100, 200, 500], dilky: [1, 8] },
  { co: 'počet aut na parkovišti', coAk: 'počet aut na parkovišti', kdy: ['v 7 h', 'v 9 h', 'v 11 h', 've 13 h', 'v 15 h', 'v 17 h'], otazka: (k) => `Kolik aut stálo na parkovišti ${k}?`, kategorie: ['7 h', '9 h', '11 h', '13 h', '15 h', '17 h'], popisX: 'čas', popisY: 'počet aut', jednotka: 'aut', kroky: [5, 10], dilky: [1, 8] },
];

interface KontextB {
  popisX: string;
  popisY: string;
  /** rozsah x: od, do, krok osy */
  osaX: Osa;
  /** y = a + b·x + šum (kladná, záporná závislost); u žádné závislosti náhodné y v rozsahu */
  a: number;
  b: number;
  sum: number;
  osaY: Osa;
  texty: [string, string];
  zavislost: 'kladna' | 'zaporna' | 'zadna';
  kdo: string;
}
const BODOVE: KontextB[] = [
  { popisX: 'výška (cm)', popisY: 'délka chodidla (cm)', osaX: [140, 180, 5], a: -6, b: 0.18, sum: 1.2, osaY: [18, 28, 1], texty: ['čím vyšší žák, tím delší chodidlo', 'čím vyšší žák, tím kratší chodidlo'], zavislost: 'kladna', kdo: 'žáků' },
  { popisX: 'hodiny učení', popisY: 'body v testu', osaX: [0, 10, 1], a: 12, b: 3.5, sum: 4, osaY: [0, 60, 10], texty: ['čím víc hodin učení, tím víc bodů', 'čím víc hodin učení, tím méně bodů'], zavislost: 'kladna', kdo: 'žáků' },
  { popisX: 'stáří auta (roky)', popisY: 'cena (tis. Kč)', osaX: [0, 12, 2], a: 400, b: -28, sum: 30, osaY: [0, 500, 100], texty: ['čím starší auto, tím vyšší cena', 'čím starší auto, tím nižší cena'], zavislost: 'zaporna', kdo: 'aut' },
  { popisX: 'hodiny u obrazovky', popisY: 'hodiny spánku', osaX: [0, 8, 1], a: 10, b: -0.45, sum: 0.5, osaY: [5, 11, 1], texty: ['čím víc hodin u obrazovky, tím víc spánku', 'čím víc hodin u obrazovky, tím méně spánku'], zavislost: 'zaporna', kdo: 'dětí' },
  { popisX: 'výška (cm)', popisY: 'body v testu z matematiky', osaX: [140, 180, 5], a: 0, b: 0, sum: 0, osaY: [0, 50, 10], texty: ['čím vyšší žák, tím víc bodů', 'čím vyšší žák, tím méně bodů'], zavislost: 'zadna', kdo: 'žáků' },
  { popisX: 'den narození v měsíci', popisY: 'počet sourozenců', osaX: [0, 30, 5], a: 0, b: 0, sum: 0, osaY: [0, 5, 1], texty: ['čím pozdější den narození, tím víc sourozenců', 'čím pozdější den narození, tím méně sourozenců'], zavislost: 'zadna', kdo: 'žáků' },
];

interface KontextV2 {
  m: [string, string];
  univerzum: string;
  /** „Ve třídě je“ */
  v: string;
  jednotka: string;
  kdo: string;
  /** „chodí na fotbal“, „chodí na florbal“ */
  ma: [string, string];
  /** „chodí jen na fotbal“ … */
  jen: [string, string];
  /** „chodí na oba kroužky“ */
  ob: string;
  /** „nechodí ani na jeden kroužek“ */
  ani: string;
  /** věta s počty: A, B a průnik („Na fotbal chodí 6 z nich, …“) */
  veta: (a: number, b: number, ab: number) => string;
  /** věta s počty bez průniku */
  vetaAB: (a: number, b: number) => string;
  /** věta o těch, kdo nejsou v žádné skupině */
  vetaMimo: (m: number) => string;
  /** „kdo ze třídy chodí na fotbal a kdo na florbal“ */
  popis: string;
}
const VENN2: KontextV2[] = [
  {
    m: ['fotbal', 'florbal'], univerzum: 'třída', v: 'Ve třídě je', jednotka: 'žáků', kdo: 'žáků',
    ma: ['chodí na fotbal', 'chodí na florbal'], jen: ['chodí jen na fotbal', 'chodí jen na florbal'], ob: 'chodí na oba kroužky', ani: 'nechodí ani na jeden z kroužků',
    veta: (a, b, ab) => `Na fotbal chodí ${a} z nich, na florbal ${b} a na oba kroužky ${ab}.`,
    vetaAB: (a, b) => `Na fotbal chodí ${a} z nich a na florbal ${b}.`,
    vetaMimo: (m) => `Na žádný z těchto kroužků nechodí ${m} z nich.`,
    popis: 'kdo ze třídy chodí na fotbal a kdo na florbal',
  },
  {
    m: ['angličtina', 'němčina'], univerzum: 'ročník', v: 'V ročníku je', jednotka: 'žáků', kdo: 'žáků',
    ma: ['se učí angličtinu', 'se učí němčinu'], jen: ['se učí jen angličtinu', 'se učí jen němčinu'], ob: 'se učí oba jazyky', ani: 'se neučí ani jeden z těchto jazyků',
    veta: (a, b, ab) => `Angličtinu se učí ${a} z nich, němčinu ${b} a oba jazyky ${ab}.`,
    vetaAB: (a, b) => `Angličtinu se učí ${a} z nich a němčinu ${b}.`,
    vetaMimo: (m) => `Ani jeden z těchto jazyků se neučí ${m} z nich.`,
    popis: 'kdo z ročníku se učí angličtinu a kdo němčinu',
  },
  {
    m: ['lyže', 'brusle'], univerzum: 'třída', v: 'Ve třídě je', jednotka: 'žáků', kdo: 'žáků',
    ma: ['umí lyžovat', 'umí bruslit'], jen: ['umí jen lyžovat', 'umí jen bruslit'], ob: 'umí lyžovat i bruslit', ani: 'neumí lyžovat ani bruslit',
    veta: (a, b, ab) => `Lyžovat umí ${a} z nich, bruslit ${b} a obojí ${ab}.`,
    vetaAB: (a, b) => `Lyžovat umí ${a} z nich a bruslit ${b}.`,
    vetaMimo: (m) => `Ani jedno neumí ${m} z nich.`,
    popis: 'kdo ze třídy umí lyžovat a kdo bruslit',
  },
  {
    m: ['sbor', 'divadlo'], univerzum: 'družina', v: 'V družině je', jednotka: 'dětí', kdo: 'dětí',
    ma: ['chodí do sboru', 'chodí do divadelního kroužku'], jen: ['chodí jen do sboru', 'chodí jen do divadelního kroužku'], ob: 'chodí do sboru i do divadelního kroužku', ani: 'nechodí ani do jednoho kroužku',
    veta: (a, b, ab) => `Do sboru chodí ${a} z nich, do divadelního kroužku ${b} a do obou ${ab}.`,
    vetaAB: (a, b) => `Do sboru chodí ${a} z nich a do divadelního kroužku ${b}.`,
    vetaMimo: (m) => `Ani do jednoho nechodí ${m} z nich.`,
    popis: 'kdo z družiny chodí do sboru a kdo do divadelního kroužku',
  },
];
const VENN3: { m: [string, string, string]; univerzum: string; v: string; jednotka: string; kdo: string }[] = [
  { m: ['pes', 'kočka', 'rybičky'], univerzum: 'třída', v: 'Ve třídě je', jednotka: 'žáků', kdo: 'žáků' },
  { m: ['fotbal', 'plavání', 'tenis'], univerzum: 'oddíl', v: 'V oddílu je', jednotka: 'dětí', kdo: 'dětí' },
  { m: ['angličtina', 'němčina', 'španělština'], univerzum: 'škola', v: 'Ve škole je', jednotka: 'žáků', kdo: 'žáků' },
];

const SITUACE: [string, DruhGrafu][] = [
  ['Teplota vzduchu měřená každou hodinu během jednoho dne.', 'spojnicovy'],
  ['Počet obyvatel obce v letech 2015 až 2024.', 'spojnicovy'],
  ['Výška fazole změřená na konci každého týdne.', 'spojnicovy'],
  ['Cena chleba na začátku každého měsíce během roku.', 'spojnicovy'],
  ['Jakou část rodinného rozpočtu tvoří jídlo, bydlení, doprava a ostatní výdaje.', 'kruhovy'],
  ['Jakou část hlasů dostal každý ze čtyř kandidátů do školního parlamentu.', 'kruhovy'],
  ['Z jakých částí (v procentech) se skládá směs ořechů v balíčku.', 'kruhovy'],
  ['Počet žáků v jednotlivých kroužcích školy.', 'sloupcovy'],
  ['Počet medailí, které na olympiádě získalo pět zemí.', 'sloupcovy'],
  ['Kolik knih přečetl každý z šesti kamarádů za prázdniny.', 'sloupcovy'],
  ['Výška a hmotnost každého žáka ve třídě.', 'bodovy'],
  ['Počet hodin učení a počet bodů v testu u každého žáka.', 'bodovy'],
  ['Stáří a cena dvaceti ojetých aut stejného typu.', 'bodovy'],
  ['Kolik žáků chodí na fotbal, kolik na plavání a kolik na obojí.', 'venn'],
  ['Kteří žáci mají doma psa, kteří kočku a kteří obojí.', 'venn'],
];

// ---------------------------------------------------------------------------
// Pomocné funkce

const zamichej = <T,>(rr: Rng, a: readonly T[]): T[] => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};

/** Náhodné rozdělení celku n na k kladných částí, každá násobkem jednotky u (n je násobkem u). */
function rozdel(rr: Rng, n: number, k: number, u = 1, min = 1): number[] {
  const kusy = n / u;
  for (let pokus = 0; pokus < 200; pokus++) {
    const rezy = new Set<number>();
    while (rezy.size < k - 1) rezy.add(rr.cislo(1, kusy - 1));
    const r = [0, ...[...rezy].sort((a, b) => a - b), kusy];
    const casti = r.slice(1).map((x, i) => (x - r[i]) * u);
    if (casti.every((c) => c >= min * u) && new Set(casti).size >= Math.min(k, 3)) return casti;
  }
  return Array.from({ length: k }, (_, i) => (i < k - 1 ? u : n - (k - 1) * u));
}

function vyberKategorie(rr: Rng, k: number): { ctx: KontextK; kat: string[] } {
  const ctx = rr.vyber(KATEGORIE);
  return { ctx, kat: zamichej(rr, ctx.kategorie).slice(0, k) };
}

const odpCislo = (n: number): Odpoved => ({ typ: 'cislo', hodnota: n });
function odpVel(hodnota: number, jednotka: '%' | '°', rady?: RadaOdpovedi[]): Odpoved {
  return { typ: 'velicina', hodnota: String(hodnota), jednotka, tex: jednotka === '%' ? `${cT(hodnota)}\\,\\%` : `${cT(hodnota)}^\\circ`, rady: rady?.length ? rady : undefined };
}

/** Krátký otisk textu (kontrolní test podle zadaniTex pozná, že se příklad opakuje). */
function otisk(t: string): string {
  let h = 0;
  for (let i = 0; i < t.length; i++) h = (Math.imul(h, 31) + t.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

function priklad(id: string, u: Uroven, slovni: string, r: ReseniG, odpoved: Odpoved, napoveda: string, diagram?: DiagramZadani, jednotka?: string): Priklad {
  return { id, uroven: u, slovni, zadaniTex: `${r.zadaniTex}\ \text{${otisk(slovni + JSON.stringify(diagram ?? ''))}}`, odpoved, reseni: [{ reseni: r }], jednotka, diagram, napoveda };
}

/** Sloupcový diagram s hodnotami jako násobky dílku. */
function sloupce(rr: Rng, k: number, malyKrok = false): { g: Extract<DiagramZadani, { druh: 'sloupcovy' }>; ctx: KontextK } {
  const { ctx, kat } = vyberKategorie(rr, k);
  const krok = malyKrok ? 1 : rr.vyber([1, 2, 5]);
  let h: number[];
  do h = kat.map(() => rr.cislo(1, krok === 1 ? 9 : 8) * krok);
  while (new Set(h).size < k);
  // osa o dílek nad nejvyšším sloupcem, nejvýš 10 dílků (každý dílek má popisek)
  return { g: { druh: 'sloupcovy', kategorie: kat, rady: [{ nazev: 'počet', hodnoty: h }], osa: [0, Math.max(...h) + krok, krok], popisY: `počet ${ctx.jednotka}`, popisX: ctx.znak }, ctx };
}

/** Spojnicový graf s hodnotami na mřížce. */
function spojnice(rr: Rng): { g: Extract<DiagramZadani, { druh: 'spojnicovy' }>; ctx: KontextC } {
  const ctx = rr.vyber(CASOVE);
  const krok = rr.vyber(ctx.kroky);
  const [lo, hi] = ctx.dilky;
  let d: number[];
  // sousední hodnoty se liší, největší nárůst a pokles jsou jednoznačné
  for (;;) {
    d = ctx.kategorie.map(() => rr.cislo(lo, hi));
    const z = zmeny(d);
    if (z.some((x) => x === 0)) continue;
    const max = Math.max(...z);
    const min = Math.min(...z);
    if (max <= 0 || min >= 0) continue;
    if (z.filter((x) => x === max).length > 1 || z.filter((x) => x === min).length > 1) continue;
    break;
  }
  const h = d.map((x) => x * krok);
  const osa: Osa = [0, (hi + 1) * krok, krok];
  return { g: { druh: 'spojnicovy', kategorie: ctx.kategorie, rady: [{ nazev: ctx.co, hodnoty: h }], osa, popisY: ctx.popisY, popisX: ctx.popisX }, ctx };
}

/** Body bodového grafu s danou závislostí (zřetelnou, nebo žádnou). */
function bodyGrafu(rr: Rng, c: KontextB): [number, number][] {
  const [x0, x1, kx] = c.osaX;
  const [y0, y1, ky] = c.osaY;
  const n = rr.cislo(10, 14);
  for (let pokus = 0; pokus < 500; pokus++) {
    const b: [number, number][] = [];
    const krokX = kx >= 5 ? 1 : 0.5;
    const krokY = ky >= 10 ? 1 : 0.5;
    for (let i = 0; i < n; i++) {
      const x = x0 + krokX * rr.cislo(1, Math.round((x1 - x0) / krokX) - 1);
      let y: number;
      if (c.zavislost === 'zadna') y = y0 + krokY * rr.cislo(1, Math.round((y1 - y0) / krokY) - 1);
      else y = Math.round((c.a + c.b * x + (rr.dalsi() * 2 - 1) * c.sum) / krokY) * krokY;
      if (y <= y0 || y >= y1) continue;
      if (b.some((p) => p[0] === x && p[1] === y)) continue;
      b.push([x, y]);
    }
    if (b.length < 9) continue;
    const d = druhZavislosti(b);
    if (d === c.zavislost && (d !== 'zadna' || Math.abs(korelaceB(b)) < 0.2)) return b;
  }
  throw new Error('bodový graf: nepodařilo se vygenerovat body');
}
function korelaceB(b: [number, number][]): number {
  const n = b.length;
  const mx = b.reduce((s, p) => s + p[0], 0) / n;
  const my = b.reduce((s, p) => s + p[1], 0) / n;
  let sxy = 0;
  let sxx = 0;
  let syy = 0;
  for (const [x, y] of b) {
    sxy += (x - mx) * (y - my);
    sxx += (x - mx) ** 2;
    syy += (y - my) ** 2;
  }
  return sxy / Math.sqrt(sxx * syy);
}

const seznamTxt = (a: string[]) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} a ${a.at(-1)}`);

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const sloupecHodnota: Gen = (rr, id, u) => {
  const { g, ctx } = sloupce(rr, rr.cislo(4, 5));
  const i = rr.cislo(0, g.kategorie.length - 1);
  const r = hodnotaPostup(g, i);
  return priklad(id, u, `Ve třídě zjišťovali, ${ctx.otazka}. Kolik ${ctx.jednotka} zvolilo „${g.kategorie[i]}“?`, r, odpCislo(r.hodnota), `Najdi sloupec „${g.kategorie[i]}“ a z jeho vrcholu jdi vodorovně na svislou osu. Pozor, jeden dílek je ${cX(g.osa[2])}.`, g, ctx.jednotka);
};

const sloupecRozdil: Gen = (rr, id, u) => {
  const { g, ctx } = sloupce(rr, rr.cislo(4, 5));
  const h = g.rady[0].hodnoty;
  let [i, j] = zamichej(rr, h.map((_, k) => k)).slice(0, 2);
  if (h[i] < h[j]) [i, j] = [j, i];
  const r = rozdilPostup(g, i, j);
  return priklad(id, u, `Ve třídě zjišťovali, ${ctx.otazka}. O kolik ${ctx.jednotka} víc zvolilo „${g.kategorie[i]}“ než „${g.kategorie[j]}“?`, r, odpCislo(r.rozdil), 'Přečti výšky obou sloupců a odečti menší od větší.', g, ctx.jednotka);
};

const sloupecSoucet: Gen = (rr, id, u) => {
  const { g, ctx } = sloupce(rr, rr.cislo(3, 5), true);
  const r = soucetPostup(g);
  return priklad(id, u, `Diagram ukazuje, ${ctx.otazka}. ${ctx.kazdy} jednu možnost. Kolik ${ctx.jednotka} odpovídalo celkem?`, r, odpCislo(r.soucet), 'Přečti výšky všech sloupců a sečti je.', g, ctx.jednotka);
};

const cetnostZDat: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, rr.cislo(3, 4));
  const n = rr.cislo(14, 20);
  const c = rozdel(rr, n, kat.length);
  const data = zamichej(rr, kat.flatMap((k, i) => Array(c[i]).fill(k)));
  const i = rr.cislo(0, kat.length - 1);
  const r = tabulkaPostup(ctx.znak, kat, c, { data });
  // poslední krok: odpověď na otázku
  r.kroky.push({ popis: `Četnost kategorie „${kat[i]}“ je ${'$'}${c[i]}${'$'}.` });
  r.zaverTex = `\\text{${kat[i]}}\\quad ${c[i]}`;
  return priklad(id, u, `${ctx.kdo === 'čtenáři' ? 'Čtenáři v knihovně odpovídali' : `${ctx.kdo === 'děti' ? 'Děti' : 'Žáci'} odpovídali`}, ${ctx.otazka}. Odpovědi: ${data.join(', ')}. Jaká je četnost odpovědi „${kat[i]}“?`, r, odpCislo(c[i]), `Četnost je počet, kolikrát se odpověď v datech objeví. Projdi odpovědi a u každé „${kat[i]}“ udělej čárku.`, undefined, 'krát');
};

const spojniceHodnota: Gen = (rr, id, u) => {
  const { g, ctx } = spojnice(rr);
  const i = rr.cislo(0, g.kategorie.length - 1);
  const r = hodnotaPostup(g, i);
  const jedn = ctx.jednotka;
  return priklad(id, u, `Graf ukazuje ${ctx.coAk}. ${ctx.otazka(ctx.kdy[i])}`, r, odpCislo(r.hodnota), `Najdi na vodorovné ose „${g.kategorie[i]}“, jdi svisle k bodu grafu a od něj vodorovně na svislou osu. Jeden dílek je ${cX(g.osa[2])}.`, g, jedn);
};

/** Vyplněný Vennův diagram dvou množin s náhodnými počty. */
function venn2Data(rr: Rng): { c: (typeof VENN2)[number]; o: number[]; celkem: number } {
  const c = rr.vyber(VENN2);
  const o = [rr.cislo(3, 12), rr.cislo(3, 12), rr.cislo(1, 7), rr.cislo(1, 6)];
  return { c, o, celkem: o.reduce((a, b) => a + b, 0) };
}

const vennCteni2: Gen = (rr, id, u) => {
  const { c, o } = venn2Data(rr);
  const d: Extract<DiagramZadani, { druh: 'venn' }> = { druh: 'venn', mnoziny: c.m, oblasti: o, univerzum: c.univerzum };
  const otazky: [string, number[], string][] = [
    [`Kolik ${c.kdo} ${c.ob}?`, [2], 'kdo patří do obou množin'],
    [`Kolik ${c.kdo} ${c.ma[0]}?`, [0, 2], `kdo ${c.ma[0]}`],
    [`Kolik ${c.kdo} ${c.jen[1]}?`, [1], `kdo ${c.jen[1]}`],
    [`Kolik ${c.kdo} ${c.ani}?`, [3], 'kdo nepatří do žádné množiny'],
    [`Kolik ${c.kdo} je celkem ve skupině „${c.univerzum}“?`, [0, 1, 2, 3], 'všichni'],
  ];
  const [text, ktere, otazka] = rr.vyber(otazky);
  const r = vennCteniPostup(d, ktere, otazka);
  return priklad(id, u, `Vennův diagram ukazuje, ${c.popis}. ${text}`, r, odpCislo(r.pocet), 'Každé číslo v diagramu patří jen do své části. Celý kruh je součet všech čísel uvnitř kruhu, i v průniku.', d, c.jednotka);
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const relativni: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, rr.cislo(3, 5));
  const n = rr.vyber([20, 25, 40, 50, 200]);
  const jednotka = n / [1, 2, 4, 5, 10, 20, 25, 50, 100].filter((d) => n % d === 0 && 100 % d === 0).reduce((a, b) => Math.max(a, b), 1);
  const c = rozdel(rr, n, kat.length, jednotka);
  const i = rr.cislo(0, kat.length - 1);
  const p = procento(c[i], n);
  const r = tabulkaPostup(ctx.znak, kat, c, { procenta: true });
  r.kroky = r.kroky.filter((k) => !k.diagram);
  r.kroky.push({ popis: `Relativní četnost odpovědi „${kat[i]}“:`, latex: `\\frac{${c[i]}}{${n}} = ${cT(c[i] / n)} = ${cT(p)}\\,\\%` });
  r.zaverTex = `\\text{${kat[i]}} = ${cT(p)}\\,\\%`;
  const d = tabulkaCetnosti(ctx.znak, kat, c);
  return priklad(id, u, `Tabulka ukazuje, ${ctx.otazka}. Jaká je relativní četnost odpovědi „${kat[i]}“ v procentech?`, r, odpVel(p, '%', [{ hodnota: String(c[i]), zprava: 'To je četnost (počet). Relativní četnost je četnost dělená počtem všech odpovědí, v procentech krát 100.' }]), `Sečti všechny četnosti. Pak vyděl četnost odpovědi „${kat[i]}“ tímto součtem a vynásob stem.`, d, '%');
};

const uhelVysece: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, rr.cislo(3, 5));
  const n = rr.vyber([12, 18, 20, 24, 30, 36, 40, 45, 60, 72]);
  const c = rozdel(rr, n, kat.length);
  const i = rr.cislo(0, kat.length - 1);
  const r = uhelPostup(kat, c, i);
  const p = procento(c[i], n);
  const rady: RadaOdpovedi[] = [];
  if (Math.abs(p - r.uhel) > 0.2) rady.push({ hodnota: String(Math.round(p * 10) / 10), tolerance: '0.06', zprava: 'To je relativní četnost v procentech. Úhel dostaneš, když tuto část vezmeš z celého kruhu, tedy z $360^\\circ$.' });
  return priklad(id, u, `Výsledky ankety, ${ctx.otazka}, chce třída nakreslit do kruhového diagramu. Jaký středový úhel bude mít výseč „${kat[i]}“?`, r, odpVel(r.uhel, '°', rady), 'Spočítej celek (součet všech četností). Výseč dostane takovou část z 360°, jakou částí celku je její četnost.', tabulkaCetnosti(ctx.znak, kat, c), '°');
};

const zProcent: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, rr.cislo(3, 5));
  const p = rozdel(rr, 100, kat.length, 5);
  const celek = rr.cislo(2, 15) * 20;
  const i = rr.cislo(0, kat.length - 1);
  const r = zKruhuPostup({ kategorie: kat, hodnoty: p, jednotky: 'procenta', celek, i, coCelek: ctx.jednotka });
  const d: DiagramZadani = { druh: 'kruhovy', kategorie: kat, hodnoty: p, popisky: 'procenta' };
  return priklad(id, u, `Kruhový diagram ukazuje, ${ctx.otazka}. Odpovídalo ${celek} ${ctx.jednotka}. Kolik ${ctx.jednotka} zvolilo „${kat[i]}“?`, r, odpCislo(r.pocet), `Procento je setina celku. Vypočítej ${cX(p[i])} % z ${celek}.`, d, ctx.jednotka);
};

const spojniceZmena: Gen = (rr, id, u) => {
  const { g, ctx } = spojnice(rr);
  const co = rr.vyber(['narust', 'pokles'] as const);
  const r = nejvetsiZmenaPostup(g, co);
  const kat = g.kategorie;
  const vsechny = kat.slice(1).map((k, j) => `${kat[j]} až ${k}`);
  const spravny = vsechny[r.i];
  const moznosti = [spravny, ...zamichej(rr, vsechny.filter((x) => x !== spravny)).slice(0, 3)];
  const serazene = vsechny.filter((x) => moznosti.includes(x));
  const o: Odpoved = { typ: 'volba', moznosti: serazene, spravne: serazene.indexOf(spravny) };
  r.zaverTex = `\\text{${spravny}}`;
  return priklad(id, u, `Graf ukazuje ${ctx.coAk}. Mezi kterými dvěma sousedními údaji hodnota nejvíc ${co === 'narust' ? 'vzrostla' : 'klesla'}?`, r, o, `Spočítej změnu mezi každými dvěma sousedními body (pozdější minus dřívější). V grafu je to nejstrmější úsek ${co === 'narust' ? 'nahoru' : 'dolů'}.`, g);
};

const bodyPocet: Gen = (rr, id, u) => {
  const c = rr.vyber(BODOVE.filter((b) => b.zavislost !== 'zadna'));
  let body: [number, number][] = [];
  let kandidati: (readonly ['x' | 'y', number])[] = [];
  // hranice na čáře mřížky, žádný bod přímo na ní, aspoň 2 body na každé straně
  const hledej = () => (['x', 'y'] as const).flatMap((osa) => {
    const [od, doo, k] = osa === 'x' ? c.osaX : c.osaY;
    const k0 = osa === 'x' ? 0 : 1;
    return Array.from({ length: Math.round((doo - od) / k) - 1 }, (_, j) => od + (j + 1) * k)
      .filter((h) => !body.some((b) => b[k0] === h) && body.filter((b) => b[k0] > h).length >= 2 && body.filter((b) => b[k0] < h).length >= 2)
      .map((h) => [osa, h] as const);
  });
  for (let pokus = 0; pokus < 50 && !kandidati.length; pokus++) {
    body = bodyGrafu(rr, c);
    kandidati = hledej();
  }
  if (!kandidati.length) throw new Error('bodový graf: žádná hranice');
  const g: Extract<DiagramZadani, { druh: 'bodovy' }> = { druh: 'bodovy', body, osaX: c.osaX, osaY: c.osaY, popisX: c.popisX, popisY: c.popisY };
  const [osa, h] = rr.vyber(kandidati);
  const znak = rr.vyber(['>', '<'] as const);
  const r = pocetBoduPostup(g, osa, znak, h);
  const nazev = (osa === 'x' ? c.popisX : c.popisY).replace(/ \(.*\)$/, '');
  const jednotka = (osa === 'x' ? c.popisX : c.popisY).match(/\((.*)\)/)?.[1];
  const hodnotaT = `${cX(h)}${jednotka ? ` ${jednotka}` : ''}`;
  return priklad(id, u, `Bodový graf ukazuje u každého z ${body.length} ${c.kdo} dvě hodnoty: ${c.popisX.replace(/ \(.*\)$/, '')} a ${c.popisY.replace(/ \(.*\)$/, '')}. U kolika ${c.kdo} je ${nazev} ${znak === '>' ? 'větší' : 'menší'} než ${hodnotaT}?`, r, odpCislo(r.pocet), `Na ose s veličinou „${nazev}“ najdi ${hodnotaT} a veď tudy čáru. Spočítej body na správné straně čáry.`, g, c.kdo);
};

const venn2Doplnit: Gen = (rr, id, u) => {
  const { c, o, celkem } = venn2Data(rr);
  const [a, b] = [o[0] + o[2], o[1] + o[2]];
  const r = venn2Postup({ mnoziny: c.m, univerzum: c.univerzum, celkem, a, b, ab: o[2] });
  const co = rr.cislo(0, 2);
  const otazka = co === 0 ? `Kolik ${c.kdo} ${c.ani}?` : `Kolik ${c.kdo} ${c.jen[co - 1]}?`;
  const vysl = co === 0 ? o[3] : co === 1 ? o[0] : o[1];
  r.kroky.push({ popis: `Odpověď: ${co === 0 ? 'mimo oba kruhy' : `jen ${c.m[co - 1]}`} je ${'$'}${vysl}${'$'}.` });
  r.zaverTex = `\\text{${co === 0 ? 'ani jedno' : `jen ${c.m[co - 1]}`}}\\quad ${vysl}`;
  const d: DiagramZadani = { druh: 'venn', mnoziny: c.m, oblasti: [null, null, o[2], null], univerzum: c.univerzum };
  return priklad(id, u, `${c.v} ${celkem} ${c.kdo}. ${c.veta(a, b, o[2])} ${otazka}`, r, odpCislo(vysl), 'Začni průnikem. Kdo je v obou skupinách, je započítaný v obou číslech. Jen v jedné skupině je proto počet skupiny minus průnik.', d, c.jednotka);
};

const volbaGrafu: Gen = (rr, id, u) => {
  const [situace, druh] = rr.vyber(SITUACE);
  const ostatni = zamichej(rr, (Object.keys(NAZVY_GRAFU) as DruhGrafu[]).filter((d) => d !== druh)).slice(0, 3);
  const druhy = (Object.keys(NAZVY_GRAFU) as DruhGrafu[]).filter((d) => d === druh || ostatni.includes(d));
  const r = volbaGrafuPostup(situace, druh);
  const moznosti = druhy.map((d) => NAZVY_GRAFU[d].charAt(0).toUpperCase() + NAZVY_GRAFU[d].slice(1));
  return priklad(id, u, `Který graf se nejlépe hodí pro tato data? ${situace}`, r, { typ: 'volba', moznosti, spravne: druhy.indexOf(druh) }, 'Data v čase: spojnicový graf. Části celku: kruhový diagram. Porovnání kategorií: sloupcový diagram. Dvě čísla u každého jedince: bodový graf. Překrývající se skupiny: Vennův diagram.');
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const zUhlu: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, rr.cislo(3, 5));
  const [jedn, nasobek] = rr.vyber([
    [30, 12],
    [36, 10],
    [45, 8],
    [60, 6],
  ] as const);
  const uhly = rozdel(rr, 360, kat.length, jedn);
  const celek = rr.cislo(1, 6) * nasobek * (nasobek < 10 ? 2 : 1);
  const i = rr.cislo(0, kat.length - 1);
  const r = zKruhuPostup({ kategorie: kat, hodnoty: uhly, jednotky: 'uhly', celek, i, coCelek: ctx.jednotka });
  const d: DiagramZadani = { druh: 'kruhovy', kategorie: kat, hodnoty: uhly, popisky: 'uhly' };
  return priklad(id, u, `Kruhový diagram ukazuje, ${ctx.otazka}. U výsečí jsou středové úhly. Odpovídalo ${celek} ${ctx.jednotka}. Kolik ${ctx.jednotka} zvolilo „${kat[i]}“?`, r, odpCislo(r.pocet), `Celý kruh (360°) je všech ${celek} ${ctx.jednotka}. Výseč s úhlem ${uhly[i]}° je ${uhly[i]}/360 kruhu.`, d, ctx.jednotka);
};

const chybejiciVysec: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, rr.cislo(3, 5));
  const p = rozdel(rr, 100, kat.length, 5);
  const celek = rr.cislo(2, 15) * 20;
  const i = rr.cislo(0, kat.length - 1);
  const hodnoty = p.map((x, j) => (j === i ? null : x));
  const r = zKruhuPostup({ kategorie: kat, hodnoty, jednotky: 'procenta', celek, i, coCelek: ctx.jednotka });
  const d: DiagramZadani = { druh: 'kruhovy', kategorie: kat, hodnoty: p, popisky: 'procenta', skryt: [i] };
  return priklad(id, u, `Kruhový diagram ukazuje, ${ctx.otazka}. U výseče „${kat[i]}“ se údaj smazal. Odpovídalo ${celek} ${ctx.jednotka}. Kolik ${ctx.jednotka} zvolilo „${kat[i]}“?`, r, odpCislo(r.pocet), 'Všechny výseče dohromady dají 100 %. Nejdřív dopočítej chybějící procento, pak počet z celku.', d, ctx.jednotka);
};

const venn2Prunik: Gen = (rr, id, u) => {
  const { c, o, celkem } = venn2Data(rr);
  const [a, b] = [o[0] + o[2], o[1] + o[2]];
  const r = venn2Postup({ mnoziny: c.m, univerzum: c.univerzum, celkem, a, b, mimo: o[3] });
  r.kroky.push({ popis: `Odpověď: v obou skupinách je ${'$'}${o[2]}${'$'}.` });
  r.zaverTex = `\\text{${c.m[0]} i ${c.m[1]}}\\quad ${o[2]}`;
  return priklad(id, u, `${c.v} ${celkem} ${c.kdo}. ${c.vetaAB(a, b)} ${c.vetaMimo(o[3])} Kolik ${c.kdo} ${c.ob}?`, r, odpCislo(o[2]), 'Spočítej, kolik jich je aspoň v jedné skupině (celek minus ti, kdo nejsou v žádné). Součet obou skupin je o průnik větší, protože průnik je v něm dvakrát.', { druh: 'venn', mnoziny: c.m, oblasti: [null, null, null, o[3]], univerzum: c.univerzum }, c.jednotka);
};

const venn3Oblast: Gen = (rr, id, u) => {
  const c = rr.vyber(VENN3);
  const o = [rr.cislo(3, 10), rr.cislo(3, 10), rr.cislo(2, 8), rr.cislo(1, 5), rr.cislo(1, 4), rr.cislo(1, 4), rr.cislo(1, 3), rr.cislo(0, 4)];
  const celkem = o.reduce((s, x) => s + x, 0);
  const v = { celkem, a: o[0] + o[3] + o[4] + o[6], b: o[1] + o[3] + o[5] + o[6], c: o[2] + o[4] + o[5] + o[6], ab: o[3] + o[6], ac: o[4] + o[6], bc: o[5] + o[6], abc: o[6] };
  if (oblasti3(v).join() !== o.join()) throw new Error('venn3: nesouhlasí oblasti');
  const r = venn3Postup({ mnoziny: c.m, univerzum: c.univerzum, ...v });
  const nazvy = oblastiVenn(c.m);
  const k = rr.vyber([0, 1, 2, 7]);
  r.kroky.push({ popis: `Odpověď: „${nazvy[k]}“ je ${'$'}${o[k]}${'$'}.` });
  r.zaverTex = `\\text{${nazvy[k]}}\\quad ${o[k]}`;
  const [A, B, C] = c.m;
  const otazka = k === 7 ? `Kolik ${c.kdo} není v žádné z těchto skupin?` : `Kolik ${c.kdo} je jen ve skupině „${c.m[k]}“?`;
  const d: DiagramZadani = { druh: 'venn', mnoziny: c.m, oblasti: [null, null, null, null, null, null, o[6], null], univerzum: c.univerzum };
  return priklad(
    id,
    u,
    `${c.v} ${celkem} ${c.kdo}. Počty ve skupinách: ${A} ${v.a}, ${B} ${v.b}, ${C} ${v.c}; ${A} i ${B} ${v.ab}, ${A} i ${C} ${v.ac}, ${B} i ${C} ${v.bc}; všechny tři ${v.abc}. Kdo patří do všech tří skupin, je započítaný i ve všech dvojicích. ${otazka}`,
    r,
    odpCislo(o[k]),
    'Vyplňuj diagram od středu: všechny tři, pak dvojice bez středu, pak „jen jedna“ a nakonec mimo všechny kruhy.',
    d,
    c.jednotka,
  );
};

const zavislost: Gen = (rr, id, u) => {
  const c = rr.vyber(BODOVE);
  const body = bodyGrafu(rr, c);
  const g: Extract<DiagramZadani, { druh: 'bodovy' }> = { druh: 'bodovy', body, osaX: c.osaX, osaY: c.osaY, popisX: c.popisX, popisY: c.popisY };
  const r = zavislostPostup(g, c.texty);
  return priklad(id, u, `Bodový graf ukazuje u ${body.length} ${c.kdo} dvě hodnoty: ${c.popisX.replace(/ \(.*\)$/, '')} a ${c.popisY.replace(/ \(.*\)$/, '')}. Jaký vztah mezi nimi graf ukazuje?`, r, { typ: 'volba', moznosti: r.moznosti, spravne: r.spravne }, 'Projdi graf zleva doprava. Stoupají body nahoru, klesají dolů, nebo jsou rozházené bez pořádku?', g);
};

const kolikrat: Gen = (rr, id, u) => {
  const { ctx, kat } = vyberKategorie(rr, 4);
  const krok = rr.vyber([2, 5, 10]);
  let h: number[];
  let i = 0;
  let j = 0;
  for (;;) {
    h = kat.map(() => rr.cislo(1, 8) * krok);
    const pary: [number, number][] = [];
    for (let a = 0; a < h.length; a++) for (let b = 0; b < h.length; b++) if (a !== b && h[a] % h[b] === 0 && h[a] / h[b] >= 2) pary.push([a, b]);
    if (new Set(h).size === h.length && pary.length) {
      [i, j] = rr.vyber(pary);
      break;
    }
  }
  const g: Extract<DiagramZadani, { druh: 'sloupcovy' }> = { druh: 'sloupcovy', kategorie: kat, rady: [{ nazev: 'počet', hodnoty: h }], osa: [0, 9 * krok, krok], popisY: `počet ${ctx.jednotka}`, popisX: ctx.znak };
  const r = kolikratPostup(g, i, j);
  return priklad(id, u, `Diagram ukazuje, ${ctx.otazka}. Kolikrát víc ${ctx.jednotka} zvolilo „${kat[i]}“ než „${kat[j]}“?`, r, odpCislo(r.podil), 'Přečti výšky obou sloupců (pozor na dílek) a vyděl je. „Kolikrát“ je dělení, „o kolik“ odčítání.', g, 'krát');
};

// ---------------------------------------------------------------------------

export const TYPY: Record<Uroven, [string, Gen][]> = {
  1: [
    ['sloupecHodnota', sloupecHodnota],
    ['sloupecRozdil', sloupecRozdil],
    ['sloupecSoucet', sloupecSoucet],
    ['cetnostZDat', cetnostZDat],
    ['spojniceHodnota', spojniceHodnota],
    ['vennCteni2', vennCteni2],
  ],
  2: [
    ['relativni', relativni],
    ['uhelVysece', uhelVysece],
    ['zProcent', zProcent],
    ['spojniceZmena', spojniceZmena],
    ['bodyPocet', bodyPocet],
    ['venn2Doplnit', venn2Doplnit],
    ['volbaGrafu', volbaGrafu],
  ],
  3: [
    ['zUhlu', zUhlu],
    ['chybejiciVysec', chybejiciVysec],
    ['venn2Prunik', venn2Prunik],
    ['venn3Oblast', venn3Oblast],
    ['zavislost', zavislost],
    ['kolikrat', kolikrat],
  ],
};

/** Příklad dané úrovně podle semínka; typ vynutí druh příkladu (kontrolní test). */
export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const typ = volby.typ;
  const rr = rng(seed * 7919 + uroven * 104729);
  const typy = TYPY[uroven];
  const t = typ ? typy.find(([n]) => n === typ) : typy[Math.floor(rr.dalsi() * typy.length)];
  if (!t) throw new Error(`generator-grafy: neznámý typ ${typ} na úrovni ${uroven}`);
  return t[1](rr, `grafy-${uroven}-${t[0]}-${seed}`, uroven);
}

