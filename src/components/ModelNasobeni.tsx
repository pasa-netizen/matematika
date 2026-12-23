import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import TextSMat from './TextSMat';
import { nsd, tex, zkrat, zl } from '../lib/zlomky';
import { textBezTex } from '../lib/priklad';
import { vydel } from '../lib/zlomky-nasobeni';

type Rezim = 'nasobeni' | 'deleni';

/** 1 dílek, 2–4 dílky, 0 a 5+ dílků */
const dilky = (n: number) => `${n} ${n === 1 ? 'dílek' : n >= 2 && n <= 4 ? 'dílky' : 'dílků'}`;
/** zlomek jako text s matematikou pro TextSMat */
const texZ = (c: number, j: number) => `$${j === 1 ? String(c) : `\\frac{${c}}{${j}}`}$`;

/**
 * Interaktivní model násobení a dělení zlomků.
 * Násobení: zlomek ze zlomku na tabulce čokolády (obdélníkový model).
 * Dělení: kolikrát se dělitel vejde do dělence (na číselné ose).
 */
export default function ModelNasobeni({ vychozi = 'nasobeni' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'nasobeni' ? 'Násobení: zlomek ze zlomku' : 'Dělení: kolikrát se vejde'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'nasobeni'} onClick={() => setRezim('nasobeni')}>
            Násobení
          </button>
          <button type="button" aria-pressed={rezim === 'deleni'} onClick={() => setRezim('deleni')}>
            Dělení
          </button>
        </div>
      </div>
      {rezim === 'nasobeni' ? <Nasobeni /> : <Deleni />}
      <style>{`
        .mn-volby { display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch; justify-content: center; margin-bottom: 16px; }
        .mn-svg { display: block; width: 100%; max-width: 420px; height: auto; margin: 0 auto; }
        .mn-osa { display: block; width: 100%; height: auto; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; overflow-x: auto; overflow-y: hidden; }
        .mn-legenda { display: flex; flex-wrap: wrap; gap: 8px 16px; justify-content: center; font-size: .9rem; color: var(--ink-2); margin-top: 8px; }
        .mn-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; background: var(--c); border: 1px solid var(--ink-3); }
        @media (max-width: 560px) { .mn-volby { gap: 8px; } }
      `}</style>
    </div>
  );
}

function VolbaZlomku(props: {
  nazev: string;
  barva: string;
  c: number;
  j: number;
  cMin?: number;
  cMax: number;
  jMin?: number;
  jMax: number;
  setC: (v: number) => void;
  setJ: (v: number) => void;
}) {
  return (
    <div class="volba-zlomku" style={`--b:${props.barva}`}>
      <div class="volba-nazev">{props.nazev}</div>
      <div class="volba-zlomek">
        <Stepper hodnota={props.c} min={props.cMin ?? 1} max={props.cMax} onZmena={props.setC} popis={`${props.nazev}: čitatel`} />
        <div class="volba-cara" />
        <Stepper hodnota={props.j} min={props.jMin ?? 2} max={props.jMax} onZmena={props.setJ} popis={`${props.nazev}: jmenovatel`} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Násobení: c/d z a/b na tabulce čokolády

function Nasobeni() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(3);
  const [c, setC] = useState(3);
  const [d, setD] = useState(4);

  const W = 360;
  const H = 240;
  const sw = W / b;
  const sh = H / d;
  const bunky = [];
  for (let s = 0; s < b; s++)
    for (let r = 0; r < d; r++) {
      const modra = s < a;
      const oranz = modra && r >= d - c;
      bunky.push(
        <rect
          key={`${s}-${r}`}
          x={s * sw}
          y={r * sh}
          width={sw}
          height={sh}
          fill={oranz ? 'var(--frac-b)' : modra ? 'var(--frac-a-soft)' : 'var(--bg-sunk)'}
          stroke="var(--ink)"
          stroke-opacity="0.35"
          stroke-width="1"
        />,
      );
    }
  const N = b * d;
  const M = a * c;
  const g = nsd(M, N);
  // dva řádky, aby se rovnice vešla i na úzký telefon
  const rovnice1 = `\\frac{${c}}{${d}} \\text{ z } \\frac{${a}}{${b}} = \\frac{${c}}{${d}} \\cdot \\frac{${a}}{${b}}`;
  const rovnice2 = `= \\frac{${c} \\cdot ${a}}{${d} \\cdot ${b}} = \\frac{${M}}{${N}}` + (g > 1 ? ` = ${tex(zkrat(zl(M, N)))}` : '');

  return (
    <>
      <div class="mn-volby">
        <VolbaZlomku nazev="Část čokolády" barva="var(--frac-a)" c={a} j={b} cMax={b} jMax={6} setC={setA} setJ={(v) => (setB(v), a > v && setA(v))} />
        <VolbaZlomku nazev="Z ní vezmu" barva="var(--frac-b)" c={c} j={d} cMax={d} jMax={6} setC={setC} setJ={(v) => (setD(v), c > v && setC(v))} />
      </div>
      <svg class="mn-svg" viewBox={`-2 -2 ${W + 4} ${H + 4}`} role="img" aria-label={`Tabulka čokolády ${b} krát ${d} dílků. Modře ${a}/${b} čokolády, z toho oranžově ${c}/${d}, tedy ${M} dílků z ${N}.`}>
        {bunky}
        {Array.from({ length: b - 1 }, (_, k) => (
          <line key={`s${k}`} x1={(k + 1) * sw} x2={(k + 1) * sw} y1={0} y2={H} stroke="var(--ink)" stroke-width="2" stroke-opacity="0.8" />
        ))}
        <rect x={0} y={0} width={W} height={H} fill="none" stroke="var(--ink)" stroke-width="2.5" rx="3" />
      </svg>
      <div class="mn-legenda">
        <span>
          <i class="mn-vzorek" style="--c:var(--frac-a-soft)" aria-hidden="true" />
          <Tex t={`\\frac{${a}}{${b}}`} /> čokolády (modré sloupce)
        </span>
        <span>
          <i class="mn-vzorek" style="--c:var(--frac-b)" aria-hidden="true" />
          <Tex t={`\\frac{${c}}{${d}}`} /> z modré části (oranžově)
        </span>
      </div>
      <p class="model-komentar">
        Čokoládu jsme svisle rozdělili na {b} {b <= 4 ? 'sloupce' : 'sloupců'} a vzali {a} z nich, to je modrá část <Tex t={`\\frac{${a}}{${b}}`} />. Pak jsme ji
        vodorovně rozdělili na {d} {d <= 4 ? 'řádky' : 'řádků'} a z modré části vzali {c}, to je oranžová část. Celá čokoláda má teď {b} · {d} = {dilky(N)} a
        oranžových je {a} · {c} = {M}. Proto násobíme čitatele čitatelem a jmenovatele jmenovatelem.
      </p>
      <Tex t={rovnice1} blok class="model-rovnice" />
      <Tex t={rovnice2} blok class="model-rovnice" />
      {M < Math.min(a * d, b * c) && (
        <p class="model-komentar">
          Všimni si, že výsledek je menší než oba zlomky. Když bereš jen část z něčeho, dostaneš méně, než jsi měl/a.
        </p>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Dělení: kolikrát se c/d vejde do a/b

function Deleni() {
  const [a, setA] = useState(3);
  const [b, setB] = useState(2);
  const [c, setC] = useState(1);
  const [d, setD] = useState(4);

  const p = a / b;
  const q = c / d;
  const max = Math.max(1, Math.ceil(Math.max(p, q) - 1e-9));
  const W = 360;
  const OK = 16;
  const x = (v: number) => OK + (v / max) * (W - 2 * OK);
  const vysledek = vydel(zl(a, b), zl(c, d));
  const cele = Math.floor((a * d) / (b * c));
  const zbytek = zl(a * d - cele * b * c, b * c); // zbytek jako část dělitele
  const kusy = [];
  for (let k = 0; k < cele && k < 60; k++) {
    kusy.push(
      <g key={k}>
        <rect x={x(k * q)} y={74} width={x(q) - x(0)} height={22} fill="var(--frac-b)" opacity={k % 2 ? 0.65 : 0.95} stroke="var(--bg-elev)" stroke-width="1.5" />
        {x(q) - x(0) > 16 && (
          <text x={x(k * q + q / 2)} y={90} text-anchor="middle" font-size="12" font-weight="700" fill="var(--bg-elev)">
            {k + 1}
          </text>
        )}
      </g>,
    );
  }
  if (zbytek.c > 0) {
    kusy.push(
      <g key="z">
        <rect x={x(cele * q)} y={74} width={x(q) - x(0)} height={22} fill="none" stroke="var(--frac-b)" stroke-width="1.5" stroke-dasharray="4 3" />
        <rect x={x(cele * q)} y={74} width={x((zbytek.c / zbytek.j) * q) - x(0)} height={22} fill="var(--frac-b-soft)" stroke="var(--frac-b)" stroke-width="1.5" />
      </g>,
    );
  }
  const ticky = [];
  for (let k = 0; k <= max * b; k++) ticky.push(<line key={`b${k}`} x1={x(k / b)} x2={x(k / b)} y1={34} y2={42} stroke="var(--frac-a)" stroke-width="2" />);
  for (let k = 0; k <= max * d; k++) ticky.push(<line key={`d${k}`} x1={x(k / d)} x2={x(k / d)} y1={102} y2={110} stroke="var(--frac-b)" stroke-width="2" />);
  const zz = zkrat(zbytek);
  const rovnice = `\\frac{${a}}{${b}} : \\frac{${c}}{${d}} = \\frac{${a}}{${b}} \\cdot \\frac{${d}}{${c}} = ${tex(vysledek)}${vysledek.j !== 1 && vysledek.c > vysledek.j ? ` = ${tex(vysledek, { smisene: true })}` : ''}`;

  let komentar: string;
  if (zbytek.c === 0) komentar = `Oranžový dílek ${texZ(c, d)} se do modrého úseku ${texZ(a, b)} vejde přesně ${cele}krát.`;
  else if (cele === 0) komentar = `Oranžový dílek ${texZ(c, d)} je delší než modrý úsek ${texZ(a, b)}, celý se tam nevejde. Vejde se jen jeho část: ${texZ(zz.c, zz.j)} dílku.`;
  else komentar = `Oranžový dílek ${texZ(c, d)} se do modrého úseku ${texZ(a, b)} vejde ${cele}krát celý a ještě ${texZ(zz.c, zz.j)} dílku (čárkovaně).`;

  return (
    <>
      <div class="mn-volby">
        <VolbaZlomku nazev="Dělenec" barva="var(--frac-a)" c={a} j={b} cMax={3 * b} jMin={1} jMax={6} setC={setA} setJ={(v) => (setB(v), a > 3 * v && setA(3 * v))} />
        <VolbaZlomku nazev="Dělitel" barva="var(--frac-b)" c={c} j={d} cMax={2 * d} jMin={1} jMax={8} setC={setC} setJ={(v) => (setD(v), c > 2 * v && setC(2 * v))} />
      </div>
      <svg class="mn-osa" viewBox={`0 0 ${W} 136`} role="img" aria-label={`Úsek dlouhý ${a}/${b} a dílky dlouhé ${c}/${d}. Vejde se jich ${textBezTex(tex(vysledek))}.`}>
        <rect x={x(0)} y={12} width={x(p) - x(0)} height={22} fill="var(--frac-a)" opacity="0.9" rx="2" />
        {ticky}
        <line x1={OK - 8} x2={W - OK + 10} y1={56} y2={56} stroke="var(--ink)" stroke-width="2" />
        {Array.from({ length: max + 1 }, (_, n) => (
          <g key={n}>
            <line x1={x(n)} x2={x(n)} y1={46} y2={66} stroke="var(--ink)" stroke-width="2.5" />
            <text x={x(n)} y={130} text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">
              {n}
            </text>
          </g>
        ))}
        {kusy}
      </svg>
      <p class="model-komentar">
        Dělit znamená zjistit, <strong>kolikrát se dělitel vejde do dělence</strong>. <TextSMat text={komentar} />
      </p>
      <Tex t={rovnice} blok class="model-rovnice" />
    </>
  );
}
