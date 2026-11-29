// Sady příkladů pro procvičování a kontrolní test. Komponenta dostane jen název sady
// (do ostrůvku Astro nejde předat funkci), generátor si najde tady.

import { generuj as genScitani } from './generator-zlomky.ts';
import { generuj as genZaklady, type TypPrikladu } from './generator-zlomky-zaklady.ts';
import type { Priklad, Uroven } from './priklad.ts';

export interface Sada {
  generuj: (uroven: Uroven, seed: number, volby?: { slovni?: boolean; typ?: TypPrikladu }) => Priklad;
  popisUrovni: Record<Uroven, string>;
  /** klíč pro uložení skóre v prohlížeči */
  klic: string;
  /** co žák po úspěšném testu „ovládá“ */
  dovednost: string;
  /** složení kontrolního testu */
  test: { u: Uroven; slovni?: boolean; typ?: TypPrikladu }[];
  /** pokyn nad testem */
  pokynTestu: string;
}

export const SADY = {
  scitani: {
    generuj: genScitani,
    popisUrovni: {
      1: 'Stejní jmenovatelé, nebo je jeden jmenovatel násobkem druhého.',
      2: 'Různí jmenovatelé: hledáš společného jmenovatele (NSN).',
      3: 'Smíšená čísla, celá čísla a slovní úlohy ze života.',
    },
    klic: 'procvicovani-zlomky-scitani',
    dovednost: 'Sčítání a odčítání zlomků ovládáš.',
    test: [{ u: 1 }, { u: 1 }, { u: 2 }, { u: 2 }, { u: 2 }, { u: 3, slovni: false }, { u: 3, slovni: false }, { u: 3, slovni: true }],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Výsledky zapiš v základním tvaru.',
  },
  zaklady: {
    generuj: genZaklady,
    popisUrovni: {
      1: 'Rozšiř daným číslem, zkrať jedním krokem, doplň chybějící číslo, porovnej zlomky se stejným jmenovatelem nebo čitatelem.',
      2: 'Základní tvar u větších čísel, doplňování přes krácení, porovnání zlomků s různými jmenovateli.',
      3: 'Slovní úlohy: jaká je to část celku, kolik je to kusů, kdo má víc.',
    },
    klic: 'procvicovani-zlomky-zaklady',
    dovednost: 'Rozšiřování, krácení i porovnávání zlomků ovládáš.',
    test: [
      { u: 1, typ: 'rozsir' },
      { u: 1, typ: 'porovnej' },
      { u: 2, typ: 'zkrat' },
      { u: 2, typ: 'dopln' },
      { u: 2, typ: 'porovnej' },
      { u: 3, typ: 'cast' },
      { u: 3, typ: 'kdoVic' },
      { u: 3, typ: 'mnozstvi' },
    ],
    pokynTestu: 'Vyřeš všechny příklady, pak klikni na Vyhodnotit. Zkrácené zlomky zapiš v základním tvaru.',
  },
} satisfies Record<string, Sada>;

export type NazevSady = keyof typeof SADY;
