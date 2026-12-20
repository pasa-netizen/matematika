import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ChybaK,
  asponPostup,
  cislaPodminek,
  cislaPostup,
  kombinaceSkupin,
  oblastiVenn,
  pocetVyberu,
  podminkyPostup,
  resKomb,
  sacekPostup,
  soucinPostup,
  textVysledku,
  vennPostup,
  vyberPostup,
  vybery,
  vypisCisel,
  vysledkySacku,
  zkontrolujVypis,
  type PodminkaCisla,
  type ReseniK,
} from './kombinatorika.ts';
import { zkontrolujTex } from './overeni-tex.ts';

const t = (v: string[][]) => v.map((x) => x.join(''));

/** Každý výpočet v postupu musí platit. */
function overPostup(r: ReseniK) {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex];
  let n = 0;
  for (const s of texty)
    for (const k of zkontrolujTex(s)) {
      assert.ok(k.plati, `neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${s})`);
      n++;
    }
  for (const k of r.kroky) assert.equal((k.popis.match(/\$/g) ?? []).length % 2, 0, k.popis);
  assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(r)));
  return n;
}

test('Wikipedie: variace, permutace, kombinace ze tří prvků a, b, c', () => {
  const abc = ['a', 'b', 'c'];
  assert.deepEqual(t(vybery(abc, 2, { vraceni: false, poradi: true })), ['ab', 'ac', 'ba', 'bc', 'ca', 'cb']);
  assert.deepEqual(t(vybery(abc, 2, { vraceni: true, poradi: true })), ['aa', 'ab', 'ac', 'ba', 'bb', 'bc', 'ca', 'cb', 'cc']);
  assert.deepEqual(t(vybery(abc, 2, { vraceni: false, poradi: false })), ['ab', 'ac', 'bc']);
  assert.deepEqual(t(vybery(abc, 3, { vraceni: false, poradi: true })), ['abc', 'acb', 'bac', 'bca', 'cab', 'cba']);
  assert.deepEqual(t(vybery(['a', 'b'], 2, { vraceni: true, poradi: false })), ['aa', 'ab', 'bb']);
});

test('Wikipedie a Math is Fun: počty podle vzorce', () => {
  // trojciferná čísla z číslic 1, 2, 3, 4
  assert.equal(cislaPostup([1, 2, 3, 4], 3, false).pocet, 24);
  assert.equal(cislaPostup([1, 2, 3, 4], 3, true).pocet, 64);
  // 1. až 3. místo z 20 závodníků
  assert.equal(pocetVyberu(20, 3, { vraceni: false, poradi: true }), 6840);
  // šestimístný kód, zámek se třemi číslicemi
  assert.equal(pocetVyberu(10, 6, { vraceni: true, poradi: true }), 1_000_000);
  assert.equal(pocetVyberu(10, 3, { vraceni: true, poradi: true }), 1000);
  // 16 koulí, tři po sobě; 1. a 2. místo z 10
  assert.equal(pocetVyberu(16, 3, { vraceni: false, poradi: true }), 3360);
  assert.equal(pocetVyberu(10, 2, { vraceni: false, poradi: true }), 90);
  // Sportka 6 ze 49, zmrzlina 5 porcí z 10 druhů (Wikipedie), 3 kopečky z 5 příchutí (Math is Fun)
  assert.equal(pocetVyberu(49, 6, { vraceni: false, poradi: false }), 13_983_816);
  assert.equal(pocetVyberu(10, 5, { vraceni: true, poradi: false }), 2002);
  assert.equal(pocetVyberu(5, 3, { vraceni: true, poradi: false }), 35);
  assert.equal(pocetVyberu(16, 3, { vraceni: false, poradi: false }), 560);
});

test('Third Space Learning a Morris: pravidlo součinu', () => {
  const r = soucinPostup([
    { nazev: 'tričko', moznosti: ['1', '2', '3', '4'] },
    { nazev: 'tepláky', moznosti: ['a', 'b', 'c', 'd', 'e'] },
    { nazev: 'mikina', moznosti: ['X', 'Y', 'Z'] },
  ]);
  assert.equal(r.pocet, 60);
  assert.equal(r.zaverTex, '4 \\cdot 5 \\cdot 3 = 60');
  overPostup(r);
  assert.equal(soucinPostup([{ nazev: 'káva', moznosti: ['a', 'b', 'c', 'd'] }, { nazev: 'velikost', moznosti: ['S', 'M', 'L'] }]).pocet, 12);
  // předseda a zástupce z 24; liga 15 týmů každý s každým
  const zaci = Array.from({ length: 24 }, (_, i) => `z${i}`);
  assert.equal(vyberPostup(zaci, 2, { vraceni: false, poradi: true }).pocet, 552);
  const tymy = Array.from({ length: 15 }, (_, i) => `t${i}`);
  const liga = vyberPostup(tymy, 2, { vraceni: false, poradi: false });
  assert.equal(liga.pocet, 105);
  assert.equal(liga.zaverTex, '\\frac{15 \\cdot 14}{2} = 105');
  overPostup(liga);
});

test('RVP: ilustrativní úlohy k MAT-MAT-004-ZV9-014', () => {
  // turnaj 4 družstev, každé s každým
  const turnaj = vyberPostup(['A', 'B', 'C', 'D'], 2, { vraceni: false, poradi: false });
  assert.equal(turnaj.pocet, 6);
  assert.deepEqual(t(turnaj.vysledky), ['AB', 'AC', 'AD', 'BC', 'BD', 'CD']);
  // 5 kuliček s vrácením
  assert.equal(vyberPostup(['1', '2', '3', '4', '5'], 2, { vraceni: true, poradi: true }).pocet, 25);
  // 4 karty bez vrácení
  const karty = vyberPostup(['Ž', 'M', 'Č', 'Z'], 2, { vraceni: false, poradi: true });
  assert.equal(karty.pocet, 12);
  overPostup(karty);
  // mince 1, 2 a 5 Kč
  const mince = soucinPostup([
    { nazev: '1 Kč', moznosti: ['L', 'R'] },
    { nazev: '2 Kč', moznosti: ['L', 'R'] },
    { nazev: '5 Kč', moznosti: ['L', 'R'] },
  ]);
  assert.equal(mince.pocet, 8);
  assert.deepEqual(t(mince.vysledky), ['LLL', 'LLR', 'LRL', 'LRR', 'RLL', 'RLR', 'RRL', 'RRR']);
  // 3 bílé, 4 červené, 1 černá: dvojice barev
  const sacek = sacekPostup(
    [
      ['bílá', 3],
      ['červená', 4],
      ['černá', 1],
    ],
    { vraceni: false, poradi: false },
  );
  assert.deepEqual(sacek.vysledky.map(textVysledku), ['bílá–bílá', 'bílá–červená', 'bílá–černá', 'červená–červená', 'červená–černá']);
  // na pořadí záleží: 8 výsledků (bez černá–černá)
  assert.equal(vysledkySacku([['B', 3], ['Č', 4], ['K', 1]], 2, { vraceni: false, poradi: true }).length, 8);
  // florbal a tenis: 20 žáků, 15 florbal nebo tenis, 8 tenis, 2 obojí
  const v = { mnoziny: ['florbal', 'tenis'] as [string, string], celkem: 20, aNeboB: 15, b: 8, ab: 2 };
  const o = oblastiVenn(v);
  assert.equal(o.jenA, 7);
  assert.equal(o.ani, 5);
  assert.equal(o.neB, 12);
  assert.equal(o.jenJedna, 13);
  for (const q of ['jenA', 'jenB', 'ani', 'neA', 'neB', 'jenJedna', 'A'] as const) overPostup(vennPostup(v, q));
});

test('výpis souhlasí se vzorcem ve všech čtyřech případech', () => {
  for (let n = 1; n <= 7; n++)
    for (let k = 1; k <= 3; k++)
      for (const vraceni of [true, false])
        for (const poradi of [true, false]) {
          const v = { vraceni, poradi };
          const vys = vybery(Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i)), k, v);
          assert.equal(vys.length, pocetVyberu(n, k, v), `${n} ${k} ${vraceni} ${poradi}`);
          assert.equal(new Set(t(vys)).size, vys.length);
          if (!vraceni && k > n) continue;
          const r = vyberPostup(Array.from({ length: n }, (_, i) => String.fromCharCode(65 + i)), k, v, { tabulka: k === 2 });
          assert.equal(r.pocet, vys.length);
          overPostup(r);
        }
});

test('pravidlo součinu = úplný výpis', () => {
  assert.equal(kombinaceSkupin([[1, 2, 3], [4, 5], [6, 7, 8, 9]]).length, 24);
  assert.deepEqual(kombinaceSkupin([['a', 'b'], ['x', 'y']]), [['a', 'x'], ['a', 'y'], ['b', 'x'], ['b', 'y']]);
});

test('čísla z číslic: postup souhlasí s výpisem pro všechny sady číslic', () => {
  const cifry = [0, 1, 2, 3, 4, 5, 6, 7];
  let n = 0;
  for (let m = 1; m < 1 << cifry.length; m++) {
    const D = cifry.filter((_, i) => m & (1 << i));
    if (D.length > 6) continue;
    for (let delka = 2; delka <= 4; delka++)
      for (const opak of [true, false])
        for (const p of [undefined, 'sude', 'liche', 'delitelne5'] as (PodminkaCisla | undefined)[]) {
          let r;
          try {
            r = cislaPostup(D, delka, opak, p);
          } catch (e) {
            assert.ok(e instanceof ChybaK, `${D} ${delka} ${opak} ${p}: ${e}`);
            assert.ok(!opak ? delka > D.length || vypisCisel(D, delka, opak, p).length === 0 : vypisCisel(D, delka, opak, p).length === 0, `${D} ${delka} ${opak} ${p}`);
            continue;
          }
          assert.equal(r.pocet, vypisCisel(D, delka, opak, p).length);
          overPostup(r);
          n++;
        }
  }
  assert.ok(n > 1000);
  // ručně: sudá dvojciferná z 0, 1, 2, 3 bez opakování: 10, 12, 20, 30, 32
  assert.deepEqual(vypisCisel([0, 1, 2, 3], 2, false, 'sude'), [10, 12, 20, 30, 32]);
  assert.equal(cislaPostup([0, 1, 2, 3], 2, false, 'sude').zaverTex, '3 + 2 = 5');
  assert.equal(cislaPostup([1, 2, 3, 4], 3, false, 'sude').zaverTex, '2 \\cdot 3 \\cdot 2 = 12');
});

test('negace: aspoň jedna šestka na dvou kostkách', () => {
  const r = asponPostup(6, 2, { co1: 'šestka', co2: 'šestky' }, 'výsledky');
  assert.equal(r.pocet, 11);
  assert.equal(r.zaverTex, '36 - 25 = 11');
  overPostup(r);
  // úplný výpis
  assert.equal(vybery([1, 2, 3, 4, 5, 6], 2, { vraceni: true, poradi: true }).filter((v) => v.includes(6)).length, 11);
});

test('čísla podle víc podmínek', () => {
  const r = podminkyPostup(1, 50, [{ druh: 'nasobek', d: 4 }, { druh: 'neniNasobek', d: 3 }]);
  assert.deepEqual(r.cisla, [4, 8, 16, 20, 28, 32, 40, 44]);
  assert.ok(r.zaverTex.endsWith(' 4, 8, 16, 20, 28, 32, 40, 44'));
  assert.deepEqual(cislaPodminek(10, 99, [{ druh: 'cifSoucet', s: 5 }]), [14, 23, 32, 41, 50]);
  assert.deepEqual(cislaPodminek(10, 99, [{ druh: 'cifSoucet', s: 5 }, { druh: 'sude' }]), [14, 32, 50]);
  overPostup(r);
});

test('kontrola výpisu', () => {
  const spr = ['AB', 'AC', 'BC'];
  assert.equal(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'AB, AC, BC').stav, 'spravne');
  assert.equal(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'ba; ca; cb').stav, 'spravne');
  assert.equal(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'A-B, A-C, B-C').stav, 'spravne');
  assert.match(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'AB, BA, AC, BC').zprava, /tentýž/);
  assert.match(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'AB, AC').zprava, /Chybí ještě 1 výsledek/);
  assert.match(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'AB, AC, BC, AA').zprava, /dvakrát/);
  assert.equal(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'AB, AX').stav, 'neplatne');
  assert.equal(zkontrolujVypis(spr, ['A', 'B', 'C'], false, 'ABC').stav, 'neplatne');
  // na pořadí záleží
  const usp = t(vybery(['Ž', 'M', 'Z'], 2, { vraceni: false, poradi: true }));
  assert.equal(zkontrolujVypis(usp, ['Ž', 'M', 'Z'], true, usp.join(', ')).stav, 'spravne');
  assert.match(zkontrolujVypis(usp, ['Ž', 'M', 'Z'], true, 'ŽM, ŽZ, MŽ, MZ, ZŽ').zprava, /Chybí/);
  assert.match(zkontrolujVypis(usp, ['Ž', 'M', 'Z'], true, 'ŽM, ŽM').zprava, /dvakrát/);
  // bez diakritiky, když je to jednoznačné (Č → C)
  assert.equal(zkontrolujVypis(['ČB', 'BČ'], ['Č', 'B'], true, 'CB, BC').stav, 'spravne');
});

test('řešené příklady pro výklad', () => {
  const z = [
    resKomb({ typ: 'soucin', skupiny: [{ nazev: 'pečivo', moznosti: ['rohlík', 'chléb', 'bageta'] }, { nazev: 'pití', moznosti: ['čaj', 'džus'] }] }),
    resKomb({ typ: 'vyber', prvky: ['1', '2', '3'], k: 2, vraceni: true, poradi: true, tabulka: true }),
    resKomb({ typ: 'cisla', cifry: [0, 1, 2, 3], delka: 3, opakovani: false, podminka: 'sude' }),
    resKomb({ typ: 'aspon', n: 6, k: 2, co1: 'šestka', co2: 'šestky' }),
    resKomb({ typ: 'podminky', od: 10, do: 99, podminky: [{ druh: 'cifSoucet', s: 7 }, { druh: 'liche' }] }),
  ];
  for (const x of z) overPostup(x.r);
  assert.equal(cislaPostup([0, 1, 2, 3], 3, false, 'sude').pocet, 10);
});

test('odpovědi slovních úloh na stránce tématu sedí s knihovnou', () => {
  const pis = (z: Parameters<typeof resKomb>[0]) => Number(resKomb(z).r.zaverTex.match(/= (\d[\d\\,]*)$/)![1].replace(/\\,/g, ''));
  assert.equal(pis({ typ: 'vyber', prvky: 'ABCDEFGH'.split(''), k: 2, vraceni: false, poradi: false, strom: false }), 28);
  assert.equal(pis({ typ: 'vyber', prvky: Array.from({ length: 24 }, (_, i) => String(i + 1)), k: 2, vraceni: false, poradi: true, strom: false }), 552);
  assert.equal(pis({ typ: 'cisla', cifry: [0, 2, 5, 7], delka: 3, opakovani: false, podminka: 'liche' }), 8);
  assert.equal(pis({ typ: 'aspon', n: 10, k: 4, co1: 'nula', co2: 'nuly' }), 3439);
  assert.equal(pis({ typ: 'soucin', skupiny: [{ nazev: 'kolo', moznosti: ['1', '2', '3'] }, { nazev: 'mince', moznosti: ['L', 'R'] }] }), 6);
  assert.equal(pis({ typ: 'cisla', cifry: [0, 1, 2, 3], delka: 3, opakovani: false }), 18);
  assert.equal(pis({ typ: 'venn', venn: { mnoziny: ['florbal', 'tenis'], celkem: 20, aNeboB: 15, b: 8, ab: 2 }, otazka: 'neB' }), 12);
});
