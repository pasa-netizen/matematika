// Generátor příkladů k tématu 2.45: poměr, rozdělení v poměru, měřítko plánu a mapy.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-016):
//   Na začátku „Sestaví tabulku nebo grafické znázornění popisující situaci s poměrem a procenty.“
//   Na cestě   „Popíše a zdůvodní závislosti v řešeném problému.“
//   Splněno    „Řeší reálné problémy pomocí poměru a úměry.“, „Zapíše podíl jako dva stejné poměry
//              a modeluje proporcionální vztah.“
//   Minimální doporučená úroveň: „Řeší jednoduché úlohy pomocí poměru a procent.“
// Na webu:
//   1 = Na začátku – poměr ze situace, základní tvar (celá čísla), doplnění chybějícího členu,
//       rozdělení celku na dílky (s obrázkem), druhá část ze známé části (recept, míchání)
//   2 = Na cestě   – základní tvar s desetinnými čísly, zlomky, jednotkami a tři členy, zvětšení
//       a zmenšení v poměru, rovnost poměrů, měřítko (skutečná vzdálenost a vzdálenost na mapě),
//       rozdělení v postupném poměru
//   3 = Splněno    – úměra s neznámým členem, určení měřítka (i zvětšení), spojení poměrů do
//       postupného, celek nebo část ze známé části či rozdílu, slovní úlohy z reálného života

import {
  dilPostup,
  doplnPostup,
  mapaPostup,
  nsdB,
  rovnostPostup,
  rozdelPostup,
  skutecnostPostup,
  spojPostup,
  texPomer,
  umeraPostup,
  urcitPostup,
  zakladniKroky,
  zakladniTvar,
  zmenaPostup,
  type Clen,
  type DilkyZadani,
  type Kus,
  type Meritko,
  type ReseniPom,
} from './pomer.ts';
import { delR, kratR, plusR, porovnejR, r, rovnaR, rozvoj, strR, texR, textR, zalom, type R } from './mocniny-deseti.ts';
import { jednotka, texU, textU, type Jednotka } from './jednotky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import type { Krok } from './zlomky.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

const k = (popis: string, latex?: string): Krok => (latex ? { popis, latex: zalom(latex, 22) } : { popis });
const n = (x: number) => r(x);
/** desetinné číslo ze zápisu „0.25“ */
const d = (s: string) => {
  const [c, des = ''] = s.split('.');
  return r(BigInt(c + des), 10n ** BigInt(des.length));
};
const mist = (x: R) => rozvoj(x)?.des.length ?? 99;
const dilu = (q: number) => (q === 1 ? 'díl' : q <= 4 ? 'díly' : 'dílů');

// ---------------------------------------------------------------------------
// Odpovědi

const odpPomer = (xs: R[], meritko = false): Odpoved => ({ typ: 'pomer', hodnoty: xs.map(strR), meritko, tex: texPomer(xs) });
const odpCasti = (xs: R[]): Odpoved => ({ typ: 'casti', hodnoty: xs.map(strR), tex: xs.map((x) => texR(x)).join(';\\ ') });
const odpHodnota = (x: R): Odpoved => ({ typ: 'hodnota', hodnota: { c: Number(x.c), j: Number(x.j) }, tex: texR(x) });
/** Údaj s jednotkou: id z jednotky.ts (cm, km, l, m2), nebo jen text (Kč, g, kg). */
function odpVel(x: R, j: string): Odpoved {
  let tex: string;
  try {
    tex = texU(x, jednotka(j));
  } catch {
    tex = `${texR(x)}\\ \\text{${j}}`;
  }
  return { typ: 'velicina', hodnota: strR(x), jednotka: j, tex };
}
/** Závěr postupu doplněný o jednotku, aby odpovídal odpovědi (12 → 12 Kč). */
function sJednotkou(res: ReseniPom, o: Odpoved): ReseniPom {
  if (o.typ !== 'velicina' || res.zaverTex.endsWith(` ${o.tex}`)) return res;
  const jedn = o.tex.slice(o.tex.indexOf('\\ ') + 2);
  return { ...res, zaverTex: `${res.zaverTex}\\ ${jedn}` };
}

const NAP_ZAKLADNI = 'Najdi největší společný dělitel členů a vyděl jím všechny členy. V základním tvaru jsou nesoudělná přirozená čísla.';
const NAP_ROZDEL = 'Sečti členy poměru, to je počet dílků. Celek vyděl počtem dílků a dostaneš jeden dílek. Každá část má tolik dílků, kolik je její člen.';
const NAP_MERITKO = '1 : 50 000 znamená, že 1 cm na mapě je 50 000 cm ve skutečnosti. Skutečná vzdálenost je tolikrát větší. 1 m = 100 cm, 1 km = 100 000 cm.';

/** Nesoudělná dvojice (p, q), p ≠ q, obě nejvýš max. */
function dvojice(r0: Rng, max = 9, min = 1): [number, number] {
  for (;;) {
    const p = r0.cislo(min, max);
    const q = r0.cislo(min, max);
    if (p !== q && nsdB(BigInt(p), BigInt(q)) === 1n) return [p, q];
  }
}
/** Nesoudělná trojice (aspoň dvě různá čísla). */
function trojice(r0: Rng, max = 7): [number, number, number] {
  for (;;) {
    const t: [number, number, number] = [r0.cislo(1, max), r0.cislo(1, max), r0.cislo(1, max)];
    if (new Set(t).size >= 2 && t.map(BigInt).reduce((a, b) => nsdB(a, b)) === 1n) return t;
  }
}

function priklad(id: string, u: Uroven, res: ReseniPom, odpoved: Odpoved, napoveda: string, dalsi: Partial<Priklad> = {}): Priklad {
  return { id, uroven: u, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], napoveda, ...dalsi };
}

/** Slovní úloha: zadání, úvaha nad postupem, postup a odpověď. */
interface Slovni {
  text: string;
  uvaha: string;
  res: ReseniPom;
  odpoved: Odpoved;
  jednotka?: string;
  napoveda: string;
  dilky?: DilkyZadani;
}
function slovniPriklad(id: string, u: Uroven, x: Slovni): Priklad {
  return {
    id,
    uroven: u,
    slovni: x.text,
    zadaniTex: x.res.zadaniTex,
    odpoved: x.odpoved,
    reseni: [{ nadpis: x.uvaha, reseni: sJednotkou(x.res, x.odpoved) }],
    jednotka: x.jednotka,
    napoveda: x.napoveda,
    dilky: x.dilky,
  };
}

// ---------------------------------------------------------------------------
// Úroveň 1

const SITUACE: { text: (a: number, b: number, obracene: boolean) => string; max: number }[] = [
  { max: 32, text: (a, b, o) => `Ve třídě je ${a} dívek a ${b} chlapců. V jakém poměru jsou ${o ? 'chlapci k dívkám' : 'dívky k chlapcům'}?` },
  { max: 40, text: (a, b, o) => `V košíku je ${a} jablek a ${b} hrušek. V jakém poměru jsou ${o ? 'hrušky k jablkům' : 'jablka k hruškám'}?` },
  { max: 60, text: (a, b, o) => `Na parkovišti stojí ${a} aut a ${b} motorek. V jakém poměru jsou ${o ? 'motorky k autům' : 'auta k motorkám'}?` },
  { max: 90, text: (a, b, o) => `Jana přečetla ${a} stran, Petr ${b} stran. V jakém poměru jsou počty přečtených stran ${o ? 'Petra a Jany' : 'Jany a Petra'}?` },
  { max: 60, text: (a, b, o) => `Úsečka AB měří ${a} cm, úsečka CD ${b} cm. V jakém poměru jsou délky ${o ? 'CD : AB' : 'AB : CD'}?` },
  { max: 40, text: (a, b, o) => `Tým za sezónu ${a} zápasů vyhrál a ${b} prohrál, remízy nebyly. V jakém poměru jsou ${o ? 'prohry k výhrám' : 'výhry k prohrám'}?` },
];

function zapis(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SITUACE);
  let a: number;
  let b: number;
  for (;;) {
    const [p, q] = dvojice(r0, 7);
    const m = r0.cislo(2, 12);
    a = p * m;
    b = q * m;
    if (a + b <= s.max) break;
  }
  const obracene = r0.dalsi() < 0.35;
  const xs = obracene ? [n(b), n(a)] : [n(a), n(b)];
  const z = zakladniKroky(xs.map((x) => ({ x })));
  const res: ReseniPom = {
    zadaniTex: texPomer(xs),
    kroky: [k(`Zapiš čísla ve stejném pořadí, v jakém jsou v otázce${obracene ? ' (pozor, v otázce je pořadí obrácené než ve větě)' : ''}:`, texPomer(xs)), ...z.kroky],
    zaverTex: `${texPomer(xs)} = ${texPomer(z.vysl)}`,
    pomer: z.vysl,
  };
  return {
    id,
    uroven: u,
    slovni: `${s.text(a, b, obracene)} Poměr zapiš v základním tvaru.`,
    zadaniTex: res.zadaniTex,
    odpoved: odpPomer(z.vysl),
    reseni: [{ reseni: res }],
    napoveda: 'Čísla zapiš v pořadí, v jakém jsou v otázce, a odděl je dvojtečkou. Pak poměr zkrať největším společným dělitelem.',
  };
}

function zakladni1(r0: Rng, id: string, u: Uroven): Priklad {
  const [p, q] = dvojice(r0, 9);
  const m = r0.cislo(2, 12);
  const xs = [n(p * m), n(q * m)];
  const z = zakladniKroky(xs.map((x) => ({ x })));
  const res: ReseniPom = { zadaniTex: texPomer(xs), kroky: z.kroky, zaverTex: `${texPomer(xs)} = ${texPomer(z.vysl)}`, pomer: z.vysl };
  return priklad(id, u, res, odpPomer(z.vysl), NAP_ZAKLADNI, { pokyn: 'Uprav poměr na základní tvar.' });
}

function dopln(r0: Rng, id: string, u: Uroven): Priklad {
  const [p, q] = dvojice(r0, 9);
  const m = r0.cislo(2, 9);
  const rozsir = r0.dalsi() < 0.6;
  const zakl = [n(p), n(q)];
  const vets = [n(p * m), n(q * m)];
  const [pomer, cil] = rozsir ? [zakl, vets] : [vets, zakl];
  const hledany = r0.cislo(0, 1);
  const novy = cil.map((x, i) => (i === hledany ? null : x));
  const res = doplnPostup(pomer, novy);
  return priklad(id, u, res, { typ: 'cislo', hodnota: Number(cil[hledany].c) }, 'Zjisti, kolikrát se změnil známý člen. Poměr se rozšiřuje i krátí tak, že se všechny členy vynásobí (vydělí) stejným číslem.', {
    pokyn: 'Doplň chybějící člen tak, aby se poměry rovnaly.',
    zobrazeniTex: `${texPomer(pomer)} = ${novy.map((x) => (x ? texR(x) : '\\;?\\;')).join(' : ')}`,
  });
}

const DELENI: { text: (c: string, p: string, jm: string[]) => string; jmena: string[]; jednotka?: string; dilek: number[] }[] = [
  { text: (c, p, j) => `${j[0]} a ${j[1]} si rozdělili ${c} kuliček v poměru ${p}. Kolik kuliček dostal každý? Napiš obě čísla v pořadí ${j[0]}; ${j[1]}.`, jmena: ['Petr', 'Pavel'], dilek: [2, 3, 4, 5, 6, 7, 8] },
  { text: (c, p, j) => `Babička dala ${c} Kč vnoučatům ${j[0]} a ${j[1]} a řekla, ať si je rozdělí v poměru ${p}. Kolik korun dostane každé? Napiš obě částky v pořadí ${j[0]}; ${j[1]}.`, jmena: ['Ema', 'Ondra'], jednotka: 'Kč', dilek: [10, 20, 25, 50, 100] },
  { text: (c, p) => `Rozděl číslo ${c} v poměru ${p}. Napiš obě části oddělené středníkem.`, jmena: ['1. část', '2. část'], dilek: [3, 4, 6, 7, 8, 9, 11, 12, 15] },
  { text: (c, p, j) => `Tyč dlouhá ${c} cm se rozřízne v poměru ${p}. Jak dlouhé budou obě části? Napiš je v pořadí ${j[0]}; ${j[1]}.`, jmena: ['kratší', 'delší'], jednotka: 'cm', dilek: [2, 3, 4, 5, 6, 10] },
];

function rozdel1(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(DELENI);
  let [p, q] = dvojice(r0, 7);
  while (p + q > 10) [p, q] = dvojice(r0, 7);
  if (s.jmena[0] === 'kratší' && p > q) [p, q] = [q, p];
  const dil = r0.vyber(s.dilek);
  const celek = n((p + q) * dil);
  const res = rozdelPostup(celek, [n(p), n(q)]);
  const jedn = s.jednotka ? ` ${s.jednotka}` : '';
  return slovniPriklad(id, u, {
    text: s.text(textR(celek), `${p} : ${q}`, s.jmena),
    uvaha: `Celek ${textR(celek)}${jedn} rozdělíme na ${p + q} stejných dílků: ${s.jmena[0]} dostane ${p}, ${s.jmena[1]} ${q}.`,
    res,
    odpoved: odpCasti(res.casti!),
    napoveda: NAP_ROZDEL,
    dilky: { cleny: [p, q], popisky: s.jmena, celek: `${textR(celek)}${jedn}` },
  });
}

const MICHANI: { text: (p: number, q: number, x: string) => string; nazvy: [string, string]; jednotka: string; hodnoty: number[]; pqs: [number, number][] }[] = [
  { text: (p, q, x) => `Sirup se ředí vodou v poměru ${p} : ${q} (sirup : voda). Kolik mililitrů vody přidáš k ${x} ml sirupu?`, nazvy: ['sirup', 'voda'], jednotka: 'ml', hodnoty: [20, 30, 40, 50, 60, 80, 100], pqs: [[1, 4], [1, 5], [1, 6], [1, 7], [1, 8], [1, 9], [2, 7]] },
  { text: (p, q, x) => `Na omítku se míchá cement a písek v poměru ${p} : ${q}. Kolik kilogramů písku je potřeba na ${x} kg cementu?`, nazvy: ['cement', 'písek'], jednotka: 'kg', hodnoty: [5, 10, 15, 20, 25, 50], pqs: [[1, 3], [1, 4], [1, 5], [2, 5], [2, 7]] },
  { text: (p, q, x) => `Na palačinky se dává mouka a mléko v poměru ${p} : ${q} (gramy mouky : mililitry mléka). Kolik mililitrů mléka přidáš ke ${x} g mouky?`, nazvy: ['mouka', 'mléko'], jednotka: 'ml', hodnoty: [100, 150, 200, 250, 300], pqs: [[1, 2], [2, 3], [2, 5], [3, 5]] },
  { text: (p, q, x) => `Barva na zeď se tónuje v poměru ${p} : ${q} (tónovací barva : bílá barva). Kolik litrů bílé barvy potřebuješ na ${x} l tónovací barvy?`, nazvy: ['tónovací barva', 'bílá barva'], jednotka: 'l', hodnoty: [1, 2, 3, 4], pqs: [[1, 8], [1, 9], [1, 10], [1, 12], [1, 15]] },
];

function michani(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(MICHANI);
  const [p, q] = r0.vyber(s.pqs);
  const x = r0.vyber(s.hodnoty) * p;
  const res = dilPostup([n(p), n(q)], 0, n(x), 1, s.nazvy);
  return slovniPriklad(id, u, {
    text: s.text(p, q, textR(n(x))),
    uvaha: `Poměr ${p} : ${q} znamená, že na ${p === 1 ? 'jeden díl' : `${p} díly`} první složky (${s.nazvy[0]}) připadá ${q} ${dilu(q)} druhé složky (${s.nazvy[1]}). Nejdřív zjistíme, kolik je jeden díl.`,
    res,
    odpoved: odpVel(res.vysl!, s.jednotka),
    jednotka: s.jednotka,
    napoveda: `Kolik ${s.jednotka} je jeden díl? Vyděl známé množství jeho členem poměru. Pak vynásob druhým členem.`,
    dilky: { cleny: [p, q], popisky: s.nazvy },
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2

const PARY_JEDNOTEK: [string, string, string[], number[]][] = [
  ['m', 'cm', ['1', '1.5', '2', '2.5', '3', '4', '5'], [10, 20, 25, 30, 40, 50, 60, 75, 80]],
  ['km', 'm', ['1', '1.5', '2', '2.5', '3', '4'], [100, 200, 250, 300, 400, 500, 600, 750, 800]],
  ['l', 'ml', ['1', '1.5', '2', '3'], [100, 200, 250, 300, 400, 500, 750]],
  ['dm', 'cm', ['1', '2', '3', '4', '5', '6'], [4, 5, 6, 8, 12, 15, 25]],
  ['cm', 'mm', ['1', '2', '3', '4', '5'], [4, 5, 6, 8, 12, 15, 25]],
];

function zakladni2(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.vyber(['desetinna', 'desetinna', 'zlomky', 'jednotky', 'jednotky', 'tri']);
  let cleny: Clen[];
  let jednotky: (Jednotka | null)[] = [];
  if (druh === 'desetinna') {
    for (;;) {
      const [p, q] = dvojice(r0, 9);
      const kk = d(r0.vyber(['0.1', '0.2', '0.3', '0.5', '0.25', '1.5', '0.4', '0.6', '1.2', '2.5', '0.05']));
      cleny = [{ x: kratR(n(p), kk) }, { x: kratR(n(q), kk) }];
      if (cleny.some((c) => c.x.j !== 1n) && cleny.every((c) => mist(c.x) <= 2)) break;
    }
  } else if (druh === 'zlomky') {
    for (;;) {
      const zl = (): Clen => {
        const j = r0.vyber([2, 3, 4, 5, 6, 8, 10]);
        return { x: r(r0.cislo(1, j + 3), j), zlomkem: true };
      };
      cleny = [zl(), zl()];
      if (cleny.some((c) => c.x.j !== 1n) && !rovnaR(cleny[0].x, cleny[1].x) && zakladniTvar(cleny.map((c) => c.x)).every((x) => x.c <= 40n)) break;
    }
  } else if (druh === 'jednotky') {
    for (;;) {
      const [vj, mj, vs, ms] = r0.vyber(PARY_JEDNOTEK);
      const a: Clen = { x: d(r0.vyber(vs)) };
      const b: Clen = { x: n(r0.vyber(ms)) };
      const J = [jednotka(vj), jednotka(mj)];
      const obr = r0.dalsi() < 0.4;
      cleny = obr ? [b, a] : [a, b];
      jednotky = obr ? [J[1], J[0]] : J;
      const zt = zakladniTvar(cleny.map((c, i) => kratR(c.x, jednotky[i]!.f)));
      if (zt.every((x) => x.c <= 40n) && !zt.every((x) => x.c === 1n)) break;
    }
  } else {
    const [p, q, s] = trojice(r0, 7);
    const m = r0.cislo(2, 12);
    cleny = [p, q, s].map((x) => ({ x: n(x * m) }));
  }
  const z = zakladniKroky(cleny, jednotky);
  const res: ReseniPom = { zadaniTex: z.zadaniTex, kroky: z.kroky, zaverTex: `${z.zadaniTex} = ${texPomer(z.vysl)}`, pomer: z.vysl };
  const nap =
    druh === 'desetinna'
      ? 'Desetinná čísla: rozšiř poměr 10 nebo 100, aby vyšla celá čísla. Pak zkrať.'
      : druh === 'zlomky'
        ? 'Zlomky: rozšiř poměr společným jmenovatelem (nejmenším společným násobkem jmenovatelů). Pak zkrať.'
        : druh === 'jednotky'
          ? 'Nejdřív převeď oba členy na stejnou jednotku (menší), jednotky vynech a zkrať.'
          : NAP_ZAKLADNI;
  return priklad(id, u, res, odpPomer(z.vysl), nap, { pokyn: 'Uprav poměr na základní tvar.' });
}

const ZMENY: { text: (x: string, p: number, q: number) => string; jednotka: string; x: number[]; pqs: [number, number][]; uvaha: string }[] = [
  { text: (x, p, q) => `Obchod snížil cenu bundy ${x} Kč v poměru ${p} : ${q}. Kolik stojí bunda teď?`, jednotka: 'Kč', x: [800, 1200, 1600, 2000, 2400], pqs: [[3, 4], [4, 5], [7, 8], [9, 10]], uvaha: 'První člen poměru patří k nové ceně, druhý k původní. Zlomek je menší než 1, cena se zmenší.' },
  { text: (x, p, q) => `Recept na ${q} porce potřebuje ${x} g mouky. Kolik gramů mouky potřebuješ na ${p} porcí? Množství se mění v poměru ${p} : ${q}.`, jednotka: 'g', x: [200, 240, 300, 320, 400, 500], pqs: [[6, 4], [10, 4], [2, 4], [5, 4], [3, 4], [8, 4]], uvaha: 'Množství mouky se mění v poměru nový počet porcí : původní počet porcí.' },
  { text: (x, p, q) => `Fotka široká ${x} cm se zvětší v poměru ${p} : ${q}. Jak široká bude?`, jednotka: 'cm', x: [9, 10, 12, 13, 15], pqs: [[3, 2], [2, 1], [5, 2], [4, 3]], uvaha: 'První člen patří k nové šířce, druhý k původní. Zlomek je větší než 1, fotka se zvětší.' },
];

function zmena(r0: Rng, id: string, u: Uroven): Priklad {
  const nap = 'První člen poměru patří k novému číslu, druhý k původnímu. Vyděl číslo druhým členem a vynásob prvním (nebo ho vynásob zlomkem první člen / druhý člen).';
  for (;;) {
    if (r0.dalsi() < 0.5) {
      const zvetsi = r0.dalsi() < 0.5;
      const [p, q] = zvetsi ? r0.vyber([[3, 2], [4, 3], [5, 3], [5, 4], [7, 4], [6, 5], [5, 2], [7, 3]] as [number, number][]) : r0.vyber([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6], [5, 8], [3, 7]] as [number, number][]);
      const x = q * r0.cislo(3, 30);
      const res = zmenaPostup(n(x), [n(p), n(q)]);
      return priklad(id, u, res, odpHodnota(res.vysl!), nap, { pokyn: `${zvetsi ? 'Zvětši' : 'Zmenši'} číslo v daném poměru.`, zobrazeniTex: `${texR(n(x))} \\text{ v poměru } ${p} : ${q}` });
    }
    const s = r0.vyber(ZMENY);
    const [p, q] = r0.vyber(s.pqs);
    const x = r0.vyber(s.x);
    const res = zmenaPostup(n(x), [n(p), n(q)]);
    if (mist(res.vysl!) > 2) continue;
    return slovniPriklad(id, u, { text: s.text(textR(n(x)), p, q), uvaha: s.uvaha, res, odpoved: odpVel(res.vysl!, s.jednotka), jednotka: s.jednotka, napoveda: nap });
  }
}

function rovnost(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [p, q] = dvojice(r0, 9);
    const des = r0.dalsi() < 0.3;
    const m1 = des ? d(r0.vyber(['0.1', '0.2', '0.5'])) : n(r0.cislo(2, 6));
    const m2 = n(r0.cislo(2, 9));
    const a = [kratR(n(p), m1), kratR(n(q), m1)];
    let b = [kratR(n(p), m2), kratR(n(q), m2)];
    if (!des && rovnaR(m1, m2)) continue;
    if (r0.dalsi() < 0.5) {
      const i = r0.cislo(0, 1);
      b = b.map((x, j) => (j === i ? plusR(x, n(r0.vyber([-1, 1]))) : x));
      if (b.some((x) => x.c <= 0n) || rovnaR(kratR(a[0], b[1]), kratR(a[1], b[0]))) continue;
    }
    const [x, y] = r0.dalsi() < 0.5 ? [b, a] : [a, b];
    const res = rovnostPostup(x, y);
    return priklad(id, u, res, { typ: 'anoNe', ano: res.ano! }, 'Porovnej součin vnějších členů se součinem vnitřních členů. Nebo oba poměry uprav na základní tvar.', {
      pokyn: 'Rovnají se tyto dva poměry?',
      zobrazeniTex: `${texPomer(x)} \\quad \\text{a} \\quad ${texPomer(y)}`,
    });
  }
}

/** Měřítka podle druhu mapy (Wikipedie, Měřítko mapy: porovnání měřítek; plány v měřítku 1 : 50 a 1 : 100). */
const MAPY: { co: string; kde: 'na plánu' | 'na mapě'; m: number; mapa: string[]; na: string }[] = [
  { co: 'Na plánu bytu v měřítku 1 : 50', kde: 'na plánu', m: 50, mapa: ['6', '7', '8', '9', '10', '12', '7.5', '8.5'], na: 'm' },
  { co: 'Na plánu domu v měřítku 1 : 100', kde: 'na plánu', m: 100, mapa: ['4', '5', '6', '7', '8', '9', '12', '4.5', '6.5'], na: 'm' },
  { co: 'Na plánu zahrady v měřítku 1 : 200', kde: 'na plánu', m: 200, mapa: ['3', '4', '6', '7', '9', '12', '2.5', '5.5'], na: 'm' },
  { co: 'Na plánu města v měřítku 1 : 10 000', kde: 'na plánu', m: 10000, mapa: ['3', '4', '5', '7', '8', '12', '2.5', '4.5'], na: 'm' },
  { co: 'Na turistické mapě v měřítku 1 : 25 000', kde: 'na mapě', m: 25000, mapa: ['4', '6', '8', '10', '12', '16', '20'], na: 'km' },
  { co: 'Na turistické mapě v měřítku 1 : 50 000', kde: 'na mapě', m: 50000, mapa: ['3', '5', '7', '9', '11', '13', '4.5', '6.5'], na: 'km' },
  { co: 'Na mapě v měřítku 1 : 100 000', kde: 'na mapě', m: 100000, mapa: ['3', '6', '8', '12', '15', '2.5', '7.5'], na: 'km' },
  { co: 'V autoatlasu v měřítku 1 : 200 000', kde: 'na mapě', m: 200000, mapa: ['3', '4', '7', '9', '12', '3.5', '8.5'], na: 'km' },
  { co: 'Na mapě Česka v měřítku 1 : 1 000 000', kde: 'na mapě', m: 1000000, mapa: ['4', '6', '9', '12', '15', '25', '2.5'], na: 'km' },
];

function meritko2(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(MAPY);
  const M: Meritko = [n(1), n(s.m)];
  const cm = jednotka('cm');
  const na = jednotka(s.na);
  const mapa = d(r0.vyber(s.mapa));
  if (r0.dalsi() < 0.55) {
    const res = skutecnostPostup({ x: mapa, j: cm }, M, na, s.kde);
    return slovniPriklad(id, u, {
      text: `${s.co} jsou dvě místa vzdálená ${textU(mapa, cm)}. Jaká je jejich skutečná vzdálenost v ${na.text}?`,
      uvaha: `Měřítko 1 : ${textR(n(s.m))} znamená, že skutečnost je ${textR(n(s.m))}krát větší než obraz.`,
      res,
      odpoved: odpVel(res.vysl!, na.id),
      jednotka: na.text,
      napoveda: NAP_MERITKO,
    });
  }
  // vzdálenost na mapě ze skutečné vzdálenosti
  const skut = kratR(kratR(mapa, n(s.m)), delR(cm.f, na.f));
  const res = mapaPostup({ x: skut, j: na }, M, cm, s.kde);
  return slovniPriklad(id, u, {
    text: `${s.co}: jak dlouhá bude ${s.kde === 'na plánu' ? 'stěna' : 'cesta'}, která je ve skutečnosti dlouhá ${textU(skut, na)}? Výsledek napiš v centimetrech.`,
    uvaha: `Obraz ${s.kde} je ${textR(n(s.m))}krát menší než skutečnost. Délky musí být ve stejných jednotkách.`,
    res,
    odpoved: odpVel(res.vysl!, 'cm'),
    jednotka: 'cm',
    napoveda: 'Převeď skutečnou délku na centimetry (1 m = 100 cm, 1 km = 100 000 cm) a vyděl měřítkovým číslem.',
  });
}

const DELENI3: { text: (c: string, p: string) => string; dilek: number[] }[] = [
  { text: (c, p) => `Tři kamarádi vyhráli ${c} Kč a rozdělí si je v poměru ${p} podle toho, kolik kdo vložil. Kolik korun dostane každý? Napiš částky v pořadí podle poměru.`, dilek: [20, 40, 50, 60, 100, 120] },
  { text: (c, p) => `Nápoj o objemu ${c} ml se míchá ze tří šťáv v poměru ${p}. Kolik mililitrů každé šťávy je potřeba? Napiš je v pořadí podle poměru.`, dilek: [25, 30, 40, 50] },
  { text: (c, p) => `Rozděl číslo ${c} v poměru ${p}. Napiš všechny tři části oddělené středníkem.`, dilek: [3, 4, 6, 7, 8, 9, 12, 15, 25] },
];

function rozdel2(r0: Rng, id: string, u: Uroven): Priklad {
  if (r0.dalsi() < 0.3) {
    // dva členy, dílek vyjde desetinné číslo
    let [p, q] = dvojice(r0, 9);
    while ((p + q) % 2 !== 0 || p + q > 14) [p, q] = dvojice(r0, 9);
    const celek = n(((p + q) / 2) * r0.vyber([3, 5, 7, 9, 11, 13, 15]));
    const res = rozdelPostup(celek, [n(p), n(q)]);
    return slovniPriklad(id, u, { text: `Rozděl číslo ${textR(celek)} v poměru ${p} : ${q}. Napiš obě části oddělené středníkem, desetinná čárka zůstává čárkou.`, uvaha: 'Rozdělíme celek na stejné dílky. Jeden dílek vyjde desetinné číslo.', res, odpoved: odpCasti(res.casti!), napoveda: NAP_ROZDEL });
  }
  const s = r0.vyber(DELENI3);
  const t = trojice(r0, 6);
  const soucet = t.reduce((a, b) => a + b);
  const celek = n(soucet * r0.vyber(s.dilek));
  const res = rozdelPostup(celek, t.map(n));
  return slovniPriklad(id, u, { text: s.text(textR(celek), t.join(' : ')), uvaha: `Celek rozdělíme na ${soucet} stejných dílků (${t.join(' + ')}).`, res, odpoved: odpCasti(res.casti!), napoveda: NAP_ROZDEL });
}

// ---------------------------------------------------------------------------
// Úroveň 3

function umera(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [p, q] = dvojice(r0, 9);
    const m1 = d(r0.vyber(['1', '2', '3', '4', '5', '0.5', '1.5', '2.5', '6']));
    const m2 = d(r0.vyber(['2', '3', '4', '5', '6', '7', '8', '10', '1.5', '0.5']));
    if (rovnaR(m1, m2)) continue;
    const vse = [kratR(n(p), m1), kratR(n(q), m1), kratR(n(p), m2), kratR(n(q), m2)];
    if (vse.some((x) => mist(x) > 1)) continue;
    const i = r0.cislo(0, 3);
    const res = umeraPostup(vse.map((x, j) => (j === i ? null : x)));
    return priklad(id, u, res, odpHodnota(res.vysl!), 'Součin vnějších členů (první a poslední) se rovná součinu vnitřních členů (dva prostřední). Z toho vypočítej x.', {
      pokyn: 'Vypočítej neznámý člen úměry.',
      zobrazeniTex: `${res.zadaniTex}, \\quad x = \\;?`,
    });
  }
}

const OBRAZKY: { co: string; skut: string[]; m: number }[] = [
  { co: 'Mravenec dlouhý {s} je v atlasu hmyzu nakreslený jako {o}.', skut: ['0.6', '0.8', '1.2', '0.5'], m: 5 },
  { co: 'Moucha dlouhá {s} je v učebnici zvětšená na {o}.', skut: ['0.7', '0.8', '0.9', '1.2'], m: 10 },
  { co: 'Součástka dlouhá {s} je na výkresu nakreslená jako {o}.', skut: ['1.5', '2', '2.5', '3', '4'], m: 2 },
];

function meritkoUrci(r0: Rng, id: string, u: Uroven): Priklad {
  const cm = jednotka('cm');
  if (r0.dalsi() < 0.25) {
    const s = r0.vyber(OBRAZKY);
    const skut = d(r0.vyber(s.skut));
    const obr = kratR(skut, n(s.m));
    const res = urcitPostup({ x: obr, j: cm }, { x: skut, j: cm }, 'na obrázku');
    return slovniPriklad(id, u, {
      text: `${s.co.replace('{s}', textU(skut, cm)).replace('{o}', textU(obr, cm))} V jakém měřítku je obrázek?`,
      uvaha: 'Měřítko je poměr délky na obrázku ke skutečné délce. Obrázek je větší než skutečnost, jde o zvětšení.',
      res,
      odpoved: odpPomer(res.pomer!, true),
      napoveda: 'Zapiš poměr obrázek : skutečnost a vyděl oba členy menším z nich. Zvětšení se píše s jedničkou na druhém místě, třeba 5 : 1.',
    });
  }
  const s = r0.vyber(MAPY);
  const mapa = d(r0.vyber(s.mapa));
  const na = jednotka(s.na);
  const skut = kratR(kratR(mapa, n(s.m)), delR(cm.f, na.f));
  const res = urcitPostup({ x: mapa, j: cm }, { x: skut, j: na }, s.kde);
  const kde = s.co.replace(/ v měřítku.*$/, '').replace(/^Na /, 'na ').replace(/^V /, 'v ');
  return slovniPriklad(id, u, {
    text: `Dvě místa jsou ve skutečnosti od sebe ${textU(skut, na)}, ${kde} jsou od sebe ${textU(mapa, cm)}. V jakém měřítku je ${s.kde === 'na plánu' ? 'plán' : 'mapa'}?`,
    uvaha: `Měřítko je poměr vzdálenosti ${s.kde} ke skutečné vzdálenosti, obě ve stejných jednotkách.`,
    res,
    odpoved: odpPomer(res.pomer!, true),
    napoveda: 'Převeď skutečnou vzdálenost na centimetry. Zapiš poměr mapa : skutečnost a vyděl oba členy vzdáleností na mapě, aby vpředu byla jednička.',
  });
}

const SPOJENI: { text: (a: string, b: string) => string; nazvy: [string, string, string] }[] = [
  { text: (a, b) => `Na drobenku se míchá mouka s cukrem v poměru ${a} a cukr s máslem v poměru ${b}. V jakém poměru je mouka : cukr : máslo?`, nazvy: ['mouka', 'cukr', 'máslo'] },
  { text: (a, b) => `Na beton se míchá cement s pískem v poměru ${a} a písek se štěrkem v poměru ${b}. V jakém poměru je cement : písek : štěrk?`, nazvy: ['cement', 'písek', 'štěrk'] },
  { text: (a, b) => `Petr a Jirka mají kuličky v poměru ${a}, Jirka a Tomáš v poměru ${b}. V jakém poměru mají kuličky Petr : Jirka : Tomáš?`, nazvy: ['Petr', 'Jirka', 'Tomáš'] },
];

function spoj(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SPOJENI);
  const [a, b] = dvojice(r0, 6);
  const [c, e] = dvojice(r0, 6);
  const res = spojPostup([n(a), n(b)], [n(c), n(e)], s.nazvy);
  return slovniPriklad(id, u, {
    text: `${s.text(`${a} : ${b}`, `${c} : ${e}`)} Napiš postupný poměr v základním tvaru.`,
    uvaha: `${s.nazvy[1][0].toUpperCase()}${s.nazvy[1].slice(1)} je v obou poměrech. Poměry rozšíříme tak, aby měl tento člen v obou stejný počet dílků.`,
    res,
    odpoved: odpPomer(res.pomer!),
    napoveda: 'Rozšiř oba poměry tak, aby prostřední člen byl v obou stejný (nejmenší společný násobek). Pak poměry spoj do jednoho.',
  });
}

const DILY: { text: (p: number, q: number, h: string) => string; pqs: [number, number][]; znamy: Kus; hledany: Kus; hodnota: (p: number, q: number, dil: number) => number; dilek: number[]; jednotka: string; nazvy: string[]; uvaha: string }[] = [
  {
    text: (p, q, h) => `Chlapců a dívek je ve škole v poměru ${p} : ${q}. Dívek je o ${h} víc než chlapců. Kolik dětí chodí do školy?`,
    pqs: [[4, 5], [5, 6], [3, 4], [7, 8], [5, 7]],
    znamy: 'rozdil',
    hledany: 'celek',
    hodnota: (p, q, dil) => (q - p) * dil,
    dilek: [12, 15, 18, 20, 24, 30],
    jednotka: 'dětí',
    nazvy: ['chlapci', 'dívky'],
    uvaha: 'Rozdíl počtu dívek a chlapců odpovídá rozdílu členů poměru. Z něj zjistíme jeden dílek.',
  },
  {
    text: (p, q, h) => `Ve směsi na omítku je cement a písek v poměru ${p} : ${q}. Písku je ${h} kg. Kolik kilogramů směsi to je?`,
    pqs: [[1, 3], [1, 4], [2, 5], [1, 5]],
    znamy: 1,
    hledany: 'celek',
    hodnota: (_p, q, dil) => q * dil,
    dilek: [10, 15, 20, 25, 30, 40],
    jednotka: 'kg',
    nazvy: ['cement', 'písek'],
    uvaha: 'Zjistíme, kolik kilogramů je jeden dílek, a pak celou směs.',
  },
  {
    text: (p, q, h) => `Po zlevnění v poměru ${p} : ${q} stojí kolo ${h} Kč. Kolik stálo před zlevněním?`,
    pqs: [[3, 4], [4, 5], [5, 6], [7, 8], [9, 10]],
    znamy: 0,
    hledany: 1,
    hodnota: (p, _q, dil) => p * dil,
    dilek: [500, 600, 800, 1000, 1200, 1500],
    jednotka: 'Kč',
    nazvy: ['nová cena', 'původní cena'],
    uvaha: 'Nová a původní cena jsou v poměru nová : původní. Nová cena má tolik dílků, kolik je první člen.',
  },
  {
    text: (p, q, h) => `Eva a Lucie si rozdělily peníze v poměru ${p} : ${q}. Eva dostala o ${h} Kč víc než Lucie. Kolik korun dostala Lucie?`,
    pqs: [[5, 3], [7, 4], [4, 3], [5, 2], [7, 5]],
    znamy: 'rozdil',
    hledany: 1,
    hodnota: (p, q, dil) => (p - q) * dil,
    dilek: [20, 25, 40, 50, 60, 100],
    jednotka: 'Kč',
    nazvy: ['Eva', 'Lucie'],
    uvaha: 'Rozdíl odpovídá rozdílu členů poměru. Z něj zjistíme, kolik je jeden dílek.',
  },
];

function dil3(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(DILY);
  const [p, q] = r0.vyber(s.pqs);
  const h = s.hodnota(p, q, r0.vyber(s.dilek));
  const res = dilPostup([n(p), n(q)], s.znamy, n(h), s.hledany, s.nazvy);
  return slovniPriklad(id, u, {
    text: s.text(p, q, textR(n(h))),
    uvaha: s.uvaha,
    res,
    odpoved: odpVel(res.vysl!, s.jednotka),
    jednotka: s.jednotka,
    napoveda: 'Zjisti, kolik dílků odpovídá známému údaji, a vyděl. Tak dostaneš jeden dílek. Pak vynásob počtem dílků hledané části (celek má tolik dílků, kolik je součet členů).',
  });
}

/** Slovní úlohy z reálného života (podle úloh ve zdrojích: šťáva 1 : 9, úhly trojúhelníku, výdělek podle hodin, plán pokoje, trasa na mapě). */
const SLOVNI: ((r0: Rng) => Slovni)[] = [
  // šťáva ředěná vodou
  (r0) => {
    let q: number;
    let objem: R;
    do {
      q = r0.vyber([4, 7, 9, 11]);
      objem = d(r0.vyber(['2', '3', '5', '6', '10', '12']));
    } while (mist(delR(objem, n(1 + q))) > 3);
    const res = rozdelPostup(objem, [n(1), n(q)]);
    return {
      text: `Koncentrát ovocné šťávy se ředí vodou v poměru 1 : ${q}. Kolik litrů koncentrátu a kolik litrů vody potřebuješ na ${textR(objem)} l nápoje? Napiš obě čísla v pořadí koncentrát; voda.`,
      uvaha: `Nápoj má 1 + ${q} = ${1 + q} dílků. Celých ${textR(objem)} l rozdělíme v poměru 1 : ${q}.`,
      res,
      odpoved: odpCasti(res.casti!),
      napoveda: NAP_ROZDEL,
    };
  },
  // úhly trojúhelníku
  (r0) => {
    let t: number[];
    do t = trojice(r0, 9);
    while (180 % t.reduce((a, b) => a + b) !== 0);
    const res = rozdelPostup(n(180), t.map(n));
    const nej = res.casti!.reduce((a, b) => (porovnejR(a, b) >= 0 ? a : b));
    return {
      text: `Velikosti vnitřních úhlů trojúhelníku jsou v poměru ${t.join(' : ')}. Jak velký je největší úhel? Součet vnitřních úhlů trojúhelníku je 180°.`,
      uvaha: 'Součet úhlů 180° rozdělíme v daném poměru.',
      res: { ...res, kroky: [...res.kroky, k('Největší úhel je ten, který má nejvíc dílků.')], zaverTex: `${res.zaverTex} \\qquad \\text{největší úhel: } ${texR(nej)}°` },
      odpoved: { typ: 'velicina', hodnota: strR(nej), jednotka: '°', tex: `${texR(nej)}°` },
      jednotka: '°',
      napoveda: 'Sečti členy poměru, 180° vyděl tímto součtem a vynásob největším členem.',
    };
  },
  // výdělek podle odpracovaných hodin
  (r0) => {
    let a: number;
    let b: number;
    do {
      a = r0.cislo(8, 40);
      b = r0.cislo(8, 40);
    } while (a === b);
    const dil = r0.vyber([150, 160, 180, 200, 220, 250]);
    const g = Number(nsdB(BigInt(a), BigInt(b)));
    const celek = n((a + b) * dil);
    const res = rozdelPostup(celek, [n(a), n(b)]);
    return {
      text: `Dva brigádníci si rozdělí výdělek ${textR(celek)} Kč v poměru odpracovaných hodin. První pracoval ${a} hodin, druhý ${b} hodin. Kolik korun dostane každý? Napiš částky v pořadí první; druhý.`,
      uvaha: `Výdělek rozdělíme v poměru ${a} : ${b}${g > 1 ? ` (dá se zkrátit na ${a / g} : ${b / g}, výsledek bude stejný)` : ''}. Jeden dílek je výdělek za jednu hodinu.`,
      res,
      odpoved: odpCasti(res.casti!),
      napoveda: 'Sečti hodiny obou brigádníků. Výdělek vyděl součtem: to je výdělek za hodinu. Pak vynásob hodinami každého.',
    };
  },
  // plán pokoje: rozměry a obsah
  (r0) => {
    const M = r0.vyber([50, 100]);
    const cm = jednotka('cm');
    const m = jednotka('m');
    const A = d(M === 50 ? r0.vyber(['8', '9', '10', '12']) : r0.vyber(['4', '5', '6']));
    const Bb = d(M === 50 ? r0.vyber(['5', '6', '7']) : r0.vyber(['2.5', '3', '3.5']));
    const ra = skutecnostPostup({ x: A, j: cm }, [n(1), n(M)], m, 'na plánu');
    const rb = skutecnostPostup({ x: Bb, j: cm }, [n(1), n(M)], m, 'na plánu');
    const S = kratR(ra.vysl!, rb.vysl!);
    const zaver = `S = ${texR(ra.vysl!)} \\cdot ${texR(rb.vysl!)} = ${texR(S)}\\ \\text{m}^2`;
    const res: ReseniPom = {
      zadaniTex: `${texU(A, cm)} \\times ${texU(Bb, cm)}`,
      kroky: [k('Skutečná délka pokoje:', ra.zaverTex), k('Skutečná šířka pokoje:', rb.zaverTex), k('Obsah obdélníku je délka krát šířka:', zaver)],
      zaverTex: zaver,
      vysl: S,
    };
    return {
      text: `Pokoj má na plánu v měřítku 1 : ${M} tvar obdélníku ${textU(A, cm)} × ${textU(Bb, cm)}. Jaký je skutečný obsah podlahy v m²?`,
      uvaha: 'Nejdřív spočítáme skutečné rozměry pokoje, pak obsah.',
      res,
      odpoved: odpVel(S, 'm2'),
      jednotka: 'm²',
      napoveda: `Každý rozměr na plánu vynásob ${M} a převeď na metry. Pak spočítej obsah obdélníku. Pozor: obsah na plánu se nenásobí jen číslem ${M}.`,
    };
  },
  // trasa na mapě a skutečná délka
  (r0) => {
    const M = r0.vyber([25000, 50000]);
    const useky = [d(r0.vyber(['2', '3', '4', '2.5', '3.5'])), d(r0.vyber(['4', '5', '6', '4.5', '1.5'])), d(r0.vyber(['3', '6', '2', '5.5']))];
    const soucet = useky.reduce(plusR);
    const cm = jednotka('cm');
    const r1 = skutecnostPostup({ x: soucet, j: cm }, [n(1), n(M)], jednotka('km'));
    const res: ReseniPom = { ...r1, kroky: [k('Délku trasy na mapě dostaneš součtem úseků:', `${useky.map((x) => texR(x)).join(' + ')} = ${texR(soucet)}`), ...r1.kroky] };
    return {
      text: `Turistická trasa má na mapě v měřítku 1 : ${textR(n(M))} tři úseky: ${useky.map((x) => textU(x, cm)).join(', ')}. Kolik kilometrů ujdeš?`,
      uvaha: 'Sečteme délky na mapě a převedeme je na skutečnou délku podle měřítka.',
      res,
      odpoved: odpVel(r1.vysl!, 'km'),
      jednotka: 'km',
      napoveda: NAP_MERITKO,
    };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  return slovniPriklad(id, u, r0.vyber(SLOVNI)(r0));
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'zapis' | 'zakladni' | 'dopln' | 'rozdel' | 'michani' | 'zakladni2' | 'zmena' | 'rovnost' | 'meritko' | 'rozdel2' | 'umera' | 'urcit' | 'spoj' | 'dil' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { zapis, zakladni: zakladni1, dopln, rozdel: rozdel1, michani },
  2: { zakladni2, zmena, rovnost, meritko: meritko2, rozdel2 },
  3: { umera, urcit: meritkoUrci, spoj, dil: dil3, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['zapis', 0.22], ['zakladni', 0.2], ['dopln', 0.2], ['rozdel', 0.22], ['michani', 0.16]],
  2: [['zakladni2', 0.24], ['zmena', 0.2], ['rovnost', 0.14], ['meritko', 0.24], ['rozdel2', 0.18]],
  3: [['umera', 0.2], ['urcit', 0.18], ['spoj', 0.14], ['dil', 0.2], ['slovni', 0.28]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const t = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [kk, v] of VAHY[uroven]) {
      s += v;
      if (t < s) {
        typ = kk;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `pm${uroven}-${typ}-${seed}`, uroven);
}
