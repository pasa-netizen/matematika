import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, POCET_SLOVNICH, slovniUloha, TVRZENI, TYPY } from './generator-konstrukce.ts';
import { postupSediSOdpovedi, prostyText, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rozloz, STUPEN } from './uhly.ts';
import { zapisText } from './konstrukce.ts';
import { SADY } from './sady.ts';

const json = (x: unknown) => JSON.stringify(x, (_k, v) => (typeof v === 'bigint' ? String(v) : v));

function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'uhel') {
    const { d, m } = rozloz(o.s);
    return `${d}°${m ? ` ${m}'` : ''}`;
  }
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Vše, co se u příkladu žákovi ukáže jako text s $…$. */
const texty = (p: Priklad) => [p.pokyn ?? '', p.slovni ?? '', p.napoveda ?? '', ...p.reseni.flatMap(({ reseni: r }) => [...r.kroky.map((k) => k.popis), ...(r.uvod ?? []).map((x) => x.text), ...(r.dodatky ?? []).map((x) => x.text)])];
const latexy = (p: Priklad) => [...p.reseni.flatMap(({ reseni: r }) => [...r.kroky.map((k) => k.latex ?? ''), r.zaverTex ?? '']), ...(p.zapisKonstrukce ?? []).map((x) => x ?? '')];

function over(p: Priklad) {
  assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí (${p.reseni.at(-1)!.reseni.zaverTex})`);
  const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
  assert.equal(h.stav, 'spravne', `${p.id}: ${h.zprava}`);
  for (const t of texty(p)) {
    assert.ok(!/NaN|undefined|Infinity|null/.test(t), `${p.id}: ${t}`);
    assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $: ${t}`);
    for (const m of t.match(/\$[^$]+\$/g) ?? []) for (const k of zkontrolujTex(m.slice(1, -1))) assert.ok(k.plati, `${p.id}: neplatí ${m}`);
  }
  for (const t of latexy(p)) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${p.id}: neplatí ${t}`);
  assert.ok(!/NaN|Infinity/.test(json(p)), p.id);
  assert.ok(texSpravne(p).length > 0);
  const o = p.odpoved;
  if (o.typ === 'volba') {
    assert.ok(o.moznosti.length >= 3, `${p.id}: ${o.moznosti}`);
    assert.equal(new Set(o.moznosti).size, o.moznosti.length, `${p.id}: stejné možnosti`);
    for (const m of o.moznosti) {
      assert.ok(!/[\\{}$]/.test(m), `${p.id}: LaTeX v možnosti ${m}`);
      // značky, které KaTeX v \text{} neumí, se vypíšou jako obyčejný text
      if (/[∈∩∥⊥∢↦↔△₀-₉]/.test(m)) assert.equal(prostyText(`\\text{${m}}`, 99), m, p.id);
    }
  }
  if (o.typ === 'uhel') {
    assert.ok(o.s > 0 && o.s < 180 * STUPEN, p.id);
    for (const rd of o.rady ?? []) {
      const { d, m } = rozloz(rd.s);
      assert.equal(zkontrolujOdpoved(o, `${d}° ${m}'`).zprava, rd.zprava, p.id);
    }
  }
  if (o.typ === 'velicina') {
    const x = Number(o.hodnota);
    const tol = Number(o.tolerance);
    assert.ok(x > 0 && tol > 0, p.id);
    const f = (y: number) => zkontrolujOdpoved(o, String(Math.round(y * 100) / 100).replace('.', ',')).stav;
    assert.equal(f(x + tol), 'spravne', `${p.id}: horní mez`);
    assert.equal(f(x - tol), 'spravne', `${p.id}: dolní mez`);
    assert.equal(f(x + 1.5 * tol), 'spatne', `${p.id}: nad mezí`);
    assert.equal(f(x - 1.5 * tol), 'spatne', `${p.id}: pod mezí`);
    for (const rd of o.rady ?? []) assert.equal(zkontrolujOdpoved(o, rd.hodnota.replace('.', ',')).zprava, rd.zprava, p.id);
  }
}

test('postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[])
    for (let seed = 1; seed <= 1500; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      over(p);
    }
});

test('všechny typy se generují a jsou deterministické', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    const videne = new Set<string>();
    for (let seed = 1; seed <= 600; seed++) videne.add(generuj(u, seed).id.split('-')[1]);
    assert.deepEqual([...videne].sort(), [...TYPY[u]].sort(), `úroveň ${u}`);
    for (const t of TYPY[u]) assert.equal(json(generuj(u, 42, { typ: t })), json(generuj(u, 42, { typ: t })));
  }
});

test('zápis: chybí jeden krok, doplněný krok je v postupu a ostatní možnosti v něm nejsou', () => {
  for (const [u, typ] of [[2, 'zapis'], [3, 'zapisC']] as [Uroven, string][])
    for (let seed = 1; seed <= 500; seed++) {
      const p = generuj(u, seed, { typ });
      const z = p.zapisKonstrukce!;
      const i = z.indexOf(null);
      assert.equal(z.filter((x) => x === null).length, 1, p.id);
      const spravne = p.reseni[0].reseni.kroky.map((k) => zapisText(k.latex!));
      const o = p.odpoved;
      if (o.typ !== 'volba') throw new Error();
      assert.equal(o.moznosti.length, 4, p.id);
      assert.equal(o.moznosti[o.spravne], spravne[i], p.id);
      // u trojúhelníku KLM nesmí v možnostech zůstat vrcholy A, B, C
      if (/trojúhelník \$KLM/.test(p.pokyn!)) assert.ok(!/[ABC]/.test(o.moznosti.join()), `${p.id}: ${o.moznosti}`);
      o.moznosti.forEach((m, k) => k !== o.spravne && assert.ok(!spravne.includes(m), `${p.id}: ${m}`));
    }
});

test('hledání chyby: zápis se od správného liší právě v jednom kroku', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const p = generuj(3, seed, { typ: 'chyba' });
    const spravne = p.reseni[0].reseni.kroky.map((k) => k.latex);
    const jine = p.zapisKonstrukce!.map((x, i) => (x !== spravne[i] ? i + 1 : 0)).filter(Boolean);
    assert.equal(jine.length, 1, p.id);
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    assert.equal(o.moznosti[o.spravne], `krok ${jine[0]}`, p.id);
  }
});

test('počet řešení a sestrojitelnost: všechny odpovědi se střídají', () => {
  const n: Record<string, number> = {};
  for (let seed = 1; seed <= 600; seed++) {
    const p = generuj(3, seed, { typ: 'pocet' });
    if (p.odpoved.typ === 'volba') n[p.odpoved.moznosti[p.odpoved.spravne]] = (n[p.odpoved.moznosti[p.odpoved.spravne]] ?? 0) + 1;
    const q = generuj(2, seed, { typ: 'lze' });
    if (q.odpoved.typ === 'anoNe') n[String(q.odpoved.ano)] = (n[String(q.odpoved.ano)] ?? 0) + 1;
  }
  for (const k of ['žádné řešení', '1 řešení', '2 řešení', 'true', 'false']) assert.ok(n[k] > 100, `${k}: ${n[k]}`);
});

test('poloměr pro osu úsečky: rozhoduje polovina', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const p = generuj(1, seed, { typ: 'polomer' });
    const d = Number(/dlouhé \$(\d+(?:\{,\}5)?)/.exec(p.pokyn!)![1].replace('{,}', '.'));
    const o = p.odpoved;
    if (o.typ !== 'volba') throw new Error();
    const hodi = /si můžeš/.test(p.pokyn!);
    assert.equal(o.moznosti.length, 4, p.id);
    o.moznosti.forEach((m, i) => assert.equal(parseFloat(m.replace(',', '.')) > d / 2, (i === o.spravne) === hodi, `${p.id}: ${m} pro ${d}`));
  }
});

test('tvrzení a slovní úlohy', () => {
  assert.ok(TVRZENI.filter(([, a]) => a).length >= 5 && TVRZENI.filter(([, a]) => !a).length >= 5);
  for (let i = 0; i < POCET_SLOVNICH; i++) for (let seed = 1; seed <= 120; seed++) over(slovniUloha(i, seed));
});

test('sada a kontrolní test', () => {
  for (const t of SADY.konstrukce.test) assert.ok(TYPY[t.u as Uroven].includes(t.typ), t.typ);
});
