// Finanční matematika (téma 2.48): úrok a jednoduché úročení (úrok, jistina, sazba, doba, počet dní,
// daň z úroku), složené úročení po letech, úvěr (zaplaceno celkem, přeplatek, úrok z klesajícího
// dluhu, porovnání nabídek), inflace (růst cen, kupní síla, vklad proti inflaci), směna peněz
// (nákup a prodej, poplatek, směna tam a zpět). Počítá se přesně (zlomky v BigInt), peníze se
// zaokrouhlují na haléře (centy).
//
// Ověřeno ze zdrojů:
//   - ČT edu, pracovní listy Finanční gramotnost (K. Dreslerová): ú = j · i · t, s daní krát 0,85,
//     měsíc 30 dní, rok 360 dní, den uzavření smlouvy se počítá, den splacení ne; příklady
//     300 000 Kč na 3,2 % → 8 160 Kč po zdanění, 750 000 Kč na 8,9 % a 182 dní → 33 746 Kč,
//     3 750 Kč z 250 000 Kč za 90 dní → 6 %, 435 200 Kč po roce s 8,8 % → 400 000 Kč,
//     složené úročení 300 000 Kč na 5 let → 343 081 Kč po zdanění;
//   - 1. ZŠ Lovosice, Finanční matematika pro 9. ročník: jistina, dlužník, věřitel, úrokovací doba;
//     počet dní 30 · (m₂ − m₁) + (d₂ − d₁); 12 000 Kč na 13 % a 6 měsíců → 780 Kč, 14. 3. až 25. 8. →
//     161 dní, 20 000 Kč na 14 % → 1 252,22 Kč, 445 000 Kč po 270 dnech s 15 % → 400 000 Kč,
//     12 000 Kč složeně na 5 % → 12 600, 13 230, 13 891,50 Kč;
//   - ZŠ Mečholupy, Matematika 9: 7 191 Kč z 84 600 Kč → 8,5 %, 2 450 Kč při 7 % → 35 000 Kč,
//     240 000 Kč na 11 % a 7 měsíců → 15 400 Kč;
//   - O. Odvárko, J. Robová, Matematika a budování finanční gramotnosti (MFF UK 2012): valuty a devizy,
//     500 EUR po 26,40 Kč s poplatkem 1 % → 13 332 Kč, za 12 000 Kč s poplatkem 1,5 % v ceně a kurzem
//     26,27 → 450 EUR, nákup 500 EUR (25,76 a 1 %) a prodej zpět (24,97 a 2 %) → ztráta 774 Kč;
//   - K. Jelenová, Sbírka úloh z finanční matematiky (MFF UK): jednoduché úročení „úrok pouze
//     z jistiny“, složené úročení, standard 30/360;
//   - ČNB: inflace oslabuje kupní sílu peněz („za stejnou částku si jich může koupit méně“), inflační
//     cíl 2 %, reálná sazba přibližně nominální sazba minus inflace, RPSN zahrnuje i poplatky;
//     Desatero pro klienta směnárny: nákup a prodej se uvádějí z pozice směnárny;
//   - ČSÚ, průměrná roční míra inflace 2015 až 2025; ECB: 1 000 EUR na 2,5 % → 1 025 EUR, zboží
//     s inflací 3 % → 1 030 EUR;
//   - MF ČR, Standard finanční gramotnosti 2017 (2. stupeň): vliv inflace na hodnotu peněz, jednoduché
//     úročení a princip složeného, poplatky a cena finančního produktu, porovnání nabídek úvěrů.

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import type { DiagramZadani } from './grafy.ts';
import { delR, kratR, minusR, mocR, plusR, porovnejR, prectiCislo, r, rovnaR, rozvoj, texR, texZlomek, textR, type R } from './mocniny-deseti.ts';
import { zaokrouhli } from './jednotky.ts';
import { prectiUdajUm, tvar } from './umernost.ts';
import { procentaZVstupu, texP, textP } from './procenta.ts';

export class ChybaFin extends Error {}

/** Přibližná šířka LaTeXu ve znacích (zlomek je široký jako delší z čitatele a jmenovatele). */
const sirka = (t: string) =>
  t
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_c, a: string, b: string) => (a.length > b.length ? a : b))
    .replace(/\\%/g, '%%')
    .replace(/\\cdot/g, '·')
    .replace(/\\doteq/g, '=')
    .replace(/\\[a-z]+|\\,|[{} ]/g, '').length;
/** nejdelší výpočet, který se v postupu vejde na šířku telefonu 320 px */
const SIRKA_RADKU = 18;
/** Dlouhou rovnost zalomí před každým = nebo ≐. */
const radek = (t: string) => (sirka(t) <= SIRKA_RADKU ? t : `\\begin{aligned} &${t.replace(/ (=|\\doteq) /g, ' \\\\ &$1 ')} \\end{aligned}`);

/** Krok postupu; výpočty oddělené \qquad dá pod sebe a dlouhé zalomí, aby se vešly na telefon. */
export const k = (popis: string, latex?: string): Krok => {
  if (!latex) return { popis };
  const radky = latex.split(' \\qquad ').map(radek);
  return { popis, latex: radky.length === 1 ? radky[0] : `\\begin{gathered} ${radky.join(' \\\\ ')} \\end{gathered}` };
};

// ---------------------------------------------------------------------------
// Peníze a doba

const STO = r(100);
const NULA = r(0);
/** daň z úroku u vkladů (srážková daň 15 %) */
export const DAN = r(15);

/** Zaokrouhlení na haléře (centy). */
export const halere = (x: R) => zaokrouhli(x, 2);
const naHalere = (x: R) => rovnaR(x, halere(x));
/** jedno desetinné místo u peněz doplní nulou: 13 891,50 */
const nula = (x: R) => (rozvoj(x)?.des.length === 1 ? '0' : '');
export const texKc = (x: R, m = 'Kč') => `${texR(x)}${nula(x)}\\ \\text{${m}}`;
/** peníze do věty: číslo se nesmí na konci řádku rozdělit */
export const textKc = (x: R, m = 'Kč') => `${textR(x).replace(/ /g, '\u00a0')}${nula(x)}\u00a0${m}`;
const texH = (x: R) => `${texR(halere(x))}${nula(halere(x))}`;
const textH = (x: R) => `${textR(halere(x))}${nula(halere(x))}`;
/** peníze do tabulky: číslo se nesmí v buňce rozdělit */
const textT = (x: R) => textH(x).replace(/ /g, '\u00a0');
const znak = (x: R) => (naHalere(x) ? '=' : '\\doteq');
/** „= 780“, nebo „≐ 1 252,22“ */
const rov = (x: R) => `${znak(x)} ${texH(x)}`;
const konecne = (x: R) => rozvoj(x) !== null;
/** Číslo do dalšího výpočtu přesně: desetinné, nebo zlomek. */
const texC = (x: R) => (konecne(x) ? texR(x) : texZlomek(x));
const texV = (x: R) => (konecne(x) ? `= ${texR(x)}` : `= ${texZlomek(x)}`);

export type DobaJ = 'rok' | 'mesic' | 'den';
export interface Doba {
  x: R;
  j: DobaJ;
}
const TVARY: Record<DobaJ, readonly string[]> = {
  rok: ['rok', 'roky', 'let', 'roku'],
  mesic: ['měsíc', 'měsíce', 'měsíců', 'měsíce'],
  den: ['den', 'dny', 'dní', 'dne'],
};
/** Kolik takových dob má jeden rok (bankovní rok 360 dní). */
const DO_ROKU: Record<DobaJ, number> = { rok: 1, mesic: 12, den: 360 };
export const slovoDoby = (d: Doba) => tvar(d.x, TVARY[d.j]);
export const textDoby = (d: Doba) => `${textR(d.x)}\u00a0${slovoDoby(d)}`;
export const texDoby = (d: Doba) => `${texR(d.x)}\\ \\text{${slovoDoby(d)}}`;
export const naRoky = (d: Doba) => delR(d.x, r(DO_ROKU[d.j]));

/** Doba ze zápisu „6 měsíců“, „161 dní“, „5 let“, „1 rok“. */
export function prectiDobu(vstup: string): Doba | null {
  const u = prectiUdajUm(vstup);
  if (!u?.t || u.x.c <= 0n) return null;
  const t = u.t.toLowerCase();
  const j: DobaJ | null = /^(rok|roky|roku|roků|let|r)$/.test(t) ? 'rok' : /^(měs|mes)/.test(t) ? 'mesic' : /^(den|dny|dní|dni|dnů|dnu|d)$/.test(t) ? 'den' : null;
  return j && { x: u.x, j };
}

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniFin extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek zaokrouhlený (peníze na haléře, ostatní na setiny) */
  vysl: R;
  /** výsledek před zaokrouhlením */
  cele: R;
  /** výsledek s jednotkou v LaTeXu, jak končí závěr */
  tex: string;
  /** jednotka výsledku: Kč, EUR, %, dní … */
  jednotka: string;
}

function kladne(x: R, co: string) {
  if (x.c <= 0n) throw new ChybaFin(`${co} musí být kladné číslo.`);
}

/** Závěr s penězi: „u = 780 Kč“, „u ≐ 1 252,22 Kč“. */
const penize = (p: string, x: R, m: string) => ({ zaverTex: `${p} ${znak(x)} ${texKc(halere(x), m)}`, vysl: halere(x), cele: x, tex: texKc(halere(x), m), jednotka: m });
/** Závěr s procenty. */
const vProcentech = (p: string, x: R) => {
  const z = zaokrouhli(x, 2);
  return { zaverTex: `${p} ${rovnaR(z, x) ? '=' : '\\doteq'} ${texP(z)}`, vysl: z, cele: x, tex: texP(z), jednotka: '%' };
};

/** Krok „úrok za jeden rok“: procentová část z jistiny. */
const rokKrok = (j: R, p: R, m: string, uvod = '') => k(`${uvod}Úrok za jeden celý rok je ${textP(p)} z ${textKc(j, m)}. Zapiš procenta desetinným číslem, ${textP(p)} je ${textR(delR(p, STO))}:`, `${texR(j)} \\cdot ${texR(delR(p, STO))} = ${texR(delR(kratR(j, p), STO))}`);

/** Jaká část roku: „6 měsíců je 6/12 roku“. */
const castRoku = (d: Doba) => (d.j === 'mesic' ? `Rok má 12 měsíců, a tak ${textDoby(d)} je $\\frac{${texR(d.x)}}{12}$ roku.` : `V bankovním počítání má rok 360 dní, a tak ${textDoby(d)} je $\\frac{${texR(d.x)}}{360}$ roku.`);
const texT = (d: Doba) => (d.j === 'rok' ? texR(d.x) : `\\frac{${texR(d.x)}}{${DO_ROKU[d.j]}}`);

export interface ZadaniUrok {
  j: R;
  p: R;
  doba: Doba;
  /** strhnout daň z úroku 15 % */
  dan?: boolean;
  /** úrok (po zdanění, když se strhává daň), nebo jistina i s úrokem */
  ptam?: 'urok' | 'celkem';
  mena?: string;
  /** úvěr: kolik dlužník vrátí; vklad: kolik bude na účtu */
  uver?: boolean;
}

/** Jednoduché úročení: úrok z jistiny j při roční sazbě p % za danou dobu. */
export function urokPostup(z: ZadaniUrok): ReseniFin {
  const { j, p, doba, mena: m = 'Kč' } = z;
  kladne(j, 'Jistina');
  kladne(p, 'Úroková sazba');
  kladne(doba.x, 'Doba');
  const rok = delR(kratR(j, p), STO);
  const t = naRoky(doba);
  const u = kratR(rok, t);
  const jedenRok = rovnaR(t, r(1)) && doba.j === 'rok';
  const zadaniTex = `j = ${texKc(j, m)} \\qquad p = ${texP(p)} \\qquad t = ${texDoby(doba)}`;
  const kroky: Krok[] = [rokKrok(j, p, m, `Jistina (${z.uver ? 'půjčená' : 'vložená'} částka) je ${textKc(j, m)} a sazba je roční. `)];
  if (!jedenRok) {
    if (doba.j === 'rok') kroky.push(k(`Při jednoduchém úročení je úrok každý rok stejný. Vynásob ho počtem let:`, `${texR(rok)} \\cdot ${texR(doba.x)} ${rov(u)}`));
    else kroky.push(k(`${castRoku(doba)} Stejnou část vezmi z ročního úroku:`, `${texR(rok)} \\cdot ${texT(doba)} ${rov(u)}`));
    kroky.push(k('Totéž najednou podle vzorce $u = j \\cdot \\frac{p}{100} \\cdot t$, kde $t$ je doba v rocích:', `${texR(j)} \\cdot ${texR(delR(p, STO))} \\cdot ${texT(doba)} ${rov(u)}`));
    if (doba.j !== 'rok') {
      const vs = porovnejR(t, r(1));
      kroky.push(k(vs < 0 ? `Dává to smysl? Doba je kratší než rok, a tak musí být úrok menší než ten roční: ${textH(u)} < ${textR(rok)} ✓` : vs > 0 ? `Dává to smysl? Doba je delší než rok, a tak musí být úrok větší než ten roční: ${textH(u)} > ${textR(rok)} ✓` : `Je to právě celý rok, a tak vyšel roční úrok ✓`));
    }
  }
  let uu = u;
  let konec = u;
  let presne = naHalere(u);
  if (z.dan) {
    uu = halere(u);
    const d = delR(kratR(uu, DAN), STO);
    const cisty = minusR(uu, halere(d));
    konec = cisty;
    presne &&= naHalere(d);
    kroky.push(k('Z úroku na účtu strhne banka daň 15 %. Daň se počítá jen z úroku, ne z celého vkladu:', `${texH(uu)} \\cdot 0{,}15 ${rov(d)}`));
    kroky.push(k('Čistý úrok, který ti banka připíše, je zbytek:', `${texH(uu)} - ${texH(d)} = ${texH(cisty)}`));
    const jinak = delR(kratR(uu, r(85)), STO);
    if (rovnaR(jinak, cisty)) kroky.push(k('Jinak: po dani 15 % ti zůstane 85 % úroku.', `${texH(uu)} \\cdot 0{,}85 = ${texH(cisty)}`));
  }
  if (z.ptam === 'celkem') {
    const zu = halere(konec);
    const c = plusR(j, zu);
    kroky.push(k(`${z.uver ? 'Dlužník vrátí půjčenou částku i úrok' : `Na účtu bude vklad i ${z.dan ? 'čistý ' : ''}úrok`}:`, `${texR(j)} + ${texH(zu)} = ${texH(c)}`));
    // zaokrouhlený úrok dá zaokrouhlený součet
    return { zadaniTex, kroky, ...penize('c', c, m), cele: plusR(j, konec), zaverTex: `c ${presne ? '=' : '\\doteq'} ${texKc(c, m)}` };
  }
  return { zadaniTex, kroky, ...penize('u', konec, m), zaverTex: `${z.dan ? 'č' : 'u'} ${presne ? '=' : '\\doteq'} ${texKc(halere(konec), m)}` };
}

/** Jistina: z úroku, nebo z celkové částky i s úrokem. */
export function jistinaPostup(z: { p: R; doba: Doba; urok?: R; celkem?: R; mena?: string }): ReseniFin {
  const { p, doba, mena: m = 'Kč' } = z;
  kladne(p, 'Úroková sazba');
  kladne(doba.x, 'Doba');
  const t = naRoky(doba);
  const jeRok = doba.j === 'rok' && rovnaR(doba.x, r(1));
  if (z.urok) {
    kladne(z.urok, 'Úrok');
    const rok = delR(z.urok, t);
    const j = delR(kratR(rok, STO), p);
    const kroky: Krok[] = [];
    if (!jeRok)
      kroky.push(
        k(
          `Úrok ${textKc(z.urok, m)} je za ${textDoby(doba)}. Sazba je roční, a proto nejdřív zjisti úrok za celý rok: ${doba.j === 'rok' ? `vyděl počtem let.` : `vyděl ${textR(doba.x)} (to je úrok za jeden ${doba.j === 'mesic' ? 'měsíc' : 'den'}) a vynásob ${DO_ROKU[doba.j]}.`}`,
          `${texR(z.urok)} : ${texR(doba.x)}${doba.j === 'rok' ? '' : ` \\cdot ${DO_ROKU[doba.j]}`} ${texV(rok)}`,
        ),
      );
    const jedno = delR(rok, p);
    kroky.push(k(`Roční úrok je ${textP(p)} jistiny. Kolik je 1 %? Vyděl počtem procent:`, `${texC(rok)} : ${texR(p)} ${texV(jedno)}`));
    kroky.push(k('Jistina je 100 %, tedy stokrát víc:', `${texC(jedno)} \\cdot 100 ${rov(j)}`));
    if (naHalere(j)) kroky.push(k(`Zkouška: úrok z ${textKc(j, m)} při ${textP(p)} za ${textDoby(doba)}.`, `${texR(j)} \\cdot ${texR(delR(p, STO))}${jeRok ? '' : ` \\cdot ${texT(doba)}`} = ${texR(z.urok)}`));
    return { zadaniTex: `u = ${texKc(z.urok, m)} \\qquad p = ${texP(p)} \\qquad t = ${texDoby(doba)}`, kroky, ...penize('j', j, m) };
  }
  if (!z.celkem) throw new ChybaFin('Zadej úrok, nebo celkovou částku i s úrokem.');
  kladne(z.celkem, 'Celková částka');
  const P = kratR(p, t);
  const q = plusR(STO, P);
  const jedno = delR(z.celkem, q);
  const j = kratR(jedno, STO);
  const kroky: Krok[] = [];
  if (!jeRok) kroky.push(k(`Sazba ${textP(p)} je za rok. ${doba.j === 'rok' ? 'Vynásob ji počtem let:' : `${castRoku(doba)} Kolik procent jistiny je úrok za tuhle dobu?`}`, `${texR(p)} \\cdot ${texT(doba)} ${texV(P)}`));
  kroky.push(k(`Jistina je 100 %. Úrok k ní přidá ${konecne(P) ? textP(P) : `$${texZlomek(P)}\\,\\%$`}, a tak je celková částka:`, `100\\,\\% + ${texC(P)}\\,\\% = ${texC(q)}\\,\\%`));
  kroky.push(k(`Těch ${konecne(q) ? textP(q) : `$${texZlomek(q)}\\,\\%$`} je ${textKc(z.celkem, m)}. Kolik je 1 % a kolik 100 %?`, `${texR(z.celkem)} : ${texC(q)} ${texV(jedno)} \\qquad ${texC(jedno)} \\cdot 100 ${rov(j)}`));
  kroky.push(k(`Pozor: nepočítej procenta z ${textKc(z.celkem, m)}. Úrok se počítal z jistiny, a tu teprve hledáš.`));
  if (naHalere(j)) kroky.push(k(`Zkouška: k ${textKc(j, m)} přičti úrok.`, `${texR(j)} \\cdot ${texR(delR(p, STO))}${jeRok ? '' : ` \\cdot ${texT(doba)}`} = ${texR(minusR(z.celkem, j))} \\qquad ${texR(j)} + ${texR(minusR(z.celkem, j))} = ${texR(z.celkem)}`));
  return { zadaniTex: `c = ${texKc(z.celkem, m)} \\qquad p = ${texP(p)} \\qquad t = ${texDoby(doba)}`, kroky, ...penize('j', j, m) };
}

/** Roční úroková sazba z jistiny, úroku a doby. */
export function sazbaPostup(j: R, u: R, doba: Doba, m = 'Kč'): ReseniFin {
  kladne(j, 'Jistina');
  kladne(u, 'Úrok');
  kladne(doba.x, 'Doba');
  const rok = delR(u, naRoky(doba));
  const p = delR(kratR(rok, STO), j);
  const kroky: Krok[] = [];
  if (!(doba.j === 'rok' && rovnaR(doba.x, r(1))))
    kroky.push(
      k(
        `Úroková sazba je roční. Úrok ${textKc(u, m)} je ale za ${textDoby(doba)}, a tak nejdřív zjisti úrok za celý rok${doba.j === 'rok' ? ':' : `. Vyděl ${textR(doba.x)} a vynásob ${DO_ROKU[doba.j]}:`}`,
        `${texR(u)} : ${texR(doba.x)}${doba.j === 'rok' ? '' : ` \\cdot ${DO_ROKU[doba.j]}`} ${texV(rok)}`,
      ),
    );
  const pod = delR(rok, j);
  kroky.push(
    k(
      `Kolik procent je roční úrok z jistiny ${textKc(j, m)}? Vyděl a převeď na setiny:`,
      rovnaR(p, zaokrouhli(p, 2)) ? `${texC(rok)} : ${texR(j)} = ${texR(pod)} = ${texP(p)}` : `${texC(rok)} : ${texR(j)} \\doteq ${texR(zaokrouhli(pod, 4))} \\doteq ${texP(zaokrouhli(p, 2))}`,
    ),
  );
  if (rovnaR(p, zaokrouhli(p, 2))) kroky.push(k('Zkouška: dosaď sazbu a spočítej úrok.', `${texR(j)} \\cdot ${texR(delR(p, STO))}${doba.j === 'rok' && rovnaR(doba.x, r(1)) ? '' : ` \\cdot ${texT(doba)}`} = ${texR(u)}`));
  return { zadaniTex: `j = ${texKc(j, m)} \\qquad u = ${texKc(u, m)} \\qquad t = ${texDoby(doba)}`, kroky, ...vProcentech('p', p) };
}

/** Za jak dlouho naroste z jistiny daný úrok (v rocích, měsících nebo dnech). */
export function dobaPostup(j: R, p: R, u: R, v: DobaJ, m = 'Kč'): ReseniFin {
  kladne(j, 'Jistina');
  kladne(p, 'Úroková sazba');
  kladne(u, 'Úrok');
  const rok = delR(kratR(j, p), STO);
  const roky = delR(u, rok);
  const x = kratR(roky, r(DO_ROKU[v]));
  const z = zaokrouhli(x, 2);
  const kroky: Krok[] = [rokKrok(j, p, m)];
  if (v === 'rok') kroky.push(k(`Kolikrát se roční úrok vejde do ${textKc(u, m)}? Tolik let to trvá:`, `${texR(u)} : ${texR(rok)} ${konecne(x) ? '=' : '\\doteq'} ${texR(konecne(x) ? x : z)}`));
  else {
    const cast = delR(rok, r(DO_ROKU[v]));
    const mn = v === 'mesic' ? 'měsíc' : 'den';
    if (naHalere(cast)) {
      kroky.push(k(`Kolik je úrok za jeden ${mn}? Vyděl roční úrok ${v === 'mesic' ? 'dvanácti' : 'číslem 360'}:`, `${texR(rok)} : ${DO_ROKU[v]} = ${texR(cast)}`));
      kroky.push(k(`Kolikrát se vejde do ${textKc(u, m)}? Tolik ${v === 'mesic' ? 'měsíců' : 'dní'} to trvá:`, `${texR(u)} : ${texR(cast)} ${rovnaR(x, z) ? '=' : '\\doteq'} ${texR(z)}`));
    } else {
      kroky.push(k(`Jakou část ročního úroku tvoří ${textKc(u, m)}? Stejnou část roku to trvá. Rok má ${DO_ROKU[v]} ${v === 'mesic' ? 'měsíců' : 'dní'}:`, `\\frac{${texR(u)}}{${texR(rok)}} \\cdot ${DO_ROKU[v]} ${rovnaR(x, z) ? '=' : '\\doteq'} ${texR(z)}`));
    }
  }
  const d: Doba = { x: z, j: v };
  if (rovnaR(x, z)) kroky.push(k('Zkouška: spočítej úrok za tuhle dobu.', `${texR(j)} \\cdot ${texR(delR(p, STO))} \\cdot ${texT(d)} = ${texR(u)}`));
  return { zadaniTex: `j = ${texKc(j, m)} \\qquad p = ${texP(p)} \\qquad u = ${texKc(u, m)}`, kroky, zaverTex: `t ${rovnaR(x, z) ? '=' : '\\doteq'} ${texDoby(d)}`, vysl: z, cele: x, tex: texDoby(d), jednotka: slovoDoby(d) };
}

// ---------------------------------------------------------------------------
// Počet dní

export interface Datum {
  d: number;
  m: number;
}
const DNI_V_MESICI = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
export const textData = (x: Datum) => `${x.d}.\u00a0${x.m}.`;

/** Datum ze zápisu „14. 3.“. */
export function prectiDatum(vstup: string): Datum | null {
  const m = vstup.trim().match(/^(\d{1,2})\s*\.\s*(\d{1,2})\s*\.?$/);
  if (!m) return null;
  const [d, mm] = [Number(m[1]), Number(m[2])];
  return mm >= 1 && mm <= 12 && d >= 1 && d <= DNI_V_MESICI[mm - 1] ? { d, m: mm } : null;
}

/** Počet dní mezi dvěma daty jednoho roku, každý měsíc má 30 dní (standard 30/360). */
export function dnyPostup(od: Datum, doo: Datum): ReseniFin {
  const [a, b] = [Math.min(od.d, 30), Math.min(doo.d, 30)];
  const dm = doo.m - od.m;
  const n = 30 * dm + (b - a);
  if (n <= 0) throw new ChybaFin('Druhé datum musí být později než první a ve stejném roce.');
  const kroky: Krok[] = [];
  if (od.d === 31 || doo.d === 31) kroky.push(k('V bankovním počítání má každý měsíc 30 dní, a tak 31. den ber jako třicátý.'));
  if (dm > 0) kroky.push(k(`Každý měsíc počítej jako 30 dní. Od ${textData({ d: a, m: od.m })} do ${textData({ d: a, m: doo.m })} je ${dm} ${tvar(r(dm), ['celý měsíc', 'celé měsíce', 'celých měsíců'])}:`, dm === 1 ? '1 \\cdot 30 = 30' : `${dm} \\cdot 30 = ${30 * dm}`));
  if (b > a) kroky.push(k(`Od ${textData({ d: a, m: doo.m })} do ${textData({ d: b, m: doo.m })} zbývá:`, `${b} - ${a} = ${b - a}${dm > 0 ? ` \\qquad ${30 * dm} + ${b - a} = ${n}` : ''}`));
  else if (b < a) kroky.push(k(`Doba ale skončila už ${textData({ d: b, m: doo.m })}, tedy o ${a - b} ${tvar(r(a - b), ['den', 'dny', 'dní'])} dřív. Ty odečti:`, `${a} - ${b} = ${a - b} \\qquad ${30 * dm} - ${a - b} = ${n}`));
  kroky.push(k('První den (kdy se peníze uložily nebo půjčily) se počítá, poslední den už ne. Přesně to odečtení dat dělá, nic nepřičítej.'));
  const x = r(n);
  const d: Doba = { x, j: 'den' };
  return { zadaniTex: `\\text{od ${od.d}. ${od.m}. do ${doo.d}. ${doo.m}.}`, kroky, zaverTex: `t = ${texDoby(d)}`, vysl: x, cele: x, tex: texDoby(d), jednotka: slovoDoby(d) };
}

// ---------------------------------------------------------------------------
// Složené úročení

export interface RokSlozene {
  zacatek: R;
  urok: R;
  konec: R;
}
/** Vklad po letech: úrok (případně po zdanění) se každý rok připíše a zaokrouhlí na haléře. */
export function slozeneRoky(j: R, p: R, n: number, dan = false): RokSlozene[] {
  const out: RokSlozene[] = [];
  let x = j;
  for (let i = 0; i < n; i++) {
    const hruby = halere(delR(kratR(x, p), STO));
    const urok = dan ? minusR(hruby, halere(delR(kratR(hruby, DAN), STO))) : hruby;
    out.push({ zacatek: x, urok, konec: plusR(x, urok) });
    x = plusR(x, urok);
  }
  return out;
}

/** Složené úročení po celých letech a srovnání s jednoduchým. */
export function slozenePostup(j: R, p: R, n: number, v: { ptam?: 'celkem' | 'urok' | 'rozdil'; mena?: string } = {}): ReseniFin {
  const m = v.mena ?? 'Kč';
  kladne(j, 'Jistina');
  kladne(p, 'Úroková sazba');
  if (!Number.isInteger(n) || n < 2 || n > 30) throw new ChybaFin('Počet let musí být celé číslo od 2 do 30.');
  const i = delR(p, STO);
  const roky = slozeneRoky(j, p, n);
  const konec = roky[n - 1].konec;
  const urok = minusR(konec, j);
  const zadaniTex = `j = ${texKc(j, m)} \\qquad p = ${texP(p)} \\qquad t = ${texDoby({ x: r(n), j: 'rok' })}`;
  const kroky: Krok[] = [
    { ...k(`Při složeném úročení banka úrok na konci roku připíše k vkladu a další rok se úročí i on. Každý rok tedy počítej ${textP(p)} z nové částky, třeba v prvním roce $${texR(j)} \\cdot ${texR(i)} ${rov(kratR(j, i))}$:`), diagram: tabulkaSlozene(roky, m) },
  ];
  const presne = kratR(j, mocR(plusR(r(1), i), n));
  if (rovnaR(halere(presne), konec)) kroky.push(k(`Jinak: po roce je na účtu ${textP(plusR(STO, p))} předchozí částky, tedy ${textR(plusR(r(1), i))}krát víc. Za ${textDoby({ x: r(n), j: 'rok' })} násobíš ${n}krát:`, `${texR(j)} \\cdot ${texR(plusR(r(1), i))}^{${n}} ${rov(presne)}`));
  if (v.ptam === 'urok' || v.ptam === 'rozdil') kroky.push(k('Celkový úrok je to, co na účtu přibylo:', `${texH(konec)} - ${texR(j)} = ${texH(urok)}`));
  const jednoduchy = kratR(kratR(j, i), r(n));
  if (v.ptam === 'rozdil') {
    if (!naHalere(jednoduchy)) throw new ChybaFin('Úrok nevychází na celé haléře. Zvol jinou jistinu.');
    const roz = minusR(urok, jednoduchy);
    kroky.push(k('Při jednoduchém úročení by byl úrok každý rok stejný, jen z původního vkladu:', `${texR(j)} \\cdot ${texR(i)} \\cdot ${n} = ${texH(jednoduchy)}`));
    kroky.push(k('Rozdíl jsou úroky z úroků:', `${texH(urok)} - ${texH(jednoduchy)} = ${texH(roz)}`));
    return { zadaniTex, kroky, ...penize('r', roz, m) };
  }
  if (naHalere(jednoduchy)) kroky.push(k('Pro srovnání jednoduché úročení, kde se úročí pořád jen původní vklad:', `${texR(j)} + ${n} \\cdot ${texR(kratR(j, i))} = ${texH(plusR(j, jednoduchy))}`));
  return { zadaniTex, kroky, ...(v.ptam === 'urok' ? penize('u', urok, m) : penize('c', konec, m)) };
}
const tabulkaSlozene = (roky: RokSlozene[], m: string): DiagramZadani => ({
  druh: 'tabulka',
  hlavicka: ['Konec roku', `Úrok (${m})`, `Na účtu (${m})`],
  radky: [['vklad', '–', textT(roky[0].zacatek)], ...roky.map((x, i) => [`${i + 1}.`, textT(x.urok), textT(x.konec)])],
  zvyraznitBunky: [[roky.length, 2]],
});

// ---------------------------------------------------------------------------
// Úvěr

export interface Uver {
  /** kolik si dlužník půjčil */
  pujceno: R;
  /** splátka a počet splátek */
  splatka: R;
  pocet: number;
  /** jednorázový poplatek za vyřízení */
  poplatek?: R;
  /** měsíční poplatek za vedení úvěru */
  mesicne?: R;
}
export function uverCelkem(z: Uver): R {
  return plusR(kratR(plusR(z.splatka, z.mesicne ?? NULA), r(z.pocet)), z.poplatek ?? NULA);
}
const splatek = (n: number) => `${n}\u00a0${tvar(r(n), ['splátka', 'splátky', 'splátek'])}`;

/** Kolik dlužník za úvěr zaplatí celkem, jaký je přeplatek a kolik procent půjčené částky to je. */
export function uverPostup(z: Uver, ptam: 'celkem' | 'preplatek' | 'procenta' = 'preplatek', m = 'Kč'): ReseniFin {
  kladne(z.pujceno, 'Půjčená částka');
  kladne(z.splatka, 'Splátka');
  if (!Number.isInteger(z.pocet) || z.pocet < 1 || z.pocet > 480) throw new ChybaFin('Počet splátek musí být celé číslo od 1 do 480.');
  const celkem = uverCelkem(z);
  const bez = kratR(z.splatka, r(z.pocet));
  const kroky: Krok[] = [];
  if (z.mesicne?.c) {
    const s = plusR(z.splatka, z.mesicne);
    kroky.push(k('Každý měsíc platíš splátku i poplatek za vedení úvěru:', `${texR(z.splatka)} + ${texR(z.mesicne)} = ${texR(s)}`));
    kroky.push(k(`Počet splátek je ${z.pocet}. Na splátkách a měsíčních poplatcích zaplatíš:`, `${texR(s)} \\cdot ${z.pocet} = ${texR(kratR(s, r(z.pocet)))}`));
  } else kroky.push(k(`Počet splátek je ${z.pocet}. Na splátkách zaplatíš:`, `${texR(z.splatka)} \\cdot ${z.pocet} = ${texR(bez)}`));
  const pred = minusR(celkem, z.poplatek ?? NULA);
  if (z.poplatek?.c) kroky.push(k('Přičti poplatek za vyřízení. I to jsou peníze, které tě úvěr stojí:', `${texR(pred)} + ${texR(z.poplatek)} = ${texR(celkem)}`));
  const zadaniTex = '';
  if (ptam === 'celkem') return { zadaniTex, kroky, ...penize('c', celkem, m) };
  const pr = minusR(celkem, z.pujceno);
  if (pr.c < 0n) throw new ChybaFin('Na splátkách by dlužník vrátil méně, než si půjčil. Zkontroluj splátku a počet splátek.');
  kroky.push(k(`Přeplatek je to, co zaplatíš navíc proti půjčeným ${textKc(z.pujceno, m)}:`, `${texR(celkem)} - ${texR(z.pujceno)} = ${texR(pr)}`));
  if (ptam === 'preplatek') return { zadaniTex, kroky, ...penize('n', pr, m) };
  const p = delR(kratR(pr, STO), z.pujceno);
  const z2 = zaokrouhli(p, 2);
  kroky.push(k('Kolik procent půjčené částky to je? Základ je půjčená částka:', rovnaR(p, z2) ? `\\frac{${texR(pr)}}{${texR(z.pujceno)}} = ${texR(delR(pr, z.pujceno))} = ${texP(p)}` : `\\frac{${texR(pr)}}{${texR(z.pujceno)}} \\doteq ${texR(zaokrouhli(delR(pr, z.pujceno), 4))} \\doteq ${texP(z2)}`));
  return { zadaniTex, kroky, ...vProcentech('p', p) };
}

export interface MesicUveru {
  dluh: R;
  urok: R;
  umor: R;
  zbyva: R;
}
/** Splácení po měsících: úrok se počítá z dluhu, který ještě zbývá. */
export function splaceni(dluh: R, p: R, splatka: R, n: number): MesicUveru[] {
  const out: MesicUveru[] = [];
  let x = dluh;
  for (let i = 0; i < n && x.c > 0n; i++) {
    const urok = halere(delR(kratR(x, p), r(1200)));
    let umor = minusR(splatka, urok);
    if (umor.c <= 0n) throw new ChybaFin('Splátka nestačí ani na úrok, dluh by se nikdy nesplatil. Zvol vyšší splátku.');
    if (porovnejR(umor, x) > 0) umor = x;
    out.push({ dluh: x, urok, umor, zbyva: minusR(x, umor) });
    x = minusR(x, umor);
  }
  return out;
}

/** Jak se splátka dělí na úrok a na dluh v prvních n měsících; výsledek je dluh, který zbývá. */
export function splaceniPostup(dluh: R, p: R, splatka: R, n: number, ptam: 'zbyva' | 'urok' = 'zbyva', m = 'Kč'): ReseniFin {
  kladne(dluh, 'Dluh');
  kladne(p, 'Úroková sazba');
  kladne(splatka, 'Splátka');
  if (!Number.isInteger(n) || n < 1 || n > 12) throw new ChybaFin('Zadej 1 až 12 měsíců.');
  const mes = splaceni(dluh, p, splatka, n);
  const a = mes[0];
  const rok = delR(kratR(dluh, p), STO);
  const presny = delR(rok, r(12));
  const kroky: Krok[] = [
    k(`Úrok za první měsíc je dvanáctina ročního úroku z dluhu ${textKc(dluh, m)}:`, `${texR(dluh)} \\cdot ${texR(delR(p, STO))} = ${texR(rok)} \\qquad ${texR(rok)} : 12 ${rov(presny)}`),
    k(`Ze splátky ${textKc(splatka, m)} jde nejdřív na úrok, teprve zbytek snižuje dluh:`, `${texR(plusR(a.umor, a.urok))} - ${texH(a.urok)} = ${texH(a.umor)}`),
    k('Po první splátce zbývá zaplatit:', `${texR(dluh)} - ${texH(a.umor)} = ${texH(a.zbyva)}`),
  ];
  if (mes.length > 1)
    kroky.push({
      ...k('Další měsíc se úrok počítá už jen z toho, co zbývá. Je proto menší a na dluh jde ze stejné splátky víc:'),
      diagram: { druh: 'tabulka', hlavicka: ['Měsíc', 'Úrok', 'Na dluh', `Zbývá (${m})`], radky: mes.map((x, i) => [`${i + 1}.`, textT(x.urok), textT(x.umor), textT(x.zbyva)]), zvyraznitBunky: [[mes.length - 1, ptam === 'zbyva' ? 3 : 1]] },
    });
  const posl = mes[mes.length - 1];
  const zadaniTex = `d = ${texKc(dluh, m)} \\qquad p = ${texP(p)} \\qquad s = ${texKc(splatka, m)}`;
  return { zadaniTex, kroky, ...(ptam === 'urok' ? penize('u', posl.urok, m) : penize('z', posl.zbyva, m)) };
}

export interface Nabidka extends Omit<Uver, 'pujceno'> {
  nazev: string;
}
export const tabulkaNabidek = (n: Nabidka[], m = 'Kč'): DiagramZadani => {
  const mes = n.some((x) => x.mesicne?.c);
  return {
    druh: 'tabulka',
    hlavicka: ['Banka', ...n.map((x) => x.nazev.replace(/^Banka /, ''))],
    radky: [
      [`Splátka (${m})`, ...n.map((x) => textT(x.splatka))],
      ['Počet splátek', ...n.map((x) => String(x.pocet))],
      ...(mes ? [[`Poplatek měsíčně (${m})`, ...n.map((x) => textT(x.mesicne ?? NULA))]] : []),
      [`Poplatek na začátku (${m})`, ...n.map((x) => textT(x.poplatek ?? NULA))],
    ],
  };
};
/** Která nabídka stejného úvěru je celkem nejlevnější. */
export function nabidkyPostup(n: Nabidka[], pujceno: R, m = 'Kč'): ReseniFin & { nejlepsi: number; celkem: R[] } {
  if (n.length < 2) throw new ChybaFin('K porovnání jsou potřeba aspoň dvě nabídky.');
  kladne(pujceno, 'Půjčená částka');
  const celkem = n.map((x) => uverCelkem({ ...x, pujceno }));
  let b = 0;
  celkem.forEach((x, i) => porovnejR(x, celkem[b]) < 0 && (b = i));
  if (celkem.filter((x) => rovnaR(x, celkem[b])).length > 1) throw new ChybaFin('Nejlevnější nabídky vyjdou stejně.');
  const kroky: Krok[] = n.map((x, i) => {
    const s = plusR(x.splatka, x.mesicne ?? NULA);
    const splT = x.mesicne?.c ? `(${texR(x.splatka)} + ${texR(x.mesicne)})` : texR(s);
    return k(`${x.nazev}: ${splatek(x.pocet)} po ${textKc(x.splatka, m)}${x.mesicne?.c ? `, měsíčně poplatek ${textKc(x.mesicne, m)}` : ''}${x.poplatek?.c ? `, na začátku poplatek ${textKc(x.poplatek, m)}` : ''}. Celkem zaplatíš:`, `${splT} \\cdot ${x.pocet}${x.poplatek?.c ? ` + ${texR(x.poplatek)}` : ''} = ${texR(celkem[i])}`);
  });
  kroky.push(k(`Nejméně zaplatíš u nabídky ${n[b].nazev}. Přeplatek je u ní:`, `${texR(celkem[b])} - ${texR(pujceno)} = ${texR(minusR(celkem[b], pujceno))}`));
  const nejnizsi = n.reduce((a, x, i) => (porovnejR(x.splatka, n[a].splatka) < 0 ? i : a), 0);
  if (nejnizsi !== b) kroky.push(k(`Pozor na past: nejnižší splátku má ${n[nejnizsi].nazev}, ale platíš ji déle nebo k ní patří vyšší poplatky, a tak je celkem dražší.`));
  return { zadaniTex: '', kroky, zaverTex: `\\text{${n[b].nazev}}`, vysl: celkem[b], cele: celkem[b], tex: `\\text{${n[b].nazev}}`, jednotka: '', nejlepsi: b, celkem };
}

// ---------------------------------------------------------------------------
// Inflace

/** Cena zboží po jednom nebo více letech inflace (zdražovalo stejně jako průměr). */
export function inflacePostup(cena: R, miry: R[], v: { roky?: string[]; ptam?: 'cena' | 'procenta'; mena?: string } = {}): ReseniFin {
  const m = v.mena ?? 'Kč';
  kladne(cena, 'Cena');
  if (!miry.length || miry.length > 12) throw new ChybaFin('Zadej 1 až 12 ročních měr inflace.');
  for (const p of miry) kladne(p, 'Míra inflace');
  let x = cena;
  const kroky: Krok[] = [];
  const koef = miry.map((p) => delR(plusR(STO, p), STO));
  miry.forEach((p, i) => {
    const y = halere(kratR(x, koef[i]));
    const kdy = v.roky ? `V roce ${v.roky[i]}` : miry.length > 1 ? `${i === 0 || i === 4 || (i > 4 && i < 11) ? 'V' : 'Ve'} ${i + 1}. roce` : 'Za rok';
    kroky.push(k(`${kdy} ceny vzrostly o ${textP(p)}. Nová cena je ${textP(plusR(STO, p))} ${i ? 'té předchozí' : 'původní'}, tedy ${textR(koef[i])}krát větší:`, `${texH(x)} \\cdot ${texR(koef[i])} ${rov(kratR(x, koef[i]))}`));
    x = y;
  });
  const zadaniTex = `${texKc(cena, m)} \\qquad ${miry.map((p) => `+${texP(p)}`).join(',\\ ')}`;
  const celk = koef.reduce((a, b) => kratR(a, b), r(1));
  const nar = kratR(minusR(celk, r(1)), STO);
  if (miry.length > 1) {
    const soucet = miry.reduce((a, b) => plusR(a, b), NULA);
    const z = zaokrouhli(nar, 2);
    kroky.push(k(`Celkem ceny vzrostly ${rovnaR(z, nar) ? '' : 'přibližně '}o ${textP(z)}. Není to součet ${textP(soucet)}, protože další rok se zdražuje už zdražená cena.`, `${koef.map(texR).join(' \\cdot ')} ${rovnaR(nar, z) ? '=' : '\\doteq'} ${texR(zaokrouhli(celk, 4))}`));
  } else kroky.push(k('Jinak: spočítej, o kolik cena vzrostla, a přičti to.', `${texR(cena)} \\cdot ${texR(delR(miry[0], STO))} ${rov(delR(kratR(cena, miry[0]), STO))} \\qquad ${texR(cena)} + ${texH(delR(kratR(cena, miry[0]), STO))} = ${texH(x)}`));
  if (v.ptam === 'procenta') return { zadaniTex, kroky, ...vProcentech('p', nar) };
  // po zaokrouhlování v jednotlivých letech je výsledek přibližný, když se někde zaokrouhlilo
  const presne = kratR(cena, celk);
  return { zadaniTex, kroky, ...penize('c', x, m), cele: presne, zaverTex: `c ${znak(presne)} ${texKc(x, m)}` };
}

/** Kupní síla: kolik dnešních korun mají za rok (po růstu cen o p %) stejně velké úspory. */
export function kupniSilaPostup(castka: R, p: R, m = 'Kč'): ReseniFin {
  kladne(castka, 'Částka');
  kladne(p, 'Míra inflace');
  const q = delR(plusR(STO, p), STO);
  const x = delR(castka, q);
  const ztrata = minusR(castka, halere(x));
  const kroky: Krok[] = [
    k(`Peníze doma nepřibyly, máš pořád ${textKc(castka, m)}. Ceny ale stouply na ${textP(plusR(STO, p))}. Nákup, který dřív stál ${textKc(castka, m)}, teď stojí:`, `${texR(castka)} \\cdot ${texR(q)} ${rov(kratR(castka, q))}`),
    k(`Kolik zboží tedy za ${textKc(castka, m)} koupíš? Hledáš původní cenu, která po zdražení dá právě ${textKc(castka, m)}. Proto dělíš:`, `${texR(castka)} : ${texR(q)} ${rov(x)}`),
    k(`Tvoje úspory mají stejnou kupní sílu jako před rokem ${textKc(halere(x), m)}. Na hodnotě ztratily:`, `${texR(castka)} - ${texH(x)} = ${texH(ztrata)}`),
  ];
  return { zadaniTex: `${texKc(castka, m)} \\qquad +${texP(p)}`, kroky, ...penize('k', x, m) };
}

/** Vklad proti inflaci: porovná, kolik je po roce na účtu a kolik stojí stejný nákup. */
export function vkladInflacePostup(castka: R, p: R, inf: R, v: { dan?: boolean; ptam?: 'rozdil' | 'anoNe'; mena?: string } = {}): ReseniFin & { staci: boolean } {
  const m = v.mena ?? 'Kč';
  kladne(castka, 'Vklad');
  kladne(p, 'Úroková sazba');
  kladne(inf, 'Míra inflace');
  const hruby = halere(delR(kratR(castka, p), STO));
  const dan = halere(delR(kratR(hruby, DAN), STO));
  const urok = v.dan ? minusR(hruby, dan) : hruby;
  const ucet = plusR(castka, urok);
  const cenaP = kratR(castka, delR(plusR(STO, inf), STO));
  const cena = halere(cenaP);
  const roz = minusR(ucet, cena);
  if (roz.c === 0n) throw new ChybaFin('Vklad naroste přesně tolik jako ceny, kupní síla se nezmění.');
  const staci = roz.c > 0n;
  const kroky: Krok[] = [
    k(`Úrok za rok je ${textP(p)} z ${textKc(castka, m)}:`, `${texR(castka)} \\cdot ${texR(delR(p, STO))} ${rov(delR(kratR(castka, p), STO))}`),
  ];
  if (v.dan) kroky.push(k('Po dani 15 % z úroku zůstane:', `${texH(hruby)} - ${texH(dan)} = ${texH(urok)}`));
  kroky.push(k('Na účtu bude po roce:', `${texR(castka)} + ${texH(urok)} = ${texH(ucet)}`));
  kroky.push(k(`Zboží, které dnes stojí ${textKc(castka, m)}, bude po zdražení o ${textP(inf)} stát:`, `${texR(castka)} \\cdot ${texR(delR(plusR(STO, inf), STO))} ${rov(cenaP)}`));
  kroky.push(k(staci ? 'Peníze na účtu narostly víc než ceny. Zbude ti:' : 'Peněz na účtu je sice víc než na začátku, ale ceny narostly ještě víc. Na stejný nákup ti bude chybět:', staci ? `${texH(ucet)} - ${texH(cena)} = ${texH(roz)}` : `${texH(cena)} - ${texH(ucet)} = ${texH(minusR(NULA, roz))}`));
  const abs = staci ? roz : minusR(NULA, roz);
  const zadaniTex = `${texKc(castka, m)} \\qquad \\text{úrok } ${texP(p)} \\qquad \\text{inflace } ${texP(inf)}`;
  const kon = penize('r', abs, m);
  return { zadaniTex, kroky, ...kon, zaverTex: v.ptam === 'anoNe' ? `\\text{${staci ? 'Ano, na stejný nákup stačí.' : 'Ne, na stejný nákup nestačí.'}}` : kon.zaverTex, staci };
}

// ---------------------------------------------------------------------------
// Měny

export interface Smena {
  /** prodávám cizí měnu a dostanu Kč; kupuji danou částku cizí měny; měním danou částku v Kč */
  smer: 'prodavam' | 'kupuji' | 'zaKc';
  castka: R;
  mena: string;
  /** kurz v Kč za dané množství cizí měny */
  kurz: R;
  mnozstvi?: number;
  /** poplatek v procentech z vyměněné částky v Kč */
  poplatek?: R;
}
const kurzText = (z: { kurz: R; mena: string; mnozstvi?: number }) => `${z.mnozstvi ?? 1}\u00a0${z.mena} = ${textKc(z.kurz)}`;

export function smenaPostup(z: Smena): ReseniFin {
  const mn = r(z.mnozstvi ?? 1);
  kladne(z.castka, 'Částka');
  kladne(z.kurz, 'Kurz');
  kladne(mn, 'Množství u kurzu');
  const popl = z.poplatek?.c ? z.poplatek : null;
  if (popl && (popl.c < 0n || porovnejR(popl, STO) >= 0)) throw new ChybaFin('Poplatek musí být mezi 0 a 100 %.');
  const jeden = rovnaR(mn, r(1));
  const zadaniTex = `${mn.c}\\ \\text{${z.mena}} \\ldots\\ ${texKc(z.kurz)}`;
  const kroky: Krok[] = [];
  if (z.smer === 'zaKc') {
    kroky.push(k(`Máš koruny a chceš cizí měnu. Tu ti směnárna prodává, a tak platí kurz „prodej“: ${kurzText(z)}.`));
    let c = z.castka;
    if (popl) {
      const q = delR(plusR(STO, popl), STO);
      c = delR(z.castka, q);
      kroky.push(k(`Z tvých ${textKc(z.castka)} se musí zaplatit i poplatek ${textP(popl)}. Je to tedy ${textP(plusR(STO, popl))} vyměněné částky. Na samotnou výměnu zbude:`, `${texR(z.castka)} : ${texR(q)} ${rov(c)}`));
      c = halere(c);
    }
    const x = kratR(delR(c, z.kurz), mn);
    kroky.push(k(jeden ? `Kolikrát se cena jedné jednotky (${textKc(z.kurz)}) vejde do ${textKc(c)}? Koruny vyděl kurzem:` : `Kurz je za ${mn.c} ${z.mena}. Vyděl kurzem a výsledek vynásob ${mn.c}:`, `${texH(c)} : ${texR(z.kurz)}${jeden ? '' : ` \\cdot ${mn.c}`} ${rov(x)}`));
    kroky.push(k(porovnejR(delR(z.kurz, mn), r(1)) > 0 ? `Dává to smysl? Jedna jednotka (${z.mena}) stojí víc než korunu, a tak jich musí být méně než korun ✓` : `Dává to smysl? Jedna jednotka (${z.mena}) stojí méně než korunu, a tak jich musí být víc než korun ✓`));
    return { zadaniTex, kroky, ...penize('x', x, z.mena) };
  }
  const kup = z.smer === 'kupuji';
  const zaklad = kratR(delR(z.castka, mn), z.kurz);
  kroky.push(k(kup ? `Cizí měnu kupuješ, směnárna ti ji prodává. Platí kurz „prodej“: ${kurzText(z)}.` : `Cizí měnu prodáváš, směnárna ji od tebe nakupuje. Platí kurz „nákup“: ${kurzText(z)}.`));
  if (jeden) kroky.push(k(`Za každou jednotku (${z.mena}) ${kup ? 'zaplatíš' : 'dostaneš'} ${textKc(z.kurz)}. Vynásob kurzem:`, `${texR(z.castka)} \\cdot ${texR(z.kurz)} ${rov(zaklad)}`));
  else kroky.push(k(`Kurz je za ${mn.c} ${z.mena}. Zjisti, kolik stovek máš, a vynásob kurzem:`.replace('kolik stovek máš', mn.c === 100n ? 'kolik je to stovek' : `kolikrát máš ${mn.c}`), `${texR(z.castka)} : ${mn.c} \\cdot ${texR(z.kurz)} ${rov(zaklad)}`));
  if (!popl) {
    kroky.push(k(porovnejR(delR(z.kurz, mn), r(1)) > 0 ? `Dává to smysl? Jedna jednotka (${z.mena}) je víc než jedna koruna, a tak musí být korun víc ✓` : `Dává to smysl? Jedna jednotka (${z.mena}) je méně než jedna koruna, a tak musí být korun méně ✓`));
    return { zadaniTex, kroky, ...penize('x', zaklad, 'Kč') };
  }
  const zz = halere(zaklad);
  const f = delR(kratR(zz, popl), STO);
  const x = kup ? plusR(zz, halere(f)) : minusR(zz, halere(f));
  kroky.push(k(`Poplatek je ${textP(popl)} z vyměněné částky:`, `${texH(zz)} \\cdot ${texR(delR(popl, STO))} ${rov(f)}`));
  kroky.push(k(kup ? 'Poplatek zaplatíš navíc:' : 'Poplatek ti směnárna strhne:', `${texH(zz)} ${kup ? '+' : '-'} ${texH(f)} = ${texH(x)}`));
  return { zadaniTex, kroky, ...penize('x', x, 'Kč'), zaverTex: `x ${naHalere(zaklad) && naHalere(f) ? '=' : '\\doteq'} ${texKc(x)}` };
}

/** Koupíš cizí měnu a hned ji zase prodáš zpátky: o kolik přijdeš. */
export function tamAZpetPostup(z: { castka: R; mena: string; prodej: R; nakup: R; mnozstvi?: number }): ReseniFin {
  if (porovnejR(z.nakup, z.prodej) >= 0) throw new ChybaFin('Kurz „nákup“ bývá nižší než kurz „prodej“.');
  const mn = r(z.mnozstvi ?? 1);
  kladne(z.castka, 'Částka');
  kladne(z.nakup, 'Kurz');
  const [a, b] = [z.prodej, z.nakup].map((x) => kratR(delR(z.castka, mn), x));
  const podil = rovnaR(mn, r(1)) ? '' : ` : ${mn.c}`;
  const x = minusR(halere(a), halere(b));
  const kroky: Krok[] = [
    k(`Nejdřív cizí měnu kupuješ, platí kurz „prodej“ ${textKc(z.prodej)}. Zaplatíš:`, `${texR(z.castka)}${podil} \\cdot ${texR(z.prodej)} ${rov(a)}`),
    k(`Pak stejnou částku prodáváš zpátky, platí kurz „nákup“ ${textKc(z.nakup)}. Dostaneš:`, `${texR(z.castka)}${podil} \\cdot ${texR(z.nakup)} ${rov(b)}`),
    k('Rozdíl je tvoje ztráta (a výdělek směnárny):', `${texH(a)} - ${texH(b)} = ${texH(x)}`),
  ];
  return { zadaniTex: `${texKc(z.castka, z.mena)}`, kroky, ...penize('z', x, 'Kč') };
}

// ---------------------------------------------------------------------------
// Skutečná data

/** Kurzovní lístek ČNB pro směnu hotovosti platný 23. 12. 2026 (Kč za dané množství). */
export const LISTEK = {
  datum: '23. 12. 2026',
  meny: [
    { kod: 'EUR', nazev: 'euro', mnozstvi: 1, nakup: r(2292, 100), prodej: r(2596, 100) },
    { kod: 'USD', nazev: 'americký dolar', mnozstvi: 1, nakup: r(2143, 100), prodej: r(2427, 100) },
    { kod: 'GBP', nazev: 'britská libra', mnozstvi: 1, nakup: r(2742, 100), prodej: r(3104, 100) },
    { kod: 'CHF', nazev: 'švýcarský frank', mnozstvi: 1, nakup: r(2479, 100), prodej: r(2807, 100) },
    { kod: 'JPY', nazev: 'japonský jen', mnozstvi: 100, nakup: r(1326, 100), prodej: r(1502, 100) },
  ],
};

export interface MenaListku {
  kod: string;
  mnozstvi: number;
  nakup: R;
  prodej: R;
}
/** kurz v tabulce vždy na dvě místa: 23,00 */
const kurzTab = (x: R) => (x.j === 1n ? `${textR(x)},00` : `${textR(x)}${nula(x)}`);
export const tabulkaListku = (meny: MenaListku[], zv?: [number, number][]): DiagramZadani => ({
  druh: 'tabulka',
  hlavicka: ['Měna', 'Množství', 'Nákup (Kč)', 'Prodej (Kč)'],
  radky: meny.map((x) => [x.kod, String(x.mnozstvi), kurzTab(x.nakup), kurzTab(x.prodej)]),
  zvyraznitBunky: zv,
});

/** Průměrná roční míra inflace v ČR podle ČSÚ (v %). */
export const INFLACE_CR: [number, number][] = [
  [2015, 0.3],
  [2016, 0.7],
  [2017, 2.5],
  [2018, 2.1],
  [2019, 2.8],
  [2020, 3.2],
  [2021, 3.8],
  [2022, 15.1],
  [2023, 10.7],
  [2024, 2.4],
  [2025, 2.5],
];

// ---------------------------------------------------------------------------
// Zadání pro řešené příklady a kalkulačku

export type ZadaniFin =
  | { typ: 'urok'; j: string; p: string; doba: string; dan?: boolean; ptam?: 'urok' | 'celkem'; uver?: boolean }
  | { typ: 'jistina'; p: string; doba: string; urok?: string; celkem?: string }
  | { typ: 'sazba'; j: string; urok: string; doba: string }
  | { typ: 'doba'; j: string; p: string; urok: string; v: DobaJ }
  | { typ: 'dny'; od: string; do: string }
  | { typ: 'slozene'; j: string; p: string; roky: number; ptam?: 'celkem' | 'urok' | 'rozdil' }
  | { typ: 'uver'; pujceno: string; splatka: string; pocet: number; poplatek?: string; mesicne?: string; ptam?: 'celkem' | 'preplatek' | 'procenta' }
  | { typ: 'splaceni'; dluh: string; p: string; splatka: string; mesicu: number; ptam?: 'zbyva' | 'urok' }
  | { typ: 'nabidky'; pujceno: string; nabidky: { nazev: string; splatka: string; pocet: number; poplatek?: string; mesicne?: string }[] }
  | { typ: 'inflace'; cena: string; miry: string[]; roky?: string[]; ptam?: 'cena' | 'procenta' }
  | { typ: 'kupniSila'; castka: string; p: string }
  | { typ: 'vkladInflace'; castka: string; p: string; inflace: string; dan?: boolean; ptam?: 'rozdil' | 'anoNe' }
  | { typ: 'smena'; smer: Smena['smer']; castka: string; mena?: string; kurz: string; mnozstvi?: number; poplatek?: string }
  | { typ: 'tamAZpet'; castka: string; prodej: string; nakup: string; mnozstvi?: number };

/** Částka „12 000 Kč“ nebo „12 000“. */
export function castkaZVstupu(s: string, co = 'Částce'): { x: R; m: string } {
  const u = prectiUdajUm(s);
  if (!u || u.x.c < 0n) throw new ChybaFin(`${co} „${s}“ nerozumím. Napiš třeba 12 000 nebo 24,50.`);
  return { x: u.x, m: u.t ?? 'Kč' };
}
export function dobaZVstupu(s: string): Doba {
  const d = prectiDobu(s);
  if (!d) throw new ChybaFin(`Době „${s}“ nerozumím. Napiš třeba 6 měsíců, 161 dní nebo 5 let.`);
  return d;
}
function datumZVstupu(s: string): Datum {
  const d = prectiDatum(s);
  if (!d) throw new ChybaFin(`Datu „${s}“ nerozumím. Napiš den a měsíc, třeba 14. 3.`);
  return d;
}
export const nepovinne = (s?: string): R | undefined => {
  if (!s?.trim()) return undefined;
  const x = prectiCislo(s.replace(/%|Kč/g, '').trim());
  if (!x || x.c < 0n) throw new ChybaFin(`Poplatku „${s}“ nerozumím. Napiš číslo.`);
  return x.c === 0n ? undefined : x;
};

/** Vyřeší zadání zapsané textem; titulek je věta do nadpisu řešeného příkladu. */
export function resFin(z: ZadaniFin): { r: ReseniFin; titulek: string[]; diagram?: DiagramZadani } {
  if (z.typ === 'urok') {
    const { x: j, m } = castkaZVstupu(z.j, 'Jistině');
    const p = procentaZVstupu(z.p);
    const doba = dobaZVstupu(z.doba);
    const co = z.ptam === 'celkem' ? (z.uver ? 'kolik se vrátí i s úrokem' : `kolik bude na účtu i s ${z.dan ? 'čistým ' : ''}úrokem`) : z.dan ? 'čistý úrok po dani' : 'úrok';
    return { r: urokPostup({ j, p, doba, dan: z.dan, ptam: z.ptam, mena: m, uver: z.uver }), titulek: [`${co}, jistina ${textKc(j, m)}, sazba ${textP(p)} ročně, doba ${textDoby(doba)}`] };
  }
  if (z.typ === 'jistina') {
    const c = castkaZVstupu(z.urok ?? z.celkem ?? '', z.urok ? 'Úroku' : 'Celkové částce');
    const p = procentaZVstupu(z.p);
    const doba = dobaZVstupu(z.doba);
    return { r: jistinaPostup({ p, doba, ...(z.urok ? { urok: c.x } : { celkem: c.x }), mena: c.m }), titulek: [`jistina, když ${z.urok ? 'úrok' : 'celá částka i s úrokem'} je ${textKc(c.x, c.m)}, sazba ${textP(p)} ročně, doba ${textDoby(doba)}`] };
  }
  if (z.typ === 'sazba') {
    const j = castkaZVstupu(z.j, 'Jistině');
    const u = castkaZVstupu(z.urok, 'Úroku').x;
    const doba = dobaZVstupu(z.doba);
    return { r: sazbaPostup(j.x, u, doba, j.m), titulek: [`úroková sazba, jistina ${textKc(j.x, j.m)}, úrok ${textKc(u, j.m)} za ${textDoby(doba)}`] };
  }
  if (z.typ === 'doba') {
    const j = castkaZVstupu(z.j, 'Jistině');
    const u = castkaZVstupu(z.urok, 'Úroku').x;
    const p = procentaZVstupu(z.p);
    return { r: dobaPostup(j.x, p, u, z.v, j.m), titulek: [`za jak dlouho je z ${textKc(j.x, j.m)} při ${textP(p)} ročně úrok ${textKc(u, j.m)}`] };
  }
  if (z.typ === 'dny') {
    const [a, b] = [datumZVstupu(z.od), datumZVstupu(z.do)];
    return { r: dnyPostup(a, b), titulek: [`počet dní od ${textData(a)} do ${textData(b)}`] };
  }
  if (z.typ === 'slozene') {
    const j = castkaZVstupu(z.j, 'Jistině');
    const p = procentaZVstupu(z.p);
    return { r: slozenePostup(j.x, p, z.roky, { ptam: z.ptam, mena: j.m }), titulek: [`složené úročení, vklad ${textKc(j.x, j.m)}, sazba ${textP(p)}, ${textDoby({ x: r(z.roky), j: 'rok' })}`] };
  }
  if (z.typ === 'uver') {
    const d = castkaZVstupu(z.pujceno, 'Půjčené částce');
    const s = castkaZVstupu(z.splatka, 'Splátce').x;
    const co = z.ptam === 'celkem' ? 'kolik zaplatíš celkem' : 'přeplatek';
    return { r: uverPostup({ pujceno: d.x, splatka: s, pocet: z.pocet, poplatek: nepovinne(z.poplatek), mesicne: nepovinne(z.mesicne) }, z.ptam, d.m), titulek: [`${co}, půjčeno ${textKc(d.x, d.m)}, ${splatek(z.pocet)} po ${textKc(s, d.m)}`] };
  }
  if (z.typ === 'splaceni') {
    const d = castkaZVstupu(z.dluh, 'Dluhu');
    const p = procentaZVstupu(z.p);
    const s = castkaZVstupu(z.splatka, 'Splátce').x;
    return { r: splaceniPostup(d.x, p, s, z.mesicu, z.ptam, d.m), titulek: [`splácení po měsících, dluh ${textKc(d.x, d.m)}, sazba ${textP(p)} ročně, splátka ${textKc(s, d.m)}`] };
  }
  if (z.typ === 'nabidky') {
    const d = castkaZVstupu(z.pujceno, 'Půjčené částce');
    const n: Nabidka[] = z.nabidky.map((x) => ({ nazev: x.nazev, splatka: castkaZVstupu(x.splatka, 'Splátce').x, pocet: x.pocet, poplatek: nepovinne(x.poplatek), mesicne: nepovinne(x.mesicne) }));
    return { r: nabidkyPostup(n, d.x, d.m), titulek: [`nejlevnější půjčka ${textKc(d.x, d.m)}`], diagram: tabulkaNabidek(n, d.m) };
  }
  if (z.typ === 'inflace') {
    const c = castkaZVstupu(z.cena, 'Ceně');
    const miry = z.miry.map(procentaZVstupu);
    return { r: inflacePostup(c.x, miry, { roky: z.roky, ptam: z.ptam, mena: c.m }), titulek: [`cena ${textKc(c.x, c.m)} po inflaci ${miry.map((p) => textP(p)).join(' a ')}`] };
  }
  const c = castkaZVstupu(z.castka);
  if (z.typ === 'kupniSila') {
    const p = procentaZVstupu(z.p);
    return { r: kupniSilaPostup(c.x, p, c.m), titulek: [`kupní síla ${textKc(c.x, c.m)} po inflaci ${textP(p)}`] };
  }
  if (z.typ === 'vkladInflace') {
    const [p, i] = [z.p, z.inflace].map(procentaZVstupu);
    return { r: vkladInflacePostup(c.x, p, i, { dan: z.dan, ptam: z.ptam, mena: c.m }), titulek: [`vklad ${textKc(c.x, c.m)} na rok, úrok ${textP(p)}${z.dan ? ' před zdaněním' : ''}, inflace ${textP(i)}`] };
  }
  if (z.typ === 'tamAZpet') {
    return { r: tamAZpetPostup({ castka: c.x, mena: c.m, prodej: castkaZVstupu(z.prodej, 'Kurzu').x, nakup: castkaZVstupu(z.nakup, 'Kurzu').x, mnozstvi: z.mnozstvi }), titulek: [`${textKc(c.x, c.m)} tam a zpátky`] };
  }
  if (z.smer === 'zaKc' && c.m !== 'Kč') throw new ChybaFin('Zadej částku v korunách.');
  const mena = z.smer === 'zaKc' || c.m === 'Kč' ? z.mena?.trim() || 'EUR' : c.m;
  if (mena === 'Kč') throw new ChybaFin('Napiš cizí měnu, třeba EUR.');
  const res = smenaPostup({ smer: z.smer, castka: c.x, mena, kurz: castkaZVstupu(z.kurz, 'Kurzu').x, mnozstvi: z.mnozstvi, poplatek: nepovinne(z.poplatek) });
  return { r: res, titulek: [z.smer === 'zaKc' ? `kolik ${mena} koupíš za ${textKc(c.x)}` : `${z.smer === 'kupuji' ? 'kolik Kč zaplatíš' : 'kolik Kč dostaneš'} za ${textKc(c.x, mena)}`] };
}
