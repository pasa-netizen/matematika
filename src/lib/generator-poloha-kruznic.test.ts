import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI, TYPY } from './generator-poloha-kruznic.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import type { Uroven } from './priklad.ts';
import { zapisText } from './konstrukce.ts';
import { SADY } from './sady.ts';

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[])
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
    }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort(), `úroveň ${u}`);
    for (const t of TYPY[u]) assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
  }
});

test('zápis: chybí jeden krok, ostatní možnosti v postupu nejsou', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(2, seed, { typ: 'zapis' });
    const z = p.zapisKonstrukce!;
    const i = z.indexOf(null);
    assert.equal(z.filter((x) => x === null).length, 1, p.id);
    const spravne = p.reseni[0].reseni.kroky.map((k) => zapisText(k.latex!));
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    assert.equal(o.moznosti.length, 4, p.id);
    assert.equal(o.moznosti[o.spravne], spravne[i], p.id);
    o.moznosti.forEach((m, k) => k !== o.spravne && assert.ok(!spravne.includes(m), `${p.id}: ${m}`));
  }
});

test('tvrzení a slovní úlohy', () => {
  assert.ok(TVRZENI.filter(([, a]) => a).length >= 5 && TVRZENI.filter(([, a]) => !a).length >= 5);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 120; seed++) overPriklad(slovniUloha(i, seed));
});

test('sada a kontrolní test', () => {
  for (const t of SADY.polohaKruznic.test) assert.ok(TYPY[t.u as Uroven].includes(t.typ), t.typ);
});

test('polohy se počítají nezávisle podle čísel v zadání', () => {
  const c = (x: string) => Number(x.replace('{,}', '.'));
  const delky = (s: string) => [...s.matchAll(/(\d+(?:\{,\}\d+)?)\\ \\text\{cm\}/g)].map((m) => c(m[1]));
  const videne = new Set<string>();
  for (let seed = 1; seed <= 500; seed++) {
    const p = generuj(1, seed, { typ: 'poloha' });
    const [r, v] = delky(p.pokyn!);
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    assert.equal(o.moznosti[o.spravne], v < r ? 'sečna' : v === r ? 'tečna' : 'vnější přímka', p.id);
    const q = generuj(2, seed, { typ: 'kruznice' });
    const [a, b, s] = delky(q.pokyn!);
    const w = q.odpoved;
    if (w.typ !== 'volba') throw new Error();
    const [sou, roz] = [a + b, Math.abs(a - b)];
    const cek = s > sou ? 'leží vně sebe' : s === sou ? 'vnější dotyk' : s > roz ? 'protínají se' : s === roz ? 'vnitřní dotyk' : 'jedna leží uvnitř druhé';
    assert.equal(w.moznosti[w.spravne], cek, q.id);
    videne.add(cek);
  }
  assert.equal(videne.size, 5);
});
