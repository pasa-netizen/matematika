// Generátor příkladů k tématu 2.50: mnohočleny, sčítání, odčítání, násobení, dělení jednočlenem,
// pravidla pro mocniny. Úrovně odpovídají metodické podpoře RVP ZV (MAT-MAT-005-ZV9-017
// „Modeluje reálné problémy pomocí výrazů, upravuje je a vyhodnocuje.“):
//   Na začátku  „Využívá manipulace s geometrickými útvary (algebraickými dlaždicemi) pro modelování
//               algebraických výrazů a jejich úpravy.“
//   Na cestě    „Sčítá a odčítá lineární výrazy i mnohočleny pomocí vizualizace.“, „Násobí mnohočlen
//               jednočlenem i mnohočlenem pomocí vizualizace.“, „Dělí mnohočlen jednočlenem pomocí
//               vizualizace.“
//   Splněno     „Sčítá a odčítá výrazy.“, „Násobí mnohočlen jednočlenem i mnohočlenem.“, „Dělí
//               mnohočlen jednočlenem.“, „Určí hodnotu a zjednoduší mocninné výrazy, použije k tomu
//               pravidla pro umocňování.“, „Používá výrazy pro znázornění problémových situací
//               s více proměnnými.“
// Na webu:
//   1 = Na začátku – mnohočlen z dlaždic, součet a rozdíl mnohočlenů z dlaždic (Konrádová 2020),
//       obsah obdélníku z dlaždic, sčítání podobných členů (cvičení Kuchaříková 2022), pojmy
//   2 = Na cestě   – sčítání a odčítání mnohočlenů, násobení, dělení a umocnění jednočlenů,
//       pravidla pro mocniny, mnohočlen krát jednočlen, děleno jednočlenem, dvojčlen krát dvojčlen
//       s obrázkem obdélníku z dlaždic
//   3 = Splněno    – násobení mnohočlenů (i se dvěma proměnnými, RVP: (3x + 4y)(2x + 5y)),
//       zjednodušení výrazu s více závorkami (Hejný: 3(4 + x) − 2x + 8(x + 2)), mocninné výrazy,
//       hodnota mocninného výrazu, slovní úlohy s více proměnnými

import { dlazdicePostup, dvojclenText, mn, mnZUzlu, normuj, opacnyMn, prectiMn, rovnaMn, soucetMn, kratMn, stupenMn, texMn, trojclenText, upravPostup, hodnotaMnPostup, type ChybaOdpovedi, type Clen, type DlazdiceZadani, type Dvojclen, type Mn, type Trojclen } from './mnohocleny.ts';
import { texV } from './vyrazy.ts';
import { zl, type Krok } from './zlomky.ts';
import type { Odpoved, Priklad, Uroven } from './priklad.ts';
import { rng } from './generator-zlomky.ts';

type Rng = ReturnType<typeof rng>;

// ---------------------------------------------------------------------------
// Pomocné funkce

/** Mnohočlen jako text, který se dá zase přečíst (3x^{2} - x + \frac{1}{2} → 3x^{2} - x + (1/2)). */
const textMn = (m: Mn) => (m.length ? texMn(m).replace(/\\frac\{(\d+)\}\{(\d+)\}/g, '($1/$2)') : '0');
/** Jednočlen v závorce, když je záporný (pro skládání zadání). */
const zav = (t: string) => (t.startsWith('-') ? `(${t})` : t);
const clenText = (k: number, e: Record<string, number>) => textMn(normuj([{ k: zl(k), e }]));

function odpMn(vysl: Mn, chyby: ChybaOdpovedi[] = []): Odpoved {
  const videne: Mn[] = [vysl];
  const ch = chyby.filter((c) => {
    const m = mn(c.vyraz);
    if (videne.some((v) => rovnaMn(v, m))) return false;
    videne.push(m);
    return true;
  });
  return { typ: 'mnohoclen', vyraz: textMn(vysl), tex: vysl.length ? texMn(vysl) : '0', chyby: ch.length ? ch : undefined };
}

function priklad(id: string, u: Uroven, x: Omit<Priklad, 'id' | 'uroven'>): Priklad {
  return { id, uroven: u, ...x };
}

interface Volby {
  pokyn?: string;
  chyby?: ChybaOdpovedi[];
  napoveda: string;
  dlazdice?: DlazdiceZadani;
  /** kroky před postupem úpravy (sestavení výrazu, dlaždice) */
  uvod?: Krok[];
  slovni?: string;
  jednotka?: string;
}

/** Úloha „uprav výraz“ s postupem z knihovny. */
function upravPriklad(id: string, u: Uroven, zapis: string, v: Volby): Priklad {
  const r = upravPostup(zapis);
  const reseni = v.uvod ? { ...r, kroky: [...v.uvod, ...r.kroky] } : r;
  return priklad(id, u, {
    slovni: v.slovni,
    pokyn: v.slovni ? undefined : v.pokyn ?? 'Uprav výraz.',
    zadaniTex: r.zadaniTex,
    odpoved: odpMn(r.vysl, v.chyby),
    reseni: [{ reseni }],
    napoveda: v.napoveda,
    dlazdice: v.dlazdice,
    jednotka: v.jednotka,
  });
}

const nenula = (r0: Rng, a: number, b: number) => {
  for (;;) {
    const x = r0.cislo(a, b);
    if (x) return x;
  }
};

const NAP_ZAVORKY = 'Před závorkou s plus členy jen opiš. Před závorkou s minus změň znaménko u každého členu v závorce. Pak sečti podobné členy: stejné proměnné se stejnými mocniteli.';
const NAP_PODOBNE = 'Podobné členy mají stejné proměnné se stejnými mocniteli, třeba 3x a −5x, nebo x² a 2x². Sečti jejich koeficienty, proměnnou s mocnitelem opiš. Čísla bez proměnné sečti zvlášť.';
const NAP_JEDNOCLEN = 'Vynásob zvlášť koeficienty a zvlášť mocniny se stejným základem: aᵐ · aⁿ = aᵐ⁺ⁿ. Při dělení koeficienty vyděl a mocnitele odečti. Při umocnění umocni každého činitele.';
const NAP_ROZNASOB = 'Jednočlenem před závorkou vynásob každý člen v závorce, i se znaménkem. Pak uprav jednotlivé součiny.';
const NAP_KAZDY = 'Vynásob každý člen prvního mnohočlenu každým členem druhého. Pak sečti podobné členy.';
const NAP_DELENI = 'Vyděl jednočlenem každý člen mnohočlenu: koeficienty vyděl, u stejných proměnných odečti mocnitele.';

const CH_MINUS_PRVNI = 'Před závorkou je minus, a tak změň znaménko u každého členu v závorce, ne jen u prvního. Odečíst mnohočlen znamená přičíst opačný mnohočlen.';
const CH_MINUS_ZADNY = 'Před závorkou je minus: odečítáš celý mnohočlen, a tak u každého jeho členu změň znaménko.';
const CH_JEN_PRVNI = 'Jednočlenem před závorkou vynásob každý člen v závorce, ne jen první.';
const CH_DVA_SOUCINY = 'Vynásob každý člen prvního mnohočlenu každým členem druhého. U dvou dvojčlenů vzniknou čtyři součiny, ne dva.';
const CH_MOC_KRAT = 'Při násobení mocnin se stejným základem mocnitele sčítáš, nenásobíš: a³ · a² = a⁵.';
const CH_MOC_SOUCET = 'U mocniny mocniny mocnitele násobíš, nesčítáš: (a²)³ = a² · a² · a² = a⁶.';
const CH_KOEF = 'Umocni i koeficient: (2a)³ = 2³ · a³ = 8a³.';
const CH_DEL_PRVNI = 'Jednočlenem vyděl každý člen mnohočlenu, ne jen první.';

/** Chyba: od mnohočlenu se odečte jen první člen druhého, ostatní se přičtou. */
function chybaJenPrvni(A: Mn, B: Mn): ChybaOdpovedi[] {
  const [prvni, ...ostatni] = B;
  return [
    { vyraz: textMn(soucetMn(soucetMn(A, opacnyMn([prvni])), normuj(ostatni))), zprava: CH_MINUS_PRVNI },
    { vyraz: textMn(soucetMn(A, B)), zprava: CH_MINUS_ZADNY },
  ];
}

// ---------------------------------------------------------------------------
// Úroveň 1: dlaždice a podobné členy

const nahodnyTrojclen = (r0: Rng, maxA: number, maxB: number, maxC: number): Trojclen => {
  for (;;) {
    const t = { a: r0.cislo(-maxA, maxA), b: r0.cislo(-maxB, maxB), c: r0.cislo(-maxC, maxC) };
    const nenulove = [t.a, t.b, t.c].filter(Boolean).length;
    if (nenulove >= 2 && (t.a || t.b)) return t;
  }
};
const trojMn = (t: Trojclen) => mn(trojclenText(t));

function dlazdiceCti(r0: Rng, id: string, u: Uroven): Priklad {
  const t = nahodnyTrojclen(r0, 3, 4, 5);
  const r = dlazdicePostup(t);
  return priklad(id, u, {
    pokyn: 'Jaký mnohočlen je složený z dlaždic? Zapiš ho.',
    zadaniTex: '',
    zobrazeniTex: '',
    dlazdice: { typ: 'skupiny', skupiny: [t] },
    odpoved: odpMn(r.vysl),
    reseni: [{ reseni: r }],
    napoveda: 'Velký čtverec je x², obdélník x, malý čtverec 1. Zelené dlaždice jsou kladné, červené šrafované záporné. Spočítej dlaždice každého tvaru.',
  });
}

function dlazdiceSecti(r0: Rng, id: string, u: Uroven): Priklad {
  const A = nahodnyTrojclen(r0, 2, 3, 4);
  const B = nahodnyTrojclen(r0, 2, 3, 4);
  const op = r0.dalsi() < 0.6 ? '+' : '-';
  const zapis = `(${trojclenText(A)}) ${op} (${trojclenText(B)})`;
  const uvod: Krok[] = [
    op === '+'
      ? { popis: 'Dlaždice obou mnohočlenů dej dohromady a seskup podle tvaru. Zelená a červená dlaždice stejného tvaru se vynulují: dají dohromady nulu.' }
      : { popis: 'Odečíst mnohočlen znamená přičíst opačný mnohočlen: u druhého mnohočlenu otoč každou dlaždici na opačnou barvu. Pak dlaždice dej dohromady. Zelená a červená dlaždice stejného tvaru se vynulují.' },
  ];
  return upravPriklad(id, u, zapis, {
    pokyn: op === '+' ? 'Sečti mnohočleny z dlaždic.' : 'Odečti mnohočleny z dlaždic.',
    dlazdice: { typ: 'skupiny', skupiny: [A, B], op, popisky: true },
    uvod,
    chyby: op === '-' ? chybaJenPrvni(trojMn(A), trojMn(B)) : [],
    napoveda: op === '+' ? 'Dej k sobě dlaždice stejného tvaru. Zelená a červená stejného tvaru se navzájem vynulují. Spočítej, co zbude.' : 'Otoč všechny dlaždice druhého mnohočlenu na opačnou barvu a pak je přidej k prvnímu. Zelená a červená stejného tvaru se vynulují.',
  });
}

function obdelnik(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 3);
  let radek: Dvojclen;
  let sloupec: Dvojclen;
  if (druh === 0) {
    radek = { x: 1, c: r0.cislo(1, 3) };
    sloupec = { x: 1, c: r0.cislo(1, 4) };
  } else if (druh === 1) {
    radek = { x: 0, c: r0.cislo(2, 3) };
    sloupec = { x: 1, c: r0.cislo(1, 4) };
  } else if (druh === 2) {
    radek = { x: 1, c: 0 };
    sloupec = { x: 1, c: r0.cislo(1, 4) };
  } else {
    radek = { x: 2, c: r0.cislo(1, 2) };
    sloupec = { x: 1, c: r0.cislo(1, 3) };
  }
  const zapis = radek.c === 0 && radek.x === 1 ? `x(${dvojclenText(sloupec)})` : radek.x === 0 ? `${radek.c}(${dvojclenText(sloupec)})` : `(${dvojclenText(radek)})(${dvojclenText(sloupec)})`;
  return upravPriklad(id, u, zapis, {
    pokyn: 'Obdélník je složený z dlaždic. Strany jsou popsané. Zapiš jeho obsah mnohočlenem.',
    dlazdice: { typ: 'obdelnik', radek, sloupec, popisky: true },
    uvod: [{ popis: 'Obsah obdélníku je součin jeho stran. Každá dlaždice uvnitř je součinem jednoho dílu svislé strany a jednoho dílu vodorovné strany: x · x = x², x · 1 = x, 1 · 1 = 1.' }],
    chyby: radek.x && radek.c && sloupec.c ? [{ vyraz: textMn(normuj([{ k: zl(radek.x * sloupec.x), e: { x: 2 } }, { k: zl(radek.c * sloupec.c), e: {} }])), zprava: CH_DVA_SOUCINY }] : [],
    napoveda: 'Spočítej dlaždice uvnitř obdélníku: velké čtverce x², obdélníky x, malé čtverce 1.',
  });
}

/** Sčítání podobných členů (podle cvičení Kuchaříková 2022: 2X² + 3X − X² − 2X, 3X − 4X² − 5 + 3X). */
function podobne(r0: Rng, id: string, u: Uroven): Priklad {
  const dve = r0.dalsi() < 0.35;
  const typy: Record<string, number>[] = dve ? [{ a: 1 }, { b: 1 }, {}] : [{ x: 2 }, { x: 1 }, {}];
  for (;;) {
    const cleny: Clen[] = [];
    for (const e of typy) {
      const kolik = r0.cislo(0, 2);
      for (let i = 0; i < kolik; i++) cleny.push({ k: zl(nenula(r0, -5, 5)), e });
    }
    if (cleny.length < 4 || cleny.length > 5) continue;
    // zamíchat
    for (let i = cleny.length - 1; i > 0; i--) {
      const j = r0.cislo(0, i);
      [cleny[i], cleny[j]] = [cleny[j], cleny[i]];
    }
    const zapis = cleny.map((c, i) => (i === 0 ? textMn([c]) : c.k.c < 0 ? ` - ${textMn([{ k: zl(-c.k.c), e: c.e }])}` : ` + ${textMn([c])}`)).join('');
    const vysl = mn(zapis);
    const druhu = new Set(cleny.map((c) => Object.keys(c.e).join())).size;
    if (!vysl.length || druhu === cleny.length) continue;
    // chyba: při sčítání se sečtou i mocnitele (3x + 2x = 5x²)
    const chyby: ChybaOdpovedi[] = [];
    if (!dve) {
      const sx = vysl.find((c) => c.e.x === 1);
      if (sx) chyby.push({ vyraz: textMn(soucetMn(vysl.filter((c) => c.e.x !== 1), [{ k: sx.k, e: { x: 2 } }])), zprava: 'Při sčítání podobných členů sčítáš jen koeficienty, mocnitel zůstává: 3x + 2x = 5x, ne 5x².' });
    }
    return upravPriklad(id, u, zapis, { pokyn: 'Sečti podobné členy.', chyby, napoveda: NAP_PODOBNE });
  }
}

function pojmy(r0: Rng, id: string, u: Uroven): Priklad {
  const t = nahodnyTrojclen(r0, 4, 6, 9);
  const m = trojMn(t);
  const otazka = r0.cislo(0, 2);
  const mt = texMn(m);
  if (otazka === 0) {
    return priklad(id, u, {
      pokyn: 'Kolik členů má mnohočlen?',
      zadaniTex: mt,
      zobrazeniTex: mt,
      odpoved: { typ: 'cislo', hodnota: m.length },
      reseni: [{ reseni: { kroky: [{ popis: 'Mnohočlen je součet jednočlenů. Každý jednočlen je jeden člen. Znaménko před členem patří k němu.' }, { popis: `Členy: ${m.map((c) => `$${texMn([c])}$`).join(', ')}.` }], zadaniTex: mt, zaverTex: `\\text{počet členů: } ${m.length}` } }],
      napoveda: 'Členy jsou oddělené znaménky + a −. Spočítej je.',
    });
  }
  if (otazka === 1) {
    const c = r0.vyber(m.filter((x) => Object.keys(x.e).length));
    const co = texMn([{ k: zl(1), e: c.e }]);
    return priklad(id, u, {
      pokyn: `Jaký koeficient má člen s $${co}$?`,
      zadaniTex: mt,
      zobrazeniTex: mt,
      odpoved: { typ: 'hodnota', hodnota: c.k, tex: String(c.k.c) },
      reseni: [{ reseni: { kroky: [{ popis: `Koeficient je číslo, kterým se násobí proměnná. Člen s ${'$' + co + '$'} je ${'$' + texMn([c]) + '$'}. Znaménko patří ke koeficientu${Math.abs(c.k.c) === 1 ? ' a jednička se nepíše' : ''}.` }], zadaniTex: mt, zaverTex: `\\text{koeficient} = ${c.k.c}` } }],
      napoveda: 'Koeficient je číslo před proměnnou, i se znaménkem. Když před proměnnou žádné číslo není, je koeficient 1 (nebo −1).',
    });
  }
  const st = stupenMn(m);
  return priklad(id, u, {
    pokyn: 'Jakého stupně je mnohočlen?',
    zadaniTex: mt,
    zobrazeniTex: mt,
    odpoved: { typ: 'cislo', hodnota: st },
    reseni: [{ reseni: { kroky: [{ popis: `Stupeň mnohočlenu je nejvyšší mocnitel proměnné u jeho členů (číslo bez proměnné má stupeň 0). Nejvyšší mocnina je ${'$' + texMn([{ k: zl(1), e: { x: st } }]) + '$'}.` }], zadaniTex: mt, zaverTex: `\\text{stupeň} = ${st}` } }],
    napoveda: 'Najdi člen s nejvyšší mocninou proměnné. Její mocnitel je stupeň mnohočlenu (x = x¹).',
  });
}

// ---------------------------------------------------------------------------
// Úroveň 2

function scitani(r0: Rng, id: string, u: Uroven): Priklad {
  const op = r0.dalsi() < 0.55 ? '-' : '+';
  let A: Mn;
  let B: Mn;
  if (r0.dalsi() < 0.3) {
    const t = () => normuj([{ k: zl(nenula(r0, -6, 6)), e: { a: 1 } }, { k: zl(nenula(r0, -6, 6)), e: { b: 1 } }, { k: zl(r0.cislo(-6, 6)), e: {} }]);
    A = t();
    B = t();
  } else {
    A = trojMn(nahodnyTrojclen(r0, 4, 6, 8));
    B = trojMn(nahodnyTrojclen(r0, 4, 6, 8));
  }
  const zapis = `(${textMn(A)}) ${op} (${textMn(B)})`;
  return upravPriklad(id, u, zapis, { chyby: op === '-' ? chybaJenPrvni(A, B) : [], napoveda: NAP_ZAVORKY });
}

/** Násobení, dělení a umocnění jednočlenů. */
function jednoclen(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 2);
  const [v, w] = r0.vyber([
    ['a', 'b'],
    ['x', 'y'],
    ['m', 'n'],
  ]);
  if (druh === 0) {
    const e1 = { [v]: r0.cislo(1, 4), [w]: r0.cislo(0, 2) };
    const e2 = { [v]: r0.cislo(1, 3), [w]: r0.cislo(0, 3) };
    for (const e of [e1, e2]) if (!e[w]) delete e[w];
    const k1 = nenula(r0, -5, 6);
    const k2 = nenula(r0, -4, 6);
    const zapis = `${clenText(k1, e1)} * ${zav(clenText(k2, e2))}`;
    const spatne = normuj([{ k: zl(k1 * k2), e: Object.fromEntries(Object.keys({ ...e1, ...e2 }).map((x) => [x, (e1[x] ?? 1) * (e2[x] ?? 1)])) }]);
    return upravPriklad(id, u, zapis, { pokyn: 'Vynásob jednočleny.', chyby: [{ vyraz: textMn(spatne), zprava: CH_MOC_KRAT }], napoveda: NAP_JEDNOCLEN });
  }
  if (druh === 1) {
    const q = { [v]: r0.cislo(1, 3), [w]: r0.cislo(0, 2) };
    const d = { [v]: r0.cislo(1, 3), [w]: r0.cislo(0, 1) };
    for (const e of [q, d]) if (!e[w]) delete e[w];
    const kq = nenula(r0, -5, 5);
    const kd = nenula(r0, -4, 5);
    const P = normuj([{ k: zl(kq * kd), e: Object.fromEntries(Object.keys({ ...q, ...d }).map((x) => [x, (q[x] ?? 0) + (d[x] ?? 0)])) }]);
    const zapis = `${textMn(P)} : ${zav(clenText(kd, d))}`;
    return upravPriklad(id, u, zapis, { pokyn: 'Vyděl jednočleny.', napoveda: NAP_JEDNOCLEN });
  }
  const k = r0.vyber([1, 2, 3, -1, -2]);
  const e = { [v]: r0.cislo(1, 3), [w]: r0.cislo(0, 2) };
  if (!e[w]) delete e[w];
  const n = r0.vyber([2, 2, 3]);
  const zapis = `(${clenText(k, e)})^${n}`;
  const chyby: ChybaOdpovedi[] = [{ vyraz: textMn(normuj([{ k: zl(k ** n), e: Object.fromEntries(Object.entries(e).map(([x, m]) => [x, m + n])) }])), zprava: CH_MOC_SOUCET }];
  if (Math.abs(k) > 1) chyby.push({ vyraz: textMn(normuj([{ k: zl(k), e: Object.fromEntries(Object.entries(e).map(([x, m]) => [x, m * n])) }])), zprava: CH_KOEF });
  return upravPriklad(id, u, zapis, { pokyn: 'Umocni jednočlen.', chyby, napoveda: NAP_JEDNOCLEN });
}

/** Pravidla pro mocniny s proměnnou. */
function pravidla(r0: Rng, id: string, u: Uroven): Priklad {
  const v = r0.vyber(['a', 'x', 'y', 'b', 'n']);
  const m = r0.cislo(2, 7);
  const n = r0.cislo(2, 5);
  const druh = r0.cislo(0, 4);
  let zapis: string;
  let chyby: ChybaOdpovedi[] = [];
  if (druh === 0) {
    zapis = `${v}^${m} * ${v}^${n}`;
    chyby = [{ vyraz: `${v}^{${m * n}}`, zprava: CH_MOC_KRAT }];
  } else if (druh === 1) {
    const mm = m + n;
    zapis = `${v}^{${mm}} : ${v}^${n}`;
    chyby = mm % n === 0 ? [{ vyraz: `${v}^{${mm / n}}`, zprava: 'Při dělení mocnin se stejným základem mocnitele odečítáš, nedělíš.' }] : [];
  } else if (druh === 2) {
    const mm = r0.cislo(2, 4);
    const nn = r0.cislo(2, 3);
    zapis = `(${v}^${mm})^${nn}`;
    chyby = [{ vyraz: `${v}^{${mm + nn}}`, zprava: CH_MOC_SOUCET }];
  } else if (druh === 3) {
    zapis = `${v}^${Math.min(m, 6)} * ${v} * ${v}^${n}`;
    chyby = [{ vyraz: `${v}^{${Math.min(m, 6) + n}}`, zprava: 'Samotné písmeno je první mocnina: a = a¹. Její mocnitel 1 také přičti.' }];
  } else {
    const mm = r0.cislo(2, 3);
    const nn = r0.cislo(2, 3);
    const p = r0.cislo(1, mm * nn - 1);
    zapis = `(${v}^${mm})^${nn} : ${clenText(1, { [v]: p })}`;
  }
  return upravPriklad(id, u, zapis, { pokyn: 'Zapiš jako jednu mocninu.', chyby, napoveda: 'aᵐ · aⁿ = aᵐ⁺ⁿ (mocnitele sečti), aᵐ : aⁿ = aᵐ⁻ⁿ (odečti), (aᵐ)ⁿ = aᵐ·ⁿ (vynásob). Samotné a je a¹.' });
}

function nahodnyJednoclen(r0: Rng, v: string, maxM: number, w?: string): Clen {
  const e: Record<string, number> = {};
  const m = r0.cislo(w ? 0 : 1, maxM);
  if (m) e[v] = m;
  if (w && (r0.dalsi() < 0.6 || !m)) e[w] = r0.cislo(1, 2);
  return { k: zl(nenula(r0, -5, 5)), e };
}

function kratJednoclen(r0: Rng, id: string, u: Uroven): Priklad {
  const v = r0.vyber(['x', 'a', 'y']);
  const M = nahodnyJednoclen(r0, v, 2);
  const P = trojMn(nahodnyTrojclen(r0, 3, 5, 7)).map((c) => ({ k: c.k, e: c.e.x ? { [v]: c.e.x } : {} }));
  const PT = textMn(normuj(P));
  const MT = textMn([M]);
  const zapis = r0.dalsi() < 0.75 ? `${MT}(${PT})` : `(${PT}) * ${zav(MT)}`;
  const [prvni, ...ost] = normuj(P);
  return upravPriklad(id, u, zapis, { pokyn: 'Roznásob.', chyby: [{ vyraz: textMn(soucetMn(kratMn([M], [prvni]), normuj(ost))), zprava: CH_JEN_PRVNI }], napoveda: NAP_ROZNASOB });
}

function deleno(r0: Rng, id: string, u: Uroven): Priklad {
  const [v, w] = r0.vyber([
    ['x', 'y'],
    ['a', 'b'],
  ]);
  const dve = r0.dalsi() < 0.3;
  const M: Clen = { k: zl(r0.vyber([2, 3, 4, 5, -2, -3])), e: dve ? { [v]: 1, [w]: 1 } : { [v]: r0.cislo(1, 2) } };
  const Q = dve
    ? normuj([{ k: zl(nenula(r0, -5, 5)), e: { [v]: 1 } }, { k: zl(nenula(r0, -5, 5)), e: { [w]: 1 } }, { k: zl(nenula(r0, -5, 5)), e: {} }])
    : trojMn(nahodnyTrojclen(r0, 4, 5, 6)).map((c) => ({ k: c.k, e: c.e.x ? { [v]: c.e.x } : {} }));
  const P = kratMn(normuj(Q), [M]);
  const zapis = r0.dalsi() < 0.6 ? `(${textMn(P)}) : ${zav(textMn([M]))}` : `(${textMn(P)})/(${textMn([M])})`;
  const [prvni, ...ost] = P;
  const jenPrvni = soucetMn(mnZUzlu(prectiMn(`${textMn([prvni])} : ${zav(textMn([M]))}`)), normuj(ost));
  return upravPriklad(id, u, zapis, { pokyn: 'Vyděl mnohočlen jednočlenem.', chyby: [{ vyraz: textMn(jenPrvni), zprava: CH_DEL_PRVNI }], napoveda: NAP_DELENI });
}

function dvojclen(r0: Rng, id: string, u: Uroven): Priklad {
  const p = nenula(r0, -5, 5);
  const q = nenula(r0, -5, 5);
  const radek = { x: 1, c: p };
  const sloupec = { x: 1, c: q };
  const zapis = `(${dvojclenText(radek)})(${dvojclenText(sloupec)})`;
  const obr = Math.abs(p) <= 4 && Math.abs(q) <= 4;
  return upravPriklad(id, u, zapis, {
    pokyn: obr ? 'Vynásob. Obdélník z dlaždic ti ukáže všechny součiny.' : 'Vynásob.',
    dlazdice: obr ? { typ: 'obdelnik', radek, sloupec, popisky: true } : undefined,
    chyby: [{ vyraz: `x^2 + ${p * q}`.replace('+ -', '- '), zprava: CH_DVA_SOUCINY }],
    napoveda: `${NAP_KAZDY} Zelená dlaždice je kladná, červená záporná: dva různé znaménka dají záporný součin.`,
  });
}

// ---------------------------------------------------------------------------
// Úroveň 3

function kratMn3(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 2);
  let zapis: string;
  let chyby: ChybaOdpovedi[] = [];
  if (druh === 0) {
    const [a, b, c, d] = [r0.cislo(2, 4), nenula(r0, -6, 6), r0.cislo(1, 4), nenula(r0, -6, 6)];
    const v = r0.vyber(['x', 'a', 'y']);
    zapis = `(${clenText(a, { [v]: 1 })} ${b < 0 ? '-' : '+'} ${Math.abs(b)})(${clenText(c, { [v]: 1 })} ${d < 0 ? '-' : '+'} ${Math.abs(d)})`;
    chyby = [{ vyraz: `${a * c}${v}^2 + ${b * d}`.replace('+ -', '- '), zprava: CH_DVA_SOUCINY }];
  } else if (druh === 1) {
    // RVP: (3x + 4y)(2x + 5y)
    const [a, b, c, d] = [r0.cislo(1, 5), nenula(r0, -5, 5), r0.cislo(1, 4), nenula(r0, -5, 5)];
    const [v, w] = r0.vyber([
      ['x', 'y'],
      ['a', 'b'],
    ]);
    zapis = `(${clenText(a, { [v]: 1 })} ${b < 0 ? '-' : '+'} ${clenText(Math.abs(b), { [w]: 1 })})(${clenText(c, { [v]: 1 })} ${d < 0 ? '-' : '+'} ${clenText(Math.abs(d), { [w]: 1 })})`;
    chyby = [{ vyraz: textMn(normuj([{ k: zl(a * c), e: { [v]: 2 } }, { k: zl(b * d), e: { [w]: 2 } }])), zprava: CH_DVA_SOUCINY }];
  } else {
    const t = nahodnyTrojclen(r0, 2, 4, 5);
    if (!t.a) t.a = 1;
    const d = nenula(r0, -4, 4);
    zapis = `(${trojclenText(t)})(x ${d < 0 ? '-' : '+'} ${Math.abs(d)})`;
  }
  return upravPriklad(id, u, zapis, { pokyn: 'Vynásob a uprav.', chyby, napoveda: NAP_KAZDY });
}

/** Zjednodušení výrazu s více závorkami (Hejný 1990: 3(4 + x) − 2x + 8(x + 2)). */
function zjednodus(r0: Rng, id: string, u: Uroven): Priklad {
  const a = r0.cislo(2, 6);
  const b = r0.cislo(2, 5);
  const p = r0.cislo(1, 6);
  const q = r0.cislo(1, 6);
  const r = r0.cislo(1, 5);
  const sablony = [
    `${a}(x + ${p}) - ${b}(x - ${q})`,
    `${a}x(x - ${p}) - (x^2 + ${q}x)`,
    `(x + ${p})(x - ${q}) - x(x - ${r})`,
    `${a}(${p} + x) - ${b}x + ${r}(x + ${q})`,
    `(2a - b)(a + b) - a(a - ${b}b)`,
    `${a} - ${b}(x - ${p}) + x(x + ${q})`,
    `(x - ${p})(x + ${p}) - (x^2 - ${q})`,
    `${a}y(y + ${p}) - (y - ${q})(y + ${r})`,
  ];
  const zapis = r0.vyber(sablony);
  const chyby: ChybaOdpovedi[] = [];
  if (zapis.startsWith(`${a}(x + ${p}) - ${b}(x - ${q})`)) chyby.push({ vyraz: textMn(mn(`${a}(x + ${p}) - ${b}x - ${b * q}`)), zprava: 'Minus před součinem mění znaménko u každého součinu: −3(x − 2) = −3x + 6.' });
  return upravPriklad(id, u, zapis, { pokyn: 'Zjednoduš výraz.', chyby, napoveda: 'Nejdřív roznásob závorky (a odstraň závorky s minus před nimi, změň znaménka), pak sečti podobné členy. Postupuj po krocích, velké skoky jsou zdrojem chyb.' });
}

/** Zjednodušení mocninných výrazů (RVP Splněno). */
function mocninne(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 3);
  let zapis: string;
  if (druh === 0) {
    const k = r0.cislo(2, 3);
    const m = r0.cislo(2, 3);
    const n = r0.cislo(2, 3);
    const p = r0.cislo(1, 3);
    const q = r0.cislo(1, m * n + p - 1);
    zapis = `(${k}a^${m})^${n} * ${clenText(1, { a: p })} : ${clenText(k, { a: q })}`;
  } else if (druh === 1) {
    const m = r0.cislo(1, 3);
    zapis = `(${clenText(-1, { x: m, y: 1 })})^3 * ${r0.cislo(2, 4)}xy^2`;
  } else if (druh === 2) {
    const k = r0.cislo(2, 4);
    zapis = `(${k}a^2b)^2 : ${k}ab`;
  } else {
    const m = r0.cislo(2, 4);
    zapis = `${r0.cislo(2, 5)}x^${m} * (-x)^${r0.vyber([2, 3])} : x^${m}`;
  }
  return upravPriklad(id, u, zapis, { pokyn: 'Zjednoduš.', napoveda: 'Nejdřív umocni (i koeficient), pak násob a děl zleva doprava. Mocnitele se při násobení sčítají, při dělení odčítají.' });
}

function hodnotaMocninna(r0: Rng, id: string, u: Uroven): Priklad {
  const druh = r0.cislo(0, 2);
  let zapis: string;
  let h: Record<string, string>;
  if (druh === 0) {
    const m = r0.cislo(5, 9);
    const n = r0.cislo(2, m - 2);
    zapis = `a^{${m}} : a^${n} * a`;
    h = { a: r0.vyber(['-2', '2', '-1', '3']) };
    if (m - n + 1 > 5 && Math.abs(Number(h.a)) > 2) h.a = '-1';
  } else if (druh === 1) {
    zapis = `(x^3)^2 : x^${r0.cislo(3, 5)}`;
    h = { x: r0.vyber(['-3', '2', '-2', '5']) };
  } else {
    zapis = `(2a^2b)^2 : 4a^3b`;
    h = { a: r0.vyber(['-2', '3', '-1']), b: r0.vyber(['5', '-3', '2']) };
  }
  const r = hodnotaMnPostup(zapis, h);
  const pro = Object.entries(h)
    .map(([k, x]) => `${k} = ${x}`)
    .join(',\\ ');
  return priklad(id, u, {
    pokyn: 'Výraz zjednoduš a urči jeho hodnotu.',
    zadaniTex: r.zadaniTex,
    zobrazeniTex: `${r.zadaniTex} = \\;? \\qquad \\text{pro } ${pro}`,
    odpoved: { typ: 'hodnota', hodnota: r.hodnota, tex: r.hodnotaTex },
    reseni: [{ reseni: r }],
    napoveda: 'Nejdřív výraz zjednoduš podle pravidel pro mocniny. Pak dosaď, záporné číslo do závorky.',
  });
}

interface Slovni {
  text: string;
  /** výraz, který situaci popisuje (ještě neupravený) */
  vyraz: string;
  sestaveni: string;
  jednotka?: string;
}

const SLOVNI: ((r0: Rng) => Slovni)[] = [
  (r0) => {
    const p = r0.cislo(2, 6);
    return { text: `Obdélník má délku $(x + ${p})$ cm a šířku $2x$ cm. Zapiš mnohočlenem jeho obsah.`, vyraz: `2x(x + ${p})`, sestaveni: 'Obsah obdélníku je délka krát šířka. Délka je dvojčlen, dej ji do závorky:', jednotka: 'cm²' };
  },
  (r0) => {
    const p = r0.cislo(2, 5);
    const q = r0.cislo(1, p - 1);
    return { text: `Obdélník má strany $(a + ${p})$ cm a $(a - ${q})$ cm. Zapiš mnohočlenem jeho obsah.`, vyraz: `(a + ${p})(a - ${q})`, sestaveni: 'Obsah obdélníku je součin stran. Obě strany jsou dvojčleny v závorkách:', jednotka: 'cm²' };
  },
  (r0) => {
    const p = r0.cislo(1, 3);
    return { text: `Čtvercová zahrada má stranu $x$ m. Každou stranu prodloužíme o ${p} m. O kolik čtverečních metrů se zvětší obsah zahrady? Zapiš mnohočlenem.`, vyraz: `(x + ${p})(x + ${p}) - x^2`, sestaveni: `Nový čtverec má stranu $x + ${p}$, jeho obsah je $(x + ${p})(x + ${p})$. Od něj odečti původní obsah $x^2$:`, jednotka: 'm²' };
  },
  (r0) => {
    const k = r0.cislo(3, 6);
    // RVP ilustrativní úloha: 4 trička po x Kč a hodinky za y Kč
    return { text: `Alex koupil ${k} trička po $x$ Kč, jedny hodinky za $y$ Kč a pak ještě jedno tričko vrátil. Kolik korun ho nákup stál? Zapiš upraveným výrazem.`, vyraz: `${k}x + y - x`, sestaveni: `${k} trička stojí $${k}x$ Kč, hodinky $y$ Kč, vrácené tričko odečti:`, jednotka: 'Kč' };
  },
  () => ({ text: 'Kvádr má podstavu čtverec o straně $x$ cm a výšku o 2 cm větší. Zapiš mnohočlenem jeho objem.', vyraz: 'x^2(x + 2)', sestaveni: 'Objem kvádru je součin tří hran $x$, $x$ a $x + 2$. Obsah podstavy je $x \\cdot x = x^2$:', jednotka: 'cm³' }),
  () => ({ text: 'Kvádr má podstavu čtverec o straně $x$ cm a výšku o 2 cm větší. Zapiš mnohočlenem jeho povrch.', vyraz: '2x^2 + 4x(x + 2)', sestaveni: 'Povrch jsou dvě podstavy, každá $x \\cdot x = x^2$, a čtyři boční stěny, každá $x(x + 2)$:', jednotka: 'cm²' }),
  (r0) => {
    const a = r0.cislo(2, 4);
    return { text: `Pozemek má tvar obdélníku o stranách $${a}a$ m a $(a + b)$ m. Zapiš mnohočlenem jeho obsah.`, vyraz: `${a}a(a + b)`, sestaveni: 'Obsah je součin stran:', jednotka: 'm²' };
  },
  () => ({ text: 'Tři po sobě jdoucí celá čísla jsou $n$, $n + 1$ a $n + 2$. Od součinu prvního a třetího čísla odečti druhou mocninu prostředního čísla. Zapiš výsledek upraveným výrazem. Co zjistíš?', vyraz: 'n(n + 2) - (n + 1)(n + 1)', sestaveni: 'Součin prvního a třetího čísla je $n(n + 2)$, druhá mocnina prostředního $(n + 1)(n + 1)$:' }),
  (r0) => {
    const p = r0.cislo(2, 5);
    return { text: `Obraz má tvar čtverce o straně $x$ dm. Kolem něj je rám široký ${p} dm. Zapiš mnohočlenem obsah samotného rámu.`, vyraz: `(x + ${2 * p})(x + ${2 * p}) - x^2`, sestaveni: `Obraz i s rámem je čtverec se stranou $x + ${2 * p}$ (rám je z obou stran). Od jeho obsahu odečti obsah obrazu $x^2$:`, jednotka: 'dm²' };
  },
];

function slovni(r0: Rng, id: string, u: Uroven): Priklad {
  const s = r0.vyber(SLOVNI)(r0);
  const vt = texV(prectiMn(s.vyraz));
  return upravPriklad(id, u, s.vyraz, {
    slovni: s.text,
    uvod: [{ popis: s.sestaveni, latex: vt }],
    jednotka: s.jednotka,
    napoveda: 'Nejdřív sestav výraz podle zadání (dvojčleny dej do závorek), pak ho uprav: roznásob a sečti podobné členy.',
  });
}

// ---------------------------------------------------------------------------

export type TypPrikladu = 'dlazdiceCti' | 'dlazdiceSecti' | 'obdelnik' | 'podobne' | 'pojmy' | 'scitani' | 'jednoclen' | 'pravidla' | 'kratJednoclen' | 'deleno' | 'dvojclen' | 'kratMn' | 'zjednodus' | 'mocninne' | 'hodnota' | 'slovni';

export interface GenVolby {
  /** vynutí typ příkladu (používá kontrolní test) */
  typ?: string;
}

type Gen = (r0: Rng, id: string, u: Uroven) => Priklad;
const TYPY: Record<Uroven, Partial<Record<TypPrikladu, Gen>>> = {
  1: { dlazdiceCti, dlazdiceSecti, obdelnik, podobne, pojmy },
  2: { scitani, jednoclen, pravidla, kratJednoclen, deleno, dvojclen },
  3: { kratMn: kratMn3, zjednodus, mocninne, hodnota: hodnotaMocninna, slovni },
};
const VAHY: Record<Uroven, [TypPrikladu, number][]> = {
  1: [['dlazdiceCti', 0.2], ['dlazdiceSecti', 0.25], ['obdelnik', 0.2], ['podobne', 0.23], ['pojmy', 0.12]],
  2: [['scitani', 0.2], ['jednoclen', 0.16], ['pravidla', 0.14], ['kratJednoclen', 0.18], ['deleno', 0.14], ['dvojclen', 0.18]],
  3: [['kratMn', 0.22], ['zjednodus', 0.24], ['mocninne', 0.16], ['hodnota', 0.14], ['slovni', 0.24]],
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
  return TYPY[uroven][typ]!(r0, `mn${uroven}-${typ}-${seed}`, uroven);
}
