import { useState } from 'preact/hooks';
import Stepper from './Stepper';
import { rozklad } from '../lib/delitelnost';
import { nsd, nsn } from '../lib/nsd-nsn';

type Rezim = 'nasobky' | 'prvocinitele';

/**
 * Interaktivní model NSN a NSD.
 * Násobky: tabulka čísel, kde jsou obarvené násobky obou čísel; společné násobky jsou obarvené
 * oběma barvami a první z nich je NSN.
 * Prvočinitelé: dva překrývající se kruhy (Vennův diagram) s prvočiniteli obou čísel.
 * Společní prvočinitelé leží v průniku: jejich součin je NSD, součin všech prvočinitelů v obrázku je NSN.
 */
export default function ModelNsdNsn({ vychozi = 'nasobky' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'nasobky' ? 'Společné násobky' : 'Prvočinitelé ve dvou kruzích'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'nasobky'} onClick={() => setRezim('nasobky')}>
            Násobky
          </button>
          <button type="button" aria-pressed={rezim === 'prvocinitele'} onClick={() => setRezim('prvocinitele')}>
            Prvočinitelé
          </button>
        </div>
      </div>
      {rezim === 'nasobky' ? <Nasobky /> : <Prvocinitele />}
      <style>{`
        .mn-volba { display: flex; flex-wrap: wrap; gap: 8px 20px; align-items: center; justify-content: center; margin-bottom: 12px; }
        .mn-volba-polozka { display: flex; gap: 8px; align-items: center; }
        .mn-volba-popis { font-weight: 600; color: var(--ink-2); }
        .mn-mrizka { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; max-width: 420px; margin: 0 auto; }
        .mn-bunka { aspect-ratio: 1; display: grid; place-items: center; border-radius: 6px; font-size: .85rem; font-weight: 600;
          font-variant-numeric: tabular-nums; background: var(--bg); border: 1px solid var(--line); color: var(--ink-3); }
        .mn-bunka.a { background: var(--frac-a-soft); border-color: var(--frac-a); color: var(--ink); }
        .mn-bunka.b { background: var(--frac-b-soft); border-color: var(--frac-b); color: var(--ink); }
        .mn-bunka.ab { background: linear-gradient(135deg, var(--frac-a-soft) 50%, var(--frac-b-soft) 50%); border: 2px solid var(--ink); color: var(--ink); font-weight: 800; }
        .mn-bunka.nsn { box-shadow: 0 0 0 3px var(--ok); }
        .mn-legenda { display: flex; flex-wrap: wrap; gap: 6px 14px; justify-content: center; font-size: .85rem; color: var(--ink-2); margin-top: 10px; }
        .mn-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; border: 1px solid var(--c); background: var(--b); }
        .mn-venn { display: block; width: 100%; max-width: 440px; height: auto; margin: 0 auto; }
        .mn-venn text { font-family: var(--font); font-variant-numeric: tabular-nums; }
        .mn-predvolby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-top: 8px; }
        .mn-predvolby .btn { min-height: 34px; padding: 0 10px; font-size: .85rem; }
        .mn-vysledky { display: grid; gap: 6px; max-width: 440px; margin: 12px auto 0; font-variant-numeric: tabular-nums; }
        .mn-vysledky p { margin: 0; padding: 8px 12px; border-radius: 8px; background: var(--bg-sunk); }
        @media (max-width: 400px) { .mn-bunka { font-size: .68rem; border-radius: 4px; } .mn-mrizka { gap: 2px; } }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tabulka násobků

function Nasobky() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(6);
  const L = nsn([a, b]);
  const N = Math.ceil(Math.max(60, Math.min(2 * L, 150), L) / 10) * 10;
  const spolecne = Array.from({ length: Math.floor(N / L) }, (_, i) => L * (i + 1));
  let komentar: string;
  if (a === b) komentar = `Obě čísla jsou stejná, takže každý násobek jednoho je násobkem i druhého. NSN(${a}, ${b}) = ${a}.`;
  else
    komentar =
      `Modře jsou násobky čísla ${a}, oranžově násobky čísla ${b}. Políčka s oběma barvami jsou společné násobky: ${spolecne.join(', ')}, … ` +
      `Nejmenší z nich je ${L}, proto NSN(${a}, ${b}) = ${L}. ` +
      (spolecne.length > 1 ? `Všimni si, že každý další společný násobek je násobkem čísla ${L}. ` : '') +
      (L === a * b ? `Čísla ${a} a ${b} jsou nesoudělná, NSN je jejich součin ${a} · ${b} = ${L}.` : L === Math.max(a, b) ? `Číslo ${Math.max(a, b)} je násobkem čísla ${Math.min(a, b)}, proto je NSN přímo ${L}.` : `Součin ${a} · ${b} = ${a * b} je také společný násobek, ale ne nejmenší.`);
  return (
    <>
      <div class="mn-volba">
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">První číslo:</span>
          <Stepper hodnota={a} min={2} max={12} onZmena={setA} popis="První číslo" />
        </span>
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">Druhé číslo:</span>
          <Stepper hodnota={b} min={2} max={12} onZmena={setB} popis="Druhé číslo" />
        </span>
      </div>
      <div class="mn-mrizka" role="img" aria-label={`Čísla od 1 do ${N}. Společné násobky čísel ${a} a ${b}: ${spolecne.join(', ')}.`}>
        {Array.from({ length: N }, (_, i) => i + 1).map((k) => {
          const va = k % a === 0;
          const vb = k % b === 0;
          const cls = va && vb ? `ab${k === L ? ' nsn' : ''}` : va ? 'a' : vb ? 'b' : '';
          return (
            <div key={k} class={`mn-bunka ${cls}`}>
              {k}
            </div>
          );
        })}
      </div>
      <div class="mn-legenda">
        <span>
          <i class="mn-vzorek" style="--b:var(--frac-a-soft);--c:var(--frac-a)" aria-hidden="true" />
          násobek čísla {a}
        </span>
        <span>
          <i class="mn-vzorek" style="--b:var(--frac-b-soft);--c:var(--frac-b)" aria-hidden="true" />
          násobek čísla {b}
        </span>
        <span>
          <i class="mn-vzorek" style="--b:linear-gradient(135deg, var(--frac-a-soft) 50%, var(--frac-b-soft) 50%);--c:var(--ink)" aria-hidden="true" />
          společný násobek
        </span>
      </div>
      <p class="model-komentar" aria-live="polite">
        {komentar}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Vennův diagram prvočinitelů

const PREDVOLBY: [number, number][] = [
  [12, 18],
  [72, 168],
  [40, 50],
  [8, 15],
  [12, 48],
];

/** Rozdělí prvočinitele na „jen v a“, „společné“ a „jen v b“. */
function rozdel(a: number, b: number) {
  const zbyvaB = [...rozklad(b)];
  const jenA: number[] = [];
  const spolecne: number[] = [];
  for (const p of rozklad(a)) {
    const i = zbyvaB.indexOf(p);
    if (i >= 0) {
      spolecne.push(p);
      zbyvaB.splice(i, 1);
    } else jenA.push(p);
  }
  return { jenA, spolecne, jenB: zbyvaB };
}

/** Rozmístí prvočinitele do sloupců kolem středu oblasti. */
function rozmisti(cisla: number[], cx: number, sloupcu: number) {
  const radku = Math.ceil(cisla.length / sloupcu);
  const krokX = 26;
  const krokY = 26;
  return cisla.map((p, i) => {
    const r = Math.floor(i / sloupcu);
    const vRadku = Math.min(sloupcu, cisla.length - r * sloupcu);
    const s = i % sloupcu;
    return { p, x: cx + (s - (vRadku - 1) / 2) * krokX, y: 110 + (r - (radku - 1) / 2) * krokY };
  });
}

const soucinTextem = (c: number[]) => (c.length ? c.join(' · ') : '');

function Prvocinitele() {
  const [a, setA] = useState(12);
  const [b, setB] = useState(18);
  const { jenA, spolecne, jenB } = rozdel(a, b);
  const g = nsd([a, b]);
  const L = nsn([a, b]);
  const vse = [...jenA, ...spolecne, ...jenB].sort((x, y) => x - y);
  const prvkyA = rozmisti(jenA, 72, jenA.length > 6 ? 3 : 2);
  const prvkyS = rozmisti(spolecne, 160, spolecne.length > 4 ? 2 : 1);
  const prvkyB = rozmisti(jenB, 248, jenB.length > 6 ? 3 : 2);
  const Cip = ({ p, x, y }: { p: number; x: number; y: number }) => (
    <g>
      <circle cx={x} cy={y} r="11.5" fill="var(--bg-elev)" stroke="var(--line-strong)" />
      <text x={x} y={y + 5} text-anchor="middle" font-size="14" font-weight="700" fill="var(--ink)">
        {p}
      </text>
    </g>
  );
  return (
    <>
      <div class="mn-volba">
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">a =</span>
          <Stepper hodnota={a} min={2} max={200} onZmena={setA} popis="Číslo a" />
        </span>
        <span class="mn-volba-polozka">
          <span class="mn-volba-popis">b =</span>
          <Stepper hodnota={b} min={2} max={200} onZmena={setB} popis="Číslo b" />
        </span>
      </div>
      <svg class="mn-venn" viewBox="0 0 320 220" role="img" aria-label={`Prvočinitelé jen čísla ${a}: ${soucinTextem(jenA) || 'žádní'}. Společní: ${soucinTextem(spolecne) || 'žádní'}. Jen čísla ${b}: ${soucinTextem(jenB) || 'žádní'}.`}>
        <circle cx="118" cy="110" r="92" fill="var(--frac-a-soft)" fill-opacity="0.75" stroke="var(--frac-a)" stroke-width="2" />
        <circle cx="202" cy="110" r="92" fill="var(--frac-b-soft)" fill-opacity="0.75" stroke="var(--frac-b)" stroke-width="2" />
        <text x="62" y="14" text-anchor="middle" font-size="15" font-weight="700" fill="var(--frac-a)">
          {a}
        </text>
        <text x="258" y="14" text-anchor="middle" font-size="15" font-weight="700" fill="var(--frac-b)">
          {b}
        </text>
        {[...prvkyA, ...prvkyS, ...prvkyB].map((c, i) => (
          <Cip key={i} {...c} />
        ))}
        {!spolecne.length && (
          <text x="160" y="115" text-anchor="middle" font-size="12" fill="var(--ink-2)">
            nic
          </text>
        )}
      </svg>
      <div class="mn-predvolby" role="group" aria-label="Vyzkoušej dvojice">
        {PREDVOLBY.map(([x, y]) => (
          <button
            key={`${x}-${y}`}
            type="button"
            class="btn btn-ghost"
            onClick={() => {
              setA(x);
              setB(y);
            }}
          >
            {x} a {y}
          </button>
        ))}
      </div>
      <div class="mn-vysledky" aria-live="polite">
        <p>
          {a} = {soucinTextem(rozklad(a))}, {b} = {soucinTextem(rozklad(b))}
        </p>
        <p>
          <strong>NSD</strong> = součin prvočinitelů v průniku ={' '}
          {spolecne.length ? `${soucinTextem(spolecne)}${spolecne.length > 1 ? ` = ${g}` : ''}` : '1 (čísla jsou nesoudělná)'}
        </p>
        <p>
          <strong>NSN</strong> = součin všech prvočinitelů v obrázku = {soucinTextem(vse)}
          {vse.length > 1 ? ` = ${L}` : ''}
        </p>
      </div>
      <p class="model-komentar">
        Ve společné části kruhů jsou prvočinitelé, které mají obě čísla. Každý z nich je v obrázku jen jednou, i když patří k oběma číslům.{' '}
        {g > 1
          ? `Proto NSN není součin ${a} · ${b} = ${a * b}: společné prvočinitele bychom tak násobili dvakrát.`
          : `Tady je společná část prázdná, čísla jsou nesoudělná. NSN je proto součin ${a} · ${b} = ${a * b}.`}
      </p>
    </>
  );
}
