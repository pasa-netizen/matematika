import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dniVMesici,
  dnyPostup,
  dobaPostup,
  jePrestupny,
  jednotkaC,
  MESTA,
  pasmoPostup,
  posunPostup,
  prectiCas,
  prectiUdajeC,
  prectiUTC,
  prestupnyPostup,
  prevodPostupC,
  resC,
  rozlozPostupC,
  textCas,
  textUTC,
  zkontrolujCas,
  zkontrolujDobu,
  type UdajC,
} from './cas.ts';
import { r, rovnaR } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const u = (s: string): UdajC[] => {
  const x = prectiUdajeC(s);
  assert.ok(x, `nerozumím ${s}`);
  return x;
};
const cas = (s: string) => prectiCas(s)!;
const platiVse = (t: string) => zkontrolujTex(t).every((k) => k.plati);

test('převodní vztahy (vyhláška 264/2000 Sb.: min = 60 s, h = 3 600 s, d = 86 400 s)', () => {
  assert.ok(rovnaR(prevodPostupC(u('1 h'), jednotkaC('s')).vysl!, r(3600)));
  assert.ok(rovnaR(prevodPostupC(u('1 den'), jednotkaC('s')).vysl!, r(86400)));
  assert.ok(rovnaR(prevodPostupC(u('1 den'), jednotkaC('min')).vysl!, r(1440)));
  assert.ok(rovnaR(prevodPostupC(u('1 týden'), jednotkaC('h')).vysl!, r(168)));
  assert.ok(rovnaR(prevodPostupC(u('2 roky'), jednotkaC('mesic')).vysl!, r(24)));
  assert.ok(rovnaR(prevodPostupC(u('150 min'), jednotkaC('h')).vysl!, r(5, 2)));
  assert.ok(rovnaR(prevodPostupC(u('3/4 h'), jednotkaC('min')).vysl!, r(45)));
  assert.ok(rovnaR(prevodPostupC(u('0,1 h'), jednotkaC('min')).vysl!, r(6)));
  assert.ok(rovnaR(prevodPostupC(u('2 h 35 min'), jednotkaC('min')).vysl!, r(155)));
  assert.ok(rovnaR(prevodPostupC(u('2 h 24 min'), jednotkaC('h')).vysl!, r(12, 5)));
  // nekonečný rozvoj (100 min = 1,666… h) se nepřevádí
  assert.throws(() => prevodPostupC(u('100 min'), jednotkaC('h')));
  // roky na dny ne: měsíce mají různý počet dní
  assert.throws(() => prevodPostupC(u('1 rok'), jednotkaC('den')));
});

test('rozklad dělením se zbytkem', () => {
  assert.equal(rozlozPostupC(u('155 min'), [jednotkaC('h'), jednotkaC('min')]).zaverTex, '155\\ \\text{min} = 2\\ \\text{h}\\ 35\\ \\text{min}');
  assert.equal(rozlozPostupC(u('4000 s'), [jednotkaC('h'), jednotkaC('min'), jednotkaC('s')]).zaverTex, '4000\\ \\text{s} = 1\\ \\text{h}\\ 6\\ \\text{min}\\ 40\\ \\text{s}');
  assert.equal(rozlozPostupC(u('2,4 h'), [jednotkaC('h'), jednotkaC('min')]).zaverTex, '2{,}4\\ \\text{h} = 2\\ \\text{h}\\ 24\\ \\text{min}');
  assert.equal(rozlozPostupC(u('25 dní'), [jednotkaC('tyden'), jednotkaC('den')]).zaverTex, '25\\ \\text{dní} = 3\\ \\text{týdny}\\ 4\\ \\text{dny}');
  assert.equal(rozlozPostupC(u('30 měsíců'), [jednotkaC('rok'), jednotkaC('mesic')]).zaverTex, '30\\ \\text{měsíců} = 2\\ \\text{roky}\\ 6\\ \\text{měsíců}');
  assert.equal(rozlozPostupC(u('120 min'), [jednotkaC('h'), jednotkaC('min')]).zaverTex, '120\\ \\text{min} = 2\\ \\text{h}');
});

test('čtení údajů a času (ÚJČ: 7.30 i 7:30, hodiny jednomístně, minuty dvojmístně)', () => {
  assert.equal(prectiCas('7.30'), 450);
  assert.equal(prectiCas('7:30'), 450);
  assert.equal(prectiCas('07:30'), 450);
  assert.equal(prectiCas('18.30 h'), 1110);
  assert.equal(prectiCas('0.05'), 5);
  assert.equal(prectiCas('7.5'), null);
  assert.equal(prectiCas('24.10'), null);
  assert.equal(prectiCas('7.60'), null);
  assert.equal(textCas(450), '7.30');
  assert.equal(textCas(5), '0.05');
  assert.equal(textCas(1440), '24.00');
  assert.equal(u('2 hod. 35 minut').length, 2);
  assert.equal(u('3 dny 4 h').length, 2);
  assert.equal(prectiUdajeC('35 min 2 h'), null);
  assert.equal(prectiUdajeC('2 h 3 m'), null);
});

test('doba mezi časy po skocích (i přes půlnoc)', () => {
  assert.equal(dobaPostup(cas('7.45'), cas('10.20')).minut, 155);
  assert.equal(dobaPostup(cas('7.10'), cas('7.50')).minut, 40);
  assert.equal(dobaPostup(cas('8.00'), cas('11.00')).minut, 180);
  assert.equal(dobaPostup(cas('22.40'), cas('6.15')).minut, 455);
  assert.equal(dobaPostup(cas('23.55'), cas('0.05')).minut, 10);
  for (const [a, b] of [['7.45', '10.20'], ['22.40', '6.15'], ['20.05', '0.40'], ['9.00', '9.30']]) {
    const res = dobaPostup(cas(a), cas(b));
    for (const t of [res.zaverTex, ...res.kroky.map((k) => k.latex ?? '')]) assert.ok(platiVse(t), `${a}–${b}: ${t}`);
  }
});

test('čas plus a minus doba', () => {
  const a = posunPostup(cas('14.35'), '+', 170);
  assert.equal(textCas(a.minut!), '17.25');
  assert.equal(a.den, 0);
  const b = posunPostup(cas('22.30'), '+', 225);
  assert.equal(textCas(b.minut!), '2.15');
  assert.equal(b.den, 1);
  const c = posunPostup(cas('9.10'), '-', 85);
  assert.equal(textCas(c.minut!), '7.45');
  const d = posunPostup(cas('1.20'), '-', 150);
  assert.equal(textCas(d.minut!), '22.50');
  assert.equal(d.den, -1);
  for (const x of [a, b, c, d]) for (const k of x.kroky) assert.ok(platiVse(k.latex ?? ''), k.latex);
});

test('časová pásma (SEČ = UTC+1, Tokio UTC+9, New York UTC−5)', () => {
  const praha = { nazev: 'Praha', v: 'v Praze', posun: 60 };
  const tokio = { nazev: 'Tokio', v: 'v Tokiu', posun: 540 };
  const ny = { nazev: 'New York', v: 'v New Yorku', posun: -300 };
  const dilli = { nazev: 'Dillí', v: 'v Dillí', posun: 330 };
  assert.equal(textCas(pasmoPostup(cas('10.00'), praha, tokio).minut!), '18.00');
  const x = pasmoPostup(cas('20.00'), praha, tokio);
  assert.equal(textCas(x.minut!), '4.00');
  assert.equal(x.den, 1);
  assert.equal(textCas(pasmoPostup(cas('12.00'), praha, ny).minut!), '6.00');
  assert.equal(textCas(pasmoPostup(cas('12.00'), praha, dilli).minut!), '16.30');
  // rozdíl Tokio – New York je 14 h (9 − (−5))
  assert.equal(textCas(pasmoPostup(cas('21.00'), tokio, ny).minut!), '7.00');
  assert.equal(textUTC(60), 'UTC+1');
  assert.equal(textUTC(-300), 'UTC−5');
  assert.equal(textUTC(330), 'UTC+5:30');
  assert.equal(prectiUTC('UTC−5'), -300);
  assert.equal(prectiUTC('+5:30'), 330);
  assert.equal(prectiUTC('UTC'), 0);
});

test('tabulka měst odpovídá databázi časových pásem IANA (leden i červenec)', () => {
  const posun = (tz: string, d: string) => {
    const t = new Intl.DateTimeFormat('en', { timeZone: tz, timeZoneName: 'longOffset' }).formatToParts(new Date(d)).find((p) => p.type === 'timeZoneName')!.value;
    const m = t.match(/GMT([+-])(\d{2}):(\d{2})/);
    return m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
  };
  for (const m of MESTA) {
    assert.equal(m.leden, posun(m.tz, '2027-01-15T12:00:00Z'), `${m.nazev} v lednu`);
    assert.equal(m.cervenec, posun(m.tz, '2027-07-15T12:00:00Z'), `${m.nazev} v červenci`);
  }
});

test('přestupný rok (US Naval Observatory: 1700, 1800, 1900, 2100 ne; 1600, 2000, 2400 ano)', () => {
  for (const y of [1700, 1800, 1900, 2100, 2023, 2026, 2027]) assert.equal(jePrestupny(y), false, String(y));
  for (const y of [1600, 2000, 2400, 2024, 2028]) assert.equal(jePrestupny(y), true, String(y));
  assert.equal(prestupnyPostup(2000).zaverTex, '\\text{Ano, je přestupný.}');
  assert.equal(prestupnyPostup(1900).zaverTex, '\\text{Ne, není přestupný.}');
  assert.equal(dniVMesici(2, 2028), 29);
  assert.equal(dniVMesici(2, 2027), 28);
});

test('dny mezi daty (nezávisle přes Date)', () => {
  const pres = (d1: number, m1: number, d2: number, m2: number, y: number) => Math.round((Date.UTC(y, m2 - 1, d2) - Date.UTC(y, m1 - 1, d1)) / 86400000);
  for (const [d1, m1, d2, m2, y] of [[15, 3, 2, 4, 2027], [20, 1, 10, 3, 2028], [20, 1, 10, 3, 2027], [1, 7, 31, 8, 2026], [28, 6, 1, 9, 2029], [5, 5, 25, 5, 2030]]) {
    const res = dnyPostup({ d: d1, m: m1 }, { d: d2, m: m2 }, y);
    assert.equal(res.minut, pres(d1, m1, d2, m2, y), `${d1}. ${m1}. – ${d2}. ${m2}. ${y}`);
    assert.ok(platiVse(res.zaverTex), res.zaverTex);
  }
  assert.throws(() => dnyPostup({ d: 29, m: 2 }, { d: 1, m: 3 }, 2027));
});

test('kontrola odpovědí: denní doba a doba', () => {
  assert.equal(zkontrolujCas(1045, '17.25').stav, 'spravne');
  assert.equal(zkontrolujCas(1045, '17:25').stav, 'spravne');
  assert.equal(zkontrolujCas(1045, '5.25').stav, 'spatne');
  assert.match(zkontrolujCas(1045, '5.25').zprava, /12 hodin/);
  assert.equal(zkontrolujCas(1045, '17 h 25 min').stav, 'zkratit');
  assert.equal(zkontrolujCas(1045, '17,25').stav, 'neplatne');
  assert.equal(zkontrolujCas(425, '7.05').stav, 'spravne');
  assert.equal(zkontrolujCas(425, '7.5').stav, 'neplatne');
  const hm = ['h', 'min'];
  assert.equal(zkontrolujDobu('9300', hm, '2 h 35 min').stav, 'spravne');
  assert.equal(zkontrolujDobu('9300', hm, '2h35min').stav, 'spravne');
  assert.equal(zkontrolujDobu('9300', hm, '2 hod 35 min').stav, 'spravne');
  assert.equal(zkontrolujDobu('9300', hm, '2:35').stav, 'spravne');
  assert.equal(zkontrolujDobu('9300', hm, '155 min').stav, 'zkratit');
  assert.equal(zkontrolujDobu('9300', hm, '1 h 95 min').stav, 'zkratit');
  assert.equal(zkontrolujDobu('9300', hm, '2 h 25 min').stav, 'spatne');
  assert.equal(zkontrolujDobu('9300', hm, '155').stav, 'neplatne');
  assert.equal(zkontrolujDobu('2400', hm, '40 min').stav, 'spravne');
  const min = ['min'];
  assert.equal(zkontrolujDobu('9300', min, '155').stav, 'spravne');
  assert.equal(zkontrolujDobu('9300', min, '155 min').stav, 'spravne');
  assert.equal(zkontrolujDobu('9300', min, '2 h 35 min').stav, 'zkratit');
  assert.equal(zkontrolujDobu('9000', ['h'], '2,5').stav, 'spravne');
  assert.equal(zkontrolujDobu('9000', ['h'], '2 1/2').stav, 'neplatne');
  assert.equal(zkontrolujDobu('30', ['mesic'], '30').stav, 'spravne');
});

test('zadání pro řešené příklady a kalkulačku', () => {
  assert.equal(resC({ typ: 'prevod', x: '2 h 15 min', na: 'min' }).r.zaverTex, '2\\ \\text{h}\\ 15\\ \\text{min} = 135\\ \\text{min}');
  assert.equal(resC({ typ: 'rozloz', x: '135 min', na: ['h', 'min'] }).r.zaverTex, '135\\ \\text{min} = 2\\ \\text{h}\\ 15\\ \\text{min}');
  assert.equal(resC({ typ: 'doba', od: '7.45', do: '10.20' }).r.zaverTex, '\\text{10.20} - \\text{7.45} = 2\\ \\text{h}\\ 35\\ \\text{min}');
  assert.equal(resC({ typ: 'posun', cas: '14.35', op: '+', o: '2 h 50 min' }).r.zaverTex, '\\text{14.35} + 2\\ \\text{h}\\ 50\\ \\text{min} = \\text{17.25}');
  assert.equal(resC({ typ: 'pasmo', cas: '10.00', z: 'praha', na: 'tokio' }).r.minut, 1080);
  assert.equal(resC({ typ: 'pasmo', cas: '10.00', z: 'praha', na: 'newyork', mesic: 'cervenec' }).r.minut, 240);
  assert.equal(resC({ typ: 'dny', od: '15. 3.', do: '2. 4.', rok: 2027 }).r.minut, 18);
});
