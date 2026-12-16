import { test } from 'node:test';
import assert from 'node:assert/strict';
import { zl } from './zlomky.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import {
  GRAFY,
  UTVARY,
  cT,
  cX,
  extremPostup,
  extremy,
  hodnotaGrafu,
  hodnotaPostup,
  jeGrafemFunkce,
  kruznice,
  monotonie,
  obory,
  osaAuto,
  prectiFunkci,
  priradPredpisPostup,
  priradTabulkuPostup,
  pribehPostup,
  resF,
  rychlostPostup,
  staniPostup,
  tabulkaFunkcePostup,
  tabulkaPredpisuPostup,
  textPredpisu,
  utvarPostup,
  xPostup,
  xProHodnotu,
  type GrafZ,
  type ReseniF,
} from './funkce.ts';

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function over(r: ReseniF, co: string) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
}

test('čísla v LaTeXu a v textu', () => {
  assert.equal(cT(-3), '-3');
  assert.equal(cT(2.5), '2{,}5');
  assert.equal(cT(1500), '1\\,500');
  assert.equal(cX(-2.5), '−2,5');
  assert.equal(cX(1500), '1 500');
  assert.deepEqual(osaAuto([0, 24]), [0, 26, 2]);
  assert.deepEqual(osaAuto([-3, 7]), [-3, 8, 1]);
});

test('Wikipedie: tabulka x 1, 2, 5, 7, 9 a y 2, 4, 5, 3, 3 je funkce, D = {1; 2; 5; 7; 9}, H = {2; 3; 4; 5}', () => {
  const r = tabulkaFunkcePostup([1, 2, 5, 7, 9], [2, 4, 5, 3, 3]);
  assert.equal(r.funkce, true);
  assert.deepEqual(r.D, [1, 2, 5, 7, 9]);
  assert.deepEqual(r.H, [2, 3, 4, 5]);
  assert.match(r.zaverTex, /^\\text\{Ano/);
  assert.match(r.kroky.map((k) => k.popis).join(' '), /nevadí/);
  // k jednomu x dvě různá y: funkce to není (VUT: „každému x … právě jedna hodnota y“)
  const n = tabulkaFunkcePostup([1, 2, 2, 3], [5, 6, 7, 8]);
  assert.equal(n.funkce, false);
  assert.match(n.zaverTex, /^\\text\{Ne/);
  // stejné x se stejným y dvakrát: pořád funkce
  assert.equal(tabulkaFunkcePostup([1, 2, 2], [5, 6, 6]).funkce, true);
  assert.equal(tabulkaFunkcePostup([1, 2, 3], [5, 6, 7], { zaver: 'H' }).zaverTex, 'H = \\{5;\\ 6;\\ 7\\}');
});

test('VUT: každá rovnoběžka s osou y protne graf funkce nejvýše v jednom bodě (kružnice graf funkce není)', () => {
  const k = jeGrafemFunkce({ cary: [kruznice(0, 0, 3)] });
  assert.equal(k.funkce, false);
  assert.equal(k.ys!.length, 2);
  assert.equal(jeGrafemFunkce(UTVARY.vlnka).funkce, true);
  assert.equal(jeGrafemFunkce(UTVARY.esko).funkce, false);
  assert.equal(jeGrafemFunkce(UTVARY.esko).ys!.length, 3);
  // svislá úsečka
  assert.equal(jeGrafemFunkce({ cary: [[[0, 0], [2, 2], [2, 4], [4, 5]]] }).funkce, false);
  // dvě čáry vedle sebe (např. y = 12/x) graf funkce jsou, přes sebe ne
  assert.equal(jeGrafemFunkce({ cary: [[[-4, -3], [-1, -12]], [[1, 12], [4, 3]]] }).funkce, true);
  assert.equal(jeGrafemFunkce({ cary: [[[-4, 0], [4, 0]], [[-1, 2], [1, 2]]] }).funkce, false);
  for (const u of Object.values(UTVARY)) {
    const r = utvarPostup(u);
    assert.equal(r.funkce, jeGrafemFunkce(u).funkce);
    over(r, 'útvar');
  }
});

test('čtení z grafu teploty: hodnota, kdy je daná hodnota, největší a nejmenší, kde roste a klesá', () => {
  const t = GRAFY.teplota;
  assert.equal(hodnotaGrafu(t, 10), 9);
  assert.equal(hodnotaGrafu(t, 13), 13);
  assert.equal(hodnotaGrafu(t, 25), null);
  assert.equal(hodnotaPostup(t, 14).zaverTex, 'T = 14');
  // vodorovná čára přes celý graf: hodnotu 5 °C má teplota ráno i večer
  assert.deepEqual(xProHodnotu(t, 5).xs, [8, 22]);
  assert.deepEqual(xPostup(t, 5).xs, [8, 22]);
  assert.deepEqual(xProHodnotu(t, 2), { xs: [], useky: [[4, 6]] });
  assert.deepEqual(xProHodnotu(t, 20), { xs: [], useky: [] });
  const e = extremy(t);
  assert.equal(e.max, 14);
  assert.deepEqual(e.xMax, [14]);
  assert.deepEqual(e.uMin, [[4, 6]]);
  assert.equal(extremPostup(t, 'max', 'x').zaverTex, 't = 14');
  assert.deepEqual(
    monotonie(t).map((u) => [u.smer, u.od, u.do]),
    [['klesa', 0, 4], ['stale', 4, 6], ['roste', 6, 14], ['klesa', 14, 24]],
  );
  assert.deepEqual(obory(t), { D: '\\langle 0;\\ 24 \\rangle', H: '\\langle 2;\\ 14 \\rangle' });
});

test('schodovitá funkce (parkovné): plný kroužek patří, prázdný ne', () => {
  const p = GRAFY.parkovne;
  assert.equal(hodnotaGrafu(p, 0.5), 20);
  assert.equal(hodnotaGrafu(p, 1), 20);
  assert.equal(hodnotaGrafu(p, 2), 50);
  assert.equal(hodnotaGrafu(p, 2.25), 80);
  assert.equal(hodnotaGrafu(p, 0), null);
  assert.match(hodnotaPostup(p, 2).kroky[0].popis, /Plný kroužek/);
  assert.deepEqual(obory(p), { D: '( 0;\\ 4 \\rangle', H: '\\{20;\\ 50;\\ 80;\\ 110\\}' });
});

test('jednotlivé body (jogurty): graf se nespojuje, D a H jsou výčty', () => {
  const j = GRAFY.jogurty;
  assert.equal(hodnotaGrafu(j, 3), 24);
  assert.equal(hodnotaGrafu(j, 2.5), null);
  assert.equal(obory(j).D, '\\{1;\\ 2;\\ 3;\\ 4;\\ 5;\\ 6\\}');
});

test('graf příběhu (ČŠI: vodorovný úsek grafu dráhy v čase = stojí): stání, rychlost, návrat', () => {
  const v = GRAFY.vylet;
  const s = staniPostup(v);
  assert.equal(s.doba, 30);
  assert.equal(s.zaverTex, '15 + 15 = 30');
  assert.equal(rychlostPostup(v, 0).v, 18); // 9 km za 30 min
  assert.equal(rychlostPostup(v, 2).v, 12); // 6 km za 30 min
  assert.equal(rychlostPostup(v, 4).v, 20); // 15 km za 45 min
  const p = pribehPostup(v);
  assert.match(p.kroky.map((k) => k.popis).join(' '), /stojí na místě.*vrací se domů/);
  assert.deepEqual(xProHodnotu(v, 0).xs, [0, 135]);
  // v hodinách a kilometrech: km/h přímo
  const h: GrafZ = { ...v, x: { zn: 't', jednotka: 'h' }, body: [[0, 0], [1.5, 12], [2, 12]] };
  assert.equal(rychlostPostup(h, 0).v, 8);
  for (const r of [s, rychlostPostup(v, 0), p]) over(r, 'příběh');
});

test('tabulka podle předpisu i u nelineárních funkcí, dělení nulou', () => {
  const r = tabulkaPredpisuPostup('y = x^2 - 3', [-2, -1, 0, 1, 2].map((x) => zl(x)), { graf: 'cara' });
  assert.equal(r.zaverTex, 'y\\colon\\ 1;\\ -2;\\ -3;\\ -2;\\ 1');
  assert.ok(r.kroky.at(-1)!.grafFunkce?.krivky?.length);
  const n = tabulkaPredpisuPostup('y = 12/x', [-3, 0, 2, 3].map((x) => zl(x)));
  assert.deepEqual(n.texy, ['-4', '\\text{–}', '6', '4']);
  assert.equal(tabulkaPredpisuPostup('f(x) = 0,5x^2', [zl(3)]).texy[0], '4{,}5');
  assert.equal(tabulkaPredpisuPostup('V = 2t + 5', [zl(4)]).zaverTex, 'V\\colon\\ 13');
  for (const t of [r, n]) over(t, 'tabulka');
  assert.throws(() => prectiFunkci('y = x + z'));
  assert.equal(textPredpisu(prectiFunkci('y = -x^2 + 4')), 'y = −x² + 4');
  assert.equal(textPredpisu(prectiFunkci('y = 6/(x+1)')), 'y = 6/(x + 1)');
});

test('přiřazení tabulky ke grafu a předpisu ke grafu', () => {
  const fs = ['y = 2x', 'y = x^2', 'y = x + 2'].map((s) => prectiFunkci(s));
  const r = priradTabulkuPostup([-2, 0, 2].map((x) => zl(x)), [4, 0, 4].map((x) => zl(x)), fs);
  assert.equal(r.spravne, 1);
  assert.equal(r.zaverTex, '\\text{Graf b}');
  const k = ['y = 2x - 1', 'y = x^2 - 1', 'y = x^2 + 1'].map((s) => prectiFunkci(s));
  const p = priradPredpisPostup(k[1], k, [-1, 0, 2], [-5, 5], [-5, 5]);
  assert.equal(p.spravne, 1);
  assert.equal(p.zaverTex, '\\text{y = x² − 1}');
  for (const t of [r, p]) over(t, 'přiřazení');
});

test('řešené příklady pro text: všechny typy dají postup s platnými výpočty', () => {
  const zadani = [
    { typ: 'tabulka', predpis: 'y = x^2 - 3', xs: [-2, -1, 0, 1, 2], graf: 'cara' },
    { typ: 'jeFunkce', xs: [1, 2, 5, 7, 9], ys: [2, 4, 5, 3, 3] },
    { typ: 'utvar', utvar: 'kruznice' },
    { typ: 'hodnota', graf: 'teplota', x: 10 },
    { typ: 'xProHodnotu', graf: 'teplota', y: 5 },
    { typ: 'extrem', graf: 'teplota', co: 'max' },
    { typ: 'monotonie', graf: 'teplota' },
    { typ: 'obory', graf: 'parkovne' },
    { typ: 'pribeh', graf: 'vylet' },
    { typ: 'rychlost', graf: 'vylet', usek: 4 },
    { typ: 'stani', graf: 'vylet' },
    { typ: 'priradTabulku', xs: [-2, 0, 2], ys: [4, 0, 4], predpisy: ['y = 2x', 'y = x^2', 'y = x + 2'] },
    { typ: 'priradPredpis', predpisy: ['y = 2x - 1', 'y = x^2 - 1', 'y = x^2 + 1'], spravny: 1, bodyX: [-1, 0, 2] },
  ] as const;
  for (const z of zadani) {
    const { r, titulek } = resF(z as Parameters<typeof resF>[0]);
    assert.ok(titulek.length && r.kroky.length && r.zaverTex, z.typ);
    over(r, z.typ);
  }
});
