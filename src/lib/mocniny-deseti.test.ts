import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  mocninaPostup,
  mocninaDesetiPostup,
  naMocninuDesetiPostup,
  naTvarPostup,
  naVed,
  nahledVstupu,
  operaceVedPostup,
  porovnejVedPostup,
  pravidloPostup,
  prectiCislo,
  prectiMocninu,
  prectiPravidlo,
  prectiSlovy,
  prectiVed,
  r,
  resMD,
  rozvinutyPostup,
  slovy,
  texR,
  texVed,
  upravTvarPostup,
  vedZVstupu,
  zakladZVstupu,
  zapisMocninouPostup,
  zeSlovPostup,
  zTvaruPostup,
  ChybaMD,
  type ReseniMD,
  type ZadaniMD,
} from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí a závěr jde ověřit. */
function overPostup(res: ReseniMD, co: string) {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  assert.ok(zkontrolujTex(res.zaverTex.replace(/\\text\{[^}]*\}\s*=/g, '')).length > 0, `${co}: závěr ${res.zaverTex} nejde ověřit`);
}

const zaver = (z: ZadaniMD) => {
  const { r: res } = resMD(z);
  overPostup(res, JSON.stringify(z));
  return res.zaverTex;
};

test('mocnina s přirozeným mocnitelem (Nová škola, matematik.cz)', () => {
  assert.equal(zaver({ typ: 'mocnina', x: '5', n: 3 }), '5^3 = 125');
  assert.equal(zaver({ typ: 'mocnina', x: '2', n: 4 }), '2^4 = 16');
  assert.equal(zaver({ typ: 'mocnina', x: '1,2', n: 5 }), '1{,}2^5 = 2{,}488\\,32');
  assert.equal(zaver({ typ: 'mocnina', x: '2', n: 12 }), '2^{12} = 4096');
  assert.equal(zaver({ typ: 'mocnina', x: '-2', n: 5 }), '(-2)^5 = -32');
  assert.equal(zaver({ typ: 'mocnina', x: '-1/3', n: 4 }), '\\left(-\\frac{1}{3}\\right)^4 = \\frac{1}{81}');
  assert.equal(zaver({ typ: 'mocnina', x: '2/5', n: 4 }), '\\left(\\frac{2}{5}\\right)^4 = \\frac{16}{625}');
  assert.equal(zaver({ typ: 'mocnina', x: '3', n: 1 }), '3^1 = 3');
  assert.equal(zaver({ typ: 'mocnina', x: '2,7', n: 1 }), '2{,}7^1 = 2{,}7');
  assert.equal(zaver({ typ: 'mocnina', x: '-5', n: 1 }), '(-5)^1 = -5');
  // mocnina nuly, jedničky a záporné jedničky
  assert.equal(zaver({ typ: 'mocnina', x: '0', n: 7 }), '0^7 = 0');
  assert.equal(zaver({ typ: 'mocnina', x: '1', n: 9 }), '1^9 = 1');
  assert.equal(zaver({ typ: 'mocnina', x: '-1', n: 7 }), '(-1)^7 = -1');
  assert.equal(zaver({ typ: 'mocnina', x: '-1', n: 10 }), '(-1)^{10} = 1');
  // bez závorky se umocňuje jen číslo
  assert.equal(zaver({ typ: 'mocnina', x: '-2', n: 4, bezZavorky: true }), '-2^4 = -16');
  assert.equal(zaver({ typ: 'mocnina', x: '-2', n: 4 }), '(-2)^4 = 16');
  // nuly a desetinná místa
  assert.equal(zaver({ typ: 'mocnina', x: '300', n: 3 }), '300^3 = 27\\,000\\,000');
  assert.equal(zaver({ typ: 'mocnina', x: '0,1', n: 4 }), '0{,}1^4 = 0{,}0001');
  assert.equal(zaver({ typ: 'mocnina', x: '-0,2', n: 3 }), '(-0{,}2)^3 = -0{,}008');
  assert.equal(zaver({ typ: 'mocnina', x: '10', n: 9 }), '10^9 = 1\\,000\\,000\\,000');
  assert.throws(() => mocninaPostup(zakladZVstupu('2'), 0), ChybaMD);
  assert.throws(() => mocninaPostup(zakladZVstupu('2'), 2.5), ChybaMD);
});

test('znaménko mocniny záporného čísla (Nová škola: lichý mocnitel záporné, sudý kladné)', () => {
  for (let b = 1; b <= 6; b++) {
    for (let n = 1; n <= 9; n++) {
      const v = mocninaPostup(zakladZVstupu(`-${b}`), n).vysl!;
      assert.equal(v.c < 0n, n % 2 === 1, `(-${b})^${n}`);
      assert.equal(v.c, (-BigInt(b)) ** BigInt(n));
    }
  }
});

test('součin stejných činitelů zapsaný mocninou', () => {
  assert.equal(zapisMocninouPostup(zakladZVstupu('5'), 4).zaverTex, '5 \\cdot 5 \\cdot 5 \\cdot 5 = 5^4');
  assert.equal(zapisMocninouPostup(zakladZVstupu('3,09'), 3).zaverTex, '3{,}09 \\cdot 3{,}09 \\cdot 3{,}09 = 3{,}09^3');
  assert.equal(zapisMocninouPostup(zakladZVstupu('-2'), 5).zaverTex, '(-2) \\cdot (-2) \\cdot (-2) \\cdot (-2) \\cdot (-2) = (-2)^5');
  assert.deepEqual(zapisMocninouPostup(zakladZVstupu('5'), 4).mocnina, { zaklad: 5n, n: 4 });
});

test('pravidla pro počítání s mocninami (matematik.cz, DUM)', () => {
  const p = (s: string) => {
    const res = pravidloPostup(prectiPravidlo(s));
    overPostup(res, s);
    return res;
  };
  assert.equal(p('2^3 · 2^4').zaverTex, '2^3 \\cdot 2^4 = 2^7');
  assert.equal(p('2^3 · 2^4').vysl!.c, 128n);
  assert.equal(p('3^2 · 3^4').zaverTex, '3^2 \\cdot 3^4 = 3^6');
  assert.equal(p('3^2 · 3^4').vysl!.c, 729n);
  assert.equal(p('2^8 : 2^5').zaverTex, '2^8 : 2^5 = 2^3');
  assert.equal(p('2^8 : 2^5').vysl!.c, 8n);
  assert.equal(p('3^4 : 3^3').zaverTex, '3^4 : 3^3 = 3^1');
  // matematik.cz má u (2²)³ tiskovou chybu 72, správně je 2⁶ = 64
  assert.equal(p('(2^2)^3').zaverTex, '(2^2)^3 = 2^6');
  assert.equal(p('(2^2)^3').vysl!.c, 64n);
  assert.equal(p('(3^2)^2').vysl!.c, 81n);
  assert.equal(p('(2^3)^5').zaverTex, '(2^3)^5 = 2^{15}');
  assert.equal(p('(3 · 4)^2').zaverTex, '(3 \\cdot 4)^2 = 144');
  assert.equal(p('(6 : 2)^2').zaverTex, '(6 : 2)^2 = 9');
  assert.equal(p('2^4 · 5^4').zaverTex, '2^4 \\cdot 5^4 = 10^4');
  assert.equal(p('12^3 : 4^3').zaverTex, '12^3 : 4^3 = 3^3');
  assert.equal(p('10^3 · 10^5 : 10^2').zaverTex, '10^3 \\cdot 10^5 : 10^2 = 10^6');
  assert.equal(p('2^3 · 2').zaverTex, '2^3 \\cdot 2 = 2^4');
  // dělení se čte zleva: 2^6 : 2^2 · 2^3 = (2^6 : 2^2) · 2^3
  assert.equal(p('2^6 : 2^2 · 2^3').zaverTex, '2^6 : 2^2 \\cdot 2^3 = 2^7');
  assert.equal(p('5^{2} · 5^{3}').zaverTex, '5^2 \\cdot 5^3 = 5^5');
  assert.throws(() => p('2^3 · 3^4'), ChybaMD);
  assert.throws(() => p('2^3 : 2^5'), ChybaMD);
  assert.throws(() => p('2 +'), ChybaMD);
});

test('mocniny deseti, malá čísla a rozvinutý zápis', () => {
  const z = (res: ReseniMD) => (overPostup(res, res.zadaniTex), res.zaverTex);
  assert.equal(z(mocninaDesetiPostup(6)), '10^6 = 1\\,000\\,000');
  assert.equal(z(mocninaDesetiPostup(1)), '10^1 = 10');
  assert.equal(z(mocninaDesetiPostup(-3)), '10^{-3} = 0{,}001');
  // nano = 10⁻⁹ = 0,000 000 001 (TZB-info, NIST)
  assert.equal(z(mocninaDesetiPostup(-9)), '10^{-9} = 0{,}000\\,000\\,001');
  assert.equal(z(mocninaDesetiPostup(12)), '10^{12} = 1\\,000\\,000\\,000\\,000');
  assert.equal(z(naMocninuDesetiPostup(r(1000000))), '1\\,000\\,000 = 10^6');
  assert.equal(z(naMocninuDesetiPostup(r(1, 1000))), '0{,}001 = 10^{-3}');
  assert.throws(() => naMocninuDesetiPostup(r(2000)), ChybaMD);
  assert.equal(z(rozvinutyPostup(r(3507))), '3507 = 3 \\cdot 10^3 + 5 \\cdot 10^2 + 7');
  assert.equal(z(rozvinutyPostup(r(40020))), '40\\,020 = 4 \\cdot 10^4 + 2 \\cdot 10');
  assert.equal(z(rozvinutyPostup(r(1000))), '1000 = 1 \\cdot 10^3');
});

test('tvar a · 10ⁿ (RVP 3,1 · 10⁵, DUM, Nová škola)', () => {
  const z = (res: ReseniMD) => (overPostup(res, res.zadaniTex), res.zaverTex);
  assert.equal(z(naTvarPostup(r(620000000))), '620\\,000\\,000 = 6{,}2 \\cdot 10^8');
  // počet mm³ v 1 m³ a počet sekund ve 24 hodinách
  assert.equal(z(naTvarPostup(r(1000 ** 3))), '1\\,000\\,000\\,000 = 1 \\cdot 10^9');
  assert.equal(z(naTvarPostup(r(24 * 60 * 60))), '86\\,400 = 8{,}64 \\cdot 10^4');
  // 420 miliard marek (Nová škola)
  assert.equal(z(naTvarPostup(r(420000000000))), '420\\,000\\,000\\,000 = 4{,}2 \\cdot 10^{11}');
  assert.equal(z(naTvarPostup(r(6, 1000000))), '0{,}000\\,006 = 6 \\cdot 10^{-6}');
  assert.equal(z(naTvarPostup(r(3, 10000))), '0{,}0003 = 3 \\cdot 10^{-4}');
  assert.equal(z(naTvarPostup(r(7))), '7 = 7 \\cdot 10^0');
  assert.equal(z(zTvaruPostup({ a: r(31, 10), n: 5 })), '3{,}1 \\cdot 10^5 = 310\\,000');
  assert.equal(z(zTvaruPostup({ a: r(72, 10), n: -3 })), '7{,}2 \\cdot 10^{-3} = 0{,}0072');
  assert.equal(z(zTvaruPostup({ a: r(597, 100), n: 24 })), '5{,}97 \\cdot 10^{24} = 5\\,970\\,000\\,000\\,000\\,000\\,000\\,000\\,000');
  assert.equal(z(upravTvarPostup({ a: r(25), n: 3 })), '25 \\cdot 10^3 = 2{,}5 \\cdot 10^4');
  assert.equal(z(upravTvarPostup({ a: r(4, 10), n: -2 })), '0{,}4 \\cdot 10^{-2} = 4 \\cdot 10^{-3}');
  assert.equal(z(upravTvarPostup({ a: r(340), n: -5 })), '340 \\cdot 10^{-5} = 3{,}4 \\cdot 10^{-3}');
  assert.throws(() => naTvarPostup(r(0)), ChybaMD);
  // tvar a · 10ⁿ je jednoznačný: 1 ≤ a < 10
  for (const x of [r(1), r(9999, 1000), r(10), r(1, 10), r(123456789), r(5, 10 ** 7)]) {
    const v = naVed(x);
    assert.ok(v.a.c >= v.a.j && v.a.c < 10n * v.a.j, texVed(v));
  }
});

test('velká čísla slovy', () => {
  const z = (res: ReseniMD) => (overPostup(res, res.zadaniTex), res.zaverTex);
  assert.equal(z(zeSlovPostup(r(420), 9)), '\\text{420 miliard} = 420 \\cdot 10^9 = 420\\,000\\,000\\,000 = 4{,}2 \\cdot 10^{11}');
  assert.equal(z(zeSlovPostup(r(35, 10), 9)), '\\text{3,5 miliardy} = 3{,}5 \\cdot 10^9 = 3\\,500\\,000\\,000');
  assert.equal(z(zeSlovPostup(r(2), 6)), '\\text{2 miliony} = 2 \\cdot 10^6 = 2\\,000\\,000');
  assert.equal(z(zeSlovPostup(r(1), 12)), '\\text{1 bilion} = 1 \\cdot 10^{12} = 1\\,000\\,000\\,000\\,000');
  assert.equal(z(zeSlovPostup(r(946, 100), 12)), '\\text{9,46 bilionu} = 9{,}46 \\cdot 10^{12} = 9\\,460\\,000\\,000\\,000');
  assert.equal(slovy(r(8000000000)), '8 miliard');
  assert.equal(slovy(r(10900000)), '10,9 milionu');
  assert.equal(slovy(r(150000000)), '150 milionů');
  assert.deepEqual(prectiSlovy('3,5 miliardy'), { a: r(35, 10), n: 9 });
  assert.deepEqual(prectiSlovy('420 miliard'), { a: r(420), n: 9 });
  assert.deepEqual(prectiSlovy('15 tisíc'), { a: r(15), n: 3 });
  assert.equal(prectiSlovy('3 jablka'), null);
});

test('porovnání a početní operace v tvaru a · 10ⁿ (DUM: příklad 2)', () => {
  const z = (res: ReseniMD) => (overPostup(res, res.zadaniTex), res.zaverTex);
  const v = vedZVstupu;
  assert.equal(z(porovnejVedPostup(v('3,1·10^5'), v('9,8·10^4'))), '3{,}1 \\cdot 10^5 > 9{,}8 \\cdot 10^4');
  assert.equal(z(porovnejVedPostup(v('2,4·10^-3'), v('2,5·10^-3'))), '2{,}4 \\cdot 10^{-3} < 2{,}5 \\cdot 10^{-3}');
  assert.equal(z(porovnejVedPostup(v('45·10^3'), v('4,5·10^4'))), '45 \\cdot 10^3 = 4{,}5 \\cdot 10^4');
  assert.equal(porovnejVedPostup(v('9·10^-4'), v('1·10^-3')).znak, '<');
  assert.equal(z(operaceVedPostup(v('0,000 006'), ':', v('0,000 3'))), '(6 \\cdot 10^{-6}) : (3 \\cdot 10^{-4}) = 2 \\cdot 10^{-2}');
  assert.equal(z(operaceVedPostup(v('0,000 006'), '·', v('0,000 3'))), '(6 \\cdot 10^{-6}) \\cdot (3 \\cdot 10^{-4}) = 1{,}8 \\cdot 10^{-9}');
  assert.equal(z(operaceVedPostup(v('200 000'), ':', v('0,004'))), '(2 \\cdot 10^5) : (4 \\cdot 10^{-3}) = 5 \\cdot 10^7');
  assert.equal(z(operaceVedPostup(v('0,004'), ':', v('200 000'))), '(4 \\cdot 10^{-3}) : (2 \\cdot 10^5) = 2 \\cdot 10^{-8}');
  assert.equal(z(operaceVedPostup(v('3·10^5'), '·', v('4·10^3'))), '(3 \\cdot 10^5) \\cdot (4 \\cdot 10^3) = 1{,}2 \\cdot 10^9');
  // světlo ze Slunce: 1,5 · 10⁸ km : 3 · 10⁵ km/s = 500 s
  assert.equal(z(operaceVedPostup(v('1,5·10^8'), ':', v('3·10^5'))), '(1{,}5 \\cdot 10^8) : (3 \\cdot 10^5) = 5 \\cdot 10^2');
  assert.equal(z(operaceVedPostup(v('3·10^5'), '+', v('4·10^4'))), '3 \\cdot 10^5 + 4 \\cdot 10^4 = 3{,}4 \\cdot 10^5');
  assert.equal(z(operaceVedPostup(v('8·10^9'), '-', v('5·10^9'))), '8 \\cdot 10^9 - 5 \\cdot 10^9 = 3 \\cdot 10^9');
  assert.equal(z(operaceVedPostup(v('1,2·10^6'), '-', v('3·10^5'))), '1{,}2 \\cdot 10^6 - 3 \\cdot 10^5 = 9 \\cdot 10^5');
  assert.throws(() => operaceVedPostup(v('1·10^3'), ':', v('3·10^1')), ChybaMD);
  assert.throws(() => operaceVedPostup(v('1·10^3'), '-', v('3·10^3')), ChybaMD);
});

test('čtení vstupu', () => {
  assert.deepEqual(prectiCislo('45 000 000'), r(45000000));
  assert.deepEqual(prectiCislo('0,000 3'), r(3, 10000));
  assert.deepEqual(prectiCislo('0,000 06'), r(6, 100000));
  assert.deepEqual(prectiCislo('2,488 32'), r(248832, 100000));
  assert.deepEqual(prectiCislo('-32'), r(-32));
  assert.deepEqual(prectiCislo('1.5'), r(3, 2));
  assert.equal(prectiCislo('3 4'), null);
  assert.equal(prectiCislo('abc'), null);
  for (const s of ['3,1 · 10^5', '3,1*10^5', '3,1 . 10^5', '3,1.10^5', '3,1 x 10^5', '3,1×10^5', '3,1·10⁵', '3,1e5', '3.1E+5', '3,1 \\cdot 10^{5}']) {
    assert.deepEqual(prectiVed(s), { a: r(31, 10), n: 5 }, s);
  }
  for (const s of ['7,2 · 10^-3', '7,2·10^(-3)', '7,2·10^{-3}', '7,2·10⁻³', '7,2e-3']) {
    assert.deepEqual(prectiVed(s), { a: r(72, 10), n: -3 }, s);
  }
  assert.deepEqual(prectiVed('10^6'), { a: r(1), n: 6 });
  assert.equal(prectiVed('310000'), null);
  assert.deepEqual(prectiMocninu('2^7'), { zaklad: 2n, n: 7 });
  assert.deepEqual(prectiMocninu('(-2)^5'), { zaklad: -2n, n: 5 });
  assert.deepEqual(prectiMocninu('10^{-3}'), { zaklad: 10n, n: -3 });
  assert.deepEqual(prectiMocninu('2⁷'), { zaklad: 2n, n: 7 });
  assert.equal(prectiMocninu('128'), null);
  assert.equal(nahledVstupu('2^7'), '2^7');
  assert.equal(nahledVstupu('3,1*10^5'), '3{,}1 \\cdot 10^5');
  assert.equal(nahledVstupu('45000000'), '45\\,000\\,000');
  assert.equal(nahledVstupu('??'), null);
});

test('zápis čísel', () => {
  assert.equal(texR(r(12345)), '12\\,345');
  assert.equal(texR(r(1234)), '1234');
  assert.equal(texR(r(1, 100000)), '0{,}000\\,01');
  assert.equal(texR(r(-7, 2)), '-3{,}5');
});

test('náhodné vstupy: postupy platí', () => {
  let s = 7;
  const rnd = (a: number, b: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return a + (s % (b - a + 1));
  };
  for (let i = 0; i < 300; i++) {
    const n = rnd(1, 12);
    const b = rnd(-12, 12);
    overPostup(mocninaPostup(zakladZVstupu(String(b)), n), `${b}^${n}`);
    const x = r(rnd(1, 999), 10 ** rnd(0, 3));
    overPostup(mocninaPostup(zakladZVstupu(texR(x).replace('{,}', ',').replace(/\\,/g, '')), rnd(1, 4)), `${texR(x)}^n`);
    const v1 = { a: r(rnd(10, 99), 10), n: rnd(-9, 12) };
    const v2 = { a: r(rnd(10, 99), 10), n: rnd(-9, 12) };
    overPostup(zTvaruPostup(v1), texVed(v1));
    overPostup(naTvarPostup(r(rnd(1, 99999), 10 ** rnd(0, 8))), 'naTvar');
    overPostup(porovnejVedPostup(v1, v2), 'porovnej');
    overPostup(operaceVedPostup(v1, '·', v2), 'krát');
    overPostup(operaceVedPostup(v1, '+', v2), 'plus');
    const m = rnd(1, 9);
    const k = rnd(1, 9);
    overPostup(pravidloPostup(prectiPravidlo(`${b === 0 ? 2 : Math.abs(b)}^${m + k} : ${b === 0 ? 2 : Math.abs(b)}^${k}`)), 'podíl');
  }
});
