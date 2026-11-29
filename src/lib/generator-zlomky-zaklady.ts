// Generátor příkladů k tématu 2.05: rozšiřování, krácení, základní tvar a porovnávání zlomků.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-001):
//   1 = Na začátku – rozšíření daným číslem, krácení jedním krokem, doplnění, porovnání
//       zlomků se stejným jmenovatelem nebo čitatelem
//   2 = Na cestě   – základní tvar při větším NSD, doplnění přes krácení, porovnání
//       zlomků s různými jmenovateli, nepravé zlomky a celá čísla
//   3 = Splněno    – slovní úlohy z reálného života (část celku, porovnání, část z množství)

import { nsd, nsn, zl, zkrat, tex, type Zlomek } from './zlomky.ts';
import { rozsirPostup, zkratPostup, doplnPostup, porovnejPostup, texDoplneni, texF, type Doplneni } from './zlomky-zaklady.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Náhodný pravý zlomek v základním tvaru se jmenovatelem z rozsahu. */
function zakladni(r: Rng, jMin: number, jMax: number): Zlomek {
  for (let i = 0; i < 100; i++) {
    const j = r.cislo(jMin, jMax);
    const c = r.cislo(1, j - 1);
    if (nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, 2);
}

// ---------------------------------------------------------------------------
// Jednotlivé typy příkladů

function rozsir(r: Rng, id: string, uroven: Uroven): Priklad {
  const z = zakladni(r, 2, 9);
  const k = r.cislo(2, 6);
  const res = rozsirPostup(z, k);
  return {
    id,
    uroven,
    pokyn: `Rozšiř zlomek číslem ${k}.`,
    zadaniTex: texF(z),
    odpoved: { typ: 'tvar', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda: `Vynásob číslem ${k} čitatele i jmenovatele.`,
  };
}

function zkrat1(r: Rng, id: string): Priklad {
  const z = zakladni(r, 2, 9);
  const d = r.vyber([2, 2, 3, 3, 5, 10]);
  return zkratPriklad(id, 1, zl(z.c * d, z.j * d), 'Najdi číslo, kterým jde vydělit čitatele i jmenovatele. Zkus 2, 3, 5 nebo 10.');
}

function zkrat2(r: Rng, id: string): Priklad {
  for (let i = 0; i < 100; i++) {
    const nepravy = r.dalsi() < 0.25;
    const j = r.cislo(2, 12);
    const c = nepravy ? r.cislo(j + 1, 2 * j - 1) : r.cislo(1, j - 1);
    if (nsd(c, j) !== 1) continue;
    const d = r.vyber([4, 6, 8, 9, 12, 14, 15, 16, 18, 20, 24]);
    if (c * d > 200 || j * d > 200) continue;
    return zkratPriklad(
      id,
      2,
      zl(c * d, j * d),
      'Krať postupně: nejdřív třeba dvěma, třemi nebo pěti, a pokračuj, dokud to jde. Nebo najdi rovnou největšího společného dělitele.',
    );
  }
  return zkratPriklad(id, 2, zl(36, 48), 'Krať postupně, dokud to jde.');
}

function zkratPriklad(id: string, uroven: Uroven, z: Zlomek, napoveda: string): Priklad {
  const res = zkratPostup(z);
  return {
    id,
    uroven,
    pokyn: 'Zkrať zlomek na základní tvar.',
    zadaniTex: texF(z),
    odpoved: { typ: 'zlomek', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

function doplnPriklad(id: string, uroven: Uroven, d: Doplneni, napoveda: string): Priklad | null {
  const res = doplnPostup(d);
  if (!res) return null;
  return {
    id,
    uroven,
    pokyn: 'Doplň chybějící číslo tak, aby se zlomky rovnaly.',
    zadaniTex: texDoplneni(d),
    zobrazeniTex: texDoplneni(d, '\\square'),
    odpoved: { typ: 'cislo', hodnota: res.hledane },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

function dopln1(r: Rng, id: string): Priklad {
  const z = zakladni(r, 2, 9);
  const k = r.cislo(2, 6);
  const kde = r.dalsi() < 0.7 ? 'jmenovatel' : 'citatel';
  const d: Doplneni = { zlomek: z, zname: { kde, hodnota: kde === 'jmenovatel' ? z.j * k : z.c * k } };
  return doplnPriklad(
    id,
    1,
    d,
    kde === 'jmenovatel'
      ? 'Zjisti, kolikrát se zvětšil jmenovatel. Stejně tolikrát se musí zvětšit i čitatel.'
      : 'Zjisti, kolikrát se zvětšil čitatel. Stejně tolikrát se musí zvětšit i jmenovatel.',
  )!;
}

function dopln2(r: Rng, id: string): Priklad {
  for (let i = 0; i < 100; i++) {
    const z = zakladni(r, 2, 7);
    const m = r.cislo(2, 4);
    const k = r.cislo(2, 6);
    if (k % m === 0 || m % k === 0) continue;
    // známý zlomek je rozšířený m-krát, cíl má jmenovatele j·k, který není násobkem j·m
    const d: Doplneni = { zlomek: zl(z.c * m, z.j * m), zname: { kde: 'jmenovatel', hodnota: z.j * k } };
    const p = doplnPriklad(id, 2, d, 'Pravý jmenovatel není násobkem levého. Levý zlomek nejdřív zkrať na základní tvar.');
    if (p) return p;
  }
  return doplnPriklad(id, 2, { zlomek: zl(6, 8), zname: { kde: 'jmenovatel', hodnota: 12 } }, 'Nejdřív zkrať.')!;
}

function porovnejPriklad(id: string, uroven: Uroven, a: Zlomek, b: Zlomek, napoveda: string): Priklad {
  const res = porovnejPostup(a, b);
  return {
    id,
    uroven,
    pokyn: 'Porovnej. Vyber správný znak.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${tex(a)} \\;\\square\\; ${tex(b)}`,
    odpoved: { typ: 'porovnani', znak: res.znak },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

function porovnej1(r: Rng, id: string): Priklad {
  if (r.dalsi() < 0.5) {
    const j = r.cislo(3, 12);
    const c1 = r.cislo(1, j - 1);
    let c2 = r.cislo(1, j - 1);
    if (c2 === c1) c2 = c1 === 1 ? 2 : c1 - 1;
    return porovnejPriklad(id, 1, zl(c1, j), zl(c2, j), 'Jmenovatelé jsou stejní, dílky jsou stejně velké. Kde je dílků víc?');
  }
  const c = r.cislo(1, 5);
  const j1 = r.cislo(c + 1, 12);
  let j2 = r.cislo(c + 1, 12);
  if (j2 === j1) j2 = j1 === 12 ? 11 : j1 + 1;
  return porovnejPriklad(
    id,
    1,
    zl(c, j1),
    zl(c, j2),
    'Čitatelé jsou stejní, počet dílků je stejný. Které dílky jsou větší: když celek rozdělíš na méně částí, nebo na více?',
  );
}

function porovnej2(r: Rng, id: string): Priklad {
  const typ = r.dalsi();
  if (typ < 0.15) {
    // stejná hodnota, jinak zapsaná
    const z = zakladni(r, 2, 6);
    const m1 = r.cislo(1, 3);
    let m2 = r.cislo(2, 4);
    if (m2 === m1) m2++;
    return porovnejPriklad(id, 2, zl(z.c * m1, z.j * m1), zl(z.c * m2, z.j * m2), 'Zkus oba zlomky zkrátit, nebo je převeď na společného jmenovatele.');
  }
  if (typ < 0.35) {
    // nepravý zlomek nebo celé číslo
    for (let i = 0; i < 50; i++) {
      const j1 = r.cislo(2, 6);
      const j2 = r.cislo(2, 6);
      const a = zl(r.cislo(j1 + 1, 3 * j1 - 1), j1);
      const b = r.dalsi() < 0.3 ? zl(r.cislo(1, 3)) : zl(r.cislo(j2 + 1, 3 * j2 - 1), j2);
      if (nsd(a.c, a.j) !== 1 || (b.j !== 1 && nsd(b.c, b.j) !== 1)) continue;
      if (a.c * b.j === b.c * a.j || a.j === b.j) continue;
      const [x, y] = r.dalsi() < 0.5 ? [a, b] : [b, a];
      return porovnejPriklad(id, 2, x, y, 'Převeď obě čísla na společného jmenovatele. Celé číslo zapiš jako zlomek.');
    }
  }
  for (let i = 0; i < 100; i++) {
    const a = zakladni(r, 2, 12);
    const b = zakladni(r, 2, 12);
    if (a.j === b.j || a.c === b.c || nsn(a.j, b.j) > 60) continue;
    if (a.c * b.j === b.c * a.j) continue;
    return porovnejPriklad(id, 2, a, b, `Převeď zlomky na společného jmenovatele, nejlépe NSN(${a.j}, ${b.j}).`);
  }
  return porovnejPriklad(id, 2, zl(3, 4), zl(5, 7), 'Převeď zlomky na společného jmenovatele.');
}

// ---------------------------------------------------------------------------
// Úroveň 3: slovní úlohy

const fmt = (z: Zlomek) => `$${tex(z)}$`;

/** „Jakou část tvoří …?“ – zlomek z části a celku, pak krácení. */
function castCelku(r: Rng, id: string): Priklad {
  const sablony: (() => { text: string; cast: number; celek: number; popisCelku: string; jednotka?: string })[] = [
    () => {
      const n = r.cislo(20, 32);
      const k = r.cislo(6, n - 6);
      return {
        text: `Ve třídě je ${n} žáků a ${k} z nich jsou dívky. Jakou část třídy tvoří dívky?`,
        cast: k,
        celek: n,
        popisCelku: `Celek je ${n} žáků, dívek je ${k}.`,
        jednotka: 'třídy',
      };
    },
    () => {
      const m = r.vyber([5, 10, 12, 15, 20, 24, 25, 30, 35, 36, 40, 45, 48, 50, 55]);
      return {
        text: `Hodina má 60 minut. Jakou částí hodiny je ${m} minut?`,
        cast: m,
        celek: 60,
        popisCelku: `Celek je 60 minut, část je ${m} minut.`,
        jednotka: 'hodiny',
      };
    },
    () => {
      const g = r.vyber([100, 125, 200, 250, 300, 375, 400, 500, 600, 625, 750, 800, 875]);
      return {
        text: `Kilogram má 1000 gramů. Jakou částí kilogramu je ${g} g?`,
        cast: g,
        celek: 1000,
        popisCelku: `Celek je 1000 g, část je ${g} g.`,
        jednotka: 'kg',
      };
    },
    () => {
      const cm = r.vyber([5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 75, 80, 90]);
      return {
        text: `Metr má 100 centimetrů. Jakou částí metru je ${cm} cm?`,
        cast: cm,
        celek: 100,
        popisCelku: `Celek je 100 cm, část je ${cm} cm.`,
        jednotka: 'm',
      };
    },
    () => {
      const n = r.vyber([12, 16, 18, 20, 24, 30, 36]);
      const k = r.cislo(2, n - 2);
      return {
        text: `V sáčku je ${n} bonbonů a ${k} z nich je jahodových. Jakou část všech bonbonů tvoří jahodové?`,
        cast: k,
        celek: n,
        popisCelku: `Celek je ${n} bonbonů, jahodových je ${k}.`,
      };
    },
    () => {
      const h = r.vyber([2, 3, 4, 6, 8, 9, 10, 12, 16, 18]);
      return {
        text: `Den má 24 hodin. Ve škole stráví Ondra ${h} hodin denně. Jakou část dne to je?`,
        cast: h,
        celek: 24,
        popisCelku: `Celek je 24 hodin, část je ${h} hodin.`,
        jednotka: 'dne',
      };
    },
  ];
  for (let i = 0; i < 50; i++) {
    const s = r.vyber(sablony)();
    if (nsd(s.cast, s.celek) === 1) continue;
    const z = zl(s.cast, s.celek);
    const res = zkratPostup(z);
    return {
      id,
      uroven: 3,
      slovni: `${s.text} Výsledek zapiš zlomkem v základním tvaru.`,
      zadaniTex: texF(z),
      odpoved: { typ: 'zlomek', hodnota: res.vysledek },
      reseni: [
        {
          nadpis: `${s.popisCelku} Část zapíšeme zlomkem: čitatel je část, jmenovatel je celek.`,
          reseni: res,
        },
      ],
      jednotka: s.jednotka,
      napoveda: 'Do čitatele napiš část, do jmenovatele celek. Pak zlomek zkrať na základní tvar.',
    };
  }
  return castCelku(rng(1), id);
}

/** „Kolik je 3/8 z 24?“ – zlomek jako část množství. */
function castMnozstvi(r: Rng, id: string): Priklad {
  const sablony = [
    (z: Zlomek, n: number) => ({ text: `Čokoláda má ${n} kostiček. Kolik kostiček je ${fmt(z)} čokolády?`, jednotka: 'kostiček', co: 'kostiček' }),
    (z: Zlomek, n: number) => ({ text: `Třída má ${n} žáků. Na kroužek robotiky chodí ${fmt(z)} třídy. Kolik žáků chodí na robotiku?`, jednotka: 'žáků', co: 'žáků' }),
    (z: Zlomek, n: number) => ({ text: `Cesta do školy je dlouhá ${n} minut. Jakub už ušel ${fmt(z)} cesty. Kolik minut už jde?`, jednotka: 'min', co: 'minut' }),
    (z: Zlomek, n: number) => ({ text: `Balík papíru má ${n} listů. Za týden se spotřebovalo ${fmt(z)} balíku. Kolik listů se spotřebovalo?`, jednotka: 'listů', co: 'listů' }),
  ];
  const z = zakladni(r, 2, 8);
  const n = z.j * r.cislo(2, 8);
  const s = r.vyber(sablony)(z, n);
  const dil = n / z.j;
  const hledane = dil * z.c;
  return {
    id,
    uroven: 3,
    slovni: s.text,
    zadaniTex: `${tex(z)} \\text{ z } ${n}`,
    odpoved: { typ: 'cislo', hodnota: hledane },
    reseni: [
      {
        reseni: {
          zadaniTex: `${tex(z)} \\text{ z } ${n}`,
          zaverTex: `${tex(z)} \\text{ z } ${n} = ${hledane}`,
          kroky: [
            {
              popis: `Jmenovatel ${z.j} říká, že celek rozdělíme na ${z.j} stejných dílů. Jeden díl je ${n} : ${z.j} = ${dil} ${s.co}.`,
              latex: `\\frac{1}{${z.j}} \\text{ z } ${n} = ${n} : ${z.j} = ${dil}`,
            },
            z.c === 1
              ? { popis: `Čitatel je 1, bereme tedy jen jeden díl: ${dil} ${s.co}.` }
              : {
                  popis: `Čitatel ${z.c} říká, že bereme ${z.c} takové díly.`,
                  latex: `${tex(z)} \\text{ z } ${n} = ${z.c} \\cdot ${dil} = ${hledane}`,
                },
          ],
        },
      },
    ],
    jednotka: s.jednotka,
    napoveda: `Nejdřív zjisti, kolik je jeden díl, tedy ${'$'}\\frac{1}{${z.j}}${'$'} z ${n}. Pak vezmi tolik dílů, kolik říká čitatel.`,
  };
}

/** Porovnání dvou částí ve slovní úloze. */
function porovnaniSlovni(r: Rng, id: string): Priklad {
  const typ = r.cislo(1, 3);
  if (typ === 1) {
    // dva zlomky stejného celku
    for (let i = 0; i < 100; i++) {
      const a = zakladni(r, 2, 10);
      const b = zakladni(r, 2, 10);
      if (a.j === b.j || nsn(a.j, b.j) > 40 || a.c * b.j === b.c * a.j) continue;
      const [[x, sx], [y, sy]] = r.vyber([
        [['Petr', 'snědl'], ['Jana', 'snědla']],
        [['Ema', 'snědla'], ['Tomáš', 'snědl']],
        [['Adam', 'snědl'], ['Klára', 'snědla']],
      ] as const);
      const res = porovnejPostup(a, b);
      return {
        id,
        uroven: 3,
        slovni: `${x} ${sx} ${fmt(a)} pizzy, ${y} ${sy} ${fmt(b)} stejně velké pizzy. Kdo snědl víc? Doplň znak mezi jejich části.`,
        zadaniTex: res.zadaniTex,
        zobrazeniTex: `\\text{${x}}\\;\\square\\;\\text{${y}}`,
        odpoved: { typ: 'porovnani', znak: res.znak, leva: x, prava: y },
        reseni: [{ reseni: res }],
        napoveda: 'Pizzy jsou stejně velké, stačí porovnat zlomky. Převeď je na společného jmenovatele.',
      };
    }
  }
  if (typ === 2) {
    // účast dvou tříd: zlomky z různých celků, nejdřív zkrátit
    for (let i = 0; i < 100; i++) {
      const n1 = r.cislo(20, 30);
      const n2 = r.cislo(20, 30);
      const k1 = r.cislo(Math.ceil(n1 / 2), n1 - 1);
      const k2 = r.cislo(Math.ceil(n2 / 2), n2 - 1);
      const a = zkrat(zl(k1, n1));
      const b = zkrat(zl(k2, n2));
      if (n1 === n2 || a.j > 12 || b.j > 12 || nsn(a.j, b.j) > 60) continue;
      if (nsd(k1, n1) === 1 && nsd(k2, n2) === 1) continue;
      const res = porovnejPostup(zl(k1, n1), zl(k2, n2));
      const ra = zkratPostup(zl(k1, n1));
      const rb = zkratPostup(zl(k2, n2));
      const rp = porovnejPostup(a, b);
      return {
        id,
        uroven: 3,
        slovni: `Na výlet jelo ze třídy 6.A ${k1} z ${n1} žáků a z 6.B ${k2} z ${n2} žáků. Ve které třídě jela na výlet větší část žáků? Doplň znak mezi části obou tříd.`,
        zadaniTex: res.zadaniTex,
        zobrazeniTex: `\\text{6.A}\\;\\square\\;\\text{6.B}`,
        odpoved: { typ: 'porovnani', znak: res.znak, leva: '6.A', prava: '6.B' },
        reseni: [
          { nadpis: `Část třídy 6.A je ${'$'}\\frac{${k1}}{${n1}}${'$'}. Zkrátíme ji:`, reseni: ra },
          { nadpis: `Část třídy 6.B je ${'$'}\\frac{${k2}}{${n2}}${'$'}. Zkrátíme ji:`, reseni: rb },
          { nadpis: 'Porovnáme zkrácené zlomky:', reseni: rp },
        ],
        napoveda: 'Počty žáků se liší, proto porovnávej části: kolik žáků jelo / kolik jich je ve třídě. Zlomky zkrať a porovnej.',
      };
    }
  }
  // stejný čitatel: kdo jedl dílky z víc rozdělené tabulky čokolády
  const c = r.cislo(1, 3);
  const j1 = r.cislo(c + 2, 10);
  let j2 = r.cislo(c + 2, 10);
  if (j2 === j1) j2 = j1 === 10 ? 9 : j1 + 1;
  const res = porovnejPostup(zl(c, j1), zl(c, j2));
  return {
    id,
    uroven: 3,
    slovni: `Dvě stejné tabulky čokolády rozdělili jinak. První rozlámali na ${j1} stejných dílů a Lucka si vzala ${c === 1 ? '1 díl' : `${c} díly`}. Druhou rozlámali na ${j2} stejných dílů a Martin si vzal ${c === 1 ? '1 díl' : `${c} díly`}. Kdo má víc čokolády?`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `\\text{Lucka}\\;\\square\\;\\text{Martin}`,
    odpoved: { typ: 'porovnani', znak: res.znak, leva: 'Lucka', prava: 'Martin' },
    reseni: [{ nadpis: `Lucka má ${'$'}\\frac{${c}}{${j1}}${'$'} čokolády, Martin ${'$'}\\frac{${c}}{${j2}}${'$'}.`, reseni: res }],
    napoveda: 'Oba mají stejný počet dílů. Větší dílky jsou z tabulky, která je rozdělená na méně částí.',
  };
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'rozsir' | 'zkrat' | 'dopln' | 'porovnej' | 'cast' | 'mnozstvi' | 'kdoVic';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test, aby byl pestrý) */
  typ?: TypPrikladu;
}

type Gen = (r: Rng, id: string) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { rozsir: (r, id) => rozsir(r, id, 1), zkrat: zkrat1, dopln: dopln1, porovnej: porovnej1 },
  2: { zkrat: zkrat2, dopln: dopln2, porovnej: porovnej2 },
  3: { cast: castCelku, kdoVic: porovnaniSlovni, mnozstvi: castMnozstvi },
};
/** pravděpodobnosti typů na úrovni (součet 1) */
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['rozsir', 0.25], ['zkrat', 0.25], ['dopln', 0.25], ['porovnej', 0.25]],
  2: [['zkrat', 0.35], ['dopln', 0.25], ['porovnej', 0.4]],
  3: [['cast', 0.4], ['kdoVic', 0.3], ['mnozstvi', 0.3]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `z${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ] ? volby.typ : undefined;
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
