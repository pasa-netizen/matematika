import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaQ,
  absPostupQ,
  hodnotaPeriodicke,
  naDesetinnePostupQ,
  naZlomekPostupQ,
  opacnePostupQ,
  periodickePostup,
  porovnejPostupQ,
  prectiQ,
  prectiSeznamQ,
  prectiVyrazQ,
  q,
  resTextQ,
  seradPostupQ,
  texQ,
  type ReseniQ,
} from './racionalni.ts';
import { zl, type Zlomek } from './zlomky.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí, závěr jde ověřit */
export function overPostupQ(r: ReseniQ, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  assert.ok(zkontrolujTex(r.zaverTex).length > 0, `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

const Z = (c: number, j = 1): Zlomek => zl(c, j);
const vysl = (s: string) => {
  const r = resTextQ(s);
  overPostupQ(r, s);
  return r;
};

test('čtení racionálních čísel', () => {
  assert.deepEqual(q('-3/4').h, Z(-3, 4));
  assert.deepEqual(q('−2 1/3').h, Z(-7, 3));
  assert.equal(q('-2 1/3').zapis, 'smisene');
  assert.deepEqual(q('-0,75').h, Z(-75, 100));
  assert.equal(texQ(q('-0,75')), '-0{,}75');
  assert.equal(texQ(q('-2 1/3')), '-2\\frac{1}{3}');
  assert.equal(texQ(q('0,8(3)')), '0{,}8\\overline{3}');
  assert.deepEqual(q('0,8(3)').h, Z(5, 6));
  assert.equal(prectiQ('3/0'), null);
  assert.equal(prectiQ('2 5/3'), null);
  assert.equal(prectiQ('abc'), null);
  assert.throws(() => q('0,(9)'), ChybaQ);
  assert.deepEqual(
    prectiSeznamQ('-3/4; -0,7; 1/3')!.map((x) => x.h),
    [Z(-3, 4), Z(-7, 10), Z(1, 3)],
  );
  assert.equal(prectiSeznamQ('1/2; x'), null);
});

test('periodická čísla jako zlomek: příklady ze zdrojů', () => {
  // Krynický 1.2.3: 9/11 = 0,(81), 11/12 = 0,91(6); Matematika 7: 8 : 3 = 2,(6), 4229 : 3300 = 1,28(15)
  // Rozhledy 2024: 1/3 = 0,(3), 1/6 = 0,1(6); UJEP: 0,(7) = 7/9, 1,5(23) = 3/2 + 23/990
  // SPŠ Olomouc: 0,(12) = 4/33, 0,00(220) = 11/4995, 2,0(305) = 4057/1998; Kasejovice: 0,(3) = 3/9 = 1/3
  for (const [zapis, c, j] of [
    ['0,(81)', 9, 11],
    ['0,91(6)', 11, 12],
    ['2,(6)', 8, 3],
    ['1,28(15)', 4229, 3300],
    ['0,(3)', 1, 3],
    ['0,1(6)', 1, 6],
    ['0,(7)', 7, 9],
    ['1,5(23)', 754, 495],
    ['0,(12)', 4, 33],
    ['0,00(220)', 11, 4995],
    ['2,0(305)', 4057, 1998],
    ['0,8(3)', 5, 6],
    ['-1,(6)', -5, 3],
  ] as const) {
    const x = q(zapis);
    assert.deepEqual(x.h, Z(c, j), zapis);
    for (const m of ['posun', 'pravidlo'] as const) {
      const r = periodickePostup(x, m);
      assert.deepEqual(r.vysl, Z(c, j), `${zapis} ${m}`);
      overPostupQ(r, `${zapis} ${m}`);
    }
  }
  // 1,5(23) = 3/2 + 23/990 (UJEP)
  assert.deepEqual(hodnotaPeriodicke('1', '5', '23'), Z(3 * 990 + 2 * 23, 2 * 990).c === 3016 ? Z(754, 495) : Z(0));
  // postup přes posun čárky jako v opakování 7. ročníku: 10x = 3,(3), 3,(3) − 0,(3) = 3, 9x = 3
  const r = periodickePostup(q('0,(3)'));
  assert.ok(r.kroky.some((k) => k.latex === '10x = 3{,}\\overline{3}'));
  assert.ok(r.kroky.some((k) => k.latex?.startsWith('3{,}\\overline{3} - 0{,}\\overline{3} = 3 \\qquad 10x - x = 9x')));
  assert.ok(r.kroky.some((k) => k.latex === 'x = \\frac{3}{9} = \\frac{1}{3}'));
  // zkratka s devítkami: 0,(12) = 12/99 = 4/33; neryze 0,8(3) = (83 − 8)/90
  assert.equal(periodickePostup(q('0,(12)'), 'pravidlo').kroky[0].latex, '0{,}\\overline{12} = \\frac{12}{99} = \\frac{4}{33}');
  assert.equal(periodickePostup(q('0,8(3)'), 'pravidlo').kroky[0].latex, '0{,}8\\overline{3} = \\frac{83 - 8}{90} = \\frac{75}{90} = \\frac{5}{6}');
  // náhodná periodická čísla: oba postupy vedou ke stejné hodnotě
  for (let i = 0; i < 300; i++) {
    const cele = String(i % 4);
    const pred = i % 3 === 0 ? '' : String(i % 7).repeat(1 + (i % 2));
    let per = String(10 + ((i * 37) % 89)).slice(0, 1 + (i % 3));
    if (/^9+$/.test(per) || /^0+$/.test(per)) per = '4';
    const x = q(`${cele},${pred}(${per})`);
    const a = periodickePostup(x, 'posun');
    const b = periodickePostup(x, 'pravidlo');
    assert.deepEqual(a.vysl, b.vysl);
    overPostupQ(a, `${cele},${pred}(${per})`);
    overPostupQ(b, `${cele},${pred}(${per}) zkratka`);
  }
});

test('desetinné číslo ↔ zlomek se znaménkem', () => {
  // Krynický 1.2.3: 0,25 = 1/4, 2,375 = 19/8, 9/250 = 0,036, 3/20 = 0,15; −2 4/5 = −14/5
  for (const [d, c, j] of [
    ['-0,25', -1, 4],
    ['2,375', 19, 8],
    ['-0,75', -3, 4],
    ['-6,35', -127, 20],
  ] as const) {
    const r = naZlomekPostupQ(q(d));
    assert.deepEqual(r.vysl, Z(c, j), d);
    overPostupQ(r, d);
  }
  for (const [z, des] of [
    ['9/250', '0{,}036'],
    ['-3/20', '-0{,}15'],
    ['-3/5', '-0{,}6'],
    ['-5/6', '-0{,}8\\overline{3}'],
    ['-2 4/5', '-2{,}8'],
  ] as const) {
    const r = naDesetinnePostupQ(q(z));
    assert.ok(r.zaverTex.endsWith(`= ${des}`), `${z}: ${r.zaverTex}`);
    overPostupQ(r, z);
  }
});

test('opačné číslo a absolutní hodnota', () => {
  assert.equal(opacnePostupQ(q('-2/3')).zaverTex, '-\\left(-\\frac{2}{3}\\right) = \\frac{2}{3}');
  assert.equal(opacnePostupQ(q('2,5')).zaverTex, '-(2{,}5) = -2{,}5');
  assert.equal(absPostupQ(q('-2 1/3')).zaverTex, '\\left|-2\\frac{1}{3}\\right| = 2\\frac{1}{3}');
  for (const s of ['-2/3', '0,4', '-1 1/2', '-0,05']) {
    overPostupQ(opacnePostupQ(q(s)), s);
    overPostupQ(absPostupQ(q(s)), s);
  }
});

test('porovnání racionálních čísel', () => {
  const zn = (a: string, b: string) => {
    const r = porovnejPostupQ(q(a), q(b));
    overPostupQ(r, `${a} ? ${b}`);
    return r.znak;
  };
  // dvě záporná čísla: větší je to blíž nule
  assert.equal(zn('-3/4', '-2/3'), '<');
  assert.equal(zn('-0,7', '-3/4'), '>');
  assert.equal(zn('-1/2', '-0,5'), '=');
  // různá znaménka
  assert.equal(zn('-1/3', '0,1'), '<');
  assert.equal(zn('0', '-5/8'), '>');
  // Krynický 1.2.4: 10/13 < 18/23, 1/3 < 0,34 < 11/32
  assert.equal(zn('10/13', '18/23'), '<');
  assert.equal(zn('1/3', '0,34'), '<');
  assert.equal(zn('0,34', '11/32'), '<');
  // periodické číslo s desetinným
  assert.equal(zn('2/3', '0,67'), '<');
  assert.equal(zn('-0,(6)', '-0,67'), '>');
  assert.equal(zn('-2 1/4', '-2,3'), '>');
  // všechny dvojice malých zlomků
  for (let a = -6; a <= 6; a++)
    for (let b = -6; b <= 6; b++) {
      const x = `${a}/${(Math.abs(a) % 4) + 2}`;
      const y = `${b}/${(Math.abs(b) % 5) + 3}`;
      const r = porovnejPostupQ(q(x), q(y));
      const d = a * ((Math.abs(b) % 5) + 3) - b * ((Math.abs(a) % 4) + 2);
      assert.equal(r.znak, d < 0 ? '<' : d > 0 ? '>' : '=', `${x} ? ${y}`);
      overPostupQ(r, `${x} ? ${y}`);
    }
});

test('seřazení (Krynický: 1/3 < 0,34 < 11/32)', () => {
  const r = seradPostupQ(['11/32', '0,34', '1/3'].map(q));
  assert.equal(r.zaverTex, '\\frac{1}{3} < 0{,}34 < \\frac{11}{32}');
  overPostupQ(r, 'Krynický');
  const r2 = seradPostupQ(['1/3', '-0,7', '-3/4', '0', '-2/3'].map(q));
  assert.equal(r2.zaverTex, '-\\frac{3}{4} < -0{,}7 < -\\frac{2}{3} < 0 < \\frac{1}{3}');
  overPostupQ(r2, 'se zápornými');
});

test('sčítání a odčítání', () => {
  // Kasejovice: −35,64 + 41,29 = 5,65 a −201,42 + 184,24 = −17,18
  assert.equal(vysl('-35,64 + 41,29').zaverTex, '-35{,}64 + 41{,}29 = 5{,}65');
  assert.equal(vysl('-201,42 + 184,24').zaverTex, '-201{,}42 + 184{,}24 = -17{,}18');
  assert.equal(vysl('-1/2 + 1/3').zaverTex, '-\\frac{1}{2} + \\frac{1}{3} = -\\frac{1}{6}');
  assert.equal(vysl('1/4 - 2/3').zaverTex, '\\frac{1}{4} - \\frac{2}{3} = -\\frac{5}{12}');
  assert.equal(vysl('-2,5 - 1,3').zaverTex, '-2{,}5 - 1{,}3 = -3{,}8');
  assert.equal(vysl('-1/2 - (-3/4)').zaverTex, '-\\frac{1}{2} - \\left(-\\frac{3}{4}\\right) = \\frac{1}{4}');
  assert.equal(vysl('-2 4/5 + 1/2').zaverTex, '-2\\frac{4}{5} + \\frac{1}{2} = -\\frac{23}{10} = -2\\frac{3}{10}');
  assert.equal(vysl('-0,75 + 1/2').zaverTex, '-0{,}75 + \\frac{1}{2} = -\\frac{1}{4}');
  assert.equal(vysl('0,(3) + 1/6').zaverTex, '0{,}\\overline{3} + \\frac{1}{6} = \\frac{1}{2}');
  // řetězec: kladná zvlášť a záporná zvlášť
  assert.equal(vysl('-1/2 + 2/3 - 1/6').zaverTex, '-\\frac{1}{2} + \\frac{2}{3} - \\frac{1}{6} = 0');
  assert.equal(vysl('-1,5 + 2,25 - 0,75 + (-1)').zaverTex, '-1{,}5 + 2{,}25 - 0{,}75 + \\left(-1\\right) = -1');
  // všechny dvojice: postup platí a výsledek sedí
  for (const a of ['-3/4', '2/3', '-1 1/2', '0', '5', '-2', '1/6'])
    for (const b of ['-3/4', '2/3', '-1 1/2', '0', '5', '-2', '1/6'])
      for (const op of ['+', '-']) {
        const s = `${a} ${op} ${b.startsWith('-') ? `(${b})` : b}`;
        const r = vysl(s);
        const x = q(a).h;
        const y = q(b).h;
        const ocek = op === '+' ? x.c * y.j + y.c * x.j : x.c * y.j - y.c * x.j;
        assert.equal(r.vysl.c * x.j * y.j, ocek * r.vysl.j, s);
      }
  for (const a of ['-2,5', '0,4', '-0,05', '3', '-1,25'])
    for (const b of ['-2,5', '0,4', '-0,05', '1,25'])
      for (const op of ['+', '-']) {
        const r = vysl(`${a} ${op} ${b.startsWith('-') ? `(${b})` : b}`);
        assert.equal(r.rez, 'des');
      }
});

test('násobení a dělení', () => {
  // Krynický: 1,2 : 1,44 = 5/6 = 0,8(3); 0,3 : 0,18 = 5/3 = 1,(6); 0,09 : 0,027 = 10/3 = 3,(3); 14/9 · 15/28 = 5/6
  assert.equal(vysl('1,2 : 1,44').zaverTex, '1{,}2 : 1{,}44 = \\frac{5}{6} = 0{,}8\\overline{3}');
  assert.deepEqual(vysl('0,3 : 0,18').vysl, Z(5, 3));
  assert.deepEqual(vysl('0,09 : 0,027').vysl, Z(10, 3));
  assert.deepEqual(vysl('(-14/9) · (-15/28)').vysl, Z(5, 6));
  assert.equal(vysl('-2/3 · 9/4').zaverTex, '\\left(-\\frac{2}{3}\\right) \\cdot \\frac{9}{4} = -\\frac{3}{2} = -1\\frac{1}{2}');
  assert.deepEqual(vysl('(-3/4) : (-9/8)').vysl, Z(2, 3));
  assert.equal(vysl('2,5 · (-0,4)').zaverTex, '2{,}5 \\cdot \\left(-0{,}4\\right) = -1');
  assert.equal(vysl('(-7,5) : 2,5').zaverTex, '\\left(-7{,}5\\right) : 2{,}5 = -3');
  assert.equal(vysl('1,2 : (-0,04)').zaverTex, '1{,}2 : \\left(-0{,}04\\right) = -30');
  // Krynický: převrácené číslo k −1/12 je −12
  assert.deepEqual(vysl('1 : (-1/12)').vysl, Z(-12));
  // dělení nulou
  assert.throws(() => prectiVyrazQ('2/3 : 0'), ChybaQ);
  for (const a of ['-3/4', '2/3', '-1 1/2', '5', '-0,5'])
    for (const b of ['-3/4', '2/3', '-1 1/2', '-2', '0,25'])
      for (const op of ['·', ':']) {
        const s = `${a.startsWith('-') ? `(${a})` : a} ${op} ${b.startsWith('-') ? `(${b})` : b}`;
        const r = vysl(s);
        const x = q(a).h;
        const y = q(b).h;
        const [c, j] = op === '·' ? [x.c * y.c, x.j * y.j] : [x.c * y.j, x.j * y.c];
        assert.equal(r.vysl.c * j, c * r.vysl.j, s);
      }
});

test('pořadí operací', () => {
  // Krynický 1.2.4: (3/4 − 1/3) · 4/5 + 1/6 = 1/2
  assert.deepEqual(vysl('(3/4 - 1/3) · 4/5 + 1/6').vysl, Z(1, 2));
  assert.deepEqual(vysl('(1/2 - 3/4) · (-4)').vysl, Z(1));
  assert.deepEqual(vysl('3/4 - 1/2 · (-1/3)').vysl, Z(11, 12));
  assert.deepEqual(vysl('(-2,4 + 1,8 + (-3,6) + 0,6) : 4').vysl, Z(-9, 10));
  assert.deepEqual(vysl('-(1/2 - 1/3) · 6').vysl, Z(-1));
  assert.deepEqual(vysl('[(-1/2) + 1/4] : (-1/8)').vysl, Z(2));
});

test('chyby zápisu', () => {
  for (const s of ['1/2 - -1/3', '1/2 +', '(1/2 + 1/3', '1/2 1/3', '2 x 3', '/3']) assert.throws(() => prectiVyrazQ(s), ChybaQ, s);
});
