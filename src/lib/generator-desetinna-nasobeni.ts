// Generátor příkladů k tématu 2.04: násobení a dělení desetinných čísel. Úrovně podle metodické
// podpory RVP ZV (MAT-MAT-001-ZV9-003):
//   1 = Na začátku – „násobí desetinné číslo přirozeným číslem“; k tomu násobení a dělení
//       10, 100, 1 000 posunem čárky a jednoduché slovní úlohy (6 rohlíků po 2,90 Kč)
//   2 = Na cestě   – „násobí a dělí desetinná čísla celými čísly a desetinnými čísly“:
//       zpaměti (0,3 · 0,07) i písemně, dělení beze zbytku včetně připisování nul a 0 celých
//   3 = Splněno    – „řeší úlohy z reálného světa, které obsahují násobení či dělení dvou
//       desetinných čísel“ a „výpočty se dvěma nebo více operacemi“: slovní úlohy, dělení se
//       zaokrouhlením podílu, příklady se dvěma operacemi

import { bezNul, odecti, porovnej, scitaniPostup, secti, texD, textD, type Des } from './desetinna.ts';
import { deleniPostup, nasob, nasobeniPostup, posunPostup, type OpND } from './desetinna-nasobeni.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Číslo s celou částí od–do a přesně k desetinnými místy (poslední číslice není nula). */
function cislo(r: Rng, od: number, do_: number, k: number): Des {
  const cela = r.cislo(od, do_);
  if (k === 0) return { n: cela, d: 0 };
  let dc = r.cislo(0, 10 ** k - 1);
  if (dc % 10 === 0) dc += r.cislo(1, 9);
  return { n: cela * 10 ** k + dc, d: k };
}

/** Číslo z n bez nuly na konci a k míst (k 0 = přirozené). */
const dn = (n: number, d: number): Des => ({ n, d });

/** Přirozené číslo od–do, které nekončí nulou. */
function bezNulyNaKonci(r: Rng, od: number, do_: number): number {
  let x: number;
  do x = r.cislo(od, do_);
  while (x % 10 === 0);
  return x;
}

const opTex = (op: OpND) => (op === '·' ? '\\cdot' : ':');

function vypocet(id: string, uroven: Uroven, a: Des, op: OpND, b: Des, napoveda: string, pokyn = 'Vypočítej.'): Priklad {
  const res = op === '·' ? nasobeniPostup(a, b) : deleniPostup(a, b);
  return {
    id,
    uroven,
    pokyn,
    zadaniTex: `${texD(a)} ${opTex(op)} ${texD(b)}`,
    odpoved: { typ: 'desetinne', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

// ---------------------------------------------------------------------------
// Násobení a dělení 10, 100, 1 000

function posunP(r: Rng, id: string, uroven: Uroven): Priklad {
  const op: OpND = r.dalsi() < 0.5 ? '·' : ':';
  const k = uroven === 1 ? r.cislo(1, 3) : r.cislo(2, 4);
  let x: Des;
  const t = r.dalsi();
  if (op === '·') {
    // často méně desetinných míst, než kolik je nul (52,1 · 100 = 5 210)
    x = t < 0.5 ? cislo(r, 0, 99, r.cislo(1, k)) : cislo(r, 0, 20, r.cislo(1, 3));
    if (uroven === 2 && t < 0.3) x = dn(bezNulyNaKonci(r, 2, 99), 0);
  } else {
    // dělení: často málo číslic před čárkou (0,3 : 100 = 0,003)
    x = t < 0.5 ? cislo(r, 0, 9, r.cislo(0, 2)) : cislo(r, 10, 999, r.cislo(0, 2));
    if (x.n === 0) x = dn(r.cislo(1, 9), 0);
    if (x.d === 0 && x.n % 10 === 0) x = dn(x.n + r.cislo(1, 9), 0);
  }
  const res = posunPostup(x, op, k);
  return {
    id,
    uroven,
    pokyn: 'Vypočítej zpaměti.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda: `Při ${op === '·' ? 'násobení' : 'dělení'} číslem ${textD(dn(10 ** k, 0))} posuň desetinnou čárku o ${k} ${k === 1 ? 'místo' : 'místa'} ${op === '·' ? 'doprava' : 'doleva'}. Chybějící místa doplň nulami.`,
  };
}

// ---------------------------------------------------------------------------
// Násobení

/** Zpaměti: desetinné číslo s jednou nebo dvěma platnými číslicemi krát jednociferné číslo. */
function nasobZpametiP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: Des;
  if (uroven === 1) {
    a = r.dalsi() < 0.6 ? dn(r.cislo(1, 9), r.cislo(1, 2)) : dn(bezNulyNaKonci(r, 11, 49), 1);
    b = dn(r.cislo(2, 9), 0);
  } else {
    a = r.dalsi() < 0.5 ? dn(r.cislo(2, 9), r.cislo(1, 2)) : dn(bezNulyNaKonci(r, 11, 25), r.cislo(1, 2));
    b = dn(r.cislo(2, 9), r.cislo(1, 2));
    if (r.dalsi() < 0.15) b = dn(1, r.cislo(1, 2)); // · 0,1 a · 0,01
  }
  if (r.dalsi() < 0.4) [a, b] = [b, a];
  return vypocet(
    id,
    uroven,
    a,
    '·',
    b,
    'Vynásob čísla, jako by neměla desetinnou čárku. Výsledek musí mít tolik desetinných míst, kolik jich mají oba činitelé dohromady. Chybějící místa doplň zleva nulami.',
    'Vypočítej zpaměti.',
  );
}

/** Písemně: desetinné číslo krát přirozené číslo. */
function nasobPrirP(r: Rng, id: string, uroven: Uroven): Priklad {
  const k = r.cislo(1, 3);
  const a = k === 3 ? dn(bezNulyNaKonci(r, 11, 999), 3) : cislo(r, r.dalsi() < 0.3 ? 0 : 1, 99, k);
  const b = dn(uroven === 1 && r.dalsi() < 0.5 ? r.cislo(3, 9) : bezNulyNaKonci(r, 11, uroven === 1 ? 49 : 99), 0);
  return vypocet(id, uroven, a, '·', b, 'Násob písemně jako přirozená čísla. Ve výsledku odpočítej zprava tolik desetinných míst, kolik jich má desetinné číslo.');
}

/** Písemně: dvě desetinná čísla. */
function nasobP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: Des;
  do {
    a = cislo(r, r.dalsi() < 0.25 ? 0 : 1, 60, r.cislo(1, 2));
    b = cislo(r, r.dalsi() < 0.3 ? 0 : 1, 9, r.cislo(1, 2));
  } while (String(a.n).length < 2 || String(b.n).length < 2 || a.d + b.d > 4);
  return vypocet(id, uroven, a, '·', b, 'Násob písemně, jako by čísla neměla čárky. Součin má tolik desetinných míst, kolik mají oba činitelé dohromady. Výsledek zkontroluj odhadem.');
}

// ---------------------------------------------------------------------------
// Dělení

/** Dělení přirozeným číslem beze zbytku (podíl je desetinné číslo). */
function delPrirP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: number;
  let q: Des;
  const t = r.dalsi();
  if (t > 0.7) {
    // dělitel 2, 4, 5 nebo 8: číslice dělence dojdou dřív, než dělení skončí, připisujeme nuly
    // (Krynický 3,1 : 4 = 0,775; 12,1 : 8 = 1,5125)
    b = r.vyber([2, 4, 5, 8]);
    do a = cislo(r, r.dalsi() < 0.4 ? 0 : 1, 40, r.cislo(0, 2));
    while (a.n % b === 0 || a.n < 3);
    return vypocet(
      id,
      uroven,
      a,
      ':',
      dn(b, 0),
      'Děl jako přirozená čísla. Jakmile připíšeš první číslici za desetinnou čárkou dělence, napiš čárku i do podílu. Když číslice dojdou, připisuj nuly.',
    );
  }
  for (;;) {
    b = uroven === 1 || t < 0.5 ? r.cislo(2, 9) : r.cislo(11, 25);
    if (t < 0.3) q = dn(bezNulyNaKonci(r, 2, 99), r.cislo(2, 3)); // podíl začíná 0,0…
    else q = cislo(r, r.dalsi() < 0.3 ? 0 : 1, 60, r.cislo(1, 2));
    if (q.n < 10 && q.d === 3) continue;
    a = bezNul(nasob(q, dn(b, 0)));
    if (a.d <= 3 && a.n % 10 !== 0 && (a.d > 0 || r.dalsi() < 0.3)) break;
  }
  return vypocet(
    id,
    uroven,
    a,
    ':',
    dn(b, 0),
    'Děl jako přirozená čísla. Jakmile připíšeš první číslici za desetinnou čárkou dělence, napiš čárku i do podílu. Když číslice dojdou, připisuj nuly.',
  );
}

/** Dělení desetinným číslem beze zbytku. */
function delDesP(r: Rng, id: string, uroven: Uroven): Priklad {
  let a: Des;
  let b: Des;
  for (;;) {
    const t = r.dalsi();
    b = t < 0.5 ? dn(r.cislo(2, 9), r.cislo(1, 2)) : dn(bezNulyNaKonci(r, 11, 25), r.cislo(1, 2));
    const q = r.dalsi() < 0.4 ? dn(bezNulyNaKonci(r, 2, 60), 0) : cislo(r, r.dalsi() < 0.3 ? 0 : 1, 30, 1);
    a = bezNul(nasob(q, b));
    if (a.d <= 3 && a.n % 10 !== 0) break;
  }
  return vypocet(
    id,
    uroven,
    a,
    ':',
    b,
    'Dělence i dělitele vynásob stejným číslem (10, 100 …) tak, aby dělitel byl přirozené číslo. Pak děl jako obvykle. Zkoušku dělej s původním dělitelem.',
  );
}

/** Dělení, které nevychází: podíl se zaokrouhlí. */
function zaokrouhliP(r: Rng, id: string): Priklad {
  let a: Des;
  let b: Des;
  let mst: number;
  let res: ReturnType<typeof deleniPostup>;
  for (;;) {
    mst = r.vyber([1, 2, 2]);
    const t = r.dalsi();
    a = t < 0.4 ? dn(r.cislo(2, 60), 0) : cislo(r, 0, 40, r.cislo(1, 2));
    b = t < 0.7 ? dn(r.vyber([3, 6, 7, 9, 11, 12, 13]), 0) : dn(r.vyber([3, 6, 7, 9, 11, 12]), 1);
    try {
      res = deleniPostup(a, b, { mist: mst });
    } catch {
      continue;
    }
    if (!res.presne && bezNul(res.vysl).n > 0) break;
  }
  const nazev = mst === 1 ? 'desetiny' : 'setiny';
  return {
    id,
    uroven: 3,
    pokyn: `Vypočítej a podíl zaokrouhli na ${nazev}.`,
    zadaniTex: `${texD(a)} : ${texD(b)}`,
    zobrazeniTex: `${texD(a)} : ${texD(b)} \\doteq \\;?`,
    odpoved: { typ: 'desetinne', hodnota: res.vysl, mist: mst },
    reseni: [{ reseni: res }],
    napoveda: `Děl o jedno desetinné místo víc, než potřebuješ (na ${mst + 1} místa), a pak zaokrouhli na ${nazev}. Nulu na konci zaokrouhleného výsledku nevynechávej.`,
  };
}

// ---------------------------------------------------------------------------
// Dvě operace: násobení nebo dělení má přednost před sčítáním a odčítáním

function dveP(r: Rng, id: string): Priklad {
  let a: Des;
  let b: Des;
  let c: Des;
  let op1: OpND;
  let op2: '+' | '-';
  let mezi: Des;
  for (;;) {
    op1 = r.dalsi() < 0.6 ? '·' : ':';
    op2 = r.dalsi() < 0.5 ? '+' : '-';
    if (op1 === '·') {
      a = cislo(r, 0, 12, 1);
      b = r.dalsi() < 0.5 ? dn(r.cislo(2, 9), 0) : dn(r.cislo(2, 9), 1);
      mezi = bezNul(nasob(a, b));
    } else {
      b = r.dalsi() < 0.5 ? dn(r.cislo(2, 9), 0) : dn(r.cislo(2, 9), 1);
      mezi = cislo(r, 0, 20, 1);
      a = bezNul(nasob(mezi, b));
      if (a.d > 2) continue;
    }
    c = cislo(r, 0, 15, r.cislo(1, 2));
    if (op2 === '-' && porovnej(mezi, c) <= 0) continue;
    if (mezi.n === 0) continue;
    break;
  }
  const prvni = op1 === '·' ? nasobeniPostup(a, b) : deleniPostup(a, b);
  const v = op2 === '+' ? secti(prvni.vysl, c) : odecti(prvni.vysl, c);
  const druhy = scitaniPostup(prvni.vysl, op2, c);
  const zadaniTex = `${texD(a)} ${opTex(op1)} ${texD(b)} ${op2 === '+' ? '+' : '-'} ${texD(c)}`;
  return {
    id,
    uroven: 3,
    pokyn: 'Vypočítej. Pozor na pořadí operací.',
    zadaniTex,
    odpoved: { typ: 'desetinne', hodnota: bezNul(v) },
    reseni: [
      { nadpis: `${op1 === '·' ? 'Násobení' : 'Dělení'} má přednost před ${op2 === '+' ? 'sčítáním' : 'odčítáním'}. Nejdřív $${prvni.zadaniTex}$:`, reseni: prvni },
      {
        nadpis: `Teď k mezivýsledku ${op2 === '+' ? 'přičteme' : 'od mezivýsledku odečteme'} $${texD(c)}$:`,
        reseni: { ...druhy, zaverTex: `${zadaniTex} = ${texD(bezNul(v))}` },
      },
    ],
    napoveda: `Nejdřív ${op1 === '·' ? 'násob' : 'děl'}, teprve potom ${op2 === '+' ? 'sčítej' : 'odčítej'}. Při sčítání a odčítání dej desetinné čárky pod sebe.`,
  };
}

// ---------------------------------------------------------------------------
// Slovní úlohy

interface Sablona {
  /** čísla úlohy: a op b */
  cisla: (r: Rng) => [Des, OpND, Des];
  text: (a: string, b: string) => string;
  uvaha: string;
  jednotka: string;
  /** když dělení nevychází: zaokrouhlit na tolik míst */
  mist?: number;
}

/** „1 rohlík“, „3 rohlíky“, „5 rohlíků“ */
const tvar = (n: number, jeden: string, dva: string, pet: string) => `${n} ${n === 1 ? jeden : n >= 2 && n <= 4 ? dva : pet}`;
const des = (s: string): Des => {
  const [c, d = ''] = s.split(',');
  return { n: Number(c + d), d: d.length };
};

/** cena v korunách s nulou na místě setin, třeba 32,90 */
const cena = (r: Rng, od: number, do_: number): Des => dn(r.cislo(od, do_) * 10 + r.cislo(1, 9), 1);
/** cena zapsaná se dvěma místy (32,90 Kč) */
const kc = (x: Des) => textD(x.d === 1 ? { n: x.n * 10, d: 2 } : x);

const SABLONY_1: Sablona[] = [
  {
    cisla: (r) => [cena(r, 2, 15), '·', dn(r.cislo(3, 9), 0)],
    text: (a, b) => `Jeden rohlík stojí ${a} Kč. Kolik korun zaplatíš za ${tvar(Number(b), 'rohlík', 'rohlíky', 'rohlíků')}?`,
    uvaha: 'Cenu jednoho rohlíku vynásobíme počtem rohlíků.',
    jednotka: 'Kč',
  },
  {
    cisla: (r) => [des(r.vyber(['1,5', '0,5', '0,75', '0,25', '0,33', '1,25'])), '·', dn(r.cislo(4, 12), 0)],
    text: (a, b) => `V jedné lahvi je ${a} litru vody. Kolik litrů vody je v ${b} lahvích?`,
    uvaha: 'Objem jedné lahve vynásobíme počtem lahví.',
    jednotka: 'l',
  },
  {
    cisla: (r) => [dn(r.cislo(55, 78), 2), '·', dn(r.cislo(6, 20), 0)],
    text: (a, b) => `Jeden Tomášův krok měří ${a} m. Kolik metrů ujde Tomáš, když udělá ${b} kroků?`,
    uvaha: 'Délku kroku vynásobíme počtem kroků.',
    jednotka: 'm',
  },
];

const SABLONY_3: Sablona[] = [
  {
    cisla: (r) => [cena(r, 25, 69), '·', dn(bezNulyNaKonci(r, 11, 35), 1)],
    text: (a, b) => `Kilogram jablek stojí ${a} Kč. Maminka koupila ${b} kg jablek. Kolik korun zaplatila?`,
    uvaha: 'Cenu jednoho kilogramu vynásobíme hmotností.',
    jednotka: 'Kč',
  },
  {
    cisla: (r) => [cena(r, 36, 42), '·', dn(bezNulyNaKonci(r, 201, 459), 1)],
    text: (a, b) => `Litr benzínu stojí ${a} Kč. Táta natankoval ${b} litru. Kolik korun zaplatil?`,
    uvaha: 'Cenu jednoho litru vynásobíme počtem litrů.',
    jednotka: 'Kč',
  },
  {
    cisla: (r) => [dn(bezNulyNaKonci(r, 61, 189), 1), '·', dn(bezNulyNaKonci(r, 31, 89), 1)],
    text: (a, b) => `Zahrada má tvar obdélníku s rozměry ${a} m a ${b} m. Jaký je její obsah?`,
    uvaha: 'Obsah obdélníku vypočítáme jako součin délek jeho stran.',
    jednotka: 'm²',
  },
  {
    cisla: (r) => {
      const kus = des(r.vyber(['0,4', '0,5', '0,6', '0,75', '0,8', '1,2', '1,5', '2,5', '0,25', '0,35']));
      const pocet = r.cislo(6, 40);
      return [bezNul(nasob(kus, dn(pocet, 0))), ':', kus];
    },
    text: (a, b) => `Provaz dlouhý ${a} m rozstříháme na kousky dlouhé ${b} m. Kolik kousků bude?`,
    uvaha: 'Zjišťujeme, kolikrát se délka kousku vejde do délky provazu, takže dělíme.',
    jednotka: 'kousků',
  },
  {
    cisla: (r) => {
      const sklenice = des(r.vyber(['0,2', '0,25', '0,3', '0,33', '0,5']));
      const pocet = r.cislo(4, 12);
      return [bezNul(nasob(sklenice, dn(pocet, 0))), ':', sklenice];
    },
    text: (a, b) => `Limonádu z nádoby s objemem ${a} l rozléváme do sklenic po ${b} l. Kolik sklenic naplníme?`,
    uvaha: 'Zjišťujeme, kolikrát se objem sklenice vejde do objemu nádoby, takže dělíme.',
    jednotka: 'sklenic',
  },
  {
    cisla: (r) => {
      const zaKg = cena(r, 18, 39);
      const kg = dn(bezNulyNaKonci(r, 12, 39), 1);
      return [nasob(zaKg, kg), ':', kg];
    },
    text: (a, b) => `Za ${b} kg sýra jsme zaplatili ${a} Kč. Kolik korun stojí 1 kg sýra?`,
    uvaha: 'Celkovou cenu vydělíme hmotností.',
    jednotka: 'Kč',
  },
  {
    cisla: (r) => {
      const litry = dn(bezNulyNaKonci(r, 31, 79), 1);
      // celková cena odpovídá ceně kolem 35 až 42 Kč za litr a je zaokrouhlená na koruny
      return [dn(Math.round((litry.n / 10) * r.cislo(35, 42)) + r.cislo(1, 3), 0), ':', litry];
    },
    text: (a, b) => `Petr koupil ${b} litru benzínu do motorové pily a zaplatil ${a} Kč. Kolik korun stojí 1 litr? Výsledek zaokrouhli na haléře (setiny).`,
    uvaha: 'Celkovou cenu vydělíme počtem litrů. Dělení nevychází, podíl zaokrouhlíme na setiny.',
    jednotka: 'Kč',
    mist: 2,
  },
  {
    cisla: (r) => [dn(r.vyber([65, 72, 58, 81, 49, 54]), 1), ':', dn(r.vyber([4, 5, 2]), 0)],
    text: (a, b) => `Auto spotřebuje na 100 km ${a} litru benzínu. Kolik litrů spotřebuje na ${100 / Number(b)} km?`,
    uvaha: '',
    jednotka: 'l',
  },
];

function slovniZeSablony(s: Sablona, r: Rng, id: string, uroven: Uroven): Priklad {
  const [a, op, b] = s.cisla(r);
  const res = op === '·' ? nasobeniPostup(a, b) : deleniPostup(a, b, s.mist !== undefined ? { mist: s.mist } : {});
  const zapis = (x: Des) => (s.jednotka === 'Kč' ? kc(x) : textD(x));
  // u spotřeby je „b“ počet dílů ze 100 km, text chce délku úseku
  const text = s.text(zapis(a), textD(b));
  const uvaha = s.uvaha || `${textD(dn(100, 0))} km je ${textD(b)}krát víc než ${100 / b.n} km, spotřeba bude ${textD(b)}krát menší. Dělíme ${textD(b)}.`;
  return {
    id,
    uroven,
    slovni: text,
    zadaniTex: `${texD(a)} ${opTex(op)} ${texD(b)} \\text{ (slovní)}`,
    odpoved: { typ: 'desetinne', hodnota: res.vysl, ...(s.mist !== undefined && !(res as { presne?: boolean }).presne ? { mist: s.mist } : {}) },
    jednotka: s.jednotka === 'kousků' || s.jednotka === 'sklenic' ? undefined : s.jednotka,
    reseni: [{ nadpis: uvaha, reseni: { ...res, zaverTex: `${res.zaverTex}${s.jednotka === 'kousků' || s.jednotka === 'sklenic' ? '' : `\\text{ ${s.jednotka}}`}` } }],
    napoveda: `${uvaha} ${op === '·' ? 'Součin má tolik desetinných míst, kolik mají oba činitelé dohromady.' : 'Když je dělitel desetinné číslo, vynásob dělence i dělitele stejným číslem, aby dělitel byl přirozené číslo.'}`,
  };
}

function slovni1(r: Rng, id: string): Priklad {
  return slovniZeSablony(r.vyber(SABLONY_1), r, id, 1);
}

function slovni3(r: Rng, id: string): Priklad {
  return slovniZeSablony(r.vyber(SABLONY_3), r, id, 3);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'posun' | 'nasobZpameti' | 'nasobPrir' | 'nasob' | 'delPrir' | 'delDes' | 'zaokrouhli' | 'dve' | 'slovni';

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
    posun: pro(posunP, 1),
    nasobZpameti: pro(nasobZpametiP, 1),
    nasobPrir: pro(nasobPrirP, 1),
    slovni: slovni1,
  },
  2: {
    posun: pro(posunP, 2),
    nasobZpameti: pro(nasobZpametiP, 2),
    nasobPrir: pro(nasobPrirP, 2),
    nasob: pro(nasobP, 2),
    delPrir: pro(delPrirP, 2),
    delDes: pro(delDesP, 2),
  },
  3: {
    zaokrouhli: zaokrouhliP,
    dve: dveP,
    slovni: slovni3,
  },
};

const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['posun', 0.35], ['nasobZpameti', 0.25], ['nasobPrir', 0.25], ['slovni', 0.15]],
  2: [['posun', 0.08], ['nasobZpameti', 0.17], ['nasobPrir', 0.1], ['nasob', 0.2], ['delPrir', 0.25], ['delDes', 0.2]],
  3: [['zaokrouhli', 0.2], ['dve', 0.2], ['slovni', 0.6]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `dn${uroven}-${seed}`;
  const t = r.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ && uroven === 3 && volby.slovni !== undefined) typ = volby.slovni ? 'slovni' : t < 0.5 ? 'zaokrouhli' : 'dve';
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
