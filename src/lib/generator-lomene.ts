// Generátor příkladů k tématu 2.56: lomené výrazy a rovnice s neznámou ve jmenovateli.
// Téma je rozšíření: nový RVP ZV 2025 ho nemá mezi očekávanými výsledky učení, školy ho ale v 9. ročníku
// a v přípravě na střední školu často učí. Úrovně proto stavíme podle obtížnosti:
//   1 = Na začátku – kdy má výraz smysl (STARMAST: 1/(x − 1), (x + 2)/((x − 1)(x + 4))), hodnota po dosazení,
//       krácení jednočlenů a hotových činitelů (Stejskal: 15xy/(6x²y²)), stejní jmenovatelé
//       ((3x − 2)/(x − 1) + (1 − 2x)/(x − 1)), je úprava správně? (krácení sčítanců), rovnice typu 12/x = 3
//   2 = Na cestě   – podmínky po rozkladu jmenovatele, krácení po vytknutí (Stejskal: 3v/(2v² + v)), násobení
//       a dělení (t³/6 · 15/t, 2/v² : 4/v), rozšiřování, různí jmenovatelé (ZŠ Turany: r/(r + 2) − 3/r),
//       rovnice se dvěma zlomky (OpenStax: 1/x + 1/3 = 5/6, 5/(3u − 2) = 3/(2u))
//   3 = Splněno    – krácení podle vzorců (ZŠ Turany: (3a² + 30a + 75)/(2a² − 50)), sčítání s rozkladem
//       jmenovatele (5/(x − 3) − (2x + 6)/(x² − 9)), násobení a dělení s rozkladem, složený zlomek, rovnice
//       s kořenem, který vyloučí podmínky (Math4U, OpenStax), slovní úlohy (společná práce, plavba, roztok)

import { lomZUzlu, prectiLom, resLomRovnici, rozsirLom, smyslLom, textLom, upravLom, zkontrolujLom, type ReseniL, type ReseniLR } from './lomene-vyrazy.ts';
import { mn, texMn, rovnaMn, type ChybaOdpovedi } from './mnohocleny.ts';
import { ChybaV, hodnotaPostup, texV } from './vyrazy.ts';
import { zl, type Krok } from './zlomky.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Pomocné funkce

const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : Math.abs(a));
const nenula = (r0: Rng, a: number, b: number) => {
  for (;;) {
    const x = r0.cislo(a, b);
    if (x) return x;
  }
};
/** x + 3, x - 3, x */
const dv = (x: string, n: number) => (n === 0 ? x : n < 0 ? `${x} - ${-n}` : `${x} + ${n}`);
const koef = (k: number, x: string) => (k === 1 ? x : k === -1 ? `-${x}` : `${k}${x}`);
/** Roznásobený mnohočlen jako zápis: 3(x + 2) → 3x + 6. */
const roz = (s: string) => texMn(mn(s)).replace(/\^\{(\d+)\}/g, '^$1');
/** Zlomek jako zápis; závorky jen tam, kde jsou potřeba pro čtení. */
const fr = (c: string, j: string) => `(${c})/(${j})`;

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

/** Typické chyby bez těch, které jsou shodou okolností správně, nedají se přečíst nebo se opakují. */
function chybyLom(spravne: string, chyby: ChybaOdpovedi[]): ChybaOdpovedi[] | undefined {
  const out: ChybaOdpovedi[] = [];
  for (const ch of chyby) {
    try {
      lomZUzlu(prectiLom(ch.vyraz));
    } catch (e) {
      if (e instanceof ChybaV) continue;
      throw e;
    }
    if (zkontrolujLom(spravne, ch.vyraz).stav !== 'spatne') continue;
    if (out.some((o) => zkontrolujLom(o.vyraz, ch.vyraz).stav !== 'spatne')) continue;
    out.push(ch);
  }
  return out.length ? out : undefined;
}

interface VolbyU {
  pokyn?: string;
  napoveda: string;
  chyby?: ChybaOdpovedi[];
}
function upravPriklad(id: string, u: Uroven, z: string, v: VolbyU, r: ReseniL = upravLom(z, { zkouska: true })): Priklad {
  return priklad(id, u, {
    pokyn: v.pokyn ?? 'Uprav a výsledek napiš jako jeden zlomek v základním tvaru.',
    zadaniTex: r.zadaniTex,
    odpoved: { typ: 'lomeny', vyraz: r.vysText, tex: r.vysTex, chyby: chybyLom(r.vysText, v.chyby ?? []) },
    reseni: [{ reseni: r }],
    napoveda: v.napoveda,
  });
}

const NAP_ROVNICE = 'Nejdřív urči podmínky: žádný jmenovatel nesmí být nula. Pak vynásob každý člen rovnice společným jmenovatelem, zlomky zmizí. Vyřeš rovnici a výsledek porovnej s podmínkami.';
function rovnicePriklad(id: string, u: Uroven, z: string, r: ReseniLR, napoveda = NAP_ROVNICE): Priklad {
  return priklad(id, u, {
    pokyn: 'Vyřeš rovnici. Nezapomeň na podmínky a zkoušku.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'korenL', rovnice: z, hodnota: r.koren ?? null, tex: r.zaverTex },
    reseni: [{ reseni: r }],
    napoveda,
  });
}
/** Vyřeší rovnici; null, když je kvadratická, platí vždycky nebo má nehezký kořen. */
function hezka(z: string, maxJ = 1): ReseniLR | null {
  try {
    const r = resLomRovnici(z, { zkouska: true });
    if (r.druh === 'vse') return null;
    if (r.koren && (r.koren.j > maxJ || Math.abs(r.koren.c) > 24)) return null;
    return r;
  } catch (e) {
    if (e instanceof ChybaV) return null;
    throw e;
  }
}

function smyslPriklad(id: string, u: Uroven, z: string, napoveda: string): Priklad {
  const r = smyslLom(z);
  const h = r.podminky.map((p) => p.hodnota!);
  if (h.some((x) => !x || x.j !== 1)) throw new Error(`${id}: ${z}`);
  const x = r.podminky[0].x!;
  return priklad(id, u, {
    pokyn: `Pro která čísla $${x}$ nemá výraz smysl? Napiš všechna, odděl je čárkou.`,
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'celaSeznam', hodnoty: h.map((y) => y!.c) },
    reseni: [{ reseni: r }],
    napoveda,
  });
}

const CH_SECTENI_JM = 'Jmenovatele se nesčítají. Zlomky nejdřív převeď na společného jmenovatele, pak sečti jen čitatele a jmenovatele opiš.';
const CH_MINUS = 'Minus před zlomkem platí pro celého čitatele. Dej ho do závorky a změň znaménko každého jeho členu.';
const CH_NEROZSIRENO = 'Když rozšiřuješ na společného jmenovatele, musíš stejným výrazem vynásobit i čitatele.';
const CH_PREVRACENY = 'Dělit znamená násobit převráceným zlomkem. U druhého zlomku nejdřív vyměň čitatele a jmenovatele.';
const CH_SCITANCE = 'Krátíš sčítance. Krátit smíš jen činitele: nejdřív rozlož čitatele i jmenovatele na součin.';
const CH_JEDNA = 'Když zkrátíš celého čitatele, zůstane po něm 1, ne nic. Zbytek patří pořád pod zlomkovou čáru.';
const NAP_KRAT = 'Rozlož čitatele i jmenovatele na součin (vytkni, použij vzorce). Zkrať činitele, kteří jsou nahoře i dole.';
const NAP_SMYSL = 'Nulou se dělit nedá. Zjisti, pro která čísla je jmenovatel nula. Když je jmenovatel součin, stačí, aby byl nula jeden činitel.';

// ---------------------------------------------------------------------------
// Úroveň 1

function smysl(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'y', 'a']);
  const a = nenula(r0, -9, 9);
  let b = nenula(r0, -9, 9);
  if (b === a) b = -a;
  const c = r0.vyber([String(r0.cislo(1, 9)), dv(x, nenula(r0, -9, 9)), koef(r0.cislo(2, 5), x)]);
  const k = r0.cislo(2, 5);
  const j = r0.vyber([dv(x, a), dv(x, a), roz(`${k}(${dv(x, a)})`), `${x}(${dv(x, a)})`, `(${dv(x, a)})(${dv(x, b)})`]);
  return smyslPriklad(id, u, fr(c, j), NAP_SMYSL);
}

function hodnota(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'a', 'n']);
    const v = nenula(r0, -6, 8);
    const c = r0.vyber([String(r0.cislo(2, 12)), dv(x, nenula(r0, -9, 9)), `${r0.cislo(2, 4)}${dv(x, nenula(r0, -9, 9))}`]);
    const j = r0.vyber([dv(x, nenula(r0, -9, 9)), koef(r0.cislo(2, 4), x), `${x}^2`, `${r0.cislo(2, 3)}${dv(x, nenula(r0, -9, 9))}`]);
    let r;
    try {
      r = hodnotaPostup(fr(c, j), { [x]: String(v) });
    } catch (e) {
      if (e instanceof ChybaV) continue;
      throw e;
    }
    if (r.vysl.j > 12 || Math.abs(r.vysl.c) > 30) continue;
    return priklad(id, u, {
      pokyn: `Vypočítej hodnotu výrazu pro $${x} = ${v}$.`,
      zadaniTex: r.zadaniTex,
      odpoved: { typ: 'hodnota', hodnota: zl(r.vysl.c, r.vysl.j), tex: r.vysTex },
      reseni: [{ reseni: r }],
      napoveda: `Za ${x} dosaď ${v}${v < 0 ? ' (záporné číslo dej do závorky)' : ''} do čitatele i jmenovatele. Každého spočítej zvlášť a pak je vyděl. Zlomková čára funguje jako závorky.`,
    });
  }
}

/** 12x²y/(8xy²) */
function jednocleny(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x, y] = r0.vyber([['x', 'y'], ['a', 'b'], ['m', 'n']]);
    const g = r0.cislo(2, 6);
    const p = r0.cislo(1, 6);
    const q = r0.cislo(1, 6);
    if (nsd(p, q) !== 1 || p === q) continue;
    const [e1, e2] = [r0.cislo(1, 5), r0.cislo(1, 5)];
    const dve = r0.dalsi() < 0.45;
    const [f1, f2] = dve ? [r0.cislo(1, 3), r0.cislo(0, 3)] : [0, 0];
    if (e1 === e2 && f1 === f2) continue;
    const m = (k: number, e: number, f: number) => `${k}${e ? x + (e > 1 ? `^${e}` : '') : ''}${f ? y + (f > 1 ? `^${f}` : '') : ''}`;
    const z = fr(m(g * p, e1, f1), m(g * q, e2, f2));
    const chyby: ChybaOdpovedi[] = [];
    if (e1 > e2 && e2 > 1 && e1 % e2 === 0 && e1 / e2 !== e1 - e2 && !dve) chyby.push({ vyraz: `(${p}${x}^${e1 / e2})/${q}`, zprava: 'Mocnitele se při krácení odečítají, nedělí se. Rozepiš si mocniny na součin a uvidíš, kolik činitelů se zkrátí.' });
    return upravPriklad(id, u, z, { pokyn: 'Zkrať co nejvíc.', chyby, napoveda: 'Krať zvlášť čísla a zvlášť každé písmeno. Mocninu si můžeš rozepsat: x³ = x · x · x. Kolikrát je písmeno nahoře i dole, tolikrát se zkrátí.' });
  }
}

/** 3(x + 2)/(6x(x + 2)): činitelé jsou vidět */
function cinitele(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'a', 'y']);
  const p = nenula(r0, -9, 9);
  let q = nenula(r0, -9, 9);
  if (q === p) q = -p;
  const k = r0.cislo(2, 4);
  const [a, b] = [r0.cislo(1, 4) * k, r0.cislo(1, 4) * k];
  const D = `(${dv(x, p)})`;
  const E = `(${dv(x, q)})`;
  const [c, j, bez] = r0.vyber([
    [`${a}${D}`, `${b}${x}${D}`, ''],
    [`${a}${D}`, `${b}${D}${E}`, ''],
    [`${D}${E}`, `${b}${D}`, ''],
    [`${D}`, `${b}${D}^2`, `${b}${D}`],
    [`${a}${x}${D}`, `${b}${x}`, ''],
    [`${x}${D}`, `${x}${E}`, ''],
    [`${a}${D}^2`, `${b}${D}`, ''],
  ]);
  const chyby: ChybaOdpovedi[] = bez ? [{ vyraz: bez, zprava: CH_JEDNA }] : [];
  return upravPriklad(id, u, fr(c, j), { pokyn: 'Zkrať co nejvíc.', chyby, napoveda: 'Čitatel i jmenovatel jsou už součiny. Celá závorka je jeden činitel: když je nahoře i dole, zkrátí se. Když nahoře nic nezbude, zůstane tam 1.' });
}

/** (3x − 2)/(x − 1) + (1 − 2x)/(x − 1) */
function stejni(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'a', 'y']);
    const D = r0.vyber([x, koef(r0.cislo(2, 5), x), dv(x, nenula(r0, -7, 7)), dv(x, nenula(r0, -7, 7))]);
    const op = r0.vyber(['+', '-']);
    let c1: string;
    let c2: string;
    if (r0.dalsi() < 0.45) [c1, c2] = [String(r0.cislo(1, 12)), String(r0.cislo(1, 12))];
    else [c1, c2] = [dv(koef(r0.cislo(1, 5), x), nenula(r0, -8, 8)), r0.dalsi() < 0.5 ? String(r0.cislo(1, 9)) : dv(koef(r0.cislo(1, 4), x), nenula(r0, -8, 8))];
    const spr = mn(`(${c1}) ${op} (${c2})`);
    if (!spr.length) continue;
    const chyby: ChybaOdpovedi[] = [{ vyraz: fr(`(${c1}) ${op} (${c2})`, `(${D}) + (${D})`), zprava: 'Jmenovatel zůstává stejný, jen ho opiš. Sčítají a odčítají se jen čitatelé.' }];
    if (op === '-' && /[+-]/.test(c2.slice(1))) chyby.unshift({ vyraz: fr(`${c1} - ${c2}`, D), zprava: CH_MINUS });
    return upravPriklad(id, u, `${fr(c1, D)} ${op} ${fr(c2, D)}`, { chyby, napoveda: 'Jmenovatelé jsou stejní: opiš je a sečti nebo odečti jen čitatele. Při odčítání dej druhého čitatele do závorky. Nakonec zkus krátit.' });
  }
}

/** Je úprava správně? Krácení sčítanců proti krácení činitelů. */
function jeSpravne(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'a', 'y']);
  const k = r0.cislo(2, 7);
  const n = r0.cislo(1, 8);
  let m = r0.cislo(1, 8);
  if (m === n) m = n + 1;
  type V = [string, string];
  const ano: V[] = [
    [fr(roz(`${k}(${dv(x, n)})`), String(k)), dv(x, n)],
    [fr(`${x}(${dv(x, n)})`, `${x}(${dv(x, m)})`), fr(dv(x, n), dv(x, m))],
    [fr(`${n} - ${x}`, `${x} - ${n}`), '-1'],
    [fr(`${k}(${dv(x, n)})`, `${k + 1}(${dv(x, n)})`), `${k}/${k + 1}`],
    [fr(dv(x, n), `${k}(${dv(x, n)})`), `1/${k}`],
  ];
  const ne: V[] = [
    [fr(`${x} + ${k}`, String(k)), x],
    [fr(dv(x, n), dv(x, m)), `${n}/${m}`],
    [fr(dv(koef(k, x), n), String(k)), dv(x, n)],
    [fr(dv(x, n), x), String(n)],
    [fr(dv(x, n), `${k}(${dv(x, n)})`), String(k)],
  ];
  const spravne = r0.dalsi() < 0.45;
  const [z, v] = r0.vyber(spravne ? ano : ne);
  const zt = texV(prectiLom(z));
  const vt = texV(prectiLom(v));
  let reseni;
  if (spravne) {
    const r = upravLom(z, { zkouska: true });
    reseni = { ...r, zaverTex: `\\text{Ano: }${zt} = ${r.vysTex}` };
  } else {
    // zkouška dosazením ukáže, že se výrazy nerovnají
    const h = ['2', '3', '1', '5'].find((t) => {
      try {
        const a = hodnotaPostup(z, { [x]: t }).vysl;
        const b = v.includes(x) ? hodnotaPostup(v, { [x]: t }).vysl : hodnotaPostup(`(${v}) + 0${x}`, { [x]: t }).vysl;
        return a.c * b.j !== b.c * a.j;
      } catch {
        return false;
      }
    })!;
    const a = hodnotaPostup(z, { [x]: h });
    const r = upravLom(z);
    const kroky: Krok[] = [
      { popis: `Ověř to dosazením. Zvol povolené číslo, třeba $${x} = ${h}$. Zadání má hodnotu:`, latex: a.kroky.at(-1)!.latex?.includes(' = ') ? `${zt} \\to ${a.vysTex}` : a.vysTex },
      v.includes(x) ? { popis: `Navržený výsledek $${vt}$ má pro $${x} = ${h}$ hodnotu $${hodnotaPostup(v, { [x]: h }).vysTex}$. To je jiné číslo, úprava je špatně.` } : { popis: `Navržený výsledek je pořád $${vt}$. To je jiné číslo, úprava je špatně.` },
      { popis: r.kroky.some((q) => q.popis.startsWith('Zkrať')) ? `Čitatel i jmenovatel se dají zkrátit, ale správně vyjde $${r.vysTex}$. Po zkráceném čitateli zůstane 1.` : 'V čitateli nebo ve jmenovateli je součet. Sčítance krátit nesmíš, jen činitele součinu. Tenhle zlomek zkrátit nejde.' },
    ];
    reseni = { kroky, zadaniTex: zt, zaverTex: `\\text{Ne: }${zt} \\neq ${vt}` };
  }
  return priklad(id, u, {
    pokyn: `Je tahle úprava správně? (${x} je číslo, pro které má výraz smysl.)`,
    zadaniTex: `${zt} \\overset{?}{=} ${vt}`,
    zobrazeniTex: `${zt} \\overset{?}{=} ${vt}`,
    odpoved: { typ: 'anoNe', ano: spravne },
    reseni: [{ reseni }],
    napoveda: `Dosaď za ${x} třeba 2 do zadání i do výsledku. Když vyjdou různá čísla, úprava je špatně. Krátit se smějí jen činitelé součinu.`,
  });
}

/** 12/x = 3, 10/(x + 1) = 2, 6/x = 2/5 */
function rovnice1(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'y', 'a', 'n']);
    const a = r0.cislo(2, 36);
    const s = r0.dalsi() < 0.45 ? 0 : nenula(r0, -6, 6);
    const b = r0.dalsi() < 0.75 ? String(nenula(r0, -6, 9)) : `${r0.cislo(1, 5)}/${r0.cislo(2, 7)}`;
    const z = `${fr(String(a), dv(x, s))} = ${b}`;
    if (b.includes('/') && nsd(...(b.split('/').map(Number) as [number, number])) !== 1) continue;
    const r = hezka(z);
    if (!r?.koren) continue;
    return rovnicePriklad(id, u, z, r, 'Jmenovatel nesmí být nula, zapiš podmínku. Pak obě strany vynásob jmenovatelem, aby zlomek zmizel, a dopočítej rovnici.');
  }
}

// ---------------------------------------------------------------------------
// Úroveň 2

/** Podmínky, když se jmenovatel musí nejdřív rozložit. */
function smysl2(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'y', 'a']);
  const a = r0.cislo(2, 9);
  const s = nenula(r0, -8, 8);
  const k = r0.cislo(2, 4);
  const j = r0.vyber([`(${x} - ${a})(${x} + ${a})`, `${x}(${dv(x, s)})`, `${k}${x}(${dv(x, s)})`, `(${dv(x, s)})^2`, `${k}(${x} - ${a})(${x} + ${a})`]);
  const c = r0.vyber([String(r0.cislo(1, 9)), dv(x, nenula(r0, -9, 9)), koef(r0.cislo(2, 5), x)]);
  return smyslPriklad(id, u, fr(c, roz(j)), 'Jmenovatele nejdřív rozlož na součin: vytkni, nebo použij vzorec. Součin je nula, když je nula aspoň jeden činitel.');
}

/** (3x + 6)/(x² + 2x) */
function vytkni(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'a', 'v']);
    const s = nenula(r0, -7, 7);
    const D = `(${dv(x, s)})`;
    const k = r0.cislo(2, 6);
    const l = r0.cislo(2, 6);
    const [c, j] = r0.vyber([
      [`${k}${D}`, `${x}${D}`],
      [`${k}${D}`, `${l}${D}`],
      [`${k}${x}`, `${l}${x}${D}`],
      [`${x}${D}`, `${l}${D}`],
      [`${k}${x}${D}`, `${l}${x}^2`],
      [D, `${l}${x}${D}`],
    ]);
    if (k === l) continue;
    const z = fr(roz(c), roz(j));
    const chyby: ChybaOdpovedi[] = [];
    // „vyškrtnutí“ stejného členu nahoře i dole
    if (j.endsWith(D) && c.endsWith(D) && c !== D) chyby.push({ vyraz: fr(String(c.startsWith(x) ? x : k), j.startsWith(x) ? `${x} + 1` : `${l} + ${Math.abs(l * s)}`), zprava: CH_SCITANCE });
    if (c === D) chyby.push({ vyraz: `${l}${x}`, zprava: CH_JEDNA });
    if (c === `${k}${x}`) chyby.push({ vyraz: fr(String(k), dv(`${l}${x}`, l * s * 1)), zprava: 'Zkrať i čísla, nebo zkontroluj, čím krátíš: x² + x = x(x + 1).' });
    return upravPriklad(id, u, z, { pokyn: 'Zkrať co nejvíc.', chyby, napoveda: NAP_KRAT });
  }
}

/** Násobení a dělení bez rozkladu nebo s jednoduchým vytknutím. */
function soucinPodil(r0: Rng, id: string, u: Uroven, op: '*' | ':'): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'a', 't', 'v']);
    const [a, b, c, d] = [r0.cislo(1, 9), r0.cislo(2, 9), r0.cislo(1, 9), r0.cislo(2, 9)];
    const m = (k: number, e: number) => (e === 0 ? String(k) : `${koef(k, x)}${e > 1 ? `^${e}` : ''}`);
    let z1: [string, string];
    let z2: [string, string];
    if (r0.dalsi() < 0.55) {
      z1 = [m(a, r0.cislo(0, 3)), m(b, r0.cislo(0, 2))];
      z2 = [m(c, r0.cislo(0, 3)), m(d, r0.cislo(0, 3))];
    } else {
      const D = dv(x, nenula(r0, -6, 6));
      z1 = [D, m(b, r0.cislo(1, 2))];
      z2 = [m(c, r0.cislo(1, 3)), r0.dalsi() < 0.5 ? D : roz(`${d}(${D})`)];
      if (r0.dalsi() < 0.3) z1[0] = `(${D})^2`;
      if (op === ':') z2 = [z2[1], z2[0]];
    }
    const zp = (k: '*' | ':') => `${fr(...z1)} ${k} (${fr(...z2)})`;
    const z = zp(op);
    if ([z1, z2].some(([p, q]) => !/[a-z]/.test(p + q) || p === q)) continue;
    const r = upravLom(z, { zkouska: true });
    // aspoň něco se zkrátí a výsledek je rozumný
    if (!r.kroky.some((k) => k.popis.startsWith('Zkrať')) || !/[a-z]/.test(r.vysText) || /\d{3}/.test(r.vysText)) continue;
    const chyby: ChybaOdpovedi[] = op === ':' ? [{ vyraz: textLom(lomZUzlu(prectiLom(zp('*')))), zprava: CH_PREVRACENY }] : [{ vyraz: textLom(lomZUzlu(prectiLom(zp(':')))), zprava: 'Tohle je výsledek dělení. Při násobení druhý zlomek nepřevracej: násob čitatele čitatelem a jmenovatele jmenovatelem.' }];
    return upravPriklad(id, u, z, { chyby, napoveda: op === ':' ? 'Dělit zlomkem je totéž jako násobit převráceným zlomkem. Pak zkrať společné činitele a nakonec vynásob, co zbylo.' : 'Napiš oba zlomky na jednu zlomkovou čáru jako součin a nejdřív zkrať společné činitele. Roznásobovat nemusíš.' }, r);
  }
}
const soucin = (r0: Rng, id: string, u: Uroven) => soucinPodil(r0, id, u, '*');
const podil = (r0: Rng, id: string, u: Uroven) => soucinPodil(r0, id, u, ':');

/** 3/(x − 2) = ?/(x² − 4) */
function rozsir(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'a', 'y']);
  const s = nenula(r0, -7, 7);
  const D = dv(x, s);
  const k = r0.cislo(2, 5);
  const c = r0.vyber([String(r0.cislo(2, 7)), koef(r0.cislo(1, 4), x), dv(x, s === 1 ? 2 : 1)]);
  const krat = r0.vyber([String(k), x, `${k}${x}`, dv(x, -s), D]);
  const novy = krat === D ? `(${D})^2` : roz(`(${krat})(${D})`);
  const r = rozsirLom(fr(c, D), novy);
  const spr = r.citatel;
  const chyby: ChybaOdpovedi[] = [];
  const pridej = (vyraz: string, zprava: string) => {
    const m = mn(vyraz);
    if (!rovnaMn(m, spr) && !chyby.some((h) => rovnaMn(mn(h.vyraz), m))) chyby.push({ vyraz, zprava });
  };
  pridej(c, 'Změnil se jmenovatel, a tak se musí změnit i čitatel. Vynásob ho stejným výrazem jako jmenovatele.');
  if (/ [+-] /.test(krat) && !/ [+-] /.test(c)) pridej(roz(`(${c})${x} ${krat.slice(x.length)}`), 'Celou závorku musíš vynásobit čitatelem, i druhý člen.');
  return priklad(id, u, {
    pokyn: 'Rozšiř zlomek na daného jmenovatele. Napiš čitatele, který patří místo otazníku.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'mnohoclen', vyraz: r.vysText, tex: r.vysTex, chyby: chyby.length ? chyby : undefined },
    reseni: [{ reseni: r }],
    napoveda: 'Nového jmenovatele rozlož na součin a najdi, čím se původní jmenovatel vynásobil. Stejným výrazem vynásob čitatele.',
  });
}

/** Různí jmenovatelé: 3/(2x) + 1/x², 2/x − 3/(x + 1) */
function ruzni(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'a', 'r']);
    const op = r0.vyber(['+', '-']);
    const [p, q] = [r0.cislo(1, 7), r0.cislo(1, 7)];
    const s = nenula(r0, -6, 6);
    let t = nenula(r0, -6, 6);
    if (t === s) t = -s;
    const [a, b] = [r0.cislo(1, 6), r0.cislo(1, 6)];
    const [c1, d1, c2, d2] = r0.vyber([
      [String(p), koef(a, x), String(q), koef(b, x)],
      [String(p), koef(a, x), String(q), `${koef(b, x)}^2`],
      [String(p), x, String(q), dv(x, s)],
      [x, dv(x, s), String(q), x],
      [String(p), dv(x, s), String(q), dv(x, t)],
      [x, dv(x, s), String(q), dv(x, t)],
      [String(p), dv(x, s), String(q), '1'],
      [dv(x, s), koef(a, x), String(q), koef(b, x)],
    ]);
    if (d1 === d2) continue;
    const zc2 = d2 === '1' ? c2 : fr(c2, d2);
    const z = `${fr(c1, d1)} ${op} ${zc2}`;
    const r = upravLom(z, { zkouska: true });
    if (/\d{3}/.test(r.vysText) || r.vysText === '0') continue;
    const chyby: ChybaOdpovedi[] = [
      { vyraz: fr(`(${c1}) ${op} (${c2})`, `(${d1}) ${op} (${d2})`), zprava: CH_SECTENI_JM },
      { vyraz: fr(`(${c1}) ${op} (${c2})`, `(${d1}) + (${d2})`), zprava: CH_SECTENI_JM },
      { vyraz: fr(`(${c1}) ${op} (${c2})`, `(${d1})(${d2})`), zprava: CH_NEROZSIRENO },
    ];
    return upravPriklad(id, u, z, { chyby, napoveda: 'Najdi společného jmenovatele: obsahuje všechny činitele obou jmenovatelů. Každý zlomek na něj rozšiř (vynásob čitatele i jmenovatele tím, co chybí) a čitatele sečti nebo odečti.' }, r);
  }
}

/** 5/(3u − 2) = 3/(2u), 1/x + 1/3 = 5/6 */
function rovnice2(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'y', 'n', 'p']);
    const [a, b, c, d] = [r0.cislo(1, 12), r0.cislo(1, 9), r0.cislo(1, 9), r0.cislo(2, 9)];
    const [s, t] = [nenula(r0, -7, 7), r0.cislo(-7, 7)];
    const D = koef(r0.vyber([1, 1, 2, 3]), x);
    const z = r0.vyber([
      `${fr(String(a), dv(D, s))} = ${fr(String(b), dv(x, t))}`,
      `${fr(String(a), dv(D, s))} = ${fr(String(b), koef(r0.cislo(1, 3), x))}`,
      `${fr(String(a), x)} + 1/${d} = ${c}/${b + 1}`,
      `${fr(String(a), x)} ${r0.vyber(['+', '-'])} ${b} = ${fr(String(c), x)}`,
      `${fr(dv(x, s), dv(x, t))} = ${r0.cislo(2, 6)}`,
      `${fr(dv(x, s), x)} = ${c}/${d}`,
    ]);
    // čísla v zadání jen v základním tvaru
    if ([...z.matchAll(/(?<![\d)])(\d+)\/(\d+)/g)].some((m) => nsd(Number(m[1]), Number(m[2])) > 1)) continue;
    const r = hezka(z, r0.dalsi() < 0.2 ? 5 : 1);
    if (!r?.koren) continue;
    return rovnicePriklad(id, u, z, r);
  }
}

// ---------------------------------------------------------------------------
// Úroveň 3

function vzorce(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'a', 'u']);
  const s = r0.cislo(1, 7) * r0.vyber([1, -1]);
  const P = `(${dv(x, s)})`;
  const M = `(${dv(x, -s)})`;
  const k = r0.cislo(2, 5);
  const l = r0.cislo(2, 5);
  const [c, j] = r0.vyber([
    [`${P}${M}`, `${P}^2`],
    [`${P}^2`, `${P}${M}`],
    [`${k}${P}^2`, `${l}${P}${M}`],
    [`${k}${P}`, `${P}${M}`],
    [P, `${s * s} - ${x}^2`],
    [`${x}${P}`, `${P}^2`],
    [`${P}${M}`, `${k}${x}${P}`],
    [`${k}${P}${M}`, `${l}${P}`],
  ]);
  const chyby: ChybaOdpovedi[] = [];
  if (c === `${P}${M}` && j === `${P}^2`) chyby.push({ vyraz: fr(`-${s * s}`, dv(koef(2 * s, x), s * s)), zprava: CH_SCITANCE });
  if (c === `${k}${P}` && j === `${P}${M}`) chyby.push({ vyraz: fr(String(k), dv(x, s)), zprava: 'Pozor na znaménko: x² − 9 = (x + 3)(x − 3). Zkrátí se jedna závorka a zůstane ta druhá.' });
  return upravPriklad(id, u, fr(roz(c), j.includes(' - ') && !j.includes('(') ? j : roz(j)), { pokyn: 'Zkrať co nejvíc.', chyby, napoveda: `${NAP_KRAT} Vzorce: a² − b² = (a + b)(a − b), a² ± 2ab + b² = (a ± b)².` });
}

/** 5/(x − 3) − (2x + 6)/(x² − 9) */
function soucetRozklad(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'a', 'm']);
    const s = r0.cislo(1, 6) * r0.vyber([1, -1]);
    const op = r0.vyber(['+', '-']);
    const [a, b, k] = [r0.cislo(1, 8), r0.cislo(1, 12), r0.cislo(2, 4)];
    const [c1, d1, c2, d2] = r0.vyber([
      [String(a), dv(x, s), String(b), roz(`(${x}+${Math.abs(s)})(${x}-${Math.abs(s)})`)],
      [String(a), dv(x, s), dv(koef(r0.cislo(1, 3), x), nenula(r0, -6, 6)), roz(`(${x}+${Math.abs(s)})(${x}-${Math.abs(s)})`)],
      [x, dv(x, s), String(b), roz(`${x}(${dv(x, s)})`)],
      [String(a), roz(`${k}(${dv(x, s)})`), String(b), dv(x, s)],
      [String(a), x, String(b), roz(`${x}(${dv(x, s)})`)],
      [String(a), dv(x, -Math.abs(s)), String(b), `${Math.abs(s)} - ${x}`],
      [dv(x, s), dv(x, -s), String(a), '1'],
    ]);
    const z = `${fr(c1, d1)} ${op} ${d2 === '1' ? c2 : fr(c2, d2)}`;
    const r = upravLom(z, { zkouska: true });
    if (/\d{3}/.test(r.vysText) || r.vysText === '0') continue;
    const chyby: ChybaOdpovedi[] = [
      { vyraz: fr(`(${c1}) ${op} (${c2})`, `(${d1}) ${op} (${d2})`), zprava: CH_SECTENI_JM },
      { vyraz: fr(`(${c1}) ${op} (${c2})`, `(${d1}) + (${d2})`), zprava: CH_SECTENI_JM },
    ];
    return upravPriklad(id, u, z, { chyby, napoveda: 'Jmenovatele nejdřív rozlož na součin. Společný jmenovatel obsahuje každého činitele jen tolikrát, kolikrát je potřeba. Opačné závorky (3 − x a x − 3) se liší jen znaménkem.' }, r);
  }
}

/** (x² − 4)/(3x) · 6x²/(x + 2) */
function soucinRozklad(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x = r0.vyber(['x', 'x', 'a', 'm']);
    const s = r0.cislo(1, 6) * r0.vyber([1, -1]);
    const [k, l] = [r0.cislo(2, 6), r0.cislo(2, 6)];
    const op = r0.vyber(['*', ':'] as const);
    const P = `(${dv(x, s)})`;
    const M = `(${dv(x, -s)})`;
    const z1 = r0.vyber<[string, string]>([[`${P}${M}`, koef(k, x)], [`${P}^2`, `${k}${M}`], [`${k}${P}`, `${P}${M}`], [`${P}${M}`, `${P}^2`]]);
    let z2 = r0.vyber<[string, string]>([[`${l}${x}^2`, P], [`${l}${x}`, `${k}${P}`], [`${l}${M}`, `${x}${P}`], [M, `${x}${P}`]]);
    if (op === ':') z2 = [z2[1], z2[0]];
    const zp = (o: '*' | ':') => `${fr(roz(z1[0]), roz(z1[1]))} ${o} (${fr(roz(z2[0]), roz(z2[1]))})`;
    const r = upravLom(zp(op), { zkouska: true });
    if (/\d{3}/.test(r.vysText) || r.vysText.length > 26) continue;
    const chyby = op === ':' ? [{ vyraz: textLom(lomZUzlu(prectiLom(zp('*')))), zprava: CH_PREVRACENY }] : [];
    return upravPriklad(id, u, zp(op), { chyby, napoveda: `${op === ':' ? 'Dělení změň na násobení převráceným zlomkem. ' : ''}Všechny čitatele a jmenovatele rozlož na součin, krať a teprve potom vynásob, co zbylo.` }, r);
  }
}

/** Složený zlomek (1 + 2/x)/(1 − 4/x²) nebo závorka krát zlomek. */
function slozeny(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'a']);
  const s = r0.cislo(1, 6);
  const [zn, op] = r0.vyber([['+', '-'], ['-', '+']]);
  const D = `${x} ${zn} ${s}`;
  const k = r0.cislo(2, 5);
  const z = r0.vyber([
    `(1 ${zn} ${s}/${x})/(1 - ${s * s}/${x}^2)`,
    `(1 ${zn} ${s}/${x})/((${D})/${k})`,
    `(${s}/${x} ${zn} 1)*(${fr(`${k}${x}`, `${s} ${zn} ${x}`)})`,
    `(1 ${zn} ${s}/${x})*(${fr(`${x}^2`, D)})`,
    `(1 - ${s}/(${x} + ${s}))*(${fr(`${x} + ${s}`, `${k}${x}^2`)})`,
    `(${x} - ${s * s}/${x}) : (${fr(`${x} ${op} ${s}`, x)})`,
    `(1 ${zn} ${s}/${x}) : (${fr(roz(`${k}(${D})`), `${x}^2`)})`,
  ]);
  return upravPriklad(id, u, z, { napoveda: 'Nejdřív uprav každou závorku (u složeného zlomku čitatele a jmenovatele) na jeden zlomek. Hlavní zlomková čára znamená dělení. Pak násob převráceným zlomkem a krať.' });
}

/** Rovnice s rozkladem jmenovatele; asi u 40 % z nich kořen vyloučí podmínky. */
function rovnice3(r0: Rng, id: string, u: Uroven): Priklad {
  const chciZadne = r0.dalsi() < 0.4;
  for (;;) {
    const x = r0.vyber(['x', 'x', 'y', 'p']);
    const s = r0.cislo(1, 6);
    const z0 = r0.vyber([s, -s]);
    const [a, b, c] = [r0.cislo(1, 8), r0.cislo(1, 8), nenula(r0, -9, 12)];
    const K = roz(`(${x}+${s})(${x}-${s})`);
    const z = r0.vyber([
      `${fr(String(a), dv(x, s))} + ${fr(String(b), dv(x, -s))} = ${fr(String(Math.abs(c)), K)}`,
      `${fr(String(a), dv(x, z0))} ${r0.vyber(['+', '-'])} ${fr(String(b), dv(x, -z0))} = ${fr(dv(x, c), K)}`,
      `${fr(x, dv(x, z0))} = ${fr(String(a), dv(x, z0))} ${r0.vyber(['+', '-'])} ${b}`,
      `${fr(x, dv(x, -s))} + ${fr(String(a), `${s} - ${x}`)} = ${b}`,
      `${fr(dv(x, c), dv(x, z0))} - 1 = ${fr(String(a), x)}`,
      `${fr(K, dv(x, z0))} = ${c}`,
      `${fr(x, dv(x, z0))} - ${fr(String(a), x)} = 1`,
    ]);
    const r = hezka(z, 1);
    if (!r || (r.druh === 'zadne') !== chciZadne || (chciZadne && !r.nepravy)) continue;
    return rovnicePriklad(id, u, z, r, `${NAP_ROVNICE} Kořen, který podmínky zakazují, není řešením.`);
  }
}

// ---------------------------------------------------------------------------
// Slovní úlohy

interface Sl {
  text: string;
  oznac: string;
  rovnice: string;
  jednotka?: string;
  zaver: (v: number) => string;
}
const hodin = (n: number) => `${n} ${n === 1 ? 'hodinu' : n < 5 ? 'hodiny' : 'hodin'}`;
const SLOVNI: ((r0: Rng) => Sl)[] = [
  // společná práce: 1/a + 1/x = 1/t
  (r0) => {
    for (;;) {
      const [a, x] = [r0.cislo(3, 20), r0.cislo(3, 30)];
      if (a === x || (a * x) % (a + x)) continue;
      const t = (a * x) / (a + x);
      const [prvni, obe, druhe, cin, druha] = r0.vyber([
        ['První čerpadlo vyprázdní nádrž', 'Obě čerpadla dohromady ji vyprázdní', 'vyprázdnění jen druhým čerpadlem', 'Za hodinu vyčerpá první čerpadlo', 'druhé'],
        ['Prvním přívodem se bazén naplní', 'Oběma přívody najednou se naplní', 'plnění jen druhým přívodem', 'Za hodinu přiteče prvním přívodem', 'druhým'],
        ['Starší tiskárna vytiskne školní časopisy', 'Spolu s novou tiskárnou to zvládnou', 'vytištění jen na nové tiskárně', 'Za hodinu udělá starší tiskárna', 'nová'],
      ]);
      return {
        text: `${prvni} za ${hodin(a)}. ${obe} za ${hodin(t)}. Kolik hodin by trvalo ${druhe}?`,
        oznac: `Hledanou dobu v hodinách označ $x$. ${cin} $\\frac{1}{${a}}$ celku, ${druha} $\\frac{1}{x}$ a společně $\\frac{1}{${t}}$. Tyhle části se sčítají:`,
        rovnice: `1/${a} + 1/x = 1/${t}`,
        jednotka: 'h',
        zaver: (v) => `Trvalo by to $${v}$ h. Kontrola: $\\frac{1}{${a}} + \\frac{1}{${v}} = \\frac{1}{${t}}$.`,
      };
    }
  },
  // stejný počet účastníků, každý platí o něco víc
  (r0) => {
    const n = r0.cislo(12, 45);
    const d = r0.cislo(2, 9) * 10;
    const c = r0.cislo(8, 30) * 10 * n;
    const co = r0.vyber(['Autobus na školní výlet', 'Pronájem tělocvičny na turnaj', 'Vstup do vědeckého centra pro celou skupinu']);
    return {
      text: `${co} stál loni ${c.toLocaleString('cs-CZ').replace(/\s/g, ' ')} Kč, letos stojí ${(c + d * n).toLocaleString('cs-CZ').replace(/\s/g, ' ')} Kč. Účastníků je stejně jako loni a cenu si dělí rovným dílem. Každý letos zaplatí o ${d} Kč víc. Kolik je účastníků?`,
      oznac: 'Počet účastníků označ $x$. Na každého připadá cena vydělená číslem $x$. Letošní částka na osobu je větší o to, co každý zaplatí navíc:',
      rovnice: `${c + d * n}/x - ${c}/x = ${d}`,
      zaver: (v) => `Účastníků je $${v}$. Kontrola: loni platil každý $${c} : ${v} = ${c / v}$ Kč, letos $${c + d * n} : ${v} = ${(c + d * n) / v}$ Kč.`,
    };
  },
  // plavba po proudu a proti proudu za stejný čas
  (r0) => {
    for (;;) {
      const v = r0.cislo(8, 24);
      const p = r0.cislo(2, 5);
      const t = r0.cislo(1, 3);
      if (v - p < 5) continue;
      return {
        text: `Loď urazí po proudu ${(v + p) * t} km za stejnou dobu jako proti proudu ${(v - p) * t} km. Řeka teče rychlostí ${p} km/h. Jakou rychlostí by loď plula na klidné vodě?`,
        oznac: `Rychlost lodi na klidné vodě označ $x$ (v km/h). Po proudu pluje rychlostí $x + ${p}$, proti proudu $x - ${p}$. Čas je dráha dělená rychlostí a oba časy jsou stejné:`,
        rovnice: `${(v + p) * t}/(x + ${p}) = ${(v - p) * t}/(x - ${p})`,
        jednotka: 'km/h',
        zaver: (w) => `Loď by plula rychlostí $${w}$ km/h. Kontrola časů: $${(v + p) * t} : ${w + p} = ${t}$ h a $${(v - p) * t} : ${w - p} = ${t}$ h.`,
      };
    }
  },
  // stejná doba, rozdíl rychlostí
  (r0) => {
    const v = r0.cislo(4, 12);
    const d = r0.cislo(6, 14);
    const t = r0.cislo(2, 4);
    return {
      text: `Turistka ujela na kole ${(v + d) * t} km za stejnou dobu, za jakou její kamarád uběhl ${v * t} km. Na kole jela průměrně o ${d} km/h rychleji, než on běžel. Jaká byla průměrná rychlost běhu?`,
      oznac: `Rychlost běhu označ $x$ (v km/h), rychlost jízdy na kole je pak $x + ${d}$. Oba časy jsou stejné, čas je dráha dělená rychlostí:`,
      rovnice: `${(v + d) * t}/(x + ${d}) = ${v * t}/x`,
      jednotka: 'km/h',
      zaver: (w) => `Rychlost běhu byla $${w}$ km/h. Kontrola časů: $${(v + d) * t} : ${w + d} = ${t}$ h a $${v * t} : ${w} = ${t}$ h.`,
    };
  },
  // ředění roztoku
  (r0) => {
    for (;;) {
      const m = r0.cislo(2, 10) * 50;
      const p1 = r0.vyber([10, 12, 15, 16, 20, 24, 30]);
      const p2 = r0.vyber([4, 5, 6, 8, 10, 12]);
      const s = (m * p1) / 100;
      const voda = (s * 100) / p2 - m;
      if (p2 >= p1 || s % 1 || voda % 1 || voda % 10 || voda > 800) continue;
      return {
        text: `V ${m} g slaného roztoku je rozpuštěno ${s} g soli. Kolik gramů vody musíš přilít, aby sůl tvořila ${p2} % roztoku?`,
        oznac: `Hmotnost přilité vody označ $x$ (v gramech). Soli je pořád ${s} g, roztoku bude $${m} + x$ gramů. Podíl soli má být $${p2}\\ \\%$, tedy $\\frac{${p2}}{100}$:`,
        rovnice: `${s}/(${m} + x) = ${p2}/100`,
        jednotka: 'g',
        zaver: (v) => `Je potřeba přilít $${v}$ g vody. Kontrola: roztoku bude $${m} + ${v} = ${m + v}$ g a $${s} : ${m + v} = ${String(p2 / 100).replace('.', '{,}')}$.`,
      };
    }
  },
  // neznámý zlomek
  (r0) => {
    for (;;) {
      const j = r0.cislo(5, 24);
      const d = r0.cislo(1, 9);
      const a = r0.cislo(1, 6);
      const c = j - d + a;
      if (j - d < 1 || c === j) continue;
      const g = nsd(c, j);
      if (g === 1) continue;
      return {
        text: `Čitatel zlomku je o ${d} menší než jmenovatel. Když čitatele zvětšíš o ${a} a jmenovatele necháš, zlomek se bude rovnat $\\frac{${c / g}}{${j / g}}$. Jaký je jmenovatel zlomku?`,
        oznac: `Jmenovatele označ $x$. Čitatel je $x - ${d}$, po zvětšení $x - ${d} + ${a}$:`,
        rovnice: `(x - ${d} + ${a})/x = ${c / g}/${j / g}`,
        zaver: (v) => `Jmenovatel je $${v}$, původní zlomek byl $\\frac{${v - d}}{${v}}$. Kontrola: $\\frac{${v - d + a}}{${v}} = \\frac{${c / g}}{${j / g}}$.`,
      };
    }
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SLOVNI)(r0);
  const r = resLomRovnici(s.rovnice);
  if (r.druh !== 'jedno' || r.koren!.j !== 1) throw new Error(`${id}: ${s.rovnice}`);
  const v = r.koren!.c;
  const kroky: Krok[] = [{ popis: s.oznac, latex: r.zadaniTex }, ...r.kroky, { popis: `Výsledek ověř v zadání. ${s.zaver(v)}` }];
  return priklad(id, u, {
    slovni: s.text,
    zadaniTex: r.zadaniTex,
    odpoved: { typ: 'hodnota', hodnota: zl(v), tex: String(v) },
    jednotka: s.jednotka,
    reseni: [{ reseni: { kroky, zadaniTex: r.zadaniTex, zaverTex: `x = ${v}` } }],
    napoveda: 'Hledané číslo označ x a zapiš, co se v úloze rovná (čas, cena na osobu, část práce za hodinu, podíl). Neznámá se dostane do jmenovatele. Rovnici vynásob společným jmenovatelem.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'smysl' | 'hodnota' | 'jednocleny' | 'cinitele' | 'stejni' | 'jeSpravne' | 'rovnice1' | 'smysl2' | 'vytkni' | 'soucin' | 'podil' | 'rozsir' | 'ruzni' | 'rovnice2' | 'vzorce' | 'soucetRozklad' | 'soucinRozklad' | 'slozeny' | 'rovnice3' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { smysl, hodnota, jednocleny, cinitele, stejni, jeSpravne, rovnice1 },
  2: { smysl2, vytkni, soucin, podil, rozsir, ruzni, rovnice2 },
  3: { vzorce, soucetRozklad, soucinRozklad, slozeny, rovnice3, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['smysl', 0.18], ['hodnota', 0.1], ['jednocleny', 0.14], ['cinitele', 0.16], ['stejni', 0.16], ['jeSpravne', 0.12], ['rovnice1', 0.14]],
  2: [['smysl2', 0.1], ['vytkni', 0.18], ['soucin', 0.12], ['podil', 0.12], ['rozsir', 0.1], ['ruzni', 0.18], ['rovnice2', 0.2]],
  3: [['vzorce', 0.18], ['soucetRozklad', 0.18], ['soucinRozklad', 0.14], ['slozeny', 0.08], ['rovnice3', 0.22], ['slovni', 0.2]],
};

export function generuj(uroven: Uroven, seed: number, volby: GenVolby = {}): Priklad {
  const r0 = rng(seed);
  const tt = r0.dalsi();
  let typ = volby.typ && TYPY[uroven][volby.typ as TypPrikladu] ? (volby.typ as TypPrikladu) : undefined;
  if (!typ) {
    let s = 0;
    for (const [k, v] of VAHY[uroven]) {
      s += v;
      if (tt < s) {
        typ = k;
        break;
      }
    }
    typ ??= VAHY[uroven][VAHY[uroven].length - 1][0];
  }
  return TYPY[uroven][typ]!(r0, `lo${uroven}-${typ}-${seed}`, uroven);
}
