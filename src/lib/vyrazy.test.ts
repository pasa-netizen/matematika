import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaV,
  hodnotaPostup,
  nahledV,
  pocetVzoru,
  prectiHodnotu,
  prectiVyraz,
  promenne,
  rovnajiSe,
  rovnostPostup,
  smyslPostup,
  tabulkaPostup,
  texV,
  VZORY,
  vzorVyrazPostup,
  vzorZpetPostup,
  zkontrolujVyraz,
  type DruhVzoru,
} from './vyrazy.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { ReseniZobrazeni } from './priklad.ts';

const h = (zapis: string, hodnoty: Record<string, string>) => {
  const r = hodnotaPostup(zapis, hodnoty);
  return r.vysl.j === 1 ? r.vysl.c : r.vysl.c / r.vysl.j;
};

/** všechny výpočty v postupu platí */
function overPostup(r: ReseniZobrazeni, co: string) {
  let n = 0;
  for (const t of [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? '']) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
      n++;
    }
  }
  return n;
}

test('zápis výrazu: násobení bez znaménka, mocniny, zlomky', () => {
  assert.equal(texV(prectiVyraz('3a + 5')), '3a + 5');
  assert.equal(texV(prectiVyraz('3*a+5')), '3 \\cdot a + 5');
  assert.equal(texV(prectiVyraz('2(x + 4)')), '2(x + 4)');
  assert.equal(texV(prectiVyraz('x^2 - 3x')), 'x^{2} - 3x');
  assert.equal(texV(prectiVyraz('-2x²')), '-2x^{2}');
  assert.equal(texV(prectiVyraz('(2x)^2')), '(2x)^{2}');
  assert.equal(texV(prectiVyraz('(a + b)/2')), '\\frac{a + b}{2}');
  assert.equal(texV(prectiVyraz('xy')), 'xy');
  assert.equal(texV(prectiVyraz('(a+b)(a−b)')), '(a + b)(a - b)');
  assert.equal(texV(prectiVyraz('3x/4')), '3 \\cdot \\frac{x}{4}');
  assert.deepEqual(promenne(prectiVyraz('2xy + a')), ['a', 'x', 'y']);
  assert.equal(nahledV('2x +'), null);
});

test('zápis výrazu: nejasné a chybné zápisy hlásí srozumitelně', () => {
  const chyba = (s: string, re: RegExp) => assert.throws(() => prectiVyraz(s), (e: unknown) => e instanceof ChybaV && re.test(e.message), s);
  chyba('x2', /před proměnnou/);
  chyba('6 : 2a', /závorku/);
  chyba('1/2a', /nejasný/);
  chyba('2 3', /znaménko/);
  chyba('A + 1', /malými/);
  chyba('p = 3n', /bez rovnítka/);
  chyba('(x + 1', /zavírací/);
  chyba('(x + 1]', /nepasují/);
});

test('hodnota výrazu: příklady ze zdrojů', () => {
  // Wikipedie, Expression (mathematics): 4x² + 8 pro x = 3 je 44
  assert.equal(h('4x^2 + 8', { x: '3' }), 44);
  // TIMSS M04-03 (Rendl, Vondrová 2014): −b pro b = −1 je 1, ne −1
  assert.equal(h('-b', { b: '-1' }), 1);
  // Schánělec 2016: x = −2 do −3x; −2x² pro záporné x
  assert.equal(h('-3x', { x: '-2' }), 6);
  assert.equal(h('-2x^2', { x: '-3' }), -18);
  assert.equal(h('2x^2', { x: '3' }), 18);
  assert.equal(h('(2x)^2', { x: '3' }), 36);
  assert.equal(h('-x^2', { x: '-3' }), -9);
  assert.equal(h('(-x)^2', { x: '-3' }), 9);
  // ČŠI: z = m/2 + 1, z = 3 · x/4, výsledky ze zkoušky
  assert.equal(h('m/2 + 1', { m: '10' }), 6);
  assert.equal(h('3x/4', { x: '8' }), 6);
  // Pokorný 2017: sirky 3n + 1 (13 sirek na 4 čtverce, 73 na 24), vzor 3n − 2
  assert.equal(h('3n + 1', { n: '4' }), 13);
  assert.equal(h('3n + 1', { n: '24' }), 73);
  assert.equal(h('n + (n - 1) + (n - 1)', { n: '8' }), 22);
  // zlomky a desetinná čísla
  assert.equal(h('(a + b)/2', { a: '3', b: '1/2' }), 7 / 4);
  assert.equal(h('x^2 + 1', { x: '0,5' }), 1.25);
  assert.equal(h('1,8t + 32', { t: '25' }), 77);
  assert.equal(h('3c - 2d', { c: '2', d: '-1' }), 8);
});

test('hodnota výrazu: postup dosazuje se závorkou a všechny výpočty platí', () => {
  const r = hodnotaPostup('-2x + 5', { x: '-3' });
  assert.equal(r.kroky[0].latex, '-2x + 5 = (-2) \\cdot (-3) + 5');
  assert.match(r.kroky[0].popis, /závorky/);
  assert.equal(r.zaverTex, 'x = -3\\text{:}\\quad -2x + 5 = 11');
  const m = hodnotaPostup('-x', { x: '-3' });
  assert.equal(m.kroky[0].latex, '-x = -(-3)');
  assert.match(m.kroky[1].popis, /Opačné číslo/);
  for (const [z, hd] of [
    ['4x^2 + 8', { x: '3' }],
    ['-2x^2', { x: '-3' }],
    ['a - b', { a: '2', b: '-1' }],
    ['x^2', { x: '2/3' }],
    ['(m + n)/(m - n)', { m: '3', n: '-5' }],
  ] as [string, Record<string, string>][]) {
    assert.ok(overPostup(hodnotaPostup(z, hd), z) > 0, z);
  }
  assert.throws(() => hodnotaPostup('12/(x - 3)', { x: '3' }), /nemá smysl/);
  assert.throws(() => hodnotaPostup('2a + b', { a: '1' }), /Chybí hodnota proměnné b/);
  assert.deepEqual(prectiHodnotu('-3/4').h, { c: -3, j: 4 });
});

test('tabulka hodnot: 5 + 2u (dosazování do tabulky)', () => {
  const t = tabulkaPostup('5 + 2u', 'u', ['-2', '-1', '0', '2', '3']);
  assert.deepEqual(t.texy, ['1', '3', '5', '9', '11']);
  assert.ok(overPostup(t, 'tabulka') >= 5);
});

test('kdy výraz nemá smysl: dělení nulou', () => {
  const a = smyslPostup('12/(x - 3)');
  assert.deepEqual(a.nula, { c: 3, j: 1 });
  const b = smyslPostup('5 : (2x + 1)');
  assert.deepEqual(b.nula, { c: -1, j: 2 });
  assert.equal(b.vysTex, '-0{,}5');
  const c = smyslPostup('4/(3 - x)');
  assert.deepEqual(c.nula, { c: 3, j: 1 });
  for (const r of [a, b, c]) assert.ok(overPostup(r, r.zadaniTex) > 0);
});

test('rovnost výrazů: různé zápisy téhož vzoru (Perry a Cyrus)', () => {
  for (const z of ['n + (n - 1) + (n - 1)', '2(n - 1) + n', '3(n - 1) + 1', '(2n - 1) + (n - 1)']) assert.ok(rovnajiSe(prectiVyraz('3n - 2'), prectiVyraz(z)), z);
  assert.ok(!rovnajiSe(prectiVyraz('2x^2'), prectiVyraz('(2x)^2')));
  assert.ok(!rovnajiSe(prectiVyraz('(a + b)^2'), prectiVyraz('a^2 + b^2')));
  assert.ok(rovnajiSe(prectiVyraz('3(7x - 7) + 2xy'), prectiVyraz('7x + 7(2x - 3) + 2xy')));
  assert.ok(!rovnajiSe(prectiVyraz('21x - 3 + 2xy'), prectiVyraz('7x + 7(2x - 3) + 2xy')));
  const r = rovnostPostup('3n - 2', 'n + (n - 1) + (n - 1)', ['1', '2', '10']);
  assert.equal(r.rovnaji, true);
  assert.ok(overPostup(r, 'rovnost') >= 6);
  assert.equal(rovnostPostup('2x^2', '(2x)^2', ['1', '3']).rovnaji, false);
});

test('kontrola zápisu výrazem: rovnocenné zápisy platí, typické chyby dostanou radu', () => {
  assert.equal(zkontrolujVyraz('p - 5', 'p - 5').stav, 'spravne');
  assert.equal(zkontrolujVyraz('p - 5', '−5 + p').stav, 'spravne');
  assert.equal(zkontrolujVyraz('2x - 3', 'x*2-3').stav, 'spravne');
  assert.equal(zkontrolujVyraz('m/2 + 1', '1 + m : 2').stav, 'spravne');
  assert.equal(zkontrolujVyraz('m/2 + 1', '0,5m + 1').stav, 'spravne');
  assert.equal(zkontrolujVyraz('3x/4', '3(x/4)').stav, 'spravne');
  assert.equal(zkontrolujVyraz('4a', 'a + a + a + a').stav, 'spravne');
  const opacne = zkontrolujVyraz('p - 5', '5 - p');
  assert.equal(opacne.stav, 'spatne');
  assert.match(opacne.zprava, /pořadí/);
  assert.equal(zkontrolujVyraz('x + 5', '5x').stav, 'spatne');
  assert.match(zkontrolujVyraz('3n + 1', '13').zprava, /s proměnnou n/);
  assert.match(zkontrolujVyraz('3n + 1', '3x + 1').zprava, /ne x/);
  assert.match(zkontrolujVyraz('2a + 3d', '2a + 3').zprava, /chybí proměnná d/);
  assert.equal(zkontrolujVyraz('3n + 1', 'x2').stav, 'neplatne');
});

test('rostoucí vzory: počty souhlasí s obrázky a výrazem', () => {
  // ručně spočítané počty v prvních obrázcích
  const ocekavane: Record<DruhVzoru, number[]> = { ctverce: [4, 7, 10, 13], trojuhelniky: [3, 5, 7, 9], stoly: [4, 6, 8, 10], T: [1, 4, 7, 10] };
  for (const [d, pocty] of Object.entries(ocekavane) as [DruhVzoru, number[]][]) {
    pocty.forEach((p, i) => assert.equal(pocetVzoru(d, i + 1), p, `${d} ${i + 1}`));
    for (const v of VZORY[d].videni) assert.ok(rovnajiSe(prectiVyraz(v.vyraz), prectiVyraz(VZORY[d].vyraz)), `${d}: ${v.vyraz}`);
    assert.ok(overPostup(vzorVyrazPostup(d), d) >= 3);
  }
  // Pokorný 2017: ze 73 sirek je 24 čtverců, ze 13 sirek 4
  assert.equal(vzorZpetPostup('ctverce', 73).vysl.c, 24);
  assert.equal(vzorZpetPostup('ctverce', 13).vysl.c, 4);
  assert.throws(() => vzorZpetPostup('ctverce', 72));
});
