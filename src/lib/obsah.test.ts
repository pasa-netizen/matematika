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
  // mocniny a odmocniny (téma 2.13)
  assert.deepEqual(vyhodnot('0.3^2'), { c: 9, j: 100 });
  assert.deepEqual(vyhodnot('-3^2'), { c: -9, j: 1 });
  assert.deepEqual(vyhodnot('(-3)^2'), { c: 9, j: 1 });
  assert.deepEqual(vyhodnot('(-2)^3'), { c: -8, j: 1 });
  assert.deepEqual(vyhodnot('\\left(\\frac{2}{3}\\right)^2'.replace(/\\left|\\right/g, '')), { c: 4, j: 9 });
  assert.deepEqual(vyhodnot('10^{-2}'), { c: 1, j: 100 });
  assert.deepEqual(vyhodnot('\\sqrt{0.49}'), { c: 7, j: 10 });
  assert.deepEqual(vyhodnot('\\sqrt{\\frac{9}{16}}'), { c: 3, j: 4 });
  assert.deepEqual(vyhodnot('\\sqrt[3]{-27}'), { c: -3, j: 1 });
  assert.equal(vyhodnot('\\sqrt{2}'), null);
  assert.equal(vyhodnot('x^2'), null);
  assert.equal(zkontrolujTex('300^2 = 90\\,000')[0].plati, true);
  assert.equal(zkontrolujTex('3^2 = 6')[0].plati, false);
  assert.equal(zkontrolujTex('\\sqrt{9 + 16} = \\sqrt{25} = 5')[0].plati, true);
  assert.equal(zkontrolujTex('\\sqrt{9 + 16} = 3 + 4')[0].plati, false);
  assert.equal(zkontrolujTex('7 < \\sqrt{50} < 8').every((k) => k.plati), true);
  assert.equal(zkontrolujTex('7{,}1 < \\sqrt{50}')[0].plati, false);
  assert.equal(zkontrolujTex('\\sqrt{50} \\doteq 7{,}1')[0].plati, true);
  assert.equal(zkontrolujTex('\\sqrt{50} \\doteq 7{,}0')[0].plati, false);
  assert.equal(zkontrolujTex('\\sqrt{2} \\cdot \\sqrt{2} = 2')[0].plati, true);
  assert.equal(zkontrolujTex('4{,}8^2 \\doteq 5^2 = 25').length, 1);
  assert.equal(zkontrolujTex('\\sqrt{-16} = -4')[0].plati, false);
  assert.equal(zkontrolujTex('S = 7^2 = 49\\ \\text{cm}^2')[0].plati, true);
  assert.equal(zkontrolujTex('\\begin{gathered} 2^2 = 4 \\\\ 3^2 = 9 \\end{gathered}').length, 2);
  // velká a malá čísla (téma 2.14): přesně i nad 2^53, desetinná místa po trojicích
  assert.equal(zkontrolujTex('5{,}97 \\cdot 10^{24} = 5\\,970\\,000\\,000\\,000\\,000\\,000\\,000\\,000')[0].plati, true);
  assert.equal(zkontrolujTex('10^{24} + 1 = 10^{24}')[0].plati, false);
  assert.equal(zkontrolujTex('2^{53} + 1 = 9\\,007\\,199\\,254\\,740\\,993')[0].plati, true);
  assert.equal(zkontrolujTex('3 \\cdot 10^{-4} = 0{,}0003')[0].plati, true);
  assert.equal(zkontrolujTex('0{,}000\\,006 = 6 \\cdot 10^{-6}')[0].plati, true);
  assert.equal(zkontrolujTex('1{,}2^5 = 2{,}488\\,32')[0].plati, true);
  assert.equal(zkontrolujTex('2^3 \\cdot 2^4 = 2^{3 + 4} = 2^7').every((k) => k.plati), true);
  assert.equal(zkontrolujTex('(2^2)^3 = 2^6 = 72')[1].plati, false);
  assert.equal(zkontrolujTex('10^{-3} > 10^{-5}')[0].plati, true);
  // pořadí operací (téma 2.15): hranaté a složené závorky, zlomková čára
  assert.equal(zkontrolujTex('\\{3 - [5 - (7 + 1)] \\cdot 2\\} \\cdot (-5) + 2 = -43')[0].plati, true);
  assert.equal(zkontrolujTex('\\left\\{2 \\cdot \\left[\\frac{1}{2} + 1\\right]\\right\\} = 3')[0].plati, true);
  assert.equal(zkontrolujTex('\\{1 + 1\\} \\cdot 3 = 4')[0].plati, false);
  assert.equal(zkontrolujTex('\\frac{2 + 4}{5 - 2} = 2')[0].plati, true);
  assert.equal(zkontrolujTex('12 : 3 \\cdot 2 = 2')[0].plati, false);
  // jednotky délky, obsahu a objemu (téma 2.16): hodnota i druh veličiny
  const plati = (t: string) => { const k = zkontrolujTex(t); return k.length > 0 && k.every((x) => x.plati); };
  assert.equal(plati('2{,}5\\ \\text{km} = 2\\,500\\ \\text{m}'), true);
  assert.equal(plati('2{,}5\\ \\text{km} = 250\\ \\text{m}'), false);
  assert.equal(plati('1\\text{ m}^2 = 100\\text{ dm}^2 = 10\\,000\\text{ cm}^2'), true);
  assert.equal(plati('1\\text{ m}^2 = 100\\text{ cm}^2'), false);
  assert.equal(plati('1\\text{ m} = 1\\text{ m}^2'), false);
  assert.equal(plati('1\\text{ m}^3 = 1\\,000\\text{ l}'), true);
  assert.equal(plati('1\\text{ l} = 1\\text{ dm}^3 \\qquad 1\\text{ ml} = 1\\text{ cm}^3'), true);
  assert.equal(plati('1\\text{ ha} = 100\\text{ a} = 10\\,000\\text{ m²}'), true);
  assert.equal(plati('1\\text{ km}^2 = 100\\text{ ha}'), true);
  assert.equal(plati('2\\text{ m } 35\\text{ cm} = 2{,}35\\text{ m}'), true);
  assert.equal(plati('2\\text{ m } 5\\text{ cm} = 2{,}5\\text{ m}'), false);
  assert.equal(plati('3\\text{ cm} \\cdot 4\\text{ cm} = 12\\text{ cm}^2'), true);
  assert.equal(plati('0{,}5\\text{ km} > 480\\text{ m}'), true);
  assert.equal(plati('1\\text{ mi} = 1\\,609{,}344\\text{ m}'), true);
  assert.equal(plati('1\\text{ mi} \\doteq 1{,}6\\text{ km}'), true);
  assert.equal(plati('1\\text{ mi} \\doteq 1{,}7\\text{ km}'), false);
  assert.equal(plati('12\\text{ in} = 1\\text{ ft} = 30{,}48\\text{ cm}'), true);
  assert.equal(plati('S = 7^2 = 49\\ \\text{cm}^2'), true);
  // Pythagorova věta (téma 2.24): zaokrouhlená odmocnina s jednotkou jen vpravo
  assert.equal(plati('c = \\sqrt{29} \\doteq 5{,}4\\ \\text{cm}'), true);
  assert.equal(plati('c = \\sqrt{29} \\doteq 5{,}3\\ \\text{cm}'), false);
  assert.equal(plati('c^2 = 6^2 + 8^2 = 36 + 64 = 100'), true);
  assert.equal(plati('\\sqrt{6^2 + 8^2} = 6 + 8'), false);
  assert.equal(plati('65^2 \\neq 60^2 + 11^2'), true);
  assert.equal(plati('61^2 \\neq 60^2 + 11^2'), false);
  // čas (téma 2.17): jednotky času, složené údaje, denní doba \text{7.45}
  assert.equal(plati('1\\ \\text{h} = 60\\ \\text{min} = 3\\,600\\ \\text{s}'), true);
  assert.equal(plati('1\\ \\text{h} = 100\\ \\text{min}'), false);
  assert.equal(plati('1\\ \\text{den} = 24\\ \\text{h} \\qquad 1\\ \\text{týden} = 7\\ \\text{dní}'), true);
  assert.equal(plati('1\\ \\text{rok} = 12\\ \\text{měsíců}'), true);
  assert.equal(plati('1\\ \\text{rok} = 12\\ \\text{dní}'), false);
  assert.equal(plati('1\\ \\text{h} = 1\\ \\text{m}'), false);
  assert.equal(plati('2\\ \\text{h}\\ 35\\ \\text{min} = 155\\ \\text{min}'), true);
  assert.equal(plati('9\\ \\text{h}\\ 80\\ \\text{min} - 7\\ \\text{h}\\ 45\\ \\text{min} = 2\\ \\text{h}\\ 35\\ \\text{min}'), true);
  assert.equal(plati('\\frac{3}{4}\\ \\text{h} = 45\\ \\text{min}'), true);
  assert.equal(plati('\\text{10.20} - \\text{7.45} = 2\\ \\text{h}\\ 35\\ \\text{min}'), true);
  assert.equal(plati('\\text{7.45} + 2\\ \\text{h}\\ 35\\ \\text{min} = \\text{10.25}'), false);
  assert.equal(plati('155 : 60 = 2\\ (\\text{zb.}\\ 35)'), true);
  assert.equal(plati('155 : 60 = 2\\ (\\text{zb.}\\ 25)'), false);
  // poměr (téma 2.45): dvojčlenný jako podíl, postupný po složkách, podíl veličin bez jednotek
  assert.equal(plati('24 : 36 = (24 : 12) : (36 : 12) = 2 : 3'), true);
  assert.equal(plati('24 : 36 = 3 : 2'), false);
  assert.equal(plati('12 : 18 : 30 = (12 : 6) : (18 : 6) : (30 : 6) = 2 : 3 : 5'), true);
  assert.equal(plati('12 : 18 : 30 = 2 : 3 : 6'), false);
  assert.equal(plati('4 : 6 : 10 = 2 : 3'), false);
  assert.equal(plati('6 : 3 : 1 \\neq 6 : 3 : 2'), true);
  assert.equal(plati('\\frac{3}{4} : \\frac{5}{6} = 9 : 10'), true);
  assert.equal(plati('0{,}6 : 2 = (0{,}6 \\cdot 10) : (2 \\cdot 10) = 6 : 20'), true);
  assert.equal(plati('2\\ \\text{m} : 40\\ \\text{cm} = 5 : 1'), true);
  assert.equal(plati('2\\ \\text{m} : 40\\ \\text{cm} = 1 : 20'), false);
  assert.equal(plati('6\\ \\text{cm} : 3\\ \\text{km} = 1 : 50\\,000'), true);
  assert.equal(plati('1\\ \\text{cm} : 500\\ \\text{m} = 1 : 5\\,000'), false);
  assert.equal(plati('2\\ \\text{m} : 40\\ \\text{cm} : 1\\ \\text{m} = 10 : 2 : 5'), true);
  assert.equal(plati('4\\ \\text{cm} \\cdot 50\\,000 = 200\\,000\\ \\text{cm} = 2\\ \\text{km}'), true);
  assert.equal(plati('48 : 4 : 2 = 6'), true);
  assert.equal(plati('2 \\cdot 3 = 6\\ \\text{cm}^2'), true);
  // procenta a promile (téma 2.47): procento je setina, promile tisícina
  assert.equal(plati('25\\,\\% = \\frac{25}{100} = \\frac{1}{4} = 0{,}25'), true);
  assert.equal(plati('25\\,\\% = 25'), false);
  assert.equal(plati('20\\,\\% \\text{ z } 350 = 70'), true);
  assert.equal(plati('20\\,\\% \\text{ z } 350 = 7'), false);
  assert.equal(plati('100\\,\\% - 12\\,\\% = 88\\,\\%'), true);
  assert.equal(plati('\\frac{34}{40} = 0{,}85 = 85\\,\\%'), true);
  assert.equal(plati('\\frac{34}{40} \\cdot 100 = 85\\,\\%'), false);
  assert.equal(plati('1\\,\\% = 10\\,\\text{‰}'), true);
  assert.equal(plati('3\\,\\text{‰} = 0{,}3\\,\\%'), true);
  assert.equal(plati('3\\,‰ = 3\\,\\%'), false);
  assert.equal(plati('20\\,\\% \\text{ z } 70\\ \\text{cm} = 14\\ \\text{cm}'), true);
  assert.equal(plati('1{,}2 \\cdot 4\\,400 = 5\\,280'), true);
  // grafy a diagramy (téma 2.40): úhly ve stupních, zaokrouhlená procenta
  assert.equal(plati('\\frac{4}{20} \\cdot 360^\\circ = 72^\\circ'), true);
  assert.equal(plati('\\frac{4}{20} \\cdot 360^\\circ = 70^\\circ'), false);
  assert.equal(plati('25 \\cdot 3{,}6^\\circ = 90^\\circ'), true);
  assert.equal(plati('\\frac{1}{6} \\doteq 16{,}7\\,\\%'), true);
  assert.equal(plati('\\frac{1}{6} \\doteq 16{,}6\\,\\%'), false);
  assert.equal(plati('\\frac{1}{7} \\cdot 360^\\circ \\doteq 51{,}4^\\circ'), true);
  // goniometrické funkce (téma 2.39): úhel ve stupních
  assert.equal(plati('\\sin 30^\\circ = \\frac{1}{2} = 0{,}5'), true);
  assert.equal(plati('\\cos 30^\\circ = \\frac{\\sqrt{3}}{2} \\doteq 0{,}866'), true);
  assert.equal(plati('\\tg 45^\\circ = 1'), true);
  assert.equal(plati('\\tg 60^\\circ = \\sqrt{3}'), true);
  assert.equal(plati('\\tg 60^\\circ = \\sqrt{2}'), false);
  assert.equal(plati('8 \\cdot \\sin 35^\\circ \\doteq 4{,}6\\ \\text{cm}'), true);
  assert.equal(plati('8 \\cdot \\cos 35^\\circ \\doteq 4{,}6\\ \\text{cm}'), false);
  assert.equal(plati('\\frac{12}{\\tg 40^\\circ} \\doteq 14{,}3'), true);
  assert.equal(plati("\\sin 36^\\circ\\,52' \\doteq 0{,}6"), true);
  assert.equal(plati('\\sin 60^\\circ = 2 \\cdot \\sin 30^\\circ'), false);
  assert.equal(plati('\\sin^2 25^\\circ + \\cos^2 25^\\circ = 1'), true);
  assert.equal(plati('\\sin 25^\\circ = \\cos 65^\\circ'), true);
  assert.equal(plati('\\sin 20^\\circ < \\sin 40^\\circ'), true);
  assert.equal(zkontrolujTex('\\sin \\alpha = \\frac{3}{5} = 0{,}6').every((k) => k.plati), true);
});

/** Témata, kde rovnost výrazů s proměnnými znamená úpravu (ověřuje se i ona), ne rovnici nebo vzorec. */
const S_PROMENNYMI = new Set(['mnohocleny.mdx', 'vytykani-a-vzorce.mdx', 'lomene-vyrazy.mdx']);
/** Rovnice s neznámou v těchto tématech: neplatí pro každé číslo, a tak se jako úprava neověřují (jejich řešení ověřují testy knihovny). */
const ROVNICE: Record<string, Set<string>> = {
  'lomene-vyrazy.mdx': new Set([
    '\\frac{4800}{x} = 150',
    '\\frac{x}{x - 1} = \\frac{5}{x - 1} + 2',
    'x = 5 + 2(x - 1)',
    '\\frac{x^2 - 6x + 9}{x - 3} = 0',
  ]),
};

for (const soubor of readdirSync(ADRESAR).filter((f) => f.endsWith('.mdx'))) {
  test(`výklad ${soubor}: všechny výpočty platí`, () => {
    const mdx = readFileSync(join(ADRESAR, soubor), 'utf8');
    let overeno = 0;
    for (const m of najdiMatematiku(mdx)) {
      const kontroly = zkontrolujTex(m.latex, { promenne: S_PROMENNYMI.has(soubor) && !ROVNICE[soubor]?.has(m.latex.trim()) });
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
