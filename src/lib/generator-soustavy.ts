// Generátor příkladů k tématu 2.55: soustavy dvou lineárních rovnic (dosazovací, sčítací a grafická
// metoda). Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-018 „Řeší reálné problémy
// pomocí rovnic a nerovnic.“):
//   Na začátku  „Řeší lineární rovnici a soustavu dvou lineárních rovnic pomocí modelů.“
//   Na cestě    „Řeší lineární rovnici a soustavu dvou lineárních rovnic (úvahou, experimentem,
//               ekvivalentními úpravami).“
//   Splněno     „Řeší úlohy včetně úloh z reálného světa pomocí lineárních rovnic a soustavy lineárních
//               rovnic.“, „Interpretuje rovnice a jejich řešení v rámci daného kontextu.“, „Řeší graficky
//               soustavu dvou lineárních rovnic.“
// Na webu:
//   1 = Na začátku – je dvojice řešením? (dosazení do obou rovnic, VŠB: výběr uspořádané dvojice),
//       řešení přečtené z grafu (průsečík přímek, model), vyjádření neznámé z rovnice (první krok
//       dosazovací metody), soustava, ve které je jedna neznámá už vyjádřená (y = 2x), součet a rozdíl
//       dvou čísel (úvahou)
//   2 = Na cestě   – dosazovací metoda (koeficient 1 nebo −1), sčítací metoda s opačnými koeficienty nebo
//       jedním násobením a s násobením obou rovnic (MU: 4x + 3y = −1 · 2, 5x + 2y = 4 · (−3)), soustava,
//       kterou je potřeba nejdřív upravit na základní tvar (závorky, neznámé na obou stranách), grafické
//       řešení
//   3 = Splněno    – zlomky a desetinná čísla, kolik má soustava řešení (žádné, jedno, nekonečně mnoho),
//       slovní úlohy (vstupné, slepice a králíci, mince, obdélník, nákup, věk, dárek podle úlohy
//       o beranovi z Matematiky v devíti knihách, Kliner 2015), která soustava popisuje úlohu

import { graficka, jeReseniPostup, prectiSoustavu, resSoustavu, texDvojice, texZadani, vyjadriPostup, vyresLin, zakladniTvar, zaverJedno, zkouskaKrok, type MetodaS, type ReseniS, type Soustava } from './soustavy.ts';
import { zl, type Krok } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
const $ = (t: string) => `$${t}$`;

// ---------------------------------------------------------------------------
// Pomocné funkce

const nenula = (r0: Rng, a: number, b: number) => {
  for (;;) {
    const x = r0.cislo(a, b);
    if (x) return x;
  }
};
const nsd = (a: number, b: number): number => (b ? nsd(b, a % b) : Math.abs(a));

/** Člen k·x jako text: „3x“, „- y“, „+ 2y“. */
function cl(k: number, x: string, prvni: boolean): string {
  if (!k) return '';
  const t = `${Math.abs(k) === 1 && x ? '' : Math.abs(k)}${x}`;
  return prvni ? (k < 0 ? `-${t}` : t) : k < 0 ? ` - ${t}` : ` + ${t}`;
}
/** Rovnice ax + by = c jako text. */
function rov(a: number, b: number, c: number, n: [string, string] = ['x', 'y']): string {
  return `${cl(a, n[0], true)}${cl(b, n[1], !a)} = ${c}`;
}
/** Rovnice jako předpis y = kx + q. */
const yTvar = (k: number, q: number, n: [string, string] = ['x', 'y']) => `${n[1]} = ${cl(k, n[0], true) || ''}${k ? cl(q, '', false) : String(q)}`;
const plusMinus = (n: number) => (n < 0 ? ` - ${-n}` : n > 0 ? ` + ${n}` : '');
/** Desetinné číslo s čárkou. */
const des = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',');

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

/** Soustava s daným jediným řešením, jinak null. */
function over(r1: string, r2: string, x0: number, y0: number): Soustava | null {
  let S: Soustava;
  try {
    S = prectiSoustavu(r1, r2);
  } catch {
    return null;
  }
  const L = zakladniTvar(S).lin;
  if (L.some((l) => Math.abs(l.a.c / l.a.j) > 15 || Math.abs(l.b.c / l.b.j) > 15 || Math.abs(l.c.c / l.c.j) > 120)) return null;
  const v = vyresLin(L[0], L[1]);
  if (v.druh !== 'jedno' || v.x!.c !== x0 * v.x!.j || v.y!.c !== y0 * v.y!.j) return null;
  return S;
}

/** Metoda, která se k soustavě hodí: dosazovací, když je někde u neznámé 1 nebo −1, jinak sčítací. */
function vhodnaMetoda(S: Soustava): MetodaS {
  const L = zakladniTvar(S).lin;
  const jedna = L.some((l) => [l.a, l.b].some((k) => Math.abs(k.c) === 1 && k.j === 1));
  return jedna ? 'dosazovaci' : 'scitaci';
}

const odpDvojice = (r: ReseniS, rovnice: [string, string], popisky?: [string, string]): Odpoved => ({
  typ: 'dvojice',
  x: r.x!,
  y: r.y!,
  nez: r.soustava.nez,
  soustava: rovnice,
  popisky,
  tex: r.zaverTex,
});

const POKYN_DVOJICE = 'Řešení napiš jako uspořádanou dvojici, třeba [2; -3], nebo jako x = 2, y = -3.';
const NAP: Record<MetodaS, string> = {
  dosazovaci: 'Dosazovací metoda: z jedné rovnice vyjádři jednu neznámou (nejlépe tu, u které je 1 nebo −1) a výraz dosaď do druhé rovnice. Vyřeš rovnici s jednou neznámou a druhou neznámou dopočítej. Nakonec zkouška do obou původních rovnic.',
  scitaci: 'Sčítací metoda: rovnice vynásob tak, aby u jedné neznámé byla opačná čísla (třeba 6y a −6y). Pak rovnice sečti, neznámá se odečte. Násob vždy celou rovnici, i pravou stranu. Druhou neznámou dopočítej dosazením.',
  srovnavaci: 'Srovnávací metoda: z obou rovnic vyjádři stejnou neznámou a výrazy porovnej.',
  graficka: 'Z každé rovnice vyjádři y. Pro každou přímku spočítej dva body, nakresli obě přímky a najdi průsečík. Jeho souřadnice ověř zkouškou.',
};

/** Úloha „vyřeš soustavu“. */
function resPriklad(id: string, u: Uroven, S: Soustava, rovnice: [string, string], metoda: MetodaS | 'vhodna', pokyn: string, napoveda?: string): Priklad {
  const m = metoda === 'vhodna' ? vhodnaMetoda(S) : metoda;
  const r = resSoustavu(S, m);
  if (r.druh !== 'jedno') throw new Error(`${id}: soustava nemá jedno řešení`);
  const t = texZadani(S);
  return priklad(id, u, {
    pokyn: `${pokyn} ${POKYN_DVOJICE}`,
    zadaniTex: t,
    zobrazeniTex: t,
    odpoved: odpDvojice(r, rovnice),
    reseni: [{ reseni: r }],
    napoveda: napoveda ?? NAP[m],
  });
}

/** Náhodné řešení soustavy. */
const reseni = (r0: Rng, m = 6): [number, number] => [r0.cislo(-m, m), r0.cislo(-m, m)];

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

/** Je dvojice řešením soustavy? */
function jeReseni(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0, 5);
    const a1 = nenula(r0, -4, 4), b1 = nenula(r0, -4, 4), a2 = nenula(r0, -4, 4), b2 = nenula(r0, -4, 4);
    if (a1 * b2 === a2 * b1) continue;
    const r1 = rov(a1, b1, a1 * x0 + b1 * y0);
    const r2 = rov(a2, b2, a2 * x0 + b2 * y0);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    // kandidát: správné řešení, prohozená čísla, bod jen na první nebo jen na druhé přímce
    const druh = r0.vyber([0, 0, 1, 2, 3]);
    let x = x0;
    let y = y0;
    if (druh === 1) {
      if (x0 === y0) continue;
      [x, y] = [y0, x0];
    } else if (druh >= 2) {
      const [a, b] = druh === 2 ? [a1, b1] : [a2, b2];
      const g = nsd(a, b);
      const t = r0.vyber([-1, 1]);
      x = x0 + (b / g) * t;
      y = y0 - (a / g) * t;
      if (Math.abs(x) > 9 || Math.abs(y) > 9) continue;
    }
    const r = jeReseniPostup(S, zl(x), zl(y));
    const t = texZadani(S);
    return priklad(id, u, {
      pokyn: `Je dvojice ${$(texDvojice(zl(x), zl(y)))} řešením soustavy? Dosaď ${$(`x = ${x}`)} a ${$(`y = ${y}`)} do obou rovnic.`,
      zadaniTex: t,
      zobrazeniTex: t,
      odpoved: { typ: 'anoNe', ano: r.plati },
      reseni: [{ reseni: r }],
      napoveda: 'V uspořádané dvojici [x; y] je první číslo x a druhé y. Dosaď je zvlášť do levé a zvlášť do pravé strany obou rovnic. Řešením je dvojice, jen když platí obě rovnice zároveň.',
    });
  }
}

/** Řešení přečtené z grafu: průsečík dvou přímek. */
function zGrafu(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0, 3);
    const k1 = r0.vyber([-3, -2, -1, 1, 2, 3]);
    let k2 = r0.vyber([-2, -1, 0, 1, 2]);
    if (k2 === k1) continue;
    const q1 = y0 - k1 * x0;
    const q2 = y0 - k2 * x0;
    if (Math.abs(q1) > 6 || Math.abs(q2) > 6) continue;
    const r1 = yTvar(k1, q1);
    const r2 = yTvar(k2, q2);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    const g = graficka(S).graf!;
    const graf = { ...g, prusecik: undefined, body: undefined };
    const t = texZadani(S);
    const kroky: Krok[] = [
      { popis: 'Grafem každé rovnice je přímka. Řešení soustavy je dvojice čísel, která splní obě rovnice, a tak je to bod, který leží na obou přímkách zároveň: jejich průsečík.' },
      { popis: `Přímky se protínají v bodě ${$(`P${texDvojice(zl(x0), zl(y0))}`)}: na ose ${$('x')} odečteš ${$(String(x0))}, na ose ${$('y')} ${$(String(y0))}.`, grafSoustavy: g },
      zkouskaKrok(S, zl(x0), zl(y0)),
    ];
    return priklad(id, u, {
      pokyn: `Na obrázku jsou grafy obou rovnic soustavy. Přečti z něj řešení soustavy. ${POKYN_DVOJICE}`,
      zadaniTex: t,
      zobrazeniTex: t,
      grafSoustavy: graf,
      odpoved: odpDvojice({ ...graficka(S), x: zl(x0), y: zl(y0) }, [r1, r2]),
      reseni: [{ reseni: { kroky, zadaniTex: t, zaverTex: zaverJedno(S, zl(x0), zl(y0)) } }],
      napoveda: 'Najdi bod, ve kterém se přímky protínají. Jeho první souřadnice (na vodorovné ose) je x, druhá (na svislé ose) je y. Ověř je dosazením do obou rovnic.',
    });
  }
}

/** Vyjádření neznámé z rovnice se dvěma neznámými. */
function vyjadri(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const kt = r0.vyber([0, 1, 1]);
    const k = r0.vyber([1, 1, -1]);
    const a = nenula(r0, -6, 6);
    const c = r0.cislo(-12, 15);
    const [ax, by] = kt ? [a, k] : [k, a];
    // někdy s neznámou napřed jako y - 2x = 5
    const zapis = kt && r0.dalsi() < 0.3 ? `${cl(by, 'y', true)}${cl(ax, 'x', false)} = ${c}` : rov(ax, by, c);
    const v = kt ? 'y' : 'x';
    let r;
    try {
      r = vyjadriPostup(zapis, v);
    } catch {
      continue;
    }
    // typická chyba: člen převedený bez změny znaménka
    const w = kt ? 'x' : 'y';
    const spatne = `${k * c} ${a * k > 0 ? '+' : '-'} ${Math.abs(a)}${w}`;
    return priklad(id, u, {
      pokyn: `Z rovnice vyjádři neznámou ${$(v)}. Napiš ${$(`${v} = \\ldots`)}`,
      zadaniTex: r.zadaniTex,
      zobrazeniTex: r.zadaniTex,
      odpoved: {
        typ: 'vzorec',
        nezname: v,
        vyraz: r.vyraz,
        tex: r.zaverTex,
        chyby: [{ vyraz: spatne, zprava: `Pozor na znaménko: člen s ${$(w)} převádíš na druhou stranu tak, že ho od obou stran odečteš (nebo k oběma přičteš opačný). Na pravé straně má proto opačné znaménko.` }],
      },
      reseni: [{ reseni: r }],
      napoveda: `Člen s ${w} převeď na pravou stranu (na obou stranách přičti opačný člen). Když u ${v} zůstane −1, vynásob obě strany číslem −1.`,
    });
  }
}

/** Soustava, ve které je jedna neznámá už vyjádřená: y = 2x, x + y = 9. */
function jednoducha(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const x0 = r0.cislo(-5, 8);
    const y0 = r0.cislo(-5, 8);
    let r1: string;
    if (r0.dalsi() < 0.25) r1 = `x = ${x0}`;
    else {
      const k = nenula(r0, -3, 3);
      r1 = yTvar(k, y0 - k * x0);
    }
    const a = nenula(r0, -4, 4);
    const b = nenula(r0, -4, 4);
    const r2 = rov(a, b, a * x0 + b * y0);
    const por = r0.dalsi() < 0.5;
    const S = over(por ? r1 : r2, por ? r2 : r1, x0, y0);
    if (!S) continue;
    return resPriklad(id, u, S, por ? [r1, r2] : [r2, r1], 'dosazovaci', 'Jedna rovnice už říká, čemu se rovná jedna neznámá. Dosaď to do druhé rovnice a soustavu vyřeš.');
  }
}

/** Součet a rozdíl dvou čísel. */
function soucetRozdil(r0: Rng, id: string, u: Uroven): Priklad {
  const y0 = r0.cislo(2, 40);
  const x0 = y0 + r0.cislo(1, 30);
  const s = x0 + y0;
  const d = x0 - y0;
  const r1 = `x + y = ${s}`;
  const r2 = `x - y = ${d}`;
  const S = prectiSoustavu(r1, r2);
  const r = resSoustavu(S, 'scitaci');
  const popisky: [string, string] = ['větší číslo', 'menší číslo'];
  const kroky: Krok[] = [
    { popis: `Větší číslo označ ${$('x')}, menší ${$('y')}. Jejich součet je ${s}, rozdíl ${d}:`, latex: texZadani(S) },
    ...r.kroky,
    { popis: `Úvahou to jde také: kdyby se od součtu odečetl rozdíl, zbudou dvě menší čísla: ${$(`(${s} - ${d}) : 2 = ${y0}`)}. Větší číslo je o ${d} větší: ${$(`${y0} + ${d} = ${x0}`)}.` },
  ];
  return priklad(id, u, {
    slovni: `Součet dvou čísel je ${s} a jejich rozdíl je ${d}. Která jsou to čísla? Napiš dvě čísla oddělená středníkem: nejdřív větší, pak menší.`,
    zadaniTex: texZadani(S),
    odpoved: { typ: 'dvojice', x: zl(x0), y: zl(y0), nez: ['x', 'y'], soustava: [r1, r2], popisky, tex: r.zaverTex },
    reseni: [{ reseni: { ...r, kroky } }],
    napoveda: 'Větší číslo označ x, menší y. Platí x + y = součet a x − y = rozdíl. Rovnice sečti: y se odečte.',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

/** Dosazovací metoda: u některé neznámé je 1 nebo −1. */
function dosazovaci(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0);
    const k = [nenula(r0, -5, 5), nenula(r0, -5, 5), nenula(r0, -5, 5), nenula(r0, -5, 5)];
    k[r0.cislo(0, 3)] = r0.vyber([1, 1, -1]);
    const [a1, b1, a2, b2] = k;
    if (a1 * b2 === a2 * b1) continue;
    const r1 = rov(a1, b1, a1 * x0 + b1 * y0);
    const r2 = rov(a2, b2, a2 * x0 + b2 * y0);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    return resPriklad(id, u, S, [r1, r2], 'dosazovaci', 'Vyřeš soustavu dosazovací metodou.');
  }
}

/** Sčítací metoda: opačná čísla, nebo stačí vynásobit jednu rovnici. */
function scitaci1(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0);
    const a1 = nenula(r0, -5, 5);
    const b1 = nenula(r0, -5, 5);
    let a2 = nenula(r0, -5, 5);
    let b2 = nenula(r0, -5, 5);
    const druh = r0.cislo(0, 2);
    if (druh === 0) b2 = -b1;
    else if (druh === 1) a2 = -a1;
    else b2 = b1 * r0.vyber([-3, -2, 2, 3]);
    if (a1 * b2 === a2 * b1 || Math.abs(b2) > 12) continue;
    const r1 = rov(a1, b1, a1 * x0 + b1 * y0);
    const r2 = rov(a2, b2, a2 * x0 + b2 * y0);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    return resPriklad(id, u, S, [r1, r2], 'scitaci', 'Vyřeš soustavu sčítací metodou.');
  }
}

/** Sčítací metoda: obě rovnice je potřeba vynásobit. */
function scitaci2(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0, 5);
    const [p, q] = r0.vyber([[2, 3], [3, 4], [2, 5], [3, 5], [4, 6], [4, 5]] as const);
    const kt = r0.cislo(0, 1);
    const z = r0.vyber([1, -1]);
    const o1 = r0.vyber([2, 3, 4, 5, -2, -3, -4, -5]);
    const o2 = r0.vyber([2, 3, 4, 5, -2, -3, -4, -5]);
    const [a1, b1, a2, b2] = kt ? [o1, p, o2, z * q] : [p, o1, z * q, o2];
    if (a1 * b2 === a2 * b1) continue;
    const r1 = rov(a1, b1, a1 * x0 + b1 * y0);
    const r2 = rov(a2, b2, a2 * x0 + b2 * y0);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    // obě rovnice se mají násobit (ne jedna jako násobek druhé)
    const r = resSoustavu(S, 'scitaci');
    if (!/první rovnici číslem .* a druhou číslem/.test(r.kroky.map((k) => k.popis).join(' '))) continue;
    return resPriklad(id, u, S, [r1, r2], 'scitaci', 'Vyřeš soustavu sčítací metodou.');
  }
}

/** Rovnice, kterou je potřeba upravit na základní tvar: závorky, neznámé na obou stranách. */
function obleceni(r0: Rng, x0: number, y0: number): string {
  const p = r0.cislo(2, 4);
  const s = nenula(r0, -3, 3);
  const t = nenula(r0, -6, 6);
  const q = nenula(r0, -3, 3);
  switch (r0.cislo(0, 3)) {
    case 0: {
      const K = p * (x0 + s * y0) + t - q * x0;
      return `${p}(x${cl(s, 'y', false)})${plusMinus(t)} = ${cl(q, 'x', true)}${plusMinus(K)}`;
    }
    case 1: {
      const sk = Math.abs(s);
      const K = p * x0 - (sk * y0 + t) - q * y0;
      return `${p}x - (${cl(sk, 'y', true)}${plusMinus(t)}) = ${cl(q, 'y', true)}${plusMinus(K)}`;
    }
    case 2: {
      if (p + q === 0 || p === q) return obleceni(r0, x0, y0);
      const K = p * (x0 - y0) + q * (x0 + y0);
      return `${p}(x - y) ${q < 0 ? '-' : '+'} ${Math.abs(q) === 1 ? '' : Math.abs(q)}(x + y) = ${K}`;
    }
    default: {
      const K = p * (x0 + t) - q * (y0 + s);
      return `${p}(x${plusMinus(t)}) = ${q < 0 ? '-' : ''}${Math.abs(q) === 1 ? '' : Math.abs(q)}(y${plusMinus(s)})${plusMinus(K)}`;
    }
  }
}

function zakladni(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0, 5);
    const r1 = obleceni(r0, x0, y0);
    const a = nenula(r0, -4, 4);
    const b = nenula(r0, -4, 4);
    const r2 = r0.dalsi() < 0.5 ? obleceni(r0, x0, y0) : rov(a, b, a * x0 + b * y0);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    return resPriklad(id, u, S, [r1, r2], 'vhodna', 'Vyřeš soustavu. Nejdřív obě rovnice uprav na základní tvar: neznámé vlevo, čísla vpravo.', 'Nejdřív roznásob závorky (pozor na minus před závorkou) a v každé rovnici převeď členy s neznámými doleva a čísla doprava. Pak soustavu vyřeš dosazovací nebo sčítací metodou a udělej zkoušku do původních rovnic.');
  }
}

/** Grafické řešení. */
function graficky(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const [x0, y0] = reseni(r0, 3);
    const k1 = r0.vyber([-2, -1, 1, 2, 3]);
    const k2 = r0.vyber([-3, -2, -1, 1, 2]);
    if (k1 === k2) continue;
    const q1 = y0 - k1 * x0;
    const q2 = y0 - k2 * x0;
    if (Math.abs(q1) > 6 || Math.abs(q2) > 6) continue;
    // rovnice v základním tvaru: −k·x + y = q, případně vynásobené −1
    const m1 = r0.vyber([1, -1]);
    const m2 = r0.vyber([1, -1]);
    const r1 = rov(-k1 * m1, m1, q1 * m1);
    const r2 = rov(-k2 * m2, m2, q2 * m2);
    const S = over(r1, r2, x0, y0);
    if (!S) continue;
    return resPriklad(id, u, S, [r1, r2], 'graficka', 'Vyřeš soustavu graficky: z obou rovnic vyjádři y, nakresli obě přímky a najdi průsečík.');
  }
}

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

/** Zlomky a desetinná čísla. */
function zlomky(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.cislo(0, 2);
    let r1: string;
    let x0: number;
    let y0: number;
    if (druh === 0) {
      const [p, q] = r0.vyber([[2, 3], [3, 4], [2, 5], [4, 3], [3, 2], [6, 4]] as const);
      x0 = p * r0.cislo(-3, 3);
      y0 = q * r0.cislo(-3, 3);
      r1 = `x/${p} ${r0.dalsi() < 0.5 ? '+' : '-'} y/${q}`;
      const K = r1.includes('+') ? x0 / p + y0 / q : x0 / p - y0 / q;
      r1 = `${r1} = ${K}`;
    } else if (druh === 1) {
      const [p, q] = r0.vyber([[2, 3], [3, 2], [4, 2], [2, 4], [3, 6]] as const);
      [x0, y0] = reseni(r0, 6);
      const t = nenula(r0, -4, 4);
      // (x + t)/p = (y + s)/q: s dopočítat
      const s = ((x0 + t) * q) / p - y0;
      if (!Number.isInteger(s) || !s || Math.abs(s) > 9) continue;
      r1 = `(x${plusMinus(t)})/${p} = (y${plusMinus(s)})/${q}`;
    } else {
      const a = r0.vyber([0.5, 0.2, 1.5, 0.4, 2.5]);
      const b = r0.vyber([0.3, 0.5, 1.2, -0.5, -0.2, 2]);
      [x0, y0] = reseni(r0, 6);
      const K = Math.round((a * x0 + b * y0) * 100) / 100;
      r1 = `${des(a)}x ${b < 0 ? '-' : '+'} ${des(Math.abs(b))}y = ${des(K)}`;
    }
    const a2 = nenula(r0, -4, 4);
    const b2 = nenula(r0, -4, 4);
    const r2 = rov(a2, b2, a2 * x0 + b2 * y0);
    const por = r0.dalsi() < 0.7;
    const S = over(por ? r1 : r2, por ? r2 : r1, x0, y0);
    if (!S) continue;
    return resPriklad(
      id,
      u,
      S,
      por ? [r1, r2] : [r2, r1],
      'vhodna',
      'Vyřeš soustavu.',
      'Rovnici se zlomky vynásob nejmenším společným násobkem jmenovatelů, rovnici s desetinnými čísly číslem 10 nebo 100. Násob každý člen, i pravou stranu. Čitatel s více členy dej do závorky. Pak řeš dosazovací nebo sčítací metodou.',
    );
  }
}

const MOZNOSTI_KOLIK = ['Žádné řešení', 'Právě jedno řešení', 'Nekonečně mnoho řešení'];

/** Kolik má soustava řešení? */
function kolik(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const druh = r0.vyber([0, 0, 1, 2, 2]);
    const a1 = nenula(r0, -4, 4);
    const b1 = nenula(r0, -4, 4);
    if (nsd(a1, b1) !== 1) continue;
    const c1 = r0.cislo(-9, 9);
    const k = r0.vyber([2, 3, -1, -2, -3]);
    let r2: string;
    if (druh === 1) {
      const a2 = nenula(r0, -5, 5);
      const b2 = nenula(r0, -5, 5);
      if (a1 * b2 === a2 * b1) continue;
      r2 = rov(a2, b2, r0.cislo(-12, 12));
    } else {
      const d = druh === 0 ? nenula(r0, -6, 6) : 0;
      // někdy zapsané jako y = …
      if (b1 * k === 1 || (r0.dalsi() < 0.3 && Math.abs(b1) === 1)) {
        // b1 = ±1: y = (c1 − a1 x)/b1 (+ d)
        r2 = yTvar(-a1 * b1, c1 * b1 + d);
      } else r2 = rov(a1 * k, b1 * k, c1 * k + d);
    }
    const r1 = rov(a1, b1, c1);
    let S: Soustava;
    try {
      S = prectiSoustavu(r1, r2);
    } catch {
      continue;
    }
    const r = resSoustavu(S, 'scitaci', { zkouska: false });
    const spravne = r.druh === 'zadne' ? 0 : r.druh === 'jedno' ? 1 : 2;
    if (spravne !== druh) continue;
    const zaverTex = r.druh === 'jedno' ? `\\text{${MOZNOSTI_KOLIK[1]}: } ${r.zaverTex}` : `\\text{${MOZNOSTI_KOLIK[spravne]}}`;
    const t = texZadani(S);
    return priklad(id, u, {
      pokyn: 'Kolik řešení má soustava? Můžeš ji vyřešit, nebo rovnice porovnat.',
      zadaniTex: t,
      zobrazeniTex: t,
      odpoved: { typ: 'volba', moznosti: MOZNOSTI_KOLIK, spravne },
      reseni: [{ reseni: { ...r, zaverTex } }],
      napoveda: 'Zkus sčítací metodu. Když se odečtou obě neznámé a zbude pravdivá rovnost (0 = 0), má soustava nekonečně mnoho řešení. Když zbude nepravdivá (0 = 5), nemá žádné. Graficky: rovnoběžky se neprotnou, splývající přímky mají společné všechny body.',
    });
  }
}

interface Slovni {
  text: string;
  /** co znamenají neznámé */
  oznac: string;
  r: [string, string];
  reseni: [number, number];
  popisky: [string, string];
  odpoved: (x: number, y: number) => string;
  /** pro úlohu „která soustava“: dvě chybné soustavy a proč */
  chybne: [string, string][];
  proc: string;
}

const SLOVNI: ((r0: Rng) => Slovni | null)[] = [
  // vstupné
  (r0) => {
    const a = r0.vyber([80, 100, 120, 150]);
    const b = r0.vyber([40, 50, 60]);
    const x = r0.cislo(10, 60);
    const y = r0.cislo(10, 80);
    return {
      text: `Na školní představení se prodalo ${x + y} vstupenek: pro dospělé po ${a} Kč a pro děti po ${b} Kč. Vybralo se ${a * x + b * y} Kč. Kolik se prodalo vstupenek pro dospělé a kolik pro děti?`,
      oznac: `Počet vstupenek pro dospělé označ $x$, pro děti $y$. Vstupenek je dohromady ${x + y}: to je první rovnice. Za dospělé se vybralo $${a}x$ Kč, za děti $${b}y$ Kč, dohromady ${a * x + b * y} Kč: to je druhá rovnice.`,
      r: [`x + y = ${x + y}`, `${a}x + ${b}y = ${a * x + b * y}`],
      reseni: [x, y],
      popisky: ['počet vstupenek pro dospělé', 'počet vstupenek pro děti'],
      odpoved: (p, q) => `Prodalo se ${p} vstupenek pro dospělé a ${q} pro děti. Ověř v textu: ${$(`${p} + ${q} = ${p + q}`)} vstupenek a ${$(`${a} \\cdot ${p} + ${b} \\cdot ${q} = ${a * p + b * q}`)} Kč.`,
      chybne: [
        [`x + y = ${x + y}`, `${b}x + ${a}y = ${a * x + b * y}`],
        [`x + y = ${a * x + b * y}`, `${a}x + ${b}y = ${x + y}`],
      ],
      proc: `Jedna rovnice počítá vstupenky, druhá korunky. Za ${$('x')} vstupenek pro dospělé se zaplatí ${$(`${a}x`)} Kč, za děti ${$(`${b}y`)} Kč.`,
    };
  },
  // slepice a králíci
  (r0) => {
    const x = r0.cislo(3, 30);
    const y = r0.cislo(3, 30);
    return {
      text: `Na dvoře jsou slepice a králíci. Dohromady mají ${x + y} hlav a ${2 * x + 4 * y} nohou. Kolik je na dvoře slepic a kolik králíků?`,
      oznac: `Počet slepic označ $x$, počet králíků $y$. Každé zvíře má jednu hlavu, a tak je hlav $x + y$. Slepice má dvě nohy a králík čtyři, a tak je nohou $2x + 4y$.`,
      r: [`x + y = ${x + y}`, `2x + 4y = ${2 * x + 4 * y}`],
      reseni: [x, y],
      popisky: ['počet slepic', 'počet králíků'],
      odpoved: (p, q) => `Na dvoře je ${p} slepic a ${q} králíků. Ověř v textu: ${$(`${p} + ${q} = ${p + q}`)} hlav a ${$(`2 \\cdot ${p} + 4 \\cdot ${q} = ${2 * p + 4 * q}`)} nohou.`,
      chybne: [
        [`x + y = ${x + y}`, `4x + 2y = ${2 * x + 4 * y}`],
        [`2x + 4y = ${x + y}`, `x + y = ${2 * x + 4 * y}`],
      ],
      proc: 'Hlavy: každé zvíře jednu, tedy $x + y$. Nohy: slepice dvě, králík čtyři, tedy $2x + 4y$.',
    };
  },
  // mince
  (r0) => {
    const x = r0.cislo(3, 25);
    const y = r0.cislo(3, 25);
    return {
      text: `V pokladničce jsou jen dvacetikoruny a padesátikoruny, celkem ${x + y} mincí v hodnotě ${20 * x + 50 * y} Kč. Kolik je v ní dvacetikorun a kolik padesátikorun?`,
      oznac: `Počet dvacetikorun označ $x$, padesátikorun $y$. Mincí je $x + y$, jejich hodnota je $20x + 50y$ Kč.`,
      r: [`x + y = ${x + y}`, `20x + 50y = ${20 * x + 50 * y}`],
      reseni: [x, y],
      popisky: ['počet dvacetikorun', 'počet padesátikorun'],
      odpoved: (p, q) => `V pokladničce je ${p} dvacetikorun a ${q} padesátikorun. Ověř: ${$(`${p} + ${q} = ${p + q}`)} mincí a ${$(`20 \\cdot ${p} + 50 \\cdot ${q} = ${20 * p + 50 * q}`)} Kč.`,
      chybne: [
        [`x + y = ${x + y}`, `50x + 20y = ${20 * x + 50 * y}`],
        [`x + y = ${20 * x + 50 * y}`, `20x + 50y = ${x + y}`],
      ],
      proc: 'Jedna rovnice počítá mince, druhá korunky: $x$ dvacetikorun má hodnotu $20x$ Kč.',
    };
  },
  // obdélník
  (r0) => {
    const y = r0.cislo(2, 20);
    const d = r0.cislo(1, 15);
    const x = y + d;
    return {
      text: `Obdélník má obvod ${2 * (x + y)} cm. Jedna jeho strana je o ${d} cm delší než druhá. Jak dlouhé jsou strany obdélníku?`,
      oznac: `Delší stranu označ $x$, kratší $y$ (v cm). Obvod je $2x + 2y$, rozdíl stran $x - y$.`,
      r: [`2x + 2y = ${2 * (x + y)}`, `x - y = ${d}`],
      reseni: [x, y],
      popisky: ['delší strana v cm', 'kratší strana v cm'],
      odpoved: (p, q) => `Strany jsou ${p} cm a ${q} cm. Ověř: obvod ${$(`2 \\cdot ${p} + 2 \\cdot ${q} = ${2 * (p + q)}`)} cm a ${$(`${p} - ${q} = ${d}`)} cm.`,
      chybne: [
        [`x + y = ${2 * (x + y)}`, `x - y = ${d}`],
        [`2x + 2y = ${2 * (x + y)}`, `x + y = ${d}`],
      ],
      proc: 'Obvod obdélníku je součet všech čtyř stran: $2x + 2y$. „O … delší“ je rozdíl stran.',
    };
  },
  // nákup
  (r0) => {
    const x = r0.cislo(3, 9);
    const y = r0.cislo(5, 15);
    if (x === y) return null;
    const [p, q, s, t] = r0.vyber([[3, 2, 1, 4], [2, 3, 4, 1], [5, 1, 2, 3], [4, 2, 1, 3]] as const);
    return {
      text: `${p} rohlíky a ${q} ${q === 1 ? 'houska stojí' : q < 5 ? 'housky stojí' : 'housek stojí'} ${p * x + q * y} Kč. ${s === 1 ? '1 rohlík' : `${s} rohlíky`} a ${t} ${t === 1 ? 'houska stojí' : 'housky stojí'} ${s * x + t * y} Kč. Kolik stojí jeden rohlík a kolik jedna houska?`.replace(/^5 rohlíky/, '5 rohlíků'),
      oznac: `Cenu rohlíku v Kč označ $x$, cenu housky $y$. Každý nákup dá jednu rovnici: počet rohlíků krát $x$ plus počet housek krát $y$.`,
      r: [`${cl(p, 'x', true)}${cl(q, 'y', false)} = ${p * x + q * y}`, `${cl(s, 'x', true)}${cl(t, 'y', false)} = ${s * x + t * y}`],
      reseni: [x, y],
      popisky: ['cena rohlíku v Kč', 'cena housky v Kč'],
      odpoved: (a, b) => `Rohlík stojí ${a} Kč a houska ${b} Kč. Ověř: ${$(`${p} \\cdot ${a} + ${q} \\cdot ${b} = ${p * a + q * b}`)} Kč a ${$(`${s} \\cdot ${a} + ${t} \\cdot ${b} = ${s * a + t * b}`)} Kč.`,
      chybne: [
        [`${cl(q, 'x', true)}${cl(p, 'y', false)} = ${p * x + q * y}`, `${cl(t, 'x', true)}${cl(s, 'y', false)} = ${s * x + t * y}`],
        [`x + y = ${p * x + q * y}`, `x + y = ${s * x + t * y}`],
      ],
      proc: `Cena nákupu je počet rohlíků krát ${$('x')} plus počet housek krát ${$('y')}.`,
    };
  },
  // věk
  (r0) => {
    const y = r0.cislo(4, 15);
    const n = r0.cislo(2, 10);
    const k = r0.vyber([2, 3]);
    const x = k * (y + n) - n;
    const d = x - y;
    if (x > 60 || d < 18) return null;
    return {
      text: `Matka je o ${d} let starší než dcera. Za ${n} let bude matka ${k === 2 ? 'dvakrát' : 'třikrát'} starší než dcera. Kolik let je teď matce a kolik dceři?`,
      oznac: `Věk matky teď označ $x$, věk dcery $y$. Rozdíl jejich věků je ${d} let. Za ${n} let jim bude $x + ${n}$ a $y + ${n}$ a matčin věk bude ${k === 2 ? 'dvojnásobkem' : 'trojnásobkem'} dceřina.`,
      r: [`x - y = ${d}`, `x + ${n} = ${k}(y + ${n})`],
      reseni: [x, y],
      popisky: ['věk matky', 'věk dcery'],
      odpoved: (a, b) => `Matce je ${a} let a dceři ${b}. Ověř: ${$(`${a} - ${b} = ${d}`)} a za ${n} let ${$(`${a + n} = ${k} \\cdot ${b + n}`)}.`,
      chybne: [
        [`x - y = ${d}`, `x = ${k}y + ${n}`],
        [`x + y = ${d}`, `x + ${n} = ${k}(y + ${n})`],
      ],
      proc: `Za ${n} let budou obě o ${n} let starší, a tak se ${k === 2 ? 'dvojnásobkem' : 'trojnásobkem'} násobí celý budoucí věk dcery: ${$(`${k}(y + ${n})`)}.`,
    };
  },
  // dárek (úloha o beranovi)
  (r0) => {
    const x = r0.cislo(5, 25);
    const p = r0.vyber([50, 80, 100, 120]);
    const r = p + r0.vyber([20, 30, 50]);
    const q = r0.cislo(1, 8) * 10;
    const y = p * x + q;
    const s = r * x - y;
    if (s <= 0) return null;
    return {
      text: `Přátelé kupují společný dárek. Když každý dá ${p} Kč, bude ${q} Kč chybět. Když každý dá ${r} Kč, ${s} Kč zbude. Kolik je přátel a kolik stojí dárek?`,
      oznac: `Počet přátel označ $x$, cenu dárku v Kč $y$. Po ${p} Kč vyberou $${p}x$ Kč a s ${q} Kč, které chybí, je to cena dárku. Po ${r} Kč vyberou $${r}x$ Kč, o ${s} Kč víc, než dárek stojí.`,
      r: [`${p}x + ${q} = y`, `${r}x - ${s} = y`],
      reseni: [x, y],
      popisky: ['počet přátel', 'cena dárku v Kč'],
      odpoved: (a, b) => `Přátel je ${a} a dárek stojí ${b} Kč. Ověř: ${$(`${p} \\cdot ${a} + ${q} = ${p * a + q}`)} a ${$(`${r} \\cdot ${a} - ${s} = ${r * a - s}`)}.`,
      chybne: [
        [`${p}x - ${q} = y`, `${r}x + ${s} = y`],
        [`${p}x + ${q} = y`, `${r}x + ${s} = y`],
      ],
      proc: 'Když peníze chybí, vybraná částka je menší než cena a chybějící peníze se k ní přičtou. Když zbudou, je vybraná částka větší a přebytek se odečte.',
    };
  },
];

function najdiSlovni(r0: Rng): Slovni {
  for (;;) {
    const s = r0.vyber(SLOVNI)(r0);
    if (s) return s;
  }
}

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const s = najdiSlovni(r0);
  const S = prectiSoustavu(s.r[0], s.r[1]);
  const m = vhodnaMetoda(S);
  const r = resSoustavu(S, m);
  if (r.druh !== 'jedno' || r.x!.c !== s.reseni[0] || r.y!.c !== s.reseni[1] || r.x!.j !== 1 || r.y!.j !== 1) throw new Error(`${id}: ${s.r.join(', ')}`);
  const kroky: Krok[] = [{ popis: `${s.oznac} Soustava rovnic:`, latex: texZadani(S) }, ...r.kroky, { popis: s.odpoved(s.reseni[0], s.reseni[1]) }];
  return priklad(id, u, {
    slovni: `${s.text} Napiš dvě čísla oddělená středníkem: nejdřív ${s.popisky[0]}, pak ${s.popisky[1]}.`,
    zadaniTex: texZadani(S),
    odpoved: odpDvojice(r, s.r, s.popisky),
    reseni: [{ reseni: { ...r, kroky } }],
    napoveda: 'Označ obě hledané hodnoty neznámými x a y. Z textu sestav dvě rovnice: každá informace v zadání dá jednu rovnici. Soustavu vyřeš a výsledek ověř v textu úlohy.',
  });
}

const PISMENA = ['A', 'B', 'C'];

/** Která soustava popisuje úlohu? */
function ktera(r0: Rng, id: string, u: Uroven): Priklad {
  const s = najdiSlovni(r0);
  const tex = (r: [string, string]) => {
    const S = prectiSoustavu(r[0], r[1]);
    return texZadani(S).replace(/\\begin\{aligned\} | \\end\{aligned\}/g, '').replace(/ &=/g, ' =').replace(/ \\\\ /, ',\\quad ');
  };
  const moznosti = [s.r, ...s.chybne];
  const poradi = [0, 1, 2].sort(() => r0.dalsi() - 0.5);
  const spravne = poradi.indexOf(0);
  const seznam = poradi.map((k, i) => `${PISMENA[i]}: $${tex(moznosti[k])}$`).join(' · ');
  const S = prectiSoustavu(s.r[0], s.r[1]);
  return priklad(id, u, {
    slovni: `${s.text.replace(/ (Kolik|Jak|Která)[^.?]*\?$/, '')} Neznámé jsou: ${s.popisky[0]} je $x$, ${s.popisky[1]} je $y$. Která soustava úlohu popisuje? ${seznam}.`,
    zadaniTex: texZadani(S),
    odpoved: { typ: 'volba', moznosti: PISMENA, spravne },
    reseni: [{ reseni: { kroky: [{ popis: `${s.proc} Správná je soustava:`, latex: texZadani(S) }], zadaniTex: texZadani(S), zaverTex: `\\text{${PISMENA[spravne]}: } ${tex(s.r)}` } }],
    napoveda: 'Každá rovnice popisuje jednu informaci z textu. Zkontroluj, co rovnice počítá (kusy, korunky, nohy, centimetry) a jestli jsou čísla u správných neznámých.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'jeReseni'
  | 'zGrafu'
  | 'vyjadri'
  | 'jednoducha'
  | 'soucetRozdil'
  | 'dosazovaci'
  | 'scitaci1'
  | 'scitaci2'
  | 'zakladni'
  | 'graficky'
  | 'zlomky'
  | 'kolik'
  | 'slovni'
  | 'ktera';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { jeReseni, zGrafu, vyjadri, jednoducha, soucetRozdil },
  2: { dosazovaci, scitaci1, scitaci2, zakladni, graficky },
  3: { zlomky, kolik, slovni, ktera },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['jeReseni', 0.22], ['zGrafu', 0.2], ['vyjadri', 0.2], ['jednoducha', 0.22], ['soucetRozdil', 0.16]],
  2: [['dosazovaci', 0.22], ['scitaci1', 0.22], ['scitaci2', 0.2], ['zakladni', 0.2], ['graficky', 0.16]],
  3: [['zlomky', 0.25], ['kolik', 0.2], ['slovni', 0.4], ['ktera', 0.15]],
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
  return TYPY[uroven][typ]!(r0, `so${uroven}-${typ}-${seed}`, uroven);
}

export type { Odpoved };
