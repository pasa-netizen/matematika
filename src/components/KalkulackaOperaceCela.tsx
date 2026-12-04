import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import OsaCelych, { textCislo } from './OsaCelych';
import { ChybaVyrazu, hodnota, prectiVypocet, resVypocet, texU, type ReseniOp, type Uzel } from '../lib/cela-operace';

const UKAZKY = ['-5 + (-3)', '7 - (-3)', '(-6) · 7', '(-48) : 6', '-4 + (-8) + 15 - (-4)', '10 + (-3) · 2 - 5', '20 - 3 · (30 - 30 : 2)'];

/** Sčítání nebo odčítání dvou čísel, které jde nakreslit jako posun na ose. */
function posunNaOse(u: Uzel): { a: number; o: number } | null {
  if (u.t !== 'o' || (u.op !== '+' && u.op !== '-')) return null;
  const list = (x: Uzel): number | null => (x.t === 'c' ? x.n : x.t === 'z' ? list(x.v) : null);
  const a = list(u.a);
  const b = list(u.b);
  if (a === null || b === null || b === 0) return null;
  return { a, o: u.op === '+' ? b : -b };
}

function rozsah(hodnoty: number[]): { m: number; krok: number } {
  const max = Math.max(5, ...hodnoty.map(Math.abs));
  const krok = max <= 12 ? 1 : max <= 25 ? 5 : max <= 60 ? 10 : max <= 120 ? 20 : max <= 300 ? 50 : 100;
  return { m: Math.ceil((max + 1) / krok) * krok, krok };
}

/** Kalkulačka k tématu 2.11: libovolný výpočet s celými čísly krok za krokem. */
export default function KalkulackaOperaceCela() {
  const [vstup, setVstup] = useState('-6 - (-4)');
  const [vysl, setVysl] = useState<{ r: ReseniOp; u: Uzel } | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(s = vstup) {
    setVysl(null);
    try {
      const u = prectiVypocet(s);
      setVysl({ r: resVypocet(u), u });
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaVyrazu ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  let nahled = null;
  if (vstup.trim()) {
    try {
      nahled = <Tex t={texU(prectiVypocet(vstup))} />;
    } catch {
      nahled = <span class="spatny-zapis">?</span>;
    }
  }

  const ps = vysl && posunNaOse(vysl.u);
  const osa = ps && rozsah([ps.a, ps.a + ps.o]);

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Počítání s celými čísly</h3>
        </div>
      </div>
      <form
        class="ko-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="ko-pole">
          <label for="ko-vstup">Příklad</label>
          <input
            id="ko-vstup"
            class="input"
            value={vstup}
            onInput={(e) => setVstup((e.target as HTMLInputElement).value)}
            autoComplete="off"
            autoCapitalize="off"
            spellcheck={false}
          />
          <div class="nahled">{nahled}</div>
        </div>
        <button class="btn btn-primary ko-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Záporné číslo za znaménkem dej do závorky: <code>3 - (-5)</code>. Násobení piš jako <code>*</code>, dělení jako <code>:</code> nebo <code>/</code>. Můžeš použít i závorky <code>( )</code> a{' '}
        <code>[ ]</code>.
      </p>
      <div class="ko-ukazky" role="group" aria-label="Ukázkové příklady">
        {UKAZKY.map((s) => (
          <button
            key={s}
            type="button"
            class="chip ko-ukazka"
            onClick={() => {
              setVstup(s);
              spocitej(s);
            }}
          >
            {s.replace(/-/g, '−')}
          </button>
        ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          {ps && osa && (
            <OsaCelych
              od={-osa.m}
              do={osa.m}
              krok={osa.krok}
              popsane={osa.m / osa.krok > 8 ? 'sude' : 'vse'}
              body={[
                { hodnota: ps.a, barva: 'var(--frac-a)', popisek: textCislo(ps.a) },
                { hodnota: ps.a + ps.o, barva: 'var(--frac-b)', popisek: textCislo(ps.a + ps.o) },
              ]}
              sipky={[{ od: ps.a, do: ps.a + ps.o, barva: 'var(--frac-b)', text: `${ps.o < 0 ? 'doleva' : 'doprava'} o ${Math.abs(ps.o)}` }]}
              popis={`Číselná osa: začátek na ${textCislo(ps.a)}, posun o ${Math.abs(ps.o)} ${ps.o < 0 ? 'doleva' : 'doprava'}, výsledek ${textCislo(hodnota(vysl.u))}.`}
            />
          )}
          <Postup reseni={vysl.r} />
        </div>
      )}
      <style>{`
        .ko-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .ko-pole { flex: 1 1 240px; min-width: 0; }
        .ko-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ko-btn { margin-top: 28px; }
        .ko-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .ko-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .ko-pole { flex-basis: 100%; }
          .ko-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
