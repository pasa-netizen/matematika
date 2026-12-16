import { useState } from 'preact/hooks';
import Postup from './Postup';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { druhPredpisuPostup, hodnotaPostup, hodnotaXPostup, nahledNK, naGrafuPostup, prectiNK, rozpoznej, tabulkaDruhPostup, tabulkaPostup, vlastnostiPostup, zBoduPostup } from '../lib/neprima-kvadraticka';
import { prectiFunkci } from '../lib/funkce';
import { prectiDvojici } from '../lib/soustavy';
import { precti, type Zlomek } from '../lib/zlomky';
import { ChybaM } from '../lib/mnohocleny';
import { ChybaV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import type { ReseniZobrazeni } from '../lib/priklad';

type Rezim = 'rozbor' | 'tabulka' | 'hodnota' | 'bod' | 'zBodu' | 'druh';

const REZIMY: [Rezim, string][] = [
  ['rozbor', 'Vlastnosti a graf'],
  ['tabulka', 'Tabulka'],
  ['hodnota', 'Hodnota'],
  ['bod', 'Bod na grafu'],
  ['zBodu', 'Předpis z bodu'],
  ['druh', 'Jaká je to funkce?'],
];

const POPISY: Record<Rezim, string> = {
  rozbor: 'Zadej předpis nepřímé úměrnosti (y = k/x) nebo kvadratické funkce (y = ax² nebo y = ax² + c). Kalkulačka určí definiční obor a obor hodnot, kvadranty nebo vrchol, kde funkce roste a kde klesá, souměrnost a průsečíky s osami a nakreslí graf. U jiných funkcí jen řekne, co jsou zač.',
  tabulka: 'Zadej předpis a čísla x oddělená středníkem. Kalkulačka dopočítá y, sestaví tabulku a nakreslí graf: body spojené plynulou křivkou.',
  hodnota: 'Zadej předpis a číslo. Kalkulačka spočítá y pro dané x, nebo najde všechna x, pro která má funkce danou hodnotu (u paraboly bývají dvě).',
  bod: 'Zadej předpis a bod. Kalkulačka dosazením zjistí, jestli bod leží na grafu.',
  zBodu: 'Vyber druh funkce a zadej bod grafu (u paraboly i vrchol [0; c]). Kalkulačka najde předpis: u nepřímé úměrnosti k = x · y, u paraboly a = (y − c) : x².',
  druh: 'Zadej předpis, nebo tabulku (dva řádky čísel oddělených středníkem). Kalkulačka rozhodne, jestli je to lineární funkce, nepřímá úměrnost, kvadratická funkce, nebo nic z toho.',
};

const UKAZKY: Partial<Record<Rezim, string[]>> = {
  rozbor: ['y = 12/x', 'y = -6/x', 'y = 2x^2', 'y = -x^2/2', 'y = x^2 - 4', 'y = 3 - x^2'],
  tabulka: ['y = 12/x', 'y = 2x^2', 't = 150/v'],
};

function cislo(s: string, co: string): Zlomek {
  const p = precti(s.trim().replace(/^[a-zA-Z]\s*=\s*/, ''));
  if (!p) throw new ChybaV(`${co}: čísla „${s}“ nerozumím. Piš třeba 3, -2, 2,5 nebo 2/3.`);
  return p.hodnota;
}

function bod(s: string, co: string): [Zlomek, Zlomek] {
  const r = prectiDvojici(s);
  if (!r) throw new ChybaV(`Napiš ${co}, třeba [2; 3].`);
  if ('chyba' in r || 'slovy' in r) throw new ChybaV(`${co}: piš souřadnice v hranatých závorkách oddělené středníkem, třeba [2; 3].`);
  return [r.x, r.y];
}

const radek = (s: string, co: string) => {
  const c = s.split(';').map((t) => t.trim()).filter(Boolean);
  if (c.length < 3) throw new ChybaV(`${co}: napiš aspoň tři čísla oddělená středníkem.`);
  if (c.length > 8) throw new ChybaV(`${co}: napiš nejvýš 8 čísel.`);
  return c.map((t) => cislo(t, co));
};

/** Kalkulačka k tématu 2.59: vlastnosti a graf, tabulka, hodnota, bod na grafu, předpis z bodu, druh funkce z předpisu a z tabulky. */
export default function KalkulackaNeprimaKvadraticka() {
  const [rezim, setRezim] = useState<Rezim>('rozbor');
  const [predpis, setPredpis] = useState('y = 12/x');
  const [xs, setXs] = useState('-4; -2; -1; 1; 2; 4');
  const [kde, setKde] = useState<'x' | 'y'>('x');
  const [cisloH, setCisloH] = useState('3');
  const [bodT, setBodT] = useState('[2; 6]');
  const [druh, setDruh] = useState<'neprima' | 'kvadraticka'>('neprima');
  const [vrchol, setVrchol] = useState('0');
  const [podle, setPodle] = useState<'predpis' | 'tabulka'>('predpis');
  const [tx, setTx] = useState('1; 2; 3; 4; 6');
  const [ty, setTy] = useState('24; 12; 8; 6; 4');
  const [vysl, setVysl] = useState<ReseniZobrazeni | null>(null);
  const [chyba, setChyba] = useState('');

  function spocitej(rz = rezim, pr = predpis, kd = kde, dr = druh, pd = podle) {
    setVysl(null);
    try {
      if (rz === 'zBodu') {
        const c = dr === 'kvadraticka' ? cislo(vrchol || '0', 'Vrchol') : undefined;
        setVysl(zBoduPostup(dr, bod(bodT, 'Bod'), { c }));
      } else if (rz === 'druh' && pd === 'tabulka') {
        const x = radek(tx, 'Řádek x');
        const y = radek(ty, 'Řádek y');
        if (x.length !== y.length) throw new ChybaV(`Řádek x má ${x.length} čísel, řádek y ${y.length}. Musí jich být stejně.`);
        setVysl(tabulkaDruhPostup(x, y));
      } else {
        if (!pr.trim()) throw new ChybaV('Napiš předpis funkce, třeba y = 12/x nebo y = 2x^2.');
        if (rz === 'druh') {
          setVysl(druhPredpisuPostup(pr));
        } else if (rz === 'rozbor') {
          const d = rozpoznej(prectiFunkci(pr)).druh;
          setVysl(d === 'neprima' || d === 'kvadraticka' ? vlastnostiPostup(prectiNK(pr)) : druhPredpisuPostup(pr));
        } else {
          const f = prectiNK(pr, { des: true });
          if (rz === 'tabulka') {
            const cisla = xs.split(';').map((t) => t.trim()).filter(Boolean);
            if (!cisla.length) throw new ChybaV(`Napiš čísla ${f.x} oddělená středníkem, třeba -2; -1; 1; 2.`);
            if (cisla.length > 8) throw new ChybaV('Napiš nejvýš 8 čísel.');
            setVysl(tabulkaPostup(f, cisla.map((c) => cislo(c, 'Tabulka')), { graf: true }));
          } else if (rz === 'hodnota') {
            const c = cislo(cisloH, 'Hodnota');
            setVysl(kd === 'x' ? hodnotaPostup(f, c) : hodnotaXPostup(f, c));
          } else {
            const [x, y] = bod(bodT, 'Bod');
            setVysl(naGrafuPostup(f, x, y));
          }
        }
      }
      setChyba('');
    } catch (e) {
      setChyba(e instanceof ChybaV || e instanceof ChybaM || e instanceof ChybaP ? e.message : 'Tomuhle zápisu nerozumím.');
    }
  }

  const sPredpisem = rezim !== 'zBodu' && !(rezim === 'druh' && podle === 'tabulka');
  const nahled = sPredpisem && predpis.trim() ? nahledNK(predpis) : null;
  const pole = (id: string, popis: string, hodnota: string, nastav: (v: string) => void, male = false) => (
    <div class={`knk-pole${male ? ' knk-male' : ''}`}>
      <label for={id}>{popis}</label>
      <input id={id} class="input" value={hodnota} onInput={(e) => nastav((e.target as HTMLInputElement).value)} autoComplete="off" autoCapitalize="off" spellcheck={false} />
    </div>
  );
  const prepinac = <T extends string>(popis: string, moznosti: [T, string][], hodnota: T, nastav: (v: T) => void) => (
    <div class="knk-volba">
      <span>{popis}</span>
      <div class="seg" role="group" aria-label={popis}>
        {moznosti.map(([v, text]) => (
          <button key={v} type="button" aria-pressed={hodnota === v} onClick={() => nastav(v)}>
            {text}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div class="card nastroj kalkulacka">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Kalkulačka s postupem</div>
          <h3>Nepřímá úměrnost a kvadratická funkce</h3>
        </div>
      </div>
      <div class="seg knk-seg" role="group" aria-label="Co počítat">
        {REZIMY.map(([k, text]) => (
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
      <p class="knk-popis">{POPISY[rezim]}</p>
      <form
        class="knk-form"
        onSubmit={(e) => {
          e.preventDefault();
          spocitej();
        }}
      >
        {rezim === 'zBodu' && (
          <>
            {prepinac(
              'Druh:',
              [
                ['neprima', 'Nepřímá úměrnost'],
                ['kvadraticka', 'Parabola'],
              ],
              druh,
              (v) => {
                setDruh(v);
                if (v === 'kvadraticka' && bodT === '[2; 6]') setBodT('[2; 2]');
                setVysl(null);
              },
            )}
            {pole('knk-bod', 'Bod grafu', bodT, setBodT, true)}
            {druh === 'kvadraticka' && pole('knk-c', 'Vrchol [0; c], c =', vrchol, setVrchol, true)}
          </>
        )}
        {rezim === 'druh' &&
          prepinac(
            'Podle:',
            [
              ['predpis', 'Předpisu'],
              ['tabulka', 'Tabulky'],
            ],
            podle,
            (v) => {
              setPodle(v);
              setVysl(null);
            },
          )}
        {rezim === 'druh' && podle === 'tabulka' && (
          <>
            {pole('knk-tx', 'Řádek x (oddělený středníkem)', tx, setTx)}
            {pole('knk-ty', 'Řádek y', ty, setTy)}
          </>
        )}
        {sPredpisem && (
          <>
            {pole('knk-p', 'Předpis funkce', predpis, setPredpis)}
            {rezim === 'tabulka' && pole('knk-xs', 'Čísla x (oddělená středníkem)', xs, setXs)}
            {rezim === 'bod' && pole('knk-b', 'Bod', bodT, setBodT, true)}
            {rezim === 'hodnota' && (
              <>
                {prepinac(
                  'Známé je:',
                  [
                    ['x', 'x (hledám y)'],
                    ['y', 'y (hledám x)'],
                  ],
                  kde,
                  (v) => {
                    setKde(v);
                    if (vysl) spocitej(rezim, predpis, v);
                  },
                )}
                {pole('knk-c2', kde === 'x' ? 'x =' : 'y =', cisloH, setCisloH, true)}
              </>
            )}
            <div class="nahled knk-nahled">{predpis.trim() ? nahled ? <Tex t={nahled} /> : <span class="spatny-zapis">?</span> : null}</div>
          </>
        )}
        <button class="btn btn-primary" type="submit">
          Spočítat
        </button>
      </form>
      <p class="napoveda-vstupu">
        Předpis piš jako <code>y = 12/x</code> nebo <code>y = 2x^2 - 3</code> (druhou mocninu stříškou), zlomek lomítkem (<code>y = x^2/2</code>), desetinnou čárku čárkou. Bod piš <code>[2; 3]</code>: nejdřív x, pak y.
      </p>
      {UKAZKY[rezim] && (
        <div class="knk-ukazky" role="group" aria-label="Ukázky">
          {UKAZKY[rezim]!.map((u) => (
            <button
              key={u}
              type="button"
              class="chip knk-ukazka"
              onClick={() => {
                setPredpis(u);
                if (rezim === 'tabulka') setXs(u.startsWith('t') ? '30; 40; 50; 60' : u.includes('/x') ? '-4; -2; -1; 1; 2; 4' : '-2; -1; 0; 1; 2');
                spocitej(rezim, u);
              }}
            >
              <Tex t={nahledNK(u) ?? u} />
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
        .knk-popis { margin: 10px 0; color: var(--ink-2); }
        .knk-form { display: flex; flex-wrap: wrap; gap: 10px 12px; align-items: flex-end; }
        .knk-pole { flex: 1 1 200px; min-width: 0; }
        .knk-male { flex: 1 1 110px; }
        .knk-pole label { display: block; font-weight: 600; font-size: .9rem; color: var(--ink-2); margin-bottom: 4px; }
        .knk-nahled { flex-basis: 100%; overflow-x: auto; }
        .knk-volba { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; flex-basis: 100%; min-width: 0; }
        .knk-volba > span { font-weight: 600; font-size: .9rem; color: var(--ink-2); }
        .knk-volba .seg { max-width: 100%; min-width: 0; }
        .seg.knk-seg { max-width: 100%; }
        @media (max-width: 640px) {
          .seg.knk-seg { display: grid; grid-auto-flow: row; grid-template-columns: repeat(2, 1fr); }
          .knk-volba > span { flex-basis: 100%; }
        }
        .knk-ukazky { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 8px; }
        .knk-ukazka { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .kalk-vysledek { margin-top: 16px; }
        .spatny-zapis { color: var(--bad); font-weight: 700; }
      `}</style>
    </div>
  );
}
