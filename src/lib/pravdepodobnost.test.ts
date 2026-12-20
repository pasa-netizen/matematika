import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dveKostkyPostup,
  dvoustupnovyPostup,
  kontingencniPostup,
  mincePostup,
  ocekavanyPostup,
  opacnyPostup,
  porovnaniPostup,
  prectiPst,
  q,
  relativniPostup,
  slovo,
  tahyPostup,
  texDesProc,
  zakladPostup,
  zkontrolujPst,
  resPst,
  ChybaP,
  type Barva,
  type ReseniP,
} from './pravdepodobnost.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { Zlomek } from './zlomky.ts';

const je = (z: Zlomek, c: number, j: number) => assert.deepEqual([z.c, z.j], [c, j]);

/** Každý výpočet v postupu musí platit. */
function overPostup(r: ReseniP) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  let n = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  for (const k of r.kroky) assert.equal((k.popis.match(/\$/g) ?? []).length % 2, 0, k.popis);
  return n;
}

const CERVENA: Barva = { nazev: 'červená', mn: 'červených', pismeno: 'Č', pocet: 3 };
const MODRA: Barva = { nazev: 'modrá', mn: 'modrých', pismeno: 'M', pocet: 2 };

test('klasická pravděpodobnost: RVP (šestka na kostce), Math is Fun (4 modré a 1 červená kulička)', () => {
  const r = zakladPostup({ m: 1, n: 6, jev: 'padne 6', vsechny: 'čísla 1, 2, 3, 4, 5, 6', priznive: 'číslo 6', des: true, stupnice: true });
  je(r.p, 1, 6);
  assert.ok(overPostup(r) > 0);
  assert.equal(slovo(r.p), 'málo pravděpodobný');
  const m = zakladPostup({ m: 4, n: 5, jev: 'vytáhneš modrou', vsechny: '5 kuliček', priznive: '4 modré', des: true });
  je(m.p, 4, 5);
  assert.match(texDesProc(m.p), /= 0\{,\}8 = 80\\,\\%/);
  overPostup(m);
  // Wikipedie (Náhodný jev): „padne 0“ je nemožný, „sudé nebo liché“ jistý
  assert.equal(slovo(zakladPostup({ m: 0, n: 6, jev: 'padne 0', vsechny: 'x', priznive: 'x' }).p), 'nemožný');
  assert.equal(slovo(zakladPostup({ m: 6, n: 6, jev: 'padne sudé nebo liché číslo', vsechny: 'x', priznive: 'x' }).p), 'jistý');
  assert.equal(slovo(q(1, 2)), 'půl na půl');
  assert.equal(slovo(q(3, 4)), 'pravděpodobný');
  assert.throws(() => zakladPostup({ m: 7, n: 6, jev: 'x', vsechny: 'x', priznive: 'x' }), ChybaP);
});

test('opačný jev a relativní četnost: Math is Fun (Complement, Relative Frequency)', () => {
  // padne 5 nebo 6: 1/3, opačný jev 2/3
  const o = opacnyPostup(q(2, 6), 'padne 5 nebo 6', 'padne 1, 2, 3, nebo 4');
  je(o.p, 2, 3);
  overPostup(o);
  // dvě kostky, různá čísla: 1 − 6/36 = 5/6
  je(opacnyPostup(q(6, 36), 'stejná čísla', 'různá čísla').p, 5, 6);
  je(dveKostkyPostup({ typ: 'ruzna' }).p, 5, 6);
  // 9 výher z 12 zápasů = 75 %
  const r = relativniPostup(9, 12, { jev: 'výhra' });
  je(r.p, 3, 4);
  assert.ok(r.kroky.some((k) => k.latex?.includes('75\\,\\%')));
  overPostup(r);
  overPostup(relativniPostup(48, 100, { jev: 'líc', teorie: q(1, 2) }));
  // ze 100 hodů mincí čekáme asi 50 líců
  const e = ocekavanyPostup(q(1, 2), 100, 'padne líc');
  assert.equal(e.pocet, 50);
  overPostup(e);
  const d = opacnyPostup(q(3, 10), 'prší', 'neprší', { desetinne: true });
  assert.equal(d.zaverTex, 'P = 1 - 0{,}3 = 0{,}7');
  overPostup(d);
});

test('dvě kostky: ilustrativní úlohy RVP (součet 7, aspoň jedna šestka)', () => {
  const s = dveKostkyPostup({ typ: 'soucet', k: 7 });
  assert.equal(s.m, 6);
  je(s.p, 1, 6);
  overPostup(s);
  const a = dveKostkyPostup({ typ: 'aspon', k: 6 });
  assert.equal(a.m, 11);
  je(a.p, 11, 36);
  overPostup(a);
  assert.equal(dveKostkyPostup({ typ: 'stejna' }).m, 6);
  assert.equal(dveKostkyPostup({ typ: 'soucetAspon', k: 10 }).m, 6);
  assert.equal(dveKostkyPostup({ typ: 'obeSuda' }).m, 9);
  assert.equal(dveKostkyPostup({ typ: 'rozdil', k: 1 }).m, 10);
});

test('stromový diagram: Math is Fun (mince, trenéři, kuličky bez vracení)', () => {
  // dva hody mincí: dvakrát líc 0,25, aspoň jednou líc 0,75
  const hh = mincePostup(2, { typ: 'presne', k: 2 }, { desetinne: true });
  je(hh.p, 1, 4);
  assert.ok(hh.zaverTex.endsWith('0{,}25'));
  overPostup(hh);
  const a = mincePostup(2, { typ: 'aspon', k: 1 }, { desetinne: true });
  je(a.p, 3, 4);
  overPostup(a);
  // tři mince: třikrát líc 0,125
  je(mincePostup(3, { typ: 'presne', k: 3 }).p, 1, 8);
  je(mincePostup(3, { typ: 'presne', k: 2 }).p, 3, 8);
  // trenéři: 0,6 · 0,5 + 0,4 · 0,3 = 0,42
  const t = dvoustupnovyPostup(
    ['trenér', 'pozice'],
    [
      { nazev: 'Sam', p: 0.6 },
      { nazev: 'Alex', p: 0.4 },
    ],
    [
      [
        { nazev: 'brankář', p: 0.5 },
        { nazev: 'v poli', p: 0.5 },
      ],
      [
        { nazev: 'brankář', p: 0.3 },
        { nazev: 'v poli', p: 0.7 },
      ],
    ],
    [
      [0, 0],
      [1, 0],
    ],
    'Tom bude brankář',
  );
  je(t.p, 21, 50);
  assert.equal(t.zaverTex, 'P = 0{,}3 + 0{,}12 = 0{,}42');
  overPostup(t);
  // 2 modré a 3 červené bez vracení: dvě modré 2/5 · 1/4 = 1/10; s vracením 2/5 · 2/5 = 4/25
  const b = tahyPostup([{ ...MODRA }, { ...CERVENA }], false, { typ: 'obe', b: 0 });
  je(b.p, 1, 10);
  overPostup(b);
  je(tahyPostup([MODRA, CERVENA], true, { typ: 'obe', b: 0 }).p, 4, 25);
  // stejná barva bez vracení: 2/5·1/4 + 3/5·2/4 = 1/10 + 3/10 = 2/5
  je(tahyPostup([MODRA, CERVENA], false, { typ: 'stejne' }).p, 2, 5);
  // aspoň jedna modrá bez vracení: 1 − 3/5 · 2/4 = 7/10
  const asp = tahyPostup([MODRA, CERVENA], false, { typ: 'aspon', b: 0 });
  je(asp.p, 7, 10);
  overPostup(asp);
  // jen jedna kulička barvy: bez vracení se větev s nulou vynechá
  const jedna = tahyPostup([{ ...MODRA, pocet: 1 }, CERVENA], false, { typ: 'obe', b: 0 });
  je(jedna.p, 0, 1);
  assert.throws(() => tahyPostup([{ ...MODRA, pismeno: 'Č' }, CERVENA], true, { typ: 'stejne' }), ChybaP);
  // úloha 3 ve výkladu: 4 černé a 6 bílých, stejná barva bez vracení 7/15, s vracením 13/25
  const C: Barva = { nazev: 'černá', mn: 'černých', pismeno: 'Č', pocet: 4 };
  const B: Barva = { nazev: 'bílá', mn: 'bílých', pismeno: 'B', pocet: 6 };
  je(tahyPostup([C, B], false, { typ: 'stejne' }).p, 7, 15);
  je(tahyPostup([C, B], true, { typ: 'stejne' }).p, 13, 25);
  // úloha 5: dívka mezi cyklisty 5/12
  je(kontingencniPostup({ radky: ['chlapci', 'dívky'], sloupce: ['kolo', 'ne'], h: [[7, 5], [5, 11]] }, { typ: 'zeSloupce', r: 1, s: 0 }).p, 5, 12);
  // součet všech cest je 1
  const d = jedna.diagram;
  assert.equal(d.druh, 'stromPst');
});

test('kontingenční tabulka: Wikipedie (leváci a praváci, 100 lidí)', () => {
  const t = { radky: ['muži', 'ženy'], sloupce: ['praváci', 'leváci'], h: [[43, 9], [44, 4]] };
  const a = kontingencniPostup(t, { typ: 'bunka', r: 0, s: 1 });
  je(a.p, 9, 100);
  overPostup(a);
  je(kontingencniPostup(t, { typ: 'sloupec', s: 1 }).p, 13, 100);
  je(kontingencniPostup(t, { typ: 'radek', r: 1 }).p, 12, 25);
  // mezi leváky je mužů 9 ze 13
  const z = kontingencniPostup(t, { typ: 'zeSloupce', r: 0, s: 1 });
  je(z.p, 9, 13);
  overPostup(z);
  // mezi ženami je leváků 4 ze 48
  je(kontingencniPostup(t, { typ: 'zRadku', r: 1, s: 1 }).p, 1, 12);
  // žena nebo levák: 48 + 13 − 4 = 57
  const n = kontingencniPostup(t, { typ: 'nebo', r: 1, s: 1 });
  je(n.p, 57, 100);
  overPostup(n);
});

test('porovnání dvou sáčků', () => {
  const r = porovnaniPostup({ nazev: 'Sáček A', m: 3, n: 8 }, { nazev: 'Sáček B', m: 4, n: 10 }, 'vytáhneš červenou');
  assert.equal(r.vetsi, -1);
  overPostup(r);
  assert.equal(porovnaniPostup({ nazev: 'A', m: 2, n: 4 }, { nazev: 'B', m: 3, n: 6 }, 'x').vetsi, 0);
});

test('kontrola odpovědi: zlomek, desetinné číslo, procenta', () => {
  assert.deepEqual(prectiPst('37,5 %')?.hodnota, { c: 3, j: 8 });
  assert.equal(zkontrolujPst(q(3, 8), '3/8').stav, 'spravne');
  assert.equal(zkontrolujPst(q(3, 8), '0,375').stav, 'spravne');
  assert.equal(zkontrolujPst(q(3, 8), '37,5 %').stav, 'spravne');
  assert.equal(zkontrolujPst(q(3, 8), '37,5%').stav, 'spravne');
  assert.equal(zkontrolujPst(q(3, 8), '6/16').stav, 'zkratit');
  assert.equal(zkontrolujPst(q(1, 6), '0,17').stav, 'zkratit');
  assert.equal(zkontrolujPst(q(1, 6), '16,7 %').stav, 'zkratit');
  assert.equal(zkontrolujPst(q(1, 6), '6/1').stav, 'spatne');
  assert.match(zkontrolujPst(q(1, 6), '6/1').zprava, /od 0 do 1/);
  assert.equal(zkontrolujPst(q(1, 4), '0,2').stav, 'spatne');
  assert.equal(zkontrolujPst(q(1), '1').stav, 'spravne');
  assert.equal(zkontrolujPst(q(0), '0').stav, 'spravne');
  assert.equal(zkontrolujPst(q(1, 2), 'půl').stav, 'neplatne');
});

test('řešené příklady pro výklad', () => {
  for (const z of [
    { typ: 'zaklad', m: 1, n: 6, jev: 'padne 6', vsechny: 'a', priznive: 'b' },
    { typ: 'dveKostky', jev: { typ: 'soucet', k: 7 } },
    { typ: 'mince', n: 2, jev: { typ: 'aspon', k: 1 } },
    { typ: 'kontingencni', tabulka: { radky: ['a', 'b'], sloupce: ['c', 'd'], h: [[1, 2], [3, 4]] }, dotaz: { typ: 'bunka', r: 0, s: 0 } },
  ] as const) {
    overPostup(resPst(z as never).r);
  }
});
