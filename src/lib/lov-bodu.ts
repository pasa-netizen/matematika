// Výpočty k interaktivnímu modelu tématu 2.34: žák posouvá bod X a hledá místa s danou vlastností.
// Pevně zadané body a přímky, měření v bodě X a nejbližší bod hledané množiny (k „přichycení“).

import type { DruhM } from './mnoziny-bodu.ts';
import { krat, minus, otoc, plus, uhelStupne, vzdal, type Bod, type PrvekK } from './konstrukce.ts';

/** výřez modelu v centimetrech: x ∈ ⟨−X, X⟩, y ∈ ⟨−Y, Y⟩ */
export const MEZ_X = 5.4;
export const MEZ_Y = 4.4;

const O: Bod = [0, 0];
const A: Bod = [-2.4, -0.8];
const B: Bod = [2.4, 0.8];
const [TA, TB]: Bod[] = [[-3, 0], [3, 0]];
/** směry různoběžek ve stupních */
const [UP, UQ] = [-20, 40];
const POLOMER = 3;
const VZDAL_P = 2;
const PUL_PASU = 2.2;

const smer = (f: number) => otoc([1, 0], f);
const odPrimky = (X: Bod, P: Bod, u: Bod) => Math.abs((X[0] - P[0]) * u[1] - (X[1] - P[1]) * u[0]);
const naPrimku = (X: Bod, P: Bod, u: Bod): Bod => {
  const w = minus(X, P);
  return plus(P, krat(u, w[0] * u[0] + w[1] * u[1]));
};
const naKruznici = (X: Bod, S: Bod, r: number): Bod => {
  const d = vzdal(X, S);
  return d < 1e-9 ? plus(S, [r, 0]) : plus(S, krat(minus(X, S), r / d));
};

export const HLEDANI: Record<DruhM, string> = {
  kruznice: `Najdi body, které mají od bodu $S$ vzdálenost $${POLOMER}\\ \\text{cm}$.`,
  osaUsecky: 'Najdi body, které jsou stejně daleko od bodů $A$ a $B$.',
  rovnobezky: `Najdi body, které mají od přímky $p$ vzdálenost $${VZDAL_P}\\ \\text{cm}$.`,
  osaPasu: 'Najdi body, které jsou stejně daleko od rovnoběžek $p$ a $q$.',
  osyUhlu: 'Najdi body, které jsou stejně daleko od různoběžek $p$ a $q$.',
  thalet: 'Najdi body $X$, pro které je úhel $AXB$ pravý.',
};

export interface Mereni {
  popis: string;
  hodnota: number;
  jednotka: 'cm' | '°';
}

export function mereni(d: DruhM, X: Bod): Mereni[] {
  const v = (popis: string, hodnota: number): Mereni => ({ popis, hodnota, jednotka: 'cm' });
  switch (d) {
    case 'kruznice':
      return [v('|XS|', vzdal(X, O))];
    case 'osaUsecky':
      return [v('|XA|', vzdal(X, A)), v('|XB|', vzdal(X, B))];
    case 'rovnobezky':
      return [v('|X, p|', Math.abs(X[1]))];
    case 'osaPasu':
      return [v('|X, p|', Math.abs(X[1] + PUL_PASU)), v('|X, q|', Math.abs(X[1] - PUL_PASU))];
    case 'osyUhlu':
      return [v('|X, p|', odPrimky(X, O, smer(UP))), v('|X, q|', odPrimky(X, O, smer(UQ)))];
    case 'thalet':
      return [{ popis: '|∢AXB|', hodnota: vzdal(X, TA) < 1e-6 || vzdal(X, TB) < 1e-6 ? NaN : uhelStupne(TA, X, TB), jednotka: '°' }];
  }
}

/** Nejbližší bod hledané množiny. */
export function nejblizsi(d: DruhM, X: Bod): Bod {
  switch (d) {
    case 'kruznice':
      return naKruznici(X, O, POLOMER);
    case 'osaUsecky': {
      const u = minus(B, A);
      return naPrimku(X, O, krat([-u[1], u[0]], 1 / vzdal(A, B)));
    }
    case 'rovnobezky':
      return [X[0], X[1] < 0 ? -VZDAL_P : VZDAL_P];
    case 'osaPasu':
      return [X[0], 0];
    case 'osyUhlu': {
      const m = (UP + UQ) / 2;
      const [P, Q] = [naPrimku(X, O, smer(m)), naPrimku(X, O, smer(m + 90))];
      return vzdal(X, P) <= vzdal(X, Q) ? P : Q;
    }
    case 'thalet':
      return naKruznici(X, O, 3);
  }
}

/** Patří bod do množiny? U Thaletovy kružnice se vynechávají krajní body úsečky. */
export function patri(d: DruhM, X: Bod): boolean {
  if (d === 'thalet' && Math.min(vzdal(X, TA), vzdal(X, TB)) < 0.05) return false;
  return vzdal(X, nejblizsi(d, X)) < 1e-6;
}

/** Přichytí bod k množině, když je k ní blíž než tol. */
export function prichyt(d: DruhM, X: Bod, tol: number): Bod {
  const N = nejblizsi(d, X);
  return vzdal(X, N) < tol ? N : X;
}

/** Slovní komentář k poloze bodu X mimo množinu i na ní. */
export function komentar(d: DruhM, X: Bod): string {
  if (patri(d, X)) return 'Trefa! Bod má hledanou vlastnost.';
  const [a, b] = mereni(d, X).map((m) => m.hodnota);
  switch (d) {
    case 'kruznice':
      return a > POLOMER ? 'Bod je od S moc daleko.' : 'Bod je k S moc blízko.';
    case 'rovnobezky':
      return a > VZDAL_P ? 'Bod je od přímky moc daleko.' : 'Bod je k přímce moc blízko.';
    case 'osaUsecky':
      return a < b ? 'Bod je blíž k A.' : 'Bod je blíž k B.';
    case 'osaPasu':
    case 'osyUhlu':
      return a < b ? 'Bod je blíž k přímce p.' : 'Bod je blíž k přímce q.';
    case 'thalet':
      return Number.isNaN(a) || Math.min(vzdal(X, TA), vzdal(X, TB)) < 0.05 ? 'V bodech A a B žádný úhel nevznikne.' : a > 179.5 ? 'Bod leží na úsečce AB.' : a < 0.5 ? 'Bod leží na přímce AB, úhel nevznikne.' : a > 90 ? 'Úhel je větší než pravý, bod je moc blízko.' : 'Úhel je menší než pravý, bod je moc daleko.';
  }
}

const primka = (P: Bod, u: Bod, jm: string, mnozina = false): PrvekK => {
  // konce na okraji výřezu
  const t = Math.min(Math.abs(u[0]) > 1e-9 ? MEZ_X / Math.abs(u[0]) : Infinity, Math.abs(u[1]) > 1e-9 ? MEZ_Y / Math.abs(u[1]) : Infinity);
  return { t: 'primka', a: plus(P, krat(u, -t)), b: plus(P, krat(u, t)), jm, mnozina };
};
const X1: Bod = [1, 0];

/** Zadané body a přímky. */
export function zadane(d: DruhM): PrvekK[] {
  const bod = (p: Bod, jm: string, s: Bod = [0, -1]): PrvekK => ({ t: 'bod', p, jm, smer: s });
  switch (d) {
    case 'kruznice':
      return [bod(O, 'S')];
    case 'osaUsecky':
      return [{ t: 'usecka', a: A, b: B }, bod(A, 'A', [-1, -0.4]), bod(B, 'B', [1, 0.4])];
    case 'rovnobezky':
      return [primka(O, X1, 'p')];
    case 'osaPasu':
      return [primka([0, -PUL_PASU], X1, 'p'), primka([0, PUL_PASU], X1, 'q')];
    case 'osyUhlu':
      return [primka(O, smer(UP), 'p'), primka(O, smer(UQ), 'q')];
    case 'thalet':
      return [{ t: 'usecka', a: TA, b: TB }, bod(TA, 'A', [-1, -0.4]), bod(TB, 'B', [1, -0.4])];
  }
}

/** Hledaná množina. */
export function mnozinaPrvky(d: DruhM): PrvekK[] {
  switch (d) {
    case 'kruznice':
      return [{ t: 'kruznice', s: O, r: POLOMER, mnozina: true }];
    case 'osaUsecky': {
      const u = minus(B, A);
      return [primka(O, krat([-u[1], u[0]], 1 / vzdal(A, B)), 'o', true)];
    }
    case 'rovnobezky':
      return [primka([0, VZDAL_P], X1, 'q', true), primka([0, -VZDAL_P], X1, 'r', true)];
    case 'osaPasu':
      return [primka(O, X1, 'o', true)];
    case 'osyUhlu':
      return [primka(O, smer((UP + UQ) / 2), 'o₁', true), primka(O, smer((UP + UQ) / 2 + 90), 'o₂', true)];
    case 'thalet':
      return [{ t: 'kruznice', s: O, r: 3, mnozina: true }, { t: 'bod', p: TA, jm: '', prazdny: true }, { t: 'bod', p: TB, jm: '', prazdny: true }];
  }
}

/** Pomocné čáry od bodu X k tomu, od čeho se měří. */
export function spojnice(d: DruhM, X: Bod): [Bod, Bod][] {
  const pata = (P: Bod, u: Bod): [Bod, Bod] => [X, naPrimku(X, P, u)];
  switch (d) {
    case 'kruznice':
      return [[X, O]];
    case 'osaUsecky':
      return [[X, A], [X, B]];
    case 'rovnobezky':
      return [pata(O, X1)];
    case 'osaPasu':
      return [pata([0, -PUL_PASU], X1), pata([0, PUL_PASU], X1)];
    case 'osyUhlu':
      return [pata(O, smer(UP)), pata(O, smer(UQ))];
    case 'thalet':
      return [[X, TA], [X, TB]];
  }
}

/** Výchozí poloha bodu X: do žádné z množin nepatří. */
export const POCATEK: Bod = [1.5, 1.7];
