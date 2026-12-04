import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bezNul, des, hodnota, prectiDes, texD, textD, zaokrouhli, type Des } from './desetinna.ts';
import {
  deleniPostup,
  jeMocninaDeseti,
  naNejvyssiRad,
  nasob,
  nasobeniPostup,
  operacePostup,
  posun,
  posunPostup,
  prectiPriklad,
  MAX_MIST_DELENI,
} from './desetinna-nasobeni.ts';
import { mrizkaText } from './mrizka.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { generuj } from './generator-desetinna-nasobeni.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Uroven } from './priklad.ts';
import { SADY } from './sady.ts';

/** Všechny ověřitelné výpočty v postupu (i v závěru) musí platit; vrací počet ověřených vztahů. */
function overPostup(r: { kroky: { latex?: string }[]; zaverTex?: string }, kde: string): number {
  let n = 0;
  for (const t of [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex ?? ''])
    for (const kon of zkontrolujTex(t)) {
      assert.ok(kon.plati, `${kde}: neplatí ${kon.vlevo} ${kon.vztah} ${kon.vpravo}`);
      n++;
    }
  return n;
}

const D = (s: string) => des(s);
/** Výsledek bez nul na konci jako text, např. „8,346“. */
const t = (x: Des) => textD(bezNul(x)).replace(/ /g, '');

/** Řádky písemného výpočtu bez mezer (pro porovnání se zápisem v učebnici). */
function radky(r: { kroky: { mrizka?: Parameters<typeof mrizkaText>[0] }[] }): string[] {
  const k = r.kroky.find((k) => k.mrizka);
  assert.ok(k, 'postup nemá písemný výpočet');
  return mrizkaText(k!.mrizka!).map((l) => l.trim().replace(/\s+/g, ' '));
}

/** Nezávislá kontrola přes celá čísla: a · b = c ⇔ a.n · b.n · 10^(c.d) = c.n · 10^(a.d + b.d). */
function soucinSedi(a: Des, b: Des, c: Des): boolean {
  const vlevo = BigInt(a.n) * BigInt(b.n) * 10n ** BigInt(c.d);
  const vpravo = BigInt(c.n) * 10n ** BigInt(a.d + b.d);
  return vlevo === vpravo;
}

test('násobení a dělení 10, 100, 1 000 (Krynický)', () => {
  const pr: [string, '·' | ':', number, string][] = [
    ['52,1', '·', 2, '5210'],
    ['840', ':', 3, '0,84'],
    ['64,3', ':', 2, '0,643'],
    ['0,023', '·', 3, '23'],
    ['0,035', ':', 1, '0,0035'],
    ['60,3', '·', 3, '60300'],
    ['0,0062', ':', 2, '0,000062'],
    ['450', ':', 4, '0,045'],
    ['0,3', ':', 2, '0,003'],
  ];
  for (const [x, op, k, v] of pr) {
    assert.equal(t(posun(D(x), op === '·' ? k : -k)), v, `${x} ${op} 10^${k}`);
    const r = posunPostup(D(x), op, k);
    assert.equal(t(r.vysl), v);
    assert.ok(overPostup(r, `${x} ${op} 10^${k}`) >= 1);
    assert.equal(r.zaverTex, `${texD(D(x))} ${op === '·' ? '\\cdot' : ':'} ${texD({ n: 10 ** k, d: 0 })} = ${texD(D(v))}`);
    // stejný výsledek přes násobení a dělení obecně
    const o = operacePostup(D(x), op, { n: 10 ** k, d: 0 });
    assert.equal(t(o.vysl), v);
  }
  assert.ok(jeMocninaDeseti(D('1000')));
  assert.ok(!jeMocninaDeseti(D('1')) && !jeMocninaDeseti(D('0,1')) && !jeMocninaDeseti(D('110')));
});

test('násobení podle zdrojů (Krynický, Čech, Umíme to)', () => {
  const pr: [string, string, string][] = [
    // Krynický: desetinné číslo krát přirozené
    ['2,7', '5', '13,5'],
    ['0,78', '7', '5,46'],
    ['0,095', '3', '0,285'],
    ['2,15', '12', '25,8'],
    ['3,08', '34', '104,72'],
    ['0,008', '87', '0,696'],
    ['78,6', '62', '4873,2'],
    ['7,85', '583', '4576,55'],
    ['0,0258', '87', '2,2446'],
    // Krynický: dvě desetinná čísla
    ['2,14', '3,9', '8,346'],
    ['2,7', '0,8', '2,16'],
    ['3,15', '1,4', '4,41'],
    ['1,3', '90,8', '118,04'],
    ['0,9', '178,5', '160,65'],
    ['18,9', '0,085', '1,6065'],
    ['0,29', '0,018', '0,00522'],
    ['50,07', '8,7', '435,609'],
    ['78,9', '0,916', '72,2724'],
    ['4,58', '32,5', '148,85'],
    ['6,18', '29,7', '183,546'],
    // Čech
    ['49,5', '37', '1831,5'],
    ['34,2', '6,84', '233,928'],
    // Umíme to
    ['5', '0,4', '2'],
    ['2,5', '0,05', '0,125'],
    ['0,9', '0,8', '0,72'],
    ['0,3', '0,07', '0,021'],
    ['2,5', '0,4', '1'],
  ];
  for (const [a, b, v] of pr) {
    assert.ok(soucinSedi(D(a), D(b), D(v)), `zdroj ${a} · ${b} = ${v}`);
    assert.equal(t(nasob(D(a), D(b))), v, `${a} · ${b}`);
    const r = nasobeniPostup(D(a), D(b));
    assert.equal(t(r.vysl), v, `${a} · ${b}`);
    assert.ok(overPostup(r, `${a} · ${b}`) >= 1, `${a} · ${b}`);
    assert.match(r.zaverTex!, new RegExp(`= ${texD(D(v)).replace(/[\\{}]/g, '\\$&')}$`));
  }
});

test('písemné násobení: mezivýsledky jako v učebnici', () => {
  // Krynický: 2,14 · 3,9
  assert.deepEqual(radky(nasobeniPostup(D('2,14'), D('3,9'))), ['2,14', '· 3,9', '1926', '642', '8,346']);
  // Čech: 49,5 · 37 (mezivýsledky 3465 a 1485)
  assert.deepEqual(radky(nasobeniPostup(D('49,5'), D('37'))), ['49,5', '· 37', '3465', '1485', '1831,5']);
  // Čech: 34,2 · 6,84 (víc číslic má dolní činitel, horní je ten s více číslicemi)
  const r = radky(nasobeniPostup(D('34,2'), D('6,84')));
  assert.deepEqual(r.slice(2), ['1368', '2736', '2052', '233,928']);
  // nula v dolním činiteli dává řádek nul
  const n = nasobeniPostup(D('3,08'), D('34'));
  assert.equal(t(n.vysl), '104,72');
  // odhad: na nejvyšší řád
  assert.equal(t(naNejvyssiRad(D('2,14'))), '2');
  assert.equal(t(naNejvyssiRad(D('3,9'))), '4');
  assert.equal(t(naNejvyssiRad(D('0,018'))), '0,02');
  assert.equal(t(naNejvyssiRad(D('78,6'))), '80');
  // součin s nulou
  assert.equal(t(nasobeniPostup(D('0'), D('3,5')).vysl), '0');
});

test('dělení přirozeným číslem podle zdrojů: podíl i zbytky', () => {
  const pr: [string, string, string, string[]][] = [
    // Krynický
    ['64,75', '5', '12,95', ['14', '47', '25', '0']],
    ['38,7', '3', '12,9', ['08', '27', '0']],
    ['13,2', '3', '4,4', ['12', '0']],
    ['3,1', '2', '1,55', ['11', '10', '0']],
    ['79,5', '5', '15,9', ['29', '45', '0']],
    ['56,7', '9', '6,3', ['27', '0']],
    ['42,9', '11', '3,9', ['99', '0']],
    ['1,96', '7', '0,28', ['56', '0']],
    ['3,1', '4', '0,775', ['30', '20', '0']],
    ['12,1', '8', '1,5125', ['41', '10', '20', '40', '0']],
    ['213,6', '4', '53,4', ['13', '16', '0']],
    ['78,1', '2', '39,05', ['18', '01', '10', '0']],
    // Čech
    ['1073', '37', '29', ['333', '0']],
    ['218', '16', '13,625', ['58', '100', '40', '80', '0']],
  ];
  for (const [a, b, v, zb] of pr) {
    const r = deleniPostup(D(a), D(b));
    assert.equal(t(r.vysl), v, `${a} : ${b}`);
    assert.ok(r.presne);
    assert.ok(soucinSedi(D(v), D(b), D(a)), `zdroj ${a} : ${b} = ${v}`);
    assert.deepEqual(radky(r).slice(1), zb, `${a} : ${b}`);
    overPostup(r, `${a} : ${b}`);
  }
  // bez kontroly zbytků
  const dalsi: [string, string, string][] = [
    ['0,27', '5', '0,054'],
    ['0,05', '4', '0,0125'],
    ['6,6', '5', '1,32'],
    ['529,2', '7', '75,6'],
    ['0,58', '8', '0,0725'],
    ['0,61', '40', '0,01525'],
    ['107,3', '37', '2,9'],
    ['38,4', '64', '0,6'],
    ['2,73', '39', '0,07'],
    ['0,345', '15', '0,023'],
  ];
  for (const [a, b, v] of dalsi) {
    const r = deleniPostup(D(a), D(b));
    assert.equal(t(r.vysl), v, `${a} : ${b}`);
    assert.ok(overPostup(r, `${a} : ${b}`) >= 2);
  }
  // první řádek mřížky: dělenec s myšlenými nulami, dělitel a podíl
  assert.equal(radky(deleniPostup(D('3,1'), D('4')))[0], '3,100:4=0,775');
});

test('dělení desetinným číslem podle zdrojů', () => {
  const pr: [string, string, string][] = [
    // Krynický
    ['12,45', '0,3', '41,5'],
    ['964', '0,4', '2410'],
    ['0,1863', '0,9', '0,207'],
    ['6,48', '1,2', '5,4'],
    ['0,516', '0,06', '8,6'],
    ['3,1', '0,08', '38,75'],
    ['207', '0,09', '2300'],
    ['3,341', '1,3', '2,57'],
    ['5,67', '0,9', '6,3'],
    ['559,9', '0,11', '5090'],
    ['0,06426', '0,07', '0,918'],
    ['0,0053', '0,80', '0,006625'],
    // Čech
    ['0,9828', '0,27', '3,64'],
    ['32,76', '0,9', '36,4'],
    // Umíme to
    ['0,36', '1,2', '0,3'],
    ['8', '0,2', '40'],
    ['1', '0,05', '20'],
    ['4,2', '0,01', '420'],
  ];
  for (const [a, b, v] of pr) {
    assert.ok(soucinSedi(D(v), D(b), D(a)), `zdroj ${a} : ${b} = ${v}`);
    const r = deleniPostup(D(a), D(b));
    assert.equal(t(r.vysl), v, `${a} : ${b}`);
    assert.ok(overPostup(r, `${a} : ${b}`) >= 3, `${a} : ${b}`);
    // zkouška s původním dělitelem
    assert.ok(r.kroky.at(-1)!.latex!.includes(`\\cdot ${texD(D(b))} =`), `${a} : ${b}: ${r.kroky.at(-1)!.latex}`);
  }
  // úprava: dělenec i dělitel vynásobíme stejným číslem
  const r = deleniPostup(D('12,45'), D('0,3'));
  assert.ok(r.kroky.some((k) => k.latex === '12{,}45 : 0{,}3 = 124{,}5 : 3'));
  assert.deepEqual(radky(r).slice(1), ['04', '15', '0']);
  // Krynický: 964 : 0,4 = 9 640 : 4 = 2 410, opsaná nula na konci
  const s = deleniPostup(D('964'), D('0,4'));
  assert.ok(s.kroky.some((k) => k.latex === '964 : 0{,}4 = 9640 : 4'));
  assert.deepEqual(radky(s).slice(1), ['16', '04', '0']);
  // 559,9 : 0,11 = 55 990 : 11 = 5 090
  assert.deepEqual(radky(deleniPostup(D('559,9'), D('0,11'))).slice(1), ['09', '99', '0']);
});

test('dělení, které nevychází: zaokrouhlení podílu (Čech)', () => {
  const a = deleniPostup(D('1624,5'), D('35'), { mist: 2 });
  assert.equal(textD(a.vysl), '46,41');
  assert.ok(!a.presne);
  assert.match(a.zaverTex!, /\\doteq 46\{,\}41$/);
  assert.deepEqual(radky(a).slice(1), ['224', '145', '50', '150', '10']);
  overPostup(a, '1624,5 : 35');
  // 212 : 56 ≐ 3,7857 (Čech, na 4 místa) a 3,4 : 0,82 ≐ 4,146
  assert.equal(textD(deleniPostup(D('212'), D('56'), { mist: 4 }).vysl), '3,7857');
  assert.equal(textD(deleniPostup(D('3,4'), D('0,82'), { mist: 3 }).vysl), '4,146');
  // nula na konci zaokrouhleného výsledku zůstane: 12,91 : 3 = 4,303… ≐ 4,30
  assert.equal(textD(deleniPostup(D('2'), D('3'), { mist: 1 }).vysl), '0,7');
  assert.equal(textD(deleniPostup(D('5'), D('7'), { mist: 2 }).vysl), '0,71');
  assert.equal(textD(deleniPostup(D('12,91'), D('3'), { mist: 2 }).vysl), '4,30');
  // když podíl vyjde přesně s méně místy, nic se nedoplňuje: 12,9 : 3 = 4,3
  assert.equal(textD(deleniPostup(D('12,9'), D('3'), { mist: 2 }).vysl), '4,3');
  // přesný podíl s víc místy se taky zaokrouhlí
  const p = deleniPostup(D('12,1'), D('8'), { mist: 2 });
  assert.equal(textD(p.vysl), '1,51');
  assert.equal(textD(zaokrouhli(D('1,5125'), 2)), '1,51');
  // bez zadaného zaokrouhlení nevycházející dělení skončí chybou s vysvětlením
  assert.throws(() => deleniPostup(D('1'), D('3')), /nevychází/);
  assert.throws(() => deleniPostup(D('1'), D('0')), /Nulou dělit nelze/);
  assert.equal(MAX_MIST_DELENI, 6);
  // obecně: zaokrouhlený podíl se od přesného liší nejvýš o půl řádu
  for (let a = 1; a <= 60; a++)
    for (const b of [3, 6, 7, 9, 11, 13]) {
      const r = deleniPostup({ n: a, d: 1 }, { n: b, d: 0 }, { mist: 2 });
      assert.ok(Math.abs(hodnota(r.vysl) - a / 10 / b) <= 0.005 + 1e-12, `${a / 10} : ${b}`);
      overPostup(r, `${a / 10} : ${b}`);
    }
});

test('dělení obecně: podíl krát dělitel je dělenec a každý krok platí', () => {
  for (let q = 1; q <= 400; q += 7)
    for (const qd of [0, 1, 2, 3])
      for (const b of ['3', '7', '12', '0,4', '0,25', '1,6', '0,08']) {
        const podil: Des = { n: q, d: qd };
        const a = bezNul(nasob(podil, D(b)));
        const r = deleniPostup(a, D(b));
        assert.equal(t(r.vysl), t(podil), `${textD(a)} : ${b}`);
        overPostup(r, `${textD(a)} : ${b}`);
      }
});

test('násobení obecně: výsledek a každý krok platí', () => {
  for (let a = 1; a <= 999; a += 37)
    for (const ad of [0, 1, 2, 3])
      for (const b of ['7', '12', '0,4', '0,25', '1,06', '38,7', '0,009']) {
        const x: Des = { n: a, d: ad };
        const r = nasobeniPostup(x, D(b));
        assert.ok(soucinSedi(x, D(b), r.vysl), `${textD(x)} · ${b}`);
        overPostup(r, `${textD(x)} · ${b}`);
      }
});

test('čtení zadání kalkulačky', () => {
  assert.deepEqual(prectiPriklad('2,14 · 3,9'), { a: D('2,14'), op: '·', b: D('3,9') });
  assert.deepEqual(prectiPriklad('2,14*3,9'), { a: D('2,14'), op: '·', b: D('3,9') });
  assert.deepEqual(prectiPriklad('2.14 x 3.9'), { a: D('2,14'), op: '·', b: D('3,9') });
  assert.deepEqual(prectiPriklad('64,75 : 5'), { a: D('64,75'), op: ':', b: D('5') });
  assert.deepEqual(prectiPriklad('64,75 / 5'), { a: D('64,75'), op: ':', b: D('5') });
  assert.deepEqual(prectiPriklad('64,75 ÷ 5'), { a: D('64,75'), op: ':', b: D('5') });
  for (const spatne of ['', '2,14', '2,14 + 3', '· 3', '2,1 · ', 'a · b']) assert.equal(prectiPriklad(spatne), null, spatne);
});

// ---------------------------------------------------------------------------
// Generátor

/** Správná odpověď tak, jak by ji zapsal žák. */
function vstupSpravne(o: ReturnType<typeof generuj>['odpoved']): string {
  if (o.typ === 'desetinne') return textD(o.hodnota).replace(/ /g, '');
  throw new Error(`neočekávaný typ ${o.typ}`);
}

test('generátor: deterministický, odpověď sedí s postupem a výpočty platí', () => {
  const typy = new Set<string>();
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.deepEqual(generuj(u, seed), p);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nevede k odpovědi (${p.reseni.at(-1)!.reseni.zaverTex})`);
      assert.equal(zkontrolujOdpoved(p.odpoved, vstupSpravne(p.odpoved)).stav, 'spravne', `${p.id}: ${vstupSpravne(p.odpoved)}`);
      assert.ok(texSpravne(p));
      for (const cast of p.reseni) overPostup(cast.reseni, p.id);
      const o = p.odpoved;
      assert.equal(o.typ, 'desetinne');
      if (o.typ === 'desetinne') {
        assert.ok(o.hodnota.n > 0, `${p.id}: ${textD(o.hodnota)}`);
        assert.ok(bezNul(o.hodnota).d <= 6, `${p.id}: ${textD(o.hodnota)}`);
        if (o.mist !== undefined) assert.equal(o.hodnota.d, o.mist, p.id);
        else assert.deepEqual(bezNul(o.hodnota), o.hodnota, `${p.id}: odpověď má zbytečné nuly`);
      }
      const texty = `${p.slovni ?? ''} ${p.pokyn ?? ''} ${p.napoveda} ${p.reseni.map((r) => (r.nadpis ?? '') + r.reseni.kroky.map((k) => k.popis + (k.latex ?? '')).join()).join()}`;
      assert.doesNotMatch(texty, /undefined|NaN|null|Infinity/, p.id);
      typy.add(`${u}:${p.id}:${p.slovni ? 'slovni' : (p.pokyn ?? '')}`.replace(/:dn\d-\d+/, ''));
    }
  }
  assert.ok(typy.size >= 8, [...typy].join(', '));
});

test('generátor: všechny typy se objeví a vynucené typy pro kontrolní test fungují', () => {
  const typy: [Uroven, string][] = [
    [1, 'posun'],
    [1, 'nasobZpameti'],
    [1, 'nasobPrir'],
    [1, 'slovni'],
    [2, 'posun'],
    [2, 'nasobZpameti'],
    [2, 'nasobPrir'],
    [2, 'nasob'],
    [2, 'delPrir'],
    [2, 'delDes'],
    [3, 'zaokrouhli'],
    [3, 'dve'],
    [3, 'slovni'],
  ];
  for (const [u, typ] of typy) {
    const zadani = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed, { typ });
      assert.ok(postupSediSOdpovedi(p), `${typ} ${p.id}`);
      for (const cast of p.reseni) overPostup(cast.reseni, `${typ} ${p.id}`);
      zadani.add(p.zadaniTex + (p.slovni ?? ''));
    }
    assert.ok(zadani.size > 120, `${u} ${typ}: jen ${zadani.size} různých zadání`);
  }
  for (const { u, typ } of SADY.desetinnaNasobeni.test) assert.ok(generuj(u, 1, { typ }));
});

test('generátor: každý typ procvičuje, co slibuje', () => {
  let nulaCelych = 0;
  let mysleneNuly = 0;
  for (let seed = 1; seed <= 400; seed++) {
    // dělení přirozeným: dělitel je přirozené číslo, dělenec desetinné nebo přirozené
    const d = generuj(2, seed, { typ: 'delPrir' });
    const [a, b] = d.zadaniTex.split(' : ').map((x) => prectiDes(x.replace(/\{,\}/g, ',').replace(/\\,/g, ''))!);
    assert.equal(b.d, 0, d.id);
    if (hodnota(a) < hodnota(b)) nulaCelych++;
    if (d.reseni[0].reseni.kroky.some((k) => k.popis.includes('připisujeme nuly'))) mysleneNuly++;
    // dělení desetinným číslem: dělitel má desetinnou čárku
    const e = generuj(2, seed, { typ: 'delDes' });
    const [, f] = e.zadaniTex.split(' : ').map((x) => prectiDes(x.replace(/\{,\}/g, ',').replace(/\\,/g, ''))!);
    assert.ok(f.d > 0, e.id);
    // násobení dvou desetinných čísel
    const n = generuj(2, seed, { typ: 'nasob' });
    const cinitele = n.zadaniTex.split(' \\cdot ').map((x) => prectiDes(x.replace(/\{,\}/g, ','))!);
    assert.ok(cinitele.every((c) => c.d > 0), n.id);
    // zaokrouhlení: podíl nevychází, odpověď má zadaný počet míst
    const z = generuj(3, seed, { typ: 'zaokrouhli' });
    assert.ok(z.odpoved.typ === 'desetinne' && z.odpoved.mist !== undefined, z.id);
    assert.match(z.reseni[0].reseni.zaverTex!, /\\doteq/, z.id);
  }
  assert.ok(nulaCelych > 40, `0 celých: ${nulaCelych}`);
  assert.ok(mysleneNuly > 40, `myšlené nuly: ${mysleneNuly}`);
});

test('generátor: slovní úlohy mají čísla v textu shodná se zadáním', () => {
  for (const u of [1, 3] as Uroven[])
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed, { typ: 'slovni' });
      assert.ok(p.slovni, p.id);
      const vText = [...p.slovni!.matchAll(/\d[\d ]*(?:,\d+)?/g)].map((m) => hodnota(prectiDes(m[0].trim())!));
      const vZadani = p.zadaniTex
        .replace(/\\text\{[^}]*\}/g, '')
        .split(/\\cdot|:/)
        .map((x) => hodnota(prectiDes(x.replace(/\{,\}/g, ',').replace(/\\,/g, '').trim())!));
      // u spotřeby na 100 km je v textu místo dělitele délka úseku
      const kontrola = /na 100 km/.test(p.slovni!) ? [vZadani[0]] : vZadani;
      for (const v of kontrola) assert.ok(vText.some((x) => Math.abs(x - v) < 1e-9), `${p.id}: ${v} chybí v „${p.slovni}“`);
    }
});
