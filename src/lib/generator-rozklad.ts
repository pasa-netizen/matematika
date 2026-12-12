// Generátor příkladů k tématu 2.51: vytýkání, vzorce (a ± b)², a² − b² a rozklad pomocí nich.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-017 „Modeluje reálné problémy pomocí
// výrazů, upravuje je a vyhodnocuje.“):
//   Na začátku  „Využívá manipulace s geometrickými útvary (algebraickými dlaždicemi) pro modelování
//               algebraických výrazů a jejich úpravy.“
//   Na cestě    „Upraví mocninné výrazy i mnohočleny například rozkladem a vytýkáním pomocí vizualizace.“
//   Splněno     „Rozkládá lineární a mocninné výrazy na součin vytýkáním.“
// Vzorce (a ± b)², a² − b² nový RVP výslovně nemá; osnova je vede jako rozšíření, které školy běžně učí.
// Na webu:
//   1 = Na začátku – vytknutí čísla a proměnné (Kuchaříková 2022: 3X + 9, 6 − 3X, X² + X), obdélník
//       z dlaždic (Konrádová 2020: 2x² + 6x = 2x(x + 3)), doplnění závorky (Konrádová: 4x − 8 = 4 · (…)),
//       vytýkání při počítání zpaměti (Vyhlídalová: 35 · 101 − 35), čtverec z dlaždic (x + b)²
//   2 = Na cestě   – vytknutí jednočlenu i se znaménkem minus (Vyhlídalová: −6r²s² − … = −3rs(…)),
//       umocnění dvojčlenu a součin součtu a rozdílu podle vzorců, rozklad a² − b² a a² ± 2ab + b²
//       (s dlaždicemi u malých čísel), vzorce při počítání zpaměti (Kuchaříková: 12² = (10 + 2)²)
//   3 = Splněno    – vytknutí závorky (ZŠ Jihlava: x(m + n) − y(m + n), a − y + x(a − y); Konrádová:
//       b(2y − 3) − 5(3 − 2y)), postupné vytýkání (ax + ay + 3x + 3y), vzorce s koeficienty
//       (9m² − 16n², 25z² − 30yz + 9y²), nejdřív vytknout a pak vzorec (2x² − 18), jde to podle vzorce?
//       (9x² + 6x + 4 nejde), slovní úlohy (součet po sobě jdoucích čísel, zvětšená zahrada)

import { doplnPostup, rozlozPostup, texCl, vytkniPostup, vzorecPostup, zpametiPostup, type ReseniR } from './rozklad.ts';
import { texV } from './vyrazy.ts';
import { kratMn, mn, normuj, prectiMn, rovnaMn, texClen, type ChybaOdpovedi, type Clen, type DlazdiceZadani, type Dvojclen } from './mnohocleny.ts';
import { zl, type Krok } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Pomocné funkce

const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : Math.abs(a));
const c = (k: number, e: Record<string, number> = {}): Clen => ({ k: zl(k), e: Object.fromEntries(Object.entries(e).filter(([, n]) => n)) });
const krat = (a: Clen, b: Clen): Clen => {
  const e = { ...a.e };
  for (const [v, n] of Object.entries(b.e)) e[v] = (e[v] ?? 0) + n;
  return { k: zl(a.k.c * b.k.c), e };
};
/** Text mnohočlenu v pořadí zápisu, který se dá zase přečíst. */
const zapis = (cl: Clen[]) => texCl(cl);
const nenula = (r0: Rng, a: number, b: number) => {
  for (;;) {
    const x = r0.cislo(a, b);
    if (x) return x;
  }
};

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

/** Odpověď „součin“; chyby, které se rovnají správnému výsledku, vynechá. */
function odpSoucin(r: ReseniR, vzorce: boolean, chyby: ChybaOdpovedi[] = []): Odpoved {
  const videne = [r.vysl];
  const ch = chyby.filter((x) => {
    const m = mn(x.vyraz);
    if (videne.some((v) => rovnaMn(v, m))) return false;
    videne.push(m);
    return true;
  });
  return { typ: 'soucin', vyraz: r.vysText, tex: r.vysTex, vzorce, chyby: ch.length ? ch : undefined };
}

function odpMn(r: ReseniR, chyby: ChybaOdpovedi[] = []): Odpoved {
  const videne = [r.vysl];
  const ch = chyby.filter((x) => {
    const m = mn(x.vyraz);
    if (videne.some((v) => rovnaMn(v, m))) return false;
    videne.push(m);
    return true;
  });
  return { typ: 'mnohoclen', vyraz: r.vysText, tex: r.vysTex, chyby: ch.length ? ch : undefined };
}

interface Volby {
  pokyn?: string;
  napoveda: string;
  chyby?: ChybaOdpovedi[];
  dlazdice?: DlazdiceZadani;
  uvod?: Krok[];
  slovni?: string;
}

/** Úloha „rozlož na součin“: vzorce = false jen vytýkání. */
function rozkladPriklad(id: string, u: Uroven, z: string, vzorce: boolean, v: Volby): Priklad {
  const r = vzorce ? rozlozPostup(z) : vytkniPostup(z);
  if (r.nelze) throw new Error(`${id}: ${z} nejde rozložit`);
  const reseni = v.uvod ? { ...r, kroky: [...v.uvod, ...r.kroky] } : r;
  return priklad(id, u, {
    slovni: v.slovni,
    pokyn: v.slovni ? undefined : (v.pokyn ?? (vzorce ? 'Rozlož na součin.' : 'Vytkni před závorku co nejvíc.')),
    zadaniTex: r.zadaniTex,
    odpoved: odpSoucin(r, vzorce, v.chyby),
    reseni: [{ reseni }],
    napoveda: v.napoveda,
    dlazdice: v.dlazdice,
  });
}

/** Úloha „umocni / vynásob podle vzorce“. */
function vzorecPriklad(id: string, u: Uroven, z: string, v: Volby): Priklad {
  const r = vzorecPostup(z);
  const reseni = v.uvod ? { ...r, kroky: [...v.uvod, ...r.kroky] } : r;
  return priklad(id, u, {
    slovni: v.slovni,
    pokyn: v.slovni ? undefined : (v.pokyn ?? 'Uprav podle vzorce.'),
    zadaniTex: r.zadaniTex,
    odpoved: odpMn(r, v.chyby),
    reseni: [{ reseni }],
    napoveda: v.napoveda,
    dlazdice: v.dlazdice,
  });
}

const NAP_VYTKNI = 'Najdi, co mají všechny členy společné: největší společný dělitel koeficientů a proměnné, které jsou ve všech členech (s nejnižším mocnitelem). Vytkni to před závorku a každý člen tím vyděl. Zkouška: roznásob závorku.';
const NAP_CTVEREC = '(a + b)² = a² + 2ab + b² a (a − b)² = a² − 2ab + b². Nezapomeň na prostřední člen 2ab a umocni celý člen, i jeho koeficient.';
const NAP_SR = '(a + b)(a − b) = a² − b². Závorky mají stejné členy a liší se jen znaménkem.';
const NAP_ROZDIL = 'Rozdíl druhých mocnin rozložíš podle vzorce a² − b² = (a + b)(a − b). Zjisti, čeho druhá mocnina je každý člen.';
const NAP_TROJCLEN = 'Najdi dva členy, které jsou druhé mocniny (a², b²). Prostřední člen musí být 2ab. Pak a² ± 2ab + b² = (a ± b)².';

const CH_JEN_PRVNI = 'Společným činitelem vyděl každý člen, ne jen první. Zkouška: roznásob závorku, musí vyjít zadání.';
const CH_JEDNA = 'Když vytkneš celý člen, zůstane po něm v závorce 1. Zkouška: roznásob závorku, musí vyjít zadání.';
const CH_BEZ_2AB = 'Chybí prostřední člen 2ab. Druhá mocnina součtu není součet druhých mocnin: ve čtverci z dlaždic jsou i dva obdélníky ab.';
const CH_AB = 'Prostřední člen je dvojnásobek součinu: 2ab, ne jen ab.';
const CH_KOEF = 'Umocni celý člen, i jeho koeficient: (3x)² = 9x², ne 3x².';
const CH_ZNAMENKO_B2 = 'Člen b² je vždycky kladný, i ve vzorci (a − b)² = a² − 2ab + b².';
const CH_SR = 'Součin součtu a rozdílu je rozdíl druhých mocnin: (a + b)(a − b) = a² − b². Prostřední členy se odečtou.';
const CH_ROZDIL_NA_CTVEREC = 'Rozdíl druhých mocnin se rozkládá na součin součtu a rozdílu: a² − b² = (a + b)(a − b). Roznásob svůj výsledek a uvidíš, že nevyjde zadání.';
const CH_ZNAMENKO_TROJCLEN = 'Podívej se na znaménko prostředního členu: když je minus, je to vzorec (a − b)², když plus, (a + b)².';

/** Typické chyby při vytýkání: dělení jen prvního členu, zapomenutá jednička. */
function chybyVytknuti(cl: Clen[], D: Clen, q: Clen[]): ChybaOdpovedi[] {
  const ch: ChybaOdpovedi[] = [];
  const Dt = texClen(D);
  ch.push({ vyraz: `${Dt === '-1' ? '-' : Dt}(${zapis([q[0], ...cl.slice(1)])})`, zprava: CH_JEN_PRVNI });
  const bez1 = q.filter((x) => !(Object.keys(x.e).length === 0 && Math.abs(x.k.c) === 1));
  if (bez1.length < q.length && bez1.length) ch.push({ vyraz: `${Dt === '-1' ? '-' : Dt}(${zapis(bez1)})`, zprava: CH_JEDNA });
  return ch;
}

/** Společný činitel tak, jak ho vytkne postup: NSD koeficientů a společné proměnné, minus podle prvního členu. */
function spolecnyD(cl: Clen[]): { D: Clen; q: Clen[] } {
  const g = cl.reduce((s, x) => nsd(s, x.k.c), 0);
  const e: Record<string, number> = {};
  for (const v of Object.keys(cl[0].e)) if (cl.every((x) => x.e[v])) e[v] = Math.min(...cl.map((x) => x.e[v]));
  const D = c(cl[0].k.c < 0 ? -g : g, e);
  const q = cl.map((x) => c(x.k.c / D.k.c, Object.fromEntries(Object.entries(x.e).map(([v, n]) => [v, n - (e[v] ?? 0)]))));
  return { D, q };
}

/** Zamíchá pole (deterministicky). */
function zamichej<T>(r0: Rng, a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = r0.cislo(0, i);
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

// ---------------------------------------------------------------------------
// Úroveň 1

/** Vytknutí čísla: 3x + 9, 6 − 3x, 10 + 5x, 6a + 9b − 3. */
function cislo(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const g = r0.cislo(2, 7);
    const v = r0.vyber(['x', 'a', 'y']);
    const tri = r0.dalsi() < 0.3;
    const q: Clen[] = tri ? [c(r0.cislo(1, 5), { a: 1 }), c(nenula(r0, -5, 5), { b: 1 }), c(nenula(r0, -6, 6))] : [c(r0.cislo(1, 6), { [v]: 1 }), c(nenula(r0, -9, 9))];
    if (q.map((x) => x.k.c).reduce((s, x) => nsd(s, x), 0) !== 1) continue;
    let poradi = q;
    if (!tri && r0.dalsi() < 0.35 && q[1].k.c > 0) poradi = [q[1], q[0]];
    if (!tri && r0.dalsi() < 0.2 && q[1].k.c > 0) poradi = [q[1], c(-q[0].k.c, q[0].e)];
    const cl = poradi.map((x) => krat(x, c(g)));
    const z = zapis(cl);
    const D = c(g);
    return rozkladPriklad(id, u, z, false, { chyby: chybyVytknuti(cl, D, poradi), napoveda: 'Najdi největší číslo, kterým jdou vydělit všechny koeficienty (NSD). Vytkni ho před závorku a každý člen jím vyděl.' });
  }
}

/** Vytknutí proměnné: x² + x, x − x², 3x² + 4x, 5x + x² (Kuchaříková, Konrádová). */
function promenna(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const v = r0.vyber(['x', 'a', 'y', 'n']);
    const a = r0.vyber([1, 1, 2, 3, 4, 5, -1]);
    const b = r0.vyber([1, 1, 2, 3, 4, 5, 7, -1, -2, -3]);
    if (nsd(a, b) !== 1) continue;
    let cl = [c(a, { [v]: 2 }), c(b, { [v]: 1 })];
    if (r0.dalsi() < 0.4) cl = [cl[1], cl[0]];
    if (cl[0].k.c < 0) continue;
    const z = zapis(cl);
    const D = c(1, { [v]: 1 });
    return rozkladPriklad(id, u, z, false, {
      chyby: [...chybyVytknuti(cl, D, cl.map((x) => ({ k: x.k, e: x.e[v] === 2 ? { [v]: 1 } : {} }))), { vyraz: `${2 * Math.abs(a)}${v}`, zprava: `${v}² není totéž co 2${v}: ${v}² = ${v} · ${v}. Vytkni ${v} a v závorce nech, čím se ${v} násobí.` }],
      napoveda: `Proměnná ${v} je v obou členech: ${v}² = ${v} · ${v}. Vytkni ${v} před závorku. Po celém vytknutém členu zůstane 1.`,
    });
  }
}

/** Obdélník z dlaždic se skrytými stranami: přečti strany (Konrádová 2020: 2x² + 6x = 2x(x + 3)). */
function dlazdice(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const radek: Dvojclen = r0.vyber([
      { x: 1, c: 0 },
      { x: 2, c: 0 },
      { x: 0, c: 2 },
      { x: 0, c: 3 },
    ]);
    const sloupec: Dvojclen = { x: r0.cislo(1, 2), c: r0.cislo(1, 4) };
    if (nsd(sloupec.x, sloupec.c) !== 1) continue;
    if (radek.x === 2 && sloupec.x === 2) continue;
    const D = radek.x ? c(radek.x, { x: 1 }) : c(radek.c);
    const Q = [c(sloupec.x, { x: 1 }), c(sloupec.c)];
    const cl = Q.map((x) => krat(D, x));
    const z = zapis(cl);
    const dt = texClen(D);
    const qt = zapis(Q);
    const pocty: string[] = [];
    const a = cl.find((x) => x.e.x === 2)?.k.c ?? 0;
    const b = cl.find((x) => x.e.x === 1)?.k.c ?? 0;
    const k = cl.find((x) => !x.e.x)?.k.c ?? 0;
    if (a) pocty.push(`${a} ${a === 1 ? 'velký čtverec' : a < 5 ? 'velké čtverce' : 'velkých čtverců'}`);
    if (b) pocty.push(`${b} ${b === 1 ? 'obdélník' : b < 5 ? 'obdélníky' : 'obdélníků'}`);
    if (k) pocty.push(`${k} ${k === 1 ? 'malý čtverec' : k < 5 ? 'malé čtverce' : 'malých čtverců'}`);
    return rozkladPriklad(id, u, z, false, {
      pokyn: 'Dlaždice jsou poskládané do obdélníku. Jaké má strany? Zapiš mnohočlen jako součin stran.',
      dlazdice: { typ: 'obdelnik', radek, sloupec, skryj: 'obe', popisky: true },
      uvod: [
        {
          popis: `Dlaždice v obdélníku: ${pocty.join(', ')}. To je mnohočlen ${'$' + z + '$'}. Strany přečteš podle dlaždic: svislá strana je ${'$' + dt + '$'}, vodorovná ${'$' + qt + '$'}. Obsah obdélníku je součin stran. Stejně to vyjde vytýkáním:`,
        },
      ],
      chyby: chybyVytknuti(cl, D, Q),
      napoveda: 'Velký čtverec má stranu x, obdélník strany x a 1, malý čtverec stranu 1. Projdi svislou stranu shora dolů a vodorovnou zleva doprava a sečti délky.',
    });
  }
}

/** Doplnění do závorky (Konrádová 2020: 4x − 8 = 4 · (… − …), 3x² + 5x = x · (… + …)). */
function dopln(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.cislo(0, 2);
    const v = r0.vyber(['x', 'a', 'y']);
    let D: Clen;
    let q: Clen[];
    if (druh === 0) {
      D = c(r0.cislo(2, 9));
      q = [c(r0.cislo(1, 5), { [v]: 1 }), c(nenula(r0, -9, 9))];
    } else if (druh === 1) {
      D = c(1, { [v]: 1 });
      q = [c(r0.cislo(1, 6), { [v]: 1 }), c(nenula(r0, -9, 9))];
    } else {
      D = c(r0.cislo(2, 5), { [v]: 1 });
      q = [c(r0.cislo(1, 4), { [v]: 1 }), c(nenula(r0, -6, 6)), ...(r0.dalsi() < 0.4 ? [] : [])];
    }
    if (q.map((x) => x.k.c).reduce((s, x) => nsd(s, x), 0) !== 1 && druh !== 1) continue;
    const cl = q.map((x) => krat(D, x));
    const z = zapis(cl);
    const dt = texClen(D);
    const r = doplnPostup(z, dt);
    const jenPrvni = [q[0], ...cl.slice(1)];
    return priklad(id, u, {
      pokyn: 'Doplň, co patří do závorky.',
      zadaniTex: r.zadaniTex,
      zobrazeniTex: `${r.zadaniTex} = ${dt}${druh ? '' : ' \\cdot '}(\\;?\\;)`,
      odpoved: { typ: 'mnohoclen', vyraz: r.vysText, tex: r.vysTex, chyby: rovnaMn(normuj(jenPrvni), normuj(q)) ? undefined : [{ vyraz: zapis(jenPrvni), zprava: CH_JEN_PRVNI }] },
      reseni: [{ reseni: r }],
      napoveda: `Každý člen vyděl ${dt}. Podíly napiš do závorky i se znaménky. Zkouška: roznásob závorku.`,
    });
  }
}

/** Vytýkání při počítání zpaměti (Vyhlídalová: 35 · 101 − 35, 13 · 67 − 3 · 67, 99 · 844 + 844). */
function zpameti(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.vyber([r0.cislo(12, 98), r0.cislo(101, 999)]);
    const druh = r0.cislo(0, 3);
    let z: string;
    if (druh === 0) {
      const s = r0.vyber([10, 100]);
      const a = r0.cislo(1, s - 1);
      z = `${k} * ${a} + ${k} * ${s - a}`;
    } else if (druh === 1) {
      const s = r0.vyber([10, 100]);
      const b = r0.cislo(2, 9);
      z = `${s + b} * ${k} - ${b} * ${k}`;
    } else if (druh === 2) {
      z = `${k} * ${r0.vyber([11, 101])} - ${k}`;
    } else {
      z = `${r0.vyber([9, 99])} * ${k} + ${k}`;
    }
    const cisla = z.match(/\d+/g)!.map(Number);
    if (cisla.filter((x) => x === k).length !== 2 || cisla.some((x) => x !== k && x > 1 && cisla.filter((y) => y === x).length > 1)) continue;
    const r = zpametiPostup(z);
    return priklad(id, u, {
      pokyn: 'Spočítej zpaměti. Pomůže ti vytýkání.',
      zadaniTex: r.zadaniTex,
      odpoved: { typ: 'cislo', hodnota: r.hodnota },
      reseni: [{ reseni: r }],
      napoveda: 'Najdi číslo, které je v obou součinech. Vytkni ho před závorku. V závorce vyjde kulaté číslo (10, 100), se kterým se násobí snadno.',
    });
  }
}

/** Čtverec z dlaždic se stranou x + b: obsah (x + b)² (Kuchaříková, Konrádová). */
function ctverecDlazdice(r0: Rng, id: string, u: Uroven): Priklad {
  const b = r0.cislo(1, 3);
  const z = `(x + ${b})^2`;
  return vzorecPriklad(id, u, z, {
    pokyn: `Čtverec z dlaždic má stranu $x + ${b}$. Zapiš jeho obsah mnohočlenem.`,
    dlazdice: { typ: 'obdelnik', radek: { x: 1, c: b }, sloupec: { x: 1, c: b }, popisky: true },
    uvod: [{ popis: `Obsah čtverce je strana krát strana: ${'$'}(x + ${b})^2${'$'}. Ve čtverci je jeden velký čtverec ${'$'}x^2${'$'}, dva pruhy po ${b} ${b === 1 ? 'obdélníku' : 'obdélnících'} (to je ${'$'}${2 * b}x${'$'}) a ${b * b} ${b * b === 1 ? 'malý čtverec' : b * b < 5 ? 'malé čtverce' : 'malých čtverců'}.` }],
    chyby: [{ vyraz: `x^2 + ${b * b}`, zprava: CH_BEZ_2AB }, { vyraz: `x^2 + ${b}x + ${b * b}`, zprava: 'Spočítej obdélníky: jsou dva pruhy, jeden vodorovný a jeden svislý. Prostřední člen je 2ab.' }],
    napoveda: 'Spočítej dlaždice uvnitř čtverce: velké čtverce x², obdélníky x a malé čtverce 1.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2

/** Vytknutí jednočlenu, i záporného (Vyhlídalová: 25y³ − 10y², x²y + xy − xy², −6r²s² − …). */
function jednoclen(r0: Rng, id: string, u: Uroven): Priklad {
  for (let pokus = 0; ; pokus++) {
    const [v, w] = r0.vyber([
      ['x', 'y'],
      ['a', 'b'],
      ['r', 's'],
      ['m', 'n'],
    ]);
    const dve = r0.dalsi() < 0.45;
    const n = r0.vyber([2, 2, 3]);
    const q: Clen[] = [];
    const klice = new Set<string>();
    for (let i = 0; i < n * 3 && q.length < n; i++) {
      const e: Record<string, number> = { [v]: r0.cislo(0, 2) };
      if (dve) e[w] = r0.cislo(0, 1);
      const kl = JSON.stringify(c(1, e).e);
      if (klice.has(kl)) continue;
      klice.add(kl);
      q.push(c(nenula(r0, -6, 7), e));
    }
    if (q.length < n) continue;
    if (q.map((x) => x.k.c).reduce((s, x) => nsd(s, x), 0) !== 1) continue;
    if ([v, w].some((p) => q.every((x) => x.e[p]))) continue;
    const De: Record<string, number> = { [v]: r0.cislo(1, 2) };
    if (dve) De[w] = r0.cislo(0, 1);
    const D = c(r0.cislo(1, 6) * (r0.dalsi() < 0.25 ? -1 : 1), De);
    const cl = q.map((x) => krat(D, x));
    if (cl[0].k.c < 0 && D.k.c > 0 && pokus < 20) continue;
    const z = zapis(cl);
    const { D: Dv, q: qq } = spolecnyD(cl);
    return rozkladPriklad(id, u, z, false, { chyby: chybyVytknuti(cl, Dv, qq), napoveda: NAP_VYTKNI });
  }
}

/** Náhodný člen dvojčlenu do vzorce: x, 2a, 3y (a) a 5, 2b, 4 (b). */
function clenyAB(r0: Rng, maxK = 4): { A: Clen; B: Clen } {
  // malá čísla s x, aby šly nakreslit dlaždice
  if (r0.dalsi() < 0.3) return { A: c(1, { x: 1 }), B: c(r0.cislo(1, 3)) };
  for (;;) {
    const x = clenyAB1(r0, maxK);
    if (nsd(x.A.k.c, x.B.k.c) === 1) return x;
  }
}
function clenyAB1(r0: Rng, maxK: number): { A: Clen; B: Clen } {
  const [v, w] = r0.vyber([
    ['x', 'y'],
    ['a', 'b'],
    ['m', 'n'],
    ['z', 'y'],
  ]);
  const A = c(r0.vyber([1, 1, 1, 2, 3, ...(maxK > 3 ? [4, 5] : [])]), { [v]: 1 });
  const B = r0.dalsi() < 0.7 ? c(r0.cislo(1, 9)) : c(r0.cislo(1, maxK), { [w]: 1 });
  return { A, B };
}

/** Umocnění dvojčlenu podle vzorce: (3x + 2)², (x − 5)², (2a − 3b)². */
function umocni(r0: Rng, id: string, u: Uroven): Priklad {
  const { A, B } = clenyAB(r0);
  const plus = r0.dalsi() < 0.5;
  const Bz = plus ? B : c(-B.k.c, B.e);
  const prohod = jeCisloC(B) && r0.dalsi() < 0.15;
  const z = `(${zapis(prohod ? [B, A] : [A, Bz])})^2`;
  const A2 = krat(A, A);
  const B2 = krat(B, B);
  const AB = krat(A, B);
  const s = plus ? 1 : -1;
  const chyby: ChybaOdpovedi[] = [
    { vyraz: zapis([A2, c(s * B2.k.c, B2.e)]), zprava: plus ? CH_BEZ_2AB : 'Druhá mocnina rozdílu není rozdíl druhých mocnin: (a − b)² = a² − 2ab + b².' },
    { vyraz: zapis([A2, B2]), zprava: CH_BEZ_2AB },
    { vyraz: zapis([A2, c(s * AB.k.c, AB.e), B2]), zprava: CH_AB },
    { vyraz: zapis([A2, c(2 * s * AB.k.c, AB.e), c(-B2.k.c, B2.e)]), zprava: CH_ZNAMENKO_B2 },
  ];
  if (A.k.c > 1) chyby.push({ vyraz: zapis([c(A.k.c, krat(A, A).e), c(2 * s * AB.k.c, AB.e), B2]), zprava: CH_KOEF });
  if (!jeCisloC(B) && B.k.c > 1) chyby.push({ vyraz: zapis([A2, c(2 * s * AB.k.c, AB.e), c(B.k.c, B2.e)]), zprava: CH_KOEF });
  const obr = !prohod && A.k.c === 1 && Object.keys(A.e)[0] === 'x' && jeCisloC(B) && B.k.c <= 3;
  return vzorecPriklad(id, u, z, {
    pokyn: obr ? 'Uprav podle vzorce. Čtverec z dlaždic ukazuje všechny členy.' : 'Uprav podle vzorce.',
    dlazdice: obr ? { typ: 'obdelnik', radek: { x: 1, c: s * B.k.c }, sloupec: { x: 1, c: s * B.k.c }, popisky: true } : undefined,
    chyby,
    napoveda: NAP_CTVEREC,
  });
}
const jeCisloC = (x: Clen) => !Object.keys(x.e).length;

/** Součin součtu a rozdílu: (x + 5)(x − 5), (5 + z)(z − 5), (3m + 4n)(3m − 4n). */
function soucinSR(r0: Rng, id: string, u: Uroven): Priklad {
  const { A, B } = clenyAB(r0);
  const mB = c(-B.k.c, B.e);
  const P = r0.dalsi() < 0.2 && jeCisloC(B) ? [B, A] : [A, B];
  const Q = [A, mB];
  const z = r0.dalsi() < 0.5 ? `(${zapis(P)})(${zapis(Q)})` : `(${zapis(Q)})(${zapis(P)})`;
  const A2 = krat(A, A);
  const B2 = krat(B, B);
  const AB = krat(A, B);
  const chyby: ChybaOdpovedi[] = [
    { vyraz: zapis([A2, B2]), zprava: CH_SR },
    { vyraz: zapis([A2, c(-2 * AB.k.c, AB.e), c(-B2.k.c, B2.e)]), zprava: CH_SR },
    { vyraz: zapis([A2, c(-2 * AB.k.c, AB.e), B2]), zprava: 'To je (a − b)². Tady se násobí součet a rozdíl: (a + b)(a − b) = a² − b².' },
  ];
  if (A.k.c > 1) chyby.push({ vyraz: zapis([c(A.k.c, A2.e), c(-B2.k.c, B2.e)]), zprava: CH_KOEF });
  return vzorecPriklad(id, u, z, { pokyn: 'Vynásob podle vzorce.', chyby, napoveda: NAP_SR });
}

/** Rozklad rozdílu druhých mocnin: x² − 25, 1 − z², 4a² − 25b² (s dlaždicemi u malých čísel). */
function rozdil(r0: Rng, id: string, u: Uroven): Priklad {
  const { A, B } = clenyAB(r0, 3);
  const A2 = krat(A, A);
  const B2 = krat(B, B);
  const prohod = jeCisloC(B) && r0.dalsi() < 0.2;
  const z = zapis(prohod ? [B2, c(-A2.k.c, A2.e)] : [A2, c(-B2.k.c, B2.e)]);
  const P = prohod ? [B, A] : [A, B];
  const sumA = zapis(P);
  const difA = zapis([P[0], c(-P[1].k.c, P[1].e)]);
  const obr = !prohod && A.k.c === 1 && Object.keys(A.e)[0] === 'x' && jeCisloC(B) && B.k.c <= 3 && r0.dalsi() < 0.6;
  const b = B.k.c;
  return rozkladPriklad(id, u, z, true, {
    dlazdice: obr ? { typ: 'obdelnik', radek: { x: 1, c: b }, sloupec: { x: 1, c: -b }, skryj: 'obe', popisky: true } : undefined,
    uvod: obr
      ? [{ popis: `Z dlaždic ${'$'}x^2${'$'} a ${'$'}${-b * b}${'$'} obdélník nesložíš. Přidej ${b} ${b === 1 ? 'nulový pár' : b < 5 ? 'nulové páry' : 'nulových párů'} obdélníků (kladný a záporný dají dohromady nulu). Pak obdélník vyjde: má strany ${'$'}x + ${b}${'$'} a ${'$'}x - ${b}${'$'}.` }]
      : undefined,
    chyby: [
      { vyraz: `(${difA})^2`, zprava: CH_ROZDIL_NA_CTVEREC },
      { vyraz: `(${sumA})^2`, zprava: CH_ROZDIL_NA_CTVEREC },
      { vyraz: `(${difA})(${difA})`, zprava: CH_ROZDIL_NA_CTVEREC },
    ],
    napoveda: obr ? `${NAP_ROZDIL} Na obrázku přečti strany obdélníku.` : NAP_ROZDIL,
  });
}

/** Rozklad trojčlenu podle vzorce: x² + 10x + 25, 64 − 16y + y², 4x² + 4x + 1. */
function ctverec(r0: Rng, id: string, u: Uroven): Priklad {
  const { A, B } = clenyAB(r0, 3);
  const plus = r0.dalsi() < 0.5;
  const s = plus ? 1 : -1;
  const A2 = krat(A, A);
  const B2 = krat(B, B);
  const AB2 = c(2 * s * A.k.c * B.k.c, krat(A, B).e);
  const prohod = jeCisloC(B) && r0.dalsi() < 0.2;
  const z = zapis(prohod ? [B2, AB2, A2] : [A2, AB2, B2]);
  const P = prohod ? [B, c(s * A.k.c, A.e)] : [A, c(s * B.k.c, B.e)];
  const opak = [P[0], c(-P[1].k.c, P[1].e)];
  const obr = !prohod && A.k.c === 1 && Object.keys(A.e)[0] === 'x' && jeCisloC(B) && B.k.c <= 3 && r0.dalsi() < 0.5;
  return rozkladPriklad(id, u, z, true, {
    dlazdice: obr ? { typ: 'obdelnik', radek: { x: 1, c: s * B.k.c }, sloupec: { x: 1, c: s * B.k.c }, skryj: 'obe', popisky: true } : undefined,
    pokyn: obr ? 'Dlaždice tvoří čtverec. Rozlož mnohočlen na součin.' : undefined,
    chyby: [
      { vyraz: `(${zapis(opak)})^2`, zprava: CH_ZNAMENKO_TROJCLEN },
      { vyraz: `(${zapis(P)})(${zapis(opak)})`, zprava: 'Součin součtu a rozdílu dá a² − b², bez prostředního členu. Tady je prostřední člen 2ab, a tak je to (a ± b)².' },
    ],
    napoveda: NAP_TROJCLEN,
  });
}

/** Vzorce při počítání zpaměti: 12² = (10 + 2)², 99², 51 · 49, 47² − 43². */
function zpametiVzorec(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 2);
  let z: string;
  let nap: string;
  if (druh === 0) {
    const kul = r0.vyber([20, 30, 40, 50, 60, 70, 80, 90, 100]);
    const d = r0.vyber([1, 2, 3, -1, -2, -3]);
    z = `${kul + d}^2`;
    nap = 'Zapiš číslo jako součet nebo rozdíl kulatého čísla a malého čísla, třeba 12 = 10 + 2, a použij vzorec (a ± b)² = a² ± 2ab + b².';
  } else if (druh === 1) {
    const s = r0.vyber([20, 30, 40, 50, 60, 70, 80, 100]);
    const d = r0.cislo(1, 3);
    z = `${s + d} * ${s - d}`;
    nap = 'Obě čísla jsou stejně daleko od kulatého čísla mezi nimi. Použij vzorec (a + b)(a − b) = a² − b².';
  } else {
    const a = r0.cislo(21, 99);
    const b = a - r0.vyber([1, 2, 3, 4, 5, 10]);
    z = `${a}^2 - ${b}^2`;
    nap = 'Rozdíl druhých mocnin rozlož podle vzorce a² − b² = (a + b)(a − b). Součet a rozdíl čísel se počítají snadno.';
  }
  const r = zpametiPostup(z);
  return priklad(id, u, { pokyn: 'Spočítej zpaměti pomocí vzorce.', zadaniTex: r.zadaniTex, odpoved: { typ: 'cislo', hodnota: r.hodnota }, reseni: [{ reseni: r }], napoveda: nap });
}

// ---------------------------------------------------------------------------
// Úroveň 3

/** Náhodná závorka (dvojčlen) bez společného činitele: m + n, s − 1, 2y − 3, x + 4. */
function zavorka(r0: Rng): Clen[] {
  for (;;) {
    const [v, w] = r0.vyber([
      ['m', 'n'],
      ['a', 'b'],
      ['x', 'y'],
      ['s', 't'],
    ]);
    const p = c(r0.vyber([1, 1, 2, 3]), { [v]: 1 });
    const q = r0.dalsi() < 0.5 ? c(nenula(r0, -6, 6)) : c(r0.vyber([1, 2, -1, -3]), { [w]: 1 });
    if (nsd(p.k.c, q.k.c) !== 1) continue;
    return [p, q];
  }
}

/** Vytknutí společné závorky (ZŠ Jihlava, Konrádová, Vyhlídalová). */
function vytkniZavorku(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const B = zavorka(r0);
    const Bv = new Set(B.flatMap((x) => Object.keys(x.e)));
    const volne = ['x', 'y', 'p', 'q', 'r', 'c', 'd', 'k'].filter((p) => !Bv.has(p));
    const druh = r0.cislo(0, 3);
    const Bt = zapis(B);
    const opB = zapis(B.map((x) => c(-x.k.c, x.e)));
    let z: string;
    let chyby: ChybaOdpovedi[] = [];
    const k1 = c(r0.vyber([1, 1, 2, 3]), { [volne[r0.cislo(0, 2)]]: 1 });
    const k2 = c(r0.vyber([1, 2, 3, 5]) * r0.vyber([1, -1]), r0.dalsi() < 0.6 ? { [volne[r0.cislo(3, 5)]]: 1 } : {});
    if (klicStejny(k1, k2)) continue;
    const t1 = texClen(k1) === '1' ? '' : texClen(k1);
    const t2 = texClen(c(Math.abs(k2.k.c), k2.e));
    const t2s = t2 === '1' ? '' : t2;
    if (druh === 0) {
      z = `${t1}(${Bt}) ${k2.k.c < 0 ? '-' : '+'} ${t2s}(${Bt})`;
    } else if (druh === 1) {
      // činitel za závorkou: (a + b)c + 2c(a + b)
      const pv = volne[r0.cislo(0, 2)];
      z = `(${Bt})${pv} ${k2.k.c < 0 ? '-' : '+'} ${t2s}(${Bt})`;
    } else if (druh === 2) {
      // volné členy: a − y + x(a − y)
      if (!t2s) continue;
      z = `${Bt} ${k2.k.c < 0 ? '-' : '+'} ${t2s}(${Bt})`;
    } else {
      // opačná závorka: b(2y − 3) − 5(3 − 2y)
      z = `${t1}(${Bt}) ${k2.k.c < 0 ? '-' : '+'} ${t2s}(${opB})`;
      const spatne = `(${Bt})(${zapis([k1, k2])})`;
      chyby = [{ vyraz: spatne, zprava: 'Závorky jsou opačné, ne stejné: (3 − 2y) = −(2y − 3). Než vytkneš, přesuň minus z opačné závorky před člen.' }];
    }
    let r: ReseniR;
    try {
      r = rozlozPostup(z, { vzorce: false, postupne: false });
    } catch {
      continue;
    }
    if (r.nelze || !/^\(/.test(r.vysTex) || (r.vysTex.match(/\(/g) ?? []).length !== 2) continue;
    return rozkladPriklad(id, u, z, false, {
      pokyn: 'Vytkni společnou závorku.',
      chyby,
      napoveda: 'Všechny členy obsahují stejnou závorku. Vytkni ji před závorku a do druhé závorky napiš, čím je násobená v jednotlivých členech. Opačnou závorku nejdřív přepiš: 3 − 2y = −(2y − 3). Samotná závorka je 1 · (závorka).',
    });
  }
}
const klicStejny = (a: Clen, b: Clen) => JSON.stringify(a.e) === JSON.stringify(b.e);

/** Postupné vytýkání čtyřčlenu (ZŠ Jihlava: ax + ay + 3x + 3y; Vyhlídalová: rs − 6r + 24 − 4s). */
function postupneVytykani(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [v, w, p] = r0.vyber([
      ['x', 'y', 'a'],
      ['s', 't', 'r'],
      ['b', 'c', 'a'],
      ['m', 'n', 'k'],
    ]);
    const B = [c(1, { [v]: 1 }), r0.dalsi() < 0.5 ? c(nenula(r0, -6, 6)) : c(r0.vyber([1, 2, 3, -1, -2]), { [w]: 1 })];
    const C = [c(1, { [p]: 1 }), c(nenula(r0, -7, 7))];
    const cl = [krat(C[0], B[0]), krat(C[0], B[1]), krat(C[1], B[0]), krat(C[1], B[1])];
    const poradi = r0.vyber([
      [0, 1, 2, 3],
      [0, 1, 2, 3],
      [0, 2, 1, 3],
      [0, 1, 3, 2],
    ]);
    const z = zapis(poradi.map((i) => cl[i]));
    if (normuj(cl).length !== 4) continue;
    const r = rozlozPostup(z, { vzorce: false });
    if (r.nelze || (r.vysTex.match(/\(/g) ?? []).length !== 2 || !r.vysTex.startsWith('(')) continue;
    if (!rovnaMn(mn(r.vysText), kratMn(normuj(B), normuj(C)))) continue;
    return rozkladPriklad(id, u, z, true, {
      pokyn: 'Rozlož na součin postupným vytýkáním.',
      napoveda: 'Rozděl členy do dvou dvojic, které mají něco společného. Z každé dvojice vytkni, aby v obou závorkách zůstalo totéž (někdy i se znaménkem minus). Pak vytkni společnou závorku.',
    });
  }
}

/** Rozklad podle vzorců s koeficienty (Vyhlídalová, ZŠ Jihlava): 9m² − 16n², 4x² + 12x + 9, 25z² − 30yz + 9y². */
function vzorce3(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [v, w] = r0.vyber([
      ['x', 'y'],
      ['a', 'b'],
      ['m', 'n'],
      ['p', 'q'],
    ]);
    const kA = r0.cislo(2, 6);
    // a = 4m² by vedlo na další rozklad (4m² − 1 = (2m + 1)(2m − 1)), druhá mocnina jen u kA, které není čtverec
    const A = c(kA, { [v]: kA === 4 ? 1 : r0.vyber([1, 1, 1, 2]) });
    const B = r0.dalsi() < 0.5 ? c(r0.cislo(1, 9)) : c(r0.cislo(1, 5), { [w]: 1 });
    if (nsd(A.k.c, B.k.c) !== 1) continue;
    const A2 = krat(A, A);
    const B2 = krat(B, B);
    const druh = r0.cislo(0, 2);
    let z: string;
    let chyby: ChybaOdpovedi[];
    if (druh === 0) {
      z = zapis([A2, c(-B2.k.c, B2.e)]);
      chyby = [{ vyraz: `(${zapis([A, c(-B.k.c, B.e)])})^2`, zprava: CH_ROZDIL_NA_CTVEREC }];
    } else {
      const s = druh === 1 ? 1 : -1;
      const AB2 = c(2 * s * A.k.c * B.k.c, krat(A, B).e);
      z = r0.dalsi() < 0.25 ? zapis([B2, AB2, A2]) : zapis([A2, AB2, B2]);
      chyby = [
        { vyraz: `(${zapis([A, c(-s * B.k.c, B.e)])})^2`, zprava: CH_ZNAMENKO_TROJCLEN },
        { vyraz: `(${zapis([c(A2.k.c, A.e), c(s * B.k.c, B.e)])})^2`, zprava: 'Člen a je ten, jehož druhá mocnina je první člen: (3x)² = 9x², a tak a = 3x, ne 9x.' },
      ];
    }
    return rozkladPriklad(id, u, z, true, { chyby, napoveda: `${NAP_ROZDIL} ${NAP_TROJCLEN}` });
  }
}

/** Nejdřív vytknout, pak vzorec: 2x² − 18, 3x² + 12x + 12, x³ − 4x, −a² + 6a − 9. */
function kombinace(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const v = r0.vyber(['x', 'a', 'y', 'm']);
    const druh = r0.cislo(0, 3);
    const b = r0.cislo(1, 6);
    let D: Clen;
    let vnitrek: Clen[];
    if (druh === 0) {
      D = c(r0.cislo(2, 7));
      vnitrek = [c(1, { [v]: 2 }), c(-b * b)];
    } else if (druh === 1) {
      D = c(r0.cislo(2, 5));
      const s = r0.vyber([1, -1]);
      vnitrek = [c(1, { [v]: 2 }), c(2 * s * b, { [v]: 1 }), c(b * b)];
    } else if (druh === 2) {
      D = c(r0.vyber([1, 2, 3]), { [v]: 1 });
      vnitrek = [c(1, { [v]: 2 }), c(-b * b)];
    } else {
      D = c(-1);
      vnitrek = [c(1, { [v]: 2 }), c(-2 * b, { [v]: 1 }), c(b * b)];
    }
    const cl = vnitrek.map((x) => krat(D, x));
    const z = zapis(cl);
    const r = rozlozPostup(z);
    if (r.nelze) continue;
    const dt = texClen(D) === '1' ? '' : texClen(D) === '-1' ? '-' : texClen(D);
    const chyby: ChybaOdpovedi[] =
      druh === 1 || druh === 3
        ? [{ vyraz: `${dt}(${v} ${vnitrek[1].k.c < 0 ? '+' : '-'} ${b})^2`, zprava: CH_ZNAMENKO_TROJCLEN }]
        : [{ vyraz: `${dt}(${v} - ${b})^2`, zprava: CH_ROZDIL_NA_CTVEREC }];
    if (druh === 3) chyby.push({ vyraz: `(${v} - ${b})^2`, zprava: 'Druhé mocniny jsou záporné, a tak nejdřív vytkni −1. Před závorkou pak zůstane minus.' });
    return rozkladPriklad(id, u, z, true, {
      chyby,
      napoveda: 'Nejdřív vytkni, co mají všechny členy společné (i minus, když jsou druhé mocniny záporné). Pak zkus závorku rozložit podle vzorce a² − b² nebo (a ± b)².',
    });
  }
}

/** Jde to rozložit podle vzorce? (Vyhlídalová: 64c² − 8c + 1, 25 + z² nelze; ZŠ Jihlava: 9x² + 6x + 4 nejde). */
function lze(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const v = r0.vyber(['x', 'a', 'y', 'c']);
    const A = c(r0.vyber([1, 1, 2, 3, 4]), { [v]: 1 });
    const B = c(r0.cislo(1, 7));
    if (nsd(A.k.c, B.k.c) !== 1) continue;
    const A2 = krat(A, A);
    const B2 = krat(B, B);
    const AB = krat(A, B);
    const s = r0.vyber([1, -1]);
    const druh = r0.cislo(0, 5);
    let cl: Clen[];
    if (druh === 0) cl = [A2, c(2 * s * AB.k.c, AB.e), B2];
    else if (druh === 1) cl = [A2, c(-B2.k.c)];
    else if (druh === 2) cl = [A2, c(s * AB.k.c, AB.e), B2];
    else if (druh === 3) cl = [A2, B2];
    else if (druh === 4) {
      const n = r0.vyber([2, 3, 5, 6, 7, 8, 10, 12, 18, 20]);
      cl = [A2, c(-n)];
    } else cl = [A2, c(4 * s * AB.k.c, AB.e), B2];
    const z = zapis(cl);
    const r = rozlozPostup(z);
    const ano = !r.nelze;
    if (ano !== (druh <= 1)) continue;
    const reseni: ReseniR = { ...r, zaverTex: ano ? `\\text{Ano: } ${r.zadaniTex} = ${r.vysTex}` : `\\text{Ne, } ${r.zadaniTex}\\ \\text{podle vzorce rozložit nejde}` };
    return priklad(id, u, {
      pokyn: 'Dá se mnohočlen rozložit na součin podle vzorce $(a \\pm b)^2$ nebo $a^2 - b^2$?',
      zadaniTex: r.zadaniTex,
      zobrazeniTex: r.zadaniTex,
      odpoved: { typ: 'anoNe', ano },
      reseni: [{ reseni }],
      napoveda: 'Rozdíl druhých mocnin a² − b² rozložit jde, součet a² + b² ne. U trojčlenu najdi dva členy, které jsou druhé mocniny, a zkontroluj, jestli je prostřední člen přesně 2ab.',
    });
  }
}

interface Slovni {
  text: string;
  vyraz: string;
  sestaveni: string;
  /** odpověď na otázku úlohy z výsledku (matematika mezi $…$) */
  zaver: (vys: string) => string;
  odpoved: 'soucin' | 'mnohoclen';
  vzorce: boolean;
}

const SLOVNI: ((r0: Rng) => Slovni)[] = [
  (r0) => {
    const n = r0.vyber([3, 5]);
    const cleny = Array.from({ length: n }, (_, i) => (i === 0 ? 'n' : `(n + ${i})`));
    return {
      text: `${n === 3 ? 'Tři po sobě jdoucí celá čísla jsou' : 'Pět po sobě jdoucích celých čísel je'} ${cleny.map((x) => `$${x.replace(/[()]/g, '')}$`).join(', ')}. Zapiš jejich součet a uprav ho na součin. Proč je součet vždycky dělitelný ${n}?`,
      vyraz: cleny.join(' + '),
      sestaveni: 'Součet zapiš s čísly v závorkách:',
      zaver: (v) => `Součet je $${v}$, tedy ${n}krát celé číslo. Proto je vždycky dělitelný ${n}, ať začneš jakýmkoli číslem $n$.`,
      odpoved: 'soucin',
      vzorce: false,
    };
  },
  (r0) => {
    const p = r0.cislo(2, 6);
    return {
      text: `Čtvercová zahrada má stranu $x$ metrů. Každou stranu prodloužíme o ${p} m. O kolik čtverečních metrů se zvětší obsah? Zapiš výsledek jako součin.`,
      vyraz: `(x + ${p})^2 - x^2`,
      sestaveni: `Nový čtverec má stranu $x + ${p}$ a obsah $(x + ${p})^2$. Od něj odečti původní obsah $x^2$:`,
      zaver: (v) => `Obsah se zvětší o $${v}$ m².`,
      odpoved: 'soucin',
      vzorce: true,
    };
  },
  (r0) => {
    const b = r0.cislo(2, 9);
    return {
      text: `Obdélník má obsah $(x^2 - ${b * b})$ cm². Jeho strany jsou dvojčleny s proměnnou $x$ a celými čísly. Zapiš obsah jako součin stran.`,
      vyraz: `x^2 - ${b * b}`,
      sestaveni: 'Obsah je součin stran, a tak mnohočlen rozlož na součin:',
      zaver: (v) => `Obsah je $${v}$ cm², strany jsou $x + ${b}$ a $x - ${b}$ centimetrů.`,
      odpoved: 'soucin',
      vzorce: true,
    };
  },
  (r0) => {
    const b = r0.cislo(2, 8);
    return {
      text: `Čtvercový pozemek má obsah $(x^2 + ${2 * b}x + ${b * b})$ m². Jak dlouhá je jeho strana? Zapiš obsah jako druhou mocninu dvojčlenu.`,
      vyraz: `x^2 + ${2 * b}x + ${b * b}`,
      sestaveni: 'Obsah čtverce je strana na druhou. Mnohočlen zapiš jako druhou mocninu dvojčlenu:',
      zaver: (v) => `Obsah je $${v}$ m², strana pozemku je $x + ${b}$ metrů.`,
      odpoved: 'soucin',
      vzorce: true,
    };
  },
  (r0) => {
    const d = r0.vyber([1, 2, 3]);
    return {
      text: `Vezmi celé číslo $n$ a čísla o ${d} menší a o ${d} větší. Zapiš jejich součin upraveným mnohočlenem. O kolik se liší od druhé mocniny čísla $n$?`,
      vyraz: `(n - ${d})(n + ${d})`,
      sestaveni: `Čísla jsou $n - ${d}$ a $n + ${d}$. Jejich součin:`,
      zaver: (v) => `Součin je $${v}$, tedy vždycky o ${d * d} menší než druhá mocnina čísla $n$.`,
      odpoved: 'mnohoclen',
      vzorce: true,
    };
  },
  (r0) => {
    const k = r0.cislo(2, 6);
    return {
      text: `Obdélník má strany $${k}a$ cm a $b$ cm, druhý obdélník má strany $${k}a$ cm a $c$ cm. Postavíme je vedle sebe tak, že se dotýkají stranou $${k}a$. Zapiš obsah celého útvaru jako součet a pak jako součin.`,
      vyraz: `${k}ab + ${k}ac`,
      sestaveni: `Obsahy obdélníků jsou $${k}ab$ a $${k}ac$. Celý obsah je jejich součet:`,
      zaver: (v) => `Obsah je $${v}$ cm². Součin odpovídá velkému obdélníku se stranami $${k}a$ a $b + c$.`,
      odpoved: 'soucin',
      vzorce: false,
    };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SLOVNI)(r0);
  const uvod = [{ popis: s.sestaveni, latex: texV(prectiMn(s.vyraz)) }];
  const p =
    s.odpoved === 'mnohoclen'
      ? vzorecPriklad(id, u, s.vyraz, { slovni: s.text, uvod, napoveda: NAP_SR })
      : rozkladPriklad(id, u, s.vyraz, s.vzorce, {
          slovni: s.text,
          uvod,
          napoveda: 'Nejdřív zapiš výraz podle zadání a uprav ho. Pak vytkni, co mají všechny členy společné, nebo použij vzorec.',
        });
  const r = p.reseni[0].reseni;
  const vys = p.odpoved.typ === 'soucin' || p.odpoved.typ === 'mnohoclen' ? p.odpoved.tex : '';
  // odpověď na otázku úlohy místo zkoušky na konci
  r.kroky = [...r.kroky.filter((k) => !k.popis.startsWith('Zkouška')), { popis: s.zaver(vys) }];
  return p;
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'cislo' | 'promenna' | 'dlazdice' | 'dopln' | 'zpameti' | 'ctverecDlazdice' | 'jednoclen' | 'umocni' | 'soucinSR' | 'rozdil' | 'ctverec' | 'zpametiVzorec' | 'zavorka' | 'postupne' | 'vzorce' | 'kombinace' | 'lze' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { cislo, promenna, dlazdice, dopln, zpameti, ctverecDlazdice },
  2: { jednoclen, umocni, soucinSR, rozdil, ctverec, zpametiVzorec },
  3: { zavorka: vytkniZavorku, postupne: postupneVytykani, vzorce: vzorce3, kombinace, lze, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['cislo', 0.26], ['promenna', 0.2], ['dlazdice', 0.17], ['dopln', 0.15], ['zpameti', 0.11], ['ctverecDlazdice', 0.11]],
  2: [['jednoclen', 0.26], ['umocni', 0.18], ['soucinSR', 0.13], ['rozdil', 0.16], ['ctverec', 0.16], ['zpametiVzorec', 0.11]],
  3: [['zavorka', 0.18], ['postupne', 0.14], ['vzorce', 0.17], ['kombinace', 0.19], ['lze', 0.12], ['slovni', 0.2]],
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
  return TYPY[uroven][typ]!(r0, `rz${uroven}-${typ}-${seed}`, uroven);
}

