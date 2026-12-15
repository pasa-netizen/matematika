// Generátor příkladů k tématu 2.54: lineární nerovnice, řešení na číselné ose.
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic
// a nerovnic.“):
//   Na začátku  (nerovnice v ní nejsou; „pomocí modelů“) → na webu zápis a čtení nerovností na číselné
//               ose (model), slovní význam znaků (nejvýše, alespoň), je číslo řešením?, nerovnice na
//               jednu úpravu
//   Na cestě    „Řeší lineární nerovnici a znázorní řešení na číselné ose.“
//   Splněno     „Řeší složitější nerovnice, výsledek znázorní na číselné ose.“, „Řeší úlohy včetně úloh
//               z reálného světa pomocí nerovnic.“
// Na webu:
//   1 = Na začátku – zápis podmínky ze slov nerovností (pracovní list ZŠ Skýcov: „číslo x je najmenej 10“
//       → x ≥ 10), nerovnost → interval (ZŠ Borovice, Wikipedie), řešení vyznačené na ose → zápis,
//       vyznačení řešení na ose (plné / prázdné kolečko), je číslo řešením? (dosazení), x + 3 > 7, 2x < 12
//   2 = Na cestě   – nerovnice na dvě úpravy, záporný koeficient (obrácení znaku: −2x < 8, 3 − 2x > 7),
//       neznámá na obou stranách (3x − 2 < x + 4), závorky (2(x + 3) > 10, 6 − 2(x − 1) > 4), řešení
//       v oboru přirozených čísel (1. ZŠ Ostrava-Slovanka), řešení vyznačené na ose
//   3 = Splněno    – zlomky a desetinná čísla ((x − 3)/2 − (x + 1)/4 > 1, 1,5x + 1 ≤ x/3), kolik má
//       nerovnice řešení (VŠCHT: 3(2x − 8) ≥ 2(3x − 7) → ∅, 3(2x + 8) ≥ 2(3x − 7) → ℝ), druhé mocniny,
//       které se odečtou, přirozená čísla řešením, slovní úlohy (taxi, výtah, průměr, tarif, úspory)

import { jeReseniPostup, mnozinaZ, osaPro, resNerovnici, seznamCelych, TEX_ZN, texNerovnost, zapisPostup, type Mnozina, type ReseniNer, type ZnakN } from './nerovnice.ts';
import { texCislo } from './rovnice.ts';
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
const ZNAKY: ZnakN[] = ['<', '>', '<=', '>='];
/** Člen: koeficient a mocnina neznámé (0 = číslo, 1 = x). */
type Cl = [number, 0 | 1];
function strana(cleny: Cl[], x = 'x'): string {
  const c = cleny.filter(([k]) => k !== 0);
  if (!c.length) return '0';
  return c
    .map(([k, m], i) => {
      const abs = Math.abs(k);
      const t = m === 0 ? String(abs) : `${abs === 1 ? '' : abs}${x}`;
      if (i === 0) return k < 0 ? `-${t}` : t;
      return k < 0 ? `- ${t}` : `+ ${t}`;
    })
    .join(' ');
}
const plusMinus = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
const nasob = (k: number) => (k === 1 ? '' : k === -1 ? '-' : String(k));
/** Desetinné číslo s čárkou: 0,5; −1,25. */
const des = (n: number) => String(Math.round(n * 1000) / 1000).replace('.', ',');

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

const NAP_NER =
  'Nerovnici řeš jako rovnici: k oběma stranám přičti nebo od nich odečti stejné číslo, obě strany vynásob nebo vyděl stejným číslem. Pozor: když násobíš nebo dělíš záporným číslem, znak nerovnosti se obrátí. Výsledek ověř dosazením čísla z řešení.';

const odpNer = (r: ReseniNer, zapis: string, forma: 'libovolna' | 'interval' | 'nerovnost' | 'osa' = 'libovolna', osa?: { od: number; do: number }): Odpoved => ({
  typ: 'nerovnice',
  mnozina: r.mnozina,
  x: r.x,
  forma,
  nerovnice: zapis,
  tex: r.zaverTex,
  osa,
});

/** Úloha „vyřeš nerovnici“: odpověď nerovností nebo intervalem. */
function nerPriklad(id: string, u: Uroven, zapis: string, v: { napoveda?: string; pokyn?: string; uvod?: Krok[] } = {}): Priklad {
  const r = resNerovnici(zapis, { zkouska: true });
  if (r.druh !== 'interval') throw new Error(`${id}: ${zapis} nemá jednu hranici`);
  const reseni = v.uvod ? { ...r, kroky: [...v.uvod, ...r.kroky] } : r;
  return priklad(id, u, {
    pokyn: v.pokyn ?? 'Vyřeš nerovnici. Řešení zapiš nerovností (třeba x < 3) nebo intervalem.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: odpNer(r, zapis),
    reseni: [{ reseni }],
    napoveda: v.napoveda ?? NAP_NER,
  });
}

/** Nerovnice a·x + b z c·x + d s hranicí k (celé číslo). */
function linearni(r0: Rng, k: number, rozsah: { a: [number, number]; c: [number, number]; b: [number, number] }, z: ZnakN, obe = false): string {
  for (;;) {
    const a = r0.cislo(...rozsah.a);
    const c = r0.cislo(...rozsah.c);
    if (a === c || a === 0 || (obe && c === 0)) continue;
    const b = r0.cislo(...rozsah.b);
    const d = (a - c) * k + b;
    if (Math.abs(d) > 40 || (c === 0 && b === 0)) continue;
    return `${strana([[a, 1], [b, 0]])} ${z} ${strana([[c, 1], [d, 0]])}`;
  }
}

// ---------------------------------------------------------------------------
// Úroveň 1: zápis, číselná osa, dosazení, jedna úprava

const SLOVA: { slova: string; z: ZnakN; vyznam: string }[] = [
  { slova: 'je větší než', z: '>', vyznam: '„větší než“ znamená ostrou nerovnost: číslo samo do řešení nepatří' },
  { slova: 'je menší než', z: '<', vyznam: '„menší než“ znamená ostrou nerovnost: číslo samo do řešení nepatří' },
  { slova: 'je nejvýše', z: '<=', vyznam: '„nejvýše“ znamená „menší nebo rovno“: to číslo, nebo méně' },
  { slova: 'je nanejvýš', z: '<=', vyznam: '„nanejvýš“ znamená „menší nebo rovno“: to číslo, nebo méně' },
  { slova: 'je maximálně', z: '<=', vyznam: '„maximálně“ znamená „menší nebo rovno“: to číslo, nebo méně' },
  { slova: 'nepřesahuje číslo', z: '<=', vyznam: '„nepřesahuje“ znamená „není větší“, tedy menší nebo rovno' },
  { slova: 'je alespoň', z: '>=', vyznam: '„alespoň“ znamená „větší nebo rovno“: to číslo, nebo více' },
  { slova: 'je nejméně', z: '>=', vyznam: '„nejméně“ znamená „větší nebo rovno“: to číslo, nebo více' },
  { slova: 'je minimálně', z: '>=', vyznam: '„minimálně“ znamená „větší nebo rovno“: to číslo, nebo více' },
];

const KONTEXTY: ((r0: Rng) => { text: string; x: string; z: ZnakN; h: number; vyznam: string })[] = [
  (r0) => {
    const n = r0.vyber([50, 90, 110, 130]);
    return { text: `Auto smí jet rychlostí nejvýše ${n} km/h. Rychlost v km/h označ $v$.`, x: 'v', z: '<=', h: n, vyznam: '„nejvýše“ znamená „menší nebo rovno“: rychlost $' + n + '$ km/h ještě smí' };
  },
  (r0) => {
    const n = r0.vyber([12, 15, 18]);
    return { text: `Film je přístupný divákům od ${n} let. Věk diváka v letech označ $v$.`, x: 'v', z: '>=', h: n, vyznam: `„od ${n} let“ znamená ${n} let nebo víc: divák, kterému je přesně ${n}, na film smí` };
  },
  (r0) => {
    const n = r0.cislo(2, 12);
    return { text: `V noci klesla teplota pod $${-n}$ °C. Teplotu ve °C označ $t$.`, x: 't', z: '<', h: -n, vyznam: `„pod $${-n}$ °C“ znamená méně než $${-n}$ °C: teplota přesně $${-n}$ °C to ještě není` };
  },
  (r0) => {
    const n = r0.vyber([300, 450, 630, 1000]);
    return { text: `Výtah uveze náklad nejvýše ${n} kg. Hmotnost nákladu v kg označ $m$.`, x: 'm', z: '<=', h: n, vyznam: '„nejvýše“ znamená „menší nebo rovno“: náklad přesně $' + n + '$ kg výtah ještě uveze' };
  },
  (r0) => {
    const n = r0.cislo(10, 40);
    return { text: `K úspěšnému zvládnutí testu potřebuješ alespoň ${n} bodů. Počet bodů označ $b$.`, x: 'b', z: '>=', h: n, vyznam: '„alespoň“ znamená „větší nebo rovno“: $' + n + '$ bodů ještě stačí' };
  },
  (r0) => {
    const n = r0.vyber([100, 120, 140]);
    return { text: `Na atrakci smějí jen děti vyšší než ${n} cm. Výšku dítěte v cm označ $h$.`, x: 'h', z: '>', h: n, vyznam: '„vyšší než“ znamená ostrou nerovnost: dítě vysoké přesně $' + n + '$ cm ještě nesmí' };
  },
  (r0) => {
    const n = r0.vyber([200, 250, 300, 500]);
    return { text: `Za dárek chceš utratit méně než ${n} Kč. Cenu dárku v Kč označ $c$.`, x: 'c', z: '<', h: n, vyznam: '„méně než“ znamená ostrou nerovnost: cena přesně $' + n + '$ Kč už nevyhovuje' };
  },
];

/** Podmínka ze slov zapsaná nerovností. */
function slovy(r0: Rng, id: string, u: Uroven): Priklad {
  let text: string;
  let x: string;
  let z: ZnakN;
  let h: number;
  let vyznam: string;
  if (r0.dalsi() < 0.5) {
    const s = r0.vyber(SLOVA);
    h = r0.cislo(-12, 20);
    x = 'x';
    z = s.z;
    vyznam = s.vyznam;
    text = `Číslo $x$ ${s.slova} ${$(texCislo(zl(h)))}.`;
  } else {
    ({ text, x, z, h, vyznam } = r0.vyber(KONTEXTY)(r0));
  }
  const m = mnozinaZ(z, zl(h));
  const tex = texNerovnost(m, x);
  return priklad(id, u, {
    slovni: `${text} Zapiš podmínku nerovností.`,
    zadaniTex: tex,
    odpoved: { typ: 'nerovnice', mnozina: m, x, forma: 'nerovnost', tex },
    reseni: [
      {
        reseni: {
          zadaniTex: tex,
          kroky: [
            { popis: `Význam slov: ${vyznam}. Použij znak ${$(TEX_ZN[z])}.` },
            { popis: `Na číselné ose: ${z === '<=' || z === '>=' ? 'plné' : 'prázdné'} kolečko u čísla ${$(texCislo(zl(h)))} a čísla ${z === '<' || z === '<=' ? 'vlevo' : 'vpravo'} od něj.`, osaNer: osaPro(m) },
          ],
          zaverTex: tex,
        },
      },
    ],
    napoveda: '„Nejvýše“, „nanejvýš“, „maximálně“ znamenají ≤ (napiš <=). „Alespoň“, „nejméně“, „minimálně“ znamenají ≥ (napiš >=). „Větší než“ je >, „menší než“ je <.',
  });
}

/** Náhodná množina pro zápis: polopřímka (celá nebo desetinná hranice), nebo omezený interval. */
function nahodnaNerovnost(r0: Rng, omezena: boolean): string {
  if (omezena) {
    const a = r0.cislo(-8, 5);
    const b = a + r0.cislo(2, 8);
    return `${a} ${r0.vyber(['<', '<='])} x ${r0.vyber(['<', '<='])} ${b}`;
  }
  const h = r0.dalsi() < 0.2 ? des(r0.cislo(-30, 30) / 10 + 0.5) : String(r0.cislo(-9, 12));
  return `x ${r0.vyber(ZNAKY)} ${h}`;
}

/** Nerovnost zapsaná intervalem. */
function naInterval(r0: Rng, id: string, u: Uroven): Priklad {
  const n = nahodnaNerovnost(r0, r0.dalsi() < 0.3);
  const r = zapisPostup(n);
  return priklad(id, u, {
    pokyn: 'Zapiš řešení intervalem. Lomenou závorku piš jako < a >, nekonečno jako inf.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'nerovnice', mnozina: r.mnozina, x: 'x', forma: 'interval', tex: r.zaverTex },
    reseni: [{ reseni: r }],
    napoveda: 'Krajní číslo, které do řešení patří (≤, ≥), dostane lomenou závorku ⟨ ⟩. Které nepatří (<, >), dostane kulatou ( ). U nekonečna je vždycky kulatá závorka. Vlevo píšeš menší číslo.',
  });
}

/** Řešení vyznačené na ose: zapiš ho. */
function zOsy(r0: Rng, id: string, u: Uroven): Priklad {
  const n = nahodnaNerovnost(r0, r0.dalsi() < 0.3).replace(/,\d+/, '');
  const r = zapisPostup(n);
  return priklad(id, u, {
    pokyn: 'Na číselné ose je vyznačené řešení nerovnice. Zapiš ho nerovností, nebo intervalem.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: '',
    osaNer: osaPro(r.mnozina),
    odpoved: { typ: 'nerovnice', mnozina: r.mnozina, x: 'x', forma: 'libovolna', tex: r.zaverTex },
    reseni: [{ reseni: r }],
    napoveda: 'Plné kolečko: číslo do řešení patří (≤, ≥). Prázdné kolečko: nepatří (<, >). Šipka ukazuje, kterým směrem řešení pokračuje.',
  });
}

/** Vyznač řešení na ose (kliknutím). */
function naOsu(r0: Rng, id: string, u: Uroven): Priklad {
  const h = r0.cislo(-6, 6);
  const z = r0.vyber(ZNAKY);
  const r = zapisPostup(`x ${z} ${h}`);
  const o = osaPro(r.mnozina);
  return priklad(id, u, {
    pokyn: `Vyznač na číselné ose všechna čísla, pro která platí ${$(r.zadaniTex)}. Klikni na hraniční číslo, vyber kolečko a směr.`,
    zadaniTex: r.zadaniTex,
    zobrazeniTex: '',
    odpoved: { typ: 'nerovnice', mnozina: r.mnozina, x: 'x', forma: 'osa', tex: r.zaverTex, osa: { od: o.od, do: o.do } },
    reseni: [{ reseni: r }],
    napoveda: 'Hraniční číslo je to, které je v nerovnosti. U znaku < a > do řešení nepatří (prázdné kolečko), u ≤ a ≥ patří (plné kolečko). Znak < a ≤: čísla menší, tedy vlevo.',
  });
}

/** Je číslo řešením nerovnice? */
function jeReseni(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(-4, 8);
  const z = r0.vyber(ZNAKY);
  const zapis = linearni(r0, k, { a: [-4, 6], c: [0, 3], b: [-9, 9] }, z);
  const t = k + r0.vyber([-2, -1, 0, 0, 1, 2]);
  const r = jeReseniPostup(zapis, String(t));
  return priklad(id, u, {
    pokyn: `Je číslo ${$(texCislo(zl(t)))} řešením nerovnice? Rozhodni dosazením.`,
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'anoNe', ano: r.plati },
    reseni: [{ reseni: r }],
    napoveda: 'Dosaď číslo za neznámou zvlášť do levé a zvlášť do pravé strany. Pak porovnej výsledky: platí mezi nimi znak z nerovnice?',
  });
}

/** Nerovnice na jednu úpravu: x + 4 > 9, x − 3 ≤ 2, 3x < 12, x/2 ≥ 3. */
function jednaUprava(r0: Rng, id: string, u: Uroven): Priklad {
  const x = r0.vyber(['x', 'x', 'y', 'a']);
  const z = r0.vyber(ZNAKY);
  const druh = r0.cislo(0, 3);
  const k = r0.cislo(-6, 12);
  let zapis: string;
  let nap: string;
  if (druh === 0) {
    const b = r0.cislo(2, 15);
    zapis = `${x} + ${b} ${z} ${k + b}`;
    nap = `Odečti ${b} od obou stran. Odčítání znak nerovnosti nemění.`;
  } else if (druh === 1) {
    const b = r0.cislo(2, 15);
    zapis = `${x} - ${b} ${z} ${k - b}`;
    nap = `Přičti ${b} k oběma stranám. Přičítání znak nerovnosti nemění.`;
  } else if (druh === 2) {
    const a = r0.cislo(2, 9);
    zapis = `${a}${x} ${z} ${a * k}`;
    nap = `Vyděl obě strany kladným číslem ${a}. Znak nerovnosti zůstane.`;
  } else {
    const a = r0.cislo(2, 6);
    zapis = `${x}/${a} ${z} ${k}`;
    nap = `Vynásob obě strany kladným číslem ${a}. Znak nerovnosti zůstane.`;
  }
  return nerPriklad(id, u, zapis, { napoveda: nap });
}

// ---------------------------------------------------------------------------
// Úroveň 2: ekvivalentní úpravy, obrácení znaku, obor, osa

function dveUpravy(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(-6, 10);
  const a = r0.cislo(2, 9);
  const b = nenula(r0, -12, 15);
  const z = r0.vyber(ZNAKY);
  const zapis = r0.dalsi() < 0.25 && b > 0 ? `${b} + ${a}x ${z} ${a * k + b}` : `${strana([[a, 1], [b, 0]])} ${z} ${a * k + b}`;
  return nerPriklad(id, u, zapis, { napoveda: 'Nejdřív převeď číslo na pravou stranu (odečti ho nebo přičti na obou stranách), pak vyděl obě strany číslem u neznámé. Dělíš kladným číslem, a tak znak zůstane.' });
}

/** Záporný koeficient u neznámé: znak se obrátí (−2x < 8, 3 − 2x > 7, −x ≥ 4). */
function zaporny(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(-8, 8);
  const a = r0.cislo(1, 7);
  const z = r0.vyber(ZNAKY);
  const druh = r0.cislo(0, 2);
  let zapis: string;
  if (druh === 0) zapis = `${nasob(-a)}x ${z} ${-a * k}`;
  else if (druh === 1) {
    const b = r0.cislo(1, 15);
    zapis = `${b} - ${a === 1 ? '' : a}x ${z} ${b - a * k}`;
  } else {
    const b = nenula(r0, -10, 10);
    zapis = `${strana([[-a, 1], [b, 0]])} ${z} ${-a * k + b}`;
  }
  return nerPriklad(id, u, zapis, {
    napoveda: 'Neznámá se násobí záporným číslem. Až budeš obě strany dělit (nebo násobit) záporným číslem, obrať znak nerovnosti: < na >, ≤ na ≥. Ověř to dosazením.',
  });
}

/** Neznámá na obou stranách (1. ZŠ Ostrava-Slovanka: 3x − 2 < x + 4). */
function obeStrany(r0: Rng, id: string, u: Uroven): Priklad {
  const k = r0.cislo(-7, 9);
  return nerPriklad(id, u, linearni(r0, k, { a: [-5, 9], c: [-4, 8], b: [-12, 12] }, r0.vyber(ZNAKY), true), {
    napoveda: 'Členy s neznámou převeď na levou stranu, čísla na pravou. Když u neznámé zbude záporné číslo, při dělení jím obrať znak nerovnosti.',
  });
}

/** Závorky: 2(x + 3) > 10, 6 − 2(x − 1) > 4, 4(x − 1) + 2 ≥ 3(x + 1). */
function zavorky(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(-6, 8);
    const z = r0.vyber(ZNAKY);
    const druh = r0.cislo(0, 2);
    let zapis: string;
    if (druh === 0) {
      const a = r0.vyber([2, 3, 4, 5]);
      const b = nenula(r0, -6, 6);
      const c = r0.cislo(-3, 4);
      if (c === a) continue;
      const d = a * (k + b) - c * k;
      zapis = `${a}(x ${plusMinus(b)}) ${z} ${strana([[c, 1], [d, 0]])}`;
    } else if (druh === 1) {
      const e = r0.cislo(2, 15);
      const a = r0.cislo(2, 4);
      const b = nenula(r0, -5, 5);
      const c = r0.cislo(-2, 3);
      if (c === -a) continue;
      const d = e - a * (k + b) - c * k;
      zapis = `${e} - ${a}(x ${plusMinus(b)}) ${z} ${strana([[c, 1], [d, 0]])}`;
    } else {
      const a = r0.cislo(2, 5);
      const c = r0.cislo(1, 4);
      if (c === a) continue;
      const b = nenula(r0, -5, 5);
      const d = nenula(r0, -5, 5);
      const e = a * (k + b) - c * (k + d);
      zapis = `${a}(x ${plusMinus(b)}) ${z} ${nasob(c)}(x ${plusMinus(d)})${e ? ` ${plusMinus(e)}` : ''}`;
    }
    return nerPriklad(id, u, zapis, { napoveda: 'Nejdřív roznásob závorky (pozor na minus před závorkou) a na každé straně sečti podobné členy. Pak řeš jako obvykle a nezapomeň obrátit znak, když dělíš záporným číslem.' });
  }
}

/** Řešení v oboru přirozených čísel (1. ZŠ Ostrava-Slovanka: 3x − 2 < x + 4 v N → 1, 2). */
function obor(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const z = r0.vyber(ZNAKY);
    const shora = z === '<' || z === '<=';
    const a = r0.cislo(2, 6);
    const c = r0.cislo(-3, a - 1);
    if (c === a || c === 0) continue;
    const n = r0.cislo(shora ? 3 : 2, shora ? 18 : 30);
    const b = r0.cislo(-9, 9);
    const zapis = `${strana([[a, 1], [b, 0]])} ${z} ${strana([[c, 1], [n + b, 0]])}`;
    const r = resNerovnici(zapis, { obor: 'N', zkouska: true });
    if (r.druh !== 'interval') continue;
    const sez = seznamCelych(r.mnozina, 'N');
    if (sez && (sez.length < 1 || sez.length > 6)) continue;
    if (!sez && r.hranice!.c / r.hranice!.j < 0) continue;
    if (sez) {
      return priklad(id, u, {
        pokyn: 'Vyřeš nerovnici v oboru přirozených čísel. Napiš všechna přirozená čísla, která ji řeší, oddělená středníkem.',
        zadaniTex: r.zadaniTex,
        zobrazeniTex: r.zadaniTex,
        odpoved: { typ: 'celaSeznam', hodnoty: sez },
        reseni: [{ reseni: r }],
        napoveda: 'Vyřeš nerovnici jako obvykle. Pak z čísel, která ji řeší, vyber jen přirozená: 1, 2, 3, … (nula mezi ně nepatří).',
      });
    }
    const nejm = Math.max(1, Math.floor(r.hranice!.c / r.hranice!.j) + (z === '>=' && r.hranice!.j === 1 ? 0 : 1));
    const reseni = { ...r, kroky: [...r.kroky, { popis: `Nejmenší z nich je ${$(String(nejm))}.` }], zaverTex: `\\text{nejmenší přirozené řešení je } ${nejm}` };
    return priklad(id, u, {
      pokyn: 'Vyřeš nerovnici. Které nejmenší přirozené číslo ji řeší?',
      zadaniTex: r.zadaniTex,
      zobrazeniTex: r.zadaniTex,
      odpoved: { typ: 'cislo', hodnota: nejm },
      reseni: [{ reseni }],
      napoveda: 'Vyřeš nerovnici jako obvykle. Pak najdi nejmenší z čísel 1, 2, 3, …, které do řešení patří. Pozor, jestli hranice do řešení patří.',
    });
  }
}

/** Vyřeš a vyznač řešení na ose. */
function osaReseni(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(-5, 5);
    const zapis = r0.dalsi() < 0.5 ? linearni(r0, k, { a: [-5, 6], c: [-3, 4], b: [-10, 10] }, r0.vyber(ZNAKY), true) : linearni(r0, k, { a: [-6, -1], c: [0, 0], b: [-10, 10] }, r0.vyber(ZNAKY));
    const r = resNerovnici(zapis, { zkouska: true });
    if (r.druh !== 'interval') continue;
    const o = osaPro(r.mnozina);
    return priklad(id, u, {
      pokyn: 'Vyřeš nerovnici a řešení vyznač na číselné ose: klikni na hraniční číslo, vyber kolečko a směr.',
      zadaniTex: r.zadaniTex,
      zobrazeniTex: r.zadaniTex,
      odpoved: odpNer(r, zapis, 'osa', { od: o.od, do: o.do }),
      reseni: [{ reseni: r }],
      napoveda: `${NAP_NER} Na ose: u ≤ a ≥ plné kolečko, u < a > prázdné.`,
    });
  }
}

// ---------------------------------------------------------------------------
// Úroveň 3: složitější nerovnice, kolik řešení, slovní úlohy

/** Zlomky: (x − 3)/2 − (x + 1)/4 > 1, x/3 + 2 ≤ x/2. */
function zlomky(r0: Rng, id: string, u: Uroven): Priklad {
  const z = r0.vyber(ZNAKY);
  for (;;) {
    const druh = r0.cislo(0, 2);
    let zapis: string;
    if (druh === 0) {
      const [p, q] = r0.vyber([[2, 3], [2, 4], [3, 4], [2, 5], [3, 6], [4, 6]] as const);
      const a = nenula(r0, -5, 5);
      const b = nenula(r0, -5, 5);
      const c = r0.cislo(-3, 4);
      if (p === q) continue;
      zapis = `(x ${plusMinus(a)})/${p} - (x ${plusMinus(b)})/${q} ${z} ${c}`;
    } else if (druh === 1) {
      const [p, q] = r0.vyber([[2, 3], [3, 4], [2, 5], [4, 6], [3, 5]] as const);
      const a = nenula(r0, -6, 6);
      zapis = `x/${p} ${plusMinus(a)} ${z} x/${q}`;
    } else {
      const p = r0.vyber([2, 3, 4]);
      const a = r0.cislo(2, 5);
      const b = nenula(r0, -6, 6);
      const c = r0.cislo(-4, 6);
      zapis = `(${a}x ${plusMinus(b)})/${p} ${z} ${c ? `x ${plusMinus(c)}` : "x"}`;
    }
    const r = resNerovnici(zapis);
    if (r.druh !== 'interval' || r.hranice!.j > 12 || Math.abs(r.hranice!.c / r.hranice!.j) > 40) continue;
    return nerPriklad(id, u, zapis, {
      napoveda: 'Vynásob obě strany nejmenším společným násobkem jmenovatelů. Je to kladné číslo, a tak znak zůstane. Čitatel s více členy dej do závorky. Hranici můžeš napsat jako zlomek, třeba x > 7/3.',
    });
  }
}

/** Desetinná čísla: 0,2x − 1,5 ≥ 0,5x. */
function desetinna(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.cislo(-10, 10);
    const a = r0.vyber([0.2, 0.3, 0.4, 0.5, 1.2, 1.5, -0.5, -0.4]);
    const c = r0.vyber([0, 0.1, 0.5, 0.8, 1, -0.2]);
    if (a === c) continue;
    const b = r0.vyber([0.5, 1.5, -2.5, 3, -1.2, 0.8]);
    const d = Math.round(((a - c) * k + b) * 100) / 100;
    const z = r0.vyber(ZNAKY);
    const cl = (n: number, m: 0 | 1) => (n === 0 ? '' : `${n < 0 ? '- ' : '+ '}${m ? (Math.abs(n) === 1 ? 'x' : `${des(Math.abs(n))}x`) : des(Math.abs(n))}`);
    const L = `${cl(a, 1)} ${cl(b, 0)}`.trim().replace(/^\+ /, '').replace(/^- /, '-');
    const P = (`${cl(c, 1)} ${cl(d, 0)}`.trim() || '0').replace(/^\+ /, '').replace(/^- /, '-');
    const zapis = `${L} ${z} ${P}`;
    const r = resNerovnici(zapis);
    if (r.druh !== 'interval') continue;
    return nerPriklad(id, u, zapis, {
      napoveda: 'Desetinných čísel se zbavíš, když obě strany vynásobíš číslem 10 nebo 100. Násobíš kladným číslem, a tak znak zůstane. Pak řeš jako obvykle.',
    });
  }
}

const MOZNOSTI_KOLIK = ['Nemá řešení.', 'Řešením je každé číslo.', 'Řešením jsou jen některá čísla.'];

/** Kolik má nerovnice řešení (VŠCHT: 3(2x − 8) ≥ 2(3x − 7) → ∅, 3(2x + 8) ≥ 2(3x − 7) → ℝ). */
function kolik(r0: Rng, id: string, u: Uroven): Priklad {
  const z = r0.vyber(ZNAKY);
  const druh = r0.vyber([0, 0, 1, 1, 2]);
  const a = r0.cislo(2, 5);
  const b = nenula(r0, -6, 6);
  const c = r0.cislo(1, 4);
  // a(c·x + b) z a·c·x + d: zbude a·b z d
  let d = r0.cislo(-15, 15);
  const plati = (l: number, p: number) => (z === '<' ? l < p : z === '>' ? l > p : z === '<=' ? l <= p : l >= p);
  let zapis: string;
  if (druh < 2) {
    let n = 0;
    while (plati(a * b, d) !== (druh === 1) && n++ < 100) d = r0.cislo(-15, 15);
    zapis = `${a}(${nasob(c)}x ${plusMinus(b)}) ${z} ${strana([[a * c, 1], [d, 0]])}`;
  } else {
    zapis = `${a}(${nasob(c)}x ${plusMinus(b)}) ${z} ${strana([[a * c + r0.vyber([-1, 1, 2]), 1], [d, 0]])}`;
  }
  const r = resNerovnici(zapis, { zkouska: true });
  const spravne = r.druh === 'zadne' ? 0 : r.druh === 'vse' ? 1 : 2;
  return priklad(id, u, {
    pokyn: 'Kolik řešení má nerovnice? Uprav ji a rozhodni.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: r.zadaniTex,
    odpoved: { typ: 'volba', moznosti: MOZNOSTI_KOLIK, spravne },
    reseni: [{ reseni: { ...r, zaverTex: `\\text{${MOZNOSTI_KOLIK[spravne]}}\\quad ${r.zaverTex}` } }],
    napoveda: 'Roznásob závorky a převeď neznámé na jednu stranu. Když neznámá zmizí, zbude nerovnost čísel. Platí-li vždycky, řešením je každé číslo; neplatí-li, nerovnice nemá řešení.',
  });
}

/** Druhé mocniny, které se odečtou: (x + 2)² > x² + 8. */
function mocniny(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const z = r0.vyber(ZNAKY);
    const druh = r0.cislo(0, 2);
    const a = nenula(r0, -6, 6);
    const b = nenula(r0, -6, 6);
    let zapis: string;
    if (druh === 0) zapis = `(x ${plusMinus(a)})^2 ${z} x^2 ${plusMinus(nenula(r0, -20, 30))}`;
    else if (druh === 1) {
      if (a === b || a === -b) continue;
      zapis = `(x ${plusMinus(a)})^2 ${z} (x ${plusMinus(b)})^2`;
    } else zapis = `(x ${plusMinus(a)})(x ${plusMinus(-a)}) ${z} x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x`;
    const r = resNerovnici(zapis);
    if (r.druh !== 'interval' || r.hranice!.j > 12) continue;
    return nerPriklad(id, u, zapis, { napoveda: 'Umocni závorky podle vzorců (a ± b)² = a² ± 2ab + b² nebo roznásob (a + b)(a − b) = a² − b². Člen x² je pak na obou stranách stejný: odečti ho. Zbude lineární nerovnice.' });
  }
}

/** Která přirozená čísla jsou řešením? (pracovní list ZŠ Skýcov: 5x + 3 < 2x + 18 → 1, 2, 3, 4) */
function prirozena(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const z = r0.vyber(['<', '<='] as ZnakN[]);
    const druh = r0.cislo(0, 1);
    let zapis: string;
    if (druh === 0) {
      const a = r0.cislo(3, 7);
      const c = r0.cislo(1, a - 1);
      const b = r0.cislo(-6, 6);
      const d = r0.cislo(2, 25) + b;
      zapis = `${strana([[a, 1], [b, 0]])} ${z} ${strana([[c, 1], [d, 0]])}`;
    } else {
      const [p, q] = r0.vyber([[2, 3], [3, 4], [2, 5], [3, 2]] as const);
      const a = nenula(r0, -4, 4);
      const c = r0.cislo(1, 4);
      zapis = `(x ${plusMinus(a)})/${p} ${z} ${c} + x/${q}`;
    }
    const r = resNerovnici(zapis, { obor: 'N', zkouska: true });
    if (r.druh !== 'interval') continue;
    const sez = seznamCelych(r.mnozina, 'N');
    if (!sez || sez.length < 1 || sez.length > 7) continue;
    return priklad(id, u, {
      pokyn: 'Která přirozená čísla jsou řešením nerovnice? Napiš je všechna, oddělená středníkem.',
      zadaniTex: r.zadaniTex,
      zobrazeniTex: r.zadaniTex,
      odpoved: { typ: 'celaSeznam', hodnoty: sez },
      reseni: [{ reseni: r }],
      napoveda: 'Vyřeš nerovnici. Pak vypiš přirozená čísla 1, 2, 3, …, která do řešení patří. Pozor na hraniční číslo: patří do řešení jen u ≤.',
    });
  }
}

interface SlovniN {
  text: string;
  oznac: string;
  nerovnice: string;
  /** nejvíc / nejméně celých */
  hledam: 'max' | 'min';
  jednotka: string;
  /** zkouška v textu pro výsledek n a sousední číslo */
  kontrola: (n: number) => string;
  co: string;
}

const SLOVNI_N: ((r0: Rng) => SlovniN)[] = [
  // pracovní list ZŠ Skýcov: taxi, nástupní sazba a cena za km
  (r0) => {
    const n = r0.vyber([40, 50, 60]);
    const c = r0.vyber([24, 26, 28, 30, 35]);
    const M = n + c * r0.cislo(5, 20) + r0.cislo(0, c - 1);
    return {
      text: `Taxi účtuje nástupní sazbu ${n} Kč a ${c} Kč za každý ujetý kilometr. Máš ${M} Kč. Kolik celých kilometrů nejvýše můžeš ujet?`,
      oznac: `Počet kilometrů označ $x$. Jízda stojí $${c}x$ Kč za kilometry a $${n}$ Kč nástupní sazbu. Celkem nesmí stát víc než $${M}$ Kč:`,
      nerovnice: `${c}x + ${n} <= ${M}`,
      hledam: 'max',
      jednotka: 'km',
      co: 'kilometrů',
      kontrola: (k) => `Za $${k}$ km zaplatíš $${n} + ${c} \\cdot ${k} = ${n + c * k}$ Kč, to stačí. Za $${k + 1}$ km bys platil/a $${n} + ${c} \\cdot ${k + 1} = ${n + c * (k + 1)}$ Kč, to je víc než $${M}$ Kč.`,
    };
  },
  // výtah
  (r0) => {
    const N = r0.vyber([450, 500, 630, 800]);
    const m = r0.cislo(65, 95);
    const k = r0.vyber([18, 22, 25, 30, 35]);
    return {
      text: `Výtah uveze nejvýše ${N} kg. Stěhovák váží ${m} kg a veze krabice po ${k} kg. Kolik krabic nejvýše může naložit, když jede výtahem s nimi?`,
      oznac: `Počet krabic označ $x$. Krabice váží $${k}x$ kg a stěhovák $${m}$ kg. Dohromady to nesmí být víc než $${N}$ kg:`,
      nerovnice: `${k}x + ${m} <= ${N}`,
      hledam: 'max',
      jednotka: 'krabic',
      co: 'krabic',
      kontrola: (n) => `S $${n}$ krabicemi je náklad $${m} + ${k} \\cdot ${n} = ${m + k * n}$ kg, to výtah uveze. S $${n + 1}$ krabicemi by to bylo $${m + k * (n + 1)}$ kg, to je víc než $${N}$ kg.`,
    };
  },
  // pracovní list ZŠ Skýcov: průměr aspoň 80 bodů ze tří testů
  (r0) => {
    for (;;) {
      const p = r0.vyber([60, 70, 75, 80, 85]);
      const a = r0.cislo(50, 100);
      const b = r0.cislo(50, 100);
      const x = 3 * p - a - b;
      if (x < 30 || x > 100) continue;
      return {
        text: `Ze tří testů chce mít Eva průměr alespoň ${p} bodů. V prvních dvou testech získala ${a} a ${b} bodů. Kolik bodů nejméně musí získat ve třetím testu?`,
        oznac: `Počet bodů ve třetím testu označ $x$. Průměr $\\frac{${a} + ${b} + x}{3}$ má být alespoň $${p}$:`,
        nerovnice: `(${a} + ${b} + x)/3 >= ${p}`,
        hledam: 'min',
        jednotka: 'bodů',
        co: 'bodů',
        kontrola: (n) => `S $${n}$ body je průměr $\\frac{${a} + ${b} + ${n}}{3} = ${(a + b + n) / 3}$, to stačí. S $${n - 1}$ body by součet byl $${a + b + n - 1}$ a průměr menší než $${p}$.`,
      };
    }
  },
  // tarif s paušálem a bez něj
  (r0) => {
    for (;;) {
      const F = r0.vyber([90, 120, 150, 200]);
      const a = r0.vyber([1, 2, 3]);
      const b = a + r0.vyber([2, 3, 4]);
      if (F % (b - a) === 0 && r0.dalsi() < 0.5) continue;
      return {
        text: `Tarif A stojí ${F} Kč měsíčně a ${a} Kč za každou minutu hovoru. Tarif B nemá měsíční poplatek a stojí ${b} Kč za minutu. Od kolika celých minut hovoru za měsíc je tarif A levnější?`,
        oznac: `Počet minut označ $x$. Tarif A stojí $${a === 1 ? '' : a}x + ${F}$ Kč, tarif B $${b}x$ Kč. A má být levnější:`,
        nerovnice: `${a === 1 ? '' : a}x + ${F} < ${b}x`,
        hledam: 'min',
        jednotka: 'min',
        co: 'minut',
        kontrola: (n) => `Při $${n}$ minutách stojí A $${F} + ${a} \\cdot ${n} = ${F + a * n}$ Kč a B $${b} \\cdot ${n} = ${b * n}$ Kč, A je levnější. Při $${n - 1}$ minutách stojí A $${F + a * (n - 1)}$ Kč a B $${b * (n - 1)}$ Kč, A levnější není.`,
      };
    }
  },
  // úspory
  (r0) => {
    const U = r0.cislo(2, 20) * 50;
    const t = r0.vyber([80, 100, 120, 150, 200]);
    const C = U + t * r0.cislo(4, 15) - r0.cislo(0, t - 1);
    return {
      text: `Petr má našetřeno ${U} Kč a každý týden ušetří ${t} Kč. Na kolo potřebuje alespoň ${C} Kč. Kolik celých týdnů nejméně musí ještě šetřit?`,
      oznac: `Počet týdnů označ $x$. Za $x$ týdnů ušetří $${t}x$ Kč a k tomu má $${U}$ Kč. Celkem to má být alespoň $${C}$ Kč:`,
      nerovnice: `${t}x + ${U} >= ${C}`,
      hledam: 'min',
      jednotka: 'týdnů',
      co: 'týdnů',
      kontrola: (n) => `Po $${n}$ týdnech bude mít $${U} + ${t} \\cdot ${n} = ${U + t * n}$ Kč, to stačí. O týden dřív by měl jen $${U + t * (n - 1)}$ Kč, to je méně než $${C}$ Kč.`,
    };
  },
  // školní představení: vstupné a pronájem sálu
  (r0) => {
    const v = r0.vyber([40, 50, 60, 80]);
    const F = r0.cislo(20, 60) * 50;
    return {
      text: `Školní divadlo platí za pronájem sálu ${F} Kč. Vstupné je ${v} Kč. Kolik diváků nejméně musí přijít, aby vybrané vstupné bylo větší než nájem?`,
      oznac: `Počet diváků označ $x$. Vybere se $${v}x$ Kč a to má být víc než $${F}$ Kč:`,
      nerovnice: `${v}x > ${F}`,
      hledam: 'min',
      jednotka: 'diváků',
      co: 'diváků',
      kontrola: (n) => `Od $${n}$ diváků se vybere $${v} \\cdot ${n} = ${v * n}$ Kč, to je víc než $${F}$ Kč. Od $${n - 1}$ diváků by to bylo $${v * (n - 1)}$ Kč, to víc není.`,
    };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SLOVNI_N)(r0);
  const r = resNerovnici(s.nerovnice);
  if (r.druh !== 'interval') throw new Error(`${id}: ${s.nerovnice}`);
  const m: Mnozina = r.mnozina;
  if (m.typ !== 'interval') throw new Error(id);
  const h = r.hranice!;
  const hv = h.c / h.j;
  let n: number;
  if (s.hledam === 'max') n = m.doV && h.j === 1 ? h.c : Math.ceil(hv) - 1;
  else n = m.odV && h.j === 1 ? h.c : Math.floor(hv) + 1;
  const kroky: Krok[] = [{ popis: s.oznac, latex: r.zadaniTex }, ...r.kroky.filter((k) => !k.osaNer)];
  kroky.push({
    popis: `Počet ${s.co} je celé číslo.${h.j !== 1 ? ` Hranice je ${$(`${texCislo(h)} \\doteq ${(Math.round((h.c * 100) / h.j) / 100).toFixed(2).replace('.', '{,}')}`)}.` : ''} ${s.hledam === 'max' ? 'Největší' : 'Nejmenší'} celé číslo, pro které platí ${$(r.zaverTex.split(',\\quad')[0])}, je ${$(String(n))}.`,
  });
  kroky.push({ popis: `Ověř to v zadání. ${s.kontrola(n)}` });
  return priklad(id, u, {
    slovni: s.text,
    zadaniTex: r.zadaniTex,
    odpoved: { typ: 'cislo', hodnota: n },
    jednotka: s.jednotka,
    reseni: [{ reseni: { kroky, zadaniTex: r.zadaniTex, zaverTex: `\\text{${s.hledam === 'max' ? 'nejvýše' : 'nejméně'} } ${n}\\ \\text{${s.jednotka}}` } }],
    napoveda: '„Nejvýše“ a „nesmí být víc“ znamenají ≤, „alespoň“ znamená ≥, „víc než“ a „levnější než“ jsou ostré nerovnosti. Neznámou označ hledaný počet, sestav nerovnici a vyřeš ji. Počet musí být celé číslo: vyber z řešení největší nebo nejmenší celé číslo.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu =
  | 'slovy'
  | 'naInterval'
  | 'zOsy'
  | 'naOsu'
  | 'jeReseni'
  | 'jednaUprava'
  | 'dveUpravy'
  | 'zaporny'
  | 'obeStrany'
  | 'zavorky'
  | 'obor'
  | 'osaReseni'
  | 'zlomky'
  | 'desetinna'
  | 'kolik'
  | 'mocniny'
  | 'prirozena'
  | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { slovy, naInterval, zOsy, naOsu, jeReseni, jednaUprava },
  2: { dveUpravy, zaporny, obeStrany, zavorky, obor, osaReseni },
  3: { zlomky, desetinna, kolik, mocniny, prirozena, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['slovy', 0.18], ['naInterval', 0.16], ['zOsy', 0.16], ['naOsu', 0.16], ['jeReseni', 0.14], ['jednaUprava', 0.2]],
  2: [['dveUpravy', 0.16], ['zaporny', 0.22], ['obeStrany', 0.2], ['zavorky', 0.18], ['obor', 0.12], ['osaReseni', 0.12]],
  3: [['zlomky', 0.2], ['desetinna', 0.1], ['kolik', 0.15], ['mocniny', 0.12], ['prirozena', 0.13], ['slovni', 0.3]],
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
  return TYPY[uroven][typ]!(r0, `nr${uroven}-${typ}-${seed}`, uroven);
}

export type { Odpoved };
