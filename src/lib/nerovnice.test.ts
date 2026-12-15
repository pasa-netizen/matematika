import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  celaVMnozine,
  jeReseniPostup,
  mnozinaZ,
  nahledNer,
  obsahuje,
  obrat,
  prectiMnozinu,
  prectiNerovnici,
  resNer,
  resNerovnici,
  rovnaM,
  seznamCelych,
  texInterval,
  texVyctem,
  zapisPostup,
  zkontrolujNer,
  type Mnozina,
  type ReseniNer,
  type ZnakN,
} from './nerovnice.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { opacnyMn, soucetMn } from './mnohocleny.ts';
import { zl, type Zlomek } from './zlomky.ts';
import { ChybaV } from './vyrazy.ts';

const M = (s: string): Mnozina => {
  const r = prectiMnozinu(s);
  assert.ok(r && !('chyba' in r), s);
  return r.m;
};
const reseni = (z: string) => resNerovnici(z, { zkouska: true });
const interval = (z: string) => texInterval(reseni(z).mnozina);

/** Každá nerovnice postupu má stejnou množinu řešení jako výsledek (úpravy byly ekvivalentní). */
function overRetez(r: ReseniNer) {
  const x = r.x;
  for (const [L, P, z] of r.retez) {
    const d = soucetMn(L, opacnyMn(P));
    assert.ok(!d.some((c) => (c.e[x] ?? 0) > 1), `${r.zadaniTex}: zbyla mocnina`);
    const a = d.find((c) => c.e[x] === 1)?.k ?? zl(0);
    const b = d.find((c) => !Object.keys(c.e).length)?.k ?? zl(0);
    // a·x + b z 0
    let m: Mnozina;
    if (a.c === 0) {
      const ok = z === '<' ? b.c < 0 : z === '>' ? b.c > 0 : z === '<=' ? b.c <= 0 : b.c >= 0;
      m = ok ? { typ: 'vse' } : { typ: 'prazdna' };
    } else {
      const h: Zlomek = zl(-b.c * a.j, b.j * a.c);
      m = mnozinaZ(a.c < 0 ? obrat(z) : z, h.j < 0 ? zl(-h.c, -h.j) : h);
    }
    assert.ok(rovnaM(m, r.mnozina), `${r.zadaniTex}: krok ${JSON.stringify([L, P, z])} má jiné řešení`);
  }
  for (const k of r.kroky) {
    for (const t of [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((s) => s.slice(1, -1))]) {
      for (const kon of zkontrolujTex(t)) assert.ok(kon.plati, `${r.zadaniTex}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
    }
  }
  for (const kon of zkontrolujTex(r.zaverTex)) assert.ok(kon.plati, `${r.zadaniTex}: závěr ${r.zaverTex}`);
}

test('nerovnice: příklady ze zdrojů', () => {
  // 1. ZŠ Ostrava-Slovanka (Vřesina), 9. ročník: 3x − 2 < x + 4 → x < 3
  let r = reseni('3x - 2 < x + 4');
  assert.equal(r.zaverTex, 'x < 3,\\quad x \\in (-\\infty;\\ 3)');
  assert.equal(resNerovnici('3x - 2 < x + 4', { obor: 'N' }).zaverTex, 'x \\in \\{1;\\ 2\\}');
  assert.equal(resNerovnici('3x - 2 <= x + 4', { obor: 'N' }).zaverTex, 'x \\in \\{1;\\ 2;\\ 3\\}');
  assert.equal(interval('3x - 2 <= x + 4'), '(-\\infty;\\ 3\\rangle');
  assert.equal(resNerovnici('3x - 2 <= x + 4', { obor: 'Z' }).zaverTex, 'x \\in \\{\\ldots;\\ 1;\\ 2;\\ 3\\}');
  // 1,5x + 1 ≤ x/3 → x ≤ −6/7, v N žádné číslo, v Z −1, −2, …
  r = reseni('1,5x + 1 <= x/3');
  assert.deepEqual(r.mnozina, { typ: 'interval', od: null, odV: false, do: { c: -6, j: 7 }, doV: true });
  assert.equal(resNerovnici('1,5x + 1 <= x/3', { obor: 'N' }).zaverTex, 'x \\in \\emptyset');
  assert.equal(resNerovnici('1,5x + 1 <= x/3', { obor: 'Z' }).zaverTex, 'x \\in \\{\\ldots;\\ -3;\\ -2;\\ -1\\}');
  // VŠCHT, Základní nerovnice: úvodní příklady
  assert.equal(interval('x < 0'), '(-\\infty;\\ 0)');
  assert.equal(interval('3x >= 0'), '\\langle 0;\\ \\infty)');
  assert.equal(interval('-2x <= 0'), '\\langle 0;\\ \\infty)');
  assert.equal(interval('-1,5x >= -3'), '(-\\infty;\\ 2\\rangle');
  assert.equal(interval('2x/7 <= 2'), '(-\\infty;\\ 7\\rangle');
  assert.equal(interval('5x + 3 > 2x - 4'), '(-\\frac{7}{3};\\ \\infty)');
  assert.equal(interval('-4x - 10 <= 3x + 9'), '\\langle -\\frac{19}{7};\\ \\infty)');
  // VŠCHT, lineární nerovnice
  assert.equal(reseni('3(2x - 8) >= 2(3x - 7)').druh, 'zadne');
  assert.equal(reseni('3(2x + 8) >= 2(3x - 7)').druh, 'vse');
  assert.equal(interval('-5(5x + 13) > -6(-2x - 5)'), '(-\\infty;\\ -\\frac{95}{37})');
  assert.equal(resNerovnici('(3x - 2)/4 + x/2 < 1', { obor: 'N' }).zaverTex, 'x \\in \\{1\\}');
  // Wikipedie: −2x > −1 → 2x < 1
  assert.equal(interval('-2x > -1'), '(-\\infty;\\ \\frac{1}{2})');
  // pracovní list ZŠ Skýcov: −x > 3 → x < −3, −2x < 8 → x > −4, 3 − 2x > 7 → x < −2
  assert.equal(interval('-x > 3'), '(-\\infty;\\ -3)');
  assert.equal(interval('-2x < 8'), '(-4;\\ \\infty)');
  assert.equal(interval('3 - 2x > 7'), '(-\\infty;\\ -2)');
  assert.equal(interval('2(x + 3) > 10'), '(2;\\ \\infty)');
  assert.equal(interval('6 - 2(x - 1) > 4'), '(-\\infty;\\ 2)');
  assert.equal(interval('(x - 3)/2 - (x + 1)/4 > 1'), '(11;\\ \\infty)');
  // slovní úlohy: taxi 3 + 0,5x ≤ 13 → x ≤ 20; průměr (75 + 85 + x)/3 ≥ 80 → x ≥ 80; 10 + 5x ≤ 60 → x ≤ 10
  assert.equal(interval('3 + 0,5x <= 13'), '(-\\infty;\\ 20\\rangle');
  assert.equal(interval('(75 + 85 + x)/3 >= 80'), '\\langle 80;\\ \\infty)');
  assert.equal(interval('10 + 5x <= 60'), '(-\\infty;\\ 10\\rangle');
  // slovní úlohy na stránce tématu
  assert.equal(interval('25x + 50 <= 300'), '(-\\infty;\\ 10\\rangle');
  assert.equal(interval('25x + 80 <= 630'), '(-\\infty;\\ 22\\rangle');
  assert.equal(interval('2x + 150 < 5x'), '(50;\\ \\infty)');
  assert.equal(interval('2(x + 5) > 30'), '(10;\\ \\infty)');
  assert.equal(interval('150x + 400 >= 2000'), '\\langle \\frac{32}{3};\\ \\infty)');
});

test('nerovnice: postupy jsou ekvivalentní a všechny výpočty platí', () => {
  const zadani = [
    '3x - 2 < x + 4',
    '1,5x + 1 <= x/3',
    '-2x <= 0',
    '5 < 2x + 1',
    '7 >= 3 - 2x',
    '3(2x - 8) >= 2(3x - 7)',
    '3(2x + 8) >= 2(3x - 7)',
    '2(x + 1) - 2x < 3',
    '2(x + 1) - 2x > 3',
    '-5(5x + 13) > -6(-2x - 5)',
    '(3x - 2)/4 + x/2 < 1',
    '(x + 2)^2 > x^2 + 8',
    '(x - 3)^2 <= (x + 1)^2',
    '0,2x - 1,5 >= 0,5x',
    'x - (3 - 2x) < 5x + 1',
    '-x > 3',
    'x > 3',
    '4 - x/3 >= 2',
    // řešené příklady a slovní úlohy ze stránky tématu
    '9 > 2x + 3',
    '6 - 2(x - 1) > 4',
    '5 - 3x >= 11',
    '25x + 50 <= 300',
    '(75 + 85 + x)/3 >= 80',
    '25x + 80 <= 630',
    '2x + 150 < 5x',
    '2(x + 5) > 30',
    '150x + 400 >= 2000',
  ];
  for (const z of zadani) for (const obor of ['R', 'N', 'Z'] as const) overRetez(resNerovnici(z, { obor, zkouska: true }));
});

test('nerovnice: obrácení znaku', () => {
  // dělení záporným číslem obrací znak
  const r = reseni('5 - 3x >= 11');
  assert.ok(r.kroky.some((k) => /záporným číslem/.test(k.popis) && /obrátí/.test(k.popis)));
  assert.equal(interval('5 - 3x >= 11'), '(-\\infty;\\ -2\\rangle');
  // dělení kladným znak nemění
  assert.ok(!reseni('3x - 4 >= 8').kroky.some((k) => /obrátí/.test(k.popis)));
  // výměna stran otočí znak
  const v = reseni('9 > 2x + 3');
  assert.ok(/Vyměň strany/.test(v.kroky[0].popis));
  assert.equal(texInterval(v.mnozina), '(-\\infty;\\ 3)');
});

test('nerovnice: čtení zadání a chyby', () => {
  assert.equal(prectiNerovnici('2x + 1 =< 5').znak, '<=');
  assert.equal(prectiNerovnici('2x + 1 ≥ 5').znak, '>=');
  assert.equal(prectiNerovnici('2y - 1 > 5').x, 'y');
  assert.throws(() => prectiNerovnici('2x + 1 = 5'), ChybaV);
  assert.throws(() => prectiNerovnici('1 < x < 5'), ChybaV);
  assert.throws(() => prectiNerovnici('2x + 1 < 5y'), ChybaV);
  assert.throws(() => prectiNerovnici('x^2 < 4'), ChybaV);
  assert.throws(() => prectiNerovnici('2 < 5'), ChybaV);
});

test('nerovnice: množiny, intervaly a výčty', () => {
  const m = M('x < 3');
  assert.equal(obsahuje(m, zl(2)), true);
  assert.equal(obsahuje(m, zl(3)), false);
  assert.equal(obsahuje(M('x <= 3'), zl(3)), true);
  assert.ok(rovnaM(M('x < 3'), M('3 > x')));
  assert.ok(rovnaM(M('x < 3'), M('(-inf; 3)')));
  assert.ok(rovnaM(M('x >= 2,5'), M('<2,5; ∞)')));
  assert.ok(rovnaM(M('x >= 5/2'), M('⟨2,5; ∞)')));
  assert.ok(rovnaM(M('x ∈ (−∞; 3⟩'), M('x <= 3')));
  assert.ok(rovnaM(M('-2 < x <= 3'), M('(-2; 3>')));
  assert.ok(rovnaM(M('3 >= x > -2'), M('(-2; 3>')));
  assert.equal(M('R').typ, 'vse');
  assert.equal(M('nemá řešení').typ, 'prazdna');
  assert.equal(M('∅').typ, 'prazdna');
  assert.equal(texVyctem(M('x < 3'), 'N'), '\\{1;\\ 2\\}');
  assert.equal(texVyctem(M('x > 2,5'), 'N'), '\\{3;\\ 4;\\ 5;\\ \\ldots\\}');
  assert.equal(texVyctem(M('x <= -1/2'), 'Z'), '\\{\\ldots;\\ -3;\\ -2;\\ -1\\}');
  assert.equal(texVyctem(M('x < 1'), 'N'), '\\emptyset');
  assert.deepEqual(seznamCelych(M('-2 < x <= 3'), 'Z'), [-1, 0, 1, 2, 3]);
  assert.deepEqual(celaVMnozine(M('x >= 0'), 'N'), { od: 1, do: null });
  // chybné zápisy
  for (const [s, re] of [
    ['<-∞; 3)', /kulatá závorka/],
    ['(2; ∞>', /kulatá závorka/],
    ['(5; 2)', /menší číslo vlevo/],
    ['(2, 5)', /středníkem/],
    ['x = 3', /rovnost/],
    ['(∞; 3)', /mínus nekonečno/],
  ] as const) {
    const r = prectiMnozinu(s);
    assert.ok(r && 'chyba' in r && re.test(r.chyba), `${s}: ${JSON.stringify(r)}`);
  }
  assert.equal(nahledNer('x <= 3'), 'x \\leq 3');
  assert.equal(nahledNer('<2; inf)'), 'x \\in \\langle 2;\\ \\infty)');
});

test('nerovnice: kontrola odpovědi a rady', () => {
  const o = { mnozina: mnozinaZ('<', zl(3)), x: 'x', forma: 'libovolna' as const, nerovnice: '3x - 2 < x + 4' };
  for (const s of ['x < 3', '3 > x', '(-∞; 3)', '(-inf;3)', 'x∈(−∞; 3)']) assert.equal(zkontrolujNer(o, s).stav, 'spravne', s);
  assert.match(zkontrolujNer(o, 'x > 3').zprava, /opačnou stranu/);
  assert.match(zkontrolujNer(o, 'x <= 3').zprava, /nepatří/);
  assert.match(zkontrolujNer(o, 'x < 4').zprava, /řeší i číslo \$3\$/);
  assert.match(zkontrolujNer(o, 'x < 2').zprava, /chybí/);
  assert.equal(zkontrolujNer(o, 'blabla').stav, 'neplatne');
  // forma: interval
  const oi = { ...o, forma: 'interval' as const };
  assert.equal(zkontrolujNer(oi, 'x < 3').stav, 'zkratit');
  assert.equal(zkontrolujNer(oi, '(-inf; 3)').stav, 'spravne');
  assert.equal(zkontrolujNer({ ...oi, mnozina: mnozinaZ('>=', zl(2)) }, '[2; inf)').stav, 'zkratit');
  // na ose
  const oo = { ...o, forma: 'osa' as const };
  assert.match(zkontrolujNer(oo, '(3; ∞)').zprava, /druhou stranu/);
  assert.match(zkontrolujNer({ ...oo, mnozina: mnozinaZ('<=', zl(3)) }, '(-∞; 3)').zprava, /plné/);
  // ℝ a ∅
  assert.equal(zkontrolujNer({ mnozina: { typ: 'vse' }, x: 'x', forma: 'libovolna' }, 'každé číslo').stav, 'spravne');
  assert.equal(zkontrolujNer({ mnozina: { typ: 'prazdna' }, x: 'x', forma: 'libovolna' }, 'nemá řešení').stav, 'spravne');
});

test('nerovnice: je číslo řešením, zápis řešení', () => {
  assert.equal(jeReseniPostup('2x - 1 < 5', '2').plati, true);
  assert.equal(jeReseniPostup('2x - 1 < 5', '3').plati, false);
  assert.equal(jeReseniPostup('2x - 1 <= 5', '3').plati, true);
  assert.equal(jeReseniPostup('-3x + 2 > 8', '-3').plati, true);
  const z = zapisPostup('x >= -2');
  assert.equal(z.zaverTex, 'x \\in \\langle -2;\\ \\infty)');
  assert.equal(zapisPostup('-1 < x <= 4').zaverTex, 'x \\in (-1;\\ 4\\rangle');
  const p = resNer({ typ: 'nerovnice', zapis: '3x - 2 < x + 4', obor: 'N' });
  assert.deepEqual(p.titulek, ['', '3x - 2 < x + 4', ' v oboru přirozených čísel']);
  for (const zn of ['<', '>', '<=', '>='] as ZnakN[]) assert.equal(obrat(obrat(zn)), zn);
});
