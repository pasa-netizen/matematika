// Generátor příkladů k tématu 2.39 (goniometrické funkce ostrého úhlu). Téma je rozšíření, RVP ZV
// 2025 k němu nemá očekávaný výsledek učení. Úrovně proto drží stejnou logiku jako u ostatních témat:
//   Na začátku: protilehlá a přilehlá odvěsna, funkce jako poměr stran, hodnota funkce z délek
//     stran, volba funkce, hodnota na kalkulačce;
//   Na cestě: strana z úhlu (násobení i dělení), úhel ze dvou stran, druhý ostrý úhel, úhel
//     z hodnoty na kalkulačce;
//   Splněno: rovnoramenný trojúhelník, obsah ze dvou stran a úhlu, stoupání v procentech,
//     tvrzení, slovní úlohy (stín, věž, drak, žebřík, lanovka, loď, střecha, letadlo).
// Čísla jsou vybraná tak, aby stejný výsledek vyšel i s hodnotou funkce zaokrouhlenou na čtyři
// desetinná místa (kdo počítá s tabulkou nebo s opsaným číslem, dostane totéž).

import type { Krok } from './zlomky.ts';
import {
  FCE,
  NAZEV_FCE,
  NAZEV_ROLE,
  POMER,
  ROLE,
  cislo,
  fceStran,
  hodnotaF,
  hodnotaPostup,
  jmena,
  kalkulackaPostup,
  naMista,
  obsahPostup,
  pojmenujPostup,
  presnaF,
  recky,
  rovnoramennyPostup,
  stoupaniPostup,
  stranaPostup,
  textL,
  texUhel,
  uhelPostup,
  uhelZPomeru,
  zaokrF,
  zpetPostup,
  type Fce,
  type Jmena,
  type ObrazekG,
  type PresnostU,
  type ReseniG,
  type Role,
} from './goniometrie.ts';
import { odpU, volba, vyberTyp, zamichej } from './generator-shodnost.ts';
import { jednotka } from './jednotky.ts';
import { STUPEN, type RadaUhlu } from './uhly.ts';
import { delR, plusR, porovnejR, r, rovnaR, strR, texR, texZlomek, textR, type R } from './mocniny-deseti.ts';
import type { Odpoved, Priklad, RadaHodnoty, RadaOdpovedi, ReseniZobrazeni, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;
type Gen = (rr: Rng, id: string, u: Uroven) => Priklad;

// ---------------------------------------------------------------------------
// Pomocné

const vlastni = (kroky: Krok[], zaverTex: string): ReseniZobrazeni => ({ kroky, zadaniTex: '', zaverTex });

function priklad(id: string, u: Uroven, res: ReseniZobrazeni, pokyn: string, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekG, j?: string): Priklad {
  return { id, uroven: u, pokyn, zadaniTex: res.zadaniTex, zobrazeniTex: '', odpoved, reseni: [{ reseni: res }], obrazekGon: obrazek, napoveda, jednotka: j };
}
function slovniP(id: string, u: Uroven, text: string, res: ReseniZobrazeni, odpoved: Odpoved, napoveda: string, obrazek?: ObrazekG, j?: string): Priklad {
  return { id, uroven: u, slovni: text, zadaniTex: res.zadaniTex, odpoved, reseni: [{ reseni: res }], obrazekGon: obrazek, napoveda, jednotka: j };
}

const texJ = (j: string) => (/[²³]$/.test(j) ? `\\text{${j.slice(0, -1)}}^${j.endsWith('²') ? 2 : 3}` : j === '%' ? '\\%' : `\\text{${j}}`);
const rad = (x: number) => (x * Math.PI) / 180;

const RADIANY = 'Tohle vyjde, když kalkulačka počítá v radiánech. Přepni ji na stupně (DEG) a zkus sin 30, musí vyjít 0,5.';

/** Délka zaokrouhlená na d míst; rady jen k jiným kladným hodnotám. */
function odpZ(v: { vysl: R; cele: number }, d: number, j: string, rady: [number, string][] = []): Odpoved {
  const mez = 0.5 * 10 ** -d + 1e-9;
  const rd: RadaOdpovedi[] = [];
  for (const [h, zprava] of rady) {
    if (!Number.isFinite(h) || h <= 0 || h > 1e6) continue;
    const z = zaokrF(h, d);
    // rada nesmí zasáhnout správnou hodnotu ani jinou radu
    if (z.c <= 0n || Math.abs(cislo(z) - cislo(v.vysl)) < 4 * mez || rd.some((x) => Math.abs(Number(x.hodnota) - cislo(z)) < 2.1 * mez)) continue;
    rd.push({ hodnota: strR(z), zprava, tolerance: strR(r(5, BigInt(10 ** (d + 1)))) });
  }
  const presne = Math.abs(cislo(v.vysl) - v.cele) < 1e-9;
  return { typ: 'velicina', hodnota: strR(v.vysl), jednotka: j, tex: `${texR(v.vysl)}\\ ${texJ(j)}`, rady: rd.length ? rd : undefined, zaokrouhleno: presne ? undefined : { cele: v.cele, mist: d } };
}

/** Úhel zaokrouhlený na celé stupně nebo na desetiny. */
function odpUhel(res: ReseniG, p: PresnostU, rady: RadaUhlu[] = []): Odpoved {
  const krok = p === 'desetiny' ? STUPEN / 10 : STUPEN;
  const s = res.uhel!;
  const ok = rady.map((x) => ({ ...x, s: Math.round(x.s / krok) * krok })).filter((x) => x.s > 0 && x.s < 180 * STUPEN && Math.abs(x.s - s) > krok * 1.01);
  const unik = ok.filter((x, i) => ok.findIndex((y) => y.s === x.s) === i);
  return {
    typ: 'uhel',
    s,
    tvar: p === 'desetiny' ? 'desetinne' : 'stupne',
    tex: texUhel(s, p),
    rady: unik.length ? unik : undefined,
    zaokrouhleno: Math.abs(res.uhelCele! - s) < 1e-6 ? undefined : { cele: res.uhelCele!, krok },
  };
}

/** Vyjde délka stejně i s hodnotou funkce zaokrouhlenou na čtyři místa a neleží na hraně zaokrouhlení? */
function stabilni(f: Fce, s: number, x: number, krat: boolean, d: number): boolean {
  const h = hodnotaF(f, s);
  const V = (q: number) => (krat ? x * q : x / q) * 10 ** d;
  const h4 = Math.round(h * 1e4) / 1e4;
  const c = V(h);
  return Math.round(c) === Math.round(V(h4)) && Math.abs((c % 1) - 0.5) > 0.04;
}
/** Úhel neleží na hraně zaokrouhlení a vyjde i z poměru zaokrouhleného na čtyři místa. */
function stabilniUhel(f: Fce, pomer: R, p: PresnostU): boolean {
  const krok = p === 'desetiny' ? STUPEN / 10 : STUPEN;
  const u = uhelZPomeru(f, pomer, p);
  if (u.presny) return true;
  const u4 = uhelZPomeru(f, zaokrF(cislo(pomer), 4), p);
  return u4.s === u.s && Math.abs(((u.cele / krok) % 1) - 0.5) > 0.06;
}

/** Rady k délce: opačná operace, jiná funkce, radiány. */
function radyStrany(f: Fce, s: number, x: number, krat: boolean, posun = 0): [number, string][] {
  const h = hodnotaF(f, s);
  const d = s / STUPEN;
  const V = (q: number) => (krat ? x * q : x / q) + posun;
  const rady: [number, string][] = [[(krat ? x / h : x * h) + posun, krat ? 'Dělil/a jsi, ale neznámá je v čitateli. Vyjádři ji násobením.' : 'Násobil/a jsi, ale neznámá je ve jmenovateli. Vyjádři ji dělením.']];
  for (const g of FCE) {
    if (g === f) continue;
    const rozdil = f === 'tg' ? 'Spojuješ dvě odvěsny, potřebuješ tangens.' : f === 'sin' ? 'V úloze je protilehlá odvěsna a přepona, potřebuješ sinus.' : 'V úloze je přilehlá odvěsna a přepona, potřebuješ kosinus.';
    rady.push([V(hodnotaF(g, s)), `Použil/a jsi ${NAZEV_FCE[g]}. ${rozdil}`]);
  }
  rady.push([V(f === 'sin' ? Math.sin(d) : f === 'cos' ? Math.cos(d) : Math.tan(d)), RADIANY]);
  return rady;
}
/** Rady k úhlu: druhý ostrý úhel, jiná funkce. */
function radyUhlu(f: Fce, pomer: R): RadaUhlu[] {
  const x = cislo(pomer);
  const st = (g: Fce, y: number) => (g === 'sin' ? Math.asin(y) : g === 'cos' ? Math.acos(y) : Math.atan(y)) * (180 / Math.PI) * STUPEN;
  const rady: RadaUhlu[] = [{ s: 90 * STUPEN - st(f, x), zprava: 'To je druhý ostrý úhel. Zkontroluj, která odvěsna leží proti hledanému úhlu.' }];
  for (const g of FCE) if (g !== f && (g === 'tg' || x < 1)) rady.push({ s: st(g, x), zprava: `Použil/a jsi ${NAZEV_FCE[g]}. V úloze je ${NAZEV_ROLE[POMER[f][0]][0]} a ${NAZEV_ROLE[POMER[f][1]][0]}, to je ${NAZEV_FCE[f]}.` });
  return rady.filter((q) => Number.isFinite(q.s));
}

const TROJICE: [number, number, number][] = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29],
];

/** Vrcholy: s úhlem, druhý ostrý, pravý. Na lehčí úrovni častěji obvyklé C s pravým úhlem. */
const vrcholy = (rr: Rng, vse = true): string => {
  const x = rr.dalsi();
  if (!vse || x < 0.45) return rr.vyber(['ABC', 'BAC']);
  return rr.vyber(['ACB', 'CAB', 'BCA', 'CBA', 'KLM', 'LKM', 'MKL', 'KML', 'LMK', 'MLK']);
};
const poloha = (rr: Rng) => ({ otoceni: rr.vyber([0, 0, 0, 90, 180, 270, 20, 340]), zrcadlo: rr.dalsi() < 0.5 });
const jm = (v: string) => ({ prot: v[0].toLowerCase(), pril: v[1].toLowerCase(), prep: v[2].toLowerCase() });
const uhelJm = (v: string) => `$${jmena(v).uhel}$`;
const DELKY = ['cm', 'cm', 'dm', 'm'];
const D = (x: number) => (Number.isInteger(x) ? r(x) : r(Math.round(x * 10), 10));

// ---------------------------------------------------------------------------
// Na začátku

/** Která strana je protilehlá, přilehlá odvěsna a přepona. */
const strany: Gen = (rr, id, u) => {
  const v = vrcholy(rr);
  const k = rr.vyber(['prot', 'prot', 'pril', 'pril', 'prep'] as Role[]);
  const J = jm(v);
  const alfa = rr.cislo(28, 60);
  const res = pojmenujPostup(k, jmena(v), v[2], J[k]);
  return priklad(id, u, res, `Která strana trojúhelníku je ${k === 'prep' ? 'přepona' : `${NAZEV_ROLE[k][0]} k úhlu ${uhelJm(v)}`}?`, volba([J.prot, J.pril, J.prep].sort(), J[k]), 'Najdi pravý úhel, proti němu je přepona. Protilehlá odvěsna leží naproti úhlu, přilehlá se ho dotýká.', {
    druh: 'troj',
    alfa,
    strany: J,
    uhly: [recky(v[0])],
    vrcholy: v,
    ...poloha(rr),
  });
};

/** Funkce jako poměr stran: sin α = a/c. */
const pomer: Gen = (rr, id, u) => {
  const v = vrcholy(rr);
  const f = rr.vyber(FCE);
  const J = jm(v);
  const [c, m] = POMER[f];
  const z = (a: Role, b: Role) => `${J[a]}/${J[b]}`;
  const spravne = z(c, m);
  const dalsi = zamichej(rr, [z(m, c), ...FCE.filter((g) => g !== f).map((g) => z(...POMER[g]))]);
  const res = vlastni(
    [
      ...pojmenujPostup(c, jmena(v), v[2]).kroky,
      { popis: `${NAZEV_FCE[f][0].toUpperCase()}${NAZEV_FCE[f].slice(1)} je poměr ${NAZEV_ROLE[c][1]} a ${NAZEV_ROLE[m][1]}:`, latex: `\\${f} ${jmena(v).uhel} = \\frac{${J[c]}}{${J[m]}}` },
    ],
    `\\text{${spravne}}`,
  );
  return priklad(id, u, res, `Čemu se rovná $\\${f} ${jmena(v).uhel}$?`, volba(zamichej(rr, [spravne, ...dalsi]), spravne), 'Nejdřív si k úhlu pojmenuj strany: protilehlá odvěsna, přilehlá odvěsna, přepona. Sinus: protilehlá ku přeponě. Kosinus: přilehlá ku přeponě. Tangens: protilehlá ku přilehlé.', {
    druh: 'troj',
    alfa: rr.cislo(28, 60),
    strany: J,
    uhly: [recky(v[0])],
    vrcholy: v,
    ...poloha(rr),
  });
};

/** Hodnota funkce z délek stran. */
const hodnota: Gen = (rr, id, u) => {
  const v = vrcholy(rr);
  const f = rr.vyber(FCE);
  const t = rr.vyber(TROJICE);
  const k = t[2] > 20 ? 1 : rr.cislo(1, 4);
  const [x, y] = rr.dalsi() < 0.5 ? [t[0], t[1]] : [t[1], t[0]];
  const S: Record<Role, R> = { prot: r(x * k), pril: r(y * k), prep: r(t[2] * k) };
  const j = jednotka(rr.vyber(DELKY));
  const J = jm(v);
  const res = hodnotaPostup(f, S, jmena(v), j);
  const [c, m] = POMER[f];
  const h = res.vysl!;
  const rady: RadaHodnoty[] = [
    { ...cz(delR(S[m], S[c])), zprava: `Zlomek je obráceně. V čitateli má být ${NAZEV_ROLE[c][0]}.` },
    { ...cz(delR(S[c === 'prot' ? 'pril' : 'prot'], S[m === 'pril' ? 'prot' : m])), zprava: `Zkontroluj, která odvěsna leží proti úhlu ${recky(v[0])} a která se ho dotýká.` },
    ...FCE.filter((g) => g !== f).map((g) => ({ ...cz(delR(S[POMER[g][0]], S[POMER[g][1]])), zprava: `To je ${NAZEV_FCE[g]}. ${NAZEV_FCE[f][0].toUpperCase()}${NAZEV_FCE[f].slice(1)} je ${NAZEV_ROLE[c][0]} ku ${m === 'prep' ? 'přeponě' : 'přilehlé odvěsně'}.` })),
  ].filter((q, i, p) => !(q.c === Number(h.c) && q.j === Number(h.j)) && p.findIndex((w) => w.c === q.c && w.j === q.j) === i);
  return priklad(id, u, res, `Vypočítej $\\${f} ${jmena(v).uhel}$. Výsledek napiš zlomkem v základním tvaru nebo přesným desetinným číslem.`, { typ: 'hodnota', hodnota: cz(h), tex: texZlomek(h), rady }, `Která strana je protilehlá, přilehlá a přepona? ${NAZEV_FCE[f][0].toUpperCase()}${NAZEV_FCE[f].slice(1)} je ${NAZEV_ROLE[c][0]} děleno ${m === 'prep' ? 'přeponou' : 'přilehlou odvěsnou'}. Zlomek pak zkrať.`, {
    druh: 'troj',
    alfa: (Math.atan(x / y) * 180) / Math.PI,
    strany: Object.fromEntries(ROLE.map((q) => [q, `${J[q]} = ${textL(S[q], j)}`])),
    uhly: [recky(v[0])],
    vrcholy: v,
    ...poloha(rr),
  });
};
const cz = (x: R) => ({ c: Number(x.c), j: Number(x.j) });

/** Kterou funkci použiješ? */
const funkce: Gen = (rr, id, u) => {
  const v = vrcholy(rr);
  const J = jmena(v);
  const f = rr.vyber(FCE);
  const [a, b] = zamichej(rr, POMER[f]);
  const hledaUhel = rr.dalsi() < 0.35;
  const alfa = rr.cislo(28, 60);
  const x = r(rr.cislo(3, 12));
  // druhá strana odpovídá úhlu, aby obrázek nelhal
  const h = { prot: Math.sin(rad(alfa)), pril: Math.cos(rad(alfa)), prep: 1 };
  const y = zaokrF((cislo(x) / h[a]) * h[b], 1);
  const pop: Partial<Record<Role, string>> = hledaUhel ? { [a]: textL(x, jednotka('cm')), [b]: textL(y, jednotka('cm')) } : { [a]: textL(x, jednotka('cm')), [b]: `${J[b]} = ?` };
  const res = vlastni(
    [
      { popis: hledaUhel ? `V obrázku znáš dvě strany: ${NAZEV_ROLE[a][2]} a ${NAZEV_ROLE[b][2]}. Hledáš úhel $${J.uhel}$.` : `Vzhledem k úhlu ${alfa}° znáš ${NAZEV_ROLE[a][2]} a hledáš ${NAZEV_ROLE[b][2]}.` },
      { popis: `${NAZEV_ROLE[POMER[f][0]][0][0].toUpperCase()}${NAZEV_ROLE[POMER[f][0]][0].slice(1)} a ${NAZEV_ROLE[POMER[f][1]][0]} jsou spolu ve vzorci:`, latex: `\\${f} ${J.uhel} = \\frac{${J[POMER[f][0]]}}{${J[POMER[f][1]]}}` },
    ],
    `\\text{${NAZEV_FCE[f]}}`,
  );
  return priklad(id, u, res, `Kterou funkci použiješ k výpočtu ${hledaUhel ? `úhlu $${J.uhel}$` : `strany $${J[b]}$`}?`, volba(FCE.map((g) => NAZEV_FCE[g]), NAZEV_FCE[f]), 'Podívej se, které dvě strany jsou v úloze (známé i hledaná). Pojmenuj je vzhledem k úhlu a vyber funkci, která je spojuje.', {
    druh: 'troj',
    alfa,
    strany: pop,
    uhly: [hledaUhel ? `${recky(v[0])} = ?` : `${alfa}°`],
    vrcholy: v,
    ...poloha(rr),
  });
};

/** Hodnota na kalkulačce, zaokrouhlená na setiny. */
const kalkulacka: Gen = (rr, id, u) => {
  const f = rr.vyber(FCE);
  let s: number;
  do s = rr.cislo(8, f === 'tg' ? 75 : 82) * STUPEN;
  while (presnaF(f, s) || Math.abs(((hodnotaF(f, s) * 100) % 1) - 0.5) < 0.02);
  const res = kalkulackaPostup(f, s, 2);
  const h = res.vysl!;
  const n = Number((h.c * 100n) / h.j);
  return priklad(id, u, { ...res, zadaniTex: '' }, `Vypočítej na kalkulačce $\\${f} ${s / STUPEN}^\\circ$ a zaokrouhli na setiny.`, { typ: 'desetinne', hodnota: { n, d: 2 }, mist: 2 }, 'Kalkulačka musí počítat ve stupních (DEG). Zkouška: sin 30° je přesně 0,5. Tangens bývá na tlačítku tan.');
};

// ---------------------------------------------------------------------------
// Na cestě

/** Strana z úhlu: násobením, nebo dělením. */
function stranaGen(delit: boolean): Gen {
  return (rr, id, u) => {
    for (;;) {
      const f = rr.vyber(FCE);
      const [ci, jmv] = POMER[f];
      const [hledam, znam] = delit ? [jmv, ci] : [ci, jmv];
      const s = rr.cislo(18, 72) * STUPEN;
      const x = D(rr.dalsi() < 0.6 ? rr.cislo(4, 40) : rr.cislo(21, 159) / 10);
      if (!stabilni(f, s, cislo(x), !delit, 1)) continue;
      const v = vrcholy(rr);
      const J = jm(v);
      const j = jednotka(rr.vyber(DELKY));
      const res = stranaPostup(s, znam, x, hledam, { jmena: jmena(v), jednotka: j, mist: 1 });
      if (cislo(res.vysl!) > 90 || porovnejR(res.vysl!, x) === 0) continue;
      return priklad(
        id,
        u,
        res,
        `Vypočítej délku strany $${J[hledam]}$ v ${j.text}. Zaokrouhli na desetiny.`,
        odpZ({ vysl: res.vysl!, cele: res.cele! }, 1, j.text, radyStrany(f, s, cislo(x), !delit)),
        `Vzhledem k úhlu ${s / STUPEN}° pojmenuj známou a hledanou stranu a vyber funkci. ${delit ? 'Neznámá vyjde ve jmenovateli, proto budeš dělit.' : 'Neznámá je v čitateli, proto budeš násobit.'}`,
        { druh: 'troj', alfa: s / STUPEN, strany: { [znam]: textL(x, j), [hledam]: `${J[hledam]} = ?` }, uhly: [`${s / STUPEN}°`], vrcholy: v, ...poloha(rr) },
        j.text,
      );
    }
  };
}

/** Úhel ze dvou stran. */
const uhelG: Gen = (rr, id, u) => {
  for (;;) {
    const f = rr.vyber(FCE);
    const [ci, jmv] = POMER[f];
    const [p, q] = [D(rr.cislo(3, 40)), D(rr.dalsi() < 0.6 ? rr.cislo(3, 40) : rr.cislo(31, 199) / 10)];
    if (f !== 'tg' && porovnejR(p, q) >= 0) continue;
    if (rovnaR(p, q)) continue;
    const h = delR(p, q);
    if (!stabilniUhel(f, h, 'stupne')) continue;
    const cele = uhelZPomeru(f, h).cele / STUPEN;
    if (cele < 16 || cele > 74) continue;
    const v = vrcholy(rr);
    const J = jm(v);
    const j = jednotka(rr.vyber(DELKY));
    const res = uhelPostup(ci, p, jmv, q, { jmena: jmena(v), jednotka: j });
    return priklad(id, u, res, `Vypočítej velikost úhlu ${uhelJm(v)}. Zaokrouhli na celé stupně.`, odpUhel(res, 'stupne', radyUhlu(f, h)), 'Pojmenuj obě známé strany vzhledem k úhlu a vyber funkci. Vypočítej jejich poměr a na kalkulačce najdi úhel tlačítkem sin⁻¹, cos⁻¹ nebo tan⁻¹.', {
      druh: 'troj',
      alfa: cele,
      strany: { [ci]: `${J[ci]} = ${textL(p, j)}`, [jmv]: `${J[jmv]} = ${textL(q, j)}` },
      uhly: [`${recky(v[0])} = ?`],
      vrcholy: v,
      ...poloha(rr),
    });
  }
};

/** Druhý ostrý úhel: nejdřív jeden z funkce, nebo jen doplněk do 90°. */
const druhy: Gen = (rr, id, u) => {
  const v = vrcholy(rr, false);
  const J = jmena(v);
  const druhyU = jmena(`${v[1]}${v[0]}${v[2]}`).uhel;
  for (;;) {
    const f = rr.vyber(['sin', 'cos'] as Fce[]);
    const s = rr.cislo(12, 78) * STUPEN;
    if (s === 45 * STUPEN) continue;
    const g: Fce = f === 'sin' ? 'cos' : 'sin';
    const s2 = 90 * STUPEN - s;
    const res = vlastni(
      [
        { popis: `Druhý ostrý úhel trojúhelníku je $${druhyU} = 90^\\circ - ${J.uhel}$. Odvěsna, která je k úhlu $${J.uhel}$ ${f === 'sin' ? 'protilehlá, je k úhlu' : 'přilehlá, je k úhlu'} $${druhyU}$ ${f === 'sin' ? 'přilehlá' : 'protilehlá'}.` },
        { popis: `Proto je ${NAZEV_FCE[f]} jednoho úhlu stejný jako ${NAZEV_FCE[g]} druhého:`, latex: `\\${f} ${s / STUPEN}^\\circ = \\${g} (90^\\circ - ${s / STUPEN}^\\circ) = \\${g} ${s2 / STUPEN}^\\circ` },
      ],
      `90^\\circ - ${s / STUPEN}^\\circ = ${s2 / STUPEN}^\\circ`,
    );
    return priklad(id, u, res, `Doplň ostrý úhel: $\\${f} ${s / STUPEN}^\\circ = \\${g}\\ ?$`, odpU(s2, [{ s, zprava: `Stejný úhel to není: ${NAZEV_FCE[f]} a ${NAZEV_FCE[g]} jednoho úhlu se rovnají jen u 45°.` }]), 'Nakresli si pravoúhlý trojúhelník. Kolik stupňů má druhý ostrý úhel a jak se k němu jmenují odvěsny?');
  }
};

/** Úhel z hodnoty funkce na kalkulačce. */
const zpet: Gen = (rr, id, u) => {
  for (;;) {
    const f = rr.vyber(FCE);
    const h = r(f === 'tg' ? rr.cislo(20, 350) : rr.cislo(18, 97), 100);
    if (presnaF(f, uhelZPomeru(f, h).s) || !stabilniUhel(f, h, 'stupne')) continue;
    const res = zpetPostup(f, h);
    return priklad(id, u, { ...res, zadaniTex: '' }, `Najdi na kalkulačce ostrý úhel $\\alpha$, když $\\${f} \\alpha = ${texR(h)}$. Zaokrouhli na celé stupně.`, odpUhel(res, 'stupne', radyUhlu(f, h).slice(1).map((x) => ({ ...x, zprava: `Použil/a jsi jinou funkci. Hledáš úhel podle hodnoty funkce ${NAZEV_FCE[f]}.` }))), `Znáš výsledek a hledáš úhel. Potřebuješ opačné tlačítko: SHIFT (nebo 2nd) a ${f === 'tg' ? 'tan' : f}.`);
  }
};

// ---------------------------------------------------------------------------
// Splněno

const rovnoramenny: Gen = (rr, id, u) => {
  for (;;) {
    const co = rr.vyber(['v', 'r', 'uhel'] as const);
    const j = jednotka(rr.vyber(['cm', 'cm', 'm']));
    const z = rr.cislo(4, 24);
    const pul = z / 2;
    const zR = r(z);
    if (co === 'uhel') {
      const ra = rr.cislo(Math.ceil(pul * 1.12), Math.ceil(pul * 3));
      const h = delR(r(z, 2), r(ra));
      if (ra <= pul || !stabilniUhel('cos', h, 'stupne')) continue;
      const res = rovnoramennyPostup({ zaklad: zR, rameno: r(ra), hledam: 'uhel' }, { jednotka: j });
      const al = res.uhelCele! / STUPEN;
      if (al < 25 || al > 70 || ra === z) continue;
      const celaZ: RadaUhlu[] = ra > z ? [{ s: Math.acos(z / ra) * (180 / Math.PI) * STUPEN, zprava: 'Dosadil/a jsi celou základnu. V pravoúhlém trojúhelníku je jen její polovina.' }] : [];
      return priklad(id, u, res, `Rovnoramenný trojúhelník má základnu ${z} ${j.text} a ramena ${ra} ${j.text}. Vypočítej úhel $\\alpha$ u základny. Zaokrouhli na celé stupně.`, odpUhel(res, 'stupne', [...celaZ, ...radyUhlu('cos', h)]), 'Výška rozdělí trojúhelník na dva shodné pravoúhlé. Odvěsnou je polovina základny, přeponou rameno.', {
        druh: 'vyska',
        alfa: al,
        b: ra,
        c: z,
        popisky: { a: `${ra} ${j.text}`, b: `${ra} ${j.text}`, c: `${z} ${j.text}`, v: 'v', uhel: 'α' },
      });
    }
    const s = rr.cislo(28, 68) * STUPEN;
    if (s === 60 * STUPEN) continue;
    const f: Fce = co === 'v' ? 'tg' : 'cos';
    if (!stabilni(f, s, pul, co === 'v', 1)) continue;
    const res = rovnoramennyPostup({ zaklad: zR, uhel: s, hledam: co }, { jednotka: j, mist: 1 });
    const b = pul / Math.cos(rad(s / STUPEN));
    const x = cislo(res.vysl!);
    return priklad(id, u, res, `Rovnoramenný trojúhelník má základnu ${z} ${j.text} a úhel u základny ${s / STUPEN}°. Vypočítej ${co === 'v' ? 'výšku na základnu' : 'délku ramene'} v ${j.text}. Zaokrouhli na desetiny.`, odpZ({ vysl: res.vysl!, cele: res.cele! }, 1, j.text, [[2 * x, 'Dosadil/a jsi celou základnu. V pravoúhlém trojúhelníku je jen její polovina.'], ...radyStrany(f, s, pul, co === 'v')]), 'Výška rozdělí trojúhelník na dva shodné pravoúhlé. Odvěsnou je polovina základny, přeponou rameno.', {
      druh: 'vyska',
      alfa: s / STUPEN,
      b,
      c: z,
      popisky: { a: co === 'r' ? 'r = ?' : 'r', b: co === 'r' ? 'r = ?' : 'r', c: `${z} ${j.text}`, v: co === 'v' ? 'v = ?' : 'v', uhel: `${s / STUPEN}°` },
    }, j.text);
  }
};

const obsah: Gen = (rr, id, u) => {
  for (;;) {
    const j = jednotka(rr.vyber(['cm', 'cm', 'm']));
    const [b, c] = [rr.cislo(4, 15), rr.cislo(6, 20)];
    const s = rr.cislo(25, 70) * STUPEN;
    // pata výšky musí ležet uvnitř strany c
    if (b * Math.cos(rad(s / STUPEN)) > c * 0.9 || !stabilni('sin', s, (b * c) / 2, true, 1)) continue;
    const res = obsahPostup(r(b), r(c), s, { jednotka: j, mist: 1 });
    const j2 = `${j.text}²`;
    return priklad(id, u, res, `Trojúhelník má strany $b = ${b}\\ \\text{${j.text}}$, $c = ${c}\\ \\text{${j.text}}$ a svírají úhel $\\alpha = ${s / STUPEN}^\\circ$. Vypočítej jeho obsah v ${j2}. Zaokrouhli na desetiny.`, odpZ({ vysl: res.vysl!, cele: res.cele! }, 1, j2, [[res.cele! * 2, 'Zapomněl/a jsi dělit dvěma. To je obsah rovnoběžníku.'], [(b * c) / 2, 'Strany b a c na sebe nejsou kolmé. Nejdřív vypočítej výšku.'], ...radyStrany('sin', s, (b * c) / 2, true).slice(1)]), 'Obsah je strana krát výška děleno dvěma. Výšku na stranu c vypočítej z pravoúhlého trojúhelníku, kde je strana b přeponou.', {
      druh: 'vyska',
      alfa: s / STUPEN,
      b,
      c,
      popisky: { b: `${b} ${j.text}`, c: `${c} ${j.text}`, v: 'v', uhel: `${s / STUPEN}°` },
    }, j2);
  }
};

const stoupani: Gen = (rr, id, u) => {
  for (;;) {
    if (rr.dalsi() < 0.55) {
      const p = rr.cislo(4, 45);
      const h = r(p, 100);
      if (!stabilniUhel('tg', h, 'desetiny')) continue;
      const res = stoupaniPostup({ procenta: r(p) });
      return priklad(id, u, res, `Silnice má stoupání ${p} %. Jaký úhel svírá s vodorovnou rovinou? Zaokrouhli na desetiny stupně.`, odpUhel(res, 'desetiny', [{ s: p * STUPEN, zprava: `${p} % není ${p}°. Procenta říkají, o kolik metrů silnice vystoupá na 100 m vodorovně.` }, { s: Math.asin(p / 100) * (180 / Math.PI) * STUPEN, zprava: 'Použil/a jsi sinus. Těch 100 m se měří vodorovně, a to je přilehlá odvěsna. Potřebuješ tangens.' }]), `Stoupání ${p} % znamená ${p} m výšky na 100 m vodorovně. Obě délky jsou odvěsny.`, {
        druh: 'troj',
        alfa: res.uhelCele! / STUPEN,
        strany: { pril: '100 m', prot: `${p} m` },
        uhly: ['α = ?'],
      });
    }
    const s = rr.cislo(3, 40) * STUPEN;
    if (!stabilni('tg', s, 100, true, 1)) continue;
    const res = stoupaniPostup({ uhel: s });
    return priklad(id, u, res, `Cesta stoupá pod úhlem ${s / STUPEN}°. Kolik procent má její stoupání? Zaokrouhli na desetiny procenta.`, odpZ({ vysl: res.vysl!, cele: res.cele! }, 1, '%', [[s / STUPEN, 'Stupně a procenta nejsou totéž. Počítej, o kolik metrů cesta vystoupá na 100 m vodorovně.'], [Math.sin(rad(s / STUPEN)) * 100, 'Použil/a jsi sinus. Stoupání porovnává výšku s vodorovnou vzdáleností, potřebuješ tangens.'], [Math.tan(s / STUPEN) * 100, RADIANY]]), 'O kolik metrů cesta vystoupá, když se vodorovně posuneš o 100 m? Výška a vodorovná vzdálenost jsou odvěsny.', {
      druh: 'troj',
      alfa: s / STUPEN,
      strany: { pril: '100 m', prot: '?' },
      uhly: [`${s / STUPEN}°`],
    }, '%');
  }
};

/** [tvrzení, platí, proč] */
export const TVRZENI_G: [string, boolean, string][] = [
  ['Sinus ostrého úhlu je vždy menší než 1.', true, 'Sinus je odvěsna děleno přeponou a odvěsna je vždy kratší než přepona.'],
  ['Kosinus ostrého úhlu může být větší než 1.', false, 'Kosinus je odvěsna děleno přeponou. Přepona je nejdelší strana, a proto vyjde vždy číslo menší než 1.'],
  ['Tangens ostrého úhlu může být větší než 1.', true, 'Když je protilehlá odvěsna delší než přilehlá, tedy u úhlů větších než 45°, je tangens větší než 1.'],
  ['Když se ostrý úhel zvětší dvakrát, zvětší se dvakrát i jeho sinus.', false, 'Sinus není přímo úměrný úhlu: $\\sin 30^\\circ = 0{,}5$, ale $\\sin 60^\\circ \\doteq 0{,}866$, a to není 1.'],
  ['Když všechny strany pravoúhlého trojúhelníku zvětšíš třikrát, sinus jeho ostrého úhlu se nezmění.', true, 'Trojúhelníky jsou podobné, úhly zůstanou stejné. V poměru stran se trojka vykrátí.'],
  ['Čím větší je ostrý úhel, tím větší je jeho kosinus.', false, 'Je to naopak: $\\cos 20^\\circ \\doteq 0{,}94$, ale $\\cos 70^\\circ \\doteq 0{,}34$.'],
  ['Čím větší je ostrý úhel, tím větší je jeho tangens.', true, 'Když úhel roste, protilehlá odvěsna se vůči přilehlé prodlužuje: $\\tg 20^\\circ \\doteq 0{,}36$ a $\\tg 70^\\circ \\doteq 2{,}75$.'],
  ['Pro každý ostrý úhel $\\alpha$ platí $\\sin \\alpha = \\cos (90^\\circ - \\alpha)$.', true, 'Odvěsna protilehlá k jednomu ostrému úhlu je přilehlá k druhému. Přepona je stejná.'],
  ['Přilehlá odvěsna k úhlu $\\alpha$ je vždy ta delší.', false, 'Záleží na velikosti úhlu. Přilehlá odvěsna je delší jen tehdy, když je $\\alpha$ menší než 45°.'],
  ['Tangens úhlu 45° je přesně 1.', true, 'Pravoúhlý trojúhelník s úhlem 45° je rovnoramenný. Obě odvěsny jsou stejně dlouhé a jejich poměr je 1.'],
  ['Stoupání 100 % má svislá stěna.', false, 'Stoupání 100 % znamená 100 m výšky na 100 m vodorovně, a to je úhel 45°.'],
  ['Funkce sinus, kosinus a tangens jako poměr stran můžeš počítat v každém trojúhelníku.', false, 'Poměry protilehlé odvěsny, přilehlé odvěsny a přepony mají smysl jen v pravoúhlém trojúhelníku. Jiný trojúhelník si musíš nejdřív rozdělit výškou.'],
  ['$\\tg \\alpha$ získáš, když vydělíš $\\sin \\alpha$ a $\\cos \\alpha$.', true, 'Přepona se vykrátí: $\\frac{a}{c} : \\frac{b}{c} = \\frac{a}{b}$.'],
];
const tvrzeni: Gen = (rr, id, u) => {
  const [t, plati, proc] = rr.vyber(TVRZENI_G);
  return priklad(id, u, vlastni([{ popis: proc }], plati ? '\\text{Ano, platí to.}' : '\\text{Ne, neplatí to.}'), `Platí to? ${t}`, { typ: 'anoNe', ano: plati }, 'Nakresli si pravoúhlý trojúhelník a zkus dosadit konkrétní úhel, třeba 30° a 60°.');
};

// ---------------------------------------------------------------------------
// Slovní úlohy

interface UlohaS {
  s: number;
  znam: Role;
  x: R;
  hledam: Role;
  jm: Partial<Jmena>;
  j: string;
  d: number;
  uvod: string;
}
/** Slovní úloha na délku. Rady se berou z volby funkce. */
function delkaS(id: string, u: Uroven, o: UlohaS, text: string, napoveda: string, ob: Partial<Extract<ObrazekG, { druh: 'troj' }>>): Priklad {
  const f = fceStran(o.znam, o.hledam);
  const krat = POMER[f][0] === o.hledam;
  const j = jednotka(o.j);
  const res = stranaPostup(o.s, o.znam, o.x, o.hledam, { jmena: o.jm, jednotka: j, mist: o.d, uvod: o.uvod });
  return slovniP(id, u, `${text} Zaokrouhli ${naMista(o.d)}.`, res, odpZ({ vysl: res.vysl!, cele: res.cele! }, o.d, j.text, radyStrany(f, o.s, cislo(o.x), krat)), napoveda, { druh: 'troj', alfa: o.s / STUPEN, strany: { [o.znam]: textL(o.x, j), [o.hledam]: '?' }, uhly: [`${o.s / STUPEN}°`], ...ob }, j.text);
}
/** Vyber úhel a délku, dokud výsledek není stabilní. */
function vyber2(rr: Rng, f: Fce, krat: boolean, d: number, uhly: [number, number], x: () => number, ok: (y: number) => boolean = () => true): [number, R] {
  for (;;) {
    const s = rr.cislo(...uhly) * STUPEN;
    const v = x();
    const h = hodnotaF(f, s);
    if (stabilni(f, s, v, krat, d) && !presnaF(f, s) && ok(krat ? v * h : v / h)) return [s, D(v)];
  }
}

const SLOVNI: Gen[] = [
  // strom a stín
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'tg', true, 1, [25, 60], () => rr.cislo(5, 24), (y) => y < 32);
    const co = rr.vyber(['Strom', 'Stožár', 'Komín']);
    return delkaS(id, u, { s, znam: 'pril', x, hledam: 'prot', jm: { prot: 'v', pril: 's' }, j: 'm', d: 1, uvod: 'Výška $v$ je protilehlá odvěsna k úhlu paprsků, stín $s$ přilehlá.' }, `${co} vrhá na vodorovnou zem stín dlouhý ${textR(x)} m. Sluneční paprsky dopadají pod úhlem ${s / STUPEN}°. Kolik metrů je ${co.toLowerCase()} vysoký?`, 'Předmět, jeho stín a paprsek tvoří pravoúhlý trojúhelník. Stín je přilehlá odvěsna, výška protilehlá.', {});
  },
  // věž a oči nad zemí
  (rr, id, u) => {
    for (;;) {
      const [s, x] = vyber2(rr, 'tg', true, 1, [22, 58], () => rr.cislo(12, 60), (y) => y < 75);
      const oci = r(rr.vyber([15, 16, 17]), 10);
      const cele = cislo(x) * hodnotaF('tg', s);
      const v = zaokrF(cele + cislo(oci), 1);
      const y = zaokrF(cele, 1);
      if (!rovnaR(plusR(y, oci), v)) continue;
      const zaklad = stranaPostup(s, 'pril', x, 'prot', { jmena: { prot: 'x', pril: 'd' }, jednotka: jednotka('m'), mist: 1, uvod: 'Pravoúhlý trojúhelník začíná ve výšce tvých očí. Vzdálenost od věže $d$ je přilehlá odvěsna, část věže nad očima $x$ protilehlá.' });
      const res = vlastni([...zaklad.kroky, { popis: `Hledaná výška se měří od země. Přičti výšku očí ${textR(oci)} m:`, latex: `${texR(y)} + ${texR(oci)} = ${texR(v)}` }], `${texR(y)} + ${texR(oci)} = ${texR(v)}\\ \\text{m}`);
      return slovniP(id, u, `Stojíš ${textR(x)} m od věže a oči máš ve výšce ${textR(oci)} m. Vrchol věže vidíš pod výškovým úhlem ${s / STUPEN}° (nad vodorovným směrem). Kolik metrů je věž vysoká? Zaokrouhli na desetiny.`, res, odpZ({ vysl: v, cele: cele + cislo(oci) }, 1, 'm', [[cele, 'To je jen část věže nad tvýma očima. Přičti výšku očí.'], ...radyStrany('tg', s, cislo(x), true, cislo(oci))]), 'Pravoúhlý trojúhelník začíná ve výšce očí. Vypočítej část věže nad očima a pak přičti výšku očí.', { druh: 'troj', alfa: s / STUPEN, strany: { pril: textL(x, jednotka('m')), prot: '?' }, uhly: [`${s / STUPEN}°`], oci: `${textR(oci)} m` }, 'm');
    }
  },
  // drak
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'sin', true, 1, [35, 68], () => rr.cislo(4, 16) * 5);
    return delkaS(id, u, { s, znam: 'prep', x, hledam: 'prot', jm: { prot: 'v', prep: 'l' }, j: 'm', d: 1, uvod: 'Napnutá šňůra $l$ je přepona, výška draka $v$ protilehlá odvěsna.' }, `Drak letí na napnuté šňůře dlouhé ${textR(x)} m. Šňůra svírá s vodorovnou rovinou úhel ${s / STUPEN}°. Kolik metrů nad tvou rukou drak letí?`, 'Šňůra je přepona, výška leží proti úhlu.', {});
  },
  // žebřík: jak vysoko dosáhne
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'sin', true, 1, [68, 75], () => rr.vyber([3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 8]));
    return delkaS(id, u, { s, znam: 'prep', x, hledam: 'prot', jm: { prot: 'v', prep: 'l' }, j: 'm', d: 1, uvod: 'Žebřík $l$ je přepona, výška $v$ na zdi je protilehlá odvěsna.' }, `Žebřík dlouhý ${textR(x)} m je opřený o svislou zeď a se zemí svírá úhel ${s / STUPEN}°. Do jaké výšky v metrech dosáhne?`, 'Žebřík je přepona. Výška na zdi leží proti úhlu u země.', {});
  },
  // žebřík: jaký úhel svírá
  (rr, id, u) => {
    for (;;) {
      const l = D(rr.vyber([3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 8]));
      const x = D(rr.cislo(8, 32) / 10);
      const h = delR(x, l);
      if (cislo(h) < 0.2 || cislo(h) > 0.6 || !stabilniUhel('cos', h, 'stupne') || rovnaR(h, r(1, 2))) continue;
      const res = uhelPostup('pril', x, 'prep', l, { jmena: { pril: 'x', prep: 'l' }, jednotka: jednotka('m'), uvod: 'Žebřík $l$ je přepona, vzdálenost od zdi $x$ je přilehlá odvěsna k úhlu $\\alpha$ u země.' });
      return slovniP(id, u, `Žebřík dlouhý ${textR(l)} m stojí patou ${textR(x)} m od svislé zdi. Jaký úhel svírá se zemí? Zaokrouhli na celé stupně.`, res, odpUhel(res, 'stupne', radyUhlu('cos', h)), 'Žebřík je přepona a vzdálenost od zdi leží u úhlu, který hledáš. Kterou funkci použiješ?', { druh: 'troj', alfa: res.uhelCele! / STUPEN, strany: { prep: textL(l, jednotka('m')), pril: textL(x, jednotka('m')) }, uhly: ['α = ?'] });
    }
  },
  // sjezdovka nebo lanovka: převýšení
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'sin', true, 0, [12, 32], () => rr.cislo(8, 40) * 50);
    const co = rr.vyber(['Sjezdovka', 'Trať lanovky']);
    return delkaS(id, u, { s, znam: 'prep', x, hledam: 'prot', jm: { prot: 'h', prep: 'l' }, j: 'm', d: 0, uvod: 'Délka tratě $l$ je přepona, převýšení $h$ protilehlá odvěsna.' }, `${co} je dlouhá ${textR(x)} m a stoupá stále pod úhlem ${s / STUPEN}°. Jaké má převýšení v metrech?`, 'Převýšení je rozdíl výšek, tedy svislá odvěsna. Délka tratě je přepona.', {});
  },
  // sjezdovka: průměrný úhel
  (rr, id, u) => {
    for (;;) {
      const l = r(rr.cislo(12, 60) * 50);
      const h = r(rr.cislo(8, 80) * 10);
      const p = delR(h, l);
      if (cislo(p) < 0.15 || cislo(p) > 0.48 || !stabilniUhel('sin', p, 'stupne')) continue;
      const res = uhelPostup('prot', h, 'prep', l, { jmena: { prot: 'h', prep: 'l' }, jednotka: jednotka('m'), uvod: 'Převýšení $h$ je protilehlá odvěsna, délka sjezdovky $l$ přepona.' });
      return slovniP(id, u, `Sjezdovka je dlouhá ${textR(l)} m a má převýšení ${textR(h)} m. Pod jakým úhlem průměrně klesá? Zaokrouhli na celé stupně.`, res, odpUhel(res, 'stupne', radyUhlu('sin', p)), 'Délka sjezdovky je přepona, převýšení svislá odvěsna proti hledanému úhlu.', { druh: 'troj', alfa: res.uhelCele! / STUPEN, strany: { prep: textL(l, jednotka('m')), prot: textL(h, jednotka('m')) }, uhly: ['α = ?'] });
    }
  },
  // loď z majáku: hloubkový úhel
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'tg', false, 0, [12, 40], () => rr.cislo(20, 70), (y) => y < 320);
    return delkaS(id, u, { s, znam: 'prot', x, hledam: 'pril', jm: { prot: 'v', pril: 'd' }, j: 'm', d: 0, uvod: `Hloubkový úhel se měří od vodorovného směru dolů. U lodě je stejně velký úhel (střídavé úhly u rovnoběžek). Výška majáku $v$ je k němu protilehlá odvěsna, vzdálenost $d$ přilehlá.` }, `Z majáku vysokého ${textR(x)} m nad hladinou je vidět loď pod hloubkovým úhlem ${s / STUPEN}° (pod vodorovným směrem). Kolik metrů je loď od paty majáku?`, 'Hloubkový úhel je stejný jako úhel u lodě, který svírá pohled s hladinou. Výška majáku leží proti němu.', { uhly: [''], hloubkovy: `${s / STUPEN}°` });
  },
  // střecha: délka krokve
  (rr, id, u) => {
    const [s, z] = vyber2(rr, 'cos', false, 1, [30, 50], () => rr.cislo(6, 14) / 2);
    const sirka = r(Math.round(cislo(z) * 2));
    const res = rovnoramennyPostup({ zaklad: sirka, uhel: s, hledam: 'r' }, { jednotka: jednotka('m'), mist: 1 });
    return slovniP(id, u, `Štít sedlové střechy je rovnoramenný trojúhelník se základnou ${textR(sirka)} m. Střecha má sklon ${s / STUPEN}°. Kolik metrů měří její šikmá hrana od okapu k hřebeni? Zaokrouhli na desetiny.`, res, odpZ({ vysl: res.vysl!, cele: res.cele! }, 1, 'm', [[res.cele! * 2, 'Dosadil/a jsi celou šířku domu. Hřeben je uprostřed, počítej s polovinou.'], ...radyStrany('cos', s, cislo(z), false)]), 'Rozděl štít výškou na dva shodné pravoúhlé trojúhelníky. Šikmá hrana je přepona, polovina základny přilehlá odvěsna.', { druh: 'vyska', alfa: s / STUPEN, b: cislo(z) / Math.cos(rad(s / STUPEN)), c: cislo(sirka), popisky: { a: '?', b: '?', c: `${textR(sirka)} m`, v: 'v', uhel: `${s / STUPEN}°` } }, 'm');
  },
  // letadlo klesá
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'tg', false, 1, [3, 6], () => rr.vyber([0.5, 0.6, 0.8, 0.9, 1, 1.2, 1.5, 2]));
    return delkaS(id, u, { s, znam: 'prot', x, hledam: 'pril', jm: { prot: 'h', pril: 'd' }, j: 'km', d: 1, uvod: 'Výška letadla $h$ je protilehlá odvěsna, vodorovná vzdálenost $d$ přilehlá.' }, `Letadlo ve výšce ${textR(x)} km začne klesat k přistání pod stálým úhlem ${s / STUPEN}°. V jaké vodorovné vzdálenosti od místa dosednutí musí klesání začít? Výsledek napiš v km.`, 'Dráha letadla je přepona, ale tu v úloze nemáš. Výška a vodorovná vzdálenost jsou odvěsny.', {});
  },
  // úhlopříčka obdélníku
  (rr, id, u) => {
    for (;;) {
      const [a, b] = [rr.cislo(8, 40), rr.cislo(4, 30)];
      if (a <= b || !stabilniUhel('tg', r(b, a), 'stupne')) continue;
      const res = uhelPostup('prot', r(b), 'pril', r(a), { jmena: { prot: 'b', pril: 'a' }, jednotka: jednotka('cm'), uvod: 'Úhlopříčka rozdělí obdélník na dva pravoúhlé trojúhelníky. Delší strana $a$ je k hledanému úhlu přilehlá odvěsna, kratší $b$ protilehlá.' });
      if (res.uhelCele! < 15 * STUPEN) continue;
      return slovniP(id, u, `Obdélník má strany ${a} cm a ${b} cm. Jaký úhel svírá jeho úhlopříčka s delší stranou? Zaokrouhli na celé stupně.`, res, odpUhel(res, 'stupne', radyUhlu('tg', r(b, a))), 'Úhlopříčka rozdělí obdélník na dva pravoúhlé trojúhelníky. Strany obdélníku jsou odvěsny.', { druh: 'troj', alfa: res.uhelCele! / STUPEN, strany: { pril: `${a} cm`, prot: `${b} cm` }, uhly: ['α = ?'] });
    }
  },
  // nájezdová rampa
  (rr, id, u) => {
    const [s, x] = vyber2(rr, 'sin', false, 0, [4, 12], () => rr.cislo(4, 24) * 5, (y) => y < 900);
    return delkaS(id, u, { s, znam: 'prot', x, hledam: 'prep', jm: { prot: 'h', prep: 'l' }, j: 'cm', d: 0, uvod: 'Výška $h$ je protilehlá odvěsna, délka rampy $l$ přepona.' }, `Nájezdová rampa má překonat výšku ${textR(x)} cm a se zemí má svírat úhel ${s / STUPEN}°. Kolik centimetrů bude rampa dlouhá?`, 'Rampa je přepona, výška leží proti úhlu.', {});
  },
];
const slovni: Gen = (rr, id, u) => rr.vyber(SLOVNI)(rr, id, u);

// ---------------------------------------------------------------------------
// Typy a úrovně

const TAB: Record<Uroven, [string, number, Gen][]> = {
  1: [
    ['strany', 0.2, strany],
    ['pomer', 0.22, pomer],
    ['hodnota', 0.24, hodnota],
    ['funkce', 0.18, funkce],
    ['kalkulacka', 0.16, kalkulacka],
  ],
  2: [
    ['nasobeni', 0.27, stranaGen(false)],
    ['deleni', 0.23, stranaGen(true)],
    ['uhel', 0.27, uhelG],
    ['zpet', 0.12, zpet],
    ['druhy', 0.11, druhy],
  ],
  3: [
    ['rovnoramenny', 0.17, rovnoramenny],
    ['obsah', 0.12, obsah],
    ['stoupani', 0.16, stoupani],
    ['tvrzeni', 0.13, tvrzeni],
    ['slovni', 0.42, slovni],
  ],
};

export function generuj(uroven: Uroven, seed: number, volby: { typ?: string } = {}): Priklad {
  const rr = rng(seed);
  rr.dalsi();
  const typ = vyberTyp(rr, TAB[uroven].map(([k, v]) => [k, v] as [string, number]), volby.typ);
  const g = TAB[uroven].find(([k]) => k === typ)![2];
  return g(rr, `gf${uroven}-${typ}-${seed}`, uroven);
}

/** Pro testy. */
export const TYPY = Object.fromEntries(Object.entries(TAB).map(([u, t]) => [u, t.map(([k]) => k)]));
export const POCET_SLOVNICH = SLOVNI.length;
export const slovniUloha = (i: number, seed: number) => SLOVNI[i](rng(seed), `gf3-slovni${i}-${seed}`, 3);
