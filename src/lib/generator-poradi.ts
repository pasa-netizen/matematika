// Generátor příkladů k tématu 2.15: pořadí operací s různými typy čísel. Úrovně podle metodické
// podpory RVP ZV, MAT-MAT-001-ZV9-003, Splněno: „Provádí výpočty se dvěma nebo více operacemi
// s celými čísly, desetinnými čísly, zlomky a mocninami … v případě, že je třeba respektovat pořadí
// operací.“ a navazující očekávání z 1. stupně (ZV5-001: „Provádí výpočty s více operacemi,
// závorkami, respektuje přednost operací …“). Na webu:
//   1 = Na začátku – přirozená a jednoduchá desetinná čísla: násobení a dělení před sčítáním
//       a odčítáním, operace stejné úrovně zleva doprava, jedna závorka
//   2 = Na cestě   – mocniny a odmocniny, záporná čísla (−3² a (−3)²), hranaté závorky, zlomky,
//       platí rovnost? (typické chyby), doplň závorky
//   3 = Splněno    – zlomky i desetinná čísla v jednom příkladu, zlomková čára s výpočtem nad i pod
//       ní, složené závorky, mocniny zlomků a desetinných čísel a slovní úlohy (sestav výraz)

import { zkrat, type Zlomek } from './zlomky.ts';
import { desHodnota } from './racionalni.ts';
import { bezZavorek, hodnotaP, postupP, prectiVyrazP, rovnostPostup, texP, texVysledku, zavorkyPostup, ChybaP, type ReseniP } from './poradi.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

/** Desetinné číslo n/10^d jako text zápisu: „2,5“, „-0,3“. */
const dt = (n: number, d: number) => {
  const zn = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (!d) return `${zn}${a}`;
  const s = String(a).padStart(d + 1, '0');
  return `${zn}${s.slice(0, -d)},${s.slice(-d)}`;
};
/** Záporné číslo v závorce (za znaménkem operace). */
const z = (x: number | string) => (String(x).startsWith('-') ? `(${x})` : String(x));

/** Hezký výsledek: celé číslo, desetinné číslo s nejvýš dvěma místy, nebo malý zlomek. */
function hezky(v: Zlomek, max = 200): boolean {
  const x = zkrat(v);
  if (Math.abs(x.c / x.j) > max) return false;
  if (x.j === 1) return true;
  const d = desHodnota(x);
  if (d) return d.d <= 2 || (d.d === 3 && x.j <= 8);
  return x.j <= 30 && Math.abs(x.c) <= 120;
}

/** Zkouší zápisy, dokud výsledek není hezký (a mezivýsledky přesné). */
function zkus(r: Rng, gen: (r: Rng) => string, ok: (v: Zlomek, s: string) => boolean = (v) => hezky(v)): string {
  let posledni = '';
  for (let i = 0; i < 60; i++) {
    const s = gen(r);
    posledni = s;
    try {
      const v = hodnotaP(prectiVyrazP(s));
      if (ok(v, s)) return s;
    } catch (e) {
      if (!(e instanceof ChybaP)) throw e;
    }
  }
  return posledni;
}

/** Odpověď: číslo v jakémkoli zápisu (zlomek, desetinné číslo …). */
const odpovedH = (res: ReseniP): Odpoved => ({ typ: 'hodnota', hodnota: zkrat(res.vysl), tex: texVysledku(res.vysl, res.rez) });

function vypocet(id: string, u: Uroven, zapis: string, napoveda: string, pokyn = 'Vypočítej.'): Priklad {
  const res = postupP(prectiVyrazP(zapis));
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, odpoved: odpovedH(res), reseni: [{ reseni: res }], napoveda };
}

const NAP_PREDNOST = 'Násobení a dělení má přednost před sčítáním a odčítáním. Co zatím nepočítáš, opiš.';
const NAP_ZLEVA = 'Násobení a dělení jsou na stejné úrovni, počítej je zleva doprava. Stejně tak sčítání a odčítání.';
const NAP_ZAVORKA = 'Nejdřív spočítej, co je v závorce. Pak násobení a dělení, nakonec sčítání a odčítání.';
const NAP_DES = 'Pořadí je stejné jako u celých čísel: závorky, násobení a dělení, sčítání a odčítání. Při násobení desetinných čísel spočítej desetinná místa.';
const NAP_MOCNINY = 'Pořadí: závorky, mocniny a odmocniny, násobení a dělení, sčítání a odčítání. Mocnina se počítá dřív než násobení.';
const NAP_ZAPORNA = 'Pozor na minus u mocniny: $-3^2 = -9$, protože se umocní jen trojka, ale $(-3)^2 = 9$. Záporné číslo za znaménkem operace piš do závorky.';
const NAP_VNORENE = 'Závorky počítej od vnitřní k vnější: nejdřív kulaté, pak hranaté, nakonec složené.';
const NAP_ZLOMKY = 'Pořadí je stejné jako u celých čísel. Při sčítání a odčítání převeď zlomky na společného jmenovatele, dělení převeď na násobení převráceným číslem.';
const NAP_SMISENE = 'Převeď všechna čísla na stejný tvar. Když zlomek nejde zapsat konečným desetinným číslem (třeba $\\frac{1}{3}$), převeď desetinná čísla na zlomky. Pak počítej v obvyklém pořadí.';
const NAP_SLOZENY = 'Zlomková čára funguje jako závorka. Nejdřív spočítej zvlášť, co je nad ní a co pod ní. Pak vyděl.';

// ---------------------------------------------------------------------------
// Úroveň 1

function prednost(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = r.cislo(2, 30);
    const b = r.cislo(2, 9);
    const c = r.cislo(2, 9);
    const d = r.cislo(2, 9);
    switch (r.cislo(0, 4)) {
      case 0:
        return `${a} + ${b} · ${c}`;
      case 1:
        return `${r.cislo(b * c, b * c + 30)} - ${b} · ${c}`;
      case 2:
        return `${b * c} : ${b} + ${a}`;
      case 3:
        return `${a} + ${b} · ${c} - ${d}`;
      default:
        return `${b} · ${c} - ${c * d} : ${d}`;
    }
  }, (v) => v.j === 1 && v.c >= 0);
  return vypocet(id, u, s, NAP_PREDNOST);
}

function zleva(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const b = r.cislo(2, 9);
    const c = r.cislo(2, 6);
    switch (r.cislo(0, 3)) {
      case 0:
        return `${b * c * r.cislo(1, 4)} : ${b} · ${c}`;
      case 1:
        return `${b * c * r.cislo(2, 4)} : ${c} : ${b}`;
      case 2: {
        const a = r.cislo(20, 60);
        return `${a} - ${r.cislo(2, 15)} - ${r.cislo(2, 15)}`;
      }
      default:
        return `${r.cislo(20, 40)} - ${r.cislo(5, 19)} + ${r.cislo(2, 9)}`;
    }
  }, (v) => v.j === 1 && v.c >= 0);
  return vypocet(id, u, s, NAP_ZLEVA);
}

function zavorka(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = r.cislo(2, 9);
    const b = r.cislo(2, 12);
    const c = r.cislo(2, 9);
    switch (r.cislo(0, 4)) {
      case 0:
        return `${a} · (${b} + ${c})`;
      case 1:
        return `(${a * c + b} - ${b}) : ${c}`;
      case 2:
        return `${r.cislo(20, 50)} - (${b} + ${c})`;
      case 3:
        return `(${a} + ${b}) · (${c + r.cislo(1, 5)} - ${c})`;
      default:
        return `${r.cislo(30, 60)} - ${a} · (${c + r.cislo(1, 4)} - ${c})`;
    }
  }, (v) => v.j === 1 && v.c >= 0);
  return vypocet(id, u, s, NAP_ZAVORKA);
}

function desetinna(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = dt(r.cislo(11, 99), 1);
    const b = dt(r.cislo(2, 9), 1);
    const c = r.cislo(2, 5);
    switch (r.cislo(0, 3)) {
      case 0:
        return `${a} + ${b} · ${c}`;
      case 1:
        return `(${a} - ${b}) · ${c}`;
      case 2:
        return `${a} - ${dt(r.cislo(2, 9) * c, 1)} : ${c}`;
      default:
        return `${c} · ${b} + ${dt(r.cislo(1, 9), 2)}`;
    }
  }, (v) => v.c >= 0 && hezky(v));
  return vypocet(id, u, s, NAP_DES);
}

// ---------------------------------------------------------------------------
// Úroveň 2

function mocniny(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = r.cislo(2, 9);
    const b = r.cislo(2, 6);
    const c = r.cislo(2, 5);
    const k = r.cislo(2, 12);
    switch (r.cislo(0, 5)) {
      case 0:
        return `${r.cislo(1, 20)} + ${c} · ${b}^2`;
      case 1:
        return `(${a} - ${c})^2 + ${b}`;
      case 2:
        return `${a}^2 - ${b}^2`;
      case 3:
        return `√${k * k} + ${b} · ${c}`;
      case 4:
        return `2^${r.cislo(2, 5)} · ${c} - √${k * k}`;
      default:
        return `${b * c * c} : ${c}^2 + ${a}`;
    }
  }, (v) => v.j === 1);
  return vypocet(id, u, s, NAP_MOCNINY);
}

function zaporna(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = r.cislo(2, 6);
    const b = r.cislo(2, 9);
    const c = r.cislo(2, 9);
    switch (r.cislo(0, 4)) {
      case 0:
        return `-${a}^2 + ${b}`;
      case 1:
        return `(-${a})^2 - ${b} · ${c}`;
      case 2:
        return `${b} - (-${a})^${r.vyber([2, 3])}`;
      case 3:
        return `(-${a}) · (${b} - ${b + c}) - ${c}`;
      default:
        return `-${a}^2 - (-${a})^2`;
    }
  }, (v) => v.j === 1);
  return vypocet(id, u, s, NAP_ZAPORNA);
}

function vnorene(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = r.cislo(2, 9);
    const b = r.cislo(2, 9);
    const c = r.cislo(2, 9);
    const d = r.cislo(2, 5);
    switch (r.cislo(0, 3)) {
      case 0:
        return `${r.cislo(20, 60)} - [${a} + ${d} · (${b + c} - ${b})]`;
      case 1:
        return `[${a} · (${b} + ${c}) - ${r.cislo(1, 9)}] : ${d}`;
      case 2:
        return `${d} · [${a} - (${b} - ${c})]`;
      default:
        return `[(${a} - ${b}) · ${d} + ${c}] · ${r.vyber([2, 3, -2])}`.replace('· -2', '· (-2)');
    }
  }, (v) => v.j === 1 && Math.abs(v.c) <= 200);
  return vypocet(id, u, s, NAP_VNORENE);
}

const ZLOMKY = ['1/2', '1/3', '2/3', '1/4', '3/4', '1/5', '2/5', '1/6', '5/6', '3/8'];

function zlomky(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const [x, y, w] = [r.vyber(ZLOMKY), r.vyber(ZLOMKY), r.vyber(ZLOMKY)];
    const n = r.cislo(2, 6);
    switch (r.cislo(0, 4)) {
      case 0:
        return `${x} + ${y} · ${w}`;
      case 1:
        return `(${x} + ${y}) · ${n}`;
      case 2:
        return `${n} - ${x} : ${y}`;
      case 3:
        return `${x} · ${n} - ${y}`;
      default:
        return `(${n} - ${x}) : ${y}`;
    }
  }, (v) => v.c >= 0 && v.j > 1 && v.j <= 24 && v.c <= 60);
  return vypocet(id, u, s, NAP_ZLOMKY);
}

/** Platí rovnost? Typické chyby v pořadí operací. */
function rovnost(r: Rng, id: string, u: Uroven): Priklad {
  const ano = r.dalsi() < 0.45;
  const a = r.cislo(2, 9);
  const b = r.cislo(2, 6);
  const c = r.cislo(2, 6);
  let leva: string;
  let spravne: string;
  let chybne: string;
  let napoveda: string;
  switch (r.cislo(0, 5)) {
    case 0:
      leva = `${a} + ${b} · ${c}`;
      spravne = String(a + b * c);
      chybne = String((a + b) * c);
      napoveda = NAP_PREDNOST;
      break;
    case 1:
      leva = `${b * c * a} : ${b} · ${c}`;
      spravne = String(a * c * c);
      chybne = String(a);
      napoveda = NAP_ZLEVA;
      break;
    case 2:
      leva = `-${b}^2`;
      spravne = String(-b * b);
      chybne = String(b * b);
      napoveda = NAP_ZAPORNA;
      break;
    case 3:
      leva = `${a + b + c + 10} - (${b} + ${c})`;
      spravne = `${a + b + c + 10} - ${b} - ${c}`;
      chybne = `${a + b + c + 10} - ${b} + ${c}`;
      napoveda = 'Minus před závorkou odečítá celý výsledek závorky: $10 - (2 + 3) = 10 - 5$.';
      break;
    case 4:
      leva = `(${a} + ${b})^2`;
      spravne = String((a + b) ** 2);
      chybne = `${a}^2 + ${b}^2`;
      napoveda = 'Nejdřív spočítej závorku, pak umocni. Umocnit každé číslo zvlášť nejde.';
      break;
    default:
      leva = `${a + 20} - ${b} + ${c}`;
      spravne = String(a + 20 - b + c);
      chybne = String(a + 20 - (b + c));
      napoveda = NAP_ZLEVA;
  }
  const res = rovnostPostup(leva, ano ? spravne : chybne);
  return {
    id,
    uroven: u,
    pokyn: 'Platí rovnost?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'anoNe', ano: res.plati },
    reseni: [{ reseni: res }],
    napoveda,
  };
}

const ZAVORKY2: ((r: Rng) => string)[] = [
  (r) => `(${r.cislo(2, 9)} + ${r.cislo(2, 9)}) · ${r.cislo(2, 6)}`,
  (r) => `${r.cislo(2, 6)} · (${r.cislo(2, 9)} + ${r.cislo(2, 9)})`,
  (r) => {
    const c = r.cislo(2, 5);
    const b = r.cislo(1, 6);
    return `(${c * r.cislo(3, 9) + b} - ${b}) : ${c}`;
  },
  (r) => `${r.cislo(20, 40)} - (${r.cislo(2, 9)} + ${r.cislo(2, 9)})`,
  (r) => `(${r.cislo(2, 5)} + ${r.cislo(1, 4)})^2`,
  (r) => `(${r.cislo(2, 9)} + ${r.cislo(2, 9)}) · (${r.cislo(6, 9)} - ${r.cislo(1, 5)})`,
];
const ZAVORKY3: ((r: Rng) => string)[] = [
  ...ZAVORKY2,
  (r) => `[${r.cislo(10, 20)} - (${r.cislo(2, 5)} + ${r.cislo(1, 4)})] · ${r.cislo(2, 4)}`,
  (r) => `(${r.cislo(2, 6)} + ${r.cislo(2, 6)}) · (${r.cislo(2, 6)} + ${r.cislo(2, 6)})`,
  (r) => `(${dt(r.cislo(11, 29), 1)} + ${dt(r.cislo(1, 9), 1)}) · ${r.cislo(2, 5)}`,
];

/** Doplň závorky tak, aby platila rovnost. */
function zavorky(r: Rng, id: string, u: Uroven): Priklad {
  const vzory = u === 3 ? ZAVORKY3 : ZAVORKY2;
  let reseni = '';
  for (let i = 0; i < 60; i++) {
    reseni = r.vyber(vzory)(r);
    const se = hodnotaP(prectiVyrazP(reseni));
    const bez = hodnotaP(prectiVyrazP(bezZavorek(reseni)));
    if (se.c * bez.j !== bez.c * se.j && se.j === 1 && se.c >= 0 && se.c <= 400) break;
  }
  const res = zavorkyPostup(reseni);
  return {
    id,
    uroven: u,
    pokyn: 'Doplň závorky tak, aby platila rovnost. Opiš levou stranu i se závorkami, třeba (2 + 3) * 4.',
    zadaniTex: texP(prectiVyrazP(res.zadani)),
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'zavorky', zadani: res.zadani, cil: res.cil, tex: res.zaverTex },
    reseni: [{ reseni: res }],
    napoveda: 'Bez závorek by se počítalo podle pořadí operací. Závorku dej kolem operace, která se má spočítat dřív, třeba kolem sčítání, které má předběhnout násobení.',
  };
}

// ---------------------------------------------------------------------------
// Úroveň 3

const DES = ['0,5', '0,25', '0,75', '0,2', '0,4', '1,5', '2,5', '0,1', '1,2', '0,6'];
const ZL3 = ['1/2', '1/3', '2/3', '1/4', '3/4', '1/5', '3/5', '1/6', '5/6', '3/2'];

function smisene(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const [d1, d2] = [r.vyber(DES), r.vyber(DES)];
    const [x, y] = [r.vyber(ZL3), r.vyber(ZL3)];
    const n = r.cislo(2, 6);
    switch (r.cislo(0, 5)) {
      case 0:
        return `${d1} + ${x} · ${n}`;
      case 1:
        return `(${d1} - ${x}) · ${y}`;
      case 2:
        return `${x} : ${d1} - ${d2}`;
      case 3:
        return `${n} - ${d1} · ${x}`;
      case 4:
        return `(${x} + ${d1}) : ${y}`;
      default:
        return `1 ${r.vyber(['1/2', '1/3', '1/4', '2/3'])} · ${d1} - ${x}`;
    }
  }, (v) => hezky(v, 50) && !(v.j > 1 && v.j > 24));
  return vypocet(id, u, s, NAP_SMISENE);
}

function slozeny(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const [x, y, w] = [r.vyber(ZLOMKY), r.vyber(ZLOMKY), r.vyber(ZLOMKY)];
    const a = r.cislo(2, 9);
    const b = r.cislo(2, 9);
    switch (r.cislo(0, 4)) {
      case 0:
        return `(${a} + ${b})/(${a + b + r.cislo(1, 6)} - ${r.cislo(1, 6)})`;
      case 1:
        return `(${x} + ${y})/${a}`;
      case 2:
        return `(1 - ${x})/(${y} + ${w})`;
      case 3:
        return `(${r.vyber(DES)} + ${r.vyber(DES)})/(${r.vyber(DES)} · ${a})`;
      default:
        return `${a} - (${x} · ${b})/(${y} + 1)`;
    }
  }, (v) => hezky(v, 50) && !(v.j > 24));
  return vypocet(id, u, s, NAP_SLOZENY);
}

function mocninyZlomku(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const x = r.vyber(['1/2', '2/3', '3/4', '1/3', '3/2', '2/5']);
    const d = r.vyber(['0,2', '0,3', '0,5', '1,5', '0,1']);
    const n = r.cislo(2, 5);
    switch (r.cislo(0, 4)) {
      case 0:
        return `(${x})^2 + ${x} : ${n}`;
      case 1:
        return `${d}^2 · ${r.vyber([10, 100, 4])} - ${r.vyber(DES)}`;
      case 2:
        return `${n} - (${x})^2 · ${n * 4}`;
      case 3:
        return `(1 - ${x})^2 + ${d}`;
      default:
        return `√${r.vyber(['0,25', '0,36', '0,49', '0,64', '1,44'])} + (-${d})^2`;
    }
  }, (v) => hezky(v, 60) && !(v.j > 36));
  return vypocet(id, u, s, NAP_MOCNINY);
}

function slozene(r: Rng, id: string, u: Uroven): Priklad {
  const s = zkus(r, (r) => {
    const a = r.cislo(2, 9);
    const b = r.cislo(2, 9);
    const c = r.cislo(2, 5);
    const d = r.cislo(2, 4);
    switch (r.cislo(0, 2)) {
      case 0:
        return `{${a} - [${b} - (${c} + ${d})] · 2} · (-${c})`;
      case 1:
        return `${r.cislo(2, 20)} - {${c} · [${a} - (${b} - ${d})^2]}`;
      default:
        return `{[(${a} - ${b}) · ${c} + ${d}] : ${r.vyber(['2', '(-2)', '(-1)'])}} - ${c}^2`;
    }
  }, (v) => v.j === 1 && Math.abs(v.c) <= 300);
  return vypocet(id, u, s, NAP_VNORENE);
}

interface Slovni {
  text: string;
  uvaha: string;
  zapis: string;
  jednotka: string;
  napoveda: string;
}

const kc = (n: number) => dt(n, 2).replace(/,00$/, '');
/** Teplota do věty s pravým znaménkem minus. */
const st = (t: number) => (t < 0 ? `−${-t}` : String(t));
const hodin = (h: number) => (h <= 4 ? 'hodiny' : 'hodin');

const SLOVNI: ((r: Rng) => Slovni)[] = [
  (r) => {
    const k = r.cislo(3, 8);
    const c1 = r.vyber([290, 350, 390, 450, 490]);
    const m = r.cislo(2, 4);
    const c2 = r.vyber([1490, 1890, 2290, 2490]);
    return {
      text: `Koupíš ${k} rohlíků po ${kc(c1)} Kč a ${m} jogurty po ${kc(c2)} Kč. Platíš stokorunou. Kolik ti vrátí?`,
      uvaha: `Nejdřív zjistíš cenu nákupu: rohlíky stojí $${k} \\cdot ${kc(c1).replace(',', '{,}')}$, jogurty $${m} \\cdot ${kc(c2).replace(',', '{,}')}$. Celý nákup odečteš od stovky, proto je v závorce.`,
      zapis: `100 - (${k} · ${kc(c1)} + ${m} · ${kc(c2)})`,
      jednotka: 'Kč',
      napoveda: 'Celou cenu nákupu dej do závorky a odečti ji od 100 Kč.',
    };
  },
  (r) => {
    const t = -r.cislo(2, 9);
    const d = r.cislo(2, 4);
    const h = r.cislo(2, 5);
    const o = r.cislo(3, 12);
    return {
      text: `Ráno bylo ${st(t)} °C. Pak se ${h} ${hodin(h)} oteplovalo, každou hodinu o ${d} °C. Večer se ochladilo o ${o} °C. Kolik stupňů bylo večer?`,
      uvaha: `Oteplení za ${h} ${hodin(h)} je $${h} \\cdot ${d}$ °C. K ranní teplotě ho přičteš a ochlazení odečteš.`,
      zapis: `${t} + ${h} · ${d} - ${o}`,
      jednotka: '°C',
      napoveda: 'Násobení (oteplení za všechny hodiny) spočítej dřív než sčítání a odčítání.',
    };
  },
  (r) => {
    const X = r.vyber([16000, 20000, 24000, 30000]);
    const q = r.vyber([['1/4', 'čtvrtinu'], ['1/5', 'pětinu'], ['1/2', 'polovinu']] as const);
    const d = r.vyber(['0,3', '0,2', '0,15', '0,25']);
    return {
      text: `Z výplaty ${dt(X, 0).replace(/\B(?=(\d{3})+$)/g, ' ')} Kč dá Jana ${q[1]} na nájem a ${d} výplaty na jídlo. Kolik korun jí zbude?`,
      uvaha: `Na nájem dá $${q[0].replace(/(\d+)\/(\d+)/, '\\frac{$1}{$2}')} \\cdot ${X}$ Kč, na jídlo $${d.replace(',', '{,}')} \\cdot ${X}$ Kč. Obě částky sečteš v závorce a odečteš od výplaty.`,
      zapis: `${X} - (${q[0]} · ${X} + ${d} · ${X})`,
      jednotka: 'Kč',
      napoveda: 'Část z celku spočítáš násobením: polovina z 20 000 je ½ · 20 000. Zlomek a desetinné číslo převeď na stejný tvar.',
    };
  },
  (r) => {
    const a = r.cislo(12, 30);
    const b = r.cislo(8, 20);
    const c = r.vyber([1, 2, 3]);
    const p = r.vyber([250, 300, 350, 400]);
    return {
      text: `Zahrada má tvar obdélníku ${a} m × ${b} m. Kolem celé zahrady bude plot, jen branka široká ${c} m zůstane bez plotu. Metr plotu stojí ${p} Kč. Kolik bude plot stát?`,
      uvaha: `Obvod obdélníku je $2 \\cdot (${a} + ${b})$ m. Bez branky je plot o ${c} m kratší. Délku plotu (v závorce) vynásobíš cenou za metr.`,
      zapis: `[2 · (${a} + ${b}) - ${c}] · ${p}`,
      jednotka: 'Kč',
      napoveda: 'Nejdřív obvod zahrady, pak odečti branku a nakonec vynásob cenou za metr. Proto potřebuješ dvoje závorky.',
    };
  },
  (r) => {
    const a = r.cislo(10, 20);
    const b = r.cislo(3, a - 4);
    return {
      text: `Čtvercová zahrada má stranu ${a} m. Uprostřed je čtvercový záhon se stranou ${b} m, zbytek zahrady je trávník. Kolik m² má trávník?`,
      uvaha: `Obsah čtverce je druhá mocnina strany. Od obsahu zahrady $${a}^2$ odečteš obsah záhonu $${b}^2$.`,
      zapis: `${a}^2 - ${b}^2`,
      jednotka: 'm²',
      napoveda: 'Mocniny spočítej dřív než odčítání. Pozor, není to $(a - b)^2$.',
    };
  },
  (r) => {
    const p = r.vyber(['3/4', '1/2', '1/4']);
    const j = r.vyber(['0,5', '0,25', '0,75']);
    return {
      text: `Kamarádi si objednali 2 pizzy. Petr snědl $${p.replace(/(\d)\/(\d)/, '\\frac{$1}{$2}')}$ pizzy, Jana ${j} pizzy. Zbytek si rozdělili rovným dílem Tom a Eva. Kolik pizzy snědl Tom?`,
      uvaha: `Petr s Janou snědli $${p.replace(/(\d)\/(\d)/, '\\frac{$1}{$2}')} + ${j.replace(',', '{,}')}$ pizzy. To odečteš od dvou pizz a zbytek vydělíš dvěma.`,
      zapis: `[2 - (${p} + ${j})] : 2`,
      jednotka: 'pizzy',
      napoveda: 'Nejdřív kolik snědli Petr s Janou (vnitřní závorka), pak kolik zbylo (hranatá závorka) a nakonec vyděl dvěma.',
    };
  },
  (r) => {
    const t = [r.cislo(-6, 4), r.cislo(-3, 8), r.cislo(0, 10)];
    return {
      text: `V pondělí bylo v poledne ${st(t[0])} °C, v úterý ${st(t[1])} °C a ve středu ${st(t[2])} °C. Jaká byla průměrná polední teplota?`,
      uvaha: 'Průměr: všechny teploty sečteš a součet vydělíš jejich počtem. Součet musí být v závorce, jinak by se dělila jen poslední teplota.',
      zapis: `(${t[0]} + ${z(t[1])} + ${z(t[2])}) : 3`,
      jednotka: '°C',
      napoveda: 'Součet dej do závorky, pak vyděl třemi.',
    };
  },
];

function slovni(r: Rng, id: string, u: Uroven): Priklad {
  let x: Slovni;
  let res: ReseniP;
  for (let i = 0; ; i++) {
    x = r.vyber(SLOVNI)(r);
    res = postupP(prectiVyrazP(x.zapis));
    if (i > 30 || (hezky(res.vysl, 100000) && (x.jednotka !== 'Kč' || res.vysl.c >= 0))) break;
  }
  return { id, uroven: u, slovni: x.text, zadaniTex: res.zadaniTex, odpoved: odpovedH(res), reseni: [{ nadpis: x.uvaha, reseni: res }], jednotka: x.jednotka, napoveda: x.napoveda };
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'prednost'
  | 'zleva'
  | 'zavorka'
  | 'desetinna'
  | 'mocniny'
  | 'zaporna'
  | 'vnorene'
  | 'zlomky'
  | 'rovnost'
  | 'zavorky'
  | 'smisene'
  | 'slozeny'
  | 'mocninyZlomku'
  | 'slozene'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { prednost, zleva, zavorka, desetinna },
  2: { mocniny, zaporna, vnorene, zlomky, rovnost, zavorky },
  3: { smisene, slozeny, mocninyZlomku, slozene, zavorky, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['prednost', 0.3], ['zleva', 0.2], ['zavorka', 0.3], ['desetinna', 0.2]],
  2: [['mocniny', 0.2], ['zaporna', 0.17], ['vnorene', 0.15], ['zlomky', 0.18], ['rovnost', 0.15], ['zavorky', 0.15]],
  3: [['smisene', 0.22], ['slozeny', 0.16], ['mocninyZlomku', 0.14], ['slozene', 0.12], ['zavorky', 0.1], ['slovni', 0.26]],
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
  return TYPY[uroven][typ]!(r, `po${uroven}-${typ}-${seed}`, uroven);
}
