// Jehlan, kužel a koule (téma 2.26). Povrch pravidelného čtyřbokého jehlanu je v revidovaném RVP
// (MAT-MAT-002-ZV9-005 Splněno), objem jehlanu, kužel a koule jsou rozšíření, které školy učí
// v 9. ročníku. Knihovna počítá:
//   - pravidelný čtyřboký jehlan daný podstavnou hranou a výškou, stěnovou výškou nebo boční
//     hranou: stěnová výška a výška z Pythagorovy věty, obsah podstavy, plášť (čtyři shodné
//     trojúhelníky), povrch, objem; jehlan s obdélníkovou podstavou (dvě různé stěnové výšky);
//     objem obecného jehlanu z obsahu podstavy a výšky; výška z objemu, hrana z objemu,
//     stěnová výška a výška z povrchu;
//   - rotační kužel daný dvěma ze tří údajů poloměr (průměr), výška, strana: strana, výška
//     nebo poloměr z Pythagorovy věty, podstava, plášť π · r · s, povrch, objem; výška a poloměr
//     z objemu;
//   - kouli danou poloměrem nebo průměrem: povrch 4πr², objem 4/3 πr³, polokouli; poloměr
//     z objemu a z povrchu.
// S π počítá jako knihovna kruh.ts (3,14, 22/7, nebo π z kalkulačky): výraz drží jako násobek π
// a π dosadí až na konci. Odmocninu, která nevyjde přesně, drží nezaokrouhlenou (√61), zaokrouhlí
// se až výsledek.
//
// Pojmy, vzorce a postupy ověřeny z více zdrojů, které se shodují:
//   - Wikipedie (cs), Jehlan: „Vzdálenost vrcholu od roviny podstavy se nazývá výška jehlanu.“,
//     pravidelný čtyřboký jehlan má „čtvercovou základnu a vrchol kolmo nad průsečíkem
//     úhlopříček“, V = 1/3 · Sp · v, S = Sp + Spl, u pravidelného čtyřbokého
//     S = a · (a + √(4v² + a²)); Kužel: „Vzdálenost mezi vrcholem a podstavou podél pláště je
//     strana kužele.“, rotační kužel vznikne rotací pravoúhlého trojúhelníku kolem odvěsny,
//     V = 1/3 · π · r² · v, Spl = π · r · s, S = π · r · (r + s); Koule: S = 4πr², V = 4/3 πr³,
//     „Válec opsaný kouli má povrch i objem rovný 3/2 povrchu, resp. objemu koule.“;
//   - 1. ZŠ Lovosice, 9. ročník – 6. Jehlan, kužel, koule: jehlan a = 12 cm, v = 5 cm:
//     stěnová výška √61 ≐ 7,8 cm, S = 144 + 2 · 12 · 7,8 = 331,2 cm² (ze zaokrouhlené stěnové
//     výšky; z nezaokrouhlené 331,45 cm²), V = 240 cm³; výsledky úloh: a = 10, v = 7: Sp = 100,
//     Spl = 172, S = 272 cm², V = 233,3 cm³; obdélník 24 × 13 cm, v = 18 cm: Sp = 312 cm²,
//     Spl = 739,2 cm² (ze stěnových výšek zaokrouhlených na desetiny; přesněji 740.54 cm²),
//     V = 1 872 cm³; V = 24 dm³, a = 4 dm: v = 4,5 dm, stěnová výška 4,92 dm; V = 73,5 m³,
//     v = 7 m: Sp = 31,5 m², a ≐ 5,6 m; v = 14 dm, boční hrana 18 dm: S ≐ 772 dm²,
//     V ≐ 1 195 dm³; těžítko a = 4 cm, v = 6 cm, 8 g/cm³: 256 g; a = v, V = 243 dm³: 9 dm;
//     kužel d = 20 cm, v = 12 cm: s ≐ 15,62 cm, Sp = 314 cm², Spl = 3,14 · 10 · 15,6 =
//     489,84 cm² (ze zaokrouhlené strany), V = 1 256 cm³; V = 462 cm³, r = 7 cm: v ≐ 9 cm,
//     s ≐ 11,4 cm, Sp = 153,86 cm², Spl ≐ 250,6 cm²; V = 307,72 cm³, v = 6 cm: d = 14 cm,
//     s ≐ 9,22 cm; V = 9,42 cm³, d = 3 cm: v = 4 cm, s ≐ 4,27 cm; v = 12 cm, s = 15 cm:
//     V ≐ 1 017 cm³, S ≐ 678,2 cm²; hromada písku d = 4 m, v = 1 m: asi 4,2 m³; koule
//     d = 12 cm: V = 904,3 cm³, S = 452,16 cm²; koule V = 113,04 dm³ (r = 3 dm);
//   - materiál Jehlan, kužel (george-cockroach.cz): pojmy podstavná hrana a, výška v, stěnová
//     výška, boční hrana h, vztahy z Pythagorovy věty: a = 12 cm, v = 8 cm → stěnová výška
//     10 cm; h = 10 cm, v = 6 cm → a ≐ 11,3 cm, stěnová výška ≐ 8,24 cm; h = 10 cm, stěnová
//     výška 8 cm → a = 12 cm, v ≐ 5,3 cm; kužel S = πr² + πrs = πr(r + s), V = 1/3 πr²v,
//     s² = r² + v²;
//   - jdunastredni.cz (slovník k přijímačkám), Jehlan: „V = 1/3 · Sp · v (třetina hranolu se
//     stejnou podstavou a výškou)“, a = 6 cm, v = 4 cm: stěnová výška √(16 + 9) = 5 cm, povrch
//     36 + 4 · 15 = 96 cm², V = 48 cm³; prevedeno.cz: S = a² + 2 · a · l, l = √((a/2)² + v²),
//     a = 10, v = 12: l = 13, S = 360, V = 400;
//   - prezentace Kužel (slidetodoc.com): r = 9 cm, s = 23 cm: S = 3,14 · 9 · (9 + 23) =
//     904,32 cm²; rozvinutý plášť je kruhová výseč s poloměrem s a obloukem 2πr;
//   - pracovní list Koule (ZŠ Komenského, komenacek.cz): r = 3 cm: V = 113,04 cm³,
//     S = 113,04 cm²; S = 200,96 cm² → r = 4 cm.
// Výsledky testy porovnávají s příklady ze zdrojů (jehlan-kuzel-koule.test.ts).

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, plusR, porovnejR, r, texR, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli, type Jednotka } from './jednotky.ts';
import { ChybaO, jObsahu, prevedR, sjednot, texL, textL, type Delka } from './obsahy.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import { ChybaT, jObjemu, prectiT, tretiOdmocninaR, udajNa, zaokrouhlenaTretiOdmocnina, type ReseniT } from './telesa.ts';
import { ChybaK, hotovoK, konecK, kPi, maMist, naMist, piInfo, presnostNa, zav, type Pi } from './kruh.ts';

export class ChybaJK extends Error {}

const DVA = r(2);
const TRI = r(3);
const CTYRI = r(4);

/** Převod chyb jiných knihoven na ChybaJK. */
function chyby<T>(f: () => T): T {
  try {
    return f();
  } catch (e) {
    if (e instanceof ChybaO || e instanceof ChybaT || e instanceof ChybaK) throw new ChybaJK(e.message);
    throw e;
  }
}

/** Údaj ze zápisu: „12“, „2,5“, „3 dm“, „1 l“; číslo bez jednotky dostane jednotku jid. */
export function prectiJK(vstup: string, jid: string | undefined, druh: 'delka' | 'obsah' | 'objem' = 'delka'): Delka {
  return chyby(() => prectiT(vstup, jid, druh));
}

export interface VolbyJK {
  pi?: Pi;
  /** na kolik desetinných míst zaokrouhlit (výchozí 2) */
  mist?: number;
  /** jednotka výsledku (id), např. 'l', 'm2' */
  na?: string;
  /** kroky před výpočtem (slovní úlohy) */
  predtim?: Krok[];
}

// ---------------------------------------------------------------------------
// Délka jako mezivýsledek: přesně, nebo jako nezaokrouhlená odmocnina

/** Délka: hodnota (přesná, nebo na 20 desetinných míst), přesná druhá mocnina a zápis do výpočtu. */
export interface Del {
  x: R;
  x2: R;
  tex: string;
  presne: boolean;
}

const zDelky = (x: R): Del => ({ x, x2: kratR(x, x), tex: texR(x), presne: true });

/** Druhá odmocnina: přesně, když vyjde, jinak √x nezaokrouhlená. */
function odm(x2: R): Del {
  const o = odmocninaR(x2);
  if (o) return { x: o, x2, tex: texR(o), presne: true };
  return { x: zaokrouhlenaOdmocnina(x2, 20), x2, tex: `\\sqrt{${texR(x2)}}`, presne: false };
}

/** Konec mezivýpočtu odmocniny: „= 10“, nebo „\doteq 7{,}81“. */
const ukaz = (d: Del) => (d.presne ? '' : ` \\doteq ${texR(zaokrouhli(d.x, 2))}`);
/** Odmocninu v závorce, číslo jako v kruh.ts. */
const zz = (t: string) => (t.startsWith('\\sqrt') ? `(${t})` : zav(t));
/** Konec řetězu „= 10“ nebo „≐ 7,81“ (zaokrouhlí se znovu v závěru). */
const KONEC = / (=|\\doteq) [\d{},\\]+$/;
const NEZAOKR = ' (odmocnina nevyjde přesně, nech si ji v kalkulačce nezaokrouhlenou)';

/** Krok Pythagorovy věty: přepona ze dvou odvěsen, nebo odvěsna z přepony a odvěsny. */
function pyth(vel: string, vzorec: string, a: Del, b: Del, minus: boolean, popis: string, kroky: Krok[]): Del {
  const x2 = minus ? minusR(a.x2, b.x2) : plusR(a.x2, b.x2);
  const d = odm(x2);
  const ta = a.presne ? `${zz(a.tex)}^2` : texR(a.x2);
  const tb = b.presne ? `${zz(b.tex)}^2` : texR(b.x2);
  const zn = minus ? '-' : '+';
  kroky.push({
    popis: d.presne ? popis : popis.replace(/:$/, `${NEZAOKR}:`),
    latex: `${vel} = \\sqrt{${vzorec}} = \\sqrt{${ta} ${zn} ${tb}}${a.presne || b.presne ? ` = \\sqrt{${texR(a.x2)} ${zn} ${texR(b.x2)}}` : ''} = \\sqrt{${texR(x2)}}${d.presne ? ` = ${d.tex}` : ukaz(d)}`,
  });
  return d;
}

// ---------------------------------------------------------------------------
// Konec výpočtu: zaokrouhlení, převod jednotky

/**
 * Poslední krok výpočtu „expr = x“ (nebo ≐), převod na jednotku výsledku a zaokrouhlení až v ní.
 * pribl: výsledek je přibližný i bez zaokrouhlení (počítá se s π ≐ 3,14).
 */
function zaver(kroky: Krok[], popis: string, vel: string, expr: string, x: R, j: Jednotka | null, mist: number, zad: string, na: string | undefined, pribl: boolean): ReseniT {
  const prevod = !!(na && j && na !== j.id);
  if (prevod) {
    const cil = jednotka(na!);
    if (cil.druh !== j!.druh) throw new ChybaJK(`Výsledek je ${j!.druh === 'objem' ? 'objem' : j!.druh === 'obsah' ? 'obsah' : 'délka'}, na ${cil.text} ho převést nejde.`);
  }
  if (!prevod) {
    const z = konecK(x, mist);
    kroky.push({ popis, latex: `${expr} ${z.tex}` });
    return hotovoK(kroky, vel, z.vysl, j, zad, pribl || z.priblizne, na);
  }
  const z = konecK(x, 6);
  kroky.push({ popis, latex: `${expr} ${z.tex}` });
  const res = hotovoK(kroky, vel, z.vysl, j, zad, z.priblizne, na);
  const cil = jednotka(na!);
  let y = prevedR(z.vysl, j!, cil);
  const kr = [...res.kroky];
  let p = pribl || z.priblizne;
  if (!maMist(y, mist)) {
    const zz2 = zaokrouhli(y, mist);
    kr.push({ popis: `Výsledek zaokrouhli ${naMist(mist)}:`, latex: `${texL(y, cil)} \\doteq ${texL(zz2, cil)}` });
    y = zz2;
    p = true;
  }
  return { ...res, kroky: kr, vysl: y, zaverTex: `${vel} ${p ? '\\doteq' : '='} ${texL(y, cil)}`, priblizne: p };
}

/** kπ v LaTeXu: 400\pi, nebo \frac{175\pi}{3}, když k není konečné desetinné číslo (k = n/3). */
export function texKPi(k: R): string {
  if (maMist(k, 8)) return kPi(k);
  const n = kratR(k, TRI);
  if (!maMist(n, 8)) throw new ChybaJK('Výsledek nejde zapsat jako násobek π.');
  return `\\frac{${kPi(n)}}{3}`;
}

const DOSAZENI = (p: Pi) => (p === 'kalkulacka' ? 'Na kalkulačce použij tlačítko π a zaokrouhli až výsledek:' : `Za π dosaď přibližnou hodnotu ${piInfo(p).vete}. Výsledek je proto přibližný:`);

/** Konec výpočtu kπ: dosazení za π, převod a zaokrouhlení. */
function piZaver(kroky: Krok[], vel: string, k: R, p: Pi, j: Jednotka | null, mist: number, zad: string, na?: string, popis = DOSAZENI(p)): ReseniT {
  const P = piInfo(p);
  const x = kratR(k, P.x);
  let expr: string;
  if (p === 'kalkulacka') expr = `${vel} = ${texKPi(k)}`;
  else if (maMist(k, 8)) expr = `${vel} \\doteq ${texR(k)} \\cdot ${P.tex}`;
  else {
    const n = kratR(k, TRI);
    const nP = kratR(n, P.x);
    expr = `${vel} \\doteq \\frac{${texR(n)} \\cdot ${P.tex}}{3}${maMist(nP, 8) ? ` = \\frac{${texR(nP)}}{3}` : ''}`;
  }
  return zaver(kroky, popis, vel, expr, x, j, mist, zad, na, true);
}

/** π po dosazení do výrazu: „3{,}14“, „\frac{22}{7}“, „\pi“; rovnítko, nebo ≐. */
const piEq = (p: Pi) => (p === 'kalkulacka' ? '=' : '\\doteq');

// ---------------------------------------------------------------------------
// Jehlan

export type DanoJ = 'v' | 'vs' | 'h';
export type CoJ = 'V' | 'S' | 'Spl' | 'Sp' | 'vs' | 'v' | 'h';

const NAZEV_CO_J: Record<CoJ, string> = { V: 'objem', S: 'povrch', Spl: 'obsah pláště', Sp: 'obsah podstavy', vs: 'stěnová výška', v: 'výška', h: 'boční hrana' };
const ZNAK_DANO: Record<DanoJ, string> = { v: 'v', vs: 'v_s', h: 'h' };

const POP_VS_Z_V = (p: R) =>
  `Stěnová výška $v_s$ je výška boční stěny. Je přeponou pravoúhlého trojúhelníku, jehož odvěsny jsou výška jehlanu $v$ a úsečka od středu podstavy ke středu podstavné hrany. Ta je dlouhá jako polovina hrany, $\\frac{a}{2} = ${texR(p)}$. Podle Pythagorovy věty:`;
const POP_VS_Z_H = (p: R) =>
  `Boční stěna je rovnoramenný trojúhelník s rameny $h$. Stěnová výška ho rozdělí na dva pravoúhlé trojúhelníky s přeponou $h$ a odvěsnou $\\frac{a}{2} = ${texR(p)}$. Podle Pythagorovy věty:`;
const POP_V_Z_VS = (p: R) =>
  `Výška jehlanu je odvěsna pravoúhlého trojúhelníku, ve kterém je stěnová výška $v_s$ přeponou a druhá odvěsna je polovina podstavné hrany, $\\frac{a}{2} = ${texR(p)}$. Podle Pythagorovy věty:`;

const zadJ = (a: Delka, dano: DanoJ, X: Delka, b?: Delka) => `a = ${texL(a.x, a.j)},\\ ${b ? `b = ${texL(b.x, b.j)},\\ ` : ''}${ZNAK_DANO[dano]} = ${texL(X.x, X.j)}`;

/**
 * Pravidelný čtyřboký jehlan daný podstavnou hranou a a výškou v, stěnovou výškou v_s, nebo
 * boční hranou h. S druhou hranou b je podstavou obdélník a × b (pak jen s výškou v).
 */
export function jehlanPostup(a: Delka, dano: DanoJ, X: Delka, co: CoJ, vol: VolbyJK = {}, b?: Delka): ReseniT {
  return chyby(() => {
    const mist = vol.mist ?? 2;
    const s = sjednot(b ? [a, b, X] : [a, X]);
    const kroky: Krok[] = [...(vol.predtim ?? []), ...s.kroky];
    const j = s.j;
    const A = s.x[0];
    const zad = zadJ(a, dano, X, b);
    if (b) return obdelnikovyJehlan(A, s.x[1], s.x[2], dano, co, j, mist, zad, vol.na, kroky);
    const Xv = s.x[1];
    const pul = delR(A, DVA);
    const P = zDelky(pul);
    const jS = j && jObsahu(j);
    const Sp = kratR(A, A);
    const krokSp = () => kroky.push({ popis: 'Podstava je čtverec. Její obsah je hrana krát hrana:', latex: `S_p = a^2 = ${zz(texR(A))}^2 = ${texR(Sp)}` });
    if (co === 'Sp') {
      return zaver(kroky, 'Podstava je čtverec. Její obsah je hrana krát hrana:', 'S_p', `S_p = a^2 = ${zz(texR(A))}^2`, Sp, jS, mist, zad, vol.na, false);
    }
    // kontrola, že jehlan existuje
    if (dano === 'vs' && porovnejR(Xv, pul) <= 0) throw new ChybaJK('Stěnová výška musí být delší než polovina podstavné hrany. Takový jehlan neexistuje, zkontroluj zadání.');
    if (dano === 'h' && porovnejR(kratR(Xv, Xv), delR(kratR(A, A), DVA)) <= 0) throw new ChybaJK('Boční hrana je příliš krátká: vrchol by nebyl nad podstavou. Zkontroluj zadání.');

    // stěnová výška
    const stenova = (): Del => {
      if (dano === 'vs') return zDelky(Xv);
      if (dano === 'v') return pyth('v_s', 'v^2 + \\left(\\frac{a}{2}\\right)^2', zDelky(Xv), P, false, POP_VS_Z_V(pul), kroky);
      return pyth('v_s', 'h^2 - \\left(\\frac{a}{2}\\right)^2', zDelky(Xv), P, true, POP_VS_Z_H(pul), kroky);
    };
    // výška tělesa
    const vyska = (): Del => {
      if (dano === 'v') return zDelky(Xv);
      if (dano === 'vs') return pyth('v', 'v_s^2 - \\left(\\frac{a}{2}\\right)^2', zDelky(Xv), P, true, POP_V_Z_VS(pul), kroky);
      const vs = stenova();
      return pyth('v', 'v_s^2 - \\left(\\frac{a}{2}\\right)^2', vs, P, true, `${POP_V_Z_VS(pul)}${vs.presne ? '' : ` Za $v_s^2$ dosaď číslo pod odmocninou, $v_s^2 = ${texR(vs.x2)}$.`}`, kroky);
    };

    if (co === dano) throw new ChybaJK('Tenhle údaj je už v zadání.');
    if (co === 'vs' || co === 'h' || co === 'v') {
      // poslední Pythagorova věta je výsledek: zaokrouhlí se v závěru
      let d: Del;
      if (co === 'vs') d = dano === 'vs' ? zDelky(Xv) : stenova();
      else if (co === 'v') d = vyska();
      else {
        const vs = stenova();
        d = pyth('h', 'v_s^2 + \\left(\\frac{a}{2}\\right)^2', vs, P, false, 'Boční hrana je přepona pravoúhlého trojúhelníku s odvěsnami $v_s$ (stěnová výška) a $\\frac{a}{2}$ (polovina podstavné hrany):', kroky);
      }
      const posl = kroky.pop()!;
      const latex = posl.latex!.replace(KONEC, '');
      return zaver(kroky, posl.popis.replace(NEZAOKR, ''), co === 'vs' ? 'v_s' : co, latex, d.x, j, mist, zad, vol.na, false);
    }

    if (co === 'V') {
      const v = vyska();
      const jV = j && jObjemu(j);
      krokSp();
      const x = delR(kratR(Sp, v.x), TRI);
      return zaver(
        kroky,
        `Objem jehlanu je třetina objemu hranolu se stejnou podstavou a výškou${v.presne ? '' : '. Dosaď nezaokrouhlenou výšku'}:`,
        'V',
        `V = \\frac{1}{3} \\cdot S_p \\cdot v ${v.presne ? '=' : '\\doteq'} \\frac{1}{3} \\cdot ${texR(Sp)} \\cdot ${v.tex}`,
        x,
        jV,
        mist,
        zad,
        vol.na,
        false,
      );
    }

    // plášť a povrch
    const vs = stenova();
    const pl = kratR(kratR(DVA, A), vs.x);
    const plashtText = 'Plášť tvoří čtyři shodné rovnoramenné trojúhelníky se základnou $a$ a výškou $v_s$. Obsah jednoho je $\\frac{a \\cdot v_s}{2}$, čtyř je $2 \\cdot a \\cdot v_s$';
    if (co === 'Spl') {
      return zaver(kroky, `${plashtText}${vs.presne ? '' : '. Dosaď nezaokrouhlenou stěnovou výšku'}:`, 'S_{pl}', `S_{pl} = 4 \\cdot \\frac{a \\cdot v_s}{2} = 2 \\cdot a \\cdot v_s ${vs.presne ? '=' : '\\doteq'} 2 \\cdot ${texR(A)} \\cdot ${vs.tex}`, pl, jS, mist, zad, vol.na, false);
    }
    krokSp();
    if (vs.presne) {
      kroky.push({ popis: `${plashtText}:`, latex: `S_{pl} = 4 \\cdot \\frac{a \\cdot v_s}{2} = 2 \\cdot a \\cdot v_s = 2 \\cdot ${texR(A)} \\cdot ${vs.tex} = ${texR(pl)}` });
      return zaver(kroky, 'Povrch jehlanu je podstava a plášť:', 'S', `S = S_p + S_{pl} = ${texR(Sp)} + ${texR(pl)}`, plusR(Sp, pl), jS, mist, zad, vol.na, false);
    }
    kroky.push({ popis: `${plashtText}:`, latex: `S_{pl} = 2 \\cdot a \\cdot v_s = 2 \\cdot ${texR(A)} \\cdot ${vs.tex}${ukaz({ ...vs, x: pl })}` });
    return zaver(kroky, 'Povrch jehlanu je podstava a plášť. Plášť počítej s nezaokrouhlenou stěnovou výškou:', 'S', `S = S_p + S_{pl} \\doteq ${texR(Sp)} + 2 \\cdot ${texR(A)} \\cdot ${vs.tex}`, plusR(Sp, pl), jS, mist, zad, vol.na, false);
  });
}

/** Jehlan s obdélníkovou podstavou a × b a výškou v: dvě různé stěnové výšky. */
function obdelnikovyJehlan(A: R, B: R, Xv: R, dano: DanoJ, co: CoJ, j: Jednotka | null, mist: number, zad: string, na: string | undefined, kroky: Krok[]): ReseniT {
  if (dano !== 'v') throw new ChybaJK('Jehlan s obdélníkovou podstavou zadej podstavnými hranami a výškou.');
  if (co === 'vs' || co === 'h') throw new ChybaJK('Jehlan s obdélníkovou podstavou má dvě různé stěnové výšky. Vyber povrch, plášť nebo objem.');
  if (co === 'v') throw new ChybaJK('Výška je už v zadání.');
  const jS = j && jObsahu(j);
  const Sp = kratR(A, B);
  const pop = 'Podstava je obdélník:';
  if (co === 'Sp') return zaver(kroky, pop, 'S_p', `S_p = a \\cdot b = ${texR(A)} \\cdot ${texR(B)}`, Sp, jS, mist, zad, na, false);
  kroky.push({ popis: pop, latex: `S_p = a \\cdot b = ${texR(A)} \\cdot ${texR(B)} = ${texR(Sp)}` });
  if (co === 'V') {
    return zaver(kroky, 'Objem jehlanu je třetina objemu hranolu se stejnou podstavou a výškou:', 'V', `V = \\frac{1}{3} \\cdot S_p \\cdot v = \\frac{1}{3} \\cdot ${texR(Sp)} \\cdot ${texR(Xv)}`, delR(kratR(Sp, Xv), TRI), j && jObjemu(j), mist, zad, na, false);
  }
  const V = zDelky(Xv);
  const va = pyth('v_a', 'v^2 + \\left(\\frac{b}{2}\\right)^2', V, zDelky(delR(B, DVA)), false, `Boční stěny nad hranami $a$ mají jinou výšku než stěny nad hranami $b$. Stěnová výška $v_a$ (ke hraně $a$) je přepona pravoúhlého trojúhelníku s odvěsnami $v$ a $\\frac{b}{2} = ${texR(delR(B, DVA))}$:`, kroky);
  const vb = pyth('v_b', 'v^2 + \\left(\\frac{a}{2}\\right)^2', V, zDelky(delR(A, DVA)), false, `Stěnová výška $v_b$ (ke hraně $b$) je přepona pravoúhlého trojúhelníku s odvěsnami $v$ a $\\frac{a}{2} = ${texR(delR(A, DVA))}$:`, kroky);
  const pl = plusR(kratR(A, va.x), kratR(B, vb.x));
  const presne = va.presne && vb.presne;
  const plTex = `2 \\cdot \\frac{${texR(A)} \\cdot ${va.tex}}{2} + 2 \\cdot \\frac{${texR(B)} \\cdot ${vb.tex}}{2}`;
  const plPop = 'Plášť tvoří dvě dvojice shodných trojúhelníků: dva se základnou $a$ a výškou $v_a$, dva se základnou $b$ a výškou $v_b$';
  if (co === 'Spl') return zaver(kroky, `${plPop}${presne ? '' : '. Počítej s nezaokrouhlenými stěnovými výškami'}:`, 'S_{pl}', `S_{pl} ${presne ? '=' : '\\doteq'} ${plTex}`, pl, jS, mist, zad, na, false);
  if (presne) {
    kroky.push({ popis: `${plPop}:`, latex: `S_{pl} = ${plTex} = ${texR(pl)}` });
    return zaver(kroky, 'Povrch jehlanu je podstava a plášť:', 'S', `S = S_p + S_{pl} = ${texR(Sp)} + ${texR(pl)}`, plusR(Sp, pl), jS, mist, zad, na, false);
  }
  kroky.push({ popis: `${plPop}. Počítej s nezaokrouhlenými stěnovými výškami:`, latex: `S_{pl} \\doteq ${plTex}${ukaz({ x: pl, x2: kratR(pl, pl), tex: '', presne: false })}` });
  return zaver(kroky, 'Povrch jehlanu je podstava a plášť. Plášť ber nezaokrouhlený:', 'S', `S = S_p + S_{pl} \\doteq ${texR(Sp)} + ${plTex}`, plusR(Sp, pl), jS, mist, zad, na, false);
}

/** Objem obecného jehlanu z obsahu podstavy a výšky. */
export function objemJehlanuSpPostup(Sp: Delka, v: Delka, vol: VolbyJK = {}): ReseniT {
  return chyby(() => {
    const mist = vol.mist ?? 2;
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const S = udajNa(Sp, v.j, 'obsah', kroky);
    return zaver(
      kroky,
      'Objem jehlanu je třetina objemu hranolu se stejnou podstavou a výškou:',
      'V',
      `V = \\frac{1}{3} \\cdot S_p \\cdot v = \\frac{1}{3} \\cdot ${texR(S)} \\cdot ${texR(v.x)}`,
      delR(kratR(S, v.x), TRI),
      v.j && jObjemu(v.j),
      mist,
      `S_p = ${texL(Sp.x, Sp.j)},\\ v = ${texL(v.x, v.j)}`,
      vol.na,
      false,
    );
  });
}

/**
 * Pravidelný čtyřboký jehlan zpátky: z objemu a hrany výška, z objemu a výšky hrana, z povrchu
 * a hrany stěnová výška nebo výška.
 */
export function jehlanZpetPostup(z: 'V' | 'S', U: Delka, dano: 'a' | 'v', X: Delka, hledam: 'v' | 'a' | 'vs', vol: VolbyJK = {}): ReseniT {
  return chyby(() => {
    const mist = vol.mist ?? 2;
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const j = X.j;
    const UU = udajNa(U, j, z === 'V' ? 'objem' : 'obsah', kroky);
    const x = X.x;
    const zad = `${z} = ${texL(U.x, U.j)},\\ ${dano} = ${texL(x, j)}`;
    if (z === 'V' && dano === 'a' && hledam === 'v') {
      const Sp = kratR(x, x);
      kroky.push({ popis: 'Podstava je čtverec:', latex: `S_p = a^2 = ${zz(texR(x))}^2 = ${texR(Sp)}` });
      return zaver(kroky, 'Objem je $V = \\frac{1}{3} \\cdot S_p \\cdot v$, takže trojnásobek objemu je $S_p \\cdot v$. Výšku dostaneš, když trojnásobek objemu vydělíš obsahem podstavy:', 'v', `v = \\frac{3 \\cdot V}{S_p} = \\frac{3 \\cdot ${texR(UU)}}{${texR(Sp)}} = \\frac{${texR(kratR(TRI, UU))}}{${texR(Sp)}}`, delR(kratR(TRI, UU), Sp), j, mist, zad, vol.na, false);
    }
    if (z === 'V' && dano === 'v' && hledam === 'a') {
      const Sp = delR(kratR(TRI, UU), x);
      const hezke = maMist(Sp, 6);
      kroky.push({ popis: 'Objem je $V = \\frac{1}{3} \\cdot S_p \\cdot v$. Obsah podstavy dostaneš, když trojnásobek objemu vydělíš výškou:', latex: `S_p = \\frac{3 \\cdot V}{v} = \\frac{3 \\cdot ${texR(UU)}}{${texR(x)}}${hezke ? ` = ${texR(Sp)}` : ''}` });
      const spTex = hezke ? texR(Sp) : `\\frac{${texR(kratR(TRI, UU))}}{${texR(x)}}`;
      const d = odm(Sp);
      return zaver(kroky, `Podstava je čtverec s obsahem $a^2$. Hrana je druhá odmocnina z obsahu podstavy${d.presne ? '' : ', spočítej ji na kalkulačce'}:`, 'a', `a = \\sqrt{S_p} = \\sqrt{${spTex}}`, d.x, j, mist, zad, vol.na, false);
    }
    if (z === 'S' && dano === 'a' && (hledam === 'vs' || hledam === 'v')) {
      const Sp = kratR(x, x);
      if (porovnejR(UU, Sp) <= 0) throw new ChybaJK('Povrch musí být větší než obsah podstavy. Zkontroluj zadání.');
      const pl = minusR(UU, Sp);
      kroky.push({ popis: 'Povrch je podstava a plášť. Od povrchu odečti čtvercovou podstavu, zbude plášť:', latex: `S_{pl} = S - a^2 = ${texR(UU)} - ${zz(texR(x))}^2 = ${texR(UU)} - ${texR(Sp)} = ${texR(pl)}` });
      const vs = delR(pl, kratR(DVA, x));
      const popVs = 'Plášť jsou čtyři trojúhelníky, $S_{pl} = 2 \\cdot a \\cdot v_s$. Stěnovou výšku dostaneš dělením:';
      const latVs = `v_s = \\frac{S_{pl}}{2 \\cdot a} = \\frac{${texR(pl)}}{2 \\cdot ${texR(x)}}`;
      if (hledam === 'vs') return zaver(kroky, popVs, 'v_s', latVs, vs, j, mist, zad, vol.na, false);
      if (porovnejR(vs, delR(x, DVA)) <= 0) throw new ChybaJK('Stěnová výška vyšla kratší než polovina hrany. Takový jehlan neexistuje, zkontroluj zadání.');
      const vsH = maMist(vs, 6);
      kroky.push({ popis: popVs, latex: `${latVs} ${vsH ? `= ${texR(vs)}` : `\\doteq ${texR(zaokrouhli(vs, 2))}`}` });
      const VS = vsH ? zDelky(vs) : { x: vs, x2: kratR(vs, vs), tex: texR(vs), presne: true };
      const d = pyth('v', 'v_s^2 - \\left(\\frac{a}{2}\\right)^2', VS, zDelky(delR(x, DVA)), true, POP_V_Z_VS(delR(x, DVA)), kroky);
      const posl = kroky.pop()!;
      return zaver(kroky, posl.popis.replace(NEZAOKR, ''), 'v', posl.latex!.replace(KONEC, ''), d.x, j, mist, zad, vol.na, false);
    }
    throw new ChybaJK('Tuhle kombinaci údajů neumím. Z objemu počítám výšku (znáš hranu) nebo hranu (znáš výšku), z povrchu stěnovou výšku nebo výšku (znáš hranu).');
  });
}

// ---------------------------------------------------------------------------
// Kužel

export type CoKuzel = 'V' | 'S' | 'Spl' | 'Sp' | 's' | 'v' | 'r';

const NAZEV_CO_K: Record<CoKuzel, string> = { V: 'objem', S: 'povrch', Spl: 'obsah pláště', Sp: 'obsah podstavy', s: 'strana', v: 'výška', r: 'poloměr podstavy' };

export interface ZnameKuzel {
  r?: Delka;
  d?: Delka;
  v?: Delka;
  s?: Delka;
}

/** Rotační kužel daný dvěma ze tří údajů: poloměr (nebo průměr), výška, strana. */
export function kuzelPostup(z: ZnameKuzel, co: CoKuzel, vol: VolbyJK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const klice = (['r', 'd', 'v', 's'] as const).filter((k) => z[k]);
    if (klice.length !== 2 || (z.r && z.d)) throw new ChybaJK('Zadej dva údaje: poloměr (nebo průměr) a výšku, poloměr a stranu, nebo výšku a stranu.');
    const sj = sjednot(klice.map((k) => z[k]!));
    const kroky: Krok[] = [...(vol.predtim ?? []), ...sj.kroky];
    const j = sj.j;
    const hod: Partial<Record<'r' | 'd' | 'v' | 's', R>> = {};
    klice.forEach((k, i) => (hod[k] = sj.x[i]));
    const zad = klice.map((k) => `${k} = ${texL(z[k]!.x, z[k]!.j)}`).join(',\\ ');
    if (hod.d) {
      hod.r = delR(hod.d, DVA);
      kroky.push({ popis: 'Ve vzorcích je poloměr podstavy. Poloměr je polovina průměru:', latex: `r = \\frac{d}{2} = \\frac{${texR(hod.d)}}{2} = ${texR(hod.r)}` });
    }
    if (hod.s && hod.v && porovnejR(hod.s, hod.v) <= 0) throw new ChybaJK('Strana kužele je přepona, musí být delší než výška. Zkontroluj zadání.');
    if (hod.s && hod.r && porovnejR(hod.s, hod.r) <= 0) throw new ChybaJK('Strana kužele je přepona, musí být delší než poloměr. Zkontroluj zadání.');
    if (co === 'r' && (hod.r || z.d)) throw new ChybaJK('Poloměr znáš ze zadání.');
    if ((co === 'v' && hod.v) || (co === 's' && hod.s)) throw new ChybaJK('Tenhle údaj je už v zadání.');
    const TROJ = 'Výška, poloměr podstavy a strana kužele tvoří pravoúhlý trojúhelník. Strana je přepona.';
    let R1: Del | null = hod.r ? zDelky(hod.r) : null;
    let V1: Del | null = hod.v ? zDelky(hod.v) : null;
    let S1: Del | null = hod.s ? zDelky(hod.s) : null;
    const polomer = () => (R1 ??= pyth('r', 's^2 - v^2', S1!, V1!, true, `${TROJ} Podle Pythagorovy věty:`, kroky));
    const strana = () => (S1 ??= pyth('s', 'r^2 + v^2', polomer(), V1!, false, `${TROJ} Podle Pythagorovy věty:`, kroky));
    const vyska = () => (V1 ??= pyth('v', 's^2 - r^2', S1!, polomer(), true, `${TROJ} Podle Pythagorovy věty:`, kroky));
    const jS = j && jObsahu(j);

    if (co === 'r' || co === 's' || co === 'v') {
      const d = co === 'r' ? polomer() : co === 's' ? strana() : vyska();
      const posl = kroky.pop()!;
      return zaver(kroky, posl.popis.replace(NEZAOKR, ''), co, posl.latex!.replace(KONEC, ''), d.x, j, mist, zad, vol.na, false);
    }
    const rr = polomer();
    const r2 = rr.x2;
    const krokSp = () => kroky.push({ popis: 'Podstava kužele je kruh:', latex: `S_p = \\pi \\cdot r^2 = \\pi \\cdot ${zz(rr.tex)}^2 = ${kPi(r2)}` });
    if (co === 'Sp') {
      krokSp();
      return piZaver(kroky, 'S_p', r2, p, jS, mist, zad, vol.na);
    }
    if (co === 'V') {
      const vv = vyska();
      const jV = j && jObjemu(j);
      if (vv.presne) {
        const k = delR(kratR(r2, vv.x), TRI);
        kroky.push({
          popis: 'Objem kužele je třetina objemu válce se stejnou podstavou a výškou:',
          latex: `V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot v = \\frac{1}{3} \\cdot \\pi \\cdot ${zz(rr.tex)}^2 \\cdot ${texR(vv.x)} = ${texKPi(k)}`,
        });
        return piZaver(kroky, 'V', k, p, jV, mist, zad, vol.na);
      }
      const x = delR(kratR(kratR(P.x, r2), vv.x), TRI);
      return zaver(kroky, `Objem kužele je třetina objemu válce se stejnou podstavou a výškou. Dosaď nezaokrouhlenou výšku${p === 'kalkulacka' ? '' : `, za π dosaď ${P.vete}`}:`, 'V', `V = \\frac{1}{3} \\cdot \\pi \\cdot r^2 \\cdot v ${piEq(p)} \\frac{1}{3} \\cdot ${P.tex} \\cdot ${texR(r2)} \\cdot ${vv.tex}`, x, jV, mist, zad, vol.na, true);
    }
    const ss = strana();
    const plText = 'Rozvinutý plášť je kruhová výseč s poloměrem $s$. Jeho obsah je $S_{pl} = \\pi \\cdot r \\cdot s$';
    if (rr.presne && ss.presne) {
      const kPl = kratR(rr.x, ss.x);
      if (co === 'Spl') {
        kroky.push({ popis: `${plText}:`, latex: `S_{pl} = \\pi \\cdot r \\cdot s = \\pi \\cdot ${texR(rr.x)} \\cdot ${texR(ss.x)} = ${kPi(kPl)}` });
        return piZaver(kroky, 'S_{pl}', kPl, p, jS, mist, zad, vol.na);
      }
      krokSp();
      kroky.push({ popis: `${plText}:`, latex: `S_{pl} = \\pi \\cdot r \\cdot s = \\pi \\cdot ${texR(rr.x)} \\cdot ${texR(ss.x)} = ${kPi(kPl)}` });
      const k = plusR(r2, kPl);
      kroky.push({ popis: 'Povrch kužele je podstava a plášť:', latex: `S = S_p + S_{pl} = ${kPi(r2)} + ${kPi(kPl)} = ${kPi(k)}` });
      return piZaver(kroky, 'S', k, p, jS, mist, zad, vol.na);
    }
    const rs = kratR(rr.x, ss.x);
    const piPop = p === 'kalkulacka' ? 'π vezmi z kalkulačky' : `za π dosaď ${P.vete}`;
    if (co === 'Spl') {
      return zaver(kroky, `${plText}. Počítej s nezaokrouhlenými délkami, ${piPop}:`, 'S_{pl}', `S_{pl} = \\pi \\cdot r \\cdot s ${piEq(p)} ${P.tex} \\cdot ${rr.tex} \\cdot ${ss.tex}`, kratR(P.x, rs), jS, mist, zad, vol.na, true);
    }
    krokSp();
    return zaver(
      kroky,
      `Povrch kužele je podstava a plášť $\\pi \\cdot r \\cdot s$. Počítej s nezaokrouhlenými délkami, ${piPop}:`,
      'S',
      `S = \\pi \\cdot r^2 + \\pi \\cdot r \\cdot s ${piEq(p)} ${P.tex} \\cdot ${texR(r2)} + ${P.tex} \\cdot ${rr.tex} \\cdot ${ss.tex}`,
      kratR(P.x, plusR(r2, rs)),
      jS,
      mist,
      zad,
      vol.na,
      true,
    );
  });
}

/** Obsah podstavy kπ vyčíslený: „S_p = 49π ≐ 49 · 3,14 = 153,86“; vrátí hodnotu a zápis do dalšího výpočtu. */
function vycisliPi(vel: string, k: R, p: Pi, popis: string, kroky: Krok[]): { x: R; tex: string } {
  const P = piInfo(p);
  const x = kratR(k, P.x);
  if (p === 'kalkulacka') return { x, tex: kPi(k) };
  if (maMist(x, 6)) {
    kroky.push({ popis: `${popis} Za π dosaď ${P.vete}:`, latex: `${vel} = ${kPi(k)} \\doteq ${texR(k)} \\cdot ${P.tex} = ${texR(x)}` });
    return { x, tex: texR(x) };
  }
  return { x, tex: `${texR(k)} \\cdot ${P.tex}` };
}

/** Poloměr z obsahu kruhu Sp (přesně, nebo výraz spTex): r² = Sp : π, r = √(r²). */
function polomerZKruhu(Sp: R, spTex: string, p: Pi, kroky: Krok[], uvod: string): { d: Del; latex: string; popis: string } {
  const P = piInfo(p);
  const r2 = delR(Sp, P.x);
  if (p !== 'kalkulacka' && maMist(r2, 6) && maMist(Sp, 6)) {
    kroky.push({ popis: `${uvod} Za π dosaď ${P.vete}:`, latex: `r^2 = \\frac{S_p}{\\pi} \\doteq \\frac{${spTex}}{${P.tex}} = ${texR(r2)}` });
    const d = odm(r2);
    return { d, latex: `r = \\sqrt{${texR(r2)}}`, popis: d.presne ? 'Které číslo na druhou dá tento výsledek?' : 'Poloměr je druhá odmocnina, spočítej ji na kalkulačce:' };
  }
  const d = { ...odm(r2), presne: false };
  return { d, latex: `r = \\sqrt{\\frac{S_p}{\\pi}} ${piEq(p)} \\sqrt{\\frac{${spTex}}{${P.tex}}}`, popis: `${uvod}${p === 'kalkulacka' ? '' : ` Za π dosaď ${P.vete}.`} Poloměr je druhá odmocnina:` };
}

/** Kužel zpátky: z objemu a poloměru (průměru) výška, z objemu a výšky poloměr nebo průměr. */
export function kuzelZObjemuPostup(U: Delka, dano: 'r' | 'd' | 'v', X: Delka, hledam: 'v' | 'r' | 'd', vol: VolbyJK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const j = X.j;
    const UU = udajNa(U, j, 'objem', kroky);
    const zad = `V = ${texL(U.x, U.j)},\\ ${dano} = ${texL(X.x, j)}`;
    const tri = kratR(TRI, UU);
    if (dano !== 'v') {
      if (hledam !== 'v') throw new ChybaJK('Z objemu a poloměru počítám výšku kužele.');
      let rx = X.x;
      if (dano === 'd') {
        rx = delR(X.x, DVA);
        kroky.push({ popis: 'Poloměr podstavy je polovina průměru:', latex: `r = \\frac{d}{2} = \\frac{${texR(X.x)}}{2} = ${texR(rx)}` });
      }
      const r2 = kratR(rx, rx);
      kroky.push({ popis: 'Podstava je kruh:', latex: `S_p = \\pi \\cdot r^2 = \\pi \\cdot ${zz(texR(rx))}^2 = ${kPi(r2)}` });
      const h = vycisliPi('S_p', r2, p, 'Obsah podstavy vyčísli.', kroky);
      return zaver(kroky, `Objem je $V = \\frac{1}{3} \\cdot S_p \\cdot v$, takže $S_p \\cdot v$ je trojnásobek objemu. Výšku dostaneš, když trojnásobek objemu vydělíš obsahem podstavy${p === 'kalkulacka' ? '. π vezmi z kalkulačky' : ''}:`, 'v', `v = \\frac{3 \\cdot V}{S_p} ${piEq(p)} \\frac{3 \\cdot ${texR(UU)}}{${h.tex}} = \\frac{${texR(tri)}}{${h.tex}}`, delR(tri, h.x), j, mist, zad, vol.na, true);
    }
    if (hledam === 'v') throw new ChybaJK('Výšku znáš ze zadání.');
    const Sp = delR(tri, X.x);
    const hezke = maMist(Sp, 6);
    if (hezke) kroky.push({ popis: 'Objem je $V = \\frac{1}{3} \\cdot S_p \\cdot v$. Obsah podstavy dostaneš, když trojnásobek objemu vydělíš výškou:', latex: `S_p = \\frac{3 \\cdot V}{v} = \\frac{3 \\cdot ${texR(UU)}}{${texR(X.x)}} = ${texR(Sp)}` });
    const rr = hezke
      ? polomerZKruhu(Sp, texR(Sp), p, kroky, 'Podstava je kruh, $S_p = \\pi \\cdot r^2$. Když obsah podstavy vydělíš číslem π, dostaneš $r^2$.')
      : {
          d: { ...odm(delR(Sp, P.x)), presne: false },
          latex: `r = \\sqrt{\\frac{3 \\cdot V}{\\pi \\cdot v}} ${piEq(p)} \\sqrt{\\frac{3 \\cdot ${texR(UU)}}{${P.tex} \\cdot ${texR(X.x)}}}`,
          popis: `Obsah podstavy je $\\pi \\cdot r^2$, takže $r^2 = \\frac{3 \\cdot V}{\\pi \\cdot v}$. Poloměr je druhá odmocnina${p === 'kalkulacka' ? '' : `, za π dosaď ${P.vete}`}:`,
        };
    if (hledam === 'r') return zaver(kroky, rr.popis, 'r', rr.latex, rr.d.x, j, mist, zad, vol.na, true);
    // průměr: poloměr jako mezivýsledek
    if (rr.d.presne) kroky.push({ popis: rr.popis, latex: `${rr.latex} = ${rr.d.tex}` });
    else kroky.push({ popis: rr.popis.replace(/:$/, ' (v kalkulačce si ho nech nezaokrouhlený):'), latex: `${rr.latex} \\doteq ${texR(zaokrouhli(rr.d.x, 2))}` });
    return zaver(kroky, 'Průměr je dvakrát poloměr:', 'd', `d = 2 \\cdot r ${rr.d.presne ? '=' : '\\doteq'} 2 \\cdot ${rr.d.presne ? texR(rr.d.x) : texR(zaokrouhli(rr.d.x, 6))}`, kratR(DVA, rr.d.presne ? rr.d.x : zaokrouhli(rr.d.x, 6)), j, mist, zad, vol.na, true);
  });
}

// ---------------------------------------------------------------------------
// Koule

export type CoKoule = 'V' | 'S' | 'Vpol' | 'Spol' | 'Skop';

const NAZEV_CO_KO: Record<CoKoule, string> = { V: 'objem koule', S: 'povrch koule', Vpol: 'objem polokoule', Spol: 'povrch polokoule (i s rovnou podstavou)', Skop: 'obsah kopule (zakřivené části polokoule)' };

/** Koule (nebo polokoule) daná poloměrem nebo průměrem. */
export function koulePostup(dano: 'r' | 'd', X: Delka, co: CoKoule, vol: VolbyJK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const j = X.j;
    let rx = X.x;
    const zad = `${dano} = ${texL(X.x, j)}`;
    if (dano === 'd') {
      rx = delR(X.x, DVA);
      kroky.push({ popis: 'Ve vzorcích je poloměr koule. Poloměr je polovina průměru:', latex: `r = \\frac{d}{2} = \\frac{${texR(X.x)}}{2} = ${texR(rx)}` });
    }
    const r2 = kratR(rx, rx);
    const r3 = kratR(r2, rx);
    const rt = zz(texR(rx));
    if (co === 'V' || co === 'Vpol') {
      const k = delR(kratR(CTYRI, r3), TRI);
      kroky.push({ popis: 'Objem koule je čtyři třetiny π krát poloměr na třetí:', latex: `V = \\frac{4}{3} \\cdot \\pi \\cdot r^3 = \\frac{4}{3} \\cdot \\pi \\cdot ${rt}^3 = ${texKPi(k)}` });
      const jV = j && jObjemu(j);
      if (co === 'V') return piZaver(kroky, 'V', k, p, jV, mist, zad, vol.na);
      const kp = delR(k, DVA);
      kroky.push({ popis: 'Polokoule je polovina koule:', latex: `V_{pol} = \\frac{V}{2} = ${texKPi(kp)}` });
      return piZaver(kroky, 'V_{pol}', kp, p, jV, mist, zad, vol.na);
    }
    const jS = j && jObsahu(j);
    const k = kratR(CTYRI, r2);
    kroky.push({ popis: 'Povrch koule jsou čtyři obsahy kruhu se stejným poloměrem:', latex: `S = 4 \\cdot \\pi \\cdot r^2 = 4 \\cdot \\pi \\cdot ${rt}^2 = ${kPi(k)}` });
    if (co === 'S') return piZaver(kroky, 'S', k, p, jS, mist, zad, vol.na);
    const kk = kratR(DVA, r2);
    kroky.push({ popis: 'Kopule je polovina kulové plochy:', latex: `S_{k} = \\frac{S}{2} = 2 \\cdot \\pi \\cdot r^2 = ${kPi(kk)}` });
    if (co === 'Skop') return piZaver(kroky, 'S_{k}', kk, p, jS, mist, zad, vol.na);
    const kc = plusR(kk, r2);
    kroky.push({ popis: 'Polokoule má ještě rovnou podstavu, kruh $\\pi \\cdot r^2$:', latex: `S_{pol} = 2 \\cdot \\pi \\cdot r^2 + \\pi \\cdot r^2 = ${kPi(kk)} + ${kPi(r2)} = ${kPi(kc)}` });
    return piZaver(kroky, 'S_{pol}', kc, p, jS, mist, zad, vol.na);
  });
}

/** Poloměr (nebo průměr) koule z objemu, nebo z povrchu. */
export function kouleZpetPostup(z: 'V' | 'S', U: Delka, hledam: 'r' | 'd', jid: string | undefined, vol: VolbyJK = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    // jednotka délky: z jednotky údaje (cm³ → cm, l → dm, cm² → cm), nebo zadaná
    const j = U.j ? jDelkyZ(U.j) : jid ? prectiT('1', jid).j : null;
    const UU = udajNa(U, j, z === 'V' ? 'objem' : 'obsah', kroky);
    const zad = `${z} = ${texL(U.x, U.j)}`;
    let d: Del;
    let latex: string;
    let popis: string;
    if (z === 'S') {
      const r2 = delR(UU, kratR(CTYRI, P.x));
      const jm = kratR(CTYRI, P.x);
      if (p !== 'kalkulacka' && maMist(r2, 6)) {
        kroky.push({ popis: `Povrch je $S = 4 \\cdot \\pi \\cdot r^2$. Když ho vydělíš součinem $4 \\cdot \\pi$, dostaneš $r^2$. Za π dosaď ${P.vete}:`, latex: `r^2 = \\frac{S}{4 \\cdot \\pi} \\doteq \\frac{${texR(UU)}}{4 \\cdot ${P.tex}} = \\frac{${texR(UU)}}{${texR(jm)}} = ${texR(r2)}` });
        d = odm(r2);
        latex = `r = \\sqrt{${texR(r2)}}`;
        popis = d.presne ? 'Které číslo na druhou dá tento výsledek?' : 'Poloměr je druhá odmocnina, spočítej ji na kalkulačce:';
      } else {
        d = { ...odm(r2), presne: false };
        latex = `r = \\sqrt{\\frac{S}{4 \\cdot \\pi}} ${piEq(p)} \\sqrt{\\frac{${texR(UU)}}{4 \\cdot ${P.tex}}}`;
        popis = `Povrch je $S = 4 \\cdot \\pi \\cdot r^2$. Vyděl ho součinem $4 \\cdot \\pi$ a odmocni${p === 'kalkulacka' ? '' : `, za π dosaď ${P.vete}`}:`;
      }
    } else {
      const jm = kratR(CTYRI, P.x);
      const r3 = delR(kratR(TRI, UU), jm);
      const o = tretiOdmocninaR(r3);
      if (p !== 'kalkulacka' && maMist(r3, 6)) {
        kroky.push({ popis: `Objem je $V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$. Vynásob ho třemi a vyděl součinem $4 \\cdot \\pi$, dostaneš $r^3$. Za π dosaď ${P.vete}:`, latex: `r^3 = \\frac{3 \\cdot V}{4 \\cdot \\pi} \\doteq \\frac{3 \\cdot ${texR(UU)}}{4 \\cdot ${P.tex}} = \\frac{${texR(kratR(TRI, UU))}}{${texR(jm)}} = ${texR(r3)}` });
        latex = `r = \\sqrt[3]{${texR(r3)}}`;
        if (o) {
          d = { x: o, x2: kratR(o, o), tex: texR(o), presne: true };
          popis = 'Které číslo na třetí dá tento výsledek? Zkoušej, nebo použij třetí odmocninu:';
        } else {
          d = { x: zaokrouhlenaTretiOdmocnina(r3, 20), x2: r(0), tex: '', presne: false };
          popis = 'Poloměr je třetí odmocnina, spočítej ji na kalkulačce:';
        }
      } else {
        d = { x: zaokrouhlenaTretiOdmocnina(r3, 20), x2: r(0), tex: '', presne: false };
        latex = `r = \\sqrt[3]{\\frac{3 \\cdot V}{4 \\cdot \\pi}} ${piEq(p)} \\sqrt[3]{\\frac{3 \\cdot ${texR(UU)}}{4 \\cdot ${P.tex}}}`;
        popis = `Objem je $V = \\frac{4}{3} \\cdot \\pi \\cdot r^3$. Vynásob ho třemi, vyděl součinem $4 \\cdot \\pi$ a spočítej třetí odmocninu${p === 'kalkulacka' ? '' : `, za π dosaď ${P.vete}`}:`;
      }
    }
    if (hledam === 'r') return zaver(kroky, popis, 'r', latex, d.x, j, mist, zad, vol.na, true);
    if (d.presne) kroky.push({ popis, latex: `${latex} = ${texR(d.x)}` });
    else kroky.push({ popis: popis.replace(/:$/, ' (v kalkulačce si ho nech nezaokrouhlený):'), latex: `${latex} \\doteq ${texR(zaokrouhli(d.x, 2))}` });
    const rx = d.presne ? d.x : zaokrouhli(d.x, 6);
    return zaver(kroky, 'Průměr je dvakrát poloměr:', 'd', `d = 2 \\cdot r ${d.presne ? '=' : '\\doteq'} 2 \\cdot ${texR(rx)}`, kratR(DVA, rx), j, mist, zad, vol.na, true);
  });
}

/** Jednotka délky k jednotce obsahu nebo objemu: cm² → cm, cm³ → cm, l → dm, ml → cm. */
function jDelkyZ(j: Jednotka): Jednotka {
  if (j.id === 'l') return jednotka('dm');
  if (j.id === 'ml') return jednotka('cm');
  if (j.id === 'hl') return jednotka('dm');
  const id = j.id.replace(/[23]$/, '');
  if (!['mm', 'cm', 'dm', 'm'].includes(id)) throw new ChybaJK(`S jednotkou ${j.text} tady nepočítám. Použij cm², cm³, litry …`);
  return jednotka(id);
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí ObrazekTeleso.tsx)

export interface ObrazekJehlanu {
  /** podstavné hrany v jednotkách obrázku (b jen u obdélníkové podstavy) a výška */
  a: number;
  b?: number;
  v: number;
  popisA?: string;
  popisB?: string;
  popisV?: string;
  popisVs?: string;
  popisH?: string;
  /** popisek doprostřed (V = ?, S = ?) */
  obsah?: string;
  /** zvýraznit pravoúhlý trojúhelník: výška + stěnová výška, nebo stěnová výška + boční hrana */
  trojuhelnik?: 'vs' | 'h';
  /** zvýraznit plášť */
  plast?: boolean;
}

export interface ObrazekSiteJehlanu {
  a: number;
  b?: number;
  /** stěnové výšky (ke hraně a, ke hraně b) */
  vs: number;
  vsB?: number;
  popisA?: string;
  popisB?: string;
  popisVs?: string;
  /** bez podstavy (jen plášť, třeba střecha) */
  bezPodstavy?: boolean;
}

export interface ObrazekKuzele {
  r: number;
  v: number;
  popisR?: string;
  popisD?: string;
  popisV?: string;
  popisS?: string;
  obsah?: string;
  /** zvýraznit pravoúhlý trojúhelník r, v, s */
  trojuhelnik?: boolean;
  /** špičkou dolů (kornout), případně s náplní do výšky voda */
  dolu?: boolean;
  voda?: number;
  plast?: boolean;
}

export interface ObrazekSiteKuzele {
  r: number;
  s: number;
  popisR?: string;
  popisS?: string;
  /** jen plášť (kornout, stříška) */
  bezPodstavy?: boolean;
}

export interface ObrazekKoule {
  r: number;
  popisR?: string;
  popisD?: string;
  obsah?: string;
  /** jen polokoule (kopule, miska) */
  polokoule?: boolean;
}

/** Obrázky, které umí knihovna přidat k zadání nebo ke kroku. */
export interface ObrazekJKK {
  jehlan?: ObrazekJehlanu;
  sitJehlanu?: ObrazekSiteJehlanu;
  kuzel?: ObrazekKuzele;
  sitKuzele?: ObrazekSiteKuzele;
  koule?: ObrazekKoule;
}

const num = (x: R) => Number(x.c) / Number(x.j);
const OTAZKA: Record<string, string> = { V: 'V = ?', S: 'S = ?', Spl: 'Sₚₗ = ?', Vpol: 'V = ?', Spol: 'S = ?', Skop: 'S = ?' };

/** Obrázek jehlanu a jeho sítě z údajů (čísla v libovolné stejné jednotce). */
export function obrazekJehlanu(a: number, dano: DanoJ, x: number, popisy: { a: string; x: string; b?: string }, co?: CoJ, b?: number): { jehlan: ObrazekJehlanu; sit: ObrazekSiteJehlanu } {
  const pul = a / 2;
  let v: number;
  let vs: number;
  if (b !== undefined) {
    v = x;
    vs = Math.hypot(v, b / 2);
  } else if (dano === 'v') {
    v = x;
    vs = Math.hypot(v, pul);
  } else if (dano === 'vs') {
    vs = x;
    v = Math.sqrt(Math.max(vs * vs - pul * pul, 0.01));
  } else {
    vs = Math.sqrt(Math.max(x * x - pul * pul, 0.01));
    v = Math.sqrt(Math.max(vs * vs - pul * pul, 0.01));
  }
  const otazka = (c: CoJ) => (c === 'vs' ? 'v_s = ?' : c === 'v' ? 'v = ?' : c === 'h' ? 'h = ?' : undefined);
  const q = co ? otazka(co) : undefined;
  return {
    jehlan: {
      a,
      b,
      v,
      popisA: popisy.a,
      popisB: popisy.b,
      popisV: dano === 'v' ? popisy.x : co === 'v' ? q : undefined,
      popisVs: dano === 'vs' ? popisy.x : co === 'vs' ? q : undefined,
      popisH: dano === 'h' ? popisy.x : co === 'h' ? q : undefined,
      obsah: co ? OTAZKA[co] : undefined,
      // pravoúhlý trojúhelník jen tam, kde se počítá Pythagorovou větou
      trojuhelnik: b !== undefined ? undefined : dano === 'h' || co === 'h' ? 'h' : (dano === 'v' && (co === 'S' || co === 'Spl' || co === 'vs')) || (dano === 'vs' && (co === 'V' || co === 'v')) ? 'vs' : undefined,
      plast: co === 'Spl',
    },
    sit: { a, b, vs, vsB: b !== undefined ? Math.hypot(v, a / 2) : undefined, popisA: 'a', popisB: b !== undefined ? 'b' : undefined, popisVs: 'v_s' },
  };
}

/** Obrázek kužele z poloměru (nebo průměru) a výšky nebo strany. */
export function obrazekKuzele(z: { r?: number; v?: number; s?: number }, popisy: { r?: string; d?: string; v?: string; s?: string }, co?: CoKuzel): { kuzel: ObrazekKuzele; sit: ObrazekSiteKuzele } {
  let rr = z.r;
  let v = z.v;
  let s = z.s;
  if (rr === undefined) rr = Math.sqrt(Math.max(s! * s! - v! * v!, 0.01));
  if (v === undefined) v = Math.sqrt(Math.max(s! * s! - rr * rr, 0.01));
  if (s === undefined) s = Math.hypot(rr, v);
  const q = (c: string) => `${c} = ?`;
  return {
    kuzel: {
      r: rr,
      v,
      popisR: popisy.r ?? (co === 'r' ? q('r') : undefined),
      popisD: popisy.d,
      popisV: popisy.v ?? (co === 'v' ? q('v') : undefined),
      popisS: popisy.s ?? (co === 's' ? q('s') : undefined),
      obsah: co ? OTAZKA[co] : undefined,
      trojuhelnik: co === 's' || co === 'v' || co === 'r' || (co === 'S' && !!z.v && !z.s) || (co === 'Spl' && !!z.v && !z.s) || (co === 'V' && !!z.s && !z.v) || (!!z.s && !!z.v),
      plast: co === 'Spl',
    },
    sit: { r: rr, s, popisR: 'r', popisS: 's' },
  };
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

type Spol = { pi?: Pi; jednotka?: string; na?: string; mist?: number };

export type ZadaniJKK =
  | ({ typ: 'jehlan'; a: string; b?: string; dano: DanoJ; x: string; co: CoJ } & Spol)
  | ({ typ: 'jehlanSp'; Sp: string; v: string } & Spol)
  | ({ typ: 'jehlanZpet'; z: 'V' | 'S'; U: string; dano: 'a' | 'v'; x: string; hledam: 'v' | 'a' | 'vs' } & Spol)
  | ({ typ: 'kuzel'; r?: string; d?: string; v?: string; s?: string; co: CoKuzel; dolu?: boolean } & Spol)
  | ({ typ: 'kuzelZpet'; V: string; dano: 'r' | 'd' | 'v'; x: string; hledam: 'v' | 'r' | 'd' } & Spol)
  | ({ typ: 'koule'; dano: 'r' | 'd'; x: string; co: CoKoule } & Spol)
  | ({ typ: 'kouleZpet'; z: 'V' | 'S'; U: string; hledam: 'r' | 'd' } & Spol);

const PI_TITULEK: Record<Pi, string> = { '3,14': ', \\pi \\doteq 3{,}14', '22/7': ', \\pi \\doteq \\frac{22}{7}', kalkulacka: '' };

/** Údaje ve stejné jednotce jako čísla (pro obrázek). */
function cisla(d: Delka[]): number[] {
  return chyby(() => sjednot(d)).x.map(num);
}

/** Řešení zadání s titulkem a obrázkem (pro řešené příklady a kalkulačku). */
export function resJKK(z: ZadaniJKK): { r: ReseniT; titulek: string[]; obrazek?: ObrazekJKK } {
  return chyby(() => resJKK_(z));
}

function resJKK_(z: ZadaniJKK): { r: ReseniT; titulek: string[]; obrazek?: ObrazekJKK } {
  const vol: VolbyJK = { pi: z.pi, na: z.na, mist: z.mist };
  const pt = PI_TITULEK[z.pi ?? '3,14'];
  const D = (s: string | undefined, co: string, druh: 'delka' | 'obsah' | 'objem' = 'delka') => {
    if (!s?.trim()) throw new ChybaJK(`Vyplň ${co}.`);
    return prectiT(s, z.jednotka, druh);
  };
  const L = (d: Delka) => textL(d.x, d.j);
  switch (z.typ) {
    case 'jehlan': {
      const a = D(z.a, 'podstavnou hranu a');
      const b = z.b?.trim() ? D(z.b, 'hranu b') : undefined;
      const X = D(z.x, z.dano === 'v' ? 'výšku v' : z.dano === 'vs' ? 'stěnovou výšku' : 'boční hranu h');
      const res = jehlanPostup(a, z.dano, X, z.co, vol, b);
      const n = cisla(b ? [a, b, X] : [a, X]);
      const ob = obrazekJehlanu(n[0], z.dano, b ? n[2] : n[1], { a: `a = ${L(a)}`, b: b ? `b = ${L(b)}` : undefined, x: `${z.dano === 'vs' ? 'v_s' : z.dano} = ${L(X)}` }, z.co, b ? n[1] : undefined);
      return { r: res, titulek: [`${NAZEV_CO_J[z.co]} ${b ? 'jehlanu s obdélníkovou podstavou' : 'pravidelného čtyřbokého jehlanu'}, když `, res.zadaniTex], obrazek: { jehlan: ob.jehlan } };
    }
    case 'jehlanSp': {
      const Sp = D(z.Sp, 'obsah podstavy', 'obsah');
      const v = D(z.v, 'výšku v');
      const res = objemJehlanuSpPostup(Sp, v, vol);
      const vn = num(v.x);
      return { r: res, titulek: ['objem jehlanu, když ', res.zadaniTex], obrazek: { jehlan: { a: vn * 0.9, v: vn, popisV: `v = ${L(v)}`, obsah: 'V = ?' } } };
    }
    case 'jehlanZpet': {
      const U = D(z.U, z.z === 'V' ? 'objem V' : 'povrch S', z.z === 'V' ? 'objem' : 'obsah');
      const X = D(z.x, z.dano === 'a' ? 'podstavnou hranu a' : 'výšku v');
      const res = jehlanZpetPostup(z.z, U, z.dano, X, z.hledam, vol);
      const xn = num(X.x);
      const jeh: ObrazekJehlanu =
        z.dano === 'a'
          ? { a: xn, v: xn * 0.9, popisA: `a = ${L(X)}`, popisV: z.hledam === 'v' ? 'v = ?' : undefined, popisVs: z.hledam === 'vs' ? 'v_s = ?' : undefined, trojuhelnik: z.hledam === 'v' && z.z === 'S' ? 'vs' : undefined }
          : { a: xn * 1.1, v: xn, popisA: 'a = ?', popisV: `v = ${L(X)}` };
      const nazev = z.hledam === 'v' ? 'výška' : z.hledam === 'a' ? 'podstavná hrana' : 'stěnová výška';
      return { r: res, titulek: [`${nazev} pravidelného čtyřbokého jehlanu, když `, res.zadaniTex], obrazek: { jehlan: jeh } };
    }
    case 'kuzel': {
      const zn: ZnameKuzel = {};
      const pop: { r?: string; d?: string; v?: string; s?: string } = {};
      for (const k of ['r', 'd', 'v', 's'] as const) {
        const s = z[k];
        if (s?.trim()) {
          zn[k] = prectiT(s, z.jednotka);
          pop[k] = `${k} = ${L(zn[k]!)}`;
        }
      }
      const res = kuzelPostup(zn, z.co, vol);
      const klice = (['r', 'd', 'v', 's'] as const).filter((k) => zn[k]);
      const n = cisla(klice.map((k) => zn[k]!));
      const c: { r?: number; v?: number; s?: number } = {};
      klice.forEach((k, i) => (k === 'd' ? (c.r = n[i] / 2) : (c[k] = n[i])));
      const ob = obrazekKuzele(c, pop, z.co);
      return { r: res, titulek: [`${NAZEV_CO_K[z.co]} rotačního kužele, když `, `${res.zadaniTex}${z.co === 'r' || z.co === 's' || z.co === 'v' ? '' : pt}`], obrazek: { kuzel: { ...ob.kuzel, dolu: z.dolu } } };
    }
    case 'kuzelZpet': {
      const U = D(z.V, 'objem V', 'objem');
      const X = D(z.x, z.dano === 'v' ? 'výšku v' : z.dano === 'r' ? 'poloměr r' : 'průměr d');
      const res = kuzelZObjemuPostup(U, z.dano, X, z.hledam, vol);
      const xn = num(X.x);
      const kz: ObrazekKuzele = z.dano === 'v' ? { r: xn * 0.6, v: xn, popisV: `v = ${L(X)}`, popisR: z.hledam === 'r' ? 'r = ?' : undefined, popisD: z.hledam === 'd' ? 'd = ?' : undefined } : { r: z.dano === 'r' ? xn : xn / 2, v: (z.dano === 'r' ? xn : xn / 2) * 1.5, popisR: z.dano === 'r' ? `r = ${L(X)}` : undefined, popisD: z.dano === 'd' ? `d = ${L(X)}` : undefined, popisV: 'v = ?' };
      return { r: res, titulek: [`${z.hledam === 'v' ? 'výška' : z.hledam === 'r' ? 'poloměr podstavy' : 'průměr podstavy'} kužele, když `, `${res.zadaniTex}${pt}`], obrazek: { kuzel: kz } };
    }
    case 'koule': {
      const X = D(z.x, z.dano === 'r' ? 'poloměr r' : 'průměr d');
      const res = koulePostup(z.dano, X, z.co, vol);
      const xn = num(X.x);
      return {
        r: res,
        titulek: [`${NAZEV_CO_KO[z.co]}, když `, `${res.zadaniTex}${pt}`],
        obrazek: { koule: { r: z.dano === 'r' ? xn : xn / 2, popisR: z.dano === 'r' ? `r = ${L(X)}` : undefined, popisD: z.dano === 'd' ? `d = ${L(X)}` : undefined, obsah: OTAZKA[z.co], polokoule: z.co !== 'V' && z.co !== 'S' } },
      };
    }
    case 'kouleZpet': {
      const U = D(z.U, z.z === 'V' ? 'objem V' : 'povrch S', z.z === 'V' ? 'objem' : 'obsah');
      const res = kouleZpetPostup(z.z, U, z.hledam, z.jednotka, vol);
      return {
        r: res,
        titulek: [`${z.hledam === 'r' ? 'poloměr' : 'průměr'} koule, když `, `${res.zadaniTex}${pt}`],
        obrazek: { koule: { r: 1, popisR: z.hledam === 'r' ? 'r = ?' : undefined, popisD: z.hledam === 'd' ? 'd = ?' : undefined, obsah: `${z.z} = ${L(U)}` } },
      };
    }
  }
}

