import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { SitValce, Valec } from './ObrazekTeleso';
import { kratR, plusR, r, texR, type R } from '../lib/mocniny-deseti';

/**
 * Interaktivní model k tématu 2.25 (RVP ZV9-008 Splněno: síť válce): váleček na malování, který
 * za jednu otáčku obtiskne obdélník pláště 2πr × v; válec a jeho síť (dvě podstavy a plášť, povrch
 * S = 2 · Sp + Spl, i bez víka); válec poskládaný z plátků silných 1 cm (objem V = Sp · v, stejně
 * jako u hranolu). Čísla s π ≐ 3,14 počítá přesně (zlomky), bez zaokrouhlování.
 */

type Rezim = 'valecek' | 'sit' | 'platky';

const REZIMY: [Rezim, string, string][] = [
  ['valecek', 'Plášť', 'Plášť: váleček na malování'],
  ['sit', 'Síť a povrch', 'Povrch: válec a jeho síť'],
  ['platky', 'Objem', 'Objem: válec z plátků'],
];

const f = (x: number) => x.toFixed(1);
const PI = r(314, 100);
/** k · 3,14 jako LaTeX */
const t314 = (k: R) => texR(kratR(k, PI));

function Rozmery({ rr, setR, v, setV, rMax = 5, vMin = 1, vMax = 8 }: { rr: number; setR: (x: number) => void; v: number; setV: (x: number) => void; rMax?: number; vMin?: number; vMax?: number }) {
  return (
    <div class="mv-volby">
      <label class="mv-volba">
        Poloměr r <Stepper hodnota={rr} min={1} max={rMax} onZmena={setR} popis="Poloměr podstavy v cm" />
        cm
      </label>
      <label class="mv-volba">
        Výška v <Stepper hodnota={v} min={vMin} max={vMax} onZmena={setV} popis="Výška válce v cm" />
        cm
      </label>
    </div>
  );
}

export default function ModelValec({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'valecek');
  const nadpis = REZIMY.find((x) => x[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mv-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'valecek' && <Valecek />}
      {rezim === 'sit' && <Sit />}
      {rezim === 'platky' && <Platky />}
      <style>{`
        .mv-hlseg { max-width: 100%; flex-wrap: wrap; }
        .mv-volby { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: center; margin-bottom: 10px; }
        .mv-volba { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); max-width: 100%; }
        .mv-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 420px; margin: 0 auto 10px; }
        .mv-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mv-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mv-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2.5em; text-align: right; }
        .mv-obrazky { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: center; }
        .mv-obrazky > * { flex: 1 1 200px; max-width: 340px; min-width: 0; }
        .mv-obrazky svg { display: block; width: 100%; height: auto; margin: 0 auto; }
        .mv-obrazky text { font-family: var(--font); font-size: 13px; fill: var(--ink-2); }
        .mv-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mv-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mv-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mv-papir { fill: var(--bg-sunk); stroke: var(--ink-3); stroke-width: 1; }
        .mv-barva { fill: var(--frac-b-soft); stroke: var(--frac-b); stroke-width: 1.5; }
        .mv-valecek { fill: var(--frac-a-soft); stroke: var(--ink); stroke-width: 2; }
        .mv-ryha { stroke: var(--frac-a); stroke-width: 1.2; }
        .mv-sev { stroke: var(--frac-b); stroke-width: 3; stroke-linecap: round; }
        .mv-ryska { stroke: var(--ink-2); stroke-width: 1.5; }
        .mv-platek { fill: var(--frac-a-soft); stroke: var(--frac-a); stroke-width: 1.2; }
        .mv-platek-h { fill: var(--frac-c-soft); stroke: var(--frac-a); stroke-width: 1.2; }
        .mv-obrys { fill: none; stroke: var(--ink-3); stroke-width: 1.2; stroke-dasharray: 5 4; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Plášť: váleček obtiskne obdélník 2πr × v

function Valecek() {
  const [rr, setR] = useState(2);
  const [v, setV] = useState(5);
  const [t, setT] = useState(0);
  const W = 340;
  // měřítko podle aktuálního válečku: celá otáčka i váleček se vejdou na šířku, výška nejvýš 150
  const k = Math.min((W - 30) / (2 * Math.PI * rr + 2 * rr), 150 / v);
  const R = rr * k;
  const H = v * k;
  const x0 = 12;
  const y0 = 18;
  const ujeto = (t / 100) * 2 * Math.PI * R;
  const cx = x0 + R + ujeto;
  // shora vidíme horní polovinu válečku; bod na povrchu pod úhlem φ od vrcholu je ve vzdálenosti R · sin φ od osy
  const th = (t / 100) * 2 * Math.PI;
  const ryhy = Array.from({ length: 8 }, (_, i) => Math.PI + th + (i * Math.PI) / 4).filter((u) => Math.cos(u) > 0.05);
  const sev = Math.PI + th;
  const zmena = (fn: (x: number) => void) => (x: number) => {
    fn(x);
    setT(0);
  };
  const o = kratR(r(2 * rr), PI);
  const Spl = kratR(r(2 * rr * v), PI);
  return (
    <>
      <Rozmery rr={rr} setR={zmena(setR)} v={v} setV={zmena(setV)} vMin={2} />
      <div class="mv-posuvnik">
        <label for="mv-t">Otočit</label>
        <input id="mv-t" type="range" min={0} max={100} value={t} onInput={(e) => setT(Number((e.target as HTMLInputElement).value))} />
        <span class="mv-hodnota">{t} %</span>
      </div>
      <div class="mv-obrazky">
        <div style={{ maxWidth: '420px', flexBasis: '100%' }}>
          <svg viewBox={`0 0 ${W} ${f(y0 + H + 44)}`} role="img" aria-label={`Pohled shora: váleček s poloměrem ${rr} cm a výškou ${v} cm se valí po papíru a obtiskuje barvu. Za jednu otáčku obtiskne obdélník dlouhý jako obvod podstavy a vysoký jako váleček.`}>
            <rect x={f(x0 - 6)} y={f(y0 - 8)} width={f(W - 2 * (x0 - 6))} height={f(H + 16)} class="mv-papir" />
            {ujeto > 0.3 && <rect x={f(x0 + R)} y={f(y0)} width={f(ujeto)} height={f(H)} class="mv-barva" />}
            <rect x={f(cx - R)} y={f(y0)} width={f(2 * R)} height={f(H)} class="mv-valecek" />
            {ryhy.map((u, i) => (
              <line key={i} x1={f(cx + R * Math.sin(u))} y1={f(y0 + 1)} x2={f(cx + R * Math.sin(u))} y2={f(y0 + H - 1)} class="mv-ryha" />
            ))}
            {Math.cos(sev) > 0 && <line x1={f(cx + R * Math.sin(sev))} y1={f(y0 + 1)} x2={f(cx + R * Math.sin(sev))} y2={f(y0 + H - 1)} class="mv-sev" />}
            <line x1={f(x0 + R)} y1={f(y0 + H + 14)} x2={f(x0 + R + 2 * Math.PI * R)} y2={f(y0 + H + 14)} class="mv-ryska" />
            <line x1={f(x0 + R)} y1={f(y0 + H + 9)} x2={f(x0 + R)} y2={f(y0 + H + 19)} class="mv-ryska" />
            <line x1={f(x0 + R + 2 * Math.PI * R)} y1={f(y0 + H + 9)} x2={f(x0 + R + 2 * Math.PI * R)} y2={f(y0 + H + 19)} class="mv-ryska" />
            <text x={f(x0 + R + Math.PI * R)} y={f(y0 + H + 34)} text-anchor="middle">
              jedna otáčka: o = 2πr
            </text>
          </svg>
        </div>
      </div>
      <div class="mv-rovnice">
        <Tex t={`\\text{obtištěno: } ${(((t / 100) * 2 * Math.PI * rr)).toFixed(1).replace('.', '{,}')}\\ \\text{cm} \\times ${v}\\ \\text{cm}`} />
        {t === 100 && <Tex t={`o \\doteq 2 \\cdot 3{,}14 \\cdot ${rr} = ${texR(o)}\\ \\text{cm}`} />}
        {t === 100 && <Tex t={`S_{pl} \\doteq ${texR(o)} \\cdot ${v} = ${texR(Spl)}\\ \\text{cm}^2`} />}
      </div>
      <p class="mv-komentar">
        {t < 100
          ? 'Díváš se shora na váleček na malování, který se valí po papíru. Posouvej jezdec Otočit. Oranžový šev byl na začátku dole na papíru. Až se váleček otočí jednou, šev je zase dole.'
          : 'Jedna otáčka: barva pokryla obdélník. Je to rozvinutý plášť válce. Jedna strana je obvod podstavy 2πr (o kolik se váleček posunul), druhá výška válce v. Obsah pláště je proto 2πr · v.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Povrch: válec a síť

function Sit() {
  const [rr, setR] = useState(2);
  const [v, setV] = useState(5);
  const [bezVika, setBezVika] = useState(false);
  const r2 = r(rr * rr);
  const pl = r(2 * rr * v);
  const k = bezVika ? plusR(r2, pl) : plusR(kratR(r(2), r2), pl);
  return (
    <>
      <Rozmery rr={rr} setR={setR} v={v} setV={setV} />
      <div class="mv-volby">
        <label class="mv-volba">
          <input type="checkbox" checked={bezVika} onChange={(e) => setBezVika((e.target as HTMLInputElement).checked)} /> nádoba bez víka
        </label>
      </div>
      <div class="mv-obrazky">
        <div>
          <Valec o={{ r: rr, v, popisR: `r = ${rr}`, popisV: `v = ${v}`, bezVika }} maxW={240} maxH={190} />
        </div>
        <div>
          <SitValce o={{ r: rr, v, popisR: 'r', popisV: 'v', popisO: 'o = 2πr', jednaPodstava: bezVika }} maxW={300} maxH={260} />
        </div>
      </div>
      <div class="mv-rovnice">
        <Tex t={`S_p = \\pi \\cdot ${rr}^2 = ${rr * rr}\\pi`} />
        <Tex t={`S_{pl} = 2 \\cdot \\pi \\cdot ${rr} \\cdot ${v} = ${2 * rr * v}\\pi`} />
        <Tex t={`S = ${bezVika ? '' : '2 \\cdot '}${rr * rr}\\pi + ${2 * rr * v}\\pi = ${texR(k)}\\pi`} />
        <Tex t={`S \\doteq ${texR(k)} \\cdot 3{,}14 = ${t314(k)}\\ \\text{cm}^2`} />
      </div>
      <p class="mv-komentar">
        Rozstřihni válec podél jedné přímky pláště a odstřihni podstavy. Vzniknou {bezVika ? 'jeden kruh (dno)' : 'dva shodné kruhy'} a obdélník. Délka obdélníku je obvod podstavy, protože se jím plášť ovinul kolem kruhu. Zkus zvětšit poloměr: plášť se prodlouží a kruhy zvětší.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Objem: plátky

function Platky() {
  const [rr, setR] = useState(3);
  const [v, setV] = useState(4);
  const [n, setN] = useState(1);
  const nn = Math.min(n, v);
  const W = 260;
  const E = 0.32;
  const k = Math.min(150 / (2 * rr), 180 / (v + 2 * rr * E));
  const rx = rr * k;
  const ry = rx * E;
  const cx = W / 2;
  const yb = 14 + ry + v * k;
  const yt = yb - v * k;
  const platky = Array.from({ length: nn }, (_, i) => {
    const y1 = yb - i * k;
    const y2 = y1 - k;
    return (
      <g key={i}>
        <path d={`M ${f(cx - rx)} ${f(y2)} L ${f(cx - rx)} ${f(y1)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(y1)} L ${f(cx + rx)} ${f(y2)} Z`} class="mv-platek" />
        <ellipse cx={f(cx)} cy={f(y2)} rx={f(rx)} ry={f(ry)} class="mv-platek-h" />
      </g>
    );
  });
  const Sp = kratR(r(rr * rr), PI);
  const Vn = kratR(r(rr * rr * nn), PI);
  const zmenV = (x: number) => {
    setV(x);
    setN((m) => Math.min(m, x));
  };
  return (
    <>
      <Rozmery rr={rr} setR={setR} v={v} setV={zmenV} rMax={4} />
      <div class="mv-posuvnik">
        <label for="mv-n">Plátky</label>
        <input id="mv-n" type="range" min={1} max={v} value={nn} onInput={(e) => setN(Number((e.target as HTMLInputElement).value))} />
        <span class="mv-hodnota">{nn}</span>
      </div>
      <div class="mv-obrazky">
        <div>
          <svg viewBox={`0 0 ${W} ${f(yb + ry + 12)}`} style={{ maxWidth: '280px' }} role="img" aria-label={`Válec s poloměrem ${rr} cm a výškou ${v} cm. Je v něm ${nn} z ${v} plátků silných 1 cm.`}>
            <path d={`M ${f(cx - rx)} ${f(yt)} L ${f(cx - rx)} ${f(yb)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yb)} L ${f(cx + rx)} ${f(yt)}`} class="mv-obrys" />
            <ellipse cx={f(cx)} cy={f(yt)} rx={f(rx)} ry={f(ry)} class="mv-obrys" />
            {platky}
          </svg>
        </div>
      </div>
      <div class="mv-rovnice">
        <Tex t={`\\text{plátek: } \\pi \\cdot ${rr}^2 \\cdot 1 \\doteq ${texR(Sp)}\\ \\text{cm}^3`} />
        <Tex t={`${nn} \\cdot ${texR(Sp)} = ${texR(Vn)}\\ \\text{cm}^3`} />
        {nn === v && <Tex t={`V = \\pi \\cdot r^2 \\cdot v`} />}
        {nn === v && <Tex t={`V \\doteq 3{,}14 \\cdot ${rr}^2 \\cdot ${v} = ${texR(Vn)}\\ \\text{cm}^3`} />}
      </div>
      <p class="mv-komentar">
        {nn < v
          ? 'Válec je poskládaný z plátků silných 1 cm, jako kolečka salámu. Každý plátek má objem obsah podstavy krát 1 cm. Přidávej plátky jezdcem.'
          : `Plátků je tolik, kolik centimetrů měří výška: ${v}. Objem válce je proto obsah podstavy krát výška, úplně stejně jako u hranolu: V = π · r² · v.`}
      </p>
    </>
  );
}
