// Generátor příkladů k tématu 2.46: přímá a nepřímá úměrnost, trojčlenka.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-016, s oporou v ZV9-019):
//   Na začátku „Sestaví tabulku nebo grafické znázornění popisující situaci s poměrem a procenty.“
//              (ZV9-019: „Rozpozná závislost mezi dvěma veličinami.“, „Vyčte z tabulky nebo grafu
//              závislosti požadované informace.“)
//   Na cestě   „Popíše a zdůvodní závislosti v řešeném problému.“
//   Splněno    „Řeší reálné problémy pomocí poměru a úměry.“, „Zapíše podíl jako dva stejné poměry
//              a modeluje proporcionální vztah.“
// Na webu:
//   1 = Na začátku – rozpoznání přímé a nepřímé úměrnosti ze situace, doplnění tabulky přímé
//       úměrnosti, jednoduchá trojčlenka (přímá i nepřímá) s celými čísly
//   2 = Na cestě   – rozpoznání z tabulky a zdůvodnění podíly a součiny, doplnění tabulky nepřímé
//       úměrnosti (i chybějící x), čtení z grafu, trojčlenka s desetinnými čísly, druh si žák určí sám
//   3 = Splněno    – trojčlenka s převodem jednotek, složená trojčlenka, slovní úlohy o více krocích

import {
  doplnTabulkuPostup,
  MOZNOSTI,
  NAZVY_DRUHU,
  rozpoznejPostup,
  slozenaPostup,
  texHodnoty,
  trojclenka,
  trojclenkaPostup,
  tvar,
  type Druh,
  type GrafZadani,
  type ReseniUm,
  type Troj,
  type Udaj,
  type Vysledek,
} from './umernost.ts';
import { delR, kratR, r, rozvoj, strR, texR, textR, zalom, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import type { Krok } from './zlomky.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const k = (popis: string, latex?: string): Krok => (latex ? { popis, latex: zalom(latex, 22) } : { popis });
const n = (x: number) => r(x);
/** desetinné číslo ze zápisu „0.25“ */
const d = (s: string) => {
  const [c, des = ''] = s.split('.');
  return r(BigInt(c + des), 10n ** BigInt(des.length));
};
const mist = (x: R) => rozvoj(x)?.des.length ?? 99;
const jeCele = (x: R) => x.j === 1n;
const num = (x: R) => Number(x.c) / Number(x.j);

// ---------------------------------------------------------------------------
// Odpovědi

const TEXTY_MOZNOSTI = MOZNOSTI.map((m) => NAZVY_DRUHU[m]);
const odpVolba = (v: Vysledek): Odpoved => ({ typ: 'volba', moznosti: TEXTY_MOZNOSTI, spravne: MOZNOSTI.indexOf(v) });
const odpHodnoty = (xs: R[]): Odpoved => ({ typ: 'hodnoty', hodnoty: xs.map(strR), tex: texHodnoty(xs) });
/** Údaj s popiskem (kg, Kč, dní): stačí napsat číslo. */
const odpVel = (x: R, t: string): Odpoved => ({ typ: 'velicina', hodnota: strR(x), jednotka: t, tex: `${texR(x)}\\ \\text{${t}}` });

const NAP_PRIMA = 'Přímá úměrnost: kolikrát víc (méně) vlevo, tolikrát víc (méně) vpravo. Šipky míří stejně: x = známý údaj · nový : starý.';
const NAP_NEPRIMA = 'Nepřímá úměrnost: kolikrát víc vlevo, tolikrát méně vpravo. Šipky míří opačně: x = známý údaj · starý : nový. Součin zůstává stejný.';
const NAP_ROZPOZNEJ = 'Zeptej se: když se jedna veličina zvětší dvakrát (třikrát), zvětší se druhá také dvakrát (přímá), nebo se dvakrát zmenší (nepřímá)? Nebo ani jedno?';
const NAP_TABULKA = 'U přímé úměrnosti je podíl y : x stále stejný (koeficient k), u nepřímé je stejný součin x · y. Spočítej k z úplného sloupce.';

/** Slovní úloha: zadání, úvaha, postup a odpověď. */
interface Slovni {
  text: string;
  uvaha: string;
  res: ReseniUm;
  odpoved: Odpoved;
  jednotka?: string;
  napoveda: string;
  graf?: GrafZadani;
}
function slovniPriklad(id: string, u: Uroven, x: Slovni): Priklad {
  return { id, uroven: u, slovni: x.text, zadaniTex: x.res.zadaniTex, odpoved: x.odpoved, reseni: [{ nadpis: x.uvaha, reseni: x.res }], jednotka: x.jednotka, napoveda: x.napoveda, graf: x.graf };
}

// ---------------------------------------------------------------------------
// Situace k rozpoznání (podle příkladů ve zdrojích: nákup, rychlost a čas, dělníci, obdélník se stálým
// obsahem, lahve na mošt; věk rodičů a dětí u Blažkové jako závislost, která úměrností není)

interface Situace {
  text: string;
  druh: Vysledek;
  proc: string;
  ukazka: (r0: Rng) => { xs: R[]; ys: R[]; hlavicky: [string, string] };
}

const SITUACE: Situace[] = [
  {
    text: 'Hmotnost jablek, která kupuješ, a cena, kterou za ně zaplatíš (kilogram stojí pořád stejně).',
    druh: 'prima',
    proc: 'Kolikrát víc kilogramů koupíš, tolikrát víc zaplatíš. Je to přímá úměrnost.',
    ukazka: (r0) => {
      const c = r0.vyber([25, 30, 35, 40, 45]);
      return { xs: [1, 2, 3].map(n), ys: [c, 2 * c, 3 * c].map(n), hlavicky: ['hmotnost (kg)', 'cena (Kč)'] };
    },
  },
  {
    text: 'Počet rohlíků v nákupu a cena za ně (všechny rohlíky stojí stejně).',
    druh: 'prima',
    proc: 'Dvakrát víc rohlíků stojí dvakrát víc korun. Je to přímá úměrnost, koeficient je cena jednoho rohlíku.',
    ukazka: (r0) => {
      const c = r0.vyber([3, 4, 5]);
      return { xs: [2, 5, 10].map(n), ys: [2 * c, 5 * c, 10 * c].map(n), hlavicky: ['rohlíky (ks)', 'cena (Kč)'] };
    },
  },
  {
    text: 'Doba jízdy a ujetá vzdálenost, když auto jede pořád stejnou rychlostí.',
    druh: 'prima',
    proc: 'Za dvakrát delší dobu ujede auto stejnou rychlostí dvakrát delší dráhu. Je to přímá úměrnost, koeficient je rychlost.',
    ukazka: (r0) => {
      const v = r0.vyber([50, 60, 70, 80, 90]);
      return { xs: [1, 2, 3].map(n), ys: [v, 2 * v, 3 * v].map(n), hlavicky: ['doba (h)', 'dráha (km)'] };
    },
  },
  {
    text: 'Délka strany čtverce a jeho obvod.',
    druh: 'prima',
    proc: 'Obvod čtverce je $o = 4 \\cdot a$. Dvakrát delší strana dá dvakrát větší obvod. Je to přímá úměrnost s koeficientem 4.',
    ukazka: () => ({ xs: [1, 2, 5].map(n), ys: [4, 8, 20].map(n), hlavicky: ['strana (cm)', 'obvod (cm)'] }),
  },
  {
    text: 'Počet odpracovaných hodin a výdělek brigádníka (za každou hodinu dostane stejně).',
    druh: 'prima',
    proc: 'Kolikrát víc hodin odpracuje, tolikrát víc vydělá. Je to přímá úměrnost, koeficient je hodinová mzda.',
    ukazka: (r0) => {
      const c = r0.vyber([120, 140, 150, 160, 180]);
      return { xs: [2, 4, 8].map(n), ys: [2 * c, 4 * c, 8 * c].map(n), hlavicky: ['hodiny', 'výdělek (Kč)'] };
    },
  },
  {
    text: 'Počet dělníků a doba, za kterou udělají stejnou práci (všichni pracují stejně rychle).',
    druh: 'neprima',
    proc: 'Kolikrát víc dělníků, tolikrát kratší doba. Je to nepřímá úměrnost: součin počtu dělníků a doby se nemění.',
    ukazka: (r0) => {
      const c = r0.vyber([12, 24, 36]);
      return { xs: [1, 2, 3].map(n), ys: [c, c / 2, c / 3].map(n), hlavicky: ['dělníci', 'doba (h)'] };
    },
  },
  {
    text: 'Rychlost auta a doba, za kterou projede pořád stejnou trasu.',
    druh: 'neprima',
    proc: 'Dvakrát vyšší rychlostí projede stejnou trasu za poloviční dobu. Je to nepřímá úměrnost, součin rychlosti a doby je délka trasy.',
    ukazka: (r0) => {
      const s = r0.vyber([120, 240]);
      return { xs: [40, 60, 120].map(n), ys: [s / 40, s / 60, s / 120].map(n), hlavicky: ['rychlost (km/h)', 'doba (h)'] };
    },
  },
  {
    text: 'Počet stejných dílků, na které rozkrojíš dort, a hmotnost jednoho dílku.',
    druh: 'neprima',
    proc: 'Dvakrát víc dílků znamená dvakrát menší dílek. Je to nepřímá úměrnost: součin počtu dílků a hmotnosti dílku je hmotnost dortu.',
    ukazka: (r0) => {
      const m = r0.vyber([1200, 1600, 2400]);
      return { xs: [4, 8, 16].map(n), ys: [m / 4, m / 8, m / 16].map(n), hlavicky: ['dílky', 'dílek (g)'] };
    },
  },
  {
    text: 'Délka a šířka obdélníku, který má pořád stejný obsah.',
    druh: 'neprima',
    proc: 'Obsah je délka krát šířka. Když se délka zvětší dvakrát, šířka se musí dvakrát zmenšit, aby obsah zůstal stejný. Je to nepřímá úměrnost.',
    ukazka: () => ({ xs: [2, 4, 8].map(n), ys: [12, 6, 3].map(n), hlavicky: ['délka (cm)', 'šířka (cm)'] }),
  },
  {
    text: 'Objem jedné lahve a počet lahví, které naplníš pořád stejným množstvím moštu.',
    druh: 'neprima',
    proc: 'Do dvakrát menších lahví naliješ stejný mošt do dvakrát většího počtu lahví. Je to nepřímá úměrnost: objem lahve krát počet lahví je celé množství moštu.',
    ukazka: () => ({ xs: [d('0.75'), d('1.5'), n(3)], ys: [160, 80, 40].map(n), hlavicky: ['lahev (l)', 'počet lahví'] }),
  },
  {
    text: 'Věk dítěte a jeho výška.',
    druh: 'zadna',
    proc: 'Starší dítě bývá vyšší, ale dvakrát starší dítě není dvakrát vyšší. Desetileté dítě měří asi 140 cm, dvacetiletý člověk ne 280 cm. Není to přímá ani nepřímá úměrnost.',
    ukazka: () => ({ xs: [1, 5, 10].map(n), ys: [75, 110, 140].map(n), hlavicky: ['věk (roky)', 'výška (cm)'] }),
  },
  {
    text: 'Petrův věk a věk jeho maminky.',
    druh: 'zadna',
    proc: 'Oba stárnou stejně rychle, a tak se jejich věk liší pořád o stejný počet let. Když bude Petr dvakrát starší, maminka dvakrát starší nebude. Není to přímá ani nepřímá úměrnost.',
    ukazka: (r0) => {
      const m = r0.vyber([24, 26, 28, 30]);
      return { xs: [1, 2, 4].map(n), ys: [m + 1, m + 2, m + 4].map(n), hlavicky: ['Petr (roky)', 'maminka (roky)'] };
    },
  },
  {
    text: 'Ujeté kilometry a cena jízdy taxíkem, když platíš nástupní poplatek a pak stejnou částku za každý kilometr.',
    druh: 'zadna',
    proc: 'S kilometry cena roste, ale kvůli nástupnímu poplatku ne „kolikrát, tolikrát“: dvakrát delší jízda není dvakrát dražší. Není to přímá úměrnost.',
    ukazka: (r0) => {
      const z = r0.vyber([40, 50, 60]);
      const c = r0.vyber([25, 30, 35]);
      return { xs: [1, 2, 4].map(n), ys: [z + c, z + 2 * c, z + 4 * c].map(n), hlavicky: ['km', 'cena (Kč)'] };
    },
  },
  {
    text: 'Délka strany čtverce a jeho obsah.',
    druh: 'zadna',
    proc: 'Obsah čtverce je $S = a \\cdot a$. Dvakrát delší strana dá čtyřikrát větší obsah, ne dvakrát. Není to přímá úměrnost.',
    ukazka: () => ({ xs: [1, 2, 3].map(n), ys: [1, 4, 9].map(n), hlavicky: ['strana (cm)', 'obsah (cm²)'] }),
  },
];

function rozpoznej(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SITUACE);
  const uk = s.ukazka(r0);
  const res = rozpoznejPostup(uk.xs, uk.ys, uk.hlavicky);
  if (res.druh !== s.druh) throw new Error(`${id}: ukázka nesedí se situací ${s.text}`);
  const reseni: ReseniUm = { ...res, kroky: [k('Vyzkoušej to na číslech, třeba v této tabulce:', res.zadaniTex), ...res.kroky] };
  return {
    id,
    uroven: u,
    slovni: `Jaký vztah je mezi těmito veličinami? ${s.text}`,
    zadaniTex: res.zadaniTex,
    odpoved: odpVolba(s.druh),
    reseni: [{ nadpis: s.proc, reseni: reseni }],
    napoveda: NAP_ROZPOZNEJ,
  };
}

// ---------------------------------------------------------------------------
// Tabulky

const TAB_PRIMA: { hlavicky: [string, string]; k: number[]; text: string }[] = [
  { hlavicky: ['x (ks)', 'y (Kč)'], k: [8, 9, 12, 14, 15], text: 'Jogurty stojí všechny stejně. V tabulce je počet jogurtů x a jejich cena y.' },
  { hlavicky: ['x (ks)', 'y (Kč)'], k: [12, 15, 18, 22, 25], text: 'Sešity stojí všechny stejně. V tabulce je počet sešitů x a jejich cena y.' },
  { hlavicky: ['x (ks)', 'y (Kč)'], k: [60, 80, 120, 150], text: 'Všechny vstupenky do kina stojí stejně. V tabulce je počet vstupenek x a jejich cena y.' },
  { hlavicky: ['x (h)', 'y (km)'], k: [4, 5, 15, 40, 60, 80], text: 'Jede se pořád stejnou rychlostí. V tabulce je doba jízdy x a ujetá dráha y.' },
  { hlavicky: ['x (m)', 'y (Kč)'], k: [30, 45, 60, 90, 120], text: 'Metr látky stojí pořád stejně. V tabulce je délka látky x a její cena y.' },
];

/** Vzestupná řada různých čísel z dané nabídky. */
function rada(r0: Rng, nabidka: number[], pocet: number): number[] {
  const s = new Set<number>();
  while (s.size < pocet) s.add(r0.vyber(nabidka));
  return [...s].sort((a, b) => a - b);
}

function tabulka1(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(TAB_PRIMA);
  const kk = r0.vyber(s.k);
  const xs = rada(r0, [1, 2, 3, 4, 5, 6, 7, 8, 10, 12], 5);
  const ys = xs.map((x) => x * kk);
  const plny = r0.cislo(0, 4);
  const mezery = new Set<number>();
  while (mezery.size < 2) {
    const i = r0.cislo(0, 4);
    if (i !== plny) mezery.add(i);
  }
  const yz = ys.map((y, i) => (mezery.has(i) ? null : n(y)));
  const res = doplnTabulkuPostup(xs.map(n), yz, 'prima', s.hlavicky);
  return {
    id,
    uroven: u,
    pokyn: `${s.text} Doplň tabulku přímé úměrnosti. Chybějící čísla napiš zleva doprava, oddělená středníkem.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: odpHodnoty(res.hodnoty!),
    reseni: [{ reseni: res }],
    napoveda: 'Z úplného sloupce zjisti, kolik stojí jeden kus (podíl y : x). Pak tím číslem násob.',
  };
}

const TAB_NEPRIMA: { hlavicky: [string, string]; k: number[]; xs: number[]; text: string }[] = [
  { hlavicky: ['x', 'y (dny)'], k: [12, 24, 36, 60], xs: [1, 2, 3, 4, 5, 6, 8, 10, 12], text: 'Všichni dělníci pracují stejně rychle a dělají stejnou práci. V tabulce je počet dělníků x a doba práce y.' },
  { hlavicky: ['x (km/h)', 'y (h)'], k: [120, 180, 240, 360], xs: [20, 30, 40, 45, 60, 80, 90, 120], text: 'Auto jede pořád stejnou trasu. V tabulce je rychlost x a doba jízdy y.' },
  { hlavicky: ['x (cm)', 'y (cm)'], k: [24, 36, 48, 60], xs: [1, 2, 3, 4, 5, 6, 8, 10, 12], text: 'Obdélníky mají všechny stejný obsah. V tabulce je délka x a šířka y.' },
  { hlavicky: ['x', 'y (h)'], k: [12, 18, 24, 30], xs: [1, 2, 3, 4, 5, 6, 8], text: 'Všechna čerpadla čerpají stejně rychle a vyčerpávají stejný bazén. V tabulce je počet čerpadel x a doba čerpání y.' },
];

function tabulka2(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const prima = r0.dalsi() < 0.35;
    let xs: R[];
    let ys: R[];
    let hlavicky: [string, string];
    let text: string;
    if (prima) {
      // přímá úměrnost s desetinnými čísly (pomeranče, Činčerová)
      const kk = d(r0.vyber(['1.5', '2.5', '12', '24', '0.5', '3.5']));
      const xx = rada(r0, [1, 2, 3, 4, 5, 6, 8, 10], 4).map(n);
      xs = r0.dalsi() < 0.5 ? [d('0.5'), ...xx.slice(1)] : xx;
      ys = xs.map((x) => kratR(x, kk));
      hlavicky = ['x (kg)', 'y (Kč)'];
      text = 'Cena je přímo úměrná množství. V tabulce je hmotnost zboží x a jeho cena y.';
    } else {
      const s = r0.vyber(TAB_NEPRIMA);
      const kk = r0.vyber(s.k);
      const xx = rada(r0, s.xs.filter((x) => mist(delR(n(kk), n(x))) <= 2), 4);
      xs = xx.map(n);
      ys = xx.map((x) => delR(n(kk), n(x)));
      hlavicky = s.hlavicky;
      text = s.text;
    }
    if ([...xs, ...ys].some((x) => mist(x) > 2)) continue;
    const plny = r0.cislo(0, 3);
    const zbytek = [0, 1, 2, 3].filter((i) => i !== plny);
    const chybiX = r0.dalsi() < 0.5 ? r0.vyber(zbytek) : -1;
    const xz = xs.map((x, i) => (i === chybiX ? null : x));
    const yz = ys.map((y, i) => (i === plny || i === chybiX ? y : r0.dalsi() < 0.7 ? null : y));
    if (yz.filter((y) => !y).length === 0) continue;
    const res = doplnTabulkuPostup(xz, yz, prima ? 'prima' : 'neprima', hlavicky);
    return {
      id,
      uroven: u,
      pokyn: `${text} Doplň tabulku ${prima ? 'přímé' : 'nepřímé'} úměrnosti. Napiš nejdřív chybějící čísla v horním řádku, pak v dolním, vždy zleva doprava, oddělená středníkem.`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: res.zadaniTex,
      odpoved: odpHodnoty(res.hodnoty!),
      reseni: [{ reseni: res }],
      napoveda: NAP_TABULKA,
    };
  }
}

/** Tabulka k rozpoznání: přímá, nepřímá, nebo ani jedna (y = x + c, y = a · x + b, y = x²). */
function rozpoznejTab(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.vyber(['prima', 'neprima', 'zadna', 'zadna'] as Vysledek[]);
  let xs: R[];
  let ys: R[];
  if (druh === 'prima') {
    const kk = d(r0.vyber(['0.5', '1.5', '2', '2.5', '3', '4', '6', '12']));
    xs = rada(r0, [1, 2, 3, 4, 5, 6, 8, 10], 4).map(n);
    ys = xs.map((x) => kratR(x, kk));
  } else if (druh === 'neprima') {
    const kk = r0.vyber([12, 24, 36, 48, 60]);
    const xx = rada(r0, [1, 2, 3, 4, 5, 6, 8, 10, 12].filter((x) => mist(delR(n(kk), n(x))) <= 1), 4);
    xs = xx.map(n);
    ys = xx.map((x) => delR(n(kk), n(x)));
  } else {
    const xx = rada(r0, [1, 2, 3, 4, 5, 6, 8], 4);
    const typ = r0.cislo(0, 2);
    const a = r0.cislo(2, 6);
    const b = r0.cislo(1, 9);
    xs = xx.map(n);
    ys = xx.map((x) => n(typ === 0 ? x + b : typ === 1 ? a * x + b : x * x));
  }
  const res = rozpoznejPostup(xs, ys);
  if (res.druh !== druh) throw new Error(`${id}: tabulka nesedí`);
  return {
    id,
    uroven: u,
    pokyn: 'Je závislost v tabulce přímá úměrnost, nepřímá úměrnost, nebo ani jedna?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: odpVolba(druh),
    reseni: [{ reseni: res }],
    napoveda: 'Spočítej podíly y : x. Když jsou všechny stejné, je to přímá úměrnost. Jinak spočítej součiny x · y: když jsou stejné, je to nepřímá úměrnost.',
  };
}

// ---------------------------------------------------------------------------
// Graf

function graf(r0: Rng, id: string, u: Uroven): Priklad {
  const prima = r0.dalsi() < 0.55;
  let g: GrafZadani;
  let x0: number;
  let y0: number;
  let xq: number;
  if (prima) {
    const kk = r0.vyber([0.5, 1.5, 2, 3, 4, 5]);
    const krokY = kk === 0.5 ? 1 : kk === 1.5 ? 3 : kk;
    // bod na mřížce: x0 tak, aby y0 = k · x0 padlo na čáru mřížky
    const kandidati = [1, 2, 3, 4, 5, 6].filter((x) => Number.isInteger((kk * x) / krokY) && kk * x > 0);
    x0 = r0.vyber(kandidati.filter((x) => x >= 2));
    y0 = kk * x0;
    do xq = r0.cislo(1, 15);
    while (xq === x0);
    g = { druh: 'prima', k: kk, xMax: 8, yMax: kk * 8, krokX: 1, krokY, body: [[x0, y0]], cara: true };
  } else {
    const kk = r0.vyber([6, 8, 12, 18, 24]);
    const del = [1, 2, 3, 4, 6, 8, 12].filter((x) => kk % x === 0 && x <= kk && kk / x <= 12);
    x0 = r0.vyber(del.filter((x) => x >= 2 && kk / x >= 1));
    y0 = kk / x0;
    const moznosti = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24].filter((x) => x !== x0 && mist(delR(n(kk), n(x))) <= 2);
    xq = r0.vyber(moznosti);
    g = { druh: 'neprima', k: kk, xMax: 12, yMax: 12, krokX: 1, krokY: 1, body: [[x0, y0]], cara: true };
  }
  const druh: Druh = prima ? 'prima' : 'neprima';
  const res = doplnTabulkuPostup([n(x0), n(xq)], [n(y0), null], druh);
  const kroky = res.kroky.slice(0, 2);
  kroky[0] = { ...kroky[0], popis: prima ? 'U přímé úměrnosti je koeficient podíl $y : x$ a rovnice je $y = k \\cdot x$:' : 'U nepřímé úměrnosti je koeficient součin $x \\cdot y$ a rovnice je $y = \\frac{k}{x}$:' };
  kroky[1] = { ...kroky[1], popis: `Dosaď do rovnice $x = ${xq}$:` };
  const reseni: ReseniUm = { ...res, kroky: [k(`Z grafu přečti souřadnice vyznačeného bodu: $x = ${x0}$, $y = ${texR(d(String(y0)))}$.`), ...kroky] };
  return {
    id,
    uroven: u,
    slovni: `Graf znázorňuje ${prima ? 'přímou' : 'nepřímou'} úměrnost. Vyznačený bod leží na grafu. Urči koeficient $k$ a spočítej, kolik je $y$ pro $x = ${xq}$.`,
    zadaniTex: res.zadaniTex,
    odpoved: odpHodnoty(res.hodnoty!),
    reseni: [{ reseni: reseni }],
    napoveda: prima ? 'Koeficient přímé úměrnosti je podíl y : x souřadnic bodu. Pak y = k · x.' : 'Koeficient nepřímé úměrnosti je součin x · y souřadnic bodu. Pak y = k : x.',
    graf: g,
  };
}

// ---------------------------------------------------------------------------
// Trojčlenka

/** Šablona slovní trojčlenky: levý sloupec (a1, a2), pravý (b1, x). */
interface SablonaT {
  druh: Druh;
  /** a1, a2, b1 jako čísla; generátor vrací [a1, b1, a2] */
  cisla: (r0: Rng) => [R, R, R];
  /** popisky: [a1, b1, a2, x] podle čísel */
  popisky: (a1: R, b1: R, a2: R, x: R) => [string, string, string, string];
  text: (a1: R, b1: R, a2: R) => string;
  duvod: string;
  /** popisek odpovědi u políčka */
  jednotka: (x: R) => string;
}

const dn = ['den', 'dny', 'dní', 'dne'];
const hod = ['hodina', 'hodiny', 'hodin', 'hodiny'];
const t = (x: R, tvary: string[]) => tvar(x, tvary);
/** dva různé násobky základu z nabídky */
function dva<T>(r0: Rng, nabidka: T[]): [T, T] {
  for (;;) {
    const a = r0.vyber(nabidka);
    const b = r0.vyber(nabidka);
    if (a !== b) return [a, b];
  }
}

const PRIMA1: SablonaT[] = [
  {
    druh: 'prima',
    cisla: (r0) => {
      const [a, b] = dva(r0, [2, 3, 4, 5, 6, 8]);
      return [n(a), n(a * r0.vyber([18, 24, 25, 32, 45, 54])), n(b)];
    },
    popisky: (a1, b1, a2) => ['kg', 'Kč', 'kg', 'Kč'],
    text: (a1, b1, a2) => `${textR(a1)} kg jablek stojí ${textR(b1)} Kč. Kolik korun zaplatíš za ${textR(a2)} kg?`,
    duvod: 'Kolikrát víc kilogramů, tolikrát víc korun: přímá úměrnost.',
    jednotka: () => 'Kč',
  },
  {
    druh: 'prima',
    cisla: (r0) => {
      const [a, b] = dva(r0, [3, 4, 5, 6, 7, 8]);
      return [n(a), n(a * r0.vyber([40, 45, 50, 52, 60])), n(b)];
    },
    popisky: (a1, b1, a2) => [t(a1, ['pračka', 'pračky', 'praček']), 'kg', t(a2, ['pračka', 'pračky', 'praček']), 'kg'],
    text: (a1, b1, a2) => `V prádelně vypere ${textR(a1)} ${t(a1, ['pračka', 'pračky', 'praček'])} za den ${textR(b1)} kg prádla. Kolik kilogramů prádla by vypralo ${textR(a2)} ${t(a2, ['pračka', 'pračky', 'praček'])}?`,
    duvod: 'Kolikrát víc praček, tolikrát víc vypraného prádla: přímá úměrnost.',
    jednotka: () => 'kg',
  },
  {
    druh: 'prima',
    cisla: (r0) => {
      const [a, b] = dva(r0, [2, 3, 4, 5, 6]);
      return [n(a), n(a * r0.vyber([50, 60, 70, 80, 90])), n(b)];
    },
    popisky: (a1, b1, a2) => ['h', 'km', 'h', 'km'],
    text: (a1, b1, a2) => `Auto ujede stálou rychlostí za ${textR(a1)} ${t(a1, hod)} ${textR(b1)} km. Kolik kilometrů ujede stejnou rychlostí za ${textR(a2)} ${t(a2, hod)}?`,
    duvod: 'Kolikrát delší doba, tolikrát delší dráha: přímá úměrnost.',
    jednotka: () => 'km',
  },
  {
    druh: 'prima',
    cisla: (r0) => {
      const [a, b] = dva(r0, [2, 4, 6, 8, 10, 12]);
      return [n(a), n(a * r0.vyber([25, 30, 40, 50])), n(b)];
    },
    popisky: (a1, b1, a2) => [t(a1, ['porce', 'porce', 'porcí']), 'g', t(a2, ['porce', 'porce', 'porcí']), 'g'],
    text: (a1, b1, a2) => `Na ${textR(a1)} ${t(a1, ['porci', 'porce', 'porcí'])} palačinek potřebuješ ${textR(b1)} g mouky. Kolik gramů mouky potřebuješ na ${textR(a2)} ${t(a2, ['porci', 'porce', 'porcí'])}?`,
    duvod: 'Kolikrát víc porcí, tolikrát víc mouky: přímá úměrnost.',
    jednotka: () => 'g',
  },
];

const NEPRIMA1: SablonaT[] = [
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const [a, b] = dva(r0, [2, 3, 4, 5, 6, 8]);
        const prace = a * r0.vyber([2, 3, 4, 5, 6, 10, 12]);
        if (prace % b === 0) return [n(a), n(prace / a), n(b)];
      }
    },
    popisky: (a1, b1, a2, x) => [t(a1, ['dělník', 'dělníci', 'dělníků']), t(b1, dn), t(a2, ['dělník', 'dělníci', 'dělníků']), t(x, dn)],
    text: (a1, b1, a2) => `${textR(a1)} ${t(a1, ['dělník', 'dělníci', 'dělníků'])} ${t(a1, ['opraví', 'opraví', 'opraví'])} plot za ${textR(b1)} ${t(b1, dn)}. Za kolik dní by stejný plot ${t(a2, ['opravil', 'opravili', 'opravilo'])} ${textR(a2)} ${t(a2, ['dělník', 'dělníci', 'dělníků'])}? Všichni pracují stejně rychle.`,
    duvod: 'Kolikrát víc dělníků, tolikrát kratší doba: nepřímá úměrnost.',
    jednotka: () => 'dní',
  },
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const [a, b] = dva(r0, [1, 2, 3, 4, 6]);
        const prace = a * r0.vyber([3, 4, 6, 8, 12]);
        if (prace % b === 0) return [n(a), n(prace / a), n(b)];
      }
    },
    popisky: (a1, b1, a2, x) => [t(a1, ['čerpadlo', 'čerpadla', 'čerpadel']), t(b1, hod), t(a2, ['čerpadlo', 'čerpadla', 'čerpadel']), t(x, hod)],
    text: (a1, b1, a2) => `${textR(a1)} ${t(a1, ['čerpadlo', 'čerpadla', 'čerpadel'])} ${t(a1, ['vyčerpá', 'vyčerpají', 'vyčerpá'])} bazén za ${textR(b1)} ${t(b1, ['hodinu', 'hodiny', 'hodin'])}. Za kolik hodin by ho ${t(a2, ['vyčerpalo', 'vyčerpala', 'vyčerpalo'])} ${textR(a2)} ${t(a2, ['čerpadlo', 'čerpadla', 'čerpadel'])} stejného výkonu?`,
    duvod: 'Kolikrát víc čerpadel, tolikrát kratší doba: nepřímá úměrnost.',
    jednotka: () => 'h',
  },
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const [a, b] = dva(r0, [30, 40, 45, 50, 60, 80, 90, 100, 120]);
        const s = r0.vyber([180, 240, 360, 720]);
        if ((s / a) % 1 === 0 && (s / b) % 1 === 0) return [n(a), n(s / a), n(b)];
      }
    },
    popisky: () => ['km/h', 'h', 'km/h', 'h'],
    text: (a1, b1, a2) => `Rychlostí ${textR(a1)} km/h ujede auto trasu za ${textR(b1)} ${t(b1, ['hodinu', 'hodiny', 'hodin'])}. Za kolik hodin ujede stejnou trasu rychlostí ${textR(a2)} km/h?`,
    duvod: 'Kolikrát vyšší rychlost, tolikrát kratší doba: nepřímá úměrnost.',
    jednotka: () => 'h',
  },
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const [a, b] = dva(r0, [10, 12, 15, 20, 24, 25, 30]);
        const zasoba = a * r0.vyber([6, 8, 10, 12, 15]);
        if (zasoba % b === 0) return [n(a), n(zasoba / a), n(b)];
      }
    },
    popisky: (a1, b1, a2, x) => ['koní', t(b1, dn), 'koní', t(x, dn)],
    text: (a1, b1, a2) => `Zásoba sena vystačí ${textR(a1)} koním na ${textR(b1)} ${t(b1, ['den', 'dny', 'dní'])}. Na kolik dní by stejná zásoba vystačila ${textR(a2)} koním? Každý kůň sní denně stejně.`,
    duvod: 'Kolikrát víc koní, tolikrát méně dní: nepřímá úměrnost.',
    jednotka: () => 'dní',
  },
];

function trojPriklad(r0: Rng, id: string, u: Uroven, s: SablonaT, uvaha?: string): Priklad {
  for (;;) {
    const [a1, b1, a2] = s.cisla(r0);
    if (a1.c * a2.j === a2.c * a1.j) continue;
    const tt: Troj = { druh: s.druh, a1: { x: a1 }, b1: { x: b1 }, a2: { x: a2 }, duvod: s.duvod };
    const x = trojclenka(tt);
    if (mist(x) > 2) continue;
    const p = s.popisky(a1, b1, a2, x);
    const z: Troj = { ...tt, a1: { x: a1, t: p[0] }, b1: { x: b1, t: p[1] }, a2: { x: a2, t: p[2] }, xT: p[3] };
    const res = trojclenkaPostup(z);
    const j = s.jednotka(x);
    return slovniPriklad(id, u, {
      text: s.text(a1, b1, a2),
      uvaha: uvaha ?? 'Nejdřív rozhodni, jestli jde o přímou, nebo nepřímou úměrnost. Pak zapiš trojčlenku se šipkami.',
      res: { ...res, zaverTex: `x = ${texR(x)}\\ \\text{${j}}` },
      odpoved: odpVel(x, j),
      jednotka: j,
      napoveda: s.druh === 'prima' ? NAP_PRIMA : NAP_NEPRIMA,
    });
  }
}

const prima1 = (r0: Rng, id: string, u: Uroven) => trojPriklad(r0, id, u, r0.vyber(PRIMA1));
const neprima1 = (r0: Rng, id: string, u: Uroven) => trojPriklad(r0, id, u, r0.vyber(NEPRIMA1));

/** Úroveň 2: desetinná čísla a druh si žák určí sám. */
const TROJ2: SablonaT[] = [
  {
    druh: 'prima',
    cisla: (r0) => [d(r0.vyber(['1.5', '2.5', '0.5', '3.5'])), n(r0.vyber([30, 45, 60, 90, 120])), d(r0.vyber(['2', '4', '6', '7', '1.2']))],
    popisky: () => ['m', 'Kč', 'm', 'Kč'],
    text: (a1, b1, a2) => `${textR(a1)} m látky stojí ${textR(b1)} Kč. Kolik korun stojí ${textR(a2)} m stejné látky?`,
    duvod: 'Kolikrát víc metrů látky, tolikrát vyšší cena: přímá úměrnost.',
    jednotka: () => 'Kč',
  },
  {
    druh: 'prima',
    cisla: (r0) => [n(100), d(r0.vyber(['5.5', '6', '6.5', '7', '7.5', '8'])), n(r0.vyber([40, 60, 140, 250, 300, 360, 420]))],
    popisky: () => ['km', 'l', 'km', 'l'],
    text: (a1, b1, a2) => `Auto spotřebuje na ${textR(a1)} km ${textR(b1)} l benzinu. Kolik litrů spotřebuje na ${textR(a2)} km, když jede stejně úsporně?`,
    duvod: 'Kolikrát delší cesta, tolikrát víc benzinu: přímá úměrnost.',
    jednotka: () => 'l',
  },
  {
    druh: 'prima',
    cisla: (r0) => {
      const a = r0.vyber([5, 10, 4, 8]);
      return [n(a * 100), n(a * r0.vyber([10, 12])), n(r0.vyber([3, 5, 7, 15, 25]) * 100)];
    },
    popisky: () => ['g', 'g', 'g', 'g'],
    text: (a1, b1, a2) => `Z ${textR(a1)} g čerstvých hub zbude po usušení ${textR(b1)} g sušených. Kolik gramů sušených hub zbude z ${textR(a2)} g čerstvých?`,
    duvod: 'Kolikrát víc čerstvých hub, tolikrát víc sušených: přímá úměrnost.',
    jednotka: () => 'g',
  },
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const [a, b] = dva(r0, [2, 3, 4, 5, 6, 8]);
        const prace = a * r0.vyber([3, 5, 6, 7, 9, 15]);
        if (mist(delR(n(prace), n(b))) <= 1) return [n(a), n(prace / a), n(b)];
      }
    },
    popisky: (a1, b1, a2, x) => [t(a1, ['malíř', 'malíři', 'malířů']), t(b1, dn), t(a2, ['malíř', 'malíři', 'malířů']), t(x, dn)],
    text: (a1, b1, a2) => `${textR(a1)} ${t(a1, ['malíř', 'malíři', 'malířů'])} ${t(a1, ['vymaluje', 'vymalují', 'vymaluje'])} školu za ${textR(b1)} ${t(b1, ['den', 'dny', 'dní'])}. Za kolik dní by školu ${t(a2, ['vymaloval', 'vymalovali', 'vymalovalo'])} ${textR(a2)} ${t(a2, ['malíř', 'malíři', 'malířů'])}, když pracují stejně rychle?`,
    duvod: 'Kolikrát víc malířů, tolikrát kratší doba: nepřímá úměrnost.',
    jednotka: () => 'dní',
  },
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const objem = r0.vyber([60, 90, 120, 150]);
        const [A, B] = dva(r0, ['0.5', '0.75', '1.5', '2', '0.25']).map(d);
        const pa = delR(n(objem), A);
        const pb = delR(n(objem), B);
        if (jeCele(pa) && jeCele(pb)) return [A, pa, B];
      }
    },
    popisky: () => ['l', 'lahví', 'l', 'lahví'],
    text: (a1, b1, a2) => `Mošt se rozlil do ${textR(b1)} lahví po ${textR(a1)} l. Kolik lahví po ${textR(a2)} l by se naplnilo stejným množstvím moštu?`,
    duvod: 'Kolikrát menší lahev, tolikrát víc lahví: nepřímá úměrnost.',
    jednotka: () => 'lahví',
  },
  {
    druh: 'neprima',
    cisla: (r0) => {
      for (;;) {
        const [a, b] = dva(r0, [3, 4, 5, 6]);
        const s = r0.vyber([60, 90, 120]);
        if (mist(delR(n(s), n(a))) <= 1 && mist(delR(n(s), n(b))) <= 1) return [n(a), delR(n(s), n(a)), n(b)];
      }
    },
    popisky: () => ['km/h', 'min', 'km/h', 'min'],
    text: (a1, b1, a2) => `Jana dojde na nádraží rychlostí ${textR(a1)} km/h za ${textR(b1)} min. Za kolik minut by tam došla rychlostí ${textR(a2)} km/h?`,
    duvod: 'Kolikrát vyšší rychlost, tolikrát kratší doba: nepřímá úměrnost.',
    jednotka: () => 'min',
  },
];

function troj2(r0: Rng, id: string, u: Uroven): Priklad {
  return trojPriklad(r0, id, u, r0.vyber(TROJ2), 'Rozhodni sám/sama: když se údaj vlevo zvětší dvakrát, co se stane s hledaným údajem? Podle toho nakresli šipky.');
}

// ---------------------------------------------------------------------------
// Úroveň 3

/** Trojčlenka s převodem jednotek: údaje stejné veličiny musí být ve stejných jednotkách. */
function prevod3(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.vyber(['prima', 'neprima', 'prima'] as Druh[]);
  if (druh === 'prima') {
    // chůze: za 45 min ujde 3 km, kolik za 2 h?
    for (;;) {
      const min = r0.vyber([15, 20, 30, 40, 45]);
      const km = d(r0.vyber(['1', '1.5', '2', '2.5', '3']));
      const hodiny = d(r0.vyber(['1', '1.5', '2', '2.5', '3']));
      const minuty = kratR(hodiny, n(60));
      if (num(minuty) === min) continue;
      const tt: Troj = { druh, a1: { x: n(min), t: 'min' }, b1: { x: km, t: 'km' }, a2: { x: minuty, t: 'min' }, duvod: 'Kolikrát delší doba, tolikrát delší dráha (stejná rychlost): přímá úměrnost.' };
      const x = trojclenka(tt);
      if (mist(x) > 2) continue;
      const res = trojclenkaPostup(tt);
      const prevod = k('Obě doby musí být ve stejných jednotkách. Převeď hodiny na minuty:', `${texR(hodiny)}\\ \\text{h} = ${texR(minuty)}\\ \\text{min}`);
      return slovniPriklad(id, u, {
        text: `Turista ujde za ${min} minut ${textR(km)} km. Kolik kilometrů ujde stejnou rychlostí za ${textR(hodiny)} ${tvar(hodiny, ['hodinu', 'hodiny', 'hodin', 'hodiny'])}?`,
        uvaha: 'Pozor na jednotky: jedna doba je v minutách, druhá v hodinách.',
        res: { ...res, kroky: [prevod, ...res.kroky] },
        odpoved: odpVel(x, 'km'),
        jednotka: 'km',
        napoveda: 'Převeď hodiny na minuty (1 h = 60 min). Pak je to přímá úměrnost.',
      });
    }
  }
  // tiskárna: počet stran za minutu a doba tisku (nepřímá), doba v minutách a hodinách
  for (;;) {
    const [a, b] = dva(r0, [10, 12, 15, 20, 24, 25, 30, 40]);
    const hod = d(r0.vyber(['0.5', '1', '1.5', '2']));
    const min = kratR(hod, n(60));
    const tt: Troj = { druh: 'neprima', a1: { x: n(a), t: 'str./min' }, b1: { x: min, t: 'min' }, a2: { x: n(b), t: 'str./min' }, duvod: 'Kolikrát rychlejší tiskárna, tolikrát kratší doba tisku: nepřímá úměrnost.' };
    const x = trojclenka(tt);
    if (!jeCele(x)) continue;
    const res = trojclenkaPostup(tt);
    const prevod = k('Dobu převeď na minuty, aby výsledek vyšel v minutách:', `${texR(hod)}\\ \\text{h} = ${texR(min)}\\ \\text{min}`);
    return slovniPriklad(id, u, {
      text: `Tiskárna, která tiskne ${a} stran za minutu, vytiskne sborník za ${textR(hod)} ${tvar(hod, ['hodinu', 'hodiny', 'hodin', 'hodiny'])}. Za kolik minut by stejný sborník vytiskla tiskárna, která tiskne ${b} stran za minutu?`,
      uvaha: 'Doba je zadaná v hodinách, odpověď chceme v minutách.',
      res: { ...res, kroky: [prevod, ...res.kroky] },
      odpoved: odpVel(x, 'min'),
      jednotka: 'min',
      napoveda: 'Převeď hodiny na minuty (1 h = 60 min). Rychlejší tiskárna tiskne kratší dobu: nepřímá úměrnost.',
    });
  }
}

/** Složená trojčlenka (podle Novákové: kombajny, Blažkové: dělníci, dny a mzda). */
const SLOZENE: {
  text: (z: R[]) => string;
  cisla: (r0: Rng) => number[];
  popisky: (z: R[]) => [string, string, string, string, string];
  druhy: [Druh, Druh];
  duvody: [string, string];
  jednotka: string;
}[] = [
  {
    cisla: (r0) => {
      const [a1, a2] = dva(r0, [2, 3, 4, 5]);
      const [b1, b2] = dva(r0, [3, 4, 5, 6, 8]);
      return [a1, b1, a1 * b1 * r0.vyber([1, 1.5, 2, 2.5, 3]), a2, b2];
    },
    popisky: (z) => [tvar(z[0], ['kombajn', 'kombajny', 'kombajnů']), 'h', 'ha', tvar(z[3], ['kombajn', 'kombajny', 'kombajnů']), 'h'],
    text: (z) => `${textR(z[0])} ${tvar(z[0], ['kombajn', 'kombajny', 'kombajnů'])} sklidí za ${textR(z[1])} ${tvar(z[1], ['hodinu', 'hodiny', 'hodin'])} ${textR(z[2])} ha pšenice. Kolik hektarů sklidí ${textR(z[3])} ${tvar(z[3], ['kombajn', 'kombajny', 'kombajnů'])} za ${textR(z[4])} ${tvar(z[4], ['hodinu', 'hodiny', 'hodin'])}?`,
    druhy: ['prima', 'prima'],
    duvody: ['Víc kombajnů sklidí víc.', 'Za delší dobu se sklidí víc.'],
    jednotka: 'ha',
  },
  {
    cisla: (r0) => {
      const [a1, a2] = dva(r0, [2, 3, 4, 5, 6, 8]);
      const [b1, b2] = dva(r0, [3, 4, 5, 6, 10]);
      return [a1, b1, a1 * b1 * r0.vyber([1200, 1500, 1600, 2000]), a2, b2];
    },
    popisky: (z) => [tvar(z[0], ['dělník', 'dělníci', 'dělníků']), tvar(z[1], dn), 'Kč', tvar(z[3], ['dělník', 'dělníci', 'dělníků']), tvar(z[4], dn)],
    text: (z) => `${textR(z[0])} ${tvar(z[0], ['dělník', 'dělníci', 'dělníků'])} ${tvar(z[0], ['dostal', 'dostali', 'dostalo'])} za ${textR(z[1])} ${tvar(z[1], ['den', 'dny', 'dní'])} práce dohromady ${textR(z[2])} Kč. Kolik korun ${tvar(z[3], ['dostane', 'dostanou', 'dostane'])} ${textR(z[3])} ${tvar(z[3], ['dělník', 'dělníci', 'dělníků'])} za ${textR(z[4])} ${tvar(z[4], ['den', 'dny', 'dní'])}, když každý dostane za den stejně?`,
    druhy: ['prima', 'prima'],
    duvody: ['Víc dělníků dostane dohromady víc peněz.', 'Za víc dní dostanou víc peněz.'],
    jednotka: 'Kč',
  },
  {
    cisla: (r0) => {
      for (;;) {
        const [a1, a2] = dva(r0, [2, 3, 4, 5, 6, 8]);
        const [b1, b2] = dva(r0, [6, 7, 8, 10]);
        const c1 = r0.vyber([4, 5, 6, 8, 10, 12, 15]);
        const x = (c1 * a1 * b1) / (a2 * b2);
        if (Number.isInteger(x)) return [a1, b1, c1, a2, b2];
      }
    },
    popisky: (z) => [tvar(z[0], ['dělník', 'dělníci', 'dělníků']), 'h denně', tvar(z[2], dn), tvar(z[3], ['dělník', 'dělníci', 'dělníků']), 'h denně'],
    text: (z) => `${textR(z[0])} ${tvar(z[0], ['dělník', 'dělníci', 'dělníků'])} postaví při práci ${textR(z[1])} hodin denně garáž za ${textR(z[2])} ${tvar(z[2], ['den', 'dny', 'dní'])}. Za kolik dní ji postaví ${textR(z[3])} ${tvar(z[3], ['dělník', 'dělníci', 'dělníků'])}, když budou pracovat ${textR(z[4])} hodin denně?`,
    druhy: ['neprima', 'neprima'],
    duvody: ['Víc dělníků postaví garáž za méně dní.', 'Když pracují víc hodin denně, stačí méně dní.'],
    jednotka: 'dní',
  },
  {
    cisla: (r0) => {
      for (;;) {
        const [a1, a2] = dva(r0, [4, 5, 6, 8, 10, 12]);
        const [b1, b2] = dva(r0, [5, 6, 7, 10, 14]);
        const c1 = a1 * b1 * r0.vyber([5, 8, 10, 12]);
        if (Number.isInteger((c1 * a2 * b2) / (a1 * b1))) return [a1, b1, c1, a2, b2];
      }
    },
    popisky: (z) => [tvar(z[0], ['kráva', 'krávy', 'krav']), tvar(z[1], dn), 'kg', tvar(z[3], ['kráva', 'krávy', 'krav']), tvar(z[4], dn)],
    text: (z) => `${textR(z[0])} ${tvar(z[0], ['kráva', 'krávy', 'krav'])} ${tvar(z[0], ['spotřebuje', 'spotřebují', 'spotřebuje'])} za ${textR(z[1])} ${tvar(z[1], ['den', 'dny', 'dní'])} ${textR(z[2])} kg sena. Kolik kilogramů sena ${tvar(z[3], ['spotřebuje', 'spotřebují', 'spotřebuje'])} ${textR(z[3])} ${tvar(z[3], ['kráva', 'krávy', 'krav'])} za ${textR(z[4])} ${tvar(z[4], ['den', 'dny', 'dní'])}? Každá kráva sní denně stejně.`,
    druhy: ['prima', 'prima'],
    duvody: ['Víc krav sní víc sena.', 'Za víc dní se sní víc sena.'],
    jednotka: 'kg',
  },
];

function slozena(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const s = r0.vyber(SLOZENE);
    const z = s.cisla(r0).map((x) => d(String(x)));
    const p = s.popisky(z);
    const U = (i: number): Udaj => ({ x: z[i], t: p[i] });
    const res = slozenaPostup({ a1: U(0), b1: U(1), c1: U(2), a2: U(3), b2: U(4), druhy: s.druhy, duvody: s.duvody, xT: s.jednotka });
    if (mist(res.vysl!) > 2 || strR(res.vysl!) === strR(z[2])) continue;
    return slovniPriklad(id, u, {
      text: s.text(z),
      uvaha: 'Jsou tu tři veličiny: je to složená trojčlenka. Rozdělíme ji na dvě jednoduché trojčlenky a u každé určíme druh úměrnosti.',
      res,
      odpoved: odpVel(res.vysl!, s.jednotka),
      jednotka: s.jednotka,
      napoveda: 'Měň vždy jen jednu veličinu, druhou nech stejnou. U každé změny rozhodni, jestli je úměrnost přímá, nebo nepřímá.',
    });
  }
}

/** Slovní úlohy o více krocích (podle Blažkové: pracovníci onemocněli, zájezd; spotřeba auta). */
const SLOVNI: ((r0: Rng) => Slovni)[] = [
  // část práce hotová, pak se změní počet pracovníků (Blažková, úloha 18)
  (r0) => {
    for (;;) {
      const p1 = r0.vyber([4, 5, 6, 8, 10]);
      const dni = r0.vyber([10, 12, 15, 18, 20]);
      const hotovo = r0.cislo(2, dni - 4);
      const p2 = r0.vyber([p1 - 2, p1 - 1, p1 + 2, p1 + 1, p1 + 4].filter((x) => x > 1));
      const zbyva = dni - hotovo;
      const x = (zbyva * p1) / p2;
      if (!Number.isInteger(x)) continue;
      const tt: Troj = { druh: 'neprima', a1: { x: n(p1), t: tvar(n(p1), ['pracovník', 'pracovníci', 'pracovníků']) }, b1: { x: n(zbyva), t: tvar(n(zbyva), dn) }, a2: { x: n(p2), t: tvar(n(p2), ['pracovník', 'pracovníci', 'pracovníků']) }, xT: tvar(n(x), dn), duvod: 'Kolikrát víc (méně) pracovníků, tolikrát méně (víc) dní: nepřímá úměrnost.' };
      const res = trojclenkaPostup(tt);
      const celkem = hotovo + x;
      const ubylo = p2 < p1;
      const zaver = `${hotovo} + ${x} = ${celkem}`;
      const prac = (c: number) => `${c} ${tvar(n(c), ['pracovník', 'pracovníci', 'pracovníků'])}`;
      const zmena = ubylo
        ? p1 - p2 === 1
          ? 'jeden pracovník onemocněl'
          : `${p1 - p2} pracovníci onemocněli`
        : p2 - p1 === 1
          ? 'přišel na pomoc další pracovník'
          : `přišli na pomoc další ${p2 - p1} pracovníci`;
      return {
        text: `${prac(p1)} ${tvar(n(p1), ['měl', 'měli', 'mělo'])} udělat zakázku za ${dni} dní. Po ${hotovo} dnech práce ${zmena} a zbytek práce ${ubylo ? 'dokončili ostatní' : 'dokončili všichni společně'}. Za kolik dní od začátku byla zakázka hotová? Všichni pracují stejně rychle.`,
        uvaha: `Za ${hotovo} dní se udělalo přesně tolik, kolik se mělo. Zbývá práce, která by původním pracovníkům (${prac(p1)}) trvala $${dni} - ${hotovo} = ${zbyva}$ dní. Teď ji dělá ${prac(p2)}.`,
        res: { ...res, kroky: [...res.kroky, k('Celkem od začátku: dny, které už uběhly, a dny, které zbývaly:', zaver)], zaverTex: `${zaver}\\ \\text{dní}` },
        odpoved: odpVel(n(celkem), 'dní'),
        jednotka: 'dní',
        napoveda: 'Nejdřív spočítej, na kolik dní práce zbývá původním pracovníkům. Pak trojčlenka (nepřímá úměrnost) a nakonec přičti dny, které už uběhly.',
      };
    }
  },
  // zájezd: náklady se dělí mezi účastníky (Blažková, úloha 19)
  (r0) => {
    for (;;) {
      const lidi = r0.vyber([30, 36, 40, 45, 48]);
      const cena = r0.vyber([3000, 3600, 4000, 4500, 6000]);
      const novi = r0.vyber([lidi - 6, lidi - 5, lidi - 4, lidi - 10, lidi + 5]);
      const x = (cena * lidi) / novi;
      if (!Number.isInteger(x)) continue;
      const tt: Troj = { druh: 'neprima', a1: { x: n(lidi), t: 'osob' }, b1: { x: n(cena), t: 'Kč' }, a2: { x: n(novi), t: 'osob' }, duvod: 'Náklady na autobus jsou stejné. Kolikrát méně účastníků, tolikrát víc zaplatí každý: nepřímá úměrnost.' };
      const res = trojclenkaPostup(tt);
      const rozdil = x - cena;
      const zaver = rozdil >= 0 ? `${x} - ${cena} = ${rozdil}` : `${cena} - ${x} = ${-rozdil}`;
      return {
        text: `Zájezd stojí každého účastníka ${textR(n(cena))} Kč, když jede ${lidi} osob. Nakonec jede ${novi} osob a náklady se nezmění. O kolik korun ${rozdil >= 0 ? 'víc' : 'méně'} zaplatí každý účastník?`,
        uvaha: 'Celkové náklady se rozdělí mezi všechny účastníky. Nejdřív spočítáme novou cenu, pak rozdíl.',
        res: { ...res, kroky: [...res.kroky, k(`Rozdíl nové a původní ceny:`, zaver)], zaverTex: `${zaver}\\ \\text{Kč}` },
        odpoved: odpVel(n(Math.abs(rozdil)), 'Kč'),
        jednotka: 'Kč',
        napoveda: 'Méně účastníků zaplatí každý víc: nepřímá úměrnost. Spočítej novou cenu a odečti původní.',
      };
    }
  },
  // krmivo: po několika dnech přibudou zvířata
  (r0) => {
    for (;;) {
      const z1 = r0.vyber([10, 12, 15, 20, 24]);
      const dni = r0.vyber([20, 24, 30, 36]);
      const po = r0.cislo(4, dni - 8);
      const z2 = z1 + r0.vyber([2, 3, 4, 5, 6, 8, 10]);
      const zbyva = dni - po;
      const x = (zbyva * z1) / z2;
      if (!Number.isInteger(x)) continue;
      const tt: Troj = { druh: 'neprima', a1: { x: n(z1), t: 'koz' }, b1: { x: n(zbyva), t: tvar(n(zbyva), dn) }, a2: { x: n(z2), t: 'koz' }, xT: tvar(n(x), dn), duvod: 'Kolikrát víc koz, tolikrát méně dní vystačí krmivo: nepřímá úměrnost.' };
      const res = trojclenkaPostup(tt);
      return {
        text: `Krmivo na farmě mělo ${z1} kozám vystačit na ${dni} dní. Po ${po} dnech ${tvar(n(z2 - z1), ['přibyla', 'přibyly', 'přibylo'])} ${z2 - z1} ${tvar(n(z2 - z1), ['koza', 'kozy', 'koz'])}. Na kolik dní ještě zbylé krmivo vystačí? Každá koza sní denně stejně.`,
        uvaha: `Po ${po} dnech zbývá krmivo, které by ${z1} kozám vystačilo na $${dni} - ${po} = ${zbyva}$ dní. Teď ho ale jí ${z2} koz.`,
        res,
        odpoved: odpVel(n(x), 'dní'),
        jednotka: 'dní',
        napoveda: 'Spočítej, na kolik dní by zbylé krmivo vystačilo původním kozám. Víc koz ho sní dřív: nepřímá úměrnost.',
      };
    }
  },
  // spotřeba auta a cena benzinu (dva kroky přímé úměrnosti)
  (r0) => {
    for (;;) {
      const sp = d(r0.vyber(['5', '5.5', '6', '6.5', '7', '8']));
      const km = r0.vyber([150, 200, 250, 300, 350, 400]);
      const cena = r0.vyber([35, 36, 38, 40, 42]);
      const litry = delR(kratR(sp, n(km)), n(100));
      if (mist(litry) > 1) continue;
      const tt: Troj = { druh: 'prima', a1: { x: n(100), t: 'km' }, b1: { x: sp, t: 'l' }, a2: { x: n(km), t: 'km' }, duvod: 'Kolikrát delší cesta, tolikrát víc benzinu: přímá úměrnost.' };
      const res = trojclenkaPostup(tt);
      const kc = kratR(litry, n(cena));
      if (!jeCele(kc)) continue;
      const zaver = `${texR(litry)} \\cdot ${cena} = ${texR(kc)}`;
      return {
        text: `Auto spotřebuje ${textR(sp)} l benzinu na 100 km. Litr benzinu stojí ${cena} Kč. Kolik korun zaplatíš za benzin na cestu dlouhou ${km} km?`,
        uvaha: 'Nejdřív trojčlenkou spočítáme, kolik litrů auto spotřebuje, pak cenu (také přímá úměrnost: litry krát cena litru).',
        res: { ...res, kroky: [...res.kroky, k(`Cena benzinu: každý litr stojí ${cena} Kč.`, zaver)], zaverTex: `${zaver}\\ \\text{Kč}` },
        odpoved: odpVel(kc, 'Kč'),
        jednotka: 'Kč',
        napoveda: 'Spotřeba je přímo úměrná ujeté vzdálenosti. Spočítej litry a vynásob cenou jednoho litru.',
      };
    }
  },
  // recept na jiný počet porcí se zlomkem (přímá)
  (r0) => {
    for (;;) {
      const p1 = r0.vyber([4, 6, 8]);
      const p2 = r0.vyber([2, 3, 5, 10, 12].filter((x) => x !== p1));
      const g = r0.vyber([300, 360, 400, 480, 600]);
      const tt: Troj = { druh: 'prima', a1: { x: n(p1), t: 'porcí' }, b1: { x: n(g), t: 'g' }, a2: { x: n(p2), t: tvar(n(p2), ['porce', 'porce', 'porcí']) }, duvod: 'Kolikrát víc (méně) porcí, tolikrát víc (méně) mouky: přímá úměrnost.' };
      const x = trojclenka(tt);
      if (mist(x) > 0) continue;
      const res = trojclenkaPostup(tt);
      return {
        text: `Recept na bábovku pro ${p1} osob potřebuje ${g} g mouky. Kolik gramů mouky dáš, když chceš bábovku pro ${p2} ${tvar(n(p2), ['osobu', 'osoby', 'osob'])}?`,
        uvaha: 'Množství mouky se mění stejně jako počet porcí.',
        res,
        odpoved: odpVel(x, 'g'),
        jednotka: 'g',
        napoveda: NAP_PRIMA,
      };
    }
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(SLOVNI)(r0);
  return slovniPriklad(id, u, x);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'rozpoznej' | 'tabulka' | 'prima' | 'neprima' | 'rozpoznejTab' | 'tabulka2' | 'graf' | 'troj' | 'prevod' | 'slozena' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { rozpoznej, tabulka: tabulka1, prima: prima1, neprima: neprima1 },
  2: { rozpoznejTab, tabulka2, graf, troj: troj2 },
  3: { prevod: prevod3, slozena, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['rozpoznej', 0.28], ['tabulka', 0.22], ['prima', 0.25], ['neprima', 0.25]],
  2: [['rozpoznejTab', 0.22], ['tabulka2', 0.24], ['graf', 0.2], ['troj', 0.34]],
  3: [['prevod', 0.25], ['slozena', 0.3], ['slovni', 0.45]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const tt = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [kk, v] of VAHY[uroven]) {
      s += v;
      if (tt < s) {
        typ = kk;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `um${uroven}-${typ}-${seed}`, uroven);
}
