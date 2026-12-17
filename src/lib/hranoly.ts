// Povrch a objem hranolů (téma 2.22): kolmý hranol s podstavou trojúhelník (i pravoúhlý),
// čtverec, obdélník, kosočtverec, rovnoběžník, lichoběžník, pravidelný šestiúhelník nebo
// s podstavou daným obsahem a obvodem. Obsah podstavy, obvod podstavy, plášť, povrch (i bez
// jedné podstavy nebo bez jedné boční stěny), objem, výška z objemu, obsah podstavy z objemu,
// počet vrcholů, hran a stěn. Všechno přesně (zlomky v BigInt), jednotky převádí.
//
// Pojmy, vzorce a postupy ověřeny z více zdrojů, které se shodují:
//   - Wikipedie (cs): Hranol („mnohostěn se dvěma stejnými polygonálními základnami, které jsou
//     spojeny pásem rovnoběžníků“; n-boký hranol má n + 2 stěn, 3n hran a 2n vrcholů; V = Sp · v;
//     S = 2 · P + Q, kde P je obsah podstavy a Q obsah pláště, Q = obvod podstavy · výška; „Pokud
//     jsou všechny stěny hranolu tvořeny obdélníky, mluvíme o kvádru, pokud jsou tvořeny čtverci,
//     jedná se o krychli.“);
//   - výukový materiál „Hranol – kvádr, krychle“ (matika-note6.websnadno.cz, stejný autor jako
//     materiál k tématu 2.21): „HRANOL je geometrické těleso, které má dvě shodné, rovnoběžné
//     podstavy tvořené mnohoúhelníky.“, „Boční stěny hranolu tvoří plášť hranolu. Výškou hranolu je
//     vzdálenost obou podstav.“, kolmé hranoly mají boční hrany kolmé na podstavu, „Na základní
//     škole se budeme zabývat pouze kolmými hranoly“, „Plášť hranolu má tvar obdélníka
//     s rozměry: obvod podstavy, výška hranolu.“, S = 2 · Sp + Spl, Spl = Op · v, V = Sp · v,
//     kvádr a krychle jsou čtyřboké hranoly; sítě trojbokého, čtyřbokého (lichoběžník)
//     a šestibokého hranolu; trojboký hranol s pravoúhlou podstavou 3 cm, 4 cm, 5 cm a výškou 6 cm;
//   - J. Zvolenský (ZŠ Skýcov): pracovní list „Hranol“, 100 příkladů s řešením: trojboký hranol
//     má 6 vrcholů, 9 hran, 5 stěn, čtyřboký 8, 12, 6, šestiboký 12, 18, 8; podstavy jsou dvě
//     rovnoběžné shodné stěny, souhrn bočních stěn je plášť, boční stěny kolmého hranolu jsou
//     obdélníky, síť = 2 podstavy + n obdélníků; „výška hranola (dĺžka hranola)“; pravoúhlá
//     podstava 3 a 4 cm, h = 10 cm: Sp = 6, přepona 5, o = 12, S = 2 · 6 + 12 · 10 = 132 cm²,
//     V = 60 cm³; rovnoramenný trojúhelník se základnou 8 cm a výškou 3 cm (rameno 5 cm),
//     h = 10 cm: S = 204 cm², V = 120 cm³; kosočtverec a = 5 cm, va = 4 cm, h = 10 cm:
//     S = 240 cm², V = 200 cm³; pravoúhlý lichoběžník a = 9, c = 6, v = d = 4, b = 5 cm,
//     h = 10 cm: Sp = 30, o = 24, S = 300 cm², V = 300 cm³; stan (odvěsny 3 m a 4 m, délka 6 m):
//     V = 36 m³, plachta 84 m²; koryto (0,4 m a 0,3 m, délka 2 m): 0,12 m³ = 120 l; akvárium
//     (30 cm a 40 cm, délka 60 cm): 36 000 cm³ = 36 l;
//   - M. Pokorný (TU Trnava), lekce Objem a povrch hranolu: V = Sp · v, S = 2 · Sp + Q;
//     pravidelný čtyřboký hranol a = 5,2 cm, v = 7 cm: V = 189,28 cm³, S = 199,68 cm²; trojboký
//     hranol V = 11,1 dm³, Sp = 200 cm²: v = 55,5 cm; lichoběžník a = 10 cm, c = 8 cm, výška 6 cm,
//     V = 864 cm³: Sp = 54 cm², v = 16 cm; šestiboký hranol Sp = 36 cm², v = 6 cm: V = 216 cm³;
//   - RVP ZV 2025, MAT-MAT-002-ZV9-005: Na cestě „Vypočítá povrch mnohostěnu.“, „Vypočítá objem
//     pravoúhlého hranolu.“, Splněno „… výpočet povrchu běžného mnohostěnu (tzn. pravoúhlého
//     hranolu, pravidelného čtyřbokého jehlanu, trojbokého hranolu)“, „… výpočet objemu
//     nepravoúhlého hranolu, jsou-li dány jeho rozměry.“; MAT-MAT-003-ZV9-008 „Určí síť běžného
//     trojrozměrného tělesa (tzn. hranolu, …)“.
// Výsledky testy porovnávají s příklady ze zdrojů (hranoly.test.ts).

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, plusR, r, texR, type R } from './mocniny-deseti.ts';
import { jednotka, type Jednotka } from './jednotky.ts';
import { ChybaO, jObsahu, sjednot, texL, textL, type Bod, type Delka } from './obsahy.ts';
import { ChybaT, dosad, hotovo, jObjemu, konec, prectiT, udajNa, type ReseniT, type VolbyT } from './telesa.ts';

const $ = (t: string) => `$${t}$`;
const DVA = r(2);

// ---------------------------------------------------------------------------
// Podstavy

export type DruhPodstavy = 'pravouhly' | 'trojuhelnik' | 'ctverec' | 'obdelnik' | 'kosoctverec' | 'rovnobeznik' | 'lichobeznik' | 'sestiuhelnik' | 'zadana';

/** Zadání podstavy ze zápisu (čísla jako text, mohou mít jednotku). */
export interface PodstavaZ {
  druh: DruhPodstavy;
  /** strana (u pravoúhlého trojúhelníku odvěsna, u lichoběžníku delší základna) */
  a?: string;
  b?: string;
  c?: string;
  d?: string;
  /** výška k straně a (trojúhelník, kosočtverec, rovnoběžník, trojúhelník šestiúhelníku) */
  va?: string;
  /** výška lichoběžníku */
  vl?: string;
  /** obsah podstavy (podstava daná obsahem) */
  Sp?: string;
  /** obvod podstavy (podstava daná obsahem) */
  o?: string;
}

type Klic = 'a' | 'b' | 'c' | 'd' | 'va' | 'vl' | 'Sp' | 'o';

interface DefPodstavy {
  /** název v 1. pádě */
  nazev: string;
  /** počet stran (0 = obecný mnohoúhelník) */
  n: number;
  /** údaje potřebné k obsahu */
  pole: Klic[];
  /** údaje navíc k obvodu */
  proObvod: Klic[];
  /** strany po obvodu (jména údajů), v pořadí proti směru hodinových ručiček */
  strany: Klic[];
}

export const PODSTAVY: Record<DruhPodstavy, DefPodstavy> = {
  pravouhly: { nazev: 'pravoúhlý trojúhelník', n: 3, pole: ['a', 'b'], proObvod: ['c'], strany: ['a', 'c', 'b'] },
  trojuhelnik: { nazev: 'trojúhelník', n: 3, pole: ['a', 'va'], proObvod: ['b', 'c'], strany: ['a', 'b', 'c'] },
  ctverec: { nazev: 'čtverec', n: 4, pole: ['a'], proObvod: [], strany: ['a', 'a', 'a', 'a'] },
  obdelnik: { nazev: 'obdélník', n: 4, pole: ['a', 'b'], proObvod: [], strany: ['a', 'b', 'a', 'b'] },
  kosoctverec: { nazev: 'kosočtverec', n: 4, pole: ['a', 'va'], proObvod: [], strany: ['a', 'a', 'a', 'a'] },
  rovnobeznik: { nazev: 'rovnoběžník', n: 4, pole: ['a', 'va'], proObvod: ['b'], strany: ['a', 'b', 'a', 'b'] },
  lichobeznik: { nazev: 'lichoběžník', n: 4, pole: ['a', 'c', 'vl'], proObvod: ['b', 'd'], strany: ['a', 'b', 'c', 'd'] },
  sestiuhelnik: { nazev: 'pravidelný šestiúhelník', n: 6, pole: ['a', 'va'], proObvod: [], strany: ['a', 'a', 'a', 'a', 'a', 'a'] },
  zadana: { nazev: 'mnohoúhelník', n: 0, pole: ['Sp'], proObvod: ['o'], strany: [] },
};

/** Jméno údaje v LaTeXu. */
const TEXN: Record<Klic, string> = { a: 'a', b: 'b', c: 'c', d: 'd', va: 'v_a', vl: 'v_l', Sp: 'S_p', o: 'o' };
/** Jméno údaje do věty a do popisku obrázku. */
export const TEXTN: Record<Klic, string> = { a: 'a', b: 'b', c: 'c', d: 'd', va: 'v_a', vl: 'v_l', Sp: 'S_p', o: 'o' };
const POPIS: Record<Klic, string> = { a: 'stranu a', b: 'stranu b', c: 'stranu c', d: 'stranu d', va: 'výšku vₐ', vl: 'výšku lichoběžníku vₗ', Sp: 'obsah podstavy', o: 'obvod podstavy' };

/** Jméno n-bokého hranolu: trojboký, čtyřboký … */
export function jmenoHranolu(n: number): string {
  const J: Record<number, string> = { 3: 'trojboký', 4: 'čtyřboký', 5: 'pětiboký', 6: 'šestiboký', 7: 'sedmiboký', 8: 'osmiboký', 10: 'desetiboký', 12: 'dvanáctiboký' };
  return J[n] ?? `${n}boký`;
}

/** Název n-úhelníku: trojúhelník, čtyřúhelník … */
export function nUhelnik(n: number): string {
  const J: Record<number, string> = { 3: 'trojúhelník', 4: 'čtyřúhelník', 5: 'pětiúhelník', 6: 'šestiúhelník', 7: 'sedmiúhelník', 8: 'osmiúhelník', 10: 'desetiúhelník', 12: 'dvanáctiúhelník' };
  return J[n] ?? `${n}úhelník`;
}

/** Podstava po načtení: údaje ve stejné jednotce. */
export interface PodstavaP {
  druh: DruhPodstavy;
  x: Partial<Record<Klic, R>>;
  j: Jednotka | null;
  Sp: R;
  /** obvod (když byl potřeba) */
  o?: R;
  /** délky stran po obvodu (když jsou známé) */
  strany?: R[];
  krokySp: Krok[];
  krokyO: Krok[];
}

const num = (x: R) => Number(x.c) / Number(x.j);

/** Převod délek na stejnou jednotku; chybu hlásí jako ChybaT. */
function sjednotT(d: Delka[]) {
  try {
    return sjednot(d);
  } catch (e) {
    if (e instanceof ChybaO) throw new ChybaT(e.message);
    throw e;
  }
}
const fmt = (x: R) => texR(x);

/** Kontrola, že údaje popisují skutečný útvar (výšky a strany k sobě sedí). */
function zkontrolujTvar(druh: DruhPodstavy, x: Partial<Record<Klic, R>>, j: Jednotka | null) {
  const n = Object.fromEntries(Object.entries(x).map(([k, v]) => [k, num(v as R)])) as Partial<Record<Klic, number>>;
  const t = (v: number) => textL(r(Math.round(v * 100), 100), j);
  const blizko = (p: number, q: number) => Math.abs(p - q) <= 0.02 * Math.max(Math.abs(p), Math.abs(q)) + 1e-9;
  switch (druh) {
    case 'pravouhly': {
      if (n.c === undefined) return;
      const c = Math.hypot(n.a!, n.b!);
      if (!blizko(n.c, c)) throw new ChybaT(`Přepona k odvěsnám ${textL(x.a!, j)} a ${textL(x.b!, j)} nesedí. Je to nejdelší strana a měla by vyjít asi ${t(c)}.`);
      return;
    }
    case 'trojuhelnik': {
      if (n.b === undefined || n.c === undefined) {
        return;
      }
      const [a, b, c] = [n.a!, n.b, n.c];
      if (a >= b + c || b >= a + c || c >= a + b) throw new ChybaT('Z těchto tří stran trojúhelník nesestrojíš: každá strana musí být kratší než součet dvou ostatních.');
      const s = (a + b + c) / 2;
      const S = Math.sqrt(s * (s - a) * (s - b) * (s - c));
      const va = (2 * S) / a;
      if (!blizko(n.va!, va)) throw new ChybaT(`Výška ${$('v_a')} k těmto stranám nesedí. Ke straně ${textL(x.a!, j)} by vyšla asi ${t(va)}.`);
      return;
    }
    case 'kosoctverec':
    case 'sestiuhelnik':
      if (druh === 'kosoctverec' && n.va! > n.a! + 1e-9) throw new ChybaT('Výška kosočtverce nemůže být delší než jeho strana.');
      if (druh === 'sestiuhelnik' && !blizko(n.va!, (n.a! * Math.sqrt(3)) / 2))
        throw new ChybaT(`V pravidelném šestiúhelníku se stranou ${textL(x.a!, j)} je výška rovnostranného trojúhelníku asi ${t((n.a! * Math.sqrt(3)) / 2)}.`);
      return;
    case 'rovnobeznik':
      if (n.b !== undefined && n.va! > n.b + 1e-9) throw new ChybaT('Výška rovnoběžníku k straně a nemůže být delší než druhá strana b.');
      return;
    case 'lichobeznik': {
      if (n.b === undefined || n.d === undefined) return;
      const { a, b, c, d, vl } = n as Record<Klic, number>;
      if (vl > b + 1e-9 || vl > d + 1e-9) throw new ChybaT('Výška lichoběžníku nemůže být delší než jeho rameno.');
      const pb = Math.sqrt(Math.max(0, b * b - vl * vl));
      const pd = Math.sqrt(Math.max(0, d * d - vl * vl));
      const rozdil = Math.abs(a - c);
      const moznosti = [pb + pd, Math.abs(pb - pd)];
      if (!moznosti.some((m) => blizko(m, rozdil) || Math.abs(m - rozdil) < 0.02 * Math.max(a, c))) throw new ChybaT('Ramena lichoběžníku k základnám a výšce nesedí. Zkontroluj zadání.');
      return;
    }
    default:
      return;
  }
}

/** Délky stran po obvodu (podle definice podstavy). */
function delkyStran(druh: DruhPodstavy, x: Partial<Record<Klic, R>>): R[] | undefined {
  const d = PODSTAVY[druh];
  if (!d.n) return undefined;
  if (d.strany.some((k) => !x[k])) return undefined;
  return d.strany.map((k) => x[k]!);
}

/** Obsah podstavy s postupem. */
function obsahPodstavy(druh: DruhPodstavy, x: Partial<Record<Klic, R>>): { Sp: R; kroky: Krok[] } {
  const { a, b, c, va, vl } = x;
  switch (druh) {
    case 'pravouhly': {
      const s = kratR(a!, b!);
      const Sp = delR(s, DVA);
      return { Sp, kroky: [{ popis: 'Podstava je pravoúhlý trojúhelník, polovina obdélníku s odvěsnami $a$ a $b$. Obsah podstavy:', latex: `S_p = \\frac{a \\cdot b}{2} = \\frac{${fmt(a!)} \\cdot ${fmt(b!)}}{2} = \\frac{${fmt(s)}}{2} = ${fmt(Sp)}` }] };
    }
    case 'trojuhelnik': {
      const s = kratR(a!, va!);
      const Sp = delR(s, DVA);
      return { Sp, kroky: [{ popis: 'Podstava je trojúhelník. Jeho obsah je polovina součinu strany a výšky k ní:', latex: `S_p = \\frac{a \\cdot v_a}{2} = \\frac{${fmt(a!)} \\cdot ${fmt(va!)}}{2} = \\frac{${fmt(s)}}{2} = ${fmt(Sp)}` }] };
    }
    case 'ctverec': {
      const Sp = kratR(a!, a!);
      return { Sp, kroky: [{ popis: 'Podstava je čtverec:', latex: `S_p = a \\cdot a = ${fmt(a!)} \\cdot ${fmt(a!)} = ${fmt(Sp)}` }] };
    }
    case 'obdelnik': {
      const Sp = kratR(a!, b!);
      return { Sp, kroky: [{ popis: 'Podstava je obdélník:', latex: `S_p = a \\cdot b = ${fmt(a!)} \\cdot ${fmt(b!)} = ${fmt(Sp)}` }] };
    }
    case 'kosoctverec':
    case 'rovnobeznik': {
      const Sp = kratR(a!, va!);
      return { Sp, kroky: [{ popis: `Podstava je ${druh === 'kosoctverec' ? 'kosočtverec' : 'rovnoběžník'}. Obsah je strana krát výška k ní (ne strana krát strana):`, latex: `S_p = a \\cdot v_a = ${fmt(a!)} \\cdot ${fmt(va!)} = ${fmt(Sp)}` }] };
    }
    case 'lichobeznik': {
      const sum = plusR(a!, c!);
      const s = kratR(sum, vl!);
      const Sp = delR(s, DVA);
      return {
        Sp,
        kroky: [
          {
            popis: 'Podstava je lichoběžník se základnami $a$ a $c$ a výškou $v_l$. Dva takové lichoběžníky složí rovnoběžník se stranou $a + c$, proto:',
            latex: `S_p = \\frac{(a + c) \\cdot v_l}{2} = \\frac{(${fmt(a!)} + ${fmt(c!)}) \\cdot ${fmt(vl!)}}{2} = \\frac{${fmt(sum)} \\cdot ${fmt(vl!)}}{2} = \\frac{${fmt(s)}}{2} = ${fmt(Sp)}`,
          },
        ],
      };
    }
    case 'sestiuhelnik': {
      const s = kratR(a!, va!);
      const t = delR(s, DVA);
      const Sp = kratR(r(6), t);
      return {
        Sp,
        kroky: [
          { popis: 'Pravidelný šestiúhelník se skládá ze šesti stejných rovnostranných trojúhelníků se stranou $a$ a výškou $v_a$. Obsah jednoho trojúhelníku:', latex: `\\frac{a \\cdot v_a}{2} = \\frac{${fmt(a!)} \\cdot ${fmt(va!)}}{2} = \\frac{${fmt(s)}}{2} = ${fmt(t)}` },
          { popis: 'Obsah podstavy je šestkrát větší:', latex: `S_p = 6 \\cdot ${fmt(t)} = ${fmt(Sp)}` },
        ],
      };
    }
    case 'zadana':
      return { Sp: x.Sp!, kroky: [] };
  }
}

/** Obvod podstavy s postupem. */
function obvodPodstavy(druh: DruhPodstavy, x: Partial<Record<Klic, R>>): { o: R; kroky: Krok[] } {
  const { a, b, c, d } = x;
  const soucet = (s: R[]) => s.reduce(plusR, r(0));
  switch (druh) {
    case 'pravouhly': {
      const o = soucet([a!, b!, c!]);
      return { o, kroky: [{ popis: 'Obvod podstavy je součet všech tří stran trojúhelníku, obou odvěsen a přepony:', latex: `o = a + b + c = ${fmt(a!)} + ${fmt(b!)} + ${fmt(c!)} = ${fmt(o)}` }] };
    }
    case 'trojuhelnik': {
      const o = soucet([a!, b!, c!]);
      return { o, kroky: [{ popis: 'Obvod podstavy je součet všech tří stran trojúhelníku:', latex: `o = a + b + c = ${fmt(a!)} + ${fmt(b!)} + ${fmt(c!)} = ${fmt(o)}` }] };
    }
    case 'ctverec':
    case 'kosoctverec': {
      const o = kratR(r(4), a!);
      return { o, kroky: [{ popis: `Obvod podstavy: ${druh === 'ctverec' ? 'čtverec' : 'kosočtverec'} má čtyři stejné strany.`, latex: `o = 4 \\cdot a = 4 \\cdot ${fmt(a!)} = ${fmt(o)}` }] };
    }
    case 'obdelnik':
    case 'rovnobeznik': {
      const s = plusR(a!, b!);
      const o = kratR(DVA, s);
      return { o, kroky: [{ popis: 'Obvod podstavy: protější strany jsou stejně dlouhé.', latex: `o = 2 \\cdot (a + b) = 2 \\cdot (${fmt(a!)} + ${fmt(b!)}) = 2 \\cdot ${fmt(s)} = ${fmt(o)}` }] };
    }
    case 'lichobeznik': {
      const o = soucet([a!, b!, c!, d!]);
      return { o, kroky: [{ popis: 'Obvod podstavy je součet obou základen a obou ramen:', latex: `o = a + b + c + d = ${fmt(a!)} + ${fmt(b!)} + ${fmt(c!)} + ${fmt(d!)} = ${fmt(o)}` }] };
    }
    case 'sestiuhelnik': {
      const o = kratR(r(6), a!);
      return { o, kroky: [{ popis: 'Obvod podstavy: šestiúhelník má šest stejných stran.', latex: `o = 6 \\cdot a = 6 \\cdot ${fmt(a!)} = ${fmt(o)}` }] };
    }
    case 'zadana':
      return { o: x.o!, kroky: [] };
  }
}

/**
 * Načte podstavu (a další délky, např. výšku hranolu), převede všechno na stejnou jednotku,
 * zkontroluje tvar a spočítá obsah, případně obvod podstavy.
 */
export function nactiPodstavu(z: PodstavaZ, dalsi: Delka[], jid: string | undefined, sObvodem: boolean): { p: PodstavaP; dalsi: R[]; kroky: Krok[] } {
  const def = PODSTAVY[z.druh];
  if (!def) throw new ChybaT('Neznámý druh podstavy.');
  const klice = [...def.pole, ...(sObvodem ? def.proObvod : [])].filter((k) => k !== 'Sp');
  const delky: Delka[] = klice.map((k) => {
    const s = z[k];
    if (s === undefined || !s.trim()) throw new ChybaT(`Vyplň ${POPIS[k]}.`);
    return prectiT(s, jid);
  });
  const s = sjednotT([...delky, ...dalsi]);
  const kroky: Krok[] = [...s.kroky];
  const x: Partial<Record<Klic, R>> = {};
  klice.forEach((k, i) => (x[k] = s.x[i]));
  if (z.druh === 'zadana') {
    if (!z.Sp?.trim()) throw new ChybaT('Vyplň obsah podstavy.');
    const Sp = prectiT(z.Sp, jid, 'obsah');
    // jen obsah podstavy (bez délek): délková jednotka podle jednotky obsahu
    if (!s.j && Sp.j && !delky.length && !dalsi.length) s.j = jednotka(Sp.j.id === 'a' || Sp.j.id === 'ha' ? 'm' : Sp.j.id.replace('2', ''));
    x.Sp = udajNa(Sp, s.j, 'obsah', kroky);
  }
  zkontrolujTvar(z.druh, x, s.j);
  const sp = obsahPodstavy(z.druh, x);
  const ob = sObvodem ? obvodPodstavy(z.druh, x) : null;
  return {
    p: { druh: z.druh, x, j: s.j, Sp: sp.Sp, o: ob?.o, strany: delkyStran(z.druh, x), krokySp: sp.kroky, krokyO: ob?.kroky ?? [] },
    dalsi: s.x.slice(klice.length),
    kroky,
  };
}

// ---------------------------------------------------------------------------
// Tvar podstavy pro obrázky

export interface TvarPodstavy {
  /** vrcholy proti směru hodinových ručiček */
  body: Bod[];
  /** popisky stran (u stejných stran jen u první) */
  strany: string[];
  /** výška v podstavě: pata a vrchol */
  vyska?: { z: Bod; k: Bod; text: string };
}

/** Vrcholy podstavy z rozměrů (čísla v jedné jednotce). Bez stran trojúhelníku dá vrchol nad střed. */
export function tvarPodstavy(druh: DruhPodstavy, x: Partial<Record<Klic, number>>, popisky?: Partial<Record<Klic, string>>): TvarPodstavy {
  const P = (k: Klic) => popisky?.[k] ?? '';
  const { a = 1, b, c, d, va, vl } = x;
  switch (druh) {
    case 'pravouhly':
      return { body: [[0, 0], [a, 0], [0, b!]], strany: [P('a'), P('c'), P('b')] };
    case 'trojuhelnik': {
      let px = a * 0.4;
      let py = va!;
      if (b !== undefined && c !== undefined) {
        px = (a * a + c * c - b * b) / (2 * a);
        py = Math.sqrt(Math.max(c * c - px * px, 0.0001));
      }
      return { body: [[0, 0], [a, 0], [px, py]], strany: [P('a'), P('b'), P('c')], vyska: P('va') ? { z: [px, 0], k: [px, py], text: P('va') } : undefined };
    }
    case 'ctverec':
      return { body: [[0, 0], [a, 0], [a, a], [0, a]], strany: [P('a'), '', '', ''] };
    case 'obdelnik':
      return { body: [[0, 0], [a, 0], [a, b!], [0, b!]], strany: [P('a'), P('b'), '', ''] };
    case 'kosoctverec':
    case 'rovnobeznik': {
      const bb = druh === 'kosoctverec' ? a : (b ?? a * 0.7);
      const h = va ?? bb * 0.8;
      // bez strany b (jen objem) nakresli mírně skloněný rovnoběžník
      const s = druh === 'rovnobeznik' && b === undefined ? h * 0.6 : Math.sqrt(Math.max(bb * bb - h * h, 0));
      return { body: [[0, 0], [a, 0], [a + s, h], [s, h]], strany: [P('a'), druh === 'kosoctverec' ? '' : P('b'), '', ''], vyska: P('va') ? { z: [Math.min(s + a * 0.15, a * 0.95), 0], k: [Math.min(s + a * 0.15, a * 0.95), h], text: P('va') } : undefined };
    }
    case 'lichobeznik': {
      const cc = c ?? a * 0.6;
      const h = vl ?? a * 0.5;
      let p = (a - cc) / 2;
      // jen levé rameno (pravoúhlý lichoběžník d = vₗ): naklání se dovnitř
      if (d !== undefined && b === undefined) p = Math.sqrt(Math.max(d * d - h * h, 0));
      if (d !== undefined && b !== undefined) {
        const pd = Math.sqrt(Math.max(d * d - h * h, 0));
        // levé rameno se naklání dovnitř, nebo ven; vyber, co sedí k pravému ramenu
        const kandidati = [pd, -pd];
        p = kandidati.reduce((m, q) => (Math.abs(Math.hypot(a - q - cc, h) - b) < Math.abs(Math.hypot(a - m - cc, h) - b) ? q : m), kandidati[0]);
      }
      const xv = Math.min(Math.max(p + cc * 0.85, 0), a);
      return { body: [[0, 0], [a, 0], [p + cc, h], [p, h]], strany: [P('a'), P('b'), P('c'), P('d')], vyska: P('vl') ? { z: [xv, 0], k: [xv, h], text: P('vl') } : undefined };
    }
    case 'sestiuhelnik': {
      // spodní strana vodorovně: vrcholy od levého dolního proti směru hodin
      const h = (a * Math.sqrt(3)) / 2;
      const b2: Bod[] = [[a / 2, 0], [1.5 * a, 0], [2 * a, h], [1.5 * a, 2 * h], [a / 2, 2 * h], [0, h]];
      return { body: b2, strany: [P('a'), '', '', '', '', ''], vyska: P('va') ? { z: [a, 0], k: [a, h], text: P('va') } : undefined };
    }
    case 'zadana':
      return { body: [[0, 0], [1, 0], [1.35, 0.7], [0.6, 1.15], [-0.2, 0.65]], strany: ['', '', '', '', ''] };
  }
}

/** Otočí body o k · 90° proti směru hodin (otočení zachová pořadí vrcholů). */
export function otocBody(body: Bod[], k: number): Bod[] {
  let t = body;
  for (let i = 0; i < ((k % 4) + 4) % 4; i++) t = t.map(([x, y]) => [-y, x] as Bod);
  return t;
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí ObrazekTeleso.tsx)

export interface ObrazekHranolu {
  /** vrcholy podstavy proti směru hodinových ručiček */
  podstava: Bod[];
  /** výška hranolu (vzdálenost podstav) */
  v: number;
  /** hranol stojí na podstavě (jinak leží a podstava je vpředu ve skutečném tvaru) */
  stoji?: boolean;
  /** popisky stran podstavy ('' = bez popisku) */
  strany?: string[];
  /** popisek výšky hranolu */
  vyska?: string;
  /** výška v podstavě (čárkovaně), jen u ležícího hranolu */
  vyskaPodstavy?: { z: Bod; k: Bod; text: string };
  /** chybějící stěna: horní podstava, nebo boční stěna u strany s tímto pořadím */
  otevreno?: 'podstava' | number;
  /** vybarvená část hranolu: jiná podstava (část té původní) a výška */
  vypln?: { podstava: Bod[]; v: number };
  /** rysky po jednotkách výšky (vrstvy) */
  vrstvy?: boolean;
  /** popisek uvnitř podstavy (např. Sₚ = 6 cm²) */
  obsah?: string;
}

export interface ObrazekSiteHranolu {
  podstava: Bod[];
  v: number;
  /** popisky stran podstavy (pod obdélníky pláště) */
  strany?: string[];
  vyska?: string;
  /** jen jedna podstava (nádoba bez víka) */
  jednaPodstava?: boolean;
  /** chybí boční stěna u strany s tímto pořadím */
  bezSteny?: number;
}

// ---------------------------------------------------------------------------
// Postupy

export interface VolbyH extends VolbyT {
  /** chybějící stěna: jedna podstava (nádoba bez víka), nebo boční stěna u strany s pořadím */
  otevreno?: 'podstava' | number;
  /** k plášti přidat obrázek sítě */
  sit?: ObrazekSiteHranolu;
}

const zadaniPodstavy = (z: PodstavaZ, jid?: string) => {
  const def = PODSTAVY[z.druh];
  return [...def.pole, ...def.proObvod]
    .filter((k) => z[k]?.trim())
    .map((k) => {
      const d = prectiT(z[k]!, jid, k === 'Sp' ? 'obsah' : 'delka');
      return `${TEXN[k]} = ${texL(d.x, d.j)}`;
    });
};

/** Objem hranolu: V = Sp · v. */
export function objemHranoluPostup(z: PodstavaZ, v: Delka, jid?: string, vol: VolbyH = {}): ReseniT {
  const { p, dalsi, kroky } = nactiPodstavu(z, [v], jid, false);
  const [Vv] = dalsi;
  const V = kratR(p.Sp, Vv);
  const k: Krok[] = [...(vol.predtim ?? []), ...kroky, ...p.krokySp];
  k.push({
    popis:
      vol.uvod ??
      `Hranol si představ rozřezaný rovnoběžně s podstavou na plátky silné 1${p.j ? ` ${p.j.text}` : ''}. Každý plátek má objem $S_p$ ${p.j ? jObjemu(p.j).text : 'krychliček'} a plátků je tolik, kolik měří výška hranolu. Objem je proto obsah podstavy krát výška hranolu:`,
    latex: `V = S_p \\cdot v = ${fmt(p.Sp)} \\cdot ${fmt(Vv)} = ${fmt(V)}`,
  });
  return hotovo(k, 'V', V, p.j && jObjemu(p.j), [...zadaniPodstavy(z, jid), `v = ${texL(v.x, v.j)}`].join(',\\ '), false, vol.na);
}

/** Povrch hranolu: S = 2 · Sp + o · v (bez jedné podstavy, bez jedné boční stěny), nebo jen plášť. */
export function povrchHranoluPostup(z: PodstavaZ, v: Delka, jid?: string, vol: VolbyH & { jenPlast?: boolean } = {}): ReseniT {
  const { p, dalsi, kroky } = nactiPodstavu(z, [v], jid, true);
  const [Vv] = dalsi;
  const o = p.o!;
  const Spl = kratR(o, Vv);
  const k: Krok[] = [...(vol.predtim ?? []), ...kroky];
  if (!vol.jenPlast) k.push(...p.krokySp);
  k.push(...p.krokyO);
  k.push({
    popis:
      'Plášť tvoří boční stěny, u každé strany podstavy jeden obdélník. Všechny jsou vysoké jako hranol, takže rozvinutý plášť je jeden dlouhý obdélník: jedna strana je obvod podstavy, druhá výška hranolu.',
    latex: `S_{pl} = o \\cdot v = ${fmt(o)} \\cdot ${fmt(Vv)} = ${fmt(Spl)}`,
    teleso: vol.sit ? { sitHranolu: vol.sit } : undefined,
  });
  const zad = [...zadaniPodstavy(z, jid), `v = ${texL(v.x, v.j)}`].join(',\\ ');
  if (vol.jenPlast) return hotovo(k, 'S_{pl}', Spl, p.j && jObsahu(p.j), zad, false, vol.na);
  let S: R;
  if (vol.otevreno === 'podstava') {
    S = plusR(p.Sp, Spl);
    k.push({ popis: 'Počítá se jen jedna podstava (nádoba nemá víko, nebo se jedna podstava nenatírá). Povrch je obsah jedné podstavy a plášť:', latex: `S = S_p + S_{pl} = ${fmt(p.Sp)} + ${fmt(Spl)} = ${fmt(S)}` });
  } else if (typeof vol.otevreno === 'number') {
    const i = vol.otevreno;
    const st = p.strany?.[i];
    if (!st) throw new ChybaT('Chybějící stěnu neznám.');
    const jm = TEXN[PODSTAVY[p.druh].strany[i]];
    const stena = kratR(st, Vv);
    const dve = kratR(DVA, p.Sp);
    const cely = plusR(dve, Spl);
    S = minusR(cely, stena);
    k.push({ popis: `Horní boční stěna chybí, je tam otvor. Je to obdélník ${$(`${jm} \\times v`)}:`, latex: `${fmt(st)} \\cdot ${fmt(Vv)} = ${fmt(stena)}` });
    k.push({ popis: 'Povrch jsou obě podstavy a plášť bez chybějící stěny:', latex: `S = 2 \\cdot S_p + S_{pl} - ${jm} \\cdot v = 2 \\cdot ${fmt(p.Sp)} + ${fmt(Spl)} - ${fmt(stena)} = ${fmt(dve)} + ${fmt(Spl)} - ${fmt(stena)} = ${fmt(S)}` });
  } else {
    const dve = kratR(DVA, p.Sp);
    S = plusR(dve, Spl);
    k.push({ popis: 'Povrch hranolu jsou obě podstavy a plášť. Podstavy jsou shodné, proto obsah podstavy vezmi dvakrát:', latex: `S = 2 \\cdot S_p + S_{pl} = 2 \\cdot ${fmt(p.Sp)} + ${fmt(Spl)} = ${fmt(dve)} + ${fmt(Spl)} = ${fmt(S)}` });
  }
  return hotovo(k, 'S', S, p.j && jObsahu(p.j), zad, false, vol.na);
}

/** Výška hranolu z objemu a podstavy: v = V : Sp. */
export function vyskaHranoluPostup(z: PodstavaZ, V: Delka, jid?: string, vol: VolbyT = {}): ReseniT {
  const { p, kroky } = nactiPodstavu(z, [], jid, false);
  const k: Krok[] = [...(vol.predtim ?? []), ...kroky];
  const VV = udajNa(V, p.j, 'objem', k);
  k.push(...p.krokySp);
  const x = konec(delR(VV, p.Sp));
  if (x.vysl.c <= 0n) throw new ChybaT('Výška by nevyšla kladná. Zkontroluj zadání.');
  k.push({ popis: `Objem je $V = S_p \\cdot v$. Výšku dostaneš, když objem vydělíš obsahem podstavy. Dosaď ${dosad([['V', VV, p.j && jObjemu(p.j)]])}:`, latex: `v = V : S_p = ${fmt(VV)} : ${fmt(p.Sp)} ${x.tex}` });
  k.push({ popis: `Zkouška: obsah podstavy krát výška musí dát objem${x.priblizne ? ' (přibližně)' : ''}:`, latex: `${fmt(p.Sp)} \\cdot ${fmt(x.vysl)} ${x.priblizne ? '\\doteq' : '='} ${fmt(kratR(p.Sp, x.vysl))}` });
  return hotovo(k, 'v', x.vysl, p.j, [`V = ${texL(V.x, V.j)}`, ...zadaniPodstavy(z, jid)].join(',\\ '), x.priblizne, vol.na);
}

/** Obsah podstavy z objemu a výšky: Sp = V : v. */
export function obsahPodstavyPostup(V: Delka, v: Delka, vol: VolbyT = {}): ReseniT {
  const k: Krok[] = [...(vol.predtim ?? [])];
  const VV = udajNa(V, v.j, 'objem', k);
  const x = konec(delR(VV, v.x));
  k.push({ popis: 'Objem je $V = S_p \\cdot v$. Obsah podstavy dostaneš, když objem vydělíš výškou hranolu:', latex: `S_p = V : v = ${fmt(VV)} : ${fmt(v.x)} ${x.tex}` });
  return hotovo(k, 'S_p', x.vysl, v.j && jObsahu(v.j), `V = ${texL(V.x, V.j)},\\ v = ${texL(v.x, v.j)}`, x.priblizne, vol.na);
}

export type Prvek = 'vrcholy' | 'hrany' | 'steny';

/** Počet vrcholů, hran a stěn n-bokého hranolu. */
export function prvkyPostup(n: number, co: Prvek): ReseniT {
  if (!Number.isInteger(n) || n < 3 || n > 20) throw new ChybaT('Podstava hranolu má aspoň 3 strany (zkus 3 až 20).');
  const kroky: Krok[] = [
    { popis: `${jmenoHranolu(n)[0].toUpperCase()}${jmenoHranolu(n).slice(1)} hranol má dvě podstavy. Každá podstava je ${nUhelnik(n)}, má ${n} ${n <= 4 ? 'vrcholy' : 'vrcholů'} a ${n} ${n <= 4 ? 'strany' : 'stran'}.` },
    { popis: 'Vrcholy: všechny leží v podstavách, v každé je jich $n$:', latex: `2 \\cdot ${n} = ${2 * n}` },
    { popis: 'Hrany: $n$ v dolní podstavě, $n$ v horní podstavě a $n$ bočních hran, které podstavy spojují:', latex: `3 \\cdot ${n} = ${3 * n}` },
    { popis: 'Stěny: dvě podstavy a $n$ bočních stěn (obdélníků pláště), u každé strany podstavy jedna:', latex: `${n} + 2 = ${n + 2}` },
  ];
  const vysl = co === 'vrcholy' ? 2 * n : co === 'hrany' ? 3 * n : n + 2;
  const jm = { vrcholy: 'vrcholů', hrany: 'hran', steny: 'stěn' }[co];
  return { kroky, zadaniTex: `n = ${n}`, zaverTex: `\\text{${vysl} ${jm}}`, vysl: r(vysl), jednotka: null };
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniH =
  | { typ: 'hranol'; podstava: PodstavaZ; v: string; co?: 'objem' | 'povrch' | 'plast'; otevreno?: 'podstava' | number; jednotka?: string; na?: string; stoji?: boolean; otoc?: number }
  | { typ: 'hledej'; hledam: 'vyska' | 'obsahPodstavy'; podstava?: PodstavaZ; V: string; v?: string; jednotka?: string; na?: string }
  | { typ: 'prvky'; n: number; co?: Prvek };

/** Čísla údajů podstavy v jedné jednotce (pro obrázek). */
function cislaPodstavy(z: PodstavaZ, v: string | undefined, jid?: string): { x: Partial<Record<Klic, number>>; v: number; popisky: Partial<Record<Klic, string>>; vPopisek: string } {
  const def = PODSTAVY[z.druh];
  const klice = [...def.pole, ...def.proObvod].filter((k) => k !== 'Sp' && k !== 'o' && z[k]?.trim());
  const delky = klice.map((k) => prectiT(z[k]!, jid));
  const vd = v?.trim() ? prectiT(v, jid) : null;
  const s = sjednotT(vd ? [...delky, vd] : delky);
  const x: Partial<Record<Klic, number>> = {};
  const popisky: Partial<Record<Klic, string>> = {};
  klice.forEach((k, i) => {
    x[k] = num(s.x[i]);
    popisky[k] = `${TEXTN[k]} = ${textL(delky[i].x, delky[i].j)}`;
  });
  return { x, v: vd ? num(s.x[s.x.length - 1]) : 1, popisky, vPopisek: vd ? `v = ${textL(vd.x, vd.j)}` : 'v = ?' };
}

/** Obrázek hranolu a jeho sítě ze zadání. */
export function obrazekZeZadani(z: PodstavaZ, v: string | undefined, jid?: string, volby: { stoji?: boolean; otevreno?: 'podstava' | number; otoc?: number; vyskaText?: string } = {}): { hranol: ObrazekHranolu; sit: ObrazekSiteHranolu } {
  const c = cislaPodstavy(z, v, jid);
  const t = tvarPodstavy(z.druh, c.x, c.popisky);
  const body = otocBody(t.body, volby.otoc ?? 0);
  const vyskaPodstavy = t.vyska && !volby.stoji && !volby.otoc ? t.vyska : undefined;
  const plochaSp = z.druh === 'zadana' && z.Sp ? `S_p = ${textL(prectiT(z.Sp, jid, 'obsah').x, prectiT(z.Sp, jid, 'obsah').j)}` : undefined;
  return {
    hranol: { podstava: body, v: c.v, stoji: volby.stoji, strany: t.strany, vyska: volby.vyskaText ?? c.vPopisek, vyskaPodstavy, otevreno: volby.otevreno, obsah: plochaSp },
    sit: { podstava: body, v: c.v, strany: t.strany, vyska: volby.vyskaText ?? c.vPopisek, jednaPodstava: volby.otevreno === 'podstava', bezSteny: typeof volby.otevreno === 'number' ? volby.otevreno : undefined },
  };
}

const nazevPodstavy = (z: PodstavaZ) => {
  const n = PODSTAVY[z.druh].n;
  return n ? `${jmenoHranolu(n)} hranol s podstavou ${PODSTAVY[z.druh].nazev}` : 'hranol';
};

/** Řešení zadání s titulkem a obrázkem (pro řešené příklady a kalkulačku). */
export function resH(z: ZadaniH): { r: ReseniT; titulek: string[]; obrazek?: { hranol?: ObrazekHranolu; sitHranolu?: ObrazekSiteHranolu } } {
  switch (z.typ) {
    case 'hranol': {
      if (!z.v?.trim()) throw new ChybaT('Vyplň výšku hranolu v.');
      const v = prectiT(z.v, z.jednotka);
      const co = z.co ?? 'objem';
      const ob = obrazekZeZadani(z.podstava, z.v, z.jednotka, { stoji: z.stoji ?? z.otevreno === 'podstava', otevreno: z.otevreno, otoc: z.otoc });
      const res =
        co === 'objem'
          ? objemHranoluPostup(z.podstava, v, z.jednotka, { na: z.na })
          : povrchHranoluPostup(z.podstava, v, z.jednotka, { na: z.na, otevreno: z.otevreno, jenPlast: co === 'plast', sit: PODSTAVY[z.podstava.druh].n ? ob.sit : undefined });
      const co1 = co === 'objem' ? 'objem' : co === 'plast' ? 'obsah pláště' : z.otevreno !== undefined ? 'povrch bez jedné stěny' : 'povrch';
      return { r: res, titulek: [`${co1}: ${nazevPodstavy(z.podstava)}, `, res.zadaniTex], obrazek: { hranol: ob.hranol } };
    }
    case 'hledej': {
      if (!z.V?.trim()) throw new ChybaT('Vyplň objem V.');
      const V = prectiT(z.V, z.jednotka, 'objem');
      if (z.hledam === 'obsahPodstavy') {
        if (!z.v?.trim()) throw new ChybaT('Vyplň výšku hranolu v.');
        const v = prectiT(z.v, z.jednotka);
        const res = obsahPodstavyPostup(V, v, { na: z.na });
        return { r: res, titulek: ['obsah podstavy hranolu, když ', res.zadaniTex] };
      }
      if (!z.podstava) throw new ChybaT('Zadej podstavu.');
      const res = vyskaHranoluPostup(z.podstava, V, z.jednotka, { na: z.na });
      const ob = obrazekZeZadani(z.podstava, undefined, z.jednotka);
      return { r: res, titulek: [`výška: ${nazevPodstavy(z.podstava)}, `, res.zadaniTex], obrazek: { hranol: { ...ob.hranol, v: Math.max(...ob.hranol.podstava.map((b) => b[0])) * 1.2 } } };
    }
    case 'prvky': {
      const res = prvkyPostup(z.n, z.co ?? 'hrany');
      return { r: res, titulek: [`vrcholy, hrany a stěny: ${jmenoHranolu(z.n)} hranol`] };
    }
  }
}

/** Údaje podstavy jako čísla (pro interaktivní model): obsah, obvod a tvar. */
export function podstavaCisla(druh: DruhPodstavy, x: Partial<Record<Klic, number>>): { Sp: R; o: R; tvar: TvarPodstavy } {
  const rx: Partial<Record<Klic, R>> = {};
  for (const [k, v] of Object.entries(x)) rx[k as Klic] = r(Math.round((v as number) * 100), 100);
  const Sp = obsahPodstavy(druh, rx).Sp;
  const o = obvodPodstavy(druh, rx).o;
  return { Sp, o, tvar: tvarPodstavy(druh, x) };
}
