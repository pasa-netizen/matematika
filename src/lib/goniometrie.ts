// Goniometrické funkce ostrého úhlu v pravoúhlém trojúhelníku (téma 2.39, rozšíření): sinus,
// kosinus a tangens jako poměry stran, výpočet strany a úhlu, řešení celého pravoúhlého
// trojúhelníku, stoupání v procentech, rovnoramenný trojúhelník a obsah trojúhelníku ze dvou stran
// a úhlu.
//
// Délky se počítají s nezaokrouhlenou hodnotou funkce, zaokrouhluje se až výsledek. Kde je hodnota
// racionální (sin 30°, cos 60°, tg 45°), počítá se přesně ve zlomcích.
//
// Definice, postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - pracovní list 9PL37 Goniometrické funkce (projekt SYPO, NPI ČR): „Sinus alfa je poměr délky
//     odvěsny protilehlé k úhlu alfa a délky přepony.“, kosinus přilehlé odvěsny a přepony, tangens
//     protilehlé a přilehlé odvěsny; tg α = sin α / cos α, sin α = cos(90° − α); tabulka hodnot po
//     10° na dvě desetinná místa; trojúhelníky s pravým úhlem i u A a B (39, 15, 36 cm);
//   - Umíme matiku: Goniometrické funkce a pravoúhlý trojúhelník, 9. ročník: a = 24, b = 10, c = 26:
//     sin α = 24/26 ≐ 0,923, α ≐ 67°, β ≐ 23°; sin α = 1/2, c = 10: a = 5;
//   - maths.cz: Úvod do goniometrie: hodnoty pro 30°, 45° a 60° z poloviny rovnostranného
//     trojúhelníku a čtverce; stín 12 m, slunce 35°: 8,40 m; žebřík 6 m, 70°: 5,64 m a 2,05 m;
//     stoupání 8 % je 4,57°; 100 % je 45°; sjezdovka 3 000 m s převýšením 1 500 m: 30°; rampa 1 : 12:
//     4,76°; drak na šňůře 50 m, 40°: 32,14 m nad rukou; kalkulačka v radiánech dá sin 30 ≐ −0,988;
//   - V. Moravcová: Matematický proseminář, Goniometrické funkce (MFF UK): sin 30° = cos 60° = 1/2,
//     sin 60° = √3/2, tg 30° = √3/3, sin 45° = √2/2, tg 45° = 1;
//   - Math is Fun: Finding an Angle: volba funkce podle dvou známých stran, žebřík 5 m a 2,5 m od
//     zdi: 30°, letadlo 300 a 400: 36,9°, cos a = 6 750 / 8 100: 33,6°;
//   - OpenStax, Contemporary Mathematics 10.8: výškový a hloubkový úhel, sin⁻¹, cos⁻¹, tan⁻¹ na
//     kalkulačce; ČŠI, TALIS 2013: Goniometrické funkce v 9. ročníku ZŠ patří mezi nadstavbový obsah;
//   - Wikipedie (en): Grade (slope): stoupání v % je 100krát tangens úhlu; nařízení vlády
//     č. 362/2005 Sb.: „Sklon žebříku nesmí být menší než 2,5 : 1“, tedy tg α ≥ 2,5, α ≥ 68,2°;
//     vyhláška č. 398/2009 Sb.: bezbariérová rampa nejvýš 1 : 16, tedy 6,25 % a 3,6°.
// Výsledky testy porovnávají s příklady ze zdrojů (goniometrie.test.ts).

import type { Krok } from './zlomky.ts';
import { P10, delR, kratR, minusR, plusR, porovnejR, prectiCislo, r, rovnaR, rozvoj, texR, texZlomek, textR, zalom, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli, type Jednotka } from './jednotky.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import { STUPEN, texU, textU, uhel } from './uhly.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export class ChybaG extends Error {}

const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Funkce a strany

export type Fce = 'sin' | 'cos' | 'tg';
/** strana vzhledem k úhlu: protilehlá odvěsna, přilehlá odvěsna, přepona */
export type Role = 'prot' | 'pril' | 'prep';

export const FCE: Fce[] = ['sin', 'cos', 'tg'];
export const ROLE: Role[] = ['prot', 'pril', 'prep'];
export const NAZEV_FCE: Record<Fce, string> = { sin: 'sinus', cos: 'kosinus', tg: 'tangens' };
/** čitatel a jmenovatel poměru */
export const POMER: Record<Fce, [Role, Role]> = { sin: ['prot', 'prep'], cos: ['pril', 'prep'], tg: ['prot', 'pril'] };
/** názvy stran: 1., 2. a 4. pád */
export const NAZEV_ROLE: Record<Role, [string, string, string]> = {
  prot: ['protilehlá odvěsna', 'protilehlé odvěsny', 'protilehlou odvěsnu'],
  pril: ['přilehlá odvěsna', 'přilehlé odvěsny', 'přilehlou odvěsnu'],
  prep: ['přepona', 'přepony', 'přeponu'],
};
const TLACITKO: Record<Fce, string> = { sin: 'sin⁻¹', cos: 'cos⁻¹', tg: 'tan⁻¹' };

/** Která funkce spojuje dvě strany? */
export function fceStran(x: Role, y: Role): Fce {
  const f = FCE.find((k) => POMER[k].includes(x) && POMER[k].includes(y) && x !== y);
  if (!f) throw new ChybaG('Vyber dvě různé strany.');
  return f;
}

const rad = (s: number) => (s / STUPEN / 180) * Math.PI;
/** Hodnota funkce úhlu zadaného ve vteřinách (přibližně). */
export const hodnotaF = (f: Fce, s: number): number => (f === 'sin' ? Math.sin(rad(s)) : f === 'cos' ? Math.cos(rad(s)) : Math.tan(rad(s)));
/** Hodnota, když je racionální: sin 30°, cos 60°, tg 45°. */
export const presnaF = (f: Fce, s: number): R | null => {
  const d = s / STUPEN;
  return (f === 'sin' && d === 30) || (f === 'cos' && d === 60) ? r(1, 2) : f === 'tg' && d === 45 ? r(1) : null;
};

export const cislo = (x: R) => Number(x.c) / Number(x.j);

/** Přibližné číslo zaokrouhlené na d desetinných míst (pětka nahoru). */
export function zaokrF(x: number, d: number): R {
  if (!Number.isFinite(x)) throw new ChybaG('Tohle vypočítat nejde.');
  return r(BigInt(Math.round(x * 10 ** d + 1e-9)), P10(d));
}

/** Výsledek výpočtu: přesný, když to jde a vejde se na d míst, jinak zaokrouhlený. */
interface Hodnota {
  vysl: R;
  rovno: '=' | '\\doteq';
  /** nezaokrouhlená hodnota */
  cele: number;
}
function vysledek(presne: R | null, priblizne: number, d: number): Hodnota {
  if (!presne) return { vysl: zaokrF(priblizne, d), rovno: '\\doteq', cele: priblizne };
  const z = zaokrouhli(presne, d);
  return { vysl: z, rovno: rovnaR(z, presne) ? '=' : '\\doteq', cele: cislo(presne) };
}

// ---------------------------------------------------------------------------
// Úhly

export type PresnostU = 'stupne' | 'desetiny' | 'minuty';
const DILEK: Record<PresnostU, number> = { stupne: STUPEN, desetiny: STUPEN / 10, minuty: 60 };
const NA_U: Record<PresnostU, string> = { stupne: 'na celé stupně', desetiny: 'na desetiny stupně', minuty: 'na minuty' };

/** Úhel v LaTeXu; na desetiny stupně desetinným číslem (4,6°), jinak stupně a minuty. */
export const texUhel = (s: number, p: PresnostU = 'stupne') => (p === 'desetiny' ? `${texR(r(Math.round(s / 360), 10))}^\\circ` : texU(s));
export const textUhel = (s: number, p: PresnostU = 'stupne') => (p === 'desetiny' ? `${textR(r(Math.round(s / 360), 10))}°` : textU(s));

interface VyslUhel {
  /** zaokrouhlený úhel ve vteřinách */
  s: number;
  /** nezaokrouhlený úhel ve vteřinách */
  cele: number;
  presny: boolean;
}
/** Úhel z poměru stran. */
export function uhelZPomeru(f: Fce, pomer: R, p: PresnostU = 'stupne'): VyslUhel {
  if (pomer.c <= 0n || (f !== 'tg' && porovnejR(pomer, r(1)) >= 0)) throw new ChybaG('Přepona je nejdelší strana pravoúhlého trojúhelníku. Musí být delší než odvěsna.');
  const presne = f === 'tg' ? (rovnaR(pomer, r(1)) ? 45 : 0) : rovnaR(pomer, r(1, 2)) ? (f === 'sin' ? 30 : 60) : 0;
  if (presne) return { s: presne * STUPEN, cele: presne * STUPEN, presny: true };
  const x = cislo(pomer);
  const cele = ((f === 'sin' ? Math.asin(x) : f === 'cos' ? Math.acos(x) : Math.atan(x)) * 180 * STUPEN) / Math.PI;
  return { s: Math.round(cele / DILEK[p]) * DILEK[p], cele, presny: false };
}

/** Ostrý úhel ze zápisu: „35“, „35° 20'“, „35,5“. */
export function ostryUhel(t: string): number {
  const s = uhel(t);
  if (s <= 0 || s >= 90 * STUPEN) throw new ChybaG('Úhel musí být ostrý: větší než 0° a menší než 90°.');
  return s;
}

export function delka(t: string): R {
  const x = prectiCislo(t);
  if (!x) throw new ChybaG(`Číslu „${t}“ nerozumím. Piš třeba 12 nebo 2,5.`);
  if (x.c <= 0n) throw new ChybaG('Délka musí být kladné číslo.');
  if (x.j > 10000n || x.c / x.j > 1000000n) throw new ChybaG('Zkus délku s nejvýš čtyřmi desetinnými místy a menší než milion.');
  return x;
}

// ---------------------------------------------------------------------------
// Jména

/** Jak se v úloze jmenují strany a úhel (LaTeX). */
export interface Jmena {
  prot: string;
  pril: string;
  prep: string;
  uhel: string;
}
const RECKE: Record<string, [string, string]> = {
  A: ['\\alpha', 'α'],
  B: ['\\beta', 'β'],
  C: ['\\gamma', 'γ'],
  K: ['\\kappa', 'κ'],
  L: ['\\lambda', 'λ'],
  M: ['\\mu', 'μ'],
};
export const recky = (v: string) => (RECKE[v] ?? RECKE.A)[1];

/** Vrcholy v pořadí: vrchol s úhlem, druhý ostrý úhel, pravý úhel. Strana má jméno podle protějšího vrcholu. */
export function jmena(v = 'ABC'): Jmena {
  if (!/^[ABCKLM]{3}$/.test(v) || new Set(v).size !== 3) throw new ChybaG('Vrcholy zadej třemi různými písmeny.');
  return { prot: v[0].toLowerCase(), pril: v[1].toLowerCase(), prep: v[2].toLowerCase(), uhel: RECKE[v[0]][0] };
}

const texL = (x: R, j: Jednotka | null) => (j ? `${texR(x)}\\ ${j.tex}` : texR(x));
export const textL = (x: R, j: Jednotka | null) => (j ? `${textR(x)} ${j.text}` : textR(x));
const NA_MISTA = ['na celé číslo', 'na desetiny', 'na setiny', 'na tisíciny'];
export const naMista = (d: number) => NA_MISTA[d] ?? `na ${d} desetinná místa`;
const F = (f: Fce) => `\\${f}`;
const zalomKroky = (kroky: Krok[]): Krok[] => kroky.map((k) => (k.latex && !/[<>]|\\frac/.test(k.latex) ? { ...k, latex: zalom(k.latex, 20) } : k));

// ---------------------------------------------------------------------------
// Postupy

export interface ReseniG extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  /** výsledek, když je to délka, obsah, hodnota funkce nebo procenta */
  vysl?: R;
  /** nezaokrouhlená hodnota */
  cele?: number;
  /** výsledek, když je to úhel: ve vteřinách, a nezaokrouhlený */
  uhel?: number;
  uhelCele?: number;
  /** celý trojúhelník (strany a úhly ve vteřinách) */
  vse?: { a: R; b: R; c: R; alfa: number; beta: number };
}

/** Která strana je která (bez výpočtu). */
export function pojmenujPostup(role: Role, J: Jmena, prava: string, hledana = J[role]): ReseniG {
  return {
    kroky: [
      { popis: `Najdi pravý úhel${prava ? ` (u vrcholu ${prava})` : ''}. Proti němu leží přepona ${$(J.prep)}, nejdelší strana.` },
      { popis: `Najdi úhel ${$(J.uhel)}. Proti němu leží protilehlá odvěsna ${$(J.prot)}, tedy ta, které se vrchol úhlu nedotýká.` },
      { popis: `Zbývá přilehlá odvěsna ${$(J.pril)}. Tvoří jedno rameno úhlu ${$(J.uhel)}, druhým ramenem je přepona.` },
    ],
    zadaniTex: J.uhel,
    zaverTex: `\\text{${hledana}}`,
  };
}

/** Hodnota funkce jako poměr stran; chybějící stranu dopočítá Pythagorovou větou. */
export function hodnotaPostup(f: Fce, strany: Partial<Record<Role, R>>, J: Jmena = jmena(), j: Jednotka | null = null): ReseniG {
  const [ci, jm] = POMER[f];
  const S = { ...strany };
  const kroky: Krok[] = [];
  const chybi = ROLE.filter((k) => !S[k]);
  if (chybi.length > 1) throw new ChybaG('Zadej aspoň dvě strany.');
  const zadaniTex = ROLE.filter((k) => strany[k]).map((k) => `${J[k]} = ${texL(strany[k]!, j)}`).join(',\\ ');
  if (S.prep && ((S.prot && porovnejR(S.prep, S.prot) <= 0) || (S.pril && porovnejR(S.prep, S.pril) <= 0))) throw new ChybaG('Přepona je nejdelší strana pravoúhlého trojúhelníku. Musí být delší než odvěsna.');
  if (chybi.length === 0) {
    if (!rovnaR(plusR(kratR(S.prot!, S.prot!), kratR(S.pril!, S.pril!)), kratR(S.prep!, S.prep!))) throw new ChybaG('Trojúhelník s těmito stranami není pravoúhlý (neplatí Pythagorova věta).');
  } else if (chybi[0] === ci || chybi[0] === jm) {
    const k = chybi[0];
    const c2 = (x: R) => kratR(x, x);
    const ct = k === 'prep' ? plusR(c2(S.prot!), c2(S.pril!)) : minusR(c2(S.prep!), c2(k === 'prot' ? S.pril! : S.prot!));
    const x = odmocninaR(ct);
    if (!x) throw new ChybaG('Chybějící strana nevyjde přesně. Zadej strany, které ve vzorci potřebuješ.');
    const [p, q2] = k === 'prep' ? (['prot', 'pril'] as Role[]) : (['prep', k === 'prot' ? 'pril' : 'prot'] as Role[]);
    const z = k === 'prep' ? '+' : '-';
    kroky.push({
      popis: `Ve vzorci bude ${NAZEV_ROLE[k][0]} ${$(J[k])}, tu ale neznáš. Dopočítej ji Pythagorovou větou:`,
      latex: `\\begin{aligned} ${J[k]}^2 &= ${J[p]}^2 ${z} ${J[q2]}^2 \\\\ ${J[k]}^2 &= ${texR(S[p]!)}^2 ${z} ${texR(S[q2]!)}^2 = ${texR(ct)} \\\\ ${J[k]} &= \\sqrt{${texR(ct)}} = ${texR(x)} \\end{aligned}`,
    });
    S[k] = x;
  }
  const h = delR(S[ci]!, S[jm]!);
  const zl = texZlomek(h);
  kroky.push({ popis: `${NAZEV_FCE[f][0].toUpperCase()}${NAZEV_FCE[f].slice(1)} je poměr ${NAZEV_ROLE[ci][1]} a ${NAZEV_ROLE[jm][1]}:`, latex: `${F(f)} ${J.uhel} = \\frac{${J[ci]}}{${J[jm]}}` });
  const primy = S[ci]!.j === 1n && S[jm]!.j === 1n ? texZlomek({ c: S[ci]!.c, j: S[jm]!.c }) : `\\frac{${texR(S[ci]!)}}{${texR(S[jm]!)}}`;
  kroky.push({ popis: primy === zl ? 'Dosaď délky stran:' : 'Dosaď délky stran a zlomek zkrať:', latex: `${F(f)} ${J.uhel} = ${primy}${primy === zl ? '' : ` = ${zl}`}` });
  const v = rozvoj(h);
  if (h.j !== 1n)
    kroky.push(
      v && v.des.length <= 4
        ? { popis: 'Desetinným číslem:', latex: `${zl} = ${texR(h)}` }
        : { popis: 'Desetinným číslem přibližně:', latex: `${zl} \\doteq ${texR(zaokrouhli(h, 4))}` },
    );
  return { kroky, zadaniTex, zaverTex: `${F(f)} ${J.uhel} = ${zl}`, vysl: h, cele: cislo(h) };
}

export interface VolbyG {
  jmena?: Partial<Jmena>;
  jednotka?: Jednotka | null;
  /** na kolik desetinných míst zaokrouhlit délku (výchozí 1) */
  mist?: number;
  /** na co zaokrouhlit úhel (výchozí celé stupně) */
  presnost?: PresnostU;
  /** kroky před výpočtem */
  predtim?: Krok[];
  /** co je v úloze co, místo výchozí věty prvního kroku */
  uvod?: string;
}

/** Krok s hodnotou funkce na kalkulačce: sin 35° ≐ 0,5736. */
function hodnotaVete(f: Fce, s: number): string {
  const p = presnaF(f, s);
  return p ? `${F(f)} ${texU(s)} = ${texR(p)}` : `${F(f)} ${texU(s)} \\doteq ${texR(zaokrF(hodnotaF(f, s), 4))}`;
}

/** Délka strany z úhlu a jedné známé strany (bez kroků). */
export function vypocetStrany(s: number, znam: Role, x: R, hledam: Role, d: number): Hodnota & { f: Fce; krat: boolean } {
  const f = fceStran(znam, hledam);
  const krat = POMER[f][0] === hledam;
  const p = presnaF(f, s);
  const h = hodnotaF(f, s);
  return { f, krat, ...vysledek(p ? (krat ? kratR(x, p) : delR(x, p)) : null, krat ? cislo(x) * h : cislo(x) / h, d) };
}

/** Kontrola délky odhadem: přepona je nejdelší, odvěsny se porovnají podle úhlu 45°. */
function kontrolaStran(s: number, znam: Role, x: R, hledam: Role, y: R, J: Jmena): Krok {
  if (znam === 'prep' || hledam === 'prep') {
    const [odv, prep] = znam === 'prep' ? [y, x] : [x, y];
    const popis = 'Kontrola: přepona musí být delší než odvěsna. To sedí:';
    return porovnejR(odv, prep) < 0 ? { popis, latex: `${texR(prep)} > ${texR(odv)}` } : { popis: 'Kontrola: přepona musí být delší než odvěsna. Rozdíl je tu tak malý, že po zaokrouhlení není vidět.' };
  }
  const [prot, pril] = znam === 'prot' ? [x, y] : [y, x];
  if (s === 45 * STUPEN) return { popis: `Kontrola: úhel ${$(J.uhel)} má 45°, trojúhelník je rovnoramenný a obě odvěsny jsou stejně dlouhé.` };
  const mensi = s < 45 * STUPEN;
  const popis = `Kontrola: úhel ${$(J.uhel)} je ${mensi ? 'menší' : 'větší'} než 45°, a proto je protilehlá odvěsna ${mensi ? 'kratší' : 'delší'} než přilehlá. To sedí:`;
  return porovnejR(prot, pril) !== (mensi ? -1 : 1) ? { popis: popis.replace('To sedí:', 'Rozdíl je tu tak malý, že po zaokrouhlení není vidět.') } : { popis, latex: `${texR(prot)} ${mensi ? '<' : '>'} ${texR(pril)}` };
}

/** Kroky výpočtu strany z úhlu a jedné strany. */
function krokyStrany(s: number, znam: Role, x: R, hledam: Role, J: Jmena, j: Jednotka | null, d: number, uvod?: string): { kroky: Krok[]; v: ReturnType<typeof vypocetStrany>; radek: string } {
  const v = vypocetStrany(s, znam, x, hledam, d);
  const [ci, jm] = POMER[v.f];
  const fu = `${F(v.f)} ${J.uhel}`;
  const fs = `${F(v.f)} ${texU(s)}`;
  const kroky: Krok[] = [
    {
      popis: `${uvod ?? `Vzhledem k úhlu ${$(J.uhel)} znáš ${NAZEV_ROLE[znam][2]} ${$(J[znam])} a hledáš ${NAZEV_ROLE[hledam][2]} ${$(J[hledam])}.`} Tyto dvě strany spojuje ${NAZEV_FCE[v.f]}:`,
      latex: `${fu} = \\frac{${J[ci]}}{${J[jm]}}`,
    },
    v.krat
      ? { popis: `Vyjádři ${$(J[hledam])}. Obě strany rovnice vynásob délkou ${$(J[jm])}:`, latex: `${J[hledam]} = ${J[jm]} \\cdot ${fu}` }
      : { popis: `Neznámá ${$(J[hledam])} je ve jmenovateli. Vynásob rovnici délkou ${$(J[hledam])} a vyděl ji hodnotou ${$(fu)}:`, latex: `${J[hledam]} = \\frac{${J[ci]}}{${fu}}` },
  ];
  const radek = `${J[hledam]} = ${v.krat ? `${texR(x)} \\cdot ${fs}` : `\\frac{${texR(x)}}{${fs}}`} ${v.rovno} ${texL(v.vysl, j)}`;
  const presna = presnaF(v.f, s);
  kroky.push({
    popis: presna
      ? `Dosaď. Hodnotu ${$(hodnotaVete(v.f, s))} si můžeš pamatovat:`
      : `Dosaď a počítej na kalkulačce ve stupních (DEG): ${$(hodnotaVete(v.f, s))}. Hodnotu při výpočtu nezaokrouhluj, zaokrouhli až výsledek ${naMista(d)}:`,
    latex: radek,
  });
  return { kroky, v, radek };
}

/** Strana pravoúhlého trojúhelníku z úhlu a jedné známé strany. */
export function stranaPostup(s: number, znam: Role, x: R, hledam: Role, o: VolbyG = {}): ReseniG {
  const J = { ...jmena(), ...o.jmena };
  const j = o.jednotka ?? null;
  const d = o.mist ?? 1;
  const { kroky, v } = krokyStrany(s, znam, x, hledam, J, j, d, o.uvod);
  kroky.push(kontrolaStran(s, znam, x, hledam, v.vysl, J));
  return {
    kroky: zalomKroky([...(o.predtim ?? []), ...kroky]),
    zadaniTex: `${J.uhel} = ${texU(s)},\\ ${J[znam]} = ${texL(x, j)}`,
    zaverTex: `${J[hledam]} ${v.rovno} ${texL(v.vysl, j)}`,
    vysl: v.vysl,
    cele: v.cele,
  };
}

/** Poměr dvou délek krok za krokem: 3/5 = 0,6 nebo 4/7 ≐ 0,5714. */
function pomerTex(ci: R, jm: R): string {
  const h = delR(ci, jm);
  const v = rozvoj(h);
  return `\\frac{${texR(ci)}}{${texR(jm)}} ${v && v.des.length <= 4 ? `= ${texR(h)}` : `\\doteq ${texR(zaokrouhli(h, 4))}`}`;
}

function krokyUhlu(x: Role, dx: R, y: Role, dy: R, J: Jmena, p: PresnostU, uvod?: string): { kroky: Krok[]; u: VyslUhel; f: Fce; radek: string } {
  const f = fceStran(x, y);
  const [ci, jm] = POMER[f];
  const [dc, dj] = x === ci ? [dx, dy] : [dy, dx];
  const u = uhelZPomeru(f, delR(dc, dj), p);
  const radek = `${J.uhel} ${u.presny ? '=' : '\\doteq'} ${texUhel(u.s, u.presny ? 'stupne' : p)}`;
  return {
    f,
    u,
    radek,
    kroky: [
      {
        popis: `${uvod ?? `Vzhledem k úhlu ${$(J.uhel)} znáš ${NAZEV_ROLE[ci][2]} ${$(J[ci])} a ${NAZEV_ROLE[jm][2]} ${$(J[jm])}.`} Tyto dvě strany spojuje ${NAZEV_FCE[f]}:`,
        latex: `${F(f)} ${J.uhel} = \\frac{${J[ci]}}{${J[jm]}}`,
      },
      { popis: 'Dosaď a vypočítej poměr:', latex: `${F(f)} ${J.uhel} = ${pomerTex(dc, dj)}` },
      {
        popis: u.presny
          ? `Úhel s touto hodnotou si můžeš pamatovat, na kalkulačce ho najdeš tlačítkem ${TLACITKO[f]}:`
          : `Hledáš úhel, který má tuto hodnotu. Na kalkulačce použij tlačítko ${TLACITKO[f]} (často SHIFT nebo 2nd a ${f === 'tg' ? 'tan' : f}) a výsledek zaokrouhli ${NA_U[p]}:`,
        latex: radek,
      },
    ],
  };
}

/** Ostrý úhel ze dvou stran. */
export function uhelPostup(x: Role, dx: R, y: Role, dy: R, o: VolbyG = {}): ReseniG {
  const J = { ...jmena(), ...o.jmena };
  const j = o.jednotka ?? null;
  const p = o.presnost ?? 'stupne';
  const { kroky, u, f, radek } = krokyUhlu(x, dx, y, dy, J, p, o.uvod);
  const [ci, jm] = POMER[f];
  const [dc, dj] = x === ci ? [dx, dy] : [dy, dx];
  if (f === 'tg') {
    const c = porovnejR(dc, dj);
    kroky.push(
      c === 0
        ? { popis: 'Kontrola: obě odvěsny jsou stejně dlouhé, trojúhelník je rovnoramenný. Úhel 45° sedí.' }
        : { popis: `Kontrola: protilehlá odvěsna je ${c < 0 ? 'kratší' : 'delší'} než přilehlá, a proto musí být úhel ${c < 0 ? 'menší' : 'větší'} než 45°. To sedí.` },
    );
  } else if (!u.presny) kroky.push({ popis: `Kontrola: ${NAZEV_FCE[f]} vypočítaného úhlu se od poměru stran smí lišit jen kvůli zaokrouhlení:`, latex: `${F(f)} ${texUhel(u.s, p)} \\doteq ${texR(zaokrF(hodnotaF(f, u.s), 4))}` });
  return {
    kroky: zalomKroky([...(o.predtim ?? []), ...kroky]),
    zadaniTex: `${J[ci]} = ${texL(dc, j)},\\ ${J[jm]} = ${texL(dj, j)}`,
    zaverTex: radek,
    uhel: u.s,
    uhelCele: u.cele,
  };
}

/** Celý pravoúhlý trojúhelník ABC (pravý úhel u C) z jedné strany a úhlu, nebo ze dvou stran. */
export function trojuhelnikPostup(z: { alfa?: number; beta?: number; a?: R; b?: R; c?: R }, o: VolbyG = {}): ReseniG {
  const j = o.jednotka ?? null;
  const d = o.mist ?? 1;
  const p = o.presnost ?? 'stupne';
  const strany = (['a', 'b', 'c'] as const).filter((k) => z[k]);
  const uhly = [z.alfa, z.beta].filter((x) => x !== undefined).length;
  if (!((strany.length === 1 && uhly === 1) || (strany.length === 2 && uhly === 0))) throw new ChybaG('Vyplň právě dva údaje: jednu stranu a jeden ostrý úhel, nebo dvě strany. Ostatní pole nech prázdná.');
  const J: Jmena = { prot: 'a', pril: 'b', prep: 'c', uhel: '\\alpha' };
  const JB: Jmena = { prot: 'b', pril: 'a', prep: 'c', uhel: '\\beta' };
  const role = { a: 'prot', b: 'pril', c: 'prep' } as const;
  const kroky: Krok[] = [];
  const zaver: string[] = [];
  const vse: { a?: R; b?: R; c?: R } = { a: z.a, b: z.b, c: z.c };
  if (uhly) {
    // počítá se přímo ze zadaného úhlu, aby se nesčítaly chyby
    const zAlfy = z.alfa !== undefined;
    const s = (z.alfa ?? z.beta)!;
    const s2 = 90 * STUPEN - s;
    const [JU, dr] = zAlfy ? [J, '\\beta'] : [JB, '\\alpha'];
    kroky.push({ popis: 'Oba ostré úhly mají dohromady 90°. Druhý ostrý úhel:', latex: `${dr} = 90^\\circ - ${texU(s)} = ${texU(s2)}` });
    const k0 = strany[0];
    const R = (k: 'a' | 'b' | 'c'): Role => (k === 'c' ? 'prep' : (k === 'a') === zAlfy ? 'prot' : 'pril');
    for (const k of (['a', 'b', 'c'] as const).filter((q) => q !== k0)) {
      const { kroky: kr, v, radek } = krokyStrany(s, R(k0), z[k0]!, R(k), JU, j, d);
      kroky.push(kr[0], { popis: `Vyjádři ${$(k)}, dosaď a výsledek zaokrouhli ${naMista(d)}:`, latex: radek });
      vse[k] = v.vysl;
      zaver.push(`${k} ${v.rovno} ${texL(v.vysl, j)}`);
    }
    zaver.push(`${dr} = ${texU(s2)}`);
    const [alfa, beta] = zAlfy ? [s, s2] : [s2, s];
    return {
      kroky: zalomKroky(kroky),
      zadaniTex: `${JU.uhel} = ${texU(s)},\\ ${k0} = ${texL(z[k0]!, j)}`,
      zaverTex: zaver.join(',\\ '),
      vse: { a: vse.a!, b: vse.b!, c: vse.c!, alfa, beta },
    };
  }
  const [x, y] = strany;
  const chybi = (['a', 'b', 'c'] as const).find((k) => !z[k])!;
  const c2 = (q: R) => kratR(q, q);
  if (z.c && porovnejR(z.c, (z.a ?? z.b)!) <= 0) throw new ChybaG('Přepona c je nejdelší strana pravoúhlého trojúhelníku. Musí být delší než odvěsna.');
  const ct = chybi === 'c' ? plusR(c2(z.a!), c2(z.b!)) : minusR(c2(z.c!), c2((z.a ?? z.b)!));
  const presne = odmocninaR(ct);
  const v = presne && rovnaR(zaokrouhli(presne, d), presne) ? presne : zaokrouhlenaOdmocnina(ct, d);
  const rovno = presne && rovnaR(v, presne) ? '=' : '\\doteq';
  const znama = z.a ? 'a' : 'b';
  kroky.push({
    popis: `Třetí stranu ${$(chybi)} dopočítej Pythagorovou větou:`,
    latex: `\\begin{aligned} ${chybi}^2 &= ${chybi === 'c' ? 'a^2 + b^2' : `c^2 - ${znama}^2`} \\\\ ${chybi}^2 &= ${chybi === 'c' ? `${texR(z.a!)}^2 + ${texR(z.b!)}^2` : `${texR(z.c!)}^2 - ${texR(z[znama]!)}^2`} = ${texR(ct)} \\\\ ${chybi} &= \\sqrt{${texR(ct)}} ${rovno} ${texR(v)} \\end{aligned}`,
  });
  vse[chybi] = v;
  const ku = krokyUhlu(role[x], z[x]!, role[y], z[y]!, J, p);
  kroky.push(...ku.kroky);
  const pr = ku.u.presny ? 'stupne' : p;
  const beta = 90 * STUPEN - ku.u.s;
  kroky.push({ popis: 'Oba ostré úhly mají dohromady 90°. Druhý ostrý úhel:', latex: `\\beta = 90^\\circ - ${texUhel(ku.u.s, pr)} = ${texUhel(beta, pr)}` });
  return {
    kroky: zalomKroky(kroky),
    zadaniTex: `${x} = ${texL(z[x]!, j)},\\ ${y} = ${texL(z[y]!, j)}`,
    zaverTex: `${chybi} ${rovno} ${texL(v, j)},\\ ${ku.radek},\\ \\beta ${ku.u.presny ? '=' : '\\doteq'} ${texUhel(beta, pr)}`,
    vse: { a: vse.a!, b: vse.b!, c: vse.c!, alfa: ku.u.s, beta },
  };
}

/** Stoupání v procentech a úhel: p % znamená p metrů výšky na 100 m vodorovně. */
export function stoupaniPostup(z: { procenta?: R; uhel?: number }, o: VolbyG = {}): ReseniG {
  if (z.procenta) {
    const p = o.presnost ?? 'desetiny';
    const x = z.procenta;
    const h = delR(x, r(100));
    const u = uhelZPomeru('tg', h, p);
    const radek = `\\alpha ${u.presny ? '=' : '\\doteq'} ${texUhel(u.s, u.presny ? 'stupne' : p)}`;
    return {
      kroky: [
        { popis: `Stoupání ${$(`${texR(x)}\\,\\%`)} znamená: na každých 100 m vodorovně silnice vystoupá o ${textR(x)} m.` },
        { popis: 'Výška je protilehlá odvěsna, vodorovná vzdálenost přilehlá. Obě odvěsny spojuje tangens:', latex: `\\tg \\alpha = \\frac{${texR(x)}}{100} = ${texR(h)}` },
        { popis: u.presny ? 'Tangens rovný jedné má úhel 45°:' : `Úhel najdeš na kalkulačce tlačítkem ${TLACITKO.tg}. Zaokrouhli ho ${NA_U[p]}:`, latex: radek },
      ],
      zadaniTex: `${texR(x)}\\,\\%`,
      zaverTex: radek,
      uhel: u.s,
      uhelCele: u.cele,
    };
  }
  const s = z.uhel!;
  const d = o.mist ?? 1;
  const p = presnaF('tg', s);
  const v = vysledek(p ? kratR(p, r(100)) : null, hodnotaF('tg', s) * 100, d);
  return {
    kroky: [
      { popis: 'Stoupání v procentech říká, o kolik metrů silnice vystoupá na 100 m vodorovně. Výška je protilehlá odvěsna, vodorovná vzdálenost přilehlá:', latex: `\\tg ${texU(s)} = \\frac{v}{100}` },
      { popis: `Vynásob rovnici číslem 100 a výsledek zaokrouhli ${naMista(d)}:`, latex: `v = 100 \\cdot \\tg ${texU(s)} ${v.rovno} ${texR(v.vysl)}` },
      { popis: `Na 100 m vodorovně silnice vystoupá ${v.rovno === '=' ? '' : 'asi '}o ${textR(v.vysl)} m, to je ${$(`${texR(v.vysl)}\\,\\%`)}.` },
    ],
    zadaniTex: `\\alpha = ${texU(s)}`,
    zaverTex: `\\tg ${texU(s)} ${v.rovno} ${texR(v.vysl)}\\ \\%`,
    vysl: v.vysl,
    cele: v.cele,
  };
}

/** Rovnoramenný trojúhelník: výška na základnu ho rozdělí na dva pravoúhlé. */
export function rovnoramennyPostup(z: { zaklad?: R; rameno?: R; uhel?: number; hledam: 'v' | 'r' | 'uhel' }, o: VolbyG = {}): ReseniG {
  const J: Jmena = { prot: 'v', pril: 'x', prep: 'r', uhel: '\\alpha' };
  const j = o.jednotka ?? null;
  const predtim: Krok[] = [];
  const pul = z.zaklad ? delR(z.zaklad, r(2)) : undefined;
  const uvodni = 'Výška $v$ rozdělí rovnoramenný trojúhelník na dva shodné pravoúhlé trojúhelníky. Přeponou je rameno $r$, odvěsnami výška a polovina základny.';
  if (pul) predtim.push({ popis: `${uvodni} Polovina základny $x$:`, latex: `x = z : 2 = ${texR(z.zaklad!)} : 2 = ${texR(pul)}` });
  else predtim.push({ popis: uvodni });
  const spol = { ...o, jmena: J, predtim };
  let res: ReseniG;
  if (z.hledam === 'uhel') {
    if (!pul || !z.rameno) throw new ChybaG('Zadej základnu a rameno.');
    if (porovnejR(z.rameno, pul) <= 0) throw new ChybaG('Rameno musí být delší než polovina základny, jinak trojúhelník nevznikne.');
    res = uhelPostup('pril', pul, 'prep', z.rameno, { ...spol, uvod: 'Vzhledem k úhlu $\\alpha$ u základny znáš přilehlou odvěsnu $x$ (polovinu základny) a přeponu $r$.' });
    return { ...res, zadaniTex: `z = ${texL(z.zaklad!, j)},\\ r = ${texL(z.rameno, j)}` };
  }
  if (z.uhel === undefined || (!pul && !z.rameno)) throw new ChybaG('Zadej úhel u základny a jednu stranu.');
  const hl: Role = z.hledam === 'v' ? 'prot' : 'prep';
  if (pul) res = stranaPostup(z.uhel, 'pril', pul, hl, { ...spol, uvod: `Vzhledem k úhlu $\\alpha$ u základny znáš přilehlou odvěsnu $x$ (polovinu základny) a hledáš ${hl === 'prot' ? 'protilehlou odvěsnu, výšku $v$' : 'přeponu, rameno $r$'}.` });
  else if (hl === 'prep') throw new ChybaG('Rameno už znáš.');
  else res = stranaPostup(z.uhel, 'prep', z.rameno!, 'prot', { ...spol, uvod: 'Vzhledem k úhlu $\\alpha$ u základny znáš přeponu, rameno $r$, a hledáš protilehlou odvěsnu, výšku $v$.' });
  return { ...res, zadaniTex: `${pul ? `z = ${texL(z.zaklad!, j)}` : `r = ${texL(z.rameno!, j)}`},\\ \\alpha = ${texU(z.uhel)}` };
}

/** Obsah trojúhelníku ze stran b, c a úhlu α, který svírají: výška v = b · sin α. */
export function obsahPostup(b: R, c: R, s: number, o: VolbyG = {}): ReseniG {
  const j = o.jednotka ?? null;
  const d = o.mist ?? 1;
  const p = presnaF('sin', s);
  const v = vysledek(p ? delR(kratR(kratR(b, c), p), r(2)) : null, (cislo(b) * cislo(c) * hodnotaF('sin', s)) / 2, d);
  const vyska = vysledek(p ? kratR(b, p) : null, cislo(b) * hodnotaF('sin', s), d + 1);
  const js = j ? jednotka(`${j.id}2`) : null;
  return {
    kroky: [
      { popis: 'Obsah trojúhelníku je strana krát výška na ni děleno dvěma. Výšku $v$ na stranu $c$ zatím neznáš:', latex: 'S = \\frac{c \\cdot v}{2}' },
      { popis: `Výška tvoří se stranou $b$ pravoúhlý trojúhelník: $b$ je přepona a $v$ protilehlá odvěsna k úhlu $\\alpha$:`, latex: `v = b \\cdot \\sin \\alpha = ${texR(b)} \\cdot \\sin ${texU(s)} ${vyska.rovno} ${texR(vyska.vysl)}` },
      { popis: `Dosaď do vzorce pro obsah. Počítej s nezaokrouhlenou výškou a zaokrouhli až výsledek ${naMista(d)}:`, latex: `S = \\frac{${texR(c)} \\cdot ${texR(b)} \\cdot \\sin ${texU(s)}}{2} ${v.rovno} ${texR(v.vysl)}` },
    ],
    zadaniTex: `b = ${texL(b, j)},\\ c = ${texL(c, j)},\\ \\alpha = ${texU(s)}`,
    zaverTex: `S ${v.rovno} ${js ? `${texR(v.vysl)}\\ ${js.tex}` : texR(v.vysl)}`,
    vysl: v.vysl,
    cele: v.cele,
  };
}

/** Hodnota funkce na kalkulačce. */
export function kalkulackaPostup(f: Fce, s: number, d = 2): ReseniG {
  const p = presnaF(f, s);
  const v = vysledek(p, hodnotaF(f, s), d);
  const cele = rozvoj(v.vysl)!;
  // zaokrouhlený výsledek má vždy d míst: 0,60
  const t = v.rovno === '=' ? texR(v.vysl) : d ? `${cele.cela}{,}${cele.des.padEnd(d, '0')}` : cele.cela;
  return {
    kroky: [
      { popis: `Zkontroluj, že kalkulačka počítá ve stupních (na displeji je D nebo DEG). Rychlá zkouška:`, latex: '\\sin 30^\\circ = 0{,}5' },
      { popis: `Zadej ${NAZEV_FCE[f]} úhlu ${textU(s)} (na kalkulačce tlačítko ${f === 'tg' ? 'tan' : f}) a výsledek zaokrouhli ${naMista(d)}:`, latex: `${F(f)} ${texU(s)} ${v.rovno} ${t}` },
    ],
    zadaniTex: `${F(f)} ${texU(s)}`,
    zaverTex: `${F(f)} ${texU(s)} ${v.rovno} ${t}`,
    vysl: v.vysl,
    cele: v.cele,
  };
}

/** Úhel z hodnoty funkce na kalkulačce. */
export function zpetPostup(f: Fce, h: R, p: PresnostU = 'stupne'): ReseniG {
  if (h.c <= 0n) throw new ChybaG('U ostrého úhlu je hodnota funkce kladná.');
  if (f !== 'tg' && porovnejR(h, r(1)) >= 0) throw new ChybaG(`${f === 'sin' ? 'Sinus' : 'Kosinus'} ostrého úhlu je vždy menší než 1, protože odvěsna je kratší než přepona.`);
  const u = uhelZPomeru(f, h, p);
  const radek = `\\alpha ${u.presny ? '=' : '\\doteq'} ${texUhel(u.s, u.presny ? 'stupne' : p)}`;
  return {
    kroky: [
      { popis: `Znáš hodnotu funkce ${NAZEV_FCE[f]} a hledáš úhel. Na kalkulačce použij opačné tlačítko ${TLACITKO[f]} (často SHIFT nebo 2nd a ${f === 'tg' ? 'tan' : f})${u.presny ? '' : ` a výsledek zaokrouhli ${NA_U[p]}`}:`, latex: radek },
      { popis: u.presny ? 'Zkouška:' : 'Zkouška: hodnota zaokrouhleného úhlu se smí lišit jen málo:', latex: hodnotaVete2(f, u, p) },
    ],
    zadaniTex: `${F(f)} \\alpha = ${texR(h)}`,
    zaverTex: radek,
    uhel: u.s,
    uhelCele: u.cele,
  };
}
const hodnotaVete2 = (f: Fce, u: VyslUhel, p: PresnostU) => (u.presny ? hodnotaVete(f, u.s) : `${F(f)} ${texUhel(u.s, p)} \\doteq ${texR(zaokrF(hodnotaF(f, u.s), 4))}`);

// ---------------------------------------------------------------------------
// Obrázek

export type ObrazekG =
  /** pravoúhlý trojúhelník: alfa ve stupních u prvního vrcholu, popisky stran podle role a úhlů */
  | {
      druh: 'troj';
      alfa: number;
      strany: Partial<Record<Role, string>>;
      uhly?: [string, string?];
      /** jména vrcholů: s úhlem, druhý ostrý, pravý */
      vrcholy?: string;
      /** pootočení ve stupních a zrcadlové převrácení */
      otoceni?: number;
      zrcadlo?: boolean;
      /** strany barevně podle role */
      barvy?: boolean;
      /** pozorovatel má oči nad zemí: popisek výšky očí */
      oci?: string;
      /** hloubkový úhel: vodorovná čára u druhého vrcholu a popisek úhlu */
      hloubkovy?: string;
    }
  /** trojúhelník s výškou: úhel alfa u A, rameno b (AC), základna c (AB) */
  | { druh: 'vyska'; alfa: number; b: number; c: number; popisky: { b?: string; a?: string; c?: string; v?: string; uhel?: string } };

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

type UdajeStran = Partial<Record<Role, string>>;

export type ZadaniG =
  /** hodnota funkce ze stran, např. {{ typ: 'hodnota', fce: 'sin', strany: { prot: '3', pril: '4', prep: '5' } }} */
  | { typ: 'hodnota'; fce: Fce; strany: UdajeStran; v?: string; jednotka?: string }
  /** strana z úhlu a strany */
  | { typ: 'strana'; uhel: string; znam: Role; x: string; hledam: Role; v?: string; jmena?: Partial<Jmena>; jednotka?: string; mist?: number; oci?: string; hloubkovy?: boolean }
  /** úhel ze dvou stran */
  | { typ: 'uhel'; strany: UdajeStran; v?: string; jmena?: Partial<Jmena>; jednotka?: string; presnost?: PresnostU }
  /** celý trojúhelník ABC s pravým úhlem u C */
  | { typ: 'trojuhelnik'; a?: string; b?: string; c?: string; alfa?: string; beta?: string; jednotka?: string; mist?: number; presnost?: PresnostU }
  | { typ: 'stoupani'; procenta?: string; uhel?: string; presnost?: PresnostU; mist?: number }
  | { typ: 'rovnoramenny'; zaklad?: string; rameno?: string; uhel?: string; hledam: 'v' | 'r' | 'uhel'; jednotka?: string; mist?: number; presnost?: PresnostU }
  | { typ: 'obsah'; b: string; c: string; uhel: string; jednotka?: string; mist?: number }
  /** hodnota na kalkulačce a úhel z hodnoty */
  | { typ: 'kalkulacka'; fce: Fce; uhel: string; mist?: number }
  | { typ: 'zpet'; fce: Fce; hodnota: string; presnost?: PresnostU };

const jed = (id?: string) => (id ? jednotka(id) : null);
const prazdne = (t?: string) => !t || !t.trim();
/** Popisek neznámé strany do obrázku: z LaTeXu jen jednoduché jméno, jinak otazník. */
const nezn = (t: string) => (/^[a-z]$/.test(t) ? `${t} = ?` : '?');
const stupne = (s: number) => s / STUPEN;

export function resGon(z: ZadaniG): { r: ReseniG; titulek: string[]; obrazek?: ObrazekG } {
  switch (z.typ) {
    case 'hodnota': {
      const J = jmena(z.v);
      const j = jed(z.jednotka);
      const S = Object.fromEntries(ROLE.filter((k) => !prazdne(z.strany[k])).map((k) => [k, delka(z.strany[k]!)])) as Partial<Record<Role, R>>;
      const res = hodnotaPostup(z.fce, S, J, j);
      const alfa = S.prot && S.pril ? Math.atan(cislo(S.prot) / cislo(S.pril)) : S.prot ? Math.asin(cislo(S.prot) / cislo(S.prep!)) : Math.acos(cislo(S.pril!) / cislo(S.prep!));
      return {
        r: res,
        titulek: ['', `${F(z.fce)} ${J.uhel}`, ', když ', res.zadaniTex],
        obrazek: { druh: 'troj', alfa: (alfa * 180) / Math.PI, strany: Object.fromEntries(ROLE.map((k) => [k, S[k] ? `${J[k]} = ${textL(S[k]!, j)}` : J[k]])), uhly: [recky((z.v ?? 'ABC')[0])], vrcholy: z.v ?? 'ABC', barvy: true },
      };
    }
    case 'strana': {
      const s = ostryUhel(z.uhel);
      const x = delka(z.x);
      const J = { ...jmena(z.v), ...z.jmena };
      const j = jed(z.jednotka);
      const res = stranaPostup(s, z.znam, x, z.hledam, { jmena: J, jednotka: j, mist: z.mist });
      return {
        r: res,
        titulek: ['vypočítej ', J[z.hledam], ', když ', res.zadaniTex],
        obrazek: { druh: 'troj', alfa: stupne(s), strany: { [z.znam]: textL(x, j), [z.hledam]: nezn(J[z.hledam]) }, uhly: [textU(s)], vrcholy: z.jmena ? undefined : (z.v ?? 'ABC'), barvy: true, oci: z.oci, hloubkovy: z.hloubkovy ? textU(s) : undefined },
      };
    }
    case 'uhel': {
      const J = { ...jmena(z.v), ...z.jmena };
      const j = jed(z.jednotka);
      const dane = ROLE.filter((k) => !prazdne(z.strany[k]));
      if (dane.length !== 2) throw new ChybaG('Zadej právě dvě strany, třetí nech prázdnou.');
      const [p, q] = dane.map((k) => delka(z.strany[k]!));
      const res = uhelPostup(dane[0], p, dane[1], q, { jmena: J, jednotka: j, presnost: z.presnost });
      const jm = z.jmena?.uhel && z.jmena.uhel !== '\\alpha' ? '?' : recky((z.v ?? 'ABC')[0]);
      return {
        r: res,
        titulek: ['vypočítej ', J.uhel, ', když ', res.zadaniTex],
        obrazek: { druh: 'troj', alfa: stupne(res.uhelCele!), strany: { [dane[0]]: textL(p, j), [dane[1]]: textL(q, j) }, uhly: [jm], vrcholy: z.jmena ? undefined : (z.v ?? 'ABC'), barvy: true },
      };
    }
    case 'trojuhelnik': {
      const j = jed(z.jednotka);
      const o = (t?: string) => (prazdne(t) ? undefined : delka(t!));
      const u = (t?: string) => (prazdne(t) ? undefined : ostryUhel(t!));
      const res = trojuhelnikPostup({ a: o(z.a), b: o(z.b), c: o(z.c), alfa: u(z.alfa), beta: u(z.beta) }, { jednotka: j, mist: z.mist, presnost: z.presnost });
      const pop = (k: 'a' | 'b' | 'c') => (prazdne(z[k]) ? `${k} = ?` : `${k} = ${textL(delka(z[k]!), j)}`);
      return {
        r: res,
        titulek: ['vypočítej všechny strany a úhly, když ', res.zadaniTex],
        obrazek: { druh: 'troj', alfa: stupne(res.vse!.alfa), strany: { prot: pop('a'), pril: pop('b'), prep: pop('c') }, uhly: [prazdne(z.alfa) ? 'α' : textU(res.vse!.alfa), prazdne(z.beta) ? 'β' : textU(res.vse!.beta)], vrcholy: 'ABC', barvy: true },
      };
    }
    case 'stoupani': {
      if (prazdne(z.procenta) === prazdne(z.uhel)) throw new ChybaG('Vyplň buď stoupání v procentech, nebo úhel.');
      const p = prazdne(z.procenta) ? undefined : delka(z.procenta!);
      const s = prazdne(z.uhel) ? undefined : ostryUhel(z.uhel!);
      const res = stoupaniPostup({ procenta: p, uhel: s }, { presnost: z.presnost, mist: z.mist });
      return {
        r: res,
        titulek: p ? ['jaký úhel má stoupání ', res.zadaniTex, '?'] : ['kolik procent je stoupání pod úhlem ', texU(s!), '?'],
        obrazek: { druh: 'troj', alfa: stupne(s ?? res.uhelCele!), strany: { pril: '100 m', prot: p ? `${textR(p)} m` : 'v = ?' }, uhly: [p ? 'α' : textU(s!)], barvy: true },
      };
    }
    case 'rovnoramenny': {
      const j = jed(z.jednotka);
      const zk = prazdne(z.zaklad) ? undefined : delka(z.zaklad!);
      const ra = prazdne(z.rameno) ? undefined : delka(z.rameno!);
      const s = prazdne(z.uhel) ? undefined : ostryUhel(z.uhel!);
      const res = rovnoramennyPostup({ zaklad: zk, rameno: ra, uhel: s, hledam: z.hledam }, { jednotka: j, mist: z.mist, presnost: z.presnost });
      const al = stupne(s ?? res.uhelCele!);
      const b = ra ? cislo(ra) : cislo(zk!) / 2 / Math.cos((al * Math.PI) / 180);
      const cc = zk ? cislo(zk) : 2 * b * Math.cos((al * Math.PI) / 180);
      const rp = ra ? textL(ra, j) : z.hledam === 'r' ? 'r = ?' : 'r';
      return {
        r: res,
        titulek: ['rovnoramenný trojúhelník, ', res.zadaniTex],
        obrazek: { druh: 'vyska', alfa: al, b, c: cc, popisky: { b: rp, a: rp, c: zk ? textL(zk, j) : 'z', v: z.hledam === 'v' ? 'v = ?' : 'v', uhel: s ? textU(s) : 'α' } },
      };
    }
    case 'obsah': {
      const j = jed(z.jednotka);
      const [b, c, s] = [delka(z.b), delka(z.c), ostryUhel(z.uhel)];
      const res = obsahPostup(b, c, s, { jednotka: j, mist: z.mist });
      return { r: res, titulek: ['obsah trojúhelníku, když ', res.zadaniTex], obrazek: { druh: 'vyska', alfa: stupne(s), b: cislo(b), c: cislo(c), popisky: { b: textL(b, j), c: textL(c, j), v: 'v', uhel: textU(s) } } };
    }
    case 'kalkulacka': {
      const res = kalkulackaPostup(z.fce, ostryUhel(z.uhel), z.mist);
      return { r: res, titulek: ['', res.zadaniTex, ' na kalkulačce'] };
    }
    case 'zpet': {
      const res = zpetPostup(z.fce, delka(z.hodnota), z.presnost);
      return { r: res, titulek: ['úhel, když ', res.zadaniTex] };
    }
  }
}
