import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dnyPostup, INFLACE_CR, k, LISTEK, prectiDatum, prectiDobu, resFin, slozeneRoky, splaceni, type ZadaniFin } from './finance.ts';
import { r, strR } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** vyřeší zadání, ověří všechny výpočty v postupu a vrátí výsledek */
function v(z: ZadaniFin): string {
  const { r: res, titulek } = resFin(z);
  for (const t of titulek) assert.ok(!/[$\\]|undefined|NaN/.test(t), t);
  const texy = [res.zadaniTex, res.zaverTex, ...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))])];
  let overeno = 0;
  for (const t of texy)
    for (const x of zkontrolujTex(t)) {
      assert.ok(x.plati, `${JSON.stringify(z)}: ${t}`);
      overeno++;
    }
  assert.ok(overeno > 0, JSON.stringify(z));
  for (const k of res.kroky) assert.ok(!/undefined|NaN|null/.test(JSON.stringify(k)), k.popis);
  if (z.typ !== 'nabidky' && !(z.typ === 'vkladInflace' && z.ptam === 'anoNe')) assert.ok(res.zaverTex.endsWith(` ${res.tex}`), res.zaverTex);
  return strR(res.vysl);
}

test('jednoduché úročení podle příkladů ze zdrojů', () => {
  // 1. ZŠ Lovosice
  assert.equal(v({ typ: 'urok', j: '12 000 Kč', p: '13 %', doba: '6 měsíců' }), '780');
  assert.equal(v({ typ: 'urok', j: '20 000', p: '14', doba: '161 dní' }), '1252.22');
  assert.equal(v({ typ: 'urok', j: '20 000', p: '14', doba: '161 dní', ptam: 'celkem' }), '21252.22');
  assert.equal(v({ typ: 'jistina', celkem: '445 000', p: '15', doba: '270 dní' }), '400000');
  // ZŠ Mečholupy
  assert.equal(v({ typ: 'urok', j: '5 000', p: '9', doba: '1 rok' }), '450');
  assert.equal(v({ typ: 'urok', j: '240 000', p: '11', doba: '7 měsíců' }), '15400');
  assert.equal(v({ typ: 'sazba', j: '84 600', urok: '7 191', doba: '1 rok' }), '8.5');
  assert.equal(v({ typ: 'jistina', urok: '2 450', p: '7', doba: '1 rok' }), '35000');
  // ČT edu
  assert.equal(v({ typ: 'urok', j: '300 000', p: '3,2', doba: '1 rok', dan: true }), '8160');
  assert.equal(v({ typ: 'urok', j: '300 000', p: '3,2', doba: '5 let', dan: true }), '40800');
  assert.equal(v({ typ: 'urok', j: '300 000', p: '3,2', doba: '5 let', dan: true, ptam: 'celkem' }), '340800');
  assert.equal(v({ typ: 'urok', j: '4 000 000', p: '6,4', doba: '12 let' }), '3072000');
  assert.equal(v({ typ: 'urok', j: '600 000', p: '9,9', doba: '10 měsíců' }), '49500');
  assert.equal(v({ typ: 'urok', j: '6 000 000', p: '0,99', doba: '10 let' }), '594000');
  assert.equal(v({ typ: 'urok', j: '240 000', p: '3,9', doba: '332 dní' }), '8632');
  assert.equal(v({ typ: 'urok', j: '500 000', p: '4,5', doba: '1 rok', dan: true }), '19125');
  assert.equal(v({ typ: 'urok', j: '750 000', p: '8,9', doba: '182 dní' }), '33745.83');
  assert.equal(v({ typ: 'jistina', celkem: '435 200', p: '8,8', doba: '1 rok' }), '400000');
  assert.equal(v({ typ: 'sazba', j: '250 000', urok: '3 750', doba: '90 dní' }), '6');
  for (const [p, u] of [['5,9', '21240'], ['6,9', '24840'], ['11,9', '42840']]) assert.equal(v({ typ: 'urok', j: '360 000', p, doba: '1 rok' }), u);
  // daň 15 % z 10 000 Kč úroku
  assert.equal(v({ typ: 'urok', j: '200 000', p: '5', doba: '1 rok', dan: true }), '8500');
  // doba: opačná úloha k příkladům výš
  assert.equal(v({ typ: 'doba', j: '12 000', p: '13', urok: '780', v: 'mesic' }), '6');
  assert.equal(v({ typ: 'doba', j: '250 000', p: '6', urok: '3 750', v: 'den' }), '90');
  assert.equal(v({ typ: 'doba', j: '4 000 000', p: '6,4', urok: '3 072 000', v: 'rok' }), '12');
});

test('kalkulačka zvládne i nepěkná čísla', () => {
  assert.equal(v({ typ: 'jistina', urok: '100', p: '7', doba: '7 měsíců' }), '2448.98');
  assert.equal(v({ typ: 'jistina', celkem: '10 000', p: '7', doba: '100 dní' }), '9809.26');
  assert.equal(v({ typ: 'sazba', j: '12 345', urok: '678,9', doba: '77 dní' }), '25.71');
  assert.equal(v({ typ: 'doba', j: '12 345', p: '3,3', urok: '100', v: 'den' }), '88.37');
  assert.equal(v({ typ: 'doba', j: '12 345', p: '3,3', urok: '1000', v: 'rok' }), '2.45');
  assert.equal(v({ typ: 'urok', j: '12 345,67', p: '3,33', doba: '77 dní', dan: true, ptam: 'celkem' }), '12420.41');
  assert.equal(v({ typ: 'uver', pujceno: '30 000', splatka: '2 999', pocet: 11, ptam: 'procenta' }), '9.96');
  assert.equal(v({ typ: 'kupniSila', castka: '10 000', p: '2,5' }), '9756.1');
  assert.equal(v({ typ: 'slozene', j: '12 345,67', p: '3,33', roky: 7 }), '15527.43');
});

test('zalomené výpočty se dál ověřují a vejdou se na telefon', () => {
  const l = k('', '400\\,000 \\cdot 0{,}15 \\cdot \\frac{270}{360} = 45\\,000 \\qquad 400\\,000 + 45\\,000 = 445\\,000').latex!;
  assert.match(l, /aligned/);
  assert.deepEqual(zkontrolujTex(l).map((x) => x.plati), [true, true]);
  assert.deepEqual(zkontrolujTex(l.replace('445\\,000 \\end', '446\\,000 \\end').replace('&= 45\\,000', '&= 46\\,000')).map((x) => x.plati).includes(false), true);
});

test('počet dní a čtení doby', () => {
  assert.equal(v({ typ: 'dny', od: '14. 3.', do: '25. 8.' }), '161');
  assert.equal(v({ typ: 'dny', od: '3. 5.', do: '9. 9.' }), '126');
  assert.equal(v({ typ: 'dny', od: '15. 1.', do: '17. 12.' }), '332');
  assert.equal(v({ typ: 'dny', od: '3. 6.', do: '5. 12.' }), '182');
  assert.equal(v({ typ: 'dny', od: '15. 1.', do: '5. 3.' }), '50');
  assert.equal(strR(dnyPostup({ d: 5, m: 4 }, { d: 20, m: 4 }).vysl), '15');
  assert.equal(strR(dnyPostup({ d: 31, m: 1 }, { d: 31, m: 3 }).vysl), '60');
  assert.throws(() => dnyPostup({ d: 5, m: 4 }, { d: 5, m: 4 }));
  assert.throws(() => dnyPostup({ d: 5, m: 4 }, { d: 5, m: 3 }));
  assert.deepEqual(prectiDatum('14.3.'), { d: 14, m: 3 });
  for (const s of ['32. 1.', '31. 4.', '30. 2.', '5. 13.', '5']) assert.equal(prectiDatum(s), null, s);
  for (const [s, j] of [['6 měsíců', 'mesic'], ['1 měsíc', 'mesic'], ['161 dní', 'den'], ['1 den', 'den'], ['5 let', 'rok'], ['1,5 roku', 'rok'], ['2 roky', 'rok']]) assert.equal(prectiDobu(s)?.j, j, s);
  for (const s of ['6', '0 dní', 'měsíc', '5 týdnů']) assert.equal(prectiDobu(s), null, s);
});

test('složené úročení', () => {
  assert.deepEqual(slozeneRoky(r(12000), r(5), 3).map((x) => strR(x.konec)), ['12600', '13230', '13891.5']);
  assert.equal(v({ typ: 'slozene', j: '12 000', p: '5', roky: 3 }), '13891.5');
  assert.equal(v({ typ: 'slozene', j: '12 000', p: '5', roky: 3, ptam: 'urok' }), '1891.5');
  assert.equal(v({ typ: 'slozene', j: '12 000', p: '5', roky: 3, ptam: 'rozdil' }), '91.5');
  // ČT edu: 300 000 Kč, 3,2 %, 5 let, po zdanění 343 081 Kč, o 2 281 Kč víc než jednoduše
  const x = slozeneRoky(r(300000), r(32, 10), 5, true)[4].konec;
  assert.equal(Math.round(Number(strR(x))), 343081);
});

test('úvěr: přeplatek, klesající dluh, porovnání nabídek', () => {
  assert.equal(v({ typ: 'uver', pujceno: '20 000', splatka: '1 900', pocet: 12, poplatek: '500', ptam: 'celkem' }), '23300');
  assert.equal(v({ typ: 'uver', pujceno: '20 000', splatka: '1 900', pocet: 12, poplatek: '500' }), '3300');
  assert.equal(v({ typ: 'uver', pujceno: '20 000', splatka: '1 900', pocet: 12, poplatek: '500', ptam: 'procenta' }), '16.5');
  assert.equal(v({ typ: 'uver', pujceno: '20 000', splatka: '1 900', pocet: 12, mesicne: '50' }), '3400');
  assert.throws(() => v({ typ: 'uver', pujceno: '20 000', splatka: '1 000', pocet: 12 }));
  const m = splaceni(r(60000), r(12), r(5600), 3);
  assert.deepEqual(m.map((x) => [strR(x.urok), strR(x.umor), strR(x.zbyva)]), [['600', '5000', '55000'], ['550', '5050', '49950'], ['499.5', '5100.5', '44849.5']]);
  assert.equal(v({ typ: 'splaceni', dluh: '60 000', p: '12', splatka: '5 600', mesicu: 3 }), '44849.5');
  assert.equal(v({ typ: 'splaceni', dluh: '60 000', p: '12', splatka: '5 600', mesicu: 2, ptam: 'urok' }), '550');
  assert.throws(() => splaceni(r(60000), r(12), r(600), 3), /nestačí/);
  // poslední splátka je jen doplatek
  assert.equal(strR(splaceni(r(1000), r(12), r(600), 12).at(-1)!.zbyva), '0');
  const n = resFin({ typ: 'nabidky', pujceno: '30 000', nabidky: [{ nazev: 'A', splatka: '2 800', pocet: 12 }, { nazev: 'B', splatka: '1 550', pocet: 24, poplatek: '900' }] });
  assert.equal(n.r.zaverTex, '\\text{A}');
  assert.equal(v({ typ: 'nabidky', pujceno: '30 000', nabidky: [{ nazev: 'A', splatka: '2 800', pocet: 12 }, { nazev: 'B', splatka: '1 550', pocet: 24, poplatek: '900', mesicne: '20' }] }), '33600');
});

test('inflace a kupní síla', () => {
  assert.equal(v({ typ: 'inflace', cena: '1 000', miry: ['3'] }), '1030');
  assert.equal(v({ typ: 'inflace', cena: '100', miry: ['15,1', '10,7'] }), '127.42');
  assert.equal(v({ typ: 'inflace', cena: '100', miry: ['15,1', '10,7'], roky: ['2022', '2023'], ptam: 'procenta' }), '27.42');
  assert.equal(v({ typ: 'kupniSila', castka: '10 000', p: '25' }), '8000');
  // ECB: 1 000 EUR na 2,5 % a zboží s inflací 3 % → chybí 5 EUR
  const e = resFin({ typ: 'vkladInflace', castka: '1 000 EUR', p: '2,5', inflace: '3', ptam: 'anoNe' });
  assert.equal(strR(e.r.vysl), '5');
  assert.ok(e.r.zaverTex.startsWith('\\text{Ne'));
  assert.equal(v({ typ: 'vkladInflace', castka: '100 000', p: '4', inflace: '2,5', dan: true }), '900');
  assert.equal(INFLACE_CR.length, 11);
});

test('směna peněz podle Odvárka a Robové', () => {
  assert.equal(v({ typ: 'smena', smer: 'kupuji', castka: '500 EUR', kurz: '26,40', poplatek: '1' }), '13332');
  assert.equal(v({ typ: 'smena', smer: 'prodavam', castka: '500 EUR', kurz: '26,07' }), '13035');
  assert.equal(v({ typ: 'smena', smer: 'kupuji', castka: '500 EUR', kurz: '26,31' }), '13155');
  assert.equal(Math.floor(Number(v({ typ: 'smena', smer: 'zaKc', castka: '12 000', kurz: '26,27', poplatek: '1,5' }))), 450);
  assert.equal(Math.floor(Number(v({ typ: 'smena', smer: 'zaKc', castka: '12 000', kurz: '26,27' }))), 456);
  const tam = Number(v({ typ: 'smena', smer: 'kupuji', castka: '500 EUR', kurz: '25,76', poplatek: '1' }));
  const zpet = Number(v({ typ: 'smena', smer: 'prodavam', castka: '500 EUR', kurz: '24,97', poplatek: '2' }));
  assert.deepEqual([Math.round(tam), Math.round(zpet)], [13009, 12235]);
  // kurz za 100 jednotek
  assert.equal(v({ typ: 'smena', smer: 'kupuji', castka: '20 000 JPY', kurz: '15,02', mnozstvi: 100 }), '3004');
  assert.equal(v({ typ: 'smena', smer: 'zaKc', castka: '3 004', mena: 'JPY', kurz: '15,02', mnozstvi: 100 }), '20000');
  assert.equal(v({ typ: 'tamAZpet', castka: '200 EUR', prodej: '25,96', nakup: '22,92' }), '608');
  for (const x of LISTEK.meny) assert.ok(Number(strR(x.nakup)) < Number(strR(x.prodej)), x.kod);
});

test('chybná zadání mají srozumitelnou zprávu', () => {
  assert.throws(() => v({ typ: 'urok', j: 'abc', p: '5', doba: '1 rok' }), /nerozumím/);
  assert.throws(() => v({ typ: 'urok', j: '100', p: '5', doba: '3' }), /nerozumím/);
  assert.throws(() => v({ typ: 'urok', j: '0', p: '5', doba: '1 rok' }), /kladné/);
  assert.throws(() => v({ typ: 'dny', od: '5. 5.', do: '5. 4.' }), /později/);
});
