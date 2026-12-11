// Poměr, rozdělení v poměru, měřítko plánu a mapy (téma 2.45).
// Základní tvar poměru (krácení, rozšíření u desetinných čísel a zlomků, převod jednotek), doplnění
// chybějícího členu, převrácený poměr, rovnost dvou poměrů, zvětšení a zmenšení čísla v daném poměru,
// rozdělení celku v poměru (i postupném), dopočítání celku nebo části ze známé části či rozdílu,
// úměra s neznámým členem, spojení dvou poměrů do postupného, měřítko plánu a mapy (skutečná
// vzdálenost, vzdálenost na mapě, určení měřítka). Počítá se přesně (zlomky v BigInt).
//
// Ověřeno ze zdrojů, které se shodují:
//   - Š. Nováková, Poměr v kurikulu základní školy, bakalářská práce, PF JČU České Budějovice 2015
//     (dspace.jcu.cz): poměr „a : b [čteme a ku b]“, „Číslo a je prvním členem poměru a číslo b je
//     druhým členem.“, „Převrácený poměr k poměru a ∶ b je poměr b ∶ a.“, „Pokud má poměr více jak
//     dva členy, říkáme mu postupný poměr“, „Poměr, jehož členy (čísla) jsou nesoudělná přirozená
//     čísla, označujeme jako poměr v základním tvaru.“, „Rozšiřováním ani krácením se hodnota poměru
//     nemění.“, 0,6 : 3/2 = 6 : 15 = 2 : 5; dělení na dílky „počet dílků je dán součtem všech částí
//     poměru“ (8 cm v poměru 3 : 5 → 3 cm a 5 cm); „Změnit hodnotu v daném poměru znamená vynásobit
//     hodnotu tímto poměrem, který je ve tvaru zlomku.“ (300 Kč v poměru 5 : 3 → 500 Kč, první člen
//     je nová částka); „Úměra je označením pro rovnost dvou poměrů.“, „součin vnějších členů se
//     rovná součinu vnitřních členů“; měřítko 1 : 400: „1 centimetr na mapě, zobrazuje 400 cm (tj.
//     4 m) ve skutečnosti“, úlohy s měřítkem 40 : 1 (64 cm na obrázku = 1,6 cm ve skutečnosti);
//   - T. Činčerová, Poměr a měřítko ve výuce matematiky na základní škole, diplomová práce, FPE ZČU
//     Plzeň 2021 (dspace5.zcu.cz), podle učebnice Odvárko, Kadleček: Matematika pro 7. ročník ZŠ,
//     Prometheus: „Podíl a ∶ b, kde a, b jsou kladná racionální čísla, nazýváme poměr čísel a a b.“,
//     „Poměr čteme ‚a ku b‘.“, „Poměr je v základním tvaru, pokud jsou jeho členy přirozená čísla
//     a tato čísla jsou nesoudělná.“, krácení největším společným dělitelem 27 : 18 = 3 : 2;
//     zvětšení a zmenšení y = a/b · x („Prvním členem poměru bude nový počet porcí a druhým členem
//     bude původní“); rozdělení celku: „Sečteme členy poměru“, „Součtem a + b vydělíme číslo x“;
//     postupný poměr a ∶ b ∶ c, spojení 2 : 1 a 3 : 1 → 6 : 3 : 1 přes nejmenší společný násobek;
//     úměra a ∶ b = c ∶ d, „součin vnějších členů úměry je roven součinu vnitřních členů“; měřítko
//     1 : 25 000: „1 cm na mapě je 25 000 cm = 250 m = 0,25 km ve skutečnosti“, mapy velkého
//     měřítka do 1 : 200 000;
//   - Wikipedie (cs), Poměr: „Poměr tři ku jedné zapisujeme 3 : 1“, 1 000 Kč v poměru 7 : 3 → 700 Kč
//     a 300 Kč, 500 ml v poměru 5 : 2 : 3 → 250, 100 a 150 ml; Měřítko mapy: „Standardně se měřítko
//     udává poměrem 1 : M“, 1 : 200 000 → „1 cm na mapě je 200 000 cm = 2 000 m = 2 km ve
//     skutečnosti“, 1 : 50 000 je podrobná turistická mapa (500 m na 1 cm);
//   - kurzy.cz, Výpočet měřítka mapy: „1 cm na mapě je 500 m v realitě“ (1 : 50 000);
//     ZŠ Londýnská, pracovní list Poměr: rozšiřování a krácení, „Základním tvarem poměru jsou vždy
//     celá nesoudělná čísla“, šťáva ředěná 1 : 9, zlevnění v poměru 3 : 4, 1 080 Kč v poměru 2 : 3 : 4;
//   - RVP ZV 2025, MAT-MAT-005-ZV9-016: „Řeší reálné problémy pomocí poměru, úměry a procent.“,
//     „Zapíše podíl jako dva stejné poměry a modeluje proporcionální vztah.“

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rovnaR, rozvoj, strR, texR, textR, zalom, P10, type R } from './mocniny-deseti.ts';
import { jednotka, prectiJednotku, prectiUdaj, texU, textU, zaokrouhli, type Jednotka, type Udaj } from './jednotky.ts';

export class ChybaPom extends Error {}

// ---------------------------------------------------------------------------
// Čísla

const absB = (x: bigint) => (x < 0n ? -x : x);
export function nsdB(a: bigint, b: bigint): bigint {
  a = absB(a);
  b = absB(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export const nsnB = (a: bigint, b: bigint) => (a / nsdB(a, b)) * b;
const jeCele = (x: R) => x.j === 1n;
const B = (x: R) => x.c;
/** konečné desetinné číslo (ne periodické) */
const konecne = (x: R) => rozvoj(x) !== null;

/** Člen poměru; zadaný zlomkem (3/4) se tak i ukáže. */
export interface Clen {
  x: R;
  zlomkem?: boolean;
}

/** Číslo v LaTeXu; zlomkem, když tak bylo zadané nebo nemá konečný desetinný rozvoj. */
export const texC = (c: Clen | R) => {
  const x = 'x' in c ? c.x : c;
  const zl = 'x' in c && c.zlomkem;
  return zl && x.j !== 1n ? `\\frac{${x.c}}{${x.j}}` : texR(x);
};
export const textC = (c: Clen | R) => {
  const x = 'x' in c ? c.x : c;
  const zl = 'x' in c && c.zlomkem;
  return zl && x.j !== 1n ? `${x.c}/${x.j}` : textR(x);
};

/** Poměr v LaTeXu: 3 : 2 : 1. */
export const texPomer = (xs: (Clen | R)[]) => xs.map(texC).join(' : ');
/** Poměr do věty: 3 : 2 : 1. */
export const textPomer = (xs: (Clen | R)[]) => xs.map(textC).join(' : ');

/** Výsledek v LaTeXu: přesně, nebo zlomek ≐ zaokrouhlení na setiny. */
const texVysl = (x: R) => (konecne(x) ? texR(x) : `${texR(x)} \\doteq ${texR(zaokrouhli(x, 2))}`);
const textVysl = (x: R) => (konecne(x) ? textR(x) : `asi ${textR(zaokrouhli(x, 2))}`);

/** Kolikrát: 3krát, 2,5krát. */
const krat = (x: R) => `${textR(x)}krát`;
const dilku = (n: R) => (jeCele(n) ? (n.c === 1n ? 'dílek' : n.c <= 4n ? 'dílky' : 'dílků') : 'dílku');

/** Poměr v základním tvaru (přirozená nesoudělná čísla). */
export function zakladniTvar(xs: R[]): R[] {
  let L = 1n;
  for (const x of xs) L = nsnB(L, x.j);
  const cela = xs.map((x) => (x.c * L) / x.j);
  const g = cela.reduce((a, b) => nsdB(a, b));
  return cela.map((c) => r(c / g));
}

/** Jsou poměry stejné (jeden je násobkem druhého)? */
export const stejnyPomer = (a: R[], b: R[]) => a.length === b.length && a.every((x, i) => rovnaR(kratR(x, b[0]), kratR(a[0], b[i])));

// ---------------------------------------------------------------------------
// Čtení zápisu

/** Člen poměru: 3, 0,6, 3/4, 1 1/2. */
export function prectiClen(vstup: string): Clen | null {
  const s = vstup.trim();
  const z = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (z) return Number(z[2]) === 0 ? null : { x: r(BigInt(z[1]), BigInt(z[2])), zlomkem: true };
  const sm = s.match(/^(\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (sm && Number(sm[3]) > 0) return { x: plusR(r(BigInt(sm[1])), r(BigInt(sm[2]), BigInt(sm[3]))), zlomkem: true };
  const x = prectiCislo(s);
  return x && x.c >= 0n ? { x } : null;
}

/** Poměr ze zápisu „3 : 4“, „3:4:5“, „0,6 : 2“, „3/4 : 5/6“, „2 m : 40 cm“, „1 : 50 000“, „3 ku 4“. */
export function prectiPomer(vstup: string): { cleny: Clen[]; jednotky: (Jednotka | null)[] } | null {
  const casti = vstup.replace(/∶/g, ':').split(/:|\bku\b/);
  if (casti.length < 2) return null;
  const cleny: Clen[] = [];
  const jednotky: (Jednotka | null)[] = [];
  for (const c of casti) {
    const t = c.trim();
    const cl = prectiClen(t);
    if (cl) {
      cleny.push(cl);
      jednotky.push(null);
      continue;
    }
    const u = prectiUdaj(t);
    if (!u || u.x.c < 0n) return null;
    cleny.push({ x: u.x });
    jednotky.push(u.j);
  }
  return { cleny, jednotky };
}

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniPom extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledný poměr */
  pomer?: R[];
  /** výsledné číslo */
  vysl?: R;
  /** části při rozdělení */
  casti?: R[];
  /** velikost jednoho dílku */
  dilek?: R;
  /** odpověď ano / ne */
  ano?: boolean;
  /** jednotka výsledku (měřítko) */
  jednotka?: Jednotka;
}

/** Přibližná šířka LaTeXu ve znacích. */
const sirka = (t: string) => t.replace(/\\(cdot|qquad)/g, '·').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1').replace(/\\[a-z]+|[{}\\ ]/g, '').length;

/** Krok postupu; dlouhý řetěz rovností se zalomí a výpočty vedle sebe (\qquad) dají pod sebe, aby se vešly na telefon. */
const k = (popis: string, latex?: string): Krok => {
  if (!latex) return { popis };
  if (latex.includes(' \\qquad ') && sirka(latex) > 24) return { popis, latex: `\\begin{gathered} ${latex.split(' \\qquad ').join(' \\\\ ')} \\end{gathered}` };
  return { popis, latex: zalom(latex, 22) };
};

/** Rozšíření nebo krácení všech členů: (a · k) : (b · k) = … */
const texUprava = (xs: (Clen | R)[], op: '\\cdot' | ':', kk: R) => xs.map((x) => `(${texC(x)} ${op} ${texR(kk)})`).join(' : ');

/**
 * Základní tvar poměru: převod na stejné jednotky, rozšíření (desetinná čísla, zlomky) a krácení
 * největším společným dělitelem. Vrací i kroky, aby šly vložit do jiného postupu.
 */
export function zakladniKroky(cleny: Clen[], jednotky: (Jednotka | null)[] = []): { kroky: Krok[]; vysl: R[]; zadaniTex: string } {
  if (cleny.length < 2) throw new ChybaPom('Poměr má aspoň dva členy, třeba 3 : 4.');
  if (cleny.some((c) => c.x.c <= 0n)) throw new ChybaPom('Členy poměru musí být kladná čísla.');
  const sJ = jednotky.some((j) => j);
  if (sJ && jednotky.some((j) => !j)) throw new ChybaPom('Jednotku napiš u všech členů poměru, nebo u žádného.');
  const js = jednotky as Jednotka[];
  if (sJ && js.some((j) => j.druh !== js[0].druh)) throw new ChybaPom('Poměrem porovnáváš jen veličiny stejného druhu, třeba dvě délky.');
  const zadaniTex = cleny.map((c, i) => (sJ ? `${texC(c)}\\ ${js[i].tex}` : texC(c))).join(' : ');
  const kroky: Krok[] = [];
  let akt: (Clen | R)[] = cleny;
  if (sJ) {
    const cil = js.reduce((a, b) => (porovnejR(b.f, a.f) < 0 ? b : a));
    const prevedene = cleny.map((c, i) => kratR(c.x, delR(js[i].f, cil.f)));
    const zmena = cleny.map((c, i) => ({ c, j: js[i], v: prevedene[i] })).filter((x) => x.j.id !== cil.id);
    if (zmena.length) {
      kroky.push(k(`Členy poměru musí být ve stejných jednotkách. Převeď je na ${cil.text}:`, zmena.map((x) => `${texU(x.c.x, x.j)} = ${texU(x.v, cil)}`).join(' \\qquad ')));
    }
    kroky.push(k(`Oba členy jsou teď v ${cil.text}. Jednotky vynech, porovnáváš jen čísla:`, `${zadaniTex} = ${texPomer(prevedene)}`));
    akt = prevedene;
  }
  let xs = akt.map((c) => ('x' in c ? c.x : c));
  if (xs.some((x) => !jeCele(x))) {
    const zlomky = akt.some((c) => 'x' in c && c.zlomkem && c.x.j !== 1n) || xs.some((x) => !konecne(x));
    let kk: R;
    let popis: string;
    if (zlomky) {
      let L = 1n;
      for (const x of xs) L = nsnB(L, x.j);
      kk = r(L);
      const jm = [...new Set(xs.filter((x) => x.j !== 1n).map((x) => String(x.j)))];
      popis = jm.length > 1 ? `Ve členech jsou zlomky. Rozšiř poměr nejmenším společným násobkem jmenovatelů ${jm.join(' a ')}, tedy číslem ${L}, aby vyšla celá čísla:` : `Ve členech je zlomek se jmenovatelem ${jm[0]}. Rozšiř poměr číslem ${L}, aby vyšla celá čísla:`;
    } else {
      const d = Math.max(...xs.map((x) => rozvoj(x)!.des.length));
      kk = r(P10(d));
      popis = `Členy jsou desetinná čísla. Rozšiř poměr číslem ${textR(kk)}, aby vyšla celá čísla (desetinná čárka se posune o ${d} ${d === 1 ? 'místo' : d <= 4 ? 'místa' : 'míst'} doprava):`;
    }
    const nove = xs.map((x) => kratR(x, kk));
    kroky.push(k(popis, `${texPomer(akt)} = ${texUprava(akt, '\\cdot', kk)} = ${texPomer(nove)}`));
    xs = nove;
    akt = nove;
  }
  const g = xs.map(B).reduce((a, b) => nsdB(a, b));
  if (g > 1n) {
    const vysl = xs.map((x) => r(B(x) / g));
    const D = `D(${xs.map((x) => texR(x)).join(', ')}) = ${g}`;
    kroky.push(k(`Největší společný dělitel členů je $${D}$. Zkrať poměr číslem ${g}, tedy vyděl jím všechny členy:`, `${texPomer(xs)} = ${texUprava(xs, ':', r(g))} = ${texPomer(vysl)}`));
    kroky.push(k(`Čísla ${vysl.map(textR).join(', ')} jsou nesoudělná, poměr je v základním tvaru.`));
    return { kroky, vysl, zadaniTex };
  }
  kroky.push(k(`Čísla ${xs.map(textR).join(', ')} jsou nesoudělná (jejich největší společný dělitel je 1), a tak ${kroky.length ? 'poměr už je' : 'poměr je'} v základním tvaru.`));
  return { kroky, vysl: xs, zadaniTex };
}

/** Úprava poměru na základní tvar: 24 : 36 = 2 : 3, 0,6 : 2 = 3 : 10, 2 m : 40 cm = 5 : 1. */
export function zakladniPostup(cleny: Clen[], jednotky: (Jednotka | null)[] = []): ReseniPom {
  const z = zakladniKroky(cleny, jednotky);
  return { zadaniTex: z.zadaniTex, kroky: z.kroky, zaverTex: `${z.zadaniTex} = ${texPomer(z.vysl)}`, pomer: z.vysl };
}

/**
 * Doplnění chybějícího členu rozšířením nebo krácením: 3 : 4 = 12 : ?, 18 : 24 = ? : 4.
 * pomer je zadaný poměr, novy má na jednom místě null (hledaný člen) a jinde známý člen.
 */
export function doplnPostup(pomer: R[], novy: (R | null)[]): ReseniPom {
  if (pomer.length !== novy.length) throw new ChybaPom('Oba poměry musí mít stejný počet členů.');
  const hledany = novy.findIndex((x) => x === null);
  const znamy = novy.findIndex((x) => x !== null);
  if (hledany < 0 || znamy < 0 || novy.filter((x) => x === null).length !== 1) throw new ChybaPom('Doplňuješ právě jeden člen.');
  if (pomer.some((x) => x.c <= 0n) || novy.some((x) => x !== null && x.c <= 0n)) throw new ChybaPom('Členy poměru musí být kladná čísla.');
  const kk = delR(novy[znamy]!, pomer[znamy]);
  const vysl = pomer.map((x) => kratR(x, kk));
  for (let i = 0; i < novy.length; i++) if (novy[i] && !rovnaR(novy[i]!, vysl[i])) throw new ChybaPom('Známé členy nového poměru neodpovídají zadanému poměru.');
  const texNovy = novy.map((x) => (x ? texR(x) : '\\square')).join(' : ');
  const zadaniTex = `${texPomer(pomer)} = ${texNovy}`;
  const kroky: Krok[] = [];
  const poradi = ['První', 'Druhý', 'Třetí', 'Čtvrtý'][znamy];
  const x0 = pomer[znamy];
  const x1 = novy[znamy]!;
  if (jeCele(kk) && kk.c > 1n) {
    kroky.push(k(`${poradi} člen se změnil z ${textR(x0)} na ${textR(x1)}, to je ${krat(kk)} víc: $${texR(x1)} : ${texR(x0)} = ${texR(kk)}$. Poměr je rozšířený číslem ${textR(kk)}. Stejným číslem vynásob i ostatní členy:`, `${texPomer(pomer)} = ${texUprava(pomer, '\\cdot', kk)} = ${texPomer(vysl)}`));
  } else if (jeCele(delR(r(1), kk)) && kk.c === 1n && kk.j > 1n) {
    const d = r(kk.j);
    kroky.push(k(`${poradi} člen se změnil z ${textR(x0)} na ${textR(x1)}, to je ${krat(d)} méně: $${texR(x0)} : ${texR(x1)} = ${texR(d)}$. Poměr je zkrácený číslem ${textR(d)}. Stejným číslem vyděl i ostatní členy:`, `${texPomer(pomer)} = ${texUprava(pomer, ':', d)} = ${texPomer(vysl)}`));
  } else {
    kroky.push(k(`${poradi} člen se změnil z ${textR(x0)} na ${textR(x1)}. Všechny členy se musí změnit stejně: vynásob je podílem $\\frac{${texR(x1)}}{${texR(x0)}}$:`, `${texPomer(pomer)} = ${pomer.map((x) => `(${texR(x)} \\cdot \\frac{${texR(x1)}}{${texR(x0)}})`).join(' : ')} = ${texPomer(vysl)}`));
  }
  kroky.push(k('Chybějící člen:', `${texR(pomer[hledany])} ${porovnejR(kk, r(1)) >= 0 ? `\\cdot ${texR(kk)}` : `: ${texR(delR(r(1), kk))}`} = ${texR(vysl[hledany])}`));
  return { zadaniTex, kroky, zaverTex: `${texPomer(pomer)} = ${texPomer(vysl)}`, vysl: vysl[hledany], pomer: vysl };
}

/** Rovnají se dva poměry? Křížové pravidlo a kontrola základním tvarem. */
export function rovnostPostup(a: R[], b: R[]): ReseniPom {
  if (a.length !== 2 || b.length !== 2) throw new ChybaPom('Porovnávám dva dvojčlenné poměry, třeba 3 : 4 a 9 : 12.');
  if ([...a, ...b].some((x) => x.c <= 0n)) throw new ChybaPom('Členy poměru musí být kladná čísla.');
  const zadaniTex = `${texPomer(a)} \\text{ a } ${texPomer(b)}`;
  const vnejsi = kratR(a[0], b[1]);
  const vnitrni = kratR(a[1], b[0]);
  const ano = rovnaR(vnejsi, vnitrni);
  const za = zakladniTvar(a);
  const zb = zakladniTvar(b);
  const kroky: Krok[] = [
    k(`Porovnej součin vnějších členů (${textR(a[0])} a ${textR(b[1])}) se součinem vnitřních členů (${textR(a[1])} a ${textR(b[0])}). Když se rovnají, poměry se rovnají a tvoří úměru:`, `${texR(a[0])} \\cdot ${texR(b[1])} = ${texR(vnejsi)} \\qquad ${texR(a[1])} \\cdot ${texR(b[0])} = ${texR(vnitrni)}`),
    k(ano ? 'Součiny jsou stejné, poměry se rovnají.' : 'Součiny se liší, poměry se nerovnají.', `${texR(vnejsi)} ${ano ? '=' : '\\neq'} ${texR(vnitrni)}`),
    k(`Kontrola základním tvarem: ${ano ? 'oba poměry mají stejný základní tvar' : 'základní tvary se liší'}.`, `${rovnaR(za[0], a[0]) && rovnaR(za[1], a[1]) ? texPomer(a) : `${texPomer(a)} = ${texPomer(za)}`} \\qquad ${rovnaR(zb[0], b[0]) && rovnaR(zb[1], b[1]) ? texPomer(b) : `${texPomer(b)} = ${texPomer(zb)}`}`),
  ];
  return { zadaniTex, kroky, zaverTex: ano ? `\\text{Ano: } ${texPomer(a)} = ${texPomer(b)}` : `\\text{Ne: } ${texPomer(a)} \\neq ${texPomer(b)}`, ano };
}

/** Celá čísla poměru (s kroky převodu na základní tvar, když nejsou celá). */
function celaCisla(cleny: R[], kroky: Krok[], proc: string): R[] {
  if (cleny.every(jeCele)) return cleny;
  const z = zakladniKroky(cleny.map((x) => ({ x })));
  kroky.push(k(`${proc} Nejdřív uprav poměr na základní tvar.`), ...z.kroky);
  return z.vysl;
}

/** Zvětšení nebo zmenšení čísla v poměru a : b (a je nové, b původní): x · a/b. */
export function zmenaPostup(x: R, pomer: R[]): ReseniPom {
  if (pomer.length !== 2) throw new ChybaPom('Číslo měníš v dvojčlenném poměru, třeba 5 : 3.');
  if (pomer.some((c) => c.c <= 0n) || x.c < 0n) throw new ChybaPom('Číslo i členy poměru musí být kladné.');
  const kroky: Krok[] = [];
  const [a, b] = celaCisla(pomer, kroky, 'Členy poměru nejsou celá čísla.');
  const zadaniTex = `${texR(x)} \\text{ v poměru } ${texPomer(pomer)}`;
  const cmp = porovnejR(a, b);
  const druh = cmp > 0 ? 'zvětšení' : cmp < 0 ? 'zmenšení' : 'beze změny';
  kroky.push(
    k(
      `První člen poměru patří k novému číslu, druhý k původnímu. Zlomek $\\frac{${texR(a)}}{${texR(b)}}$ je ${cmp > 0 ? 'větší' : cmp < 0 ? 'menší' : 'roven'}${cmp ? ' než' : ''} 1, ${cmp ? `jde o ${druh}: výsledek bude ${cmp > 0 ? 'větší' : 'menší'} než ${textR(x)}.` : 'číslo se nezmění.'}`,
    ),
  );
  const d = delR(x, b);
  const y = kratR(d, a);
  kroky.push(k(`Původní číslo ${textR(x)} odpovídá ${textR(b)} ${dilku(b) === 'dílek' ? 'dílku' : 'dílkům'} (druhý člen). Jeden dílek je:`, `${texR(x)} : ${texR(b)} = ${texVysl(d)}`));
  kroky.push(k(`Nové číslo má ${textR(a)} ${dilku(a)} (první člen):`, konecne(d) ? `${texR(d)} \\cdot ${texR(a)} = ${texVysl(y)}` : `\\frac{${texR(x)}}{${texR(b)}} \\cdot ${texR(a)} = ${texVysl(y)}`));
  kroky.push(k('Totéž zkráceně: číslo vynásob poměrem zapsaným jako zlomek.', `${texR(x)} \\cdot \\frac{${texR(a)}}{${texR(b)}} = ${texVysl(y)}`));
  return { zadaniTex, kroky, zaverTex: `${texR(x)} \\cdot \\frac{${texR(a)}}{${texR(b)}} = ${texVysl(y)}`, vysl: y };
}

/** Rozdělení celku v poměru: počet dílků, velikost dílku, části, zkouška. */
export function rozdelPostup(celek: R, pomer: R[]): ReseniPom {
  if (pomer.length < 2) throw new ChybaPom('Dělíš v poměru aspoň dvou členů, třeba 3 : 5.');
  if (pomer.some((c) => c.c <= 0n) || celek.c <= 0n) throw new ChybaPom('Celek i členy poměru musí být kladná čísla.');
  const kroky: Krok[] = [];
  const cl = celaCisla(pomer, kroky, 'Členy poměru nejsou celá čísla.');
  const zadaniTex = `${texR(celek)} \\text{ v poměru } ${texPomer(pomer)}`;
  const soucet = cl.reduce(plusR);
  kroky.push(k(`Celek rozděl na stejné dílky. Kolik jich je? Sečti členy poměru:`, `${cl.map((x) => texR(x)).join(' + ')} = ${texR(soucet)}`));
  const d = delR(celek, soucet);
  kroky.push(k(`Jeden dílek je celek dělený počtem dílků:`, `${texR(celek)} : ${texR(soucet)} = ${texVysl(d)}`));
  const casti = cl.map((x) => kratR(x, d));
  const dT = konecne(d) ? texR(d) : `\\frac{${texR(celek)}}{${texR(soucet)}}`;
  kroky.push(k(`Každá část má tolik dílků, kolik je její člen poměru:`, cl.map((x, i) => `${texR(x)} \\cdot ${dT} = ${texVysl(casti[i])}`).join(' \\qquad ')));
  const vse = casti.every(konecne);
  kroky.push(
    k(
      `Zkouška: části dají dohromady celek${vse ? ` a jsou v poměru ${textPomer(cl)}` : ''}.`,
      vse ? `${casti.map((x) => texR(x)).join(' + ')} = ${texR(celek)} \\qquad ${texPomer(casti)} = ${texPomer(cl)}` : `${casti.map((x) => texR(x)).join(' + ')} = ${texR(celek)}`,
    ),
  );
  return { zadaniTex, kroky, zaverTex: `${texR(celek)} = ${casti.map((x) => texR(x)).join(' + ')}`, casti, dilek: d };
}

/** Co je známé nebo hledané při dopočítávání: jedna část (index), celek, nebo rozdíl dvou částí. */
export type Kus = number | 'celek' | 'rozdil';

/** Dopočítání části, celku nebo rozdílu ze známé části, celku nebo rozdílu (přes velikost dílku). */
export function dilPostup(pomer: R[], znamy: Kus, hodnota: R, hledany: Kus, nazvy: string[] = []): ReseniPom {
  if (pomer.some((c) => c.c <= 0n) || hodnota.c <= 0n) throw new ChybaPom('Členy poměru i známá hodnota musí být kladné.');
  if ((znamy === 'rozdil' || hledany === 'rozdil') && pomer.length !== 2) throw new ChybaPom('Rozdíl počítám jen u dvojčlenného poměru.');
  const kroky: Krok[] = [];
  const cl = celaCisla(pomer, kroky, 'Členy poměru nejsou celá čísla.');
  const jm = (i: number) => (nazvy[i] ? `Část „${nazvy[i]}“` : `${['První', 'Druhá', 'Třetí', 'Čtvrtá'][i]} část`);
  const soucet = cl.reduce(plusR);
  const rozdil = porovnejR(cl[0], cl[1] ?? r(0)) >= 0 ? minusR(cl[0], cl[1] ?? r(0)) : minusR(cl[1], cl[0]);
  if (znamy === 'rozdil' && rozdil.c === 0n) throw new ChybaPom('Členy poměru jsou stejné, rozdíl částí je vždy 0.');
  const dilkuZnamy = znamy === 'celek' ? soucet : znamy === 'rozdil' ? rozdil : cl[znamy];
  const d = delR(hodnota, dilkuZnamy);
  const zadaniTex = `${texPomer(cl)}`;
  if (znamy === 'celek') kroky.push(k(`Celek má tolik dílků, kolik je součet členů poměru:`, `${cl.map((x) => texR(x)).join(' + ')} = ${texR(soucet)}`));
  if (znamy === 'rozdil') kroky.push(k(`Rozdíl částí odpovídá rozdílu členů poměru:`, `${texR(porovnejR(cl[0], cl[1]) >= 0 ? cl[0] : cl[1])} - ${texR(porovnejR(cl[0], cl[1]) >= 0 ? cl[1] : cl[0])} = ${texR(rozdil)}`));
  const coZnam = znamy === 'celek' ? 'Celek' : znamy === 'rozdil' ? 'Rozdíl' : jm(znamy);
  kroky.push(k(`${coZnam} má ${textR(dilkuZnamy)} ${dilku(dilkuZnamy)} a je to ${textR(hodnota)}. Jeden dílek je:`, `${texR(hodnota)} : ${texR(dilkuZnamy)} = ${texVysl(d)}`));
  const dilkuHledany = hledany === 'celek' ? soucet : hledany === 'rozdil' ? rozdil : cl[hledany];
  const v = kratR(d, dilkuHledany);
  const dT = konecne(d) ? texR(d) : `\\frac{${texR(hodnota)}}{${texR(dilkuZnamy)}}`;
  const coHled = hledany === 'celek' ? 'Celek' : hledany === 'rozdil' ? 'Rozdíl' : jm(hledany);
  const vyraz = hledany === 'celek' ? `(${cl.map((x) => texR(x)).join(' + ')}) \\cdot ${dT}` : `${texR(dilkuHledany)} \\cdot ${dT}`;
  kroky.push(k(`${coHled} má ${textR(dilkuHledany)} ${dilku(dilkuHledany)}:`, `${vyraz} = ${texVysl(v)}`));
  return { zadaniTex, kroky, zaverTex: `${vyraz} = ${texR(v)}`, vysl: v };
}

/** Úměra a : b = c : d s jedním neznámým členem (null): součin vnějších = součin vnitřních. */
export function umeraPostup(cleny: (R | null)[]): ReseniPom {
  if (cleny.length !== 4) throw new ChybaPom('Úměra má čtyři členy: a : b = c : d.');
  const i = cleny.findIndex((x) => x === null);
  if (i < 0 || cleny.filter((x) => x === null).length !== 1) throw new ChybaPom('V úměře musí chybět právě jeden člen (napiš místo něj x).');
  if (cleny.some((x) => x !== null && x.c <= 0n)) throw new ChybaPom('Členy úměry musí být kladná čísla.');
  const t = (j: number) => (cleny[j] ? texR(cleny[j]!) : 'x');
  const zadaniTex = `${t(0)} : ${t(1)} = ${t(2)} : ${t(3)}`;
  const vnejsi = i === 0 || i === 3;
  // druhý člen stejné dvojice: vnější 0 ↔ 3, vnitřní 1 ↔ 2
  const par = 3 - i;
  const dalsi = vnejsi ? [1, 2] : [0, 3];
  const citatel = kratR(cleny[dalsi[0]]!, cleny[dalsi[1]]!);
  const x = delR(citatel, cleny[par]!);
  const kroky: Krok[] = [
    k(`Úměra je rovnost dvou poměrů. Vnější členy jsou ${t(0) === 'x' ? 'x' : textR(cleny[0]!)} a ${t(3) === 'x' ? 'x' : textR(cleny[3]!)}, vnitřní ${t(1) === 'x' ? 'x' : textR(cleny[1]!)} a ${t(2) === 'x' ? 'x' : textR(cleny[2]!)}. Součin vnějších členů se rovná součinu vnitřních členů:`, `${t(0)} \\cdot ${t(3)} = ${t(1)} \\cdot ${t(2)}`),
    k(`Neznámou dostaneš, když součin ${vnejsi ? 'vnitřních' : 'vnějších'} členů vydělíš druhým ${vnejsi ? 'vnějším' : 'vnitřním'} členem, tedy číslem ${textR(cleny[par]!)}:`, `x = \\frac{${texR(cleny[dalsi[0]]!)} \\cdot ${texR(cleny[dalsi[1]]!)}}{${texR(cleny[par]!)}} = \\frac{${texR(citatel)}}{${texR(cleny[par]!)}} = ${texVysl(x)}`),
  ];
  const plne = cleny.map((c) => c ?? x);
  if (konecne(x)) kroky.push(k('Zkouška: dosaď x a porovnej součiny. Poměry se rovnají.', `${texR(plne[0])} \\cdot ${texR(plne[3])} = ${texR(plne[1])} \\cdot ${texR(plne[2])} \\qquad ${texPomer([plne[0], plne[1]])} = ${texPomer([plne[2], plne[3]])}`));
  return { zadaniTex, kroky, zaverTex: `x = ${texR(x)}`, vysl: x };
}

/** Spojení poměrů a : b a c : d (b a c patří ke stejné veličině) do postupného poměru. */
export function spojPostup(p1: R[], p2: R[], nazvy: string[] = []): ReseniPom {
  if (p1.length !== 2 || p2.length !== 2) throw new ChybaPom('Spojuji dva dvojčlenné poměry, třeba 2 : 1 a 3 : 1.');
  if ([...p1, ...p2].some((x) => x.c <= 0n)) throw new ChybaPom('Členy poměru musí být kladná čísla.');
  const kroky: Krok[] = [];
  const a = celaCisla(p1, kroky, `Členy poměru ${textPomer(p1)} nejsou celá čísla.`);
  const b = celaCisla(p2, kroky, `Členy poměru ${textPomer(p2)} nejsou celá čísla.`);
  const n = (i: number, pad: 'nom' | 'gen' = 'nom') => (nazvy[i] ? `${nazvy[i]}` : pad === 'nom' ? ['první veličina', 'prostřední veličina', 'třetí veličina'][i] : ['první veličiny', 'prostřední veličiny', 'třetí veličiny'][i]);
  const zadaniTex = `${texPomer(p1)} \\text{ a } ${texPomer(p2)}`;
  const q = nsnB(B(a[1]), B(b[0]));
  const k1 = r(q / B(a[1]));
  const k2 = r(q / B(b[0]));
  const spojeny = [kratR(a[0], k1), r(q), kratR(b[1], k2)];
  if (B(a[1]) === B(b[0])) {
    kroky.push(k(`${n(1)[0].toUpperCase()}${n(1).slice(1)} má v obou poměrech stejný počet dílků (${textR(a[1])}). Poměry můžeš rovnou spojit.`));
  } else {
    kroky.push(k(`${n(1)[0].toUpperCase()}${n(1).slice(1)} má v prvním poměru ${textR(a[1])} ${dilku(a[1])}, ve druhém ${textR(b[0])}. Rozšiř poměry tak, aby byl tento člen v obou poměrech stejný. Nejmenší společný násobek čísel ${textR(a[1])} a ${textR(b[0])} je ${q}.`));
    const r1 = rovnaR(k1, r(1)) ? '' : `${texPomer(a)} = ${texUprava(a, '\\cdot', k1)} = ${texPomer([spojeny[0], spojeny[1]])}`;
    const r2 = rovnaR(k2, r(1)) ? '' : `${texPomer(b)} = ${texUprava(b, '\\cdot', k2)} = ${texPomer([spojeny[1], spojeny[2]])}`;
    kroky.push(k(`${rovnaR(k1, r(1)) ? '' : `První poměr rozšiř číslem ${textR(k1)}`}${!rovnaR(k1, r(1)) && !rovnaR(k2, r(1)) ? ', druhý' : rovnaR(k1, r(1)) ? 'Druhý poměr rozšiř' : ''}${rovnaR(k2, r(1)) ? '' : ` číslem ${textR(k2)}`}:`, [r1, r2].filter(Boolean).join(' \\qquad ')));
  }
  kroky.push(k(`Prostřední člen je v obou poměrech ${spojeny[1].c}. Spoj poměry do postupného poměru:`, `${texPomer(spojeny)}`));
  let vysl = spojeny;
  const g = spojeny.map(B).reduce((x, y) => nsdB(x, y));
  if (g > 1n) {
    vysl = spojeny.map((x) => r(B(x) / g));
    kroky.push(k(`Všechny členy jsou dělitelné ${g}. Zkrať poměr na základní tvar:`, `${texPomer(spojeny)} = ${texUprava(spojeny, ':', r(g))} = ${texPomer(vysl)}`));
  }
  kroky.push(k(`Zkouška: první dva členy jsou v poměru ${textPomer(p1)}, poslední dva v poměru ${textPomer(p2)}.`, `${texPomer([vysl[0], vysl[1]])} = ${texPomer(p1)} \\qquad ${texPomer([vysl[1], vysl[2]])} = ${texPomer(p2)}`));
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} \\;\\Rightarrow\\; ${texPomer(vysl)}`, pomer: vysl };
}

// ---------------------------------------------------------------------------
// Měřítko plánu a mapy

/** Měřítko a : b (vzdálenost na mapě : skutečná vzdálenost). */
export type Meritko = [R, R];

export const texMeritko = (m: Meritko) => texPomer(m);
export const textMeritko = (m: Meritko) => textPomer(m);

/** Co měřítko znamená, slovy: 1 : 50 000 → „1 cm na mapě je 50 000 cm ve skutečnosti“. */
function vyznam(m: Meritko, j: Jednotka, mapa = 'na mapě'): string {
  return `$${texMeritko(m)}$ znamená, že ${textR(m[0])} ${j.text} ${mapa} je ${textR(m[1])} ${j.text} ve skutečnosti`;
}

const prevodTex = (x: R, z: Jednotka, na: Jednotka) => `${texU(x, z)} = ${texU(kratR(x, delR(z.f, na.f)), na)}`;

function prevodKrok(x: R, z: Jednotka, na: Jednotka): Krok | null {
  if (z.id === na.id) return null;
  const vetsi = porovnejR(z.f, na.f) > 0 ? z : na;
  const mensi = vetsi === z ? na : z;
  return k(`Převeď na ${na.text}: $1\\ ${vetsi.tex} = ${texR(delR(vetsi.f, mensi.f))}\\ ${mensi.tex}$.`, prevodTex(x, z, na));
}

const delkova = (j: Jednotka) => {
  if (j.druh !== 'delka' || j.anglicka) throw new ChybaPom('Vzdálenost zadej v metrických jednotkách délky: mm, cm, dm, m nebo km.');
  return j;
};

/** Skutečná vzdálenost ze vzdálenosti na mapě (plánu). */
export function skutecnostPostup(mapa: Udaj, m: Meritko, na: Jednotka, kde = 'na mapě'): ReseniPom {
  delkova(mapa.j);
  delkova(na);
  if (m.some((x) => x.c <= 0n) || mapa.x.c <= 0n) throw new ChybaPom('Měřítko i vzdálenost musí být kladné.');
  const kk = delR(m[1], m[0]);
  const v = kratR(mapa.x, kk);
  const kroky: Krok[] = [];
  const zmenseni = porovnejR(m[1], m[0]) > 0;
  const zadaniTex = `${texU(mapa.x, mapa.j)} \\text{ ${kde}, měřítko } ${texMeritko(m)}`;
  let vypocet: string;
  if (rovnaR(m[0], r(1))) {
    kroky.push(k(`Měřítko ${vyznam(m, mapa.j, kde)}. Skutečná vzdálenost je ${krat(m[1])} větší, a tak násob ${textR(m[1])}:`, (vypocet = `${texU(mapa.x, mapa.j)} \\cdot ${texR(m[1])} = ${texU(v, mapa.j)}`)));
  } else if (rovnaR(m[1], r(1))) {
    kroky.push(k(`Měřítko ${texMeritko(m)} je zvětšení: ${textR(m[0])} ${mapa.j.text} ${kde} je 1 ${mapa.j.text} ve skutečnosti. Skutečná délka je ${krat(m[0])} menší, a tak děl ${textR(m[0])}:`, (vypocet = `${texU(mapa.x, mapa.j)} : ${texR(m[0])} = ${texU(v, mapa.j)}`)));
  } else {
    kroky.push(k(`Měřítko ${vyznam(m, mapa.j, kde)}. Skutečná vzdálenost je ${zmenseni ? 'větší' : 'menší'}: vynásob zlomkem $\\frac{${texR(m[1])}}{${texR(m[0])}}$.`, (vypocet = `${texU(mapa.x, mapa.j)} \\cdot \\frac{${texR(m[1])}}{${texR(m[0])}} = ${texU(v, mapa.j)}`)));
  }
  const p = prevodKrok(v, mapa.j, na);
  const v2 = kratR(v, delR(mapa.j.f, na.f));
  if (p) kroky.push(p);
  return { zadaniTex, kroky, zaverTex: p ? `${vypocet} = ${texU(v2, na)}` : vypocet, vysl: v2, jednotka: na };
}

/** Vzdálenost na mapě (plánu) ze skutečné vzdálenosti. */
export function mapaPostup(skut: Udaj, m: Meritko, na: Jednotka = jednotka('cm'), kde = 'na mapě'): ReseniPom {
  delkova(skut.j);
  delkova(na);
  if (m.some((x) => x.c <= 0n) || skut.x.c <= 0n) throw new ChybaPom('Měřítko i vzdálenost musí být kladné.');
  const kroky: Krok[] = [];
  const zadaniTex = `${texU(skut.x, skut.j)} \\text{ ve skutečnosti, měřítko } ${texMeritko(m)}`;
  const p = prevodKrok(skut.x, skut.j, na);
  const s = kratR(skut.x, delR(skut.j.f, na.f));
  if (p) kroky.push({ ...p, popis: `Měřítko porovnává délky ve stejných jednotkách. Skutečnou vzdálenost převeď na ${na.text}: ${p.popis.replace(/^Převeď na [^:]+: /, '')}` });
  const v = kratR(s, delR(m[0], m[1]));
  let vypocet: string;
  if (rovnaR(m[0], r(1))) {
    kroky.push(k(`Měřítko ${vyznam(m, na, kde)}. Vzdálenost ${kde} je ${krat(m[1])} menší, a tak děl ${textR(m[1])}:`, (vypocet = `${texU(s, na)} : ${texR(m[1])} = ${texU(v, na)}`)));
  } else if (rovnaR(m[1], r(1))) {
    kroky.push(k(`Měřítko ${texMeritko(m)} je zvětšení: obrázek je ${krat(m[0])} větší než skutečnost, a tak násob ${textR(m[0])}:`, (vypocet = `${texU(s, na)} \\cdot ${texR(m[0])} = ${texU(v, na)}`)));
  } else {
    kroky.push(k(`Vynásob skutečnou délku zlomkem $\\frac{${texR(m[0])}}{${texR(m[1])}}$:`, (vypocet = `${texU(s, na)} \\cdot \\frac{${texR(m[0])}}{${texR(m[1])}} = ${texU(v, na)}`)));
  }
  return { zadaniTex, kroky, zaverTex: vypocet, vysl: v, jednotka: na };
}

/** Měřítko ze vzdálenosti na mapě a skutečné vzdálenosti: 1 : n, nebo n : 1 u zvětšení. */
export function urcitPostup(mapa: Udaj, skut: Udaj, kde = 'na mapě'): ReseniPom {
  delkova(mapa.j);
  delkova(skut.j);
  if (mapa.x.c <= 0n || skut.x.c <= 0n) throw new ChybaPom('Obě vzdálenosti musí být kladné.');
  const kroky: Krok[] = [];
  const cil = porovnejR(mapa.j.f, skut.j.f) <= 0 ? mapa.j : skut.j;
  const zadaniTex = `${texU(mapa.x, mapa.j)} : ${texU(skut.x, skut.j)}`;
  const a = kratR(mapa.x, delR(mapa.j.f, cil.f));
  const b = kratR(skut.x, delR(skut.j.f, cil.f));
  const zmena = [mapa, skut].filter((u) => u.j.id !== cil.id).map((u) => prevodTex(u.x, u.j, cil));
  if (zmena.length) kroky.push(k(`Obě vzdálenosti převeď na stejnou jednotku, na ${cil.text}:`, zmena.join(' \\qquad ')));
  kroky.push(k(`Měřítko je poměr vzdálenosti ${kde} ke skutečné vzdálenosti (ve stejných jednotkách):`, `${texR(a)} : ${texR(b)}`));
  const zmenseni = porovnejR(a, b) <= 0;
  const d = zmenseni ? a : b;
  const m: Meritko = zmenseni ? [r(1), delR(b, a)] : [delR(a, b), r(1)];
  if (!rovnaR(d, r(1))) {
    kroky.push(k(zmenseni ? `Měřítko se zapisuje s jedničkou na prvním místě. Vyděl oba členy číslem ${textR(a)}:` : `Obrázek je větší než skutečnost, jde o zvětšení. Zapisuje se s jedničkou na druhém místě: vyděl oba členy číslem ${textR(b)}:`, `${texR(a)} : ${texR(b)} = (${texR(a)} : ${texR(d)}) : (${texR(b)} : ${texR(d)}) = ${texMeritko(m)}`));
  }
  kroky.push(k(zmenseni ? `Měřítko ${textMeritko(m)} znamená, že skutečnost je ${krat(m[1])} větší než obraz ${kde}.` : `Měřítko ${textMeritko(m)} znamená, že obraz je ${krat(m[0])} větší než skutečnost.`));
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texMeritko(m)}`, pomer: m };
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniPom =
  /** základní tvar, např. {{ typ: 'zakladni', pomer: '24 : 36' }}, '0,6 : 2', '3/4 : 5/6', '2 m : 40 cm', '12 : 18 : 30' */
  | { typ: 'zakladni'; pomer: string }
  /** doplnění členu, např. {{ typ: 'dopln', pomer: '3 : 4', na: '12 : ?' }} */
  | { typ: 'dopln'; pomer: string; na: string }
  /** rovnají se poměry? např. {{ typ: 'rovnost', a: '15 : 24', b: '20 : 32' }} */
  | { typ: 'rovnost'; a: string; b: string }
  /** zvětšení / zmenšení, např. {{ typ: 'zmena', x: '300', pomer: '5 : 3' }} */
  | { typ: 'zmena'; x: string; pomer: string }
  /** rozdělení celku, např. {{ typ: 'rozdel', celek: '56', pomer: '3 : 5' }} */
  | { typ: 'rozdel'; celek: string; pomer: string; popisky?: string[] }
  /** část, celek nebo rozdíl ze známé části, celku nebo rozdílu, např. {{ typ: 'dil', pomer: '3 : 4', znamy: 0, hodnota: '12', hledany: 1 }} */
  | { typ: 'dil'; pomer: string; znamy: Kus; hodnota: string; hledany: Kus; nazvy?: string[] }
  /** úměra s neznámou x, např. {{ typ: 'umera', zapis: '3 : 4 = x : 12' }} */
  | { typ: 'umera'; zapis: string }
  /** spojení dvou poměrů do postupného, např. {{ typ: 'spoj', a: '2 : 1', b: '3 : 1', nazvy: ['mouka', 'cukr', 'máslo'] }} */
  | { typ: 'spoj'; a: string; b: string; nazvy?: string[] }
  /** skutečná vzdálenost, např. {{ typ: 'skutecnost', meritko: '1 : 50 000', mapa: '4 cm', na: 'km' }} */
  | { typ: 'skutecnost'; meritko: string; mapa: string; na: string; kde?: string }
  /** vzdálenost na mapě, např. {{ typ: 'mapa', meritko: '1 : 50 000', skutecnost: '5 km' }} */
  | { typ: 'mapa'; meritko: string; skutecnost: string; na?: string; kde?: string }
  /** určení měřítka, např. {{ typ: 'urcit', mapa: '6 cm', skutecnost: '3 km' }} */
  | { typ: 'urcit'; mapa: string; skutecnost: string; kde?: string };

export function cisloZVstupu(s: string, co = 'Číslo'): R {
  const c = prectiClen(s);
  if (!c) throw new ChybaPom(`${co} „${s}“ nerozumím. Napiš kladné číslo, třeba 56, 2,5 nebo 3/4.`);
  return c.x;
}

export function pomerZVstupu(s: string): R[] {
  const p = prectiPomer(s);
  if (!p) throw new ChybaPom(`Poměru „${s}“ nerozumím. Piš členy oddělené dvojtečkou, třeba 3 : 4 nebo 2 : 3 : 5.`);
  if (p.jednotky.some((j) => j)) throw new ChybaPom('Tady napiš poměr bez jednotek, třeba 3 : 4.');
  if (p.cleny.some((c) => c.x.c <= 0n)) throw new ChybaPom('Členy poměru musí být kladná čísla.');
  return p.cleny.map((c) => c.x);
}

export function meritkoZVstupu(s: string): Meritko {
  const p = pomerZVstupu(s);
  if (p.length !== 2) throw new ChybaPom('Měřítko má dva členy, třeba 1 : 50 000.');
  return [p[0], p[1]];
}

export function udajZVstupu(s: string): Udaj {
  const u = prectiUdaj(s);
  if (!u) throw new ChybaPom(`Vzdálenosti „${s}“ nerozumím. Napiš číslo a jednotku, třeba 4 cm nebo 2,5 km.`);
  return u;
}

export function jednotkaZVstupu(s: string): Jednotka {
  const j = prectiJednotku(s);
  if (!j) throw new ChybaPom(`Jednotku „${s}“ neznám.`);
  return j;
}

/** Úměra „3 : 4 = x : 12“: čtyři členy, neznámá je null. */
export function umeraZVstupu(s: string): (R | null)[] {
  const strany = s.split('=');
  if (strany.length !== 2) throw new ChybaPom('Úměru napiš jako dva poměry spojené rovnítkem, třeba 3 : 4 = x : 12.');
  const cleny = strany.flatMap((st) => st.replace(/∶/g, ':').split(':'));
  if (cleny.length !== 4) throw new ChybaPom('Každý poměr v úměře má dva členy: a : b = c : d.');
  return cleny.map((c) => (/^\s*[a-zA-Z?]\s*$/.test(c) ? null : cisloZVstupu(c, 'Členu')));
}

/** Popisky dílků pro obrázek. */
export interface DilkyZadani {
  cleny: number[];
  popisky?: string[];
  /** velikost jednoho dílku, když se má ukázat */
  dilek?: string;
  celek?: string;
}

export function resPom(z: ZadaniPom): { r: ReseniPom; titulek: string[]; dilky?: DilkyZadani } {
  switch (z.typ) {
    case 'zakladni': {
      const p = prectiPomer(z.pomer);
      if (!p) throw new ChybaPom(`Poměru „${z.pomer}“ nerozumím.`);
      const res = zakladniPostup(p.cleny, p.jednotky);
      return { r: res, titulek: ['uprav ', res.zadaniTex, ' na základní tvar'] };
    }
    case 'dopln': {
      const p = pomerZVstupu(z.pomer);
      const novy = z.na.split(':').map((c) => (/^\s*[?□x]\s*$/.test(c) ? null : cisloZVstupu(c)));
      const res = doplnPostup(p, novy);
      return { r: res, titulek: ['doplň chybějící člen: ', res.zadaniTex] };
    }
    case 'rovnost': {
      const res = rovnostPostup(pomerZVstupu(z.a), pomerZVstupu(z.b));
      return { r: res, titulek: ['rovnají se poměry ', texPomer(pomerZVstupu(z.a)), ' a ', texPomer(pomerZVstupu(z.b)), '?'] };
    }
    case 'zmena': {
      const x = cisloZVstupu(z.x);
      const p = pomerZVstupu(z.pomer);
      const res = zmenaPostup(x, p);
      const druh = porovnejR(p[0], p[1]) > 0 ? 'zvětši' : porovnejR(p[0], p[1]) < 0 ? 'zmenši' : 'změň';
      return { r: res, titulek: [`${druh} ${textR(x)} v poměru `, texPomer(p)] };
    }
    case 'rozdel': {
      const c = cisloZVstupu(z.celek);
      const p = pomerZVstupu(z.pomer);
      const res = rozdelPostup(c, p);
      const soucet = p.reduce(plusR);
      const dilky = p.every(jeCele) && soucet.c <= 24n ? { cleny: p.map((x) => Number(x.c)), popisky: z.popisky, dilek: textVysl(res.dilek!), celek: textR(c) } : undefined;
      return { r: res, titulek: [`rozděl ${textR(c)} v poměru `, texPomer(p)], dilky };
    }
    case 'dil': {
      const p = pomerZVstupu(z.pomer);
      const h = cisloZVstupu(z.hodnota);
      const res = dilPostup(p, z.znamy, h, z.hledany, z.nazvy);
      const co = (x: Kus) => (x === 'celek' ? 'celek' : x === 'rozdil' ? 'rozdíl částí' : z.nazvy?.[x] ?? `${x + 1}. část`);
      return { r: res, titulek: ['poměr ', texPomer(p), `, ${co(z.znamy)}: ${textR(h)}, kolik je ${co(z.hledany)}?`] };
    }
    case 'umera': {
      const res = umeraPostup(umeraZVstupu(z.zapis));
      return { r: res, titulek: ['vypočítej x: ', res.zadaniTex] };
    }
    case 'spoj': {
      const res = spojPostup(pomerZVstupu(z.a), pomerZVstupu(z.b), z.nazvy);
      return { r: res, titulek: ['spoj poměry ', res.zadaniTex] };
    }
    case 'skutecnost': {
      const m = meritkoZVstupu(z.meritko);
      const u = udajZVstupu(z.mapa);
      const res = skutecnostPostup(u, m, jednotkaZVstupu(z.na), z.kde);
      return { r: res, titulek: [`${textU(u.x, u.j)} ${z.kde ?? 'na mapě'} v měřítku `, texMeritko(m), ' je ve skutečnosti?'] };
    }
    case 'mapa': {
      const m = meritkoZVstupu(z.meritko);
      const u = udajZVstupu(z.skutecnost);
      const res = mapaPostup(u, m, z.na ? jednotkaZVstupu(z.na) : undefined, z.kde);
      return { r: res, titulek: [`${textU(u.x, u.j)} ve skutečnosti je ${z.kde ?? 'na mapě'} v měřítku `, texMeritko(m), '?'] };
    }
    case 'urcit': {
      const a = udajZVstupu(z.mapa);
      const b = udajZVstupu(z.skutecnost);
      const res = urcitPostup(a, b, z.kde);
      return { r: res, titulek: [`v jakém měřítku je ${textU(b.x, b.j)} zakresleno jako ${textU(a.x, a.j)}?`] };
    }
  }
}

// ---------------------------------------------------------------------------
// Kontrola odpovědí

type Hodnoceni = { stav: 'spravne' | 'spatne' | 'neplatne' | 'zkratit'; zprava: string };
const SPRAVNE: Hodnoceni = { stav: 'spravne', zprava: 'Správně!' };
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

/** Náhled vstupu žáka v LaTeXu: poměr („3 : 2“), nebo části („21; 35“). */
export function nahledPom(s: string, rezim: 'pomer' | 'casti'): string | null {
  if (rezim === 'pomer') {
    const p = prectiPomer(s);
    if (!p) return null;
    return p.cleny.map((c, i) => (p.jednotky[i] ? `${texC(c)}\\ ${p.jednotky[i]!.tex}` : texC(c))).join(' : ');
  }
  const c = prectiCasti(s);
  return c ? c.map((x) => texR(x)).join(';\\; ') : null;
}

/** Části oddělené středníkem: „21; 35“, „12,5; 7,5“ (čárka je desetinná), i s jednotkou za číslem. */
export function prectiCasti(vstup: string): R[] | null {
  const s = vstup.trim();
  if (!s) return null;
  let casti = s.split(/;|\s+a\s+/);
  // „21, 35“ (čárka s mezerou) bereme jako oddělovač, když jinak nejde o desetinná čísla
  if (casti.length === 1 && /\d,\s+\d/.test(s)) casti = s.split(/,\s+/);
  const out: R[] = [];
  for (const c of casti) {
    const t = c.trim().replace(/\s*[a-zA-Zá-žÁ-Ž°]+\.?$/, '');
    const x = prectiCislo(t);
    if (!x) return null;
    out.push(x);
  }
  return out;
}

/** Poměr: stejný poměr, ve správném pořadí, v základním tvaru (u měřítka s jedničkou). */
export function zkontrolujPomer(hodnoty: string[], vstup: string, meritko = false): Hodnoceni {
  const sp = hodnoty.map((h) => prectiCislo(h)!);
  const p = prectiPomer(vstup);
  if (!p || p.jednotky.some((j) => j)) return { stav: 'neplatne', zprava: `Napiš poměr: čísla oddělená dvojtečkou, třeba ${meritko ? '1 : 25 000' : sp.length === 3 ? '2 : 3 : 5' : '3 : 4'}.` };
  const x = p.cleny.map((c) => c.x);
  if (x.length !== sp.length) return { stav: 'spatne', zprava: `Poměr má mít ${sp.length === 2 ? 'dva členy' : `${sp.length} členy`}, ty jsi napsal/a ${x.length}.` };
  if (x.some((c) => c.c === 0n)) return { stav: 'spatne', zprava: 'Člen poměru nemůže být nula.' };
  if (!stejnyPomer(x, sp)) {
    if (sp.length === 2 && stejnyPomer([x[1], x[0]], sp)) return { stav: 'spatne', zprava: 'Máš členy v opačném pořadí. Piš je ve stejném pořadí, v jakém jsou v otázce.' };
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (meritko) {
    if (rovnaR(sp[0], r(1)) && !rovnaR(x[0], r(1))) return { stav: 'zkratit', zprava: 'Poměr sedí, ale měřítko zapiš s jedničkou na prvním místě, třeba 1 : 25 000.' };
    if (rovnaR(sp[1], r(1)) && !rovnaR(x[1], r(1))) return { stav: 'zkratit', zprava: 'Poměr sedí, ale zvětšení zapiš s jedničkou na druhém místě, třeba 5 : 1.' };
    return SPRAVNE;
  }
  if (x.some((c) => !jeCele(c))) return { stav: 'zkratit', zprava: 'Poměr sedí, ale v základním tvaru jsou jen celá čísla. Rozšiř ho.' };
  if (x.map(B).reduce((a, b) => nsdB(a, b)) > 1n) return { stav: 'zkratit', zprava: 'Poměr sedí, ale ještě ho zkrať na základní tvar.' };
  return SPRAVNE;
}

/** Části celku v daném pořadí. */
export function zkontrolujCasti(hodnoty: string[], vstup: string): Hodnoceni {
  const sp = hodnoty.map((h) => prectiCislo(h)!);
  const x = prectiCasti(vstup);
  if (!x) return { stav: 'neplatne', zprava: `Napiš ${sp.length === 2 ? 'obě části' : 'všechny části'} oddělené středníkem, třeba 21; 35. Desetinnou čárku piš normálně: 12,5; 7,5.` };
  if (x.length !== sp.length) return { stav: 'spatne', zprava: `Částí má být ${sp.length}, ty jsi napsal/a ${x.length}. Odděl je středníkem.` };
  if (x.every((c, i) => rovnaR(c, sp[i]))) return SPRAVNE;
  const serad = (a: R[]) => a.map(strR).sort().join('|');
  if (serad(x) === serad(sp)) return { stav: 'spatne', zprava: 'Čísla jsou správná, ale v jiném pořadí. Napiš části ve stejném pořadí jako členy poměru.' };
  const soucet = (a: R[]) => a.reduce(plusR);
  if (rovnaR(soucet(x), soucet(sp))) return { stav: 'spatne', zprava: 'Části dají dohromady správný celek, ale nejsou ve správném poměru. Spočítej, kolik je jeden dílek.' };
  if (x.every((c) => c.c > 0n) && stejnyPomer(x, sp)) return { stav: 'spatne', zprava: 'Části jsou ve správném poměru, ale dohromady nedají celek. Spočítej znovu velikost jednoho dílku.' };
  return { stav: 'spatne', zprava: SPATNE };
}
