/**
 * Údaje o provozovateli webu. Zobrazují se v patičce a na stránkách Kontakt a Soukromí.
 *
 * TEĎ JSOU TU ZÁSTUPNÉ TEXTY. Před žádostí o zařazení do sítě Seznam Partner je přepiš
 * na skutečné: chybějící provozovatel je nejčastější důvod zamítnutí webu.
 *
 * Prázdná hodnota ('') = řádek se na webu vůbec neukáže. Co Seznam vyžaduje:
 * - OSVČ: jméno, IČO, místo podnikání, zápis v živnostenském rejstříku, e-mail nebo telefon
 * - nepodnikající osoba: jméno, kontaktní adresa, e-mail (ico a zapis nech prázdné)
 */
export const provozovatel = {
  jmeno: 'Lorem Ipsum (doplnit jméno a příjmení)',
  ico: '00000000 (doplnit)',
  adresa: 'Dolor sit amet 123, 000 00 Lorem (doplnit)',
  zapis: 'Fyzická osoba zapsaná v živnostenském rejstříku, úřad: Lorem ipsum (doplnit)',
  email: 'lorem@ipsum.example (doplnit)',
  telefon: '',
};

const zastupny = (h: string) => h.includes('(doplnit');

/** Názvy polí, ve kterých je pořád zástupný text. */
export const nevyplneno = Object.entries(provozovatel)
  .filter(([, h]) => zastupny(h))
  .map(([pole]) => pole);
