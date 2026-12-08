import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { ChybaP, postupTextP, nahledP, type ReseniP } from '../lib/poradi';

type Prevod = 'auto' | 'zlomek' | 'des';

const UKAZKY = ['2 + 3 * 4', '12 : 3 * 2', '[2 * (3 + 4)] - 5', '-3^2 + (-3)^2', '0,5 + 3/4 * 2', '2 1/2 * 0,4 - 1/3', '(1/5 - 2/3)/(-4)', '√(9 + 16) - 2^3 : 4'];

/** Kalkulačka k tématu 2.15: výpočet podle pořadí operací krok za krokem. */
export default function KalkulackaPoradi() {
  const [priklad, setPriklad] = useState('[2 * (3 + 4)] - 5');
  const [prevod, setPrevod] = useState<Prevod>('auto');
  const [vysl, setVysl] = useState<ReseniP | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(p = priklad, pr = prevod) {
    setVysl(null);
    try {
      setVysl(postupTextP(p, { prevod: pr === 'auto' ? undefined : pr }));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const t = priklad.trim() ? nahledP(priklad) : null;
  const smisene = /\d[,.]\d/.test(priklad) && /\d\s*\/\s*\d/.test(priklad);

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Pořadí operací</h3>
        </div>
      </div>
      <form
        class="kp-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kp-pole">
          <label for="kp-priklad">Příklad</label>
          <input id="kp-priklad" class="input" value={priklad} onInput={(e) => setPriklad((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{priklad.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        <button class="btn btn-primary kp-btn" type="submit">
          Vypočítat
        </button>
      </form>
      {smisene && (
        <div class="kp-prevod">
          <span id="kp-prevod">Zlomky i desetinná čísla převeď na</span>
          <div class="seg" role="group" aria-labelledby="kp-prevod">
            {(
              [
                ['auto', 'co je výhodnější'],
                ['zlomek', 'zlomky'],
                ['des', 'desetinná čísla'],
              ] as [Prevod, string][]
            ).map(([k, text]) => (
              <button
                key={k}
                type="button"
                aria-pressed={prevod === k}
                onClick={() => {
                  setPrevod(k);
                  if (vysl) spocitej(priklad, k);
                }}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}
      <p class="napoveda-vstupu">
        Násobení piš <code>*</code>, dělení <code>:</code>, závorky <code>( )</code>, <code>[ ]</code> i <code>{'{ }'}</code>. Desetinná čárka <code>0,5</code>, zlomek <code>3/4</code>, smíšené číslo <code>1 1/2</code>, mocnina <code>2^3</code>, odmocnina <code>√49</code> nebo <code>sqrt(49)</code>. Zlomkovou čáru s výpočtem nad i pod ní napiš lomítkem mezi závorkami: <code>(1 + 2)/(3 + 4)</code>.
      </p>
      <div class="kp-ukazky" role="group" aria-label="Ukázkové příklady">
        {UKAZKY.map((s) => (
          <button
            key={s}
            type="button"
            class="chip kp-ukazka"
            onClick={() => {
              setPriklad(s);
              spocitej(s);
            }}
          >
            {s.replace(/-/g, '−').replace(/\*/g, '·').replace(/\^2/g, '²').replace(/\^3/g, '³')}
          </button>
        ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="kalk-vysledek" aria-live="polite">
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .kp-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kp-pole { flex: 1 1 260px; min-width: 0; }
        .kp-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kp-btn { margin-top: 28px; }
        .kp-prevod { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; margin: 8px 0; font-weight: 600; font-size: .9rem; color: var(--ink-2); }
        .kp-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kp-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kp-pole { flex-basis: 100%; }
          .kp-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
