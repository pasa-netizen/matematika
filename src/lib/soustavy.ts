// Soustavy dvou lineárních rovnic se dvěma neznámými (téma 2.55): úprava rovnic na základní tvar
// ax + by = c, řešení dosazovací, sčítací, srovnávací a grafickou metodou po krocích, soustava bez
// řešení a s nekonečně mnoha řešeními, zkouška dosazením do obou původních rovnic, je dvojice
// řešením?, kontrola odpovědi [x; y]. Jednotlivé rovnice se upravují a řeší stejnou knihovnou jako
// lineární rovnice (téma 2.52), a tak se postup, kalkulačka i kontrola odpovědi nerozejdou.
//
// Pojmy, postupy a příklady ověřeny z více zdrojů, které se shodují:
//   - RVP ZV 2025, MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic a nerovnic.“, Na začátku:
//     „Řeší lineární rovnici a soustavu dvou lineárních rovnic pomocí modelů.“, Na cestě: „Řeší
//     lineární rovnici a soustavu dvou lineárních rovnic (úvahou, experimentem, ekvivalentními
//     úpravami).“, Splněno: „Řeší úlohy včetně úloh z reálného světa pomocí lineárních rovnic
//     a soustavy lineárních rovnic.“, „Interpretuje rovnice a jejich řešení v rámci daného kontextu.“,
//     „Řeší graficky soustavu dvou lineárních rovnic.“;
//   - J. Kliner, Soustavy lineárních rovnic na základní škole – obtíže žáků a pohled učitelů, DP PedF UK
//     2015 (vedoucí N. Vondrová): „Řešením soustavy nazveme každou uspořádanou dvojici [x, y], která je
//     řešením obou jejích rovnic.“; ekvivalentní úpravy soustavy (nahrazení rovnice ekvivalentní
//     rovnicí, součtem s jinou rovnicí, dosazení výrazu z jedné rovnice do druhé, záměna pořadí);
//     „Soustava rovnic může mít právě jedno řešení …, nekonečně mnoho řešení, žádné řešení.“, „Pokud
//     mohu … převést alespoň jednu rovnici na tvar 0 = 0, pak má soustava nekonečně mnoho řešení.
//     Soustava rovnic nemá řešení, pokud alespoň jednu rovnici převedeme … na tvar nepravdivé
//     rovnosti.“; metoda dosazovací („vyjádříme … ve tvaru y = ax + b, popř. x = cy + d“, dosadíme do
//     druhé rovnice, číslo dosadíme do jedné z rovnic), sčítací („každou rovnici soustavy vynásobíme
//     vhodným nenulovým číslem tak, aby koeficienty u neznámé x, popř. y, byla opačná čísla“, sečteme
//     levé i pravé strany), srovnávací (z obou rovnic vyjádříme stejnou neznámou a porovnáme), grafická
//     (každou rovnici upravíme na y = ax + b, tabulka, grafy v téže soustavě souřadnic, „Souřadnice
//     průsečíku jsou řešením“; různoběžky = jedno řešení, „rovnoběžné různé“ = žádné, „obě přímky
//     splývají“ = nekonečně mnoho); na ZŠ se učí dosazovací, sčítací, srovnávací a grafická metoda;
//     chyby žáků v testech (108 a 100 žáků 9. ročníku): změna znaménka při úpravě zlomku a při přesunu
//     přes rovnítko, počítání s celými čísly, „špatné vynásobení celé rovnice číslem“ („zapomněli
//     vynásobit všechny členy rovnice, nejčastěji pravou stranu“), roznásobení závorky s minusem,
//     vyjádření neznámé, „předčasné sčítání rovnic“, zkouška do upravených rovnic místo do zadání;
//     úloha o beranovi z Matematiky v devíti knihách: 5x + 45 = y, 7x + 3 = y → 21 lidí, 150 penízů;
//   - Math & Stats Support Centre, ESF MU Brno, Sčítací, dosazovací a srovnávací metoda: 4x + 2y = 10,
//     3x − 2y = 4 → x = 2, y = 1; 2x + y = 1, x − 2y = 8 → y = 1 − 2x, x − 2 · (1 − 2x) = 8, x = 2,
//     y = −3; 3x − 2y = 2, 7x + 3y = 43 → x = 4, y = 5; 4x + 3y = −1 · 2, 5x + 2y = 4 · (−3) (leták
//     uvádí x = −2, správně je −7x = −14, x = 2, y = −3; ověřeno dosazením); „Všechny metody vedou ke
//     stejným výsledkům.“, metody lze kombinovat;
//   - F. Veselý, O nerovnostech, kap. 7 Soustavy lineárních rovnic a nerovností o dvou neznámých
//     (Mladá fronta 1963, DML-CZ): splývající přímky = nekonečný počet řešení, různé rovnoběžné přímky
//     = rovnice „sporné“, různoběžky = jediné řešení, „souřadnice x, y jejich průsečíku udávají řešení“;
//   - VŠB-TU Ostrava, Matematika s radostí, test Soustavy algebraických rovnic: řešení zapsané jako
//     uspořádaná dvojice [x; y]; x + y = −1 ∧ x − y = 5, 2x + y = 2 ∧ x + 2y = 7, 2x + 3y = 4 ∧
//     4x + 6y = 9 (výsledky v testech dopočítány a ověřeny dosazením);
//   - Wikipedie, Soustava lineárních rovnic: soustava nemá řešení, má jediné, nebo nekonečně mnoho;
//     průnikem dvou přímek je jediný bod, prázdná množina, nebo přímka, když přímky splývají.
// Výsledky testy porovnávají s příklady ze zdrojů (soustavy.test.ts).

import { nsd, nsn, precti, zkrat, zl, type Hodnoceni, type Krok, type Zlomek } from './zlomky.ts';
import { ChybaV, hodnotaV, prectiVyraz, promenne, texV, type Hodnoty, type UzelV } from './vyrazy.ts';
import { ChybaM, mnZUzlu, normuj, opacnyMn, soucetMn, texMn, type Clen, type Mn } from './mnohocleny.ts';
import { dvaRadky, maDesetinna, maZlomky, qZ, resRovnici, stranaPoDosazeni, texCislo, upravStrany, type ReseniRov } from './rovnice.ts';
import type { ReseniZobrazeni } from './priklad.ts';

const $ = (t: string) => `$${t}$`;
const SPATNE = 'To není správně. Zkus to znovu, nebo si nech poradit.';

// ---------------------------------------------------------------------------
// Pomocné počítání se zlomky

const z0 = zl(0);
const nula = (z: Zlomek) => z.c === 0;
const rovno = (a: Zlomek, b: Zlomek) => a.c * b.j === b.c * a.j;
/** zlomek bez záporné nuly */
const z = (c: number, j = 1) => zkrat(zl(c === 0 ? 0 : c, j));
const plusZ = (a: Zlomek, b: Zlomek) => z(a.c * b.j + b.c * a.j, a.j * b.j);
const minusZ = (a: Zlomek, b: Zlomek) => z(a.c * b.j - b.c * a.j, a.j * b.j);
const kratZ = (a: Zlomek, b: Zlomek) => z(a.c * b.c, a.j * b.j);
const delZ = (a: Zlomek, b: Zlomek) => z(a.c * b.j * Math.sign(b.c), a.j * Math.abs(b.c));
const negZ = (a: Zlomek) => z(-a.c, a.j);
const jeCele = (z: Zlomek) => zkrat(z).j === 1;
/** Konečné desetinné číslo (jmenovatel jen s dvojkami a pětkami)? */
function konecne(z: Zlomek): boolean {
  let j = zkrat(z).j;
  while (j % 2 === 0) j /= 2;
  while (j % 5 === 0) j /= 5;
  return j === 1;
}

/** Číslo v LaTeXu; v soustavě s desetinnými čísly desetinně, když to jde. */
const tc = (z: Zlomek, des = false) => texCislo(zkrat(z), des && konecne(z));
/** Číslo jako sčítanec za plusem: záporné v závorce. */
const tcZ = (z: Zlomek, des = false) => (z.c < 0 ? `(${tc(z, des)})` : tc(z, des));

const PORADI = ['První', 'Druhá'];
const PORADI_7 = ['první', 'druhé'];

// ---------------------------------------------------------------------------
// Soustava

export interface RovniceS {
  l: UzelV;
  p: UzelV;
}

export interface Soustava {
  r: [RovniceS, RovniceS];
  /** neznámé v pořadí, ve kterém se píše řešení [x; y] */
  nez: [string, string];
  /** v zadání jsou desetinná čísla (a žádné zlomky): výsledek desetinně */
  des: boolean;
}

/** Rovnice v základním tvaru a·x + b·y = c. */
export interface Lin {
  a: Zlomek;
  b: Zlomek;
  c: Zlomek;
}

const prectiStranu = (s: string) => prectiVyraz(s, { maxMocnitel: 2, delitelJednoclen: true });

function prectiRovniciS(s: string, i: number): RovniceS {
  const co = `${PORADI[i]} rovnice`;
  const t = s.replace(/[−–]/g, '-');
  if (/[<>≤≥]/.test(t)) throw new ChybaV(`${co}: v soustavě rovnic mají být rovnice s rovnítkem, ne nerovnice.`);
  const casti = t.split('=');
  if (casti.length < 2) throw new ChybaV(`${co} musí mít rovnítko: levá strana = pravá strana, třeba 2x + y = 7.`);
  if (casti.length > 2) throw new ChybaV(`${co} má mít jen jedno rovnítko.`);
  if (!casti[0].trim() || !casti[1].trim()) throw new ChybaV(`${co}: na obou stranách rovnítka musí něco být, třeba 2x + y = 7.`);
  const cti = (x: string, strana: string) => {
    try {
      return prectiStranu(x);
    } catch (e) {
      if (e instanceof ChybaV) throw new ChybaV(`${co}, ${strana} strana: ${e.message}`);
      throw e;
    }
  };
  return { l: cti(casti[0], 'levá'), p: cti(casti[1], 'pravá') };
}

const mn = (u: UzelV): Mn => {
  try {
    return mnZUzlu(u);
  } catch (e) {
    if (e instanceof ChybaM) throw new ChybaV('Neznámou se tu dělí. Takové rovnice v soustavě tady neřešíme: neznámá smí být jen v čitateli.');
    throw e;
  }
};
/** Rozdíl stran L − P jako mnohočlen. */
const rozdilStran = (R: RovniceS) => soucetMn(mn(R.l), opacnyMn(mn(R.p)));

/** Přečte soustavu dvou rovnic, např. „2x + y = 1“ a „x - 2y = 8“. */
export function prectiSoustavu(r1: string, r2: string): Soustava {
  const r: [RovniceS, RovniceS] = [prectiRovniciS(r1, 0), prectiRovniciS(r2, 1)];
  const pr = [...new Set(r.flatMap((R) => [...promenne(R.l), ...promenne(R.p)]))].sort();
  if (pr.length < 2) throw new ChybaV(pr.length ? `V soustavě je jen jedna neznámá ${pr[0]}. Soustava má mít dvě neznámé, třeba x a y.` : 'V soustavě chybí neznámé. Napiš je písmeny, třeba 2x + y = 7.');
  if (pr.length > 2) throw new ChybaV(`Soustava má mít dvě neznámé, tady jsou ${pr.join(', ')}.`);
  const nez = pr as [string, string];
  r.forEach((R, i) => {
    const d = rozdilStran(R);
    if (d.some((c) => Object.values(c.e).reduce((s, n) => s + n, 0) > 1)) {
      throw new ChybaV(`${PORADI[i]} rovnice není lineární: po úpravě v ní zůstane druhá mocnina nebo součin neznámých (třeba ${nez[0]}^2 nebo ${nez[0]}${nez[1]}). Tady řešíme jen lineární rovnice.`);
    }
    if (d.every((c) => !Object.keys(c.e).length)) {
      throw new ChybaV(`V ${PORADI_7[i]} rovnici se po úpravě neznámé odečtou. Napiš rovnici, ve které aspoň jedna neznámá zůstane.`);
    }
  });
  const des = r.some((R) => maDesetinna(R.l) || maDesetinna(R.p)) && !r.some((R) => maZlomky(R.l) || maZlomky(R.p));
  return { r, nez, des };
}

const koefMn = (m: Mn, x: string | null): Zlomek => m.find((c) => (x ? c.e[x] === 1 && Object.keys(c.e).length === 1 : !Object.keys(c.e).length))?.k ?? z0;

/** Rovnice v základním tvaru: ax + by = c. */
export function linZ(R: RovniceS, nez: [string, string]): Lin {
  const d = rozdilStran(R);
  return { a: koefMn(d, nez[0]), b: koefMn(d, nez[1]), c: negZ(koefMn(d, null)) };
}

const clenL = (k: Zlomek, x: string | null): Clen => ({ k, e: x ? { [x]: 1 } : {} });
/** Levá strana ax + by v LaTeXu. */
export const texLevaLin = (L: Lin, nez: [string, string]) => texMn(normuj([clenL(L.a, nez[0]), clenL(L.b, nez[1])]));
export const texLin = (L: Lin, nez: [string, string]): [string, string] => [texLevaLin(L, nez), tc(L.c)];
const tM = (m: Mn) => (m.length ? texMn(m) : '0');

/** Soustava pod sebou, zarovnaná podle rovnítek. */
export function texSoustavy(r: [string, string][]): string {
  return `\\begin{aligned} ${r.map(([l, p]) => `${l} &= ${p}`).join(' \\\\ ')} \\end{aligned}`;
}
export const texZadani = (S: Soustava) => texSoustavy(S.r.map((R) => [texV(R.l), texV(R.p)]));
/** Soustava na jeden řádek: 2x + y = 1,\quad x - 2y = 8. */
export const texZadaniRadek = (S: Soustava) => S.r.map((R) => `${texV(R.l)} = ${texV(R.p)}`).join(',\\quad ');

/** Text výrazu, který jde znovu přečíst (koeficienty celé nebo zlomky). */
function textMn(cleny: [Zlomek, string | null][]): string {
  const c = cleny.filter(([k]) => !nula(k));
  if (!c.length) return '0';
  return c
    .map(([k0, x], i) => {
      const k = zkrat(k0);
      const abs = zl(Math.abs(k.c), k.j);
      let t: string;
      if (!x) t = abs.j === 1 ? String(abs.c) : `${abs.c}/${abs.j}`;
      else if (abs.c === 1 && abs.j === 1) t = x;
      else t = abs.j === 1 ? `${abs.c}${x}` : `${abs.c}${x}/${abs.j}`;
      if (i === 0) return k.c < 0 ? `-${t}` : t;
      return k.c < 0 ? ` - ${t}` : ` + ${t}`;
    })
    .join('');
}

// ---------------------------------------------------------------------------
// Úprava na základní tvar

/** Číslo, kterým se rovnice vynásobí, aby koeficienty byly celé. */
const celeKoef = (L: Lin) => [L.a, L.b, L.c].reduce((s, z) => nsn(s, zkrat(z).j), 1);

export interface Zakladni {
  kroky: Krok[];
  lin: [Lin, Lin];
}

/**
 * Úprava obou rovnic na základní tvar ax + by = c: zlomky a desetinná čísla, závorky a podobné členy
 * (stejně jako u rovnice s jednou neznámou), pak členy s neznámými vlevo a čísla vpravo. Když jsou
 * všechna čísla v upravené rovnici dělitelná stejným číslem, rovnice se jím vydělí.
 */
export function zakladniTvar(S: Soustava): Zakladni {
  const kroky: Krok[] = [];
  const lin: Lin[] = [];
  let upraveno = false;
  S.r.forEach((R, i) => {
    const u = zakladniRovnice(R, S.nez, `${PORADI[i]} rovnice. `);
    kroky.push(...u.kroky);
    upraveno ||= u.upraveno;
    lin.push(u.L);
  });
  const res = lin as [Lin, Lin];
  if (upraveno) kroky.push({ popis: 'Soustava v základním tvaru, kdy jsou neznámé vlevo a čísla vpravo:', latex: texSoustavy(res.map((L) => texLin(L, S.nez)) as [string, string][]) });
  return { kroky, lin: res };
}

/** Úprava jedné rovnice na základní tvar; pred je začátek popisu kroků („První rovnice. “). */
function zakladniRovnice(R: RovniceS, nez: [string, string], pred: string): { kroky: Krok[]; L: Lin; upraveno: boolean } {
  const kroky: Krok[] = [];
  let L = linZ(R, nez);
  const [lt, pt] = texLin(L, nez);
  if (texV(R.l) === lt && texV(R.p) === pt && jeCele(L.a) && jeCele(L.b) && jeCele(L.c)) return { kroky, L, upraveno: false };
  const u = upravStrany({ l: R.l, p: R.p, x: nez[0] }, { slovo: 'rovnice' });
  for (const k of u.kroky) kroky.push({ ...k, popis: pred + k.popis });
  // členy s neznámými doleva, čísla doprava
  const Lm = u.L;
  const Pm = u.P;
  const doleva = Pm.filter((c) => Object.keys(c.e).length);
  const doprava = Lm.filter((c) => !Object.keys(c.e).length);
  const d = soucetMn(Lm, opacnyMn(Pm));
  L = { a: koefMn(d, nez[0]), b: koefMn(d, nez[1]), c: negZ(koefMn(d, null)) };
  if (doleva.length || doprava.length) {
    const ops = [...doleva, ...doprava].map((c) => tM(normuj([{ ...c, k: negZ(c.k) }]))).map((t) => (t.startsWith('-') ? t : `+${t}`)).join(' ');
    const co: string[] = [];
    if (doleva.length) co.push('Členy s neznámými převeď na levou stranu');
    if (doprava.length) co.push(doleva.length ? 'čísla na pravou stranu' : 'Čísla převeď na pravou stranu');
    kroky.push({
      popis: `${pred}${co.join(', ')}. Převádíš je tak, že na obou stranách přičteš opačný člen: na původní straně se odečtou.`,
      latex: dvaRadky([tM(Lm), tM(Pm)], texLin(L, nez), ops),
    });
  }
  // celé koeficienty (např. když se zlomky odečetly jinak)
  const N = celeKoef(L);
  if (N !== 1) {
    const Lc: Lin = { a: kratZ(L.a, zl(N)), b: kratZ(L.b, zl(N)), c: kratZ(L.c, zl(N)) };
    kroky.push({ popis: `${pred}Vynásob obě strany číslem ${$(String(N))}, aby všechna čísla byla celá.`, latex: dvaRadky(texLin(L, nez), texLin(Lc, nez), `\\cdot ${N}`) });
    L = Lc;
  }
  // jen jedna neznámá: rovnici rovnou vyřeš (vyděl číslem u neznámé)
  if (nula(L.a) !== nula(L.b)) {
    const k = nula(L.a) ? L.b : L.a;
    if (!(k.c === 1 && k.j === 1)) {
      const L2 = { a: delZ(L.a, k), b: delZ(L.b, k), c: delZ(L.c, k) };
      kroky.push({ popis: `${pred}Zůstala jen jedna neznámá. Vyděl obě strany číslem ${$(tc(k))}, které je u ní.`, latex: dvaRadky(texLin(L, nez), texLin(L2, nez), `: ${k.c < 0 ? `(${tc(k)})` : tc(k)}`) });
      L = L2;
    }
    return { kroky, L, upraveno: true };
  }
  // zjednodušení: všechna čísla dělitelná stejným číslem
  const g = [L.a, L.b, L.c].filter((x) => !nula(x)).reduce((s, x) => nsd(s, x.c), 0);
  if (g > 1) {
    const L2 = { a: delZ(L.a, zl(g)), b: delZ(L.b, zl(g)), c: delZ(L.c, zl(g)) };
    kroky.push({ popis: `${pred}Všechna čísla jsou dělitelná ${g}. Vyděl obě strany číslem ${g}, s menšími čísly se počítá snáz.`, latex: dvaRadky(texLin(L, nez), texLin(L2, nez), `: ${g}`) });
    L = L2;
  }
  return { kroky, L, upraveno: true };
}

// ---------------------------------------------------------------------------
// Přesné řešení (kontrola, počet řešení)

export type DruhS = 'jedno' | 'zadne' | 'nekonecne';

/** Řešení soustavy v základním tvaru: druh a u jednoho řešení x, y. */
export function vyresLin(L1: Lin, L2: Lin): { druh: DruhS; x?: Zlomek; y?: Zlomek } {
  const D = minusZ(kratZ(L1.a, L2.b), kratZ(L2.a, L1.b));
  if (!nula(D)) {
    const Dx = minusZ(kratZ(L1.c, L2.b), kratZ(L2.c, L1.b));
    const Dy = minusZ(kratZ(L1.a, L2.c), kratZ(L2.a, L1.c));
    return { druh: 'jedno', x: delZ(Dx, D), y: delZ(Dy, D) };
  }
  // rovnoběžné: je druhá rovnice násobkem první i s pravou stranou?
  const k = !nula(L1.a) ? delZ(L2.a, L1.a) : delZ(L2.b, L1.b);
  return { druh: rovno(L2.c, kratZ(L1.c, k)) ? 'nekonecne' : 'zadne' };
}

/** Splňuje dvojice rovnici? */
export function splnuje(R: RovniceS, nez: [string, string], x: Zlomek, y: Zlomek): boolean {
  const h: Hodnoty = { [nez[0]]: qZ(x), [nez[1]]: qZ(y) };
  return rovno(hodnotaV(R.l, h), hodnotaV(R.p, h));
}

// ---------------------------------------------------------------------------
// Vyjádření neznámé, dosazení

interface Vyjadreni {
  kroky: Krok[];
  /** vyjádřená neznámá a ta druhá */
  v: string;
  w: string;
  /** v = q + k·w */
  q: Zlomek;
  k: Zlomek;
  /** výraz pro dosazení (q + kw, nebo (c − aw)/b) */
  u: UzelV;
  tex: string;
  /** text výrazu */
  text: string;
}

/**
 * Vyjádření neznámé z rovnice ax + by = c. poradi 'cx': y = c − ax (do dosazovací metody),
 * 'kx': y = kx + q (předpis lineární funkce pro graf). Když dělení nevyjde celé, u 'cx' zůstane
 * zlomek s dvojčlenem v čitateli.
 */
function vyjadri(L: Lin, kt: 0 | 1, nez: [string, string], poradi: 'cx' | 'kx', pred = ''): Vyjadreni {
  const v = nez[kt];
  const w = nez[1 - kt];
  const b = kt ? L.b : L.a;
  const a = kt ? L.a : L.b;
  const c = L.c;
  const kroky: Krok[] = [];
  const q = delZ(c, b);
  const k = delZ(negZ(a), b);
  const clenW = (kk: Zlomek) => tM(normuj([clenL(kk, w)]));
  const vlevo = tM(normuj([clenL(L.a, nez[0]), clenL(L.b, nez[1])]));
  const vpravoTex = (cc: Zlomek, aa: Zlomek) => (poradi === 'cx' ? tM([clenL(cc, null), clenL(aa, w)].filter((x) => !nula(x.k))) : tM(normuj([clenL(aa, w), clenL(cc, null)])));
  const prava = vpravoTex(c, negZ(a));
  const bv = clenW(b).replace(w, v);
  if (!nula(a)) {
    kroky.push({
      popis: `${pred}člen s ${$(w)} převeď na pravou stranu: ${a.c > 0 ? `odečti ${$(clenW(a))} od obou stran` : `přičti ${$(clenW(negZ(a)))} k oběma stranám`}. Vlevo zůstane jen člen s ${$(v)}.`,
      latex: dvaRadky([vlevo, tc(c)], [bv, prava], a.c > 0 ? `-${clenW(a)}` : `+${clenW(negZ(a))}`),
    });
  }
  let tex: string;
  let text: string;
  const celkem = jeCele(q) && jeCele(k);
  if (b.c === 1 && b.j === 1) {
    tex = prava;
    text = textMn(poradi === 'cx' ? [[c, null], [negZ(a), w]] : [[negZ(a), w], [c, null]]);
  } else {
    if (celkem || poradi === 'kx' || nula(a)) {
      tex = vpravoTex(q, k);
      text = textMn(poradi === 'cx' ? [[q, null], [k, w]] : [[k, w], [q, null]]);
    } else {
      // zlomek s dvojčlenem v čitateli, jmenovatel kladný
      const s = b.c < 0 ? -1 : 1;
      const cc = kratZ(c, zl(s));
      const aa = kratZ(negZ(a), zl(s));
      const cit: [Zlomek, string | null][] = cc.c < 0 && aa.c > 0 ? [[aa, w], [cc, null]] : [[cc, null], [aa, w]];
      tex = `\\frac{${tM(cit.filter(([z]) => !nula(z)).map(([kk, x]) => clenL(kk, x)))}}{${tc(zl(Math.abs(b.c), b.j))}}`;
      text = `(${textMn(cit)})/${Math.abs(b.c)}`;
    }
    const popis =
      b.c === -1 && b.j === 1
        ? `${pred}vynásob obě strany číslem ${$('-1')}: změní se znaménka na obou stranách.`
        : `${pred}vyděl obě strany číslem ${$(tc(b))}, které je u ${$(v)}.${b.c < 0 ? ' Dělíš záporným číslem: změní se znaménka.' : ''}${!celkem && poradi === 'cx' ? ' Dělení nevyjde beze zbytku, a tak nech pravou stranu jako zlomek.' : ''}`;
    kroky.push({
      popis,
      latex: dvaRadky([bv, nula(a) ? tc(c) : prava], [v, tex], b.c === -1 && b.j === 1 ? '\\cdot (-1)' : `: ${b.c < 0 ? `(${tc(b)})` : tc(b)}`),
    });
  }
  return { kroky, v, w, q, k, u: prectiStranu(text), tex, text };
}

const jeSoucet = (u: UzelV): boolean => (u.t === 'o' && (u.op === '+' || u.op === '-')) || (u.t === 'z' && jeSoucet(u.v));
const jeZaporny = (u: UzelV): boolean => u.t === 'neg' || (u.t === 'c' && u.q.h.c < 0) || (u.t === 'o' && (u.op === '·' || u.op === ':') && jeZaporny(u.a));

/**
 * Výraz s dosazeným výrazem (nebo číslem) za proměnnou: součet a záporné číslo do závorky,
 * zlomek a kladný jednočlen s tečkou (2 · 4x, 3 · \frac{x - 1}{2}).
 */
export function dosadDo(u: UzelV, jmeno: string, za: UzelV): UzelV {
  const zavorka = jeSoucet(za) || jeZaporny(za);
  const nahrada: UzelV = zavorka ? { t: 'z', druh: '(', v: za.t === 'z' ? za.v : za } : za;
  const rek = (x: UzelV): UzelV => {
    switch (x.t) {
      case 'p':
        return x.jmeno === jmeno ? nahrada : x;
      case 'c':
        return x;
      case 'z':
      case 'neg':
        return { ...x, v: rek(x.v) };
      case 'pow':
        return { ...x, a: rek(x.a) };
      case 'frac':
        return { ...x, c: rek(x.c), j: rek(x.j) };
      case 'o': {
        const a = rek(x.a);
        const b = rek(x.b);
        const zmena = b !== x.b && b.t !== 'z';
        return { ...x, a, b, impl: x.impl && !zmena };
      }
    }
  };
  return rek(u);
}
const cisloU = (z: Zlomek, des: boolean): UzelV => ({ t: 'c', q: qZ(zkrat(z), des && konecne(z)) });

/** Rovnice ax + by = c jako UzelV (pro řešení po dosazení). */
const levaU = (L: Lin, nez: [string, string]) => prectiStranu(textMn([[L.a, nez[0]], [L.b, nez[1]]]));

/** Zkouška: dosazení dvojice do obou původních rovnic, zvlášť levé a pravé strany. */
export function zkouskaKrok(S: Soustava, x: Zlomek, y: Zlomek, popis?: string): Krok & { plati: [boolean, boolean] } {
  const h: Hodnoty = { [S.nez[0]]: qZ(zkrat(x), S.des && konecne(x)), [S.nez[1]]: qZ(zkrat(y), S.des && konecne(y)) };
  const radky: string[] = [];
  const plati: boolean[] = [];
  S.r.forEach((R, i) => {
    const L = stranaPoDosazeni(R.l, h);
    const P = stranaPoDosazeni(R.p, h);
    const ok = rovno(L.hodnota, P.hodnota);
    plati.push(ok);
    const n = i + 1;
    radky.push(`L_${n} = ${L.tex} \\\\ P_${n} = ${P.tex} \\\\ ${ok ? `L_${n} = P_${n}` : `L_${n} \\neq P_${n}`}`);
  });
  return {
    popis: popis ?? `Zkouška: dosaď ${$(`${S.nez[0]} = ${tc(x, S.des)}`)} a ${$(`${S.nez[1]} = ${tc(y, S.des)}`)} do obou původních rovnic, zvlášť do levé strany (L) a zvlášť do pravé strany (P). V obou rovnicích musí vyjít L = P.`,
    latex: `\\begin{gathered} ${radky.join(' \\\\[6pt] ')} \\end{gathered}`,
    plati: plati as [boolean, boolean],
  };
}

/** Výsledek [x; y] = [2; −3]. */
export const texDvojice = (x: Zlomek, y: Zlomek, des = false) => `[${tc(x, des)};\\ ${tc(y, des)}]`;
export const zaverJedno = (S: Soustava, x: Zlomek, y: Zlomek) => `[${S.nez[0]};\\ ${S.nez[1]}] = ${texDvojice(x, y, S.des)}`;
export const ZAVER_ZADNE = '\\text{Soustava nemá řešení.}';
export const ZAVER_NEKONECNE = '\\text{Soustava má nekonečně mnoho řešení.}';

// ---------------------------------------------------------------------------
// Graf soustavy

export interface PrimkaG {
  /** ax + by = c */
  a: number;
  b: number;
  c: number;
  /** popis přímky v LaTeXu, např. y = -2x + 1 */
  tex: string;
}
export interface GrafSoustavyZadani {
  primky: PrimkaG[];
  /** rozsah os (celá čísla) */
  x: [number, number];
  y: [number, number];
  /** body z tabulek: [x, y, číslo přímky] */
  body?: [number, number, number][];
  /** průsečík, když se má vyznačit */
  prusecik?: [number, number];
  /** zkoušený bod (model) */
  bod?: [number, number];
  nez?: [string, string];
}

const num = (z: Zlomek) => z.c / z.j;

/** Rozsah os, aby byly vidět všechny body a počátek. */
export function rozsahGrafu(body: [number, number][]): { x: [number, number]; y: [number, number] } {
  const xs = [0, ...body.map((b) => b[0])];
  const ys = [0, ...body.map((b) => b[1])];
  const roz = (v: number[]): [number, number] => {
    let od = Math.floor(Math.min(...v)) - 1;
    let doo = Math.ceil(Math.max(...v)) + 1;
    while (doo - od < 8) {
      if (-od <= doo) od--;
      else doo++;
    }
    return [od, doo];
  };
  return { x: roz(xs), y: roz(ys) };
}

/** Body přímky s celými souřadnicemi pro tabulku: dvě x co nejblíž nule. */
function bodyPrimky(L: Lin): [Zlomek, Zlomek][] {
  if (nula(L.b)) {
    const x = delZ(L.c, L.a);
    return [[x, zl(-1)], [x, zl(2)]];
  }
  const y = (x: number) => delZ(minusZ(L.c, kratZ(L.a, zl(x))), L.b);
  const kand = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7, 8, -8, 9, -9, 10, -10, 12, -12];
  const cele = kand.filter((x) => jeCele(y(x)) && Math.abs(num(y(x))) <= 12);
  let xs: number[];
  if (cele.length >= 2) {
    const prvni = cele[0];
    const druhy = cele.find((x) => Math.abs(x - prvni) >= 2) ?? cele[1];
    xs = [prvni, druhy].sort((p, q) => p - q);
  } else xs = [0, 3];
  return xs.map((x) => [zl(x), y(x)]);
}

/**
 * Vyjádření neznámé z jedné rovnice se dvěma neznámými (první krok dosazovací metody):
 * „3x + y = 7“, y → y = 7 − 3x. vyraz je text výsledku, který jde znovu přečíst.
 */
export function vyjadriPostup(zapis: string, nezname: string): ReseniZobrazeni & { zadaniTex: string; zaverTex: string; vyraz: string } {
  const R = prectiRovniciS(zapis, 0);
  const nez = [...new Set([...promenne(R.l), ...promenne(R.p)])].sort() as [string, string];
  if (nez.length !== 2 || !nez.includes(nezname)) throw new ChybaV(`Rovnice má mít dvě neznámé a jednou z nich ${nezname}.`);
  const u = zakladniRovnice(R, nez, '');
  const kt = nez.indexOf(nezname) as 0 | 1;
  const V = vyjadri(u.L, kt, nez, 'cx');
  const kroky = [...u.kroky, ...V.kroky.map((k) => ({ ...k, popis: k.popis.charAt(0).toUpperCase() + k.popis.slice(1) }))];
  return { kroky, zadaniTex: `${texV(R.l)} = ${texV(R.p)}`, zaverTex: `${nezname} = ${V.tex}`, vyraz: V.text };
}

// ---------------------------------------------------------------------------
// Řešení soustavy

export type MetodaS = 'dosazovaci' | 'scitaci' | 'srovnavaci' | 'graficka';
export const NAZEV_METODY: Record<MetodaS, string> = {
  dosazovaci: 'dosazovací metodou',
  scitaci: 'sčítací metodou',
  srovnavaci: 'srovnávací metodou',
  graficka: 'graficky',
};

export interface ReseniS extends ReseniZobrazeni {
  zadaniTex: string;
  zaverTex: string;
  druh: DruhS;
  x?: Zlomek;
  y?: Zlomek;
  soustava: Soustava;
  lin: [Lin, Lin];
  metoda: MetodaS;
  /** graf (u grafické metody) */
  graf?: GrafSoustavyZadani;
}

/** Popis všech řešení, když jich je nekonečně mnoho: y = 1 − 2x. */
function popisNekonecne(L: Lin, nez: [string, string]): string {
  if (!nula(L.b)) {
    const q = delZ(L.c, L.b);
    const k = delZ(negZ(L.a), L.b);
    return `Řešením jsou všechny dvojice ${$(`[${nez[0]};\\ ${nez[1]}]`)}, pro které platí ${$(`${nez[1]} = ${tM(normuj([clenL(k, nez[0]), clenL(q, null)]))}`)}: za ${$(nez[0])} zvol jakékoli číslo a ${$(nez[1])} dopočítej. V grafu jsou to všechny body jedné přímky.`;
  }
  return `Řešením jsou všechny dvojice, ve kterých ${$(`${nez[0]} = ${tc(delZ(L.c, L.a))}`)} a ${$(nez[1])} je jakékoli číslo.`;
}

/** Řešení jednoduché rovnice s jednou neznámou (po dosazení nebo sečtení). */
function resJednu(l: UzelV, p: UzelV, x: string): ReseniRov {
  return resRovnici({ l, p, x });
}

/** Dosazení čísla do výrazu: y = 1 − 2 · 2 = −3. */
function dopocitejVyraz(S: Soustava, v: string, u: UzelV, w: string, hodnota: Zlomek, odkud: string): { krok: Krok; h: Zlomek } {
  const d = stranaPoDosazeni(u, { [w]: qZ(zkrat(hodnota), S.des && konecne(hodnota)) });
  return {
    krok: {
      popis: `Dosaď ${$(`${w} = ${tc(hodnota, S.des)}`)} do ${odkud} a dopočítej ${$(v)}.`,
      latex: `${v} = ${d.tex}`,
    },
    h: d.hodnota,
  };
}

function zaver(S: Soustava, Z: Zakladni, metoda: MetodaS, kroky: Krok[], druh: DruhS, x?: Zlomek, y?: Zlomek, zkouska = true, graf?: GrafSoustavyZadani): ReseniS {
  if (druh === 'jedno' && x && y) {
    kroky.push({ popis: `Řešením soustavy je uspořádaná dvojice ${$(`${S.nez[0]} = ${tc(x, S.des)}`)}, ${$(`${S.nez[1]} = ${tc(y, S.des)}`)}. Píše se ${$(`[${S.nez[0]};\\ ${S.nez[1]}] = ${texDvojice(x, y, S.des)}`)}: nejdřív ${$(S.nez[0])}, pak ${$(S.nez[1])}.` });
    if (zkouska) kroky.push(zkouskaKrok(S, x, y));
  }
  return {
    kroky,
    zadaniTex: texZadani(S),
    zaverTex: druh === 'jedno' ? zaverJedno(S, x!, y!) : druh === 'zadne' ? ZAVER_ZADNE : ZAVER_NEKONECNE,
    druh,
    x,
    y,
    soustava: S,
    lin: Z.lin,
    metoda,
    graf,
  };
}

/** Když se po dosazení nebo sečtení neznámá odečetla: zbyla pravdivá, nebo nepravdivá rovnost. */
function krokDruhu(druh: 'zadne' | 'vse', L: Lin, nez: [string, string]): Krok {
  if (druh === 'vse') return { popis: `Pro soustavu to znamená, že obě rovnice říkají totéž: jedna je násobkem druhé. Soustava má nekonečně mnoho řešení. ${popisNekonecne(L, nez)}` };
  return { popis: 'Pro soustavu to znamená, že žádná dvojice čísel nesplní obě rovnice zároveň: rovnice si odporují. Soustava nemá řešení.' };
}

/** Skóre pro výběr rovnice a neznámé k vyjádření: nejlépe koeficient 1, pak −1, pak dělení beze zbytku. */
function skoreVyjadreni(L: Lin, kt: 0 | 1): number {
  const b = kt ? L.b : L.a;
  const a = kt ? L.a : L.b;
  if (nula(b)) return Infinity;
  if (b.c === 1 && b.j === 1) return 0 + (1 - kt) * 0.01;
  if (b.c === -1 && b.j === 1) return 1 + (1 - kt) * 0.01;
  if (jeCele(delZ(a, b)) && jeCele(delZ(L.c, b))) return 2 + Math.abs(b.c) / 100;
  return 10 + Math.abs(b.c);
}

/** Dosazovací metoda. */
export function dosazovaci(S: Soustava, volby: { zkouska?: boolean; rovnice?: 0 | 1; nezname?: 0 | 1 } = {}): ReseniS {
  const Z = zakladniTvar(S);
  const kroky = [...Z.kroky];
  let best = { i: 0 as 0 | 1, kt: 1 as 0 | 1, s: Infinity };
  for (const i of [0, 1] as const) {
    for (const kt of [1, 0] as const) {
      const s = skoreVyjadreni(Z.lin[i], kt) + i * 0.001;
      if (s < best.s) best = { i, kt, s };
    }
  }
  if (volby.rovnice !== undefined) best.i = volby.rovnice;
  if (volby.nezname !== undefined) best.kt = volby.nezname;
  const { i, kt } = best;
  const j = (1 - i) as 0 | 1;
  const L = Z.lin[i];
  const v = S.nez[kt];
  const w = S.nez[1 - kt];
  const konst = nula(kt ? L.a : L.b);
  const jen = konst && (kt ? L.b : L.a).c === 1 && (kt ? L.b : L.a).j === 1;
  kroky.push({
    popis: jen
      ? `${PORADI[i]} rovnice už říká, kolik je ${$(v)}: ${$(`${v} = ${tc(L.c, S.des)}`)}. Tuto hodnotu dosadíš do ${PORADI_7[j]} rovnice.`
      : `Z ${PORADI_7[i]} rovnice vyjádři ${$(v)}${skoreVyjadreni(L, kt) < 2 ? `: je u něj číslo ${$(kt ? tc(L.b) : tc(L.a))}, a tak to jde nejsnáz` : ''}.`,
  });
  const V = vyjadri(L, kt, S.nez, 'cx');
  if (!jen) kroky.push(...V.kroky.map((k) => ({ ...k, popis: k.popis.charAt(0).toUpperCase() + k.popis.slice(1) })));
  // dosazení do druhé rovnice
  const L2 = Z.lin[j];
  const lev = levaU(L2, S.nez);
  const dos = dosadDo(lev, v, V.u);
  const pravaU = cisloU(L2.c, false);
  kroky.push({
    popis: `Do ${PORADI_7[j]} rovnice dosaď za ${$(v)} výraz ${$(V.tex)}${jeSoucet(V.u) ? ' a dej ho do závorky' : ''}. Vznikne rovnice jen s neznámou ${$(w)}.`,
    latex: `\\begin{aligned} ${texV(lev)} &= ${tc(L2.c)} \\\\ ${texV(dos)} &= ${tc(L2.c)} \\end{aligned}`,
  });
  const r = resJednu(dos, pravaU, w);
  kroky.push(...r.kroky);
  if (r.druh !== 'jedno') {
    kroky.push(krokDruhu(r.druh, Z.lin[0], S.nez));
    return zaver(S, Z, 'dosazovaci', kroky, r.druh === 'vse' ? 'nekonecne' : 'zadne');
  }
  const hw = r.koren!;
  let hv = V.q;
  if (!konst) {
    const d = dopocitejVyraz(S, v, V.u, w, hw, `vyjádření ${$(`${v} = ${V.tex}`)}`);
    kroky.push(d.krok);
    hv = d.h;
  }
  const [x, y] = kt ? [hw, hv] : [hv, hw];
  return zaver(S, Z, 'dosazovaci', kroky, 'jedno', x, y, volby.zkouska ?? true);
}

/** Sčítací metoda. */
export function scitaci(S: Soustava, volby: { zkouska?: boolean; nezname?: 0 | 1 } = {}): ReseniS {
  const Z = zakladniTvar(S);
  const kroky = [...Z.kroky];
  const [L1, L2] = Z.lin;
  const k1 = (kt: 0 | 1) => (kt ? L1.b : L1.a);
  const k2 = (kt: 0 | 1) => (kt ? L2.b : L2.a);
  // která neznámá se odečte
  const cena = (kt: 0 | 1) => {
    const a = k1(kt);
    const b = k2(kt);
    if (nula(a) || nula(b)) return Infinity;
    const N = nsn(Math.abs(a.c), Math.abs(b.c));
    const m1 = N / Math.abs(a.c);
    const m2 = N / Math.abs(b.c);
    return (m1 !== 1 ? 1 : 0) + (m2 !== 1 ? 1 : 0) + (Math.sign(a.c) === Math.sign(b.c) && m2 === 1 ? 0.5 : 0) + N / 1000 - kt * 0.0001;
  };
  let kt: 0 | 1 = volby.nezname ?? (cena(1) <= cena(0) ? 1 : 0);
  if (cena(kt) === Infinity) kt = (1 - kt) as 0 | 1;
  const v = S.nez[kt];
  const w = S.nez[1 - kt];
  if (cena(kt) === Infinity) {
    // v každé rovnici jen jedna neznámá: soustava je skoro vyřešená
    return dosazovaci(S, volby);
  }
  const a = k1(kt);
  const b = k2(kt);
  const N = nsn(Math.abs(a.c), Math.abs(b.c));
  const m1 = N / Math.abs(a.c);
  let m2 = N / Math.abs(b.c);
  if (Math.sign(a.c) === Math.sign(b.c)) m2 = -m2;
  const nas = (L: Lin, m: number): Lin => ({ a: kratZ(L.a, zl(m)), b: kratZ(L.b, zl(m)), c: kratZ(L.c, zl(m)) });
  const N1 = nas(L1, m1);
  const N2 = nas(L2, m2);
  const kv1 = kt ? N1.b : N1.a;
  const kv2 = kt ? N2.b : N2.a;
  if (m1 === 1 && m2 === 1) {
    kroky.push({ popis: `U neznámé ${$(v)} jsou v rovnicích opačná čísla ${$(tc(kv1))} a ${$(tc(kv2))}. Po sečtení rovnic se členy s ${$(v)} odečtou.` });
  } else {
    const co: string[] = [];
    if (m1 !== 1) co.push(`první rovnici číslem ${$(tc(zl(m1)))}`);
    if (m2 !== 1) co.push(`${m1 !== 1 ? 'druhou' : 'druhou rovnici'} číslem ${$(tc(zl(m2)))}`);
    const znac = (m: number) => (m === 1 ? '' : ` \\quad \\big|\\; \\cdot ${m < 0 ? `(${m})` : m}`);
    kroky.push({
      popis: `Chceš, aby se po sečtení rovnic odečetla neznámá ${$(v)}. U ${$(v)} jsou čísla ${$(tc(a))} a ${$(tc(b))}. Vynásob ${co.join(' a ')}: u ${$(v)} pak budou opačná čísla ${$(tc(kv1))} a ${$(tc(kv2))}. Násob všechny členy rovnice, i pravou stranu.`,
      latex: `\\begin{aligned} ${texLin(L1, S.nez)[0]} &= ${texLin(L1, S.nez)[1]}${znac(m1)} \\\\ ${texLin(L2, S.nez)[0]} &= ${texLin(L2, S.nez)[1]}${znac(m2)} \\end{aligned}`,
    });
  }
  // sečtení
  const Sm: Lin = { a: plusZ(N1.a, N2.a), b: plusZ(N1.b, N2.b), c: plusZ(N1.c, N2.c) };
  const zw = kt ? Sm.a : Sm.b;
  const levaSum = nula(zw) ? '0' : tM(normuj([clenL(zw, w)]));
  const [t1, p1] = texLin(N1, S.nez);
  const [t2, p2] = texLin(N2, S.nez);
  kroky.push({
    popis: `Sečti rovnice: levou stranu s levou a pravou s pravou. Členy s ${$(v)} se odečtou, protože ${$(`${tM(normuj([clenL(kv1, v)]))} ${kv2.c < 0 ? '-' : '+'} ${tM(normuj([clenL(zl(Math.abs(kv2.c), kv2.j), v)]))} = 0`)}. Pravé strany: ${$(`${tc(N1.c)} + ${tcZ(N2.c)} = ${tc(Sm.c)}`)}.`,
    latex: `\\begin{array}{rcl} ${t1} & = & ${p1} \\\\ ${t2} & = & ${p2} \\\\ \\hline ${levaSum} & ${nula(zw) && !nula(Sm.c) ? '\\neq' : '='} & ${tc(Sm.c)} \\end{array}`,
  });
  if (nula(zw)) {
    if (nula(Sm.c)) {
      kroky.push({ popis: `Odečetly se obě neznámé a zbyla rovnost ${$('0 = 0')}, která platí vždycky.` });
      kroky.push(krokDruhu('vse', L1, S.nez));
      return zaver(S, Z, 'scitaci', kroky, 'nekonecne');
    }
    kroky.push({ popis: `Odečetly se obě neznámé: vlevo vyšla nula, vpravo ${$(tc(Sm.c))}. Jenže ${$(`0 \\neq ${tc(Sm.c)}`)}, a to platí, ať za ${$(S.nez[0])} a ${$(S.nez[1])} dosadíš cokoli.` });
    kroky.push(krokDruhu('zadne', L1, S.nez));
    return zaver(S, Z, 'scitaci', kroky, 'zadne');
  }
  const r = resJednu(prectiStranu(textMn([[zw, w]])), cisloU(Sm.c, false), w);
  kroky.push(...r.kroky);
  const hw = r.koren!;
  // dosazení do jedné z rovnic: kde je u v menší číslo
  const vyb = Math.abs(num(k1(kt))) <= Math.abs(num(k2(kt))) ? 0 : 1;
  const Lv = Z.lin[vyb];
  const dos = dosadDo(levaU(Lv, S.nez), w, cisloU(hw, S.des));
  kroky.push({
    popis: `Dosaď ${$(`${w} = ${tc(hw, S.des)}`)} do ${PORADI_7[vyb]} rovnice a dopočítej ${$(v)}.`,
    latex: `${texV(dos)} = ${tc(Lv.c)}`,
  });
  const r2 = resJednu(dos, cisloU(Lv.c, false), v);
  kroky.push(...r2.kroky);
  const hv = r2.koren!;
  const [x, y] = kt ? [hw, hv] : [hv, hw];
  return zaver(S, Z, 'scitaci', kroky, 'jedno', x, y, volby.zkouska ?? true);
}

/** Srovnávací metoda: z obou rovnic stejná neznámá, výrazy se porovnají. */
export function srovnavaci(S: Soustava, volby: { zkouska?: boolean; nezname?: 0 | 1 } = {}): ReseniS {
  const Z = zakladniTvar(S);
  const kroky = [...Z.kroky];
  const sk = (kt: 0 | 1) => skoreVyjadreni(Z.lin[0], kt) + skoreVyjadreni(Z.lin[1], kt) - kt * 0.01;
  let kt: 0 | 1 = volby.nezname ?? (sk(1) <= sk(0) ? 1 : 0);
  if (sk(kt) === Infinity) kt = (1 - kt) as 0 | 1;
  if (sk(kt) === Infinity) return dosazovaci(S, volby);
  const v = S.nez[kt];
  const w = S.nez[1 - kt];
  const V: Vyjadreni[] = [];
  for (const i of [0, 1] as const) {
    const L = Z.lin[i];
    const Vi = vyjadri(L, kt, S.nez, 'cx');
    V.push(Vi);
    if (Vi.kroky.length) {
      kroky.push({ popis: `Z ${PORADI_7[i]} rovnice vyjádři ${$(v)}.` });
      kroky.push(...Vi.kroky.map((k) => ({ ...k, popis: k.popis.charAt(0).toUpperCase() + k.popis.slice(1) })));
    } else kroky.push({ popis: `${PORADI[i]} rovnice už říká: ${$(`${v} = ${Vi.tex}`)}.` });
  }
  kroky.push({
    popis: `Obě pravé strany se rovnají stejnému ${$(v)}, a tak se rovnají i sobě navzájem. Porovnej je:`,
    latex: `${V[0].tex} = ${V[1].tex}`,
  });
  const r = resJednu(V[0].u, V[1].u, w);
  kroky.push(...r.kroky);
  if (r.druh !== 'jedno') {
    kroky.push(krokDruhu(r.druh, Z.lin[0], S.nez));
    return zaver(S, Z, 'srovnavaci', kroky, r.druh === 'vse' ? 'nekonecne' : 'zadne');
  }
  const hw = r.koren!;
  const d = dopocitejVyraz(S, v, V[0].u, w, hw, `prvního vyjádření ${$(`${v} = ${V[0].tex}`)}`);
  kroky.push(d.krok);
  const [x, y] = kt ? [hw, d.h] : [d.h, hw];
  return zaver(S, Z, 'srovnavaci', kroky, 'jedno', x, y, volby.zkouska ?? true);
}

/** Grafická metoda: obě rovnice jako přímky, řešením je průsečík. */
export function graficka(S: Soustava, volby: { zkouska?: boolean } = {}): ReseniS {
  const Z = zakladniTvar(S);
  const kroky = [...Z.kroky];
  const [x0, y0] = S.nez;
  const primky: PrimkaG[] = [];
  const body: [number, number, number][] = [];
  const kq: ({ k: Zlomek; q: Zlomek } | null)[] = [];
  Z.lin.forEach((L, i) => {
    let popis: string;
    if (!nula(L.b)) {
      const V = vyjadri(L, 1, S.nez, 'kx');
      if (V.kroky.length) {
        kroky.push({ popis: `Z ${PORADI_7[i]} rovnice vyjádři ${$(y0)}.` });
        kroky.push(...V.kroky.map((k) => ({ ...k, popis: k.popis.charAt(0).toUpperCase() + k.popis.slice(1) })));
      }
      primky.push({ a: num(L.a), b: num(L.b), c: num(L.c), tex: `${y0} = ${V.tex}` });
      kq.push({ k: V.k, q: V.q });
      popis = `${PORADI[i]} rovnice je předpis lineární funkce ${$(`${y0} = ${V.tex}`)}. Jejím grafem je přímka a na nakreslení stačí dva body. Zvol dvě ${$(x0)}, dopočítej ${$(y0)} a zapiš je do tabulky:`;
    } else {
      const xv = delZ(L.c, L.a);
      primky.push({ a: num(L.a), b: 0, c: num(L.c), tex: `${x0} = ${tc(xv)}` });
      kq.push(null);
      popis = `${PORADI[i]} rovnice říká ${$(`${x0} = ${tc(xv)}`)} pro každé ${$(y0)}. Jejím grafem je přímka rovnoběžná s osou ${$(y0)}. Body pro tabulku:`;
    }
    const b = bodyPrimky(L);
    b.forEach(([bx, by]) => body.push([num(bx), num(by), i]));
    kroky.push({
      popis,
      latex: `\\begin{array}{c|c|c} ${x0} & ${tc(b[0][0])} & ${tc(b[1][0])} \\\\ \\hline ${y0} & ${tc(b[0][1])} & ${tc(b[1][1])} \\end{array}`,
    });
  });
  const res = vyresLin(Z.lin[0], Z.lin[1]);
  const vsechny: [number, number][] = body.map(([a, b]) => [a, b]);
  const pekny = res.druh === 'jedno' && Math.abs(num(res.x!)) <= 20 && Math.abs(num(res.y!)) <= 20;
  if (pekny) vsechny.push([num(res.x!), num(res.y!)]);
  const roz = rozsahGrafu(vsechny);
  const graf: GrafSoustavyZadani = { primky, ...roz, body, nez: S.nez, prusecik: pekny ? [num(res.x!), num(res.y!)] : undefined };
  kroky.push({
    popis: `Body z tabulek nakresli do jedné soustavy souřadnic a každou dvojici bodů spoj přímkou. ${res.druh === 'jedno' ? 'Hledáš bod, který leží na obou přímkách: průsečík.' : ''}`.trim(),
    grafSoustavy: graf,
  });
  if (res.druh === 'jedno') {
    const x = res.x!;
    const y = res.y!;
    if (jeCele(x) && jeCele(y)) {
      kroky.push({ popis: `Přímky se protínají v bodě ${$(`P${texDvojice(x, y)}`)}. Jeho souřadnice splňují obě rovnice, a tak jsou řešením soustavy: ${$(`${x0} = ${tc(x)}`)}, ${$(`${y0} = ${tc(y)}`)}. Z grafu se ale dá snadno přečíst špatně, a proto je zkouška důležitá.` });
    } else {
      const pr = (z: Zlomek) => (Math.round(num(z) * 10) / 10).toFixed(1).replace('.', '{,}').replace(/^-/, '-');
      kroky.push({ popis: `Přímky se protínají, ale průsečík neleží v mřížovém bodě. Z grafu přečteš jen přibližně ${$(`${x0} \\doteq ${pr(x)}`)} a ${$(`${y0} \\doteq ${pr(y)}`)}. Přesné řešení spočítáš dosazovací nebo sčítací metodou: ${$(`${x0} = ${tc(x)}`)}, ${$(`${y0} = ${tc(y)}`)}.` });
    }
    return zaver(S, Z, 'graficka', kroky, 'jedno', x, y, volby.zkouska ?? true, graf);
  }
  const [p, q] = kq;
  if (res.druh === 'zadne') {
    kroky.push({
      popis: p && q ? `Přímky jsou rovnoběžné: u ${$(x0)} mají obě stejné číslo ${$(tc(p.k))} (stejný sklon), ale osu ${$(y0)} protínají v různých bodech ${$(tc(p.q))} a ${$(tc(q.q))}. Nemají žádný společný bod, a tak soustava nemá řešení.` : 'Přímky jsou rovnoběžné a různé. Nemají žádný společný bod, a tak soustava nemá řešení.',
    });
    return zaver(S, Z, 'graficka', kroky, 'zadne', undefined, undefined, false, graf);
  }
  kroky.push({ popis: `Obě rovnice popisují stejnou přímku${p ? ` ${$(`${y0} = ${primky[0].tex.split(' = ')[1]}`)}` : ''}: přímky splývají. Každý bod přímky leží na obou přímkách, a tak má soustava nekonečně mnoho řešení. ${popisNekonecne(Z.lin[0], S.nez)}` });
  return zaver(S, Z, 'graficka', kroky, 'nekonecne', undefined, undefined, false, graf);
}

export function resSoustavu(S: Soustava, metoda: MetodaS, volby: { zkouska?: boolean } = {}): ReseniS {
  switch (metoda) {
    case 'dosazovaci':
      return dosazovaci(S, volby);
    case 'scitaci':
      return scitaci(S, volby);
    case 'srovnavaci':
      return srovnavaci(S, volby);
    case 'graficka':
      return graficka(S, volby);
  }
}

// ---------------------------------------------------------------------------
// Je dvojice řešením?

export function jeReseniPostup(S: Soustava, x: Zlomek, y: Zlomek): ReseniZobrazeni & { zadaniTex: string; zaverTex: string; plati: boolean } {
  const z = zkouskaKrok(S, x, y, `Dosaď ${$(`${S.nez[0]} = ${tc(x, S.des)}`)} a ${$(`${S.nez[1]} = ${tc(y, S.des)}`)} do obou rovnic, zvlášť do levé strany (L) a zvlášť do pravé strany (P):`);
  const [a, b] = z.plati;
  const plati = a && b;
  const dv = $(texDvojice(x, y, S.des));
  return {
    kroky: [
      z,
      {
        popis: plati
          ? `Dvojice splňuje obě rovnice, a tak je ${dv} řešením soustavy.`
          : a || b
            ? `Dvojice splňuje jen ${a ? 'první' : 'druhou'} rovnici, ${a ? 'druhou' : 'první'} ne. Řešení soustavy musí splnit obě rovnice zároveň, a tak ${dv} řešením není.`
            : `Dvojice nesplňuje ani jednu rovnici, a tak ${dv} řešením soustavy není.`,
      },
    ],
    zadaniTex: texZadani(S),
    zaverTex: plati ? '\\text{Ano, je to řešení.}' : '\\text{Ne, není to řešení.}',
    plati,
  };
}

// ---------------------------------------------------------------------------
// Čtení a kontrola odpovědi [x; y]

type Dvojice = { x: Zlomek; y: Zlomek };

/** Přečte dvojici: „[2; -3]“, „2; -3“, „(2; -3)“, „x = 2, y = -3“, „y = -3; x = 2“. */
export function prectiDvojici(vstup: string, nez: [string, string] = ['x', 'y']): Dvojice | { slovy: 'zadne' | 'nekonecne' } | { chyba: string } | null {
  let s = vstup.trim().replace(/[−–]/g, '-').replace(/\s+/g, ' ');
  if (!s) return null;
  const sl = s.toLowerCase();
  if (/^(∅|\{\s*\}|nemá( řešení)?|žádné( řešení)?|zadne|nic|nema)$/.test(sl)) return { slovy: 'zadne' };
  if (/^(nekonečně( mnoho)?( řešení)?|nekonecne( mnoho)?|∞|inf)$/.test(sl)) return { slovy: 'nekonecne' };
  // zápis s rovnítky
  if (/^[a-z]\s*=/.test(s) && !/^\[/.test(s)) {
    const casti = s.split(/\s*[;,]\s*(?=[a-z]\s*=)|\s+a\s+(?=[a-z]\s*=)/);
    const h: Record<string, Zlomek> = {};
    for (const c of casti) {
      const m = c.match(/^([a-z])\s*=\s*(.+)$/);
      if (!m) return { chyba: `Napiš obě neznámé, třeba ${nez[0]} = 2, ${nez[1]} = -3, nebo dvojici [2; -3].` };
      if (!nez.includes(m[1])) return { chyba: `Neznámé jsou ${nez[0]} a ${nez[1]}.` };
      const p = precti(m[2].replace(/[;,]\s*$/, ''));
      if (!p) return { chyba: `Číslu „${m[2]}“ nerozumím. Piš třeba 3, -2, 2,5 nebo 2/3.` };
      h[m[1]] = p.hodnota;
    }
    if (!h[nez[0]] || !h[nez[1]]) return { chyba: `Napiš obě neznámé, ${nez[0]} i ${nez[1]}.` };
    return { x: zkrat(h[nez[0]]), y: zkrat(h[nez[1]]) };
  }
  s = s.replace(/^(?:\[\s*[a-z]\s*;\s*[a-z]\s*\]\s*=|k\s*=)\s*/i, '').trim();
  s = s.replace(/^\{\s*(.*)\s*\}$/, '$1').trim();
  const m = s.match(/^[[(]\s*(.*?)\s*[\])]$/);
  if (m) s = m[1];
  let casti = s.split(';');
  if (casti.length === 1) {
    const c = s.split(/,\s+/);
    if (c.length === 2) casti = c;
    else if (/,/.test(s) && !/\s/.test(s) && s.split(',').length > 2) return { chyba: 'Čísla odděl středníkem, třeba [2; -3]. Čárka je desetinná čárka.' };
    else return { chyba: 'Napiš dvě čísla oddělená středníkem, třeba [2; -3]: nejdřív x, pak y.' };
  }
  if (casti.length !== 2) return { chyba: 'Uspořádaná dvojice má dvě čísla oddělená středníkem, třeba [2; -3].' };
  const p = casti.map((c) => precti(c.trim()));
  if (!p[0] || !p[1]) return { chyba: 'Číslům nerozumím. Piš třeba [2; -3], [1,5; 2] nebo [2/3; 1].' };
  return { x: zkrat(p[0].hodnota), y: zkrat(p[1].hodnota) };
}

export function nahledDvojice(s: string, nez: [string, string] = ['x', 'y']): string | null {
  const r = prectiDvojici(s, nez);
  if (!r || 'chyba' in r) return null;
  if ('slovy' in r) return r.slovy === 'zadne' ? '\\text{soustava nemá řešení}' : '\\text{nekonečně mnoho řešení}';
  return `[${nez[0]};\\ ${nez[1]}] = ${texDvojice(r.x, r.y)}`;
}

export interface OdpovedDvojice {
  x: Zlomek;
  y: Zlomek;
  nez: [string, string];
  /** soustava (zadání), u špatné odpovědi se ukáže, kterou rovnici dvojice nesplní */
  soustava?: [string, string];
  /** u slovní úlohy: co je první a co druhé číslo */
  popisky?: [string, string];
}

export function zkontrolujDvojici(o: OdpovedDvojice, vstup: string): Hodnoceni {
  const r = prectiDvojici(vstup, o.nez);
  const [n0, n1] = o.popisky ?? o.nez;
  if (!r) return { stav: 'neplatne', zprava: o.popisky ? `Napiš dvě čísla oddělená středníkem: nejdřív ${n0}, pak ${n1}.` : `Napiš řešení jako uspořádanou dvojici, třeba [2; -3], nebo ${o.nez[0]} = 2, ${o.nez[1]} = -3.` };
  if ('chyba' in r) return { stav: 'neplatne', zprava: r.chyba };
  if ('slovy' in r) return { stav: 'spatne', zprava: `Tahle soustava má právě jedno řešení. Najdi ho a napiš ${o.popisky ? `dvě čísla: nejdřív ${n0}, pak ${n1}` : 'jako dvojici [x; y]'}.` };
  const okx = rovno(r.x, o.x);
  const oky = rovno(r.y, o.y);
  if (okx && oky) return { stav: 'spravne', zprava: 'Správně!' };
  if (rovno(r.x, o.y) && rovno(r.y, o.x)) {
    return { stav: 'spatne', zprava: o.popisky ? `Čísla jsou správná, ale v opačném pořadí. Napiš nejdřív ${n0}, pak ${n1}.` : `Čísla jsou správná, ale v opačném pořadí. V uspořádané dvojici [${o.nez[0]}; ${o.nez[1]}] je první ${o.nez[0]} a druhé ${o.nez[1]}.` };
  }
  if (okx !== oky) {
    const dobre = okx ? n0 : n1;
    const spatne = okx ? n1 : n0;
    const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
    return { stav: 'spatne', zprava: `${o.popisky ? cap(dobre) : `Neznámá ${dobre}`} je správně, ${spatne} ne. Dosaď správnou hodnotu do jedné z rovnic a dopočítej ${o.popisky ? 'druhé číslo' : spatne} znovu.` };
  }
  if (o.soustava) {
    try {
      const S = prectiSoustavu(o.soustava[0], o.soustava[1]);
      const a = splnuje(S.r[0], S.nez, r.x, r.y);
      const b = splnuje(S.r[1], S.nez, r.x, r.y);
      if (a !== b) {
        const i = a ? 1 : 0;
        const h: Hodnoty = { [S.nez[0]]: qZ(r.x), [S.nez[1]]: qZ(r.y) };
        const L = hodnotaV(S.r[i].l, h);
        const P = hodnotaV(S.r[i].p, h);
        return {
          stav: 'spatne',
          zprava: `Tvoje dvojice splňuje ${a ? 'první' : 'druhou'} rovnici, ale ne ${a ? 'druhou' : 'první'}: v ní vyjde levá strana ${$(tc(L))} a pravá ${$(tc(P))}. Řešení soustavy musí splnit obě rovnice zároveň. Zkus to znovu, nebo si nech poradit.`,
        };
      }
      return { stav: 'spatne', zprava: `${SPATNE} Zkouška ti to prozradí: dosaď svá čísla do obou rovnic.` };
    } catch (e) {
      if (!(e instanceof ChybaV)) throw e;
    }
  }
  return { stav: 'spatne', zprava: SPATNE };
}

// ---------------------------------------------------------------------------
// Zadání pro řešený příklad ve výkladu

export type ZadaniSou =
  /** řešení soustavy, např. {{ typ: 'soustava', rovnice: ['2x + y = 1', 'x - 2y = 8'], metoda: 'dosazovaci' }} */
  | { typ: 'soustava'; rovnice: [string, string]; metoda: MetodaS; zkouska?: boolean }
  /** je dvojice řešením? např. {{ typ: 'jeReseni', rovnice: ['x + y = 5', 'x - y = 1'], x: '3', y: '2' }} */
  | { typ: 'jeReseni'; rovnice: [string, string]; x: string; y: string };

export function resSou(z: ZadaniSou): { r: ReseniZobrazeni & { zadaniTex: string }; titulek: string[]; S: Soustava } {
  const S = prectiSoustavu(z.rovnice[0], z.rovnice[1]);
  switch (z.typ) {
    case 'soustava': {
      const r = resSoustavu(S, z.metoda, { zkouska: z.zkouska });
      return { r, titulek: ['vyřeš soustavu ', texZadaniRadek(S), ` ${NAZEV_METODY[z.metoda]}`], S };
    }
    case 'jeReseni': {
      const px = precti(z.x);
      const py = precti(z.y);
      if (!px || !py) throw new ChybaV('Neplatná dvojice.');
      const r = jeReseniPostup(S, px.hodnota, py.hodnota);
      return { r, titulek: ['je ', texDvojice(px.hodnota, py.hodnota, S.des), ' řešením soustavy ', texZadaniRadek(S), '?'], S };
    }
  }
}
