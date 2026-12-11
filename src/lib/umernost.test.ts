import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaUm,
  doplnTabulkuPostup,
  druhTabulky,
  prectiHodnoty,
  prectiUdajUm,
  radekZVstupu,
  resUm,
  rozpoznejPostup,
  slozenaPostup,
  trojclenka,
  trojclenkaPostup,
  tvar,
  zkontrolujHodnoty,
  type ReseniUm,
  type Udaj,
} from './umernost.ts';
import { r, strR, type R } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const u = (s: string): Udaj => prectiUdajUm(s)!;
const n = (x: number) => r(x);
const d = (s: string) => {
  const [c, des = ''] = s.split('.');
  return r(BigInt(c + des), 10n ** BigInt(des.length));
};
const rovno = (a: R, b: R) => assert.equal(strR(a), strR(b));

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí; vrací počet ověřených */
function overPostup(res: ReseniUm): number {
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex];
  let pocet = 0;
  for (const t of texty) {
    for (const kk of zkontrolujTex(t)) {
      assert.ok(kk.plati, `neplatí ${kk.vlevo} ${kk.vztah} ${kk.vpravo} (${t})`);
      pocet++;
    }
  }
  return pocet;
}

test('čtení údajů', () => {
  assert.deepEqual(prectiUdajUm('5 praček'), { x: r(5), t: 'praček' });
  assert.deepEqual(prectiUdajUm('1 800 g'), { x: r(1800), t: 'g' });
  assert.deepEqual(prectiUdajUm('0,5'), { x: r(1, 2) });
  assert.deepEqual(prectiUdajUm('3/4 l'), { x: r(3, 4), t: 'l' });
  assert.equal(prectiUdajUm('praček'), null);
  assert.deepEqual(radekZVstupu('1; 2; ?; 4,5'), [r(1), r(2), null, r(9, 2)]);
  assert.throws(() => radekZVstupu('1'), ChybaUm);
  assert.deepEqual(prectiHodnoty('48; 84; 240'), [r(48), r(84), r(240)]);
  assert.deepEqual(prectiHodnoty('1,5; 2,5'), [r(3, 2), r(5, 2)]);
  assert.equal(tvar(r(1), ['den', 'dny', 'dní', 'dne']), 'den');
  assert.equal(tvar(r(3), ['den', 'dny', 'dní', 'dne']), 'dny');
  assert.equal(tvar(r(12), ['den', 'dny', 'dní', 'dne']), 'dní');
  assert.equal(tvar(d('1.2'), ['den', 'dny', 'dní', 'dne']), 'dne');
});

test('trojčlenka: příklady ze zdrojů', () => {
  // Nováková: 5 praček 260 kg, 7 praček → 364 kg (přímá); x : 260 = 7 : 5
  const pracky = trojclenkaPostup({ druh: 'prima', a1: u('5 praček'), b1: u('260 kg'), a2: u('7 praček') });
  rovno(pracky.vysl!, n(364));
  assert.ok(pracky.kroky.some((k) => k.latex === 'x : 260 = 7 : 5'));
  assert.equal(pracky.zaverTex, 'x = 364\\ \\text{kg}');
  assert.ok(overPostup(pracky) >= 4);
  // Nováková: 2 potůčky 3 dny, 5 potůčků → 1,2 dne (nepřímá); x : 3 = 2 : 5
  const potucky = trojclenkaPostup({ druh: 'neprima', a1: u('2 potůčky'), b1: u('3 dny'), a2: u('5 potůčků'), xT: 'dne' });
  rovno(potucky.vysl!, d('1.2'));
  assert.ok(potucky.kroky.some((k) => k.latex === 'x : 3 = 2 : 5'));
  assert.ok(overPostup(potucky) >= 3);
  // Nováková: švadlena 7 dní po 2 h, 4 dny → 3,5 h (nepřímá)
  rovno(trojclenka({ druh: 'neprima', a1: u('7 dní'), b1: u('2 h'), a2: u('4 dny') }), d('3.5'));
  // Činčerová: 600 g sušených z 5 kg čerstvých, 1 800 g sušených → 15 kg čerstvých (přímá)
  rovno(trojclenka({ druh: 'prima', a1: u('600 g'), b1: u('5 kg'), a2: u('1 800 g') }), n(15));
  // Činčerová: 40 brigádníků za 3 dny, za 1 den → 120 lidí (nepřímá)
  rovno(trojclenka({ druh: 'neprima', a1: u('3 dny'), b1: u('40 lidí'), a2: u('1 den') }), n(120));
  // Wikipedie: auto za 3 h 240 km, za 7 h → 560 km; modem 25 kb/s za 240 s, 500 kb/s → 12 s
  rovno(trojclenka({ druh: 'prima', a1: u('3 h'), b1: u('240 km'), a2: u('7 h') }), n(560));
  rovno(trojclenka({ druh: 'neprima', a1: u('25 kb/s'), b1: u('240 s'), a2: u('500 kb/s') }), n(12));
  // Wikipedie: 10 dělníků 3 hodiny, 6 dělníků → 5 hodin
  rovno(trojclenka({ druh: 'neprima', a1: u('10 dělníků'), b1: u('3 h'), a2: u('6 dělníků') }), n(5));
  // Blažková: 15 m látky 450 Kč, 40 m → 1 200 Kč; 15 dělníků 20 hodin, 10 dělníků → 30 hodin
  rovno(trojclenka({ druh: 'prima', a1: u('15 m'), b1: u('450 Kč'), a2: u('40 m') }), n(1200));
  rovno(trojclenka({ druh: 'neprima', a1: u('15 dělníků'), b1: u('20 h'), a2: u('10 dělníků') }), n(30));
  // výsledek bez konečného rozvoje: zlomek ≐ setiny (Nováková: 20 · 13 500 / 12 300 ≐ 22)
  const p = trojclenkaPostup({ druh: 'neprima', a1: u('13 500 s'), b1: u('20 m/s'), a2: u('12 300 s') });
  assert.equal(p.zaverTex, 'x \\doteq 21{,}95\\ \\text{m/s}');
  overPostup(p);
  assert.throws(() => trojclenkaPostup({ druh: 'prima', a1: u('5'), b1: u('2'), a2: u('5') }), ChybaUm);
  assert.throws(() => trojclenkaPostup({ druh: 'prima', a1: u('0'), b1: u('2'), a2: u('5') }), ChybaUm);
});

test('složená trojčlenka: příklady ze zdrojů', () => {
  // Nováková: 2 kombajny, 4 h, 12 ha → 3 kombajny, 7 h: 31,5 ha
  const komb = slozenaPostup({ a1: u('2 kombajny'), b1: u('4 h'), c1: u('12 ha'), a2: u('3 kombajny'), b2: u('7 h'), druhy: ['prima', 'prima'] });
  rovno(komb.vysl!, d('31.5'));
  assert.ok(overPostup(komb) >= 3);
  // Blažková: 5 dělníků, 5 dní, 20 000 Kč → 8 dělníků, 8 dní: 51 200 Kč
  rovno(slozenaPostup({ a1: u('5 dělníků'), b1: u('5 dní'), c1: u('20000 Kč'), a2: u('8 dělníků'), b2: u('8 dní'), druhy: ['prima', 'prima'] }).vysl!, n(51200));
  // Wikipedie (tramvaje): 2 tramvaje, 720 lidí, 3 otočky → 4 tramvaje, 960 lidí: 2 otočky
  const tram = slozenaPostup({ a1: u('2 tramvaje'), b1: u('720 lidí'), c1: u('3 otočky'), a2: u('4 tramvaje'), b2: u('960 lidí'), druhy: ['neprima', 'prima'] });
  rovno(tram.vysl!, n(2));
  overPostup(tram);
});

test('tabulka: rozpoznání a doplnění podle zdrojů', () => {
  // Blažková: obdélník 24 cm², délka 1, 2, 3, 4, 6, 8, 12, 24 → šířka 24, 12, 8, 6, 4, 3, 2, 1
  const xs = [1, 2, 3, 4, 6, 8, 12, 24].map(n);
  const ys = [24, 12, 8, 6, 4, 3, 2, 1].map(n);
  const ob = rozpoznejPostup(xs, ys);
  assert.equal(ob.druh, 'neprima');
  rovno(ob.koef!, n(24));
  assert.ok(overPostup(ob) > 10);
  // Blažková: jogurt 8 Kč (1–6 kusů)
  const jog = rozpoznejPostup([1, 2, 3, 4, 5, 6].map(n), [8, 16, 24, 32, 40, 48].map(n));
  assert.equal(jog.druh, 'prima');
  rovno(jog.koef!, n(8));
  // ani jedna: y = x + 3
  const ani = rozpoznejPostup([1, 2, 3].map(n), [4, 5, 6].map(n));
  assert.equal(ani.druh, 'zadna');
  assert.ok(ani.kroky.at(-1)!.popis.includes('roste'));
  assert.equal(druhTabulky([1, 2].map(n), [2, 1].map(n)).druh, 'neprima');
  // Činčerová: pomeranče 0,5 kg 12 Kč, 5 kg 120 Kč → 2 kg 48, 3,5 kg 84, 10 kg 240
  const pom = doplnTabulkuPostup([d('0.5'), n(2), d('3.5'), n(5), n(10)], [n(12), null, null, n(120), null], 'prima');
  assert.deepEqual(pom.hodnoty!.map(strR), ['48', '84', '240']);
  rovno(pom.koef!, n(24));
  assert.ok(overPostup(pom) >= 4);
  // Nováková: tabulka 0,5 → 1, 2 → ?, ? → 5, 6 → ?: k = 2; doplněno x = 2,5, y = 4 a 12
  const nov = doplnTabulkuPostup([d('0.5'), n(2), null, n(6)], [n(1), null, n(5), null], 'prima');
  assert.deepEqual(nov.hodnoty!.map(strR), ['2.5', '4', '12']);
  // Nováková: cukrářky y = 6/x (1 → 6, 3 → 2, 4 → 1,5, 5 → 1,2)
  const cuk = doplnTabulkuPostup([1, 2, 3, 4, 5].map(n), [null, n(3), null, null, null], 'neprima');
  assert.deepEqual(cuk.hodnoty!.map(strR), ['6', '2', '1.5', '1.2']);
  overPostup(cuk);
  // Činčerová: Plzeň–Kralovice (rychlost · čas = 40), kolo 20 km/h za 2 h → chůze 5 km/h 8 h
  const pl = doplnTabulkuPostup([5, 11, 20, 55].map(n), [null, null, n(2), null], 'neprima');
  assert.equal(strR(pl.hodnoty![0]), '8');
  assert.ok(pl.kroky[1].latex!.includes('\\doteq 3{,}64'));
  overPostup(pl);
  // chyby zadání
  assert.throws(() => doplnTabulkuPostup([n(1), n(2), null], [n(3), n(5), n(7)], 'prima'), ChybaUm);
  assert.throws(() => doplnTabulkuPostup([null, n(2)], [n(3), null], 'prima'), ChybaUm);
});

test('zadání pro texty', () => {
  const t = resUm({ typ: 'trojclenka', druh: 'prima', a1: '5 praček', b1: '260 kg', a2: '7 praček' });
  rovno(t.r.vysl!, n(364));
  const s = resUm({ typ: 'slozena', radek1: ['2 kombajny', '4 h', '12 ha'], radek2: ['3 kombajny', '7 h'], druhy: ['prima', 'prima'] });
  rovno(s.r.vysl!, d('31.5'));
  const tab = resUm({ typ: 'tabulka', druh: 'prima', x: '0,5; 2; 3,5; 5; 10', y: '12; ?; ?; 120; ?', graf: { xMax: 10, yMax: 240 } });
  assert.equal(tab.graf!.body!.length, 5);
  assert.equal(tab.graf!.k, 24);
  const roz = resUm({ typ: 'rozpoznej', x: '1; 2; 3; 4', y: '24; 12; 8; 6' });
  assert.equal(roz.r.druh, 'neprima');
});

test('kontrola doplněných hodnot', () => {
  assert.equal(zkontrolujHodnoty(['48', '84', '240'], '48; 84; 240').stav, 'spravne');
  assert.equal(zkontrolujHodnoty(['48', '84', '240'], '84; 48; 240').stav, 'spatne');
  assert.equal(zkontrolujHodnoty(['48', '84', '240'], '48; 84').stav, 'spatne');
  assert.equal(zkontrolujHodnoty(['1.5', '1.2'], '1,5; 1,2').stav, 'spravne');
  assert.equal(zkontrolujHodnoty(['1.5', '1.2'], '3/2; 6/5').stav, 'spravne');
  assert.equal(zkontrolujHodnoty(['1.5'], 'abc').stav, 'neplatne');
});
