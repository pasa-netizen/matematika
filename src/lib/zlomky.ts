// Knihovna pro práci se zlomky: výpočty, postup řešení po krocích a kontrola odpovědí.
// Všechny výpočty jsou přesné (celá čísla), žádná desetinná čísla.

import type { Mrizka } from './mrizka.ts';
import type { OsaNer } from './nerovnice.ts';
import type { GrafSoustavyZadani } from './soustavy.ts';
import type { GrafFunkceZadani } from './linearni-funkce.ts';
import type { ObrazekT } from './telesa.ts';
import type { ObrazekKruhu } from './kruh.ts';
import type { DiagramZadani } from './grafy.ts';
import type { RozdilyZadani } from './rady.ts';

export interface Zlomek {
  /** čitatel (může být záporný) */
  c: number;
  /** jmenovatel (vždy kladný) */
  j: number;
}

export type Operace = '+' | '-';

export interface Krok {
  /** slovní popis kroku pro žáka */
  popis: string;
  /** zápis kroku v LaTeXu (může chybět) */
  latex?: string;
  /** písemný výpočet ve čtverečcích jako v sešitě (násobení a dělení pod sebou) */
  mrizka?: Mrizka;
  /** číselná osa s vyznačeným řešením nerovnice (téma 2.54) */
  osaNer?: OsaNer;
  /** graf soustavy dvou lineárních rovnic: dvě přímky a průsečík (téma 2.55) */
  grafSoustavy?: GrafSoustavyZadani;
  /** graf lineární funkce: přímky nebo úsečky, body, schod se směrnicí (téma 2.58) */
  grafFunkce?: GrafFunkceZadani;
  /** obrázek tělesa nebo sítě (téma 2.21) */
  teleso?: ObrazekT;
  /** obrázek kruhu nebo jeho části (téma 2.23) */
  kruh?: ObrazekKruhu;
  /** diagram nebo tabulka dat: sloupcový, kruhový, spojnicový, bodový, Vennův (téma 2.40) */
  diagram?: DiagramZadani;
  /** členy číselné řady s obloučky rozdílů (téma 2.60) */
  rozdily?: RozdilyZadani;
  /** výpočty oddělené \qquad se na úzké obrazovce zalomí pod sebe (téma 2.60) */
  lamat?: boolean;
}

// ---------------------------------------------------------------------------
// Základní aritmetika

/** Největší společný dělitel (vždy nezáporný). */
export function nsd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}

/** Nejmenší společný násobek dvou kladných čísel. */
export function nsn(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return Math.abs(a * b) / nsd(a, b);
}

/** Vytvoří zlomek se znaménkem v čitateli (jmenovatel kladný). Nekrátí. */
export function zl(c: number, j = 1): Zlomek {
  if (!Number.isInteger(c) || !Number.isInteger(j)) throw new Error('Čitatel i jmenovatel musí být celá čísla.');
  if (j === 0) throw new Error('Jmenovatel nesmí být nula.');
  if (j < 0) return { c: -c, j: -j };
  return { c, j };
}

/** Zlomek v základním tvaru. */
export function zkrat(z: Zlomek): Zlomek {
  const d = nsd(z.c, z.j) || 1;
  return zl(z.c / d, z.j / d);
}

export function jeZakladniTvar(z: Zlomek): boolean {
  return nsd(z.c, z.j) === 1 || z.c === 0 && z.j === 1;
}

export function rovnaSe(a: Zlomek, b: Zlomek): boolean {
  return a.c * b.j === b.c * a.j;
}

export function secti(a: Zlomek, b: Zlomek): Zlomek {
  const L = nsn(a.j, b.j);
  return zkrat(zl(a.c * (L / a.j) + b.c * (L / b.j), L));
}

export function odecti(a: Zlomek, b: Zlomek): Zlomek {
  return secti(a, zl(-b.c, b.j));
}

export function proved(a: Zlomek, op: Operace, b: Zlomek): Zlomek {
  return op === '+' ? secti(a, b) : odecti(a, b);
}

// ---------------------------------------------------------------------------
// Smíšená čísla

export interface Smisene {
  zaporne: boolean;
  cele: number;
  c: number;
  j: number;
}

/** Rozloží zlomek na celou část a zbytek (pracuje s absolutní hodnotou). */
export function naSmisene(z: Zlomek): Smisene {
  const zaporne = z.c < 0;
  const abs = Math.abs(z.c);
  return { zaporne, cele: Math.floor(abs / z.j), c: abs % z.j, j: z.j };
}

export function zeSmiseneho(cele: number, c: number, j: number, zaporne = false): Zlomek {
  const citatel = cele * j + c;
  return zl(zaporne ? -citatel : citatel, j);
}

export function jeNepravy(z: Zlomek): boolean {
  return Math.abs(z.c) >= z.j;
}

// ---------------------------------------------------------------------------
// Zobrazení

export interface FormatVolby {
  /** zobrazit nepravý zlomek jako smíšené číslo */
  smisene?: boolean;
}

/** Textový zápis, např. "3/4", "1 1/2", "-2/5", "3". */
export function text(z: Zlomek, volby: FormatVolby = {}): string {
  if (z.j === 1) return String(z.c);
  if (volby.smisene && jeNepravy(z)) {
    const s = naSmisene(z);
    const znam = s.zaporne ? '-' : '';
    if (s.c === 0) return `${znam}${s.cele}`;
    return `${znam}${s.cele} ${s.c}/${s.j}`;
  }
  return `${z.c}/${z.j}`;
}

/** LaTeX zápis zlomku. */
export function tex(z: Zlomek, volby: FormatVolby = {}): string {
  if (z.j === 1) return String(z.c);
  const znam = z.c < 0 ? '-' : '';
  if (volby.smisene && jeNepravy(z)) {
    const s = naSmisene(z);
    if (s.c === 0) return `${znam}${s.cele}`;
    return `${znam}${s.cele}\\frac{${s.c}}{${s.j}}`;
  }
  return `${znam}\\frac{${Math.abs(z.c)}}{${z.j}}`;
}

/** Operand příkladu: hodnota a informace, jak byl zapsán. */
export interface Operand {
  hodnota: Zlomek;
  /** jak operand zobrazit: jako zlomek, smíšené číslo nebo celé číslo */
  zapis: 'zlomek' | 'smisene' | 'cele';
}

export function operand(z: Zlomek, zapis?: Operand['zapis']): Operand {
  if (!zapis) zapis = z.j === 1 ? 'cele' : 'zlomek';
  return { hodnota: z, zapis };
}

export function texOperand(o: Operand): string {
  if (o.zapis === 'cele') return String(o.hodnota.c / o.hodnota.j);
  return tex(o.hodnota, { smisene: o.zapis === 'smisene' });
}

export function textOperand(o: Operand): string {
  if (o.zapis === 'cele') return String(o.hodnota.c / o.hodnota.j);
  return text(o.hodnota, { smisene: o.zapis === 'smisene' });
}

function texZavorka(z: Zlomek): string {
  const t = tex(z);
  return z.c < 0 ? `\\left(${t}\\right)` : t;
}

const opTex = (op: Operace) => (op === '+' ? '+' : '-');

// ---------------------------------------------------------------------------
// Výpočet s postupem

export interface Reseni {
  vysledek: Zlomek;
  kroky: Krok[];
  /** celý příklad v LaTeXu, např. "\frac{1}{2} + \frac{1}{3}" */
  zadaniTex: string;
}

/**
 * Sečte nebo odečte dva operandy a vrátí postup tak, jak by ho žák psal do sešitu.
 */
export function resPostup(a: Operand, op: Operace, b: Operand): Reseni {
  const kroky: Krok[] = [];
  const zadaniTex = `${texOperand(a)} ${opTex(op)} ${texOperand(b)}`;
  let x = a.hodnota;
  let y = b.hodnota;

  // 1) smíšená a celá čísla převedeme na zlomky
  const prevody: string[] = [];
  for (const o of [a, b]) {
    if (o.zapis === 'smisene' && jeNepravy(o.hodnota)) {
      const s = naSmisene(o.hodnota);
      const znam = s.zaporne ? '-' : '';
      prevody.push(`${znam}${s.cele}\\frac{${s.c}}{${s.j}} = ${znam}\\frac{${s.cele}\\cdot ${s.j} + ${s.c}}{${s.j}} = ${tex(o.hodnota)}`);
    }
  }
  if (prevody.length) {
    kroky.push({
      popis: 'Smíšená čísla převedeme na nepravé zlomky: celou část vynásobíme jmenovatelem a přičteme čitatele.',
      latex: prevody.join('\\qquad '),
    });
  }

  // 2) společný jmenovatel
  const L = nsn(x.j, y.j);
  const kx = L / x.j;
  const ky = L / y.j;
  if (x.j === y.j) {
    kroky.push({
      popis: 'Oba zlomky mají stejného jmenovatele, nemusíme je rozšiřovat.',
      latex: `${texZavorka(x)} ${opTex(op)} ${texZavorka(y)}`,
    });
  } else {
    let popis: string;
    if (x.j === 1 || y.j === 1) {
      popis = `Celé číslo zapíšeme jako zlomek se jmenovatelem ${L}.`;
    } else if (L === Math.max(x.j, y.j)) {
      popis = `Jmenovatel ${Math.max(x.j, y.j)} je násobkem jmenovatele ${Math.min(x.j, y.j)}, takže je společným jmenovatelem. Rozšíříme jen zlomek se jmenovatelem ${Math.min(x.j, y.j)}.`;
    } else {
      popis = `Najdeme společného jmenovatele. Nejmenší je NSN(${x.j}, ${y.j}) = ${L}.`;
    }
    kroky.push({ popis });

    const rozsir = (z: Zlomek, k: number) =>
      k === 1 ? tex(z) : z.j === 1 ? `${z.c} = \\frac{${z.c}\\cdot ${k}}{${k}} = ${tex(zl(z.c * k, L))}` : `${tex(z)} = \\frac{${z.c}\\cdot ${k}}{${z.j}\\cdot ${k}} = ${tex(zl(z.c * k, L))}`;
    const radky: string[] = [];
    if (kx !== 1) radky.push(rozsir(x, kx));
    if (ky !== 1) radky.push(rozsir(y, ky));
    kroky.push({
      popis: 'Zlomky rozšíříme: čitatele i jmenovatele vynásobíme stejným číslem, aby vznikl jmenovatel ' + L + '.',
      latex: radky.join('\\qquad '),
    });
    x = zl(x.c * kx, L);
    y = zl(y.c * ky, L);
  }

  // 3) sečteme / odečteme čitatele
  const c = op === '+' ? x.c + y.c : x.c - y.c;
  const surovy = zl(c, L);
  kroky.push({
    popis: op === '+' ? 'Sečteme čitatele, jmenovatel opíšeme.' : 'Odečteme čitatele, jmenovatel opíšeme.',
    latex: `${texZavorka(x)} ${opTex(op)} ${texZavorka(y)} = \\frac{${x.c} ${opTex(op)} ${y.c < 0 ? `(${y.c})` : y.c}}{${L}} = ${tex(surovy)}`,
  });

  // 4) zkrátíme
  let vysledek = surovy;
  const d = nsd(surovy.c, surovy.j);
  if (surovy.c === 0) {
    vysledek = zl(0, 1);
    kroky.push({ popis: 'Čitatel je nula, takže výsledek je 0.', latex: `${tex(surovy)} = 0` });
  } else if (d > 1) {
    vysledek = zkrat(surovy);
    kroky.push({
      popis: `Výsledek zkrátíme číslem ${d} (čitatel i jmenovatel vydělíme ${d}).`,
      latex: `${tex(surovy)} = \\frac{${surovy.c} : ${d}}{${surovy.j} : ${d}} = ${tex(vysledek)}`,
    });
  }

  // 5) nepravý zlomek -> smíšené číslo
  if (vysledek.j !== 1 && jeNepravy(vysledek)) {
    const s = naSmisene(vysledek);
    kroky.push({
      popis: `Výsledek je nepravý zlomek. Můžeme ho zapsat jako smíšené číslo: ${Math.abs(vysledek.c)} : ${vysledek.j} = ${s.cele}, zbytek ${s.c}.`,
      latex: `${tex(vysledek)} = ${tex(vysledek, { smisene: true })}`,
    });
  }

  return { vysledek, kroky, zadaniTex };
}

// ---------------------------------------------------------------------------
// Čtení vstupu od žáka

export interface Precteno {
  hodnota: Zlomek;
  zapis: 'zlomek' | 'smisene' | 'cele' | 'desetinne';
  /** u smíšeného čísla zlomková část tak, jak ji žák napsal */
  zlomkovaCast?: Zlomek;
}

/**
 * Přečte zápis čísla: "3/4", "-3/4", "1 3/4", "2", "0,75".
 * Vrací null, pokud zápis nedává smysl.
 */
export function precti(vstup: string): Precteno | null {
  const s = vstup
    .trim()
    .replace(/[−–]/g, '-')
    .replace(/\s*\/\s*/g, '/')
    .replace(/\s+/g, ' ');
  if (!s) return null;

  let m = s.match(/^(-)?(\d+)$/);
  if (m) return { hodnota: zl(Number(m[2]) * (m[1] ? -1 : 1)), zapis: 'cele' };

  m = s.match(/^(-)?(\d+)\/(\d+)$/);
  if (m) {
    const j = Number(m[3]);
    if (j === 0) return null;
    return { hodnota: zl(Number(m[2]) * (m[1] ? -1 : 1), j), zapis: 'zlomek' };
  }

  m = s.match(/^(-)?(\d+) (\d+)\/(\d+)$/);
  if (m) {
    const j = Number(m[4]);
    if (j === 0) return null;
    const c = Number(m[3]);
    return { hodnota: zeSmiseneho(Number(m[2]), c, j, !!m[1]), zapis: 'smisene', zlomkovaCast: zl(c, j) };
  }

  m = s.match(/^(-)?(\d*)[.,](\d+)$/);
  if (m) {
    const des = m[3];
    const j = 10 ** des.length;
    const c = Number(m[2] || '0') * j + Number(des);
    return { hodnota: zl(m[1] ? -c : c, j), zapis: 'desetinne' };
  }
  return null;
}

/** Převede přečtený vstup na operand pro výpočet (desetinné číslo bereme jako zlomek). */
export function nacistOperand(vstup: string): Operand | null {
  const p = precti(vstup);
  if (!p) return null;
  return operand(p.hodnota, p.zapis === 'desetinne' ? 'zlomek' : p.zapis);
}

// ---------------------------------------------------------------------------
// Kontrola odpovědi

export type Hodnoceni =
  | { stav: 'spravne'; zprava: string }
  | { stav: 'zkratit'; zprava: string }
  | { stav: 'spatne'; zprava: string }
  | { stav: 'neplatne'; zprava: string };

export function zkontroluj(odpoved: string, spravne: Zlomek): Hodnoceni {
  const p = precti(odpoved);
  if (!p) {
    return {
      stav: 'neplatne',
      zprava: 'Tomuhle zápisu nerozumím. Zlomek piš takto: 3/4, smíšené číslo takto: 1 3/4 (s mezerou).',
    };
  }
  if (!rovnaSe(p.hodnota, spravne)) {
    return { stav: 'spatne', zprava: 'To není správně. Zkus to znovu, nebo si nech poradit.' };
  }
  if (p.zapis === 'desetinne') {
    return { stav: 'zkratit', zprava: 'Hodnota sedí, ale napiš výsledek jako zlomek.' };
  }
  if (p.zapis === 'smisene' && p.zlomkovaCast) {
    const zc = p.zlomkovaCast;
    if (zc.c >= zc.j) {
      return { stav: 'zkratit', zprava: 'Hodnota sedí, ale ve smíšeném čísle musí být zlomek menší než 1.' };
    }
    if (!jeZakladniTvar(zc)) {
      return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ve smíšeném čísle ještě zkrať.' };
    }
    return { stav: 'spravne', zprava: 'Správně!' };
  }
  if (!jeZakladniTvar(p.hodnota)) {
    return { stav: 'zkratit', zprava: 'Hodnota sedí, ale zlomek ještě zkrať na základní tvar.' };
  }
  return { stav: 'spravne', zprava: 'Správně!' };
}
