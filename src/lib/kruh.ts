// Kruh a kružnice (téma 2.23): poloměr a průměr, délka kružnice (obvod kruhu), obsah kruhu,
// výpočet poloměru nebo průměru z délky kružnice či z obsahu („je-li dán průměr či poloměr
// a naopak“), půlkruh a čtvrtkruh, mezikruží, otáčky kola. Počítá s π ≐ 3,14, s π ≐ 22/7, nebo
// s π z kalkulačky (pak vždy zaokrouhluje). S přibližným π počítá přesně (zlomky v BigInt),
// s π z kalkulačky na 24 desetinných míst; jednotky převádí.
//
// Pojmy, vzorce a postupy ověřeny z více zdrojů, které se shodují:
//   - Wikipedie (cs): Kružnice („množina všech bodů v rovině, které leží ve stejné vzdálenosti“
//     od středu, ta vzdálenost je poloměr; poloměr je i každá úsečka ze středu na kružnici;
//     nejdelší tětivy mají dvojnásobek poloměru, tj. průměr d = 2r; o = 2πr = πd), Kruh
//     („rovinný geometrický útvar, omezený kružnicí“: body ve vzdálenosti menší nebo rovné
//     poloměru; S = πr² = πd²/4), Pí (číslo) (π je poměr délky kružnice k jejímu průměru,
//     přibližně 3,14159…, iracionální; „Označení Ludolfovo číslo je podle Ludolpha van Ceulena.“;
//     22/7 lze použít „pro orientační výpočty vyžadující přesnost hodnoty pouze na setiny“; kruh
//     o průměru 1 má obvod π), Mezikruží (plocha mezi dvěma soustřednými kružnicemi,
//     S = π(R² − r²)), Kruhová výseč (půlkruh je výseč přímého úhlu, čtvrtkruh pravého úhlu;
//     výseč úhlu 1° má obsah πr²/360);
//   - Česká televize, Škola doma (T. Bártlová, matematikum.cz), Obrazce a tělesa: „π – Ludolfovo
//     číslo (3,141 59… zaokrouhleno 3,14)“, o = 2πr = πd, S = πr²; obvod vychází v jednotkách
//     délky, obsah ve čtverečních jednotkách;
//   - G. Stejskalová, Přehled probrané geometrie pro 8. ročník (stejskalovag.websnadno.cz):
//     „Délka je totéž co obvod“, o = 2πr = πd, „Pozor na záměnu poloměru a průměru“; r = 2 cm:
//     o = 2 · 3,14 · 2 = 12,56 cm; o = 15 cm: r = 15 : (2π) = 2,39 cm („musíte použít buď závorky
//     nebo spočítat 2π a pak vydělit. Když to zadáte 15:2.π, tak to hodí jiný výsledek.“);
//     „Je jedno, jestli používáte π na kalkulačce nebo 3,14.“; r = 5 cm: S = π · 5² = 78,54 cm²;
//     S = 20 m²: r = √(20 : π) = 2,52 m; kráva na provaze 3,5 m spase 38,5 m²; půlkruh s r = 2 cm:
//     π · 2² : 2 = 6,28 cm², obdélník 4 × 2 bez půlkruhu 8 − 6,28 = 1,72 cm²; kola s průměry
//     65 cm a 56 cm na trase 23 km: počet otáček je dráha děleno obvodem kola; „u kružnice je
//     počítání obsahu blbost“, jednotky obsahu jsou čtvereční, zaokrouhlovat až na závěr;
//   - RVP ZV 2025, MAT-MAT-002-ZV9-005, Na cestě „Vypočítá obvod a obsah kruhu.“ (ilustrativní
//     úloha: „Poloměr kruhu je 7 cm. Vypočítejte obsah kruhu. Vypočítejte obvod kruhu.“), Splněno
//     „… výpočet obvodu kruhu (délku kružnice) a obsah kruhu, je-li dán průměr či poloměr
//     a naopak.“; MAT-MAT-003-ZV9-007 Na začátku „Využívá základní pojmy popisující vlastnosti
//     kruhu a kružnice (poloměr, průměr, střed).“;
//   - Wikipedia (en): Approximations of π („Archimedes proved the sharp inequalities
//     223/71 < π < 22/7“, Liu Hui: „3.14 was a good enough approximation for practical
//     purposes“), Area of a circle (výseče kruhu přeskládané do „rovnoběžníku“, v limitě obdélník
//     se stranami πr a r); Mathigon, Circles and Pi („the ratio between the circumference and the
//     diameter is equal for all circles. It is always 3.14159…“; rozvinutá kružnice o průměru 1
//     měří π; „22/7 = 3.142… is a great approximation“).
// Výsledky testy porovnávají s příklady ze zdrojů (kruh.test.ts).

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, P10, plusR, porovnejR, r, rozvoj, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli, type Jednotka } from './jednotky.ts';
import { ChybaO, jObsahu, prectiDelku, prevedR, sjednot, texL, textL, type Delka } from './obsahy.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import { ChybaT, hotovo as hotovoT, type ReseniT } from './telesa.ts';

export class ChybaK extends Error {}

const $ = (t: string) => `$${t}$`;
const DVA = r(2);

// ---------------------------------------------------------------------------
// Číslo π

/** S jakým π se počítá: přibližně 3,14, přibližně 22/7, nebo π z kalkulačky. */
export type Pi = '3,14' | '22/7' | 'kalkulacka';

/** π na 24 desetinných míst (stačí na cokoli, co žák na kalkulačce uvidí). */
export const PI_PRESNE = r(3141592653589793238462643n, 10n ** 24n);

interface PiInfo {
  x: R;
  /** π v LaTeXu po dosazení */
  tex: string;
  /** 2π po dosazení */
  dva: R;
  dvaTex: string;
  /** do věty: „π ≐ 3,14“ */
  vete: string;
}

export function piInfo(p: Pi): PiInfo {
  if (p === '22/7') return { x: r(22, 7), tex: '\\frac{22}{7}', dva: r(44, 7), dvaTex: '\\frac{44}{7}', vete: '$\\pi \\doteq \\frac{22}{7}$' };
  if (p === 'kalkulacka') return { x: PI_PRESNE, tex: '\\pi', dva: kratR(DVA, PI_PRESNE), dvaTex: '2\\pi', vete: 'π z kalkulačky' };
  return { x: r(314, 100), tex: '3{,}14', dva: r(628, 100), dvaTex: '6{,}28', vete: '$\\pi \\doteq 3{,}14$' };
}

// ---------------------------------------------------------------------------
// Údaje a jednotky

/** Převod chyb jiných knihoven na ChybaK. */
export function chyby<T>(f: () => T): T {
  try {
    return f();
  } catch (e) {
    if (e instanceof ChybaO || e instanceof ChybaT) throw new ChybaK(e.message);
    throw e;
  }
}

/** Délka nebo obsah ze zápisu: „12“, „2,5“, „3 dm“, „20 m2“; číslo bez jednotky dostane jednotku jid. */
export function prectiK(vstup: string, jid: string | undefined, druh: 'delka' | 'obsah' = 'delka'): Delka {
  return chyby(() => prectiDelku(vstup, jid, druh));
}

/** Jednotka délky k jednotce obsahu: cm² → cm, ar a hektar → m. */
function jDelky(j: Jednotka): Jednotka {
  if (j.id === 'a' || j.id === 'ha') return jednotka('m');
  return jednotka(j.id.replace('2', ''));
}

/** Je číslo konečné desetinné s nejvýš d desetinnými místy? */
export const maMist = (x: R, d: number) => {
  const v = rozvoj(x);
  return !!v && v.des.length <= d;
};

/** Přesnost zaokrouhlení: počet desetinných míst, nebo přímo krok (např. 0,001 dm, když se výsledek převede na cm). */
export type Presnost = number | R;
const krokZ = (m: Presnost): R => (typeof m === 'number' ? r(1, P10(m)) : m);

/** Konec výpočtu: „= 78,5“, nebo „\doteq 31,42“ (zaokrouhleno na danou přesnost). */
export function konecK(x: R, m: Presnost, vzdyZaokrouhlit = false): { tex: string; vysl: R; priblizne: boolean } {
  const k = krokZ(m);
  const q = delR(x, k);
  if (!vzdyZaokrouhlit && q.j === 1n) return { tex: `= ${texR(x)}`, vysl: x, priblizne: false };
  const z = kratR(zaokrouhli(q, 0), k);
  return { tex: `\\doteq ${texR(z)}`, vysl: z, priblizne: true };
}

/**
 * Přesnost konečného výsledku v jednotce výpočtu: když se výsledek převádí na jinou jednotku,
 * zaokrouhluje se na mist desetinných míst v ní (2,198 m ≐ 2,2 m, tedy 220 cm).
 */
export function presnostNa(j: Jednotka | null, na: string | undefined, mist: number): Presnost {
  if (!j || !na || na === j.id) return mist;
  const cil = chyby(() => jednotka(na));
  if (cil.druh !== j.druh) return mist;
  return prevedR(r(1, P10(mist)), cil, j);
}

/** Koeficient před π v LaTeXu: 25\pi, 6{,}25\pi; jednička se nepíše. */
export const kPi = (k: R) => (k.c === k.j ? '\\pi' : `${texR(k)}\\pi`);
/** Číslo do závorky, když je to výraz. */
export const zav = (t: string) => (/^[\d{},\\]+$/.test(t) || /^\\sqrt\{[^{}]*\}$/.test(t) || (t.startsWith('(') && t.endsWith(')')) ? t : `(${t})`);

/** Přibližná šířka LaTeXu ve znacích. */
const sirka = (t: string) => t.replace(/\\(cdot|doteq|pi)/g, '·').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1').replace(/\\[a-z]+|[{}\\ ]/g, '').length;

/**
 * Dlouhý řetěz „a = b \doteq c = d“ zalomí, aby se vešel na telefon: první člen zůstane vlevo,
 * další řádky začínají rovnítkem nebo znakem ≐ pod sebou.
 */
export function zalomK(latex: string, max = 20): string {
  if (latex.includes('\\begin') || latex.includes('\\qquad') || sirka(latex) <= max) return latex;
  const casti: string[] = [];
  const vztahy: string[] = [];
  let hloubka = 0;
  let akt = '';
  for (let i = 0; i < latex.length; i++) {
    const ch = latex[i];
    if (ch === '{' || ch === '(') hloubka++;
    if (ch === '}' || ch === ')') hloubka--;
    const m = hloubka === 0 ? latex.slice(i).match(/^ (=|\\doteq) / ) : null;
    if (m) {
      casti.push(akt);
      vztahy.push(m[1]);
      akt = '';
      i += m[0].length - 1;
      continue;
    }
    akt += ch;
  }
  casti.push(akt);
  if (casti.length < 3) return latex;
  // řádky: první člen se dvěma dalšími, pokud se vejdou, pak po jednom (nebo po dvou krátkých)
  const radky: string[] = [];
  let radek = `${casti[0]} &${vztahy[0]} ${casti[1]}`;
  let w = sirka(casti[0]) + sirka(casti[1]) + 1;
  for (let k = 2; k < casti.length; k++) {
    const kus = `${vztahy[k - 1]} ${casti[k]}`;
    if (w + sirka(casti[k]) + 1 <= max) {
      radek += ` ${kus}`;
      w += sirka(casti[k]) + 1;
    } else {
      radky.push(radek);
      radek = `&${kus}`;
      w = sirka(casti[0]) + sirka(casti[k]) + 1;
    }
  }
  radky.push(radek);
  return `\\begin{aligned} ${radky.join(' \\\\ ')} \\end{aligned}`;
}

/** Hotové řešení (převod jednotky a závěr), kroky zalomené po svém. */
export function hotovoK(kroky: Krok[], vel: string, x: R, j: Jednotka | null, zadaniTex: string, priblizne: boolean, na?: string): ReseniT {
  const res = hotovoT(kroky, vel, x, j, zadaniTex, priblizne, na);
  return { ...res, kroky: kroky.map((k) => (k.latex ? { ...k, latex: zalomK(k.latex) } : k)) };
}

const MIST: Record<number, string> = { 0: 'na celé', 1: 'na desetiny', 2: 'na setiny', 3: 'na tisíciny' };
export const naMist = (d: number) => MIST[d] ?? `na ${d} desetinných míst`;

// ---------------------------------------------------------------------------
// Poloměr jako mezivýsledek

/** Poloměr: hodnota (přesná, nebo velmi přesně přibližná), jak ho zapsat do dalšího výpočtu, a je-li přesný. */
export interface Polomer {
  x: R;
  tex: string;
  hezky: boolean;
}

// ---------------------------------------------------------------------------
// Výpočty

export type Velicina = 'r' | 'd' | 'o' | 'S';

const NAZEV: Record<Velicina, string> = { r: 'poloměr', d: 'průměr', o: 'délka kružnice', S: 'obsah kruhu' };

export interface VolbyK {
  pi?: Pi;
  /** na kolik desetinných míst zaokrouhlit (výchozí 2) */
  mist?: number;
  /** jednotka výsledku (id), např. 'm2', 'a', 'km' */
  na?: string;
  /** kroky před výpočtem (slovní úlohy) */
  predtim?: Krok[];
}

/** Jednotka délky a údaj převedený na ni (obsah na čtvereční jednotky). */
function zaklad(dano: Velicina, x: Delka): { j: Jednotka | null; x: R } {
  if (dano !== 'S') return { j: x.j, x: x.x };
  return { j: x.j ? jDelky(x.j) : null, x: x.x };
}

/** Kroky k π: co se dosadí. */
const dosazeni = (p: Pi) =>
  p === 'kalkulacka'
    ? 'Na kalkulačce použij tlačítko π a zaokrouhli až výsledek:'
    : `Za π dosaď přibližnou hodnotu ${piInfo(p).vete}. Výsledek je proto přibližný:`;

/** Délka kružnice z poloměru nebo průměru (dané přesně). */
function delkaKroky(dano: 'r' | 'd', x: R, p: Pi, mist: Presnost, kroky: Krok[]): { vysl: R; priblizne: boolean } {
  const P = piInfo(p);
  const k = dano === 'r' ? kratR(DVA, x) : x;
  if (dano === 'r') kroky.push({ popis: 'Délka kružnice je dvakrát π krát poloměr:', latex: `o = 2 \\cdot \\pi \\cdot r = 2 \\cdot \\pi \\cdot ${texR(x)} = ${kPi(k)}` });
  else kroky.push({ popis: 'Délka kružnice je π krát průměr:', latex: `o = \\pi \\cdot d = \\pi \\cdot ${texR(x)} = ${kPi(k)}` });
  return dosadPi(k, 'o', p, mist, kroky, P);
}

/** kπ: dosazení za π a zaokrouhlení. */
export function dosadPi(k: R, vel: string, p: Pi, mist: Presnost, kroky: Krok[], P = piInfo(p)): { vysl: R; priblizne: boolean } {
  if (p === 'kalkulacka') {
    const z = konecK(kratR(k, P.x), mist, true);
    kroky.push({ popis: dosazeni(p), latex: `${vel} = ${kPi(k)} ${z.tex}` });
    return { vysl: z.vysl, priblizne: true };
  }
  const v = kratR(k, P.x);
  const z = konecK(v, mist);
  kroky.push({ popis: dosazeni(p), latex: `${vel} \\doteq ${texR(k)} \\cdot ${P.tex} ${z.tex}` });
  return { vysl: z.vysl, priblizne: true };
}

/** Obsah kruhu z poloměru (r přesné nebo výraz). */
function obsahKroky(rr: Polomer, p: Pi, mist: Presnost, kroky: Krok[]): { vysl: R; priblizne: boolean } {
  const P = piInfo(p);
  if (rr.hezky) {
    const k = kratR(rr.x, rr.x);
    kroky.push({ popis: 'Obsah kruhu je π krát poloměr na druhou. Na druhou je jen poloměr, ne π:', latex: `S = \\pi \\cdot r^2 = \\pi \\cdot ${zav(texR(rr.x))}^2 = \\pi \\cdot ${texR(k)} = ${kPi(k)}` });
    return dosadPi(k, 'S', p, mist, kroky, P);
  }
  const z = konecK(kratR(P.x, kratR(rr.x, rr.x)), mist, true);
  kroky.push({
    popis: `Obsah kruhu je π krát poloměr na druhou. Dosaď nezaokrouhlený poloměr (v kalkulačce si ho nech v paměti) a zaokrouhli až výsledek${p === 'kalkulacka' ? '' : `, za π dosaď ${P.vete}`}:`,
    latex: `S = \\pi \\cdot r^2 \\doteq ${P.tex} \\cdot ${zav(rr.tex)}^2 ${z.tex}`,
  });
  return { vysl: z.vysl, priblizne: true };
}

/** Poloměr z dané veličiny (krok, když je potřeba). */
export function polomerZ(dano: Velicina, x: R, p: Pi, mist: number, kroky: Krok[], cil: Velicina, kf: Presnost = mist): Polomer {
  const m: Presnost = cil === 'r' ? kf : mist;
  const P = piInfo(p);
  if (dano === 'r') return { x, tex: texR(x), hezky: true };
  if (dano === 'd') {
    const y = delR(x, DVA);
    kroky.push({ popis: cil === 'r' ? 'Poloměr je polovina průměru:' : 'Ve vzorci pro obsah je poloměr. Průměr vyděl dvěma:', latex: `r = d : 2 = ${texR(x)} : 2 = ${texR(y)}` });
    return { x: y, tex: texR(y), hezky: true };
  }
  if (dano === 'o') {
    const y = delR(x, P.dva);
    const hezky = p !== 'kalkulacka' && maMist(y, 3);
    const z = konecK(y, m, p === 'kalkulacka');
    const pocet = p === 'kalkulacka' ? '' : ` Nejdřív spočítej $2\\pi \\doteq 2 \\cdot ${P.tex} = ${P.dvaTex}$.`;
    const vydel = `Délka kružnice je $o = 2 \\cdot \\pi \\cdot r$. Poloměr dostaneš, když ji vydělíš celým součinem $2\\pi$.${pocet} Na kalkulačce dej $2\\pi$ do závorky:`;
    if (p === 'kalkulacka') {
      kroky.push({ popis: vydel, latex: `r = o : (2\\pi) = ${texR(x)} : (2\\pi) ${z.tex}` });
      return { x: y, tex: `(${texR(x)} : (2\\pi))`, hezky: false };
    }
    kroky.push({ popis: vydel, latex: `r = o : (2\\pi) \\doteq ${texR(x)} : ${zav(P.dvaTex)} ${hezky ? `= ${texR(y)}` : z.tex}` });
    if (!hezky && cil !== 'r') kroky.push({ popis: 'Poloměr nevyšel přesně. V dalším výpočtu s ním počítej nezaokrouhleným, zaokrouhli až konečný výsledek.' });
    return { x: y, tex: hezky ? texR(y) : `(${texR(x)} : ${zav(P.dvaTex)})`, hezky };
  }
  // dano === 'S': r² = S : π, r = √(S : π)
  const r2 = delR(x, P.x);
  const presne = p !== 'kalkulacka' && maMist(r2, 3);
  const o = presne ? odmocninaR(r2) : null;
  const uvod = 'Obsah je $S = \\pi \\cdot r^2$. Když obsah vydělíš číslem π, dostaneš druhou mocninu poloměru. Poloměr je její druhá odmocnina';
  if (p === 'kalkulacka') {
    const y = zaokrouhlenaOdmocnina(r2, 20);
    const z = konecK(y, m, true);
    kroky.push({ popis: `${uvod}:`, latex: `r = \\sqrt{S : \\pi} = \\sqrt{${texR(x)} : \\pi} ${z.tex}` });
    return { x: y, tex: `\\sqrt{${texR(x)} : \\pi}`, hezky: false };
  }
  if (presne) {
    kroky.push({ popis: `${uvod}. Za π dosaď ${P.vete}:`, latex: `r^2 = S : \\pi \\doteq ${texR(x)} : ${P.tex} = ${texR(r2)}` });
    if (o) {
      kroky.push({ popis: 'Které číslo na druhou dá tento výsledek?', latex: `r = \\sqrt{${texR(r2)}} = ${texR(o)}` });
      return { x: o, tex: texR(o), hezky: true };
    }
    const y = zaokrouhlenaOdmocnina(r2, 20);
    kroky.push({ popis: 'Odmocninu spočítej na kalkulačce:', latex: `r = \\sqrt{${texR(r2)}} ${konecK(y, m, true).tex}` });
    return { x: y, tex: `\\sqrt{${texR(r2)}}`, hezky: false };
  }
  const y = zaokrouhlenaOdmocnina(r2, 20);
  kroky.push({ popis: `${uvod}. Za π dosaď ${P.vete}:`, latex: `r = \\sqrt{S : \\pi} \\doteq \\sqrt{${texR(x)} : ${zav(P.tex)}} ${konecK(y, m, true).tex}` });
  return { x: y, tex: `\\sqrt{${texR(x)} : ${zav(P.tex)}}`, hezky: false };
}

/**
 * Kruh: z jedné veličiny (poloměr, průměr, délka kružnice, obsah) spočítá jinou.
 * Údaj x je délka (u obsahu obsah); jid je jednotka čísel bez jednotky.
 */
export function kruhPostup(dano: Velicina, x: Delka, hledam: Velicina, vol: VolbyK = {}): ReseniT {
  return chyby(() => kruhPostup_(dano, x, hledam, vol));
}

function kruhPostup_(dano: Velicina, X: Delka, hledam: Velicina, vol: VolbyK): ReseniT {
  if (dano === hledam) throw new ChybaK(`${NAZEV[dano][0].toUpperCase()}${NAZEV[dano].slice(1)} už znáš. Vyber, co chceš spočítat.`);
  const p = vol.pi ?? '3,14';
  const mist = vol.mist ?? 2;
  const P = piInfo(p);
  const { j, x } = zaklad(dano, X);
  const kroky: Krok[] = [...(vol.predtim ?? [])];
  const zadaniTex = `${dano} = ${texL(X.x, X.j)}`;
  const jOb = j && chyby(() => jObsahu(j));
  const kf = presnostNa(hledam === 'S' ? jOb : j, vol.na, mist);
  let vysl: R;
  let priblizne = false;

  if (hledam === 'r' || (hledam === 'd' && dano !== 'o')) {
    if (hledam === 'd' && dano === 'r') {
      vysl = kratR(DVA, x);
      kroky.push({ popis: 'Průměr je dvakrát delší než poloměr. Vede přes střed od kraje ke kraji:', latex: `d = 2 \\cdot r = 2 \\cdot ${texR(x)} = ${texR(vysl)}` });
    } else {
      const rr = polomerZ(dano, x, p, mist, kroky, hledam, kf);
      if (hledam === 'r') {
        const z = konecK(rr.x, kf, !rr.hezky);
        vysl = z.vysl;
        priblizne = dano === 'o' || dano === 'S';
      } else {
        // průměr z obsahu
        const d = kratR(DVA, rr.x);
        const z = konecK(d, kf, !rr.hezky);
        kroky.push({ popis: 'Průměr je dvakrát poloměr:', latex: `d = 2 \\cdot r ${rr.hezky ? '=' : '\\doteq'} 2 \\cdot ${zav(rr.tex)} ${z.tex}` });
        vysl = z.vysl;
        priblizne = true;
      }
    }
    if (dano === 'o' || dano === 'S') pridejZkousku(kroky, hledam, vysl, dano, x, p, mist);
    return hotovoK(kroky, hledam, vysl, j, zadaniTex, priblizne, vol.na);
  }

  if (hledam === 'd') {
    // d = o : π
    const y = delR(x, P.x);
    if (p === 'kalkulacka') {
      const z = konecK(y, kf, true);
      kroky.push({ popis: 'Délka kružnice je $o = \\pi \\cdot d$. Průměr dostaneš, když ji vydělíš číslem π:', latex: `d = o : \\pi = ${texR(x)} : \\pi ${z.tex}` });
      vysl = z.vysl;
    } else {
      const z = konecK(y, kf);
      kroky.push({ popis: `Délka kružnice je $o = \\pi \\cdot d$. Průměr dostaneš, když ji vydělíš číslem π. Za π dosaď ${P.vete}:`, latex: `d = o : \\pi \\doteq ${texR(x)} : ${P.tex} ${z.tex}` });
      vysl = z.vysl;
    }
    pridejZkousku(kroky, 'd', vysl, 'o', x, p, mist);
    return hotovoK(kroky, 'd', vysl, j, zadaniTex, true, vol.na);
  }

  if (hledam === 'o') {
    if (dano === 'r' || dano === 'd') {
      const v = delkaKroky(dano, x, p, kf, kroky);
      return hotovoK(kroky, 'o', v.vysl, j, zadaniTex, v.priblizne, vol.na);
    }
    // z obsahu: nejdřív poloměr
    const rr = polomerZ('S', x, p, mist, kroky, 'o');
    if (rr.hezky) {
      const v = delkaKroky('r', rr.x, p, kf, kroky);
      return hotovoK(kroky, 'o', v.vysl, j, zadaniTex, true, vol.na);
    }
    const z = konecK(kratR(P.dva, rr.x), kf, true);
    kroky.push({ popis: `Délka kružnice je $o = 2 \\cdot \\pi \\cdot r$. Dosaď nezaokrouhlený poloměr a zaokrouhli až výsledek${p === 'kalkulacka' ? '' : `, za π dosaď ${P.vete}`}:`, latex: `o = 2 \\cdot \\pi \\cdot r \\doteq 2 \\cdot ${P.tex} \\cdot ${rr.tex} ${z.tex}` });
    return hotovoK(kroky, 'o', z.vysl, j, zadaniTex, true, vol.na);
  }

  // hledam === 'S'
  const rr = polomerZ(dano, x, p, mist, kroky, 'S');
  const v = obsahKroky(rr, p, kf, kroky);
  return hotovoK(kroky, 'S', v.vysl, jOb, zadaniTex, v.priblizne, vol.na);
}

/** Zkouška: ze spočítaného poloměru nebo průměru zpátky délka kružnice nebo obsah. */
function pridejZkousku(kroky: Krok[], hledam: Velicina, vysl: R, dano: Velicina, x: R, p: Pi, mist: number) {
  if (p === 'kalkulacka') return;
  const P = piInfo(p);
  const rr = hledam === 'd' ? delR(vysl, DVA) : vysl;
  const zpet = dano === 'o' ? kratR(P.dva, rr) : kratR(P.x, kratR(rr, rr));
  const presne = porovnejR(zpet, x) === 0;
  const zap = dano === 'o' ? (hledam === 'd' ? `${P.tex} \\cdot ${texR(vysl)}` : `2 \\cdot ${P.tex} \\cdot ${texR(vysl)}`) : `${P.tex} \\cdot ${zav(texR(rr))}^2`;
  const z = presne ? `= ${texR(x)}` : `= ${texR(zpet)}`;
  if (!maMist(zpet, 6)) return;
  kroky.push({
    popis: `Zkouška: ${dano === 'o' ? 'délka kružnice' : 'obsah kruhu'} s tímto ${hledam === 'd' ? 'průměrem' : 'poloměrem'} musí vyjít ${presne ? 'jako v zadání' : 'skoro jako v zadání (poloměr je zaokrouhlený)'}:`,
    latex: `${zap} ${z}`,
  });
}

// ---------------------------------------------------------------------------
// Půlkruh a čtvrtkruh

export type Cast = 2 | 4;
const CAST_NAZEV: Record<Cast, string> = { 2: 'půlkruh', 4: 'čtvrtkruh' };

/** Obsah nebo obvod půlkruhu či čtvrtkruhu daného poloměrem nebo průměrem. */
export function castKruhuPostup(dil: Cast, dano: 'r' | 'd', X: Delka, hledam: 'o' | 'S', vol: VolbyK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const zadaniTex = `${dano} = ${texL(X.x, X.j)}`;
    let rx = X.x;
    if (dano === 'd') {
      rx = delR(X.x, DVA);
      kroky.push({ popis: 'Poloměr je polovina průměru:', latex: `r = d : 2 = ${texR(X.x)} : 2 = ${texR(rx)}` });
    }
    const nazev = CAST_NAZEV[dil];
    const kf = presnostNa(hledam === 'S' ? X.j && jObsahu(X.j) : X.j, vol.na, mist);
    const D = r(dil);
    if (hledam === 'S') {
      const k = delR(kratR(rx, rx), D);
      kroky.push({
        popis: `${nazev[0].toUpperCase()}${nazev.slice(1)} je ${dil === 2 ? 'polovina' : 'čtvrtina'} kruhu. Spočítej obsah celého kruhu $\\pi \\cdot r^2$ a vyděl ho ${dil === 2 ? 'dvěma' : 'čtyřmi'}:`,
        latex: `S = \\frac{\\pi \\cdot r^2}{${dil}} = \\frac{\\pi \\cdot ${zav(texR(rx))}^2}{${dil}} = \\frac{${kPi(kratR(rx, rx))}}{${dil}} = ${kPi(k)}`,
      });
      const v = dosadPi(k, 'S', p, kf, kroky, P);
      return hotovoK(kroky, 'S', v.vysl, X.j && jObsahu(X.j), zadaniTex, true, vol.na);
    }
    // obvod: oblouk + rovné části (průměr u půlkruhu, dva poloměry u čtvrtkruhu)
    const k = delR(kratR(DVA, rx), D);
    kroky.push({
      popis: `Obvod útvaru je délka celé jeho hranice. Oblouk je ${dil === 2 ? 'polovina' : 'čtvrtina'} kružnice:`,
      latex: `l = \\frac{2 \\cdot \\pi \\cdot r}{${dil}} = \\frac{2 \\cdot \\pi \\cdot ${texR(rx)}}{${dil}} = ${kPi(k)}`,
    });
    const rovne = kratR(DVA, rx);
    const rovneText = dil === 2 ? 'průměr $d = 2 \\cdot r$' : 'dva poloměry, $2 \\cdot r$';
    if (p === 'kalkulacka') {
      const z = konecK(plusR(kratR(k, P.x), rovne), kf, true);
      kroky.push({ popis: `K oblouku přičti rovnou část hranice: ${rovneText}. π vezmi z kalkulačky a zaokrouhli až výsledek:`, latex: `o = l + 2 \\cdot r = ${kPi(k)} + ${texR(rovne)} ${z.tex}` });
      return hotovoK(kroky, 'o', z.vysl, X.j, zadaniTex, true, vol.na);
    }
    const l = kratR(k, P.x);
    kroky.push({ popis: `Za π dosaď ${P.vete}:`, latex: `l \\doteq ${texR(k)} \\cdot ${P.tex} ${konecK(l, 6).tex}` });
    const z = konecK(plusR(l, rovne), kf);
    kroky.push({ popis: `K oblouku přičti rovnou část hranice: ${rovneText}.`, latex: `o = l + 2 \\cdot r \\doteq ${texR(l)} + ${texR(rovne)} ${z.tex}` });
    return hotovoK(kroky, 'o', z.vysl, X.j, zadaniTex, true, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Mezikruží

/** Obsah mezikruží s vnějším poloměrem R a vnitřním r (nebo s průměry). */
export function mezikruziPostup(R1: Delka, r1: Delka, prumery: boolean, vol: VolbyK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const s = sjednot([R1, r1]);
    const kroky: Krok[] = [...(vol.predtim ?? []), ...s.kroky];
    let [Rv, rv] = s.x;
    const zadaniTex = prumery ? `D = ${texL(R1.x, R1.j)},\\ d = ${texL(r1.x, r1.j)}` : `R = ${texL(R1.x, R1.j)},\\ r = ${texL(r1.x, r1.j)}`;
    if (porovnejR(Rv, rv) <= 0) throw new ChybaK('Vnější kružnice musí být větší než vnitřní.');
    if (prumery) {
      const [a, b] = [delR(Rv, DVA), delR(rv, DVA)];
      kroky.push({ popis: 'Ve vzorci jsou poloměry. Oba průměry vyděl dvěma:', latex: `R = ${texR(Rv)} : 2 = ${texR(a)} \\qquad r = ${texR(rv)} : 2 = ${texR(b)}` });
      [Rv, rv] = [a, b];
    }
    const [R2, r2] = [kratR(Rv, Rv), kratR(rv, rv)];
    const k = minusR(R2, r2);
    kroky.push({
      popis: 'Mezikruží je velký kruh, ze kterého vyřízneš malý kruh se stejným středem. Od obsahu velkého kruhu odečti obsah malého. Číslo π můžeš vytknout:',
      latex: `S = \\pi \\cdot R^2 - \\pi \\cdot r^2 = \\pi \\cdot (R^2 - r^2) = \\pi \\cdot (${zav(texR(Rv))}^2 - ${zav(texR(rv))}^2) = \\pi \\cdot (${texR(R2)} - ${texR(r2)}) = ${kPi(k)}`,
    });
    const v = dosadPi(k, 'S', p, presnostNa(s.j && jObsahu(s.j), vol.na, mist), kroky);
    return hotovoK(kroky, 'S', v.vysl, s.j && jObsahu(s.j), zadaniTex, true, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Kolo: otáčky a ujetá dráha

/** Počet otáček kola na dané dráze (zaokrouhlený na celé), nebo dráha při daném počtu otáček. */
export function koloPostup(dano: 'r' | 'd', X: Delka, co: { draha: Delka } | { otacky: R }, vol: VolbyK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const prumer = (x: R) => {
      if (dano === 'd') return x;
      const d = kratR(DVA, x);
      kroky.push({ popis: 'Průměr kola je dvakrát poloměr:', latex: `d = 2 \\cdot ${texR(x)} = ${texR(d)}` });
      return d;
    };
    if ('otacky' in co) {
      const d = prumer(X.x);
      const o = kratR(d, P.x);
      const n = co.otacky;
      kroky.push({ popis: 'Při jedné otáčce kolo ujede tolik, kolik měří jeho obvod. Obvod kola je π krát průměr:', latex: p === 'kalkulacka' ? `o = \\pi \\cdot ${texR(d)} = ${kPi(d)}` : `o = \\pi \\cdot d \\doteq ${P.tex} \\cdot ${texR(d)} ${konecK(o, 6).tex}` });
      const s = kratR(n, o);
      const z = konecK(s, presnostNa(X.j, vol.na, mist), p === 'kalkulacka');
      kroky.push({ popis: `Kolo se otočí ${textR(n)}krát, ujede ${textR(n)}krát obvod:`, latex: p === 'kalkulacka' ? `s = ${texR(n)} \\cdot ${kPi(d)} ${z.tex}` : `s = ${texR(n)} \\cdot o \\doteq ${texR(n)} \\cdot ${texR(o)} ${z.tex}` });
      return hotovoK(kroky, 's', z.vysl, X.j, `${dano} = ${texL(X.x, X.j)},\\ n = ${texR(n)}`, true, vol.na);
    }
    const sj = sjednot([X, co.draha]);
    kroky.push(...sj.kroky);
    const dd = prumer(sj.x[0]);
    const oo = kratR(dd, P.x);
    kroky.push({ popis: 'Při jedné otáčce kolo ujede tolik, kolik měří jeho obvod. Obvod kola je π krát průměr:', latex: p === 'kalkulacka' ? `o = \\pi \\cdot ${texR(dd)} = ${kPi(dd)}` : `o = \\pi \\cdot d \\doteq ${P.tex} \\cdot ${texR(dd)} ${konecK(oo, 6).tex}` });
    const n = delR(sj.x[1], oo);
    const z = konecK(n, 0, true);
    kroky.push({
      popis: 'Počet otáček je, kolikrát se obvod kola vejde do celé dráhy. Dráhu vyděl obvodem a zaokrouhli na celé otáčky:',
      latex: p === 'kalkulacka' ? `n = ${texR(sj.x[1])} : (${kPi(dd)}) ${z.tex}` : `n = s : o \\doteq ${texR(sj.x[1])} : ${texR(oo)} ${z.tex}`,
    });
    return { kroky: kroky.map((k) => (k.latex ? { ...k, latex: zalomK(k.latex) } : k)), zadaniTex: `${dano} = ${texL(X.x, X.j)},\\ s = ${texL(co.draha.x, co.draha.j)}`, zaverTex: `n \\doteq ${texR(z.vysl)}`, vysl: z.vysl, jednotka: null, priblizne: true };
  });
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí ObrazekKruh.tsx)

export interface ObrazekKruhu {
  /**
   * kruh (vybarvený), kružnice (jen čára), půlkruh, čtvrtkruh, mezikruží, kolo s paprsky,
   * kruh vepsaný do čtverce, dráha (obdélník s půlkruhy na koncích)
   */
  druh: 'kruh' | 'kruznice' | 'pulkruh' | 'ctvrtkruh' | 'mezikruzi' | 'kolo' | 'ctverec' | 'draha';
  /** popisek poloměru (úsečka ze středu doprava nahoru) */
  r?: string;
  /** popisek průměru (vodorovná úsečka přes střed) */
  d?: string;
  /** popisek vnějšího poloměru u mezikruží */
  R?: string;
  /** vnitřní poloměr jako část vnějšího (mezikruží), 0 až 1 */
  pomer?: number;
  /** popisek délky kružnice (oblouk je zvýrazněný) */
  o?: string;
  /** popisek obsahu uvnitř */
  S?: string;
  /** popisek tětivy (úsečka mimo střed) */
  tetiva?: string;
  /** popisek strany čtverce nebo rovné části dráhy */
  a?: string;
  /** u dráhy: délka rovné části vůči průměru */
  delka?: number;
  /** vyznačit a popsat střed */
  stred?: boolean;
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniK =
  | { typ: 'kruh'; dano: Velicina; x: string; hledam: Velicina; pi?: Pi; jednotka?: string; na?: string; mist?: number }
  | { typ: 'cast'; dil: Cast; dano: 'r' | 'd'; x: string; hledam: 'o' | 'S'; pi?: Pi; jednotka?: string; na?: string; mist?: number }
  | { typ: 'mezikruzi'; R: string; r: string; prumery?: boolean; pi?: Pi; jednotka?: string; na?: string; mist?: number }
  | { typ: 'kolo'; dano: 'r' | 'd'; x: string; draha?: string; otacky?: string; pi?: Pi; jednotka?: string; na?: string; mist?: number };

const PI_TITULEK: Record<Pi, string> = { '3,14': ', \\pi \\doteq 3{,}14', '22/7': ', \\pi \\doteq \\frac{22}{7}', kalkulacka: '' };

/** Obrázek kruhu podle toho, co je dané a co se hledá. */
export function obrazekKruhu(dano: Velicina, x: Delka, hledam: Velicina): ObrazekKruhu {
  const t = (v: Velicina) => (v === dano ? `${v} = ${textL(x.x, x.j)}` : v === hledam ? `${v} = ?` : undefined);
  const o: ObrazekKruhu = { druh: 'kruh', stred: true };
  if (t('r')) o.r = t('r');
  if (t('d')) o.d = t('d');
  if (t('o')) o.o = t('o');
  if (t('S')) o.S = t('S');
  if (!o.r && !o.d) o.r = 'r';
  return o;
}

/** Řešení zadání s titulkem a obrázkem (pro řešené příklady a kalkulačku). */
export function resK(z: ZadaniK): { r: ReseniT; titulek: string[]; obrazek?: ObrazekKruhu } {
  return chyby(() => resK_(z));
}

function resK_(z: ZadaniK): { r: ReseniT; titulek: string[]; obrazek?: ObrazekKruhu } {
  const vol: VolbyK = { pi: z.pi, na: z.na, mist: z.mist };
  const pt = PI_TITULEK[z.pi ?? '3,14'];
  switch (z.typ) {
    case 'kruh': {
      const X = prectiK(z.x, z.jednotka, z.dano === 'S' ? 'obsah' : 'delka');
      const res = kruhPostup(z.dano, X, z.hledam, vol);
      return { r: res, titulek: [`${NAZEV[z.hledam]}, když `, `${res.zadaniTex}${pt}`], obrazek: obrazekKruhu(z.dano, X, z.hledam) };
    }
    case 'cast': {
      const X = prectiK(z.x, z.jednotka);
      const res = castKruhuPostup(z.dil, z.dano, X, z.hledam, vol);
      const lab = `${z.dano} = ${textL(X.x, X.j)}`;
      return {
        r: res,
        titulek: [`${z.hledam === 'S' ? 'obsah' : 'obvod'}: ${CAST_NAZEV[z.dil]}, `, `${res.zadaniTex}${pt}`],
        obrazek: { druh: z.dil === 2 ? 'pulkruh' : 'ctvrtkruh', r: z.dano === 'r' ? lab : undefined, d: z.dano === 'd' ? lab : undefined, S: z.hledam === 'S' ? 'S = ?' : undefined, o: z.hledam === 'o' ? 'o = ?' : undefined },
      };
    }
    case 'mezikruzi': {
      const R1 = prectiK(z.R, z.jednotka);
      const r1 = prectiK(z.r, z.jednotka);
      const res = mezikruziPostup(R1, r1, !!z.prumery, vol);
      const [a, b] = [num(R1.x) * (R1.j ? num(R1.j.f) : 1), num(r1.x) * (r1.j ? num(r1.j.f) : 1)];
      return {
        r: res,
        titulek: ['obsah mezikruží, když ', `${res.zadaniTex}${pt}`],
        obrazek: { druh: 'mezikruzi', R: `${z.prumery ? 'D' : 'R'} = ${textL(R1.x, R1.j)}`, r: `${z.prumery ? 'd' : 'r'} = ${textL(r1.x, r1.j)}`, pomer: a > 0 ? Math.min(Math.max(b / a, 0.15), 0.85) : 0.5, S: 'S = ?' },
      };
    }
    case 'kolo': {
      const X = prectiK(z.x, z.jednotka);
      const lab = `${z.dano} = ${textL(X.x, X.j)}`;
      if (z.otacky?.trim()) {
        const n = prectiK(z.otacky, undefined).x;
        if (n.j !== 1n) throw new ChybaK('Počet otáček napiš jako celé číslo.');
        const res = koloPostup(z.dano, X, { otacky: n }, vol);
        return { r: res, titulek: ['dráha kola, když ', `${res.zadaniTex}${pt}`], obrazek: { druh: 'kolo', [z.dano]: lab } };
      }
      if (!z.draha?.trim()) throw new ChybaK('Vyplň dráhu, nebo počet otáček.');
      const res = koloPostup(z.dano, X, { draha: prectiK(z.draha, z.jednotka) }, vol);
      return { r: res, titulek: ['počet otáček kola, když ', `${res.zadaniTex}${pt}`], obrazek: { druh: 'kolo', [z.dano]: lab } };
    }
  }
}

const num = (x: R) => Number(x.c) / Number(x.j);

// ---------------------------------------------------------------------------
// Čísla pro interaktivní model

/** Pro texty: výsledek kπ s daným π, zaokrouhlený na mist míst, jako text. */
export function textPi(k: R, p: Pi = '3,14', mist = 2): string {
  const v = kratR(k, piInfo(p).x);
  return textR(maMist(v, mist) && p !== 'kalkulacka' ? v : zaokrouhli(v, mist));
}
