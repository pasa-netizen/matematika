// Množiny bodů dané vlastnosti a Thaletova kružnice (téma 2.34): základní množiny (kružnice, osa
// úsečky, dvojice rovnoběžek, osa pásu, osy úhlů různoběžek, Thaletova kružnice), body se dvěma
// vlastnostmi (průnik dvou množin, 0 až 4 řešení), pravoúhlý trojúhelník z přepony, úhly v Thaletově
// kružnici.
//
// Stejně jako v konstrukce.ts se vše opravdu sestrojí v souřadnicích a počet řešení je počet
// průsečíků. Zdůvodnění počtu porovnává přesné délky (R), testy hlídají, že se obojí shoduje.
//
// Definice a věty ověřeny z více zdrojů, které se shodují:
//   - Fraus, Přehled učiva Matematika 8 (2024, skolasnadhledem.cz): „Množinou všech bodů, které mají
//     od bodu S vzdálenost r, je kružnice k (S; r)“; „… stejnou vzdálenost od dvou navzájem různých
//     bodů A, B, je osa úsečky AB“; „… od dvou navzájem různých rovnoběžek p, q, je osa pásu“;
//     „… od dvou různoběžek p, q, jsou navzájem kolmé osy úhlů sevřených přímkami p, q“; „Množinou
//     všech bodů, z nichž je úsečku AB „vidět“ pod pravým úhlem, je kružnice sestrojená nad průměrem
//     AB (tzv. Thaletova kružnice), vyjma bodů A, B“;
//   - Základy planimetrie (MFF UK, karlin.mff.cuni.cz/~morava), kap. 7: množina bodů dané vlastnosti
//     (každý její bod vlastnost má a každý bod s vlastností do ní patří), body ve vzdálenosti d od
//     přímky p tvoří dvojici rovnoběžek, uvnitř Thaletovy kružnice je úhel AXB větší a vně menší než 90°;
//   - J. Robová, Kružnice a její části jako MBDV (KDM MFF UK, 2025): Thaletova kružnice nad průměrem AB
//     „s výjimkou bodů A, B“;
//   - Česká televize, Pythagoras a Thalés: střed kružnice je střed úsečky AB, těžnice k přeponě měří
//     polovinu přepony; cs.wikipedia, Thaletova věta: „Všechny obvodové úhly sestrojené nad průměrem
//     kružnice jsou pravé“ i obrácená věta;
//   - KMA PF JU, sbírka konstrukčních úloh: zápis se středem S přepony a Thaletovou kružnicí k(S; |AS|).

import { STUPEN, texU } from './uhly.ts';
import { minusR, porovnejR, r, texR, textR, type R } from './mocniny-deseti.ts';
import { ChybaS, delka, vnitrni } from './shodnost.ts';
import {
  jmenaVariant,
  krat,
  minus,
  naReseni,
  num,
  obrazekKonstrukce,
  otoc,
  plus,
  prunikKK,
  prunikKP,
  prunikPP,
  tD,
  textPocet,
  uhelStupne,
  vzdal,
  zapisText,
  zaokr,
  zBod,
  zKruz,
  zUhel,
  zUsecka,
  type Bod,
  type KrokK,
  type ObrazekKon,
  type PrvekK,
  type VysledekK,
} from './konstrukce.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export { ChybaS };

const pul = (x: R) => r(x.c, x.j * 2n);
const EPS = 1e-7;
const A: Bod = [0, 0];

const osaText = 'o;\\ o \\text{ je osa úsečky } AB';
const stredKrok = (S: Bod, jm = 'AB'): KrokK => ({
  zapis: `S;\\ S \\text{ je střed } ${jm}`,
  popis: `Najdi střed $S$ úsečky $${jm}$ (osou úsečky, nebo měřením).`,
  prvky: [{ t: 'bod', p: S, jm: 'S', smer: [0, -1] }],
});
const useckaKrok = (c: R, j: string, V = ['A', 'B']): KrokK => {
  const B: Bod = [num(c), 0];
  return {
    zapis: zUsecka(V.join(''), c, j),
    popis: `Narýsuj úsečku $${V.join('')}$ dlouhou $${tD(c, j)}$.`,
    prvky: [{ t: 'usecka', a: A, b: B }, { t: 'bod', p: A, jm: V[0], smer: [-1, -0.5] }, { t: 'bod', p: B, jm: V[1], smer: [1, -0.5] }],
  };
};

// ---------------------------------------------------------------------------
// Základní množiny bodů

export type DruhM = 'kruznice' | 'osaUsecky' | 'rovnobezky' | 'osaPasu' | 'osyUhlu' | 'thalet';
export const DRUHY_M: DruhM[] = ['kruznice', 'osaUsecky', 'rovnobezky', 'osaPasu', 'osyUhlu', 'thalet'];

/** Vlastnost bodů a množina, kterou tvoří (texty do voleb a tabulky). */
export const POPIS_M: Record<DruhM, { vlastnost: string; mnozina: string }> = {
  kruznice: { vlastnost: 'mají od bodu S danou vzdálenost', mnozina: 'kružnice se středem S' },
  osaUsecky: { vlastnost: 'jsou stejně daleko od bodů A a B', mnozina: 'osa úsečky AB' },
  rovnobezky: { vlastnost: 'mají od přímky p danou vzdálenost', mnozina: 'dvě rovnoběžky s přímkou p' },
  osaPasu: { vlastnost: 'jsou stejně daleko od dvou rovnoběžek p a q', mnozina: 'osa pásu mezi p a q' },
  osyUhlu: { vlastnost: 'jsou stejně daleko od dvou různoběžek p a q', mnozina: 'dvě kolmé osy úhlů' },
  thalet: { vlastnost: 'je z nich úsečka AB vidět pod pravým úhlem', mnozina: 'Thaletova kružnice bez bodů A a B' },
};

const zakl = (nazev: string, zadaniTex: string, rozbor: string, kroky: KrokK[], diskuse: string, kontrola?: string): VysledekK => ({ nazev, zadaniTex, rozbor: [rozbor], kroky, utvary: [], vrcholy: [], pocet: 1, diskuse, kontrola });
const body = (B: Bod[], jm: (i: number) => string, smer: (p: Bod) => Bod): PrvekK[] => B.map((p, i) => ({ t: 'bod', p, jm: jm(i), smer: smer(p) }));
const X_ = (i: number) => `X${'₁₂₃₄₅₆'[i]}`;
const Xt = (n: number) => (n > 3 ? `X_1, \\dots, X_${n}` : jmenaVariant('X', n).join(', '));

export function mnozinaKruznice(vzd: string, j = 'cm'): VysledekK {
  const d = delka(vzd, 'Vzdálenost');
  const D = num(d);
  const P = [25, 100, 165, 235, 310].map((f) => krat(otoc([1, 0], f), D));
  return zakl(
    'body s danou vzdáleností od bodu S',
    `|XS| = ${tD(d, j)}`,
    `Hledáš všechny body $X$, které mají od bodu $S$ vzdálenost $${tD(d, j)}$. Nejdřív jich najdi několik.`,
    [
      { zapis: 'S', popis: 'Vyznač bod $S$.', prvky: [{ t: 'bod', p: A, jm: 'S', smer: [-1, -0.8] }] },
      { zapis: `${Xt(5)};\\ |X_1S| = \\dots = |X_5S| = ${tD(d, j)}`, popis: `Pravítkem nanes z bodu $S$ v různých směrech vzdálenost $${tD(d, j)}$.`, prvky: [...P.map((p): PrvekK => ({ t: 'usecka', a: A, b: p, pomocna: true })), ...body(P, X_, (p) => p)] },
      { zapis: zKruz('k', 'S', d, j), popis: 'Takových bodů je nekonečně mnoho. Všechny leží na kružnici se středem $S$, kružítkem je narýsuješ najednou.', prvky: [{ t: 'kruznice', s: A, r: D, jm: 'k', mnozina: true }] },
    ],
    `Každý bod kružnice má od středu vzdálenost $${tD(d, j)}$. Body uvnitř jsou blíž, body vně dál. Na kružnici tedy leží všechny hledané body a žádné jiné.`,
  );
}

export function mnozinaOsaUsecky(delkaU: string, j = 'cm'): VysledekK {
  const c = delka(delkaU, 'Úsečka AB');
  const C = num(c);
  const B: Bod = [C, 0];
  const krok = C >= 20 ? 10 : C >= 4 ? 1 : 0.5;
  const mk = (k: number): R => {
    const n = Math.floor(C / 2 / krok) + k;
    return krok === 0.5 ? r(n, 2) : r(n * krok);
  };
  const [r1, r2] = [mk(1), mk(2)];
  const [P1, P2] = [r1, r2].map((x) => prunikKK(A, num(x), B, num(x)));
  const h = P2[0][1] * 1.2;
  const dvojice = (x: R, P: Bod[], i: number): KrokK => ({
    zapis: `X_${i}, X_${i + 1};\\ |X_${i}A| = |X_${i}B| = |X_${i + 1}A| = |X_${i + 1}B| = ${tD(x, j)}`,
    popis: `Udělej z bodů $A$ a $B$ oblouky se stejným poloměrem, ${i === 1 ? 'třeba' : 'teď'} $${tD(x, j)}$. Protnou se v bodech $X_${i}$ a $X_${i + 1}$.`,
    prvky: [{ t: 'kruznice', s: A, r: num(x), kolem: P }, { t: 'kruznice', s: B, r: num(x), kolem: P }, { t: 'bod', p: P[0], jm: X_(i - 1), smer: [1, 0.2] }, { t: 'bod', p: P[1], jm: X_(i), smer: [1, -0.2] }],
  });
  return zakl(
    'body stejně vzdálené od bodů A a B',
    `|AB| = ${tD(c, j)},\\ |XA| = |XB|`,
    'Hledáš všechny body $X$, které jsou od $A$ stejně daleko jako od $B$. Několik jich najdeš dvojicemi kružnic se stejným poloměrem.',
    [useckaKrok(c, j), dvojice(r1, P1, 1), dvojice(r2, P2, 3), { zapis: osaText, popis: 'Všechny nalezené body leží na jedné přímce. Je to osa úsečky $AB$: prochází jejím středem a je k ní kolmá.', prvky: [{ t: 'primka', a: [C / 2, h], b: [C / 2, -h], jm: 'o', mnozina: true }] }],
    'Každý bod osy je od $A$ i od $B$ stejně daleko. Body mimo osu jsou blíž k tomu bodu, na jehož straně osy leží.',
  );
}

export function mnozinaRovnobezky(vzd: string, j = 'cm'): VysledekK {
  const d = delka(vzd, 'Vzdálenost');
  const D = num(d);
  const L = 2.2 * D;
  const xs = [-0.55 * L, 0, 0.55 * L];
  const P: Bod[] = [...xs.map((x): Bod => [x, D]), ...xs.map((x): Bod => [x, -D])];
  return zakl(
    'body s danou vzdáleností od přímky p',
    `|X, p| = ${tD(d, j)}`,
    `Vzdálenost bodu od přímky se měří na kolmici. Hledáš všechny body $X$, které jsou od přímky $p$ daleko $${tD(d, j)}$.`,
    [
      { zapis: 'p', popis: 'Narýsuj přímku $p$.', prvky: [{ t: 'primka', a: [-L, 0], b: [L, 0], jm: 'p' }] },
      { zapis: `${Xt(6)};\\ |X_1, p| = \\dots = |X_6, p| = ${tD(d, j)}`, popis: `Na několika kolmicích nanes od přímky $p$ na obě strany vzdálenost $${tD(d, j)}$.`, prvky: [...xs.map((x): PrvekK => ({ t: 'usecka', a: [x, -D], b: [x, D], pomocna: true })), { t: 'uhel', v: [0, 0], p: [L, 0], q: [0, D] }, ...body(P, X_, (p) => [0.5, p[1]])] },
      { zapis: `q, r;\\ q \\parallel p,\\ r \\parallel p,\\ |q, p| = |r, p| = ${tD(d, j)}`, popis: 'Hledané body leží na dvou rovnoběžkách s přímkou $p$, na každé straně je jedna.', prvky: [{ t: 'primka', a: [-L, D], b: [L, D], jm: 'q', mnozina: true }, { t: 'primka', a: [-L, -D], b: [L, -D], jm: 'r', mnozina: true }] },
    ],
    'Body mezi rovnoběžkami jsou k přímce $p$ blíž, body za nimi dál. Nezapomeň na druhou rovnoběžku. Jen jedna by stačila, kdyby zadání mluvilo o jedné polorovině.',
  );
}

export function mnozinaOsaPasu(sirka: string, j = 'cm'): VysledekK {
  const w = delka(sirka, 'Vzdálenost rovnoběžek');
  const W = num(w);
  const L = 1.5 * W;
  const S: Bod = [0, W / 2];
  return zakl(
    'body stejně vzdálené od rovnoběžek p a q',
    `p \\parallel q,\\ |p, q| = ${tD(w, j)}`,
    'Rovnoběžky ohraničují pás. Bod, který je od obou stejně daleko, musí ležet v polovině jeho šířky.',
    [
      { zapis: `p, q;\\ p \\parallel q,\\ |p, q| = ${tD(w, j)}`, popis: `Narýsuj rovnoběžky $p$ a $q$ ve vzdálenosti $${tD(w, j)}$.`, prvky: [{ t: 'primka', a: [-L, 0], b: [L, 0], jm: 'p' }, { t: 'primka', a: [-L, W], b: [L, W], jm: 'q' }] },
      { zapis: 'MN;\\ M \\in p,\\ N \\in q,\\ MN \\perp p', popis: 'Narýsuj kolmici k oběma přímkám. Protne je v bodech $M$ a $N$.', prvky: [{ t: 'usecka', a: [0, 0], b: [0, W], pomocna: true }, { t: 'uhel', v: [0, 0], p: [L, 0], q: [0, W] }, { t: 'bod', p: [0, 0], jm: 'M', smer: [0, -1] }, { t: 'bod', p: [0, W], jm: 'N', smer: [0, 1] }] },
      { zapis: 'S;\\ S \\text{ je střed } MN', popis: `Střed $S$ úsečky $MN$ má od obou přímek vzdálenost $${tD(pul(w), j)}$.`, prvky: [{ t: 'bod', p: S, jm: 'S', smer: [-1, 0.8] }] },
      { zapis: 'o;\\ o \\parallel p,\\ S \\in o', popis: 'Bodem $S$ veď rovnoběžku $o$. Je to osa pásu.', prvky: [{ t: 'primka', a: [-L, W / 2], b: [L, W / 2], jm: 'o', mnozina: true }] },
    ],
    `Každý bod osy pásu má od obou rovnoběžek vzdálenost $${texR(w)} : 2 = ${texR(pul(w))}$, tedy $${tD(pul(w), j)}$. Mimo osu je jedna z přímek vždy blíž.`,
  );
}

export function mnozinaOsyUhlu(uhel: string): VysledekK {
  const s = vnitrni(uhel, 'sevřený přímkami');
  const om = s / STUPEN;
  const L = 5;
  const sm = (f: number, d = L) => krat(otoc([1, 0], f), d);
  const p = (f: number, jm: string, mnozina = false): PrvekK => ({ t: 'primka', a: sm(f + 180), b: sm(f), jm, mnozina });
  return zakl(
    'body stejně vzdálené od různoběžek p a q',
    `|\\sphericalangle pq| = ${texU(s)}`,
    'Různoběžky svírají dvě dvojice shodných úhlů. Body stejně daleko od obou ramen úhlu leží na jeho ose.',
    [
      { zapis: 'P;\\ P \\in p \\cap q', popis: 'Narýsuj různoběžky $p$ a $q$. Jejich průsečík označ $P$.', prvky: [p(0, 'p'), p(om, 'q'), { t: 'bod', p: A, jm: 'P', smer: [0, -1] }] },
      { zapis: 'o_1;\\ o_1 \\text{ je osa jednoho úhlu přímek } p, q', popis: 'Sestroj osu jednoho z úhlů. Platí i pro úhel vrcholový, proto je to celá přímka.', prvky: [p(om / 2, 'o₁', true)] },
      { zapis: 'o_2;\\ o_2 \\text{ je osa vedlejšího úhlu}', popis: 'Sestroj také osu vedlejšího úhlu.', prvky: [p(om / 2 + 90, 'o₂', true), { t: 'uhel', v: A, p: sm(om / 2), q: sm(om / 2 + 90) }] },
    ],
    `Vedlejší úhly mají dohromady $180^\\circ$, jejich poloviny dohromady $180^\\circ : 2 = 90^\\circ$. Obě osy jsou proto na sebe kolmé.${s === 90 * STUPEN ? '' : ' Když hledáš body jen uvnitř jednoho úhlu, stačí jedna osa.'}`,
  );
}

export function mnozinaThalet(delkaU: string, j = 'cm'): VysledekK {
  const c = delka(delkaU, 'Úsečka AB');
  const C = num(c);
  const B: Bod = [C, 0];
  const S: Bod = [C / 2, 0];
  const na = (f: number) => plus(S, krat(otoc([1, 0], f), C / 2));
  const [P, Q] = [na(115), na(305)];
  return zakl(
    'body, ze kterých je úsečka AB vidět pod pravým úhlem',
    `|AB| = ${tD(c, j)},\\ |\\sphericalangle AXB| = 90^\\circ`,
    'Thaletova věta: když $AB$ je průměr kružnice a $X$ její další bod, je úhel $AXB$ pravý. Platí to i obráceně.',
    [
      useckaKrok(c, j),
      stredKrok(S),
      { zapis: zKruz('k', 'S', pul(c), j), popis: `Narýsuj kružnici se středem $S$, která prochází body $A$ a $B$. Její poloměr je polovina úsečky: $${texR(c)} : 2 = ${texR(pul(c))}$.`, prvky: [{ t: 'kruznice', s: S, r: C / 2, jm: 'k', mnozina: true }] },
      { zapis: 'X_1, X_2;\\ X_1, X_2 \\in k', popis: 'Zvol na kružnici libovolné body a spoj je s $A$ a $B$. Úhel u bodu $X_1$ i u bodu $X_2$ je pravý.', prvky: [...[P, Q].flatMap((x): PrvekK[] => [{ t: 'usecka', a: A, b: x, pomocna: true }, { t: 'usecka', a: B, b: x, pomocna: true }, { t: 'uhel', v: x, p: A, q: B }]), { t: 'bod', p: P, jm: 'X₁', smer: minus(P, S) }, { t: 'bod', p: Q, jm: 'X₂', smer: minus(Q, S) }] },
      { zapis: 'X \\in k,\\ X \\neq A,\\ X \\neq B', popis: 'Body $A$ a $B$ do množiny nepatří. Kdyby bod $X$ ležel v bodě $A$ nebo $B$, žádný úhel $AXB$ by nevznikl. V obrázku jsou proto jako prázdné kroužky.', prvky: [{ t: 'bod', p: A, jm: '', prazdny: true }, { t: 'bod', p: B, jm: '', prazdny: true }] },
    ],
    'Z bodů uvnitř kružnice je úsečka $AB$ vidět pod větším úhlem než $90^\\circ$, z bodů vně pod menším.',
    'Změř úhloměrem úhly u bodů $X_1$ a $X_2$: oba mají mít 90°.',
  );
}

// ---------------------------------------------------------------------------
// Body se dvěma vlastnostmi: průnik dvou množin

export type Podminka =
  /** |XA| = d nebo |XB| = d */
  | { od: 'A' | 'B'; d: string }
  /** |XA| = |XB| */
  | { stejne: true }
  /** vzdálenost bodu X od přímky AB */
  | { primka: string }
  /** |∢AXB| = 90° */
  | { pravy: true };

interface Mn {
  typ: 'K' | 'o' | 'r' | 'T';
  tex: string;
  slovy: string;
  kr?: { s: Bod; r: number };
  pr?: { z: Bod; u: Bod }[];
  d?: R;
  jm: string[];
  kroky: KrokK[];
}

/** Společné body dvou množin (bez bodů A, B u Thaletovy kružnice), shora dolů a zleva doprava. */
function spolecneBody(m: Mn, n: Mn, B: Bod): Bod[] {
  const P: Bod[] = [];
  if (m.kr && n.kr) P.push(...prunikKK(m.kr.s, m.kr.r, n.kr.s, n.kr.r));
  else if (m.kr || n.kr) {
    const [k, l] = m.kr ? [m.kr, n.pr!] : [n.kr!, m.pr!];
    for (const q of l) P.push(...prunikKP(k.s, k.r, q.z, q.u).map((x) => x.p));
  } else for (const a of m.pr!) for (const b of n.pr!) {
    const x = prunikPP(a.z, a.u, b.z, b.u);
    if (x) P.push(x.p);
  }
  const bez = m.typ === 'T' || n.typ === 'T' ? P.filter((p) => vzdal(p, A) > EPS * B[0] && vzdal(p, B) > EPS * B[0]) : P;
  return bez.sort((x, y) => (Math.abs(x[1] - y[1]) > EPS ? y[1] - x[1] : x[0] - y[0]));
}

const POCTY = ['ani jeden bod', 'jeden bod', 'dva body', 'tři body', 'čtyři body'];
/** „žádný bod“, „1 bod“, „2 body“, „4 body“ */
export const textBodu = (n: number) => (n === 0 ? 'žádný bod' : n === 1 ? '1 bod' : `${n} body`);

/** Proč mají množiny právě tolik společných bodů: porovnání přesných délek. Vrací i počet. */
function proc(m: Mn, n: Mn, c: R): { pocet: number; text: string } {
  const p = pul(c);
  const zn = (x: R, y: R) => `$${texR(x)} ${['<', '=', '>'][porovnejR(x, y) + 1]} ${texR(y)}$`;
  const [a, b] = [m, n].sort((x, y) => 'KTro'.indexOf(x.typ) - 'KTro'.indexOf(y.typ));
  const k = `${a.typ}${b.typ}`;
  if (k === 'KK') {
    const [r1, r2] = [a.d!, b.d!];
    const s = r(r1.c * r2.j + r2.c * r1.j, r1.j * r2.j);
    const [v, w] = porovnejR(r1, r2) >= 0 ? [r1, r2] : [r2, r1];
    const roz = minusR(v, w);
    const soucet = `$${texR(r1)} + ${texR(r2)} ${['<', '=', '>'][porovnejR(s, c) + 1]} ${texR(c)}$`;
    const rozdil = `$${texR(v)} - ${texR(w)} ${['<', '=', '>'][porovnejR(roz, c) + 1]} ${texR(c)}$`;
    if (porovnejR(s, c) < 0) return { pocet: 0, text: `Poloměry jsou dohromady kratší než úsečka $AB$ (${soucet}). Kružnice na sebe nedosáhnou.` };
    if (porovnejR(s, c) === 0) return { pocet: 1, text: `Poloměry jsou dohromady stejně dlouhé jako úsečka $AB$ (${soucet}). Kružnice se jen dotknou v jednom bodě úsečky.` };
    if (porovnejR(roz, c) > 0) return { pocet: 0, text: `Rozdíl poloměrů je větší než délka $AB$ (${rozdil}). Menší kružnice leží celá uvnitř větší.` };
    if (porovnejR(roz, c) === 0) return { pocet: 1, text: `Rozdíl poloměrů se rovná délce $AB$ (${rozdil}). Kružnice se zevnitř dotknou v jednom bodě.` };
    return { pocet: 2, text: `Poloměry jsou dohromady delší než úsečka $AB$ (${soucet}) a jejich rozdíl je kratší (${rozdil}). Kružnice se protnou ve dvou bodech.` };
  }
  if (k === 'Ko') {
    const x = porovnejR(a.d!, p);
    return { pocet: x + 1, text: `Osa je od středu kružnice vzdálená polovinu úsečky, tedy $${texR(c)} : 2 = ${texR(p)}$. Poloměr je ${zn(a.d!, p)}, ${x > 0 ? 'osa kružnici protne ve dvou bodech' : x === 0 ? 'osa se kružnice jen dotkne' : 'osa kružnici mine'}.` };
  }
  if (k === 'Kr') {
    const x = porovnejR(a.d!, b.d!);
    return { pocet: x > 0 ? 4 : x === 0 ? 2 : 0, text: `Obě rovnoběžky jsou od středu kružnice stejně daleko. Poloměr je ${zn(a.d!, b.d!)}, ${x > 0 ? 'každá rovnoběžka protne kružnici ve dvou bodech' : x === 0 ? 'každá rovnoběžka se kružnice dotkne v jednom bodě' : 'žádná rovnoběžka na kružnici nedosáhne'}.` };
  }
  if (k === 'KT') {
    const x = porovnejR(a.d!, c);
    return { pocet: x < 0 ? 2 : 0, text: x < 0 ? `Vzdálenost je odvěsna pravoúhlého trojúhelníku s přeponou $AB$. Je kratší než přepona (${zn(a.d!, c)}), kružnice se protnou ve dvou bodech.` : x === 0 ? `Kružnice se dotknou v krajním bodě úsečky, protože ${zn(a.d!, c)}. Ten ale do Thaletovy kružnice nepatří.` : `Vzdálenost by byla odvěsna pravoúhlého trojúhelníku s přeponou $AB$. Odvěsna ale nemůže být delší než přepona (${zn(a.d!, c)}).` };
  }
  if (k === 'Tr') {
    const x = porovnejR(b.d!, p);
    return { pocet: x < 0 ? 4 : x === 0 ? 2 : 0, text: `Poloměr Thaletovy kružnice je $${texR(c)} : 2 = ${texR(p)}$. Vzdálenost rovnoběžek od středu je ${zn(b.d!, p)}, ${x < 0 ? 'každá rovnoběžka protne kružnici ve dvou bodech' : x === 0 ? 'každá rovnoběžka se kružnice dotkne v jednom bodě' : 'rovnoběžky na kružnici nedosáhnou'}.` };
  }
  if (k === 'To') return { pocet: 2, text: 'Osa úsečky prochází středem $S$ Thaletovy kružnice, protne ji tedy ve dvou bodech. Trojúhelníky $AX_1B$ a $AX_2B$ jsou pravoúhlé a rovnoramenné.' };
  return { pocet: 2, text: 'Osa úsečky je kolmá k $AB$, protne proto každou z rovnoběžek v jednom bodě.' };
}

function mnozina(x: Podminka, i: number, c: R, j: string, jmK: string): Mn {
  const C = num(c);
  if ('od' in x) {
    const d = delka(x.d, `Vzdálenost od bodu ${x.od}`);
    const s: Bod = x.od === 'A' ? A : [C, 0];
    return { typ: 'K', d, tex: `|X${x.od}| = ${tD(d, j)}`, slovy: `Body, které mají od $${x.od}$ vzdálenost $${tD(d, j)}$, leží na kružnici $${jmK}(${x.od};\\ ${tD(d, j)})$.`, kr: { s, r: num(d) }, jm: [jmK], kroky: [{ zapis: zKruz(jmK, x.od, d, j), popis: `Narýsuj kružnici $${jmK}$ se středem $${x.od}$ a poloměrem $${tD(d, j)}$. Na ní leží všechny body s ${i ? 'druhou' : 'první'} vlastností.`, prvky: [{ t: 'kruznice', s, r: num(d), jm: jmK }] }] };
  }
  if ('stejne' in x) return { typ: 'o', tex: '|XA| = |XB|', slovy: 'Body stejně vzdálené od $A$ a $B$ leží na ose $o$ úsečky $AB$.', pr: [{ z: [C / 2, 0], u: [0, 1] }], jm: ['o'], kroky: [{ zapis: osaText, popis: 'Sestroj osu úsečky $AB$. Leží na ní všechny body, které jsou od $A$ a $B$ stejně daleko.', prvky: [] }] };
  if ('primka' in x) {
    const d = delka(x.primka, 'Vzdálenost od přímky AB');
    const D = num(d);
    return { typ: 'r', d, tex: `|X, AB| = ${tD(d, j)}`, slovy: `Body, které mají od přímky $AB$ vzdálenost $${tD(d, j)}$, leží na dvou rovnoběžkách $p$ a $q$.`, pr: [{ z: [0, D], u: [1, 0] }, { z: [0, -D], u: [1, 0] }], jm: ['p', 'q'], kroky: [{ zapis: `p, q;\\ p \\parallel AB,\\ q \\parallel AB,\\ |p, AB| = |q, AB| = ${tD(d, j)}`, popis: `Narýsuj obě rovnoběžky s přímkou $AB$ ve vzdálenosti $${tD(d, j)}$, jednu nad ní a druhou pod ní.`, prvky: [] }] };
  }
  const S: Bod = [C / 2, 0];
  return { typ: 'T', tex: '|\\sphericalangle AXB| = 90^\\circ', slovy: `Body, ze kterých je úsečka $AB$ vidět pod pravým úhlem, leží na Thaletově kružnici $${jmK}$ s průměrem $AB$.`, kr: { s: S, r: C / 2 }, jm: [jmK], kroky: [stredKrok(S), { zapis: zKruz(jmK, 'S', pul(c), j), popis: `Narýsuj Thaletovu kružnici $${jmK}$ nad průměrem $AB$. Její poloměr je polovina úsečky, $${texR(c)} : 2 = ${texR(pul(c))}$.`, prvky: [{ t: 'kruznice', s: S, r: C / 2, jm: jmK }] }] };
}

/** Body X, které mají vzhledem k úsečce AB dvě vlastnosti najednou. */
export function spolecne(delkaAB: string, podminky: [Podminka, Podminka], j = 'cm'): VysledekK & { X: Bod[] } {
  const c = delka(delkaAB, 'Úsečka AB');
  const C = num(c);
  const B: Bod = [C, 0];
  const kruh = (x: Podminka) => 'od' in x || 'pravy' in x;
  const [x, y] = podminky;
  const m = mnozina(x, 0, c, j, 'k');
  const n = mnozina(y, 1, c, j, kruh(x) ? 'l' : 'k');
  if (m.typ === n.typ && (m.typ !== 'K' || (x as { od: string }).od === (y as { od: string }).od)) throw new ChybaS('Zvol dvě různé vlastnosti. U vzdáleností jednu od bodu A a druhou od bodu B.');
  const X = spolecneBody(m, n, B);
  const duvod = proc(m, n, c);
  if (duvod.pocet !== X.length) throw new Error(`spolecne: ${duvod.pocet} ≠ ${X.length}`);
  const kroky = [useckaKrok(c, j), ...m.kroky, ...n.kroky];
  // rozsah přímek podle toho, kam sahají kružnice a body
  const kr = [m.kr, n.kr].filter((k) => !!k);
  const xs = [0, C, ...X.map((p) => p[0]), ...kr.flatMap((k) => [k.s[0] - k.r, k.s[0] + k.r])];
  const hm = Math.max(0.5 * C, ...X.map((p) => Math.abs(p[1])), ...kr.map((k) => k.r), ...[m, n].map((z) => (z.typ === 'r' ? num(z.d!) : 0)));
  for (const k of kroky) {
    if (k.zapis === osaText) k.prvky = [{ t: 'primka', a: [C / 2, -1.12 * hm], b: [C / 2, 1.12 * hm], jm: 'o', osa: true }];
    if (k.zapis.startsWith('p, q;')) {
      const D = num((m.typ === 'r' ? m : n).d!);
      const [l, p] = [Math.min(...xs) - 0.08 * C, Math.max(...xs) + 0.08 * C];
      k.prvky = [{ t: 'primka', a: [l, D], b: [p, D], jm: 'p' }, { t: 'primka', a: [l, -D], b: [p, -D], jm: 'q' }];
    }
  }
  if (X.length) {
    const J = Xt(X.length);
    const leva = (z: Mn) => (z.jm.length > 1 ? `(${z.jm.join(' \\cup ')})` : z.jm[0]);
    kroky.push({
      zapis: `${J};\\ ${J} \\in ${leva(m)} \\cap ${leva(n)}`,
      popis: X.length === 1 ? 'Obě vlastnosti má jen společný bod, označ ho $X$.' : `Obě vlastnosti najednou mají jen společné body: ${X.map((_p, i) => `$X_${i + 1}$`).join(', ')}.`,
      prvky: X.map((p, i) => ({ t: 'bod', p, jm: X.length > 1 ? X_(i) : 'X', smer: Math.abs(p[1]) < EPS ? [0.5, 1] : [p[0] < C / 2 - EPS ? -0.6 : 0.6, Math.sign(p[1])] })),
    });
  }
  // co na obrázku naměřit: vzdálenosti, které v zadání nebyly (souměrné body mají stejné)
  const dane = [x, y].flatMap((q) => ('od' in q ? [q.od] : []));
  const skup = new Map<string, number[]>();
  X.forEach((p, i) => {
    const t = (['A', 'B'] as const).filter((q) => !dane.includes(q)).map((q) => `$|X${X.length > 1 ? `_${i + 1}` : ''}${q}|$ asi ${zaokr(vzdal(p, q === 'A' ? A : B), j)} ${j}`);
    if (t.length) skup.set(t.join(' a ').replace(/_\d/g, ''), [...(skup.get(t.join(' a ').replace(/_\d/g, '')) ?? []), i]);
  });
  const kontrola = skup.size
    ? `Změř: ${[...skup].map(([t, i]) => (X.length > 1 ? `pro ${i.map((q) => `$X_${q + 1}$`).join(' i ')} je ${t}` : t)).join('; ')}.`
    : X.length === 2
      ? `Změř vzdálenost bodů $X_1$ a $X_2$: má vyjít asi ${zaokr(vzdal(X[0], X[1]), j)} ${j}.`
      : undefined;
  return {
    nazev: 'body X se dvěma vlastnostmi',
    zadaniTex: `|AB| = ${tD(c, j)},\\ ${m.tex},\\ ${n.tex}`,
    rozbor: [m.slovy, n.slovy, 'Obě vlastnosti mají společné body obou množin.'],
    kroky,
    utvary: [],
    vrcholy: [],
    pocet: X.length,
    diskuse: `${duvod.text} Úloze ${X.length === 1 ? 'vyhovuje' : X.length ? 'vyhovují' : 'nevyhovuje'} ${POCTY[X.length]}.`,
    kontrola,
    X,
  };
}

// ---------------------------------------------------------------------------
// Pravoúhlý trojúhelník z přepony (Thaletova kružnice)

export interface TrojThalet {
  /** vrcholy, pravý úhel je u třetího */
  v?: string;
  /** přepona */
  c: string;
  /** odvěsna proti prvnímu a proti druhému vrcholu */
  a?: string;
  b?: string;
  /** úhel u prvního a u druhého vrcholu */
  alfa?: string;
  beta?: string;
  /** výška na přeponu */
  vyska?: string;
}

export function trojThalet(z: TrojThalet, j = 'cm'): VysledekK {
  const v = z.v ?? 'ABC';
  const [a, b, w] = v;
  const c = delka(z.c, `Přepona ${a}${b}`);
  const C = num(c);
  const B: Bod = [C, 0];
  const S: Bod = [C / 2, 0];
  const dane = (['a', 'b', 'alfa', 'beta', 'vyska'] as const).filter((k) => z[k]?.trim());
  if (dane.length !== 1) throw new ChybaS('K přeponě zadej ještě právě jeden údaj: odvěsnu, ostrý úhel, nebo výšku na přeponu.');
  const co = dane[0];
  const oblouk = [A, plus(S, [0, C / 2]), B] as Bod[];
  const kroky: KrokK[] = [
    useckaKrok(c, j, [a, b]),
    stredKrok(S, a + b),
    { zapis: zKruz('k', 'S', pul(c), j), popis: `Narýsuj Thaletovu kružnici $k$ nad přeponou $${a}${b}$, stačí půlkružnice. Poloměr je $${texR(c)} : 2 = ${texR(pul(c))}$. Leží na ní vrchol pravého úhlu.`, prvky: [{ t: 'kruznice', s: S, r: C / 2, jm: 'k', kolem: oblouk }] },
  ];
  let T: Bod[] = [];
  let druha = 'l';
  let dTex: string;
  let rozb: string;
  let diskuse: string;
  if (co === 'a' || co === 'b') {
    const d = delka(z[co]!, 'Odvěsna');
    const [V, jmV, jm] = co === 'a' ? ([B, b, b + w] as const) : ([A, a, a + w] as const);
    T = prunikKK(S, C / 2, V, num(d)).filter((p) => p[1] > EPS * C);
    kroky.push({ zapis: zKruz('l', jmV, d, j), popis: `Narýsuj oblouk kružnice $l$ se středem $${jmV}$ a poloměrem $${tD(d, j)}$ (odvěsna $${jm}$).`, prvky: [{ t: 'kruznice', s: V, r: num(d), jm: 'l', kolem: T.length ? T : undefined }] });
    dTex = `|${jm}| = ${tD(d, j)}`;
    rozb = `Odvěsna $${jm}$ je dlouhá $${tD(d, j)}$, vrchol $${w}$ leží i na kružnici $l(${jmV};\\ ${tD(d, j)})$.`;
    const x = porovnejR(d, c);
    diskuse = x < 0 ? `Odvěsna je kratší než přepona ($${texR(d)} < ${texR(c)}$), kružnice se v polorovině protnou jednou.` : `Odvěsna musí být kratší než přepona, tady ale $${texR(d)} ${x ? '>' : '='} ${texR(c)}$. Trojúhelník sestrojit nejde.`;
  } else if (co === 'vyska') {
    const h = delka(z.vyska!, 'Výška na přeponu');
    T = prunikKP(S, C / 2, [0, num(h)], [1, 0]).map((x) => x.p);
    druha = 'p';
    kroky.push({ zapis: `p;\\ p \\parallel ${a}${b},\\ |p, ${a}${b}| = ${tD(h, j)}`, popis: `Narýsuj rovnoběžku $p$ s přeponou ve vzdálenosti $${tD(h, j)}$.`, prvky: [{ t: 'primka', a: [-0.12 * C, num(h)], b: [1.12 * C, num(h)], jm: 'p' }] });
    dTex = `v = ${tD(h, j)}`;
    rozb = `Výška $v$ na přeponu je vzdálenost vrcholu $${w}$ od přímky $${a}${b}$. Vrchol $${w}$ proto leží i na rovnoběžce $p$.`;
    const x = porovnejR(h, pul(c));
    diskuse = `Porovnej výšku s poloměrem: $${texR(h)} ${['<', '=', '>'][x + 1]} ${texR(pul(c))}$. ${x < 0 ? 'Rovnoběžka protne půlkružnici dvakrát. Oba trojúhelníky jsou shodné, jeden je zrcadlový obraz druhého.' : x === 0 ? 'Rovnoběžka se kružnice dotkne v jednom bodě. Trojúhelník je rovnoramenný.' : 'Rovnoběžka na kružnici nedosáhne, trojúhelník sestrojit nejde.'}`;
  } else {
    const uA = co === 'alfa';
    const [V, P, jmV, jmP] = uA ? [A, B, a, b] : [B, A, b, a];
    const s = vnitrni(z[co]!, `u vrcholu ${jmV}`);
    if (s >= 90 * STUPEN) throw new ChybaS('Vedle pravého úhlu už může být v trojúhelníku jen ostrý úhel, tedy menší než 90°.');
    const f = s / STUPEN;
    const u = uA ? otoc([1, 0], f) : otoc([-1, 0], -f);
    const L = C * Math.cos((f * Math.PI) / 180);
    T = [plus(V as Bod, krat(u, L))];
    druha = `{\\mapsto}${jmV}X`;
    kroky.push({ zapis: zUhel(`${jmP}${jmV}X`, s), popis: `K polopřímce $${jmV}${jmP}$ narýsuj úhel $${texU(s)}$ s vrcholem $${jmV}$.`, prvky: [{ t: 'poloprimka', z: V as Bod, k: plus(V as Bod, krat(u, 1.2 * L)), jm: 'X' }, { t: 'uhel', v: V as Bod, p: P as Bod, q: T[0], popis: `${textUhel(s)}` }] });
    dTex = `|\\sphericalangle ${jmP}${jmV}${w}| = ${texU(s)}`;
    rozb = `Znáš i úhel u vrcholu $${jmV}$. Vrchol $${w}$ leží na jeho druhém rameni.`;
    diskuse = `Rameno úhlu vychází z bodu $${jmV}$ na kružnici a protne ji ještě jednou. Jde to i bez Thaletovy kružnice: úhel u vrcholu $${jmP}$ dopočítáš, $90^\\circ - ${texU(s)} = ${texU(90 * STUPEN - s)}$, a použiješ větu usu.`;
  }
  const n = T.length;
  if (n) {
    const J = jmenaVariant(w, n);
    kroky.push({ zapis: n > 1 ? `${J.join(', ')};\\ ${J.join(', ')} \\in k \\cap ${druha}` : zBod(w, 'k', druha), popis: n > 1 ? `Obě množiny mají dva společné body, označ je $${J[0]}$ a $${J[1]}$.` : `Společný bod obou množin je vrchol $${w}$.`, prvky: T.map((p, i) => ({ t: 'bod', p, jm: zapisText(J[i]), smer: n > 1 ? [i ? 0.5 : -0.5, 1] : [0, 1] })) });
    kroky.push({ zapis: J.map((x) => `\\triangle ${a}${b}${x}`).join(',\\ '), popis: `Spoj vrcholy. Úhel u vrcholu $${w}$ je pravý, protože $${w}$ leží na Thaletově kružnici.`, prvky: [...T.map((p): PrvekK => ({ t: 'utvar', body: [A, B, p] })), { t: 'uhel', v: T[0], p: A, q: B }] });
  }
  const mer = (jm: string, p: Bod, V: Bod) => `$|${jm}|$ asi ${zaokr(vzdal(p, V), j)} ${j}`;
  const kontrola = n
    ? `Změř úhel u vrcholu ${n > 1 ? `$${w}_1$` : `$${w}$`}, má mít 90°. Dále má vyjít ${[co === 'b' ? '' : mer(`${a}${w}${n > 1 ? '_1' : ''}`, T[0], A), co === 'a' ? '' : mer(`${b}${w}${n > 1 ? '_1' : ''}`, T[0], B)].filter(Boolean).join(' a ')}.`
    : undefined;
  return {
    nazev: `pravoúhlý trojúhelník ${v}`,
    zadaniTex: `|${a}${b}| = ${tD(c, j)},\\ |\\sphericalangle ${a}${w}${b}| = 90^\\circ,\\ ${dTex}`,
    rozbor: [`Úhel u vrcholu $${w}$ je pravý, $${a}${b}$ je tedy přepona. Vrchol $${w}$ leží na Thaletově kružnici nad průměrem $${a}${b}$.`, rozb],
    kroky,
    utvary: T.map((p) => [A, B, p]),
    vrcholy: [...v],
    pocet: n,
    diskuse: `${diskuse} V polorovině: ${textPocet(n)}.`,
    kontrola,
  };
}

const textUhel = (s: number) => (s % STUPEN ? `${Math.floor(s / STUPEN)}°${Math.round((s % STUPEN) / 60)}′` : `${s / STUPEN}°`);

// ---------------------------------------------------------------------------
// Úhly v Thaletově kružnici

/** Obrázek: AB je průměr, C leží na kružnici, úhel u A má velikost al (stupně); popisky úhlů. */
export function obrazekUhlu(al: number, popisky: Partial<Record<'A' | 'B' | 'C' | 'S' | 'S2', string>>, tezniceC = false): ObrazekKon {
  const R0 = 4;
  const S: Bod = [R0, 0];
  const B: Bod = [2 * R0, 0];
  const C = plus(S, krat(otoc([1, 0], 2 * al), R0));
  const pr: PrvekK[] = [
    { t: 'kruznice', s: S, r: R0, jm: 'k' },
    { t: 'usecka', a: A, b: B },
    { t: 'usecka', a: A, b: C },
    { t: 'usecka', a: B, b: C },
  ];
  if (tezniceC) pr.push({ t: 'usecka', a: S, b: C, pomocna: true });
  const u = (v: Bod, p: Bod, q: Bod, popis?: string) => popis !== undefined && pr.push({ t: 'uhel', v, p, q, popis });
  u(A, B, C, popisky.A);
  u(B, A, C, popisky.B);
  u(C, A, B, popisky.C);
  u(S, A, C, popisky.S);
  u(S, B, C, popisky.S2);
  pr.push({ t: 'bod', p: A, jm: 'A', smer: [-1, -0.3] }, { t: 'bod', p: B, jm: 'B', smer: [1, -0.3] }, { t: 'bod', p: S, jm: 'S', smer: [0, -1] }, { t: 'bod', p: C, jm: 'C', smer: minus(C, S) });
  return { kroky: [pr], popis: `Kružnice s průměrem AB a středem S, bod C leží na kružnici.${Object.entries(popisky).map(([k, x]) => (x && x !== '?' ? ` Úhel u ${k === 'S2' ? 'S (BSC)' : k === 'S' ? 'S (ASC)' : k}: ${x}.` : '')).join('')}` };
}

type VR = ReseniZobrazeni & { zadaniTex: string };

/** Proč je úhel ACB pravý: dva rovnoramenné trojúhelníky, s konkrétním úhlem u A. */
export function dukazThalet(alfa: string): VR {
  const s = vnitrni(alfa, 'u vrcholu A');
  if (s >= 90 * STUPEN) throw new ChybaS('Úhel u vrcholu A musí být menší než 90°.');
  const be = 90 * STUPEN - s;
  const [a, b] = [texU(s), texU(be)];
  return {
    zadaniTex: `|\\sphericalangle CAB| = ${a}`,
    kroky: [
      { popis: 'Spoj bod $C$ se středem $S$. Úsečky $SA$, $SB$ a $SC$ jsou poloměry, všechny jsou stejně dlouhé.', latex: '|SA| = |SB| = |SC|' },
      { popis: `Trojúhelník $ASC$ je rovnoramenný, úhly u základny $AC$ jsou shodné.`, latex: `|\\sphericalangle ACS| = |\\sphericalangle CAS| = ${a}` },
      { popis: 'Dopočítej úhel $ASC$ ze součtu úhlů trojúhelníku.', latex: `180^\\circ - 2 \\cdot ${a} = ${texU(180 * STUPEN - 2 * s)}` },
      { popis: 'Úhel $BSC$ je k němu vedlejší.', latex: `180^\\circ - ${texU(180 * STUPEN - 2 * s)} = ${texU(2 * s)}` },
      { popis: 'I trojúhelník $BSC$ je rovnoramenný. Úhly u základny $BC$ mají dohromady zbytek do $180^\\circ$, každý je polovina.', latex: `(180^\\circ - ${texU(2 * s)}) : 2 = ${b}` },
      { popis: 'Úhel $ACB$ se skládá z úhlů $ACS$ a $BCS$.', latex: `${a} + ${b} = 90^\\circ` },
    ],
    konstrukce: obrazekUhlu(s / STUPEN, { A: textUhel(s), B: textUhel(be) }, true),
    zaverTex: '|\\sphericalangle ACB| = 90^\\circ',
  };
}

/** Druhý ostrý úhel, když C leží na Thaletově kružnici. */
export function druhyUhel(alfa: string): VR {
  const s = vnitrni(alfa, 'u vrcholu A');
  if (s >= 90 * STUPEN) throw new ChybaS('Úhel u vrcholu A musí být menší než 90°.');
  const be = 90 * STUPEN - s;
  return {
    zadaniTex: `|\\sphericalangle CAB| = ${texU(s)}`,
    kroky: [
      { popis: 'Bod $C$ leží na kružnici s průměrem $AB$. Podle Thaletovy věty je úhel $ACB$ pravý.', latex: '|\\sphericalangle ACB| = 90^\\circ' },
      { popis: 'Součet úhlů v trojúhelníku je $180^\\circ$. Na oba ostré úhly zbývá dohromady $90^\\circ$.', latex: `180^\\circ - 90^\\circ - ${texU(s)} = ${texU(be)}` },
    ],
    konstrukce: obrazekUhlu(s / STUPEN, { A: textUhel(s), B: '?', C: '' }),
    zaverTex: `|\\sphericalangle ABC| = ${texU(be)}`,
  };
}

/** Úhel u středu ASC → úhel u A (rovnoramenný trojúhelník). */
export function uhelZeStredu(asc: string): VR {
  const s = vnitrni(asc, 'ASC');
  const al = (180 * STUPEN - s) / 2;
  return {
    zadaniTex: `|\\sphericalangle ASC| = ${texU(s)}`,
    kroky: [
      { popis: '$SA$ a $SC$ jsou poloměry, trojúhelník $ASC$ je rovnoramenný. Úhly u základny $AC$ jsou shodné.', latex: `(180^\\circ - ${texU(s)}) : 2 = ${texU(al)}` },
      { popis: 'To je velikost úhlu $CAB$. Úhel $ACB$ je podle Thaletovy věty pravý, úhel u vrcholu $B$ dopočítáš.', latex: `90^\\circ - ${texU(al)} = ${texU(90 * STUPEN - al)}` },
    ],
    konstrukce: obrazekUhlu(al / STUPEN, { S: textUhel(s), A: '?', B: '?' }, true),
    zaverTex: `|\\sphericalangle CAB| = ${texU(al)},\\ |\\sphericalangle ABC| = ${texU(90 * STUPEN - al)}`,
  };
}

export type DruhUhluX = 'ostrý' | 'pravý' | 'tupý';

/** Jaký je úhel AXB, když má X od středu S úsečky AB vzdálenost xs (X neleží na přímce AB). */
export function uhelZBodu(ab: string, xs: string, j = 'cm'): VR & { druh: DruhUhluX } {
  const c = delka(ab, 'Úsečka AB');
  const d = delka(xs, 'Vzdálenost |XS|');
  const p = pul(c);
  const x = porovnejR(d, p);
  const druh = (['tupý', 'pravý', 'ostrý'] as const)[x + 1];
  const [C, D] = [num(c), num(d)];
  const S: Bod = [C / 2, 0];
  const X = plus(S, krat(otoc([1, 0], 112), D));
  return {
    druh,
    zadaniTex: `|AB| = ${tD(c, j)},\\ |XS| = ${tD(d, j)}`,
    kroky: [
      { popis: 'Poloměr Thaletovy kružnice nad úsečkou $AB$ je polovina úsečky.', latex: `${texR(c)} : 2 = ${texR(p)}` },
      { popis: `Porovnej s ním vzdálenost bodu $X$ od středu $S$. Bod $X$ leží ${x < 0 ? 'uvnitř kružnice' : x === 0 ? 'na kružnici' : 'vně kružnice'}.`, latex: `${texR(d)} ${['<', '=', '>'][x + 1]} ${texR(p)}` },
      { popis: x < 0 ? 'Z bodů uvnitř je úsečka vidět pod větším úhlem než $90^\\circ$.' : x === 0 ? 'Z bodů kružnice je úsečka vidět pod pravým úhlem (Thaletova věta).' : 'Z bodů vně je úsečka vidět pod menším úhlem než $90^\\circ$.' },
    ],
    konstrukce: { kroky: [[{ t: 'kruznice', s: S, r: C / 2, jm: 'k' }, { t: 'usecka', a: A, b: [C, 0] }, { t: 'usecka', a: A, b: X, pomocna: true }, { t: 'usecka', a: [C, 0], b: X, pomocna: true }, { t: 'uhel', v: X, p: A, q: [C, 0] }, { t: 'bod', p: A, jm: 'A', smer: [-1, -0.4] }, { t: 'bod', p: [C, 0], jm: 'B', smer: [1, -0.4] }, { t: 'bod', p: S, jm: 'S', smer: [0, -1] }, { t: 'bod', p: X, jm: 'X', smer: [0, 1] }]], popis: `Thaletova kružnice nad úsečkou AB a bod X ${x < 0 ? 'uvnitř ní' : x === 0 ? 'na ní' : 'vně ní'}.` },
    zaverTex: `|\\sphericalangle AXB| ${['>', '=', '<'][x + 1]} 90^\\circ`,
  };
}

// ---------------------------------------------------------------------------
// Zadání pro řešené příklady a kalkulačku

export type ZadaniMB =
  | { typ: 'mnozina'; druh: 'osyUhlu'; uhel: string }
  | { typ: 'mnozina'; druh: Exclude<DruhM, 'osyUhlu'>; delka: string; jednotka?: string }
  | { typ: 'spolecne'; ab: string; podminky: [Podminka, Podminka]; jednotka?: string }
  | ({ typ: 'trojuhelnik'; jednotka?: string } & TrojThalet)
  | { typ: 'dukaz'; alfa: string }
  | { typ: 'uhel'; alfa: string }
  | { typ: 'uhelZeStredu'; asc: string }
  | { typ: 'uhelZBodu'; ab: string; xs: string };

export type KonstrukceMB = Extract<ZadaniMB, { typ: 'mnozina' | 'spolecne' | 'trojuhelnik' }>;

export function sestrojMB(z: KonstrukceMB): VysledekK {
  if (z.typ === 'spolecne') return spolecne(z.ab, z.podminky, z.jednotka);
  if (z.typ === 'trojuhelnik') return trojThalet(z, z.jednotka);
  if (z.druh === 'osyUhlu') return mnozinaOsyUhlu(z.uhel);
  return { kruznice: mnozinaKruznice, osaUsecky: mnozinaOsaUsecky, rovnobezky: mnozinaRovnobezky, osaPasu: mnozinaOsaPasu, thalet: mnozinaThalet }[z.druh](z.delka, z.jednotka);
}

export function resMB(z: ZadaniMB): { r: VR; titulek: string[] } {
  switch (z.typ) {
    case 'mnozina': {
      const v = sestrojMB(z);
      return { r: naReseni(v, true) as VR, titulek: [`${v.nazev}: `, v.zadaniTex] };
    }
    case 'spolecne': {
      const v = sestrojMB(z);
      return { r: naReseni(v, false) as VR, titulek: ['sestroj všechny body ', 'X', ', když ', v.zadaniTex] };
    }
    case 'trojuhelnik': {
      const v = sestrojMB(z);
      return { r: naReseni(v, false) as VR, titulek: [`sestroj ${v.nazev}: `, v.zadaniTex] };
    }
    case 'dukaz':
      return { r: dukazThalet(z.alfa), titulek: ['proč je úhel ', 'ACB', ' pravý, když ', `|\\sphericalangle CAB| = ${texU(vnitrni(z.alfa, 'A'))}`] };
    case 'uhel':
      return { r: druhyUhel(z.alfa), titulek: ['bod ', 'C', ' leží na Thaletově kružnici nad ', 'AB', ', ', `|\\sphericalangle CAB| = ${texU(vnitrni(z.alfa, 'A'))}`, '. Jak velký je úhel ', 'ABC', '?'] };
    case 'uhelZeStredu':
      return { r: uhelZeStredu(z.asc), titulek: ['bod ', 'C', ' leží na Thaletově kružnici nad ', 'AB', ' se středem ', 'S', ', ', `|\\sphericalangle ASC| = ${texU(vnitrni(z.asc, 'ASC'))}`, '. Urči úhly trojúhelníku ', 'ABC'] };
    case 'uhelZBodu': {
      const x = uhelZBodu(z.ab, z.xs);
      return { r: x, titulek: ['je úhel ', 'AXB', ' ostrý, pravý, nebo tupý? ', x.zadaniTex] };
    }
  }
}

export { obrazekKonstrukce, textR, uhelStupne };
