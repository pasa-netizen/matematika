import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import CiselnaOsa from './CiselnaOsa';
import { zl, tex } from '../lib/zlomky';
import { porovnejHodnoty } from '../lib/zlomky-zaklady';

const fmt = (v: number) => (v < 0 ? `−${-v}` : String(v));

function Volba({ c, j, setC, setJ, nazev, barva, zaporne }: { c: number; j: number; setC: (v: number) => void; setJ: (v: number) => void; nazev: string; barva: string; zaporne: boolean }) {
  return (
    <div class="volba-zlomku" style={`--b:${barva}`}>
      <div class="volba-nazev">{nazev}</div>
      <div class="volba-zlomek">
        <Stepper hodnota={c} min={zaporne ? -2 * j : 0} max={2 * j} onZmena={setC} popis={`${nazev}, čitatel`} format={fmt} />
        <div class="volba-cara" />
        <Stepper
          hodnota={j}
          min={1}
          max={10}
          onZmena={(nj) => {
            setJ(nj);
            // bod musí zůstat na ose
            if (Math.abs(c) > 2 * nj) setC(Math.sign(c) * 2 * nj);
          }}
          popis={`${nazev}, jmenovatel`}
        />
      </div>
    </div>
  );
}

/** Interaktivní číselná osa: dva zlomky, jejich poloha a porovnání (i záporné). */
export default function OsaZlomku() {
  const [c1, setC1] = useState(2);
  const [j1, setJ1] = useState(3);
  const [c2, setC2] = useState(3);
  const [j2, setJ2] = useState(4);
  const [zaporne, setZaporne] = useState(false);

  const a = zl(c1, j1);
  const b = zl(c2, j2);
  const znak = porovnejHodnoty(a, b);
  const od = zaporne ? -2 : 0;

  const vysvetleni =
    znak === '='
      ? 'Oba zlomky leží ve stejném bodě. Jsou to dva různé zápisy téhož čísla.'
      : `Na číselné ose je větší to číslo, které leží víc vpravo. Proto platí:`;

  function prepniZaporne() {
    if (zaporne) {
      if (c1 < 0) setC1(-c1);
      if (c2 < 0) setC2(-c2);
    }
    setZaporne(!zaporne);
  }

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Zlomky na číselné ose</h3>
        </div>
        <div class="seg" role="group" aria-label="Rozsah osy">
          <button type="button" aria-pressed={!zaporne} onClick={() => zaporne && prepniZaporne()}>
            od 0 do 2
          </button>
          <button type="button" aria-pressed={zaporne} onClick={() => !zaporne && prepniZaporne()}>
            i záporné
          </button>
        </div>
      </div>

      <div class="oz-volby">
        <Volba c={c1} j={j1} setC={setC1} setJ={setJ1} nazev="Zlomek A" barva="var(--frac-a)" zaporne={zaporne} />
        <Volba c={c2} j={j2} setC={setC2} setJ={setJ2} nazev="Zlomek B" barva="var(--frac-b)" zaporne={zaporne} />
      </div>

      <CiselnaOsa
        od={od}
        do={2}
        deleni={[
          { j: j1, barva: 'var(--frac-a)', nahore: true },
          { j: j2, barva: 'var(--frac-b)', nahore: false },
        ]}
        body={[
          { c: c1, j: j1, barva: 'var(--frac-a)', nahore: true },
          { c: c2, j: j2, barva: 'var(--frac-b)', nahore: false },
        ]}
        popis={`Číselná osa od ${od} do 2. Zlomek A je ${c1}/${j1}, zlomek B je ${c2}/${j2}.`}
      />

      <p class="model-komentar">
        Úsek mezi dvěma celými čísly rozdělíme na tolik stejných dílků, kolik je ve jmenovateli. Čitatel říká, kolik dílků odpočítáme od nuly
        {zaporne ? ' (u záporného zlomku doleva)' : ''}.
      </p>
      <p class="model-komentar">{vysvetleni}</p>
      <Tex t={`${tex(a)} ${znak} ${tex(b)}`} blok class="model-rovnice" />
      {c1 === c2 && j1 !== j2 && c1 > 0 && (
        <p class="model-komentar">Stejný čitatel: větší je zlomek s menším jmenovatelem, protože jeho dílky jsou větší.</p>
      )}
      {zaporne && c1 < 0 && c2 < 0 && znak !== '=' && (
        <p class="model-komentar">
          Pozor u záporných čísel: větší je to, které je blíž nule. Například <Tex t="-\frac{1}{3} > -\frac{1}{2}" />.
        </p>
      )}
      <p class="visually-hidden" aria-live="polite">
        Zlomek A {znak === '<' ? 'je menší než' : znak === '>' ? 'je větší než' : 'se rovná'} zlomek B.
      </p>

      <style>{`
        .oz-volby { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-bottom: 8px; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.2rem; }
        @media (max-width: 560px) {
          .oz-volby { gap: 8px; }
        }
      `}</style>
    </div>
  );
}
