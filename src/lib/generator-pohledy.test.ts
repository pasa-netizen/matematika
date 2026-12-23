import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI, TYPY } from './generator-pohledy.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import { SADY } from './sady.ts';
import type { Uroven } from './priklad.ts';

for (const u of [1, 2, 3] as Uroven[])
  test(`úroveň ${u}: postupy platí a odpovídají kontrole odpovědi`, () => {
    for (let seed = 1; seed <= 700; seed++) overPriklad(generuj(u, seed));
  });

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort(), `úroveň ${u}`);
    for (const t of TYPY[u]) assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
  }
});

test('pohledy na stavbu: správný obrázek se spočítá znovu z plánu, ostatní jsou jiné', () => {
  const klic = (b: number[][]) => b.map((p) => p.join()).sort().join(' ');
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(2, seed, { typ: 'pohledStavby' });
    const plan = p.obrazekTeleso!.stavba!.plan;
    const K = plan.flatMap((r, i) => r.flatMap((v, x) => Array.from({ length: v }, (_, z) => [x, plan.length - 1 - i, z])));
    const co = /je (nárys|půdorys|bokorys)/.exec(p.pokyn!)![1];
    const prumet = new Map(K.map(([x, y, z]) => (co === 'nárys' ? [x, z] : co === 'půdorys' ? [x, y] : [y, z])).map((q) => [q.join(), q]));
    const obr = p.obrazekTeleso!.pohledy!.kresby.map((k) => klic(k.plochy.map((c) => c[0])));
    // posun do rohu: obrázek neříká, kde v plánu leží
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    assert.equal(new Set(obr).size, 4, p.id);
    assert.equal(obr[o.spravne], klic([...prumet.values()]), p.id);
  }
});

test('obrázky A–D se liší i po posunutí v síti (žák vidí jen tvar)', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(2, seed, { typ: 'pohledStavby' });
    const tvar = p.obrazekTeleso!.pohledy!.kresby.map((k) => {
      const b = k.plochy.map((c) => c[0]);
      const [x0, y0] = [Math.min(...b.map((q) => q[0])), Math.min(...b.map((q) => q[1]))];
      return b.map(([x, y]) => [x - x0, y - y0].join()).sort().join(' ');
    });
    assert.equal(new Set(tvar).size, 4, p.id);
  }
});

test('tvrzení a slovní úlohy', () => {
  assert.ok(TVRZENI.filter(([, a]) => a).length >= 5 && TVRZENI.filter(([, a]) => !a).length >= 5);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 100; seed++) overPriklad(slovniUloha(i, seed));
});

test('sada a kontrolní test', () => {
  for (const t of SADY.pohledy.test) assert.ok(TYPY[t.u as Uroven].includes(t.typ), t.typ);
});
