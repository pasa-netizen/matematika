import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  celaOdmocnina,
  cisloM,
  dolniOdhad,
  hodnotaUM,
  mocninaPostup,
  odhadMocninyPostup,
  odmocninaPostup,
  porovnejPostupM,
  prectiVyrazM,
  resM,
  texUM,
  vypocetPostupM,
  ChybaM,
  type ReseniM,
  type ZadaniM,
} from './mocniny.ts';
import { texD } from './desetinna.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniM, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
}

const hodnota = (r: ReseniM) => (r.vysl ? r.vysl.c / r.vysl.j : NaN);

test('druhá a třetí mocnina: příklady ze zdrojů', () => {
  // [zapis, n, výsledek] – Nová škola, matematik.cz, sbírka londynska.cz
  const P: [string, number, number][] = [
    ['3', 2, 9],
    ['5', 3, 125],
    ['4', 3, 64],
    ['0,3', 2, 0.09],
    ['0,2', 2, 0.04],
    ['0,04', 2, 0.0016],
    ['0,03', 2, 0.0009],
    ['30', 2, 900],
    ['400', 2, 160000],
    ['50', 2, 2500],
    ['5000', 2, 25000000],
    ['31,4', 2, 985.96],
    ['3,1', 2, 9.61],
    ['7,2', 2, 51.84],
    ['13,8', 2, 190.44],
    ['0,2', 3, 0.008],
    ['-3', 2, 9],
    ['-4', 2, 16],
    ['-1', 3, -1],
    ['-4', 3, -64],
    ['2/3', 2, 4 / 9],
    ['1/5', 2, 1 / 25],
  ];
  for (const [x, n, v] of P) {
    const r = mocninaPostup(cisloM(x), n);
    overPostup(r, `${x}^${n}`);
    assert.ok(Math.abs(hodnota(r) - v) < 1e-12, `${x}^${n} = ${hodnota(r)}, čekám ${v}`);
  }
  // −4² = −16, ale (−4)² = 16
  assert.equal(hodnota(mocninaPostup(cisloM('-4'), 2, { bezZavorky: true })), -16);
  assert.equal(mocninaPostup(cisloM('-4'), 2, { bezZavorky: true }).zaverTex, '-4^2 = -16');
  assert.equal(mocninaPostup(cisloM('-4'), 2).zaverTex, '(-4)^2 = 16');
  // zlomek v závorce, smíšené číslo
  assert.equal(mocninaPostup(cisloM('2/3'), 2).zaverTex, '\\left(\\frac{2}{3}\\right)^2 = \\frac{4}{9}');
  assert.equal(mocninaPostup(cisloM('1 1/2'), 2).zaverTex, '\\left(1\\frac{1}{2}\\right)^2 = \\frac{9}{4} = 2\\frac{1}{4}');
  // desetinné číslo: dvojnásobek desetinných míst, nuly na konci se vynechají
  assert.equal(mocninaPostup(cisloM('0,50'), 2).zaverTex, '0{,}50^2 = 0{,}25');
  assert.equal(mocninaPostup(cisloM('1,2'), 3).zaverTex, '1{,}2^3 = 1{,}728');
});

test('druhá odmocnina: příklady ze zdrojů', () => {
  // sbírka londynska.cz (kladná hodnota), matematik.cz
  const P: [string, number][] = [
    ['16', 4],
    ['36', 6],
    ['144', 12],
    ['400', 20],
    ['1600', 40],
    ['160000', 400],
    ['16000000', 4000],
    ['4900', 70],
    ['1210000', 1100],
    ['0,49', 0.7],
    ['0,0049', 0.07],
    ['0,000049', 0.007],
    ['0,36', 0.6],
    ['0,09', 0.3],
    ['0,0064', 0.08],
    ['1,21', 1.1],
    ['0,000225', 0.015],
    ['9/16', 3 / 4],
    ['144/225', 12 / 15],
    ['0', 0],
    ['1764', 42],
    ['12,25', 3.5],
  ];
  for (const [x, v] of P) {
    const r = odmocninaPostup(cisloM(x));
    overPostup(r, `√${x}`);
    assert.ok(Math.abs(hodnota(r) - v) < 1e-12, `√${x} = ${hodnota(r)}, čekám ${v}`);
  }
  // ze záporného čísla neexistuje
  const z = odmocninaPostup(cisloM('-4'));
  assert.equal(z.vysl, null);
  assert.ok(z.zaverTex.includes('neexistuje'));
  // smíšené číslo a nezkrácený zlomek
  assert.equal(odmocninaPostup(cisloM('2 1/4')).zaverTex, '\\sqrt{2\\frac{1}{4}} = \\frac{3}{2} = 1\\frac{1}{2}');
  assert.equal(odmocninaPostup(cisloM('8/18')).zaverTex, '\\sqrt{\\frac{8}{18}} = \\frac{2}{3}');
});

test('odhad odmocniny: mezi kterými čísly leží a zaokrouhlení', () => {
  // √40 leží mezi 6 a 7 (skrblik.cz), √50 mezi 7 a 8, √20 mezi 4 a 5
  assert.deepEqual(odmocninaPostup(cisloM('40')).mezi, [6, 7]);
  assert.deepEqual(odmocninaPostup(cisloM('50')).mezi, [7, 8]);
  assert.deepEqual(odmocninaPostup(cisloM('20')).mezi, [4, 5]);
  assert.deepEqual(odmocninaPostup(cisloM('0,35')).mezi, [0.5, 0.6]);
  // zaokrouhlení porovnáme s Math.sqrt: √2 = 1,414…, √50 = 7,071…, √7 = 2,645…, √336 = 18,330…
  const P: [string, number, string][] = [
    ['2', 2, '1{,}41'],
    ['50', 1, '7{,}1'],
    ['50', 2, '7{,}07'],
    ['7', 2, '2{,}65'],
    ['26', 1, '5{,}1'],
    ['336', 2, '18{,}33'],
    ['0,35', 2, '0{,}59'],
    ['0,9', 2, '0{,}95'],
    ['20', 0, '4'],
    ['20', 1, '4{,}5'],
    ['6,1', 2, '2{,}47'],
    ['8763', 1, '93{,}6'],
  ];
  for (const [x, r, v] of P) {
    const res = odmocninaPostup(cisloM(x), { zaokrouhlit: r });
    overPostup(res, `√${x} na ${r}`);
    assert.equal(texD(res.priblizne!), v, `√${x}`);
    const presne = Math.sqrt(Number(x.replace(',', '.')));
    assert.equal(Math.round(presne * 10 ** r) / 10 ** r, res.priblizne!.n / 10 ** res.priblizne!.d, `√${x} podle Math.sqrt`);
  }
  // dolní odhad: největší L s L² ≤ v · 10^(2k)
  assert.equal(dolniOdhad({ c: 2, j: 1 }, 3), 1414);
  assert.equal(dolniOdhad({ c: 50, j: 1 }, 0), 7);
  assert.equal(celaOdmocnina(1764), 42);
  assert.equal(celaOdmocnina(50), null);
});

test('odhad mocniny zaokrouhlením základu', () => {
  const r = odhadMocninyPostup(cisloM('4,8'), 2, 0);
  overPostup(r, '4,8²');
  assert.equal(r.zaverTex, '4{,}8^2 \\doteq 5^2 = 25');
  assert.equal(texD(r.priblizne!), '25');
  assert.equal(odhadMocninyPostup(cisloM('31,4'), 2, -1).zaverTex, '31{,}4^2 \\doteq 30^2 = 900');
  assert.equal(odhadMocninyPostup(cisloM('2,9'), 3, 0).zaverTex, '2{,}9^3 \\doteq 3^3 = 27');
});

test('výpočty s mocninami a odmocninami (sbírka londynska.cz)', () => {
  const P: [string, number][] = [
    ['(-3)^2 - 2^2 + (-5)^2 - (-4)^2', 14],
    ['(-4)^2 · 3^2 - (-5)^2 · (-2)^2', 44],
    ['(9^2 - 8^2) - (7^2 - 6^2)', 4],
    ['10^2 - 8^2 - 7^2 + 5^2 + 4^2', 28],
    ['3 · 5^2', 75],
    ['-4 · 2^2', -16],
    ['(-6)^2 · 2', 72],
    ['-5^2 · 7', -175],
    ['-2 · (-5)^2', -50],
    ['(8 - 6)^2', 4],
    ['(16 - 19)^2', 9],
    ['√(4 + 12)', 4],
    ['√25 + √81', 14],
    ['√169 - √225', -2],
    ['√(9 · 4)', 6],
    ['√9 · √4', 6],
    ['√0,16 · 9', 3.6],
    ['20 · 0,1^2', 0.2],
    ['-9 · 0,4^2', -1.44],
    ['(-11)^2 · 0,5', 60.5],
    ['4 · √1600', 160],
    ['(√3600 + 5)^2 - 3600', 625],
    ['64 · 2^2', 256],
  ];
  for (const [zapis, v] of P) {
    const r = vypocetPostupM(prectiVyrazM(zapis));
    overPostup(r, zapis);
    assert.ok(Math.abs(hodnota(r) - v) < 1e-12, `${zapis} = ${hodnota(r)}, čekám ${v}`);
  }
  // −3² je minus mocnina, (−3)² mocnina záporného čísla
  assert.equal(texUM(prectiVyrazM('-3^2')), '-3^2');
  assert.equal(hodnotaUM(prectiVyrazM('-3^2')).c, -9);
  assert.equal(hodnotaUM(prectiVyrazM('(-3)²')).c, 9);
  assert.equal(texUM(prectiVyrazM('sqrt(0,49)')), '\\sqrt{0{,}49}');
  assert.throws(() => vypocetPostupM(prectiVyrazM('√50 + 1')), ChybaM);
  assert.throws(() => vypocetPostupM(prectiVyrazM('√(-4)')), ChybaM);
  assert.throws(() => prectiVyrazM('3^'), ChybaM);
});

test('porovnání (sbírka londynska.cz: √16 > √4 …)', () => {
  const P: [string, string, string][] = [
    ['√50', '7', '>'],
    ['√50', '7,1', '<'],
    ['√0,5', '0,5', '>'],
    ['√16', '5', '<'],
    ['√0,36', '0,06', '>'],
    ['√0,0121', '0,11', '='],
    ['√80', '9', '<'],
    ['√47', '7', '<'],
    ['√0,7', '√0,07', '>'],
    ['(-9)^2', '9^2', '='],
    ['-6^2', '6^2', '<'],
    ['-3', '√2', '<'],
  ];
  for (const [a, b, z] of P) {
    const r = porovnejPostupM(prectiVyrazM(a), prectiVyrazM(b));
    overPostup(r, `${a} ? ${b}`);
    assert.equal(r.znak, z, `${a} ? ${b}`);
  }
});

test('resM: všechny typy zadání a titulky', () => {
  const Z: ZadaniM[] = [
    { typ: 'mocnina', x: '1,2', n: 2 },
    { typ: 'odmocnina', x: '50', zaokrouhlit: 1 },
    { typ: 'mezi', x: '50' },
    { typ: 'odhad', x: '4,8', n: 2, rad: 0 },
    { typ: 'vypocet', zapis: '3^2 + 4^2' },
    { typ: 'porovnej', a: '√50', b: '7' },
  ];
  for (const z of Z) {
    const { r, titulek } = resM(z);
    overPostup(r, JSON.stringify(z));
    assert.ok(titulek.length >= 2);
  }
  assert.throws(() => resM({ typ: 'mocnina', x: 'abc', n: 2 }), ChybaM);
});
