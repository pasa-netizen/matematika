// Stavby z krychlí (téma 2.36): plán stavby (čtvercová síť, ve které číslo říká, kolik krychlí stojí
// na políčku), nárys, půdorys a bokorys, počet krychlí a nejmenší a největší stavba se zadanými
// pohledy. První řádek plánu je zadní řada, poslední řádek přední. Zdroje viz hlavička promitani.ts.

import { ChybaT } from './telesa.ts';

/** Výšky sloupců: plan[řádek od zadní řady][sloupec zleva]. */
export type Plan = number[][];
/** Pohled ve čtvercové síti: řádky shora, 1 = vybarvený čtverec. */
export type Mriz = number[][];
export type Smer = 'narys' | 'pudorys' | 'bokorys' | 'bokorysZleva';

export const NAZEV_POHLEDU: Record<Smer, string> = { narys: 'nárys', pudorys: 'půdorys', bokorys: 'bokorys', bokorysZleva: 'bokorys zleva' };

/** Plán ze zápisu „210/110“ (řádky odzadu dopředu). */
export function prectiPlan(s: string, max = 5): Plan {
  const p = s.trim().split(/[/\n]+/).map((x) => [...x.replace(/[\s,;]/g, '')].map(Number));
  if (!p.length || !p[0].length || p.some((x) => x.some((v) => !Number.isInteger(v)))) throw new ChybaT('Plán zapiš po řadách odzadu dopředu, třeba 210/110.');
  if (p.some((x) => x.length !== p[0].length)) throw new ChybaT('Všechny řady plánu musí mít stejný počet políček. Prázdné políčko zapiš nulou.');
  if (p.length > 5 || p[0].length > 5 || p.some((x) => x.some((v) => v > max))) throw new ChybaT(`Plán může mít nejvýš 5 × 5 políček a výšky do ${max}.`);
  if (p.every((x) => x.every((v) => v === 0))) throw new ChybaT('Na plánu není žádná krychle.');
  return p;
}
export const textPlanu = (p: Plan) => p.map((x) => x.join('')).join('/');

export const pocetKrychli = (p: Plan) => p.flat().reduce((a, b) => a + b, 0);

/** Nárys: nejvyšší sloupec za sebou, zleva doprava. */
export const vyskyNarysu = (p: Plan) => p[0].map((_, s) => Math.max(...p.map((x) => x[s])));
/** Bokorys zprava: vlevo je přední řada. Zleva je vlevo zadní řada. */
export const vyskyBokorysu = (p: Plan, zleva = false) => {
  const v = p.map((x) => Math.max(...x));
  return zleva ? v : v.reverse();
};

/** Sloupce daných výšek jako síť s danou výškou. */
export const sloupce = (v: number[], h = Math.max(...v)): Mriz => Array.from({ length: h }, (_, i) => v.map((x) => (x >= h - i ? 1 : 0)));
export function pohledStavby(p: Plan, s: Smer, h?: number): Mriz {
  if (s === 'pudorys') return p.map((x) => x.map((v) => (v > 0 ? 1 : 0)));
  return sloupce(s === 'narys' ? vyskyNarysu(p) : vyskyBokorysu(p, s === 'bokorysZleva'), h);
}

export const textMrize = (m: Mriz) => m.map((x) => x.join('')).join('/');
export const prectiMriz = (s: string): Mriz | null => {
  const m = s.split('/').map((x) => [...x].map(Number));
  return m.length && m[0].length && m.every((x) => x.length === m[0].length && x.every((v) => v === 0 || v === 1)) ? m : null;
};
/** Ořízne prázdné okraje, aby nezáleželo na umístění obrázku v síti. */
export function orizni(m: Mriz): Mriz {
  const radky = m.map((x, i) => (x.some(Boolean) ? i : -1)).filter((i) => i >= 0);
  if (!radky.length) return [];
  const sl = m[0].map((_, j) => (m.some((x) => x[j]) ? j : -1)).filter((j) => j >= 0);
  return m.slice(radky[0], radky[radky.length - 1] + 1).map((x) => x.slice(sl[0], sl[sl.length - 1] + 1));
}
export const stejne = (a: Mriz, b: Mriz) => textMrize(orizni(a)) === textMrize(orizni(b));
export const zrcadli = (m: Mriz): Mriz => m.map((x) => [...x].reverse());

/**
 * Největší stavba se zadaným nárysem a bokorysem (případně půdorysem): na každém políčku stojí
 * tolik krychlí, kolik dovolí oba pohledy. Vrátí null, když pohledy k sobě nepatří.
 */
export function nejvetsi(narys: number[], bokorys: number[], pudorys?: Mriz): Plan | null {
  const r = bokorys.length;
  const p: Plan = Array.from({ length: r }, (_, i) => narys.map((n, s) => (pudorys && !pudorys[i][s] ? 0 : Math.min(n, bokorys[r - 1 - i]))));
  return odpovida(p, narys, bokorys, pudorys) ? p : null;
}
const odpovida = (p: Plan, narys: number[], bokorys: number[], pudorys?: Mriz) =>
  vyskyNarysu(p).join() === narys.join() && vyskyBokorysu(p).join() === bokorys.join() && (!pudorys || textMrize(pohledStavby(p, 'pudorys')) === textMrize(pudorys));

/** Nejmenší stavba se zadanými pohledy: prohledá všechny možnosti (na políčku stačí nejmenší nebo největší povolená výška). */
export function nejmensi(narys: number[], bokorys: number[], pudorys?: Mriz): Plan | null {
  const M = nejvetsi(narys, bokorys, pudorys);
  if (!M) return null;
  const [r, s] = [M.length, M[0].length];
  let best: Plan = M;
  let bestN = pocetKrychli(M);
  const p = M.map((x) => x.map(() => 0));
  const jdi = (i: number, n: number) => {
    if (n >= bestN) return;
    if (i === r * s) {
      if (odpovida(p, narys, bokorys, pudorys)) {
        best = p.map((x) => [...x]);
        bestN = n;
      }
      return;
    }
    const [a, b] = [Math.floor(i / s), i % s];
    for (const v of new Set([pudorys ? Math.min(1, M[a][b]) : 0, M[a][b]])) {
      p[a][b] = v;
      jdi(i + 1, n + v);
    }
    p[a][b] = 0;
  };
  jdi(0, 0);
  return best;
}

// ---------------------------------------------------------------------------
// Je na obrázku ve volném rovnoběžném promítání vidět každý sloupec?

const Q = Math.SQRT1_2 / 2;
/** Vidíš z pohledu zepředu zprava shora aspoň část vršku každého sloupce i každého prázdného políčka? */
export function vseVidet(p: Plan, podil = 0.15): boolean {
  const [r, s] = [p.length, p[0].length];
  // řádek i má hloubku y od r−1−i do r−i
  const vysku = (x: number, y: number) => {
    const [j, i] = [Math.floor(x), r - 1 - Math.floor(y)];
    return j >= 0 && j < s && i >= 0 && i < r ? p[i][j] : 0;
  };
  for (let i = 0; i < r; i++)
    for (let j = 0; j < s; j++) {
      let vid = 0;
      for (let a = 0; a < 6; a++)
        for (let b = 0; b < 6; b++) {
          const [x0, y0, z0] = [j + (a + 0.5) / 6, r - 1 - i + (b + 0.5) / 6, p[i][j]];
          let ok = true;
          for (let t = 0.02; t < r + 1 && ok; t += 0.05) ok = vysku(x0 + Q * t, y0 - t) <= z0 + Q * t + 1e-9;
          if (ok) vid++;
        }
      if (vid / 36 < podil) return false;
    }
  return true;
}

// ---------------------------------------------------------------------------
// Odpověď: vybarvené čtverečky (typ odpovědi „mrizka“)

export interface RadaMrize {
  vzor: string;
  zprava: string;
}
export function zkontrolujMriz(vzor: string, vstup: string, rady: RadaMrize[] = []): { stav: 'spravne' | 'spatne' | 'neplatne'; zprava: string } {
  const [m, w] = [prectiMriz(vstup), prectiMriz(vzor)!];
  if (!m || !m.flat().some(Boolean)) return { stav: 'neplatne', zprava: 'Vybarvi čtverečky, které v pohledu vidíš.' };
  if (stejne(m, w)) return { stav: 'spravne', zprava: 'Správně!' };
  const rada = rady.find((x) => stejne(prectiMriz(x.vzor)!, m));
  return { stav: 'spatne', zprava: rada?.zprava ?? 'To není správně. Zkus to znovu, nebo si nech poradit.' };
}

/** Pohled slovy: „sloupce zleva 3, 1, 2“, u půdorysu řady odzadu. */
export function popisPohledu(p: Plan, s: Smer): string {
  if (s === 'pudorys') return `řady odzadu ${pohledStavby(p, 'pudorys').map((x) => x.map((v) => (v ? '■' : '□')).join('')).join(' ')}`;
  return `výšky zleva ${(s === 'narys' ? vyskyNarysu(p) : vyskyBokorysu(p, s === 'bokorysZleva')).join(', ')}`;
}
