import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  euklidPostup,
  jsouSoudelna,
  nsd,
  nsdRozkladPostup,
  nsdVypisPostup,
  nsn,
  nsnRozkladPostup,
  nsnVypisMozny,
  nsnVypisPostup,
  prectiCisla,
  soudelnaPostup,
  spolecniDelitele,
} from './nsd-nsn.ts';
import { cTex, delitele } from './delitelnost.ts';
import { generuj } from './generator-nsd-nsn.ts';
import { zkontrolujOdpoved, postupSediSOdpovedi, texSpravne, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';

/** Všechny ověřitelné výpočty v postupu musí platit; vrací počet ověřených vztahů. */
function overPostup(kroky: { latex?: string }[], kde: string): number {
  let n = 0;
  for (const k of kroky)
    for (const kon of zkontrolujTex(k.latex ?? '')) {
      assert.ok(kon.plati, `${kde}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      n++;
    }
  return n;
}

/** NSD a NSN z definice (hrubou silou), nezávisle na knihovně. */
function nsdDefinice(c: number[]): number {
  for (let d = Math.min(...c); d >= 1; d--) if (c.every((x) => x % d === 0)) return d;
  return 1;
}
function nsnDefinice(c: number[]): number {
  for (let m = Math.max(...c); ; m += Math.max(...c)) if (c.every((x) => m % x === 0)) return m;
}

test('NSD a NSN: příklady ze zdrojů', () => {
  // pracovní listy ČT edu
  assert.equal(nsd([120, 126]), 6);
  assert.equal(nsd([40, 50]), 10);
  assert.equal(nsn([40, 50]), 200);
  assert.equal(nsn([72, 168]), 504);
  assert.equal(nsn([45, 60]), 180);
  assert.equal(nsn([5, 15]), 15);
  assert.equal(nsd([24, 40]), 8);
  assert.equal(nsd([72, 96, 48]), 24);
  assert.equal(nsd([175, 490]), 35);
  assert.equal(nsd([336, 72, 84]), 12);
  assert.equal(nsn([70, 105]), 210);
  assert.equal(nsn([54, 90]), 270);
  assert.equal(nsn([44, 224]), 2464);
  assert.deepEqual(spolecniDelitele([30, 60]), [1, 2, 3, 5, 6, 10, 15, 30]);
  assert.deepEqual(spolecniDelitele([21, 14, 70]), [1, 7]);
  // Wikipedie
  assert.equal(nsd([136, 204]), 68);
  assert.equal(nsd([15, 20]), 5);
  assert.equal(nsn([15, 20]), 60);
  assert.equal(nsn([36, 40]), 360);
  assert.equal(nsn([15, 20, 90]), 180);
  assert.equal(nsd([140, 72]), 4);
  assert.equal(nsn([140, 72]), 2520);
  // matweb.cz
  assert.equal(nsd([24, 32]), 8);
  assert.equal(nsd([50, 35]), 5);
  assert.equal(nsn([50, 35]), 350);
  assert.equal(nsn([3, 4]), 12);
  // soudělná / nesoudělná (ČT, Wikipedie)
  for (const [a, b] of [[4, 8], [25, 15], [33, 66], [27, 15], [33, 39], [36, 100], [25, 50]]) assert.equal(jsouSoudelna(a, b), true, `${a}, ${b}`);
  for (const [a, b] of [[5, 8], [25, 3], [100, 17], [30, 19], [17, 18], [2, 3], [2, 5], [15, 16], [1, 7]]) assert.equal(jsouSoudelna(a, b), false, `${a}, ${b}`);
});

test('NSD a NSN odpovídají definici a platí NSD · NSN = a · b', () => {
  for (let a = 1; a <= 120; a++)
    for (let b = 1; b <= 120; b++) {
      const g = nsd([a, b]);
      const l = nsn([a, b]);
      assert.equal(g, nsdDefinice([a, b]));
      assert.equal(l, nsnDefinice([a, b]));
      assert.equal(g * l, a * b);
      assert.deepEqual(spolecniDelitele([a, b]), delitele(a).filter((d) => b % d === 0));
      assert.equal(jsouSoudelna(a, b), g > 1);
      if (b === a + 1) assert.equal(g, 1); // sousední čísla jsou nesoudělná
      if (b % a === 0) assert.ok(g === a && l === b); // jedno dělí druhé
    }
  for (let a = 2; a <= 30; a++) for (let b = 2; b <= 30; b++) for (const c of [6, 7, 12, 25]) {
    assert.equal(nsd([a, b, c]), nsdDefinice([a, b, c]));
    assert.equal(nsn([a, b, c]), nsnDefinice([a, b, c]));
  }
});

test('postupy: výsledek sedí a všechny výpočty platí', () => {
  const r = nsdRozkladPostup([120, 126]);
  assert.equal(r.zaverTex, '\\text{NSD}(120, 126) = 6');
  assert.match(r.kroky[2].latex!, /\\\\ = 2 \\cdot 3 = 6 \\end/);
  assert.ok(overPostup(r.kroky, 'NSD 120, 126') >= 5);
  const n = nsnRozkladPostup([72, 168]);
  assert.equal(n.zaverTex, '\\text{NSN}(72, 168) = 504');
  assert.match(n.kroky[1].popis, /přidáme 3\./);
  assert.match(nsnRozkladPostup([8, 15]).kroky.at(-1)!.popis, /nesoudělná/);
  assert.match(nsnRozkladPostup([12, 48]).kroky.at(-1)!.popis, /přímo 48/);
  assert.match(nsdRozkladPostup([12, 48]).kroky.at(-1)!.popis, /přímo 12/);
  assert.match(nsdRozkladPostup([8, 15]).zaverTex, /= 1$/);
  assert.match(nsdVypisPostup([12, 18]).kroky[1].popis, /1, 2, 3 a 6/);
  assert.match(nsnVypisPostup([6, 8]).kroky[0].latex!, /\\underline\{24\}/);
  assert.match(nsnVypisPostup([4, 15]).kroky[0].popis, /násobky největšího čísla/);
  assert.equal(euklidPostup(50, 35).zaverTex, '\\text{NSD}(50, 35) = 5');
  assert.equal(soudelnaPostup(21, 35).soudelna, true);
  assert.equal(soudelnaPostup(8, 9).soudelna, false);
  assert.match(soudelnaPostup(8, 9).kroky.at(-1)!.popis, /sousední/);
  assert.equal(soudelnaPostup(1, 9).soudelna, false);

  const konec = (z: string, h: number) => assert.ok(z.endsWith(`= ${cTex(h)}`), `${z} nekončí = ${h}`);
  for (let a = 2; a <= 150; a++)
    for (let b = 2; b <= 150; b += 7) {
      const c = [a, b];
      const R = nsdRozkladPostup(c);
      konec(R.zaverTex, nsd(c));
      overPostup(R.kroky, `NSD ${c}`);
      const N = nsnRozkladPostup(c);
      konec(N.zaverTex, nsn(c));
      overPostup(N.kroky, `NSN ${c}`);
      const V = nsdVypisPostup(c);
      konec(V.zaverTex, nsd(c));
      if (nsnVypisMozny(c)) {
        const W = nsnVypisPostup(c);
        konec(W.zaverTex, nsn(c));
        overPostup(W.kroky, `NSN výpis ${c}`);
      }
      const E = euklidPostup(a, b);
      konec(E.zaverTex, nsd(c));
      assert.ok(overPostup(E.kroky, `Euklid ${c}`) >= 1);
      const S = soudelnaPostup(a, b);
      assert.equal(S.soudelna, nsd(c) > 1);
      overPostup(S.kroky, `soudělná ${c}`);
      const T = [a, b, (a % 13) + 2];
      konec(nsdRozkladPostup(T).zaverTex, nsd(T));
      konec(nsnRozkladPostup(T).zaverTex, nsn(T));
      overPostup(nsnRozkladPostup(T).kroky, `NSN ${T}`);
      overPostup(nsdRozkladPostup(T).kroky, `NSD ${T}`);
    }
  assert.throws(() => nsdRozkladPostup([1, 5]));
  assert.throws(() => nsdVypisPostup([5]));
});

test('čtení zadání kalkulačky', () => {
  assert.deepEqual(prectiCisla('12, 18'), [12, 18]);
  assert.deepEqual(prectiCisla('12 18 24'), [12, 18, 24]);
  assert.deepEqual(prectiCisla('12 a 18'), [12, 18]);
  assert.deepEqual(prectiCisla('12 000; 18 000'), [12000, 18000]);
  assert.equal(prectiCisla('12, x'), null);
  assert.equal(prectiCisla('12,5; 3'), null);
  assert.equal(prectiCisla(''), null);
});

/** Správná odpověď tak, jak by ji zapsal žák. */
function vstupSpravne(o: ReturnType<typeof generuj>['odpoved']): string {
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'seznam') return o.hodnoty.join(', ');
  if (o.typ === 'cislo') return String(o.hodnota);
  throw new Error(`neočekávaný typ ${o.typ}`);
}

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    let ano = 0;
    let anoNe = 0;
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi`);
      assert.equal(zkontrolujOdpoved(p.odpoved, vstupSpravne(p.odpoved)).stav, 'spravne', p.id);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni) overPostup(cast.reseni.kroky, p.id);
      const o = p.odpoved;
      const zaver = p.reseni.at(-1)!.reseni.zaverTex!;
      if (o.typ === 'cislo') {
        assert.ok(new RegExp(`(^|[^\\d])${o.hodnota}([^\\d]|$)`).test(zaver), `${p.id}: závěr ${zaver} neobsahuje ${o.hodnota}`);
        assert.ok(o.hodnota >= 1 && o.hodnota <= 3000, `${p.id}: ${o.hodnota}`);
      }
      if (o.typ === 'seznam') assert.ok(o.hodnoty.length >= 1 && o.hodnoty.length <= 16, `${p.id}: ${o.hodnoty}`);
      if (o.typ === 'anoNe') {
        anoNe++;
        if (o.ano) ano++;
      }
      // v textu ani v pokynu žádné „undefined“ či NaN
      assert.doesNotMatch(`${p.slovni ?? ''} ${p.pokyn ?? ''} ${p.napoveda}`, /undefined|NaN/, p.id);
      typy.add(`${u}:${p.slovni ? 'slovni' : o.typ}`);
    }
    if (anoNe) assert.ok(ano / anoNe > 0.35 && ano / anoNe < 0.65, `úroveň ${u}: ano ${ano} z ${anoNe}`);
  }
  assert.ok(typy.size >= 7, [...typy].join(', '));
});

test('generátor: slovní úlohy pokrývají NSD i NSN', () => {
  let d = 0;
  let n = 0;
  for (let seed = 1; seed <= 600; seed++) {
    const p = generuj(3, seed, { typ: 'slovni' });
    assert.ok(p.slovni && p.jednotka, p.id);
    if (p.zadaniTex.startsWith('\\text{NSD}')) d++;
    else n++;
  }
  assert.ok(d > 150 && n > 150, `NSD ${d}, NSN ${n}`);
});

test('generátor: vynucené typy pro kontrolní test', () => {
  const vynucene: [Uroven, string, string][] = [
    [1, 'nsd', 'cislo'],
    [1, 'nsn', 'cislo'],
    [2, 'soudelna', 'anoNe'],
    [2, 'nsd', 'cislo'],
    [2, 'nsn', 'cislo'],
    [2, 'spolecniDelitele', 'seznam'],
    [3, 'tri', 'cislo'],
  ];
  for (const [u, typ, odp] of vynucene)
    for (let seed = 1; seed <= 300; seed++) assert.equal(generuj(u, seed, { typ }).odpoved.typ, odp, `${typ} ${seed}`);
  for (let seed = 1; seed <= 300; seed++) assert.ok(generuj(3, seed, { typ: 'slovni' }).slovni);
});
