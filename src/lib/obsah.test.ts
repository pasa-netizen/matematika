// Kontrola výkladu: každý výpočet zapsaný v textu tématu musí platit.
// Výpočty označené za matematikou křížkem ✗ (ukázky chyb) naopak platit nesmějí.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { najdiMatematiku, zkontrolujTex, vyhodnot } from './overeni-tex.ts';
import { generuj as genScitani } from './generator-zlomky.ts';

const ADRESAR = join(import.meta.dirname, '../content/temata');

test('ověřovač: vyhodnocení výrazů', () => {
  assert.deepEqual(vyhodnot('\\frac{5 \\cdot 4}{6 \\cdot 4}'), { c: 5, j: 6 });
  assert.deepEqual(vyhodnot('2\\frac{1}{3}'), { c: 7, j: 3 });
  assert.deepEqual(vyhodnot('-2\\frac{1}{3}'), { c: -7, j: 3 });
  assert.deepEqual(vyhodnot('(2 + 1) + \\left(\\frac{1}{3} + \\frac{3}{4}\\right)'.replace(/\\left|\\right/g, '')), { c: 49, j: 12 });
  assert.deepEqual(vyhodnot('24 : 6'), { c: 4, j: 1 });
  assert.deepEqual(vyhodnot('\\frac12'), { c: 1, j: 2 });
  assert.equal(vyhodnot('\\frac{?}{12}'), null);
  assert.equal(vyhodnot('x + 1'), null);
  assert.equal(zkontrolujTex('\\frac{1}{2} = \\frac{2}{4} = \\frac{3}{6}').every((k) => k.plati), true);
  assert.equal(zkontrolujTex('\\frac{1}{2} + \\frac{1}{3} = \\frac{2}{5}')[0].plati, false);
  assert.equal(zkontrolujTex('\\frac{3}{4} > \\frac{2}{3} \\qquad \\frac{1}{5} < \\frac{1}{4}').length, 2);
  assert.equal(zkontrolujTex('\\frac{20}{24} \\qquad \\text{(protože } 24 : 6 = 4\\text{)}')[0].plati, true);
  assert.equal(zkontrolujTex('4{,}5 - 1{,}75 = 2{,}75')[0].plati, true);
  assert.equal(zkontrolujTex('\\frac{3}{8} \\text{ z } 24 = 9')[0].plati, true);
  // periodická čísla s pruhem
  assert.equal(zkontrolujTex('\\frac{5}{6} = 0{,}8\\overline{3}')[0].plati, true);
  assert.equal(zkontrolujTex('\\frac{16}{11} = 1{,}\\overline{45}')[0].plati, true);
  assert.equal(zkontrolujTex('\\frac{1}{3} = 0{,}3')[0].plati, false);
  assert.equal(zkontrolujTex('0{,}\\overline{6} \\doteq 0{,}67')[0].plati, true);
  assert.equal(zkontrolujTex('\\frac{1}{3} = 0{,}333\\ldots').length, 0);
  // řádky pod sebou s mezerou (\\[0.4em]) se ověřují každý zvlášť
  const radky = zkontrolujTex('\\begin{array}{l} \\displaystyle \\frac{1}{2} = \\frac{2}{4} \\\\[0.4em] \\displaystyle 1 = 2 \\end{array}');
  assert.deepEqual(radky.map((k) => k.plati), [true, false]);
});

for (const soubor of readdirSync(ADRESAR).filter((f) => f.endsWith('.mdx'))) {
  test(`výklad ${soubor}: všechny výpočty platí`, () => {
    const mdx = readFileSync(join(ADRESAR, soubor), 'utf8');
    let overeno = 0;
    for (const m of najdiMatematiku(mdx)) {
      const kontroly = zkontrolujTex(m.latex);
      const zaTim = mdx.slice(m.konec, m.konec + 40).replace(/&nbsp;|<[^>]+>|[\s„“”"]/g, '');
      const chyba = zaTim.startsWith('✗');
      if (chyba) {
        assert.ok(
          kontroly.some((k) => !k.plati),
          `${soubor}:${m.radek}: ukázka chyby ✗ je ve skutečnosti správně: ${m.latex}`,
        );
      } else {
        for (const k of kontroly) {
          assert.ok(k.plati, `${soubor}:${m.radek}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
        }
      }
      overeno += kontroly.length;
    }
    assert.ok(overeno >= 10, `${soubor}: ověřeno jen ${overeno} výpočtů, něco je špatně s ověřovačem`);
  });
}

test('postupy generátoru sčítání: všechny výpočty platí', () => {
  for (const u of [1, 2, 3] as const) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = genScitani(u, seed);
      for (const cast of p.reseni) {
        for (const k of cast.reseni.kroky) {
          for (const kontrola of zkontrolujTex(k.latex ?? '')) {
            assert.ok(kontrola.plati, `${p.id}: neplatí ${kontrola.vlevo} ${kontrola.vztah} ${kontrola.vpravo}`);
          }
        }
      }
    }
  }
});
