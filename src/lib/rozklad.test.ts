import { test } from 'node:test';
import assert from 'node:assert/strict';
import { doplnPostup, odmocnina, rozlozPostup, texN, vytkniPostup, vzorecPostup, zkontrolujSoucin, zpametiPostup, type ReseniR } from './rozklad.ts';
import { mn, rovnaMn } from './mnohocleny.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zl } from './zlomky.ts';

/** Každý výpočet v postupu (v kroku i v textu mezi $…$) platí, i rovnosti mnohočlenů. */
function platiPostup(r: ReseniR, co: string, nutne = true) {
  let n = 0;
  for (const t of [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex]) {
    for (const k of zkontrolujTex(t, { promenne: true })) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
      n++;
    }
  }
  if (nutne) assert.ok(n > 0, `${co}: nic k ověření`);
}

const rovna = (a: string, b: string) => rovnaMn(mn(a), mn(b));

test('vytýkání: příklady ze zdrojů', () => {
  // [zadání, výsledek ze zdroje]
  const pripady: [string, string][] = [
    // Konrádová 2020 (Odvárko, Kadleček)
    ['4a + 8b', '4(a + 2b)'],
    ['2x^2 + 6x', '2x(x + 3)'],
    // Kuchaříková 2022
    ['3x + 9', '3(x + 3)'],
    ['4x + 2', '2(2x + 1)'],
    ['6 - 3x', '3(2 - x)'],
    ['x^2 + x', 'x(x + 1)'],
    ['x - x^2', 'x(1 - x)'],
    ['-2x^2 - 2x', '-2x(x + 1)'],
    // Vyhlídalová (SOŠ Litovel)
    ['35x - 7y', '7(5x - y)'],
    ['x^2y + xy - xy^2', 'xy(x + 1 - y)'],
    ['2a^2 - 2a', '2a(a - 1)'],
    ['3z - yz', 'z(3 - y)'],
    ['25y^3 - 10y^2', '5y^2(5y - 2)'],
    ['6a^2 + 36b^2 + 18c^2', '6(a^2 + 6b^2 + 3c^2)'],
    ['-6r^2s^2 - 15r^2s - 9rs^2 + 21rs', '-3rs(2rs + 5r + 3s - 7)'],
  ];
  for (const [z, ocek] of pripady) {
    const r = vytkniPostup(z);
    assert.equal(r.vysTex.replace(/\^\{(\d+)\}/g, '^$1'), ocek, z);
    assert.ok(rovna(z, r.vysText), z);
    platiPostup(r, z);
  }
  // Litovel: „Vytýkáme-li před závorku celý člen výrazu, zůstane po něm číslo 1!!“
  assert.match(vytkniPostup('x^2y + xy - xy^2').kroky.map((k) => k.popis).join(' '), /zůstane po něm v závorce 1/);
  // ab + ac + bc nelze vytknout (Litovel)
  assert.equal(rozlozPostup('ab + ac + bc').nelze, true);
});

test('vytýkání závorky a postupné vytýkání: příklady ze zdrojů', () => {
  const pripady: [string, string][] = [
    // ZŠ Jihlava 8.A
    ['x(m + n) - y(m + n)', '(m + n)(x - y)'],
    ['r(s - 1) - 2m(s - 1) + 3n(s - 1)', '(s - 1)(r - 2m + 3n)'],
    ['a - y + x(a - y)', '(a - y)(1 + x)'],
    ['ax + ay + 3x + 3y', '(x + y)(a + 3)'],
    // Vyhlídalová (Litovel)
    ['8p(a + b) + q(b + a)', '(a + b)(8p + q)'],
    ['a^2 - ab + ac - bc', '(a - b)(a + c)'],
    ['rs - 6r + 24 - 4s', '(s - 6)(r - 4)'],
    ['b^2 - bc - 5b + 5c', '(b - c)(b - 5)'],
    // Konrádová 2020 (plán hodin)
    ['(m - n)r - (m - n)s', '(m - n)(r - s)'],
    ['b(2y - 3) - 5(3 - 2y)', '(2y - 3)(b + 5)'],
    // VŠCHT Praha, Připrav se
    ['16(d - c)^2 - (c - d)^2', '15(d - c)^2'],
  ];
  for (const [z, ocek] of pripady) {
    const r = rozlozPostup(z);
    assert.equal(r.vysTex.replace(/\^\{(\d+)\}/g, '^$1'), ocek, z);
    assert.ok(rovna(z, r.vysText), z);
    platiPostup(r, z);
  }
  // Odvárko, Kadleček (cit. Konrádová): ab + ac + bc + b² = (a + b)(b + c), u nás v jiném pořadí činitelů
  assert.ok(rovna(rozlozPostup('ab + ac + bc + b^2').vysText, '(a + b)(b + c)'));
  // Litovel: (7y + 9)d + 9 + 7y = (7y + 9)(d + 1)
  assert.equal(rozlozPostup('(7y + 9)d + 9 + 7y').vysTex, '(7y + 9)(d + 1)');
});

test('rozklad podle vzorců: příklady ze zdrojů', () => {
  const pripady: [string, string][] = [
    // Konrádová 2020
    ['x^2 + 2x + 1', '(x + 1)^2'],
    ['x^2 - 4', '(x + 2)(x - 2)'],
    // Vyhlídalová (Litovel)
    ['x^2 + 10x + 25', '(x + 5)^2'],
    ['64 - 16y + y^2', '(8 - y)^2'],
    ['4x^2 + 4x + 1', '(2x + 1)^2'],
    ['-a^2 + 6a - 9', '-(a - 3)^2'],
    ['25z^2 - 30yz + 9y^2', '(5z - 3y)^2'],
    ['120xy - 900x^2 - 4y^2', '-4(15x - y)^2'],
    ['x^2 - 25', '(x + 5)(x - 5)'],
    ['1 - z^2', '(1 + z)(1 - z)'],
    ['9m^2 - 16n^2', '(3m + 4n)(3m - 4n)'],
    ['x^4 - y^4', '(x^2 + y^2)(x + y)(x - y)'],
    // ZŠ Jihlava
    ['x^2 + 12x + 36', '(x + 6)^2'],
    ['9x^2 + 12x + 4', '(3x + 2)^2'],
    ['4a^2 - 25b^2', '(2a + 5b)(2a - 5b)'],
    // VŠCHT
    ['a^8 - b^8', '(a^4 + b^4)(a^2 + b^2)(a + b)(a - b)'],
  ];
  for (const [z, ocek] of pripady) {
    const r = rozlozPostup(z);
    assert.equal(r.vysTex.replace(/\^\{(\d+)\}/g, '^$1'), ocek, z);
    assert.ok(rovna(z, r.vysText), z);
    platiPostup(r, z);
  }
  // Litovel: −(30x − 2y)²; u nás se nejdřív vytkne největší společný činitel 4 (s minus)
  assert.ok(rovna('-(30x - 2y)^2', '-4(15x - y)^2'));
  // nelze: Litovel 64c² − 8c + 1, 25 + z²; Jihlava 9x² + 6x + 4
  for (const z of ['64c^2 - 8c + 1', '25 + z^2', '9x^2 + 6x + 4']) {
    const r = rozlozPostup(z);
    assert.equal(r.nelze, true, z);
    platiPostup(r, z, false);
  }
  assert.match(rozlozPostup('9x^2 + 6x + 4').kroky.at(-1)!.popis, /2 \\cdot 3x \\cdot 2 = 12x/);
  // kombinace: nejdřív vytknout, pak vzorec
  for (const [z, ocek] of [
    ['2x^2 - 18', '2(x + 3)(x - 3)'],
    ['3x^2 + 12x + 12', '3(x + 2)^2'],
    ['x^3 - 4x', 'x(x + 2)(x - 2)'],
    ['5a^2 - 5b^2', '5(a + b)(a - b)'],
  ]) {
    const r = rozlozPostup(z, { zkouska: true });
    assert.equal(r.vysTex.replace(/\^\{(\d+)\}/g, '^$1'), ocek, z);
    platiPostup(r, z);
  }
  // bez vzorců se jen vytýká
  assert.equal(vytkniPostup('2x^2 - 18').vysTex, '2(x^{2} - 9)');
});

test('umocnění a součin podle vzorců', () => {
  const pripady: [string, string][] = [
    ['(3x + 2)^2', '9x^2 + 12x + 4'],
    ['(x - 5)^2', 'x^2 - 10x + 25'],
    ['(2a - 3b)^2', '4a^2 - 12ab + 9b^2'],
    // Hejný (cit. Konrádová): (4 + b)² není 4² + b²
    ['(4 + b)^2', 'b^2 + 8b + 16'],
    // Konrádová: (5 + z)(z − 5) = (z + 5)(z − 5)
    ['(5 + z)(z - 5)', 'z^2 - 25'],
    ['(x - 3)(x + 3)', 'x^2 - 9'],
    ['(2a + 5b)(2a - 5b)', '4a^2 - 25b^2'],
  ];
  for (const [z, ocek] of pripady) {
    const r = vzorecPostup(z, { zkouska: true });
    assert.equal(r.vysTex.replace(/\^\{(\d+)\}/g, '^$1'), ocek, z);
    assert.ok(!r.kroky[0].popis.startsWith('Tady'), z);
    platiPostup(r, z);
  }
  assert.ok(!rovna('(4 + b)^2', '4^2 + b^2'));
  // jiný součin: bez vzorce
  assert.ok(vzorecPostup('(x + 1)(x + 2)').kroky[0].popis.startsWith('Tady se žádný vzorec'));
});

test('počítání zpaměti a doplnění závorky', () => {
  // Vyhlídalová (Litovel): 118 + 118 · 9 = 1 180, 35 · 101 − 35 = 3 500, 13 · 67 − 3 · 67 = 670,
  // 75 · 2 + 8 · 75 = 750, 965 · 105 − 965 · 5 = 96 500, 99 · 844 + 844 = 84 400
  const pripady: [string, number][] = [
    ['118 + 118 * 9', 1180],
    ['35 * 101 - 35', 3500],
    ['13 * 67 - 3 * 67', 670],
    ['75 * 2 + 8 * 75', 750],
    ['965 * 105 - 965 * 5', 96500],
    ['99 * 844 + 844', 84400],
    // Kuchaříková: 12² = (10 + 2)² = 144, ne 10² + 2² = 104
    ['12^2', 144],
    ['99^2', 9801],
    ['51 * 49', 2499],
    ['47^2 - 43^2', 360],
  ];
  for (const [z, h] of pripady) {
    const r = zpametiPostup(z);
    assert.equal(r.hodnota, h, z);
    platiPostup(r, z);
  }
  assert.equal(texN(84400), '84\\,400');
  // Konrádová: doplňte 4x − 8 = 4 · (… − …), 3x² + 5x = x · (… + …)
  assert.equal(doplnPostup('4x - 8', '4').vysTex, 'x - 2');
  assert.equal(doplnPostup('10 + 5x', '5').vysTex, '2 + x');
  assert.equal(doplnPostup('3x^2 + 5x', 'x').vysTex, '3x + 5');
  assert.equal(doplnPostup('9x^2y + 3xy', '3xy').vysTex, '3x + 1');
  platiPostup(doplnPostup('2xy - 4x + 8', '2'), 'dopln');
});

test('druhá odmocnina jednočlenu', () => {
  assert.deepEqual(odmocnina({ k: zl(9), e: { m: 2 } }), { k: zl(3), e: { m: 1 } });
  assert.equal(odmocnina({ k: zl(8), e: { m: 2 } }), null);
  assert.equal(odmocnina({ k: zl(9), e: { m: 3 } }), null);
  assert.equal(odmocnina({ k: zl(-9), e: {} }), null);
});

test('kontrola rozkladu, který napsal žák', () => {
  const stav = (sp: string, v: string, vzorce = false) => zkontrolujSoucin(sp, v, { vzorce }).stav;
  assert.equal(stav('4x(3x - 2)', '4x(3x - 2)'), 'spravne');
  assert.equal(stav('4x(3x - 2)', '(3x - 2) * 4x'), 'spravne');
  assert.equal(stav('4x(3x - 2)', '-4x(2 - 3x)'), 'spravne');
  // nevytkl/a všechno (Bílek: „nejvhodnější je vytýkat vše, co se dá“)
  assert.equal(stav('4x(3x - 2)', '2x(6x - 4)'), 'zkratit');
  assert.equal(stav('4x(3x - 2)', 'x(12x - 8)'), 'zkratit');
  assert.equal(stav('2(2x + 1)', '4(x + 1/2)'), 'zkratit');
  // Kuchaříková: 1 · (4X + 2) je triviální rozklad
  assert.equal(stav('2(2x + 1)', '1(4x + 2)'), 'zkratit');
  // není součin
  assert.equal(stav('4x(3x - 2)', '12x^2 - 8x'), 'zkratit');
  // zapomenutá jednička (Litovel)
  assert.equal(stav('xy(x + 1 - y)', 'xy(x - y)'), 'spatne');
  assert.match(zkontrolujSoucin('xy(x + 1 - y)', 'xy(x - y)', { chyby: [{ vyraz: 'xy(x - y)', zprava: 'jednička' }] }).zprava, /jednička/);
  // vzorce
  assert.equal(stav('2(x + 3)(x - 3)', '2(x^2 - 9)', true), 'zkratit');
  assert.equal(stav('2(x + 3)(x - 3)', '2(x^2 - 9)', false), 'spravne');
  assert.equal(stav('2(x + 3)(x - 3)', '(2x + 6)(x - 3)', true), 'zkratit');
  assert.equal(stav('(x + 5)^2', '(x + 5)(x + 5)', true), 'spravne');
  assert.equal(stav('(8 - y)^2', '(y - 8)^2', true), 'spravne');
  assert.equal(stav('(x + 5)(x - 5)', '(x - 5)^2', true), 'spatne');
  assert.equal(stav('(x + 5)(x - 5)', '(x + 5)(x -', true), 'neplatne');
  assert.equal(stav('(x + 5)(x - 5)', '-(x + 5)(5 - x)', true), 'spravne');
});
