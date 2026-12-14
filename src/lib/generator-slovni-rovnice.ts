// Generátor příkladů k tématu 2.53: slovní úlohy řešené rovnicí (pohyb, společná práce, směsi).
// Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-018 „Řeší reálné problémy pomocí rovnic
// a nerovnic.“):
//   Na začátku  „Řeší lineární rovnici … pomocí modelů.“ – tady: rozumí veličinám v úloze (dráha = rychlost
//               krát čas, část práce za hodinu) a pozná, která rovnice popisuje situaci.
//   Na cestě    „Řeší lineární rovnici … (úvahou, experimentem, ekvivalentními úpravami).“ – sestaví a vyřeší
//               rovnici u základních typů úloh.
//   Splněno     „Řeší úlohy včetně úloh z reálného světa pomocí lineárních rovnic …“, „Interpretuje rovnice
//               a jejich řešení v rámci daného kontextu.“ – zpoždění a denní doba, práce s předstihem, přítok
//               a odtok, ředění, teplota, rozhodnutí, zda výsledek dává smysl (dohoní ho ještě před cílem?).
// Na webu:
//   1 = Na začátku – dráha za dobu v minutách (převod na hodiny), doba z rovnice v · x = s, část práce
//       za několik hodin (Kuneš 2024: „za 1 hodinu udělá 1/4 práce“), která rovnice odpovídá úloze
//       (typické chyby podle Schôffelové 2008: obrácené zpoždění, nepřevedené minuty, sčítání dob),
//       jednoduchý pohyb proti sobě (Kuneš 2024, Polák 2014: 90 km, 70 a 50 km/h)
//   2 = Na cestě   – pohyb proti sobě, dohánění se zpožděním (Hejdrychová 2018), dohánění s náskokem,
//       společná práce dvou (Kuneš 2024: 4 h a 6 h), směs dvou druhů zboží (Kuneš 2024: jablka),
//       kusy za dvě ceny (Kuneš 2024: zmrzlina), smíchání dvou roztoků (Kuneš 2024: 68% a 20% roztok)
//   3 = Splněno    – pohyb se zpožděním a denní dobou (Kuneš 2024: Petr a Ondra; Lisý 2024: Praha 12.00),
//       dohoní ho před cílem? (Lisý 2024: Plzeň–Kolín), cesta tam a zpět, práce s předstihem a tři
//       přítoky, přítok a odtok, doba jednoho z dvojice, ředění vodou, míchání vody o různé teplotě
//       (kalorimetrická rovnice, Wikipedie)

import { ChybaSl, PRACOVNICI, CINNOSTI, UCASTNICI, resSlovni, texQ, textQ, type ReseniSl, type ZadaniSl, type PohybObrazek } from './slovni-rovnice.ts';
import { resRovnici } from './rovnice.ts';
import { textCas } from './cas.ts';
import { zkrat, zl, type Krok, type Zlomek } from './zlomky.ts';
import type { Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Pomocné funkce

const tc = (n: number) => String(n).replace('.', '{,}');
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const nasobky = (a: number, b: number, k: number) => Array.from({ length: Math.floor((b - a) / k) + 1 }, (_, i) => a + i * k);
const jeCele = (q: Zlomek) => q.j === 1;
/** Hodnota, kterou jde rozumně napsat: celé číslo nebo nejvýš dvě desetinná místa. */
const pekne = (q: Zlomek) => [1, 2, 4, 5, 10, 20, 25, 50, 100].includes(q.j);

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

/** Rychlosti (km/h) podle účastníka: od, do, krok. */
const RYCHLOST: Record<string, [number, number, number]> = {
  auto: [60, 110, 5],
  nakladak: [40, 70, 5],
  autobus: [50, 80, 5],
  kamion: [50, 80, 5],
  traktor: [15, 30, 5],
  vlak: [40, 70, 5],
  rychlik: [80, 120, 10],
  motorkar: [50, 90, 5],
  cyklista: [12, 24, 1],
  cyklistka: [12, 24, 1],
  chodec: [3, 6, 1],
  turista: [3, 6, 1],
  turistka: [3, 6, 1],
  bezec: [8, 14, 1],
  bezkyne: [8, 14, 1],
  petr: [3, 6, 1],
  ondra: [3, 6, 1],
};
const rychlost = (r0: Rng, kdo: string) => {
  const [a, b, k] = RYCHLOST[kdo];
  return r0.vyber(nasobky(a, b, k));
};

const PROTI: [string, string][] = [
  ['auto', 'nakladak'],
  ['autobus', 'auto'],
  ['kamion', 'auto'],
  ['cyklista', 'chodec'],
  ['cyklistka', 'turista'],
  ['petr', 'ondra'],
  ['turista', 'turistka'],
  ['bezec', 'bezkyne'],
  ['cyklista', 'cyklistka'],
];
/** Dvojice pro dohánění: druhý je rychlejší. */
const DOHANENI: [string, string][] = [
  ['nakladak', 'auto'],
  ['autobus', 'auto'],
  ['kamion', 'motorkar'],
  ['traktor', 'auto'],
  ['vlak', 'rychlik'],
  ['cyklista', 'motorkar'],
  ['chodec', 'cyklista'],
  ['turistka', 'cyklistka'],
  ['turista', 'bezec'],
];
const MISTA_D: [string, string][] = [
  ['lhota', 'ujezd'],
  ['hradek', 'zalesi'],
  ['kamenice', 'bukovec'],
  ['podhradi', 'hradek'],
  ['bukovec', 'lhota'],
];
const MISTA_START = ['tovarna', 'lhota', 'hradek', 'kamenice', 'bukovec', 'ujezd'];
const LIDE = Object.keys(PRACOVNICI);
const CIN = Object.keys(CINNOSTI);
const dvaLide = (r0: Rng): [string, string] => {
  const a = r0.vyber(LIDE);
  let b = r0.vyber(LIDE);
  while (b === a) b = r0.vyber(LIDE);
  return [a, b];
};

/**
 * Vygeneruje zadání, které jde vyřešit a má pěkné výsledky: zkouší parametry, dokud knihovna úlohu
 * přijme, kořen je pěkný a všechny výsledky jsou pěkné (minuty a kusy celé).
 */
function najdi(r0: Rng, tvor: () => ZadaniSl, ok: (r: ReseniSl, p: ZadaniSl) => boolean = () => true): { p: ZadaniSl; r: ReseniSl } {
  for (let i = 0; i < 4000; i++) {
    const p = tvor();
    let r: ReseniSl;
    try {
      r = resSlovni(p);
    } catch (e) {
      if (e instanceof ChybaSl) continue;
      throw e;
    }
    if (!r.vysledky.length) continue;
    if (!r.vysledky.every((v) => (v.jednotka === 'min' || v.jednotka === '' || v.jednotka === 'ks' ? jeCele(v.hodnota) : pekne(v.hodnota)) && v.hodnota.c >= 0)) continue;
    // doby v minutách nejvýš 4 hodiny, teploty na celé nebo půl stupně
    if (r.vysledky.some((v) => (v.jednotka === 'min' && v.hodnota.c > 240) || (v.jednotka === '°C' && v.hodnota.j > 2))) continue;
    if (p.typ === 'prace' && new Set(p.doby).size < p.doby.length) continue;
    if (p.typ === 'tamZpet' && p.celkem > (p.kdo === 'auto' ? 300 : 600)) continue;
    if (!ok(r, p)) continue;
    return { p, r };
  }
  throw new Error('Nepodařilo se najít zadání');
}

/** Text úlohy bez závěrečných otázek. */
export function bezOtazky(uloha: string): string {
  return uloha.replace(/(\s+[^.?!]*\?)+\s*$/, '').trim();
}

/** Řádek postupu (nebo jeho část za \qquad), který končí výsledkem. */
function zaverPro(r: ReseniSl, konec: (s: string) => boolean): string | undefined {
  const kandidati = [r.zaverTex, ...r.kroky.map((k) => k.latex ?? '').reverse()];
  for (const k of kandidati) {
    if (k.includes('\\begin')) continue;
    const casti = k.split(/\s*\\qquad\s*/);
    for (const c of casti.reverse()) if (konec(c)) return c;
  }
  return undefined;
}

const NAPOVEDA: Record<ReseniSl['druh'], string> = {
  pohyb:
    'Neznámou bývá doba jízdy (v hodinách, když jsou rychlosti v km/h). Dráhu každého vyjádři jako rychlost krát doba. Proti sobě: dráhy dají dohromady celou vzdálenost. Dohánění: oba ujedou stejnou dráhu. Minuty převeď na hodiny.',
  prace:
    'Celou práci ber jako 1. Kdo by ji sám udělal za 4 h, udělá za 1 h čtvrtinu, za x hodin x/4. Části, které udělají všichni, dají dohromady 1.',
  smes: 'Sestav tabulku: množství, cena (nebo procento, teplota) a jejich součin. Součiny obou složek dají dohromady součin u směsi: celková cena, množství čisté látky, teplo.',
};

/** Příklad z vyřešené úlohy: zeptá se na jeden z výsledků. */
function zUlohy(id: string, u: Uroven, r: ReseniSl, i = 0): Priklad {
  const v = r.vysledky[i];
  // u jediného výsledku zůstane otázka ze zadání (může nést údaje), jinak se zeptá jen na jeden výsledek
  const slovni = r.vysledky.length === 1 && v.ano === undefined ? r.uloha : `${bezOtazky(r.uloha)} ${v.otazka}`;
  const kroky: Krok[] = [...r.kroky, { popis: `Odpověď: ${r.odpoved}` }];
  let zaverTex: string | undefined;
  let odpoved: Priklad['odpoved'];
  if (v.cas !== undefined) {
    const t = textCas(v.cas);
    zaverTex = zaverPro(r, (c) => c.endsWith(`\\text{${t}}`));
    odpoved = { typ: 'cas', min: v.cas, tex: v.tex };
  } else if (v.ano !== undefined) {
    const srovnani = zaverPro(r, (c) => / [<>] /.test(c));
    zaverTex = `\\text{${v.ano ? 'Ano' : 'Ne'}, } ${srovnani}`;
    odpoved = { typ: 'anoNe', ano: v.ano };
  } else {
    zaverTex = zaverPro(r, (c) => c.endsWith(`= ${v.tex}`));
    if (!zaverTex && v.jednotka === 'min' && /^x = .*\\text\{h\}/.test(r.zaverTex)) zaverTex = `x = ${texQ(r.koren)}\\ \\text{h} = ${v.tex}`;
    if (!zaverTex && v.hodnota.c === r.koren.c && v.hodnota.j === r.koren.j) zaverTex = `x = ${v.tex}`;
    const cislo = texQ(v.hodnota);
    if (!zaverTex && v.tex.startsWith(cislo)) {
      const radek = zaverPro(r, (c) => c.endsWith(`= ${cislo}`));
      if (radek) zaverTex = radek + v.tex.slice(cislo.length);
    }
    odpoved = { typ: 'hodnota', hodnota: v.hodnota, tex: v.tex };
  }
  if (!zaverTex) throw new Error(`${id}: chybí závěr pro ${v.tex}`);
  return priklad(id, u, {
    slovni,
    zadaniTex: r.zadaniTex,
    odpoved,
    jednotka: v.jednotka || undefined,
    reseni: [{ reseni: { kroky, zadaniTex: r.zadaniTex, zaverTex } }],
    pohyb: r.obrazek,
    napoveda: NAPOVEDA[r.druh],
  });
}

// ---------------------------------------------------------------------------
// Tvorba zadání

function protiSobe(r0: Rng, o: { zpozdeni?: boolean; start?: boolean; jednoduche?: boolean } = {}): ZadaniSl {
  const kdo = r0.vyber(PROTI);
  const mista = r0.vyber(MISTA_D);
  const v: [number, number] = [rychlost(r0, kdo[0]), rychlost(r0, kdo[1])];
  const t = o.jednoduche ? r0.vyber([60, 120, 30, 90]) : r0.vyber([15, 20, 24, 30, 36, 40, 45, 48, 50, 54, 60, 75, 80, 90, 100, 105, 120, 150]);
  const z = o.zpozdeni ? r0.vyber([6, 10, 12, 15, 18, 20, 24, 30, 36, 45, 60]) : 0;
  const s10 = (v[0] * t + v[1] * (t - z)) / 6;
  const s = Number.isInteger(s10) ? s10 / 10 : -1;
  const start = o.start ? r0.vyber(nasobky(6 * 60, 17 * 60, 5)) : undefined;
  return { typ: 'protiSobe', s, v, zpozdeni: z || undefined, start, kdo, mista };
}

function zaSebou(r0: Rng, o: { start?: boolean; cil?: boolean } = {}): ZadaniSl {
  const kdo = r0.vyber(DOHANENI);
  const v: [number, number] = [rychlost(r0, kdo[0]), rychlost(r0, kdo[1])];
  const zpozdeni = r0.vyber([10, 12, 15, 20, 24, 30, 36, 40, 45, 60, 90]);
  const p: ZadaniSl = { typ: 'zaSebou', v, zpozdeni, kdo, misto: r0.vyber(MISTA_START) };
  if (o.start) p.start = r0.vyber(nasobky(6 * 60, 16 * 60, 5));
  if (o.cil) {
    // místo setkání: v1 · v2 · z / (v2 − v1); cíl kousek před ním, nebo za ním
    const s = (v[0] * v[1] * zpozdeni) / 60 / (v[1] - v[0]);
    const k = r0.vyber([0.6, 0.75, 0.8, 1.25, 1.5, 2]);
    p.cil = Math.max(1, Math.round((s * k) / 5) * 5);
  }
  return p;
}

function prace2(r0: Rng): ZadaniSl {
  const kontext = r0.vyber(['lide', 'lide', 'lide', 'tiskarny', 'zednici', 'bazen'] as const);
  if (kontext === 'tiskarny') return { typ: 'prace', doby: [r0.vyber(nasobky(10, 60, 5)), r0.vyber(nasobky(10, 60, 5))], jednotka: 'min', kontext };
  if (kontext === 'zednici') return { typ: 'prace', doby: [r0.vyber(nasobky(6, 30, 1)), r0.vyber(nasobky(6, 30, 1))], jednotka: 'dny', kontext };
  const doby = [r0.cislo(2, 12), r0.cislo(2, 12)];
  if (kontext === 'bazen') return { typ: 'prace', doby, kontext };
  return { typ: 'prace', doby, kontext, lide: dvaLide(r0), cinnost: r0.vyber(CIN) };
}

// ---------------------------------------------------------------------------
// Úroveň 1: Na začátku

const POHYB_JEDNODUCHY = [
  { n: 'cyklista', ted: 'jede', ujede: 'ujede', v: [12, 24] },
  { n: 'chodec', ted: 'jde', ujede: 'ujde', v: [3, 6] },
  { n: 'běžec', ted: 'běží', ujede: 'uběhne', v: [8, 15] },
  { n: 'autobus', ted: 'jede', ujede: 'ujede', v: [40, 80] },
  { n: 'traktor', ted: 'jede', ujede: 'ujede', v: [15, 30] },
];

/** Dráha za dobu v minutách, nebo doba z rovnice v · x = s. */
function draha(r0: Rng, id: string, u: Uroven): Priklad {
  for (;;) {
    const k = r0.vyber(POHYB_JEDNODUCHY);
    const v = r0.cislo(k.v[0], k.v[1]);
    const t = r0.vyber([10, 12, 15, 20, 24, 30, 36, 40, 45, 48, 50, 75, 80, 90]);
    const s = zkrat(zl(v * t, 60));
    if (!pekne(s) || t % 60 === 0) continue;
    const h = zkrat(zl(t, 60));
    const prevod = { popis: 'Rychlost je v km/h, a tak převeď dobu na hodiny: hodina má 60 minut.', latex: `${t}\\ \\text{min} = \\frac{${t}}{60}\\ \\text{h} = ${texQ(h)}\\ \\text{h}` };
    const zacatek = `${cap(k.n)} ${k.ted} průměrnou rychlostí ${v} km/h.`;
    if (r0.dalsi() < 0.5) {
      const zaver = `s = ${v} \\cdot ${texQ(h)} = ${texQ(s)}\\ \\text{km}`;
      return priklad(id, u, {
        slovni: `${zacatek} Kolik kilometrů ${k.ujede} za ${t} min?`,
        zadaniTex: zaver,
        odpoved: { typ: 'hodnota', hodnota: s, tex: `${texQ(s)}\\ \\text{km}` },
        jednotka: 'km',
        reseni: [{ reseni: { kroky: [prevod, { popis: 'Dráha je rychlost krát doba: $s = v \\cdot t$.', latex: zaver }], zadaniTex: zaver, zaverTex: zaver } }],
        napoveda: 'Dráha je rychlost krát doba: s = v · t. Rychlost je v km/h, a tak dobu nejdřív převeď na hodiny.',
      });
    }
    const r = resRovnici(`${v}x = ${texQ(s).replace('{,}', ',')}`);
    const zaver = `x = ${texQ(h)}\\ \\text{h} = ${t}\\ \\text{min}`;
    return priklad(id, u, {
      slovni: `${zacatek} Za kolik minut ${k.ujede} ${textQ(s)} km?`,
      zadaniTex: r.zadaniTex,
      odpoved: { typ: 'hodnota', hodnota: zl(t), tex: `${t}\\ \\text{min}` },
      jednotka: 'min',
      reseni: [
        {
          reseni: {
            kroky: [
              { popis: `Dobu označ $x$ (v hodinách, protože rychlost je v km/h). Dráha je rychlost krát doba, a tak za $x$ hodin ${k.ujede} $${v}x$ km:`, latex: r.zadaniTex },
              ...r.kroky,
              { popis: 'Převeď hodiny na minuty: hodina má 60 minut.', latex: zaver },
            ],
            zadaniTex: r.zadaniTex,
            zaverTex: zaver,
          },
        },
      ],
      napoveda: 'Dobu označ x (v hodinách). Dráha je rychlost krát doba, a tak platí v · x = s. Výsledek v hodinách převeď na minuty.',
    });
  }
}

/** Jakou část práce udělá za několik hodin. */
function cast(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.cislo(3, 12);
  const t = r0.cislo(1, a - 1);
  const q = zkrat(zl(t, a));
  const fr = (z: Zlomek) => (z.j === 1 ? String(z.c) : `\\frac{${z.c}}{${z.j}}`);
  let uvod: string;
  let otazka: string;
  if (r0.dalsi() < 0.3) {
    uvod = `Přítok naplní prázdný bazén za ${a} h.`;
    otazka = `Jakou část bazénu naplní za ${t} h?`;
  } else {
    const c = CINNOSTI[r0.vyber(CIN)];
    const kdo = PRACOVNICI[r0.vyber(LIDE)];
    uvod = `${cap(kdo.n)} by ${kdo.sam} ${c.sloveso}${kdo.l} ${c.co} za ${a} h.`;
    otazka = `Jakou část ${c.cast} stihne ${kdo.sam} za ${t} h?`;
  }
  const jedna = zl(1, a);
  const zaver = t === 1 ? `1 : ${a} = \\frac{1}{${a}}` : `${t} \\cdot \\frac{1}{${a}} = \\frac{${t}}{${a}}${q.j !== a ? ` = ${fr(q)}` : ''}`;
  const kroky: Krok[] = [{ popis: `Celou práci ber jako $1$. Za 1 hodinu se udělá ${a}. díl práce:`, latex: `1 : ${a} = ${fr(jedna)}` }];
  if (t > 1) kroky.push({ popis: `Za ${t} h se udělá ${t}krát víc:`, latex: zaver });
  return priklad(id, u, {
    slovni: `${uvod} ${otazka} Napiš ji jako zlomek.`,
    zadaniTex: zaver,
    odpoved: { typ: 'hodnota', hodnota: q, tex: fr(q) },
    reseni: [{ reseni: { kroky, zadaniTex: zaver, zaverTex: zaver } }],
    napoveda: `Celá práce je 1. Kdo ji udělá za ${a} h, udělá za 1 h jednu ${a === 4 ? 'čtvrtinu' : 'její část'}: 1/${a}.`,
  });
}

const PISMENA = ['A', 'B', 'C'];
/** Která rovnice popisuje úlohu? Špatné možnosti jsou typické chyby. */
function ktera(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.vyber(['proti', 'dohnani', 'prace'] as const);
  let p: ZadaniSl;
  let spravna: string;
  let spatne: string[];
  let vysvetleni: string;
  if (druh === 'proti') {
    const { p: q } = najdi(r0, () => protiSobe(r0, { jednoduche: true }));
    p = q;
    const [v1, v2] = (q as Extract<ZadaniSl, { typ: 'protiSobe' }>).v;
    const s = (q as Extract<ZadaniSl, { typ: 'protiSobe' }>).s;
    spravna = `${v1}x + ${v2}x = ${tc(s)}`;
    spatne = [`${v1}x = ${v2}x + ${tc(s)}`, `${tc(s)}x = ${v1} + ${v2}`];
    vysvetleni = 'Jedou proti sobě, a tak dráhy obou dají dohromady celou vzdálenost: $s_1 + s_2 = s$. Dráha je rychlost krát doba, ne vzdálenost krát doba.';
  } else if (druh === 'dohnani') {
    const { p: q } = najdi(r0, () => zaSebou(r0), (_, z) => (z as { zpozdeni: number }).zpozdeni !== 60);
    p = q;
    const z = q as Extract<ZadaniSl, { typ: 'zaSebou' }>;
    const [v1, v2] = z.v;
    const zh = texQ(zkrat(zl(z.zpozdeni, 60)));
    spravna = `${v1}(x + ${zh}) = ${v2}x`;
    spatne = [`${v1}x = ${v2}(x + ${zh})`, `${v1}(x + ${z.zpozdeni}) = ${v2}x`];
    vysvetleni = `Kdo vyjel dřív, jede déle: o ${z.zpozdeni} min, tedy o $${zh}$ h. Když ho druhý dohoní, ujeli oba stejnou dráhu: $s_1 = s_2$. Minuty je potřeba převést na hodiny.`;
  } else {
    const a = r0.cislo(2, 9);
    let b = r0.cislo(2, 9);
    while (b === a) b = r0.cislo(2, 9);
    const lide = dvaLide(r0);
    p = { typ: 'prace', doby: [a, b], kontext: 'lide', lide, cinnost: r0.vyber(CIN) };
    spravna = `\\frac{x}{${a}} + \\frac{x}{${b}} = 1`;
    spatne = [`x = ${a} + ${b}`, `x = \\frac{${a} + ${b}}{2}`];
    vysvetleni = `Za 1 hodinu udělá první $\\frac{1}{${a}}$ práce, druhý $\\frac{1}{${b}}$. Za $x$ hodin udělají $\\frac{x}{${a}}$ a $\\frac{x}{${b}}$ a dohromady celou práci, tedy $1$. Doby se nesčítají ani neprůměrují: spolu jsou hotovi dřív než každý sám.`;
  }
  const r = resSlovni(p);
  const moznosti = [spravna, ...spatne];
  // zamíchej
  const poradi = [0, 1, 2].sort(() => r0.dalsi() - 0.5);
  const spravne = poradi.indexOf(0);
  const seznam = poradi.map((k, i) => `${PISMENA[i]}: $${moznosti[k]}$`).join(', ');
  const zaverTex = `\\text{${PISMENA[spravne]}: } ${spravna}`;
  return priklad(id, u, {
    slovni: `${bezOtazky(r.uloha)} Neznámá $x$ je ${druh === 'prace' ? 'doba společné práce v hodinách' : druh === 'proti' ? 'doba jízdy do setkání v hodinách' : 'doba jízdy toho, kdo dohání, v hodinách'}. Která rovnice úlohu popisuje? ${seznam}.`,
    zadaniTex: r.zadaniTex,
    odpoved: { typ: 'volba', moznosti: PISMENA, spravne },
    reseni: [{ reseni: { kroky: [{ popis: vysvetleni, latex: spravna }], zadaniTex: spravna, zaverTex } }],
    pohyb: r.obrazek,
    napoveda: NAPOVEDA[r.druh],
  });
}

function proti1(r0: Rng, id: string, u: Uroven): Priklad {
  const { r } = najdi(r0, () => protiSobe(r0, { jednoduche: true }));
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
}

// ---------------------------------------------------------------------------
// Úroveň 2: Na cestě

const proti: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => protiSobe(r0));
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};
const dohanen: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => zaSebou(r0));
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};
const naskok: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const kdo = r0.vyber([['chodec', 'cyklista'], ['turistka', 'cyklista'], ['bezec', 'cyklistka'], ['traktor', 'auto'], ['cyklista', 'motorkar'], ['nakladak', 'auto']]);
    return { typ: 'naskok', v: [rychlost(r0, kdo[0]), rychlost(r0, kdo[1])], naskok: r0.cislo(2, kdo[0] === 'traktor' || kdo[0] === 'nakladak' ? 30 : 12), kdo };
  });
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};
const prace: Gen = (r0, id, u) => zUlohy(id, u, najdi(r0, () => prace2(r0)).r);
const smes: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const c2 = r0.cislo(8, 40);
    const c1 = c2 + r0.cislo(4, 30);
    const x = r0.cislo(2, 40);
    const y = r0.cislo(2, 40);
    const cena = (c1 * x + c2 * y) / (x + y);
    if (Math.round(cena * 100) !== cena * 100) return { typ: 'smesCena', ceny: [c1, c2], cena: 0, celkem: 0 };
    return { typ: 'smesCena', ceny: [c1, c2], cena, celkem: x + y, zbozi: r0.vyber(['bonbony', 'kava', 'caj', 'orechy', 'jablka']) };
  });
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};
const kusy: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const kontext = r0.vyber(['zmrzlina', 'vstupenky'] as const);
    const c1 = kontext === 'zmrzlina' ? r0.vyber(nasobky(20, 40, 5)) : r0.vyber(nasobky(50, 120, 10));
    const c2 = c1 + (kontext === 'zmrzlina' ? r0.vyber([5, 10, 15]) : r0.vyber([20, 30, 40, 50]));
    const x = r0.cislo(10, 150);
    const y = r0.cislo(10, 150);
    return { typ: 'smesKusy', ceny: [c1, c2], kusu: x + y, trzba: c1 * x + c2 * y, kontext };
  });
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};
const roztok: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const p2 = r0.vyber(nasobky(5, 40, 5));
    const p1 = p2 + r0.vyber(nasobky(10, 50, 5));
    const x = r0.vyber(nasobky(0.5, 8, 0.5));
    const y = r0.vyber(nasobky(0.5, 8, 0.5));
    const pr = (p1 * x + p2 * y) / (x + y);
    return { typ: 'roztok', procenta: [p1, p2], procento: Number.isInteger(pr) ? pr : -1, celkem: x + y, latka: r0.vyber(['soli', 'cukru', 'kyseliny']) };
  });
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};

// ---------------------------------------------------------------------------
// Úroveň 3: Splněno

const protiCas: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => protiSobe(r0, { zpozdeni: true, start: r0.dalsi() < 0.7 }));
  return zUlohy(id, u, r, r0.cislo(0, r.vysledky.length - 1));
};
const dohanenCas: Gen = (r0, id, u) => {
  const cil = r0.dalsi() < 0.4;
  const { r } = najdi(r0, () => zaSebou(r0, { start: !cil, cil }));
  return zUlohy(id, u, r, cil ? 0 : r0.cislo(0, r.vysledky.length - 1));
};
const tamZpet: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const kdo = r0.vyber(['cyklista', 'cyklistka', 'turista', 'turistka', 'bezec', 'auto']);
    const v1 = rychlost(r0, kdo);
    let v2 = rychlost(r0, kdo);
    while (v2 === v1) v2 = rychlost(r0, kdo);
    const s = r0.cislo(kdo === 'auto' ? 30 : 4, kdo === 'auto' ? 150 : 40);
    const celkem = (s / v1 + s / v2) * 60;
    return { typ: 'tamZpet', v: [v1, v2], celkem: Number.isInteger(celkem) ? celkem : -1, kdo, mista: r0.vyber(MISTA_D) };
  });
  return zUlohy(id, u, r);
};
const pracePredem: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    if (r0.dalsi() < 0.35) return { typ: 'prace', doby: [r0.cislo(4, 24), r0.cislo(4, 24), r0.cislo(4, 24)], kontext: 'bazen' };
    const kontext = r0.dalsi() < 0.25 ? 'bazen' : 'lide';
    const doby = [r0.cislo(3, 12), r0.cislo(3, 12)];
    const p: ZadaniSl = { typ: 'prace', doby, kontext, predem: r0.cislo(1, Math.max(1, doby[0] - 2)) };
    if (kontext === 'lide') Object.assign(p, { lide: dvaLide(r0), cinnost: r0.vyber(CIN) });
    return p;
  });
  return zUlohy(id, u, r);
};
const pritokOdtok: Gen = (r0, id, u) => zUlohy(id, u, najdi(r0, () => ({ typ: 'pritokOdtok', pritok: r0.cislo(2, 10), odtok: r0.cislo(3, 16) })).r);
const dobaJednoho: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const kontext = r0.dalsi() < 0.4 ? 'bazen' : 'lide';
    const p: ZadaniSl = { typ: 'dobaJednoho', spolu: r0.cislo(2, 12), prvni: r0.cislo(3, 30), kontext };
    if (kontext === 'lide') Object.assign(p, { lide: dvaLide(r0), cinnost: r0.vyber(CIN) });
    return p;
  }, (r) => jeCele(r.vysledky[0].hodnota));
  return zUlohy(id, u, r);
};
const redeni: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => ({ typ: 'redeni', mnozstvi: r0.vyber(nasobky(1, 20, 1)), procento: r0.vyber(nasobky(10, 60, 5)), cil: r0.vyber(nasobky(4, 50, 1)), latka: r0.vyber(['soli', 'cukru', 'octa']) }));
  return zUlohy(id, u, r);
};
const teplota: Gen = (r0, id, u) => {
  const { r } = najdi(r0, () => {
    const t1 = r0.vyber(nasobky(40, 100, 5));
    const t2 = r0.vyber(nasobky(5, 25, 5));
    if (r0.dalsi() < 0.5) return { typ: 'teplota', m: [r0.cislo(1, 30), r0.cislo(1, 30)], t: [t1, t2] };
    return { typ: 'teplotaMnozstvi', m: r0.cislo(2, 40), t: [t1, t2], cil: r0.cislo(t2 + 5, t1 - 5) };
  });
  return zUlohy(id, u, r);
};

// ---------------------------------------------------------------------------

export type TypPrikladu = 'draha' | 'cast' | 'ktera' | 'proti1' | 'proti' | 'dohanen' | 'naskok' | 'prace' | 'smes' | 'kusy' | 'roztok' | 'protiCas' | 'dohanenCas' | 'tamZpet' | 'pracePredem' | 'pritokOdtok' | 'dobaJednoho' | 'redeni' | 'teplota';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { draha, cast, ktera, proti1 },
  2: { proti, dohanen, naskok, prace, smes, kusy, roztok },
  3: { protiCas, dohanenCas, tamZpet, pracePredem, pritokOdtok, dobaJednoho, redeni, teplota },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['draha', 0.3], ['cast', 0.25], ['ktera', 0.25], ['proti1', 0.2]],
  2: [['proti', 0.18], ['dohanen', 0.16], ['naskok', 0.1], ['prace', 0.18], ['smes', 0.14], ['kusy', 0.12], ['roztok', 0.12]],
  3: [['protiCas', 0.16], ['dohanenCas', 0.16], ['tamZpet', 0.1], ['pracePredem', 0.14], ['pritokOdtok', 0.1], ['dobaJednoho', 0.1], ['redeni', 0.12], ['teplota', 0.12]],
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
  return TYPY[uroven][typ]!(r0, `sr${uroven}-${typ}-${seed}`, uroven);
}

export type { PohybObrazek };
