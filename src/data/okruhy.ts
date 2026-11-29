export const OKRUHY = [
  { id: 'cislo', nazev: 'Číslo a početní operace', barva: 'var(--o-cislo)' },
  { id: 'mereni', nazev: 'Měření a výpočty', barva: 'var(--o-mereni)' },
  { id: 'geometrie', nazev: 'Geometrie v rovině a v prostoru', barva: 'var(--o-geometrie)' },
  { id: 'statistika', nazev: 'Statistika a pravděpodobnost', barva: 'var(--o-statistika)' },
  { id: 'algebra', nazev: 'Algebra', barva: 'var(--o-algebra)' },
] as const;

export type OkruhId = (typeof OKRUHY)[number]['id'];

export interface Tema {
  id: string;
  nazev: string;
  okruh: OkruhId;
  rocnik: string;
  rocniky: number[];
  ovu: string[];
  nastroje: ('G' | 'K' | 'I')[];
  novy: boolean;
  rozsireni: boolean;
}

export const NASTROJE: Record<string, string> = {
  G: 'generátor příkladů',
  K: 'kalkulačka s postupem',
  I: 'interaktivní model',
};

export const rvpOdkaz = (kod: string) => `https://prohlednout.rvp.cz/ovu/${kod.toLowerCase()}`;
