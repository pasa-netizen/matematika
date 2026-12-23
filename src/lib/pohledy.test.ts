import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nejmensi, nejvetsi, orizni, pocetKrychli, pohledStavby, prectiPlan, stejne, textMrize, vseVidet, vyskyBokorysu, vyskyNarysu, zkontrolujMriz } from './pohledy.ts';

test('pohledy na stavbu 210/110', () => {
  const p = prectiPlan('210/110');
  assert.equal(pocetKrychli(p), 5);
  assert.deepEqual(vyskyNarysu(p), [2, 1, 0]);
  assert.deepEqual(vyskyBokorysu(p), [1, 2]); // zprava: vlevo je přední řada
  assert.deepEqual(vyskyBokorysu(p, true), [2, 1]);
  assert.equal(textMrize(pohledStavby(p, 'narys')), '100/110');
  assert.equal(textMrize(pohledStavby(p, 'pudorys')), '110/110');
  assert.equal(textMrize(pohledStavby(p, 'bokorys')), '01/11');
  assert.throws(() => prectiPlan('21/1'));
  assert.throws(() => prectiPlan('00/00'));
  assert.throws(() => prectiPlan('ab'));
});

test('odpověď mřížkou nezávisí na umístění, na zrcadlení ano', () => {
  assert.equal(textMrize(orizni([[0, 0, 0], [0, 0, 1], [0, 1, 1]])), '01/11');
  assert.ok(stejne([[0, 1, 0], [0, 1, 1]], [[1, 0], [1, 1]]));
  assert.equal(zkontrolujMriz('01/11', '001/011').stav, 'spravne');
  assert.equal(zkontrolujMriz('01/11', '10/11', [{ vzor: '10/11', zprava: 'zrcadlo' }]).zprava, 'zrcadlo');
  assert.equal(zkontrolujMriz('01/11', '00/00').stav, 'neplatne');
});

test('nejmenší a největší stavba souhlasí s hrubou silou', () => {
  const hruba = (n: number[], b: number[], pud?: number[][]) => {
    const [r, s] = [b.length, n.length];
    let [mn, mx] = [Infinity, -1];
    const max = Math.max(...n);
    for (let k = 0; k < (max + 1) ** (r * s); k++) {
      let x = k;
      const p = Array.from({ length: r }, () => Array.from({ length: s }, () => { const v = x % (max + 1); x = Math.floor(x / (max + 1)); return v; }));
      if (vyskyNarysu(p).join() !== n.join() || vyskyBokorysu(p).join() !== b.join()) continue;
      if (pud && textMrize(pohledStavby(p, 'pudorys')) !== textMrize(pud)) continue;
      const c = pocetKrychli(p);
      [mn, mx] = [Math.min(mn, c), Math.max(mx, c)];
    }
    return mx < 0 ? null : [mn, mx];
  };
  for (const [n, b, pud] of [[[2, 1], [1, 2]], [[2, 2], [2, 1]], [[1, 2, 1], [2, 1]], [[3, 1], [2, 3]], [[2, 1], [3, 1]], [[2, 1, 2], [1, 2]], [[2, 1], [1, 2], [[1, 1], [1, 0]]], [[2, 2], [2, 2], [[1, 1], [1, 1]]], [[2, 1], [2, 2], [[1, 0], [0, 1]]]] as [number[], number[], number[][]?][]) {
    const [a, c] = [nejmensi(n, b, pud), nejvetsi(n, b, pud)];
    const h = hruba(n, b, pud);
    assert.deepEqual(a && c ? [pocetKrychli(a), pocetKrychli(c)] : null, h, JSON.stringify([n, b, pud]));
  }
});

test('viditelnost sloupců na obrázku', () => {
  assert.ok(vseVidet(prectiPlan('321/111')));
  assert.ok(!vseVidet(prectiPlan('110/330')), 'nízký sloupec za vysokým');
});
