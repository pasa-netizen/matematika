import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaP,
  bezZavorek,
  cestyOperaci,
  hodnotaP,
  postupTextP,
  prectiVyrazP,
  procNe,
  provedNa,
  resP,
  rovnostPostup,
  startModelu,
  texP,
  uzelNa,
  zkontrolujZavorky,
  type ReseniP,
} from './poradi.ts';
import { zl } from './zlomky.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniP, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  let pocet = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
      pocet++;
    }
  }
  assert.ok(pocet > 0, `${co}: nic se neověřilo`);
}

const hodnota = (s: string) => {
  const v = hodnotaP(prectiVyrazP(s));
  return v.c / v.j;
};

test('pořadí operací: příklady ze zdrojů', () => {
  const P: [string, number][] = [
    // Wikipedie, Order of operations
    ['1 + 2 · 3', 7],
    ['(1 + 2) · 3', 9],
    ['1 - 2 · 3^4', -161],
    ['[2 · (3 + 4)] - 5', 9],
    ['(3 + 5)^2', 64],
    ['-3^2', -9],
    ['(-3)^2', 9],
    // Wikipedie (česky), Precedence
    ['8 : 2 · 3', 12],
    ['7 - 2 - 4 + 1', 2],
    ['(4 + 10 : 2) : 9', 1],
    ['(4 + 10/2) : 9', 1],
    // ČNB / Forbes: 8 ÷ 2(2 + 2), násobení se nevynechává
    ['8 : 2 · (2 + 2)', 16],
    // Matematika 7, Celá čísla III
    ['[(2 - 4) · (3 - 5) + 8] · [(2 - 3) · (-4)] - 5', 43],
    // ČT edu, přijímačky 2025: (−3) · (3/4 − 5/6); kolikrát je 16 + 4 větší než √(16 · 4)
    ['(-3) · (3/4 - 5/6)', 0.25],
    ['(16 + 4) : √(16 · 4)', 2.5],
    // G. Stejskalová, Zlomky – přehled
    ['0,4 + 1/4', 0.65],
    ['0,3 · 5/4', 0.375],
    ['0,9 : 1/2', 1.8],
  ];
  for (const [s, v] of P) {
    assert.equal(hodnota(s), v, s);
    overPostup(postupTextP(s), s);
  }
  // 1,3 + 1/6 = 22/15; (1/5 − 2/3) / (−4) = 7/60
  assert.deepEqual(postupTextP('1,3 + 1/6').vysl, zl(22, 15));
  assert.deepEqual(postupTextP('(1/5 - 2/3)/(-4)').vysl, zl(7, 60));
});

test('postup: pořadí kroků a popisy', () => {
  const r = postupTextP('2 + 3 · 4');
  assert.equal(r.kroky.length, 2);
  assert.match(r.kroky[0].popis, /přednost před sčítáním/);
  assert.equal(r.kroky[0].latex, '2 + 3 \\cdot 4 = 2 + 12');
  assert.equal(r.zaverTex, '2 + 3 \\cdot 4 = 14');
  // zleva doprava v jednom řetězu
  const z = postupTextP('12 : 3 · 2');
  assert.match(z.kroky[0].popis, /zleva doprava/);
  assert.match(z.kroky[0].popis, /12 : 3 = 4\$, \$4 \\cdot 2 = 8/);
  // vnořené závorky od vnitřní
  const v = postupTextP('{3 - [5 - (7 + 1)] · 2} · (-5) + 2');
  assert.match(v.kroky[0].popis, /od vnitřní k vnější/);
  assert.equal(v.kroky[0].latex, '\\{3 - [5 - (7 + 1)] \\cdot 2\\} \\cdot (-5) + 2 = \\{3 - [5 - 8] \\cdot 2\\} \\cdot (-5) + 2');
  assert.deepEqual(v.vysl, zl(-43));
  overPostup(v, 'složené závorky');
  // mocnina před násobením
  assert.match(postupTextP('2 · 3^2').kroky[0].popis, /přednost/);
  // zlomková čára jako závorka
  const f = postupTextP('(2 + 4)/(5 - 2)');
  assert.match(f.kroky[0].popis, /Zlomková čára funguje jako závorka/);
  assert.equal(f.zadaniTex, '\\frac{2 + 4}{5 - 2}');
  overPostup(f, 'zlomková čára');
  // odmocnina jako závorka
  assert.match(postupTextP('√(9 + 16) - 2^3 : 4').kroky[0].popis, /Pod odmocninou/);
});

test('různé typy čísel: převod na stejný tvar', () => {
  const des = postupTextP('0,5 + 3/4 · 2');
  assert.equal(des.rez, 'des');
  assert.match(des.kroky[0].popis, /desetinnými čísly/);
  assert.equal(des.zaverTex, '0{,}5 + \\frac{3}{4} \\cdot 2 = 2');
  const zl1 = postupTextP('0,5 + 3/4 · 2', { prevod: 'zlomek' });
  assert.match(zl1.kroky[0].popis, /desetinná čísla na zlomky/);
  assert.deepEqual(zl1.vysl, zl(2));
  overPostup(zl1, 'na zlomky');
  // 1/3 nejde zapsat konečným desetinným číslem
  const t = postupTextP('0,5 + 1/3');
  assert.equal(t.rez, 'zlomek');
  assert.equal(t.zaverTex, '0{,}5 + \\frac{1}{3} = \\frac{5}{6}');
  assert.throws(() => postupTextP('0,5 + 1/3', { prevod: 'des' }), ChybaP);
  // smíšené číslo na nepravý zlomek
  const s = postupTextP('2 1/2 · 0,4 - 1/3');
  assert.match(s.kroky[0].popis, /nepravé zlomky/);
  assert.deepEqual(s.vysl, zl(2, 3));
  overPostup(s, 'smíšené');
  // jen desetinná čísla zůstanou desetinná
  assert.equal(postupTextP('1,2 · (3 - 0,5)').zaverTex, '1{,}2 \\cdot (3 - 0{,}5) = 3');
  assert.equal(postupTextP('(1,2 + 0,3) : 6').zaverTex, '(1{,}2 + 0{,}3) : 6 = 0{,}25');
  // dělení, které nevyjde konečné: zlomek
  assert.equal(postupTextP('1 : 3 + 0,5').zaverTex, '1 : 3 + 0{,}5 = \\frac{5}{6}');
  overPostup(postupTextP('1 : 3 + 0,5'), '1 : 3 + 0,5');
});

test('náhodné výrazy: všechny mezivýpočty platí', () => {
  const vzory = [
    '3 - 2 · (5 - 7)^2 : 4',
    '(-2)^3 - 3^2 · 2 + √49',
    '[1/2 + 1/3 · (2 - 1/2)] : 5/4',
    '0,2 · (1,5 - 0,3)^2 + 1/4',
    '{2 · [3 - (1 - 4)] - 5} : (-7)',
    '(3/4 - 1/2)/(1/2 + 1/4) + 2^2',
    '-(2 - 5)^2 + 10 : (-2)',
    '1 2/3 : (2 - 1/3) · 0,6',
    '(1 - 0,6)/(0,2 · 4) - 1/8',
    '√(0,36) + 0,2^2 · 10',
  ];
  for (const s of vzory) overPostup(postupTextP(s), s);
  for (const s of vzory) overPostup(postupTextP(s, { prevod: 'zlomek' }), `${s} (zlomky)`);
});

test('čtení zápisu a chyby', () => {
  assert.equal(texP(prectiVyrazP('[(2 - 4) * 3 + 8] : 2')), '[(2 - 4) \\cdot 3 + 8] : 2');
  assert.equal(texP(prectiVyrazP('-3^2 + (-3)^2')), '-3^{2} + (-3)^{2}');
  assert.equal(texP(prectiVyrazP('2 1/2 + 1/3')), '2\\frac{1}{2} + \\frac{1}{3}');
  assert.equal(texP(prectiVyrazP('10 000 - 1')), '10\\,000 - 1');
  for (const s of ['2(3 + 4)', '(2 + 3]', '2 + ', '(2 + 3', '2 + 3)', '5 : 0', '√2', '√(-4)', '2 x 3', '()'])
    assert.throws(() => hodnotaP(prectiVyrazP(s)), ChybaP, s);
});

test('model: připravené operace, provedení, proč ne', () => {
  const { u, rez } = startModelu('2 + 3 · 4');
  const cesty = cestyOperaci(u);
  assert.deepEqual(cesty, ['r', 'r.b']);
  // sčítání ještě nejde, násobení ano
  assert.equal(provedNa(u, 'r', rez), null);
  assert.match(procNe(u, 'r'), /Násobení a dělení má přednost/);
  const p = provedNa(u, 'r.b', rez)!;
  assert.equal(texP(p.u), '2 + 12');
  assert.equal(p.det, '3 \\cdot 4 = 12');
  assert.equal(p.nove, 'r.b');
  // zleva doprava
  const z = startModelu('12 : 3 · 2');
  assert.match(procNe(z.u, 'r'), /zleva doprava/);
  // závorka a mocnina
  const m = startModelu('(2 + 3)^2 · 2');
  assert.match(procNe(m.u, 'r.a'), /závorce/);
  assert.match(procNe(m.u, 'r'), /Mocnina má přednost/);
  const p2 = provedNa(m.u, 'r.a.a.v', m.rez)!;
  assert.equal(texP(p2.u), '5^{2} \\cdot 2');
  // výsledek, kolem kterého zmizela závorka, se zvýrazní na místě závorky
  assert.equal(p2.nove, 'r.a.a');
  assert.equal(uzelNa(p2.u, p2.nove)?.t, 'c');
  // klikací značky
  assert.match(texP(m.u, { klik: true }), /\\htmlData\{op=r\}/);
});

test('platí rovnost?', () => {
  const a = rovnostPostup('2 + 3 · 4', '20');
  assert.equal(a.plati, false);
  assert.ok(a.zaverTex.startsWith('\\text{Ne'));
  overPostup(a, 'rovnost ne');
  const b = rovnostPostup('-2^2', '-4');
  assert.equal(b.plati, true);
  assert.ok(b.zaverTex.startsWith('\\text{Ano'));
});

test('doplň závorky', () => {
  assert.equal(bezZavorek('(2 + 3) · 4'), '2 + 3 · 4');
  const cil = zl(20);
  assert.equal(zkontrolujZavorky('2 + 3 · 4', cil, '(2 + 3) * 4').stav, 'spravne');
  assert.equal(zkontrolujZavorky('2 + 3 · 4', cil, '[2 + 3] · 4').stav, 'spravne');
  assert.equal(zkontrolujZavorky('2 + 3 · 4', cil, '2 + (3 · 4)').stav, 'spatne');
  assert.equal(zkontrolujZavorky('2 + 3 · 4', cil, '20').stav, 'spatne');
  assert.equal(zkontrolujZavorky('2 + 3 · 4', cil, '(4 + 3) · 2').stav, 'spatne');
  assert.equal(zkontrolujZavorky('2 + 3 · 4', cil, '(2 + 3 · 4').stav, 'neplatne');
  const r = resP({ typ: 'zavorky', reseni: '(2 + 3) · 4' }).r;
  assert.equal(r.zaverTex, '(2 + 3) \\cdot 4 = 20');
  overPostup(r, 'závorky');
});
