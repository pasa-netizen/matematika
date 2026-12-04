import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaQ,
  hodnotaRozvoje,
  hodnotaU,
  naDesPostupQ,
  opacnePostupQ,
  perNaZlomekPostup,
  porovnejPostupQ,
  prectiQ,
  prectiVypocetQ,
  q,
  resTextQ,
  seradPostupQ,
  texQ,
  zaradPostup,
  type ReseniQ,
} from './racionalni.ts';
import { rozvoj, type Rozvoj } from './prevody.ts';
import { zl, type Zlomek } from './zlomky.ts';
import { generuj } from './generator-racionalni.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Uroven } from './priklad.ts';
import { vyhodnot, zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniQ, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
}

const rovno = (a: Zlomek, c: number, j: number, co: string) => assert.equal(a.c * j, c * a.j, `${co}: ${a.c}/${a.j} ≠ ${c}/${j}`);
const per = (s: string): Rozvoj => q(s).r!;

test('čtení racionálních čísel', () => {
  assert.deepEqual(q('-3/4').v, { c: -3, j: 4 });
  assert.equal(q('−1 1/2').z, 'smisene');
  rovno(q('−1 1/2').v, -3, 2, '−1 1/2');
  rovno(q('-2,5').v, -5, 2, '-2,5');
  assert.equal(q('-2,5').z, 'des');
  assert.equal(q('0,8(3)').z, 'per');
  rovno(q('0,8(3)').v, 5, 6, '0,8(3)');
  rovno(q('-0,(3)').v, -1, 3, '-0,(3)');
  rovno(q(',(6)').v, 2, 3, ',(6)');
  assert.equal(q('7').z, 'cele');
  assert.equal(q('0,5(0)').z, 'des');
  for (const s of ['', 'abc', '3/0', '1 5/4', '2,', '0,(', '--3']) assert.equal(prectiQ(s), null, s);
  assert.equal(texQ(q('-0,8(3)')), '-0{,}8\\overline{3}');
  assert.equal(texQ(q('-1 1/2')), '-1\\frac{1}{2}');
});

test('racionální číslo: podíl dvou celých čísel (Matematika 7, Stejskalová, Wikipedie)', () => {
  // Matematika 7: 14 : 2 = 7; 4 : 5 = 0,8; 8 : 3 = 2,666… ryze periodické; 4229 : 3300 = 1,28151515…
  assert.deepEqual(rozvoj(zl(14, 2)), { zaporne: false, cele: 7, pred: '', perioda: '' });
  assert.deepEqual(rozvoj(zl(4, 5)), { zaporne: false, cele: 0, pred: '8', perioda: '' });
  assert.deepEqual(rozvoj(zl(8, 3)), { zaporne: false, cele: 2, pred: '', perioda: '6' });
  assert.deepEqual(rozvoj(zl(4229, 3300)), { zaporne: false, cele: 1, pred: '28', perioda: '15' });
  rovno(hodnotaRozvoje(per('1,28(15)')), 4229, 3300, '1,28(15)');
  // Stejskalová: 0,5 = 1/2; 0,(3) = 1/3; 16/11 = 1,(45)
  rovno(q('0,5').v, 1, 2, '0,5');
  rovno(q('0,(3)').v, 1, 3, '0,(3)');
  assert.deepEqual(rozvoj(zl(16, 11)), { zaporne: false, cele: 1, pred: '', perioda: '45' });
  // zařazení do oborů: každé přirozené číslo je i celé a racionální
  assert.equal(zaradPostup(q('5'), 'prirozene').ano, true);
  assert.equal(zaradPostup(q('5'), 'racionalni').ano, true);
  assert.equal(zaradPostup(q('0'), 'prirozene').ano, false);
  assert.equal(zaradPostup(q('0'), 'cele').ano, true);
  assert.equal(zaradPostup(q('12/4'), 'cele').ano, true);
  assert.equal(zaradPostup(q('-8/2'), 'prirozene').ano, false);
  assert.equal(zaradPostup(q('-8/2'), 'cele').ano, true);
  assert.equal(zaradPostup(q('-2,5'), 'cele').ano, false);
  assert.equal(zaradPostup(q('0,(3)'), 'racionalni').ano, true);
  for (const [x, o] of [['12/4', 'cele'], ['-8/2', 'prirozene'], ['-2,5', 'racionalni'], ['0,(3)', 'cele'], ['3/4', 'cele']] as const) overPostup(zaradPostup(q(x), o), x);
});

test('opačné číslo (Stejskalová: k 3/8 je −3/8, součet je nula)', () => {
  const r = opacnePostupQ(q('3/8'));
  assert.deepEqual(r.vysl.v, { c: -3, j: 8 });
  overPostup(r, '3/8');
  overPostup(opacnePostupQ(q('-2,5')), '-2,5');
});

test('znaménková pravidla jako u celých čísel (DUM RVP)', () => {
  const v = (s: string) => resTextQ(s).vysl.v;
  rovno(v('4 + (-3)'), 1, 1, '4 + (−3)');
  rovno(v('4 - (-3)'), 7, 1, '4 − (−3)');
  rovno(v('(-4) · (-3)'), 12, 1, '(−4)·(−3)');
  rovno(v('4 · (-3)'), -12, 1, '4·(−3)');
  // „Pro zlomky a desetinná čísla platí stejné znaménkové zásady jako pro čísla celá.“
  rovno(v('(-3/4) · (-2/3)'), 1, 2, '(−3/4)·(−2/3)');
  rovno(v('(-3/4) : 9/8'), -2, 3, '(−3/4) : 9/8');
  rovno(v('-2,5 + 1,75'), -3, 4, '−2,5 + 1,75');
  rovno(v('(-0,4) · (-0,3)'), 3, 25, '(−0,4)·(−0,3)');
  rovno(v('(-1,2) : 0,4'), -3, 1, '(−1,2) : 0,4');
  rovno(v('-5/6 - (-1/4)'), -7, 12, '−5/6 − (−1/4)');
  rovno(v('(-1/2 + 3/4) · (-2/5)'), -1, 10, 'závorka');
  rovno(v('-1/2 + 2/3 - 1/4'), -1, 12, 'řetězec');
  rovno(v('0,5 - 3/4'), -1, 4, 'desetinné a zlomek');
  rovno(v('0,(3) + 1/6'), 1, 2, 'periodické');
  for (const s of ['4 + (-3)', '(-3/4) + 5/6', '-5/6 - (-1/4)', '3,2 - 4,5', '-2,5 + (-1,25)', '(-0,4) · (-0,3)', '(-1,2) : 0,4', '1 : (-0,3)', '(-3/4) : 9/8', '-1 1/2 · 2/3', '0,(3) + 1/6', '0,5 - 3/4', '(-1/2 + 3/4) · (-2/5)', '-1/2 + 2/3 - 1/4', '-0,5 · 4 + 1,2', '2/3 - 1/4', '-[1/2 - (2/3 - 1)] : (-5/6)', '-(-1/2) + 0', '0 · (-3/4)', '(-2,5 - 1,5) : (-0,8) + 0,5 · (-3)']) {
    overPostup(resTextQ(s), s);
  }
});

test('výsledek se zapíše desetinným číslem, jen když se počítá s desetinnými čísly', () => {
  assert.equal(resTextQ('-2,5 + 1,75').desetinne, true);
  assert.equal(resTextQ('-1/2 + 1/4').desetinne, false);
  assert.equal(resTextQ('0,5 - 3/4').desetinne, false);
  // podíl desetinných čísel, který není konečný: zlomek
  const r = resTextQ('1 : (-0,3)');
  assert.equal(r.vysl.z, 'zlomek');
  rovno(r.vysl.v, -10, 3, '1 : (−0,3)');
});

test('chyby v zápisu výpočtu', () => {
  assert.throws(() => prectiVypocetQ('3/4 - -1/2'), ChybaQ);
  assert.throws(() => prectiVypocetQ('(1/2 + 1/3'), ChybaQ);
  assert.throws(() => prectiVypocetQ('1/2 : 0'), ChybaQ);
  assert.throws(() => prectiVypocetQ('(1 + 2)/3'), ChybaQ);
  assert.throws(() => prectiVypocetQ('2 x 3'), ChybaQ);
});

test('porovnání racionálních čísel', () => {
  const z = (a: string, b: string) => porovnejPostupQ(q(a), q(b)).znak;
  assert.equal(z('-2/3', '-3/4'), '>');
  assert.equal(z('-0,5', '-1/3'), '<');
  assert.equal(z('-2,5', '-2,45'), '<');
  assert.equal(z('2/3', '0,67'), '<');
  assert.equal(z('-1 1/2', '-1,5'), '=');
  assert.equal(z('-0,(3)', '-0,3'), '<');
  assert.equal(z('-7', '1/100'), '<');
  assert.equal(z('0', '-0,001'), '>');
  for (const [a, b] of [['-2/3', '-3/4'], ['-0,5', '-1/3'], ['-2,5', '-2,45'], ['2/3', '0,67'], ['-1 1/2', '-1,5'], ['-0,(3)', '-0,3'], ['-7', '1/100'], ['3/5', '5/8']]) overPostup(porovnejPostupQ(q(a), q(b)), `${a} ? ${b}`);
});

test('seřazení racionálních čísel', () => {
  const r = seradPostupQ(['-3/4', '0,5', '-0,7', '1/3', '-1'].map(q));
  assert.deepEqual(r.poradi.map(texQ), ['-1', '-\\frac{3}{4}', '-0{,}7', '\\frac{1}{3}', '0{,}5']);
  overPostup(r, 'seřazení');
  const s = seradPostupQ(['-3/4', '0,5', '-0,7', '1/3', '-1'].map(q), 'sestupne');
  assert.deepEqual(s.poradi.map(texQ), ['0{,}5', '\\frac{1}{3}', '-0{,}7', '-\\frac{3}{4}', '-1']);
  overPostup(s, 'seřazení sestupně');
});

test('periodické číslo na zlomek podle zdrojů (SPŠS Olomouc, UJEP, Rozhledy, Wikipedie)', () => {
  const pripady: [string, number, number][] = [
    // SPŠS Olomouc (O. Holpuch)
    ['0,(12)', 4, 33],
    ['0,00(220)', 11, 4995],
    ['2,0(305)', 4057, 1998],
    ['1,05(28)', 10423, 9900],
    ['0,(5)', 5, 9],
    ['0,(25)', 25, 99],
    ['0,(362)', 362, 999],
    ['0,0(5)', 5, 90],
    ['0,0(25)', 25, 990],
    // UJEP: 0,777… = 7/9; 1,5232323… = 3/2 + 23/990
    ['0,(7)', 7, 9],
    ['1,5(23)', 754, 495],
    ['0,(142857)', 1, 7],
    // Rozhledy (Kučera): 1/3 = 0,(3), 1/6 = 0,1(6); Kučera i UJEP: 1 = 0,(9)
    ['0,(3)', 1, 3],
    ['0,1(6)', 1, 6],
    ['0,(9)', 1, 1],
    // Wikipedie (Repeating decimal)
    ['0,8(36)', 46, 55],
    ['1,23(4)', 1111, 900],
    ['0,3(789)', 631, 1665],
    ['7,4(81)', 823, 110],
    ['0,(012)', 4, 333],
    // Matematika 7
    ['2,(6)', 8, 3],
    ['1,28(15)', 4229, 3300],
    // záporná čísla
    ['-0,8(3)', -5, 6],
    ['-0,(45)', -5, 11],
  ];
  for (const [s, c, j] of pripady) {
    const r = perNaZlomekPostup(per(s));
    rovno(r.vysledek, c, j, s);
    overPostup(r, s);
    // zkouška dělením vrátí původní číslo (kromě periody 9)
    if (s !== '0,(9)') assert.ok(r.kroky.some((k) => k.popis.startsWith('Zkouška')), `${s}: chybí zkouška`);
  }
  // nezávislá kontrola: rozvoj zlomku a zpět
  for (let j = 2; j <= 60; j++) {
    for (let c = 1; c < 3 * j; c++) {
      const roz = rozvoj(zl(c, j));
      if (!roz.perioda || roz.perioda.length > 6) continue;
      rovno(perNaZlomekPostup(roz).vysledek, c, j, `${c}/${j}`);
    }
  }
});

test('zlomek na desetinné číslo se znaménkem', () => {
  const r = naDesPostupQ(zl(-5, 6));
  assert.deepEqual(r.rozvoj, { zaporne: true, cele: 0, pred: '8', perioda: '3' });
  overPostup(r, '−5/6');
  overPostup(naDesPostupQ(zl(-3, 4)), '−3/4');
});

test('kontrola odpovědí: periodické číslo a seřazení', () => {
  const o = { typ: 'periodicke' as const, hodnota: zl(5, 6) };
  assert.equal(zkontrolujOdpoved(o, '0,8(3)').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '0,83').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(o, '0,8(33)').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(o, '0,83(3)').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(o, '5/6').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(o, 'nevím').stav, 'neplatne');
  assert.equal(zkontrolujOdpoved({ typ: 'periodicke', hodnota: zl(-3, 4) }, '-0,75').stav, 'spravne');
  assert.equal(zkontrolujOdpoved({ typ: 'periodicke', hodnota: zl(-2, 3) }, '−0,(6)').stav, 'spravne');
  const s = { typ: 'poradiQ' as const, hodnoty: [zl(-1), zl(-3, 4), zl(1, 3)], texy: ['-1', '-\\frac{3}{4}', '\\frac{1}{3}'] };
  assert.equal(zkontrolujOdpoved(s, '-1; -3/4; 1/3').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(s, '-1; -0,75; 0,(3)').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(s, '-3/4; -1; 1/3').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(s, '-1; -3/4').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(s, '-1, -3/4, 1/3').stav, 'neplatne');
  // záporný zlomek jako odpověď
  assert.equal(zkontrolujOdpoved({ typ: 'zlomek', hodnota: zl(-7, 4) }, '-1 3/4').stav, 'spravne');
  assert.equal(zkontrolujOdpoved({ typ: 'zlomek', hodnota: zl(-7, 4) }, '−7/4').stav, 'spravne');
  assert.equal(zkontrolujOdpoved({ typ: 'zlomek', hodnota: zl(-7, 4) }, '-14/8').stav, 'zkratit');
});

test('výpočet sedí s nezávislým vyhodnocením (náhodné výrazy)', () => {
  const cisla = ['-3/4', '5/6', '-1/2', '2/3', '-2,5', '0,4', '-1,2', '3', '-2', '1 1/2', '0,(3)', '-0,1(6)'];
  const ops = ['+', '-', '·', ':'];
  let seed = 7;
  const nahoda = (n: number) => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed % n;
  };
  for (let i = 0; i < 400; i++) {
    const k = 2 + nahoda(3);
    let s = cisla[nahoda(cisla.length)];
    for (let j = 1; j < k; j++) {
      const c = cisla[nahoda(cisla.length)];
      s += ` ${ops[nahoda(4)]} ${c.startsWith('-') ? `(${c})` : c}`;
    }
    if (nahoda(3) === 0) s = `(${s})`;
    let u;
    try {
      u = prectiVypocetQ(s);
    } catch (e) {
      if (e instanceof ChybaQ) continue;
      throw e;
    }
    const r = resTextQ(s);
    const v = hodnotaU(u);
    assert.equal(r.vysl.v.c * v.j, v.c * r.vysl.v.j, s);
    overPostup(r, s);
    // zadání v LaTeXu vyhodnotí i ověřovač výkladu stejně
    const nezav = vyhodnot(r.zadaniTex.replace(/\\left|\\right/g, '').replace(/\{,\}/g, '.').replace(/(\d+)\.(\d*)\\overline\{(\d+)\}/g, (_m, c, p, o) => `(${hodnotaRozvoje({ zaporne: false, cele: Number(c), pred: p, perioda: o }).c}/${hodnotaRozvoje({ zaporne: false, cele: Number(c), pred: p, perioda: o }).j})`).replace(/\//g, ':'));
    if (nezav) assert.equal(nezav.c * v.j, v.c * nezav.j, `ověřovač: ${s}`);
  }
});

test('generátor: všechny výpočty v postupech platí a postup vede k odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1200; seed++) {
      const p = generuj(u, seed);
      for (const c of p.reseni) overPostup(c.reseni as ReseniQ, p.id);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      assert.ok(texSpravne(p), p.id);
      const o = p.odpoved;
      let vstup: string | null = null;
      if (o.typ === 'zlomek') vstup = o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`;
      else if (o.typ === 'desetinne') vstup = String(o.hodnota.n / 10 ** o.hodnota.d).replace('.', ',');
      else if (o.typ === 'anoNe') vstup = o.ano ? 'ano' : 'ne';
      else if (o.typ === 'porovnani') vstup = o.znak;
      else if (o.typ === 'periodicke') {
        const r = rozvoj(o.hodnota);
        vstup = `${r.zaporne ? '-' : ''}${r.cele}${r.pred || r.perioda ? ',' : ''}${r.pred}${r.perioda ? `(${r.perioda})` : ''}`;
      } else if (o.typ === 'poradiQ') vstup = o.hodnoty.map((z) => (z.j === 1 ? String(z.c) : `${z.c}/${z.j}`)).join('; ');
      assert.ok(vstup !== null, `${p.id}: neznámý typ odpovědi`);
      assert.equal(zkontrolujOdpoved(o, vstup!).stav, 'spravne', `${p.id}: správná odpověď ${vstup} neprošla`);
      if (p.osaQ) assert.ok(p.osaQ.bod.c * p.osaQ.j % p.osaQ.bod.j === 0, `${p.id}: bod není na dílku`);
    }
  }
});

test('generátor: deterministický a kontrolní test má všechny typy', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  const S = SADY.racionalni;
  for (let z = 1; z <= 60; z++) {
    for (const t of S.test) {
      const p = S.generuj(t.u, z * 977, { typ: t.typ });
      assert.ok(p.id.includes(`-${t.typ}-`), `${p.id}: čekal jsem typ ${t.typ}`);
    }
  }
});

test('generátor: desetinné příklady opravdu obsahují desetinné číslo', () => {
  for (let seed = 1; seed <= 800; seed++) {
    for (const typ of ['scitaniDes', 'nasobeniDes']) {
      const p = generuj(2, seed, { typ });
      assert.ok(p.zadaniTex.includes('{,}'), `${p.id}: ${p.zadaniTex}`);
    }
  }
});
