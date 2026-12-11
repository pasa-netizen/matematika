// Generátor příkladů k tématu 2.47: procenta a promile.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-003 a MAT-MAT-005-ZV9-016):
//   Na začátku „Vysvětlí význam procent na příkladu.“, „Vyjádří vztah části a celku pomocí procent.“,
//              „Sestaví tabulku nebo grafické znázornění popisující situaci s poměrem a procenty.“
//   Na cestě   „Popíše a zdůvodní závislosti v řešeném problému.“
//   Splněno    „Řeší reálné problémy s procenty.“
// Na webu:
//   1 = Na začátku – část obrazce v procentech, převody procent na zlomek a desetinné číslo a zpět,
//       procentová část a počet procent s jednoduchými čísly (1 %, 10 %, 25 %, 50 % …)
//   2 = Na cestě   – procentová část, základ a počet procent v obecných slovních úlohách, promile,
//       převody s desetinnými procenty a promile
//   3 = Splněno    – zvýšení a snížení o daný počet procent, původní hodnota, o kolik procent,
//       dvě změny po sobě, slovní úlohy o více krocích (podle úloh ze sbírek, které uvádějí
//       Šteflíčková 2010 a Broncová 2026)

import {
  castPostup,
  k,
  oKolikPostup,
  pocetPostup,
  postupnaPostup,
  prevodPostup,
  puvodniPostup,
  texP,
  textP,
  zakladPostup,
  zmenaPostup,
  type Mira,
  type PruhZadani,
  type ReseniPr,
  type Smer,
} from './procenta.ts';
import { delR, kratR, minusR, plusR, r, rozvoj, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { des } from './desetinna.ts';
import { tvar } from './umernost.ts';
import type { Odpoved, Priklad, ReseniZobrazeni, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** desetinné číslo ze zápisu „0.25“ */
const d = (s: string | number) => {
  const [c, dd = ''] = String(s).split('.');
  return r(BigInt(c + dd), 10n ** BigInt(dd.length));
};
const mist = (x: R) => rozvoj(x)?.des.length ?? 99;
const jeCele = (x: R) => x.j === 1n;
const num = (x: R) => Number(x.c) / Number(x.j);
const STO = r(100);

// ---------------------------------------------------------------------------
// Odpovědi

/** Údaj s jednotkou (Kč, kg, %): stačí napsat číslo. */
const odpVel = (x: R, t: string, tex?: string): Odpoved => ({ typ: 'velicina', hodnota: strR(x), jednotka: t, tex: tex ?? `${texR(x)}\\ \\text{${t}}` });
const odpProc = (p: R, m: Mira = 'procento'): Odpoved => ({ typ: 'velicina', hodnota: strR(p), jednotka: m === 'procento' ? '%' : '‰', tex: texP(p, m) });
/** Číslo bez jednotky: v jakémkoli zápisu. */
const odpCislo = (x: R): Odpoved => ({ typ: 'hodnota', hodnota: { c: Number(x.c), j: Number(x.j) }, tex: texR(x) });

const NAP_CAST = 'Nejdřív spočítej 1 %: základ vyděl stem. Pak vynásob počtem procent. Nebo procenta zapiš desetinným číslem (20 % = 0,2) a násob základ.';
const NAP_ZAKLAD = 'Známá část je daný počet procent. Vyděl ji počtem procent (to je 1 %) a vynásob stem (to je 100 %, celý základ).';
const NAP_POCET = 'Vyděl část základem a výsledek převeď na setiny: 0,85 = 85 %. Nebo spočítej 1 % základu a zjisti, kolikrát se vejde do části.';
const NAP_ZMENA = 'Původní hodnota je 100 %. Po zvýšení o p % je nová hodnota (100 + p) %, po snížení (100 − p) % původní.';
const NAP_PUVODNI = 'Procenta se počítají z původní hodnoty. Nová hodnota je (100 + p) %, nebo (100 − p) % původní. Spočítej 1 % a pak 100 %.';
const NAP_OKOLIK = 'Spočítej rozdíl a vyděl ho PŮVODNÍ hodnotou. Výsledek převeď na procenta (0,25 = 25 %).';

/** Slovní příklad: zadání, úvaha, postup a odpověď. */
function slovni(id: string, u: Uroven, x: { text: string; uvaha?: string; res: ReseniZobrazeni; odpoved: Odpoved; jednotka?: string; napoveda: string; pruh?: PruhZadani }): Priklad {
  return { id, uroven: u, slovni: x.text, zadaniTex: x.res.zadaniTex, odpoved: x.odpoved, reseni: [{ nadpis: x.uvaha, reseni: x.res }], jednotka: x.jednotka, napoveda: x.napoveda, pruh: x.pruh };
}

/** Výsledek postupu s jinou závěrečnou rovností (jednotka v odpovědi). */
const zaver = (res: ReseniPr, zaverTex: string): ReseniPr => ({ ...res, zaverTex });

// ---------------------------------------------------------------------------
// Úroveň 1

/** Sítě: [řádky, sloupce]; jedno políčko je 100 % : (řádky · sloupce). */
const SITE: [number, number][] = [
  [10, 10],
  [10, 10],
  [5, 10],
  [4, 5],
  [5, 5],
  [2, 5],
];

function sit(r0: Rng, id: string, u: Uroven): Priklad {
  const [radky, sloupce] = r0.vyber(SITE);
  const N = radky * sloupce;
  const n = r0.cislo(1, N - 1);
  const jedno = delR(STO, r(N));
  const p = kratR(jedno, r(n));
  const res: ReseniZobrazeni = {
    zadaniTex: `\\frac{${n}}{${N}}`,
    kroky: [
      k(`Celý čtverec má ${N} stejných políček. Celek je 100 %, a tak jedno políčko je:`, `100\\,\\% : ${N} = ${texP(jedno)}`),
      k(`Vybarvených políček je ${n}:`, `${n} \\cdot ${texP(jedno)} = ${texP(p)}`),
      k('Jinak: vybarvená část je zlomek, převeď ho na setiny:', `\\frac{${n}}{${N}} = ${texR(delR(r(n), r(N)))} = ${texP(p)}`),
    ],
    zaverTex: `p = ${texP(p)}`,
  };
  return {
    id,
    uroven: u,
    pokyn: `Čtverec je rozdělený na ${N} stejných políček. Kolik procent čtverce je vybarveno?`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: odpProc(p),
    reseni: [{ reseni: res }],
    jednotka: '%',
    napoveda: N === 100 ? 'Každé políčko je jedna setina, tedy 1 %. Spočítej vybarvená políčka.' : `Celý čtverec je 100 %. Kolik procent je jedno políčko, když jich je ${N}?`,
    sit: { radky, sloupce, vybarveno: n },
  };
}

const PROCENTA_ZLOMEK = [50, 25, 75, 20, 40, 60, 80, 10, 30, 70, 90, 5, 1, 4, 15, 35, 45, 12, 24, 36, 2, 8];
const ZLOMKY_PROCENTA: [number, number][] = [
  [1, 2],
  [1, 4],
  [3, 4],
  [1, 5],
  [2, 5],
  [3, 5],
  [4, 5],
  [1, 10],
  [3, 10],
  [7, 10],
  [9, 10],
  [1, 20],
  [3, 20],
  [7, 20],
  [1, 25],
  [6, 25],
  [9, 50],
  [21, 50],
];

function prevod1(r0: Rng, id: string, u: Uroven): Priklad {
  const typ = r0.cislo(0, 3);
  if (typ === 0 || typ === 1) {
    const p = r(r0.vyber(PROCENTA_ZLOMEK));
    const res = prevodPostup({ typ: 'procenta', x: p, m: 'procento' });
    const h = res.hodnota;
    if (typ === 0) {
      return {
        id,
        uroven: u,
        pokyn: `Zapiš ${textP(p)} zlomkem v základním tvaru.`,
        zadaniTex: texP(p),
        odpoved: { typ: 'zlomek', hodnota: { c: Number(h.c), j: Number(h.j) } },
        reseni: [{ reseni: res }],
        napoveda: 'Procento je setina: 35 % = 35/100. Zlomek zkrať.',
      };
    }
    return {
      id,
      uroven: u,
      pokyn: `Zapiš ${textP(p)} desetinným číslem.`,
      zadaniTex: texP(p),
      odpoved: { typ: 'desetinne', hodnota: des(textR(h)) },
      reseni: [{ reseni: zaver(res, `${texP(p)} = ${texR(h)}`) }],
      napoveda: 'Procento je setina: 35 % = 0,35. Číslo vyděl stem.',
    };
  }
  if (typ === 2) {
    const h = delR(r(r0.cislo(1, 99)), r(r0.vyber([100, 100, 10, 1000])));
    if (mist(kratR(h, STO)) > 1) return prevod1(r0, id, u);
    const res = prevodPostup({ typ: 'desetinne', x: h });
    return { id, uroven: u, pokyn: `Zapiš desetinné číslo ${textR(h)} v procentech.`, zadaniTex: texR(h), odpoved: odpProc(res.procenta), reseni: [{ reseni: res }], jednotka: '%', napoveda: 'Celek, číslo 1, je 100 %. Desetinné číslo vynásob stem: 0,35 = 35 %.' };
  }
  const [c, j] = r0.vyber(ZLOMKY_PROCENTA);
  const res = prevodPostup({ typ: 'zlomek', x: r(c, j) });
  return { id, uroven: u, pokyn: `Zapiš zlomek $\\frac{${c}}{${j}}$ v procentech.`, zadaniTex: `\\frac{${c}}{${j}}`, odpoved: odpProc(res.procenta), reseni: [{ reseni: res }], jednotka: '%', napoveda: 'Rozšiř zlomek tak, aby měl ve jmenovateli 100. Čitatel je pak počet procent.' };
}

interface Kontext {
  /** text úlohy: z je základ, p počet procent */
  text: (z: string, p: string) => string;
  t: string;
  /** možné základy */
  z: number[];
}

const KONTEXT_CAST1: Kontext[] = [
  { text: (z, p) => `Bunda stojí ${z} Kč. Kolik korun je ${p} z její ceny?`, t: 'Kč', z: [400, 600, 800, 1200, 1600, 2000, 2400] },
  { text: (z, p) => `Cesta na chatu měří ${z} km. Ušli jste už ${p} cesty. Kolik kilometrů jste ušli?`, t: 'km', z: [20, 40, 60, 80, 100] },
  { text: (z, p) => `Provaz měří ${z} cm. Ustřihneš ${p} jeho délky. Kolik centimetrů ustřihneš?`, t: 'cm', z: [40, 60, 80, 120, 200, 300] },
  { text: (z, p) => `V sudu je ${z} l vody. Na zalévání spotřebuješ ${p} vody. Kolik litrů spotřebuješ?`, t: 'l', z: [100, 120, 200, 240, 400] },
  { text: (z, p) => `Kolik je ${p} z ${z}?`, t: '', z: [20, 40, 60, 80, 120, 200, 300, 500, 1000] },
];

function cast1(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const kx = r0.vyber(KONTEXT_CAST1);
    const z = r(r0.vyber(kx.z));
    const p = r(r0.vyber([1, 10, 20, 25, 50, 75, 5, 100, 200, 30, 40]));
    const res = castPostup(kx.t ? { x: z, t: kx.t } : { x: z }, p);
    if (!jeCele(res.vysl)) continue;
    return slovni(id, u, {
      text: kx.text(textR(z), textP(p)),
      res,
      odpoved: kx.t ? odpVel(res.vysl, kx.t) : odpCislo(res.vysl),
      jednotka: kx.t || undefined,
      napoveda: num(p) === 50 ? '50 % je polovina.' : num(p) === 25 ? '25 % je čtvrtina.' : num(p) === 10 ? '10 % je desetina: vyděl deseti.' : num(p) === 1 ? '1 % je setina: vyděl stem.' : NAP_CAST,
      pruh: { p: num(p), zaklad: `${textR(z)}${kx.t ? ` ${kx.t}` : ''}`, cast: '?' },
    });
  }
}

const KONTEXT_POCET1: { text: (c: string, z: string) => string; z: number[] }[] = [
  { text: (c, z) => `Test měl ${z} otázek. Správně jsi odpověděl/a na ${c}. Kolik procent otázek je to?`, z: [10, 20, 25, 50] },
  { text: (c, z) => `Ve třídě je ${z} žáků. Na výlet jich jelo ${c}. Kolik procent třídy jelo na výlet?`, z: [20, 25] },
  { text: (c, z) => `Ze ${z} semínek vyklíčilo ${c}. Kolik procent semínek vyklíčilo?`, z: [20, 50, 100, 200] },
  { text: (c, z) => `Kolik procent je ${c} z ${z}?`, z: [10, 20, 25, 50, 200, 300, 400, 500] },
];

function pocet1(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const kx = r0.vyber(KONTEXT_POCET1);
    const z = r0.vyber(kx.z);
    const c = r0.cislo(1, z - 1);
    const res = pocetPostup({ x: r(c) }, { x: r(z) });
    if (!jeCele(res.vysl)) continue;
    return slovni(id, u, { text: kx.text(String(c), String(z)), res, odpoved: odpProc(res.vysl), jednotka: '%', napoveda: z === 100 ? 'Ze sta je každý kus 1 %.' : `Kolik procent je jeden kus, když ${z} kusů je 100 %?` });
  }
}

// ---------------------------------------------------------------------------
// Úroveň 2

const KONTEXT_CAST: { text: (z: string, p: string) => string; t: string; z: number[]; p: string[]; cele?: boolean }[] = [
  { text: (z, p) => `Žehlička stojí ${z} Kč. Obchod na ni dává slevu ${p}. O kolik korun bude levnější?`, t: 'Kč', z: [1250, 890, 1490, 2400, 3600, 650], p: ['12', '15', '8', '30', '35', '6'] },
  { text: (z, p) => `V obci žije ${z} obyvatel. ${p} z nich jsou děti do 15 let. Kolik dětí do 15 let v obci žije?`, t: 'dětí', z: [1200, 2400, 850, 3500, 640], p: ['12', '15', '18', '16', '14'], cele: true },
  { text: (z, p) => `Pole má rozlohu ${z} ha. Pšenice roste na ${p} pole. Na kolika hektarech roste pšenice?`, t: 'ha', z: [40, 64, 120, 250, 36], p: ['35', '45', '12', '15', '65'] },
  { text: (z, p) => `Mléko obsahuje ${p} tuku. Kolik gramů tuku je v ${z} g mléka?`, t: 'g', z: [200, 250, 500, 1000, 400], p: ['1.5', '3.5', '0.5', '4'] },
  { text: (z, p) => `Vypočítej ${p} z ${z}.`, t: '', z: [48, 64, 125, 360, 750, 1240, 86], p: ['12', '35', '8', '2.5', '150', '120', '0.5', '45'] },
];

function cast2(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const kx = r0.vyber(KONTEXT_CAST);
    const z = r(r0.vyber(kx.z));
    const p = d(r0.vyber(kx.p));
    const res = castPostup(kx.t ? { x: z, t: kx.t } : { x: z }, p);
    if (mist(res.vysl) > 2 || (kx.cele && (!jeCele(res.vysl) || num(res.vysl) < 5))) continue;
    return slovni(id, u, { text: kx.text(textR(z), textP(p)), res, odpoved: kx.t ? odpVel(res.vysl, kx.t) : odpCislo(res.vysl), jednotka: kx.t || undefined, napoveda: NAP_CAST });
  }
}

const KONTEXT_ZAKLAD: { text: (c: string, p: string) => string; t: string; p: number[]; c: number[] }[] = [
  { text: (c, p) => `Házenkář dal v zápase ${c} gólů. To je ${p} jeho střel na bránu. Kolikrát vystřelil na bránu?`, t: 'střel', p: [60, 75, 40, 50, 30], c: [6, 9, 12, 15] },
  { text: (c, p) => `Jana už ušetřila ${c} Kč. To je ${p} ceny kola, které si chce koupit. Kolik kolo stojí?`, t: 'Kč', p: [20, 25, 40, 60, 15, 35], c: [900, 1200, 1500, 1800, 2100, 2400] },
  { text: (c, p) => `Po usušení zbylo z čerstvých hub ${c} g, to je ${p} jejich původní hmotnosti. Kolik vážily čerstvé houby?`, t: 'g', p: [10, 12, 15, 20], c: [60, 90, 120, 150, 180] },
  { text: (c, p) => `${p} z neznámého čísla je ${c}. Jaké je to číslo?`, t: '', p: [3, 4, 6, 8, 12, 15, 40, 120, 150, 250], c: [9, 12, 18, 24, 30, 36, 45, 60, 72] },
];

function zaklad2(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const kx = r0.vyber(KONTEXT_ZAKLAD);
    const p = r(r0.vyber(kx.p));
    const c = r(r0.vyber(kx.c));
    const res = zakladPostup(kx.t ? { x: c, t: kx.t } : { x: c }, p);
    if (mist(res.vysl) > 1 || (kx.t === 'střel' && !jeCele(res.vysl)) || (kx.t === 'Kč' && !jeCele(res.vysl))) continue;
    return slovni(id, u, {
      text: kx.text(textR(c), textP(p)),
      res,
      odpoved: kx.t ? odpVel(res.vysl, kx.t) : odpCislo(res.vysl),
      jednotka: kx.t || undefined,
      napoveda: NAP_ZAKLAD,
      pruh: { p: num(p), zaklad: '?', cast: `${textR(c)}${kx.t ? ` ${kx.t}` : ''}` },
    });
  }
}

const KONTEXT_POCET: { text: (c: string, z: string) => string; z: number[] }[] = [
  { text: (c, z) => `Alena získala v testu ${c} bodů ze ${z} možných. Kolik procent bodů získala?`, z: [40, 60, 80, 120, 50] },
  { text: (c, z) => `Zahradník zasel ${z} semen a vyklíčilo jich ${c}. Jaká byla klíčivost v procentech?`, z: [250, 400, 500, 800, 1200] },
  { text: (c, z) => `Škola má ${z} žáků, ${c} z nich dojíždí autobusem. Kolik procent žáků dojíždí?`, z: [240, 320, 400, 450, 600, 750] },
  { text: (c, z) => `Kolik procent je ${c} z ${z}?`, z: [16, 40, 64, 80, 125, 250, 320, 800] },
];

function pocet2(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const kx = r0.vyber(KONTEXT_POCET);
    const z = r0.vyber(kx.z);
    const c = r0.cislo(Math.ceil(z / 20), z - 1);
    const res = pocetPostup({ x: r(c) }, { x: r(z) });
    if (mist(res.vysl) > 1 || num(res.vysl) % 1 === 0 && z <= 25) continue;
    return slovni(id, u, { text: kx.text(String(c), String(z)), res, odpoved: odpProc(res.vysl), jednotka: '%', napoveda: NAP_POCET });
  }
}

function promile(r0: Rng, id: string, u: Uroven): Priklad {
  const typ = r0.cislo(0, 3);
  if (typ === 0) {
    // stoupání trati (Wikipedie: 20 ‰ = 20 m na 1 km)
    for (;;) {
      const p = r(r0.vyber([8, 10, 12, 15, 18, 20, 25]));
      const z = r(r0.vyber([500, 800, 1200, 1500, 2000, 2500, 3000]));
      const res = castPostup({ x: z, t: 'm' }, p, 'promile');
      if (mist(res.vysl) > 1) continue;
      return slovni(id, u, {
        text: `Železniční trať stoupá o ${textP(p, 'promile')}: na každých 1 000 m délky vystoupá o ${textR(p)} m. O kolik metrů vystoupá na úseku dlouhém ${textR(z)} m?`,
        res,
        odpoved: odpVel(res.vysl, 'm'),
        jednotka: 'm',
        napoveda: 'Promile je tisícina: 1 ‰ z délky je délka vydělená tisícem. Pak násob počtem promile.',
      });
    }
  }
  if (typ === 1) {
    for (;;) {
      const p = r(r0.vyber([2, 3, 4, 5, 6, 8, 12, 15]));
      const z = r(r0.vyber([2000, 4000, 5000, 12000, 25000, 60000]));
      const res = castPostup({ x: z, t: 'Kč' }, p, 'promile');
      if (!jeCele(res.vysl)) continue;
      return slovni(id, u, { text: `Kolik korun je ${textP(p, 'promile')} z ${textR(z)} Kč?`, res, odpoved: odpVel(res.vysl, 'Kč'), jednotka: 'Kč', napoveda: '1 ‰ je tisícina: vyděl základ tisícem. Pak vynásob počtem promile.' });
    }
  }
  if (typ === 2) {
    for (;;) {
      const z = r0.vyber([2000, 4000, 5000, 8000, 12000, 20000, 25000]);
      const p = r0.vyber([3, 4, 5, 6, 7, 8, 9, 11, 12]);
      const c = (z * p) / 1000;
      if (!Number.isInteger(c)) continue;
      const res = pocetPostup({ x: r(c) }, { x: r(z) }, 'promile');
      return slovni(id, u, {
        text: `Město má ${textR(r(z))} obyvatel. Za rok se v něm narodilo ${c} dětí. Kolik promile obyvatel to je?`,
        res,
        odpoved: odpProc(res.vysl, 'promile'),
        jednotka: '‰',
        napoveda: 'Promile jsou tisíciny. Vyděl část celkem a výsledek převeď na tisíciny: 0,009 = 9 ‰.',
      });
    }
  }
  // převod promile ↔ procenta
  const proc = r0.dalsi() < 0.5;
  const x = proc ? d(r0.vyber(['0.5', '0.3', '1.2', '2', '0.8', '1.5'])) : r(r0.vyber([5, 8, 12, 25, 40, 150]));
  const res = prevodPostup({ typ: 'procenta', x, m: proc ? 'procento' : 'promile' });
  const cil = proc ? kratR(x, r(10)) : delR(x, r(10));
  const krok = res.kroky.at(-1)!;
  return {
    id,
    uroven: u,
    pokyn: proc ? `Zapiš ${textP(x)} v promile.` : `Zapiš ${textP(x, 'promile')} v procentech.`,
    zadaniTex: texP(x, proc ? 'procento' : 'promile'),
    odpoved: odpProc(cil, proc ? 'promile' : 'procento'),
    reseni: [{ reseni: { zadaniTex: res.zadaniTex, kroky: [k(`Procento je setina, promile tisícina. Jedno procento je deset promile: $1\\,\\% = 10\\,\\text{‰}$. ${proc ? 'Procenta vynásob deseti.' : 'Promile vyděl deseti.'}`), krok], zaverTex: krok.latex! } }],
    jednotka: proc ? '‰' : '%',
    napoveda: '1 % = 10 ‰. Z procent na promile násob deseti, z promile na procenta děl deseti.',
  };
}

function prevod2(r0: Rng, id: string, u: Uroven): Priklad {
  const typ = r0.cislo(0, 1);
  if (typ === 0) {
    const p = d(r0.vyber(['4.5', '12.5', '0.5', '2.5', '0.8', '7.5', '150', '120', '1.2']));
    const res = prevodPostup({ typ: 'procenta', x: p, m: 'procento' });
    return {
      id,
      uroven: u,
      pokyn: `Zapiš ${textP(p)} desetinným číslem.`,
      zadaniTex: texP(p),
      odpoved: { typ: 'desetinne', hodnota: des(textR(res.hodnota)) },
      reseni: [{ reseni: zaver(res, `${texP(p)} = ${texR(res.hodnota)}`) }],
      napoveda: 'Procento je setina: vyděl stem, tedy posuň desetinnou čárku o dvě místa doleva.',
    };
  }
  const [c, j] = r0.vyber([[1, 8], [3, 8], [5, 8], [7, 8], [1, 16], [3, 40], [7, 40], [11, 40], [5, 4], [3, 2], [7, 5], [9, 16]] as [number, number][]);
  const res = prevodPostup({ typ: 'zlomek', x: r(c, j) });
  return { id, uroven: u, pokyn: `Zapiš zlomek $\\frac{${c}}{${j}}$ v procentech.`, zadaniTex: `\\frac{${c}}{${j}}`, odpoved: odpProc(res.procenta), reseni: [{ reseni: res }], jednotka: '%', napoveda: 'Vyděl čitatele jmenovatelem a desetinné číslo vynásob stem.' };
}

// ---------------------------------------------------------------------------
// Úroveň 3

const ZBOZI: [string, string, string][] = [
  // [1. pád, 4. pád zájmena, koncovka slovesa]
  ['bunda', 'ji', 'a'],
  ['kolo', 'ho', 'o'],
  ['televize', 'ji', 'a'],
  ['pračka', 'ji', 'a'],
  ['mobil', 'ho', ''],
  ['stan', 'ho', ''],
];
const velke = (s: string) => s[0].toUpperCase() + s.slice(1);

function zmena3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const typ = r0.cislo(0, 2);
    const smer: Smer = typ === 0 ? 'sniz' : 'zvys';
    const z = r(r0.vyber(typ === 2 ? [1200, 2500, 3600, 4800, 15000, 24000] : [890, 1250, 2400, 3600, 4990, 12000, 650, 1490]));
    const p = r(r0.vyber(typ === 2 ? [4, 5, 8, 12, 15] : [5, 8, 12, 15, 20, 25, 30, 35, 40]));
    const t = typ === 2 ? 'obyvatel' : 'Kč';
    const res = zmenaPostup({ x: z, t }, p, smer);
    if (mist(res.vysl) > (typ === 2 ? 0 : 2)) continue;
    const [nazev, ho, a] = r0.vyber(ZBOZI);
    const text =
      typ === 0
        ? `${velke(nazev)} stál${a} ${textR(z)} Kč. Ve výprodeji ${ho} zlevnili o ${textP(p)}. Kolik korun stojí teď?`
        : typ === 1
          ? `Roční předplatné časopisu stálo ${textR(z)} Kč. Vydavatel ho zdražil o ${textP(p)}. Kolik korun stojí předplatné teď?`
          : `Město mělo ${textR(z)} obyvatel. Za deset let se počet obyvatel zvýšil o ${textP(p)}. Kolik obyvatel má město teď?`;
    return slovni(id, u, { text, res, odpoved: odpVel(res.vysl, t), jednotka: t, napoveda: NAP_ZMENA });
  }
}

function puvodni3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const typ = r0.cislo(0, 3);
    if (typ === 3) {
      // hrozny a rozinky (Broncová): ztratily p % hmotnosti
      const p = r(r0.vyber([75, 80, 70]));
      const nova = r(r0.vyber([150, 200, 250, 300, 400]));
      const res = puvodniPostup({ x: nova, t: 'g' }, p, 'sniz');
      if (!jeCele(res.vysl)) continue;
      return slovni(id, u, {
        text: `Hrozny se usušily na rozinky a ztratily přitom ${textP(p)} své hmotnosti. Rozinky váží ${textR(nova)} g. Kolik vážily čerstvé hrozny?`,
        uvaha: `Rozinky jsou to, co zbylo: $100\\,\\% - ${texP(p)} = ${texP(minusR(STO, p))}$ hmotnosti hroznů.`,
        res,
        odpoved: odpVel(res.vysl, 'g'),
        jednotka: 'g',
        napoveda: NAP_PUVODNI,
      });
    }
    if (typ === 2) {
      // zvýšení o p % na danou hodnotu (Broncová: o 25 % na 100 → 80)
      const p = r(r0.vyber([5, 10, 20, 25, 50]));
      const puvodne = r(r0.vyber([120, 160, 200, 240, 280, 320, 400, 480]));
      const nova = kratR(puvodne, delR(plusR(STO, p), STO));
      if (!jeCele(nova)) continue;
      const res = puvodniPostup({ x: nova, t: 'žáků' }, p, 'zvys');
      return slovni(id, u, { text: `Počet žáků školy se zvýšil o ${textP(p)}. Teď má škola ${textR(nova)} žáků. Kolik žáků měla původně?`, res, odpoved: odpVel(res.vysl, 'žáků'), jednotka: 'žáků', napoveda: NAP_PUVODNI });
    }
    const smer: Smer = typ === 1 ? 'zvys' : 'sniz';
    const p = r(r0.vyber(smer === 'sniz' ? [10, 15, 20, 25, 30, 40] : [10, 20, 25, 50, 5]));
    const q = smer === 'zvys' ? plusR(STO, p) : minusR(STO, p);
    const z = r(r0.vyber([400, 600, 800, 1200, 1600, 2000, 2400, 3000, 4800]));
    const nova = kratR(z, delR(q, STO));
    if (!jeCele(nova)) continue;
    const res = puvodniPostup({ x: nova, t: 'Kč' }, p, smer);
    const [nazev, , a] = r0.vyber(ZBOZI);
    const text =
      smer === 'sniz'
        ? `Po slevě ${textP(p)} stojí ${nazev} ${textR(nova)} Kč. Kolik korun stál${a} před slevou?`
        : `Po zdražení o ${textP(p)} stojí lístek na koncert ${textR(nova)} Kč. Kolik korun stál před zdražením?`;
    return slovni(id, u, { text, res, odpoved: odpVel(res.vysl, 'Kč'), jednotka: 'Kč', napoveda: NAP_PUVODNI });
  }
}

function oKolik3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const typ = r0.cislo(0, 2);
    const a = r(r0.vyber(typ === 0 ? [8, 10, 12, 15, 16, 20, 24, 25, 40] : typ === 1 ? [400, 500, 650, 800, 1200, 1500, 2000] : [20, 25, 40, 50, 80]));
    const p = r(r0.vyber([5, 10, 15, 20, 25, 30, 40, 50, 60, 75]));
    const smer: Smer = typ === 0 ? 'zvys' : typ === 1 ? 'sniz' : r0.dalsi() < 0.5 ? 'zvys' : 'sniz';
    const b = kratR(a, delR(smer === 'zvys' ? plusR(STO, p) : minusR(STO, p), STO));
    if (!jeCele(b) || b.c === 0n) continue;
    const res = oKolikPostup({ x: a, t: typ === 2 ? 'kg' : 'Kč' }, { x: b, t: typ === 2 ? 'kg' : 'Kč' });
    const text =
      typ === 0
        ? `Lízátko stálo ${textR(a)} Kč. Teď stojí ${textR(b)} Kč. O kolik procent zdražilo?`
        : typ === 1
          ? `Halenka stála ${textR(a)} Kč, po zlevnění stojí ${textR(b)} Kč. O kolik procent ji zlevnili?`
          : `Pes vážil ${textR(a)} kg, teď váží ${textR(b)} kg. O kolik procent se jeho hmotnost ${smer === 'zvys' ? 'zvýšila' : 'snížila'}?`;
    return slovni(id, u, { text, res, odpoved: odpProc(res.vysl), jednotka: '%', napoveda: NAP_OKOLIK });
  }
}

function postupna3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const z = r(r0.vyber([2000, 4000, 4400, 5000, 8000, 8600, 10000, 12000]));
    const a = r0.vyber([10, 20, 25, 30, 50]);
    const b = r0.vyber([10, 20, 25, 30, 40]);
    const typ = r0.cislo(0, 2);
    const zmeny = typ === 0 ? [r(a), r(-b)] : typ === 1 ? [r(-a), r(-b)] : [r(a), r(-a)];
    const ptam = r0.dalsi() < 0.5 ? 'procenta' : 'hodnota';
    const res = postupnaPostup({ x: z, t: 'Kč' }, zmeny, ptam);
    if (!jeCele(res.hodnota) || mist(res.vysl) > 2 || res.celkem.c === STO.c * res.celkem.j) continue;
    const textZm = (x: R) => (x.c > 0n ? `zdražili o ${textP(x)}` : `zlevnili o ${textP(r(-x.c, x.j))}`);
    const nizsi = num(res.celkem) < 100;
    const otazka = ptam === 'hodnota' ? 'Kolik korun stojí teď?' : `O kolik procent je teď ${nizsi ? 'levnější' : 'dražší'} než na začátku?`;
    return slovni(id, u, {
      text: `Rádio stálo ${textR(z)} Kč. Nejdřív ho ${textZm(zmeny[0])}, potom ${textZm(zmeny[1])} z nové ceny. ${otazka}`,
      uvaha: 'Každá změna se počítá z ceny, která platila před ní. Druhá změna tedy má jiný základ než první.',
      res,
      odpoved: ptam === 'hodnota' ? odpVel(res.hodnota, 'Kč') : odpProc(res.vysl),
      jednotka: ptam === 'hodnota' ? 'Kč' : '%',
      napoveda: 'Počítej postupně: nejdřív cenu po první změně, z ní pak druhou změnu. Zdražení o 20 % je násobení 1,2, sleva 20 % násobení 0,8.',
    });
  }
}

/** Slovní úlohy o více krocích (podle úloh ze sbírek uvedených u Šteflíčkové). */
const SLOVNI: ((r0: Rng) => { text: string; uvaha?: string; res: ReseniZobrazeni; odpoved: Odpoved; jednotka?: string; napoveda: string } | null)[] = [
  // jablka se slevou nad 50 kg (Odvárko, Kadleček)
  (r0) => {
    const kg = r0.cislo(51, 80);
    const cena = r0.vyber([12, 15, 18, 20, 24]);
    const p = r(r0.vyber([5, 10, 8]));
    const zaklad = r(kg * cena);
    const res = zmenaPostup({ x: zaklad, t: 'Kč' }, p, 'sniz');
    if (mist(res.vysl) > 2) return null;
    return {
      text: `Kilogram jablek stojí ${cena} Kč. Kdo koupí víc než 50 kg, dostane slevu ${textP(p)} z ceny. Pan Dvořák koupil ${kg} kg jablek. Kolik korun zaplatí?`,
      uvaha: `Pan Dvořák koupil víc než 50 kg, a tak dostane slevu. Cena bez slevy je $${kg} \\cdot ${cena} = ${texR(zaklad)}$ Kč, to je základ.`,
      res,
      odpoved: odpVel(res.vysl, 'Kč'),
      jednotka: 'Kč',
      napoveda: 'Nejdřív spočítej cenu bez slevy (kilogramy krát cena kilogramu). Po slevě zaplatí (100 − p) % této ceny.',
    };
  },
  // Jana má o d bodů víc a q % Honzových bodů (Zhouf a kol.)
  (r0) => {
    const p = r(r0.vyber([20, 25, 50, 40]));
    const dd = r(r0.vyber([3, 4, 5, 6, 8, 10]));
    const res = zakladPostup({ x: dd, t: 'bodů' }, p);
    if (!jeCele(res.vysl)) return null;
    const honza = res.vysl;
    const jana = plusR(honza, dd);
    const celkem = plusR(honza, jana);
    return {
      text: `V soutěži získala Jana o ${textR(dd)} ${tvar(dd, ['bod', 'body', 'bodů'])} víc než Honza. Měla tak ${textP(plusR(STO, p))} Honzových bodů. Kolik bodů získali oba dohromady?`,
      uvaha: `Honzovy body jsou základ (100 %). Jana má o $${texP(plusR(STO, p))} - 100\\,\\% = ${texP(p)}$ víc, a těch ${textP(p)} je právě ${textR(dd)} ${tvar(dd, ['bod', 'body', 'bodů'])}.`,
      res: { ...res, kroky: [...res.kroky, k('Honza má tolik bodů, kolik vyšel základ. Jana o ty body víc. Dohromady:', `${texR(honza)} + ${texR(jana)} = ${texR(celkem)}`)], zaverTex: `${texR(honza)} + ${texR(jana)} = ${texR(celkem)}\\ \\text{bodů}` },
      odpoved: odpVel(celkem, 'bodů'),
      jednotka: 'bodů',
      napoveda: 'Rozdíl bodů odpovídá rozdílu procent (např. 125 % − 100 % = 25 %). Z něj spočítej Honzovy body (100 %).',
    };
  },
  // dva počty procent ze stejného základu (Husar): p2 % je o n víc než p1 %
  (r0) => {
    const p1 = r0.vyber([15, 18, 22, 27, 30, 35]);
    const rozdil = r0.vyber([4, 5, 6, 8, 10]);
    const p2 = p1 + rozdil;
    const n = r0.vyber([8, 10, 12, 15, 18, 20]);
    const res = zakladPostup({ x: r(n), t: 'kartiček' }, r(rozdil));
    if (!jeCele(res.vysl)) return null;
    return {
      text: `${p1} % Tomových kartiček s hokejisty je o ${n} méně než ${p2} % jeho kartiček. Kolik kartiček má Tom?`,
      uvaha: `Obě procenta jsou ze stejného základu. Rozdíl $${texP(r(p2))} - ${texP(r(p1))} = ${texP(r(rozdil))}$ je právě ${n} kartiček.`,
      res,
      odpoved: odpVel(res.vysl, 'kartiček'),
      jednotka: 'kartiček',
      napoveda: 'Odečti procenta: rozdíl procent odpovídá rozdílu kartiček. Pak spočítej 100 %.',
    };
  },
  // pokles na q % o n (Koman a kol.: děti 75 %, pokles o 30 000)
  (r0) => {
    const q = r0.vyber([75, 80, 90, 60]);
    const n = r0.vyber([3000, 4000, 6000, 12000, 30000]);
    const res = zakladPostup({ x: r(n), t: 'dětí' }, r(100 - q));
    if (!jeCele(res.vysl)) return null;
    const nove = kratR(res.vysl, delR(r(q), STO));
    return {
      text: `Počet narozených dětí v jedné zemi klesl za několik let na ${q} % původního počtu. Pokles byl o ${textR(r(n))} dětí. Kolik dětí se narodilo na konci tohoto období?`,
      uvaha: `Pokles je $100\\,\\% - ${texP(r(q))} = ${texP(r(100 - q))}$ původního počtu a to je ${textR(r(n))} dětí. Nejdřív spočítáme původní počet (100 %), pak ${q} % z něj.`,
      res: { ...res, kroky: [...res.kroky, k(`Na konci se narodilo ${q} % původního počtu:`, `${texP(r(q))} \\text{ z } ${texR(res.vysl)} = ${texR(nove)}`)], zaverTex: `x = ${texR(nove)}\\ \\text{dětí}` },
      odpoved: odpVel(nove, 'dětí'),
      jednotka: 'dětí',
      napoveda: 'Pokles v procentech je 100 % minus nový stav. Z poklesu spočítej původní počet a z něj nový.',
    };
  },
  // kroužky: kolik žáků nechodí do žádného
  (r0) => {
    const z = r0.vyber([20, 24, 25, 28, 30]);
    const a = r0.vyber([20, 25, 30, 40, 50]);
    const b = r0.vyber([10, 15, 20, 25]);
    const zbytek = 100 - a - b;
    if (zbytek <= 0) return null;
    const res = castPostup({ x: r(z), t: 'žáků' }, r(zbytek));
    const ca = (z * a) / 100;
    const cb = (z * b) / 100;
    if (!jeCele(res.vysl) || !Number.isInteger(ca) || !Number.isInteger(cb)) return null;
    return {
      text: `Ve třídě je ${z} žáků. ${a} % z nich chodí do sportovního kroužku a ${b} % do hudebního. Do obou nechodí nikdo. Kolik žáků nechodí do žádného z těchto kroužků?`,
      uvaha: `Do kroužků chodí $${texP(r(a))} + ${texP(r(b))} = ${texP(r(a + b))}$ třídy, a tak do žádného $100\\,\\% - ${texP(r(a + b))} = ${texP(r(zbytek))}$.`,
      res,
      odpoved: odpVel(res.vysl, 'žáků'),
      jednotka: 'žáků',
      napoveda: 'Sečti procenta obou kroužků a odečti je od 100 %. Pak spočítej tolik procent z počtu žáků.',
    };
  },
  // úspory: kolik ještě chybí
  (r0) => {
    const cena = r0.vyber([3600, 4800, 6000, 7200, 9000]);
    const p = r0.vyber([25, 35, 40, 45, 60, 65]);
    const res = castPostup({ x: r(cena), t: 'Kč' }, r(100 - p));
    if (!jeCele(res.vysl)) return null;
    return {
      text: `Kolo stojí ${textR(r(cena))} Kč. Petr už má našetřeno ${p} % ceny. Kolik korun mu ještě chybí?`,
      uvaha: `Chybí mu $100\\,\\% - ${texP(r(p))} = ${texP(r(100 - p))}$ ceny.`,
      res,
      odpoved: odpVel(res.vysl, 'Kč'),
      jednotka: 'Kč',
      napoveda: 'Chybějící část je 100 % minus to, co už má. Spočítej tolik procent z ceny.',
    };
  },
];

function slovni3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(SLOVNI)(r0);
    if (x) return slovni(id, u, x);
  }
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'sit' | 'prevod1' | 'cast1' | 'pocet1' | 'cast' | 'zaklad' | 'pocet' | 'promile' | 'prevod2' | 'zmena' | 'puvodni' | 'oKolik' | 'postupna' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { sit, prevod1, cast1, pocet1 },
  2: { cast: cast2, zaklad: zaklad2, pocet: pocet2, promile, prevod2 },
  3: { zmena: zmena3, puvodni: puvodni3, oKolik: oKolik3, postupna: postupna3, slovni: slovni3 },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['sit', 0.25], ['prevod1', 0.25], ['cast1', 0.28], ['pocet1', 0.22]],
  2: [['cast', 0.24], ['zaklad', 0.24], ['pocet', 0.22], ['promile', 0.18], ['prevod2', 0.12]],
  3: [['zmena', 0.2], ['puvodni', 0.2], ['oKolik', 0.18], ['postupna', 0.17], ['slovni', 0.25]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const tt = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [kk, v] of VAHY[uroven]) {
      s += v;
      if (tt < s) {
        typ = kk;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `pr${uroven}-${typ}-${seed}`, uroven);
}
