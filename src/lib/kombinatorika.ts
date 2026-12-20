// Kombinatorika (téma 2.43): systematický výpis všech možností, stromový diagram, pravidlo součinu, výběr
// dvou (tří) prvků s vracením a bez vracení, když na pořadí záleží i nezáleží, čísla z daných číslic
// s podmínkou, výběr podle více podmínek a negace (doplněk: „aspoň jeden“ = všechny − žádný).
//
// Pojmy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-004-ZV9-014 „Vyhledá všechny prvky nebo skupiny prvků, které splňují dané
//     podmínky.“; Na začátku: „Určí a zdůvodní všechny možnosti splňující více podmínek. Pracuje s negací“;
//     Na cestě: „Najde vhodný organizační princip … Reprezentuje situaci vhodným způsobem, např. stromovým
//     grafem.“; Splněno: „Systematicky vypíše všechny možné výsledky (prostor elementárních jevů) pro situaci
//     zahrnující jev složený ze dvou elementárních jevů, buď s vrácením vybraného předmětu do sady, nebo bez
//     jeho vrácení.“; ilustrativní úlohy: 20 žáků, 15 hraje florbal nebo tenis, 8 tenis, 2 obojí; turnaj
//     4 družstev každé s každým; tah ze sáčku s 5 kuličkami s vrácením; 2 karty ze 4 (žlutá, modrá, červená,
//     zelená) bez vrácení; Martin hodí mincemi 1, 2 a 5 Kč; v krabici 3 bílé, 4 červené a 1 černá kulička,
//     vytáhneme dvojici; „Svačinová kombinace“ (stromový diagram a princip součinu);
//   - NPI ČR, Předmětový modelový ŠVP Matematika pro 2. stupeň (2025): 9. ročník, učivo „základy
//     kombinatoriky“, výstup „Systematicky vypíše všechny možné výsledky … s vrácením vybraného předmětu do
//     sady nebo bez jeho vrácení.“;
//   - Wikipedie (cs): Variace (záleží na pořadí; ze 3 prvků a, b, c bez opakování 6 dvojic, s opakováním 9;
//     trojciferná čísla z číslic 1, 2, 3, 4 bez opakování 24, s opakováním 64; 1. až 3. místo z 20 závodníků
//     20 · 19 · 18 = 6 840; šestimístný kód 10⁶ = 1 000 000), Permutace (abc, acb, bac, bca, cab, cba: 3! = 6),
//     Kombinace (nezáleží na pořadí; ze tří prvků dvojice ab, ac, bc);
//   - Math is Fun, Combinations and Permutations (zámek se 3 číslicemi 10 · 10 · 10 = 1 000; 16 koulí, tři
//     po sobě 16 · 15 · 14 = 3 360; „without repetition our choices get reduced each time“; 1. a 2. místo
//     z 10: 10 · 9 = 90);
//   - Third Space Learning, Product rule for counting (tričko, tepláky, mikina 4 · 5 · 3 = 60; předseda a
//     zástupce z 24: 24 · 23 = 552; liga 15 týmů každý s každým jednou 15 · 14 : 2 = 105; časté chyby:
//     zapomenout, že bez vracení je na výběr o jednu možnost méně, a počítat AB i BA, když na pořadí
//     nezáleží), Systematic listing strategies (první volbu podrž a měň jen další; mince a kolo štěstí 8);
//   - J. Morris, Combinatorics (Univ. of Lethbridge), The product rule (4 druhy kávy, 3 velikosti: 12).
// Výsledky testy porovnávají s příklady ze zdrojů a s úplným výpisem (kombinatorika.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import type { DiagramZadani, UzelStromu } from './grafy.ts';
import type { Hodnoceni } from './zlomky.ts';
import { cS, tx } from './statistika.ts';

export class ChybaK extends Error {}

export interface ReseniK extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

const $ = (t: string) => `$${t}$`;
const krat = (a: number[]) => a.map(cS).join(' \\cdot ');
const soucin = (a: number[]) => a.reduce((s, x) => s * x, 1);
/** „1 možnost“, „3 možnosti“, „5 možností“ */
export const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);
export const moznosti = (n: number) => `${n} ${tvar(n, ['možnost', 'možnosti', 'možností'])}`;
export const vysledku = (n: number) => `${n} ${tvar(n, ['výsledek', 'výsledky', 'výsledků'])}`;
/** Nejvíc listů, které se ještě kreslí jako strom. */
export const MAX_STROM = 36;
/** Nejvíc výsledků, které se ještě vypisují. */
export const MAX_VYPIS = 120;

// ---------------------------------------------------------------------------
// Výpis všech možností

export interface Volby {
  /** vybraný prvek se vrací zpět (může se vybrat znovu) */
  vraceni: boolean;
  /** záleží na pořadí (AB a BA jsou dva různé výsledky) */
  poradi: boolean;
}

/**
 * Všechny výsledky výběru k prvků z jedné sady, systematicky v pořadí prvků: nejdřív vše, co začíná prvním
 * prvkem, pak druhým … Prvky se považují za různé (i když mají stejný název).
 *   s vracením, záleží na pořadí: n^k;  bez vracení, záleží: n · (n − 1) · …;
 *   bez vracení, nezáleží: každá skupina jen jednou (indexy rostou);  s vracením, nezáleží: indexy neklesají.
 */
export function vybery<T>(prvky: T[], k: number, v: Volby): T[][] {
  const n = prvky.length;
  const out: number[][] = [];
  const krok = (cesta: number[]) => {
    if (cesta.length === k) {
      out.push(cesta);
      return;
    }
    const od = v.poradi ? 0 : cesta.length ? cesta[cesta.length - 1] + (v.vraceni ? 0 : 1) : 0;
    for (let i = od; i < n; i++) {
      if (!v.vraceni && cesta.includes(i)) continue;
      krok([...cesta, i]);
    }
  };
  krok([]);
  return out.map((c) => c.map((i) => prvky[i]));
}

/** Pravidlo součinu: všechny k-tice, kde první prvek je z první skupiny, druhý z druhé … */
export function kombinaceSkupin<T>(skupiny: T[][]): T[][] {
  return skupiny.reduce<T[][]>((acc, s) => acc.flatMap((a) => s.map((x) => [...a, x])), [[]]);
}

/** Počet výběrů podle vzorce (pro kontrolu výpisu). */
export function pocetVyberu(n: number, k: number, v: Volby): number {
  if (v.vraceni && v.poradi) return n ** k;
  if (!v.vraceni && k > n) return 0;
  let p = 1;
  for (let i = 0; i < k; i++) p *= v.vraceni ? n + i : n - i;
  let f = 1;
  for (let i = 2; i <= k; i++) f *= i;
  return v.poradi ? p : p / f;
}

/**
 * Výsledky tahu ze sáčku, ve kterém je víc stejných předmětů (např. 3 bílé, 4 červené a 1 černá kulička).
 * Výsledek se zapisuje jen barvami: stejné barvy jsou nerozlišitelné, výsledek se počítá jednou.
 */
export function vysledkySacku(obsah: [string, number][], k: number, v: Volby): string[][] {
  const kusy = obsah.flatMap(([b, p]) => Array<string>(p).fill(b));
  const barvy = obsah.map(([b]) => b);
  const vse = vybery(kusy, k, { vraceni: v.vraceni, poradi: true });
  const klic = (x: string[]) => (v.poradi ? x : [...x].sort((a, b) => barvy.indexOf(a) - barvy.indexOf(b))).join('|');
  const videno = new Set<string>();
  const out: string[][] = [];
  for (const x of vse) {
    const kk = klic(x);
    if (videno.has(kk)) continue;
    videno.add(kk);
    out.push(kk.split('|'));
  }
  // systematicky podle pořadí barev
  const idx = (x: string[]) => x.map((b) => barvy.indexOf(b));
  return out.sort((a, b) => {
    const A = idx(a);
    const B = idx(b);
    for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return A[i] - B[i];
    return 0;
  });
}

// ---------------------------------------------------------------------------
// Zobrazení výsledků a strom

/** Text výsledku: jednoznakové symboly k sobě („AB“), jinak spojovník („jablko–rohlík“). */
export function textVysledku(v: string[]): string {
  return v.every((x) => [...x].length === 1) ? v.join('') : v.join('–');
}

/** Výpis výsledků po skupinách podle prvního prvku: „A: AB, AC; B: BA, BC“. */
export function vypisPoSkupinach(vys: string[][]): string {
  const sk: string[][] = [];
  for (const v of vys) {
    const posl = sk[sk.length - 1];
    if (posl && vys[vys.indexOf(v) - 1]?.[0] === v[0]) posl.push(textVysledku(v));
    else sk.push([textVysledku(v)]);
  }
  return sk.map((s) => s.join(', ')).join('; ');
}

/** Stromový diagram z výsledků (stejné začátky se spojí do jedné větve). */
export function strom(vys: string[][], volby: { urovne?: string[]; zvyraznit?: (v: string[]) => boolean } = {}): DiagramZadani {
  const koren: UzelStromu = { popis: '', deti: [] };
  for (const v of vys) {
    let u = koren;
    v.forEach((x, i) => {
      let d = u.deti!.find((c) => c.popis === x);
      if (!d || i === v.length - 1) {
        d = { popis: x, deti: [] };
        u.deti!.push(d);
      }
      u = d;
    });
    u.vysledek = textVysledku(v);
    if (volby.zvyraznit?.(v)) u.zvyraznit = true;
  }
  const uklid = (u: UzelStromu) => {
    if (!u.deti?.length) delete u.deti;
    else u.deti.forEach(uklid);
  };
  uklid(koren);
  return { druh: 'strom', deti: koren.deti!, urovne: volby.urovne };
}

/** Tabulka všech dvojic (1. tah v řádcích, 2. tah ve sloupcích); vyloučené dvojice ztlumené. */
export function tabulkaDvojic(prvky: string[], v: Volby, zvyraznit?: (a: string, b: string) => boolean): DiagramZadani {
  const zv: [number, number][] = [];
  const tl: [number, number][] = [];
  const radky = prvky.map((a, i) =>
    [
      a,
      ...prvky.map((b, j) => {
        const ven = (!v.vraceni && i === j) || (!v.poradi && j < i);
        if (ven) tl.push([i, j + 1]);
        else if (zvyraznit?.(a, b)) zv.push([i, j + 1]);
        return ven ? (!v.vraceni && i === j ? '–' : '·') : textVysledku([a, b]);
      }),
    ],
  );
  return { druh: 'tabulka', hlavicka: ['1./2.', ...prvky], radky, zvyraznitBunky: zv, ztlumitBunky: tl };
}

/** Krok s výpisem nebo stromem podle počtu výsledků. */
function krokVypisu(vys: string[][], uvod: string, volby: { urovne?: string[]; zvyraznit?: (v: string[]) => boolean; strom?: boolean } = {}): Krok {
  if (volby.strom !== false && vys.length <= MAX_STROM && vys.length > 1) return { popis: uvod, diagram: strom(vys, volby) };
  if (vys.length <= MAX_VYPIS) return { popis: `${uvod} ${vypisPoSkupinach(vys)}.` };
  return { popis: `${uvod} Výsledků je moc, a tak je nevypisuj: stačí si všimnout, jak se strom větví.` };
}

// ---------------------------------------------------------------------------
// Postupy

export interface Skupina {
  /** název skupiny v 1. pádě: „pečivo“, „pití“ */
  nazev: string;
  moznosti: string[];
}

/** Pravidlo součinu: z každé skupiny jedna možnost. */
export function soucinPostup(skupiny: Skupina[], volby: { strom?: boolean; zvyraznit?: (v: string[]) => boolean } = {}): ReseniK & { pocet: number; vysledky: string[][] } {
  if (skupiny.length < 2) throw new ChybaK('Potřebuješ aspoň dvě skupiny.');
  for (const s of skupiny) {
    if (!s.moznosti.length) throw new ChybaK(`Skupina „${s.nazev}“ nemá žádnou možnost.`);
    if (new Set(s.moznosti).size !== s.moznosti.length) throw new ChybaK(`Ve skupině „${s.nazev}“ je některá možnost dvakrát.`);
  }
  const vys = kombinaceSkupin(skupiny.map((s) => s.moznosti));
  const pocty = skupiny.map((s) => s.moznosti.length);
  const n = soucin(pocty);
  const kroky: Krok[] = [
    krokVypisu(
      vys,
      `Postupuj systematicky po krocích: ${skupiny.map((s, i) => `${s.nazev} (${moznosti(pocty[i])})`).join(', ')}. Ke každé volbě v jednom kroku přidej postupně všechny volby dalšího kroku. Ve stromovém diagramu je každá cesta zleva doprava jedna možnost:`,
      { urovne: skupiny.map((s) => s.nazev), zvyraznit: volby.zvyraznit, strom: volby.strom },
    ),
    {
      popis: `Pravidlo součinu: z konce každé větve vychází stejný počet dalších větví. ${skupiny.length === 2 ? `Ke každé ${pocty[0] === 1 ? 'možnosti' : `z ${$(cS(pocty[0]))} možností`} v prvním kroku ${pocty[1] >= 2 && pocty[1] <= 4 ? 'patří' : 'patří'} ${$(cS(pocty[1]))} ${tvar(pocty[1], ['možnost', 'možnosti', 'možností'])} v druhém kroku, a tak se počty násobí:` : 'Počty možností v jednotlivých krocích se proto násobí:'}`,
      latex: `${krat(pocty)} = ${cS(n)}`,
    },
  ];
  return { kroky, zadaniTex: tx('počet možností'), zaverTex: `${krat(pocty)} = ${cS(n)}`, pocet: n, vysledky: vys };
}

/** Činitele a vysvětlení pro výběr k prvků z n. */
function cinitele(n: number, k: number, v: Volby): number[] {
  return Array.from({ length: k }, (_, i) => (v.vraceni ? n : n - i));
}

/** Výběr k prvků z jedné sady s vracením / bez vracení, se záleží / nezáleží na pořadí. */
export function vyberPostup(
  prvky: string[],
  k: number,
  v: Volby,
  volby: { strom?: boolean; tabulka?: boolean; urovne?: string[]; zvyraznit?: (x: string[]) => boolean; co?: string } = {},
): ReseniK & { pocet: number; vysledky: string[][] } {
  const n = prvky.length;
  if (n < 1) throw new ChybaK('Napiš aspoň jeden prvek.');
  if (new Set(prvky).size !== n) throw new ChybaK('Některý prvek je v sadě dvakrát. Každý prvek napiš jen jednou.');
  if (k < 1 || k > 6) throw new ChybaK('Vybírat jde 1 až 6 prvků.');
  if (!v.vraceni && k > n) throw new ChybaK(`Bez vracení nejde vybrat ${k} prvky jen z ${n}.`);
  const vys = vybery(prvky, k, v);
  const pocet = vys.length;
  const urovne = volby.urovne ?? Array.from({ length: k }, (_, i) => `${i + 1}. tah`);
  const kroky: Krok[] = [];
  const uvod = v.poradi
    ? `Postupuj systematicky: ${volby.co ?? 'první prvek'} podrž a měň jen další. ${v.vraceni ? 'Vybraný prvek se vrací, a tak může přijít na řadu znovu.' : 'Vybraný prvek se nevrací, a tak se ve výsledku nemůže opakovat.'}`
    : `Na pořadí nezáleží${n > 1 ? `, a tak ${textVysledku([prvky[0], prvky[1]])} a ${textVysledku([prvky[1], prvky[0]])} je tentýž výběr` : ''}. Aby se nic neopakovalo, zapisuj prvky ve výběru vždy v pořadí, jak jdou v sadě za sebou${v.vraceni ? ' (stejný prvek se smí opakovat, protože se vrací)' : ''}.`;
  if (volby.tabulka && k === 2) kroky.push({ popis: `${uvod} V tabulce je první tah v řádku a druhý ve sloupci${!v.vraceni ? '; pomlčka znamená, že stejný prvek podruhé vytáhnout nejde' : ''}${!v.poradi ? '; tečka je dvojice, která už v tabulce je v opačném pořadí' : ''}:`, diagram: tabulkaDvojic(prvky, v) });
  else kroky.push(krokVypisu(vys, uvod, { urovne, zvyraznit: volby.zvyraznit, strom: volby.strom }));
  const c = cinitele(n, k, v);
  const usp = soucin(c);
  let zaver: string;
  if (v.poradi) {
    kroky.push({
      popis: v.vraceni
        ? `Pravidlo součinu: vybraný prvek se vrací, a tak má každý krok zase všech ${$(cS(n))} možností:`
        : `Pravidlo součinu: vybraný prvek se nevrací, a tak má každý další krok o jednu možnost méně:`,
      latex: `${krat(c)} = ${cS(usp)}`,
    });
    zaver = `${krat(c)} = ${cS(usp)}`;
  } else if (!v.vraceni) {
    const kf = k === 2 ? [2] : Array.from({ length: k }, (_, i) => k - i);
    const f = soucin(kf);
    kroky.push({ popis: `Kdyby na pořadí záleželo, bylo by výsledků (pravidlo součinu):`, latex: `${krat(c)} = ${cS(usp)}` });
    if (k > 1)
      kroky.push({
        popis:
          k === 2
            ? `Na pořadí ale nezáleží: každou dvojici jsi tak započítal/a dvakrát (${textVysledku([prvky[0], prvky[1]])} i ${textVysledku([prvky[1], prvky[0]])}). Vyděl proto dvěma:`
            : `Na pořadí ale nezáleží: každou skupinu ${k} prvků jde seřadit ${$(`${krat(kf)} = ${cS(f)}`)} způsoby a všechna tato pořadí jsi započítal/a. Vyděl proto číslem ${$(cS(f))}:`,
        latex: `\\frac{${krat(c)}}{${krat(kf)}} = ${cS(pocet)}`,
      });
    zaver = k > 1 ? `\\frac{${krat(c)}}{${krat(kf)}} = ${cS(pocet)}` : `${cS(pocet)}`;
  } else if (k === 2) {
    const ruzne = (n * (n - 1)) / 2;
    kroky.push({
      popis: `Spočítej zvlášť dvojice ze dvou stejných prvků (${$(cS(n))}, jako ${textVysledku([prvky[0], prvky[0]])}) a dvojice dvou různých prvků. Těch je ${$(`\\frac{${cS(n)} \\cdot ${cS(n - 1)}}{2} = ${cS(ruzne)}`)}, protože ${n > 1 ? `${textVysledku([prvky[0], prvky[1]])} a ${textVysledku([prvky[1], prvky[0]])}` : 'dvojice v opačném pořadí'} je stejná dvojice. Dohromady:`,
      latex: `${cS(n)} + ${cS(ruzne)} = ${cS(pocet)}`,
    });
    zaver = `${cS(n)} + ${cS(ruzne)} = ${cS(pocet)}`;
  } else {
    kroky.push({ popis: `Spočítej výsledky ve výpisu. Je jich ${$(cS(pocet))}.` });
    zaver = `${tx('počet výsledků')} = ${cS(pocet)}`;
  }
  return { kroky, zadaniTex: tx('počet výsledků'), zaverTex: zaver, pocet, vysledky: vys };
}

/** Tah dvou předmětů ze sáčku se stejnými předměty (výsledek podle barvy), bez vracení. */
export function sacekPostup(obsah: [string, number][], v: Volby, nazvy: Record<string, string> = {}): ReseniK & { pocet: number; vysledky: string[][] } {
  if (obsah.length < 2) throw new ChybaK('V sáčku musí být aspoň dvě barvy.');
  const vys = vysledkySacku(obsah, 2, v);
  const jen1 = obsah.filter(([, p]) => p === 1).map(([b]) => b);
  const nz = (b: string) => (nazvy[b] ? `${nazvy[b]} (${b})` : b);
  const popis = obsah.map(([b, p]) => `${nz(b)} ${p}×`).join(', ');
  const kroky: Krok[] = [
    {
      popis: `V sáčku jsou kuličky: ${popis}. Výsledek zapisuj jen barvami: kuličky stejné barvy od sebe nerozeznáš, a tak je to jeden výsledek.${!v.vraceni && jen1.length ? ` Barvu, která je v sáčku jen jednou (${jen1.map(nz).join(', ')}), bez vracení nejde vytáhnout dvakrát.` : ''}`,
    },
  ];
  if (v.poradi) kroky.push(krokVypisu(vys, 'Stromový diagram: první tah, pak druhý tah.', { urovne: ['1. tah', '2. tah'] }));
  else {
    const usp = vysledkySacku(obsah, 2, { vraceni: v.vraceni, poradi: true });
    kroky.push(krokVypisu(usp, 'Stromový diagram: první tah, pak druhý tah.', { urovne: ['1. tah', '2. tah'] }));
    kroky.push({ popis: `Na pořadí nezáleží (${textVysledku([obsah[0][0], obsah[1][0]])} je totéž jako ${textVysledku([obsah[1][0], obsah[0][0]])}). Ze dvojic, které se liší jen pořadím, nech jen jednu: ${vys.map(textVysledku).join(', ')}.` });
  }
  const t = `\\text{${vys.map(textVysledku).join(', ')}}`;
  return { kroky, zadaniTex: tx('výsledky'), zaverTex: t, pocet: vys.length, vysledky: vys };
}

// ---------------------------------------------------------------------------
// Čísla z daných číslic

export type PodminkaCisla = 'sude' | 'liche' | 'delitelne5';
export const NAZVY_PODMINEK: Record<PodminkaCisla, string> = { sude: 'sudá', liche: 'lichá', delitelne5: 'dělitelná pěti' };
/** „číslo je sudé“ */
const JE_PODMINKA: Record<PodminkaCisla, string> = { sude: 'sudé', liche: 'liché', delitelne5: 'dělitelné pěti' };
/** „2, 4 nebo 6“ */
const nebo = (a: number[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} nebo ${a[a.length - 1]}`);
const POVOLENE: Record<PodminkaCisla, (c: number) => boolean> = { sude: (c) => c % 2 === 0, liche: (c) => c % 2 === 1, delitelne5: (c) => c % 5 === 0 };
const RADY = ['jednotek', 'desítek', 'stovek', 'tisíců', 'desetitisíců'];
const nazevMista = (delka: number, i: number) => `na místě ${RADY[delka - 1 - i]}`;
const CIFERNE = ['', 'jednociferné', 'dvojciferné', 'trojciferné', 'čtyřciferné', 'pěticiferné'];
/** „zbývá 1 číslice“, „zbývají 3 číslice“, „zbývá 5 číslic“ */
const zbyva = (n: number) => `${n >= 2 && n <= 4 ? 'zbývají' : 'zbývá'} ${$(cS(n))} ${tvar(n, ['číslice', 'číslice', 'číslic'])}`;

/** Všechna čísla dané délky z číslic (první nesmí být 0), s opakováním nebo bez, s podmínkou. */
export function vypisCisel(cifry: number[], delka: number, opakovani: boolean, podminka?: PodminkaCisla): number[] {
  return vybery(cifry, delka, { vraceni: opakovani, poradi: true })
    .filter((c) => c[0] !== 0 && (!podminka || POVOLENE[podminka](c[delka - 1])))
    .map((c) => Number(c.join('')))
    .sort((a, b) => a - b);
}

/** Kolik je čísel dané délky z číslic: místo po místu, nejdřív místa s podmínkou (první číslice ≠ 0, poslední podle podmínky). */
export function cislaPostup(cifry: number[], delka: number, opakovani: boolean, podminka?: PodminkaCisla): ReseniK & { pocet: number; cisla: number[] } {
  const D = [...cifry].sort((a, b) => a - b);
  if (!D.length) throw new ChybaK('Napiš aspoň jednu číslici.');
  if (D.some((c) => !Number.isInteger(c) || c < 0 || c > 9)) throw new ChybaK('Číslice jsou 0 až 9.');
  if (new Set(D).size !== D.length) throw new ChybaK('Každou číslici napiš jen jednou.');
  if (delka < 2 || delka > 5) throw new ChybaK('Délka čísla může být 2 až 5 číslic.');
  if (!opakovani && delka > D.length) throw new ChybaK(`Bez opakování nejde z ${D.length} číslic sestavit ${delka}místné číslo.`);
  const n = D.length;
  const nula = D.includes(0);
  const C = podminka ? D.filter(POVOLENE[podminka]) : D;
  const cisla = vypisCisel(D, delka, opakovani, podminka);
  const sez = (a: number[]) => a.join(', ');
  const kroky: Krok[] = [];
  let zaver: string;
  let pocet: number;
  const prvni = nula ? `Na první místo (místo ${RADY[delka - 1]}) nesmí přijít nula, jinak by číslo nebylo ${CIFERNE[delka]}.` : '';
  if (podminka && !C.length) {
    kroky.push({ popis: `Číslo je ${JE_PODMINKA[podminka]}, jen když je taková jeho poslední číslice. Mezi číslicemi ${sez(D)} žádná taková není, a tak takové číslo neexistuje.` });
    return { kroky, zadaniTex: tx('počet čísel'), zaverTex: `${tx('počet čísel')} = 0`, pocet: 0, cisla };
  }
  if (opakovani) {
    const c = Array.from({ length: delka }, (_, i) => (i === 0 ? D.filter((x) => x !== 0).length : i === delka - 1 ? C.length : n));
    if (i0(c)) throw new ChybaK('Z těchto číslic nejde sestavit žádné takové číslo.');
    kroky.push({
      popis: `Číslice se smějí opakovat, a tak má každé místo na výběr ze všech číslic, které na něj smějí. ${prvni} ${podminka ? `Číslo je ${JE_PODMINKA[podminka]}, když je taková jeho poslední číslice: ${nazevMista(delka, delka - 1)} může být jen ${nebo(C)}.` : ''}`.replace(/\s+/g, ' ').trim(),
    });
    kroky.push({ popis: `Počty možností na jednotlivých místech (zleva doprava) vynásob:`, latex: `${krat(c)} = ${cS(soucin(c))}` });
    pocet = soucin(c);
    zaver = `${krat(c)} = ${cS(pocet)}`;
  } else if (!podminka || !nula || !C.includes(0)) {
    // bez opakování, případy není třeba dělit
    const c: number[] = [];
    const texty: string[] = [];
    if (podminka) {
      c.push(C.length);
      texty.push(`Začni místem s podmínkou: číslo je ${JE_PODMINKA[podminka]}, když je taková jeho poslední číslice. ${velke(nazevMista(delka, delka - 1))} může být ${nebo(C)}: ${$(cS(C.length))} ${tvar(C.length, ['možnost', 'možnosti', 'možností'])}.`);
      const p = nula ? n - 2 : n - 1;
      c.push(p);
      texty.push(nula ? `${velke(nazevMista(delka, 0))} nesmí být nula ani číslice, která už je na konci: ${zbyva(p)}.` : `${velke(nazevMista(delka, 0))} může být kterákoli číslice kromě té na konci: ${zbyva(p)}.`);
      for (let i = 1; i < delka - 1; i++) {
        c.push(n - 1 - i);
        texty.push(`${velke(nazevMista(delka, i))}: ${zbyva(n - 1 - i)}.`);
      }
    } else {
      const p = nula ? n - 1 : n;
      c.push(p);
      texty.push(nula ? `${prvni} Na výběr ${p >= 2 && p <= 4 ? 'jsou' : 'je'} ${$(cS(p))} ${tvar(p, ['číslice', 'číslice', 'číslic'])}.` : `${velke(nazevMista(delka, 0))} může být kterákoli z ${$(cS(n))} číslic.`);
      for (let i = 1; i < delka; i++) {
        c.push(n - i);
        texty.push(`${velke(nazevMista(delka, i))}: ${i === 1 && nula ? 'nula už smí, ale ' : ''}použité číslice se nesmějí opakovat, ${zbyva(n - i)}.`);
      }
    }
    if (i0(c)) throw new ChybaK('Z těchto číslic nejde sestavit žádné takové číslo.');
    kroky.push({ popis: `Číslice se nesmějí opakovat: každá použitá číslice ubere jednu možnost dalším místům. ${texty.join(' ')}` });
    kroky.push({ popis: 'Počty možností vynásob (pravidlo součinu):', latex: `${krat(c)} = ${cS(soucin(c))}` });
    pocet = soucin(c);
    zaver = `${krat(c)} = ${cS(pocet)}`;
  } else {
    // bez opakování, nula je mezi číslicemi a smí být na konci: dva případy
    const a = [n - 1, ...Array.from({ length: delka - 2 }, (_, i) => n - 2 - i)];
    const m = C.filter((x) => x !== 0).length;
    const b = [n - 2, ...Array.from({ length: delka - 2 }, (_, i) => n - 2 - i)];
    const A = soucin(a);
    const B = m * soucin(b);
    kroky.push({ popis: `Číslice se nesmějí opakovat a nula smí být na konci, ale ne na začátku. Rozděl čísla na dva případy podle poslední číslice.` });
    kroky.push({
      popis: `Číslo končí nulou: na začátek pak smí kterákoli ze zbylých ${$(cS(n - 1))} číslic${delka > 2 ? ', na další místa vždy o jednu méně' : ''}:`,
      latex: `${krat([...a])} = ${cS(A)}`,
    });
    kroky.push({
      popis: `Číslo končí jinou číslicí (${nebo(C.filter((x) => x !== 0))}, to je ${moznosti(m)}): na začátek nesmí nula ani poslední číslice, ${zbyva(n - 2)}${delka === 3 ? `. Na prostřední místo už nula smí, ${zbyva(b[1])}` : delka > 3 ? `. Na další místa už nula smí: ${b.slice(1).map((x) => $(cS(x))).join(' a ')} číslice` : ''}:`,
      latex: `${krat([m, ...b])} = ${cS(B)}`,
    });
    pocet = A + B;
    kroky.push({ popis: 'Případy se nepřekrývají, a tak se sečtou:', latex: `${cS(A)} + ${cS(B)} = ${cS(pocet)}` });
    zaver = `${cS(A)} + ${cS(B)} = ${cS(pocet)}`;
  }
  if (pocet !== cisla.length) throw new Error(`cislaPostup: ${pocet} ≠ ${cisla.length}`);
  if (pocet && pocet <= 30) kroky.push({ popis: `Pro kontrolu všechna čísla: ${sez(cisla)}.` });
  return { kroky, zadaniTex: tx('počet čísel'), zaverTex: zaver, pocet, cisla };
}
const i0 = (c: number[]) => c.some((x) => x <= 0);
const velke = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------------------------------------------------------------------------
// Negace: „aspoň jeden“

/** Kolik k-tic s vracením z n možností obsahuje aspoň jednou daný prvek: všechny − žádný (opačný jev). */
export function asponPostup(n: number, k: number, co: { co1: string; co2: string }, celek = 'možnosti'): ReseniK & { pocet: number } {
  if (n < 2 || k < 1 || k > 6) throw new ChybaK('Zadání je mimo rozsah.');
  const vse = n ** k;
  const bez = (n - 1) ** k;
  const kroky: Krok[] = [
    { popis: `Počítat zvlášť ${celek}, kde je ${co.co1} jednou, dvakrát …, by bylo pracné. Snazší je opak (negace): spočítej všechny ${celek} a odečti ty, ve kterých ${co.co1} není ani jednou.` },
    { popis: `Všechny ${celek}: na každém z ${$(cS(k))} míst je ${$(cS(n))} ${tvar(n, ['možnost', 'možnosti', 'možností'])}:`, latex: `${krat(Array<number>(k).fill(n))} = ${cS(vse)}` },
    { popis: `Bez ${co.co2}: na každém místě zbývá ${$(cS(n - 1))} ${tvar(n - 1, ['možnost', 'možnosti', 'možností'])}:`, latex: `${krat(Array<number>(k).fill(n - 1))} = ${cS(bez)}` },
    { popis: `Aspoň jednou ${co.co1}: všechny minus ty bez ${co.co2}:`, latex: `${cS(vse)} - ${cS(bez)} = ${cS(vse - bez)}` },
  ];
  return { kroky, zadaniTex: tx('aspoň jednou'), zaverTex: `${cS(vse)} - ${cS(bez)} = ${cS(vse - bez)}`, pocet: vse - bez };
}

// ---------------------------------------------------------------------------
// Dvě podmínky (Vennův diagram) a negace

export type OtazkaVenn = 'jenA' | 'jenB' | 'ani' | 'neA' | 'neB' | 'jenJedna' | 'A';
export interface Venn {
  /** názvy obou skupin (zájmů), např. ['florbal', 'tenis'] */
  mnoziny: [string, string];
  celkem: number;
  /** kolik patří aspoň do jedné skupiny */
  aNeboB: number;
  /** kolik je ve skupině B */
  b: number;
  /** kolik je v obou skupinách */
  ab: number;
}

/** Oblasti Vennova diagramu z údajů „A nebo B“, „B“, „obojí“ a odpovědi na všechny otázky. */
export function oblastiVenn(v: Venn) {
  const jenB = v.b - v.ab;
  const jenA = v.aNeboB - v.b;
  const ani = v.celkem - v.aNeboB;
  const vse = { jenA, jenB, ab: v.ab, ani, A: jenA + v.ab, neA: v.celkem - jenA - v.ab, neB: v.celkem - v.b, jenJedna: jenA + jenB };
  if (Object.values(vse).some((x) => x < 0) || v.ab > v.b || v.aNeboB > v.celkem) throw new ChybaK('Údaje si odporují.');
  return vse;
}

export const OTAZKY_VENN: Record<OtazkaVenn, (m: [string, string]) => string> = {
  jenA: ([a]) => `jen ${a}`,
  jenB: ([, b]) => `jen ${b}`,
  ani: ([a, b]) => `ani ${a}, ani ${b}`,
  neA: ([a]) => `ne ${a}`,
  neB: ([, b]) => `ne ${b}`,
  jenJedna: () => 'jen jeden z nich',
  A: ([a]) => a,
};

/** Postup pro jednu otázku k údajům o dvou skupinách (ilustrativní úloha RVP s florbalem a tenisem). */
export function vennPostup(v: Venn, otazka: OtazkaVenn, slova: { kdo: string } = { kdo: 'žáků' }): ReseniK & { pocet: number; diagram: DiagramZadani } {
  const o = oblastiVenn(v);
  const [A, B] = v.mnoziny;
  const diagram: DiagramZadani = { druh: 'venn', mnoziny: [A, B], oblasti: [o.jenA, o.jenB, o.ab, o.ani], univerzum: `všech ${v.celkem} ${slova.kdo}` };
  const kroky: Krok[] = [
    { popis: `Nakresli si dvě překrývající se skupiny „${A}“ a „${B}“ (Vennův diagram). Začni prostředkem: do obou skupin patří ${$(cS(v.ab))}.` },
    { popis: `Jen „${B}“: z celé skupiny „${B}“ (${$(cS(v.b))}) odečti ty, kdo patří do obou:`, latex: `${cS(v.b)} - ${cS(v.ab)} = ${cS(o.jenB)}` },
    { popis: `Jen „${A}“: z těch, kdo patří aspoň do jedné skupiny (${$(cS(v.aNeboB))}), odečti celou skupinu „${B}“:`, latex: `${cS(v.aNeboB)} - ${cS(v.b)} = ${cS(o.jenA)}` },
    { popis: `Ani jedno (negace „aspoň jedno“): ze všech odečti ty, kdo patří aspoň do jedné skupiny:`, latex: `${cS(v.celkem)} - ${cS(v.aNeboB)} = ${cS(o.ani)}`, diagram },
  ];
  let zaver: string;
  let pocet: number;
  if (otazka === 'jenA' || otazka === 'jenB' || otazka === 'ani') {
    pocet = o[otazka];
    zaver = `${tx(OTAZKY_VENN[otazka](v.mnoziny))} = ${cS(pocet)}`;
    kroky.push({ popis: `Odpověď přečti z diagramu: v oblasti „${OTAZKY_VENN[otazka](v.mnoziny)}“ je ${$(cS(pocet))}.` });
  } else if (otazka === 'neB') {
    pocet = o.neB;
    kroky.push({ popis: `„Ne ${B}“ je negace skupiny „${B}“: ze všech odečti celou skupinu „${B}“ (i ty, kdo patří do obou):`, latex: `${cS(v.celkem)} - ${cS(v.b)} = ${cS(pocet)}` });
    zaver = `${cS(v.celkem)} - ${cS(v.b)} = ${cS(pocet)}`;
  } else if (otazka === 'neA') {
    pocet = o.neA;
    kroky.push({ popis: `„Ne ${A}“ je negace skupiny „${A}“. Celá skupina „${A}“ má ${$(`${cS(o.jenA)} + ${cS(v.ab)} = ${cS(o.A)}`)}. Odečti ji ode všech:`, latex: `${cS(v.celkem)} - ${cS(o.A)} = ${cS(pocet)}` });
    zaver = `${cS(v.celkem)} - ${cS(o.A)} = ${cS(pocet)}`;
  } else if (otazka === 'A') {
    pocet = o.A;
    kroky.push({ popis: `Celá skupina „${A}“: oblast „jen ${A}“ a k tomu ti, kdo patří do obou:`, latex: `${cS(o.jenA)} + ${cS(v.ab)} = ${cS(pocet)}` });
    zaver = `${cS(o.jenA)} + ${cS(v.ab)} = ${cS(pocet)}`;
  } else {
    pocet = o.jenJedna;
    kroky.push({ popis: `Jen do jedné skupiny patří oblasti „jen ${A}“ a „jen ${B}“. Ty, kdo patří do obou, nepočítej:`, latex: `${cS(o.jenA)} + ${cS(o.jenB)} = ${cS(pocet)}` });
    zaver = `${cS(o.jenA)} + ${cS(o.jenB)} = ${cS(pocet)}`;
  }
  return { kroky, zadaniTex: tx('počet'), zaverTex: zaver, pocet, diagram };
}

// ---------------------------------------------------------------------------
// Čísla splňující více podmínek

export type Podminka = { druh: 'nasobek'; d: number } | { druh: 'neniNasobek'; d: number } | { druh: 'cifSoucet'; s: number } | { druh: 'sude' } | { druh: 'liche' } | { druh: 'ruzneCifry' };

const cifSoucet = (x: number) => [...String(x)].reduce((s, c) => s + Number(c), 0);
const splnuje = (x: number, p: Podminka) =>
  p.druh === 'nasobek' ? x % p.d === 0 : p.druh === 'neniNasobek' ? x % p.d !== 0 : p.druh === 'cifSoucet' ? cifSoucet(x) === p.s : p.druh === 'sude' ? x % 2 === 0 : p.druh === 'liche' ? x % 2 === 1 : new Set(String(x)).size === String(x).length;
export const textPodminky = (p: Podminka) =>
  p.druh === 'nasobek' ? `jsou dělitelná ${p.d}` : p.druh === 'neniNasobek' ? `nejsou dělitelná ${p.d}` : p.druh === 'cifSoucet' ? `mají ciferný součet ${p.s}` : p.druh === 'sude' ? 'jsou sudá' : p.druh === 'liche' ? 'jsou lichá' : 'mají každou číslici jinou';

/** Všechna čísla od..do splňující všechny podmínky. */
export const cislaPodminek = (od: number, doo: number, p: Podminka[]) => Array.from({ length: doo - od + 1 }, (_, i) => od + i).filter((x) => p.every((q) => splnuje(x, q)));

/** Výpis čísel splňujících víc podmínek: nejdřív podle první podmínky systematicky, pak škrtat. */
export function podminkyPostup(od: number, doo: number, p: Podminka[]): ReseniK & { cisla: number[] } {
  if (!p.length) throw new ChybaK('Zadej aspoň jednu podmínku.');
  const [prvni, ...dalsi] = p;
  let kand = cislaPodminek(od, doo, [prvni]);
  const kroky: Krok[] = [];
  if (prvni.druh === 'cifSoucet') {
    kroky.push({ popis: `Začni první podmínkou a postupuj systematicky podle první číslice: k ní dopočítej druhou tak, aby ciferný součet byl ${$(cS(prvni.s))}. Čísla od ${od} do ${doo} s ciferným součtem ${prvni.s}: ${kand.join(', ')}.` });
  } else if (prvni.druh === 'nasobek') {
    kroky.push({ popis: `Začni první podmínkou: vypiš násobky čísla ${$(cS(prvni.d))} od ${od} do ${doo}: ${kand.join(', ')}.` });
  } else kroky.push({ popis: `Čísla od ${od} do ${doo}, která ${textPodminky(prvni)}: ${kand.join(', ')}.` });
  for (const q of dalsi) {
    const ven = kand.filter((x) => !splnuje(x, q));
    kand = kand.filter((x) => splnuje(x, q));
    kroky.push({
      popis: `Podmínka „${textPodminky(q)}“${q.druh === 'neniNasobek' ? ' je negace dělitelnosti' : ''}: ${ven.length ? `škrtni ${ven.join(', ')}` : 'všechna čísla ji splňují, nic neškrtáš'}. Zbývá ${kand.length ? kand.join(', ') : 'žádné číslo'}.`,
    });
  }
  return { kroky, zadaniTex: tx('čísla'), zaverTex: `${tx('čísla:')}\\ ${kand.join(', ')}`, cisla: kand };
}

// ---------------------------------------------------------------------------
// Kontrola vypsaných výsledků (odpověď typu 'vypis')

/** Odstraní diakritiku (Ž → Z). */
const bezDiakr = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** Přečte výpis výsledků „AB, AC, BC“; symboly jsou jednotlivé znaky ze sady (bez diakritiky, když je to jednoznačné). */
export function prectiVypis(vstup: string, symboly: string[], k: number): { vysledky: string[][]; chyba?: string } {
  const S = symboly.map((x) => x.toUpperCase());
  const kusy = vstup
    .toUpperCase()
    .split(/[,;\s]+/)
    .map((x) => x.replace(/[-–—+()[\]{}|/.]/g, ''))
    .filter(Boolean);
  if (!kusy.length) return { vysledky: [], chyba: 'Napiš výsledky oddělené čárkou, třeba AB, AC, BC.' };
  const out: string[][] = [];
  for (const kus of kusy) {
    const v: string[] = [];
    for (const z of [...kus]) {
      let i = S.indexOf(z);
      if (i < 0) {
        const kand = S.map((s, j) => (bezDiakr(s) === bezDiakr(z) ? j : -1)).filter((j) => j >= 0);
        if (kand.length === 1) i = kand[0];
      }
      if (i < 0) return { vysledky: [], chyba: `Znak „${z}“ v úloze není. Používej jen ${symboly.join(', ')}.` };
      v.push(symboly[i]);
    }
    if (v.length !== k) return { vysledky: [], chyba: `„${kus}“: každý výsledek má mít ${k} ${tvar(k, ['znak', 'znaky', 'znaků'])}${k === 2 ? ', třeba AB' : ''}. Výsledky odděl čárkou.` };
    out.push(v);
  }
  return { vysledky: out };
}

/** Kontrola výpisu: všechny výsledky, žádný navíc, žádný dvakrát. */
export function zkontrolujVypis(spravne: string[], symboly: string[], poradi: boolean, vstup: string): Hodnoceni {
  const k = [...spravne[0]].length;
  const p = prectiVypis(vstup, symboly, k);
  if (p.chyba) return { stav: 'neplatne', zprava: p.chyba };
  const norm = (v: string[]) => (poradi ? v : [...v].sort((a, b) => symboly.indexOf(a) - symboly.indexOf(b))).join('');
  const spr = new Set(spravne.map((s) => norm([...s])));
  const videno = new Map<string, string>();
  const dvakrat: string[] = [];
  const navic: string[] = [];
  for (const v of p.vysledky) {
    const t = v.join('');
    const n = norm(v);
    if (videno.has(n)) dvakrat.push(videno.get(n) === t ? t : `${videno.get(n)} a ${t}`);
    else videno.set(n, t);
    if (!spr.has(n)) navic.push(t);
  }
  if (navic.length) {
    const stejne = navic.find((t) => new Set([...t]).size < [...t].length);
    if (stejne) return { stav: 'spatne', zprava: `${stejne} sem nepatří: bez vracení se stejný prvek nedá vybrat dvakrát. Zkus to znovu.` };
    return { stav: 'spatne', zprava: `${navic.slice(0, 3).join(', ')} sem ${navic.length === 1 ? 'nepatří' : 'nepatří'}. Zkus to znovu, nebo si nech poradit.` };
  }
  if (dvakrat.length) {
    const t = dvakrat[0];
    return { stav: 'spatne', zprava: t.includes(' a ') ? `${t} je tentýž výsledek: na pořadí tu nezáleží. Nech jen jeden z nich.` : `${t} máš ve výpisu dvakrát.` };
  }
  const chybi = spr.size - videno.size;
  if (chybi > 0) return { stav: 'spatne', zprava: `${chybi === 1 ? 'Chybí ještě 1 výsledek' : `Chybí ještě ${chybi} ${tvar(chybi, ['výsledek', 'výsledky', 'výsledků'])}`}. Postupuj systematicky: první prvek podrž a měň jen druhý.` };
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Náhled výpisu v poli odpovědi. */
export function nahledVypisu(vstup: string, symboly: string[], k: number): string | null {
  const p = prectiVypis(vstup, symboly, k);
  if (p.chyba) return null;
  return `${p.vysledky.map((v) => v.join('')).join(', ')} (${vysledku(p.vysledky.length)})`;
}

// ---------------------------------------------------------------------------
// Řešené příklady ve výkladu (ResenyPriklad)

export type ZadaniKomb =
  | { typ: 'soucin'; skupiny: Skupina[]; strom?: boolean }
  | { typ: 'vyber'; prvky: string[]; k: number; vraceni: boolean; poradi: boolean; strom?: boolean; tabulka?: boolean; urovne?: string[]; co?: string }
  | { typ: 'sacek'; obsah: [string, number][]; poradi: boolean; vraceni?: boolean }
  | { typ: 'cisla'; cifry: number[]; delka: number; opakovani: boolean; podminka?: PodminkaCisla }
  | { typ: 'aspon'; n: number; k: number; co1: string; co2: string; celek?: string }
  | { typ: 'venn'; venn: Venn; otazka: OtazkaVenn; kdo?: string }
  | { typ: 'podminky'; od: number; do: number; podminky: Podminka[] };

/** Řešený příklad: postup, titulek (liché položky LaTeX) a diagram k zadání. */
export function resKomb(z: ZadaniKomb): { r: ReseniK; titulek: string[]; diagram?: DiagramZadani } {
  if (z.typ === 'soucin') return { r: soucinPostup(z.skupiny, { strom: z.strom }), titulek: [`kolik je možností: ${z.skupiny.map((s) => s.nazev).join(', ')}`] };
  if (z.typ === 'vyber') {
    const v = { vraceni: z.vraceni, poradi: z.poradi };
    return {
      r: vyberPostup(z.prvky, z.k, v, { strom: z.strom, tabulka: z.tabulka, urovne: z.urovne, co: z.co }),
      titulek: [`${z.k === 2 ? 'dvojice' : z.k === 3 ? 'trojice' : 'výběry'} z prvků ${z.prvky.join(', ')}, ${z.vraceni ? 's vracením' : 'bez vracení'}, ${z.poradi ? 'na pořadí záleží' : 'na pořadí nezáleží'}`],
    };
  }
  if (z.typ === 'sacek') return { r: sacekPostup(z.obsah, { vraceni: z.vraceni ?? false, poradi: z.poradi }), titulek: ['tah dvou kuliček ze sáčku'] };
  if (z.typ === 'cisla') return { r: cislaPostup(z.cifry, z.delka, z.opakovani, z.podminka), titulek: [`${z.delka}místná čísla z číslic ${z.cifry.join(', ')}${z.opakovani ? ' (smějí se opakovat)' : ' (bez opakování)'}${z.podminka ? `, ${NAZVY_PODMINEK[z.podminka]}` : ''}`] };
  if (z.typ === 'aspon') return { r: asponPostup(z.n, z.k, { co1: z.co1, co2: z.co2 }, z.celek), titulek: [`aspoň jednou ${z.co1}`] };
  if (z.typ === 'venn') {
    const r = vennPostup(z.venn, z.otazka, { kdo: z.kdo ?? 'žáků' });
    return { r, titulek: [`dvě skupiny (${z.venn.mnoziny.join(' a ')}), otázka „${OTAZKY_VENN[z.otazka](z.venn.mnoziny)}“`] };
  }
  if (z.typ === 'podminky') return { r: podminkyPostup(z.od, z.do, z.podminky), titulek: [`čísla od ${z.od} do ${z.do}, která ${z.podminky.map(textPodminky).join(' a ')}`] };
  throw new ChybaK('Neznámý typ příkladu.');
}
