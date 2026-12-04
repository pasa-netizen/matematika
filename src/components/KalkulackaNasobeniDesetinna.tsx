import { useState } from 'preact/hooks';
import Postup from './Postup';
import { MAX_MIST, type Des, type ReseniDes } from '../lib/desetinna';
import { operacePostup, prectiPriklad } from '../lib/desetinna-nasobeni';

/** Na kolik míst zaokrouhlit podíl: přesně (null), na desetiny, setiny, tisíciny. */
const ZAOKROUHLENI: { mist: number | null; nazev: string }[] = [
  { mist: null, nazev: 'přesně' },
  { mist: 1, nazev: 'desetiny' },
  { mist: 2, nazev: 'setiny' },
  { mist: 3, nazev: 'tisíciny' },
];

/** Nejvýš tolik číslic v jednom čísle (bez čárky), aby se písemný výpočet vešel na displej. */
const MAX_CIFER = 7;

const cifer = (x: Des) => String(Math.abs(x.n)).length;

/** Kalkulačka pro násobení a dělení desetinných čísel, vždy s postupem jako v sešitě. */
export default function KalkulackaNasobeniDesetinna() {
  const [vstup, setVstup] = useState('2,14 · 3,9');
  const [mist, setMist] = useState<number | null>(null);
  const [reseni, setReseni] = useState<ReseniDes | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej() {
    setReseni(null);
    const chyb = (t: string) => setChyba(t);
    const p = prectiPriklad(vstup);
    if (!p) return chyb('Napiš dvě čísla a mezi ně znak krát nebo děleno, třeba 2,14 · 3,9 nebo 12,45 : 0,3. Místo · můžeš psát * a místo : lomítko.');
    const { a, op, b } = p;
    if (a.n < 0 || b.n < 0) return chyb('Kalkulačka počítá s kladnými čísly. Záporná čísla přijdou na řadu v tématu celá čísla.');
    if (a.d > MAX_MIST || b.d > MAX_MIST) return chyb(`Zadej čísla nejvýš se ${MAX_MIST} desetinnými místy.`);
    if (cifer(a) > MAX_CIFER || cifer(b) > MAX_CIFER) return chyb(`Zadej čísla nejvýš se ${MAX_CIFER} číslicemi, aby se písemný výpočet vešel na obrazovku.`);
    if (op === '·' && cifer(a) + cifer(b) > 10) return chyb('Takhle dlouhé násobení by se na obrazovku nevešlo. Zkus čísla s méně číslicemi.');
    try {
      const r = operacePostup(a, op, b, op === ':' && mist !== null ? { mist } : {});
      setChyba('');
      setReseni(r);
    } catch (e) {
      chyb((e as Error).message);
    }
  }

  const deleni = prectiPriklad(vstup)?.op === ':';

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Násobení a dělení desetinných čísel</h3>
        </div>
      </div>
      <form
        class="kn-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kn-pole">
          <label for="kn-vstup">Výpočet</label>
          <input
            id="kn-vstup"
            class="input"
            inputMode="text"
            value={vstup}
            onInput={(e) => setVstup((e.target as HTMLInputElement).value)}
            autoComplete="off"
          />
        </div>
        <button class="btn btn-primary kn-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">Dvě čísla se znakem · nebo :, třeba 2,14 · 3,9, 64,75 : 5 nebo 52,1 · 100. Místo · můžeš psát *, místo : lomítko.</p>
      <p class="kn-popis" id="kn-zaokr">Podíl, který nevychází, zaokrouhlit na:</p>
      <div class="seg kn-zaokr" role="group" aria-labelledby="kn-zaokr">
        {ZAOKROUHLENI.map((z) => (
          <button
            key={z.nazev}
            type="button"
            aria-pressed={mist === z.mist}
            onClick={() => {
              setMist(z.mist);
              setReseni(null);
              setChyba('');
            }}
          >
            {z.nazev}
          </button>
        ))}
      </div>
      {!deleni && mist !== null && <p class="napoveda-vstupu">Zaokrouhlení se použije jen u dělení. Součin vyjde vždy přesně.</p>}
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          {chyba}
        </div>
      )}
      {reseni && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={reseni} />
        </div>
      )}
      <style>{`
        .kn-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kn-pole { flex: 1 1 200px; min-width: 0; }
        .kn-pole label, .kn-popis { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin: 0 0 4px; }
        .kn-btn { margin-top: 28px; }
        .kn-zaokr { margin-bottom: 8px; }
        .kalk-vysledek { margin-top: 16px; }
        @media (max-width: 640px) {
          .kn-pole { flex-basis: 100%; }
          .kn-btn { margin-top: 0; }
        }
        @media (max-width: 420px) {
          .kn-zaokr { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
        }
      `}</style>
    </div>
  );
}
