// Generátor příkladů k tématu 2.14: mocniny s přirozeným mocnitelem, zápis čísla pomocí mocnin
// deseti, velká a malá čísla. Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-003):
// Na cestě „Užívá zápis mocnin (včetně zápisu čísel pomocí mocnin deseti např.: 3,1 x 10^5)“,
// „Čte a zapisuje velká čísla (např. řádu miliony, miliardy,...); porovnává je a provádí s nimi
// početní operace.“; Splněno „Porovná a uspořádá velká a malá čísla včetně zápisu čísel pomocí
// mocnin deseti.“, „Sčítá a odčítá / Násobí a dělí čísla vyjádřené jako mocniny, včetně zápisu čísel
// pomocí mocnin deseti.“, „Provádí výpočty se dvěma nebo více operacemi … a mocninami …“
// Na webu:
//   1 = Na začátku – mocnina jako součin stejných činitelů, součin zapsaný mocninou, mocniny deseti,
//       zápis a · 10ⁿ jako obyčejné číslo (kladný mocnitel), velká čísla slovy (miliony, miliardy)
//   2 = Na cestě   – mocniny záporných a desetinných čísel a zlomků, pravidla pro počítání
//       s mocninami, převod velkých i malých čísel na tvar a · 10ⁿ a zpět, porovnání, platí rovnost?
//   3 = Splněno    – násobení, dělení, sčítání a odčítání čísel ve tvaru a · 10ⁿ, výpočty s mocninami
//       podle pořadí operací a slovní úlohy (vesmír, počítač, předpony jednotek, skládání papíru)

import { zkrat, type Zlomek } from './zlomky.ts';
import { prectiVyrazM, vypocetPostupM } from './mocniny.ts';
import {
  mocninaDesetiPostup,
  mocninaPostup,
  naMocninuDesetiPostup,
  naTvarPostup,
  operaceVedPostup,
  porovnejVedPostup,
  pravidloPostup,
  prectiPravidlo,
  r,
  rozvoj,
  strR,
  texMocB,
  texR,
  texVed,
  textR,
  upravTvarPostup,
  vedHodnota,
  zakladZVstupu,
  zapisMocninouPostup,
  zeSlovPostup,
  zTvaruPostup,
  type OpV,
  type R,
  type ReseniMD,
  type Ved,
} from './mocniny-deseti.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Desetinné číslo n/10^d jako text pro zadání: „3,1“. */
const dt = (n: number, d: number) => textR(r(n, 10 ** d));
/** Číslo a · 10ⁿ pro zadání v textu. */
const ved = (a: R, n: number): Ved => ({ a, n });
/** a s jedním nebo dvěma desetinnými místy, 1 ≤ a < 10 (bez nul na konci). */
function nahodneA(r0: Rng, mist = r0.dalsi() < 0.5 ? 1 : 2): R {
  const k = 10 ** mist;
  let n = r0.cislo(k, 10 * k - 1);
  if (n % 10 === 0 && mist > 0) n += r0.cislo(1, 9);
  if (n >= 10 * k) n = 10 * k - 1;
  return r(n, k);
}

/** Odpověď podle výsledku: zlomek, nebo přesné číslo (i velké, s mezerami mezi trojicemi číslic). */
function odpovedHodnota(v: R, zlomkem = false): Odpoved {
  if (zlomkem && v.j !== 1n) return { typ: 'zlomek', hodnota: zkrat({ c: Number(v.c), j: Number(v.j) } as Zlomek) };
  return { typ: 'presne', hodnota: strR(v) };
}

const odpovedVed = (v: Ved): Odpoved => ({ typ: 'vedecky', a: strR(v.a), n: v.n });

function priklad(id: string, uroven: Uroven, res: ReseniMD, odpoved: Odpoved, napoveda: string, pokyn = 'Vypočítej.', zobrazeniTex?: string): Priklad {
  return { id, uroven, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved, reseni: [{ reseni: res }], napoveda };
}

const NAP_MOCNINA = 'Mocnitel říká, kolik stejných činitelů násobíš: $2^5 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2$. Násob postupně zleva.';
const NAP_DESETI = '$10^n$ je jednička a za ní $n$ nul. Malé číslo: $10^{-n}$ je jednička na $n$-tém desetinném místě.';
const NAP_ZTVARU = 'Násobení číslem $10^n$ posune desetinnou čárku o $n$ míst doprava. Se záporným mocnitelem se čárka posouvá doleva.';
const NAP_NATVAR = 'Posuň desetinnou čárku za první nenulovou číslici. Počet míst, o která jsi ji posunul/a, je mocnitel. Doleva (velké číslo) kladný, doprava (malé číslo) záporný.';
const NAP_PRAVIDLA = 'Stejný základ: při násobení mocnitele sečti, při dělení odečti. Mocnina mocniny: mocnitele vynásob. Stejný mocnitel: $a^n \\cdot b^n = (a \\cdot b)^n$.';
const NAP_ZNAMENKO = 'Sudý počet záporných činitelů dá kladný výsledek, lichý záporný. Pozor: $-2^4$ bez závorky znamená $-(2 \\cdot 2 \\cdot 2 \\cdot 2)$. U desetinného čísla sečti desetinná místa všech činitelů.';
const NAP_POROVNEJ = 'Zapiš obě čísla ve tvaru $a \\cdot 10^n$ s $1 \\le a < 10$. Větší je číslo s větším mocnitelem. Když jsou mocnitele stejné, rozhodne číslo před mocninou.';
const NAP_NASOB = 'Vynásob (vyděl) zvlášť čísla před mocninami a zvlášť mocniny deseti: mocnitele sečti (odečti). Nakonec uprav tvar, aby bylo číslo před mocninou od 1 do 10.';
const NAP_SECTI = 'Převeď obě čísla na stejnou mocninu deseti (tu menší). Pak sečti (odečti) čísla před ní a mocninu opiš. Nakonec uprav tvar.';

// ---------------------------------------------------------------------------
// Úroveň 1

function mocnina(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.dalsi();
  let x: string;
  let n: number;
  if (t < 0.55) {
    const b = r0.cislo(2, 9);
    const max = b === 2 ? 10 : b === 3 ? 6 : b <= 5 ? 5 : 4;
    x = String(b);
    n = r0.cislo(3, max);
  } else if (t < 0.75) {
    x = r0.vyber(['0', '1', '-1']);
    n = r0.cislo(3, 25);
  } else if (t < 0.85) {
    x = String(r0.cislo(2, 99));
    n = 1;
  } else {
    x = String(r0.cislo(2, 9) * r0.vyber([10, 100]));
    n = r0.cislo(2, 3);
  }
  const res = mocninaPostup(zakladZVstupu(x), n);
  return priklad(id, u, res, odpovedHodnota(res.vysl!), n === 1 ? 'První mocnina čísla je číslo samo: $a^1 = a$.' : NAP_MOCNINA);
}

function zapis(r0: Rng, id: string, u: Uroven): Priklad {
  const b = r0.dalsi() < 0.15 ? 10 : r0.cislo(2, 15);
  const pocet = r0.cislo(2, 8);
  const res = zapisMocninouPostup(zakladZVstupu(String(b)), pocet);
  return priklad(id, u, res, { typ: 'mocnina', zaklad: b, n: pocet }, 'Základ je činitel, který se opakuje. Mocnitel je počet těch činitelů. Mocninu piš takto: 5^4.', 'Zapiš součin jako mocninu.', res.zadaniTex + ' = \\;?');
}

function deseti(r0: Rng, id: string, u: Uroven): Priklad {
  const n = r0.cislo(2, 12);
  if (r0.dalsi() < 0.5) {
    const res = mocninaDesetiPostup(n);
    return priklad(id, u, res, odpovedHodnota(res.vysl!), NAP_DESETI);
  }
  const res = naMocninuDesetiPostup(r(10n ** BigInt(n)));
  return priklad(id, u, res, { typ: 'mocnina', zaklad: 10, n }, 'Spočítej nuly za jedničkou. Kolik je nul, takový je mocnitel. Piš takto: 10^6.', 'Zapiš jako mocninu deseti.');
}

function zTvaru1(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.dalsi() < 0.3 ? r(r0.cislo(1, 9)) : nahodneA(r0);
  const n = r0.cislo(3, 9);
  const res = zTvaruPostup(ved(a, n));
  return priklad(id, u, res, { typ: 'presne', hodnota: strR(res.vysl!) }, NAP_ZTVARU, 'Zapiš jako obyčejné číslo (bez mocniny).');
}

function slovy(r0: Rng, id: string, u: Uroven): Priklad {
  const n = r0.vyber([6, 6, 9, 9, 12] as const);
  const t = r0.dalsi();
  const a = t < 0.4 ? r(r0.cislo(2, 99)) : t < 0.8 ? r(r0.cislo(11, 99), 10) : r(r0.cislo(101, 999), 100);
  const res = zeSlovPostup(a, n);
  const cislem = r0.dalsi() < 0.5;
  return {
    id,
    uroven: u,
    pokyn: cislem ? 'Zapiš číslem (bez mocniny).' : 'Zapiš ve tvaru a · 10ⁿ, kde 1 ≤ a < 10.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;?`,
    odpoved: cislem ? { typ: 'presne', hodnota: strR(res.vysl!) } : odpovedVed(res.ved!),
    reseni: [{ reseni: cislem ? { ...res, zaverTex: `${res.zadaniTex} = ${texR(a)} \\cdot ${texMocB(10n, n)} = ${texR(res.vysl!)}` } : { ...res, zaverTex: `${res.zadaniTex} = ${texR(res.vysl!)} = ${texVed(res.ved!)}` } }],
    napoveda: 'Milion má 6 nul ($10^6$), miliarda 9 nul ($10^9$), bilion 12 nul ($10^{12}$). Číslo před slovem vynásob touto mocninou deseti.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 2

function znamenko(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.dalsi();
  let res: ReseniMD;
  let zlomkem = false;
  if (t < 0.35) {
    const b = r0.cislo(2, 5);
    const n = r0.cislo(2, b === 2 ? 7 : 4);
    res = mocninaPostup(zakladZVstupu(`-${b}`), n, { bezZavorky: r0.dalsi() < 0.4 });
  } else if (t < 0.6) {
    const x = r0.vyber(['0,1', '0,2', '0,3', '0,5', '1,1', '-0,1', '-0,2', '-0,3', '0,01', '-0,5']);
    const n = x.includes('0,01') ? 3 : x.endsWith('1') && !x.startsWith('1') && !x.startsWith('-1') ? r0.cislo(2, 6) : r0.cislo(2, 4);
    res = mocninaPostup(zakladZVstupu(x), n);
  } else if (t < 0.85) {
    const x = r0.vyber(['1/2', '2/3', '1/3', '3/4', '2/5', '-1/2', '-2/3', '-1/3', '3/2', '-3/2']);
    const n = r0.cislo(2, x.includes('1/2') ? 5 : 4);
    res = mocninaPostup(zakladZVstupu(x), n);
    zlomkem = true;
  } else {
    // (−1)ⁿ s velkým mocnitelem
    const n = r0.cislo(10, 60);
    res = mocninaPostup(zakladZVstupu('-1'), n, { bezZavorky: r0.dalsi() < 0.3 });
  }
  return priklad(id, u, res, odpovedHodnota(res.vysl!, zlomkem), NAP_ZNAMENKO, zlomkem ? 'Vypočítej. Výsledek zapiš zlomkem, třeba 8/27.' : 'Vypočítej.');
}

const PRAVIDLA: ((r0: Rng) => string)[] = [
  (r0) => {
    const b = r0.vyber([2, 3, 5, 7, 10]);
    return `${b}^${r0.cislo(2, 9)} · ${b}^${r0.cislo(2, 9)}`;
  },
  (r0) => {
    const b = r0.vyber([2, 3, 4, 5, 6, 10]);
    const m = r0.cislo(2, 9);
    return `${b}^${m + r0.cislo(1, 8)} : ${b}^${m}`;
  },
  (r0) => {
    const b = r0.vyber([2, 3, 5, 10]);
    return `(${b}^${r0.cislo(2, 5)})^${r0.cislo(2, 4)}`;
  },
  (r0) => {
    const [a, b] = r0.vyber([[2, 5], [4, 5], [2, 3], [3, 5], [5, 2], [4, 25], [2, 50]]);
    const n = r0.cislo(2, 9);
    return `${a}^${n} · ${b}^${n}`;
  },
  (r0) => {
    const b = r0.vyber([2, 3, 10]);
    const m = r0.cislo(2, 6);
    const k = r0.cislo(2, 6);
    return `${b}^${m} · ${b}^${k} : ${b}^${r0.cislo(1, m + k - 1)}`;
  },
  (r0) => {
    const b = r0.vyber([2, 3, 7, 10]);
    return `${b}^${r0.cislo(2, 9)} · ${b}`;
  },
];

function pravidlo(r0: Rng, id: string, u: Uroven): Priklad {
  const res = pravidloPostup(prectiPravidlo(r0.vyber(PRAVIDLA)(r0)));
  const m = res.mocnina!;
  return priklad(id, u, res, { typ: 'mocnina', zaklad: Number(m.zaklad), n: m.n }, NAP_PRAVIDLA, 'Zapiš jako jednu mocninu. Piš takto: 2^7.', `${res.zadaniTex} = \\;?`);
}

function naTvar(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.dalsi();
  let res: ReseniMD;
  if (t < 0.45) {
    // velké číslo
    const cifry = r0.cislo(1, 3);
    const m = r0.cislo(10 ** (cifry - 1), 10 ** cifry - 1);
    const x = r(BigInt(m % 10 === 0 ? m + 1 : m) * 10n ** BigInt(r0.cislo(2, 9)));
    res = naTvarPostup(x);
  } else if (t < 0.85) {
    // malé číslo
    const cifry = r0.cislo(1, 2);
    let m = r0.cislo(10 ** (cifry - 1), 10 ** cifry - 1);
    if (m % 10 === 0) m++;
    res = naTvarPostup(r(m, 10 ** r0.cislo(cifry + 1, cifry + 7)));
  } else {
    // nesprávný tvar opravit
    const a = r0.dalsi() < 0.5 ? r(r0.cislo(11, 99) * (r0.dalsi() < 0.5 ? 10 : 1)) : r(r0.cislo(1, 9), r0.vyber([10, 100]));
    res = upravTvarPostup(ved(a, r0.cislo(-6, 9)));
  }
  return priklad(id, u, res, odpovedVed(res.ved!), NAP_NATVAR, 'Zapiš ve tvaru a · 10ⁿ, kde 1 ≤ a < 10. Piš třeba 3,1*10^5 nebo 2*10^-3.', `${res.zadaniTex} = \\;?`);
}

function zTvaru2(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.dalsi() < 0.3 ? r(r0.cislo(1, 9)) : nahodneA(r0);
  const n = r0.dalsi() < 0.7 ? -r0.cislo(1, 7) : r0.cislo(4, 12);
  const res = zTvaruPostup(ved(a, n));
  return priklad(id, u, res, odpovedHodnota(res.vysl!), NAP_ZTVARU, 'Zapiš jako obyčejné číslo (bez mocniny).');
}

function porovnej(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.dalsi();
  let x: Ved;
  let y: Ved;
  const n = r0.cislo(-8, 12);
  if (t < 0.4) {
    // různé mocnitele, „zrádně“ větší číslo před menší mocninou
    x = ved(nahodneA(r0, 1), n);
    y = ved(r(r0.cislo(11, 19), 10), n + r0.vyber([1, 2]));
    if (r0.dalsi() < 0.5) x = ved(r(r0.cislo(80, 99), 10), n);
  } else if (t < 0.75) {
    x = ved(nahodneA(r0), n);
    y = ved(nahodneA(r0), n);
  } else {
    // jedno číslo v nesprávném tvaru
    const a = nahodneA(r0, 1);
    x = ved(a, n);
    const k = r0.vyber([1, -1]);
    y = ved(r(a.c * (k === 1 ? 10n : 1n) + (r0.dalsi() < 0.5 ? 0n : r0.vyber([1n, -1n])), k === 1 ? a.j : a.j * 10n), n - k);
  }
  if (r0.dalsi() < 0.5) [x, y] = [y, x];
  const res = porovnejVedPostup(x, y);
  return {
    id,
    uroven: u,
    pokyn: 'Porovnej. Doplň znak <, = nebo >.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex.replace('\\ ? \\', '\\ \\square \\'),
    odpoved: { typ: 'porovnani', znak: res.znak! },
    reseni: [{ reseni: res }],
    napoveda: NAP_POROVNEJ,
  };
}

/** Platí rovnost? Správné tvary a typické chyby. */
function plati(r0: Rng, id: string, u: Uroven): Priklad {
  const ano = r0.dalsi() < 0.45;
  const t = r0.cislo(0, 7);
  const b = r0.cislo(2, 5);
  const m = r0.cislo(2, 5);
  const k = r0.cislo(2, 4);
  let leva: string;
  let prava: string;
  let hodnotaL: R;
  let hodnotaP: R;
  const mo = (x: number, n: number) => r(BigInt(x) ** BigInt(n));
  switch (t) {
    case 0: // součin mocnin: mocnitele se sčítají, ne násobí
      leva = `${b}^${m} \\cdot ${b}^${k}`;
      prava = texMocB(BigInt(b), ano ? m + k : m * k);
      hodnotaL = mo(b, m + k);
      hodnotaP = mo(b, ano ? m + k : m * k);
      break;
    case 1: // mocnina mocniny: mocnitele se násobí
      leva = `(${b}^${m})^${k}`;
      prava = texMocB(BigInt(b), ano ? m * k : m + k);
      hodnotaL = mo(b, m * k);
      hodnotaP = mo(b, ano ? m * k : m + k);
      break;
    case 2: // součet mocnin není mocnina součtu mocnitelů
      leva = `${b}^${m} + ${b}^${k}`;
      prava = ano ? String(b ** m + b ** k) : texMocB(BigInt(b), m + k);
      hodnotaL = r(b ** m + b ** k);
      hodnotaP = ano ? hodnotaL : mo(b, m + k);
      break;
    case 3: // −b^n bez závorky
      leva = `-${b}^${2 * k}`;
      prava = ano ? `-${b ** (2 * k)}` : String(b ** (2 * k));
      hodnotaL = r(-(b ** (2 * k)));
      hodnotaP = ano ? hodnotaL : r(b ** (2 * k));
      break;
    case 4: { // a · 10ⁿ → číslo
      const a = r(r0.cislo(11, 99), 10);
      const n = r0.cislo(3, 7);
      leva = texVed(ved(a, n));
      const v = vedHodnota(ved(a, n));
      hodnotaL = v;
      hodnotaP = ano ? v : vedHodnota(ved(a, n + 1));
      prava = texR(hodnotaP);
      break;
    }
    case 5: { // malé číslo → a · 10⁻ⁿ (znaménko i počet míst)
      const a = r0.cislo(2, 9);
      const n = r0.cislo(3, 6);
      hodnotaL = r(a, 10 ** n);
      leva = texR(hodnotaL);
      const spatne = r0.dalsi() < 0.5 ? n : -(n - 1);
      prava = texVed(ved(r(a), ano ? -n : spatne));
      hodnotaP = ano ? hodnotaL : vedHodnota(ved(r(a), spatne));
      break;
    }
    case 6: { // mocnina součinu
      const x = r0.cislo(2, 5);
      leva = `(${b} \\cdot ${x})^${k}`;
      prava = ano ? `${b}^${k} \\cdot ${x}^${k}` : `${b} \\cdot ${x}^${k}`;
      hodnotaL = mo(b * x, k);
      hodnotaP = ano ? hodnotaL : r(b * x ** k);
      break;
    }
    default: { // b^n ≠ b · n
      const n = r0.cislo(3, 5);
      leva = texMocB(BigInt(b), n);
      prava = ano ? String(b ** n) : String(b * n);
      hodnotaL = mo(b, n);
      hodnotaP = ano ? hodnotaL : r(b * n);
    }
  }
  const plat = hodnotaL.c === hodnotaP.c && hodnotaL.j === hodnotaP.j;
  const rovnost = `${leva} = ${prava}`;
  const kroky = [
    { popis: 'Spočítej hodnotu levé strany:', latex: `${leva} = ${texR(hodnotaL)}` },
    { popis: 'Spočítej hodnotu pravé strany:', latex: `${prava} = ${texR(hodnotaP)}` },
    { popis: plat ? 'Obě strany mají stejnou hodnotu, rovnost platí.' : 'Hodnoty se liší, rovnost neplatí.' },
  ];
  return {
    id,
    uroven: u,
    pokyn: 'Platí tato rovnost?',
    zadaniTex: rovnost,
    zobrazeniTex: rovnost,
    odpoved: { typ: 'anoNe', ano: plat },
    reseni: [{ reseni: { kroky, zadaniTex: rovnost, zaverTex: plat ? `\\text{Ano, } ${leva} = ${prava}` : `\\text{Ne, } ${leva} \\ne ${prava}` } }],
    napoveda: 'Spočítej obě strany zvlášť a porovnej. Pozor na typické chyby: mocnitele se při násobení sčítají, u mocniny mocniny násobí a součet mocnin se jedním pravidlem zjednodušit nedá.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3

function nasob(r0: Rng, id: string, u: Uroven): Priklad {
  const op: OpV = r0.dalsi() < 0.55 ? '·' : ':';
  let x: Ved;
  let y: Ved;
  if (op === '·') {
    x = ved(r(r0.cislo(11, 99), 10), r0.cislo(-6, 9));
    y = ved(r(r0.cislo(1, 9)), r0.cislo(-6, 9));
    if (r0.dalsi() < 0.5) [x, y] = [y, x];
  } else {
    // dělení, které vyjde přesně: a = b · c
    const b = r0.cislo(2, 9);
    const c = r(r0.cislo(1, 9) * r0.vyber([1, 1, 10]), r0.vyber([1, 10]));
    const a = r(b * Number(c.c), Number(c.j));
    // dělenec také ve tvaru a · 10ⁿ
    x = upravTvarPostup(ved(a, r0.cislo(-6, 12))).ved!;
    y = ved(r(b), r0.cislo(-6, 9));
  }
  const res = operaceVedPostup(x, op, y);
  return priklad(id, u, res, odpovedVed(res.ved!), NAP_NASOB, 'Vypočítej. Výsledek zapiš ve tvaru a · 10ⁿ, kde 1 ≤ a < 10.');
}

function secti(r0: Rng, id: string, u: Uroven): Priklad {
  const op: OpV = r0.dalsi() < 0.6 ? '+' : '-';
  const n = r0.cislo(-6, 10);
  const d = r0.cislo(0, 2);
  let x = ved(nahodneA(r0, 1), n + d);
  let y = ved(nahodneA(r0, 1), n);
  if (op === '-' && d === 0 && x.a.c * y.a.j <= y.a.c * x.a.j) [x, y] = [y, x];
  if (op === '-' && d === 0 && x.a.c * y.a.j === y.a.c * x.a.j) x = ved(r(x.a.c + 1n, x.a.j), x.n);
  if (op === '+' && r0.dalsi() < 0.4) [x, y] = [y, x];
  const res = operaceVedPostup(x, op, y);
  return priklad(id, u, res, odpovedVed(res.ved!), NAP_SECTI, 'Vypočítej. Výsledek zapiš ve tvaru a · 10ⁿ, kde 1 ≤ a < 10.');
}

const VYPOCTY: ((r0: Rng) => string)[] = [
  (r0) => `${r0.cislo(2, 3)}^${r0.cislo(4, 6)} - ${r0.cislo(2, 5)}^3`,
  (r0) => `(-2)^${r0.cislo(3, 6)} + ${r0.cislo(2, 5)}^2 · ${r0.cislo(2, 4)}`,
  (r0) => `10^${r0.cislo(3, 5)} - 10^${r0.cislo(1, 2)}`,
  (r0) => `${r0.cislo(2, 5)} · 10^${r0.cislo(2, 4)} + ${r0.cislo(1, 9)} · 10^${r0.cislo(0, 1) + 1}`,
  (r0) => `(-1)^${r0.cislo(3, 9)} + (-1)^${r0.cislo(2, 8)} · ${r0.cislo(2, 9)}`,
  (r0) => `-${r0.cislo(2, 3)}^4 + (-${r0.cislo(2, 3)})^4`,
  (r0) => `(${r0.cislo(2, 4)} + ${r0.cislo(1, 3)})^3 - ${r0.cislo(2, 4)}^3`,
  (r0) => `2^${r0.cislo(5, 8)} : 2^${r0.cislo(2, 4)} + 3^2`,
  (r0) => `0,1^${r0.cislo(2, 3)} · 10^${r0.cislo(3, 5)}`,
  (r0) => `${r0.cislo(2, 5)}^3 - 4 · ${r0.cislo(2, 3)}^2 + 1^${r0.cislo(5, 9)}`,
];

function vypocet(r0: Rng, id: string, u: Uroven): Priklad {
  const res = vypocetPostupM(prectiVyrazM(r0.vyber(VYPOCTY)(r0)));
  const v = res.vysl!;
  return priklad(
    id,
    u,
    { ...res, vysl: r(v.c, v.j) },
    odpovedHodnota(r(v.c, v.j)),
    'Nejdřív mocniny (co je v závorce, spočítej dřív), pak násobení a dělení, nakonec sčítání a odčítání. Pozor na $-3^4$ a $(-3)^4$.',
  );
}

interface Uloha {
  text: string;
  uvaha: string;
  res: ReseniMD;
  odpoved: Odpoved;
  jednotka: string;
  napoveda: string;
}

const SLOVNI: ((r0: Rng) => Uloha)[] = [
  // světlo ze Slunce (střední vzdálenost 1 au ≐ 1,5 · 10⁸ km, rychlost světla ≐ 3 · 10⁵ km/s)
  (r0) => {
    const [c, j, n] = r0.vyber([[15, 10, 8], [6, 1, 9], [12, 10, 9], [45, 10, 8], [9, 1, 7], [3, 1, 6], [15, 10, 8]] as const);
    const vzd = ved(r(c, j), n);
    const res = operaceVedPostup(vzd, ':', ved(r(3), 5));
    const slunce = c === 15 && n === 8;
    return {
      text: slunce
        ? 'Slunce je od Země vzdálené asi $1{,}5 \\cdot 10^8$ km. Světlo letí rychlostí asi $3 \\cdot 10^5$ km za sekundu. Za kolik sekund doletí světlo ze Slunce na Zemi?'
        : `Vesmírná sonda je od Země vzdálená $${texVed(vzd)}$ km. Rádiový signál letí rychlostí světla, asi $3 \\cdot 10^5$ km za sekundu. Za kolik sekund dorazí signál ze sondy na Zemi?`,
      uvaha: 'Čas zjistíme tak, že vzdálenost vydělíme rychlostí: kolikrát se 300 000 km vejde do celé vzdálenosti, tolik sekund to trvá.',
      res,
      odpoved: odpovedVed(res.ved!),
      jednotka: 's',
      napoveda: 'Čas = vzdálenost : rychlost. Vyděl zvlášť čísla před mocninami a zvlášť mocniny deseti.',
    };
  },
  // lidé na Zemi (OSN: 8 miliard v listopadu 2022)
  (r0) => {
    const [mn, popis] = r0.vyber([[2, 'litry vody'], [3, 'jablka'], [4, 'tužky'], [5, 'korun']] as const);
    const res = operaceVedPostup(ved(r(8), 9), '·', ved(r(mn), 0));
    return {
      text: `Na Zemi žije asi 8 miliard lidí, tedy $8 \\cdot 10^9$. Kdyby každý člověk dostal ${mn} ${popis}, kolik by to bylo dohromady? Výsledek zapiš ve tvaru $a \\cdot 10^n$.`,
      uvaha: `Počet lidí vynásobíme číslem ${mn}. Číslo ${mn} zapíšeme jako $${mn} \\cdot 10^0$ (dohoda: $10^0 = 1$), mocnina deseti se tedy nezmění.`,
      res,
      odpoved: odpovedVed(res.ved!),
      jednotka: '',
      napoveda: 'Vynásob $8 \\cdot ' + mn + ' $ a mocninu deseti opiš. Výsledek větší než 10 převeď do správného tvaru.',
    };
  },
  // předpony jednotek (SI: kilo 10³, mega 10⁶, giga 10⁹, tera 10¹², mili 10⁻³, mikro 10⁻⁶, nano 10⁻⁹)
  (r0) => {
    const [z, ez, na, en, text] = r0.vyber([
      ['km', 3, 'mm', -3, 'milimetrů má jeden kilometr'],
      ['mm', -3, 'nm', -9, 'nanometrů má jeden milimetr'],
      ['m', 0, 'nm', -9, 'nanometrů má jeden metr'],
      ['mm', -3, 'µm', -6, 'mikrometrů má jeden milimetr'],
      ['km', 3, 'µm', -6, 'mikrometrů má jeden kilometr'],
      ['GB', 9, 'kB', 3, 'kilobajtů má jeden gigabajt'],
      ['TB', 12, 'MB', 6, 'megabajtů má jeden terabajt'],
    ] as const);
    const k = ez - en;
    const zaklad = z.endsWith('B') ? 'B' : 'm';
    const t = (n: number) => texMocB(10n, n);
    const jedn = (j: string) => `\\text{${j}}`;
    const res: ReseniMD = {
      kroky: [
        {
          popis: `Obě jednotky převeď na základní jednotku (${zaklad === 'm' ? 'metr' : 'bajt'}):`,
          latex: `${z === zaklad ? '' : `1\\ ${jedn(z)} = ${t(ez)}\\ ${jedn(zaklad)} \\qquad `}1\\ ${jedn(na)} = ${t(en)}\\ ${jedn(zaklad)}`,
        },
        { popis: `Kolikrát je ${z} větší než ${na}? Vyděl mocniny deseti: základ opiš, mocnitele odečti.`, latex: `${t(ez)} : ${t(en)} = 10^{${ez} - (${en})} = ${t(k)}` },
      ],
      zadaniTex: `${t(ez)} : ${t(en)}`,
      zaverTex: `${t(ez)} : ${t(en)} = ${t(k)}`,
      vysl: r(10n ** BigInt(k)),
      mocnina: { zaklad: 10n, n: k },
    };
    return {
      text: `Předpona kilo znamená $10^3$, mega $10^6$, giga $10^9$, tera $10^{12}$, mili $10^{-3}$, mikro $10^{-6}$ a nano $10^{-9}$. Kolik ${text}? Zapiš jako mocninu deseti.`,
      uvaha: 'Převedeme obě jednotky na základní jednotku. Pak zjistíme, kolikrát je větší jednotka větší než menší.',
      res,
      odpoved: { typ: 'mocnina', zaklad: 10, n: k },
      jednotka: na,
      napoveda: 'Zapiš obě jednotky jako mocninu deseti základní jednotky a vyděl je: mocnitele odečti.',
    };
  },
  // skládání papíru
  (r0) => {
    const n = r0.cislo(5, 10);
    const res = mocninaPostup(zakladZVstupu('2'), n);
    return {
      text: `List papíru přeložíš napůl, pak znovu napůl a tak dál. Po každém přeložení se počet vrstev zdvojnásobí. Kolik vrstev bude mít papír po ${n} přeloženích?`,
      uvaha: `Po prvním přeložení jsou 2 vrstvy, po druhém $2 \\cdot 2$, po třetím $2 \\cdot 2 \\cdot 2$. Po ${n} přeloženích je to ${n} dvojek vynásobených spolu.`,
      res,
      odpoved: odpovedHodnota(res.vysl!),
      jednotka: 'vrstev',
      napoveda: `Každé přeložení násobí počet vrstev dvěma. Počet vrstev je $2^{${n}}$.`,
    };
  },
  // bakterie
  (r0) => {
    const h = r0.cislo(1, 3);
    const n = 3 * h;
    const res = mocninaPostup(zakladZVstupu('2'), n);
    return {
      text: `Předpokládej, že se bakterie rozdělí každých 20 minut na dvě a že všechny přežijí. Kolik bakterií bude z jediné bakterie za ${h === 1 ? 'hodinu' : `${h} hodiny`}?`,
      uvaha: `Za ${h === 1 ? 'hodinu' : `${h} hodiny`} proběhne ${n} dělení, protože hodina má tři dvacetiminutovky. Každé dělení počet bakterií zdvojnásobí.`,
      res,
      odpoved: odpovedHodnota(res.vysl!),
      jednotka: 'bakterií',
      napoveda: 'Spočítej, kolikrát se bakterie za tu dobu rozdělí. Počet bakterií je 2 na tento počet.',
    };
  },
  // sekundy
  (r0) => {
    const [co, x] = r0.vyber([['den', 86400], ['týden', 604800], ['rok (365 dní)', 31536000]] as const);
    const res = naTvarPostup(r(x));
    return {
      text: `Kolik sekund má ${co}? Výsledek zapiš ve tvaru $a \\cdot 10^n$, kde $1 \\le a < 10$.`,
      uvaha: `Hodina má $60 \\cdot 60 = 3600$ sekund, den má $24 \\cdot 3600 = 86\\,400$ sekund. ${co === 'den' ? '' : co === 'týden' ? 'Týden má 7 dní: $7 \\cdot 86\\,400 = 604\\,800$ sekund.' : 'Rok má 365 dní: $365 \\cdot 86\\,400 = 31\\,536\\,000$ sekund.'} Pak číslo převedeme na tvar $a \\cdot 10^n$.`,
      res,
      odpoved: odpovedVed(res.ved!),
      jednotka: 's',
      napoveda: 'Nejdřív spočítej sekundy obyčejně (hodina má 3 600 s), pak posuň desetinnou čárku za první číslici.',
    };
  },
  // disk a soubory
  (r0) => {
    const [kap, kapT] = r0.vyber([[ved(r(1), 12), '1 TB'], [ved(r(5), 11), '500 GB'], [ved(r(2), 12), '2 TB']] as const);
    const soubor = ved(r(r0.vyber([2, 4, 5])), 6);
    const res = operaceVedPostup(kap, ':', soubor);
    return {
      text: `Disk má kapacitu ${kapT}, tedy $${texVed(kap)}$ bajtů. Jedna fotka zabere $${texVed(soubor)}$ bajtů (${textR(soubor.a)} MB). Kolik takových fotek se na disk vejde?`,
      uvaha: 'Kapacitu disku vydělíme velikostí jedné fotky.',
      res,
      odpoved: odpovedVed(res.ved!),
      jednotka: 'fotek',
      napoveda: 'Vyděl zvlášť čísla před mocninami a zvlášť mocniny deseti (mocnitele odečti).',
    };
  },
  // malá čísla: tloušťka listu
  (r0) => {
    const listu = r0.vyber([200, 300, 400, 500, 800]);
    const res = operaceVedPostup(ved(r(listu / 100), 2), '·', ved(r(1), -4));
    return {
      text: `Předpokládej, že list papíru je silný 0,1 mm, tedy $1 \\cdot 10^{-4}$ m. Jak vysoký je balík ${listu} listů? Výsledek zapiš ve tvaru $a \\cdot 10^n$ metrů.`,
      uvaha: 'Výšku balíku dostaneme jako počet listů krát tloušťka jednoho listu.',
      res,
      odpoved: odpovedVed(res.ved!),
      jednotka: 'm',
      napoveda: `Zapiš ${listu} jako $${texVed(ved(r(listu / 100), 2))}$ a vynásob. Mocnitele sečti: kladný a záporný.`,
    };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(SLOVNI)(r0);
  return {
    id,
    uroven: u,
    slovni: x.text,
    zadaniTex: x.res.zadaniTex,
    odpoved: x.odpoved,
    reseni: [{ nadpis: x.uvaha, reseni: x.res }],
    jednotka: x.jednotka || undefined,
    napoveda: x.napoveda,
  };
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'mocnina'
  | 'zapis'
  | 'deseti'
  | 'zTvaru'
  | 'slovy'
  | 'znamenko'
  | 'pravidlo'
  | 'naTvar'
  | 'malaCisla'
  | 'porovnej'
  | 'plati'
  | 'nasob'
  | 'secti'
  | 'vypocet'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { mocnina, zapis, deseti, zTvaru: zTvaru1, slovy },
  2: { znamenko, pravidlo, naTvar, malaCisla: zTvaru2, porovnej, plati },
  3: { nasob, secti, vypocet, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['mocnina', 0.3], ['zapis', 0.15], ['deseti', 0.2], ['zTvaru', 0.2], ['slovy', 0.15]],
  2: [['znamenko', 0.18], ['pravidlo', 0.2], ['naTvar', 0.2], ['malaCisla', 0.12], ['porovnej', 0.15], ['plati', 0.15]],
  3: [['nasob', 0.25], ['secti', 0.2], ['vypocet', 0.2], ['slovni', 0.35]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const t = r0.dalsi();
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
  return TYPY[uroven][typ]!(r0, `md${uroven}-${typ}-${seed}`, uroven);
}
