import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { jeReseniPostup, prectiSoustavu, resSoustavu, texZadani, type MetodaS } from '../lib/soustavy';
import { precti } from '../lib/zlomky';
import { ChybaM } from '../lib/mnohocleny';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import type { ReseniZobrazeni } from '../lib/priklad';

type Rezim = 'vyresit' | 'dosadit';

const METODY: [MetodaS, string][] = [
  ['dosazovaci', 'Dosazovací'],
  ['scitaci', 'Sčítací'],
  ['srovnavaci', 'Srovnávací'],
  ['graficka', 'Grafická'],
];

const UKAZKY: [string, string][] = [
  ['2x + y = 1', 'x - 2y = 8'],
  ['4x + 3y = -1', '5x + 2y = 4'],
  ['3x - 2y = 2', '7x + 3y = 43'],
  ['2(x - y) + 3 = x + 4', 'x/2 + y/3 = 3'],
  ['5x + 45 = y', '7x + 3 = y'],
  ['2x + 3y = 4', '4x + 6y = 9'],
  ['y = 2x - 1', '4x - 2y = 2'],
];

const POPISY: Record<Rezim, string> = {
  vyresit:
    'Zadej dvě lineární rovnice se dvěma neznámými a vyber metodu. Kalkulačka rovnice upraví na základní tvar, soustavu vyřeší krok za krokem, u grafické metody nakreslí obě přímky a nakonec udělá zkoušku. Pozná i soustavu bez řešení a s nekonečně mnoha řešeními.',
  dosadit: 'Zadej soustavu a dvojici čísel. Kalkulačka je dosadí do obou rovnic a zjistí, jestli je dvojice řešením.',
};

function nahled(a: string, b: string): string | null {
  try {
    return texZadani(prectiSoustavu(a, b));
  } catch {
    return null;
  }
}

/** Kalkulačka k tématu 2.55: soustava dvou lineárních rovnic čtyřmi metodami s postupem, dosazení dvojice. */
export default function KalkulackaSoustavy() {
  const [rezim, setRezim] = useState<Rezim>('vyresit');
  const [r1, setR1] = useState(UKAZKY[0][0]);
  const [r2, setR2] = useState(UKAZKY[0][1]);
  const [metoda, setMetoda] = useState<MetodaS>('dosazovaci');
  const [dx, setDx] = useState('2');
  const [dy, setDy] = useState('-3');
  const [vysl, setVysl] = useState<ReseniZobrazeni | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(rz = rezim, a = r1, b = r2, m = metoda) {
    setVysl(null);
    try {
      if (!a.trim() || !b.trim()) throw new ChybaV('Napiš obě rovnice, třeba 2x + y = 1 a x - 2y = 8.');
      const S = prectiSoustavu(a, b);
      if (rz === 'vyresit') setVysl(resSoustavu(S, m));
      else {
        const px = precti(dx.replace(/^\s*[a-z]\s*=\s*/, ''));
        const py = precti(dy.replace(/^\s*[a-z]\s*=\s*/, ''));
        if (!px || !py) throw new ChybaV(`Napiš čísla pro ${S.nez[0]} i ${S.nez[1]}, třeba 2 a -3.`);
        setVysl(jeReseniPostup(S, px.hodnota, py.hodnota));
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const t = r1.trim() && r2.trim() ? nahled(r1, r2) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Soustava dvou rovnic</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['vyresit', 'Vyřešit'],
              ['dosadit', 'Dosadit dvojici'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button
              key={k}
              type="button"
              aria-pressed={rezim === k}
              onClick={() => {
                setRezim(k);
                setVysl(null);
                setChyba('');
              }}
            >
              {text}
            </button>
          ))}
        </div>
      </div>
      <p class="ks-popis">{POPISY[rezim]}</p>
      <form
        class="ks-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="ks-pole">
          <label for="ks-r1">První rovnice</label>
          <input id="ks-r1" class="input" value={r1} onInput={(e) => setR1((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
        </div>
        <div class="ks-pole">
          <label for="ks-r2">Druhá rovnice</label>
          <input id="ks-r2" class="input" value={r2} onInput={(e) => setR2((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
        </div>
        {rezim === 'dosadit' && (
          <div class="ks-dvojice">
            <div class="ks-pole ks-male">
              <label for="ks-x">x</label>
              <input id="ks-x" class="input" value={dx} onInput={(e) => setDx((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
            </div>
            <div class="ks-pole ks-male">
              <label for="ks-y">y</label>
              <input id="ks-y" class="input" value={dy} onInput={(e) => setDy((e.target as HTMLInputElement).value)} autoComplete="off" spellcheck={false} />
            </div>
          </div>
        )}
        <div class="nahled ks-nahled">{r1.trim() && r2.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        {rezim === 'vyresit' && (
          <div class="ks-metoda">
            <span>Metoda:</span>
            <div class="seg ks-seg" role="group" aria-label="Metoda řešení">
              {METODY.map(([m, text]) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={metoda === m}
                  onClick={() => {
                    setMetoda(m);
                    if (vysl) spocitej(rezim, r1, r2, m);
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}
        <button class="btn btn-primary" type="submit">
          {rezim === 'vyresit' ? 'Vyřešit' : 'Dosadit'}
        </button>
      </form>
      <p class="napoveda-vstupu">
        Neznámé piš malými písmeny, třeba <code>x</code> a <code>y</code>. Násobení můžeš vynechat (<code>2(x - y)</code>), zlomek piš lomítkem (<code>x/2</code>), desetinnou čárku čárkou nebo tečkou.
      </p>
      {rezim === 'vyresit' && (
        <div class="ks-ukazky" role="group" aria-label="Ukázky">
          {UKAZKY.map(([a, b]) => (
            <button
              key={a + b}
              type="button"
              class="chip ks-ukazka"
              onClick={() => {
                setR1(a);
                setR2(b);
                spocitej(rezim, a, b, metoda);
              }}
            >
              <Tex t={(nahled(a, b) ?? `${a},\\ ${b}`).replace(/\\begin\{aligned\} | \\end\{aligned\}/g, '').replace(/ &=/g, ' =').replace(' \\\\ ', ',\\; ')} />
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
        .ks-popis { margin: 0 0 10px; color: var(--ink-2); }
        .ks-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .ks-pole { flex: 1 1 200px; min-width: 0; }
        .ks-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .ks-dvojice { display: flex; gap: 12px; flex: 1 1 200px; }
        .ks-male { flex: 1 1 80px; }
        .ks-nahled { flex-basis: 100%; overflow-x: auto; }
        .ks-metoda { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; flex-basis: 100%; }
        .ks-metoda > span { font-weight: 600; font-size: .9rem; color: var(--ink-2); }
        .ks-metoda { min-width: 0; }
        .ks-metoda .seg { max-width: 100%; min-width: 0; }
        @media (max-width: 640px) {
          .seg.ks-seg { grid-auto-flow: row; grid-template-columns: repeat(2, 1fr); }
          .ks-metoda > span { flex-basis: 100%; }
        }
        .ks-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .ks-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
      `}</style>
    </div>
  );
}
