// Generátor příkladů k tématu 2.38 (podobnost, věty o podobnosti trojúhelníků, měřítko). Úrovně
// odpovídají metodické podpoře RVP ZV 2025, MAT-MAT-003-ZV9-007:
//   Na začátku: podobný útvar ve čtvercové síti, které útvary jsou podobné vždycky, poměr
//     podobnosti, odpovídající si strany a vrcholy ze zápisu, strana z poměru k;
//   Na cestě: „Rozpozná dvojice podobných dvojrozměrných útvarů …“: jsou trojúhelníky podobné
//     a podle které věty (uu, sus, sss), zápis podobnosti s přeházenými vrcholy, strana a úhel
//     z podobnosti, obdélníky, měřítko modelu a plánu;
//   Splněno: rozhodnutí včetně věty Ssu a případů, kdy podobnost nejde rozhodnout, obvod a obsah
//     (k a k²), obsah podle plánu, trojúhelník proťatý rovnoběžkou, tvrzení, slovní úlohy (stín,
//     zrcadlo, pyramida, fotka, model, barva, rybník).
// Rozhodnutí a výpočty dělá knihovna podobnost.ts, výsledek se nebere z toho, jak úloha vznikla.

import type { Krok } from './zlomky.ts';
import {
  MOZNOSTI_VERDIKTU_P,
  obdelnikyPostup,
  obrazekObdelniku,
  odpovidajiciPostupP,
  planObsahPostup,
  podobneMnohouhelniky,
  pomerPostup,
  resP,
  rozhodniPostupP,
  texC,
  zmenaPostup,
  type Bod,
  type ObrazekPd,
  type VerdiktP,
  type ZadaniP,
} from './podobnost.ts';
import { PERMUTACE, texTroj, texUh, type Trojice, type UdajeZ } from './shodnost.ts';
import { ABC, DRUHE, jmenoStrany, nahodneStrany, nahodneUhly, odpU, poradiStrany, prenes, volba, vrcholy, vyberTyp, zamichej, zData } from './generator-shodnost.ts';
import { mapaPostup, skutecnostPostup } from './pomer.ts';
import { jednotka } from './jednotky.ts';
import { STUPEN, type RadaUhlu } from './uhly.ts';
import { delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rovnaR, strR, texR, textR, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, RadaOdpovedi, ReseniZobrazeni, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné

type Res = ReseniZobrazeni & { zadaniTex?: string };

const vlastni = (kroky: Krok[], zaverTex: string): Res => ({ kroky, zadaniTex: '', zaverTex });

function priklad(id: string, u: Uroven, res: Res, pokyn: string, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekPd): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex ?? '', zobrazeniTex: '', odpoved, reseni: [{ reseni: res }], obrazekPodobnost: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, res: Res, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekPd, j?: string): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: res.zadaniTex ?? '', odpoved, reseni: [{ reseni: res }], obrazekPodobnost: obrazek, napoveda, jednotka: j };
}

/** Desetinný zápis nejvýš na dvě místa? */
const pekne = (x: R, m = 100n) => (x.c * m) % x.j === 0n;
const C = (x: R) => strR(x).replace('.', ',');
const cislo = (t: string) => prectiCislo(t)!;

const texJ = (j: string) => (/[²³]$/.test(j) ? `\\text{${j.slice(0, -1)}}^${j.endsWith('²') ? 2 : 3}` : `\\text{${j}}`);

/** Odpověď v jednotce; rady jen k chybným hodnotám, které jdou napsat na nejvýš dvě místa. */
function odpV(x: R, j: string, rady: [R, string][] = []): Odpoved {
  const rd: RadaOdpovedi[] = rady.filter(([h]) => h.c > 0n && pekne(h) && !rovnaR(h, x)).map(([h, zprava]) => ({ hodnota: strR(h), zprava }));
  const unik = rd.filter((a, i) => rd.findIndex((b) => b.hodnota === a.hodnota) === i);
  return { typ: 'velicina', hodnota: strR(x), jednotka: j, tex: `${texR(x)}\\ ${texJ(j)}`, rady: unik.length ? unik : undefined };
}

/** Údaje do věty: „$|AB| = 5\ \text{cm}$, $\beta = 50^\circ$“. */
function vetaUdaju(z: UdajeZ, j: string): string {
  const v = vrcholy(z.v) as Trojice<string>;
  return [
    ...Object.entries(z.s ?? {})
      .sort(([a], [b]) => poradiStrany(a, v) - poradiStrany(b, v))
      .map(([k, x]) => `$|${k}| = ${texR(cislo(x!))}\\ \\text{${j}}$`),
    ...Object.entries(z.u ?? {})
      .sort(([a], [b]) => v.indexOf(a) - v.indexOf(b))
      .map(([k, x]) => `$${texUh({ v }, v.indexOf(k))} = ${x}^\\circ$`),
  ].join(', ');
}

const cteni = (v: readonly string[]) => v.join('').replace(/'/g, '′');

/** Poměry podobnosti; trojúhelník se volí tak, aby délky vyšly pěkně. */
const POMERY: R[] = [r(2), r(3), r(3, 2), r(5, 2), r(1, 2), r(4, 3), r(2, 3), r(3, 4), r(5, 4)];
const JEDNODUCHE: R[] = [r(2), r(3), r(4), r(3, 2), r(1, 2), r(5, 2)];

/** Strany prvního trojúhelníku a poměr k tak, aby strany druhého měly nejvýš jedno desetinné místo. */
function strany(rr: Rng, pomery = POMERY): { s: Trojice<R>; k: R; s2: Trojice<R> } {
  for (;;) {
    const k = rr.vyber(pomery);
    const f = k.j === 3n ? 3 : k.j === 4n ? 2 : rr.vyber([1, 1, 2]);
    const s = nahodneStrany(rr).map((x) => r(x * f)) as Trojice<R>;
    const s2 = s.map((x) => kratR(x, k)) as Trojice<R>;
    if (s2.every((x) => pekne(x, 10n)) && s.every((x) => porovnejR(x, r(24)) <= 0)) return { s, k, s2 };
  }
}

type Data = { s: (string | null)[]; u: (string | null)[] };
const prazdno = (): (string | null)[] => [null, null, null];

// ---------------------------------------------------------------------------
// Úroveň 1: podobný útvar ve čtvercové síti

const VZORY: Bod[][] = [
  // obdélníky
  [[0, 0], [3, 0], [3, 2], [0, 2]],
  [[0, 0], [3, 0], [3, 1], [0, 1]],
  [[0, 0], [2, 0], [2, 1], [0, 1]],
  // trojúhelníky
  [[0, 0], [3, 0], [0, 2]],
  [[0, 0], [2, 0], [1, 3]],
  [[0, 0], [3, 0], [1, 2]],
  // písmeno L, lichoběžník, rovnoběžník, domeček
  [[0, 0], [2, 0], [2, 1], [1, 1], [1, 3], [0, 3]],
  [[0, 0], [3, 0], [2, 2], [1, 2]],
  [[0, 0], [2, 0], [3, 2], [1, 2]],
  [[0, 0], [2, 0], [2, 2], [1, 3], [0, 2]],
];

const rozmery = (T: Bod[]): Bod => [Math.max(...T.map((p) => p[0])), Math.max(...T.map((p) => p[1]))];
const natahni = (T: Bod[], kx: number, ky: number): Bod[] => T.map(([x, y]) => [x * kx, y * ky]);
/** Posune vše, co leží na pravém a horním okraji, o jeden dílek (chyba „ke každé straně přičtu 1“). */
const pridej = (T: Bod[]): Bod[] => {
  const [w, h] = rozmery(T);
  return T.map(([x, y]) => [x === w ? x + 1 : x, y === h ? y + 1 : y]);
};
const otoc = (T: Bod[]): Bod[] => {
  const [w] = rozmery(T);
  return T.map(([x, y]) => [y, w - x]);
};

const sit: Gen = (rr, id, u) => {
  const V = rr.vyber(VZORY);
  const [w, h] = rozmery(V);
  const k = rr.vyber([2, 2, 2, ...(w <= 2 && h <= 2 ? [3] : [])]);
  const otocit = rr.dalsi() < 0.4 && w !== h;
  const dobry = otocit ? otoc(natahni(V, k, k)) : natahni(V, k, k);
  const spatne = zamichej(rr, [natahni(V, 2, 1), natahni(V, 1, 2), pridej(V), ...(w <= 2 ? [natahni(V, 3, 2)] : []), ...(h <= 2 ? [natahni(V, 2, 3)] : [])]).filter((T) => !podobneMnohouhelniky(V, T));
  // dva různě široké nebo vysoké útvary, ať se možnosti neopakují
  const [x1, ...zb] = spatne;
  const x2 = zb.find((T) => !podobneMnohouhelniky(T, x1))!;
  const tri = zamichej(rr, [
    { T: dobry, ok: true },
    { T: x1, ok: false },
    { T: x2, ok: false },
  ]);
  const jmena = ['A', 'B', 'C'];
  const spravne = tri.findIndex((x) => x.ok);

  // rozmístění: vzor a první útvar nahoře, další dva dole
  const R4 = [V, ...tri.map((x) => x.T)];
  const rz = R4.map(rozmery);
  const sl0 = Math.max(rz[0][0], rz[2][0]);
  const dolni = Math.max(rz[2][1], rz[3][1]);
  const misto: Bod[] = [
    [1, dolni + 3],
    [sl0 + 3, dolni + 3],
    [1, 1],
    [sl0 + 3, 1],
  ];
  const sirka = sl0 + 3 + Math.max(rz[1][0], rz[3][0]) + 1;
  const vyska = dolni + 3 + Math.max(rz[0][1], rz[1][1]) + 1;
  const utvary = R4.map((T, i) => ({ body: T.map(([x, y]) => [x + misto[i][0], y + misto[i][1]] as Bod), jmeno: i ? jmena[i - 1] : 'vzor', vzor: i === 0 }));

  const kroky: Krok[] = [{ popis: `Vzor je ${w} ${dilky(w)} široký a ${h} ${dilky(h)} vysoký. U podobného útvaru se obě délky násobí stejným číslem.` }];
  tri.forEach((x, i) => {
    let [a, b] = rozmery(x.T);
    const zmena = x.ok && otocit;
    if (zmena) [a, b] = [b, a];
    kroky.push({
      popis: `Útvar ${jmena[i]}${zmena ? ' je otočený na bok, porovnej tedy jeho výšku se šířkou vzoru a jeho šířku s výškou vzoru' : ''}: ${x.ok ? 'poměry jsou stejné.' : 'poměry se liší, útvar je natažený.'}`,
      latex: `\\frac{${a}}{${w}} ${rovno(a, w)},\\quad \\frac{${b}}{${h}} ${rovno(b, h)}`,
    });
  });
  kroky.push({ popis: `Útvar ${jmena[spravne]} má všechny délky ${k}krát větší a stejný tvar.` });
  return priklad(
    id,
    u,
    vlastni(kroky, `\\text{útvar ${jmena[spravne]}}`),
    'Který útvar je podobný vzoru?',
    volba(jmena.map((x) => `útvar ${x}`), `útvar ${jmena[spravne]}`),
    'Spočítej dílky: kolikrát je útvar širší a kolikrát vyšší než vzor? U podobného útvaru vyjde obojí stejně. Útvar může být i otočený.',
    { druh: 'sit', sirka, vyska, utvary },
  );
};
const dilky = (n: number) => (n === 1 ? 'dílek' : n < 5 ? 'dílky' : 'dílků');
const rovno = (a: number, b: number) => (a % b === 0 ? `= ${a / b}` : pekne(r(a, b)) ? `= ${texR(r(a, b))}` : `= ${texC(r(a, b))}`);

// ---------------------------------------------------------------------------
// Úroveň 1: které útvary jsou podobné vždycky

const UTVARY: [string, boolean, string][] = [
  ['čtverce', true, 'Čtverec má všechny úhly pravé a všechny strany stejné. Dva čtverce se liší jen velikostí.'],
  ['kruhy', true, 'Kruh má jediný rozměr, poloměr. Dva kruhy se liší jen velikostí, poměr podobnosti je poměr poloměrů.'],
  ['rovnostranné trojúhelníky', true, 'Všechny mají úhly $60^\\circ$, takže se shodují ve dvou úhlech (věta uu).'],
  ['rovnoramenné pravoúhlé trojúhelníky', true, 'Všechny mají úhly $90^\\circ$, $45^\\circ$ a $45^\\circ$, takže se shodují ve dvou úhlech (věta uu).'],
  ['obdélníky', false, 'Obdélník může být úzký i skoro čtvercový. Úhly má vždycky pravé, ale poměr stran se liší, třeba 1 : 2 a 1 : 5.'],
  ['kosočtverce', false, 'Kosočtverec má všechny strany stejné, ale úhly mohou být různé. Jeden může být hodně zploštělý, jiný skoro čtvercový.'],
  ['rovnoramenné trojúhelníky', false, 'Rovnoramenný trojúhelník může být úzký i široký. Třeba úhly $40^\\circ$, $70^\\circ$, $70^\\circ$ a $100^\\circ$, $40^\\circ$, $40^\\circ$.'],
  ['pravoúhlé trojúhelníky', false, 'Shodují se jen v pravém úhlu, ostatní dva úhly mohou být různé. Třeba $30^\\circ$ a $60^\\circ$, nebo $45^\\circ$ a $45^\\circ$.'],
  ['rovnoběžníky', false, 'Rovnoběžníky mohou mít různé úhly i různý poměr stran.'],
  ['pravidelné šestiúhelníky', true, 'Všechny mají úhly $120^\\circ$ a všechny strany stejné. Liší se jen velikostí.'],
  ['krychle', true, 'Krychle má jediný rozměr, délku hrany. Dvě krychle se liší jen velikostí.'],
  ['kvádry', false, 'Kvádr může být plochý jako deska i dlouhý jako tyč. Poměr hran se liší.'],
];

const utvary: Gen = (rr, id, u) => {
  const [co, ano, proc] = rr.vyber(UTVARY);
  return priklad(
    id,
    u,
    vlastni([{ popis: proc }], ano ? `\\text{Ano, ${co} jsou podobné vždycky.}` : `\\text{Ne, ${co} podobné být nemusí.}`),
    `Jsou každé dva útvary tohoto druhu podobné? Druh útvaru: ${co}.`,
    { typ: 'anoNe', ano },
    'Podobné útvary mají stejný tvar a liší se jen velikostí. Zkus si představit dva útvary toho druhu, které stejný tvar nemají.',
  );
};

// ---------------------------------------------------------------------------
// Úroveň 1: poměr podobnosti, odpovídající prvky, délka z poměru

const pomer: Gen = (rr, id, u) => {
  for (;;) {
    const a = rr.cislo(2, 20);
    const k = rr.vyber([r(2), r(3), r(4), r(5), r(3, 2), r(5, 2), r(1, 2), r(1, 4), r(3, 4), r(1, 5), r(1, 3)]);
    const b = kratR(r(a), k);
    if (b.j !== 1n || b.c < 2n || b.c > 60n) continue;
    const j = rr.vyber(['cm', 'm', 'mm']);
    const res = pomerPostup(String(a), String(b.c), j);
    const co = rr.vyber(['trojúhelník', 'obdélník', 'pětiúhelník']);
    return priklad(
      id,
      u,
      res,
      `První ${co} má stranu $a = ${a}\\ \\text{${j}}$. Druhý je mu podobný a odpovídající strana měří $a' = ${b.c}\\ \\text{${j}}$. Jaký je poměr podobnosti $k$?`,
      { typ: 'hodnota', hodnota: { c: Number(k.c), j: Number(k.j) }, tex: texC(k) },
      'Poměr podobnosti je délka v druhém útvaru dělená odpovídající délkou v prvním: k = a′ : a. U zvětšení vyjde víc než 1, u zmenšení míň než 1.',
    );
  }
};

const odpovidajici: Gen = (rr, id, u) => {
  const v2 = rr.vyber(DRUHE);
  const b = rr.vyber(PERMUTACE.slice(1)).map((k) => v2[k]) as Trojice<string>;
  const zapisT = `${texTroj(ABC)} \\sim \\triangle ${b.join('')}`;
  const i = rr.cislo(0, 2);
  if (rr.dalsi() < 0.6) {
    const st = jmenoStrany(ABC, i);
    const res = odpovidajiciPostupP(['ABC', b.join('')], st);
    const moznosti = [0, 1, 2].map((k) => jmenoStrany(v2, k));
    const o = moznosti.find((m) => vrcholy(m).sort().join() === vrcholy(res.slovo!).sort().join())!;
    return priklad(
      id,
      u,
      { ...res, zaverTex: `\\text{${o}}` },
      `Platí $${zapisT}$. Která strana trojúhelníku ${cteni(v2)} odpovídá straně $${st}$?`,
      volba(moznosti, o),
      `Pořadí vrcholů v zápisu říká, co si odpovídá: první s prvním, druhý s druhým, třetí se třetím. Najdi vrcholy, které odpovídají bodům ${st[0]} a ${st[1]}.`,
    );
  }
  const res = odpovidajiciPostupP(['ABC', b.join('')], ABC[i]);
  return priklad(
    id,
    u,
    res,
    `Platí $${zapisT}$. U kterého vrcholu trojúhelníku ${cteni(v2)} leží úhel stejně velký jako $${texUh({ v: ABC }, i)}$?`,
    volba(v2, res.slovo!),
    `Úhel $${texUh({ v: ABC }, i)}$ leží u vrcholu ${ABC[i]}. Podívej se, kolikátý je vrchol ${ABC[i]} v zápisu, a vezmi vrchol na stejném místě vpravo.`,
  );
};

const delkaK: Gen = (rr, id, u) => {
  const { s, k, s2 } = strany(rr, JEDNODUCHE);
  const j = rr.vyber(['cm', 'cm', 'm']);
  const i = rr.cislo(0, 2);
  const v2 = rr.vyber(DRUHE);
  const hledam = jmenoStrany(v2, i);
  const t1 = zData(ABC, { s: s.map(C), u: prazdno() });
  const z: ZadaniP = { typ: 'dopocitej', zapis: ['ABC', v2.join('')], t1, t2: { v: v2.join('') }, k: C(k), hledam, jednotka: j };
  const { r: res, obrazek } = resP(z);
  return priklad(
    id,
    u,
    res,
    `Platí $${texTroj(ABC)} \\sim \\triangle ${v2.join('')}$ a poměr podobnosti je $k = ${texC(k)}$. V trojúhelníku ABC je ${vetaUdaju(t1, j)}. Jak dlouhá je strana $${hledam}$?`,
    odpV(s2[i], j, [
      [plusR(s[i], k), 'U podobnosti se délky násobí, nepřičítají.'],
      [delR(s[i], k), `Od trojúhelníku ABC k trojúhelníku ${cteni(v2)} se poměrem násobí, ne dělí.`],
      [s[i], 'To je délka v trojúhelníku ABC. V podobném trojúhelníku je potřeba ji vynásobit číslem k.'],
    ]),
    `Najdi stranu trojúhelníku ABC, která odpovídá straně ${cteni([hledam])}, a vynásob ji číslem k.`,
    obrazek,
  );
};

// ---------------------------------------------------------------------------
// Úroveň 2 a 3: jsou trojúhelníky podobné?

type Druh = 'sss' | 'sus' | 'uu' | 'uu2' | 'Ssu' | 'nejsouS' | 'nejsouPlus' | 'nejsouU' | 'nejsouSus' | 'uhel1' | 'strany2' | 'ssu';

const VERDIKT_DRUHU: Record<Druh, VerdiktP> = {
  sss: 'sss',
  sus: 'sus',
  uu: 'uu',
  uu2: 'uu',
  Ssu: 'Ssu',
  nejsouS: 'nejsou podobné',
  nejsouPlus: 'nejsou podobné',
  nejsouU: 'nejsou podobné',
  nejsouSus: 'nejsou podobné',
  uhel1: 'nelze rozhodnout',
  strany2: 'nelze rozhodnout',
  ssu: 'nelze rozhodnout',
};

const nerovnost = (s: R[]) => {
  const m = s.reduce((a, b) => (porovnejR(a, b) >= 0 ? a : b));
  return porovnejR(minusR(plusR(plusR(s[0], s[1]), s[2]), m), m) > 0;
};

/** Údaje obou trojúhelníků ve stejném pořadí (vrchol i ↔ vrchol i), zadané podle druhu úlohy. */
function udaje(rr: Rng, druh: Druh): { z1: Data; z2: Data } {
  const z1: Data = { s: prazdno(), u: prazdno() };
  const z2: Data = { s: prazdno(), u: prazdno() };
  const i0 = rr.cislo(0, 2);
  const [k1, k2] = zamichej(rr, [0, 1, 2].filter((x) => x !== i0));
  for (;;) {
    const { s, s2 } = strany(rr);
    switch (druh) {
      case 'sss':
        return { z1: { ...z1, s: s.map(C) }, z2: { ...z2, s: s2.map(C) } };
      case 'nejsouS': {
        const t = [...s2];
        t[i0] = plusR(t[i0], rr.vyber([r(1), r(2), r(-1)]));
        if (t[i0].c <= 0n || !nerovnost(t)) continue;
        return { z1: { ...z1, s: s.map(C) }, z2: { ...z2, s: t.map(C) } };
      }
      case 'nejsouPlus': {
        const d = r(rr.cislo(2, 5));
        return { z1: { ...z1, s: s.map(C) }, z2: { ...z2, s: s.map((x) => C(plusR(x, d))) } };
      }
      case 'sus':
      case 'nejsouSus':
      case 'strany2': {
        const uh = rr.cislo(7, 22) * 5;
        for (const i of [k1, k2]) {
          z1.s[i] = C(s[i]);
          z2.s[i] = C(s2[i]);
        }
        z1.u[i0] = String(uh);
        if (druh !== 'strany2') z2.u[i0] = String(druh === 'sus' ? uh : uh + rr.vyber([-15, -10, 10, 15]));
        return { z1, z2 };
      }
      case 'uu':
      case 'uu2':
      case 'nejsouU': {
        const uh = nahodneUhly(rr);
        z1.u[k1] = String(uh[k1]);
        z1.u[k2] = String(uh[k2]);
        z2.u[k1] = String(uh[k1]);
        if (druh === 'uu') z2.u[k2] = String(uh[k2]);
        else if (druh === 'uu2') z2.u[i0] = String(uh[i0]);
        else {
          const n = uh[k2] + rr.vyber([-10, -5, 5, 10]);
          if (n <= 15 || n + uh[k1] >= 165 || uh.includes(n)) continue;
          z2.u[k2] = String(n);
        }
        return { z1, z2 };
      }
      case 'uhel1': {
        const uh = rr.cislo(6, 24) * 5;
        z1.u[k1] = z2.u[k1] = String(uh);
        return { z1, z2 };
      }
      case 'Ssu':
      case 'ssu': {
        // strana k1 leží proti úhlu u k1; Ssu: je z obou stran delší
        const uh = rr.cislo(5, 14) * 5;
        const [proti, druha] = [Number(strR(s[k1])), Number(strR(s[i0]))];
        if (proti === druha || (druh === 'Ssu') !== proti > druha) continue;
        if (druh === 'ssu' && !(druha * Math.sin((uh * Math.PI) / 180) < proti * 0.95)) continue;
        for (const i of [k1, i0]) {
          z1.s[i] = C(s[i]);
          z2.s[i] = C(s2[i]);
        }
        z1.u[k1] = z2.u[k1] = String(uh);
        return { z1, z2 };
      }
    }
  }
}

function rozhodni(rr: Rng, id: string, u: Uroven, druhy: [Druh, number][], moznosti: readonly VerdiktP[], napoveda: string): Priklad {
  for (;;) {
    const druh = vyberTyp(rr, druhy);
    const { z1, z2 } = udaje(rr, druh);
    const v2 = rr.vyber(DRUHE);
    const p = rr.vyber(PERMUTACE);
    const j = rr.vyber(['cm', 'cm', 'cm', 'm']);
    const t1 = zData(ABC, z1);
    const t2 = prenes(z2, v2, p);
    const res = rozhodniPostupP(t1, t2, j);
    if (res.verdikt !== VERDIKT_DRUHU[druh]) continue;
    return priklad(id, u, res, `Trojúhelník ABC: ${vetaUdaju(t1, j)}. Trojúhelník ${cteni(v2)}: ${vetaUdaju(t2, j)}. Jsou podobné? Podle které věty?`, volba(moznosti, res.verdikt!), napoveda);
  }
}

const MOZNOSTI_2: VerdiktP[] = ['uu', 'sus', 'sss', 'nejsou podobné'];

const rozhodni2: Gen = (rr, id, u) =>
  rozhodni(
    rr,
    id,
    u,
    [
      ['sss', 0.22],
      ['sus', 0.2],
      ['uu', 0.12],
      ['uu2', 0.16],
      ['nejsouS', 0.08],
      ['nejsouPlus', 0.1],
      ['nejsouU', 0.06],
      ['nejsouSus', 0.06],
    ],
    MOZNOSTI_2,
    'Znáš úhly? Dopočítej třetí a hledej dva stejné (uu). Znáš strany? Seřaď je podle velikosti a vypočítej poměry: tři stejné poměry znamenají sss, dva stejné poměry a stejný úhel mezi stranami sus.',
  );

const rozhodni3: Gen = (rr, id, u) =>
  rozhodni(
    rr,
    id,
    u,
    [
      ['Ssu', 0.24],
      ['ssu', 0.16],
      ['strany2', 0.1],
      ['uhel1', 0.08],
      ['uu2', 0.14],
      ['nejsouSus', 0.12],
      ['nejsouPlus', 0.08],
      ['sus', 0.08],
    ],
    MOZNOSTI_VERDIKTU_P,
    'Nejdřív se podívej, jestli údajů je dost: jedna dvojice úhlů ani dvě dvojice stran samy nestačí. U dvou stran zjisti, kde leží úhel: mezi nimi (sus), nebo proti delší z nich (Ssu). Proti kratší straně to rozhodnout nejde.',
  );

// ---------------------------------------------------------------------------
// Úroveň 2: zápis podobnosti, strana, úhel

const zapis: Gen = (rr, id, u) => {
  for (;;) {
    const { z1, z2 } = udaje(rr, rr.vyber<Druh>(['sss', 'sus', 'uu', 'uu2']));
    const v2 = DRUHE[0];
    const t1 = zData(ABC, z1);
    const t2 = prenes(z2, v2, rr.vyber(PERMUTACE.slice(1)));
    const res = rozhodniPostupP(t1, t2, 'cm');
    if (!res.p) continue;
    const spravne = res.p.map((k) => v2[k]).join('');
    const vse = PERMUTACE.map((q) => q.map((k) => v2[k]).join(''));
    const jine = zamichej(rr, vse.filter((x) => x !== spravne)).slice(0, 3);
    return priklad(
      id,
      u,
      { ...res, zaverTex: `\\text{${spravne}}: ${texTroj(ABC)} \\sim \\triangle ${spravne}` },
      `Trojúhelník ABC: ${vetaUdaju(t1, 'cm')}. Trojúhelník KLM: ${vetaUdaju(t2, 'cm')}. Trojúhelníky jsou podobné. Doplň zápis $${texTroj(ABC)} \\sim \\triangle\\,???$`,
      volba(vse.filter((x) => x === spravne || jine.includes(x)), spravne),
      'Na první místo patří vrchol, který odpovídá bodu A, na druhé ten, který odpovídá B. Odpovídající vrcholy leží u stejných úhlů. Když znáš strany: nejkratší odpovídá nejkratší, nejdelší nejdelší.',
    );
  }
};

const strana: Gen = (rr, id, u) => {
  for (;;) {
    const { s, k, s2 } = strany(rr);
    const v2 = rr.vyber(DRUHE);
    const b = rr.vyber(PERMUTACE).map((q) => v2[q]) as Trojice<string>;
    const [zn, hl] = zamichej(rr, [0, 1, 2]);
    const j = rr.vyber(['cm', 'cm', 'm']);
    const vDruhem = rr.dalsi() < 0.7;
    const nb = [0, 1, 2].map((i) => serad(jmenoStrany(b, i), v2));
    const z: Extract<ZadaniP, { typ: 'dopocitej' }> = vDruhem
      ? { typ: 'dopocitej', zapis: ['ABC', b.join('')], t1: { v: 'ABC', s: { [jmenoStrany(ABC, zn)]: C(s[zn]), [jmenoStrany(ABC, hl)]: C(s[hl]) } }, t2: { v: v2.join(''), s: { [nb[zn]]: C(s2[zn]) } }, hledam: nb[hl], jednotka: j }
      : { typ: 'dopocitej', zapis: ['ABC', b.join('')], t1: { v: 'ABC', s: { [jmenoStrany(ABC, zn)]: C(s[zn]) } }, t2: { v: v2.join(''), s: { [nb[zn]]: C(s2[zn]), [nb[hl]]: C(s2[hl]) } }, hledam: jmenoStrany(ABC, hl), jednotka: j };
    const { r: res, obrazek } = resP(z);
    const x = res.hodnota!;
    const [znama, zvraceny] = vDruhem ? [s[hl], delR(s[hl], k)] : [s2[hl], kratR(s2[hl], k)];
    const rozdil = minusR(s2[zn], s[zn]);
    const plus = vDruhem ? plusR(s[hl], rozdil) : minusR(s2[hl], rozdil);
    return priklad(
      id,
      u,
      res,
      `Platí $${texTroj(ABC)} \\sim \\triangle ${b.join('')}$. V trojúhelníku ABC je ${vetaUdaju(z.t1, j)}, v trojúhelníku ${cteni(v2)} je ${vetaUdaju(z.t2, j)}. Vypočítej $|${z.hledam}|$.`,
      odpV(x, j, [
        [plus, 'Přičítáš rozdíl délek. V podobných trojúhelnících se délky násobí poměrem k.'],
        [zvraceny, vDruhem ? 'Poměrem k se od prvního trojúhelníku ke druhému násobí.' : 'Jdeš od druhého trojúhelníku zpátky k prvnímu, poměrem k se proto dělí.'],
        [znama, `To je odpovídající strana trojúhelníku ${vDruhem ? 'ABC' : cteni(v2)}. Ještě použij poměr podobnosti.`],
      ]),
      'Podle pořadí vrcholů v zápisu najdi dvojici stran, u které znáš obě délky. Z ní vypočítej poměr k. Pak najdi stranu, která odpovídá hledané.',
      obrazek,
    );
  }
};
const serad = (st: string, v: readonly string[]) => {
  const [a, b] = vrcholy(st) as string[];
  return v.indexOf(a) < v.indexOf(b) ? a + b : b + a;
};

const uhel: Gen = (rr, id, u) => {
  const v2 = rr.vyber(DRUHE);
  const b = rr.vyber(PERMUTACE.slice(1)).map((q) => v2[q]) as Trojice<string>;
  const uh = nahodneUhly(rr);
  const k = rr.vyber([r(2), r(3, 2), r(3), r(1, 2)]);
  const tret = rr.cislo(0, 2);
  const zname = [0, 1, 2].filter((x) => x !== tret);
  const hl = rr.dalsi() < 0.65 ? tret : rr.vyber(zname);
  const t1: UdajeZ = { v: 'ABC', u: Object.fromEntries(zname.map((i) => [ABC[i], String(uh[i])])) };
  const { r: res, obrazek } = resP({ typ: 'dopocitej', zapis: ['ABC', b.join('')], t1, t2: { v: v2.join('') }, hledam: b[hl] });
  const nasob = kratR(r(uh[hl]), k);
  const rady: RadaUhlu[] = [
    ...(nasob.j === 1n ? [{ s: Number(nasob.c) * STUPEN, zprava: 'Úhly se u podobnosti nenásobí. Zvětšují se jen délky, úhly zůstávají stejné.' }] : []),
    ...[0, 1, 2].filter((i) => i !== hl).map((i) => ({ s: uh[i] * STUPEN, zprava: `To je úhel u vrcholu ${cteni([b[i]])}. Řiď se pořadím vrcholů v zápisu.` })),
  ];
  return priklad(
    id,
    u,
    res,
    `Platí $${texTroj(ABC)} \\sim \\triangle ${b.join('')}$ s poměrem podobnosti $k = ${texC(k)}$. V trojúhelníku ABC je ${vetaUdaju(t1, 'cm')}. Jak velký je úhel $${texUh({ v: v2 }, v2.indexOf(b[hl]))}$ u vrcholu ${cteni([b[hl]])}?`,
    odpU(res.uhel!, rady),
    'Odpovídající úhly podobných trojúhelníků jsou stejně velké, poměr k na ně nemá vliv. Zjisti, který vrchol trojúhelníku ABC odpovídá zadanému vrcholu.',
    obrazek,
  );
};

// ---------------------------------------------------------------------------
// Úroveň 2: obdélníky a měřítko

const obdelniky: Gen = (rr, id, u) => {
  for (;;) {
    const [a, b] = [rr.cislo(4, 15), rr.cislo(6, 24)];
    if (b <= a || b > 2.6 * a) continue;
    const k = rr.vyber([r(2), r(3), r(3, 2), r(5, 2), r(1, 2)]);
    const druh = rr.vyber(['ano', 'ano', 'plus', 'jedna']);
    const d = rr.cislo(2, 6);
    const o2: [R, R] = druh === 'plus' ? [r(a + d), r(b + d)] : [kratR(r(a), k), kratR(r(b), k)];
    if (druh === 'jedna') o2[1] = plusR(o2[1], r(rr.vyber([-2, -1, 1, 2])));
    if (o2.some((x) => x.c <= 0n || !pekne(x, 10n)) || porovnejR(o2[0], o2[1]) >= 0) continue;
    const co = rr.vyber<[string, string]>([
      ['První fotka má rozměry', 'druhá'],
      ['První obdélník má strany', 'druhý'],
      ['První rámeček má rozměry', 'druhý'],
    ]);
    const naopak = rr.dalsi() < 0.3;
    const [x, y] = naopak ? [o2[1], o2[0]] : o2;
    const o1: [string, string] = [String(a), String(b)];
    const res = obdelnikyPostup(o1, [C(x), C(y)]);
    return priklad(
      id,
      u,
      res,
      `${co[0]} ${a} cm a ${b} cm, ${co[1]} ${textR(x)} cm a ${textR(y)} cm. Mají stejný tvar, tedy jsou podobné?`,
      { typ: 'anoNe', ano: res.ano! },
      'Vyděl kratší stranu druhého obdélníku kratší stranou prvního a totéž udělej s delšími. Když vyjde stejné číslo, jsou podobné.',
      obrazekObdelniku(o1, [C(o2[0]), C(o2[1])]),
    );
  }
};

/** [předmět v 1. pádě s mírou, sloveso, míra ve skutečnosti (m), měřítka] */
const MODELY: { co: string; model: string; m: [number, number]; n: number[] }[] = [
  { co: 'Auto je dlouhé', model: 'model auta', m: [36, 50], n: [18, 24, 43, 72] },
  { co: 'Letadlo je dlouhé', model: 'model letadla', m: [100, 400], n: [48, 72, 144] },
  { co: 'Loď je dlouhá', model: 'model lodi', m: [150, 600], n: [75, 100, 200] },
  { co: 'Lokomotiva je dlouhá', model: 'model lokomotivy', m: [100, 180], n: [87, 120, 160] },
];

const meritko: Gen = (rr, id, u) => {
  if (rr.dalsi() < 0.5) {
    for (;;) {
      const o = rr.vyber(MODELY);
      const x = r(rr.cislo(...o.m), 10);
      const n = rr.vyber(o.n);
      const v = delR(kratR(x, r(100)), r(n));
      if (!pekne(v, 10n) || porovnejR(v, r(5)) < 0) continue;
      const res = mapaPostup({ x, j: jednotka('m') }, [r(1), r(n)], jednotka('cm'), 'na modelu');
      return priklad(
        id,
        u,
        res,
        `${o.co} ${textR(x)} m. Jak dlouhý je ${o.model} v měřítku $1 : ${n}$?`,
        odpV(v, 'cm', [
          [kratR(x, r(n)), 'Model je menší než skutečnost, číslem z měřítka se dělí.'],
          [delR(x, r(n)), 'To je délka modelu v metrech. Převeď ji na centimetry.'],
        ]),
        `Měřítko 1 : ${n} je podobnost s poměrem k = 1/${n}. Skutečná délka je ${n}krát větší než délka modelu. Převeď ji na centimetry a vyděl.`,
      );
    }
  }
  for (;;) {
    const n = rr.vyber([50, 100, 200, 500]);
    const x = r(rr.cislo(12, 90), 10);
    const v = delR(kratR(x, r(n)), r(100));
    if (!pekne(v)) continue;
    const res = skutecnostPostup({ x, j: jednotka('cm') }, [r(1), r(n)], jednotka('m'), 'na plánu');
    const co = rr.vyber(['Chodba', 'Zahrada', 'Stěna', 'Terasa']);
    return priklad(
      id,
      u,
      res,
      `${co} měří na plánu v měřítku $1 : ${n}$ na délku ${textR(x)} cm. Kolik metrů měří ve skutečnosti?`,
      odpV(v, 'm', [
        [kratR(x, r(n)), 'To je délka v centimetrech. Převeď ji na metry.'],
        [delR(x, r(n)), 'Skutečnost je větší než plán, délku je potřeba měřítkem násobit.'],
      ]),
      `V měřítku 1 : ${n} je skutečnost ${n}krát větší než plán. Vynásob a převeď centimetry na metry.`,
    );
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: obvod a obsah

const obsah: Gen = (rr, id, u) => {
  const druh = vyberTyp(rr, [['obsah', 0.4], ['obvod', 0.2], ['zpet', 0.15], ['k', 0.25]] as ['obsah' | 'obvod' | 'zpet' | 'k', number][]);
  for (;;) {
    const k = rr.vyber([r(2), r(3), r(4), r(3, 2), r(5, 2), r(1, 2)]);
    const co = rr.vyber(['trojúhelník', 'obdélník', 'pětiúhelník']);
    const kt = texC(k);
    if (druh === 'obvod') {
      const o = r(rr.cislo(8, 40));
      const v = kratR(o, k);
      if (!pekne(v, 10n)) continue;
      return priklad(
        id,
        u,
        zmenaPostup({ co: 'obvod', k: C(k), x1: C(o) }),
        `První ${co} má obvod ${textR(o)} cm. Druhý je mu podobný s poměrem $k = ${kt}$. Jaký má obvod?`,
        odpV(v, 'cm', [[kratR(o, kratR(k, k)), 'Číslem k² se násobí obsah. Obvod je délka, násobí se jen číslem k.'], [plusR(o, k), 'Délky se u podobnosti násobí, nepřičítají.']]),
        'Obvod je součet délek a každá délka se násobí číslem k.',
      );
    }
    const k2 = kratR(k, k);
    const S = kratR(r(rr.cislo(2, 20)), r(k.j === 2n ? 4 : 1));
    const S2 = kratR(S, k2);
    if (!pekne(S2, 1n) || S2.c > 200n) continue;
    if (druh === 'k')
      return priklad(
        id,
        u,
        zmenaPostup({ co: 'obsah', x1: C(S), x2: C(S2) }),
        `První ${co} má obsah $${texR(S)}\\ \\text{cm}^2$, druhý je mu podobný a má obsah $${texR(S2)}\\ \\text{cm}^2$. Jaký je poměr podobnosti $k$?`,
        { typ: 'hodnota', hodnota: { c: Number(k.c), j: Number(k.j) }, tex: kt },
        'Podíl obsahů je k². Hledej číslo, které vynásobené samo sebou dá tento podíl.',
      );
    const zpet = druh === 'zpet';
    const [zn, hl] = zpet ? [S2, S] : [S, S2];
    return priklad(
      id,
      u,
      zmenaPostup({ co: 'obsah', k: C(k), ...(zpet ? { x2: C(S2) } : { x1: C(S) }) }),
      zpet
        ? `Druhý ${co} vznikl podobností s poměrem $k = ${kt}$ a má obsah $${texR(S2)}\\ \\text{cm}^2$. Jaký obsah má první, původní ${co}?`
        : `První ${co} má obsah $${texR(S)}\\ \\text{cm}^2$. Druhý je mu podobný s poměrem $k = ${kt}$. Jaký má obsah?`,
      odpV(hl, 'cm²', [
        [zpet ? delR(zn, k) : kratR(zn, k), 'Číslem k se násobí délky. Obsah se násobí číslem k², protože se zvětší délka i šířka.'],
        [zpet ? kratR(zn, k2) : delR(zn, k2), zpet ? 'Jdeš od druhého útvaru zpátky k prvnímu, proto se dělí.' : 'Od prvního útvaru ke druhému se násobí, ne dělí.'],
      ]),
      'Obsah se násobí číslem k², tedy k · k.',
    );
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: rovnoběžka v trojúhelníku, dva trojúhelníky se společným vrcholem

const rovnobezka: Gen = (rr, id, u) => {
  for (;;) {
    const tvar = rr.vyber(['v', 'v', 'x'] as const);
    const k = rr.vyber(tvar === 'v' ? [r(3, 2), r(2), r(5, 2), r(3)] : [r(3, 2), r(2), r(5, 2), r(3), r(1, 2), r(3, 4)]);
    const sc = r(rr.cislo(2, 12));
    const cd = r(rr.cislo(3, 12));
    const [sa, ab] = [kratR(sc, k), kratR(cd, k)];
    if (!pekne(sa, 1n) || !pekne(ab, 10n) || rovnaR(sc, cd)) continue;
    const ca = minusR(sa, sc);
    const hledamAB = tvar === 'v' ? rr.dalsi() < 0.75 : rr.dalsi() < 0.6;
    const sCA = tvar === 'v' && rr.dalsi() < 0.7;
    const z: ZadaniP = { typ: 'rovnobezka', tvar, sc: C(sc), ...(sCA ? { ca: C(ca) } : { sa: C(sa) }), ...(hledamAB ? { cd: C(cd) } : { ab: C(ab) }) };
    const { r: res, obrazek } = resP(z);
    const kca = delR(ca, sc);
    const rady: [R, string][] = [];
    if (sCA) rady.push([hledamAB ? kratR(cd, kca) : delR(ab, kca), 'Straně SC odpovídá celá strana SA, ne jen úsek CA. Vypočítej |SA| = |SC| + |CA|.']);
    rady.push([hledamAB ? plusR(cd, ca) : minusR(ab, ca), 'Přičítáš rozdíl délek. Odpovídající strany se násobí poměrem.']);
    rady.push([hledamAB ? delR(cd, k) : kratR(ab, k), 'Porovnej, který trojúhelník je větší. Výsledek má být podle toho delší, nebo kratší.']);
    const cm = (x: R) => `${texR(x)}\\ \\text{cm}`;
    const da = [`$|SC| = ${cm(sc)}$`, sCA ? `$|CA| = ${cm(ca)}$` : `$|SA| = ${cm(sa)}$`, hledamAB ? `$|CD| = ${cm(cd)}$` : `$|AB| = ${cm(ab)}$`].join(', ');
    return priklad(
      id,
      u,
      res,
      `${tvar === 'v' ? 'Bod $C$ leží na straně $SA$ trojúhelníku $SAB$, bod $D$ na straně $SB$' : 'Úsečky $AC$ a $BD$ se protínají v bodě $S$'} a platí $CD \\parallel AB$. Víš, že ${da}. Vypočítej $|${hledamAB ? 'AB' : 'CD'}|$.`,
      odpV(res.hodnota!, 'cm', rady),
      tvar === 'v' ? 'Malý trojúhelník SCD a celý trojúhelník SAB jsou podobné podle věty uu. Straně SC odpovídá celá strana SA.' : 'Trojúhelníky SCD a SAB mají vrcholové úhly u S a střídavé úhly u rovnoběžek. Podle věty uu jsou podobné, straně SC odpovídá SA.',
      obrazek,
    );
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: tvrzení

export const TVRZENI_P: [string, boolean, string][] = [
  ['Každé dva shodné trojúhelníky jsou také podobné.', true, 'Shodnost je podobnost s poměrem $k = 1$: všechny odpovídající strany jsou stejně dlouhé.'],
  ['Každé dva podobné trojúhelníky jsou také shodné.', false, 'Podobné trojúhelníky mají stejný tvar, ale mohou být různě velké. Shodné jsou jen pro $k = 1$.'],
  ['Když se dva trojúhelníky shodují ve dvou úhlech, jsou podobné.', true, 'To je věta uu. Třetí úhel se dopočítá do $180^\\circ$, a tak je také stejný.'],
  ['Když trojúhelník zvětšíš s poměrem $k = 2$, zvětší se dvakrát i jeho úhly.', false, 'Úhly se u podobnosti nemění. Násobí se jen délky. Dvojnásobné úhly by daly součet $360^\\circ$, a to v trojúhelníku nejde.'],
  ['Když každou stranu trojúhelníku prodloužíš o 2 cm, dostaneš vždy podobný trojúhelník.', false, 'Třeba ze stran 3, 4, 5 cm vznikne 5, 6, 7 cm. Poměry $\\frac{5}{3}$ a $\\frac{6}{4} = 1{,}5$ jsou různé.'],
  ['Když každou stranu trojúhelníku zdvojnásobíš, dostaneš podobný trojúhelník.', true, 'Všechny tři poměry odpovídajících si stran jsou 2, podle věty sss je trojúhelník podobný.'],
  ['Když čtverci zdvojnásobíš stranu, zvětší se jeho obsah dvakrát.', false, 'Obsah se násobí číslem $k^2 = 2^2 = 4$, zvětší se čtyřikrát.'],
  ['Když čtverci zdvojnásobíš stranu, zvětší se jeho obvod dvakrát.', true, 'Obvod je součet délek, násobí se číslem $k = 2$.'],
  ['Každé dva rovnostranné trojúhelníky jsou podobné.', true, 'Mají všechny úhly $60^\\circ$, takže se shodují ve dvou úhlech (věta uu).'],
  ['Každé dva obdélníky jsou podobné, protože mají všechny úhly pravé.', false, 'U čtyřúhelníků stejné úhly nestačí. Musí být stejný i poměr stran.'],
  ['Dva pravoúhlé trojúhelníky, které mají stejný jeden ostrý úhel, jsou podobné.', true, 'Shodují se v pravém a v ostrém úhlu, tedy ve dvou úhlech (věta uu).'],
  ['Když $\\triangle ABC \\sim \\triangle KLM$, pak $|AB| = |KL|$.', false, 'Odpovídající strany podobných trojúhelníků mají stejný poměr, ne stejnou délku. Stejně dlouhé jsou jen pro $k = 1$.'],
  ['Když $\\triangle ABC \\sim \\triangle KLM$, pak $\\gamma = \\mu$.', true, 'Vrchol C odpovídá vrcholu M a odpovídající úhly podobných trojúhelníků jsou stejně velké.'],
  ['Když má podobnost poměr $k = 0{,}5$, je druhý útvar menší než první.', true, 'Každá délka se násobí číslem 0,5, je tedy poloviční. Pro $k$ menší než 1 jde o zmenšení.'],
  ['Na plánu v měřítku 1 : 100 je obsah místnosti 100krát menší než ve skutečnosti.', false, 'Stokrát menší jsou délky. Obsah je menší $100 \\cdot 100 = 10\\,000$krát.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [t, ano, proc] = rr.vyber(TVRZENI_P);
  return priklad(id, u, vlastni([{ popis: proc }], ano ? '\\text{Ano, platí.}' : '\\text{Ne, neplatí.}'), `Platí tohle tvrzení? ${t}`, { typ: 'anoNe', ano }, 'Podobné útvary mají stejné úhly a odpovídající délky v jednom poměru k. Obvod se násobí číslem k, obsah číslem k².');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const bezZadani = (res: Res): Res => ({ ...res, zadaniTex: '' });

const SLOVNI: Gen[] = [
  // stín stromu, stožáru, komína
  (rr, id, u) => {
    for (;;) {
      const o = rr.vyber<{ kdo: string; b1: string; b2: string; rozsah: [number, number] }>([
        { kdo: 'Strom vrhá', b1: 'strom', b2: 'stromu', rozsah: [6, 25] },
        { kdo: 'Stožár vrhá', b1: 'stožár', b2: 'stožáru', rozsah: [6, 20] },
        { kdo: 'Komín vrhá', b1: 'komín', b2: 'komínu', rozsah: [15, 60] },
      ]);
      const vA = r(rr.vyber([10, 15, 16, 18, 20]), 10);
      const sA = r(rr.vyber([8, 10, 12, 15, 20, 24, 25, 30]), 10);
      const sB = r(rr.cislo(8, 60));
      const h = delR(kratR(vA, sB), sA);
      if (!pekne(h, 10n) || !pekne(delR(sB, sA), 10n) || porovnejR(h, r(o.rozsah[0])) < 0 || porovnejR(h, r(o.rozsah[1])) > 0) continue;
      const { r: res, obrazek } = resP({ typ: 'vyska', druh: 'stin', vA: C(vA), sA: C(sA), sB: C(sB), jmena: [['tyč', 'tyče'], [o.b1, o.b2]] });
      return slovniP(
        id,
        u,
        `Svislá tyč vysoká ${textR(vA)} m vrhá stín dlouhý ${textR(sA)} m. ${o.kdo} ve stejnou chvíli stín dlouhý ${textR(sB)} m. Jak je ${o.b1} vysoký?`,
        res,
        odpV(h, 'm', [
          [plusR(vA, minusR(sB, sA)), 'Rozdíl stínů nepřičítej. Výšky i stíny mají stejný poměr, počítej, kolikrát je stín delší.'],
          [delR(kratR(sB, sA), vA), 'Poměr je obráceně. Kolikrát je delší stín, tolikrát je větší i výška.'],
        ]),
        'Slunce svítí na oba předměty pod stejným úhlem, trojúhelníky jsou podobné. Kolikrát je delší stín, tolikrát je větší výška.',
        obrazek,
        'm',
      );
    }
  },
  // zrcadlo na zemi
  (rr, id, u) => {
    for (;;) {
      const vA = r(rr.vyber([15, 16, 14]), 10);
      const sA = r(rr.vyber([10, 12, 15, 20, 25]), 10);
      const sB = r(rr.cislo(6, 24));
      const h = delR(kratR(vA, sB), sA);
      if (!pekne(h, 10n) || !pekne(delR(sB, sA), 10n) || porovnejR(h, r(5)) < 0 || porovnejR(h, r(25)) > 0) continue;
      const { r: res, obrazek } = resP({ typ: 'vyska', druh: 'zrcadlo', vA: C(vA), sA: C(sA), sB: C(sB), jmena: [['oči', 'očí'], ['strom', 'stromu']] });
      return slovniP(
        id,
        u,
        `Na zem mezi sebe a strom položíš zrcátko. Couváš, dokud v něm neuvidíš špičku stromu. Stojíš ${textR(sA)} m od zrcátka a oči máš ve výšce ${textR(vA)} m. Zrcátko leží ${textR(sB)} m od stromu. Jak je strom vysoký?`,
        res,
        odpV(h, 'm', [
          [plusR(vA, minusR(sB, sA)), 'Vzdálenosti neodčítej. Trojúhelníky jsou podobné, počítej, kolikrát je strom dál od zrcátka než ty.'],
          [delR(kratR(sB, sA), vA), 'Poměr je obráceně. Kolikrát je strom dál od zrcátka než ty, tolikrát je vyšší než výška tvých očí.'],
        ]),
        'Světlo se od zrcadla odráží pod stejným úhlem, pod jakým dopadá. Kolikrát je strom dál od zrcátka než ty, tolikrát je vyšší než výška tvých očí.',
        obrazek,
        'm',
      );
    }
  },
  // Thalés a pyramida
  (rr, id, u) => {
    const s = rr.vyber([r(3, 2), r(2), r(5, 2), r(5, 4)]);
    const S = kratR(r(146), s);
    const { r: res, obrazek } = resP({ typ: 'vyska', druh: 'stin', vA: '1', sA: C(s), sB: C(S), jmena: [['hůl', 'hole'], ['pyramida', 'pyramidy']] });
    return slovniP(
      id,
      u,
      `Podle pověsti změřil Thalés výšku pyramidy z jejího stínu. Představ si, že zapíchl svisle hůl, která ze země vyčnívala 1 m a vrhala stín ${textR(s)} m. Stín pyramidy měřený od středu její podstavy byl dlouhý ${textR(S)} m. Jak vysoká byla pyramida?`,
      res,
      odpV(r(146), 'm', [
        [minusR(S, minusR(s, r(1))), 'Rozdíl délek nepoužívej. Výšky i stíny mají stejný poměr.'],
        [kratR(S, s), 'Poměr je obráceně. Stín hole je delší než hůl, i stín pyramidy bude delší než její výška.'],
      ]),
      'Kolikrát je stín pyramidy delší než stín hole? Tolikrát je pyramida vyšší než hůl.',
      obrazek,
      'm',
    );
  },
  // zvětšení fotky
  (rr, id, u) => {
    for (;;) {
      const [a, b] = rr.vyber<[number, number]>([[10, 15], [9, 13], [13, 18], [10, 16], [6, 9]]);
      const k = rr.vyber([r(2), r(3), r(4), r(5), r(5, 2), r(3, 2)]);
      const [A, B] = [kratR(r(a), k), kratR(r(b), k)];
      if (!pekne(A, 10n) || !pekne(B, 10n)) continue;
      const kroky: Krok[] = [
        { popis: 'Zvětšená fotka je podobná původní, jinak by byl obrázek zdeformovaný. Poměr podobnosti vypočítej z kratších stran:', latex: `k = \\frac{${texR(A)}}{${a}} = ${texR(k)}` },
        { popis: 'Stejným číslem vynásob delší stranu.' },
      ];
      return slovniP(
        id,
        u,
        `Fotka má rozměry ${a} cm a ${b} cm. Chceš ji zvětšit na plakát tak, aby kratší strana měřila ${textR(A)} cm. Jak dlouhá bude delší strana, když se obrázek nesmí zdeformovat?`,
        vlastni(kroky, `${texR(k)} \\cdot ${b} = ${texR(B)}\\ \\text{cm}`),
        odpV(B, 'cm', [[plusR(r(b), minusR(A, r(a))), 'Kdybys k oběma stranám přičetl/a stejnou délku, obrázek by změnil tvar. Délky se násobí stejným číslem.']]),
        'Kolikrát se zvětšila kratší strana? Tolikrát se musí zvětšit i delší.',
        obrazekObdelniku([String(b), String(a)], ['?', C(A)]),
        'cm',
      );
    }
  },
  // model v měřítku
  (rr, id, u) => {
    for (;;) {
      const n = rr.vyber([24, 48, 72, 75, 100, 144]);
      const v = r(rr.cislo(12, 60));
      const x = delR(kratR(v, r(n)), r(100));
      if (!pekne(x, 10n) || porovnejR(x, r(4)) < 0) continue;
      const co = porovnejR(x, r(6)) < 0 ? 'auta' : porovnejR(x, r(12)) < 0 ? 'autobusu' : porovnejR(x, r(40)) < 0 ? 'letadla' : 'lodi';
      const res = skutecnostPostup({ x: v, j: jednotka('cm') }, [r(1), r(n)], jednotka('m'), 'na modelu');
      return slovniP(
        id,
        u,
        `Stavebnice obsahuje model ${co} v měřítku $1 : ${n}$. Hotový model je dlouhý ${textR(v)} cm. Kolik metrů měří ${co === 'lodi' ? 'skutečná loď' : `skutečn${co === 'autobusu' ? 'ý autobus' : `é ${co === 'auta' ? 'auto' : 'letadlo'}`}`}?`,
        bezZadani(res),
        odpV(x, 'm', [[kratR(v, r(n)), 'To je délka v centimetrech. Převeď ji na metry.']]),
        `Ve skutečnosti je všechno ${n}krát delší než na modelu. Výsledek v centimetrech převeď na metry.`,
        undefined,
        'm',
      );
    }
  },
  // obsah podle plánu
  (rr, id, u) => {
    for (;;) {
      const n = rr.vyber([50, 100, 200, 500]);
      const S = r(rr.cislo(2, 60));
      const v = delR(kratR(S, r(n * n)), r(10000));
      if (!pekne(v, 1n) || porovnejR(v, r(6)) < 0 || porovnejR(v, r(900)) > 0) continue;
      const co = n < 200 ? 'Místnost' : 'Zahrada';
      return slovniP(
        id,
        u,
        `${co} má na plánu v měřítku $1 : ${n}$ obsah $${texR(S)}\\ \\text{cm}^2$. Jaký obsah má ve skutečnosti?`,
        bezZadani(planObsahPostup(String(n), C(S))),
        odpV(v, 'm²', [
          [delR(kratR(S, r(n)), r(100)), `Takhle se přepočítávají délky. Obsah se násobí číslem ${n} dvakrát, protože se zvětší délka i šířka.`],
          [delR(kratR(S, r(n)), r(10000)), `Číslem ${n} se násobí délky. Obsah se násobí číslem ${n} dvakrát.`],
          [delR(kratR(S, r(n * n)), r(100)), 'Pozor na převod: 1 m² je 10 000 cm², ne 100 cm².'],
        ]),
        `Čtvereček 1 cm × 1 cm na plánu je ve skutečnosti čtverec ${n} cm × ${n} cm. Vypočítej jeho obsah v metrech čtverečních.`,
        undefined,
        'm²',
      );
    }
  },
  // barva na větší plakát
  (rr, id, u) => {
    const k = rr.vyber([2, 3, 4]);
    const m = rr.vyber([20, 30, 40, 50, 60, 80]);
    const v = m * k * k;
    const kroky: Krok[] = [
      { popis: `Každý rozměr se násobí číslem $k = ${k}$. Spotřeba barvy závisí na obsahu, a ten se násobí číslem $k^2$:`, latex: `k^2 = ${k}^2 = ${k * k}` },
      { popis: `Barvy je potřeba ${k * k}krát víc.` },
    ];
    return slovniP(
      id,
      u,
      `Na vybarvení loga na tričku je potřeba ${m} ml barvy. Na plakátu má mít stejné logo všechny rozměry ${k}krát větší. Kolik mililitrů barvy bude potřeba, když bude vrstva stejně silná?`,
      vlastni(kroky, `${k * k} \\cdot ${m} = ${texR(r(v))}\\ \\text{ml}`),
      odpV(r(v), 'ml', [[r(m * k), `Číslem ${k} se násobí délky. Barva pokrývá plochu a obsah se násobí číslem k².`]]),
      'Spotřeba barvy závisí na obsahu. Jak se změní obsah, když se každá délka vynásobí číslem k?',
      undefined,
      'ml',
    );
  },
  // rybník: zmenšený trojúhelník na louce
  (rr, id, u) => {
    for (;;) {
      const k = rr.vyber([4, 5, 10]);
      const [sc, sd] = [rr.cislo(6, 15), rr.cislo(6, 15)];
      const cd = r(rr.cislo(12, 40), 2);
      const ab = kratR(cd, r(k));
      if (sc === sd || Number(strR(cd)) >= sc + sd - 1 || Number(strR(cd)) <= Math.abs(sc - sd) + 1) continue;
      const kroky: Krok[] = [
        { popis: 'Úhly $ASB$ a $CSD$ jsou vrcholové, tedy stejné. Porovnej strany, které je svírají:', latex: `\\begin{array}{l} \\frac{|SA|}{|SC|} = \\frac{${sc * k}}{${sc}} = ${k} \\\\[6pt] \\frac{|SB|}{|SD|} = \\frac{${sd * k}}{${sd}} = ${k} \\end{array}` },
        { popis: `Poměry jsou stejné. Podle věty sus jsou trojúhelníky podobné s poměrem $k = ${k}$:`, latex: '\\triangle SCD \\sim \\triangle SAB' },
        { popis: 'Vzdálenosti $AB$ odpovídá úsečka $CD$.' },
      ];
      return slovniP(
        id,
        u,
        `Body $A$ a $B$ leží na opačných březích rybníka. Z bodu $S$ na louce je k bodu $A$ ${sc * k} m a k bodu $B$ ${sd * k} m. Úsečku $AS$ prodloužíš za $S$ o ${sc} m do bodu $C$ a úsečku $BS$ o ${sd} m do bodu $D$. Na louce naměříš $|CD| = ${texR(cd)}\\ \\text{m}$. Jak daleko je z $A$ do $B$?`,
        vlastni(kroky, `|AB| = ${k} \\cdot ${texR(cd)} = ${texR(ab)}\\ \\text{m}`),
        odpV(ab, 'm', [[cd, 'To je délka na louce. Vzdálenost přes rybník je tolikrát větší, kolikrát je SA delší než SC.'], [r((sc + sd) * k), 'Vzdálenost přes rybník není součet. Najdi dva podobné trojúhelníky.']]),
        'Kolikrát je |SA| větší než |SC| a |SB| větší než |SD|? Úhly u bodu S jsou vrcholové. Která věta z toho plyne?',
        undefined,
        'm',
      );
    }
  },
];

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['sit', 0.26, sit],
    ['utvary', 0.16, utvary],
    ['pomer', 0.2, pomer],
    ['odpovidajici', 0.18, odpovidajici],
    ['delka', 0.2, delkaK],
  ],
  2: [
    ['rozhodni', 0.28, rozhodni2],
    ['strana', 0.2, strana],
    ['uhel', 0.13, uhel],
    ['zapis', 0.13, zapis],
    ['obdelniky', 0.12, obdelniky],
    ['meritko', 0.14, meritko],
  ],
  3: [
    ['rozhodni', 0.2, rozhodni3],
    ['obsah', 0.18, obsah],
    ['rovnobezka', 0.18, rovnobezka],
    ['tvrzeni', 0.12, tvrzeni],
    ['slovni', 0.32, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `pd${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `pd3-slovni${i}-${seed}`, 3);
