// Generátor příkladů k tématu 2.49: výrazy s proměnnou, hodnota výrazu, zápis situace výrazem.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-017 „Modeluje reálné problémy pomocí
// výrazů, upravuje je a vyhodnocuje.“):
//   Na začátku  modelování výrazů s oporou o obrázek a jednoduchou situaci
//   Na cestě    práce s výrazy, kde už je potřeba pořadí operací a záporná čísla
//   Splněno     „Používá výrazy pro znázornění problémových situací s více proměnnými.“
// Na webu:
//   1 = Na začátku – hodnota jednoduchého výrazu pro přirozené číslo, slovní spojení výrazem
//       (o 5 větší, dvojnásobek, polovina…), jednoduchá situace výrazem, dosazení do vzorce
//   2 = Na cestě   – hodnota pro záporná čísla, desetinná čísla a zlomky, mocniny (2x² × (2x)²),
//       dvě proměnné; tabulka hodnot; složitější slovní spojení (ČŠI: o 3 menší než dvojnásobek…);
//       situace o dvou krocích
//   3 = Splněno    – situace s více proměnnými, rostoucí vzory (výraz pro n-tý obrázek, kolik
//       v n-tém obrázku, kolikátý obrázek), kdy výraz nemá smysl, náročnější hodnoty výrazů
//       (záporné číslo za proměnnou se záporným koeficientem, Schánělec 2016)

import { hodnotaPostup, prectiVyraz, smyslPostup, tabulkaPostup, texV, VZORY, vzorHodnotaPostup, vzorVyrazPostup, vzorZpetPostup, zapisPostup, pocetVzoru, tvarCo, type CastZapisu, type DruhVzoru, type ReseniV } from './vyrazy.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Odpovědi a pomocné funkce

const odpVyraz = (v: string): Odpoved => ({ typ: 'vyraz', vyraz: v, tex: texV(prectiVyraz(v)) });
const odpHodnota = (r: ReseniV): Odpoved => ({ typ: 'hodnota', hodnota: r.vysl, tex: r.vysTex });

const NAP_DOSAZENI = 'Za proměnnou dosaď číslo. Mezi číslo a dosazené číslo napiš tečku (3a pro a = 4 je 3 · 4). Pak počítej podle pořadí operací: mocniny, násobení a dělení, sčítání a odčítání.';
const NAP_ZAPORNE = 'Záporné číslo dosazuj do závorky: pro x = −3 je −2x = −2 · (−3) a x² = (−3)². Pak počítej podle pořadí operací.';
const NAP_ZAPIS = 'Čti zadání po částech a každou část zapiš: „o 5 větší“ je + 5, „dvojnásobek“ je 2 ·, „polovina“ je : 2. Pak zkus dosadit nějaké číslo a ověř, že výraz dává to, co má.';

/** Proměnné, které se dosazují: jedno písmeno. */
const PROMENNE = ['x', 'a', 'y', 'b', 'n', 'k', 'm', 't'];

/** Výraz ze šablony: {a}, {b}, {c} jsou čísla, {v} a {w} proměnné. */
const sablona = (s: string, h: Record<string, string | number>) => s.replace(/\{(\w)\}/g, (_m, k: string) => String(h[k]));

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

/** Úloha „urči hodnotu výrazu“. */
function hodnotaPriklad(id: string, u: Uroven, vyraz: string, hodnoty: Record<string, string>, napoveda: string): Priklad {
  const res = hodnotaPostup(vyraz, hodnoty);
  const pro = Object.entries(hodnoty)
    .map(([k, x]) => `${k} = ${texCislaZTextu(x)}`)
    .join(',\\ ');
  return priklad(id, u, {
    pokyn: 'Urči hodnotu výrazu.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: `${res.zadaniTex} = \\;? \\qquad \\text{pro } ${pro}`,
    odpoved: odpHodnota(res),
    reseni: [{ reseni: res }],
    napoveda,
  });
}

/** Číslo zapsané textem (−3, 1/2, 0,5) v LaTeXu. */
function texCislaZTextu(x: string): string {
  const m = x.match(/^(-?)(\d+)\/(\d+)$/);
  if (m) return `${m[1]}\\frac{${m[2]}}{${m[3]}}`;
  return x.replace(',', '{,}');
}
// ---------------------------------------------------------------------------
// Úroveň 1

const SABLONY1 = ['{a}{v} + {b}', '{a}{v} - {b}', '{a}({v} + {b})', '{v}^2 + {b}', '{a}{v}^2', '{b} + {a}{v}', '{a}({v} - 1)', '{v}^2 - {v}', '{a}{v} + {b}{w}', '{v}{w} + {b}'];

function hodnota1(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const s = r0.vyber(SABLONY1);
    const [v, w] = dvojicePromennych(r0);
    const vyraz = sablona(s, { a: r0.cislo(2, 9), b: r0.cislo(1, 12), v, w });
    const hodnoty: Record<string, string> = { [v]: String(r0.cislo(1, 10)) };
    if (s.includes('{w}')) hodnoty[w] = String(r0.cislo(1, 10));
    const p = hodnotaPriklad(id, u, vyraz, hodnoty, NAP_DOSAZENI);
    if (p.odpoved.typ === 'hodnota' && p.odpoved.hodnota.c < 0) continue;
    return p;
  }
}

function dvojicePromennych(r0: Rng): [string, string] {
  const pary: [string, string][] = [
    ['x', 'y'],
    ['a', 'b'],
    ['m', 'n'],
    ['c', 'd'],
    ['k', 't'],
  ];
  const p = r0.vyber(pary);
  if (r0.dalsi() < 0.5) return p;
  return [r0.vyber(PROMENNE.filter((x) => x !== p[1])), p[1]];
}

const NASOBEK: Record<number, string> = { 2: 'dvojnásobek', 3: 'trojnásobek', 4: 'čtyřnásobek', 5: 'pětinásobek', 10: 'desetinásobek' };
const KRAT: Record<number, string> = { 2: 'dvakrát', 3: 'třikrát', 4: 'čtyřikrát', 5: 'pětkrát', 6: 'šestkrát', 10: 'desetkrát' };
const DIL: Record<number, [string, string]> = { 2: ['polovina', 'poloviny'], 3: ['třetina', 'třetiny'], 4: ['čtvrtina', 'čtvrtiny'], 5: ['pětina', 'pětiny'], 10: ['desetina', 'desetiny'] };

interface Spojeni {
  text: string;
  vyraz: string;
  casti: CastZapisu[];
  /** číslo pro zkoušku, když se nehodí výchozí */
  cislo?: string;
}

/** Jednoduchá slovní spojení s jednou proměnnou. */
const SPOJENI1: ((r0: Rng, v: string) => Spojeni)[] = [
  (r0, v) => {
    const c = r0.cislo(2, 12);
    return { text: `číslo o ${c} větší než $${v}$`, vyraz: `${v} + ${c}`, casti: [{ text: `„O ${c} větší“ znamená k číslu $${v}$ přičíst ${c}:`, vyraz: `${v} + ${c}` }] };
  },
  (r0, v) => {
    const c = r0.cislo(2, 12);
    return { text: `číslo o ${c} menší než $${v}$`, vyraz: `${v} - ${c}`, casti: [{ text: `„O ${c} menší“ znamená od čísla $${v}$ odečíst ${c}. Pozor na pořadí: odečítáš od $${v}$, ne od ${c}.`, vyraz: `${v} - ${c}` }] };
  },
  (r0, v) => {
    const c = r0.vyber([2, 3, 4, 5, 6, 10]);
    return { text: `číslo ${KRAT[c]} větší než $${v}$`, vyraz: `${c}${v}`, casti: [{ text: `„${KRAT[c][0].toUpperCase()}${KRAT[c].slice(1)} větší“ znamená ${c}krát víc, tedy násobit ${c}. Znak násobení mezi číslem a proměnnou se nepíše: $${c} \\cdot ${v} = ${c}${v}$.`, vyraz: `${c}${v}` }] };
  },
  (r0, v) => {
    const c = r0.vyber([2, 3, 4, 5, 10]);
    return { text: `${NASOBEK[c]} čísla $${v}$`, vyraz: `${c}${v}`, casti: [{ text: `${NASOBEK[c][0].toUpperCase()}${NASOBEK[c].slice(1)} je číslo ${c}krát větší:`, vyraz: `${c}${v}` }] };
  },
  (r0, v) => {
    const c = r0.vyber([2, 3, 4, 5, 10]);
    return { cislo: String(6 * c), text: `${DIL[c][0]} čísla $${v}$`, vyraz: `${v}/${c}`, casti: [{ text: `${DIL[c][0][0].toUpperCase()}${DIL[c][0].slice(1)} znamená číslo vydělit ${c}. Dělení můžeš zapsat zlomkovou čarou:`, vyraz: `${v}/${c}` }] };
  },
  (_r0, v) => ({ text: `druhá mocnina čísla $${v}$`, vyraz: `${v}^2`, casti: [{ text: `Druhá mocnina je číslo vynásobené samo sebou, $${v} \\cdot ${v}$:`, vyraz: `${v}^2` }] }),
  (_r0, v) => ({ cislo: '-4', text: `číslo opačné k číslu $${v}$`, vyraz: `-${v}`, casti: [{ text: 'Opačné číslo má opačné znaménko. Napiš před proměnnou minus:', vyraz: `-${v}` }] }),
  (r0, v) => {
    const c = r0.cislo(2, 15);
    return { text: `součet čísla $${v}$ a čísla ${c}`, vyraz: `${v} + ${c}`, casti: [{ text: 'Součet znamená sčítat:', vyraz: `${v} + ${c}` }] };
  },
  (r0, v) => {
    const c = r0.cislo(5, 30);
    return { text: `rozdíl čísel ${c} a $${v}$`, vyraz: `${c} - ${v}`, casti: [{ text: `Rozdíl čísel ${c} a $${v}$ znamená od prvního čísla odečíst druhé, v tomto pořadí:`, vyraz: `${c} - ${v}` }] };
  },
  (r0, v) => {
    const c = r0.cislo(2, 9);
    return { text: `součin čísel ${c} a $${v}$`, vyraz: `${c}${v}`, casti: [{ text: `Součin znamená násobit. Tečku mezi číslem a proměnnou nepíšeš: $${c} \\cdot ${v} = ${c}${v}$.`, vyraz: `${c}${v}` }] };
  },
  (r0, v) => {
    const c = r0.cislo(2, 9);
    return { cislo: String(5 * c), text: `podíl čísla $${v}$ a čísla ${c}`, vyraz: `${v} : ${c}`, casti: [{ text: `Podíl znamená dělit, první číslo druhým. Můžeš psát $${v} : ${c}$ i zlomkem $\\frac{${v}}{${c}}$:`, vyraz: `${v} : ${c}` }] };
  },
];

function zapisSpojeni(r0: Rng, id: string, u: Uroven, s: Spojeni, v: Record<string, string>): Priklad {
  const res = zapisPostup(s.casti, s.vyraz, v);
  return priklad(id, u, {
    slovni: `Zapiš výrazem: ${s.text}.`,
    zadaniTex: res.zadaniTex,
    odpoved: odpVyraz(s.vyraz),
    reseni: [{ reseni: res }],
    napoveda: NAP_ZAPIS,
  });
}

function zapis1(r0: Rng, id: string, u: Uroven): Priklad {
  const v = r0.vyber(PROMENNE);
  const s = r0.vyber(SPOJENI1)(r0, v);
  return zapisSpojeni(r0, id, u, s, { [v]: s.cislo ?? r0.vyber(['10', '4', '6', '20']) });
}

interface Situace {
  text: string;
  vyraz: string;
  casti: CastZapisu[];
  zkouska: Record<string, string>;
  popis?: string;
  napoveda?: string;
}

/** Jednoduché situace s jednou proměnnou. */
const SITUACE1: ((r0: Rng) => Situace)[] = [
  (r0) => {
    const c = r0.vyber([12, 15, 18, 22, 25]);
    return { text: `Sešit stojí ${c} Kč. Kolik korun zaplatíš za $n$ sešitů? Zapiš výrazem.`, vyraz: `${c}n`, casti: [{ text: `Jeden sešit stojí ${c} Kč, $n$ sešitů stojí $n$krát víc: $${c} \\cdot n$.`, vyraz: `${c}n` }], zkouska: { n: '3' }, popis: `3 sešity za $3 \\cdot ${c}$ Kč` };
  },
  (r0) => {
    const c = r0.vyber([15, 18, 20, 24]);
    return { text: `Cyklista jede stálou rychlostí ${c} km/h. Kolik kilometrů ujede za $t$ hodin? Zapiš výrazem.`, vyraz: `${c}t`, casti: [{ text: `Za hodinu ujede ${c} km, za $t$ hodin $t$krát víc:`, vyraz: `${c}t` }], zkouska: { t: '2' }, popis: 'za 2 hodiny dvakrát víc' };
  },
  (r0) => {
    const c = r0.cislo(2, 6);
    return { text: `Petrovi je $x$ let. Jeho sestra je o ${c} ${c < 5 ? 'roky' : 'let'} starší. Kolik let je sestře? Zapiš výrazem.`, vyraz: `x + ${c}`, casti: [{ text: `Sestra je o ${c} ${c < 5 ? 'roky' : 'let'} starší, a tak k Petrovu věku přičteš ${c}:`, vyraz: `x + ${c}` }], zkouska: { x: '12' }, popis: `Petrovi 12 let, sestře o ${c} víc` };
  },
  (r0) => {
    const c = r0.cislo(2, 6);
    return { text: `Janě je $j$ let. Kolik let jí bylo před ${c} lety? Zapiš výrazem.`, vyraz: `j - ${c}`, casti: [{ text: `Před ${c} lety byla o ${c} ${c < 5 ? 'roky' : 'let'} mladší, a tak ${c} odečteš:`, vyraz: `j - ${c}` }], zkouska: { j: '14' } };
  },
  () => ({ text: 'Čtverec má stranu $a$ cm. Kolik centimetrů měří jeho obvod? Zapiš výrazem.', vyraz: '4a', casti: [{ text: 'Čtverec má čtyři stejné strany: $a + a + a + a = 4a$.', vyraz: '4a' }], zkouska: { a: '5' }, popis: 'čtverec se stranou 5 cm' }),
  () => ({ text: 'Rovnostranný trojúhelník má stranu $p$ cm. Kolik centimetrů měří jeho obvod? Zapiš výrazem.', vyraz: '3p', casti: [{ text: 'Rovnostranný trojúhelník má tři stejné strany: $p + p + p = 3p$.', vyraz: '3p' }], zkouska: { p: '4' } }),
  (r0) => {
    const c = r0.cislo(9, 16);
    return { text: `Ve třídě je $d$ dívek a ${c} chlapců. Kolik žáků je ve třídě? Zapiš výrazem.`, vyraz: `d + ${c}`, casti: [{ text: 'Počet žáků je součet dívek a chlapců:', vyraz: `d + ${c}` }], zkouska: { d: '12' } };
  },
  (r0) => {
    const c = r0.cislo(2, 7);
    // ČŠI: Petr má p jedniček, Karel o 5 méně → p − 5
    return { text: `Petr má o ${c} jedniček z matematiky víc než Karel. Petr má $p$ jedniček. Kolik jedniček má Karel? Zapiš výrazem.`, vyraz: `p - ${c}`, casti: [{ text: `Petr má o ${c} víc, a tak Karel má o ${c} méně než Petr:`, vyraz: `p - ${c}` }], zkouska: { p: '10' }, popis: 'Karel má méně než Petr' };
  },
  (r0) => {
    const c = r0.vyber([24, 30, 36, 48, 60]);
    return { text: `${c} bonbonů rozdělíš rovným dílem mezi $n$ dětí. Kolik bonbonů dostane každé dítě? Zapiš výrazem.`, vyraz: `${c}/n`, casti: [{ text: 'Rozdělit rovným dílem znamená dělit počtem dětí:', vyraz: `${c}/n` }], zkouska: { n: '6' } };
  },
];

function situace1(r0: Rng, id: string, u: Uroven): Priklad {
  return situacePriklad(id, u, r0.vyber(SITUACE1)(r0));
}

function situacePriklad(id: string, u: Uroven, s: Situace): Priklad {
  const res = zapisPostup(s.casti, s.vyraz, s.zkouska, s.popis);
  return priklad(id, u, { slovni: s.text, zadaniTex: res.zadaniTex, odpoved: odpVyraz(s.vyraz), reseni: [{ reseni: res }], napoveda: s.napoveda ?? NAP_ZAPIS });
}

/** Dosazení do vzorce nebo do výrazu ze situace. */
const VZORCE1: ((r0: Rng) => { text: string; vyraz: string; hodnoty: Record<string, string>; jednotka?: string; uvaha?: string })[] = [
  (r0) => {
    const a = r0.cislo(3, 15);
    const b = r0.cislo(2, a);
    return { text: `Obvod obdélníku se počítá výrazem $2(a + b)$. Kolik centimetrů měří obvod obdélníku se stranami $a = ${a}$ cm a $b = ${b}$ cm?`, vyraz: '2(a + b)', hodnoty: { a: String(a), b: String(b) }, jednotka: 'cm' };
  },
  (r0) => {
    const a = r0.cislo(3, 12);
    return { text: `Obsah čtverce se stranou $a$ je $a^2$. Kolik čtverečních centimetrů má čtverec se stranou ${a} cm?`, vyraz: 'a^2', hodnoty: { a: String(a) }, jednotka: 'cm²' };
  },
  (r0) => {
    const n = r0.cislo(5, 30);
    return { text: `Na řadu $n$ čtverců ze sirek potřebuješ $3n + 1$ sirek. Kolik sirek potřebuješ na ${n} čtverců?`, vyraz: '3n + 1', hodnoty: { n: String(n) }, jednotka: 'sirek' };
  },
  (r0) => {
    const k = r0.cislo(3, 20);
    const c = r0.vyber([40, 50, 60]);
    const d = r0.vyber([25, 28, 30, 32]);
    return { text: `Taxi stojí ${c} Kč za nástup a ${d} Kč za každý kilometr. Za $k$ kilometrů tedy zaplatíš $${c} + ${d}k$ korun. Kolik korun zaplatíš za ${k} km?`, vyraz: `${c} + ${d}k`, hodnoty: { k: String(k) }, jednotka: 'Kč' };
  },
  (r0) => {
    const t = r0.vyber([0, 10, 20, 25, 30, 35, 40, 100]);
    return { text: `Teplotu ve stupních Fahrenheita spočítáš z teploty $t$ ve stupních Celsia výrazem $1{,}8t + 32$. Kolik stupňů Fahrenheita je ${t} °C?`, vyraz: '1,8t + 32', hodnoty: { t: String(t) }, jednotka: '°F' };
  },
];

function vzorec1(r0: Rng, id: string, u: Uroven): Priklad {
  const z = r0.vyber(VZORCE1)(r0);
  const res = hodnotaPostup(z.vyraz, z.hodnoty);
  return priklad(id, u, { slovni: z.text, zadaniTex: res.zadaniTex, odpoved: odpHodnota(res), reseni: [{ reseni: res }], jednotka: z.jednotka, napoveda: 'Do výrazu dosaď daná čísla místo písmen. Pak počítej podle pořadí operací: nejdřív závorky a mocniny, pak násobení, nakonec sčítání.' });
}

// ---------------------------------------------------------------------------
// Úroveň 2

/** Hodnota pro záporná čísla, zlomky, desetinná čísla, mocniny, dvě proměnné. */
const SABLONY2: { s: string; hodnoty: (r0: Rng) => Record<string, string>; nap?: string }[] = [
  { s: '-{a}x + {b}', hodnoty: (r0) => ({ x: `-${r0.cislo(1, 6)}` }) },
  { s: 'x^2 - {a}x', hodnoty: (r0) => ({ x: `-${r0.cislo(1, 5)}` }) },
  { s: '{a}x^2', hodnoty: (r0) => ({ x: `-${r0.cislo(1, 5)}` }), nap: 'Nejdřív umocni dosazené číslo, až potom násob: 2x² pro x = −3 je 2 · (−3)² = 2 · 9.' },
  { s: '({a}x)^2', hodnoty: (r0) => ({ x: String(r0.cislo(1, 5)) }), nap: 'Tady se umocňuje celá závorka: nejdřív spočítej, co je v ní, a pak umocni.' },
  { s: '-x^2', hodnoty: (r0) => ({ x: `-${r0.cislo(2, 6)}` }), nap: 'Mocnina má přednost před minus: −x² pro x = −3 je −(−3)² = −9.' },
  { s: 'a - b', hodnoty: (r0) => ({ a: String(r0.cislo(1, 9)), b: `-${r0.cislo(1, 9)}` }) },
  { s: '{a}c - {b}d', hodnoty: (r0) => ({ c: String(r0.cislo(-4, 6) || 2), d: `-${r0.cislo(1, 6)}` }) },
  { s: 'x/2 + {b}', hodnoty: (r0) => ({ x: `-${2 * r0.cislo(1, 6)}` }) },
  { s: '{a}x + {b}', hodnoty: (r0) => ({ x: r0.vyber(['0,5', '1,5', '2,5', '0,2', '1,2']) }) },
  { s: '{c}x - {b}', hodnoty: (r0) => ({ x: r0.vyber(['1/2', '2/3', '1/3', '5/6']) }) },
  { s: 'x^2 + {b}', hodnoty: (r0) => ({ x: r0.vyber(['1/2', '-1/3', '0,5', '-0,3', '1/4']) }) },
  { s: 'ab - {a}', hodnoty: (r0) => ({ a: `-${r0.cislo(1, 5)}`, b: String(r0.cislo(2, 6)) }) },
];

function hodnota2(r0: Rng, id: string, u: Uroven): Priklad {
  const t = r0.vyber(SABLONY2);
  const vyraz = sablona(t.s, { a: r0.cislo(2, 6), b: r0.cislo(1, 12), c: r0.vyber([6, 12]) });
  const h = t.hodnoty(r0);
  return hodnotaPriklad(id, u, vyraz, h, t.nap ?? NAP_ZAPORNE);
}

const SABLONY_TAB = ['2x + 1', 'x^2 - 1', '-3x + 4', '5 + 2u', 'x^2 + x', '10 - 2x', '-x^2 + 3', '3(x - 1)', '4 - x'];

function tabulka(r0: Rng, id: string, u: Uroven): Priklad {
  const vyraz = r0.vyber(SABLONY_TAB);
  const p = vyraz.includes('u') ? 'u' : 'x';
  const xs = new Set<number>();
  xs.add(-r0.cislo(1, 3));
  while (xs.size < 3) xs.add(r0.cislo(-3, 4));
  const hodnoty = [...xs].sort((a, b) => a - b).map(String);
  const res = tabulkaPostup(vyraz, p, hodnoty);
  return priklad(id, u, {
    pokyn: 'Doplň tabulku hodnot výrazu. Chybějící čísla napiš zleva doprava, oddělená středníkem.',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'hodnoty', hodnoty: res.texy.map((t) => t.replace('{,}', '.')), tex: res.texy.join(';\\ '), obecne: true },
    reseni: [{ reseni: res }],
    napoveda: NAP_ZAPORNE,
  });
}

/** Složitější slovní spojení (podle ČŠI, Matematické úlohy pro 2. stupeň, kap. 2.1). */
const SPOJENI2: ((r0: Rng) => Spojeni & { zkouska: Record<string, string> })[] = [
  (r0) => {
    const c = r0.cislo(2, 9);
    return { text: `číslo o ${c} menší než dvojnásobek čísla $a$`, vyraz: `2a - ${c}`, casti: [{ text: 'Dvojnásobek čísla $a$:', vyraz: '2a' }, { text: `O ${c} menší: od dvojnásobku odečti ${c}.`, vyraz: `2a - ${c}` }], zkouska: { a: '10' } };
  },
  (r0) => {
    const c = r0.cislo(1, 9);
    return { text: `číslo o ${c} větší než polovina čísla $m$`, vyraz: `m/2 + ${c}`, casti: [{ text: 'Polovina čísla $m$:', vyraz: 'm/2' }, { text: `O ${c} větší: k polovině přičti ${c}.`, vyraz: `m/2 + ${c}` }], zkouska: { m: '10' } };
  },
  (r0) => {
    const k = r0.vyber([2, 3, 5]);
    const d = r0.vyber([3, 4, 5].filter((x) => x !== k));
    return { text: `číslo ${KRAT[k]} větší než ${DIL[d][0]} čísla $x$`, vyraz: `${k} x/${d}`, casti: [{ text: `${DIL[d][0][0].toUpperCase()}${DIL[d][0].slice(1)} čísla $x$:`, vyraz: `x/${d}` }, { text: `${KRAT[k][0].toUpperCase()}${KRAT[k].slice(1)} větší: ${DIL[d][1].replace(/y$/, 'u')} vynásob ${k}.`, vyraz: `${k} * x/${d}` }], zkouska: { x: String(d * 4) } };
  },
  () => ({ text: 'polovina součtu čísel $a$ a $b$', vyraz: '(a + b)/2', casti: [{ text: 'Součet čísel $a$ a $b$:', vyraz: 'a + b' }, { text: 'Polovina součtu: celý součet vyděl dvěma. Zlomková čára funguje jako závorka.', vyraz: '(a + b)/2' }], zkouska: { a: '6', b: '4' } }),
  () => ({ text: 'součet poloviny čísla $a$ a čísla $b$', vyraz: 'a/2 + b', casti: [{ text: 'Polovina čísla $a$:', vyraz: 'a/2' }, { text: 'K ní přičti číslo $b$:', vyraz: 'a/2 + b' }], zkouska: { a: '6', b: '4' } }),
  () => ({ text: 'druhá mocnina součtu čísel $a$ a $b$', vyraz: '(a + b)^2', casti: [{ text: 'Součet:', vyraz: 'a + b' }, { text: 'Umocňuje se celý součet, a tak ho dej do závorky:', vyraz: '(a + b)^2' }], zkouska: { a: '2', b: '3' } }),
  () => ({ text: 'součet druhých mocnin čísel $a$ a $b$', vyraz: 'a^2 + b^2', casti: [{ text: 'Druhé mocniny obou čísel:', vyraz: 'a^2' }, { text: 'A sečti je:', vyraz: 'a^2 + b^2' }], zkouska: { a: '2', b: '3' } }),
  (r0) => {
    const c = r0.cislo(2, 9);
    return { text: `dvojnásobek rozdílu čísla $x$ a čísla ${c}`, vyraz: `2(x - ${c})`, casti: [{ text: 'Rozdíl:', vyraz: `x - ${c}` }, { text: 'Dvojnásobek celého rozdílu: rozdíl dej do závorky a vynásob dvěma.', vyraz: `2(x - ${c})` }], zkouska: { x: '10' } };
  },
  (r0) => {
    const c = r0.cislo(2, 9);
    return { text: `rozdíl dvojnásobku čísla $x$ a čísla ${c}`, vyraz: `2x - ${c}`, casti: [{ text: 'Dvojnásobek čísla $x$:', vyraz: '2x' }, { text: `Od něj odečti ${c}:`, vyraz: `2x - ${c}` }], zkouska: { x: '10' } };
  },
  () => ({ text: 'součin čísla $n$ a čísla o 1 většího', vyraz: 'n(n + 1)', casti: [{ text: 'Číslo o 1 větší než $n$:', vyraz: 'n + 1' }, { text: 'Součin: vynásob ho číslem $n$. Součet musí být v závorce.', vyraz: 'n(n + 1)' }], zkouska: { n: '4' } }),
  () => ({ text: 'součet tří po sobě jdoucích přirozených čísel, z nichž nejmenší je $n$', vyraz: 'n + (n + 1) + (n + 2)', casti: [{ text: 'Další dvě čísla jsou o 1 a o 2 větší:', vyraz: 'n + 1' }, { text: 'Sečti všechna tři:', vyraz: 'n + (n + 1) + (n + 2)' }], zkouska: { n: '5' } }),
  (r0) => {
    const k = r0.vyber([2, 3, 4]);
    return { text: `${NASOBEK[k]} čísla opačného k číslu $y$`, vyraz: `${k}(-y)`, casti: [{ text: 'Číslo opačné k $y$:', vyraz: '-y' }, { text: `${NASOBEK[k][0].toUpperCase()}${NASOBEK[k].slice(1)}: vynásob ${k}. Zapsat to můžeš i jako $-${k}y$.`, vyraz: `${k}(-y)` }], zkouska: { y: '5' } };
  },
];

function zapis2(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SPOJENI2)(r0);
  return zapisSpojeni(r0, id, u, s, s.zkouska);
}

/** Situace o dvou krocích (část podle ČŠI). */
const SITUACE2: ((r0: Rng) => Situace)[] = [
  (r0) => {
    const c = r0.cislo(2, 6);
    // ČŠI: prkno o 3 cm kratší než dvojnásobek prvního → 2x − 3
    return { text: `Truhlář připravuje prkna. Prkno prvního druhu měří $x$ cm. Prkno druhého druhu je o ${c} cm kratší než dvojnásobek prvního. Kolik centimetrů měří prkno druhého druhu? Zapiš výrazem.`, vyraz: `2x - ${c}`, casti: [{ text: 'Dvojnásobek délky prvního prkna:', vyraz: '2x' }, { text: `O ${c} cm kratší:`, vyraz: `2x - ${c}` }], zkouska: { x: '50' } };
  },
  (r0) => {
    const c = r0.vyber([200, 300, 500]);
    const d = r0.vyber([12, 15, 18, 25]);
    return { text: `Máš ${c} Kč a koupíš si $k$ lízátek po ${d} Kč. Kolik korun ti zbude? Zapiš výrazem.`, vyraz: `${c} - ${d}k`, casti: [{ text: `Za $k$ lízátek zaplatíš:`, vyraz: `${d}k` }, { text: `Zbude ti ${c} Kč bez toho, co zaplatíš:`, vyraz: `${c} - ${d}k` }], zkouska: { k: '4' } };
  },
  (r0) => {
    const c = r0.vyber([150, 300, 450, 600]);
    const d = r0.vyber([50, 80, 100, 120]);
    return { text: `Tomáš má našetřeno ${c} Kč a každý týden si odloží dalších ${d} Kč. Kolik korun bude mít za $t$ týdnů? Zapiš výrazem.`, vyraz: `${c} + ${d}t`, casti: [{ text: `Za $t$ týdnů si odloží:`, vyraz: `${d}t` }, { text: 'K tomu, co už má:', vyraz: `${c} + ${d}t` }], zkouska: { t: '2' } };
  },
  (r0) => {
    const c = r0.cislo(2, 5);
    return { text: `Obdélník má délku $a$ cm a šířku o ${c} cm kratší. Kolik centimetrů měří jeho obvod? Zapiš výrazem.`, vyraz: `2a + 2(a - ${c})`, casti: [{ text: 'Šířka obdélníku:', vyraz: `a - ${c}` }, { text: 'Obvod jsou dvě délky a dvě šířky. Šířku dej do závorky, protože se násobí celá:', vyraz: `2a + 2(a - ${c})` }], zkouska: { a: '10' }, popis: `obdélník 10 cm × ${10 - c} cm` };
  },
  (r0) => {
    const k = r0.vyber([3, 4]);
    return { text: `Janě je $j$ let a její maminka je ${KRAT[k]} starší. Kolik let mají dohromady? Zapiš výrazem.`, vyraz: `j + ${k}j`, casti: [{ text: 'Mamince je:', vyraz: `${k}j` }, { text: 'Dohromady:', vyraz: `j + ${k}j` }], zkouska: { j: '10' } };
  },
  (r0) => {
    const c = r0.vyber([40, 50, 60]);
    const d = r0.vyber([25, 28, 30]);
    return { text: `Taxi účtuje ${c} Kč za nástup a ${d} Kč za každý ujetý kilometr. Kolik korun zaplatíš za jízdu dlouhou $k$ km? Zapiš výrazem.`, vyraz: `${c} + ${d}k`, casti: [{ text: `Za $k$ kilometrů:`, vyraz: `${d}k` }, { text: 'K tomu nástup:', vyraz: `${c} + ${d}k` }], zkouska: { k: '10' } };
  },
];

function situace2(r0: Rng, id: string, u: Uroven): Priklad {
  return situacePriklad(id, u, r0.vyber(SITUACE2)(r0));
}

// ---------------------------------------------------------------------------
// Úroveň 3

const SABLONY3: { s: string; hodnoty: (r0: Rng) => Record<string, string> }[] = [
  // Schánělec 2016: záporné číslo za proměnnou se záporným koeficientem, i v druhé mocnině
  { s: '-{a}x^2 + {b}x', hodnoty: (r0) => ({ x: `-${r0.cislo(1, 4)}` }) },
  { s: '-{a}x^2', hodnoty: (r0) => ({ x: `-${r0.cislo(1, 5)}` }) },
  { s: 'a^2 - b^2', hodnoty: (r0) => ({ a: `-${r0.cislo(1, 6)}`, b: String(r0.cislo(1, 6)) }) },
  { s: '(a - b)^2', hodnoty: (r0) => ({ a: String(r0.cislo(-3, 5)), b: `-${r0.cislo(1, 5)}` }) },
  { s: '2a^2 - ab', hodnoty: (r0) => ({ a: `-${r0.cislo(1, 4)}`, b: `-${r0.cislo(1, 5)}` }) },
  { s: 'x^2 - 2xy + y^2', hodnoty: (r0) => ({ x: String(r0.cislo(1, 5)), y: `-${r0.cislo(1, 4)}` }) },
  { s: '(m + n)/(m - n)', hodnoty: (r0) => ({ m: String(r0.cislo(2, 6)), n: `-${r0.cislo(1, 6)}` }) },
  { s: '-{a}x + y^2', hodnoty: (r0) => ({ x: `-${r0.cislo(1, 4)}`, y: r0.vyber(['1/2', '-1/2', '0,5', '-0,4']) }) },
  { s: '3x^2 - x', hodnoty: (r0) => ({ x: r0.vyber(['-1/3', '2/3', '-2/3', '-0,5']) }) },
];

function hodnota3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const t = r0.vyber(SABLONY3);
    const vyraz = sablona(t.s, { a: r0.cislo(2, 5), b: r0.cislo(1, 6) });
    const h = t.hodnoty(r0);
    try {
      return hodnotaPriklad(id, u, vyraz, h, NAP_ZAPORNE);
    } catch {
      // dělení nulou: jiná čísla
    }
  }
}

/** Situace s více proměnnými (RVP Splněno). */
const VICE: ((r0: Rng) => Situace)[] = [
  (r0) => {
    const m = r0.cislo(2, 3);
    const n = r0.cislo(2, 4);
    return { text: `Vstupenka do zoo stojí pro dospělého $a$ Kč a pro dítě $d$ Kč. Kolik korun zaplatí rodina, ve které jsou ${m} dospělí a ${n} ${n < 5 ? 'děti' : 'dětí'}? Zapiš výrazem.`, vyraz: `${m}a + ${n}d`, casti: [{ text: `${m} dospělí zaplatí $${m}a$, ${n} ${n < 5 ? 'děti' : 'dětí'} $${n}d$.`, vyraz: `${m}a` }, { text: 'Dohromady:', vyraz: `${m}a + ${n}d` }], zkouska: { a: '200', d: '120' }, popis: 'dospělý 200 Kč, dítě 120 Kč' };
  },
  (r0) => {
    const j = r0.cislo(2, 4);
    const h = r0.cislo(1, 3);
    const s = r0.vyber([100, 200]);
    return { text: `Kilogram jablek stojí $j$ Kč, kilogram hrušek $h$ Kč. Koupíš ${j} kg jablek a ${h} kg hrušek a platíš ${s} Kč. Kolik korun ti vrátí? Zapiš výrazem.`, vyraz: `${s} - (${j}j + ${h}h)`, casti: [{ text: 'Nákup stojí:', vyraz: `${j}j + ${h}h` }, { text: `Vrátí ti ${s} Kč bez ceny nákupu. Cenu nákupu dej do závorky, odečítá se celá:`, vyraz: `${s} - (${j}j + ${h}h)` }], zkouska: { j: '30', h: '40' } };
  },
  (r0) => {
    const b = r0.cislo(1, 3);
    return { text: `Zahrada má tvar obdélníku o rozměrech $a$ m a $b$ m. Kolem ní se postaví plot, jen v místě branky široké ${b} m plot nebude. Kolik metrů plotu je potřeba? Zapiš výrazem.`, vyraz: `2(a + b) - ${b}`, casti: [{ text: 'Obvod zahrady:', vyraz: '2(a + b)' }, { text: `Bez branky:`, vyraz: `2(a + b) - ${b}` }], zkouska: { a: '20', b: '15' } };
  },
  () => ({
    // ČŠI: 7 prken x cm, 7 prken (2x − 3) cm, 2 prkna x · y cm → 3(7x − 7) + 2xy
    text: 'Truhlář připravuje tři druhy prken. Prkno prvního druhu měří $x$ cm, druhého druhu je o 3 cm kratší než dvojnásobek prvního a třetího druhu je $y$krát delší než první. Prken prvního a druhého druhu je po 7 kusech, třetího druhu 2 kusy. Kolik centimetrů měří všechna prkna dohromady? Zapiš výrazem.',
    vyraz: '7x + 7(2x - 3) + 2xy',
    casti: [
      { text: 'Délky prken: první $x$, druhé $2x - 3$, třetí $xy$. Sedm prken prvního druhu:', vyraz: '7x' },
      { text: 'Sedm prken druhého druhu, délka v závorce:', vyraz: '7(2x - 3)' },
      { text: 'Dvě prkna třetího druhu a všechno sečti:', vyraz: '7x + 7(2x - 3) + 2xy' },
    ],
    zkouska: { x: '50', y: '2' },
  }),
  (r0) => {
    const k = r0.cislo(3, 6);
    return { text: `V krabici je $x$ jablek a $y$ hrušek. Kolik kusů ovoce je v ${k} takových krabicích? Zapiš výrazem.`, vyraz: `${k}(x + y)`, casti: [{ text: 'V jedné krabici:', vyraz: 'x + y' }, { text: `V ${k} krabicích ${k}krát víc, součet v závorce:`, vyraz: `${k}(x + y)` }], zkouska: { x: '10', y: '8' } };
  },
  () => ({ text: 'Rovnostranný trojúhelník má stranu $p$ cm a čtverec stranu $q$ cm. Kolik centimetrů měří obvody obou útvarů dohromady? Zapiš výrazem.', vyraz: '3p + 4q', casti: [{ text: 'Obvod trojúhelníku je $3p$, obvod čtverce $4q$.', vyraz: '3p' }, { text: 'Dohromady:', vyraz: '3p + 4q' }], zkouska: { p: '4', q: '3' } }),
  () => ({ text: 'Autobus na výlet stojí $a$ Kč a vstupenka do muzea $b$ Kč na žáka. Jede $n$ žáků a cenu autobusu si rozdělí rovným dílem. Kolik korun zaplatí každý žák? Zapiš výrazem.', vyraz: 'a/n + b', casti: [{ text: 'Podíl každého žáka na autobusu:', vyraz: 'a/n' }, { text: 'K tomu vstupenka:', vyraz: 'a/n + b' }], zkouska: { a: '6000', b: '80', n: '25' } }),
];

function vice(r0: Rng, id: string, u: Uroven): Priklad {
  return situacePriklad(id, u, r0.vyber(VICE)(r0));
}

const DRUHY: DruhVzoru[] = ['ctverce', 'trojuhelniky', 'stoly', 'T'];

function vzor(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.vyber(DRUHY);
  const V = VZORY[druh];
  const typ = r0.cislo(0, 2);
  const nap = `Spočítej ${V.co[1]} v prvních obrázcích. O kolik přibude s každým dalším obrázkem? To číslo násobí n.`;
  if (typ === 0) {
    const res = vzorVyrazPostup(druh);
    return priklad(id, u, { slovni: `Na obrázcích jsou první tři kroky vzoru: ${V.nazev}. Napiš výraz pro počet ${V.co[2]} v $n$-tém obrázku.`, zadaniTex: res.zadaniTex, odpoved: odpVyraz(V.vyraz), reseni: [{ reseni: res }], vzor: druh, napoveda: nap });
  }
  if (typ === 1) {
    const n = r0.vyber([10, 12, 15, 20, 25, 50, 100]);
    const res = vzorHodnotaPostup(druh, n);
    return priklad(id, u, { slovni: `Na obrázcích jsou první tři kroky vzoru: ${V.nazev}. Kolik ${V.co[2]} bude v ${n}. obrázku?`, zadaniTex: res.zadaniTex, odpoved: odpHodnota(res), reseni: [{ reseni: res }], vzor: druh, jednotka: V.co[2], napoveda: `${nap} Pak do výrazu dosaď ${n}.` });
  }
  const n = r0.cislo(8, 40);
  const s = pocetVzoru(druh, n);
  const res = vzorZpetPostup(druh, s);
  return priklad(id, u, {
    slovni: `Na obrázcích jsou první tři kroky vzoru: ${V.nazev}. Kolikátý obrázek má přesně ${s} ${tvarCo(druh, s)}?`,
    zadaniTex: res.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: n },
    reseni: [{ reseni: res }],
    vzor: druh,
    napoveda: `Nejdřív najdi výraz pro počet ${V.co[2]} v n-tém obrázku. Pak počítej obráceně.`,
  });
}

const SABLONY_SMYSL = ['{c}/(x - {b})', '{c}/(x + {b})', '(x + 1)/(x - {b})', '{c} : (2x - {b})', '{c}/({b} - x)', '(x - {b})/(x + {a})', '{c} : (3x + {b})'];

function smysl(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SABLONY_SMYSL);
  const vyraz = sablona(s, { a: r0.cislo(1, 9), b: s.includes('2x') ? r0.vyber([2, 4, 6, 8, 1, 3]) : s.includes('3x') ? r0.vyber([3, 6, 9]) : r0.cislo(1, 9), c: r0.cislo(2, 12) });
  const res = smyslPostup(vyraz);
  return priklad(id, u, {
    pokyn: 'Pro které číslo nemá výraz smysl?',
    zadaniTex: res.zadaniTex,
    zobrazeniTex: res.zadaniTex,
    odpoved: { typ: 'hodnota', hodnota: res.vysl, tex: res.vysTex },
    reseni: [{ reseni: { ...res, zaverTex: `x = ${res.vysTex}` } }],
    napoveda: 'Nulou dělit nelze. Najdi číslo, pro které je jmenovatel (dělitel) roven nule.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'hodnota1' | 'zapis1' | 'situace1' | 'vzorec1' | 'hodnota2' | 'tabulka' | 'zapis2' | 'situace2' | 'hodnota3' | 'vice' | 'vzor' | 'smysl';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { hodnota1, zapis1, situace1, vzorec1 },
  2: { hodnota2, tabulka, zapis2, situace2 },
  3: { hodnota3, vice, vzor, smysl },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['hodnota1', 0.28], ['zapis1', 0.28], ['situace1', 0.24], ['vzorec1', 0.2]],
  2: [['hodnota2', 0.3], ['tabulka', 0.2], ['zapis2', 0.26], ['situace2', 0.24]],
  3: [['hodnota3', 0.25], ['vice', 0.27], ['vzor', 0.3], ['smysl', 0.18]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const tt = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [kk, v] of VAHY[uroven]) {
      s += v;
      if (tt < s) {
        typ = kk;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `vy${uroven}-${typ}-${seed}`, uroven);
}

