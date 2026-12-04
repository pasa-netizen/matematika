import { useState } from 'preact/hooks';
import Stepper from './Stepper';
import Tex from './Tex';
import { bezNul, cifra, desetinnaCast, RADY, texD, textD, type Des } from '../lib/desetinna';
import { nasob, posun } from '../lib/desetinna-nasobeni';

type Rezim = 'posun' | 'obdelnik';

/**
 * Interaktivní model k násobení a dělení desetinných čísel.
 * Posun čárky: číslo v řádové tabulce. Při násobení 10 se každá číslice posune o řád doleva
 * (z jednotek jsou desítky), při dělení 10 o řád doprava. Čárka v tabulce stojí, posouvají se
 * číslice – v zápisu čísla to vypadá, jako by se posunula čárka.
 * Obdélník: čtverec 1 × 1 rozdělený na 10 × 10 setin. Svislý pruh je a desetin, vodorovný
 * b desetin, jejich překryv je a · b čtverečků, tedy a · b setin. Odtud pravidlo, že součin
 * má tolik desetinných míst, kolik mají oba činitelé dohromady, a že násobení číslem menším
 * než 1 zmenšuje.
 */
export default function ModelNasobeniDesetinna({ vychozi = 'posun' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'posun' ? 'Násobení a dělení deseti v řádové tabulce' : 'Desetiny krát desetiny ve čtverci'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'posun'} onClick={() => setRezim('posun')}>
            Posun čárky
          </button>
          <button type="button" aria-pressed={rezim === 'obdelnik'} onClick={() => setRezim('obdelnik')}>
            Čtverec
          </button>
        </div>
      </div>
      {rezim === 'posun' ? <Posun /> : <Obdelnik />}
      <style>{`
        .mn-volba { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; justify-content: center; margin-bottom: 14px; }
        .mn-volba-polozka { display: flex; gap: 8px; align-items: center; }
        .mn-volba-popis { font-weight: 600; color: var(--ink-2); }
        .mn-tabulka-obal { overflow-x: auto; }
        .mn-tabulka { margin: 0 auto; border-collapse: collapse; font-variant-numeric: tabular-nums; }
        .mn-tabulka th { font-size: .8rem; font-weight: 700; color: var(--ink-2); padding: 2px 0 4px; width: 2.1em; text-align: center; }
        .mn-tabulka td { width: 2.1em; height: 2.2em; text-align: center; font-size: 1.35rem; font-weight: 700; border: 1px solid var(--line); background: var(--bg-elev); position: relative; }
        .mn-tabulka td.des { background: var(--bg-sunk); }
        .mn-tabulka td.nula { color: var(--ink-3); font-weight: 500; }
        .mn-tabulka td.carka::after { content: ','; position: absolute; right: -0.18em; bottom: 0.1em; font-size: 1.5rem; line-height: 1; color: var(--bad); z-index: 1; }
        .mn-tabulka td.cif { animation: mn-pruchod .35s ease; }
        @keyframes mn-pruchod { from { opacity: .25; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) { .mn-tabulka td.cif { animation: none; } }
        .mn-tlacitka { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 14px 0 6px; }
        .mn-tlacitka .btn { min-width: 5.5em; }
        .mn-vysledky { display: grid; gap: 6px; max-width: 520px; margin: 10px auto 0; }
        .mn-vysledky p { margin: 0; padding: 8px 12px; border-radius: 8px; background: var(--bg-sunk); overflow-x: auto; }
        .mn-ctverec { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 2px; width: min(100%, 260px); margin: 0 auto;
          padding: 3px; border: 2px solid var(--ink); border-radius: 6px; background: var(--bg); }
        .mn-bunka { aspect-ratio: 1; border-radius: 2px; background: var(--bg-sunk); }
        .mn-bunka.a { background: var(--frac-a-soft); }
        .mn-bunka.b { background: var(--frac-b-soft); }
        .mn-bunka.ab { background: var(--o-geometrie); }
        .mn-legenda { display: flex; flex-wrap: wrap; gap: 6px 14px; justify-content: center; font-size: .85rem; color: var(--ink-2); margin-top: 8px; }
        .mn-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; background: var(--b); }
        @media (max-width: 380px) { .mn-tabulka td { font-size: 1.1rem; width: 1.8em; } .mn-tabulka th { width: 1.8em; } }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Posun čárky v řádové tabulce

/** řády v tabulce: tisíce až desetitisíciny */
const NEJVYSSI = -3;
const NEJNIZSI = 4;
const RADY_TAB = Array.from({ length: NEJNIZSI - NEJVYSSI + 1 }, (_, i) => NEJVYSSI + i);

const CISLA: Des[] = [
  { n: 325, d: 2 },
  { n: 7, d: 1 },
  { n: 48, d: 0 },
  { n: 56, d: 3 },
  { n: 521, d: 1 },
];

const KRAT = ['', 'desetkrát', 'stokrát', 'tisíckrát'];

/** nejvyšší a nejnižší řád, ve kterém má číslo nenulovou číslici */
function rozsah(x: Des): [number, number] {
  const cela = Math.floor(x.n / 10 ** x.d);
  const hore = cela > 0 ? -(String(cela).length - 1) : x.d - String(x.n).length + 1;
  const b = bezNul(x);
  return [hore, b.d];
}

function Posun() {
  const [puvodni, setPuvodni] = useState(0);
  const [k, setK] = useState(0);
  const x = CISLA[puvodni];
  const y = bezNul(posun(x, k));
  const [hore, dole] = rozsah(y);
  const muzeKrat = hore - 1 >= NEJVYSSI;
  const muzeDeleno = dole + 1 <= NEJNIZSI;
  const m: Des = { n: 10 ** Math.abs(k), d: 0 };

  return (
    <>
      <div class="mn-volba">
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">Číslo:</span>
          <Stepper
            hodnota={puvodni}
            min={0}
            max={CISLA.length - 1}
            onZmena={(v) => {
              setPuvodni(v);
              setK(0);
            }}
            popis="Výchozí číslo"
            format={(v) => textD(CISLA[v])}
          />
        </span>
      </div>
      <div class="mn-tabulka-obal">
        <table class="mn-tabulka" aria-label={`Řádová tabulka s číslem ${textD(y)}`}>
          <thead>
            <tr>
              {RADY_TAB.map((r) => (
                <th key={r} scope="col" title={RADY[r].nom}>
                  {RADY[r].zkr || 'dt'}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {RADY_TAB.map((r) => {
                const uvnitr = r >= Math.min(hore, 0) && r <= Math.max(dole, 0);
                const c = uvnitr ? cifra(y, r) : null;
                const cls = [r > 0 ? 'des' : '', r === 0 ? 'carka' : '', c === 0 ? 'nula' : '', c !== null ? 'cif' : ''].join(' ');
                return (
                  <td key={`${r}-${k}-${puvodni}`} class={cls}>
                    {c ?? ''}
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
      <div class="mn-tlacitka">
        <button type="button" class="btn" disabled={!muzeKrat} onClick={() => setK(k + 1)}>
          · 10
        </button>
        <button type="button" class="btn" disabled={!muzeDeleno} onClick={() => setK(k - 1)}>
          : 10
        </button>
        <button type="button" class="btn btn-ghost" disabled={k === 0} onClick={() => setK(0)}>
          Znovu
        </button>
      </div>
      <div class="mn-vysledky" aria-live="polite">
        {k === 0 ? (
          <p>Násob nebo děl deseti a sleduj, kam se posunou číslice. Desetinná čárka (červená) v tabulce stojí.</p>
        ) : (
          <>
            <p>
              <Tex t={`${texD(x)} ${k > 0 ? '\\cdot' : ':'} ${texD(m)} = ${texD(y)}`} />
            </p>
            <p>
              Každá číslice se posunula o {Math.abs(k) === 1 ? 'jeden řád' : `${Math.abs(k)} řády`}{' '}
              {k > 0 ? 'doleva' : 'doprava'}, číslo je {KRAT[Math.abs(k)] ?? `${textD(m)}krát`} {k > 0 ? 'větší' : 'menší'}. V zápisu to vypadá, jako by se čárka posunula o{' '}
              {Math.abs(k) === 1 ? 'jedno místo' : `${Math.abs(k)} místa`} {k > 0 ? 'doprava' : 'doleva'}.
              {k > 0 && x.d < k && ' Chybějící místa doplnily nuly.'}
              {k < 0 && desetinnaCast(y).startsWith('0') && ' Před první platnou číslici přibyly nuly.'}
            </p>
          </>
        )}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Desetiny krát desetiny ve čtverci 10 × 10

function Obdelnik() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(4);
  const A: Des = { n: a, d: 1 };
  const B: Des = { n: b, d: 1 };
  const AB = nasob(A, B);
  return (
    <>
      <div class="mn-volba">
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">Šířka:</span>
          <Stepper hodnota={a} min={1} max={10} onZmena={setA} popis="Šířka v desetinách" format={(v) => textD(bezNul({ n: v, d: 1 }))} />
        </span>
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">Výška:</span>
          <Stepper hodnota={b} min={1} max={10} onZmena={setB} popis="Výška v desetinách" format={(v) => textD(bezNul({ n: v, d: 1 }))} />
        </span>
      </div>
      <div
        class="mn-ctverec"
        role="img"
        aria-label={`Čtverec 1 krát 1 rozdělený na 100 setin. Pruh široký ${textD(bezNul(A))} a pruh vysoký ${textD(bezNul(B))} se překrývají v ${a * b} čtverečcích.`}
      >
        {Array.from({ length: 100 }, (_, i) => {
          const radek = Math.floor(i / 10);
          const sloupec = i % 10;
          const vA = sloupec < a;
          const vB = radek >= 10 - b;
          return <div key={i} class={`mn-bunka ${vA && vB ? 'ab' : vA ? 'a' : vB ? 'b' : ''}`} />;
        })}
      </div>
      <div class="mn-legenda">
        <span>
          <span class="mn-vzorek" style="--b: var(--o-geometrie)" />
          obdélník {textD(bezNul(A))} × {textD(bezNul(B))}
        </span>
        <span>čtvereček = 1 setina celého čtverce</span>
      </div>
      <div class="mn-vysledky" aria-live="polite">
        <p>
          Obdélník má {a} sloupců a {b} řádků, tedy <Tex t={`${a} \\cdot ${b} = ${a * b}`} /> čtverečků. Každý čtvereček je setina, takže:
        </p>
        <p>
          <Tex t={`${texD(bezNul(A))} \\cdot ${texD(bezNul(B))} = ${texD(AB)}${AB.n % 10 === 0 ? ` = ${texD(bezNul(AB))}` : ''}`} />
        </p>
        <p>
          Desetiny krát desetiny jsou setiny: 1 + 1 = 2 desetinná místa.
          {a < 10 && b < 10 && ' Obdélník je menší než oba pruhy, protože násobíme čísly menšími než 1.'}
        </p>
      </div>
    </>
  );
}
