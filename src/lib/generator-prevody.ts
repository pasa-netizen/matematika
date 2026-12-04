// Generátor příkladů k tématu 2.08: smíšená čísla a převody zlomek ↔ desetinné číslo.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-001, Na cestě: „Zapíše zlomek jako
// desetinné číslo. Zapíše nepravý zlomek pomocí smíšeného čísla a naopak.“):
//   1 = Na začátku – malá smíšená čísla tam a zpět, známé zlomky (polovina, čtvrtiny, pětiny,
//       desetiny, setiny) jako desetinné číslo, desetinné číslo s jedním místem jako zlomek
//   2 = Na cestě   – rozšíření na 10, 100, 1 000 nebo dělení (osminy, dvacetiny …), zlomky, které
//       je třeba nejdřív zkrátit, desetinná čísla se dvěma a třemi místy na zlomek a smíšené číslo,
//       rozhodnutí, jestli vyjde konečné desetinné číslo
//   3 = Splněno    – periodická čísla a jejich zaokrouhlení, porovnání zlomku s desetinným číslem
//       a slovní úlohy z reálného světa

import { nsd, zl, tex, operand, zeSmiseneho, type Zlomek, type Operand } from './zlomky.ts';
import { texD, type Des } from './desetinna.ts';
import {
  jeKonecny,
  konecnePostup,
  naDesetinne,
  naDesetinnePostup,
  naNepravyPostup,
  naSmisenePostup,
  naZlomekPostup,
  porovnejCislaPostup,
  type Cislo,
} from './prevody.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Pravý zlomek v základním tvaru se jmenovatelem j. */
function pravy(r: Rng, j: number): Zlomek {
  for (let i = 0; i < 50; i++) {
    const c = r.cislo(1, j - 1);
    if (nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, j);
}

const opZ = (z: Zlomek) => operand(z, z.j === 1 ? 'cele' : 'zlomek');
const D = (n: number, d: number): Des => ({ n, d });
/** zápis čísla pro slovní zadání */
const $ = (t: string) => `$${t}$`;

const NAP_SMISENE = 'Vyděl čitatele jmenovatelem se zbytkem. Podíl je celá část, zbytek napiš do čitatele a jmenovatel opiš.';
const NAP_NEPRAVY = 'Celou část vynásob jmenovatelem a přičti čitatele. Jmenovatel opiš.';
const NAP_NA_DES = 'Rozšiř zlomek tak, aby měl ve jmenovateli 10, 100 nebo 1 000. Nebo vyděl čitatele jmenovatelem.';
const NAP_NA_ZLOMEK = 'Kolik má číslo desetinných míst, tolik nul napiš do jmenovatele (10, 100, 1 000). Do čitatele napiš číslo bez čárky a zlomek zkrať.';

// ---------------------------------------------------------------------------
// Smíšená čísla

function naSmisene(r: Rng, id: string, uroven: Uroven): Priklad {
  let z: Zlomek;
  if (uroven === 1) {
    const j = r.cislo(2, 9);
    const f = pravy(r, j);
    z = zl(r.cislo(1, 4) * j + f.c, j);
  } else {
    // větší čísla, někdy zlomek, který není v základním tvaru (38/8 = 4 6/8 = 4 3/4)
    const j = r.vyber([4, 6, 8, 9, 10, 12, 15]);
    const cele = r.cislo(2, 9);
    const zbytek = r.dalsi() < 0.5 ? r.cislo(1, j - 1) : pravy(r, j).c;
    z = zl(cele * j + zbytek, j);
  }
  const res = naSmisenePostup(z)!;
  return {
    id,
    uroven,
    pokyn: 'Zapiš jako smíšené číslo.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'smisene', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda: NAP_SMISENE,
  };
}

function naNepravy(r: Rng, id: string, uroven: Uroven): Priklad {
  const j = uroven === 1 ? r.cislo(2, 9) : r.vyber([6, 7, 8, 9, 10, 11, 12, 15, 20]);
  const f = pravy(r, j);
  const cele = uroven === 1 ? r.cislo(1, 4) : r.cislo(3, 12);
  const res = naNepravyPostup({ cele, c: f.c, j });
  return {
    id,
    uroven,
    pokyn: 'Zapiš jako nepravý zlomek.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'nepravy', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda: NAP_NEPRAVY,
  };
}

// ---------------------------------------------------------------------------
// Zlomek → desetinné číslo

function naDesPriklad(id: string, uroven: Uroven, o: Operand, napoveda = NAP_NA_DES): Priklad {
  const res = naDesetinnePostup(o);
  return {
    id,
    uroven,
    pokyn: 'Zapiš desetinným číslem.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: res.vysl! },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

/** známé zlomky: poloviny, čtvrtiny, pětiny, desetiny, setiny */
function znamy(r: Rng, id: string): Priklad {
  const j = r.vyber([2, 4, 4, 5, 5, 10, 10, 100, 20, 25, 50]);
  const z = pravy(r, j);
  return naDesPriklad(
    id,
    1,
    opZ(z),
    j === 10 || j === 100 ? 'Jmenovatel je 10 nebo 100: kolik nul, tolik desetinných míst.' : `Rozšiř zlomek tak, aby ve jmenovateli bylo 10 nebo 100. Čím vynásobíš ${j}?`,
  );
}

function naDes2(r: Rng, id: string): Priklad {
  for (let i = 0; i < 100; i++) {
    const t = r.dalsi();
    let o: Operand;
    if (t < 0.45) {
      o = opZ(pravy(r, r.vyber([8, 8, 16, 20, 25, 40, 50, 125, 200, 250])));
    } else if (t < 0.65) {
      // zlomek, který je třeba nejdřív zkrátit (6/8, 9/12, 14/35 …)
      const z = pravy(r, r.vyber([2, 4, 5, 8, 20, 25]));
      const k = r.vyber([2, 3, 4, 6, 7]);
      if (z.j * k > 100) continue;
      o = opZ(zl(z.c * k, z.j * k));
    } else if (t < 0.85) {
      // nepravý zlomek
      const j = r.vyber([4, 5, 8, 20, 25]);
      o = opZ(zl(r.cislo(1, 3) * j + pravy(r, j).c, j));
    } else {
      const j = r.vyber([4, 5, 8, 20, 25]);
      o = operand(zeSmiseneho(r.cislo(1, 9), pravy(r, j).c, j), 'smisene');
    }
    const x = naDesetinne(o.hodnota);
    if (!x || x.d > 4) continue;
    return naDesPriklad(id, 2, o);
  }
  return naDesPriklad(id, 2, opZ(zl(3, 8)));
}

// ---------------------------------------------------------------------------
// Desetinné číslo → zlomek

function naZlomekPriklad(id: string, uroven: Uroven, x: Des, smisene: boolean): Priklad {
  const res = naZlomekPostup(x);
  return {
    id,
    uroven,
    pokyn: smisene ? 'Zapiš smíšeným číslem (zlomek v základním tvaru).' : 'Zapiš zlomkem v základním tvaru.',
    zadaniTex: res.zadaniTex,
    odpoved: smisene ? { typ: 'smisene', hodnota: res.vysledek } : { typ: 'zlomek', hodnota: res.vysledek },
    reseni: [{ reseni: res }],
    napoveda: NAP_NA_ZLOMEK,
  };
}

function desNaZlomek1(r: Rng, id: string): Priklad {
  const x = r.dalsi() < 0.7 ? D(r.cislo(1, 9), 1) : r.vyber([D(25, 2), D(75, 2), D(15, 1), D(25, 1), D(5, 2)]);
  return naZlomekPriklad(id, 1, x, false);
}

function desNaZlomek2(r: Rng, id: string): Priklad {
  for (let i = 0; i < 100; i++) {
    const d = r.dalsi() < 0.65 ? 2 : 3;
    const cele = r.dalsi() < 0.4 ? r.cislo(1, 9) : 0;
    const des = r.cislo(1, 10 ** d - 1);
    if (des % 10 === 0) continue;
    const x = D(cele * 10 ** d + des, d);
    const g = nsd(x.n, 10 ** d);
    if (g === 1 && r.dalsi() < 0.8) continue; // většinou jde krátit
    if (g === 2 && r.dalsi() < 0.5) continue; // a víc než jen dvěma
    if (10 ** d / g > (d === 3 ? 40 : 100)) continue;
    return naZlomekPriklad(id, 2, x, cele > 0);
  }
  return naZlomekPriklad(id, 2, D(635, 2), true);
}

// ---------------------------------------------------------------------------
// Konečné, nebo periodické?

function konecne(r: Rng, id: string): Priklad {
  const t = r.dalsi();
  let z: Zlomek;
  if (t < 0.35) z = pravy(r, r.vyber([3, 6, 7, 9, 11, 12, 15, 18, 30]));
  else if (t < 0.65) z = pravy(r, r.vyber([8, 16, 20, 25, 40, 50, 80]));
  else {
    // past: jmenovatel obsahuje 3, ale po zkrácení zmizí (9/12 = 3/4, 6/15 = 2/5)
    const zakl = pravy(r, r.vyber([2, 4, 5, 8, 20]));
    const k = r.vyber([3, 3, 7, 9]);
    z = zl(zakl.c * k, zakl.j * k);
  }
  const res = konecnePostup(z);
  return {
    id,
    uroven: 2,
    pokyn: 'Dá se zlomek zapsat konečným desetinným číslem?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'anoNe', ano: res.ano },
    reseni: [{ reseni: res }],
    napoveda: 'Zkrať zlomek na základní tvar a rozlož jmenovatele na prvočinitele. Jsou v rozkladu jen dvojky a pětky?',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3: periodická čísla a zaokrouhlení

const RADY_TEXT: Record<number, string> = { 1: 'desetiny', 2: 'setiny', 3: 'tisíciny' };

function periodicke(r: Rng, id: string): Priklad {
  for (let i = 0; i < 100; i++) {
    const j = r.vyber([3, 6, 7, 9, 11, 12, 15]);
    const f = pravy(r, j);
    if (jeKonecny(f)) continue;
    const smis = r.dalsi() < 0.25;
    const o = smis ? operand(zeSmiseneho(r.cislo(1, 5), f.c, f.j), 'smisene') : opZ(f);
    const mist = r.vyber([1, 2, 2, 2, 3]);
    const res = naDesetinnePostup(o, { mist });
    return {
      id,
      uroven: 3,
      pokyn: `Zapiš desetinným číslem a zaokrouhli na ${RADY_TEXT[mist]}.`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: `${res.zadaniTex} \\doteq \\;?`,
      odpoved: { typ: 'desetinne', hodnota: res.zaokrouhleno!, mist },
      reseni: [{ reseni: res }],
      napoveda: `Vyděl čitatele jmenovatelem. Spočítej o jedno desetinné místo víc, než potřebuješ, a podle něj zaokrouhli.`,
    };
  }
  return periodicke(rng(11), id);
}

// ---------------------------------------------------------------------------
// Porovnání zlomku a desetinného čísla

function porovnej(r: Rng, id: string): Priklad {
  for (let i = 0; i < 200; i++) {
    const j = r.vyber([3, 4, 5, 6, 8, 9, 11, 12, 20, 25]);
    const f = pravy(r, j);
    const cele = r.dalsi() < 0.3 ? r.cislo(1, 4) : 0;
    const z = zl(cele * j + f.c, j);
    // desetinné číslo blízko hodnoty zlomku
    const d = r.vyber([1, 2, 2, 3]);
    const presne = Math.round((z.c / z.j) * 10 ** d);
    const n = presne + r.vyber([-1, 0, 0, 1]);
    if (n <= 0 || n % 10 === 0) continue;
    const x = D(n, d);
    const a: Cislo = { typ: 'zlomek', o: cele ? operand(z, 'smisene') : opZ(z) };
    const b: Cislo = { typ: 'des', x };
    const [L, P] = r.dalsi() < 0.7 ? [a, b] : [b, a];
    const res = porovnejCislaPostup(L, P);
    return {
      id,
      uroven: 3,
      pokyn: 'Porovnej čísla. Doplň znak <, = nebo >.',
      zadaniTex: res.zadaniTex,
      zobrazeniTex: res.zadaniTex.replace('?', '\\square'),
      odpoved: { typ: 'porovnani', znak: res.znak },
      reseni: [{ reseni: res }],
      napoveda: 'Zapiš zlomek desetinným číslem. Pak porovnej obě desetinná čísla po řádech zleva.',
    };
  }
  return porovnej(rng(5), id);
}

// ---------------------------------------------------------------------------
// Slovní úlohy

type Sablona = (r: Rng, id: string) => Priklad | null;

const SLOVNI: Sablona[] = [
  // zlomek kilogramu na váze
  (r, id) => {
    const z = r.vyber([zl(3, 4), zl(1, 4), zl(3, 8), zl(1, 8), zl(2, 5), zl(1, 2), zl(7, 20), zl(5, 8)]);
    const surovina = r.vyber(['mouky', 'cukru', 'brambor', 'sýra']);
    const res = naDesetinnePostup(opZ(z));
    return {
      id,
      uroven: 3,
      slovni: `V receptu je ${$(tex(z))} kg ${surovina}. Kuchyňská váha ukazuje kilogramy desetinným číslem. Kolik kilogramů musí ukázat?`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'desetinne', hodnota: res.vysl! },
      reseni: [{ nadpis: `Zlomek ${$(tex(z))} kg zapíšeme desetinným číslem.`, reseni: res }],
      jednotka: 'kg',
      napoveda: 'Převeď zlomek na desetinné číslo: rozšiř ho na jmenovatele 10, 100 nebo 1 000.',
    };
  },
  // délka filmu
  (r, id) => {
    const f = r.vyber([zl(1, 2), zl(1, 4), zl(3, 4)]);
    const cele = r.cislo(1, 2);
    const z = zeSmiseneho(cele, f.c, f.j);
    const res = naDesetinnePostup(operand(z, 'smisene'));
    return {
      id,
      uroven: 3,
      slovni: `Film trvá ${$(tex(z, { smisene: true }))} hodiny. Kolik hodin to je zapsáno desetinným číslem?`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'desetinne', hodnota: res.vysl! },
      reseni: [{ nadpis: 'Celá část zůstane, zlomek převedeme na desetinné číslo.', reseni: res }],
      jednotka: 'h',
      napoveda: `Celé hodiny zůstanou před čárkou. Kolik je ${$(tex(f))} desetinným číslem?`,
    };
  },
  // kousky pizzy → smíšené číslo
  (r, id) => {
    const [j, kus] = r.vyber([
      [4, 'čtvrtinových'],
      [6, 'šestinových'],
      [8, 'osminových'],
    ] as const);
    const n = r.cislo(j + 1, 4 * j - 1);
    if (n % j === 0) return null;
    const res = naSmisenePostup(zl(n, j))!;
    return {
      id,
      uroven: 3,
      slovni: `Po oslavě zbylo ${n} ${kus} kousků pizzy. Kolik celých pizz by z nich šlo složit a jaká část pizzy by ještě zbyla? Zapiš smíšeným číslem.`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'smisene', hodnota: res.vysledek },
      reseni: [{ nadpis: `Jeden kousek je ${$(`\\frac{1}{${j}}`)} pizzy, ${n} kousků je ${$(`\\frac{${n}}{${j}}`)} pizzy. Nepravý zlomek zapíšeme smíšeným číslem.`, reseni: res }],
      jednotka: 'pizzy',
      napoveda: `Jedna celá pizza má ${j} kousků. Vyděl ${n} : ${j} se zbytkem.`,
    };
  },
  // máslo a čtvrtka (Krynický: 250 g = 0,25 kg = 1/4 kg)
  (r, id) => {
    const [x, co] = r.vyber([
      [D(25, 2), 'Balení másla'],
      [D(125, 3), 'Malé balení másla'],
      [D(5, 1), 'Bochník chleba'],
      [D(75, 2), 'Sáček rýže'],
      [D(2, 1), 'Kelímek jogurtu'],
      [D(375, 3), 'Balení kávy'],
    ] as const);
    const res = naZlomekPostup(x);
    return {
      id,
      uroven: 3,
      slovni: `${co} váží ${$(texD(x))} kg. Jaká je to část kilogramu? Zapiš zlomkem v základním tvaru.`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'zlomek', hodnota: res.vysledek },
      reseni: [{ nadpis: 'Desetinné číslo zapíšeme desetinným zlomkem a zkrátíme.', reseni: res }],
      jednotka: 'kg',
      napoveda: NAP_NA_ZLOMEK,
    };
  },
  // kdo uběhl víc
  (r, id) => {
    const j = r.vyber([4, 5, 8]);
    const f = pravy(r, j);
    const cele = r.cislo(1, 5);
    const z = zeSmiseneho(cele, f.c, j);
    const presne = (z.c / z.j) * 10;
    const n = Math.round(presne) + r.vyber([-1, 1, 1]);
    if (n <= 0 || n % 10 === 0 || n === presne) return null;
    const x = D(n, 1);
    const [[a, ua], [b, ub]] = r.vyber([
      [['Eva', 'uběhla'], ['Tom', 'uběhl']],
      [['Jakub', 'uběhl'], ['Nela', 'uběhla']],
      [['Sára', 'uběhla'], ['Petr', 'uběhl']],
    ] as const);
    const res = porovnejCislaPostup({ typ: 'zlomek', o: operand(z, 'smisene') }, { typ: 'des', x });
    return {
      id,
      uroven: 3,
      slovni: `${a} ${ua} ${$(tex(z, { smisene: true }))} km, ${b} ${ub} ${$(texD(x))} km. Kdo uběhl víc? Doplň znak mezi jejich vzdálenosti.`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: `\\text{${a}}\\;\\square\\;\\text{${b}}`,
      odpoved: { typ: 'porovnani', znak: res.znak, leva: a, prava: b },
      reseni: [{ reseni: res }],
      napoveda: 'Zapiš obě vzdálenosti desetinným číslem a porovnej je.',
    };
  },
  // spravedlivé dělení: zlomek jako dělení
  (r, id) => {
    const [p, d] = r.vyber([
      [3, 4],
      [3, 8],
      [5, 8],
      [2, 5],
      [3, 5],
      [7, 4],
      [5, 4],
      [9, 20],
    ] as const);
    const res = naDesetinnePostup(opZ(zl(p, d)), { metoda: 'deleni' });
    return {
      id,
      uroven: 3,
      slovni: `${p} ${p <= 4 ? 'stejné pizzy' : 'stejných pizz'} spravedlivě rozdělíme mezi ${d} ${d <= 4 ? 'děti' : 'dětí'}. Kolik pizzy dostane každé dítě? Zapiš desetinným číslem.`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'desetinne', hodnota: res.vysl! },
      reseni: [{ nadpis: `Každé dítě dostane ${$(`\\frac{${p}}{${d}}`)} pizzy, tedy ${p} : ${d}. Vydělíme.`, reseni: res }],
      jednotka: 'pizzy',
      napoveda: `Zlomková čára znamená dělení. Vyděl ${p} : ${d}.`,
    };
  },
];

function slovni(r: Rng, id: string): Priklad {
  for (let i = 0; i < 50; i++) {
    const p = r.vyber(SLOVNI)(r, id);
    if (p) return p;
  }
  return SLOVNI[0](r, id)!;
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'naSmisene' | 'naNepravy' | 'naDesetinne' | 'naZlomek' | 'konecne' | 'periodicke' | 'porovnej' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r: Rng, id: string) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: {
    naSmisene: (r, id) => naSmisene(r, id, 1),
    naNepravy: (r, id) => naNepravy(r, id, 1),
    naDesetinne: znamy,
    naZlomek: desNaZlomek1,
  },
  2: {
    naSmisene: (r, id) => naSmisene(r, id, 2),
    naNepravy: (r, id) => naNepravy(r, id, 2),
    naDesetinne: naDes2,
    naZlomek: desNaZlomek2,
    konecne,
  },
  3: { periodicke, porovnej, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['naSmisene', 0.25], ['naNepravy', 0.25], ['naDesetinne', 0.3], ['naZlomek', 0.2]],
  2: [['naSmisene', 0.15], ['naNepravy', 0.15], ['naDesetinne', 0.3], ['naZlomek', 0.25], ['konecne', 0.15]],
  3: [['periodicke', 0.3], ['porovnej', 0.3], ['slovni', 0.4]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `p${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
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
