// Generátory příkladů k tématům 2.18 (obvod a obsah čtverce, obdélníku a mnohoúhelníku, útvary
// ve čtvercové síti), 2.19 (obsah trojúhelníku, složené útvary) a 2.20 (obsah rovnoběžníku
// a lichoběžníku). Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-002-ZV9-005):
// Na začátku „Určí obsah a obvod mřížového útvaru ve čtvercové síti.“, Na cestě „Vypočítá obvod
// mnohoúhelníku.“ a „Vypočítá obsah čtverce, obdélníku a trojúhelníku.“, Splněno „Řeší úlohy
// včetně úloh z reálného světa, které zahrnují výpočet obsahu útvarů složených z obdélníků
// a trojúhelníků.“ Rovnoběžník a lichoběžník (2.20) jsou rozšíření stejného výsledku podle ŠVP.
// Slovní úlohy vycházejí z materiálu autora webu (dlažba, štít chaty, zahrada) a z článku
// Hromadová, Halas, Moravcová, Robová: Variace na téma lichoběžník a jeho obsah (MFI 2017).

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, plusR, r, rozvoj, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka } from './jednotky.ts';
import {
  delenimPostup,
  obrazekSlozeneho,
  obrazekUtvaru,
  obsahBodu,
  obsahKosoctvercePostup,
  obsahLichobeznikuPostup,
  obsahObdelnikuPostup,
  obsahPravouhlehoPostup,
  obsahRovnobeznikuPostup,
  obsahTrojuhelnikuPostup,
  obvodMnohouhelnikuPostup,
  obvodObdelnikuPostup,
  prevedR,
  resO,
  stranaCtverceObvodPostup,
  stranaObdelnikuObvodPostup,
  stranaCtvercePostup,
  textL,
  trojuhelnikZObsahuPostup,
  vyskaLichobeznikuPostup,
  zakladnaLichobeznikuPostup,
  type Bod,
  type Delka,
  type ObrazekO,
  type ReseniO,
  type ZadaniO,
} from './obsahy.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Číslo n/10^d jako zápis: „2,5“. */
const zd = (n: number, d = 0) => textR(r(n, 10 ** d)).replace(/ /g, '');
const D = (x: number | R, j: string | null): Delka => ({ x: typeof x === 'number' ? r(Math.round(x * 1000), 1000) : x, j: j ? jednotka(j) : null });
const Dd = (n: number, d: number, j: string): Delka => ({ x: r(n, 10 ** d), j: jednotka(j) });
const num = (x: R) => Number(x.c) / Number(x.j);
const pL = (x: R, j: string) => textL(x, jednotka(j));

function odpV(res: ReseniO): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}` };
}
const odpT = (x: R, t: string): Odpoved => ({ typ: 'velicina', hodnota: strR(x), jednotka: t, tex: `${texR(x)}\\ \\text{${t}}` });

/** Příklad s pokynem, výpočtem a obrázkem. */
function priklad(id: string, u: Uroven, res: ReseniO, pokyn: string, zobrazeniTex: string, napoveda: string, obrazek?: ObrazekO): Priklad {
  return {
    id,
    uroven: u,
    pokyn,
    zadaniTex: res.zadaniTex,
    zobrazeniTex,
    odpoved: odpV(res),
    reseni: [{ reseni: res }],
    jednotka: jednotka(res.jednotka!).text,
    obrazekObsah: obrazek,
    napoveda,
  };
}

/** Část řešení slovní úlohy, která není jedním vzorcem. */
function cast(kroky: Krok[], zaverTex: string, vysl: R, j: string | null): ReseniO {
  return { kroky, zadaniTex: '', zaverTex, vysl, jednotka: j };
}

/** Slovní úloha z několika částí; odpověď je výsledek poslední části, nebo zadaná. */
function slovniP(
  id: string,
  u: Uroven,
  text: string,
  casti: { nadpis?: string; reseni: ReseniO }[],
  napoveda: string,
  obrazek?: ObrazekO,
  odpoved?: { o: Odpoved; jednotka?: string },
): Priklad {
  const posl = casti[casti.length - 1].reseni;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: posl.zadaniTex,
    odpoved: odpoved?.o ?? odpV(posl),
    reseni: casti,
    jednotka: odpoved ? odpoved.jednotka : jednotka(posl.jednotka!).text,
    obrazekObsah: obrazek,
    napoveda,
  };
}

/** Celé číslo zaokrouhlené nahoru (počet balení, plechovek). */
const nahoru = (x: R) => Number((x.c + x.j - 1n) / x.j);
const kusu = (n: number, t: [string, string, string]) => `${n} ${n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]}`;

/** Vybere typ podle vah a zavolá generátor. */
function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

const JEDN = ['mm', 'cm', 'dm', 'm'];
/** Jednotka o jeden nebo dva řády menší (pro údaje v různých jednotkách). */
const MENSI: Record<string, string[]> = { m: ['dm', 'cm'], dm: ['cm', 'mm'], cm: ['mm'] };

/** Posun útvaru v síti tak, aby nejmenší souřadnice byly 0. */
function kNule(b: Bod[]): Bod[] {
  const x0 = Math.min(...b.map((p) => p[0]));
  const y0 = Math.min(...b.map((p) => p[1]));
  return b.map(([x, y]) => [x - x0, y - y0]);
}
/** Náhodné zrcadlení útvaru v síti (pořadí vrcholů zůstane). */
function zrcadli(rr: Rng, b: Bod[]): Bod[] {
  const fx = rr.dalsi() < 0.5;
  const fy = rr.dalsi() < 0.5;
  return kNule(b.map(([x, y]) => [fx ? -x : x, fy ? -y : y]));
}

// ---------------------------------------------------------------------------
// Útvary ve čtvercové síti (2.18)

/** Pravoúhlý útvar ze sloupců (skyline): strany vedou po čarách sítě. */
export function skyline(vysky: number[]): Bod[] {
  const w = vysky.length;
  const pts: Bod[] = [[0, 0], [w, 0], [w, vysky[w - 1]]];
  for (let i = w - 1; i >= 1; i--) {
    if (vysky[i] !== vysky[i - 1]) pts.push([i, vysky[i]], [i, vysky[i - 1]]);
  }
  pts.push([0, vysky[0]]);
  return pts;
}

function pravouhlyUtvar(rr: Rng): Bod[] {
  for (;;) {
    const useky = rr.cislo(2, 3);
    const v: number[] = [];
    for (let i = 0; i < useky; i++) {
      const h = rr.cislo(1, 5);
      const sirka = rr.cislo(1, 3);
      for (let k = 0; k < sirka; k++) v.push(h);
    }
    if (v.length < 3 || v.length > 8 || new Set(v).size < 2) continue;
    return zrcadli(rr, skyline(v));
  }
}

/** Útvar se šikmými stranami přes úhlopříčky čtverečků (počítání půlek). */
function sikmyUtvar(rr: Rng): Bod[] {
  const t = rr.cislo(0, 6);
  if (t === 0) {
    // domek: obdélník se střechou
    const k = rr.cislo(1, 3);
    const h = rr.cislo(1, 3);
    return zrcadli(rr, [[0, 0], [2 * k, 0], [2 * k, h], [k, h + k], [0, h]]);
  }
  if (t === 1) {
    // obdélník se seříznutým rohem
    const w = rr.cislo(3, 7);
    const h = rr.cislo(2, 5);
    const k = rr.cislo(1, Math.min(w, h) - 1);
    return zrcadli(rr, [[0, 0], [w, 0], [w, h - k], [w - k, h], [0, h]]);
  }
  if (t === 2) {
    // čtverec postavený na špičku
    const k = rr.cislo(1, 3);
    return [[k, 0], [2 * k, k], [k, 2 * k], [0, k]];
  }
  if (t === 3) {
    // šipka
    const w = rr.cislo(2, 5);
    const s = 2 * rr.cislo(2, 3);
    return zrcadli(rr, [[0, 1], [w, 1], [w, 0], [w + s / 2, s / 2], [w, s], [w, s - 1], [0, s - 1]]);
  }
  if (t === 4) {
    // rovnoběžník se sklonem 45°
    const w = rr.cislo(2, 6);
    const h = rr.cislo(1, 4);
    return zrcadli(rr, [[0, 0], [w, 0], [w + h, h], [h, h]]);
  }
  if (t === 5) {
    // rovnoramenný lichoběžník se šikmými rameny 45°
    const h = rr.cislo(1, 3);
    const w = 2 * h + rr.cislo(1, 5);
    return zrcadli(rr, [[0, 0], [w, 0], [w - h, h], [h, h]]);
  }
  // zuby
  const n = rr.cislo(2, 4);
  const h = rr.cislo(1, 2);
  const pts: Bod[] = [[0, 0], [2 * n, 0], [2 * n, h + 1]];
  for (let i = n; i >= 1; i--) pts.push([2 * i - 1, h], [2 * i - 2, h + 1]);
  return zrcadli(rr, pts);
}

const NAP_SIT = 'Spočítej celé čtverečky uvnitř útvaru. Půlky čtverečků spoj po dvou: dvě půlky dají jeden celý čtvereček.';
const NAP_SIT_OBVOD = 'Obejdi útvar po hranici a spočítej strany čtverečků, po kterých vede. Obvod je délka celé hranice, ne počet čtverečků uvnitř.';

function sitObsah(rr: Rng, id: string, u: Uroven): Priklad {
  const body = rr.dalsi() < 0.35 ? pravouhlyUtvar(rr) : sikmyUtvar(rr);
  const x = resO({ typ: 'sit', body });
  return priklad(id, u, x.r, 'Jeden čtvereček sítě má obsah 1 cm². Jaký obsah má útvar?', 'S = \\;?', NAP_SIT, { body, sit: true });
}

function sitObvod(rr: Rng, id: string, u: Uroven): Priklad {
  const body = pravouhlyUtvar(rr);
  const x = resO({ typ: 'sit', body, co: 'obvod' });
  return priklad(id, u, x.r, 'Strana jednoho čtverečku sítě měří 1 cm. Jaký obvod má útvar?', 'o = \\;?', NAP_SIT_OBVOD, { body, sit: true });
}

// ---------------------------------------------------------------------------
// Obdélník a čtverec (2.18)

const NAP_OBSAH_OBD = 'Obsah obdélníku: $S = a \\cdot b$. Obsah čtverce: $S = a \\cdot a$. Výsledek je v jednotkách čtverečních (cm², m²).';
const NAP_OBVOD_OBD = 'Obvod je součet délek všech stran. Obdélník: $o = 2 \\cdot (a + b)$, čtverec: $o = 4 \\cdot a$.';

function obdelnik(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(JEDN);
  const ctverec = rr.dalsi() < 0.35;
  const obvod = rr.dalsi() < 0.45;
  const a = rr.cislo(2, 15);
  let b = rr.cislo(2, 15);
  while (b === a) b = rr.cislo(2, 15);
  const z: ZadaniO = ctverec ? { typ: 'ctverec', a: String(a), co: obvod ? 'obvod' : 'obsah', jednotka: j } : { typ: 'obdelnik', a: String(a), b: String(b), co: obvod ? 'obvod' : 'obsah', jednotka: j };
  const x = resO(z);
  const T = jednotka(j).tex;
  return priklad(
    id,
    u,
    x.r,
    `Vypočítej ${obvod ? 'obvod' : 'obsah'} ${ctverec ? 'čtverce' : 'obdélníku'}.`,
    ctverec ? `a = ${a}\\ ${T},\\quad ${obvod ? 'o' : 'S'} = \\;?` : `a = ${a}\\ ${T},\\quad b = ${b}\\ ${T},\\quad ${obvod ? 'o' : 'S'} = \\;?`,
    obvod ? NAP_OBVOD_OBD : NAP_OBSAH_OBD,
    x.obrazek,
  );
}

/** Obdélník s desetinnými čísly nebo se stranami v různých jednotkách. */
function obdelnikJednotky(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const obvod = rr.dalsi() < 0.4;
  if (rr.dalsi() < 0.5) {
    // desetinná čísla
    const a = rr.cislo(11, 95);
    const b = rr.cislo(2, 12);
    const z: ZadaniO = { typ: 'obdelnik', a: zd(a, 1), b: String(b), co: obvod ? 'obvod' : 'obsah', jednotka: j };
    const x = resO(z);
    const T = jednotka(j).tex;
    return priklad(id, u, x.r, `Vypočítej ${obvod ? 'obvod' : 'obsah'} obdélníku.`, `a = ${zd(a, 1).replace(',', '{,}')}\\ ${T},\\quad b = ${b}\\ ${T},\\quad ${obvod ? 'o' : 'S'} = \\;?`, obvod ? NAP_OBVOD_OBD : NAP_OBSAH_OBD, x.obrazek);
  }
  const jm = rr.vyber(MENSI[j]);
  const k = num(prevedR(r(1), jednotka(j), jednotka(jm)));
  const a = rr.cislo(2, 9);
  let b = rr.cislo(2, Math.min(9 * k, 95));
  if (b % k === 0) b += 1;
  const z: ZadaniO = { typ: 'obdelnik', a: `${a} ${j}`, b: `${b} ${jm}`, co: obvod ? 'obvod' : 'obsah' };
  const x = resO(z);
  return priklad(
    id,
    u,
    x.r,
    `Vypočítej ${obvod ? 'obvod' : 'obsah'} obdélníku. Pozor na jednotky. Výsledek napiš v ${obvod ? jm : `${jm}²`}.`,
    `a = ${a}\\ ${jednotka(j).tex},\\quad b = ${b}\\ ${jednotka(jm).tex},\\quad ${obvod ? 'o' : 'S'} = \\;?`,
    'Nejdřív převeď obě strany na stejnou jednotku, teprve pak násob. Násobit decimetry s centimetry nejde.',
    x.obrazek,
  );
}

function mnohouhelnik(rr: Rng, id: string, u: Uroven): Priklad {
  const n = rr.cislo(3, 6);
  const j = rr.vyber(['cm', 'm', 'dm']);
  const desetinne = rr.dalsi() < 0.5;
  const strany = Array.from({ length: n }, () => (desetinne ? zd(rr.cislo(12, 89), 1) : String(rr.cislo(3, 25))));
  const res = obvodMnohouhelnikuPostup(strany.map((s) => ({ x: r(Math.round(Number(s.replace(',', '.')) * 10), 10), j: jednotka(j) })));
  const nazev = ['trojúhelníku', 'čtyřúhelníku', 'pětiúhelníku', 'šestiúhelníku'][n - 3];
  return priklad(
    id,
    u,
    res,
    `Strany ${nazev} měří ${strany.join(' ' + j + '; ')} ${j}. Jaký má obvod?`,
    `o = \\;?`,
    'Obvod mnohoúhelníku je součet délek všech jeho stran.',
  );
}

function stranaZ(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const t = rr.cislo(0, 3);
  const a = rr.cislo(2, 12);
  const b = rr.cislo(2, 12);
  const T = jednotka(j).tex;
  if (t === 0) {
    const res = delenimPostup(D(a * b, `${j}2`), D(a, j), 'obdelnik');
    return priklad(id, u, res, 'Obdélník má obsah S a jednu stranu a. Jak dlouhá je druhá strana?', `S = ${a * b}\\ ${jednotka(`${j}2`).tex},\\quad a = ${a}\\ ${T},\\quad b = \\;?`, 'Obsah je $S = a \\cdot b$. Druhou stranu dostaneš dělením: $b = S : a$.', obrazekUtvaru('obdelnik', [a, b], [`a = ${a} ${j}`, 'b = ?']));
  }
  if (t === 1) {
    const res = stranaCtvercePostup(D(a * a, `${j}2`));
    return priklad(id, u, res, 'Čtverec má obsah S. Jak dlouhá je jeho strana?', `S = ${a * a}\\ ${jednotka(`${j}2`).tex},\\quad a = \\;?`, 'Hledáš číslo, které vynásobené samo sebou dá obsah.', obrazekUtvaru('ctverec', [a], ['a = ?']));
  }
  if (t === 2) {
    const res = stranaCtverceObvodPostup(D(4 * a, j));
    return priklad(id, u, res, 'Čtverec má obvod o. Jak dlouhá je jeho strana?', `o = ${4 * a}\\ ${T},\\quad a = \\;?`, 'Čtverec má čtyři stejné strany: $a = o : 4$.', obrazekUtvaru('ctverec', [a], ['a = ?']));
  }
  const bb = a === b ? b + 1 : b;
  const res = stranaObdelnikuObvodPostup(D(2 * (a + bb), j), D(a, j));
  return priklad(id, u, res, 'Obdélník má obvod o a jednu stranu a. Jak dlouhá je druhá strana?', `o = ${2 * (a + bb)}\\ ${T},\\quad a = ${a}\\ ${T},\\quad b = \\;?`, 'Polovina obvodu je součet dvou sousedních stran $a + b$. Od ní odečti známou stranu.', obrazekUtvaru('obdelnik', [a, bb], [`a = ${a} ${j}`, 'b = ?']));
}

function slozenyL(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const a = rr.cislo(5, 12);
  const b = rr.cislo(4, 10);
  const c = rr.cislo(1, a - 2);
  const d = rr.cislo(1, b - 2);
  const metoda = rr.dalsi() < 0.5 ? 'rozklad' : 'doplneni';
  const x = resO({ typ: 'slozeny', druh: 'L', a: String(a), b: String(b), c: String(c), d: String(d), jednotka: j, metoda });
  const ob = obrazekSlozeneho('L', [a, b, c, d], [`${a} ${j}`, `${b} ${j}`, `${c} ${j}`, `${d} ${j}`]);
  return priklad(id, u, x.r, 'Vypočítej obsah útvaru. Všechny úhly jsou pravé.', 'S = \\;?', 'Rozděl útvar na dva obdélníky a jejich obsahy sečti. Nebo ho doplň na velký obdélník a chybějící roh odečti.', ob);
}

// ---------------------------------------------------------------------------
// Slovní úlohy 2.18

const SLOVNI_18: Gen[] = [
  // plot kolem zahrady bez branky
  (rr, id, u) => {
    const a = rr.cislo(12, 40);
    const b = rr.cislo(8, a - 2);
    const g = rr.vyber([1, 2, 3]);
    const res = obvodObdelnikuPostup(D(a, 'm'), D(b, 'm'));
    const o = 2 * (a + b);
    const druha = cast([{ popis: `Branka široká ${g} m se oplocovat nebude, odečti ji:`, latex: `${o} - ${g} = ${o - g}` }], `${o} - ${g} = ${o - g}\\ \\text{m}`, r(o - g), 'm');
    return slovniP(
      id,
      u,
      `Zahrada má tvar obdélníku ${a} m × ${b} m. Majitel ji chce oplotit pletivem, jen na místě branky široké ${g} m pletivo nebude. Kolik metrů pletiva potřebuje?`,
      [{ nadpis: 'Pletivo vede kolem celé zahrady, potřebujeme tedy obvod.', reseni: res }, { nadpis: 'Pak odečteme branku.', reseni: druha }],
      'Délka plotu je obvod zahrady: $o = 2 \\cdot (a + b)$. Pak odečti šířku branky.',
      obrazekUtvaru('obdelnik', [a, b], [`${a} m`, `${b} m`]),
    );
  },
  // dlažba v koupelně (materiál autora)
  (rr, id, u) => {
    const s = rr.vyber([20, 25, 30, 40, 50]);
    const nx = rr.cislo(4, 10);
    const ny = rr.cislo(3, nx);
    const bal = rr.vyber([6, 8, 10, 12]);
    const a = r(nx * s, 100);
    const b = r(ny * s, 100);
    const res = obsahObdelnikuPostup({ x: a, j: jednotka('m') }, { x: b, j: jednotka('m') }, { na: 'cm2' });
    const Sp = nx * ny * s * s;
    const pocet = nx * ny;
    const baleni = Math.ceil(pocet / bal);
    const druha = cast(
      [
        { popis: `Obsah jedné dlaždice:`, latex: `${s} \\cdot ${s} = ${s * s}` },
        { popis: 'Počet dlaždic: obsah podlahy vyděl obsahem dlaždice.', latex: `${texR(r(Sp))} : ${s * s} = ${pocet}` },
        { popis: `Kontrola jinak: do délky se vejde ${nx} dlaždic, do šířky ${ny}:`, latex: `${nx} \\cdot ${ny} = ${pocet}` },
        { popis: `Dlaždice se prodávají po ${bal} kusech. Počet balení zaokrouhli nahoru, aby dlaždice nechyběly:`, latex: `${pocet} : ${bal} ${rozvojHezky(r(pocet, bal))}` },
      ],
      `\\text{${kusu(baleni, ['balení', 'balení', 'balení'])}}`,
      r(baleni),
      null,
    );
    return slovniP(
      id,
      u,
      `Podlaha koupelny má tvar obdélníku ${pL(a, 'm')} × ${pL(b, 'm')}. Pokryjeme ji čtvercovými dlaždicemi se stranou ${s} cm, které se prodávají v balení po ${bal} kusech. Kolik balení musíme koupit?`,
      [{ nadpis: 'Nejdřív obsah podlahy. Rozměry dlaždice jsou v centimetrech, proto obsah převedeme na cm².', reseni: res }, { nadpis: 'Pak spočítáme dlaždice a balení.', reseni: druha }],
      'Obsah podlahy převeď na cm² a vyděl obsahem jedné dlaždice. Počet balení zaokrouhli nahoru.',
      obrazekUtvaru('obdelnik', [num(a), num(b)], [pL(a, 'm'), pL(b, 'm')]),
      { o: { typ: 'cislo', hodnota: baleni }, jednotka: 'balení' },
    );
  },
  // koberec a cena
  (rr, id, u) => {
    const a = rr.cislo(25, 60);
    const b = rr.cislo(20, a);
    const cena = rr.vyber([150, 200, 250, 300, 350, 400]);
    const res = obsahObdelnikuPostup(Dd(a, 1, 'm'), Dd(b, 1, 'm'));
    const S = r(a * b, 100);
    const Kc = kratR(S, r(cena));
    const druha = cast([{ popis: `Jeden metr čtvereční stojí ${cena} Kč:`, latex: `${texR(S)} \\cdot ${cena} = ${texR(Kc)}` }], `${texR(S)} \\cdot ${cena} = ${texR(Kc)}\\ \\text{Kč}`, Kc, null);
    return slovniP(
      id,
      u,
      `Pokoj má tvar obdélníku ${zd(a, 1)} m × ${zd(b, 1)} m. Koberec stojí ${cena} Kč za 1 m². Kolik zaplatíme za koberec na celou podlahu?`,
      [{ nadpis: 'Nejdřív obsah podlahy.', reseni: res }, { nadpis: 'Pak cena.', reseni: druha }],
      'Spočítej obsah podlahy v m² a vynásob ho cenou za 1 m².',
      obrazekUtvaru('obdelnik', [a, b], [`${zd(a, 1)} m`, `${zd(b, 1)} m`]),
      { o: odpT(Kc, 'Kč'), jednotka: 'Kč' },
    );
  },
  // pole v hektarech nebo arech
  (rr, id, u) => {
    const ha = rr.dalsi() < 0.5;
    const a = ha ? rr.cislo(10, 60) * 10 : rr.cislo(12, 60);
    const b = ha ? rr.cislo(5, 40) * 10 : rr.cislo(5, 40);
    const res = obsahObdelnikuPostup(D(a, 'm'), D(b, 'm'), { na: ha ? 'ha' : 'a' });
    return slovniP(
      id,
      u,
      `${ha ? 'Pole' : 'Pozemek'} má tvar obdélníku ${a} m × ${b} m. Jakou má výměru v ${ha ? 'hektarech' : 'arech'}?`,
      [{ nadpis: `Výměra je obsah. Spočítáme ho v m² a převedeme: $1\\ \\text{a} = 100\\ \\text{m}^2$, $1\\ \\text{ha} = 10\\,000\\ \\text{m}^2$.`, reseni: res }],
      `Obsah v m² převeď: 1 a = 100 m² (čtverec 10 m × 10 m), 1 ha = 10 000 m² (čtverec 100 m × 100 m).`,
      obrazekUtvaru('obdelnik', [a, b], [`${a} m`, `${b} m`]),
    );
  },
  // stěna bez okna: kolik barvy
  (rr, id, u) => {
    const a = rr.cislo(30, 60);
    const b = rr.cislo(25, 30);
    const c = rr.cislo(8, 15);
    const d = rr.cislo(8, 14);
    const x = resO({ typ: 'slozeny', druh: 'otvor', a: zd(a, 1), b: zd(b, 1), c: zd(c, 1), d: zd(d, 1), jednotka: 'm' });
    return slovniP(
      id,
      u,
      `Stěna pokoje je ${zd(a, 1)} m široká a ${zd(b, 1)} m vysoká. Je v ní okno ${zd(c, 1)} m × ${zd(d, 1)} m. Kolik m² stěny budeme malovat?`,
      [{ nadpis: 'Okno malovat nebudeme. Od obsahu celé stěny odečteme obsah okna.', reseni: x.r }],
      'Obsah stěny minus obsah okna.',
      x.obrazek,
    );
  },
  // stejný obvod, jiný obsah
  (rr, id, u) => {
    let a: number;
    let b: number;
    do {
      a = rr.cislo(3, 14);
      b = rr.cislo(1, 12);
    } while ((a + b) % 2 || a === b);
    const s = (a + b) / 2;
    const o = 2 * (a + b);
    const res = stranaCtverceObvodPostup(D(o, 'm'));
    const Sc = s * s;
    const So = a * b;
    const druha = cast(
      [
        { popis: 'Obsah čtvercového pozemku:', latex: `${s} \\cdot ${s} = ${Sc}` },
        { popis: 'Obsah obdélníkového pozemku:', latex: `${a} \\cdot ${b} = ${So}` },
        { popis: 'Rozdíl obsahů:', latex: `${Sc} - ${So} = ${Sc - So}` },
      ],
      `${Sc} - ${So} = ${Sc - So}\\ \\text{m}^2`,
      r(Sc - So),
      'm2',
    );
    return slovniP(
      id,
      u,
      `Pozemek tvaru obdélníku ${a} m × ${b} m je oplocený plotem. Stejně dlouhým plotem bychom oplotili čtvercový pozemek. O kolik m² by měl čtvercový pozemek větší obsah?`,
      [{ nadpis: `Plot má délku obvodu obdélníku: $o = 2 \\cdot (${a} + ${b}) = ${o}$ m. Čtverec se stejným obvodem má stranu:`, reseni: res }, { nadpis: 'Teď porovnáme obsahy.', reseni: druha }],
      'Spočítej obvod obdélníku, pak stranu čtverce se stejným obvodem ($a = o : 4$). Porovnej obsahy obou pozemků.',
      obrazekUtvaru('obdelnik', [a, b], [`${a} m`, `${b} m`]),
    );
  },
  // zvětšená strana čtverce
  (rr, id, u) => {
    const k = rr.vyber([2, 3, 4, 5]);
    const a = rr.cislo(2, 9);
    const S1 = a * a;
    const S2 = k * a * (k * a);
    const res = cast(
      [
        { popis: 'Obsah původního čtverce:', latex: `${a} \\cdot ${a} = ${S1}` },
        { popis: `Nový čtverec má stranu ${k}krát delší:`, latex: `${k} \\cdot ${a} = ${k * a}` },
        { popis: 'Obsah nového čtverce:', latex: `${k * a} \\cdot ${k * a} = ${S2}` },
        { popis: `Kolikrát je větší? Vyděl obsahy. Do nového čtverce se vejde ${k} · ${k} původních:`, latex: `${S2} : ${S1} = ${k * k} = ${k} \\cdot ${k}` },
      ],
      `${S2} : ${S1} = ${k * k}`,
      r(k * k),
      null,
    );
    return slovniP(
      id,
      u,
      `Čtvercový záhon má stranu ${a} m. Zahradník chce záhon, který bude mít stranu ${k}krát delší. Kolikrát větší obsah bude mít nový záhon?`,
      [{ reseni: res }],
      'Spočítej obsah původního i nového čtverce a vyděl je. Když stranu zvětšíš k-krát, vejde se do nového čtverce k · k původních.',
      undefined,
      { o: { typ: 'cislo', hodnota: k * k } },
    );
  },
];

const slovni18: Gen = (rr, id, u) => rr.vyber(SLOVNI_18)(rr, id, u);

// ---------------------------------------------------------------------------
// Trojúhelník (2.19)

const NAP_TROJ = 'Obsah trojúhelníku je polovina součinu strany a výšky k této straně: $S = \\frac{c \\cdot v_c}{2}$.';

function trojuhelnik(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(JEDN);
  const p = rr.vyber(['a', 'b', 'c']);
  const pravouhly = rr.dalsi() < 0.3;
  const a = rr.cislo(2, 16);
  const v = rr.cislo(2, 14);
  const T = jednotka(j).tex;
  if (pravouhly) {
    const x = resO({ typ: 'pravouhly', a: String(a), b: String(v), jednotka: j });
    return priklad(id, u, x.r, 'Vypočítej obsah pravoúhlého trojúhelníku s odvěsnami a a b.', `a = ${a}\\ ${T},\\quad b = ${v}\\ ${T},\\quad S = \\;?`, 'Pravoúhlý trojúhelník je polovina obdélníku: $S = \\frac{a \\cdot b}{2}$.', x.obrazek);
  }
  const posun = rr.vyber([0.3, 0.5, 0.7, -0.3, 1.25]) * a;
  const x = resO({ typ: 'trojuhelnik', strana: String(a), vyska: String(v), pismeno: p, jednotka: j, posun });
  return priklad(id, u, x.r, `Vypočítej obsah trojúhelníku se stranou ${p} a výškou k této straně.`, `${p} = ${a}\\ ${T},\\quad v_${p} = ${v}\\ ${T},\\quad S = \\;?`, NAP_TROJ, x.obrazek);
}

function trojuhelnikDes(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const p = rr.vyber(['a', 'b', 'c']);
  if (rr.dalsi() < 0.5) {
    const a = rr.cislo(15, 99);
    const v = rr.cislo(2, 12);
    const x = resO({ typ: 'trojuhelnik', strana: zd(a, 1), vyska: String(v), pismeno: p, jednotka: j, posun: 0.4 * (a / 10) });
    const T = jednotka(j).tex;
    return priklad(id, u, x.r, 'Vypočítej obsah trojúhelníku.', `${p} = ${zd(a, 1).replace(',', '{,}')}\\ ${T},\\quad v_${p} = ${v}\\ ${T},\\quad S = \\;?`, NAP_TROJ, x.obrazek);
  }
  const jm = rr.vyber(MENSI[j]);
  const k = num(prevedR(r(1), jednotka(j), jednotka(jm)));
  const a = rr.cislo(2, 9);
  let v = rr.cislo(3, Math.min(9 * k, 90));
  if (v % k === 0) v += 1;
  const x = resO({ typ: 'trojuhelnik', strana: `${a} ${j}`, vyska: `${v} ${jm}`, pismeno: p });
  return priklad(id, u, x.r, `Vypočítej obsah trojúhelníku. Výsledek napiš v ${jm}².`, `${p} = ${a}\\ ${jednotka(j).tex},\\quad v_${p} = ${v}\\ ${jednotka(jm).tex},\\quad S = \\;?`, 'Nejdřív převeď stranu i výšku na stejnou jednotku. Pak $S = \\frac{c \\cdot v_c}{2}$.', x.obrazek);
}

function trojuhelnikSit(rr: Rng, id: string, u: Uroven): Priklad {
  const c = rr.cislo(2, 8);
  const v = rr.cislo(2, 6);
  const p = rr.cislo(-2, c + 2);
  let body: Bod[] = kNule([[0, 0], [c, 0], [p, v]]);
  if (rr.dalsi() < 0.3) body = kNule(body.map(([x, y]) => [y, x]));
  else body = zrcadli(rr, body);
  const x = resO({ typ: 'sit', body, co: 'vzorec', utvar: 'trojuhelnik' });
  return priklad(id, u, x.r, 'Jeden čtvereček sítě má stranu 1 cm. Vypočítej obsah trojúhelníku.', 'S = \\;?', 'Najdi stranu, která vede po čáře sítě, a spočítej její délku. Výška k ní je kolmá vzdálenost protějšího vrcholu. Pak $S = \\frac{c \\cdot v_c}{2}$.', { body, sit: true });
}

function trojuhelnikDoplneni(rr: Rng, id: string, u: Uroven): Priklad {
  const w = rr.cislo(3, 8);
  const h = rr.cislo(3, 6);
  const p = rr.cislo(1, h - 1);
  const q = rr.cislo(1, w - 1);
  const body = zrcadli(rr, [[0, 0], [w, p], [q, h]]);
  const x = resO({ typ: 'sit', body, co: 'doplneni' });
  return priklad(id, u, x.r, 'Jeden čtvereček sítě má stranu 1 cm. Vypočítej obsah trojúhelníku.', 'S = \\;?', 'Žádná strana nevede po čáře sítě. Doplň trojúhelník na obdélník a odečti pravoúhlé trojúhelníky v rozích.', { body, sit: true });
}

function trojuhelnikZpet(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const p = rr.vyber(['a', 'b', 'c']);
  const a = rr.cislo(2, 14);
  const v = rr.cislo(2, 12);
  const S = r(a * v, 2);
  const vyska = rr.dalsi() < 0.6;
  const res = trojuhelnikZObsahuPostup({ x: S, j: jednotka(`${j}2`) }, D(vyska ? a : v, j), vyska ? 'vyska' : 'strana', { pismeno: p });
  const T = jednotka(j).tex;
  const T2 = jednotka(`${j}2`).tex;
  return priklad(
    id,
    u,
    res,
    vyska ? `Trojúhelník má obsah S a stranu ${p}. Jak dlouhá je výška k této straně?` : `Trojúhelník má obsah S a výšku ke straně ${p}. Jak dlouhá je strana ${p}?`,
    vyska ? `S = ${texR(S)}\\ ${T2},\\quad ${p} = ${a}\\ ${T},\\quad v_${p} = \\;?` : `S = ${texR(S)}\\ ${T2},\\quad v_${p} = ${v}\\ ${T},\\quad ${p} = \\;?`,
    'Dvojnásobek obsahu je součin strany a výšky. Vyděl ho tím, co znáš.',
    obrazekUtvaru('trojuhelnik', [a, v], vyska ? [`${p} = ${a} ${j}`, `v_${p} = ?`] : [`${p} = ?`, `v_${p} = ${v} ${j}`]),
  );
}

function slozeny19(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const t = rr.cislo(0, 2);
  if (t === 0) {
    const a = rr.cislo(3, 12);
    const b = rr.cislo(2, 8);
    const v = rr.cislo(2, 6);
    const x = resO({ typ: 'slozeny', druh: 'domek', a: String(a), b: String(b), v: String(v), jednotka: j });
    return priklad(id, u, x.r, 'Vypočítej obsah útvaru (obdélník a nad ním trojúhelník).', 'S = \\;?', 'Rozlož útvar na obdélník a trojúhelník. Obsahy sečti.', x.obrazek);
  }
  const a = rr.cislo(5, 12);
  const b = rr.cislo(4, 9);
  const c = rr.cislo(1, a - 2);
  const d = rr.cislo(1, b - 1);
  const metoda = rr.dalsi() < 0.5 ? 'rozklad' : 'doplneni';
  const x = resO({ typ: 'slozeny', druh: 'seriznuty', a: String(a), b: String(b), c: String(c), d: String(d), jednotka: j, metoda });
  const ob = obrazekSlozeneho('seriznuty', [a, b, c, d], [`${a} ${j}`, `${b} ${j}`, `${c} ${j}`, `${d} ${j}`]);
  return priklad(id, u, x.r, 'Vypočítej obsah útvaru. Úhly, které vypadají jako pravé, jsou pravé.', 'S = \\;?', 'Doplň útvar na obdélník a odečti chybějící pravoúhlý trojúhelník. Nebo ho rozlož na obdélníky a trojúhelník.', ob);
}

const SLOVNI_19: Gen[] = [
  // štít chaty (materiál autora)
  (rr, id, u) => {
    const a = rr.cislo(6, 10);
    const b = rr.cislo(25, 35);
    const v = rr.cislo(15, 30);
    const oc = rr.cislo(8, 12);
    const od = rr.cislo(8, 12);
    const vydatnost = rr.vyber([6, 8, 10]);
    const plech = rr.vyber([r(25, 10), r(4), r(5)]);
    const Sobd = kratR(r(a), r(b, 10));
    const St = delR(kratR(r(a), r(v, 10)), r(2));
    const So = kratR(r(2), kratR(r(oc, 10), r(od, 10)));
    const S = minusR(plusR(Sobd, St), So);
    const dva = kratR(r(2), S);
    const litry = delR(dva, r(vydatnost));
    const kusy = nahoru(delR(litry, plech));
    const tt = texR;
    const prvni = cast(
      [
        { popis: 'Obdélník:', latex: `${a} \\cdot ${tt(r(b, 10))} = ${tt(Sobd)}` },
        { popis: 'Trojúhelník nad ním:', latex: `\\frac{${a} \\cdot ${tt(r(v, 10))}}{2} = ${tt(St)}` },
        { popis: 'Dvě okna:', latex: `2 \\cdot ${tt(r(oc, 10))} \\cdot ${tt(r(od, 10))} = ${tt(So)}` },
        { popis: 'Natíraná plocha: obdélník a trojúhelník bez oken:', latex: `${tt(Sobd)} + ${tt(St)} - ${tt(So)} = ${tt(S)}` },
      ],
      `S = ${tt(S)}\\ \\text{m}^2`,
      S,
      'm2',
    );
    const lit = rozvojHezky(litry);
    const druha = cast(
      [
        { popis: 'Natíráme dvakrát:', latex: `2 \\cdot ${tt(S)} = ${tt(dva)}` },
        { popis: `Jeden litr vystačí na ${vydatnost} m²:`, latex: `${tt(dva)} : ${vydatnost} ${lit}` },
        { popis: `Plechovka má ${textR(plech)} l. Počet plechovek zaokrouhli nahoru:`, latex: `${lit.startsWith('=') ? tt(litry) : `${tt(dva)} : ${vydatnost}`} : ${tt(plech)} ${rozvojHezky(delR(litry, plech))}` },
      ],
      `\\text{${kusu(kusy, ['plechovka', 'plechovky', 'plechovek'])}}`,
      r(kusy),
      null,
    );
    return slovniP(
      id,
      u,
      `Štít chaty tvoří obdélník ${a} m × ${zd(b, 1)} m a nad ním trojúhelník se základnou ${a} m a výškou ${zd(v, 1)} m. Ve štítu jsou dvě okna ${zd(oc, 1)} m × ${zd(od, 1)} m. Štít natřeme dvakrát. Jeden litr barvy vystačí na ${vydatnost} m², barva se prodává v plechovkách po ${textR(plech)} l. Kolik plechovek koupíme?`,
      [{ nadpis: 'Nejdřív natíraná plocha: obdélník + trojúhelník − okna.', reseni: prvni }, { nadpis: 'Pak barva a plechovky.', reseni: druha }],
      'Sečti obdélník a trojúhelník, odečti okna. Plochu vynásob dvěma (dva nátěry), vyděl vydatností a pak objemem plechovky. Zaokrouhli nahoru.',
      obrazekSlozeneho('domek', [a, b / 10, v / 10], [`${a} m`, `${zd(b, 1)} m`, `v = ${zd(v, 1)} m`]),
      { o: { typ: 'cislo', hodnota: kusy }, jednotka: 'plechovek' },
    );
  },
  // trojúhelníková plachta
  (rr, id, u) => {
    const a = rr.cislo(20, 60);
    const v = rr.cislo(15, 40);
    const res = obsahTrojuhelnikuPostup(Dd(a, 1, 'm'), Dd(v, 1, 'm'), { pismeno: 'z', uvod: 'Plachta je trojúhelník se základnou $z$ a výškou $v_z$ k této základně. Jeho obsah je polovina součinu:' });
    return slovniP(
      id,
      u,
      `Stínicí plachta má tvar trojúhelníku. Jedna strana měří ${zd(a, 1)} m a výška k této straně je ${zd(v, 1)} m. Kolik m² látky plachta má?`,
      [{ reseni: res }],
      NAP_TROJ,
      obrazekUtvaru('trojuhelnik', [a, v], [`${zd(a, 1)} m`, `v = ${zd(v, 1)} m`], 0.6 * a),
    );
  },
  // pozemek tvaru pravoúhlého trojúhelníku v arech
  (rr, id, u) => {
    const a = rr.cislo(2, 9) * 10;
    const b = rr.cislo(2, 9) * 10;
    const res = obsahPravouhlehoPostup(D(a, 'm'), D(b, 'm'), { na: 'a' });
    return slovniP(
      id,
      u,
      `Pozemek má tvar pravoúhlého trojúhelníku. Strany u pravého úhlu měří ${a} m a ${b} m. Jakou výměru má pozemek v arech?`,
      [{ nadpis: 'Strany u pravého úhlu jsou odvěsny. Výměra je obsah, $1\\ \\text{a} = 100\\ \\text{m}^2$.', reseni: res }],
      'Pravoúhlý trojúhelník je polovina obdélníku. Výsledek v m² vyděl stem.',
      obrazekUtvaru('pravouhly', [a, b], [`${a} m`, `${b} m`]),
    );
  },
  // pravidelný šestiúhelník (materiál autora)
  (rr, id, u) => {
    const [s, v] = rr.vyber([[3, 26], [4, 35], [5, 43], [6, 52], [2, 17], [8, 69], [10, 87]] as [number, number][]);
    const St = delR(kratR(r(s), r(v, 10)), r(2));
    const S = kratR(r(6), St);
    const res = cast(
      [
        { popis: 'Šestiúhelník se skládá ze šesti shodných rovnostranných trojúhelníků se společným vrcholem ve středu. Obsah jednoho trojúhelníku:', latex: `\\frac{${s} \\cdot ${texR(r(v, 10))}}{2} = ${texR(St)}` },
        { popis: 'Celý šestiúhelník je šestkrát větší:', latex: `S = 6 \\cdot ${texR(St)} = ${texR(S)}` },
      ],
      `S = ${texR(S)}\\ \\text{cm}^2`,
      S,
      'cm2',
    );
    return slovniP(
      id,
      u,
      `Dlaždice má tvar pravidelného šestiúhelníku se stranou ${s} cm. Úsečky ze středu do vrcholů ho rozdělí na šest shodných rovnostranných trojúhelníků. Výška každého z nich je ${zd(v, 1)} cm. Jaký obsah má dlaždice?`,
      [{ reseni: res }],
      'Spočítej obsah jednoho trojúhelníku ($S = \\frac{a \\cdot v_a}{2}$) a vynásob ho šesti.',
    );
  },
  // vlajka: obdélník bez trojúhelníkového výřezu
  (rr, id, u) => {
    const a = rr.cislo(12, 20) * 10;
    const b = rr.cislo(8, 12) * 10;
    const hl = rr.cislo(3, 6) * 10;
    const So = a * b;
    const St = (b * hl) / 2;
    const res = cast(
      [
        { popis: 'Obsah celého obdélníku:', latex: `${a} \\cdot ${b} = ${texR(r(So))}` },
        { popis: 'Výřez je trojúhelník se stranou na kratší straně obdélníku a výškou rovnou hloubce výřezu:', latex: `\\frac{${b} \\cdot ${hl}}{2} = ${texR(r(St))}` },
        { popis: 'Výřez odečti:', latex: `${texR(r(So))} - ${texR(r(St))} = ${texR(r(So - St))}` },
        { popis: 'Převeď na dm²:', latex: `${texR(r(So - St))}\\ \\text{cm}^2 = ${texR(r(So - St, 100))}\\ \\text{dm}^2` },
      ],
      `S = ${texR(r(So - St, 100))}\\ \\text{dm}^2`,
      r(So - St, 100),
      'dm2',
    );
    return slovniP(
      id,
      u,
      `Praporek má tvar obdélníku ${a} cm × ${b} cm, ze kterého je na kratší straně vystřižený trojúhelník. Ten má stranu stejnou jako kratší strana obdélníku a hloubku (výšku) ${hl} cm. Kolik dm² látky má praporek?`,
      [{ nadpis: 'Doplnění: od obdélníku odečteme vystřižený trojúhelník.', reseni: res }],
      'Obsah obdélníku minus obsah trojúhelníku ($S = \\frac{c \\cdot v_c}{2}$). Nakonec převeď: 1 dm² = 100 cm².',
      { body: [[0, 0], [a, 0], [a, b], [0, b], [hl, b / 2]], strany: [{ i: 0, t: `${a} cm` }, { i: 1, t: `${b} cm` }], deleni: [[[0, 0], [0, b]]], vysky: [{ z: [hl, b / 2], pata: [0, b / 2], t: `${hl} cm` }] },
    );
  },
];
const slovni19: Gen = (rr, id, u) => rr.vyber(SLOVNI_19)(rr, id, u);

/** „= 7,9“, nebo „≐ 3,16“ (na setiny), když desetinné číslo nevyjde krátce. */
function rozvojHezky(x: R): string {
  const v = rozvoj(x);
  if (v && v.des.length <= 3) return `= ${texR(x)}`;
  const z = r(Math.round((Number(x.c) / Number(x.j)) * 100), 100);
  return `\\doteq ${texR(z)}`;
}

// ---------------------------------------------------------------------------
// Rovnoběžník a lichoběžník (2.20)

const NAP_ROVN = 'Obsah rovnoběžníku je strana krát výška k této straně: $S = a \\cdot v_a$. Šikmá strana do výpočtu nepatří.';
const NAP_LICH = 'Obsah lichoběžníku: $S = \\frac{(a + c) \\cdot v}{2}$. Nejdřív sečti základny, pak násob výškou a vyděl dvěma.';

function rovnobeznik(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(JEDN);
  const a = rr.cislo(3, 15);
  const v = rr.cislo(2, 12);
  const kos = rr.dalsi() < 0.3;
  const p = rr.vyber(['a', 'b']);
  const T = jednotka(j).tex;
  const x = resO({ typ: 'rovnobeznik', a: String(a), v: String(v), pismeno: p, jednotka: j });
  return priklad(
    id,
    u,
    x.r,
    kos ? `Kosočtverec má stranu ${p} a výšku k této straně. Vypočítej jeho obsah.` : `Vypočítej obsah rovnoběžníku se stranou ${p} a výškou k této straně.`,
    `${p} = ${a}\\ ${T},\\quad v_${p} = ${v}\\ ${T},\\quad S = \\;?`,
    kos ? 'Kosočtverec je rovnoběžník, proto $S = a \\cdot v_a$.' : NAP_ROVN,
    x.obrazek,
  );
}

/** Past: zadaná je i druhá strana, do výpočtu nepatří. */
function rovnobeznikPast(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const a = rr.cislo(4, 15);
  const v = rr.cislo(2, 10);
  const b = v + rr.cislo(1, 4);
  const T = jednotka(j).tex;
  const x = resO({ typ: 'rovnobeznik', a: String(a), v: String(v), b: String(b), jednotka: j });
  return priklad(id, u, x.r, `Rovnoběžník má strany ${a} ${j} a ${b} ${j}. Výška ke straně a = ${a} ${j} je ${v} ${j}. Vypočítej obsah.`, `a = ${a}\\ ${T},\\quad b = ${b}\\ ${T},\\quad v_a = ${v}\\ ${T},\\quad S = \\;?`, 'Násob stranu a výšku, která k ní patří. Druhou stranu nepotřebuješ: je šikmá a je delší než výška.', x.obrazek);
}

function lichobeznik(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(JEDN);
  const a = rr.cislo(5, 16);
  const c = rr.cislo(2, a - 1);
  const v = rr.cislo(2, 10);
  const T = jednotka(j).tex;
  const x = resO({ typ: 'lichobeznik', a: String(a), c: String(c), v: String(v), jednotka: j });
  return priklad(id, u, x.r, 'Vypočítej obsah lichoběžníku se základnami a, c a výškou v.', `a = ${a}\\ ${T},\\quad c = ${c}\\ ${T},\\quad v = ${v}\\ ${T},\\quad S = \\;?`, NAP_LICH, x.obrazek);
}

function lichobeznikDes(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  if (rr.dalsi() < 0.55) {
    const a = rr.cislo(40, 150);
    const c = rr.cislo(15, a - 10);
    const v = rr.cislo(15, 90);
    const x = resO({ typ: 'lichobeznik', a: zd(a, 1), c: zd(c, 1), v: zd(v, 1), jednotka: j });
    const T = jednotka(j).tex;
    const z = (n: number) => zd(n, 1).replace(',', '{,}');
    return priklad(id, u, x.r, 'Vypočítej obsah lichoběžníku.', `a = ${z(a)}\\ ${T},\\quad c = ${z(c)}\\ ${T},\\quad v = ${z(v)}\\ ${T},\\quad S = \\;?`, NAP_LICH, x.obrazek);
  }
  const jm = rr.vyber(MENSI[j]);
  const k = num(prevedR(r(1), jednotka(j), jednotka(jm)));
  const a = rr.cislo(3, 9);
  const c = rr.cislo(1, a - 1);
  let v = rr.cislo(3, Math.min(9 * k, 90));
  if (v % k === 0) v += 1;
  const x = resO({ typ: 'lichobeznik', a: `${a} ${j}`, c: `${c} ${j}`, v: `${v} ${jm}` });
  return priklad(id, u, x.r, `Vypočítej obsah lichoběžníku. Výsledek napiš v ${jm}².`, `a = ${a}\\ ${jednotka(j).tex},\\quad c = ${c}\\ ${jednotka(j).tex},\\quad v = ${v}\\ ${jednotka(jm).tex},\\quad S = \\;?`, 'Nejdřív převeď všechny délky na stejnou jednotku. Pak $S = \\frac{(a + c) \\cdot v}{2}$.', x.obrazek);
}

function kosoctverec(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const u1 = rr.cislo(3, 16);
  const u2 = rr.cislo(2, 14);
  const T = jednotka(j).tex;
  const x = resO({ typ: 'kosoctverec', u1: String(u1), u2: String(u2), jednotka: j });
  return priklad(id, u, x.r, 'Vypočítej obsah kosočtverce z délek jeho úhlopříček.', `u_1 = ${u1}\\ ${T},\\quad u_2 = ${u2}\\ ${T},\\quad S = \\;?`, 'Kosočtverec je polovina obdélníku, jehož strany jsou úhlopříčky: $S = \\frac{u_1 \\cdot u_2}{2}$.', x.obrazek);
}

function ctyruhelnikSit(rr: Rng, id: string, u: Uroven): Priklad {
  const lich = rr.dalsi() < 0.55;
  let body: Bod[];
  if (lich) {
    const a = rr.cislo(4, 9);
    const c = rr.cislo(1, a - 1);
    const v = rr.cislo(2, 5);
    const q = rr.cislo(-1, a - c + 1);
    body = kNule([[0, 0], [a, 0], [q + c, v], [q, v]]);
  } else {
    const a = rr.cislo(2, 7);
    const v = rr.cislo(2, 5);
    let s = rr.cislo(-3, 3);
    if (s === 0) s = 2;
    body = kNule([[0, 0], [a, 0], [a + s, v], [s, v]]);
  }
  const x = resO({ typ: 'sit', body, co: 'vzorec', utvar: lich ? 'lichobeznik' : 'rovnobeznik' });
  return priklad(id, u, x.r, `Jeden čtvereček sítě má stranu 1 cm. Vypočítej obsah ${lich ? 'lichoběžníku' : 'rovnoběžníku'}.`, 'S = \\;?', lich ? 'Spočítej délky obou základen a výšku (vzdálenost základen) ve čtverečcích. Pak $S = \\frac{(a + c) \\cdot v}{2}$.' : 'Spočítej délku vodorovné strany a výšku (vzdálenost protější strany) ve čtverečcích. Pak $S = a \\cdot v_a$.', { body, sit: true });
}

function zpet20(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'm', 'dm']);
  const T = jednotka(j).tex;
  const T2 = jednotka(`${j}2`).tex;
  const t = rr.cislo(0, 2);
  if (t === 0) {
    const a = rr.cislo(3, 14);
    const v = rr.cislo(2, 12);
    const res = delenimPostup(D(a * v, `${j}2`), D(a, j), 'rovnobeznik');
    return priklad(id, u, res, 'Rovnoběžník má obsah S a stranu a. Jak dlouhá je výška ke straně a?', `S = ${a * v}\\ ${T2},\\quad a = ${a}\\ ${T},\\quad v_a = \\;?`, 'Z $S = a \\cdot v_a$ plyne $v_a = S : a$.', obrazekUtvaru('rovnobeznik', [a, v], [`a = ${a} ${j}`, 'v_a = ?']));
  }
  const a = rr.cislo(5, 16);
  const c = rr.cislo(2, a - 1);
  const v = rr.cislo(2, 10);
  const S = r((a + c) * v, 2);
  if (t === 1) {
    const res = vyskaLichobeznikuPostup({ x: S, j: jednotka(`${j}2`) }, D(a, j), D(c, j));
    return priklad(id, u, res, 'Lichoběžník má obsah S a základny a, c. Jak velká je jeho výška?', `S = ${texR(S)}\\ ${T2},\\quad a = ${a}\\ ${T},\\quad c = ${c}\\ ${T},\\quad v = \\;?`, 'Dvojnásobek obsahu vyděl součtem základen: $v = \\frac{2 \\cdot S}{a + c}$.', obrazekUtvaru('lichobeznik', [a, c, v], [`a = ${a} ${j}`, `c = ${c} ${j}`, 'v = ?']));
  }
  const res = zakladnaLichobeznikuPostup({ x: S, j: jednotka(`${j}2`) }, D(a, j), D(v, j));
  return priklad(id, u, res, 'Lichoběžník má obsah S, základnu a a výšku v. Jak dlouhá je druhá základna c?', `S = ${texR(S)}\\ ${T2},\\quad a = ${a}\\ ${T},\\quad v = ${v}\\ ${T},\\quad c = \\;?`, 'Dvojnásobek obsahu vyděl výškou, dostaneš součet základen $a + c$. Od něj odečti $a$.', obrazekUtvaru('lichobeznik', [a, c, v], [`a = ${a} ${j}`, 'c = ?', `v = ${v} ${j}`]));
}

const SLOVNI_20: Gen[] = [
  // střecha porostlá mechem (MFI 2017)
  (rr, id, u) => {
    const a = rr.cislo(80, 120);
    const c = rr.cislo(30, a - 20);
    const v = rr.cislo(35, 55);
    const spotreba = rr.vyber([[1, 4], [1, 5], [1, 2]] as [number, number][]);
    const cena = rr.vyber([49, 55, 63, 72, 85]);
    const res = obsahLichobeznikuPostup(Dd(a, 1, 'm'), Dd(c, 1, 'm'), Dd(v, 1, 'm'));
    const S = res.vysl;
    const l = kratR(S, r(spotreba[0], spotreba[1]));
    const n = nahoru(l);
    const druha = cast(
      [
        { popis: `Na 1 m² je potřeba $\\frac{${spotreba[0]}}{${spotreba[1]}}$ litru, tedy obsah vyděl číslem ${spotreba[1]}:`, latex: `${texR(S)} : ${spotreba[1]} ${rozvojHezky(l)}` },
        { popis: `Roztok se prodává v litrových baleních. Počet balení zaokrouhli nahoru: potřebuješ ${kusu(n, ['balení', 'balení', 'balení'])}. Zaplatíš:`, latex: `${n} \\cdot ${cena} = ${n * cena}` },
      ],
      `${n} \\cdot ${cena} = ${n * cena}\\ \\text{Kč}`,
      r(n * cena),
      null,
    );
    return slovniP(
      id,
      u,
      `Část střechy porostlá mechem má tvar lichoběžníku. Jeho základny měří ${zd(a, 1)} m a ${zd(c, 1)} m, vzdálenost základen je ${zd(v, 1)} m. Na 1 m² je potřeba ${spotreba[0]}/${spotreba[1]} litru roztoku proti mechu. Roztok se prodává v litrových baleních po ${cena} Kč. Kolik zaplatíme?`,
      [{ nadpis: 'Nejdřív obsah střechy.', reseni: res }, { nadpis: 'Pak litry roztoku, balení a cena.', reseni: druha }],
      'Obsah lichoběžníku: $S = \\frac{(a + c) \\cdot v}{2}$. Pak spočítej litry, zaokrouhli nahoru na celá balení a vynásob cenou.',
      obrazekUtvaru('lichobeznik', [a, c, v], [`${zd(a, 1)} m`, `${zd(c, 1)} m`, `v = ${zd(v, 1)} m`], (a - c) * 0.7),
      { o: odpT(r(n * cena), 'Kč'), jednotka: 'Kč' },
    );
  },
  // zahrada a travní semeno (materiál autora)
  (rr, id, u) => {
    const a = rr.cislo(10, 30) * 2;
    const c = rr.cislo(5, a / 2 - 1) * 2;
    const v = rr.cislo(8, 25);
    const naKg = rr.vyber([25, 40, 50]);
    const bal = rr.vyber([1, 2, 5]);
    const res = obsahLichobeznikuPostup(D(a, 'm'), D(c, 'm'), D(v, 'm'));
    const S = res.vysl;
    const kg = delR(S, r(naKg));
    const n = nahoru(delR(kg, r(bal)));
    const druha = cast(
      [
        { popis: `Jeden kilogram semene stačí na ${naKg} m²:`, latex: `${texR(S)} : ${naKg} ${rozvojHezky(kg)}` },
        { popis: `Semeno se prodává po ${bal} kg. Počet balení zaokrouhli nahoru:`, latex: `${rozvojHezky(kg).startsWith('=') ? texR(kg) : `${texR(S)} : ${naKg}`} : ${bal} ${rozvojHezky(delR(kg, r(bal)))}` },
      ],
      `\\text{${kusu(n, ['balení', 'balení', 'balení'])}}`,
      r(n),
      null,
    );
    return slovniP(
      id,
      u,
      `Zahrada má tvar lichoběžníku se základnami ${a} m a ${c} m, vzdálenost základen je ${v} m. Celou ji osejeme trávou. Na ${naKg} m² trávníku je potřeba 1 kg semene a semeno se prodává v balení po ${bal} kg. Kolik balení je potřeba?`,
      [{ nadpis: 'Nejdřív výměra zahrady.', reseni: res }, { nadpis: 'Pak semeno.', reseni: druha }],
      'Spočítej obsah lichoběžníku, vyděl ho plochou na 1 kg a pak hmotností balení. Zaokrouhli nahoru.',
      obrazekUtvaru('lichobeznik', [a, c, v], [`${a} m`, `${c} m`, `v = ${v} m`]),
      { o: { typ: 'cislo', hodnota: n }, jednotka: 'balení' },
    );
  },
  // pole tvaru rovnoběžníku v hektarech
  (rr, id, u) => {
    const a = rr.cislo(15, 60) * 10;
    const v = rr.cislo(10, 40) * 10;
    const res = obsahRovnobeznikuPostup(D(a, 'm'), D(v, 'm'), { na: 'ha' });
    return slovniP(
      id,
      u,
      `Pole má tvar rovnoběžníku. Jedna jeho strana měří ${a} m a vzdálenost této strany od protější strany je ${v} m. Jakou výměru má pole v hektarech?`,
      [{ nadpis: 'Vzdálenost protějších stran je výška rovnoběžníku. $1\\ \\text{ha} = 10\\,000\\ \\text{m}^2$.', reseni: res }],
      NAP_ROVN,
      obrazekUtvaru('rovnobeznik', [a, v], [`${a} m`, `v = ${v} m`]),
    );
  },
  // průřez příkopu
  (rr, id, u) => {
    const a = rr.cislo(15, 40);
    const c = rr.cislo(5, a - 5);
    const v = rr.cislo(5, 15);
    const res = obsahLichobeznikuPostup(Dd(a, 1, 'm'), Dd(c, 1, 'm'), Dd(v, 1, 'm'));
    return slovniP(
      id,
      u,
      `Příkop u silnice má v průřezu tvar lichoběžníku. Nahoře je široký ${zd(a, 1)} m, dole ${zd(c, 1)} m a je hluboký ${zd(v, 1)} m. Jaký obsah má průřez příkopu?`,
      [{ nadpis: 'Šířka nahoře a dole jsou základny, hloubka je výška lichoběžníku.', reseni: res }],
      NAP_LICH,
      { ...obrazekUtvaru('lichobeznik', [a, c, v], [`${zd(a, 1)} m`, `${zd(c, 1)} m`, `v = ${zd(v, 1)} m`]), body: [[0, v], [a, v], [(a + c) / 2, 0], [(a - c) / 2, 0]], strany: [{ i: 0, t: `${zd(a, 1)} m` }, { i: 2, t: `${zd(c, 1)} m` }], vysky: [{ z: [a * 0.45, v], pata: [a * 0.45, 0], t: `${zd(v, 1)} m` }] },
    );
  },
  // dlaždice tvaru kosočtverce
  (rr, id, u) => {
    const [u1, u2] = rr.vyber([[20, 10], [30, 20], [40, 20], [40, 25], [50, 20], [25, 20], [24, 15]] as [number, number][]);
    const Sm = rr.cislo(2, 6);
    const res = obsahKosoctvercePostup(D(u1, 'cm'), D(u2, 'cm'));
    const Sd = (u1 * u2) / 2;
    const plocha = Sm * 10000;
    const pocet = Math.ceil(plocha / Sd);
    const druha = cast(
      [
        { popis: 'Plochu převeď na cm²:', latex: `${Sm}\\ \\text{m}^2 = ${texR(r(plocha))}\\ \\text{cm}^2` },
        { popis: 'Vyděl obsahem jedné dlaždice (bez prořezu):', latex: `${texR(r(plocha))} : ${texR(r(Sd))} ${rozvojHezky(r(plocha, Sd))}` },
      ],
      `\\text{${kusu(pocet, ['dlaždice', 'dlaždice', 'dlaždic'])}}`,
      r(pocet),
      null,
    );
    return slovniP(
      id,
      u,
      `Dlaždice má tvar kosočtverce s úhlopříčkami ${u1} cm a ${u2} cm. Kolik dlaždic je potřeba na plochu ${Sm} m², když nepočítáme s prořezem? (Pokud nevyjde celé číslo, zaokrouhli nahoru.)`,
      [{ nadpis: 'Nejdřív obsah jedné dlaždice.', reseni: res }, { nadpis: 'Pak počet dlaždic.', reseni: druha }],
      'Obsah kosočtverce: $S = \\frac{u_1 \\cdot u_2}{2}$. Plochu v m² převeď na cm² a vyděl obsahem dlaždice.',
      obrazekUtvaru('kosoctverec', [u1, u2], [`${u1} cm`, `${u2} cm`]),
      { o: { typ: 'cislo', hodnota: pocet }, jednotka: 'dlaždic' },
    );
  },
  // dům se střechou tvaru lichoběžníku (čelní stěna)
  (rr, id, u) => {
    const a = rr.cislo(8, 14);
    const b = rr.cislo(3, 6);
    const c = rr.cislo(2, a - 4);
    const v = rr.cislo(2, 4);
    const x = resO({ typ: 'slozeny', druh: 'lichObd', a: String(a), b: String(b), c: String(c), v: String(v), jednotka: 'm' });
    return slovniP(
      id,
      u,
      `Čelní stěna stodoly se skládá z obdélníku ${a} m × ${b} m a nad ním z lichoběžníku. Dolní základna lichoběžníku je ${a} m, horní ${c} m a jeho výška je ${v} m. Kolik m² má čelní stěna?`,
      [{ nadpis: 'Rozklad: obdélník + lichoběžník.', reseni: x.r }],
      'Sečti obsah obdélníku ($a \\cdot b$) a lichoběžníku ($\\frac{(a + c) \\cdot v}{2}$).',
      x.obrazek,
    );
  },
];
const slovni20: Gen = (rr, id, u) => rr.vyber(SLOVNI_20)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const T18: Tabulka = {
  1: [
    ['sitObsah', 0.35, sitObsah],
    ['sitObvod', 0.25, sitObvod],
    ['obdelnik', 0.4, obdelnik],
  ],
  2: [
    ['jednotky', 0.3, obdelnikJednotky],
    ['mnohouhelnik', 0.2, mnohouhelnik],
    ['strana', 0.3, stranaZ],
    ['slozeny', 0.2, slozenyL],
  ],
  3: [
    ['slovni', 0.75, slovni18],
    ['slozeny', 0.25, slozenyL],
  ],
};

const T19: Tabulka = {
  1: [
    ['trojuhelnik', 0.6, trojuhelnik],
    ['sit', 0.4, trojuhelnikSit],
  ],
  2: [
    ['desetinne', 0.3, trojuhelnikDes],
    ['zpet', 0.35, trojuhelnikZpet],
    ['doplneni', 0.35, trojuhelnikDoplneni],
  ],
  3: [
    ['slozeny', 0.4, slozeny19],
    ['slovni', 0.6, slovni19],
  ],
};

const T20: Tabulka = {
  1: [
    ['rovnobeznik', 0.4, rovnobeznik],
    ['lichobeznik', 0.4, lichobeznik],
    ['sit', 0.2, ctyruhelnikSit],
  ],
  2: [
    ['desetinne', 0.3, lichobeznikDes],
    ['kosoctverec', 0.2, kosoctverec],
    ['past', 0.2, rovnobeznikPast],
    ['zpet', 0.3, zpet20],
  ],
  3: [
    ['zpet', 0.25, zpet20],
    ['slovni', 0.75, slovni20],
  ],
};

function generator(tab: Tabulka, pfx: string) {
  return (uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad => {
    const rr = rng(seed);
    const typ = vyberTyp(
      rr,
      tab[uroven].map(([k, v]) => [k, v] as [string, number]),
      volby.typ,
    );
    const g = tab[uroven].find(([k]) => k === typ)![2];
    return g(rr, `${pfx}${uroven}-${typ}-${seed}`, uroven);
  };
}

export const generujMnohouhelniky = generator(T18, 'ob');
export const generujTrojuhelniky = generator(T19, 'tr');
export const generujRovnobezniky = generator(T20, 'rl');

/** Pro testy: typy podle úrovní. */
export const TYPY = {
  mnohouhelniky: Object.fromEntries(Object.entries(T18).map(([u, t]) => [u, t.map(([k]) => k)])),
  trojuhelniky: Object.fromEntries(Object.entries(T19).map(([u, t]) => [u, t.map(([k]) => k)])),
  rovnobezniky: Object.fromEntries(Object.entries(T20).map(([u, t]) => [u, t.map(([k]) => k)])),
};

export { obsahBodu };
