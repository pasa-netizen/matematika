import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaSou, ctvrtyVrchol, obrazS, obsah, poloha, postupVzdalenosti, prectiBody, resSou, stredB, type Bod, type ZadaniSou, type ZobrS } from './souradnice.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zkontrolujBod } from './linearni-funkce.ts';

test('kvadranty a osy podle Wikipedie: I (+,+), II (−,+), III (−,−), IV (+,−)', () => {
  const v: [Bod, string][] = [[[3, 2], 'I. kvadrant'], [[-3, 2], 'II. kvadrant'], [[-3, -2], 'III. kvadrant'], [[3, -2], 'IV. kvadrant'], [[4, 0], 'osa x'], [[0, 7], 'osa y'], [[0, 0], 'počátek']];
  for (const [P, p] of v) assert.equal(poloha(P), p);
});

test('obrazy se shodují s vyřešeným příkladem (Alloprof) a s pravidly', () => {
  // otočení o 90° kolem (−1, 2): A(2,3), B(1,1), C(4,−1); po posunutí středu do počátku (−1,3), (1,2), (3,5)
  const z: ZobrS = { typ: 'otoceni', S: [-1, 2], uhel: 90 };
  const T: Bod[] = [[2, 3], [1, 1], [4, -1]];
  assert.deepEqual(T.map((P) => obrazS(z, P)), [[-1, 3], [1, 2], [3, 5]].map(([x, y]) => [x - 1, y + 2]));
  const A: Bod = [3, 5];
  assert.deepEqual(obrazS({ typ: 'otoceni', S: [0, 0], uhel: 90 }, A), [-5, 3]);
  assert.deepEqual(obrazS({ typ: 'otoceni', S: [0, 0], uhel: -90 }, A), [5, -3]);
  assert.deepEqual(obrazS({ typ: 'osova', osa: { smer: 'vodorovna', k: 0 } }, A), [3, -5]);
  assert.deepEqual(obrazS({ typ: 'osova', osa: { smer: 'svisla', k: 0 } }, A), [-3, 5]);
  assert.deepEqual(obrazS({ typ: 'zvetseni', k: 2 }, A), [6, 10]);
});

test('zobrazení: vzdálenosti, střed a osa sedí i s desetinnými čísly', () => {
  const d = (P: Bod, Q: Bod) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
  const blizko = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-6, `${a} ≠ ${b}`);
  const zs: [ZobrS, number][] = [
    [{ typ: 'osova', osa: { smer: 'svisla', k: 1.5 } }, 1],
    [{ typ: 'stredova', S: [0.1, -2.3] }, 1],
    [{ typ: 'posunuti', v: [0.2, -0.7] }, 1],
    [{ typ: 'otoceni', S: [1, 0.25], uhel: -90 }, 1],
    [{ typ: 'zvetseni', k: 0.5 }, 0.5],
  ];
  const A: Bod = [0.1, 2.4];
  const B: Bod = [-3.3, 1];
  for (const [z, k] of zs) {
    const [P, Q] = [obrazS(z, A), obrazS(z, B)];
    blizko(d(P, Q), k * d(A, B));
    if (z.typ === 'stredova') assert.deepEqual(stredB(A, P), z.S);
    if (z.typ === 'otoceni') blizko((A[0] - z.S[0]) * (P[0] - z.S[0]) + (A[1] - z.S[1]) * (P[1] - z.S[1]), 0);
  }
});

const V: ZadaniSou[] = [
  { typ: 'cti', A: [-3, 2] }, { typ: 'cti', A: [0, -4] }, { typ: 'cti', A: [5, 0] }, { typ: 'zakresli', A: [4, -1] }, { typ: 'poloha', A: [-2, -5] },
  { typ: 'zobrazeni', z: { typ: 'osova', osa: { smer: 'vodorovna', k: 0 } }, body: [[1, 2], [4, 0], [2, -5]] },
  { typ: 'zobrazeni', z: { typ: 'osova', osa: { smer: 'svisla', k: -2 } }, body: [[1, 2], [-2, 4], [-5.5, 1]] },
  { typ: 'zobrazeni', z: { typ: 'stredova', S: [1, -1] }, body: [[3, 2], [1, -1]] },
  { typ: 'zobrazeni', z: { typ: 'posunuti', v: [-4, 1.5] }, body: [[3, 2], [0, -1]] },
  { typ: 'zobrazeni', z: { typ: 'otoceni', S: [-1, 2], uhel: 90 }, body: [[2, 3], [1, 1], [4, -1]] },
  { typ: 'zobrazeni', z: { typ: 'zvetseni', k: 0.5 }, body: [[2, 3], [-1, 1]] },
  { typ: 'delka', A: [-3, 2], B: [4, 2] }, { typ: 'stred', A: [-3, 2], B: [4, -6] }, { typ: 'stred', A: [-3, 2], B: [3, -2] },
  { typ: 'vzdalenost', A: [-1, 1], B: [3, 4] }, { typ: 'vzdalenost', A: [0, 0], B: [1, 1] }, { typ: 'vrchol', A: [0, 0], B: [4, 1], C: [5, 4] },
  { typ: 'obdelnik', body: [[-2, -1], [3, -1], [3, 2], [-2, 2]], co: 'obsah' }, { typ: 'obdelnik', body: [[-2, -1], [3, -1], [3, 2], [-2, 2]], co: 'obvod' },
  { typ: 'trojuhelnik', body: [[-3, -2], [4, -2], [2, 3]] }, { typ: 'pata', body: [[-3, -2], [4, -2], [6, 3]] },
  { typ: 'uhlopricky', body: [[0, 0], [4, 1], [5, 4], [1, 3]] }, { typ: 'opsana', body: [[5, 1], [-1, 5], [-1, 1]] }, { typ: 'cesta', A: [1, 1], kroky: [[3, 0], [0, -4], [-2, 0]] },
];

test('postupy: všechny výpočty platí, $ jsou v páru', () => {
  for (const z of V) {
    const { r, titulek, obrazek } = resSou(z);
    if (!obrazek) throw new Error(`chybí obrázek: ${JSON.stringify(z)}`);
    assert.ok(titulek.length);
    for (const t of [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex ?? '']) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${JSON.stringify(z)}: ${t}`);
    for (const t of r.kroky.map((k) => k.popis)) {
      assert.equal(t.split('$').length % 2, 1, t);
      assert.ok(!/NaN|undefined|null/.test(t), t);
    }
    // body obrázku se vejdou do sítě
    const [x0, y0] = obrazek.od!;
    for (const [x, y] of [...(obrazek.utvary ?? []).flatMap((u) => u.body), ...(obrazek.body ?? []).map((b) => b.P)]) assert.ok(x >= x0 && y >= y0 && x <= x0 + obrazek.sirka && y <= y0 + obrazek.vyska);
  }
});

test('útvary: výsledky ověřené ručně', () => {
  const zaver = (z: ZadaniSou) => resSou(z).r.zaverTex;
  assert.equal(zaver({ typ: 'trojuhelnik', body: [[-3, -2], [4, -2], [2, 3]] }), 'S = \\frac{7 \\cdot 5}{2} = 17{,}5');
  assert.equal(zaver({ typ: 'pata', body: [[-3, -2], [4, -2], [6, 3]] }), 'P[6;\\ -2]');
  assert.equal(zaver({ typ: 'opsana', body: [[5, 1], [-1, 5], [-1, 1]] }), 'S[2;\\ 3]');
  assert.equal(zaver({ typ: 'cesta', A: [1, 1], kroky: [[3, 0], [0, -4], [-2, 0]] }), 'B[2;\\ -3]');
  assert.deepEqual(ctvrtyVrchol([0, 0], [4, 1], [5, 4]), [1, 3]);
  assert.equal(obsah([[0, 0], [4, 0], [4, 3], [0, 3]]), 12);
  const v = postupVzdalenosti([-1, 1], [3, 4]);
  assert.deepEqual([v.vzdal, v.presne], [5, true]);
  assert.equal(postupVzdalenosti([0, 0], [1, 1]).vzdal, 1.41);
});

test('chybná zadání a čtení bodů', () => {
  assert.deepEqual(prectiBody('A[1; 2], B[-4; 1,5]  [0;−3]'), [[1, 2], [-4, 1.5], [0, -3]]);
  for (const s of ['', '1; 2', '[1, 2]', '[a; 2]', '[1; 2; 3]', '[1,234; 2]', '[5000; 1]']) assert.throws(() => prectiBody(s), ChybaSou, s);
  assert.throws(() => resSou({ typ: 'delka', A: [0, 0], B: [1, 1] }), ChybaSou);
  assert.throws(() => resSou({ typ: 'vrchol', A: [0, 0], B: [1, 1], C: [2, 2] }), ChybaSou);
  assert.throws(() => resSou({ typ: 'vzdalenost', A: [1, 1], B: [1, 1] }), ChybaSou);
});

test('kontrola odpovědi: rada k typické chybě má přednost', () => {
  const o = { x: { c: 2, j: 1 }, y: { c: -3, j: 1 }, rady: [{ x: 2, y: 3, zprava: 'znaménko' }] };
  assert.equal(zkontrolujBod(o, '[2; -3]').stav, 'spravne');
  assert.equal(zkontrolujBod(o, '[2; 3]').zprava, 'znaménko');
  assert.match(zkontrolujBod(o, '[-3; 2]').zprava, /opačném pořadí/);
});
