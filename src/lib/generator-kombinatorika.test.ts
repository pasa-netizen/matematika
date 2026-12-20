import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, TYPY } from './generator-kombinatorika.ts';
import { cislaPodminek, pocetVyberu, vybery, vypisCisel } from './kombinatorika.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { overPostup } from './generator-prumer.test.ts';
import { SADY } from './sady.ts';

const typ = (p: Priklad) => p.id.split('-')[2];

function napis(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'seznam') return o.hodnoty.join(', ');
  if (o.typ === 'vypis') return o.vysledky.join(', ');
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

function zkontroluj(p: Priklad) {
  assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
  overPostup(p);
  const h = zkontrolujOdpoved(p.odpoved, napis(p));
  assert.equal(h.stav, 'spravne', `${p.id}: ${napis(p)} → ${h.zprava}`);
  const o = p.odpoved;
  if (o.typ === 'cislo') assert.equal(zkontrolujOdpoved(o, String(o.hodnota + 1)).stav, 'spatne', p.id);
  if (o.typ === 'volba') {
    assert.ok(o.spravne >= 0 && o.spravne < o.moznosti.length, p.id);
    assert.equal(new Set(o.moznosti).size, o.moznosti.length, `${p.id}: stejné možnosti`);
  }
  if (o.typ === 'vypis') {
    // jeden výsledek chybí
    assert.equal(zkontrolujOdpoved(o, o.vysledky.slice(1).join(', ')).stav, 'spatne', p.id);
    // symboly jsou jednoznakové a navzájem různé
    assert.ok(o.symboly.every((s) => [...s].length === 1), p.id);
    assert.equal(new Set(o.symboly).size, o.symboly.length, p.id);
    // každý symbol je vysvětlený v zadání
    for (const s of o.symboly) assert.ok(p.slovni!.includes(s), `${p.id}: symbol ${s} v zadání chybí`);
  }
  const text = (p.slovni ?? '') + JSON.stringify(p.diagram ?? {}) + p.napoveda + JSON.stringify(p.reseni);
  assert.ok(!/NaN|undefined|Infinity|−0\b/.test(text), `${p.id}: ${text.slice(0, 300)}`);
  assert.ok(texSpravne(p).length > 0);
  for (const t of [p.slovni ?? '', p.napoveda, ...p.reseni.flatMap((c) => c.reseni.kroky.map((k) => k.popis))]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v ${t}`);
  assert.ok(!/\s{2}|\s[.,?]/.test(p.slovni ?? ''), `${p.id}: mezery v zadání „${p.slovni}“`);
}

test('postupy platí, odpověď sedí s postupem i s kontrolou', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 600; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      zkontroluj(p);
    }
  }
});

test('každý typ se generuje a je deterministický', () => {
  for (const u of [1, 2, 3] as Uroven[])
    for (const [t] of TYPY[u]) {
      for (let seed = 1; seed <= 60; seed++) {
        const a = generuj(u, seed, { typ: t });
        assert.deepEqual(a, generuj(u, seed, { typ: t }));
        zkontroluj(a);
      }
    }
});

/** Čísla ze zadání. */
const cisla = (s: string) => s.match(/\d+/g)!.map(Number);

test('nezávislý přepočet odpovědí ze zadání', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed);
      const t = typ(p);
      const s = p.slovni!;
      const o = p.odpoved;
      if (t === 'podminky' && o.typ === 'seznam') {
        const m = s.match(/od 1 do (\d+), která jsou dělitelná (\d+), ale nejsou dělitelná (\d+)/);
        if (m) assert.deepEqual(o.hodnoty, cislaPodminek(1, +m[1], [{ druh: 'nasobek', d: +m[2] }, { druh: 'neniNasobek', d: +m[3] }]), p.id);
        else {
          const cs = +s.match(/ciferný součet (\d+)/)![1];
          const sp = Array.from({ length: 90 }, (_, i) => i + 10).filter((x) => Math.floor(x / 10) + (x % 10) === cs && (/sudá/.test(s) ? x % 2 === 0 : /lichá/.test(s) ? x % 2 === 1 : Math.floor(x / 10) !== x % 10));
          assert.deepEqual(o.hodnoty, sp, p.id);
        }
      }
      if (t === 'soucinDva' || t === 'soucinTri') {
        if (/mincí 1 Kč/.test(s)) assert.equal(napis(p), '8');
        else {
          const c = cisla(s.split('Kolik')[0]);
          assert.equal(Number(napis(p)), c.reduce((a, b) => a * b, 1), p.id);
        }
      }
      if (t === 'venn' && o.typ === 'cislo') {
        const [c, x, b, ab] = cisla(s);
        const q = s.split('. ').at(-1)!;
        const exp = /jen \S+ z těchto|jen jeden/.test(q) ? x - ab : /ani/.test(q) ? c - x : /jen/.test(q) ? x - b : c - b;
        assert.equal(o.hodnota, exp, `${p.id}: ${s}`);
      }
      if (t === 'turnaj' && o.typ === 'cislo') {
        const n = cisla(s)[0];
        assert.equal(o.hodnota, /dvakrát/.test(s) ? n * (n - 1) : (n * (n - 1)) / 2, p.id);
      }
      if (t === 'kod' && o.typ === 'cislo') {
        if (/Zámek/.test(s)) assert.equal(o.hodnota, 10 ** cisla(s)[0], p.id);
        else if (/kostkou/.test(s)) assert.equal(o.hodnota, 6 ** (/dvakrát/.test(s) ? 2 : 3), p.id);
        else assert.equal(o.hodnota, (s.match(/\b[A-E]\b/g)!.length) ** (/dvoupísmenné/.test(s) ? 2 : 3), p.id);
      }
      if (t === 'poradi' && o.typ === 'cislo') {
        const n = cisla(s)[0];
        if (/řady/.test(s)) assert.equal(o.hodnota, pocetVyberu(n, n, { vraceni: false, poradi: true }), p.id);
        else assert.equal(o.hodnota, pocetVyberu(n, /stupně/.test(s) ? 3 : 2, { vraceni: false, poradi: true }), p.id);
      }
      if (t === 'cislaZCifer' && o.typ === 'cislo') {
        const delka = /dvojciferných/.test(s) ? 2 : /trojciferných/.test(s) ? 3 : 4;
        const cif = cisla(s.split('číslic')[1]);
        const pod = /sudých/.test(s) ? 'sude' : /lichých/.test(s) ? 'liche' : /pěti dělitelných/.test(s) ? 'delitelne5' : undefined;
        assert.equal(o.hodnota, vypisCisel(cif, delka, /smějí opakovat/.test(s), pod).length, p.id);
      }
      if (t === 'aspon' && o.typ === 'cislo') {
        const k = /dvakrát/.test(s) || /2 (číslice|písmena)/.test(s) ? 2 : 3;
        const n = /kostkou/.test(s) ? 6 : /0 až 9/.test(s) ? 10 : s.match(/\b[A-E]\b/g)!.length - 1;
        const prvky = Array.from({ length: n }, (_, i) => i);
        assert.equal(o.hodnota, vybery(prvky, k, { vraceni: true, poradi: true }).filter((v) => v.includes(0)).length, p.id);
      }
      if ((t === 'vypisSVracenim' || t === 'vypisBezVraceni' || t === 'vypisDvojice') && o.typ === 'vypis') {
        const v = { vraceni: t === 'vypisSVracenim', poradi: t !== 'vypisDvojice' };
        assert.equal(o.vysledky.length, pocetVyberu(o.symboly.length, 2, v), p.id);
      }
      if (t === 'sacek' && o.typ === 'vypis') {
        // barva, která je jen jedna, nesmí být ve výsledku dvakrát
        const jedna = [...s.matchAll(/1 \S+ \((\S)\)/g)].map((m) => m[1]);
        for (const z of jedna) assert.ok(!o.vysledky.includes(z + z), p.id);
        const vic = [...s.matchAll(/[2-4] \S+ \((\S)\)/g)].map((m) => m[1]);
        for (const z of vic) assert.ok(o.vysledky.includes(z + z), p.id);
      }
    }
  }
});

test('sada kombinatorika: test a popisy úrovní', () => {
  const S = SADY.kombinatorika;
  for (const x of S.test) {
    assert.ok(TYPY[x.u].some(([n]) => n === x.typ), `${x.typ}`);
    zkontroluj(S.generuj(x.u, 1, { typ: x.typ }));
  }
  assert.equal(S.test.length, 8);
});
