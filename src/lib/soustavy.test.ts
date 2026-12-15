import { test } from 'node:test';
import assert from 'node:assert/strict';
import { graficka, jeReseniPostup, nahledDvojice, prectiDvojici, prectiSoustavu, resSoustavu, splnuje, vyresLin, zakladniTvar, zkontrolujDvojici, type MetodaS, type ReseniS } from './soustavy.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { ChybaV } from './vyrazy.ts';
import { zl, type Zlomek } from './zlomky.ts';

const METODY: MetodaS[] = ['dosazovaci', 'scitaci', 'srovnavaci', 'graficka'];

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniS, co: string): void {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
  const vse = JSON.stringify(r.kroky);
  assert.ok(!/NaN|undefined|Infinity|\[object|\+ -|- -|\{-0\}|(?<![\d,}])1[xy](?![\d])|\b0[xy]\b/.test(vse), `${co}: ${vse.slice(0, 400)}`);
}

const q = (z: Zlomek) => `${z.c}/${z.j}`;

function res(r1: string, r2: string, ocek: [number, number] | 'zadne' | 'nekonecne') {
  const S = prectiSoustavu(r1, r2);
  for (const m of METODY) {
    const r = resSoustavu(S, m);
    overPostup(r, `${r1}; ${r2} (${m})`);
    if (Array.isArray(ocek)) {
      assert.equal(r.druh, 'jedno', `${r1}; ${r2} (${m})`);
      assert.equal(q(r.x!), q(zl(ocek[0])), `${r1}; ${r2} (${m}) x`);
      assert.equal(q(r.y!), q(zl(ocek[1])), `${r1}; ${r2} (${m}) y`);
      assert.match(r.zaverTex, new RegExp(`= \\[${ocek[0]};\\\\ ${ocek[1]}\\]$`));
      const z = r.kroky.at(-1) as { plati?: boolean[] };
      assert.deepEqual(z.plati, [true, true], `${m}: zkouška`);
    } else assert.equal(r.druh, ocek, `${r1}; ${r2} (${m})`);
  }
}

test('soustavy: příklady ze zdrojů', () => {
  // Math & Stats, ESF MU
  res('4x + 2y = 10', '3x - 2y = 4', [2, 1]);
  res('2x + y = 1', 'x - 2y = 8', [2, -3]);
  res('3x - 2y = 2', '7x + 3y = 43', [4, 5]);
  // v letáku je x = −2, správně (ověřeno dosazením) x = 2, y = −3
  res('4x + 3y = -1', '5x + 2y = 4', [2, -3]);
  // Kliner: beran (Matematika v devíti knihách), Bháskara II.
  res('5x + 45 = y', '7x + 3 = y', [21, 150]);
  res('x + 100 = 2(y - 100)', 'y + 10 = 6(x - 10)', [40, 170]);
  // VŠB, Matematika s radostí
  res('x + y = -1', 'x - y = 5', [2, -3]);
  res('2x + y = 2', 'x + 2y = 7', [-1, 4]);
  res('2x + 3y = -2', '3x - 2y = 10', [2, -2]);
  res('4x - 3y = -3', 'x + 2y = 13', [3, 5]);
  res('2x + 5y = 7', '-4x - 3y = 7', [-4, 3]);
  res('-x + 2y = 6', '2x + 3y = 2', [-2, 2]);
  res('2x - y = -1', '4x - y = 1', [1, 3]);
  res('2x + 3y = 0', '3x + 2y = 5', [3, -2]);
  res('3x - y = 1', '2x - y = -1', [2, 5]);
  res('2x + 3y = 4', '4x + 6y = 9', 'zadne');
  // nekonečně mnoho řešení, zápis jinak než v základním tvaru
  res('y = 2x - 1', '4x - 2y = 2', 'nekonecne');
  res('x + y = 5', '2x + 2y = 10', 'nekonecne');
  res('x - y = 1', 'y = x + 3', 'zadne');
});

test('soustavy: základní tvar a výsledky v různých zápisech', () => {
  const S = prectiSoustavu('2(x - y) + 3 = x + 4', 'x/2 + y/3 = 3');
  assert.deepEqual(zakladniTvar(S).lin.map((L) => [L.a.c, L.b.c, L.c.c]), [[1, -2, 1], [3, 2, 18]]);
  for (const m of METODY) {
    const r = resSoustavu(S, m);
    overPostup(r, m);
    assert.equal(q(r.x!), '19/4');
    assert.equal(q(r.y!), '15/8');
  }
  // desetinná čísla: výsledek desetinně
  const D = prectiSoustavu('0,5a + b = 4', 'a - b = 0,5');
  assert.deepEqual(D.nez, ['a', 'b']);
  for (const m of METODY) {
    const r = resSoustavu(D, m);
    overPostup(r, m);
    assert.equal(r.zaverTex, '[a;\\ b] = [3;\\ 2{,}5]');
  }
  // všechna čísla dělitelná: rovnice se zjednoduší
  const G = zakladniTvar(prectiSoustavu('2x + 4y = 3x - 10', 'x = y'));
  assert.deepEqual(G.lin.map((L) => [L.a.c, L.b.c, L.c.c]), [[-1, 4, -10], [1, -1, 0]]);
});

test('soustavy: chybné zadání', () => {
  const chyba = (a: string, b: string, re: RegExp) => assert.throws(() => prectiSoustavu(a, b), (e: unknown) => e instanceof ChybaV && re.test(e.message));
  chyba('x + 2 = 5', '2x = 6', /jen jedna neznámá/);
  chyba('x + y = 5', 'x + z = 2', /dvě neznámé/);
  chyba('x^2 + y = 5', 'x - y = 1', /není lineární/);
  chyba('xy = 6', 'x - y = 1', /není lineární/);
  chyba('x + y < 5', 'x - y = 1', /ne nerovnice/);
  chyba('x + y', 'x - y = 1', /rovnítko/);
  chyba('x + y = x + y + 1', 'x - y = 1', /odečtou/);
});

test('soustavy: náhodné soustavy, všechny metody souhlasí s přesným řešením', () => {
  let s = 12345;
  const r0 = (a: number, b: number) => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return a + (s % (b - a + 1));
  };
  for (let i = 0; i < 400; i++) {
    const a1 = r0(-6, 6), b1 = r0(-6, 6), a2 = r0(-6, 6), b2 = r0(-6, 6);
    if ((!a1 && !b1) || (!a2 && !b2)) continue;
    const c1 = r0(-20, 20), c2 = r0(-20, 20);
    const cl = (k: number, x: string, prvni: boolean) => {
      if (!k) return '';
      const t = `${Math.abs(k) === 1 ? '' : Math.abs(k)}${x}`;
      return prvni ? (k < 0 ? `-${t}` : t) : k < 0 ? ` - ${t}` : ` + ${t}`;
    };
    const t = (a: number, b: number, c: number) => `${cl(a, 'x', true)}${cl(b, 'y', !a)} = ${c}`;
    let S;
    try {
      S = prectiSoustavu(t(a1, b1, c1), t(a2, b2, c2));
    } catch {
      continue;
    }
    const L = zakladniTvar(S).lin;
    const ex = vyresLin(L[0], L[1]);
    for (const m of METODY) {
      const r = resSoustavu(S, m);
      overPostup(r, `${t(a1, b1, c1)}; ${t(a2, b2, c2)} (${m})`);
      assert.equal(r.druh, ex.druh, `${t(a1, b1, c1)}; ${t(a2, b2, c2)} (${m})`);
      if (ex.druh === 'jedno') {
        assert.equal(q(r.x!), q(ex.x!));
        assert.equal(q(r.y!), q(ex.y!));
        assert.ok(splnuje(S.r[0], S.nez, r.x!, r.y!) && splnuje(S.r[1], S.nez, r.x!, r.y!));
      }
    }
  }
});

test('soustavy: graf má obě přímky, body z tabulek na nich a průsečík', () => {
  const r = graficka(prectiSoustavu('2x + y = 1', 'x - y = 2'));
  const g = r.graf!;
  assert.deepEqual(g.prusecik, [1, -1]);
  for (const [x, y, i] of g.body!) {
    const p = g.primky[i];
    assert.equal(p.a * x + p.b * y, p.c);
    assert.ok(x >= g.x[0] && x <= g.x[1] && y >= g.y[0] && y <= g.y[1]);
  }
  const rov = graficka(prectiSoustavu('y = 2x + 1', '2x - y = 3'));
  assert.equal(rov.druh, 'zadne');
  assert.match(rov.kroky.at(-1)!.popis, /rovnoběžné/);
  const svisla = graficka(prectiSoustavu('x = 3', 'x + y = 5'));
  assert.equal(svisla.zaverTex, '[x;\\ y] = [3;\\ 2]');
});

test('soustavy: je dvojice řešením?', () => {
  const S = prectiSoustavu('x + y = 5', 'x - y = 1');
  assert.equal(jeReseniPostup(S, zl(3), zl(2)).plati, true);
  const r = jeReseniPostup(S, zl(4), zl(1));
  assert.equal(r.plati, false);
  assert.match(r.kroky[1].popis, /jen první rovnici/);
});

test('soustavy: čtení a kontrola odpovědi', () => {
  const ok = (s: string) => {
    const r = prectiDvojici(s) as { x: Zlomek; y: Zlomek };
    assert.ok(r && 'x' in r, s);
    return `${q(r.x)} ${q(r.y)}`;
  };
  for (const s of ['[2; -3]', '2; -3', '(2; −3)', 'x = 2, y = -3', 'y = -3; x = 2', 'x=2 a y=-3', '[x; y] = [2; -3]', 'K = {[2; -3]}', '2, -3']) assert.equal(ok(s), '2/1 -3/1', s);
  assert.equal(ok('[1,5; 2/3]'), '3/2 2/3');
  assert.ok('chyba' in (prectiDvojici('2,5,3') as object));
  assert.deepEqual(prectiDvojici('nemá řešení'), { slovy: 'zadne' });
  assert.equal(nahledDvojice('x = 2, y = -3'), '[x;\\ y] = [2;\\ -3]');

  const o = { x: zl(2), y: zl(-3), nez: ['x', 'y'] as [string, string], soustava: ['2x + y = 1', 'x - 2y = 8'] as [string, string] };
  assert.equal(zkontrolujDvojici(o, '[2; -3]').stav, 'spravne');
  assert.equal(zkontrolujDvojici(o, 'y = -3, x = 2').stav, 'spravne');
  assert.match(zkontrolujDvojici(o, '[-3; 2]').zprava, /opačném pořadí/);
  assert.match(zkontrolujDvojici(o, '[2; 3]').zprava, /x je správně, y ne/);
  // [0; 1] splní první rovnici, ale ne druhou
  assert.match(zkontrolujDvojici(o, '[0; 1]').zprava, /splňuje první rovnici, ale ne druhou/);
  assert.match(zkontrolujDvojici(o, 'nemá řešení').zprava, /právě jedno řešení/);
  assert.equal(zkontrolujDvojici(o, '[2 -3]').stav, 'neplatne');
  const sl = { ...o, popisky: ['počet dospělých', 'počet dětí'] as [string, string] };
  assert.match(zkontrolujDvojici(sl, '-3; 2').zprava, /nejdřív počet dospělých, pak počet dětí/);
  assert.match(zkontrolujDvojici(sl, '2; 5').zprava, /^Počet dospělých je správně, počet dětí ne/);
});
