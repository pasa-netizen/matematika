// Lineární nerovnice (téma 2.54): řešení nerovnice s jednou neznámou ekvivalentními úpravami po krocích
// (stejné první kroky jako u rovnice: zlomky, desetinná čísla, závorky, podobné členy), obrácení znaku
// nerovnosti při násobení a dělení záporným číslem a při výměně stran, nerovnice bez řešení a s řešením
// pro každé číslo, zápis řešení nerovností, intervalem a na číselné ose, řešení v oboru přirozených
// a celých čísel a ověření dosazením. Strany se počítají stejnou knihovnou jako rovnice (téma 2.52).
//
// Pojmy, zápis a postupy ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic a nerovnic.“, Na cestě:
//     „Řeší lineární nerovnici a znázorní řešení na číselné ose.“, Splněno: „Řeší složitější nerovnice,
//     výsledek znázorní na číselné ose.“, „Řeší úlohy včetně úloh z reálného světa pomocí nerovnic.“;
//   - 1. ZŠ Ostrava-Slovanka (Vřesina), 9. ročník – 4. Lineární nerovnice a jejich soustavy: ekvivalentní
//     úpravy „1) k oběma stranám nerovnice můžeme přičíst (odečíst) libovolné číslo, 2) obě strany
//     nerovnice můžeme násobit (dělit) kladným číslem, 3) … záporným číslem, ale musíme změnit orientaci
//     nerovnice na opačnou. Např. > na < nebo ≤ na ≥.“; „pokud v příkladě nebude určen číselný obor …,
//     tak tím oborem bude množina všech reálných čísel“; obor přirozených čísel (1, 2, 3, …); plné
//     kolečko = číslo do intervalu patří, prázdné = nepatří; nekonečno → „vždy polouzavřený nebo
//     otevřený interval“; příklad 3x − 2 < x + 4 → 2x < 6 → x < 3: v N {1; 2}, v R x ∈ (−∞; 3);
//     3x − 2 ≤ x + 4 → x ≤ 3: v N {1; 2; 3}, v R (−∞; 3⟩; 1,5x + 1 ≤ x/3 → 3,5x ≤ −3 → x ≤ −6/7,
//     v N žádné číslo;
//   - ZŠ Borovice, Matematika 9. ročník (zadání 9): „nerovnost < > … kulaté závorky ( ) … prázdné kolečko
//     … otevřený interval“, „nerovnost ≤ ≥ … špičaté závorky < > … plné kolečko … uzavřený interval“,
//     „nekonečno ± ∞ … kulaté závorky ( ) … šipka … neomezený interval“; zápis (3; 8⟩, (−∞; 5);
//   - FEL ČVUT, přípravný kurz Matematika, 1.3 Nerovnice: „K oběma stranám nerovnice lze přičíst tentýž
//     výraz.“, „Obě strany nerovnice lze násobit kladným výrazem.“, „Násobíme-li nerovnici záporným
//     výrazem, znamení nerovnice se obrátí“;
//   - Wikipedie, Nerovnice: „pokud nerovnici −2x > −1 vynásobíme −1, dostaneme nerovnici 2x < 1“;
//     Interval (matematika): „Jako oddělovač mezí … používáme přednostně ‚;‘“ (čárka se plete
//     s desetinnou čárkou), kulatá závorka = krajní bod nepatří, lomená = patří, u ±∞ kulatá;
//   - VŠCHT Praha, Připrav se – Matematika, Základní nerovnice (úvodní příklady a lineární nerovnice):
//     −2x ≤ 0 → ⟨0; ∞), −1,5x ≥ −3 → (−∞; 2⟩, 5x + 3 > 2x − 4 → (−7/3; ∞), −4x − 10 ≤ 3x + 9
//     → ⟨−19/7; ∞), 3(2x − 8) ≥ 2(3x − 7) → ∅, 3(2x + 8) ≥ 2(3x − 7) → ℝ, −5(5x + 13) > −6(−2x − 5)
//     → (−∞; −95/37), (3x − 2)/4 + x/2 < 1 v N → 1;
//   - pracovní list Nerovnice a číselná os (ZŠ Skýcov, 9. ročník): plné kolečko = bod patří (≤, ≥),
//     prázdné = nepatří (<, >); slovní úlohy: taxi 3 € + 0,5 € za km, 13 € → nejvýš 20 km; průměr
//     aspoň 80 bodů ze tří testů, 75 a 85 → aspoň 80; 10 € + 5 € za kus, 60 € → nejvýš 10 kusů.
// Výsledky testy porovnávají s příklady ze zdrojů (nerovnice.test.ts).

import { precti, zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, hodnotaV, texV, type Hodnoty } from './vyrazy.ts';
import { ChybaP } from './poradi.ts';
import { normuj, type Mn } from './mnohocleny.ts';
import { clen, dvaRadky, koef, prectiStrany, qZ, stranaPoDosazeni, texCislo, texClen, tM, upravStrany, zDel, type Rovnice } from './rovnice.ts';
import type { ReseniZobrazeni } from './priklad.ts';

const $ = (t: string) => `$${t}$`;
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

// ---------------------------------------------------------------------------
// Znaky nerovnosti

export type ZnakN = '<' | '>' | '<=' | '>=';
export const TEX_ZN: Record<ZnakN, string> = { '<': '<', '>': '>', '<=': '\\leq', '>=': '\\geq' };
/** Zápis znaku pro žáka (do textu). */
export const TEXT_ZN: Record<ZnakN, string> = { '<': '<', '>': '>', '<=': '≤', '>=': '≥' };
/** Přeškrtnutý znak: nerovnost, která neplatí. */
const TEX_NE: Record<ZnakN, string> = { '<': '\\nless', '>': '\\ngtr', '<=': '\\nleq', '>=': '\\ngeq' };
/** Obrácený znak (násobení záporným číslem, výměna stran). */
export const obrat = (z: ZnakN): ZnakN => ({ '<': '>', '>': '<', '<=': '>=', '>=': '<=' })[z] as ZnakN;
const ostra = (z: ZnakN) => z === '<' || z === '>';
const SLOVY: Record<ZnakN, string> = { '<': 'menší než', '>': 'větší než', '<=': 'menší nebo rovna', '>=': 'větší nebo rovna' };

const rozdil = (a: Zlomek, b: Zlomek) => a.c * b.j - b.c * a.j;
/** Platí a z b? */
export function platiZn(a: Zlomek, z: ZnakN, b: Zlomek): boolean {
  const d = rozdil(a, b);
  return z === '<' ? d < 0 : z === '>' ? d > 0 : z === '<=' ? d <= 0 : d >= 0;
}
/** Skutečný vztah dvou čísel v LaTeXu: <, = nebo >. */
const vztahCisel = (a: Zlomek, b: Zlomek) => (rozdil(a, b) < 0 ? '<' : rozdil(a, b) > 0 ? '>' : '=');

// ---------------------------------------------------------------------------
// Nerovnice

export interface Nerovnice extends Rovnice {
  znak: ZnakN;
}

/** Sjednotí zápis znaků: <= =< ≦ → ≤, >= => → ≥, minus a nekonečno. */
function normalizuj(s: string): string {
  return s
    .replace(/[−–]/g, '-')
    .replace(/<=|=<|≦|⩽/g, '≤')
    .replace(/>=|=>|≧|⩾/g, '≥')
    .replace(/\\leq?(?![a-z])/g, '≤')
    .replace(/\\geq?(?![a-z])/g, '≥');
}

/** Přečte nerovnici „2(x − 1) < 3x + 4“, „x/2 ≥ 3“, „3x - 1 <= 5“. */
export function prectiNerovnici(s: string): Nerovnice {
  const t = normalizuj(s);
  const znaky = t.match(/[<>≤≥]/g) ?? [];
  if (!znaky.length) {
    if (t.includes('=')) throw new ChybaV('To je rovnice, chybí znak nerovnosti. Napiš třeba 2x + 3 < 11, nebo 2x + 3 <= 11 pro ≤. Rovnice řeší téma 2.52.');
    throw new ChybaV('Nerovnice musí mít znak nerovnosti: <, >, ≤ (napiš <=) nebo ≥ (napiš >=), třeba 2x + 3 < 11.');
  }
  if (znaky.length > 1) throw new ChybaV('Nerovnice má mít jen jeden znak nerovnosti. Dvojitou nerovnost rozděl na dvě nerovnice.');
  if (t.includes('=')) throw new ChybaV('V nerovnici nemá být rovnítko. Znak ≤ napiš jako <=, znak ≥ jako >=.');
  const i = t.search(/[<>≤≥]/);
  const z = ({ '<': '<', '>': '>', '≤': '<=', '≥': '>=' } as const)[t[i] as '<' | '>' | '≤' | '≥'];
  const R = prectiStrany(t.slice(0, i), t.slice(i + 1), 'nerovnice');
  return { ...R, znak: z };
}

export const texNerovnice = (n: Nerovnice) => `${texV(n.l)} ${TEX_ZN[n.znak]} ${texV(n.p)}`;

// ---------------------------------------------------------------------------
// Množina řešení: interval, ∅, ℝ

export type Mnozina =
  | { typ: 'prazdna' }
  | { typ: 'vse' }
  /** interval; null = nekonečno, odV / doV = krajní bod patří */
  | { typ: 'interval'; od: Zlomek | null; odV: boolean; do: Zlomek | null; doV: boolean };

export type Obor = 'R' | 'N' | 'Z';

/** Řešení nerovnosti x z h. */
export function mnozinaZ(z: ZnakN, h: Zlomek): Mnozina {
  h = zkrat(h);
  if (z === '<' || z === '<=') return { typ: 'interval', od: null, odV: false, do: h, doV: z === '<=' };
  return { typ: 'interval', od: h, odV: z === '>=', do: null, doV: false };
}

export function obsahuje(m: Mnozina, h: Zlomek): boolean {
  if (m.typ === 'prazdna') return false;
  if (m.typ === 'vse') return true;
  if (m.od && !platiZn(h, m.odV ? '>=' : '>', m.od)) return false;
  if (m.do && !platiZn(h, m.doV ? '<=' : '<', m.do)) return false;
  return true;
}

const stejneZ = (a: Zlomek | null, b: Zlomek | null) => (a === null || b === null ? a === b : rozdil(a, b) === 0);
export function rovnaM(a: Mnozina, b: Mnozina): boolean {
  if (a.typ !== 'interval' || b.typ !== 'interval') return a.typ === b.typ;
  return stejneZ(a.od, b.od) && stejneZ(a.do, b.do) && (!a.od || a.odV === b.odV) && (!a.do || a.doV === b.doV);
}

/** Interval v LaTeXu: (-\infty;\ 3), \langle 2;\ \infty), \mathbb{R}, \emptyset. */
export function texInterval(m: Mnozina, des = false): string {
  if (m.typ === 'prazdna') return '\\emptyset';
  if (m.typ === 'vse') return '\\mathbb{R}';
  const l = m.od ? `${m.odV ? '\\langle ' : '('}${texCislo(m.od, des)}` : '(-\\infty';
  const p = m.do ? `${texCislo(m.do, des)}${m.doV ? '\\rangle' : ')'}` : '\\infty)';
  return `${l};\\ ${p}`;
}
/** Interval jako text pro žáka: (−∞; 3), ⟨2; ∞). */
export function textInterval(m: Mnozina): string {
  if (m.typ === 'prazdna') return '∅';
  if (m.typ === 'vse') return 'ℝ';
  const c = (z: Zlomek) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`).replace('-', '−');
  return `${m.od ? `${m.odV ? '⟨' : '('}${c(m.od)}` : '(−∞'}; ${m.do ? `${c(m.do)}${m.doV ? '⟩' : ')'}` : '∞)'}`;
}

/** Řešení jako nerovnost: x < 3, -2 < x \leq 3. */
export function texNerovnost(m: Mnozina, x = 'x', des = false): string {
  if (m.typ === 'prazdna') return '\\text{žádné číslo}';
  if (m.typ === 'vse') return `${x} \\in \\mathbb{R}`;
  if (m.od && m.do) return `${texCislo(m.od, des)} ${m.odV ? '\\leq' : '<'} ${x} ${m.doV ? '\\leq' : '<'} ${texCislo(m.do, des)}`;
  if (m.do) return `${x} ${m.doV ? '\\leq' : '<'} ${texCislo(m.do, des)}`;
  if (m.od) return `${x} ${m.odV ? '\\geq' : '>'} ${texCislo(m.od, des)}`;
  return `${x} \\in \\mathbb{R}`;
}

/** Celá čísla v množině (v N od jedničky); null = množina pokračuje do nekonečna. */
export function celaVMnozine(m: Mnozina, obor: 'N' | 'Z'): { od: number | null; do: number | null } | null {
  if (m.typ === 'prazdna') return null;
  let od: number | null = obor === 'N' ? 1 : null;
  let doo: number | null = null;
  if (m.typ === 'interval') {
    if (m.od) {
      const f = Math.floor(m.od.c / m.od.j);
      const n = m.odV && f * m.od.j === m.od.c ? f : f + 1;
      od = od === null ? n : Math.max(od, n);
    }
    if (m.do) {
      const c = Math.ceil(m.do.c / m.do.j);
      doo = m.doV && c * m.do.j === m.do.c ? c : c - 1;
    }
  }
  if (od !== null && doo !== null && od > doo) return null;
  return { od, do: doo };
}

const texC = (n: number) => String(n);
/** Řešení v N nebo Z výčtem: \{1;\ 2\}, \{3;\ 4;\ 5;\ \ldots\}, \{\ldots;\ -1;\ 0\}. */
export function texVyctem(m: Mnozina, obor: 'N' | 'Z'): string {
  const c = celaVMnozine(m, obor);
  if (!c) return '\\emptyset';
  if (c.od === null && c.do === null) return obor === 'N' ? '\\mathbb{N}' : '\\mathbb{Z}';
  const sez = (a: string[]) => `\\{${a.join(';\\ ')}\\}`;
  if (c.od !== null && c.do !== null) {
    const n = c.do - c.od + 1;
    if (n <= 10) return sez(Array.from({ length: n }, (_, i) => texC(c.od! + i)));
    return sez([texC(c.od), texC(c.od + 1), texC(c.od + 2), '\\ldots', texC(c.do)]);
  }
  if (c.od !== null) return sez([texC(c.od), texC(c.od + 1), texC(c.od + 2), '\\ldots']);
  return sez(['\\ldots', texC(c.do! - 2), texC(c.do! - 1), texC(c.do!)]);
}
/** Konečný seznam celých čísel řešení, nebo null (nekonečně mnoho). */
export function seznamCelych(m: Mnozina, obor: 'N' | 'Z'): number[] | null {
  const c = celaVMnozine(m, obor);
  if (!c) return [];
  if (c.od === null || c.do === null) return null;
  return Array.from({ length: c.do - c.od + 1 }, (_, i) => c.od! + i);
}

// ---------------------------------------------------------------------------
// Číselná osa s vyznačeným řešením

export interface OsaNer {
  m: Mnozina;
  obor: Obor;
  /** rozsah osy (celá čísla) */
  od: number;
  do: number;
  /** body, které se mají na ose popsat (hranice) */
  popsat?: Zlomek[];
}

/** Osa, na které je vidět hranice řešení a kus řešení na obě strany. */
export function osaPro(m: Mnozina, obor: Obor = 'R'): OsaNer {
  const konce = m.typ === 'interval' ? [m.od, m.do].filter((z): z is Zlomek => !!z).map((z) => z.c / z.j) : [];
  let od = konce.length ? Math.floor(Math.min(...konce)) - 4 : -5;
  let doo = konce.length ? Math.ceil(Math.max(...konce)) + 4 : 5;
  while (doo - od < 10) {
    od--;
    doo++;
  }
  if (obor === 'N' && od > 0 && od < 4) od = 0;
  if (od <= 0 && doo >= 0 && doo - od < 12) {
    // nula je na ose: nech ji, ať je vidět, kde jsou kladná a záporná čísla
  } else if (od > 0 && od <= 3) {
    od = 0;
  } else if (doo < 0 && doo >= -3) {
    doo = 0;
  }
  return { m, obor, od, do: doo, popsat: m.typ === 'interval' ? [m.od, m.do].filter((z): z is Zlomek => !!z && z.j !== 1) : [] };
}

/** Popis osy pro čtečku obrazovky. */
export function popisOsy(o: OsaNer): string {
  const m = o.m;
  const t = (z: Zlomek) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`).replace('-', 'minus ');
  let co: string;
  if (m.typ === 'prazdna') co = 'Nic není vyznačené, řešení je prázdná množina.';
  else if (m.typ === 'vse') co = 'Vyznačená je celá osa.';
  else {
    const casti: string[] = [];
    if (m.od) casti.push(`${m.odV ? 'plné' : 'prázdné'} kolečko u čísla ${t(m.od)}`);
    if (m.do) casti.push(`${m.doV ? 'plné' : 'prázdné'} kolečko u čísla ${t(m.do)}`);
    co = `Vyznačeno: ${casti.join(' a ')}${!m.od ? ', šipka doleva' : ''}${!m.do ? ', šipka doprava' : ''}.`;
    if (o.obor !== 'R') co += ` Jen ${o.obor === 'N' ? 'přirozená' : 'celá'} čísla jako body.`;
  }
  return `Číselná osa od ${o.od} do ${o.do}. ${co}`;
}

// ---------------------------------------------------------------------------
// Řešení nerovnice ekvivalentními úpravami

export type DruhReseniN = 'interval' | 'zadne' | 'vse';

export interface ReseniNer extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  x: string;
  druh: DruhReseniN;
  mnozina: Mnozina;
  /** řešení v daném oboru: interval, nebo výčet */
  obor: Obor;
  /** hranice řešení (u druhu interval) */
  hranice?: Zlomek;
  /** znak výsledné nerovnosti x z hranice */
  znak?: ZnakN;
  /** všechny nerovnice postupu: strany a znak (kontrola, že úpravy byly ekvivalentní) */
  retez: [Mn, Mn, ZnakN][];
  nerovnice: Nerovnice;
  osa: OsaNer;
  des: boolean;
}

const vsechnaCisla = (obor: Obor) => (obor === 'N' ? 'přirozená čísla' : obor === 'Z' ? 'celá čísla' : 'čísla');

/** Jen čísla na obou stranách (neznámá zmizela). */
const jenCisla = (m: Mn) => m.every((c) => !Object.keys(c.e).length);
const hodnotaMn = (m: Mn) => (m.length ? m[0].k : zl(0));

/** Slovní popis řešení x z h pro žáka. */
function popisReseni(z: ZnakN, h: Zlomek, des: boolean, obor: Obor): string {
  const ht = $(texCislo(h, des));
  return `všechna ${vsechnaCisla(obor)}, která jsou ${SLOVY[z]} ${ht}`;
}

/** Krok se zápisem řešení: slovy, na číselné ose a intervalem (nebo výčtem v N a Z). */
function krokZapisu(m: Mnozina, x: string, des: boolean, obor: Obor, z?: ZnakN, h?: Zlomek): Krok {
  const osa = osaPro(m, obor);
  if (m.typ !== 'interval' || !z || !h) {
    const t =
      m.typ === 'vse'
        ? obor === 'R'
          ? `Na číselné ose vyznač celou osu. Zápis: ${$('x \\in \\mathbb{R}')}, kde ${$('\\mathbb{R}')} jsou všechna (reálná) čísla.`
          : `Řešením jsou všechna ${vsechnaCisla(obor)}: ${$(`x \\in ${obor === 'N' ? '\\mathbb{N}' : '\\mathbb{Z}'}`)}.`
        : `Na číselné ose nevyznačíš nic. Množina řešení je prázdná: ${$('\\emptyset')}.`;
    return { popis: t.replace(/\bx\b/g, x), osaNer: osa };
  }
  const ht = $(texCislo(h, des));
  const patri = !ostra(z);
  const vlevo = z === '<' || z === '<=';
  if (obor === 'R') {
    return {
      popis: `Řešením jsou ${popisReseni(z, h, des, obor)}. Na číselné ose nakresli u čísla ${ht} ${patri ? 'plné kolečko: číslo do řešení patří' : 'prázdné kolečko: číslo do řešení nepatří'}. Pak vyznač čísla ${vlevo ? 'vlevo' : 'vpravo'} od něj až do nekonečna. Intervalem to zapíšeš ${$(`${x} \\in ${texInterval(m, des)}`)}: ${patri ? `u čísla ${ht} je lomená závorka (patří)` : `u čísla ${ht} je kulatá závorka (nepatří)`}, u nekonečna vždycky kulatá.`,
      osaNer: osa,
    };
  }
  const sez = seznamCelych(m, obor);
  const vyc = texVyctem(m, obor);
  let t: string;
  if (sez && !sez.length) {
    t = `Řešením by byla čísla ${SLOVY[z]} ${ht}, ale mezi nimi není žádné ${obor === 'N' ? 'přirozené' : 'celé'} číslo${obor === 'N' ? ' (přirozená čísla jsou 1, 2, 3, …)' : ''}. Nerovnice nemá v tomto oboru řešení: ${$(`${x} \\in \\emptyset`)}.`;
  } else {
    const kolik = !sez ? 'Je jich nekonečně mnoho' : sez.length === 1 ? 'Je jen jedno' : sez.length < 5 ? `Jsou jen ${['', '', 'dvě', 'tři', 'čtyři'][sez.length]}` : `Je jich ${sez.length}`;
    t = `Hledáš jen ${vsechnaCisla(obor)}${obor === 'N' ? ' (1, 2, 3, …)' : ''}, která jsou ${SLOVY[z]} ${ht}. ${kolik}: ${$(`${x} \\in ${vyc}`)}. Na číselné ose jsou to jednotlivé body, ne celá polopřímka.`;
  }
  return { popis: t, osaNer: osa };
}

/** Číslo, které leží v řešení (v daném oboru) a dobře se dosazuje: nula, nebo celé číslo co nejblíž hranici. */
function cisloZReseni(m: Mnozina, obor: Obor = 'R'): Zlomek | null {
  if (m.typ === 'prazdna') return null;
  const hranice = m.typ === 'interval' ? [m.od, m.do].filter((z): z is Zlomek => !!z) : [];
  const vOboru = (n: number) => (obor !== 'N' || n >= 1) && obsahuje(m, zl(n)) && !hranice.some((h) => rozdil(h, zl(n)) === 0);
  if (vOboru(0)) return zl(0);
  const h = hranice[0] ?? zl(0);
  const st = Math.round(h.c / h.j);
  for (let d = 0; d <= 12; d++) for (const n of [st + d, st - d]) if (vOboru(n)) return zl(n);
  return null;
}

/** Dosazení čísla do levé a pravé strany: L, P a jejich skutečný vztah. */
export function dosazeniKrok(n: Nerovnice, cislo: Zlomek, des: boolean, popis: string): Krok & { L: Zlomek; P: Zlomek; plati: boolean } {
  const h: Hodnoty = { [n.x]: qZ(cislo, des) };
  const L = stranaPoDosazeni(n.l, h);
  const P = stranaPoDosazeni(n.p, h);
  const v = vztahCisel(L.hodnota, P.hodnota);
  const posledni = (t: string) => t.split(' = ').at(-1)!;
  return {
    popis,
    latex: `\\begin{gathered} L = ${L.tex} \\\\ P = ${P.tex} \\\\ ${posledni(L.tex)} ${v} ${posledni(P.tex)} \\end{gathered}`,
    L: L.hodnota,
    P: P.hodnota,
    plati: platiZn(L.hodnota, n.znak, P.hodnota),
  };
}

/**
 * Řešení lineární nerovnice ekvivalentními úpravami. Postup jako u rovnice (zlomky, závorky, podobné
 * členy), pak neznámé na levou stranu a čísla na pravou. Přičítání a odčítání znak nemění, násobení
 * a dělení kladným číslem také ne, záporným číslem znak obrací. Když je neznámá jen vpravo, strany se
 * vymění a znak se otočí (5 < 2x je totéž co 2x > 5). Nakonec zápis řešení a ověření dosazením.
 */
export function resNerovnici(zapis: string | Nerovnice, volby: { obor?: Obor; zkouska?: boolean } = {}): ReseniNer {
  const N = typeof zapis === 'string' ? prectiNerovnici(zapis) : zapis;
  const obor = volby.obor ?? 'R';
  const x = N.x;
  let z = N.znak;
  const zadaniTex = texNerovnice(N);
  const relCisel = (L: Mn, P: Mn, zn: ZnakN) => (jenCisla(L) && jenCisla(P) && !platiZn(hodnotaMn(L), zn, hodnotaMn(P)) ? TEX_NE[zn] : TEX_ZN[zn]);
  const u = upravStrany(N, { slovo: 'nerovnice', rel: TEX_ZN[z], rel2: (L, P) => relCisel(L, P, z) });
  const kroky: Krok[] = [...u.kroky];
  const retez: [Mn, Mn, ZnakN][] = u.retez.map(([L, P]) => [L, P, z]);
  const des = u.des;
  let L = u.L;
  let P = u.P;

  // druhé mocniny, které se odečtou
  const a2 = koef(L, 2, x);
  if (a2.c !== 0) {
    const t = texClen(a2, x, 2);
    const L2 = normuj([...L, clen(zl(-a2.c, a2.j), x, 2)]);
    const P2 = normuj([...P, clen(zl(-a2.c, a2.j), x, 2)]);
    kroky.push({
      popis: `Na obou stranách je stejný člen ${$(t)}. Odečti ho od obou stran: odčítání znak nerovnosti nemění a nerovnice bude lineární.`,
      latex: dvaRadky([tM(L), tM(P)], [tM(L2), tM(P2)], a2.c > 0 ? `-${t}` : `+${texClen(zl(-a2.c, a2.j), x, 2)}`, false, [TEX_ZN[z], relCisel(L2, P2, z)]),
    });
    L = L2;
    P = P2;
    retez.push([L, P, z]);
  }

  let a = koef(L, 1, x);
  let b = koef(L, 0, x);
  let c = koef(P, 1, x);
  let d = koef(P, 0, x);

  const konec = (druh: DruhReseniN, m: Mnozina, zaverTex: string, extra: Partial<ReseniNer> = {}): ReseniNer => ({
    kroky,
    zadaniTex,
    zaverTex,
    x,
    druh,
    mnozina: m,
    obor,
    retez,
    nerovnice: N,
    osa: osaPro(m, obor),
    des,
    ...extra,
  });

  // neznámá jen vpravo: výměna stran a otočení znaku
  if (a.c === 0 && c.c !== 0) {
    const z2 = obrat(z);
    kroky.push({
      popis: `Neznámá je jen na pravé straně. Vyměň strany nerovnice a s nimi otoč i znak: ${$(`${tM(L)} ${TEX_ZN[z]} ${tM(P)}`)} znamená totéž co ${$(`${tM(P)} ${TEX_ZN[z2]} ${tM(L)}`)}. Ostrý konec znaku pořád míří k menší straně.`,
      latex: dvaRadky([tM(L), tM(P)], [tM(P), tM(L)], '', false, [TEX_ZN[z], TEX_ZN[z2]]),
    });
    [L, P] = [P, L];
    [a, b, c, d] = [c, d, a, b];
    z = z2;
    retez.push([L, P, z]);
  }

  // stejné koeficienty: neznámá zmizí
  if (a.c * c.j === c.c * a.j) {
    const plati = platiZn(b, z, d);
    if (a.c !== 0) {
      const ct = texClen(c, x, 1);
      kroky.push({
        popis: c.c > 0 ? `Odečti ${$(ct)} od obou stran.` : `Přičti ${$(texClen(zl(-c.c, c.j), x, 1))} k oběma stranám.`,
        latex: dvaRadky([tM(L), tM(P)], [texCislo(b), texCislo(d)], c.c > 0 ? `-${ct}` : `+${texClen(zl(-c.c, c.j), x, 1)}`, false, [TEX_ZN[z], plati ? TEX_ZN[z] : TEX_NE[z]]),
      });
      retez.push([normuj([clen(b, x, 0)]), normuj([clen(d, x, 0)]), z]);
    }
    if (plati) {
      kroky.push({
        popis: `Neznámá z nerovnice zmizela a zbyla nerovnost ${$(`${texCislo(b)} ${TEX_ZN[z]} ${texCislo(d)}`)}, která platí vždycky. Nerovnici proto splní každé číslo, které za ${$(x)} dosadíš.`,
      });
      const m: Mnozina = { typ: 'vse' };
      kroky.push(krokZapisu(m, x, des, obor));
      if (volby.zkouska) {
        for (const t of [zl(0), zl(5)]) {
          kroky.push(dosazeniKrok(N, t, des, `Ověř to dosazením, třeba ${$(`${x} = ${texCislo(t)}`)}: nerovnost musí platit.`));
        }
      }
      return konec('vse', m, obor === 'R' ? `${x} \\in \\mathbb{R}` : `${x} \\in ${obor === 'N' ? '\\mathbb{N}' : '\\mathbb{Z}'}`);
    }
    kroky.push({
      popis: `Neznámá z nerovnice zmizela a zbyla nerovnost, která neplatí: ${$(`${texCislo(b)} ${TEX_NE[z]} ${texCislo(d)}`)}, protože ve skutečnosti ${$(`${texCislo(b)} ${vztahCisel(b, d)} ${texCislo(d)}`)}. Ať za ${$(x)} dosadíš jakékoli číslo, nerovnost nikdy platit nebude: nerovnice nemá řešení.`,
    });
    const m: Mnozina = { typ: 'prazdna' };
    kroky.push(krokZapisu(m, x, des, obor));
    return konec('zadne', m, `${x} \\in \\emptyset`);
  }

  // neznámé na levou stranu
  if (c.c !== 0) {
    const ct = texClen(c, x, 1);
    const L2 = normuj([...L, clen(zl(-c.c, c.j), x, 1)]);
    const P2 = normuj([...P, clen(zl(-c.c, c.j), x, 1)]);
    kroky.push({
      popis: `Členy s neznámou převeď na levou stranu: ${c.c > 0 ? `odečti ${$(ct)} od obou stran` : `přičti ${$(texClen(zl(-c.c, c.j), x, 1))} k oběma stranám`}. Přičítání a odčítání znak nerovnosti nemění.`,
      latex: dvaRadky([tM(L), tM(P)], [tM(L2), tM(P2)], c.c > 0 ? `-${ct}` : `+${texClen(zl(-c.c, c.j), x, 1)}`, false, [TEX_ZN[z], TEX_ZN[z]]),
    });
    L = L2;
    P = P2;
    retez.push([L, P, z]);
  }
  // čísla na pravou stranu
  const b2 = koef(L, 0, x);
  if (b2.c !== 0) {
    const bt = texCislo(b2);
    const L3 = normuj([...L, clen(zl(-b2.c, b2.j), x, 0)]);
    const P3 = normuj([...P, clen(zl(-b2.c, b2.j), x, 0)]);
    kroky.push({
      popis: `Čísla převeď na pravou stranu: ${b2.c > 0 ? `odečti ${$(bt)} od obou stran` : `přičti ${$(texCislo(zl(-b2.c, b2.j)))} k oběma stranám`}. Znak nerovnosti zůstane.`,
      latex: dvaRadky([tM(L), tM(P)], [tM(L3), tM(P3)], b2.c > 0 ? `-${bt}` : `+${texCislo(zl(-b2.c, b2.j))}`, false, [TEX_ZN[z], TEX_ZN[z]]),
    });
    L = L3;
    P = P3;
    retez.push([L, P, z]);
  }

  // dělení koeficientem
  const k = koef(L, 1, x);
  const v = zDel(koef(P, 0, x), k);
  const vt = texCislo(v, des);
  if (!(k.c === 1 && k.j === 1)) {
    const kt = texCislo(k);
    const z2 = k.c < 0 ? obrat(z) : z;
    let popis: string;
    if (k.c === -1 && k.j === 1) {
      popis = `Vynásob obě strany číslem ${$('-1')}. Násobíš záporným číslem, a tak se znak nerovnosti obrátí: ${$(TEX_ZN[z])} se změní na ${$(TEX_ZN[z2])}.`;
    } else if (k.c < 0) {
      popis = `Vyděl obě strany záporným číslem ${$(kt)}, které je u neznámé. Dělíš záporným číslem, a tak se znak nerovnosti obrátí: ${$(TEX_ZN[z])} se změní na ${$(TEX_ZN[z2])}.${v.j !== 1 && !des ? ' Hranici nech jako zlomek v základním tvaru.' : ''}`;
    } else {
      popis = `Vyděl obě strany kladným číslem ${$(kt)}, které je u neznámé. Znak nerovnosti zůstane.${v.j !== 1 && !des ? ' Hranici nech jako zlomek v základním tvaru.' : ''}`;
    }
    kroky.push({
      popis,
      latex: dvaRadky([tM(L), tM(P)], [x, vt], k.c === -1 && k.j === 1 ? '\\cdot (-1)' : `: ${k.c < 0 ? `(${kt})` : kt}`, false, [TEX_ZN[z], TEX_ZN[z2]]),
    });
    z = z2;
    retez.push([[{ k: zl(1), e: { [x]: 1 } }], normuj([clen(v, x, 0)]), z]);
  }
  if (!kroky.length) kroky.push({ popis: 'Neznámá už je sama na levé straně: nerovnice je vyřešená.' });

  const m = mnozinaZ(z, v);
  kroky.push(krokZapisu(m, x, des, obor, z, v));

  if (volby.zkouska) {
    kroky.push(
      dosazeniKrok(
        N,
        v,
        des,
        `Ověř výsledek dosazením do původní nerovnice. Nejdřív hraniční číslo ${$(`${x} = ${vt}`)}: levá a pravá strana musí vyjít stejně.${ostra(z) ? ' Nerovnost je ostrá, a tak hranice řešením není.' : ' Nerovnost je neostrá (připouští rovnost), a tak hranice řešením je.'}`,
      ),
    );
    const t = cisloZReseni(m, obor);
    if (t) kroky.push(dosazeniKrok(N, t, des, `Pak dosaď číslo z řešení, třeba ${$(`${x} = ${texCislo(t, des)}`)}. Nerovnost ${$(`L ${TEX_ZN[N.znak]} P`)} musí platit.`));
  }

  let zaverTex: string;
  if (obor === 'R') zaverTex = `${x} ${TEX_ZN[z]} ${vt},\\quad ${x} \\in ${texInterval(m, des)}`;
  else zaverTex = `${x} \\in ${texVyctem(m, obor)}`;
  return konec('interval', m, zaverTex, { hranice: v, znak: z });
}

// ---------------------------------------------------------------------------
// Je číslo řešením?

export function jeReseniPostup(zapis: string, cislo: string): ReseniZobrazeni & { zadaniTex: string; zaverTex: string; plati: boolean; x: string; cisloTex: string } {
  const N = prectiNerovnici(zapis);
  const p = precti(cislo);
  if (!p) throw new ChybaV(`Číslu „${cislo}“ nerozumím.`);
  const des = p.zapis === 'desetinne';
  const ct = texCislo(p.hodnota, des);
  const k = dosazeniKrok(N, p.hodnota, des, `Dosaď ${$(`${N.x} = ${ct}`)} zvlášť do levé strany (L) a zvlášť do pravé strany (P) nerovnice a výsledky porovnej:`);
  const zn = TEX_ZN[N.znak];
  return {
    kroky: [
      k,
      {
        popis: k.plati
          ? `Má platit ${$(`L ${zn} P`)}, a opravdu ${$(`${texCislo(k.L, des)} ${zn} ${texCislo(k.P, des)}`)}. Číslo ${$(ct)} je řešením nerovnice.`
          : `Má platit ${$(`L ${zn} P`)}, ale ${$(`${texCislo(k.L, des)} ${TEX_NE[N.znak]} ${texCislo(k.P, des)}`)}. Číslo ${$(ct)} řešením nerovnice není.`,
      },
    ],
    zadaniTex: texNerovnice(N),
    zaverTex: k.plati ? '\\text{Ano, je to řešení.}' : '\\text{Ne, není to řešení.}',
    plati: k.plati,
    x: N.x,
    cisloTex: ct,
  };
}

// ---------------------------------------------------------------------------
// Nerovnost ↔ interval ↔ číselná osa

/** Zápis řešení: z nerovnosti interval a osa (nebo naopak). */
export function zapisPostup(nerovnost: string): ReseniZobrazeni & { zadaniTex: string; zaverTex: string; mnozina: Mnozina; x: string } {
  const r = prectiMnozinu(nerovnost);
  if (!r || 'chyba' in r) throw new ChybaV(r && 'chyba' in r ? r.chyba : `Zápisu „${nerovnost}“ nerozumím.`);
  const m = r.m;
  const x = r.x ?? 'x';
  if (m.typ !== 'interval') throw new ChybaV('Tady zapisuji jen nerovnost s jednou nebo dvěma hranicemi.');
  const kroky: Krok[] = [];
  const kon = (zz: Zlomek, patri: boolean, kde: string) =>
    `${$(texCislo(zz))} ${patri ? 'do řešení patří (znak připouští rovnost): plné kolečko, lomená závorka' : 'do řešení nepatří (ostrá nerovnost): prázdné kolečko, kulatá závorka'} ${kde}`;
  const casti: string[] = [];
  if (m.od) casti.push(`Číslo ${kon(m.od, m.odV, m.do ? 'vlevo' : '')}`.trim());
  if (m.do) casti.push(`Číslo ${kon(m.do, m.doV, m.od ? 'vpravo' : '')}`.trim());
  if (!m.od) casti.push('Vlevo řešení pokračuje do mínus nekonečna: šipka doleva a kulatá závorka u $-\\infty$');
  if (!m.do) casti.push('Vpravo řešení pokračuje do nekonečna: šipka doprava a kulatá závorka u $\\infty$');
  kroky.push({ popis: `${casti.join('. ')}.`, osaNer: osaPro(m, 'R') });
  const zt = `${x} \\in ${texInterval(m)}`;
  return { kroky, zadaniTex: texNerovnost(m, x), zaverTex: zt, mnozina: m, x };
}

// ---------------------------------------------------------------------------
// Čtení odpovědi: nerovnost, interval, ℝ, ∅

export type FormaNer = 'libovolna' | 'interval' | 'nerovnost' | 'osa';

type Precteno = { m: Mnozina; forma: 'interval' | 'nerovnost' | 'slovy'; x?: string; hranate?: boolean };

function cisloKonce(s: string): Zlomek | 'minusInf' | 'plusInf' | null {
  const t = s.trim().replace(/\s+/g, ' ');
  if (/^-\s?∞$/.test(t)) return 'minusInf';
  if (/^\+?\s?∞$/.test(t)) return 'plusInf';
  const p = precti(t);
  return p ? p.hodnota : null;
}

/** Přečte zápis řešení: „x < 3“, „3 > x“, „-2 < x <= 3“, „(-∞; 3)“, „<2; inf)“, „R“, „∅“. */
export function prectiMnozinu(vstup: string, xOcek?: string): Precteno | { chyba: string } | null {
  let s = normalizuj(vstup.trim())
    .replace(/\\infty|nekonečno|nekonecno|inf(?:inity)?/gi, '∞')
    .replace(/\\langle/g, '⟨')
    .replace(/\\rangle/g, '⟩')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return null;
  // předpona x ∈, K =
  s = s.replace(/^(?:[a-z]\s*(?:∈|\\in\b|\bin\b|patří do)|K\s*=)\s*/i, '').trim();
  const sl = s.toLowerCase();
  if (/^(r|ℝ|\\mathbb\{r\}|(všechna|každé|libovolné)( reálná| reálné)? čísl[oa]|vše|všechna|každé)$/.test(sl)) return { m: { typ: 'vse' }, forma: 'slovy' };
  if (/^(∅|\{\s*\}|\\emptyset|prázdná( množina)?|nemá( řešení)?|žádné( číslo)?|zadne|nic)$/.test(sl)) return { m: { typ: 'prazdna' }, forma: 'slovy' };

  // interval
  const mi = s.match(/^([(\[<⟨])(.*)([)\]>⟩])$/);
  if (mi && !/[a-z]/i.test(mi[2])) {
    let casti = mi[2].split(';');
    if (casti.length === 1) {
      const c = mi[2].split(',');
      if (c.length === 2 && c.some((t) => t.includes('∞'))) casti = c;
      else if (c.length >= 2) return { chyba: 'Meze intervalu odděl středníkem, třeba (2; 5). Čárka je v češtině desetinná čárka.' };
      else return { chyba: 'Interval má dvě meze oddělené středníkem, třeba (−∞; 3) nebo ⟨2; ∞).' };
    }
    if (casti.length !== 2) return { chyba: 'Interval má jen dvě meze oddělené jedním středníkem, třeba (−∞; 3).' };
    const a = cisloKonce(casti[0]);
    const b = cisloKonce(casti[1]);
    if (!a || !b) return { chyba: 'Mezím intervalu nerozumím. Piš čísla jako 3, -2, 2,5 nebo 2/3, nekonečno jako ∞ nebo inf.' };
    if (a === 'plusInf') return { chyba: 'Vlevo v intervalu může být jen mínus nekonečno: (−∞; …).' };
    if (b === 'minusInf') return { chyba: 'Vpravo v intervalu může být jen plus nekonečno: (…; ∞).' };
    const zavL = mi[1];
    const zavP = mi[3];
    if (a === 'minusInf' && zavL !== '(') return { chyba: 'U nekonečna je vždycky kulatá závorka: nekonečno není číslo a do intervalu nepatří. Piš (−∞; …).' };
    if (b === 'plusInf' && zavP !== ')') return { chyba: 'U nekonečna je vždycky kulatá závorka: nekonečno není číslo a do intervalu nepatří. Piš (…; ∞).' };
    const od = a === 'minusInf' ? null : a;
    const doo = b === 'plusInf' ? null : b;
    if (od && doo && rozdil(od, doo) > 0) return { chyba: 'V intervalu se píše menší číslo vlevo a větší vpravo, jako na číselné ose.' };
    const hranate = zavL === '[' || zavP === ']';
    if (od && doo && rozdil(od, doo) === 0 && !(zavL !== '(' && zavP !== ')')) return { m: { typ: 'prazdna' }, forma: 'interval', hranate };
    return {
      m: { typ: 'interval', od, odV: !!od && zavL !== '(', do: doo, doV: !!doo && zavP !== ')' },
      forma: 'interval',
      hranate,
    };
  }

  // nerovnost
  if (/[<>≤≥]/.test(s)) {
    const tok = s.split(/([<>≤≥])/).map((t) => t.trim());
    const zn = (t: string): ZnakN => ({ '<': '<', '>': '>', '≤': '<=', '≥': '>=' })[t] as ZnakN;
    const jePromenna = (t: string) => /^[a-zA-Z]$/.test(t);
    if (tok.some((t) => t === '')) return { chyba: 'Na obou stranách znaku nerovnosti musí něco být, třeba x < 3.' };
    if (tok.length === 3) {
      let [l, z, p] = [tok[0], zn(tok[1]), tok[2]];
      if (jePromenna(p) && !jePromenna(l)) {
        [l, p] = [p, l];
        z = obrat(z);
      }
      if (!jePromenna(l)) return { chyba: 'Napiš neznámou a číslo, třeba x < 3 nebo x >= -2.' };
      if (xOcek && l !== xOcek) return { chyba: `Neznámá je ${xOcek}. Napiš třeba ${xOcek} < 3.` };
      const h = precti(p);
      if (!h) return { chyba: 'Číslu za znakem nerozumím. Piš třeba 3, -2, 2,5 nebo 2/3.' };
      return { m: mnozinaZ(z, h.hodnota), forma: 'nerovnost', x: l };
    }
    if (tok.length === 5) {
      let [a, z1, xx, z2, b] = [tok[0], zn(tok[1]), tok[2], zn(tok[3]), tok[4]];
      if (!jePromenna(xx)) return { chyba: 'Dvojitou nerovnost piš s neznámou uprostřed, třeba -2 < x <= 3.' };
      if (xOcek && xx !== xOcek) return { chyba: `Neznámá je ${xOcek}.` };
      if ((z1 === '>' || z1 === '>=') && (z2 === '>' || z2 === '>=')) {
        [a, b] = [b, a];
        [z1, z2] = [obrat(z2), obrat(z1)];
      }
      if (!(z1 === '<' || z1 === '<=') || !(z2 === '<' || z2 === '<=')) return { chyba: 'V dvojité nerovnosti mají oba znaky mířit stejně, třeba -2 < x <= 3.' };
      const pa = precti(a);
      const pb = precti(b);
      if (!pa || !pb) return { chyba: 'Číslům v nerovnosti nerozumím. Piš třeba -2 < x <= 3.' };
      const m: Mnozina = { typ: 'interval', od: pa.hodnota, odV: z1 === '<=', do: pb.hodnota, doV: z2 === '<=' };
      if (rozdil(pa.hodnota, pb.hodnota) > 0) return { m: { typ: 'prazdna' }, forma: 'nerovnost', x: xx };
      return { m, forma: 'nerovnost', x: xx };
    }
    return { chyba: 'Napiš jednu nerovnost, třeba x < 3, nebo dvojitou, třeba -2 < x <= 3.' };
  }
  if (/^[a-z]\s*=/.test(s)) return { chyba: 'To je rovnost. Řešením nerovnice je obvykle víc čísel: napiš nerovnost, třeba x < 3, nebo interval.' };
  return null;
}

/** Náhled odpovědi: jak web zápis čte. */
export function nahledNer(s: string, x = 'x'): string | null {
  const r = prectiMnozinu(s, undefined);
  if (!r || 'chyba' in r) return null;
  if (r.m.typ !== 'interval') return r.m.typ === 'vse' ? `${x} \\in \\mathbb{R}` : `${x} \\in \\emptyset`;
  return r.forma === 'interval' ? `${x} \\in ${texInterval(r.m)}` : texNerovnost(r.m, r.x ?? x);
}

/** Čísla, na kterých se dvě množiny můžou lišit: hranice, kousek vedle nich a nula. */
function kandidati(a: Mnozina, b: Mnozina): Zlomek[] {
  const h: Zlomek[] = [zl(0)];
  for (const m of [a, b]) if (m.typ === 'interval') for (const z of [m.od, m.do]) if (z) h.push(z);
  const out: Zlomek[] = [];
  for (const z of h) {
    out.push(z);
    for (const d of [1, -1, 2, -2]) out.push(zkrat(zl(z.c + d * z.j, z.j)));
    for (const d of [1, -1]) out.push(zkrat(zl(2 * z.c + d * z.j, 2 * z.j)));
  }
  // celá čísla mají přednost: snáz se dosazují
  return out.sort((p, q) => (p.j === 1 ? 0 : 1) - (q.j === 1 ? 0 : 1));
}

/**
 * Kontrola řešení nerovnice. forma: interval / nerovnost = odpověď má být v tom tvaru, osa = odpověď
 * zadaná na číselné ose (zprávy mluví o kolečkách a směru). Když je dána nerovnice, u špatné odpovědi
 * ukáže číslo, na kterém se to pozná dosazením.
 */
export function zkontrolujNer(o: { mnozina: Mnozina; x: string; forma: FormaNer; nerovnice?: string }, vstup: string): Hodnoceni {
  const r = prectiMnozinu(vstup, o.x);
  const osa = o.forma === 'osa';
  if (!r) {
    if (osa) return { stav: 'neplatne', zprava: 'Na ose vyber hraniční číslo, kolečko a směr.' };
    return {
      stav: 'neplatne',
      zprava:
        o.forma === 'interval'
          ? 'Napiš interval, třeba (-∞; 3) nebo <2; ∞). Nekonečno můžeš psát jako inf, lomenou závorku jako < a >.'
          : `Napiš nerovnost, třeba ${o.x} < 3 nebo ${o.x} >= -2, nebo interval, třeba (-∞; 3).`,
    };
  }
  if ('chyba' in r) return { stav: 'neplatne', zprava: r.chyba };
  const S = o.mnozina;
  if (rovnaM(r.m, S)) {
    if (o.forma === 'interval' && r.forma !== 'interval' && S.typ === 'interval') return { stav: 'zkratit', zprava: 'Řešení sedí. Teď ho zapiš intervalem, třeba (-∞; 3) nebo <2; ∞).' };
    if (o.forma === 'nerovnost' && r.forma === 'interval') return { stav: 'zkratit', zprava: `Řešení sedí. Zapiš ho ale nerovností, třeba ${o.x} < 3.` };
    if (r.hranate) return { stav: 'zkratit', zprava: 'Řešení sedí, jen v češtině se uzavřený konec intervalu píše lomenou závorkou ⟨ nebo ⟩. Na klávesnici napiš < nebo >, třeba <2; ∞).' };
    return { stav: 'spravne', zprava: 'Správně!' };
  }
  // typické chyby: obrácený směr, kolečko (krajní bod)
  if (r.m.typ === 'interval' && S.typ === 'interval' && !(S.od && S.do) && !(r.m.od && r.m.do)) {
    const hS = (S.od ?? S.do)!;
    const hR = (r.m.od ?? r.m.do)!;
    const vpravoS = !!S.od;
    const vpravoR = !!r.m.od;
    const patriS = vpravoS ? S.odV : S.doV;
    const patriR = vpravoR ? r.m.odV : r.m.doV;
    if (rozdil(hS, hR) === 0) {
      if (vpravoS !== vpravoR) {
        return {
          stav: 'spatne',
          zprava: osa
            ? 'Hraniční číslo je správně, ale řešení leží na druhou stranu. Zkus dosadit číslo ze své šipky. Pokud jsi při řešení násobil/a nebo dělil/a záporným číslem, znak nerovnosti se obrací.'
            : 'Hranice je správně, ale znak míří na opačnou stranu. Násobil/a nebo dělil/a jsi záporným číslem? Pak se znak nerovnosti obrací. Ověř to dosazením čísla ze svého řešení.',
        };
      }
      if (patriS !== patriR) {
        return {
          stav: 'spatne',
          zprava: patriS
            ? `Hranice i směr sedí, ale číslo ${$(texCislo(hS))} do řešení patří: nerovnost připouští rovnost (${o.nerovnice ? 'je v ní ≤ nebo ≥' : 'znak ≤ nebo ≥'}). ${osa ? 'Kolečko má být plné.' : 'Patří k němu znak ≤ nebo ≥ a lomená závorka.'}`
            : `Hranice i směr sedí, ale číslo ${$(texCislo(hS))} do řešení nepatří: po dosazení vyjdou strany stejně a ostrá nerovnost neplatí. ${osa ? 'Kolečko má být prázdné.' : 'Patří k němu znak < nebo > a kulatá závorka.'}`,
        };
      }
    }
  }
  if (o.nerovnice) {
    try {
      const N = prectiNerovnici(o.nerovnice);
      for (const t of kandidati(r.m, S)) {
        const vR = obsahuje(r.m, t);
        if (vR === obsahuje(S, t)) continue;
        const h: Hodnoty = { [N.x]: qZ(t) };
        const Lh = hodnotaV(N.l, h);
        const Ph = hodnotaV(N.p, h);
        const dos = `pro ${$(`${N.x} = ${texCislo(t)}`)} vyjde levá strana ${$(texCislo(Lh))} a pravá ${$(texCislo(Ph))}`;
        return {
          stav: 'spatne',
          zprava: vR
            ? `To není správně. Podle tebe nerovnici řeší i číslo ${$(texCislo(t))}, ale ${dos} a ${$(`${texCislo(Lh)} ${TEX_NE[N.znak]} ${texCislo(Ph)}`)}. Zkus to znovu, nebo si nech poradit.`
            : `To není správně. Číslo ${$(texCislo(t))} ve tvém řešení chybí, ale nerovnici řeší: ${dos} a ${$(`${texCislo(Lh)} ${TEX_ZN[N.znak]} ${texCislo(Ph)}`)}. Zkus to znovu, nebo si nech poradit.`,
        };
      }
    } catch (e) {
      if (!(e instanceof ChybaV || e instanceof ChybaP)) throw e;
    }
  }
  return { stav: 'spatne', zprava: SPATNE };
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

export type ZadaniNer =
  /** řešení nerovnice, např. {{ typ: 'nerovnice', zapis: '3x - 2 < x + 4', obor: 'N', zkouska: true }} */
  | { typ: 'nerovnice'; zapis: string; obor?: Obor; zkouska?: boolean }
  /** je číslo řešením? např. {{ typ: 'jeReseni', zapis: '2x - 1 < 5', cislo: '3' }} */
  | { typ: 'jeReseni'; zapis: string; cislo: string }
  /** zápis řešení intervalem a na ose, např. {{ typ: 'zapis', nerovnost: 'x >= -2' }} */
  | { typ: 'zapis'; nerovnost: string };

const NAZEV_OBORU: Record<Obor, string> = { R: '', N: ' v oboru přirozených čísel', Z: ' v oboru celých čísel' };

export function resNer(z: ZadaniNer): { r: ReseniZobrazeni & { zadaniTex: string }; titulek: string[] } {
  switch (z.typ) {
    case 'nerovnice': {
      const r = resNerovnici(z.zapis, { obor: z.obor, zkouska: z.zkouska });
      return { r, titulek: ['', r.zadaniTex, NAZEV_OBORU[z.obor ?? 'R']] };
    }
    case 'jeReseni': {
      const r = jeReseniPostup(z.zapis, z.cislo);
      return { r, titulek: ['je ', `${r.x} = ${r.cisloTex}`, ' řešením nerovnice ', r.zadaniTex, '?'] };
    }
    case 'zapis': {
      const r = zapisPostup(z.nerovnost);
      return { r, titulek: ['zapiš ', r.zadaniTex, ' intervalem a na číselné ose'] };
    }
  }
}
