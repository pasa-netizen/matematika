import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as osova from './generator-osova.ts';
import * as shodnosti from './generator-shodnosti.ts';
import { postupSediSOdpovedi, texSpravne, zkontrolujOdpoved, type Priklad, type Uroven } from './priklad.ts';
import { zkontrolujTex } from './overeni-tex.ts';
import { rozloz } from './uhly.ts';
import { SADY } from './sady.ts';
import type { Bod, ObrazekSit } from './zobrazeni.ts';

const GENERATORY = [
  ['osova', osova],
  ['shodnosti', shodnosti],
] as const;

function overPostup(p: Priklad) {
  for (const c of p.reseni) {
    const r = c.reseni;
    const texty = [...r.kroky.flatMap((k) => [k.latex ?? '', ...(k.popis.match(/\$[^$]+\$/g) ?? []).map((x) => x.slice(1, -1))]), r.zaverTex ?? ''];
    for (const t of texty) for (const k of zkontrolujTex(t)) assert.ok(k.plati, `${p.id}: neplatí ${k.vlevo} ${k.vztah} ${k.vpravo} (${t})`);
    for (const k of r.kroky) assert.equal((k.popis.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v kroku ${k.popis}`);
  }
}

function napisOdpoved(p: Priklad): string {
  const o = p.odpoved;
  if (o.typ === 'volba') return String(o.spravne);
  if (o.typ === 'anoNe') return o.ano ? 'ano' : 'ne';
  if (o.typ === 'velicina') return o.hodnota.replace('.', ',');
  if (o.typ === 'bodSite') return `${o.x};${o.y}`;
  if (o.typ === 'uhel') {
    const { d, m } = rozloz(o.s);
    return `${d}°${m ? ` ${m}'` : ''}`;
  }
  throw new Error(`neočekávaný typ odpovědi ${o.typ}`);
}

const vSiti = (P: Bod, o: ObrazekSit) => P[0] >= 0 && P[1] >= 0 && P[0] <= o.sirka && P[1] <= o.vyska;

test('postupy platí, odpovídají kontrole odpovědi a rady jsou u chybných bodů', () => {
  for (const [nazev, g] of GENERATORY) {
    for (const u of [1, 2, 3] as Uroven[]) {
      for (let seed = 1; seed <= 1500; seed++) {
        const p = g.generuj(u, seed);
        assert.equal(p.uroven, u);
        assert.ok(postupSediSOdpovedi(p), `${p.id}: postup nesedí s odpovědí (${p.reseni.at(-1)!.reseni.zaverTex})`);
        overPostup(p);
        const h = zkontrolujOdpoved(p.odpoved, napisOdpoved(p));
        assert.equal(h.stav, 'spravne', `${nazev} ${p.id}: ${napisOdpoved(p)} → ${h.zprava}`);
        const o = p.odpoved;
        if (o.typ === 'bodSite') {
          assert.ok(vSiti([o.x, o.y], o.obrazek), `${p.id}: obraz mimo síť`);
          assert.ok(p.obrazekReseni, `${p.id}: chybí obrázek řešení`);
          // body zadání jsou v síti a odpověď v zadání neprozradí
          for (const b of o.obrazek.body ?? []) {
            assert.ok(vSiti(b.P, o.obrazek), p.id);
            assert.ok(!(b.P[0] === o.x && b.P[1] === o.y) || /= /.test(texSpravne(p)) || b.jmeno !== o.jmeno, `${p.id}: obraz je v zadání`);
          }
          assert.ok(!(o.obrazek.body ?? []).some((b) => b.jmeno === o.jmeno), `${p.id}: hledaný bod je už nakreslený`);
          for (const rd of o.rady ?? []) {
            assert.ok(!(rd.x === o.x && rd.y === o.y), p.id);
            const h2 = zkontrolujOdpoved(o, `${rd.x};${rd.y}`);
            assert.equal(h2.stav, 'spatne', p.id);
            assert.equal(h2.zprava, rd.zprava);
            assert.equal((rd.zprava.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $ v radě`);
          }
          assert.equal(zkontrolujOdpoved(o, '').stav, 'neplatne');
        }
        if (o.typ === 'velicina') {
          for (const rd of o.rady ?? []) {
            const h2 = zkontrolujOdpoved(o, rd.hodnota.replace('.', ','));
            assert.equal(h2.stav, 'spatne', `${p.id}: rada ${rd.hodnota}`);
            assert.equal(h2.zprava, rd.zprava);
          }
        }
        if (o.typ === 'uhel') {
          for (const rd of o.rady ?? []) {
            const { d, m } = rozloz(rd.s);
            assert.equal(zkontrolujOdpoved(o, `${d}° ${m}'`).stav, 'spatne', p.id);
          }
        }
        if (o.typ === 'volba') {
          assert.ok(o.spravne >= 0 && o.spravne < o.moznosti.length, `${p.id}: správná možnost chybí (${o.moznosti})`);
          assert.equal(new Set(o.moznosti).size, o.moznosti.length, `${p.id}: stejné možnosti`);
        }
        const text = JSON.stringify(p);
        assert.ok(!/NaN|undefined|Infinity|null,null/.test(text.replace(/"jmena":\[[^\]]*\]/g, '')), `${p.id}: ${text.slice(0, 300)}`);
        for (const t of [p.slovni ?? '', p.pokyn ?? '', p.napoveda]) assert.equal((t.match(/\$/g) ?? []).length % 2, 0, `${p.id}: lichý počet $`);
        assert.ok(texSpravne(p).length > 0);
      }
    }
  }
});

// Nezávislý přepočet obrazu bodu z obrázku zadání v reálných číslech.
function nezavislyObraz(o: ObrazekSit, A: Bod): Bod | null {
  if (o.sipky?.length === 1 && !o.osy && !o.stredy) {
    const s = o.sipky[0];
    return [A[0] + s.do[0] - s.od[0], A[1] + s.do[1] - s.od[1]];
  }
  if (o.osy?.length === 1 && !o.stredy && !o.sipky) {
    const x = o.osy[0].osa;
    // přímka jako bod Q a jednotkový směr u
    const [Q, u]: [Bod, Bod] =
      x.smer === 'svisla' ? [[x.k, 0], [0, 1]] : x.smer === 'vodorovna' ? [[0, x.k], [1, 0]] : x.smer === 'rostouci' ? [[0, x.k], [Math.SQRT1_2, Math.SQRT1_2]] : [[0, x.k], [Math.SQRT1_2, -Math.SQRT1_2]];
    const t = (A[0] - Q[0]) * u[0] + (A[1] - Q[1]) * u[1];
    const P: Bod = [Q[0] + t * u[0], Q[1] + t * u[1]];
    return [Math.round(2 * P[0] - A[0]) + 0, Math.round(2 * P[1] - A[1]) + 0];
  }
  if (o.stredy?.length === 1 && !o.osy && !o.sipky) {
    const S = o.stredy[0].S;
    const uhel = o.otoceni?.[0]?.uhel ?? 180;
    const a = (uhel * Math.PI) / 180;
    const x = A[0] - S[0];
    const y = A[1] - S[1];
    return [Math.round(S[0] + x * Math.cos(a) - y * Math.sin(a)), Math.round(S[1] + x * Math.sin(a) + y * Math.cos(a))];
  }
  return null;
}

test('nezávislý přepočet: kliknutý obraz bodu odpovídá zobrazení z obrázku', () => {
  let n = 0;
  for (const [, g] of GENERATORY)
    for (const u of [1, 2, 3] as Uroven[])
      for (let seed = 1; seed <= 1500; seed++) {
        const p = g.generuj(u, seed);
        if (p.odpoved.typ !== 'bodSite' || /slozeni/.test(p.id)) continue;
        const o = p.odpoved.obrazek;
        const A = o.body!.find((b) => b.druh === 'vzor')!.P;
        const Q = nezavislyObraz(o, A);
        if (!Q) continue;
        assert.ok(p.odpoved.x === Q[0] && p.odpoved.y === Q[1], `${p.id}: ${p.odpoved.x};${p.odpoved.y} × ${Q}`);
        n++;
      }
  assert.ok(n > 3000, `přepočteno jen ${n}`);
});

test('počet os útvarů v úlohách odpovídá tabulce ze zdrojů (Wikipedie, matweb.cz)', () => {
  // nezávislá tabulka: id útvaru → počet os
  const ZDROJ: Record<string, string> = {
    usecka: '2', ctverec: '4', obdelnik: '2', kosoctverec: '2', kosodelnik: '0', lichobeznikR: '1', lichobeznik: '0', deltoid: '1',
    trojRovnostranny: '3', trojRovnoramenny: '1', trojObecny: '0', petiuhelnik: '5', sestiuhelnik: '6', kruh: 'nekonečně mnoho',
    A: '1', H: '2', I: '2', T: '1', V: '1', M: '1', E: '1', X: '2', N: '0', Z: '0', L: '0', F: '0',
  };
  const STRED = new Set(['usecka', 'ctverec', 'obdelnik', 'kosoctverec', 'kosodelnik', 'sestiuhelnik', 'kruh', 'H', 'I', 'X', 'N', 'Z']);
  let n = 0;
  for (let seed = 1; seed <= 800; seed++) {
    const p = osova.generuj(2, seed, { typ: 'pocetOs' });
    const id = p.obrazekZobrazeni!.druh === 'utvar' ? (p.obrazekZobrazeni as { id: string }).id : '';
    assert.equal((p.odpoved as { moznosti: string[]; spravne: number }).moznosti[(p.odpoved as { spravne: number }).spravne], ZDROJ[id], `${p.id} ${id}`);
    const s = osova.generuj(1, seed, { typ: 'soumerny' });
    const sid = (s.obrazekZobrazeni as { id: string }).id;
    assert.equal((s.odpoved as { ano: boolean }).ano, ZDROJ[sid] !== '0', `${s.id} ${sid}`);
    const st = shodnosti.generuj(1, seed, { typ: 'stredoveSoumerny' });
    const stid = (st.obrazekZobrazeni as { id: string }).id;
    assert.equal((st.odpoved as { ano: boolean }).ano, STRED.has(stid), `${st.id} ${stid}`);
    n++;
  }
  assert.ok(n > 0);
});

test('nezávislý přepočet: typ zobrazení dvojice trojúhelníků z orientace a směrů stran', () => {
  for (let seed = 1; seed <= 1500; seed++) {
    const p = shodnosti.generuj(2, seed, { typ: 'typZobrazeni' });
    const o = p.obrazekZobrazeni as ObrazekSit;
    const [T, T2] = [o.utvary![0].body, o.utvary![1].body];
    const orient = (X: Bod[]) => Math.sign((X[1][0] - X[0][0]) * (X[2][1] - X[0][1]) - (X[1][1] - X[0][1]) * (X[2][0] - X[0][0]));
    const u: Bod = [T[1][0] - T[0][0], T[1][1] - T[0][1]];
    const v: Bod = [T2[1][0] - T2[0][0], T2[1][1] - T2[0][1]];
    let ocek: string;
    if (orient(T) !== orient(T2)) ocek = 'osová souměrnost';
    else if (u[0] === v[0] && u[1] === v[1]) ocek = 'posunutí';
    else if (u[0] === -v[0] && u[1] === -v[1]) ocek = 'středová souměrnost';
    else {
      assert.ok(u[0] * v[0] + u[1] * v[1] === 0, p.id);
      ocek = 'otočení o 90°';
    }
    const odp = p.odpoved as { moznosti: string[]; spravne: number };
    assert.equal(odp.moznosti[odp.spravne], ocek, p.id);
  }
});

test('slovní úlohy a tvrzení: všechny jsou dosažitelné a výsledky sedí', () => {
  for (const g of [osova, shodnosti]) {
    for (let i = 0; i < g.POCET_SLOVNICH; i++)
      for (let seed = 1; seed <= 200; seed++) {
        const p = g.slovniUloha(i, seed);
        assert.ok(postupSediSOdpovedi(p), p.id);
        overPostup(p);
        assert.equal(zkontrolujOdpoved(p.odpoved, napisOdpoved(p)).stav, 'spravne', p.id);
      }
  }
  // ventilátor: 360° : n (Wikipedia, Rotational symmetry), hodiny: 6° za minutu
  for (let seed = 1; seed <= 200; seed++) {
    const v = shodnosti.slovniUloha(2, seed);
    const n = Number(/má (\d+)/.exec(v.slovni!)![1]);
    assert.equal((v.odpoved as { s: number }).s, (360 / n) * 3600);
    const h = shodnosti.slovniUloha(3, seed);
    const m = Number(/za (\d+) minut/.exec(h.slovni!)![1]);
    assert.equal((h.odpoved as { s: number }).s, m * 6 * 3600);
  }
  assert.ok(osova.POCET_TVRZENI >= 10 && shodnosti.POCET_TVRZENI >= 10);
});

test('všechny typy se generují a sady mají test ze známých typů', () => {
  for (const [nazev, g] of GENERATORY) {
    for (const u of [1, 2, 3] as Uroven[]) {
      const videne = new Set<string>();
      for (let seed = 1; seed <= 600; seed++) videne.add(g.generuj(u, seed).id.split('-')[1]);
      assert.deepEqual([...videne].sort(), [...g.TYPY[u]].sort(), `${nazev} úroveň ${u}`);
    }
    const sada = SADY[nazev];
    for (const t of sada.test) assert.ok(g.TYPY[t.u].includes(t.typ!), `${nazev}: ${t.typ}`);
  }
});
