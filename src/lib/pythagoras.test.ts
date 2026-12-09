import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaP, isqrt, odmocninaR, odvesnaPostup, pravouhlyPostup, preponaPostup, resPy, zaokrouhlenaOdmocnina, type ReseniP, type ZadaniPy } from './pythagoras.ts';
import { r, strR, type R } from './mocniny-deseti.ts';
import { jednotka } from './jednotky.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const c = (s: string): R => {
  const [cele, des = ''] = s.replace(',', '.').split('.');
  return r(BigInt(cele + des), 10n ** BigInt(des.length));
};
const cm = jednotka('cm');

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(res: ReseniP, co: string) {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex];
  let pocet = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
      pocet++;
    }
  }
  assert.ok(pocet >= 1, `${co}: nic se neověřilo`);
}

test('celočíselná odmocnina a zaokrouhlení', () => {
  assert.equal(isqrt(0n), 0n);
  assert.equal(isqrt(99n), 9n);
  assert.equal(isqrt(100n), 10n);
  assert.equal(isqrt(10n ** 30n + 1n), 10n ** 15n);
  assert.deepEqual(odmocninaR(r(9, 4)), r(3, 2));
  assert.equal(odmocninaR(r(2)), null);
  // √87,88 = 9,374… ≐ 9,4; √20,28 = 4,503… ≐ 4,5; √21,0045 = 4,583… ≐ 4,58
  assert.equal(strR(zaokrouhlenaOdmocnina(c('87.88'), 1)), '9.4');
  assert.equal(strR(zaokrouhlenaOdmocnina(c('20.28'), 1)), '4.5');
  assert.equal(strR(zaokrouhlenaOdmocnina(c('21.0045'), 2)), '4.58');
  // √2 = 1,41421…; √50 = 7,0710…; √39 375 = 198,431…; pětka nahoru: √(2,25) = 1,5 přesně → na celé 2
  assert.equal(strR(zaokrouhlenaOdmocnina(r(2), 3)), '1.414');
  assert.equal(strR(zaokrouhlenaOdmocnina(r(50), 1)), '7.1');
  assert.equal(strR(zaokrouhlenaOdmocnina(r(39375), 1)), '198.4');
  assert.equal(strR(zaokrouhlenaOdmocnina(c('2.25'), 0)), '2');
  assert.equal(strR(zaokrouhlenaOdmocnina(c('6.25'), 0)), '3');
});

test('přepona: příklady ze zdrojů', () => {
  // JČU 2022: 6 a 8 cm → 10 cm; 12 a 5 cm → 13 cm; 7 a 24 cm → 25 cm; 1,8 a 2,4 cm → 3 cm; padací most 4 a 3 m → 5 m
  for (const [a, b, v] of [['6', '8', '10'], ['12', '5', '13'], ['7', '24', '25'], ['1.8', '2.4', '3'], ['4', '3', '5'], ['30', '40', '50']]) {
    const res = preponaPostup(c(a), c(b), { jednotka: cm });
    assert.equal(strR(res.vysl), v);
    assert.ok(res.presne);
    overPostup(res, `přepona ${a}, ${b}`);
  }
  // úhlopříčka obdélníku 5,2 × 7,8 cm: u² = 87,88, u ≐ 9,4 cm; 4,3 a 8,9 m: x² = 97,7, x ≐ 9,9 m
  const u = preponaPostup(c('5.2'), c('7.8'), { jednotka: cm });
  assert.equal(strR(u.vysl), '9.4');
  assert.equal(u.presne, null);
  assert.ok(u.zaverTex.includes('\\doteq'));
  overPostup(u, 'úhlopříčka 5,2 × 7,8');
  assert.equal(strR(preponaPostup(c('4.3'), c('8.9')).vysl), '9.9');
  // 1,5 a 0,6 m: c² = 2,61, c ≐ 1,6 m
  assert.equal(strR(preponaPostup(c('1.5'), c('0.6')).vysl), '1.6');
});

test('odvěsna: příklady ze zdrojů', () => {
  // JČU 2022: c = 10, b = 6 → 8; 13 a 5 → 12; 1,47 a 0,82 → z² = 1,4885, z ≐ 1,22; balón 200 a 25 m → ≐ 198 m
  assert.equal(strR(odvesnaPostup(r(10), r(6)).vysl), '8');
  assert.equal(strR(odvesnaPostup(r(13), r(5)).vysl), '12');
  assert.equal(strR(odvesnaPostup(c('1.47'), c('0.82'), { zaokrouhlit: 2 }).vysl), '1.22');
  assert.equal(strR(odvesnaPostup(r(200), r(25), { zaokrouhlit: 0 }).vysl), '198');
  // 317 a 138 mm: z² = 81 445, z ≐ 285 mm; 34,5 a 12,8: x² = 1 026,41, x ≐ 32,0
  assert.equal(strR(odvesnaPostup(r(317), r(138), { zaokrouhlit: 0 }).vysl), '285');
  const x = odvesnaPostup(c('34.5'), c('12.8'));
  assert.equal(strR(x.vysl), '32');
  assert.ok(x.zaverTex.includes('32{,}0') || x.zaverTex.includes('\\doteq 32'), x.zaverTex);
  overPostup(x, 'odvěsna 34,5 a 12,8');
  assert.throws(() => odvesnaPostup(r(5), r(6)), ChybaP);
  assert.throws(() => odvesnaPostup(r(5), r(5)), ChybaP);
});

test('obrácená věta: příklady ze zdrojů', () => {
  const p = (a: string, b: string, d: string) => pravouhlyPostup([c(a), c(b), c(d)]).pravouhly;
  assert.equal(p('60', '11', '61'), true);
  assert.equal(p('60', '11', '65'), false);
  assert.equal(p('60', '11', '58'), false);
  assert.equal(p('5', '6', '7'), false);
  assert.equal(p('2', '1.5', '2.5'), true);
  assert.equal(p('20', '21', '29'), true);
  assert.equal(p('84', '13', '85'), true);
  assert.equal(p('6', '13', '12'), false);
  // Plimpton 322, řádek 11: 45, 60, 75 (15krát 3, 4, 5)
  assert.equal(p('45', '75', '60'), true);
  assert.throws(() => pravouhlyPostup([r(1), r(2), r(3)]), ChybaP);
  for (const s of [['60', '11', '61'], ['5', '6', '7'], ['13', '12', '6']] as const) overPostup(pravouhlyPostup([c(s[0]), c(s[1]), c(s[2])]), `obrácená ${s}`);
  // strany v různých jednotkách: 60 cm, 110 mm, 6,1 dm je pravoúhlý; 0,25 dm, 15 mm, 2 cm také
  const x = resPy({ typ: 'pravouhly', strany: ['60 cm', '110 mm', '6,1 dm'] });
  assert.equal(x.r.pravouhly, true);
  overPostup(x.r, 'jednotky');
  assert.equal(resPy({ typ: 'pravouhly', strany: ['0,25 dm', '15 mm', '2 cm'] }).r.pravouhly, true);
});

test('užití: výšky, úhlopříčky, síť, čtverce, obrazovka', () => {
  // výška rovnostranného trojúhelníku se stranou 5,2 dm ≐ 4,5 dm; rovnoramenný 10 a 13 cm → 12 cm
  assert.equal(strR(resPy({ typ: 'vyskaRovnostranny', a: '5,2', jednotka: 'dm' }).r.vysl), '4.5');
  assert.equal(strR(resPy({ typ: 'vyska', zaklad: '10', rameno: '13', jednotka: 'cm' }).r.vysl), '12');
  assert.throws(() => resPy({ typ: 'vyska', zaklad: '10', rameno: '5' }), ChybaP);
  // čtverec 5 cm: u = √50 ≐ 7,1 cm
  assert.equal(strR(resPy({ typ: 'uhlopricka', a: '5', jednotka: 'cm' }).r.vysl), '7.1');
  assert.equal(strR(resPy({ typ: 'mrizka', dx: 3, dy: 4 }).r.vysl), '5');
  assert.equal(strR(resPy({ typ: 'ctverce', sa: '9', sb: '16' }).r.vysl), '25');
  assert.equal(strR(resPy({ typ: 'ctverce', sc: '50', sb: '14' }).r.vysl), '36');
  // 88,6 × 49,8 cm: u² = 10 330, u ≐ 101,6 cm ≐ 40 palců
  assert.equal(strR(resPy({ typ: 'televize', sirka: '88,6', vyska: '49,8' }).r.vysl), '40');
  const zadani: ZadaniPy[] = [
    { typ: 'prepona', a: '6', b: '8', jednotka: 'cm' },
    { typ: 'odvesna', c: '4,81', b: '1,46', jednotka: 'mm', zaokrouhlit: 2 },
    { typ: 'pravouhly', strany: ['5', '6', '7'], jednotka: 'cm' },
    { typ: 'uhlopricka', a: '40', b: '30', jednotka: 'm' },
    { typ: 'vyska', zaklad: '10', rameno: '13', jednotka: 'cm' },
    { typ: 'vyskaRovnostranny', a: '6', jednotka: 'cm' },
    { typ: 'mrizka', dx: 2, dy: 5 },
    { typ: 'ctverce', sa: '9', sb: '16', jednotka: 'cm2' },
    { typ: 'televize', sirka: '88,6', vyska: '49,8' },
  ];
  for (const z of zadani) overPostup(resPy(z).r, JSON.stringify(z));
});
