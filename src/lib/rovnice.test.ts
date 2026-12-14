import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jeKorenPostup, prectiRovnici, resRovnici, vzorecPostup, zkontrolujKoren, zkontrolujVzorec, type ReseniRov } from './rovnice.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { mnZUzlu, opacnyMn, soucetMn, type Mn } from './mnohocleny.ts';
import { zl, type Zlomek } from './zlomky.ts';
import { ChybaV } from './vyrazy.ts';

const koren = (z: string) => {
  const r = resRovnici(z, { zkouska: true });
  assert.equal(r.druh, 'jedno', z);
  return r.koren!.c / r.koren!.j;
};

/** Každá rovnice postupu má stejná řešení jako zadání (úpravy byly ekvivalentní). */
function overRetez(r: ReseniRov) {
  const x = r.x;
  for (const [L, P] of r.retez) {
    const d: Mn = soucetMn(L, opacnyMn(P));
    const a = d.find((c) => c.e[x] === 1)?.k ?? zl(0);
    const b = d.find((c) => !Object.keys(c.e).length)?.k ?? zl(0);
    assert.ok(!d.some((c) => (c.e[x] ?? 0) > 1) || r.retez.indexOf([L, P]) < 0, 'zbyla mocnina');
    if (r.druh === 'jedno') {
      assert.notEqual(a.c, 0, `${r.zadaniTex}: v kroku zmizela neznámá`);
      // a · k + b = 0 a kvadratické členy se odečtou
      const k = r.koren!;
      const kv = d.find((c) => c.e[x] === 2)?.k ?? zl(0);
      const h = (z: Zlomek) => z.c / z.j;
      assert.ok(Math.abs(h(kv) * h(k) ** 2 + h(a) * h(k) + h(b)) < 1e-9, `${r.zadaniTex}: krok nemá stejný kořen`);
    } else if (r.druh === 'vse') {
      assert.equal(d.length, 0, `${r.zadaniTex}: krok není rovnost pro všechna čísla`);
    } else {
      assert.ok(a.c === 0 && b.c !== 0 && d.every((c) => !c.e[x] || c.e[x] === 2), `${r.zadaniTex}: krok má řešení`);
    }
  }
  for (const k of r.kroky) {
    for (const t of [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((s) => s.slice(1, -1))]) {
      for (const kon of zkontrolujTex(t)) assert.ok(kon.plati, `${r.zadaniTex}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
    }
  }
}

test('rovnice: příklady ze zdrojů', () => {
  // Hejný, Jirotková a kol. (ÚIV 2010), kap. 2.4
  assert.equal(koren('4(x + 1) = 3x + 7'), 3);
  assert.equal(koren('4x = x + 6 + 6'), 4);
  assert.equal(koren('3(x + 9) - 61 = x'), 17);
  assert.equal(koren('x + (x + 18) = 86'), 34);
  assert.equal(koren('4x + 6 = 34'), 7);
  // Hall (2002) podle Novákové (2013): 5x − x + 2 = 3x + 12
  assert.equal(koren('5x - x + 2 = 3x + 12'), 10);
  // kap. 2.1.4: 21 + 12x = 4(3x − 1) + 25 splní každé číslo, i −4
  const r = resRovnici('21 + 12x = 4(3x - 1) + 25', { zkouska: true });
  assert.equal(r.druh, 'vse');
  assert.equal(r.zaverTex, '\\text{Řešením je každé číslo.}');
  assert.equal(jeKorenPostup('21 + 12x = 4(3x - 1) + 25', '-4').plati, true);
  // FEL ČVUT: a = 0, b ≠ 0 → nemá řešení
  assert.equal(resRovnici('2x + 5 = 2x - 1').druh, 'zadne');
  assert.equal(resRovnici('3(x - 2) = 3x - 6').druh, 'vse');
  // zlomky, desetinná čísla, závorky, druhá mocnina, která se odečte
  assert.equal(koren('x/2 + x/3 = 5'), 6);
  assert.equal(koren('(x + 1)/3 - (x - 1)/2 = 1'), -1);
  assert.equal(koren('0,5x + 1,2 = 3'), 3.6);
  assert.equal(resRovnici('0,5x + 1,2 = 3').korenTex, '3{,}6');
  assert.equal(koren('(x + 3)^2 = x^2 + 15'), 1);
  assert.equal(koren('x(x + 2) = x^2 + 6'), 3);
  assert.equal(koren('7 = 3x - 2'), 3);
  assert.equal(koren('2x + 5 = 5x - 4'), 3);
  assert.equal(koren('-3x = 12'), -4);
  assert.equal(resRovnici('3x = 2').korenTex, '\\frac{2}{3}');
  assert.equal(resRovnici('5 - (2x - 3) = x').korenTex, '\\frac{8}{3}');
  assert.equal(koren('x : 4 = 3'), 12);
  assert.equal(koren('x = 5'), 5);
  assert.equal(koren('5 = x'), 5);
});

test('rovnice: postup', () => {
  const r = resRovnici('4(x + 1) = 3x + 7', { zkouska: true });
  assert.deepEqual(
    r.kroky.map((k) => k.latex),
    [
      '\\begin{aligned} 4(x + 1) &= 3x + 7 \\\\ 4x + 4 &= 3x + 7 \\end{aligned}',
      '\\begin{aligned} 4x + 4 &= 3x + 7 \\quad \\big|\\; -3x \\\\ x + 4 &= 7 \\end{aligned}',
      '\\begin{aligned} x + 4 &= 7 \\quad \\big|\\; -4 \\\\ x &= 3 \\end{aligned}',
      '\\begin{gathered} L = 4 \\cdot (3 + 1) = 4 \\cdot 4 = 16 \\\\ P = 3 \\cdot 3 + 7 = 9 + 7 = 16 \\\\ L = P \\end{gathered}',
    ],
  );
  assert.equal(r.zaverTex, 'x = 3');
  // zlomky: čitatel s dvojčlenem jde do závorky
  assert.match(resRovnici('(x + 1)/3 - (x - 1)/2 = 1').kroky[0].latex!, /2\(x \+ 1\) - 3\(x - 1\) &= 6/);
  // neznámé na stranu, kde jich je víc: koeficient zůstane kladný
  assert.ok(resRovnici('2x + 5 = 5x - 4').kroky.every((k) => !/: \(-/.test(k.latex ?? '')));
});

test('rovnice: chybný zápis', () => {
  assert.throws(() => prectiRovnici('2x + 3'), ChybaV);
  assert.throws(() => prectiRovnici('2x = 3 = 4'), ChybaV);
  assert.throws(() => prectiRovnici('2x + y = 3'), /jednu neznámou/);
  assert.throws(() => prectiRovnici('x^2 = 4'), /lineární/);
  assert.throws(() => prectiRovnici('5 = 2 + 3'), /neznámá/);
  assert.throws(() => prectiRovnici('6/x = 2'), /jmenovatel/);
});

test('rovnice: náhodné rovnice, úpravy jsou ekvivalentní', () => {
  let s = 7;
  const rnd = (a: number, b: number) => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return a + (s % (b - a + 1));
  };
  const nz = (a: number, b: number) => {
    for (;;) {
      const v = rnd(a, b);
      if (v) return v;
    }
  };
  const vzory = [
    () => `${nz(-6, 6)}x + ${rnd(-9, 9)} = ${rnd(-6, 6)}x + ${rnd(-9, 9)}`,
    () => `${nz(-5, 5)}(x + ${rnd(-6, 6)}) = ${rnd(-6, 6)}x - ${rnd(-9, 9)}`,
    () => `${rnd(-9, 9)} - (${nz(1, 5)}x - ${rnd(-6, 6)}) = ${nz(-4, 4)}(x + ${rnd(-3, 3)})`,
    () => `(x + ${rnd(-6, 6)})/${nz(2, 5)} - (x - ${rnd(-6, 6)})/${nz(2, 6)} = ${rnd(-4, 4)}`,
    () => `x/${nz(2, 6)} + ${rnd(-5, 5)} = x/${nz(2, 6)}`,
    () => `0,${nz(1, 9)}x + ${rnd(0, 9)},${rnd(1, 9)} = ${rnd(1, 20)}`,
    () => `(x + ${nz(-5, 5)})^2 = (x - ${nz(-5, 5)})^2`,
    () => `${nz(1, 4)}x(x + ${rnd(-4, 4)}) = ${nz(1, 4)}x^2 + ${rnd(-9, 9)}`,
    () => `${nz(-9, 9)} = ${nz(-5, 5)}x - ${rnd(-9, 9)}`,
  ];
  let n = 0;
  for (let i = 0; i < 2500; i++) {
    const z = vzory[i % vzory.length]().replace(/\+ -/g, '- ').replace(/- -/g, '+ ');
    let r: ReseniRov;
    try {
      r = resRovnici(z, { zkouska: true });
    } catch (e) {
      if (e instanceof ChybaV && /lineární|jednu neznámou/.test(e.message)) continue;
      throw new Error(`${z}: ${(e as Error).message}`);
    }
    overRetez(r);
    if (r.druh === 'jedno') {
      // nezávislá zkouška v JS
      const R = prectiRovnici(z);
      const d = soucetMn(mnZUzlu(R.l), opacnyMn(mnZUzlu(R.p)));
      const k = r.koren!.c / r.koren!.j;
      const val = d.reduce((acc, c) => acc + (c.k.c / c.k.j) * k ** (c.e[R.x] ?? 0), 0);
      assert.ok(Math.abs(val) < 1e-9, `${z}: x = ${k} není kořen`);
      assert.match(r.kroky.at(-1)!.latex!, /L = P/, z);
      n++;
    }
  }
  assert.ok(n > 1500);
});

test('rovnice: kontrola kořene', () => {
  const r = '4(x + 1) = 3x + 7';
  assert.equal(zkontrolujKoren(r, zl(3), '3').stav, 'spravne');
  assert.equal(zkontrolujKoren(r, zl(3), 'x = 3').stav, 'spravne');
  assert.equal(zkontrolujKoren(r, zl(3), 'x=3').stav, 'spravne');
  assert.equal(zkontrolujKoren(r, zl(3), '6/2').stav, 'zkratit');
  assert.equal(zkontrolujKoren(r, zl(3), 'y = 3').stav, 'neplatne');
  assert.equal(zkontrolujKoren(r, zl(3), 'tři').stav, 'neplatne');
  const h = zkontrolujKoren(r, zl(3), '5');
  assert.equal(h.stav, 'spatne');
  assert.match(h.zprava, /levá strana \$24\$ a pravá \$22\$/);
  assert.equal(zkontrolujKoren('3x = 2', zl(2, 3), '2/3').stav, 'spravne');
  assert.equal(zkontrolujKoren('3x = 2', zl(2, 3), '4/6').stav, 'zkratit');
  assert.equal(zkontrolujKoren('0,5x + 1,2 = 3', zl(18, 5), '3,6').stav, 'spravne');
  assert.equal(zkontrolujKoren('-3x = 12', zl(-4), 'x = -4').stav, 'spravne');
  assert.equal(zkontrolujKoren('-3x = 12', zl(-4), '4').stav, 'spatne');
});

test('vzorce: vyjádření neznámé (VŠCHT, pracovní list ZŠ, Hejný)', () => {
  const vyjadri = (z: string, n: string) => vzorecPostup(z, n);
  const plati = (z: string, n: string, ocekavane: string) => {
    const r = vyjadri(z, n);
    assert.equal(zkontrolujVzorec(n, r.vyrazText, ocekavane).stav, 'spravne', `${z} → ${n} = ${r.vyrazTex}, čekáno ${ocekavane}`);
    // vyjádření jde znovu přečíst a postup končí výsledkem
    assert.equal(r.zaverTex, `${n} = ${r.vyrazTex}`);
    return r;
  };
  // VŠCHT Připrav se: s = vt; ρ = m/V; o = 2πr; V = abc; S = ½ef; S = a·v/2; S = (a + c)v/2
  assert.equal(plati('s = vt', 'v', 's/t').vyrazTex, '\\frac{s}{t}');
  assert.equal(plati('s = vt', 't', 's/v').vyrazTex, '\\frac{s}{v}');
  assert.equal(plati('ρ = m/V', 'V', 'm/ρ').vyrazTex, '\\frac{m}{ρ}');
  assert.equal(plati('ρ = m/V', 'm', 'ρ*V').vyrazTex, 'ρV');
  assert.equal(plati('o = 2πr', 'r', 'o/(2π)').vyrazTex, '\\frac{o}{2π}');
  assert.equal(plati('V = abc', 'a', 'V/(bc)').vyrazTex, '\\frac{V}{bc}');
  assert.equal(plati('S = (e*f)/2', 'e', '2S/f').vyrazTex, '\\frac{2S}{f}');
  assert.equal(plati('S = (a*v)/2', 'v', '2S/a').vyrazTex, '\\frac{2S}{a}');
  assert.equal(plati('S = ((a + c)v)/2', 'v', '2S/(a + c)').vyrazTex, '\\frac{2S}{a + c}');
  assert.equal(plati('S = ((a + c)v)/2', 'a', '2S/v - c').vyrazTex, '\\frac{2S}{v} - c');
  assert.equal(plati('S = ((a + c)v)/2', 'c', '2S/v - a').vyrazTex, '\\frac{2S}{v} - a');
  // pracovní list ZŠ: o = 4a, S = ab, o = 2(a + b), o = 2a + 2b
  assert.equal(plati('o = 4a', 'a', 'o/4').vyrazTex, '\\frac{o}{4}');
  assert.equal(plati('S = ab', 'b', 'S/a').vyrazTex, '\\frac{S}{a}');
  assert.equal(plati('o = 2(a + b)', 'b', 'o/2 - a').vyrazTex, '\\frac{o}{2} - a');
  assert.equal(plati('o = 2a + 2b', 'a', '(o - 2b)/2').vyrazTex, '\\frac{o - 2b}{2}');
  // Hejný: c = 4h + 20, za 140 Kč je zásilka 30 g
  const r = vzorecPostup('c = 4h + 20', 'h', { c: '140' });
  assert.equal(r.vyrazTex, '\\frac{c - 20}{4}');
  assert.deepEqual(r.hodnota, zl(30));
  // odečítaná a dělící veličina
  assert.equal(plati('z = p - s', 's', 'p - z').vyrazTex, 'p - z');
  assert.equal(plati('v = s/t', 't', 's/v').vyrazTex, '\\frac{s}{v}');
  assert.equal(plati('p = F/S', 'F', 'p*S').vyrazTex, 'pS');
  // dosazení s desetinnými čísly
  assert.deepEqual(vzorecPostup('s = vt', 't', { s: '7,5', v: '2,5' }).hodnota, zl(3));
  // každý řádek postupu je pro stejná čísla pravdivý vzorec
  for (const [z, n] of [['S = ((a + c)v)/2', 'a'], ['o = 2(a + b)', 'b'], ['ρ = m/V', 'V'], ['c = 4h + 20', 'h'], ['z = p - s', 's']]) {
    const v = vzorecPostup(z, n);
    for (const k of v.kroky) for (const kon of zkontrolujTex(k.latex ?? '')) assert.ok(kon.plati);
    assert.ok(v.retez.length >= 2);
  }
  assert.throws(() => vzorecPostup('S = a*a', 'a'), /víckrát/);
  assert.throws(() => vzorecPostup('S = a^2', 'a'), /neumím/);
});

test('vzorce: kontrola odpovědi', () => {
  assert.equal(zkontrolujVzorec('v', '(2*S)/(a + c)', '2S/(a + c)').stav, 'spravne');
  assert.equal(zkontrolujVzorec('v', '(2*S)/(a + c)', 'v = 2*S/(a+c)').stav, 'spravne');
  assert.equal(zkontrolujVzorec('v', '(2*S)/(a + c)', '2S/a + c').stav, 'spatne');
  assert.equal(zkontrolujVzorec('v', '(2*S)/(a + c)', 'S/(a+c)*2').stav, 'spravne');
  assert.equal(zkontrolujVzorec('v', '(2*S)/(a + c)', 'v = 2S/v').stav, 'spatne');
  assert.equal(zkontrolujVzorec('v', '(2*S)/(a + c)', 'a = 2S/v - c').stav, 'neplatne');
  assert.match(zkontrolujVzorec('t', 's/v', 'v/s', [{ vyraz: 'v/s', zprava: 'obráceně' }]).zprava, /obráceně/);
});
