import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zl, nacistOperand, rovnaSe, jeZakladniTvar } from './zlomky.ts';
import { vynasob, vydel, prevracene, nasobDelPostup, prevracenePostup, slozenyPostup } from './zlomky-nasobeni.ts';
import { generuj } from './generator-zlomky-nasobeni.ts';
import { zkontrolujOdpoved, postupSediSOdpovedi, texSpravne, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const o = (s: string) => nacistOperand(s)!;

test('násobení, dělení a převrácené číslo bez postupu', () => {
  assert.deepEqual(vynasob(zl(3, 4), zl(8, 9)), { c: 2, j: 3 });
  assert.deepEqual(vynasob(zl(2, 3), zl(1, 4)), { c: 1, j: 6 });
  assert.deepEqual(vynasob(zl(3), zl(2, 7)), { c: 6, j: 7 });
  assert.deepEqual(vydel(zl(2, 3), zl(4, 9)), { c: 3, j: 2 });
  assert.deepEqual(vydel(zl(4, 5), zl(2)), { c: 2, j: 5 });
  assert.deepEqual(vydel(zl(2), zl(1, 3)), { c: 6, j: 1 });
  assert.deepEqual(prevracene(zl(3, 5)), { c: 5, j: 3 });
  assert.deepEqual(prevracene(zl(-2, 7)), { c: -7, j: 2 });
  assert.deepEqual(prevracene(zl(4)), { c: 1, j: 4 });
  assert.equal(prevracene(zl(0)), null);
  assert.throws(() => vydel(zl(1, 2), zl(0)));
  // číslo krát převrácené číslo je 1, dělení je násobení převráceným číslem
  for (let c = -9; c <= 9; c++)
    for (let j = 1; j <= 9; j++) {
      if (c === 0) continue;
      const z = zl(c, j);
      assert.ok(rovnaSe(vynasob(z, prevracene(z)!), zl(1)));
      assert.ok(rovnaSe(vydel(zl(5, 7), z), vynasob(zl(5, 7), prevracene(z)!)));
    }
});

test('postup násobení: krácení křížem před násobením', () => {
  const r = nasobDelPostup(o('3/4'), '·', o('8/9'));
  assert.deepEqual(r.vysledek, { c: 2, j: 3 });
  const popisy = r.kroky.map((k) => k.popis).join(' ');
  assert.match(popisy, /křížem/);
  assert.match(r.kroky.at(-1)!.latex!, /\\frac\{1 \\cdot 2\}\{1 \\cdot 3\} = \\frac\{2\}\{3\}/);
});

test('postup násobení: celé číslo a smíšená čísla', () => {
  const r = nasobDelPostup(o('3'), '·', o('2/7'));
  assert.deepEqual(r.vysledek, { c: 6, j: 7 });
  assert.match(r.kroky[0].popis, /jmenovatelem 1/);
  const s = nasobDelPostup(o('2 1/2'), '·', o('1 3/5'));
  assert.deepEqual(s.vysledek, { c: 4, j: 1 });
  assert.match(s.kroky[0].popis, /nepravé zlomky/);
  const t = nasobDelPostup(o('1 1/2'), '·', o('1 1/2'));
  assert.deepEqual(t.vysledek, { c: 9, j: 4 });
  assert.match(t.kroky.at(-1)!.latex!, /2\\frac\{1\}\{4\}/);
});

test('postup dělení: převrácené číslo dělitele', () => {
  const r = nasobDelPostup(o('2/3'), ':', o('4/9'));
  assert.deepEqual(r.vysledek, { c: 3, j: 2 });
  assert.match(r.kroky[0].popis, /převráceným číslem/);
  assert.match(r.kroky[0].latex!, /\\frac\{2\}\{3\} : \\frac\{4\}\{9\} = \\frac\{2\}\{3\} \\cdot \\frac\{9\}\{4\}/);
  assert.deepEqual(nasobDelPostup(o('4/5'), ':', o('2')).vysledek, { c: 2, j: 5 });
  assert.deepEqual(nasobDelPostup(o('3'), ':', o('3/4')).vysledek, { c: 4, j: 1 });
  assert.deepEqual(nasobDelPostup(o('-2/3'), ':', o('-4/9')).vysledek, { c: 3, j: 2 });
  assert.deepEqual(nasobDelPostup(o('0'), ':', o('4/9')).vysledek, { c: 0, j: 1 });
  assert.throws(() => nasobDelPostup(o('2/3'), ':', o('0')));
});

test('převrácené číslo s postupem', () => {
  assert.deepEqual(prevracenePostup(o('2 1/3'))!.vysledek, { c: 3, j: 7 });
  assert.deepEqual(prevracenePostup(o('5'))!.vysledek, { c: 1, j: 5 });
  assert.deepEqual(prevracenePostup(o('1/6'))!.vysledek, { c: 6, j: 1 });
  assert.deepEqual(prevracenePostup(o('6/8'))!.vysledek, { c: 4, j: 3 });
  assert.equal(prevracenePostup(o('0')), null);
});

test('složený zlomek', () => {
  const r = slozenyPostup(o('3/4'), o('9/10'));
  assert.deepEqual(r.vysledek, { c: 5, j: 6 });
  assert.match(r.kroky[0].popis, /dělení/);
  assert.match(r.kroky.at(-1)!.popis, /vnějších/);
  assert.deepEqual(slozenyPostup(o('1/2'), o('3')).vysledek, { c: 1, j: 6 });
  assert.deepEqual(slozenyPostup(o('1'), o('2/3')).vysledek, { c: 3, j: 2 });
});

test('všechny výpočty v postupech knihovny platí', () => {
  const vstupy = ['3/4', '8/9', '2 1/2', '1 3/5', '3', '2/7', '-2/3', '5/6', '12/5', '1/8', '7', '4 2/3'];
  for (const a of vstupy)
    for (const b of vstupy)
      for (const op of ['·', ':'] as const) {
        const r = nasobDelPostup(o(a), op, o(b));
        assert.ok(rovnaSe(r.vysledek, op === '·' ? vynasob(o(a).hodnota, o(b).hodnota) : vydel(o(a).hodnota, o(b).hodnota)));
        assert.ok(jeZakladniTvar(r.vysledek));
        for (const k of r.kroky)
          for (const kon of zkontrolujTex(k.latex ?? '')) assert.ok(kon.plati, `${a} ${op} ${b}: ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
        const s = slozenyPostup(o(a), o(b));
        for (const k of s.kroky)
          for (const kon of zkontrolujTex(k.latex ?? '')) assert.ok(kon.plati, `složený ${a}/${b}: ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      }
});

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi`);
      // správná odpověď projde kontrolou
      const o = p.odpoved;
      const vstup = o.typ === 'cislo' ? String(o.hodnota) : o.typ === 'zlomek' ? (o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`) : '';
      assert.equal(zkontrolujOdpoved(o, vstup).stav, 'spravne', `${p.id}: ${vstup}`);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni)
        for (const k of cast.reseni.kroky)
          for (const kon of zkontrolujTex(k.latex ?? '')) assert.ok(kon.plati, `${p.id}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      // rozumná velikost čísel
      if (o.typ === 'zlomek') assert.ok(Math.abs(o.hodnota.c) <= 200 && o.hodnota.j <= 200, `${p.id}: velká čísla`);
      if (o.typ === 'cislo') assert.ok(o.hodnota > 0 && o.hodnota <= 200, `${p.id}: ${o.hodnota}`);
      typy.add(`${u}:${p.slovni ? 'slovni' : p.pokyn ?? 'vypocet'}`);
    }
  }
  assert.ok(typy.size >= 7, [...typy].join(', '));
});

test('generátor: vynucené typy pro kontrolní test', () => {
  const vynucene: [Uroven, string, RegExp][] = [
    [1, 'celym', /\\cdot/],
    [1, 'prevracene', /rightarrow/],
    [2, 'nasob', /\\cdot/],
    [2, 'del', /:/],
    [2, 'slozeny', /dfrac\{/],
    [3, 'smisene', /./],
  ];
  for (const [u, typ, re] of vynucene)
    for (let seed = 1; seed <= 200; seed++) {
      const p = generuj(u, seed, { typ });
      assert.match(p.zobrazeniTex ?? p.zadaniTex, re, `${typ} ${seed}`);
    }
  for (let seed = 1; seed <= 300; seed++) {
    assert.ok(generuj(3, seed, { typ: 'slovniNasob' }).slovni);
    const d = generuj(3, seed, { typ: 'slovniDel' });
    assert.ok(d.slovni);
    assert.match(d.zadaniTex, /:/);
  }
});

test('smíšená čísla na úrovni 3 opravdu jsou', () => {
  let n = 0;
  for (let seed = 1; seed <= 200; seed++) {
    const p = generuj(3, seed, { typ: 'smisene' });
    if (/\d\\frac/.test(p.zadaniTex)) n++;
  }
  assert.equal(n, 200);
});
