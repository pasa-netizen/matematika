// Charakteristiky souboru dat (témata 2.41 a 2.42): aritmetický průměr (i z tabulky četností, chybějící
// hodnota, přidání a odebrání hodnoty, spojení dvou skupin), medián (lichý i sudý počet hodnot, z tabulky
// četností), modus (i u nečíselných dat, víc modů), variační rozpětí, odlehlé hodnoty, odhad z vzorku.
//
// Pojmy a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-004-ZV9-012 „Vypočítá a interpretuje základní charakteristiky souboru dat.“,
//     komentář: „Posuzuje, jak výběr dat, odlehlé hodnoty nebo použitá charakteristika ovlivňují výsledný
//     závěr.“; ilustrativní úlohy: Jana přečetla 15, 19, 20, 0 a 36 stran (průměr 18), Tereza dala 2, 4, 1
//     a 3 góly a chce průměr aspoň 3 z pěti zápasů (aspoň 5 gólů), „Jak se po odstranění 20 ze souboru
//     20, 80, 70 a 75 změní aritmetický průměr?“;
//   - NPI ČR, Předmětový modelový ŠVP Matematika pro 2. stupeň (2025): 6. ročník „Určí aritmetický průměr
//     souboru dat.“, 8. ročník „Určí a popíše aritmetický průměr, medián a modus …; rozpozná vliv
//     odlehlých hodnot …; určí vhodné metody výběru vzorku …“;
//   - Wikipedie (cs): Aritmetický průměr („součet všech hodnot vydělený jejich počtem“, jediná výrazně
//     odlišná hodnota průměr zkreslí), Vážený průměr (třída A 20 žáků s průměrem 80, třída B 32 žáků
//     s průměrem 90, dohromady 4 480 : 52 ≐ 86,15, ne 85), Medián („dělí řadu vzestupně seřazených výsledků
//     na dvě stejně početné poloviny“, u sudého počtu „aritmetický průměr hodnot na místech n/2 a n/2+1“,
//     mzdy 20, 30 a 70 tisíc → medián 30), Modus („hodnota, která se … vyskytuje nejčastěji“, „nemusí být
//     určen jednoznačně“, lze ho použít i pro nečíselná data), Variační rozpětí („R = xmax − xmin“),
//     Výběrový soubor (reprezentativní vzorek, náhodný výběr, zkreslení);
//   - Math is Fun: Mean (6, 11, 7 → 8), Median (u sudého počtu průměr dvou prostředních: 21 a 23 → 22),
//     Mode (dva mody 3 a 6; když se každá hodnota vyskytuje jen jednou, modus není), Central measures
//     (3, 4, 4, 5, 104: průměr 24, medián 4, modus 4, bez 104 průměr 4; oslava: 6 dětí po 13 letech
//     a 5 miminek po 1 roce, průměr asi 7,5, medián i modus 13), Conducting a survey (náhodný výběr, větší
//     vzorek je přesnější, anketa na koupališti „umíte plavat?“ je zkreslená);
//   - ČSÚ: Průměrné mzdy 4. čtvrtletí 2024 (průměr 49 229 Kč, medián 41 739 Kč, „zhruba dvě třetiny
//     zaměstnanců mají mzdu nižší než celostátní průměr“), Výběrové šetření pracovních sil („náhodně
//     vybraném vzorku“, 22,7 tis. bytů, 0,5 % všech obydlených bytů).
// Výsledky testy porovnávají s příklady ze zdrojů (statistika.test.ts).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { texD, textD, type Des } from './desetinna.ts';
import type { DiagramZadani, Osa } from './grafy.ts';

export class ChybaS extends Error {}

const R6 = (n: number) => Math.round(n * 1e6) / 1e6;
const celeC = (n: number) => Math.abs(n - Math.round(n)) < 1e-9;
export const soucet = (a: number[]) => R6(a.reduce((s, x) => s + x, 0));
/** Číslo zaokrouhlené na d desetinných míst (polovina nahoru, i u záporných čísel podle absolutní hodnoty). */
export const zaokr = (n: number, d: number) => Math.sign(n) * (Math.round(Math.abs(n) * 10 ** d + 1e-9) / 10 ** d);

/** Číslo jako desetinné číslo knihovny desetinna.ts (nejvýš 6 desetinných míst). */
export function naDes(x: number): Des {
  const v = R6(x);
  let d = 0;
  while (d < 6 && !celeC(v * 10 ** d)) d++;
  return { n: Math.round(v * 10 ** d), d };
}
/** Desetinná místa čísla. */
export const mist = (x: number) => naDes(x).d;
/** Číslo v LaTeXu: „12{,}5“, „-3“, „41\,739“. */
export const cS = (x: number) => texD(naDes(x));
/** Číslo jako text: „12,5“, „−3“, „41 739“. */
export const xS = (x: number) => textD(naDes(x));
/** Číslo v LaTeXu v závorce, je-li záporné. */
const cZ = (x: number) => (x < 0 ? `(${cS(x)})` : cS(x));
const $ = (t: string) => `$${t}$`;
/** Text do LaTeXu bez znaků, které LaTeX nepřečte. */
export const tx = (s: string) => `\\text{${s.replace(/[{}\\$%&#_^~]/g, '')}}`;

/** Seznam hodnot jako text: čísla oddělená čárkou, u desetinných čísel středníkem. */
export function seznamText(data: (number | string)[]): string {
  const des = data.some((x) => typeof x === 'number' && !celeC(x));
  return data.map((x) => (typeof x === 'number' ? xS(x) : x)).join(des ? '; ' : ', ');
}
/** Seznam hodnot v LaTeXu; zvyraznit: indexy, které se orámují. */
export function seznamTex(data: number[], zvyraznit: number[] = []): string {
  const des = data.some((x) => !celeC(x));
  return data.map((x, i) => (zvyraznit.includes(i) ? `\\boxed{${cS(x)}}` : cS(x))).join(des ? ';\\ ' : ',\\ ');
}
const plus = (a: number[]) => a.map((x, i) => (i ? cZ(x) : cS(x))).join(' + ');

/** Vztah „=“, nebo „≐“ a zaokrouhlení na d míst, podle toho, jestli x má víc desetinných míst. */
function rovno(x: number, d = 2): { tex: string; hodnota: number; presne: boolean } {
  if (mist(x) <= d) return { tex: `= ${cS(x)}`, hodnota: R6(x), presne: true };
  const z = zaokr(x, d);
  // zaokrouhlené číslo má přesně d desetinných míst (2,10, ne 2,1)
  return { tex: `\\doteq ${texD({ n: Math.round(z * 10 ** d), d })}`, hodnota: z, presne: false };
}
/** Slovo „na setiny / desetiny / celá čísla“. */
export const naRadText = (d: number) => (d === 0 ? 'na celá čísla' : d === 1 ? 'na desetiny' : d === 2 ? 'na setiny' : `na ${d} desetinná místa`);

export interface ReseniS extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
}

// ---------------------------------------------------------------------------
// Čtení vstupu (kalkulačka)

/** Čísla oddělená středníkem nebo mezerou; desetinná čárka. Samotné čárky mezi celými čísly („3,5,7“) bere jako oddělovače. */
export function prectiCisla(s: string): number[] {
  const t = s.trim().replace(/[−–]/g, '-');
  if (!t) throw new ChybaS('Napiš aspoň jedno číslo.');
  let kusy: string[];
  if (/[;\s]/.test(t)) kusy = t.split(/[;\s]+/).map((x) => x.replace(/,$/, ''));
  else if ((t.match(/,/g) ?? []).length > 1) kusy = t.split(',');
  else kusy = [t];
  const cisla = kusy.filter(Boolean).map((x) => {
    if (!/^-?\d+(,\d+|\.\d+)?$/.test(x)) throw new ChybaS(`„${x}“ není číslo. Čísla odděluj středníkem nebo mezerou, desetinnou čárku piš čárkou (2,5).`);
    return Number(x.replace(',', '.'));
  });
  if (cisla.length > 60) throw new ChybaS('Napiš nejvýš 60 čísel.');
  return cisla;
}

// ---------------------------------------------------------------------------
// Základní charakteristiky

export const prumer = (data: number[]) => {
  if (!data.length) throw new ChybaS('Soubor nemá žádné hodnoty.');
  return R6(soucet(data) / data.length);
};
export const seradit = (data: number[]) => [...data].sort((a, b) => a - b);
export function median(data: number[]): number {
  if (!data.length) throw new ChybaS('Soubor nemá žádné hodnoty.');
  const s = seradit(data);
  const n = s.length;
  return n % 2 ? s[(n - 1) / 2] : R6((s[n / 2 - 1] + s[n / 2]) / 2);
}
/** Četnosti hodnot v pořadí prvního výskytu (čísla seřazená). */
export function cetnostiHodnot<T extends number | string>(data: T[]): { hodnoty: T[]; cetnosti: number[] } {
  const h = [...new Set(data)];
  if (h.every((x) => typeof x === 'number')) (h as number[]).sort((a, b) => a - b);
  return { hodnoty: h, cetnosti: h.map((x) => data.filter((d) => d === x).length) };
}
/** Mody: hodnoty s největší četností; prázdné pole, když se všechny hodnoty vyskytují stejně často. */
export function mody<T extends number | string>(data: T[]): T[] {
  const { hodnoty, cetnosti } = cetnostiHodnot(data);
  const max = Math.max(...cetnosti);
  if (cetnosti.every((c) => c === max) && hodnoty.length > 1) return [];
  return hodnoty.filter((_, i) => cetnosti[i] === max);
}
export const rozpeti = (data: number[]) => R6(Math.max(...data) - Math.min(...data));

// ---------------------------------------------------------------------------
// Průměr

/** Aritmetický průměr: součet hodnot dělený jejich počtem. d: na kolik míst zaokrouhlit, když nevyjde přesně. */
export function prumerPostup(data: number[], volby: { d?: number } = {}): ReseniS & { prumer: number; presne: boolean } {
  const n = data.length;
  if (!n) throw new ChybaS('Napiš aspoň jednu hodnotu.');
  const s = soucet(data);
  const p = s / n;
  const r = rovno(p, volby.d ?? 2);
  const kroky: Krok[] = [
    { popis: `Sečti všechny hodnoty${data.includes(0) ? '. Nulu nevynechávej, je to taky jedna z hodnot' : ''}:`, latex: `${plus(data)} = ${cS(s)}` },
    { popis: `Spočítej, kolik je hodnot: ${$(cS(n))}. Součet vyděl počtem hodnot:`, latex: `\\frac{${cS(s)}}{${cS(n)}} ${r.tex}` },
  ];
  if (!r.presne) kroky.push({ popis: `Dělení nevyjde beze zbytku, a tak průměr zaokrouhli ${naRadText(volby.d ?? 2)}.` });
  if (data.length > 1) {
    const lo = Math.min(...data);
    const hi = Math.max(...data);
    kroky.push({ popis: `Kontrola: průměr leží mezi nejmenší a největší hodnotou, ${$(`${cS(lo)} \\le ${cS(r.hodnota)} \\le ${cS(hi)}`)}.` });
  }
  return { kroky, zadaniTex: tx('průměr'), zaverTex: `${tx('průměr')} = \\frac{${cS(s)}}{${cS(n)}} ${r.tex}`, prumer: r.hodnota, presne: r.presne };
}

/** Průměr z tabulky četností (vážený průměr): každou hodnotu krát její četnost. */
export function vazenyPostup(hodnoty: number[], cetnosti: number[], volby: { d?: number; co?: string } = {}): ReseniS & { prumer: number; presne: boolean } {
  if (hodnoty.length !== cetnosti.length || !hodnoty.length) throw new ChybaS('Každá hodnota potřebuje svou četnost.');
  if (cetnosti.some((c) => c < 0 || !celeC(c))) throw new ChybaS('Četnost musí být celé nezáporné číslo.');
  const n = soucet(cetnosti);
  if (!n) throw new ChybaS('Aspoň jedna četnost musí být větší než nula.');
  const s = soucet(hodnoty.map((h, i) => h * cetnosti[i]));
  const r = rovno(s / n, volby.d ?? 2);
  const kroky: Krok[] = [
    { popis: `Hodnota, která se vyskytuje vícekrát, se do součtu počítá tolikrát, kolik je její četnost. Každou hodnotu proto vynásob její četností a součiny sečti:`, latex: `${hodnoty.map((h, i) => `${cZ(h)} \\cdot ${cS(cetnosti[i])}`).join(' + ')} = ${cS(s)}` },
    { popis: `Počet všech hodnot${volby.co ? ` (${volby.co})` : ''} je součet četností:`, latex: `${plus(cetnosti)} = ${cS(n)}` },
    { popis: `Součet vyděl počtem všech hodnot, ne počtem řádků tabulky (${$(cS(hodnoty.length))}):`, latex: `\\frac{${cS(s)}}{${cS(n)}} ${r.tex}` },
  ];
  if (!r.presne) kroky.push({ popis: `Dělení nevyjde beze zbytku, a tak průměr zaokrouhli ${naRadText(volby.d ?? 2)}.` });
  return { kroky, zadaniTex: tx('průměr'), zaverTex: `${tx('průměr')} = \\frac{${cS(s)}}{${cS(n)}} ${r.tex}`, prumer: r.hodnota, presne: r.presne };
}

/** Chybějící hodnota: průměr p z n hodnot, n − 1 hodnot známe. aspon: průměr má být aspoň p. */
export function chybejiciPostup(zname: number[], p: number, n: number, volby: { aspon?: boolean } = {}): ReseniS & { hodnota: number } {
  if (zname.length !== n - 1) throw new ChybaS(`Známých hodnot musí být o jednu méně než všech (${n - 1}).`);
  const celkem = R6(p * n);
  const s = soucet(zname);
  const x = R6(celkem - s);
  const kroky: Krok[] = [
    { popis: `Průměr ${$(cS(p))} z ${$(cS(n))} hodnot znamená, že součet všech ${$(cS(n))} hodnot je průměr krát počet hodnot${volby.aspon ? '. Aby průměr byl aspoň ' + $(cS(p)) + ', musí být součet aspoň' : ''}:`, latex: `${cS(p)} \\cdot ${cS(n)} = ${cS(celkem)}` },
    { popis: `Známé hodnoty dají dohromady:`, latex: `${plus(zname)} = ${cS(s)}` },
    { popis: `Chybějící hodnota je to, co do součtu ještě chybí:`, latex: `${cS(celkem)} - ${cS(s)} = ${cS(x)}` },
    { popis: `Zkouška: ${$(`\\frac{${plus([...zname, x])}}{${cS(n)}} = \\frac{${cS(celkem)}}{${cS(n)}} = ${cS(p)}`)}.${volby.aspon ? ` S menší hodnotou by součet nestačil a průměr by byl menší než ${$(cS(p))}.` : ''}` },
  ];
  return { kroky, zadaniTex: tx('chybějící hodnota'), zaverTex: `${cS(celkem)} - ${cS(s)} = ${cS(x)}`, hodnota: x };
}

/** Nový průměr po přidání, nebo odebrání jedné hodnoty, když znáš jen průměr a počet hodnot. */
export function zmenaPrumeruPostup(p: number, n: number, x: number, co: 'pridat' | 'odebrat', volby: { d?: number } = {}): ReseniS & { prumer: number } {
  if (co === 'odebrat' && n < 2) throw new ChybaS('Po odebrání musí zůstat aspoň jedna hodnota.');
  const s = R6(p * n);
  const s2 = co === 'pridat' ? R6(s + x) : R6(s - x);
  const n2 = co === 'pridat' ? n + 1 : n - 1;
  const r = rovno(s2 / n2, volby.d ?? 2);
  const kroky: Krok[] = [
    { popis: `Průměry se nesčítají ani neodčítají. Nejdřív zjisti součet všech ${$(cS(n))} hodnot: průměr krát počet.`, latex: `${cS(p)} \\cdot ${cS(n)} = ${cS(s)}` },
    { popis: co === 'pridat' ? `Přidáním hodnoty ${$(cS(x))} se součet zvětší a hodnot bude ${$(cS(n2))}:` : `Odebráním hodnoty ${$(cS(x))} se součet zmenší a hodnot zbude ${$(cS(n2))}:`, latex: `${cS(s)} ${co === 'pridat' ? '+' : '-'} ${cZ(x)} = ${cS(s2)}` },
    { popis: 'Nový průměr je nový součet dělený novým počtem hodnot:', latex: `\\frac{${cS(s2)}}{${cS(n2)}} ${r.tex}` },
  ];
  const vetsi = (co === 'pridat' && x > p) || (co === 'odebrat' && x < p);
  const mensi = (co === 'pridat' && x < p) || (co === 'odebrat' && x > p);
  kroky.push({ popis: vetsi ? `Průměr se zvětšil, protože ${co === 'pridat' ? 'přidaná hodnota je větší' : 'odebraná hodnota je menší'} než původní průměr.` : mensi ? `Průměr se zmenšil, protože ${co === 'pridat' ? 'přidaná hodnota je menší' : 'odebraná hodnota je větší'} než původní průměr.` : 'Průměr se nezměnil, protože hodnota je stejná jako původní průměr.' });
  return { kroky, zadaniTex: tx('nový průměr'), zaverTex: `${tx('nový průměr')} = \\frac{${cS(s2)}}{${cS(n2)}} ${r.tex}`, prumer: r.hodnota };
}

/** Oprava průměru: jedna hodnota byla zapsaná špatně (počet hodnot se nemění). */
export function opravaPostup(p: number, n: number, spatne: number, spravne: number): ReseniS & { prumer: number } {
  const s = R6(p * n);
  const s2 = R6(s - spatne + spravne);
  const r = rovno(s2 / n, 2);
  const d = R6(Math.abs(spravne - spatne));
  return {
    kroky: [
      { popis: 'Nejdřív zjisti součet, ze kterého vyšel chybný průměr: průměr krát počet hodnot.', latex: `${cS(p)} \\cdot ${cS(n)} = ${cS(s)}` },
      { popis: `V součtu je ${$(cS(spatne))} místo ${$(cS(spravne))}. Špatnou hodnotu odečti a správnou přičti:`, latex: `${cS(s)} - ${cZ(spatne)} + ${cZ(spravne)} = ${cS(s2)}` },
      { popis: 'Počet hodnot se nezměnil. Správný průměr:', latex: `\\frac{${cS(s2)}}{${cS(n)}} ${r.tex}` },
      { popis: `Průměr se ${spravne > spatne ? 'zvětšil' : 'zmenšil'} o ${$(`\\frac{${cS(d)}}{${cS(n)}} ${rovno(d / n, 2).tex}`)}: rozdíl ${xS(d)} se rozdělí mezi všech ${xS(n)} hodnot.` },
    ],
    zadaniTex: tx('správný průměr'),
    zaverTex: `${tx('správný průměr')} = \\frac{${cS(s2)}}{${cS(n)}} ${r.tex}`,
    prumer: r.hodnota,
  };
}

/** Průměr dvou (i víc) skupin dohromady: součty skupin, ne průměr průměrů. */
export function spojeniPostup(skupiny: { nazev: string; n: number; p: number }[], volby: { d?: number } = {}): ReseniS & { prumer: number } {
  if (skupiny.length < 2) throw new ChybaS('Zadej aspoň dvě skupiny.');
  const soucty = skupiny.map((g) => R6(g.n * g.p));
  const s = soucet(soucty);
  const n = soucet(skupiny.map((g) => g.n));
  const r = rovno(s / n, volby.d ?? 2);
  const kroky: Krok[] = [
    { popis: 'Součet hodnot v každé skupině je její průměr krát počet členů:', latex: `\\begin{aligned} ${skupiny.map((g, i) => `${tx(g.nazev)} &\\quad ${cS(g.p)} \\cdot ${cS(g.n)} = ${cS(soucty[i])}`).join(' \\\\ ')} \\end{aligned}` },
    { popis: 'Sečti součty i počty členů:', latex: `${plus(soucty)} = ${cS(s)} \\qquad ${plus(skupiny.map((g) => g.n))} = ${cS(n)}` },
    { popis: 'Společný průměr je celkový součet dělený celkovým počtem:', latex: `\\frac{${cS(s)}}{${cS(n)}} ${r.tex}` },
  ];
  const pp = prumer(skupiny.map((g) => g.p));
  if (new Set(skupiny.map((g) => g.n)).size > 1 && Math.abs(pp - s / n) > 1e-9) {
    kroky.push({ popis: `Průměr průměrů ${$(`\\frac{${plus(skupiny.map((g) => g.p))}}{${skupiny.length}} ${rovno(pp, 2).tex}`)} by byl špatně. Skupiny jsou různě velké a větší skupina musí mít větší váhu.` });
  }
  return { kroky, zadaniTex: tx('společný průměr'), zaverTex: `${tx('společný průměr')} = \\frac{${cS(s)}}{${cS(n)}} ${r.tex}`, prumer: r.hodnota };
}

// ---------------------------------------------------------------------------
// Medián, modus, rozpětí

/** Medián: seřadit, prostřední hodnota, u sudého počtu průměr dvou prostředních. */
export function medianPostup(data: number[]): ReseniS & { median: number; serazena: number[] } {
  const n = data.length;
  if (!n) throw new ChybaS('Napiš aspoň jednu hodnotu.');
  const s = seradit(data);
  const m = median(data);
  const kroky: Krok[] = [{ popis: 'Seřaď hodnoty od nejmenší po největší. Žádnou nevynechej, i ty, které se opakují:', latex: seznamTex(s) }];
  if (n % 2) {
    const k = (n + 1) / 2;
    kroky.push({ popis: `Hodnot je ${$(cS(n))}, to je liché číslo. Uprostřed je jedna hodnota, ${k}. v pořadí: před ní i za ní je ${$(cS(k - 1))} hodnot.`, latex: seznamTex(s, [k - 1]) });
  } else {
    const k = n / 2;
    kroky.push({ popis: `Hodnot je ${$(cS(n))}, to je sudé číslo. Uprostřed jsou dvě hodnoty, ${k}. a ${k + 1}. v pořadí:`, latex: seznamTex(s, [k - 1, k]) });
    kroky.push({ popis: 'Medián je průměr těchto dvou prostředních hodnot:', latex: `\\frac{${plus([s[k - 1], s[k]])}}{2} = ${cS(m)}` });
  }
  return { kroky, zadaniTex: tx('medián'), zaverTex: `${tx('medián')} = ${cS(m)}`, median: m, serazena: s };
}

/** Modus: nejčastější hodnota (i nečíselná). Víc modů, nebo žádný, když jsou všechny hodnoty stejně časté. */
export function modusPostup<T extends number | string>(data: T[]): ReseniS & { mody: T[] } {
  if (!data.length) throw new ChybaS('Napiš aspoň jednu hodnotu.');
  const { hodnoty, cetnosti } = cetnostiHodnot(data);
  const m = mody(data);
  const t = (x: T): string => (typeof x === 'number' ? xS(x) : String(x));
  const kroky: Krok[] = [
    { popis: `Spočítej, kolikrát se která hodnota vyskytuje (četnost): ${hodnoty.map((h, i) => `${typeof h === 'number' ? $(cS(h)) : `„${h}“`}: ${cetnosti[i]}×`).join(', ')}.` },
  ];
  const max = Math.max(...cetnosti);
  if (!m.length) kroky.push({ popis: `Všechny hodnoty se vyskytují stejně často (${max}×). Žádná není častější než ostatní, a tak modus neurčíme.` });
  else if (m.length === 1) kroky.push({ popis: `Nejčastěji, ${max}×, se vyskytuje ${typeof m[0] === 'number' ? $(cS(m[0])) : `„${m[0]}“`}. To je modus.` });
  else kroky.push({ popis: `Nejčastěji, ${max}×, se vyskytuje víc hodnot: ${m.map((x) => (typeof x === 'number' ? $(cS(x)) : `„${x}“`)).join(' a ')}. Modus pak není jednoznačný a uvádějí se všechny tyto hodnoty.` });
  const zaver = !m.length ? tx('modus neurčíme') : m.length === 1 ? `${tx('modus')} = ${typeof m[0] === 'number' ? cS(m[0]) : tx(t(m[0]))}` : `${tx('mody')}\\ ${m.map((x) => (typeof x === 'number' ? cS(x) : tx(t(x)))).join(tx(' a '))}`;
  return { kroky, zadaniTex: tx('modus'), zaverTex: zaver, mody: m };
}

/** Variační rozpětí: největší hodnota minus nejmenší. */
export function rozpetiPostup(data: number[]): ReseniS & { rozpeti: number } {
  if (!data.length) throw new ChybaS('Napiš aspoň jednu hodnotu.');
  const hi = Math.max(...data);
  const lo = Math.min(...data);
  const r = R6(hi - lo);
  return {
    kroky: [
      { popis: `Najdi největší hodnotu (${$(cS(hi))}) a nejmenší hodnotu (${$(cS(lo))}).` },
      { popis: 'Rozpětí je jejich rozdíl. Říká, jak daleko od sebe leží krajní hodnoty:', latex: `${cS(hi)} - ${cZ(lo)} = ${cS(r)}` },
    ],
    zadaniTex: tx('rozpětí'),
    zaverTex: `${tx('rozpětí')} = ${cS(hi)} - ${cZ(lo)} = ${cS(r)}`,
    rozpeti: r,
  };
}

/** Medián z tabulky četností: pořadí prostřední hodnoty a postupné sčítání četností. */
export function medianTabulkaPostup(hodnoty: number[], cetnosti: number[]): ReseniS & { median: number } {
  const n = soucet(cetnosti);
  if (!n) throw new ChybaS('Aspoň jedna četnost musí být větší než nula.');
  const data = hodnoty.flatMap((h, i) => Array<number>(cetnosti[i]).fill(h));
  const s = seradit(data);
  const m = median(data);
  const poradi = n % 2 ? [(n + 1) / 2] : [n / 2, n / 2 + 1];
  const kum: number[] = [];
  cetnosti.reduce((a, c, i) => (kum[i] = a + c), 0);
  const kroky: Krok[] = [
    { popis: 'Hodnoty v tabulce jsou seřazené od nejmenší. Všech hodnot je součet četností:', latex: `${plus(cetnosti)} = ${cS(n)}` },
    {
      popis: n % 2 ? `Počet je lichý, a tak je medián ${poradi[0]}. hodnota v pořadí.` : `Počet je sudý, a tak jsou uprostřed ${poradi[0]}. a ${poradi[1]}. hodnota v pořadí.`,
    },
    {
      popis: `Sčítej četnosti postupně shora, dokud nedojdeš k ${poradi.at(-1)}. hodnotě: ${hodnoty.map((h, i) => `do hodnoty ${$(cS(h))} je to ${kum[i]}`).slice(0, hodnoty.findIndex((_, i) => kum[i] >= poradi.at(-1)!) + 1).join(', ')}.`,
    },
  ];
  if (n % 2) kroky.push({ popis: `${poradi[0]}. hodnota v pořadí je ${$(cS(m))}.` });
  else kroky.push({ popis: `${poradi[0]}. hodnota je ${$(cS(s[poradi[0] - 1]))}, ${poradi[1]}. hodnota je ${$(cS(s[poradi[1] - 1]))}. Medián je jejich průměr:`, latex: `\\frac{${cS(s[poradi[0] - 1])} + ${cZ(s[poradi[1] - 1])}}{2} = ${cS(m)}` });
  return { kroky, zadaniTex: tx('medián'), zaverTex: `${tx('medián')} = ${cS(m)}`, median: m };
}

// ---------------------------------------------------------------------------
// Odlehlé hodnoty, vliv změny dat

/** „o 2,5“, nebo „asi o 8,24“ (zaokrouhleno na setiny). */
const zmenaText = (x: number) => (mist(x) <= 2 ? `o ${$(cS(x))}` : `asi o ${$(cS(zaokr(x, 2)))}`);

/** Porovná průměr a medián s odlehlou hodnotou (index i) a bez ní. */
export function odlehlaPostup(data: number[], i: number): ReseniS & { s: { prumer: number; median: number }; bez: { prumer: number; median: number } } {
  const bezData = data.filter((_, j) => j !== i);
  const s = { prumer: prumer(data), median: median(data) };
  const bez = { prumer: prumer(bezData), median: median(bezData) };
  const rp = rovno(s.prumer, 2);
  const rb = rovno(bez.prumer, 2);
  const kroky: Krok[] = [
    { popis: `Hodnota ${$(cS(data[i]))} se výrazně liší od ostatních: je to odlehlá hodnota.` },
    { popis: `Průměr se všemi hodnotami a bez hodnoty ${$(cS(data[i]))}:`, latex: `\\frac{${cS(soucet(data))}}{${data.length}} ${rp.tex} \\qquad \\frac{${cS(soucet(bezData))}}{${bezData.length}} ${rb.tex}` },
    { popis: `Medián se všemi hodnotami je ${$(cS(s.median))}, bez odlehlé hodnoty ${$(cS(bez.median))}.` },
    {
      popis: `Průměr se změnil ${zmenaText(Math.abs(s.prumer - bez.prumer))}, ${s.median === bez.median ? 'medián se nezměnil vůbec' : `medián jen ${zmenaText(Math.abs(s.median - bez.median))}`}. Odlehlá hodnota průměr táhne k sobě, medián skoro neovlivní. Medián zajímá jen pořadí: odlehlá hodnota je pořád jen jedna hodnota na kraji.`,
    },
  ];
  return { kroky, zadaniTex: tx('odlehlá hodnota'), zaverTex: `${tx('průměr')}\\ ${cS(rp.hodnota)} \\to ${cS(rb.hodnota)},\\quad ${tx('medián')}\\ ${cS(s.median)} \\to ${cS(bez.median)}`, s, bez };
}

export type Charakteristika = 'prumer' | 'median' | 'modus';
export const NAZVY_CH: Record<Charakteristika, string> = { prumer: 'průměr', median: 'medián', modus: 'modus' };
export type Smer = 'zvysi' | 'snizi' | 'stejne';
export const SMERY: Record<Smer, string> = { zvysi: 'zvětší se', snizi: 'zmenší se', stejne: 'nezmění se' };

/** Jak se změní průměr / medián / modus po přidání nebo odebrání hodnoty (spočítá obojí a porovná). */
export function vlivPostup(data: number[], zmena: { co: 'pridat' | 'odebrat'; x: number }, ch: Charakteristika): ReseniS & { smer: Smer; pred: number; po: number } {
  let po: number[];
  if (zmena.co === 'pridat') po = [...data, zmena.x];
  else {
    const j = data.indexOf(zmena.x);
    if (j < 0) throw new ChybaS(`Hodnota ${xS(zmena.x)} v souboru není.`);
    po = data.filter((_, k) => k !== j);
  }
  const f = (d: number[]) => {
    if (ch === 'prumer') return prumer(d);
    if (ch === 'median') return median(d);
    const m = mody(d);
    if (m.length !== 1) throw new ChybaS('Modus není jednoznačný.');
    return m[0];
  };
  const a = f(data);
  const b = f(po);
  const smer: Smer = b > a + 1e-9 ? 'zvysi' : b < a - 1e-9 ? 'snizi' : 'stejne';
  const popisCh = (d: number[]) => {
    if (ch === 'prumer') return `${$(`\\frac{${cS(soucet(d))}}{${d.length}} ${rovno(prumer(d), 2).tex}`)}`;
    if (ch === 'median') return `${$(cS(median(d)))} (seřazeno: ${$(seznamTex(seradit(d)))})`;
    return $(cS(f(d)));
  };
  const kroky: Krok[] = [
    { popis: `${NAZVY_CH[ch].charAt(0).toUpperCase() + NAZVY_CH[ch].slice(1)} původního souboru: ${popisCh(data)}.` },
    { popis: `${zmena.co === 'pridat' ? 'Po přidání' : 'Po odebrání'} hodnoty ${$(cS(zmena.x))}: ${popisCh(po)}.` },
    {
      popis:
        ch === 'prumer'
          ? smer === 'stejne'
            ? 'Průměr se nezměnil: hodnota je stejná jako průměr.'
            : `Průměr se ${smer === 'zvysi' ? 'zvětšil' : 'zmenšil'}: ${zmena.co === 'pridat' ? 'přidaná' : 'odebraná'} hodnota je ${(zmena.co === 'pridat') === (smer === 'zvysi') ? 'větší' : 'menší'} než původní průměr. Stačilo to poznat i bez počítání.`
          : `${NAZVY_CH[ch].charAt(0).toUpperCase() + NAZVY_CH[ch].slice(1)} se ${smer === 'zvysi' ? 'zvětšil' : smer === 'snizi' ? 'zmenšil' : 'nezměnil'}.`,
    },
  ];
  return { kroky, zadaniTex: tx(NAZVY_CH[ch]), zaverTex: `${tx(NAZVY_CH[ch])}\\ ${cS(a)} \\to ${cS(b)}:\\ ${tx(SMERY[smer])}`, smer, pred: a, po: b };
}

/** Odhad pro celý soubor z náhodného vzorku: stejná část celku. */
export function odhadPostup(vzorek: number, kolik: number, celek: number, co: string): ReseniS & { odhad: number } {
  if (kolik > vzorek) throw new ChybaS('Ve vzorku nemůže být víc, než je jeho velikost.');
  const odhad = R6((kolik / vzorek) * celek);
  const pr = R6((kolik / vzorek) * 100);
  const kroky: Krok[] = [
    { popis: `Ve vzorku je ${co} ${$(`\\frac{${cS(kolik)}}{${cS(vzorek)}}`)} všech${celeC(pr * 10) ? `, to je ${$(`${cS(pr)}\\,\\%`)}` : ''}.` },
    { popis: 'Když je vzorek vybraný náhodně, je v celém souboru přibližně stejná část:', latex: `\\frac{${cS(kolik)}}{${cS(vzorek)}} \\cdot ${cS(celek)} = ${cS(odhad)}` },
    { popis: 'Je to jen odhad. Jiný náhodný vzorek by dal trochu jiné číslo. Čím větší vzorek, tím je odhad spolehlivější.' },
  ];
  return { kroky, zadaniTex: tx('odhad'), zaverTex: `\\frac{${cS(kolik)}}{${cS(vzorek)}} \\cdot ${cS(celek)} = ${cS(odhad)}`, odhad };
}

// ---------------------------------------------------------------------------
// Diagramy

/** Pěkná osa pro tečkový diagram: od, do, krok (hodnoty uvnitř). */
export function osaDat(data: number[], dilku = 10): Osa {
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const rozsah = Math.max(hi - lo, 1);
  let krok = 1;
  const cela = data.every((x) => celeC(x));
  for (const k of [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000, 10000]) {
    if (cela && k < 1) continue;
    krok = k;
    if (rozsah / k <= dilku) break;
  }
  const od = Math.floor(lo / krok - 1e-9) * krok;
  const doo = Math.ceil(hi / krok + 1e-9) * krok;
  return [R6(od === lo ? od - krok : od), R6(doo === hi ? doo + krok : doo), krok];
}

/** Tečkový diagram dat (hodnoty na číselné ose, stejné hodnoty nad sebou), volitelně se značkami průměru a mediánu. */
export function teckovy(data: number[], volby: { prumer?: boolean; median?: boolean; popis?: string; zvyraznit?: number[] } = {}): DiagramZadani {
  return { druh: 'teckovy', hodnoty: data, osa: osaDat(data), popis: volby.popis, prumer: volby.prumer ? prumer(data) : undefined, median: volby.median ? median(data) : undefined, zvyraznit: volby.zvyraznit };
}

// ---------------------------------------------------------------------------
// Volba charakteristiky a výběr vzorku

export const PROC_CH: Record<Charakteristika, string> = {
  prumer: 'Hodnoty jsou čísla bez odlehlých hodnot a chceš „spravedlivý podíl“: kolik by měl každý, kdyby se všechno rozdělilo rovným dílem.',
  median: 'Data obsahují odlehlé hodnoty (pár velmi vysokých platů, cen nebo časů). Medián řekne, jaká je hodnota „uprostřed“, a extrémy ho neovlivní.',
  modus: 'Zajímá tě nejčastější hodnota, nebo data nejsou čísla (barvy, značky, velikosti). Průměr ani medián tu nedávají smysl.',
};

export function volbaChPostup(situace: string, ch: Charakteristika): ReseniS {
  const jine: Record<Charakteristika, string> = {
    prumer: 'Medián by nevyužil všechny hodnoty, modus by u čísel, která se skoro neopakují, nic neřekl.',
    median: 'Průměr by odlehlé hodnoty vytáhly nahoru (nebo dolů) a většina hodnot by pod ním (nad ním) ležela.',
    modus: 'Průměrná velikost nebo barva by nebyla k ničemu: třeba průměr velikostí 38 a 40 je 39, i když tu velikost nikdo nechce.',
  };
  return { kroky: [{ popis: `Situace: ${situace} ${PROC_CH[ch]}` }, { popis: jine[ch] }], zadaniTex: tx('charakteristika'), zaverTex: tx(NAZVY_CH[ch].charAt(0).toUpperCase() + NAZVY_CH[ch].slice(1)) };
}

/** Vyhodnocení způsobu výběru vzorku: proč je (není) reprezentativní. */
export function vzorekPostup(otazka: string, dobra: string, proc: string, spatne: [string, string][]): ReseniS {
  return {
    kroky: [
      { popis: `${otazka} Vzorek je dobrý, když se co nejvíc podobá celému souboru (je reprezentativní). Nejlépe toho dosáhneš náhodným výběrem z celého souboru, kde má každý stejnou šanci být vybrán, a dost velkým vzorkem.` },
      { popis: `Správně: „${dobra}“. ${proc}` },
      ...spatne.map(([m, d]) => ({ popis: `„${m}“: ${d}` })),
    ],
    zadaniTex: tx('výběr vzorku'),
    zaverTex: tx(dobra),
  };
}

// ---------------------------------------------------------------------------
// Model výběru vzorku: smyšlená škola, ve které známe údaj u každého žáka

export interface Zak {
  rocnik: 6 | 7 | 8 | 9;
  trida: string;
  /** chodí do basketbalového kroužku */
  basketbal: boolean;
  /** výška v cm */
  vyska: number;
}

/** Deterministický generátor náhodných čísel (mulberry32). */
export function nahoda(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Smyšlená škola: 4 ročníky po 3 třídách po 25 žácích (300 žáků). Starší žáci jsou vyšší, basketbalisté taky. */
export function skola(seed = 2025): Zak[] {
  const r = nahoda(seed);
  // přibližně normální rozdělení: součet tří rovnoměrných čísel
  const sum = () => (r() + r() + r() - 1.5) * 2;
  const zaci: Zak[] = [];
  for (const rocnik of [6, 7, 8, 9] as const) {
    for (const t of ['A', 'B', 'C']) {
      for (let i = 0; i < 25; i++) {
        const basketbal = r() < 0.12;
        zaci.push({ rocnik, trida: `${rocnik}. ${t}`, basketbal, vyska: Math.round(149 + (rocnik - 6) * 6.5 + (basketbal ? 9 : 0) + sum() * 7) });
      }
    }
  }
  return zaci;
}

export type MetodaVyberu = 'nahodny' | 'basketbal' | 'rocnik9' | 'trida';
export const METODY_VYBERU: Record<MetodaVyberu, string> = {
  nahodny: 'Náhodně z celé školy',
  basketbal: 'Jen z basketbalového kroužku',
  rocnik9: 'Jen z 9. ročníku',
  trida: 'Jen ze třídy 6. A',
};

/** Indexy žáků ve vzorku velikosti n vybraného danou metodou (náhodně ze skupiny, kterou metoda dovolí). */
export function vyberVzorku(zaci: Zak[], metoda: MetodaVyberu, n: number, seed: number): number[] {
  const skupina = zaci.map((z, i) => ({ z, i })).filter(({ z }) => (metoda === 'basketbal' ? z.basketbal : metoda === 'rocnik9' ? z.rocnik === 9 : metoda === 'trida' ? z.trida === '6. A' : true)).map(({ i }) => i);
  const r = nahoda(seed);
  const b = [...skupina];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b.slice(0, Math.min(n, b.length));
}

// ---------------------------------------------------------------------------
// Data ze zdrojů

/** RVP, ilustrativní úloha Na začátku: Jana a stránky knížky (po–pá, ve čtvrtek nečetla). */
export const JANA = { dny: ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek'], stranky: [15, 19, 20, 0, 36] };
/** RVP, ilustrativní úloha Na cestě: Tereza, góly v prvních čtyřech zápasech, cíl průměr aspoň 3 z pěti. */
export const TEREZA = { goly: [2, 4, 1, 3], cil: 3, zapasu: 5 };
/** RVP, ilustrativní úloha Splněno: odebrání 20 ze souboru 20, 80, 70, 75. */
export const RVP_ODEBRANI = [20, 80, 70, 75];
/** Wikipedie, Vážený průměr: třída A a B. */
export const TRIDY = [
  { nazev: 'třída A', n: 20, p: 80 },
  { nazev: 'třída B', n: 32, p: 90 },
];
/** Math is Fun, Central measures: odlehlá hodnota 104. */
export const MIF_ODLEHLA = [3, 4, 4, 5, 104];
/** Math is Fun, Central measures: oslava, 6 dětí po 13 letech a 5 miminek po 1 roce. */
export const OSLAVA = { veky: [13, 1], pocty: [6, 5] };
/** ČSÚ, Průměrné mzdy 4. čtvrtletí 2024 (Kč). */
export const MZDY_CSU = { prumer: 49229, median: 41739 };

// ---------------------------------------------------------------------------
// Řešené příklady ve výkladu (ResenyPriklad)

export type ZadaniS =
  | { typ: 'prumer'; data: number[]; d?: number; graf?: { kategorie: string[]; popisY: string; popisX?: string } }
  | { typ: 'vazeny'; hodnoty: number[]; cetnosti: number[]; znak?: string; d?: number; co?: string }
  | { typ: 'chybejici'; zname: number[]; prumer: number; n: number; aspon?: boolean }
  | { typ: 'zmena'; prumer: number; n: number; x: number; co: 'pridat' | 'odebrat'; d?: number }
  | { typ: 'spojeni'; skupiny: { nazev: string; n: number; p: number }[]; d?: number }
  | { typ: 'oprava'; prumer: number; n: number; spatne: number; spravne: number }
  | { typ: 'median'; data: number[]; diagram?: boolean }
  | { typ: 'modus'; data: (number | string)[] }
  | { typ: 'rozpeti'; data: number[] }
  | { typ: 'medianTabulka'; hodnoty: number[]; cetnosti: number[]; znak?: string }
  | { typ: 'odlehla'; data: number[]; i: number }
  | { typ: 'vliv'; data: number[]; co: 'pridat' | 'odebrat'; x: number; ch: Charakteristika }
  | { typ: 'odhad'; vzorek: number; kolik: number; celek: number; co: string }
  | { typ: 'volbaCh'; situace: string; ch: Charakteristika };

/** Tabulka četností (hodnota, četnost) jako diagram. */
export function tabulkaHodnot(znak: string, hodnoty: (number | string)[], cetnosti: number[]): DiagramZadani {
  return {
    druh: 'tabulka',
    hlavicka: [znak.charAt(0).toUpperCase() + znak.slice(1), 'četnost'],
    radky: [...hodnoty.map((h, i) => [typeof h === 'number' ? xS(h) : h, xS(cetnosti[i])]), ['celkem', xS(soucet(cetnosti))]],
    zvyraznitRadek: hodnoty.length,
  };
}

const nazevNahoru = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Řešený příklad: postup, titulek (liché položky LaTeX) a diagram k zadání. */
export function resS(z: ZadaniS): { r: ReseniS; titulek: string[]; diagram?: DiagramZadani } {
  if (z.typ === 'prumer') {
    const diagram: DiagramZadani | undefined = z.graf
      ? { druh: 'sloupcovy', kategorie: z.graf.kategorie, rady: [{ nazev: z.graf.popisY, hodnoty: z.data }], osa: osaSloupcu(z.data), popisY: z.graf.popisY, popisX: z.graf.popisX, hodnotyNad: true }
      : undefined;
    const r = prumerPostup(z.data, { d: z.d });
    if (diagram?.druh === 'sloupcovy') {
      r.kroky.push({ popis: 'V diagramu je průměr vodorovná čára. Co sloupce mají nad ní, přesně vyplní mezery pod ní: po vyrovnání by všechny sloupce byly vysoké jako průměr.', diagram: { ...diagram, cara: { hodnota: r.prumer, popis: `průměr ${xS(r.prumer)}` } } });
    }
    return { r, titulek: [`průměr čísel ${seznamText(z.data)}`], diagram };
  }
  if (z.typ === 'vazeny') return { r: vazenyPostup(z.hodnoty, z.cetnosti, { d: z.d, co: z.co }), titulek: ['průměr z tabulky četností'], diagram: tabulkaHodnot(z.znak ?? 'hodnota', z.hodnoty, z.cetnosti) };
  if (z.typ === 'chybejici') return { r: chybejiciPostup(z.zname, z.prumer, z.n, { aspon: z.aspon }), titulek: [z.aspon ? 'kolik nejméně, aby průměr byl aspoň ' : 'chybějící hodnota, když průměr je ', cS(z.prumer)] };
  if (z.typ === 'zmena') return { r: zmenaPrumeruPostup(z.prumer, z.n, z.x, z.co, { d: z.d }), titulek: [`nový průměr po ${z.co === 'pridat' ? 'přidání' : 'odebrání'} hodnoty `, cS(z.x)] };
  if (z.typ === 'oprava') return { r: opravaPostup(z.prumer, z.n, z.spatne, z.spravne), titulek: ['oprava chybně zapsané hodnoty'] };
  if (z.typ === 'spojeni') return { r: spojeniPostup(z.skupiny, { d: z.d }), titulek: ['průměr dvou skupin dohromady'] };
  if (z.typ === 'median') return { r: medianPostup(z.data), titulek: [`medián čísel ${seznamText(z.data)}`], diagram: z.diagram ? teckovy(z.data, { median: true }) : undefined };
  if (z.typ === 'modus') return { r: modusPostup(z.data), titulek: [`modus ${z.data.every((x) => typeof x === 'number') ? 'čísel ' : ''}${seznamText(z.data)}`] };
  if (z.typ === 'rozpeti') return { r: rozpetiPostup(z.data), titulek: [`rozpětí čísel ${seznamText(z.data)}`] };
  if (z.typ === 'medianTabulka') return { r: medianTabulkaPostup(z.hodnoty, z.cetnosti), titulek: ['medián z tabulky četností'], diagram: tabulkaHodnot(z.znak ?? 'hodnota', z.hodnoty, z.cetnosti) };
  if (z.typ === 'odlehla') return { r: odlehlaPostup(z.data, z.i), titulek: ['odlehlá hodnota ', cS(z.data[z.i])], diagram: teckovy(z.data, { prumer: true, median: true, zvyraznit: [z.i] }) };
  if (z.typ === 'vliv') return { r: vlivPostup(z.data, { co: z.co, x: z.x }, z.ch), titulek: [`jak se změní ${NAZVY_CH[z.ch]} po ${z.co === 'pridat' ? 'přidání' : 'odebrání'} hodnoty `, cS(z.x)] };
  if (z.typ === 'odhad') return { r: odhadPostup(z.vzorek, z.kolik, z.celek, z.co), titulek: ['odhad z náhodného vzorku'] };
  if (z.typ === 'volbaCh') return { r: volbaChPostup(z.situace, z.ch), titulek: ['která charakteristika se hodí'] };
  throw new ChybaS('Neznámý typ příkladu.');
}

/** Svislá osa sloupcového diagramu od nuly s pěkným krokem. */
export function osaSloupcu(h: number[], dilku = 8): Osa {
  const hi = Math.max(1, ...h);
  let krok = 1;
  for (const k of [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000]) {
    krok = k;
    if (hi / k <= dilku) break;
  }
  return [0, (Math.floor(hi / krok + 1e-9) + 1) * krok, krok];
}

export { nazevNahoru };
