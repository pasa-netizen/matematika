import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hodnotaMnPostup, jeUpraveny, mn, porovnejTex, prectiMn, pravidloPostup, rovnaMn, stupenMn, texMn, upravPostup, zkontrolujMnohoclen, dlazdicePostup, ChybaM } from './mnohocleny.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { ReseniZobrazeni } from './priklad.ts';

/** výsledek úpravy v LaTeXu */
const uprav = (z: string) => upravPostup(z).vysTex;

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí, i rovnosti s proměnnými */
function overPostup(r: ReseniZobrazeni, co: string): number {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  let n = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t, { promenne: true })) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

test('mnohočleny: příklady ze zdrojů', () => {
  // Konrádová 2020: sčítání, odčítání, násobení a dělení dlaždicemi
  assert.equal(uprav('(x^2 + 2x - 3) + (2x^2 - 3x + 5)'), '3x^{2} - x + 2');
  assert.equal(uprav('(2x^2 - x + 4) - (x^2 - 2x + 2)'), 'x^{2} + x + 2');
  assert.equal(uprav('(2x^2 - x + 4) + (-x^2 + 2x - 2)'), 'x^{2} + x + 2');
  assert.equal(uprav('(x + 2)(x - 1)'), 'x^{2} + x - 2');
  assert.equal(uprav('(2x^2 + 6x) : 2x'), 'x + 3');
  // Konrádová: žákovská úloha 2c a chyby podle Hejného
  assert.equal(uprav('(2a + 4)(3a - 5)'), '6a^{2} + 2a - 20');
  assert.equal(uprav('6(x + 2)'), '6x + 12');
  assert.equal(uprav('12 - (5 + x)'), '-x + 7');
  // Kuchaříková 2022: chyby (Hejný) a cvičení se sčítáním podobných členů
  assert.equal(uprav('3(x + 2)'), '3x + 6');
  assert.equal(uprav('1 + 2x - 3x + 4'), '-x + 5');
  assert.equal(uprav('3(4 + x) - 2x + 8(x + 2)'), '9x + 28');
  assert.equal(uprav('2x^2 + 3x - x^2 - 2x'), 'x^{2} + x');
  assert.equal(uprav('3x - 4x^2 - 5 + 3x'), '-4x^{2} + 6x - 5');
  assert.equal(uprav('x + 2x^2 - x - x^2 + 4'), 'x^{2} + 4');
  assert.equal(uprav('2 + 5x - 3 + 3x^2 - x^2 - 2x'), '2x^{2} + 3x - 1');
  // RVP ZV9-017, ilustrativní úlohy
  assert.equal(uprav('2x(3x + 4)'), '6x^{2} + 8x');
  assert.equal(uprav('(3x + 4y)(2x + 5y)'), '6x^{2} + 23xy + 20y^{2}');
  // Wikipedie, Algebra tile
  assert.equal(uprav('(2x + 1)(x + 2)'), '2x^{2} + 5x + 2');
  // VŠCHT, Úpravy výrazů: mnohočleny (řešení 1a, 1c, 1d)
  assert.equal(uprav('x^2(y - 3x) - {y^2(x + 3y) - [y(3y^2 + xy - x^2) + 2x^3]}'), '-x^{3}');
  assert.ok(rovnaMn(mn('(x - y + z)(2x + 3y - 4z)'), mn('2x^2 - 3y^2 - 4z^2 + xy - 2xz + 7yz')));
  assert.ok(rovnaMn(mn('(2 - y)(2 - x)(2 - z)'), mn('8 - 4x - 4y - 4z + 2xy + 2yz + 2zx - xyz')));
  // pracovní list (násobení mnohočlenu jednočlenem, dělení číslem)
  assert.equal(uprav('(4a - 3b^2) * 5a^2b^3'), '20a^{3}b^{3} - 15a^{2}b^{5}');
  assert.equal(uprav('(15a - 21) : 3'), '5a - 7');
  assert.equal(uprav('(12x^3 - 8x^2 + 12x) : 4x'), '3x^{2} - 2x + 3');
  // Odvárko, Kadleček: jednočleny 3x, −6ab, y, −29, 6
  for (const j of ['3x', '-6ab', 'y', '-29', '6']) assert.equal(mn(j).length, 1);
});

test('mnohočleny: pravidla pro mocniny s proměnnou', () => {
  assert.equal(uprav('a^3 * a^4'), 'a^{7}');
  assert.equal(uprav('a^8 : a^5'), 'a^{3}');
  assert.equal(uprav('(a^2)^3'), 'a^{6}');
  assert.equal(uprav('(ab)^3'), 'a^{3}b^{3}');
  assert.equal(uprav('(-2a^2b)^3'), '-8a^{6}b^{3}');
  assert.equal(uprav('2a^2b * 3ab^3'), '6a^{3}b^{4}');
  assert.equal(uprav('12a^5b^2 : 4a^2b'), '3a^{3}b');
  assert.equal(uprav('(2a^2)^3 * a : 4a^5'), '2a^{2}');
  assert.equal(uprav('x^2 : x^2'), '1');
  assert.equal(uprav('a^5 * a^4 * a^3'), 'a^{12}');
  // součet mocnin pravidlo nemá
  assert.equal(uprav('x^2 + x^2'), '2x^{2}');
  for (const d of ['soucin', 'podil', 'mocnina', 'soucinu'] as const) {
    const r = pravidloPostup(d, 3, 2);
    assert.ok(overPostup(r, d) >= 3, d);
  }
  assert.equal(pravidloPostup('soucin', 3, 2).vysTex, 'a^{5}');
  assert.equal(pravidloPostup('podil', 5, 2).vysTex, 'a^{3}');
  assert.equal(pravidloPostup('mocnina', 2, 3).vysTex, 'a^{6}');
  assert.equal(pravidloPostup('soucinu', 2, 3).vysTex, 'a^{3}b^{3}');
});

test('mnohočleny: postupy platí krok po kroku', () => {
  const priklady = [
    '(x^2 + 2x - 3) + (2x^2 - 3x + 5)',
    '(2x^2 - x + 4) - (x^2 - 2x + 2)',
    '(x + 2)(x - 1)',
    '(2x^2 + 6x) : 2x',
    '3(4 + x) - 2x + 8(x + 2)',
    '-(x + 1)(x + 2)',
    '2(x + 1)(x + 2)',
    '(a + b)^2',
    '(x - y + z)(2x + 3y - 4z)',
    'x^2(y - 3x) - {y^2(x + 3y) - [y(3y^2 + xy - x^2) + 2x^3]}',
    '(2a^2)^3 * a : 4a^5',
    '(-5x - 7) * (-3x^2)',
    '(20x^2y + 5xy^2 - 10xy)/(5xy)',
    '5 - 2(x - 3)',
    '2x * (-3x)',
    '(-x)^3 * x',
  ];
  for (const z of priklady) {
    const r = upravPostup(z, { zkouska: true });
    assert.ok(overPostup(r, z) >= 2, z);
    // výsledek se rovná zadání
    assert.ok(rovnaMn(r.vysl, mn(z)), z);
    // poslední krok je zkouška dosazením
    assert.match(r.kroky.at(-1)!.popis, /^Zkouška dosazením/, z);
  }
});

test('mnohočleny: podmínky u dělení a chyby zápisu', () => {
  assert.deepEqual(upravPostup('(6a^2b - 9ab^2) : 3ab').podminky, ['a', 'b']);
  assert.deepEqual(upravPostup('(15a - 21) : 3').podminky, []);
  assert.throws(() => mn('x : x^2'), ChybaM);
  assert.throws(() => mn('(x^2 + 1) : (x + 1)'), ChybaM);
  assert.throws(() => mn('5 : 0'), ChybaM);
  // „: 2x“ u mnohočlenů znamená dělení celým jednočlenem 2x
  assert.equal(uprav('6x^2 : 2x'), '3x');
  assert.equal(stupenMn(mn('3x^2 - 5x + 1')), 2);
  assert.equal(stupenMn(mn('7')), 0);
  assert.equal(texMn(mn('x - x')), '0');
});

test('mnohočleny: hodnota mocninného výrazu', () => {
  const r = hodnotaMnPostup('a^7 : a^4 * a', { a: '-2' });
  assert.equal(r.hodnotaTex, '16');
  overPostup(r, 'hodnota');
  const r2 = hodnotaMnPostup('(x + 3)(x - 3) - x^2', { x: '125' });
  assert.equal(r2.hodnotaTex, '-9');
  const r3 = hodnotaMnPostup('(2a^2b)^2 : 4a^3b', { a: '3', b: '-1' });
  assert.equal(r3.hodnotaTex, '-3');
});

test('mnohočleny: kontrola odpovědi', () => {
  const ok = (s: string, v: string) => zkontrolujMnohoclen(s, v).stav;
  assert.equal(ok('x^2 + x - 2', 'x^2 + x - 2'), 'spravne');
  assert.equal(ok('x^2 + x - 2', '-2 + x + x²'), 'spravne');
  assert.equal(ok('6a^3b^4', '6b^4a^3'), 'spravne');
  assert.equal(ok('3x', '3*x'), 'spravne');
  assert.equal(ok('x/2 + 1', 'x/2 + 1'), 'spravne');
  assert.equal(ok('a^35', 'a^35'), 'spravne');
  // hodnota sedí, ale výraz není upravený
  assert.equal(ok('x^2 + x - 2', 'x^2 - x + 2x - 2'), 'zkratit');
  assert.equal(ok('x^2 + x - 2', '(x + 2)(x - 1)'), 'zkratit');
  assert.equal(ok('x^2', 'x*x'), 'zkratit');
  assert.equal(ok('7', '3 + 4'), 'zkratit');
  assert.match(zkontrolujMnohoclen('x^2 + x - 2', 'x^2 - x + 2x - 2').zprava, /podobné členy \$-x\$ a \$2x\$/);
  // špatně, s radou u typické chyby a u opačného mnohočlenu
  assert.equal(ok('x^2 + x - 2', 'x^2 + x + 2'), 'spatne');
  assert.match(zkontrolujMnohoclen('a^5', 'a^6', [{ vyraz: 'a^6', zprava: 'mocnitele sčítáš' }]).zprava, /mocnitele sčítáš/);
  assert.match(zkontrolujMnohoclen('x - 3', '-x + 3').zprava, /opačný/);
  assert.equal(ok('x^2', 'x^'), 'neplatne');
  assert.equal(jeUpraveny(prectiMn('3x^2 - x + 2')), null);
  assert.ok(jeUpraveny(prectiMn('3x + 2x')));
});

test('mnohočleny: ověřovač výkladu porovná rovnost výrazů', () => {
  assert.equal(porovnejTex('3x + 2x', '5x'), true);
  assert.equal(porovnejTex('3x + 2x', '5x^{2}'), false);
  assert.equal(porovnejTex('a^{3} \\cdot a^{2}', 'a^{3 + 2}'), true);
  assert.equal(porovnejTex('(a^{2})^{3}', 'a^{2 \\cdot 3}'), true);
  assert.equal(porovnejTex('\\frac{12x^{3}}{4x}', '3x^{2}'), true);
  // vzorce a dosazení se neporovnávají (různé proměnné)
  assert.equal(porovnejTex('o', '2(a + b)'), null);
  assert.equal(porovnejTex('x', '3'), null);
  const k = (t: string) => zkontrolujTex(t, { promenne: true }).map((x) => x.plati);
  assert.deepEqual(k('x^{2} + x^{2} \\neq x^{4}'), [true]);
  assert.deepEqual(k('(x + 2)(x - 1) = x^{2} + x - 2'), [true]);
  // bez volby se rovnosti s proměnnými nekontrolují (vzorce v jiných tématech)
  assert.deepEqual(zkontrolujTex('3x + 2x = 5x^{2}'), []);
});

test('mnohočleny: dlaždice', () => {
  const r = dlazdicePostup({ a: 2, b: -3, c: 1 });
  assert.equal(r.vysTex, '2x^{2} - 3x + 1');
  assert.match(r.kroky[1].popis, /2 zelené velké čtverce.*3 červené obdélníky.*1 zelený malý čtverec/);
});
