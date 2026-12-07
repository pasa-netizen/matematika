import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { ChybaM, cisloM, mocninaPostup, odmocninaPostup, prectiVyrazM, texUM, tq, vypocetPostupM, zakladTex, type ReseniM } from '../lib/mocniny';
import { prectiQ } from '../lib/racionalni';

type Rezim = 'mocnina' | 'odmocnina' | 'priklad';

const UKAZKY = ['3^2 + 4^2', '√(3^2 + 4^2)', '-2^3 + (-2)^2', '4 · √1600', '√0,36 + 0,2^2', '(2/3)^2 + 1/9', '(√3600 + 5)^2 - 3600'];

/** Kalkulačka k tématu 2.13: mocnina a odmocnina s postupem, odhad odmocniny a výpočty s mocninami. */
export default function KalkulackaMocniny() {
  const [rezim, setRezim] = useState<Rezim>('mocnina');
  const [cislo, setCislo] = useState('1,2');
  const [n, setN] = useState(2);
  const [bezZavorky, setBezZavorky] = useState(false);
  const [odm, setOdm] = useState('50');
  const [zaokr, setZaokr] = useState('1');
  const [priklad, setPriklad] = useState('3^2 + 4^2');
  const [vysl, setVysl] = useState<ReseniM | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, p = priklad) {
    setVysl(null);
    try {
      if (r === 'mocnina') setVysl(mocninaPostup(cisloM(cislo), n, { bezZavorky }));
      else if (r === 'odmocnina') setVysl(odmocninaPostup(cisloM(odm), { zaokrouhlit: zaokr === 'mezi' ? undefined : Number(zaokr) }));
      else setVysl(vypocetPostupM(prectiVyrazM(p)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaM ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  let nahled = null;
  if (rezim === 'mocnina' && cislo.trim()) {
    const x = prectiQ(cislo);
    nahled = x ? <Tex t={x.h.c < 0 && bezZavorky ? `-${zakladTex({ ...x, h: { c: -x.h.c, j: x.h.j } })}^${n}` : `${zakladTex(x)}^${n}`} /> : <span class="spatny-zapis">?</span>;
  } else if (rezim === 'odmocnina' && odm.trim()) {
    const x = prectiQ(odm);
    nahled = x ? <Tex t={`\\sqrt{${tq(x)}}`} /> : <span class="spatny-zapis">?</span>;
  } else if (rezim === 'priklad' && priklad.trim()) {
    try {
      nahled = <Tex t={texUM(prectiVyrazM(priklad))} />;
    } catch {
      nahled = <span class="spatny-zapis">?</span>;
    }
  }

  const prepni = (r: Rezim) => {
    setRezim(r);
    setVysl(null);
    setChyba('');
  };

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Mocniny a odmocniny</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          <button type="button" aria-pressed={rezim === 'mocnina'} onClick={() => prepni('mocnina')}>
            Mocnina
          </button>
          <button type="button" aria-pressed={rezim === 'odmocnina'} onClick={() => prepni('odmocnina')}>
            Odmocnina
          </button>
          <button type="button" aria-pressed={rezim === 'priklad'} onClick={() => prepni('priklad')}>
            Příklad
          </button>
        </div>
      </div>
      <form
        class="km-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'mocnina' && (
          <>
            <div class="km-pole">
              <label for="km-cislo">Základ</label>
              <input id="km-cislo" class="input" value={cislo} onInput={(e) => setCislo((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahled}</div>
            </div>
            <div class="km-pole km-uzke">
              <span class="km-stitek" id="km-n">Mocnitel</span>
              <div class="seg" role="group" aria-labelledby="km-n">
                <button type="button" aria-pressed={n === 2} onClick={() => setN(2)}>
                  na druhou
                </button>
                <button type="button" aria-pressed={n === 3} onClick={() => setN(3)}>
                  na třetí
                </button>
              </div>
              {cislo.trim().startsWith('-') && (
                <label class="km-zaskrt">
                  <input type="checkbox" checked={bezZavorky} onChange={(e) => setBezZavorky((e.target as HTMLInputElement).checked)} /> bez závorky (−3²)
                </label>
              )}
            </div>
          </>
        )}
        {rezim === 'odmocnina' && (
          <>
            <div class="km-pole">
              <label for="km-odm">Číslo pod odmocninou</label>
              <input id="km-odm" class="input" value={odm} onInput={(e) => setOdm((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahled}</div>
            </div>
            <div class="km-pole km-uzke">
              <label for="km-zaokr">Když nevyjde přesně</label>
              <select id="km-zaokr" class="input" value={zaokr} onChange={(e) => setZaokr((e.target as HTMLSelectElement).value)}>
                <option value="mezi">jen mezi kterými čísly leží</option>
                <option value="0">zaokrouhlit na celé číslo</option>
                <option value="1">zaokrouhlit na desetiny</option>
                <option value="2">zaokrouhlit na setiny</option>
              </select>
            </div>
          </>
        )}
        {rezim === 'priklad' && (
          <div class="km-pole km-siroke">
            <label for="km-priklad">Příklad</label>
            <input id="km-priklad" class="input" value={priklad} onInput={(e) => setPriklad((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
            <div class="nahled">{nahled}</div>
          </div>
        )}
        <button class="btn btn-primary km-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'priklad' ? (
          <>
            Mocninu piš jako <code>3^2</code>, odmocninu jako <code>√49</code> nebo <code>sqrt(49)</code>, odmocninu ze součtu se závorkou: <code>√(9 + 16)</code>. Násobení <code>*</code>, dělení <code>:</code>, desetinná čárka <code>0,5</code>, zlomek <code>2/3</code>.
          </>
        ) : (
          <>
            Piš celé číslo (<code>12</code>, <code>-3</code>), desetinné číslo s čárkou (<code>0,25</code>), zlomek (<code>2/3</code>) nebo smíšené číslo (<code>1 1/2</code>).
          </>
        )}
      </p>
      {rezim === 'priklad' && (
        <div class="km-ukazky" role="group" aria-label="Ukázkové příklady">
          {UKAZKY.map((s) => (
            <button
              key={s}
              type="button"
              class="chip km-ukazka"
              onClick={() => {
                setPriklad(s);
                spocitej('priklad', s);
              }}
            >
              {s.replace(/-/g, '−').replace(/\^2/g, '²').replace(/\^3/g, '³')}
            </button>
          ))}
        </div>
      )}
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
        .km-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .km-pole { flex: 1 1 200px; min-width: 0; }
        .km-uzke { flex: 0 1 auto; }
        .km-siroke { flex: 1 1 260px; }
        .km-pole label, .km-stitek { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .km-zaskrt { display: flex !important; align-items: center; gap: 6px; font-weight: 400 !important; margin-top: 8px; }
        .km-btn { margin-top: 28px; }
        .km-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .km-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .km-pole, .km-uzke { flex-basis: 100%; }
          .km-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
