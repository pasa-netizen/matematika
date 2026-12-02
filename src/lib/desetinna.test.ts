import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  bezNul,
  cifra,
  des,
  desNaZlomekPostup,
  naMista,
  odecti,
  porovnej,
  porovnejPostup,
  prectiDes,
  prectiVyraz,
  rozborPostup,
  scitaniPostup,
  secti,
  slovy,
  texD,
  textD,
  velicinaPostup,
  JEDNOTKY,
  zaokrouhli,
  zaokrouhliPostup,
  zlomekNaDesPostup,
  type Des,
} from './desetinna.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Všechny ověřitelné výpočty v postupu (i v závěru) musí platit; vrací počet ověřených vztahů. */
function overPostup(r: { kroky: { latex?: string }[]; zaverTex?: string }, kde: string): number {
  let n = 0;
  for (const t of [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex ?? ''])
    for (const kon of zkontrolujTex(t)) {
      assert.ok(kon.plati, `${kde}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      n++;
    }
  return n;
}

/** Hodnota přes řetězec a dělení, nezávisle na knihovně (stačí pro porovnání malých čísel). */
const f = (s: string) => Number(s.replace(',', '.').replace(/\s/g, ''));

test('čtení a zápis čísla', () => {
  assert.deepEqual(prectiDes('3,25'), { n: 325, d: 2 });
  assert.deepEqual(prectiDes('3.25'), { n: 325, d: 2 });
  assert.deepEqual(prectiDes(',5'), { n: 5, d: 1 });
  assert.deepEqual(prectiDes('0,050'), { n: 50, d: 3 });
  assert.deepEqual(prectiDes('12 345,6'), { n: 123456, d: 1 });
  assert.deepEqual(prectiDes('−0,5'), { n: -5, d: 1 });
  assert.deepEqual(prectiDes('7'), { n: 7, d: 0 });
  for (const spatne of ['', ',', '3,2,1', '3,x', '1/2', '3 , 5']) assert.equal(prectiDes(spatne), null, spatne);
  assert.equal(textD(des('12,05')), '12,05');
  assert.equal(texD(des('12,05')), '12{,}05');
  assert.equal(texD(des('12345,6')), '12\\,345{,}6');
  assert.equal(textD(des('0,30')), '0,30');
  assert.deepEqual(bezNul(des('3,200')), des('3,2'));
  assert.deepEqual(naMista(des('3,5'), 3), des('3,500'));
});

test('řády: číslice na místě desetin, setin, tisícin', () => {
  // Blažková: číslo 4,7 má 4 jednotky a 7 desetin
  assert.equal(cifra(des('4,7'), 0), 4);
  assert.equal(cifra(des('4,7'), 1), 7);
  // ČT edu: řády čísla 5,269 jsou desetiny, setiny, tisíciny
  assert.deepEqual([1, 2, 3].map((r) => cifra(des('5,269'), r)), [2, 6, 9]);
  assert.equal(cifra(des('40,7'), -1), 4);
  assert.equal(cifra(des('40,7'), 0), 0);
  assert.equal(cifra(des('3,2'), 2), 0);
});

test('čtení slovy podle zdrojů', () => {
  // Blažková (MU)
  assert.equal(slovy(des('0,02')), 'nula celá dvě setiny');
  assert.equal(slovy(des('0,20')), 'nula celá dvacet setin');
  assert.equal(slovy(des('0,45')), 'nula celá čtyřicet pět setin');
  assert.equal(slovy(des('1,08')), 'jedna celá osm setin');
  assert.equal(slovy(des('1,80')), 'jedna celá osmdesát setin');
  assert.equal(slovy(des('8,05')), 'osm celých pět setin');
  assert.equal(slovy(des('0,003')), 'nula celá tři tisíciny');
  // pracovní list ZŠ Zaječí (podle učebnice Odvárko, Kadleček)
  assert.equal(slovy(des('6,8')), 'šest celých osm desetin');
  assert.equal(slovy(des('0,0007')), 'nula celá sedm desetitisícin');
  assert.equal(slovy(des('135,024')), 'sto třicet pět celých dvacet čtyři tisíciny');
  assert.equal(slovy(des('1,28')), 'jedna celá dvacet osm setin');
  assert.equal(slovy(des('1,1')), 'jedna celá jedna desetina');
  assert.equal(slovy(des('0,03')), 'nula celá tři setiny');
  assert.equal(slovy(des('12,005')), 'dvanáct celých pět tisícin');
  assert.equal(slovy(des('4,000')), 'čtyři celé');
  // tvary, které neumíme spolehlivě vyskloňovat, se nevrací
  assert.equal(slovy(des('21,5')), null);
  assert.equal(slovy(des('3,21')), null);
  assert.equal(slovy(des('1234,5')), null);
  assert.equal(slovy(des('2,5')), 'dvě celé pět desetin');
  assert.equal(slovy(des('11,11')), 'jedenáct celých jedenáct setin');
});

test('desetinné zlomky podle zdrojů', () => {
  // ZŠ Zaječí: 23/10 = 2,3; 5/100 = 0,05; 3456/1000 = 3,456; 3,04 = 304/100; 6,655 = 6655/1000; 321,9 = 3219/10
  const naDes: [number, number, string][] = [
    [23, 1, '2{,}3'],
    [5, 2, '0{,}05'],
    [3456, 3, '3{,}456'],
    [1, 1, '0{,}1'],
    [7, 3, '0{,}007'],
  ];
  for (const [c, k, v] of naDes) {
    const r = zlomekNaDesPostup(c, k);
    assert.ok(r.zaverTex.endsWith(`= ${v}`), r.zaverTex);
    assert.ok(overPostup(r, `${c}/10^${k}`) >= 1);
  }
  const naZl: [string, string][] = [
    ['3,04', '\\frac{304}{100}'],
    ['6,655', '\\frac{6655}{1000}'],
    ['321,9', '\\frac{3219}{10}'],
    ['0,45', '\\frac{45}{100}'],
  ];
  for (const [x, z] of naZl) {
    const r = desNaZlomekPostup(des(x));
    assert.ok(r.zaverTex.endsWith(z), r.zaverTex);
    assert.ok(overPostup(r, x) >= 1);
  }
});

test('porovnávání podle zdrojů a porovnání s hodnotou', () => {
  const p: [string, string, number][] = [
    // Blažková: typické chyby 8,7 < 8,65 a 9,78 > 12,3 (správně je to naopak)
    ['8,7', '8,65', 1],
    ['9,78', '12,3', -1],
    // ZŠ Zaječí
    ['7,2', '7,2005', -1],
    ['65,0', '65', 0],
    ['201,2', '102,2', 1],
    ['8,001', '8,008', -1],
    ['4,009', '3,999', 1],
    ['12,5020', '12,5021', -1],
    ['43,043', '43,034', 1],
    ['0,009', '0,01', -1],
    ['15,264', '16,246', -1],
    ['9,000', '9,00000', 0],
  ];
  for (const [a, b, v] of p) assert.equal(porovnej(des(a), des(b)), v, `${a} ? ${b}`);
  for (let i = 0; i < 3000; i++) {
    const a = { n: (i * 7919) % 5000, d: i % 4 };
    const b = { n: (i * 104729) % 5000, d: (i >> 2) % 4 };
    assert.equal(porovnej(a, b), Math.sign(f(textD(a)) - f(textD(b))), `${textD(a)} ? ${textD(b)}`);
  }
  for (const [a, b] of [['8,7', '8,65'], ['9,78', '12,3'], ['0,5', '0,50'], ['3,09', '3,1'], ['43,043', '43,034']]) {
    const r = porovnejPostup(des(a), des(b));
    assert.ok(overPostup(r, `${a} ? ${b}`) >= 1, `${a} ? ${b}: nic neověřeno`);
    assert.ok(r.zaverTex.includes(` ${r.znak} `));
  }
});

test('zaokrouhlování podle zdrojů', () => {
  const p: [string, number, string][] = [
    // Blažková (MU)
    ['5,32', 1, '5,3'],
    ['12,44', 1, '12,4'],
    ['7,03', 1, '7,0'],
    ['6,15', 1, '6,2'],
    ['8,89', 1, '8,9'],
    ['15,96', 1, '16,0'],
    ['53,19', 0, '53'],
    ['27,72', 0, '28'],
    ['49,66', 0, '50'],
    // ČŠI
    ['2,156', 1, '2,2'],
    ['7,545', 1, '7,5'],
    ['0,94', 1, '0,9'],
    ['39,94', 1, '39,9'],
    ['39,96', 1, '40,0'],
    ['40,03', 1, '40,0'],
    ['40,049', 1, '40,0'],
    ['75,5432', 1, '75,5'],
    // matweb
    ['0,327', 2, '0,33'],
    ['0,327', 1, '0,3'],
    ['96,6', 0, '97'],
    // ZŠ Zaječí: na desetiny, setiny, jednotky
    ['4,12', 1, '4,1'],
    ['53,09', 1, '53,1'],
    ['0,88', 1, '0,9'],
    ['1,008', 1, '1,0'],
    ['780,35', 1, '780,4'],
    ['99,11', 1, '99,1'],
    ['23,301', 1, '23,3'],
    ['5,4286', 1, '5,4'],
    ['7,102', 2, '7,10'],
    ['153,067', 2, '153,07'],
    ['0,568', 2, '0,57'],
    ['2,007', 2, '2,01'],
    ['80,135', 2, '80,14'],
    ['9,010', 2, '9,01'],
    ['23,389', 2, '23,39'],
    ['5,40286', 2, '5,40'],
    ['0,102', 0, '0'],
    ['153,66', 0, '154'],
    ['52,568', 0, '53'],
    ['7,007', 0, '7'],
    ['88,535', 0, '89'],
    ['9,710', 0, '10'],
    ['1323,389', 0, '1323'],
    ['6,402086', 0, '6'],
    // přirozená čísla (MU, zaokrouhlování přirozených čísel; matweb)
    ['26479', -3, '26000'],
    ['26789', -3, '27000'],
    ['746', -2, '700'],
    ['55', -1, '60'],
  ];
  for (const [x, r, v] of p) assert.equal(textD(zaokrouhli(des(x), r)), textD(des(v)).replace(/ /g, ' '), `${x} na řád ${r}`);
  // postupné zaokrouhlování dá jiný výsledek (ČŠI): 7,545 → 7,55 → 7,6
  assert.equal(textD(zaokrouhli(zaokrouhli(des('7,545'), 2), 1)), '7,6');
});

test('zaokrouhlování: obecná vlastnost a postup', () => {
  for (let i = 1; i < 4000; i++) {
    const x: Des = { n: (i * 7919) % 100000, d: 1 + (i % 4) };
    for (const r of [-1, 0, 1, 2, 3]) {
      if (r >= x.d) continue;
      const y = zaokrouhli(x, r);
      assert.equal(y.d, Math.max(r, 0));
      // výsledek je násobek jednotky řádu a liší se nejvýš o polovinu (pětka nahoru)
      const k = x.d;
      const rozdil = naMista(x, k).n - naMista(y, k).n;
      const u = 10 ** (k - r);
      assert.ok(rozdil >= -u / 2 && rozdil < u / 2, `${textD(x)} na ${r}: ${textD(y)}`);
      assert.equal(naMista(y, k).n % u, 0);
      if (x.n >= 10 ** (x.d - r - 1) || r >= 0) {
        try {
          const post = zaokrouhliPostup(x, r);
          assert.ok(overPostup(post, `${textD(x)} na ${r}`) >= 1);
        } catch (e) {
          assert.match((e as Error).message, /menší než řád/);
        }
      }
    }
  }
  // ověřovač zaokrouhlení: správně i chybně
  assert.equal(zkontrolujTex('15{,}96 \\doteq 16{,}0')[0].plati, true);
  assert.equal(zkontrolujTex('15{,}96 \\doteq 15{,}9')[0].plati, false);
  assert.equal(zkontrolujTex('7{,}545 \\doteq 7{,}6')[0].plati, false);
  assert.equal(zkontrolujTex('26\\,479 \\doteq 26\\,000')[0].plati, true);
  assert.equal(zkontrolujTex('7{,}545 \\doteq 7{,}55')[0].plati, true);
  assert.equal(zkontrolujTex('7{,}54 \\doteq 7{,}55')[0].plati, false);
});

test('sčítání a odčítání podle zdrojů', () => {
  // Blažková: 0,2 + 0,6 = 0,8; 0,2 + 0,06 = 0,26; 0,7 + 0,5 = 1,2; 0,75 + 0,5 = 1,25;
  // 0,8 − 0,3 = 0,5; 0,69 − 0,5 = 0,19; 0,09 − 0,03 = 0,06; 0,31 − 0,17 = 0,14
  const s: [string, '+' | '-', string, string][] = [
    ['0,2', '+', '0,6', '0,8'],
    ['0,2', '+', '0,06', '0,26'],
    ['0,7', '+', '0,5', '1,2'],
    ['0,75', '+', '0,5', '1,25'],
    ['0,8', '-', '0,3', '0,5'],
    ['0,69', '-', '0,5', '0,19'],
    ['0,09', '-', '0,03', '0,06'],
    ['0,31', '-', '0,17', '0,14'],
    // MU, písemné odčítání přirozených čísel: 62 − 28 = 34, 70 − 46 = 24, 7 036 − 867 = 6 169
    ['62', '-', '28', '34'],
    ['70', '-', '46', '24'],
    ['7036', '-', '867', '6169'],
  ];
  for (const [a, op, b, v] of s) {
    const r = scitaniPostup(des(a), op, des(b));
    assert.ok(porovnej(r.vysl, des(v)) === 0, `${a} ${op} ${b} = ${textD(r.vysl)}`);
    assert.ok(overPostup(r, `${a} ${op} ${b}`) >= 3, `${a} ${op} ${b}: málo ověřeno`);
  }
});

test('sčítání a odčítání: obecně a každý sloupec postupu platí', () => {
  for (let i = 1; i < 3000; i++) {
    const a: Des = { n: (i * 7919) % 50000, d: i % 4 };
    const b: Des = { n: (i * 104729) % 50000, d: (i >> 2) % 4 };
    const s = secti(a, b);
    assert.ok(Math.abs(f(textD(s)) - (f(textD(a)) + f(textD(b)))) < 1e-6);
    const r = scitaniPostup(a, '+', b);
    assert.ok(overPostup(r, `${textD(a)} + ${textD(b)}`) >= 2);
    const [x, y] = porovnej(a, b) >= 0 ? [a, b] : [b, a];
    const o = scitaniPostup(x, '-', y);
    assert.deepEqual(o.vysl, odecti(naMista(x, Math.max(x.d, y.d)), y));
    assert.ok(overPostup(o, `${textD(x)} - ${textD(y)}`) >= 2);
  }
  assert.throws(() => scitaniPostup(des('2,5'), '-', des('3')));
});

test('veličiny a rozbor čísla', () => {
  const m = JEDNOTKY.find((j) => j.velka === 'm' && j.mala === 'cm')!;
  const kg = JEDNOTKY.find((j) => j.velka === 'kg')!;
  assert.equal(textD(velicinaPostup(2, 35, m).vysl), '2,35');
  assert.equal(textD(velicinaPostup(3, 5, kg).vysl), '3,005');
  assert.equal(textD(velicinaPostup(3, 250, kg).vysl), '3,250');
  for (const j of JEDNOTKY) for (let x = 0; x < j.pomer; x += 7) overPostup(velicinaPostup(4, x, j), `4 ${j.velka} ${x} ${j.mala}`);
  for (const x of ['3,25', '0,45', '5,269', '40,7', '135,024', '0,003']) {
    const r = rozborPostup(des(x));
    assert.ok(overPostup(r, x) >= 2, x);
  }
});

test('čtení zadání kalkulačky', () => {
  assert.deepEqual(prectiVyraz('12,5 + 3,25'), { cisla: [des('12,5'), des('3,25')], ops: ['+'] });
  assert.deepEqual(prectiVyraz('12,5+3,25 − 1,8'), { cisla: [des('12,5'), des('3,25'), des('1,8')], ops: ['+', '-'] });
  assert.equal(prectiVyraz('12,5'), null);
  assert.equal(prectiVyraz('12,5 + '), null);
  assert.equal(prectiVyraz('a + 1'), null);
});

// ---------------------------------------------------------------------------
// Generátor a kontrola odpovědí

import { generuj } from './generator-desetinna.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Uroven } from './priklad.ts';

/** Správná odpověď tak, jak by ji zapsal žák. */
function vstupSpravne(o: ReturnType<typeof generuj>['odpoved']): string {
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'porovnani') return o.znak;
  if (o.typ === 'desetinne') return textD(o.hodnota).replace(/ /g, '');
  if (o.typ === 'desZlomek') return `${o.hodnota.n}/${10 ** o.hodnota.d}`;
  throw new Error(`neočekávaný typ ${o.typ}`);
}

test('kontrola odpovědí: desetinné číslo a desetinný zlomek', () => {
  const o = { typ: 'desetinne' as const, hodnota: des('2,35') };
  assert.equal(zkontrolujOdpoved(o, '2,35').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '2.35').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '2,350').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(o, '2,53').stav, 'spatne');
  assert.equal(zkontrolujOdpoved(o, 'dva').stav, 'neplatne');
  const z = { typ: 'desetinne' as const, hodnota: des('16,0'), mist: 1 };
  assert.equal(zkontrolujOdpoved(z, '16,0').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(z, '16').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(z, '16,00').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(z, '15,9').stav, 'spatne');
  const c = { typ: 'desetinne' as const, hodnota: des('50'), mist: 0 };
  assert.equal(zkontrolujOdpoved(c, '50').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(c, '50,0').stav, 'zkratit');
  const zl = { typ: 'desZlomek' as const, hodnota: des('0,45') };
  assert.equal(zkontrolujOdpoved(zl, '45/100').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(zl, '450/1000').stav, 'spravne');
  assert.equal(zkontrolujOdpoved(zl, '9/20').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(zl, '0,45').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(zl, '54/100').stav, 'spatne');
});

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    const znaky: Record<string, number> = {};
    for (let seed = 1; seed <= 2000; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi (${p.reseni.at(-1)!.reseni.zaverTex})`);
      assert.equal(zkontrolujOdpoved(p.odpoved, vstupSpravne(p.odpoved)).stav, 'spravne', `${p.id}: ${vstupSpravne(p.odpoved)}`);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni) overPostup(cast.reseni, p.id);
      const o = p.odpoved;
      if (o.typ === 'porovnani') znaky[o.znak] = (znaky[o.znak] ?? 0) + 1;
      if (o.typ === 'desetinne') {
        assert.ok(o.hodnota.n >= 0 && o.hodnota.d <= 3, `${p.id}: ${textD(o.hodnota)}`);
        if (o.mist !== undefined) assert.equal(o.hodnota.d, o.mist, p.id);
      }
      if (o.typ === 'cislo') assert.ok(o.hodnota >= 1 && o.hodnota <= 9, p.id);
      assert.doesNotMatch(`${p.slovni ?? ''} ${p.pokyn ?? ''} ${p.napoveda} ${p.reseni.map((r) => (r.nadpis ?? '') + r.reseni.kroky.map((k) => k.popis + (k.latex ?? '')).join()).join()}`, /undefined|NaN|null/, p.id);
      typy.add(`${u}:${p.slovni ? 'slovni' : o.typ}`);
    }
    if (znaky['<']) assert.ok(znaky['<'] > 0.6 * znaky['>'] && znaky['>'] > 0.6 * znaky['<'], `úroveň ${u}: ${JSON.stringify(znaky)}`);
  }
  assert.ok(typy.size >= 10, [...typy].join(', '));
});

test('generátor: úroveň 2 obsahuje záludná porovnání a zaokrouhlení s přechodem', () => {
  let kratsiVetsi = 0;
  let rovno = 0;
  let prechod = 0;
  for (let seed = 1; seed <= 600; seed++) {
    const p = generuj(2, seed, { typ: 'porovnej' });
    const [a, b] = p.zadaniTex.split(/\s*\\;\\square\\;\s*/).map((t) => des(t.replace('{,}', ',')));
    if (porovnej(a, b) === 0) rovno++;
    else if ((porovnej(a, b) > 0) === (a.d < b.d)) kratsiVetsi++;
    const z = generuj(2, seed, { typ: 'zaokrouhli' });
    if (z.reseni[0].reseni.kroky.some((k) => k.popis.includes('Z devítky'))) prechod++;
  }
  assert.ok(kratsiVetsi > 150, `kratší a větší: ${kratsiVetsi}`);
  assert.ok(rovno > 30, `rovno: ${rovno}`);
  assert.ok(prechod > 100, `přechod: ${prechod}`);
});

test('generátor: slovní úlohy mají více desetinných míst a čísla v textu sedí', () => {
  for (let seed = 1; seed <= 800; seed++) {
    const p = generuj(3, seed, { typ: 'slovni' });
    assert.ok(p.slovni && p.jednotka, p.id);
    if (!p.slovni) continue;
    const cisla = [...p.slovni.matchAll(/\d+,\d+/g)].map((m) => des(m[0]));
    assert.ok(cisla.some((x) => x.d >= 2), `${p.id}: ${p.slovni}`);
    // tvrzení „Tomáš byl rychlejší“ a „Eva skočila dál“ musí odpovídat číslům
    if (/Tomáš zaplaval|Eva skočila/.test(p.slovni)) {
      const [a, b] = cisla;
      assert.ok(p.slovni.startsWith('Tomáš') ? porovnej(a, b) < 0 : porovnej(a, b) > 0, `${p.id}: ${p.slovni}`);
    }
  }
});

test('generátor: vynucené typy pro kontrolní test', () => {
  const vynucene: [Uroven, string, string][] = [
    [1, 'cteni', 'desetinne'],
    [2, 'desNaZlomek', 'desZlomek'],
    [2, 'porovnej', 'porovnani'],
    [2, 'zaokrouhli', 'desetinne'],
    [2, 'secti', 'desetinne'],
    [2, 'odecti', 'desetinne'],
    [3, 'tri', 'desetinne'],
    [3, 'slovni', 'desetinne'],
  ];
  for (const [u, typ, odp] of vynucene)
    for (let seed = 1; seed <= 300; seed++) assert.equal(generuj(u, seed, { typ }).odpoved.typ, odp, `${typ} ${seed}`);
});
