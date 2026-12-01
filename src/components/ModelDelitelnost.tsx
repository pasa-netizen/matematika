import { useState } from 'preact/hooks';
import Stepper from './Stepper';
import { delitele, jePrvocislo } from '../lib/delitelnost';

type Rezim = 'obdelniky' | 'sito';

/**
 * Interaktivní model dělitelnosti.
 * Obdélníky: z n čtverečků skládáme obdélníky, jejich strany jsou dvojice dělitelů.
 * Síto: Eratosthenovo síto pro čísla do 100 krok za krokem.
 */
export default function ModelDelitelnost({ vychozi = 'obdelniky' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'obdelniky' ? 'Dělitelé jako obdélníky' : 'Eratosthenovo síto'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'obdelniky'} onClick={() => setRezim('obdelniky')}>
            Obdélníky
          </button>
          <button type="button" aria-pressed={rezim === 'sito'} onClick={() => setRezim('sito')}>
            Síto
          </button>
        </div>
      </div>
      {rezim === 'obdelniky' ? <Obdelniky /> : <Sito />}
      <style>{`
        .md-volba { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: center; margin-bottom: 12px; }
        .md-volba-popis { font-weight: 600; color: var(--ink-2); }
        .md-obdelniky { display: flex; flex-wrap: wrap; gap: 16px 20px; align-items: flex-end; justify-content: center; }
        .md-obdelnik { margin: 0; text-align: center; max-width: 100%; }
        .md-obdelnik svg { display: block; max-width: 100%; height: auto; margin: 0 auto; }
        .md-obdelnik figcaption { font-size: .9rem; color: var(--ink-2); margin-top: 4px; font-variant-numeric: tabular-nums; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .md-sito { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; max-width: 420px; margin: 0 auto; }
        .md-bunka { aspect-ratio: 1; display: grid; place-items: center; border-radius: 6px; font-size: .85rem; font-weight: 600;
          font-variant-numeric: tabular-nums; background: var(--bg); border: 1px solid var(--line); color: var(--ink); }
        .md-bunka.skrtnute { color: var(--ink-3); background: var(--bg-sunk); text-decoration: line-through; font-weight: 400; opacity: .7; }
        .md-bunka.prvo { background: var(--ok-soft); border-color: var(--ok); color: var(--ok); font-weight: 800; }
        .md-bunka.aktualni { background: var(--frac-b); border-color: var(--frac-b); color: var(--bg-elev); }
        .md-bunka.prave { background: var(--frac-b-soft); }
        .md-ovladani { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin-top: 12px; }
        .md-legenda { display: flex; flex-wrap: wrap; gap: 6px 14px; justify-content: center; font-size: .85rem; color: var(--ink-2); margin-top: 8px; }
        .md-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; border: 1px solid var(--c); background: var(--b); }
        @media (max-width: 400px) { .md-bunka { font-size: .7rem; border-radius: 4px; } .md-sito { gap: 2px; } }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Obdélníky ze čtverečků

/** „1 obdélník“, „2 obdélníky“, „5 obdélníků“ */
const obdelniku = (k: number) => `${k} ${k === 1 ? 'obdélník' : k <= 4 ? 'obdélníky' : 'obdélníků'}`;
const ctverecku = (k: number) => `${k} ${k === 1 ? 'čtvereček' : k <= 4 ? 'čtverečky' : 'čtverečků'}`;

function Obdelniky() {
  const [n, setN] = useState(12);
  const D = delitele(n);
  const pary = D.filter((a) => a * a <= n).map((a) => [a, n / a] as const);
  const CELL = 14;
  let komentar: string;
  if (n === 1) komentar = 'Z jednoho čtverečku jde složit jen čtvereček. Číslo 1 má jediného dělitele, sebe sama. Není prvočíslo ani číslo složené.';
  else if (pary.length === 1)
    komentar = `Z ${ctverecku(n)} jde složit jen jedna dlouhá řada 1 × ${n}. Číslo ${n} má jen dva dělitele, 1 a ${n}. Je to prvočíslo.`;
  else
    komentar = `Z ${ctverecku(n)} jde složit ${obdelniku(pary.length)} (otočené počítáme jen jednou). Strany obdélníků jsou dvojice dělitelů. Číslo ${n} má ${D.length} ${D.length <= 4 ? 'dělitele' : 'dělitelů'}: ${D.join(', ')}. Je to číslo složené.`;
  return (
    <>
      <div class="md-volba">
        <span class="md-volba-popis">Počet čtverečků:</span>
        <Stepper hodnota={n} min={1} max={48} onZmena={setN} popis="Počet čtverečků" />
      </div>
      <div class="md-obdelniky">
        {pary.map(([a, b]) => (
          <figure class="md-obdelnik" key={`${a}x${b}`}>
            <svg
              viewBox={`-1 -1 ${b * CELL + 2} ${a * CELL + 2}`}
              width={b * CELL + 2}
              role="img"
              aria-label={`Obdélník ${a} krát ${b} čtverečků`}
            >
              {Array.from({ length: a * b }, (_, k) => (
                <rect
                  key={k}
                  x={(k % b) * CELL}
                  y={Math.floor(k / b) * CELL}
                  width={CELL}
                  height={CELL}
                  fill={pary.length === 1 && n > 1 ? 'var(--ok-soft)' : 'var(--frac-a-soft)'}
                  stroke={pary.length === 1 && n > 1 ? 'var(--ok)' : 'var(--frac-a)'}
                  stroke-width="1"
                />
              ))}
            </svg>
            <figcaption>
              {a} · {b} = {n}
            </figcaption>
          </figure>
        ))}
      </div>
      <p class="model-komentar">{komentar}</p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Eratosthenovo síto do 100

const DO = 100;
const PRVOCISLA_SITA = [2, 3, 5, 7];

function Sito() {
  /** kolik prvočísel z PRVOCISLA_SITA už jsme prošli (0 = začátek, 5 = hotovo) */
  const [krok, setKrok] = useState(0);
  const hotovo = krok > PRVOCISLA_SITA.length;
  const prosla = PRVOCISLA_SITA.slice(0, Math.min(krok, PRVOCISLA_SITA.length));
  const aktualni = !hotovo && krok > 0 ? PRVOCISLA_SITA[krok - 1] : null;

  const skrtnute = (k: number) => k === 1 || prosla.some((p) => k !== p && k % p === 0);
  const prave = (k: number) => aktualni !== null && k !== aktualni && k % aktualni === 0;
  const jePrvo = (k: number) => prosla.includes(k) || (hotovo && !skrtnute(k));

  let komentar: string;
  if (krok === 0)
    komentar = 'Napíšeme čísla od 1 do 100. Jedničku hned škrtneme, není to prvočíslo. Pak budeme postupně škrtat násobky prvočísel. Klikni na Další krok.';
  else if (!hotovo) {
    const p = aktualni!;
    komentar =
      `Nejmenší neškrtnuté číslo je ${p}. To je prvočíslo, nic menšího ho nedělí. Škrtneme všechny jeho násobky: ${2 * p}, ${3 * p}, ${4 * p}, …` +
      (p > 2 ? ' Některé už byly škrtnuté dřív.' : '');
  } else
    komentar = `Další neškrtnuté číslo je 11, ale 11 · 11 = 121 je víc než 100. Násobky 11 menší než 100 (22, 33, …) už škrtnuté jsou, protože mají menšího dělitele. Všechna čísla, která zůstala, jsou prvočísla. Do 100 jich je ${Array.from({ length: DO }, (_, i) => i + 1).filter(jePrvocislo).length}.`;

  return (
    <>
      <div class="md-sito" role="img" aria-label={`Čísla od 1 do 100. ${hotovo ? 'Zvýrazněná jsou prvočísla.' : ''}`}>
        {Array.from({ length: DO }, (_, i) => i + 1).map((k) => {
          const cls = k === aktualni ? 'aktualni' : jePrvo(k) ? 'prvo' : prave(k) ? 'skrtnute prave' : skrtnute(k) ? 'skrtnute' : '';
          return (
            <div key={k} class={`md-bunka ${cls}`}>
              {k}
            </div>
          );
        })}
      </div>
      <div class="md-legenda">
        <span>
          <i class="md-vzorek" style="--b:var(--ok-soft);--c:var(--ok)" aria-hidden="true" />
          prvočíslo
        </span>
        <span>
          <i class="md-vzorek" style="--b:var(--frac-b);--c:var(--frac-b)" aria-hidden="true" />
          právě zpracované prvočíslo
        </span>
        <span>
          <i class="md-vzorek" style="--b:var(--frac-b-soft);--c:var(--line)" aria-hidden="true" />
          právě škrtnuté násobky
        </span>
      </div>
      <p class="model-komentar" aria-live="polite">
        {komentar}
      </p>
      <div class="md-ovladani">
        <button type="button" class="btn btn-primary" disabled={hotovo} onClick={() => setKrok(krok + 1)}>
          Další krok
        </button>
        <button type="button" class="btn btn-ghost" disabled={hotovo} onClick={() => setKrok(PRVOCISLA_SITA.length + 1)}>
          Ukázat výsledek
        </button>
        <button type="button" class="btn btn-ghost" disabled={krok === 0} onClick={() => setKrok(0)}>
          Znovu
        </button>
      </div>
    </>
  );
}

