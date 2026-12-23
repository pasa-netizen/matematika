import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaS, delkaTecnyPostup, dotykPostup, polohaKruznicPostup, polohaPrimkyPostup, resKP, sestrojKP, tecnyZBodu, tetivaPostup, uhlyTecnyPostup, type ZadaniKP } from './kruznice-poloha.ts';
import { prunikKK, uhelStupne, vzdal, zapisText, type Bod, type PrvekK, type VysledekK } from './konstrukce.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { STUPEN } from './uhly.ts';
import { strR } from './mocniny-deseti.ts';

const blizko = (a: number, b: number, z: string, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${z}: ${a} ≠ ${b}`);
const cs = (x: number) => String(x).replace('.', ',');

function overText(t: string, co: string) {
  assert.ok(!/NaN|undefined|Infinity|null/.test(t), `${co}: ${t}`);
  assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${co}: ${t}`);
  for (const m of t.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, `${co}: neplatí ${m}`);
}
function over(z: ZadaniKP) {
  const co = JSON.stringify(z);
  const { r, titulek } = resKP(z);
  for (const k of r.kroky) {
    overText(k.popis, co);
    if (k.latex) for (const q of zkontrolujTex(k.latex)) assert.ok(q.plati, `${co}: neplatí ${k.latex}`);
  }
  for (const d of [...(r.uvod ?? []), ...(r.dodatky ?? [])]) overText(d.text, co);
  assert.ok(!/NaN|null/.test(JSON.stringify(r.konstrukce ?? {})), co);
  assert.ok(titulek.every((t) => !/undefined|NaN/.test(t)), co);
  return r;
}

test('poloha přímky a kružnice', () => {
  const p = (r: string, v: string) => polohaPrimkyPostup(r, v).poloha;
  // pracovní list pro 8. ročník: r = 8 a 6 cm
  assert.equal(p('8', '4'), 'sečna');
  assert.equal(p('8', '8'), 'tečna');
  assert.equal(p('8', '12'), 'vnější přímka');
  assert.equal(p('6', '6,0'), 'tečna');
  assert.equal(p('5', '0'), 'sečna');
  assert.equal(p('4,5', '4,51'), 'vnější přímka');
  for (const v of ['0', '2', '5', '7']) over({ typ: 'primka', r: '5', v });
});

test('poloha dvou kružnic odpovídá počtu průsečíků ze souřadnic', () => {
  for (const r1 of [1, 2, 3.5, 5]) for (const r2 of [1, 2, 3.5, 5, 6]) for (const s of [0, 0.5, 1, 1.5, 2, 3, 4, 5.5, 7, 9, 12]) {
    const x = polohaKruznicPostup(cs(r1), cs(r2), cs(s));
    over({ typ: 'dve', r1: cs(r1), r2: cs(r2), s: cs(s) });
    if (s === 0) assert.equal(x.poloha, r1 === r2 ? 'totožné' : 'soustředné');
    else {
      assert.equal(prunikKK([0, 0], r1, [s, 0], r2).length, x.bodu, `${r1} ${r2} ${s}: ${x.poloha}`);
      if (x.bodu === 0) assert.equal(x.poloha, s > Math.max(r1, r2) ? 'leží vně sebe' : 'jedna leží uvnitř druhé');
      if (x.bodu === 1) assert.equal(x.poloha, s > Math.max(r1, r2) ? 'vnější dotyk' : 'vnitřní dotyk');
    }
  }
});

test('dotyk kružnic', () => {
  const h = (z: Parameters<typeof dotykPostup>[0]) => dotykPostup(z).vysledky.map(strR);
  assert.deepEqual(h({ r1: '5', r2: '3' }), ['8', '2']);
  assert.deepEqual(h({ r1: '2', r2: '3,5' }), ['5.5', '1.5']);
  assert.deepEqual(h({ r1: '4', s: '9', dotyk: 'vnější' }), ['5']);
  assert.deepEqual(h({ r1: '4', s: '3', dotyk: 'vnitřní' }), ['1', '7']);
  assert.deepEqual(h({ r1: '4', s: '6', dotyk: 'vnitřní' }), ['10']);
  assert.throws(() => dotykPostup({ r1: '4', r2: '4' }), ChybaS);
  assert.throws(() => dotykPostup({ r1: '4', s: '4', dotyk: 'vnější' }), ChybaS);
  // výsledky opravdu dávají požadovaný dotyk
  for (const [r2, d] of [['5', 'vnější']] as const) assert.equal(polohaKruznicPostup('4', r2, '9').poloha, `${d} dotyk`);
  for (const r2 of ['1', '7']) assert.equal(polohaKruznicPostup('4', r2, '3').poloha, 'vnitřní dotyk');
  over({ typ: 'dotyk', r1: '5', r2: '3' });
  over({ typ: 'dotyk', r1: '4', s: '6', dotyk: 'vnitřní' });
});

test('tětiva: příklady z pracovního listu a zpětné dosazení', () => {
  const t = (z: Parameters<typeof tetivaPostup>[0]) => strR(tetivaPostup(z).vysl.hodnota);
  for (const [r, v, x] of [['10', '6', '16'], ['13', '5', '24'], ['17', '8', '30'], ['25', '7', '48'], ['15', '9', '24']]) {
    assert.equal(t({ r, v }), x);
    assert.equal(t({ r, t: x }), v);
    assert.equal(t({ v, t: x }), r);
    over({ typ: 'tetiva', r, v });
    over({ typ: 'tetiva', r, t: x });
    over({ typ: 'tetiva', v, t: x });
  }
  // nepřesná odmocnina: 2·√21 = 9,165…
  assert.equal(t({ r: '5', v: '2' }), '9.2');
  over({ typ: 'tetiva', r: '5', v: '2' });
  over({ typ: 'tetiva', r: '5', t: '7' });
  for (let r = 2; r < 12; r += 0.7) for (let v = 0.3; v < r; v += 0.9) {
    const [a, b] = [r.toFixed(1), v.toFixed(1)].map((x) => x.replace('.', ','));
    if (Number(b.replace(',', '.')) >= Number(a.replace(',', '.'))) continue;
    blizko(Number(t({ r: a, v: b })), 2 * Math.sqrt(Number(r.toFixed(1)) ** 2 - Number(v.toFixed(1)) ** 2), `${a} ${b}`, 0.0501);
  }
  for (const z of [{ r: '5', v: '5' }, { r: '5', v: '6' }, { r: '5', t: '11' }, { r: '5', t: '10' }, { r: '5' }, { r: '5', v: '3', t: '8' }]) assert.throws(() => tetivaPostup(z), ChybaS);
});

test('délka tečny', () => {
  const t = (z: Parameters<typeof delkaTecnyPostup>[0]) => strR(delkaTecnyPostup(z).vysl.hodnota);
  assert.equal(t({ r: '5', d: '13' }), '12');
  assert.equal(t({ r: '3', t: '4' }), '5');
  assert.equal(t({ d: '10', t: '8' }), '6');
  assert.equal(t({ r: '4', d: '9' }), '8.1'); // √65
  for (const z of [{ r: '5', d: '13' }, { r: '3', t: '4' }, { d: '10', t: '8' }, { r: '4', d: '9' }]) over({ typ: 'delkaTecny', ...z });
  assert.throws(() => delkaTecnyPostup({ r: '5', d: '5' }), ChybaS);
  assert.throws(() => delkaTecnyPostup({ t: '5', d: '4' }), ChybaS);
});

const body = (v: VysledekK): Record<string, Bod> => Object.fromEntries(v.kroky.flatMap((k) => k.prvky).filter((p): p is Extract<PrvekK, { t: 'bod' }> => p.t === 'bod').map((p) => [p.jm, p.p]));

test('konstrukce tečen: dotyk a kolmost ze souřadnic', () => {
  for (const [r, d] of [[4, 9], [3, 8], [5, 12], [2.5, 3], [6, 13]]) {
    const v = tecnyZBodu(cs(r), cs(d));
    assert.equal(v.pocet, 2);
    const b = body(v);
    for (const T of [b['T₁'], b['T₂']]) {
      blizko(vzdal(T, b.S), r, 'T na kružnici');
      blizko(uhelStupne(b.S, T, b.M), 90, 'kolmost', 1e-4);
      blizko(vzdal(T, b.M), Math.sqrt(d * d - r * r), 'délka');
    }
  }
  assert.equal(tecnyZBodu('4', '4').pocet, 1);
  assert.equal(tecnyZBodu('4', '3').pocet, 0);
  const konstr: ZadaniKP[] = [{ typ: 'tecnyZBodu', r: '3', d: '7' }, { typ: 'tecnyZBodu', r: '3', d: '3' }, { typ: 'tecnyZBodu', r: '3', d: '2' }, { typ: 'tecnaVBode', r: '3' }, { typ: 'tecnyRovnobezne', r: '2', v: '3,5' }, { typ: 'tecnyRovnobezne', r: '2', v: '2' }];
  for (const z of konstr) {
    over(z);
    for (const k of sestrojKP(z as Parameters<typeof sestrojKP>[0]).kroky) {
      assert.ok(k.prvky.length);
      assert.ok(!/[\\{}]|_\d|\^/.test(zapisText(k.zapis)), zapisText(k.zapis));
    }
  }
});

test('úhly u tečny', () => {
  assert.equal(uhlyTecnyPostup({ smt: '28' }).s, 62 * STUPEN);
  assert.equal(uhlyTecnyPostup({ tecny: '50' }).s, 130 * STUPEN);
  over({ typ: 'uhly', smt: '28' });
  over({ typ: 'uhly', tecny: '50' });
  // popisek v obrázku odpovídá nakreslenému úhlu
  for (const z of [{ smt: '28' }, { tecny: '50' }, { tecny: '110' }]) for (const p of uhlyTecnyPostup(z).konstrukce!.kroky.flat()) if (p.t === 'uhel' && p.popis) blizko(uhelStupne(p.p, p.v, p.q), parseInt(p.popis), 'popisek', 1e-4);
  assert.throws(() => uhlyTecnyPostup({ smt: '90' }), ChybaS);
});
