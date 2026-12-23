import { test } from 'node:test';
import assert from 'node:assert/strict';
import { FCE, fceStran, hodnotaF, jmena, presnaF, resGon, uhelZPomeru, zaokrF, type Fce, type ZadaniG } from './goniometrie.ts';
import { r, strR, type R } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { STUPEN } from './uhly.ts';

const v = (z: ZadaniG) => strR(resGon(z).r.vysl!);
const st = (z: ZadaniG) => resGon(z).r.uhelCele! / STUPEN;
const s = (d: number) => d * STUPEN;

test('tabulka hodnot po 10° (SYPO, PL37)', () => {
  const tab: Record<Fce, number[]> = {
    sin: [0.17, 0.34, 0.5, 0.64, 0.77, 0.87, 0.94, 0.98],
    cos: [0.98, 0.94, 0.87, 0.77, 0.64, 0.5, 0.34, 0.17],
    tg: [0.18, 0.36, 0.58, 0.84, 1.19, 1.73, 2.75, 5.67],
  };
  for (const f of FCE) tab[f].forEach((x, i) => assert.equal(Number(strR(zaokrF(hodnotaF(f, s((i + 1) * 10)), 2))), x, `${f} ${(i + 1) * 10}`));
});

test('přesné hodnoty 30°, 45°, 60° a vztahy mezi funkcemi', () => {
  const blizko = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-12, `${a} ${b}`);
  blizko(hodnotaF('sin', s(60)), Math.sqrt(3) / 2);
  blizko(hodnotaF('sin', s(45)), Math.sqrt(2) / 2);
  blizko(hodnotaF('tg', s(30)), Math.sqrt(3) / 3);
  blizko(hodnotaF('tg', s(60)), Math.sqrt(3));
  assert.deepEqual([presnaF('sin', s(30)), presnaF('cos', s(60)), presnaF('tg', s(45)), presnaF('sin', s(45))], [r(1, 2), r(1, 2), r(1), null]);
  for (const f of FCE) for (let d = 1; d < 90; d++) if (presnaF(f, s(d))) blizko(hodnotaF(f, s(d)), Number(strR(presnaF(f, s(d))!)));
  for (let d = 1; d < 90; d++) {
    blizko(hodnotaF('sin', s(d)), hodnotaF('cos', s(90 - d)));
    assert.ok(Math.abs(hodnotaF('tg', s(d)) - hodnotaF('sin', s(d)) / hodnotaF('cos', s(d))) < 1e-9);
  }
  assert.equal(fceStran('prep', 'prot'), 'sin');
  assert.equal(fceStran('pril', 'prep'), 'cos');
  assert.equal(fceStran('pril', 'prot'), 'tg');
  assert.throws(() => fceStran('prot', 'prot'));
});

test('délky stran: příklady ze zdrojů', () => {
  // maths.cz
  assert.equal(v({ typ: 'strana', uhel: '35', znam: 'pril', x: '12', hledam: 'prot', mist: 2 }), '8.4');
  assert.equal(v({ typ: 'strana', uhel: '70', znam: 'prep', x: '6', hledam: 'prot', mist: 2 }), '5.64');
  assert.equal(v({ typ: 'strana', uhel: '70', znam: 'prep', x: '6', hledam: 'pril', mist: 2 }), '2.05');
  assert.equal(v({ typ: 'strana', uhel: '40', znam: 'prep', x: '50', hledam: 'prot', mist: 2 }), '32.14');
  assert.equal(v({ typ: 'strana', uhel: '30', znam: 'prot', x: '30', hledam: 'pril', mist: 2 }), '51.96');
  assert.equal(v({ typ: 'strana', uhel: '30', znam: 'prep', x: '20', hledam: 'pril', mist: 2 }), '17.32');
  // Umíme matiku: sin α = 1/2, c = 10: a = 5 (přesně)
  const p = resGon({ typ: 'strana', uhel: '30', znam: 'prep', x: '10', hledam: 'prot' }).r;
  assert.equal(p.zaverTex, 'a = 5');
  // OpenStax: žebřík 40 stop, 30°
  assert.equal(v({ typ: 'strana', uhel: '30', znam: 'prep', x: '40', hledam: 'prot' }), '20');
});

test('úhly: příklady ze zdrojů', () => {
  const blizko = (a: number, b: number, e = 0.051) => assert.ok(Math.abs(a - b) <= e, `${a} ${b}`);
  blizko(st({ typ: 'uhel', strany: { prot: '24', prep: '26' } }), 67, 0.5);
  blizko(st({ typ: 'uhel', strany: { prot: '10', prep: '26' } }), 23, 0.5);
  blizko(st({ typ: 'uhel', strany: { prot: '6', pril: '8' } }), 36.87, 0.005);
  blizko(st({ typ: 'uhel', strany: { prot: '5', prep: '13' } }), 22.62, 0.005);
  blizko(st({ typ: 'uhel', strany: { prot: '1', pril: '12' } }), 4.76, 0.005);
  blizko(st({ typ: 'uhel', strany: { prot: '1500', prep: '3000' } }), 30, 0);
  blizko(st({ typ: 'uhel', strany: { prot: '2,5', prep: '5' } }), 30, 0);
  blizko(st({ typ: 'uhel', strany: { prot: '300', pril: '400' } }), 36.9);
  blizko(st({ typ: 'uhel', strany: { pril: '6750', prep: '8100' } }), 33.6);
  blizko(st({ typ: 'zpet', fce: 'tg', hodnota: '2,5' }), 68.2);
  blizko(st({ typ: 'stoupani', procenta: '8' }), 4.57, 0.005);
  blizko(st({ typ: 'stoupani', procenta: '6,25' }), 3.6);
  assert.equal(st({ typ: 'stoupani', procenta: '100' }), 45);
  assert.equal(resGon({ typ: 'uhel', strany: { prot: '6', pril: '8' }, presnost: 'minuty' }).r.zaverTex, '\\alpha \\doteq 36^\\circ\\,52\'');
});

test('poměry: hodnoty z délek, chybějící strana z Pythagorovy věty', () => {
  const t = (fce: Fce, strany: object, vr?: string) => resGon({ typ: 'hodnota', fce, strany, v: vr }).r.zaverTex;
  assert.equal(t('sin', { prot: '21', pril: '28', prep: '35' }), '\\sin \\alpha = \\frac{3}{5}');
  assert.equal(t('cos', { prot: '24', pril: '10' }), '\\cos \\alpha = \\frac{5}{13}');
  assert.equal(t('tg', { prot: '6', prep: '10' }), '\\tg \\alpha = \\frac{3}{4}');
  assert.equal(t('tg', { prot: '15', pril: '36', prep: '39' }, 'BCA'), '\\tg \\beta = \\frac{5}{12}');
  assert.throws(() => t('sin', { prot: '3', pril: '4', prep: '6' }), /pravoúhlý/);
  assert.throws(() => t('sin', { prot: '5', prep: '4' }), /delší/);
  assert.deepEqual(jmena('BCA'), { prot: 'b', pril: 'c', prep: 'a', uhel: '\\beta' });
});

test('celý trojúhelník: dvě cesty dají totéž', () => {
  const cis = (x: R) => Number(strR(x));
  for (const [a, b] of [[3, 4], [6.8, 9.4], [12, 5], [2.5, 7]] as [number, number][]) {
    const z = resGon({ typ: 'trojuhelnik', a: String(a), b: String(b), presnost: 'minuty', mist: 2 }).r.vse!;
    assert.ok(Math.abs(cis(z.c) - Math.hypot(a, b)) < 0.006);
    assert.equal(z.alfa + z.beta, s(90));
    const zp = resGon({ typ: 'trojuhelnik', c: strR(z.c), alfa: String(z.alfa / STUPEN), mist: 2 }).r.vse!;
    assert.ok(Math.abs(cis(zp.a) - a) < 0.02 && Math.abs(cis(zp.b) - b) < 0.02, `${a} ${b}`);
  }
  // D. Kudela, SŠ Havířov: a = 6,8, c = 11,6
  assert.equal(resGon({ typ: 'trojuhelnik', a: '6,8', c: '11,6' }).r.vse!.alfa, s(36));
  for (const z of [{ a: '3' }, { alfa: '30', beta: '60' }, { a: '3', b: '4', c: '5' }, { a: '3', alfa: '30', beta: '60' }, { a: '5', c: '4' }, { a: '5', alfa: '90' }, { a: '5', alfa: '0' }]) assert.throws(() => resGon({ typ: 'trojuhelnik', ...z }), JSON.stringify(z));
});

test('rovnoramenný trojúhelník a obsah', () => {
  // 10, 13, 13: výška 12, tg α = 12/5
  assert.ok(Math.abs(st({ typ: 'rovnoramenny', zaklad: '10', rameno: '13', hledam: 'uhel' }) - (Math.atan(12 / 5) * 180) / Math.PI) < 1e-9);
  assert.equal(v({ typ: 'rovnoramenny', zaklad: '10', uhel: '45', hledam: 'v' }), '5');
  assert.equal(v({ typ: 'rovnoramenny', zaklad: '10', uhel: '60', hledam: 'r' }), '10');
  assert.equal(v({ typ: 'obsah', b: '8', c: '10', uhel: '30' }), '20');
  assert.throws(() => resGon({ typ: 'rovnoramenny', zaklad: '10', rameno: '5', hledam: 'uhel' }));
});

test('meze: přepona a hodnoty funkcí', () => {
  assert.throws(() => uhelZPomeru('sin', r(1)));
  assert.throws(() => resGon({ typ: 'zpet', fce: 'cos', hodnota: '1,2' }), /menší než 1/);
  assert.throws(() => resGon({ typ: 'uhel', strany: { prot: '5', prep: '5' } }));
  assert.throws(() => resGon({ typ: 'uhel', strany: { prot: '5' } }));
  assert.throws(() => resGon({ typ: 'strana', uhel: '95', znam: 'prep', x: '5', hledam: 'prot' }), /ostrý/);
  assert.throws(() => resGon({ typ: 'stoupani' }));
});

test('postupy: každá rovnost platí (mřížka zadání)', () => {
  const over = (z: ZadaniG) => {
    const { r: x, titulek } = resGon(z);
    const t = [...x.kroky.map((k) => k.latex ?? ''), ...x.kroky.flatMap((k) => (k.popis.match(/\$[^$]+\$/g) ?? []).map((m) => m.slice(1, -1))), x.zaverTex];
    for (const a of t) {
      assert.ok(!/NaN|undefined|Infinity/.test(a), a);
      for (const k of zkontrolujTex(a)) assert.ok(k.plati, `${JSON.stringify(z)}: ${a}`);
    }
    assert.ok(titulek.length > 0);
  };
  const R = ['prot', 'pril', 'prep'] as const;
  for (const uhel of ['7', '30', '35', '45', '60', '71', '88', '35,5', "20° 15'"])
    for (const x of ['8', '12,5', '0,75'])
      for (const znam of R) for (const hledam of R) if (znam !== hledam) for (const mist of [0, 1, 2]) over({ typ: 'strana', uhel, znam, x, hledam, mist, jednotka: 'cm' });
  for (const [a, b] of [['3', '4'], ['5', '10'], ['2,4', '7'], ['1', '1,02'], ['9', '9,5']])
    for (const presnost of ['stupne', 'desetiny', 'minuty'] as const) {
      over({ typ: 'uhel', strany: { prot: a, prep: b }, presnost });
      over({ typ: 'uhel', strany: { pril: a, prep: b }, presnost });
      over({ typ: 'uhel', strany: { prot: b, pril: a }, presnost });
      over({ typ: 'trojuhelnik', a, b, presnost, jednotka: 'cm' });
      over({ typ: 'trojuhelnik', b: a, c: b, presnost });
      over({ typ: 'rovnoramenny', zaklad: a, rameno: b, hledam: 'uhel', presnost });
    }
  for (const alfa of ['25', '45', '30', '62']) for (const k of ['a', 'b', 'c']) over({ typ: 'trojuhelnik', alfa, [k]: '7,2' }), over({ typ: 'trojuhelnik', beta: alfa, [k]: '7,2', jednotka: 'm' });
  for (const p of ['4', '12', '100', '6,25']) over({ typ: 'stoupani', procenta: p });
  for (const uhel of ['5', '30', '45']) over({ typ: 'stoupani', uhel }), over({ typ: 'obsah', b: '7', c: '9', uhel, jednotka: 'm' }), over({ typ: 'rovnoramenny', rameno: '6', uhel, hledam: 'v' });
  for (const fce of FCE) for (const uhel of ['12', '30', '45', '60', '77']) for (const mist of [2, 4]) over({ typ: 'kalkulacka', fce, uhel, mist });
  for (const fce of FCE) for (const hodnota of ['0,5', '0,9', '0,123']) over({ typ: 'zpet', fce, hodnota });
});
