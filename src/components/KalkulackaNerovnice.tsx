import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { jeReseniPostup, prectiNerovnici, resNerovnici, texNerovnice, type Obor } from '../lib/nerovnice';
import { ChybaM } from '../lib/mnohocleny';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import type { ReseniZobrazeni } from '../lib/priklad';

type Rezim = 'nerovnice' | 'dosazeni';

const UKAZKY: Record<Rezim, string[]> = {
  nerovnice: ['3x - 2 < x + 4', '5 - 3x >= 11', '2(x + 3) > 10', '(x - 3)/2 - (x + 1)/4 > 1', '1,5x + 1 <= x/3', '(x + 2)^2 > x^2 + 8', '3(2x + 8) >= 2(3x - 7)', '3(2x - 8) >= 2(3x - 7)'],
  dosazeni: ['2x - 1 < 5 | 3', '2x - 1 <= 5 | 3', '5 - 3x >= 11 | -3', 'x/2 + 1 > x | 1'],
};

const POPISY: Record<Rezim, string> = {
  nerovnice:
    'Zadej lineární nerovnici s jednou neznámou. Kalkulačka ji vyřeší ekvivalentními úpravami, ukáže, kdy se obrací znak, nakreslí řešení na číselné ose, zapíše ho intervalem a ověří dosazením. V oboru přirozených nebo celých čísel vypíše čísla, která nerovnici řeší.',
  dosazeni: 'Zadej nerovnici a číslo. Kalkulačka ho dosadí zvlášť do levé a zvlášť do pravé strany a porovná je.',
};

const OBORY: [Obor, string][] = [
  ['R', 'reálná čísla'],
  ['Z', 'celá čísla'],
  ['N', 'přirozená čísla'],
];

function nahled(s: string): string | null {
  try {
    return texNerovnice(prectiNerovnici(s));
  } catch {
    return null;
  }
}

/** Kalkulačka k tématu 2.54: řešení lineární nerovnice s postupem a číselnou osou, dosazení čísla. */
export default function KalkulackaNerovnice() {
  const [rezim, setRezim] = useState<Rezim>('nerovnice');
  const [zapis, setZapis] = useState(UKAZKY.nerovnice[0]);
  const [cislo, setCislo] = useState('');
  const [obor, setObor] = useState<Obor>('R');
  const [vysl, setVysl] = useState<ReseniZobrazeni | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, z = zapis, c = cislo, o = obor) {
    setVysl(null);
    try {
      if (!z.trim()) throw new ChybaV('Napiš nerovnici, třeba 3x - 2 < x + 4.');
      if (r === 'nerovnice') setVysl(resNerovnici(z, { obor: o, zkouska: true }));
      else {
        if (!c.trim()) throw new ChybaV('Napiš číslo, které chceš dosadit.');
        setVysl(jeReseniPostup(z, c.replace(/^\s*[a-zA-Z]\s*=\s*/, '')));
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function prepni(r: Rezim) {
    setRezim(r);
    const [z, c] = UKAZKY[r][0].split(' | ');
    setZapis(z);
    setCislo(c ?? '');
    setVysl(null);
    setChyba('');
  }

  const t = zapis.trim() ? nahled(zapis) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Nerovnice</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['nerovnice', 'Vyřešit'],
              ['dosazeni', 'Dosadit číslo'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => prepni(k)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <p class="kn-popis">{POPISY[rezim]}</p>
      <form
        class="kn-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="kn-pole">
          <label for="kn-zapis">Nerovnice</label>
          <input id="kn-zapis" class="input" value={zapis} onInput={(e) => setZapis((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{zapis.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        {rezim === 'dosazeni' && (
          <div class="kn-pole kn-male">
            <label for="kn-cislo">Číslo</label>
            <input id="kn-cislo" class="input" value={cislo} onInput={(e) => setCislo((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          </div>
        )}
        <button class="btn btn-primary kn-btn" type="submit">
          {rezim === 'nerovnice' ? 'Vyřešit' : 'Dosadit'}
        </button>
      </form>
      {rezim === 'nerovnice' && (
        <div class="kn-obor">
          <span>Řeš v oboru:</span>
          <div class="seg" role="group" aria-label="Číselný obor">
            {OBORY.map(([o, text]) => (
              <button
                key={o}
                type="button"
                aria-pressed={obor === o}
                onClick={() => {
                  setObor(o);
                  if (vysl) spocitej(rezim, zapis, cislo, o);
                }}
              >
                {text}
              </button>
            ))}
          </div>
        </div>
      )}
      <p class="napoveda-vstupu">
        Znak ≤ piš jako <code>&lt;=</code>, znak ≥ jako <code>&gt;=</code>. Násobení můžeš vynechat (<code>2(x + 3)</code>), zlomek piš lomítkem (<code>x/2</code>), mocninu stříškou (<code>x^2</code>), desetinnou čárku čárkou nebo tečkou.
      </p>
      <div class="kn-ukazky" role="group" aria-label="Ukázky">
        {UKAZKY[rezim].map((x) => {
          const [z, c] = x.split(' | ');
          return (
            <button
              key={x}
              type="button"
              class="chip kn-ukazka"
              onClick={() => {
                setZapis(z);
                setCislo(c ?? '');
                spocitej(rezim, z, c ?? '', obor);
              }}
            >
              <Tex t={(nahled(z) ?? z) + (c ? `\\quad (x = ${c.replace('-', '-')})` : '')} />
            </button>
          );
        })}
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
        .kn-popis { margin: 0 0 10px; color: var(--ink-2); }
        .kn-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kn-pole { flex: 3 1 220px; min-width: 0; }
        .kn-male { flex: 1 1 90px; }
        .kn-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kn-btn { margin-top: 28px; }
        .kn-obor { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin: 8px 0 4px; }
        .kn-obor > span { font-weight: 600; font-size: .9rem; color: var(--ink-2); }
        .kn-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kn-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kn-pole { flex-basis: 100%; }
          .kn-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
