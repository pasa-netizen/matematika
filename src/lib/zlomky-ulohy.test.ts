import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zl, jeZakladniTvar, type Zlomek } from './zlomky.ts';
import { prectiCislo, prectiZadani, resUlohu, texQ, type ZadaniUlohy } from './zlomky-ulohy.ts';
import { generuj } from './generator-zlomky-ulohy.ts';
import { zkontrolujOdpoved, postupSediSOdpovedi, texSpravne, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const v = (u: ZadaniUlohy): Zlomek => resUlohu(u).vysledek;

function vsechnyVypoctyPlati(u: ZadaniUlohy) {
  for (const k of resUlohu(u).kroky)
    for (const kon of zkontrolujTex(k.latex ?? '')) assert.ok(kon.plati, `${u.typ}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
}

// Řešené úlohy ze zdrojů (sedovamatika.cz, listy 14–17; skolaposkole.cz, 7. ročník) a jejich výsledky.
const ZE_ZDROJU: [ZadaniUlohy, Zlomek][] = [
  // babička měla 210 Kč, utratila 4/7, zůstalo 90 Kč
  [{ typ: 'zbytek', zlomek: zl(4, 7), celek: zl(210) }, zl(90)],
  // Petra prospí 5/12 dne: spí 10 h, vzhůru 14 h
  [{ typ: 'castZCelku', zlomek: zl(5, 12), celek: zl(24) }, zl(10)],
  [{ typ: 'zbytek', zlomek: zl(5, 12), celek: zl(24) }, zl(14)],
  // srážky 840 Kč jsou 12/100 hrubého platu: plat 7 000 Kč
  [{ typ: 'celekZCasti', zlomek: zl(12, 100), cast: zl(840) }, zl(7000)],
  // Petr ušel 15 km, to jsou 3/4 trasy: trasa 20 km
  [{ typ: 'celekZCasti', zlomek: zl(3, 4), cast: zl(15) }, zl(20)],
  // tatínek studoval 18 let, to jsou 2/5 života: 45 let
  [{ typ: 'celekZCasti', zlomek: zl(2, 5), cast: zl(18) }, zl(45)],
  // Lenka 1 750 Kč, svetr 4/7 úspor, kniha 1/3 zbytku: zůstalo 500 Kč
  [{ typ: 'castZeZbytku', celek: zl(1750), prvni: zl(4, 7), druhy: zl(1, 3) }, zl(500)],
  // Adam 90 l, třetina cestou, polovina zbytku na dovolené: zbylo 30 l
  [{ typ: 'castZeZbytku', celek: zl(90), prvni: zl(1, 3), druhy: zl(1, 2) }, zl(30)],
  // sud 24 l, odlili 3/8, pak 1/3 zbytku: zůstalo 10 l
  [{ typ: 'castZeZbytku', celek: zl(24), prvni: zl(3, 8), druhy: zl(1, 3) }, zl(10)],
  // peněženka: 1/3, pak 2/5 zbytku, zůstalo 720 Kč: na začátku 1 800 Kč
  [{ typ: 'celekZeZbytku', casti: [zl(1, 3), zl(2, 5)], zeZbytku: true, zbytek: zl(720) }, zl(1800)],
  // počítač: 1/5 a 1/2 ceny, zbylo 6 000 Kč: cena 20 000 Kč
  [{ typ: 'celekZeZbytku', casti: [zl(1, 5), zl(1, 2)], zbytek: zl(6000) }, zl(20000)],
  // plot: 1/4, 1/3, 1/6 a zbývajících 36 m: 144 m
  [{ typ: 'celekZeZbytku', casti: [zl(1, 4), zl(1, 3), zl(1, 6)], zbytek: zl(36) }, zl(144)],
  // zájezd zdražen o pětinu na 3 600 Kč: zdražen o 600 Kč
  [{ typ: 'puvodni', zlomek: zl(1, 5), smer: 'zvyseni', nova: zl(3600), ptame: 'rozdil' }, zl(600)],
  // sklad: odvezli pětinu, zbylo 9 000 kg: odvezli 2 250 kg
  [{ typ: 'puvodni', zlomek: zl(1, 5), smer: 'snizeni', nova: zl(9000), ptame: 'rozdil' }, zl(2250)],
  // ze 48 zaměstnanců 16 dojíždí: 1/3
  [{ typ: 'jakaCast', cast: zl(16), celek: zl(48) }, zl(1, 3)],
  // kniha 150 stran, přečteno 90, zbývá 60 = 2/5
  [{ typ: 'jakaCast', cast: zl(60), celek: zl(150) }, zl(2, 5)],
  // Jana: 90 stran z 240 = 3/8
  [{ typ: 'jakaCast', cast: zl(90), celek: zl(240) }, zl(3, 8)],
];

test('úlohy ze zdrojů vycházejí stejně jako ve zdrojích', () => {
  for (const [u, ocekavano] of ZE_ZDROJU) {
    assert.deepEqual(v(u), ocekavano, JSON.stringify(u));
    vsechnyVypoctyPlati(u);
  }
});

test('zbývající část a změna o část', () => {
  assert.deepEqual(v({ typ: 'zbyvajiciCast', casti: [zl(1, 4), zl(3, 8)] }), zl(3, 8));
  assert.deepEqual(v({ typ: 'zbyvajiciCast', casti: [zl(3, 10)] }), zl(7, 10));
  assert.deepEqual(v({ typ: 'zmenaO', zlomek: zl(1, 5), smer: 'zvyseni', puvodni: zl(3000) }), zl(3600));
  assert.deepEqual(v({ typ: 'zmenaO', zlomek: zl(1, 4), smer: 'snizeni', puvodni: zl(1600) }), zl(1200));
  assert.deepEqual(v({ typ: 'puvodni', zlomek: zl(1, 4), smer: 'snizeni', nova: zl(1200), ptame: 'puvodni' }), zl(1600));
});

test('necelé dílky: počítá násobením a dělením zlomkem', () => {
  const a = resUlohu({ typ: 'castZCelku', zlomek: zl(3, 4), celek: zl(5, 2) });
  assert.deepEqual(a.vysledek, zl(15, 8));
  assert.match(a.kroky[0].popis, /násobením/);
  const b = resUlohu({ typ: 'celekZCasti', zlomek: zl(3, 4), cast: zl(2) });
  assert.deepEqual(b.vysledek, zl(8, 3));
  assert.match(b.kroky[0].popis, /dělením/);
  const c = resUlohu({ typ: 'jakaCast', cast: zl(3, 4), celek: zl(3) });
  assert.deepEqual(c.vysledek, zl(1, 4));
});

test('část ze zbytku: postup upozorní, že se počítá ze zbytku', () => {
  const r = resUlohu({ typ: 'castZeZbytku', celek: zl(1750), prvni: zl(4, 7), druhy: zl(1, 3) });
  assert.ok(r.kroky.some((k) => /ze zbytku/.test(k.popis)));
});

test('nesmyslná zadání vyhodí srozumitelnou chybu', () => {
  assert.throws(() => resUlohu({ typ: 'zbyvajiciCast', casti: [zl(2, 3), zl(1, 2)] }), /aspoň 1/);
  assert.throws(() => resUlohu({ typ: 'zbytek', zlomek: zl(5, 4), celek: zl(20) }), /pravý zlomek/);
  assert.throws(() => resUlohu({ typ: 'castZCelku', zlomek: zl(1, 2), celek: zl(0) }), /kladné/);
  assert.throws(() => resUlohu({ typ: 'celekZeZbytku', casti: [zl(1, 2), zl(1, 2)], zbytek: zl(5) }), /aspoň 1/);
});

test('mezery v tisících', () => {
  assert.equal(texQ(zl(20000)), '20\\,000');
  assert.equal(texQ(zl(1750)), '1750');
  assert.equal(texQ(zl(7, 4)), '1\\frac{3}{4}');
});

test('všechny výpočty v postupech knihovny platí (mřížka zadání)', () => {
  const zlomky = [zl(1, 2), zl(1, 3), zl(2, 3), zl(3, 4), zl(2, 5), zl(5, 6), zl(3, 8), zl(7, 10)];
  const cisla = [zl(24), zl(60), zl(120), zl(35), zl(7, 2), zl(1000)];
  for (const z of zlomky)
    for (const n of cisla) {
      vsechnyVypoctyPlati({ typ: 'castZCelku', zlomek: z, celek: n });
      vsechnyVypoctyPlati({ typ: 'zbytek', zlomek: z, celek: n });
      vsechnyVypoctyPlati({ typ: 'celekZCasti', zlomek: z, cast: n });
      vsechnyVypoctyPlati({ typ: 'jakaCast', cast: z, celek: n });
      vsechnyVypoctyPlati({ typ: 'zmenaO', zlomek: z, smer: 'snizeni', puvodni: n });
      vsechnyVypoctyPlati({ typ: 'puvodni', zlomek: z, smer: 'zvyseni', nova: n, ptame: 'rozdil' });
      for (const z2 of zlomky) vsechnyVypoctyPlati({ typ: 'castZeZbytku', celek: n, prvni: z, druhy: z2 });
    }
});

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(p.slovni, `${p.id}: chybí zadání`);
      assert.ok(!/undefined|NaN|null/.test(p.slovni!), `${p.id}: ${p.slovni}`);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi`);
      const o = p.odpoved;
      const vstup = o.typ === 'cislo' ? String(o.hodnota) : o.typ === 'zlomek' ? (o.hodnota.j === 1 ? String(o.hodnota.c) : `${o.hodnota.c}/${o.hodnota.j}`) : '';
      assert.equal(zkontrolujOdpoved(o, vstup).stav, 'spravne', `${p.id}: ${vstup}`);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni)
        for (const k of cast.reseni.kroky)
          for (const kon of zkontrolujTex(k.latex ?? '')) assert.ok(kon.plati, `${p.id}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      if (o.typ === 'cislo') assert.ok(o.hodnota > 0 && o.hodnota <= 100000, `${p.id}: ${o.hodnota}`);
      if (o.typ === 'zlomek') {
        assert.ok(o.hodnota.c > 0 && jeZakladniTvar(o.hodnota), `${p.id}: ${o.hodnota.c}/${o.hodnota.j}`);
        assert.ok(o.hodnota.j <= 100, `${p.id}: velký jmenovatel`);
      }
      typy.add(`${u}:${p.reseni[0].reseni.zadaniTex.split(':')[0]}`);
    }
  }
  assert.ok(typy.size >= 10, [...typy].join(', '));
});

test('generátor: vynucené typy pro kontrolní test', () => {
  const vynucene: [Uroven, string, RegExp][] = [
    [1, 'castZCelku', /Kolik/],
    [1, 'jakaCast', /Jak/],
    [2, 'zbytek', /zůstalo|zbývá|přinesli/],
    [2, 'celekZCasti', /Kolik|Jak|Které/],
    [2, 'zbyvajiciCast', /Jak/],
    [3, 'castZeZbytku', /zbytku/],
    [3, 'celekZeZbytku', /zbýv|Zůstalo/],
    [3, 'puvodni', /slev|zdražen|odvezli/],
  ];
  for (const [u, typ, re] of vynucene)
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed, { typ });
      assert.match(p.slovni!, re, `${typ} ${seed}: ${p.slovni}`);
      assert.ok(p.zadaniTex.startsWith(typ), `${typ} ${seed}: ${p.zadaniTex}`);
    }
});

test('zadání zapsané textem', () => {
  const u = prectiZadani({ typ: 'castZeZbytku', celek: '1750', prvni: '4/7', druhy: '1/3', jednotka: 'Kč' });
  assert.deepEqual(resUlohu(u).vysledek, zl(500));
  assert.deepEqual(prectiCislo('2 1/2'), zl(5, 2));
  assert.deepEqual(prectiCislo(' 6/8 '), zl(3, 4));
  assert.equal(prectiCislo('3/0'), null);
  assert.equal(prectiCislo('abc'), null);
  assert.deepEqual(resUlohu(prectiZadani({ typ: 'zbyvajiciCast', casti: ['1/4', '3/8'] })).vysledek, zl(3, 8));
  assert.throws(() => prectiZadani({ typ: 'castZCelku', zlomek: 'x', celek: '4' }), /Nerozumím/);
});
