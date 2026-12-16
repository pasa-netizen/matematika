import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generuj } from './generator-funkce.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type ReseniZobrazeni, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { SADY } from './sady.ts';

/** všechny číselné výpočty v krocích (i v textu mezi $…$) a v závěru platí */
function overPostup(r: ReseniZobrazeni, co: string): void {
  const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
  for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${co}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
}

/** Správná odpověď tak, jak by ji napsal žák. */
function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  const q = (z: { c: number; j: number }) => (z.j === 1 ? String(z.c) : String(z.c / z.j).replace('.', ','));
  if (o.typ === 'hodnota') return q(o.hodnota);
  if (o.typ === 'hodnoty') return o.hodnoty.join('; ').replace(/\./g, ',');
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'celaSeznam') return o.hodnoty.join(', ');
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

/** Hodnota lomené čáry v bodě x (nezávislý výpočet). */
function lomena(body: [number, number][], x: number): number {
  for (let i = 0; i + 1 < body.length; i++) {
    const [a, ya] = body[i];
    const [b, yb] = body[i + 1];
    if (x >= a && x <= b) return ya + ((yb - ya) * (x - a)) / (b - a);
  }
  return NaN;
}

test('generátor funkcí: postupy platí a odpovídají kontrole odpovědi', () => {
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1000; seed++) {
      const p = generuj(u, seed);
      assert.equal(p.uroven, u);
      assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex} × ${texSpravne(p)})`);
      for (const c of p.reseni) overPostup(c.reseni, p.id);
      const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
      assert.equal(h.stav, 'spravne', `${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
      const vse = [p.zadaniTex, p.slovni, p.zobrazeniTex, p.pokyn, JSON.stringify(p.reseni)].join(' | ');
      assert.ok(!/NaN|undefined|Infinity|\[object|\+ -|- -|\{-0\}|\(\+/.test(vse), `${p.id}: ${vse.slice(0, 300)}`);
      assert.ok(!/\\[a-z]/.test((p.slovni ?? '').replace(/\$[^$]*\$/g, '') + (p.pokyn ?? '').replace(/\$[^$]*\$/g, '')), `${p.id}: LaTeX mimo $: ${p.slovni ?? p.pokyn}`);
      if (p.odpoved.typ === 'volba') {
        assert.equal(new Set(p.odpoved.moznosti).size, p.odpoved.moznosti.length, `${p.id}: stejné možnosti ${p.odpoved.moznosti}`);
        for (const m of p.odpoved.moznosti) assert.ok(m.length <= 36, `${p.id}: dlouhá možnost ${m}`);
      }
      const g = p.grafFunkce;
      if (g) {
        assert.ok(g.x[0] < g.x[1] && g.y[0] < g.y[1], `${p.id}: rozsah grafu`);
        assert.ok((g.x[1] - g.x[0]) / (g.krokX ?? 1) <= 14 && (g.y[1] - g.y[0]) / (g.krokY ?? 1) <= 14, `${p.id}: moc dílků`);
        for (const b of g.body ?? []) assert.ok(b.x >= g.x[0] && b.x <= g.x[1] && b.y >= g.y[0] && b.y <= g.y[1], `${p.id}: bod mimo graf`);
        for (const k of g.krivky ?? []) for (const [x, y] of k.body) assert.ok(Number.isFinite(x) && Number.isFinite(y), `${p.id}: křivka`);
      }
    }
  }
});

test('generátor funkcí: výsledky jsou nezávisle správné', () => {
  const pocty: Record<string, number> = {};
  for (const u of [1, 2, 3] as Uroven[]) {
    for (let seed = 1; seed <= 1000; seed++) {
      const p = generuj(u, seed);
      const typ = p.id.split('-')[1];
      pocty[typ] = (pocty[typ] ?? 0) + 1;
      const o = p.odpoved;
      const n = (z: { c: number; j: number }) => z.c / z.j;
      const krivka = p.grafFunkce?.krivky?.[0]?.body;
      if (typ === 'hodnotaZGrafu' && o.typ === 'hodnota') {
        const [body, x0] = JSON.parse(p.zadaniTex) as [[number, number][], number];
        assert.ok(Math.abs(lomena(body, x0) - n(o.hodnota)) < 1e-9, p.id);
      }
      if (typ === 'xZGrafu' && o.typ === 'celaSeznam') {
        const [body, y0] = JSON.parse(p.zadaniTex) as [[number, number][], number];
        for (const x of o.hodnoty) assert.ok(Math.abs(lomena(body, x) - y0) < 1e-9, p.id);
        // jiná x z mřížky hodnotu nemají
        for (let x = body[0][0]; x <= body.at(-1)![0]; x++) if (!o.hodnoty.includes(x)) assert.ok(Math.abs(lomena(body, x) - y0) > 1e-9, `${p.id}: chybí x = ${x}`);
      }
      if (typ === 'extrem' && o.typ === 'hodnota' && /nejvyšší teplota|nejnižší teplota/.test(p.slovni!)) {
        const ys = krivka!.map((b) => b[1]);
        assert.equal(n(o.hodnota), /nejvyšší/.test(p.slovni!) ? Math.max(...ys) : Math.min(...ys), p.id);
      }
      if (typ === 'tabulkaPredpis' && o.typ === 'hodnoty') {
        const [predpis, xs] = p.zadaniTex.split('|');
        const prava = predpis
          .replace(/^y = /, '')
          .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '(($1)/($2))')
          .replace(/\{,\}/g, '.')
          .replace(/\^\{(\d)\}/g, '**$1')
          .replace(/\s+/g, '')
          .replace(/(\d)(?=[x(])/g, '$1*');
        const f = new Function('x', `return ${prava};`) as (x: number) => number;
        const sp = xs.split(',').map(Number).map(f);
        assert.deepEqual(o.hodnoty.map((h) => Number(h.replace(',', '.'))), sp, `${p.id}: ${predpis}`);
      }
      if (typ === 'jeFunkceTabulka' && o.typ === 'anoNe') {
        const m = p.zadaniTex.match(/\\\\ \\hline/) ? p.zadaniTex : '';
        const radky = m.replace(/^.*?\} /, '').replace(' \\end{array}', '').split(' \\\\ \\hline ');
        const xs = radky[0].split(' & ').slice(1);
        const ys = radky[1].split(' & ').slice(1);
        const mapa = new Map<string, Set<string>>();
        xs.forEach((x, i) => mapa.set(x, (mapa.get(x) ?? new Set()).add(ys[i])));
        assert.equal([...mapa.values()].every((s) => s.size === 1), o.ano, p.id);
      }
      if (typ === 'schody' && o.typ === 'hodnota') {
        const [prvni, dalsi, pujcovna, x0] = JSON.parse(p.zadaniTex) as [number, number, boolean, number];
        const hodin = Math.ceil(x0);
        assert.equal(n(o.hodnota), pujcovna ? prvni * hodin : prvni + (hodin - 1) * dalsi, p.id);
      }
      if (typ === 'setkani' && o.typ === 'hodnota') {
        const [D, tp, sp, cas] = JSON.parse(p.zadaniTex) as [number, number, number, boolean];
        const [a, b] = p.grafFunkce!.krivky!.map((k) => k.body);
        // obě čáry procházejí bodem setkání
        assert.ok(Math.abs(lomena(a, tp) - sp) < 1e-9 && Math.abs(lomena(b, tp) - sp) < 1e-9, p.id);
        assert.equal(n(o.hodnota), cas ? tp : sp, p.id);
        assert.ok(sp > 0 && sp < D, p.id);
      }
      if (typ === 'stani' && o.typ === 'hodnota') {
        const [body] = JSON.parse(p.zadaniTex) as [[number, number][]];
        let s = 0;
        for (let i = 0; i + 1 < body.length; i++) if (body[i][1] === body[i + 1][1]) s += body[i + 1][0] - body[i][0];
        assert.equal(n(o.hodnota), s, p.id);
      }
      if (typ === 'rychlost' && o.typ === 'hodnota') {
        const [body, i] = JSON.parse(p.zadaniTex) as [[number, number][], number];
        assert.equal(n(o.hodnota), (Math.abs(body[i + 1][1] - body[i][1]) / (body[i + 1][0] - body[i][0])) * 60, p.id);
      }
    }
  }
  for (const t of ['zavislost', 'tabulkaCteni', 'hodnotaZGrafu', 'xZGrafu', 'extrem', 'pribehCteni', 'tabulkaPredpis', 'priradTabulku', 'priradPredpis', 'monotonie', 'stani', 'rychlost', 'jeFunkceTabulka', 'jeFunkceGraf', 'oboryTabulka', 'oboryGraf', 'schody', 'pribehOtazka', 'setkani']) {
    assert.ok((pocty[t] ?? 0) >= 40, `typ ${t} se generuje málo: ${pocty[t]}`);
  }
});

test('generátor funkcí: obě odpovědi (ano i ne) a více řešení se opravdu objevují', () => {
  const ano = { tab: 0, graf: 0 };
  const ne = { tab: 0, graf: 0 };
  let vic = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const t = generuj(3, seed, { typ: 'jeFunkceTabulka' }).odpoved;
    const g = generuj(3, seed, { typ: 'jeFunkceGraf' }).odpoved;
    if (t.typ === 'anoNe') t.ano ? ano.tab++ : ne.tab++;
    if (g.typ === 'anoNe') g.ano ? ano.graf++ : ne.graf++;
    const x = generuj(1, seed, { typ: 'xZGrafu' }).odpoved;
    if (x.typ === 'celaSeznam' && x.hodnoty.length > 1) vic++;
  }
  assert.ok(Math.min(ano.tab, ne.tab, ano.graf, ne.graf) >= 80, JSON.stringify({ ano, ne }));
  assert.ok(vic >= 150, `víc řešení jen ${vic}×`);
  // u xZGrafu nestačí napsat jen první řešení
  for (let seed = 1; seed <= 100; seed++) {
    const p = generuj(1, seed, { typ: 'xZGrafu' });
    if (p.odpoved.typ === 'celaSeznam' && p.odpoved.hodnoty.length > 1) assert.equal(zkontrolujOdpoved(p.odpoved, String(p.odpoved.hodnoty[0])).stav, 'spatne', p.id);
  }
});

test('generátor funkcí: kontrolní test a deterministické semínko', () => {
  const s = SADY.funkce;
  for (let seed = 1; seed <= 200; seed++) {
    for (const t of s.test) {
      const p = s.generuj(t.u, seed, t);
      assert.ok(p.id.includes(`-${t.typ}-`), p.id);
    }
  }
  assert.deepEqual(generuj(2, 42), generuj(2, 42));
});
