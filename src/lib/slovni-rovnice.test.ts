import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ChybaSl, resSlovni, type ReseniSl, type ZadaniSl } from './slovni-rovnice.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const h = (q: { c: number; j: number }) => q.c / q.j;

/** Každá rovnost v postupu (i v textu kroků) musí platit. */
function overTex(r: ReseniSl) {
  for (const k of r.kroky) {
    for (const t of [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((s) => s.slice(1, -1))]) {
      for (const kon of zkontrolujTex(t)) assert.ok(kon.plati, `${r.uloha}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
    }
  }
  for (const t of [r.zaverTex]) for (const kon of zkontrolujTex(t)) assert.ok(kon.plati, `${r.uloha}: závěr ${kon.vlevo} ≠ ${kon.vpravo}`);
}

function res(p: ZadaniSl) {
  const r = resSlovni(p);
  overTex(r);
  assert.ok(r.uloha.length > 20 && r.odpoved.length > 5);
  return r;
}
const vys = (r: ReseniSl, i: number) => h(r.vysledky[i].hodnota);

test('pohyb proti sobě (Kuneš, Polák 2014: 90 km, 70 a 50 km/h)', () => {
  const r = res({ typ: 'protiSobe', s: 90, v: [70, 50] });
  assert.equal(h(r.koren), 0.75);
  assert.equal(r.vysledky.find((v) => v.jednotka === 'km')!.hodnota.c / r.vysledky.find((v) => v.jednotka === 'km')!.hodnota.j, 52.5);
  assert.equal(r.druh, 'pohyb');
  assert.equal(r.obrazek?.druh, 'protiSobe');
});

test('proti sobě se zpožděním a časem (Kuneš: Petr a Ondra, 10.45, 2,25 km)', () => {
  const r = res({ typ: 'protiSobe', s: 5, v: [3, 5], zpozdeni: 12, start: 600, kdo: ['petr', 'ondra'], mista: ['lhota', 'ujezd'] });
  assert.equal(h(r.koren), 0.75);
  assert.equal(r.vysledky[0].cas, 645);
  assert.equal(vys(r, 1), 2.25);
  assert.match(r.odpoved, /10\.45/);
});

test('dohánění (Hejdrychová: nákladní 20 km/h, osobní o 30 min později 60 km/h → 9.15)', () => {
  const r = res({ typ: 'zaSebou', v: [20, 60], zpozdeni: 30, start: 510, kdo: ['nakladak', 'auto'], misto: 'tovarna' });
  assert.equal(h(r.koren), 0.25);
  assert.equal(r.vysledky[0].cas, 555);
  assert.equal(vys(r, 1), 15);
});

test('dohánění s cílem (Lisý: Plzeň–Kolín, 104 km před cílem 160 km)', () => {
  const r = res({ typ: 'zaSebou', v: [80, 130], zpozdeni: 30, kdo: ['autobus', 'auto'], misto: 'plzen', cil: 160 });
  assert.equal(h(r.koren), 0.8);
  assert.equal(r.vysledky.find((v) => v.ano !== undefined)?.ano, true);
  assert.equal(r.vysledky.find((v) => v.jednotka === 'km')!.hodnota.c, 104);
  const ne = res({ typ: 'zaSebou', v: [80, 130], zpozdeni: 30, kdo: ['autobus', 'auto'], misto: 'plzen', cil: 100 });
  assert.equal(ne.vysledky.find((v) => v.ano !== undefined)?.ano, false);
  assert.match(ne.odpoved, /^Ne\./);
});

test('dohánění (Lisý: Praha 12.00, 80 a 130 km/h, o hodinu později → 14.36, 208 km)', () => {
  const r = res({ typ: 'zaSebou', v: [80, 130], zpozdeni: 60, start: 720, kdo: ['autobus', 'auto'], misto: 'praha' });
  assert.equal(r.vysledky[0].cas, 876);
  assert.equal(vys(r, 1), 208);
});

test('náskok a cesta tam a zpět', () => {
  const n = res({ typ: 'naskok', v: [5, 20], naskok: 6 });
  assert.equal(h(n.koren), 0.4);
  assert.equal(vys(n, 0), 24);
  assert.equal(vys(n, 1), 8);
  const t = res({ typ: 'tamZpet', v: [20, 15], celkem: 140 });
  assert.match(t.odpoved, /20 km/);
});

test('společná práce (Kuneš: 4 h a 6 h → 2 h 24 min; zedníci 45 a 67,5 dne → 27 dní)', () => {
  const r = res({ typ: 'prace', doby: [4, 6] });
  assert.equal(h(r.koren), 2.4);
  assert.equal(vys(r, 0), 144);
  const z = res({ typ: 'prace', doby: [45, 67.5], kontext: 'zednici', jednotka: 'dny' });
  assert.equal(h(z.koren), 27);
});

test('tři přítoky, práce s předstihem, tiskárny, přítok a odtok', () => {
  assert.equal(h(res({ typ: 'prace', doby: [12, 15, 20], kontext: 'bazen' }).koren), 5);
  const m = res({ typ: 'prace', doby: [4, 6], predem: 1, lide: ['mama', 'dcera'] });
  assert.equal(h(m.koren), 1.8);
  assert.match(m.odpoved, /1 h 48 min/);
  assert.equal(h(res({ typ: 'prace', doby: [30, 20], kontext: 'tiskarny', jednotka: 'min' }).koren), 12);
  const po = res({ typ: 'pritokOdtok', pritok: 3, odtok: 5 });
  assert.equal(h(po.koren), 7.5);
  assert.equal(vys(po, 0), 450);
});

test('doba jednoho z dvojice (6 h spolu, první 18 h → druhý 9 h)', () => {
  const r = res({ typ: 'dobaJednoho', spolu: 6, prvni: 18, kontext: 'bazen' });
  assert.equal(h(r.koren), 1 / 9);
  assert.equal(vys(r, 0), 9);
});

test('směsi: jablka, zmrzlina, roztoky, teplota', () => {
  const j = res({ typ: 'smesCena', ceny: [21, 13], cena: 17.8, celkem: 50, zbozi: 'jablka' });
  assert.deepEqual([vys(j, 0), vys(j, 1)], [30, 20]);
  const k = res({ typ: 'smesKusy', ceny: [30, 40], kusu: 141, trzba: 4840 });
  assert.deepEqual([vys(k, 0), vys(k, 1)], [80, 61]);
  const ro = res({ typ: 'roztok', procenta: [68, 20], procento: 50, celkem: 4 });
  assert.deepEqual([vys(ro, 0), vys(ro, 1)], [2.5, 1.5]);
  assert.equal(h(res({ typ: 'redeni', mnozstvi: 6, procento: 20, cil: 15 }).koren), 2);
  assert.equal(h(res({ typ: 'teplota', m: [8, 28], t: [100, 10] }).koren), 30);
  assert.equal(h(res({ typ: 'teplotaMnozstvi', m: 24, t: [80, 10], cil: 40 }).koren), 32);
});

test('nesmyslná zadání hlásí chybu', () => {
  assert.throws(() => resSlovni({ typ: 'zaSebou', v: [60, 50], zpozdeni: 30 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'protiSobe', s: 10, v: [60, 50], zpozdeni: 60 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'smesCena', ceny: [21, 13], cena: 25, celkem: 50 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'roztok', procenta: [20, 68], procento: 80, celkem: 4 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'redeni', mnozstvi: 6, procento: 20, cil: 25 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'pritokOdtok', pritok: 5, odtok: 3 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'dobaJednoho', spolu: 6, prvni: 5 }), ChybaSl);
  assert.throws(() => resSlovni({ typ: 'teplota', m: [0, 28], t: [100, 10] }), ChybaSl);
});
