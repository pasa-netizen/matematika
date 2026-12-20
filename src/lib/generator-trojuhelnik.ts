// Generátor příkladů k tématu 2.28 (trojúhelník). Úrovně odpovídají metodické podpoře RVP ZV 2025,
// MAT-MAT-003-ZV9-007:
//   Na začátku: „Rozpozná a pojmenuje typy n-úhelníků.“: druh trojúhelníku podle stran, zda lze
//     ze tří úseček sestrojit trojúhelník, třetí úhel z celých stupňů, pojmenování čáry
//     v trojúhelníku (výška, těžnice, osa strany, osa úhlu);
//   Na cestě: druh podle úhlů, třetí úhel ve stupních a minutách, úhly rovnoramenného trojúhelníku,
//     vnější úhel, meze pro třetí stranu, těžiště dělí těžnici 2 : 1;
//   Splněno: „Používá definující vlastnosti dvourozměrných útvarů pro jejich klasifikaci.“
//     (ilustrativní úloha „Žák přiřazuje odpovídající vlastnosti trojúhelníku.“): poloha ortocentra
//     a středů kružnic podle druhu trojúhelníku, pravdivá a nepravdivá tvrzení, slovní úlohy
//     (úhly v poměru, štít střechy, špejle a vzdálenosti obcí, těžiště kartonu, Thaletova kružnice,
//     logo s vepsanou kružnicí, vnější úhel, pravoúhlý trojúhelník).
// Postupy počítá knihovna trojuhelnik.ts; typické chybné odpovědi dostanou radu.

import type { Krok } from './zlomky.ts';
import {
  DRUHY_STRAN,
  DRUHY_UHLU,
  NAZEV_BODU,
  POLOHY,
  bodyZUhlu,
  druhStranPostup,
  druhUhluPostup,
  nerovnostPostup,
  obrazekZeStran,
  polohaBodu,
  polohaPostup,
  rovnoramennyPostup,
  rovnostrannyPostup,
  tezistePostup,
  thaletPostup,
  tretiStranaPostup,
  tretiUhelPostup,
  vnejsiPostup,
  vzorovyTrojuhelnik,
  type Cara,
  type DruhUhlu,
  type ObrazekTr,
  type ReseniT,
  type VyznacnyBod,
} from './trojuhelnik.ts';
import { STUPEN, rozloz, texU, textU, vypocetPostup, type RadaUhlu } from './uhly.ts';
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

function odpU(s: number, rady: RadaUhlu[] = []): Odpoved {
  const ok = rady.filter((x) => x.s !== s && x.s > 0 && Number.isInteger(x.s) && x.s % 60 === 0);
  const unik = ok.filter((x, i) => ok.findIndex((y) => y.s === x.s) === i);
  return { typ: 'uhel', s, tvar: 'stupne', tex: texU(s), rady: unik.length ? unik : undefined };
}

/** Délka v cm jako odpověď; rady jsou typické chybné délky. */
function odpCm(x: R, rady: [R, string][] = []): Odpoved {
  const rd: RadaOdpovedi[] = rady.filter(([h]) => !(h.c === x.c && h.j === x.j) && h.c > 0n).map(([h, zprava]) => ({ hodnota: strR(h), zprava }));
  const unik = rd.filter((a, i) => rd.findIndex((b) => b.hodnota === a.hodnota) === i);
  return { typ: 'velicina', hodnota: strR(x), jednotka: 'cm', tex: `${texR(x)}\\ \\text{cm}`, rady: unik.length ? unik : undefined };
}

/** Závěr postupu s jednotkou cm. */
const sCm = (res: ReseniT): ReseniT => ({ ...res, zaverTex: `${res.zaverTex}\\ \\text{cm}` });

function priklad(id: string, u: Uroven, res: ReseniT, pokyn: string, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekTr, extra: Partial<Priklad> = {}): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex: '', odpoved, reseni: [{ reseni: res }], obrazekTrojuhelnik: obrazek, napoveda, ...extra };
}

function slovniP(id: string, u: Uroven, text: string, res: ReseniT, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekTr, jednotka?: string): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], obrazekTrojuhelnik: obrazek, napoveda, jednotka };
}

function volba(moznosti: string[], spravne: string): Odpoved {
  return { typ: 'volba', moznosti, spravne: moznosti.indexOf(spravne) };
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

const vlastni = (kroky: Krok[], zaverTex: string, extra: Partial<ReseniT> = {}): ReseniT => ({ kroky, zadaniTex: '', zaverTex, ...extra });

const RADA_PUJCKA = 'Při odčítání minut sis půjčil/a $1^\\circ = 60\'$, ale zapomněl/a jsi ho ubrat ze stupňů.';

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const nerovnost: Gen = (rr, id, u) => {
  const t = rr.vyber(['ano', 'ano', 'ne', 'ne', 'rovno'] as const);
  let s: number[];
  if (t === 'ano') {
    const c = rr.cislo(4, 14);
    const a = rr.cislo(2, c - 1);
    const b = rr.cislo(c - a + 1, c);
    s = [a, b, c];
  } else if (t === 'rovno') {
    const a = rr.cislo(2, 8);
    const b = rr.cislo(2, 8);
    s = [a, b, a + b];
  } else {
    const a = rr.cislo(2, 6);
    const b = rr.cislo(2, 7);
    s = [a, b, a + b + rr.cislo(1, 5)];
  }
  // zamíchat pořadí
  for (let i = 2; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [s[i], s[j]] = [s[j], s[i]];
  }
  const res = nerovnostPostup(String(s[0]), String(s[1]), String(s[2]));
  return priklad(
    id,
    u,
    res,
    `Lze sestrojit trojúhelník se stranami $a = ${s[0]}$ cm, $b = ${s[1]}$ cm a $c = ${s[2]}$ cm?`,
    { typ: 'anoNe', ano: !!res.ano },
    'Najdi nejdelší stranu. Součet dvou kratších stran musí být větší než nejdelší strana. Když se jí jen rovná, trojúhelník nevznikne.',
  );
};

const druhStran: Gen = (rr, id, u) => {
  const t = rr.vyber(['ruzno', 'rameno', 'rameno', 'rovno'] as const);
  let s: number[];
  if (t === 'rovno') {
    const a = rr.cislo(3, 12);
    s = [a, a, a];
  } else if (t === 'rameno') {
    const a = rr.cislo(3, 10);
    let z: number;
    do z = rr.cislo(2, 2 * a - 1);
    while (z === a);
    const poradi = rr.cislo(0, 2);
    s = [a, a, a];
    s[poradi] = z;
  } else {
    do s = [rr.cislo(3, 12), rr.cislo(3, 12), rr.cislo(3, 12)];
    while (new Set(s).size < 3 || Math.max(...s) * 2 >= s[0] + s[1] + s[2]);
  }
  const res = druhStranPostup(String(s[0]), String(s[1]), String(s[2]));
  return priklad(
    id,
    u,
    res,
    `Trojúhelník má strany $a = ${s[0]}$ cm, $b = ${s[1]}$ cm a $c = ${s[2]}$ cm. Jaký je podle stran?`,
    volba(DRUHY_STRAN, res.slovo!),
    'Porovnej délky stran. Kolik stran je stejně dlouhých?',
    obrazekZeStran(s[0], s[1], s[2], s.map((x, i) => `${'abc'[i]} = ${x} cm`)),
  );
};

const tretiUhel1: Gen = (rr, id, u) => {
  let a: number;
  let b: number;
  do {
    a = rr.cislo(2, 16) * 5 + rr.vyber([0, 0, 0, 2, 3]);
    b = rr.cislo(2, 20) * 5 + rr.vyber([0, 0, 1, 4]);
  } while (a + b > 165);
  const res = tretiUhelPostup(`${a}°`, `${b}°`);
  return priklad(
    id,
    u,
    res,
    `V trojúhelníku $ABC$ je $\\alpha = ${a}^\\circ$ a $\\beta = ${b}^\\circ$. Vypočítej úhel $\\gamma$.`,
    odpU(res.uhel!, [
      { s: U(360 - a - b), zprava: 'Součet vnitřních úhlů trojúhelníku není $360^\\circ$, ale $180^\\circ$. $360^\\circ$ má čtyřúhelník.' },
      { s: a + b < 90 ? U(90 - a - b) : -1, zprava: 'Součet vnitřních úhlů je $180^\\circ$, ne $90^\\circ$.' },
    ]),
    'Součet vnitřních úhlů každého trojúhelníku je $180^\\circ$. Odečti od něj oba známé úhly.',
    { druh: 'trojuhelnik', body: bodyZUhlu(a, b), uhly: [`α = ${a}°`, `β = ${b}°`, 'γ = ?'] },
  );
};

const CARY: [Cara, string, string][] = [
  ['vysky', 'výška', 'Výška vede z vrcholu kolmo na protější stranu (nebo její prodloužení). Je u ní značka pravého úhlu.'],
  ['teznice', 'těžnice', 'Těžnice spojuje vrchol se středem protější strany. Strana je rozdělená na dvě stejné části.'],
  ['osyStran', 'osa strany', 'Osa strany prochází středem strany a je k ní kolmá. Nemusí procházet vrcholem.'],
  ['osyUhlu', 'osa úhlu', 'Osa úhlu vychází z vrcholu a dělí vnitřní úhel na dva shodné úhly.'],
];

const pojmy: Gen = (rr, id, u) => {
  const [cara, nazev, popis] = rr.vyber(CARY);
  // různostranný ostroúhlý trojúhelník, aby se čáry od sebe lišily
  const alfa = rr.cislo(66, 80);
  const beta = rr.cislo(42, 54);
  const body = bodyZUhlu(alfa, beta, 6);
  const res = vlastni([{ popis }], `\\text{${nazev}}`, { slovo: nazev });
  return priklad(
    id,
    u,
    res,
    cara === 'osyStran' ? 'Jak se jmenuje zvýrazněná přímka?' : 'Jak se jmenuje zvýrazněná úsečka?',
    volba(CARY.map((x) => x[1]), nazev),
    'Výška je kolmá ke straně. Těžnice končí ve středu strany. Osa strany prochází středem strany kolmo. Osa úhlu půlí úhel.',
    { druh: 'trojuhelnik', body, cary: [cara], jen: 2, bezBodu: true },
  );
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const druhUhlu: Gen = (rr, id, u) => {
  const t = rr.vyber(DRUHY_UHLU);
  let a: number;
  let b: number;
  if (t === 'pravoúhlý') {
    const x = rr.cislo(15, 75);
    [a, b] = rr.dalsi() < 0.6 ? [x, 90 - x] : rr.dalsi() < 0.5 ? [90, x] : [x, 90];
  } else if (t === 'tupoúhlý') {
    do {
      a = rr.cislo(10, 70);
      b = rr.cislo(10, 70);
    } while (a + b >= 88);
    if (rr.dalsi() < 0.3) [a, b] = [180 - a - b, a];
  } else {
    do {
      a = rr.cislo(35, 85);
      b = rr.cislo(35, 85);
    } while (a + b <= 92 || a + b >= 145);
  }
  const res = druhUhluPostup(`${a}°`, `${b}°`);
  return priklad(
    id,
    u,
    res,
    `V trojúhelníku je $\\alpha = ${a}^\\circ$ a $\\beta = ${b}^\\circ$. Jaký je trojúhelník podle úhlů?`,
    volba(DRUHY_UHLU, res.slovo!),
    'Dopočítej třetí úhel. Rozhoduje největší úhel: je ostrý, pravý, nebo tupý?',
    { druh: 'trojuhelnik', body: bodyZUhlu(a, b), uhly: [`α = ${a}°`, `β = ${b}°`, 'γ'] },
  );
};

const tretiUhel2: Gen = (rr, id, u) => {
  let a: number;
  let b: number;
  do {
    a = U(rr.cislo(20, 90), rr.cislo(1, 11) * 5);
    b = U(rr.cislo(15, 80), rr.cislo(0, 11) * 5);
  } while (a + b >= U(170));
  const res = tretiUhelPostup(zapis(a), zapis(b));
  const soucet = rozloz(a + b);
  const rady: RadaUhlu[] = [];
  if (soucet.m) rady.push({ s: U(180 - soucet.d, 60 - soucet.m), zprava: RADA_PUJCKA });
  if (soucet.m) rady.push({ s: U(180 - soucet.d, soucet.m), zprava: 'Od $180^\\circ$ odečítáš i minuty. Půjč si $1^\\circ = 60\'$: $180^\\circ = 179^\\circ\\,60\'$.' });
  return priklad(
    id,
    u,
    res,
    `V trojúhelníku je $\\alpha = ${texU(a)}$ a $\\beta = ${texU(b)}$. Vypočítej úhel $\\gamma$. Výsledek zapiš ve stupních a minutách.`,
    odpU(res.uhel!, rady),
    'Sečti oba úhly (60 minut převeď na stupeň) a součet odečti od $180^\\circ = 179^\\circ\\,60\'$.',
    { druh: 'trojuhelnik', body: bodyZUhlu(st(a), st(b)), uhly: [`α = ${textU(a)}`, `β = ${textU(b)}`, 'γ = ?'] },
  );
};

const rovnoramenny: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.5) {
    const a = U(rr.cislo(25, 80), rr.dalsi() < 0.3 ? rr.vyber([10, 15, 20, 30, 40, 45]) : 0);
    const res = rovnoramennyPostup(zapis(a), 'zakladna');
    return priklad(
      id,
      u,
      res,
      `V rovnoramenném trojúhelníku má úhel při základně velikost $${texU(a)}$. Vypočítej úhel při hlavním vrcholu.`,
      odpU(res.uhel!, [
        { s: U(180) - a, zprava: 'Úhly při základně jsou dva a jsou shodné. Od $180^\\circ$ odečti oba, tedy dvojnásobek.' },
        { s: (U(180) - a) / 2, zprava: 'Danému úhlu je shodný druhý úhel při základně, ne úhel při hlavním vrcholu. Od $180^\\circ$ odečti dvojnásobek.' },
      ]),
      'Úhly při základně jsou shodné. Od $180^\\circ$ odečti dvakrát úhel při základně.',
      { druh: 'trojuhelnik', body: bodyZUhlu(st(a), st(a)), uhly: [textU(a), null, '?'], shodne: [0, 1] },
    );
  }
  // úhel při hlavním vrcholu; výsledek v celých minutách
  const g = U(rr.cislo(20, 140), rr.dalsi() < 0.3 ? rr.vyber([10, 20, 30, 40]) : 0);
  const res = rovnoramennyPostup(zapis(g), 'vrchol');
  return priklad(
    id,
    u,
    res,
    `V rovnoramenném trojúhelníku má úhel při hlavním vrcholu velikost $${texU(g)}$. Vypočítej úhel při základně.${(U(180) - g) % U(2) ? ' Výsledek zapiš ve stupních a minutách.' : ''}`,
    odpU(res.uhel!, [{ s: U(180) - g, zprava: 'To jsou oba úhly při základně dohromady. Jsou shodné, rozděl je na dvě poloviny.' }]),
    'Od $180^\\circ$ odečti úhel při hlavním vrcholu. Zbytek patří dvěma shodným úhlům při základně.',
    { druh: 'trojuhelnik', body: bodyZUhlu((180 - st(g)) / 2, (180 - st(g)) / 2), uhly: ['?', null, textU(g)], shodne: [0, 1] },
  );
};

const vnejsi: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.6) {
    let a: number;
    let b: number;
    do {
      a = U(rr.cislo(25, 85), rr.dalsi() < 0.3 ? rr.vyber([15, 20, 30, 45]) : 0);
      b = U(rr.cislo(20, 85), rr.dalsi() < 0.3 ? rr.vyber([10, 25, 30, 50]) : 0);
    } while (a + b >= U(165));
    const res = vnejsiPostup(zapis(a), zapis(b));
    return priklad(
      id,
      u,
      res,
      `V trojúhelníku je $\\alpha = ${texU(a)}$ a $\\beta = ${texU(b)}$. Vypočítej vnější úhel $\\gamma'$ u vrcholu $C$.`,
      odpU(res.uhel!, [{ s: U(180) - a - b, zprava: "To je vnitřní úhel $\\gamma$. Vnější úhel $\\gamma'$ je k němu vedlejší." }]),
      'Vnější úhel u vrcholu $C$ je roven součtu vnitřních úhlů u zbývajících vrcholů $A$ a $B$.',
      { druh: 'trojuhelnik', body: bodyZUhlu(st(a), st(b)), uhly: [`α = ${textU(a)}`, `β = ${textU(b)}`, null], vnejsi: { vrchol: 2, popisek: "γ' = ?" } },
    );
  }
  const g = U(rr.cislo(30, 140), rr.dalsi() < 0.3 ? rr.vyber([15, 20, 35, 45]) : 0);
  const res = vnejsiPostup(zapis(g));
  const zb = (180 - st(g)) / 2;
  return priklad(
    id,
    u,
    res,
    `Vnitřní úhel trojúhelníku u vrcholu $C$ je $\\gamma = ${texU(g)}$. Vypočítej vnější úhel $\\gamma'$ u téhož vrcholu.`,
    odpU(res.uhel!, [{ s: g, zprava: 'Vnější a vnitřní úhel u jednoho vrcholu nejsou shodné. Jsou vedlejší, dohromady $180^\\circ$.' }]),
    'Vnější a vnitřní úhel u téhož vrcholu jsou vedlejší úhly.',
    { druh: 'trojuhelnik', body: bodyZUhlu(zb, zb), uhly: [null, null, `γ = ${textU(g)}`], vnejsi: { vrchol: 2, popisek: "γ' = ?" } },
  );
};

const tretiStrana: Gen = (rr, id, u) => {
  const a = rr.cislo(3, 15);
  let b: number;
  do b = rr.cislo(2, 14);
  while (b === a);
  const res = tretiStranaPostup(String(a), String(b));
  const max = rr.dalsi() < 0.5;
  const vysl = max ? a + b - 1 : Math.abs(a - b) + 1;
  const kroky: Krok[] = [
    ...res.kroky,
    { popis: 'Třetí strana tedy leží mezi oběma čísly, ale žádnému se nesmí rovnat:', latex: res.zaverTex },
    max
      ? { popis: `Největší celé číslo menší než $${a + b}$:`, latex: `${a + b} - 1 = ${vysl}` }
      : { popis: `Nejmenší celé číslo větší než $${Math.abs(a - b)}$:`, latex: `${Math.abs(a - b)} + 1 = ${vysl}` },
  ];
  const r2 = vlastni(kroky, `c = ${vysl}\\ \\text{cm}`);
  r2.zadaniTex = res.zadaniTex;
  return priklad(
    id,
    u,
    r2,
    `Dvě strany trojúhelníku měří $${a}$ cm a $${b}$ cm. Jakou ${max ? 'největší' : 'nejmenší'} délku v celých centimetrech může mít třetí strana?`,
    odpCm(r(vysl), [
      [r(max ? a + b : Math.abs(a - b)), max ? 'Kdyby třetí strana měřila přesně součet, trojúhelník by „splaskl“ do úsečky. Musí být kratší.' : 'Kdyby třetí strana měřila přesně rozdíl, trojúhelník by „splaskl“ do úsečky. Musí být delší.'],
      [r(max ? Math.max(a, b) : Math.min(a, b)), 'Třetí strana nemusí být kratší než ostatní. Rozhoduje součet a rozdíl obou daných stran.'],
    ]),
    'Třetí strana musí být kratší než součet obou stran a delší než jejich rozdíl.',
    undefined,
    { jednotka: 'cm' },
  );
};

const teziste: Gen = (rr, id, u) => {
  const t = rr.vyber(['teznice-kVrcholu', 'teznice-keStrane', 'kVrcholu-teznice', 'kVrcholu-keStrane', 'keStrane-teznice'] as const);
  const [dano, hledam] = t.split('-') as ['teznice' | 'kVrcholu' | 'keStrane', 'kVrcholu' | 'keStrane' | 'teznice'];
  const dil = r(rr.cislo(2, 16) * (rr.dalsi() < 0.3 ? 5 : 10), 10);
  const dilu = { teznice: 3, kVrcholu: 2, keStrane: 1 };
  const x = r(dil.c * BigInt(dilu[dano]), dil.j);
  const res = sCm(tezistePostup(textR(x), dano, hledam));
  const nazev = { teznice: 'těžnice $t_a$', kVrcholu: 'úsek $|AT|$ od vrcholu $A$ k těžišti $T$', keStrane: 'úsek $|TS_a|$ od těžiště $T$ ke středu strany $S_a$' };
  const kratD = (k: number) => r(dil.c * BigInt(k), dil.j);
  const spatne: [R, string][] = [];
  if (hledam === 'kVrcholu') spatne.push([kratD(1), 'K vrcholu je to dál: od vrcholu k těžišti jsou 2 díly, ke straně jen 1 díl.']);
  if (hledam === 'keStrane') spatne.push([kratD(2), 'Tohle je úsek od vrcholu k těžišti (2 díly). Ke straně je to jen 1 díl.']);
  if (hledam === 'teznice' && dano === 'kVrcholu') spatne.push([kratD(3 * 2), 'Úsek od vrcholu k těžišti jsou 2 díly z 3, ne třetina těžnice.']);
  spatne.push([r(x.c, x.j * 2n), 'Těžiště není ve středu těžnice. Dělí ji v poměru $2 : 1$.']);
  return priklad(
    id,
    u,
    res,
    `${nazev[dano][0].toUpperCase()}${nazev[dano].slice(1)} měří $${texR(x)}$ cm. Jak dlouhý je ${nazev[hledam]}?`,
    odpCm(res.delka!, spatne),
    'Těžiště dělí těžnici v poměru $2 : 1$. Od vrcholu k těžišti jsou 2 díly, od těžiště ke straně 1 díl.',
    { druh: 'trojuhelnik', body: bodyZUhlu(rr.cislo(58, 72), rr.cislo(44, 54), 6), cary: ['teznice'], jen: 0 },
    { jednotka: 'cm' },
  );
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const poloha: Gen = (rr, id, u) => {
  const bod = rr.vyber<VyznacnyBod>(['ortocentrum', 'ortocentrum', 'opsana', 'opsana', 'vepsana', 'teziste']);
  const d = rr.vyber(DRUHY_UHLU);
  const res = polohaPostup(bod, d);
  const T = vzorovyTrojuhelnik(d);
  // u pravoúhlého je pravý úhel u A (bodyZUhlu(90, …)), u tupoúhlého tupý u B
  const u3: (string | null)[] = d === 'pravoúhlý' ? ['90°', null, null] : d === 'tupoúhlý' ? [null, 'tupý', null] : [null, null, null];
  return priklad(
    id,
    u,
    res,
    `Trojúhelník je ${d}. Kde leží ${NAZEV_BODU[bod]}?`,
    volba(POLOHY, polohaBodu(bod, d)),
    bod === 'ortocentrum' ? 'Výška je kolmice z vrcholu na protější stranu. Kde leží výšky v tomhle druhu trojúhelníku?' : bod === 'opsana' ? 'Kružnice opsaná prochází všemi vrcholy. U pravoúhlého trojúhelníku je to Thaletova kružnice.' : 'Tyhle čáry vedou z vrcholů dovnitř trojúhelníku.',
    { druh: 'trojuhelnik', body: T, uhly: u3 },
  );
};

const TVRZENI: [string, boolean, string][] = [
  ['Může mít trojúhelník dva pravé úhly?', false, 'Dva pravé úhly mají dohromady $90^\\circ + 90^\\circ = 180^\\circ$. Na třetí úhel by nezbylo nic, ramena by byla rovnoběžná a neprotnula by se.'],
  ['Může mít trojúhelník dva tupé úhly?', false, 'Dva tupé úhly mají dohromady víc než $180^\\circ$. Součet všech tří úhlů je ale jen $180^\\circ$.'],
  ['Může být pravoúhlý trojúhelník zároveň rovnoramenný?', true, 'Ano, třeba trojúhelník s úhly $90^\\circ$, $45^\\circ$ a $45^\\circ$. Ramena jsou obě odvěsny, $90^\\circ + 45^\\circ + 45^\\circ = 180^\\circ$.'],
  ['Může být tupoúhlý trojúhelník zároveň rovnoramenný?', true, 'Ano, třeba trojúhelník s úhly $120^\\circ$, $30^\\circ$ a $30^\\circ$: $120^\\circ + 30^\\circ + 30^\\circ = 180^\\circ$.'],
  ['Může být rovnostranný trojúhelník pravoúhlý?', false, 'Rovnostranný trojúhelník má všechny úhly shodné: $180^\\circ : 3 = 60^\\circ$. Pravý úhel v něm být nemůže.'],
  ['Je každý rovnostranný trojúhelník ostroúhlý?', true, 'Ano. Všechny jeho úhly měří $180^\\circ : 3 = 60^\\circ$, jsou ostré.'],
  ['Může výška trojúhelníku ležet mimo trojúhelník?', true, 'Ano. V tupoúhlém trojúhelníku leží výšky z vrcholů ostrých úhlů mimo něj, vedou na prodloužení strany.'],
  ['Může těžiště ležet mimo trojúhelník?', false, 'Těžnice spojují vrcholy se středy stran, leží celé uvnitř trojúhelníku. Jejich průsečík, těžiště, leží vždy uvnitř.'],
  ['Může střed kružnice opsané ležet na straně trojúhelníku?', true, 'Ano. U pravoúhlého trojúhelníku leží ve středu přepony. Je to Thaletova kružnice.'],
  ['Může střed kružnice vepsané ležet vně trojúhelníku?', false, 'Kružnice vepsaná leží uvnitř a dotýká se všech tří stran. Její střed, průsečík os úhlů, je vždy uvnitř.'],
  ['Je v pravoúhlém trojúhelníku součet obou ostrých úhlů $90^\\circ$?', true, 'Ano. Pravý úhel má $90^\\circ$ a na zbylé dva úhly zbývá $180^\\circ - 90^\\circ = 90^\\circ$.'],
  ['Může mít trojúhelník úhly $50^\\circ$, $60^\\circ$ a $80^\\circ$?', false, 'Součet je $50^\\circ + 60^\\circ + 80^\\circ = 190^\\circ$. Součet vnitřních úhlů trojúhelníku musí být $180^\\circ$.'],
  ['Splývá v rovnostranném trojúhelníku těžiště se středem kružnice opsané?', true, 'Ano. V rovnostranném trojúhelníku je každá výška zároveň těžnicí i osou strany. Ortocentrum, těžiště a středy obou kružnic splývají.'],
  ['Může být vnější úhel trojúhelníku menší než vnitřní úhel u téhož vrcholu?', true, 'Ano, když je vnitřní úhel tupý. K vnitřnímu úhlu $120^\\circ$ patří vnější úhel $180^\\circ - 120^\\circ = 60^\\circ$.'],
  ['Je vnější úhel trojúhelníku větší než každý z vnitřních úhlů u zbývajících dvou vrcholů?', true, 'Ano. Vnější úhel je součet obou těchto vnitřních úhlů, proto je větší než každý z nich.'],
  ['Musí mít rovnoramenný trojúhelník dva shodné úhly?', true, 'Ano. Úhly při základně rovnoramenného trojúhelníku jsou shodné.'],
  ['Může mít trojúhelník strany $3$ cm, $4$ cm a $8$ cm?', false, 'Součet dvou kratších stran je $3 + 4 = 7 < 8$. Kratší strany na sebe nad nejdelší stranou nedosáhnou.'],
  ['Prochází kružnice opsaná všemi třemi vrcholy trojúhelníku?', true, 'Ano, proto se jí říká opsaná. Její střed má od všech vrcholů stejnou vzdálenost, leží na všech osách stran.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [otazka, ano, proc] = rr.vyber(TVRZENI);
  const res = vlastni([{ popis: proc }], `\\text{${ano ? 'Ano' : 'Ne'}}`, { ano });
  return { id, uroven: u, pokyn: otazka, zadaniTex: '', zobrazeniTex: '', odpoved: { typ: 'anoNe', ano }, reseni: [{ reseni: res }], napoveda: 'Vzpomeň si: součet úhlů $180^\\circ$, trojúhelníková nerovnost a kde leží výšky, těžnice a středy kružnic.' };
};

/** Desetinné číslo do zadání: „4,5“. */
const t = (x: R) => textR(x);

const SLOVNI: Gen[] = [
  // úhly v poměru
  (rr, id, u) => {
    const [p, q, s] = rr.vyber([
      [1, 2, 3],
      [2, 3, 4],
      [1, 1, 2],
      [2, 3, 5],
      [1, 2, 6],
      [3, 4, 5],
      [1, 3, 5],
      [4, 5, 9],
      [2, 2, 5],
    ]);
    const dily = p + q + s;
    const dil = U(180) / dily;
    const nejvetsi = rr.dalsi() < 0.6;
    const vysl = (nejvetsi ? s : p) * dil;
    const kroky: Krok[] = [
      { popis: `Úhly mají dohromady $180^\\circ$ a dělí se na $${p} + ${q} + ${s} = ${dily}$ dílů. Jeden díl:`, latex: `180^\\circ : ${dily} = ${texU(dil)}` },
      { popis: `${nejvetsi ? 'Největší' : 'Nejmenší'} úhel má ${nejvetsi ? s : p} ${(nejvetsi ? s : p) === 1 ? 'díl' : (nejvetsi ? s : p) <= 4 ? 'díly' : 'dílů'}:`, latex: `${nejvetsi ? s : p} \\cdot ${texU(dil)} = ${texU(vysl)}` },
      { popis: 'Kontrola: všechny tři úhly dohromady.', latex: `${texU(p * dil)} + ${texU(q * dil)} + ${texU(s * dil)} = 180^\\circ` },
    ];
    const res = vlastni(kroky, `${nejvetsi ? '\\gamma' : '\\alpha'} = ${texU(vysl)}`, { uhel: vysl });
    return slovniP(
      id,
      u,
      `Vnitřní úhly trojúhelníku jsou v poměru $${p} : ${q} : ${s}$. Jak velký je ${nejvetsi ? 'největší' : 'nejmenší'} z nich?${vysl % STUPEN ? ' Výsledek zapiš ve stupních a minutách.' : ''}`,
      res,
      odpU(vysl, [{ s: (nejvetsi ? s : p) * (U(360) / dily), zprava: 'Úhly trojúhelníku mají dohromady $180^\\circ$, ne $360^\\circ$.' }, { s: dil, zprava: 'To je jeden díl. Úhel má dílů víc.' }]),
      'Sečti čísla poměru: tolik dílů dá dohromady $180^\\circ$. Spočítej jeden díl.',
      { druh: 'trojuhelnik', body: bodyZUhlu(st(p * dil), st(q * dil)), uhly: ['α', 'β', 'γ'] },
    );
  },
  // štít střechy
  (rr, id, u) => {
    const a = U(rr.cislo(25, 55), rr.dalsi() < 0.3 ? rr.vyber([15, 30, 45]) : 0);
    const res = rovnoramennyPostup(zapis(a), 'zakladna');
    return slovniP(
      id,
      u,
      `Štít chaty má tvar rovnoramenného trojúhelníku. Obě šikmé strany střechy svírají s vodorovným stropem úhel ${textU(a)}. Jaký úhel svírají střešní desky nahoře u hřebene?`,
      res,
      odpU(res.uhel!, [{ s: U(180) - a, zprava: 'Šikmé strany jsou dvě a obě svírají se stropem stejný úhel. Od $180^\\circ$ odečti oba.' }]),
      'Strop je základna, šikmé strany jsou ramena. Úhly při základně jsou shodné.',
      { druh: 'trojuhelnik', body: bodyZUhlu(st(a), st(a)), uhly: [textU(a), textU(a), '?'], shodne: [0, 1] },
    );
  },
  // špejle, obce
  (rr, id, u) => {
    const obce = rr.dalsi() < 0.5;
    let s: number[];
    const ano = rr.dalsi() < 0.5;
    do {
      s = [rr.cislo(3, 20), rr.cislo(3, 20), rr.cislo(3, 30)];
      const [x, y, z] = [...s].sort((p, q) => p - q);
      if ((x + y > z) === ano && x + y !== z) break;
    } while (true);
    const res = nerovnostPostup(String(s[0]), String(s[1]), String(s[2]));
    const text = obce
      ? `Z Horní Lhoty do Dolní Lhoty je vzdušnou čarou ${s[0]} km, z Dolní Lhoty do Zálesí ${s[1]} km. Mapa tvrdí, že ze Zálesí do Horní Lhoty je ${s[2]} km. Obce neleží na jedné přímce. Může to být pravda?`
      : `Tomáš má tři špejle dlouhé ${s[0]} cm, ${s[1]} cm a ${s[2]} cm. Může z nich složit trojúhelník (špejle nelámat)?`;
    return slovniP(id, u, text, res, { typ: 'anoNe', ano: !!res.ano }, 'Platí trojúhelníková nerovnost? Součet dvou kratších vzdáleností musí být větší než nejdelší.');
  },
  // těžiště kartonu
  (rr, id, u) => {
    const t3 = rr.cislo(3, 9) * 3;
    const res = sCm(tezistePostup(String(t3), 'teznice', 'kVrcholu'));
    return slovniP(
      id,
      u,
      `Trojúhelník z kartonu vyvážíš na špičce tužky, když ji podložíš přesně v těžišti. Těžnice z vrcholu $A$ měří ${t3} cm. Jak daleko od vrcholu $A$ musíš tužku podložit?`,
      res,
      odpCm(res.delka!, [[r(t3, 2), 'Těžiště není ve středu těžnice. Dělí ji v poměru $2 : 1$.'], [r(t3 / 3), 'Tohle je vzdálenost těžiště od středu strany. K vrcholu jsou 2 díly.']]),
      'Těžiště dělí těžnici v poměru $2 : 1$, větší díl je u vrcholu.',
      { druh: 'trojuhelnik', body: bodyZUhlu(62, 50, 6), cary: ['teznice'] },
      'cm',
    );
  },
  // Thaletova kružnice
  (rr, id, u) => {
    const c = r(rr.cislo(6, 30), rr.dalsi() < 0.3 ? 2 : 1);
    const res = sCm(thaletPostup(t(c)));
    return slovniP(
      id,
      u,
      `Pravoúhlý trojúhelník má přeponu dlouhou ${t(c)} cm. Jaký poloměr má kružnice, která prochází všemi jeho vrcholy?`,
      res,
      odpCm(res.delka!, [[c, 'Přepona je průměr kružnice opsané. Poloměr je polovina průměru.']]),
      'Kružnice opsaná pravoúhlému trojúhelníku je Thaletova kružnice: přepona je její průměr.',
      { druh: 'trojuhelnik', body: [[0, 0], [6, 0], bodyZUhlu(35, 55, 6)[2]], uhly: [null, null, '90°'], strany: [null, null, `c = ${t(c)} cm`] },
      'cm',
    );
  },
  // logo s vepsanou kružnicí
  (rr, id, u) => {
    const v = rr.cislo(2, 12) * 3;
    const vep = rr.dalsi() < 0.5;
    const res = sCm(rovnostrannyPostup(String(v), vep ? 'vepsana' : 'opsana'));
    return slovniP(
      id,
      u,
      vep
        ? `Logo má tvar rovnostranného trojúhelníku s výškou ${v} cm. Uvnitř je kruh, který se dotýká všech tří stran. Jaký má poloměr?`
        : `Rovnostranný trojúhelník s výškou ${v} cm vystřihneme z kruhového papíru tak, že vrcholy leží na okraji kruhu. Jaký poloměr má kruh?`,
      res,
      odpCm(res.delka!, [[r(v, 2), 'Střed není v polovině výšky. Je v těžišti, které dělí výšku v poměru $2 : 1$.'], [r(vep ? (2 * v) / 3 : v / 3), vep ? 'To je poloměr kružnice opsané (2 díly). Vepsaná kružnice má poloměr 1 díl.' : 'To je poloměr kružnice vepsané (1 díl). Opsaná kružnice má poloměr 2 díly.']]),
      'V rovnostranném trojúhelníku splývají všechny středy v těžišti. Výška má 3 díly.',
      { druh: 'trojuhelnik', body: bodyZUhlu(60, 60, 6), kruznice: [vep ? 'vepsana' : 'opsana'], cary: ['vysky'], jen: 2, shodne: [0, 1, 2] },
      'cm',
    );
  },
  // z vnějšího úhlu vnitřní
  (rr, id, u) => {
    let a: number;
    let vn: number;
    do {
      a = U(rr.cislo(25, 80));
      vn = U(rr.cislo(60, 160), rr.dalsi() < 0.3 ? rr.vyber([20, 30, 40]) : 0);
    } while (vn - a < U(15) || vn >= U(175));
    const b = vn - a;
    const r1 = vypocetPostup(zapis(vn), '-', zapis(a));
    const kroky: Krok[] = [
      { popis: "Vnější úhel u vrcholu $C$ je roven součtu vnitřních úhlů u zbývajících vrcholů: $\\gamma' = \\alpha + \\beta$. Úhel $\\beta$ je proto rozdíl:" },
      ...(vn % STUPEN ? r1.kroky : []),
      { popis: 'Kontrola: vnitřní úhel $\\gamma$ je vedlejší k vnějšímu, všechny tři vnitřní úhly dají $180^\\circ$.', latex: `${texU(a)} + ${texU(b)} + ${texU(U(180) - vn)} = 180^\\circ` },
    ];
    const res = vlastni(kroky, `\\beta = \\gamma' - \\alpha = ${texU(vn)} - ${texU(a)} = ${texU(b)}`, { uhel: b });
    return slovniP(
      id,
      u,
      `Vnější úhel trojúhelníku $ABC$ u vrcholu $C$ měří $${texU(vn)}$ a vnitřní úhel $\\alpha = ${texU(a)}$. Vypočítej vnitřní úhel $\\beta$.`,
      res,
      odpU(b, [{ s: U(180) - vn, zprava: "To je vnitřní úhel $\\gamma$ (vedlejší k vnějšímu úhlu). Hledáš úhel $\\beta$." }, { s: U(180) - a, zprava: 'Od $180^\\circ$ je potřeba odečíst oba vnitřní úhly $\\alpha$ i $\\gamma$.' }]),
      "Vnější úhel $\\gamma'$ je roven součtu $\\alpha + \\beta$.",
      { druh: 'trojuhelnik', body: bodyZUhlu(st(a), st(b)), uhly: [`α = ${textU(a)}`, 'β = ?', null], vnejsi: { vrchol: 2, popisek: `γ' = ${textU(vn)}` } },
    );
  },
  // pravoúhlý trojúhelník: druhý ostrý úhel; a jeden úhel o d větší
  (rr, id, u) => {
    if (rr.dalsi() < 0.5) {
      const a = U(rr.cislo(12, 78), rr.dalsi() < 0.4 ? rr.vyber([10, 15, 25, 30, 45]) : 0);
      const b = U(90) - a;
      const r1 = vypocetPostup('90°', '-', zapis(a));
      const kroky: Krok[] = [{ popis: 'Pravý úhel má $90^\\circ$. Na oba ostré úhly zbývá $180^\\circ - 90^\\circ = 90^\\circ$. Druhý ostrý úhel je proto:' }, ...(a % STUPEN ? r1.kroky : [])];
      const res = vlastni(kroky, `\\beta = 90^\\circ - ${texU(a)} = ${texU(b)}`, { uhel: b });
      return slovniP(
        id,
        u,
        `Žebřík opřený o svislou zeď svírá se zemí úhel ${textU(a)}. Zeď stojí na zemi kolmo. Jaký úhel svírá žebřík se zdí?`,
        res,
        odpU(b, [{ s: U(180) - a, zprava: 'Úhel u země, úhel u zdi a pravý úhel dají dohromady $180^\\circ$. Odečti i pravý úhel.' }]),
        'Zeď, země a žebřík tvoří pravoúhlý trojúhelník. Oba ostré úhly mají dohromady $90^\\circ$.',
        { druh: 'trojuhelnik', body: bodyZUhlu(90, st(b), 4), uhly: ['90°', null, `${textU(a)}`] },
      );
    }
    let d: number;
    let g: number;
    do {
      d = rr.cislo(1, 8) * 5;
      g = rr.cislo(20, 120);
    } while (180 - g - d < 30 || (180 - g - d) % 2);
    const a = U((180 - g - d) / 2);
    const kroky: Krok[] = [
      { popis: `Na úhly $\\alpha$ a $\\beta$ zbývá $180^\\circ - ${g}^\\circ = ${180 - g}^\\circ$. Úhel $\\beta$ je o $${d}^\\circ$ větší. Ten rozdíl nejdřív odečti:`, latex: `${180 - g}^\\circ - ${d}^\\circ = ${180 - g - d}^\\circ` },
      { popis: 'Zbytek se rozdělí na dva stejné díly, to je úhel $\\alpha$:', latex: `${180 - g - d}^\\circ : 2 = ${texU(a)}` },
      { popis: 'Kontrola:', latex: `${texU(a)} + ${texU(a + U(d))} + ${g}^\\circ = 180^\\circ` },
    ];
    const res = vlastni(kroky, `\\alpha = ${texU(a)}`, { uhel: a });
    return slovniP(
      id,
      u,
      `V trojúhelníku $ABC$ je $\\gamma = ${g}^\\circ$ a úhel $\\beta$ je o $${d}^\\circ$ větší než úhel $\\alpha$. Vypočítej úhel $\\alpha$.`,
      res,
      odpU(a, [{ s: a + U(d), zprava: 'To je větší úhel $\\beta$. Hledáš $\\alpha$.' }, { s: U(180 - g) / 2, zprava: 'Úhly $\\alpha$ a $\\beta$ nejsou stejné. Nejdřív odečti rozdíl, pak děl dvěma.' }]),
      'Od $180^\\circ$ odečti $\\gamma$. Ze zbytku odečti rozdíl a výsledek rozděl na dva stejné díly.',
      { druh: 'trojuhelnik', body: bodyZUhlu(st(a), st(a) + d), uhly: ['α = ?', 'β', `γ = ${g}°`] },
    );
  },
];

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['nerovnost', 0.27, nerovnost],
    ['druhStran', 0.23, druhStran],
    ['tretiUhel', 0.27, tretiUhel1],
    ['pojmy', 0.23, pojmy],
  ],
  2: [
    ['druhUhlu', 0.17, druhUhlu],
    ['tretiUhel', 0.17, tretiUhel2],
    ['rovnoramenny', 0.18, rovnoramenny],
    ['vnejsi', 0.16, vnejsi],
    ['tretiStrana', 0.16, tretiStrana],
    ['teziste', 0.16, teziste],
  ],
  3: [
    ['poloha', 0.25, poloha],
    ['tvrzeni', 0.2, tvrzeni],
    ['slovni', 0.55, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `tr${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const POCET_TVRZENI = TVRZENI.length;
/** Pro testy: konkrétní slovní úloha. */
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `tr3-slovni${i}-${seed}`, 3);
