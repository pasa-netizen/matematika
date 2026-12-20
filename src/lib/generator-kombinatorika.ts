// Generátor příkladů k tématu 2.43 (kombinatorika). Úrovně podle metodické podpory RVP ZV 2025
// u MAT-MAT-004-ZV9-014 „Vyhledá všechny prvky nebo skupiny prvků, které splňují dané podmínky.“:
//   Na začátku: „Určí a zdůvodní všechny možnosti splňující více podmínek. Pracuje s negací (nesplňuje danou
//     podmínku).“: čísla podle dvou podmínek, dvě skupiny s překryvem (florbal a tenis jako v ilustrativní
//     úloze RVP), dvě volby za sebou (svačina, oblečení) a jejich výpis;
//   Na cestě: „Najde vhodný organizační princip pro danou situaci … Reprezentuje situaci vhodným způsobem,
//     např. stromovým grafem.“: tři volby za sebou, turnaj každý s každým, kódy a zámky (s opakováním),
//     pořadí na stupních vítězů (bez opakování), který výpočet se hodí, čtení ze stromového diagramu;
//   Splněno: „Systematicky vypíše všechny možné výsledky … buď s vrácením vybraného předmětu do sady, nebo
//     bez jeho vrácení.“: výpis tahů s vracením i bez vracení, výběr dvojice bez ohledu na pořadí, tah
//     dvou kuliček ze sáčku (jako ilustrativní úloha RVP), čísla z číslic s podmínkou, negace „aspoň jeden“.
// Výpočty dělá knihovna kombinatorika.ts.

import {
  asponPostup,
  cislaPodminek,
  cislaPostup,
  oblastiVenn,
  podminkyPostup,
  sacekPostup,
  soucinPostup,
  strom,
  textVysledku,
  vennPostup,
  vyberPostup,
  vybery,
  vysledkySacku,
  kombinaceSkupin,
  type OtazkaVenn,
  type Podminka,
  type PodminkaCisla,
  type ReseniK,
  type Skupina,
} from './kombinatorika.ts';
import { tx } from './statistika.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';
import { odpCislo, priklad, zamichej, type Rng } from './generator-prumer.ts';

type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

/** 1 žák, 2–4 žáci, 5 žáků */
const zaci = (n: number) => `${n} ${n === 1 ? 'žák' : n <= 4 ? 'žáci' : 'žáků'}`;
/** sloveso ve shodě s číslovkou: 2–4 množné číslo, jinak jednotné */
const sl = (n: number, j: string, m: string) => (n >= 2 && n <= 4 ? m : j);
/** 2 druhy, 5 druhů */
const druhy = (n: number, t = 'druhy') => (n <= 4 ? t : t === 'barvy' ? 'barev' : 'druhů');
const PODMINKY_2P: Record<PodminkaCisla, string> = { sude: 'sudých', liche: 'lichých', delitelne5: 'pěti dělitelných' };
const sez = (a: (string | number)[]) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} a ${a[a.length - 1]}`);

/** Odpověď výpis: výsledky jako text, symboly sady. */
function odpVypis(vys: string[][], symboly: string[], poradi: boolean): Odpoved {
  const v = vys.map((x) => x.join(''));
  return { typ: 'vypis', vysledky: v, symboly, poradi, tex: `\\text{${v.join(', ')}}` };
}
/** Postup zakončený výpisem: poslední řádek je výpis, aby seděl s odpovědí. */
function sVypisem(r: ReseniK, o: Odpoved): ReseniK {
  if (o.typ !== 'vypis') return r;
  r.kroky.push({ popis: `Všech ${o.vysledky.length} výsledků: ${o.vysledky.join(', ')}.` });
  r.zaverTex = o.tex;
  return r;
}

// ---------------------------------------------------------------------------
// Úroveň 1

const podminky: Gen = (rr, id, u) => {
  for (;;) {
    let od: number;
    let doo: number;
    let p: Podminka[];
    let veta: string;
    if (rr.dalsi() < 0.5) {
      od = 1;
      doo = rr.vyber([30, 40, 50, 60]);
      const a = rr.vyber([3, 4, 5, 6]);
      const b = rr.vyber([2, 3, 4, 5].filter((x) => x !== a && a % x !== 0 && x % a !== 0));
      if (b === undefined) continue;
      p = [{ druh: 'nasobek', d: a }, { druh: 'neniNasobek', d: b }];
      veta = `Vypiš všechna čísla od 1 do ${doo}, která jsou dělitelná ${a}, ale nejsou dělitelná ${b}.`;
    } else {
      od = 10;
      doo = 99;
      const s = rr.cislo(4, 11);
      const druh = rr.vyber(['sude', 'liche', 'ruzneCifry'] as const);
      p = [{ druh: 'cifSoucet', s }, { druh }];
      veta = `Vypiš všechna dvojciferná čísla, která mají ciferný součet ${s} a ${druh === 'sude' ? 'jsou sudá' : druh === 'liche' ? 'jsou lichá' : 'nemají dvě stejné číslice'}.`;
    }
    const c = cislaPodminek(od, doo, p);
    if (c.length < 3 || c.length > 9) continue;
    const r = podminkyPostup(od, doo, p);
    return priklad(id, u, veta, r, { typ: 'seznam', hodnoty: c }, 'Začni první podmínkou a vypiš všechna čísla, která ji splňují. Pak škrtni ta, která nesplňují druhou podmínku.');
  }
};

interface KontextVenn {
  mnoziny: [string, string];
  veta: (c: number, aNeboB: number, b: number, ab: number) => string;
  otazky: Partial<Record<OtazkaVenn, string>>;
  kdo: string;
  jednotka: string;
}
const VENN: KontextVenn[] = [
  {
    mnoziny: ['florbal', 'tenis'],
    veta: (c, x, b, ab) => `Ve třídě je ${zaci(c)}. Florbal nebo tenis ${sl(x, 'hraje', 'hrají')} ${zaci(x)}, tenis ${sl(b, 'hraje', 'hrají')} ${zaci(b)} a ${ab} z nich ${sl(ab, 'hraje', 'hrají')} oba sporty.`,
    otazky: { jenA: 'Kolik žáků hraje jen florbal?', ani: 'Kolik žáků nehraje ani florbal, ani tenis?', neB: 'Kolik žáků nehraje tenis?', jenJedna: 'Kolik žáků hraje jen jeden z těchto sportů?' },
    kdo: 'žáků',
    jednotka: 'žáků',
  },
  {
    mnoziny: ['angličtina', 'němčina'],
    veta: (c, x, b, ab) => `Na kurzy jazyků se ve škole zapsalo ${c} dospělých. Angličtinu nebo němčinu se učí ${x}, němčinu ${b} a ${ab} z nich se ${sl(ab, 'učí', 'učí')} oba jazyky. Ostatní se učí jiný jazyk.`,
    otazky: { jenA: 'Kolik z nich se učí jen angličtinu?', ani: 'Kolik z nich se neučí ani angličtinu, ani němčinu?', neB: 'Kolik z nich se neučí němčinu?', jenJedna: 'Kolik z nich se učí jen jeden z těchto dvou jazyků?' },
    kdo: 'dospělých',
    jednotka: 'lidí',
  },
  {
    mnoziny: ['pes', 'kočka'],
    veta: (c, x, b, ab) => `Ve třídě je ${zaci(c)}. Psa nebo kočku má doma ${zaci(x)}, kočku ${zaci(b)} a ${ab} z nich ${sl(ab, 'má', 'mají')} psa i kočku.`,
    otazky: { jenA: 'Kolik žáků má jen psa?', ani: 'Kolik žáků nemá ani psa, ani kočku?', neB: 'Kolik žáků nemá kočku?', jenJedna: 'Kolik žáků má jen jedno z těchto zvířat?' },
    kdo: 'žáků',
    jednotka: 'žáků',
  },
];

const venn: Gen = (rr, id, u) => {
  for (;;) {
    const k = rr.vyber(VENN);
    const c = rr.cislo(18, 32);
    const ab = rr.cislo(1, 6);
    const b = rr.cislo(ab + 3, ab + 12);
    const jenA = rr.cislo(3, 12);
    const x = jenA + b;
    if (x >= c - 1) continue;
    const v = { mnoziny: k.mnoziny, celkem: c, aNeboB: x, b, ab };
    oblastiVenn(v);
    const q = rr.vyber(['jenA', 'ani', 'neB', 'jenJedna'] as OtazkaVenn[]);
    const r = vennPostup(v, q, { kdo: k.kdo });
    return priklad(id, u, `${k.veta(c, x, b, ab)} ${k.otazky[q]}`, r, odpCislo(r.pocet), 'Nakresli si dvě překrývající se skupiny (Vennův diagram). Začni prostředkem, tedy těmi, kdo mají obojí.', undefined, k.jednotka);
  }
};

interface KontextSoucin {
  veta: (p: number[]) => string;
  skupiny: { nazev: string; moznosti: string[] }[];
  jednotka?: string;
}
const DVE: KontextSoucin[] = [
  {
    veta: ([a, b]) => `V bufetu mají ${a} ${druhy(a)} pečiva a ${b} ${druhy(b)} pití. Kolik různých svačin (jedno pečivo a jedno pití) si můžeš koupit?`,
    skupiny: [
      { nazev: 'pečivo', moznosti: ['rohlík', 'bageta', 'kobliha', 'houska', 'loupák', 'kaiserka'] },
      { nazev: 'pití', moznosti: ['čaj', 'džus', 'mléko', 'kakao', 'voda', 'limo'] },
    ],
    jednotka: 'svačin',
  },
  {
    veta: ([a, b]) => `Eliška má ${a} ${a <= 4 ? 'trička' : 'triček'} a ${b} ${b <= 4 ? 'sukně' : 'sukní'}. Kolika různými způsoby se může obléct (jedno tričko a jedna sukně)?`,
    skupiny: [
      { nazev: 'tričko', moznosti: ['bílé', 'modré', 'žluté', 'zelené', 'černé', 'růžové'] },
      { nazev: 'sukně', moznosti: ['džínová', 'černá', 'kostkovaná', 'modrá', 'hnědá', 'bílá'] },
    ],
    jednotka: 'způsobů',
  },
  {
    veta: ([a, b]) => `Do soutěže se přihlásilo ${a} ${a <= 4 ? 'dívky' : 'dívek'} a ${b} ${b <= 4 ? 'chlapci' : 'chlapců'}. Kolik různých smíšených dvojic (jedna dívka a jeden chlapec) z nich jde sestavit?`,
    skupiny: [
      { nazev: 'dívka', moznosti: ['Ema', 'Ája', 'Bára', 'Dana', 'Eva', 'Iva'] },
      { nazev: 'chlapec', moznosti: ['Adam', 'Petr', 'Jan', 'Ota', 'Max', 'Tom'] },
    ],
    jednotka: 'dvojic',
  },
];

const soucinG = (k: KontextSoucin, rr: Rng, id: string, u: Uroven, lo: number, hi: number) => {
  const p = k.skupiny.map(() => rr.cislo(lo, hi));
  const sk: Skupina[] = k.skupiny.map((s, i) => ({ nazev: s.nazev, moznosti: s.moznosti.slice(0, p[i]) }));
  const r = soucinPostup(sk);
  return priklad(id, u, k.veta(p), r, odpCislo(r.pocet), 'Nakresli stromový diagram, nebo si rozmysli: ke každé možnosti z první skupiny patří kterákoli možnost z druhé skupiny.', undefined, k.jednotka);
};
const soucinDva: Gen = (rr, id, u) => soucinG(rr.vyber(DVE), rr, id, u, 2, 6);

interface KontextVypis {
  veta: string;
  kroky: [string, string];
  skupiny: [string, string][][];
}
const VYPISY: KontextVypis[] = [
  {
    kroky: ['1. hod', '2. hod'],
    veta: 'Hodíš dvakrát mincí. Každý hod skončí lícem (L), nebo rubem (R). Vypiš všechny možné výsledky, například LR (nejdřív líc, pak rub).',
    skupiny: [
      [
        ['L', 'líc'],
        ['R', 'rub'],
      ],
      [
        ['L', 'líc'],
        ['R', 'rub'],
      ],
    ],
  },
  {
    kroky: ['obal', 'příchuť'],
    veta: 'Ke zmrzlině si vybereš kornout (K), nebo kelímek (P) a jednu příchuť: vanilka (V), čokoláda (Č), nebo jahoda (J). Vypiš všechny možnosti, například KV.',
    skupiny: [
      [
        ['K', 'kornout'],
        ['P', 'kelímek'],
      ],
      [
        ['V', 'vanilka'],
        ['Č', 'čokoláda'],
        ['J', 'jahoda'],
      ],
    ],
  },
  {
    kroky: ['polévka', 'hlavní jídlo'],
    veta: 'Na oběd je polévka hovězí (H), nebo zeleninová (Z) a hlavní jídlo řízek (Ř), knedlíky (K), nebo těstoviny (T). Vypiš všechny obědy (polévka a hlavní jídlo), například HŘ.',
    skupiny: [
      [
        ['H', 'hovězí'],
        ['Z', 'zeleninová'],
      ],
      [
        ['Ř', 'řízek'],
        ['K', 'knedlíky'],
        ['T', 'těstoviny'],
      ],
    ],
  },
  {
    kroky: ['kolo', 'mince'],
    veta: 'Kolo štěstí má tři pole: 1, 2 a 3. Roztočíš ho a pak hodíš mincí: líc (L), nebo rub (R). Vypiš všechny možné výsledky, například 1L.',
    skupiny: [
      [
        ['1', '1'],
        ['2', '2'],
        ['3', '3'],
      ],
      [
        ['L', 'líc'],
        ['R', 'rub'],
      ],
    ],
  },
];

const vypisSoucin: Gen = (rr, id, u) => {
  const k = rr.vyber(VYPISY);
  const sk: Skupina[] = k.skupiny.map((s, i) => ({ nazev: k.kroky[i], moznosti: s.map(([z]) => z) }));
  const r = soucinPostup(sk);
  const symboly = [...new Set(k.skupiny.flat().map(([z]) => z))];
  const o = odpVypis(r.vysledky, symboly, true);
  return priklad(id, u, k.veta, sVypisem(r, o), o, 'Postupuj systematicky: vezmi první možnost první volby a přidej k ní postupně všechny možnosti druhé volby. Pak totéž s další možností.');
};

// ---------------------------------------------------------------------------
// Úroveň 2

const TRI: KontextSoucin[] = [
  {
    veta: ([a, b, c]) => `V jídelně si vybíráš polévku (${a} ${druhy(a)}), hlavní jídlo (${b} ${druhy(b)}) a dezert (${c} ${druhy(c)}). Kolik různých obědů (polévka, hlavní jídlo a dezert) si můžeš sestavit?`,
    skupiny: [
      { nazev: 'polévka', moznosti: ['P1', 'P2', 'P3', 'P4'] },
      { nazev: 'jídlo', moznosti: ['J1', 'J2', 'J3', 'J4'] },
      { nazev: 'dezert', moznosti: ['D1', 'D2', 'D3', 'D4'] },
    ],
    jednotka: 'obědů',
  },
  {
    veta: ([a, b, c]) => `K novému kolu si vybíráš barvu rámu (${a} ${druhy(a, 'barvy')}), sedlo (${b} ${druhy(b)}) a blatníky (${c} ${druhy(c)}). Kolik různých kol si můžeš sestavit?`,
    skupiny: [
      { nazev: 'rám', moznosti: ['R1', 'R2', 'R3', 'R4'] },
      { nazev: 'sedlo', moznosti: ['S1', 'S2', 'S3', 'S4'] },
      { nazev: 'blatníky', moznosti: ['B1', 'B2', 'B3', 'B4'] },
    ],
    jednotka: 'kol',
  },
];

const soucinTri: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.25) {
    const sk: Skupina[] = ['1 Kč', '2 Kč', '5 Kč'].map((n) => ({ nazev: n, moznosti: ['L', 'R'] }));
    const r = soucinPostup(sk);
    return priklad(id, u, 'Martin hodí najednou mincí 1 Kč, 2 Kč a 5 Kč. Každá mince padne lícem (L), nebo rubem (R). Kolik je všech možných výsledků?', r, odpCislo(r.pocet), 'Nakresli stromový diagram: nejdřív koruna, pak dvoukoruna, pak pětikoruna. Každá cesta je jeden výsledek.', undefined, 'výsledků');
  }
  return soucinG(rr.vyber(TRI), rr, id, u, 2, 4);
};

const turnaj: Gen = (rr, id, u) => {
  const n = rr.cislo(4, 10);
  const druh = rr.vyber(['jednou', 'dvakrat', 'ruce'] as const);
  const prvky = Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i));
  const r = vyberPostup(prvky, 2, { vraceni: false, poradi: druh === 'dvakrat' }, { strom: n <= 5, co: 'první tým' });
  const veta =
    druh === 'jednou'
      ? `Turnaje se ${n <= 4 ? `účastní ${n} družstva` : `účastní ${n} družstev`}. Každé družstvo hraje s každým jedním zápasem. Kolik zápasů se odehraje?`
      : druh === 'dvakrat'
        ? `V lize ${n <= 4 ? `jsou ${n} týmy` : `je ${n} týmů`}. Každý tým hraje s každým dvakrát: jednou doma a jednou venku. Kolik zápasů se odehraje?`
        : `Na schůzce se ${n <= 4 ? `sešli ${n} lidé` : `sešlo ${n} lidí`} a každý si s každým jednou podal ruku. Kolik bylo podání rukou?`;
  r.kroky.unshift({ popis: druh === 'dvakrat' ? 'Označ týmy písmeny. Zápas „A doma s B“ je jiný než „B doma s A“: na pořadí záleží (první je domácí).' : `Označ ${druh === 'ruce' ? 'lidi' : 'družstva'} písmeny. ${druh === 'ruce' ? 'Podání rukou A s B' : 'Zápas A s B'} je totéž jako ${druh === 'ruce' ? 'B s A' : 'B s A'}: na pořadí nezáleží.` });
  return priklad(id, u, veta, r, odpCislo(r.pocet), 'Kolik soupeřů má každé družstvo? Rozmysli si, jestli zápas A–B a B–A je jeden zápas, nebo dva.', undefined, druh === 'ruce' ? 'podání' : 'zápasů');
};

const kod: Gen = (rr, id, u) => {
  const druh = rr.vyber(['zamek', 'kostky', 'pismena'] as const);
  if (druh === 'zamek') {
    const k = rr.cislo(2, 4);
    const r = vyberPostup(Array.from({ length: 10 }, (_, i) => String(i)), k, { vraceni: true, poradi: true }, { strom: false, co: 'první číslici' });
    return priklad(id, u, `Zámek na kolo má ${k} kolečka, na každém jsou číslice 0 až 9. Kolik různých kódů lze na zámku nastavit?`, r, odpCislo(r.pocet), 'Číslice se mohou opakovat. Každé kolečko má 10 možností, nezávisle na ostatních.', undefined, 'kódů');
  }
  if (druh === 'kostky') {
    const k = rr.cislo(2, 3);
    const r = vyberPostup(['1', '2', '3', '4', '5', '6'], k, { vraceni: true, poradi: true }, { strom: false, tabulka: k === 2, co: 'číslo prvního hodu' });
    return priklad(id, u, `Hodíš ${k === 2 ? 'dvakrát' : 'třikrát'} hrací kostkou a zapíšeš čísla v pořadí, jak padla. Kolik je všech možných výsledků?`, r, odpCislo(r.pocet), 'Každý hod má 6 možností a na předchozím hodu nezáleží: čísla se mohou opakovat.', undefined, 'výsledků');
  }
  const n = rr.cislo(3, 5);
  const k = rr.cislo(2, 3);
  const pism = ['A', 'B', 'C', 'D', 'E'].slice(0, n);
  const r = vyberPostup(pism, k, { vraceni: true, poradi: true }, { strom: n ** k <= 27 });
  return priklad(id, u, `Hra používá ${k === 2 ? 'dvoupísmenné' : 'třípísmenné'} kódy z písmen ${sez(pism)}. Písmena se v kódu mohou opakovat. Kolik je různých kódů?`, r, odpCislo(r.pocet), `Na každém místě kódu může být kterékoli z ${n} písmen.`, undefined, 'kódů');
};

const poradi: Gen = (rr, id, u) => {
  const druh = rr.vyber(['medaile', 'vybor', 'rada'] as const);
  if (druh === 'rada') {
    const n = rr.cislo(3, 5);
    const r = vyberPostup(['A', 'B', 'C', 'D', 'E'].slice(0, n), n, { vraceni: false, poradi: true }, { strom: n === 3, co: 'prvního v řadě' });
    return priklad(id, u, `Kolika způsoby se ${n <= 4 ? `mohou ${n} kamarádi` : `může ${n} kamarádů`} postavit do řady na společnou fotku?`, r, odpCislo(r.pocet), 'Na první místo může kdokoli, na druhé už jen ti, kdo zbyli … Každý další krok má o jednu možnost méně.', undefined, 'způsobů');
  }
  const n = druh === 'medaile' ? rr.cislo(5, 12) : rr.cislo(8, 28);
  const k = druh === 'medaile' ? 3 : 2;
  const r = vyberPostup(Array.from({ length: n }, (_, i) => `z${i + 1}`), k, { vraceni: false, poradi: true }, { strom: false, co: druh === 'medaile' ? 'vítěze' : 'předsedu' });
  const veta = druh === 'medaile' ? `Závodu se účastní ${n} závodníků. Kolika způsoby mohou být obsazeny stupně vítězů (1., 2. a 3. místo)?` : `Třída má ${n} žáků. Volí se předseda a místopředseda třídy (každý jiný žák). Kolik je možností?`;
  return priklad(id, u, veta, r, odpCislo(r.pocet), 'Kdo už jedno místo (funkci) má, nemůže mít další. Každá další volba má o jednu možnost méně.', undefined, 'možností');
};

const volbaZpusobu: Gen = (rr, id, u) => {
  const n = rr.cislo(5, 9);
  const situace = [
    { veta: `${n} družstev hraje turnaj, každé s každým jedním zápasem. Kolik zápasů se odehraje?`, spravne: 2, proc: 'Soupeře vybíráš bez vracení (sám se sebou nikdo nehraje) a na pořadí nezáleží: zápas A–B je totéž co B–A. Proto dělíš dvěma.' },
    { veta: `${n === 6 || n === 7 ? 'Ze' : 'Z'} ${n} žáků se losuje předseda a pokladník třídy. Kolik je možností?`, spravne: 1, proc: 'Jeden žák nemůže mít obě funkce (bez vracení) a na pořadí záleží: předseda A a pokladník B je jiná volba než naopak.' },
    { veta: `V sáčku je ${n} očíslovaných kuliček. Vytáhneš kuličku, zapíšeš číslo, vrátíš ji a táhneš znovu. Kolik je dvojic čísel?`, spravne: 0, proc: 'Kulička se vrací, a tak má druhý tah zase všech možností: stejné číslo může padnout dvakrát.' },
  ];
  const s = rr.vyber(situace);
  const moznosti = [`${n} · ${n}`, `${n} · ${n - 1}`, `${n} · ${n - 1} : 2`, `${n} + ${n - 1}`];
  const vysledky = [n * n, n * (n - 1), (n * (n - 1)) / 2];
  const VYPOCTY = [`${n} \\cdot ${n} = ${n * n}`, `${n} \\cdot ${n - 1} = ${n * (n - 1)}`, `\\frac{${n} \\cdot ${n - 1}}{2} = ${(n * (n - 1)) / 2}`];
  const r: ReseniK = {
    kroky: [
      { popis: `Rozmysli si dvě otázky: Vrací se vybraný prvek (může se vybrat znovu)? Záleží na pořadí? ${s.proc}` },
      { popis: `Sčítání tu nedává smysl: ke každé první volbě patří ${s.spravne === 0 ? 'všechny' : 'všechny zbylé'} druhé volby, a tak se násobí. Výsledek: $${VYPOCTY[s.spravne]}$.` },
    ],
    zadaniTex: tx('výpočet'),
    zaverTex: `\\text{${moznosti[s.spravne]}} = ${vysledky[s.spravne]}`,
  };
  return priklad(id, u, `${s.veta} Který výpočet je správný?`, r, { typ: 'volba', moznosti, spravne: s.spravne }, 'Vrací se vybraný prvek? Záleží na pořadí? Podle toho vyber výpočet.');
};

const stromCteni: Gen = (rr, id, u) => {
  const druh = rr.vyber(['mince', 'obleceni'] as const);
  if (druh === 'mince') {
    const k = 3;
    const vys = vybery(['L', 'R'], k, { vraceni: true, poradi: true });
    const pocetR = rr.cislo(1, 2);
    const kolik = rr.vyber(['prave', 'aspon'] as const);
    const spl = (v: string[]) => (kolik === 'prave' ? v.filter((x) => x === 'R').length === pocetR : v.filter((x) => x === 'R').length >= pocetR);
    const d = strom(vys, { urovne: ['1. hod', '2. hod', '3. hod'] });
    const dz = strom(vys, { urovne: ['1. hod', '2. hod', '3. hod'], zvyraznit: spl });
    const ok = vys.filter(spl);
    const r: ReseniK = {
      kroky: [
        { popis: `Projdi všechny cesty stromu (výsledky) a zvýrazni ty, ve kterých padl rub ${kolik === 'prave' ? 'právě' : 'aspoň'} ${pocetR === 1 ? 'jednou' : 'dvakrát'}:`, diagram: dz },
        { popis: `Vyhovuje ${ok.map(textVysledku).join(', ')}. ${kolik === 'aspon' ? `„Aspoň ${pocetR === 1 ? 'jednou' : 'dvakrát'}“ znamená ${pocetR === 1 ? 'jednou, dvakrát i třikrát' : 'dvakrát i třikrát'}.` : ''}`.trim() },
      ],
      zadaniTex: tx('počet cest'),
      zaverTex: `${tx('počet výsledků')} = ${ok.length}`,
    };
    return priklad(id, u, `Stromový diagram ukazuje všechny výsledky tří hodů mincí (L = líc, R = rub). Ve kolika výsledcích padl rub ${kolik === 'prave' ? 'právě' : 'aspoň'} ${pocetR === 1 ? 'jednou' : 'dvakrát'}?`, r, odpCislo(ok.length), 'Každá cesta od kořene doprava je jeden výsledek. Spočítej cesty, které podmínku splňují.', d, 'výsledků');
  }
  const tricka = ['bílé', 'modré', 'černé'].slice(0, rr.cislo(2, 3));
  const kalhoty = ['džíny', 'kraťasy', 'tepláky'].slice(0, rr.cislo(2, 3));
  const boty = ['tenisky', 'sandály'];
  const vys = kombinaceSkupin([tricka, kalhoty, boty]);
  const cil = rr.vyber(['tenisky', 'džíny', 'modré']);
  const rr2 = rr.cislo(0, 1);
  const spl = (v: string[]) => v.includes(cil) === (rr2 === 0);
  const urovne = ['tričko', 'kalhoty', 'boty'];
  const ok = vys.filter(spl);
  const co = cil === 'tenisky' ? 'tenisky' : cil === 'džíny' ? 'džíny' : 'modré tričko';
  const r: ReseniK = {
    kroky: [
      { popis: `Zvýrazni cesty, ve kterých ${rr2 === 0 ? 'jsou' : 'nejsou'} ${co}:`, diagram: strom(vys, { urovne, zvyraznit: spl }) },
      ...(rr2 === 1 ? [{ popis: `Jde to i přes negaci: všech možností je ${vys.length}, s ${cil === 'modré' ? 'modrým tričkem' : cil === 'džíny' ? 'džínami' : 'teniskami'} je ${vys.length - ok.length}, bez nich tedy $${vys.length} - ${vys.length - ok.length} = ${ok.length}$.` }] : []),
    ],
    zadaniTex: tx('počet cest'),
    zaverTex: `${tx('počet možností')} = ${ok.length}`,
  };
  return priklad(id, u, `Petr si vybírá tričko, kalhoty a boty. Stromový diagram ukazuje všechny možnosti. Kolik možností ${rr2 === 0 ? `obsahuje ${co}` : `neobsahuje ${co}`}?`, r, odpCislo(ok.length), 'Každá cesta zleva doprava je jedno oblečení. Spočítej cesty, které podmínku splňují.', strom(vys, { urovne }), 'možností');
};

// ---------------------------------------------------------------------------
// Úroveň 3

const PREDMETY: { veta: (n: string, v: boolean) => string; prvky: [string, string][] }[] = [
  {
    veta: (n, v) => `V sáčku jsou tři kuličky s čísly ${n}. Vytáhneš jednu, zapíšeš její číslo, ${v ? 'vrátíš ji zpět' : 'odložíš ji stranou (nevracíš ji)'} a vytáhneš druhou. Vypiš všechny možné výsledky, například 12 (nejdřív 1, pak 2).`,
    prvky: [
      ['1', '1'],
      ['2', '2'],
      ['3', '3'],
    ],
  },
  {
    veta: (n, v) => `Máš karty barev žlutá (Ž), modrá (M), červená (Č) a zelená (Z). Vytáhneš kartu, ${v ? 'vrátíš ji do balíčku' : 'necháš si ji'} a vytáhneš druhou. Vypiš všechny možné výsledky, například ŽM.`,
    prvky: [
      ['Ž', 'žlutá'],
      ['M', 'modrá'],
      ['Č', 'červená'],
      ['Z', 'zelená'],
    ],
  },
  {
    veta: (n, v) => `Kolo štěstí má pole A, B a C. Roztočíš ho dvakrát. ${v ? 'Obě otočení mohou skončit na stejném poli.' : 'Pole, na kterém kolo poprvé skončí, se zakryje, a tak podruhé padne jiné.'} Vypiš všechny možné výsledky, například AB.`,
    prvky: [
      ['A', 'A'],
      ['B', 'B'],
      ['C', 'C'],
    ],
  },
];

const vypisTah = (vraceni: boolean): Gen => (rr, id, u) => {
  for (;;) {
    const k = rr.vyber(PREDMETY);
    const sym = k.prvky.map(([z]) => z);
    if (vraceni && sym.length > 3) continue;
    const r = vyberPostup(sym, 2, { vraceni, poradi: true }, { urovne: ['1. tah', '2. tah'] });
    const o = odpVypis(r.vysledky, sym, true);
    return priklad(id, u, k.veta(sez(sym), vraceni), sVypisem(r, o), o, vraceni ? 'Vytažený předmět se vrací, a tak může přijít i podruhé. Postupuj systematicky: první tah podrž a měň druhý.' : 'Vytažený předmět se nevrací, a tak druhý tah nemůže být stejný jako první. Postupuj systematicky: první tah podrž a měň druhý.');
  }
};
const vypisSVracenim = vypisTah(true);
const vypisBezVraceni = vypisTah(false);

const LIDE: [string, string][] = [
  ['A', 'Adam'],
  ['B', 'Bára'],
  ['C', 'Cyril'],
  ['D', 'Dana'],
  ['E', 'Ema'],
];
const vypisDvojice: Gen = (rr, id, u) => {
  const n = rr.cislo(4, 5);
  const lide = LIDE.slice(0, n);
  const sym = lide.map(([z]) => z);
  const r = vyberPostup(sym, 2, { vraceni: false, poradi: false }, { urovne: ['první', 'druhý'] });
  const o = odpVypis(r.vysledky, sym, false);
  const veta = rr.vyber([
    `Učitelka vybírá ze žáků ${sez(lide.map(([z, j]) => `${j} (${z})`))} dvojici, která pojede na soutěž. Vypiš všechny možné dvojice, například AB.`,
    `${sez(lide.map(([z, j]) => `${j} (${z})`))} hrají stolní tenis každý s každým. Vypiš všechny zápasy, například AB.`,
  ]);
  return priklad(id, u, veta, sVypisem(r, o), o, 'Na pořadí nezáleží: AB je stejná dvojice jako BA. Piš písmena vždy podle abecedy: nejdřív všechny dvojice s A, pak s B (bez A) …');
};

const BARVY: [string, string, string][] = [
  ['B', 'bílé', 'bílá'],
  ['Č', 'červené', 'červená'],
  ['M', 'modré', 'modrá'],
  ['Z', 'zelené', 'zelená'],
];
const sacek: Gen = (rr, id, u) => {
  for (;;) {
    const b = zamichej(rr, BARVY).slice(0, 3);
    const pocty = b.map(() => rr.cislo(1, 4));
    if (!pocty.includes(1) || pocty.every((x) => x === 1)) continue;
    const obsah: [string, number][] = b.map(([z], i) => [z, pocty[i]]);
    const poradi = rr.dalsi() < 0.3;
    const vys = vysledkySacku(obsah, 2, { vraceni: false, poradi });
    const r = sacekPostup(obsah, { vraceni: false, poradi }, Object.fromEntries(b.map(([z, , j]) => [z, j])));
    const sym = b.map(([z]) => z);
    const o = odpVypis(vys, sym, poradi);
    const popis = b.map(([z, mn, j], i) => `${pocty[i]} ${pocty[i] === 1 ? j : mn} (${z})`);
    const veta = `V sáčku jsou kuličky: ${sez(popis)}. ${poradi ? 'Vytáhneš jednu kuličku, nevrátíš ji a vytáhneš druhou. Vypiš všechny možné výsledky podle barev, například ' : 'Vytáhneš najednou dvě kuličky. Vypiš všechny možné dvojice barev, například '}${sym[0]}${sym[1]}.`;
    return priklad(id, u, veta, sVypisem(r, o), o, 'Kuličky stejné barvy od sebe nerozeznáš. Pozor na barvu, která je v sáčku jen jedna: dvakrát ji vytáhnout nejde.');
  }
};

const cislaZCifer: Gen = (rr, id, u) => {
  for (;;) {
    const n = rr.cislo(3, 6);
    const nula = rr.dalsi() < 0.4;
    const cifry = zamichej(rr, [1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, nula ? n - 1 : n);
    if (nula) cifry.push(0);
    cifry.sort((a, b) => a - b);
    const delka = rr.cislo(2, Math.min(4, n));
    const opak = rr.dalsi() < 0.4;
    const p = rr.vyber([undefined, undefined, 'sude', 'liche', 'delitelne5'] as (PodminkaCisla | undefined)[]);
    const r = cislaPostup(cifry, delka, opak, p);
    if (r.pocet < 2 || r.pocet > 300) continue;
    const veta = `Kolik ${delka === 2 ? 'dvojciferných' : delka === 3 ? 'trojciferných' : 'čtyřciferných'} ${p ? `${PODMINKY_2P[p]} ` : ''}čísel můžeš sestavit z číslic ${sez(cifry)}, ${opak ? 'když se číslice smějí opakovat' : 'když se žádná číslice nesmí opakovat'}?`;
    return priklad(id, u, veta, r, odpCislo(r.pocet), `Začni místem, kde je podmínka${nula ? ' (nula nesmí být na začátku)' : ''}. Pak u každého místa urči, kolik číslic na něj smí, a počty vynásob.`, undefined, 'čísel');
  }
};

const aspon: Gen = (rr, id, u) => {
  const druh = rr.vyber(['kostky', 'pin', 'pismena'] as const);
  if (druh === 'kostky') {
    const k = rr.cislo(2, 3);
    const r = asponPostup(6, k, { co1: 'šestka', co2: 'šestky' }, 'výsledky');
    return priklad(id, u, `Hodíš ${k === 2 ? 'dvakrát' : 'třikrát'} kostkou a zapisuješ čísla v pořadí. Kolik je výsledků, ve kterých padla aspoň jedna šestka?`, r, odpCislo(r.pocet), 'Použij negaci: spočítej všechny výsledky a odečti ty, ve kterých šestka nepadla vůbec.', undefined, 'výsledků');
  }
  if (druh === 'pin') {
    const k = rr.cislo(2, 3);
    const r = asponPostup(10, k, { co1: 'nula', co2: 'nuly' }, 'kódy');
    return priklad(id, u, `Kód má ${k} číslice (0 až 9), které se mohou opakovat. Kolik kódů obsahuje aspoň jednu nulu?`, r, odpCislo(r.pocet), 'Použij negaci: všechny kódy minus kódy, ve kterých nula není vůbec.', undefined, 'kódů');
  }
  const n = rr.cislo(3, 5);
  const k = rr.cislo(2, 3);
  const pism = ['A', 'B', 'C', 'D', 'E'].slice(0, n);
  const r = asponPostup(n, k, { co1: 'písmeno A', co2: 'písmene A' }, 'kódy');
  return priklad(id, u, `Kódy mají ${k} písmena z písmen ${sez(pism)} a písmena se mohou opakovat. Kolik kódů obsahuje aspoň jedno písmeno A?`, r, odpCislo(r.pocet), 'Použij negaci: všechny kódy minus kódy úplně bez písmene A.', undefined, 'kódů');
};

// ---------------------------------------------------------------------------

export const TYPY: Record<Uroven, [string, Gen][]> = {
  1: [
    ['podminky', podminky],
    ['venn', venn],
    ['soucinDva', soucinDva],
    ['vypisSoucin', vypisSoucin],
  ],
  2: [
    ['soucinTri', soucinTri],
    ['turnaj', turnaj],
    ['kod', kod],
    ['poradi', poradi],
    ['volbaZpusobu', volbaZpusobu],
    ['stromCteni', stromCteni],
  ],
  3: [
    ['vypisSVracenim', vypisSVracenim],
    ['vypisBezVraceni', vypisBezVraceni],
    ['vypisDvojice', vypisDvojice],
    ['sacek', sacek],
    ['cislaZCifer', cislaZCifer],
    ['aspon', aspon],
  ],
};

/** Příklad dané úrovně podle semínka; typ vynutí druh příkladu (kontrolní test). */
export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed * 7919 + uroven * 104729 + 43);
  const typy = TYPY[uroven];
  const t = volby.typ ? typy.find(([n]) => n === volby.typ) : typy[Math.floor(rr.dalsi() * typy.length)];
  if (!t) throw new Error(`generator-kombinatorika: neznámý typ ${volby.typ} na úrovni ${uroven}`);
  return t[1](rr, `kombinatorika-${uroven}-${t[0]}-${seed}`, uroven);
}
