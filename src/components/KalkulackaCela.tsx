import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import OsaCelych from './OsaCelych';
import {
  absPostup,
  hodnotaV,
  meziPostup,
  opacnePostup,
  porovnejPostup,
  prectiVyraz,
  texV,
  usporadejPostup,
  vzdalenostPostup,
  type ReseniCela,
  type VyrazC,
} from '../lib/cela-cisla';

type Rezim = 'dve' | 'seradit' | 'mezi';

const REZIMY: { id: Rezim; nazev: string }[] = [
  { id: 'dve', nazev: 'Dvě čísla' },
  { id: 'seradit', nazev: 'Seřadit' },
  { id: 'mezi', nazev: 'Čísla mezi' },
];

const rozdel = (s: string) =>
  s
    .split(/[;,]/)
    .map((x) => x.trim())
    .filter(Boolean);

/** Rozsah osy tak, aby se na ni vešla všechna čísla (s malým okrajem). */
function rozsah(hodnoty: number[]): { od: number; do: number; krok: number } {
  const max = Math.max(5, ...hodnoty.map((h) => Math.abs(h) + 1));
  const krok = max <= 12 ? 1 : max <= 25 ? 2 : max <= 60 ? 5 : max <= 120 ? 10 : max <= 300 ? 25 : 100;
  const m = Math.ceil(max / krok) * krok;
  return { od: -m, do: m, krok };
}

interface Vysledek {
  casti: { nadpis: string; r: ReseniCela }[];
  osa: { hodnoty: { h: number; popisek?: string; barva: string }[]; usek?: [number, number] };
}

/** Kalkulačka k tématu 2.10: porovnání, vzdálenost, opačné číslo a absolutní hodnota, seřazení, čísla v rozmezí. */
export default function KalkulackaCela() {
  const [rezim, setRezim] = useState<Rezim>('dve');
  const [a, setA] = useState('-7');
  const [b, setB] = useState('-3');
  const [seznam, setSeznam] = useState('-4; |-3|; 0; -3; 3; |-2|');
  const [od, setOd] = useState('-4');
  const [doo, setDo] = useState('3');
  const [vysl, setVysl] = useState<Vysledek | null>(null);
  const [chyba, setChyba] = useState('');

  function prepni(r: Rezim) {
    setRezim(r);
    setVysl(null);
    setChyba('');
  }

  function cti(s: string): VyrazC {
    const v = prectiVyraz(s);
    if (!v) throw new Error(`Nerozumím zápisu „${s}“. Piš celé číslo (-7), absolutní hodnotu (|-3|) nebo opačné číslo (-(-4)).`);
    if (Math.abs(v.n) > 100000) throw new Error('Zadej menší čísla (nejvýš 100 000).');
    return v;
  }
  function ctiCele(s: string): number {
    const v = cti(s);
    if (v.typ !== 'cislo') throw new Error('Tady zadej obyčejné celé číslo, třeba -4.');
    return v.n;
  }

  function spocitej() {
    setVysl(null);
    try {
      if (rezim === 'dve') {
        const A = cti(a);
        const B = cti(b);
        const x = hodnotaV(A);
        const y = hodnotaV(B);
        const casti: Vysledek['casti'] = [{ nadpis: 'Porovnání', r: porovnejPostup(A, B) }];
        casti.push({ nadpis: 'Vzdálenost na číselné ose', r: vzdalenostPostup(x, y) });
        for (const v of [x, y]) casti.push({ nadpis: `Opačné číslo k ${v < 0 ? '−' + -v : v}`, r: opacnePostup(v) });
        for (const v of x === y ? [x] : [x, y]) casti.push({ nadpis: `Absolutní hodnota čísla ${v < 0 ? '−' + -v : v}`, r: absPostup(v) });
        setVysl({
          casti,
          osa: {
            hodnoty: [
              { h: x, popisek: 'A', barva: 'var(--frac-a)' },
              { h: y, popisek: x === y ? 'A = B' : 'B', barva: 'var(--frac-b)' },
            ],
            usek: x !== y ? [x, y] : undefined,
          },
        });
      } else if (rezim === 'seradit') {
        const cisla = rozdel(seznam).map(cti);
        if (cisla.length < 2) throw new Error('Zadej aspoň dvě čísla oddělená středníkem.');
        if (cisla.length > 12) throw new Error('Zadej nejvýš 12 čísel.');
        const r = usporadejPostup(cisla);
        setVysl({
          casti: [{ nadpis: 'Od nejmenšího po největší', r }],
          osa: { hodnoty: cisla.map((v) => ({ h: hodnotaV(v), barva: 'var(--accent)' })) },
        });
      } else {
        const x = ctiCele(od);
        const y = ctiCele(doo);
        if (y - x > 200) throw new Error('Rozmezí je moc velké, zadej krajní čísla blíž u sebe.');
        const r = meziPostup(x, y);
        setVysl({
          casti: [{ nadpis: 'Celá čísla v rozmezí', r }],
          osa: { hodnoty: r.cisla.length <= 40 ? r.cisla.map((h) => ({ h, barva: 'var(--accent)' })) : [] },
        });
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof Error ? e.message : String(e));
    }
  }

  const nahled = (raw: string) => {
    if (!raw.trim()) return null;
    const v = prectiVyraz(raw);
    return v ? <Tex t={texV(v)} /> : <span class="spatny-zapis">?</span>;
  };

  const osa = vysl && rozsah(vysl.osa.hodnoty.map((x) => x.h));

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Celá čísla</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {REZIMY.map((r) => (
            <button key={r.id} type="button" aria-pressed={rezim === r.id} onClick={() => prepni(r.id)}>
              {r.nazev}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kc-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'dve' && (
          <>
            <div class="kc-pole">
              <label for="kc-a">Číslo A</label>
              <input id="kc-a" class="input" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" />
              <div class="nahled">{nahled(a)}</div>
            </div>
            <div class="kc-pole">
              <label for="kc-b">Číslo B</label>
              <input id="kc-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" />
              <div class="nahled">{nahled(b)}</div>
            </div>
          </>
        )}
        {rezim === 'seradit' && (
          <div class="kc-pole kc-siroke">
            <label for="kc-s">Čísla oddělená středníkem</label>
            <input id="kc-s" class="input" value={seznam} onInput={(e) => setSeznam((e.target as HTMLInputElement).value)} autoComplete="off" />
            <div class="nahled">
              {seznam.trim() &&
                (rozdel(seznam).every((x) => prectiVyraz(x)) ? (
                  <Tex t={rozdel(seznam).map((x) => texV(prectiVyraz(x)!)).join(';\\; ')} />
                ) : (
                  <span class="spatny-zapis">?</span>
                ))}
            </div>
          </div>
        )}
        {rezim === 'mezi' && (
          <>
            <div class="kc-pole">
              <label for="kc-od">Větší než</label>
              <input id="kc-od" class="input" value={od} onInput={(e) => setOd((e.target as HTMLInputElement).value)} autoComplete="off" />
              <div class="nahled">{nahled(od)}</div>
            </div>
            <div class="kc-pole">
              <label for="kc-do">Menší než</label>
              <input id="kc-do" class="input" value={doo} onInput={(e) => setDo((e.target as HTMLInputElement).value)} autoComplete="off" />
              <div class="nahled">{nahled(doo)}</div>
            </div>
          </>
        )}
        <button class="btn btn-primary kc-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Záporné číslo piš se znaménkem minus: <code>-7</code>. Absolutní hodnotu piš se svislými čarami: <code>|-3|</code>, opačné číslo jako <code>-(-4)</code>.
      </p>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {vysl && osa && (
        <div class="kalk-vysledek" aria-live="polite">
          <OsaCelych
            od={osa.od}
            do={osa.do}
            krok={osa.krok}
            popsane={osa.do / osa.krok > 8 ? 'sude' : 'vse'}
            body={vysl.osa.hodnoty.map((x) => ({ hodnota: x.h, barva: x.barva, popisek: x.popisek }))}
            useky={vysl.osa.usek ? [{ od: vysl.osa.usek[0], do: vysl.osa.usek[1], barva: 'var(--ink-2)', text: `vzdálenost ${Math.abs(vysl.osa.usek[0] - vysl.osa.usek[1])}` }] : []}
            popis="Čísla ze zadání na číselné ose."
          />
          {vysl.casti.map((c, i) => (
            <div class="kc-cast" key={i}>
              <h4>{c.nadpis}</h4>
              <Postup reseni={c.r} />
            </div>
          ))}
        </div>
      )}
      <style>{`
        .kc-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kc-pole { flex: 1 1 140px; min-width: 0; }
        .kc-siroke { flex-basis: 100%; }
        .kc-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kc-btn { margin-top: 28px; }
        .kc-siroke ~ .kc-btn { margin-top: 0; }
        .kalk-vysledek { margin-top: 16px; }
        .kc-cast h4 { margin: 16px 0 4px; font-size: 1rem; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kc-pole { flex-basis: 100%; }
          .kc-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
