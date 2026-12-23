import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ChybaT, pocty, protejsi, resPT, rovinaRezu, UKAZKY, obvodKruhu, type DruhRezu, type ZadaniPT } from './promitani.ts';
import { hrany, rez, teleso, type TelesoZ } from './mnohosten.ts';
import { slozSit } from './telesa.ts';
import { r, textR } from './mocniny-deseti.ts';

const Z = (z: ZadaniPT) => resPT(z).r.zaverTex.replace(/\\ \\text\{cm\}/g, ' cm').replace(/\{,\}/g, ',');

test('stavby z krychlí', () => {
  assert.equal(Z({ typ: 'pocet', plan: '210/110' }), '3 + 2 = 5');
  assert.equal(Z({ typ: 'pohledy', plan: '210/110', smery: ['narys'] }), '\\text{výšky zleva 2, 1, 0}');
  assert.equal(Z({ typ: 'minmax', narys: '21', bokorys: '12' }), '\\text{nejméně} = 3,\\quad \\text{nejvíc} = 5');
  assert.throws(() => resPT({ typ: 'minmax', narys: '21', bokorys: '13' }), ChybaT);
});

test('volné rovnoběžné promítání: hloubka je poloviční', () => {
  assert.equal(Z({ typ: 'vrp', teleso: 'krychle', a: '4' }), '\\text{hrany dozadu: } 2 cm');
  assert.equal(Z({ typ: 'vrp', teleso: 'kvadr', a: '8', b: '6', c: '5' }), '\\text{hrany dozadu: } 3 cm');
  assert.equal(Z({ typ: 'vrp', teleso: 'jehlan', a: '4', v: '3,5' }), '\\text{hrany dozadu: } 2 cm');
  // výška rovnostranného trojúhelníku se stranou 4 je 3,46…, změří se 3,5 a půlka je 1,75
  assert.equal(Z({ typ: 'vrp', teleso: 'hranol3', a: '4', v: '6' }), '\\text{výška podstavy na obrázku: } 1,75 cm');
  assert.equal(Z({ typ: 'hloubka', x: '7' }), '7 : 2 = 3,5 cm');
  assert.equal(Z({ typ: 'hloubka', x: '3', naopak: true }), '2 \\cdot 3 = 6 cm');
});

test('počty stěn, hran a vrcholů souhlasí s modelem', () => {
  for (const druh of ['hranol', 'jehlan'] as const)
    for (const n of [3, 4, 5, 6, 8]) {
      const T = teleso({ druh, n, a: 2, v: 3 });
      const p = pocty(druh, n);
      assert.deepEqual([T.steny.length, hrany(T).length, T.vrcholy.length], [p.sten, p.hran, p.vrcholu]);
      assert.equal(p.vrcholu + p.sten, p.hran + 2);
    }
});

test('sítě', () => {
  assert.equal(Z({ typ: 'sit', teleso: 'kvadr', a: '5', b: '3', c: '2' }), '\\text{pás stěn } 16 cm \\times 2 cm');
  assert.equal(Z({ typ: 'sit', teleso: 'valec', r: '3', v: '10' }), '\\text{obdélník } 18,8 cm \\times 10 cm');
  assert.equal(textR(obvodKruhu(r(5))), '31,4');
  assert.match(Z({ typ: 'sit', teleso: 'kuzel', r: '3', s: '9' }), /120\^/);
  assert.match(Z({ typ: 'sit', teleso: 'kuzel', r: '5', s: '13' }), /138\^/);
  assert.throws(() => resPT({ typ: 'sit', teleso: 'kuzel', r: '5', s: '4' }), ChybaT);
  assert.throws(() => resPT({ typ: 'sit', teleso: 'jehlan', a: '6', vs: '3' }), ChybaT);
});

test('protější stěny v síti', () => {
  const kriz: [number, number][] = [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]];
  const s = slozSit(kriz as never);
  assert.ok(s.jeSit);
  assert.equal(protejsi(kriz as never, 1), 3);
  assert.equal(protejsi(kriz as never, 0), 4);
  assert.equal(protejsi(kriz as never, 2), 5);
});

// délky stran řezu spočítané z geometrie musí souhlasit s postupem
const tvar = (T: TelesoZ, d: DruhRezu, posun = 0) => {
  const x = rez(teleso(T), rovinaRezu(T, d, posun))!;
  const s = x.body.map((b, i) => Math.hypot(...b.map((v, k) => v - x.body[(i + 1) % x.body.length][k])));
  return { nazev: x.nazev, strany: s.map((v) => Math.round(v * 10) / 10), n: x.body.length };
};
const sada = (a: number[]) => [...new Set(a)].sort((x, y) => x - y);

test('řezy: výsledek postupu souhlasí s geometrií', () => {
  const K: TelesoZ = { druh: 'kvadr', a: 6, b: 6, c: 6 };
  assert.equal(Z({ typ: 'rez', teleso: 'krychle', a: '6', rez: 'uhlopricka' }), '\\text{obdélník } 8,5 cm \\times 6 cm');
  assert.deepEqual(sada(tvar(K, 'uhlopricka').strany), [6, 8.5]);
  assert.match(Z({ typ: 'rez', teleso: 'krychle', a: '6', rez: 'roh' }), /rovnostranný trojúhelník se stranou \} 8,5 cm/);
  assert.deepEqual(tvar(K, 'roh').strany, [8.5, 8.5, 8.5]);
  assert.match(Z({ typ: 'rez', teleso: 'krychle', a: '6', rez: 'sest' }), /šestiúhelník se stranou \} 4,2 cm/);
  assert.deepEqual(tvar(K, 'sest').strany, [4.2, 4.2, 4.2, 4.2, 4.2, 4.2]);
  assert.match(Z({ typ: 'rez', teleso: 'kvadr', a: '8', b: '6', c: '5', rez: 'uhlopricka' }), /10 cm \\times 5 cm/);
  assert.deepEqual(sada(tvar({ druh: 'kvadr', a: 8, b: 6, c: 5 }, 'uhlopricka').strany), [5, 10]);
  const J: TelesoZ = { druh: 'jehlan', n: 4, a: 6, v: 4 };
  assert.match(Z({ typ: 'rez', teleso: 'jehlan', a: '6', v: '4', rez: 'osa' }), /základna \} 6 cm.*výška \} 4 cm/);
  assert.deepEqual(sada(tvar(J, 'osa').strany), [5, 6]);
  assert.deepEqual(tvar(J, 'podstava').strany, [3, 3, 3, 3]);
  assert.equal(tvar(J, 'uhlopricka').n, 3);
  assert.equal(Math.max(...tvar(J, 'uhlopricka').strany), 8.5);
  assert.equal(tvar(J, 'vedle').n, 4);
  assert.match(tvar(J, 'vedle').nazev, /lichoběžník/);
  assert.match(Z({ typ: 'rez', teleso: 'koule', r: '5', x: '3' }), /kruh s poloměrem \} 4 cm/);
  assert.match(Z({ typ: 'rez', teleso: 'valec', r: '3', v: '8', rez: 'osa' }), /obdélník\} \} 6 cm \\times 8 cm|obdélník \} 6 cm \\times 8 cm|obdélník\} 6 cm/);
  assert.match(Z({ typ: 'rez', teleso: 'valec', r: '3', v: '6', rez: 'osa' }), /čtverec/);
});

test('názvy řezů kulatých těles', () => {
  for (const [t, d, n] of [['valec', 'podstava', /kruh/], ['valec', 'osa', /obdélník|čtverec/], ['valec', 'sikma', /^elipsa$/], ['kuzel', 'podstava', /kruh/], ['kuzel', 'osa', /trojúhelník/], ['kuzel', 'sikma', /^elipsa$/], ['koule', 'vedle', /kruh/]] as [keyof typeof UKAZKY, DruhRezu, RegExp][]) assert.match(tvar(UKAZKY[t], d).nazev, n, `${t} ${d}`);
});

test('všechny postupy mají kroky a hlídají vstup', () => {
  for (const t of Object.keys(UKAZKY) as (keyof typeof UKAZKY)[]) assert.ok(resPT({ typ: 'pohledyTelesa', teleso: t }).r.kroky.length >= 3);
  assert.throws(() => resPT({ typ: 'rez', teleso: 'koule', r: '3', x: '4' }), ChybaT);
  assert.throws(() => resPT({ typ: 'vrp', teleso: 'krychle', a: '-1' }), ChybaT);
  assert.throws(() => resPT({ typ: 'vrp', teleso: 'krychle', a: '' }), ChybaT);
});
