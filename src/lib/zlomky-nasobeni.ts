// Násobení a dělení zlomků (téma 2.07): součin, podíl, převrácené číslo a složený zlomek.
// Postup odpovídá tomu, jak ho žák píše do sešitu: smíšená čísla převede na nepravé zlomky,
// dělení nahradí násobením převráceným číslem, před násobením krátí (i křížem) a nakonec násobí.
//
// Pravidla ověřena: Fraus, Přehled učiva Matematika 7 (2023), přehled „Zlomky“ (stejskalovag.websnadno.cz):
//   a/b · c/d = (a·c)/(b·d);  a/b : c/d = a/b · d/c;  převrácené číslo k a/b je b/a, součin je 1;
//   složený zlomek (a/b)/(c/d) = a/b : c/d = (a·d)/(b·c); krátit „do kříže“ až v násobení.

import { jeNepravy, naSmisene, nsd, tex, zkrat, zl, type Krok, type Operand, type Zlomek } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';

export type OperaceND = '·' | ':';

export interface ReseniND extends ReseniZobrazeni {
  zadaniTex: string;
  vysledek: Zlomek;
}

// ---------------------------------------------------------------------------
// Výpočty bez postupu

export function vynasob(a: Zlomek, b: Zlomek): Zlomek {
  return zkrat(zl(a.c * b.c, a.j * b.j));
}

/** Převrácené číslo; nula žádné nemá (vrací null). */
export function prevracene(z: Zlomek): Zlomek | null {
  if (z.c === 0) return null;
  return zl(z.j, z.c);
}

export function vydel(a: Zlomek, b: Zlomek): Zlomek {
  const p = prevracene(b);
  if (!p) throw new Error('Nulou dělit nejde.');
  return vynasob(a, p);
}

// ---------------------------------------------------------------------------
// Zápis v LaTeXu

/** Operand tak, jak ho žák zadal (zlomek, smíšené číslo, celé číslo). */
function texO(o: Operand): string {
  if (o.zapis === 'cele') return String(o.hodnota.c / o.hodnota.j);
  return tex(o.hodnota, { smisene: o.zapis === 'smisene' });
}

/** Zlomek vždy se zlomkovou čarou (i se jmenovatelem 1). */
function texF(z: Zlomek): string {
  return `${z.c < 0 ? '-' : ''}\\frac{${Math.abs(z.c)}}{${z.j}}`;
}

const zavorka = (t: string, zaporne: boolean) => (zaporne ? `\\left(${t}\\right)` : t);
const texOZ = (o: Operand) => zavorka(texO(o), o.hodnota.c < 0);
const texFZ = (z: Zlomek) => zavorka(texF(z), z.c < 0);
const cisloZ = (n: number) => (n < 0 ? `(${n})` : String(n));
const opTex = (op: OperaceND) => (op === '·' ? '\\cdot' : ':');

export function zadaniND(a: Operand, op: OperaceND, b: Operand): string {
  return `${texO(a)} ${opTex(op)} ${texOZ(b)}`;
}

/** Složený zlomek: hlavní zlomková čára, nahoře a, dole b. */
export function texSlozeny(a: Operand, b: Operand): string {
  const t = (o: Operand) => (o.zapis === 'zlomek' ? `\\dfrac{${o.hodnota.c}}{${o.hodnota.j}}` : texO(o));
  // mezery \; prodlouží hlavní zlomkovou čáru, aby byla vidět
  return `\\dfrac{\\;${t(a)}\\;}{\\;${t(b)}\\;}`;
}

// ---------------------------------------------------------------------------
// Jednotlivé kroky

function krokPrevodu(ops: Operand[]): Krok | null {
  const radky: string[] = [];
  for (const o of ops) {
    if (o.zapis === 'smisene' && jeNepravy(o.hodnota)) {
      const s = naSmisene(o.hodnota);
      const z = s.zaporne ? '-' : '';
      radky.push(`${z}${s.cele}\\frac{${s.c}}{${s.j}} = ${z}\\frac{${s.cele} \\cdot ${s.j} + ${s.c}}{${s.j}} = ${tex(o.hodnota)}`);
    }
  }
  if (!radky.length) return null;
  return {
    popis:
      (radky.length > 1 ? 'Smíšená čísla převedeme na nepravé zlomky' : 'Smíšené číslo převedeme na nepravý zlomek') +
      ': celou část vynásobíme jmenovatelem a přičteme čitatele. Se smíšeným číslem rovnou násobit ani dělit nejde.',
    latex: radky.join('\\qquad '),
  };
}

/**
 * Krácení před násobením. Čitatelé [c1, c2] a jmenovatelé [j1, j2] dvou zlomků; krátit smíme
 * jen čitatele se jmenovatelem (ve stejném zlomku, nebo křížem).
 */
function zkratPredNasobenim(cit: number[], jm: number[], kroky: Krok[]): { cit: number[]; jm: number[] } {
  cit = [...cit];
  jm = [...jm];
  const zapis = () => `\\frac{${cit.map(cisloZ).join(' \\cdot ')}}{${jm.join(' \\cdot ')}}`;
  const pary: [number, number][] = [
    [0, 0],
    [1, 1],
    [0, 1],
    [1, 0],
  ];
  const kraceni: { text: string; latex: string }[] = [];
  for (const [i, k] of pary) {
    const g = nsd(cit[i], jm[k]);
    if (g <= 1 || cit[i] === 0) continue;
    const pred = zapis();
    const kde = i === k ? 've stejném zlomku' : 'křížem';
    const text = `čitatel ${Math.abs(cit[i])} a jmenovatel ${jm[k]} (${kde}): obě čísla vydělíme číslem ${g}`;
    cit[i] /= g;
    jm[k] /= g;
    kraceni.push({ text, latex: `${pred} = ${zapis()}` });
  }
  if (kraceni.length === 1) {
    kroky.push({ popis: `Než vynásobíme, zkrátíme ${kraceni[0].text}.`, latex: kraceni[0].latex });
  } else if (kraceni.length > 1) {
    kraceni.forEach((k, n) =>
      kroky.push({ popis: `${n === 0 ? 'Než vynásobíme, zkrátíme' : 'Ještě zkrátíme'} ${k.text}.`, latex: k.latex }),
    );
  }
  return { cit, jm };
}

function krokySmisene(vysledek: Zlomek, kroky: Krok[]) {
  if (vysledek.j !== 1 && jeNepravy(vysledek)) {
    const s = naSmisene(vysledek);
    kroky.push({
      popis: `Výsledek je nepravý zlomek. Můžeme ho zapsat jako smíšené číslo: ${Math.abs(vysledek.c)} : ${vysledek.j} = ${s.cele}, zbytek ${s.c}.`,
      latex: `${tex(vysledek)} = ${tex(vysledek, { smisene: true })}`,
    });
  }
}

// ---------------------------------------------------------------------------
// Násobení a dělení s postupem

/**
 * Vynásobí nebo vydělí dva operandy (zlomky, smíšená a celá čísla) a vrátí postup krok za krokem.
 * Při dělení nulou vyhodí chybu.
 */
export function nasobDelPostup(a: Operand, op: OperaceND, b: Operand, volby: { zadaniTex?: string; uvodniKroky?: Krok[] } = {}): ReseniND {
  const zadaniTex = volby.zadaniTex ?? zadaniND(a, op, b);
  const kroky: Krok[] = [...(volby.uvodniKroky ?? [])];
  if (op === ':' && b.hodnota.c === 0) throw new Error('Nulou dělit nejde.');

  // 1) smíšená čísla → nepravé zlomky
  const prevod = krokPrevodu([a, b]);
  if (prevod) kroky.push(prevod);

  let x = a.hodnota;
  let y = b.hodnota;

  // 2) dělení → násobení převráceným číslem
  if (op === ':') {
    const p = prevracene(y)!;
    const celeDelitel = b.zapis === 'cele';
    kroky.push({
      popis: celeDelitel
        ? `Dělení nahradíme násobením převráceným číslem. Převrácené číslo k ${y.c} je ${'$'}${tex(p)}${'$'}, protože ${'$'}${y.c} = \\frac{${y.c}}{1}${'$'} a po prohození čitatele a jmenovatele dostaneme ${'$'}${texF(p)}${'$'}.`
        : `Dělení nahradíme násobením převráceným číslem: dělence opíšeme a dělitele převrátíme (prohodíme jeho čitatele a jmenovatele). Převrácené číslo k ${'$'}${tex(y)}${'$'} je ${'$'}${p.j === 1 ? `${texF(p)} = ${p.c}` : tex(p)}${'$'}.`,
      latex: `${tex(x)} : ${y.j === 1 ? cisloZ(y.c) : texFZ(y)} = ${tex(x)} \\cdot ${texFZ(p)}`,
    });
    y = p;
  }

  // 3) nula
  if (x.c === 0 || y.c === 0) {
    kroky.push({ popis: 'Jeden z činitelů je nula, takže i součin je nula.', latex: `${tex(x)} \\cdot ${texFZ(y)} = 0` });
    return { zadaniTex, vysledek: zl(0), kroky };
  }

  // 4) celá čísla zapíšeme jako zlomek se jmenovatelem 1 (jen pro násobení se zlomkem);
  //    převrácené číslo dělitele je už zapsané se zlomkovou čarou
  const yZPrevraceni = op === ':';
  const prevest = x.j === 1 && (y.j !== 1 || yZPrevraceni) ? x : y.j === 1 && x.j !== 1 && !yZPrevraceni ? y : null;
  if (prevest) {
    const n = prevest;
    kroky.push({
      popis: `Celé číslo ${n.c} zapíšeme jako zlomek se jmenovatelem 1. Pak násobíme čitatele čitatelem a jmenovatele jmenovatelem, takže celým číslem násobíme jen čitatele.`,
      latex: `${n.c} = \\frac{${n.c}}{1}`,
    });
  }

  // 5) zapíšeme na jednu zlomkovou čáru a krátíme
  const cit0 = [x.c, y.c];
  const jm0 = [x.j, y.j];
  kroky.push({
    popis: 'Násobíme čitatele čitatelem a jmenovatele jmenovatelem. Zapíšeme to na jednu zlomkovou čáru, zatím nenásobíme.',
    latex: `${texF(x)} \\cdot ${texFZ(y)} = \\frac{${cit0.map(cisloZ).join(' \\cdot ')}}{${jm0.join(' \\cdot ')}}`,
  });
  const { cit, jm } = zkratPredNasobenim(cit0, jm0, kroky);

  // 6) vynásobíme
  const surovy = zl(cit[0] * cit[1], jm[0] * jm[1]);
  kroky.push({
    popis: 'Vynásobíme čitatele a jmenovatele.',
    latex: `\\frac{${cit.map(cisloZ).join(' \\cdot ')}}{${jm.join(' \\cdot ')}} = ${texF(surovy)}`,
  });
  const vysledek = zkrat(surovy);
  if (vysledek.j === 1) {
    kroky.push({ popis: `Jmenovatel je 1, výsledek je celé číslo ${vysledek.c}.`, latex: `${texF(surovy)} = ${vysledek.c}` });
  }
  krokySmisene(vysledek, kroky);
  return { zadaniTex, vysledek, kroky };
}

/** Převrácené číslo s postupem. Pro nulu vrací null. */
export function prevracenePostup(o: Operand): ReseniND | null {
  const z = o.hodnota;
  const p = prevracene(z);
  if (!p) return null;
  const kroky: Krok[] = [];
  const zadaniTex = texO(o);
  const prevod = krokPrevodu([o]);
  if (prevod) kroky.push(prevod);
  if (z.j === 1) {
    kroky.push({
      popis: `Celé číslo zapíšeme jako zlomek se jmenovatelem 1 a prohodíme čitatele a jmenovatele.`,
      latex: `${z.c} = \\frac{${z.c}}{1} \\quad\\rightarrow\\quad ${texF(p)}`,
    });
  } else {
    kroky.push({
      popis: `Prohodíme čitatele a jmenovatele: čitatel ${Math.abs(z.c)} půjde dolů, jmenovatel ${z.j} nahoru.${z.c < 0 ? ' Znaménko minus zůstane.' : ''}`,
      latex: `${texF(z)} \\quad\\rightarrow\\quad ${texF(p)}`,
    });
  }
  const pz = zkrat(p);
  if (pz.j === 1 && p.j === 1 && z.j !== 1) {
    kroky.push({ popis: `Jmenovatel je 1, převrácené číslo je celé číslo ${pz.c}.`, latex: `${texF(p)} = ${pz.c}` });
  } else if (pz.c !== p.c) {
    kroky.push({ popis: 'Výsledek zkrátíme na základní tvar.', latex: `${texF(p)} = ${tex(pz)}` });
  }
  kroky.push({
    popis: 'Zkouška: číslo a jeho převrácené číslo dávají po vynásobení vždycky 1.',
    latex: `${texF(zkrat(z))} \\cdot ${texFZ(pz)} = \\frac{${cisloZ(zkrat(z).c)} \\cdot ${cisloZ(pz.c)}}{${zkrat(z).j} \\cdot ${pz.j}} = 1`,
  });
  return { zadaniTex, vysledek: pz, kroky, zaverTex: `\\text{převrácené číslo k } ${zadaniTex} \\text{ je } ${tex(pz)}` };
}

/** Složený zlomek a/b nad c/d: hlavní zlomková čára znamená dělení. */
export function slozenyPostup(a: Operand, b: Operand): ReseniND {
  if (b.hodnota.c === 0) throw new Error('Jmenovatel složeného zlomku nesmí být nula.');
  const zadaniTex = texSlozeny(a, b);
  const uvod: Krok = {
    popis: 'Hlavní (nejdelší) zlomková čára znamená dělení: horní číslo vydělíme dolním.',
    latex: `${zadaniTex} = ${zadaniND(a, ':', b)}`,
  };
  const r = nasobDelPostup(a, ':', b, { zadaniTex, uvodniKroky: [uvod] });
  if (a.zapis === 'zlomek' && b.zapis === 'zlomek' && a.hodnota.c > 0 && b.hodnota.c > 0) {
    const A = a.hodnota;
    const B = b.hodnota;
    r.kroky.push({
      popis: `Zkratka: součin vnějších čísel (${A.c} a ${B.j}) dělený součinem vnitřních čísel (${A.j} a ${B.c}). Vyjde totéž.`,
      latex: `${zadaniTex} = \\frac{${A.c} \\cdot ${B.j}}{${A.j} \\cdot ${B.c}} = ${tex(r.vysledek)}`,
    });
  }
  return r;
}
