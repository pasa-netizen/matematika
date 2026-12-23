import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI, TYPY } from './generator-mnoziny.ts';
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
  for (const t of SADY.mnozinyBodu.test) assert.ok(TYPY[t.u as Uroven].includes(t.typ), t.typ);
});

test('hledání chyby: zápis se od správného liší právě v jednom kroku', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const p = generuj(3, seed, { typ: 'chyba' });
    const spravne = p.reseni[0].reseni.kroky.map((k) => k.latex);
    const jine = p.zapisKonstrukce!.map((x, i) => (x !== spravne[i] ? i + 1 : 0)).filter(Boolean);
    assert.equal(jine.length, 1, p.id);
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    assert.equal(o.moznosti[o.spravne], `krok ${jine[0]}`, p.id);
  }
});

test('počty bodů: všechny odpovědi se střídají', () => {
  const n: Record<string, number> = {};
  for (let seed = 1; seed <= 500; seed++)
    for (const u of [2, 3] as Uroven[]) {
      const o = generuj(u, seed, { typ: 'pocet' }).odpoved;
      if (o.typ === 'volba') n[o.moznosti[o.spravne]] = (n[o.moznosti[o.spravne]] ?? 0) + 1;
    }
  for (const k of ['žádný bod', '1 bod', '2 body', '4 body']) assert.ok(n[k] > 100, `${k}: ${n[k]}`);
});
