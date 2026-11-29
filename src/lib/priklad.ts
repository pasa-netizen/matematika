// Společné typy pro generátory příkladů a kontrolu odpovědí.

import { precti, rovnaSe, tex, zkontroluj, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import type { Znak } from './zlomky-zaklady.ts';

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
  | { typ: 'porovnani'; znak: Znak; leva?: string; prava?: string };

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

/** Správná odpověď v LaTeXu (pro vyhodnocení testu). */
export function texSpravne(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'porovnani') return p.reseni[p.reseni.length - 1].reseni.zaverTex ?? o.znak;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'tvar') return `\\frac{${o.hodnota.c}}{${o.hodnota.j}}`;
  return tex(o.hodnota, { smisene: true });
}

/** Kontrola, že poslední krok postupu vede ke stejné odpovědi, jakou čeká kontrola (používají testy). */
export function postupSediSOdpovedi(p: Priklad): boolean {
  const r = p.reseni[p.reseni.length - 1].reseni;
  const o = p.odpoved;
  if (o.typ === 'zlomek' || o.typ === 'tvar') {
    if (!r.vysledek) return !!r.zaverTex;
    return r.vysledek.c === o.hodnota.c && r.vysledek.j === o.hodnota.j;
  }
  if (o.typ === 'porovnani') return !!r.zaverTex && r.zaverTex.includes(` ${o.znak} `);
  return !!r.zaverTex;
}
