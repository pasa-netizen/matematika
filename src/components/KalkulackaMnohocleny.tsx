import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { ChybaM, hodnotaMnPostup, nahledMn, prectiMn, upravPostup, type ReseniM } from '../lib/mnohocleny';
import { ChybaV, promenne } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';

type Rezim = 'uprav' | 'hodnota';

const UKAZKY: Record<Rezim, { vyraz: string; hodnoty?: string }[]> = {
  uprav: [
    { vyraz: '(2x^2 - x + 4) - (x^2 - 2x + 2)' },
    { vyraz: '2x(3x + 4)' },
    { vyraz: '(x + 2)(x - 1)' },
    { vyraz: '(12x^3 - 8x^2 + 12x) : 4x' },
    { vyraz: '(-2a^2b)^3' },
    { vyraz: '3(4 + x) - 2x + 8(x + 2)' },
    { vyraz: '(3x + 4y)(2x + 5y)' },
  ],
  hodnota: [
    { vyraz: 'a^7 : a^4 * a', hodnoty: 'a = -2' },
    { vyraz: '(x + 3)(x - 3) - x^2', hodnoty: 'x = 125' },
    { vyraz: '(2a^2b)^2 : 4a^3b', hodnoty: 'a = 3; b = -1' },
  ],
};

/** Hodnoty „a = 4; b = -1“ (nebo jen „4“ u jedné proměnné). */
function prectiPrirazeni(s: string, prom: string[]): Record<string, string> {
  const out: Record<string, string> = {};
  const casti = s.split(/[;\n]/).map((c) => c.trim()).filter(Boolean);
  for (const c of casti) {
    const m = c.match(/^([a-z])\s*=\s*(.+)$/);
    if (m) out[m[1]] = m[2].trim();
    else if (prom.length === 1 && casti.length === 1) out[prom[0]] = c;
    else throw new ChybaV(`Hodnotě „${c}“ nerozumím. Piš třeba a = 4; b = -1.`);
  }
  for (const p of prom) if (!out[p]) throw new ChybaV(`Chybí hodnota proměnné ${p}.`);
  return out;
}

/** Kalkulačka k tématu 2.50: úprava výrazu s mnohočleny s postupem a zkouškou, hodnota po zjednodušení. */
export default function KalkulackaMnohocleny() {
  const [rezim, setRezim] = useState<Rezim>('uprav');
  const [vyraz, setVyraz] = useState(UKAZKY.uprav[0].vyraz);
  const [hodnoty, setHodnoty] = useState('');
  const [vysl, setVysl] = useState<ReseniM | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, v = vyraz, h = hodnoty) {
    setVysl(null);
    try {
      if (!v.trim()) throw new ChybaV('Napiš výraz, třeba (x + 2)(x - 1).');
      if (r === 'uprav') setVysl(upravPostup(v, { zkouska: true }));
      else {
        const pr = promenne(prectiMn(v));
        if (!pr.length) throw new ChybaV('Ve výrazu není žádná proměnná.');
        setVysl(hodnotaMnPostup(v, prectiPrirazeni(h, pr)));
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function prepni(r: Rezim) {
    setRezim(r);
    setVyraz(UKAZKY[r][0].vyraz);
    setHodnoty(UKAZKY[r][0].hodnoty ?? '');
    setVysl(null);
    setChyba('');
  }

  const t = vyraz.trim() ? nahledMn(vyraz) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Mnohočleny</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['uprav', 'Upravit'],
              ['hodnota', 'Hodnota'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => prepni(k)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <form
        class="km-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="km-pole">
          <label for="km-vyraz">Výraz</label>
          <input id="km-vyraz" class="input" value={vyraz} onInput={(e) => setVyraz((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{vyraz.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        {rezim === 'hodnota' && (
          <div class="km-pole km-uzke">
            <label for="km-hodnoty">Hodnoty proměnných</label>
            <input id="km-hodnoty" class="input" value={hodnoty} onInput={(e) => setHodnoty((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          </div>
        )}
        <button class="btn btn-primary km-btn" type="submit">
          {rezim === 'uprav' ? 'Upravit' : 'Vypočítat'}
        </button>
      </form>
      <p class="napoveda-vstupu">
        Proměnné piš malými písmeny, mocninu se stříškou: <code>x^2</code>, <code>a^10</code>. Násobení můžeš vynechat (<code>2x(3x + 4)</code>) nebo psát <code>*</code>. Dělení jednočlenem piš <code>: 4x</code> nebo zlomkem <code>/(4x)</code>. Závorky můžou být i hranaté a složené.
        {rezim === 'hodnota' && (
          <>
            {' '}
            Hodnoty odděl středníkem: <code>a = 3; b = -1</code>.
          </>
        )}
      </p>
      <div class="km-ukazky" role="group" aria-label="Ukázky">
        {UKAZKY[rezim].map((x) => (
          <button
            key={x.vyraz}
            type="button"
            class="chip km-ukazka"
            onClick={() => {
              setVyraz(x.vyraz);
              setHodnoty(x.hodnoty ?? '');
              spocitej(rezim, x.vyraz, x.hodnoty ?? '');
            }}
          >
            <Tex t={nahledMn(x.vyraz) ?? x.vyraz} />
            {x.hodnoty && <span class="km-pro"> pro {x.hodnoty.replace(/-/g, '−')}</span>}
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
        .km-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .km-pole { flex: 3 1 240px; min-width: 0; }
        .km-uzke { flex: 1 1 160px; }
        .km-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .km-btn { margin-top: 28px; }
        .km-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .km-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .km-pro { color: var(--ink-2); }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .km-pole { flex-basis: 100%; }
          .km-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
