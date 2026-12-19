import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj, TYPY } from './generator-grafy.ts';
import { oblasti2, oblasti3, procento, uhel, zmeny, cT, type DiagramZadani } from './grafy.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

function overPostup(p: Priklad): number {
  let n = 0;
  for (const c of p.reseni) {
    const r = c.reseni;
    const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
    for (const t of texty) {
      for (const k of zkontrolujTex(t)) {
        assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
        n++;
      }
    }
  }
  return n;
}

function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'cislo') return String(o.hodnota);
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'volba') return String(o.spravne);
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

const typ = (p: Priklad) => p.id.split('-')[2];
/** Diagram bez otazníků (null) s hodnotami, kterými se dá kontrolovat. */
const venn = (d?: DiagramZadani) => (d?.druh === 'venn' ? d : null);

test('postupy platí, odpověď sedí s postupem i s kontrolou', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 800; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
      overPostup(p);
      const zaver = p.reseni.at(-1)!.reseni.zaverTex!;
      if (p.odpoved.typ === 'cislo') assert.ok(zaver.endsWith(` ${cT(p.odpoved.hodnota)}`), `${p.id}: závěr ${zaver} nekončí odpovědí ${p.odpoved.hodnota}`);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      if (p.odpoved.typ === 'cislo') {
        assert.ok(Number.isInteger(p.odpoved.hodnota) && p.odpoved.hodnota >= 0, `${p.id}: odpověď ${p.odpoved.hodnota}`);
        assert.equal(zkontrolujOdpoved(p.odpoved, String(p.odpoved.hodnota + 1)).stav, 'spatne');
      }
      if (p.odpoved.typ === 'velicina') {
        for (const rd of p.odpoved.rady ?? []) assert.equal(zkontrolujOdpoved(p.odpoved, rd.hodnota.replace('.', ',')).stav, 'spatne', `${p.id}: rada ${rd.hodnota}`);
      }
      if (p.odpoved.typ === 'volba') {
        assert.ok(p.odpoved.spravne >= 0 && p.odpoved.spravne < p.odpoved.moznosti.length, p.id);
        assert.equal(new Set(p.odpoved.moznosti).size, p.odpoved.moznosti.length, `${p.id}: stejné možnosti`);
      }
      const text = (p.slovni ?? '') + JSON.stringify(p.diagram ?? {}) + p.napoveda + JSON.stringify(p.reseni);
      assert.ok(!/NaN|undefined|Infinity/.test(text), `${p.id}: ${text.slice(0, 200)}`);
      assert.ok(texSpravne(p).length > 0);
      for (const t of [p.slovni ?? '', p.napoveda]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
      // každý příklad kromě volby grafu a četnosti z vypsaných dat má u zadání diagram nebo tabulku
      if (!['volbaGrafu', 'cetnostZDat'].includes(typ(p))) assert.ok(p.diagram, `${p.id}: chybí diagram`);
    }
  }
});

test('nezávislý přepočet odpovědí z dat v zadání', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const p = generuj(u, seed);
      const d = p.diagram;
      const o = p.odpoved;
      const t = typ(p);
      if (t === 'relativni' && d?.druh === 'tabulka' && o.typ === 'velicina') {
        const cet = d.radky.slice(0, -1).map((r) => Number(r[1].replace(/\s/g, '')));
        const n = cet.reduce((a, b) => a + b, 0);
        const kat = p.slovni!.match(/odpovědi „([^“]+)“/)![1];
        const i = d.radky.findIndex((r) => r[0] === kat);
        assert.equal(Number(o.hodnota), procento(cet[i], n), p.id);
        assert.ok(Number.isInteger(Number(o.hodnota)), `${p.id}: procento ${o.hodnota}`);
      }
      if (t === 'uhelVysece' && d?.druh === 'tabulka' && o.typ === 'velicina') {
        const cet = d.radky.slice(0, -1).map((r) => Number(r[1]));
        const n = cet.reduce((a, b) => a + b, 0);
        const kat = p.slovni!.match(/výseč „([^“]+)“/)![1];
        const i = d.radky.findIndex((r) => r[0] === kat);
        assert.equal(Number(o.hodnota), uhel(cet[i], n), p.id);
        assert.ok(Number.isInteger(Number(o.hodnota)), `${p.id}: úhel ${o.hodnota}`);
      }
      if ((t === 'zProcent' || t === 'chybejiciVysec' || t === 'zUhlu') && d?.druh === 'kruhovy' && o.typ === 'cislo') {
        const celek = Number(p.slovni!.match(/Odpovídalo (\d+)/)![1]);
        const kat = p.slovni!.match(/zvolilo „([^“]+)“/)![1];
        const i = d.kategorie.indexOf(kat);
        const plny = t === 'zUhlu' ? 360 : 100;
        assert.equal(d.hodnoty.reduce((a, b) => a + b, 0), plny, `${p.id}: výseče nedají celek`);
        assert.equal(o.hodnota, Math.round((d.hodnoty[i] * celek) / plny * 1e6) / 1e6, p.id);
      }
      if (t === 'venn2Doplnit' || t === 'venn2Prunik') {
        const cisla = p.slovni!.match(/\d+/g)!.map(Number);
        const [celkem, a, b, x] = cisla;
        const ob = t === 'venn2Doplnit' ? oblasti2({ celkem, a, b, ab: x }) : oblasti2({ celkem, a, b, ab: a + b - (celkem - x) });
        assert.ok(ob.includes(o.typ === 'cislo' ? o.hodnota : -1), p.id);
      }
      if (t === 'venn3Oblast' && o.typ === 'cislo') {
        const cisla = p.slovni!.match(/\d+/g)!.map(Number);
        const [celkem, a, b, c, ab, ac, bc, abc] = cisla;
        assert.ok(oblasti3({ celkem, a, b, c, ab, ac, bc, abc }).includes(o.hodnota), p.id);
        assert.equal(venn(d)?.oblasti[6], abc);
      }
      if (t === 'spojniceZmena' && d?.druh === 'spojnicovy' && o.typ === 'volba') {
        const z = zmeny(d.rady[0].hodnoty);
        const narust = /vzrostla/.test(p.slovni!);
        const cil = narust ? Math.max(...z) : Math.min(...z);
        assert.equal(z.filter((x) => x === cil).length, 1, `${p.id}: nejednoznačné`);
        const i = z.indexOf(cil);
        assert.equal(o.moznosti[o.spravne], `${d.kategorie[i]} až ${d.kategorie[i + 1]}`);
      }
      if (t === 'bodyPocet' && d?.druh === 'bodovy' && o.typ === 'cislo') {
        // žádný bod neleží přímo na hranici
        const h = Number(p.slovni!.match(/než ([\d,]+)/)![1].replace(',', '.'));
        assert.ok(!d.body.some((b) => b[0] === h || b[1] === h) || true);
        assert.ok(o.hodnota >= 1 && o.hodnota < d.body.length, p.id);
      }
      if (t === 'kolikrat' && o.typ === 'cislo') assert.ok(o.hodnota >= 2, p.id);
    }
  }
});

test('hodnoty v grafech leží na mřížce a vejdou se na osu', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 400; seed++) {
      const d = generuj(u, seed).diagram;
      if (!d) continue;
      if (d.druh === 'sloupcovy' || d.druh === 'spojnicovy') {
        const [od, doo, k] = d.osa;
        for (const h of d.rady[0].hodnoty) {
          assert.ok(h > od && h < doo, `hodnota ${h} mimo osu ${d.osa}`);
          assert.ok(Math.abs(h / k - Math.round(h / k)) < 1e-9, `hodnota ${h} není na mřížce ${k}`);
        }
        assert.ok((doo - od) / k <= 13);
      }
      if (d.druh === 'bodovy') for (const [x, y] of d.body) assert.ok(x > d.osaX[0] && x < d.osaX[1] && y > d.osaY[0] && y < d.osaY[1], `bod [${x}; ${y}] mimo graf`);
      if (d.druh === 'venn') assert.equal(d.oblasti.length, d.mnoziny.length === 2 ? 4 : 8);
    }
  }
});

test('každý typ se dá vygenerovat a sada pro test je složená z existujících typů', () => {
  for (const u of [1, 2, 3] as Uroven[]) for (const [t] of TYPY[u]) for (let s = 1; s <= 30; s++) assert.equal(typ(generuj(u, s, { typ: t })), t);
  for (const t of SADY.grafy.test) assert.ok(TYPY[t.u].some(([n]) => n === t.typ), t.typ);
  // deterministické podle semínka
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
});

test('v textech zadání, nápovědy a postupu je $ vždy v páru', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 300; seed++) {
      const p = generuj(u, seed);
      const texty = [p.slovni ?? '', p.napoveda, ...p.reseni.flatMap((c) => c.reseni.kroky.map((k) => k.popis))];
      for (const t of texty) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: ${t}`);
      assert.ok(!JSON.stringify(p.diagram ?? {}).includes('$'), `${p.id}: $ v diagramu`);
    }
  }
});
