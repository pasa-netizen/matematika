import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cteniPostup,
  jednotka,
  operacePostup,
  porovnejPostup,
  prectiJednotku,
  prectiSlozeny,
  prectiUdaj,
  prevodPostup,
  resJ,
  rozlozPostup,
  schody,
  slozenyPostup,
  zaokrouhli,
  type ReseniJ,
  type StupniceZadani,
  type ZadaniJ,
} from './jednotky.ts';
import { prectiCislo, r, textR, type R } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const c = (s: string): R => prectiCislo(s)!;
const J = jednotka;
/** převod a výsledek jako text: „3,5 km → m“ = „3 500“ */
const prevod = (x: string, z: string, na: string) => textR(prevodPostup(c(x), J(z), J(na)).vysl!);

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(res: ReseniJ, co: string) {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
  assert.ok(zkontrolujTex(res.zaverTex).length > 0, `${co}: závěr ${res.zaverTex} nejde ověřit`);
}

test('převodní vztahy: vyhláška 264/2000 Sb. a Wikipedie', () => {
  // „1 l = 1 dm³ = 10⁻³ m³“
  assert.equal(prevod('1', 'l', 'dm3'), '1');
  assert.equal(prevod('1', 'l', 'm3'), '0,001');
  // „1 ar = 10² m²“, „Násobek 10² aru se však nazývá hektar“
  assert.equal(prevod('1', 'a', 'm2'), '100');
  assert.equal(prevod('1', 'ha', 'a'), '100');
  // „1 ha je roven 10⁴ m²“, „100 hektarů dává 1 kilometr čtvereční“
  assert.equal(prevod('1', 'ha', 'm2'), '10 000');
  assert.equal(prevod('100', 'ha', 'km2'), '1');
  // litr: 1 000 cm³, ml = cm³, cl setina, dl desetina, hl = 100 l = 0,1 m³
  assert.equal(prevod('1', 'l', 'cm3'), '1000');
  assert.equal(prevod('1', 'ml', 'cm3'), '1');
  assert.equal(prevod('1', 'cl', 'l'), '0,01');
  assert.equal(prevod('1', 'dl', 'l'), '0,1');
  assert.equal(prevod('1', 'hl', 'l'), '100');
  assert.equal(prevod('1', 'hl', 'm3'), '0,1');
  // předpony: kilo 10³, deci 10⁻¹, centi 10⁻², mili 10⁻³
  assert.equal(prevod('1', 'km', 'm'), '1000');
  assert.equal(prevod('1', 'dm', 'm'), '0,1');
  assert.equal(prevod('1', 'cm', 'm'), '0,01');
  assert.equal(prevod('1', 'mm', 'm'), '0,001');
});

test('převody obsahu po stovkách (kurzy.cz, DUM, peda.net)', () => {
  assert.equal(prevod('1', 'm2', 'dm2'), '100');
  assert.equal(prevod('1', 'dm2', 'cm2'), '100');
  assert.equal(prevod('1', 'cm2', 'mm2'), '100');
  assert.equal(prevod('1', 'km2', 'm2'), '1 000 000');
  assert.equal(prevod('1', 'dm2', 'm2'), '0,01');
  assert.equal(prevod('1', 'cm2', 'm2'), '0,0001');
  assert.equal(prevod('1', 'mm2', 'm2'), '0,000 001');
  // objem po tisících
  assert.equal(prevod('1', 'm3', 'dm3'), '1000');
  assert.equal(prevod('1', 'm3', 'cm3'), '1 000 000');
  assert.equal(prevod('1', 'cm3', 'mm3'), '1000');
});

test('anglické jednotky (NIST, Wikipedie)', () => {
  assert.equal(prevod('1', 'in', 'cm'), '2,54');
  assert.equal(prevod('1', 'in', 'mm'), '25,4');
  assert.equal(prevod('1', 'ft', 'cm'), '30,48');
  assert.equal(prevod('1', 'ft', 'in'), '12');
  assert.equal(prevod('1', 'yd', 'm'), '0,9144');
  assert.equal(prevod('1', 'yd', 'ft'), '3');
  assert.equal(prevod('1', 'mi', 'm'), '1609,344');
  assert.equal(prevod('1', 'mi', 'yd'), '1760');
  assert.equal(prevod('1', 'mi', 'ft'), '5280');
  assert.equal(prevod('76,2', 'cm', 'in'), '30');
  const p = prevodPostup(r(1), J('m'), J('in'));
  assert.equal(p.priblizne, true);
  assert.equal(textR(p.vysl!), '39,37');
  overPostup(p, '1 m na palce');
});

test('čtení stupnice (Save My Exams, OpenLearn)', () => {
  // rozsah 10 °C a 5 dílků: 2 °C na dílek
  const t: StupniceZadani = { nastroj: 'teplomer', od: '0', dilek: '2', dilku: 20, popis: 5, hodnota: '16', jednotka: '°C' };
  assert.equal(textR(cteniPostup(t, true).vysl!), '2');
  assert.equal(textR(cteniPostup(t).vysl!), '16');
  // popsaný každý 1 kg, 10 dílků: 0,1 kg na dílek
  const v: StupniceZadani = { nastroj: 'vaha', od: '0', dilek: '0.1', dilku: 30, popis: 10, hodnota: '2.3', jednotka: 'kg' };
  assert.equal(textR(cteniPostup(v, true).vysl!), '0,1');
  assert.equal(textR(cteniPostup(v).vysl!), '2,3');
  // mezi dílky (interpolace) a záporné hodnoty
  const z: StupniceZadani = { nastroj: 'teplomer', od: '-20', dilek: '2', dilku: 25, popis: 5, hodnota: '-7', jednotka: '°C' };
  assert.match(cteniPostup(z).kroky[1].popis, /a půl dílku/);
  for (const s of [t, v, z]) {
    overPostup(cteniPostup(s), JSON.stringify(s));
    overPostup(cteniPostup(s, true), JSON.stringify(s));
  }
  // na konci stupnice
  overPostup(cteniPostup({ ...t, hodnota: '40' }), 'konec');
  assert.throws(() => cteniPostup({ ...t, hodnota: '41' }), /mimo/);
  assert.throws(() => cteniPostup({ ...t, hodnota: '16.5' }), /čárce/);
});

test('čtení vstupu', () => {
  assert.equal(prectiJednotku('cm2')!.id, 'cm2');
  assert.equal(prectiJednotku('cm^2')!.id, 'cm2');
  assert.equal(prectiJednotku('cm²')!.id, 'cm2');
  assert.equal(prectiJednotku('m³')!.id, 'm3');
  assert.equal(prectiJednotku('L')!.id, 'l');
  assert.equal(prectiJednotku('palců')!.id, 'in');
  assert.equal(prectiJednotku('kg'), null);
  const u = prectiUdaj('3,5 km')!;
  assert.equal(textR(u.x), '3,5');
  assert.equal(u.j.id, 'km');
  assert.equal(prectiUdaj('1 250 m')!.x.c, 1250n);
  assert.equal(prectiUdaj('250cm2')!.j.id, 'cm2');
  assert.equal(prectiUdaj('2 m 35 cm'), null);
  assert.equal(prectiUdaj('3,5'), null);
  const s = prectiSlozeny('2 m 35 cm')!;
  assert.deepEqual(s.map((x) => x.j.id), ['m', 'cm']);
  assert.equal(prectiSlozeny('2 m 35 l'), null);
});

test('schody, složený údaj, rozklad, porovnání, součet', () => {
  assert.deepEqual(schody(J('km'), J('cm'))!.map((j) => j.id), ['km', 'm', 'dm', 'cm']);
  assert.deepEqual(schody(J('dl'), J('cm3'))!.map((j) => j.id), ['dl', 'cl', 'ml', 'cm3']);
  assert.equal(schody(J('cm'), J('km')), null);
  assert.equal(textR(slozenyPostup(prectiSlozeny('2 m 35 cm')!, J('cm')).vysl!), '235');
  assert.equal(textR(slozenyPostup(prectiSlozeny('3 m 5 cm')!, J('m')).vysl!), '3,05');
  const rz = rozlozPostup(c('2,35'), J('m'), J('m'), J('cm'));
  assert.deepEqual(rz.rozklad!.map((x) => textR(x.x)), ['2', '35']);
  assert.equal(porovnejPostup(prectiUdaj('0,5 km')!, prectiUdaj('480 m')!).znak, '>');
  assert.equal(porovnejPostup(prectiUdaj('2 l')!, prectiUdaj('2 dm3')!).znak, '=');
  assert.equal(porovnejPostup(prectiUdaj('30 dm2')!, prectiUdaj('0,5 m2')!).znak, '<');
  assert.equal(textR(operacePostup(prectiUdaj('1,2 m')!, '+', prectiUdaj('35 cm')!, J('cm')).vysl!), '155');
  assert.equal(textR(operacePostup(prectiUdaj('2 l')!, '-', prectiUdaj('350 ml')!, J('l')).vysl!), '1,65');
  assert.throws(() => prevodPostup(r(1), J('m'), J('m2')), /nejde převést/);
  assert.equal(textR(zaokrouhli(c('39,370078'), 2)), '39,37');
  assert.equal(textR(zaokrouhli(c('2,345'), 2)), '2,35');
});

test('všechny převody: postup platí (každá dvojice jednotek)', () => {
  const vzorky = ['1', '3,5', '250', '0,04', '1 250'];
  const ids = ['km', 'm', 'dm', 'cm', 'mm', 'km2', 'ha', 'a', 'm2', 'dm2', 'cm2', 'mm2', 'm3', 'hl', 'dm3', 'l', 'dl', 'cl', 'cm3', 'ml', 'mm3', 'in', 'ft', 'yd', 'mi'];
  for (const a of ids) {
    for (const b of ids) {
      if (J(a).druh !== J(b).druh) continue;
      for (const x of vzorky) overPostup(prevodPostup(c(x), J(a), J(b)), `${x} ${a} → ${b}`);
    }
  }
});

test('zadání z textu (ResenyPriklad)', () => {
  const zadani: ZadaniJ[] = [
    { typ: 'prevod', x: '3,5 km', na: 'cm' },
    { typ: 'slozeny', x: '2 m 35 cm', na: 'cm' },
    { typ: 'rozloz', x: '1250 m', na: ['km', 'm'] },
    { typ: 'porovnej', a: '0,5 km', b: '480 m' },
    { typ: 'operace', a: '1,2 m', op: '+', b: '35 cm', na: 'cm' },
    { typ: 'stupnice', s: { nastroj: 'uhlomer', od: '0', dilek: '1', dilku: 180, popis: 10, hodnota: '54', jednotka: '°' } },
  ];
  for (const z of zadani) overPostup(resJ(z).r, JSON.stringify(z));
});
