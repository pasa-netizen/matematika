import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, TYPY } from './generator-pravdepodobnost.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { overPostup } from './generator-prumer.test.ts';
import { SADY } from './sady.ts';
import { textD } from './desetinna.ts';
import { naDes } from './pravdepodobnost.ts';

const typ = (p: Priklad) => p.id.split('-')[2];
const cisla = (t: string) => (t.match(/\d+(,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
const hodnota = (p: Priklad) => (p.odpoved.typ === 'pst' ? p.odpoved.hodnota.c / p.odpoved.hodnota.j : p.odpoved.typ === 'cislo' ? p.odpoved.hodnota : NaN);
const blizko = (a: number, b: number, id: string) => assert.ok(Math.abs(a - b) < 1e-9, `${id}: ${a} ≠ ${b}`);

function napis(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'pst') return `${o.hodnota.c}/${o.hodnota.j}`.replace(/^(\d+)\/1$/, '$1');
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

function zkontrolujPriklad(p: Priklad) {
  assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
  overPostup(p);
  const h = zkontrolujOdpoved(p.odpoved, napis(p));
  assert.equal(h.stav, 'spravne', `${p.id}: ${napis(p)} → ${h.zprava}`);
  const o = p.odpoved;
  if (o.typ === 'pst') {
    assert.ok(o.hodnota.c >= 0 && o.hodnota.c <= o.hodnota.j, p.id);
    // přesná desetinná hodnota a procenta platí taky, špatná hodnota ne
    const d = naDes(o.hodnota);
    if (d) {
      assert.equal(zkontrolujOdpoved(o, textD(d)).stav, 'spravne', `${p.id}: ${textD(d)}`);
      const pr = naDes({ c: o.hodnota.c * 100, j: o.hodnota.j }, 2);
      if (pr) assert.equal(zkontrolujOdpoved(o, `${textD(pr)} %`).stav, 'spravne', `${p.id}: ${textD(pr)} %`);
    }
    assert.equal(zkontrolujOdpoved(o, `${o.hodnota.c + 1}/${o.hodnota.j + 1}`).stav === 'spravne', o.hodnota.c === o.hodnota.j, p.id);
  }
  if (o.typ === 'volba') assert.equal(new Set(o.moznosti).size, o.moznosti.length, `${p.id}: stejné možnosti`);
  const text = (p.slovni ?? '') + JSON.stringify(p.diagram ?? {}) + p.napoveda + JSON.stringify(p.reseni);
  assert.ok(!/NaN|undefined|Infinity|−0\b|\[object/.test(text), `${p.id}: ${text.slice(0, 300)}`);
  assert.ok(texSpravne(p).length > 0);
  for (const t of [p.slovni ?? '', p.napoveda, ...p.reseni.flatMap((c) => c.reseni.kroky.map((k) => k.popis))]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v ${t}`);
  assert.ok(!/\s{2}|\s[.,?]/.test(p.slovni ?? ''), `${p.id}: mezery v zadání „${p.slovni}“`);
  // skloňování po číslovkách: „je 3 …“, „jsou 5 …“, „4 kuliček“ ani „5 kuličky“ ne
  assert.ok(!/\bje [234] |\bjsou ([5-9]|\d\d) |\b[234] (kuliček|polí|losů)|\b([5-9]|\d\d) (kuličky|pole)\b/.test(p.slovni ?? ''), `${p.id}: tvar „${p.slovni}“`);
}

test('postupy platí, odpověď sedí s postupem i s kontrolou', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      zkontrolujPriklad(p);
    }
  }
});

/** Všechny výsledky hodu dvěma kostkami. */
const DVE = Array.from({ length: 36 }, (_, i) => [Math.floor(i / 6) + 1, (i % 6) + 1]);

test('nezávislý přepočet odpovědí z čísel v zadání', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed);
      const t = typ(p);
      const s = p.slovni!;
      if (t === 'kostka') {
        // výčet příznivých čísel v prvním kroku postupu
        const m = (p.reseni[0].reseni.kroky[1].popis.match(/čísl[oa] ([\d, a]+)\./)?.[1] ?? '').match(/\d/g)!.length;
        blizko(hodnota(p), m / 6, p.id);
      }
      if (t === 'zaklad' && /^V sáčku/.test(s)) {
        const c = cisla(s.split('.')[0]);
        const n = c.reduce((a, b) => a + b, 0);
        const barvy = s.split('.')[0].match(/\d+ (\S+)/g)!.map((x) => x.split(' ')[1].slice(0, 3));
        const hledane = s.split('vytáhneš ').at(-1)!.replace('?', '').split(' nebo ').map((x) => x.slice(0, 3));
        const m = c.filter((_, i) => hledane.includes(barvy[i])).reduce((a, b) => a + b, 0);
        blizko(hodnota(p), m / n, p.id);
      }
      if (t === 'zaklad' && /^Ve třídě/.test(s)) {
        const [d, c] = cisla(s);
        blizko(hodnota(p), (/bude dívka/.test(s) ? d : c) / (d + c), p.id);
      }
      if (t === 'zaklad' && /^V tombole/.test(s)) {
        const [n, k] = cisla(s);
        blizko(hodnota(p), k / n, p.id);
      }
      if (t === 'opacny') {
        const c = cisla(s.split('Jaká')[0]);
        const p0 = /\$/.test(s) ? c[0] / c[1] : c.at(-1)!;
        blizko(hodnota(p), 1 - p0, p.id);
      }
      if (t === 'relativni') {
        const [n, k] = cisla(s);
        blizko(hodnota(p), k / n, p.id);
      }
      if (t === 'ocekavany' && /kostkou/.test(s)) assert.equal(hodnota(p), cisla(s)[0] / 6, p.id);
      if (t === 'dveKostky') {
        const j = s.split('že ')[1].replace('?', '');
        const m = DVE.filter(([a, b]) => {
          const k = cisla(j)[0];
          if (/^součet je \d/.test(j)) return a + b === k;
          if (/aspoň \d/.test(j)) return a + b >= k;
          if (/nejvýš/.test(j)) return a + b <= k;
          if (/stejné číslo/.test(j)) return a === b;
          if (/různá/.test(j)) return a !== b;
          if (/sudé/.test(j)) return a % 2 === 0 && b % 2 === 0;
          if (/liší o/.test(j)) return Math.abs(a - b) === k;
          const n = ['jednička', 'dvojka', 'trojka', 'čtyřka', 'pětka', 'šestka'].findIndex((x) => j.endsWith(x)) + 1;
          assert.ok(n > 0, j);
          return a === n || b === n;
        }).length;
        blizko(hodnota(p), m / 36, p.id);
      }
      if (t === 'mince') {
        const n = /dvakrát mincí/.test(s) ? 2 : 3;
        const k = ['ani jeden', 'jednou', 'dvakrát', 'třikrát'].findIndex((x) => s.split('že ')[1].includes(x));
        let m = 0;
        for (let i = 0; i < 2 ** n; i++) {
          const lic = i.toString(2).split('').filter((x) => x === '1').length;
          if (/aspoň/.test(s) ? lic >= k : lic === k) m++;
        }
        blizko(hodnota(p), m / 2 ** n, p.id);
      }
      if (t === 'sVracenim' || t === 'bezVraceni' || t === 'aspon') {
        // simulace všech dvojic kuliček (rozlišené kuličky)
        const c = cisla(s.split('.')[0]);
        const nazvy = s.split('.')[0].match(/\d+ (\S+)/g)!.map((x) => x.split(' ')[1].slice(0, 3));
        const kul = c.flatMap((x, i) => Array<string>(x).fill(nazvy[i]));
        const q = s.split('že ').at(-1)!;
        let pr = 0;
        let vse = 0;
        for (let i = 0; i < kul.length; i++) {
          for (let k = 0; k < kul.length; k++) {
            if (t !== 'sVracenim' && i === k) continue;
            vse++;
            const a = kul[i];
            const b = kul[k];
            let ok: boolean;
            if (/aspoň jedna/.test(q)) ok = [a, b].includes(q.split('bude ')[1].slice(0, 3));
            else if (/stejnou/.test(q)) ok = a === b;
            else if (/jinou/.test(q)) ok = a !== b;
            else if (/obě/.test(q)) ok = a === b && a === q.split('budou ')[1].slice(0, 3);
            else ok = a === q.split('bude ')[1].slice(0, 3) && b === q.split('druhá ')[1].slice(0, 3);
            if (ok) pr++;
          }
        }
        blizko(hodnota(p), pr / vse, p.id);
      }
      if (t === 'kontingencni' || t === 'kontPodminka') {
        const d = p.diagram!;
        assert.equal(d.druh, 'tabulka');
        if (d.druh !== 'tabulka') continue;
        const h = d.radky.map((r) => r.slice(1).map(Number));
        const N = h.flat().reduce((a, b) => a + b, 0);
        assert.ok(h.flat().every((x) => x > 0) && N > 0, p.id);
        assert.ok(hodnota(p) > 0 && hodnota(p) <= 1, p.id);
      }
    }
  }
});

test('každý typ se dá vygenerovat, test je složený z existujících typů, generátor je deterministický', () => {
  for (const u of [1, 2, 3] as Uroven[]) for (const [t] of TYPY[u]) for (let s = 1; s <= 40; s++) assert.equal(typ(generuj(u, s, { typ: t })), t);
  for (const t of SADY.pravdepodobnost.test) assert.ok(TYPY[t.u].some(([n]) => n === t.typ), t.typ);
  assert.deepEqual(generuj(3, 7), generuj(3, 7));
  // u otázek s volbou se objeví všechny odpovědi
  for (const [u, t, n] of [[1, 'jev', 3], [1, 'slovo', 5], [2, 'porovnani', 3]] as const) {
    const vse = new Set<number>();
    for (let s = 1; s <= 300; s++) {
      const p = generuj(u, s, { typ: t });
      if (p.odpoved.typ === 'volba') vse.add(p.odpoved.spravne);
    }
    assert.equal(vse.size, n, t);
  }
});
