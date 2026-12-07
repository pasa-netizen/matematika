import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import {
  ChybaMD,
  cisloZVstupu,
  mocninaPostup,
  nahledVstupu,
  naTvarPostup,
  operaceVedPostup,
  porovnejVedPostup,
  pravidloPostup,
  prectiPravidlo,
  prectiSlovy,
  prectiVed,
  prectiZaklad,
  rozvinutyPostup,
  texMoc,
  texP,
  upravTvarPostup,
  vedZVstupu,
  zakladTexZ,
  zakladZVstupu,
  zeSlovPostup,
  zTvaruPostup,
  type OpV,
  type ReseniMD,
} from '../lib/mocniny-deseti';

type Rezim = 'mocnina' | 'prevod' | 'pravidla' | 'pocty';
type Prevod = 'naTvar' | 'naCislo' | 'rozvinuty';
type Operace = OpV | 'porovnej';

const UKAZKY_PRAVIDLA = ['2^3 · 2^4', '3^7 : 3^2', '(2^3)^4', '2^5 · 5^5', '10^3 · 10^5 : 10^2', '(3 · 4)^2'];
const OPERACE: { op: Operace; popis: string }[] = [
  { op: '+', popis: '+' },
  { op: '-', popis: '−' },
  { op: '·', popis: '·' },
  { op: ':', popis: ':' },
  { op: 'porovnej', popis: '<>' },
];

/** Kalkulačka k tématu 2.14: mocnina s přirozeným mocnitelem, převody na tvar a · 10ⁿ, pravidla a počty. */
export default function KalkulackaMocninyDeseti() {
  const [rezim, setRezim] = useState<Rezim>('mocnina');
  const [zaklad, setZaklad] = useState('2');
  const [n, setN] = useState(10);
  const [bezZavorky, setBezZavorky] = useState(false);
  const [prevod, setPrevod] = useState<Prevod>('naTvar');
  const [cislo, setCislo] = useState('620 000 000');
  const [pravidlo, setPravidlo] = useState('2^3 · 2^4');
  const [a, setA] = useState('3*10^5');
  const [b, setB] = useState('4*10^3');
  const [op, setOp] = useState<Operace>('·');
  const [vysl, setVysl] = useState<ReseniMD | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(r = rezim, pr = pravidlo) {
    setVysl(null);
    try {
      if (r === 'mocnina') setVysl(mocninaPostup(zakladZVstupu(zaklad), n, { bezZavorky }));
      else if (r === 'prevod') {
        if (prevod === 'rozvinuty') setVysl(rozvinutyPostup(cisloZVstupu(cislo)));
        else if (prevod === 'naCislo') setVysl(zTvaruPostup(vedZVstupu(cislo)));
        else {
          const v = prectiVed(cislo);
          const sl = prectiSlovy(cislo);
          setVysl(v ? upravTvarPostup(v) : sl ? zeSlovPostup(sl.a, sl.n) : naTvarPostup(cisloZVstupu(cislo)));
        }
      } else if (r === 'pravidla') setVysl(pravidloPostup(prectiPravidlo(pr)));
      else setVysl(op === 'porovnej' ? porovnejVedPostup(vedZVstupu(a), vedZVstupu(b)) : operaceVedPostup(vedZVstupu(a), op, vedZVstupu(b)));
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaMD ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const prepni = (r: Rezim) => {
    setRezim(r);
    setVysl(null);
    setChyba('');
  };

  const nahledCisla = (s: string) => {
    if (!s.trim()) return null;
    const sl = prectiSlovy(s);
    const t = sl ? `\\text{${s.trim()}}` : nahledVstupu(s);
    return t ? <Tex t={t} /> : <span class="spatny-zapis">?</span>;
  };
  let nahledZakladu = null;
  if (zaklad.trim()) {
    const z = prectiZaklad(zaklad);
    nahledZakladu = z ? <Tex t={z.h.c < 0n && bezZavorky ? `-${texMoc(zakladTexZ({ ...z, h: { c: -z.h.c, j: z.h.j }, tex: z.tex.replace(/^-/, '') }), n)}` : texMoc(zakladTexZ(z), n)} /> : <span class="spatny-zapis">?</span>;
  }
  let nahledPravidla = null;
  if (pravidlo.trim()) {
    try {
      nahledPravidla = <Tex t={texP(prectiPravidlo(pravidlo))} />;
    } catch {
      nahledPravidla = <span class="spatny-zapis">?</span>;
    }
  }

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Mocniny a mocniny deseti</h3>
        </div>
        <div class="seg kmd-rezimy" role="group" aria-label="Co počítat">
          <button type="button" aria-pressed={rezim === 'mocnina'} onClick={() => prepni('mocnina')}>
            Mocnina
          </button>
          <button type="button" aria-pressed={rezim === 'prevod'} onClick={() => prepni('prevod')}>
            Převod
          </button>
          <button type="button" aria-pressed={rezim === 'pravidla'} onClick={() => prepni('pravidla')}>
            Pravidla
          </button>
          <button type="button" aria-pressed={rezim === 'pocty'} onClick={() => prepni('pocty')}>
            a·10ⁿ
          </button>
        </div>
      </div>
      <form
        class="kmd-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'mocnina' && (
          <>
            <div class="kmd-pole">
              <label for="kmd-zaklad">Základ</label>
              <input id="kmd-zaklad" class="input" value={zaklad} onInput={(e) => setZaklad((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahledZakladu}</div>
            </div>
            <div class="kmd-pole kmd-uzke">
              <span class="kmd-stitek" id="kmd-n">
                Mocnitel
              </span>
              <Stepper hodnota={n} min={1} max={40} onZmena={setN} popis="Mocnitel" />
              {zaklad.trim().startsWith('-') && (
                <label class="kmd-zaskrt">
                  <input type="checkbox" checked={bezZavorky} onChange={(e) => setBezZavorky((e.target as HTMLInputElement).checked)} /> bez závorky (−2⁴)
                </label>
              )}
            </div>
          </>
        )}
        {rezim === 'prevod' && (
          <>
            <div class="kmd-pole">
              <label for="kmd-cislo">Číslo</label>
              <input id="kmd-cislo" class="input" value={cislo} onInput={(e) => setCislo((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahledCisla(cislo)}</div>
            </div>
            <div class="kmd-pole kmd-uzke">
              <label for="kmd-prevod">Převést</label>
              <select id="kmd-prevod" class="input" value={prevod} onChange={(e) => setPrevod((e.target as HTMLSelectElement).value as Prevod)}>
                <option value="naTvar">na tvar a · 10ⁿ</option>
                <option value="naCislo">na obyčejné číslo</option>
                <option value="rozvinuty">na rozvinutý zápis</option>
              </select>
            </div>
          </>
        )}
        {rezim === 'pravidla' && (
          <div class="kmd-pole kmd-siroke">
            <label for="kmd-pravidlo">Mocniny</label>
            <input id="kmd-pravidlo" class="input" value={pravidlo} onInput={(e) => setPravidlo((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
            <div class="nahled">{nahledPravidla}</div>
          </div>
        )}
        {rezim === 'pocty' && (
          <>
            <div class="kmd-pole">
              <label for="kmd-a">První číslo</label>
              <input id="kmd-a" class="input" value={a} onInput={(e) => setA((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahledCisla(a)}</div>
            </div>
            <div class="kmd-pole kmd-uzke">
              <span class="kmd-stitek" id="kmd-op">
                Operace
              </span>
              <div class="seg" role="group" aria-labelledby="kmd-op">
                {OPERACE.map((x) => (
                  <button key={x.op} type="button" aria-pressed={op === x.op} onClick={() => setOp(x.op)} aria-label={x.op === 'porovnej' ? 'porovnat' : undefined}>
                    {x.popis}
                  </button>
                ))}
              </div>
            </div>
            <div class="kmd-pole">
              <label for="kmd-b">Druhé číslo</label>
              <input id="kmd-b" class="input" value={b} onInput={(e) => setB((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
              <div class="nahled">{nahledCisla(b)}</div>
            </div>
          </>
        )}
        <button class="btn btn-primary kmd-btn" type="submit">
          Vypočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        {rezim === 'mocnina' && (
          <>
            Základ: celé číslo (<code>2</code>, <code>-3</code>), desetinné číslo s čárkou (<code>0,5</code>) nebo zlomek (<code>2/3</code>). Mocnitel nastav tlačítky.
          </>
        )}
        {rezim === 'prevod' && (
          <>
            Piš obyčejné číslo (<code>620 000 000</code>, <code>0,000 3</code>), číslo s mocninou deseti (<code>3,1*10^5</code>, <code>2*10^-3</code>) nebo slovy (<code>3,5 miliardy</code>).
          </>
        )}
        {rezim === 'pravidla' && (
          <>
            Mocninu piš jako <code>2^3</code>, násobení <code>·</code> nebo <code>*</code>, dělení <code>:</code>. Zkus:
          </>
        )}
        {rezim === 'pocty' && (
          <>
            Čísla piš třeba <code>3*10^5</code>, <code>2,5*10^-3</code>, obyčejně (<code>200 000</code>) nebo slovy (<code>8 miliard</code>).
          </>
        )}
      </p>
      {rezim === 'pravidla' && (
        <div class="kmd-ukazky" role="group" aria-label="Ukázkové příklady">
          {UKAZKY_PRAVIDLA.map((s) => (
            <button
              key={s}
              type="button"
              class="chip kmd-ukazka"
              onClick={() => {
                setPravidlo(s);
                spocitej('pravidla', s);
              }}
            >
              {s}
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
        .kmd-form { display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start; }
        .kmd-pole { flex: 1 1 200px; min-width: 0; }
        .kmd-uzke { flex: 0 1 auto; }
        .kmd-siroke { flex: 1 1 260px; }
        .kmd-pole label, .kmd-stitek { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .kmd-zaskrt { display: flex !important; align-items: center; gap: 6px; font-weight: 400 !important; margin-top: 8px; }
        .kmd-btn { margin-top: 28px; }
        .kmd-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .kmd-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
        @media (max-width: 640px) {
          .kmd-pole, .kmd-uzke { flex-basis: 100%; }
          .kmd-btn { margin-top: 0; }
        }
      `}</style>
    </div>
  );
}
