import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HLEDANI, komentar, mereni, MEZ_X, MEZ_Y, mnozinaPrvky, nejblizsi, patri, POCATEK, prichyt, spojnice, zadane } from './lov-bodu.ts';
import { DRUHY_M } from './mnoziny-bodu.ts';
import { vzdal, type Bod } from './konstrukce.ts';

const sit: Bod[] = [];
for (let x = -MEZ_X; x <= MEZ_X; x += 0.7) for (let y = -MEZ_Y; y <= MEZ_Y; y += 0.6) sit.push([x, y]);

/** naměřené hodnoty odpovídají vlastnosti */
function vlastnost(d: (typeof DRUHY_M)[number], X: Bod): boolean {
  const [a, b] = mereni(d, X).map((m) => m.hodnota);
  const cil = d === 'kruznice' ? 3 : d === 'rovnobezky' ? 2 : d === 'thalet' ? 90 : b;
  return Math.abs(a - cil) < 1e-6;
}

test('nejbližší bod množiny má hledanou vlastnost a patří do ní', () => {
  for (const d of DRUHY_M)
    for (const X of sit) {
      const N = nejblizsi(d, X);
      if (d === 'thalet' && Math.min(vzdal(N, [-3, 0]), vzdal(N, [3, 0])) < 0.05) {
        assert.equal(patri(d, N), false);
        continue;
      }
      assert.ok(vlastnost(d, N), `${d} ${N}`);
      assert.ok(patri(d, N), `${d} ${N}`);
      assert.match(komentar(d, N), /^Trefa/);
    }
});

test('bod mimo množinu vlastnost nemá', () => {
  for (const d of DRUHY_M)
    for (const X of sit)
      if (vzdal(X, nejblizsi(d, X)) > 0.02) {
        assert.ok(!patri(d, X));
        assert.ok(!vlastnost(d, X), `${d} ${X}`);
        assert.doesNotMatch(komentar(d, X), /^Trefa/);
      }
});

test('přichycení, komentáře a výchozí poloha', () => {
  assert.deepEqual(prichyt('kruznice', [3.1, 0], 0.2), [3, 0]);
  assert.deepEqual(prichyt('kruznice', [3.4, 0], 0.2), [3.4, 0]);
  assert.match(komentar('osaUsecky', [-2, 0]), /blíž k A/);
  assert.match(komentar('thalet', [0, 1]), /větší než pravý/);
  assert.match(komentar('thalet', [0, 4]), /menší než pravý/);
  assert.match(komentar('thalet', [3, 0]), /žádný úhel/);
  assert.match(komentar('thalet', [5, 0]), /úhel nevznikne/);
  assert.match(komentar('thalet', [1, 0]), /na úsečce/);
  for (const d of DRUHY_M) {
    assert.ok(!patri(d, POCATEK) && vzdal(POCATEK, nejblizsi(d, POCATEK)) > 0.25, d);
    assert.ok(HLEDANI[d] && zadane(d).length && mnozinaPrvky(d).length && spojnice(d, POCATEK).length === mereni(d, POCATEK).length + (d === 'thalet' ? 1 : 0), d);
  }
});
