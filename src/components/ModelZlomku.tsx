import { useState } from 'preact/hooks';
import Tex from './Tex';
import { nsn, nsd, zl, tex, type Operace } from '../lib/zlomky';

const SIRKA = 600;
const VYSKA = 46;
const MAX_J = 10;

interface ProuzekProps {
  /** počet dílků proužku */
  dilu: number;
  /** kolik dílků je obarveno a jakou barvou: [počet, barva, světlá barva, šrafovat?] */
  useky: { pocet: number; barva: string; svetla: string; odebrano?: boolean }[];
  /** původní (hrubé) dělení – nakreslí se silnými čarami, ostatní dělicí čáry budou tenké */
  hrube?: number;
  popis: string;
}

function Prouzek({ dilu, useky, hrube, popis }: ProuzekProps) {
  const w = SIRKA / dilu;
  const bunky = [];
  let i = 0;
  for (const u of useky) {
    for (let k = 0; k < u.pocet && i < dilu; k++, i++) {
      bunky.push(
        <rect
          key={`f${i}`}
          x={i * w}
          y={0}
          width={w}
          height={VYSKA}
          fill={u.odebrano ? 'url(#srafy)' : u.barva}
          opacity={u.odebrano ? 1 : 0.92}
        />,
      );
    }
  }
  const cary = [];
  for (let k = 1; k < dilu; k++) {
    const silna = hrube === undefined || (k * hrube) % dilu === 0;
    cary.push(
      <line
        key={`d${k}`}
        x1={k * w}
        x2={k * w}
        y1={0}
        y2={VYSKA}
        stroke="var(--ink)"
        stroke-opacity={silna ? 0.75 : 0.35}
        stroke-width={silna ? 2 : 1}
        stroke-dasharray={silna ? undefined : '4 3'}
      />,
    );
  }
  return (
    <svg class="prouzek" viewBox={`-2 -2 ${SIRKA + 4} ${VYSKA + 4}`} role="img" aria-label={popis} preserveAspectRatio="none">
      <rect x={0} y={0} width={SIRKA} height={VYSKA} fill="var(--bg-sunk)" />
      {bunky}
      {cary}
      <rect x={0} y={0} width={SIRKA} height={VYSKA} fill="none" stroke="var(--ink)" stroke-width="2" rx="3" />
    </svg>
  );
}

function Stepper({ hodnota, min, max, onZmena, popis }: { hodnota: number; min: number; max: number; onZmena: (v: number) => void; popis: string }) {
  return (
    <div class="stepper" role="group" aria-label={popis}>
      <button type="button" class="btn btn-ghost" disabled={hodnota <= min} onClick={() => onZmena(hodnota - 1)} aria-label={`${popis}: méně`}>
        −
      </button>
      <span class="stepper-hodnota" aria-live="polite">
        {hodnota}
      </span>
      <button type="button" class="btn btn-ghost" disabled={hodnota >= max} onClick={() => onZmena(hodnota + 1)} aria-label={`${popis}: více`}>
        +
      </button>
    </div>
  );
}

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
        .volba-zlomku { border: 2px solid var(--b); border-radius: 12px; padding: 8px 12px; background: var(--bg); }
        .volba-nazev { font-size: .8rem; font-weight: 700; color: var(--b); text-transform: uppercase; letter-spacing: .05em; text-align: center; }
        .volba-zlomek { display: grid; justify-items: center; gap: 2px; }
        .volba-cara { width: 100%; height: 3px; background: var(--ink); border-radius: 2px; }
        .stepper { display: flex; align-items: center; gap: 4px; }
        .stepper .btn { min-height: 36px; width: 36px; padding: 0; font-size: 1.2rem; }
        .stepper-hodnota { font-size: 1.5rem; font-weight: 700; min-width: 2ch; text-align: center; font-variant-numeric: tabular-nums; }
        .model-op { font-size: 2rem; font-weight: 700; color: var(--ink-2); }
        .model-kroky { margin: 4px 0 16px; }
        .model-platno { display: grid; gap: 12px; min-height: 116px; align-content: center; }
        .model-radek { display: grid; grid-template-columns: 4.5rem 1fr; align-items: center; gap: 12px; }
        .model-stitek { text-align: right; color: var(--ink-2); font-size: 1rem; }
        .prouzek { width: 100%; height: 46px; display: block; }
        .model-komentar { margin: 16px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; }
        .model-nav { margin-top: 8px; }
        @media (max-width: 560px) {
          .model-radek { grid-template-columns: 3rem 1fr; gap: 8px; }
          .prouzek { height: 38px; }
          .model-volby { gap: 6px; flex-wrap: nowrap; justify-content: center; }
          .volba-zlomku { padding: 6px; }
          .volba-nazev { font-size: .68rem; }
          .stepper .btn { width: 28px; }
          .stepper-hodnota { font-size: 1.3rem; }
          .model-op { font-size: 1.5rem; }
        }
      `}</style>
    </div>
  );
}
