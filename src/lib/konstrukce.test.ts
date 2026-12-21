import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaS,
  ctyruhelnik,
  jeZakladni,
  kolmiceZBodu,
  naReseni,
  osaUhlu,
  osaUsecky,
  resKon,
  rovnobezkaVeVzdalenosti,
  SADY_UDAJU,
  sestroj,
  trojuhelnik,
  uhelKruzitkem,
  uhelStupne,
  UHLY_KRUZITKEM,
  vzdal,
  zapisText,
  type Bod,
  type CtyrK,
  type DruhC,
  type PrvekK,
  type TrojK,
  type VysledekK,
  type ZadaniKon,
} from './konstrukce.ts';
import { doplnUhly, nactiTroj, vyres } from './shodnost.ts';
import { prostyText } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const blizko = (a: number, b: number, zprava: string, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol, `${zprava}: ${a} ≠ ${b}`);
const cislo = (t: string) => Number(t.replace(',', '.'));
const smer = (P: Bod, Q: Bod): Bod => [Q[0] - P[0], Q[1] - P[1]];
const rovnobezne = (P: Bod, Q: Bod, U: Bod, V: Bod) => {
  const [a, b] = [smer(P, Q), smer(U, V)];
  return Math.abs(a[0] * b[1] - a[1] * b[0]) < 1e-7 * Math.hypot(...a) * Math.hypot(...b);
};
/** vzdálenost bodu od přímky, spočítaná z obsahu */
const odPrimky = (C: Bod, A: Bod, B: Bod) => {
  const [u, w] = [smer(A, B), smer(A, C)];
  return Math.abs(u[0] * w[1] - u[1] * w[0]) / Math.hypot(...u);
};
const body = (v: VysledekK): Record<string, Bod> => {
  const o: Record<string, Bod> = {};
  for (const k of v.kroky) for (const p of k.prvky) if (p.t === 'bod') o[p.jm] = p.p;
  return o;
};
const prvky = <T extends PrvekK['t']>(v: VysledekK, t: T) => v.kroky.flatMap((k) => k.prvky).filter((p): p is Extract<PrvekK, { t: T }> => p.t === t);

/** Texty a zápisy jsou úplné: žádné NaN, páry $, čísla v zápisu platí. */
function overTexty(v: VysledekK, co: string) {
  const texty = [v.nazev, v.diskuse, v.kontrola ?? '', ...v.rozbor, ...v.kroky.map((k) => k.popis)];
  for (const t of texty) {
    assert.ok(!/NaN|undefined|Infinity|null/.test(t), `${co}: ${t}`);
    assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${co}: lichý počet $ v „${t}“`);
    for (const m of t.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, `${co}: neplatí ${m}`);
  }
  for (const k of v.kroky) {
    assert.ok(k.zapis && !/NaN|undefined/.test(k.zapis), co);
    assert.ok(k.prvky.length, `${co}: krok bez obrázku (${k.zapis})`);
    // v prostém textu nesmí zůstat žádný LaTeX
    assert.ok(!/[\\{}]|_\d|\^/.test(zapisText(k.zapis)), `${co}: ${zapisText(k.zapis)}`);
    for (const p of k.prvky) assert.ok(!/NaN|null/.test(JSON.stringify(p)), `${co}: souřadnice`);
  }
}

/** Každý bod „X ∈ k“ v zápisu opravdu leží na kružnici k (mezi prvky je kružnice, na které leží). */
function overBodyNaKruznicich(v: VysledekK, co: string) {
  for (const kr of prvky(v, 'kruznice')) for (const p of kr.kolem ?? []) blizko(vzdal(p, kr.s), kr.r, `${co}: oblouk ${kr.jm}`);
}

/** Změří hotový trojúhelník a porovná se zadáním. */
function zmerTroj(z: TrojK, v: VysledekK, co: string) {
  const jm = [...z.v];
  for (const T of v.utvary) {
    const P = (x: string) => T[jm.indexOf(x)];
    for (const [k, d] of Object.entries(z.s ?? {})) if (d) blizko(vzdal(P(k[0]), P(k[1])), cislo(d), `${co}: |${k}|`);
    for (const [k, u] of Object.entries(z.u ?? {})) {
      if (!u) continue;
      const [p, q] = jm.filter((x) => x !== k);
      blizko(uhelStupne(P(p), P(k), P(q)), cislo(u), `${co}: úhel ${k}`);
    }
    for (const [k, d] of Object.entries(z.vyska ?? {})) {
      const [p, q] = jm.filter((x) => x !== k);
      if (d) blizko(odPrimky(P(k), P(p), P(q)), cislo(d), `${co}: výška z ${k}`);
    }
    for (const [k, d] of Object.entries(z.teznice ?? {})) {
      const [p, q] = jm.filter((x) => x !== k).map(P);
      if (d) blizko(vzdal(P(k), [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]), cislo(d), `${co}: těžnice z ${k}`);
    }
  }
}

/** Trojúhelníky ze zdrojů (viz hlavička konstrukce.ts) a jejich počet řešení. */
const ZE_ZDROJU: [TrojK, number, string?][] = [
  [{ v: 'ABC', s: { AB: '7,6', BC: '4,2', AC: '5,6' } }, 1, 'sss'],
  [{ v: 'KLM', s: { KL: '9,9', LM: '4,2', KM: '5,6' } }, 0, 'sss'],
  [{ v: 'EFG', s: { FG: '7', EG: '3', EF: '6' } }, 1, 'sss'],
  [{ v: 'ABC', s: { AB: '4' }, u: { A: '27', B: '124' } }, 1, 'usu'],
  [{ v: 'ABC', s: { BC: '6,5', AC: '4,7' }, u: { C: '75' } }, 1, 'sus'],
  [{ v: 'ABC', s: { AB: '6,8', BC: '5,4' }, u: { A: '49' } }, 2, 'ssu'],
  [{ v: 'ABC', s: { AB: '5', AC: '4,6' }, u: { B: '58' } }, 2, 'ssu'],
  [{ v: 'ABC', s: { AB: '6' }, vyska: { C: '3' }, teznice: { C: '5' } }, 2],
  [{ v: 'ABC', s: { AB: '8' }, vyska: { C: '4' }, teznice: { C: '5' } }, 2],
  [{ v: 'MNO', s: { MO: '7' }, vyska: { N: '4' }, teznice: { N: '5' } }, 2],
  [{ v: 'ABC', s: { AB: '6' }, vyska: { C: '4' }, teznice: { C: '4' } }, 1],
  [{ v: 'ABC', s: { AB: '6' }, vyska: { C: '4' }, teznice: { C: '3' } }, 0],
  [{ v: 'ABC', s: { BC: '6' }, u: { C: '60' }, vyska: { A: '4' } }, 1],
  // vlastní doplnění dalších typů
  [{ v: 'ABC', s: { AB: '6' }, u: { A: '110', B: '80' } }, 0, 'usu'],
  [{ v: 'ABC', s: { AB: '5', BC: '7' }, u: { A: '60' } }, 1, 'Ssu'],
  [{ v: 'ABC', s: { AB: '5', BC: '2' }, u: { A: '60' } }, 0, 'ssu'],
  [{ v: 'ABC', s: { AB: '6', BC: '3' }, u: { A: '30' } }, 1, 'ssu'],
  [{ v: 'ABC', s: { AB: '5' }, u: { A: '40', C: '75' } }, 1, 'usu'],
  [{ v: 'ABC', s: { AB: '6', AC: '5' }, vyska: { C: '4' } }, 2],
  [{ v: 'ABC', s: { AB: '6', AC: '4' }, vyska: { C: '4' } }, 1],
  [{ v: 'ABC', s: { AB: '6', BC: '3' }, vyska: { C: '4' } }, 0],
  [{ v: 'ABC', s: { AB: '6', AC: '5' }, teznice: { C: '4' } }, 1],
  [{ v: 'ABC', s: { AB: '6', AC: '9' }, teznice: { C: '4' } }, 0],
];

test('trojúhelníky: počet řešení, věta a míry hotového trojúhelníku', () => {
  for (const [z, n, veta] of ZE_ZDROJU) {
    const co = JSON.stringify(z);
    const v = trojuhelnik(z);
    assert.equal(v.pocet, n, co);
    assert.equal(v.utvary.length, n, co);
    assert.equal(v.veta, veta, co);
    zmerTroj(z, v, co);
    overTexty(v, co);
    overBodyNaKruznicich(v, co);
    // třetí vrchol leží ve zvolené polorovině
    for (const T of v.utvary) assert.ok(T.every((p) => p[1] > -1e-9), co);
    if (n === 2) assert.ok(vzdal(v.utvary[0].reduce((a, b) => (b[1] > a[1] ? b : a)), v.utvary[1].reduce((a, b) => (b[1] > a[1] ? b : a))) > 1e-3, co);
  }
});

test('trojúhelníky: počty řešení se shodují s výpočtem ze shodnost.ts (mřížka zadání)', () => {
  const D = ['2', '3,5', '5', '6', '8'];
  const U = ['25', '40', '60', '90', '110', '150'];
  const over = (z: TrojK) => {
    const v = trojuhelnik(z);
    const t = nactiTroj(z);
    // jako na stránce 2.32: nejdřív doplnit úhly (u rovnoramenného trojúhelníku i úhel při základně)
    let ocek = 0;
    try {
      const w = vyres(doplnUhly(t).t);
      assert.notEqual(w.typ, 'neurceny');
      ocek = w.typ === 'dva' ? 2 : w.typ === 'jeden' ? 1 : 0;
    } catch (e) {
      if (!(e instanceof ChybaS)) throw e;
    }
    assert.equal(v.pocet, ocek, JSON.stringify(z));
    zmerTroj(z, v, JSON.stringify(z));
  };
  for (const a of D)
    for (const b of D) {
      for (const c of D) over({ v: 'ABC', s: { BC: a, AC: b, AB: c } });
      for (const u of U) for (const X of ['A', 'B', 'C']) over({ v: 'ABC', s: { BC: a, AC: b }, u: { [X]: u } });
    }
  for (const a of D) for (const p of U) for (const q of U) if (Number(p) + Number(q) < 180) for (const [X, Y] of [['A', 'B'], ['B', 'C'], ['A', 'C']]) over({ v: 'ABC', s: { BC: a }, u: { [X]: p, [Y]: q } });
});

test('základní konstrukce: osy, úhly, kolmice, rovnoběžka', () => {
  for (const d of ['3', '6', '7,5', '80']) {
    const v = osaUsecky(d);
    const b = body(v);
    for (const X of [b.X, b.Y, b.S]) blizko(vzdal(X, b.A), vzdal(X, b.B), `osa ${d}`);
    blizko(vzdal(b.A, b.B), cislo(d), 'délka');
    blizko(vzdal(b.A, b.S), cislo(d) / 2, 'střed');
    blizko(uhelStupne(b.B, b.S, b.X), 90, 'kolmost');
    overTexty(v, `osa ${d}`);
    overBodyNaKruznicich(v, `osa ${d}`);
  }
  // poloměr: přesně polovina a méně nestačí
  assert.equal(osaUsecky('6', '3').pocet, 0);
  assert.equal(osaUsecky('6', '2,5').pocet, 0);
  assert.equal(osaUsecky('6', '3,1').pocet, 1);
  assert.match(osaUsecky('6', '3').diskuse, /dotknou/);
  for (const u of [20, 50, 64, 90, 110, 160]) {
    const v = osaUhlu(String(u));
    const b = body(v);
    blizko(uhelStupne(b.M, b.V, b.O), u / 2, `osa úhlu ${u}`);
    blizko(uhelStupne(b.N, b.V, b.O), u / 2, `osa úhlu ${u}`);
    blizko(vzdal(b.M, b.O), vzdal(b.N, b.O), `osa úhlu ${u}`);
    overTexty(v, `osa úhlu ${u}`);
    overBodyNaKruznicich(v, `osa úhlu ${u}`);
  }
  for (const u of UHLY_KRUZITKEM) {
    const v = uhelKruzitkem(u);
    const [x] = prvky(v, 'uhel').slice(-1);
    blizko(uhelStupne(x.p, x.v, x.q), u, `úhel ${u}`);
    overTexty(v, `úhel ${u}`);
    overBodyNaKruznicich(v, `úhel ${u}`);
  }
  const k = kolmiceZBodu();
  const b = body(k);
  blizko(uhelStupne(b.A, b.P, b.X), 90, 'kolmice');
  overBodyNaKruznicich(k, 'kolmice');
  overTexty(k, 'kolmice');
  const q = rovnobezkaVeVzdalenosti('4');
  const [p1, q1] = [prvky(q, 'primka')[0], prvky(q, 'primka')[2]];
  assert.ok(rovnobezne(p1.a, p1.b, q1.a, q1.b));
  blizko(odPrimky(q1.a, p1.a, p1.b), 4, 'vzdálenost rovnoběžek');
  overTexty(q, 'rovnoběžka');
});

/** Ukázkové hodnoty pro každou sadu údajů; [zadání, počet řešení]. */
const CTYR: [CtyrK, number][] = [
  [{ druh: 'rovnobeznik', a: '60', b: '45', f: '70' }, 1],
  [{ druh: 'rovnobeznik', a: '55', b: '40', beta: '130' }, 1],
  [{ druh: 'rovnobeznik', a: '55', b: '40', alfa: '70' }, 1],
  [{ druh: 'rovnobeznik', a: '6', b: '4', e: '8' }, 1],
  [{ druh: 'rovnobeznik', a: '6', b: '4', e: '11' }, 0],
  [{ druh: 'rovnobeznik', a: '65', b: '50', v: '45' }, 2],
  [{ druh: 'rovnobeznik', a: '70', b: '50', v: '40' }, 2],
  [{ druh: 'rovnobeznik', a: '6', b: '4', v: '4' }, 1],
  [{ druh: 'rovnobeznik', a: '6', b: '4', v: '5' }, 0],
  [{ druh: 'obdelnik', a: '6', b: '4' }, 1],
  [{ druh: 'obdelnik', a: '6', e: '7,5' }, 1],
  [{ druh: 'obdelnik', a: '6', e: '5' }, 0],
  [{ druh: 'ctverec', a: '5' }, 1],
  [{ druh: 'ctverec', e: '7' }, 1],
  [{ druh: 'kosoctverec', a: '30', v: '20' }, 2],
  [{ druh: 'kosoctverec', a: '5', alfa: '60' }, 1],
  [{ druh: 'kosoctverec', a: '5', beta: '100' }, 1],
  [{ druh: 'kosoctverec', a: '5', e: '8' }, 1],
  [{ druh: 'kosoctverec', a: '5', e: '10' }, 0],
  [{ druh: 'kosoctverec', e: '8', f: '5' }, 1],
  [{ druh: 'lichobeznik', a: '6', c: '3', d: '2,4', f: '4' }, 1],
  [{ druh: 'lichobeznik', a: '6', d: '3', alfa: '50', beta: '70' }, 1],
  [{ druh: 'lichobeznik', a: '5', b: '3', c: '2', beta: '80' }, 1],
  [{ druh: 'lichobeznik', a: '7', c: '4', d: '3', alfa: '65' }, 1],
  [{ druh: 'lichobeznik', a: '6', b: '3', c: '3,5', e: '5' }, 1],
  [{ druh: 'obecny', a: '4', b: '5', c: '3,5', d: '4,5', e: '6' }, 1],
  [{ druh: 'obecny', a: '2', b: '3', c: '4', d: '4', e: '6' }, 0],
];

test('čtyřúhelníky: míry, druh útvaru a počet řešení', () => {
  for (const [z, n] of CTYR) {
    const co = JSON.stringify(z);
    const v = ctyruhelnik(z);
    assert.equal(v.pocet, n, co);
    overTexty(v, co);
    overBodyNaKruznicich(v, co);
    for (const [A, B, C, D] of v.utvary) {
      const d: Record<string, number> = { a: vzdal(A, B), b: vzdal(B, C), c: vzdal(C, D), d: vzdal(D, A), e: vzdal(A, C), f: vzdal(B, D), alfa: uhelStupne(D, A, B), beta: uhelStupne(A, B, C), v: odPrimky(C, A, B) };
      for (const [k, x] of Object.entries(z)) if (k !== 'druh') blizko(d[k], cislo(x), `${co}: ${k}`);
      if (z.druh === 'lichobeznik') {
        assert.ok(rovnobezne(A, B, C, D), co);
        assert.ok(!rovnobezne(B, C, A, D), co);
      } else if (z.druh !== 'obecny') {
        assert.ok(rovnobezne(A, B, C, D) && rovnobezne(B, C, A, D), co);
        if (z.druh !== 'rovnobeznik' && z.druh !== 'obdelnik') blizko(d.a, d.b, co);
        if (z.druh === 'obdelnik' || z.druh === 'ctverec') blizko(d.beta, 90, co);
      }
      // strany se nekříží: průchod vrcholů má stále stejný směr otáčení
      const z4 = [A, B, C, D];
      const s = z4.map((_p, i) => {
        const [u, w] = [smer(z4[i], z4[(i + 1) % 4]), smer(z4[(i + 1) % 4], z4[(i + 2) % 4])];
        return u[0] * w[1] - u[1] * w[0];
      });
      if (z.druh !== 'obecny') assert.ok(s.every((x) => x > 0), `${co}: kříží se`);
    }
  }
  // každá nabízená sada údajů je vyzkoušená
  for (const [druh, sady] of Object.entries(SADY_UDAJU))
    for (const s of sady) assert.ok(CTYR.some(([z]) => z.druh === druh && Object.keys(z).filter((k) => k !== 'druh').sort().join() === [...s].sort().join()), `${druh}: ${s}`);
});

test('chybná zadání mají srozumitelnou zprávu', () => {
  const spatne: [() => unknown, RegExp][] = [
    [() => trojuhelnik({ v: 'ABC', s: { AB: '5' } }), /tři vhodné údaje/],
    [() => trojuhelnik({ v: 'ABC', s: { AB: '5', BC: '4', AC: '3' }, u: { A: '40' } }), /právě tři/],
    [() => trojuhelnik({ v: 'ABC', u: { A: '60', B: '60', C: '60' } }), /nekonečně mnoho/],
    [() => trojuhelnik({ v: 'ABC', s: { BC: '5' }, u: { A: '100', B: '90' } }), /180/],
    [() => ctyruhelnik({ druh: 'rovnobeznik', a: '5' }), /neumím/],
    [() => ctyruhelnik({ druh: 'lichobeznik', a: '5', b: '3', c: '5', beta: '70' }), /rovnoběžník/],
    [() => ctyruhelnik({ druh: 'lichobeznik', a: '5', d: '3', alfa: '70', beta: '110' }), /rovnoběžník/],
  ];
  for (const [f, re] of spatne)
    assert.throws(f, (e: unknown) => e instanceof ChybaS && re.test(e.message), String(re));
  assert.throws(() => osaUsecky('0'));
  assert.throws(() => osaUhlu('200'));
});

test('zkouška: naměřené hodnoty v textu odpovídají hotovému trojúhelníku', () => {
  const D = [3, 4, 5, 6, 7, 10];
  for (const [j, k] of [['cm', 1], ['mm', 10]] as [string, number][])
    for (const a of D)
      for (const b of D)
        for (const g of [30, 40, 60, 75, 100, 120]) {
          const v = trojuhelnik({ v: 'ABC', s: { BC: String(a * k), AC: String(b * k) }, u: { C: String(g) } }, j);
          const [A, B, C] = v.utvary[0];
          const cisla = [...v.kontrola!.matchAll(/asi (\d+(?:,\d)?)/g)].map((m) => cislo(m[1]));
          const ocek = [vzdal(A, B), uhelStupne(B, A, C), uhelStupne(A, B, C)];
          assert.equal(cisla.length, 3, v.kontrola);
          cisla.forEach((x, i) => assert.ok(Math.abs(x - ocek[i]) <= (i || j === 'mm' ? 0.5 : 0.05) + 1e-9, `${v.kontrola} (${ocek[i]})`));
        }
});

test('zápis jako prostý text a postup pro komponentu', () => {
  const v = trojuhelnik({ v: 'ABC', s: { AB: '7,6', BC: '4,2', AC: '5,6' } });
  // zápis přesně podle sbírky isspb.cz
  assert.deepEqual(v.kroky.map((k) => zapisText(k.zapis)), ['AB; |AB| = 7,6 cm', 'k; k(A; 5,6 cm)', 'l; l(B; 4,2 cm)', 'C; C ∈ k ∩ l', '△ABC']);
  const u = trojuhelnik({ v: 'ABC', s: { AB: '6', AC: '4' }, u: { A: '40' } });
  assert.deepEqual(u.kroky.map((k) => zapisText(k.zapis)), ['AB; |AB| = 6 cm', '∢BAX; |∢BAX| = 40°', 'k; k(A; 4 cm)', 'C; C ∈ k ∩ ↦AX', '△ABC']);
  const zs: ZadaniKon[] = [{ typ: 'osaUsecky', delka: '6' }, { typ: 'osaUhlu', uhel: '64' }, { typ: 'uhel', uhel: 60 }, { typ: 'kolmice' }, { typ: 'rovnobezka', vzdalenost: '4' }, { typ: 'trojuhelnik', v: 'ABC', s: { AB: '6', AC: '4' }, u: { A: '40' } }, { typ: 'ctyruhelnik', druh: 'ctverec', a: '5' }];
  for (const z of zs) {
    const x = resKon(z);
    assert.equal(x.r.kroky.length, sestroj(z).kroky.length);
    assert.equal(x.r.konstrukce!.kroky.length, x.r.kroky.length);
    assert.ok(x.titulek.join('').length > 5);
    assert.equal(naReseni(x.v, jeZakladni(z)).dodatky![0].nadpis, jeZakladni(z) ? 'Proč to funguje' : 'Diskuse');
  }
  assert.equal(prostyText('\\text{C ∈ k ∩ l}', 25), 'C ∈ k ∩ l');
  assert.equal(prostyText('\\text{sss}', 25), null);
});

/** pojistka, že typ DruhC a tabulka názvů drží pohromadě */
const _druhy: DruhC[] = Object.keys(SADY_UDAJU) as DruhC[];
assert.equal(_druhy.length, 6);
