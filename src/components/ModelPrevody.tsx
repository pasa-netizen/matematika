import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import Prouzek from './Prouzek';
import { nsd, tex, zkrat, zl } from '../lib/zlomky';
import { rozklad } from '../lib/delitelnost';
import { texD } from '../lib/desetinna';
import { cifryZaCarkou, dilu, jeKonecny, mocninaDeseti, rozvoj, texRozvoj } from '../lib/prevody';

type Rezim = 'smisene' | 'osa';

/**
 * Interaktivní model k tématu 2.08.
 * Smíšené číslo: dílky nepravého zlomku poskládané do celých proužků.
 * Zlomek a desetinné číslo: bod na číselné ose se dvěma stupnicemi (dílky zlomku a desetiny).
 */
export default function ModelPrevody({ vychozi = 'smisene' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'smisene' ? 'Nepravý zlomek a smíšené číslo' : 'Zlomek a desetinné číslo na ose'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'smisene'} onClick={() => setRezim('smisene')}>
            Smíšené číslo
          </button>
          <button type="button" aria-pressed={rezim === 'osa'} onClick={() => setRezim('osa')}>
            Desetinné číslo
          </button>
        </div>
      </div>
      {rezim === 'smisene' ? <Smisene /> : <Osa />}
      <style>{`
        .mp-volby { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-bottom: 16px; }
        .mp-prouzky { display: grid; gap: 8px; }
        .mp-radek { display: grid; grid-template-columns: 4.2em minmax(0, 1fr); gap: 8px; align-items: center; }
        .mp-stitek { font-size: .85rem; font-weight: 700; color: var(--ink-2); text-align: right; }
        .mp-osa { display: block; width: 100%; height: auto; overflow: visible; }
        .mp-legenda { display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: center; font-size: .9rem; color: var(--ink-2); margin-top: 4px; }
        .mp-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; background: var(--c); }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; overflow-x: auto; overflow-y: hidden; }
        @media (max-width: 560px) { .mp-volby { gap: 8px; } .mp-radek { grid-template-columns: 3.4em minmax(0, 1fr); } }
      `}</style>
    </div>
  );
}

function VolbaZlomku(props: { nazev: string; c: number; j: number; cMax: number; jMin: number; jMax: number; setC: (v: number) => void; setJ: (v: number) => void }) {
  return (
    <div class="volba-zlomku" style="--b:var(--frac-a)">
      <div class="volba-nazev">{props.nazev}</div>
      <div class="volba-zlomek">
        <Stepper hodnota={props.c} min={1} max={props.cMax} onZmena={props.setC} popis={`${props.nazev}: čitatel`} />
        <div class="volba-cara" />
        <Stepper hodnota={props.j} min={props.jMin} max={props.jMax} onZmena={props.setJ} popis={`${props.nazev}: jmenovatel`} />
      </div>
    </div>
  );
}

const celku = (n: number) => `${n} ${n === 1 ? 'celý proužek' : n <= 4 ? 'celé proužky' : 'celých proužků'}`;

// ---------------------------------------------------------------------------
// Nepravý zlomek → smíšené číslo

function Smisene() {
  const [c, setC] = useState(11);
  const [j, setJ] = useState(4);
  const MAX_CELKU = 4;
  const cele = Math.floor(c / j);
  const zbytek = c % j;
  const pocetProuzku = Math.max(1, Math.ceil(c / j));
  const radky = [];
  for (let k = 0; k < pocetProuzku; k++) {
    const plne = Math.min(j, c - k * j);
    const cely = plne === j;
    radky.push(
      <div class="mp-radek" key={k}>
        <span class="mp-stitek">{cely ? `${k + 1}. celek` : 'zbytek'}</span>
        <Prouzek
          dilu={j}
          useky={[{ pocet: plne, barva: cely ? 'var(--frac-a)' : 'var(--frac-b)', svetla: cely ? 'var(--frac-a-soft)' : 'var(--frac-b-soft)' }]}
          popis={cely ? `Celý proužek: ${j} z ${j} dílků` : `Neúplný proužek: ${plne} z ${j} dílků`}
        />
      </div>,
    );
  }
  const g = nsd(zbytek, j);
  let rovnice: string;
  let komentar: string;
  if (c < j) {
    rovnice = `\\frac{${c}}{${j}} < 1`;
    komentar = `Zlomek ${c}/${j} je pravý: dílků je méně, než má jeden celek (${j}). Celý proužek z nich nesložíš, smíšeným číslem ho zapsat nejde. Přidej dílky.`;
  } else if (zbytek === 0) {
    rovnice = `\\frac{${c}}{${j}} = ${c} : ${j} = ${cele}`;
    komentar = `${dilu(c, j)} vyplní přesně ${celku(cele)}. Zlomek je celé číslo ${cele}.`;
  } else {
    rovnice = `\\frac{${c}}{${j}} = \\frac{${cele * j}}{${j}} + \\frac{${zbytek}}{${j}} = ${cele}\\frac{${zbytek}}{${j}}${g > 1 ? ` = ${cele}${tex(zl(zbytek / g, j / g))}` : ''}`;
    komentar = `Jeden celek má ${dilu(j, j)}. Z ${c} dílků složíš ${celku(cele)} (to je ${cele} · ${j} = ${cele * j} dílků) a ${dilu(zbytek, j)} zbude. Právě to počítá dělení se zbytkem ${c} : ${j} = ${cele}, zbytek ${zbytek}.`;
  }
  return (
    <>
      <div class="mp-volby">
        <VolbaZlomku
          nazev="Zlomek"
          c={c}
          j={j}
          cMax={MAX_CELKU * j}
          jMin={2}
          jMax={10}
          setC={setC}
          setJ={(v) => {
            setJ(v);
            if (c > MAX_CELKU * v) setC(MAX_CELKU * v);
          }}
        />
      </div>
      <div class="mp-prouzky" role="group" aria-label={`Zlomek ${c}/${j} poskládaný do proužků po ${j} dílcích`}>
        {radky}
      </div>
      <div class="mp-legenda">
        <span>
          <i class="mp-vzorek" style="--c:var(--frac-a)" aria-hidden="true" />
          celé proužky: celá část
        </span>
        <span>
          <i class="mp-vzorek" style="--c:var(--frac-b)" aria-hidden="true" />
          zbylé dílky: zlomek
        </span>
      </div>
      <p class="model-komentar">{komentar}</p>
      <Tex t={rovnice} blok class="model-rovnice" />
    </>
  );
}

// ---------------------------------------------------------------------------
// Zlomek na číselné ose se stupnicí desetin

function Osa() {
  const [c, setC] = useState(3);
  const [j, setJ] = useState(4);
  const z = zl(c, j);
  const v = c / j;
  const M = Math.max(1, Math.ceil(v - 1e-9));
  const W = 360;
  const OK = 18;
  const Y = 60;
  const x = (t: number) => OK + (t / M) * (W - 2 * OK);
  const ticky = [];
  for (let k = 0; k <= M * j; k++) ticky.push(<line key={`j${k}`} x1={x(k / j)} x2={x(k / j)} y1={Y - 12} y2={Y} stroke="var(--frac-a)" stroke-width="2" />);
  for (let k = 0; k <= M * 10; k++)
    ticky.push(<line key={`d${k}`} x1={x(k / 10)} x2={x(k / 10)} y1={Y} y2={Y + (k % 5 === 0 ? 14 : 10)} stroke="var(--frac-b)" stroke-width={k % 5 === 0 ? 2 : 1.5} />);
  const popisky = [];
  for (let n = 0; n <= M; n++)
    popisky.push(
      <text key={`n${n}`} x={x(n)} y={Y + 32} text-anchor="middle" font-size="15" font-weight="700" fill="var(--ink)">
        {n}
      </text>,
    );
  // desetiny vedle bodu
  const r = rozvoj(z);
  const pod = Math.floor(v * 10 + 1e-9);
  const naDesetine = Math.abs(v * 10 - Math.round(v * 10)) < 1e-9;
  const D = (n: number) => texD({ n, d: 1 });
  const zz = zkrat(z);
  const konecny = jeKonecny(z);
  const k = mocninaDeseti(zz.j);
  let prevod: string;
  if (zz.j === 1) prevod = `\\frac{${c}}{${j}} = ${zz.c}`;
  else if (konecny && k !== null) {
    const m = 10 ** k / zz.j;
    prevod = `\\frac{${c}}{${j}} = ${zz.c !== c ? `${tex(zz)} = ` : ''}${m === 1 ? '' : `\\frac{${zz.c} \\cdot ${m}}{${zz.j} \\cdot ${m}} = `}\\frac{${zz.c * m}}{${10 ** k}} = ${texRozvoj(r)}`;
  } else prevod = `\\frac{${c}}{${j}} = ${c} : ${j} = ${r.cele}{,}${cifryZaCarkou(r, Math.max(4, r.pred.length + r.perioda.length))}\\ldots = ${texRozvoj(r)}`;
  const prvocinitele = rozklad(zz.j);
  let komentar: string;
  if (zz.j === 1) komentar = `Zlomek je celé číslo ${zz.c}, bod leží přímo na celém čísle.`;
  else if (naDesetine) komentar = `Bod leží přesně na dílku desetin: ${c}/${j} = ${D(Math.round(v * 10)).replace('{,}', ',')}.`;
  else if (konecny)
    komentar = `Na stupnici desetin leží bod mezi ${D(pod).replace('{,}', ',')} a ${D(pod + 1).replace('{,}', ',')}. Jmenovatel ${zz.j}${prvocinitele.length > 1 ? ` = ${prvocinitele.join(' · ')}` : ''} má v rozkladu jen dvojky a pětky, takže zlomek jde rozšířit na ${10 ** (k ?? 0)} a vyjde konečné desetinné číslo.`;
  else
    komentar = `Na stupnici desetin leží bod mezi ${D(pod).replace('{,}', ',')} a ${D(pod + 1).replace('{,}', ',')}, ale přesně na žádný dílek setin, tisícin ani menší nepadne. V rozkladu jmenovatele ${zz.j}${prvocinitele.length > 1 ? ` = ${prvocinitele.join(' · ')}` : ''} je i jiné prvočíslo než 2 a 5. Při dělení se číslice začnou opakovat: vyjde periodické číslo.`;
  return (
    <>
      <div class="mp-volby">
        <VolbaZlomku nazev="Zlomek" c={c} j={j} cMax={3 * j} jMin={2} jMax={12} setC={setC} setJ={(w) => (setJ(w), c > 3 * w && setC(3 * w))} />
      </div>
      <svg class="mp-osa" viewBox={`0 0 ${W} 104`} role="img" aria-label={`Číselná osa od 0 do ${M}. Nahoře dílky po 1/${j}, dole desetiny. Bod ${c}/${j}.`}>
        {ticky}
        <line x1={OK - 10} x2={W - OK + 12} y1={Y} y2={Y} stroke="var(--ink)" stroke-width="2" />
        {Array.from({ length: M + 1 }, (_, n) => (
          <line key={`c${n}`} x1={x(n)} x2={x(n)} y1={Y - 16} y2={Y + 18} stroke="var(--ink)" stroke-width="2.5" />
        ))}
        {popisky}
        <circle cx={x(v)} cy={Y} r="7" fill="var(--accent)" stroke="var(--bg-elev)" stroke-width="2" />
        <g fill="var(--accent)" font-size="15" font-weight="700" text-anchor="middle">
          <text x={x(v)} y={14}>{c}</text>
          <line x1={x(v) - 12} x2={x(v) + 12} y1={19} y2={19} stroke="var(--accent)" stroke-width="2" />
          <text x={x(v)} y={34}>{j}</text>
        </g>
      </svg>
      <div class="mp-legenda">
        <span>
          <i class="mp-vzorek" style="--c:var(--frac-a)" aria-hidden="true" />
          nahoře dílky po <Tex t={`\\frac{1}{${j}}`} />
        </span>
        <span>
          <i class="mp-vzorek" style="--c:var(--frac-b)" aria-hidden="true" />
          dole desetiny (0,1)
        </span>
      </div>
      <p class="model-komentar">{komentar}</p>
      <Tex t={prevod} blok class="model-rovnice" />
    </>
  );
}
