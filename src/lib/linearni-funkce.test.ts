import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaLF,
  dvaBodyPostup,
  hodnotaPostup,
  hodnotaXPostup,
  lf,
  naGrafuPostup,
  nahledPredpis,
  poCastechPostup,
  prectiPredpis,
  prusecikDvouPostup,
  pruseciky,
  prusecikyPostup,
  resLF,
  rozborPostup,
  rozpoznejPostup,
  tabulkaPostup,
  tabulkaRozpoznejPostup,
  texLF,
  zkontrolujBod,
  zkontrolujPredpis,
  type ReseniLF,
  type ZadaniLF,
} from './linearni-funkce.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { zl, type Zlomek } from './zlomky.ts';

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniLF, co: string): void {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
  const vse = JSON.stringify(r.kroky) + r.zaverTex;
  assert.ok(!/NaN|undefined|Infinity|\[object|\+ -|- -|\{-0\}|(?<![\d,}.])1x(?!\d)|\b0x\b/.test(vse), `${co}: ${vse.slice(0, 400)}`);
}
const q = (z: Zlomek) => `${z.c}/${z.j}`;
const Z = (c: number, j = 1) => zl(c, j);

test('předpis: čtení, k a q, desetinná čísla, chyby', () => {
  const kq = (s: string) => {
    const f = prectiPredpis(s);
    return `${q(f.k)} ${q(f.q)} ${f.x} ${f.y}`;
  };
  assert.equal(kq('y = 2x - 3'), '2/1 -3/1 x y');
  assert.equal(kq('f(x) = 3x - 15'), '3/1 -15/1 x y');
  assert.equal(kq('3 - 2x'), '-2/1 3/1 x y');
  assert.equal(kq('y = (x + 4)/2'), '1/2 2/1 x y');
  assert.equal(kq('y = 3 - 2(x + 1)'), '-2/1 1/1 x y');
  assert.equal(kq('V = 6 + t/3'), '1/3 6/1 t V');
  assert.equal(kq('y = 5'), '0/1 5/1 x y');
  assert.equal(kq('f: y = -x'), '-1/1 0/1 x y');
  assert.equal(kq('y = 1,8x + 32'), '9/5 32/1 x y');
  assert.equal(texLF(prectiPredpis('y = 1,8x + 32')), 'y = 1{,}8x + 32');
  assert.equal(texLF(prectiPredpis('y = -4/3*x + 4')), 'y = -\\frac{4}{3}x + 4');
  assert.equal(texLF(lf(Z(-1), Z(0))), 'y = -x');
  assert.equal(texLF(lf(Z(0), Z(-2))), 'y = -2');
  assert.throws(() => prectiPredpis('y = x^2'), ChybaLF);
  assert.throws(() => prectiPredpis('y = 12/x'), ChybaLF);
  assert.throws(() => prectiPredpis('y = 2x + z'), ChybaLF);
  assert.equal(nahledPredpis('y = 2x -'), null);
  assert.equal(nahledPredpis('y = 2x - 3'), 'y = 2x - 3');
});

test('příklady ze zdrojů (Math4Teacher VŠB / PřF UP, LF UK, VŠB Matematika s radostí)', () => {
  // f(x) = 3x − 15: průsečík s osou x je x = 5
  let r = prusecikyPostup(prectiPredpis('f(x) = 3x - 15'));
  overPostup(r, '3x - 15');
  assert.equal(r.zaverTex, 'P_y = [0;\\ -15],\\quad P_x = [5;\\ 0]');
  // graf procházející body A[2; 3], B[−1; 6] je y = −x + 5 (oběma metodami)
  for (const metoda of ['rozdil', 'soustava'] as const) {
    const d = dvaBodyPostup([Z(2), Z(3)], [Z(-1), Z(6)], { metoda });
    overPostup(d, `A, B ${metoda}`);
    assert.equal(d.zaverTex, 'y = -x + 5');
  }
  // y = −4/3 x + 4 protíná osu x v bodě [3; 0]
  r = prusecikyPostup(prectiPredpis('y = -4/3*x + 4'), 'x');
  overPostup(r, '-4/3x + 4');
  assert.equal(r.zaverTex, 'P_x = [3;\\ 0]');
  // y = 3x − 6 má hodnotu −8 pro x = −2/3
  let h = hodnotaXPostup(prectiPredpis('y = 3x - 6'), Z(-8));
  overPostup(h, '3x - 6 = -8');
  assert.equal(h.zaverTex, 'x = -\\frac{2}{3}');
  // f(x) = −4x + 3 má hodnotu −9 pro x = 3
  h = hodnotaXPostup(prectiPredpis('f(x) = -4x + 3'), Z(-9));
  assert.equal(h.zaverTex, 'x = 3');
  // y = −5x + 4: na grafu leží 3 ze 4 bodů
  const f = prectiPredpis('y = -5x + 4');
  const body: [number, number][] = [[1, -1], [-2, -14], [3, -11], [-4, 24]];
  assert.equal(body.filter(([a, b]) => naGrafuPostup(f, Z(a), Z(b)).lezi).length, 3);
  // f(2) = 4 a f(1) = 0 → průsečík s osou y [0; −4]
  const g = dvaBodyPostup([Z(2), Z(4)], [Z(1), Z(0)]).f;
  assert.equal(pruseciky(g).py.c, -4);
  // f(x) = 2x + 1 a g(x) = x + 5 se protínají v [4; 9]
  const p = prusecikDvouPostup(prectiPredpis('y = 2x + 1'), prectiPredpis('y = x + 5'));
  overPostup(p, 'průsečík');
  assert.equal(p.zaverTex, 'P = [4;\\ 9]');
  // f(1) = −1 a f(−1) = 3 → y = −2x + 1 (VŠB, krokovaný příklad)
  assert.equal(dvaBodyPostup([Z(1), Z(-1)], [Z(-1), Z(3)]).zaverTex, 'y = -2x + 1');
  // LF UK: y = 2x − 1 protíná osy v [0; −1] a [0,5; 0]
  r = prusecikyPostup(prectiPredpis('y = 2x - 1'));
  assert.equal(r.zaverTex, 'P_y = [0;\\ -1],\\quad P_x = [\\frac{1}{2};\\ 0]');
  // VŠB: nádrž 6 l, 1 l za 3 s → V = 6 + t/3, plná (40 l) za 102 s
  h = hodnotaXPostup(prectiPredpis('V = 6 + t/3'), Z(40));
  assert.equal(h.zaverTex, 't = 102');
  // ČŠI: miska 7 cm, pět misek 9 cm → v = 0,5n + 6,5
  assert.equal(dvaBodyPostup([Z(1), Z(7)], [Z(5), Z(9)], { x: 'n', y: 'v', des: true }).zaverTex, 'v = 0{,}5n + 6{,}5');
});

test('hodnota, tabulka, bod na grafu, rozbor', () => {
  const f = prectiPredpis('y = 2x - 3');
  const r = hodnotaPostup(f, Z(4));
  overPostup(r, 'hodnota');
  assert.equal(r.zaverTex, 'y = 5');
  const t = tabulkaPostup(f, [-1, 0, 1, 2].map((v) => Z(v)), { graf: true });
  overPostup(t, 'tabulka');
  assert.deepEqual(t.texy, ['-5', '-3', '-1', '1']);
  assert.ok(t.graf);
  const n = naGrafuPostup(f, Z(3), Z(3));
  assert.equal(n.zaverTex, '\\text{Ano, bod leží na grafu.}');
  const rb = rozborPostup(prectiPredpis('y = 3 - 2(x + 1)'));
  overPostup(rb, 'rozbor');
  assert.match(rb.zaverTex, /k = -2,\\ q = 1\\text\{: klesající lineární funkce\}/);
  assert.match(rozborPostup(prectiPredpis('y = 0,5x')).zaverTex, /přímá úměrnost/);
  assert.match(rozborPostup(prectiPredpis('y = 4')).zaverTex, /konstantní funkce/);
});

test('konstantní funkce a zvláštní případy', () => {
  const r = prusecikyPostup(prectiPredpis('y = 3'));
  overPostup(r, 'y = 3');
  assert.match(r.zaverTex, /P_x\\ \\text\{neexistuje\}/);
  assert.equal(hodnotaXPostup(prectiPredpis('y = 3'), Z(5)).druh, 'zadne');
  assert.equal(hodnotaXPostup(prectiPredpis('y = 3'), Z(3)).druh, 'vse');
  assert.equal(dvaBodyPostup([Z(-2), Z(4)], [Z(3), Z(4)]).zaverTex, 'y = 4');
  assert.throws(() => dvaBodyPostup([Z(2), Z(1)], [Z(2), Z(5)]), /svislé přímce/);
  const p = prusecikDvouPostup(prectiPredpis('y = 2x + 1'), prectiPredpis('y = 2x - 3'));
  assert.equal(p.druh, 'zadne');
});

test('předpis po částech (lomená čára)', () => {
  const r = poCastechPostup([[0, 0], [4, 12], [6, 12], [9, 0]].map(([a, b]) => [Z(a), Z(b)] as [Zlomek, Zlomek]));
  overPostup(r, 'po částech');
  assert.deepEqual(r.useky.map((u) => texLF(u.f)), ['y = 3x', 'y = 12', 'y = -4x + 36']);
  assert.throws(() => poCastechPostup([[0, 0], [4, 12], [3, 1]].map(([a, b]) => [Z(a), Z(b)] as [Zlomek, Zlomek])), ChybaLF);
});

test('rozpoznání z předpisu a z tabulky', () => {
  const d = (s: string) => rozpoznejPostup(s).druh;
  assert.equal(d('y = 3x'), 'prima');
  assert.equal(d('y = -x/2'), 'prima');
  assert.equal(d('y = 3x + 1'), 'linearni');
  assert.equal(d('y = 2(x + 3) - 6'), 'prima');
  assert.equal(d('y = 5'), 'konstantni');
  assert.equal(d('y = 2x^2'), 'kvadraticka');
  assert.equal(d('y = x^2 + 1'), 'jina');
  assert.equal(d('y = 12/x'), 'neprima');
  const t = (xs: number[], ys: number[]) => tabulkaRozpoznejPostup(xs.map((v) => Z(v)), ys.map((v) => Z(v)));
  assert.equal(t([0, 1, 2, 3], [5, 8, 11, 14]).druh, 'linearni');
  assert.equal(t([1, 2, 4, 5], [3, 6, 12, 15]).druh, 'prima');
  assert.equal(t([1, 2, 3, 4], [1, 4, 9, 16]).druh, 'jina');
  assert.equal(t([1, 2, 4], [12, 6, 3]).druh, 'jina');
  for (const xs of [[0, 1, 2, 3], [1, 2, 4, 5], [-2, 0, 3]]) overPostup(t(xs, xs.map((x) => 2 * x - 1)), 'tabulka');
});

test('náhodné funkce: průsečíky, hodnota a předpis ze dvou bodů sedí', () => {
  let s = 7;
  const r = (a: number, b: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return a + (s % (b - a + 1));
  };
  for (let i = 0; i < 400; i++) {
    const k = zl(r(-6, 6), r(1, 4));
    const qq = zl(r(-9, 9), r(1, 3));
    const f = lf(k, qq);
    const p = prusecikyPostup(f);
    overPostup(p, texLF(f));
    const P = pruseciky(f);
    if (P.px && P.px !== 'osa') {
      const y0 = hodnotaPostup(f, P.px).hodnota;
      assert.ok(y0.c === 0, texLF(f));
    }
    const x1 = zl(r(-5, 5));
    let x2 = zl(r(-5, 5));
    if (x2.c === x1.c) x2 = zl(x1.c + 2);
    const A: [Zlomek, Zlomek] = [x1, hodnotaPostup(f, x1).hodnota];
    const B: [Zlomek, Zlomek] = [x2, hodnotaPostup(f, x2).hodnota];
    for (const metoda of ['rozdil', 'soustava'] as const) {
      const d = dvaBodyPostup(A, B, { metoda });
      overPostup(d, `${texLF(f)} ${metoda}`);
      assert.equal(d.zaverTex, texLF(f), `${metoda}: ${q(x1)}, ${q(x2)}`);
    }
    const y = zl(r(-9, 9));
    const h = hodnotaXPostup(f, y);
    if (h.druh === 'jedno') assert.equal(q(hodnotaPostup(f, h.x0!).hodnota), q(y));
  }
});

test('kontrola odpovědi: předpis a bod', () => {
  const o = { k: Z(-1), q: Z(5), x: 'x', y: 'y', body: [[Z(2), Z(3)], [Z(-1), Z(6)]] as [[Zlomek, Zlomek], [Zlomek, Zlomek]] };
  for (const v of ['y = -x + 5', '-x + 5', '5 - x', 'f(x) = 5 - x', 'y=5-1x', 'y = -(x - 5)']) assert.equal(zkontrolujPredpis(o, v).stav, 'spravne', v);
  assert.match(zkontrolujPredpis(o, 'y = 5x - 1').zprava, /prohodil/);
  assert.match(zkontrolujPredpis(o, 'y = x + 5').zprava, /opačné znaménko/);
  assert.match(zkontrolujPredpis(o, 'y = -x + 3').zprava, /Směrnice k je správně/);
  assert.equal(zkontrolujPredpis(o, 'y = x^2').stav, 'neplatne');
  assert.equal(zkontrolujPredpis(o, 'y = -t + 5').stav, 'neplatne');
  const o2 = { k: Z(2), q: Z(1), x: 'x', y: 'y' };
  assert.match(zkontrolujPredpis(o2, 'y = x/2 + 1').zprava, /převrácenou/);
  const b = { x: Z(5), y: Z(0), osa: 'x' as const };
  assert.equal(zkontrolujBod(b, '[5; 0]').stav, 'spravne');
  assert.equal(zkontrolujBod(b, '5; 0').stav, 'spravne');
  assert.equal(zkontrolujBod(b, 'x = 5, y = 0').stav, 'spravne');
  assert.match(zkontrolujBod(b, '[0; 5]').zprava, /opačném pořadí/);
  assert.match(zkontrolujBod(b, '[0; -15]').zprava, /y = 0/);
  assert.equal(zkontrolujBod(b, '5').stav, 'neplatne');
});

test('zadání pro řešené příklady ve výkladu', () => {
  const zadani: ZadaniLF[] = [
    { typ: 'hodnota', predpis: 'y = 2x - 3', x: -2 },
    { typ: 'tabulka', predpis: 'y = 30x + 60', xs: [0, 1, 2, 3], graf: true },
    { typ: 'graf', predpis: 'y = -x/2 + 3' },
    { typ: 'pruseciky', predpis: 'y = 3x - 6' },
    { typ: 'naGrafu', predpis: 'y = 2x - 3', bod: [3, 3] },
    { typ: 'hodnotaX', predpis: 'y = 24 - 1,5x', y: 0 },
    { typ: 'dvaBody', body: [[2, 3], [-1, 6]], metoda: 'soustava' },
    { typ: 'poCastech', body: [[0, 0], [4, 12], [6, 12], [9, 0]], x: 't', y: 'V' },
    { typ: 'prusecik', predpisy: ['y = 15x', 'y = 13x + 125'] },
    { typ: 'rozbor', predpis: 'y = 1,8x + 32' },
    { typ: 'rozpoznej', predpis: 'y = 2(x + 3) - 6' },
    { typ: 'tabulkaRozpoznej', xs: [0, 1, 2, 3], ys: [5, 8, 11, 14] },
  ];
  for (const z of zadani) {
    const x = resLF(z);
    overPostup(x.r, JSON.stringify(z));
    assert.ok(x.titulek.length);
  }
  // VŠB: zboží 15 Kč, na internetu 13 Kč + 125 Kč poštovné: stejná cena při 62,5 kusu
  assert.equal(resLF({ typ: 'prusecik', predpisy: ['y = 15x', 'y = 13x + 125'] }).r.zaverTex, 'P = [\\frac{125}{2};\\ \\frac{1875}{2}]');
  // svíčka 24 cm, 1,5 cm za hodinu: dohoří za 16 h
  assert.equal(resLF({ typ: 'hodnotaX', predpis: 'y = 24 - 1,5x', y: 0 }).r.zaverTex, 'x = 16');
  // °F = 1,8 · °C + 32: 20 °C = 68 °F, −40 °C = −40 °F
  assert.equal(resLF({ typ: 'hodnota', predpis: 'y = 1,8x + 32', x: 20 }).r.zaverTex, 'y = 68');
  assert.equal(resLF({ typ: 'hodnota', predpis: 'y = 1,8x + 32', x: -40 }).r.zaverTex, 'y = -40');
});
