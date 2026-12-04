// Generátor příkladů k tématu 2.10: celá čísla, číselná osa, opačné číslo, absolutní hodnota,
// porovnávání. Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-002, Na začátku:
// „Porovnává celá čísla a zobrazuje je na číselnou osu.“, minimální úroveň: „Pozná záporná čísla
// a rozliší je v běžných situacích.“):
//   1 = Na začátku – záporné číslo v běžné situaci (teploměr, výtah, hladina, účet), přečti číslo
//       na ose s dílkem 1 nebo 2, opačné číslo, absolutní hodnota, porovnání malých čísel
//   2 = Na cestě   – osa s dílkem 5, 10, 25 …, zápis −(−7), výpočty s absolutními hodnotami,
//       porovnání výrazů s absolutní hodnotou a opačným číslem, uspořádání pěti čísel, |x| = 5
//   3 = Splněno    – celá čísla v rozmezí (−4 < x < 3), |x| < 4, čísla v dané vzdálenosti,
//       vzdálenost dvou čísel na ose, uspořádání s absolutními hodnotami a slovní úlohy

import {
  absMensiPostup,
  absPostup,
  absVyrazPostup,
  cislo,
  KONTEXTY,
  meziPostup,
  opacnePostup,
  osaPostup,
  porovnejPostup,
  sAbsPostup,
  situacePostup,
  textC,
  texC,
  usporadejPostup,
  vzdalenaOdPostup,
  vzdalenostPostup,
  vVe,
  type ClenAbs,
  type Kontext,
  type OpAbs,
  type OsaZadani,
  type VyrazC,
} from './cela-cisla.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** číslo do slovního zadání (záporné jako matematika, aby se minus vysázelo správně) */
const $c = (n: number) => (n < 0 ? `$${n}$` : String(n));
const nenula = (r: Rng, max: number) => r.cislo(1, max) * (r.dalsi() < 0.5 ? -1 : 1);

const NAP_ABS = 'Absolutní hodnota je vzdálenost čísla od nuly. Vzdálenost nikdy není záporná.';
const NAP_POROVNEJ = 'Větší je číslo, které leží na ose víc vpravo. Každé kladné číslo je větší než každé záporné. Ze dvou záporných je větší to, které je blíž nule.';
const NAP_SEZNAM = 'Čísla odděl čárkou nebo středníkem, třeba -2, 0, 3.';

// ---------------------------------------------------------------------------
// Záporná čísla v běžných situacích

function situace(r: Rng, id: string): Priklad {
  const kontext = r.vyber<Kontext>(['teplota', 'teplota', 'hladina', 'vytah', 'ucet']);
  const zaporne = r.dalsi() < 0.75;
  let n: number;
  let text: string;
  if (kontext === 'teplota') {
    n = r.cislo(1, 18) * (zaporne ? -1 : 1);
    text = `${r.vyber(['Ráno', 'V noci', 'V poledne'])} ukazoval teploměr ${KONTEXTY.teplota.slovy(n)}. Zapiš teplotu celým číslem.`;
  } else if (kontext === 'hladina') {
    n = r.cislo(2, 40) * (zaporne ? -1 : 1);
    text = zaporne
      ? `Potápěčka plave ${-n} m pod hladinou moře. Hladina je 0. Zapiš její polohu celým číslem.`
      : `Racek letí ${n} m nad hladinou moře. Hladina je 0. Zapiš jeho polohu celým číslem.`;
  } else if (kontext === 'vytah') {
    n = zaporne ? -r.cislo(1, 3) : r.cislo(1, 9);
    text = zaporne
      ? `Ve výtahu je přízemí označené 0. Auto parkuje ${vVe(-n)} ${-n}. podzemním podlaží. Které číslo zmáčkneš ve výtahu?`
      : `Ve výtahu je přízemí označené 0. Kamarád bydlí ${vVe(n)} ${n}. patře. Které číslo zmáčkneš ve výtahu?`;
  } else {
    n = r.cislo(1, 18) * 50 * (zaporne ? -1 : 1);
    const [jm, sl] = r.vyber([
      ['Ondra', 'dluží'],
      ['Klára', 'dluží'],
      ['Pan Novák', 'dluží'],
    ] as const);
    const jeho = jm === 'Klára' ? 'jejího' : 'jeho';
    text = zaporne
      ? `${jm} ${sl} bance ${-n} Kč a na účtu nemá žádné peníze. Jaký je zůstatek ${jeho} účtu? Zapiš celým číslem.`
      : `${jm} má na účtu ${n} Kč a nic nedluží. Jaký je zůstatek ${jeho} účtu? Zapiš celým číslem.`;
  }
  const res = situacePostup({ kontext, n });
  return {
    id,
    uroven: 1,
    slovni: text,
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: n },
    reseni: [{ reseni: res }],
    jednotka: KONTEXTY[kontext].jednotka || undefined,
    napoveda: 'Co je tady nula? Hodnoty pod nulou (pod hladinou, v podzemí, dluh) jsou záporná čísla se znaménkem minus.',
  };
}

// ---------------------------------------------------------------------------
// Číselná osa

function osa(r: Rng, id: string, uroven: Uroven): Priklad {
  const krok = uroven === 1 ? r.vyber([1, 1, 1, 2]) : r.vyber([2, 5, 5, 10, 10, 20, 25, 50, 100]);
  const dilku = 10;
  const nula = r.cislo(3, 7);
  const od = -nula * krok;
  // popsané číslo vpravo od nuly (u úrovně 2 i vlevo)
  const vpravo = uroven === 1 || r.dalsi() < 0.6;
  const vzd = krok === 1 ? 1 : r.cislo(1, 2);
  const popsane = vpravo ? Math.min(vzd, dilku - nula) * krok : -Math.min(vzd, nula) * krok;
  let bod = 0;
  for (let i = 0; i < 50; i++) {
    const idx = r.cislo(0, dilku - 1); // poslední čárka je u šipky
    bod = od + idx * krok;
    if (bod !== 0 && bod !== popsane && (bod < 0 || r.dalsi() < 0.3)) break;
  }
  if (bod === 0 || bod === popsane) bod = od;
  const o: OsaZadani = { od, dilku, krok, popsane: [0, popsane], bod, jmeno: 'A' };
  const res = osaPostup(o);
  return {
    id,
    uroven,
    pokyn: 'Jaké číslo patří k bodu A na číselné ose?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: 'A = \\;?',
    osa: o,
    odpoved: { typ: 'cislo', hodnota: bod },
    reseni: [{ reseni: res }],
    napoveda: krok === 1 ? 'Počítej dílky od nuly. Vlevo od nuly jsou záporná čísla.' : 'Nejdřív zjisti, kolik je jeden dílek: kolik dílků je mezi nulou a popsaným číslem? Pak počítej dílky od nuly k bodu A.',
  };
}

// ---------------------------------------------------------------------------
// Opačné číslo a absolutní hodnota

function opacne1(r: Rng, id: string): Priklad {
  const n = r.dalsi() < 0.08 ? 0 : nenula(r, 25);
  const res = opacnePostup(n);
  return {
    id,
    uroven: 1,
    pokyn: `Napiš číslo opačné k číslu ${textC(n)}.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${texC(n)} \\;\\longrightarrow\\; ?`,
    odpoved: { typ: 'cislo', hodnota: n === 0 ? 0 : -n },
    reseni: [{ reseni: res }],
    napoveda: 'Opačné číslo leží na ose ve stejné vzdálenosti od nuly, ale na druhé straně. Změní se jen znaménko.',
  };
}

function opacne2(r: Rng, id: string): Priklad {
  const n = r.dalsi() < 0.75 ? -r.cislo(2, 60) : r.cislo(2, 60);
  const res = opacnePostup(n);
  return {
    id,
    uroven: 2,
    pokyn: 'Vypočítej.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: -n },
    reseni: [{ reseni: res }],
    napoveda: 'Mínus před závorkou znamená „číslo opačné k“. Opačné číslo k zápornému je kladné.',
  };
}

function abs1(r: Rng, id: string): Priklad {
  const n = r.dalsi() < 0.08 ? 0 : r.dalsi() < 0.75 ? -r.cislo(1, 40) : r.cislo(1, 40);
  const res = absPostup(n);
  return {
    id,
    uroven: 1,
    pokyn: 'Urči absolutní hodnotu.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: Math.abs(n) },
    reseni: [{ reseni: res }],
    napoveda: NAP_ABS,
  };
}

function absVyraz(r: Rng, id: string): Priklad {
  const op = r.vyber<OpAbs>(['+', '+', '-', '·']);
  let a: ClenAbs;
  let b: ClenAbs;
  if (op === '·') {
    a = r.dalsi() < 0.5 ? { n: r.cislo(2, 9), abs: false } : { n: -r.cislo(2, 9), abs: true };
    b = { n: -r.cislo(2, 9), abs: true };
  } else {
    a = { n: nenula(r, 30), abs: true };
    b = { n: nenula(r, 30), abs: true };
    if (op === '-' && Math.abs(a.n) < Math.abs(b.n)) [a, b] = [b, a];
    if (a.n > 0 && b.n > 0) a = { n: -a.n, abs: true };
  }
  const res = absVyrazPostup(a, op, b);
  return {
    id,
    uroven: 2,
    pokyn: 'Vypočítej.',
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda: 'Nejdřív spočítej každou absolutní hodnotu zvlášť (vzdálenost od nuly), pak počítej s obyčejnými čísly.',
  };
}

function sAbs(r: Rng, id: string): Priklad {
  const k = r.dalsi() < 0.1 ? 0 : r.cislo(1, 30);
  const res = sAbsPostup(k);
  return {
    id,
    uroven: 2,
    pokyn: 'Napiš všechna celá čísla x, pro která platí:',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'celaSeznam', hodnoty: res.cisla },
    reseni: [{ reseni: res }],
    napoveda: `Která čísla jsou od nuly vzdálená ${k}? Podívej se vlevo i vpravo od nuly. ${NAP_SEZNAM}`,
  };
}

// ---------------------------------------------------------------------------
// Porovnávání a uspořádání

function porovnejPriklad(id: string, uroven: Uroven, a: VyrazC, b: VyrazC): Priklad {
  const res = porovnejPostup(a, b);
  return {
    id,
    uroven,
    pokyn: 'Porovnej čísla. Doplň znak <, = nebo >.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex.replace('?', '\\square'),
    odpoved: { typ: 'porovnani', znak: res.znak },
    reseni: [{ reseni: res }],
    napoveda: NAP_POROVNEJ,
  };
}

function porovnej1(r: Rng, id: string): Priklad {
  const t = r.dalsi();
  let x: number;
  let y: number;
  if (t < 0.45) {
    // dvě záporná čísla
    x = -r.cislo(1, 20);
    do y = -r.cislo(1, 20);
    while (y === x && r.dalsi() < 0.9);
  } else if (t < 0.8) {
    x = -r.cislo(1, 20);
    y = r.cislo(1, 20);
  } else {
    x = -r.cislo(1, 20);
    y = 0;
  }
  if (r.dalsi() < 0.5) [x, y] = [y, x];
  return porovnejPriklad(id, 1, cislo(x), cislo(y));
}

function porovnej2(r: Rng, id: string): Priklad {
  const t = r.dalsi();
  if (t < 0.3) {
    // větší záporná čísla, která se liší pořadím číslic (−54 a −45)
    const a = r.cislo(1, 9);
    let b = r.cislo(0, 9);
    if (a === b) b = (b + 3) % 10;
    const x = -(a * 10 + b);
    const y = b === 0 ? -r.cislo(11, 99) : -(b * 10 + a);
    return porovnejPriklad(id, 2, cislo(x), cislo(y));
  }
  // jedna strana je výraz s absolutní hodnotou nebo opačným číslem
  const typ = r.vyber<VyrazC['typ']>(['abs', 'abs', 'opacne', 'minusAbs']);
  const n = typ === 'opacne' ? -r.cislo(1, 30) : nenula(r, 30);
  const v: VyrazC = { typ, n } as VyrazC;
  const h = typ === 'abs' ? Math.abs(n) : typ === 'opacne' ? -n : -Math.abs(n);
  const druhy = r.vyber([h, h + r.vyber([-2, -1, 1, 2]), -h, n]);
  const b: VyrazC = r.dalsi() < 0.3 ? { typ: 'abs', n: druhy === 0 ? -1 : -Math.abs(druhy) } : cislo(druhy);
  return r.dalsi() < 0.5 ? porovnejPriklad(id, 2, v, b) : porovnejPriklad(id, 2, b, v);
}

function usporadejPriklad(id: string, uroven: Uroven, cisla: VyrazC[], smer: 'vzestupne' | 'sestupne'): Priklad {
  const res = usporadejPostup(cisla, smer);
  const vyrazy = cisla.some((c) => c.typ !== 'cislo');
  return {
    id,
    uroven,
    pokyn: `Seřaď čísla ${smer === 'vzestupne' ? 'od nejmenšího po největší' : 'od největšího po nejmenší'}.${vyrazy ? ' Výrazy zapiš jejich hodnotou.' : ''}`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'poradi', hodnoty: res.poradi },
    reseni: [{ reseni: res }],
    napoveda: `Záporná čísla jsou nejmenší: čím dál od nuly, tím menší. Pak je nula a nakonec kladná čísla. ${NAP_SEZNAM}`,
  };
}

/** n různých celých čísel, aspoň dvě záporná */
function ruzna(r: Rng, n: number, max: number): number[] {
  const s = new Set<number>();
  s.add(-r.cislo(1, max));
  while (s.size < 2) s.add(-r.cislo(1, max));
  while (s.size < n) s.add(r.cislo(-max, max));
  const out = [...s];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r.dalsi() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function usporadej2(r: Rng, id: string): Priklad {
  return usporadejPriklad(id, 2, ruzna(r, 5, 25).map(cislo), r.dalsi() < 0.6 ? 'vzestupne' : 'sestupne');
}

function usporadej3(r: Rng, id: string): Priklad {
  // jako v úloze z výzkumu L. Bejčkové: −4; −3; |−3|; 0; 3; |−2|
  const zakl = ruzna(r, 4, 12);
  const k = r.cislo(1, 12);
  const vyrazy: VyrazC[] = [{ typ: 'abs', n: -k }, r.vyber<VyrazC>([{ typ: 'abs', n: -r.cislo(1, 12) }, { typ: 'opacne', n: -r.cislo(1, 12) }, { typ: 'minusAbs', n: r.cislo(1, 12) }])];
  const vse = [...zakl.map(cislo), ...vyrazy];
  for (let i = vse.length - 1; i > 0; i--) {
    const j = Math.floor(r.dalsi() * (i + 1));
    [vse[i], vse[j]] = [vse[j], vse[i]];
  }
  return usporadejPriklad(id, 3, vse, r.dalsi() < 0.7 ? 'vzestupne' : 'sestupne');
}

// ---------------------------------------------------------------------------
// Úroveň 3: rozmezí, vzdálenost, slovní úlohy

function meziPriklad(r: Rng, id: string): Priklad {
  const a = -r.cislo(1, 8);
  const b = r.dalsi() < 0.7 ? r.cislo(0, 6) : a + r.cislo(2, 6);
  if (b - a < 2) return meziPriklad(r, id);
  const res = meziPostup(a, b);
  if (r.dalsi() < 0.3) {
    return {
      id,
      uroven: 3,
      pokyn: 'Kolik celých čísel x vyhovuje nerovnici?',
      zadaniTex: res.zadaniTex,
      zobrazeniTex: res.zadaniTex,
      odpoved: { typ: 'cislo', hodnota: res.cisla.length },
      reseni: [{ reseni: { ...res, zaverTex: `\\text{počet čísel} = ${res.cisla.length}` } }],
      napoveda: 'Vypiš všechna celá čísla mezi krajními čísly a spočítej je. Krajní čísla nepočítej, znak < je ostrý.',
    };
  }
  return {
    id,
    uroven: 3,
    pokyn: 'Napiš všechna celá čísla x, která vyhovují nerovnici:',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'celaSeznam', hodnoty: res.cisla },
    reseni: [{ reseni: res }],
    napoveda: `Krajní čísla do výsledku nepatří, znak < je ostrý. ${NAP_SEZNAM}`,
  };
}

function absMensi(r: Rng, id: string): Priklad {
  const k = r.cislo(2, 6);
  const vcetne = r.dalsi() < 0.4;
  const res = absMensiPostup(k, vcetne);
  return {
    id,
    uroven: 3,
    pokyn: 'Napiš všechna celá čísla x, pro která platí:',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'celaSeznam', hodnoty: res.cisla },
    reseni: [{ reseni: res }],
    napoveda: `Hledáš čísla, která jsou od nuly vzdálená ${vcetne ? `nejvýš ${k}` : `méně než ${k}`}. Nezapomeň na nulu a na záporná čísla. ${NAP_SEZNAM}`,
  };
}

function vzdalenaOd(r: Rng, id: string): Priklad {
  const a = nenula(r, 10);
  const d = r.cislo(2, 8);
  const res = vzdalenaOdPostup(a, d);
  return {
    id,
    uroven: 3,
    pokyn: `Napiš obě celá čísla, která leží na číselné ose ve vzdálenosti ${d} od čísla ${textC(a)}.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${texC(a)} \\;\\pm\\; ${d}`,
    odpoved: { typ: 'celaSeznam', hodnoty: res.cisla },
    reseni: [{ reseni: res }],
    napoveda: `Odpočítej ${d} dílků doleva a ${d} dílků doprava. ${NAP_SEZNAM}`,
  };
}

function vzdalenost(r: Rng, id: string): Priklad {
  let a = -r.cislo(1, 15);
  let b = r.dalsi() < 0.6 ? r.cislo(1, 15) : -r.cislo(1, 15);
  if (a === b) b = a - r.cislo(1, 5);
  if (r.dalsi() < 0.5) [a, b] = [b, a];
  const res = vzdalenostPostup(a, b);
  return {
    id,
    uroven: 3,
    pokyn: `Jak daleko od sebe leží na číselné ose čísla ${textC(a)} a ${textC(b)}?`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${texC(a)} \\;\\longleftrightarrow\\; ${texC(b)}`,
    odpoved: { typ: 'cislo', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda: 'Leží čísla na stejné straně od nuly, nebo na opačných? Na opačných stranách sečti jejich vzdálenosti od nuly.',
  };
}

type Sablona = (r: Rng, id: string) => Priklad | null;

const SLOVNI: Sablona[] = [
  // oteplení
  (r, id) => {
    const rano = -r.cislo(2, 12);
    const odp = r.cislo(-1, 9);
    if (odp <= rano) return null;
    const res = vzdalenostPostup(rano, odp);
    return {
      id,
      uroven: 3,
      slovni: `Ráno ukazoval teploměr ${$c(rano)} °C, odpoledne ${$c(odp)} °C. O kolik stupňů se oteplilo?`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'cislo', hodnota: res.vysl },
      reseni: [{ nadpis: 'Oteplení je vzdálenost obou teplot na stupnici teploměru.', reseni: res }],
      jednotka: '°C',
      napoveda: 'Teploměr je svislá číselná osa. Kolik stupňů je od ranní teploty k nule a kolik od nuly k odpolední?',
    };
  },
  // výtah
  (r, id) => {
    const dole = -r.cislo(1, 3);
    const nahore = r.cislo(1, 9);
    const res = vzdalenostPostup(dole, nahore);
    return {
      id,
      uroven: 3,
      slovni: `Výtah jede z garáží ${vVe(-dole)} ${-dole}. podzemním podlaží (tlačítko ${$c(dole)}) do ${nahore}. patra. Přízemí má tlačítko 0. O kolik pater vyjede?`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'cislo', hodnota: res.vysl },
      reseni: [{ nadpis: `Počet pater je vzdálenost čísel ${$c(dole)} a ${nahore} na svislé ose.`, reseni: res }],
      jednotka: 'pater',
      napoveda: 'Kolik pater je z podzemí do přízemí a kolik z přízemí nahoru?',
    };
  },
  // potápěčka a racek
  (r, id) => {
    const dole = -r.cislo(3, 30);
    const nahore = r.cislo(2, 25);
    const res = vzdalenostPostup(dole, nahore);
    return {
      id,
      uroven: 3,
      slovni: `Potápěčka je ${-dole} m pod hladinou moře, přímo nad ní letí racek ${nahore} m nad hladinou. Jak daleko jsou od sebe?`,
      zadaniTex: res.zadaniTex,
      odpoved: { typ: 'cislo', hodnota: res.vysl },
      reseni: [{ nadpis: `Hladina je 0. Potápěčka je v bodě ${$c(dole)}, racek v bodě ${nahore}.`, reseni: res }],
      jednotka: 'm',
      napoveda: 'Hladina je nula. Kolik metrů je od potápěčky k hladině a kolik od hladiny k rackovi?',
    };
  },
  // kde byla větší zima
  (r, id) => {
    // název obce a tvar „v Jihlavě“
    const [[m1, v1], [m2, v2]] = r.vyber([
      [['Jihlava', 'v Jihlavě'], ['Ostrava', 'v Ostravě']],
      [['Liberec', 'v Liberci'], ['Plzeň', 'v Plzni']],
      [['Brno', 'v Brně'], ['Praha', 'v Praze']],
      [['Klatovy', 'v Klatovech'], ['Zlín', 've Zlíně']],
    ] as const);
    const t1 = -r.cislo(1, 15);
    let t2 = -r.cislo(1, 15);
    if (t2 === t1) t2 = t1 - 2;
    const res = porovnejPostup(cislo(t1), cislo(t2));
    return {
      id,
      uroven: 3,
      slovni: `V noci naměřili ${v1} ${$c(t1)} °C a ${v2} ${$c(t2)} °C. Porovnej obě teploty. Kde byla větší zima?`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: `\\text{${m1}}\\;\\square\\;\\text{${m2}}`,
      odpoved: { typ: 'porovnani', znak: res.znak, leva: m1, prava: m2 },
      reseni: [{ nadpis: 'Větší zima je tam, kde je nižší teplota.', reseni: res }],
      napoveda: 'Obě teploty jsou pod nulou. Vyšší je ta, která je blíž nule.',
    };
  },
  // dluhy
  (r, id) => {
    const d1 = r.cislo(1, 12) * 50;
    let d2 = r.cislo(1, 12) * 50;
    if (d1 === d2) d2 += 100;
    const res = porovnejPostup(cislo(-d1), cislo(-d2));
    return {
      id,
      uroven: 3,
      slovni: `Tomáš dluží kamarádovi ${d1} Kč, Lucie dluží kamarádce ${d2} Kč. Jejich stav peněz zapíšeme jako ${$c(-d1)} Kč a ${$c(-d2)} Kč. Porovnej je.`,
      zadaniTex: res.zadaniTex,
      zobrazeniTex: `\\text{Tomáš}\\;\\square\\;\\text{Lucie}`,
      odpoved: { typ: 'porovnani', znak: res.znak, leva: 'Tomáš', prava: 'Lucie' },
      reseni: [{ nadpis: 'Kdo dluží víc, je na tom hůř: jeho číslo je menší.', reseni: res }],
      napoveda: 'Dluh je záporné číslo. Čím větší dluh, tím menší číslo.',
    };
  },
];

function slovni(r: Rng, id: string): Priklad {
  for (let i = 0; i < 50; i++) {
    const p = r.vyber(SLOVNI)(r, id);
    if (p) return p;
  }
  return SLOVNI[1](r, id)!;
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'situace'
  | 'osa'
  | 'opacne'
  | 'abs'
  | 'porovnej'
  | 'absVyraz'
  | 'sAbs'
  | 'usporadej'
  | 'mezi'
  | 'absMensi'
  | 'vzdalenaOd'
  | 'vzdalenost'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r: Rng, id: string) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: {
    situace,
    osa: (r, id) => osa(r, id, 1),
    opacne: opacne1,
    abs: abs1,
    porovnej: porovnej1,
  },
  2: {
    osa: (r, id) => osa(r, id, 2),
    opacne: opacne2,
    absVyraz,
    porovnej: porovnej2,
    usporadej: usporadej2,
    sAbs,
  },
  3: { usporadej: usporadej3, mezi: meziPriklad, absMensi, vzdalenaOd, vzdalenost, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['situace', 0.2], ['osa', 0.2], ['opacne', 0.15], ['abs', 0.15], ['porovnej', 0.3]],
  2: [['osa', 0.15], ['opacne', 0.1], ['absVyraz', 0.15], ['porovnej', 0.25], ['usporadej', 0.2], ['sAbs', 0.15]],
  3: [['usporadej', 0.15], ['mezi', 0.15], ['absMensi', 0.1], ['vzdalenaOd', 0.1], ['vzdalenost', 0.15], ['slovni', 0.35]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `c${uroven}-${seed}`;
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
