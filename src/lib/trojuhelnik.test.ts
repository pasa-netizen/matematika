import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaT,
  bodyZeStran,
  bodyZUhlu,
  druhPodleStran,
  druhPodleUhlu,
  druhStranBodu,
  druhStranPostup,
  druhUhluBodu,
  druhUhluPostup,
  nerovnostPostup,
  ortocentrum,
  parametrPaty,
  polohaBodu,
  polohaPostup,
  polohaVTrojuhelniku,
  polomerOpsane,
  polomerVepsane,
  resT,
  rovnoramennyPostup,
  rovnostrannyPostup,
  stred,
  stredOpsane,
  stredVepsane,
  strany,
  teziste,
  tezistePostup,
  thaletPostup,
  tretiStranaPostup,
  tretiUhelPostup,
  uhlyBodu,
  vnejsiPostup,
  vzdal,
  vzdalOdPrimky,
  type Bod,
  type ReseniT,
  type ZadaniT,
} from './trojuhelnik.ts';
import { STUPEN } from './uhly.ts';
import { r } from './mocniny-deseti.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** všechny výpočty v krocích i v závěru platí; vrací počet ověřených vztahů */
function over(res: ReseniT): number {
  let n = 0;
  const texty = [...res.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), res.zaverTex ?? ''];
  for (const t of texty) {
    for (const k of zkontrolujTex(t)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
      n++;
    }
  }
  return n;
}

const U = (d: number, m = 0) => d * STUPEN + m * 60;
const blizko = (x: number, y: number, eps = 1e-9) => assert.ok(Math.abs(x - y) <= eps * Math.max(1, Math.abs(x), Math.abs(y)), `${x} ≠ ${y}`);

test('trojúhelníková nerovnost (Wikipedie: součet dvou stran je vždy větší než třetí)', () => {
  // ostrá nerovnost: součet roven třetí straně trojúhelník nedá
  const ano = nerovnostPostup('3', '4', '5');
  assert.equal(ano.ano, true);
  assert.ok(over(ano) >= 2);
  assert.equal(nerovnostPostup('2', '3', '5').ano, false);
  assert.equal(nerovnostPostup('2', '3', '7').ano, false);
  assert.equal(nerovnostPostup('7', '2', '3').ano, false, 'nejdelší strana nemusí být poslední');
  assert.equal(nerovnostPostup('4,5', '2,5', '6,9').ano, true);
  assert.equal(nerovnostPostup('4,5', '2,5', '7').ano, false);
  assert.equal(nerovnostPostup('5', '5', '5').ano, true);
  assert.equal(nerovnostPostup('1', '1', '1,9').ano, true);
  for (const [a, b, c] of [['3', '4', '5'], ['2', '3', '5'], ['10', '2', '3'], ['4,5', '2,5', '6,9']]) over(nerovnostPostup(a, b, c));
  assert.throws(() => nerovnostPostup('0', '3', '4'), ChybaT);
  assert.throws(() => nerovnostPostup('x', '3', '4'), ChybaT);
});

test('meze třetí strany: rozdíl < c < součet', () => {
  const t = tretiStranaPostup('5', '3');
  assert.equal(t.zaverTex, '2 < c < 8');
  assert.ok(over(t) >= 2);
  assert.equal(tretiStranaPostup('3', '5').zaverTex, '2 < c < 8');
  assert.equal(tretiStranaPostup('4', '4').zaverTex, '0 < c < 8');
  assert.equal(tretiStranaPostup('6,5', '2,5').zaverTex, '4 < c < 9');
});

test('druh podle stran (Wikipedie, Toboříková)', () => {
  const d = (a: number, b: number, c: number) => druhPodleStran(r(a), r(b), r(c));
  assert.equal(d(5, 5, 5), 'rovnostranný');
  assert.equal(d(5, 5, 7), 'rovnoramenný');
  assert.equal(d(5, 7, 5), 'rovnoramenný');
  assert.equal(d(7, 5, 5), 'rovnoramenný');
  assert.equal(d(3, 4, 5), 'různostranný');
  const x = druhStranPostup('6', '4', '6');
  assert.equal(x.slovo, 'rovnoramenný');
  assert.ok(over(x) >= 3);
  over(druhStranPostup('5', '5', '5'));
  over(druhStranPostup('3', '4', '5'));
  assert.equal(druhStranPostup('4,5', '4,5', '4,5').slovo, 'rovnostranný');
  assert.throws(() => druhStranPostup('1', '2', '5'), ChybaT);
});

test('součet vnitřních úhlů 180° a třetí úhel', () => {
  const t = tretiUhelPostup('50°', '60°');
  assert.equal(t.uhel, U(70));
  assert.equal(t.zaverTex, '\\gamma = 180^\\circ - 110^\\circ = 70^\\circ');
  assert.ok(over(t) >= 3);
  // se stupni a minutami: 47° 35′ + 68° 50′ = 116° 25′, 180° − 116° 25′ = 63° 35′
  const m = tretiUhelPostup("47° 35'", "68° 50'");
  assert.equal(m.uhel, U(63, 35));
  assert.ok(over(m) >= 5);
  assert.throws(() => tretiUhelPostup('100°', '80°'), ChybaT);
  assert.throws(() => tretiUhelPostup('0°', '80°'), ChybaT);
});

test('druh podle úhlů (Wikipedie: ostroúhlý, pravoúhlý, tupoúhlý)', () => {
  assert.equal(druhPodleUhlu([U(60), U(60), U(60)]), 'ostroúhlý');
  assert.equal(druhPodleUhlu([U(90), U(30), U(60)]), 'pravoúhlý');
  assert.equal(druhPodleUhlu([U(100), U(30), U(50)]), 'tupoúhlý');
  assert.equal(druhPodleUhlu([U(89, 59), U(45), U(45, 1)]), 'ostroúhlý');
  assert.equal(druhUhluPostup('35°', '55°').slovo, 'pravoúhlý');
  assert.equal(druhUhluPostup('20°', '30°').slovo, 'tupoúhlý');
  assert.equal(druhUhluPostup('70°', '50°').slovo, 'ostroúhlý');
  for (const [a, b] of [['35°', '55°'], ['20°', '30°'], ['70°', '50°'], ["44° 30'", "45° 30'"]]) over(druhUhluPostup(a, b));
});

test('rovnoramenný trojúhelník: úhly při základně jsou shodné', () => {
  const a = rovnoramennyPostup('50°', 'zakladna');
  assert.equal(a.uhel, U(80));
  assert.ok(over(a) >= 3);
  const b = rovnoramennyPostup('40°', 'vrchol');
  assert.equal(b.uhel, U(70));
  assert.ok(over(b) >= 3);
  // 180° − 37° = 143°, 143° : 2 = 71° 30′
  assert.equal(rovnoramennyPostup('37°', 'vrchol').uhel, U(71, 30));
  over(rovnoramennyPostup('37°', 'vrchol'));
  // 2 · 37° 25′ = 74° 50′, 180° − 74° 50′ = 105° 10′
  assert.equal(rovnoramennyPostup("37° 25'", 'zakladna').uhel, U(105, 10));
  over(rovnoramennyPostup("37° 25'", 'zakladna'));
  over(rovnoramennyPostup("100° 20'", 'vrchol'));
  // rovnostranný: 60°
  assert.equal(rovnoramennyPostup('60°', 'zakladna').uhel, U(60));
  assert.throws(() => rovnoramennyPostup('90°', 'zakladna'), ChybaT);
});

test('vnější úhel = součet vnitřních úhlů u zbývajících vrcholů; vnější + vnitřní = 180°', () => {
  const a = vnejsiPostup('50°', '60°');
  assert.equal(a.uhel, U(110));
  assert.ok(over(a) >= 3);
  assert.equal(vnejsiPostup('70°').uhel, U(110));
  over(vnejsiPostup("70° 15'"));
  assert.equal(vnejsiPostup("70° 15'").uhel, U(109, 45));
  over(vnejsiPostup("35° 40'", "48° 50'"));
  assert.equal(vnejsiPostup("35° 40'", "48° 50'").uhel, U(84, 30));
});

test('těžiště dělí těžnici v poměru 2 : 1 (2/3 od vrcholu)', () => {
  const a = tezistePostup('9', 'teznice', 'kVrcholu');
  assert.deepEqual(a.delka, r(6));
  over(a);
  assert.deepEqual(tezistePostup('9', 'teznice', 'keStrane').delka, r(3));
  assert.deepEqual(tezistePostup('6', 'kVrcholu', 'teznice').delka, r(9));
  assert.deepEqual(tezistePostup('2,5', 'keStrane', 'kVrcholu').delka, r(5));
  assert.deepEqual(tezistePostup('7,5', 'teznice', 'kVrcholu').delka, r(5));
  // nekonečný rozvoj: zaokrouhlí na setiny
  const z = tezistePostup('10', 'teznice', 'kVrcholu');
  assert.deepEqual(z.delka, r(667, 100));
  assert.match(z.zaverTex!, /doteq/);
  over(z);
});

test('Thaletova kružnice a rovnostranný trojúhelník', () => {
  assert.deepEqual(thaletPostup('10').delka, r(5));
  assert.deepEqual(thaletPostup('7').delka, r(35, 10));
  over(thaletPostup('7'));
  // ρ = v/3, r = 2ρ (Wikipedie, Rovnostranný trojúhelník)
  assert.deepEqual(rovnostrannyPostup('6', 'vepsana').delka, r(2));
  assert.deepEqual(rovnostrannyPostup('6', 'opsana').delka, r(4));
  assert.deepEqual(rovnostrannyPostup('4,5', 'opsana').delka, r(3));
  over(rovnostrannyPostup('6', 'opsana'));
});

test('poloha význačných bodů (Wikipedie: Výška, Kružnice opsaná)', () => {
  assert.equal(polohaBodu('ortocentrum', 'ostroúhlý'), 'uvnitř');
  assert.equal(polohaBodu('ortocentrum', 'pravoúhlý'), 've vrcholu pravého úhlu');
  assert.equal(polohaBodu('ortocentrum', 'tupoúhlý'), 'vně');
  assert.equal(polohaBodu('opsana', 'ostroúhlý'), 'uvnitř');
  assert.equal(polohaBodu('opsana', 'pravoúhlý'), 've středu přepony');
  assert.equal(polohaBodu('opsana', 'tupoúhlý'), 'vně');
  for (const d of ['ostroúhlý', 'pravoúhlý', 'tupoúhlý'] as const) {
    assert.equal(polohaBodu('teziste', d), 'uvnitř');
    assert.equal(polohaBodu('vepsana', d), 'uvnitř');
  }
  assert.equal(polohaPostup('opsana', 'tupoúhlý').zaverTex, '\\text{vně}');
});

/** Náhodný trojúhelník (deterministicky). */
function* trojuhelniky(n: number): Generator<Bod[]> {
  let s = 12345;
  const rnd = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < n; i++) {
    const T: Bod[] = [[rnd() * 10, rnd() * 10], [rnd() * 10, rnd() * 10], [rnd() * 10, rnd() * 10]];
    const [a, b, c] = strany(T);
    const plocha = Math.abs((T[1][0] - T[0][0]) * (T[2][1] - T[0][1]) - (T[1][1] - T[0][1]) * (T[2][0] - T[0][0]));
    if (plocha < 2 || Math.min(a, b, c) < 1) continue;
    yield T;
  }
}

test('geometrie: průsečíky a poloměry ze souřadnic (nezávislá kontrola vlastností)', () => {
  let n = 0;
  for (const T of trojuhelniky(3000)) {
    const [A, B, C] = T;
    const u = uhlyBodu(T);
    blizko(u[0] + u[1] + u[2], 180, 1e-9);
    // těžiště leží na těžnici ve 2/3 od vrcholu
    const G = teziste(T);
    for (const [V, X, Y] of [[A, B, C], [B, C, A], [C, A, B]] as Bod[][]) {
      const S = stred(X, Y);
      blizko(vzdal(V, G), (2 / 3) * vzdal(V, S), 1e-9);
      blizko(vzdal(G, S), (1 / 3) * vzdal(V, S), 1e-9);
    }
    assert.equal(polohaVTrojuhelniku(G, T), 1);
    // střed kružnice opsané má stejnou vzdálenost od všech vrcholů
    const O = stredOpsane(T);
    blizko(vzdal(O, A), vzdal(O, B), 1e-7);
    blizko(vzdal(O, A), vzdal(O, C), 1e-7);
    blizko(polomerOpsane(T), vzdal(O, C), 1e-7);
    // ortocentrum: spojnice s vrcholem je kolmá na protější stranu
    const H = ortocentrum(T);
    for (const [V, X, Y] of [[A, B, C], [B, C, A], [C, A, B]] as Bod[][]) {
      const k = (H[0] - V[0]) * (Y[0] - X[0]) + (H[1] - V[1]) * (Y[1] - X[1]);
      assert.ok(Math.abs(k) < 1e-6 * (1 + vzdal(H, V) * vzdal(X, Y)), `výška ${k}`);
    }
    // střed kružnice vepsané má stejnou vzdálenost od všech stran a leží uvnitř
    const I = stredVepsane(T);
    const rho = polomerVepsane(T);
    blizko(vzdalOdPrimky(I, B, C), rho, 1e-7);
    blizko(vzdalOdPrimky(I, C, A), rho, 1e-7);
    assert.equal(polohaVTrojuhelniku(I, T), 1);
    // poloha ortocentra a středu opsané kružnice podle druhu
    const d = druhUhluBodu(T, 1e-6);
    if (d === 'ostroúhlý') {
      assert.equal(polohaVTrojuhelniku(H, T), 1);
      assert.equal(polohaVTrojuhelniku(O, T), 1);
    }
    if (d === 'tupoúhlý') {
      assert.equal(polohaVTrojuhelniku(H, T), -1);
      assert.equal(polohaVTrojuhelniku(O, T), -1);
      // pata výšky z vrcholu ostrého úhlu leží na prodloužení strany
      const iT = u.indexOf(Math.max(...u));
      const V = T[(iT + 1) % 3];
      const t = parametrPaty(V, T[iT], T[(iT + 2) % 3]);
      assert.ok(t < 0 || t > 1, `pata na prodloužení: ${t}`);
    }
    n++;
  }
  assert.ok(n > 1500, `jen ${n}`);
});

test('geometrie: pravoúhlý a rovnostranný trojúhelník', () => {
  const P = bodyZeStran(4, 3, 5); // a = 4, b = 3, c = 5: pravý úhel u C
  blizko(uhlyBodu(P)[2], 90, 1e-9);
  assert.equal(druhUhluBodu(P), 'pravoúhlý');
  // Thaletova kružnice: střed ve středu přepony, r = c/2
  const O = stredOpsane(P);
  const S = stred(P[0], P[1]);
  blizko(O[0], S[0]);
  blizko(O[1], S[1], 1e-9);
  blizko(polomerOpsane(P), 2.5);
  // ortocentrum ve vrcholu pravého úhlu
  const H = ortocentrum(P);
  blizko(H[0], P[2][0], 1e-9);
  blizko(H[1], P[2][1], 1e-9);
  // rovnostranný: všechny body splývají, r = 2/3 v, ρ = 1/3 v
  const R = bodyZUhlu(60, 60, 6);
  assert.equal(druhStranBodu(R), 'rovnostranný');
  const v = R[2][1];
  for (const X of [teziste(R), stredOpsane(R), ortocentrum(R), stredVepsane(R)]) {
    blizko(X[0], 3, 1e-9);
    blizko(X[1], v / 3, 1e-9);
  }
  blizko(polomerOpsane(R), (2 / 3) * v, 1e-9);
  blizko(polomerVepsane(R), (1 / 3) * v, 1e-9);
  // ze stran i z úhlů vyjde stejný trojúhelník
  const Z = bodyZUhlu(40, 75, 5);
  const [a, b, c] = strany(Z);
  const W = bodyZeStran(a, b, c);
  for (let i = 0; i < 3; i++) {
    blizko(W[i][0], Z[i][0], 1e-9);
    blizko(W[i][1], Z[i][1], 1e-9);
  }
});

test('řešené příklady pro stránku', () => {
  const z: ZadaniT[] = [
    { typ: 'nerovnost', a: '3', b: '4', c: '5' },
    { typ: 'nerovnost', a: '2', b: '3', c: '6' },
    { typ: 'tretiStrana', a: '5', b: '3' },
    { typ: 'druhStran', a: '6', b: '6', c: '4' },
    { typ: 'tretiUhel', alfa: '50°', beta: '60°' },
    { typ: 'tretiUhel', alfa: "47° 35'", beta: "68° 50'" },
    { typ: 'druhUhlu', alfa: '35°', beta: '55°' },
    { typ: 'rovnoramenny', x: '50°', dano: 'zakladna' },
    { typ: 'rovnoramenny', x: '40°', dano: 'vrchol' },
    { typ: 'vnejsi', alfa: '50°', beta: '60°' },
    { typ: 'vnejsi', alfa: '70°' },
    { typ: 'teziste', x: '9', dano: 'teznice', hledam: 'kVrcholu' },
    { typ: 'thalet', c: '10' },
    { typ: 'rovnostranny', v: '6', hledam: 'opsana' },
    { typ: 'poloha', bod: 'ortocentrum', druh: 'tupoúhlý' },
  ];
  for (const x of z) {
    const v = resT(x);
    over(v.r);
    assert.ok(v.r.zaverTex);
    assert.ok(v.titulek.length);
  }
});
