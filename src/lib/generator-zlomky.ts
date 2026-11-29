// Generátor příkladů na sčítání a odčítání zlomků.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-001-ZV9-001):
//   1 = Na začátku – stejný jmenovatel, nebo jeden jmenovatel je násobkem druhého
//   2 = Na cestě   – různí jmenovatelé (hledáme NSN)
//   3 = Splněno    – smíšená a celá čísla, slovní úlohy z reálného života

import {
  nsd,
  nsn,
  zl,
  proved,
  operand,
  resPostup,
  texOperand,
  zeSmiseneho,
  type Operace,
  type Operand,
  type Reseni,
  type Zlomek,
} from './zlomky.ts';

export type Uroven = 1 | 2 | 3;

export const NAZVY_UROVNI: Record<Uroven, string> = {
  1: 'Na začátku',
  2: 'Na cestě',
  3: 'Splněno',
};

export interface Priklad {
  id: string;
  uroven: Uroven;
  /** slovní zadání; matematika je mezi znaky $…$ (jen u slovních úloh) */
  slovni?: string;
  /** výpočet v LaTeXu, např. "\frac12 + \frac13" (u slovních úloh se žákovi neukazuje hned) */
  zadaniTex: string;
  vysledek: Zlomek;
  /** postup řešení – u slovních úloh může mít víc výpočtů */
  reseni: { nadpis?: string; reseni: Reseni }[];
  /** jednotka odpovědi u slovní úlohy, např. "km" */
  jednotka?: string;
  /** první nápověda */
  napoveda: string;
}

// ---------------------------------------------------------------------------
// Náhoda se semínkem (aby šel příklad zopakovat a testovat)

export function rng(seed: number) {
  let a = seed >>> 0;
  const dalsi = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const cislo = (min: number, max: number) => min + Math.floor(dalsi() * (max - min + 1));
  const vyber = <T,>(pole: readonly T[]): T => pole[Math.floor(dalsi() * pole.length)];
  return { dalsi, cislo, vyber };
}
type Rng = ReturnType<typeof rng>;

/** Náhodný pravý zlomek se jmenovatelem j (čitatel 1 … j-1). */
function pravy(r: Rng, j: number, vZakladnimTvaru = true): Zlomek {
  for (let i = 0; i < 50; i++) {
    const c = r.cislo(1, j - 1);
    if (!vZakladnimTvaru || nsd(c, j) === 1) return zl(c, j);
  }
  return zl(1, j);
}

function napovedaPro(a: Operand, b: Operand): string {
  const ja = a.hodnota.j;
  const jb = b.hodnota.j;
  const smis = a.zapis === 'smisene' || b.zapis === 'smisene';
  if (smis) return 'Smíšená čísla nejdřív převeď na nepravé zlomky (nebo počítej celé části a zlomky zvlášť).';
  if (a.zapis === 'cele' || b.zapis === 'cele') return 'Celé číslo zapiš jako zlomek se stejným jmenovatelem, jaký má druhý zlomek.';
  if (ja === jb) return 'Jmenovatelé jsou stejní – stačí sečíst nebo odečíst čitatele. Jmenovatel opiš.';
  if (Math.max(ja, jb) % Math.min(ja, jb) === 0)
    return `${Math.max(ja, jb)} je násobkem čísla ${Math.min(ja, jb)}. Převeď zlomek se jmenovatelem ${Math.min(ja, jb)} na jmenovatel ${Math.max(ja, jb)}.`;
  return `Najdi společného jmenovatele: nejmenší společný násobek čísel ${ja} a ${jb}.`;
}

function vytvor(uroven: Uroven, id: string, a: Operand, op: Operace, b: Operand): Priklad {
  const reseni = resPostup(a, op, b);
  return {
    id,
    uroven,
    zadaniTex: reseni.zadaniTex,
    vysledek: reseni.vysledek,
    reseni: [{ reseni }],
    napoveda: napovedaPro(a, b),
  };
}

// ---------------------------------------------------------------------------
// Úroveň 1

function uroven1(r: Rng, id: string): Priklad {
  const op: Operace = r.dalsi() < 0.5 ? '+' : '-';
  if (r.dalsi() < 0.55) {
    // stejný jmenovatel
    const j = r.cislo(3, 12);
    let x: number;
    let y: number;
    if (op === '+') {
      x = r.cislo(1, j - 1);
      y = r.cislo(1, j - x); // součet nejvýš 1 celek
    } else {
      x = r.cislo(2, j - 1);
      y = r.cislo(1, x - 1);
    }
    return vytvor(1, id, operand(zl(x, j)), op, operand(zl(y, j)));
  }
  // jeden jmenovatel je násobkem druhého; součet nejvýš 1 celek
  for (let i = 0; i < 100; i++) {
    const j1 = r.vyber([2, 3, 4, 5]);
    const k = r.cislo(2, j1 <= 3 ? 4 : 3);
    const j2 = j1 * k;
    let a = pravy(r, j1);
    let b = pravy(r, j2, false);
    if (r.dalsi() < 0.5) [a, b] = [b, a];
    if (op === '+' && a.c * b.j + b.c * a.j > a.j * b.j) continue;
    if (op === '-' && a.c * b.j < b.c * a.j) [a, b] = [b, a];
    if (op === '-' && a.c * b.j === b.c * a.j) continue;
    return vytvor(1, id, operand(a), op, operand(b));
  }
  return vytvor(1, id, operand(zl(1, 2)), op, operand(zl(1, 4)));
}

// ---------------------------------------------------------------------------
// Úroveň 2

function uroven2(r: Rng, id: string): Priklad {
  const op: Operace = r.dalsi() < 0.5 ? '+' : '-';
  for (let i = 0; i < 100; i++) {
    const j1 = r.cislo(2, 12);
    const j2 = r.cislo(2, 12);
    if (j1 === j2) continue;
    if (Math.max(j1, j2) % Math.min(j1, j2) === 0) continue;
    if (nsn(j1, j2) > 60) continue;
    let a = pravy(r, j1);
    let b = pravy(r, j2);
    if (op === '-' && a.c * b.j < b.c * a.j) [a, b] = [b, a];
    if (op === '-' && a.c * b.j === b.c * a.j) continue;
    return vytvor(2, id, operand(a), op, operand(b));
  }
  return vytvor(2, id, operand(zl(1, 2)), '+', operand(zl(1, 3)));
}

// ---------------------------------------------------------------------------
// Úroveň 3 – smíšená čísla, celá čísla a slovní úlohy

function smisene(r: Rng, celeMin: number, celeMax: number, j: number): Zlomek {
  const f = pravy(r, j);
  return zeSmiseneho(r.cislo(celeMin, celeMax), f.c, f.j);
}

function jmenovatelePro3(r: Rng): [number, number] {
  for (let i = 0; i < 100; i++) {
    const j1 = r.cislo(2, 10);
    const j2 = r.cislo(2, 10);
    if (nsn(j1, j2) <= 30) return [j1, j2];
  }
  return [2, 3];
}

function uroven3Vypocet(r: Rng, id: string): Priklad {
  const typ = r.cislo(1, 4);
  const [j1, j2] = jmenovatelePro3(r);
  if (typ === 1) {
    // smíšené + smíšené
    return vytvor(3, id, operand(smisene(r, 1, 4, j1), 'smisene'), '+', operand(smisene(r, 1, 3, j2), 'smisene'));
  }
  if (typ === 2) {
    // smíšené − smíšené (kladný výsledek)
    for (let i = 0; i < 50; i++) {
      const a = smisene(r, 2, 5, j1);
      const b = smisene(r, 1, 3, j2);
      if (a.c * b.j > b.c * a.j) return vytvor(3, id, operand(a, 'smisene'), '-', operand(b, 'smisene'));
    }
  }
  if (typ === 3) {
    // celé číslo − zlomek / smíšené
    const n = r.cislo(1, 4);
    const b = n === 1 ? pravy(r, j2) : r.dalsi() < 0.5 ? pravy(r, j2) : smisene(r, 1, n - 1, j2);
    return vytvor(3, id, operand(zl(n), 'cele'), '-', operand(b, b.c > b.j ? 'smisene' : 'zlomek'));
  }
  // smíšené + zlomek, který „přeleze“ přes celek
  for (let i = 0; i < 50; i++) {
    const a = smisene(r, 1, 3, j1);
    const b = pravy(r, j2);
    const zlA = zl(a.c % a.j, a.j);
    if (zlA.c * b.j + b.c * zlA.j > zlA.j * b.j) return vytvor(3, id, operand(a, 'smisene'), '+', operand(b));
  }
  return vytvor(3, id, operand(zeSmiseneho(1, 2, 3), 'smisene'), '+', operand(zl(1, 2)));
}

interface Sablona {
  generuj(r: Rng): { text: string; a: Operand; op: Operace; b: Operand; jednotka?: string; nadpis?: string } | null;
}

const fmt = (o: Operand) => `$${texOperand(o)}$`;

/** Pravé zlomky se součtem nejvýš 1 (vhodné pro „část celku“). */
function dvaZlomkyDoCelku(r: Rng): [Zlomek, Zlomek] | null {
  for (let i = 0; i < 100; i++) {
    const [j1, j2] = jmenovatelePro3(r);
    const a = pravy(r, j1);
    const b = pravy(r, j2);
    if (a.c * b.j + b.c * a.j < a.j * b.j) return [a, b];
  }
  return null;
}

function dvaZlomkyRozdil(r: Rng): [Zlomek, Zlomek] | null {
  for (let i = 0; i < 100; i++) {
    const [j1, j2] = jmenovatelePro3(r);
    const a = pravy(r, j1);
    const b = pravy(r, j2);
    if (a.c * b.j > b.c * a.j) return [a, b];
  }
  return null;
}

const SABLONY: Sablona[] = [
  {
    generuj(r) {
      const p = dvaZlomkyDoCelku(r);
      if (!p) return null;
      const [a, b] = p.map((z) => operand(z));
      const [kdo, kdo2] = r.vyber([
        ['Tomáš snědl', 'Klára'],
        ['Ema snědla', 'Jakub'],
        ['Adam snědl', 'Sofie'],
      ]);
      return {
        text: `${kdo} ${fmt(a)} pizzy a ${kdo2} ${fmt(b)} stejné pizzy. Jakou část pizzy snědli dohromady?`,
        a,
        op: '+',
        b,
        jednotka: 'pizzy',
      };
    },
  },
  {
    generuj(r) {
      const p = dvaZlomkyRozdil(r);
      if (!p) return null;
      const [a, b] = p.map((z) => operand(z));
      return {
        text: `V láhvi bylo ${fmt(a)} litru džusu. Při obědě se vypilo ${fmt(b)} litru. Kolik litrů džusu zůstalo v láhvi?`,
        a,
        op: '-',
        b,
        jednotka: 'l',
      };
    },
  },
  {
    generuj(r) {
      const [j1, j2] = jmenovatelePro3(r);
      const a = operand(pravy(r, j1));
      const b = operand(smisene(r, 1, 5, j2), 'smisene');
      return {
        text: `Eva šla na nádraží pěšky ${fmt(a)} km a potom jela vlakem ${fmt(b)} km. Kolik kilometrů urazila celkem?`,
        a,
        op: '+',
        b,
        jednotka: 'km',
      };
    },
  },
  {
    generuj(r) {
      for (let i = 0; i < 50; i++) {
        const [j1, j2] = jmenovatelePro3(r);
        const A = smisene(r, 2, 4, j1);
        const B = r.dalsi() < 0.5 ? smisene(r, 1, 2, j2) : pravy(r, j2);
        if (A.c * B.j <= B.c * A.j) continue;
        const a = operand(A, 'smisene');
        const b = operand(B, B.c > B.j ? 'smisene' : 'zlomek');
        return {
          text: `Prkno je dlouhé ${fmt(a)} m. Truhlář z něj uřízne kus dlouhý ${fmt(b)} m. Jak dlouhý kus prkna zbude?`,
          a,
          op: '-',
          b,
          jednotka: 'm',
        };
      }
      return null;
    },
  },
  {
    generuj(r) {
      const [j1, j2] = jmenovatelePro3(r);
      const a = operand(smisene(r, 1, 2, j1), 'smisene');
      const b = operand(pravy(r, j2));
      return {
        text: `Na bábovku potřebujeme ${fmt(a)} hrnku mouky a na sušenky ${fmt(b)} hrnku mouky. Kolik hrnků mouky potřebujeme celkem?`,
        a,
        op: '+',
        b,
        jednotka: 'hrnku',
      };
    },
  },
  {
    generuj(r) {
      const A = r.vyber([zeSmiseneho(1, 1, 2), zeSmiseneho(1, 1, 4), zeSmiseneho(1, 3, 4), zl(2), zeSmiseneho(2, 1, 2)]);
      const B = r.vyber([zl(1, 4), zl(1, 3), zl(1, 6), zl(5, 12), zl(1, 2)]);
      if (A.c * B.j <= B.c * A.j) return null;
      const a = operand(A, A.j === 1 ? 'cele' : 'smisene');
      const b = operand(B);
      return {
        text: `Fotbalový trénink trval ${fmt(a)} hodiny. Rozcvička z toho zabrala ${fmt(b)} hodiny. Jak dlouho trval zbytek tréninku?`,
        a,
        op: '-',
        b,
        jednotka: 'h',
      };
    },
  },
];

/** Slovní úloha se dvěma výpočty: kolik zbývá z celku. */
function ulohaKniha(r: Rng, id: string): Priklad | null {
  const p = dvaZlomkyDoCelku(r);
  if (!p) return null;
  const [a, b] = p.map((z) => operand(z));
  const prvni = resPostup(a, '+', b);
  const druhy = resPostup(operand(zl(1), 'cele'), '-', operand(prvni.vysledek));
  return {
    id,
    uroven: 3,
    slovni: `Lucie čte knihu. V pondělí přečetla ${fmt(a)} knihy a v úterý ${fmt(b)} knihy. Jakou část knihy jí ještě zbývá přečíst?`,
    zadaniTex: `1 - \\left(${texOperand(a)} + ${texOperand(b)}\\right)`,
    vysledek: druhy.vysledek,
    reseni: [
      { nadpis: 'Nejdřív zjistíme, jakou část knihy už přečetla:', reseni: prvni },
      { nadpis: 'Celá kniha je 1. Odečteme přečtenou část:', reseni: druhy },
    ],
    napoveda: 'Celá kniha je 1 celek. Sečti, kolik už přečetla, a výsledek odečti od 1.',
  };
}

function uroven3Slovni(r: Rng, id: string): Priklad {
  for (let i = 0; i < 20; i++) {
    if (r.dalsi() < 1 / (SABLONY.length + 1)) {
      const k = ulohaKniha(r, id);
      if (k) return k;
      continue;
    }
    const s = r.vyber(SABLONY).generuj(r);
    if (!s) continue;
    const p = vytvor(3, id, s.a, s.op, s.b);
    return { ...p, slovni: s.text, jednotka: s.jednotka };
  }
  return uroven3Vypocet(r, id);
}

// ---------------------------------------------------------------------------

export interface GenVolby {
  /** u úrovně 3: jen slovní úlohy (true), jen výpočty (false), nebo obojí (undefined) */
  slovni?: boolean;
}

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r = rng(seed);
  const id = `${uroven}-${seed}`;
  if (uroven === 1) return uroven1(r, id);
  if (uroven === 2) return uroven2(r, id);
  const slovni = volby.slovni ?? r.dalsi() < 0.5;
  return slovni ? uroven3Slovni(r, id) : uroven3Vypocet(r, id);
}

/** Kontrolní výpočet, že výsledek příkladu sedí (používají testy). */
export function overVysledek(p: Priklad): boolean {
  const posledni = p.reseni[p.reseni.length - 1].reseni.vysledek;
  return posledni.c === p.vysledek.c && posledni.j === p.vysledek.j;
}

export { proved };
