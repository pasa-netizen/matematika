/**
 * Údaje o provozovateli webu. Zobrazují se v patičce a na stránkách Kontakt a Soukromí.
 *
 * Provozovatel je teď nepodnikající osoba. Po založení živnosti (plán: leden 2027) doplň
 * ico, adresa a zapis. Udělej to před žádostí o zařazení do sítě Seznam Partner: chybějící
 * provozovatel je nejčastější důvod zamítnutí webu.
 *
 * Prázdná hodnota ('') = řádek se na webu vůbec neukáže. Co Seznam vyžaduje:
 * - OSVČ: jméno, IČO, místo podnikání, zápis v živnostenském rejstříku, e-mail nebo telefon
 * - nepodnikající osoba: jméno, kontaktní adresa, e-mail (ico a zapis nech prázdné)
 */
export const provozovatel = {
  jmeno: 'Patrik Reindl',
  ico: '',
  adresa: '',
  zapis: '',
  email: 'matikuj@seznam.cz',
  telefon: '',
};

const zastupny = (h: string) => h.includes('(doplnit');

/** Názvy polí, ve kterých je pořád zástupný text. */
export const nevyplneno = Object.entries(provozovatel)
  .filter(([, h]) => zastupny(h))
  .map(([pole]) => pole);
