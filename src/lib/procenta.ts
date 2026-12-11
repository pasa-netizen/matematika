// Procenta a promile (téma 2.47): procentová část, základ, počet procent, zvýšení a snížení o daný
// počet procent, původní hodnota, o kolik procent se hodnota změnila, dvě změny po sobě, převody mezi
// procenty, zlomky a desetinnými čísly, promile. Počítá se přesně (zlomky v BigInt).
//
// Ověřeno ze zdrojů, které se shodují:
//   - A. Šteflíčková, Slovní úlohy s procenty, bakalářská práce, PedF UK Praha 2010 (vedoucí
//     J. Novotná): „1 % odpovídá setině celku. Celku – tedy jedné jednotce – odpovídá 100 %.“,
//     „promile – ‰, což je jedna tisícina celku“, „Základ (z) je celek, který dělíme na části.
//     Procentová část (č) je část celku ve stejných jednotkách jako celek, kterou vyjadřujeme
//     procenty. Počet procent (p) je vyjádření procentové části v procentech.“; tři postupy: přes
//     jedno procento (nebo jiný počet procent), trojčlenka („vždy o úměrnost přímou“) a rovnice
//     (p % = p · 0,01); příklady z učebnic: házenkář 60 % … 9 střel → 15 (Žůrek), Maďarsko 5 % z 5 mil.
//     ha = 0,25 mil. ha (Běloun), žehlička 1 250 Kč zlevněná o 12 % → 88 % → 1 100 Kč (Novotná a kol.),
//     stromy stouply o 50 % na 300 → 150 % … 300, 50 % … 100 (Koman a kol.), Alena 34 bodů ze 40 → 85 %
//     (Koman a kol.), halenka 650 Kč → 455 Kč, zlevněná o 30 %, jablka 67 kg po 12 Kč se slevou 5 %
//     → 763,80 Kč (Odvárko, Kadleček), narozené děti klesly na 75 %, pokles 30 000 → 120 000 a 90 000,
//     telefon zlevněný o 20 % a pak o 25 % za 5 160 Kč → 8 600 Kč, rádio 4 400 Kč zdražené o 20 %
//     a zlevněné o 20 % → 4 224 Kč, tedy o 4 % levnější („nesprávné přesvědčení, že … se cena vrátila
//     na původní hodnotu“), Jana o 5 bodů víc než Honza a 125 % jeho bodů → 20 a 25 bodů;
//   - T. Broncová, Strategie řešení slovních úloh s procenty, diplomová práce, PedF UK Praha 2026
//     (podle učebnic Odvárko, Kadleček 2013 a Herman 1995): „1 % ze z = z : 100 = z/100 = 1/100 · z
//     = 0,01 · z“, č = p · z/100, z = 100 · č/p, p = 100 · č/z; „Kolikrát se zvětší počet procent,
//     tolikrát se zvětší procentová část.“, „pokud je počet procent větší než 100, pak je procentová
//     část větší než základ“; provaz 70 cm, ustřiženo 20 % → 14 cm (přes 1 %, přes 10 %, pětinou,
//     úsečkovým modelem); lízátko 12 Kč → 15 Kč, o 25 %; zvýšení o 25 % na 100 → 80 (častá chyba
//     100 − 25 = 75); hrozny ztratily 75 % hmotnosti, rozinky 250 g → 25 % … 250 g, 1 000 g; záměna
//     75 % za 75 žáků;
//   - Wikipedie (cs), Procento: „bezrozměrová jednotka, rovná jedné setině“, 45 % = 45/100 = 0,45,
//     0,45 · 20 = 9, zdražení o 15 %: 1,15krát (100 Kč → 115 Kč), sleva 15 %: 0,85krát, 125 %
//     průměru 200 je 250, 200 % je dvojnásobek, zdražení o 10 % a zlevnění o 10 % dá 99 %; Promile:
//     „jedna desetina procenta, tzn. jiný název pro jednu tisícinu“, stoupání trati 20 ‰ = 20 m na
//     1 km, 7 ‰ novorozenců = 7 z tisíce;
//   - zápis: „10 %“ (deset procent) s mezerou, „10%“ (desetiprocentní) bez mezery (Wikipedie,
//     NPI ČR: Typografie pro digitální výuku);
//   - RVP ZV 2025, MAT-MAT-001-ZV9-003 „Vysvětlí význam procent na příkladu. Vyjádří vztah části
//     a celku pomocí procent.“, MAT-MAT-005-ZV9-016 „Řeší reálné problémy pomocí poměru, úměry
//     a procent.“

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rovnaR, rozvoj, texR, texZlomek, textR, zalom, type R } from './mocniny-deseti.ts';
import { zaokrouhli } from './jednotky.ts';
import { prectiUdajUm, type Udaj } from './umernost.ts';

export class ChybaPr extends Error {}

/** Procenta (setiny), nebo promile (tisíciny). */
export type Mira = 'procento' | 'promile';
const CELEK: Record<Mira, R> = { procento: r(100), promile: r(1000) };

// ---------------------------------------------------------------------------
// Čísla a zápis

const konecne = (x: R) => rozvoj(x) !== null;
/** Výsledek v LaTeXu: přesně, nebo zlomek ≐ zaokrouhlení na setiny. */
export const texVysl = (x: R) => (konecne(x) ? texR(x) : `${texZlomek(x)} \\doteq ${texR(zaokrouhli(x, 2))}`);
export const textVysl = (x: R) => (konecne(x) ? textR(x) : `asi ${textR(zaokrouhli(x, 2))}`);
/** Číslo do dalšího výpočtu: desetinné, nebo zlomek. */
const texC = (x: R) => (konecne(x) ? texR(x) : texZlomek(x));
/** Zaokrouhlený výsledek (na setiny), když není konečný. */
const zaokr = (x: R) => (konecne(x) ? x : zaokrouhli(x, 2));
const rovna = (x: R) => (konecne(x) ? '=' : '\\doteq');

/** Počet procent (promile) v LaTeXu: 25\,\%, 3\,\text{‰}. */
export const texP = (p: R, m: Mira = 'procento') => `${texR(p)}\\,${m === 'procento' ? '\\%' : '\\text{‰}'}`;
/** Počet procent (promile) do věty: „25 %“. */
export const textP = (p: R, m: Mira = 'procento') => `${textR(p)}\u00a0${m === 'procento' ? '%' : '‰'}`;
/** Jednotka za číslem v LaTeXu. */
const texT = (t?: string) => (t ? `\\ \\text{${t}}` : '');
const textT = (t?: string) => (t ? ` ${t}` : '');
const texU = (u: Udaj) => `${texR(u.x)}${texT(u.t)}`;
const textU = (u: Udaj) => `${textR(u.x)}${textT(u.t)}`;

const STO = r(100);
const sto = (m: Mira) => CELEK[m];
const textSto = (m: Mira) => (m === 'procento' ? '100\u00a0%' : '1\u00a0000\u00a0‰');
const setina = (m: Mira) => (m === 'procento' ? 'setina' : 'tisícina');
const stem = (m: Mira) => (m === 'procento' ? 'stem' : 'tisícem');
const stokrat = (m: Mira) => (m === 'procento' ? 'stokrát' : 'tisíckrát');
const jedno = (m: Mira) => (m === 'procento' ? '1\u00a0%' : '1\u00a0‰');
const texJedno = (m: Mira) => texP(r(1), m);
const procent = (m: Mira) => (m === 'procento' ? 'procent' : 'promile');

/** Přibližná šířka LaTeXu ve znacích. */
const sirka = (t: string) => t.replace(/\\(cdot|qquad)/g, '·').replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1').replace(/\\[a-z]+|[{}\\ ]/g, '').length;

/** Krok postupu; výpočty vedle sebe (\qquad) dá pod sebe, když se nevejdou na telefon. */
export const k = (popis: string, latex?: string): Krok => {
  if (!latex) return { popis };
  if (latex.includes('\\begin{array}')) return { popis, latex };
  if (latex.includes(' \\qquad ') && sirka(latex) > 18) return { popis, latex: `\\begin{gathered} ${latex.split(' \\qquad ').join(' \\\\ ')} \\end{gathered}` };
  return { popis, latex: zalom(latex, 22) };
};

/** Zápis „100 % … 350 Kč, 20 % … x“ pod sebe (jako u trojčlenky). */
export function texSchema(radky: [string, string][]): string {
  return `\\begin{array}{rl} ${radky.map(([a, b]) => `${a} & \\ldots\\ ${b}`).join(' \\\\ ')} \\end{array}`;
}

/** Zlomek, kterým se dá počet procent nahradit (50 % = 1/2, 75 % = 3/4), když má malý jmenovatel. */
export function hezkyZlomek(p: R, m: Mira = 'procento'): R | null {
  const z = delR(p, sto(m));
  if (z.c <= 0n || z.j === 1n || z.j > 10n) return null;
  return z;
}
const NAZVY_ZLOMKU: Record<string, string> = {
  '1/2': 'polovina',
  '1/3': 'třetina',
  '1/4': 'čtvrtina',
  '3/4': 'tři čtvrtiny',
  '1/5': 'pětina',
  '2/5': 'dvě pětiny',
  '3/5': 'tři pětiny',
  '4/5': 'čtyři pětiny',
  '1/10': 'desetina',
  '1/8': 'osmina',
  '1/6': 'šestina',
};

// ---------------------------------------------------------------------------
// Řešení

export interface ReseniPr extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** hledané číslo */
  vysl: R;
}

function kladne(x: R, co: string) {
  if (x.c <= 0n) throw new ChybaPr(`${co} musí být kladné číslo.`);
}

/** Procentová část: kolik je p % (‰) ze základu z. */
export function castPostup(z: Udaj, p: R, m: Mira = 'procento'): ReseniPr {
  kladne(z.x, 'Základ');
  kladne(p, `Počet ${procent(m)}`);
  const jedna = delR(z.x, sto(m));
  const c = kratR(jedna, p);
  const zadaniTex = `${texP(p, m)} \\text{ z } ${texU(z)}`;
  const kroky: Krok[] = [
    k(`Základ je celek, ${textU(z)}. To je ${textSto(m)}. Hledáš procentovou část, tedy kolik je ${textP(p, m)} ze základu:`, texSchema([[texP(sto(m), m), texU(z)], [texP(p, m), 'x']])),
    k(`Nejdřív zjisti, kolik je ${jedno(m)}. Je to ${setina(m)} základu, a tak základ vyděl ${stem(m)}:`, `${texJedno(m)} \\text{ z } ${texR(z.x)} = ${texR(z.x)} : ${texR(sto(m))} = ${texR(jedna)}`),
  ];
  if (!rovnaR(p, r(1))) kroky.push(k(`${textP(p, m)} je ${textR(p)}krát víc než ${jedno(m)}:`, `${texP(p, m)} \\text{ z } ${texR(z.x)} = ${texR(jedna)} \\cdot ${texR(p)} = ${texR(c)}`));
  const des = delR(p, sto(m));
  kroky.push(k(`Jinak: zapiš ${textP(p, m)} desetinným číslem a vynásob jím základ:`, `${texP(p, m)} = \\frac{${texR(p)}}{${texR(sto(m))}} = ${texR(des)} \\qquad ${texR(des)} \\cdot ${texR(z.x)} = ${texR(c)}`));
  const hz = hezkyZlomek(p, m);
  if (hz && m === 'procento') {
    const nazev = NAZVY_ZLOMKU[`${hz.c}/${hz.j}`];
    kroky.push(
      k(
        `Nebo zlomkem: ${textP(p, m)} je ${nazev ?? `$${texZlomek(hz)}$`} celku.${hz.c === 1n ? ` Stačí vydělit základ ${hz.j}:` : ` Vyděl základ ${hz.j} a vynásob ${hz.c}:`}`,
        `${texP(p, m)} = ${texZlomek(hz)} \\qquad ${texZlomek(hz)} \\text{ z } ${texR(z.x)} = ${texR(z.x)} : ${hz.j}${hz.c === 1n ? '' : ` \\cdot ${hz.c}`} = ${texR(c)}`,
      ),
    );
  }
  const vs = porovnejR(p, sto(m));
  kroky.push(
    k(
      vs < 0
        ? `Dává to smysl? Procent je méně než ${textSto(m)}, a tak musí část vyjít menší než základ: ${textR(c)} < ${textR(z.x)} ✓`
        : vs > 0
          ? `Dává to smysl? Procent je víc než ${textSto(m)}, a tak musí část vyjít větší než základ: ${textR(c)} > ${textR(z.x)} ✓`
          : `Dává to smysl? ${textSto(m)} je celý základ ✓`,
    ),
  );
  return { zadaniTex, kroky, zaverTex: `č = ${texR(c)}${texT(z.t)}`, vysl: c };
}

/** Základ: celek, ze kterého je část c právě p % (‰). */
export function zakladPostup(c: Udaj, p: R, m: Mira = 'procento'): ReseniPr {
  kladne(c.x, 'Procentová část');
  kladne(p, `Počet ${procent(m)}`);
  const jedna = delR(c.x, p);
  const z = kratR(jedna, sto(m));
  const zadaniTex = `${texP(p, m)} \\ldots\\ ${texU(c)}`;
  const kroky: Krok[] = [
    k(`${textP(p, m)} základu je ${textU(c)}. Celý základ je ${textSto(m)}. Hledáš základ:`, texSchema([[texP(p, m), texU(c)], [texP(sto(m), m), 'x']])),
  ];
  if (!rovnaR(p, r(1))) kroky.push(k(`Nejdřív zjisti, kolik je ${jedno(m)}: procentovou část vyděl počtem ${procent(m)}.`, `${texR(c.x)} : ${texR(p)} = ${texVysl(jedna)}`));
  kroky.push(k(`Základ je ${textSto(m)}, tedy ${stokrat(m)} víc než ${jedno(m)}:`, `${texC(jedna)} \\cdot ${texR(sto(m))} = ${texVysl(z)}`));
  kroky.push(
    k(
      `Totéž trojčlenkou: kolikrát víc ${procent(m)}, tolikrát větší část (přímá úměrnost, šipky míří stejně). Úměra je $x : ${texR(c.x)} = ${texR(sto(m))} : ${texR(p)}$, a tak:`,
      `x = \\frac{${texR(c.x)} \\cdot ${texR(sto(m))}}{${texR(p)}} = ${texVysl(z)}`,
    ),
  );
  const vs = porovnejR(p, sto(m));
  if (vs > 0) kroky.push(k(`Pozor: ${procent(m)} je víc než ${textSto(m)}, a tak je základ menší než daná část ✓`));
  else if (vs < 0) kroky.push(k(`Dává to smysl? Část je jen ${textP(p, m)}, a tak musí základ vyjít větší než ${textU(c)} ✓`));
  if (konecne(z)) kroky.push(k(`Zkouška: ${textP(p, m)} z ${textR(z)} musí být ${textR(c.x)}.`, `${texP(p, m)} \\text{ z } ${texR(z)} = ${texR(c.x)}`));
  return { zadaniTex, kroky, zaverTex: `z ${rovna(z)} ${texR(zaokr(z))}${texT(c.t)}`, vysl: z };
}

/** Počet procent (promile): kolik procent je část c ze základu z. */
export function pocetPostup(c: Udaj, z: Udaj, m: Mira = 'procento'): ReseniPr {
  kladne(z.x, 'Základ');
  if (c.x.c < 0n) throw new ChybaPr('Procentová část nesmí být záporná.');
  const jedna = delR(z.x, sto(m));
  const p = delR(kratR(c.x, sto(m)), z.x);
  const podil = delR(c.x, z.x);
  const zadaniTex = `\\frac{${texR(c.x)}}{${texR(z.x)}}`;
  const kroky: Krok[] = [
    k(`Základ (${textSto(m)}) je ${textU(z)}, procentová část je ${textU(c)}. Hledáš, kolik ${procent(m)} je část ze základu:`, texSchema([[texP(sto(m), m), texU(z)], [`x\\,${m === 'procento' ? '\\%' : '\\text{‰}'}`, texU(c)]])),
    k(`${jedno(m)} základu je jeho ${setina(m)}:`, `${texR(z.x)} : ${texR(sto(m))} = ${texR(jedna)}`),
    k(`Kolikrát se ${jedno(m)} vejde do procentové části? Tolik je ${procent(m)}:`, `${texR(c.x)} : ${texR(jedna)} = ${texVysl(p)}`),
  ];
  const texPod = konecne(podil) ? texR(podil) : texR(zaokrouhli(podil, m === 'procento' ? 4 : 5));
  kroky.push(
    k(
      `Jinak: vyjádři část zlomkem (část lomeno základ) a převeď ho na ${m === 'procento' ? 'setiny' : 'tisíciny'}:`,
      konecne(p) ? `\\frac{${texR(c.x)}}{${texR(z.x)}} = ${texR(podil)} = ${texP(p, m)}` : `\\frac{${texR(c.x)}}{${texR(z.x)}} \\doteq ${texPod} \\doteq ${texP(zaokrouhli(p, 2), m)}`,
    ),
  );
  const vs = porovnejR(c.x, z.x);
  kroky.push(
    k(
      vs < 0
        ? `Dává to smysl? Část je menší než základ, a tak musí vyjít méně než ${textSto(m)} ✓`
        : vs > 0
          ? `Dává to smysl? Část je větší než základ, a tak musí vyjít víc než ${textSto(m)} ✓`
          : `Část je stejná jako základ, to je ${textSto(m)} ✓`,
    ),
  );
  return { zadaniTex, kroky, zaverTex: `p ${rovna(p)} ${texP(zaokr(p), m)}`, vysl: p };
}

export type Smer = 'zvys' | 'sniz';
const textZmeny = (s: Smer) => (s === 'zvys' ? 'zvýšení' : 'snížení');

/** Nová hodnota po zvýšení nebo snížení o p %. */
export function zmenaPostup(z: Udaj, p: R, smer: Smer): ReseniPr {
  kladne(z.x, 'Původní hodnota');
  kladne(p, 'Počet procent');
  if (smer === 'sniz' && porovnejR(p, STO) > 0) throw new ChybaPr('Snížit o víc než 100 % nejde: hodnota by byla záporná.');
  const q = smer === 'zvys' ? plusR(STO, p) : minusR(STO, p);
  const jedna = delR(z.x, STO);
  const novy = kratR(jedna, q);
  const zmena = kratR(jedna, p);
  const zn = smer === 'zvys' ? '+' : '-';
  const zadaniTex = `${texU(z)}\\ ${zn}\\ ${texP(p)}`;
  const kroky: Krok[] = [
    k(
      `Původní hodnota je základ, tedy 100 %. ${smer === 'zvys' ? 'Zvýšení' : 'Snížení'} o ${textP(p)} znamená, že nová hodnota je ${textP(q)} původní:`,
      `100\\,\\% ${zn} ${texP(p)} = ${texP(q)}`,
    ),
    k(`Spočítej ${textP(q)} z ${textU(z)} přes 1 %:`, `1\\,\\% \\text{ z } ${texR(z.x)} = ${texR(z.x)} : 100 = ${texR(jedna)} \\qquad ${texP(q)} \\text{ z } ${texR(z.x)} = ${texR(jedna)} \\cdot ${texR(q)} = ${texR(novy)}`),
    k(
      `Jinak: nejdřív spočítej, o kolik se hodnota ${smer === 'zvys' ? 'zvýší' : 'sníží'} (${textP(p)} z ${textR(z.x)}), a pak ${smer === 'zvys' ? 'to přičti' : 'to odečti'}:`,
      `${texP(p)} \\text{ z } ${texR(z.x)} = ${texR(zmena)} \\qquad ${texR(z.x)} ${zn} ${texR(zmena)} = ${texR(novy)}`,
    ),
    k(`Nebo jedním násobením: ${textP(q)} je ${textR(delR(q, STO))}, a tak:`, `${texR(z.x)} \\cdot ${texR(delR(q, STO))} = ${texR(novy)}`),
    k(`Dává to smysl? Po ${textZmeny(smer)} musí nová hodnota vyjít ${smer === 'zvys' ? 'větší' : 'menší'} než původní ${textU(z)} ✓`),
  ];
  return { zadaniTex, kroky, zaverTex: `x = ${texR(novy)}${texT(z.t)}`, vysl: novy };
}

/** Původní hodnota (základ), když známe hodnotu po zvýšení nebo snížení o p %. */
export function puvodniPostup(nova: Udaj, p: R, smer: Smer): ReseniPr {
  kladne(nova.x, 'Nová hodnota');
  kladne(p, 'Počet procent');
  if (smer === 'sniz' && porovnejR(p, STO) >= 0) throw new ChybaPr('Po snížení o 100 % a víc by nezbylo nic: počet procent musí být menší než 100.');
  const q = smer === 'zvys' ? plusR(STO, p) : minusR(STO, p);
  const jedna = delR(nova.x, q);
  const z = kratR(jedna, STO);
  const zn = smer === 'zvys' ? '+' : '-';
  const spatne = smer === 'zvys' ? minusR(nova.x, delR(kratR(nova.x, p), STO)) : plusR(nova.x, delR(kratR(nova.x, p), STO));
  const zadaniTex = `${texP(q)} \\ldots\\ ${texU(nova)}`;
  const kroky: Krok[] = [
    k(
      `Procenta se počítají z původní hodnoty: ta je základ, 100 %. Po ${textZmeny(smer)} o ${textP(p)} je nová hodnota ${textP(q)} původní:`,
      `100\\,\\% ${zn} ${texP(p)} = ${texP(q)}`,
    ),
    k(`Teď víš, že ${textP(q)} původní hodnoty je ${textU(nova)}. Hledáš 100 %:`, texSchema([[texP(q), texU(nova)], ['100\\,\\%', 'x']])),
    k(`Kolik je 1 %? Vyděl ${textR(nova.x)} číslem ${textR(q)}:`, `${texR(nova.x)} : ${texR(q)} = ${texVysl(jedna)}`),
    k('Původní hodnota je 100 %, tedy stokrát víc:', `${texC(jedna)} \\cdot 100 = ${texVysl(z)}`),
    k(
      `Pozor: nesmíš ${smer === 'zvys' ? 'odečíst' : 'přičíst'} ${textP(p)} z nové hodnoty. Tak by vyšlo ${textVysl(spatne)}, ale ${textP(p)} se počítá z původní hodnoty, ne z nové.`,
    ),
  ];
  if (konecne(z)) kroky.push(k(`Zkouška: ${textP(q)} z ${textR(z)} musí být ${textR(nova.x)}.`, `${texP(q)} \\text{ z } ${texR(z)} = ${texR(nova.x)}`));
  return { zadaniTex, kroky, zaverTex: `z ${rovna(z)} ${texR(zaokr(z))}${texT(nova.t)}`, vysl: z };
}

/** O kolik procent se hodnota změnila (zvýšila nebo snížila). */
export function oKolikPostup(stara: Udaj, nova: Udaj): ReseniPr & { smer: Smer } {
  kladne(stara.x, 'Původní hodnota');
  if (nova.x.c < 0n) throw new ChybaPr('Nová hodnota nesmí být záporná.');
  const vs = porovnejR(nova.x, stara.x);
  if (vs === 0) throw new ChybaPr('Hodnota se nezměnila: změna je 0 %.');
  const smer: Smer = vs > 0 ? 'zvys' : 'sniz';
  const rozdil = vs > 0 ? minusR(nova.x, stara.x) : minusR(stara.x, nova.x);
  const p = delR(kratR(rozdil, STO), stara.x);
  const q = delR(kratR(nova.x, STO), stara.x);
  const zadaniTex = `${texU(stara)} \\to ${texU(nova)}`;
  const kroky: Krok[] = [
    k(`Procenta změny se počítají z původní hodnoty. Základ (100 %) je ${textU(stara)}. Nejdřív zjisti, o kolik se hodnota ${smer === 'zvys' ? 'zvýšila' : 'snížila'}:`, vs > 0 ? `${texR(nova.x)} - ${texR(stara.x)} = ${texR(rozdil)}` : `${texR(stara.x)} - ${texR(nova.x)} = ${texR(rozdil)}`),
    k(
      `Kolik procent je ${textR(rozdil)} z ${textR(stara.x)}? Vyděl rozdíl původní hodnotou a převeď na setiny:`,
      konecne(p) ? `\\frac{${texR(rozdil)}}{${texR(stara.x)}} = ${texR(delR(rozdil, stara.x))} = ${texP(p)}` : `\\frac{${texR(rozdil)}}{${texR(stara.x)}} \\doteq ${texR(zaokrouhli(delR(rozdil, stara.x), 4))} \\doteq ${texP(zaokrouhli(p, 2))}`,
    ),
  ];
  if (konecne(q)) {
    kroky.push(
      k(
        `Jinak: nová hodnota je ${textP(q)} původní. Rozdíl proti 100 % je hledaná změna:`,
        `\\frac{${texR(nova.x)}}{${texR(stara.x)}} = ${texR(delR(nova.x, stara.x))} = ${texP(q)} \\qquad ${vs > 0 ? `${texP(q)} - 100\\,\\%` : `100\\,\\% - ${texP(q)}`} = ${texP(p)}`,
      ),
    );
  }
  kroky.push(k(`Pozor: dělíš původní hodnotou ${textR(stara.x)}, ne novou. Hodnota se ${smer === 'zvys' ? 'zvýšila' : 'snížila'} o ${textP(zaokr(p))}${konecne(p) ? '' : ' (zaokrouhleno)'}.`));
  return { zadaniTex, kroky, zaverTex: `p ${rovna(p)} ${texP(zaokr(p))}`, vysl: p, smer };
}

/** Změna o p procent se znaménkem: +20 je zvýšení o 20 %, −25 snížení o 25 %. */
export type Zmena = R;

/** Dvě (i víc) změny po sobě: každá se počítá z hodnoty po předchozí změně. */
export function postupnaPostup(z: Udaj, zmeny: Zmena[], ptam: 'hodnota' | 'procenta' = 'procenta'): ReseniPr & { hodnota: R; celkem: R } {
  kladne(z.x, 'Původní hodnota');
  if (zmeny.length < 2) throw new ChybaPr('Zadej aspoň dvě změny, třeba +20 a −20.');
  if (zmeny.some((x) => x.c === 0n)) throw new ChybaPr('Změna o 0 % není změna.');
  if (zmeny.some((x) => porovnejR(x, r(-100)) <= 0)) throw new ChybaPr('Snížit o 100 % a víc nejde.');
  let h = z.x;
  const kroky: Krok[] = [];
  let soucin = r(1);
  zmeny.forEach((x, i) => {
    const q = plusR(STO, x);
    const kq = delR(q, STO);
    const nova = kratR(h, kq);
    const kolik = x.c > 0n ? x : r(-x.c, x.j);
    kroky.push(
      k(
        `${i + 1}. změna: ${x.c > 0n ? 'zvýšení' : 'snížení'} o ${textP(kolik)} z ${i === 0 ? 'původní hodnoty' : 'hodnoty po předchozí změně'} ${textR(h)}. Nová hodnota je ${textP(q)} té předchozí, a tak předchozí hodnotu vynásob číslem ${textR(kq)}:`,
        `${texR(h)} \\cdot ${texR(kq)} = ${texR(nova)}`,
      ),
    );
    soucin = kratR(soucin, kq);
    h = nova;
  });
  const celkem = kratR(soucin, STO);
  const zmenaC = minusR(celkem, STO);
  kroky.push(
    k(
      'Celkem: porovnej konečnou hodnotu s původní (100 %). Totéž dá součin všech násobitelů:',
      `\\frac{${texR(h)}}{${texR(z.x)}} = ${zmeny.map((x) => texR(delR(plusR(STO, x), STO))).join(' \\cdot ')} = ${texR(soucin)} = ${texP(celkem)}`,
    ),
  );
  const vs = zmenaC.c;
  kroky.push(
    vs === 0n
      ? k('Hodnota je nakonec stejná jako na začátku.')
      : k(
          `Konečná hodnota je ${textP(celkem)} původní, tedy celkem ${vs > 0n ? 'vyšší' : 'nižší'} o:`,
          vs > 0n ? `${texP(celkem)} - 100\\,\\% = ${texP(zmenaC)}` : `100\\,\\% - ${texP(celkem)} = ${texP(r(-zmenaC.c, zmenaC.j))}`,
        ),
  );
  if (zmeny.length === 2 && rovnaR(zmeny[0], r(-zmeny[1].c, zmeny[1].j))) {
    kroky.push(k(`Pozor: zvýšení a snížení o stejný počet procent se nevyruší. Druhá změna se počítá z jiného základu (z ${textR(kratR(z.x, delR(plusR(STO, zmeny[0]), STO)))}, ne z ${textR(z.x)}).`));
  }
  const kolikC = vs >= 0n ? zmenaC : r(-zmenaC.c, zmenaC.j);
  const zaverTex = ptam === 'hodnota' ? `x = ${texR(h)}${texT(z.t)}` : `p = ${texP(kolikC)}`;
  const zadaniTex = `${texU(z)}\\ ${zmeny.map((x) => `${x.c > 0n ? '+' : '-'}\\ ${texP(x.c > 0n ? x : r(-x.c, x.j))}`).join('\\ ')}`;
  return { zadaniTex, kroky, zaverTex, vysl: ptam === 'hodnota' ? h : kolikC, hodnota: h, celkem };
}

// ---------------------------------------------------------------------------
// Převody

export type Prevod = { typ: 'procenta'; x: R; m: Mira } | { typ: 'desetinne'; x: R } | { typ: 'zlomek'; x: R };

/** Číslo k převodu: „35 %“, „4,5 %“, „3 ‰“, „0,35“, „3/8“. */
export function prectiPrevod(vstup: string): Prevod | null {
  const s = vstup.trim().replace(/\s+/g, ' ');
  const mp = s.match(/^(.+?)\s*(%|‰|procent[a-z]*|promile)$/);
  if (mp) {
    const x = prectiCislo(mp[1]);
    return x ? { typ: 'procenta', x, m: mp[2] === '‰' || mp[2] === 'promile' ? 'promile' : 'procento' } : null;
  }
  const mz = s.match(/^(\d+)\s*\/\s*(\d+)$/);
  if (mz) return Number(mz[2]) === 0 ? null : { typ: 'zlomek', x: r(BigInt(mz[1]), BigInt(mz[2])) };
  const x = prectiCislo(s);
  return x ? { typ: 'desetinne', x } : null;
}

/** Převod: procenta (promile) na zlomek a desetinné číslo, desetinné číslo nebo zlomek na procenta. */
export function prevodPostup(v: Prevod): ReseniPr & { procenta: R; hodnota: R } {
  if (v.x.c < 0n) throw new ChybaPr('Převádím jen kladná čísla a nulu.');
  const kroky: Krok[] = [];
  if (v.typ === 'procenta') {
    const D = sto(v.m);
    const h = delR(v.x, D);
    const zadaniTex = texP(v.x, v.m);
    kroky.push(k(`${v.m === 'procento' ? 'Procento' : 'Promile'} je ${setina(v.m)} celku: ${textP(v.x, v.m)} je ${textR(v.x)} ${v.m === 'procento' ? 'setin' : 'tisícin'}.`, `${texP(v.x, v.m)} = \\frac{${texR(v.x)}}{${texR(D)}}`));
    let jm = D;
    let cit = v.x;
    if (v.x.j !== 1n) {
      const N = r(10n ** BigInt(rozvoj(v.x)!.des.length));
      jm = kratR(D, N);
      cit = kratR(v.x, N);
      kroky.push(k('Desetinné číslo v čitateli odstraň: rozšiř zlomek.', `\\frac{${texR(v.x)}}{${texR(D)}} = \\frac{${texR(kratR(v.x, N))}}{${texR(jm)}}`));
    }
    if (!rovnaR(r(h.j), jm)) kroky.push(k(h.j === 1n ? 'Zlomek je celé číslo:' : 'Zkrať na základní tvar:', `\\frac{${texR(cit)}}{${texR(jm)}} = ${texZlomek(h)}`));
    kroky.push(k(`Jako desetinné číslo: dělit ${v.m === 'procento' ? 'stem' : 'tisícem'} znamená posunout desetinnou čárku o ${v.m === 'procento' ? 'dvě místa' : 'tři místa'} doleva.`, `${texR(v.x)} : ${texR(D)} = ${texR(h)}`));
    if (v.m === 'procento') kroky.push(k('Pro zajímavost v promile: 1 % = 10 ‰.', `${texP(v.x)} = ${texP(kratR(v.x, r(10)), 'promile')}`));
    else kroky.push(k('V procentech: 10 ‰ = 1 %.', `${texP(v.x, 'promile')} = ${texP(delR(v.x, r(10)))}`));
    return { zadaniTex, kroky, zaverTex: `${texP(v.x, v.m)} = ${texZlomek(h)} = ${texR(h)}`, vysl: h, procenta: v.m === 'procento' ? v.x : delR(v.x, r(10)), hodnota: h };
  }
  const h = v.x;
  const p = kratR(h, STO);
  const zadaniTex = v.typ === 'zlomek' ? texZlomek(h) : texR(h);
  if (v.typ === 'zlomek' && h.j !== 1n) {
    const nasob = 100n % h.j === 0n ? 100n / h.j : null;
    if (nasob) {
      kroky.push(k(`Procenta jsou setiny. Rozšiř zlomek tak, aby měl ve jmenovateli 100 (číslem ${nasob}):`, `${texZlomek(h)} = \\frac{${texR(kratR(r(h.c), r(nasob)))}}{100} = ${texP(p)}`));
      return { zadaniTex, kroky, zaverTex: `${texZlomek(h)} = ${texP(p)}`, vysl: p, procenta: p, hodnota: h };
    }
    kroky.push(
      k(
        `Jmenovatel ${h.j} nejde rozšířit na 100. Vyděl čitatele jmenovatelem:`,
        konecne(h) ? `${texZlomek(h)} = ${h.c} : ${h.j} = ${texR(h)}` : `${texZlomek(h)} = ${h.c} : ${h.j} \\doteq ${texR(zaokrouhli(h, 4))}`,
      ),
    );
  }
  kroky.push(
    k(
      'Desetinné číslo převedeš na procenta násobením stem: posuň desetinnou čárku o dvě místa doprava. Celek, číslo 1, je 100 %.',
      konecne(h) ? `${texR(h)} = \\frac{${texR(p)}}{100} = ${texP(p)}` : `${texR(zaokrouhli(h, 4))} = \\frac{${texR(zaokrouhli(p, 2))}}{100} = ${texP(zaokrouhli(p, 2))}`,
    ),
  );
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} ${rovna(p)} ${texP(zaokr(p))}`, vysl: p, procenta: p, hodnota: h };
}

// ---------------------------------------------------------------------------
// Obrázky

/** Procentový pruh (úsečkový model): základ je 100 %, vyznačená část p %. */
export interface PruhZadani {
  /** počet procent (promile) */
  p: number;
  promile?: boolean;
  /** popisek základu (100 %), např. „350 Kč“, nebo „?“ */
  zaklad: string;
  /** popisek části, nebo „?“ */
  cast: string;
  /** popisek počtu procent, výchozí „20 %“ (nebo „?“) */
  popisP?: string;
}

/** Čtvercová síť s vybarvenými políčky (stovková síť a menší sítě). */
export interface SitZadani {
  radky: number;
  sloupce: number;
  vybarveno: number;
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniPr =
  /** procentová část, např. {{ typ: 'cast', z: '350 Kč', p: '20' }} */
  | { typ: 'cast'; z: string; p: string; promile?: boolean }
  /** základ, např. {{ typ: 'zaklad', c: '9 střel', p: '60' }} */
  | { typ: 'zaklad'; c: string; p: string; promile?: boolean }
  /** počet procent, např. {{ typ: 'pocet', c: '34 bodů', z: '40 bodů' }} */
  | { typ: 'pocet'; c: string; z: string; promile?: boolean }
  /** zvýšení nebo snížení, např. {{ typ: 'zmena', z: '1 250 Kč', p: '12', smer: 'sniz' }} */
  | { typ: 'zmena'; z: string; p: string; smer: Smer }
  /** původní hodnota, např. {{ typ: 'puvodni', nova: '100', p: '25', smer: 'zvys' }} */
  | { typ: 'puvodni'; nova: string; p: string; smer: Smer }
  /** o kolik procent, např. {{ typ: 'oKolik', z: '650 Kč', nova: '455 Kč' }} */
  | { typ: 'oKolik'; z: string; nova: string }
  /** změny po sobě, např. {{ typ: 'postupna', z: '4 400 Kč', zmeny: ['+20', '-20'] }} */
  | { typ: 'postupna'; z: string; zmeny: string[]; ptam?: 'hodnota' | 'procenta' }
  /** převod, např. {{ typ: 'prevod', x: '35 %' }} nebo {{ typ: 'prevod', x: '3/8' }} */
  | { typ: 'prevod'; x: string };

export function udajZVstupu(s: string, co = 'Údaji'): Udaj {
  const u = prectiUdajUm(s.replace(/\s*(%|‰)$/, ''));
  if (!u) throw new ChybaPr(`${co} „${s}“ nerozumím. Napiš číslo a za něj případně jednotku, třeba 350 Kč nebo 70 cm.`);
  return u;
}

/** Počet procent: „20“, „20 %“, „12,5“, „3 ‰“. */
export function procentaZVstupu(s: string): R {
  const x = prectiCislo(s.trim().replace(/\s*(%|‰)$/, ''));
  if (!x) throw new ChybaPr(`Počtu procent „${s}“ nerozumím. Napiš číslo, třeba 20 nebo 12,5.`);
  return x;
}

/** Změna se znaménkem: „+20“, „-25“, „−10 %“. */
export function zmenaZVstupu(s: string): R {
  const t = s.trim().replace(/[−–]/g, '-').replace(/\s*%$/, '').replace(/\s+/g, '');
  const m = t.match(/^([+-])(.+)$/);
  const x = m ? prectiCislo(m[2]) : null;
  if (!m || !x) throw new ChybaPr(`Změně „${s}“ nerozumím. Zvýšení piš se znaménkem plus (+20), snížení s minus (−25).`);
  return m[1] === '-' ? r(-x.c, x.j) : x;
}

const num = (x: R) => Number(x.c) / Number(x.j);
const popisCisla = (x: R, t?: string) => `${textR(x)}${textT(t)}`;

export function resPr(z: ZadaniPr): { r: ReseniPr; titulek: string[]; pruh?: PruhZadani } {
  switch (z.typ) {
    case 'cast': {
      const m: Mira = z.promile ? 'promile' : 'procento';
      const zz = udajZVstupu(z.z, 'Základu');
      const p = procentaZVstupu(z.p);
      const res = castPostup(zz, p, m);
      return { r: res, titulek: [`kolik je ${textP(p, m)} z ${textU(zz)}?`], pruh: { p: num(p), promile: z.promile, zaklad: popisCisla(zz.x, zz.t), cast: '?' } };
    }
    case 'zaklad': {
      const m: Mira = z.promile ? 'promile' : 'procento';
      const c = udajZVstupu(z.c, 'Procentové části');
      const p = procentaZVstupu(z.p);
      const res = zakladPostup(c, p, m);
      return { r: res, titulek: [`${textP(p, m)} je ${textU(c)}, kolik je ${textSto(m)}?`], pruh: { p: num(p), promile: z.promile, zaklad: '?', cast: popisCisla(c.x, c.t) } };
    }
    case 'pocet': {
      const m: Mira = z.promile ? 'promile' : 'procento';
      const c = udajZVstupu(z.c, 'Procentové části');
      const zz = udajZVstupu(z.z, 'Základu');
      const res = pocetPostup(c, zz, m);
      return { r: res, titulek: [`kolik ${procent(m)} je ${textU(c)} z ${textU(zz)}?`], pruh: num(res.vysl) <= (m === 'procento' ? 300 : 3000) ? { p: num(res.vysl), promile: z.promile, zaklad: popisCisla(zz.x, zz.t), cast: popisCisla(c.x, c.t), popisP: '?' } : undefined };
    }
    case 'zmena': {
      const zz = udajZVstupu(z.z, 'Původní hodnotě');
      const p = procentaZVstupu(z.p);
      const res = zmenaPostup(zz, p, z.smer);
      const q = z.smer === 'zvys' ? plusR(STO, p) : minusR(STO, p);
      return { r: res, titulek: [`${z.smer === 'zvys' ? 'zvyš' : 'sniž'} ${textU(zz)} o ${textP(p)}`], pruh: { p: num(q), zaklad: popisCisla(zz.x, zz.t), cast: '?' } };
    }
    case 'puvodni': {
      const nova = udajZVstupu(z.nova, 'Nové hodnotě');
      const p = procentaZVstupu(z.p);
      const res = puvodniPostup(nova, p, z.smer);
      const q = z.smer === 'zvys' ? plusR(STO, p) : minusR(STO, p);
      return { r: res, titulek: [`po ${textZmeny(z.smer)} o ${textP(p)} je hodnota ${textU(nova)}, jaká byla původně?`], pruh: { p: num(q), zaklad: '?', cast: popisCisla(nova.x, nova.t) } };
    }
    case 'oKolik': {
      const s = udajZVstupu(z.z, 'Původní hodnotě');
      const n = udajZVstupu(z.nova, 'Nové hodnotě');
      const res = oKolikPostup(s, n);
      return { r: res, titulek: [`o kolik procent se změnilo ${textU(s)} na ${textU(n)}?`] };
    }
    case 'postupna': {
      const zz = udajZVstupu(z.z, 'Původní hodnotě');
      const zmeny = z.zmeny.map(zmenaZVstupu);
      const res = postupnaPostup(zz, zmeny, z.ptam);
      return { r: res, titulek: [`${textU(zz)}, změny ${zmeny.map((x) => `${x.c > 0n ? '+' : '−'}${textP(x.c > 0n ? x : r(-x.c, x.j))}`).join(', ')}`] };
    }
    case 'prevod': {
      const v = prectiPrevod(z.x);
      if (!v) throw new ChybaPr(`Číslu „${z.x}“ nerozumím. Napiš třeba 35 %, 3 ‰, 0,35 nebo 3/8.`);
      const res = prevodPostup(v);
      return { r: res, titulek: [v.typ === 'procenta' ? `zapiš ${textP(v.x, v.m)} zlomkem a desetinným číslem` : `zapiš ${v.typ === 'zlomek' ? z.x.trim() : textR(v.x)} v procentech`] };
    }
  }
}

// ---------------------------------------------------------------------------
// Kontrola odpovědí: počet procent

/** Hodnota v procentech zapsaná desetinným číslem (0,25 místo 25 %)? */
export function jeBezProcent(spravne: R, x: R, m: Mira = 'procento'): boolean {
  return rovnaR(kratR(x, sto(m)), spravne) && !rovnaR(x, spravne);
}
