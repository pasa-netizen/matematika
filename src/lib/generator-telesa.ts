// Generátor příkladů k tématu 2.21 (povrch a objem krychle a kvádru). Úrovně odpovídají metodické
// podpoře RVP ZV 2025:
//   Na začátku: objem krychlového tělesa pomocí jednotkových krychlí (MAT-MAT-002-ZV5-005, výchozí
//     bod 2. stupně), přiřazení tělesa a sítě, síť krychle (MAT-MAT-003-ZV9-008 Na začátku),
//     objem a povrch krychle a kvádru s celými čísly;
//   Na cestě: „Vypočítá povrch mnohostěnu.“ a „Vypočítá objem pravoúhlého hranolu.“
//     (MAT-MAT-002-ZV9-005) s desetinnými čísly a různými jednotkami, povrch bez víka, neznámá hrana;
//   Splněno: „Řeší úlohy včetně úloh z reálného světa, které zahrnují výpočet objemu pravoúhlého
//     hranolu.“ a povrchu (akvárium, bazén, nádrž, pískoviště, krabice, kostky, zvětšená krychle).
// Slovní úlohy vycházejí ze sbírek pro 6. ročník (bazén plněný hektolitry za minutu, nádrž bez víka,
// akvárium v litrech, voda pod okrajem) a z pracovního listu MADIMAT ZČU „Síť krychle“.

import type { Krok } from './zlomky.ts';
import { delR, kratR, r, rozvoj, strR, texR, textR, type R } from './mocniny-deseti.ts';
import { jednotka } from './jednotky.ts';
import type { Bod, Delka } from './obsahy.ts';
import {
  hranaKrychleObjemPostup,
  hranaKrychlePovrchPostup,
  kanon,
  krychlickyPostup,
  objemKrychlePostup,
  objemKvadruPostup,
  otoceni,
  polyomina,
  povrchKrychlePostup,
  povrchKvadruPostup,
  sitKrychlePostup,
  slozSit,
  vyskaKvadruPostup,
  type ObrazekT,
  type ReseniT,
} from './telesa.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Číslo n/10^d jako zápis do věty: „2,5“. */
const zd = (n: number, d = 0) => textR(r(n, 10 ** d));
/** Číslo n/10^d v LaTeXu: „2{,}5“. */
const zt = (n: number, d = 0) => texR(r(n, 10 ** d));
const Dd = (n: number, d: number, j: string): Delka => ({ x: r(n, 10 ** d), j: jednotka(j) });
const D = (n: number, j: string): Delka => Dd(n, 0, j);
const num = (x: R) => Number(x.c) / Number(x.j);

function odpV(res: ReseniT): Odpoved {
  const j = jednotka(res.jednotka!);
  return { typ: 'velicina', hodnota: strR(res.vysl), jednotka: j.id, tex: `${texR(res.vysl)}\\ ${j.tex}` };
}
const odpT = (x: R, t: string): Odpoved => ({ typ: 'velicina', hodnota: strR(x), jednotka: t, tex: `${texR(x)}\\ \\text{${t}}` });

/** Příklad s pokynem, výpočtem a obrázkem. */
function priklad(id: string, u: Uroven, res: ReseniT, pokyn: string, zobrazeniTex: string, napoveda: string, obrazek?: ObrazekT): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex, odpoved: odpV(res), reseni: [{ reseni: res }], jednotka: jednotka(res.jednotka!).text, obrazekTeleso: obrazek, napoveda };
}

/** Část řešení slovní úlohy, která není jedním vzorcem. */
function cast(kroky: Krok[], zaverTex: string, vysl: R, j: string | null): ReseniT {
  return { kroky, zadaniTex: '', zaverTex, vysl, jednotka: j };
}

/** Slovní úloha z několika částí; odpověď je výsledek poslední části, nebo zadaná. */
function slovniP(id: string, u: Uroven, text: string, casti: { nadpis?: string; reseni: ReseniT }[], napoveda: string, obrazek?: ObrazekT, odpoved?: { o: Odpoved; jednotka?: string }): Priklad {
  const posl = casti[casti.length - 1].reseni;
  return {
    id,
    uroven: u,
    slovni: text,
    zadaniTex: posl.zadaniTex,
    odpoved: odpoved?.o ?? odpV(posl),
    reseni: casti,
    jednotka: odpoved ? odpoved.jednotka : jednotka(posl.jednotka!).text,
    obrazekTeleso: obrazek,
    napoveda,
  };
}

/** Výsledek dělení: „= 7,5“, nebo „\doteq 7,33“. */
function rozvojHezky(x: R): string {
  const v = rozvoj(x);
  if (v && v.des.length <= 3) return `= ${texR(x)}`;
  return `\\doteq ${texR(r(Math.round(num(x) * 100), 100))}`;
}
/** Celé číslo zaokrouhlené nahoru (počet plechovek, balení). */
const nahoru = (x: R) => Number((x.c + x.j - 1n) / x.j);
const kusu = (n: number, t: [string, string, string]) => `${n} ${n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]}`;

function vyberTyp<T extends string>(rr: Rng, vahy: [T, number][], typ?: string): T {
  if (typ && vahy.some(([k]) => k === typ)) return typ as T;
  const t = rr.dalsi();
  let s = 0;
  for (const [k, v] of vahy) {
    s += v;
    if (t < s) return k;
  }
  return vahy[vahy.length - 1][0];
}

const JEDN = ['mm', 'cm', 'dm', 'm'];
const T = (j: string) => jednotka(j).tex;
/** Zadání výpočtu; čtyři údaje rozdělí na dva řádky, aby se vešly na telefon. */
const zob = (...casti: string[]) => (casti.length <= 2 ? casti.join(',\\quad ') : `\\begin{gathered} ${casti.slice(0, 2).join(',\\quad ')} \\\\ ${casti.slice(2).join(',\\quad ')} \\end{gathered}`);
const kv = (a: number, b: number, c: number, p: [string, string, string], dalsi: Partial<NonNullable<ObrazekT['kvadr']>> = {}): ObrazekT => ({ kvadr: { a, b, c, popisky: p, ...dalsi } });

const NAP_OBJEM = 'Objem kvádru: $V = a \\cdot b \\cdot c$ (obsah dna krát výška). Objem krychle: $V = a \\cdot a \\cdot a$. Výsledek je v krychlových jednotkách (cm³, m³).';
const NAP_POVRCH = 'Povrch je součet obsahů všech šesti stěn. Kvádr: $S = 2 \\cdot (a \\cdot b + a \\cdot c + b \\cdot c)$, krychle: $S = 6 \\cdot a \\cdot a$. Výsledek je ve čtverečních jednotkách (cm², m²).';

// ---------------------------------------------------------------------------
// Na začátku

function krychlicky(rr: Rng, id: string, u: Uroven): Priklad {
  const krychle = rr.dalsi() < 0.25;
  const a = krychle ? rr.cislo(2, 4) : rr.cislo(2, 6);
  const b = krychle ? a : rr.cislo(2, 4);
  const c = krychle ? a : rr.cislo(2, 4);
  const res = krychlickyPostup(a, b, c);
  return {
    id,
    uroven: u,
    pokyn: `${krychle ? 'Krychle' : 'Kvádr'} je postavený z krychliček s hranou 1 cm a je plný, i uvnitř. Z kolika krychliček se skládá?`,
    zadaniTex: res.zadaniTex,
    zobrazeniTex: '',
    odpoved: { typ: 'cislo', hodnota: a * b * c },
    reseni: [{ reseni: res }],
    jednotka: 'krychliček',
    obrazekTeleso: kv(a, b, c, ['', '', ''], { krychlicky: true }),
    napoveda: 'Spočítej krychličky ve spodní vrstvě (řada vpředu krát počet řad dozadu). Pak vynásob počtem vrstev.',
  };
}

let HEXOMINA: Bod[][] | null = null;
/** Náhodné šestimino: síť krychle, nebo šest čtverců, ze kterých krychle nejde složit. */
function sitKrychle(rr: Rng, id: string, u: Uroven): Priklad {
  HEXOMINA ??= polyomina(6);
  const chciSit = rr.dalsi() < 0.5;
  const kandidati = HEXOMINA.filter((p) => slozSit(p).jeSit === chciSit);
  let tvar = otoceni(rr.vyber(kandidati))[rr.cislo(0, 7)];
  const x0 = Math.min(...tvar.map((p) => p[0]));
  const y0 = Math.min(...tvar.map((p) => p[1]));
  // čísla čtverců po řádcích shora, zleva doprava
  tvar = tvar.map(([x, y]) => [x - x0, y - y0] as Bod).sort((p, q) => q[1] - p[1] || p[0] - q[0]);
  const res = sitKrychlePostup(tvar);
  return {
    id,
    uroven: u,
    pokyn: 'Dá se z těchto šesti čtverců složit krychle? Představ si, že je vystřihneš a skládáš podél hran.',
    zadaniTex: kanon(tvar),
    zobrazeniTex: '',
    odpoved: { typ: 'anoNe', ano: chciSit },
    reseni: [{ reseni: res }],
    obrazekTeleso: { sitKrychle: { bunky: tvar, popisky: tvar.map((_, i) => String(i + 1)) } },
    napoveda: 'Jeden čtverec je dno. Čtverce kolem něj se přiklopí jako stěny. Krychle se složí, když každá stěna (dno, víko, přední, zadní, levá, pravá) vyjde právě jednou. Čtyři čtverce kolem jednoho rohu (blok 2 × 2) sítí nikdy nejsou.',
  };
}

function objem(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(JEDN);
  if (rr.dalsi() < 0.35) {
    const a = rr.cislo(2, 10);
    const res = objemKrychlePostup(D(a, j));
    return priklad(id, u, res, 'Vypočítej objem krychle.', `a = ${a}\\ ${T(j)},\\quad V = \\;?`, NAP_OBJEM, kv(1, 1, 1, [`a = ${a} ${j}`, '', '']));
  }
  const a = rr.cislo(2, 12);
  const b = rr.cislo(2, 10);
  const c = rr.cislo(2, 10);
  const res = objemKvadruPostup(D(a, j), D(b, j), D(c, j));
  return priklad(id, u, res, 'Vypočítej objem kvádru.', zob(`a = ${a}\\ ${T(j)}`, `b = ${b}\\ ${T(j)}`, `c = ${c}\\ ${T(j)}`, `V = \\;?`), NAP_OBJEM, kv(a, b, c, [`a = ${a} ${j}`, `b = ${b} ${j}`, `c = ${c} ${j}`]));
}

function povrch(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(JEDN);
  if (rr.dalsi() < 0.35) {
    const a = rr.cislo(2, 12);
    const res = povrchKrychlePostup(D(a, j));
    return priklad(id, u, res, 'Vypočítej povrch krychle.', `a = ${a}\\ ${T(j)},\\quad S = \\;?`, NAP_POVRCH, kv(1, 1, 1, [`a = ${a} ${j}`, '', '']));
  }
  const a = rr.cislo(2, 12);
  const b = rr.cislo(2, 10);
  const c = rr.cislo(2, 10);
  const res = povrchKvadruPostup(D(a, j), D(b, j), D(c, j));
  return priklad(id, u, res, 'Vypočítej povrch kvádru.', zob(`a = ${a}\\ ${T(j)}`, `b = ${b}\\ ${T(j)}`, `c = ${c}\\ ${T(j)}`, `S = \\;?`), NAP_POVRCH, kv(a, b, c, [`a = ${a} ${j}`, `b = ${b} ${j}`, `c = ${c} ${j}`]));
}

// ---------------------------------------------------------------------------
// Na cestě

function desetinne(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const obj = rr.dalsi() < 0.5;
  if (rr.dalsi() < 0.3) {
    const a = rr.cislo(11, 49);
    const A = Dd(a, 1, j);
    const res = obj ? objemKrychlePostup(A) : povrchKrychlePostup(A);
    return priklad(id, u, res, `Vypočítej ${obj ? 'objem' : 'povrch'} krychle.`, `a = ${zt(a, 1)}\\ ${T(j)},\\quad ${obj ? 'V' : 'S'} = \\;?`, obj ? NAP_OBJEM : NAP_POVRCH, kv(1, 1, 1, [`a = ${zd(a, 1)} ${j}`, '', '']));
  }
  const a = rr.cislo(11, 95);
  const b = rr.cislo(2, 9);
  const c = rr.cislo(2, 12);
  const [A, B, C] = [Dd(a, 1, j), D(b, j), D(c, j)];
  const res = obj ? objemKvadruPostup(A, B, C) : povrchKvadruPostup(A, B, C);
  return priklad(
    id,
    u,
    res,
    `Vypočítej ${obj ? 'objem' : 'povrch'} kvádru.`,
    zob(`a = ${zt(a, 1)}\\ ${T(j)}`, `b = ${b}\\ ${T(j)}`, `c = ${c}\\ ${T(j)}`, `${obj ? 'V' : 'S'} = \\;?`),
    obj ? NAP_OBJEM : NAP_POVRCH,
    kv(a / 10, b, c, [`a = ${zd(a, 1)} ${j}`, `b = ${b} ${j}`, `c = ${c} ${j}`]),
  );
}

/** Hrany v různých jednotkách, nebo objem v litrech. */
function jednotky(rr: Rng, id: string, u: Uroven): Priklad {
  if (rr.dalsi() < 0.5) {
    // objem v litrech (rozměry v cm nebo dm)
    const cm = rr.dalsi() < 0.6;
    const a = cm ? rr.cislo(4, 12) * 5 : rr.cislo(2, 9);
    const b = cm ? rr.cislo(4, 8) * 5 : rr.cislo(2, 6);
    const c = cm ? rr.cislo(4, 10) * 5 : rr.cislo(2, 8);
    const j = cm ? 'cm' : 'dm';
    const res = objemKvadruPostup(D(a, j), D(b, j), D(c, j), { na: 'l' });
    return priklad(
      id,
      u,
      res,
      `Nádoba tvaru kvádru má vnitřní rozměry ${a} ${j}, ${b} ${j} a ${c} ${j}. Kolik litrů se do ní vejde?`,
      zob(`a = ${a}\\ ${T(j)}`, `b = ${b}\\ ${T(j)}`, `c = ${c}\\ ${T(j)}`, `V = \\;?\\ \\text{l}`),
      'Spočítej objem a převeď ho na litry. Litr je krychlový decimetr: $1\\ \\text{l} = 1\\ \\text{dm}^3 = 1\\,000\\ \\text{cm}^3$.',
      kv(a, b, c, [`a = ${a} ${j}`, `b = ${b} ${j}`, `c = ${c} ${j}`]),
    );
  }
  // hrany v různých jednotkách
  const obj = rr.dalsi() < 0.6;
  const [j1, j2] = rr.vyber([['m', 'dm'], ['dm', 'cm'], ['m', 'cm']] as [string, string][]);
  const k = j1 === 'm' && j2 === 'cm' ? 100 : 10;
  const a = rr.cislo(2, 6);
  let b = rr.cislo(3, Math.min(9 * k, 60));
  if (b % k === 0) b += 1;
  const c = rr.cislo(2, k === 100 ? 90 : 9);
  const [A, B, C] = [D(a, j1), D(b, j2), D(c, j2)];
  const res = obj ? objemKvadruPostup(A, B, C) : povrchKvadruPostup(A, B, C);
  return priklad(
    id,
    u,
    res,
    `Vypočítej ${obj ? 'objem' : 'povrch'} kvádru. Pozor na jednotky. Výsledek napiš v ${obj ? `${j2}³` : `${j2}²`}.`,
    zob(`a = ${a}\\ ${T(j1)}`, `b = ${b}\\ ${T(j2)}`, `c = ${c}\\ ${T(j2)}`, `${obj ? 'V' : 'S'} = \\;?`),
    'Nejdřív převeď všechny hrany na stejnou jednotku, teprve pak násob.',
    kv(a * k, b, c, [`a = ${a} ${j1}`, `b = ${b} ${j2}`, `c = ${c} ${j2}`]),
  );
}

function bezVika(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const a = rr.cislo(3, 12);
  const b = rr.cislo(2, a);
  const c = rr.cislo(2, 10);
  const res = povrchKvadruPostup(D(a, j), D(b, j), D(c, j), { bezVika: true });
  const co = j === 'm' ? 'Nádrž' : j === 'dm' ? 'Akvárium' : 'Krabička';
  return priklad(
    id,
    u,
    res,
    `${co} tvaru kvádru nemá víko. Dno má rozměry a, b, výška je c. Kolik ${j}² materiálu je na ${co.toLowerCase() === 'nádrž' ? 'ni' : co === 'Akvárium' ? 'něj' : 'ni'} potřeba?`,
    zob(`a = ${a}\\ ${T(j)}`, `b = ${b}\\ ${T(j)}`, `c = ${c}\\ ${T(j)}`, `S = \\;?`),
    'Bez víka má nádoba jen pět stěn: dno jednou, přední a zadní stěnu ($a \\cdot c$) a obě boční ($b \\cdot c$) dvakrát.',
    kv(a, b, c, [`a = ${a} ${j}`, `b = ${b} ${j}`, `c = ${c} ${j}`], { bezVika: true }),
  );
}

function zpet(rr: Rng, id: string, u: Uroven): Priklad {
  const j = rr.vyber(['cm', 'dm', 'm']);
  const t = rr.cislo(0, 2);
  if (t === 0) {
    const a = rr.cislo(2, 12);
    const b = rr.cislo(2, 10);
    const c = rr.cislo(2, 12);
    const res = vyskaKvadruPostup({ x: r(a * b * c), j: jednotka(`${j}3`) }, D(a, j), D(b, j));
    return priklad(id, u, res, 'Kvádr má objem V a dno s rozměry a, b. Jak je vysoký?', zob(`V = ${a * b * c}\\ ${T(`${j}3`)}`, `a = ${a}\\ ${T(j)}`, `b = ${b}\\ ${T(j)}`, `c = \\;?`), 'Objem je obsah dna krát výška. Výšku dostaneš dělením: $c = V : (a \\cdot b)$.', kv(a, b, c, [`a = ${a} ${j}`, `b = ${b} ${j}`, 'c = ?']));
  }
  const a = rr.cislo(2, 10);
  if (t === 1) {
    const res = hranaKrychleObjemPostup({ x: r(a * a * a), j: jednotka(`${j}3`) });
    return priklad(id, u, res, 'Krychle má objem V. Jak dlouhá je její hrana?', `V = ${a * a * a}\\ ${T(`${j}3`)},\\quad a = \\;?`, 'Hledáš číslo, které vynásobené třikrát samo sebou dá objem. Pomůže tabulka třetích mocnin: 8, 27, 64, 125, 216, 343, 512, 729, 1 000.', kv(1, 1, 1, ['a = ?', '', '']));
  }
  const res = hranaKrychlePovrchPostup({ x: r(6 * a * a), j: jednotka(`${j}2`) });
  return priklad(id, u, res, 'Krychle má povrch S. Jak dlouhá je její hrana?', `S = ${6 * a * a}\\ ${T(`${j}2`)},\\quad a = \\;?`, 'Povrch tvoří šest stejných čtverců. Vyděl povrch šesti, dostaneš obsah jedné stěny. Hrana je číslo, které vynásobené samo sebou dá obsah stěny.', kv(1, 1, 1, ['a = ?', '', '']));
}

// ---------------------------------------------------------------------------
// Splněno: slovní úlohy

const SLOVNI: Gen[] = [
  // akvárium: kolik litrů vody, hladina pod okrajem
  (rr, id, u) => {
    const a = rr.cislo(8, 24) * 5;
    const b = rr.cislo(5, 10) * 5;
    const c = rr.cislo(7, 14) * 5;
    const pod = rr.vyber([0, 5, 5, 10]);
    const h = c - pod;
    const res = objemKvadruPostup(D(a, 'cm'), D(b, 'cm'), D(h, 'cm'), { na: 'l' });
    return slovniP(
      id,
      u,
      `Akvárium tvaru kvádru má dno ${a} cm × ${b} cm a je ${c} cm vysoké. ${pod ? `Voda v něm sahá ${pod} cm pod horní okraj.` : 'Je naplněné až po okraj.'} Kolik litrů vody je v akváriu?`,
      [{ nadpis: pod ? `Voda tvoří kvádr s dnem akvária a s výškou hladiny ${c} − ${pod} = ${h} cm.` : 'Voda vyplní celý kvádr.', reseni: res }],
      'Objem vody je obsah dna krát výška hladiny. Objem v cm³ převeď na litry: $1\\ \\text{l} = 1\\,000\\ \\text{cm}^3$.',
      kv(a, b, c, [`${a} cm`, `${b} cm`, `${c} cm`], { voda: h, vodaText: pod ? `${h} cm` : undefined }),
    );
  },
  // bazén: objem v hektolitrech a doba napouštění (sbírka úloh pro 6. ročník)
  (rr, id, u) => {
    const a = rr.cislo(4, 12);
    const b = rr.cislo(2, 6);
    const c = rr.vyber([10, 12, 15, 16, 18, 20]);
    const V = a * b * c; // v hl (a · b · c/10 m³ = a · b · c hl)
    const delitele = [2, 3, 4, 5, 6, 8, 10, 12, 15].filter((q) => V % q === 0);
    const q = rr.vyber(delitele.length ? delitele : [1]);
    const res = objemKvadruPostup(D(a, 'm'), D(b, 'm'), Dd(c, 1, 'm'), { na: 'hl' });
    const min = V / q;
    const druha = cast([{ popis: `Každou minutu přiteče ${q} hl. Počet minut zjistíš dělením:`, latex: `${V} : ${q} = ${min}` }], `${V} : ${q} = ${min}\\ \\text{min}`, r(min), null);
    return slovniP(
      id,
      u,
      `Bazén tvaru kvádru je ${a} m dlouhý, ${b} m široký a ${zd(c, 1)} m hluboký. Kolik minut bude trvat jeho napuštění, když každou minutu přiteče ${q} hl vody?`,
      [{ nadpis: 'Nejdřív objem bazénu v hektolitrech.', reseni: res }, { nadpis: 'Pak doba napouštění.', reseni: druha }],
      'Spočítej objem v m³ a převeď ho na hektolitry ($1\\ \\text{m}^3 = 10\\ \\text{hl}$). Pak vyděl přítokem za minutu.',
      kv(a, b, c / 10, [`${a} m`, `${b} m`, `${zd(c, 1)} m`]),
      { o: odpT(r(min), 'min'), jednotka: 'min' },
    );
  },
  // nátěr nádrže bez víka zevnitř: povrch a plechovky
  (rr, id, u) => {
    const a = rr.cislo(3, 8);
    const b = rr.cislo(2, a);
    const c = rr.cislo(1, 3);
    const naL = rr.vyber([4, 5, 6, 8]);
    const pl = rr.vyber([1, 2, 5]);
    const res = povrchKvadruPostup(D(a, 'm'), D(b, 'm'), D(c, 'm'), { bezVika: true });
    const S = res.vysl;
    const l = delR(S, r(naL));
    const n = nahoru(delR(l, r(pl)));
    const druha = cast(
      [
        { popis: `Jeden litr barvy stačí na ${naL} m²:`, latex: `${texR(S)} : ${naL} ${rozvojHezky(l)}` },
        { popis: `Barva se prodává v plechovkách po ${pl} l. Počet plechovek zaokrouhli nahoru, aby barva nechyběla:`, latex: `${rozvojHezky(l).startsWith('=') ? texR(l) : `${texR(S)} : ${naL}`} : ${pl} ${rozvojHezky(delR(l, r(pl)))}` },
      ],
      `\\text{${kusu(n, ['plechovka', 'plechovky', 'plechovek'])}}`,
      r(n),
      null,
    );
    return slovniP(
      id,
      u,
      `Nádrž tvaru kvádru bez víka má dno ${a} m × ${b} m a je ${c} m hluboká. Zevnitř ji natřeme barvou, 1 litr barvy stačí na ${naL} m². Barva se prodává v plechovkách po ${pl} l. Kolik plechovek musíme koupit?`,
      [{ nadpis: 'Natírá se dno a čtyři stěny, víko nádrž nemá.', reseni: res }, { nadpis: 'Pak barva a plechovky.', reseni: druha }],
      'Spočítej povrch bez víka: dno jednou, stěny $a \\cdot c$ a $b \\cdot c$ dvakrát. Vyděl plochou na 1 litr a pak obsahem plechovky. Zaokrouhli nahoru.',
      kv(a, b, c, [`${a} m`, `${b} m`, `${c} m`], { bezVika: true }),
      { o: { typ: 'cislo', hodnota: n }, jednotka: 'plechovek' },
    );
  },
  // polepení krabice papírem
  (rr, id, u) => {
    const a = rr.cislo(15, 40);
    const b = rr.cislo(10, a);
    const c = rr.cislo(5, 25);
    const res = povrchKvadruPostup(D(a, 'cm'), D(b, 'cm'), D(c, 'cm'), { na: 'dm2' });
    return slovniP(
      id,
      u,
      `Krabice tvaru kvádru má rozměry ${a} cm, ${b} cm a ${c} cm. Kolik dm² papíru je potřeba na polepení celé krabice, když nepočítáme s přesahy?`,
      [{ nadpis: 'Papír pokryje všech šest stěn, potřebujeme povrch. Výsledek převedeme na dm²: $1\\ \\text{dm}^2 = 100\\ \\text{cm}^2$.', reseni: res }],
      'Spočítej povrch kvádru v cm² a vyděl ho stem: $1\\ \\text{dm}^2 = 100\\ \\text{cm}^2$.',
      kv(a, b, c, [`${a} cm`, `${b} cm`, `${c} cm`]),
    );
  },
  // zvětšená hrana krychle: povrch k², objem k³
  (rr, id, u) => {
    const k = rr.vyber([2, 3, 4]);
    const a = rr.cislo(1, 5);
    const obj = rr.dalsi() < 0.6;
    const ka = k * a;
    const [m1, m2] = obj ? [a * a * a, ka * ka * ka] : [6 * a * a, 6 * ka * ka];
    const res = cast(
      obj
        ? [
            { popis: 'Objem původní krychle:', latex: `${a} \\cdot ${a} \\cdot ${a} = ${m1}` },
            { popis: `Nová krychle má hranu ${k}krát delší:`, latex: `${k} \\cdot ${a} = ${ka}` },
            { popis: 'Objem nové krychle:', latex: `${ka} \\cdot ${ka} \\cdot ${ka} = ${m2}` },
            { popis: `Kolikrát je větší? Vyděl objemy. Do nové krychle se vejde ${k} · ${k} · ${k} původních (${k} vrstvy po ${k} · ${k}):`, latex: `${m2} : ${m1} = ${k ** 3} = ${k} \\cdot ${k} \\cdot ${k}` },
          ]
        : [
            { popis: 'Povrch původní krychle:', latex: `6 \\cdot ${a} \\cdot ${a} = ${m1}` },
            { popis: `Nová krychle má hranu ${k}krát delší:`, latex: `${k} \\cdot ${a} = ${ka}` },
            { popis: 'Povrch nové krychle:', latex: `6 \\cdot ${ka} \\cdot ${ka} = ${m2}` },
            { popis: `Kolikrát je větší? Vyděl povrchy. Každá stěna je čtverec se ${k}krát delší stranou, má proto ${k} · ${k}krát větší obsah:`, latex: `${m2} : ${m1} = ${k * k} = ${k} \\cdot ${k}` },
          ],
      `${m2} : ${m1} = ${obj ? k ** 3 : k * k}`,
      r(obj ? k ** 3 : k * k),
      null,
    );
    return slovniP(
      id,
      u,
      `Krychle má hranu ${a} cm. Druhá krychle má hranu ${k}krát delší. Kolikrát větší ${obj ? 'objem' : 'povrch'} má druhá krychle?`,
      [{ reseni: res }],
      `Spočítej ${obj ? 'objem' : 'povrch'} obou krychlí a vyděl je. Pozor: ${obj ? 'objem' : 'povrch'} se nezvětší jen ${k}krát.`,
      kv(1, 1, 1, [`${a} cm`, '', '']),
      { o: { typ: 'cislo', hodnota: obj ? k ** 3 : k * k } },
    );
  },
  // kostky do krabice
  (rr, id, u) => {
    const k = rr.vyber([2, 3, 4, 5]);
    const [na, nb, nc] = [rr.cislo(2, 8), rr.cislo(2, 6), rr.cislo(2, 5)];
    const [a, b, c] = [na * k, nb * k, nc * k];
    const n = na * nb * nc;
    const res = cast(
      [
        { popis: `Kolik kostek se vejde podél délky ${a} cm:`, latex: `${a} : ${k} = ${na}` },
        { popis: `podél šířky ${b} cm a výšky ${c} cm:`, latex: `${b} : ${k} = ${nb} \\qquad ${c} : ${k} = ${nc}` },
        { popis: `V jedné vrstvě je ${na} · ${nb} kostek a vrstev je ${nc}:`, latex: `${na} \\cdot ${nb} \\cdot ${nc} = ${n}` },
        { popis: 'Kontrola objemy: objem krabice vyděl objemem jedné kostky.', latex: `(${a} \\cdot ${b} \\cdot ${c}) : (${k} \\cdot ${k} \\cdot ${k}) = ${a * b * c} : ${k ** 3} = ${n}` },
      ],
      `\\text{${kusu(n, ['kostka', 'kostky', 'kostek'])}}`,
      r(n),
      null,
    );
    return slovniP(
      id,
      u,
      `Krabice tvaru kvádru má vnitřní rozměry ${a} cm × ${b} cm × ${c} cm. Kolik kostek s hranou ${k} cm se do ní vejde, když je skládáme těsně k sobě?`,
      [{ reseni: res }],
      'Zjisti, kolik kostek se vejde podél každé hrany krabice, a tři čísla vynásob. Stejně to vyjde, když objem krabice vydělíš objemem jedné kostky.',
      kv(na, nb, nc, [`${a} cm`, `${b} cm`, `${c} cm`], { krychlicky: true }),
      { o: { typ: 'cislo', hodnota: n }, jednotka: 'kostek' },
    );
  },
  // písek do pískoviště
  (rr, id, u) => {
    const a = rr.cislo(2, 5);
    const b = rr.cislo(2, a);
    const h = rr.vyber([20, 25, 30, 40, 50]);
    const cena = rr.vyber([400, 500, 600, 750, 800]);
    const res = objemKvadruPostup(D(a, 'm'), D(b, 'm'), Dd(h, 2, 'm'), { predtim: [{ popis: 'Délky dna jsou v metrech, výšku převeď také na metry. Objem pak vyjde rovnou v m³:', latex: `${h}\\ \\text{cm} = ${zt(h, 2)}\\ \\text{m}` }] });
    const Vm = res.vysl;
    const Kc = kratR(Vm, r(cena));
    const druha = cast([{ popis: `Jeden m³ písku stojí ${cena} Kč:`, latex: `${texR(Vm)} \\cdot ${cena} = ${texR(Kc)}` }], `${texR(Vm)} \\cdot ${cena} = ${texR(Kc)}\\ \\text{Kč}`, Kc, null);
    return slovniP(
      id,
      u,
      `Pískoviště tvaru obdélníku ${a} m × ${b} m chceme zasypat pískem do výšky ${h} cm. Kolik zaplatíme, když 1 m³ písku stojí ${cena} Kč?`,
      [{ nadpis: 'Písek tvoří kvádr. Nejdřív jeho objem.', reseni: res }, { nadpis: 'Pak cena.', reseni: druha }],
      `Výšku převeď na metry (${h} cm = ${zd(h, 2)} m), pak objem vyjde rovnou v m³. Vynásob ho cenou za 1 m³.`,
      kv(a, b, h / 100, [`${a} m`, `${b} m`, `${h} cm`]),
      { o: odpT(Kc, 'Kč'), jednotka: 'Kč' },
    );
  },
  // kámen v akváriu: o kolik stoupne hladina
  (rr, id, u) => {
    const a = rr.cislo(6, 12) * 5;
    const b = rr.cislo(4, 8) * 5;
    const h = rr.cislo(1, 4);
    const res = objemKvadruPostup(D(a, 'cm'), D(b, 'cm'), D(h, 'cm'), {
      uvod: 'Kámen vytlačil vodu: objem kamene je stejný jako objem vody nad původní hladinou. Ta voda tvoří kvádr s dnem akvária a výškou, o kterou hladina stoupla:',
    });
    return slovniP(
      id,
      u,
      `Akvárium má dno ${a} cm × ${b} cm. Když do něj ponoříme kámen, hladina stoupne o ${h} cm. Jaký objem má kámen v cm³?`,
      [{ reseni: res }],
      'Kámen zabere místo vody. Objem kamene je objem kvádru s dnem akvária a výškou, o kterou stoupla hladina.',
      kv(a, b, 25, [`${a} cm`, `${b} cm`, ''], { voda: 15 + h, vodaText: `+ ${h} cm` }),
    );
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

/** Neznámá hrana ze slovní úlohy: výška akvária z objemu v litrech, hrana krychlové nádrže. */
function zpetSlovni(rr: Rng, id: string, u: Uroven): Priklad {
  if (rr.dalsi() < 0.6) {
    const a = rr.cislo(6, 16) * 5;
    const b = rr.cislo(4, 8) * 5;
    const c = rr.cislo(4, 12) * 5;
    const l = r(a * b * c, 1000);
    const res = vyskaKvadruPostup({ x: l, j: jednotka('l') }, D(a, 'cm'), D(b, 'cm'));
    return slovniP(
      id,
      u,
      `Do akvária s dnem ${a} cm × ${b} cm jsme nalili ${textR(l)} litrů vody. Jak vysoko sahá voda?`,
      [{ nadpis: 'Voda tvoří kvádr. Známe jeho objem a dno, hledáme výšku. Litr je krychlový decimetr, $1\\ \\text{l} = 1\\,000\\ \\text{cm}^3$.', reseni: res }],
      'Objem v litrech převeď na cm³ ($1\\ \\text{l} = 1\\,000\\ \\text{cm}^3$) a vyděl obsahem dna.',
      kv(a, b, c + 10, [`${a} cm`, `${b} cm`, ''], { voda: c, vodaText: '?' }),
    );
  }
  const a = rr.cislo(5, 15);
  const res = hranaKrychleObjemPostup({ x: r(a * a * a), j: jednotka('l') });
  return slovniP(
    id,
    u,
    `Nádrž tvaru krychle pojme přesně ${textR(r(a * a * a))} litrů vody. Jak dlouhá je její hrana v decimetrech?`,
    [{ nadpis: 'Litr je krychlový decimetr, objem je tedy v dm³ a hrana vyjde v dm.', reseni: res }],
    'Hledáš číslo, které vynásobené třikrát samo sebou dá objem v dm³.',
    kv(1, 1, 1, ['a = ?', '', '']),
  );
}

// ---------------------------------------------------------------------------
// Typy a úrovně

type Tabulka = Record<Uroven, [string, number, Gen][]>;

const TAB: Tabulka = {
  1: [
    ['krychlicky', 0.25, krychlicky],
    ['sit', 0.2, sitKrychle],
    ['objem', 0.3, objem],
    ['povrch', 0.25, povrch],
  ],
  2: [
    ['desetinne', 0.25, desetinne],
    ['jednotky', 0.3, jednotky],
    ['bezVika', 0.2, bezVika],
    ['zpet', 0.25, zpet],
  ],
  3: [
    ['zpet', 0.2, zpetSlovni],
    ['slovni', 0.8, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi(); // první číslo z blízkých semínek bývá podobné
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `kk${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy: typy podle úrovní. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
