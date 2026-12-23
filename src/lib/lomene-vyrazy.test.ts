import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jeNemaReseni, mnFak, nahledL, podminky, prectiLom, resL, resLomRovnici, rozlozFak, rozsirLom, smyslLom, texFak, texPodminky, upravLom, zkontrolujKorenL, zkontrolujLom } from './lomene-vyrazy.ts';
import { mn, rovnaMn, texMn } from './mnohocleny.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Nezávislý výpočet hodnoty výrazu v JavaScriptu. */
function js(zapis: string, h: Record<string, number>): number {
  const s = zapis
    .replace(/:/g, '/')
    .replace(/(\d|[a-z]|\))\s*(?=[a-z(])/g, '$1*')
    .replace(/\^/g, '**')
    .replace(/[a-z]/g, (v) => `(${h[v]})`);
  return Function(`"use strict"; return (${s});`)() as number;
}
const BODY = [{ a: 2.3, b: 0.7 }, { a: -1.7, b: 3.1 }, { a: 5.9, b: -2.2 }, { a: 0.37, b: 1.9 }];
/** Zadání a výsledek se rovnají v několika bodech (násobení v „3x/(x+1)“ píše zadání jednoznačně). */
function stejne(a: string, b: string, pr: string[]) {
  for (const t of BODY) {
    const h: Record<string, number> = {};
    pr.forEach((p, i) => (h[p] = i ? t.b : t.a));
    const x = js(a, h);
    const y = js(b, h);
    assert.ok(Math.abs(x - y) < 1e-6 * Math.max(1, Math.abs(x)), `${a} ≠ ${b} pro ${JSON.stringify(h)}: ${x}, ${y}`);
  }
}
const pr = (s: string) => [...new Set(s.match(/[a-z]/g) ?? [])].sort();
/** Každá rovnost v postupu musí platit (nezávisle na knihovně lomených výrazů). */
function krokyPlati(kroky: { popis: string; latex?: string }[], kde: string) {
  for (const k of kroky) {
    if (!k.latex || k.latex.includes('aligned') || k.latex.includes('\\neq')) continue;
    for (const c of zkontrolujTex(k.latex, { promenne: true })) assert.ok(c.plati, `${kde}: ${c.vlevo} ${c.vztah} ${c.vpravo}`);
    assert.ok(!/NaN|undefined|\+ -|- -|\^\{1\}/.test(k.latex + k.popis), `${kde}: ${k.latex}`);
  }
}

// [zadání, výsledek, podmínky]
const ZDROJE: [string, string, string][] = [
  // ZŠ Turany
  ['(r^2-4)/(2r+4)', '(r-2)/2', 'r \\neq -2'],
  ['(3a^2+30a+75)/(2a^2-50)', '(3(a+5))/(2(a-5))', 'a \\neq -5,\\ a \\neq 5'],
  ['((k+1)^2)/(k^2+k)', '(k+1)/k', 'k \\neq -1,\\ k \\neq 0'],
  ['r/(r+2) - 3/r', '(r^2-3r-6)/(r(r+2))', 'r \\neq -2,\\ r \\neq 0'],
  ['x/(x-5) + 2/x', '(x^2+2x-10)/(x(x-5))', 'x \\neq 0,\\ x \\neq 5'],
  ['5/(x-3) - (2x+6)/(x^2-9)', '3/(x-3)', 'x \\neq -3,\\ x \\neq 3'],
  // Učím sa doma
  ['(3u^2+12u+12)/(6u^2-24)', '(u+2)/(2(u-2))', 'u \\neq -2,\\ u \\neq 2'],
  ['(4x^2-4xy)/(x^2-y^2)', '(4x)/(x+y)', 'x \\neq -y,\\ x \\neq y'],
  ['(m^2-4)/(m^2-4m+4)', '(m+2)/(m-2)', 'm \\neq 2'],
  ['(8-2x^2)/(9x-3(8-x))', '-(x+2)/6', 'x \\neq 2'],
  ['(x^2-6x+9)/(3x^2-27)', '(x-3)/(3(x+3))', 'x \\neq -3,\\ x \\neq 3'],
  ['(4a^2-20ab+25b^2)/(6a^2-15ab)', '(2a-5b)/(3a)', 'a \\neq 0,\\ a \\neq \\frac{5}{2}b'],
  ['((x-5)(x+7)-2(x-5))/(x^2-10x+25)', '(x+5)/(x-5)', 'x \\neq 5'],
  ['((9-6a+a^2)(6a+18))/(3a^3-27a)', '(2(a-3))/a', 'a \\neq -3,\\ a \\neq 0,\\ a \\neq 3'],
  ['(2x^3+2x^2y)*(6x+3)/(3x^2+3xy)', '2x(2x+1)', 'x \\neq 0,\\ x \\neq -y'],
  ['(a^2-16)*(a^3-4a^2)/(a^2-8a+16)', 'a^2(a+4)', 'a \\neq 4'],
  // Stejskal
  ['(15xy)/(6x^2y^2)', '5/(2xy)', 'x \\neq 0,\\ y \\neq 0'],
  ['(3v)/(2v^2+v)', '3/(2v+1)', 'v \\neq -\\frac{1}{2},\\ v \\neq 0'],
  ['(2u-1)/(4u^2-4u+1)', '1/(2u-1)', 'u \\neq \\frac{1}{2}'],
  ['(x-2)/(5x-10)', '1/5', 'x \\neq 2'],
  ['(a+b)/(a^2+2ab+b^2)', '1/(a+b)', 'a \\neq -b'],
  ['(t^3)/6*15/t', '(5t^2)/2', 't \\neq 0'],
  ['m/(m-1)*((m-1)^2)/(m^2)', '(m-1)/m', 'm \\neq 0,\\ m \\neq 1'],
  ['(3x-2)/(x-1)+(1-2x)/(x-1)', '1', 'x \\neq 1'],
  ['(r+1)/r - 1', '1/r', 'r \\neq 0'],
  ['(2/(v^2)):(4/v)', '1/(2v)', 'v \\neq 0'],
  ['((3x)/(x+y)):(21/((x+y)^2))', '(x(x+y))/7', 'x \\neq -y'],
  ['((m-5)/(m-2)):((2m-10)/(2m^2-8m+8))', 'm-2', 'm \\neq 2,\\ m \\neq 5'],
];

test('úpravy: příklady ze zdrojů, podmínky a platné kroky', () => {
  for (const [z, v, p] of ZDROJE) {
    const r = upravLom(z, { zkouska: true });
    assert.equal(texPodminky(r.podminky), p, z);
    stejne(z, r.vysText, pr(z));
    stejne(r.vysText, v, pr(z));
    assert.equal(zkontrolujLom(v, r.vysText).stav, 'spravne', `${z}: ${r.vysText}`);
    krokyPlati(r.kroky, z);
  }
});

test('úpravy: smíšené a složené výrazy', () => {
  for (const z of ['(1+1/x)/(1-1/(x^2))', '3/(3-x)+x/(x-3)', '(1/x+1/2)*((2x)/(x+2))', 'x+1/(x-1)', '(7a)/(2a+4)-(3a)/(a+2)+(a-1)/(a^2-4)', '(2/x)^2', 'x/2+x/3', '(3-x)/(x-3)', '((x-1)/(1-x^2)):(1/((x+1)^2))', '(x+1)/(x-1)-(x-1)/(x+1)', '2/x-(1-x)/(x^2)', '1-(x-3)/(x+3)', '-(x-2)/(4-x^2)', '((x+2)/(x-1)):2', '3:(x/(x+1))', '(2x+4)/6', '(2s)/(s/20+s/30)', '(x/2+1)/(x+2)', '(x/2+x/3)*(6/x)']) {
    const r = upravLom(z, { zkouska: true });
    stejne(z, r.vysText, pr(z));
    krokyPlati(r.kroky, z);
    assert.equal(zkontrolujLom(r.vysText, r.vysText).stav, 'spravne', z);
  }
  assert.equal(upravLom('7a/(2a+4)').zadaniTex, '\\frac{7a}{2a + 4}');
  assert.equal(upravLom('2(x+1)/(x-3)').zadaniTex, '\\frac{2(x + 1)}{x - 3}');
});

test('rozklad na činitele: součin se rovná mnohočlenu, i u náhodných', () => {
  for (const s of ['x^2+3x-4', '6x^2-5x+1', 'x^4-16', '12x^3-12x', 'ax+ay+3x+3y', '-x^2+9', 'x^3-1', '7', 'x']) {
    const { F } = rozlozFak(mn(s));
    assert.ok(rovnaMn(mnFak(F), mn(s)), `${s}: ${texFak(F)}`);
  }
  for (let a = -4; a <= 4; a++)
    for (let b = -4; b <= 4; b++) {
      const m = mn(`(x + (${a}))(2x + (${b}))`);
      const { F } = rozlozFak(m);
      assert.ok(rovnaMn(mnFak(F), m), `${texMn(m)}: ${texFak(F)}`);
      assert.equal(F.f.reduce((s, c) => s + c.n, 0) + (F.e.x ?? 0), 2, texMn(m));
    }
});

test('kdy má výraz smysl', () => {
  const p = (s: string) => texPodminky(podminky(prectiLom(s)));
  // STARMAST
  assert.equal(p('1/(x-1)'), 'x \\neq 1');
  assert.equal(p('(x+2)/((x-1)(x+4))'), 'x \\neq -4,\\ x \\neq 1');
  assert.equal(p('(x+2y)/(xy)'), 'x \\neq 0,\\ y \\neq 0');
  // Math4U: (x² − x − 12)/(3x² + 17x − 6)
  assert.equal(p('(x^2-x-12)/(3x^2+17x-6)'), 'x \\neq -6,\\ x \\neq \\frac{1}{3}');
  // dělitel nesmí být nula, i když je sám zlomek
  assert.equal(p('1/x : ((x-1)/(x+2))'), 'x \\neq -2,\\ x \\neq 0,\\ x \\neq 1');
  assert.equal(p('1/(x^2+4)'), '');
  assert.match(smyslLom('1/(x^2+4)').zaverTex, /pro každé číslo/);
  assert.throws(() => podminky(prectiLom('1/(x^2-2)')), /střední škole/);
  assert.throws(() => upravLom('1/(x-x)'), /nemá smysl/);
});

test('rozšiřování na daného jmenovatele', () => {
  assert.equal(rozsirLom('3/(x-2)', 'x^2-4').vysTex, '3x + 6');
  assert.equal(rozsirLom('x/(x+1)', '2x^2+2x').vysTex, '2x^{2}');
  assert.equal(rozsirLom('(x-1)/(x+3)', '(x+3)^2').vysTex, 'x^{2} + 2x - 3');
  assert.throws(() => rozsirLom('3/(x-2)', 'x+2'), /násobkem/);
});

// [rovnice, kořen jako text, null = nemá řešení]
const ROVNICE: [string, string | null][] = [
  // OpenStax 8.6
  ['1/x+1/3=5/6', '2'],
  ['1/y+2/3=1/5', '-15/7'],
  ['2/3+1/5=1/x', '15/13'],
  ['5/(3u-2)=3/(2u)', '-6'],
  ['1/(x-1)=2/(3x)', '-2'],
  ['3/(5n+1)=2/(3n)', '-2'],
  ['2/(p+2)+4/(p-2)=(p-1)/(p^2-4)', '-1'],
  // Math4U
  ['2/(9x^2-9)=0', null],
  ['(x^2-6x+9)/(x-3)=0', null],
  ['(4x^2-16)/(x-2)=0', '-2'],
  // nepravý kořen
  ['x/(x-2)=2/(x-2)+3', null],
  ['4/(1-x)=2/(x-1)+3', '-1'],
  ['30/(v+3)=18/(v-3)', '12'],
];

test('rovnice: řešení ze zdrojů, zkouška nezávislým výpočtem', () => {
  for (const [z, k] of ROVNICE) {
    const r = resLomRovnici(z, { zkouska: true });
    if (k === null) {
      assert.equal(r.druh, 'zadne', z);
      assert.match(r.zaverTex, /nemá řešení/);
      continue;
    }
    const [c, j = 1] = k.split('/').map(Number);
    assert.equal(r.druh, 'jedno', z);
    assert.equal(r.koren!.c / r.koren!.j, c / j, z);
    const [l, p] = z.split('=');
    const h = { [r.x]: c / j };
    assert.ok(Math.abs(js(l, h) - js(p, h)) < 1e-9, z);
    krokyPlati(r.kroky, z);
  }
  const v = resLomRovnici('(9x+3)/(3x+1)=3');
  assert.equal(v.druh, 'vse');
  assert.match(v.zaverTex, /kromě \} -\\frac\{1\}\{3\}/);
  assert.equal(resLomRovnici('x/(x-2)=2/(x-2)+3').nepravy!.c, 2);
  assert.throws(() => resLomRovnici('1/x=x'), /Kvadratické/);
  assert.throws(() => resLomRovnici('1/x=y'), /jednu neznámou/);
  assert.throws(() => resLomRovnici('1/x'), /rovnítko/);
});

test('rovnice: náhodné, kořen ověřený v původní rovnici', () => {
  for (let a = 1; a <= 5; a++)
    for (let b = -3; b <= 3; b++)
      for (let c = 1; c <= 4; c++) {
        const z = `${a}/(x+(${b}))=${c}/(x-1)`;
        const r = resLomRovnici(z);
        if (r.druh === 'jedno') {
          const x = r.koren!.c / r.koren!.j;
          assert.ok(Math.abs(a / (x + b) - c / (x - 1)) < 1e-9, z);
        } else if (r.druh === 'zadne') {
          // žádné x to nesplní: a(x − 1) = c(x + b) má kořen jen ve vyloučeném bodě, nebo žádný
          if (a !== c) assert.ok([-b, 1].includes((a + c * b) / (a - c)), z);
          else assert.notEqual(-a, c * b, z);
        } else assert.ok(a === c && b === -1, z);
      }
});

test('kontrola lomeného výrazu', () => {
  const k = (s: string, v: string) => zkontrolujLom(s, v).stav;
  assert.equal(k('(x+3)/(x-2)', '(x+3)/(x-2)'), 'spravne');
  assert.equal(k('(x+3)/(x-2)', '(3 + x)/(x - 2)'), 'spravne');
  assert.equal(k('(x+3)/(x-2)', '-(x+3)/(2-x)'), 'spravne');
  assert.equal(k('(x+3)/(x-2)', '(2x+6)/(2x-4)'), 'zkratit');
  assert.equal(k('(x+3)/(x-2)', '1 + 5/(x-2)'), 'zkratit');
  assert.equal(k('(x+3)/(x-2)', '(x-2)/(x+3)'), 'spatne');
  assert.match(zkontrolujLom('(x+3)/(x-2)', '(x-2)/(x+3)').zprava, /obráceně/);
  assert.match(zkontrolujLom('(x+3)/(x-2)', '(x+3)/(2-x)').zprava, /opačný/);
  assert.equal(k('(x+3)/(x-2)', 'x+3/x-2'), 'spatne');
  assert.equal(k('(x+3)/(x-2)', '(x+3'), 'neplatne');
  assert.equal(k('3(x+1)/(2x)', '(3x+3)/(2x)'), 'spravne');
  assert.equal(k('2/3', '4/6'), 'zkratit');
  assert.equal(k('0', '0'), 'spravne');
  assert.equal(zkontrolujLom('(x+3)/(x-2)', 'x/2', [{ vyraz: 'x/2', zprava: 'rada' }]).zprava, 'rada');
});

test('kontrola řešení rovnice', () => {
  const R = 'x/(x-2)=2/(x-2)+3';
  assert.equal(zkontrolujKorenL(R, null, 'nemá řešení').stav, 'spravne');
  assert.equal(zkontrolujKorenL(R, null, 'nema reseni').stav, 'spravne');
  assert.match(zkontrolujKorenL(R, null, 'x = 2').zprava, /podmínky zakazují/);
  const Q = '3/(x-1)=2/x';
  assert.equal(zkontrolujKorenL(Q, { c: -2, j: 1 }, 'x = -2').stav, 'spravne');
  assert.equal(zkontrolujKorenL(Q, { c: -2, j: 1 }, '−2').stav, 'spravne');
  assert.equal(zkontrolujKorenL(Q, { c: -2, j: 1 }, 'nemá řešení').stav, 'spatne');
  assert.equal(zkontrolujKorenL(Q, { c: -2, j: 1 }, '5').stav, 'spatne');
  assert.equal(zkontrolujKorenL(Q, { c: -2, j: 1 }, 'y = -2').stav, 'neplatne');
  assert.equal(zkontrolujKorenL('1/x=2', { c: 1, j: 2 }, '2/4').stav, 'zkratit');
  assert.ok(jeNemaReseni('∅') && jeNemaReseni('Rovnice nemá řešení.') && !jeNemaReseni('5'));
});

test('náhled a řešený příklad', () => {
  assert.equal(nahledL('3x/(x+1)'), '\\frac{3x}{x + 1}');
  assert.equal(nahledL('6/x = 2'), '\\frac{6}{x} = 2');
  assert.equal(nahledL('(x+'), null);
  assert.equal(resL({ typ: 'rovnice', zapis: '6/x = 2' }).r.zaverTex, 'x = 3');
  assert.equal(resL({ typ: 'rozsir', zapis: '3/(x-2)', jmenovatel: 'x^2-4' }).titulek[1], '\\frac{3}{x - 2} = \\frac{?}{x^{2} - 4}');
});
