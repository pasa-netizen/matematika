// Generátor příkladů k tématu 2.11: počítání s celými čísly a slovní úlohy. Úrovně odpovídají
// metodické podpoře RVP ZV (MAT-MAT-001-ZV9-002):
//   Na cestě: „Sčítá a odčítá celá čísla pomocí modelů a číselného zápisu.“ „Násobí a dělí celá čísla.“
//   Splněno:  „Řeší úlohy z reálného světa, ve kterých je násobení či dělení dvou celých čísel,
//              z nichž alespoň jedno je záporné.“
// Na webu:
//   1 = Na začátku – sčítání a odčítání čísel do 10 (model na ose), malá násobilka a dělení se
//       znaménky, jednoduché slovní úlohy (teplota, výtah, účet)
//   2 = Na cestě   – větší čísla, odečítání záporného čísla, víc sčítanců najednou, součin tří
//       a více činitelů (počet záporných), doplnění chybějícího čísla
//   3 = Splněno    – pořadí operací se závorkami, doplnění u násobení a dělení (TIMSS: □ : (−6) = 12),
//       slovní úlohy s násobením a dělením záporného čísla

import { doplnPostup, prectiVypocet, resVypocet, texDoplneni, texU, type Doplneni, type Op } from './cela-operace.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';
import { vVe } from './cela-cisla.ts';

type Rng = ReturnType<typeof rng>;

/** číslo za znaménkem operace: záporné v závorce */
const p = (n: number) => (n < 0 ? `(${n})` : String(n));
/** číslo do slovního zadání (záporné jako matematika, aby se minus vysázelo správně) */
const $c = (n: number) => (n < 0 ? `$${n}$` : String(n));
/** tisíce s mezerou: 1 500 */
const tis = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** tvar podle čísla: 1 hodina, 2 hodiny, 5 hodin */
const tvar = (n: number, jedna: string, dve: string, pet: string) => `${n} ${n === 1 ? jedna : n >= 2 && n <= 4 ? dve : pet}`;
const hodin = (n: number) => tvar(n, 'hodinu', 'hodiny', 'hodin');
const znam = (r: Rng) => (r.dalsi() < 0.5 ? -1 : 1);
const nenula = (r: Rng, od: number, doo: number) => r.cislo(od, doo) * znam(r);

const NAP_SCITANI =
  'Představ si číselnou osu: přičíst kladné číslo znamená posun doprava, přičíst záporné posun doleva. Stejná znaménka: sečti absolutní hodnoty. Různá znaménka: odečti menší absolutní hodnotu od větší a dej znaménko čísla s větší absolutní hodnotou.';
const NAP_ODCITANI = 'Odečíst číslo je totéž jako přičíst číslo opačné: 5 − (−3) = 5 + 3, 2 − 7 = 2 + (−7).';
const NAP_NASOBENI = 'Nejdřív počítej bez znamének. Pak znaménko: stejná znaménka dají plus, různá mínus.';
const NAP_PORADI = 'Nejdřív závorky, pak násobení a dělení, nakonec sčítání a odčítání. Co zrovna nepočítáš, opiš.';

function vypocet(id: string, uroven: Uroven, zapis: string, napoveda: string, pokyn = 'Vypočítej.'): Priklad {
  const u = prectiVypocet(zapis);
  const r = resVypocet(u);
  return {
    id,
    uroven,
    pokyn,
    zadaniTex: texU(u),
    odpoved: { typ: 'cislo', hodnota: r.vysl },
    reseni: [{ reseni: r }],
    napoveda,
  };
}

// ---------------------------------------------------------------------------
// Sčítání a odčítání

function scitani(r: Rng, id: string, u: Uroven): Priklad {
  const max = u === 1 ? 10 : 99;
  const min = u === 1 ? 1 : 11;
  let a = nenula(r, min, max);
  let b = nenula(r, u === 1 ? 1 : 2, max);
  if (a > 0 && b > 0) b = -b;
  if (u === 2 && r.dalsi() < 0.3) a = r.cislo(-9, 9) || -7;
  return vypocet(id, u, `${a} + ${p(b)}`, NAP_SCITANI);
}

function odcitani(r: Rng, id: string, u: Uroven): Priklad {
  if (u === 1) {
    const a = r.cislo(-10, 10);
    // většinou odečítáme kladné číslo a dostaneme se pod nulu, někdy odečítáme záporné
    const b = r.dalsi() < 0.65 ? r.cislo(Math.max(1, a + 1), 10 + Math.max(0, a)) : -r.cislo(1, 10);
    return vypocet(id, u, `${a} - ${p(b)}`, NAP_ODCITANI);
  }
  const a = nenula(r, 2, 99);
  const b = r.dalsi() < 0.7 ? -r.cislo(2, 99) : r.cislo(Math.max(2, a + 1), Math.max(a + 30, 99));
  return vypocet(id, u, `${a} - ${p(b)}`, NAP_ODCITANI);
}

/** Víc sčítanců (4 až 6), i se závorkami a dvěma znaménky vedle sebe. */
function retez(r: Rng, id: string, u: Uroven): Priklad {
  const n = u === 2 ? r.cislo(4, 5) : r.cislo(5, 6);
  const max = u === 2 ? 15 : 30;
  let s = String(nenula(r, 1, max));
  for (let i = 1; i < n; i++) {
    const op = r.dalsi() < 0.5 ? '+' : '-';
    const x = nenula(r, 1, max);
    s += ` ${op} ${x < 0 ? `(${x})` : r.dalsi() < 0.2 ? `(+${x})` : x}`;
  }
  return vypocet(
    id,
    u,
    s,
    'Nejdřív zjednoduš znaménka: − (−) dá +, + (−) dá −. Pak sečti zvlášť kladná a zvlášť záporná čísla a oba výsledky sečti.',
  );
}

// ---------------------------------------------------------------------------
// Násobení a dělení

function nasobeni(r: Rng, id: string, u: Uroven): Priklad {
  let a: number;
  let b: number;
  if (u === 1) {
    a = r.dalsi() < 0.06 ? 0 : nenula(r, 2, 10);
    b = nenula(r, 2, 10);
  } else {
    const t = r.dalsi();
    if (t < 0.5) {
      a = nenula(r, 11, 25);
      b = nenula(r, 2, 9);
    } else if (t < 0.8) {
      a = nenula(r, 2, 9) * 10;
      b = nenula(r, 2, 9);
    } else {
      [a, b] = r.vyber([
        [25, 4],
        [25, 8],
        [125, 4],
        [50, 6],
        [15, 6],
        [12, 12],
      ]);
      a *= znam(r);
      b *= znam(r);
    }
    if (r.dalsi() < 0.5) [a, b] = [b, a];
  }
  if (a >= 0 && b > 0) b = -b;
  return vypocet(id, u, `${p(a)} · ${p(b)}`, NAP_NASOBENI);
}

function deleni(r: Rng, id: string, u: Uroven): Priklad {
  const b = u === 1 ? nenula(r, 2, 10) : nenula(r, 2, 12);
  let q = u === 1 ? (r.dalsi() < 0.06 ? 0 : nenula(r, 1, 10)) : nenula(r, 3, 25);
  if (b > 0 && q > 0) q = -q;
  return vypocet(id, u, `${p(b * q)} : ${p(b)}`, `${NAP_NASOBENI} Výsledek si ověř násobením.`);
}

/** Součin nebo podíl tří až pěti čísel: znaménko podle počtu záporných. */
function soucin(r: Rng, id: string, u: Uroven): Priklad {
  const n = r.cislo(3, u === 2 ? 4 : 5);
  const cisla: number[] = [];
  for (let i = 0; i < n; i++) cisla.push(nenula(r, 1, u === 2 ? 6 : 5));
  if (cisla.filter((x) => x < 0).length < 2) cisla[r.cislo(0, n - 1)] = -Math.abs(cisla[0]) || -2;
  // někdy dělení: první číslo bude násobkem dalšího
  if (r.dalsi() < 0.35) {
    const d = nenula(r, 2, 5);
    const s = `${p(cisla[0] * d)} : ${p(d)} · ${cisla.slice(1).map(p).join(' · ')}`;
    return vypocet(id, u, s, 'Počítej bez znamének a pak spočítej záporná čísla: sudý počet dá plus, lichý mínus.');
  }
  return vypocet(id, u, cisla.map(p).join(' · '), 'Počítej bez znamének a pak spočítej záporná čísla: sudý počet dá plus, lichý mínus.');
}

// ---------------------------------------------------------------------------
// Doplň chybějící číslo

function dopln(r: Rng, id: string, u: Uroven): Priklad {
  let d: Doplneni;
  const kde = r.dalsi() < 0.5 ? 'a' : 'b';
  if (u === 2) {
    const op: Op = r.dalsi() < 0.55 ? '+' : '-';
    const a = nenula(r, 1, 20);
    const b = nenula(r, 1, 20);
    const c = op === '+' ? a + b : a - b;
    d = { a: kde === 'a' ? null : a, op, b: kde === 'b' ? null : b, c };
  } else {
    const op: Op = r.dalsi() < 0.5 ? '·' : ':';
    let a = nenula(r, 2, 12);
    let b = nenula(r, 2, 9);
    if (a > 0 && b > 0) a = -a;
    // u dělení je dělenec součin: (a·b) : b = a
    d =
      op === '·'
        ? { a: kde === 'a' ? null : a, op, b: kde === 'b' ? null : b, c: a * b }
        : { a: kde === 'a' ? null : a * b, op, b: kde === 'b' ? null : b, c: a };
  }
  const res = doplnPostup(d);
  const zadani = texDoplneni(d);
  return {
    id,
    uroven: u,
    pokyn: 'Které číslo patří do okénka?',
    zadaniTex: zadani,
    zobrazeniTex: zadani,
    odpoved: { typ: 'cislo', hodnota: res.vysl },
    reseni: [{ reseni: res }],
    napoveda:
      d.op === '+' || d.op === '-'
        ? 'Zkus si představit osu: o kolik a kterým směrem se musíš posunout? Nebo použij opačnou operaci a nakonec udělej zkoušku.'
        : 'Použij opačnou operaci: neznámý činitel je součin děleno známým činitelem, neznámý dělenec je podíl krát dělitel. Pak udělej zkoušku.',
  };
}

// ---------------------------------------------------------------------------
// Pořadí operací

type Sablona = (r: Rng) => string | null;

const PORADI: Sablona[] = [
  // 10 + (−3) · 2 − 5 (Matematika 7)
  (r) => `${r.cislo(1, 20)} + (${-r.cislo(2, 9)}) · ${r.cislo(2, 9)} - ${r.cislo(1, 20)}`,
  // (−2) · (5 − 8)
  (r) => {
    const b = r.cislo(1, 9);
    return `${p(nenula(r, 2, 9))} · (${b} - ${b + r.cislo(1, 9)})`;
  },
  // (−3) · 5 − (−6) : 2 (Matematik.cz)
  (r) => {
    const d = r.cislo(2, 6);
    return `(${-r.cislo(2, 9)}) · ${r.cislo(2, 9)} - (${-d * r.cislo(2, 9)}) : ${d}`;
  },
  // 20 − 3 · (30 − 30 : 2) a 20 · (30 − 20 · 3) − 700 (úlohy z výzkumu L. Bejčkové)
  (r) => {
    const c = r.cislo(1, 10);
    return `${r.cislo(5, 30)} - ${r.cislo(2, 6)} · (${c} - ${c + r.cislo(1, 12)})`;
  },
  // (a − b) : c + d
  (r) => {
    const c = nenula(r, 2, 6);
    const q = nenula(r, 2, 9);
    const b = r.cislo(1, 20);
    const a = c * q + b;
    const d = r.cislo(-10, 10) || 3;
    return `(${a} - ${b}) : ${p(c)} + ${p(d)}`;
  },
  // 2 · (−3) + 4 · (−5)
  (r) => `${nenula(r, 2, 9)} · (${-r.cislo(2, 9)}) ${r.dalsi() < 0.5 ? '+' : '-'} ${p(nenula(r, 2, 9))} · ${p(nenula(r, 2, 9))}`.replace(/^(-\d+)/, '($1)'),
  // 2 · 3 + 3 · (2 − (−1))
  (r) => `${p(nenula(r, 2, 9))} · ${r.cislo(2, 6)} + ${r.cislo(2, 5)} · (${r.cislo(-6, 6)} - (${-r.cislo(1, 9)}))`,
];

function poradi(r: Rng, id: string, u: Uroven): Priklad {
  for (let i = 0; i < 50; i++) {
    const s = r.vyber(PORADI)(r);
    if (!s) continue;
    const pr = vypocet(id, u, s, NAP_PORADI);
    if (pr.odpoved.typ === 'cislo' && Math.abs(pr.odpoved.hodnota) <= 200) return pr;
  }
  return vypocet(id, u, '10 + (-3) · 2 - 5', NAP_PORADI);
}

// ---------------------------------------------------------------------------
// Slovní úlohy

interface Uloha {
  text: string;
  vypocet: string;
  uvaha: string;
  jednotka?: string;
  napoveda: string;
}

function ulohaPriklad(id: string, u: Uroven, x: Uloha): Priklad {
  const v = prectiVypocet(x.vypocet);
  const res = resVypocet(v);
  return {
    id,
    uroven: u,
    slovni: x.text,
    zadaniTex: texU(v),
    odpoved: { typ: 'cislo', hodnota: res.vysl },
    reseni: [{ nadpis: x.uvaha, reseni: res }],
    jednotka: x.jednotka,
    napoveda: x.napoveda,
  };
}

/** jméno a jestli je to dívka (kvůli tvarům „měl/měla“) */
const JMENA: [string, boolean][] = [
  ['Ondra', false],
  ['Klára', true],
  ['Tomáš', false],
  ['Eva', true],
  ['Marek', false],
  ['Lucie', true],
];
const la = (divka: boolean) => (divka ? 'a' : '');

/** Úroveň 1: sčítání a odčítání v běžné situaci. */
const SLOVNI1: ((r: Rng) => Uloha | null)[] = [
  (r) => {
    const t0 = r.cislo(-8, 6);
    const d = r.cislo(2, 12);
    const nahoru = t0 < -2 ? r.dalsi() < 0.75 : r.dalsi() < 0.3;
    return {
      text: `Ráno ukazoval teploměr ${$c(t0)} °C. Během dne teplota ${nahoru ? 'stoupla' : 'klesla'} o ${d} °C. Kolik stupňů ukazoval teploměr potom?`,
      vypocet: `${t0} ${nahoru ? '+' : '-'} ${d}`,
      uvaha: `Teplota ${nahoru ? 'stoupla, k ranní teplotě přičteme' : 'klesla, od ranní teploty odečteme'} ${d}.`,
      jednotka: '°C',
      napoveda: 'Teploměr je svislá číselná osa. Když teplota stoupá, posouváš se nahoru, když klesá, dolů.',
    };
  },
  (r) => {
    const patro = r.cislo(1, 6);
    const dolu = patro + r.cislo(1, 3);
    return {
      text: `Ve výtahu má přízemí tlačítko 0 a podzemní podlaží záporná čísla. Výtah stál ${vVe(patro)} ${patro}. patře a sjel o ${tvar(dolu, 'patro', 'patra', 'pater')} dolů. Které tlačítko teď svítí?`,
      vypocet: `${patro} - ${dolu}`,
      uvaha: `Jízda dolů znamená odčítání: ${patro} − ${dolu}.`,
      napoveda: 'Do přízemí sjedeš o tolik pater, v kolikátém patře jsi. Zbytek jízdy už vede do podzemí.',
    };
  },
  (r) => {
    const [j, divka] = r.vyber(JMENA);
    const dluh = r.cislo(1, 10) * 50;
    const prijem = r.cislo(2, 16) * 50;
    return {
      text: `${j} má na účtu zůstatek ${$c(-dluh)} Kč, to znamená, že bance dluží ${dluh} Kč. Pak ${divka ? 'jí' : 'mu'} na účet přišlo ${prijem} Kč. Jaký je teď zůstatek?`,
      vypocet: `${-dluh} + ${prijem}`,
      uvaha: `K zůstatku ${-dluh} Kč přičteme ${prijem} Kč.`,
      jednotka: 'Kč',
      napoveda: 'Nejdřív se splatí dluh, teprve zbytek peněz na účtu zůstane.',
    };
  },
  (r) => {
    const [j, divka] = r.vyber(JMENA);
    const ma = r.cislo(1, 8) * 50;
    const plati = ma + r.cislo(1, 8) * 50;
    return {
      text: `${j} měl${la(divka)} na účtu ${ma} Kč a zaplatil${la(divka)} kartou ${plati} Kč. Banka povoluje jít do mínusu. Jaký je teď zůstatek na účtu?`,
      vypocet: `${ma} - ${plati}`,
      uvaha: `Platba se odečte: ${ma} − ${plati}. Zaplatil${la(divka)} víc, než měl${la(divka)}, zůstatek bude záporný.`,
      jednotka: 'Kč',
      napoveda: 'Zůstatek klesne na nulu a pak ještě o zbytek platby pod nulu.',
    };
  },
];

/** Úroveň 3: násobení a dělení se záporným číslem, rozdíly, průměr. */
const SLOVNI3: ((r: Rng) => Uloha | null)[] = [
  (r) => {
    const t0 = r.cislo(-3, 8);
    const k = r.cislo(1, 4);
    const h = r.cislo(2, 8);
    return {
      text: `V 18 hodin bylo venku ${$c(t0)} °C. Pak teplota každou hodinu klesla o ${k} °C. Kolik stupňů bylo o ${hodin(h)} později?`,
      vypocet: `${t0} + ${h} · (${-k})`,
      uvaha: `Změna za jednu hodinu je $${-k}$ °C, za ${hodin(h)} je to $${h} \\cdot (${-k})$ °C. Tu přičteme k teplotě v 18 hodin.`,
      jednotka: '°C',
      napoveda: 'Klesání o stupně zapiš záporným číslem. Kolikrát se teplota změnila?',
    };
  },
  (r) => {
    const k = r.cislo(2, 9);
    const m = r.cislo(3, 12);
    return {
      text: `Ponorka se z hladiny ponořuje rovnoměrně, každou minutu o ${k} m níž. Hladina je 0, místa pod hladinou zapisujeme zápornými čísly. Kde bude ponorka po ${m} minutách? Zapiš celým číslem.`,
      vypocet: `${m} · (${-k})`,
      uvaha: `Za minutu se poloha změní o $${-k}$ m, za ${m} minut o ${m}krát víc.`,
      jednotka: 'm',
      napoveda: 'Změna za jednu minutu je záporné číslo. Vynásob ji počtem minut.',
    };
  },
  (r) => {
    const n = r.cislo(2, 6);
    const dil = r.cislo(1, 8) * 50;
    const kolik = ['', '', 'Dva', 'Tři', 'Čtyři', 'Pět', 'Šest'][n];
    return {
      text: `${kolik} kamarádi mají společný dluh ${tis(n * dil)} Kč a rozdělí si ho rovným dílem. Celý dluh zapíšeme jako $${-n * dil}$ Kč. Jakým celým číslem zapíšeš dluh jednoho z nich?`,
      vypocet: `(${-n * dil}) : ${n}`,
      uvaha: `Dluh $${-n * dil}$ Kč dělíme ${n} stejnými díly.`,
      jednotka: 'Kč',
      napoveda: 'Záporné číslo vyděl počtem kamarádů. Dluh zůstane dluhem, výsledek bude záporný.',
    };
  },
  (r) => {
    const n = r.vyber([4, 5]);
    const prum = r.cislo(-6, 2);
    for (let i = 0; i < 30; i++) {
      const t = Array.from({ length: n - 1 }, () => r.cislo(-10, 6));
      const posl = n * prum - t.reduce((s, x) => s + x, 0);
      if (posl < -12 || posl > 8) continue;
      t.push(posl);
      if (t.filter((x) => x < 0).length < 2) continue;
      const seznam = t.map((x) => `${$c(x)} °C`);
      return {
        text: `Ranní teploty během ${n === 4 ? 'čtyř' : 'pěti'} dnů byly ${seznam.slice(0, -1).join(', ')} a ${seznam.at(-1)}. Jaká byla průměrná ranní teplota?`,
        vypocet: `(${t.map((x, k) => (k === 0 ? String(x) : `+ ${p(x)}`)).join(' ')}) : ${n}`,
        uvaha: `Průměr: všechny teploty sečteme a součet vydělíme počtem dnů, tedy ${n}.`,
        jednotka: '°C',
        napoveda: 'Sečti zvlášť kladné a zvlášť záporné teploty, pak součet vyděl počtem dnů.',
      };
    }
    return null;
  },
  (r) => {
    const [j, divka] = r.vyber(JMENA);
    const s = r.cislo(2, 5);
    const w = r.cislo(1, 3);
    const ks = r.cislo(1, 8);
    const kw = r.cislo(2, 9);
    return {
      text: `V soutěži dostane hráč za správnou odpověď ${s} body a za špatnou odpověď mu ${w === 1 ? 'jeden bod odečtou' : `${w} body odečtou`}. ${j} odpověděl${la(divka)} správně na ${ks} otáz${ks === 1 ? 'ku' : ks <= 4 ? 'ky' : 'ek'} a špatně na ${kw}. Kolik má bodů? Výsledek může být i záporný.`,
      vypocet: `${ks} · ${s} + ${kw} · (${-w})`,
      uvaha: `Za správné odpovědi je $${ks} \\cdot ${s}$ bodů, za špatné $${kw} \\cdot (${-w})$ bodů. Obojí sečteme.`,
      jednotka: 'bodů',
      napoveda: 'Odečtené body zapiš záporným číslem. Spočítej body za správné a za špatné odpovědi zvlášť a pak je sečti.',
    };
  },
  (r) => {
    const h = r.cislo(2, 8);
    const k = r.cislo(2, 6);
    return {
      text: `Za ${hodin(h)} klesla teplota o ${h * k} °C, každou hodinu o stejný počet stupňů. Jak se teplota měnila za jednu hodinu? Změnu zapiš celým číslem.`,
      vypocet: `(${-h * k}) : ${h}`,
      uvaha: `Celková změna je $${-h * k}$ °C. Rozdělíme ji na ${h} stejných dílů.`,
      jednotka: '°C',
      napoveda: 'Pokles teploty je záporná změna. Vyděl ji počtem hodin.',
    };
  },
  (r) => {
    const t1 = r.cislo(-2, 12);
    const t2 = -r.cislo(2, 15);
    return {
      text: `V poledne bylo ${$c(t1)} °C, o půlnoci ${$c(t2)} °C. O kolik stupňů se ochladilo?`,
      vypocet: `${t1} - (${t2})`,
      uvaha: 'Ochlazení je rozdíl teplot: od vyšší teploty odečteme nižší.',
      jednotka: '°C',
      napoveda: 'Od polední teploty odečti půlnoční. Odečíst záporné číslo je totéž jako přičíst opačné.',
    };
  },
];

function slovni(r: Rng, id: string, u: Uroven): Priklad {
  const sablony = u === 1 ? SLOVNI1 : SLOVNI3;
  for (let i = 0; i < 50; i++) {
    const x = r.vyber(sablony)(r);
    if (x) return ulohaPriklad(id, u, x);
  }
  return ulohaPriklad(id, u, sablony[0](r)!);
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'scitani' | 'odcitani' | 'retez' | 'nasobeni' | 'deleni' | 'soucin' | 'dopln' | 'poradi' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { scitani, odcitani, nasobeni, deleni, slovni },
  2: { scitani, odcitani, retez, nasobeni, deleni, soucin, dopln },
  3: { retez, poradi, dopln, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['scitani', 0.25], ['odcitani', 0.25], ['nasobeni', 0.18], ['deleni', 0.17], ['slovni', 0.15]],
  2: [['scitani', 0.12], ['odcitani', 0.18], ['retez', 0.2], ['nasobeni', 0.13], ['deleni', 0.12], ['soucin', 0.12], ['dopln', 0.13]],
  3: [['retez', 0.12], ['poradi', 0.38], ['dopln', 0.15], ['slovni', 0.35]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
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
  return TYPY[uroven][typ]!(r, `co${uroven}-${typ}-${seed}`, uroven);
}
