// Generátor příkladů k tématu 2.57: funkce, závislost dvou veličin, tabulka, graf, čtení z grafu.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-019 „Řeší reálné problémy pomocí funkcí.“):
//   Na začátku  „Rozpozná závislost mezi dvěma veličinami.“, „Vyčte z tabulky nebo grafu závislosti
//               požadované informace.“ (vzor NPI: 7. ročník)
//   Na cestě    „Sestaví tabulku vyjadřující vztah závislosti dvou veličin podle daného předpisu.“,
//               „Přiřadí tabulku funkčních hodnot k příslušnému grafu funkce a naopak.“
//   Splněno     „Určí předpis po částech … v podobě množiny bodů, nebo souvislé čáry …“, „Přiřadí
//               funkci … k příslušnému grafu nebo tabulce a naopak.“, „Využívá znalosti o funkcích
//               k řešení reálných problémů.“
// Na webu:
//   1 = Na začátku – která veličina je nezávisle proměnná (i dvojice, které na sobě nezávisí: kyvadlo
//       podle úlohy PISA), čtení z tabulky, hodnota z grafu, pro která x má funkce danou hodnotu (všechna),
//       největší a nejmenší hodnota, graf příběhu (jak daleko byl, kdy se vrátil, kdy byl nejdál)
//   2 = Na cestě   – tabulka podle předpisu (i y = x² − 3, y = 12/x), který graf patří k tabulce, který
//       předpis patří ke grafu, kdy funkce roste nebo klesá, jak dlouho stál, rychlost z grafu
//   3 = Splněno    – je tabulka funkcí?, je čára grafem funkce? (svislá přímka), obor hodnot
//       a definiční obor z tabulky i z grafu, schodovitá funkce (parkovné, plný a prázdný kroužek),
//       otázky ke grafu příběhu (zastávky, kdy jel nejrychleji), kdy se dva potkají

import {
  cT,
  cX,
  extremPostup,
  extremy,
  hodnotaPostup,
  hodnotaPresne,
  jeGrafemFunkce,
  kresli,
  kresliFunkce,
  kresliUtvar,
  kruznice,
  monotonie,
  monotoniePostup,
  oboryPostup,
  prectiFunkci,
  priradPredpisPostup,
  priradTabulkuPostup,
  rychlostPostup,
  rychlostUseku,
  staniPostup,
  tabulkaFunkcePostup,
  tabulkaPredpisuPostup,
  textPredpisu,
  useky,
  utvarPostup,
  xPostup,
  xProHodnotu,
  type Bod,
  type FunkceP,
  type GrafZ,
  type ReseniF,
  type Schod,
  type Utvar,
  type Velicina,
} from './funkce.ts';
import { textCisla, texTabulky } from './linearni-funkce.ts';
import { zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Pomocné funkce

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

const zlC = (n: number): Zlomek => zkrat(zl(Math.round(n * 1000), 1000));
const odpH = (n: number): Odpoved => ({ typ: 'hodnota', hodnota: zlC(n), tex: cT(n) });
const velke = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** „$t = 10$ h“ */
const sJ = (v: Velicina, n: number) => `${$(`${v.zn} = ${cT(n)}`)}${v.jednotka ? ` ${v.jednotka}` : ''}`;
/** „10 h“ jako text (do tlačítka) */
const tJ = (v: Velicina, n: number) => `${cX(n)}${v.jednotka ? ` ${v.jednotka}` : ''}`;

/** n kladných celých čísel (aspoň min) se součtem soucet. */
function rozdel(r0: Rng, soucet: number, n: number, min = 1): number[] {
  const v = Array(n).fill(min);
  for (let z = soucet - n * min; z > 0; z--) v[r0.cislo(0, n - 1)]++;
  return v;
}

function zamichej<T>(r0: Rng, a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = r0.cislo(0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Volba z možností: správná a další, zamíchané. */
function volba(r0: Rng, spravna: string, dalsi: string[]): { moznosti: string[]; spravne: number } {
  const moznosti = zamichej(r0, [spravna, ...dalsi]);
  return { moznosti, spravne: moznosti.indexOf(spravna) };
}

/** Postup zakončený vybranou možností. */
const sVolbou = (r: ReseniF, moznost: string): ReseniF => ({ ...r, zaverTex: `\\text{${moznost}}` });

// ---------------------------------------------------------------------------
// Grafy ze života: teplota během dne, vana, výlet na kole

interface Kontext {
  g: GrafZ;
  uvod: string;
  /** otázka na hodnotu pro dané x */
  hodnota: (x: number) => string;
  /** otázka na x pro danou hodnotu */
  kdy: (y: number) => string;
  max: string;
  maxKdy: string;
  min?: string;
  minKdy?: string;
  /** co dělá funkce, když roste / klesá (pro otázky na monotonii) */
  roste: string;
  klesa: string;
}

const HOD: Velicina = { zn: 't', nazev: 'čas', jednotka: 'h' };

/** Teplota během dne po dvou hodinách: ráno nejchladněji, odpoledne nejtepleji. */
function grafTeplota(r0: Rng): GrafZ {
  for (;;) {
    const m = r0.cislo(-4, 6);
    const M = m + r0.cislo(8, 14);
    const tMin = r0.vyber([4, 6]);
    const tMax = r0.vyber([12, 14, 16]);
    const y0 = m + r0.cislo(1, 3);
    const konec = m + r0.cislo(1, Math.floor((M - m) / 2));
    const ys: number[] = [y0];
    const pad = rozdel(r0, y0 - m, tMin / 2, 0);
    for (const d of pad) ys.push(ys.at(-1)! - d);
    for (const d of rozdel(r0, M - m, (tMax - tMin) / 2, 1)) ys.push(ys.at(-1)! + d);
    for (const d of rozdel(r0, M - konec, (24 - tMax) / 2, 0)) ys.push(ys.at(-1)! - d);
    const body: Bod[] = ys.map((y, i) => [2 * i, y]);
    // nejvyšší a nejnižší hodnota jen v jednom bodě
    if (body.filter((b) => b[1] === M).length !== 1 || body.filter((b) => b[1] === m).length !== 1) continue;
    const lo = Math.min(0, m);
    return { druh: 'cara', body, x: HOD, y: { zn: 'T', nazev: 'teplota', jednotka: '°C' }, osaX: [0, 26, 2], osaY: [Math.floor(lo / 2) * 2, Math.ceil(M / 2) * 2 + 2, 2] };
  }
}

/** Vana: napouštění, dopuštění, koupání, vypouštění (objem v litrech po minutách). */
function grafVana(r0: Rng): GrafZ {
  const t1 = r0.vyber([5, 10]);
  const v1 = r0.vyber([60, 80, 100]);
  const p1 = r0.vyber([5, 10]);
  const t2 = r0.vyber([5]);
  const v2 = v1 + r0.vyber([20, 40]);
  const p2 = r0.vyber([15, 20, 25]);
  const t3 = r0.vyber([5, 10]);
  const body: Bod[] = [[0, 0], [t1, v1], [t1 + p1, v1], [t1 + p1 + t2, v2], [t1 + p1 + t2 + p2, v2], [t1 + p1 + t2 + p2 + t3, 0]];
  const T = body.at(-1)![0];
  return { druh: 'cara', body, x: { zn: 't', nazev: 'čas', jednotka: 'min' }, y: { zn: 'V', nazev: 'objem vody ve vaně', jednotka: 'l' }, osaX: [0, Math.ceil(T / 5) * 5 + 5, 5], osaY: [0, v2 + 20, 20] };
}

/** Výlet na kole: vzdálenost od domova (km) v čase (min); úseky po 15 minutách, vzdálenosti po 3 km. */
function grafVylet(r0: Rng, sNavratem = true): GrafZ {
  for (;;) {
    const body: Bod[] = [[0, 0]];
    const vzory = [
      ['j', 's', 'j', 's', 'n'],
      ['j', 's', 'n'],
      ['j', 'j', 's', 'n'],
      ['j', 's', 'j', 'n'],
      ['j', 's', 'n', 's', 'n'],
    ];
    const vzor = r0.vyber(vzory);
    let ok = true;
    for (let i = 0; i < vzor.length; i++) {
      const [t, s] = body.at(-1)!;
      const dt = r0.vyber([15, 30, 45, 60]);
      if (vzor[i] === 's') body.push([t + Math.min(dt, 30), s]);
      else if (vzor[i] === 'j') body.push([t + dt, s + 3 * r0.cislo(1, 4)]);
      else {
        const posledni = !vzor.slice(i + 1).includes('n');
        const ds = posledni && sNavratem ? s : 3 * r0.cislo(1, Math.max(1, s / 3 - 1));
        if (ds <= 0 || ds > s) ok = false;
        body.push([t + dt, s - ds]);
      }
    }
    const T = body.at(-1)![0];
    const S = Math.max(...body.map((b) => b[1]));
    if (!ok || T > 195 || S > 24 || S < 6) continue;
    // rychlosti různé, aby šlo říct, kdy jel nejrychleji
    const v = useky({ druh: 'cara', body, x: { zn: 't', jednotka: 'min' }, y: { zn: 's', jednotka: 'km' }, osaX: [0, 1, 1], osaY: [0, 1, 1] })
      .filter((u) => u.smer !== 'stale')
      .map((u) => (Math.abs(u.yb - u.ya) / (u.do - u.od)) * 60);
    if (v.some((x) => x > 30)) continue;
    const krok = T > 165 ? 30 : 15;
    return {
      druh: 'cara',
      body,
      x: { zn: 't', nazev: 'čas', jednotka: 'min' },
      y: { zn: 's', nazev: 'vzdálenost od domova', jednotka: 'km' },
      osaX: [0, Math.ceil(T / krok) * krok + krok, krok],
      osaY: [0, S + 3, 3],
    };
  }
}

const JMENA = [
  ['Petr', 'Petr byl'],
  ['Jana', 'Jana byla'],
  ['Tomáš', 'Tomáš byl'],
  ['Eva', 'Eva byla'],
];

function kontext(r0: Rng, druh?: 'teplota' | 'vana' | 'vylet'): Kontext {
  const d = druh ?? r0.vyber(['teplota', 'teplota', 'vana', 'vylet'] as const);
  if (d === 'teplota') {
    const g = grafTeplota(r0);
    return {
      g,
      uvod: 'Graf ukazuje, jak se během jednoho dne měnila teplota vzduchu.',
      hodnota: (x) => `Jaká byla teplota v čase ${sJ(g.x, x)}?`,
      kdy: (y) => `Ve kterých časech byla teplota ${$(cT(y))} °C? Napiš všechny časy v hodinách.`,
      max: 'Jaká byla nejvyšší teplota?',
      maxKdy: 'V kolik hodin byla teplota nejvyšší?',
      min: 'Jaká byla nejnižší teplota?',
      minKdy: 'V kolik hodin byla teplota nejnižší?',
      roste: 'teplota stoupala',
      klesa: 'teplota klesala',
    };
  }
  if (d === 'vana') {
    const g = grafVana(r0);
    return {
      g,
      uvod: 'Ondra si napustil vanu, chvíli počkal, dopustil teplou vodu, vykoupal se a vodu vypustil. Graf ukazuje objem vody ve vaně v čase.',
      hodnota: (x) => `Kolik litrů vody bylo ve vaně v čase ${sJ(g.x, x)}?`,
      kdy: (y) => `Ve kterých minutách bylo ve vaně přesně ${$(cT(y))} l vody? Napiš všechny.`,
      max: 'Kolik nejvíc litrů vody bylo ve vaně?',
      maxKdy: 'V kolikáté minutě se začala voda vypouštět?',
      roste: 'voda přitékala',
      klesa: 'voda odtékala',
    };
  }
  const g = grafVylet(r0);
  const [kdo, kdoByl] = r0.vyber(JMENA);
  return {
    g,
    uvod: `${kdo} jel${kdoByl.endsWith('a') ? 'a' : ''} na výlet na kole. Graf ukazuje, jak daleko od domova ${kdoByl.split(' ')[1]} v každém okamžiku.`,
    hodnota: (x) => `Jak daleko od domova ${kdoByl} v čase ${sJ(g.x, x)}?`,
    kdy: (y) => `V kterých minutách ${kdoByl} přesně ${$(cT(y))} km od domova? Napiš všechny.`,
    max: `Jak nejdál od domova ${kdoByl}?`,
    maxKdy: `Za kolik minut od startu se ${kdo} vrátil${kdoByl.endsWith('a') ? 'a' : ''} domů?`,
    roste: 'se vzdaloval od domova',
    klesa: 'se vracel k domovu',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

interface Situace {
  a: string;
  b: string;
  /** a je nezávisle proměnná a b na ní závisí; null: na sobě nezávisí */
  zavisi: boolean;
  /** „b závisí na …“ (6. pád a) */
  naA?: string;
  duvod: string;
}

const SITUACE: Situace[] = [
  { a: 'počet koupených rohlíků', b: 'cena nákupu', zavisi: true, naA: 'počtu koupených rohlíků', duvod: 'Čím víc rohlíků koupíš, tím víc zaplatíš.' },
  { a: 'doba jízdy auta', b: 'ujetá vzdálenost', zavisi: true, naA: 'době jízdy', duvod: 'Čím déle auto jede, tím dál dojede.' },
  { a: 'doba nabíjení mobilu', b: 'stav baterie', zavisi: true, naA: 'době nabíjení', duvod: 'Čím déle se mobil nabíjí, tím víc je baterie nabitá.' },
  { a: 'délka strany čtverce', b: 'obsah čtverce', zavisi: true, naA: 'délce strany', duvod: 'Obsah se počítá ze strany: $S = a \\cdot a$.' },
  { a: 'počet ujetých kilometrů taxíkem', b: 'cena jízdy taxíkem', zavisi: true, naA: 'počtu ujetých kilometrů', duvod: 'Taxikář účtuje podle ujetých kilometrů.' },
  { a: 'doba parkování', b: 'parkovné', zavisi: true, naA: 'době parkování', duvod: 'Parkovné se platí podle toho, jak dlouho auto parkuje.' },
  { a: 'hmotnost balíku', b: 'poštovné', zavisi: true, naA: 'hmotnosti balíku', duvod: 'Poštovné se určuje podle hmotnosti balíku.' },
  { a: 'doba ohřívání vody v hrnci', b: 'teplota vody', zavisi: true, naA: 'době ohřívání', duvod: 'Čím déle se voda ohřívá, tím je teplejší (až do varu).' },
  { a: 'počet dělníků', b: 'doba stavby plotu', zavisi: true, naA: 'počtu dělníků', duvod: 'Čím víc dělníků pracuje, tím dřív je plot hotový.' },
  { a: 'rychlost auta', b: 'doba jízdy z Prahy do Brna', zavisi: true, naA: 'rychlosti auta', duvod: 'Čím rychleji auto jede, tím kratší dobu jízda trvá.' },
  { a: 'množství spotřebované vody', b: 'částka za vodu', zavisi: true, naA: 'množství spotřebované vody', duvod: 'Za vodu se platí podle spotřeby.' },
  { a: 'hmotnost kyvadla', b: 'doba kmitu kyvadla', zavisi: false, duvod: 'Pokus s kyvadlem ukazuje, že doba kmitu na hmotnosti nezávisí. Závisí na délce závěsu (úloha Kyvadlo, PISA).' },
  { a: 'pořadí žáka v seznamu třídy', b: 'výška žáka', zavisi: false, duvod: 'Pořadí v seznamu určuje příjmení, ne výška.' },
  { a: 'číslo dresu hráče', b: 'počet gólů, které hráč dal', zavisi: false, duvod: 'Číslo dresu si hráč vybírá, na góly nemá vliv.' },
  { a: 'den v týdnu, kdy se člověk narodil', b: 'výška v dospělosti', zavisi: false, duvod: 'Výška na dni v týdnu, kdy se člověk narodil, nezávisí.' },
];

const NEZAVISI = 'Na sobě nezávisí';

/** Která veličina je nezávisle proměnná (a která na ní závisí)? */
function zavislost(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SITUACE);
  const [p, d] = r0.dalsi() < 0.5 ? [s.a, s.b] : [s.b, s.a];
  // pořadí tlačítek: obě veličiny v pořadí ze zadání, pak „nezávisí“
  const moznosti = [velke(p), velke(d), NEZAVISI];
  const spravne = moznosti.indexOf(s.zavisi ? velke(s.a) : NEZAVISI);
  const kroky: Krok[] = s.zavisi
    ? [
        { popis: `Zeptej se: co určuje co? ${s.duvod} ${velke(s.b)} tedy závisí na ${s.naA}.` },
        { popis: `${velke(s.a)} je nezávisle proměnná (volíš ji, v grafu patří na vodorovnou osu ${$('x')}). ${velke(s.b)} je závisle proměnná (osa ${$('y')}).` },
      ]
    : [{ popis: `${s.duvod} Změna jedné veličiny druhou nemění, a tak na sobě nezávisí.` }];
  return priklad(id, u, {
    slovni: `Dvě veličiny: ${p} a ${d}. Která z nich je nezávisle proměnná, tedy ta, na které druhá veličina závisí? Nebo na sobě nezávisí?`,
    zadaniTex: `${s.a}|${s.b}|${p}`,
    zobrazeniTex: '',
    odpoved: { typ: 'volba', moznosti, spravne },
    reseni: [{ reseni: { kroky, zadaniTex: '', zaverTex: `\\text{${moznosti[spravne]}}` } }],
    napoveda: 'Zeptej se, která veličina určuje tu druhou: změním-li ji, změní se ta druhá? Nezávisle proměnná je ta, kterou volíš (počet kusů, čas, délku).',
  });
}

interface TabKontext {
  hx: string;
  hy: string;
  x: Velicina;
  y: Velicina;
  xs: number[];
  ys: number[];
  hodnota: (x: number) => string;
  kdy: (y: number) => string;
  rozdil: (a: number, b: number) => string;
}

function tabKontext(r0: Rng): TabKontext {
  const xs = [1, 2, 3, 4, 5, 6];
  if (r0.dalsi() < 0.5) {
    const ys = [r0.cislo(2, 6)];
    for (let i = 1; i < 6; i++) ys.push(ys.at(-1)! + r0.cislo(1, 5));
    return {
      hx: '\\text{týden}',
      hy: '\\text{výška (cm)}',
      x: { zn: 't', nazev: 'týden' },
      y: { zn: 'v', nazev: 'výška', jednotka: 'cm' },
      xs,
      ys,
      hodnota: (x) => `Jak vysoká byla rostlina ${[2, 3, 4].includes(x) ? 've' : 'v'} ${x}. týdnu?`,
      kdy: (y) => `Ve kterém týdnu byla rostlina vysoká ${y} cm?`,
      rozdil: (a, b) => `O kolik centimetrů rostlina vyrostla mezi ${a}. a ${b}. týdnem?`,
    };
  }
  const ys = [r0.cislo(8, 12) * 10];
  for (let i = 1; i < 6; i++) ys.push(ys.at(-1)! - r0.cislo(1, 3) * 5);
  return {
    hx: '\\text{den}',
    hy: '\\text{voda v sudu (l)}',
    x: { zn: 'd', nazev: 'den' },
    y: { zn: 'V', nazev: 'objem', jednotka: 'l' },
    xs,
    ys,
    hodnota: (x) => `Kolik litrů vody bylo v sudu ${x}. den?`,
    kdy: (y) => `Kolikátý den bylo v sudu ${y} l vody?`,
    rozdil: (a, b) => `O kolik litrů vody ubylo mezi ${a}. a ${b}. dnem?`,
  };
}

/** Čtení z tabulky: hodnota, kdy, o kolik se změnila. */
function tabulkaCteni(r0: Rng, id: string, u: Uroven): Priklad {
  const k = tabKontext(r0);
  const tab = texTabulky(k.hx, k.hy, k.xs.map(String), k.ys.map(String));
  const t = r0.dalsi();
  let otazka: string;
  let kroky: Krok[];
  let vysledek: number;
  let zaver: string;
  let jednotka = k.y.jednotka;
  if (t < 0.35) {
    const i = r0.cislo(0, 5);
    otazka = k.hodnota(k.xs[i]);
    vysledek = k.ys[i];
    kroky = [{ popis: `V prvním řádku najdi číslo ${$(String(k.xs[i]))}. Pod ním ve druhém řádku je hledaná hodnota.`, latex: tab }];
    zaver = `${k.y.zn} = ${cT(vysledek)}`;
  } else if (t < 0.65) {
    const i = r0.cislo(0, 5);
    otazka = k.kdy(k.ys[i]);
    vysledek = k.xs[i];
    jednotka = undefined;
    kroky = [{ popis: `Tentokrát hledáš ve druhém řádku: najdi číslo ${$(String(k.ys[i]))}. Nad ním v prvním řádku je odpověď.`, latex: tab }];
    zaver = `${k.x.zn} = ${vysledek}`;
  } else {
    const a = r0.cislo(1, 4);
    const b = r0.cislo(a + 1, 6);
    otazka = k.rozdil(a, b);
    const [ya, yb] = [k.ys[a - 1], k.ys[b - 1]];
    vysledek = Math.abs(yb - ya);
    kroky = [
      { popis: `Přečti z tabulky hodnoty pro ${$(String(a))} a ${$(String(b))}: ${$(String(ya))} a ${$(String(yb))}.`, latex: tab },
      { popis: 'Změna je rozdíl větší a menší hodnoty:', latex: `${Math.max(ya, yb)} - ${Math.min(ya, yb)} = ${vysledek}` },
    ];
    zaver = `${Math.max(ya, yb)} - ${Math.min(ya, yb)} = ${vysledek}`;
  }
  return priklad(id, u, {
    slovni: `Tabulka ukazuje ${k.hy.includes('výška') ? 'výšku rostliny na konci každého týdne' : 'kolik vody zbývalo v sudu na zahradě na konci každého dne'}. ${otazka}`,
    zadaniTex: `${tab}|${otazka}`,
    zobrazeniTex: tab,
    odpoved: odpH(vysledek),
    jednotka,
    reseni: [{ reseni: { kroky, zadaniTex: tab, zaverTex: zaver } }],
    napoveda: 'První řádek tabulky je nezávisle proměnná (týden, den), druhý řádek hodnota, která na ní závisí. Najdi správný sloupec.',
  });
}

/** Hodnota přečtená z grafu ze života. */
function hodnotaZGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  const k = kontext(r0);
  const b = k.g.body!;
  const [x0] = b[r0.cislo(1, b.length - 2)];
  const r = hodnotaPostup(k.g, x0);
  return priklad(id, u, {
    slovni: `${k.uvod} ${k.hodnota(x0)}`,
    zadaniTex: JSON.stringify([b, x0]),
    zobrazeniTex: '',
    grafFunkce: kresli(k.g),
    odpoved: odpH(r.y!),
    jednotka: k.g.y.jednotka,
    reseni: [{ reseni: r }],
    napoveda: 'Najdi dané číslo na vodorovné ose, jdi svisle ke grafu a od grafu vodorovně na svislou osu.',
  });
}

/** Pro která x má funkce danou hodnotu (všechna, ne jen první). */
function xZGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = kontext(r0, 'teplota');
    const b = k.g.body!;
    const vrcholX = new Set(b.map((p) => p[0]));
    const kand = [...new Set(b.map((p) => p[1]))].filter((y) => {
      const r = xProHodnotu(k.g, y);
      return !r.useky.length && r.xs.length >= 1 && r.xs.every((x) => vrcholX.has(x)) && y !== 0;
    });
    if (!kand.length) continue;
    const dvojite = kand.filter((y) => xProHodnotu(k.g, y).xs.length > 1);
    const y0 = dvojite.length && r0.dalsi() < 0.75 ? r0.vyber(dvojite) : r0.vyber(kand);
    const r = xPostup(k.g, y0);
    return priklad(id, u, {
      slovni: `${k.uvod} ${k.kdy(y0)}`,
      zadaniTex: JSON.stringify([b, y0]),
      zobrazeniTex: '',
      grafFunkce: kresli(k.g),
      odpoved: { typ: 'celaSeznam', hodnoty: r.xs },
      reseni: [{ reseni: r }],
      napoveda: 'Najdi číslo na svislé ose a veď od něj vodorovnou čáru přes celý graf. Graf může tuto hodnotu mít víckrát: napiš všechny časy oddělené čárkou.',
    });
  }
}

/** Největší nebo nejmenší hodnota, nebo kdy ji funkce má. */
function extrem(r0: Rng, id: string, u: Uroven): Priklad {
  const k = kontext(r0, r0.vyber(['teplota', 'teplota', 'vana'] as const));
  const e = extremy(k.g);
  const ptatX = r0.dalsi() < 0.45;
  const co: 'max' | 'min' = k.min && r0.dalsi() < 0.35 ? 'min' : 'max';
  let r: ReseniF;
  let vysledek: number;
  let otazka: string;
  if (k.g.y.nazev === 'objem vody ve vaně' && ptatX) {
    // kdy se začala voda vypouštět: konec vodorovného úseku s největším objemem
    const kon = e.uMax[0][1];
    r = extremPostup(k.g, 'max', 'x');
    r.kroky.push({ popis: `Vypouštění začíná na konci tohoto úseku, kde graf začne klesat: ${sJ(k.g.x, kon)}.` });
    r = { ...r, zaverTex: `${k.g.x.zn} = ${cT(kon)}` };
    vysledek = kon;
    otazka = k.maxKdy;
  } else {
    r = extremPostup(k.g, co, ptatX ? 'x' : 'y');
    vysledek = ptatX ? (co === 'max' ? e.xMax[0] : e.xMin[0]) : co === 'max' ? e.max : e.min;
    otazka = co === 'max' ? (ptatX ? k.maxKdy : k.max) : ptatX ? k.minKdy! : k.min!;
  }
  return priklad(id, u, {
    slovni: `${k.uvod} ${otazka}`,
    zadaniTex: JSON.stringify([k.g.body, co, ptatX]),
    zobrazeniTex: '',
    grafFunkce: kresli(k.g),
    odpoved: odpH(vysledek),
    jednotka: ptatX ? k.g.x.jednotka : k.g.y.jednotka,
    reseni: [{ reseni: r }],
    napoveda: ptatX ? 'Najdi nejvyšší (nejnižší) bod grafu a jdi z něj svisle na vodorovnou osu.' : 'Najdi nejvyšší (nejnižší) bod grafu a jdi z něj vodorovně na svislou osu.',
  });
}

/** Graf příběhu: jak daleko byl, kdy se vrátil, jak nejdál byl. */
function pribehCteni(r0: Rng, id: string, u: Uroven): Priklad {
  const k = kontext(r0, 'vylet');
  const g = k.g;
  const b = g.body!;
  const t = r0.dalsi();
  let r: ReseniF;
  let otazka: string;
  let vysledek: number;
  let jednotka: string | undefined;
  if (t < 0.4) {
    const [x0] = b[r0.cislo(1, b.length - 2)];
    r = hodnotaPostup(g, x0);
    otazka = k.hodnota(x0);
    vysledek = (r as ReturnType<typeof hodnotaPostup>).y!;
    jednotka = 'km';
  } else if (t < 0.7) {
    r = extremPostup(g, 'max', 'y');
    otazka = k.max;
    vysledek = extremy(g).max;
    jednotka = 'km';
  } else {
    const T = b.at(-1)![0];
    r = xPostup(g, 0);
    r.kroky.push({ popis: `V čase ${sJ(g.x, 0)} vyjížděl z domova, domů se vrátil v čase ${sJ(g.x, T)}.` });
    r = { ...r, zaverTex: `${g.x.zn} = ${cT(T)}` };
    otazka = k.maxKdy;
    vysledek = T;
    jednotka = 'min';
  }
  return priklad(id, u, {
    slovni: `${k.uvod} ${otazka}`,
    zadaniTex: JSON.stringify([b, otazka]),
    zobrazeniTex: '',
    grafFunkce: kresli(g),
    odpoved: odpH(vysledek),
    jednotka,
    reseni: [{ reseni: r }],
    napoveda: 'Graf neukazuje cestu, ale vzdálenost od domova v každém okamžiku. Doma je vzdálenost 0.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

/** Předpisy pro tabulky a grafy (i nelineární). */
function predpisTabulky(r0: Rng): { f: FunkceP; xs: number[] } {
  const a = r0.cislo(1, 5);
  const t = r0.cislo(0, 7);
  const ctyri = (kand: number[]) => zamichej(r0, kand).slice(0, 4).sort((p, q) => p - q);
  if (t === 0) return { f: prectiFunkci(`y = x^2 - ${a}`), xs: ctyri([-3, -2, -1, 0, 1, 2, 3]) };
  if (t === 1) return { f: prectiFunkci(`y = x^2 + ${a}`), xs: ctyri([-3, -2, -1, 0, 1, 2, 3]) };
  if (t === 2) return { f: prectiFunkci(`y = ${a + 4} - x^2`), xs: ctyri([-3, -2, -1, 0, 1, 2, 3]) };
  if (t === 3) {
    const c = r0.vyber([6, 12, 24]);
    const del = [1, 2, 3, 4, 6, 8, 12, 24].filter((d) => c % d === 0 && d <= 6);
    return { f: prectiFunkci(`y = ${c}/x`), xs: ctyri([...del, ...del.map((d) => -d)]) };
  }
  if (t === 4) return { f: prectiFunkci(`y = (x - ${a})^2`), xs: ctyri([-1, 0, 1, 2, 3, 4, 5, 6].filter((x) => Math.abs(x - a) <= 3)) };
  if (t === 5) return { f: prectiFunkci(`y = 2x^2 - ${a}`), xs: ctyri([-2, -1, 0, 1, 2, 3]) };
  if (t === 6) return { f: prectiFunkci(`y = x^2 - ${a}x`), xs: ctyri([-2, -1, 0, 1, 2, 3, 4]) };
  return { f: prectiFunkci(`y = ${a} - 3x`), xs: ctyri([-3, -2, -1, 0, 1, 2, 3]) };
}

/** Tabulka podle předpisu (i nelineárního). */
function tabulkaPredpis(r0: Rng, id: string, u: Uroven): Priklad {
  const { f, xs } = predpisTabulky(r0);
  const r = tabulkaPredpisuPostup(f, xs.map((x) => zl(x)));
  const zt = texTabulky('x', 'y', xs.map(String), xs.map(() => '?'));
  return priklad(id, u, {
    pokyn: `Doplň tabulku funkce ${$(f.zadaniTex)}. Chybějící ${$('y')} napiš zleva doprava, oddělená středníkem.`,
    zadaniTex: `${f.zadaniTex}|${xs.join(',')}`,
    zobrazeniTex: zt,
    odpoved: { typ: 'hodnoty', hodnoty: r.ys.map((v) => textCisla(v!, true)), tex: r.texy.join(';\\ '), obecne: true },
    reseni: [{ reseni: r }],
    napoveda: 'Dosaď každé x do předpisu. Záporné číslo dej do závorky: (−2)² = 4. Nejdřív mocnina, pak násobení a dělení, nakonec sčítání a odčítání.',
  });
}

/** Kandidáti pro přiřazování: funkce s celými hodnotami pro celá x. */
const RODINY = ['y = x^2', 'y = x^2 - 2', 'y = x^2 + 1', 'y = 4 - x^2', 'y = 2x', 'y = x + 2', 'y = 1 - x', 'y = 2x - 1', 'y = -x^2 + 1', 'y = (x - 1)^2', 'y = 0,5x^2', 'y = 3 - 2x'];

function trojiceFunkci(r0: Rng, xs: number[]): { fs: FunkceP[]; spravne: number } | null {
  const vyb = zamichej(r0, RODINY).slice(0, 3).map((s) => prectiFunkci(s));
  const hodnoty = vyb.map((f) => xs.map((x) => hodnotaPresne(f, zl(x))!));
  if (hodnoty.some((h) => h.some((v) => v.j !== 1 || Math.abs(v.c) > 5))) return null;
  // každé dvě funkce se v tabulce liší
  const klic = hodnoty.map((h) => h.map((v) => v.c).join(','));
  if (new Set(klic).size < 3) return null;
  return { fs: vyb, spravne: r0.cislo(0, 2) };
}

/** Který graf (a, b, c) patří k tabulce? */
function priradTabulku(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const xs = zamichej(r0, [-2, -1, 0, 1, 2]).slice(0, 3).sort((a, b) => a - b);
    const t = trojiceFunkci(r0, xs);
    if (!t) continue;
    const ys = xs.map((x) => hodnotaPresne(t.fs[t.spravne], zl(x))!);
    const r = priradTabulkuPostup(xs.map((x) => zl(x)), ys, t.fs);
    const moznosti = ['Graf a', 'Graf b', 'Graf c'];
    const tab = texTabulky('x', 'y', xs.map(String), ys.map((v) => cT(v.c)));
    return priklad(id, u, {
      pokyn: 'Který graf patří k tabulce?',
      zadaniTex: `${tab}|${t.fs.map((f) => f.zadaniTex).join('|')}`,
      zobrazeniTex: tab,
      grafFunkce: kresliFunkce(t.fs, [-5, 5], [-5, 5], { jmena: ['a', 'b', 'c'] }),
      odpoved: { typ: 'volba', moznosti, spravne: t.spravne },
      reseni: [{ reseni: r }],
      napoveda: 'Vyznač si body z tabulky do grafu. Správný graf musí procházet všemi body. Graf vyřadíš, když jedním bodem neprochází.',
    });
  }
}

/** Který předpis patří ke grafu? */
function priradPredpis(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const t = trojiceFunkci(r0, [-2, -1, 0, 1, 2]);
    if (!t) continue;
    const f = t.fs[t.spravne];
    const bodyX = [-2, -1, 0, 1, 2].filter((x) => Math.abs(hodnotaPresne(f, zl(x))!.c) <= 4);
    if (bodyX.length < 3) continue;
    const ctene = zamichej(r0, bodyX).slice(0, 3).sort((a, b) => a - b);
    const r = priradPredpisPostup(f, t.fs, ctene, [-5, 5], [-5, 5]);
    if (r.spravne !== t.spravne) continue;
    const moznosti = t.fs.map(textPredpisu);
    return priklad(id, u, {
      pokyn: 'Který předpis patří k funkci, jejíž graf je na obrázku?',
      zadaniTex: `${f.zadaniTex}|${moznosti.join('|')}`,
      zobrazeniTex: '',
      grafFunkce: kresliFunkce([f], [-5, 5], [-5, 5]),
      odpoved: { typ: 'volba', moznosti, spravne: t.spravne },
      reseni: [{ reseni: r }],
      napoveda: 'Přečti z grafu dva nebo tři body, které leží přesně v mřížce (třeba pro x = 0 a x = 1). Dosaď jejich x do předpisů a porovnej y.',
    });
  }
}

/** Ve kterém úseku funkce roste (klesá)? */
function monotonieUloha(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = kontext(r0, r0.vyber(['teplota', 'vana'] as const));
    const m = monotonie(k.g);
    const smer = r0.vyber(['roste', 'klesa'] as const);
    const ty = m.filter((x) => x.smer === smer);
    if (ty.length !== 1) continue;
    const sp = ty[0];
    const text = (a: number, b: number) => `od ${tJ(k.g.x, a)} do ${tJ(k.g.x, b)}`;
    const jine = m.filter((x) => x !== sp).map((x) => text(x.od, x.do));
    const b = k.g.body!.map((p) => p[0]);
    const navic = [text(b[0], sp.do), text(sp.od, b.at(-1)!), text(b[1], b.at(-2)!)];
    const dalsi = [...new Set([...jine, ...navic])].filter((x) => x !== text(sp.od, sp.do));
    if (dalsi.length < 2) continue;
    const v = volba(r0, text(sp.od, sp.do), zamichej(r0, dalsi).slice(0, 2));
    const r = monotoniePostup(k.g);
    r.kroky.push({ popis: `${velke(smer === 'roste' ? k.roste : k.klesa)} jen ${text(sp.od, sp.do)}.` });
    return priklad(id, u, {
      slovni: `${k.uvod} Kdy ${smer === 'roste' ? k.roste : k.klesa}?`,
      zadaniTex: JSON.stringify([k.g.body, smer]),
      zobrazeniTex: '',
      grafFunkce: kresli(k.g),
      odpoved: { typ: 'volba', ...v },
      reseni: [{ reseni: sVolbou(r, v.moznosti[v.spravne]) }],
      napoveda: 'Projdi graf zleva doprava. Kde stoupá, funkce roste; kde klesá, funkce klesá; vodorovný úsek znamená, že se hodnota nemění.',
    });
  }
}

/** Jak dlouho celkem stál? */
function stani(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = kontext(r0, 'vylet');
    const r = staniPostup(k.g);
    if (!r.doba) continue;
    return priklad(id, u, {
      slovni: `${k.uvod} Jak dlouho celkem během výletu stál${k.uvod.startsWith('Jana') || k.uvod.startsWith('Eva') ? 'a' : ''} na místě?`,
      zadaniTex: JSON.stringify([k.g.body, 'stani']),
      zobrazeniTex: '',
      grafFunkce: kresli(k.g),
      odpoved: odpH(r.doba),
      jednotka: 'min',
      reseni: [{ reseni: r }],
      napoveda: 'Stání je v grafu vodorovný úsek: čas běží, vzdálenost se nemění. Sečti délky všech vodorovných úseků.',
    });
  }
}

/** Rychlost na úseku grafu vzdálenosti v čase. */
function rychlost(r0: Rng, id: string, u: Uroven): Priklad {
  const k = kontext(r0, 'vylet');
  const us = useky(k.g);
  const i = r0.vyber(us.map((x, j) => (x.smer === 'stale' ? -1 : j)).filter((j) => j >= 0));
  const x = us[i];
  const r = rychlostPostup(k.g, i);
  return priklad(id, u, {
    slovni: `${k.uvod} Jakou rychlostí jel${k.uvod.startsWith('Jana') || k.uvod.startsWith('Eva') ? 'a' : ''} v úseku od ${sJ(k.g.x, x.od)} do ${sJ(k.g.x, x.do)}? Odpověď napiš v km/h.`,
    zadaniTex: JSON.stringify([k.g.body, i]),
    zobrazeniTex: '',
    grafFunkce: kresli(k.g),
    odpoved: odpH(r.v),
    jednotka: 'km/h',
    reseni: [{ reseni: r }],
    napoveda: 'Z grafu přečti, kolik kilometrů za ten úsek ujel a za kolik minut. Rychlost v km/h je, kolik kilometrů by ujel za 60 minut.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

/** Je tabulka tabulkou funkce? */
function jeFunkceTabulka(r0: Rng, id: string, u: Uroven): Priklad {
  const xs = zamichej(r0, [-3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 5);
  let ys = xs.map(() => r0.cislo(-4, 6));
  const t = r0.dalsi();
  let fx = [...xs];
  if (t < 0.45) {
    // jedno x dvakrát s různým y
    const i = r0.cislo(0, 4);
    let j = r0.cislo(0, 4);
    if (j === i) j = (i + 1) % 5;
    fx[j] = xs[i];
    if (ys[j] === ys[i]) ys[j] = ys[i] + r0.vyber([-2, -1, 1, 2]);
  } else if (t < 0.75) {
    // stejné y u různých x (pořád funkce)
    const i = r0.cislo(0, 4);
    const j = (i + r0.cislo(1, 4)) % 5;
    ys[j] = ys[i];
  }
  if (r0.dalsi() < 0.5) {
    const p = zamichej(r0, [0, 1, 2, 3, 4]);
    fx = p.map((i) => fx[i]);
    ys = p.map((i) => ys[i]);
  }
  const r = tabulkaFunkcePostup(fx, ys);
  return priklad(id, u, {
    pokyn: 'Popisuje tabulka funkci?',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'anoNe', ano: r.funkce },
    reseni: [{ reseni: r }],
    napoveda: 'Funkce přiřazuje každému x právě jedno y. Hledej v prvním řádku stejné x: když u něj jsou dvě různá y, funkce to není. Stejná y u různých x nevadí.',
  });
}

/** Útvary: grafy funkcí a čáry, které grafem funkce nejsou. */
function nahodnyUtvar(r0: Rng): Utvar {
  const t = r0.cislo(0, 6);
  const sx = r0.cislo(-1, 1);
  const sy = r0.cislo(-1, 1);
  if (t === 0) return { cary: [kruznice(sx, sy, r0.vyber([2, 3]))], popis: 'kružnice' };
  if (t === 1) {
    // parabola položená na bok: x = y²/2 − 2
    const a = r0.vyber([-2, -1]);
    return { cary: [Array.from({ length: 41 }, (_, i) => -3 + (6 * i) / 40).map((y) => [Math.round(((y * y) / 2 + a) * 1e6) / 1e6, y] as Bod)], popis: 'křivka tvaru písmene U položeného na bok' };
  }
  if (t === 2) {
    // lomená čára, která se vrací doleva
    const ys = [-3, -1, 1, 3].map((y) => y + sy);
    return { cary: [[[-3, ys[0]], [2, ys[1]], [-2, ys[2]], [3, ys[3]]]], popis: 'lomená čára, která se vrací doleva' };
  }
  if (t === 3) {
    // svislý úsek
    const x = r0.cislo(-1, 1);
    return { cary: [[[-4, -2], [x, 0], [x, 3], [4, 4]]], popis: 'lomená čára se svislým úsekem' };
  }
  if (t === 4) {
    // lomená čára zleva doprava
    const xs = [-4, -2, 0, 2, 4];
    return { cary: [xs.map((x) => [x, r0.cislo(-4, 4)] as Bod)], popis: 'lomená čára zleva doprava' };
  }
  if (t === 5) {
    // parabola
    const a = r0.vyber([-3, -2, 0, 1]);
    return { cary: [Array.from({ length: 41 }, (_, i) => -3 + (6 * i) / 40).map((x) => [x, (x * x) / 2 + a] as Bod)], popis: 'křivka tvaru písmene U' };
  }
  // dva kusy vedle sebe (jako y = 6/x), graf funkce
  return {
    cary: [
      Array.from({ length: 21 }, (_, i) => -5 + (3.8 * i) / 20).map((x) => [x, 4 / x] as Bod),
      Array.from({ length: 21 }, (_, i) => 1.2 + (3.8 * i) / 20).map((x) => [x, 4 / x] as Bod),
    ],
    popis: 'dvě křivky, jedna vlevo dole a druhá vpravo nahoře',
  };
}

/** Je čára grafem funkce? */
function jeFunkceGraf(r0: Rng, id: string, u: Uroven): Priklad {
  const ut = nahodnyUtvar(r0);
  const r = utvarPostup(ut);
  return priklad(id, u, {
    pokyn: 'Je čára na obrázku grafem funkce?',
    zadaniTex: JSON.stringify(ut.cary.map((c) => c.slice(0, 5))),
    zobrazeniTex: '',
    grafFunkce: kresliUtvar(ut),
    odpoved: { typ: 'anoNe', ano: jeGrafemFunkce(ut).funkce },
    reseni: [{ reseni: r }],
    napoveda: 'Představ si svislou přímku a posouvej ji zleva doprava. Když někde protne čáru ve dvou nebo víc bodech, není to graf funkce.',
  });
}

/** Obor hodnot nebo definiční obor z tabulky. */
function oboryTabulka(r0: Rng, id: string, u: Uroven): Priklad {
  const xs = zamichej(r0, [-3, -2, -1, 0, 1, 2, 3, 4, 5]).slice(0, 6);
  const ys = xs.map(() => r0.cislo(-3, 5));
  const i = r0.cislo(0, 5);
  ys[(i + 1) % 6] = ys[i]; // aspoň jedna hodnota dvakrát
  const coD = r0.dalsi() < 0.3;
  const r = tabulkaFunkcePostup(xs, ys, { zaver: coD ? 'D' : 'H' });
  return priklad(id, u, {
    pokyn: `Tabulka popisuje funkci. Napiš její ${coD ? 'definiční obor' : 'obor hodnot'}: všechna čísla oddělená čárkou, každé jednou.`,
    zadaniTex: `${r.zadaniTex}|${coD}`,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'celaSeznam', hodnoty: coD ? r.D : r.H },
    reseni: [{ reseni: r }],
    napoveda: coD ? 'Definiční obor jsou všechna x, pro která je funkce zadaná: čísla z prvního řádku.' : 'Obor hodnot jsou všechny hodnoty funkce: čísla z druhého řádku. Každé napiš jen jednou.',
  });
}

/** Obor hodnot nebo definiční obor z grafu (lomená čára). */
function oboryGraf(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const od = r0.cislo(-4, -1);
    const n = r0.cislo(3, 5);
    const xs: number[] = [od];
    for (let i = 1; i < n; i++) xs.push(xs.at(-1)! + r0.cislo(1, 3));
    if (xs.at(-1)! > 5) continue;
    const body: Bod[] = xs.map((x) => [x, r0.cislo(-4, 5)]);
    const g: GrafZ = { druh: 'cara', body, x: { zn: 'x' }, y: { zn: 'y' }, osaX: [-5, 6, 1], osaY: [-5, 6, 1] };
    const e = extremy(g);
    const coD = r0.dalsi() < 0.35;
    const iv = (a: number, b: number) => `⟨${cX(a)}; ${cX(b)}⟩`;
    const D = iv(xs[0], xs.at(-1)!);
    const H = iv(e.min, e.max);
    if (D === H || e.min === e.max) continue;
    const kand = [D, H, iv(body[0][1], body.at(-1)![1]), iv(Math.min(0, e.min), e.max), iv(e.min, xs.at(-1)!), iv(xs[0], e.max)];
    const spr = coD ? D : H;
    const dalsi = [...new Set(kand)].filter((x) => x !== spr && !/⟨(\S+); \1⟩/.test(x));
    if (dalsi.length < 2) continue;
    const v = volba(r0, spr, [coD ? H : D, ...zamichej(r0, dalsi.filter((x) => x !== (coD ? H : D))).slice(0, 1)]);
    const r = oboryPostup(g);
    return priklad(id, u, {
      pokyn: `Na obrázku je graf funkce. Jaký je její ${coD ? 'definiční obor' : 'obor hodnot'}?`,
      zadaniTex: JSON.stringify([body, coD]),
      zobrazeniTex: '',
      grafFunkce: kresli(g),
      odpoved: { typ: 'volba', ...v },
      reseni: [{ reseni: sVolbou(r, v.moznosti[v.spravne]) }],
      napoveda: coD ? 'Definiční obor: od nejlevějšího bodu grafu po nejpravější (čísla na ose x).' : 'Obor hodnot: od nejnižšího bodu grafu po nejvyšší (čísla na ose y).',
    });
  }
}

/** Schodovitá funkce: parkovné nebo půjčovna. */
function schody(r0: Rng, id: string, u: Uroven): Priklad {
  const prvni = r0.vyber([10, 20, 30, 40]);
  const dalsi = r0.vyber([10, 20, 30, 40, 50]);
  const pujcovna = r0.dalsi() < 0.3;
  const s: Schod[] = [0, 1, 2, 3].map((i) => ({ od: i, do: i + 1, y: pujcovna ? prvni * (i + 1) : prvni + i * dalsi, odPatri: false, doPatri: true }));
  const max = s.at(-1)!.y;
  const krokY = max <= 60 ? 10 : max <= 130 ? 10 : 20;
  const g: GrafZ = {
    druh: 'schody',
    schody: s,
    x: { zn: 't', nazev: pujcovna ? 'doba půjčení' : 'doba parkování', jednotka: 'h' },
    y: { zn: 'c', nazev: 'cena', jednotka: 'Kč' },
    osaX: [0, 5, 1],
    osaY: [0, Math.ceil(max / krokY) * krokY + krokY, krokY],
  };
  const x0 = r0.vyber([0.5, 1, 1.5, 2, 2.5, 3, 3.5]);
  const slovy: Record<string, string> = { '0.5': 'půl hodiny', '1': 'přesně 1 hodinu', '1.5': 'hodinu a půl', '2': 'přesně 2 hodiny', '2.5': '2 a půl hodiny', '3': 'přesně 3 hodiny', '3.5': '3 a půl hodiny' };
  const r = hodnotaPostup(g, x0);
  r.kroky.unshift({ popis: `${velke(slovy[String(x0)])} je ${sJ(g.x, x0)}.` });
  const uvod = pujcovna ? `Půjčovna kol účtuje ${prvni} Kč za každou započatou hodinu. Graf ukazuje cenu podle doby půjčení.` : `Na parkovišti se platí ${prvni} Kč za první hodinu a ${dalsi} Kč za každou další započatou hodinu. Graf ukazuje parkovné podle doby parkování.`;
  return priklad(id, u, {
    slovni: `${uvod} Kolik zaplatí ten, kdo ${pujcovna ? 'má kolo půjčené' : 'parkuje'} ${slovy[String(x0)]}?`,
    zadaniTex: JSON.stringify([prvni, dalsi, pujcovna, x0]),
    zobrazeniTex: '',
    grafFunkce: kresli(g),
    odpoved: odpH(r.y!),
    jednotka: 'Kč',
    reseni: [{ reseni: r }],
    napoveda: 'Plný kroužek znamená, že krajní bod ke schodu patří, prázdný, že nepatří. Započatá hodina se platí celá.',
  });
}

/** Otázky ke grafu příběhu: kolikrát se zastavil, kdy jel nejrychleji. */
function pribehOtazka(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = kontext(r0, 'vylet');
    const g = k.g;
    const us = useky(g);
    const ona = k.uvod.startsWith('Jana') || k.uvod.startsWith('Eva');
    if (r0.dalsi() < 0.45) {
      const st = us.filter((x) => x.smer === 'stale').length;
      const moznosti = ['Ani jednou', 'Jednou', 'Dvakrát', 'Třikrát'];
      const r = staniPostup(g);
      r.kroky.push({ popis: `Vodorovné úseky jsou ${st === 1 ? 'jen jeden' : `${st}`}: ${ona ? 'zastavila' : 'zastavil'} se ${moznosti[st].toLowerCase()}.` });
      return priklad(id, u, {
        slovni: `${k.uvod} Kolikrát se během výletu ${ona ? 'zastavila' : 'zastavil'}?`,
        zadaniTex: JSON.stringify([g.body, 'zastavky']),
        zobrazeniTex: '',
        grafFunkce: kresli(g),
        odpoved: { typ: 'volba', moznosti, spravne: st },
        reseni: [{ reseni: sVolbou(r, moznosti[st]) }],
        napoveda: 'Zastávka je v grafu vodorovný úsek: čas běží, ale vzdálenost od domova se nemění.',
      });
    }
    const jizda = us.filter((x) => x.smer !== 'stale');
    const v = jizda.map((x) => rychlostUseku(g, x).v);
    const vMax = Math.max(...v);
    if (v.filter((x) => x === vMax).length !== 1 || jizda.length < 3) continue;
    const sp = jizda[v.indexOf(vMax)];
    const text = (x: (typeof us)[number]) => `od ${tJ(g.x, x.od)} do ${tJ(g.x, x.do)}`;
    const vo = volba(r0, text(sp), zamichej(r0, jizda.filter((x) => x !== sp).map(text)).slice(0, 2));
    const kroky: Krok[] = [
      { popis: 'Čím strmější úsek grafu, tím rychlejší jízda: za stejnou dobu urazí víc kilometrů. Spočítej rychlost na každém úseku, kde se vzdálenost mění:', grafFunkce: kresli(g, { smery: true }) },
      ...jizda.map((x) => ({ popis: `${velke(text(x))}: ${$(cT(Math.abs(x.yb - x.ya)))} km za ${$(cT(x.do - x.od))} min, v km/h:`, latex: rychlostUseku(g, x).latex })),
      { popis: `Nejrychleji, ${$(cT(vMax))} km/h, ${ona ? 'jela' : 'jel'} ${text(sp)}.` },
    ];
    return priklad(id, u, {
      slovni: `${k.uvod} Kdy ${ona ? 'jela' : 'jel'} nejrychleji?`,
      zadaniTex: JSON.stringify([g.body, 'nejrychleji']),
      zobrazeniTex: '',
      grafFunkce: kresli(g),
      odpoved: { typ: 'volba', ...vo },
      reseni: [{ reseni: { kroky, zadaniTex: '', zaverTex: `\\text{${vo.moznosti[vo.spravne]}}` } }],
      napoveda: 'Nejrychlejší jízda je v grafu nejstrmější úsek. Pro jistotu spočítej, kolik km ujede na každém úseku za 60 minut.',
    });
  }
}

/** Kdy (a kde) se dva potkají: průsečík grafů vzdálenosti v čase. */
function setkani(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const D = r0.vyber([6, 9, 12, 15, 18]);
    const tp = r0.vyber([15, 20, 30, 45, 60]);
    const sp = r0.cislo(1, D / 3 - 1) * 3;
    const TA = (D * tp) / sp;
    const TB = (D * tp) / (D - sp);
    if (!Number.isInteger(TA) || !Number.isInteger(TB) || TA % 5 || TB % 5 || Math.max(TA, TB) > 180) continue;
    const vA = (sp / tp) * 60;
    const vB = ((D - sp) / tp) * 60;
    if (vA > 30 || vB > 30 || vA === vB) continue;
    const T = Math.max(TA, TB);
    const krokX = T > 120 ? 30 : T > 60 ? 15 : 5;
    const g: GrafZ = { druh: 'cara', body: [[0, 0], [TA, D]], x: { zn: 't', nazev: 'čas', jednotka: 'min' }, y: { zn: 's', nazev: 'vzdálenost od domu Aleny', jednotka: 'km' }, osaX: [0, Math.ceil(T / krokX) * krokX + krokX, krokX], osaY: [0, D + 3, 3] };
    if ((tp / krokX) % 1) continue;
    const ptatCas = r0.dalsi() < 0.6;
    const b: Bod[] = [[0, D], [TB, 0]];
    const zadaniGraf = kresli(g, { krivky: [{ body: b, barva: 1, tex: '\\text{Bára}' }] });
    zadaniGraf.krivky![0].tex = '\\text{Alena}';
    zadaniGraf.legenda = true;
    const kroky: Krok[] = [
      {
        popis: `Potkají se ve chvíli, kdy jsou ve stejný čas na stejném místě, tedy stejně daleko od domu Aleny. To je průsečík grafů: ${$(`[${cT(tp)};\\ ${cT(sp)}]`)}.`,
        grafFunkce: { ...zadaniGraf, body: [{ x: tp, y: sp, barva: 2 }], pomocne: [[tp, 0, tp, sp], [tp, sp, 0, sp]] },
      },
      { popis: `Potkají se v čase ${sJ(g.x, tp)} ve vzdálenosti ${$(cT(sp))} km od domu Aleny.` },
      {
        popis: `Kontrola výpočtem: Alena ujede celých ${$(cT(D))} km za ${$(cT(TA))} min, a tak za ${$(cT(tp))} min ujede ${$(`${cT(D)} \\cdot ${cT(tp)} : ${cT(TA)} = ${cT(sp)}`)} km. Bára ujede ${$(cT(D))} km za ${$(cT(TB))} min, za ${$(cT(tp))} min tedy ${$(`${cT(D)} \\cdot ${cT(tp)} : ${cT(TB)} = ${cT(D - sp)}`)} km. Dohromady ujedou celou vzdálenost mezi domy:`,
        latex: `${cT(sp)} + ${cT(D - sp)} = ${cT(D)}`,
      },
    ];
    return priklad(id, u, {
      slovni: `Alena a Bára bydlí ${D} km od sebe. Ve stejnou chvíli vyjely na kolech proti sobě. Graf ukazuje, jak daleko od domu Aleny každá z nich je. ${ptatCas ? 'Za kolik minut se potkají?' : 'Jak daleko od domu Aleny se potkají?'}`,
      zadaniTex: JSON.stringify([D, tp, sp, ptatCas]),
      zobrazeniTex: '',
      grafFunkce: zadaniGraf,
      odpoved: odpH(ptatCas ? tp : sp),
      jednotka: ptatCas ? 'min' : 'km',
      reseni: [{ reseni: { kroky, zadaniTex: '', zaverTex: ptatCas ? `t = ${cT(tp)}` : `s = ${cT(sp)}` } }],
      napoveda: 'Potkají se tam, kde se grafy protnou: ve stejném čase jsou stejně daleko od domu Aleny. Z průsečíku jdi svisle na osu času, nebo vodorovně na osu vzdálenosti.',
    });
  }
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'zavislost'
  | 'tabulkaCteni'
  | 'hodnotaZGrafu'
  | 'xZGrafu'
  | 'extrem'
  | 'pribehCteni'
  | 'tabulkaPredpis'
  | 'priradTabulku'
  | 'priradPredpis'
  | 'monotonie'
  | 'stani'
  | 'rychlost'
  | 'jeFunkceTabulka'
  | 'jeFunkceGraf'
  | 'oboryTabulka'
  | 'oboryGraf'
  | 'schody'
  | 'pribehOtazka'
  | 'setkani';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { zavislost, tabulkaCteni, hodnotaZGrafu, xZGrafu, extrem, pribehCteni },
  2: { tabulkaPredpis, priradTabulku, priradPredpis, monotonie: monotonieUloha, stani, rychlost },
  3: { jeFunkceTabulka, jeFunkceGraf, oboryTabulka, oboryGraf, schody, pribehOtazka, setkani },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['zavislost', 0.18], ['tabulkaCteni', 0.17], ['hodnotaZGrafu', 0.2], ['xZGrafu', 0.17], ['extrem', 0.15], ['pribehCteni', 0.13]],
  2: [['tabulkaPredpis', 0.22], ['priradTabulku', 0.18], ['priradPredpis', 0.16], ['monotonie', 0.16], ['stani', 0.14], ['rychlost', 0.14]],
  3: [['jeFunkceTabulka', 0.14], ['jeFunkceGraf', 0.16], ['oboryTabulka', 0.14], ['oboryGraf', 0.13], ['schody', 0.16], ['pribehOtazka', 0.13], ['setkani', 0.14]],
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
  return TYPY[uroven][typ]!(r0, `fn${uroven}-${typ}-${seed}`, uroven);
}

export type { Odpoved };
