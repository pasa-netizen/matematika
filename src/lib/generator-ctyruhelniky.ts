// Generátor příkladů k tématu 2.31 (čtyřúhelníky). Úrovně odpovídají metodické podpoře RVP ZV 2025,
// MAT-MAT-003-ZV9-007:
//   Na začátku: „Rozpozná a pojmenuje typy n-úhelníků.“: pojmenování čtyřúhelníku podle značek
//     (rovnoběžné strany, shodné strany, pravé úhly), skupina podle rovnoběžných stran ve čtvercové
//     síti, části čtyřúhelníku (protější strana, úhlopříčka, ramena), čtvrtý úhel z celých stupňů;
//   Na cestě: úhly rovnoběžníku a lichoběžníku, čtvrtý úhel ve stupních a minutách, druh podle
//     vlastností stran a úhlopříček, počet os souměrnosti;
//   Splněno: „Používá definující vlastnosti dvourozměrných útvarů pro jejich klasifikaci.“: platí
//     vlastnost pro každý útvar daného druhu?, pravdivá tvrzení, úhly s úhlopříčkami v kosočtverci
//     a obdélníku, slovní úlohy (rám, dlaždice, štít, pozemek, úhly v poměru, plot, drát, vlajka).
// Postupy počítá knihovna ctyruhelniky.ts; typické chybné odpovědi dostanou radu.

import type { Krok } from './zlomky.ts';
import {
  LICHOBEZNIKY,
  NAZVY,
  ROVNOBEZNIKY,
  SKUPINY,
  TABULKA,
  analyza,
  bodyLichobezniku,
  bodyRovnobezniku,
  bodyZUhlu,
  ctvrtyUhelPostup,
  druhPostup,
  kosoctverecPostup,
  lichobeznikPostup,
  nazevDruhu,
  obdelnikPostup,
  obvodPostup,
  osyPostup,
  rovnobeznikPostup,
  type Ctverice,
  type Druh,
  type DruhL,
  type HledanyU,
  type ObrazekC,
  type ReseniC,
  type Skupina,
  type Vlastnost,
} from './ctyruhelniky.ts';
import { STUPEN, rozloz, texU, textU, type RadaUhlu } from './uhly.ts';
import { r, strR, texR, textR, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

const U = (d: number, m = 0) => d * STUPEN + m * 60;
/** Úhel do zadání pro knihovnu: „37° 25'“. */
const zapis = (s: number) => {
  const { d, m } = rozloz(s);
  return `${d}°${m ? ` ${m}'` : ''}`;
};
const st = (s: number) => s / STUPEN;
const RECKE: Record<HledanyU, string> = { beta: '\\beta', gama: '\\gamma', delta: '\\delta' };

function odpU(s: number, rady: RadaUhlu[] = []): Odpoved {
  const ok = rady.filter((x) => x.s !== s && x.s > 0 && Number.isInteger(x.s) && x.s % 60 === 0);
  const unik = ok.filter((x, i) => ok.findIndex((y) => y.s === x.s) === i);
  return { typ: 'uhel', s, tvar: 'stupne', tex: texU(s), rady: unik.length ? unik : undefined };
}

function odpDelka(x: R, jednotka: string, rady: [R, string][] = []): Odpoved {
  const rd: RadaOdpovedi[] = rady.filter(([h]) => !(h.c === x.c && h.j === x.j) && h.c > 0n).map(([h, zprava]) => ({ hodnota: strR(h), zprava }));
  const unik = rd.filter((a, i) => rd.findIndex((b) => b.hodnota === a.hodnota) === i);
  return { typ: 'velicina', hodnota: strR(x), jednotka, tex: `${texR(x)}\\ \\text{${jednotka}}`, rady: unik.length ? unik : undefined };
}

function priklad(id: string, u: Uroven, res: ReseniC, pokyn: string, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekC): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex: '', odpoved, reseni: [{ reseni: res }], obrazekCtyruhelnik: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, res: ReseniC, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekC, jednotka?: string): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], obrazekCtyruhelnik: obrazek, napoveda, jednotka };
}

function volba(moznosti: readonly string[], spravne: string): Odpoved {
  return { typ: 'volba', moznosti: [...moznosti], spravne: moznosti.indexOf(spravne) };
}

/** Možnosti: správná a několik dalších, v pevném pořadí podle seznamu. */
function vyberMoznosti(rr: Rng, vse: readonly string[], spravne: string, pocet: number): string[] {
  const jine = vse.filter((x) => x !== spravne);
  const vybrane = new Set([spravne]);
  while (vybrane.size < Math.min(pocet, vse.length)) vybrane.add(rr.vyber(jine));
  return vse.filter((x) => vybrane.has(x));
}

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

const vlastni = (kroky: Krok[], zaverTex: string, extra: Partial<ReseniC> = {}): ReseniC => ({ kroky, zadaniTex: '', zaverTex, ...extra });

const RADA_360 = 'Součet vnitřních úhlů čtyřúhelníku je $360^\\circ$, ne $180^\\circ$. $180^\\circ$ má trojúhelník.';

// ---------------------------------------------------------------------------
// Náhodné útvary

/** Náhodný čtyřúhelník daného druhu (vrcholy v násobcích 0,5, AB dole). */
export function nahodnyUtvar(rr: Rng, d: Druh): Ctverice {
  const a = rr.cislo(5, 8);
  const b = rr.cislo(3, 4) + rr.vyber([0, 0.5]);
  const p = rr.vyber([1, 1.5, 2, 2.5]);
  const h = rr.cislo(3, 4);
  switch (d) {
    case 'čtverec': {
      if (rr.dalsi() < 0.35) {
        const k = rr.cislo(2, 3);
        return [[0, k], [k, 0], [2 * k, k], [k, 2 * k]];
      }
      const s = rr.cislo(3, 5);
      return [[0, 0], [s, 0], [s, s], [0, s]];
    }
    case 'obdélník':
      return [[0, 0], [a, 0], [a, b], [0, b]];
    case 'kosočtverec': {
      // na výšku nebo na šířku položený kosočtverec, nebo strany 5 (Pythagorejská trojice 3, 4, 5)
      if (rr.dalsi() < 0.5) {
        const w = rr.cislo(3, 4);
        const v = rr.vyber([1.5, 2, 2.5].filter((x) => x !== w));
        return [[0, v], [w, 0], [2 * w, v], [w, 2 * v]];
      }
      return rr.dalsi() < 0.5 ? [[0, 0], [5, 0], [8, 4], [3, 4]] : [[0, 0], [5, 0], [9, 3], [4, 3]];
    }
    case 'kosodélník':
      return [[0, 0], [a, 0], [a + p, h], [p, h]];
    case 'obecný lichoběžník': {
      const x1 = rr.vyber([1, 1.5, 2]);
      const x2 = rr.vyber([0.5, 1, 3].filter((x) => x !== x1));
      return [[0, 0], [a + 1, 0], [a + 1 - x2, h], [x1, h]];
    }
    case 'rovnoramenný lichoběžník':
      return [[0, 0], [a + 1, 0], [a + 1 - p, h], [p, h]];
    case 'pravoúhlý lichoběžník':
      return [[0, 0], [a + 1, 0], [a + 1 - p - 1, h], [0, h]];
    case 'deltoid': {
      const w = rr.cislo(2, 3);
      const y = rr.vyber([1.5, 2]);
      return [[w, 0], [2 * w, y], [w, h + 2], [0, y]];
    }
    case 'různoběžník':
      return [[0, 0], [a, 0.5], [a - 1, h + 0.5], [1.5, h - 0.5]];
  }
}

/** Druhy tak, aby každé jméno (čtverec … různoběžník) mělo stejnou šanci. */
function nahodnyDruh(rr: Rng): Druh {
  const n = rr.vyber(NAZVY);
  if (n === 'lichoběžník') return rr.vyber(LICHOBEZNIKY);
  if (n === 'různoběžník') return rr.vyber(['deltoid', 'různoběžník'] as Druh[]);
  return n as Druh;
}

/** Postup k pojmenování: ze značek přes počet rovnoběžných stran, pravé úhly a shodné strany. */
function postupPojmenovani(T: Ctverice, nazev: string): ReseniC {
  const a = analyza(T);
  const z = {
    dvojic: a.dvojic,
    pravy: a.prave.length > 0,
    sousedni: a.dvojic === 2 ? a.shodneStrany.some((g) => g.length === 4) : undefined,
    ramena: a.dvojic === 1 ? a.shodneStrany.some((g) => g.length === 2 && (a.rovnobezne[0] ? g[0] === 1 && g[1] === 3 : g[0] === 0 && g[1] === 2)) : undefined,
  };
  const res = druhPostup(z);
  if (a.druh === 'deltoid') res.kroky.push({ popis: 'Má dvě dvojice shodných sousedních stran, je to zvláštní různoběžník: deltoid.' });
  return { ...res, zaverTex: `\\text{${nazev}${a.druh !== nazev && a.druh !== 'různoběžník' ? ` (${a.druh.replace(/ lichoběžník$/, '')})` : ''}}` };
}

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const pojmenuj: Gen = (rr, id, u) => {
  const d = nahodnyDruh(rr);
  const T = nahodnyUtvar(rr, d);
  const nazev = nazevDruhu(d);
  const res = postupPojmenovani(T, nazev);
  return priklad(
    id,
    u,
    res,
    'Jak se jmenuje čtyřúhelník na obrázku? Šipky označují rovnoběžné strany, čárky shodné strany a oblouček s tečkou pravý úhel.',
    volba(NAZVY, nazev),
    'Nejdřív spočítej dvojice rovnoběžných stran: dvě dvojice má rovnoběžník, jednu lichoběžník, žádnou různoběžník. U rovnoběžníku pak rozhodne pravý úhel a shodné sousední strany.',
    { body: T, znacky: true },
  );
};

/** Celočíselné vrcholy ve čtvercové síti podle skupiny. */
function utvarVSiti(rr: Rng, s: Skupina): Ctverice {
  for (;;) {
    let T: Ctverice;
    if (s === 'rovnoběžník') {
      const u: [number, number] = [rr.cislo(3, 6), rr.cislo(-1, 1)];
      const v: [number, number] = [rr.cislo(-2, 3), rr.cislo(2, 4)];
      T = [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v];
    } else if (s === 'lichoběžník') {
      if (rr.dalsi() < 0.5) {
        const a = rr.cislo(5, 8);
        const c = rr.cislo(2, a - 2);
        const x = rr.cislo(-1, a - c + 1);
        const h = rr.cislo(2, 4);
        T = [[0, 0], [a, 0], [x + c, h], [x, h]];
      } else {
        // šikmé základny: AB a CD rovnoběžné se směrem (2; 1)
        const k = rr.cislo(2, 3);
        const m = rr.cislo(1, k - 1);
        const D: [number, number] = [rr.cislo(-2, 0), rr.cislo(3, 4)];
        T = [[0, 0], [2 * k, k], [D[0] + 2 * m, D[1] + m], D];
      }
    } else {
      T = [[0, rr.cislo(0, 1)], [rr.cislo(5, 7), 0], [rr.cislo(4, 7), rr.cislo(3, 5)], [rr.cislo(0, 2), rr.cislo(3, 4)]];
    }
    const a = analyza(T);
    const minX = Math.min(...T.map((p) => p[0]));
    const minY = Math.min(...T.map((p) => p[1]));
    T = T.map(([x, y]) => [x - minX, y - minY]) as Ctverice;
    if (a.platny && a.konvexni && a.skupina === s && Math.max(...T.map((p) => p[0])) <= 9 && Math.max(...T.map((p) => p[1])) <= 6) return T;
  }
}

const skupina: Gen = (rr, id, u) => {
  const s = rr.vyber(SKUPINY);
  const T = utvarVSiti(rr, s);
  const a = analyza(T);
  const jm = ['AB', 'BC', 'CD', 'DA'];
  const kroky: Krok[] = [
    { popis: 'Ve čtvercové síti poznáš rovnoběžné strany podle čtverečků: rovnoběžné úsečky jdou stejným směrem, například „2 doprava a 1 nahoru“.' },
    {
      popis:
        a.dvojic === 2
          ? 'Strana $AB$ je rovnoběžná s $CD$ a strana $BC$ s $DA$. Rovnoběžné jsou obě dvojice protějších stran.'
          : a.dvojic === 1
            ? `Rovnoběžné jsou jen strany $${a.rovnobezne[0] ? 'AB' : 'BC'}$ a $${a.rovnobezne[0] ? 'CD' : 'DA'}$. Strany $${a.rovnobezne[0] ? 'BC' : 'AB'}$ a $${a.rovnobezne[0] ? 'DA' : 'CD'}$ rovnoběžné nejsou.`
            : `Žádné dvě strany nejsou rovnoběžné: ani $${jm[0]}$ a $${jm[2]}$, ani $${jm[1]}$ a $${jm[3]}$.`,
    },
    { popis: a.dvojic === 2 ? 'Dvě dvojice rovnoběžných stran má rovnoběžník.' : a.dvojic === 1 ? 'Právě jednu dvojici rovnoběžných stran má lichoběžník.' : 'Čtyřúhelník bez rovnoběžných stran je různoběžník.' },
  ];
  return priklad(
    id,
    u,
    vlastni(kroky, `\\text{${a.skupina}}`),
    'Do které skupiny patří čtyřúhelník ve čtvercové síti? Zjisti, které strany jsou rovnoběžné.',
    volba(SKUPINY, a.skupina),
    'U každé strany spočítej, o kolik čtverečků jde doprava a o kolik nahoru. Rovnoběžné strany jdou stejným směrem.',
    { body: T, sit: true, znacky: false },
  );
};

const ctvrtyUhel1: Gen = (rr, id, u) => {
  let a: number;
  let b: number;
  let c: number;
  do {
    a = rr.cislo(10, 28) * 5;
    b = rr.cislo(10, 28) * 5;
    c = rr.cislo(10, 28) * 5 + rr.vyber([0, 0, 2, 3]);
  } while (360 - a - b - c < 45 || 360 - a - b - c > 150);
  const res = ctvrtyUhelPostup(`${a}°`, `${b}°`, `${c}°`);
  return priklad(
    id,
    u,
    res,
    `Ve čtyřúhelníku $ABCD$ je $\\alpha = ${a}^\\circ$, $\\beta = ${b}^\\circ$ a $\\gamma = ${c}^\\circ$. Vypočítej úhel $\\delta$.`,
    odpU(res.uhel!, [{ s: a + b + c < 180 ? U(180 - a - b - c) : -1, zprava: RADA_360 }]),
    'Součet vnitřních úhlů každého čtyřúhelníku je $360^\\circ$. Odečti od něj tři známé úhly.',
    { body: bodyZUhlu(a, b, c), uhly: [`α = ${a}°`, `β = ${b}°`, `γ = ${c}°`, 'δ = ?'], znacky: false },
  );
};

const POJMY: [string, string[], string, string][] = [
  ['Která strana čtyřúhelníku $ABCD$ je protější ke straně $AB$?', ['BC', 'CD', 'DA', 'AC'], 'CD', 'Protější strany nemají společný vrchol. Strana $AB$ má vrcholy $A$ a $B$, protější je strana $CD$.'],
  ['Která strana čtyřúhelníku $ABCD$ je protější ke straně $BC$?', ['AB', 'CD', 'DA', 'BD'], 'DA', 'Protější strany nemají společný vrchol. Strana $BC$ má vrcholy $B$ a $C$, protější je strana $DA$.'],
  ['Která úsečka je úhlopříčka čtyřúhelníku $ABCD$?', ['AB', 'BC', 'BD', 'CD'], 'BD', 'Úhlopříčka spojuje dva vrcholy, které spolu nesousedí. Čtyřúhelník $ABCD$ má úhlopříčky $AC$ a $BD$.'],
  ['Která úsečka je úhlopříčka čtyřúhelníku $ABCD$?', ['AC', 'CD', 'DA', 'AB'], 'AC', 'Úhlopříčka spojuje dva vrcholy, které spolu nesousedí. Čtyřúhelník $ABCD$ má úhlopříčky $AC$ a $BD$.'],
  ['Který vrchol čtyřúhelníku $ABCD$ je protější k vrcholu $A$?', ['B', 'C', 'D'], 'C', 'Vrchol $A$ sousedí s vrcholy $B$ a $D$. Protější vrchol je $C$, spojuje je úhlopříčka $AC$.'],
  ['Který úhel čtyřúhelníku $ABCD$ je protější k úhlu $\\beta$?', ['α', 'γ', 'δ'], 'δ', 'Úhel $\\beta$ je u vrcholu $B$. Protější vrchol je $D$ a úhel u něj je $\\delta$.'],
  ['Lichoběžník $ABCD$ má základny $AB$ a $CD$. Které strany jsou jeho ramena?', ['AB a CD', 'BC a DA', 'AC a BD', 'AB a BC'], 'BC a DA', 'Základny jsou rovnoběžné strany. Ramena jsou zbylé dvě strany, které rovnoběžné nejsou: $BC$ a $DA$.'],
  ['Lichoběžník $ABCD$ má ramena $AB$ a $CD$. Které strany jsou jeho základny?', ['AB a CD', 'BC a DA', 'AC a BD', 'CD a DA'], 'BC a DA', 'Ramena nejsou rovnoběžná. Základny jsou zbylé dvě strany, rovnoběžné: $BC$ a $DA$.'],
  ['Kolik úhlopříček má čtyřúhelník?', ['1', '2', '3', '4'], '2', 'Z každého vrcholu vede jedna úhlopříčka do protějšího vrcholu. Úhlopříčky $AC$ a $BD$ jsou dvě, každou jsme počítali od obou konců.'],
];

const pojmy: Gen = (rr, id, u) => {
  const [otazka, moznosti, spravne, proc] = rr.vyber(POJMY);
  const lich = /Lichoběžník/.test(otazka);
  const ramenaAB = /ramena \$AB\$/.test(otazka);
  // u „ramena AB a CD“ leží základny BC a DA vodorovně
  const T: Ctverice = ramenaAB ? [[7, 0], [5, 3.5], [1.5, 3.5], [0, 0]] : lich ? [[0, 0], [7, 0], [5, 3.5], [1.5, 3.5]] : [[0, 0], [6.5, 0.6], [5.2, 4], [1, 3.4]];
  return priklad(
    id,
    u,
    vlastni([{ popis: proc }], `\\text{${spravne}}`),
    otazka,
    volba(moznosti, spravne),
    'Sousední vrcholy jdou v názvu po sobě: $A$ a $B$, $B$ a $C$, $C$ a $D$, $D$ a $A$. Strana spojuje sousední vrcholy, úhlopříčka nesousední.',
    { body: T, znacky: false },
  );
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const rovnobeznik: Gen = (rr, id, u) => {
  const A = U(rr.cislo(35, 145), rr.vyber([0, 0, 0, 10, 25, 40]));
  if (A === U(90)) return rovnobeznik(rr, id, u);
  const hledam = rr.vyber<HledanyU>(['beta', 'beta', 'gama', 'delta']);
  const res = rovnobeznikPostup(zapis(A), hledam);
  const B = U(180) - A;
  const rady: RadaUhlu[] =
    hledam === 'gama'
      ? [{ s: B, zprava: 'Úhel $\\gamma$ je protější k úhlu $\\alpha$, ne sousední. Protější úhly rovnoběžníku jsou shodné.' }]
      : [
          { s: A, zprava: `Úhel $${RECKE[hledam]}$ je sousední k úhlu $\\alpha$, ne protější. Sousední úhly mají dohromady $180^\\circ$.` },
        ];
  const skryte = [1, 2, 3].filter((i) => i !== { beta: 1, gama: 2, delta: 3 }[hledam]);
  return priklad(
    id,
    u,
    res,
    `V rovnoběžníku $ABCD$ je $\\alpha = ${texU(A)}$. Vypočítej úhel $${RECKE[hledam]}$.`,
    odpU(res.uhel!, rady),
    'Protější úhly rovnoběžníku jsou shodné. Sousední úhly (u jedné strany) mají dohromady $180^\\circ$.',
    { body: bodyRovnobezniku(st(A), 6, 3.6), uhly: res.uhly.map((x, i) => (i === 0 ? `α = ${textU(x)}` : skryte.includes(i) ? null : `${'αβγδ'[i]} = ?`)), znacky: false },
  );
};

const lichobeznik: Gen = (rr, id, u) => {
  const druh = rr.vyber<DruhL>(['obecny', 'obecny', 'rovnoramenny', 'pravouhly']);
  const minuty = () => rr.vyber([0, 0, 0, 20, 35, 50]);
  let A = U(rr.cislo(45, 80), minuty());
  let B = U(rr.cislo(40, 85), minuty());
  if (druh === 'rovnoramenny') B = A;
  if (druh === 'pravouhly') A = U(90);
  if (druh === 'obecny' && A === B) B += U(3);
  const hledam: HledanyU = druh === 'pravouhly' ? 'gama' : rr.vyber<HledanyU>(['gama', 'delta']);
  const res = lichobeznikPostup(druh, druh === 'pravouhly' ? zapis(B) : zapis(A), druh === 'obecny' ? zapis(B) : undefined, hledam);
  const spatnyRameno = hledam === 'gama' ? U(180) - A : U(180) - B;
  const rady: RadaUhlu[] = [
    { s: druh === 'obecny' ? spatnyRameno : -1, zprava: `Úhel $${RECKE[hledam]}$ leží u ramene ${hledam === 'gama' ? '$BC$ spolu s úhlem $\\beta$' : '$AD$ spolu s úhlem $\\alpha$'}. Doplň do $180^\\circ$ ten úhel, který leží u stejného ramene.` },
    { s: hledam === 'gama' ? B : A, zprava: 'Úhly při jednom rameni nejsou shodné, dohromady mají $180^\\circ$.' },
  ];
  const nazev = { obecny: 'lichoběžníku', rovnoramenny: 'rovnoramenném lichoběžníku', pravouhly: 'pravoúhlém lichoběžníku' }[druh];
  const dane =
    druh === 'obecny' ? `$\\alpha = ${texU(A)}$ a $\\beta = ${texU(B)}$` : druh === 'rovnoramenny' ? `úhel při základně $AB$ má velikost $\\alpha = ${texU(A)}$` : `pravé úhly jsou u vrcholů $A$ a $D$ a $\\beta = ${texU(B)}$`;
  const i = { beta: 1, gama: 2, delta: 3 }[hledam];
  const pop = res.uhly.map((x, k) => (k === i ? `${'αβγδ'[k]} = ?` : (druh === 'obecny' && k < 2) || (druh === 'rovnoramenny' && k === 0) || (druh === 'pravouhly' && k === 1) ? `${'αβγδ'[k]} = ${textU(x)}` : druh === 'pravouhly' && (k === 0 || k === 3) ? '' : null));
  return priklad(
    id,
    u,
    res,
    `V ${druh === 'obecny' ? 'lichoběžníku' : nazev} $ABCD$ se základnami $AB$ a $CD$ ${druh === 'obecny' ? 'je ' : ''}${dane}. Vypočítej úhel $${RECKE[hledam]}$.`,
    odpU(res.uhel!, rady),
    'Úhly při jednom rameni lichoběžníku mají dohromady $180^\\circ$. Rameno $AD$ má úhly $\\alpha$ a $\\delta$, rameno $BC$ úhly $\\beta$ a $\\gamma$.',
    { body: bodyLichobezniku(st(res.uhly[0]), st(res.uhly[1])), uhly: pop, znacky: druh === 'rovnoramenny' },
  );
};

const ctvrtyUhel2: Gen = (rr, id, u) => {
  let a: number;
  let b: number;
  let c: number;
  do {
    a = U(rr.cislo(55, 130), rr.cislo(0, 11) * 5);
    b = U(rr.cislo(55, 130), rr.cislo(0, 11) * 5);
    c = U(rr.cislo(55, 130), rr.cislo(0, 11) * 5);
  } while (U(360) - a - b - c < U(45) || U(360) - a - b - c > U(150) || (a % STUPEN === 0 && b % STUPEN === 0 && c % STUPEN === 0));
  const res = ctvrtyUhelPostup(zapis(a), zapis(b), zapis(c));
  const s3 = a + b + c;
  // typická chyba: zapomenutý půjčený stupeň (360° − 233° 25′ = 127° 35′)
  const pujcka = s3 % STUPEN ? res.uhel! + STUPEN : -1;
  return priklad(
    id,
    u,
    res,
    `Ve čtyřúhelníku $ABCD$ je $\\alpha = ${texU(a)}$, $\\beta = ${texU(b)}$ a $\\gamma = ${texU(c)}$. Vypočítej úhel $\\delta$.`,
    odpU(res.uhel!, [{ s: pujcka, zprava: 'Při odčítání minut sis půjčil/a $1^\\circ = 60\'$, ale zapomněl/a jsi ho ubrat ze stupňů: $360^\\circ = 359^\\circ\\,60\'$.' }]),
    'Sečti tři známé úhly (zvlášť stupně a zvlášť minuty) a odečti součet od $360^\\circ = 359^\\circ\\,60\'$.',
    { body: bodyZUhlu(st(a), st(b), st(c)), uhly: [`α = ${textU(a)}`, `β = ${textU(b)}`, `γ = ${textU(c)}`, 'δ = ?'], znacky: false },
  );
};

/** Popisy rovnoběžníků a lichoběžníků vlastnostmi (strany, úhly, úhlopříčky). */
const POPISY: [string, Druh, string][] = [
  ['Rovnoběžník má všechny strany shodné a žádný pravý úhel.', 'kosočtverec', 'Rovnoběžník bez pravého úhlu je kosoúhlý. Se shodnými stranami je to kosočtverec.'],
  ['Rovnoběžník má pravý úhel a sousední strany různě dlouhé.', 'obdélník', 'Pravý úhel znamená, že všechny úhly jsou pravé. Se sousedními stranami různé délky je to obdélník.'],
  ['Rovnoběžník má pravý úhel a všechny strany shodné.', 'čtverec', 'Pravoúhlý rovnoběžník se shodnými stranami je čtverec.'],
  ['Rovnoběžník nemá pravý úhel a jeho sousední strany jsou různě dlouhé.', 'kosodélník', 'Kosoúhlý rovnoběžník se sousedními stranami různé délky je kosodélník.'],
  ['Rovnoběžník má úhlopříčky stejně dlouhé, ale ne navzájem kolmé.', 'obdélník', 'Stejně dlouhé úhlopříčky mají z rovnoběžníků jen pravoúhlé: čtverec a obdélník. Kolmé úhlopříčky má čtverec, obdélník ne.'],
  ['Rovnoběžník má úhlopříčky navzájem kolmé, ale různě dlouhé.', 'kosočtverec', 'Kolmé úhlopříčky mají z rovnoběžníků jen čtverec a kosočtverec. Stejně dlouhé úhlopříčky má čtverec, kosočtverec ne.'],
  ['Rovnoběžník má úhlopříčky stejně dlouhé a navzájem kolmé.', 'čtverec', 'Stejně dlouhé úhlopříčky má čtverec a obdélník, kolmé čtverec a kosočtverec. Obojí má jen čtverec.'],
  ['Rovnoběžník má úhlopříčky různě dlouhé a ne navzájem kolmé.', 'kosodélník', 'Stejně dlouhé úhlopříčky mají čtverec a obdélník, kolmé čtverec a kosočtverec. Ani jedno nemá kosodélník.'],
  ['Rovnoběžník je souměrný podle obou svých úhlopříček.', 'kosočtverec', 'Podle úhlopříček je souměrný čtverec i kosočtverec. Čtverec má ale ještě dvě další osy. Rovnoběžník se dvěma osami souměrnosti v úhlopříčkách a bez pravých úhlů je kosočtverec.'],
  ['Lichoběžník má shodná ramena.', 'rovnoramenný lichoběžník', 'Lichoběžník se shodnými rameny je rovnoramenný.'],
  ['Lichoběžník má jedno rameno kolmé k základnám.', 'pravoúhlý lichoběžník', 'Rameno kolmé k základnám svírá s oběma základnami pravý úhel. Takový lichoběžník je pravoúhlý.'],
  ['Lichoběžník má stejně dlouhé úhlopříčky.', 'rovnoramenný lichoběžník', 'Stejně dlouhé úhlopříčky má rovnoramenný lichoběžník. Je souměrný podle osy základen, ta zobrazí jednu úhlopříčku na druhou.'],
  ['Lichoběžník má úhly při základně $AB$ shodné.', 'rovnoramenný lichoběžník', 'Shodné úhly při základně má rovnoramenný lichoběžník, je souměrný podle osy základen.'],
  ['Lichoběžník má dva pravé úhly.', 'pravoúhlý lichoběžník', 'Dva pravé úhly leží u ramene kolmého k základnám. Je to pravoúhlý lichoběžník.'],
];

const DRUHY_VOLBY: Druh[] = ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník', 'obecný lichoběžník', 'rovnoramenný lichoběžník', 'pravoúhlý lichoběžník'];

const podleVlastnosti: Gen = (rr, id, u) => {
  const [popis, druh, proc] = rr.vyber(POPISY);
  const lich = LICHOBEZNIKY.includes(druh);
  const moznosti = lich ? LICHOBEZNIKY.map(String) : ROVNOBEZNIKY.map(String);
  return priklad(
    id,
    u,
    vlastni([{ popis: proc }], `\\text{${druh}}`, { slovo: druh }),
    `${popis} Jak se jmenuje?`,
    volba(moznosti, druh),
    lich ? 'Lichoběžník je rovnoramenný, když má shodná ramena, a pravoúhlý, když má rameno kolmé k základnám.' : 'Pravé úhly mají čtverec a obdélník, všechny strany shodné čtverec a kosočtverec. U úhlopříček: stejně dlouhé má čtverec a obdélník, kolmé čtverec a kosočtverec.',
  );
};

const OSY_MOZNOSTI = ['0', '1', '2', '4'];
const osy: Gen = (rr, id, u) => {
  const d = rr.vyber<Druh>(['čtverec', 'obdélník', 'kosočtverec', 'kosodélník', 'rovnoramenný lichoběžník', 'pravoúhlý lichoběžník', 'obecný lichoběžník', 'deltoid']);
  const res = osyPostup(d);
  const n = res.pocet!;
  return priklad(
    id,
    u,
    { ...res, zaverTex: `\\text{${n} ${n === 1 ? 'osa' : n === 0 ? 'os' : n === 4 ? 'osy' : 'osy'} souměrnosti}` },
    `Kolik os souměrnosti má ${d === 'deltoid' ? 'deltoid (dvě dvojice shodných sousedních stran)' : d}?`,
    volba(OSY_MOZNOSTI, String(n)),
    'Osa souměrnosti rozdělí útvar na dvě poloviny, které se po přeložení podél osy přesně překryjí. Zkus osu přes úhlopříčky a přes středy protějších stran.',
    { body: nahodnyUtvar(rr, d), znacky: true },
  );
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const VETY: Record<Exclude<Vlastnost, 'protejsiRovnobezne'>, string> = {
  protejsiShodne: 'protější strany jsou shodné',
  vseStranyShodne: 'všechny strany jsou shodné',
  vsePrave: 'všechny vnitřní úhly jsou pravé',
  protejsiUhlyShodne: 'protější úhly jsou shodné',
  sousedni180: 'každé dva sousední úhly mají dohromady $180^\\circ$',
  pulíSe: 'úhlopříčky se navzájem půlí',
  shodneUhlopricky: 'úhlopříčky jsou stejně dlouhé',
  kolmeUhlopricky: 'úhlopříčky jsou navzájem kolmé',
  pulíUhly: 'úhlopříčky půlí vnitřní úhly',
  stredove: 'je středově souměrný',
};

/** Zdůvodnění, proč vlastnost (ne)platí pro každý útvar daného druhu. */
export function zduvodneni(d: Druh, v: Exclude<Vlastnost, 'protejsiRovnobezne'>): string {
  const ano = TABULKA[d as Exclude<Druh, 'různoběžník'>][v];
  const rovn = ROVNOBEZNIKY.includes(d);
  const D = d[0].toUpperCase() + d.slice(1);
  if (rovn) {
    switch (v) {
      case 'protejsiShodne':
      case 'protejsiUhlyShodne':
      case 'sousedni180':
      case 'pulíSe':
      case 'stredove':
        return `Ano. ${D} je rovnoběžník a tuhle vlastnost má každý rovnoběžník.`;
      case 'vseStranyShodne':
        return ano ? `Ano. ${D} má podle definice shodné sousední strany, a protože protější strany jsou také shodné, jsou shodné všechny čtyři.` : `Ne. ${D} má sousední strany různě dlouhé.`;
      case 'vsePrave':
        return ano ? `Ano. ${D} je pravoúhlý rovnoběžník.` : `Ne. ${D} je kosoúhlý rovnoběžník, má dva ostré a dva tupé úhly.`;
      case 'shodneUhlopricky':
        return ano ? `Ano. Stejně dlouhé úhlopříčky mají pravoúhlé rovnoběžníky, čtverec a obdélník.` : `Ne. Stejně dlouhé úhlopříčky mají z rovnoběžníků jen čtverec a obdélník. ${D} nemá pravé úhly, jedna jeho úhlopříčka je delší.`;
      case 'kolmeUhlopricky':
        return ano ? `Ano. ${D} má všechny strany shodné a je souměrný podle úhlopříček, ty jsou proto navzájem kolmé.` : `Ne. Kolmé úhlopříčky mají z rovnoběžníků jen čtverec a kosočtverec, útvary se všemi stranami shodnými.`;
      case 'pulíUhly':
        return ano ? `Ano. ${D} je souměrný podle svých úhlopříček, každá úhlopříčka proto rozdělí úhel na dvě shodné části.` : `Ne. Vnitřní úhly půlí úhlopříčky jen u čtverce a kosočtverce. U ${d === 'obdélník' ? 'obdélníku' : 'kosodélníku'} je úhlopříčka blíž k delší straně.`;
    }
  }
  // rovnoramenný lichoběžník
  switch (v) {
    case 'shodneUhlopricky':
      return 'Ano. Rovnoramenný lichoběžník je souměrný podle osy základen. Ta zobrazí jednu úhlopříčku na druhou, proto jsou stejně dlouhé.';
    case 'protejsiShodne':
    case 'vseStranyShodne':
      return 'Ne. Ramena jsou shodná, ale základny jsou různě dlouhé. Se stejně dlouhými základnami by to byl rovnoběžník.';
    case 'vsePrave':
      return 'Ne. S pravými úhly by to byl obdélník, ne lichoběžník.';
    case 'protejsiUhlyShodne':
      return 'Ne. V rovnoramenném lichoběžníku je $\\gamma = \\delta = 180^\\circ - \\alpha$, protější úhly $\\alpha$ a $\\gamma$ proto shodné nejsou. Shodné by byly jen pravé úhly, a to by byl obdélník.';
    case 'sousedni180':
      return 'Ne. Součet $180^\\circ$ mají jen úhly při rameni. Úhly při základně jsou shodné a dohromady $180^\\circ$ nedají, pokud nejsou pravé.';
    case 'pulíSe':
      return 'Ne. Úhlopříčky lichoběžníku se navzájem nepůlí. Půlí se jen v rovnoběžníku.';
    case 'kolmeUhlopricky':
      return 'Ne. Úhlopříčky rovnoramenného lichoběžníku mohou být kolmé jen ve zvláštním případě, obecně kolmé nejsou.';
    case 'pulíUhly':
      return 'Ne. Úhlopříčka lichoběžníku vnitřní úhly obecně nepůlí.';
    case 'stredove':
      return 'Ne. Středově souměrné jsou jen rovnoběžníky. Rovnoramenný lichoběžník má osu souměrnosti, ale ne střed.';
  }
}

const vlastnost: Gen = (rr, id, u) => {
  const d = rr.vyber<Druh>([...ROVNOBEZNIKY, 'rovnoramenný lichoběžník']);
  const v = rr.vyber(Object.keys(VETY) as Exclude<Vlastnost, 'protejsiRovnobezne'>[]);
  const ano = TABULKA[d as Exclude<Druh, 'různoběžník'>][v];
  const text = zduvodneni(d, v);
  return priklad(
    id,
    u,
    vlastni([{ popis: text.replace(/^(Ano|Ne)\. /, '') }], `\\text{${ano ? 'Ano' : 'Ne'}}`),
    `Platí pro každý ${d}: ${VETY[v]}?`,
    { typ: 'anoNe', ano },
    'Vzpomeň si na tabulku vlastností. Všechny rovnoběžníky mají shodné protější strany a úhly a úhlopříčky, které se půlí. Stejně dlouhé úhlopříčky mají čtverec a obdélník, kolmé čtverec a kosočtverec.',
    { body: nahodnyUtvar(rr, d), znacky: true, uhlopricky: /úhlopříčk/.test(VETY[v]) },
  );
};

const TVRZENI: [string, boolean, string][] = [
  ['Může mít lichoběžník právě tři pravé úhly?', false, 'Tři pravé úhly mají dohromady $270^\\circ$, na čtvrtý zbývá $360^\\circ - 270^\\circ = 90^\\circ$. Všechny čtyři úhly by byly pravé a byl by to obdélník nebo čtverec.'],
  ['Může mít čtyřúhelník úhly $100^\\circ$, $80^\\circ$, $110^\\circ$ a $80^\\circ$?', false, 'Součet je $100^\\circ + 80^\\circ + 110^\\circ + 80^\\circ = 370^\\circ$. Vnitřní úhly čtyřúhelníku mají dohromady přesně $360^\\circ$.'],
  ['Může mít čtyřúhelník úhly $100^\\circ$, $80^\\circ$, $100^\\circ$ a $80^\\circ$?', true, 'Součet je $100^\\circ + 80^\\circ + 100^\\circ + 80^\\circ = 360^\\circ$. Třeba kosodélník s ostrým úhlem $80^\\circ$.'],
  ['Má čtverec všechny vlastnosti obdélníku?', true, 'Ano. Čtverec má pravé úhly, shodné protější strany i stejně dlouhé úhlopříčky, které se půlí. Navíc má shodné i sousední strany.'],
  ['Má čtverec všechny vlastnosti kosočtverce?', true, 'Ano. Čtverec má všechny strany shodné a kolmé úhlopříčky, které půlí jeho úhly. Navíc má pravé úhly.'],
  ['Může mít rovnoběžník právě jeden pravý úhel?', false, 'Sousední úhly rovnoběžníku mají dohromady $180^\\circ$. K pravému úhlu patří sousední úhel $180^\\circ - 90^\\circ = 90^\\circ$, takže pravé jsou všechny.'],
  ['Může mít rovnoběžník tři ostré úhly?', false, 'Protější úhly rovnoběžníku jsou shodné a sousední dají $180^\\circ$. Když je jeden úhel ostrý, sousední je tupý. Rovnoběžník má buď čtyři pravé úhly, nebo dva ostré a dva tupé.'],
  ['Je každý rovnoběžník středově souměrný?', true, 'Ano. Střed souměrnosti je průsečík úhlopříček. Úhlopříčky se v něm půlí, proto se každý vrchol zobrazí na protější vrchol.'],
  ['Musí být čtyřúhelník se středem souměrnosti rovnoběžník?', true, 'Ano. Středová souměrnost zobrazí každou stranu na protější rovnoběžnou stranu. Čtyřúhelník je rovnoběžník právě tehdy, když má střed souměrnosti.'],
  ['Mohou se úhlopříčky lichoběžníku navzájem půlit?', false, 'Ne. Čtyřúhelník, jehož úhlopříčky se půlí, je vždy rovnoběžník. Lichoběžník má rovnoběžnou jen jednu dvojici stran.'],
  ['Může mít čtyřúhelník navzájem kolmé úhlopříčky a přitom nebýt rovnoběžník?', true, 'Ano, třeba deltoid. Má dvě dvojice shodných sousedních stran, kolmé úhlopříčky a žádné rovnoběžné strany.'],
  ['Může mít čtyřúhelník stejně dlouhé úhlopříčky a přitom nebýt rovnoběžník?', true, 'Ano, třeba rovnoramenný lichoběžník. Je souměrný podle osy základen, a proto má stejně dlouhé úhlopříčky.'],
  ['Má pravoúhlý lichoběžník dva pravé úhly?', true, 'Ano. Rameno kolmé k jedné základně je kolmé i ke druhé, základny jsou rovnoběžné. U tohoto ramene jsou dva pravé úhly.'],
  ['Může mít čtyřúhelník vnitřní úhel větší než $180^\\circ$?', true, 'Ano, nekonvexní čtyřúhelník má jeden vrchol „vmáčknutý“ dovnitř. Úhel u něj je větší než $180^\\circ$. Součet všech čtyř úhlů je i tak $360^\\circ$.'],
  ['Je kosodélník osově souměrný?', false, 'Ne. Ať kosodélník přeložíš podél úhlopříčky, nebo podél spojnice středů stran, poloviny se nepřekryjí. Je jen středově souměrný.'],
  ['Může mít lichoběžník všechny strany různě dlouhé?', true, 'Ano. Obecný lichoběžník má různé základny i různá ramena.'],
  ['Je rovnoběžník, který má pravý úhel a všechny strany shodné, čtverec?', true, 'Ano. Pravý úhel znamená, že pravé jsou všechny úhly. Se shodnými stranami je to čtverec.'],
  ['Mohou mít úhly rovnoramenného lichoběžníku velikosti $70^\\circ$, $70^\\circ$, $110^\\circ$ a $110^\\circ$?', true, 'Ano. Úhly při základnách jsou shodné ($70^\\circ$ a $110^\\circ$), úhly při rameni dají $70^\\circ + 110^\\circ = 180^\\circ$ a součet je $360^\\circ$.'],
  ['Mohou mít dva sousední úhly rovnoběžníku velikosti $70^\\circ$ a $120^\\circ$?', false, 'Sousední úhly rovnoběžníku mají dohromady $180^\\circ$, ale $70^\\circ + 120^\\circ = 190^\\circ$.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [otazka, ano, proc] = rr.vyber(TVRZENI);
  const res = vlastni([{ popis: proc }], `\\text{${ano ? 'Ano' : 'Ne'}}`);
  return { id, uroven: u, pokyn: otazka, zadaniTex: '', zobrazeniTex: '', odpoved: { typ: 'anoNe', ano }, reseni: [{ reseni: res }], napoveda: 'Vzpomeň si: součet úhlů $360^\\circ$, u rovnoběžníku shodné protější úhly a sousední dohromady $180^\\circ$, u lichoběžníku $180^\\circ$ při každém rameni.' };
};

const uhlopricky: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.55) {
    let A: number;
    do A = U(rr.cislo(40, 140), rr.vyber([0, 0, 20, 40]));
    while (A === U(90));
    const hledam = rr.vyber(['AC', 'BD'] as const);
    const res = kosoctverecPostup(zapis(A), hledam);
    const ostatni = hledam === 'AC' ? (U(180) - A) / 2 : A / 2;
    return priklad(
      id,
      u,
      res,
      `Kosočtverec $ABCD$ má úhel $\\alpha = ${texU(A)}$. Jaký úhel svírá úhlopříčka $${hledam}$ se stranou $AB$?`,
      odpU(res.uhel!, [
        { s: hledam === 'AC' ? A : U(180) - A, zprava: 'Úhlopříčka kosočtverce půlí vnitřní úhel. Ještě vyděl dvěma.' },
        { s: ostatni, zprava: hledam === 'AC' ? 'To je úhel úhlopříčky $BD$ u vrcholu $B$. Úhlopříčka $AC$ vychází z vrcholu $A$ a půlí úhel $\\alpha$.' : 'To je úhel úhlopříčky $AC$ u vrcholu $A$. Úhlopříčka $BD$ vychází z vrcholu $B$ a půlí úhel $\\beta$.' },
      ]),
      'Úhlopříčky kosočtverce půlí jeho vnitřní úhly. Úhlopříčka $AC$ půlí úhel $\\alpha$, úhlopříčka $BD$ úhel $\\beta = 180^\\circ - \\alpha$.',
      { body: bodyRovnobezniku(st(A), 5, 5), uhly: [`α = ${textU(A)}`, null, null, null], uhlopricky: hledam, oblouky: [hledam === 'AC' ? { v: 0, p: 1, q: 2, popisek: '?' } : { v: 1, p: 0, q: 3, popisek: '?' }] },
    );
  }
  const F = U(rr.cislo(22, 62), rr.vyber([0, 0, 15, 30, 45]));
  const res = obdelnikPostup(zapis(F));
  const t = 6 * Math.tan((st(F) * Math.PI) / 180);
  return priklad(
    id,
    u,
    res,
    `Úhlopříčka $AC$ obdélníku $ABCD$ svírá se stranou $AB$ úhel $\\varphi = ${texU(F)}$. Úhlopříčky se protínají v bodě $S$. Jak velký je úhel $ASB$?`,
    odpU(res.uhel!, [
      { s: U(180) - F, zprava: 'Trojúhelník $ABS$ má dva shodné úhly při základně $AB$, oba mají $\\varphi$. Odečti od $180^\\circ$ oba.' },
      { s: U(90) - F, zprava: 'Úhlopříčky obdélníku nejsou kolmé. Trojúhelník $ABS$ je rovnoramenný, úhly při $AB$ jsou oba $\\varphi$.' },
      { s: 2 * F, zprava: 'To je úhel $BSC$, vedlejší k hledanému úhlu $ASB$.' },
    ]),
    'Úhlopříčky obdélníku jsou stejně dlouhé a půlí se. Trojúhelník $ABS$ je proto rovnoramenný a úhly při základně $AB$ jsou shodné.',
    { body: [[0, 0], [6, 0], [6, t], [0, t]], uhlopricky: true, stredS: true, oblouky: [{ v: 0, p: 1, q: 2, popisek: `φ = ${textU(F)}` }, { v: 4, p: 0, q: 1, popisek: '?' }] },
  );
};

/** Délka do zadání: „4,5“. */
const t = (x: R) => textR(x);

const SLOVNI: Gen[] = [
  // rám: stejně dlouhé úhlopříčky
  (rr, id, u) => {
    // strany a úhlopříčka obdélníku z Pythagorejské trojice; u kosodélníku se stejnými stranami
    // platí e² + f² = 2 · (a² + b²), druhou úhlopříčku zaokrouhlíme na celé cm (měření)
    const [a, b, c] = rr.vyber([
      [120, 90, 150],
      [80, 60, 100],
      [120, 50, 130],
      [100, 75, 125],
      [160, 120, 200],
    ]);
    const ano = rr.dalsi() < 0.5;
    const e = ano ? c : c + rr.cislo(2, 5);
    const f = ano ? c : Math.round(Math.sqrt(2 * (a * a + b * b) - e * e));
    const kroky: Krok[] = [
      { popis: 'Protější lišty jsou stejně dlouhé, rám je tedy rovnoběžník. Úhlopříčky každého rovnoběžníku se půlí.' },
      { popis: 'Stejně dlouhé úhlopříčky mají z rovnoběžníků jen ty pravoúhlé: obdélník a čtverec.' },
      { popis: ano ? `Úhlopříčky měří obě $${e}$ cm. Rám je pravoúhlý.` : `Úhlopříčky měří $${e}$ cm a $${f}$ cm, nejsou stejné. Rám je kosoúhlý, je to kosodélník.` },
    ];
    return slovniP(
      id,
      u,
      `Truhlář sbil rám okna ze dvou lišt dlouhých ${a} cm a dvou lišt dlouhých ${b} cm, protější lišty jsou stejně dlouhé. Aby měl rám v rozích pravé úhly, změřil obě úhlopříčky: ${e} cm a ${f} cm. Má rám pravé úhly?`,
      vlastni(kroky, `\\text{${ano ? 'Ano, rám má pravé úhly.' : 'Ne, rám pravé úhly nemá.'}}`),
      { typ: 'anoNe', ano },
      'Rám se stejně dlouhými protějšími lištami je rovnoběžník. Který rovnoběžník má stejně dlouhé úhlopříčky?',
    );
  },
  // kosočtverečná dlaždice
  (rr, id, u) => {
    const A = U(rr.vyber([36, 40, 45, 54, 60, 72]));
    const res = rovnobeznikPostup(zapis(A), 'beta');
    return slovniP(
      id,
      u,
      `Dlaždice má tvar kosočtverce. Jeho ostrý úhel měří $${texU(A)}$. Jak velký je tupý úhel dlaždice?`,
      res,
      odpU(res.uhel!, [{ s: U(360) - A, zprava: 'Sousední úhly kosočtverce mají dohromady $180^\\circ$, ne $360^\\circ$.' }]),
      'Kosočtverec je rovnoběžník. Ostrý a tupý úhel jsou sousední, mají dohromady $180^\\circ$.',
      { body: bodyRovnobezniku(st(A), 5, 5), uhly: [`α = ${textU(A)}`, 'β = ?', null, null] },
    );
  },
  // štít domu: rovnoramenný lichoběžník
  (rr, id, u) => {
    const A = U(rr.cislo(48, 75));
    const res = lichobeznikPostup('rovnoramenny', zapis(A), undefined, 'delta');
    return slovniP(
      id,
      u,
      `Průčelí chaty má tvar rovnoramenného lichoběžníku: dole je široké, nahoře užší a obě šikmé hrany jsou stejně dlouhé. Šikmá hrana svírá se spodní hranou úhel $${texU(A)}$. Jaký úhel svírá šikmá hrana s horní hranou průčelí?`,
      res,
      odpU(res.uhel!, [{ s: A, zprava: 'Shodné jsou úhly při téže základně. Úhel u horní a u spodní hrany leží u stejného ramene, mají dohromady $180^\\circ$.' }]),
      'Spodní a horní hrana jsou základny, šikmé hrany ramena. Úhly při jednom rameni mají dohromady $180^\\circ$.',
      { body: bodyLichobezniku(st(A), st(A)), uhly: [`α = ${textU(A)}`, null, null, 'δ = ?'], znacky: true },
    );
  },
  // pozemek: čtvrtý úhel se stupni a minutami
  (rr, id, u) => {
    let a: number;
    let b: number;
    let c: number;
    do {
      a = U(rr.cislo(70, 110), rr.cislo(0, 5) * 10);
      b = U(rr.cislo(70, 110), rr.cislo(0, 5) * 10);
      c = U(rr.cislo(70, 110), rr.cislo(0, 5) * 10);
    } while (U(360) - a - b - c < U(60) || U(360) - a - b - c > U(130));
    const res = ctvrtyUhelPostup(zapis(a), zapis(b), zapis(c));
    return slovniP(
      id,
      u,
      `Pozemek má tvar čtyřúhelníku $ABCD$. Geodet změřil v rozích $A$, $B$ a $C$ úhly $${texU(a)}$, $${texU(b)}$ a $${texU(c)}$. Jaký úhel naměří v rohu $D$?`,
      res,
      odpU(res.uhel!, [{ s: a + b + c < U(180) ? U(180) - a - b - c : -1, zprava: RADA_360 }, { s: (a + b + c) % STUPEN ? res.uhel! + STUPEN : -1, zprava: 'Při odčítání minut sis půjčil/a $1^\\circ = 60\'$, ale zapomněl/a jsi ho ubrat ze stupňů.' }]),
      'Součet vnitřních úhlů čtyřúhelníku je $360^\\circ$.',
      { body: bodyZUhlu(st(a), st(b), st(c)), uhly: [textU(a), textU(b), textU(c), '?'], znacky: false },
    );
  },
  // úhly v poměru
  (rr, id, u) => {
    const pom = rr.vyber([
      [1, 2, 3, 4],
      [2, 3, 3, 4],
      [3, 4, 5, 6],
      [2, 3, 4, 6],
      [4, 5, 6, 9],
      [1, 2, 2, 3],
      [3, 3, 4, 5],
    ]);
    const n = pom.reduce((x, y) => x + y, 0);
    const dil = 360 / n;
    const max = Math.max(...pom);
    const vysl = U(max * dil);
    const kroky: Krok[] = [
      { popis: 'Vnitřní úhly čtyřúhelníku mají dohromady $360^\\circ$. Sečti díly poměru:', latex: `${pom.join(' + ')} = ${n}` },
      { popis: 'Jeden díl:', latex: `360^\\circ : ${n} = ${dil}^\\circ` },
      { popis: `Největší úhel má ${max} ${max < 5 ? 'díly' : 'dílů'}:`, latex: `${max} \\cdot ${dil}^\\circ = ${max * dil}^\\circ` },
      { popis: 'Kontrola: všechny úhly dohromady.', latex: `${pom.map((k) => `${k * dil}^\\circ`).join(' + ')} = 360^\\circ` },
    ];
    const res = vlastni(kroky, `\\text{největší úhel} = ${max} \\cdot ${dil}^\\circ = ${max * dil}^\\circ`, { uhel: vysl });
    return slovniP(
      id,
      u,
      `Vnitřní úhly čtyřúhelníku jsou v poměru $${pom.join(' : ')}$. Jak velký je největší z nich?`,
      res,
      odpU(vysl, [{ s: U((max * 180) / n), zprava: RADA_360 }, { s: U(dil), zprava: 'To je jeden díl. Největší úhel má víc dílů.' }]),
      'Sečti díly poměru a rozděl jimi $360^\\circ$. Pak vynásob počtem dílů největšího úhlu.',
    );
  },
  // rovnoběžník: jeden úhel o d větší
  (rr, id, u) => {
    const d = rr.cislo(2, 14) * 10;
    const a = U((180 - d) / 2);
    const kroky: Krok[] = [
      { popis: 'Dva různé úhly rovnoběžníku jsou sousední (protější jsou shodné). Sousední úhly mají dohromady $180^\\circ$.' },
      { popis: `Tupý úhel je o $${d}^\\circ$ větší. Ten rozdíl nejdřív odečti od součtu:`, latex: `180^\\circ - ${d}^\\circ = ${180 - d}^\\circ` },
      { popis: 'Zbytek se rozdělí na dva stejné díly, to je ostrý úhel:', latex: `${180 - d}^\\circ : 2 = ${texU(a)}` },
      { popis: 'Kontrola:', latex: `${texU(a)} + ${texU(a + U(d))} = 180^\\circ` },
    ];
    const res = vlastni(kroky, `\\alpha = ${texU(a)}`, { uhel: a });
    return slovniP(
      id,
      u,
      `V rovnoběžníku je tupý úhel o $${d}^\\circ$ větší než ostrý úhel. Jak velký je ostrý úhel?`,
      res,
      odpU(a, [
        { s: a + U(d), zprava: 'To je tupý úhel. Hledáš ostrý.' },
        { s: (U(360) - U(d)) / 2 < U(180) ? (U(360) - U(d)) / 2 : -1, zprava: 'Ostrý a tupý úhel jsou sousední, dohromady mají $180^\\circ$, ne $360^\\circ$.' },
      ]),
      'Ostrý a tupý úhel rovnoběžníku jsou sousední, mají dohromady $180^\\circ$. Od součtu odečti rozdíl a výsledek vyděl dvěma.',
      { body: bodyRovnobezniku(st(a), 6, 3.6), uhly: ['α = ?', null, null, null] },
    );
  },
  // plot kolem zahrady tvaru rovnoběžníku
  (rr, id, u) => {
    const a = r(rr.cislo(150, 380), 10);
    const b = r(rr.cislo(80, 240), 10);
    const res = obvodPostup('rovnobeznik', strR(a), strR(b));
    const o = res.delka!;
    return slovniP(
      id,
      u,
      `Zahrada má tvar rovnoběžníku se stranami ${t(a)} m a ${t(b)} m. Kolik metrů pletiva je potřeba na plot kolem celé zahrady?`,
      { ...res, zaverTex: `${res.zaverTex}\\ \\text{m}` },
      odpDelka(o, 'm', [[r(a.c * b.j + b.c * a.j, a.j * b.j), 'To jsou jen dvě strany. Rovnoběžník má čtyři strany, protější jsou shodné.']]),
      'Protější strany rovnoběžníku jsou shodné. Obvod je $2 \\cdot (a + b)$.',
      { body: bodyRovnobezniku(64, 6, 3.6), strany: [`${t(a)} m`, null, null, `${t(b)} m`] },
      'm',
    );
  },
  // drát na kosočtverec
  (rr, id, u) => {
    const o = r(rr.cislo(6, 30) * 2, 1);
    const res = obvodPostup('stranaKosoctverce', strR(o));
    return slovniP(
      id,
      u,
      `Z drátu dlouhého ${t(o)} cm ohne Eliška kosočtverec. Drát spotřebuje celý. Jak dlouhá bude strana kosočtverce?`,
      { ...res, zaverTex: `${res.zaverTex}\\ \\text{cm}` },
      odpDelka(res.delka!, 'cm', [[r(o.c, 2n), 'Kosočtverec má čtyři shodné strany, ne dvě. Děl čtyřmi.']]),
      'Kosočtverec má všechny čtyři strany shodné. Délku drátu vyděl čtyřmi.',
      { body: bodyRovnobezniku(60, 5, 5), strany: ['a = ?', null, null, null], znacky: true },
      'cm',
    );
  },
  // vlajka s úhlopříčkami
  (rr, id, u) => {
    const F = U(rr.vyber([25, 30, 32, 34, 35, 36, 38, 40]));
    const res = obdelnikPostup(zapis(F));
    const tg = 6 * Math.tan((st(F) * Math.PI) / 180);
    return slovniP(
      id,
      u,
      `Na obdélníkové vlajce jsou namalované obě úhlopříčky. Každá svírá s delší stranou vlajky úhel $${texU(F)}$. Úhlopříčky se protínají ve středu vlajky $S$. Jak velký je úhel $ASB$, kde $A$ a $B$ jsou dolní rohy vlajky?`,
      res,
      odpU(res.uhel!, [{ s: U(90) - F, zprava: 'Úhlopříčky obdélníku nejsou kolmé. Trojúhelník $ABS$ je rovnoramenný, oba úhly při $AB$ mají ' + `$${texU(F)}$.` }, { s: 2 * F, zprava: 'To je úhel $BSC$, vedlejší k úhlu $ASB$.' }]),
      'Úhlopříčky obdélníku jsou stejně dlouhé a půlí se. Trojúhelník $ABS$ je rovnoramenný.',
      { body: [[0, 0], [6, 0], [6, tg], [0, tg]], uhlopricky: true, stredS: true, oblouky: [{ v: 0, p: 1, q: 2, popisek: textU(F) }, { v: 4, p: 0, q: 1, popisek: '?' }] },
    );
  },
  // zahradní mřížka z kosočtverců
  (rr, id, u) => {
    const A = U(rr.vyber([50, 56, 64, 70, 76]));
    const res = kosoctverecPostup(zapis(A), 'AC');
    return slovniP(
      id,
      u,
      `Zahradní mřížka je z latěk, které tvoří kosočtverce. Laťky svírají ostrý úhel $${texU(A)}$. Vodorovný drát vede mřížkou přes protější vrcholy kosočtverců, tedy po úhlopříčce, která půlí ostrý úhel. Jaký úhel svírá drát s laťkou?`,
      res,
      odpU(res.uhel!, [{ s: A, zprava: 'Úhlopříčka kosočtverce půlí vnitřní úhel. Ještě vyděl dvěma.' }]),
      'Úhlopříčky kosočtverce půlí jeho vnitřní úhly.',
      { body: bodyRovnobezniku(st(A), 5, 5), uhly: [textU(A), null, null, null], uhlopricky: 'AC', oblouky: [{ v: 0, p: 1, q: 2, popisek: '?' }] },
    );
  },
];

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['pojmenuj', 0.3, pojmenuj],
    ['skupina', 0.22, skupina],
    ['ctvrtyUhel', 0.26, ctvrtyUhel1],
    ['pojmy', 0.22, pojmy],
  ],
  2: [
    ['rovnobeznik', 0.21, rovnobeznik],
    ['lichobeznik', 0.21, lichobeznik],
    ['ctvrtyUhel', 0.18, ctvrtyUhel2],
    ['podleVlastnosti', 0.22, podleVlastnosti],
    ['osy', 0.18, osy],
  ],
  3: [
    ['vlastnost', 0.2, vlastnost],
    ['tvrzeni', 0.17, tvrzeni],
    ['uhlopricky', 0.18, uhlopricky],
    ['slovni', 0.45, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `ct${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const POCET_TVRZENI = TVRZENI.length;
export const POCET_POPISU = POPISY.length;
export { POPISY, TVRZENI, VETY };
/** Pro testy: konkrétní slovní úloha. */
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rr0(seed), `ct3-slovni${i}-${seed}`, 3);
const rr0 = (seed: number) => rng(seed);
