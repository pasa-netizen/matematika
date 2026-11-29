// Základy zlomků (téma 2.05): rozšiřování, krácení, doplnění do rovnosti a porovnávání.
// Každá funkce vrací postup po krocích tak, jak by ho žák psal do sešitu.

import { nsd, nsn, zl, zkrat, tex, type Krok, type Zlomek } from './zlomky.ts';

export type Znak = '<' | '=' | '>';

/** Postup řešení, jehož výsledkem nemusí být zlomek (třeba porovnání). */
export interface ReseniZaver {
  kroky: Krok[];
  /** zadání v LaTeXu, např. "\frac{18}{24}" */
  zadaniTex: string;
  /** poslední řádek „Výsledek: …“ v LaTeXu, např. "\frac{18}{24} = \frac{3}{4}" */
  zaverTex: string;
}

/** Zlomek vždy se zlomkovou čarou, i když je jmenovatel 1 (např. při krácení 6/2 → 3/1). */
export function texF(z: Zlomek): string {
  const znam = z.c < 0 ? '-' : '';
  return `${znam}\\frac{${Math.abs(z.c)}}{${z.j}}`;
}

/** Zlomek, nebo celé číslo, pokud je jmenovatel 1. */
const texH = (z: Zlomek) => tex(z);

export function porovnejHodnoty(a: Zlomek, b: Zlomek): Znak {
  const d = a.c * b.j - b.c * a.j;
  return d < 0 ? '<' : d > 0 ? '>' : '=';
}

// ---------------------------------------------------------------------------
// Rozšiřování

function krokRozsireni(z: Zlomek, k: number): Krok {
  return {
    popis: `Čitatele i jmenovatele vynásobíme stejným číslem ${k}.`,
    latex: `${texF(z)} = \\frac{${z.c} \\cdot ${k}}{${z.j} \\cdot ${k}} = ${texF(zl(z.c * k, z.j * k))}`,
  };
}

/** Rozšíří zlomek číslem k. Výsledek se nekrátí. */
export function rozsirPostup(z: Zlomek, k: number): ReseniZaver & { vysledek: Zlomek } {
  if (!Number.isInteger(k) || k < 1) throw new Error('Rozšiřovat můžeme jen přirozeným číslem.');
  const vysledek = zl(z.c * k, z.j * k);
  return {
    zadaniTex: texF(z),
    vysledek,
    zaverTex: `${texF(z)} = ${texF(vysledek)}`,
    kroky: [
      krokRozsireni(z, k),
      {
        popis: `Hodnota zlomku se nezměnila. Každý dílek jsme rozdělili na ${k} menší, takže dílků je ${k}krát víc, ale jsou ${k}krát menší.`,
      },
    ],
  };
}

/** Rozšíří zlomek tak, aby měl jmenovatele J. Vrátí null, pokud J není násobkem jmenovatele. */
export function rozsirNaPostup(z: Zlomek, J: number): (ReseniZaver & { vysledek: Zlomek }) | null {
  if (!Number.isInteger(J) || J < z.j || J % z.j !== 0) return null;
  const k = J / z.j;
  const vysledek = zl(z.c * k, J);
  return {
    zadaniTex: texF(z),
    vysledek,
    zaverTex: `${texF(z)} = ${texF(vysledek)}`,
    kroky: [
      {
        popis: `Zjistíme, kolikrát se má jmenovatel zvětšit: ${J} : ${z.j} = ${k}. Zlomek tedy rozšíříme číslem ${k}.`,
      },
      krokRozsireni(z, k),
    ],
  };
}

// ---------------------------------------------------------------------------
// Krácení

const cifernySoucet = (n: number) =>
  String(Math.abs(n))
    .split('')
    .reduce((s, c) => s + Number(c), 0);

function nejmensiPrvocislo(n: number): number {
  for (let p = 2; p * p <= n; p++) if (n % p === 0) return p;
  return n;
}

/** Zdůvodnění, proč jde krátit číslem p (podle znaků dělitelnosti). */
function proc(p: number, c: number, j: number): string {
  if (p === 10) return `Obě čísla končí nulou, takže jsou dělitelná deseti.`;
  if (p === 2) return `Obě čísla jsou sudá, takže jsou dělitelná dvěma.`;
  if (p === 3)
    return `Ciferné součty jsou ${cifernySoucet(c)} a ${cifernySoucet(j)}. Oba jsou dělitelné třemi, takže i obě čísla jsou dělitelná třemi.`;
  if (p === 5) return `Obě čísla končí nulou nebo pětkou, takže jsou dělitelná pěti.`;
  return `Obě čísla jsou dělitelná číslem ${p} (${c} = ${p} · ${c / p}, ${j} = ${p} · ${j / p}).`;
}

/**
 * Zkrátí zlomek na základní tvar. Krátí postupně podle znaků dělitelnosti (10, 2, 3, 5, …)
 * a na konci ukáže, že totéž jde udělat najednou největším společným dělitelem.
 */
export function zkratPostup(z: Zlomek): ReseniZaver & { vysledek: Zlomek } {
  const kroky: Krok[] = [];
  const zadaniTex = texF(z);
  if (z.c === 0) {
    return { zadaniTex, vysledek: zl(0), zaverTex: `${zadaniTex} = 0`, kroky: [{ popis: 'Čitatel je nula, takže zlomek se rovná nule.' }] };
  }
  const D = nsd(z.c, z.j);
  if (D === 1) {
    kroky.push({
      popis: `Čísla ${Math.abs(z.c)} a ${z.j} mají jediného společného dělitele, číslo 1 (jsou nesoudělná). Zlomek už nejde krátit, je v základním tvaru.`,
    });
    return { zadaniTex, vysledek: z, zaverTex: zadaniTex, kroky };
  }

  let c = z.c;
  let j = z.j;
  const pouzite: number[] = [];
  while (nsd(c, j) > 1) {
    const g = nsd(c, j);
    const p = g % 10 === 0 ? 10 : nejmensiPrvocislo(g);
    kroky.push({
      popis: `${proc(p, Math.abs(c), j)} Zkrátíme číslem ${p}.`,
      latex: `${texF(zl(c, j))} = \\frac{${Math.abs(c)} : ${p}}{${j} : ${p}} = ${texF(zl(c / p, j / p))}`,
    });
    pouzite.push(p);
    c /= p;
    j /= p;
  }
  const vysledek = zl(c, j);
  kroky.push({
    popis: `Čísla ${Math.abs(c)} a ${j} už nemají společného dělitele kromě 1. Zlomek je v základním tvaru.`,
  });
  if (pouzite.length > 1) {
    kroky.push({
      popis: `Krátili jsme postupně čísly ${pouzite.join(', ')}. Dohromady je to ${pouzite.join(' · ')} = ${D}, což je největší společný dělitel NSD(${Math.abs(z.c)}, ${z.j}) = ${D}. Kdo ho vidí hned, může zkrátit najednou:`,
      latex: `${zadaniTex} = \\frac{${Math.abs(z.c)} : ${D}}{${z.j} : ${D}} = ${texF(vysledek)}`,
    });
  }
  if (j === 1) {
    kroky.push({ popis: `Jmenovatel je 1, takže zlomek se rovná celému číslu ${c}.`, latex: `${texF(vysledek)} = ${c}` });
  }
  return { zadaniTex, vysledek, zaverTex: `${zadaniTex} = ${texH(vysledek)}`, kroky };
}

// ---------------------------------------------------------------------------
// Doplnění chybějícího čísla v rovnosti dvou zlomků

export interface Doplneni {
  /** známý zlomek vlevo */
  zlomek: Zlomek;
  /** známá část zlomku vpravo */
  zname: { kde: 'citatel' | 'jmenovatel'; hodnota: number };
}

/** Řádek zadání, např. "\frac{3}{4} = \frac{?}{20}". */
export function texDoplneni(d: Doplneni, misto = '?'): string {
  const vpravo = d.zname.kde === 'jmenovatel' ? `\\frac{${misto}}{${d.zname.hodnota}}` : `\\frac{${d.zname.hodnota}}{${misto}}`;
  return `${texF(d.zlomek)} = ${vpravo}`;
}

/** Spočítá chybějící číslo. Vrátí null, pokud žádné přirozené číslo nevyhovuje. */
export function doplnPostup(d: Doplneni): (ReseniZaver & { hledane: number }) | null {
  const z = d.zlomek;
  const n = d.zname.hodnota;
  const kroky: Krok[] = [];
  // pracujeme s čitatelem nebo jmenovatelem známého zlomku
  const vzor = (x: Zlomek) => (d.zname.kde === 'jmenovatel' ? x.j : x.c);
  let x = z;
  if (n % vzor(x) !== 0) {
    const zz = zkrat(z);
    if (zz.c === z.c || n % vzor(zz) !== 0) return null;
    const D = nsd(z.c, z.j);
    kroky.push({
      popis: `${n} není násobkem čísla ${vzor(z)}, proto zlomek nejdřív zkrátíme na základní tvar (číslem ${D}).`,
      latex: `${texF(z)} = \\frac{${z.c} : ${D}}{${z.j} : ${D}} = ${texF(zz)}`,
    });
    x = zz;
  }
  if (vzor(x) === 0) return null;
  const k = n / vzor(x);
  const hledane = d.zname.kde === 'jmenovatel' ? x.c * k : x.j * k;
  const co = d.zname.kde === 'jmenovatel' ? 'Jmenovatel' : 'Čitatel';
  const druhy = d.zname.kde === 'jmenovatel' ? 'čitatele' : 'jmenovatele';
  kroky.push({
    popis: `${co} se změnil z ${vzor(x)} na ${n}, tedy ${n} : ${vzor(x)} = ${k}, zlomek se rozšířil číslem ${k}. Stejným číslem musíme vynásobit i ${druhy}.`,
    latex: krokRozsireni(x, k).latex,
  });
  const vysl = d.zname.kde === 'jmenovatel' ? zl(hledane, n) : zl(n, hledane);
  return {
    zadaniTex: texDoplneni(d),
    hledane,
    zaverTex: `${texF(z)} = ${texF(vysl)}`,
    kroky,
  };
}

// ---------------------------------------------------------------------------
// Porovnávání

export interface PorovnejVolby {
  /** jak zapsat čísla v zadání (výchozí: zlomek, celé číslo bez zlomkové čáry) */
  texA?: string;
  texB?: string;
}

/** Porovná dva zlomky (i celá čísla a nepravé zlomky) a vysvětlí postup. */
export function porovnejPostup(a: Zlomek, b: Zlomek, volby: PorovnejVolby = {}): ReseniZaver & { znak: Znak } {
  const ta = volby.texA ?? texH(a);
  const tb = volby.texB ?? texH(b);
  const znak = porovnejHodnoty(a, b);
  const kroky: Krok[] = [];
  const zadaniTex = `${ta} \\;?\\; ${tb}`;
  const zaverTex = `${ta} ${znak} ${tb}`;
  const vetsi = znak === '>' ? ta : tb;

  if (znak !== '=' && a.j === b.j) {
    kroky.push({
      popis: `Oba zlomky mají stejného jmenovatele ${a.j}, dílky jsou tedy stejně velké. Větší je ten zlomek, který má víc dílků, tedy větší čitatel.`,
      latex: `${a.c} ${znak} ${b.c} \\quad\\Rightarrow\\quad ${zaverTex}`,
    });
    return { zadaniTex, zaverTex, znak, kroky };
  }

  if (znak !== '=' && a.c === b.c && a.c > 0) {
    kroky.push({
      popis: `Oba zlomky mají stejného čitatele ${a.c}, máme tedy stejný počet dílků. Větší je ten zlomek, jehož dílky jsou větší. To je ten s menším jmenovatelem, protože celek je rozdělený na méně částí.`,
      latex: `${Math.min(a.j, b.j)} < ${Math.max(a.j, b.j)} \\quad\\Rightarrow\\quad ${zaverTex}`,
    });
    return { zadaniTex, zaverTex, znak, kroky };
  }

  const nadJednou = (z: Zlomek) => z.c >= z.j;
  if (a.c > 0 && b.c > 0 && nadJednou(a) !== nadJednou(b)) {
    const velky = nadJednou(a) ? a : b;
    const [tv, tm] = nadJednou(a) ? [ta, tb] : [tb, ta];
    const popisVelky =
      velky.j === 1
        ? `${tv} je celé číslo, nejméně 1.`
        : velky.c === velky.j
          ? `Zlomek ${'$'}${tv}${'$'} má stejného čitatele i jmenovatele, rovná se 1.`
          : `Zlomek ${'$'}${tv}${'$'} má čitatele větší než jmenovatele, je tedy větší než 1.`;
    kroky.push({
      popis: `Stačí porovnat s jedničkou. ${popisVelky} Zlomek ${'$'}${tm}${'$'} má čitatele menšího než jmenovatele, je tedy menší než 1.`,
      latex: `${tm} < 1 \\le ${tv}`,
    });
    kroky.push({ popis: `Větší je ${'$'}${vetsi}${'$'}.`, latex: zaverTex });
    return { zadaniTex, zaverTex, znak, kroky };
  }

  // obecný postup: společný jmenovatel
  const L = nsn(a.j, b.j);
  const ka = L / a.j;
  const kb = L / b.j;
  if (a.j === b.j) {
    kroky.push({ popis: `Oba zlomky mají stejného jmenovatele ${a.j}, porovnáme čitatele.` });
  } else if (a.j === 1 || b.j === 1) {
    kroky.push({ popis: `Celé číslo zapíšeme jako zlomek se jmenovatelem ${L}, stejným jako má druhý zlomek.` });
  } else if (L === Math.max(a.j, b.j)) {
    kroky.push({
      popis: `Zlomky převedeme na stejného jmenovatele. ${L} je násobkem čísla ${Math.min(a.j, b.j)}, takže stačí rozšířit jen zlomek se jmenovatelem ${Math.min(a.j, b.j)}.`,
    });
  } else {
    kroky.push({ popis: `Zlomky převedeme na společného jmenovatele. Nejmenší je NSN(${a.j}, ${b.j}) = ${L}.` });
  }
  const radky: string[] = [];
  for (const [z, k] of [
    [a, ka],
    [b, kb],
  ] as const) {
    if (k === 1) continue;
    radky.push(z.j === 1 ? `${z.c} = \\frac{${z.c} \\cdot ${k}}{${k}} = ${texF(zl(z.c * k, L))}` : krokRozsireni(z, k).latex!);
  }
  if (radky.length) kroky.push({ popis: `Rozšíříme na jmenovatele ${L}.`, latex: radky.join('\\qquad ') });
  const A = zl(a.c * ka, L);
  const B = zl(b.c * kb, L);
  kroky.push({
    popis:
      znak === '='
        ? 'Po převodu mají zlomky stejného čitatele i jmenovatele. Jsou to dva zápisy téhož čísla.'
        : 'Teď mají oba zlomky stejně velké dílky. Porovnáme čitatele.',
    latex: `${texF(A)} ${znak} ${texF(B)} \\quad\\Rightarrow\\quad ${zaverTex}`,
  });
  return { zadaniTex, zaverTex, znak, kroky };
}
