// Generátor příkladů k tématu 2.58: lineární funkce, přímá úměrnost jako lineární funkce. Úrovně
// odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-019 „Řeší reálné problémy pomocí funkcí.“):
//   Na začátku  „Rozpozná závislost mezi dvěma veličinami.“, „Vyčte z tabulky nebo grafu závislosti
//               požadované informace.“
//   Na cestě    „Sestaví tabulku vyjadřující vztah závislosti dvou veličin podle daného předpisu.“,
//               „Přiřadí tabulku funkčních hodnot k příslušnému grafu funkce a naopak.“, „Zobrazí
//               lineární funkci graficky a určí průsečíky grafu s osou x a y.“
//   Splněno     „Určí předpis po částech lineární funkce znázorněné grafem …“, „Rozpozná lineární
//               funkci z textu, z grafu a z předpisu.“, „Využívá znalosti o funkcích k řešení reálných
//               problémů.“
// Na webu:
//   1 = Na začátku – hodnota funkce pro dané x, tabulka hodnot podle předpisu, hodnota přečtená
//       z grafu, rostoucí / klesající / konstantní, přímá úměrnost, lineární funkce, nebo ani jedno
//   2 = Na cestě   – průsečík s osou x nebo y, leží bod na grafu? (VŠB: y = −5x + 4 a čtyři body),
//       který graf patří k předpisu, která funkce patří k tabulce, který předpis patří ke grafu,
//       pro které x má funkce danou hodnotu
//   3 = Splněno    – předpis ze dvou bodů (VŠB: A[2; 3], B[−1; 6]; f(1) = −1, f(−1) = 3), předpis
//       z grafu, předpis po částech lineární funkce z lomené čáry, slovní úlohy (taxi, svíčka, nádrž
//       podle VŠB, půjčovna, °C a °F, cesta autem) a rozpoznání přímé úměrnosti z textu

import {
  MOZNOSTI_MONOTONIE,
  dosazeni,
  dvaBodyPostup,
  grafFunkci,
  grafPoCastech,
  hodnotaPostup,
  hodnotaXPostup,
  lf,
  monotoniePostup,
  naGrafuPostup,
  prectiPredpis,
  prusecikyPostup,
  rozpoznejPostup,
  tabulkaPostup,
  tabulkaRozpoznejPostup,
  tc,
  texBod,
  texLF,
  texTabulky,
  texZadaniLF,
  textCisla,
  type BodG,
  type GrafFunkceZadani,
  type LF,
  type ReseniLF,
} from './linearni-funkce.ts';
import { zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Pomocné funkce

const nenula = (r0: Rng, a: number, b: number) => {
  for (;;) {
    const x = r0.cislo(a, b);
    if (x) return x;
  }
};
const num = (z: Zlomek) => z.c / z.j;
const Z = (c: number, j = 1) => zkrat(zl(c, j));

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

/** Člen k·x jako text předpisu: „3x“, „- x“, „+ 2x“. */
function cl(k: number, x: string, prvni: boolean): string {
  if (!k) return '';
  const t = `${Math.abs(k) === 1 && x ? '' : Math.abs(k)}${x}`;
  return prvni ? (k < 0 ? `-${t}` : t) : k < 0 ? ` - ${t}` : ` + ${t}`;
}

/**
 * Předpis s celými k a q v různých zápisech: y = 2x - 3, y = -3 + 2x, y = 5 - x. Zápis s číslem na
 * začátku procvičuje, že směrnice je číslo u x, ne první číslo.
 */
function textPredpisu(r0: Rng, k: number, q: number, x = 'x', y = 'y', obraceny = 0.3): string {
  if (q && k && r0.dalsi() < obraceny) return `${y} = ${q}${cl(k, x, false)}`;
  if (!k) return `${y} = ${q}`;
  return `${y} = ${cl(k, x, true)}${q ? cl(q, '', false) : ''}`;
}

const odpHodnota = (h: Zlomek, des = false): Odpoved => ({ typ: 'hodnota', hodnota: zkrat(h), tex: tc(h, des) });
const odpPredpis = (f: LF, body?: [[Zlomek, Zlomek], [Zlomek, Zlomek]]): Odpoved => ({ typ: 'predpis', k: f.k, q: f.q, x: f.x, y: f.y, body, tex: texLF(f) });

/** Graf bez legendy (předpis by prozradil odpověď). */
function grafBezLegendy(fs: LF[], body: BodG[] = [], jmena?: string[]): GrafFunkceZadani {
  const g = grafFunkci(fs, body, { jmena, legenda: false });
  return g;
}

/** Pevný rozsah os −r … r (graf ke čtení). */
const rozsahR = (g: GrafFunkceZadani, r = 6): GrafFunkceZadani => ({ ...g, x: [-r, r], y: [-r, r] });

const NAP_DOSAD = 'Dosaď číslo za x do předpisu a spočítej y. Záporné číslo dej do závorky a dodrž pořadí operací: nejdřív násobení, pak sčítání.';

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

/** Směrnice a absolutní člen pro jednoduchou funkci; někdy k = 1/2 (x sudé). */
function jednoducha(r0: Rng): { text: string; f: LF; polovina: boolean } {
  const q = r0.cislo(-8, 8);
  if (r0.dalsi() < 0.2) {
    const zn = r0.vyber([1, -1]);
    const des = r0.dalsi() < 0.5;
    const text = des ? `y = ${zn < 0 ? '-' : ''}0,5x${cl(q, '', false)}` : `y = ${zn < 0 ? '-' : ''}x/2${cl(q, '', false)}`;
    return { text, f: prectiPredpis(text), polovina: true };
  }
  const k = nenula(r0, -4, 4);
  const text = textPredpisu(r0, k, q);
  return { text, f: prectiPredpis(text), polovina: false };
}

/** Hodnota funkce pro dané x. */
function hodnota(r0: Rng, id: string, u: Uroven): Priklad {
  const { f, polovina } = jednoducha(r0);
  let x0 = nenula(r0, -5, 5);
  if (polovina && x0 % 2) x0 += x0 < 5 ? 1 : -1;
  const r = hodnotaPostup(f, Z(x0));
  return priklad(id, u, {
    pokyn: `Spočítej hodnotu funkce ${$(texZadaniLF(f))} pro ${$(`x = ${x0}`)}.`,
    zadaniTex: texZadaniLF(f),
    zobrazeniTex: `${texZadaniLF(f)},\\quad x = ${x0},\\quad y = \\;?`,
    odpoved: odpHodnota(r.hodnota, f.des),
    reseni: [{ reseni: r }],
    napoveda: NAP_DOSAD,
  });
}

/** Tabulka hodnot podle předpisu. */
function tabulka(r0: Rng, id: string, u: Uroven): Priklad {
  const { f, polovina } = jednoducha(r0);
  const kand = polovina ? [-4, -2, 0, 2, 4, 6] : [-3, -2, -1, 0, 1, 2, 3, 4];
  const xs = [...kand].sort(() => r0.dalsi() - 0.5).slice(0, 4).sort((a, b) => a - b);
  const r = tabulkaPostup(f, xs.map((v) => Z(v)));
  const zt = texTabulky('x', 'y', xs.map(String), xs.map(() => '?'));
  return priklad(id, u, {
    pokyn: `Doplň tabulku hodnot funkce ${$(texZadaniLF(f))}. Chybějící ${$('y')} napiš zleva doprava, oddělená středníkem.`,
    zadaniTex: zt,
    zobrazeniTex: zt,
    odpoved: { typ: 'hodnoty', hodnoty: r.ys.map((v) => textCisla(v, true)), tex: r.texy.join(';\\ '), obecne: true },
    reseni: [{ reseni: r }],
    napoveda: NAP_DOSAD,
  });
}

/** Funkce s grafem, který jde po mřížce: k celé nebo ±1/2, q celé. */
function mrizkovaFunkce(r0: Rng, kOpts: number[][] = [[1], [2], [-1], [-2], [1, 2], [-1, 2], [3], [-3]], qMax = 4): LF {
  const [c, j] = r0.vyber(kOpts);
  const k = Z(c, j ?? 1);
  return lf(k, r0.cislo(-qMax, qMax));
}

/** Hodnota přečtená z grafu: y pro dané x, nebo x pro dané y. */
function zGrafuHodnota(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const f = mrizkovaFunkce(r0);
    const kand = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((x) => {
      const y = num(f.k) * x + num(f.q);
      return Number.isInteger(y) && Math.abs(y) <= 5 && y !== 0;
    });
    if (!kand.length) continue;
    const x0 = r0.vyber(kand);
    const y0 = Z(f.k.c * x0 + f.q.c * f.k.j, f.k.j);
    const naX = r0.dalsi() < 0.4;
    const g = rozsahR(grafBezLegendy([f]));
    const gR = { ...g, body: [{ x: x0, y: num(y0), jmeno: 'A', barva: 2 }] };
    const ot = naX ? `Pro které ${$('x')} má funkce hodnotu ${$(`y = ${tc(y0)}`)}?` : `Jakou hodnotu ${$('y')} má funkce pro ${$(`x = ${x0}`)}?`;
    const kroky: Krok[] = naX
      ? [
          { popis: `Na ose ${$('y')} najdi číslo ${$(tc(y0))}. Jdi vodorovně k přímce a od ní svisle dolů nebo nahoru na osu ${$('x')}. Bod grafu je ${$(`A${texBod(Z(x0), y0)}`)}.`, grafFunkce: gR },
          { popis: `Kontrola výpočtem: graf je přímka ${$(texLF(f))}. Pro ${$(`x = ${x0}`)} vyjde`, latex: dosazeni(f, Z(x0)).tex },
        ]
      : [
          { popis: `Na ose ${$('x')} najdi číslo ${$(String(x0))}. Jdi svisle k přímce a od ní vodorovně na osu ${$('y')}. Bod grafu je ${$(`A${texBod(Z(x0), y0)}`)}.`, grafFunkce: gR },
          { popis: `Kontrola výpočtem: graf je přímka ${$(texLF(f))}. Dosaď ${$(`x = ${x0}`)}:`, latex: dosazeni(f, Z(x0)).tex },
        ];
    return priklad(id, u, {
      pokyn: `Na obrázku je graf lineární funkce. ${ot}`,
      zadaniTex: texLF(f),
      zobrazeniTex: '',
      grafFunkce: g,
      odpoved: odpHodnota(naX ? Z(x0) : y0),
      reseni: [{ reseni: { kroky, zadaniTex: texLF(f), zaverTex: naX ? `x = ${x0}` : `y = ${tc(y0)}` } }],
      napoveda: naX ? 'Najdi na svislé ose y dané číslo, jdi vodorovně k přímce a pak svisle na vodorovnou osu x.' : 'Najdi na vodorovné ose x dané číslo, jdi svisle k přímce a pak vodorovně na svislou osu y.',
    });
  }
}

/** Rostoucí, klesající, nebo konstantní? */
function monotonie(r0: Rng, id: string, u: Uroven): Priklad {
  let text: string;
  const t = r0.dalsi();
  if (t < 0.15) text = `y = ${nenula(r0, -6, 6)}`;
  else if (t < 0.3) {
    const j = r0.vyber([2, 3, 4]);
    const q = r0.cislo(-5, 5);
    text = `y = ${r0.vyber(['', '-'])}x/${j}${cl(q, '', false)}`;
  } else text = textPredpisu(r0, nenula(r0, -5, 5), nenula(r0, -9, 9), 'x', 'y', 0.5);
  const f = prectiPredpis(text);
  const r = monotoniePostup(f);
  return priklad(id, u, {
    pokyn: `Je funkce ${$(texZadaniLF(f))} rostoucí, klesající, nebo konstantní?`,
    zadaniTex: texZadaniLF(f),
    zobrazeniTex: texZadaniLF(f),
    odpoved: { typ: 'volba', moznosti: MOZNOSTI_MONOTONIE, spravne: r.spravne },
    reseni: [{ reseni: r }],
    napoveda: 'Rozhoduje směrnice k, číslo u x (i se znaménkem před ním, i když není na začátku). k > 0: rostoucí, k < 0: klesající, k = 0 (žádné x): konstantní.',
  });
}

const MOZNOSTI_DRUHU = ['Přímá úměrnost', 'Lineární, ale ne přímá úměrnost', 'Není lineární'];

/** Přímá úměrnost, lineární funkce, nebo ani jedno? */
function druh(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.vyber([2, 3, 4, 5]);
  const b = nenula(r0, -6, 6);
  const sp = r0.vyber([0, 0, 1, 1, 2]);
  const sablony: string[][] = [
    [`y = ${a}x`, `y = -${a}x`, `y = x/${a}`, `y = ${a}(x${cl(b, '', false)})${cl(-a * b, '', false)}`, `y = 0,${a}x`],
    [`y = ${a}x${cl(b, '', false)}`, `y = ${b} - x`, `y = (x${cl(b, '', false)})/${a}`, `y = ${b}`, `y = ${a}(x${cl(b, '', false)})`],
    [`y = ${a}x^2`, `y = ${a * 6}/x`, `y = x^2${cl(b, '', false)}`, `y = -x^2`],
  ];
  const text = r0.vyber(sablony[sp]);
  const r = rozpoznejPostup(text);
  const ocek = r.druh === 'prima' ? 0 : r.druh === 'linearni' || r.druh === 'konstantni' ? 1 : 2;
  if (ocek !== sp) throw new Error(`${id}: ${text} → ${r.druh}`);
  return priklad(id, u, {
    pokyn: `Rozhodni, jakou funkci popisuje předpis ${$(r.zadaniTex)}.`,
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'volba', moznosti: MOZNOSTI_DRUHU, spravne: sp },
    reseni: [{ reseni: { ...r, zaverTex: `\\text{${MOZNOSTI_DRUHU[sp]}}` } }],
    napoveda: 'Uprav předpis (roznásob závorky). Lineární funkce má tvar y = kx + q: x jen v první mocnině a ne ve jmenovateli. Přímá úměrnost je lineární funkce s q = 0, tedy y = kx.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

/** Průsečík grafu s osou x nebo y. */
function pruseciky(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const osa = r0.dalsi() < 0.7 ? 'x' : 'y';
    let f: LF;
    let text: string;
    if (r0.dalsi() < 0.75) {
      const p = nenula(r0, -6, 6);
      const k = r0.vyber([1, -1, 2, -2, 3, -3, 4, -4]);
      const q = -k * p;
      if (Math.abs(q) > 18) continue;
      text = textPredpisu(r0, k, q);
    } else {
      const k = r0.vyber([2, -2, 3, -3, 4, -4]);
      const q = nenula(r0, -9, 9);
      if (q % k === 0) continue;
      text = textPredpisu(r0, k, q);
    }
    f = prectiPredpis(text);
    const r = prusecikyPostup(f, osa);
    const P = osa === 'x' ? r.p.px : r.p.py;
    if (P === null || P === 'osa') continue;
    const bod: [Zlomek, Zlomek] = osa === 'x' ? [P, Z(0)] : [Z(0), P];
    return priklad(id, u, {
      pokyn: `Urči průsečík grafu funkce ${$(texZadaniLF(f))} s osou ${$(osa)}. Napiš ho jako bod, třeba ${osa === 'x' ? '[2; 0]' : '[0; 3]'}.`,
      zadaniTex: texZadaniLF(f),
      zobrazeniTex: texZadaniLF(f),
      odpoved: { typ: 'bod', x: bod[0], y: bod[1], osa, tex: texBod(bod[0], bod[1]) },
      reseni: [{ reseni: r }],
      napoveda: osa === 'x' ? 'Bod na ose x má y = 0. Dosaď za y nulu a vyřeš rovnici 0 = kx + q. Průsečík zapiš jako [x; 0].' : 'Bod na ose y má x = 0. Dosaď za x nulu. Průsečík zapiš jako [0; y].',
    });
  }
}

/** Leží bod na grafu? */
function naGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  const k = nenula(r0, -5, 5);
  const q = nenula(r0, -8, 8);
  const f = prectiPredpis(textPredpisu(r0, k, q));
  const x0 = nenula(r0, -4, 4);
  const y = k * x0 + q;
  const druhB = r0.vyber([0, 0, 1, 2, 3]);
  let y0 = y;
  if (druhB === 1 && y !== 0) y0 = -y; // znaménko jako u bodu [−2; −14] (VŠB)
  else if (druhB === 2) y0 = y + r0.vyber([-2, -1, 1, 2]);
  else if (druhB === 3) y0 = k * -x0 + q; // dosazené −x
  const r = naGrafuPostup(f, Z(x0), Z(y0));
  return priklad(id, u, {
    pokyn: `Leží bod ${$(`B${texBod(Z(x0), Z(y0))}`)} na grafu funkce ${$(texZadaniLF(f))}?`,
    zadaniTex: texZadaniLF(f),
    zobrazeniTex: `B${texBod(Z(x0), Z(y0))},\\quad ${texZadaniLF(f)}`,
    odpoved: { typ: 'anoNe', ano: r.lezi },
    reseni: [{ reseni: r }],
    napoveda: 'Dosaď první souřadnici bodu (x) do předpisu. Když vyjde druhá souřadnice (y), bod na grafu leží.',
  });
}

const PISMENA = ['A', 'B', 'C'];
const JMENA = ['a', 'b', 'c'];

/** Tři různé funkce: správná a dvě typické záměny (prohozené k a q, opačná směrnice, jiné q). */
function trojice(r0: Rng): { fs: [number, number][]; spravne: number } | null {
  const k = r0.vyber([1, -1, 2, -2, 3, -3]);
  const q = nenula(r0, -4, 4);
  const kand: [number, number][] = [[q, k], [-k, q], [k, -q], [k, q + r0.vyber([-2, 2])]];
  const vyb = kand.filter(([a, b]) => (a !== k || b !== q) && a !== 0 && Math.abs(a) <= 4 && Math.abs(b) <= 5);
  if (vyb.length < 2) return null;
  const d1 = r0.vyber(vyb);
  const d2 = r0.vyber(vyb.filter((d) => d[0] !== d1[0] || d[1] !== d1[1]));
  if (!d2) return null;
  const fs: [number, number][] = [[k, q], d1, d2];
  const poradi = [0, 1, 2].sort(() => r0.dalsi() - 0.5);
  return { fs: poradi.map((i) => fs[i]), spravne: poradi.indexOf(0) };
}

/** Který graf patří k předpisu? */
function priradGraf(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const t = trojice(r0);
    if (!t) continue;
    const fs = t.fs.map(([k, q]) => lf(k, q));
    const f = fs[t.spravne];
    const g = rozsahR(grafBezLegendy(fs, [], JMENA));
    const jm = JMENA[t.spravne];
    const y1 = num(f.k) + num(f.q);
    if (Math.abs(y1) > 5) continue;
    const gR: GrafFunkceZadani = {
      ...g,
      body: [
        { x: 0, y: num(f.q), jmeno: 'P_y', barva: t.spravne },
        { x: 1, y: y1, barva: t.spravne },
      ],
    };
    const kroky: Krok[] = [
      { popis: `Průsečík s osou ${$('y')}: pro ${$('x = 0')} je ${$(`y = q = ${tc(f.q)}`)}. Graf musí procházet bodem ${$(`P_y${texBod(Z(0), f.q)}`)}.` },
      { popis: `Směrnice je ${$(`k = ${tc(f.k)}`)}: když ${$('x')} vzroste o 1, ${$('y')} ${f.k.c > 0 ? 'vzroste' : 'klesne'} o ${$(String(Math.abs(f.k.c)))}. Graf prochází i bodem ${$(texBod(Z(1), Z(y1)))}.`, latex: dosazeni(f, Z(1)).tex },
      { popis: `Oběma body prochází jen přímka ${$(jm)}.`, grafFunkce: gR },
    ];
    return priklad(id, u, {
      pokyn: `Na obrázku jsou tři přímky. Která z nich je grafem funkce ${$(texLF(f))}?`,
      zadaniTex: texLF(f),
      zobrazeniTex: '',
      grafFunkce: g,
      odpoved: { typ: 'volba', moznosti: JMENA, spravne: t.spravne },
      reseni: [{ reseni: { kroky, zadaniTex: texLF(f), zaverTex: `\\text{${jm}}` } }],
      napoveda: 'Číslo q (bez x) říká, kde graf protíná osu y. Směrnice k (číslo u x) říká, o kolik graf stoupne (k > 0) nebo klesne (k < 0), když jdeš o 1 doprava.',
    });
  }
}

/** Seznam předpisů A, B, C do zadání. */
const seznamPredpisu = (fs: LF[]) => fs.map((f, i) => `${PISMENA[i]}: ${$(texLF(f))}`).join(' · ');

/** Která funkce patří k tabulce? */
function priradTabulku(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const t = trojice(r0);
    if (!t) continue;
    const fs = t.fs.map(([k, q]) => lf(k, q));
    const f = fs[t.spravne];
    const xs = r0.vyber([[0, 1, 2, 3], [-1, 0, 1, 2], [-2, -1, 0, 1], [1, 2, 3, 4], [-2, 0, 2, 4]]);
    const ys = xs.map((x) => Z(f.k.c * x + f.q.c));
    const r = tabulkaRozpoznejPostup(xs.map((v) => Z(v)), ys);
    if (r.druh === 'jina' || !r.f) continue;
    const zt = texTabulky('x', 'y', xs.map(String), ys.map((v) => tc(v)));
    const kroky = [...r.kroky, { popis: `Předpis ${$(texLF(f))} je možnost ${PISMENA[t.spravne]}. Kontrola: dosaď do něj ${$('x')} z tabulky a musí vyjít ${$('y')} z tabulky.`, latex: `\\begin{gathered} ${xs.map((x) => dosazeni(f, Z(x)).tex).join(' \\\\ ')} \\end{gathered}` }];
    return priklad(id, u, {
      pokyn: `Která funkce má tuto tabulku hodnot? ${seznamPredpisu(fs)}.`,
      zadaniTex: zt,
      zobrazeniTex: zt,
      odpoved: { typ: 'volba', moznosti: PISMENA, spravne: t.spravne },
      reseni: [{ reseni: { kroky, zadaniTex: zt, zaverTex: `\\text{${PISMENA[t.spravne]}: } ${texLF(f)}` } }],
      napoveda: 'Dosaď x z tabulky do každého předpisu. Správný předpis dá ve všech sloupcích y z tabulky. Rychlejší je začít sloupcem s x = 0 (tam je y = q).',
    });
  }
}

/** Který předpis patří ke grafu? */
function priradPredpis(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const t = trojice(r0);
    if (!t) continue;
    const fs = t.fs.map(([k, q]) => lf(k, q));
    const f = fs[t.spravne];
    const g = rozsahR(grafBezLegendy([f]));
    const B: [Zlomek, Zlomek] = [Z(1), Z(f.k.c + f.q.c)];
    if (Math.abs(num(B[1])) > 6) continue;
    const d = dvaBodyPostup([Z(0), f.q], B, { jmena: ['P_y', 'B'] });
    const kroky: Krok[] = [{ popis: `Z grafu přečti průsečík s osou ${$('y')} ${$(`P_y${texBod(Z(0), f.q)}`)} a další bod v mřížce, třeba ${$(`B${texBod(B[0], B[1])}`)}.` }, ...d.kroky, { popis: `Tento předpis je možnost ${PISMENA[t.spravne]}.` }];
    return priklad(id, u, {
      pokyn: `Na obrázku je graf lineární funkce. Který předpis k němu patří? ${seznamPredpisu(fs)}.`,
      zadaniTex: texLF(f),
      zobrazeniTex: '',
      grafFunkce: g,
      odpoved: { typ: 'volba', moznosti: PISMENA, spravne: t.spravne },
      reseni: [{ reseni: { kroky, zadaniTex: texLF(f), zaverTex: `\\text{${PISMENA[t.spravne]}: } ${texLF(f)}` } }],
      napoveda: 'Podívej se, kde přímka protíná osu y: to je q. Pak zjisti, jestli přímka zleva doprava stoupá (k > 0), nebo klesá (k < 0) a o kolik na jeden dílek doprava.',
    });
  }
}

/** Pro které x má funkce danou hodnotu? */
function hodnotaX(r0: Rng, id: string, u: Uroven): Priklad {
  const k = nenula(r0, -5, 5);
  const q = r0.cislo(-9, 9);
  const f = prectiPredpis(textPredpisu(r0, k, q));
  const x0 = r0.dalsi() < 0.8 ? nenula(r0, -6, 6) : null;
  const y0 = x0 !== null ? k * x0 + q : r0.cislo(-12, 12);
  const r = hodnotaXPostup(f, Z(y0));
  return priklad(id, u, {
    pokyn: `Pro které ${$('x')} má funkce ${$(texZadaniLF(f))} hodnotu ${$(`y = ${y0}`)}?`,
    zadaniTex: texZadaniLF(f),
    zobrazeniTex: `${texZadaniLF(f)},\\quad y = ${y0},\\quad x = \\;?`,
    odpoved: odpHodnota(r.x0!),
    reseni: [{ reseni: r }],
    napoveda: 'Dosaď dané číslo za y a vyřeš rovnici s neznámou x. Výsledek ověř dosazením do předpisu.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

/** Body se směrnicí k = c/j a celými souřadnicemi. */
function dvaCeleBody(r0: Rng): { A: [Zlomek, Zlomek]; B: [Zlomek, Zlomek]; f: LF } {
  for (;;) {
    const [c, j] = r0.vyber([[1, 1], [-1, 1], [2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [2, 3], [-2, 3], [1, 3]]);
    const q = r0.cislo(-6, 6);
    const xa = j * r0.cislo(-3, 2);
    const xb = xa + j * r0.cislo(1, 3);
    const ya = (c * xa) / j + q;
    const yb = (c * xb) / j + q;
    if (Math.abs(ya) > 12 || Math.abs(yb) > 12) continue;
    const f = lf(Z(c, j), Z(q));
    const [A, B]: [Zlomek, Zlomek][] = r0.dalsi() < 0.5 ? [[Z(xa), Z(ya)], [Z(xb), Z(yb)]] : [[Z(xb), Z(yb)], [Z(xa), Z(ya)]];
    return { A, B, f };
  }
}

/** Předpis ze dvou bodů. */
function dvaBody(r0: Rng, id: string, u: Uroven): Priklad {
  const { A, B } = dvaCeleBody(r0);
  const metoda = r0.dalsi() < 0.6 ? 'rozdil' : 'soustava';
  const r = dvaBodyPostup(A, B, { metoda });
  const fZapis = r0.dalsi() < 0.3;
  const zadani = fZapis ? `f(${tc(A[0])}) = ${tc(A[1])},\\ f(${tc(B[0])}) = ${tc(B[1])}` : `A${texBod(A[0], A[1])},\\ B${texBod(B[0], B[1])}`;
  return priklad(id, u, {
    pokyn: fZapis
      ? `O lineární funkci ${$('f')} víš, že ${$(`f(${tc(A[0])}) = ${tc(A[1])}`)} a ${$(`f(${tc(B[0])}) = ${tc(B[1])}`)}. Napiš její předpis ve tvaru ${$('y = kx + q')}.`
      : `Graf lineární funkce prochází body ${$(`A${texBod(A[0], A[1])}`)} a ${$(`B${texBod(B[0], B[1])}`)}. Napiš její předpis ve tvaru ${$('y = kx + q')}.`,
    zadaniTex: zadani,
    zobrazeniTex: zadani,
    odpoved: odpPredpis(r.f, [A, B]),
    reseni: [{ reseni: { ...r, kroky: fZapis ? [{ popis: `Zápis ${$(`f(${tc(A[0])}) = ${tc(A[1])}`)} znamená, že pro ${$(`x = ${tc(A[0])}`)} je ${$(`y = ${tc(A[1])}`)}: graf prochází bodem ${$(`A${texBod(A[0], A[1])}`)}. Stejně bod ${$(`B${texBod(B[0], B[1])}`)}.` }, ...r.kroky] : r.kroky } }],
    napoveda: 'Směrnice k = (změna y) : (změna x) mezi body. Pak dosaď jeden bod do y = kx + q a dopočítej q. Nebo dosaď oba body a vyřeš soustavu rovnic s neznámými k a q.',
  });
}

/** Předpis z grafu. */
function zGrafuPredpis(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [c, j] = r0.vyber([[1, 1], [-1, 1], [2, 1], [-2, 1], [3, 1], [-3, 1], [1, 2], [-1, 2], [3, 2], [-3, 2], [2, 3], [-2, 3], [1, 3], [-1, 3]]);
    const q = nenula(r0, -4, 4);
    const f = lf(Z(c, j), Z(q));
    const B: [Zlomek, Zlomek] = [Z(j), Z(c + q)];
    if (Math.abs(c + q) > 6 || j > 3) continue;
    const g = rozsahR(grafBezLegendy([f]));
    const d = dvaBodyPostup([Z(0), Z(q)], B, { jmena: ['P_y', 'B'] });
    const kroky: Krok[] = [{ popis: `Z grafu přečti dva body, které leží přesně v mřížce: průsečík s osou ${$('y')} ${$(`P_y${texBod(Z(0), Z(q))}`)} a bod ${$(`B${texBod(B[0], B[1])}`)}.` }, ...d.kroky];
    return priklad(id, u, {
      pokyn: `Na obrázku je graf lineární funkce. Napiš její předpis ve tvaru ${$('y = kx + q')}.`,
      zadaniTex: texLF(f),
      zobrazeniTex: '',
      grafFunkce: g,
      odpoved: odpPredpis(f, [[Z(0), Z(q)], B]),
      reseni: [{ reseni: { ...d, kroky } }],
      napoveda: 'q přečteš na ose y: tam přímka osu protíná. Pak najdi další bod přímky přesně v mřížce. k = (o kolik přímka stoupne nebo klesne) : (o kolik jsi šel/šla doprava).',
    });
  }
}

/** Předpis po částech lineární funkce: jeden úsek lomené čáry. */
function poCastech(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const xs = [0];
    for (let i = 0; i < 3; i++) xs.push(xs[i] + r0.vyber([2, 3, 4]));
    const ys = [r0.cislo(0, 4)];
    for (let i = 0; i < 3; i++) ys.push(r0.cislo(0, 10));
    // aspoň jeden vodorovný a jeden klesající úsek bývá ve slovních úlohách (stání, vypouštění)
    if (r0.dalsi() < 0.4) ys[2] = ys[1];
    const ks = [0, 1, 2].map((i) => (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    if (ks.some((k, i) => i && k === ks[i - 1])) continue;
    if (ks.some((k) => !Number.isInteger(k * 2))) continue;
    const i = r0.cislo(0, 2);
    const body: [Zlomek, Zlomek][] = xs.map((x, k) => [Z(x), Z(ys[k])]);
    const g = grafPoCastech(body);
    const A = body[i];
    const B = body[i + 1];
    const d = dvaBodyPostup(A, B, { graf: false, des: !Number.isInteger(ks[i]) });
    const interval = `\\langle ${xs[i]};\\ ${xs[i + 1]} \\rangle`;
    const kroky: Krok[] = [
      { popis: `Graf se skládá ze tří úseček. Pro ${$(`x \\in ${interval}`)} je to ${['první', 'druhá', 'třetí'][i]} úsečka z bodu ${$(`A${texBod(A[0], A[1])}`)} do bodu ${$(`B${texBod(B[0], B[1])}`)}. Na ní je funkce lineární a předpis určíš ze dvou krajních bodů.` },
      ...d.kroky,
      { popis: `Předpis platí jen pro ${$(`x \\in ${interval}`)}.` },
    ];
    return priklad(id, u, {
      pokyn: `Na obrázku je graf funkce složený z úseček. Napiš předpis funkce pro ${$(`x \\in ${interval}`)}, tedy pro ${$('x')} od ${xs[i]} do ${xs[i + 1]}.`,
      zadaniTex: texLF(d.f),
      zobrazeniTex: '',
      grafFunkce: g,
      odpoved: odpPredpis(d.f, [A, B]),
      reseni: [{ reseni: { ...d, kroky } }],
      napoveda: 'Najdi úsečku, která začíná a končí v daných x. Přečti souřadnice jejích krajních bodů a z nich spočítej k a q jako u přímky dvěma body. Vodorovná úsečka má k = 0.',
    });
  }
}

interface Slovni {
  text: string;
  f: LF;
  /** co označuje x a y */
  oznac: string;
  /** jednotka y a x */
  jy: string;
  jx: string;
  /** otázka na y pro dané x, na x pro dané y */
  x0: number;
  y0: number;
  co: 'predpis' | 'y' | 'x';
  odpoved: (x: string, y: string) => string;
}

const desT = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',');

const SLOVNI: ((r0: Rng) => Omit<Slovni, 'co'> | null)[] = [
  // taxi: nástupní sazba a cena za kilometr
  (r0) => {
    const q = r0.vyber([40, 50, 60]);
    const k = r0.vyber([25, 28, 30, 32, 35]);
    const x0 = r0.cislo(3, 15);
    return {
      text: `Taxi si účtuje ${q} Kč za nástup a ${k} Kč za každý ujetý kilometr.`,
      f: lf(k, q),
      oznac: `Počet kilometrů označ ${$('x')}, cenu jízdy v Kč ${$('y')}.`,
      jx: 'km',
      jy: 'Kč',
      x0,
      y0: q + k * x0,
      odpoved: (x, y) => `Jízda dlouhá ${x} km stojí ${y} Kč.`,
    };
  },
  // svíčka: hoří rovnoměrně
  (r0) => {
    const [q, k] = r0.vyber([[24, 1.5], [20, 2], [30, 2.5], [18, 1.5], [30, 3], [25, 2.5], [16, 2]]);
    const x0 = r0.cislo(1, Math.floor(q / k) - 1);
    return {
      text: `Nová svíčka je vysoká ${q} cm. Hoří rovnoměrně a za každou hodinu se zkrátí o ${desT(k)} cm.`,
      f: lf(Z(-k * 2, 2), q, { des: true }),
      oznac: `Dobu hoření v hodinách označ ${$('x')}, výšku svíčky v cm ${$('y')}.`,
      jx: 'h',
      jy: 'cm',
      x0,
      y0: q - k * x0,
      odpoved: (x, y) => `Po ${x} h hoření je svíčka vysoká ${y} cm.`,
    };
  },
  // bazén: na začátku v něm je trochu vody, přitéká rovnoměrně
  (r0) => {
    const q = r0.vyber([4, 5, 6, 8, 10]);
    const k = r0.vyber([2, 3, 4, 5]);
    const x0 = r0.cislo(2, 10);
    return {
      text: `V bazénu je ${q} m³ vody. Napouští se a každou hodinu přiteče ${k} m³ vody.`,
      f: lf(k, q),
      oznac: `Dobu napouštění v hodinách označ ${$('x')}, objem vody v m³ ${$('y')}.`,
      jx: 'h',
      jy: 'm³',
      x0,
      y0: q + k * x0,
      odpoved: (x, y) => `Po ${x} h napouštění je v bazénu ${y} m³ vody.`,
    };
  },
  // půjčovna kol
  (r0) => {
    const q = r0.vyber([50, 80, 100, 120]);
    const k = r0.vyber([40, 50, 60, 70]);
    const x0 = r0.cislo(2, 8);
    return {
      text: `Půjčovna kol si účtuje ${q} Kč za zapůjčení a ${k} Kč za každou hodinu jízdy.`,
      f: lf(k, q),
      oznac: `Počet hodin označ ${$('x')}, cenu v Kč ${$('y')}.`,
      jx: 'h',
      jy: 'Kč',
      x0,
      y0: q + k * x0,
      odpoved: (x, y) => `Za ${x} h zaplatíš ${y} Kč.`,
    };
  },
  // °C a °F: °F = 1,8 · °C + 32
  (r0) => {
    const x0 = r0.vyber([-20, -10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40, 100]);
    return {
      text: 'V USA se teplota měří ve stupních Fahrenheita. Teplotu ve °F dostaneš, když teplotu ve °C vynásobíš 1,8 a přičteš 32.',
      f: lf(Z(9, 5), 32, { des: true }),
      oznac: `Teplotu ve °C označ ${$('x')}, teplotu ve °F ${$('y')}.`,
      jx: '°C',
      jy: '°F',
      x0,
      y0: 1.8 * x0 + 32,
      odpoved: (x, y) => `Teplota ${x} °C je ${y} °F.`,
    };
  },
  // cesta autem: zbývající vzdálenost
  (r0) => {
    const k = r0.vyber([60, 70, 80, 90]);
    const t = r0.cislo(3, 6);
    const q = k * t;
    const x0 = r0.cislo(1, t - 1);
    return {
      text: `Auto vyjelo z Brna do místa vzdáleného ${q} km. Jede stálou rychlostí ${k} km/h.`,
      f: lf(-k, q),
      oznac: `Dobu jízdy v hodinách označ ${$('x')}, vzdálenost, která zbývá do cíle, v km ${$('y')}.`,
      jx: 'h',
      jy: 'km',
      x0,
      y0: q - k * x0,
      odpoved: (x, y) => `Po ${x} h jízdy zbývá do cíle ${y} km.`,
    };
  },
  // přímá úměrnost: cena za kilogramy
  (r0) => {
    const k = r0.vyber([24, 35, 42, 58, 65]);
    const x0 = r0.cislo(2, 9);
    return {
      text: `Kilogram jablek stojí ${k} Kč.`,
      f: lf(k, 0),
      oznac: `Hmotnost jablek v kg označ ${$('x')}, cenu v Kč ${$('y')}.`,
      jx: 'kg',
      jy: 'Kč',
      x0,
      y0: k * x0,
      odpoved: (x, y) => `${x} kg jablek stojí ${y} Kč.`,
    };
  },
];

/** Slovní úloha: předpis, hodnota y, nebo x. */
function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  let s: Omit<Slovni, 'co'> | null = null;
  while (!s) s = r0.vyber(SLOVNI)(r0);
  const co = r0.vyber(['predpis', 'y', 'x'] as const);
  const f = s.f;
  const kroky: Krok[] = [{ popis: `${s.oznac} Pro ${$('x = 0')} je ${$(`y = ${tc(f.q, f.des)}`)}. Když ${$('x')} vzroste o 1 (o 1 ${s.jx}), ${$('y')} se ${f.k.c > 0 ? 'zvětší' : 'zmenší'} o ${$(tc(Z(Math.abs(f.k.c), f.k.j), f.des))}. Je to lineární funkce se směrnicí ${$(`k = ${tc(f.k, f.des)}`)} a absolutním členem ${$(`q = ${tc(f.q, f.des)}`)}:`, latex: texLF(f) }];
  if (f.q.c === 0) kroky.push({ popis: `Je ${$('q = 0')}: je to přímá úměrnost. Kolikrát víc ${$('x')}, tolikrát víc ${$('y')}.` });
  let reseni: ReseniLF;
  let odpoved: Odpoved;
  let otazka: string;
  let jednotka: string | undefined;
  const xT = desT(s.x0);
  const yT = desT(s.y0);
  if (co === 'predpis') {
    otazka = `${s.oznac} Napiš předpis funkce, která ${$('y')} počítá z ${$('x')}.`;
    reseni = { kroky: [...kroky, { popis: `Kontrola: pro ${$(`x = ${tc(Z(s.x0))}`)} vyjde`, latex: dosazeni(f, Z(s.x0)).tex }], zadaniTex: texLF(f), zaverTex: texLF(f) };
    odpoved = odpPredpis(f);
  } else if (co === 'y') {
    const otazky: Record<string, string> = {
      Kč: `Kolik se zaplatí za ${xT} ${s.jx}?`,
      cm: `Jak vysoká bude svíčka po ${xT} hodinách?`,
      'm³': `Kolik m³ vody bude v bazénu po ${xT} hodinách?`,
      '°F': `Kolik stupňů Fahrenheita je ${xT} °C?`,
      km: `Kolik kilometrů zbývá do cíle po ${xT} hodinách jízdy?`,
    };
    otazka = otazky[s.jy] ?? `Kolik je ${$('y')} pro ${$(`x = ${xT}`)}?`;
    const h = hodnotaPostup(f, Z(s.x0));
    reseni = { ...h, kroky: [...kroky, ...h.kroky, { popis: s.odpoved(xT, yT) }] };
    odpoved = odpHodnota(h.hodnota, f.des);
    jednotka = s.jy;
  } else {
    const otazky: Record<string, string> = {
      Kč: s.jx === 'kg' ? `Kolik kilogramů jablek koupíš za ${yT} Kč?` : s.jx === 'km' ? `Kolik kilometrů ujelo taxi, když jízda stála ${yT} Kč?` : `Na kolik hodin si půjčíš kolo za ${yT} Kč?`,
      cm: `Za kolik hodin bude svíčka vysoká ${yT} cm?`,
      'm³': `Za kolik hodin bude v bazénu ${yT} m³ vody?`,
      '°F': `Kolik °C je ${yT} °F?`,
      km: `Za kolik hodin jízdy bude do cíle zbývat ${yT} km?`,
    };
    otazka = otazky[s.jy];
    const h = hodnotaXPostup(f, Z(Math.round(s.y0 * 10), 10));
    reseni = { ...h, kroky: [...kroky, ...h.kroky, { popis: s.odpoved(xT, yT) }] };
    odpoved = odpHodnota(h.x0!, f.des);
    jednotka = s.jx;
  }
  return priklad(id, u, {
    slovni: `${s.text} ${otazka}`,
    zadaniTex: texLF(f),
    odpoved,
    jednotka,
    reseni: [{ reseni }],
    napoveda: 'Najdi v textu číslo, které platí na začátku (pro x = 0): to je q. Pak číslo, o které se y změní za každou jednotku x: to je k (při ubývání záporné). Sestav y = kx + q a dosaď.',
  });
}

/** Která situace je přímá úměrnost? */
function rozpoznejText(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.vyber([20, 25, 30, 40]);
  const b = r0.vyber([50, 60, 80]);
  const prime: [string, string][] = [
    [`Cena ${$('y')} v Kč za ${$('x')} kg brambor po ${a} Kč za kilogram.`, `y = ${a}x`],
    [`Dráha ${$('y')} v km, kterou ujede auto stálou rychlostí ${b} km/h za ${$('x')} hodin.`, `y = ${b}x`],
    [`Obvod ${$('y')} čtverce se stranou ${$('x')} cm.`, 'y = 4x'],
  ];
  const linearni: [string, string][] = [
    [`Cena ${$('y')} v Kč za jízdu taxíkem dlouhou ${$('x')} km: ${b} Kč za nástup a ${a} Kč za kilometr.`, `y = ${a}x + ${b}`],
    [`Výška ${$('y')} v cm svíčky vysoké ${a} cm, která se každou hodinu zkrátí o 2 cm, po ${$('x')} hodinách.`, `y = ${a} - 2x`],
    [`Teplota ${$('y')} ve °F, když je ve °C teplota ${$('x')} (°F = 1,8 · °C + 32).`, 'y = 1,8x + 32'],
  ];
  const ne: [string, string][] = [
    [`Obsah ${$('y')} čtverce se stranou ${$('x')} cm.`, 'y = x^2'],
    [`Doba ${$('y')} v hodinách, za kterou auto ujede 120 km rychlostí ${$('x')} km/h.`, 'y = 120/x'],
  ];
  const vyb = [r0.vyber(prime), r0.vyber(linearni), r0.vyber(r0.dalsi() < 0.5 ? linearni : ne)];
  if (vyb[1][1] === vyb[2][1]) vyb[2] = r0.vyber(ne);
  const poradi = [0, 1, 2].sort(() => r0.dalsi() - 0.5);
  const spravne = poradi.indexOf(0);
  const ozn = poradi.map((i, k) => `${PISMENA[k]}: ${vyb[i][0]}`).join(' ');
  const kroky: Krok[] = poradi.map((i, k) => {
    const r = rozpoznejPostup(vyb[i][1]);
    const popis = r.druh === 'prima' ? 'přímá úměrnost, graf prochází počátkem' : r.druh === 'linearni' ? `lineární funkce, ale ne přímá úměrnost: pro ${$('x = 0')} není ${$('y = 0')}` : r.druh === 'kvadraticka' ? 'není lineární funkce (x je na druhou)' : 'není lineární funkce (x je ve jmenovateli, je to nepřímá úměrnost)';
    return { popis: `${PISMENA[k]}: ${$(r.zadaniTex)}, ${popis}.` };
  });
  kroky.unshift({ popis: `Ke každé situaci napiš předpis. Přímá úměrnost má předpis ${$('y = kx')}: kolikrát víc ${$('x')}, tolikrát víc ${$('y')}, a pro ${$('x = 0')} je ${$('y = 0')}.` });
  return priklad(id, u, {
    slovni: `Která situace popisuje přímou úměrnost? ${ozn}`,
    zadaniTex: rozpoznejPostup(vyb[0][1]).zadaniTex,
    odpoved: { typ: 'volba', moznosti: PISMENA, spravne },
    reseni: [{ reseni: { kroky, zadaniTex: rozpoznejPostup(vyb[0][1]).zadaniTex, zaverTex: `\\text{${PISMENA[spravne]}: } ${rozpoznejPostup(vyb[0][1]).zadaniTex}` } }],
    napoveda: 'Zkus, jestli pro x = 0 vyjde y = 0 a jestli dvakrát větší x dá dvakrát větší y. Pevný poplatek nebo počáteční hodnota přímou úměrnost kazí.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'hodnota'
  | 'tabulka'
  | 'zGrafuHodnota'
  | 'monotonie'
  | 'druh'
  | 'pruseciky'
  | 'naGrafu'
  | 'priradGraf'
  | 'priradTabulku'
  | 'priradPredpis'
  | 'hodnotaX'
  | 'dvaBody'
  | 'zGrafuPredpis'
  | 'poCastech'
  | 'slovni'
  | 'rozpoznejText';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { hodnota, tabulka, zGrafuHodnota, monotonie, druh },
  2: { pruseciky, naGrafu, priradGraf, priradTabulku, priradPredpis, hodnotaX },
  3: { dvaBody, zGrafuPredpis, poCastech, slovni, rozpoznejText },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['hodnota', 0.22], ['tabulka', 0.2], ['zGrafuHodnota', 0.2], ['monotonie', 0.2], ['druh', 0.18]],
  2: [['pruseciky', 0.24], ['naGrafu', 0.16], ['priradGraf', 0.16], ['priradTabulku', 0.15], ['priradPredpis', 0.14], ['hodnotaX', 0.15]],
  3: [['dvaBody', 0.24], ['zGrafuPredpis', 0.2], ['poCastech', 0.16], ['slovni', 0.28], ['rozpoznejText', 0.12]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const tt = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (tt < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `lf${uroven}-${typ}-${seed}`, uroven);
}

export type { Odpoved };
