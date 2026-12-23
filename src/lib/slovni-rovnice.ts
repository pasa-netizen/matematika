// Slovní úlohy řešené rovnicí (téma 2.53): pohyb (proti sobě, za sebou, náskok, cesta tam a zpět),
// společná práce (dva nebo tři pracovníci, jeden začne dřív, přítok a odtok, doba jednoho z nich)
// a směsi (cena směsi, směs kusů, míchání roztoků, ředění vodou, míchání vody o různé teplotě).
// Každá úloha se řeší stejně: neznámou označ to, co nevíš, ostatní údaje zapiš do tabulky pomocí ní,
// sestav rovnici podle toho, co se rovná, vyřeš ji (knihovna rovnic z tématu 2.52, takže se postup
// nerozejde s kalkulačkou), dopočítej, na co se úloha ptá, ověř výsledek v textu úlohy a posuď, jestli
// dává smysl. Zadání úlohy se skládá z čísel i z textu tady, aby text a výpočet vždycky seděly.
//
// Postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic a nerovnic.“, Splněno: „Řeší
//     úlohy včetně úloh z reálného světa pomocí lineárních rovnic …“, „Interpretuje rovnice a jejich
//     řešení v rámci daného kontextu.“;
//   - Š. Lisý, Využití programu GeoGebra při řešení úloh o pohybu, BP PedF ZČU 2024 (podle Novotné 2000,
//     Blažkové 2017, Buřila 1985): dělení úloh podle kontextu na úlohy o pohybu, společné práci, směsích …;
//     postup „pochopení textu, rozbor, zápis rovnice, řešení, odpověď, zkouška“, zkoušku nedělat
//     dosazením do rovnice, „protože ta může být nesprávně sestavena“; tři typy úloh o pohybu (jeden
//     objekt, dva proti sobě, dva za sebou); proti sobě: „dva objekty se k sobě přibližují … rychlostí,
//     která se rovná součtu jejich jednotlivých rychlostí“, s = s1 + s2; za sebou: rychlejší se
//     přibližuje rozdílem rychlostí, dráhy se rovnají; příklad A–B 90 km, 70 km/h a 50 km/h:
//     70t + 50t = 90, t = 0,75 h = 45 min (52,5 km a 37,5 km); autobus v poledne 80 km/h, auto ve 13 h
//     130 km/h: 80(t + 1) = 130t, t = 1,6 h = 96 min, 208 km;
//   - J. Kuneš, Využití výpočetní techniky při řešení soustav rovnic ve výuce matematiky, BP PedF ZČU
//     2024 (podle Poláka 2014): společná práce C/t1 + C/t2 + … = C/t, části práce za jednotku času;
//     směsi x1 + x2 = x3, c1x1 + c2x2 = c3x3; zkouška „vzhledem k danému textu úlohy“; příklady: Petr
//     a Ondra 5 km, 3 km/h v 10.00, Ondra o 12 min později 5 km/h → v 10.45, 2,25 km od Petra; Plzeň –
//     Kolín 160 km, autobus 80 km/h, o půl hodiny později auto 130 km/h → 104 km od Plzně, ještě před
//     Kolínem; táta 4 h, syn 6 h na pokoj: x/4 + x/6 = 1 → 2,4 h = 2 h 24 min; zmrzlina 30 Kč a 40 Kč,
//     141 kopečků, 4 840 Kč → 80 a 61; 68% a 20% roztok na 4 l 50% → 2,5 l a 1,5 l;
//   - K. Hejdrychová, Strategie řešení slovních úloh v závislosti na aktuálnosti kontextu, DP PedF UK
//     2018 (ved. J. Novotná): typy úloh o pohybu (stejný směr, proti sobě, rozšíření posunutím startu),
//     společná práce (dělníci, přítoky a odtoky, stroje), směsi (roztoky, kapaliny o různých teplotách,
//     potraviny); zápis tabulkou v, t, s; nákladní auto v 8.30 20 km/h, osobní v 9.00 60 km/h:
//     20x = 60(x − 0,5), x = 0,75, v 9.15; dva pracovníci 45 a 67½ dne: (1/45 + 1/67,5)x = 1, x = 27;
//   - M. Schôffelová, Porozumění slovním úlohám o pohybu, DP PedF UK 2008: typické chyby – zpoždění
//     zapsané obráceně (t2 = t1 + 3 místo t2 = t1 − 3: kdo vyjel později, jede kratší dobu), záměna
//     s1 = s2 a s1 + s2 = s, převod minut na hodiny (opomenutí nebo opačná operace), násobení rychlosti
//     celkovým časem místo doby pohybu, vzorec s = v/t;
//   - E. Kafková, Příprava na výuku: Slovní úlohy o pohybu, ZŠ Dub nad Moravou 2020 (Lipka): žáci mají
//     „na vlastní oči“ vidět, „kdy se vzdálenosti pohybujících se objektů rovnají a kdy se sčítají
//     v celkovou dráhu“; s = v · t;
//   - Wikipedie: Kalorimetrická rovnice (m1c1(t − t1) = m2c2(t2 − t), izolovaná soustava, teplo neuniká),
//     Hmotnostní zlomek (w = m_složky / m_směsi, po vynásobení stem hmotnostní procenta).
// Výsledky testy porovnávají s příklady ze zdrojů (slovni-rovnice.test.ts).

import { resRovnici, texCislo, type ReseniRov } from './rovnice.ts';
import { zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import { textCas, texCas, textDoba, texDoba } from './cas.ts';
import type { ReseniZobrazeni } from './priklad.ts';

// ---------------------------------------------------------------------------
// Čísla

const z = (n: number): Zlomek => {
  for (const j of [1, 2, 4, 5, 8, 10, 20, 25, 40, 50, 100, 1000]) {
    if (Math.abs(n * j - Math.round(n * j)) < 1e-9) return zkrat(zl(Math.round(n * j), j));
  }
  throw new Error(`Číslo ${n} neumím převést na zlomek.`);
};
const plus = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j + b.c * a.j, a.j * b.j));
const minus = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j - b.c * a.j, a.j * b.j));
const krat = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.c, a.j * b.j));
const deleno = (a: Zlomek, b: Zlomek) => zkrat(zl(a.c * b.j * Math.sign(b.c), a.j * Math.abs(b.c)));
const hodnota = (a: Zlomek) => a.c / a.j;
const jeCele = (a: Zlomek) => a.j === 1;
const rovno = (a: Zlomek, b: Zlomek) => a.c * b.j === b.c * a.j;
const mensi = (a: Zlomek, b: Zlomek) => a.c * b.j < b.c * a.j;

/** Konečné desetinné číslo (nejvýš 3 místa)? */
function jeDes(a: Zlomek): boolean {
  let j = a.j;
  for (const p of [2, 5]) while (j % p === 0) j /= p;
  return j === 1 && 1000 % a.j === 0;
}
/** Číslo v LaTeXu: celé, desetinné (52{,}5), jinak zlomek. */
export const texQ = (a: Zlomek) => texCislo(a, jeDes(a));
/** Desetinné číslo bez LaTeXu: texCislo píše od 10 000 mezi tisíce „\,“ a desetinnou čárku jako „{,}“. */
const bezTex = (a: Zlomek) => texCislo(a, true).replaceAll('\\,', '').replace('{,}', ',');
/** Číslo do věty: 52,5; 12 350; zlomek jako 7/3. */
export function textQ(a: Zlomek): string {
  if (jeDes(a)) {
    const s = bezTex(a);
    const [c, d] = s.split(',');
    const cele = Math.abs(Number(c)) >= 10000 ? c.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : c;
    return d ? `${cele},${d}` : cele;
  }
  return `${a.c}/${a.j}`;
}
/** Číslo do popisu kroku: 0,2 jako text, zlomek vysázený mezi $…$. */
const vetaQ = (a: Zlomek) => (jeDes(a) ? textQ(a) : `$${texQ(a)}$`);
const tn = (n: number) => textQ(z(n));
const xn = (n: number) => texQ(z(n));
/** Číslo do zápisu rovnice, který čte prectiRovnici: 0,68; 7/3; (2/135). */
function zapisQ(a: Zlomek): string {
  if (jeCele(a)) return String(a.c);
  if (jeDes(a)) return bezTex(a);
  return `${a.c}/${a.j}`;
}
/** Hodnota ve větě s jednotkou: 45 min, 2 h 24 min, 52,5 km. */
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Doba v hodinách v LaTeXu, převedená na minuty: \frac{3}{4}\ \text{h} = 45\ \text{min}. */
function texHodiny(h: Zlomek): { tex: string; text: string; min: number | null } {
  const m = krat(h, zl(60));
  if (jeCele(h)) return { tex: `${h.c}\\ \\text{h}`, text: `${h.c} h`, min: h.c * 60 };
  const zac = `${texQ(h)}\\ \\text{h}`;
  if (jeCele(m)) return { tex: `${zac} = ${texDoba(m.c)}`, text: textDoba(m.c), min: m.c };
  const zaokr = Math.round(hodnota(m));
  return { tex: `${zac} \\doteq ${texDoba(zaokr)}`, text: `asi ${textDoba(zaokr)}`, min: null };
}
/** Doba v minutách jako zlomek hodiny: 12 min = 1/5 h. */
const hodinZMinut = (min: number) => zkrat(zl(min, 60));

const tvarH = (n: number) => (n === 1 ? 'hodinu' : n >= 2 && n <= 4 ? 'hodiny' : 'hodin');
const tvarDny = (a: Zlomek) => (!jeCele(a) ? 'dne' : a.c === 1 ? 'den' : a.c >= 2 && a.c <= 4 ? 'dny' : 'dní');

// ---------------------------------------------------------------------------
// Kdo a kde

export interface Ucastnik {
  /** 1. pád */
  n: string;
  /** 2. pád */
  g: string;
  /** 4. pád */
  a: string;
  /** 7. pád */
  s7: string;
  vyjel: string;
  jel: string;
  /** zájmeno ve 3. pádě: proti němu, proti ní */
  mu: string;
  /** zájmeno v 7. pádě: za ním, za ní */
  nim: string;
}
const m = (n: string, g: string, a: string, s7: string, vyjel = 'vyjel', jel = 'jel'): Ucastnik => ({ n, g, a, s7, vyjel, jel, mu: 'němu', nim: 'ním' });
const zen = (n: string, g: string, a: string, s7: string, vyjel = 'vyjela', jel = 'jela'): Ucastnik => ({ n, g, a, s7, vyjel, jel, mu: 'ní', nim: 'ní' });
export const UCASTNICI: Record<string, Ucastnik> = {
  auto: { n: 'osobní auto', g: 'osobního auta', a: 'osobní auto', s7: 'osobním autem', vyjel: 'vyjelo', jel: 'jelo', mu: 'němu', nim: 'ním' },
  nakladak: { n: 'nákladní auto', g: 'nákladního auta', a: 'nákladní auto', s7: 'nákladním autem', vyjel: 'vyjelo', jel: 'jelo', mu: 'němu', nim: 'ním' },
  autobus: m('autobus', 'autobusu', 'autobus', 'autobusem'),
  kamion: m('kamion', 'kamionu', 'kamion', 'kamionem'),
  traktor: m('traktor', 'traktoru', 'traktor', 'traktorem'),
  vlak: m('nákladní vlak', 'nákladního vlaku', 'nákladní vlak', 'nákladním vlakem'),
  rychlik: m('rychlík', 'rychlíku', 'rychlík', 'rychlíkem'),
  motorkar: m('motorkář', 'motorkáře', 'motorkáře', 'motorkářem'),
  cyklista: m('cyklista', 'cyklisty', 'cyklistu', 'cyklistou'),
  cyklistka: zen('cyklistka', 'cyklistky', 'cyklistku', 'cyklistkou'),
  chodec: m('chodec', 'chodce', 'chodce', 'chodcem', 'vyšel', 'šel'),
  turista: m('turista', 'turisty', 'turistu', 'turistou', 'vyšel', 'šel'),
  turistka: zen('turistka', 'turistky', 'turistku', 'turistkou', 'vyšla', 'šla'),
  bezec: m('běžec', 'běžce', 'běžce', 'běžcem', 'vyběhl', 'běžel'),
  bezkyne: zen('běžkyně', 'běžkyně', 'běžkyni', 'běžkyní', 'vyběhla', 'běžela'),
  petr: m('Petr', 'Petra', 'Petra', 'Petrem', 'vyšel', 'šel'),
  ondra: m('Ondra', 'Ondry', 'Ondru', 'Ondrou', 'vyšel', 'šel'),
};

export interface Misto {
  n: string;
  /** 2. pád */
  g: string;
  /** předložka z / ze */
  z: string;
}
export const MISTA: Record<string, Misto> = {
  a: { n: 'A', g: 'A', z: 'z' },
  b: { n: 'B', g: 'B', z: 'z' },
  lhota: { n: 'Lhota', g: 'Lhoty', z: 'ze' },
  ujezd: { n: 'Újezd', g: 'Újezdu', z: 'z' },
  hradek: { n: 'Hrádek', g: 'Hrádku', z: 'z' },
  zalesi: { n: 'Zálesí', g: 'Zálesí', z: 'ze' },
  kamenice: { n: 'Kamenice', g: 'Kamenice', z: 'z' },
  bukovec: { n: 'Bukovec', g: 'Bukovce', z: 'z' },
  podhradi: { n: 'Podhradí', g: 'Podhradí', z: 'z' },
  chata: { n: 'chata', g: 'chaty', z: 'z' },
  plzen: { n: 'Plzeň', g: 'Plzně', z: 'z' },
  praha: { n: 'Praha', g: 'Prahy', z: 'z' },
  kolin: { n: 'Kolín', g: 'Kolína', z: 'z' },
  tovarna: { n: 'továrna', g: 'továrny', z: 'z' },
};
const zMista = (mi: Misto) => `${mi.z} ${mi.g}`;
const ucastnik = (id: string) => {
  const u = UCASTNICI[id];
  if (!u) throw new Error(`Neznámý účastník ${id}`);
  return u;
};
const misto = (id: string) => {
  const u = MISTA[id];
  if (!u) throw new Error(`Neznámé místo ${id}`);
  return u;
};

export interface Pracovnik {
  n: string;
  sam: string;
  /** koncovka příčestí: vymaloval/vymalovala */
  l: string;
  mu: string;
  prisel: string;
}
const prac = (n: string, zena: boolean): Pracovnik => ({ n, sam: zena ? 'sama' : 'sám', l: zena ? 'a' : '', mu: zena ? 'jí' : 'mu', prisel: zena ? 'přišla' : 'přišel' });
export const PRACOVNICI: Record<string, Pracovnik> = {
  tata: prac('táta', false),
  syn: prac('syn', false),
  mama: prac('máma', true),
  dcera: prac('dcera', true),
  deda: prac('děda', false),
  babicka: prac('babička', true),
  jana: prac('Jana', true),
  petr: prac('Petr', false),
  eva: prac('Eva', true),
  tomas: prac('Tomáš', false),
};

/** Co se dělá při společné práci a v jakých jednotkách. */
export interface Cinnost {
  /** příčestí bez koncovky rodu: vymaloval */
  sloveso: string;
  co: string;
  /** otázka „Za jak dlouho …?“ (bez otazníku) */
  spolu: string;
  /** celá práce jako jednička: celý pokoj */
  celek: string;
  /** část práce: pokoje */
  cast: string;
}
export const CINNOSTI: Record<string, Cinnost> = {
  malovani: { sloveso: 'vymaloval', co: 'pokoj', spolu: 'Za jak dlouho pokoj vymalují, když budou malovat spolu', celek: 'celý pokoj', cast: 'pokoje' },
  sekani: { sloveso: 'posekal', co: 'trávník', spolu: 'Za jak dlouho trávník posekají, když budou sekat spolu', celek: 'celý trávník', cast: 'trávníku' },
  uklid: { sloveso: 'uklidil', co: 'byt', spolu: 'Za jak dlouho byt uklidí, když budou uklízet spolu', celek: 'celý byt', cast: 'bytu' },
  zahon: { sloveso: 'okopal', co: 'záhon', spolu: 'Za jak dlouho záhon okopou, když budou pracovat spolu', celek: 'celý záhon', cast: 'záhonu' },
};

// ---------------------------------------------------------------------------
// Zadání

export type JednotkaPrace = 'h' | 'min' | 'dny';

export type ZadaniSl =
  /** pohyb proti sobě; zpozdeni = o kolik minut později vyjede druhý; start = denní doba odjezdu prvního v minutách */
  | { typ: 'protiSobe'; s: number; v: [number, number]; zpozdeni?: number; start?: number; kdo?: [string, string]; mista?: [string, string] }
  /** pohyb za sebou: druhý vyjede ze stejného místa o zpozdeni minut později a dohání prvního; cil = délka trasy (km) */
  | { typ: 'zaSebou'; v: [number, number]; zpozdeni: number; start?: number; kdo?: [string, string]; misto?: string; cil?: number }
  /** pohyb za sebou s náskokem: oba vyrazí současně, první má náskok (km) */
  | { typ: 'naskok'; v: [number, number]; naskok: number; kdo?: [string, string] }
  /** cesta tam a zpátky stejnou cestou různou rychlostí, celkem minut */
  | { typ: 'tamZpet'; v: [number, number]; celkem: number; kdo?: string; mista?: [string, string] }
  /** společná práce: doby, za které by práci udělal každý sám; predem = kolik jednotek pracuje první sám, než se přidají ostatní */
  | { typ: 'prace'; doby: number[]; jednotka?: JednotkaPrace; kontext?: 'lide' | 'bazen' | 'tiskarny' | 'zednici'; lide?: string[]; cinnost?: string; predem?: number }
  /** přítok plní za pritok, odtok vypustí plný bazén za odtok (hodin); oba otevřené */
  | { typ: 'pritokOdtok'; pritok: number; odtok: number }
  /** spolu za spolu, první sám za prvni; za kolik by to udělal druhý sám */
  | { typ: 'dobaJednoho'; spolu: number; prvni: number; kontext?: 'lide' | 'bazen'; lide?: string[]; cinnost?: string }
  /** směs dvou druhů zboží za ceny (Kč/kg), celkem kg směsi za cena Kč/kg */
  | { typ: 'smesCena'; ceny: [number, number]; cena: number; celkem: number; zbozi?: string }
  /** kusy za dvě různé ceny: kolik kusů od každého, když kusu celkem a trzba Kč */
  | { typ: 'smesKusy'; ceny: [number, number]; kusu: number; trzba: number; kontext?: 'zmrzlina' | 'vstupenky' }
  /** smíchání dvou roztoků (procenta) na celkem litrů roztoku daného procenta */
  | { typ: 'roztok'; procenta: [number, number]; procento: number; celkem: number; latka?: string }
  /** ředění vodou: kolik vody přilít k mnozstvi litrů procento% roztoku, aby byl cil% */
  | { typ: 'redeni'; mnozstvi: number; procento: number; cil: number; latka?: string }
  /** smíchání vody: m litrů o teplotě t (°C); hledá se výsledná teplota */
  | { typ: 'teplota'; m: [number, number]; t: [number, number] }
  /** kolik litrů vody o teplotě t[1] přilít k m litrům o teplotě t[0], aby měla cil °C */
  | { typ: 'teplotaMnozstvi'; m: number; t: [number, number]; cil: number };

/** Jeden výsledek úlohy: hodnota v jednotce, jak ji ukázat a na co se ptá. */
export interface VysledekSl {
  /** krátký popis, na co se ptá (pro otázku v procvičování) */
  otazka: string;
  hodnota: Zlomek;
  jednotka: string;
  tex: string;
  /** denní doba v minutách od půlnoci, když je výsledek čas na hodinách */
  cas?: number;
  /** odpověď ano / ne */
  ano?: boolean;
}

/** Obrázek k úloze o pohybu: úsečka s místy a šipkami. */
export interface PohybObrazek {
  druh: 'protiSobe' | 'zaSebou' | 'naskok' | 'tamZpet';
  /** popisky míst */
  mista: [string, string];
  /** popisky účastníků s rychlostí */
  kdo: [string, string];
  /** vzdálenost míst (km), u náskoku náskok */
  s?: number;
  /** zpoždění druhého v minutách */
  zpozdeni?: number;
}

export interface ReseniSl extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** text úlohy, matematika mezi $…$ */
  uloha: string;
  /** úvaha: co je neznámá */
  uvaha: string;
  /** zápis rovnice pro knihovnu rovnic */
  rovnice: string;
  /** řešení rovnice */
  reseniRovnice: ReseniRov;
  koren: Zlomek;
  vysledky: VysledekSl[];
  odpoved: string;
  obrazek?: PohybObrazek;
  /** druh úlohy pro nápovědu: pohyb, práce, směs */
  druh: 'pohyb' | 'prace' | 'smes';
}

export class ChybaSl extends Error {}

const tabulka = (hlavicka: string[], radky: string[][], souhrn?: string[]) =>
  `\\begin{array}{l|${hlavicka.slice(1).map(() => 'c').join('')}} ${hlavicka.join(' & ')} \\\\ \\hline ${radky.map((r) => r.join(' & ')).join(' \\\\ ')}${souhrn ? ` \\\\ \\hline ${souhrn.join(' & ')}` : ''} \\end{array}`;
const tx = (s: string) => `\\text{${s}}`;

function vyres(rovnice: string): { r: ReseniRov; x: Zlomek } {
  const r = resRovnici(rovnice);
  if (r.druh !== 'jedno' || !r.koren) throw new ChybaSl('Rovnice nemá jedno řešení: zkontroluj zadání.');
  return { r, x: r.koren };
}

/** Součin v LaTeXu se závorkou kolem záporného nebo složeného čísla. */
const kratTex = (a: string, b: string) => `${a} \\cdot ${/^-|[+-]/.test(b) ? `\\left(${b}\\right)` : b}`;

// ---------------------------------------------------------------------------
// Pohyb proti sobě

function protiSobe(p: Extract<ZadaniSl, { typ: 'protiSobe' }>): ReseniSl {
  const [v1, v2] = p.v;
  const [u1, u2] = (p.kdo ?? ['auto', 'autobus']).map(ucastnik);
  const [A, B] = (p.mista ?? ['a', 'b']).map(misto);
  const zp = p.zpozdeni ?? 0;
  if (p.s <= 0 || v1 <= 0 || v2 <= 0 || zp < 0) throw new ChybaSl('Vzdálenost i rychlosti musí být kladné.');
  const zH = hodinZMinut(zp);
  const s = z(p.s);
  const druha = zp ? `O ${textDoba(zp)} později` : 'Ve stejnou chvíli';
  const prvni = p.start !== undefined ? `V ${textCas(p.start)} ${u1.vyjel} ${zMista(A)} ${u1.n}` : `${cap(zMista(A))} ${u1.vyjel} ${u1.n}`;
  const otazka =
    p.start !== undefined
      ? `V kolik hodin se potkají a jak daleko od ${A.g}?`
      : zp
        ? `Za jak dlouho po vyjetí ${u1.g} se potkají a jak daleko od ${A.g}?`
        : `Za jak dlouho se potkají a jak daleko od ${A.g}?`;
  const uloha = `Z ${A.g} do ${B.g} je to ${tn(p.s)} km. ${prvni} průměrnou rychlostí ${tn(v1)} km/h. ${druha} ${u2.vyjel} ${zMista(B)} proti ${u1.mu} ${u2.n} průměrnou rychlostí ${tn(v2)} km/h. ${otazka}`;
  const zT = texQ(zH);
  const t2 = zp ? `x - ${zT}` : 'x';
  const rovnice = zp ? `${v1}x + ${v2}(x - ${zapisQ(zH)}) = ${zapisQ(s)}` : `${v1}x + ${v2}x = ${zapisQ(s)}`;
  const { r, x } = vyres(rovnice);
  if (zp && !mensi(zH, x)) throw new ChybaSl(`${cap(u1.n)} dojede až do ${B.g} dřív, než ${u2.n} vyjede: úloha nemá smysl.`);
  const kroky: Krok[] = [];
  const uvaha = zp
    ? `Dobu jízdy ${u1.g} do setkání označ $x$ (v hodinách). ${cap(u2.n)} vyjel${u2.vyjel.endsWith('o') ? 'o' : u2.vyjel.endsWith('a') ? 'a' : ''} o ${textDoba(zp)} později, a tak jede o ${textDoba(zp)} kratší dobu.`
    : `Oba vyjeli ve stejnou chvíli, a tak do setkání jedou stejně dlouho. Tuto dobu označ $x$ (v hodinách).`;
  if (zp) {
    kroky.push({
      popis: `Rychlosti jsou v km/h, a tak počítej čas v hodinách. Zpoždění převeď na hodiny: hodina má 60 minut.`,
      latex: `${zp}\\ \\text{min} = ${texQ(zH)}\\ \\text{h}`,
    });
  }
  kroky.push({
    popis: `${uvaha} Zapiš údaje do tabulky. Dráhu každého spočítáš jako rychlost krát doba jízdy: $s = v \\cdot t$.`,
    latex: tabulka(
      ['', tx('rychlost (km/h)'), tx('doba (h)'), tx('dráha (km)')],
      [
        [tx(u1.n), xn(v1), 'x', `${v1}x`],
        [tx(u2.n), xn(v2), t2, zp ? `${v2}\\left(${t2}\\right)` : `${v2}x`],
      ],
    ),
  });
  kroky.push({
    popis: `Jedou proti sobě, a tak v okamžiku setkání ujeli dohromady celou vzdálenost ${tn(p.s)} km: $s_1 + s_2 = s$.`,
    latex: r.zadaniTex,
  });
  kroky.push(...r.kroky);
  const h = texHodiny(x);
  const s1 = krat(z(v1), x);
  const s2 = krat(z(v2), minus(x, zH));
  const vysledky: VysledekSl[] = [];
  let kdy: string;
  if (p.start !== undefined && h.min !== null) {
    const cas = p.start + h.min;
    if (cas >= 24 * 60) throw new ChybaSl('Setkání by vyšlo až na další den: zkontroluj zadání.');
    kroky.push({ popis: `${cap(u1.n)} jede do setkání ${h.text}. Vyjel${u1.vyjel.endsWith('o') ? 'o' : u1.vyjel.endsWith('a') ? 'a' : ''} v ${textCas(p.start)}:`, latex: `x = ${h.tex} \\qquad ${texCas(p.start)} + ${texDoba(h.min)} = ${texCas(cas)}` });
    vysledky.push({ otazka: 'V kolik hodin se potkají?', hodnota: z(cas), jednotka: '', tex: texCas(cas), cas });
    kdy = `v ${textCas(cas)}`;
  } else {
    kroky.push({ popis: 'Převeď dobu na hodiny a minuty:', latex: `x = ${h.tex}` });
    if (h.min !== null) vysledky.push({ otazka: zp ? `Za kolik minut po vyjetí ${u1.g} se potkají?` : 'Za kolik minut se potkají?', hodnota: z(h.min), jednotka: 'min', tex: `${h.min}\\ \\text{min}` });
    kdy = zp ? `${h.text} po vyjetí ${u1.g}` : `za ${h.text}`;
  }
  kroky.push({ popis: `Místo setkání: vzdálenost od ${A.g} je dráha, kterou do setkání ujede ${u1.n}.`, latex: `s_1 = ${kratTex(xn(v1), texQ(x))} = ${texQ(s1)}\\ \\text{km}` });
  vysledky.push({ otazka: `Jak daleko od ${A.g} se potkají?`, hodnota: s1, jednotka: 'km', tex: `${texQ(s1)}\\ \\text{km}` });
  kroky.push({
    popis: `Zkouška v textu úlohy: ${u2.n} ujede ${zp ? 'za kratší dobu ' : ''}zbytek cesty a obě dráhy dají dohromady celou vzdálenost. Místo setkání leží na trase mezi oběma místy, výsledek dává smysl.`,
    latex: `\\begin{gathered} s_2 = ${kratTex(xn(v2), zp ? `${texQ(x)} - ${zT}` : texQ(x))}${zp ? ` = ${kratTex(xn(v2), texQ(minus(x, zH)))}` : ''} = ${texQ(s2)}\\ \\text{km} \\\\ ${texQ(s1)} + ${texQ(s2)} = ${texQ(s)} \\end{gathered}`,
  });
  return {
    druh: 'pohyb',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${h.tex}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky,
    odpoved: `Potkají se ${kdy}, ${textQ(s1)} km od ${A.g}.`,
    obrazek: { druh: 'protiSobe', mista: [A.n, B.n], kdo: [`${u1.n} ${tn(v1)} km/h`, `${u2.n} ${tn(v2)} km/h`], s: p.s, zpozdeni: zp || undefined },
  };
}

// ---------------------------------------------------------------------------
// Pohyb za sebou: druhý vyjede později a dohání prvního

function zaSebou(p: Extract<ZadaniSl, { typ: 'zaSebou' }>): ReseniSl {
  const [v1, v2] = p.v;
  const [u1, u2] = (p.kdo ?? ['autobus', 'auto']).map(ucastnik);
  const A = misto(p.misto ?? 'a');
  if (v1 <= 0 || v2 <= 0 || p.zpozdeni <= 0) throw new ChybaSl('Rychlosti a zpoždění musí být kladné.');
  if (v2 <= v1) throw new ChybaSl('Druhý musí jet rychleji než první, jinak ho nikdy nedohoní.');
  const zH = hodinZMinut(p.zpozdeni);
  const zT = texQ(zH);
  const prvni = p.start !== undefined ? `V ${textCas(p.start)} ${u1.vyjel} ${zMista(A)} ${u1.n}` : `${cap(zMista(A))} ${u1.vyjel} ${u1.n}`;
  const cilText = p.cil ? ` Cíl cesty je ${tn(p.cil)} km od ${A.g}.` : '';
  const otazka = p.cil
    ? `Dohoní ${u2.n} ${u1.a} ještě před cílem? Když ano, jak daleko od ${A.g}?`
    : p.start !== undefined
      ? `V kolik hodin ${u2.n} dohoní ${u1.a} a jak daleko od ${A.g}?`
      : `Za jak dlouho od svého vyjetí ${u2.n} dohoní ${u1.a} a jak daleko od ${A.g}?`;
  const uloha = `${prvni} průměrnou rychlostí ${tn(v1)} km/h. O ${textDoba(p.zpozdeni)} později ${u2.vyjel} ze stejného místa stejným směrem ${u2.n} průměrnou rychlostí ${tn(v2)} km/h.${cilText} ${otazka}`;
  const rovnice = `${v1}(x + ${zapisQ(zH)}) = ${v2}x`;
  const { r, x } = vyres(rovnice);
  const t1 = plus(x, zH);
  const kroky: Krok[] = [];
  const uvaha = `Dobu jízdy ${u2.g} do chvíle, kdy dohoní ${u1.a}, označ $x$ (v hodinách). ${cap(u1.n)} vyjel${u1.vyjel.endsWith('o') ? 'o' : u1.vyjel.endsWith('a') ? 'a' : ''} o ${textDoba(p.zpozdeni)} dřív, a tak jede o ${textDoba(p.zpozdeni)} déle: $x + ${zT}$.`;
  kroky.push({ popis: 'Rychlosti jsou v km/h, a tak počítej čas v hodinách. Zpoždění převeď na hodiny:', latex: `${p.zpozdeni}\\ \\text{min} = ${zT}\\ \\text{h}` });
  kroky.push({
    popis: `${uvaha} Zapiš údaje do tabulky, dráha je rychlost krát doba jízdy.`,
    latex: tabulka(
      ['', tx('rychlost (km/h)'), tx('doba (h)'), tx('dráha (km)')],
      [
        [tx(u1.n), xn(v1), `x + ${zT}`, `${v1}\\left(x + ${zT}\\right)`],
        [tx(u2.n), xn(v2), 'x', `${v2}x`],
      ],
    ),
  });
  kroky.push({ popis: `Vyjeli ze stejného místa stejným směrem. Když ${u2.n} dohoní ${u1.a}, jsou na stejném místě: oba ujeli stejnou dráhu, $s_1 = s_2$.`, latex: r.zadaniTex });
  kroky.push(...r.kroky);
  const h = texHodiny(x);
  const s2 = krat(z(v2), x);
  const s1 = krat(z(v1), t1);
  const vysledky: VysledekSl[] = [];
  let kdy: string;
  if (p.start !== undefined && h.min !== null) {
    const cas = p.start + p.zpozdeni + h.min;
    if (cas >= 24 * 60) throw new ChybaSl('Setkání by vyšlo až na další den: zkontroluj zadání.');
    kroky.push({ popis: `${cap(u2.n)} jede ${h.text}. Vyjel${u2.vyjel.endsWith('o') ? 'o' : u2.vyjel.endsWith('a') ? 'a' : ''} v ${textCas(p.start + p.zpozdeni)}:`, latex: `x = ${h.tex} \\qquad ${texCas(p.start + p.zpozdeni)} + ${texDoba(h.min)} = ${texCas(cas)}` });
    if (!p.cil) vysledky.push({ otazka: `V kolik hodin ${u2.n} dohoní ${u1.a}?`, hodnota: z(cas), jednotka: '', tex: texCas(cas), cas });
    kdy = `v ${textCas(cas)}`;
  } else {
    kroky.push({ popis: 'Převeď dobu na hodiny a minuty:', latex: `x = ${h.tex}` });
    if (h.min !== null && !p.cil) vysledky.push({ otazka: `Za kolik minut od svého vyjetí ${u2.n} dohoní ${u1.a}?`, hodnota: z(h.min), jednotka: 'min', tex: `${h.min}\\ \\text{min}` });
    kdy = `${h.text} po svém vyjetí`;
  }
  kroky.push({ popis: `Vzdálenost od ${A.g}: dráha, kterou ujede ${u2.n}.`, latex: `s_2 = ${kratTex(xn(v2), texQ(x))} = ${texQ(s2)}\\ \\text{km}` });
  kroky.push({
    popis: `Zkouška v textu úlohy: ${u1.n} jede o ${textDoba(p.zpozdeni)} déle a musí ujet stejnou dráhu.`,
    latex: `s_1 = ${kratTex(xn(v1), `${texQ(x)} + ${zT}`)} = ${kratTex(xn(v1), texQ(t1))} = ${texQ(s1)}\\ \\text{km}`,
  });
  let odpoved: string;
  if (p.cil) {
    const ano = !mensi(z(p.cil), s2);
    kroky.push({
      popis: ano
        ? `Porovnej s délkou trasy: místo setkání je blíž než cíl, a tak ${u2.n} dohoní ${u1.a} ještě před cílem.`
        : `Porovnej s délkou trasy: rovnice dala místo setkání až za cílem. Tam už ${u1.n} nejede, a tak ho ${u2.n} před cílem nedohoní. Řešení rovnice tu nedává smysl.`,
      latex: `${texQ(s2)}\\ \\text{km} ${ano ? (rovno(s2, z(p.cil)) ? '=' : '<') : '>'} ${xn(p.cil)}\\ \\text{km}`,
    });
    vysledky.push({ otazka: `Dohoní ${u2.n} ${u1.a} ještě před cílem?`, hodnota: zl(ano ? 1 : 0), jednotka: '', tex: ano ? '\\text{ano}' : '\\text{ne}', ano });
    if (ano) vysledky.push({ otazka: `Jak daleko od ${A.g} ${u2.n} dohoní ${u1.a}?`, hodnota: s2, jednotka: 'km', tex: `${texQ(s2)}\\ \\text{km}` });
    odpoved = ano ? `Ano. ${cap(u2.n)} dohoní ${u1.a} ${kdy}, ${textQ(s2)} km od ${A.g}, ještě před cílem.` : `Ne. Do cíle ${u2.n} ${u1.a} nedohoní: rovnice by dala setkání až ${textQ(s2)} km od ${A.g}, za cílem.`;
  } else {
    vysledky.push({ otazka: `Jak daleko od ${A.g} ${u2.n} dohoní ${u1.a}?`, hodnota: s2, jednotka: 'km', tex: `${texQ(s2)}\\ \\text{km}` });
    odpoved = `${cap(u2.n)} dohoní ${u1.a} ${kdy}, ${textQ(s2)} km od ${A.g}.`;
  }
  return {
    druh: 'pohyb',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${h.tex}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky,
    odpoved,
    obrazek: { druh: 'zaSebou', mista: [A.n, p.cil ? 'cíl' : ''], kdo: [`${u1.n} ${tn(v1)} km/h`, `${u2.n} ${tn(v2)} km/h`], s: p.cil, zpozdeni: p.zpozdeni },
  };
}

// ---------------------------------------------------------------------------
// Pohyb za sebou s náskokem

function naskok(p: Extract<ZadaniSl, { typ: 'naskok' }>): ReseniSl {
  const [v1, v2] = p.v;
  const [u1, u2] = (p.kdo ?? ['chodec', 'cyklista']).map(ucastnik);
  if (v2 <= v1) throw new ChybaSl('Druhý musí jet rychleji než první, jinak ho nikdy nedohoní.');
  if (p.naskok <= 0) throw new ChybaSl('Náskok musí být kladný.');
  const uloha = `${cap(u1.n)} má před ${u2.s7} náskok ${tn(p.naskok)} km. Oba vyrazí ve stejnou chvíli stejným směrem: ${u1.n} průměrnou rychlostí ${tn(v1)} km/h, ${u2.n} rychlostí ${tn(v2)} km/h. Za kolik minut ${u2.n} dohoní ${u1.a} a kolik kilometrů do té doby ujede?`;
  const rovnice = `${v2}x = ${v1}x + ${zapisQ(z(p.naskok))}`;
  const { r, x } = vyres(rovnice);
  const uvaha = `Oba jedou stejně dlouho. Tuto dobu označ $x$ (v hodinách).`;
  const s2 = krat(z(v2), x);
  const s1 = krat(z(v1), x);
  const h = texHodiny(x);
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Zapiš údaje do tabulky.`,
      latex: tabulka(
        ['', tx('rychlost (km/h)'), tx('doba (h)'), tx('dráha (km)')],
        [
          [tx(u1.n), xn(v1), 'x', `${v1}x`],
          [tx(u2.n), xn(v2), 'x', `${v2}x`],
        ],
      ),
    },
    { popis: `${cap(u2.n)} musí ujet tolik co ${u1.n} a navíc náskok ${tn(p.naskok)} km: $s_2 = s_1 + ${xn(p.naskok)}$.`, latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Převeď dobu na minuty:', latex: `x = ${h.tex}` },
    { popis: `Dráha ${u2.g}:`, latex: `s_2 = ${kratTex(xn(v2), texQ(x))} = ${texQ(s2)}\\ \\text{km}` },
    { popis: `Zkouška v textu úlohy: ${u1.n} ujede méně, rozdíl musí být právě náskok.`, latex: `\\begin{gathered} s_1 = ${kratTex(xn(v1), texQ(x))} = ${texQ(s1)}\\ \\text{km} \\\\ ${texQ(s2)} - ${texQ(s1)} = ${xn(p.naskok)} \\end{gathered}` },
  ];
  const vysledky: VysledekSl[] = [];
  if (h.min !== null) vysledky.push({ otazka: `Za kolik minut ${u2.n} dohoní ${u1.a}?`, hodnota: z(h.min), jednotka: 'min', tex: `${h.min}\\ \\text{min}` });
  vysledky.push({ otazka: `Kolik kilometrů ujede ${u2.n}, než dohoní ${u1.a}?`, hodnota: s2, jednotka: 'km', tex: `${texQ(s2)}\\ \\text{km}` });
  return {
    druh: 'pohyb',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${h.tex}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky,
    odpoved: `${cap(u2.n)} dohoní ${u1.a} za ${h.text} a ujede přitom ${textQ(s2)} km.`,
    obrazek: { druh: 'naskok', mista: ['', ''], kdo: [`${u1.n} ${tn(v1)} km/h`, `${u2.n} ${tn(v2)} km/h`], s: p.naskok },
  };
}

// ---------------------------------------------------------------------------
// Cesta tam a zpátky

function tamZpet(p: Extract<ZadaniSl, { typ: 'tamZpet' }>): ReseniSl {
  const [v1, v2] = p.v;
  const u = ucastnik(p.kdo ?? 'cyklistka');
  const [A, B] = (p.mista ?? ['hradek', 'zalesi']).map(misto);
  if (v1 <= 0 || v2 <= 0 || p.celkem <= 0) throw new ChybaSl('Rychlosti i doba musí být kladné.');
  const T = hodinZMinut(p.celkem);
  const uloha = `${cap(u.n)} ${u.jel} ${zMista(A)} do ${B.g} průměrnou rychlostí ${tn(v1)} km/h a zpátky stejnou cestou rychlostí ${tn(v2)} km/h. Cesta tam a zpátky trvala celkem ${textDoba(p.celkem)}. Jak daleko je to ${zMista(A)} do ${B.g}?`;
  const rovnice = `x/${v1} + x/${v2} = ${zapisQ(T)}`;
  const { r, x } = vyres(rovnice);
  const uvaha = `Vzdálenost ${zMista(A)} do ${B.g} označ $x$ (v km). Tam i zpátky je dráha stejná, liší se rychlost a doba. Dobu spočítáš jako dráha děleno rychlostí: $t = \\frac{s}{v}$.`;
  const t1 = deleno(x, z(v1));
  const t2 = deleno(x, z(v2));
  const kroky: Krok[] = [
    { popis: 'Rychlosti jsou v km/h, a tak počítej čas v hodinách. Celkovou dobu převeď na hodiny:', latex: `${texDoba(p.celkem)} = ${p.celkem}\\ \\text{min} = ${texQ(T)}\\ \\text{h}` },
    {
      popis: `${uvaha} Zapiš údaje do tabulky.`,
      latex: tabulka(
        ['', tx('rychlost (km/h)'), tx('dráha (km)'), tx('doba (h)')],
        [
          [tx('tam'), xn(v1), 'x', `\\frac{x}{${v1}}`],
          [tx('zpátky'), xn(v2), 'x', `\\frac{x}{${v2}}`],
        ],
      ),
    },
    { popis: `Doba tam a doba zpátky dají dohromady celou dobu ${vetaQ(T)} h:`, latex: r.zadaniTex },
    ...r.kroky,
    {
      popis: 'Zkouška v textu úlohy: spočítej dobu tam a zpátky a sečti je.',
      latex: `\\begin{gathered} t_1 = ${texQ(x)} : ${xn(v1)} = ${texQ(t1)}\\ \\text{h} \\qquad t_2 = ${texQ(x)} : ${xn(v2)} = ${texQ(t2)}\\ \\text{h} \\\\ ${texQ(t1)} + ${texQ(t2)} = ${texQ(T)} \\end{gathered}`,
    },
  ];
  return {
    druh: 'pohyb',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${texQ(x)}\\ \\text{km}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [{ otazka: `Jak daleko je to ${zMista(A)} do ${B.g}?`, hodnota: x, jednotka: 'km', tex: `${texQ(x)}\\ \\text{km}` }],
    odpoved: `${cap(zMista(A))} do ${B.g} je to ${textQ(x)} km.`,
    obrazek: { druh: 'tamZpet', mista: [A.n, B.n], kdo: [`tam ${tn(v1)} km/h`, `zpátky ${tn(v2)} km/h`] },
  };
}

// ---------------------------------------------------------------------------
// Společná práce

const JEDNOTKY_PRACE: Record<JednotkaPrace, { zk: string; za1: string; tex: string }> = {
  h: { zk: 'h', za1: 'za 1 hodinu', tex: '\\text{h}' },
  min: { zk: 'min', za1: 'za 1 minutu', tex: '\\text{min}' },
  dny: { zk: 'dní', za1: 'za 1 den', tex: '\\text{dní}' },
};
const textJ = (a: Zlomek, j: JednotkaPrace) => (j === 'dny' ? `${textQ(a)} ${tvarDny(a)}` : `${textQ(a)} ${j}`);
const texJ = (a: Zlomek, j: JednotkaPrace) => (j === 'dny' ? `${texQ(a)}\\ \\text{${tvarDny(a)}}` : `${texQ(a)}\\ \\text{${j}}`);
/** Doba výsledku: hodiny převedené na h a min, minuty a dny jak jsou. */
function texDobaPrace(a: Zlomek, j: JednotkaPrace) {
  if (j === 'h') return texHodiny(a);
  if (j === 'min' && !jeCele(a)) {
    const s = krat(a, zl(60));
    return { tex: `${texQ(a)}\\ \\text{min}${jeCele(s) ? ` = ${Math.floor(hodnota(a))}\\ \\text{min}\\ ${s.c % 60}\\ \\text{s}` : ''}`, text: jeCele(s) ? `${Math.floor(hodnota(a))} min ${s.c % 60} s` : `${textQ(a)} min`, min: null };
  }
  return { tex: texJ(a, j), text: textJ(a, j), min: null };
}
/** Část práce za jednotku času: \frac{1}{4}, u 67,5: \frac{2}{135}. */
const zaJednotku = (d: Zlomek) => deleno(zl(1), d);
/** Člen rovnice: x/4, (2x)/135, x · 2/135. */
function clenPrace(d: Zlomek, cas = 'x'): { zapis: string; tex: string } {
  const q = zaJednotku(d);
  const k = q.c === 1 ? cas : `${q.c}${cas}`;
  const zapis = cas === 'x' ? (q.c === 1 ? `x/${q.j}` : `(${q.c}x)/${q.j}`) : q.c === 1 ? `(${cas})/${q.j}` : `${q.c}(${cas})/${q.j}`;
  return { zapis, tex: `\\frac{${k}}{${q.j}}` };
}

const PORADI = ['první', 'druhý', 'třetí'];
const PORADI_F = ['první', 'druhá', 'třetí'];
const PORADI_7 = ['prvním', 'druhým', 'třetím'];

function prace(p: Extract<ZadaniSl, { typ: 'prace' }>): ReseniSl {
  const j: JednotkaPrace = p.jednotka ?? (p.kontext === 'tiskarny' ? 'min' : p.kontext === 'zednici' ? 'dny' : 'h');
  const J = JEDNOTKY_PRACE[j];
  const kontext = p.kontext ?? 'lide';
  const d = p.doby.map(z);
  if (d.length < 2 || d.length > 3) throw new ChybaSl('Zadej doby dvou nebo tří pracovníků.');
  if (d.some((x) => x.c <= 0)) throw new ChybaSl('Doby musí být kladné.');
  const pred = p.predem ? z(p.predem) : null;
  if (pred && !mensi(pred, d[0])) throw new ChybaSl('První by práci dokončil dřív, než se přidají ostatní.');
  const lide = (p.lide ?? ['tata', 'syn', 'deda']).map((id) => PRACOVNICI[id] ?? prac(id, false));
  const c = CINNOSTI[p.cinnost ?? 'malovani'];
  const dt = d.map((x) => textJ(x, j));
  let uloha: string;
  let jmena: string[];
  let celek: string;
  let cast: string;
  let kdyHotovo: string;
  if (kontext === 'bazen') {
    jmena = d.map((_, i) => `${PORADI[i]} přítok`);
    celek = 'celý bazén';
    cast = 'bazénu';
    const doby = d.length === 3 ? `prvním přítokem za ${dt[0]}, druhým za ${dt[1]} a třetím za ${dt[2]}` : `prvním přítokem za ${dt[0]}, druhým za ${dt[1]}`;
    uloha = pred
      ? `Prázdný bazén se naplní samotným ${doby}. Nejdřív se ${textJ(pred, j)} napouštěl jen prvním přítokem, pak se otevřel${d.length === 3 ? 'y i další dva' : ' i druhý'}. Za jak dlouho od otevření ${d.length === 3 ? 'dalších přítoků' : 'druhého přítoku'} bude bazén plný?`
      : `Prázdný bazén se naplní samotným ${doby}. Za jak dlouho se naplní, když budou otevřené ${d.length === 3 ? 'všechny tři přítoky' : 'oba přítoky'} najednou?`;
    kdyHotovo = 'bude bazén plný';
  } else if (kontext === 'tiskarny') {
    jmena = d.map((_, i) => `${PORADI_F[i]} tiskárna`);
    celek = 'všechny letáky';
    cast = 'letáků';
    uloha = `Ve škole tisknou letáky na ples. ${d.length === 3 ? 'Tři tiskárny' : 'Dvě tiskárny'}: první by všechny letáky vytiskla sama za ${dt[0]}, druhá za ${dt[1]}${d.length === 3 ? ` a třetí za ${dt[2]}` : ''}. Za jak dlouho letáky vytisknou, když budou tisknout všechny najednou?`;
    kdyHotovo = 'budou letáky vytištěné';
  } else if (kontext === 'zednici') {
    jmena = d.map((_, i) => `${PORADI[i]} zedník`);
    celek = 'celá zeď';
    cast = 'zdi';
    uloha = `První zedník by sám postavil zeď za ${dt[0]}, druhý za ${dt[1]}${d.length === 3 ? ` a třetí za ${dt[2]}` : ''}. Za kolik dní zeď postaví, když budou pracovat společně?`;
    kdyHotovo = 'bude zeď hotová';
  } else {
    jmena = lide.slice(0, d.length).map((l) => l.n);
    celek = c.celek;
    cast = c.cast;
    const [l1, l2, l3] = lide;
    const ostatni = d.length === 3 ? `, ${l2.n} za ${dt[1]} a ${l3.n} za ${dt[2]}` : ` a ${l2.n} za ${dt[1]}`;
    uloha = pred
      ? `${cap(l1.n)} by ${l1.sam} ${c.sloveso}${l1.l} ${c.co} za ${dt[0]}${ostatni}. ${cap(l1.n)} začal${l1.l} pracovat ${l1.sam} a po ${textJ(pred, j)} ${l1.mu} ${d.length === 3 ? `přišli pomoct ${l2.n} a ${l3.n}` : `${l2.prisel} pomoct ${l2.n}`}. Za jak dlouho od té chvíle budou hotovi?`
      : `${cap(l1.n)} by ${l1.sam} ${c.sloveso}${l1.l} ${c.co} za ${dt[0]}${ostatni}. ${c.spolu}?`;
    kdyHotovo = 'budou hotovi';
  }
  const cleny = d.map((x, i) => (i === 0 && pred ? clenPrace(x, `x + ${zapisQ(pred)}`) : clenPrace(x)));
  const rovnice = `${cleny.map((k) => k.zapis).join(' + ')} = 1`;
  const { r, x } = vyres(rovnice);
  const uvaha = pred
    ? `Dobu společné práce označ $x$ (${J.zk === 'dní' ? 've dnech' : J.zk === 'min' ? 'v minutách' : 'v hodinách'}). ${cap(jmena[0])} pracuje o ${textJ(pred, j)} déle: $x + ${texQ(pred)}$.`
    : `Dobu společné práce označ $x$ (${J.zk === 'dní' ? 've dnech' : J.zk === 'min' ? 'v minutách' : 'v hodinách'}).`;
  const casy = d.map((_, i) => (i === 0 && pred ? `x + ${texQ(pred)}` : 'x'));
  const kroky: Krok[] = [
    {
      popis: `Celou práci (${celek}) ber jako $1$. Kdo by ji sám udělal za ${vetaQ(d[0])} ${j === 'dny' ? 'dní' : J.zk}, udělá ${J.za1} $\\frac{1}{${texQ(d[0])}}$ práce. ${uvaha} Zapiš do tabulky, jakou část práce kdo udělá.`,
      latex: tabulka(
        ['', tx(`sám (${J.zk})`), tx(J.za1), tx('doba práce'), tx('udělá část')],
        d.map((di, i) => {
          const q = zaJednotku(di);
          return [tx(jmena[i]), texQ(di), `\\frac{${q.c}}{${q.j}}`, casy[i], i === 0 && pred ? (q.c === 1 ? `\\frac{x + ${texQ(pred)}}{${q.j}}` : `\\frac{${q.c}\\left(x + ${texQ(pred)}\\right)}{${q.j}}`) : cleny[i].tex];
        }),
      ),
    },
    { popis: `Části, které udělají, dají dohromady celou práci, tedy $1$:`, latex: r.zadaniTex },
    ...r.kroky,
  ];
  const h = texDobaPrace(x, j);
  if (h.tex !== texJ(x, j)) kroky.push({ popis: 'Převeď výsledek:', latex: `x = ${h.tex}` });
  // zkouška: části
  const casti = d.map((di, i) => krat(i === 0 && pred ? plus(x, pred) : x, zaJednotku(di)));
  kroky.push({
    popis: `Zkouška v textu úlohy: spočítej, jakou část ${cast} udělá každý, a sečti je. Musí vyjít $1$, tedy ${celek}.`,
    latex: `\\begin{gathered} ${d.map((di, i) => `${i === 0 && pred ? `\\left(${texQ(x)} + ${texQ(pred)}\\right)` : texQ(x)} : ${texQ(di)} = ${texQ(casti[i])}`).join(' \\qquad ')} \\\\ ${casti.map(texQ).join(' + ')} = 1 \\end{gathered}`,
  });
  const nejrychlejsi = d.reduce((a, b) => (mensi(a, b) ? a : b));
  if (!pred) {
    kroky.push({
      popis: `Kontrola smyslu: společně musí být hotovi dřív než ten nejrychlejší sám.`,
      latex: `${texJ(x, j)} < ${texJ(nejrychlejsi, j)}`,
    });
  }
  const vysledky: VysledekSl[] = [];
  if (j === 'h' && jeCele(x)) vysledky.push({ otazka: `Za kolik hodin ${kdyHotovo}?`, hodnota: x, jednotka: 'h', tex: `${x.c}\\ \\text{h}` });
  else if (j === 'h' && h.min !== null) vysledky.push({ otazka: `Za kolik minut ${kdyHotovo}?`, hodnota: z(h.min), jednotka: 'min', tex: `${h.min}\\ \\text{min}` });
  else if (j !== 'h') vysledky.push({ otazka: `Za kolik ${j === 'dny' ? 'dní' : 'minut'} ${kdyHotovo}?`, hodnota: x, jednotka: j === 'dny' ? 'dní' : 'min', tex: texJ(x, j) });
  return {
    druh: 'prace',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${h.tex}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky,
    odpoved: pred
      ? kontext === 'bazen'
        ? `Od otevření ${d.length === 3 ? 'dalších přítoků' : 'druhého přítoku'} bude bazén plný za ${h.text}.`
        : `Od chvíle, kdy ${d.length === 3 ? `přišli pomoct ${lide[1].n} a ${lide[2].n}` : `${lide[1].prisel} pomoct ${lide[1].n}`}, budou hotovi za ${h.text}.`
      : `Společně ${kdyHotovo} za ${h.text}.`,
  };
}

function pritokOdtok(p: Extract<ZadaniSl, { typ: 'pritokOdtok' }>): ReseniSl {
  const a = z(p.pritok);
  const b = z(p.odtok);
  if (!mensi(a, b)) throw new ChybaSl('Odtok musí vypouštět pomaleji, než přítok napouští, jinak se bazén nikdy nenaplní.');
  const uloha = `Přítokem se prázdný bazén naplní za ${textJ(a, 'h')}. Odtokem se plný bazén vypustí za ${textJ(b, 'h')}. Někdo omylem nechal otevřený přítok i odtok. Za jak dlouho se prázdný bazén naplní?`;
  const ca = clenPrace(a);
  const cb = clenPrace(b);
  const rovnice = `${ca.zapis} - ${cb.zapis} = 1`;
  const { r, x } = vyres(rovnice);
  const uvaha = 'Dobu, za kterou se bazén naplní, označ $x$ (v hodinách). Přítok za tu dobu bazén plní, odtok z něj vodu zároveň vypouští.';
  const h = texHodiny(x);
  const pa = krat(x, zaJednotku(a));
  const pb = krat(x, zaJednotku(b));
  const kroky: Krok[] = [
    {
      popis: `Celý bazén ber jako $1$. ${uvaha}`,
      latex: tabulka(
        ['', tx('sám (h)'), tx('za 1 hodinu'), tx('za x hodin')],
        [
          [tx('přítok napustí'), texQ(a), texQ(zaJednotku(a)), ca.tex],
          [tx('odtok vypustí'), texQ(b), texQ(zaJednotku(b)), cb.tex],
        ],
      ),
    },
    { popis: 'Co přítok napustí, minus co odtok vypustí, je celý bazén:', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Převeď výsledek:', latex: `x = ${h.tex}` },
    { popis: 'Zkouška v textu úlohy: přítok napustí víc než jeden bazén, odtok část vypustí a zbude právě jeden plný bazén.', latex: `\\begin{gathered} ${texQ(x)} : ${texQ(a)} = ${texQ(pa)} \\qquad ${texQ(x)} : ${texQ(b)} = ${texQ(pb)} \\\\ ${texQ(pa)} - ${texQ(pb)} = 1 \\end{gathered}` },
    { popis: 'Kontrola smyslu: s otevřeným odtokem se bazén plní déle než samotným přítokem.', latex: `${texJ(x, 'h')} > ${texJ(a, 'h')}` },
  ];
  const vysledky: VysledekSl[] = [];
  if (jeCele(x)) vysledky.push({ otazka: 'Za kolik hodin se bazén naplní?', hodnota: x, jednotka: 'h', tex: `${x.c}\\ \\text{h}` });
  else if (h.min !== null) vysledky.push({ otazka: 'Za kolik minut se bazén naplní?', hodnota: z(h.min), jednotka: 'min', tex: `${h.min}\\ \\text{min}` });
  return { druh: 'prace', kroky, zadaniTex: r.zadaniTex, zaverTex: `x = ${h.tex}`, uloha, uvaha, rovnice, reseniRovnice: r, koren: x, vysledky, odpoved: `Bazén se naplní za ${h.text}.` };
}

function dobaJednoho(p: Extract<ZadaniSl, { typ: 'dobaJednoho' }>): ReseniSl {
  const t = z(p.spolu);
  const a = z(p.prvni);
  if (!mensi(t, a)) throw new ChybaSl('Společně musí být hotovi dřív, než by to zvládl první sám.');
  const bazen = p.kontext === 'bazen';
  const lide = (p.lide ?? ['tata', 'syn']).map((id) => PRACOVNICI[id] ?? prac(id, false));
  const c = CINNOSTI[p.cinnost ?? 'malovani'];
  const uloha = bazen
    ? `Dvěma přítoky najednou se prázdný bazén naplní za ${textJ(t, 'h')}. Samotným prvním přítokem by se naplnil za ${textJ(a, 'h')}. Za jak dlouho by se naplnil samotným druhým přítokem?`
    : `${cap(lide[0].n)} a ${lide[1].n} ${c.sloveso.replace(/l$/, 'li')} ${c.co} spolu za ${textJ(t, 'h')}. ${cap(lide[0].n)} by ${lide[0].sam} ${c.sloveso}${lide[0].l} ${c.co} za ${textJ(a, 'h')}. Za jak dlouho by to zvládl${lide[1].l} ${lide[1].n} ${lide[1].sam}?`;
  const druhy = bazen ? 'druhý přítok' : lide[1].n;
  const castA = krat(t, zaJednotku(a));
  const rovnice = `${zapisQ(castA)} + ${zapisQ(t)}x = 1`;
  const { r, x } = vyres(rovnice);
  if (x.c <= 0) throw new ChybaSl('Úloha nemá smysl.');
  const d2 = zaJednotku(x);
  const uvaha = `Kdybys jako $x$ označil/a dobu, kterou ${druhy} potřebuje ${bazen ? 'sám' : lide[1].sam}, byla by neznámá ve jmenovateli (to umíš až v tématu 2.56). Označ proto $x$ část ${bazen ? 'bazénu' : c.cast}, kterou ${druhy} udělá za 1 hodinu.`;
  const h = texHodiny(d2);
  const kroky: Krok[] = [
    {
      popis: `Celou práci ber jako $1$. ${uvaha} Za ${textJ(t, 'h')} udělá ${vetaQ(t)}krát víc.`,
      latex: tabulka(
        ['', tx('za 1 hodinu'), tx(`za ${textJ(t, 'h')}`)],
        [
          [tx(bazen ? 'první přítok' : lide[0].n), texQ(zaJednotku(a)), `${kratTex(texQ(t), texQ(zaJednotku(a)))} = ${texQ(castA)}`],
          [tx(druhy), 'x', `${texQ(t)}x`],
        ],
      ),
    },
    { popis: 'Obě části dají dohromady celou práci:', latex: r.zadaniTex },
    ...r.kroky,
    { popis: `${cap(druhy)} udělá za hodinu ${vetaQ(x)} práce. Celou práci (tedy $1$) udělá za tolik hodin, kolikrát se tato část vejde do jedničky:`, latex: `1 : ${texQ(x)} = ${texQ(d2)} \\qquad ${h.tex.includes('=') ? h.tex : `${texQ(d2)}\\ \\text{h}`}` },
    {
      popis: 'Zkouška v textu úlohy: spočítej, jakou část udělá každý za společnou dobu.',
      latex: `\\begin{gathered} ${texQ(t)} : ${texQ(a)} = ${texQ(castA)} \\qquad ${texQ(t)} : ${texQ(d2)} = ${texQ(deleno(t, d2))} \\\\ ${texQ(castA)} + ${texQ(deleno(t, d2))} = 1 \\end{gathered}`,
    },
  ];
  const vysledky: VysledekSl[] = [{ otazka: `Za kolik hodin by to zvládl ${druhy} sám?`, hodnota: d2, jednotka: 'h', tex: `${texQ(d2)}\\ \\text{h}` }];
  return { druh: 'prace', kroky, zadaniTex: r.zadaniTex, zaverTex: `${tx(druhy)}: ${texQ(d2)}\\ \\text{h}`, uloha, uvaha, rovnice, reseniRovnice: r, koren: x, vysledky, odpoved: bazen ? `Samotným druhým přítokem by se bazén naplnil za ${h.text}.` : `${cap(lide[1].n)} by to ${lide[1].sam} zvládl${lide[1].l} za ${h.text}.` };
}

// ---------------------------------------------------------------------------
// Směsi

export const ZBOZI: Record<string, { g: string; drazsi: string; levnejsi: string }> = {
  bonbony: { g: 'bonbonů', drazsi: 'dražších bonbonů', levnejsi: 'levnějších bonbonů' },
  kava: { g: 'kávy', drazsi: 'dražší kávy', levnejsi: 'levnější kávy' },
  caj: { g: 'čaje', drazsi: 'dražšího čaje', levnejsi: 'levnějšího čaje' },
  orechy: { g: 'ořechů', drazsi: 'dražších ořechů', levnejsi: 'levnějších ořechů' },
  jablka: { g: 'jablek', drazsi: 'dražších jablek', levnejsi: 'levnějších jablek' },
};
const kc = (n: number) => (Number.isInteger(n) ? tn(n) : n.toFixed(2).replace('.', ','));

function smesCena(p: Extract<ZadaniSl, { typ: 'smesCena' }>): ReseniSl {
  const [c1, c2] = p.ceny;
  const zb = ZBOZI[p.zbozi ?? 'bonbony'];
  if (p.celkem <= 0 || c2 <= 0) throw new ChybaSl('Ceny i množství musí být kladné.');
  if (!(c2 < p.cena && p.cena < c1)) throw new ChybaSl('Cena směsi musí ležet mezi cenami obou druhů a první druh má být dražší.');
  const M = z(p.celkem);
  const cenaCelkem = krat(M, z(p.cena));
  const uloha = `V obchodě míchají dva druhy ${zb.g}: dražší za ${kc(c1)} Kč za kilogram a levnější za ${kc(c2)} Kč za kilogram. Chtějí ${tn(p.celkem)} kg směsi, která má stát ${kc(p.cena)} Kč za kilogram. Kolik kilogramů každého druhu na ni potřebují?`;
  const rovnice = `${zapisQ(z(c1))}x + ${zapisQ(z(c2))}(${zapisQ(M)} - x) = ${zapisQ(cenaCelkem)}`;
  const { r, x } = vyres(rovnice);
  const y = minus(M, x);
  const uvaha = `Hmotnost ${zb.drazsi} označ $x$ (v kg). Levnějších je zbytek do ${tn(p.celkem)} kg: $${xn(p.celkem)} - x$.`;
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Zapiš do tabulky, kolik stojí každá část. Cena je množství krát cena za kilogram.`,
      latex: tabulka(
        ['', tx('množství (kg)'), tx('Kč za 1 kg'), tx('cena (Kč)')],
        [
          [tx('dražší'), 'x', xn(c1), `${xn(c1)}x`],
          [tx('levnější'), `${xn(p.celkem)} - x`, xn(c2), `${xn(c2)}\\left(${xn(p.celkem)} - x\\right)`],
        ],
        [tx('směs'), xn(p.celkem), xn(p.cena), `${xn(p.celkem)} \\cdot ${xn(p.cena)} = ${texQ(cenaCelkem)}`],
      ),
    },
    { popis: 'Míchání cenu nemění: obě části stojí dohromady tolik co celá směs.', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Dopočítej levnější druh:', latex: `${xn(p.celkem)} - ${texQ(x)} = ${texQ(y)}` },
    {
      popis: 'Zkouška v textu úlohy: obě části dohromady váží celou směs a stojí tolik co směs.',
      latex: `\\begin{gathered} ${texQ(x)} + ${texQ(y)} = ${xn(p.celkem)} \\\\ ${xn(c1)} \\cdot ${texQ(x)} + ${xn(c2)} \\cdot ${texQ(y)} = ${texQ(krat(z(c1), x))} + ${texQ(krat(z(c2), y))} = ${texQ(cenaCelkem)} \\end{gathered}`,
    },
  ];
  return {
    druh: 'smes',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `${texQ(x)}\\ \\text{kg} \\text{ a } ${texQ(y)}\\ \\text{kg}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [
      { otazka: `Kolik kilogramů ${zb.drazsi} potřebují?`, hodnota: x, jednotka: 'kg', tex: `${texQ(x)}\\ \\text{kg}` },
      { otazka: `Kolik kilogramů ${zb.levnejsi} potřebují?`, hodnota: y, jednotka: 'kg', tex: `${texQ(y)}\\ \\text{kg}` },
    ],
    odpoved: `Potřebují ${textQ(x)} kg ${zb.drazsi} a ${textQ(y)} kg ${zb.levnejsi}.`,
  };
}

function smesKusy(p: Extract<ZadaniSl, { typ: 'smesKusy' }>): ReseniSl {
  const [c1, c2] = p.ceny;
  if (p.kusu <= 0 || p.trzba <= 0 || p.ceny.some((c) => c <= 0)) throw new ChybaSl('Ceny, počet kusů i tržba musí být kladné.');
  if (c1 === c2) throw new ChybaSl('Ceny musí být různé.');
  const zmrzlina = (p.kontext ?? 'zmrzlina') === 'zmrzlina';
  const [n1, n2] = zmrzlina ? ['malých kopečků', 'velkých kopečků', 'kopečků'] : ['dětských vstupenek', 'vstupenek pro dospělé', 'vstupenek'];
  const uloha = zmrzlina
    ? `Ve stánku prodávají malý kopeček zmrzliny za ${kc(c1)} Kč a velký za ${kc(c2)} Kč. Za den prodali ${tn(p.kusu)} kopečků a utržili ${tn(p.trzba)} Kč. Kolik prodali malých a kolik velkých kopečků?`
    : `Dětská vstupenka do kina stojí ${kc(c1)} Kč, vstupenka pro dospělé ${kc(c2)} Kč. Na představení se prodalo ${tn(p.kusu)} vstupenek za ${tn(p.trzba)} Kč. Kolik se prodalo dětských vstupenek a kolik pro dospělé?`;
  const rovnice = `${zapisQ(z(c1))}x + ${zapisQ(z(c2))}(${p.kusu} - x) = ${p.trzba}`;
  const { r, x } = vyres(rovnice);
  const y = minus(z(p.kusu), x);
  if (!jeCele(x) || x.c < 0 || y.c < 0) throw new ChybaSl('Počty kusů nevycházejí celé a nezáporné: zkontroluj zadání.');
  const uvaha = `Počet ${n1} označ $x$. ${cap(n2)} je zbytek do ${tn(p.kusu)}: $${p.kusu} - x$.`;
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Zapiš do tabulky, kolik se za každý druh utržilo.`,
      latex: tabulka(
        ['', tx('počet (ks)'), tx('cena za kus (Kč)'), tx('tržba (Kč)')],
        [
          [tx(zmrzlina ? 'malé' : 'dětské'), 'x', xn(c1), `${xn(c1)}x`],
          [tx(zmrzlina ? 'velké' : 'dospělí'), `${p.kusu} - x`, xn(c2), `${xn(c2)}\\left(${p.kusu} - x\\right)`],
        ],
        [tx('celkem'), xn(p.kusu), '', xn(p.trzba)],
      ),
    },
    { popis: 'Tržby za oba druhy dají dohromady celou tržbu:', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Dopočítej druhý druh:', latex: `${p.kusu} - ${texQ(x)} = ${texQ(y)}` },
    { popis: 'Zkouška v textu úlohy:', latex: `\\begin{gathered} ${texQ(x)} + ${texQ(y)} = ${p.kusu} \\\\ ${xn(c1)} \\cdot ${texQ(x)} + ${xn(c2)} \\cdot ${texQ(y)} = ${texQ(krat(z(c1), x))} + ${texQ(krat(z(c2), y))} = ${xn(p.trzba)} \\end{gathered}` },
  ];
  return {
    druh: 'smes',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `${texQ(x)} \\text{ a } ${texQ(y)}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [
      { otazka: `Kolik ${n1} prodali?`, hodnota: x, jednotka: '', tex: texQ(x) },
      { otazka: `Kolik ${n2} prodali?`, hodnota: y, jednotka: '', tex: texQ(y) },
    ],
    odpoved: `Prodali ${textQ(x)} ${n1} a ${textQ(y)} ${n2}.`,
  };
}

const proc = (n: number) => `${tn(n)} %`;
const texProc = (n: number) => `${xn(n)}\\,\\%`;
const dilProc = (n: number) => z(n / 100);

function roztok(p: Extract<ZadaniSl, { typ: 'roztok' }>): ReseniSl {
  const [p1, p2] = p.procenta;
  if (p.celkem <= 0 || p2 < 0 || p1 > 100) throw new ChybaSl('Množství musí být kladné a procenta mezi 0 a 100.');
  if (!(p2 < p.procento && p.procento < p1)) throw new ChybaSl('Výsledné procento musí ležet mezi procenty obou roztoků a první roztok má být silnější.');
  const latka = p.latka ?? 'soli';
  const V = z(p.celkem);
  const q1 = dilProc(p1);
  const q2 = dilProc(p2);
  const q = dilProc(p.procento);
  const cista = krat(q, V);
  const uloha = `Máme ${tn(p1)}% a ${tn(p2)}% roztok ${latka}. Chceme z nich smíchat ${tn(p.celkem)} l ${tn(p.procento)}% roztoku. Kolik litrů každého z nich na to potřebujeme?`;
  const rovnice = `${zapisQ(q1)}x + ${zapisQ(q2)}(${zapisQ(V)} - x) = ${zapisQ(cista)}`;
  const { r, x } = vyres(rovnice);
  const y = minus(V, x);
  const uvaha = `Množství ${tn(p1)}% roztoku označ $x$ (v litrech). Slabšího roztoku je zbytek: $${texQ(V)} - x$.`;
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Rozhodující je, kolik je v každém roztoku čisté ${latka}: ${proc(p1)} z $x$ litrů je $${texQ(q1)}x$ litru. Zapiš to do tabulky.`,
      latex: tabulka(
        ['', tx('roztok (l)'), tx('obsah látky'), tx('čistá látka (l)')],
        [
          [tx('silnější'), 'x', texProc(p1), `${texQ(q1)}x`],
          [tx('slabší'), `${texQ(V)} - x`, texProc(p2), `${texQ(q2)}\\left(${texQ(V)} - x\\right)`],
        ],
        [tx('směs'), texQ(V), texProc(p.procento), `${texQ(q)} \\cdot ${texQ(V)} = ${texQ(cista)}`],
      ),
    },
    { popis: 'Při míchání se čistá látka neztratí ani nepřibude: čistá látka z obou roztoků dá dohromady čistou látku ve směsi.', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Dopočítej slabší roztok:', latex: `${texQ(V)} - ${texQ(x)} = ${texQ(y)}` },
    {
      popis: 'Zkouška v textu úlohy: spočítej čistou látku v obou částech a porovnej se směsí.',
      latex: `${texQ(q1)} \\cdot ${texQ(x)} + ${texQ(q2)} \\cdot ${texQ(y)} = ${texQ(krat(q1, x))} + ${texQ(krat(q2, y))} = ${texQ(cista)}`,
    },
  ];
  return {
    druh: 'smes',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `${texQ(x)}\\ \\text{l} \\text{ a } ${texQ(y)}\\ \\text{l}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [
      { otazka: `Kolik litrů ${tn(p1)}% roztoku je potřeba?`, hodnota: x, jednotka: 'l', tex: `${texQ(x)}\\ \\text{l}` },
      { otazka: `Kolik litrů ${tn(p2)}% roztoku je potřeba?`, hodnota: y, jednotka: 'l', tex: `${texQ(y)}\\ \\text{l}` },
    ],
    odpoved: `Musíme smíchat ${textQ(x)} l ${tn(p1)}% roztoku a ${textQ(y)} l ${tn(p2)}% roztoku.`,
  };
}

function redeni(p: Extract<ZadaniSl, { typ: 'redeni' }>): ReseniSl {
  if (p.mnozstvi <= 0 || p.procento > 100) throw new ChybaSl('Množství musí být kladné a procento nejvýš 100.');
  if (!(p.cil < p.procento) || p.cil <= 0) throw new ChybaSl('Ředěním vodou se roztok jen zeslabí: cílové procento musí být menší.');
  const latka = p.latka ?? 'soli';
  const m0 = z(p.mnozstvi);
  const q0 = dilProc(p.procento);
  const q = dilProc(p.cil);
  const cista = krat(q0, m0);
  const uloha = `Kolik litrů vody musíme přilít k ${tn(p.mnozstvi)} l ${tn(p.procento)}% roztoku ${latka}, abychom dostali ${tn(p.cil)}% roztok?`;
  const rovnice = `${zapisQ(q)}(${zapisQ(m0)} + x) = ${zapisQ(cista)}`;
  const { r, x } = vyres(rovnice);
  const uvaha = `Množství přilité vody označ $x$ (v litrech). Roztoku pak bude $${texQ(m0)} + x$ litrů.`;
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Voda žádnou čistou látku neobsahuje (je to 0% roztok), a tak se množství čisté látky nezmění.`,
      latex: tabulka(
        ['', tx('roztok (l)'), tx('obsah látky'), tx('čistá látka (l)')],
        [
          [tx('roztok'), texQ(m0), texProc(p.procento), `${texQ(q0)} \\cdot ${texQ(m0)} = ${texQ(cista)}`],
          [tx('voda'), 'x', texProc(0), '0'],
        ],
        [tx('nový roztok'), `${texQ(m0)} + x`, texProc(p.cil), `${texQ(q)}\\left(${texQ(m0)} + x\\right)`],
      ),
    },
    { popis: 'Čisté látky je v novém roztoku stejně jako v původním:', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Zkouška v textu úlohy: kolik procent tvoří čistá látka v novém roztoku?', latex: `${texQ(cista)} : \\left(${texQ(m0)} + ${texQ(x)}\\right) = ${texQ(cista)} : ${texQ(plus(m0, x))} = ${texQ(q)} = ${texProc(p.cil)}` },
  ];
  return {
    druh: 'smes',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${texQ(x)}\\ \\text{l}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [{ otazka: 'Kolik litrů vody musíme přilít?', hodnota: x, jednotka: 'l', tex: `${texQ(x)}\\ \\text{l}` }],
    odpoved: `Musíme přilít ${textQ(x)} l vody.`,
  };
}

function teplota(p: Extract<ZadaniSl, { typ: 'teplota' }>): ReseniSl {
  const [m1, m2] = p.m;
  const [t1, t2] = p.t;
  if (p.m.some((m) => m <= 0)) throw new ChybaSl('Množství vody musí být kladná.');
  if (!(t1 > t2)) throw new ChybaSl('První voda má být teplejší.');
  const uloha = `Smícháme ${tn(m1)} l vody o teplotě ${tn(t1)} °C a ${tn(m2)} l vody o teplotě ${tn(t2)} °C. Teplo do okolí neuniká. Jakou teplotu bude mít voda po smíchání?`;
  const rovnice = `${zapisQ(z(m1))}(${t1} - x) = ${zapisQ(z(m2))}(x - ${t2})`;
  const { r, x } = vyres(rovnice);
  const uvaha = 'Výslednou teplotu označ $x$ (ve °C). Teplá voda se ochladí o $(' + `${xn(t1)} - x` + ')$ °C, studená se ohřeje o $(x - ' + xn(t2) + ')$ °C.';
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Teplo, které teplá voda odevzdá, přijme studená. U stejné kapaliny je teplo úměrné množství a změně teploty, a tak stačí násobit litry stupni.`,
      latex: tabulka(
        ['', tx('množství (l)'), tx('teplota (°C)'), tx('změna teploty (°C)')],
        [
          [tx('teplá voda'), xn(m1), xn(t1), `${xn(t1)} - x`],
          [tx('studená voda'), xn(m2), xn(t2), `x - ${xn(t2)}`],
        ],
      ),
    },
    { popis: 'Odevzdané teplo se rovná přijatému:', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Zkouška v textu úlohy: dosaď výslednou teplotu do obou stran zvlášť.', latex: `\\begin{gathered} ${xn(m1)} \\cdot (${xn(t1)} - ${texQ(x)}) = ${texQ(krat(z(m1), minus(z(t1), x)))} \\\\ ${xn(m2)} \\cdot (${texQ(x)} - ${xn(t2)}) = ${texQ(krat(z(m2), minus(x, z(t2))))} \\end{gathered}` },
    { popis: 'Kontrola smyslu: výsledná teplota leží mezi teplotami obou vod a je blíž teplotě té vody, které je víc.', latex: `${xn(t2)} < ${texQ(x)} < ${xn(t1)}` },
  ];
  return {
    druh: 'smes',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${texQ(x)}\\ \\text{°C}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [{ otazka: 'Jakou teplotu bude mít voda po smíchání?', hodnota: x, jednotka: '°C', tex: `${texQ(x)}\\ \\text{°C}` }],
    odpoved: `Voda bude mít po smíchání teplotu ${textQ(x)} °C.`,
  };
}

function teplotaMnozstvi(p: Extract<ZadaniSl, { typ: 'teplotaMnozstvi' }>): ReseniSl {
  const [t1, t2] = p.t;
  if (p.m <= 0) throw new ChybaSl('Množství vody musí být kladné.');
  if (!(t2 < p.cil && p.cil < t1)) throw new ChybaSl('Cílová teplota musí ležet mezi teplotami obou vod.');
  const uloha = `Ve vaně je ${tn(p.m)} l vody o teplotě ${tn(t1)} °C. Teplo do okolí neuniká. Kolik litrů vody o teplotě ${tn(t2)} °C musíme přilít, aby měla voda ve vaně ${tn(p.cil)} °C?`;
  const rovnice = `${zapisQ(z(p.m))}(${t1} - ${p.cil}) = (${p.cil} - ${t2})x`;
  const { r, x } = vyres(rovnice);
  const uvaha = `Množství studené vody označ $x$ (v litrech). Teplá voda se ochladí o $${xn(t1)} - ${xn(p.cil)}$ °C, studená se ohřeje o $${xn(p.cil)} - ${xn(t2)}$ °C.`;
  const kroky: Krok[] = [
    {
      popis: `${uvaha} Teplo, které teplá voda odevzdá, přijme studená. U stejné kapaliny stačí násobit litry stupni.`,
      latex: tabulka(
        ['', tx('množství (l)'), tx('teplota (°C)'), tx('změna teploty (°C)')],
        [
          [tx('teplá voda'), xn(p.m), xn(t1), `${xn(t1)} - ${xn(p.cil)}`],
          [tx('studená voda'), 'x', xn(t2), `${xn(p.cil)} - ${xn(t2)}`],
        ],
      ),
    },
    { popis: 'Odevzdané teplo se rovná přijatému:', latex: r.zadaniTex },
    ...r.kroky,
    { popis: 'Zkouška v textu úlohy:', latex: `\\begin{gathered} ${xn(p.m)} \\cdot (${xn(t1)} - ${xn(p.cil)}) = ${texQ(krat(z(p.m), z(t1 - p.cil)))} \\\\ ${texQ(x)} \\cdot (${xn(p.cil)} - ${xn(t2)}) = ${texQ(krat(x, z(p.cil - t2)))} \\end{gathered}` },
  ];
  return {
    druh: 'smes',
    kroky,
    zadaniTex: r.zadaniTex,
    zaverTex: `x = ${texQ(x)}\\ \\text{l}`,
    uloha,
    uvaha,
    rovnice,
    reseniRovnice: r,
    koren: x,
    vysledky: [{ otazka: 'Kolik litrů studené vody musíme přilít?', hodnota: x, jednotka: 'l', tex: `${texQ(x)}\\ \\text{l}` }],
    odpoved: `Musíme přilít ${textQ(x)} l studené vody.`,
  };
}

// ---------------------------------------------------------------------------

/** Vyřeší slovní úlohu: text zadání, zápis, rovnice, řešení, dopočet, zkouška v textu a odpověď. */
export function resSlovni(p: ZadaniSl): ReseniSl {
  switch (p.typ) {
    case 'protiSobe':
      return protiSobe(p);
    case 'zaSebou':
      return zaSebou(p);
    case 'naskok':
      return naskok(p);
    case 'tamZpet':
      return tamZpet(p);
    case 'prace':
      return prace(p);
    case 'pritokOdtok':
      return pritokOdtok(p);
    case 'dobaJednoho':
      return dobaJednoho(p);
    case 'smesCena':
      return smesCena(p);
    case 'smesKusy':
      return smesKusy(p);
    case 'roztok':
      return roztok(p);
    case 'redeni':
      return redeni(p);
    case 'teplota':
      return teplota(p);
    case 'teplotaMnozstvi':
      return teplotaMnozstvi(p);
  }
}

/** Pro řešený příklad ve výkladu. */
export function resSl(p: ZadaniSl): { r: ReseniSl; titulek: string[] } {
  const r = resSlovni(p);
  return { r, titulek: ['', r.zadaniTex] };
}

export { hodnota as hodnotaQ, z as zlomekZ };
