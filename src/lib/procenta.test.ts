import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  castPostup,
  ChybaPr,
  oKolikPostup,
  pocetPostup,
  postupnaPostup,
  prectiPrevod,
  prevodPostup,
  puvodniPostup,
  resPr,
  zakladPostup,
  zmenaPostup,
  type ReseniPr,
  type ZadaniPr,
} from './procenta.ts';
import { prectiCislo, r, strR, type R } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const c = (s: string): R => prectiCislo(s)!;
const u = (s: string, t?: string) => (t ? { x: c(s), t } : { x: c(s) });

/** všechny výpočty v krocích (i mezi $…$ v textu) a v závěru platí; vrátí počet ověřených */
function overPostup(res: ReseniPr, co: string): number {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex];
  let n = 0;
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  assert.ok(n >= 2, `${co}: ověřeno jen ${n} výpočtů`);
  return n;
}

test('procentová část: příklady ze zdrojů', () => {
  // Broncová: provaz 70 cm, ustřiženo 20 % → 14 cm
  const provaz = castPostup(u('70', 'cm'), c('20'));
  assert.equal(strR(provaz.vysl), '14');
  assert.match(provaz.zaverTex, /č = 14\\ \\text\{cm\}/);
  overPostup(provaz, 'provaz');
  // Šteflíčková (Běloun): 5 % z 5 mil. ha = 0,25 mil. ha
  assert.equal(strR(castPostup(u('5'), c('5')).vysl), '0.25');
  // Wikipedie: 45 % z 20 žákyň = 9
  assert.equal(strR(castPostup(u('20'), c('45')).vysl), '9');
  // Wikipedie: 125 % průměru 200 je 250 (víc než 100 % → víc než základ)
  const nad = castPostup(u('200'), c('125'));
  assert.equal(strR(nad.vysl), '250');
  assert.ok(nad.kroky.some((k) => k.popis.includes('větší než základ')));
  overPostup(nad, '125 %');
  // zlomkem: 75 % = 3/4
  const tri = castPostup(u('80'), c('75'));
  assert.ok(tri.kroky.some((k) => k.popis.includes('tři čtvrtiny')));
  overPostup(tri, '75 %');
  // desetinná procenta
  assert.equal(strR(castPostup(u('640', 'Kč'), c('2.5')).vysl), '16');
  // promile: stoupání trati 20 ‰ → 20 m na 1 km (Wikipedie)
  const trat = castPostup(u('1000', 'm'), c('20'), 'promile');
  assert.equal(strR(trat.vysl), '20');
  overPostup(trat, 'trať');
});

test('základ: příklady ze zdrojů', () => {
  // Šteflíčková (Žůrek): házenkář 60 % … 9 střel → 15
  const h = zakladPostup(u('9', 'střel'), c('60'));
  assert.equal(strR(h.vysl), '15');
  overPostup(h, 'házenkář');
  // Broncová: 125 % … 100 → 80; hrozny 25 % … 250 g → 1 000 g
  assert.equal(strR(zakladPostup(u('100'), c('125')).vysl), '80');
  assert.equal(strR(zakladPostup(u('250', 'g'), c('25')).vysl), '1000');
  // Šteflíčková (Koman a kol.): 25 % … 30 000 dětí → 120 000
  assert.equal(strR(zakladPostup(u('30000'), c('25')).vysl), '120000');
  // nekonečný rozvoj: 7 je 3 % → 233,33…
  const nek = zakladPostup(u('7'), c('3'));
  assert.match(nek.zaverTex, /\\doteq 233\{,\}33/);
  overPostup(nek, 'nekonečný');
  // promile: 7 ‰ novorozenců je 14 → 2 000
  assert.equal(strR(zakladPostup(u('14'), c('7'), 'promile').vysl), '2000');
});

test('počet procent: příklady ze zdrojů', () => {
  // Šteflíčková (Koman a kol.): Alena 34 bodů ze 40 → 85 %
  const a = pocetPostup(u('34', 'bodů'), u('40', 'bodů'));
  assert.equal(strR(a.vysl), '85');
  assert.equal(a.zaverTex, 'p = 85\\,\\%');
  overPostup(a, 'Alena');
  // 1 z 3 → 33,33 %
  const t = pocetPostup(u('1'), u('3'));
  assert.equal(t.zaverTex, 'p \\doteq 33{,}33\\,\\%');
  overPostup(t, 'třetina');
  // promile: 216 z 24 000 → 9 ‰
  const pr = pocetPostup(u('216'), u('24000'), 'promile');
  assert.equal(strR(pr.vysl), '9');
  assert.equal(pr.zaverTex, 'p = 9\\,\\text{‰}');
  overPostup(pr, 'promile');
});

test('zvýšení a snížení: příklady ze zdrojů', () => {
  // Šteflíčková (Novotná a kol.): žehlička 1 250 Kč zlevněná o 12 % → 1 100 Kč
  const z = zmenaPostup(u('1250', 'Kč'), c('12'), 'sniz');
  assert.equal(strR(z.vysl), '1100');
  assert.equal(z.zaverTex, 'x = 1100\\ \\text{Kč}');
  overPostup(z, 'žehlička');
  // Wikipedie: 100 Kč zdražené o 15 % → 115 Kč, se slevou 15 % → 85 Kč
  assert.equal(strR(zmenaPostup(u('100'), c('15'), 'zvys').vysl), '115');
  assert.equal(strR(zmenaPostup(u('100'), c('15'), 'sniz').vysl), '85');
  // Šteflíčková (Odvárko, Kadleček): 67 kg jablek po 12 Kč, sleva 5 % → 763,80 Kč
  assert.equal(strR(zmenaPostup(u('804'), c('5'), 'sniz').vysl), '763.8');
  assert.throws(() => zmenaPostup(u('100'), c('120'), 'sniz'), ChybaPr);
});

test('původní hodnota: příklady ze zdrojů', () => {
  // Broncová: zvýšení o 25 % na 100 → 80 (ne 75)
  const p = puvodniPostup(u('100'), c('25'), 'zvys');
  assert.equal(strR(p.vysl), '80');
  assert.ok(p.kroky.some((k) => k.popis.includes('vyšlo 75')));
  overPostup(p, 'produkty');
  // Šteflíčková (Koman a kol.): stromů přibylo 50 % na 300 → 200 původně
  assert.equal(strR(puvodniPostup(u('300'), c('50'), 'zvys').vysl), '200');
  // Broncová: hrozny ztratily 75 % hmotnosti, rozinky 250 g → 1 000 g
  assert.equal(strR(puvodniPostup(u('250', 'g'), c('75'), 'sniz').vysl), '1000');
  // Šteflíčková (Husar): telefon po slevě 25 % stál 5 160 → 6 880, po slevě 20 % → 8 600
  assert.equal(strR(puvodniPostup(u('5160'), c('25'), 'sniz').vysl), '6880');
  assert.equal(strR(puvodniPostup(u('6880'), c('20'), 'sniz').vysl), '8600');
  assert.throws(() => puvodniPostup(u('10'), c('100'), 'sniz'), ChybaPr);
});

test('o kolik procent: příklady ze zdrojů', () => {
  // Šteflíčková: halenka 650 Kč → 455 Kč, zlevněná o 30 %
  const h = oKolikPostup(u('650', 'Kč'), u('455', 'Kč'));
  assert.equal(strR(h.vysl), '30');
  assert.equal(h.smer, 'sniz');
  overPostup(h, 'halenka');
  // Broncová: lízátko 12 Kč → 15 Kč, o 25 %
  const l = oKolikPostup(u('12'), u('15'));
  assert.equal(strR(l.vysl), '25');
  assert.equal(l.smer, 'zvys');
  overPostup(l, 'lízátko');
  // Šteflíčková (Koman a kol.): stromy 200 → 300, o 50 %
  assert.equal(strR(oKolikPostup(u('200'), u('300')).vysl), '50');
  assert.throws(() => oKolikPostup(u('5'), u('5')), ChybaPr);
});

test('změny po sobě: příklady ze zdrojů', () => {
  // Šteflíčková (Husar): rádio 4 400 Kč, +20 %, −20 % → 4 224 Kč, celkem o 4 % levnější
  const radio = postupnaPostup(u('4400', 'Kč'), [c('20'), c('-20')]);
  assert.equal(strR(radio.hodnota), '4224');
  assert.equal(strR(radio.celkem), '96');
  assert.equal(radio.zaverTex, 'p = 4\\,\\%');
  assert.ok(radio.kroky.some((k) => k.popis.includes('nevyruší')));
  overPostup(radio, 'rádio');
  // Wikipedie: +10 % a −10 % → 99 %
  assert.equal(strR(postupnaPostup(u('100'), [c('10'), c('-10')]).celkem), '99');
  // Šteflíčková (Husar): telefon 8 600 Kč, −20 %, −25 % → 5 160 Kč
  const tel = postupnaPostup(u('8600', 'Kč'), [c('-20'), c('-25')], 'hodnota');
  assert.equal(strR(tel.hodnota), '5160');
  assert.equal(tel.zaverTex, 'x = 5160\\ \\text{Kč}');
  overPostup(tel, 'telefon');
});

test('převody procent, zlomků a desetinných čísel', () => {
  const p35 = prevodPostup(prectiPrevod('35 %')!);
  assert.equal(p35.zaverTex, '35\\,\\% = \\frac{7}{20} = 0{,}35');
  overPostup(p35, '35 %');
  const p45 = prevodPostup(prectiPrevod('4,5 %')!);
  assert.equal(strR(p45.hodnota), '0.045');
  overPostup(p45, '4,5 %');
  const pr = prevodPostup(prectiPrevod('3 ‰')!);
  assert.equal(strR(pr.hodnota), '0.003');
  assert.equal(strR(pr.procenta), '0.3');
  overPostup(pr, '3 ‰');
  const z = prevodPostup(prectiPrevod('3/4')!);
  assert.equal(z.zaverTex, '\\frac{3}{4} = 75\\,\\%');
  overPostup(z, '3/4');
  const o = prevodPostup(prectiPrevod('3/8')!);
  assert.equal(strR(o.procenta), '37.5');
  overPostup(o, '3/8');
  const d = prevodPostup(prectiPrevod('0,07')!);
  assert.equal(strR(d.procenta), '7');
  overPostup(d, '0,07');
  const t = prevodPostup(prectiPrevod('1/3')!);
  assert.match(t.zaverTex, /\\doteq 33\{,\}33\\,\\%/);
  assert.equal(prectiPrevod('abc'), null);
  assert.equal(prectiPrevod('3/0'), null);
});

test('zadání textem (řešené příklady a kalkulačka)', () => {
  const zadani: ZadaniPr[] = [
    { typ: 'cast', z: '350 Kč', p: '20' },
    { typ: 'cast', z: '1 000 m', p: '20', promile: true },
    { typ: 'zaklad', c: '9 střel', p: '60 %' },
    { typ: 'pocet', c: '34 bodů', z: '40 bodů' },
    { typ: 'zmena', z: '1 250 Kč', p: '12', smer: 'sniz' },
    { typ: 'puvodni', nova: '100', p: '25', smer: 'zvys' },
    { typ: 'oKolik', z: '650 Kč', nova: '455 Kč' },
    { typ: 'postupna', z: '4 400 Kč', zmeny: ['+20', '−20'] },
    { typ: 'prevod', x: '3/8' },
  ];
  for (const z of zadani) {
    const x = resPr(z);
    assert.ok(x.titulek.length > 0);
    assert.ok(!/NaN|undefined|null/.test(JSON.stringify(x, (_k, v) => (typeof v === 'bigint' ? String(v) : v))), JSON.stringify(z));
  }
  assert.equal(resPr({ typ: 'cast', z: '350 Kč', p: '20' }).pruh?.zaklad, '350 Kč');
  assert.throws(() => resPr({ typ: 'cast', z: 'kočka', p: '20' }), ChybaPr);
  assert.throws(() => resPr({ typ: 'postupna', z: '100', zmeny: ['20', '-20'] }), ChybaPr);
  assert.equal(strR(resPr({ typ: 'postupna', z: '100', zmeny: ['+10', '−10 %'] }).r.vysl), '1');
  assert.ok(r(1));
});
