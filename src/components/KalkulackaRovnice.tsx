import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { jeKorenPostup, nahledVzorec, resRovnici, vzorecPostup } from '../lib/rovnice';
import { ChybaM } from '../lib/mnohocleny';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import type { ReseniZobrazeni } from '../lib/priklad';

type Rezim = 'rovnice' | 'zkouska' | 'vzorec';

const UKAZKY: Record<Rezim, string[]> = {
  rovnice: ['4(x + 1) = 3x + 7', '5x - x + 2 = 3x + 12', '3 - (2x - 5) = x + 2', 'x/2 + x/3 = 10', '0,4x + 1,5 = 2,7', '(x + 3)^2 = x^2 + 21', '21 + 12x = 4(3x - 1) + 25', '2(x + 3) = 2x + 5'],
  zkouska: ['2x + 3 = 11 | 4', '3(x - 2) = x + 4 | 6', '5 - x = 2x - 7 | 3', 'x/3 + 1 = 2 | 3'],
  vzorec: ['s = vt | t', 'o = 2(a + b) | b', 'S = (a*v)/2 | v', 'c = 4h + 20 | h', 'o = 2πr | r', 'ρ = m/V | V', 'S = ((a + c)v)/2 | a'],
};

const POPISY: Record<Rezim, string> = {
  rovnice: 'Zadej lineární rovnici s jednou neznámou. Kalkulačka ji vyřeší ekvivalentními úpravami, každou úpravu napíše za svislou čáru a na konci udělá zkoušku. Pozná i rovnici, která nemá řešení, nebo kterou splní každé číslo.',
  zkouska: 'Zadej rovnici a číslo. Kalkulačka ho dosadí zvlášť do levé a zvlášť do pravé strany a porovná je.',
  vzorec: 'Zadej vzorec a veličinu, kterou z něj chceš vyjádřit. Když vyplníš i hodnoty ostatních veličin, kalkulačka je dosadí a výsledek vypočítá.',
};

/** Náhled rovnice: každá strana zvlášť. */
function nahledRovnice(s: string): string | null {
  const c = s.split('=');
  if (c.length !== 2) return c.length === 1 ? nahledVzorec(c[0]) : null;
  const l = nahledVzorec(c[0]);
  const p = c[1].trim() ? nahledVzorec(c[1]) : '';
  return l === null || p === null ? null : `${l} = ${p}`;
}

/** Hodnoty veličin: „o = 30, a = 6“ nebo „o = 30; a = 6“. */
function prectiHodnoty(s: string): Record<string, string> | undefined {
  if (!s.trim()) return undefined;
  const h: Record<string, string> = {};
  for (const cast of s.split(/;|,(?!\d)/)) {
    if (!cast.trim()) continue;
    const m = cast.trim().match(/^([a-zA-Zα-ω])\s*=\s*(-?\d+(?:[,.]\d+)?(?:\/\d+)?)$/);
    if (!m) throw new ChybaV(`Hodnotě „${cast.trim()}“ nerozumím. Piš třeba o = 30, a = 6.`);
    h[m[1]] = m[2];
  }
  return h;
}

/** Kalkulačka k tématu 2.52: řešení lineární rovnice, zkouška a vyjádření neznámé ze vzorce, vše s postupem. */
export default function KalkulackaRovnice() {
  const [rezim, setRezim] = useState<Rezim>('rovnice');
  const [zapis, setZapis] = useState(UKAZKY.rovnice[0]);
  const [druhe, setDruhe] = useState('');
  const [hodnoty, setHodnoty] = useState('');
  const [vysl, setVysl] = useState<(ReseniZobrazeni & { zaverTex?: string }) | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, z = zapis, d = druhe, h = hodnoty) {
    setVysl(null);
    try {
      if (!z.trim()) throw new ChybaV(r === 'vzorec' ? 'Napiš vzorec, třeba s = vt.' : 'Napiš rovnici, třeba 4(x + 1) = 3x + 7.');
      if (r === 'rovnice') setVysl(resRovnici(z, { zkouska: true }));
      else if (r === 'zkouska') {
        if (!d.trim()) throw new ChybaV('Napiš číslo, které chceš dosadit.');
        setVysl(jeKorenPostup(z, d.replace(/^\s*[a-zA-Z]\s*=\s*/, '')));
      } else {
        if (!d.trim()) throw new ChybaV('Napiš veličinu, kterou chceš ze vzorce vyjádřit, třeba t.');
        setVysl(vzorecPostup(z, d.trim(), prectiHodnoty(h)));
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  function prepni(r: Rezim) {
    setRezim(r);
    const [z, d] = UKAZKY[r][0].split(' | ');
    setZapis(z);
    setDruhe(d ?? '');
    setHodnoty('');
    setVysl(null);
    setChyba('');
  }

  const t = zapis.trim() ? nahledRovnice(zapis) : null;

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Rovnice a vzorce</h3>
        </div>
        <div class="seg" role="group" aria-label="Co počítat">
          {(
            [
              ['rovnice', 'Rovnice'],
              ['zkouska', 'Zkouška'],
              ['vzorec', 'Ze vzorce'],
            ] as [Rezim, string][]
          ).map(([k, text]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => prepni(k)}>
              {text}
            </button>
          ))}
        </div>
      </div>
      <p class="krv-popis">{POPISY[rezim]}</p>
      <form
        class="krv-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        <div class="krv-pole">
          <label for="krv-zapis">{rezim === 'vzorec' ? 'Vzorec' : 'Rovnice'}</label>
          <input id="krv-zapis" class="input" value={zapis} onInput={(e) => setZapis((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          <div class="nahled">{zapis.trim() ? t ? <Tex t={t} /> : <span class="spatny-zapis">?</span> : null}</div>
        </div>
        {rezim !== 'rovnice' && (
          <div class="krv-pole krv-male">
            <label for="krv-druhe">{rezim === 'vzorec' ? 'Vyjádři' : 'Číslo'}</label>
            <input id="krv-druhe" class="input" value={druhe} onInput={(e) => setDruhe((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          </div>
        )}
        {rezim === 'vzorec' && (
          <div class="krv-pole">
            <label for="krv-hodnoty">Hodnoty (nepovinné)</label>
            <input id="krv-hodnoty" class="input" value={hodnoty} placeholder="např. s = 120, v = 40" onInput={(e) => setHodnoty((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
          </div>
        )}
        <button class="btn btn-primary krv-btn" type="submit">
          {rezim === 'rovnice' ? 'Vyřešit' : rezim === 'zkouska' ? 'Dosadit' : 'Vyjádřit'}
        </button>
      </form>
      <p class="napoveda-vstupu">
        Násobení můžeš vynechat (<code>4(x + 1)</code>) nebo psát <code>*</code>, dělení a zlomek piš lomítkem (<code>x/2</code>), mocninu stříškou (<code>x^2</code>), desetinnou čárku čárkou nebo tečkou.
        {rezim === 'vzorec' && (
          <>
            {' '}
            Ve vzorcích smíš psát i velká písmena a řecká písmena <code>π</code> a <code>ρ</code>. Čitatel nebo jmenovatel s více členy dej do závorky: <code>S = ((a + c)v)/2</code>.
          </>
        )}
      </p>
      <div class="krv-ukazky" role="group" aria-label="Ukázky">
        {UKAZKY[rezim].map((x) => {
          const [z, d] = x.split(' | ');
          return (
            <button
              key={x}
              type="button"
              class="chip krv-ukazka"
              onClick={() => {
                setZapis(z);
                setDruhe(d ?? '');
                setHodnoty('');
                spocitej(rezim, z, d ?? '', '');
              }}
            >
              <Tex t={(nahledRovnice(z) ?? z) + (d ? (rezim === 'vzorec' ? `\\quad \\text{(vyjádři } ${d}\\text{)}` : `\\quad (x = ${d})`) : '')} />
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
        .krv-popis { margin: 0 0 10px; color: var(--ink-2); }
        .krv-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .krv-pole { flex: 3 1 220px; min-width: 0; }
        .krv-male { flex: 1 1 90px; }
        .krv-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .krv-btn { margin-top: 28px; }
        .krv-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .krv-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .krv-pole { flex-basis: 100%; }
          .krv-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
