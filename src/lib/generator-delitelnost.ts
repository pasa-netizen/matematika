// Generátor příkladů k tématu 2.01: dělitelnost, násobky, dělitelé, znaky dělitelnosti,
// prvočísla, rozklad na prvočinitele. Úrovně podle metodické podpory RVP ZV (MAT-MAT-001-ZV9-002,
// „Určí dělitele a násobky přirozených čísel“), rozdělené od jednoduchého ke složitějšímu:
//   1 = Na začátku – násobky, je/není násobek či dělitel (malá násobilka), dělitelé malých čísel,
//       znaky dělitelnosti 2, 5 a 10
//   2 = Na cestě   – znaky dělitelnosti 3, 4, 6 a 9, všichni dělitelé čísla do 100, prvočíslo
//       nebo složené číslo, rozklad malých čísel
//   3 = Splněno    – rozklad na prvočinitele, doplnění číslice podle znaku dělitelnosti, znaky 8 a 25,
//       slovní úlohy z reálného světa

import {
  cTex,
  delitele,
  delitelePostup,
  jePrvocislo,
  nasobekPostup,
  nasobky,
  nasobkyPostup,
  prvocisloPostup,
  rozklad,
  rozkladPostup,
  znakPostup,
  ZNAK_TEXT,
  type DelitelSeZnakem,
  type ReseniDel,
} from './delitelnost.ts';
import type { Krok } from './zlomky.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Závěr postupu u otázky ano/ne: „Ano, …“ nebo „Ne, …“. */
const anoNe = (ano: boolean, zaver: string) => `\\text{${ano ? 'Ano' : 'Ne'}, } ${zaver}`;

function sOdpovediAnoNe(r: ReseniDel, ano: boolean): ReseniDel {
  return { ...r, zaverTex: anoNe(ano, r.zaverTex) };
}

/** Číslo s daným počtem číslic, které (ne)je dělitelné d. */
function cisloDelitelne(r: Rng, d: number, ano: boolean, min: number, max: number): number {
  for (let i = 0; i < 200; i++) {
    const n = r.cislo(min, max);
    if ((n % d === 0) === ano) return n;
  }
  return ano ? d * Math.ceil(min / d) : d * Math.ceil(min / d) + 1;
}

// ---------------------------------------------------------------------------
// Úroveň 1

function nasobkyP(r: Rng, id: string): Priklad {
  const n = r.cislo(2, 15);
  const k = r.cislo(4, 6);
  const res = nasobkyPostup(n, k);
  const H = nasobky(n, k);
  return {
    id,
    uroven: 1,
    pokyn: k <= 4 ? `Napiš první ${k} násobky čísla ${n}.` : `Napiš prvních ${k} násobků čísla ${n}.`,
    zadaniTex: `\\text{násobky čísla } ${n} \\text{ (${k})}`,
    zobrazeniTex: `${n}, \\; ?, \\; ?, \\; \\ldots`,
    odpoved: { typ: 'seznam', hodnoty: H },
    reseni: [{ reseni: { ...res, zaverTex: `\\text{${k <= 4 ? `první ${k} násobky` : `prvních ${k} násobků`} čísla } ${n}\\text{: } ${H.join(', ')}` } }],
    napoveda: `Násob číslo ${n} postupně čísly 1, 2, 3, … Nebo k ${n} pořád přičítej ${n}. Prvním násobkem je samo číslo ${n}.`,
  };
}

function nasobekNeboDelitel(r: Rng, id: string): Priklad {
  const n = r.cislo(3, 12);
  const ano = r.dalsi() < 0.5;
  let m: number;
  if (ano) m = n * r.cislo(3, 12);
  else {
    do m = r.cislo(2 * n, 12 * n);
    while (m % n === 0);
  }
  const otazka = r.dalsi() < 0.5 ? 'nasobek' : 'delitel';
  const res = nasobekPostup(m, n, otazka);
  return {
    id,
    uroven: 1,
    pokyn: otazka === 'nasobek' ? `Je číslo ${m} násobkem čísla ${n}?` : `Je číslo ${n} dělitelem čísla ${m}?`,
    zadaniTex: res.zadaniTex + (otazka === 'nasobek' ? '\\text{ (násobek)}' : '\\text{ (dělitel)}'),
    zobrazeniTex: `${m} : ${n} \\;\\rightarrow\\; \\text{beze zbytku?}`,
    odpoved: { typ: 'anoNe', ano },
    reseni: [{ reseni: sOdpovediAnoNe(res, ano) }],
    napoveda: `Vyděl ${m} : ${n}. Když vyjde beze zbytku, odpověď je ano. Pomůže malá násobilka čísla ${n}.`,
  };
}

function delitelePriklad(r: Rng, id: string, uroven: Uroven, min: number, max: number): Priklad {
  let n = min;
  for (let i = 0; i < 100; i++) {
    n = r.cislo(min, max);
    // většinou čísla s více děliteli, občas prvočíslo
    if (delitele(n).length >= 4 || r.dalsi() < 0.1) break;
  }
  const res = delitelePostup(n);
  return {
    id,
    uroven,
    pokyn: `Napiš všechny dělitele čísla ${n}.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `\\text{dělitelé čísla } ${n}\\text{: } \\;?`,
    odpoved: { typ: 'seznam', hodnoty: delitele(n) },
    reseni: [{ reseni: res }],
    napoveda: `Hledej dělitele ve dvojicích: ${n} = 1 · ${n}, ${n} = 2 · …? Zkoušej dělit 1, 2, 3, … Jakmile se dvojice začnou opakovat, máš všechny. Nezapomeň na 1 a na ${n}.`,
  };
}

function znakPriklad(r: Rng, id: string, uroven: Uroven, mozne: DelitelSeZnakem[], min: number, max: number): Priklad {
  const d = r.vyber(mozne);
  const ano = r.dalsi() < 0.5;
  let n = cisloDelitelne(r, d, ano, min, max);
  // u 3 a 9 občas „chyták“: číslo dělitelné 3, ale ne 9
  if (d === 9 && !ano && r.dalsi() < 0.5) {
    for (let i = 0; i < 100 && !(n % 3 === 0 && n % 9 !== 0); i++) n = cisloDelitelne(r, 9, false, min, max);
  }
  const res = znakPostup(n, d);
  return {
    id,
    uroven,
    pokyn: `Je toto číslo dělitelné ${d}? Rozhodni podle znaku dělitelnosti.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${cTex(n)}`,
    odpoved: { typ: 'anoNe', ano: n % d === 0 },
    reseni: [{ reseni: sOdpovediAnoNe(res, n % d === 0) }],
    napoveda: ZNAK_TEXT[d],
  };
}

// ---------------------------------------------------------------------------
// Úroveň 2

const LICHA_SLOZENA = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];

function prvocisloP(r: Rng, id: string): Priklad {
  const ano = r.dalsi() < 0.5;
  let n: number;
  if (ano) n = r.vyber(Array.from({ length: 90 }, (_, i) => i + 11).filter(jePrvocislo));
  else if (r.dalsi() < 0.75) n = r.vyber(LICHA_SLOZENA);
  else {
    do n = r.cislo(10, 100);
    while (jePrvocislo(n));
  }
  const res = prvocisloPostup(n);
  return {
    id,
    uroven: 2,
    pokyn: 'Je toto číslo prvočíslo?',
    zadaniTex: `${n} \\text{ (prvočíslo?)}`,
    zobrazeniTex: `${n}`,
    odpoved: { typ: 'anoNe', ano },
    reseni: [{ reseni: sOdpovediAnoNe(res, ano) }],
    napoveda: 'Prvočíslo má jen dva dělitele: 1 a samo sebe. Zkus, jestli číslo nejde dělit 2, 3, 5 nebo 7 (pomohou znaky dělitelnosti).',
  };
}

/** Náhodné složené číslo jako součin prvočísel. */
function soucinPrvocisel(r: Rng, kolik: [number, number], max: number): number {
  const PRVO = [2, 2, 2, 3, 3, 3, 5, 5, 7, 7, 11, 13];
  for (let i = 0; i < 200; i++) {
    const k = r.cislo(kolik[0], kolik[1]);
    let n = 1;
    for (let j = 0; j < k; j++) n *= r.vyber(PRVO);
    if (n <= max && n >= 12 && !jePrvocislo(n)) return n;
  }
  return 60;
}

function rozkladP(r: Rng, id: string, uroven: Uroven): Priklad {
  const n = uroven === 2 ? soucinPrvocisel(r, [2, 3], 60) : soucinPrvocisel(r, [3, 5], 600);
  const res = rozkladPostup(n);
  return {
    id,
    uroven,
    pokyn: 'Rozlož číslo na součin prvočísel (na prvočinitele).',
    zadaniTex: `${n} = \\;?`,
    zobrazeniTex: `${n} = \\;?`,
    odpoved: { typ: 'rozklad', cislo: n, cinitele: rozklad(n) },
    reseni: [{ reseni: res }],
    napoveda: 'Děl číslo nejmenším prvočíslem, kterým to jde (2, 3, 5, 7, …), a s podílem pokračuj, dokud nedostaneš prvočíslo. Odpověď napiš jako součin, třeba 2*2*3.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3: doplnění číslice

function doplnCifru(r: Rng, id: string): Priklad {
  for (let i = 0; i < 300; i++) {
    const d = r.vyber([3, 9, 4, 6] as const);
    const delka = r.cislo(3, 4);
    const cif = Array.from({ length: delka }, (_, k) => (k === 0 ? r.cislo(1, 9) : r.cislo(0, 9)));
    // kde je rámeček: u 4 v posledním dvojčíslí, u 6 na konci, jinak kdekoli kromě první číslice
    const pozice = d === 4 ? delka - r.cislo(1, 2) : d === 6 ? delka - 1 : r.cislo(1, delka - 1);
    const sDigit = (x: number) => Number(cif.map((c, k) => (k === pozice ? x : c)).join(''));
    const moznosti = Array.from({ length: 10 }, (_, x) => x).filter((x) => sDigit(x) % d === 0);
    if (!moznosti.length || moznosti.length > 4) continue;
    const zobraz = cif.map((c, k) => (k === pozice ? '\\square' : String(c))).join('');
    const kroky: Krok[] = [];
    const radky: string[] = [];
    if (d === 3 || d === 9) {
      const zname = cif.filter((_, k) => k !== pozice);
      const s = zname.reduce((a, b) => a + b, 0);
      kroky.push({
        popis: `${ZNAK_TEXT[d]} Sečteme známé číslice: ${zname.join(' + ')} = ${s}. Do rámečku patří číslice, se kterou bude ciferný součet násobkem ${d}.`,
        latex: `${zname.join(' + ')} = ${s}`,
      });
      for (const x of moznosti) radky.push(`${s} + ${x} = ${s + x} = ${d} \\cdot ${(s + x) / d}`);
    } else if (d === 4) {
      kroky.push({
        popis: `${ZNAK_TEXT[4]} Zkusíme za rámeček dosadit číslice 0 až 9 a necháme ty, se kterými je poslední dvojčíslí dělitelné 4.`,
      });
      for (const x of moznosti) {
        const dv = sDigit(x) % 100;
        radky.push(`${dv} = 4 \\cdot ${dv / 4}`);
      }
    } else {
      const zname = cif.filter((_, k) => k !== pozice);
      const s = zname.reduce((a, b) => a + b, 0);
      kroky.push({
        popis: `${ZNAK_TEXT[6]} Rámeček je na konci, takže tam musí být sudá číslice (0, 2, 4, 6, 8). Zároveň musí být ciferný součet dělitelný 3. Známé číslice dají ${zname.join(' + ')} = ${s}.`,
        latex: `${zname.join(' + ')} = ${s}`,
      });
      const soucet3 = Array.from({ length: 10 }, (_, x) => x).filter((x) => (s + x) % 3 === 0);
      kroky.push({
        popis: `Ciferný součet je dělitelný 3 pro číslice ${soucet3.join(', ')}. Číslice v rámečku musí být navíc sudá, proto z nich necháme jen sudé.`,
      });
      for (const x of moznosti) radky.push(`${s} + ${x} = ${s + x} = 3 \\cdot ${(s + x) / 3}`);
    }
    kroky.push({
      popis: moznosti.length === 1 ? 'Vyhovuje jediná číslice:' : `Vyhovují ${moznosti.length} číslice:`,
      latex: `\\begin{array}{l} ${radky.join(' \\\\ ')} \\end{array}`,
    });
    kroky.push({
      popis: `Zkouška: ${moznosti.map((x) => `${sDigit(x)} : ${d} = ${sDigit(x) / d}`).join(', ')}.`,
    });
    return {
      id,
      uroven: 3,
      pokyn: `Které číslice můžeš napsat do rámečku, aby bylo číslo dělitelné ${d}? Napiš všechny.`,
      zadaniTex: `${zobraz} \\text{ (dělitelné ${d})}`,
      zobrazeniTex: zobraz,
      odpoved: { typ: 'seznam', hodnoty: moznosti },
      reseni: [{ reseni: { zadaniTex: zobraz, kroky, zaverTex: `\\text{do rámečku můžeš napsat: } ${moznosti.join(', ')}` } }],
      napoveda: ZNAK_TEXT[d] + ' Zkus do rámečku dosadit číslice 0 až 9.',
    };
  }
  return rozkladP(r, id, 3);
}

// ---------------------------------------------------------------------------
// Úroveň 3: slovní úlohy

type Sablona = (r: Rng, id: string) => Priklad;

const SLOVNI: Sablona[] = [
  // skupiny / řady: dělitelé bez 1 a n
  (r, id) => {
    const n = r.vyber([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 48]);
    const kontext = r.vyber([
      {
        text: `Třída má ${n} žáků. Paní učitelka je chce rozdělit do skupin se stejným počtem žáků tak, aby nikdo nezbyl. Skupiny mají být aspoň dvě a v každé mají být aspoň 2 žáci. Kolik žáků může být v jedné skupině? Napiš všechny možnosti.`,
        jednotka: 'žáků',
        uvaha: `Počet žáků ve skupině musí dělit ${n} beze zbytku. Hledáme tedy dělitele čísla ${n}.`,
        vyrad: `Dělitel 1 by znamenal skupiny po jednom žákovi a dělitel ${n} jedinou velkou skupinu. Obojí zadání vylučuje.`,
        zaver: 've skupině může být',
      },
      {
        text: `Zahradník chce vysadit ${n} stromků do řad tak, aby v každé řadě bylo stejně stromků a žádný nezbyl. Řady mají být aspoň dvě a v každé aspoň 2 stromky. Kolik stromků může být v jedné řadě? Napiš všechny možnosti.`,
        jednotka: 'stromků',
        uvaha: `Počet stromků v řadě musí dělit ${n} beze zbytku. Hledáme tedy dělitele čísla ${n}.`,
        vyrad: `Dělitel 1 by znamenal řady po jednom stromku a dělitel ${n} jedinou řadu. Obojí zadání vylučuje.`,
        zaver: 'v řadě může být',
      },
    ]);
    const H = delitele(n).filter((x) => x !== 1 && x !== n);
    return {
      id,
      uroven: 3,
      slovni: kontext.text,
      zadaniTex: `\\text{dělitelé čísla } ${n} \\text{ (slovní)}`,
      odpoved: { typ: 'seznam', hodnoty: H },
      jednotka: kontext.jednotka,
      reseni: [
        { nadpis: kontext.uvaha, reseni: delitelePostup(n) },
        {
          nadpis: 'Vyřadíme možnosti, které zadání nepovoluje.',
          reseni: { zadaniTex: '', kroky: [{ popis: kontext.vyrad }], zaverTex: `\\text{${kontext.zaver}: } ${H.join(', ')}` },
        },
      ],
      napoveda: `Počet v jedné skupině musí být dělitelem čísla ${n}. Najdi všechny dělitele a vyřaď 1 a ${n}.`,
    };
  },
  // přestupný rok
  (r, id) => {
    const rok = r.cislo(2027, 2099);
    const ano = rok % 4 === 0;
    const res = znakPostup(rok, 4);
    return {
      id,
      uroven: 3,
      slovni: `Přestupný rok má 366 dní (únor má 29 dní). V letech 2001 až 2099 je přestupný každý rok, jehož letopočet je dělitelný 4. Bude rok ${rok} přestupný?`,
      zadaniTex: `${rok} \\text{ (přestupný?)}`,
      odpoved: { typ: 'anoNe', ano },
      reseni: [{ nadpis: `Stačí zjistit, jestli je ${rok} dělitelné 4.`, reseni: sOdpovediAnoNe(res, ano) }],
      napoveda: ZNAK_TEXT[4],
    };
  },
  // balení beze zbytku
  (r, id) => {
    const k = r.vyber([
      { d: 6, co: 'vajec', kam: 'plat po 6 kusech', zadne: 'žádné vejce nezbylo' },
      { d: 10, co: 'vajec', kam: 'plat po 10 kusech', zadne: 'žádné vejce nezbylo' },
      { d: 4, co: 'jogurtů', kam: 'balení po 4 kusech', zadne: 'žádný jogurt nezbyl' },
      { d: 3, co: 'rohlíků', kam: 'sáčků po 3 kusech', zadne: 'žádný rohlík nezbyl' },
      { d: 9, co: 'pastelek', kam: 'krabiček po 9 kusech', zadne: 'žádná pastelka nezbyla' },
      { d: 5, co: 'tužek', kam: 'balíčků po 5 kusech', zadne: 'žádná tužka nezbyla' },
    ] as const);
    const ano = r.dalsi() < 0.5;
    const n = cisloDelitelne(r, k.d, ano, 120, 2000);
    const res = znakPostup(n, k.d);
    return {
      id,
      uroven: 3,
      slovni: `Ve skladu mají ${n} ${k.co}. Chtějí je všechny rozdělit do ${k.kam} tak, aby ${k.zadne}. Půjde to?`,
      zadaniTex: `${n} \\text{ a } ${k.d} \\text{ (balení)}`,
      odpoved: { typ: 'anoNe', ano },
      reseni: [{ nadpis: `Půjde to, jen když je ${n} dělitelné ${k.d}.`, reseni: sOdpovediAnoNe(res, ano) }],
      napoveda: ZNAK_TEXT[k.d],
    };
  },
  // mince
  (r, id) => {
    const k = r.vyber([
      { d: 2, mince: 'dvoukorunami' },
      { d: 5, mince: 'pětikorunami' },
      { d: 10, mince: 'desetikorunami' },
    ] as const);
    const ano = r.dalsi() < 0.5;
    const n = cisloDelitelne(r, k.d, ano, 31, 999);
    const res = znakPostup(n, k.d);
    return {
      id,
      uroven: 3,
      slovni: `Dá se zaplatit přesně ${n} Kč jen ${k.mince}, bez vracení?`,
      zadaniTex: `${n} \\text{ a } ${k.d} \\text{ (mince)}`,
      odpoved: { typ: 'anoNe', ano },
      reseni: [{ nadpis: `Jde to, jen když je ${n} dělitelné ${k.d}.`, reseni: sOdpovediAnoNe(res, ano) }],
      napoveda: ZNAK_TEXT[k.d],
    };
  },
  // obdélník z kartiček: složené číslo
  (r, id) => {
    const ano = r.dalsi() < 0.5;
    let n: number;
    do n = r.cislo(11, 60);
    while (jePrvocislo(n) === ano || (ano && n % 2 === 0 && r.dalsi() < 0.6));
    const res = prvocisloPostup(n);
    return {
      id,
      uroven: 3,
      slovni: `Ema má ${n} stejných čtvercových kartiček. Chce z nich složit obdélník: použít všechny kartičky a nenechat díry. Jde to i jinak než jednou dlouhou řadou?`,
      zadaniTex: `${n} \\text{ (obdélník)}`,
      odpoved: { typ: 'anoNe', ano },
      reseni: [
        {
          nadpis: `Obdélník z ${n} kartiček má několik řad se stejným počtem kartiček, takže počet řad je dělitel čísla ${n}. Jinak než jednou řadou to jde, jen když ${n} není prvočíslo.`,
          reseni: sOdpovediAnoNe(res, ano),
        },
      ],
      napoveda: `Jde to, když má ${n} ještě jiného dělitele než 1 a ${n}. Je ${n} prvočíslo?`,
    };
  },
];

function slovni(r: Rng, id: string): Priklad {
  return r.vyber(SLOVNI)(r, id);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'nasobky' | 'nasobek' | 'delitele' | 'znak' | 'prvocislo' | 'rozklad' | 'doplnCifru' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
  /** u úrovně 3: jen slovní úlohy (true), jen výpočty (false) */
  slovni?: boolean;
}

type Gen = (r: Rng, id: string) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: {
    nasobky: nasobkyP,
    nasobek: nasobekNeboDelitel,
    delitele: (r, id) => delitelePriklad(r, id, 1, 6, 40),
    znak: (r, id) => znakPriklad(r, id, 1, [2, 5, 10], 100, 9999),
  },
  2: {
    znak: (r, id) => znakPriklad(r, id, 2, [3, 4, 6, 9], 100, 9999),
    delitele: (r, id) => delitelePriklad(r, id, 2, 40, 100),
    prvocislo: prvocisloP,
    rozklad: (r, id) => rozkladP(r, id, 2),
  },
  3: {
    rozklad: (r, id) => rozkladP(r, id, 3),
    doplnCifru,
    znak: (r, id) => znakPriklad(r, id, 3, [8, 25, 6, 9], 1000, 99999),
    slovni,
  },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['nasobky', 0.2], ['nasobek', 0.3], ['delitele', 0.2], ['znak', 0.3]],
  2: [['znak', 0.4], ['delitele', 0.2], ['prvocislo', 0.25], ['rozklad', 0.15]],
  3: [['rozklad', 0.3], ['doplnCifru', 0.2], ['znak', 0.1], ['slovni', 0.4]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `d${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ && uroven === 3 && volby.slovni !== undefined) typ = volby.slovni ? 'slovni' : t < 0.6 ? 'rozklad' : 'doplnCifru';
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (t < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r, id);
}

