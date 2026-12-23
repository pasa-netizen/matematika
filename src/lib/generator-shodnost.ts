// Generátor příkladů k tématu 2.32 (shodnost trojúhelníků). Úrovně odpovídají metodické podpoře
// RVP ZV 2025, MAT-MAT-003-ZV9-007:
//   Na začátku: zápis shodnosti (odpovídající strana a vrchol, dopočítání strany ze zápisu),
//     věta podle značek na obrázku (čárky u shodných stran, oblouky u shodných úhlů);
//   Na cestě: „Rozpozná dvojice shodných dvojrozměrných útvarů …“: jsou trojúhelníky shodné
//     a podle které věty (sss, sus, usu), zápis shodnosti s přeházenými vrcholy, úhel a obvod
//     ze shodnosti (třetí úhel ze součtu 180°);
//   Splněno: „Používá definující vlastnosti dvourozměrných útvarů …“: rozhodnutí včetně věty Ssu
//     a případů, kdy shodnost nejde rozhodnout (tři úhly, úhel proti kratší straně), chybějící
//     údaj k větě, podle které věty jsou shodné trojúhelníky v rovnoběžníku, obdélníku,
//     rovnoramenném trojúhelníku…, pravdivá tvrzení, slovní úlohy (řeka, rybník, drak, pozemek).
// Rozhodnutí a postupy počítá knihovna shodnost.ts (výsledek se nikdy nebere z toho, jak byla
// úloha vytvořena), obrázky jsou ze souřadnic.

import type { Krok } from './zlomky.ts';
import {
  bodyZeStran,
  dopocitejPostup,
  MOZNOSTI_VERDIKTU,
  odpovidajiciPostup,
  PERMUTACE,
  premisti,
  rozhodniPostup,
  texTroj,
  texUh,
  type Bod,
  type ObrazekS,
  type ReseniS,
  type TrojObr,
  type Trojice,
  type UdajeZ,
  type Verdikt,
} from './shodnost.ts';
import { STUPEN, texU } from './uhly.ts';
import { r, strR, texR, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, RadaOdpovedi, Uroven } from './priklad.ts';
import type { RadaUhlu } from './uhly.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné

export function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

export function zamichej<T>(rr: Rng, x: readonly T[]): T[] {
  const a = [...x];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rr.dalsi() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function volba(moznosti: readonly string[], spravne: string): Odpoved {
  const i = moznosti.indexOf(spravne);
  if (i < 0) throw new Error(`volba: ${spravne} není mezi ${moznosti.join(', ')}`);
  return { typ: 'volba', moznosti: [...moznosti], spravne: i };
}

export function odpDelka(x: R, jednotka: string, rady: [R, string][] = []): Odpoved {
  const rd: RadaOdpovedi[] = rady.filter(([h]) => !(h.c === x.c && h.j === x.j)).map(([h, zprava]) => ({ hodnota: strR(h), zprava }));
  const unik = rd.filter((a, i) => rd.findIndex((b) => b.hodnota === a.hodnota) === i);
  return { typ: 'velicina', hodnota: strR(x), jednotka, tex: `${texR(x)}\\ \\text{${jednotka}}`, rady: unik.length ? unik : undefined };
}

export function odpU(s: number, rady: RadaUhlu[] = []): Odpoved {
  const ok = rady.filter((x) => x.s !== s && x.s > 0);
  const unik = ok.filter((x, i) => ok.findIndex((y) => y.s === x.s) === i);
  return { typ: 'uhel', s, tvar: 'stupne', tex: texU(s), rady: unik.length ? unik : undefined };
}

export const vlastni = (kroky: Krok[], zaverTex: string, zadaniTex = ''): ReseniS => ({ kroky, zadaniTex, zaverTex });

function priklad(id: string, u: Uroven, res: ReseniS, pokyn: string, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekS): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex: '', odpoved, reseni: [{ reseni: res }], obrazekShodnost: obrazek, napoveda };
}

function slovniP(id: string, u: Uroven, text: string, res: ReseniS, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekS, jednotka?: string): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], obrazekShodnost: obrazek, napoveda, jednotka };
}

export const DRUHE: Trojice<string>[] = [
  ['K', 'L', 'M'],
  ["A'", "B'", "C'"],
];

/** Délka s krokem 0,5 jako přesné číslo. */
const pul = (x: number): R => r(Math.round(x * 2), 2);
/** Strana mezi vrcholy (jména) v pořadí trojúhelníku. */
export const jmenoStrany = (v: Trojice<string>, i: number) => (i === 0 ? v[1] + v[2] : i === 1 ? v[0] + v[2] : v[0] + v[1]);
/** Strana jménem s abecedně seřazenými vrcholy (jak ji píše postup odpovidajiciPostup). */
const serazene = (a: string, b: string, v: readonly string[]) => (v.indexOf(a) < v.indexOf(b) ? a + b : b + a);

// ---------------------------------------------------------------------------
// Náhodné trojúhelníky (různostranné, aby bylo přiřazení vrcholů jednoznačné)

/** Tři různé strany (celé, nebo s půlkou), které splňují trojúhelníkovou nerovnost s rezervou. */
export function nahodneStrany(rr: Rng, pulky = false): Trojice<number> {
  for (;;) {
    const s = [0, 0, 0].map(() => rr.cislo(3, 9) + (pulky && rr.dalsi() < 0.4 ? 0.5 : 0)) as Trojice<number>;
    const m = Math.max(...s);
    if (new Set(s).size === 3 && s[0] + s[1] + s[2] - m >= m + 1.5) return s;
  }
}

/** Úhly ve stupních (celé, různé, žádný pravý), součet 180. */
export function nahodneUhly(rr: Rng): Trojice<number> {
  for (;;) {
    const a = rr.cislo(6, 16) * 5;
    const b = rr.cislo(6, 16) * 5;
    const c = 180 - a - b;
    if (c >= 30 && new Set([a, b, c]).size === 3 && ![a, b, c].includes(90)) return [a, b, c];
  }
}

/** Data druhého trojúhelníku přes přiřazení p: strana i ↔ strana p[i], úhel i ↔ úhel p[i]. */
export function prenes(z: { s: (string | null)[]; u: (string | null)[] }, v2: Trojice<string>, p: Trojice<number>): UdajeZ {
  const s: Record<string, string> = {};
  const u: Record<string, string> = {};
  for (let i = 0; i < 3; i++) {
    if (z.s[i] !== null) s[jmenoStrany(v2, p[i])] = z.s[i]!;
    if (z.u[i] !== null) u[v2[p[i]]] = z.u[i]!;
  }
  return { v: v2.join(''), s, u };
}

export function zData(v: Trojice<string>, z: { s: (string | null)[]; u: (string | null)[] }): UdajeZ {
  const s: Record<string, string> = {};
  const u: Record<string, string> = {};
  for (let i = 0; i < 3; i++) {
    if (z.s[i] !== null) s[jmenoStrany(v, i)] = z.s[i]!;
    if (z.u[i] !== null) u[v[i]] = z.u[i]!;
  }
  return { v: v.join(''), s, u };
}

export const zapisDelky = (x: number) => String(x).replace('.', ',');
export const vrcholy = (t: string) => t.match(/[A-Z]'?/g) ?? [];

// ---------------------------------------------------------------------------
// Úroveň 1: zápis shodnosti

export const ABC: Trojice<string> = ['A', 'B', 'C'];

const odpovidajici: Gen = (rr, id, u) => {
  const v2 = rr.vyber(DRUHE);
  const p = rr.vyber(PERMUTACE.slice(1));
  const b = p.map((k) => v2[k]) as Trojice<string>;
  const strana = rr.dalsi() < 0.6;
  if (strana) {
    const i = rr.cislo(0, 2);
    const st = jmenoStrany(ABC, i);
    const res = odpovidajiciPostup(['ABC', b.join('')], st);
    const moznosti = [0, 1, 2].map((k) => jmenoStrany(v2, k));
    const o = moznosti.find((m) => vrcholy(m).sort().join() === vrcholy(res.slovo!).sort().join())!;
    return priklad(
      id,
      u,
      { ...res, zaverTex: res.zaverTex!.replace(/^\\text\{[^}]*\}/, `\\text{${o}}`) },
      `Platí $${texTroj(ABC)} \\cong \\triangle ${b.join('')}$. Která strana trojúhelníku ${v2.join('').replace(/'/g, '′')} odpovídá straně $${st}$?`,
      volba(moznosti, o),
      `Pořadí vrcholů v zápisu říká, co si odpovídá: první vrchol s prvním, druhý s druhým, třetí se třetím. Najdi vrcholy, které odpovídají bodům ${st[0]} a ${st[1]}.`,
    );
  }
  const i = rr.cislo(0, 2);
  const res = odpovidajiciPostup(['ABC', b.join('')], ABC[i]);
  return priklad(
    id,
    u,
    res,
    `Platí $${texTroj(ABC)} \\cong \\triangle ${b.join('')}$. U kterého vrcholu trojúhelníku ${v2.join('').replace(/'/g, '′')} leží úhel, který odpovídá úhlu $${texUh({ v: ABC }, i)}$?`,
    volba(v2, res.slovo!),
    `Úhel $${texUh({ v: ABC }, i)}$ leží u vrcholu ${ABC[i]}. Podívej se, kolikátý je vrchol ${ABC[i]} v zápisu, a vezmi vrchol na stejném místě vpravo.`,
  );
};

const delkaZeZapisu: Gen = (rr, id, u) => {
  const v2 = rr.vyber(DRUHE);
  const p = rr.vyber(PERMUTACE.slice(1));
  const b = p.map((k) => v2[k]) as Trojice<string>;
  const s = nahodneStrany(rr, true);
  const j = rr.vyber(['cm', 'cm', 'mm', 'm']);
  const S = j === 'mm' ? (s.map((x) => Math.round(x * 2) * 5) as Trojice<number>) : s;
  const data = { s: S.map(zapisDelky), u: [null, null, null] };
  const hl = rr.cislo(0, 2);
  // hledaná strana druhého trojúhelníku je mezi vrcholy b[x], b[y] (odpovídá straně hl prvního)
  const [x, y] = hl === 0 ? [1, 2] : hl === 1 ? [0, 2] : [0, 1];
  const hledam = serazene(b[x], b[y], v2);
  const res = dopocitejPostup(['ABC', b.join('')], zData(ABC, data), hledam, j);
  // typická chyba: strana na stejném místě v názvu trojúhelníku (KL ↔ AB bez ohledu na zápis)
  const k2 = vrcholy(hledam).map((q) => v2.indexOf(q));
  const stejneMisto = 3 - k2[0] - k2[1];
  const rady: [R, string][] = [[pul(S[stejneMisto]), 'To je strana, která má v názvu stejná místa jako hledaná strana. Rozhoduje ale pořadí vrcholů v zápisu shodnosti.']];
  return priklad(
    id,
    u,
    res,
    `Platí $${texTroj(ABC)} \\cong \\triangle ${b.join('')}$. Trojúhelník ABC má strany $|AB| = ${texR(pul(S[2]))}\\ \\text{${j}}$, $|BC| = ${texR(pul(S[0]))}\\ \\text{${j}}$, $|AC| = ${texR(pul(S[1]))}\\ \\text{${j}}$. Jak dlouhá je strana $${hledam}$?`,
    odpDelka(res.delka!, j, rady),
    `Najdi v zápisu, které vrcholy trojúhelníku ABC odpovídají vrcholům ${hledam.match(/[A-Z]'?/g)!.join(' a ')}.`,
    obrazekZapisu(rr, S, v2, p, hledam),
  );
};

/** Dva shodné trojúhelníky (druhý přemístěný) s popisky stran prvního a otazníkem u hledané strany. */
function obrazekZapisu(rr: Rng, s: Trojice<number>, v2: Trojice<string>, p: Trojice<number>, hledam: string): ObrazekS {
  const T = bodyZeStran(s);
  const M = premisti(T, rr.cislo(0, 11) * 30, rr.dalsi() < 0.5);
  const B: Bod[] = [];
  for (let i = 0; i < 3; i++) B[p[i]] = M[i];
  const hl = hledam.match(/[A-Z]'?/g)!.map((x) => v2.indexOf(x));
  const strany2 = [0, 1, 2].map((i) => (i === 3 - hl[0] - hl[1] ? '?' : null)) as Trojice<string | null>;
  return {
    troj: [
      { body: T, v: ABC, strany: s.map((x) => zapisDelky(x)) as Trojice<string>, barva: 'a' },
      { body: B as Trojice<Bod>, v: v2, strany: strany2, barva: 'b' },
    ],
  };
}

// ---------------------------------------------------------------------------
// Úroveň 1: věta podle značek

type Znacky = 'sss' | 'sus' | 'usu' | 'uuu';

const ZNACKY_MOZNOSTI = ['sss', 'sus', 'usu', 'nelze rozhodnout'];

const zeZnacek: Gen = (rr, id, u) => {
  const druh = vyberTyp<Znacky>(rr, [['sss', 0.28], ['sus', 0.28], ['usu', 0.28], ['uuu', 0.16]]);
  const s = nahodneStrany(rr);
  const T = bodyZeStran(s);
  const v2 = DRUHE[0];
  const p = rr.vyber(PERMUTACE);
  const meritko = druh === 'uuu' ? rr.vyber([0.6, 0.7, 1.4]) : 1;
  const M = premisti(T, rr.cislo(0, 11) * 30, rr.dalsi() < 0.5).map(([x, y]) => [x * meritko, y * meritko] as Bod);
  const B: Bod[] = [];
  for (let i = 0; i < 3; i++) B[p[i]] = M[i];
  const carky: Trojice<number> = [0, 0, 0];
  const oblouky: Trojice<number> = [0, 0, 0];
  const i0 = rr.cislo(0, 2);
  const [k1, k2] = [0, 1, 2].filter((x) => x !== i0);
  if (druh === 'sss') [carky[0], carky[1], carky[2]] = zamichej(rr, [1, 2, 3]);
  else if (druh === 'sus') {
    // strany k1, k2 a úhel u vrcholu i0 (mezi nimi)
    carky[k1] = 1;
    carky[k2] = 2;
    oblouky[i0] = 1;
  } else if (druh === 'usu') {
    // strana i0 a úhly u jejích konců k1, k2
    carky[i0] = 1;
    oblouky[k1] = 1;
    oblouky[k2] = 2;
  } else [oblouky[0], oblouky[1], oblouky[2]] = zamichej(rr, [1, 2, 3]);
  const c2: Trojice<number> = [0, 0, 0];
  const o2: Trojice<number> = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    c2[p[i]] = carky[i];
    o2[p[i]] = oblouky[i];
  }
  const zapis = `${texTroj(ABC)} \\cong \\triangle ${p.map((k) => v2[k]).join('')}`;
  const kroky: Krok[] = [{ popis: 'Stejný počet čárek označuje stejně dlouhé strany, stejný počet obloučků stejně velké úhly. Spočítej, co se shoduje.' }];
  const jmU = (i: number) => texUh({ v: ABC }, i);
  let spravne: string;
  if (druh === 'sss') {
    kroky.push({ popis: 'Shodují se všechny tři strany (jedna, dvě a tři čárky).' });
    spravne = 'sss';
  } else if (druh === 'sus') {
    kroky.push({ popis: `Shodují se dvě strany, $${jmenoStrany(ABC, k1)}$ a $${jmenoStrany(ABC, k2)}$, a úhel $${jmU(i0)}$. Ten leží u vrcholu $${ABC[i0]}$, kde se obě strany potkávají, je jimi sevřený.` });
    spravne = 'sus';
  } else if (druh === 'usu') {
    kroky.push({ popis: `Shoduje se strana $${jmenoStrany(ABC, i0)}$ a úhly $${jmU(k1)}$ a $${jmU(k2)}$ u obou jejích konců, tedy úhly k ní přilehlé.` });
    spravne = 'usu';
  } else {
    kroky.push({ popis: 'Shodují se jen úhly, žádná strana není označená. Trojúhelníky mají stejný tvar, ale nemusí být stejně velké (jsou podobné). Tři úhly ke shodnosti nestačí.' });
    spravne = 'nelze rozhodnout';
  }
  if (druh !== 'uuu') kroky.push({ popis: 'Odpovídající vrcholy najdeš podle značek: u stejných obloučků a na koncích stejně označených stran.', latex: zapis });
  const res = vlastni(kroky, druh === 'uuu' ? '\\text{nelze rozhodnout}' : `\\text{${spravne}: } ${zapis}`);
  return priklad(
    id,
    u,
    res,
    'Značky na obrázku ukazují, ve kterých stranách a úhlech se trojúhelníky shodují. Podle které věty jsou shodné?',
    volba(ZNACKY_MOZNOSTI, spravne),
    'Spočítej označené strany a úhly. Tři strany: sss. Dvě strany a úhel mezi nimi: sus. Strana a dva úhly u jejích konců: usu.',
    {
      troj: [
        { body: T, v: ABC, carky, oblouky, uhly: oblouky.map((x) => (x ? '' : null)) as Trojice<string | null>, barva: 'a' },
        { body: B as Trojice<Bod>, v: v2, carky: c2, oblouky: o2, uhly: o2.map((x) => (x ? '' : null)) as Trojice<string | null>, barva: 'b' },
      ],
    },
  );
};

// ---------------------------------------------------------------------------
// Úroveň 2 a 3: jsou trojúhelníky shodné?

type DruhRozhodnuti = 'sss' | 'sus' | 'usu' | 'usu2' | 'Ssu' | 'nejsouS' | 'nejsouU' | 'nejsouSus' | 'uuu' | 'ssu';

/** Údaje prvního trojúhelníku podle druhu; vrací i údaje druhého (pozměněné u „nejsou“). */
function udajeRozhodnuti(rr: Rng, druh: DruhRozhodnuti): { z1: { s: (string | null)[]; u: (string | null)[] }; z2: { s: (string | null)[]; u: (string | null)[] } } {
  const n = (): (string | null)[] => [null, null, null];
  const z1 = { s: n(), u: n() };
  const i0 = rr.cislo(0, 2);
  const [k1, k2] = zamichej(rr, [0, 1, 2].filter((x) => x !== i0));
  switch (druh) {
    case 'sss':
    case 'nejsouS': {
      const s = nahodneStrany(rr, true);
      z1.s = s.map(zapisDelky);
      if (druh === 'sss') return { z1, z2: z1 };
      for (;;) {
        const t = [...s] as Trojice<number>;
        t[i0] += rr.vyber([-1, 1, 0.5]);
        const m = Math.max(...t);
        if (t[0] + t[1] + t[2] - m > m + 0.5 && new Set(t).size === 3 && !s.includes(t[i0])) return { z1, z2: { s: t.map(zapisDelky), u: n() } };
      }
    }
    case 'sus':
    case 'nejsouSus': {
      const s = nahodneStrany(rr, true);
      const uh = rr.cislo(7, 22) * 5;
      z1.s[k1] = zapisDelky(s[k1]);
      z1.s[k2] = zapisDelky(s[k2]);
      z1.u[i0] = String(uh);
      if (druh === 'sus') return { z1, z2: z1 };
      const z2 = { s: [...z1.s], u: n() };
      z2.u[i0] = String(uh + rr.vyber([-15, -10, 10, 15]));
      return { z1, z2 };
    }
    case 'usu':
    case 'usu2':
    case 'nejsouU': {
      const uh = nahodneUhly(rr);
      const a = rr.cislo(4, 9) + (rr.dalsi() < 0.3 ? 0.5 : 0);
      z1.s[i0] = zapisDelky(a);
      z1.u[k1] = String(uh[k1]);
      z1.u[k2] = String(uh[k2]);
      if (druh === 'usu') return { z1, z2: z1 };
      if (druh === 'usu2') {
        // druhý trojúhelník: úhel proti straně místo jednoho přilehlého (třetí úhel se dopočítá)
        const z2 = { s: [...z1.s], u: n() };
        z2.u[k1] = String(uh[k1]);
        z2.u[i0] = String(uh[i0]);
        return { z1, z2 };
      }
      for (;;) {
        const z2 = { s: [...z1.s], u: [...z1.u] };
        const nove = uh[k2] + rr.vyber([-10, -5, 5, 10]);
        if (nove + uh[k1] >= 170 || nove <= 15 || uh.includes(nove)) continue;
        z2.u[k2] = String(nove);
        return { z1, z2 };
      }
    }
    case 'uuu': {
      const uh = nahodneUhly(rr);
      z1.u = uh.map(String);
      const z2 = { s: n(), u: [...z1.u] };
      z2.u[rr.cislo(0, 2)] = null;
      return { z1, z2 };
    }
    case 'Ssu':
    case 'ssu': {
      // strany k1 (proti úhlu u k1) a i0; Ssu: strana proti úhlu je větší
      for (;;) {
        const s = nahodneStrany(rr);
        const uh = rr.cislo(5, 14) * 5;
        const proti = s[k1];
        const druha = s[i0];
        const vetsi = proti > druha;
        if ((druh === 'Ssu') !== vetsi) continue;
        // ssu: musí vzniknout dva různé trojúhelníky (druha · sin úhlu < proti < druha)
        if (!vetsi && !(druha * Math.sin((uh * Math.PI) / 180) < proti - 0.3)) continue;
        z1.s[k1] = zapisDelky(proti);
        z1.s[i0] = zapisDelky(druha);
        z1.u[k1] = String(uh);
        return { z1, z2: z1 };
      }
    }
  }
}

const VERDIKT_DRUHU: Record<DruhRozhodnuti, Verdikt> = {
  sss: 'sss',
  sus: 'sus',
  usu: 'usu',
  usu2: 'usu',
  Ssu: 'Ssu',
  nejsouS: 'nejsou shodné',
  nejsouU: 'nejsou shodné',
  nejsouSus: 'nejsou shodné',
  uuu: 'nelze rozhodnout',
  ssu: 'nelze rozhodnout',
};

/** Údaje do věty: „$|AB| = 5\ \text{cm}$, $\beta = 50^\circ$“. */
function vetaUdaju(z: UdajeZ, j: string): string {
  const v = z.v.match(/[A-Z]'?/g)! as Trojice<string>;
  const casti: string[] = [];
  const st = Object.entries(z.s ?? {}).sort(([a], [b]) => poradiStrany(a, v) - poradiStrany(b, v));
  for (const [k, x] of st) casti.push(`$|${k}| = ${texR(pul(Number(x!.replace(',', '.'))))}\\ \\text{${j}}$`);
  for (const [k, x] of Object.entries(z.u ?? {}).sort(([a], [b]) => v.indexOf(a) - v.indexOf(b))) casti.push(`$${texUh({ v }, v.indexOf(k))} = ${x}^\\circ$`);
  return casti.join(', ');
}
export const poradiStrany = (k: string, v: Trojice<string>) => {
  const [a, b] = k.match(/[A-Z]'?/g)!.map((x) => v.indexOf(x));
  return [2, 0, 1].indexOf(3 - a - b);
};

function rozhodni(rr: Rng, id: string, u: Uroven, druhy: [DruhRozhodnuti, number][], moznosti: readonly string[]): Priklad {
  for (let pokus = 0; ; pokus++) {
    const druh = vyberTyp(rr, druhy);
    const { z1, z2 } = udajeRozhodnuti(rr, druh);
    const v2 = rr.vyber(DRUHE);
    const p = rr.vyber(PERMUTACE);
    const j = rr.vyber(['cm', 'cm', 'cm', 'm']);
    const t1 = zData(ABC, z1);
    const t2 = prenes(z2, v2, p);
    const res = rozhodniPostup(t1, t2, j);
    if (res.verdikt !== VERDIKT_DRUHU[druh] && pokus < 20) continue;
    if (!moznosti.includes(res.verdikt!)) continue;
    const T2 = v2.join('').replace(/'/g, '′');
    return priklad(
      id,
      u,
      res,
      `Trojúhelník ABC: ${vetaUdaju(t1, j)}. Trojúhelník ${T2}: ${vetaUdaju(t2, j)}. Jsou shodné? Podle které věty?`,
      volba(moznosti, res.verdikt!),
      'Porovnej údaje obou trojúhelníků. Když znáš dva úhly, dopočítej třetí (součet je 180°). Pak hledej trojici: tři strany (sss), dvě strany a úhel mezi nimi (sus), strana a dva úhly u ní (usu), dvě strany a úhel proti větší z nich (Ssu).',
    );
  }
}

const MOZNOSTI_2 = ['sss', 'sus', 'usu', 'nejsou shodné'];

const rozhodni2: Gen = (rr, id, u) =>
  rozhodni(
    rr,
    id,
    u,
    [
      ['sss', 0.22],
      ['sus', 0.22],
      ['usu', 0.2],
      ['usu2', 0.12],
      ['nejsouS', 0.1],
      ['nejsouU', 0.07],
      ['nejsouSus', 0.07],
    ],
    MOZNOSTI_2,
  );

const rozhodni3: Gen = (rr, id, u) =>
  rozhodni(
    rr,
    id,
    u,
    [
      ['usu2', 0.16],
      ['Ssu', 0.22],
      ['ssu', 0.18],
      ['uuu', 0.16],
      ['nejsouSus', 0.1],
      ['nejsouU', 0.08],
      ['sus', 0.1],
    ],
    MOZNOSTI_VERDIKTU,
  );

// ---------------------------------------------------------------------------
// Úroveň 2: zápis shodnosti s přeházenými vrcholy

const zapis: Gen = (rr, id, u) => {
  for (;;) {
    const druh = rr.vyber<DruhRozhodnuti>(['sss', 'sus', 'usu']);
    const { z1 } = udajeRozhodnuti(rr, druh);
    const v2 = DRUHE[0];
    const p = rr.vyber(PERMUTACE.slice(1));
    const j = 'cm';
    const t1 = zData(ABC, z1);
    const t2 = prenes(z1, v2, p);
    const res = rozhodniPostup(t1, t2, j);
    if (!res.p) continue;
    const spravne = res.p.map((k) => v2[k]).join('');
    const vse = PERMUTACE.map((q) => q.map((k) => v2[k]).join(''));
    const jine = zamichej(rr, vse.filter((x) => x !== spravne)).slice(0, 3);
    const moznosti = vse.filter((x) => x === spravne || jine.includes(x));
    return priklad(
      id,
      u,
      { ...res, zaverTex: `\\text{${spravne}}: ${texTroj(ABC)} \\cong \\triangle ${spravne}` },
      `Trojúhelník ABC: ${vetaUdaju(t1, j)}. Trojúhelník KLM: ${vetaUdaju(t2, j)}. Trojúhelníky jsou shodné. Doplň zápis $${texTroj(ABC)} \\cong \\triangle\\,???$`,
      volba(moznosti, spravne),
      'Vrcholy v zápisu musí jít ve stejném pořadí: na první místo patří vrchol, který odpovídá bodu A, na druhé ten, který odpovídá B. Odpovídající vrcholy leží u stejných úhlů a na koncích stejně dlouhých stran.',
    );
  }
};

// ---------------------------------------------------------------------------
// Úroveň 2: úhel a obvod ze shodnosti

const uhelZeShodnosti: Gen = (rr, id, u) => {
  const v2 = rr.vyber(DRUHE);
  const p = rr.vyber(PERMUTACE.slice(1));
  const b = p.map((k) => v2[k]) as Trojice<string>;
  const uh = nahodneUhly(rr);
  const tret = rr.cislo(0, 2);
  const zname = [0, 1, 2].filter((x) => x !== tret);
  const z = { v: 'ABC', u: Object.fromEntries(zname.map((i) => [ABC[i], String(uh[i])])) };
  const hledam = b[tret];
  const res = dopocitejPostup(['ABC', b.join('')], z, hledam);
  const rady: RadaUhlu[] = zname.map((i) => ({ s: uh[i] * STUPEN, zprava: `To je úhel $${texUh({ v: ABC }, i)}$. Hledaný úhel odpovídá úhlu u vrcholu ${ABC[tret]}, ten v zadání chybí. Dopočítej ho.` }));
  rady.push({ s: (180 - uh[zname[0]]) * STUPEN, zprava: 'Od 180° musíš odečíst oba známé úhly.' }, { s: (180 - uh[zname[1]]) * STUPEN, zprava: 'Od 180° musíš odečíst oba známé úhly.' });
  return priklad(
    id,
    u,
    res,
    `Platí $${texTroj(ABC)} \\cong \\triangle ${b.join('')}$. V trojúhelníku ABC je $${texUh({ v: ABC }, zname[0])} = ${uh[zname[0]]}^\\circ$ a $${texUh({ v: ABC }, zname[1])} = ${uh[zname[1]]}^\\circ$. Jak velký je úhel $${texUh({ v: v2 }, v2.indexOf(hledam))}$?`,
    odpU(res.uhel!, rady),
    `Nejdřív najdi v zápisu, kterému vrcholu trojúhelníku ABC odpovídá vrchol ${hledam.replace(/'/g, '′')}. Pak dopočítej úhel u něj ze součtu 180°.`,
  );
};

const obvod: Gen = (rr, id, u) => {
  const v2 = rr.vyber(DRUHE);
  const p = rr.vyber(PERMUTACE);
  const b = p.map((k) => v2[k]) as Trojice<string>;
  const s = nahodneStrany(rr, true);
  const j = rr.vyber(['cm', 'm']);
  const res = dopocitejPostup(['ABC', b.join('')], zData(ABC, { s: s.map(zapisDelky), u: [null, null, null] }), 'obvod', j);
  return priklad(
    id,
    u,
    res,
    `Platí $${texTroj(ABC)} \\cong \\triangle ${b.join('')}$. Trojúhelník ABC má strany ${[2, 0, 1].map((i) => `$|${jmenoStrany(ABC, i)}| = ${texR(pul(s[i]))}\\ \\text{${j}}$`).join(', ')}. Jaký obvod má trojúhelník ${v2.join('').replace(/'/g, '′')}?`,
    odpDelka(res.delka!, j, [[pul(s[0] + s[1]), 'Obvod je součet všech tří stran.']]),
    'Shodné trojúhelníky mají stejně dlouhé odpovídající strany, a proto i stejný obvod.',
  );
};

// ---------------------------------------------------------------------------
// Úroveň 3: chybějící údaj

const chybiUdaj: Gen = (rr, id, u) => {
  const v2 = DRUHE[0];
  const veta = rr.vyber(['sss', 'sus', 'usu'] as const);
  const i0 = rr.cislo(0, 2);
  const [k1, k2] = [0, 1, 2].filter((x) => x !== i0);
  const s = nahodneStrany(rr);
  const uh = nahodneUhly(rr);
  const p: Trojice<number> = [0, 1, 2];
  const prvekS = (i: number) => `strana ${jmenoStrany(ABC, i)} a ${jmenoStrany(v2, i)}`;
  const prvekU = (i: number) => `úhel u ${ABC[i]} a ${v2[i]}`;
  let dane: string;
  let spravne: string;
  let moznosti: string[];
  let vysvetleni: string;
  const texS = (i: number) => `|${jmenoStrany(ABC, i)}| = |${jmenoStrany(v2, i)}| = ${s[i]}\\ \\text{cm}`;
  const texU2 = (i: number) => `${texUh({ v: ABC }, i)} = ${texUh({ v: v2 }, i)} = ${uh[i]}^\\circ`;
  if (veta === 'sss') {
    dane = `$${texS(k1)}$, $${texS(k2)}$`;
    spravne = prvekS(i0);
    moznosti = [prvekS(i0), prvekU(i0), prvekU(k1), prvekU(k2)];
    vysvetleni = `Věta sss potřebuje všechny tři strany. Chybí třetí strana: $${jmenoStrany(ABC, i0)}$ a $${jmenoStrany(v2, i0)}$.`;
  } else if (veta === 'sus') {
    dane = `$${texS(k1)}$, $${texS(k2)}$`;
    spravne = prvekU(i0);
    moznosti = [prvekU(i0), prvekU(k1), prvekU(k2), prvekS(i0)];
    vysvetleni = `Věta sus potřebuje úhel sevřený oběma stranami. Strany $${jmenoStrany(ABC, k1)}$ a $${jmenoStrany(ABC, k2)}$ se potkávají ve vrcholu $${ABC[i0]}$, chybí tedy úhel u ${ABC[i0]} a ${v2[i0]}.`;
  } else {
    dane = `$${texS(i0)}$, $${texU2(k1)}$`;
    spravne = prvekU(k2);
    moznosti = [prvekU(k2), prvekU(i0), prvekS(k1), prvekS(k2)];
    vysvetleni = `Věta usu potřebuje úhly u obou konců strany $${jmenoStrany(ABC, i0)}$. Úhel u ${ABC[k1]} znáš, chybí úhel u druhého konce: u ${ABC[k2]} a ${v2[k2]}.`;
  }
  moznosti = zamichej(rr, moznosti);
  const zapisT = `${texTroj(ABC)} \\cong \\triangle ${p.map((k) => v2[k]).join('')}`;
  const res = vlastni([{ popis: vysvetleni }, { popis: 'S tímto údajem budou trojúhelníky shodné a platí:', latex: zapisT }], `\\text{${spravne}}`);
  const nazev = { sss: 've všech třech stranách (věta sss)', sus: 've dvou stranách a v úhlu jimi sevřeném (věta sus)', usu: 've straně a v obou úhlech k ní přilehlých (věta usu)' }[veta];
  return priklad(
    id,
    u,
    res,
    `O trojúhelnících ABC a KLM víš: ${dane}. Který údaj musí být ještě v obou stejný, aby se trojúhelníky shodovaly ${nazev}?`,
    volba(moznosti, spravne),
    veta === 'sus' ? 'Úhel sevřený dvěma stranami leží u vrcholu, kde se obě strany potkávají.' : veta === 'usu' ? 'Přilehlé úhly leží u obou konců známé strany.' : 'Věta sss mluví jen o stranách.',
  );
};

// ---------------------------------------------------------------------------
// Úroveň 3: shodné trojúhelníky v útvarech (důkazy)

interface Situace {
  text: string;
  veta: 'sss' | 'sus' | 'usu';
  zapis: string;
  /** tři dvojice shodných prvků se zdůvodněním */
  duvody: string[];
  zaver: string;
  obrazek: TrojObr[];
}

const T3 = (a: Bod, b: Bod, c: Bod): Trojice<Bod> => [a, b, c];

const SITUACE: Situace[] = [
  {
    text: 'Úhlopříčka $AC$ rozdělí rovnoběžník $ABCD$ na trojúhelníky $ABC$ a $CDA$. Podle které věty jsou shodné?',
    veta: 'sss',
    zapis: '\\triangle ABC \\cong \\triangle CDA',
    duvody: ['$|AB| = |CD|$: protější strany rovnoběžníku jsou shodné,', '$|BC| = |DA|$: druhá dvojice protějších stran,', '$|AC| = |CA|$: úhlopříčka je společná strana obou trojúhelníků.'],
    zaver: 'Shodují se ve všech třech stranách.',
    obrazek: [
      { body: T3([0, 0], [6, 0], [8, 3.5]), v: ['A', 'B', 'C'], carky: [2, 3, 1], barva: 'a' },
      { body: T3([8, 3.5], [2, 3.5], [0, 0]), v: ['C', 'D', 'A'], carky: [2, 3, 1], barva: 'b' },
    ],
  },
  {
    text: 'V rovnoběžníku $ABCD$ víš jen to, že protější strany jsou rovnoběžné. Úhlopříčka $AC$ ho rozdělí na trojúhelníky $ABC$ a $CDA$. Podle které věty jsou shodné, když použiješ střídavé úhly?',
    veta: 'usu',
    zapis: '\\triangle ABC \\cong \\triangle CDA',
    duvody: ['$|AC| = |CA|$: společná strana,', '$|\\sphericalangle BAC| = |\\sphericalangle DCA|$: střídavé úhly u rovnoběžek $AB$ a $CD$,', '$|\\sphericalangle BCA| = |\\sphericalangle DAC|$: střídavé úhly u rovnoběžek $BC$ a $AD$.'],
    zaver: 'Shodují se ve straně $AC$ a v obou úhlech k ní přilehlých.',
    obrazek: [
      { body: T3([0, 0], [6, 0], [8, 3.5]), v: ['A', 'B', 'C'], carky: [0, 1, 0], oblouky: [1, 0, 2], uhly: ['', null, ''], barva: 'a' },
      { body: T3([8, 3.5], [2, 3.5], [0, 0]), v: ['C', 'D', 'A'], carky: [0, 1, 0], oblouky: [1, 0, 2], uhly: ['', null, ''], barva: 'b' },
    ],
  },
  {
    text: 'Trojúhelník $ABC$ je rovnoramenný se základnou $AB$, bod $S$ je střed základny. Podle které věty jsou shodné trojúhelníky $ASC$ a $BSC$?',
    veta: 'sss',
    zapis: '\\triangle ASC \\cong \\triangle BSC',
    duvody: ['$|AC| = |BC|$: ramena jsou shodná,', '$|AS| = |BS|$: $S$ je střed základny,', '$|SC| = |SC|$: společná strana.'],
    zaver: 'Shodují se ve všech třech stranách. Proto jsou shodné i úhly u $S$, a protože dohromady dají $180^\\circ$, je $SC$ kolmá k $AB$: těžnice je zároveň výškou.',
    obrazek: [
      { body: T3([0, 0], [3, 0], [3, 4.5]), v: ['A', 'S', 'C'], carky: [3, 2, 1], barva: 'a' },
      { body: T3([6, 0], [3, 0], [3, 4.5]), v: ['B', 'S', 'C'], carky: [3, 2, 1], barva: 'b' },
    ],
  },
  {
    text: 'Trojúhelník $ABC$ je rovnoramenný se základnou $AB$. Osa úhlu u vrcholu $C$ protne základnu v bodě $D$. Podle které věty jsou shodné trojúhelníky $ADC$ a $BDC$?',
    veta: 'sus',
    zapis: '\\triangle ADC \\cong \\triangle BDC',
    duvody: ['$|AC| = |BC|$: ramena jsou shodná,', '$|\\sphericalangle ACD| = |\\sphericalangle BCD|$: osa půlí úhel u $C$,', '$|CD| = |CD|$: společná strana.'],
    zaver: 'Shodují se ve dvou stranách a v úhlu jimi sevřeném. Proto $|AD| = |BD|$: osa úhlu u hlavního vrcholu půlí základnu.',
    obrazek: [
      { body: T3([0, 0], [3, 0], [3, 4.5]), v: ['A', 'D', 'C'], carky: [1, 2, 0], oblouky: [0, 0, 1], uhly: [null, null, ''], barva: 'a' },
      { body: T3([6, 0], [3, 0], [3, 4.5]), v: ['B', 'D', 'C'], carky: [1, 2, 0], oblouky: [0, 0, 1], uhly: [null, null, ''], barva: 'b' },
    ],
  },
  {
    text: 'V obdélníku $ABCD$ porovnej trojúhelníky $ABC$ a $BAD$ (každý obsahuje jednu úhlopříčku). Podle které věty jsou shodné?',
    veta: 'sus',
    zapis: '\\triangle ABC \\cong \\triangle BAD',
    duvody: ['$|AB| = |BA|$: společná strana,', '$|BC| = |AD|$: protější strany obdélníku,', '$|\\sphericalangle ABC| = |\\sphericalangle BAD| = 90^\\circ$: úhly obdélníku jsou pravé.'],
    zaver: 'Shodují se ve dvou stranách a v pravém úhlu, který svírají. Proto $|AC| = |BD|$: úhlopříčky obdélníku jsou stejně dlouhé.',
    obrazek: [
      { body: T3([0, 0], [6, 0], [6, 3.5]), v: ['A', 'B', 'C'], carky: [2, 0, 1], oblouky: [0, 1, 0], uhly: [null, '', null], barva: 'a' },
      { body: T3([6, 0], [0, 0], [0, 3.5]), v: ['B', 'A', 'D'], carky: [2, 0, 1], oblouky: [0, 1, 0], uhly: [null, '', null], barva: 'b' },
    ],
  },
  {
    text: 'Bod $S$ je střed úsečky $AB$, bod $X$ leží na ose úsečky $AB$. Podle které věty jsou shodné trojúhelníky $ASX$ a $BSX$?',
    veta: 'sus',
    zapis: '\\triangle ASX \\cong \\triangle BSX',
    duvody: ['$|AS| = |BS|$: $S$ je střed úsečky,', '$|\\sphericalangle ASX| = |\\sphericalangle BSX| = 90^\\circ$: osa je kolmá k úsečce,', '$|SX| = |SX|$: společná strana.'],
    zaver: 'Shodují se ve dvou stranách a v úhlu jimi sevřeném. Proto $|AX| = |BX|$: každý bod osy úsečky je stejně daleko od jejích krajních bodů.',
    obrazek: [
      { body: T3([0, 0], [3, 0], [3, 3.8]), v: ['A', 'S', 'X'], carky: [2, 0, 1], oblouky: [0, 1, 0], uhly: [null, '', null], barva: 'a' },
      { body: T3([6, 0], [3, 0], [3, 3.8]), v: ['B', 'S', 'X'], carky: [2, 0, 1], oblouky: [0, 1, 0], uhly: [null, '', null], barva: 'b' },
    ],
  },
  {
    text: 'Úsečky $AD$ a $BC$ se protínají v bodě $S$, který je středem obou úseček. Podle které věty jsou shodné trojúhelníky $ABS$ a $DCS$?',
    veta: 'sus',
    zapis: '\\triangle ABS \\cong \\triangle DCS',
    duvody: ['$|AS| = |DS|$: $S$ je střed úsečky $AD$,', '$|BS| = |CS|$: $S$ je střed úsečky $BC$,', '$|\\sphericalangle ASB| = |\\sphericalangle DSC|$: vrcholové úhly.'],
    zaver: 'Shodují se ve dvou stranách a v úhlu jimi sevřeném. Proto $|AB| = |DC|$.',
    obrazek: [
      { body: T3([0, 0], [0.8, 3.4], [3, 1.6]), v: ['A', 'B', 'S'], carky: [2, 1, 0], oblouky: [0, 0, 1], uhly: [null, null, ''], barva: 'a' },
      { body: T3([6, 3.2], [5.2, -0.2], [3, 1.6]), v: ['D', 'C', 'S'], carky: [2, 1, 0], oblouky: [0, 0, 1], uhly: [null, null, ''], barva: 'b' },
    ],
  },
  {
    text: 'Body $A$, $P$, $B$ leží na břehu řeky, $|AP| = |PB|$. Strom $S$ na druhém břehu je přesně naproti $A$, takže $AS$ je kolmá k břehu. Z bodu $B$ jdeš kolmo od řeky, až v bodě $C$ uvidíš kolík $P$ a strom $S$ v zákrytu. Podle které věty jsou shodné trojúhelníky $APS$ a $BPC$?',
    veta: 'usu',
    zapis: '\\triangle APS \\cong \\triangle BPC',
    duvody: ['$|AP| = |BP|$: tak jsi body vyměřil/a,', '$|\\sphericalangle PAS| = |\\sphericalangle PBC| = 90^\\circ$: obě úsečky jsou kolmé k břehu,', '$|\\sphericalangle APS| = |\\sphericalangle BPC|$: vrcholové úhly ($S$, $P$, $C$ leží na přímce).'],
    zaver: 'Shodují se ve straně a v obou úhlech k ní přilehlých. Proto $|AS| = |BC|$: šířku řeky změříš na svém břehu.',
    obrazek: [
      { body: T3([0, 0], [4, 0], [0, 3]), v: ['A', 'P', 'S'], carky: [0, 0, 1], oblouky: [1, 2, 0], uhly: ['', '', null], barva: 'a' },
      { body: T3([8, 0], [4, 0], [8, -3]), v: ['B', 'P', 'C'], carky: [0, 0, 1], oblouky: [1, 2, 0], uhly: ['', '', null], barva: 'b' },
    ],
  },
  {
    text: 'Úhlopříčka $BD$ rozdělí kosočtverec $ABCD$ na trojúhelníky $ABD$ a $CBD$. Podle které věty jsou shodné?',
    veta: 'sss',
    zapis: '\\triangle ABD \\cong \\triangle CBD',
    duvody: ['$|AB| = |CB|$: všechny strany kosočtverce jsou shodné,', '$|AD| = |CD|$: totéž,', '$|BD| = |BD|$: společná strana.'],
    zaver: 'Shodují se ve všech třech stranách. Proto jsou shodné i úhly u $A$ a $C$: protější úhly kosočtverce.',
    obrazek: [
      { body: T3([0, 0], [5, 0], [3, 4]), v: ['A', 'B', 'D'], carky: [2, 1, 1], barva: 'a' },
      { body: T3([8, 4], [5, 0], [3, 4]), v: ['C', 'B', 'D'], carky: [2, 1, 1], barva: 'b' },
    ],
  },
];

const dukaz: Gen = (rr, id, u) => {
  const s = rr.vyber(SITUACE);
  const kroky: Krok[] = [{ popis: `Hledej tři dvojice shodných prvků: ${s.duvody.join(' ')}` }, { popis: s.zaver, latex: s.zapis }];
  return priklad(id, u, vlastni(kroky, `\\text{${s.veta}: } ${s.zapis}`), s.text, volba(['sss', 'sus', 'usu'], s.veta), 'Hledej, co mají trojúhelníky společné (společná strana), co plyne z vlastností útvaru (shodné strany, pravé úhly, střed úsečky) a jaké úhly jsou shodné (vrcholové, střídavé).', { troj: s.obrazek, spolecne: true });
};

// ---------------------------------------------------------------------------
// Úroveň 3: tvrzení

const TVRZENI: [string, boolean, string][] = [
  ['Dva trojúhelníky, které mají shodné všechny tři úhly, jsou vždy shodné.', false, 'Trojúhelníky se stejnými úhly mají stejný tvar, ale mohou být různě velké. Jsou podobné, shodné být nemusí.'],
  ['Shodné trojúhelníky mají stejný obvod.', true, 'Odpovídající strany shodných trojúhelníků jsou stejně dlouhé, a tak je stejný i jejich součet.'],
  ['Dva trojúhelníky se stejným obvodem jsou vždy shodné.', false, 'Třeba trojúhelníky se stranami 3, 4, 5 cm a 4, 4, 4 cm mají oba obvod 12 cm, ale shodné nejsou.'],
  ['Když $\\triangle ABC \\cong \\triangle KLM$, pak $|AC| = |KM|$.', true, 'Vrchol A odpovídá K a vrchol C odpovídá M, takže straně AC odpovídá strana KM.'],
  ['Když $\\triangle ABC \\cong \\triangle KLM$, pak $|AB| = |LM|$.', false, 'Straně AB odpovídá strana KL (A ↔ K, B ↔ L). Strana LM odpovídá straně BC a obecně může být jinak dlouhá.'],
  ['Když $\\triangle ABC \\cong \\triangle MKL$, pak $\\beta = \\kappa$.', true, 'Vrchol B je v zápisu na druhém místě, odpovídá mu vrchol K. Úhly u nich jsou shodné.'],
  ['Dva rovnostranné trojúhelníky se stejně dlouhou stranou jsou shodné.', true, 'Shodují se ve všech třech stranách (věta sss).'],
  ['Dva pravoúhlé trojúhelníky se stejně dlouhými odvěsnami jsou shodné.', true, 'Odvěsny svírají pravý úhel. Trojúhelníky se shodují ve dvou stranách a v úhlu jimi sevřeném (věta sus).'],
  ['Dva trojúhelníky, které se shodují ve dvou stranách, jsou vždy shodné.', false, 'Dvě strany nestačí, třetí strana nebo úhel mezi nimi může být jiný.'],
  ['Trojúhelník a jeho obraz v osové souměrnosti jsou shodné.', true, 'Osová souměrnost je shodné zobrazení: zachovává délky i úhly.'],
  ['Dva rovnoramenné trojúhelníky se stejně dlouhými rameny jsou vždy shodné.', false, 'Základna může být různě dlouhá. Shodují se jen ve dvou stranách, to nestačí.'],
  ['Trojúhelníky ABC a KLM se shodují ve straně $|AB| = |KL|$ a v úhlech $\\alpha = \\kappa$, $\\gamma = \\mu$. Pak jsou shodné.', true, 'Třetí úhel dopočítáš: $\\beta = 180^\\circ - \\alpha - \\gamma = \\lambda$. Shodují se ve straně AB a v obou úhlech k ní přilehlých (věta usu).'],
  ['Trojúhelníky, které se shodují ve dvou stranách a v úhlu proti kratší z nich, jsou vždy shodné.', false, 'Z takových údajů jdou někdy sestrojit dva různé trojúhelníky. Věta Ssu platí jen pro úhel proti větší straně.'],
  ['Shodné trojúhelníky mají stejný obsah.', true, 'Jeden se dá přemístit přesně na druhý, zakryjí stejnou plochu.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [t, ano, proc] = rr.vyber(TVRZENI);
  const res = vlastni([{ popis: proc }], ano ? '\\text{Ano, platí.}' : '\\text{Ne, neplatí.}');
  return { id, uroven: u, pokyn: `Platí tohle tvrzení? ${t}`, zadaniTex: '', zobrazeniTex: '', odpoved: { typ: 'anoNe', ano }, reseni: [{ reseni: res }], napoveda: 'Shodné trojúhelníky mají shodné všechny odpovídající strany a úhly. Ke shodnosti stačí trojice sss, sus, usu nebo Ssu.' };
};

// ---------------------------------------------------------------------------
// Slovní úlohy

const SLOVNI: Gen[] = [
  // řeka (matweb.cz): usu, šířka = |BC|
  (rr, id, u) => {
    const kroku = rr.cislo(24, 48);
    const delka = r(kroku * 3, 4); // krok 0,75 m
    const ap = rr.vyber([15, 20, 25, 30]);
    const s = SITUACE[7];
    const kroky: Krok[] = [
      { popis: `Trojúhelníky $APS$ a $BPC$ jsou shodné podle věty usu: ${s.duvody.join(' ')}` },
      { popis: 'Proto je šířka řeky $|AS|$ stejná jako $|BC|$. Tu změříš kroky:', latex: `${kroku} \\cdot 0{,}75 = ${texR(delka)}` },
    ];
    const res = vlastni(kroky, `|AS| = |BC| = ${kroku} \\cdot 0{,}75\\ \\text{m} = ${texR(delka)}\\ \\text{m}`);
    return slovniP(
      id,
      u,
      `Chceš zjistit šířku řeky, ale přes ni nemůžeš. Stojíš v bodě $A$ naproti stromu $S$ na druhém břehu. Ujdeš po břehu ${ap} m k bodu $P$, zapíchneš kolík a ujdeš dalších ${ap} m do bodu $B$. Tam se otočíš kolmo od řeky a jdeš, dokud kolík a strom nevidíš v zákrytu. To je po ${kroku} krocích, jeden krok měří 0,75 m. Jak široká je řeka?`,
      res,
      odpDelka(delka, 'm', [[r(ap), 'To je vzdálenost na břehu. Šířce řeky odpovídá úsečka BC, kterou jsi ušel/ušla kroky.'], [r(kroku), 'Počet kroků převeď na metry: krok měří 0,75 m.']]),
      'Najdi dva shodné trojúhelníky. Šířka řeky AS odpovídá úsečce, kterou jsi ušel/ušla na svém břehu.',
      { troj: s.obrazek, spolecne: true },
      'm',
    );
  },
  // rybník: sus s vrcholovými úhly, |AB| = |A'B'|
  (rr, id, u) => {
    const as = rr.cislo(25, 45);
    const bs = rr.cislo(30, 55);
    const ab = rr.cislo(Math.max(as, bs) + 5, as + bs - 8);
    const kroky: Krok[] = [
      { popis: "Trojúhelníky $ABS$ a $A'B'S$ mají $|AS| = |A'S|$ a $|BS| = |B'S|$ (tak jsi body vyměřil/a) a úhly $ASB$ a $A'SB'$ jsou vrcholové, tedy shodné." },
      { popis: "Shodují se ve dvou stranách a v úhlu jimi sevřeném, podle věty sus jsou shodné: $\\triangle ABS \\cong \\triangle A'B'S$. Odpovídající strany jsou stejně dlouhé." },
    ];
    const res = vlastni(kroky, `|AB| = |A'B'| = ${ab}\\ \\text{m}`);
    return slovniP(
      id,
      u,
      `Body $A$ a $B$ leží na opačných koncích rybníka. Z bodu $S$ na louce změříš $|AS| = ${as}\\ \\text{m}$ a $|BS| = ${bs}\\ \\text{m}$. Pak prodloužíš úsečku $AS$ za bod $S$ o ${as} m do bodu $A'$ a úsečku $BS$ o ${bs} m do bodu $B'$. Změříš $|A'B'| = ${ab}\\ \\text{m}$. Jak dlouhý je rybník mezi body $A$ a $B$?`,
      res,
      odpDelka(r(ab), 'm', [[r(as + bs), 'Délka rybníka není součet. Najdi dva shodné trojúhelníky.']]),
      "Porovnej trojúhelníky ABS a A'B'S. Které strany a úhly mají shodné?",
      {
        troj: [
          { body: T3([0, 0], [1.2, 3.4], [3, 1.8]), v: ['A', 'B', 'S'], carky: [2, 1, 0], oblouky: [0, 0, 1], uhly: [null, null, ''], barva: 'a' },
          { body: T3([6, 3.6], [4.8, 0.2], [3, 1.8]), v: ["A'", "B'", 'S'], carky: [2, 1, 0], oblouky: [0, 0, 1], uhly: [null, null, ''], barva: 'b' },
        ],
        spolecne: true,
      },
      'm',
    );
  },
  // drak (deltoid): sss
  (rr, id, u) => {
    const a = rr.cislo(3, 5) * 10;
    const c = a + rr.cislo(2, 4) * 10;
    const kroky: Krok[] = [{ popis: `Trojúhelníky $ABC$ a $ADC$: $|AB| = |AD| = ${a}\\ \\text{cm}$, $|BC| = |DC| = ${c}\\ \\text{cm}$ a lišta $AC$ je společná. Shodují se ve všech třech stranách.`, latex: '\\triangle ABC \\cong \\triangle ADC' }];
    return slovniP(
      id,
      u,
      `Papírový drak má tvar deltoidu $ABCD$: horní hrany $AB$ a $AD$ měří ${a} cm, dolní hrany $CB$ a $CD$ měří ${c} cm. Svislá lišta $AC$ ho dělí na levou a pravou polovinu. Podle které věty jsou obě poloviny shodné?`,
      vlastni(kroky, '\\text{sss: } \\triangle ABC \\cong \\triangle ADC'),
      volba(['sss', 'sus', 'usu'], 'sss'),
      'Porovnej strany obou polovin. Na lištu AC nezapomeň, patří oběma.',
      {
        troj: [
          { body: T3([0, 6], [-2.4, 4.2], [0, 0]), v: ['A', 'B', 'C'], carky: [2, 3, 1], barva: 'a' },
          { body: T3([0, 6], [2.4, 4.2], [0, 0]), v: ['A', 'D', 'C'], carky: [2, 3, 1], barva: 'b' },
        ],
        spolecne: true,
      },
    );
  },
  // pozemek: obvod ze shodnosti
  (rr, id, u) => {
    const k = rr.vyber([4, 5, 6]);
    const s = nahodneStrany(rr).map((x) => x * k) as Trojice<number>;
    const res = dopocitejPostup(['ABC', 'KLM'], zData(ABC, { s: s.map(String), u: [null, null, null] }), 'obvod', 'm');
    return slovniP(
      id,
      u,
      `Dva sousední pozemky mají tvar shodných trojúhelníků, $\\triangle ABC \\cong \\triangle KLM$. Pozemek $ABC$ má strany $|AB| = ${s[2]}\\ \\text{m}$, $|BC| = ${s[0]}\\ \\text{m}$ a $|AC| = ${s[1]}\\ \\text{m}$. Kolik metrů pletiva je potřeba na plot kolem pozemku $KLM$?`,
      res,
      odpDelka(res.delka!, 'm'),
      'Shodné trojúhelníky mají stejný obvod.',
      undefined,
      'm',
    );
  },
  // vzpěry: usu po dopočítání třetího úhlu
  (rr, id, u) => {
    const uh = nahodneUhly(rr);
    const d = rr.vyber(['1,2', '1,5', '0,8', '2']);
    const t1 = { v: 'ABC', s: { AB: d }, u: { A: String(uh[0]), B: String(uh[1]) } };
    const t2 = { v: 'KLM', s: { KL: d }, u: { K: String(uh[0]), M: String(uh[2]) } };
    const res = rozhodniPostup(t1, t2, 'm');
    return slovniP(
      id,
      u,
      `Tesař vyřezal dvě trojúhelníkové vzpěry. První má trám $AB$ dlouhý ${d} m a u jeho konců úhly $\\alpha = ${uh[0]}^\\circ$ a $\\beta = ${uh[1]}^\\circ$. Druhá má trám $KL$ dlouhý ${d} m, u $K$ úhel ${uh[0]}° a naproti trámu, u vrcholu $M$, úhel ${uh[2]}°. Jsou vzpěry shodné? Podle které věty?`,
      res,
      volba(MOZNOSTI_2, res.verdikt!),
      'U druhé vzpěry dopočítej třetí úhel. Součet úhlů v trojúhelníku je 180°.',
    );
  },
  // štít: úhel ze shodnosti
  (rr, id, u) => {
    const uh = nahodneUhly(rr);
    const res = dopocitejPostup(['ABC', 'DEF'], { v: 'ABC', u: { A: String(uh[0]), B: String(uh[1]) } }, 'F');
    return slovniP(
      id,
      u,
      `Chata má dva shodné trojúhelníkové štíty, $\\triangle ABC \\cong \\triangle DEF$. Na štítu $ABC$ změřil tesař úhly $\\alpha = ${uh[0]}^\\circ$ a $\\beta = ${uh[1]}^\\circ$. Jak velký je úhel $\\varphi$ u vrcholu $F$ druhého štítu?`,
      res,
      odpU(res.uhel!, [{ s: uh[0] * STUPEN, zprava: 'Vrcholu F odpovídá vrchol C, ne A.' }, { s: uh[1] * STUPEN, zprava: 'Vrcholu F odpovídá vrchol C, ne B.' }]),
      'Vrchol F je v zápisu na třetím místě. Odpovídá mu vrchol C, úhel u něj dopočítej.',
    );
  },
];

const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['odpovidajici', 0.34, odpovidajici],
    ['delka', 0.3, delkaZeZapisu],
    ['znacky', 0.36, zeZnacek],
  ],
  2: [
    ['rozhodni', 0.36, rozhodni2],
    ['zapis', 0.22, zapis],
    ['uhel', 0.24, uhelZeShodnosti],
    ['obvod', 0.18, obvod],
  ],
  3: [
    ['rozhodni', 0.24, rozhodni3],
    ['chybi', 0.16, chybiUdaj],
    ['dukaz', 0.2, dukaz],
    ['tvrzeni', 0.12, tvrzeni],
    ['slovni', 0.28, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `sh${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `sh3-slovni${i}-${seed}`, 3);
export { SITUACE, TVRZENI };
