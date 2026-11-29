import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import Prouzek from './Prouzek';
import CiselnaOsa from './CiselnaOsa';
import { nsd } from '../lib/zlomky';

const barvaA = { barva: 'var(--frac-a)', svetla: 'var(--frac-a-soft)' };
const barvaB = { barva: 'var(--frac-b)', svetla: 'var(--frac-b-soft)' };

/** 1 dílek, 2–4 dílky, 0 a 5+ dílků */
const dilky = (n: number) => `${n} ${n === 1 ? 'dílek' : n >= 2 && n <= 4 ? 'dílky' : 'dílků'}`;

/**
 * Interaktivní model rozšiřování a krácení: stejná část proužku rozdělená na jemnější dílky
 * a stejný bod na číselné ose.
 */
export default function ModelRozsirovani() {
  const [c, setC] = useState(2);
  const [j, setJ] = useState(3);
  const [k, setK] = useState(2);

  const C = c * k;
  const J = j * k;
  const d = nsd(c, j);

  let komentar: string;
  if (k === 1) komentar = 'Zvětši číslo „každý dílek rozděl na“ a sleduj, co se stane s proužkem a s bodem na ose.';
  else
    komentar = `Každý z ${j} dílků jsme rozdělili na ${k} menší. Celek má teď ${dilky(J)} a ${C >= 2 && C <= 4 ? `obarvené jsou ${dilky(C)}` : `obarveno je ${dilky(C)}`}. Dílků je ${k}krát víc, ale jsou ${k}krát menší, takže obarvená část je pořád stejně velká. Bod na ose se nepohnul.`;

  const rovnice =
    k === 1
      ? `\\frac{${c}}{${j}}`
      : `\\frac{${c}}{${j}} = \\frac{${c} \\cdot ${k}}{${j} \\cdot ${k}} = \\frac{${C}}{${J}}`;
  const zpet = k > 1 ? `\\frac{${C}}{${J}} = \\frac{${C} : ${k}}{${J} : ${k}} = \\frac{${c}}{${j}}` : '';

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Rozšiřování a krácení na proužku a na ose</h3>
        </div>
      </div>

      <div class="mr-volby">
        <div class="volba-zlomku mr-zlomek" style="--b:var(--frac-a)">
          <div class="volba-nazev">Zlomek</div>
          <div class="volba-zlomek">
            <Stepper hodnota={c} min={0} max={j} onZmena={setC} popis="Čitatel" />
            <div class="volba-cara" />
            <Stepper
              hodnota={j}
              min={2}
              max={8}
              onZmena={(nj) => {
                setJ(nj);
                if (c > nj) setC(nj);
              }}
              popis="Jmenovatel"
            />
          </div>
        </div>
        <div class="volba-zlomku mr-k" style="--b:var(--frac-b)">
          <div class="volba-nazev">Každý dílek rozděl na</div>
          <Stepper hodnota={k} min={1} max={6} onZmena={setK} popis="Na kolik částí rozdělit každý dílek" />
        </div>
      </div>

      <div class="model-platno">
        <div class="model-radek">
          <Tex class="model-stitek" t={`\\dfrac{${c}}{${j}}`} />
          <Prouzek dilu={j} useky={[{ pocet: c, ...barvaA }]} popis={`Proužek rozdělený na ${j} dílků, obarveno ${c}`} />
        </div>
        <div class="model-radek">
          <Tex class="model-stitek" t={`\\dfrac{${C}}{${J}}`} />
          <Prouzek dilu={J} hrube={j} useky={[{ pocet: C, ...barvaB }]} popis={`Stejný proužek rozdělený na ${J} dílků, obarveno ${C}`} />
        </div>
      </div>

      <CiselnaOsa
        od={0}
        do={1}
        deleni={[
          { j, barva: 'var(--frac-a)', nahore: true },
          { j: J, barva: 'var(--frac-b)', nahore: false },
        ]}
        body={[
          { c, j, barva: 'var(--frac-a)', nahore: true },
          ...(k > 1 ? [{ c: C, j: J, barva: 'var(--frac-b)', nahore: false }] : []),
        ]}
        popis={`Číselná osa od 0 do 1. Zlomek ${c}/${j}${k > 1 ? ` i ${C}/${J}` : ''} leží ve stejném bodě.`}
      />

      <p class="model-komentar">{komentar}</p>
      <Tex t={rovnice} blok class="model-rovnice" />
      {zpet && (
        <>
          <p class="model-komentar">Opačně to je krácení: čitatele i jmenovatele vydělíme stejným číslem a dostaneme zpátky původní zlomek.</p>
          <Tex t={zpet} blok class="model-rovnice" />
        </>
      )}
      {k === 1 && c > 0 && d > 1 && (
        <p class="model-komentar">
          Zlomek <Tex t={`\\frac{${c}}{${j}}`} /> jde ještě zkrátit číslem {d}: <Tex t={`\\frac{${c}}{${j}} = \\frac{${c / d}}{${j / d}}`} />. Na proužku by to znamenalo slepit vždy {d} dílky do jednoho.
        </p>
      )}

      <style>{`
        .mr-volby { display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch; margin-bottom: 16px; }
        .mr-k { display: grid; align-content: center; justify-items: center; gap: 6px; }
        .model-platno { display: grid; gap: 12px; }
        .model-radek { display: grid; grid-template-columns: 4.5rem 1fr; align-items: center; gap: 12px; }
        .model-stitek { text-align: right; color: var(--ink-2); font-size: 1rem; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; }
        @media (max-width: 560px) {
          .model-radek { grid-template-columns: 3rem 1fr; gap: 8px; }
          .mr-volby { gap: 8px; justify-content: center; }
        }
      `}</style>
    </div>
  );
}
