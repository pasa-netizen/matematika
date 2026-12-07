// Generátor příkladů k tématu 2.13: druhá a třetí mocnina a druhá odmocnina, odhad. Úrovně odpovídají
// metodické podpoře RVP ZV (MAT-MAT-001-ZV9-003), úroveň Na cestě:
//   „Interpretuje druhou a třetí mocninu pomocí geometrických modelů.“
//   „Odhadne druhou a třetí mocninu a druhou odmocninu čísla.“
//   „Užívá zápis mocnin … a odmocnin.“
// a Splněno: „Provádí výpočty se dvěma nebo více operacemi s celými čísly, desetinnými čísly,
// zlomky a mocninami …“, „Řeší úlohy z reálného světa …“
// Na webu:
//   1 = Na začátku – druhá mocnina čísel do 30 a celých desítek a stovek, třetí mocnina čísel do 12,
//       odmocnina z druhých mocnin čísel do 25 i s nulami na konci, obsah čtverce a objem krychle
//   2 = Na cestě   – mocniny desetinných čísel, zlomků a záporných čísel, odmocnina z desetinného
//       čísla a zlomku, mezi kterými celými čísly leží odmocnina, platí rovnost? (typické chyby)
//   3 = Splněno    – zaokrouhlení odmocniny, odhad mocniny, porovnání s odmocninou, výpočty
//       s mocninami a odmocninami a slovní úlohy (pozemek, dlaždice, nádrž, krychle z kostek)

import { zkrat, zl, type Krok } from './zlomky.ts';
import { RADY, texD } from './desetinna.ts';
import { desHodnota } from './racionalni.ts';
import {
  cisloM,
  mocninaPostup,
  odhadMocninyPostup,
  odmocninaPostup,
  porovnejPostupM,
  prectiVyrazM,
  texUM,
  vypocetPostupM,
  type ReseniM,
} from './mocniny.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Desetinné číslo n/10^d jako text pro čtení: „0,3“, „-1,25“. */
const dt = (n: number, d: number) => texD({ n, d }).replace('{,}', ',').replace(/\\,/g, '');
/** Číslo do věty: tisíce s mezerou, desetinná čárka. */
const vt = (n: number, d = 0) => texD({ n, d }).replace('{,}', ',').replace(/\\,/g, ' ');

/** Odpověď podle výsledku: celé číslo, desetinné číslo, nebo zlomek. */
function odpovedM(r: ReseniM): Odpoved {
  if (r.priblizne && !r.vysl) return { typ: 'desetinne', hodnota: r.priblizne, mist: r.priblizne.d };
  const v = zkrat(r.vysl!);
  if (v.j === 1) return { typ: 'cislo', hodnota: v.c };
  if (r.rez === 'des') {
    const d = desHodnota(v);
    if (d) return { typ: 'desetinne', hodnota: d };
  }
  return { typ: 'zlomek', hodnota: v };
}

function priklad(id: string, uroven: Uroven, res: ReseniM, napoveda: string, pokyn = 'Vypočítej.', odpoved = odpovedM(res)): Priklad {
  return { id, uroven, pokyn, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], napoveda };
}

const NAP_MOCNINA = 'Druhá mocnina je součin dvou stejných činitelů, třetí mocnina tří: $a^2 = a \\cdot a$, $a^3 = a \\cdot a \\cdot a$.';
const NAP_NULY = 'Umocni číslo bez nul na konci a připiš dvakrát (u třetí mocniny třikrát) tolik nul.';
const NAP_DES = 'Umocni číslo bez desetinné čárky. Výsledek bude mít dvakrát (u třetí mocniny třikrát) víc desetinných míst než základ.';
const NAP_ZLOMEK = 'Umocni zvlášť čitatele a zvlášť jmenovatele. Smíšené číslo nejdřív převeď na nepravý zlomek.';
const NAP_ZAPORNE = 'Sudý počet záporných činitelů dá kladný výsledek, lichý záporný. Pozor: $-3^2$ bez závorky znamená $-(3 \\cdot 3)$.';
const NAP_ODMOCNINA = 'Hledáš nezáporné číslo, které dá na druhou číslo pod odmocninou. U čísla s nulami na konci vezmi poloviční počet nul.';
const NAP_ODM_DES = 'Odmocni číslo bez desetinné čárky. Odmocnina má poloviční počet desetinných míst. U zlomku odmocni zvlášť čitatele a jmenovatele.';
const NAP_MEZI = 'Najdi dvě po sobě jdoucí druhé mocniny celých čísel, mezi kterými číslo leží. Třeba $49 < 50 < 64$, proto $7 < \\sqrt{50} < 8$.';
const NAP_ZAOKR = 'Najdi, mezi kterými čísly odmocnina leží, pak zkoušej desetinná čísla. O zaokrouhlení rozhodne druhá mocnina čísla přesně uprostřed.';

// ---------------------------------------------------------------------------
// Úroveň 1

function ctverec(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  const x = t < 0.65 ? r.cislo(2, 30) : t < 0.85 ? r.cislo(1, 9) * 10 : r.cislo(1, 9) * 100;
  return priklad(id, u, mocninaPostup(cisloM(String(x)), 2), x % 10 === 0 ? NAP_NULY : NAP_MOCNINA);
}

function krychle(r: Rng, id: string, u: Uroven): Priklad {
  const x = r.dalsi() < 0.75 ? r.cislo(2, 12) : r.cislo(1, 5) * 10;
  return priklad(id, u, mocninaPostup(cisloM(String(x)), 3), x % 10 === 0 ? NAP_NULY : NAP_MOCNINA);
}

function odmocnina(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  const k = t < 0.7 ? r.cislo(1, 25) : r.cislo(1, 9) * (r.dalsi() < 0.7 ? 10 : 100);
  return priklad(id, u, odmocninaPostup(cisloM(String(k * k))), NAP_ODMOCNINA);
}

/** Geometrický model: obsah čtverce, objem krychle, strana čtverce z obsahu. */
function model(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  const jedn = r.vyber(['cm', 'dm', 'm']);
  let res: ReseniM;
  let slovni: string;
  let jednotka: string;
  let uvaha: string;
  let napoveda: string;
  if (t < 0.3) {
    const a = r.cislo(2, 20);
    res = mocninaPostup(cisloM(String(a)), 2);
    slovni = `Čtverec má stranu ${a} ${jedn}. Jaký je jeho obsah?`;
    jednotka = `${jedn}²`;
    uvaha = `Obsah čtverce je strana krát strana, tedy druhá mocnina strany: $S = a^2$.`;
    napoveda = 'Obsah čtverce o straně a je a · a = a². Jednotka obsahu je čtvereční (cm², dm², m²).';
  } else if (t < 0.55) {
    const a = r.cislo(2, 10);
    res = mocninaPostup(cisloM(String(a)), 3);
    const kostky = r.dalsi() < 0.5;
    slovni = kostky
      ? `Kolik kostiček o hraně 1 ${jedn} potřebuješ na postavení plné krychle s hranou ${a} ${jedn}?`
      : `Krychle má hranu ${a} ${jedn}. Jaký je její objem?`;
    jednotka = kostky ? 'kostiček' : `${jedn}³`;
    uvaha = kostky
      ? `Do jedné vrstvy se vejde $${a} \\cdot ${a}$ kostiček a vrstev je ${a}. Počet kostiček je třetí mocnina hrany.`
      : 'Objem krychle je hrana krát hrana krát hrana, tedy třetí mocnina hrany: $V = a^3$.';
    napoveda = 'Krychle s hranou a se skládá z a vrstev po a · a kostičkách, celkem a · a · a = a³.';
  } else if (t < 0.85) {
    const a = r.cislo(2, 20);
    res = odmocninaPostup(cisloM(String(a * a)));
    slovni = `Čtverec má obsah ${vt(a * a)} ${jedn}². Jak dlouhá je jeho strana?`;
    jednotka = jedn;
    uvaha = 'Strana čtverce je číslo, které dá na druhou obsah. Je to druhá odmocnina z obsahu: $a = \\sqrt{S}$.';
    napoveda = 'Hledáš číslo, které vynásobené samo sebou dá obsah čtverce. To je druhá odmocnina z obsahu.';
  } else {
    const a = r.cislo(2, 6);
    res = odmocninaPostup(cisloM(String(a * a)));
    slovni = `Ze ${a * a} stejných čtvercových dlaždic chceš složit jeden velký čtverec. Kolik dlaždic bude v jedné řadě?`;
    jednotka = 'dlaždic';
    uvaha = 'Velký čtverec má stejně řad jako dlaždic v řadě. Počet dlaždic v řadě umocněný na druhou dá počet všech dlaždic.';
    napoveda = 'Kolik dlaždic v řadě, tolik řad. Hledáš číslo, které na druhou dá počet všech dlaždic.';
  }
  return { id, uroven: u, slovni, zadaniTex: res.zadaniTex, odpoved: odpovedM(res), reseni: [{ nadpis: uvaha, reseni: res }], jednotka, napoveda };
}

// ---------------------------------------------------------------------------
// Úroveň 2

function desetinne(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let x: string;
  let n = 2;
  if (t < 0.35) x = dt(r.cislo(1, 9), 1);
  else if (t < 0.55) x = dt(r.cislo(1, 9), 2);
  else if (t < 0.8) x = dt(r.cislo(11, 25), 1);
  else {
    n = 3;
    x = r.vyber(['0,1', '0,2', '0,3', '0,4', '0,5', '1,1', '1,2', '1,5', '0,01', '0,02']);
  }
  if (x.endsWith(',0')) x = x.slice(0, -2);
  return priklad(id, u, mocninaPostup(cisloM(x), n), NAP_DES);
}

function zlomek(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let x: string;
  let n = 2;
  if (t < 0.6) {
    const j = r.cislo(2, 12);
    let c = r.cislo(1, j - 1);
    while (zkrat(zl(c, j)).j !== j) c = c === 1 ? j - 1 : c - 1;
    x = `${c}/${j}`;
  } else if (t < 0.8) {
    n = 3;
    x = r.vyber(['1/2', '2/3', '1/3', '3/4', '1/4', '2/5', '3/5', '1/5', '4/5', '1/10', '3/10']);
  } else {
    const j = r.cislo(2, 5);
    let c = r.cislo(1, j - 1);
    if (zkrat(zl(c, j)).j !== j) c = 1;
    x = `${r.cislo(1, 3)} ${c}/${j}`;
  }
  return priklad(id, u, mocninaPostup(cisloM(x), n), NAP_ZLOMEK, 'Vypočítej. Výsledek zapiš zlomkem v základním tvaru (nebo smíšeným číslem).');
}

function zaporne(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  if (t < 0.3) return priklad(id, u, mocninaPostup(cisloM(`-${r.cislo(2, 15)}`), 2), NAP_ZAPORNE);
  if (t < 0.55) return priklad(id, u, mocninaPostup(cisloM(`-${r.cislo(2, 12)}`), 2, { bezZavorky: true }), NAP_ZAPORNE);
  if (t < 0.8) return priklad(id, u, mocninaPostup(cisloM(`-${r.cislo(1, 6)}`), 3, { bezZavorky: r.dalsi() < 0.3 }), NAP_ZAPORNE);
  if (t < 0.92) return priklad(id, u, mocninaPostup(cisloM(`-${dt(r.cislo(1, 9), 1)}`), r.dalsi() < 0.7 ? 2 : 3), NAP_ZAPORNE);
  return priklad(id, u, mocninaPostup(cisloM(r.vyber(['-1/2', '-2/3', '-1/3', '-3/4', '-2/5'])), r.vyber([2, 3])), NAP_ZAPORNE, 'Vypočítej. Výsledek zapiš zlomkem.');
}

function odmocninaDes(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  if (t < 0.6) {
    // druhá mocnina desetinného čísla s jedním nebo dvěma místy
    const d = r.dalsi() < 0.65 ? 1 : 2;
    let k = d === 1 ? r.cislo(1, 20) : r.cislo(1, 15);
    if (k % 10 === 0) k++;
    return priklad(id, u, odmocninaPostup(cisloM(dt(k * k, 2 * d))), NAP_ODM_DES);
  }
  if (t < 0.85) {
    const a = r.cislo(1, 11);
    let b = r.cislo(2, 15);
    if (b === a) b++;
    const g = zkrat(zl(a, b));
    return priklad(id, u, odmocninaPostup(cisloM(`${g.c * g.c}/${g.j * g.j}`)), NAP_ODM_DES, 'Vypočítej. Výsledek zapiš zlomkem.');
  }
  const k = r.cislo(11, 30);
  return priklad(id, u, odmocninaPostup(cisloM(String(k * k * 100))), NAP_ODMOCNINA);
}

function mezi(r: Rng, id: string, u: Uroven): Priklad {
  let n = r.cislo(3, 300);
  if (Number.isInteger(Math.sqrt(n))) n++;
  const res = odmocninaPostup(cisloM(String(n)));
  const [a, b] = res.mezi!;
  return {
    id,
    uroven: u,
    pokyn: 'Mezi kterými dvěma po sobě jdoucími celými čísly leží odmocnina? Napiš obě čísla, třeba 7; 8.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `\\square < ${res.zadaniTex} < \\square`,
    odpoved: { typ: 'mezi', a, b },
    reseni: [{ reseni: res }],
    napoveda: NAP_MEZI,
  };
}

/** Platí rovnost? Správné tvary a typické chyby. */
function plati(r: Rng, id: string, u: Uroven): Priklad {
  const a = r.cislo(2, 9);
  const t = r.cislo(0, 7);
  const ano = r.dalsi() < 0.45;
  let leva: string;
  let prava: string;
  switch (t) {
    case 0: // 0,3² = 0,09 × 0,9
      leva = `${dt(a, 1)}^2`;
      prava = ano ? dt(a * a, 2) : dt(a * a, 1);
      break;
    case 1: // −3² = −9 × 9
      leva = `-${a}^2`;
      prava = ano ? `-${a * a}` : String(a * a);
      break;
    case 2: // (−3)² = 9 × −9
      leva = `(-${a})^2`;
      prava = ano ? String(a * a) : `-${a * a}`;
      break;
    case 3: // 3³ = 27 × 9
      leva = `${a}^3`;
      prava = ano ? String(a ** 3) : String(3 * a);
      break;
    case 4: {
      // √(9 + 16) = 5 × 3 + 4
      const [x, y, z] = r.vyber([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [12, 5, 13], [9, 12, 15]]);
      leva = `√(${x * x} + ${y * y})`;
      prava = ano ? String(z) : String(x + y);
      break;
    }
    case 5: // √0,09 = 0,3 × √0,0009 = 0,3
      leva = ano ? `√${dt(a * a, 2)}` : `√${dt(a * a, 4)}`;
      prava = dt(a, 1);
      break;
    case 6: // √1600 = 40 × 400
      leva = `√${a * a * 100}`;
      prava = ano ? String(a * 10) : String(a * 100);
      break;
    default: // (2/3)² = 4/9 × 4/3
      leva = `(${a - 1}/${a})^2`;
      prava = ano ? `${(a - 1) ** 2}/${a * a}` : `${(a - 1) ** 2}/${a}`;
  }
  const L = prectiVyrazM(leva);
  const P = prectiVyrazM(prava);
  const res = vypocetPostupM(L);
  const vl = res.vysl!;
  const vp = zkrat(vypocetPostupM(P).vysl!);
  const plat = vl.c * vp.j === vp.c * vl.j;
  const vT = res.zaverTex.slice(res.zaverTex.lastIndexOf(' = ') + 3);
  const pT = texUM(P);
  const kroky: Krok[] = [
    ...res.kroky,
    { popis: plat ? 'Levá strana vyšla stejně jako pravá, rovnost platí.' : `Levá strana vyšla ${'$' + vT + '$'}, ale na pravé straně je ${'$' + pT + '$'}. Rovnost neplatí.` },
  ];
  const rovnost = `${texUM(L)} = ${pT}`;
  return {
    id,
    uroven: u,
    pokyn: 'Platí tato rovnost?',
    zadaniTex: rovnost,
    zobrazeniTex: rovnost,
    odpoved: { typ: 'anoNe', ano: plat },
    reseni: [{ reseni: { ...res, kroky, zaverTex: plat ? `\\text{Ano, } ${texUM(L)} = ${vT}` : `\\text{Ne, } ${texUM(L)} = ${vT} \\ne ${pT}` } }],
    napoveda: 'Vypočítej levou stranu sám/sama a porovnej s pravou. Dej pozor na závorky, desetinná místa a na to, že odmocnina ze součtu není součet odmocnin.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3

function zaokrouhli(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let x: string;
  let rad: number;
  if (t < 0.55) {
    let n = r.cislo(2, 120);
    if (Number.isInteger(Math.sqrt(n))) n++;
    x = String(n);
    rad = 1;
  } else if (t < 0.8) {
    let n = r.cislo(2, 30);
    if (Number.isInteger(Math.sqrt(n))) n++;
    x = String(n);
    rad = 2;
  } else {
    let n = r.cislo(11, 99);
    if (Number.isInteger(Math.sqrt(n * 10))) n++;
    x = dt(n, 1);
    rad = 1;
  }
  const res = odmocninaPostup(cisloM(x), { zaokrouhlit: rad });
  return {
    ...priklad(id, u, res, NAP_ZAOKR, `Odhadni odmocninu a zaokrouhli ji na ${RADY[rad].nom}.`),
    zobrazeniTex: `${res.zadaniTex} \\doteq \\;?`,
  };
}

function odhadMocniny(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let x: string;
  let rad: number;
  let n = 2;
  if (t < 0.5) {
    // kolem celého čísla do 20, odchylka nejvýš 0,4
    const b = r.cislo(2, 20);
    const o = r.cislo(1, 4) * (r.dalsi() < 0.5 ? -1 : 1);
    x = dt(b * 10 + o, 1);
    rad = 0;
    if (b <= 5 && r.dalsi() < 0.5) n = 3;
  } else if (t < 0.8) {
    // kolem celých desítek
    const b = r.cislo(2, 9) * 10;
    const o = r.cislo(1, 4) * (r.dalsi() < 0.5 ? -1 : 1);
    x = r.dalsi() < 0.5 ? String(b + o) : dt((b + o) * 10 + r.cislo(1, 9), 1);
    rad = -1;
  } else {
    // kolem desetin
    const b = r.cislo(2, 9) * 10;
    const o = r.cislo(1, 4) * (r.dalsi() < 0.5 ? -1 : 1);
    x = dt(b + o, 2);
    rad = 1;
  }
  const res = odhadMocninyPostup(cisloM(x), n, rad);
  const nazev = rad === 0 ? 'na celé číslo' : `na ${RADY[rad].nom}`;
  return {
    id,
    uroven: u,
    pokyn: `Odhadni: základ zaokrouhli ${nazev} a zaokrouhlené číslo umocni zpaměti.`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} \\doteq \\;?`,
    odpoved: res.priblizne!.d ? { typ: 'desetinne', hodnota: res.priblizne! } : { typ: 'cislo', hodnota: res.priblizne!.n },
    reseni: [{ reseni: res }],
    napoveda: 'Zaokrouhli základ podle zadání, třeba 4,8 na celé číslo je 5. Pak umocni: 5² = 25. To je odhad.',
  };
}

function porovnej(r: Rng, id: string, u: Uroven): Priklad {
  const t = r.dalsi();
  let a: string;
  let b: string;
  if (t < 0.4) {
    let n = r.cislo(5, 150);
    if (Number.isInteger(Math.sqrt(n))) n++;
    const k = Math.floor(Math.sqrt(n));
    a = `√${n}`;
    b = r.dalsi() < 0.5 ? String(k + r.cislo(0, 1)) : dt(Math.round(Math.sqrt(n) * 10) + r.cislo(-1, 1), 1);
  } else if (t < 0.6) {
    const n = r.cislo(2, 9);
    a = `√${dt(n, 1)}`;
    b = dt(n, 1);
  } else if (t < 0.8) {
    const n = r.cislo(5, 99);
    let m = n + r.cislo(-5, 5);
    if (m === n) m++;
    a = `√${n}`;
    b = `√${m}`;
  } else {
    const k = r.cislo(2, 9);
    a = r.vyber([`-${k}^2`, `(-${k})^2`, `(-${k})^3`]);
    b = r.vyber([`${k}^2`, `-${k * k}`, `(-${k})^2`]);
  }
  if (r.dalsi() < 0.5) [a, b] = [b, a];
  const res = porovnejPostupM(prectiVyrazM(a), prectiVyrazM(b));
  return {
    id,
    uroven: u,
    pokyn: 'Porovnej. Doplň znak <, = nebo >.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex.replace('\\ ? \\', '\\ \\square \\'),
    odpoved: { typ: 'porovnani', znak: res.znak },
    reseni: [{ reseni: res }],
    napoveda: 'Odmocninu neumíš spočítat přesně? Porovnej druhé mocniny obou čísel: z nezáporných čísel je větší to, které má větší druhou mocninu.',
  };
}

const VYPOCTY: ((r: Rng) => string)[] = [
  (r) => `${r.cislo(2, 12)}^2 + ${r.cislo(2, 12)}^2`,
  (r) => `${r.cislo(6, 15)}^2 - ${r.cislo(2, 5)}^2`,
  (r) => {
    const [x, y] = r.vyber([[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [12, 16], [7, 24]]);
    return `√(${x}^2 + ${y}^2)`;
  },
  (r) => `${r.cislo(2, 9)} · √${r.cislo(2, 15) ** 2}`,
  (r) => `√${r.cislo(2, 12) ** 2} + √${r.cislo(2, 12) ** 2}`,
  (r) => `(-${r.cislo(2, 5)})^3 + ${r.cislo(2, 9)}^2`,
  (r) => `-${r.cislo(2, 9)}^2 + (-${r.cislo(2, 6)})^2`,
  (r) => `(${r.cislo(10, 20)} - ${r.cislo(2, 9)})^2`,
  (r) => `${r.cislo(2, 5)} · ${r.cislo(2, 6)}^2 - ${r.cislo(10, 40)}`,
  (r) => `√${dt(r.cislo(2, 9) ** 2, 2)} + ${dt(r.cislo(1, 5), 1)}^2`,
  (r) => `√(${r.cislo(2, 5) ** 2} · ${r.cislo(2, 6) ** 2})`,
  (r) => `${r.cislo(2, 4)}^3 - √${r.cislo(2, 9) ** 2 * 100}`,
];

function vypocet(r: Rng, id: string, u: Uroven): Priklad {
  const res = vypocetPostupM(prectiVyrazM(r.vyber(VYPOCTY)(r)));
  return priklad(
    id,
    u,
    res,
    'Nejdřív mocniny a odmocniny (co je v závorce nebo pod odmocninou, spočítej dřív), pak násobení a dělení, nakonec sčítání a odčítání.',
  );
}

interface Uloha {
  text: string;
  vypocet: string;
  uvaha: string;
  jednotka: string;
  napoveda: string;
  /** odmocnina se zaokrouhlením (místo výpočtu) */
  odhad?: { x: string; rad: number };
}

const SLOVNI: ((r: Rng) => Uloha)[] = [
  (r) => {
    const a = r.cislo(2, 9) * 10 + r.vyber([0, 0, 5]);
    const S = a * a;
    return {
      text: `Čtvercový pozemek má výměru ${vt(S)} m². Kolik metrů pletiva je potřeba na plot kolem celého pozemku?`,
      vypocet: `4 · √${S}`,
      uvaha: 'Strana čtverce je druhá odmocnina z obsahu. Plot je obvod čtverce, tedy čtyři strany.',
      jednotka: 'm',
      napoveda: 'Nejdřív strana: $a = \\sqrt{S}$. Pak obvod čtverce: $o = 4 \\cdot a$.',
    };
  },
  (r) => {
    const m = r.vyber([3, 4, 5, 6]);
    const d = r.vyber([20, 25, 30, 50].filter((x) => (m * 100) % x === 0));
    return {
      text: `Čtvercová kuchyně má stranu ${m} m. Podlahu vydláždíme čtvercovými dlaždicemi se stranou ${d} cm. Kolik dlaždic potřebujeme?`,
      vypocet: `(${m * 100} : ${d})^2`,
      uvaha: `Strana kuchyně je ${vt(m * 100)} cm. V jedné řadě je tolik dlaždic, kolikrát se strana dlaždice vejde do strany kuchyně, a řad je stejně.`,
      jednotka: 'dlaždic',
      napoveda: 'Převeď metry na centimetry. Spočítej, kolik dlaždic je v jedné řadě. Řad je stejně, proto počet umocni na druhou.',
    };
  },
  (r) => {
    const a = r.cislo(3, 12);
    return {
      text: `Akvárium má tvar krychle s hranou ${a} dm. Kolik litrů vody se do něj vejde? (1 dm³ = 1 litr)`,
      vypocet: `${a}^3`,
      uvaha: 'Objem krychle je třetí mocnina hrany. Hrana je v decimetrech, objem vyjde v dm³, tedy v litrech.',
      jednotka: 'l',
      napoveda: 'Objem krychle: $V = a^3 = a \\cdot a \\cdot a$. Jeden dm³ je jeden litr.',
    };
  },
  (r) => {
    const k = r.cislo(2, 5);
    const a = r.cislo(2, 9);
    return {
      text: `Čtverec má stranu ${a} cm. Jeho stranu ${k === 2 ? 'zdvojnásobíme' : `zvětšíme ${k}krát`}. Kolikrát se zvětší jeho obsah?`,
      vypocet: `(${k * a})^2 : ${a}^2`,
      uvaha: `Nový čtverec má stranu $${k} \\cdot ${a} = ${k * a}$ cm. Porovnáme oba obsahy dělením.`,
      jednotka: 'krát',
      napoveda: 'Spočítej obsah původního i nového čtverce a vyděl je. Zkus pak jiné číslo: obsah se vždycky zvětší tolikrát, kolik je druhá mocnina zvětšení strany.',
    };
  },
  (r) => {
    const a = r.cislo(4, 9) * 10;
    const d = r.cislo(1, 9);
    return {
      text: `Pan Sova měl čtvercový pozemek o výměře ${vt(a * a)} m². Vyměnil ho za jiný čtvercový pozemek, který má stranu o ${d} m delší. O kolik m² je nový pozemek větší?`,
      vypocet: `(√${a * a} + ${d})^2 - ${a * a}`,
      uvaha: 'Strana starého pozemku je odmocnina z výměry. Nová strana je o něco delší, nový obsah je její druhá mocnina. Rozdíl obsahů spočítáme odčítáním.',
      jednotka: 'm²',
      napoveda: 'Strana starého pozemku: $\\sqrt{S}$. Nová strana je delší, umocni ji na druhou a odečti starou výměru.',
    };
  },
  (r) => {
    const a = r.vyber([10, 12, 15, 20, 24, 30, 60]);
    const b = r.vyber([1, 2, 3, 5, 6].filter((x) => a % x === 0 && a / x >= 2));
    return {
      text: `Z kostiček o hraně ${b} cm chceme postavit plnou krychli s hranou ${a} cm. Kolik kostiček potřebujeme?`,
      vypocet: `(${a} : ${b})^3`,
      uvaha: `Podél jedné hrany je $${a} : ${b}$ kostiček. Krychle má tolik vrstev, v každé je tolik řad a v každé řadě tolik kostiček.`,
      jednotka: 'kostiček',
      napoveda: 'Spočítej, kolik kostiček se vejde podél jedné hrany. Počet kostiček je třetí mocnina tohoto čísla.',
    };
  },
  (r) => {
    const s = r.vyber([2, 3, 4, 5]);
    return {
      text: `Šachovnice má 64 čtvercových políček, každé se stranou ${s} cm. Jaký obsah má celá šachovnice?`,
      vypocet: `64 · ${s}^2`,
      uvaha: 'Obsah jednoho políčka je druhá mocnina jeho strany. Políček je 64.',
      jednotka: 'cm²',
      napoveda: 'Spočítej obsah jednoho políčka ($a^2$) a vynásob ho počtem políček.',
    };
  },
  (r) => {
    let S = r.cislo(5, 60);
    if (Number.isInteger(Math.sqrt(S))) S++;
    return {
      text: `Čtvercový záhon má mít obsah ${S} m². Jak dlouhá bude jeho strana? Výsledek zaokrouhli na desetiny metru.`,
      vypocet: '',
      odhad: { x: String(S), rad: 1 },
      uvaha: 'Strana čtverce je druhá odmocnina z obsahu. Odmocnina nevyjde přesně, proto ji odhadneme a zaokrouhlíme.',
      jednotka: 'm',
      napoveda: 'Strana je $\\sqrt{S}$. Najdi, mezi kterými čísly leží, a zkoušej desetiny. O zaokrouhlení rozhodne druhá mocnina čísla uprostřed.',
    };
  },
  (r) => {
    const k = r.cislo(2, 12);
    const S = dt(k * k, 2);
    return {
      text: `Čtvercový ubrus má obsah ${S} m². Jak dlouhá je jeho strana?`,
      vypocet: `√${S}`,
      uvaha: 'Strana čtverce je druhá odmocnina z obsahu.',
      jednotka: 'm',
      napoveda: 'Odmocni číslo bez desetinné čárky. Odmocnina má poloviční počet desetinných míst.',
    };
  },
];

function slovni(r: Rng, id: string, u: Uroven): Priklad {
  const x = r.vyber(SLOVNI)(r);
  const res = x.odhad ? odmocninaPostup(cisloM(x.odhad.x), { zaokrouhlit: x.odhad.rad }) : vypocetPostupM(prectiVyrazM(x.vypocet));
  return {
    id,
    uroven: u,
    slovni: x.text,
    zadaniTex: res.zadaniTex,
    odpoved: odpovedM(res),
    reseni: [{ nadpis: x.uvaha, reseni: res }],
    jednotka: x.jednotka,
    napoveda: x.napoveda,
  };
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'ctverec'
  | 'krychle'
  | 'odmocnina'
  | 'model'
  | 'desetinne'
  | 'zlomek'
  | 'zaporne'
  | 'odmocninaDes'
  | 'mezi'
  | 'plati'
  | 'zaokrouhli'
  | 'odhad'
  | 'porovnej'
  | 'vypocet'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { ctverec, krychle, odmocnina, model },
  2: { desetinne, zlomek, zaporne, odmocninaDes, mezi, plati },
  3: { zaokrouhli, odhad: odhadMocniny, porovnej, vypocet, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['ctverec', 0.3], ['krychle', 0.2], ['odmocnina', 0.25], ['model', 0.25]],
  2: [['desetinne', 0.2], ['zlomek', 0.14], ['zaporne', 0.18], ['odmocninaDes', 0.18], ['mezi', 0.15], ['plati', 0.15]],
  3: [['zaokrouhli', 0.2], ['odhad', 0.15], ['porovnej', 0.15], ['vypocet', 0.2], ['slovni', 0.3]],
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
  return TYPY[uroven][typ]!(r, `mo${uroven}-${typ}-${seed}`, uroven);
}
