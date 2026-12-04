// Slovní úlohy se zlomky (téma 2.09): postupy pro typické úlohy 7. ročníku.
//
// Typy úloh a metody ověřeny z více zdrojů:
//   - sedovamatika.cz, Zlomky a celá čísla, listy 14–17 (včetně úloh CERMAT pro 7. ročník):
//     zlomek z čísla, kolik zbyde, celek z části („2/5 života je 18 let“), část ze zbytku
//     („4/7 úspor, pak 1/3 zbytku“), zdražení o pětinu na 3 600 Kč;
//   - skolaposkole.cz, 7. ročník, Slovní úlohy se zlomky (řešené): metoda jednoho dílku
//     (1/n z celku, pak krát čitatel; z části: děleno čitatelem, krát jmenovatel),
//     zbývající část 1 − součet, celek ze zbytku (1/5 + 1/2 zaplaceno, zbývá 3/10 = 6 000 Kč);
//   - ZŠ Týn nad Vltavou, Zlomky – slovní úlohy (m7a): jaká část celku, zbytek, celek rozdělený na dílky;
//   - proužkový (úsečkový) model a rozlišení „část celku“ × „část zbytku“: Singapore Math,
//     Primary Mathematics 4 (ukázka 4.2 Word Problems, exodusbooks.com), geniebook.com (Fractions of remainder).
//
// Postup píšeme jako v sešitě: celek rozdělíme na stejné dílky, spočítáme jeden dílek a z něj
// hledanou část nebo celek. Když dílek nevychází celý, počítáme násobením nebo dělením zlomkem.

import { jeNepravy, nsd, odecti, secti, tex, zkrat, zl, operand, type Krok, type Operand, type Zlomek } from './zlomky.ts';
import { nasobDelPostup, vydel, vynasob } from './zlomky-nasobeni.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export type ZadaniUlohy =
  /** zlomek z celku: 3/4 z 48 */
  | { typ: 'castZCelku'; zlomek: Zlomek; celek: Zlomek; jednotka?: string }
  /** jakou částí celku je daný počet: 16 ze 48 → 1/3 */
  | { typ: 'jakaCast'; cast: Zlomek; celek: Zlomek }
  /** jaká část zbývá, když známe části celku: 1 − (1/4 + 3/8) */
  | { typ: 'zbyvajiciCast'; casti: Zlomek[] }
  /** kolik zbylo, když se z celku vzala daná část: z 210 utratila 4/7 */
  | { typ: 'zbytek'; zlomek: Zlomek; celek: Zlomek; jednotka?: string }
  /** celek ze známé části: 3/4 celku je 15 */
  | { typ: 'celekZCasti'; zlomek: Zlomek; cast: Zlomek; jednotka?: string }
  /** část ze zbytku: z 1 750 nejdřív 4/7, pak 1/3 zbytku; kolik zůstalo */
  | { typ: 'castZeZbytku'; celek: Zlomek; prvni: Zlomek; druhy: Zlomek; jednotka?: string }
  /** celek ze zbytku: části celku (u zeZbytku je druhá část ze zbytku), zbylo `zbytek` */
  | { typ: 'celekZeZbytku'; casti: Zlomek[]; zeZbytku?: boolean; zbytek: Zlomek; jednotka?: string }
  /** zvětšení nebo zmenšení o část: 3 000 zdražit o 1/5 */
  | { typ: 'zmenaO'; zlomek: Zlomek; smer: 'zvyseni' | 'snizeni'; puvodni: Zlomek; jednotka?: string }
  /** zpětně: po zdražení o 1/5 je to 3 600; ptáme se na původní hodnotu, nebo o kolik se změnila */
  | { typ: 'puvodni'; zlomek: Zlomek; smer: 'zvyseni' | 'snizeni'; nova: Zlomek; ptame: 'puvodni' | 'rozdil'; jednotka?: string };

export type TypUlohy = ZadaniUlohy['typ'];

export interface ReseniUlohy extends ReseniZobrazeni {
  vysledek: Zlomek;
  zaverTex: string;
}

// ---------------------------------------------------------------------------
// Zápis čísel

/** Celé číslo s mezerami po trojicích (od 10 000), jinak zlomek nebo smíšené číslo. */
export function texQ(z: Zlomek): string {
  if (z.j === 1) {
    const s = String(Math.abs(z.c));
    const t = Math.abs(z.c) >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,') : s;
    return (z.c < 0 ? '-' : '') + t;
  }
  return tex(z, { smisene: true });
}

/** Totéž jako texQ, ale mezi znaky $…$ pro popis kroku. */
const m = (z: Zlomek) => `$${texQ(z)}$`;
const mz = (z: Zlomek) => `$${tex(z)}$`;
/** „ 12 Kč“, nebo nic */
const sJ = (j?: string) => (j ? `\u00a0${j}` : '');
const texJ = (j?: string) => (j ? ` \\text{ ${j}}` : '');

/** 1 dílek, 2–4 dílky, 5 a víc dílků */
export const dilky = (n: number) => `${n} ${n === 1 ? 'dílek' : n >= 2 && n <= 4 ? 'dílky' : 'dílků'}`;
const stejnych = (n: number) => (n >= 2 && n <= 4 ? `${n} stejné dílky` : `${n} stejných dílů`);

const op = (z: Zlomek): Operand => operand(z, z.j === 1 ? 'cele' : jeNepravy(z) ? 'smisene' : 'zlomek');
const jeCele = (z: Zlomek) => z.j === 1;
const jedna = zl(1);

function overKladny(z: Zlomek, co: string) {
  if (z.c <= 0) throw new Error(`${co} musí být kladné číslo.`);
}
function overPravy(z: Zlomek, co: string) {
  if (z.c <= 0 || z.c >= z.j) throw new Error(`${co} musí být pravý zlomek, tedy větší než 0 a menší než 1.`);
}

// ---------------------------------------------------------------------------
// Stavební kameny: část z celku a celek z části

/**
 * Vypočítá zlomek z celku a kroky přidá do `kroky`. Když jde celek rozdělit na celé dílky,
 * počítá přes jeden dílek; jinak násobením.
 */
function castZ(z: Zlomek, celek: Zlomek, kroky: Krok[], jednotka?: string, uvod = ''): Zlomek {
  const v = vynasob(z, celek);
  if (jeCele(celek) && celek.c % z.j === 0) {
    const d = celek.c / z.j;
    const zap = `${tex(z)} \\text{ z } ${texQ(celek)}`;
    if (z.c === 1) {
      kroky.push({
        popis: `${uvod}${mz(z)} z ${m(celek)}: celek rozdělíme na ${stejnych(z.j)}, jeden dílek je ${m(zl(d))}${sJ(jednotka)}.`,
        latex: `${zap} = ${texQ(celek)} : ${z.j} = ${texQ(zl(d))}`,
      });
    } else {
      kroky.push({
        popis: `${uvod}${mz(z)} z ${m(celek)}: celek rozdělíme na ${stejnych(z.j)}. Jeden dílek je ${m(zl(d))}${sJ(jednotka)}, vezmeme ${dilky(z.c)}.`,
        latex: `\\begin{gathered} ${texQ(celek)} : ${z.j} = ${texQ(zl(d))} \\\\ ${z.c} \\cdot ${texQ(zl(d))} = ${texQ(v)} \\end{gathered}`,
      });
    }
    return v;
  }
  kroky.push({
    popis: `${uvod}${mz(z)} z ${m(celek)} vypočítáme násobením, „z“ znamená „krát“.`,
    latex: `${tex(z)} \\text{ z } ${texQ(celek)} = ${tex(z)} \\cdot ${texQ(celek)}`,
  });
  const r = nasobDelPostup(op(z), '·', op(celek));
  kroky.push(...r.kroky);
  return v;
}

/** Celek, když víme, že zlomek z celku je `cast`. Přes jeden dílek, nebo dělením zlomkem. */
function celekZ(z: Zlomek, cast: Zlomek, kroky: Krok[], jednotka?: string): Zlomek {
  const celek = vydel(cast, z);
  if (jeCele(cast) && cast.c % z.c === 0) {
    const d = cast.c / z.c;
    if (z.c === 1) {
      kroky.push({
        popis: `${mz(z)} celku je jeden dílek, tedy ${m(cast)}${sJ(jednotka)}. Celek má ${dilky(z.j)}.`,
        latex: `${z.j} \\cdot ${texQ(cast)} = ${texQ(celek)}`,
      });
    } else {
      kroky.push({
        popis: `${mz(z)} celku jsou ${dilky(z.c)} a ty dohromady dávají ${m(cast)}${sJ(jednotka)}. Jeden dílek dostaneme, když ${m(cast)} vydělíme počtem dílků ${z.c}.`,
        latex: `${texQ(cast)} : ${z.c} = ${texQ(zl(d))}`,
      });
      kroky.push({
        popis: `Celek má ${dilky(z.j)}, takže jeden dílek vynásobíme číslem ${z.j}.`,
        latex: `${z.j} \\cdot ${texQ(zl(d))} = ${texQ(celek)}`,
      });
    }
    return celek;
  }
  kroky.push({
    popis: `Když ${mz(z)} celku je ${m(cast)}, celek dostaneme dělením: ${m(cast)} vydělíme zlomkem ${mz(z)}.`,
  });
  const r = nasobDelPostup(op(cast), ':', op(z));
  kroky.push(...r.kroky);
  return celek;
}

/** Součet zlomků s mezivýsledkem přes společného jmenovatele. */
function texSoucet(casti: Zlomek[]): { latex: string; soucet: Zlomek } {
  const soucet = casti.reduce((a, b) => secti(a, b), zl(0));
  let L = 1;
  for (const c of casti) L = (L * c.j) / nsd(L, c.j);
  const zapis = casti.map((c) => tex(c)).join(' + ');
  const stejni = casti.every((c) => c.j === L);
  const rozsirene = casti.map((c) => `\\frac{${c.c * (L / c.j)}}{${L}}`).join(' + ');
  const surovy = zl(casti.reduce((s, c) => s + c.c * (L / c.j), 0), L);
  let latex = stejni ? `${zapis} = ${tex(surovy)}` : `${zapis} = ${rozsirene} = ${tex(surovy)}`;
  if (surovy.c !== soucet.c || surovy.j !== soucet.j) latex += ` = ${tex(soucet)}`;
  return { latex, soucet };
}

/** 1 − z jako zlomek se stejným jmenovatelem. */
function texDoplnek(z: Zlomek): string {
  const d = odecti(jedna, z);
  const zz = zkrat(z);
  const raw = zl(zz.j - zz.c, zz.j);
  return `1 - ${tex(z)} = \\frac{${zz.j}}{${zz.j}} - ${tex(zz)} = ${tex(raw)}${raw.c !== d.c || raw.j !== d.j ? ` = ${tex(d)}` : ''}`;
}

// ---------------------------------------------------------------------------
// Jednotlivé typy úloh

function castZCelku(z: Zlomek, celek: Zlomek, jednotka?: string): ReseniUlohy {
  overKladny(z, 'Zlomek');
  overKladny(celek, 'Celek');
  const kroky: Krok[] = [];
  const v = castZ(z, celek, kroky, jednotka);
  return { zadaniTex: `${tex(z)} \\text{ z } ${texQ(celek)}`, kroky, vysledek: v, zaverTex: `${texQ(v)}${texJ(jednotka)}` };
}

function jakaCast(cast: Zlomek, celek: Zlomek): ReseniUlohy {
  overKladny(cast, 'Část');
  overKladny(celek, 'Celek');
  const kroky: Krok[] = [];
  const v = vydel(cast, celek);
  if (jeCele(cast) && jeCele(celek)) {
    kroky.push({
      popis: `Část zapíšeme jako zlomek: nahoru část (${m(cast)}), dolů celek (${m(celek)}).`,
      latex: `\\frac{${cast.c}}{${celek.c}}`,
    });
    const g = nsd(cast.c, celek.c);
    if (g > 1) {
      kroky.push({
        popis: `Zlomek zkrátíme: čitatele i jmenovatele vydělíme jejich největším společným dělitelem ${g}.`,
        latex: `\\frac{${cast.c}}{${celek.c}} = \\frac{${cast.c} : ${g}}{${celek.c} : ${g}} = ${tex(v)}`,
      });
    }
    if (v.j === 1) kroky.push({ popis: `Jmenovatel je 1. Část je ${v.c === 1 ? 'celý celek' : `${v.c}krát větší než celek`}.`, latex: `${tex(zl(cast.c, celek.c))} = ${v.c}` });
  } else {
    kroky.push({ popis: 'Jakou částí celku je daná část, zjistíme dělením: část děleno celkem.', latex: `${texQ(cast)} : ${texQ(celek)}` });
    kroky.push(...nasobDelPostup(op(cast), ':', op(celek)).kroky);
  }
  return { zadaniTex: `${texQ(cast)} : ${texQ(celek)}`, kroky, vysledek: v, zaverTex: tex(v) };
}

function zbyvajiciCast(casti: Zlomek[]): ReseniUlohy {
  if (!casti.length) throw new Error('Zadej aspoň jednu část.');
  casti.forEach((c, i) => overPravy(c, `${i + 1}. část`));
  const kroky: Krok[] = [];
  let soucet = casti[0];
  if (casti.length > 1) {
    const s = texSoucet(casti);
    soucet = s.soucet;
    kroky.push({ popis: 'Nejdřív sečteme všechny známé části. Patří ke stejnému celku, takže je smíme sečíst.', latex: s.latex });
  }
  if (soucet.c >= soucet.j) throw new Error('Součet částí je aspoň 1, nic nezbývá.');
  const zb = odecti(jedna, soucet);
  kroky.push({
    popis: `Celek je ${'$'}1${'$'}. Zbývající část dostaneme, když od celku odečteme ${casti.length > 1 ? 'součet částí' : 'známou část'}.`,
    latex: texDoplnek(soucet),
  });
  kroky.push({ popis: 'Zkouška: všechny části dohromady musí dát celek.', latex: `${casti.map((c) => tex(c)).join(' + ')} + ${tex(zb)} = 1` });
  return { zadaniTex: `1 - (${casti.map((c) => tex(c)).join(' + ')})`, kroky, vysledek: zb, zaverTex: tex(zb) };
}

function zbytek(z: Zlomek, celek: Zlomek, jednotka?: string): ReseniUlohy {
  overPravy(z, 'Odebraná část');
  overKladny(celek, 'Celek');
  const kroky: Krok[] = [];
  const doplnek = odecti(jedna, z);
  kroky.push({ popis: `Celek je ${'$'}1${'$'}. Když se vezme ${mz(z)}, zbude ${mz(doplnek)} celku.`, latex: texDoplnek(z) });
  const v = castZ(doplnek, celek, kroky, jednotka, 'Zbytek je ');
  const vzato = vynasob(z, celek);
  kroky.push({
    popis: `Zkouška jinou cestou: vezme se ${mz(z)} z ${m(celek)}, to je ${m(vzato)}${sJ(jednotka)}. Odečteme od celku.`,
    latex: `\\begin{gathered} ${tex(z)} \\text{ z } ${texQ(celek)} = ${texQ(vzato)} \\\\ ${texQ(celek)} - ${texQ(vzato)} = ${texQ(v)} \\end{gathered}`,
  });
  return { zadaniTex: `${tex(doplnek)} \\text{ z } ${texQ(celek)}`, kroky, vysledek: v, zaverTex: `${texQ(v)}${texJ(jednotka)}` };
}

function celekZCasti(z: Zlomek, cast: Zlomek, jednotka?: string): ReseniUlohy {
  overKladny(z, 'Zlomek');
  overKladny(cast, 'Část');
  const kroky: Krok[] = [];
  const celek = celekZ(z, cast, kroky, jednotka);
  kroky.push({ popis: `Zkouška: ${mz(z)} z ${m(celek)} musí být ${m(cast)}.`, latex: `${tex(z)} \\text{ z } ${texQ(celek)} = ${texQ(cast)}` });
  return { zadaniTex: `${texQ(cast)} : ${tex(z)}`, kroky, vysledek: celek, zaverTex: `${texQ(celek)}${texJ(jednotka)}` };
}

function castZeZbytku(celek: Zlomek, z1: Zlomek, z2: Zlomek, jednotka?: string): ReseniUlohy {
  overKladny(celek, 'Celek');
  overPravy(z1, 'První část');
  overPravy(z2, 'Druhá část');
  const kroky: Krok[] = [];
  const p1 = castZ(z1, celek, kroky, jednotka, 'První část je ');
  const r1 = odecti(celek, p1);
  kroky.push({ popis: `Po prvním kroku zbylo ${m(r1)}${sJ(jednotka)}.`, latex: `${texQ(celek)} - ${texQ(p1)} = ${texQ(r1)}` });
  const p2 = castZ(z2, r1, kroky, jednotka, `Druhá část se počítá ze zbytku ${m(r1)}, ne z celku. `);
  const r2 = odecti(r1, p2);
  kroky.push({ popis: `Na konci zůstalo ${m(r2)}${sJ(jednotka)}.`, latex: `${texQ(r1)} - ${texQ(p2)} = ${texQ(r2)}` });
  const d1 = odecti(jedna, z1);
  const d2 = odecti(jedna, z2);
  const f = vynasob(d2, d1);
  kroky.push({
    popis: `Zkouška zlomky: po prvním kroku zbylo ${mz(d1)} celku, z toho zůstaly ${mz(d2)}. Na konci tedy zůstaly ${mz(f)} celku.`,
    latex: `\\begin{gathered} ${tex(d2)} \\cdot ${tex(d1)} = ${tex(f)} \\\\ ${tex(f)} \\text{ z } ${texQ(celek)} = ${texQ(r2)} \\end{gathered}`,
  });
  return { zadaniTex: `${texQ(celek)}`, kroky, vysledek: r2, zaverTex: `${texQ(r2)}${texJ(jednotka)}` };
}

function celekZeZbytku(casti: Zlomek[], zeZbytku: boolean, zb: Zlomek, jednotka?: string): ReseniUlohy {
  if (!casti.length) throw new Error('Zadej aspoň jednu část.');
  if (zeZbytku && casti.length !== 2) throw new Error('Část ze zbytku počítáme u dvou částí.');
  casti.forEach((c, i) => overPravy(c, `${i + 1}. část`));
  overKladny(zb, 'Zbytek');
  const kroky: Krok[] = [];
  let celkove: Zlomek[] = casti;
  if (zeZbytku) {
    const [a, b] = casti;
    const d = odecti(jedna, a);
    const b2 = vynasob(b, d);
    kroky.push({
      popis: `Po první části zbylo ${mz(d)} celku. Druhá část je ${mz(b)} z tohoto zbytku, ne z celku. Zlomek ze zlomku počítáme násobením.`,
      latex: `\\begin{gathered} ${texDoplnek(a)} \\\\ ${tex(b)} \\text{ z } ${tex(d)} = ${tex(b)} \\cdot ${tex(d)} = ${tex(b2)} \\end{gathered}`,
    });
    celkove = [a, b2];
  }
  let soucet = celkove[0];
  if (celkove.length > 1) {
    const s = texSoucet(celkove);
    soucet = s.soucet;
    kroky.push({ popis: 'Sečteme části celku, které známe.', latex: s.latex });
  }
  if (soucet.c >= soucet.j) throw new Error('Součet částí je aspoň 1, na zbytek nic nezbývá.');
  const f = odecti(jedna, soucet);
  kroky.push({ popis: `Zbytek je ta část celku, která zbývá do ${'$'}1${'$'}.`, latex: texDoplnek(soucet) });
  kroky.push({ popis: `Víme, že zbytek ${mz(f)} celku je ${m(zb)}${sJ(jednotka)}. Hledáme celek z části.` });
  const celek = celekZ(f, zb, kroky, jednotka);
  // zkouška: jednotlivé části v číslech
  const hodnoty = celkove.map((c) => vynasob(c, celek));
  kroky.push({
    popis: `Zkouška: části jsou ${hodnoty.map((h) => m(h)).join(' a ')}${sJ(jednotka)}. Odečteme je od celku a musí zbýt ${m(zb)}.`,
    latex: `${texQ(celek)} - ${hodnoty.map((h) => texQ(h)).join(' - ')} = ${texQ(zb)}`,
  });
  return { zadaniTex: `${texQ(zb)} : ${tex(f)}`, kroky, vysledek: celek, zaverTex: `${texQ(celek)}${texJ(jednotka)}` };
}

const znam = (smer: 'zvyseni' | 'snizeni') => (smer === 'zvyseni' ? '+' : '-');

function zmenaO(z: Zlomek, smer: 'zvyseni' | 'snizeni', puvodni: Zlomek, jednotka?: string): ReseniUlohy {
  overKladny(z, 'Zlomek');
  if (smer === 'snizeni') overPravy(z, 'Zlomek');
  overKladny(puvodni, 'Původní hodnota');
  const kroky: Krok[] = [];
  const zmena = castZ(z, puvodni, kroky, jednotka, `${smer === 'zvyseni' ? 'Zvýšení' : 'Snížení'} je `);
  const nova = smer === 'zvyseni' ? secti(puvodni, zmena) : odecti(puvodni, zmena);
  kroky.push({
    popis: smer === 'zvyseni' ? 'Zvýšení přičteme k původní hodnotě.' : 'Snížení odečteme od původní hodnoty.',
    latex: `${texQ(puvodni)} ${znam(smer)} ${texQ(zmena)} = ${texQ(nova)}`,
  });
  const k = smer === 'zvyseni' ? secti(jedna, z) : odecti(jedna, z);
  kroky.push({
    popis: `Jinak: nová hodnota je ${'$'}1 ${znam(smer)} ${tex(z)} = ${tex(k)}${'$'} původní hodnoty.`,
    latex: `${tex(k)} \\text{ z } ${texQ(puvodni)} = ${texQ(nova)}`,
  });
  return { zadaniTex: `${texQ(puvodni)} ${znam(smer)} ${tex(z)} \\text{ z } ${texQ(puvodni)}`, kroky, vysledek: nova, zaverTex: `${texQ(nova)}${texJ(jednotka)}` };
}

function puvodni(z: Zlomek, smer: 'zvyseni' | 'snizeni', nova: Zlomek, ptame: 'puvodni' | 'rozdil', jednotka?: string): ReseniUlohy {
  overKladny(z, 'Zlomek');
  if (smer === 'snizeni') overPravy(z, 'Zlomek');
  overKladny(nova, 'Nová hodnota');
  const kroky: Krok[] = [];
  const k = smer === 'zvyseni' ? secti(jedna, z) : odecti(jedna, z);
  kroky.push({
    popis: `Původní hodnota je celek, tedy ${'$'}1${'$'}. Po ${smer === 'zvyseni' ? 'zvýšení' : 'snížení'} o ${mz(z)} je nová hodnota ${mz(k)} původní. ${smer === 'zvyseni' ? 'Zvýšení' : 'Snížení'} se počítá z původní hodnoty, ne z nové.`,
    latex: `1 ${znam(smer)} ${tex(z)} = ${tex(k)}`,
  });
  kroky.push({ popis: `Víme, že ${mz(k)} původní hodnoty je ${m(nova)}${sJ(jednotka)}. Hledáme celek z části.` });
  const p = celekZ(k, nova, kroky, jednotka);
  const rozdil = smer === 'zvyseni' ? odecti(nova, p) : odecti(p, nova);
  if (ptame === 'rozdil') {
    kroky.push({
      popis: `${smer === 'zvyseni' ? 'Zvýšení' : 'Snížení'} je rozdíl nové a původní hodnoty.`,
      latex: smer === 'zvyseni' ? `${texQ(nova)} - ${texQ(p)} = ${texQ(rozdil)}` : `${texQ(p)} - ${texQ(nova)} = ${texQ(rozdil)}`,
    });
  }
  kroky.push({
    popis: `Zkouška: ${mz(z)} z ${m(p)} je ${m(rozdil)}${sJ(jednotka)}.`,
    latex: `\\begin{gathered} ${tex(z)} \\text{ z } ${texQ(p)} = ${texQ(rozdil)} \\\\ ${texQ(p)} ${znam(smer)} ${texQ(rozdil)} = ${texQ(nova)} \\end{gathered}`,
  });
  const v = ptame === 'puvodni' ? p : rozdil;
  return { zadaniTex: `${texQ(nova)} : ${tex(k)}`, kroky, vysledek: v, zaverTex: `${texQ(v)}${texJ(jednotka)}` };
}

// ---------------------------------------------------------------------------

/** Vyřeší slovní úlohu daného typu a vrátí postup. Při nesmyslném zadání vyhodí chybu s vysvětlením. */
export function resUlohu(u: ZadaniUlohy): ReseniUlohy {
  switch (u.typ) {
    case 'castZCelku':
      return castZCelku(u.zlomek, u.celek, u.jednotka);
    case 'jakaCast':
      return jakaCast(u.cast, u.celek);
    case 'zbyvajiciCast':
      return zbyvajiciCast(u.casti);
    case 'zbytek':
      return zbytek(u.zlomek, u.celek, u.jednotka);
    case 'celekZCasti':
      return celekZCasti(u.zlomek, u.cast, u.jednotka);
    case 'castZeZbytku':
      return castZeZbytku(u.celek, u.prvni, u.druhy, u.jednotka);
    case 'celekZeZbytku':
      return celekZeZbytku(u.casti, !!u.zeZbytku, u.zbytek, u.jednotka);
    case 'zmenaO':
      return zmenaO(u.zlomek, u.smer, u.puvodni, u.jednotka);
    case 'puvodni':
      return puvodni(u.zlomek, u.smer, u.nova, u.ptame, u.jednotka);
  }
}

// ---------------------------------------------------------------------------
// Zadání zapsané textem (řešené příklady ve výkladu, kalkulačka)

/** Zadání úlohy, kde jsou čísla zapsaná textem: zlomek „3/4“, smíšené číslo „2 1/2“, celé číslo „48“. */
export type ZadaniTextem = { typ: TypUlohy; casti?: string[] } & Record<string, unknown>;

const CISELNA_POLE = ['zlomek', 'celek', 'cast', 'prvni', 'druhy', 'zbytek', 'puvodni', 'nova'] as const;

/** Přečte číslo zapsané textem; vrací null, když zápisu nerozumí. */
export function prectiCislo(s: string): Zlomek | null {
  const t = s.trim().replace(/[−–]/g, '-').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ');
  let x = t.match(/^(\d+)$/);
  if (x) return zl(Number(x[1]));
  x = t.match(/^(\d+)\/(\d+)$/);
  if (x) return Number(x[2]) === 0 ? null : zkrat(zl(Number(x[1]), Number(x[2])));
  x = t.match(/^(\d+) (\d+)\/(\d+)$/);
  if (x) return Number(x[3]) === 0 ? null : zkrat(zl(Number(x[1]) * Number(x[3]) + Number(x[2]), Number(x[3])));
  return null;
}

/**
 * Převede zadání s čísly zapsanými textem na ZadaniUlohy. Když některé číslo nejde přečíst,
 * vyhodí chybu s názvem pole.
 */
export function prectiZadani(z: ZadaniTextem): ZadaniUlohy {
  const out: Record<string, unknown> = { ...z };
  for (const k of CISELNA_POLE) {
    if (z[k] === undefined) continue;
    const v = prectiCislo(String(z[k]));
    if (!v) throw new Error(`Nerozumím zápisu „${String(z[k])}“. Zlomek piš jako 3/4, smíšené číslo jako 2 1/2, celé číslo jako 48.`);
    out[k] = v;
  }
  if (z.casti) {
    out.casti = z.casti.map((s) => {
      const v = prectiCislo(s);
      if (!v) throw new Error(`Nerozumím zápisu „${s}“. Části piš jako zlomky oddělené čárkou nebo středníkem, třeba 1/4; 3/8.`);
      return v;
    });
  }
  return out as ZadaniUlohy;
}
