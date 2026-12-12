import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { ChybaM, nahledMn } from '../lib/mnohocleny';
import { rozlozPostup, vzorecPostup, zpametiPostup, type ReseniR } from '../lib/rozklad';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';

type Rezim = 'rozloz' | 'vzorec' | 'zpameti';

const UKAZKY: Record<Rezim, string[]> = {
  rozloz: ['12x^2 - 8x', 'x^2y + xy - xy^2', 'x(m + n) - y(m + n)', 'ax + ay + 3x + 3y', 'x^2 - 25', '64 - 16y + y^2', '2x^2 - 18', '9x^2 + 6x + 4'],
  vzorec: ['(3x + 2)^2', '(x - 5)^2', '(2a - 3b)^2', '(5 + z)(z - 5)', '(x + 1)(x + 2)'],
  zpameti: ['35 * 101 - 35', '13 * 67 - 3 * 67', '12^2', '99^2', '51 * 49', '47^2 - 43^2'],
};

const POPISY: Record<Rezim, string> = {
  rozloz: 'Kalkulačka vytkne, co mají všechny členy společné, a pak zkusí vzorce a postupné vytýkání, dokud jde něco rozložit. Když rozložit nejde, vysvětlí proč.',
  vzorec: 'Zadej druhou mocninu dvojčlenu, třeba (3x + 2)^2, nebo součin součtu a rozdílu, třeba (x + 5)(x - 5). Kalkulačka použije vzorec a ukáže i kontrolu roznásobením.',
  zpameti: 'Zadej výpočet s čísly, který jde zjednodušit vytýkáním (35 * 101 - 35) nebo vzorcem (12^2, 51 * 49, 47^2 - 43^2).',
};

/** Kalkulačka k tématu 2.51: rozklad na součin, úprava podle vzorců a počítání zpaměti, vše s postupem. */
export default function KalkulackaRozklad() {
  const [rezim, setRezim] = useState<Rezim>('rozloz');
  const [vyraz, setVyraz] = useState(UKAZKY.rozloz[0]);
  const [vysl, setVysl] = useState<ReseniR | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, v = vyraz) {
    setVysl(null);
    try {
      if (!v.trim()) throw new ChybaV('Napiš výraz, třeba 12x^2 - 8x.');
      if (r === 'rozloz') setVysl(rozlozPostup(v, { zkouska: true }));
      else if (r === 'vzorec') setVysl(vzorecPostup(v, { zkouska: true }));
      else setVysl(zpametiPostup(v));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function prepni(r: Rezim) {
    setRezim(r);
    setVyraz(UKAZKY[r][0]);
    setVysl(null);
    setChyba('');
  }

  const t = vyraz.trim() ? nahledMn(vyraz) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Vytýkání a vzorce</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['rozloz', 'Rozložit'],
              ['vzorec', 'Vzorec'],
              ['zpameti', 'Zpaměti'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => prepni(k)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <p class="kr-popis">{POPISY[rezim]}</p>
      <form
        class="kr-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kr-pole">
          <label for="kr-vyraz">{rezim === 'zpameti' ? 'Výpočet' : 'Výraz'}</label>
          <input id="kr-vyraz" class="input" value={vyraz} onInput={(e) => setVyraz((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{vyraz.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        <button class="btn btn-primary kr-btn" type="submit">
          {rezim === 'rozloz' ? 'Rozložit' : rezim === 'vzorec' ? 'Upravit' : 'Spočítat'}
        </button>
      </form>
      <p class="napoveda-vstupu">
        Proměnné piš malými písmeny, mocninu se stříškou: <code>x^2</code>. Násobení můžeš vynechat (<code>2x(x + 3)</code>) nebo psát <code>*</code>. Koeficienty piš jako celá čísla.
      </p>
      <div class="kr-ukazky" role="group" aria-label="Ukázky">
        {UKAZKY[rezim].map((x) => (
          <button
            key={x}
            type="button"
            class="chip kr-ukazka"
            onClick={() => {
              setVyraz(x);
              spocitej(rezim, x);
            }}
          >
            <Tex t={nahledMn(x) ?? x} />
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
        .kr-popis { margin: 0 0 10px; color: var(--ink-2); }
        .kr-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kr-pole { flex: 3 1 240px; min-width: 0; }
        .kr-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kr-btn { margin-top: 28px; }
        .kr-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kr-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kr-pole { flex-basis: 100%; }
          .kr-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
