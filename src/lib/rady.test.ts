import test from 'node:test';
import assert from 'node:assert/strict';
import { dalsiPostup, chybiPostup, vetrelecPostup, vyrazPostup, clenPostup, clenyPostup, dalekyPostup, podlePravidlaPostup, patriPostup, opakovaniPostup, cislicePostup, obrazecPostup, obrazecRadaPostup, pocetObrazce, stejnePostup, prectiRadu, prectiCelouRadu, najdiPravidlo, pokracuj, jeLinearni, pravidloSlovy, resRad, radaText, OBRAZCE, ChybaRad, type DruhObrazce, type ZadaniRad } from './rady.ts';
import { r, textR } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const C = prectiCelouRadu;
const t = (x: { hodnoty: Parameters<typeof textR>[0][] }) => x.hodnoty.map(textR).join('; ').replace(/−/g, '-').replace(/(\d)[\s\u00a0\u202f](?=\d{3}(\D|$))/g, '$1');
const dalsi = (s: string, n = 2) => t(dalsiPostup(C(s), n));

test('další členy (ČŠI, Matematické úlohy pro druhý stupeň, 2.2.2)', () => {
  assert.equal(dalsi('4, 7, 10, 13, 16'), '19; 22');
  assert.equal(dalsi('-8, -3, 2, 7'), '12; 17');
  assert.equal(dalsi('3, 6, 12, 24'), '48; 96');
  assert.equal(dalsi('2, 0, -2, -4'), '-6; -8');
  assert.equal(dalsi('2, 5, 14, 41', 1), '122');
  assert.match(pravidloSlovy(najdiPravidlo(C('2, 5, 14, 41'))!), /vynásob číslem 3 a potom odečti 1/);
});

test('další členy: druhé a třetí mocniny, klesající, zlomky, součet dvou předchozích', () => {
  assert.equal(dalsi('1, 4, 9, 16'), '25; 36');
  assert.equal(dalsi('2, 5, 10, 17'), '26; 37');
  assert.equal(dalsi('1, 3, 6, 10'), '15; 21');
  assert.equal(dalsi('99, 96, 91, 84'), '75; 64');
  assert.equal(dalsi('1, 8, 27, 64'), '125; 216');
  assert.equal(dalsi('9; 3; 1; 1/3'), '1/9; 1/27');
  assert.equal(dalsi('0,5; 1; 1,5'), '2; 2,5');
  assert.equal(dalsi('1, 3, 7, 15'), '31; 63');
  assert.equal(dalsi('1, 1, 2, 3, 5, 8'), '13; 21');
});

test('1, 2, 4, 8, 16, 31 (kruh a tětivy) jednoduché pravidlo nemá', () => {
  assert.throws(() => dalsiPostup(C('1, 2, 4, 8, 16, 31')), ChybaRad);
  assert.throws(() => dalsiPostup(C('1, 5, 2, 9')), ChybaRad);
});

test('vetřelec (ČŠI 2.2.2, úloha 2)', () => {
  const v = (s: string) => t(vetrelecPostup(C(s)));
  assert.equal(v('5, 8, 10, 14, 17'), '10; 11');
  assert.equal(v('-4, -8, -10, -13, -16'), '-8; -7');
  assert.equal(v('2, 6, 18, 60, 162'), '60; 54');
  assert.equal(v('64, 30, 16, 8, 4'), '30; 32');
  assert.equal(v('9; 3; 0; 1/3; 1/9'), '0; 1');
  assert.equal(v('1, 4, 9, 15, 25, 36'), '15; 16');
  assert.throws(() => vetrelecPostup(C('1, 4, 9, 16, 25')), /vetřelec není/);
});

test('chybějící členy', () => {
  const v = (s: string) => t(chybiPostup(prectiRadu(s)));
  assert.equal(v('1, 4, ?, 16, 25'), '9');
  assert.equal(v('3, ?, 11, ?, 19'), '7; 15');
  assert.equal(v('?, 6, 18, 54'), '2');
  assert.equal(v('?, 5, 10, 17, 26'), '2');
  assert.equal(v('?, ?, 10, 13, 16'), '4; 7');
  assert.throws(() => chybiPostup(prectiRadu('1, 4, 9, 16')), /otazníkem/);
  assert.throws(() => chybiPostup(prectiRadu('1, ?, ?, 16')), ChybaRad);
});

test('výraz pro n-tý člen', () => {
  const v = (s: string) => vyrazPostup(C(s)).vyraz;
  assert.equal(v('4, 7, 10, 13'), '3n + 1');
  assert.equal(v('1, 4, 9, 16'), 'n^2');
  assert.equal(v('3, 6, 11, 18'), 'n^2 + 2');
  assert.equal(v('4, 9, 16, 25'), '(n + 1)^2');
  assert.equal(v('2, 6, 12, 20'), 'n(n + 1)');
  assert.equal(v('1, 3, 6, 10'), '(n(n + 1))/2');
  assert.equal(v('99, 96, 91, 84'), '100 - n^2');
  // J. Barton: druhé rozdíly 4, proto 2n²
  assert.equal(v('3, 13, 27, 45, 67'), '2n^2 + 4n - 3');
  assert.throws(() => vyrazPostup(C('3, 6, 12, 24')), /mocniteli/);
});

test('lineární a nelineární řady', () => {
  const lin = (s: string) => jeLinearni(najdiPravidlo(C(s))!);
  assert.ok(lin('8, 13, 18, 23'));
  assert.ok(!lin('8, 13, 20, 29, 40'));
  assert.ok(!lin('3, 6, 12, 24'));
});

test('daleký člen: figurální čísla (ČŠI 2.2.4)', () => {
  assert.equal(t(dalekyPostup(C('1, 4, 9, 16'), 50)), '2500');
  assert.equal(t(dalekyPostup(C('2, 6, 12, 20'), 50)), '2550');
  assert.equal(t(dalekyPostup(C('1, 3, 6, 10'), 50)), '1275');
  assert.equal(pocetObrazce('obdelniky', 6), 42);
  assert.equal(pocetObrazce('trojuhelniky', 6), 21);
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => pocetObrazce('schody', n)), [1, 4, 9, 16, 25, 36]);
});

test('n² je součet prvních n lichých čísel, n(n + 1) součet prvních n sudých', () => {
  let l = 0;
  let s = 0;
  for (let n = 1; n <= 30; n++) {
    l += 2 * n - 1;
    s += 2 * n;
    assert.equal(pocetObrazce('ctverce', n), l);
    assert.equal(pocetObrazce('obdelniky', n), s);
  }
});

test('přírůstky obrazců odpovídají skutečným rozdílům', () => {
  for (const [d, o] of Object.entries(OBRAZCE)) for (let n = 2; n < 12; n++) assert.equal(textR(clenPostup(o.prirustek.includes('n') ? o.prirustek : `${o.prirustek} + 0n`, n).hodnoty[0]), String(pocetObrazce(d as DruhObrazce, n) - pocetObrazce(d as DruhObrazce, n - 1)), d);
});

test('PISA Jabloně: 1–5 a rovnost pro n = 8', () => {
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => pocetObrazce('jablone', n)), [1, 4, 9, 16, 25]);
  assert.deepEqual([1, 2, 3, 4, 5].map((n) => pocetObrazce('jablone', n, true)), [8, 16, 24, 32, 40]);
  assert.equal(pocetObrazce('jablone', 8), pocetObrazce('jablone', 8, true));
  assert.equal(stejnePostup().tex, '8');
  assert.equal(t(obrazecRadaPostup('jablone', 3, 2, true)), '32; 40');
});

test('řada podle pravidla a podle výrazu', () => {
  assert.equal(t(podlePravidlaPostup(r(2), r(3), r(-1), 4)), '2; 5; 14; 41');
  assert.equal(t(clenyPostup('n^2 - 1', 5)), '0; 3; 8; 15; 24');
  assert.throws(() => clenyPostup('x^2'), ChybaRad);
});

test('patří číslo do řady?', () => {
  assert.equal(patriPostup('n^2 + 2', r(123)).n, 11);
  assert.equal(patriPostup('n^2 + 2', r(100)).n, null);
  assert.equal(patriPostup('3n + 1', r(100)).n, 33);
  assert.equal(patriPostup('3n + 1', r(200)).n, null);
  assert.equal(patriPostup('n + 3', r(3)).n, null);
  assert.equal(patriPostup('(n(n + 1))/2', r(55)).n, 10);
  assert.equal(patriPostup('n(n + 1)', r(100)).n, null);
  // porovnání s hrubou silou
  for (const v of ['n^2', 'n^2 - 3', '2n^2 + 1', '5n - 2', 'n(n + 1)', '100 - n^2', 'n + 4', '-3n + 50']) {
    const h = Array.from({ length: 120 }, (_, i) => textR(clenPostup(v, i + 1).hodnoty[0]));
    for (let x = -20; x <= 100; x++) assert.equal(patriPostup(v, r(x)).n, h.indexOf(textR(r(x))) + 1 || null, `${v} ${x}`);
  }
});

test('poslední číslice mocnin (ČŠI 2.2.2, úloha 5) a hrubá síla', () => {
  for (const [z, n, c] of [[2, 83, 8], [2, 84, 6], [2, 85, 2], [2, 86, 4], [7, 83, 3], [7, 84, 1], [7, 85, 7], [7, 86, 9], [4, 17, 4], [4, 18, 6], [9, 105, 9], [9, 106, 1]]) assert.equal(cislicePostup(z, n).tex, String(c));
  for (let z = 0; z < 25; z++) for (let n = 1; n < 14; n++) assert.equal(cislicePostup(z, n).tex, String(BigInt(z) ** BigInt(n) % 10n));
});

test('opakující se vzor', () => {
  const v = ['a', 'b', 'c'];
  for (let n = 1; n < 40; n++) assert.equal(opakovaniPostup(v, n).co, v[(n - 1) % 3]);
});

test('pravidlo z náhodných řad vždy pokračuje správně', () => {
  for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -2; c <= 5; c++) {
    const f = (n: number) => r(a * n * n + b * n + c);
    const cl = [1, 2, 3, 4, 5].map(f);
    const p = najdiPravidlo(cl)!;
    assert.deepEqual(pokracuj(cl, p, 2).map(textR), [1, 2, 3, 4, 5, 6, 7].map(f).map(textR), `${a} ${b} ${c}`);
  }
});

test('čtení zápisu', () => {
  for (const s of ['1, 4, 9, 16', '1,4,9,16', '1 4 9 16', '1; 4; 9; 16; …', '1, 4, 9, 16, ...']) assert.equal(radaText(prectiRadu(s)), '1, 4, 9, 16, …');
  assert.equal(radaText(prectiRadu('0,5; 1; 1,5')), '0,5; 1; 1,5; …');
  assert.throws(() => prectiRadu('1, x2'), ChybaRad);
  assert.throws(() => prectiRadu('1/0, 2'), /nula/);
  assert.throws(() => prectiRadu(''), ChybaRad);
});

const json = (_: string, x: unknown) => (typeof x === 'bigint' ? Number(x) : x);

test('všechny rovnosti v postupech platí', () => {
  const z: ZadaniRad[] = [
    ...['4, 7, 10, 13, 16', '3, 6, 12, 24', '1, 4, 9, 16', '99, 96, 91, 84', '1, 8, 27, 64', '3, 10, 29, 66', '2, 5, 14, 41', '1, 1, 2, 3, 5', '9; 3; 1; 1/3', '5; 5,5; 6; 6,5', '-1, -4, -9, -16', '2, -6, 18, -54'].map((rada): ZadaniRad => ({ typ: 'dalsi', rada })),
    ...['1, 4, ?, 16, 25', '3, ?, 11, ?, 19', '?, 6, 18, 54', '?, 5, 10, 17, 26', '40, 34, ?, 22'].map((rada): ZadaniRad => ({ typ: 'chybi', rada })),
    ...['5, 8, 10, 14, 17', '64, 30, 16, 8, 4', '1, 4, 9, 15, 25, 36', '4, 5, 8, 11, 14'].map((rada): ZadaniRad => ({ typ: 'vetrelec', rada })),
    ...['4, 7, 10, 13', '20, 17, 14', '3, 6, 11, 18', '2, 8, 18, 32', '2, 6, 12, 20', '1, 3, 6, 10', '3, 13, 27, 45, 67', '4, 9, 16, 25', '99, 96, 91, 84', '2, 9, 28, 65', '5, 10, 15'].map((rada): ZadaniRad => ({ typ: 'vyraz', rada })),
    { typ: 'daleky', rada: '2, 5, 10, 17', n: 50 },
    { typ: 'cleny', vyraz: 'n^2 - 1' },
    { typ: 'clen', vyraz: '2n^2 + 1', n: 12 },
    { typ: 'pravidlo', prvni: '2', krat: '3', plus: '-1' },
    { typ: 'patri', vyraz: 'n^2 + 2', cislo: '123' },
    { typ: 'patri', vyraz: 'n^2 + 2', cislo: '100' },
    { typ: 'patri', vyraz: '3n + 1', cislo: '200' },
    { typ: 'patri', vyraz: '(n(n + 1))/2', cislo: '55' },
    { typ: 'opakovani', vzor: ['a', 'b', 'c'], n: 50 },
    { typ: 'cislice', zaklad: 27, n: 84 },
    { typ: 'stejne' },
    ...(Object.keys(OBRAZCE) as DruhObrazce[]).flatMap((druh): ZadaniRad[] => [{ typ: 'obrazec', druh }, { typ: 'obrazec', druh, n: 20 }, { typ: 'obrazec', druh, pocet: pocetObrazce(druh, 9) }, { typ: 'obrazecRada', druh }]),
    { typ: 'obrazec', druh: 'jablone', druha: true, n: 12 },
    { typ: 'obrazec', druh: 'ramecek', druha: true },
  ];
  let pocet = 0;
  for (const y of z) {
    const { r: v, titulek } = resRad(y);
    assert.ok(v.kroky.length >= 2 && titulek[0]);
    const cely = JSON.stringify(v, json) + titulek.join(' ');
    assert.doesNotMatch(cely, /undefined|NaN|\[object/, JSON.stringify(y));
    for (const k of v.kroky) {
      for (const l of [k.latex ?? '', ...[...k.popis.matchAll(/\$([^$]+)\$/g)].map((m) => m[1])]) for (const c of zkontrolujTex(l)) {
        assert.ok(c.plati, `${JSON.stringify(y)}: ${l}`);
        pocet++;
      }
    }
    assert.ok(v.zaverTex!.endsWith(v.tex) || y.typ === 'obrazec' || y.typ === 'patri', v.zaverTex);
  }
  assert.ok(pocet > 200, String(pocet));
});
