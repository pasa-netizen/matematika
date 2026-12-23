// Přímá a nepřímá úměrnost, trojčlenka (téma 2.46).
// Rozpoznání úměrnosti z tabulky (podíly y : x, součiny x · y), koeficient a rovnice úměrnosti,
// doplnění tabulky, trojčlenka se šipkami (přímá i nepřímá), kontrola „přes jednotku“ a součinem,
// složená trojčlenka rozdělená na dvě jednoduché. Počítá se přesně (zlomky v BigInt).
//
// Ověřeno ze zdrojů, které se shodují:
//   - R. Blažková, Poměr, úměra, přímá a nepřímá úměrnost, trojčlenka, PdF MU Brno (educoland.muni.cz):
//     přímá úměrnost „kolikrát se zvětší (zmenší) hodnota x, tolikrát se zvětší (zmenší) hodnota y“,
//     „Nepoužíváme vyjádření ‚čím – tím‘“, rovnice y = k · x pro x > 0, k > 0, graf je přímka
//     procházející počátkem (u přirozených čísel izolované body na přímce); nepřímá úměrnost: obdélník
//     s obsahem 24 cm² (délka 1, 2, 3, 4, 6, 8, 12, 24 → šířka 24, 12, 8, 6, 4, 3, 2, 1), „Součin čísel
//     v prvním a ve druhém řádku je stále stejný.“, „Hodnoty x a y se mění v převrácených poměrech.“,
//     y = k/x, graf rovnoosá hyperbola; „Trojčlenkou nazýváme úlohu, která obsahuje dvojice na sobě
//     závislých veličin (přímo nebo nepřímo), z nichž tři údaje jsou známé a čtvrtý je třeba vypočítat.“,
//     „souhlasně orientovanými šipkami přímá úměrnost, nesouhlasně orientovanými šipkami nepřímá
//     úměrnost“, šipky začínat u x, řešení „pomocí úměry nebo ‚přes jednotku‘“; složená trojčlenka
//     5 dělníků, 5 dní, 20 000 Kč → 8 dělníků, 8 dní, x Kč;
//   - Š. Nováková, Poměr v kurikulu základní školy, bakalářská práce, PF JČU České Budějovice 2015:
//     „Šipka kreslená na straně u neznámé, začíná vždy od ní.“, „První členy poměrů jsou totiž u pat
//     šipek a začíná se vždy od neznámé hodnoty.“; 5 praček 260 kg → 7 praček: x : 260 = 7 : 5,
//     x = 364 kg; 2 potůčky 3 dny → 5 potůčků: x : 3 = 2 : 5, x = 1,2 dne; pomeranče y = 30x;
//     3 dělníci za 4 hodiny (2 → 6, 3 → 4, 4 → 3, y = 12/x); známky 4 ks za 24 Kč, y = 6x;
//     cukrářky y = 6/x (1 → 6, 2 → 3, 3 → 2, 4 → 1,5, 5 → 1,2); doplnění tabulky (0,5 → 1, k = 2);
//     švadlena 7 dní po 2 h → 4 dny: 3,5 h; složená trojčlenka 2 kombajny, 4 h, 12 ha → 3 kombajny,
//     7 h: nejdřív 21 ha, pak 31,5 ha;
//   - T. Činčerová, Poměr a měřítko ve výuce matematiky na základní škole, diplomová práce, FPE ZČU
//     Plzeň 2021, podle učebnice Odvárko, Kadleček: Matematika pro 7. ročník ZŠ, Prometheus:
//     „Trojčlenka je postup řešení úlohy, který vede k sestavení rovnosti dvou poměrů s jedním
//     neznámým členem a k výpočtu tohoto neznámého členu“, přímá úměrnost „poměr mezi dvojicemi údajů
//     stejný“, nepřímá „převrácený“; y : x = k (koeficient přímé úměrnosti), v · t = k (koeficient
//     nepřímé úměrnosti); houby 5 kg → 600 g, 1 800 g → 15 kg; pomeranče 0,5 kg za 12 Kč, přes
//     jednotku 120 : 5 = 24 (2 kg 48 Kč, 3,5 kg 84 Kč, 10 kg 240 Kč); 40 brigádníků 3 dny → 1 den:
//     120 lidí; Plzeň–Kralovice 40 km (5 km/h → 8 h);
//   - Wikipedie (cs), Přímá a nepřímá úměrnost: y = k · x, k je „koeficient přímé úměrnosti“, graf
//     prochází počátkem; nepřímá úměrnost, „Grafem nepřímé úměrnosti je rovnoosá hyperbola“, „Jsou-li
//     dvě veličiny ve vztahu nepřímé úměrnosti, je jejich součin konstantní“; Trojčlenka: auto za 3 h
//     240 km, za 7 h 560 km; modem 25 kb/s za 240 s, 500 kb/s za 12 s; složená trojčlenka
//     (tramvaje: x = 2);
//   - RVP ZV 2025, MAT-MAT-005-ZV9-016: „Řeší reálné problémy pomocí poměru, úměry a procent.“

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { delR, kratR, porovnejR, prectiCislo, r, rovnaR, rozvoj, strR, texR, texZlomek, textR, zalom, type R } from './mocniny-deseti.ts';
import { zaokrouhli } from './jednotky.ts';

export class ChybaUm extends Error {}

export type Druh = 'prima' | 'neprima';
export type Vysledek = Druh | 'zadna';

export const NAZVY_DRUHU: Record<Vysledek, string> = {
  prima: 'přímá úměrnost',
  neprima: 'nepřímá úměrnost',
  zadna: 'ani jedna',
};
/** Možnosti při rozpoznávání (pořadí odpovídá indexu odpovědi). */
export const MOZNOSTI: Vysledek[] = ['prima', 'neprima', 'zadna'];

// ---------------------------------------------------------------------------
// Čísla a zápis

const konecne = (x: R) => rozvoj(x) !== null;
/** Výsledek v LaTeXu: přesně, nebo zlomek ≐ zaokrouhlení na setiny. */
export const texVysl = (x: R) => (konecne(x) ? texR(x) : `${texZlomek(x)} \\doteq ${texR(zaokrouhli(x, 2))}`);
export const textVysl = (x: R) => (konecne(x) ? textR(x) : `asi ${textR(zaokrouhli(x, 2))}`);
/** Číslo do výpočtu: desetinné, nebo zlomek. */
const texC = (x: R) => (konecne(x) ? texR(x) : texZlomek(x));

/** Text v LaTeXu (\text{…}), prázdný text vynechá. */
const texT = (t?: string) => (t ? `\\ \\text{${t}}` : '');

/** Údaj ve zadání: číslo a popisek (jednotka nebo slovo), např. 5 praček, 260 kg. */
export interface Udaj {
  x: R;
  t?: string;
}
export const texUdaj = (u: Udaj) => `${texR(u.x)}${texT(u.t)}`;
export const textUdaj = (u: Udaj) => `${textR(u.x)}${u.t ? ` ${u.t}` : ''}`;

/** Údaj ze zápisu „5 praček“, „260 kg“, „1 800 g“, „0,5“, „3/4 l“. */
export function prectiUdajUm(vstup: string): Udaj | null {
  const s = vstup.trim();
  if (!s) return null;
  const m = s.match(/^([+-]?\d[\d\s  ]*(?:[.,]\d+)?(?:\s*\/\s*\d+)?)\s*(.*)$/);
  if (!m) return null;
  const cislo = m[1].trim();
  let x: R | null;
  const z = cislo.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (z) x = Number(z[2]) === 0 ? null : r(BigInt(z[1]), BigInt(z[2]));
  else x = prectiCislo(cislo);
  if (!x) return null;
  const t = m[2].trim();
  if (t && /^[\d.,]/.test(t)) return null;
  return t ? { x, t } : { x };
}

/** Tvar slova podle čísla: [1, 2–4, 5 a víc, desetinné číslo]. */
export function tvar(x: R, tvary: readonly string[]): string {
  if (x.j !== 1n) return tvary[3] ?? tvary[1];
  if (x.c === 1n) return tvary[0];
  if (x.c >= 2n && x.c <= 4n) return tvary[1];
  return tvary[2];
}

/** Přibližná šířka LaTeXu ve znacích. */
const sirka = (t: string) => t.replace(/\\(cdot|qquad)/g, '·').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1').replace(/\\[a-z]+|[{}\\ ]/g, '').length;

/** Krok postupu; výpočty vedle sebe (\qquad) dá pod sebe, když se nevejdou na telefon. */
const k = (popis: string, latex?: string): Krok => {
  if (!latex) return { popis };
  if (latex.includes('\\begin{array}')) return { popis, latex: latex.includes(' \\qquad ') ? `\\begin{gathered} ${latex.split(' \\qquad ').join(' \\\\ ')} \\end{gathered}` : latex };
  if (latex.includes(' \\qquad ') && sirka(latex) > 14) return { popis, latex: `\\begin{gathered} ${latex.split(' \\qquad ').join(' \\\\ ')} \\end{gathered}` };
  return { popis, latex: zalom(latex, 22) };
};

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniUm extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledné číslo (neznámá x) */
  vysl?: R;
  /** druh úměrnosti, nebo „ani jedna“ */
  druh?: Vysledek;
  /** koeficient úměrnosti */
  koef?: R;
  /** doplněné hodnoty tabulky v pořadí mezer (zleva, nejdřív řádek x, pak y) */
  hodnoty?: R[];
  /** úplná tabulka po doplnění */
  tabulka?: { xs: R[]; ys: R[] };
}

/** Zápis trojčlenky se šipkami: vpravo šipka od x nahoru, vlevo stejně (přímá), nebo opačně (nepřímá). */
export function texSchema(a1: Udaj, b1: Udaj, a2: Udaj, xT: string | undefined, druh: Druh | null): string {
  const pole = `\\begin{array}{rl} ${texUdaj(a1)} & \\ldots\\ ${texUdaj(b1)} \\\\ ${texUdaj(a2)} & \\ldots\\ x${texT(xT)} \\end{array}`;
  if (!druh) return pole;
  return `\\left${druh === 'prima' ? '\\uparrow' : '\\downarrow'} ${pole} \\right\\uparrow`;
}

/** Zadání trojčlenky: v levém sloupci jsou známé oba údaje, v pravém je dole neznámá x. */
export interface Troj {
  druh: Druh;
  a1: Udaj;
  b1: Udaj;
  a2: Udaj;
  /** popisek u x (výchozí je popisek b1) */
  xT?: string;
  /** proč jde o tento druh úměrnosti (věta do prvního kroku) */
  duvod?: string;
}

/** Trojčlenka: x = b1 · a2 / a1 (přímá), x = b1 · a1 / a2 (nepřímá). */
export function trojclenka(z: Troj): R {
  return z.druh === 'prima' ? delR(kratR(z.b1.x, z.a2.x), z.a1.x) : delR(kratR(z.b1.x, z.a1.x), z.a2.x);
}

function kontrolaTroj(z: Troj) {
  if ([z.a1, z.b1, z.a2].some((u) => u.x.c <= 0n)) throw new ChybaUm('Všechny údaje v trojčlence musí být kladná čísla.');
  if (rovnaR(z.a1.x, z.a2.x)) throw new ChybaUm('Oba údaje v levém sloupci jsou stejné, a tak se nic nemění: x je stejné jako známý údaj vpravo.');
}

/** Trojčlenka krok za krokem: druh, zápis se šipkami, úměra, výpočet, kontrola. */
export function trojclenkaPostup(z: Troj): ReseniUm {
  kontrolaTroj(z);
  const xT = z.xT ?? z.b1.t;
  const x = trojclenka(z);
  const [a1, b1, a2] = [z.a1.x, z.b1.x, z.a2.x];
  const prima = z.druh === 'prima';
  const zadaniTex = texSchema(z.a1, z.b1, z.a2, xT, null);
  const kroky: Krok[] = [];
  const duvod =
    z.duvod ??
    (prima
      ? 'Kolikrát se zvětší (zmenší) údaj vlevo, tolikrát se zvětší (zmenší) i údaj vpravo: jde o přímou úměrnost.'
      : 'Kolikrát se zvětší (zmenší) údaj vlevo, tolikrát se údaj vpravo zmenší (zvětší): jde o nepřímou úměrnost.');
  kroky.push(
    k(
      `${duvod} Zapiš trojčlenku: stejné veličiny pod sebe, neznámou x vpravo dolů. Vpravo nakresli šipku od x nahoru. ${prima ? 'U přímé úměrnosti míří druhá šipka stejným směrem, také nahoru.' : 'U nepřímé úměrnosti míří druhá šipka opačným směrem, dolů.'}`,
      texSchema(z.a1, z.b1, z.a2, xT, z.druh),
    ),
  );
  const [p, q] = prima ? [a2, a1] : [a1, a2];
  kroky.push(k('Podle šipek sestav úměru. Každý poměr začíná u paty šipky (u x a u čísla, ze kterého šipka vychází) a končí u hrotu:', `x : ${texR(b1)} = ${texR(p)} : ${texR(q)}`));
  const citatel = kratR(b1, p);
  kroky.push(
    k(
      'Součin vnějších členů se rovná součinu vnitřních členů (úměra, téma 2.45). Vypočítej x:',
      `x = \\frac{${texR(b1)} \\cdot ${texR(p)}}{${texR(q)}} = \\frac{${texR(citatel)}}{${texR(q)}} = ${texVysl(x)}`,
    ),
  );
  const roste = porovnejR(a2, a1) > 0;
  const vetsi = prima ? roste : !roste;
  kroky.push(
    k(
      `Dává to smysl? Údaj vlevo se ${roste ? 'zvětšil' : 'zmenšil'} (z ${textR(a1)} na ${textR(a2)}), a tak u ${prima ? 'přímé' : 'nepřímé'} úměrnosti musí x vyjít ${vetsi ? 'větší' : 'menší'} než ${textR(b1)}. Vyšlo ${textVysl(x)} ✓`,
    ),
  );
  if (prima) {
    const jedna = delR(b1, a1);
    kroky.push(
      k(
        `Kontrola „přes jednotku“: nejdřív zjisti, kolik připadá na 1 (${textVysl(jedna)}${z.b1.t ? ` ${z.b1.t}` : ''}), a pak vynásob číslem ${textR(a2)}:`,
        konecne(jedna) ? `${texR(b1)} : ${texR(a1)} = ${texR(jedna)} \\qquad ${texR(jedna)} \\cdot ${texR(a2)} = ${texVysl(x)}` : `\\frac{${texR(b1)}}{${texR(a1)}} \\cdot ${texR(a2)} = ${texVysl(x)}`,
      ),
    );
  } else {
    const soucin = kratR(a1, b1);
    kroky.push(k('Kontrola: u nepřímé úměrnosti je součin odpovídajících si údajů pořád stejný.', `${texR(a1)} \\cdot ${texR(b1)} = ${texR(soucin)} \\qquad ${texR(a2)} \\cdot ${texC(x)} = ${texR(soucin)}`));
  }
  const zaverTex = `x ${konecne(x) ? '=' : '\\doteq'} ${texR(konecne(x) ? x : zaokrouhli(x, 2))}${texT(xT)}`;
  return { zadaniTex, kroky, zaverTex, vysl: x, druh: z.druh };
}

/** Složená trojčlenka: tři veličiny, x je vpravo dole. Druhy říkají, jak x závisí na první a na druhé veličině. */
export interface Slozena {
  a1: Udaj;
  b1: Udaj;
  c1: Udaj;
  a2: Udaj;
  b2: Udaj;
  xT?: string;
  druhy: [Druh, Druh];
  /** proč jde o tento druh (věty k oběma krokům) */
  duvody?: [string, string];
}

const texSchema3 = (z: Slozena, xT?: string) =>
  `\\begin{array}{rll} ${texUdaj(z.a1)} & \\ldots\\ ${texUdaj(z.b1)} & \\ldots\\ ${texUdaj(z.c1)} \\\\ ${texUdaj(z.a2)} & \\ldots\\ ${texUdaj(z.b2)} & \\ldots\\ x${texT(xT)} \\end{array}`;

const faktor = (druh: Druh, stary: R, novy: R) => (druh === 'prima' ? delR(novy, stary) : delR(stary, novy));
const texFaktor = (druh: Druh, stary: R, novy: R) => (druh === 'prima' ? `\\frac{${texR(novy)}}{${texR(stary)}}` : `\\frac{${texR(stary)}}{${texR(novy)}}`);

export function slozenaPostup(z: Slozena): ReseniUm {
  if ([z.a1, z.b1, z.c1, z.a2, z.b2].some((u) => u.x.c <= 0n)) throw new ChybaUm('Všechny údaje musí být kladná čísla.');
  const xT = z.xT ?? z.c1.t;
  const zadaniTex = texSchema3(z, xT);
  const kroky: Krok[] = [k('Složená trojčlenka má tři veličiny. Zapiš je pod sebe, neznámou x vpravo dolů:', zadaniTex)];
  const druhText = (d: Druh) => (d === 'prima' ? 'přímá úměrnost' : 'nepřímá úměrnost');
  // 1. krok: mění se jen první veličina
  let c = z.c1.x;
  let mezi: Udaj = z.c1;
  const zmeny: [Udaj, Udaj, Druh, number][] = [];
  if (!rovnaR(z.a1.x, z.a2.x)) zmeny.push([z.a1, z.a2, z.druhy[0], 0]);
  if (!rovnaR(z.b1.x, z.b2.x)) zmeny.push([z.b1, z.b2, z.druhy[1], 1]);
  if (!zmeny.length) throw new ChybaUm('Ve druhém řádku se nic nemění.');
  zmeny.forEach(([stary, novy, druh, i], n) => {
    const t: Troj = { druh, a1: stary, b1: mezi, a2: novy, xT };
    const x = trojclenka(t);
    const druhy = i === 0 ? `${textUdaj(z.b1)} nech stejné` : `první veličina už je ${textUdaj(z.a2)}`;
    const duvod = z.duvody?.[i] ? `${z.duvody[i]} ` : '';
    const nazev = zmeny.length === 2 ? (n === 0 ? `x_1` : 'x') : 'x';
    kroky.push(
      k(
        `${n === 0 ? (zmeny.length === 2 ? 'Rozděl ji na dvě jednoduché trojčlenky. Nejdřív změň' : 'Mění se jen jedna veličina. Změň') : 'Teď změň'} ${i === 0 ? 'první' : 'druhou'} veličinu (${textUdaj(stary)} → ${textUdaj(novy)}), ${druhy}. ${duvod}Je to ${druhText(druh)}${druh === 'prima' ? ', šipky míří stejně' : ', šipky míří opačně'}:`,
        `${texSchema(stary, mezi, novy, xT, druh).replace(/x(\\ \\text\{[^}]*\})? \\end\{array\}/, `${nazev}$1 \\end{array}`)} \\qquad ${nazev} = \\frac{${texC(c)} \\cdot ${texR(druh === 'prima' ? novy.x : stary.x)}}{${texR(druh === 'prima' ? stary.x : novy.x)}} = ${texVysl(x)}`,
      ),
    );
    c = x;
    mezi = { x, t: xT };
  });
  const vyraz = `${texR(z.c1.x)} ${zmeny.map(([s, n, d]) => `\\cdot ${texFaktor(d, s.x, n.x)}`).join(' ')}`;
  const kontrola = zmeny.reduce((acc, [s, n, d]) => kratR(acc, faktor(d, s.x, n.x)), z.c1.x);
  if (!rovnaR(kontrola, c)) throw new ChybaUm('Vnitřní chyba výpočtu.');
  if (zmeny.length === 2) kroky.push(k('Totéž jedním výpočtem: výchozí údaj vynásob zlomkem za každou změnu. U přímé úměrnosti je zlomek nový : starý, u nepřímé starý : nový.', `x = ${vyraz} = ${texVysl(c)}`));
  const zaverTex = `x ${konecne(c) ? '=' : '\\doteq'} ${texR(konecne(c) ? c : zaokrouhli(c, 2))}${texT(xT)}`;
  return { zadaniTex, kroky, zaverTex, vysl: c };
}

// ---------------------------------------------------------------------------
// Tabulka

/** Tabulka v LaTeXu; chybějící hodnota je otazník. */
export function texTabulka(xs: (R | null)[], ys: (R | null)[], hlavicky?: [string, string]): string {
  const h = hlavicky ? hlavicky.map((t) => `\\text{${t}}`) : ['x', 'y'];
  const radek = (v: (R | null)[]) => v.map((x) => (x ? texR(x) : '?')).join(' & ');
  return `\\begin{array}{c|${'c'.repeat(xs.length)}} ${h[0]} & ${radek(xs)} \\\\ \\hline ${h[1]} & ${radek(ys)} \\end{array}`;
}

/** Rovnice úměrnosti v LaTeXu: y = 30x, y = 0,5x, y = 12/x. */
export const texRovnice = (druh: Druh, kk: R) => (druh === 'prima' ? `y = ${texC(kk)} \\cdot x` : `y = \\frac{${texR(kk)}}{x}`);
export const textRovnice = (druh: Druh, kk: R) => (druh === 'prima' ? `y = ${textR(kk)} · x` : `y = ${textR(kk)} / x`);

/** Je úplná tabulka přímá úměrnost, nepřímá, nebo ani jedna? */
export function druhTabulky(xs: R[], ys: R[]): { druh: Vysledek; koef?: R } {
  const podily = xs.map((x, i) => delR(ys[i], x));
  if (podily.every((p) => rovnaR(p, podily[0]))) return { druh: 'prima', koef: podily[0] };
  const souciny = xs.map((x, i) => kratR(x, ys[i]));
  if (souciny.every((p) => rovnaR(p, souciny[0]))) return { druh: 'neprima', koef: souciny[0] };
  return { druh: 'zadna' };
}

function kontrolaTabulky(xs: (R | null)[], ys: (R | null)[]) {
  if (xs.length !== ys.length) throw new ChybaUm('Oba řádky tabulky musí mít stejný počet hodnot.');
  if (xs.length < 2) throw new ChybaUm('Tabulka má mít aspoň dva sloupce.');
  if ([...xs, ...ys].some((v) => v && v.c <= 0n)) throw new ChybaUm('Hodnoty v tabulce musí být kladná čísla.');
}

/** Rozpoznání úměrnosti z úplné tabulky: podíly y : x, pak součiny x · y. */
export function rozpoznejPostup(xs: R[], ys: R[], hlavicky?: [string, string]): ReseniUm {
  kontrolaTabulky(xs, ys);
  if (xs.length < 3) throw new ChybaUm('Na rozpoznání úměrnosti zadej aspoň tři dvojice hodnot.');
  const zadaniTex = texTabulka(xs, ys, hlavicky);
  const kroky: Krok[] = [];
  const podily = xs.map((x, i) => delR(ys[i], x));
  const vse = (a: R[]) => a.every((p) => rovnaR(p, a[0]));
  kroky.push(k('U přímé úměrnosti je podíl y : x ve všech sloupcích stejný. Spočítej podíly:', xs.map((x, i) => `${texR(ys[i])} : ${texR(x)} = ${texC(podily[i])}`).join(' \\qquad ')));
  if (vse(podily)) {
    kroky.push(k(`Všechny podíly jsou stejné (${textR(podily[0])}). Kolikrát se zvětší x, tolikrát se zvětší y: je to přímá úměrnost. Koeficient je $k = ${texC(podily[0])}$ a rovnice:`, texRovnice('prima', podily[0])));
    return { zadaniTex, kroky, zaverTex: `\\text{${NAZVY_DRUHU.prima}: } ${texRovnice('prima', podily[0])}`, druh: 'prima', koef: podily[0], tabulka: { xs, ys } };
  }
  const souciny = xs.map((x, i) => kratR(x, ys[i]));
  kroky.push(k('Podíly nejsou stejné, přímá úměrnost to není. U nepřímé úměrnosti je ve všech sloupcích stejný součin x · y. Spočítej součiny:', xs.map((x, i) => `${texR(x)} \\cdot ${texR(ys[i])} = ${texR(souciny[i])}`).join(' \\qquad ')));
  if (vse(souciny)) {
    kroky.push(k(`Všechny součiny jsou stejné (${textR(souciny[0])}). Kolikrát se zvětší x, tolikrát se zmenší y: je to nepřímá úměrnost. Koeficient je $k = ${texR(souciny[0])}$ a rovnice:`, texRovnice('neprima', souciny[0])));
    return { zadaniTex, kroky, zaverTex: `\\text{${NAZVY_DRUHU.neprima}: } ${texRovnice('neprima', souciny[0])}`, druh: 'neprima', koef: souciny[0], tabulka: { xs, ys } };
  }
  const rostou = xs.every((x, i) => i === 0 || porovnejR(x, xs[i - 1]) > 0) && ys.every((y, i) => i === 0 || porovnejR(y, ys[i - 1]) > 0);
  const klesaji = xs.every((x, i) => i === 0 || porovnejR(x, xs[i - 1]) > 0) && ys.every((y, i) => i === 0 || porovnejR(y, ys[i - 1]) < 0);
  kroky.push(
    k(
      `Ani podíly, ani součiny nejsou stejné. Není to přímá ani nepřímá úměrnost.${rostou ? ' Pozor: y sice roste spolu s x, ale ne „kolikrát, tolikrát“.' : klesaji ? ' Pozor: y sice klesá, když x roste, ale ne „kolikrát, tolikrát“.' : ''}`,
    ),
  );
  return { zadaniTex, kroky, zaverTex: `\\text{${NAZVY_DRUHU.zadna}}`, druh: 'zadna', tabulka: { xs, ys } };
}

/** Doplnění tabulky přímé nebo nepřímé úměrnosti: koeficient z úplného sloupce, pak chybějící hodnoty. */
export function doplnTabulkuPostup(xs: (R | null)[], ys: (R | null)[], druh: Druh, hlavicky?: [string, string]): ReseniUm {
  kontrolaTabulky(xs, ys);
  const plne = xs.map((x, i) => (x && ys[i] ? i : -1)).filter((i) => i >= 0);
  if (!plne.length) throw new ChybaUm('V tabulce musí být aspoň jeden úplný sloupec (x i y), jinak koeficient nezjistíš.');
  if (xs.some((x, i) => !x && !ys[i])) throw new ChybaUm('V žádném sloupci nesmí chybět obě hodnoty.');
  if (xs.every(Boolean) && ys.every(Boolean)) throw new ChybaUm('V tabulce nic nechybí. Chybějící hodnotu označ otazníkem.');
  const i0 = plne[0];
  const [x0, y0] = [xs[i0]!, ys[i0]!];
  const prima = druh === 'prima';
  const kk = prima ? delR(y0, x0) : kratR(x0, y0);
  for (const i of plne.slice(1)) {
    const ok = prima ? rovnaR(delR(ys[i]!, xs[i]!), kk) : rovnaR(kratR(xs[i]!, ys[i]!), kk);
    if (!ok) throw new ChybaUm(`Úplné sloupce si odporují: hodnoty v tabulce neodpovídají ${prima ? 'přímé' : 'nepřímé'} úměrnosti.`);
  }
  const zadaniTex = texTabulka(xs, ys, hlavicky);
  const kroky: Krok[] = [];
  kroky.push(
    k(
      prima
        ? `Úplný sloupec je $x = ${texR(x0)}$, $y = ${texR(y0)}$. U přímé úměrnosti je koeficient podíl $y : x$ a rovnice je $y = k \\cdot x$:`
        : `Úplný sloupec je $x = ${texR(x0)}$, $y = ${texR(y0)}$. U nepřímé úměrnosti je koeficient součin $x \\cdot y$ a rovnice je $y = \\frac{k}{x}$:`,
      prima ? `k = ${texR(y0)} : ${texR(x0)} = ${texC(kk)} \\qquad ${texRovnice('prima', kk)}` : `k = ${texR(x0)} \\cdot ${texR(y0)} = ${texR(kk)} \\qquad ${texRovnice('neprima', kk)}`,
    ),
  );
  const nx = [...xs];
  const ny = [...ys];
  const vypocty: string[] = [];
  const doplnene: R[] = [];
  // pořadí: nejdřív chybějící x zleva, pak chybějící y zleva (jak se čte tabulka)
  xs.forEach((x, i) => {
    if (x) return;
    const y = ys[i]!;
    const v = prima ? delR(y, kk) : delR(kk, y);
    nx[i] = v;
    doplnene.push(v);
    vypocty.push(prima ? `x = ${texR(y)} : ${texC(kk)} = ${texVysl(v)}` : `x = ${texR(kk)} : ${texR(y)} = ${texVysl(v)}`);
  });
  ys.forEach((y, i) => {
    if (y) return;
    const x = xs[i]!;
    const v = prima ? kratR(kk, x) : delR(kk, x);
    ny[i] = v;
    doplnene.push(v);
    vypocty.push(prima ? `y = ${texC(kk)} \\cdot ${texR(x)} = ${texVysl(v)}` : `y = ${texR(kk)} : ${texR(x)} = ${texVysl(v)}`);
  });
  kroky.push(k(prima ? 'Chybějící y dostaneš násobením: $y = k \\cdot x$. Chybějící x dělením: $x = y : k$.' : 'Chybějící y dostaneš dělením: $y = k : x$. Chybějící x také: $x = k : y$.', vypocty.join(' \\qquad ')));
  const tabulka = { xs: nx as R[], ys: ny as R[] };
  kroky.push(k('Hotová tabulka:', texTabulka(tabulka.xs, tabulka.ys, hlavicky)));
  return { zadaniTex, kroky, zaverTex: `\\text{doplněno: } ${texHodnoty(doplnene)}`, druh, koef: kk, hodnoty: doplnene, tabulka };
}

export const texHodnoty = (xs: R[]) => xs.map((x) => (konecne(x) ? texR(x) : `${texZlomek(x)}`)).join(';\\ ');

// ---------------------------------------------------------------------------
// Graf

/** Graf úměrnosti v soustavě souřadnic (jen 1. kvadrant). */
export interface GrafZadani {
  druh: Druh;
  /** koeficient jako desetinné číslo */
  k: number;
  xMax: number;
  yMax: number;
  krokX?: number;
  krokY?: number;
  /** vyznačené body [x, y] */
  body?: [number, number][];
  /** nakreslit celou čáru (přímku / hyperbolu), jinak jen body */
  cara?: boolean;
  popisX?: string;
  popisY?: string;
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniUm =
  /** trojčlenka, např. {{ typ: 'trojclenka', druh: 'prima', a1: '5 praček', b1: '260 kg', a2: '7 praček' }} */
  | { typ: 'trojclenka'; druh: Druh; a1: string; b1: string; a2: string; x?: string; duvod?: string }
  /** složená trojčlenka, např. {{ typ: 'slozena', radek1: ['2 kombajny', '4 h', '12 ha'], radek2: ['3 kombajny', '7 h'], druhy: ['prima', 'prima'] }} */
  | { typ: 'slozena'; radek1: [string, string, string]; radek2: [string, string]; druhy: [Druh, Druh]; x?: string; duvody?: [string, string] }
  /** doplnění tabulky, např. {{ typ: 'tabulka', druh: 'prima', x: '0,5; 2; 3,5; 5; 10', y: '12; ?; ?; 120; ?' }} */
  | { typ: 'tabulka'; druh: Druh; x: string; y: string; hlavicky?: [string, string]; graf?: Omit<GrafZadani, 'druh' | 'k' | 'body'> }
  /** rozpoznání úměrnosti z tabulky, např. {{ typ: 'rozpoznej', x: '1; 2; 3; 4', y: '24; 12; 8; 6' }} */
  | { typ: 'rozpoznej'; x: string; y: string; hlavicky?: [string, string]; graf?: Omit<GrafZadani, 'druh' | 'k' | 'body'> };

export function udajZVstupu(s: string, co = 'Údaji'): Udaj {
  const u = prectiUdajUm(s);
  if (!u) throw new ChybaUm(`${co} „${s}“ nerozumím. Napiš číslo a za něj případně jednotku nebo slovo, třeba 5 praček nebo 260 kg.`);
  return u;
}

/** Řádek tabulky „1; 2; ?; 4“ (otazník = chybí). */
export function radekZVstupu(s: string): (R | null)[] {
  const casti = s.split(/;|\s{2,}|\t/).map((c) => c.trim()).filter(Boolean);
  if (casti.length < 2) throw new ChybaUm(`Řádku „${s}“ nerozumím. Hodnoty odděl středníkem, třeba 1; 2; ?; 4. Chybějící hodnotu označ otazníkem.`);
  return casti.map((c) => {
    if (/^[?x□_]$/.test(c)) return null;
    const u = prectiUdajUm(c);
    if (!u || u.t) throw new ChybaUm(`Hodnotě „${c}“ v tabulce nerozumím. Napiš číslo, třeba 2,5 nebo 3/4, nebo otazník.`);
    return u.x;
  });
}

const cislo = (x: R) => Number(x.c) / Number(x.j);

/** Graf k hotové tabulce úměrnosti. */
export function grafTabulky(druh: Druh, kk: R, xs: R[], ys: R[], g: Omit<GrafZadani, 'druh' | 'k' | 'body'> | undefined): GrafZadani | undefined {
  if (!g) return undefined;
  return { ...g, druh, k: cislo(kk), body: xs.map((x, i) => [cislo(x), cislo(ys[i])] as [number, number]) };
}

export function resUm(z: ZadaniUm): { r: ReseniUm; titulek: string[]; graf?: GrafZadani } {
  switch (z.typ) {
    case 'trojclenka': {
      const t: Troj = { druh: z.druh, a1: udajZVstupu(z.a1), b1: udajZVstupu(z.b1), a2: udajZVstupu(z.a2), xT: z.x, duvod: z.duvod };
      const res = trojclenkaPostup(t);
      return { r: res, titulek: [`${z.druh === 'prima' ? 'přímá' : 'nepřímá'} úměrnost: ${textUdaj(t.a1)} … ${textUdaj(t.b1)}, ${textUdaj(t.a2)} … ?`] };
    }
    case 'slozena': {
      const s: Slozena = {
        a1: udajZVstupu(z.radek1[0]),
        b1: udajZVstupu(z.radek1[1]),
        c1: udajZVstupu(z.radek1[2]),
        a2: udajZVstupu(z.radek2[0]),
        b2: udajZVstupu(z.radek2[1]),
        xT: z.x,
        druhy: z.druhy,
        duvody: z.duvody,
      };
      const res = slozenaPostup(s);
      return { r: res, titulek: [`složená trojčlenka: ${textUdaj(s.a1)}, ${textUdaj(s.b1)}, ${textUdaj(s.c1)} → ${textUdaj(s.a2)}, ${textUdaj(s.b2)}, ?`] };
    }
    case 'tabulka': {
      const res = doplnTabulkuPostup(radekZVstupu(z.x), radekZVstupu(z.y), z.druh, z.hlavicky);
      return { r: res, titulek: [`doplň tabulku ${z.druh === 'prima' ? 'přímé' : 'nepřímé'} úměrnosti`], graf: grafTabulky(z.druh, res.koef!, res.tabulka!.xs, res.tabulka!.ys, z.graf) };
    }
    case 'rozpoznej': {
      const xs = radekZVstupu(z.x);
      const ys = radekZVstupu(z.y);
      if ([...xs, ...ys].some((v) => !v)) throw new ChybaUm('Na rozpoznání musí být tabulka úplná.');
      const res = rozpoznejPostup(xs as R[], ys as R[], z.hlavicky);
      const graf = res.druh !== 'zadna' ? grafTabulky(res.druh as Druh, res.koef!, xs as R[], ys as R[], z.graf) : undefined;
      return { r: res, titulek: ['je to přímá, nebo nepřímá úměrnost?'], graf };
    }
  }
}

// ---------------------------------------------------------------------------
// Kontrola odpovědí

type Hodnoceni = { stav: 'spravne' | 'spatne' | 'neplatne' | 'zkratit'; zprava: string };
const SPRAVNE: Hodnoceni = { stav: 'spravne', zprava: 'Správně!' };
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

/** Hodnoty oddělené středníkem: „48; 84; 240“ (čárka je desetinná), i zlomky 3/4. */
export function prectiHodnoty(vstup: string): R[] | null {
  const s = vstup.trim().replace(/[−–]/g, '-');
  if (!s) return null;
  let casti = s.split(';');
  if (casti.length === 1 && /\d,\s+-?\d/.test(s)) casti = s.split(/,\s+/);
  const out: R[] = [];
  for (const c of casti) {
    const u = prectiUdajUm(c.trim());
    if (!u) return null;
    out.push(u.x);
  }
  return out;
}

/** Vlastní hlášky u hodnot v řadě (téma 2.60): poradi (správná čísla v jiném pořadí), cast (něco je správně), chyby (typické chybné odpovědi). */
export interface HlaskyHodnot {
  poradi?: string;
  cast?: string;
  chyby?: { hodnoty: string[]; zprava: string }[];
}

/** Hodnoty doplněné do tabulky v daném pořadí. */
export function zkontrolujHodnoty(hodnoty: string[], vstup: string, obecne = false, hlasky?: HlaskyHodnot): Hodnoceni {
  const sp = hodnoty.map((h) => prectiCislo(h) ?? prectiUdajUm(h)!.x);
  const x = prectiHodnoty(vstup);
  if (!x && hlasky) return { stav: 'neplatne', zprava: `Napiš ${sp.length === 1 ? 'jedno číslo' : 'čísla oddělená středníkem, třeba 25; 36'}. Desetinnou čárku piš normálně: 1,5; 2,5.` };
  if (!x) return { stav: 'neplatne', zprava: `Napiš ${sp.length === 1 ? 'chybějící hodnotu' : 'chybějící hodnoty oddělené středníkem, třeba 48; 84'}. Desetinnou čárku piš normálně: 1,5; 2,5.` };
  if (hlasky && x.length !== sp.length) return { stav: 'spatne', zprava: `Čísel má být ${sp.length}, ty jsi napsal/a ${x.length}. Odděl je středníkem.` };
  if (x.length !== sp.length) return { stav: 'spatne', zprava: `Chybějících hodnot je ${sp.length}, ty jsi napsal/a ${x.length}. Odděl je středníkem.` };
  if (x.every((c, i) => rovnaR(c, sp[i]))) return SPRAVNE;
  const klic = (a: R) => `${a.c}/${a.j}`;
  const rada = hlasky?.chyby?.find((h) => h.hodnoty.length === x.length && h.hodnoty.every((t, i) => rovnaR(prectiCislo(t) ?? prectiUdajUm(t)!.x, x[i])));
  if (rada) return { stav: 'spatne', zprava: rada.zprava };
  const serad = (a: R[]) => a.map(klic).sort().join('|');
  if (serad(x) === serad(sp)) return { stav: 'spatne', zprava: hlasky ? hlasky.poradi ?? 'Čísla jsou správná, ale v jiném pořadí. Piš je tak, jak jdou v řadě za sebou.' : obecne ? 'Čísla jsou správná, ale v jiném pořadí. Piš je zleva doprava.' : 'Čísla jsou správná, ale v jiném pořadí. Piš je zleva doprava, nejdřív chybějící x, pak chybějící y.' };
  const dobre = x.filter((c, i) => sp[i] && rovnaR(c, sp[i])).length;
  if (dobre) return { stav: 'spatne', zprava: `${dobre === 1 ? 'Jedna hodnota je správně' : `${dobre} hodnoty jsou správně`}, ostatní ne. ${hlasky ? hlasky.cast ?? 'Zkontroluj, jestli pravidlo platí mezi každými dvěma sousedy.' : obecne ? 'Dosaď znovu, záporná čísla do závorky, a počítej podle pořadí operací.' : 'Spočítej znovu koeficient k a dosaď do rovnice.'}` };
  return { stav: 'spatne', zprava: SPATNE };
}
