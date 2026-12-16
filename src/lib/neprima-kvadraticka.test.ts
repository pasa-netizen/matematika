import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  druhPredpisuPostup,
  grafKPredpisuPostup,
  grafPostup,
  hodnota,
  hodnotaPostup,
  hodnotaXPostup,
  MOZNOSTI_DRUHU,
  naGrafuPostup,
  nk,
  predpisKGrafuPostup,
  predpisKTabulcePostup,
  prectiNK,
  pruseciky,
  resNK,
  rozpoznej,
  tabulkaDruhPostup,
  tabulkaPostup,
  texZakladNK,
  vlastnostiPostup,
  xsGrafu,
  zBoduPostup,
  zkontrolujPredpisNK,
  type ReseniNK,
  type ZadaniNK,
} from './neprima-kvadraticka.ts';
import { prectiFunkci } from './funkce.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zl } from './zlomky.ts';

const q = (c: number, j = 1) => zl(c, j);
const n = (x: { c: number; j: number } | null) => (x ? x.c / x.j : null);

function overPostup(r: ReseniNK, co: string): void {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
}

test('rozpoznání druhu funkce z předpisu (LF UK HK, MFF UK, Wikipedie)', () => {
  const d = (s: string) => rozpoznej(prectiFunkci(s)).druh;
  assert.equal(d('y = 12/x'), 'neprima');
  assert.equal(d('y = -4/x'), 'neprima');
  assert.equal(d('y = 3 : x'), 'neprima');
  assert.equal(d('y = 6/(2x)'), 'neprima');
  assert.equal(rozpoznej(prectiFunkci('y = 6/(2x)')).k!.c, 3);
  assert.equal(d('y = 2x^2'), 'kvadraticka');
  assert.equal(d('y = 3x^2 - 10'), 'kvadraticka'); // Wikipedie: ryze kvadratická
  assert.equal(d('y = 6x^2 + 3'), 'kvadraticka'); // Math4Teacher
  assert.equal(d('y = x^2 + 4x + 7'), 'kvadratickaObecna');
  assert.equal(d('y = 2x - 1'), 'linearni');
  assert.equal(d('y = 30x'), 'prima');
  assert.equal(d('y = 5'), 'konstantni');
  assert.equal(d('y = 12/x + 1'), 'jina');
  assert.equal(d('y = 1/x^2'), 'jina');
  assert.equal(d('y = x^3'), 'jina');
  assert.equal(d('y = x(x - 2) + 2x'), 'kvadraticka');
  assert.throws(() => prectiNK('y = 2x + 1'), /lineární funkce/);
});

test('nepřímá úměrnost: test VŠB Matematika s radostí', () => {
  // 1. y = −4/x a body A[1; −4], B[−2; 2], C[4; 1], D[2; 2]: na grafu leží dva
  const f = prectiNK('y = -4/x');
  const lezi = [[1, -4], [-2, 2], [4, 1], [2, 2]].map(([x, y]) => naGrafuPostup(f, q(x), q(y)).lezi);
  assert.deepEqual(lezi, [true, true, false, false]);
  // 2. y = k/x bodem [−1; −3] → k = 3
  const r2 = zBoduPostup('neprima', [q(-1), q(-3)]);
  assert.equal(n(r2.f.a), 3);
  assert.equal(r2.zaverTex, 'y = \\frac{3}{x}');
  // 3. 6/x = 2 → x = 3
  assert.deepEqual(hodnotaXPostup(prectiNK('y = 6/x'), q(2)).xs.map(n), [3]);
  // 4. y = −8/x, f(−4) = 2
  assert.equal(n(hodnota(prectiNK('y = -8/x'), q(-4))), 2);
  // 5. y = −10/x: f(−5) · f(2) = 2 · (−5) = −10
  const g = prectiNK('y = -10/x');
  assert.equal(n(hodnota(g, q(-5)))! * n(hodnota(g, q(2)))!, -10);
  // 7. −3/x = 6 → x = −1/2
  assert.deepEqual(hodnotaXPostup(prectiNK('y = -3/x'), q(6)).xs.map(n), [-0.5]);
  // 8. f = −2/x, g = k/x, g(2) = 2 f(−2) → k/2 = 2 · 1 → k = 4
  assert.equal(n(hodnota(prectiNK('y = -2/x'), q(-2))), 1);
  assert.equal(n(hodnota(nk('neprima', 4), q(2))), 2);
});

test('nepřímá úměrnost: tabulka a graf (LF UK HK: y = 3/x, ČŠI: auto 150 km)', () => {
  const t = tabulkaPostup(prectiNK('y = 3/x'), [-3, -1, 1, 3].map((x) => q(x)));
  assert.deepEqual(t.ys.map(n), [-1, -3, 3, 1]);
  const auto = prectiNK('t = 150/v', { des: true });
  const r = tabulkaPostup(auto, [30, 40, 50, 60].map((x) => q(x)));
  assert.deepEqual(r.ys.map(n), [5, 3.75, 3, 2.5]);
  assert.equal(r.zaverTex, 't\\colon\\ 5;\\ 3{,}75;\\ 3;\\ 2{,}5');
  assert.equal(hodnotaPostup(auto, q(120)).zaverTex, 't = 1{,}25');
  // pro x = 0 hodnota není
  assert.equal(hodnotaPostup(prectiNK('y = 12/x'), q(0)).hodnota, null);
  const t0 = tabulkaPostup(prectiNK('y = 12/x'), [-2, 0, 2].map((x) => q(x)));
  assert.deepEqual(t0.ys.map(n), [-6, null, 6]);
  // body grafu na obou stranách od osy y
  for (const k of [1, 2, 3, 6, 8, 12, -4, -24]) {
    const xs = xsGrafu(nk('neprima', k)).map(n) as number[];
    assert.ok(xs.length >= 4 && xs.length <= 6, `k = ${k}: ${xs}`);
    assert.ok(xs.every((x) => x !== 0 && xs.includes(-x)), `k = ${k}: souměrně ${xs}`);
  }
});

test('nepřímá úměrnost: vlastnosti (Wikipedie, LF UK HK)', () => {
  const r = vlastnostiPostup(prectiNK('y = 12/x'));
  const t = JSON.stringify(r.kroky);
  assert.ok(t.includes('\\\\mathbb{R} \\\\setminus \\\\{0\\\\}'));
  assert.ok(t.includes('I. a III. kvadrantu'));
  assert.ok(t.includes('klesající na $(-\\\\infty;\\\\ 0)$ a na $(0;\\\\ \\\\infty)$'));
  assert.ok(vlastnostiPostup(prectiNK('y = -6/x')).zaverTex.includes('II. a IV.'));
  overPostup(r, '12/x');
  overPostup(vlastnostiPostup(prectiNK('y = -6/x')), '-6/x');
});

test('kvadratická funkce: vrchol, monotonie, průsečíky (Math4Teacher, LF UK HK)', () => {
  // y = 6x² + 3 má vrchol [0; 3]
  assert.ok(vlastnostiPostup(prectiNK('y = 6x^2 + 3')).zaverTex.includes('V[0;\\ 3]'));
  // y = −3x² + 2 roste na (−∞; 0⟩ a klesá na ⟨0; ∞)
  const r = vlastnostiPostup(prectiNK('y = -3x^2 + 2'));
  assert.ok(JSON.stringify(r.kroky).includes('roste na } (-\\\\infty;\\\\ 0\\\\rangle,\\\\ \\\\text{klesá na } \\\\langle 0;\\\\ \\\\infty)'));
  // bod [0,6; 0,36] leží na grafu y = x²
  assert.equal(naGrafuPostup(prectiNK('y = x^2'), q(3, 5), q(9, 25)).lezi, true);
  // průsečíky y = x² − 4 s osou x: ±2; y = x² + 1 žádné; y = 2x² − 6: ±√3
  assert.equal(n(pruseciky(prectiNK('y = x^2 - 4')).x!), 2);
  assert.equal(pruseciky(prectiNK('y = x^2 + 1')).druh, 'zadny');
  const p = pruseciky(prectiNK('y = 2x^2 - 6'));
  assert.equal(p.presne, false);
  assert.equal(n(p.s), 3);
  for (const s of ['y = x^2', 'y = -x^2', 'y = 2x^2', 'y = 0,5x^2', 'y = x^2/4', 'y = 3x^2 - 10', 'y = -x^2 + 4', 'y = 2x^2 - 6', 'y = x^2 + 1']) {
    overPostup(vlastnostiPostup(prectiNK(s)), s);
    overPostup(grafPostup(prectiNK(s)), s);
  }
  for (const s of ['y = 12/x', 'y = -6/x', 'y = 1/x', 'y = 2,5/x', 'y = -24/x']) overPostup(grafPostup(prectiNK(s)), s);
});

test('kvadratická funkce: hodnota, tabulka, x pro hodnotu (volný pád s = 5t², obsah čtverce)', () => {
  const f = prectiNK('y = 2x^2');
  assert.deepEqual(tabulkaPostup(f, [-2, -1, 0, 1, 2].map((x) => q(x))).ys.map(n), [8, 2, 0, 2, 8]);
  assert.equal(hodnotaPostup(prectiNK('y = -x^2'), q(-3)).zaverTex, 'y = -9');
  // dvě řešení
  const r = hodnotaXPostup(f, q(18));
  assert.deepEqual(r.xs.map(n), [-3, 3]);
  assert.equal(r.zaverTex, 'x = -3\\ \\text{nebo}\\ x = 3');
  // jen vrchol, žádné řešení
  assert.deepEqual(hodnotaXPostup(f, q(0)).xs.map(n), [0]);
  assert.deepEqual(hodnotaXPostup(f, q(-2)).xs, []);
  // s = 5t², dopad z 45 m za 3 s (jen kladné řešení)
  const pad = prectiNK('s = 5t^2');
  assert.deepEqual(hodnotaXPostup(pad, q(45), { kladne: true }).xs.map(n), [3]);
  // S = a²: strana 2,5 cm → 6,25 cm²
  assert.equal(hodnotaPostup(prectiNK('S = a^2', { des: true }), q(5, 2)).zaverTex, 'S = 6{,}25');
  // přibližné řešení
  const pr = hodnotaXPostup(prectiNK('y = x^2'), q(2));
  assert.ok(pr.zaverTex.includes('1{,}41'));
  overPostup(pr, 'x^2 = 2');
  overPostup(hodnotaXPostup(prectiNK('y = x^2 - 3'), q(13)), 'x^2 - 3 = 13');
  assert.deepEqual(hodnotaXPostup(prectiNK('y = x^2 - 3'), q(13)).xs.map(n), [-4, 4]);
});

test('předpis z bodu', () => {
  assert.equal(zBoduPostup('kvadraticka', [q(2), q(2)]).zaverTex, 'y = \\frac{1}{2}x^{2}');
  assert.equal(zBoduPostup('kvadraticka', [q(-1), q(-3)]).zaverTex, 'y = -3x^{2}');
  // vrchol [0; −3] a bod [1; −1] → a = 2
  assert.equal(zBoduPostup('kvadraticka', [q(1), q(-1)], { c: q(-3) }).zaverTex, 'y = 2x^{2} - 3');
  assert.equal(zBoduPostup('neprima', [q(2), q(3)]).zaverTex, 'y = \\frac{6}{x}');
  assert.equal(zBoduPostup('neprima', [q(-2), q(4)]).zaverTex, 'y = -\\frac{8}{x}');
  assert.throws(() => zBoduPostup('neprima', [q(0), q(3)]));
  for (const [d, b, c] of [['neprima', [3, -4], 0], ['kvadraticka', [2, 2], 0], ['kvadraticka', [-2, 5], 1], ['kvadraticka', [3, -9], 0]] as const) overPostup(zBoduPostup(d, [q(b[0]), q(b[1])], { c: q(c) }), `${d} ${b}`);
});

test('druh funkce z tabulky', () => {
  const t = (xs: number[], ys: number[]) => tabulkaDruhPostup(xs.map((x) => q(x)), ys.map((y) => q(y)));
  // Blažková: obdélník 24 cm²
  const a = t([1, 2, 3, 4, 6], [24, 12, 8, 6, 4]);
  assert.equal(a.druh, 'neprima');
  assert.equal(a.predpis, 'y = \\frac{24}{x}');
  const b = t([-2, -1, 0, 1, 2], [12, 3, 0, 3, 12]);
  assert.equal(b.druh, 'kvadraticka');
  assert.equal(b.predpis, 'y = 3x^{2}');
  const c = t([-2, -1, 0, 1, 2], [2, -1, -2, -1, 2]);
  assert.equal(c.predpis, 'y = x^{2} - 2');
  assert.equal(t([1, 2, 3, 4], [3, 6, 9, 12]).druh, 'prima');
  assert.equal(t([0, 1, 2, 3], [5, 8, 11, 14]).druh, 'linearni');
  assert.equal(t([1, 2, 3, 4], [1, 3, 4, 8]).druh, 'jina');
  // bez nuly v tabulce: c dopočítané
  assert.equal(t([1, 2, 3], [5, 11, 21]).predpis, 'y = 2x^{2} + 3');
  for (const r of [a, b, c, t([1, 2, 3, 4], [1, 3, 4, 8]), t([1, 2, 3], [5, 11, 21]), t([1, 2, 4, 5], [-20, -10, -5, -4])]) overPostup(r, r.zadaniTex);
  assert.equal(MOZNOSTI_DRUHU[a.spravne], 'Nepřímá úměrnost');
});

test('přiřazování předpisu, grafu a tabulky', () => {
  const fs = ['y = 4/x', 'y = x^2', 'y = x + 2', 'y = -4/x'].map((s) => prectiFunkci(s));
  const r = predpisKGrafuPostup(fs[0], fs);
  assert.equal(r.spravne, 0);
  assert.equal(r.zaverTex, '\\text{y = 4/x}');
  overPostup(r, 'predpisKGrafu');
  const g = grafKPredpisuPostup(prectiFunkci('y = -x^2'), ['y = x^2', 'y = -x^2', 'y = -2/x'].map((s) => prectiFunkci(s)));
  assert.equal(g.spravne, 1);
  overPostup(g, 'grafKPredpisu');
  const t = predpisKTabulcePostup([-2, 1, 2].map((x) => q(x)), [-3, 6, 3].map((x) => q(x)), ['y = 6/x', 'y = 3x', 'y = 1,5x^2'].map((s) => prectiFunkci(s)));
  assert.equal(t.spravne, 0);
  overPostup(t, 'predpisKTabulce');
});

test('druh z předpisu: postup', () => {
  assert.equal(druhPredpisuPostup('y = 3/x').spravne, 1);
  assert.equal(druhPredpisuPostup('y = 3x^2').spravne, 2);
  assert.equal(druhPredpisuPostup('y = x/3').spravne, 0);
  assert.equal(druhPredpisuPostup('y = 3/x^2').spravne, 3);
  assert.equal(druhPredpisuPostup('y = (x + 1)^2 - 2x').spravne, 2);
  overPostup(druhPredpisuPostup('y = (x + 1)^2 - 2x'), 'uprava');
});

test('kontrola předpisu v odpovědi', () => {
  const o = { druh: 'neprima' as const, a: q(6), c: q(0), x: 'x', y: 'y' };
  assert.equal(zkontrolujPredpisNK(o, 'y = 6/x').stav, 'spravne');
  assert.equal(zkontrolujPredpisNK(o, '6/x').stav, 'spravne');
  assert.equal(zkontrolujPredpisNK(o, 'y = 6 : x').stav, 'spravne');
  assert.equal(zkontrolujPredpisNK(o, 'y = 12/(2x)').stav, 'spravne');
  assert.match(zkontrolujPredpisNK(o, 'y = 6x').zprava, /přímá úměrnost/);
  assert.match(zkontrolujPredpisNK(o, 'y = -6/x').zprava, /opačné znaménko/);
  assert.equal(zkontrolujPredpisNK(o, 'y = 3/x').stav, 'spatne');
  assert.equal(zkontrolujPredpisNK(o, 'y = 6/').stav, 'neplatne');
  const p = { druh: 'kvadraticka' as const, a: q(2), c: q(-3), x: 'x', y: 'y' };
  assert.equal(zkontrolujPredpisNK(p, 'y = 2x^2 - 3').stav, 'spravne');
  assert.equal(zkontrolujPredpisNK(p, '2x² - 3').stav, 'spravne');
  assert.equal(zkontrolujPredpisNK(p, '-3 + 2x*x').stav, 'spravne');
  assert.match(zkontrolujPredpisNK(p, 'y = 2x^2').zprava, /vrchol/);
  assert.match(zkontrolujPredpisNK(p, 'y = -2x^2 - 3').zprava, /opačné znaménko/);
  assert.match(zkontrolujPredpisNK(p, 'y = 2x - 3').zprava, /kvadratickou/);
  assert.equal(zkontrolujPredpisNK({ ...p, c: q(0), a: q(1, 2) }, 'y = x^2/2').stav, 'spravne');
  assert.equal(zkontrolujPredpisNK({ ...p, c: q(0), a: q(1, 2) }, 'y = 0,5x^2').stav, 'spravne');
});

test('řešené příklady pro výklad: postupy platí', () => {
  const zadani: ZadaniNK[] = [
    { typ: 'hodnota', predpis: 'y = 12/x', x: -3 },
    { typ: 'hodnota', predpis: 'y = 12/x', x: 0 },
    { typ: 'tabulka', predpis: 'y = 2x^2', xs: [-2, -1, 0, 1, 2], graf: true },
    { typ: 'tabulka', predpis: 'y = 12/x', xs: [-6, -2, -1, 1, 2, 6], graf: true },
    { typ: 'graf', predpis: 'y = -6/x' },
    { typ: 'graf', predpis: 'y = -x^2/2' },
    { typ: 'vlastnosti', predpis: 'y = 8/x' },
    { typ: 'vlastnosti', predpis: 'y = x^2 - 4' },
    { typ: 'naGrafu', predpis: 'y = -4/x', bod: [-2, 2] },
    { typ: 'hodnotaX', predpis: 'y = 2x^2', y: 18 },
    { typ: 'hodnotaX', predpis: 's = 5t^2', y: 45, kladne: true },
    { typ: 'zBodu', druh: 'neprima', bod: [-1, -3] },
    { typ: 'zBodu', druh: 'kvadraticka', bod: [1, -1], c: -3 },
    { typ: 'druh', predpis: 'y = 12/x' },
    { typ: 'tabulkaDruh', xs: [1, 2, 3, 4, 6], ys: [24, 12, 8, 6, 4] },
    { typ: 'predpisKGrafu', predpisy: ['y = x^2 - 2', 'y = 2 - x^2', 'y = 2/x'] },
    { typ: 'grafKPredpisu', predpis: 'y = 4/x', grafy: ['y = x + 4', 'y = -4/x', 'y = 4/x'] },
    { typ: 'predpisKTabulce', xs: [-2, 1, 2], ys: [-3, 6, 3], predpisy: ['y = 3x', 'y = 6/x', 'y = 1,5x^2'] },
  ];
  for (const zd of zadani) {
    const { r } = resNK(zd);
    overPostup(r, JSON.stringify(zd));
    assert.ok(!/NaN|undefined|Infinity|\+ -|- -/.test(JSON.stringify(r)), JSON.stringify(zd));
  }
  assert.equal(texZakladNK(prectiNK('y = 6 : x')), 'y = \\frac{6}{x}');
});
