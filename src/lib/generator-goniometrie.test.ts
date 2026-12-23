import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI_G, TYPY } from './generator-goniometrie.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { STUPEN } from './uhly.ts';

const U: Uroven[] = [1, 2, 3];

test('postupy platí, vedou k odpovědi a rady fungují', () => {
  for (const u of U)
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
      if (p.odpoved.typ === 'velicina') assert.ok(/^\d+(\.\d)?$/.test(p.odpoved.hodnota), `${p.id}: ${p.odpoved.hodnota}`);
      if (p.odpoved.typ === 'uhel') assert.ok(p.odpoved.s < 90 * STUPEN, p.id);
    }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of U) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort());
    for (const t of TYPY[u]) assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
  }
});

test('slovní úlohy a tvrzení', () => {
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 120; seed++) overPriklad(slovniUloha(i, seed));
  for (const [t, , proc] of TVRZENI_G) for (const m of `${t} ${proc}`.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, m);
  assert.ok(TVRZENI_G.filter((x) => x[1]).length >= 5 && TVRZENI_G.filter((x) => !x[1]).length >= 5);
});

test('obrázek a zadání nesou stejná data, úhel v obrázku odpovídá stranám', () => {
  const cislo = (t?: string) => Number((t ?? '').replace(/\s/g, '').match(/\d+(,\d+)?/)?.[0].replace(',', '.'));
  for (const [u, t] of [[1, 'hodnota'], [1, 'funkce'], [2, 'uhel']] as [Uroven, string][])
    for (let seed = 1; seed <= 200; seed++) {
      const o = generuj(u, seed, { typ: t }).obrazekGon;
      if (o?.druh !== 'troj') throw new Error();
      const [a, b, c] = [cislo(o.strany.prot), cislo(o.strany.pril), cislo(o.strany.prep)];
      const x = (o.alfa * Math.PI) / 180;
      if (a && c) assert.ok(Math.abs(Math.sin(x) - a / c) < 0.02, `${t} ${seed}`);
      if (b && c) assert.ok(Math.abs(Math.cos(x) - b / c) < 0.02, `${t} ${seed}`);
      if (a && b) assert.ok(Math.abs(Math.atan(a / b) - x) < 0.02, `${t} ${seed}`);
    }
});

test('kontrola odpovědí: nezaokrouhlený výsledek, předčasné zaokrouhlení, jiná jednotka', () => {
  const p: Priklad['odpoved'] = { typ: 'velicina', hodnota: '4.6', jednotka: 'cm', tex: '', zaokrouhleno: { cele: 8 * Math.sin((35 * Math.PI) / 180), mist: 1 } };
  const stav = (v: string) => zkontrolujOdpoved(p, v).stav;
  assert.deepEqual(['4,6', '4,6 cm', '46 mm', '4,59', '4,588', '4,5886', '4,63', '4,625', '4,5', '5', '6,6'].map(stav), ['spravne', 'spravne', 'zkratit', 'zkratit', 'zkratit', 'zkratit', 'spatne', 'spatne', 'spatne', 'spatne', 'spatne']);
  assert.match(zkontrolujOdpoved(p, '4,5').zprava, /blízko/);
  const a: Priklad['odpoved'] = { typ: 'uhel', s: 37 * STUPEN, tvar: 'stupne', tex: '', zaokrouhleno: { cele: 36.8699 * STUPEN, krok: STUPEN } };
  assert.deepEqual(['37', '37°', '36,87', '36,9', "36° 52'", '36', '53'].map((v) => zkontrolujOdpoved(a, v).stav), ['spravne', 'spravne', 'zkratit', 'zkratit', 'zkratit', 'spatne', 'spatne']);
  const h: Priklad['odpoved'] = { typ: 'hodnota', hodnota: { c: 3, j: 5 }, tex: '', rady: [{ c: 5, j: 3, zprava: 'obráceně' }] };
  assert.equal(zkontrolujOdpoved(h, '5/3').zprava, 'obráceně');
  assert.equal(zkontrolujOdpoved(h, '0,6').stav, 'spravne');
});
