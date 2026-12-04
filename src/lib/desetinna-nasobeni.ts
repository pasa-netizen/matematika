// Násobení a dělení desetinných čísel (téma 2.04): posun desetinné čárky při násobení a dělení
// 10, 100, 1 000 …, násobení zpaměti i písemně, dělení přirozeným i desetinným číslem, zaokrouhlení
// podílu a zkouška. Všechno s postupem, jak ho žák píše do sešitu. Počítá se přesně v celých
// číslech (desetinné číslo = celé číslo n a počet desetinných míst d, viz desetinna.ts).
//
// Postupy ověřeny ze tří nezávislých zdrojů, které se shodují:
//   - M. Krynický: Matematika pro 6. ročník, kapitola Desetinná čísla, lekce 1.2.6–1.2.25
//     (realisticky.cz): při násobení 10, 100, 1 000 se čárka posune o 1, 2, 3 místa doprava, při
//     dělení doleva (52,1 · 100 = 5 210; 0,0062 : 100 = 0,000062; 450 : 10 000 = 0,045);
//     desetinné číslo krát přirozené: „postupujeme jako při násobení přirozených čísel, ve výsledku
//     vyznačíme tolik desetinných míst, kolik jich obsahuje činitel s desetinou čárkou“
//     (2,15 · 12 = 25,80; 7,85 · 583 = 4 576,55); dvě desetinná čísla: „počet desetinných míst ve
//     výsledku … se rovná součtu počtu desetinných míst“ (2,14 · 3,9 = 8,346; 0,29 · 0,018 =
//     0,00522), činitele pod sebou zarovnané vpravo, mezivýsledky od číslice jednotek, odhad
//     2,14 · 3,9 ≐ 2 · 4 = 8; „násobení číslem menším než 1 zmenšuje“; dělení přirozeným číslem:
//     „jakmile narazíme v dělenci na desetinnou čárku, napíšeme ji i do výsledku“, pod dělenec
//     se píšou jen zbytky (64,75 : 5 = 12,95 se zbytky 14, 47, 25, 0), připisování nul
//     (3,1 : 4 = 0,775); dělení desetinným číslem: „vynásobíme obě čísla stejným číslem tak, aby
//     dělitel byl přirozené číslo“ (12,45 : 0,3 = 124,5 : 3 = 41,5), zkouška s původním dělitelem;
//   - Umíme to (FI MU), shrnutí Násobení a Dělení desetinných čísel: „obě čísla vynásobíme, jako
//     kdyby desetinnou čárku vůbec neměla … výsledek tolik desetinných míst jako oba činitelé
//     dohromady“ (5 · 0,4 = 2,0; 2,5 · 0,05 = 0,125; 0,9 · 0,8 = 0,72), kontrola odhadem;
//     „dělence i dělitele vynásobíme dostatečně velkou mocninou desítky“ (0,36 : 1,2 = 36 : 120 = 0,3);
//   - J. Bílek, E. Čech a kol.: Aritmetika pro 1. a 2. třídu středních škol (SNU 1951, DML-CZ):
//     písemné násobení 49,5 · 37 = 1 831,5 a 34,2 · 6,84 = 233,928 s odhadem pro kontrolu čárky,
//     písemné dělení se zbytky (1 073 : 37 = 29; 107,3 : 37 = 2,9; 0,345 : 15 = 0,023),
//     „po vyčerpání všech číslic v dělenci připisujeme nuly … stačí si je tam myslit“
//     (218 : 16 = 13,625), „máme-li počítat na dvě desetinná místa, počítáme v podílu o jedno
//     místo navíc a podíl zaokrouhlíme“ (1 624,5 : 35 ≐ 46,41), dělení desetinným zlomkem:
//     „podíl se nezmění, jestliže dělence i dělitele znásobíme týmž číslem“ (0,9828 : 0,27 = 3,64).

import {
  bezNul,
  celaCast,
  desetinnaCast,
  mist,
  naMista,
  naRad,
  nejvyssiRad,
  prectiDes,
  texD,
  textD,
  texTabulka,
  zaokrouhli,
  type Des,
  type ReseniDes,
} from './desetinna.ts';
import type { Krok } from './zlomky.ts';
import { bunkyZTextu, radekKonci, type BunkaM, type Mrizka, type RadekM } from './mrizka.ts';

const P10 = (k: number) => 10 ** k;

export type OpND = '·' | ':';

/** Nejvíc desetinných míst podílu, když se nezaokrouhluje. */
export const MAX_MIST_DELENI = 6;

// ---------------------------------------------------------------------------
// Výpočty

export const nasob = (a: Des, b: Des): Des => ({ n: a.n * b.n, d: a.d + b.d });

/** 10, 100, 1 000 … (přirozené číslo) */
export const jeMocninaDeseti = (x: Des) => x.d === 0 && x.n >= 10 && /^10+$/.test(String(x.n));

/** Celé číslo n zapsané jako desetinné číslo bez míst. */
const cele = (n: number): Des => ({ n, d: 0 });

/** Číslo posunuté o k řádů: k > 0 desetkrát … větší, k < 0 menší. Bez nul na konci. */
export function posun(x: Des, k: number): Des {
  if (k >= x.d) return { n: x.n * P10(k - x.d), d: 0 };
  return bezNul({ n: x.n, d: x.d - k });
}

/** Počet číslic přirozeného čísla. */
const cislic = (n: number) => String(Math.abs(n)).length;

const KRAT: Record<number, string> = { 1: 'desetkrát', 2: 'stokrát', 3: 'tisíckrát', 4: 'desetitisíckrát', 5: 'stotisíckrát', 6: 'milionkrát' };
const MIST_SLOVA = (k: number) => `${k} ${k === 1 ? 'místo' : k <= 4 ? 'místa' : 'míst'}`;
const NUL_SLOVA = (k: number) => `${k === 1 ? 'jednu nulu' : `${k} ${k <= 4 ? 'nuly' : 'nul'}`}`;

/** Zaokrouhlí na nejvyšší řád (na jednu platnou číslici), pro odhad. */
export function naNejvyssiRad(x: Des): Des {
  if (x.n === 0) return x;
  let r: number;
  if (celaCast(x) >= 1) r = nejvyssiRad(x);
  else {
    const ds = desetinnaCast(x);
    r = ds.search(/[1-9]/) + 1;
  }
  return bezNul(zaokrouhli(x, r));
}

// ---------------------------------------------------------------------------
// Čtení zadání

/** „2,14 · 3,9“, „2,14 * 3,9“, „64,75 : 5“, „3 / 0,5“. Null, když zápis nedává smysl. */
export function prectiPriklad(vstup: string): { a: Des; op: OpND; b: Des } | null {
  const m = vstup
    .trim()
    .match(/^(.+?)\s*([·*×xX⋅:÷/])\s*(.+)$/);
  if (!m) return null;
  const a = prectiDes(m[1]);
  const b = prectiDes(m[3]);
  if (!a || !b || a.n < 0 || b.n < 0) return null;
  const op: OpND = ':÷/'.includes(m[2]) ? ':' : '·';
  return { a, op, b };
}

// ---------------------------------------------------------------------------
// Násobení a dělení 10, 100, 1 000 …

/**
 * Násobení nebo dělení číslem 10^k posunem desetinné čárky. Když je činitel 10^k zapsaný první
 * (100 · 0,65), nastav obracene, aby zadání zůstalo, jak bylo napsané.
 */
export function posunPostup(x: Des, op: OpND, k: number, obracene = false): ReseniDes & { vysl: Des } {
  if (k < 1 || k > 6) throw new Error('Umím násobit a dělit jen 10, 100, … 1 000 000.');
  const m = cele(P10(k));
  const vysl = posun(x, op === '·' ? k : -k);
  const opT = op === '·' ? '\\cdot' : ':';
  const zadaniTex = obracene && op === '·' ? `${texD(m)} \\cdot ${texD(x)}` : `${texD(x)} ${opT} ${texD(m)}`;
  const kroky: Krok[] = [];
  const smer = op === '·' ? 'doprava' : 'doleva';
  kroky.push({
    popis:
      `${op === '·' ? 'Násobíme' : 'Dělíme'} číslem ${textD(m)}, to má ${NUL_SLOVA(k)}. Desetinnou čárku proto posuneme o ${MIST_SLOVA(k)} ${smer}. ` +
      `Číslo bude ${KRAT[k]} ${op === '·' ? 'větší' : 'menší'}.`,
  });
  if (op === '·' && x.d < k) {
    const doplneno = naMista(x, k);
    kroky.push({
      popis: `Číslo ${textD(x)} má za čárkou ${x.d === 0 ? 'žádné místo' : `jen ${mist(x.d)}`}. Abychom mohli čárku posunout o ${MIST_SLOVA(k)}, doplníme na konec nuly. Hodnota se tím nezmění.`,
      latex: `${texD(x)} = ${texD(doplneno)}`,
    });
  }
  if (op === ':') {
    const c = String(celaCast(x));
    const potreba = k + 1;
    if (c.length < potreba) {
      const doplneno = `${c.padStart(potreba, '0')}${x.d ? '{,}' + desetinnaCast(x) : ''}`;
      kroky.push({
        popis:
          `Před čárkou ${celaCast(x) === 0 ? 'je jen nula' : `${c.length === 1 ? 'je jen 1 číslice' : `jsou jen ${c.length} číslice`}`}. ` +
          `Abychom mohli čárku posunout o ${MIST_SLOVA(k)} doleva, doplníme na začátek nuly (hodnota se nezmění). Po posunutí zůstane před čárkou nula.`,
        latex: `${texD(x)} = ${doplneno}`,
      });
    }
  }
  kroky.push({
    popis:
      `V řádové tabulce se každá číslice posune o ${k === 1 ? 'jeden řád' : `${k} řády`} ${op === '·' ? 'doleva: z jednotek se stanou desítky, z desetin jednotky' : 'doprava: z jednotek se stanou desetiny, z desítek jednotky'}${k > 1 ? ' a tak dále' : ''}. ` +
      `Čárka v tabulce zůstává na místě, posouvají se číslice. Je to totéž, jako bychom posunuli čárku ${smer}.`,
    // řádová tabulka jen pro řády, které umí (tisíce až desetitisíciny)
    latex: Math.min(nejvyssiRad(x), nejvyssiRad(vysl)) >= -3 && Math.max(x.d, vysl.d) <= 4 ? texTabulka([x, vysl]) : undefined,
  });
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texD(vysl)}`, vysl };
}

// ---------------------------------------------------------------------------
// Násobení

/** Písemné násobení přirozených čísel horni · dolni jako mřížka a řádky mezivýsledků. */
function pisemneNasobeni(horni: Des, dolni: Des, vysl: Des, popis: string): { mrizka: Mrizka; radky: string[] } {
  const H = horni.n;
  const cifryD = String(dolni.n).split('').map(Number).reverse(); // od jednotek
  const mezi = cifryD.map((c) => H * c);
  // šířka: nejdelší řádek (mezivýsledek posunutý o i míst nebo výsledek s čárkou)
  const vyslText = textD(vysl).replace(/\s/g, '');
  const horniT = textD(horni).replace(/\s/g, '');
  const dolniT = textD(dolni).replace(/\s/g, '');
  const delky = [
    horniT.replace(',', '').length,
    dolniT.replace(',', '').length + 1,
    ...mezi.map((p, i) => (p === 0 ? cislic(H) : cislic(p)) + i),
    vyslText.replace(',', '').length,
  ];
  const sirka = Math.max(...delky);
  const konec = sirka - 1;
  const radky: RadekM[] = [];
  radky.push(radekKonci(bunkyZTextu(horniT), konec));
  const dolniB = bunkyZTextu(dolniT);
  const radekD = radekKonci(dolniB, konec);
  // znaménko krát úplně vlevo
  radekD.bunky[0] = { z: '·' };
  radky.push(radekD);
  if (mezi.length > 1) {
    mezi.forEach((p, i) => {
      const t = p === 0 ? '0'.repeat(cislic(H)) : String(p);
      radky.push(radekKonci(bunkyZTextu(t), konec - i, i === 0));
    });
  }
  const vyslB = bunkyZTextu(vyslText, { vysl: true });
  radky.push(radekKonci(vyslB, konec, true));
  // radky pro LaTeX: násobení jednotlivými číslicemi a součet
  const tx: string[] = cifryD.map((c, i) => `${texD(cele(H))} \\cdot ${c} = ${texD(cele(mezi[i]))}${i ? `\\;\\text{ (o ${i} ${i === 1 ? 'místo' : 'místa'} vlevo)}` : ''}`);
  if (mezi.length > 1) {
    const scitance = mezi.map((p, i) => p * P10(i)).filter((p) => p > 0);
    if (scitance.length > 1) tx.push(`${scitance.map((p) => texD(cele(p))).join(' + ')} = ${texD(cele(H * dolni.n))}`);
  }
  return { mrizka: { radky, popis }, radky: tx };
}

export function nasobeniPostup(a: Des, b: Des): ReseniDes & { vysl: Des } {
  if (a.n < 0 || b.n < 0) throw new Error('Počítáme s kladnými čísly.');
  if (jeMocninaDeseti(b) && a.n !== 0) return posunPostup(a, '·', cislic(b.n) - 1);
  if (jeMocninaDeseti(a) && b.n !== 0) return posunPostup(b, '·', cislic(a.n) - 1, true);
  const zadaniTex = `${texD(a)} \\cdot ${texD(b)}`;
  const kroky: Krok[] = [];
  if (a.n === 0 || b.n === 0) {
    kroky.push({ popis: 'Jeden z činitelů je nula, a když násobíme nulou, vyjde vždy nula.' });
    return { zadaniTex, kroky, zaverTex: `${zadaniTex} = 0`, vysl: cele(0) };
  }
  const A = cele(a.n);
  const B = cele(b.n);
  const P = a.n * b.n;
  const mst = a.d + b.d;
  const surovy: Des = { n: P, d: mst };
  const vysl = bezNul(surovy);
  const zpameti = Math.min(cislic(a.n), cislic(b.n)) === 1 && Math.max(cislic(a.n), cislic(b.n)) <= 2;

  if (mst === 0) {
    // obě čísla přirozená: jen pro úplnost (kalkulačka)
    if (zpameti) kroky.push({ popis: 'Obě čísla jsou přirozená, násobíme zpaměti.', latex: `${zadaniTex} = ${texD(vysl)}` });
    else {
      const [h, d] = cislic(a.n) >= cislic(b.n) ? [a, b] : [b, a];
      const p = pisemneNasobeni(h, d, vysl, `Písemné násobení ${textD(h)} · ${textD(d)}`);
      kroky.push({ popis: 'Obě čísla jsou přirozená, násobíme písemně pod sebou.', mrizka: p.mrizka, latex: `\\begin{array}{l} ${p.radky.join(' \\\\ ')} \\end{array}` });
    }
    return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texD(vysl)}`, vysl };
  }

  const bezCarky = (x: Des) => (x.d ? `${textD(x)} → ${textD(cele(x.n))}` : textD(x));
  if (zpameti) {
    kroky.push({
      popis: `Násobíme, jako by čísla neměla desetinnou čárku${a.d && b.d ? '' : ' (přirozené číslo ji nemá)'}: ${[a, b].filter((x) => x.d).map(bezCarky).join(', ')}. Zpaměti:`,
      latex: `${texD(A)} \\cdot ${texD(B)} = ${texD(cele(P))}`,
    });
  } else {
    const [h, d] = cislic(a.n) >= cislic(b.n) ? [a, b] : [b, a];
    const prohozeno = h !== a;
    const p = pisemneNasobeni(h, d, surovy, `Písemné násobení ${textD(h)} · ${textD(d)} = ${textD(surovy)}`);
    kroky.push({
      popis:
        `Násobíme písemně, jako by čísla neměla desetinné čárky. Činitele napíšeme pod sebe a zarovnáme je vpravo, čárky pod sebou být nemusí.` +
        (prohozeno ? ` Nahoru dáme číslo s více číslicemi, součin se tím nezmění.` : '') +
        (cislic(d.n) > 1 ? ` Horní číslo násobíme postupně každou číslicí dolního zprava. Každý další mezivýsledek píšeme o jedno místo víc vlevo a nakonec mezivýsledky sečteme.` : ''),
      mrizka: p.mrizka,
      latex: `\\begin{array}{l} ${p.radky.join(' \\\\ ')} \\end{array}`,
    });
  }
  const popisMist = (x: Des) => (x.d === 0 ? `${textD(x)} je přirozené číslo a nemá žádné desetinné místo` : `${textD(x)} má ${mist(x.d)}`);
  const kratke = cislic(P) <= mst;
  kroky.push({
    popis:
      `Teď napíšeme desetinnou čárku. Činitel ${popisMist(a)}, ${popisMist(b)}. Součin bude mít ${a.d} + ${b.d} = ${mist(mst)}, odpočítáme je zprava.` +
      (kratke ? ` Číslo ${P} má jen ${cislic(P)} ${cislic(P) === 1 ? 'číslici' : cislic(P) <= 4 ? 'číslice' : 'číslic'}, chybějící místa doplníme zleva nulami a před čárku napíšeme 0.` : ''),
    latex: `${zadaniTex} = ${texD(surovy)}`,
  });
  if (vysl.d !== surovy.d) {
    kroky.push({
      popis: `Nuly na konci desetinné části hodnotu nemění, můžeme je vynechat. Pozor: vynecháváme je až po odpočítání desetinných míst.`,
      latex: `${texD(surovy)} = ${texD(vysl)}`,
    });
  }
  if (!zpameti) {
    const oa = naNejvyssiRad(a);
    const ob = naNejvyssiRad(b);
    const odhad = nasob(oa, ob);
    const radky = [
      ...(oa.n === a.n && oa.d === a.d ? [] : [`${texD(a)} \\doteq ${texD(oa)}`]),
      ...(ob.n === b.n && ob.d === b.d ? [] : [`${texD(b)} \\doteq ${texD(ob)}`]),
      `${texD(oa)} \\cdot ${texD(ob)} = ${texD(bezNul(odhad))}`,
    ];
    kroky.push({
      popis: `Kontrola odhadem: činitele zaokrouhlíme na nejvyšší řád a vynásobíme zpaměti. Výsledek ${textD(vysl)} má vyjít přibližně ${textD(bezNul(odhad))}. Tak poznáme, že je čárka na správném místě.`,
      latex: `\\begin{array}{l} ${radky.join(' \\\\ ')} \\end{array}`,
    });
  }
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} = ${texD(vysl)}`, vysl };
}

// ---------------------------------------------------------------------------
// Dělení

export interface DeleniVolby {
  /** když dělení nevychází: zaokrouhlit podíl na tolik desetinných míst (0 = na jednotky) */
  mist?: number;
}

interface Deleni {
  /** podíl tak, jak se vypočítal (s případným místem navíc) */
  podil: Des;
  presne: boolean;
  mrizka: Mrizka;
  /** dílčí kroky „14 : 5 = 2 (zb. 4)“ v LaTeXu */
  radky: string[];
  /** připisovali jsme k dělenci nuly */
  mysleneNuly: boolean;
  /** v dělenci zbyly na konci jen nuly, opsali jsme je do podílu */
  opsaneNuly: boolean;
  /** celá část dělence je menší než dělitel (podíl začíná 0,) */
  nulaCelych: boolean;
}

/**
 * Písemné dělení desetinného čísla přirozeným číslem dělitel, jak se píše v české škole:
 * „dělenec : dělitel = podíl“ na jednom řádku, pod dělencem jen zbytky s připsanou další číslicí.
 */
function pisemneDeleni(delenec: Des, delitel: number, limit: number): Deleni {
  const intS = String(celaCast(delenec));
  const decS = desetinnaCast(delenec);
  const cifry = (intS + decS).split('').map(Number);
  const posledniCela = intS.length - 1;
  const radkyTex: string[] = [];
  /** zbytkové řádky: text a index číslice dělence, pod kterou končí */
  const zbytky: { t: string; i: number }[] = [];
  /** číslice podílu s indexem číslice dělence, ke které patří */
  const podil: { c: number; i: number }[] = [];
  const cele0 = celaCast(delenec);
  let r: number;
  let i: number;
  let nulaCelych = false;
  let prvniNenula = false;
  if (cele0 < delitel) {
    nulaCelych = true;
    r = cele0;
    i = posledniCela;
    podil.push({ c: 0, i });
    radkyTex.push(`${cele0} : ${delitel} = 0 \\;(\\text{zb. } ${cele0})`);
  } else {
    // nejkratší začátek celé části, který je aspoň tak velký jako dělitel
    let cur = 0;
    i = -1;
    do {
      i++;
      cur = cur * 10 + cifry[i];
    } while (cur < delitel);
    const q = Math.floor(cur / delitel);
    r = cur - q * delitel;
    podil.push({ c: q, i });
    radkyTex.push(`${cur} : ${delitel} = ${q} \\;(\\text{zb. } ${r})`);
    prvniNenula = true;
  }
  let mysleneNuly = false;
  let opsaneNuly = false;
  const desMist = () => podil.filter((p) => p.i > posledniCela).length;
  for (;;) {
    // zbytek nula a v dělenci zbývají jen nuly: ty se jen opíšou do podílu
    if (r === 0 && cifry.slice(i + 1).every((c) => c === 0)) {
      for (let j = i + 1; j <= posledniCela; j++) {
        podil.push({ c: 0, i: j });
        opsaneNuly = true;
      }
      break;
    }
    if (desMist() >= limit) break;
    i++;
    if (i >= cifry.length) {
      // číslice došly: připíšeme (myšlenou) nulu
      cifry.push(0);
      mysleneNuly = true;
    }
    const d = cifry[i];
    const cur = r * 10 + d;
    const q = Math.floor(cur / delitel);
    if (prvniNenula) zbytky.push({ t: `${r}${d}`, i });
    radkyTex.push(`${cur} : ${delitel} = ${q} \\;(\\text{zb. } ${cur - q * delitel})`);
    podil.push({ c: q, i });
    if (q > 0) prvniNenula = true;
    r = cur - q * delitel;
  }
  const pocetCifer = cifry.length;
  // poslední zbytek pod poslední zpracovanou číslici
  zbytky.push({ t: String(r), i });

  // podíl jako číslo
  const desetinne = podil.filter((p) => p.i > posledniCela);
  const podilN = Number(podil.map((p) => p.c).join(''));
  const podilD: Des = { n: podilN, d: desetinne.length };

  // mřížka: první řádek dělenec : dělitel = podíl, pod ním zbytky
  const real = String(celaCast(delenec)).length + decS.length;
  const delenecB: BunkaM[] = [];
  for (let j = 0; j < pocetCifer; j++) {
    const b: BunkaM = { z: String(cifry[j]) };
    if (j >= real) b.slabe = true;
    if (j === posledniCela && pocetCifer > intS.length) {
      b.carka = true;
      if (!decS) b.slabe = true;
    }
    delenecB.push(b);
  }
  const podilB: BunkaM[] = podil.map((p, k) => ({
    z: String(p.c),
    vysl: true,
    carka: p.i === posledniCela && k < podil.length - 1 && podil[k + 1].i > posledniCela,
  }));
  // u „0,“ (nula celých) se nula zobrazí jen jednou
  const prvni: (BunkaM | null)[] = [
    // znaky : a = mají každý svůj čtvereček, bez mezer kolem (jako v sešitě, a vejde se to na telefon)
    ...delenecB,
    { z: ':' },
    ...bunkyZTextu(String(delitel)),
    { z: '=' },
    ...podilB,
  ];
  const radky: RadekM[] = [{ bunky: prvni }];
  for (const z of zbytky) radky.push(radekKonci(bunkyZTextu(z.t), z.i));
  const mrizka: Mrizka = { radky, popis: '' };
  const presne = r === 0 && cifry.slice(i + 1).every((c) => c === 0);
  return { podil: podilD, presne, mrizka, radky: radkyTex, mysleneNuly, opsaneNuly, nulaCelych };
}

export function deleniPostup(a: Des, b: Des, volby: DeleniVolby = {}): ReseniDes & { vysl: Des; presne: boolean } {
  if (a.n < 0 || b.n < 0) throw new Error('Počítáme s kladnými čísly.');
  if (b.n === 0) throw new Error('Nulou dělit nelze.');
  if (jeMocninaDeseti(b)) return { ...posunPostup(a, ':', cislic(b.n) - 1), presne: true };
  const zadaniTex = `${texD(a)} : ${texD(b)}`;
  const kroky: Krok[] = [];
  if (a.n === 0) {
    kroky.push({ popis: 'Nula dělená jakýmkoli nenulovým číslem je nula.' });
    return { zadaniTex, kroky, zaverTex: `${zadaniTex} = 0`, vysl: cele(0), presne: true };
  }
  // dělitel bez zbytečných nul na konci (0,80 → 0,8), aby se násobilo co nejmenším číslem
  const bb = bezNul(b);
  let A = a;
  const k = bb.d;
  if (k > 0) {
    A = k >= a.d ? { n: a.n * P10(k - a.d), d: 0 } : { n: a.n, d: a.d - k };
    const Bn = cele(bb.n);
    const doplnit = a.d < k;
    kroky.push({
      popis:
        `Dělitel ${textD(b)} není přirozené číslo. Dělence i dělitele vynásobíme číslem ${textD(cele(P10(k)))}, tedy v obou posuneme desetinnou čárku o ${MIST_SLOVA(k)} doprava. ` +
        `Podíl se tím nezmění, protože obě čísla zvětšíme stejně${bb.d !== b.d ? ' (nuly na konci dělitele předem vynecháme)' : ''}.` +
        (doplnit ? ` Dělenec ${textD(a)} ${a.d ? `má jen ${mist(a.d)}` : 'nemá žádné desetinné místo'}, chybějící místa doplníme nulami.` : '') +
        ` Teď dělíme přirozeným číslem ${textD(Bn)}.`,
      latex: `${zadaniTex} = ${texD(A)} : ${texD(Bn)}`,
    });
  }
  const B = bb.n;
  const limit = volby.mist !== undefined ? volby.mist + 1 : MAX_MIST_DELENI;
  const del = pisemneDeleni(A, B, limit);
  if (!del.presne && volby.mist === undefined) {
    throw new Error(`Dělení nevychází ani na ${MAX_MIST_DELENI} desetinných míst. Zvol, na kolik míst se má podíl zaokrouhlit.`);
  }
  const zapisDeleni = `${textD(A)} : ${textD(cele(B))}`;
  del.mrizka.popis = `Písemné dělení ${zapisDeleni} = ${textD(del.podil)}`;
  const vety: string[] = [
    'Dělíme písemně stejně jako přirozená čísla, od nejvyššího řádu. Pod dělenec píšeme jen zbytky a ke každému připíšeme další číslici dělence.',
  ];
  if (del.nulaCelych)
    vety.push(`Celá část dělence ${celaCast(A)} je menší než ${B}, celých se do ní nevejde ani jednou. Podíl proto začíná nulou celých: napíšeme 0 a desetinnou čárku.`);
  if (A.d > 0 || del.mysleneNuly) vety.push('Jakmile připíšeme první číslici za desetinnou čárkou, napíšeme desetinnou čárku i do podílu.');
  if (del.mysleneNuly) vety.push('Když číslice dělence dojdou a zbytek ještě není nula, připisujeme nuly. Stačí si je myslet, v zápisu jsou šedé.');
  if (del.opsaneNuly) vety.push('Zbytek vyšel 0 a v dělenci zbyly jen nuly, ty opíšeme do podílu.');
  kroky.push({
    popis: vety.join(' '),
    mrizka: del.mrizka,
    latex: `\\begin{array}{l} ${del.radky.join(' \\\\ ')} \\end{array}`,
  });
  let vysl = bezNul(del.podil);
  let presne = del.presne;
  if (volby.mist !== undefined && (!del.presne || del.podil.d > volby.mist)) {
    presne = false;
    vysl = zaokrouhli(del.podil, volby.mist);
    kroky.push({
      popis: del.presne
        ? `Podíl má víc desetinných míst, než potřebujeme. Zaokrouhlíme ho ${naRad(volby.mist)}.`
        : `Dělení nevychází, zbytek pořád není nula. Proto jsme podíl vypočítali na ${mist(volby.mist + 1)}, o jedno víc, než potřebujeme, a teď ho zaokrouhlíme ${naRad(volby.mist)}.`,
      latex: `${texD(del.podil)} \\doteq ${texD(vysl)}`,
    });
  }
  const soucin = bezNul(nasob(vysl, b));
  if (presne) {
    kroky.push({
      popis: `Zkouška: podíl vynásobíme dělitelem, musí vyjít dělenec.${k > 0 ? ` Násobíme původním dělitelem ${textD(b)}, ne upraveným.` : ''}`,
      latex: `${texD(vysl)} \\cdot ${texD(b)} = ${texD(soucin)}`,
    });
  } else {
    kroky.push({
      popis: `Zkouška: zaokrouhlený podíl vynásobíme ${k > 0 ? 'původním ' : ''}dělitelem. Vyjde ${textD(soucin)}, to je skoro přesně dělenec ${textD(a)}. Přesně vyjít nemůže, protože jsme zaokrouhlovali.`,
      latex: `${texD(vysl)} \\cdot ${texD(b)} = ${texD(soucin)}`,
    });
  }
  return { zadaniTex, kroky, zaverTex: `${zadaniTex} ${presne ? '=' : '\\doteq'} ${texD(vysl)}`, vysl, presne };
}

/** Postup pro výpočet a · b nebo a : b (u dělení případně se zaokrouhlením). */
export function operacePostup(a: Des, op: OpND, b: Des, volby: DeleniVolby = {}): ReseniDes & { vysl: Des } {
  return op === '·' ? nasobeniPostup(a, b) : deleniPostup(a, b, volby);
}
