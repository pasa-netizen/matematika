import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import Prouzek from './Prouzek';
import { nsn, nsd, zl, tex, type Operace } from '../lib/zlomky';

const MAX_J = 10;

function VolbaZlomku({ c, j, setC, setJ, nazev, barva }: { c: number; j: number; setC: (v: number) => void; setJ: (v: number) => void; nazev: string; barva: string }) {
  return (
    <div class="volba-zlomku" style={`--b:${barva}`}>
      <div class="volba-nazev">{nazev}</div>
      <div class="volba-zlomek">
        <Stepper hodnota={c} min={0} max={j} onZmena={setC} popis={`${nazev}, čitatel`} />
        <div class="volba-cara" />
        <Stepper
          hodnota={j}
          min={2}
          max={MAX_J}
          onZmena={(nj) => {
            setJ(nj);
            if (c > nj) setC(nj);
          }}
          popis={`${nazev}, jmenovatel`}
        />
      </div>
    </div>
  );
}

const KROKY = ['Zlomky', 'Stejné dílky', 'Výsledek'] as const;

/** 1 dílek, 2–4 dílky, 0 a 5+ dílků */
const dilky = (n: number) => `${n} ${n === 1 ? 'dílek' : n >= 2 && n <= 4 ? 'dílky' : 'dílků'}`;

export default function ModelZlomku() {
  const [c1, setC1] = useState(1);
  const [j1, setJ1] = useState(2);
  const [c2, setC2] = useState(1);
  const [j2, setJ2] = useState(3);
  const [op, setOp] = useState<Operace>('+');
  const [krok, setKrok] = useState(0);

  const L = nsn(j1, j2);
  const k1 = L / j1;
  const k2 = L / j2;
  const A = c1 * k1;
  const B = c2 * k2;
  const zaporny = op === '-' && B > A;
  const vysledekC = op === '+' ? A + B : A - B;

  const zmena = (fn: (v: number) => void) => (v: number) => {
    fn(v);
    setKrok(0);
  };

  const ta = `\\frac{${c1}}{${j1}}`;
  const tb = `\\frac{${c2}}{${j2}}`;
  const opT = op === '+' ? '+' : '-';
  const barvaA = { barva: 'var(--frac-a)', svetla: 'var(--frac-a-soft)' };
  const barvaB = { barva: 'var(--frac-b)', svetla: 'var(--frac-b-soft)' };

  // výsledné proužky
  const vysledne = [];
  if (op === '+') {
    const prvni = Math.min(L, A + B);
    vysledne.push(
      <Prouzek
        key="v1"
        dilu={L}
        useky={[
          { pocet: A, ...barvaA },
          { pocet: prvni - A, ...barvaB },
        ]}
        popis={`Výsledek: ${Math.min(L, A + B)} z ${L} dílků`}
      />,
    );
    if (A + B > L) {
      vysledne.push(<Prouzek key="v2" dilu={L} useky={[{ pocet: A + B - L, ...barvaB }]} popis={`Druhý celek: ${A + B - L} z ${L} dílků`} />);
    }
  } else if (!zaporny) {
    vysledne.push(
      <Prouzek
        key="v1"
        dilu={L}
        useky={[
          { pocet: A - B, ...barvaA },
          { pocet: B, ...barvaB, odebrano: true },
        ]}
        popis={`Z ${A} dílků odebereme ${B}, zbude ${A - B} z ${L}`}
      />,
    );
  }

  const v = zl(vysledekC, L);
  const d = nsd(v.c, v.j);
  let rovnice = '';
  if (krok === 0) rovnice = `${ta} ${opT} ${tb} = \\;?`;
  if (krok === 1) rovnice = `${ta} = \\frac{${A}}{${L}} \\qquad ${tb} = \\frac{${B}}{${L}}`;
  if (krok === 2 && !zaporny) {
    rovnice = `${ta} ${opT} ${tb} = \\frac{${A}}{${L}} ${opT} \\frac{${B}}{${L}} = \\frac{${vysledekC}}{${L}}`;
    if (vysledekC === 0) rovnice += ' = 0';
    else if (d > 1) rovnice += ` = ${tex({ c: v.c / d, j: v.j / d })}`;
    if (vysledekC !== 0 && v.c / d > v.j / d && v.j / d !== 1) rovnice += ` = ${tex({ c: v.c / d, j: v.j / d }, { smisene: true })}`;
  }

  let komentar = '';
  if (krok === 0)
    komentar =
      j1 === j2
        ? 'Oba proužky jsou rozdělené na stejně velké dílky. Můžeme je rovnou sčítat nebo odčítat.'
        : `Dílky mají různou velikost: jeden proužek má ${dilky(j1)}, druhý ${dilky(j2)}. Takové dílky nemůžeme rovnou sčítat ani odčítat.`;
  if (krok === 1)
    komentar =
      j1 === j2
        ? 'Dílky už jsou stejné, nic nedělíme.'
        : `Každý proužek rozdělíme jemněji tak, aby oba měly ${L} stejných dílků (${L} je nejmenší společný násobek čísel ${j1} a ${j2}). Obarvená část se nezmění, jen se skládá z menších dílků: ${dilky(c1)} → ${dilky(A)}, ${dilky(c2)} → ${dilky(B)}.`;
  if (krok === 2)
    komentar = zaporny
      ? 'Druhý zlomek je větší než první, výsledek by byl záporný. Se zápornými zlomky se naučíš počítat v tématu Racionální čísla. Zkus první zlomek zvětšit.'
      : op === '+'
        ? `Teď už jsou všechny dílky stejné, takže je stačí spočítat: ${A} + ${B} = ${A + B}, tedy ${dilky(A + B)} z ${L}.`
        : `Z ${A} dílků odebereme ${B} (šrafované), zbude ${dilky(A - B)} z ${L}.`;

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Proužky: proč potřebujeme stejné dílky</h3>
        </div>
        <div class="seg" role="group" aria-label="Operace">
          <button type="button" aria-pressed={op === '+'} onClick={() => (setOp('+'), setKrok(0))}>
            Sčítání
          </button>
          <button type="button" aria-pressed={op === '-'} onClick={() => (setOp('-'), setKrok(0))}>
            Odčítání
          </button>
        </div>
      </div>

      <div class="model-volby">
        <VolbaZlomku c={c1} j={j1} setC={zmena(setC1)} setJ={zmena(setJ1)} nazev="První zlomek" barva="var(--frac-a)" />
        <div class="model-op" aria-hidden="true">
          {op === '+' ? '+' : '−'}
        </div>
        <VolbaZlomku c={c2} j={j2} setC={zmena(setC2)} setJ={zmena(setJ2)} nazev="Druhý zlomek" barva="var(--frac-b)" />
      </div>

      <div class="model-kroky seg" role="tablist" aria-label="Kroky modelu">
        {KROKY.map((n, i) => (
          <button key={n} type="button" role="tab" aria-selected={krok === i} onClick={() => setKrok(i)}>
            {i + 1}. {n}
          </button>
        ))}
      </div>

      <div class="model-platno">
        {krok < 2 && (
          <>
            <div class="model-radek">
              <Tex class="model-stitek" t={krok === 1 ? `\\dfrac{${A}}{${L}}` : `\\dfrac{${c1}}{${j1}}`} />
              <Prouzek dilu={krok === 1 ? L : j1} hrube={krok === 1 ? j1 : undefined} useky={[{ pocet: krok === 1 ? A : c1, ...barvaA }]} popis={krok === 1 ? `První zlomek: ${A} z ${L} dílků` : `První zlomek: ${c1} z ${j1} dílků`} />
            </div>
            <div class="model-radek">
              <Tex class="model-stitek" t={krok === 1 ? `\\dfrac{${B}}{${L}}` : `\\dfrac{${c2}}{${j2}}`} />
              <Prouzek dilu={krok === 1 ? L : j2} hrube={krok === 1 ? j2 : undefined} useky={[{ pocet: krok === 1 ? B : c2, ...barvaB }]} popis={krok === 1 ? `Druhý zlomek: ${B} z ${L} dílků` : `Druhý zlomek: ${c2} z ${j2} dílků`} />
            </div>
          </>
        )}
        {krok === 2 &&
          (zaporny ? null : (
            vysledne.map((p, i) => (
              <div class="model-radek" key={i}>
                {vysledne.length > 1 ? (
                  <span class="model-stitek">{i + 1}. celek</span>
                ) : (
                  <Tex class="model-stitek" t={`\\dfrac{${vysledekC}}{${L}}`} />
                )}
                {p}
              </div>
            ))
          ))}
      </div>

      <p class="model-komentar">{komentar}</p>
      {rovnice && <Tex t={rovnice} blok class="model-rovnice" />}

      <div class="radek model-nav">
        {krok < 2 ? (
          <button type="button" class="btn btn-primary" onClick={() => setKrok(krok + 1)}>
            Další krok →
          </button>
        ) : (
          <button type="button" class="btn" onClick={() => setKrok(0)}>
            ↺ Znovu od začátku
          </button>
        )}
      </div>

      <svg width="0" height="0" style="position:absolute" aria-hidden="true">
        <defs>
          <pattern id="srafy" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" fill="var(--bg-sunk)" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--frac-b)" stroke-width="3" />
          </pattern>
        </defs>
      </svg>

      <style>{`
        .model-volby { display: flex; flex-wrap: wrap; gap: 16px; align-items: center; margin-bottom: 16px; }
        .model-op { font-size: 2rem; font-weight: 700; color: var(--ink-2); }
        .model-kroky { margin: 4px 0 16px; }
        .model-platno { display: grid; gap: 12px; min-height: 116px; align-content: center; }
        .model-radek { display: grid; grid-template-columns: 4.5rem 1fr; align-items: center; gap: 12px; }
        .model-stitek { text-align: right; color: var(--ink-2); font-size: 1rem; }
        .model-komentar { margin: 16px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; }
        .model-nav { margin-top: 8px; }
        @media (max-width: 560px) {
          .model-radek { grid-template-columns: 3rem 1fr; gap: 8px; }
          .model-volby { gap: 6px; flex-wrap: nowrap; justify-content: center; }
          .model-op { font-size: 1.5rem; }
        }
      `}</style>
    </div>
  );
}
