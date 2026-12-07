import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { odmocninaPostup, texC } from '../lib/mocniny';
import { texD } from '../lib/desetinna';
import { zl } from '../lib/zlomky';

type Rezim = 'ctverec' | 'krychle' | 'odmocnina';

const NAZVY: Record<Rezim, string> = {
  ctverec: 'Druhá mocnina: obsah čtverce',
  krychle: 'Třetí mocnina: krychle z kostiček',
  odmocnina: 'Odmocnina: strana čtverce z obsahu',
};

/**
 * Interaktivní model k tématu 2.13 (RVP: „Interpretuje druhou a třetí mocninu pomocí geometrických modelů.“).
 * Čtverec a × a ze čtverečků, krychle a × a × a z kostiček a strana čtverce o daném obsahu
 * (odmocnina leží mezi stranami dvou sousedních „celých“ čtverců).
 */
export default function ModelMocniny({ vychozi = 'ctverec' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'ctverec'} onClick={() => setRezim('ctverec')}>
            Čtverec
          </button>
          <button type="button" aria-pressed={rezim === 'krychle'} onClick={() => setRezim('krychle')}>
            Krychle
          </button>
          <button type="button" aria-pressed={rezim === 'odmocnina'} onClick={() => setRezim('odmocnina')}>
            Odmocnina
          </button>
        </div>
      </div>
      {rezim === 'ctverec' ? <Ctverec /> : rezim === 'krychle' ? <Krychle /> : <Odmocnina />}
      <style>{`
        .mm-volby { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; justify-content: center; margin-bottom: 12px; }
        .mm-volba { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); }
        .mm-svg { display: block; width: 100%; max-width: 340px; height: auto; margin: 0 auto; }
        .mm-rovnice { font-size: 1.1rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mm-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mm-posuvnik { width: min(100%, 320px); accent-color: var(--accent); }
        .mm-svg text { font-family: var(--font); fill: var(--ink-2); font-size: 13px; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Ctverec() {
  const [a, setA] = useState(4);
  const W = 260;
  const u = W / a;
  const x0 = 30;
  const y0 = 10;
  const bunky = [];
  for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) bunky.push(<rect key={`${i}-${j}`} x={x0 + j * u} y={y0 + i * u} width={u} height={u} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width={a > 9 ? 0.8 : 1.2} />);
  return (
    <>
      <div class="mm-volby">
        <label class="mm-volba">
          Strana <Stepper hodnota={a} min={1} max={12} onZmena={setA} popis="Strana čtverce" />
        </label>
      </div>
      <svg class="mm-svg" viewBox={`0 0 ${x0 + W + 10} ${y0 + W + 30}`} role="img" aria-label={`Čtverec o straně ${a} rozdělený na ${a * a} čtverečků.`}>
        {bunky}
        <rect x={x0} y={y0} width={W} height={W} fill="none" stroke="var(--ink)" stroke-width="2" />
        <text x={x0 + W / 2} y={y0 + W + 20} text-anchor="middle">{a}</text>
        <text x={x0 - 10} y={y0 + W / 2 + 4} text-anchor="end">{a}</text>
      </svg>
      <div class="mm-rovnice">
        <Tex t={`${a}^2 = ${a} \\cdot ${a} = ${a * a}`} />
      </div>
      <p class="mm-komentar">
        Čtverec o straně {a} má {a} řad po {a} čtverečcích, celkem {a * a} {a * a === 1 ? 'čtvereček' : a * a <= 4 ? 'čtverečky' : 'čtverečků'}. Proto se druhé mocnině říká také <strong>čtverec</strong> čísla. Zkus stranu zdvojnásobit: obsah bude čtyřikrát větší.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Krychle() {
  const [a, setA] = useState(3);
  // volné rovnoběžné promítání: hloubka zkrácená na polovinu a pod úhlem 45°
  const L = 190;
  const u = L / a;
  const k = 0.5 * Math.SQRT1_2;
  const D = L * k;
  const x0 = 20;
  const y0 = 20 + D;
  const car = [];
  const c = (x: number, y: number) => `${x.toFixed(1)},${y.toFixed(1)}`;
  // přední stěna
  for (let i = 1; i < a; i++) {
    car.push(<line key={`pv${i}`} x1={x0 + i * u} y1={y0} x2={x0 + i * u} y2={y0 + L} />);
    car.push(<line key={`ph${i}`} x1={x0} y1={y0 + i * u} x2={x0 + L} y2={y0 + i * u} />);
  }
  // horní stěna
  for (let i = 1; i < a; i++) {
    car.push(<line key={`hv${i}`} x1={x0 + i * u} y1={y0} x2={x0 + i * u + D} y2={y0 - D} />);
    car.push(<line key={`hh${i}`} x1={x0 + i * u * k} y1={y0 - i * u * k} x2={x0 + L + i * u * k} y2={y0 - i * u * k} />);
  }
  // boční stěna
  for (let i = 1; i < a; i++) {
    car.push(<line key={`bv${i}`} x1={x0 + L + i * u * k} y1={y0 - i * u * k} x2={x0 + L + i * u * k} y2={y0 + L - i * u * k} />);
    car.push(<line key={`bh${i}`} x1={x0 + L} y1={y0 + i * u} x2={x0 + L + D} y2={y0 - D + i * u} />);
  }
  const W = x0 + L + D + 30;
  const H = y0 + L + 30;
  return (
    <>
      <div class="mm-volby">
        <label class="mm-volba">
          Hrana <Stepper hodnota={a} min={1} max={8} onZmena={setA} popis="Hrana krychle" />
        </label>
      </div>
      <svg class="mm-svg" viewBox={`0 0 ${W.toFixed(0)} ${H.toFixed(0)}`} role="img" aria-label={`Krychle s hranou ${a} složená z ${a ** 3} kostiček.`}>
        <polygon points={`${c(x0, y0)} ${c(x0 + L, y0)} ${c(x0 + L + D, y0 - D)} ${c(x0 + D, y0 - D)}`} fill="var(--bg-sunk)" />
        <polygon points={`${c(x0 + L, y0)} ${c(x0 + L + D, y0 - D)} ${c(x0 + L + D, y0 - D + L)} ${c(x0 + L, y0 + L)}`} fill="var(--frac-b-soft)" />
        <rect x={x0} y={y0} width={L} height={L} fill="var(--frac-a-soft)" />
        <g stroke="var(--ink-3)" stroke-width={a > 6 ? 0.7 : 1}>{car}</g>
        <g fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round">
          <rect x={x0} y={y0} width={L} height={L} />
          <polyline points={`${c(x0, y0)} ${c(x0 + D, y0 - D)} ${c(x0 + L + D, y0 - D)} ${c(x0 + L + D, y0 - D + L)} ${c(x0 + L, y0 + L)}`} />
          <line x1={x0 + L} y1={y0} x2={x0 + L + D} y2={y0 - D} />
        </g>
        <text x={x0 + L / 2} y={y0 + L + 20} text-anchor="middle">{a}</text>
        <text x={x0 + L + D + 8} y={y0 - D + L / 2 + 4}>{a}</text>
        <text x={x0 + D / 2 - 6} y={y0 - D / 2 - 2} text-anchor="end">{a}</text>
      </svg>
      <div class="mm-rovnice">
        <Tex t={`${a}^3 = ${a} \\cdot ${a} \\cdot ${a} = ${a * a} \\cdot ${a} = ${a ** 3}`} />
      </div>
      <p class="mm-komentar">
        Krychle s hranou {a} má {a} {a === 1 ? 'vrstvu' : a <= 4 ? 'vrstvy' : 'vrstev'} a v každé je {a} · {a} = {a * a} {a * a === 1 ? 'kostička' : a * a <= 4 ? 'kostičky' : 'kostiček'}. Celkem {a ** 3} {a ** 3 === 1 ? 'kostička' : a ** 3 <= 4 ? 'kostičky' : 'kostiček'}. Proto se třetí mocnině říká také <strong>krychle</strong> čísla.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

function Odmocnina() {
  const [S, setS] = useState(50);
  const r = odmocninaPostup({ h: zl(S), zapis: 'cele' }, { zaokrouhlit: 2 });
  const a = Math.floor(Math.sqrt(S));
  const presne = a * a === S;
  const max = presne ? a : a + 1;
  const W = 260;
  const u = W / Math.max(1, max);
  const x0 = 34;
  const y0 = 10;
  const s = Math.sqrt(S) * u;
  const strana = presne ? String(a) : texD(r.priblizne!).replace('{,}', ',');
  return (
    <>
      <div class="mm-volby">
        <label class="mm-volba">
          Obsah <Stepper hodnota={S} min={1} max={150} onZmena={setS} popis="Obsah čtverce" />
        </label>
        <input class="mm-posuvnik" type="range" min={1} max={150} value={S} onInput={(e) => setS(Number((e.target as HTMLInputElement).value))} aria-label="Obsah čtverce" />
      </div>
      <svg class="mm-svg" viewBox={`0 0 ${x0 + W + 10} ${y0 + W + 30}`} role="img" aria-label={presne ? `Čtverec o obsahu ${S} má stranu ${a}.` : `Čtverec o obsahu ${S} má stranu mezi ${a} a ${a + 1}.`}>
        {!presne && (
          <rect x={x0} y={y0 + W - (a + 1) * u} width={(a + 1) * u} height={(a + 1) * u} fill="none" stroke="var(--frac-b)" stroke-width="1.5" stroke-dasharray="6 4" />
        )}
        <rect x={x0} y={y0 + W - s} width={s} height={s} fill="var(--frac-a-soft)" stroke="var(--frac-a)" stroke-width="2.5" />
        {!presne && a > 0 && <rect x={x0} y={y0 + W - a * u} width={a * u} height={a * u} fill="none" stroke="var(--frac-b)" stroke-width="1.5" stroke-dasharray="6 4" />}
        <text x={x0 + s / 2} y={y0 + W + 20} text-anchor="middle">
          {presne ? `strana ${a}` : `strana ≐ ${strana}`}
        </text>
      </svg>
      <div class="mm-rovnice">
        <Tex
          t={
            presne
              ? `\\sqrt{${texC(S)}} = ${a} \\quad\\text{protože}\\quad ${a}^2 = ${texC(S)}`
              : `${a}^2 = ${a * a} < ${S} < ${(a + 1) ** 2} = ${a + 1}^2 \\quad\\Rightarrow\\quad ${a} < \\sqrt{${S}} < ${a + 1}`
          }
        />
      </div>
      <p class="mm-komentar">
        {presne
          ? `Čtverec o obsahu ${S} má stranu přesně ${a}. Číslo ${S} je druhou mocninou celého čísla.`
          : `Obsah ${S} leží mezi ${a * a} a ${(a + 1) ** 2}, proto strana leží mezi ${a} a ${a + 1} (čárkované čtverce). Přesně ji celým číslem ani zlomkem zapsat nejde, zaokrouhlená na setiny je ${strana}.`}
      </p>
    </>
  );
}
