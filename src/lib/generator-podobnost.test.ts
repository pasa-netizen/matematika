import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI_P, TYPY } from './generator-podobnost.ts';
import { podobneMnohouhelniky, podobneNum } from './podobnost.ts';
import { zBodu } from './shodnost.ts';
import { json, overPriklad } from './overeni-prikladu.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { Priklad, Uroven } from './priklad.ts';

const U: Uroven[] = [1, 2, 3];
const slovo = (p: Priklad) => {
  if (p.odpoved.typ !== 'volba') throw new Error(p.id);
  return p.odpoved.moznosti[p.odpoved.spravne];
};

test('postupy platí, vedou k odpovědi a rady fungují', () => {
  for (const u of U)
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      overPriklad(p);
      // délky s nejvýš dvěma desetinnými místy
      if (p.odpoved.typ === 'velicina') assert.ok(/^\d+(\.\d{1,2})?$/.test(p.odpoved.hodnota), `${p.id}: ${p.odpoved.hodnota}`);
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

test('síť: podobný je právě správný útvar, útvary se nepřekrývají a vejdou se', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const p = generuj(1, seed, { typ: 'sit' });
    const o = p.obrazekPodobnost!;
    if (o.druh !== 'sit') throw new Error();
    const [vzor, ...tri] = o.utvary;
    assert.deepEqual(tri.map((t) => podobneMnohouhelniky(vzor.body, t.body)), tri.map((t) => `útvar ${t.jmeno}` === slovo(p)), p.id);
    const box = o.utvary.map(({ body }) => [Math.min(...body.map((b) => b[0])), Math.max(...body.map((b) => b[0])), Math.min(...body.map((b) => b[1])), Math.max(...body.map((b) => b[1]))]);
    for (const [a, b, c, d] of box) assert.ok(a >= 1 && b < o.sirka && c >= 1 && d < o.vyska, p.id);
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(box[i][1] < box[j][0] || box[j][1] < box[i][0] || box[i][3] < box[j][2] || box[j][3] < box[i][2], p.id);
    assert.ok(o.sirka <= 18 && o.vyska <= 18, `${o.sirka} × ${o.vyska}`);
  }
});

test('rozhodování: verdikty jsou pestré', () => {
  const pocty: Record<string, number> = {};
  for (let seed = 1; seed <= 800; seed++) for (const u of [2, 3] as Uroven[]) pocty[`${u}:${slovo(generuj(u, seed, { typ: 'rozhodni' }))}`] = (pocty[`${u}:${slovo(generuj(u, seed, { typ: 'rozhodni' }))}`] ?? 0) + 1;
  for (const v of ['uu', 'sus', 'sss', 'nejsou podobné']) assert.ok(pocty[`2:${v}`] > 60, `2:${v}`);
  for (const v of ['uu', 'sus', 'Ssu', 'nejsou podobné', 'nelze rozhodnout']) assert.ok(pocty[`3:${v}`] > 30, `3:${v}`);
});

test('obrázky: trojúhelníky u úloh na délky a úhly jsou opravdu podobné', () => {
  for (const [u, t] of [[1, 'delka'], [2, 'strana'], [2, 'uhel'], [3, 'rovnobezka']] as [Uroven, string][])
    for (let seed = 1; seed <= 200; seed++) {
      const o = generuj(u, seed, { typ: t }).obrazekPodobnost;
      if (t !== 'strana') assert.ok(o, `${t} ${seed}`);
      if (o?.druh !== 'troj') continue;
      const [a, b] = o.o.troj.map((x) => zBodu(x.body));
      assert.ok(podobneNum(a, b), `${t} ${seed}`);
    }
});

test('slovní úlohy a tvrzení', () => {
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 150; seed++) overPriklad(slovniUloha(i, seed));
  for (const [t, , proc] of TVRZENI_P) for (const m of `${t} ${proc}`.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) if (!t.includes('0{,}5')) assert.ok(k.plati, m);
  assert.ok(TVRZENI_P.filter((x) => x[1]).length >= 5 && TVRZENI_P.filter((x) => !x[1]).length >= 5);
});
