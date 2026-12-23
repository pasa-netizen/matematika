import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { nahledL, resLomRovnici, smyslLom, upravLom } from '../lib/lomene-vyrazy';
import { ChybaM } from '../lib/mnohocleny';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import type { ReseniZobrazeni } from '../lib/priklad';

type Rezim = 'uprav' | 'smysl' | 'rovnice';

const UKAZKY: Record<Rezim, string[]> = {
  uprav: ['(3x + 6)/(x^2 + 2x)', '(x^2 - 9)/(x^2 + 6x + 9)', '5/(x - 3) - (2x + 6)/(x^2 - 9)', 'r/(r + 2) - 3/r', '(x + 1)/(4x) : (x^2 - 1)/(6x^2)', '(3 - x)/(x - 3)', '15xy/(6x^2y^2)'],
  smysl: ['(x + 2)/((x - 1)(x + 4))', '5/(x^2 - 9)', '(a + 1)/(2a^2 - 6a)', '1/(x^2 + 4)', '4x/(x - y)'],
  rovnice: ['1/x + 1/3 = 5/6', '5/(3u - 2) = 3/(2u)', '2/(p + 2) + 4/(p - 2) = (p - 1)/(p^2 - 4)', 'x/(x - 2) = 2/(x - 2) + 3', '30/(v + 3) = 18/(v - 3)', '(9x + 3)/(3x + 1) = 3'],
};
const POPISY: Record<Rezim, string> = {
  uprav: 'Zadej lomený výraz nebo součet, rozdíl, součin či podíl lomených výrazů. Kalkulačka určí podmínky, výraz upraví a výsledek ověří dosazením.',
  smysl: 'Zadej lomený výraz. Kalkulačka najde čísla, pro která nemá smysl, protože by se dělilo nulou.',
  rovnice: 'Zadej rovnici, ve které je neznámá i ve jmenovateli. Kalkulačka určí podmínky, odstraní zlomky, porovná výsledek s podmínkami a udělá zkoušku.',
};
const TLACITKO: Record<Rezim, string> = { uprav: 'Upravit', smysl: 'Najít podmínky', rovnice: 'Vyřešit' };

/** Kalkulačka k tématu 2.56: úprava lomeného výrazu, podmínky a rovnice s neznámou ve jmenovateli, vše s postupem. */
export default function KalkulackaLomene() {
  const [rezim, setRezim] = useState<Rezim>('uprav');
  const [zapis, setZapis] = useState(UKAZKY.uprav[0]);
  const [vysl, setVysl] = useState<ReseniZobrazeni | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, z = zapis) {
    setVysl(null);
    try {
      if (!z.trim()) throw new ChybaV(r === 'rovnice' ? 'Napiš rovnici, třeba 6/x = 2.' : 'Napiš výraz, třeba (x + 3)/(x - 2).');
      if (r !== 'rovnice' && z.includes('=')) throw new ChybaV('Tohle je rovnice. Přepni nahoře na Rovnici.');
      if (r === 'rovnice' && !z.includes('=')) throw new ChybaV('Rovnice musí mít rovnítko, třeba 6/x = 2. Výraz bez rovnítka uprav v části Úprava.');
      setVysl(r === 'uprav' ? upravLom(z, { zkouska: true }) : r === 'smysl' ? smyslLom(z) : resLomRovnici(z, { zkouska: true }));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }
  function prepni(r: Rezim) {
    setRezim(r);
    setZapis(UKAZKY[r][0]);
    setVysl(null);
    setChyba('');
  }
  const t = zapis.trim() ? nahledL(zapis) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Lomené výrazy a rovnice</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['uprav', 'Úprava'],
              ['smysl', 'Podmínky'],
              ['rovnice', 'Rovnice'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => prepni(k)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <p class="klo-popis">{POPISY[rezim]}</p>
      <form
        class="klo-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="klo-pole">
          <label for="klo-zapis">{rezim === 'rovnice' ? 'Rovnice' : 'Lomený výraz'}</label>
          <input id="klo-zapis" class="input" value={zapis} onInput={(e) => setZapis((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled klo-nahled">{zapis.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        <button class="btn btn-primary klo-btn" type="submit">
          {TLACITKO[rezim]}
        </button>
      </form>
      <p class="napoveda-vstupu">
        Zlomkovou čáru piš lomítkem. Čitatele i jmenovatele s více členy dej do závorky: <code>(x + 3)/(x - 2)</code>, ale i <code>1/(2x)</code>. Dělení dvou zlomků piš dvojtečkou, mocninu stříškou (<code>x^2</code>), násobení můžeš vynechat.
      </p>
      <div class="klo-ukazky" role="group" aria-label="Ukázky">
        {UKAZKY[rezim].map((z) => (
          <button
            key={z}
            type="button"
            class="chip klo-ukazka"
            onClick={() => {
              setZapis(z);
              spocitej(rezim, z);
            }}
          >
            <Tex t={nahledL(z) ?? z} />
          </button>
        ))}
      </div>
      {chyba && (
        <div class="fb fb-spatne" role="alert">
          <TextSMat text={chyba} />
        </div>
      )}
      {vysl && (
        <div class="klo-vysledek" aria-live="polite">
          <Postup reseni={vysl} />
        </div>
      )}
      <style>{`
        .klo-popis { margin: 0 0 10px; color: var(--ink-2); }
        .klo-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .klo-pole { flex: 3 1 220px; min-width: 0; }
        .klo-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .klo-nahled { overflow-x: auto; overflow-y: hidden; padding: 4px 0; }
        .klo-btn { margin-top: 28px; }
        .klo-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .klo-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 44px; max-width: 100%; overflow-x: auto; overflow-y: hidden; }
        .klo-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .klo-pole { flex-basis: 100%; }
          .klo-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
