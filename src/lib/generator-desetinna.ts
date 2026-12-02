// Generátor příkladů k tématu 2.03: desetinná čísla – zápis, porovnávání, zaokrouhlování,
// sčítání a odčítání. Úrovně podle metodické podpory RVP ZV (MAT-MAT-001-ZV9-003):
//   1 = Na začátku – „zapisuje množství, veličinu pomocí desetinných čísel, porovnává, zaokrouhluje,
//       sčítá a odčítá desetinná čísla, zapíše desetinné číslo jako desetinný zlomek“; čísla
//       s jedním nebo dvěma desetinnými místy, bez záludností
//   2 = Na cestě   – tisíciny, různý počet desetinných míst (8,7 ? 8,65), zaokrouhlování s přechodem
//       (15,96 ≐ 16,0), odčítání desetinného čísla od celého, výběr největšího čísla
//   3 = Splněno    – „řeší úlohy z reálného světa, které obsahují sčítání a odčítání desetinných čísel
//       na více než jedno desetinné místo“: slovní úlohy, tři čísla, náročnější zaokrouhlování

import {
  JEDNOTKY,
  celaCast,
  cifra,
  desNaZlomekPostup,
  mist,
  naMiste,
  naRad,
  nejvyssiRad,
  odecti,
  porovnej,
  porovnejPostup,
  RADY,
  scitaniPostup,
  secti,
  slovy,
  texD,
  texTabulka,
  textD,
  velicinaPostup,
  vyberPostup,
  zaokrouhli,
  zaokrouhliPostup,
  zlomekNaDesPostup,
  type Des,
  type OpDes,
} from './desetinna.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Náhodné číslo s celou částí od–do a přesně k desetinnými místy (poslední číslice není nula). */
function cislo(r: Rng, od: number, do_: number, k: number): Des {
  const cela = r.cislo(od, do_);
  if (k === 0) return { n: cela, d: 0 };
  let dc = r.cislo(0, 10 ** k - 1);
  if (dc % 10 === 0) dc += r.cislo(1, 9);
  return { n: cela * 10 ** k + dc, d: k };
}

// ---------------------------------------------------------------------------
// Řády

function radP(r: Rng, id: string, uroven: Uroven): Priklad {
  let x: Des;
  let rad: number;
  for (;;) {
    x = uroven === 1 ? cislo(r, 1, 99, r.cislo(2, 3)) : cislo(r, 10, 999, 3);
    const moznosti = [];
    for (let q = nejvyssiRad(x); q <= x.d; q++) if (q !== 0 || uroven === 1) moznosti.push(q);
    rad = uroven === 1 ? r.vyber(moznosti.filter((q) => q > 0)) : r.vyber(moznosti);
    const c = cifra(x, rad);
    // hledaná číslice je v čísle jen jednou, aby šlo poznat, že ji žák našel na správném místě
    const vsechny = String(x.n).split('');
    if (c !== 0 && vsechny.filter((z) => z === String(c)).length === 1) break;
  }
  const c = cifra(x, rad);
  return {
    id,
    uroven,
    pokyn: `Jaká číslice je v čísle ${textD(x)} ${naMiste(rad)}?`,
    zadaniTex: `${texD(x)}\\text{: ${naMiste(rad)}}`,
    zobrazeniTex: `${texD(x)}`,
    odpoved: { typ: 'cislo', hodnota: c },
    reseni: [
      {
        reseni: {
          zadaniTex: texD(x),
          kroky: [
            {
              popis: 'Číslo zapíšeme do řádové tabulky. Desetiny (d) jsou první místo za desetinnou čárkou, setiny (s) druhé, tisíciny (t) třetí. Vlevo od čárky jsou jednotky (J), desítky (D) a stovky (S).',
              latex: texTabulka([x]),
            },
            { popis: `Ve sloupci ${RADY[rad].zkr} (${RADY[rad].nom}) je číslice ${c}.` },
          ],
          zaverTex: `\\text{${naMiste(rad)}: } ${c}`,
        },
      },
    ],
    napoveda: `Za desetinnou čárkou jdou řády v pořadí desetiny, setiny, tisíciny. Před čárkou jsou jednotky, desítky, stovky. Hledáš ${RADY[rad].nom}.`,
  };
}

// ---------------------------------------------------------------------------
// Čtení slovy

function cteniP(r: Rng, id: string, uroven: Uroven): Priklad {
  let x: Des;
  let s: string | null;
  do {
    const k = uroven === 1 ? r.cislo(1, 2) : r.cislo(2, 3);
    const cela = uroven === 1 ? r.cislo(0, 20) : r.vyber([r.cislo(0, 20), r.cislo(20, 999)]);
    let dc = r.cislo(1, 10 ** k - 1);
    // na úrovni 2 často nuly hned za čárkou (8,05; 12,005)
    if (uroven === 2 && r.dalsi() < 0.5) dc = r.cislo(1, 10 ** (k - 1) - 1);
    x = { n: cela * 10 ** k + dc, d: k };
    s = slovy(x);
  } while (!s);
  return {
    id,
    uroven,
    slovni: `Zapiš číslem: ${s}.`,
    zadaniTex: `\\text{${s}}`,
    odpoved: { typ: 'desetinne', hodnota: x },
    reseni: [
      {
        reseni: {
          zadaniTex: `\\text{${s}}`,
          kroky: [
            {
              popis: `Před slovem „celá / celé / celých“ je celá část: ${textD({ n: celaCast(x), d: 0 })}. Napíšeme ji před desetinnou čárku.`,
            },
            {
              popis: `Poslední slovo „${s.split(' ').at(-1)}“ říká, že poslední číslice musí být ${naMiste(x.d)}: číslo bude mít ${mist(x.d)}.${String(x.n % 10 ** x.d).length < x.d ? ' Chybějící místa hned za čárkou doplníme nulami.' : ''}`,
              latex: texTabulka([x]),
            },
          ],
          zaverTex: `\\text{zápis} = ${texD(x)}`,
        },
      },
    ],
    napoveda: `Slovo za číslem za čárkou (desetiny, setiny, tisíciny) říká, na kterém místě musí skončit poslední číslice. Desetiny mají 1 místo, setiny 2, tisíciny 3.`,
  };
}

// ---------------------------------------------------------------------------
// Desetinné zlomky

function zlomekNaDesP(r: Rng, id: string, uroven: Uroven): Priklad {
  const k = uroven === 1 ? r.cislo(1, 2) : r.cislo(2, 3);
  let c: number;
  const t = r.dalsi();
  if (uroven === 1) c = t < 0.6 ? r.cislo(1, 10 ** k - 1) : r.cislo(10 ** k + 1, 10 ** k * 5);
  else c = t < 0.4 ? r.cislo(1, 10 ** (k - 1) - 1) : t < 0.7 ? r.cislo(10 ** (k - 1), 10 ** k - 1) : r.cislo(10 ** k + 1, 10 ** k * 30);
  if (c % 10 === 0) c += 1;
  const res = zlomekNaDesPostup(c, k);
  return {
    id,
    uroven,
    pokyn: 'Zapiš desetinným číslem.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: { n: c, d: k } },
    reseni: [{ reseni: res }],
    napoveda: `Kolik nul má jmenovatel, tolik desetinných míst bude mít desetinné číslo. Chybějící místa hned za čárkou doplň nulami.`,
  };
}

function desNaZlomekP(r: Rng, id: string, uroven: Uroven): Priklad {
  const k = uroven === 1 ? r.cislo(1, 2) : r.cislo(2, 3);
  const x = uroven === 1 ? cislo(r, 0, r.dalsi() < 0.6 ? 0 : 9, k) : r.dalsi() < 0.5 ? { n: r.cislo(1, 9) + (r.dalsi() < 0.5 ? 10 : 0), d: k } : cislo(r, 0, 99, k);
  const res = desNaZlomekPostup(x);
  return {
    id,
    uroven,
    pokyn: 'Zapiš jako desetinný zlomek (zlomek nekrať).',
    zadaniTex: texD(x),
    zobrazeniTex: `${texD(x)} = \\;?`,
    odpoved: { typ: 'desZlomek', hodnota: x },
    reseni: [{ reseni: res }],
    napoveda: `Kolik má číslo desetinných míst, tolik nul má jmenovatel (10, 100, 1 000). Do čitatele napiš číslo bez čárky.`,
  };
}

// ---------------------------------------------------------------------------
// Porovnávání

function porovnejP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: Des;
  const t = r.dalsi();
  if (uroven === 1) {
    if (t < 0.5) {
      // stejný počet desetinných míst, stejná celá část
      const k = r.cislo(1, 2);
      a = cislo(r, 0, 30, k);
      do b = { n: Math.floor(a.n / 10 ** k) * 10 ** k + r.cislo(1, 10 ** k - 1), d: k };
      while (b.n === a.n || b.n % 10 === 0);
    } else {
      // různá celá část
      a = cislo(r, 1, 30, r.cislo(1, 2));
      do b = cislo(r, 1, 30, r.cislo(1, 3));
      while (Math.floor(b.n / 10 ** b.d) === Math.floor(a.n / 10 ** a.d));
    }
  } else {
    const cela = r.cislo(0, 20);
    if (t < 0.12) {
      // stejná hodnota, jiný zápis (2,5 a 2,50)
      a = cislo(r, cela, cela, 1);
      b = { n: a.n * 10, d: 2 };
    } else if (t < 0.6) {
      // kratší číslo je větší (8,7 > 8,65)
      a = { n: cela * 10 + r.cislo(2, 9), d: 1 };
      b = { n: (a.n - 1) * 10 + r.cislo(1, 9), d: 2 };
      if (r.dalsi() < 0.4) b = { n: b.n * 10 + r.cislo(1, 9), d: 3 };
    } else {
      // delší číslo je větší, nebo nuly za čárkou (3,09 < 3,1)
      a = { n: cela * 100 + r.cislo(1, 9), d: 2 };
      b = { n: cela * 10 + r.cislo(1, 9), d: 1 };
      if (r.dalsi() < 0.4) a = { n: cela * 1000 + r.cislo(1, 99), d: 3 };
    }
    if (r.dalsi() < 0.5) [a, b] = [b, a];
  }
  const res = porovnejPostup(a, b);
  return {
    id,
    uroven,
    pokyn: 'Doplň znak <, > nebo =.',
    zadaniTex: `${texD(a)} \\;\\square\\; ${texD(b)}`,
    zobrazeniTex: `${texD(a)} \\;\\square\\; ${texD(b)}`,
    odpoved: { typ: 'porovnani', znak: res.znak },
    reseni: [{ reseni: res }],
    napoveda:
      uroven === 1
        ? 'Nejdřív porovnej celé části. Když jsou stejné, porovnávej desetiny, pak setiny.'
        : 'Doplň nuly, aby obě čísla měla stejně desetinných míst. Delší zápis neznamená větší číslo.',
  };
}

function vyberP(r: Rng, id: string, uroven: Uroven): Priklad {
  const cela = r.cislo(0, 9);
  const co = r.dalsi() < 0.6 ? 'max' : 'min';
  let cisla: Des[];
  do {
    const c1 = r.cislo(1, 8);
    const c2 = r.cislo(1, 9);
    cisla = [
      { n: cela * 10 + c1, d: 1 },
      { n: cela * 100 + c1 * 10 + r.cislo(1, 9), d: 2 },
      { n: cela * 100 + c2 * 10 + c1, d: 2 },
      { n: cela * 1000 + c1 * 100 + r.cislo(1, 9), d: 3 },
    ];
    for (let i = cisla.length - 1; i > 0; i--) {
      const j = Math.floor(r.dalsi() * (i + 1));
      [cisla[i], cisla[j]] = [cisla[j], cisla[i]];
    }
  } while (new Set(cisla.map((x) => textD(x).replace(/0+$/, ''))).size < 4);
  const res = vyberPostup(cisla, co);
  return {
    id,
    uroven,
    pokyn: `Které z čísel je ${co === 'max' ? 'největší' : 'nejmenší'}? Napiš ho.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: cisla.map(texD).join(';\\quad '),
    odpoved: { typ: 'desetinne', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda: 'Doplň nuly, aby všechna čísla měla stejně desetinných míst. Pak je porovnávej jako přirozená čísla.',
  };
}

// ---------------------------------------------------------------------------
// Zaokrouhlování

function zaokrouhliP(r: Rng, id: string, uroven: Uroven): Priklad {
  let x: Des;
  let rad: number;
  const t = r.dalsi();
  if (uroven === 1) {
    rad = r.vyber([0, 1]);
    for (;;) {
      x = cislo(r, 1, 99, rad + r.cislo(1, 2));
      if (cifra(x, rad) !== 9) break; // bez přechodu přes 9
    }
  } else if (uroven === 2) {
    rad = r.vyber([0, 1, 1, 2, 2, -1]);
    const k = Math.max(rad, 0) + r.cislo(1, 2);
    x = cislo(r, rad < 0 ? 10 : 0, rad < 0 ? 999 : 99, k);
    if (t < 0.35 && rad > 0) {
      // přechod: 15,96 ≐ 16,0
      const posun = 10 ** (k - rad);
      const n = Math.floor(x.n / posun / 10) * 10 + 9;
      x = { n: n * posun + r.cislo(posun / 2, posun - 1), d: k };
      if (x.n % 10 === 0) x = { n: x.n + 1, d: k };
    }
  } else {
    rad = r.vyber([-2, -1, 0, 1, 2]);
    const k = Math.max(rad, 0) + r.cislo(1, 2);
    x = cislo(r, rad < 0 ? 100 : 0, rad < 0 ? 9999 : 999, k);
    if (t < 0.5) {
      // přechod přes více řádů: 9,996 ≐ 10,00 nebo 1 996,5 ≐ 2 000
      const posun = 10 ** (k - rad);
      const n = Math.floor(x.n / posun / 100) * 100 + 99;
      x = { n: n * posun + r.cislo(posun / 2, posun - 1), d: k };
      if (x.n % 10 === 0) x = { n: x.n + 1, d: k };
    }
  }
  const res = zaokrouhliPostup(x, rad);
  const m = Math.max(rad, 0);
  return {
    id,
    uroven,
    pokyn: `Zaokrouhli ${naRad(rad)}.`,
    zadaniTex: texD(x),
    zobrazeniTex: `${texD(x)} \\doteq \\;?`,
    odpoved: { typ: 'desetinne', hodnota: res.vysl, mist: m },
    reseni: [{ reseni: res }],
    napoveda: `Podtrhni číslici ${naMiste(rad)} a podívej se na číslici hned za ní. 0 až 4: dolů, 5 až 9: nahoru.${m > 0 ? ` Výsledek má mít ${mist(m)}, i kdyby na konci byla nula.` : ''}`,
  };
}

// ---------------------------------------------------------------------------
// Sčítání a odčítání

function vypocetPriklad(id: string, uroven: Uroven, a: Des, op: OpDes, b: Des, napoveda: string): Priklad {
  const res = scitaniPostup(a, op, b);
  return {
    id,
    uroven,
    pokyn: op === '+' ? 'Sečti.' : 'Odečti.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

const NAP_SCITANI = 'Napiš čísla pod sebe tak, aby desetinné čárky byly pod sebou. Chybějící místa doplň nulami a sčítej jako přirozená čísla.';
const NAP_ODCITANI = 'Napiš čísla pod sebe tak, aby desetinné čárky byly pod sebou. Chybějící místa doplň nulami a odčítej jako přirozená čísla.';

function sectiP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: Des;
  if (uroven === 1) {
    const k = r.cislo(1, 2);
    a = cislo(r, 0, 50, k);
    b = cislo(r, 0, 50, k);
  } else {
    const ka = r.cislo(1, 3);
    let kb = r.cislo(0, 3);
    if (kb === ka) kb = ka === 1 ? 2 : ka - 1;
    a = cislo(r, 0, 200, ka);
    b = cislo(r, 0, 200, kb);
  }
  return vypocetPriklad(id, uroven, a, '+', b, NAP_SCITANI);
}

function odectiP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: Des;
  const t = r.dalsi();
  if (uroven === 1) {
    const k = r.cislo(1, 2);
    do {
      a = cislo(r, 1, 60, k);
      b = cislo(r, 0, 40, k);
    } while (porovnej(a, b) <= 0);
  } else if (t < 0.3) {
    // od celého čísla: 5 − 2,37
    a = { n: r.cislo(2, 30), d: 0 };
    do b = cislo(r, 0, 20, r.cislo(1, 3));
    while (porovnej(a, b) <= 0);
  } else {
    do {
      const ka = r.cislo(1, 3);
      let kb = r.cislo(1, 3);
      if (kb === ka) kb = ka === 1 ? 2 : ka - 1;
      a = cislo(r, 1, 200, ka);
      b = cislo(r, 0, 150, kb);
    } while (porovnej(a, b) <= 0);
  }
  return vypocetPriklad(id, uroven, a, '-', b, NAP_ODCITANI);
}

function velicinaP(r: Rng, id: string, uroven: Uroven): Priklad {
  const j = uroven === 1 ? r.vyber(JEDNOTKY.filter((x) => x.velka === 'm' && x.mala === 'cm' || x.velka === 'kg' || x.velka === 'km')) : r.vyber(JEDNOTKY);
  const velkych = r.cislo(1, 20);
  let malych: number;
  if (uroven === 1) do malych = r.cislo(j.pomer / 10, j.pomer - 1);
  while (malych % 10 === 0);
  else malych = r.dalsi() < 0.5 ? r.cislo(1, j.pomer / 10 - 1) : r.cislo(1, j.pomer - 1);
  const res = velicinaPostup(velkych, malych, j);
  return {
    id,
    uroven,
    pokyn: `Zapiš v ${j.velka === 'l' ? 'litrech' : j.velka === 't' ? 'tunách' : j.velka === 'kg' ? 'kilogramech' : j.velka === 'km' ? 'kilometrech' : j.velka === 'cm' ? 'centimetrech' : 'metrech'} desetinným číslem.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?\\text{ ${j.velka}}`,
    odpoved: { typ: 'desetinne', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda: `1 ${j.velka} = ${j.pomer === 1000 ? '1 000' : j.pomer} ${j.mala}. Kolik má ${j.pomer === 1000 ? '1 000' : j.pomer} nul, tolik desetinných míst bude mít výsledek.`,
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3: tři čísla a slovní úlohy

function triP(r: Rng, id: string): Priklad {
  let a: Des;
  let b: Des;
  let c: Des;
  let ops: [OpDes, OpDes];
  for (;;) {
    a = cislo(r, 5, 300, r.cislo(1, 3));
    b = cislo(r, 0, 100, r.cislo(1, 3));
    c = cislo(r, 0, 100, r.cislo(0, 3));
    ops = r.vyber<[OpDes, OpDes]>([
      ['+', '-'],
      ['-', '+'],
      ['-', '-'],
      ['+', '+'],
    ]);
    if (new Set([a.d, b.d, c.d]).size < 2) continue;
    const m = ops[0] === '+' ? secti(a, b) : odecti(a, b);
    if (m.n < 0) continue;
    const v = ops[1] === '+' ? secti(m, c) : odecti(m, c);
    if (v.n <= 0) continue;
    break;
  }
  const opt = (o: OpDes) => (o === '+' ? '+' : '-');
  const zadaniTex = `${texD(a)} ${opt(ops[0])} ${texD(b)} ${opt(ops[1])} ${texD(c)}`;
  const prvni = scitaniPostup(a, ops[0], b);
  const druhy = scitaniPostup(prvni.vysl, ops[1], c);
  return {
    id,
    uroven: 3,
    pokyn: 'Vypočítej.',
    zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: druhy.vysl },
    reseni: [
      { nadpis: `Sčítání a odčítání děláme postupně zleva. Nejdřív $${prvni.zadaniTex}$:`, reseni: prvni },
      { nadpis: `Teď k mezivýsledku ${ops[1] === '+' ? 'přičteme' : 'odečteme'} třetí číslo:`, reseni: { ...druhy, zaverTex: `${zadaniTex} = ${texD(druhy.vysl)}` } },
    ],
    napoveda: 'Počítej postupně zleva: nejdřív první dvě čísla, pak k výsledku přičti nebo od něj odečti třetí. Vždy dej desetinné čárky pod sebe.',
  };
}

interface Sablona {
  text: (a: string, b: string, c?: string) => string;
  uvaha: string;
  jednotka: string;
  op: OpDes;
  /** jak vytvořit čísla */
  cisla: (r: Rng) => [Des, Des];
  odpovedText: (v: string) => string;
}

const kc = (r: Rng, od: number, do_: number) => ({ n: r.cislo(od, do_) * 100 + r.cislo(1, 19) * 5, d: 2 });

const SABLONY: Sablona[] = [
  {
    text: (a, b) => `Ema koupila sešit za ${a} Kč a pastelky za ${b} Kč. Kolik korun zaplatila kartou?`,
    uvaha: 'Ceny sečteme.',
    jednotka: 'Kč',
    op: '+',
    cisla: (r) => [kc(r, 12, 60), kc(r, 30, 150)],
    odpovedText: (v) => `Ema zaplatila ${v} Kč.`,
  },
  {
    text: (a, b) => `Na kartě měl Ondra ${a} Kč. Zaplatil za lístek do kina ${b} Kč. Kolik korun mu na kartě zbylo?`,
    uvaha: 'Od peněz na kartě odečteme cenu lístku.',
    jednotka: 'Kč',
    op: '-',
    cisla: (r) => [r.dalsi() < 0.5 ? { n: r.cislo(3, 9) * 100, d: 0 } : kc(r, 300, 900), kc(r, 120, 260)],
    odpovedText: (v) => `Ondrovi zbylo ${v} Kč.`,
  },
  {
    text: (a, b) => `Eva skočila do dálky ${a} m, Jana ${b} m. O kolik metrů skočila Eva dál než Jana?`,
    uvaha: 'Rozdíl délek: od delšího skoku odečteme kratší.',
    jednotka: 'm',
    op: '-',
    cisla: (r) => {
      const a = { n: r.cislo(330, 460), d: 2 };
      let b: Des;
      do b = r.dalsi() < 0.5 ? { n: r.cislo(30, 42), d: 1 } : { n: r.cislo(300, 420), d: 2 };
      while (porovnej(a, b) <= 0);
      return [a, b];
    },
    odpovedText: (v) => `Eva skočila o ${v} m dál.`,
  },
  {
    text: (a, b) => `Tomáš zaplaval 50 m za ${a} s, Ondřej za ${b} s. O kolik sekund byl Tomáš rychlejší?`,
    uvaha: 'Rychlejší je ten, kdo má kratší čas. Od delšího času odečteme kratší.',
    jednotka: 's',
    op: '-',
    cisla: (r) => {
      // Tomáš (a) má kratší čas než Ondřej (b)
      const b = { n: r.cislo(3400, 4800), d: 2 };
      if (b.n % 10 === 0) b.n += 3;
      const a = r.dalsi() < 0.5 ? { n: Math.floor(b.n / 10) - r.cislo(5, 60), d: 1 } : { n: b.n - r.cislo(11, 600), d: 2 };
      if (a.n % 10 === 0) a.n -= 1;
      return [a, b];
    },
    odpovedText: (v) => `Tomáš byl rychlejší o ${v} s.`,
  },
  {
    text: (a, b) => `Balík vážil ${a} kg. Táta do něj přibalil ještě knihu, která váží ${b} kg. Kolik kilogramů váží balík teď?`,
    uvaha: 'Hmotnosti sečteme.',
    jednotka: 'kg',
    op: '+',
    cisla: (r) => [r.dalsi() < 0.5 ? { n: r.cislo(11, 49), d: 1 } : { n: r.cislo(1050, 4950), d: 3 }, { n: r.cislo(105, 980), d: 3 }],
    odpovedText: (v) => `Balík váží ${v} kg.`,
  },
  {
    text: (a, b) => `Turisté ušli dopoledne ${a} km a odpoledne ${b} km. Kolik kilometrů ušli za celý den?`,
    uvaha: 'Vzdálenosti sečteme.',
    jednotka: 'km',
    op: '+',
    cisla: (r) => [{ n: r.cislo(41, 129), d: 1 }, { n: r.cislo(401, 1295), d: 2 }],
    odpovedText: (v) => `Turisté ušli ${v} km.`,
  },
  {
    text: (a, b) => `Do nádrže auta se vejde ${a} litrů benzínu. Teď je v ní ${b} litru. Kolik litrů benzínu se do nádrže ještě vejde?`,
    uvaha: 'Od objemu celé nádrže odečteme, kolik v ní už je.',
    jednotka: 'l',
    op: '-',
    cisla: (r) => [{ n: r.vyber([40, 45, 50, 55, 60]), d: 0 }, { n: r.cislo(501, 3599), d: 2 }],
    odpovedText: (v) => `Do nádrže se vejde ještě ${v} l benzínu.`,
  },
];

/** Hotovost: součet se zaokrouhlí na celé koruny. */
function slovniHotovost(r: Rng, id: string): Priklad {
  const a = kc(r, 15, 90);
  const b = kc(r, 8, 60);
  const soucet = secti(a, b);
  const text = `Babička koupila v pekárně chleba za ${textD(a)} Kč a koláče za ${textD(b)} Kč. Platí v hotovosti, a protože haléřové mince už nejsou, celková částka se zaokrouhlí na celé koruny. Kolik korun zaplatí?`;
  const prvni = scitaniPostup(a, '+', b);
  const druhy = zaokrouhliPostup(soucet, 0);
  return {
    id,
    uroven: 3,
    slovni: text,
    zadaniTex: `${prvni.zadaniTex} \\text{ (slovní)}`,
    odpoved: { typ: 'desetinne', hodnota: druhy.vysl, mist: 0 },
    jednotka: 'Kč',
    reseni: [
      { nadpis: 'Nejdřív sečteme ceny.', reseni: prvni },
      { nadpis: 'Celkovou částku zaokrouhlíme na celé koruny, tedy na jednotky.', reseni: druhy },
    ],
    napoveda: 'Nejdřív sečti obě ceny, teprve součet zaokrouhli na celé koruny (podle desetin: 0 až 4 dolů, 5 až 9 nahoru).',
  };
}

function slovni(r: Rng, id: string): Priklad {
  if (r.dalsi() < 0.15) return slovniHotovost(r, id);
  const s = r.vyber(SABLONY);
  // čísla v pořadí, jak jsou v textu; odčítáme vždy menší od většího
  const [x, y] = s.cisla(r);
  const [a, b] = s.op === '-' && porovnej(x, y) < 0 ? [y, x] : [x, y];
  const res = scitaniPostup(a, s.op, b);
  return {
    id,
    uroven: 3,
    slovni: s.text(textD(x), textD(y)),
    zadaniTex: `${res.zadaniTex} \\text{ (slovní)}`,
    odpoved: { typ: 'desetinne', hodnota: res.vysl },
    jednotka: s.jednotka,
    reseni: [{ nadpis: s.uvaha, reseni: { ...res, zaverTex: `${res.zaverTex}\\text{ ${s.jednotka}}` } }],
    napoveda: `${s.uvaha} Čísla napiš pod sebe tak, aby desetinné čárky byly pod sebou, a chybějící místa doplň nulami.`,
  };
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'rad' | 'cteni' | 'zlomekNaDes' | 'desNaZlomek' | 'porovnej' | 'vyber' | 'zaokrouhli' | 'secti' | 'odecti' | 'velicina' | 'tri' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
  /** u úrovně 3: jen slovní úlohy (true), jen výpočty (false) */
  slovni?: boolean;
}

type Gen = (r: Rng, id: string) => Priklad;
const pro = (f: (r: Rng, id: string, u: Uroven) => Priklad, u: Uroven): Gen => (r, id) => f(r, id, u);

const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: {
    rad: pro(radP, 1),
    cteni: pro(cteniP, 1),
    zlomekNaDes: pro(zlomekNaDesP, 1),
    desNaZlomek: pro(desNaZlomekP, 1),
    porovnej: pro(porovnejP, 1),
    zaokrouhli: pro(zaokrouhliP, 1),
    secti: pro(sectiP, 1),
    odecti: pro(odectiP, 1),
    velicina: pro(velicinaP, 1),
  },
  2: {
    rad: pro(radP, 2),
    cteni: pro(cteniP, 2),
    zlomekNaDes: pro(zlomekNaDesP, 2),
    desNaZlomek: pro(desNaZlomekP, 2),
    porovnej: pro(porovnejP, 2),
    vyber: pro(vyberP, 2),
    zaokrouhli: pro(zaokrouhliP, 2),
    secti: pro(sectiP, 2),
    odecti: pro(odectiP, 2),
    velicina: pro(velicinaP, 2),
  },
  3: {
    tri: triP,
    zaokrouhli: pro(zaokrouhliP, 3),
    slovni,
  },
};

const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['rad', 0.12], ['cteni', 0.1], ['zlomekNaDes', 0.1], ['desNaZlomek', 0.1], ['porovnej', 0.15], ['zaokrouhli', 0.13], ['secti', 0.1], ['odecti', 0.1], ['velicina', 0.1]],
  2: [['rad', 0.05], ['cteni', 0.07], ['zlomekNaDes', 0.08], ['desNaZlomek', 0.07], ['porovnej', 0.15], ['vyber', 0.1], ['zaokrouhli', 0.15], ['secti', 0.12], ['odecti', 0.13], ['velicina', 0.08]],
  3: [['tri', 0.3], ['zaokrouhli', 0.15], ['slovni', 0.55]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `d${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ && uroven === 3 && volby.slovni !== undefined) typ = volby.slovni ? 'slovni' : t < 0.65 ? 'tri' : 'zaokrouhli';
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
