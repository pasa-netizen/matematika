// Generátor příkladů k tématu 2.37 (kartézská soustava souřadnic). Úrovně odpovídají metodické
// podpoře RVP ZV 2025, MAT-MAT-003-ZV9-010:
//   Na začátku: „Najde a zakreslí body do kartézské soustavy souřadnic.“: čtení souřadnic, zakreslení
//     bodu, který z bodů má dané souřadnice, kvadrant nebo osa;
//   Na cestě: „Narýsuje útvary do kartézské soustavy souřadnic a určí souřadnice.“: čtvrtý vrchol
//     rovnoběžníku (kliknutím i zápisem), délka strany, střed úsečky, obsah a obvod, druh čtyřúhelníku;
//   Splněno: „určí souřadnice bodů zjištěných konstrukcí“ a „Popíše a realizuje geometrické zobrazení
//     (osová souměrnost, středová souměrnost, otočení, posunutí, podobnost)“: obraz bodu ze souřadnic,
//     jaké to bylo zobrazení, pata výšky, průsečík úhlopříček, střed kružnice opsané, tvrzení, slovní úlohy.
// Postupy a výsledky počítá knihovna souradnice.ts; typické chyby (prohozené souřadnice, špatné
// znaménko) dostanou radu.

import { analyza, nazevDruhu, type Ctverice, type Nazev } from './ctyruhelniky.ts';
import {
  POCATEK,
  ctvrtyVrchol,
  delkaRovne,
  kOsam,
  obrazS,
  obsah,
  pevna,
  poloha,
  popisS,
  postupCteni,
  postupKresleni,
  postupPolohy,
  postupVrcholu,
  prvkyS,
  resSou,
  stredB,
  texB,
  texC,
  texCesty,
  texJ,
  utvar,
  type Bod,
  type Reseni,
  type ZobrS,
} from './souradnice.ts';
import { ctv, spojObrazky, stejne, type ObrazekSit, type RadaBodu } from './zobrazeni.ts';
import { precti, zkrat, type Zlomek } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';
import { bodV, vlastni, volba, vyberTyp, zamichej, type Gen, type Rng } from './generator-osova.ts';

const RX: [number, number] = [-6, 6];
const RY: [number, number] = [-5, 5];
/** Síť pro úlohy: osa x od −6 do 6, osa y od −5 do 5 (na telefonu jsou čtverečky ještě dost velké). */
const plocha = () => pevna(RX, RY);
const vPlose = (P: Bod) => P[0] >= RX[0] && P[0] <= RX[1] && P[1] >= RY[0] && P[1] <= RY[1];
const nahodny = (rr: Rng) => bodV(rr, RX[0], RX[1], RY[0], RY[1]);
/** Bod mimo osy s různými absolutními hodnotami souřadnic (prohození a znaménka jsou pak vidět). */
function sikmy(rr: Rng): Bod {
  for (;;) {
    const P = nahodny(rr);
    if (P[0] && P[1] && Math.abs(P[0]) !== Math.abs(P[1])) return P;
  }
}
const zl = (x: number): Zlomek => zkrat(precti(String(x).replace('.', ','))!.hodnota);
/** Není útvar příliš úzký? Trojúhelník má nejmenší výšku aspoň 2 dílky, rovnoběžník obdobně. */
const nejdelsi = (T: Bod[]) => Math.max(...T.map((P, i) => Math.hypot(P[0] - T[(i + 1) % T.length][0], P[1] - T[(i + 1) % T.length][1])));
const siroky = (T: Bod[]) => ((T.length === 3 ? 2 : 1) * obsah(T)) / nejdelsi(T) >= 2;
const cely = (T: Bod[]) => T.every((P) => Number.isInteger(P[0]) && Number.isInteger(P[1]));

function rady(spravne: Bod, seznam: [Bod, string][]): RadaBodu[] | undefined {
  const out: RadaBodu[] = [];
  for (const [P, zprava] of seznam) if (!stejne(P, spravne) && !out.some((x) => x.x === P[0] && x.y === P[1])) out.push({ x: P[0] + 0, y: P[1] + 0, zprava });
  return out.length ? out : undefined;
}
const odpBod = (P: Bod, rd: [Bod, string][] = []): Odpoved => ({ typ: 'bod', x: zl(P[0]), y: zl(P[1]), rady: rady(P, rd), tex: texB(P) });

const PROHOZENE = 'Prohodil/a jsi souřadnice. První je vždy vodorovná (osa $x$), druhá svislá (osa $y$).';
const ZNAM = (c: string, plus: string, minus: string) => `Zkontroluj znaménko u ${c} souřadnice: ${plus} je kladná, ${minus} záporná.`;
const radyPolohy = ([x, y]: Bod): [Bod, string][] => [
  [[y, x], PROHOZENE],
  [[-x, y], ZNAM('první', 'vpravo od osy $y$', 'vlevo')],
  [[x, -y], ZNAM('druhé', 'nad osou $x$', 'pod ní')],
  [[-x, -y], 'Zkontroluj znaménka obou souřadnic: doprava a nahoru je kladný směr, doleva a dolů záporný.'],
];

/** Příklad s odpovědí „napiš souřadnice“ a postupem z knihovny. */
function ulohaZapis(id: string, u: Uroven, P: Bod, r: Reseni, o: { pokyn?: string; slovni?: string; napoveda: string; obrazek?: ObrazekSit; obrReseni?: ObrazekSit; rady?: [Bod, string][] }): Priklad {
  return {
    id,
    uroven: u,
    pokyn: o.pokyn,
    slovni: o.slovni,
    zadaniTex: `${r.zadaniTex} ${id}`,
    zobrazeniTex: '',
    odpoved: odpBod(P, o.rady),
    reseni: [{ reseni: r }],
    obrazekZobrazeni: o.obrazek,
    obrazekReseni: o.obrReseni,
    napoveda: o.napoveda,
  };
}
/** Příklad s číselnou odpovědí. */
function ulohaCislo(id: string, u: Uroven, h: number, r: Reseni, o: { pokyn?: string; slovni?: string; napoveda: string; obrazek?: ObrazekSit; obrReseni?: ObrazekSit }): Priklad {
  return { id, uroven: u, pokyn: o.pokyn, slovni: o.slovni, zadaniTex: `${r.zadaniTex} ${id}`, zobrazeniTex: '', odpoved: { typ: 'hodnota', hodnota: zl(h), tex: texC(h) }, reseni: [{ reseni: r }], obrazekZobrazeni: o.obrazek, obrazekReseni: o.obrReseni, napoveda: o.napoveda };
}

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const cti: Gen = (rr, id, u) => {
  const P: Bod = rr.dalsi() < 0.2 ? (rr.dalsi() < 0.5 ? [rr.vyber([-5, -4, -3, -2, 2, 3, 4, 5]), 0] : [0, rr.vyber([-4, -3, -2, 2, 3, 4])]) : sikmy(rr);
  const jm = rr.vyber(['A', 'B', 'K', 'M', 'P']);
  return ulohaZapis(id, u, P, postupCteni(P, jm), {
    pokyn: `Přečti z obrázku souřadnice bodu $${jm}$.`,
    napoveda: 'Nejdřív najdi, kolik je bod vpravo (+) nebo vlevo (−) od počátku, potom kolik nahoře (+) nebo dole (−). Zapiš třeba [2; -3].',
    obrazek: spojObrazky(plocha(), utvar([P], 'vzor', [jm])),
    obrReseni: spojObrazky(plocha(), kOsam(P), utvar([P], 'vzor', [jm])),
    rady: radyPolohy(P),
  });
};

const zakresli: Gen = (rr, id, u) => {
  let P: Bod;
  do P = rr.dalsi() < 0.25 ? (rr.dalsi() < 0.5 ? [rr.cislo(-5, 5), 0] : [0, rr.cislo(-4, 4)]) : sikmy(rr);
  while (stejne(P, POCATEK));
  const jm = rr.vyber(['A', 'B', 'C', 'K', 'M']);
  const vejde = radyPolohy(P).filter(([Q]) => vPlose(Q));
  return {
    id,
    uroven: u,
    pokyn: `Zakresli bod $${texJ(jm, P)}$. Klikni v soustavě souřadnic na správné místo.`,
    zadaniTex: `${texJ(jm, P)} ${id}`,
    zobrazeniTex: '',
    odpoved: { typ: 'bodSite', x: P[0], y: P[1], obrazek: plocha(), jmeno: jm, tex: texCesty(P, jm), rady: rady(P, vejde) },
    reseni: [{ reseni: postupKresleni(P, jm) }],
    obrazekReseni: spojObrazky(plocha(), kOsam(P), utvar([P], 'vzor', [jm])),
    napoveda: 'Začni v počátku. První číslo říká, o kolik jít doprava (+) nebo doleva (−), druhé o kolik nahoru (+) nebo dolů (−).',
  };
};

const ktery: Gen = (rr, id, u) => {
  let P: Bod;
  do P = sikmy(rr);
  while (Math.abs(P[0]) > 5);
  const T = zamichej<Bod>(rr, [P, [P[1], P[0]], [-P[0], P[1]], [P[0], -P[1]], [-P[0], -P[1]]]);
  const jm = ['A', 'B', 'C', 'D', 'E'];
  const i = T.findIndex((Q) => stejne(Q, P));
  const r = postupKresleni(P, jm[i]);
  return {
    id,
    uroven: u,
    pokyn: `Který bod má souřadnice $${texB(P)}$?`,
    zadaniTex: `${texB(P)} ${id}`,
    zobrazeniTex: '',
    odpoved: volba(jm, jm[i]),
    reseni: [{ reseni: { kroky: [...r.kroky.slice(0, 2), { popis: `Tam leží bod $${jm[i]}$.` }], zadaniTex: texB(P), zaverTex: `\\text{${jm[i]}}` } }],
    obrazekZobrazeni: spojObrazky(plocha(), { body: T.map((Q, n) => ({ P: Q, jmeno: jm[n] })) }),
    obrazekReseni: spojObrazky(plocha(), kOsam(P), utvar([P], 'vzor', [jm[i]])),
    napoveda: 'Z počátku jdi podle prvního čísla doprava (+) nebo doleva (−), pak podle druhého nahoru (+) nebo dolů (−).',
  };
};

const kvadrant: Gen = (rr, id, u) => {
  const t = rr.dalsi();
  const n = () => rr.vyber([-1, 1]) * rr.cislo(1, 12);
  const P: Bod = t < 0.14 ? [n(), 0] : t < 0.28 ? [0, n()] : [n(), n()];
  const p = poloha(P);
  return {
    id,
    uroven: u,
    pokyn: `Kde leží bod $${texJ('A', P)}$? Zkus to bez kreslení, jen podle znamének.`,
    zadaniTex: `${texJ('A', P)} ${id}`,
    zobrazeniTex: '',
    odpoved: volba(['I. kvadrant', 'II. kvadrant', 'III. kvadrant', 'IV. kvadrant', 'osa x', 'osa y'], p),
    reseni: [{ reseni: postupPolohy(P) }],
    napoveda: 'Je některá souřadnice nula? Pak bod leží na ose. Jinak rozhodnou znaménka: I. (+; +), II. (−; +), III. (−; −), IV. (+; −).',
  };
};

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

/** Obdélník se stranami rovnoběžnými s osami, vrcholy kolem dokola proti směru hodinových ručiček. */
function obdelnik(rr: Rng): Bod[] {
  for (;;) {
    const x = rr.cislo(-5, 2);
    const y = rr.cislo(-4, 2);
    const [a, b] = [rr.cislo(2, 8), rr.cislo(2, 7)];
    if (x + a > 5 || y + b > 4) continue;
    return [[x, y], [x + a, y], [x + a, y + b], [x, y + b]];
  }
}
const otocPoradi = (rr: Rng, T: Bod[]) => {
  const k = rr.cislo(0, T.length - 1);
  return [...T.slice(k), ...T.slice(0, k)];
};
/** Rovnoběžník (obecný, kosočtverec, čtverec natočený) v ploše. */
function rovnobeznik(rr: Rng): Bod[] {
  for (;;) {
    const [A, B, C] = [nahodny(rr), nahodny(rr), nahodny(rr)];
    const D = ctvrtyVrchol(A, B, C);
    const T = [A, B, C, D];
    if (T.every(vPlose) && obsah(T) >= 8 && siroky(T) && [0, 1, 2, 3].every((i) => Math.hypot(T[i][0] - T[(i + 1) % 4][0], T[i][1] - T[(i + 1) % 4][1]) >= 2)) return T;
  }
}

const vrchol: Gen = (rr, id, u) => {
  const obd = rr.dalsi() < 0.45;
  const T = obd ? otocPoradi(rr, obdelnik(rr)) : rovnobeznik(rr);
  const [A, B, C, D] = T;
  const nazev = nazevDruhu(analyza(T as Ctverice).druh);
  const druhy: Partial<Record<Nazev, string>> = { čtverec: 'čtverce', obdélník: 'obdélníku' };
  const n2 = druhy[nazev] ?? 'rovnoběžníku';
  const r = postupVrcholu(A, B, C, n2);
  const napoveda = `Vrcholy jdou kolem dokola: $A$, $B$, $C$, $D$. Z $A$ do $D$ vede stejná cesta jako z $B$ do $C$.`;
  const obrReseni = spojObrazky(plocha(), { pomocne: [{ od: B, do: C, sipka: true }, { od: A, do: D, sipka: true }] }, utvar(T, 'vzor', ['A', 'B', 'C', null]), utvar([D], 'obraz', ['D']));
  const rd: [Bod, string][] = [
    [[A[0] + B[0] - C[0], A[1] + B[1] - C[1]], 'Šel/šla jsi opačným směrem. Cesta z $A$ do $D$ je stejná jako z $B$ do $C$, ne z $C$ do $B$.'],
    [[B[0] + C[0] - A[0], B[1] + C[1] - A[1]], 'Tady by vrcholy šly kolem dokola v jiném pořadí. $D$ sousedí s vrcholy $A$ a $C$.'],
    [[D[1], D[0]], PROHOZENE],
  ];
  if (rr.dalsi() < 0.5) {
    const obrazek = spojObrazky(plocha(), { utvary: [{ body: [A, B, C], druh: 'vzor', jmena: ['A', 'B', 'C'] }] });
    return {
      id,
      uroven: u,
      pokyn: `Body $A$, $B$, $C$ jsou vrcholy ${n2} $ABCD$. Klikni, kde leží vrchol $D$.`,
      zadaniTex: `${r.zadaniTex} ${id}`,
      zobrazeniTex: '',
      odpoved: { typ: 'bodSite', x: D[0], y: D[1], obrazek, jmeno: 'D', tex: r.zaverTex!, rady: rady(D, rd.filter(([P]) => vPlose(P))) },
      reseni: [{ reseni: r }],
      obrazekReseni: obrReseni,
      napoveda,
    };
  }
  return ulohaZapis(id, u, D, r, { pokyn: `Vrcholy ${n2} $ABCD$ jsou $${texJ('A', A)}$, $${texJ('B', B)}$, $${texJ('C', C)}$. Urči souřadnice vrcholu $D$. Můžeš si útvar nakreslit.`, napoveda, obrReseni, rady: rd });
};

const delka: Gen = (rr, id, u) => {
  const vod = rr.dalsi() < 0.5;
  const s = rr.cislo(-9, 9);
  let [a, b] = [0, 0];
  do [a, b] = [rr.cislo(-10, 10), rr.cislo(-10, 10)];
  while (Math.abs(a - b) < 3 || (a > 0 && b > 0 && rr.dalsi() < 0.7));
  const A: Bod = vod ? [a, s] : [s, a];
  const B: Bod = vod ? [b, s] : [s, b];
  const x = resSou({ typ: 'delka', A, B });
  return ulohaCislo(id, u, delkaRovne(A, B)!, x.r, {
    pokyn: `Jak dlouhá je úsečka $AB$ s krajními body $${texJ('A', A)}$ a $${texJ('B', B)}$? Odpověz v jednotkách (dílcích) osy.`,
    napoveda: 'Která souřadnice je stejná? Délku určí rozdíl těch druhých. Pozor na záporná čísla: odečítáš menší od většího.',
    obrReseni: x.obrazek,
  });
};

const stred: Gen = (rr, id, u) => {
  for (;;) {
    const A = nahodny(rr);
    const B = nahodny(rr);
    if (Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) < 4) continue;
    const S = stredB(A, B);
    if (!cely([S]) && rr.dalsi() < 0.75) continue;
    const x = resSou({ typ: 'stred', A, B });
    const sObr = rr.dalsi() < 0.5;
    return ulohaZapis(id, u, S, x.r, {
      pokyn: sObr ? 'Urči souřadnice středu $S$ úsečky $AB$ na obrázku.' : `Úsečka $AB$ má krajní body $${texJ('A', A)}$ a $${texJ('B', B)}$. Urči souřadnice jejího středu $S$.`,
      napoveda: 'Střed je uprostřed vodorovně i svisle: první souřadnice je průměr prvních souřadnic, druhá průměr druhých.',
      obrazek: sObr ? spojObrazky(plocha(), utvar([A, B])) : undefined,
      obrReseni: x.obrazek,
      rady: [
        [[(B[0] - A[0]) / 2, (B[1] - A[1]) / 2], 'Souřadnice jsi odečetl/a. U středu je sečti a vyděl dvěma.'],
        [[(A[0] - B[0]) / 2, (A[1] - B[1]) / 2], 'Souřadnice jsi odečetl/a. U středu je sečti a vyděl dvěma.'],
        [[A[0] + B[0], A[1] + B[1]], 'Součet souřadnic ještě vyděl dvěma.'],
        [[S[1], S[0]], PROHOZENE],
      ],
    });
  }
};

const obsahG: Gen = (rr, id, u) => {
  const t = rr.vyber(['obsah', 'obvod', 'trojuhelnik', 'trojuhelnik'] as const);
  const sObr = rr.dalsi() < 0.35;
  if (t !== 'trojuhelnik') {
    const T = otocPoradi(rr, obdelnik(rr));
    const x = resSou({ typ: 'obdelnik', body: T, co: t });
    const [a, b] = [delkaRovne(T[0], T[1])!, delkaRovne(T[1], T[2])!];
    return ulohaCislo(id, u, t === 'obsah' ? a * b : 2 * (a + b), x.r, {
      pokyn: `${sObr ? `Urči ${t} útvaru $ABCD$ na obrázku.` : `Útvar $ABCD$ má vrcholy $${T.map((P, i) => texJ('ABCD'[i], P)).join('$, $')}$. Urči jeho ${t}.`} Délku jednoho dílku ber jako 1.`,
      napoveda: `Délky stran zjistíš odečtením souřadnic. ${t === 'obsah' ? 'Obsah obdélníku je součin stran.' : 'Obvod je součet všech čtyř stran.'}`,
      obrazek: sObr ? spojObrazky(plocha(), utvar(T)) : undefined,
      obrReseni: spojObrazky(plocha(), utvar(T)),
    });
  }
  for (;;) {
    const vod = rr.dalsi() < 0.6;
    const [A, B, C] = [nahodny(rr), nahodny(rr), nahodny(rr)];
    if (vod) B[1] = A[1];
    else B[0] = A[0];
    const c = delkaRovne(A, B)!;
    if (c < 3 || !siroky([A, B, C])) continue;
    const x = resSou({ typ: 'trojuhelnik', body: [A, B, C] });
    return ulohaCislo(id, u, obsah([A, B, C]), x.r, {
      pokyn: `${sObr ? 'Urči obsah trojúhelníku $ABC$ na obrázku.' : `Trojúhelník $ABC$ má vrcholy $${texJ('A', A)}$, $${texJ('B', B)}$, $${texJ('C', C)}$. Urči jeho obsah.`} Délku jednoho dílku ber jako 1.`,
      napoveda: 'Strana $AB$ je rovnoběžná s osou, její délku zjistíš odečtením. Výška z bodu $C$ je k ní kolmá. Obsah je polovina součinu strany a výšky.',
      obrazek: sObr ? spojObrazky(plocha(), utvar([A, B, C])) : undefined,
      obrReseni: x.obrazek,
    });
  }
};

const TVARY: Nazev[] = ['čtverec', 'obdélník', 'kosočtverec', 'kosodélník', 'lichoběžník'];
const DUVOD: Partial<Record<Nazev, string>> = {
  čtverec: 'Všechny čtyři strany jsou stejně dlouhé a sousední strany jsou kolmé. Je to čtverec.',
  obdélník: 'Protější strany jsou rovnoběžné a sousední strany jsou kolmé, ale různě dlouhé. Je to obdélník.',
  kosočtverec: 'Všechny strany jsou stejně dlouhé, ale úhly pravé nejsou. Je to kosočtverec.',
  kosodélník: 'Protější strany jsou rovnoběžné, sousední strany nejsou kolmé ani stejně dlouhé. Je to kosodélník.',
  lichoběžník: 'Rovnoběžná je jen jedna dvojice stran. Je to lichoběžník.',
};

const tvar: Gen = (rr, id, u) => {
  const chci = rr.vyber(TVARY);
  for (;;) {
    let T: Bod[];
    if (chci === 'obdélník') T = obdelnik(rr);
    else if (chci === 'čtverec') {
      const [A, v] = [nahodny(rr), bodV(rr, 1, 5, 0, 4)];
      T = [A, [A[0] + v[0], A[1] + v[1]], [A[0] + v[0] - v[1], A[1] + v[1] + v[0]], [A[0] - v[1], A[1] + v[0]]];
    } else if (chci === 'kosočtverec') {
      const [S, a, b] = [nahodny(rr), rr.cislo(1, 5), rr.cislo(1, 5)];
      T = [[S[0] - a, S[1]], [S[0], S[1] - b], [S[0] + a, S[1]], [S[0], S[1] + b]];
    } else {
      // vodorovné základny
      const y = rr.cislo(-5, 1);
      const h = rr.cislo(2, 5);
      const [x1, a, x2] = [rr.cislo(-6, 2), rr.cislo(3, 9), rr.cislo(-6, 4)];
      const c = chci === 'kosodélník' ? a : rr.cislo(2, 7);
      T = [[x1, y], [x1 + a, y], [x2 + c, y + h], [x2, y + h]];
    }
    if (!T.every(vPlose) || obsah(T) < 6 || !siroky(T)) continue;
    const an = analyza(T as Ctverice);
    if (nazevDruhu(an.druh) !== chci) continue;
    T = otocPoradi(rr, T);
    return {
      id,
      uroven: u,
      pokyn: `Nakresli si čtyřúhelník $ABCD$ s vrcholy $${T.map((P, i) => texJ('ABCD'[i], P)).join('$, $')}$. Jaký je to útvar? Vyber nejpřesnější název.`,
      zadaniTex: id,
      zobrazeniTex: '',
      odpoved: volba(TVARY, chci),
      reseni: [{ reseni: vlastni([{ popis: 'Zakresli vrcholy a spoj je kolem dokola v pořadí $A$, $B$, $C$, $D$, $A$.' }, { popis: DUVOD[chci]! }], `\\text{${chci}}`) }],
      obrazekReseni: spojObrazky(plocha(), utvar(T)),
      napoveda: 'Vezmi čtverečkovaný papír. Porovnej cesty po stranách: stejná cesta znamená stejně dlouhé a rovnoběžné strany.',
    };
  }
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const osaX: ZobrS = { typ: 'osova', osa: { smer: 'vodorovna', k: 0 } };
const osaY: ZobrS = { typ: 'osova', osa: { smer: 'svisla', k: 0 } };
const pocatek: ZobrS = { typ: 'stredova', S: [0, 0] };

function nahodneZ(rr: Rng): ZobrS {
  const t = rr.vyber(['osaX', 'osaY', 'pocatek', 'primka', 'stred', 'posun', 'posun', 'otoceni', 'otoceni', 'zvetseni'] as const);
  if (t === 'osaX') return osaX;
  if (t === 'osaY') return osaY;
  if (t === 'pocatek') return pocatek;
  if (t === 'primka') return { typ: 'osova', osa: { smer: rr.vyber(['svisla', 'vodorovna'] as const), k: rr.vyber([-2, -1, 1, 2, 3]) } };
  if (t === 'stred') return { typ: 'stredova', S: bodV(rr, -2, 2, -2, 2) };
  if (t === 'posun') return { typ: 'posunuti', v: [rr.vyber([-7, -5, -4, -3, 3, 4, 5, 7]), rr.vyber([-6, -4, -3, -2, 2, 3, 4, 6])] };
  if (t === 'otoceni') return { typ: 'otoceni', S: rr.dalsi() < 0.7 ? [0, 0] : bodV(rr, -2, 2, -2, 2), uhel: rr.vyber([90, -90] as const) };
  return { typ: 'zvetseni', k: rr.vyber([2, 3]) };
}

/** Rady k obrazu bodu: opačná osa, opačné otočení, jen jedna změna znaménka… */
function radyObrazu(z: ZobrS, A: Bod): [Bod, string][] {
  const out: [Bod, string][] = [[A, 'To je původní bod, ne jeho obraz.']];
  const Q = obrazS(z, A);
  switch (z.typ) {
    case 'osova': {
      const svisla = z.osa.smer === 'svisla';
      out.push([obrazS({ typ: 'osova', osa: { smer: svisla ? 'vodorovna' : 'svisla', k: z.osa.k } }, A), z.osa.k === 0 ? `To je obraz podle osy $${svisla ? 'x' : 'y'}$. Podle osy $${svisla ? 'y' : 'x'}$ se mění ${svisla ? 'první' : 'druhá'} souřadnice.` : `Osa je ${svisla ? 'svislá' : 'vodorovná'}, mění se jen ${svisla ? 'první' : 'druhá'} souřadnice.`]);
      out.push([[-A[0], -A[1]], 'Znaménko jsi změnil/a u obou souřadnic. Osová souměrnost mění jen jednu.']);
      if (z.osa.k) out.push([svisla ? [-A[0], A[1]] : [A[0], -A[1]], 'Osa neprochází počátkem, jen změnit znaménko nestačí. Spočítej vzdálenost bodu od osy.']);
      break;
    }
    case 'stredova':
      out.push([[Q[0], A[1]], 'Změnil/a jsi jen první souřadnici. Ve středové souměrnosti se mění obě.'], [[A[0], Q[1]], 'Změnil/a jsi jen druhou souřadnici. Ve středové souměrnosti se mění obě.']);
      if (!stejne(z.S, POCATEK)) out.push([[-A[0], -A[1]], 'To je souměrnost podle počátku. Střed $S$ v počátku není.']);
      break;
    case 'posunuti':
      out.push([[A[0] - z.v[0], A[1] - z.v[1]], 'Posunul/a jsi opačným směrem.'], [[A[0] + z.v[1], A[1] + z.v[0]], 'Prohodil/a jsi posuny: doprava a doleva mění první souřadnici, nahoru a dolů druhou.'], [[A[0] - z.v[0], Q[1]], 'První souřadnice má špatný směr: doprava přičítáš, doleva odčítáš.'], [[Q[0], A[1] - z.v[1]], 'Druhá souřadnice má špatný směr: nahoru přičítáš, dolů odčítáš.']);
      break;
    case 'otoceni':
      out.push([obrazS({ ...z, uhel: z.uhel === 90 ? -90 : 90 }, A), `Otočil/a jsi na opačnou stranu. Máš otáčet ${z.uhel > 0 ? 'proti směru' : 'po směru'} hodinových ručiček.`], [obrazS({ typ: 'stredova', S: z.S }, A), 'To je otočení o $180^\\circ$, máš otočit o $90^\\circ$.']);
      if (stejne(z.S, POCATEK)) out.push([[A[1], A[0]], 'Prohodit souřadnice nestačí, jedna musí změnit i znaménko. Nakresli si to.']);
      break;
    case 'zvetseni':
      out.push([[A[0] + z.k, A[1] + z.k], `Souřadnice násob číslem $${z.k}$, nepřičítej.`], [[Q[0], A[1]], 'Vynásob i druhou souřadnici.'], [[A[0], Q[1]], 'Vynásob i první souřadnici.']);
  }
  return out;
}

const VE: Record<ZobrS['typ'], string> = { osova: 'v osové souměrnosti', stredova: 've středové souměrnosti', posunuti: 'v posunutí', otoceni: 'v otočení', zvetseni: 've zvětšení' };
/** „v osové souměrnosti podle osy $x$“ */
export const vZobrazeni = (z: ZobrS) => popisS(z).replace(/^(osová souměrnost|středová souměrnost|posunutí|otočení|zvětšení|zmenšení)/, VE[z.typ]);

const NAPOVEDA: Record<ZobrS['typ'], string> = {
  osova: 'Nakresli si bod a osu. Obraz je na druhé straně osy stejně daleko, na kolmici k ose. Jedna souřadnice se proto nezmění.',
  stredova: 'Střed leží přesně uprostřed mezi bodem a obrazem. Cestu z bodu do středu ujdi ještě jednou.',
  posunuti: 'Doprava přičítáš k první souřadnici, doleva odčítáš. Nahoru přičítáš ke druhé, dolů odčítáš.',
  otoceni: 'Nakresli si střed a bod. Cestu od středu k bodu otoč o čtvrt otáčky.',
  zvetseni: 'Obě souřadnice vynásob stejným číslem.',
};

const obrazG: Gen = (rr, id, u) => {
  for (;;) {
    const z = nahodneZ(rr);
    const A = z.typ === 'zvetseni' ? bodV(rr, -3, 3, -3, 3) : sikmy(rr);
    const Q = obrazS(z, A);
    if (stejne(A, Q) || !A[0] || !A[1] || Math.abs(Q[0]) > 9 || Math.abs(Q[1]) > 9 || Math.abs(A[0]) === Math.abs(A[1])) continue;
    const x = resSou({ typ: 'zobrazeni', z, body: [A] });
    return ulohaZapis(id, u, Q, x.r, { pokyn: `Urči souřadnice obrazu $A'$ bodu $${texJ('A', A)}$ ${vZobrazeni(z)}.`, napoveda: NAPOVEDA[z.typ], obrReseni: x.obrazek, rady: radyObrazu(z, A) });
  }
};

/** Obraz celého trojúhelníku v síti, žák klikne na třetí vrchol. */
const obrazUtvaru: Gen = (rr, id, u) => {
  for (;;) {
    const z = nahodneZ(rr);
    const T = [nahodny(rr), nahodny(rr), nahodny(rr)];
    const T2 = T.map((P) => obrazS(z, P));
    if (z.typ === 'zvetseni' && T.some((P) => stejne(P, POCATEK))) continue;
    if (!siroky(T) || !T2.every(vPlose) || T2.some((P) => T.some((Q) => stejne(P, Q)))) continue;
    if ((z.typ === 'stredova' || z.typ === 'otoceni') && T.some((P) => stejne(P, z.S))) continue;
    const r = resSou({ typ: 'zobrazeni', z, body: [T[2]] }).r;
    // postup mluví o vrcholu C
    const C: Reseni = JSON.parse(JSON.stringify(r).replace(/\$A\$/g, '$C$').replace(/(?<![A-Za-z\\])A(?=['[])/g, 'C'));
    const { stredy, osy } = prvkyS(z);
    return {
      id,
      uroven: u,
      pokyn: `Modrý trojúhelník $ABC$ zobrazujeme ${vZobrazeni(z)}. Obrazy $A'$ a $B'$ už jsou hotové. Klikni, kde leží $C'$.`,
      zadaniTex: `${C.zadaniTex} ${id}`,
      zobrazeniTex: '',
      odpoved: { typ: 'bodSite', x: T2[2][0], y: T2[2][1], obrazek: spojObrazky(plocha(), { stredy, osy }, utvar(T), { utvary: [{ body: T2.slice(0, 2), druh: 'obraz', jmena: ["A'", "B'"] }] }), jmeno: "C'", tex: C.zaverTex!, rady: rady(T2[2], radyObrazu(z, T[2]).filter(([P]) => vPlose(P))) },
      reseni: [{ reseni: C }],
      obrazekReseni: spojObrazky(plocha(), prvkyS(z, T), utvar(T), utvar(T2, 'obraz', ["A'", "B'", "C'"])),
      napoveda: NAPOVEDA[z.typ],
    };
  }
};

const TYPY_Z: [string, ZobrS | 'posun', string][] = [
  ['souměrnost podle osy x', osaX, 'První souřadnice zůstaly, druhé změnily znaménko. Body se překlopily přes osu $x$.'],
  ['souměrnost podle osy y', osaY, 'Druhé souřadnice zůstaly, první změnily znaménko. Body se překlopily přes osu $y$.'],
  ['souměrnost podle počátku', pocatek, 'Obě souřadnice každého bodu změnily znaménko. To je středová souměrnost se středem v počátku.'],
  ['posunutí', 'posun', 'Ke všem prvním souřadnicím se přičetlo stejné číslo a ke všem druhým také. Všechny body se posunuly o stejný kus stejným směrem.'],
  ['otočení o 90° kolem počátku', { typ: 'otoceni', S: [0, 0], uhel: 90 }, 'Souřadnice si vyměnily místo a jedna změnila znaménko. To je otočení o $90^\\circ$ kolem počátku.'],
];

const typZ: Gen = (rr, id, u) => {
  for (;;) {
    const [nazev, z0, proc] = rr.vyber(TYPY_Z);
    const z: ZobrS = z0 === 'posun' ? { typ: 'posunuti', v: [rr.vyber([-6, -5, -4, 4, 5, 6]), rr.vyber([-4, -3, 3, 4])] } : z0;
    const T = [nahodny(rr), nahodny(rr), nahodny(rr)];
    const T2 = T.map((P) => obrazS(z, P));
    if (!siroky(T) || !T2.every(vPlose) || [...T, ...T2].some((P) => !P[0] || !P[1])) continue;
    // jednoznačnost: žádné jiné zobrazení z nabídky nedá stejné body
    const jine = [osaX, osaY, pocatek, { typ: 'otoceni', S: [0, 0], uhel: 90 }, { typ: 'posunuti', v: [T2[0][0] - T[0][0], T2[0][1] - T[0][1]] }] as ZobrS[];
    if (jine.filter((w) => T.every((P, i) => stejne(obrazS(w, P), T2[i]))).length !== 1) continue;
    return {
      id,
      uroven: u,
      pokyn: `Trojúhelník s vrcholy $${T.map((P, i) => texJ('ABC'[i], P)).join('$, $')}$ se zobrazil na trojúhelník s vrcholy $${T2.map((P, i) => texJ(`${'ABC'[i]}'`, P)).join('$, $')}$. Které zobrazení to bylo?`,
      zadaniTex: id,
      zobrazeniTex: '',
      odpoved: volba(TYPY_Z.map(([n]) => n), nazev),
      reseni: [{ reseni: vlastni([{ popis: `Porovnej souřadnice vzoru a obrazu, třeba $${texJ('A', T[0])} \\to ${texJ("A'", T2[0])}$.` }, { popis: proc }], `\\text{${nazev}}`) }],
      obrazekReseni: spojObrazky(plocha(), prvkyS(z, T), utvar(T), utvar(T2, 'obraz', ["A'", "B'", "C'"])),
      napoveda: 'Porovnej souřadnice bodu a obrazu. Změnilo se znaménko u jedné, u obou, vyměnily si místo, nebo se ke všem přičetlo stejné číslo?',
    };
  }
};

const konstr: Gen = (rr, id, u) => {
  const t = rr.vyber(['pata', 'uhlopricky', 'opsana'] as const);
  const vyctiV = (T: Bod[]) => `$${T.map((P, i) => texJ('ABCD'[i], P)).join('$, $')}$`;
  for (;;) {
    if (t === 'pata') {
      const [A, B, C] = [nahodny(rr), nahodny(rr), nahodny(rr)];
      if (rr.dalsi() < 0.5) B[1] = A[1];
      else B[0] = A[0];
      if ((delkaRovne(A, B) ?? 0) < 3 || !siroky([A, B, C])) continue;
      const x = resSou({ typ: 'pata', body: [A, B, C] });
      const vod = A[1] === B[1];
      const P: Bod = vod ? [C[0], A[1]] : [A[0], C[1]];
      if (stejne(P, A) || stejne(P, B)) continue;
      return ulohaZapis(id, u, P, x.r, {
        pokyn: `Trojúhelník $ABC$ má vrcholy ${vyctiV([A, B, C])}. Sestroj výšku z vrcholu $C$ na stranu $AB$ (na přímku $AB$) a urči souřadnice její paty $P$.`,
        napoveda: 'Strana $AB$ je rovnoběžná s jednou osou, výška s druhou. Pata leží na výšce i na přímce $AB$: jednu souřadnici má stejnou jako $C$, druhou jako $A$ a $B$.',
        obrReseni: x.obrazek,
        rady: [[vod ? [A[1], C[0]] : [C[1], A[0]], PROHOZENE], [stredB(A, B), 'To je střed strany $AB$. Pata výšky leží kolmo pod (nebo vedle) vrcholu $C$.']],
      });
    }
    if (t === 'uhlopricky') {
      const T = rovnobeznik(rr);
      const P = stredB(T[0], T[2]);
      if (!cely([P]) && rr.dalsi() < 0.7) continue;
      const x = resSou({ typ: 'uhlopricky', body: T });
      return ulohaZapis(id, u, P, x.r, {
        pokyn: `Rovnoběžník $ABCD$ má vrcholy ${vyctiV(T)}. Urči souřadnice průsečíku $P$ jeho úhlopříček.`,
        napoveda: 'Úhlopříčky rovnoběžníku se půlí. Průsečík je střed úsečky $AC$.',
        obrReseni: x.obrazek,
        rady: [[stredB(T[0], T[1]), 'To je střed strany $AB$. Úhlopříčka vede z $A$ do $C$.'], [[P[1], P[0]], PROHOZENE]],
      });
    }
    const [C, a, b] = [nahodny(rr), rr.vyber([-8, -6, -5, -4, 4, 5, 6, 8]), rr.vyber([-6, -5, -4, 4, 5, 6])];
    const A: Bod = [C[0] + a, C[1]];
    const B: Bod = [C[0], C[1] + b];
    if (![A, B].every(vPlose)) continue;
    const x = resSou({ typ: 'opsana', body: [A, B, C] });
    return ulohaZapis(id, u, stredB(A, B), x.r, {
      pokyn: `Trojúhelník $ABC$ má vrcholy ${vyctiV([A, B, C])} a pravý úhel u vrcholu $C$. Sestroj osy stran $AC$ a $BC$ a urči souřadnice jejich průsečíku $S$ (středu kružnice opsané).`,
      napoveda: 'Osa strany prochází jejím středem kolmo. Strany $AC$ a $BC$ jsou rovnoběžné s osami, jejich osy souměrnosti také.',
      obrReseni: x.obrazek,
      rady: [[[(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], 'To je těžiště. Hledáš průsečík os stran.'], [C, 'To je vrchol $C$, průsečík výšek. Hledáš průsečík os stran.']].filter(([P]) => cely([P as Bod])) as [Bod, string][],
    });
  }
};

export const TVRZENI: [string, boolean, string][] = [
  ['Leží bod $[0;\\ 5]$ na ose $x$?', false, 'Ne. První souřadnice je $0$, bod není vpravo ani vlevo od počátku. Leží na ose $y$.'],
  ['Mají všechny body osy $x$ druhou souřadnici $0$?', true, 'Ano. Body osy $x$ nejsou nad ní ani pod ní, a tak je druhá souřadnice $0$.'],
  ['Jsou body $[2;\\ 5]$ a $[5;\\ 2]$ totéž místo?', false, 'Ne. Na pořadí souřadnic záleží: první bod je 2 vpravo a 5 nahoře, druhý 5 vpravo a 2 nahoře.'],
  ['Leží bod se dvěma zápornými souřadnicemi ve III. kvadrantu?', true, 'Ano. Je vlevo od osy $y$ a pod osou $x$, to je III. kvadrant.'],
  ['Patří počátek do I. kvadrantu?', false, 'Ne. Počátek leží na obou osách a body os do žádného kvadrantu nepatří.'],
  ['Leží body $[-3;\\ 1]$ a $[-3;\\ 7]$ na jedné svislé přímce?', true, 'Ano. Mají stejnou první souřadnici, jsou stejně daleko vlevo od osy $y$.'],
  ['Je bod $[-4;\\ 1]$ blíž k ose $y$ než k ose $x$?', false, 'Ne. Od osy $y$ je daleko 4 dílky, od osy $x$ jen 1 dílek.'],
  ['Změní souměrnost podle osy $x$ první souřadnici bodu?', false, 'Ne. Bod se překlopí svisle, mění se znaménko druhé souřadnice.'],
  ['Zůstane bod $[4;\\ 0]$ na místě v souměrnosti podle osy $x$?', true, 'Ano. Leží na ose souměrnosti a body osy se zobrazí samy na sebe.'],
  ['Dají souměrnosti podle osy $x$ a pak podle osy $y$ dohromady souměrnost podle počátku?', true, 'Ano. První změní znaménko druhé souřadnice, druhá znaménko první. Obě znaménka se změní, a to je souměrnost podle počátku.'],
  ['Zvětší se obsah trojúhelníku dvakrát, když obě souřadnice všech vrcholů vynásobíš dvěma?', false, 'Ne. Každá délka se zvětší dvakrát, a tak se obsah zvětší $2 \\cdot 2 = 4$krát.'],
  ['Posune se útvar doleva, když ke všem prvním souřadnicím přičteš $-3$?', true, 'Ano. První souřadnice se zmenší o 3, každý bod se posune o 3 dílky doleva.'],
];

const tvrzeni: Gen = (rr, id, u) => {
  const [otazka, ano, proc] = rr.vyber(TVRZENI);
  return { id, uroven: u, pokyn: otazka, zadaniTex: id, zobrazeniTex: '', odpoved: { typ: 'anoNe', ano }, reseni: [{ reseni: vlastni([{ popis: proc }], `\\text{${ano ? 'Ano' : 'Ne'}}`) }], napoveda: 'Nakresli si soustavu souřadnic a zkus to na konkrétním bodě.' };
};

const SLOVNI: Gen[] = [
  // robot na čtvercové síti
  (rr, id, u) => {
    for (;;) {
      const A = nahodny(rr);
      const k: Bod[] = [[rr.vyber([-7, -5, -4, -3, 3, 4, 5, 7]), 0], [0, rr.vyber([-6, -5, -4, 4, 5, 6])], [rr.vyber([-3, -2, 2, 3]), 0]];
      const x = resSou({ typ: 'cesta', A, kroky: k });
      const B: Bod = [A[0] + k[0][0] + k[2][0], A[1] + k[1][1]];
      const body = [A, [A[0] + k[0][0], A[1]], [A[0] + k[0][0], B[1]], B] as Bod[];
      if (!body.every(vPlose)) continue;
      const s = ([a, b]: Bod) => `o ${ctv(a || b)} ${a > 0 ? 'doprava' : a < 0 ? 'doleva' : b > 0 ? 'nahoru' : 'dolů'}`;
      return ulohaZapis(id, u, B, x.r, {
        slovni: `Robot stojí na čtvercové síti v bodě $${texB(A)}$. Dostane povely: ${s(k[0])}, ${s(k[1])}, ${s(k[2])}. Na jakých souřadnicích skončí?`,
        napoveda: 'Doprava a doleva mění první souřadnici, nahoru a dolů druhou.',
        obrReseni: x.obrazek,
        rady: [[[B[1], B[0]], PROHOZENE], [body[2], 'Zapomněl/a jsi na poslední povel.']],
      });
    }
  },
  // plán města: cesta po ulicích
  (rr, id, u) => {
    for (;;) {
      const [S, D] = [nahodny(rr), nahodny(rr)];
      const [dx, dy] = [Math.abs(S[0] - D[0]), Math.abs(S[1] - D[1])];
      if (dx < 2 || dy < 2) continue;
      const m = rr.vyber([50, 100, 200]);
      const n = dx + dy;
      const C: Bod = [D[0], S[1]];
      const [vetsi, mensi] = [Math.max(S[0], D[0]), Math.min(S[0], D[0])];
      const [vy, my] = [Math.max(S[1], D[1]), Math.min(S[1], D[1])];
      const z = (q: number) => (q < 0 ? `(${q})` : String(q));
      const h = String(n * m);
      const tex = `${n * m >= 1000 ? `${Math.floor((n * m) / 1000)}\\,${String((n * m) % 1000).padStart(3, '0')}` : h}\\ \\text{m}`;
      const res = vlastni(
        [
          { popis: 'Ulice vedou jen vodorovně a svisle. Vodorovně ujdeš rozdíl prvních souřadnic:', latex: `${vetsi} - ${z(mensi)} = ${dx}` },
          { popis: 'Svisle rozdíl druhých souřadnic:', latex: `${vy} - ${z(my)} = ${dy}` },
          { popis: `Celkem je to $${dx} + ${dy} = ${n}$ dílků, každý měří $${m}$ m:` },
        ],
        `${n} \\cdot ${m} = ${tex}`,
      );
      return {
        id,
        uroven: u,
        slovni: `Plán města má soustavu souřadnic, 1 dílek je $${m}$ m. Ulice vedou jen vodorovně a svisle, po každé čáře sítě. Škola je v bodě $${texB(S)}$, Danův dům v bodě $${texB(D)}$. Kolik metrů měří nejkratší cesta po ulicích ze školy domů?`,
        zadaniTex: id,
        odpoved: { typ: 'velicina', hodnota: h, jednotka: 'm', tex, rady: [{ hodnota: String(n), zprava: `To je počet dílků. Každý dílek je ${m} m.` }] },
        jednotka: 'm',
        reseni: [{ reseni: res }],
        obrazekReseni: spojObrazky(plocha(), { pomocne: [{ od: S, do: C, sipka: true }, { od: C, do: D, sipka: true }] }, utvar([S], 'vzor', ['škola']), utvar([D], 'obraz', ['dům'])),
        napoveda: 'Spočítej, o kolik dílků jsou body od sebe vodorovně a o kolik svisle. Sečti to a převeď na metry.',
      };
    }
  },
  // zahrada: čtvrtý roh
  (rr, id, u) => {
    const T = otocPoradi(rr, obdelnik(rr));
    const x = resSou({ typ: 'vrchol', A: T[0], B: T[1], C: T[2], nazev: 'obdélníku' });
    const ctverec = delkaRovne(T[0], T[1]) === delkaRovne(T[1], T[2]);
    return ulohaZapis(id, u, T[3], x.r, {
      slovni: `Na plánku je obdélníková zahrada${ctverec ? ' (shodou okolností čtvercová)' : ''}. Kolíky jsou zatlučené ve třech rozích po řadě $${texJ('A', T[0])}$, $${texJ('B', T[1])}$, $${texJ('C', T[2])}$. Na jaké souřadnice patří čtvrtý kolík $D$?`,
      napoveda: 'Nakresli si tři rohy. Čtvrtý má jednu souřadnici stejnou jako jeden soused a druhou jako druhý soused.',
      obrReseni: x.obrazek,
      rady: [[[T[3][1], T[3][0]], PROHOZENE]],
    });
  },
  // počítačová hra: zrcadlový obraz
  (rr, id, u) => {
    let P: Bod;
    do P = sikmy(rr);
    while (P[0] < 0);
    const x = resSou({ typ: 'zobrazeni', z: osaY, body: [P] });
    return ulohaZapis(id, u, [-P[0], P[1]], x.r, {
      slovni: `Grafička kreslí do hry masku, která je souměrná podle osy $y$. Pravé oko nakreslila do bodu $${texJ('A', P)}$. Na jaké souřadnice patří druhé oko?`,
      napoveda: 'Druhé oko je stejně vysoko a stejně daleko od osy $y$ na druhé straně.',
      obrReseni: x.obrazek,
      rady: radyObrazu(osaY, P),
    });
  },
  // dron přesně uprostřed
  (rr, id, u) => {
    for (;;) {
      const [A, B] = [nahodny(rr), nahodny(rr)];
      if (!cely([stredB(A, B)]) || Math.abs(A[0] - B[0]) < 2 || Math.abs(A[1] - B[1]) < 2) continue;
      const x = resSou({ typ: 'stred', A, B });
      const S = stredB(A, B);
      return ulohaZapis(id, u, S, x.r, {
        slovni: `Dva kamarádi mají na mapě domy v bodech $${texJ('A', A)}$ a $${texJ('B', B)}$. Chtějí se sejít přesně uprostřed úsečky $AB$. Jaké souřadnice má místo setkání $S$?`,
        napoveda: 'Střed má první souřadnici uprostřed mezi prvními souřadnicemi a druhou uprostřed mezi druhými.',
        obrReseni: x.obrazek,
        rady: [[[A[0] + B[0], A[1] + B[1]], 'Součet souřadnic ještě vyděl dvěma.'], [[S[1], S[0]], PROHOZENE]],
      });
    }
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['cti', 0.3, cti],
    ['zakresli', 0.3, zakresli],
    ['ktery', 0.2, ktery],
    ['kvadrant', 0.2, kvadrant],
  ],
  2: [
    ['vrchol', 0.28, vrchol],
    ['delka', 0.15, delka],
    ['stred', 0.2, stred],
    ['obsah', 0.22, obsahG],
    ['tvar', 0.15, tvar],
  ],
  3: [
    ['obraz', 0.24, obrazG],
    ['obrazUtvaru', 0.14, obrazUtvaru],
    ['typ', 0.14, typZ],
    ['konstrukce', 0.18, konstr],
    ['tvrzeni', 0.08, tvrzeni],
    ['slovni', 0.22, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  return TAB[uroven].find(([k]) => k === typ)![2](rr, `so${uroven}-${typ}-${seed}`, uroven);
}

export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)])) as Record<Uroven, string[]>;
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `so3-slovni${i}-${seed}`, 3);
