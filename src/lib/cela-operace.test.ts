import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaVyrazu,
  doplnPostup,
  hodnota,
  odcitaniPostup,
  posun,
  prectiVypocet,
  resText,
  resVypocet,
  scitaniPostup,
  soucinPostup,
  texU,
  type ReseniOp,
} from './cela-operace.ts';
import { generuj } from './generator-cela-operace.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniOp, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo}`);
  // poslední řádek postupu musí vést k výsledku
  assert.ok(zkontrolujTex(r.zaverTex).length > 0 || r.zaverTex.includes('\\square'), `${co}: závěr ${r.zaverTex} nejde ověřit`);
}

const vysl = (s: string) => {
  const r = resText(s);
  overPostup(r, s);
  return r.vysl;
};

test('sčítání a odčítání podle Matematik.cz', () => {
  // Přičítání a odčítání kladného i záporného čísla, „Znaménka − − se mění na +“, „+ − se mění na −“
  for (const [s, v] of [
    ['5 + 3', 8],
    ['-6 + 3', -3],
    ['-2 + 5', 3],
    ['5 - (-3)', 8],
    ['-6 - (-4)', -2],
    ['-2 - (-5)', 3],
    ['5 - 3', 2],
    ['1 - 4', -3],
    ['-2 - 3', -5],
    ['5 + (-3)', 2],
    ['6 + (-7)', -1],
    ['-2 + (-1)', -3],
  ] as const)
    assert.equal(vysl(s), v, s);
  // postup přesně jako v přehledu: 5 − (−3) = 5 + 3 = 8, 6 + (−7) = 6 − 7 = −1
  assert.deepEqual(
    odcitaniPostup(5, -3).kroky.map((k) => k.latex),
    ['5 - (-3) = 5 + 3', '5 + 3 = 8'],
  );
  assert.equal(scitaniPostup(6, -7).kroky.at(-1)!.latex, '6 + (-7) = 6 - 7 = -1');
});

test('sčítání a odčítání podle Matematiky 7 (Celá čísla II)', () => {
  for (const [s, v] of [
    ['(+13) + (+5)', 18],
    ['(-3) + (-8)', -11],
    ['(-3) + 5', 2],
    ['(-13) + (+5)', -8],
    ['(+3) + (-8)', -5],
    ['12 + (-6)', 6],
    ['(-5) + 5', 0],
    ['(+13) + (-13)', 0],
    ['(-1) - (+3)', -4],
    ['3 - (+2)', 1],
    ['(-1) - (-2)', 1],
    // Příklad 3 a): víc sčítanců, kladné zvlášť a záporné zvlášť
    ['(-4) + (-8) + (+15) + (-4) + (+8) + (-1)', 6],
    ['(-7) + (+4) + (-9) + (+6) + (-4) + (-11) + (+5) + 4', -12],
    ['(+6) - (-4) - (+2)', 8],
    ['-3 + (-2) - (+6) + 5 - (-2)', -4],
  ] as const)
    assert.equal(vysl(s), v, s);
  // stejné znaménko: sečíst absolutní hodnoty; různé: odečíst a znaménko většího
  const r = resText('(-3) + (-8)');
  assert.match(r.kroky.at(-1)!.popis, /Obě čísla jsou záporná/);
  assert.match(resText('(-13) + (+5)').kroky.at(-1)!.popis, /znaménko čísla s větší absolutní hodnotou \(−13\)/);
  assert.match(resText('(-5) + 5').kroky.at(-1)!.popis, /opačná čísla/);
});

test('násobení a dělení podle Matematik.cz a Matematiky 7 (Celá čísla III)', () => {
  for (const [s, v] of [
    ['2 · (-8)', -16],
    ['(-8) · (-2)', 16],
    ['(-2) · (-4) · 2', 16],
    ['(-16) : 8', -2],
    ['(-16) : (-8)', 2],
    ['16 : (-4) : 2', -2],
    ['(-1) · (+3)', -3],
    ['3 · (+2)', 6],
    ['(-1) · (-2)', 2],
    ['8 · (-3)', -24],
    ['(-12) · 0', 0],
    ['(-12) : (+3)', -4],
    ['6 : (+2)', 3],
    ['8 : (-4)', -2],
    ['(-144) : 12', -12],
    ['0 : (-2)', 0],
    ['(-1) · (-1) · (-1) · (-1) · (-1) · (-1)', 1],
    ['(-1) · (-1) · (-1) · (-1) · (-1)', -1],
    ['(-1) : (-1) : (-1)', -1],
  ] as const)
    assert.equal(vysl(s), v, s);
  // „Záporná čísla píšeme v závorkách!“
  assert.equal(soucinPostup([-8, -2], ['·']).zadaniTex, '(-8) \\cdot (-2)');
  // sudý / lichý počet záporných čísel
  assert.match(resText('(-2) · (-4) · 2').kroky[1].popis, /sudý počet/);
  assert.match(resText('16 : (-4) : 2').kroky[1].popis, /lichý počet/);
  // dělení se zkouškou násobením (Odvárko, Kadleček podle L. Bejčkové)
  assert.equal(resText('(-48) : 6').kroky.at(-1)!.latex, '(-8) \\cdot 6 = -48');
});

test('pořadí operací (Matematik.cz, Matematika 7, úlohy z výzkumu L. Bejčkové)', () => {
  for (const [s, v] of [
    ['5 + 6 : 3 - 2 · 4', -1],
    ['(-3) · 5 - (-6) : 2', -12],
    ['10 + (-3) · 2 - 5', -1],
    ['[(2 - 4) · (3 - 5) + 8] · [(2 - 3) · (-4)] - 5', 43],
    ['10 + (-30) · 2 : (-5)', 22],
    ['[(2 - 4) : (3 - 5) + 3] : [(2 - 3) · (-4)] - 5', -4],
    // model panáčka
    ['2 - 1 - (-7 + 4) + 2', 6],
    // úloha 6 a 8 z testu 185 žáků
    ['20 · (30 - 20 · 3) - 700', -1300],
    ['20 - 3 · (30 - 30 : 2)', -25],
    ['65 - 5 · (14 - 6 : 2)', 10],
    ['2 · 3 + 3 · (2 - (-1))', 15],
    ['5 - (-3) + (-4)', 4],
    ['10 + (-6) - 4 - (-3)', 3],
    ['-2 · 5 - 6 : (-3) - (-8)', 0],
    // nejvyšší výsledek z úlohy 4 (TIMSS 2007)
    ['-5 - (-6) + 3 - (-9)', 13],
  ] as const)
    assert.equal(vysl(s), v, s);
  // „to, s čím nepočítáte, musíte vždy opsat“: 10 + (−3) · 2 − 5 = 10 + (−6) − 5
  assert.equal(resText('10 + (-3) · 2 - 5').kroky[0].latex, '10 + (-3) \\cdot 2 - 5 = 10 + (-6) - 5');
  // v závorce má násobení přednost (chyba 47 žáků: 30 − 20 · 3 počítali zleva)
  const r = resText('20 · (30 - 20 · 3) - 700');
  assert.equal(r.kroky[0].latex, '20 \\cdot (30 - 20 \\cdot 3) - 700 = 20 \\cdot (30 - 60) - 700');
});

test('doplnění chybějícího čísla (TIMSS 2007, úloha 7 L. Bejčkové)', () => {
  // Které číslo po vydělení číslem −6 dává výsledek 12? Správně −72, 34 žáků zvolilo 72.
  const d = doplnPostup({ a: null, op: ':', b: -6, c: 12 });
  assert.equal(d.vysl, -72);
  assert.equal(d.zadaniTex, '\\square : (-6) = 12');
  overPostup(d, '□ : (−6) = 12');
  assert.equal(d.kroky.at(-1)!.latex, '(-72) : (-6) = 12');
  // −7 + □ = 3, □ − 5 = −8, 4 − □ = 9, (−3) · □ = 21, 48 : □ = −6
  for (const [z, v] of [
    [{ a: -7, op: '+', b: null, c: 3 }, 10],
    [{ a: null, op: '-', b: 5, c: -8 }, -3],
    [{ a: 4, op: '-', b: null, c: 9 }, -5],
    [{ a: -3, op: '·', b: null, c: 21 }, -7],
    [{ a: 48, op: ':', b: null, c: -6 }, -8],
    [{ a: null, op: '+', b: -4, c: -10 }, -6],
  ] as const) {
    const r = doplnPostup(z);
    assert.equal(r.vysl, v, r.zadaniTex);
    overPostup(r, r.zadaniTex);
  }
});

test('čtení výpočtu a chyby v zápisu', () => {
  assert.equal(texU(prectiVypocet('-5+(-3)')), '-5 + (-3)');
  assert.equal(texU(prectiVypocet('(−6)*7')), '(-6) \\cdot 7');
  assert.equal(texU(prectiVypocet('-6 · 7')), '(-6) \\cdot 7');
  assert.equal(texU(prectiVypocet('(-48)/6')), '(-48) : 6');
  assert.equal(texU(prectiVypocet('[(2-4)·(3-5)+8]')), '[(2 - 4) \\cdot (3 - 5) + 8]');
  assert.equal(texU(prectiVypocet('(-4 500) · (+5)')), '(-4500) \\cdot (+5)');
  assert.equal(hodnota(prectiVypocet('(-4 500) · (+5)')), -22500);
  assert.equal(hodnota(prectiVypocet('-(5-8)')), 3);
  for (const s of ['3 - -5', '3 · -2', '(-5', '-5)', '2 3', '5 : 0', '7 : 2', '', '5 + x']) {
    assert.throws(() => prectiVypocet(s), ChybaVyrazu, s);
  }
  assert.throws(() => prectiVypocet('5 : 0'), /Nulou dělit nelze/);
  assert.throws(() => prectiVypocet('7 : (-2)'), /není celé číslo/);
});

test('posun na ose: přičíst záporné číslo = doleva, odečíst záporné = doprava', () => {
  assert.deepEqual(posun(-5, '+', -3), { od: -5, o: -3, do: -8 });
  assert.deepEqual(posun(-5, '-', -3), { od: -5, o: 3, do: -2 });
  assert.deepEqual(posun(2, '-', 7), { od: 2, o: -7, do: -5 });
});

test('každý výsledek knihovny se rovná hodnotě výrazu', () => {
  for (let a = -12; a <= 12; a++)
    for (let b = -12; b <= 12; b++) {
      assert.equal(resVypocet(prectiVypocet(`${a} + (${b})`)).vysl, a + b);
      assert.equal(resVypocet(prectiVypocet(`${a} - (${b})`)).vysl, a - b);
      assert.equal(resVypocet(prectiVypocet(`(${a}) · (${b})`)).vysl, a * b || 0);
      overPostup(resVypocet(prectiVypocet(`${a} - (${b})`)), `${a} - (${b})`);
      overPostup(resVypocet(prectiVypocet(`(${a}) · (${b})`)), `${a} · (${b})`);
      if (b !== 0) {
        const r = resVypocet(prectiVypocet(`(${a * b}) : (${b})`));
        assert.equal(r.vysl, a || 0);
        overPostup(r, `${a * b} : ${b}`);
      }
    }
});

// ---------------------------------------------------------------------------
// Generátor

test('generátor: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí`);
      for (const c of p.reseni) overPostup(c.reseni as ReseniOp, p.id);
      // správná odpověď projde kontrolou
      assert.equal(zkontrolujOdpoved(p.odpoved, texSpravne(p).replace(/\\text\{[^}]*\}/g, '')).stav, 'spravne', `${p.id}: ${texSpravne(p)}`);
      // výsledek posledního kroku je odpověď
      if (p.odpoved.typ === 'cislo') {
        const r = p.reseni.at(-1)!.reseni as ReseniOp;
        assert.equal(r.vysl, p.odpoved.hodnota, `${p.id}: ${r.zaverTex}`);
      }
      // čísla v zadání nejsou příliš velká
      if (p.odpoved.typ === 'cislo') assert.ok(Math.abs(p.odpoved.hodnota) <= 5000, `${p.id}: ${p.odpoved.hodnota}`);
    }
  }
});

test('generátor: je deterministický a pestrý', () => {
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
  for (const u of [1, 2, 3] as Uroven[]) {
    const zadani = new Set(Array.from({ length: 200 }, (_, i) => generuj(u, i + 1).zadaniTex));
    assert.ok(zadani.size > 150, `úroveň ${u}: jen ${zadani.size} různých zadání`);
  }
  // úroveň 1 obsahuje záporná čísla ve většině příkladů
  let zap = 0;
  for (let s = 1; s <= 300; s++) if (generuj(1, s).zadaniTex.includes('-')) zap++;
  assert.ok(zap > 200, `jen ${zap} příkladů se záporným číslem`);
});

test('kontrolní test: každý typ existuje na své úrovni', () => {
  for (const t of SADY.celaOperace.test) {
    for (let seed = 1; seed <= 40; seed++) {
      const p = generuj(t.u, seed, { typ: t.typ });
      assert.ok(p.id.includes(t.typ!), `úroveň ${t.u}, typ ${t.typ}: vygenerováno ${p.id}`);
    }
  }
});
