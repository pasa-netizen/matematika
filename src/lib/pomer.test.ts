import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaPom,
  prectiCasti,
  prectiPomer,
  resPom,
  stejnyPomer,
  zakladniTvar,
  zkontrolujCasti,
  zkontrolujPomer,
  type ReseniPom,
  type ZadaniPom,
} from './pomer.ts';
import { r, strR, type R } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const s = (xs: R[] | undefined) => xs!.map(strR).join(' : ');
const v = (res: ReseniPom) => strR(res.vysl!);

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(res: ReseniPom, co: string) {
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
const res = (z: ZadaniPom) => {
  const x = resPom(z).r;
  overPostup(x, JSON.stringify(z));
  return x;
};

test('čtení poměru', () => {
  assert.deepEqual(prectiPomer('3 : 4')!.cleny.map((c) => strR(c.x)), ['3', '4']);
  assert.deepEqual(prectiPomer('2:3:5')!.cleny.map((c) => strR(c.x)), ['2', '3', '5']);
  assert.deepEqual(prectiPomer('1 : 50 000')!.cleny.map((c) => strR(c.x)), ['1', '50000']);
  assert.deepEqual(prectiPomer('0,6 : 3/2')!.cleny.map((c) => strR(c.x)), ['0.6', '1.5']);
  assert.equal(prectiPomer('3 ku 4')!.cleny.length, 2);
  assert.equal(prectiPomer('2 m : 40 cm')!.jednotky[0]!.id, 'm');
  assert.equal(prectiPomer('3'), null);
  assert.deepEqual(prectiCasti('21; 35')!.map(strR), ['21', '35']);
  assert.deepEqual(prectiCasti('12,5; 7,5')!.map(strR), ['12.5', '7.5']);
  assert.deepEqual(prectiCasti('21, 35')!.map(strR), ['21', '35']);
  assert.deepEqual(prectiCasti('240 Kč; 360 Kč; 480 Kč')!.map(strR), ['240', '360', '480']);
});

test('základní tvar: příklady ze zdrojů', () => {
  // Činčerová (ZČU 2021): 27 : 18 = 3 : 2
  assert.equal(s(res({ typ: 'zakladni', pomer: '27 : 18' }).pomer), '3 : 2');
  // Nováková (JČU 2015): jablka k hruškám 14 : 6 = 7 : 3; 0,6 : 3/2 = 6 : 15 = 2 : 5
  assert.equal(s(res({ typ: 'zakladni', pomer: '14 : 6' }).pomer), '7 : 3');
  assert.equal(s(res({ typ: 'zakladni', pomer: '0,6 : 3/2' }).pomer), '2 : 5');
  // Nováková: 3 kg hrušek a 300 g jablek jsou v poměru 3 000 : 300, tj. 10 : 1 (tady délky: 3 m : 30 cm)
  assert.equal(s(res({ typ: 'zakladni', pomer: '3 m : 30 cm' }).pomer), '10 : 1');
  // Činčerová: 0,6 : 0,8 = 6 : 8 = 3 : 4; 2,8 : 4,2 = 28 : 42 = 2 : 3
  assert.equal(s(res({ typ: 'zakladni', pomer: '0,6 : 0,8' }).pomer), '3 : 4');
  assert.equal(s(res({ typ: 'zakladni', pomer: '2,8 : 4,2' }).pomer), '2 : 3');
  // Činčerová: strany 126 : 168 : 210 → 3 : 4 : 5
  assert.equal(s(res({ typ: 'zakladni', pomer: '126 : 168 : 210' }).pomer), '3 : 4 : 5');
  assert.equal(s(res({ typ: 'zakladni', pomer: '3/4 : 5/6' }).pomer), '9 : 10');
  assert.equal(s(res({ typ: 'zakladni', pomer: '5 : 7' }).pomer), '5 : 7');
  assert.throws(() => resPom({ typ: 'zakladni', pomer: '2 m : 3 l' }), ChybaPom);
  assert.throws(() => resPom({ typ: 'zakladni', pomer: '0 : 3' }), ChybaPom);
  assert.equal(s(zakladniTvar([r(15, 1), r(1, 2)])), '30 : 1');
  assert.ok(stejnyPomer([r(2), r(5)], [r(4), r(10)]));
  assert.ok(!stejnyPomer([r(2), r(5)], [r(5), r(2)]));
});

test('doplnění, rovnost a zvětšení / zmenšení', () => {
  // Nováková: 1 : 3 = 2 : 6 = 3 : 9, 5 : 7 = 25 : 35, 9 : 4 = 27 : 12
  assert.equal(v(res({ typ: 'dopln', pomer: '1 : 3', na: '3 : ?' })), '9');
  assert.equal(v(res({ typ: 'dopln', pomer: '5 : 7', na: '? : 35' })), '25');
  assert.equal(v(res({ typ: 'dopln', pomer: '27 : 12', na: '9 : ?' })), '4');
  // Činčerová: 15 : 24 a 20 : 32 (480 = 480), 3 : 4 a 9 : 12
  assert.equal(res({ typ: 'rovnost', a: '15 : 24', b: '20 : 32' }).ano, true);
  assert.equal(res({ typ: 'rovnost', a: '3 : 4', b: '9 : 12' }).ano, true);
  // Nováková: 5 : 2 = 7,5 : 3 je správná úměra
  assert.equal(res({ typ: 'rovnost', a: '5 : 2', b: '7,5 : 3' }).ano, true);
  assert.equal(res({ typ: 'rovnost', a: '4 : 6', b: '5 : 9' }).ano, false);
  // Nováková: 300 Kč zvětšené v poměru 5 : 3 je 500 Kč
  assert.equal(v(res({ typ: 'zmena', x: '300', pomer: '5 : 3' })), '500');
  // Činčerová: recept na 6 porcí, 120 g mouky na 10 porcí → 200 g
  assert.equal(v(res({ typ: 'zmena', x: '120', pomer: '10 : 6' })), '200');
  // ZŠ Londýnská: cena snížená v poměru 3 : 4, původně 400 Kč → 300 Kč
  assert.equal(v(res({ typ: 'zmena', x: '400', pomer: '3 : 4' })), '300');
});

test('rozdělení celku a dopočítání části', () => {
  const casti = (z: ZadaniPom) => res(z).casti!.map(strR).join('; ');
  // Nováková: tyčinka 8 cm v poměru 3 : 5 → 3 cm a 5 cm
  assert.equal(casti({ typ: 'rozdel', celek: '8', pomer: '3 : 5' }), '3; 5');
  // Wikipedie (Poměr): 1 000 Kč v poměru 7 : 3; 500 ml v poměru 5 : 2 : 3
  assert.equal(casti({ typ: 'rozdel', celek: '1000', pomer: '7 : 3' }), '700; 300');
  assert.equal(casti({ typ: 'rozdel', celek: '500', pomer: '5 : 2 : 3' }), '250; 100; 150');
  // Činčerová: 28 mincí v poměru 6 : 8 → 12 a 16
  assert.equal(casti({ typ: 'rozdel', celek: '28', pomer: '6 : 8' }), '12; 16');
  // ZŠ Londýnská: 1 080 Kč v poměru 2 : 3 : 4, 56 v poměru 3 : 5, 11 400 Kč v poměru 36 : 40
  assert.equal(casti({ typ: 'rozdel', celek: '1080', pomer: '2 : 3 : 4' }), '240; 360; 480');
  assert.equal(casti({ typ: 'rozdel', celek: '56', pomer: '3 : 5' }), '21; 35');
  assert.equal(casti({ typ: 'rozdel', celek: '11400', pomer: '36 : 40' }), '5400; 6000');
  // ZŠ Londýnská: šťáva 1 : 9, 5 litrů nápoje → 0,5 l koncentrátu a 4,5 l vody
  assert.equal(casti({ typ: 'rozdel', celek: '5', pomer: '1 : 9' }), '0.5; 4.5');
  // Nováková: úhly trojúhelníku 2 : 3 : 5 → 36°, 54°, 90°
  assert.equal(casti({ typ: 'rozdel', celek: '180', pomer: '2 : 3 : 5' }), '36; 54; 90');
  // periodický dílek: 100 v poměru 1 : 2
  assert.equal(resPom({ typ: 'rozdel', celek: '100', pomer: '1 : 2' }).r.casti!.map((x) => `${x.c}/${x.j}`).join('; '), '100/3; 200/3');
  assert.equal(v(res({ typ: 'dil', pomer: '3 : 4', znamy: 0, hodnota: '12', hledany: 1 })), '16');
  assert.equal(v(res({ typ: 'dil', pomer: '3 : 4', znamy: 0, hodnota: '12', hledany: 'celek' })), '28');
  assert.equal(v(res({ typ: 'dil', pomer: '5 : 3', znamy: 'rozdil', hodnota: '10', hledany: 1 })), '15');
  // ZŠ Londýnská: po zlevnění v poměru 3 : 4 stojí zboží 120 Kč → původně 160 Kč
  assert.equal(v(res({ typ: 'dil', pomer: '3 : 4', znamy: 0, hodnota: '120', hledany: 1 })), '160');
});

test('úměra a postupný poměr', () => {
  // Nováková: 3 : x = 27 : 18 → x = 2
  assert.equal(v(res({ typ: 'umera', zapis: '3 : x = 27 : 18' })), '2');
  assert.equal(v(res({ typ: 'umera', zapis: '5 : 2 = 7,5 : x' })), '3');
  assert.equal(v(res({ typ: 'umera', zapis: 'x : 4 = 9 : 12' })), '3');
  assert.equal(v(res({ typ: 'umera', zapis: '6 : 9 = 4 : x' })), '6');
  assert.throws(() => resPom({ typ: 'umera', zapis: '3 : 4 = 6 : 8' }), ChybaPom);
  // Činčerová: šípek : rybíz 6 : 1, rybíz : kopřiva 1 : 2 → 6 : 1 : 2; mouka : cukr 2 : 1, cukr : máslo 3 : 1 → 6 : 3 : 1
  assert.equal(s(res({ typ: 'spoj', a: '6 : 1', b: '1 : 2' }).pomer), '6 : 1 : 2');
  assert.equal(s(res({ typ: 'spoj', a: '2 : 1', b: '3 : 1', nazvy: ['mouka', 'cukr', 'máslo'] }).pomer), '6 : 3 : 1');
  assert.equal(s(res({ typ: 'spoj', a: '2 : 3', b: '4 : 5' }).pomer), '8 : 12 : 15');
  assert.equal(s(res({ typ: 'spoj', a: '4 : 6', b: '9 : 3' }).pomer), '2 : 3 : 1');
});

test('měřítko: příklady ze zdrojů', () => {
  // Wikipedie (Měřítko mapy): 1 : 200 000, 1 cm = 2 km; kurzy.cz: 1 : 50 000, 1 cm = 500 m
  assert.equal(v(res({ typ: 'skutecnost', meritko: '1 : 200 000', mapa: '1 cm', na: 'km' })), '2');
  assert.equal(v(res({ typ: 'skutecnost', meritko: '1 : 50 000', mapa: '1 cm', na: 'm' })), '500');
  // Činčerová: 1 : 25 000, 1 cm = 250 m = 0,25 km
  assert.equal(v(res({ typ: 'skutecnost', meritko: '1 : 25 000', mapa: '1 cm', na: 'km' })), '0.25');
  // Nováková (tabulka): 1 : 300, 5 cm → 15 m; 1 : 750, 9 m → 1,2 cm; 1 : 2 400, 3,6 dm → 864 m;
  // 40 : 1, 64 cm → 1,6 cm; 4,8 cm a 9,6 km → 1 : 200 000; pozemek 74 m : 4 = 18,5 m, 1 : 500 → 3,7 cm
  assert.equal(v(res({ typ: 'skutecnost', meritko: '1 : 300', mapa: '5 cm', na: 'm' })), '15');
  assert.equal(v(res({ typ: 'mapa', meritko: '1 : 750', skutecnost: '9 m' })), '1.2');
  assert.equal(v(res({ typ: 'skutecnost', meritko: '1 : 2 400', mapa: '3,6 dm', na: 'm' })), '864');
  assert.equal(v(res({ typ: 'skutecnost', meritko: '40 : 1', mapa: '64 cm', na: 'cm' })), '1.6');
  assert.equal(s(res({ typ: 'urcit', mapa: '4,8 cm', skutecnost: '9,6 km' }).pomer), '1 : 200000');
  assert.equal(v(res({ typ: 'mapa', meritko: '1 : 500', skutecnost: '18,5 m' })), '3.7');
  // Nováková: šnek 7 cm nakreslený jako 5 cm → 1 : 1,4
  assert.equal(s(res({ typ: 'urcit', mapa: '5 cm', skutecnost: '7 cm' }).pomer), '1 : 1.4');
  // Činčerová: 5 km v 1 : 50 000 → 10 cm; 15 cm a 300 km → 1 : 2 000 000; pokoj 8 m v 1 : 50 → 16 cm
  assert.equal(v(res({ typ: 'mapa', meritko: '1 : 50 000', skutecnost: '5 km' })), '10');
  assert.equal(s(res({ typ: 'urcit', mapa: '15 cm', skutecnost: '300 km' }).pomer), '1 : 2000000');
  assert.equal(v(res({ typ: 'mapa', meritko: '1 : 50', skutecnost: '8 m' })), '16');
  assert.equal(s(res({ typ: 'urcit', mapa: '64 cm', skutecnost: '1,6 cm' }).pomer), '40 : 1');
  assert.throws(() => resPom({ typ: 'skutecnost', meritko: '1 : 100', mapa: '3 l', na: 'm' }), ChybaPom);
});

test('kontrola odpovědí: poměr', () => {
  assert.equal(zkontrolujPomer(['3', '4'], '3 : 4').stav, 'spravne');
  assert.equal(zkontrolujPomer(['3', '4'], '3:4').stav, 'spravne');
  assert.equal(zkontrolujPomer(['3', '4'], '6 : 8').stav, 'zkratit');
  assert.equal(zkontrolujPomer(['3', '4'], '1,5 : 2').stav, 'zkratit');
  assert.equal(zkontrolujPomer(['3', '4'], '4 : 3').stav, 'spatne');
  assert.match(zkontrolujPomer(['3', '4'], '4 : 3').zprava, /opačném pořadí/);
  assert.equal(zkontrolujPomer(['3', '4'], '3 : 5').stav, 'spatne');
  assert.equal(zkontrolujPomer(['2', '3', '5'], '2 : 3').stav, 'spatne');
  assert.equal(zkontrolujPomer(['2', '3', '5'], '4 : 6 : 10').stav, 'zkratit');
  assert.equal(zkontrolujPomer(['3', '4'], 'tři').stav, 'neplatne');
  assert.equal(zkontrolujPomer(['1', '50000'], '1 : 50 000', true).stav, 'spravne');
  assert.equal(zkontrolujPomer(['1', '50000'], '2 : 100000', true).stav, 'zkratit');
  assert.equal(zkontrolujPomer(['10', '1'], '10 : 1', true).stav, 'spravne');
  assert.equal(zkontrolujPomer(['10', '1'], '1 : 0,1', true).stav, 'zkratit');
});

test('kontrola odpovědí: části', () => {
  assert.equal(zkontrolujCasti(['21', '35'], '21; 35').stav, 'spravne');
  assert.equal(zkontrolujCasti(['21', '35'], '21 a 35').stav, 'spravne');
  assert.equal(zkontrolujCasti(['21', '35'], '35; 21').stav, 'spatne');
  assert.match(zkontrolujCasti(['21', '35'], '35; 21').zprava, /pořadí/);
  assert.match(zkontrolujCasti(['21', '35'], '20; 36').zprava, /celek/);
  assert.match(zkontrolujCasti(['21', '35'], '15; 25').zprava, /správném poměru/);
  assert.equal(zkontrolujCasti(['21', '35'], '21').stav, 'spatne');
  assert.equal(zkontrolujCasti(['0.5', '4.5'], '0,5; 4,5').stav, 'spravne');
  assert.equal(zkontrolujCasti(['21', '35'], 'xx').stav, 'neplatne');
});
