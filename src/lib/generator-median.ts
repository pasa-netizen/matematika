// Generátor příkladů k tématu 2.42 (medián, modus, odlehlé hodnoty, výběr vzorku). Úrovně podle metodické
// podpory RVP ZV 2025 u MAT-MAT-004-ZV9-012:
//   Na začátku (základ, na který téma navazuje): modus čísel i slov, medián lichého počtu hodnot, rozpětí;
//   Na cestě: „Porovná klíčové charakteristiky dvou různých, ale souvisejících souborů dat.“, „Řeší úlohy …,
//     ve kterých se počítá průměr, medián či modus souboru dat.“, „Popíše dopad přidání nebo odebrání určité
//     hodnoty ze souboru dat na průměr, medián nebo modus.“: medián sudého počtu hodnot, porovnání dvou
//     tříd, jak se změní průměr nebo medián, která hodnota je odlehlá;
//   Splněno: „Určí a popíše aritmetický průměr, medián a modus … a vybere, která charakteristika je v daném
//     kontextu nejvhodnější.“, „Rozpozná vliv odlehlých hodnot …“, „Určí vhodné metody výběru vzorku …“:
//     medián z tabulky četností, průměr bez odlehlé hodnoty, chybějící hodnota z mediánu, volba
//     charakteristiky, výběr vzorku, odhad z náhodného vzorku.
// Data jsou smyšlená, výpočty dělá knihovna statistika.ts.

import {
  cS,
  median,
  medianPostup,
  medianTabulkaPostup,
  mist,
  modusPostup,
  mody,
  odhadPostup,
  odlehlaPostup,
  prumer,
  prumerPostup,
  rozpeti,
  rozpetiPostup,
  seradit,
  soucet,
  SMERY,
  tabulkaHodnot,
  teckovy,
  vlivPostup,
  volbaChPostup,
  vzorekPostup,
  xS,
  NAZVY_CH,
  type Charakteristika,
  type ReseniS,
  type Smer,
} from './statistika.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';
import { odpCislo, odpDes, priklad, vycet, zamichej, type Rng } from './generator-prumer.ts';

type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;
const velke = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

// ---------------------------------------------------------------------------
// Kontexty s čísly

interface KontextD {
  veta: (d: number[]) => string;
  jednotka?: string;
  rozsah: [number, number];
}
const DATA: KontextD[] = [
  { veta: (d) => `Žáci zapsali, kolik minut jim trvá cesta do školy: ${vycet(d)}.`, jednotka: 'min', rozsah: [3, 40] },
  { veta: (d) => `Hráči basketbalu dali v zápase ${vycet(d)} bodů.`, jednotka: 'bodů', rozsah: [0, 24] },
  { veta: (d) => `Kamarádi zjistili, kolik mají doma knih: ${vycet(d)}.`, jednotka: 'knih', rozsah: [5, 90] },
  { veta: (d) => `Rodiny v domě platí za internet měsíčně ${vycet(d)} Kč.`, jednotka: 'Kč', rozsah: [300, 900] },
  { veta: (d) => `Výsledky testu (počet bodů): ${vycet(d)}.`, jednotka: 'bodů', rozsah: [5, 30] },
  { veta: (d) => `Denní počet kroků (v tisících) za několik dní: ${vycet(d)}.`, jednotka: 'tisíc', rozsah: [3, 15] },
];

const nahodna = (rr: Rng, n: number, [lo, hi]: [number, number]) => Array.from({ length: n }, () => rr.cislo(lo, hi));

// ---------------------------------------------------------------------------
// Úroveň 1

const modus: Gen = (rr, id, u) => {
  const varianty: [string, [number, number]][] = [
    ['Najdi modus čísel #.', [1, 9]],
    ['Kamarádi házeli kostkou a padla čísla #. Které číslo je modus?', [1, 6]],
    ['Žáci napsali, kolik hodin týdně sportují: #. Jaký je modus?', [0, 8]],
  ];
  const [t, rozsah] = rr.vyber(varianty);
  for (;;) {
    const data = nahodna(rr, rr.cislo(7, 11), rozsah);
    const m = mody(data);
    if (m.length !== 1) continue;
    const r = modusPostup(data);
    return priklad(id, u, t.replace('#', vycet(data)), r, odpDes(m[0]), 'Modus je hodnota, která se v datech vyskytuje nejčastěji. Spočítej, kolikrát se objevuje každé číslo.');
  }
};

const KATEGORIE: { co: string; moznosti: string[] }[] = [
  { co: 'Žáci volili barvu třídního trička', moznosti: ['modrá', 'červená', 'zelená', 'černá', 'žlutá'] },
  { co: 'Kamarádi napsali svou oblíbenou pizzu', moznosti: ['šunková', 'sýrová', 'salámová', 'hawai', 'zeleninová'] },
  { co: 'Návštěvníci knihovny si vypůjčili tyto druhy knih', moznosti: ['detektivka', 'komiks', 'fantasy', 'cestopis', 'pohádky'] },
  { co: 'Obchod prodal mikiny těchto velikostí', moznosti: ['S', 'M', 'L', 'XL', 'XS'] },
];

const modusSlova: Gen = (rr, id, u) => {
  for (;;) {
    const k = rr.vyber(KATEGORIE);
    const kat = zamichej(rr, k.moznosti).slice(0, 4);
    const data = Array.from({ length: rr.cislo(9, 13) }, () => rr.vyber(kat));
    const m = mody(data);
    if (m.length !== 1 || new Set(data).size < 3) continue;
    const r = modusPostup(data);
    r.zaverTex = `\\text{${m[0]}}`;
    const moznosti = kat.filter((x) => data.includes(x));
    return priklad(
      id,
      u,
      `${k.co}: ${data.join(', ')}. Co je modus těchto dat?`,
      r,
      { typ: 'volba', moznosti, spravne: moznosti.indexOf(m[0]) },
      'Data nejsou čísla, a tak průměr ani medián spočítat nejdou. Modus ano: je to nejčastější odpověď.',
    );
  }
};

const medianLichy: Gen = (rr, id, u) => {
  for (;;) {
    const k = rr.vyber(DATA);
    const n = rr.vyber([5, 7, 9]);
    const data = nahodna(rr, n, k.rozsah);
    if (new Set(data).size < n - 2) continue;
    // seřazená data nesmí být už v zadání, aby bylo co řadit
    if (data.join() === seradit(data).join()) continue;
    const r = medianPostup(data);
    return priklad(id, u, `${k.veta(data)} Jaký je medián?`, r, odpDes(r.median), 'Seřaď hodnoty od nejmenší po největší. Medián je hodnota přesně uprostřed.', undefined, k.jednotka);
  }
};

const rozpetiG: Gen = (rr, id, u) => {
  const varianty = [
    { veta: (d: number[]) => `Ranní teploty během týdne byly ${vycet(d)} °C.`, j: '°C', lo: -6, hi: 9 },
    { veta: (d: number[]) => `Ceny stejné hry v různých obchodech: ${vycet(d)} Kč.`, j: 'Kč', lo: 499, hi: 1299 },
    { veta: (d: number[]) => `Výšky hráčů týmu: ${vycet(d)} cm.`, j: 'cm', lo: 158, hi: 194 },
  ];
  const v = rr.vyber(varianty);
  for (;;) {
    const data = nahodna(rr, rr.cislo(5, 8), [v.lo, v.hi]);
    if (rozpeti(data) < 3) continue;
    const r = rozpetiPostup(data);
    return priklad(id, u, `${v.veta(data).replace(/-(\d)/g, '−$1')} Jaké je rozpětí těchto hodnot?`, r, odpDes(r.rozpeti), 'Rozpětí je největší hodnota minus nejmenší hodnota.', undefined, v.j);
  }
};

// ---------------------------------------------------------------------------
// Úroveň 2

const medianSudy: Gen = (rr, id, u) => {
  for (;;) {
    const k = rr.vyber(DATA);
    const n = rr.vyber([4, 6, 8, 10]);
    const data = nahodna(rr, n, k.rozsah);
    const s = seradit(data);
    if (s[n / 2 - 1] === s[n / 2] && rr.dalsi() < 0.7) continue;
    if (data.join() === s.join()) continue;
    const r = medianPostup(data);
    return priklad(id, u, `${k.veta(data)} Jaký je medián?`, r, odpDes(r.median), 'Seřaď hodnoty. Hodnot je sudý počet, a tak jsou uprostřed dvě. Medián je jejich průměr.', undefined, k.jednotka);
  }
};

const porovnani: Gen = (rr, id, u) => {
  for (;;) {
    const ch = rr.vyber(['prumer', 'median', 'rozpeti'] as const);
    const nA = rr.cislo(5, 7);
    const nB = rr.cislo(5, 7);
    const A = nahodna(rr, nA, [6, 30]);
    const B = nahodna(rr, nB, [6, 30]);
    const f = (d: number[]) => (ch === 'prumer' ? prumer(d) : ch === 'median' ? median(d) : rozpeti(d));
    const a = f(A);
    const b = f(B);
    if (a <= b || mist(a) > 1 || mist(b) > 1) continue;
    const rozdil = Math.round((a - b) * 100) / 100;
    const nazev = ch === 'rozpeti' ? 'rozpětí' : NAZVY_CH[ch];
    const post = (d: number[]) => (ch === 'prumer' ? prumerPostup(d) : ch === 'median' ? medianPostup(d) : rozpetiPostup(d));
    const rA = post(A);
    const rB = post(B);
    const r: ReseniS = {
      kroky: [
        { popis: `${velke(nazev)} třídy A:` },
        ...rA.kroky.filter((k) => !k.popis.startsWith('Kontrola')),
        { popis: `${velke(nazev)} třídy B:` },
        ...rB.kroky.filter((k) => !k.popis.startsWith('Kontrola')),
        { popis: `Rozdíl: ${nazev} třídy A minus ${nazev} třídy B.`, latex: `${cS(a)} - ${cS(b)} = ${cS(rozdil)}` },
      ],
      zadaniTex: `\\text{${nazev}}`,
      zaverTex: `${cS(a)} - ${cS(b)} = ${cS(rozdil)}`,
    };
    const vyznam = ch === 'rozpeti' ? 'Větší rozpětí znamená, že výsledky třídy A jsou víc rozházené.' : `Třída A byla podle tohoto údaje lepší.`;
    r.kroky.push({ popis: vyznam });
    return priklad(
      id,
      u,
      `V testu získali žáci třídy A ${vycet(A)} bodů, žáci třídy B ${vycet(B)} bodů. O kolik bodů je ${nazev} třídy A větší než ${nazev} třídy B?`,
      r,
      odpDes(rozdil),
      `Spočítej ${nazev} každé třídy zvlášť a odečti je.${ch === 'median' ? ' U mediánu nejdřív seřaď.' : ch === 'rozpeti' ? ' Rozpětí je největší minus nejmenší hodnota.' : ''}`,
      undefined,
      'bodů',
    );
  }
};

const MOZNOSTI_SMER = (['zvysi', 'snizi', 'stejne'] as Smer[]).map((s) => velke(SMERY[s]));

const vliv: Gen = (rr, id, u) => {
  for (;;) {
    const ch = rr.vyber(['prumer', 'median'] as const);
    const n = rr.cislo(4, 7);
    const data = nahodna(rr, n, [10, 90]);
    const co = rr.vyber(['pridat', 'odebrat'] as const);
    const x = co === 'pridat' ? rr.cislo(5, 95) : rr.vyber(data);
    let r: ReturnType<typeof vlivPostup>;
    try {
      r = vlivPostup(data, { co, x }, ch);
    } catch {
      continue;
    }
    if (mist(r.pred) > 2 || mist(r.po) > 2) continue;
    // vyvážit: „nezmění se“ se má objevit taky (u mediánu je časté)
    if (r.smer !== 'stejne' && ch === 'median' && rr.dalsi() < 0.3) continue;
    r.zaverTex = `\\text{${MOZNOSTI_SMER[['zvysi', 'snizi', 'stejne'].indexOf(r.smer)]}}`;
    return priklad(
      id,
      u,
      `Soubor dat: ${vycet(data)}. ${co === 'pridat' ? `Přidáme hodnotu ${xS(x)}.` : `Odebereme hodnotu ${xS(x)}.`} Jak se změní ${NAZVY_CH[ch]}?`,
      r,
      { typ: 'volba', moznosti: MOZNOSTI_SMER, spravne: ['zvysi', 'snizi', 'stejne'].indexOf(r.smer) },
      ch === 'prumer' ? 'Porovnej hodnotu s průměrem: větší hodnota průměr táhne nahoru, menší dolů.' : 'Seřaď data před změnou i po ní a najdi prostřední hodnotu v obou případech.',
    );
  }
};

/** Data se shlukem hodnot a jednou výrazně odlehlou hodnotou. */
function sOdlehlou(rr: Rng, n: number): { data: number[]; i: number; ctx: { veta: (d: number[]) => string; j: string } } {
  const ctx = rr.vyber([
    { veta: (d: number[]) => `Žáci zapsali, kolik minut jim trvá cesta do školy: ${vycet(d)}.`, j: 'min', lo: 8, hi: 20, daleko: [55, 90] as [number, number] },
    { veta: (d: number[]) => `Ceny obědů v jídelnách města: ${vycet(d)} Kč.`, j: 'Kč', lo: 95, hi: 140, daleko: [320, 450] as [number, number] },
    { veta: (d: number[]) => `Počet bodů v soutěži: ${vycet(d)}.`, j: 'bodů', lo: 45, hi: 60, daleko: [2, 8] as [number, number] },
    { veta: (d: number[]) => `Měsíční kapesné kamarádů: ${vycet(d)} Kč.`, j: 'Kč', lo: 200, hi: 400, daleko: [1800, 2500] as [number, number] },
  ]);
  const zbytek = nahodna(rr, n - 1, [ctx.lo, ctx.hi]);
  const o = rr.cislo(ctx.daleko[0], ctx.daleko[1]);
  const i = rr.cislo(0, n - 1);
  const data = [...zbytek.slice(0, i), o, ...zbytek.slice(i)];
  return { data, i, ctx };
}

const odlehlaUrci: Gen = (rr, id, u) => {
  const { data, i, ctx } = sOdlehlou(rr, rr.cislo(6, 9));
  const moznosti = [...new Set(zamichej(rr, data))].filter((x) => x !== data[i]).slice(0, 3);
  moznosti.push(data[i]);
  const serazene = seradit(moznosti);
  const r = odlehlaPostup(data, i);
  r.zaverTex = `\\text{${xS(data[i])}}`;
  return priklad(
    id,
    u,
    `${ctx.veta(data)} Která hodnota je odlehlá?`,
    r,
    { typ: 'volba', moznosti: serazene.map(xS), spravne: serazene.indexOf(data[i]) },
    'Odlehlá hodnota se výrazně liší od ostatních: je mnohem větší, nebo mnohem menší než skoro všechny ostatní.',
    teckovy(data),
  );
};

// ---------------------------------------------------------------------------
// Úroveň 3

const medianTabulka: Gen = (rr, id, u) => {
  const varianty = [
    { znak: 'velikost bot', hodnoty: [36, 37, 38, 39, 40, 41], veta: (n: number) => `Tabulka ukazuje velikosti bot ${n} žáků. Jaký je medián velikostí bot?`, j: undefined },
    { znak: 'počet sourozenců', hodnoty: [0, 1, 2, 3, 4], veta: (n: number) => `Tabulka ukazuje, kolik sourozenců má ${n} žáků třídy. Jaký je medián počtu sourozenců?`, j: 'sourozenců' },
    { znak: 'známka', hodnoty: [1, 2, 3, 4, 5], veta: (n: number) => `Tabulka ukazuje známky ${n} žáků z písemky. Jaký je medián známek?`, j: undefined },
    { znak: 'počet gólů', hodnoty: [0, 1, 2, 3, 4, 5], veta: (n: number) => `Tabulka ukazuje počty gólů v ${n} zápasech. Jaký je medián počtu gólů v zápase?`, j: 'gólů' },
  ];
  const v = rr.vyber(varianty);
  const k = rr.cislo(4, v.hodnoty.length);
  const h = v.hodnoty.slice(0, k);
  const c = h.map(() => rr.cislo(1, 8));
  const r = medianTabulkaPostup(h, c);
  return priklad(id, u, v.veta(soucet(c)), r, odpDes(r.median), 'Všech hodnot je součet četností. Najdi, kolikátá hodnota je uprostřed, a sčítej četnosti shora, dokud k ní nedojdeš.', tabulkaHodnot(v.znak, h, c), v.j);
};

const odlehlaPrumer: Gen = (rr, id, u) => {
  for (;;) {
    const { data, i, ctx } = sOdlehlou(rr, rr.cislo(5, 8));
    const bez = data.filter((_, j) => j !== i);
    const p = prumer(bez);
    if (mist(p) > 1) continue;
    const r = odlehlaPostup(data, i);
    const rb = prumerPostup(bez);
    r.kroky.push({ popis: `Průměr bez odlehlé hodnoty ${$(cS(data[i]))}:`, latex: rb.kroky[1].latex });
    r.zaverTex = rb.zaverTex.replace('\\text{průměr}', '\\text{průměr bez odlehlé hodnoty}');
    return priklad(
      id,
      u,
      `${ctx.veta(data)} Jedna hodnota je odlehlá. Vynech ji. Jaký je průměr zbylých hodnot?`,
      r,
      odpDes(p),
      'Najdi hodnotu, která se výrazně liší od ostatních. Pak sečti zbylé hodnoty a vyděl jejich počtem.',
      undefined,
      ctx.j,
    );
  }
};
const $ = (t: string) => `$${t}$`;

const chybejiciMedian: Gen = (rr, id, u) => {
  for (;;) {
    const n = rr.vyber([4, 6]);
    const s = seradit(nahodna(rr, n, [2, 40]));
    if (new Set(s).size < n) continue;
    const k = n / 2 - 1 + rr.cislo(0, 1); // neznámá je jedna z prostředních
    const jina = k === n / 2 - 1 ? s[n / 2] : s[n / 2 - 1];
    const m = median(s);
    if (mist(m) > 0 && rr.dalsi() < 0.5) continue;
    const zapis = s.map((x, i) => (i === k ? 'x' : xS(x)));
    const r: ReseniS = {
      kroky: [
        { popis: `Čísla jsou seřazená a je jich ${n}, sudý počet. Medián je průměr dvou prostředních: ${k === n / 2 - 1 ? `$x$ a $${cS(jina)}$` : `$${cS(jina)}$ a $x$`}.` },
        { popis: 'Průměr dvou čísel krát 2 je jejich součet. Dvě prostřední čísla tedy dají dohromady:', latex: `${cS(m)} \\cdot 2 = ${cS(m * 2)}` },
        { popis: 'Neznámé číslo je zbytek do tohoto součtu:', latex: `${cS(m * 2)} - ${cS(jina)} = ${cS(s[k])}` },
        { popis: `Zkouška: $\\frac{${cS(Math.min(s[k], jina))} + ${cS(Math.max(s[k], jina))}}{2} = ${cS(m)}$. Číslo ${xS(s[k])} navíc leží mezi sousedy, takže čísla zůstanou seřazená.` },
      ],
      zadaniTex: 'x',
      zaverTex: `x = ${cS(m * 2)} - ${cS(jina)} = ${cS(s[k])}`,
    };
    return priklad(id, u, `Čísla ${zapis.join(', ')} jsou seřazená od nejmenšího po největší. Jejich medián je ${xS(m)}. Jaké číslo je x?`, r, odpDes(s[k]), 'Medián sudého počtu čísel je průměr dvou prostředních. Jejich součet je proto medián krát 2.');
  }
};

const SITUACE_CH: [string, Charakteristika][] = [
  ['Firma má 9 zaměstnanců s platem kolem 35 000 Kč a ředitele s platem 250 000 Kč. Jaký údaj nejlépe popíše „obvyklý“ plat ve firmě?', 'median'],
  ['V obci stojí 30 rodinných domů za 4 až 6 milionů Kč a jedna luxusní vila za 60 milionů. Jaký údaj nejlépe popíše obvyklou cenu domu?', 'median'],
  ['Osm běžců doběhlo 60 m za 8 až 10 sekund, jeden upadl a doběhl za 40 sekund. Jaký údaj nejlépe popíše obvyklý čas?', 'median'],
  ['Obchod s obuví chce objednat nejvíc bot té velikosti, kterou zákazníci kupují nejčastěji. Jaký údaj potřebuje?', 'modus'],
  ['Třída vybírá barvu triček podle toho, kterou chce nejvíc žáků. Jaký údaj rozhodne?', 'modus'],
  ['Jídelna chce vědět, který druh polévky si strávníci objednávají nejčastěji. Jaký údaj potřebuje?', 'modus'],
  ['Pět kamarádů vybíralo na dárek 120, 150, 130, 140 a 160 Kč. Kolik by dal každý, kdyby se částka rozdělila rovným dílem?', 'prumer'],
  ['Žáci v testu získali 12 až 18 bodů, nikdo nevybočuje. Učitel chce jedno číslo, které zahrne body všech žáků.', 'prumer'],
  ['Teploty v poledne během týdne byly 18 až 22 °C. Jaký údaj použijeme jako průměrnou teplotu týdne?', 'prumer'],
];

const volbaCh: Gen = (rr, id, u) => {
  const [situace, ch] = rr.vyber(SITUACE_CH);
  const r = volbaChPostup(situace, ch);
  const moznosti = (['prumer', 'median', 'modus'] as Charakteristika[]).map((c) => velke(NAZVY_CH[c]));
  return priklad(id, u, `${situace} Vyber aritmetický průměr, medián, nebo modus.`, r, { typ: 'volba', moznosti, spravne: ['prumer', 'median', 'modus'].indexOf(ch) }, 'Odlehlé hodnoty (pár extrémně velkých nebo malých): medián. Nejčastější hodnota nebo data, která nejsou čísla: modus. Vyrovnaná čísla a rozdělení rovným dílem: průměr.');
};

interface SituaceV {
  otazka: string;
  dobra: string;
  proc: string;
  spatne: [string, string][];
}
const VZORKY: SituaceV[] = [
  {
    otazka: 'Škola má 600 žáků. Chceš zjistit, kolik hodin týdně žáci v průměru sportují. Koho se zeptáš?',
    dobra: '50 žáků vylosovaných ze seznamu celé školy',
    proc: 'Los dává každému žákovi stejnou šanci a vzorek je ze všech ročníků.',
    spatne: [
      ['hráčů školního fotbalového týmu', 'sportují víc než ostatní, průměr by vyšel moc vysoký.'],
      ['spolužáků ze své třídy', 'jsou jen z jednoho ročníku a často mají podobné zájmy jako ty.'],
      ['těch, kdo sami vyplní anketu na webu školy', 'odpoví hlavně ti, koho téma zajímá. Takový samovýběr je nespolehlivý.'],
    ],
  },
  {
    otazka: 'Chceš zjistit, jaká část obyvatel obce umí plavat. Koho se zeptáš?',
    dobra: 'náhodně vybraných 100 obyvatel z celé obce',
    proc: 'Vzorek je dost velký a nikoho předem nezvýhodňuje.',
    spatne: [
      ['lidí na koupališti', 'na koupaliště chodí hlavně ti, kdo plavat umějí. Vyšlo by skoro 100 %.'],
      ['svých sousedů z jedné ulice', 'je jich málo a nejsou vybraní náhodně z celé obce.'],
      ['prvních pěti lidí, které potkáš', 'pět lidí je moc malý vzorek, odhad by byl hodně nepřesný.'],
    ],
  },
  {
    otazka: 'Obec chce zjistit, kolik lidí chce nové dětské hřiště. Koho se zeptá?',
    dobra: 'náhodně vybraných domácností z celé obce',
    proc: 'Náhodný výběr zahrne rodiny s dětmi i bez nich v takovém poměru, jaký v obci je.',
    spatne: [
      ['rodičů na starém dětském hřišti', 'mají malé děti, a tak hřiště chtějí víc než ostatní.'],
      ['obyvatel domova pro seniory', 'jsou jen jedna věková skupina.'],
      ['jen členů zastupitelstva', 'je jich málo a nejsou vybraní náhodně.'],
    ],
  },
  {
    otazka: 'Chceš zjistit průměrnou výšku žáků 6. až 9. ročníku své školy. Koho změříš?',
    dobra: 'náhodně vybrané žáky ze všech ročníků 6 až 9',
    proc: 'Vzorek má mladší i starší žáky jako celá skupina.',
    spatne: [
      ['jen žáky 9. ročníku', 'jsou nejstarší a většinou vyšší, průměr by vyšel moc vysoký.'],
      ['hráče školního basketbalového týmu', 'basketbalisté bývají vyšší než ostatní.'],
      ['sebe a dva kamarády', 'tři žáci jsou moc malý vzorek.'],
    ],
  },
  {
    otazka: 'Pekárna chce ověřit, jestli rohlíky z celodenní výroby mají správnou hmotnost. Které rohlíky zváží?',
    dobra: 'náhodně vybrané rohlíky z celého dne výroby',
    proc: 'Zachytí rohlíky z ranní i odpolední výroby, každý má stejnou šanci být vybrán.',
    spatne: [
      ['jen první rohlík ráno', 'jeden rohlík je moc malý vzorek.'],
      ['rohlíky z posledního plechu večer', 'jsou jen z jedné doby výroby. Když se stroj během dne rozladí, nepozná se to.'],
      ['jen rohlíky, které vypadají největší', 'výběr podle vzhledu zkreslí výsledek nahoru.'],
    ],
  },
];

const vzorek: Gen = (rr, id, u) => {
  const v = rr.vyber(VZORKY);
  const moznosti = zamichej(rr, [v.dobra, ...v.spatne.map((s) => s[0])]);
  const r = vzorekPostup(v.otazka, v.dobra, v.proc, v.spatne);
  r.zaverTex = `\\text{${velke(v.dobra)}}`;
  return priklad(id, u, `${v.otazka} Vyber nejlepší vzorek.`, r, { typ: 'volba', moznosti: moznosti.map(velke), spravne: moznosti.indexOf(v.dobra) }, 'Dobrý vzorek se co nejvíc podobá celé skupině: je vybraný náhodně z celé skupiny a není moc malý.');
};

const ODHADY: { veta: (n: number, k: number, N: number) => string; co: string; j: string }[] = [
  { veta: (n, k, N) => `Z ${n} náhodně vybraných žáků školy jich do školy jezdí autobusem ${k}. Škola má ${N} žáků. Kolik žáků školy jezdí autobusem přibližně?`, co: 'autobusem', j: 'žáků' },
  { veta: (n, k, N) => `V náhodném vzorku ${n} obyvatel města mělo psa ${k} lidí. Ve městě žije ${xS(N)} obyvatel. Kolik obyvatel má psa přibližně?`, co: 's psem', j: 'obyvatel' },
  { veta: (n, k, N) => `Pekárna zvážila ${n} náhodně vybraných rohlíků a ${k} z nich bylo lehčích, než mají být. Za den upeče ${xS(N)} rohlíků. Kolik lehčích rohlíků upeče za den přibližně?`, co: 'lehčích', j: 'rohlíků' },
];

const odhad: Gen = (rr, id, u) => {
  for (;;) {
    const v = rr.vyber(ODHADY);
    const n = rr.vyber([20, 25, 40, 50, 80, 100, 200]);
    const k = rr.cislo(2, Math.floor(n * 0.6));
    const N = rr.vyber([300, 400, 500, 600, 800, 1000, 1200, 2000, 5000, 12000]);
    if (N <= n * 2 || !Number.isInteger((k * N) / n)) continue;
    const r = odhadPostup(n, k, N, v.co);
    return priklad(id, u, v.veta(n, k, N), r, odpCislo(r.odhad), 'Zjisti, jaká část vzorku má danou vlastnost (zlomek). Stejnou část vezmi z celého souboru.', undefined, v.j);
  }
};

// ---------------------------------------------------------------------------

export const TYPY: Record<Uroven, [string, Gen][]> = {
  1: [
    ['modus', modus],
    ['modusSlova', modusSlova],
    ['medianLichy', medianLichy],
    ['rozpeti', rozpetiG],
  ],
  2: [
    ['medianSudy', medianSudy],
    ['porovnani', porovnani],
    ['vliv', vliv],
    ['odlehlaUrci', odlehlaUrci],
  ],
  3: [
    ['medianTabulka', medianTabulka],
    ['odlehlaPrumer', odlehlaPrumer],
    ['chybejiciMedian', chybejiciMedian],
    ['volbaCh', volbaCh],
    ['vzorek', vzorek],
    ['odhad', odhad],
  ],
};

/** Příklad dané úrovně podle semínka; typ vynutí druh příkladu (kontrolní test). */
export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729 + 42);
  const typy = TYPY[uroven];
  const t = volby.typ ? typy.find(([n]) => n === volby.typ) : typy[Math.floor(rr.dalsi() * typy.length)];
  if (!t) throw new Error(`generator-median: neznámý typ ${volby.typ} na úrovni ${uroven}`);
  return t[1](rr, `median-${uroven}-${t[0]}-${seed}`, uroven);
}
