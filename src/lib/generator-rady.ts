// Generátor příkladů k tématu 2.60 (číselné řady a pravidelnosti). RVP ZV 2025, očekávaný výsledek
// o vyjádření závislostí a pravidelností (viz docs/rvp-matematika-ovu.md):
//   Na začátku: vytvoří řadu podle pravidla a posoudí, jestli je správně, pokračuje v řadě se stálým
//     rozdílem nebo násobením, najde položku opakujícího se vzoru;
//   Na cestě: rozpozná a doplní nelineární řady i s druhou mocninou, s oporou v obrázku;
//   Splněno: pokračuje v nelineárních řadách bez obrázku, najde vetřelce, výraz pro n-tý člen, daleký
//     člen, rozhodne, jestli číslo do řady patří, slovní úlohy.
// Z ukázaných členů musí pravidlo jít poznat jednoznačně (hlídá generator-rady.test.ts).

import {
  chybiPostup,
  cislicePostup,
  clenPostup,
  clenyPostup,
  dalekyPostup,
  dalsiPostup,
  lamavy,
  najdiPravidlo,
  najdiVetrelce,
  OBRAZCE,
  obrazecPostup,
  obrazecRadaPostup,
  opakovaniPostup,
  patriPostup,
  pocetObrazce,
  podlePravidlaPostup,
  pokracuj,
  radaText,
  vetrelecPostup,
  vyrazPostup,
  type DruhObrazce,
  type ReseniRad,
} from './rady.ts';
import { volba, vyberTyp, zamichej } from './generator-shodnost.ts';
import { minusR, plusR, r, rovnaR, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { prectiVyraz, texV } from './vyrazy.ts';
import type { Odpoved, Priklad, ReseniZobrazeni, Uroven } from './priklad.ts';
import type { HlaskyHodnot } from './umernost.ts';
import type { Krok } from './zlomky.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;
type Chyby = [R[], string][];

// ---------------------------------------------------------------------------
// Pomocné

const rada = (n: number, f: (n: number) => number): R[] => Array.from({ length: n }, (_, i) => r(f(i + 1)));
const stejne = (a: R[], b: R[]) => a.length === b.length && a.every((x, i) => rovnaR(x, b[i]));
const vt = (v: string) => `$${texV(prectiVyraz(v))}$`;

/** Čísla v řadě za sebou; rady jen k odpovědím, které jsou opravdu špatně. */
function odp(res: ReseniRad, chyby: Chyby = [], v: { cast?: string; priklad?: string } = {}): Odpoved {
  const ch: [R[], string][] = [];
  for (const [x, z] of chyby) if (!stejne(x, res.hodnoty) && !ch.some(([y]) => stejne(x, y))) ch.push([x, z]);
  const hlasky: HlaskyHodnot = { cast: v.cast, chyby: ch.length ? ch.map(([x, zprava]) => ({ hodnoty: x.map(strR), zprava })) : undefined };
  return { typ: 'hodnoty', hodnoty: res.hodnoty.map(strR), tex: res.tex, hlasky, priklad: v.priklad ?? (res.hodnoty.length === 1 ? 'např. 12' : 'např. 12; 15') };
}
const priklad = (id: string, u: Uroven, slovni: string, res: ReseniZobrazeni, odpoved: Odpoved, napoveda: string, v: Partial<Priklad> = {}): Priklad => ({ id, uroven: u, slovni, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: lamavy(res) }], napoveda, ...v });
const vlastni = (kroky: Krok[], zaverTex: string, tex = '', hodnoty: R[] = []): ReseniRad => ({ kroky, zadaniTex: '', zaverTex, tex, hodnoty });

const NAP_ROZDIL = 'Zapiš si pod řadu rozdíly sousedních členů. Jsou pořád stejné? Pokud ne, podívej se, jestli se i ony mění pravidelně.';
const NAP_CTVEREC = 'Vypiš si vedle řady druhé mocniny 1, 4, 9, 16, 25 a porovnej je s jejími členy.';
const STALY = 'Poslední rozdíl jsi přičetl/a pořád stejný. Rozdíly se ale v téhle řadě mění, podívej se na ně znovu.';

/** Dva další členy, kdyby řada pokračovala posledním rozdílem. */
function staleDal(x: R[], n: number): R[] {
  const d = minusR(x.at(-1)!, x.at(-2)!);
  const y = [plusR(x.at(-1)!, d)];
  while (y.length < n) y.push(plusR(y.at(-1)!, d));
  return y;
}

// ---------------------------------------------------------------------------
// Na začátku

const tvor: Gen = (rr, id, u) => {
  const typ = rr.vyber(['plus', 'plus', 'minus', 'krat', 'oboji']);
  let a = 1;
  let b = 0;
  let x = rr.cislo(1, 12);
  let slovy: string;
  if (typ === 'plus') {
    b = rr.vyber([3, 4, 6, 7, 8, 9, 11, 12, 15]);
    slovy = `každý další člen je o ${b} větší než předchozí`;
  } else if (typ === 'minus') {
    b = -rr.vyber([3, 4, 5, 6, 7, 8]);
    x = rr.cislo(10, 60);
    slovy = `každý další člen je o ${-b} menší než předchozí`;
  } else if (typ === 'krat') {
    a = rr.vyber([2, 3, 4, 5]);
    x = rr.cislo(1, 6);
    slovy = `každý další člen je ${a}krát větší než předchozí`;
  } else {
    a = rr.vyber([2, 2, 3]);
    b = rr.vyber([-2, -1, 1, 2, 3]);
    x = rr.cislo(3, 6);
    slovy = `předchozí člen vynásob číslem ${a} a potom ${b < 0 ? 'odečti' : 'přičti'} ${Math.abs(b)}`;
  }
  const res = podlePravidlaPostup(r(x), r(a), r(b), 5);
  const dal = podlePravidlaPostup(r(x), r(a), r(b), 6).hodnoty.slice(1);
  return priklad(id, u, `První člen řady je ${x}. Pravidlo: ${slovy}. Napiš prvních pět členů řady.`, res, odp(res, [[dal, `První člen řady je zadané číslo ${x}. Tvoje řada začíná až druhým členem.`]], { cast: 'Každý člen počítej z toho předchozího a pokaždé použij celé pravidlo.', priklad: 'např. 1; 3; 5; 7; 9' }), 'Napiš zadaný první člen. Pak vždy vezmi poslední napsané číslo a použij na něj pravidlo.');
};

const zPredpisu: Gen = (rr, id, u) => {
  const typ = rr.vyber(['lin', 'lin', 'n2', 'n2', 'n2c']);
  const a = rr.vyber([2, 3, 4, 5, 6]);
  const c = rr.vyber([-1, 1, 2, 3, 4, 5]);
  const v = typ === 'lin' ? `${a}n ${c < 0 ? '-' : '+'} ${Math.abs(c)}` : typ === 'n2' ? rr.vyber(['n^2', '2n^2', '3n^2']) : `n^2 ${c < 0 ? '-' : '+'} ${Math.abs(c)}`;
  const res = clenyPostup(v, 4);
  const k = Number(v.match(/^\d+/)?.[0] ?? 1);
  const f = typ === 'lin' ? (n: number) => a * n + c : (n: number) => k * n * n + (typ === 'n2c' ? c : 0);
  const chyby: Chyby = [[[0, 1, 2, 3].map((n) => r(f(n))), 'Začal/a jsi od nuly. První člen dostaneš, když za $n$ dosadíš 1.']];
  if (typ !== 'lin') chyby.push([rada(4, (n) => k * 2 * n + (typ === 'n2c' ? c : 0)), 'Druhá mocnina není dvojnásobek: $3^2 = 3 \\cdot 3 = 9$.']);
  if (k > 1 && typ === 'n2') chyby.push([rada(4, (n) => (k * n) ** 2), `Na druhou je jen $n$. Nejdřív umocni, potom násob číslem ${k}.`]);
  return priklad(id, u, `Pro n-tý člen řady platí výraz ${vt(v)}. Napiš první čtyři členy.`, res, odp(res, chyby, { cast: 'Za $n$ dosazuj postupně 1, 2, 3 a 4.', priklad: 'např. 1; 3; 5; 7' }), 'Písmeno $n$ je pořadí členu. Pro první člen za něj dosaď 1, pro druhý 2 a tak dál.');
};

const JMENA: [string, string][] = [
  ['Martin', 'vytvořil'],
  ['Eliška', 'vytvořila'],
  ['Šimon', 'vytvořil'],
  ['Klára', 'vytvořila'],
];
const posud: Gen = (rr, id, u) => {
  const [jm, tv] = rr.vyber(JMENA);
  const typ = rr.vyber(['plus', 'plus', 'krat', 'mocniny']);
  const dobre = rr.dalsi() < 0.45;
  const d = rr.vyber([4, 6, 7, 8, 9, 12]);
  const q = rr.vyber([2, 3]);
  const s = typ === 'krat' ? rr.cislo(2, 6) : rr.cislo(2, 15);
  const n = typ === 'krat' ? 5 : 6;
  const spravne = rada(n, typ === 'plus' ? (i) => s + d * (i - 1) : typ === 'krat' ? (i) => s * q ** (i - 1) : (i) => i * i);
  const kde = rr.cislo(2, n - 1);
  const o = rr.vyber([-2, -1, 1, 2]);
  // chybný krok, dál se ale pokračuje podle pravidla (u mocnin je špatně jen jedno číslo)
  const x = [...spravne];
  if (!dobre) {
    x[kde] = plusR(x[kde], r(o));
    for (let i = kde + 1; i < n && typ !== 'mocniny'; i++) x[i] = typ === 'plus' ? plusR(x[i - 1], r(d)) : r(x[i - 1].c * BigInt(q));
  }
  const pravidlo = typ === 'plus' ? `první člen je ${s} a každý další je o ${d} větší` : typ === 'krat' ? `první člen je ${s} a každý další je ${q}krát větší` : 'druhé mocniny čísel 1, 2, 3 a tak dál';
  const vyp = (i: number) => (typ === 'plus' ? `${texR(x[i - 1])} + ${d} = ${texR(plusR(x[i - 1], r(d)))}` : typ === 'krat' ? `${texR(x[i - 1])} \\cdot ${q} = ${texR(r(x[i - 1].c * BigInt(q)))}` : `${i + 1}^2 = ${(i + 1) ** 2}`);
  const po = dobre ? n - 1 : kde;
  const kroky: Krok[] = [{ popis: 'Zkontroluj každý člen podle pravidla:', latex: Array.from({ length: po }, (_, i) => vyp(i + 1)).join(' \\qquad ') }];
  if (dobre) kroky.push({ popis: 'Všechny členy sedí.' });
  else kroky.push({ popis: `Na ${kde + 1}. místě má být ${textR(spravne[kde])}, v řadě je ale ${textR(x[kde])}.` });
  const res = vlastni(kroky, dobre ? '\\text{Ano, řada je správně.}' : `\\text{Ne, chyba je na ${kde + 1}. místě.}`);
  return priklad(id, u, `${jm} ${tv} řadu ${radaText(x)} Pravidlo znělo: ${pravidlo}. Je řada správně?`, res, { typ: 'anoNe', ano: dobre }, 'Projdi řadu člen po členu a u každého ověř, že z předchozího vznikl podle pravidla.');
};

const dalsi1: Gen = (rr, id, u) => {
  const typ = rr.vyber(['plus', 'minus', 'krat', 'krat', 'pul']);
  const d = rr.vyber([3, 4, 6, 7, 8, 9, 11, 13]);
  const s = rr.cislo(1, 15);
  const x = typ === 'plus' ? rada(4, (n) => s + d * n) : typ === 'minus' ? rada(4, (n) => 5 * d + s - d * n) : typ === 'krat' ? krat(rr) : pul(rr);
  const res = dalsiPostup(x, 2);
  return priklad(id, u, `Napiš další dva členy řady ${radaText(x)}`, res, odp(res, typ === 'krat' || typ === 'pul' ? [[staleDal(x, 2), 'Rozdíl tu není pořád stejný. Zkus sousední členy vydělit.']] : [], { cast: 'Oba členy musí vyhovovat stejnému pravidlu. Zkontroluj druhý z nich.' }), 'Zjisti, o kolik se sousední členy liší. Když rozdíl není pořád stejný, zkus, kolikrát je další člen větší nebo menší.');
};
const krat = (rr: Rng) => {
  const q = rr.vyber([2, 3, 4, 5, 10]);
  const s = rr.cislo(1, q > 3 ? 3 : 7);
  return rada(4, (n) => s * q ** (n - 1));
};
const pul = (rr: Rng) => {
  const q = rr.vyber([2, 2, 3, 4]);
  const s = rr.cislo(1, 5);
  return rada(4, (n) => s * q ** (6 - n));
};

const VZORY_K: string[][] = [
  ['kolečko', 'čtvereček', 'trojúhelník'],
  ['kolečko', 'kolečko', 'čtvereček', 'trojúhelník'],
  ['hvězdička', 'kolečko', 'čtvereček', 'trojúhelník'],
  ['čtvereček', 'trojúhelník', 'trojúhelník', 'hvězdička'],
  ['trojúhelník', 'kolečko', 'hvězdička', 'kolečko'],
  ['kolečko', 'čtvereček', 'čtvereček', 'trojúhelník', 'hvězdička'],
  ['hvězdička', 'čtvereček', 'kolečko'],
];
const opakovani: Gen = (rr, id, u) => {
  const vzor = rr.vyber(VZORY_K);
  const n = rr.cislo(20, 100);
  const res = opakovaniPostup(vzor, n);
  const zb = n % vzor.length;
  return priklad(id, u, `Vzor se pořád opakuje. Který tvar bude na ${n}. místě?`, res, volba(['kolečko', 'čtvereček', 'trojúhelník', 'hvězdička'].filter((x) => vzor.includes(x)), res.co), zb === 0 ? 'Najdi skupinu, která se opakuje, a spočítej, kolik má tvarů. Vyděl jejich počtem pořadí místa a sleduj zbytek.' : 'Najdi skupinu, která se opakuje. Kolikrát se vejde celá a kolik míst zbude?', { koralky: { vzor, pocet: 2 * vzor.length + 1 } });
};

const slovyPravidlo = (a: number, b: number) => [a === 1 ? '' : `vynásob číslem ${a}`, b === 0 ? '' : `${b < 0 ? 'odečti' : 'přičti'} ${Math.abs(b)}`].filter(Boolean).join(' a potom ');
const pravidlo: Gen = (rr, id, u) => {
  for (;;) {
    const a = rr.vyber([2, 2, 3, 3, 4]);
    const b = rr.vyber([-3, -2, -1, 1, 2, 3]);
    const s = rr.cislo(1, 5);
    const x = podlePravidlaPostup(r(s), r(a), r(b), 4).hodnoty;
    const [x0, x1, x2] = x.map((y) => Number(y.c));
    if (x1 <= x0) continue;
    // všechna špatná pravidla (kromě násobení bez opravy) sedí na první dvojici, ale na druhé už ne
    const kand: [number, number][] = [[1, x1 - x0], [a + 1, x1 - (a + 1) * x0], [a - 1, x1 - (a - 1) * x0], [a, 0]];
    const spatne = kand.filter(([p, q], i) => slovyPravidlo(p, q) && p * x1 + q !== x2 && kand.findIndex(([y, z]) => y === p && z === q) === i);
    if (spatne.length < 3) continue;
    const ok = slovyPravidlo(a, b);
    const d = x1 - x0;
    const kroky: Krok[] = [
      { popis: `Pravidlo musí platit pro všechny dvojice sousedů, jedna nestačí. Třeba „přičti ${d}“ vyhovuje na začátku, ale dál už ne:`, latex: `${x0} + ${d} = ${x1} \\qquad ${x1} + ${d} = ${x1 + d} \\ne ${x2}` },
      { popis: `Všem dvojicím vyhovuje pravidlo „${ok}“:`, latex: [0, 1, 2].map((i) => `${texR(x[i])} \\cdot ${a} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${texR(x[i + 1])}`).join(' \\qquad ') },
    ];
    return priklad(id, u, `Jak dostaneš v řadě ${radaText(x)} další člen z předchozího?`, vlastni(kroky, `\\text{${ok}}`), volba(zamichej(rr, [ok, ...spatne.slice(0, 3).map(([p, q]) => slovyPravidlo(p, q))]), ok), 'Každou možnost vyzkoušej na druhé a třetí dvojici sousedů, ne jen na té první.');
  }
};

// ---------------------------------------------------------------------------
// Na cestě

const DRUHY: [DruhObrazce, boolean][] = [
  ['ctverce', false],
  ['obdelniky', false],
  ['trojuhelniky', false],
  ['schody', false],
  ['ramecek', false],
  ['ramecek', true],
  ['jablone', false],
  ['jablone', true],
];
const jmenoCo = (d: DruhObrazce, druha: boolean) => (druha ? OBRAZCE[d].druha!.co : OBRAZCE[d].co)[2];
const NAP_OBR = 'Podívej se, kolik má $n$-tý obrázek řad a kolik jich je v každé řadě. Nebo zjisti, o kolik pokaždé přibude.';

const obrazec: Gen = (rr, id, u) => {
  const [d, druha] = rr.vyber(DRUHY);
  const n = rr.vyber([6, 7, 8, 9, 10, 12, 15, 20]);
  const res = obrazecPostup(d, { n, druha });
  const f = (k: number) => r(pocetObrazce(d, k, druha));
  const v = druha ? OBRAZCE[d].druha!.vyraz : OBRAZCE[d].vyraz;
  const chyby: Chyby = [];
  if (v === 'n^2') chyby.push([[r(2 * n)], `Druhá mocnina není dvojnásobek: řad je ${n} a v každé je jich ${n}.`]);
  if (v === '(n(n + 1))/2') chyby.push([[r(n * (n + 1))], 'To je celý obdélník ze dvou trojúhelníků. Trojúhelník je jeho polovina.']);
  if (v === 'n(n + 1)') chyby.push([[r(n * n)], 'Řady nejsou čtverec, v každé je o jednu tečku víc, než kolik je řad.']);
  if (d === 'ramecek' && !druha) chyby.push([[r(4 * n)], 'Zapomněl/a jsi na čtyři rohy.']);
  chyby.push([[f(n - 1)], `To je počet v ${n - 1}. obrázku.`], [[f(n + 1)], `To je počet v ${n + 1}. obrázku.`]);
  return priklad(id, u, `Obrázky rostou pořád stejným způsobem. Kolik ${jmenoCo(d, druha)} bude mít ${n}. obrázek?`, res, odp(res, chyby), NAP_OBR, { obrazce: { druh: d } });
};

const obrazecRada: Gen = (rr, id, u) => {
  const [d, druha] = rr.vyber(DRUHY);
  const res = obrazecRadaPostup(d, 3, 2, druha);
  const x = [1, 2, 3].map((k) => r(pocetObrazce(d, k, druha)));
  return priklad(id, u, `Kolik ${jmenoCo(d, druha)} bude ve 4. a kolik v 5. obrázku?`, res, odp(res, [[staleDal(x, 2), 'Počítal/a jsi, že pokaždé přibude stejně. Tady ale přibývá čím dál víc.']]), NAP_OBR, { obrazce: { druh: d } });
};

/** Řada s druhou mocninou an² + bn + c pro n = 1, 2, … */
const kvadr = (a: number, b: number, c: number, n: number, z = 1) => rada(n, (i) => a * (i + z - 1) ** 2 + b * (i + z - 1) + c);

const dalsi2: Gen = (rr, id, u) => {
  const typ = rr.vyber(['n2c', 'n2c', 'posun', 'roste', 'roste']);
  let x: R[];
  if (typ === 'n2c') x = kvadr(1, 0, rr.vyber([-1, 1, 2, 3, 4, 5, 10]), 5);
  else if (typ === 'posun') x = kvadr(1, 0, 0, 4, rr.cislo(2, 6));
  else {
    // začátek s a první rozdíl p, rozdíly rostou o 1 nebo o 2
    const k = rr.vyber([1, 2]);
    const p = rr.cislo(1, 5);
    let y = rr.cislo(1, 12);
    x = [r(y)];
    for (let i = 0; i < 4; i++) x.push(r((y += p + k * i)));
  }
  const res = dalsiPostup(x, 2);
  return priklad(id, u, `Napiš další dva členy řady ${radaText(x)}`, res, odp(res, [[staleDal(x, 2), STALY]], { cast: 'Rozdíl se změní pokaždé, i mezi oběma novými členy.' }), NAP_ROZDIL);
};

const chybi: Gen = (rr, id, u) => {
  for (;;) {
    const typ = rr.vyber(['kvadr', 'kvadr', 'plus', 'krat']);
    const x = typ === 'kvadr' ? kvadr(1, 0, rr.vyber([0, 0, 1, 2, 3, -1]), 6, rr.vyber([1, 1, 2, 3])) : typ === 'plus' ? kvadr(0, rr.vyber([-7, -4, 4, 6, 7, 9, 12]), rr.cislo(5, 60), 6) : krat5(rr);
    const kde = typ === 'plus' ? zamichej(rr, [1, 2, 3, 4]).slice(0, 2).sort((a, b) => a - b) : [rr.cislo(1, x.length - 2)];
    const m = x.map((c, i) => (kde.includes(i) ? null : c));
    const p = najdiPravidlo(m);
    if (!p || !stejne(pokracuj(m, p, 0), x)) continue;
    const res = chybiPostup(m);
    const chyby: Chyby = [];
    if (kde.length === 1) {
      const pr = plusR(x[kde[0] - 1], x[kde[0] + 1]);
      if (pr.c % 2n === 0n) chyby.push([[r(pr.c / 2n)], 'Vzal/a jsi číslo přesně uprostřed mezi sousedy. To platí jen u řad se stálým rozdílem.']);
    }
    return priklad(id, u, `${kde.length > 1 ? 'Která dvě čísla chybějí' : 'Které číslo chybí'} v řadě ${radaText(m)}`.replace(/…$/, '…?'), res, odp(res, chyby), typ === 'krat' ? 'Rozdíly stejné nejsou. Zkus dva sousední známé členy vydělit.' : NAP_ROZDIL);
  }
};
const krat5 = (rr: Rng) => {
  const q = rr.vyber([2, 3, 4]);
  const s = rr.cislo(1, 5);
  return rada(5, (n) => s * q ** (n - 1));
};

const DRUHY_RAD = ['lineární (stálý rozdíl)', 'nelineární, s druhou mocninou', 'nelineární, násobí se pořád stejným číslem'];
const druh: Gen = (rr, id, u) => {
  const i = rr.cislo(0, 2);
  const x = i === 0 ? kvadr(0, rr.vyber([-6, -3, 4, 5, 9, 12]), rr.cislo(10, 60), 5) : i === 1 ? kvadr(rr.vyber([1, 1, 2]), rr.vyber([0, 0, 1, 2]), rr.vyber([0, 1, 3, 5]), 5) : krat5(rr);
  const p = najdiPravidlo(x)!;
  const res = dalsiPostup(x, 1);
  const kroky = res.kroky.slice(0, 2);
  return priklad(id, u, `Jaká je řada ${radaText(x)}`.replace(/…$/, '…?'), vlastni([...kroky, ...(p.typ === 'kvadr' ? [{ popis: 'Rozdíly rostou pořád o stejné číslo, a tak je v pravidle druhá mocnina.' }] : [])], `\\text{${DRUHY_RAD[i]}}`), volba(DRUHY_RAD, DRUHY_RAD[i]), NAP_ROZDIL);
};

// ---------------------------------------------------------------------------
// Splněno

const dalsi3: Gen = (rr, id, u) => {
  const typ = rr.vyber(['dvoj', 'klesa', 'obecna', 'treti', 'soucet', 'rekur']);
  let x: R[];
  if (typ === 'dvoj') x = kvadr(rr.vyber([2, 3]), 0, rr.vyber([-1, 0, 1, 2, 5]), 5);
  else if (typ === 'klesa') x = kvadr(-1, 0, rr.vyber([50, 60, 80, 100, 101]), 5);
  else if (typ === 'obecna') x = kvadr(rr.vyber([1, 2]), rr.vyber([-3, -1, 1, 3, 4]), rr.cislo(-3, 8), 5);
  else if (typ === 'treti') {
    const c = rr.vyber([-1, 0, 0, 1, 2]);
    x = rada(5, (n) => n ** 3 + c);
  } else if (typ === 'soucet') {
    const [a, b] = [rr.cislo(1, 4), rr.cislo(2, 7)];
    x = [a, b, a + b, a + 2 * b, 2 * a + 3 * b, 3 * a + 5 * b].map((y) => r(y));
  } else x = podlePravidlaPostup(r(rr.cislo(2, 5)), r(rr.vyber([2, 3])), r(rr.vyber([-1, 1, 2])), 5).hodnoty;
  const res = dalsiPostup(x, 2);
  return priklad(id, u, `Napiš další dva členy řady ${radaText(x)}`, res, odp(res, [[staleDal(x, 2), STALY]], { cast: 'Zkontroluj, že stejné pravidlo platí od začátku řady až po oba nové členy.' }), typ === 'soucet' ? 'Rozdíly připomínají samotnou řadu. Zkus sečíst dva sousední členy.' : typ === 'rekur' ? 'Rozdíly se násobí pořád stejným číslem. Zkus členy násobit tímtéž číslem a výsledek opravit.' : typ === 'treti' ? 'Rozdíly rostou velmi rychle. Zkus třetí mocniny: 1, 8, 27, 64.' : NAP_ROZDIL);
};

const vetrelec: Gen = (rr, id, u) => {
  for (;;) {
    const typ = rr.vyber(['plus', 'krat', 'kvadr', 'kvadr']);
    const x = typ === 'plus' ? kvadr(0, rr.vyber([-7, -4, 3, 6, 8]), rr.cislo(5, 50), 6) : typ === 'krat' ? krat5(rr) : kvadr(rr.vyber([1, 1, 2]), 0, rr.vyber([0, 0, 1, 2, 3]), 6);
    const i = rr.cislo(1, x.length - 2);
    const y = x.map((c, k) => (k === i ? plusR(c, r(rr.vyber([-2, -1, 1, 2]))) : c));
    const v = najdiVetrelce(y);
    if (!v || v.i !== i || !rovnaR(v.spravne, x[i]) || y.some((c, k) => k !== i && rovnaR(c, y[i]))) continue;
    const res = vetrelecPostup(y);
    return priklad(id, u, `V řadě ${radaText(y)} je jedno číslo špatně. Napiš nejdřív špatné číslo a za středník to, které má být místo něj.`, res, odp(res, [[[x[i], y[i]], 'Obě čísla máš, jen v opačném pořadí. První napiš to špatné z řady.']], { cast: 'Jedno z čísel je dobře. První má být chybné číslo z řady, druhé jeho oprava.' }), 'Spočítej rozdíly sousedních členů. Vetřelec pokazí dva rozdíly: ten před sebou a ten za sebou.');
  }
};

function radaSVyrazem(rr: Rng): R[] {
  const typ = rr.vyber(['lin', 'lin', 'n2', 'n2', 'obdelnik', 'troj', 'posun', 'dvoj']);
  if (typ === 'lin') return kvadr(0, rr.vyber([2, 3, 4, 5, 6, 7, 9]), rr.vyber([-3, -2, -1, 1, 2, 3, 4, 5]), 5);
  if (typ === 'n2') return kvadr(1, 0, rr.vyber([-1, 1, 2, 3, 5, 10]), 5);
  if (typ === 'obdelnik') return kvadr(1, 1, 0, 5);
  if (typ === 'troj') return rada(5, (n) => (n * (n + 1)) / 2);
  if (typ === 'posun') return kvadr(1, 0, 0, 5, 2);
  return kvadr(rr.vyber([2, 3]), 0, rr.vyber([-1, 0, 1]), 5);
}
const NAP_VYRAZ = 'Zjisti rozdíly. Když jsou stejné, porovnej řadu s násobky toho rozdílu. Když rostou pravidelně, porovnej ji s druhými mocninami.';
const vyraz: Gen = (rr, id, u) => {
  const x = radaSVyrazem(rr);
  const res = vyrazPostup(x);
  return priklad(id, u, `Napiš výraz s proměnnou $n$ pro n-tý člen řady ${radaText(x)}`, res, { typ: 'vyraz', vyraz: res.vyraz, tex: res.tex }, NAP_VYRAZ);
};

const clen: Gen = (rr, id, u) => {
  const x = radaSVyrazem(rr);
  const n = rr.vyber([20, 25, 30, 40, 50, 100]);
  const res = dalekyPostup(x, n);
  const p = najdiPravidlo(x)!;
  const chyby: Chyby = [];
  if (p.typ === 'plus') chyby.push([[plusR(x[0], r(p.d.c * BigInt(n)))], `Od 1. do ${n}. členu je jen ${n - 1} skoků, ne ${n}.`]);
  return priklad(id, u, `Kolik je ${n}. člen řady ${radaText(x)}`.replace(/…$/, '…?'), res, odp(res, chyby), `Vypisovat ${n} členů by trvalo dlouho. Najdi výraz pro n-tý člen a dosaď do něj.`);
};

const patri: Gen = (rr, id, u) => {
  const v = rr.vyber(['n^2 + 1', 'n^2 - 2', 'n^2 + 5', '2n^2', '2n^2 + 3', '3n + 1', '4n - 3', '7n + 2', '6n - 1', 'n(n + 1)']);
  const n = rr.cislo(8, 20);
  const x = clenPostup(v, n).hodnoty[0];
  if (rr.dalsi() < 0.5) {
    const y = plusR(x, r(rr.vyber([0, 0, -2, -1, 1, 2])));
    const res = patriPostup(v, y);
    return priklad(id, u, `Pro n-tý člen řady platí výraz ${vt(v)}. Patří do ní číslo ${textR(y)}?`, res, { typ: 'anoNe', ano: res.n !== null }, 'Polož výraz rovný zadanému číslu a hledej $n$. Musí vyjít přirozené číslo.');
  }
  const res = patriPostup(v, x);
  return priklad(id, u, `Pro n-tý člen řady platí výraz ${vt(v)}. Kolikátý člen je číslo ${textR(x)}?`, { ...res, zaverTex: `n = ${res.n}` }, odp(res, []), 'Polož výraz rovný zadanému číslu a vyřeš rovnici s neznámou $n$.');
};

const cislice: Gen = (rr, id, u) => {
  const z = rr.vyber([2, 2, 3, 3, 4, 7, 7, 8, 9]);
  const n = rr.cislo(20, 100);
  const res = cislicePostup(z, n);
  return priklad(id, u, `Jaká je poslední číslice čísla $${z}^{${n}}$?`, res, odp(res, [], { priklad: 'např. 5' }), `Celé číslo počítat nemusíš. Vypiš si prvních pět mocnin čísla ${z} a sleduj, jak se opakují poslední číslice.`);
};

/** Tvrzení: věta, platí?, proč. */
export const TVRZENI_R: [string, boolean, string][] = [
  ['Řada druhých mocnin 1, 4, 9, 16, … má pořád stejné rozdíly.', false, 'Rozdíly jsou 3, 5, 7 a tak dál. Pokaždé vzrostou o 2, a tak řada není lineární.'],
  ['Součet prvních pěti lichých čísel je druhá mocnina.', true, 'Platí $1 + 3 + 5 + 7 + 9 = 25 = 5^2$.'],
  ['Rozdíl dvou sousedních druhých mocnin přirozených čísel je vždy liché číslo.', true, 'Mezi $n^2$ a $(n + 1)^2$ je rozdíl $2n + 1$, a to je liché číslo. Třeba $36 - 25 = 11$.'],
  ['Když řada začíná 1, 2, 4, musí být další člen 8.', false, 'Může to být 8 (násobí se dvěma), ale i 7, když rozdíly rostou o 1: $1 + 1 = 2$, $2 + 2 = 4$, $4 + 3 = 7$. Tři členy pravidlo neurčí.'],
  ['V řadě se stálým rozdílem 6 a prvním členem 5 jsou všechny členy liché.', true, 'K lichému číslu přičítáš sudé, a tak zůstane liché: $5 + 6 = 11$, $11 + 6 = 17$.'],
  ['Do řady s n-tým členem $5n$ patří číslo 72.', false, 'Všechny členy jsou násobky pěti, a 72 násobek pěti není.'],
  ['Druhá mocnina přirozeného čísla může končit číslicí 7.', false, 'Druhé mocniny čísel 0 až 9 končí číslicemi 0, 1, 4, 9, 6, 5, 6, 9, 4, 1. Číslice 7 mezi nimi není a na dalších číslicích nezáleží.'],
  ['Desátý člen řady 3, 6, 9, 12, … je 30.', true, 'n-tý člen je $3n$ a $3 \\cdot 10 = 30$.'],
  ['Když v řadě každé číslo násobíš dvěma, rozdíly sousedních členů jsou stálé.', false, 'Třeba v řadě 1, 2, 4, 8 jsou rozdíly 1, 2, 4. Také se zdvojnásobují.'],
  ['Trojúhelníkové číslo je polovina obdélníkového se stejným pořadím.', true, 'Dva stejné trojúhelníky teček složíš do obdélníku. Třeba páté: $30 : 2 = 15$.'],
];
const tvrzeni: Gen = (rr, id, u) => {
  const [t, ano, proc] = rr.vyber(TVRZENI_R);
  return priklad(id, u, `Je tvrzení pravdivé? ${t}`, vlastni([{ popis: proc }], ano ? '\\text{Ano, je pravdivé.}' : '\\text{Ne, není pravdivé.}'), { typ: 'anoNe', ano }, 'Vyzkoušej tvrzení na konkrétních číslech. K vyvrácení stačí jeden případ, kdy neplatí.');
};

const DNY = ['pondělí', 'úterý', 'středa', 'čtvrtek', 'pátek', 'sobota', 'neděle'];
export const SLOVNI: Gen[] = [
  // sad: PISA M136
  (rr, id, u) => {
    const n = rr.vyber([5, 6, 7, 9, 10, 11, 12, 15]);
    const kroky: Krok[] = [
      { popis: 'Jabloně tvoří čtverec, v $n$-tém sadu je jich $n^2$. Najdi $n$:', latex: `n^2 = ${n * n} \\qquad n = ${n}` },
      { popis: 'Jehličnanů je v prvním sadu 8 a v každém dalším o 8 víc, v $n$-tém tedy $8n$:', latex: `8 \\cdot ${n} = ${8 * n}` },
    ];
    const v = vlastni(kroky, `8n = ${8 * n}`, String(8 * n), [r(8 * n)]);
    return priklad(id, u, `Sadař sází jabloně do čtverce a kolem sadu dává jehličnany, aby je chránily před větrem. V sadu je ${n * n} jabloní. Kolik jehličnanů potřebuje?`, v, odp(v, [[[r(n)], 'To je pořadí sadu (počet řad jabloní). Dopočítej ještě jehličnany.'], [[r(4 * n)], 'Na jedné straně sadu přibudou s každou řadou jabloní dva jehličnany, ne jeden.']]), 'Zjisti, kolikátý sad to je: kolik řad jabloní má. Pak najdi pravidlo pro jehličnany 8, 16, 24.', { obrazce: { druh: 'jablone' } });
  },
  // dvojité schody z kostek
  (rr, id, u) => {
    const n = rr.cislo(6, 14);
    const k = n * n + rr.cislo(1, 2 * n - 1);
    const kroky: Krok[] = [
      { popis: 'Schody s $n$ patry mají $n^2$ kostek: pravou část můžeš přeložit na levou a vznikne čtverec.' },
      { popis: `Hledej největší druhou mocninu, která není větší než ${k}:`, latex: `${n}^2 = ${n * n} \\qquad ${n + 1}^2 = ${(n + 1) ** 2}` },
      { popis: `Na ${n + 1} pater by bylo potřeba ${(n + 1) ** 2} kostek, tolik jich není. Postavíš ${n} pater a zbude:`, latex: `${k} - ${n * n} = ${k - n * n}` },
    ];
    const v = vlastni(kroky, `n = ${n}`, String(n), [r(n)]);
    return priklad(id, u, `Stavíš dvojité schody podle obrázku. Máš ${k} kostek. Kolik pater mohou mít nejvyšší schody, které z nich postavíš?`, v, odp(v, [[[r(n + 1)], `Na tolik pater potřebuješ ${(n + 1) ** 2} kostek, a tolik nemáš.`]]), 'Kolik kostek mají schody s 1, 2, 3 patry? Jaká čísla to jsou?', { obrazce: { druh: 'schody' } });
  },
  // sál
  (rr, id, u) => {
    const [s, d, n] = [rr.vyber([12, 14, 15, 16, 18, 20]), rr.vyber([2, 3, 4]), rr.vyber([12, 15, 18, 20, 25])];
    const x = s + (n - 1) * d;
    const kroky: Krok[] = [
      { popis: `Počty sedadel tvoří lineární řadu ${s}, ${s + d}, ${s + 2 * d}, … Od 1. do ${n}. řady je ${n - 1} skoků po ${d}:`, latex: `${s} + ${n - 1} \\cdot ${d} = ${s} + ${(n - 1) * d} = ${x}` },
      { popis: `Stejně to vyjde z výrazu pro n-tý člen, ${vt(`${d}n + ${s - d}`)}:`, latex: `${d} \\cdot ${n} + ${s - d} = ${x}` },
    ];
    const v = vlastni(kroky, `x = ${x}`, String(x), [r(x)]);
    return priklad(id, u, `V první řadě divadla je ${s} sedadel, v každé další o ${d} víc. Kolik sedadel je v ${n}. řadě?`, v, odp(v, [[[r(s + n * d)], `Od 1. do ${n}. řady je jen ${n - 1} skoků, ne ${n}.`]]), `Kolikrát musíš přičíst ${d}, než se dostaneš z 1. do ${n}. řady?`);
  },
  // bakterie
  (rr, id, u) => {
    const [s, m, h] = [rr.vyber([1, 3, 5, 10]), rr.vyber([20, 30]), rr.vyber([2, 3])];
    const k = (h * 60) / m;
    const x = s * 2 ** k;
    const kroky: Krok[] = [
      { popis: 'Převeď hodiny na minuty a zjisti, kolikrát se počet zdvojnásobí:', latex: `${h * 60} : ${m} = ${k}` },
      { popis: `Začni od ${s} a ${k}krát za sebou násob dvěma:`, latex: Array.from({ length: k }, (_, i) => `${texR(r(s * 2 ** i))} \\cdot 2 = ${texR(r(s * 2 ** (i + 1)))}`).join(' \\qquad ') },
    ];
    const v = vlastni(kroky, `x = ${texR(r(x))}`, texR(r(x)), [r(x)]);
    return priklad(id, u, `Počet bakterií se každých ${m} minut zdvojnásobí. Na začátku je v misce ${s === 1 ? '1 bakterie' : s < 5 ? `${s} bakterie` : `${s} bakterií`}. Kolik jich bude za ${h} hodiny?`, v, odp(v, [[[r(s * 2 * k)], 'Zdvojnásobit se musí pokaždé celý nový počet, ne jen ten počáteční.'], [[r(x / 2)], 'Jedno zdvojnásobení chybí.'], [[r(x * 2)], 'Jedno zdvojnásobení je navíc.']]), `Kolikrát se do ${h} hodin vejde ${m} minut? Tolikrát počet zdvojnásob.`);
  },
  // podání rukou
  (rr, id, u) => {
    const n = rr.cislo(7, 15);
    const x = (n * (n - 1)) / 2;
    const kroky: Krok[] = [
      { popis: 'Zkus to pro málo lidí. Každý nově příchozí podá ruku všem, kdo už tam jsou, a tak přibývá 1, 2, 3 a tak dál:', rozdily: { cleny: ['0', '1', '3', '6', '10'], skoky: ['+1', '+2', '+3', '+4'] } },
      { popis: `Jsou to trojúhelníková čísla. Každý z ${n} lidí podá ruku ${n - 1} ostatním, jenže tak počítáš každé podání dvakrát, a proto děl dvěma:`, latex: `${n} \\cdot ${n - 1} : 2 = ${n * (n - 1)} : 2 = ${x}` },
    ];
    const v = vlastni(kroky, `x = ${x}`, String(x), [r(x)]);
    return priklad(id, u, `Na schůzku přišlo ${n} lidí a každý si podal ruku s každým právě jednou. Kolik podání rukou to bylo?`, v, odp(v, [[[r(n * (n - 1))], 'Každé podání jsi započítal/a dvakrát, jednou za každého z dvojice.'], [[r(n * n)], 'Nikdo nepodává ruku sám sobě a každé podání patří dvěma lidem.'], [[r((n * (n + 1)) / 2)], `První člověk ruku nikomu nepodá. Poslední příchozí ji podá ${n - 1} lidem.`]]), 'Zkus to nejdřív pro 2, 3, 4 a 5 lidí a hledej v počtech pravidlo.');
  },
  // kulička na nakloněné rovině
  (rr, id, u) => {
    const a = rr.vyber([2, 3, 5]);
    const n = rr.vyber([7, 8, 9, 10, 12]);
    const x = kvadr(a, 0, 0, 4);
    const res = dalekyPostup(x, n);
    return priklad(id, u, `Kulička se kutálí ze svahu. Od startu urazila za 1 sekundu ${a} cm, za 2 sekundy celkem ${4 * a} cm, za 3 sekundy ${9 * a} cm a za 4 sekundy ${16 * a} cm. Kolik centimetrů celkem urazí za ${n} sekund, když bude zrychlovat pořád stejně?`, res, odp(res, [[[r(a * n)], 'Tak by to bylo, kdyby se kulička kutálela pořád stejně rychle.']]), `Vyděl všechna čísla číslem ${a}. Poznáváš řadu?`);
  },
  // rámeček z dlaždic
  (rr, id, u) => {
    const n = rr.cislo(6, 16);
    const t = 4 * n + 4;
    const kroky: Krok[] = [
      { popis: 'Tmavých dlaždic je v $n$-tém obrázku $4n + 4$. Najdi $n$:', latex: `4n = ${t} - 4 = ${4 * n} \\qquad n = ${4 * n} : 4 = ${n}` },
      { popis: 'Světlé dlaždice tvoří čtverec, je jich $n^2$:', latex: `${n}^2 = ${n * n}` },
    ];
    const v = vlastni(kroky, `n^2 = ${n * n}`, String(n * n), [r(n * n)]);
    return priklad(id, u, `Čtverec ze světlých dlaždic lemují dokola tmavé. Tmavých se spotřebovalo ${t}. Kolik dlaždic je světlých?`, v, odp(v, [[[r(n)], 'Tolik světlých dlaždic je v jedné řadě. Kolik jich je celkem?'], [[r((n + 1) ** 2)], 'Čtyři rohové dlaždice odečti, než začneš dělit čtyřmi.'], [[r((n + 2) ** 2)], 'To jsou všechny dlaždice i s tmavým okrajem.']]), 'Kolik tmavých dlaždic leží v rozích? Zbytek se dělí na čtyři stejné strany.', { obrazce: { druh: 'ramecek' } });
  },
  // spoření
  (rr, id, u) => {
    const [s, d, n] = [rr.vyber([20, 30, 40, 50]), rr.vyber([5, 10, 15]), rr.vyber([10, 12, 16, 20, 26])];
    const cil = s + (n - 1) * d;
    const kroky: Krok[] = [
      { popis: `Vklady tvoří lineární řadu ${s}, ${s + d}, ${s + 2 * d}, … O kolik je hledaný vklad větší než první?`, latex: `${cil} - ${s} = ${cil - s}` },
      { popis: `Každý týden přibude ${d} Kč. Kolik je to skoků?`, latex: `${cil - s} : ${d} = ${n - 1}` },
      { popis: `Po ${n - 1} skocích jsi u dalšího členu v pořadí:`, latex: `${n - 1} + 1 = ${n}` },
    ];
    const v = vlastni(kroky, `n = ${n}`, String(n), [r(n)]);
    return priklad(id, u, `První týden si odložíš ${s} Kč a každý další týden o ${d} Kč víc než ten předchozí. Kolikátý týden si odložíš ${cil} Kč?`, v, odp(v, [[[r(n - 1)], 'To je počet skoků. Týden, od kterého jsi skákal/a, je ale první, a ne nultý.']]), `O kolik je ${cil} víc než ${s}? Kolik zvýšení po ${d} Kč to je?`);
  },
  // den v týdnu
  (rr, id, u) => {
    const d = rr.cislo(0, 6);
    const n = rr.cislo(30, 150);
    const vysl = DNY[(d + n) % 7];
    const zb = n % 7;
    const kroky: Krok[] = [
      { popis: 'Dny v týdnu se opakují po sedmi. Zjisti, kolik celých týdnů uplyne a kolik dní zbude:', latex: `${n} : 7 = ${Math.floor(n / 7)}\\ (\\text{zb.}\\ ${zb})` },
      { popis: zb === 0 ? 'Zbytek je 0, uplynou jen celé týdny. Bude stejný den jako dnes.' : `Po celých týdnech je stejný den jako dnes. Posuň se ještě o ${zb} ${zb === 1 ? 'den' : zb < 5 ? 'dny' : 'dní'} dál.` },
    ];
    const moz = [vysl, ...zamichej(rr, DNY.filter((x) => x !== vysl)).slice(0, 3)];
    return priklad(id, u, `Dnes je ${DNY[d]}. Který den v týdnu bude za ${n} dní?`, vlastni(kroky, `\\text{${vysl}}`), volba(DNY.filter((x) => moz.includes(x)), vysl), 'Po kolika dnech se dny v týdnu opakují? Sleduj zbytek po dělení.');
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['tvor', 0.22, tvor],
    ['zPredpisu', 0.15, zPredpisu],
    ['posud', 0.15, posud],
    ['dalsi1', 0.22, dalsi1],
    ['opakovani', 0.14, opakovani],
    ['pravidlo', 0.12, pravidlo],
  ],
  2: [
    ['obrazec', 0.2, obrazec],
    ['obrazecRada', 0.15, obrazecRada],
    ['dalsi2', 0.25, dalsi2],
    ['chybi', 0.22, chybi],
    ['druh', 0.18, druh],
  ],
  3: [
    ['dalsi3', 0.18, dalsi3],
    ['vetrelec', 0.12, vetrelec],
    ['vyraz', 0.14, vyraz],
    ['clen', 0.1, clen],
    ['patri', 0.1, patri],
    ['cislice', 0.08, cislice],
    ['tvrzeni', 0.08, tvrzeni],
    ['slovni', 0.2, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([a, v]) => [a, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([a]) => a === typ)![2];
  return g(rr, `ra${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([a]) => a)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `ra3-slovni${i}-${seed}`, 3);
