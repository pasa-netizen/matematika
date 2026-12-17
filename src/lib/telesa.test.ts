import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaT, icbrt, kanon, polyomina, prectiT, resT, slozSit, tretiOdmocninaR, zaokrouhlenaTretiOdmocnina, type ReseniT, type ZadaniT } from './telesa.ts';
import { r, strR } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import type { Bod } from './obsahy.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(res: ReseniT, co: string) {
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

/** výsledek zadání jako „hodnota jednotka“ */
function vysledek(z: ZadaniT): string {
  const x = resT(z);
  if (z.typ !== 'sitKrychle') overPostup(x.r, JSON.stringify(z));
  return `${strR(x.r.vysl)} ${x.r.jednotka ?? ''}`.trim();
}

test('čtení údajů', () => {
  assert.equal(prectiT('3 dm', undefined).j?.id, 'dm');
  assert.equal(prectiT('60', 'cm', 'objem').j?.id, 'cm3');
  assert.equal(prectiT('54', 'cm', 'obsah').j?.id, 'cm2');
  assert.equal(prectiT('60 l', undefined, 'objem').j?.id, 'l');
  assert.throws(() => prectiT('0', 'cm'), ChybaT);
  assert.throws(() => prectiT('5 cm2', undefined), ChybaT);
  assert.throws(() => prectiT('5 cm', undefined, 'objem'), ChybaT);
});

test('krychle: MADIMAT ZČU, Wikipedie', () => {
  // hrana 3 cm: stěna 9 cm², povrch 54 cm²
  assert.equal(vysledek({ typ: 'krychle', a: '3', co: 'povrch', jednotka: 'cm' }), '54 cm2');
  // hrana 4 cm: povrch 96 cm², objem 64 cm³
  assert.equal(vysledek({ typ: 'krychle', a: '4', co: 'povrch', jednotka: 'cm' }), '96 cm2');
  assert.equal(vysledek({ typ: 'krychle', a: '4', jednotka: 'cm' }), '64 cm3');
  // podstava 16 cm² → povrch 96 cm² → hrana 4 cm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'hranaKrychlePovrch', S: '96', jednotka: 'cm' }), '4 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'hranaKrychleObjem', V: '64', jednotka: 'cm' }), '4 cm');
  // akvárium tvaru krychle s hranou 6 dm (téma 2.13): 216 litrů
  assert.equal(vysledek({ typ: 'krychle', a: '6', jednotka: 'dm', na: 'l' }), '216 l');
  // desetinná hrana
  assert.equal(vysledek({ typ: 'krychle', a: '1,5', jednotka: 'm' }), '3.375 m3');
  assert.equal(vysledek({ typ: 'krychle', a: '2,5', co: 'povrch', jednotka: 'dm' }), '37.5 dm2');
});

test('kvádr: sbírky úloh pro 6. ročník', () => {
  // akvárium 50 × 30 × 40 cm: 60 000 cm³ = 60 l
  assert.equal(vysledek({ typ: 'kvadr', a: '50', b: '30', c: '40', jednotka: 'cm' }), '60000 cm3');
  assert.equal(vysledek({ typ: 'kvadr', a: '50', b: '30', c: '40', jednotka: 'cm', na: 'l' }), '60 l');
  // bazén 3 × 2 × 1,5 m: 9 m³ = 90 hl
  assert.equal(vysledek({ typ: 'kvadr', a: '3', b: '2', c: '1,5', jednotka: 'm', na: 'hl' }), '90 hl');
  // nádrž 5 × 4 × 2,5 m: 50 m³
  assert.equal(vysledek({ typ: 'kvadr', a: '5', b: '4', c: '2,5', jednotka: 'm' }), '50 m3');
  // akvárium 120 × 40 cm, voda 55 cm vysoko: 264 l
  assert.equal(vysledek({ typ: 'kvadr', a: '120', b: '40', c: '55', jednotka: 'cm', na: 'l' }), '264 l');
  // povrch: 2 · (4 · 3 + 4 · 2 + 3 · 2) = 2 · 26 = 52
  assert.equal(vysledek({ typ: 'kvadr', a: '4', b: '3', c: '2', co: 'povrch', jednotka: 'cm' }), '52 cm2');
  // bez víka: 4 · 3 + 2 · 4 · 2 + 2 · 3 · 2 = 12 + 16 + 12 = 40
  assert.equal(vysledek({ typ: 'kvadr', a: '4', b: '3', c: '2', co: 'bezVika', jednotka: 'cm' }), '40 cm2');
  // různé jednotky: 3 dm × 25 cm × 1 m → 75 000 cm³ = 75 l
  assert.equal(vysledek({ typ: 'kvadr', a: '3 dm', b: '25 cm', c: '1 m', na: 'l' }), '75 l');
  // výška akvária z objemu (generátor rovnic): 120 dm³, 6 × 4 → 5 dm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyskaKvadru', V: '120', a: '6', b: '4', jednotka: 'dm' }), '5 dm');
  // objem v litrech a rozměry v cm: 60 l = 60 000 cm³, dno 50 × 30 → 40 cm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyskaKvadru', V: '60 l', a: '50', b: '30', jednotka: 'cm' }), '40 cm');
});

test('krychličky po vrstvách', () => {
  const x = resT({ typ: 'krychlicky', a: 4, b: 3, c: 2 });
  assert.equal(strR(x.r.vysl), '24');
  overPostup(x.r, 'krychličky');
});

test('třetí odmocnina', () => {
  assert.equal(icbrt(0n), 0n);
  assert.equal(icbrt(26n), 2n);
  assert.equal(icbrt(27n), 3n);
  assert.equal(icbrt(10n ** 30n), 10n ** 10n);
  assert.equal(strR(tretiOdmocninaR(r(3375, 1000))!), '1.5');
  assert.equal(tretiOdmocninaR(r(100)), null);
  // ∛100 = 4,6416 → 4,64; ∛2 = 1,2599 → 1,26
  assert.equal(strR(zaokrouhlenaTretiOdmocnina(r(100), 2)), '4.64');
  assert.equal(strR(zaokrouhlenaTretiOdmocnina(r(2), 2)), '1.26');
  const x = resT({ typ: 'hledej', hledam: 'hranaKrychleObjem', V: '100', jednotka: 'cm' });
  assert.equal(strR(x.r.vysl), '4.64');
  assert.ok(x.r.priblizne);
});

test('síť krychle: 11 sítí z 35 šestimin (MathWorld)', () => {
  const vse = polyomina(6);
  assert.equal(vse.length, 35);
  const site = vse.filter((p) => slozSit(p).jeSit);
  assert.equal(site.length, 11);
  // nezávisí na tom, který čtverec je dno
  for (const p of vse) {
    const je = slozSit(p).jeSit;
    for (let k = 1; k < 6; k++) assert.equal(slozSit([...p.slice(k), ...p.slice(0, k)]).jeSit, je, kanon(p));
  }
  // kříž je síť, řada šesti čtverců ani blok 2 × 3 nejsou
  const kriz: Bod[] = [[1, 0], [1, 1], [0, 1], [2, 1], [1, 2], [1, 3]];
  assert.ok(slozSit(kriz).jeSit);
  assert.deepEqual(slozSit(kriz).steny, ['dno', 'zadní', 'levá', 'pravá', 'víko', 'přední']);
  assert.ok(!slozSit([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]).jeSit);
  assert.ok(!slozSit([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]).jeSit);
  const x = resT({ typ: 'sitKrychle', bunky: kriz });
  assert.ok(x.r.zaverTex.startsWith('\\text{Ano'));
  const y = resT({ typ: 'sitKrychle', bunky: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]] });
  assert.ok(y.r.zaverTex.startsWith('\\text{Ne'));
});

test('chyby zadání', () => {
  assert.throws(() => resT({ typ: 'kvadr', a: '3 cm', b: '4', c: '5' }), /jednotku/);
  assert.throws(() => resT({ typ: 'kvadr', a: '3', b: '4', c: '5', jednotka: 'cm', co: 'povrch', na: 'l' }), ChybaT);
  assert.throws(() => resT({ typ: 'hledej', hledam: 'hranaKrychlePovrch', S: '1', jednotka: 'cm' }), ChybaT);
});
