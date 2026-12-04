// Společné typy pro generátory příkladů a kontrolu odpovědí.

import { jeZakladniTvar, precti, rovnaSe, tex, zkontroluj, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import type { Znak } from './zlomky-zaklady.ts';
import { jePrvocislo, prectiRozklad, prectiSeznam } from './delitelnost.ts';
import { naRad, prectiDes, rovnaSe as rovnaSeDes, texD, texDesZlomek, type Des } from './desetinna.ts';
import { prectiCelaCisla, seznamTex, type OsaZadani } from './cela-cisla.ts';
import { rozvoj, texRozvoj } from './prevody.ts';
import { porovnejZ, prectiQ, prectiSeznamQ, stejnyRozvoj } from './racionalni.ts';

export type Uroven = 1 | 2 | 3;

export const NAZVY_UROVNI: Record<Uroven, string> = {
  1: 'Na začátku',
  2: 'Na cestě',
  3: 'Splněno',
};

/** Co žák odpovídá a jak se to kontroluje. */
export type Odpoved =
  /** zlomek, správně je jen základní tvar (smíšené číslo je v pořádku) */
  | { typ: 'zlomek'; hodnota: Zlomek }
  /** zlomek v přesně daném tvaru (rozšiřování): hodnota i čitatel a jmenovatel */
  | { typ: 'tvar'; hodnota: Zlomek }
  /** celé číslo */
  | { typ: 'cislo'; hodnota: number }
  /** znak porovnání; u slovní úlohy mohou mít strany popisky */
  | { typ: 'porovnani'; znak: Znak; leva?: string; prava?: string }
  /** odpověď ano / ne */
  | { typ: 'anoNe'; ano: boolean }
  /** seznam přirozených čísel, na pořadí nezáleží (např. všichni dělitelé) */
  | { typ: 'seznam'; hodnoty: number[] }
  /** rozklad čísla na prvočinitele, na pořadí nezáleží */
  | { typ: 'rozklad'; cislo: number; cinitele: number[] }
  /** desetinné číslo; když je dané mist (zaokrouhlování), musí mít výsledek přesně tolik desetinných míst */
  | { typ: 'desetinne'; hodnota: Des; mist?: number }
  /** desetinný zlomek (jmenovatel 10, 100, 1 000 …) */
  | { typ: 'desZlomek'; hodnota: Des }
  /** smíšené číslo (zlomková část v základním tvaru), u celého čísla jen celé číslo */
  | { typ: 'smisene'; hodnota: Zlomek }
  /** nepravý zlomek v základním tvaru (ne smíšené číslo) */
  | { typ: 'nepravy'; hodnota: Zlomek }
  /** seznam celých čísel (i záporných), na pořadí nezáleží */
  | { typ: 'celaSeznam'; hodnoty: number[] }
  /** celá čísla seřazená v daném pořadí */
  | { typ: 'poradi'; hodnoty: number[] }
  /** desetinné číslo, u periodického s periodou v závorce: 0,8(3) (téma 2.12) */
  | { typ: 'periodicke'; hodnota: Zlomek }
  /** racionální čísla seřazená v daném pořadí (oddělená středníkem), texy jsou zápisy ze zadání */
  | { typ: 'poradiQ'; hodnoty: Zlomek[]; texy: string[] };

/** Postup, jak ho umí zobrazit komponenta Postup. */
export interface ReseniZobrazeni {
  kroky: Krok[];
  zadaniTex: string;
  /** výsledek jako zlomek (pak se poslední řádek složí ze zadání a výsledku) */
  vysledek?: Zlomek;
  /** hotový poslední řádek, má přednost před vysledek */
  zaverTex?: string;
}

export interface Priklad {
  id: string;
  uroven: Uroven;
  /** slovní zadání; matematika je mezi znaky $…$ */
  slovni?: string;
  /** krátký pokyn nad výpočtem, např. „Zkrať na základní tvar.“ */
  pokyn?: string;
  /** výpočet v LaTeXu */
  zadaniTex: string;
  /** jak výpočet ukázat žákovi; výchozí je „zadaniTex = ?“ */
  zobrazeniTex?: string;
  odpoved: Odpoved;
  /** postup řešení, u slovních úloh může mít víc částí */
  reseni: { nadpis?: string; reseni: ReseniZobrazeni }[];
  /** jednotka odpovědi u slovní úlohy, např. „km“ */
  jednotka?: string;
  /** číselná osa nakreslená u zadání (téma 2.10) */
  osa?: OsaZadani;
  /** číselná osa se zlomky u zadání (téma 2.12): od, do, počet dílků mezi celými čísly a hledaný bod */
  osaQ?: { od: number; do: number; j: number; bod: Zlomek; jmeno?: string };
  napoveda: string;
}

export const ZNAKY: Znak[] = ['<', '=', '>'];

export function zkontrolujOdpoved(o: Odpoved, vstup: string): Hodnoceni {
  const s = vstup.trim();
  if (o.typ === 'zlomek') return zkontroluj(s, o.hodnota);

  if (o.typ === 'porovnani') {
    if (!ZNAKY.includes(s as Znak)) return { stav: 'neplatne', zprava: 'Vyber jeden ze znaků <, = nebo >.' };
    return s === o.znak
      ? { stav: 'spravne', zprava: 'Správně!' }
      : { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
  }

  if (o.typ === 'anoNe') {
    if (s !== 'ano' && s !== 'ne') return { stav: 'neplatne', zprava: 'Vyber Ano, nebo Ne.' };
    return (s === 'ano') === o.ano
      ? { stav: 'spravne', zprava: 'Správně!' }
      : { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
  }

  if (o.typ === 'seznam') return zkontrolujSeznam(o.hodnoty, s);
  if (o.typ === 'celaSeznam') return zkontrolujCelaSeznam(o.hodnoty, s);
  if (o.typ === 'poradi') return zkontrolujPoradi(o.hodnoty, s);
  if (o.typ === 'rozklad') return zkontrolujRozklad(o.cislo, s);
  if (o.typ === 'desetinne') return zkontrolujDesetinne(o.hodnota, o.mist, s);
  if (o.typ === 'desZlomek') return zkontrolujDesZlomek(o.hodnota, s);
  if (o.typ === 'smisene' || o.typ === 'nepravy') return zkontrolujTvarZlomku(o.hodnota, o.typ, s);
  if (o.typ === 'periodicke') return zkontrolujPeriodicke(o.hodnota, s);
  if (o.typ === 'poradiQ') return zkontrolujPoradiQ(o.hodnoty, s);

  const p = precti(s);
  if (o.typ === 'cislo') {
    if (!p) return { stav: 'neplatne', zprava: 'Napiš jedno celé číslo, třeba 12.' };
    if (!rovnaSe(p.hodnota, { c: o.hodnota, j: 1 })) {
      return { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
    }
    if (p.zapis !== 'cele') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jako celé číslo.' };
    return { stav: 'spravne', zprava: 'Správně!' };
  }

  // typ 'tvar'
  if (!p) {
    return { stav: 'neplatne', zprava: 'Tomuhle zápisu nerozumím. Zlomek piš takto: 3/4.' };
  }
  if (!rovnaSe(p.hodnota, o.hodnota)) {
    return { stav: 'spatne', zprava: 'To není správně. Rozšířený zlomek musí mít stejnou hodnotu jako původní.' };
  }
  if (p.zapis !== 'zlomek' || p.hodnota.c !== o.hodnota.c || p.hodnota.j !== o.hodnota.j) {
    return {
      stav: 'zkratit',
      zprava: `Hodnota sedí, ale zlomek má mít jmenovatele ${o.hodnota.j}. Vynásob čitatele i jmenovatele stejným číslem.`,
    };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

function zkontrolujDesetinne(spravne: Des, mist: number | undefined, vstup: string): Hodnoceni {
  const p = prectiDes(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš desetinné číslo s desetinnou čárkou, třeba 3,25.' };
  if (!rovnaSeDes(p, spravne)) return { stav: 'spatne', zprava: SPATNE };
  if (mist !== undefined && p.d !== mist) {
    const rad = naRad(mist);
    if (mist === 0) return { stav: 'zkratit', zprava: `Hodnota sedí, ale zaokrouhluješ ${rad}: napiš výsledek bez desetinné čárky.` };
    if (p.d < mist) return { stav: 'zkratit', zprava: `Hodnota sedí, ale při zaokrouhlení ${rad} musí výsledek mít ${mist === 1 ? 'jedno desetinné místo' : `${mist} desetinná místa`}. Nulu na konci nevynechávej.` };
    return { stav: 'zkratit', zprava: `Hodnota sedí, ale zaokrouhluješ ${rad}: napiš jen ${mist === 1 ? 'jedno desetinné místo' : `${mist} desetinná místa`}.` };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujDesZlomek(spravne: Des, vstup: string): Hodnoceni {
  const p = precti(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš zlomek takto: 45/100.' };
  if (!rovnaSe(p.hodnota, { c: spravne.n, j: 10 ** spravne.d })) return { stav: 'spatne', zprava: SPATNE };
  if (p.zapis !== 'zlomek') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jako zlomek, třeba 45/100.' };
  const j = Number(vstup.split('/')[1]?.trim());
  if (!/^10*$/.test(String(j)) || j === 1) {
    return { stav: 'zkratit', zprava: 'Hodnota sedí, ale desetinný zlomek má ve jmenovateli 10, 100, 1 000 … Zlomek nekrať.' };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Smíšené číslo, nebo nepravý zlomek: hodnota i tvar zápisu. */
function zkontrolujTvarZlomku(spravne: Zlomek, tvar: 'smisene' | 'nepravy', vstup: string): Hodnoceni {
  const p = precti(vstup);
  const priklad = tvar === 'smisene' ? '2 3/4 (celá část, mezera, zlomek)' : '11/4';
  if (!p) return { stav: 'neplatne', zprava: `Tomuhle zápisu nerozumím. ${tvar === 'smisene' ? 'Smíšené číslo' : 'Zlomek'} piš takto: ${priklad}.` };
  if (!rovnaSe(p.hodnota, spravne)) return { stav: 'spatne', zprava: SPATNE };
  if (spravne.j === 1 || spravne.c % spravne.j === 0) {
    return p.zapis === 'cele' ? { stav: 'spravne', zprava: 'Správně!' } : { stav: 'zkratit', zprava: 'Hodnota sedí, ale vyjde celé číslo. Napiš ho bez zlomku.' };
  }
  if (p.zapis === 'desetinne') return { stav: 'zkratit', zprava: `Hodnota sedí, ale napiš ji ${tvar === 'smisene' ? 'jako smíšené číslo' : 'zlomkem'}, třeba ${priklad}.` };
  if (tvar === 'smisene') {
    if (p.zapis !== 'smisene' || !p.zlomkovaCast) return { stav: 'zkratit', zprava: `Hodnota sedí, ale napiš ji jako smíšené číslo, třeba ${priklad}.` };
    if (p.zlomkovaCast.c >= p.zlomkovaCast.j) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale ve smíšeném čísle musí být zlomek menší než 1.' };
    if (!jeZakladniTvar(p.zlomkovaCast)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ve smíšeném čísle ještě zkrať.' };
    return { stav: 'spravne', zprava: 'Správně!' };
  }
  if (p.zapis === 'smisene') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji jako nepravý zlomek, třeba 11/4.' };
  if (!jeZakladniTvar(p.hodnota)) return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujSeznam(spravne: number[], vstup: string): Hodnoceni {
  const p = prectiSeznam(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš čísla oddělená čárkou, třeba 1, 2, 4.' };
  const mnozina = new Set(spravne);
  const navic = [...new Set(p)].filter((x) => !mnozina.has(x));
  if (navic.length) {
    const t = navic.slice(0, 3).join(', ');
    return { stav: 'spatne', zprava: `${navic.length === 1 ? `Číslo ${t} sem nepatří` : `Čísla ${t} sem nepatří`}. Zkus to znovu, nebo si nech poradit.` };
  }
  const chybi = spravne.filter((x) => !p.includes(x)).length;
  if (chybi) {
    return {
      stav: 'spatne',
      zprava: `Všechna napsaná čísla jsou správně, ale ${chybi === 1 ? 'jedno číslo chybí' : `chybí ještě ${chybi} ${chybi <= 4 ? 'čísla' : 'čísel'}`}. Zkus to znovu, nebo si nech poradit.`,
    };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

const tvarCisla = (n: number) => (n === 1 ? 'Číslo' : 'Čísla');
const cisel = (n: number) => (n === 1 ? 'jedno číslo' : n <= 4 ? `${n} čísla` : `${n} čísel`);
const textCC = (x: number) => (x < 0 ? `−${-x}` : String(x));

function zkontrolujCelaSeznam(spravne: number[], vstup: string): Hodnoceni {
  const p = prectiCelaCisla(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš celá čísla oddělená čárkou nebo středníkem, třeba -2, 0, 3.' };
  const mnozina = new Set(spravne);
  const navic = [...new Set(p)].filter((x) => !mnozina.has(x));
  if (navic.length) {
    const t = navic.slice(0, 3).map(textCC).join(', ');
    return { stav: 'spatne', zprava: `${tvarCisla(navic.length)} ${t} sem nepatří. Zkus to znovu, nebo si nech poradit.` };
  }
  const chybi = spravne.filter((x) => !p.includes(x)).length;
  if (chybi) return { stav: 'spatne', zprava: `Všechna napsaná čísla jsou správně, ale ${chybi === 1 ? 'jedno číslo chybí' : `chybí ještě ${cisel(chybi)}`}. Zkus to znovu, nebo si nech poradit.` };
  if (p.length !== new Set(p).size) return { stav: 'zkratit', zprava: 'Čísla jsou správně, ale některé jsi napsal/a dvakrát.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujPoradi(spravne: number[], vstup: string): Hodnoceni {
  const p = prectiCelaCisla(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš celá čísla oddělená čárkou nebo středníkem, třeba -5, -2, 0, 3.' };
  const serad = (a: number[]) => [...a].sort((x, y) => x - y).join(',');
  if (serad(p) !== serad(spravne)) {
    return {
      stav: 'spatne',
      zprava: p.length !== spravne.length ? `Seřadit máš ${cisel(spravne.length)}, ty jsi napsal/a ${p.length}. Zkus to znovu.` : 'Napsaná čísla neodpovídají zadání. Spočítal/a jsi správně absolutní hodnoty? Zkus to znovu, nebo si nech poradit.',
    };
  }
  if (p.join(',') !== spravne.join(',')) return { stav: 'spatne', zprava: 'Čísla jsou správná, ale pořadí ne. Zkus to znovu, nebo si nech poradit.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujPeriodicke(spravne: Zlomek, vstup: string): Hodnoceni {
  const p = prectiQ(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš desetinné číslo s čárkou. Periodu dej do závorky, třeba 0,8(3) nebo -0,(6).' };
  const r = rozvoj(spravne);
  if (!rovnaSe(p.v, spravne)) {
    if (p.z === 'des' && r.perioda) {
      return { stav: 'spatne', zprava: 'To není přesná hodnota. Číslo je periodické: číslice, které se opakují, napiš do závorky, třeba 0,(3).' };
    }
    return { stav: 'spatne', zprava: SPATNE };
  }
  if (p.z === 'zlomek' || p.z === 'smisene') return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš ji desetinným číslem.' };
  if (p.z === 'per' && p.r && !stejnyRozvoj(p.r, r)) {
    return { stav: 'zkratit', zprava: 'Hodnota sedí, ale periodu zapiš co nejkratší a od místa, kde se číslice začnou opakovat.' };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujPoradiQ(spravne: Zlomek[], vstup: string): Hodnoceni {
  const p = prectiSeznamQ(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš čísla oddělená středníkem, třeba -3/4; -0,5; 1/3.' };
  if (p.length !== spravne.length) return { stav: 'spatne', zprava: `Seřadit máš ${cisel(spravne.length)}, ty jsi napsal/a ${p.length}. Čísla odděluj středníkem.` };
  const serad = (a: Zlomek[]) => [...a].sort(porovnejZ);
  const a = serad(p.map((x) => x.v));
  const b = serad(spravne);
  if (a.some((x, i) => porovnejZ(x, b[i]) !== 0)) return { stav: 'spatne', zprava: 'Napsaná čísla neodpovídají číslům ze zadání. Zkus to znovu, nebo si nech poradit.' };
  if (p.some((x, i) => porovnejZ(x.v, spravne[i]) !== 0)) return { stav: 'spatne', zprava: 'Čísla jsou správná, ale pořadí ne. Zkus to znovu, nebo si nech poradit.' };
  return { stav: 'spravne', zprava: 'Správně!' };
}

function zkontrolujRozklad(n: number, vstup: string): Hodnoceni {
  const p = prectiRozklad(vstup);
  if (!p) return { stav: 'neplatne', zprava: 'Napiš rozklad jako součin, třeba 2 · 2 · 3 nebo 2*2*3.' };
  const soucin = p.reduce((a, b) => a * b, 1);
  if (soucin !== n) return { stav: 'spatne', zprava: `Součin tvých čísel je ${soucin}, ne ${n}. Zkus to znovu, nebo si nech poradit.` };
  if (p.includes(1)) return { stav: 'zkratit', zprava: 'Součin sedí, ale jednička do rozkladu nepatří: není to prvočíslo.' };
  const slozene = p.find((x) => !jePrvocislo(x));
  if (slozene) return { stav: 'zkratit', zprava: `Součin sedí, ale ${slozene} není prvočíslo. Rozlož ho dál.` };
  return { stav: 'spravne', zprava: 'Správně!' };
}

/** Správná odpověď v LaTeXu (pro vyhodnocení testu). */
export function texSpravne(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'porovnani') return p.reseni[p.reseni.length - 1].reseni.zaverTex ?? o.znak;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'anoNe') return o.ano ? '\\text{ano}' : '\\text{ne}';
  if (o.typ === 'seznam') return o.hodnoty.join(', ');
  if (o.typ === 'celaSeznam' || o.typ === 'poradi') return seznamTex(o.hodnoty);
  if (o.typ === 'rozklad') return `${o.cislo} = ${o.cinitele.join(' \\cdot ')}`;
  if (o.typ === 'tvar') return `\\frac{${o.hodnota.c}}{${o.hodnota.j}}`;
  if (o.typ === 'desetinne') return texD(o.hodnota);
  if (o.typ === 'desZlomek') return texDesZlomek(o.hodnota);
  if (o.typ === 'nepravy') return tex(o.hodnota);
  if (o.typ === 'periodicke') return texRozvoj(rozvoj(o.hodnota));
  if (o.typ === 'poradiQ') return o.texy.join(';\\; ');
  return tex(o.hodnota, { smisene: true });
}

/** Kontrola, že poslední krok postupu vede ke stejné odpovědi, jakou čeká kontrola (používají testy). */
export function postupSediSOdpovedi(p: Priklad): boolean {
  const r = p.reseni[p.reseni.length - 1].reseni;
  const o = p.odpoved;
  if (o.typ === 'zlomek' || o.typ === 'tvar' || o.typ === 'smisene' || o.typ === 'nepravy') {
    if (!r.vysledek) return !!r.zaverTex;
    return r.vysledek.c === o.hodnota.c && r.vysledek.j === o.hodnota.j;
  }
  if (o.typ === 'porovnani') return !!r.zaverTex && r.zaverTex.includes(` ${o.znak} `);
  if (o.typ === 'anoNe') return !!r.zaverTex && r.zaverTex.startsWith(o.ano ? '\\text{Ano' : '\\text{Ne');
  if (o.typ === 'seznam') return !!r.zaverTex && r.zaverTex.endsWith(` ${o.hodnoty.join(', ')}`);
  if (o.typ === 'rozklad') return !!r.zaverTex && r.zaverTex.endsWith(`= ${o.cinitele.join(' \\cdot ')}`);
  if (o.typ === 'desetinne') return !!r.zaverTex && new RegExp(`(=|\\\\doteq) ${texD(o.hodnota).replace(/[\\{}]/g, '\\$&')}(\\\\text\\{[^}]*\\})?$`).test(r.zaverTex);
  if (o.typ === 'desZlomek') return !!r.zaverTex && r.zaverTex.endsWith(texDesZlomek(o.hodnota));
  if (o.typ === 'periodicke') return !!r.zaverTex && r.zaverTex.endsWith(`= ${texRozvoj(rozvoj(o.hodnota))}`);
  return !!r.zaverTex;
}
