// Válec: povrch a objem (téma 2.25, rozšíření nad rámec RVP). Rotační válec daný poloměrem nebo
// průměrem podstavy a výškou: obsah a obvod podstavy, plášť, povrch (i bez víka, nebo jen plášť),
// objem, výška z objemu, pláště nebo povrchu, poloměr a průměr z objemu nebo pláště, objem dutého
// válce (trubky), rovnostranný válec (v = 2r) z povrchu. Počítá s π ≐ 3,14, s π ≐ 22/7, nebo s π
// z kalkulačky jako knihovna kruh.ts: výraz drží jako násobek π (36π, 300π) a π dosadí až na konci.
// Jednotky převádí, objem i na litry.
//
// Pojmy, vzorce a postupy ověřeny z více zdrojů, které se shodují:
//   - Wikipedie (cs), Válec: „těleso, vymezené dvěma rovnoběžnými podstavami a pláštěm“, „Kolmý
//     kruhový válec nazýváme rotačním válcem.“, „Vzdálenost mezi podstavami se nazývá výška válce.“,
//     V = πr²h, obsah pláště Q = 2πrh, obsah podstavy πr², povrch S = 2πr(r + h); obecně V = S · h
//     (obsah podstavy krát výška) a povrch 2 · podstava + plášť;
//   - M. Pokorný (TU Trnava), lekce Objem a povrch valca: V = πr²v, „Povrch valca vypočítame ako
//     súčet obsahu plášťa a obsahu dvoch kruhových podstáv“, S = 2πrv + 2πr² = 2πr(r + v);
//     π ≐ 3,14; d = 12 cm, v = 2,5 dm: S = 942 + 226,08 = 1 168,08 cm², V = 2 826 cm³; válec
//     silnice d = 1,5 m, šířka 3 m, 5 otáček: plášť 14,13 m², 70,65 m²; odměrný válec r = 4 cm,
//     1 000 ml vody: výška vody 1 000 : 50,24 ≐ 19,9 cm, válec 22,9 cm; rovnostranný válec
//     („výška je rovná priemeru podstavy“) s povrchem 650 cm²: r ≐ 5,874 cm, V ≐ 1 272,8 cm³;
//   - G. Stejskalová, Přehled probrané geometrie pro 8. ročník: S = 2πr(r + v); síť válce = dva
//     kruhy a obdélník pláště se stranami „délka kružnice = 2 pí r“ a „výška v“; v = 3 cm,
//     d = 10 cm: S = 2π · 5 · (5 + 3) = 251,33 cm² (π z kalkulačky). Ve vzorci pro objem má
//     zdroj chybu V = 2πr²v (a tedy V = 471,24 cm³); správně je V = πr²v = 235,62 cm³, jak píší
//     všechny ostatní zdroje. Poloměr z objemu 10 l a výšky 0,5 m: r = √(V : (πv)) = 0,797… dm,
//     zdroj uvádí 0,79 dm (useknuto), zaokrouhleno na setiny je to 0,80 dm;
//   - pracovní list Objem a povrch válce (mechmes.websnadno.cz): rovnostranný válec „tj. válec,
//     jehož výška se rovná průměru podstavy“, povrch 650 cm²: r = 5,87 cm, v = 11,74 cm,
//     V = 1 270,2 cm³ (z mezivýsledků zaokrouhlených na setiny); omítka bazénu d = 6 m,
//     v = 2 m (plášť a dno) po 8,70 Kč/m²: 574 Kč; betonový příklop d = 1,2 m, tloušťka 9 cm,
//     2 200 kg/m³: 223,8 kg; vodojem d = 4,2 m, voda 2,2 m: 304,64 hl; žlab jako polovina pláště
//     d = 400 mm, délka 12 m, +5 %: 7,91 m²; 100 kotoučů d = 86 mm, 1,25 mm, 2 700 kg/m³: 1,96 kg;
//   - Y. Zuntová, MatemaTech (PF JČU), pracovní list Kovové roury: V = π · r² · v,
//     S = 2πrv + 2πr²; roura bez podstav je jen plášť, plášť je obdélník, jeden rozměr je obvod
//     podstavy, druhý délka roury; roura délky 4,5 m s průměrem 30 cm: plech 94,2 × 450 cm,
//     V = 3,14 · 15² · 450 = 317 925 cm³ ≐ 318 l, vnitřní plášť π · d · v = 42 390 cm²;
//   - RVP ZV 2025 válec ve výpočtech nemá (proto rozšíření); MAT-MAT-003-ZV9-007 Na začátku
//     „Rozpozná tělesa (hranol, válec, jehlan, kužel a kouli).“, MAT-MAT-003-ZV9-008 Splněno
//     „Určí síť běžného trojrozměrného tělesa (tzn. hranolu, válce, kuželu či jehlanu).“
// Výsledky testy porovnávají s příklady ze zdrojů (valec.test.ts).

import type { Krok } from './zlomky.ts';
import { delR, kratR, minusR, plusR, porovnejR, r, texR, type R } from './mocniny-deseti.ts';
import { jednotka, zaokrouhli, type Jednotka } from './jednotky.ts';
import { ChybaO, jObsahu, prevedR, sjednot, texL, textL, type Delka } from './obsahy.ts';
import { odmocninaR, zaokrouhlenaOdmocnina } from './pythagoras.ts';
import { ChybaT, jObjemu, prectiT, udajNa, type ReseniT } from './telesa.ts';
import { ChybaK, dosadPi, hotovoK, konecK, kPi, maMist, naMist, piInfo, presnostNa, zav, type Pi, type Presnost } from './kruh.ts';

export class ChybaV extends Error {}

const DVA = r(2);

/** Převod chyb jiných knihoven na ChybaV. */
function chyby<T>(f: () => T): T {
  try {
    return f();
  } catch (e) {
    if (e instanceof ChybaO || e instanceof ChybaT || e instanceof ChybaK) throw new ChybaV(e.message);
    throw e;
  }
}

/** Údaj ze zápisu: „12“, „2,5“, „3 dm“, „10 l“; číslo bez jednotky dostane jednotku jid. */
export function prectiV(vstup: string, jid: string | undefined, druh: 'delka' | 'obsah' | 'objem' = 'delka'): Delka {
  return chyby(() => prectiT(vstup, jid, druh));
}

export interface VolbyV {
  pi?: Pi;
  /** na kolik desetinných míst zaokrouhlit (výchozí 2) */
  mist?: number;
  /** jednotka výsledku (id), např. 'l', 'm2' */
  na?: string;
  /** kroky před výpočtem (slovní úlohy) */
  predtim?: Krok[];
  /** k plášti přidat obrázek sítě */
  sit?: ObrazekSiteValce;
}

const zadRV = (dano: 'r' | 'd', X: Delka, v: Delka) => `${dano} = ${texL(X.x, X.j)},\\ v = ${texL(v.x, v.j)}`;

/** Poloměr a výška ve stejné jednotce; krok převodu a krok „poloměr je polovina průměru“. */
function nactiRV(dano: 'r' | 'd', X: Delka, v: Delka, kroky: Krok[]): { rx: R; vx: R; j: Jednotka | null } {
  const s = sjednot([X, v]);
  kroky.push(...s.kroky);
  let [rx] = s.x;
  if (dano === 'd') {
    const y = delR(rx, DVA);
    kroky.push({ popis: 'Ve vzorcích je poloměr podstavy. Poloměr je polovina průměru:', latex: `r = d : 2 = ${texR(rx)} : 2 = ${texR(y)}` });
    rx = y;
  }
  return { rx, vx: s.x[1], j: s.j };
}


/**
 * Konec výpočtu kπ: dosazení za π, převod na jednotku výsledku a zaokrouhlení až v ní.
 * S přibližným π je součin přesné desetinné číslo (317 925 cm³), převede se (317,925 l)
 * a zaokrouhlí až potom (318 l). S π z kalkulačky se zaokrouhlí rovnou na přesnost cílové jednotky.
 */
function zaverPi(kroky: Krok[], vel: string, k: R, p: Pi, j: Jednotka | null, mist: number, zad: string, na?: string): ReseniT {
  const prevod = !!(na && j && na !== j.id);
  if (!prevod || p === 'kalkulacka') {
    const z = dosadPi(k, vel, p, presnostNa(j, na, mist), kroky);
    return hotovoK(kroky, vel, z.vysl, j, zad, true, na);
  }
  const z = dosadPi(k, vel, p, 12, kroky);
  const res = hotovoK(kroky, vel, z.vysl, j, zad, false, na);
  const cil = jednotka(na!);
  let y = prevedR(z.vysl, j!, cil);
  const kr = [...res.kroky];
  if (!maMist(y, mist)) {
    const zz = zaokrouhli(y, mist);
    kr.push({ popis: `Výsledek zaokrouhli ${naMist(mist)}:`, latex: `${texL(y, cil)} \\doteq ${texL(zz, cil)}` });
    y = zz;
  }
  return { ...res, kroky: kr, vysl: y, zaverTex: `${vel} \\doteq ${texL(y, cil)}`, priblizne: true };
}

// ---------------------------------------------------------------------------
// Objem, plášť a povrch z poloměru (průměru) a výšky

export type CoV = 'V' | 'S' | 'Spl' | 'bezVika' | 'Sp';

const NAZEV_CO: Record<CoV, string> = { V: 'objem', S: 'povrch', Spl: 'obsah pláště', bezVika: 'povrch bez jedné podstavy', Sp: 'obsah podstavy' };

const krokPodstava = (rx: R): Krok => ({
  popis: 'Podstava válce je kruh. Její obsah je π krát poloměr na druhou:',
  latex: `S_p = \\pi \\cdot r^2 = \\pi \\cdot ${zav(texR(rx))}^2 = ${kPi(kratR(rx, rx))}`,
});

const krokPlast = (rx: R, vx: R, sit?: ObrazekSiteValce): Krok => ({
  popis: 'Plášť rozvineš do obdélníku. Jedna jeho strana je obvod podstavy (délka kružnice $2 \\cdot \\pi \\cdot r$), druhá výška válce:',
  latex: `S_{pl} = 2 \\cdot \\pi \\cdot r \\cdot v = 2 \\cdot \\pi \\cdot ${texR(rx)} \\cdot ${texR(vx)} = ${kPi(kratR(kratR(DVA, rx), vx))}`,
  teleso: sit ? { sitValce: sit } : undefined,
});

/** Válec daný poloměrem nebo průměrem a výškou: objem, povrch, plášť, povrch bez víka, obsah podstavy. */
export function valecPostup(dano: 'r' | 'd', X: Delka, v: Delka, co: CoV, vol: VolbyV = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const { rx, vx, j } = nactiRV(dano, X, v, kroky);
    const zad = zadRV(dano, X, v);
    const r2 = kratR(rx, rx);
    if (co === 'V') {
      const jV = j && jObjemu(j);
      kroky.push(krokPodstava(rx));
      const k = kratR(r2, vx);
      kroky.push({ popis: 'Objem válce je stejně jako u hranolu obsah podstavy krát výška:', latex: `V = S_p \\cdot v = ${kPi(r2)} \\cdot ${texR(vx)} = ${kPi(k)}` });
      return zaverPi(kroky, 'V', k, p, jV, mist, zad, vol.na);
    }
    const jS = j && jObsahu(j);
    if (co === 'Sp') {
      kroky.push(krokPodstava(rx));
      return zaverPi(kroky, 'S_p', r2, p, jS, mist, zad, vol.na);
    }
    const kPl = kratR(kratR(DVA, rx), vx);
    if (co === 'Spl') {
      kroky.push(krokPlast(rx, vx, vol.sit));
      return zaverPi(kroky, 'S_{pl}', kPl, p, jS, mist, zad, vol.na);
    }
    kroky.push(krokPodstava(rx));
    kroky.push(krokPlast(rx, vx, vol.sit));
    let k: R;
    if (co === 'bezVika') {
      k = plusR(r2, kPl);
      kroky.push({ popis: 'Nádoba nemá víko. Povrch je jedna podstava (dno) a plášť:', latex: `S = S_p + S_{pl} = ${kPi(r2)} + ${kPi(kPl)} = ${kPi(k)}` });
    } else {
      const dve = kratR(DVA, r2);
      k = plusR(dve, kPl);
      kroky.push({ popis: 'Povrch válce jsou dvě shodné podstavy a plášť:', latex: `S = 2 \\cdot S_p + S_{pl} = 2 \\cdot ${kPi(r2)} + ${kPi(kPl)} = ${kPi(dve)} + ${kPi(kPl)} = ${kPi(k)}` });
    }
    return zaverPi(kroky, 'S', k, p, jS, mist, zad, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Výška z objemu, pláště nebo povrchu

const NAZEV_Z: Record<'V' | 'Spl' | 'S', string> = { V: 'V', Spl: 'S_{pl}', S: 'S' };

/** Přibližná hodnota kπ s daným π: jako číslo v textu (když je konečná), nebo jako součin. */
function hodnotaPi(k: R, p: Pi): { x: R; tex: string } {
  const P = piInfo(p);
  const x = kratR(k, P.x);
  if (p !== 'kalkulacka' && maMist(x, 6)) return { x, tex: texR(x) };
  return { x, tex: p === 'kalkulacka' ? `(${kPi(k)})` : `(${texR(k)} \\cdot ${P.tex})` };
}

/** Krok s dosazením za π: „S_p = 16π ≐ 16 · 3,14 = 50,24“; vrátí přibližnou hodnotu jako text. */
function krokHodnota(vel: string, k: R, p: Pi, popis: string, kroky: Krok[]): { x: R; tex: string } {
  const P = piInfo(p);
  const h = hodnotaPi(k, p);
  if (p === 'kalkulacka') return h;
  kroky.push({ popis: `${popis} Za π dosaď ${P.vete}:`, latex: maMist(h.x, 6) ? `${vel} = ${kPi(k)} \\doteq ${texR(k)} \\cdot ${P.tex} = ${texR(h.x)}` : `${vel} = ${kPi(k)} \\doteq ${texR(k)} \\cdot ${P.tex}` });
  return h;
}

/** Výška válce z objemu, obsahu pláště, nebo povrchu a poloměru (průměru) podstavy. */
export function vyskaValcePostup(z: 'V' | 'Spl' | 'S', U: Delka, dano: 'r' | 'd', X: Delka, vol: VolbyV = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    let rx = X.x;
    const j = X.j;
    const UU = udajNa(U, j, z === 'V' ? 'objem' : 'obsah', kroky);
    if (dano === 'd') {
      rx = delR(X.x, DVA);
      kroky.push({ popis: 'Poloměr podstavy je polovina průměru:', latex: `r = d : 2 = ${texR(X.x)} : 2 = ${texR(rx)}` });
    }
    const zad = `${NAZEV_Z[z]} = ${texL(U.x, U.j)},\\ ${dano} = ${texL(X.x, X.j)}`;
    const kf = presnostNa(j, vol.na, mist);
    const kal = p === 'kalkulacka';
    const r2 = kratR(rx, rx);
    let vysl: R;
    if (z === 'V') {
      kroky.push({ popis: 'Podstava je kruh:', latex: `S_p = \\pi \\cdot r^2 = \\pi \\cdot ${zav(texR(rx))}^2 = ${kPi(r2)}` });
      const h = krokHodnota('S_p', r2, p, 'Obsah podstavy vyčísli.', kroky);
      const k = konecK(delR(UU, h.x), kf, kal);
      kroky.push({ popis: 'Objem je $V = S_p \\cdot v$. Výšku dostaneš, když objem vydělíš obsahem podstavy:', latex: `v = V : S_p ${kal ? '=' : '\\doteq'} ${texR(UU)} : ${h.tex} ${k.tex}` });
      vysl = k.vysl;
    } else if (z === 'Spl') {
      const k2 = kratR(DVA, rx);
      kroky.push({ popis: 'Plášť je obdélník: obvod podstavy krát výška. Obvod podstavy je délka kružnice:', latex: `o = 2 \\cdot \\pi \\cdot r = 2 \\cdot \\pi \\cdot ${texR(rx)} = ${kPi(k2)}` });
      const h = krokHodnota('o', k2, p, 'Obvod vyčísli.', kroky);
      const k = konecK(delR(UU, h.x), kf, kal);
      kroky.push({ popis: 'Plášť je $S_{pl} = o \\cdot v$. Výšku dostaneš, když obsah pláště vydělíš obvodem podstavy:', latex: `v = S_{pl} : o ${kal ? '=' : '\\doteq'} ${texR(UU)} : ${h.tex} ${k.tex}` });
      vysl = k.vysl;
    } else {
      // ze povrchu: plášť = S − 2 · Sp, pak v = plášť : obvod
      const P = piInfo(p);
      const dve = kratR(DVA, r2);
      const k2 = kratR(DVA, rx);
      kroky.push({ popis: 'Povrch jsou dvě podstavy a plášť. Nejdřív spočítej obě podstavy:', latex: `2 \\cdot S_p = 2 \\cdot \\pi \\cdot ${zav(texR(rx))}^2 = ${kPi(dve)}` });
      if (porovnejR(UU, kratR(dve, P.x)) <= 0) throw new ChybaV('Povrch je menší než obě podstavy dohromady. Takový válec neexistuje, zkontroluj zadání.');
      if (kal) {
        const k = konecK(delR(minusR(UU, kratR(dve, P.x)), kratR(k2, P.x)), kf, true);
        kroky.push({ popis: 'Plášť je povrch bez obou podstav. Plášť je obvod podstavy $2 \\cdot \\pi \\cdot r$ krát výška, takže výšku dostaneš dělením. π vezmi z kalkulačky a zaokrouhli až výsledek:', latex: `v = (S - 2 \\cdot S_p) : (2 \\cdot \\pi \\cdot r) = (${texR(UU)} - ${kPi(dve)}) : (${kPi(k2)}) ${k.tex}` });
        vysl = k.vysl;
      } else {
        const h = krokHodnota('2 \\cdot S_p', dve, p, 'Vyčísli je.', kroky);
        const pl = minusR(UU, h.x);
        const plTex = maMist(pl, 6) ? texR(pl) : `(${texR(UU)} - ${h.tex})`;
        kroky.push({ popis: 'Plášť je povrch bez obou podstav:', latex: maMist(pl, 6) ? `S_{pl} = S - 2 \\cdot S_p \\doteq ${texR(UU)} - ${h.tex} = ${texR(pl)}` : `S_{pl} = S - 2 \\cdot S_p \\doteq ${texR(UU)} - ${h.tex}` });
        const o = krokHodnota('o', k2, p, 'Obvod podstavy je délka kružnice $o = 2 \\cdot \\pi \\cdot r$.', kroky);
        const k = konecK(delR(pl, o.x), kf);
        kroky.push({ popis: 'Plášť je obvod podstavy krát výška. Výšku dostaneš dělením:', latex: `v = S_{pl} : o \\doteq ${plTex} : ${o.tex} ${k.tex}` });
        vysl = k.vysl;
      }
    }
    if (vysl.c <= 0n) throw new ChybaV('Výška nevyšla kladná. Zkontroluj zadání.');
    return hotovoK(kroky, 'v', vysl, j, zad, true, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Poloměr nebo průměr z objemu nebo pláště a výšky

/** Poloměr z obsahu podstavy (Sp je přesné číslo, nebo výraz spTex). */
function polomerZPodstavy(Sp: R, spTex: string, p: Pi, kroky: Krok[], m: Presnost, konecny: boolean): { x: R; tex: string } {
  const P = piInfo(p);
  const uvod = 'Obsah podstavy je $S_p = \\pi \\cdot r^2$. Když ho vydělíš číslem π, dostaneš druhou mocninu poloměru. Poloměr je její druhá odmocnina';
  const r2 = delR(Sp, P.x);
  const y = zaokrouhlenaOdmocnina(r2, 20);
  const zz = (x: R) => konecK(x, konecny ? m : 2, true).tex;
  if (p === 'kalkulacka') {
    kroky.push({ popis: `${uvod}:`, latex: `r = \\sqrt{S_p : \\pi} = \\sqrt{${spTex} : \\pi} ${zz(y)}` });
    return { x: y, tex: `\\sqrt{${spTex} : \\pi}` };
  }
  if (maMist(r2, 4) && maMist(Sp, 6)) {
    kroky.push({ popis: `${uvod}. Za π dosaď ${P.vete}:`, latex: `r^2 = S_p : \\pi \\doteq ${spTex} : ${P.tex} = ${texR(r2)}` });
    const o = odmocninaR(r2);
    if (o) {
      kroky.push({ popis: 'Které číslo na druhou dá tento výsledek?', latex: `r = \\sqrt{${texR(r2)}} = ${texR(o)}` });
      return { x: o, tex: texR(o) };
    }
    kroky.push({ popis: 'Odmocninu spočítej na kalkulačce:', latex: `r = \\sqrt{${texR(r2)}} ${zz(y)}` });
    return { x: y, tex: `\\sqrt{${texR(r2)}}` };
  }
  kroky.push({ popis: `${uvod}. Za π dosaď ${P.vete}:`, latex: `r = \\sqrt{S_p : \\pi} \\doteq \\sqrt{${spTex} : ${zav(P.tex)}} ${zz(y)}` });
  return { x: y, tex: `\\sqrt{${spTex} : ${zav(P.tex)}}` };
}

/** Poloměr (nebo průměr) podstavy z objemu, nebo z obsahu pláště, a výšky. */
export function polomerValcePostup(z: 'V' | 'Spl', U: Delka, v: Delka, hledam: 'r' | 'd', vol: VolbyV = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    const j = v.j;
    const UU = udajNa(U, j, z === 'V' ? 'objem' : 'obsah', kroky);
    const vx = v.x;
    const zad = `${NAZEV_Z[z]} = ${texL(U.x, U.j)},\\ v = ${texL(v.x, v.j)}`;
    const kf = presnostNa(j, vol.na, mist);
    const kal = p === 'kalkulacka';
    if (z === 'V') {
      const Sp = delR(UU, vx);
      const hezke = maMist(Sp, 4);
      kroky.push({ popis: 'Objem je $V = S_p \\cdot v$. Obsah podstavy dostaneš, když objem vydělíš výškou:', latex: hezke ? `S_p = V : v = ${texR(UU)} : ${texR(vx)} = ${texR(Sp)}` : `S_p = V : v = ${texR(UU)} : ${texR(vx)}` });
      const spTex = hezke ? texR(Sp) : `(${texR(UU)} : ${texR(vx)})`;
      const rr = polomerZPodstavy(Sp, spTex, p, kroky, kf, hledam === 'r');
      const presne = rr.tex === texR(rr.x);
      if (hledam === 'r') return hotovoK(kroky, 'r', konecK(rr.x, kf, !presne).vysl, j, zad, true, vol.na);
      const d = kratR(DVA, rr.x);
      const k = konecK(d, kf, !presne);
      kroky.push({ popis: presne ? 'Průměr je dvakrát poloměr:' : 'Průměr je dvakrát poloměr. Počítej s nezaokrouhleným poloměrem:', latex: `d = 2 \\cdot r ${presne ? '=' : '\\doteq'} 2 \\cdot ${rr.tex.startsWith('\\sqrt') ? rr.tex : zav(rr.tex)} ${k.tex}` });
      return hotovoK(kroky, 'd', k.vysl, j, zad, true, vol.na);
    }
    // z pláště: obvod podstavy o = Spl : v, pak r = o : (2π), d = o : π
    const o = delR(UU, vx);
    const hezke = maMist(o, 4);
    kroky.push({ popis: 'Plášť je obdélník $S_{pl} = o \\cdot v$. Obvod podstavy dostaneš, když obsah pláště vydělíš výškou:', latex: hezke ? `o = S_{pl} : v = ${texR(UU)} : ${texR(vx)} = ${texR(o)}` : `o = S_{pl} : v = ${texR(UU)} : ${texR(vx)}` });
    const oTex = hezke ? texR(o) : `(${texR(UU)} : ${texR(vx)})`;
    if (hledam === 'r') {
      const y = delR(o, P.dva);
      const k = konecK(y, kf, kal);
      kroky.push({ popis: kal ? 'Obvod podstavy je $o = 2 \\cdot \\pi \\cdot r$. Poloměr dostaneš, když obvod vydělíš celým součinem $2\\pi$. Na kalkulačce dej $2\\pi$ do závorky:' : `Obvod podstavy je $o = 2 \\cdot \\pi \\cdot r$. Poloměr dostaneš, když obvod vydělíš celým součinem $2\\pi \\doteq ${P.dvaTex}$:`, latex: kal ? `r = o : (2\\pi) = ${oTex} : (2\\pi) ${k.tex}` : `r = o : (2\\pi) \\doteq ${oTex} : ${zav(P.dvaTex)} ${k.tex}` });
      return hotovoK(kroky, 'r', k.vysl, j, zad, true, vol.na);
    }
    const y = delR(o, P.x);
    const k = konecK(y, kf, kal);
    kroky.push({ popis: kal ? 'Obvod podstavy je $o = \\pi \\cdot d$. Průměr dostaneš, když obvod vydělíš číslem π:' : `Obvod podstavy je $o = \\pi \\cdot d$. Průměr dostaneš, když obvod vydělíš číslem π. Za π dosaď ${P.vete}:`, latex: kal ? `d = o : \\pi = ${oTex} : \\pi ${k.tex}` : `d = o : \\pi \\doteq ${oTex} : ${P.tex} ${k.tex}` });
    return hotovoK(kroky, 'd', k.vysl, j, zad, true, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Dutý válec (trubka)

/** Objem materiálu dutého válce (trubky): podstava je mezikruží, V = π(R² − r²) · v. */
export function trubkaPostup(R1: Delka, r1: Delka, v: Delka, prumery: boolean, vol: VolbyV = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const s = sjednot([R1, r1, v]);
    const kroky: Krok[] = [...(vol.predtim ?? []), ...s.kroky];
    let [Rv, rv] = s.x;
    const vx = s.x[2];
    const zad = `${prumery ? 'D' : 'R'} = ${texL(R1.x, R1.j)},\\ ${prumery ? 'd' : 'r'} = ${texL(r1.x, r1.j)},\\ v = ${texL(v.x, v.j)}`;
    if (porovnejR(Rv, rv) <= 0) throw new ChybaV('Vnější rozměr trubky musí být větší než vnitřní.');
    if (prumery) {
      const [a, b] = [delR(Rv, DVA), delR(rv, DVA)];
      kroky.push({ popis: 'Ve vzorci jsou poloměry. Oba průměry vyděl dvěma:', latex: `R = ${texR(Rv)} : 2 = ${texR(a)} \\qquad r = ${texR(rv)} : 2 = ${texR(b)}` });
      [Rv, rv] = [a, b];
    }
    const [R2, r2] = [kratR(Rv, Rv), kratR(rv, rv)];
    const k = minusR(R2, r2);
    kroky.push({
      popis: 'Podstava trubky je mezikruží: velký kruh bez malého. Od obsahu velkého kruhu odečti obsah otvoru:',
      latex: `S_p = \\pi \\cdot R^2 - \\pi \\cdot r^2 = \\pi \\cdot (${zav(texR(Rv))}^2 - ${zav(texR(rv))}^2) = \\pi \\cdot (${texR(R2)} - ${texR(r2)}) = ${kPi(k)}`,
    });
    const kV = kratR(k, vx);
    kroky.push({ popis: 'Objem je obsah podstavy krát výška (délka trubky):', latex: `V = S_p \\cdot v = ${kPi(k)} \\cdot ${texR(vx)} = ${kPi(kV)}` });
    const jV = s.j && jObjemu(s.j);
    return zaverPi(kroky, 'V', kV, p, jV, mist, zad, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Rovnostranný válec

/** Rovnostranný válec (výška je rovna průměru, v = 2r) daný povrchem: poloměr, výška, nebo objem. */
export function rovnostrannyPostup(S: Delka, hledam: 'r' | 'v' | 'V', jid: string | undefined, vol: VolbyV = {}): ReseniT {
  return chyby(() => {
    const p = vol.pi ?? '3,14';
    const mist = vol.mist ?? 2;
    const P = piInfo(p);
    const kroky: Krok[] = [...(vol.predtim ?? [])];
    // jednotka délky: z jednotky povrchu (cm² → cm), nebo zadaná
    const j = S.j ? chyby(() => prectiT('1', S.j!.id.replace(/2$/, ''), 'delka')).j : jid ? prectiT('1', jid).j : null;
    const SS = udajNa(S, j, 'obsah', kroky);
    const zad = `S = ${texL(S.x, S.j)}`;
    const kal = p === 'kalkulacka';
    kroky.push({
      popis: 'Rovnostranný válec má výšku stejnou jako průměr podstavy: $v = d = 2 \\cdot r$. Dosaď to do vzorce pro povrch. Plášť je $2 \\cdot \\pi \\cdot r \\cdot 2r = 4 \\cdot \\pi \\cdot r^2$, takže povrch je šest stejných dílů $\\pi \\cdot r^2$:',
      latex: 'S = 2 \\cdot \\pi \\cdot r^2 + 4 \\cdot \\pi \\cdot r^2 = 6 \\cdot \\pi \\cdot r^2',
    });
    const r2 = delR(SS, kratR(r(6), P.x));
    const y = zaokrouhlenaOdmocnina(r2, 20);
    const sestPi = kal ? '(6\\pi)' : zav(texR(kratR(r(6), P.x)));
    const rTex = `\\sqrt{${texR(SS)} : ${sestPi}}`;
    const jen = hledam === 'r';
    const kfR = presnostNa(j, vol.na, mist);
    kroky.push({
      popis: `Poloměr: $r^2 = S : (6\\pi)$ a z toho druhá odmocnina.${kal ? ' π vezmi z kalkulačky.' : ` Za π dosaď ${P.vete}, takže $6\\pi \\doteq 6 \\cdot ${P.tex} = ${texR(kratR(r(6), P.x))}$.`}${jen ? '' : ' Poloměr si nech v kalkulačce nezaokrouhlený.'}`,
      latex: `r = \\sqrt{S : (6\\pi)} ${kal ? '=' : '\\doteq'} ${rTex} ${konecK(y, jen ? kfR : 2, true).tex}`,
    });
    if (hledam === 'r') return hotovoK(kroky, 'r', konecK(y, kfR, true).vysl, j, zad, true, vol.na);
    if (hledam === 'v') {
      const k = konecK(kratR(DVA, y), kfR, true);
      kroky.push({ popis: 'Výška je dvojnásobek poloměru:', latex: `v = 2 \\cdot r \\doteq 2 \\cdot ${rTex} ${k.tex}` });
      return hotovoK(kroky, 'v', k.vysl, j, zad, true, vol.na);
    }
    // objem: π · r² je šestina povrchu, V = (S : 6) · 2r
    const jV = j && jObjemu(j);
    const Sp = delR(SS, r(6));
    const k = konecK(kratR(Sp, kratR(DVA, y)), presnostNa(jV, vol.na, mist), true);
    kroky.push({ popis: 'Obsah podstavy $\\pi \\cdot r^2$ je šestina povrchu (to vyšlo výše):', latex: maMist(Sp, 6) ? `S_p = S : 6 = ${texR(SS)} : 6 = ${texR(Sp)}` : `S_p = S : 6 = ${texR(SS)} : 6` });
    const spTex = maMist(Sp, 6) ? texR(Sp) : `(${texR(SS)} : 6)`;
    kroky.push({ popis: 'Objem je obsah podstavy krát výška $v = 2 \\cdot r$. Dosaď nezaokrouhlený poloměr a zaokrouhli až výsledek:', latex: `V = S_p \\cdot 2 \\cdot r \\doteq ${spTex} \\cdot 2 \\cdot ${rTex} ${k.tex}` });
    return hotovoK(kroky, 'V', k.vysl, jV, zad, true, vol.na);
  });
}

// ---------------------------------------------------------------------------
// Obrázky (kreslí ObrazekTeleso.tsx)

export interface ObrazekValce {
  /** poloměr a výška v jednotkách obrázku (stačí poměr) */
  r: number;
  v: number;
  /** popisky poloměru, průměru a výšky */
  popisR?: string;
  popisD?: string;
  popisV?: string;
  /** popisek doprostřed (V = ?, S = ?) */
  obsah?: string;
  /** ležící válec (roura, válec silnice): podstava vpředu jako kruh */
  lezi?: boolean;
  /** nádoba bez víka (horní podstava průhledná) */
  bezVika?: boolean;
  /** výška hladiny (ve stejných jednotkách jako v) */
  voda?: number;
  vodaText?: string;
  /** trubka: vnitřní poloměr (ve stejných jednotkách jako r) a jeho popisek */
  vnitrni?: number;
  popisVnitrni?: string;
  /** zvýraznit plášť */
  plast?: boolean;
}

export interface ObrazekSiteValce {
  r: number;
  v: number;
  /** popisky: poloměr podstavy, výška, délka obdélníku pláště */
  popisR?: string;
  popisV?: string;
  popisO?: string;
  /** jen jedna podstava (nádoba bez víka) */
  jednaPodstava?: boolean;
  /** bez podstav (roura, jen plášť) */
  bezPodstav?: boolean;
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

type Spol = { pi?: Pi; jednotka?: string; na?: string; mist?: number };

export type ZadaniVal =
  | ({ typ: 'valec'; dano: 'r' | 'd'; x: string; v: string; co?: CoV; lezi?: boolean } & Spol)
  | ({ typ: 'vyska'; z: 'V' | 'Spl' | 'S'; U: string; dano: 'r' | 'd'; x: string } & Spol)
  | ({ typ: 'polomer'; z: 'V' | 'Spl'; U: string; v: string; hledam: 'r' | 'd' } & Spol)
  | ({ typ: 'trubka'; R: string; r: string; v: string; prumery?: boolean } & Spol)
  | ({ typ: 'rovnostranny'; S: string; hledam: 'r' | 'v' | 'V' } & Spol);

const PI_TITULEK: Record<Pi, string> = { '3,14': ', \\pi \\doteq 3{,}14', '22/7': ', \\pi \\doteq \\frac{22}{7}', kalkulacka: '' };

const num = (x: R) => Number(x.c) / Number(x.j);
/** Údaje ve stejné jednotce jako čísla (pro obrázek). */
function cisla(d: Delka[]): number[] {
  return chyby(() => sjednot(d)).x.map(num);
}

/** Obrázek válce a jeho sítě z poloměru (průměru) a výšky. */
export function obrazekValce(dano: 'r' | 'd', X: Delka, v: Delka | null, volby: { co?: CoV; lezi?: boolean; vyskaText?: string } = {}): { valec: ObrazekValce; sit: ObrazekSiteValce } {
  const [a, b] = v ? cisla([X, v]) : [num(X.x), num(X.x) * (dano === 'r' ? 2.4 : 1.2)];
  const rr = dano === 'r' ? a : a / 2;
  const lab = `${dano} = ${textL(X.x, X.j)}`;
  const vLab = volby.vyskaText ?? (v ? `v = ${textL(v.x, v.j)}` : 'v = ?');
  const co = volby.co;
  return {
    valec: {
      r: rr,
      v: b,
      popisR: dano === 'r' ? lab : undefined,
      popisD: dano === 'd' ? lab : undefined,
      popisV: vLab,
      obsah: co === 'V' ? 'V = ?' : co === 'S' || co === 'bezVika' ? 'S = ?' : co === 'Spl' ? 'Sₚₗ = ?' : undefined,
      lezi: volby.lezi,
      bezVika: co === 'bezVika',
      plast: co === 'Spl',
    },
    sit: { r: rr, v: b, popisR: 'r', popisV: 'v', popisO: 'o = 2πr', jednaPodstava: co === 'bezVika', bezPodstav: co === 'Spl' },
  };
}

/** Řešení zadání s titulkem a obrázkem (pro řešené příklady a kalkulačku). */
export function resVal(z: ZadaniVal): { r: ReseniT; titulek: string[]; obrazek?: { valec?: ObrazekValce; sitValce?: ObrazekSiteValce } } {
  return chyby(() => resVal_(z));
}

function resVal_(z: ZadaniVal): { r: ReseniT; titulek: string[]; obrazek?: { valec?: ObrazekValce; sitValce?: ObrazekSiteValce } } {
  const vol: VolbyV = { pi: z.pi, na: z.na, mist: z.mist };
  const pt = PI_TITULEK[z.pi ?? '3,14'];
  const D = (s: string | undefined, co: string, druh: 'delka' | 'obsah' | 'objem' = 'delka') => {
    if (!s?.trim()) throw new ChybaV(`Vyplň ${co}.`);
    return prectiT(s, z.jednotka, druh);
  };
  switch (z.typ) {
    case 'valec': {
      const X = D(z.x, z.dano === 'r' ? 'poloměr r' : 'průměr d');
      const v = D(z.v, 'výšku v');
      const co = z.co ?? 'V';
      const ob = obrazekValce(z.dano, X, v, { co, lezi: z.lezi });
      const res = valecPostup(z.dano, X, v, co, { ...vol, sit: co === 'S' || co === 'Spl' || co === 'bezVika' ? ob.sit : undefined });
      return { r: res, titulek: [`${NAZEV_CO[co]} válce, když `, `${res.zadaniTex}${pt}`], obrazek: { valec: ob.valec } };
    }
    case 'vyska': {
      const U = D(z.U, z.z === 'V' ? 'objem V' : z.z === 'S' ? 'povrch S' : 'obsah pláště', z.z === 'V' ? 'objem' : 'obsah');
      const X = D(z.x, z.dano === 'r' ? 'poloměr r' : 'průměr d');
      const res = vyskaValcePostup(z.z, U, z.dano, X, vol);
      const ob = obrazekValce(z.dano, X, null, { vyskaText: 'v = ?' });
      return { r: res, titulek: ['výška válce, když ', `${res.zadaniTex}${pt}`], obrazek: { valec: ob.valec } };
    }
    case 'polomer': {
      const U = D(z.U, z.z === 'V' ? 'objem V' : 'obsah pláště', z.z === 'V' ? 'objem' : 'obsah');
      const v = D(z.v, 'výšku v');
      const res = polomerValcePostup(z.z, U, v, z.hledam, vol);
      const vn = num(v.x);
      return {
        r: res,
        titulek: [`${z.hledam === 'r' ? 'poloměr' : 'průměr'} podstavy válce, když `, `${res.zadaniTex}${pt}`],
        obrazek: { valec: { r: vn / 2.4, v: vn, popisR: z.hledam === 'r' ? 'r = ?' : undefined, popisD: z.hledam === 'd' ? 'd = ?' : undefined, popisV: `v = ${textL(v.x, v.j)}` } },
      };
    }
    case 'trubka': {
      const R1 = D(z.R, z.prumery ? 'vnější průměr D' : 'vnější poloměr R');
      const r1 = D(z.r, z.prumery ? 'vnitřní průměr d' : 'vnitřní poloměr r');
      const v = D(z.v, 'délku trubky v');
      const res = trubkaPostup(R1, r1, v, !!z.prumery, vol);
      const [a, b, c] = cisla([R1, r1, v]);
      return {
        r: res,
        titulek: ['objem trubky (dutého válce), když ', `${res.zadaniTex}${pt}`],
        obrazek: { valec: { r: a, v: c, vnitrni: Math.min(Math.max(b / a, 0.2), 0.85) * a, lezi: true, popisR: `${z.prumery ? 'D' : 'R'} = ${textL(R1.x, R1.j)}`, popisV: `v = ${textL(v.x, v.j)}`, popisVnitrni: `${z.prumery ? 'd' : 'r'} = ${textL(r1.x, r1.j)}` } },
      };
    }
    case 'rovnostranny': {
      const S = D(z.S, 'povrch S', 'obsah');
      const res = rovnostrannyPostup(S, z.hledam, z.jednotka, vol);
      return {
        r: res,
        titulek: [`${z.hledam === 'r' ? 'poloměr' : z.hledam === 'v' ? 'výška' : 'objem'} rovnostranného válce, když `, `${res.zadaniTex}${pt}`],
        obrazek: { valec: { r: 1, v: 2, popisR: z.hledam === 'r' ? 'r = ?' : 'r', popisV: z.hledam === 'v' ? 'v = 2r = ?' : 'v = 2r', obsah: z.hledam === 'V' ? 'V = ?' : undefined } },
      };
    }
  }
}
