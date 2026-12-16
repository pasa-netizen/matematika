import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bunky,
  ChybaO,
  doplneni,
  obsahBodu,
  prectiDelku,
  resO,
  sitDoplnenimPostup,
  sitObsahPostup,
  sitObvodPostup,
  slozenyPostup,
  type Bod,
  type ReseniO,
  type ZadaniO,
} from './obsahy.ts';
import { strR } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(res: ReseniO, co: string) {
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
function vysledek(z: ZadaniO): string {
  const x = resO(z);
  overPostup(x.r, JSON.stringify(z));
  return `${strR(x.r.vysl)} ${x.r.jednotka ?? ''}`.trim();
}

test('čtení údajů', () => {
  assert.equal(strR(prectiDelku('2,5').x), '2.5');
  assert.equal(prectiDelku('3 dm').j?.id, 'dm');
  assert.equal(prectiDelku('6', 'cm').j?.id, 'cm');
  assert.equal(prectiDelku('24', 'cm', 'obsah').j?.id, 'cm2');
  assert.equal(prectiDelku('3 ha', undefined, 'obsah').j?.id, 'ha');
  assert.throws(() => prectiDelku('0'), ChybaO);
  assert.throws(() => prectiDelku('5 cm2'), ChybaO);
  assert.throws(() => prectiDelku('abc'), ChybaO);
});

test('obdélník a čtverec (materiál autora, Wikipedie)', () => {
  // obdélníky 6 × 2 a 4 × 4: stejný obvod 16 cm, obsah 12 a 16 cm²
  assert.equal(vysledek({ typ: 'obdelnik', a: '6', b: '2', co: 'obvod', jednotka: 'cm' }), '16 cm');
  assert.equal(vysledek({ typ: 'ctverec', a: '4', co: 'obvod', jednotka: 'cm' }), '16 cm');
  assert.equal(vysledek({ typ: 'obdelnik', a: '6', b: '2', jednotka: 'cm' }), '12 cm2');
  assert.equal(vysledek({ typ: 'ctverec', a: '4', jednotka: 'cm' }), '16 cm2');
  // 7 × 1 → 7 cm², 5 × 3 → 15 cm²; 8 · 6 = 48; 7 · 7 = 49
  assert.equal(vysledek({ typ: 'obdelnik', a: '7', b: '1', jednotka: 'cm' }), '7 cm2');
  assert.equal(vysledek({ typ: 'obdelnik', a: '5', b: '3', jednotka: 'cm' }), '15 cm2');
  assert.equal(vysledek({ typ: 'obdelnik', a: '8', b: '6', jednotka: 'cm' }), '48 cm2');
  assert.equal(vysledek({ typ: 'ctverec', a: '7', jednotka: 'cm' }), '49 cm2');
  // stůl 3 dm × 25 cm = 750 cm² = 7,5 dm²
  assert.equal(vysledek({ typ: 'obdelnik', a: '3 dm', b: '25 cm' }), '750 cm2');
  assert.equal(vysledek({ typ: 'obdelnik', a: '3 dm', b: '25 cm', na: 'dm2' }), '7.5 dm2');
  // 1,2 m × 50 cm = 6 000 cm² = 0,6 m²; čtverec 0,5 m: 0,25 m²; 8 mm × 3 cm = 240 mm² = 2,4 cm²
  assert.equal(vysledek({ typ: 'obdelnik', a: '1,2 m', b: '50 cm', na: 'm2' }), '0.6 m2');
  assert.equal(vysledek({ typ: 'ctverec', a: '0,5', jednotka: 'm' }), '0.25 m2');
  assert.equal(vysledek({ typ: 'obdelnik', a: '8 mm', b: '3 cm' }), '240 mm2');
  // podlaha 2,4 × 1,8 m = 4,32 m²
  assert.equal(vysledek({ typ: 'obdelnik', a: '2,4', b: '1,8', jednotka: 'm' }), '4.32 m2');
  // obvod mnohoúhelníku
  assert.equal(vysledek({ typ: 'mnohouhelnik', strany: ['3', '4', '5'], jednotka: 'cm' }), '12 cm');
  assert.equal(vysledek({ typ: 'mnohouhelnik', strany: ['1 m', '45 cm', '8 dm', '60 cm'] }), '285 cm');
});

test('trojúhelník, rovnoběžník, kosočtverec, lichoběžník (materiál autora, MFI 2017)', () => {
  // trojúhelník c = 6, vc = 4 → 12 cm²; A 5 · 4 : 2 = 10; 10 · 6 : 2 = 30; 9 · 4 : 2 = 18; 8 · 5 : 2 = 20
  assert.equal(vysledek({ typ: 'trojuhelnik', strana: '6', vyska: '4', jednotka: 'cm' }), '12 cm2');
  assert.equal(vysledek({ typ: 'pravouhly', a: '5', b: '4', jednotka: 'cm' }), '10 cm2');
  assert.equal(vysledek({ typ: 'trojuhelnik', strana: '10', vyska: '6', jednotka: 'cm' }), '30 cm2');
  assert.equal(vysledek({ typ: 'trojuhelnik', strana: '9', vyska: '4', pismeno: 'a', jednotka: 'cm' }), '18 cm2');
  assert.equal(vysledek({ typ: 'trojuhelnik', strana: '8', vyska: '5', pismeno: 'a', jednotka: 'cm' }), '20 cm2');
  // štít: trojúhelník 8 · 2,5 : 2 = 10 m²
  assert.equal(vysledek({ typ: 'trojuhelnik', strana: '8', vyska: '2,5', jednotka: 'm' }), '10 m2');
  // rovnoběžník 7 · 4 = 28; 6 · 4 = 24; kosodélník 5 · 4 = 20
  assert.equal(vysledek({ typ: 'rovnobeznik', a: '7', v: '4', jednotka: 'cm' }), '28 cm2');
  assert.equal(vysledek({ typ: 'rovnobeznik', a: '6', v: '4', b: '5', jednotka: 'cm' }), '24 cm2');
  // kosočtverec 6 · 4 : 2 = 12; 10 · 7 : 2 = 35
  assert.equal(vysledek({ typ: 'kosoctverec', u1: '6', u2: '4', jednotka: 'cm' }), '12 cm2');
  assert.equal(vysledek({ typ: 'kosoctverec', u1: '10', u2: '7', jednotka: 'cm' }), '35 cm2');
  // lichoběžník (10 + 6) · 5 : 2 = 40; (12 + 8) · 4,5 : 2 = 45; (7 + 3) · 4 : 2 = 20; zahrada 300 m² = 3 a
  assert.equal(vysledek({ typ: 'lichobeznik', a: '10', c: '6', v: '5', jednotka: 'cm' }), '40 cm2');
  assert.equal(vysledek({ typ: 'lichobeznik', a: '12', c: '8', v: '4,5', jednotka: 'cm' }), '45 cm2');
  assert.equal(vysledek({ typ: 'lichobeznik', a: '7', c: '3', v: '4', jednotka: 'cm' }), '20 cm2');
  assert.equal(vysledek({ typ: 'lichobeznik', a: '24', c: '16', v: '15', jednotka: 'm' }), '300 m2');
  assert.equal(vysledek({ typ: 'lichobeznik', a: '24', c: '16', v: '15', jednotka: 'm', na: 'a' }), '3 a');
  // MFI 2017: střecha 10 m, 4,8 m, výška 4,5 m → 33,3 m²
  assert.equal(vysledek({ typ: 'lichobeznik', a: '10', c: '4,8', v: '4,5', jednotka: 'm' }), '33.3 m2');
});

test('neznámá strana a výška', () => {
  // obsah 24 cm², strana 6 cm → 4 cm; obsah 20 cm², c = 8 cm → vc = 5 cm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaObdelniku', S: '24', a: '6', jednotka: 'cm' }), '4 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyskaTrojuhelniku', S: '20', a: '8', jednotka: 'cm' }), '5 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaTrojuhelniku', S: '20', v: '5', jednotka: 'cm' }), '8 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaCtverce', S: '49', jednotka: 'cm' }), '7 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaCtverce', S: '1 a' }), '10 m');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaCtverce', S: '1 ha' }), '100 m');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaCtverceObvod', o: '28', jednotka: 'cm' }), '7 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaObdelnikuObvod', o: '28', a: '8', jednotka: 'cm' }), '6 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyskaRovnobezniku', S: '28', a: '7', jednotka: 'cm' }), '4 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'vyskaLichobezniku', S: '45', a: '12', c: '8', jednotka: 'cm' }), '4.5 cm');
  assert.equal(vysledek({ typ: 'hledej', hledam: 'zakladnaLichobezniku', S: '40', a: '10', v: '5', jednotka: 'cm' }), '6 cm');
  // obsah v jiné jednotce než strana: 6 dm² a strana 20 cm → 600 cm² : 20 = 30 cm
  assert.equal(vysledek({ typ: 'hledej', hledam: 'stranaObdelniku', S: '6 dm2', a: '20 cm' }), '30 cm');
  // nevyjde hezky: 20 : 3 ≐ 6,67
  const x = resO({ typ: 'hledej', hledam: 'stranaObdelniku', S: '20', a: '3', jednotka: 'cm' });
  assert.equal(x.r.priblizne, true);
  assert.equal(strR(x.r.vysl), '6.67');
  overPostup(x.r, '20 : 3');
  assert.throws(() => resO({ typ: 'hledej', hledam: 'stranaObdelnikuObvod', o: '10', a: '6', jednotka: 'cm' }), ChybaO);
});

// útvary A–E z materiálu autora (snímek „Obsah ve čtvercové síti“)
const A: Bod[] = [[1, 6], [5, 6], [5, 7], [4, 7], [4, 8], [3, 8], [3, 9], [2, 9], [2, 10], [1, 10]];
const B: Bod[] = [[7, 6], [11, 6], [11, 8], [9, 10], [7, 8]];
const C: Bod[] = [[13, 7], [15, 7], [15, 6], [17, 8], [15, 10], [15, 9], [13, 9]];
const D: Bod[] = [[1, 1], [9, 1], [9, 3], [8, 2], [7, 3], [6, 2], [5, 3], [4, 2], [3, 3], [2, 2], [1, 3]];
const E: Bod[] = [[13, 3], [15, 1], [17, 3], [15, 5]];

test('čtvercová síť: celé čtverečky a půlky (materiál autora)', () => {
  const S = (b: Bod[]) => {
    const x = bunky(b);
    assert.equal(x.jine.length, 0);
    return x.cele.length + x.pulky.length / 2;
  };
  assert.equal(S(A), 10);
  assert.equal(S(B), 12);
  assert.equal(S(C), 8);
  assert.equal(S(D), 12);
  assert.equal(S(E), 8);
  for (const b of [A, B, C, D, E]) {
    assert.equal(S(b), obsahBodu(b));
    const res = sitObsahPostup(b);
    overPostup(res, JSON.stringify(b));
    assert.equal(Number(strR(res.vysl)), obsahBodu(b));
  }
  // D: celé 8, půlek 8
  assert.equal(bunky(D).cele.length, 8);
  assert.equal(bunky(D).pulky.length, 8);
  // obvod útvaru A, jehož strany vedou po čarách sítě: 4 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 1 + 4 = 16
  const o = sitObvodPostup(A);
  overPostup(o, 'obvod A');
  assert.equal(strR(o.vysl), '16');
  assert.throws(() => sitObvodPostup(B), ChybaO);
  // trojúhelník se stranou mimo úhlopříčky čtverečků: jiné části
  assert.ok(bunky([[0, 0], [3, 0], [0, 2]]).jine.length > 0);
  assert.throws(() => sitObsahPostup([[0, 0], [3, 0], [0, 2]]), ChybaO);
});

test('čtvercová síť: doplnění na obdélník', () => {
  // kosočtverec E: obdélník 4 × 4 = 16 bez čtyř trojúhelníků 2 · 2 : 2 = 2 → 8
  const d = doplneni(E)!;
  assert.equal(d.w * d.h, 16);
  assert.equal(d.rohy.length, 4);
  const res = sitDoplnenimPostup(E);
  overPostup(res, 'E doplněním');
  assert.equal(strR(res.vysl), '8');
  // obecný trojúhelník: (0,0), (6,2), (2,4): 24 − 6 − 4 − 4 = 10
  const T: Bod[] = [[0, 0], [6, 2], [2, 4]];
  const rt = sitDoplnenimPostup(T);
  overPostup(rt, 'T');
  assert.equal(Number(strR(rt.vysl)), obsahBodu(T));
  // náhodné trojúhelníky s vrcholem v rohu a dalšími dvěma na protějších stranách
  for (let w = 2; w <= 7; w++) for (let h = 2; h <= 6; h++) for (let p = 1; p < h; p++) for (let q = 1; q < w; q++) {
    const t: Bod[] = [[0, 0], [w, p], [q, h]];
    const x = sitDoplnenimPostup(t);
    assert.equal(Number(strR(x.vysl)), obsahBodu(t), JSON.stringify(t));
  }
  // vrchol uvnitř obdélníku: doplnění jen trojúhelníky nejde
  assert.equal(doplneni([[0, 0], [4, 4], [1, 3]]), null);
});

test('čtvercová síť: trojúhelník, rovnoběžník a lichoběžník vzorcem', () => {
  const t = resO({ typ: 'sit', body: [[0, 0], [6, 0], [8, 3]], co: 'vzorec', utvar: 'trojuhelnik' });
  overPostup(t.r, 'tupoúhlý');
  assert.equal(strR(t.r.vysl), '9');
  assert.ok(t.r.kroky[0].popis.includes('tupoúhlý'));
  const rv = resO({ typ: 'sit', body: [[1, 1], [5, 1], [7, 4], [3, 4]], co: 'vzorec', utvar: 'rovnobeznik' });
  assert.equal(strR(rv.r.vysl), '12');
  const l = resO({ typ: 'sit', body: [[1, 1], [7, 1], [6, 4], [2, 4]], co: 'vzorec', utvar: 'lichobeznik' });
  assert.equal(strR(l.r.vysl), '15');
  overPostup(l.r, 'lichoběžník v síti');
});

test('složené útvary (materiál autora)', () => {
  // pětiúhelník 7 × 5 bez trojúhelníku 3 × 2: rozkladem 21 + 8 + 3 = 32, doplněním 35 − 3 = 32
  for (const metoda of ['rozklad', 'doplneni'] as const) {
    const res = slozenyPostup({ druh: 'seriznuty', a: '7', b: '5', c: '3', d: '2', jednotka: 'cm', metoda });
    overPostup(res, metoda);
    assert.equal(strR(res.vysl), '32');
  }
  assert.equal(obsahBodu([[0, 0], [7, 0], [7, 3], [4, 5], [0, 5]]), 32);
  // tvar L oběma způsoby
  for (const metoda of ['rozklad', 'doplneni'] as const) {
    const res = slozenyPostup({ druh: 'L', a: '8', b: '6', c: '3', d: '2', jednotka: 'm', metoda });
    overPostup(res, `L ${metoda}`);
    assert.equal(strR(res.vysl), '42');
  }
  // štít chaty bez oken: 8 · 3 + 8 · 2,5 : 2 = 34 m²
  const dom = slozenyPostup({ druh: 'domek', a: '8', b: '3', v: '2,5', jednotka: 'm' });
  overPostup(dom, 'domek');
  assert.equal(strR(dom.vysl), '34');
  const ot = slozenyPostup({ druh: 'otvor', a: '8', b: '5', c: '2', d: '1,5', jednotka: 'm' });
  assert.equal(strR(ot.vysl), '37');
  const lo = slozenyPostup({ druh: 'lichObd', a: '10', b: '3', c: '4,8', v: '4,5', jednotka: 'm' });
  assert.equal(strR(lo.vysl), '63.3');
  assert.throws(() => slozenyPostup({ druh: 'L', a: '3', b: '6', c: '3', d: '2', jednotka: 'm' }), ChybaO);
});

test('resO: obrázky a titulky', () => {
  const zadani: ZadaniO[] = [
    { typ: 'obdelnik', a: '3 dm', b: '25 cm' },
    { typ: 'trojuhelnik', strana: '6', vyska: '4', jednotka: 'cm', posun: 8 },
    { typ: 'rovnobeznik', a: '7', v: '4', jednotka: 'cm' },
    { typ: 'kosoctverec', u1: '6', u2: '4', jednotka: 'cm' },
    { typ: 'lichobeznik', a: '10', c: '6', v: '5', jednotka: 'cm' },
    { typ: 'slozeny', druh: 'domek', a: '8', b: '3', v: '2,5', jednotka: 'm' },
    { typ: 'slozeny', druh: 'otvor', a: '8', b: '5', c: '2', d: '1,5', jednotka: 'm' },
    { typ: 'sit', body: E, co: 'doplneni' },
    { typ: 'hledej', hledam: 'vyskaLichobezniku', S: '45', a: '12', c: '8', jednotka: 'cm' },
  ];
  for (const z of zadani) {
    const x = resO(z);
    assert.ok(x.titulek.length >= 1);
    const t = JSON.stringify(x.obrazek ?? {});
    assert.ok(!/NaN|null|undefined/.test(t), `${z.typ}: ${t}`);
  }
  const tu = resO(zadani[1]).obrazek!;
  assert.deepEqual(tu.vysky![0].prodlouzeni, [6, 0]);
});
