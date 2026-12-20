import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaS,
  JANA,
  MIF_ODLEHLA,
  OSLAVA,
  RVP_ODEBRANI,
  TEREZA,
  TRIDY,
  chybejiciPostup,
  medianPostup,
  medianTabulkaPostup,
  median,
  modusPostup,
  mody,
  naDes,
  odhadPostup,
  odlehlaPostup,
  osaDat,
  prumer,
  prumerPostup,
  resS,
  prectiCisla,
  soucet,
  skola,
  vyberVzorku,
  rozpeti,
  rozpetiPostup,
  spojeniPostup,
  vazenyPostup,
  vlivPostup,
  zmenaPrumeruPostup,
  type ReseniS,
  type ZadaniS,
} from './statistika.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí; vrátí počet ověřených vztahů. */
export function overPostup(r: ReseniS): number {
  let n = 0;
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

test('průměr: Jana a stránky knížky (RVP), čtvrtek s nulou se počítá', () => {
  const r = prumerPostup(JANA.stranky);
  assert.equal(r.prumer, 18);
  assert.ok(r.presne);
  assert.ok(overPostup(r) >= 3);
  assert.ok(r.kroky[0].popis.includes('Nulu nevynechávej'));
  assert.equal(r.kroky[0].latex, '15 + 19 + 20 + 0 + 36 = 90');
  assert.ok(r.zaverTex.endsWith('\\frac{90}{5} = 18'));
  // typická chyba: bez nuly by vyšlo 90 : 4 = 22,5
  assert.equal(prumer(JANA.stranky.filter((x) => x)), 22.5);
});

test('průměr: Math is Fun (6, 11, 7 → 8; patnáct čísel → 22; záporná čísla → 2,4)', () => {
  assert.equal(prumer([6, 11, 7]), 8);
  assert.equal(prumer([3, 7, 5, 13, 20, 23, 39, 23, 40, 23, 14, 12, 56, 23, 29]), 22);
  assert.equal(prumer([3, -7, 5, 13, -2]), 2.4);
  const r = prumerPostup([3, -7, 5, 13, -2]);
  overPostup(r);
  assert.equal(r.kroky[0].latex, '3 + (-7) + 5 + 13 + (-2) = 12');
});

test('průměr, který nevyjde přesně, se zaokrouhlí se znakem ≐', () => {
  const r = prumerPostup([1, 2, 2]);
  assert.equal(r.prumer, 1.67);
  assert.ok(!r.presne);
  assert.ok(r.zaverTex.endsWith('\\frac{5}{3} \\doteq 1{,}67'));
  overPostup(r);
  assert.equal(prumerPostup([1, 2, 2], { d: 1 }).prumer, 1.7);
});

test('vážený průměr z tabulky četností', () => {
  // známky: 1×5, 2×8, 3×4, 4×2, 5×1 → (5 + 16 + 12 + 8 + 5) : 20 = 46 : 20 = 2,3
  const r = vazenyPostup([1, 2, 3, 4, 5], [5, 8, 4, 2, 1]);
  assert.equal(r.prumer, 2.3);
  assert.ok(overPostup(r) >= 3);
  // oslava (Math is Fun): (13 · 6 + 1 · 5) : 11 = 83 : 11 ≐ 7,5
  assert.equal(vazenyPostup(OSLAVA.veky, OSLAVA.pocty, { d: 1 }).prumer, 7.5);
  assert.throws(() => vazenyPostup([1, 2], [0, 0]), ChybaS);
});

test('chybějící hodnota: Tereza a góly (RVP) potřebuje aspoň 5', () => {
  const r = chybejiciPostup(TEREZA.goly, TEREZA.cil, TEREZA.zapasu, { aspon: true });
  assert.equal(r.hodnota, 5);
  assert.ok(overPostup(r) >= 4);
  assert.throws(() => chybejiciPostup([1, 2], 3, 5), ChybaS);
});

test('přidání a odebrání hodnoty, RVP: odebrání 20 ze souboru 20, 80, 70, 75 průměr zvýší', () => {
  const p = vlivPostup(RVP_ODEBRANI, { co: 'odebrat', x: 20 }, 'prumer');
  assert.equal(p.smer, 'zvysi');
  assert.equal(p.pred, 61.25);
  assert.equal(p.po, 75);
  overPostup(p);
  const m = vlivPostup(RVP_ODEBRANI, { co: 'odebrat', x: 20 }, 'median');
  assert.equal(m.pred, 72.5);
  assert.equal(m.po, 75);
  assert.equal(m.smer, 'zvysi');
  overPostup(m);
  const z = zmenaPrumeruPostup(61.25, 4, 20, 'odebrat');
  assert.equal(z.prumer, 75);
  overPostup(z);
  const q = zmenaPrumeruPostup(8, 3, 12, 'pridat');
  assert.equal(q.prumer, 9);
  assert.ok(q.kroky.at(-1)!.popis.includes('zvětšil'));
});

test('spojení skupin (Wikipedie, Vážený průměr): 20 × 80 a 32 × 90 ≐ 86,15, ne 85', () => {
  const r = spojeniPostup(TRIDY);
  assert.equal(r.prumer, 86.15);
  overPostup(r);
  assert.ok(r.kroky.some((k) => k.popis.includes('= 85')));
});

test('medián: lichý a sudý počet (Wikipedie, Math is Fun)', () => {
  assert.equal(median([12, 3, 5]), 5);
  assert.equal(median([3, 13, 7, 5, 21, 23, 39, 23, 40, 23, 14, 12, 56, 23, 29]), 23);
  assert.equal(median([3, 13, 7, 5, 21, 23, 23, 40, 23, 14, 12, 56, 23, 29]), 22);
  assert.equal(median([3, 4, 7, 9, 12, 15]), 8);
  assert.equal(median([20, 30, 70]), 30);
  assert.equal(prumer([20, 30, 70]), 40);
  assert.equal(median([1, 2, 2, 3, 9]), 2);
  assert.equal(prumer([1, 2, 2, 3, 9]), 3.4);
  const r = medianPostup([3, 13, 7, 5, 21, 23, 23, 40, 23, 14, 12, 56, 23, 29]);
  assert.ok(r.kroky.some((k) => k.latex === '\\frac{21 + 23}{2} = 22'));
  overPostup(r);
  assert.ok(medianPostup([12, 3, 5]).kroky[1].latex!.includes('\\boxed{5}'));
});

test('modus: jeden, dva, žádný, nečíselná data (Math is Fun, Wikipedie)', () => {
  assert.deepEqual(mody([6, 3, 9, 6, 6, 5, 9, 3]), [6]);
  assert.deepEqual(mody([1, 3, 3, 3, 4, 4, 6, 6, 6, 9]), [3, 6]);
  assert.deepEqual(mody([1, 2, 3]), []);
  assert.deepEqual(mody(['jablko', 'pomeranč', 'hruška', 'pomeranč', 'jablko', 'jablko', 'hruška']), ['jablko']);
  assert.equal(modusPostup([1, 3, 3, 3, 4, 4, 6, 6, 6, 9]).zaverTex, '\\text{mody}\\ 3\\text{ a }6');
  assert.equal(modusPostup(['jablko', 'hruška', 'jablko']).zaverTex, '\\text{modus} = \\text{jablko}');
  assert.equal(modusPostup([1, 2, 3]).zaverTex, '\\text{modus neurčíme}');
});

test('rozpětí', () => {
  assert.equal(rozpeti([3, 4, 4, 5, 104]), 101);
  const r = rozpetiPostup([-3, 5, 2]);
  assert.equal(r.rozpeti, 8);
  overPostup(r);
});

test('medián z tabulky četností', () => {
  // velikosti bot 36×3, 37×5, 38×6, 39×4, 40×2: 20 hodnot, 10. a 11. hodnota jsou 38 → 38
  const r = medianTabulkaPostup([36, 37, 38, 39, 40], [3, 5, 6, 4, 2]);
  assert.equal(r.median, 38);
  overPostup(r);
  // 7 hodnot: 1×1, 2×3, 3×3 → 4. hodnota je 2
  assert.equal(medianTabulkaPostup([1, 2, 3], [1, 3, 3]).median, 2);
  // sudý počet se dvěma různými prostředními: 1×2, 2×1, 3×1 → (1 + 2) : 2 = 1,5
  assert.equal(medianTabulkaPostup([1, 2, 3], [2, 1, 1]).median, 1.5);
});

test('odlehlá hodnota (Math is Fun): 3, 4, 4, 5, 104 → průměr 24, bez ní 4; medián 4 → 4', () => {
  const r = odlehlaPostup(MIF_ODLEHLA, 4);
  assert.deepEqual(r.s, { prumer: 24, median: 4 });
  assert.deepEqual(r.bez, { prumer: 4, median: 4 });
  assert.deepEqual(mody(MIF_ODLEHLA), [4]);
  overPostup(r);
  // oslava: průměr asi 7,5, medián i modus 13
  const veky = [...Array(6).fill(13), ...Array(5).fill(1)];
  assert.equal(median(veky), 13);
  assert.deepEqual(mody(veky), [13]);
});

test('odhad z náhodného vzorku', () => {
  const r = odhadPostup(50, 18, 600, 'autobusem');
  assert.equal(r.odhad, 216);
  overPostup(r);
});

test('pomocné funkce', () => {
  assert.deepEqual(naDes(2.5), { n: 25, d: 1 });
  assert.deepEqual(naDes(18), { n: 18, d: 0 });
  assert.deepEqual(naDes(-0.06), { n: -6, d: 2 });
  const [od, doo, k] = osaDat([3, 4, 4, 5, 104]);
  assert.ok(od < 3 && doo > 104 && (doo - od) / k <= 12);
  assert.deepEqual(osaDat([1, 5]), [0, 6, 1]);
});

test('řešené příklady pro výklad: všechny typy, výpočty platí', () => {
  const z: ZadaniS[] = [
    { typ: 'prumer', data: JANA.stranky, graf: { kategorie: ['po', 'út', 'st', 'čt', 'pá'], popisY: 'počet stran' } },
    { typ: 'vazeny', hodnoty: [1, 2, 3, 4, 5], cetnosti: [5, 8, 4, 2, 1], znak: 'známka' },
    { typ: 'chybejici', zname: TEREZA.goly, prumer: 3, n: 5, aspon: true },
    { typ: 'zmena', prumer: 8, n: 3, x: 12, co: 'pridat' },
    { typ: 'spojeni', skupiny: TRIDY },
    { typ: 'median', data: [3, 13, 7, 5, 21, 23, 23, 40, 23, 14, 12, 56, 23, 29], diagram: true },
    { typ: 'modus', data: ['jablko', 'hruška', 'jablko'] },
    { typ: 'rozpeti', data: [4, 9, 1] },
    { typ: 'medianTabulka', hodnoty: [36, 37, 38], cetnosti: [2, 3, 2], znak: 'velikost' },
    { typ: 'odlehla', data: MIF_ODLEHLA, i: 4 },
    { typ: 'vliv', data: RVP_ODEBRANI, co: 'odebrat', x: 20, ch: 'prumer' },
    { typ: 'odhad', vzorek: 50, kolik: 18, celek: 600, co: 'autobusem' },
    { typ: 'volbaCh', situace: 'Platy ve firmě.', ch: 'median' },
  ];
  for (const x of z) {
    const v = resS(x);
    overPostup(v.r);
    assert.ok(v.titulek.length >= 1);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(v)), x.typ);
  }
});

test('model výběru vzorku: náhodný vzorek je blízko celku, zkreslený výběr ne', () => {
  const z = skola();
  assert.equal(z.length, 300);
  const celek = prumer(z.map((x) => x.vyska));
  const odchylka = (m: Parameters<typeof vyberVzorku>[1], n: number) => {
    let s = 0;
    for (let seed = 1; seed <= 200; seed++) s += prumer(vyberVzorku(z, m, n, seed).map((i) => z[i].vyska)) - celek;
    return s / 200;
  };
  // náhodné vzorky se v průměru trefují (bez zkreslení), basketbalisté a deváťáci vycházejí výš, 6. A níž
  assert.ok(Math.abs(odchylka('nahodny', 20)) < 1);
  assert.ok(odchylka('basketbal', 20) > 5);
  assert.ok(odchylka('rocnik9', 20) > 5);
  assert.ok(odchylka('trida', 20) < -5);
  // větší náhodný vzorek kolísá méně
  const rozptyl = (n: number) => {
    const m = Array.from({ length: 200 }, (_, s) => prumer(vyberVzorku(z, 'nahodny', n, s + 1).map((i) => z[i].vyska)));
    return Math.max(...m) - Math.min(...m);
  };
  assert.ok(rozptyl(100) < rozptyl(10));
  assert.deepEqual(vyberVzorku(z, 'trida', 40, 1).length, 25);
});

test('čísla v úkolech modelu ModelMedian: cesta do školy 10, 15, 15, 20, 25, 30 a sedmý žák', () => {
  const z = [10, 15, 15, 20, 25, 30];
  assert.equal(soucet(z), 115);
  assert.equal(prumerPostup([...z, 120]).prumer, 33.57);
  assert.equal(median([...z, 120]), 20);
  assert.equal(prumer([...z, 25]), 20);
  assert.equal(median([...z, 25]), 20);
  assert.equal(prumerPostup([...z, 0]).prumer, 16.43);
  assert.equal(median([...z, 0]), 15);
  // jediné x po pěti minutách 0 … 120, kdy se průměr rovná mediánu
  assert.deepEqual(Array.from({ length: 25 }, (_, i) => i * 5).filter((x) => prumer([...z, x]) === median([...z, x])), [25]);
});

test('čtení čísel z kalkulačky', () => {
  assert.deepEqual(prectiCisla('15; 19; 20; 0; 36'), [15, 19, 20, 0, 36]);
  assert.deepEqual(prectiCisla('2,5 3 4,75'), [2.5, 3, 4.75]);
  assert.deepEqual(prectiCisla('3,5,7'), [3, 5, 7]);
  assert.deepEqual(prectiCisla('3, 5, 7'), [3, 5, 7]);
  assert.deepEqual(prectiCisla('2,5'), [2.5]);
  assert.deepEqual(prectiCisla('−4; 2'), [-4, 2]);
  assert.throws(() => prectiCisla('a; 2'), ChybaS);
  assert.throws(() => prectiCisla(''), ChybaS);
});
