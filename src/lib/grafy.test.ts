import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaG,
  DIAGRAMY,
  DOPRAVA,
  FILMY,
  INTERNET,
  ZMRZLINA,
  cetnosti,
  druhZavislosti,
  korelace,
  nejvetsiZmena,
  oblasti2,
  oblasti3,
  oblastiVenn,
  osaOdNuly,
  procento,
  resG,
  uhel,
  zmeny,
  type ReseniG,
  type ZadaniG,
} from './grafy.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Všechny výpočty v krocích (i v textu mezi $…$) platí; vrátí počet ověřených vztahů. */
function overPostup(r: ReseniG): number {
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

test('kruhový diagram: úhly výsečí podle Math is Fun (filmy 4, 5, 6, 1, 4 z 20)', () => {
  const n = FILMY.cetnosti.reduce((a, b) => a + b, 0);
  assert.equal(n, 20);
  assert.deepEqual(FILMY.cetnosti.map((c) => uhel(c, n)), [72, 90, 108, 18, 72]);
  assert.deepEqual(FILMY.cetnosti.map((c) => procento(c, n)), [20, 25, 30, 5, 20]);
  // savemyexams: barvy z 30 žáků, 11 → 132°
  assert.equal(uhel(11, 30), 132);
  const { r } = resG({ typ: 'tabulka', znak: 'druh filmu', kategorie: FILMY.kategorie, cetnosti: FILMY.cetnosti, procenta: true, uhly: true, diagram: 'oba' });
  assert.ok(overPostup(r) >= 12);
  assert.ok(r.kroky.some((k) => k.popis.includes('$72^\\circ + 90^\\circ + 108^\\circ + 18^\\circ + 72^\\circ = 360^\\circ$')));
  // savemyexams: na jednoho připadá 360° : n, pak četnost krát tento úhel
  assert.ok(r.kroky.some((k) => k.latex === '360^\\circ : 20 = 18^\\circ'));
  assert.ok(r.kroky.some((k) => (k.latex ?? '').includes('6 \\cdot 18^\\circ = 108^\\circ')));
});

test('četnosti z dat', () => {
  const data = ['pes', 'kočka', 'pes', 'rybičky', 'pes', 'kočka'];
  assert.deepEqual(cetnosti(data), { kategorie: ['pes', 'kočka', 'rybičky'], cetnosti: [3, 2, 1] });
  assert.deepEqual(cetnosti(data, ['kočka', 'pes', 'rybičky', 'morče']).cetnosti, [2, 3, 1, 0]);
  assert.throws(() => cetnosti(data, ['pes']), ChybaG);
  const { r } = resG({ typ: 'tabulka', znak: 'zvíře', data, procenta: true });
  overPostup(r);
  // 1/6 ≐ 16,7 %
  assert.ok(r.kroky.some((k) => (k.latex ?? '').includes('\\frac{1}{6} \\doteq 16{,}7\\,\\%')));
});

test('spojnicový graf: sčítání vozidel před školou (ČŠI)', () => {
  assert.deepEqual(zmeny(DOPRAVA.hodnoty), [-13, -48, -25, -41, -5, 88]);
  assert.equal(nejvetsiZmena(DOPRAVA.hodnoty, 'pokles'), 1);
  assert.equal(nejvetsiZmena(DOPRAVA.hodnoty, 'narust'), 5);
  // ČŠI: nejméně vozidel kolem poledne (6. měření, 12.30)
  assert.equal(DOPRAVA.hodnoty.indexOf(Math.min(...DOPRAVA.hodnoty)), 5);
  const a = resG({ typ: 'zmena', graf: 'doprava', co: 'pokles' });
  assert.ok(overPostup(a.r) >= 6);
  assert.ok(a.r.zaverTex.endsWith('147 - 195 = -48'));
});

test('spojnicový graf: domácnosti s internetem (ČSÚ), největší nárůst 2007 → 2008', () => {
  const z = zmeny(INTERNET.hodnoty);
  assert.deepEqual(z, [2.1, 3.1, 1.4, 4.5, 5.4, 7.6, 9.6]);
  const r = resG({ typ: 'zmena', graf: 'internet', co: 'narust' }).r;
  overPostup(r);
  assert.ok(r.zaverTex.endsWith('39{,}5 - 29{,}9 = 9{,}6'));
});

test('bodový graf: zmrzlina a teplota (Math is Fun) je kladná závislost', () => {
  assert.ok(korelace(ZMRZLINA) > 0.9);
  assert.equal(druhZavislosti(ZMRZLINA), 'kladna');
  // Math is Fun: porodnost a příjem, záporná závislost
  assert.equal(druhZavislosti([[800, 5.7], [3100, 2.85], [9600, 2.49], [25300, 1.57], [40000, 1.78]]), 'zaporna');
  const p = resG({ typ: 'pocetBodu', graf: 'zmrzlina', osa: 'y', znak: '>', hodnota: 400 });
  assert.match(p.r.zaverTex, /\\quad 8$/);
  const t = resG({ typ: 'pocetBodu', graf: 'zmrzlina', osa: 'x', znak: '>', hodnota: 20 });
  assert.match(t.r.zaverTex, /\\quad 4$/);
  const z = resG({ typ: 'zavislost', graf: 'zmrzlina', texty: ['čím vyšší teplota, tím vyšší tržba', 'čím vyšší teplota, tím nižší tržba'] });
  assert.ok(z.r.zaverTex.includes('čím vyšší teplota, tím vyšší tržba'));
});

test('Vennův diagram dvou množin: 28 žáků, fotbal 15, florbal 10, oba 4', () => {
  assert.deepEqual(oblasti2({ celkem: 28, a: 15, b: 10, ab: 4 }), [11, 6, 4, 7]);
  assert.throws(() => oblasti2({ celkem: 20, a: 15, b: 10, ab: 4 }), ChybaG);
  assert.throws(() => oblasti2({ celkem: 30, a: 5, b: 10, ab: 6 }), ChybaG);
  const r = resG({ typ: 'venn2', mnoziny: ['fotbal', 'florbal'], univerzum: 'třída', celkem: 28, a: 15, b: 10, ab: 4 }).r;
  assert.ok(overPostup(r) >= 5);
  // průnik ze známého počtu těch, kdo nejsou v žádné skupině
  const r2 = resG({ typ: 'venn2', mnoziny: ['fotbal', 'florbal'], univerzum: 'třída', celkem: 28, a: 15, b: 10, mimo: 7 }).r;
  overPostup(r2);
  assert.ok(r2.zaverTex.startsWith('11 + 6 + 4 + 7'));
  assert.equal(oblastiVenn(['A', 'B']).length, 4);
  assert.equal(oblastiVenn(['A', 'B', 'C']).length, 8);
});

test('Vennův diagram tří množin: pes 17, kočka 12, rybičky 8 ze 30', () => {
  const v = { celkem: 30, a: 17, b: 12, c: 8, ab: 5, ac: 3, bc: 2, abc: 1 };
  const o = oblasti3(v);
  assert.deepEqual(o, [10, 6, 4, 4, 2, 1, 1, 2]);
  // princip inkluze a exkluze: |A ∪ B ∪ C| = 17 + 12 + 8 − 5 − 3 − 2 + 1 = 28
  assert.equal(o.slice(0, 7).reduce((a, b) => a + b, 0), 17 + 12 + 8 - 5 - 3 - 2 + 1);
  const r = resG({ typ: 'venn3', mnoziny: ['pes', 'kočka', 'rybičky'], univerzum: 'třída', ...v }).r;
  assert.ok(overPostup(r) >= 8);
  assert.throws(() => oblasti3({ ...v, abc: 4 }), ChybaG);
});

test('nezávislá kontrola Vennova diagramu tří množin hrubou silou', () => {
  // náhodné množiny prvků 0..39, oblasti spočítané přímo z množin
  let s = 7;
  const nah = () => ((s = (s * 1103515245 + 12345) % 2 ** 31), s / 2 ** 31);
  for (let k = 0; k < 200; k++) {
    const A = new Set<number>();
    const B = new Set<number>();
    const C = new Set<number>();
    for (let x = 0; x < 40; x++) {
      if (nah() < 0.4) A.add(x);
      if (nah() < 0.35) B.add(x);
      if (nah() < 0.3) C.add(x);
    }
    const prunik = (...m: Set<number>[]) => [...Array(40).keys()].filter((x) => m.every((mm) => mm.has(x))).length;
    const o = oblasti3({ celkem: 40, a: A.size, b: B.size, c: C.size, ab: prunik(A, B), ac: prunik(A, C), bc: prunik(B, C), abc: prunik(A, B, C) });
    const prime = [0, 0, 0, 0, 0, 0, 0, 0];
    for (let x = 0; x < 40; x++) {
      const [a, b, c] = [A.has(x), B.has(x), C.has(x)];
      const i = a && b && c ? 6 : a && b ? 3 : a && c ? 4 : b && c ? 5 : a ? 0 : b ? 1 : c ? 2 : 7;
      prime[i]++;
    }
    assert.deepEqual(o, prime);
  }
});

test('osa od nuly s pěkným krokem', () => {
  assert.deepEqual(osaOdNuly([4, 5, 6, 1, 4]), [0, 7, 1]);
  assert.deepEqual(osaOdNuly([208, 195, 76]), [0, 250, 50]);
  for (const h of [[3], [12, 7], [99, 40], [1000, 20], [37, 18, 25]]) {
    const [od, doo, k] = osaOdNuly(h);
    assert.equal(od, 0);
    assert.ok(doo > Math.max(...h) - 1e-9 && (doo - od) / k <= 12, `${h}: ${doo} ${k}`);
  }
});

test('všechny řešené příklady ze stránky tématu mají platný postup', () => {
  const z: ZadaniG[] = [
    { typ: 'hodnota', graf: 'filmySloupce', i: 2 },
    { typ: 'rozdil', graf: 'filmySloupce', i: 2, j: 3 },
    { typ: 'kolikrat', graf: 'filmySloupce', i: 2, j: 3 },
    { typ: 'soucet', graf: 'filmySloupce' },
    { typ: 'uhel', kategorie: FILMY.kategorie, hodnoty: FILMY.cetnosti, i: 1 },
    { typ: 'uhel', kategorie: ['A', 'B', 'C'], hodnoty: [35, 40, 25], i: 0, procenta: true },
    { typ: 'zKruhu', kategorie: ['pěšky', 'autobus', 'kolo', 'auto'], hodnoty: [40, 30, null, 10], jednotky: 'procenta', celek: 600, i: 2, coCelek: 'žáků' },
    { typ: 'zKruhu', kategorie: ['A', 'B'], hodnoty: [90, 270], jednotky: 'uhly', celek: 48, i: 0 },
    { typ: 'hodnota', graf: 'doprava', i: 0 },
    { typ: 'rozdil', graf: 'doprava', i: 6, j: 5 },
    { typ: 'volba', situace: 'Teplota každou hodinu.', druh: 'spojnicovy' },
  ];
  for (const x of z) {
    const { r } = resG(x);
    overPostup(r);
    assert.ok(r.kroky.length >= 1);
    assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(r)), JSON.stringify(x));
  }
  assert.ok(DIAGRAMY.filmyKruh.hodnoty.length === 5);
});

test('popisy os a kategorie neobsahují znak $ (rozbil by matematiku v textu postupu)', () => {
  for (const d of Object.values(DIAGRAMY)) assert.ok(!JSON.stringify(d).includes('$'), JSON.stringify(d).slice(0, 80));
});

test('kruhový diagram v postupu je popsaný procenty, ne četnostmi', () => {
  const { r } = resG({ typ: 'tabulka', znak: 'film', kategorie: FILMY.kategorie, cetnosti: FILMY.cetnosti, procenta: true, uhly: true, diagram: 'kruhovy' });
  const d = r.kroky.find((k) => k.diagram?.druh === 'kruhovy')!.diagram!;
  assert.ok(d.druh === 'kruhovy' && d.popisky === 'procenta');
  assert.deepEqual(d.druh === 'kruhovy' && d.hodnoty, [20, 25, 30, 5, 20]);
  assert.deepEqual(DIAGRAMY.filmyKruh.hodnoty, FILMY.cetnosti.map((c) => procento(c, 20)));
});
