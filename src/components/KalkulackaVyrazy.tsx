import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { ChybaV, hodnotaPostup, nahledV, prectiVyraz, promenne, rovnostPostup, tabulkaPostup, type ReseniV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';

type Rezim = 'hodnota' | 'tabulka' | 'rovnost';

const UKAZKY: Record<Rezim, { vyraz: string; hodnoty?: string; b?: string }[]> = {
  hodnota: [
    { vyraz: '3a + 5', hodnoty: 'a = 4' },
    { vyraz: '-2x^2 + 3x', hodnoty: 'x = -3' },
    { vyraz: '3c - 2d', hodnoty: 'c = 2; d = -1' },
    { vyraz: '(a + b)/2', hodnoty: 'a = 3; b = 1/2' },
    { vyraz: '1,8t + 32', hodnoty: 't = 25' },
  ],
  tabulka: [
    { vyraz: '5 + 2u', hodnoty: '-2; -1; 0; 2; 3' },
    { vyraz: 'x^2 - 1', hodnoty: '-3; 0; 1/2; 3' },
  ],
  rovnost: [
    { vyraz: '3n - 2', b: 'n + (n - 1) + (n - 1)', hodnoty: '1; 2; 10' },
    { vyraz: '2x^2', b: '(2x)^2', hodnoty: '1; 3' },
    { vyraz: '(a + b)/2', b: 'a/2 + b', hodnoty: '2; 4' },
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
  return out;
}

/** Kalkulačka k tématu 2.49: hodnota výrazu dosazením, tabulka hodnot, porovnání dvou výrazů. */
export default function KalkulackaVyrazy() {
  const [rezim, setRezim] = useState<Rezim>('hodnota');
  const [vyraz, setVyraz] = useState('3a + 5');
  const [b, setB] = useState('n + (n - 1) + (n - 1)');
  const [hodnoty, setHodnoty] = useState('a = 4');
  const [vysl, setVysl] = useState<ReseniV | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, v = vyraz, h = hodnoty, bb = b) {
    setVysl(null);
    try {
      const u = prectiVyraz(v);
      const pr = promenne(u);
      if (r === 'hodnota') {
        if (!pr.length) throw new ChybaV('Ve výrazu není žádná proměnná. Napiš třeba 3a + 5.');
        setVysl(hodnotaPostup(u, prectiPrirazeni(h, pr)));
      } else if (r === 'tabulka') {
        if (pr.length !== 1) throw new ChybaV('Pro tabulku napiš výraz s jednou proměnnou, třeba 2x + 1.');
        const xs = h.split(/[;\n]/).map((c) => c.trim().replace(/^[a-z]\s*=\s*/, '')).filter(Boolean);
        if (!xs.length || xs.length > 8) throw new ChybaV('Napiš 1 až 8 čísel oddělených středníkem, třeba -2; 0; 3.');
        const t = tabulkaPostup(v, pr[0], xs);
        setVysl({ ...t, zaverTex: t.tabulkaTex });
      } else {
        const xs = h.split(/[;\n]/).map((c) => c.trim()).filter(Boolean);
        if (!xs.length || xs.length > 6) throw new ChybaV('Napiš 1 až 6 čísel oddělených středníkem, třeba 1; 2; 10.');
        setVysl(rovnostPostup(v, bb, xs));
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function prepni(r: Rezim) {
    setRezim(r);
    const x = UKAZKY[r][0];
    setVyraz(x.vyraz);
    setHodnoty(x.hodnoty ?? '');
    if (x.b) setB(x.b);
    setVysl(null);
    setChyba('');
  }

  const t = vyraz.trim() ? nahledV(vyraz) : null;
  const tb = b.trim() ? nahledV(b) : null;
  const stitekHodnot = rezim === 'hodnota' ? 'Hodnoty proměnných' : rezim === 'tabulka' ? 'Čísla do tabulky' : 'Čísla, která dosadíš';

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Výrazy s proměnnou</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['hodnota', 'Hodnota'],
              ['tabulka', 'Tabulka'],
              ['rovnost', 'Porovnání'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => prepni(k)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <form
        class="kv-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kv-pole">
          <label for="kv-vyraz">{rezim === 'rovnost' ? 'První výraz' : 'Výraz'}</label>
          <input id="kv-vyraz" class="input" value={vyraz} onInput={(e) => setVyraz((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{vyraz.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        {rezim === 'rovnost' && (
          <div class="kv-pole">
            <label for="kv-b">Druhý výraz</label>
            <input id="kv-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
            <div class="nahled">{b.trim() ? tb ? <Tex t={tb} /> : <span class="spatny-zapis">?</span> : null}</div>
          </div>
        )}
        <div class="kv-pole">
          <label for="kv-hodnoty">{stitekHodnot}</label>
          <input id="kv-hodnoty" class="input" value={hodnoty} onInput={(e) => setHodnoty((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
        </div>
        <button class="btn btn-primary kv-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Proměnné piš malými písmeny. Násobení můžeš vynechat (<code>3a</code>, <code>2(x + 1)</code>) nebo psát <code>*</code>, dělení <code>:</code> nebo <code>/</code>, mocninu <code>x^2</code>. {rezim === 'hodnota' ? (
          <>
            Hodnoty odděl středníkem: <code>a = 4; b = -1</code>. Desetinná čárka <code>0,5</code>, zlomek <code>1/2</code>.
          </>
        ) : (
          <>
            Čísla odděl středníkem: <code>-2; 0; 3</code>.
          </>
        )}
      </p>
      <div class="kv-ukazky" role="group" aria-label="Ukázky">
        {UKAZKY[rezim].map((x) => (
          <button
            key={x.vyraz + (x.b ?? '')}
            type="button"
            class="chip kv-ukazka"
            onClick={() => {
              setVyraz(x.vyraz);
              setHodnoty(x.hodnoty ?? '');
              if (x.b) setB(x.b);
              spocitej(rezim, x.vyraz, x.hodnoty ?? '', x.b ?? b);
            }}
          >
            <Tex t={x.b ? `${nahledV(x.vyraz)} \\;?\\; ${nahledV(x.b)}` : nahledV(x.vyraz) ?? x.vyraz} />
            {rezim === 'hodnota' && x.hodnoty && <span class="kv-pro"> pro {x.hodnoty.replace(/-/g, '−')}</span>}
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
        .kv-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kv-pole { flex: 1 1 200px; min-width: 0; }
        .kv-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kv-btn { margin-top: 28px; }
        .kv-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kv-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kv-pro { color: var(--ink-2); }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kv-pole { flex-basis: 100%; }
          .kv-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
