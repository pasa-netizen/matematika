import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nacistOperand, rovnaSe, tex, text, zl, type Zlomek } from './zlomky.ts';
import { des, texD, textD } from './desetinna.ts';
import { generuj } from './generator-prevody.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Uroven } from './priklad.ts';
import {
  jeKonecny,
  konecnePostup,
  naDesetinne,
  naDesetinnePostup,
  naNepravyPostup,
  naSmisenePostup,
  naZlomekPostup,
  porovnejCislaPostup,
  rozvoj,
  texRozvoj,
  textRozvoj,
  type Cislo,
} from './prevody.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { mrizkaText } from './mrizka.ts';

const o = (s: string) => nacistOperand(s)!;
const Z = (s: string): Zlomek => o(s).hodnota;
const smis = (s: string) => {
  const [cele, zlomek] = s.split(' ');
  const [c, j] = zlomek.split('/').map(Number);
  return { cele: Number(cele), c, j };
};

/** všechny výpočty v krocích a závěru platí */
function overPostup(r: { kroky: { latex?: string }[]; zaverTex: string }, co: string) {
  for (const t of [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex])
    for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
}

test('nepravý zlomek na smíšené číslo podle zdrojů (Krynický, Stejskalová)', () => {
  const pripady: [string, string][] = [
    ['25/4', '6\\frac{1}{4}'],
    ['38/8', '4\\frac{3}{4}'],
    ['7/2', '3\\frac{1}{2}'],
    ['10/9', '1\\frac{1}{9}'],
    ['11/4', '2\\frac{3}{4}'],
    ['12/4', '3'],
  ];
  for (const [z, v] of pripady) {
    const r = naSmisenePostup(Z(z))!;
    assert.ok(r.zaverTex.endsWith(`= ${v}`), `${z}: ${r.zaverTex}`);
    overPostup(r, z);
  }
  // Krynický píše 38/8 = 32/8 + 6/8 = 4 6/8 = 4 3/4: nejdřív dělení, pak krácení zbytku
  const r = naSmisenePostup(Z('38/8'))!;
  assert.match(r.kroky[0].latex!, /38 : 8 = 4 \\;\(\\text\{zb\. \} 6\)/);
  assert.match(r.kroky[1].latex!, /\\frac\{32\}\{8\} \+ \\frac\{6\}\{8\}/);
  assert.equal(naSmisenePostup(Z('3/4')), null);
  assert.equal(naSmisenePostup(Z('0')), null);
});

test('smíšené číslo na nepravý zlomek podle zdrojů', () => {
  const pripady: [string, string][] = [
    ['2 7/9', '25/9'],
    ['8 5/6', '53/6'],
    ['3 1/2', '7/2'],
    ['2 1/3', '7/3'],
    ['1 2/4', '3/2'],
  ];
  for (const [s, v] of pripady) {
    const r = naNepravyPostup(smis(s));
    assert.ok(rovnaSe(r.vysledek, Z(v)) && r.vysledek.c === Z(v).c, `${s}: ${tex(r.vysledek)}`);
    overPostup(r, s);
  }
  assert.match(naNepravyPostup(smis('3 1/2')).kroky[1].latex!, /\\frac\{3 \\cdot 2 \+ 1\}\{2\}/);
  assert.throws(() => naNepravyPostup({ cele: 2, c: 5, j: 4 }));
});

test('desetinný rozvoj podle zdrojů (Krynický, Stejskalová, UJEP)', () => {
  const pripady: [string, string][] = [
    // Krynický 2.2.9 a 2.2.10
    ['3/5', '0{,}6'],
    ['1/2', '0{,}5'],
    ['5/4', '1{,}25'],
    ['11/25', '0{,}44'],
    ['7/8', '0{,}875'],
    ['1/3', '0{,}\\overline{3}'],
    ['5/6', '0{,}8\\overline{3}'],
    ['8/11', '0{,}\\overline{72}'],
    ['5/7', '0{,}\\overline{714285}'],
    ['2/3', '0{,}\\overline{6}'],
    ['9/8', '1{,}125'],
    ['5/11', '0{,}\\overline{45}'],
    ['4/7', '0{,}\\overline{571428}'],
    ['7/20', '0{,}35'],
    ['1/8', '0{,}125'],
    // Stejskalová
    ['3/4', '0{,}75'],
    ['23/16', '1{,}4375'],
    ['16/11', '1{,}\\overline{45}'],
    ['5/3', '1{,}\\overline{6}'],
    ['2/5', '0{,}4'],
    ['6/125', '0{,}048'],
    ['3/20', '0{,}15'],
    ['7/12', '0{,}58\\overline{3}'],
    // UJEP
    ['3/8', '0{,}375'],
    ['31/40', '0{,}775'],
    ['1/7', '0{,}\\overline{142857}'],
  ];
  for (const [z, v] of pripady) {
    assert.equal(texRozvoj(rozvoj(Z(z))), v, z);
    const r = naDesetinnePostup(o(z));
    assert.ok(r.zaverTex.endsWith(`= ${v}`), `${z}: ${r.zaverTex}`);
    overPostup(r, z);
    if (!v.includes('overline')) {
      const d = naDesetinnePostup(o(z), { metoda: 'deleni' });
      assert.ok(d.zaverTex.endsWith(`= ${v}`), `${z} dělením: ${d.zaverTex}`);
      overPostup(d, `${z} dělením`);
    }
  }
  // Krynický: 3 4/5 = 3,8
  assert.equal(naDesetinnePostup(o('3 4/5')).zaverTex, '3\\frac{4}{5} = 3{,}8');
  assert.equal(textRozvoj(rozvoj(Z('5/6'))), '0,83\u0305');
});

test('kdy vyjde konečné desetinné číslo (UJEP: tabulka 1/n)', () => {
  const konecne = [2, 4, 5, 8, 10, 16, 20, 25, 40, 50, 125];
  const periodicke = [3, 6, 7, 9, 11, 12, 13, 14, 15, 17, 18, 19];
  for (const n of konecne) assert.ok(jeKonecny(zl(1, n)), `1/${n}`);
  for (const n of periodicke) assert.ok(!jeKonecny(zl(1, n)), `1/${n}`);
  // rozhoduje jmenovatel v základním tvaru
  assert.ok(jeKonecny(zl(9, 12)));
  assert.ok(jeKonecny(zl(3, 15)));
  assert.ok(!jeKonecny(zl(2, 15)));
  // pravidlo souhlasí s dělením
  for (let j = 1; j <= 200; j++)
    for (let c = 1; c <= 30; c++) assert.equal(jeKonecny(zl(c, j)), rozvoj(zl(c, j)).perioda === '', `${c}/${j}`);
});

test('písemné dělení v mřížce jako v sešitě', () => {
  const r = naDesetinnePostup(o('3/8'), { metoda: 'deleni' });
  const m = r.kroky.find((k) => k.mrizka)!.mrizka!;
  assert.deepEqual(mrizkaText(m), ['3,000:8=0,375', ' 60', '  40', '   0']);
  const p = naDesetinnePostup(o('5/6'));
  assert.deepEqual(mrizkaText(p.kroky.find((k) => k.mrizka)!.mrizka!), ['5,0000:6=0,8333…', ' 20', '  20', '   20', '    2']);
  // Stejskalová: 3,00 : 4 = 0,75, zbytky 20 a 0
  const q = naDesetinnePostup(o('3/4'), { metoda: 'deleni' });
  assert.deepEqual(mrizkaText(q.kroky.find((k) => k.mrizka)!.mrizka!), ['3,00:4=0,75', ' 20', '  0']);
  const n = naDesetinnePostup(o('11/4'), { metoda: 'deleni' });
  assert.deepEqual(mrizkaText(n.kroky.find((k) => k.mrizka)!.mrizka!), ['11,00:4=2,75', ' 30', '  20', '   0']);
});

test('zaokrouhlení periodického čísla', () => {
  const pripady: [string, number, string][] = [
    ['1/3', 2, '0{,}33'],
    ['2/3', 2, '0{,}67'],
    ['2/3', 1, '0{,}7'],
    ['7/12', 2, '0{,}58'],
    ['5/6', 2, '0{,}83'],
    ['1/7', 3, '0{,}143'],
    ['5/3', 1, '1{,}7'],
    ['2 1/6', 2, '2{,}17'],
    ['3/8', 2, '0{,}38'],
  ];
  for (const [z, m, v] of pripady) {
    const r = naDesetinnePostup(o(z), { mist: m });
    assert.equal(texD(r.zaokrouhleno!), v, `${z} na ${m}`);
    assert.ok(r.zaverTex.endsWith(`\\doteq ${v}`), r.zaverTex);
    overPostup(r, `${z} na ${m}`);
  }
});

test('desetinné číslo na zlomek podle zdrojů', () => {
  const pripady: [string, string][] = [
    // Krynický
    ['0,03', '3/100'],
    ['0,017', '17/1000'],
    ['0,4', '2/5'],
    ['0,2', '1/5'],
    ['1,5', '3/2'],
    ['0,25', '1/4'],
    ['0,64', '16/25'],
    ['0,125', '1/8'],
    // Stejskalová
    ['0,8', '4/5'],
    ['4,08', '102/25'],
    ['6,35', '127/20'],
    ['1,1', '11/10'],
    ['0,024', '3/125'],
    ['2,0', '2'],
  ];
  for (const [d, v] of pripady) {
    const r = naZlomekPostup(des(d));
    assert.deepEqual(r.vysledek, Z(v), d);
    overPostup(r, d);
  }
  assert.ok(naZlomekPostup(des('6,35')).zaverTex.endsWith('= 6\\frac{7}{20}'));
  assert.ok(naZlomekPostup(des('4,08')).zaverTex.endsWith('= 4\\frac{2}{25}'));
  assert.ok(naZlomekPostup(des('1,1')).zaverTex.endsWith('= 1\\frac{1}{10}'));
});

test('převody tam a zpátky dávají stejné číslo', () => {
  for (let j = 2; j <= 40; j++)
    for (let c = 1; c <= 3 * j; c++) {
      const z = zl(c, j);
      const r = naDesetinnePostup(o(`${c}/${j}`), jeKonecny(z) ? {} : { mist: 3 });
      overPostup(r, `${c}/${j}`);
      const x = naDesetinne(z);
      if (x) assert.ok(rovnaSe(naZlomekPostup(x).vysledek, z), `${c}/${j}`);
      if (c > j) {
        const s = naSmisenePostup(z)!;
        overPostup(s, `${c}/${j}`);
        if (c % j) {
          const nazpet = naNepravyPostup({ cele: Math.floor(c / j), c: c % j, j });
          assert.ok(rovnaSe(nazpet.vysledek, z));
        }
      }
    }
});

test('porovnání zlomku a desetinného čísla', () => {
  const C = (s: string): Cislo => (s.includes(',') ? { typ: 'des', x: des(s) } : { typ: 'zlomek', o: o(s) });
  const pripady: [string, string, string][] = [
    ['3/8', '0,4', '<'],
    ['2/3', '0,67', '<'],
    ['2/3', '0,66', '>'],
    ['3/4', '0,75', '='],
    ['2 3/5', '2,7', '<'],
    ['1/3', '0,333', '>'],
    ['5/4', '1,2', '>'],
    ['0,9', '7/8', '>'],
    ['3 1/4', '2,99', '>'],
  ];
  for (const [a, b, z] of pripady) {
    const r = porovnejCislaPostup(C(a), C(b));
    assert.equal(r.znak, z, `${a} ? ${b}`);
    overPostup(r, `${a} ? ${b}`);
  }
});

test('konečné, nebo periodické: postup', () => {
  assert.equal(konecnePostup(Z('9/12')).ano, true);
  assert.equal(konecnePostup(Z('7/12')).ano, false);
  assert.equal(konecnePostup(Z('6/15')).ano, true);
  assert.equal(konecnePostup(Z('5/11')).ano, false);
  for (const z of ['9/12', '7/12', '6/15', '5/11', '7/40', '4/4']) overPostup(konecnePostup(Z(z)), z);
});

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi`);
      const o = p.odpoved;
      let vstup = '';
      if (o.typ === 'smisene') vstup = text(o.hodnota, { smisene: true });
      else if (o.typ === 'nepravy' || o.typ === 'zlomek') vstup = text(o.hodnota);
      else if (o.typ === 'desetinne') vstup = textD(o.hodnota);
      else if (o.typ === 'porovnani') vstup = o.znak;
      else if (o.typ === 'anoNe') vstup = o.ano ? 'ano' : 'ne';
      else assert.fail(`${p.id}: nečekaný typ ${o.typ}`);
      assert.equal(zkontrolujOdpoved(o, vstup).stav, 'spravne', `${p.id}: ${vstup}`);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni) overPostup(cast.reseni as { kroky: { latex?: string }[]; zaverTex: string }, p.id);
      // rozumná velikost čísel
      if (o.typ === 'smisene') assert.ok(o.hodnota.c % o.hodnota.j <= 100 && o.hodnota.j <= 100, `${p.id}: velká čísla`);
      if (o.typ === 'nepravy' || o.typ === 'zlomek') assert.ok(o.hodnota.c <= 300 && o.hodnota.j <= 100, `${p.id}: velká čísla`);
      if (o.typ === 'desetinne') assert.ok(o.hodnota.d <= 4 && o.hodnota.n > 0, `${p.id}: ${textD(o.hodnota)}`);
      // mřížka písemného dělení se vejde na telefon
      for (const cast of p.reseni)
        for (const k of cast.reseni.kroky) if (k.mrizka) assert.ok(Math.max(...k.mrizka.radky.map((r) => r.bunky.length)) <= 18, `${p.id}: široká mřížka`);
      typy.add(`${u}:${p.slovni ? 'slovni' : p.pokyn}`);
    }
  }
  assert.ok(typy.size >= 12, [...typy].join(', '));
});

test('generátor: špatné tvary odpovědi kontrola pozná', () => {
  const p = generuj(1, 3, { typ: 'naSmisene' });
  assert.equal(p.odpoved.typ, 'smisene');
  const h = (p.odpoved as { hodnota: Zlomek }).hodnota;
  assert.equal(zkontrolujOdpoved(p.odpoved, text(h)).stav, h.j === 1 ? 'spravne' : 'zkratit');
  const q = generuj(1, 3, { typ: 'naNepravy' });
  const hq = (q.odpoved as { hodnota: Zlomek }).hodnota;
  assert.equal(zkontrolujOdpoved(q.odpoved, text(hq, { smisene: true })).stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(q.odpoved, `${hq.c * 2}/${hq.j * 2}`).stav, 'zkratit');
  assert.equal(zkontrolujOdpoved(q.odpoved, '1/7').stav, 'spatne');
  assert.equal(zkontrolujOdpoved({ typ: 'smisene', hodnota: zl(11, 4) }, '2 6/8').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved({ typ: 'smisene', hodnota: zl(11, 4) }, '2,75').stav, 'zkratit');
  assert.equal(zkontrolujOdpoved({ typ: 'smisene', hodnota: zl(3) }, '3').stav, 'spravne');
});

test('generátor: vynucené typy pro kontrolní test', () => {
  const ocekavane: [Uroven, string, string][] = [
    [1, 'naSmisene', 'smisene'],
    [1, 'naNepravy', 'nepravy'],
    [2, 'naDesetinne', 'desetinne'],
    [2, 'konecne', 'anoNe'],
    [3, 'periodicke', 'desetinne'],
    [3, 'porovnej', 'porovnani'],
  ];
  for (const [u, typ, odp] of ocekavane)
    for (let seed = 1; seed <= 200; seed++) assert.equal(generuj(u, seed, { typ }).odpoved.typ, odp, `${typ} ${seed}`);
  let ano = 0;
  for (let seed = 1; seed <= 300; seed++) {
    assert.ok(generuj(3, seed, { typ: 'slovni' }).slovni);
    const k = generuj(2, seed, { typ: 'konecne' });
    if (k.odpoved.typ === 'anoNe' && k.odpoved.ano) ano++;
    const per = generuj(3, seed, { typ: 'periodicke' });
    assert.ok(per.odpoved.typ === 'desetinne' && per.odpoved.mist, per.id);
  }
  assert.ok(ano > 100 && ano < 250, `odpověď ano ${ano}×`);
});
