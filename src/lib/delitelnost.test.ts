import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  cifernySoucet,
  delitele,
  delitelePostup,
  jePrvocislo,
  nasobekPostup,
  nasobky,
  nasobkyPostup,
  prectiRozklad,
  prectiSeznam,
  prvocislaDo,
  prvocisloPostup,
  rozklad,
  rozkladPostup,
  texSchema,
  znakPostup,
  ZNAKY_DELITELNOSTI,
} from './delitelnost.ts';
import { generuj } from './generator-delitelnost.ts';
import { zkontrolujOdpoved, postupSediSOdpovedi, texSpravne, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Všechny ověřitelné výpočty v postupu musí platit; vrací počet ověřených vztahů. */
function overPostup(kroky: { latex?: string }[], kde: string): number {
  let n = 0;
  for (const k of kroky)
    for (const kon of zkontrolujTex(k.latex ?? '')) {
      assert.ok(kon.plati, `${kde}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      n++;
    }
  return n;
}

test('dělitelé, násobky, prvočísla a rozklad bez postupu', () => {
  assert.deepEqual(delitele(36), [1, 2, 3, 4, 6, 9, 12, 18, 36]);
  assert.deepEqual(delitele(100), [1, 2, 4, 5, 10, 20, 25, 50, 100]); // stejně jako pracovní list ČT
  assert.deepEqual(delitele(15), [1, 3, 5, 15]);
  assert.deepEqual(delitele(7), [1, 7]);
  assert.deepEqual(delitele(1), [1]);
  assert.deepEqual(nasobky(22, 5), [22, 44, 66, 88, 110]);
  assert.equal(jePrvocislo(1), false);
  assert.equal(jePrvocislo(2), true);
  assert.equal(jePrvocislo(91), false);
  assert.equal(jePrvocislo(97), true);
  // 25 prvočísel menších než 100
  assert.deepEqual(prvocislaDo(100), [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97]);
  assert.deepEqual(rozklad(360), [2, 2, 2, 3, 3, 5]);
  assert.deepEqual(rozklad(56), [2, 2, 2, 7]);
  assert.deepEqual(rozklad(124), [2, 2, 31]);
  assert.deepEqual(rozklad(97), [97]);
  assert.equal(cifernySoucet(4572), 18);
  for (let n = 1; n <= 2000; n++) {
    const D = delitele(n);
    assert.equal(D.length === 2, jePrvocislo(n), `${n}`);
    for (let k = 1; k <= n; k++) assert.equal(D.includes(k), n % k === 0);
    if (n >= 2) {
      const r = rozklad(n);
      assert.equal(r.reduce((a, b) => a * b, 1), n);
      assert.ok(r.every(jePrvocislo));
    }
  }
});

test('znaky dělitelnosti dávají stejný výsledek jako dělení', () => {
  for (const d of ZNAKY_DELITELNOSTI)
    for (let n = 1; n <= 3000; n += d === 8 || d === 100 ? 1 : 7) {
      const r = znakPostup(n, d);
      assert.equal(r.ano, n % d === 0, `${n} a ${d}`);
      assert.match(r.zaverTex, r.ano ? /je dělitelné/ : /není dělitelné/);
      overPostup(r.kroky, `${n} a ${d}`);
    }
  // pár konkrétních případů
  assert.equal(znakPostup(1308, 4).ano, true); // dvojčíslí 08
  assert.match(znakPostup(1308, 4).kroky.map((k) => k.popis).join(' '), /Dvojčíslí 08 je dělitelné 4/);
  assert.equal(znakPostup(4572, 9).ano, true);
  assert.equal(znakPostup(4575, 9).ano, false);
  assert.equal(znakPostup(5136, 8).ano, true);
  assert.equal(znakPostup(1375, 25).ano, true);
  assert.equal(znakPostup(1385, 25).ano, false);
  assert.equal(znakPostup(91, 7).ano, true); // bez znaku: dělením
  assert.equal(znakPostup(13, 1).ano, true);
});

test('postupy: dělitelé, násobky, prvočíslo, rozklad', () => {
  const d = delitelePostup(36);
  assert.match(d.zaverTex, /1, 2, 3, 4, 6, 9, 12, 18, 36$/);
  assert.match(d.kroky[1].popis, /5/); // 5 číslo 36 nedělí
  assert.ok(overPostup(d.kroky, 'dělitelé 36') >= 5);
  assert.match(delitelePostup(13).kroky.at(-1)!.popis, /prvočíslo/);
  assert.ok(overPostup(nasobkyPostup(7, 5).kroky, 'násobky 7') === 5);

  const p = prvocisloPostup(91);
  assert.equal(p.prvocislo, false);
  assert.match(p.zaverTex, /91 = 7 \\cdot 13/);
  const q = prvocisloPostup(113);
  assert.equal(q.prvocislo, true);
  assert.match(q.kroky.at(-2)!.latex!, /11 \\cdot 11 = 121 > 113/);
  assert.equal(prvocisloPostup(1).prvocislo, false);
  assert.equal(prvocisloPostup(2).prvocislo, true);
  assert.equal(prvocisloPostup(3).prvocislo, true);

  const r = rozkladPostup(360);
  assert.equal(r.zaverTex, '360 = 2 \\cdot 2 \\cdot 2 \\cdot 3 \\cdot 3 \\cdot 5');
  assert.ok(overPostup(r.kroky, 'rozklad 360') >= 5);
  assert.match(texSchema(30), /30 & 2 \\\\ 15 & 3 \\\\ 5 & 5 \\\\ 1 &/);
  assert.match(rozkladPostup(13).zaverTex, /prvočíslo/);

  for (let n = 1; n <= 1500; n++) {
    overPostup(delitelePostup(n).kroky, `dělitelé ${n}`);
    overPostup(prvocisloPostup(n).kroky, `prvočíslo ${n}`);
    if (n >= 2) overPostup(rozkladPostup(n).kroky, `rozklad ${n}`);
    for (const m of [3, 7, 12]) {
      const x = nasobekPostup(n, m);
      assert.equal(x.ano, n % m === 0);
      overPostup(x.kroky, `${n} násobek ${m}`);
    }
  }
});

test('čtení a kontrola odpovědí: seznam a rozklad', () => {
  assert.deepEqual(prectiSeznam('1, 2, 3,4 ;6'), [1, 2, 3, 4, 6]);
  assert.deepEqual(prectiSeznam('1 2 a 4'), [1, 2, 4]);
  assert.equal(prectiSeznam('1, 2, x'), null);
  assert.deepEqual(prectiRozklad('2 · 2 · 3'), [2, 2, 3]);
  assert.deepEqual(prectiRozklad('12 = 2*2*3'), [2, 2, 3]);
  assert.deepEqual(prectiRozklad('2^2 x 3'), [2, 2, 3]);
  assert.deepEqual(prectiRozklad('2.2.3'), [2, 2, 3]);
  assert.equal(prectiRozklad('2 + 3'), null);

  const s = { typ: 'seznam' as const, hodnoty: [1, 2, 3, 6] };
  assert.equal(zkontrolujOdpoved(s, '6, 3, 2, 1').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(s, '1, 2, 3').stav, 'spatne');
  assert.match(zkontrolujOdpoved(s, '1, 2, 3').zprava, /chybí/);
  assert.match(zkontrolujOdpoved(s, '1, 2, 3, 4, 6').zprava, /4 sem nepatří/);
  assert.equal(zkontrolujOdpoved(s, 'jedna').stav, 'neplatne');

  const r = { typ: 'rozklad' as const, cislo: 60, cinitele: [2, 2, 3, 5] };
  assert.equal(zkontrolujOdpoved(r, '5*3*2*2').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(r, '2^2*3*5').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(r, '4*3*5').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(r, '1*2*2*3*5').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(r, '2*3*5').stav, 'spatne');

  const a = { typ: 'anoNe' as const, ano: false };
  assert.equal(zkontrolujOdpoved(a, 'ne').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(a, 'ano').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(a, '').stav, 'neplatne');
});

/** Správná odpověď tak, jak by ji zapsal žák. */
function vstupSpravne(o: ReturnType<typeof generuj>['odpoved']): string {
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'seznam') return o.hodnoty.join(', ');
  if (o.typ === 'rozklad') return o.cinitele.join('*');
  if (o.typ === 'cislo') return String(o.hodnota);
  throw new Error(`neočekávaný typ ${o.typ}`);
}

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    let ano = 0;
    let anoNe = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi`);
      assert.equal(zkontrolujOdpoved(p.odpoved, vstupSpravne(p.odpoved)).stav, 'spravne', p.id);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni) overPostup(cast.reseni.kroky, p.id);
      const o = p.odpoved;
      if (o.typ === 'seznam') assert.ok(o.hodnoty.length >= 1 && o.hodnoty.length <= 16, `${p.id}: ${o.hodnoty}`);
      if (o.typ === 'rozklad') assert.ok(o.cinitele.length >= 2 && o.cislo <= 600, p.id);
      if (o.typ === 'anoNe') {
        anoNe++;
        if (o.ano) ano++;
      }
      typy.add(`${u}:${p.slovni ? 'slovni' : o.typ}`);
    }
    // odpovědi ano/ne zhruba vyrovnané
    if (anoNe) assert.ok(ano / anoNe > 0.35 && ano / anoNe < 0.65, `úroveň ${u}: ano ${ano} z ${anoNe}`);
  }
  assert.ok(typy.size >= 9, [...typy].join(', '));
});

test('generátor: vynucené typy pro kontrolní test', () => {
  const vynucene: [Uroven, string, string][] = [
    [1, 'nasobky', 'seznam'],
    [1, 'znak', 'anoNe'],
    [2, 'delitele', 'seznam'],
    [2, 'znak', 'anoNe'],
    [2, 'prvocislo', 'anoNe'],
    [3, 'rozklad', 'rozklad'],
    [3, 'doplnCifru', 'seznam'],
  ];
  for (const [u, typ, odp] of vynucene)
    for (let seed = 1; seed <= 300; seed++) assert.equal(generuj(u, seed, { typ }).odpoved.typ, odp, `${typ} ${seed}`);
  for (let seed = 1; seed <= 300; seed++) assert.ok(generuj(3, seed, { typ: 'slovni' }).slovni);
});
