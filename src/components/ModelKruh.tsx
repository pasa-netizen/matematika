import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { r, texR } from '../lib/mocniny-deseti';
import { textPi } from '../lib/kruh';

/**
 * Interaktivní model k tématu 2.23 (RVP ZV9-005 a ZV9-007): kruh odvalený po přímce (délka
 * kružnice je o něco víc než tři průměry, poměr o : d je vždy π), kruh rozstříhaný na výseče
 * a přeskládaný do „obdélníku“ se stranami π · r a r (obsah π · r²) a kruh mezi vepsaným
 * a opsaným čtvercem (obsah je mezi 2r² a 4r², přesně asi 3,14 · r²). Čísla s π ≐ 3,14 počítá
 * knihovna kruh.ts.
 */

type Rezim = 'rozvin' | 'vysece' | 'ctverce';

const REZIMY: [Rezim, string, string][] = [
  ['rozvin', 'Délka', 'Délka kružnice: kruh odvalený po přímce'],
  ['vysece', 'Obsah', 'Obsah kruhu: výseče složené do obdélníku'],
  ['ctverce', 'Odhad', 'Kruh mezi dvěma čtverci'],
];

const f = (x: number) => x.toFixed(1);
const cz = (x: number, d = 2) => x.toFixed(d).replace(/\.?0+$/, '').replace('.', ',');

export default function ModelKruh({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'rozvin');
  const nadpis = REZIMY.find((x) => x[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mk-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'rozvin' && <Rozvin />}
      {rezim === 'vysece' && <Vysece />}
      {rezim === 'ctverce' && <Ctverce />}
      <style>{`
        .mk-hlseg { max-width: 100%; flex-wrap: wrap; }
        .mk-volby { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: center; margin-bottom: 10px; }
        .mk-volba { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); max-width: 100%; }
        .mk-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 420px; margin: 0 auto 10px; }
        .mk-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mk-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mk-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2.5em; text-align: right; }
        .mk-obrazky { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: center; }
        .mk-obrazky > * { flex: 1 1 240px; max-width: 360px; min-width: 0; }
        .mk-obrazky svg { display: block; width: 100%; height: auto; margin: 0 auto; }
        .mk-obrazky text { font-family: var(--font); font-size: 13px; fill: var(--ink-2); }
        .mk-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mk-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mk-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mk-a { fill: var(--frac-a-soft); stroke: var(--frac-a); stroke-width: 1.2; stroke-linejoin: round; }
        .mk-b { fill: var(--frac-b-soft); stroke: var(--frac-b); stroke-width: 1.2; stroke-linejoin: round; }
        .mk-stopa { stroke: var(--frac-b); stroke-width: 5; stroke-linecap: round; }
        .mk-zem { stroke: var(--ink-3); stroke-width: 1.5; }
        .mk-ryska { stroke: var(--ink-2); stroke-width: 1.5; }
        .mk-kruh { fill: var(--frac-a-soft); stroke: var(--ink); stroke-width: 2; }
        .mk-bod { fill: var(--frac-b); stroke: var(--bg-elev); stroke-width: 1.5; }
        .mk-prumer { stroke: var(--frac-a); stroke-width: 3; stroke-linecap: round; }
        .mk-ctverec { fill: none; stroke: var(--ink-2); stroke-width: 1.5; stroke-dasharray: 6 4; }
        .mk-ctverec-v { fill: var(--frac-c-soft); stroke: var(--frac-c); stroke-width: 1.5; }
        .mk-kruh-pruhl { fill: var(--frac-a-soft); fill-opacity: .7; stroke: var(--frac-a); stroke-width: 2; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Délka kružnice: kruh se odvalí po přímce

function Rozvin() {
  const [d, setD] = useState(2);
  const [t, setT] = useState(0);
  const W = 340;
  const k = 290 / (Math.PI * d + d);
  const R = (d / 2) * k;
  const x0 = R + 8;
  const zem = 20 + 2 * R + 6;
  const ujeto = (t / 100) * Math.PI * d * k;
  const cx = x0 + ujeto;
  const cy = zem - R;
  // bod, který se na začátku dotýkal země, se otočí o úhel ujeto / R (kruh se valí doprava, točí se po směru hodin)
  const u = ujeto / R;
  const bx = cx - R * Math.sin(u);
  const by = cy + R * Math.cos(u);
  const H = zem + 34;
  const rysky = [1, 2, 3].map((i) => x0 + i * d * k);
  const o = r(314 * d, 100);
  return (
    <>
      <div class="mk-volby">
        <label class="mk-volba">
          Průměr d <Stepper hodnota={d} min={1} max={4} onZmena={(x) => { setD(x); setT(0); }} popis="Průměr kruhu v cm" />
          cm
        </label>
      </div>
      <div class="mk-posuvnik">
        <label for="mk-t">Odvalit</label>
        <input id="mk-t" type="range" min={0} max={100} value={t} onInput={(e) => setT(Number((e.target as HTMLInputElement).value))} />
        <span class="mk-hodnota">{t} %</span>
      </div>
      <div class="mk-obrazky">
        <div>
          <svg viewBox={`0 0 ${W} ${f(H)}`} role="img" aria-label={`Kruh s průměrem ${d} cm se odvaluje po přímce. Za jednu otáčku urazí délku své kružnice, o něco víc než tři průměry.`}>
            <line x1={f(x0 - 10)} y1={f(zem)} x2={f(W - 6)} y2={f(zem)} class="mk-zem" />
            {ujeto > 0.5 && <line x1={f(x0)} y1={f(zem)} x2={f(x0 + ujeto)} y2={f(zem)} class="mk-stopa" />}
            {rysky.map((x, i) => (
              <g key={i}>
                <line x1={f(x)} y1={f(zem - 5)} x2={f(x)} y2={f(zem + 7)} class="mk-ryska" />
                <text x={f(x)} y={f(zem + 22)} text-anchor="middle">
                  {i + 1}d
                </text>
              </g>
            ))}
            <line x1={f(x0)} y1={f(zem - 5)} x2={f(x0)} y2={f(zem + 7)} class="mk-ryska" />
            <text x={f(x0)} y={f(zem + 22)} text-anchor="middle">
              0
            </text>
            <circle cx={f(cx)} cy={f(cy)} r={f(R)} class="mk-kruh" />
            <line x1={f(cx - R * Math.cos(u))} y1={f(cy - R * Math.sin(u))} x2={f(cx + R * Math.cos(u))} y2={f(cy + R * Math.sin(u))} class="mk-prumer" />
            <circle cx={f(bx)} cy={f(by)} r="5" class="mk-bod" />
          </svg>
        </div>
      </div>
      <div class="mk-rovnice">
        <Tex t={`\\text{ujeto: } ${cz((t / 100) * Math.PI * d)}\\ \\text{cm} = ${cz((t / 100) * Math.PI, 2)} \\cdot d`} />
        {t === 100 && <Tex t={`o = \\pi \\cdot d \\doteq 3{,}14 \\cdot ${d} = ${texR(o)}\\ \\text{cm}`} />}
      </div>
      <p class="mk-komentar">
        {t < 100
          ? 'Posouvej jezdec Odvalit. Oranžový bod se na začátku dotýkal země. Až se dotkne znovu, kruh se otočil jednou a oranžová stopa je stejně dlouhá jako kružnice.'
          : `Jedna otáčka: stopa je dlouhá asi ${textPi(r(d))} cm, o něco víc než tři průměry. Změň průměr: stopa vždy vyjde π krát průměr, π ≐ 3,14. Proto o = π · d = 2 · π · r.`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Obsah kruhu: výseče do obdélníku

const POCTY = [4, 6, 8, 12, 16, 24, 32];

/** Výseč s vrcholem (tx, ty), poloměrem R, osou ve směru u (radiány, y nahoru) a úhlem th. */
function vysec(tx: number, ty: number, R: number, u: number, th: number) {
  const a = [tx + R * Math.cos(u - th / 2), ty - R * Math.sin(u - th / 2)];
  const b = [tx + R * Math.cos(u + th / 2), ty - R * Math.sin(u + th / 2)];
  return `M ${f(tx)} ${f(ty)} L ${f(a[0])} ${f(a[1])} A ${f(R)} ${f(R)} 0 0 0 ${f(b[0])} ${f(b[1])} Z`;
}

function Vysece() {
  const [i, setI] = useState(2);
  const [rr, setRr] = useState(3);
  const n = POCTY[i];
  const th = (2 * Math.PI) / n;
  const R = 62;
  const cx = 80;
  const cy = 80;
  // kruh: horní polovina modře, dolní oranžově
  const kruh = Array.from({ length: n }, (_, j) => {
    const u = th * j + th / 2;
    return <path key={j} d={vysec(cx, cy, R, u, th)} class={u < Math.PI ? 'mk-a' : 'mk-b'} />;
  });
  // přeskládání: horní výseče špičkou dolů, dolní špičkou nahoru, střídavě
  const s = 2 * R * Math.sin(th / 2);
  const x0 = 10;
  const y0 = 20;
  const radek = [];
  for (let j = 0; j < n / 2; j++) {
    radek.push(<path key={`a${j}`} d={vysec(x0 + s / 2 + j * s, y0 + R, R, Math.PI / 2, th)} class="mk-a" />);
    radek.push(<path key={`b${j}`} d={vysec(x0 + s + j * s, y0, R, -Math.PI / 2, th)} class="mk-b" />);
  }
  const sirka = (n / 2) * s + s / 2;
  const W2 = sirka + 2 * x0 + 10;
  const S = r(314 * rr * rr, 100);
  return (
    <>
      <div class="mk-volby">
        <label class="mk-volba">
          Poloměr r <Stepper hodnota={rr} min={1} max={9} onZmena={setRr} popis="Poloměr kruhu v cm" />
          cm
        </label>
      </div>
      <div class="mk-posuvnik">
        <label for="mk-n">Výseče</label>
        <input id="mk-n" type="range" min={0} max={POCTY.length - 1} value={i} onInput={(e) => setI(Number((e.target as HTMLInputElement).value))} />
        <span class="mk-hodnota">{n}</span>
      </div>
      <div class="mk-obrazky">
        <div>
          <svg viewBox="0 0 160 170" style={{ maxWidth: '210px' }} role="img" aria-label={`Kruh rozdělený na ${n} stejných výsečí, horní polovina modře, dolní oranžově.`}>
            {kruh}
            <text x={f(cx)} y="164" text-anchor="middle">
              kruh, {n} výsečí
            </text>
          </svg>
        </div>
        <div>
          <svg viewBox={`0 0 ${f(W2)} ${f(R + y0 + 46)}`} role="img" aria-label={`Výseče přeskládané střídavě špičkou dolů a nahoru. Tvar se blíží obdélníku se stranami π krát r a r.`}>
            {radek}
            <line x1={f(x0)} y1={f(y0 + R + 14)} x2={f(x0 + sirka)} y2={f(y0 + R + 14)} class="mk-ryska" />
            <text x={f(x0 + sirka / 2)} y={f(y0 + R + 32)} text-anchor="middle">
              asi polovina kružnice: π · r
            </text>
            <line x1={f(x0 + sirka + 8)} y1={f(y0)} x2={f(x0 + sirka + 8)} y2={f(y0 + R)} class="mk-ryska" />
            <text x={f(x0 + sirka + 4)} y={f(y0 - 6)} text-anchor="end">
              r
            </text>
          </svg>
        </div>
      </div>
      <div class="mk-rovnice">
        <Tex t={`S = \\pi \\cdot r \\cdot r = \\pi \\cdot r^2`} />
        <Tex t={`S \\doteq 3{,}14 \\cdot ${rr}^2 = 3{,}14 \\cdot ${rr * rr} = ${texR(S)}\\ \\text{cm}^2`} />
      </div>
      <p class="mk-komentar">
        {n < 16
          ? 'Kruh je rozstříhaný na stejné výseče. Horní polovinu (modře) polož špičkami dolů, dolní polovinu (oranžově) mezi ně špičkami nahoru. Přidávej výseče jezdcem.'
          : 'Čím víc výsečí, tím víc se útvar podobá obdélníku. Jeho výška je poloměr r. Dlouhou stranu tvoří oblouky jedné poloviny kruhu, je to polovina kružnice: π · r. Obsah obdélníku je π · r · r.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Kruh mezi vepsaným a opsaným čtvercem

function Ctverce() {
  const [rr, setRr] = useState(2);
  const R = 70;
  const c = 90;
  const vepsany = `${f(c)},${f(c - R)} ${f(c + R)},${f(c)} ${f(c)},${f(c + R)} ${f(c - R)},${f(c)}`;
  const r2 = rr * rr;
  const S = r(314 * r2, 100);
  return (
    <>
      <div class="mk-volby">
        <label class="mk-volba">
          Poloměr r <Stepper hodnota={rr} min={1} max={10} onZmena={setRr} popis="Poloměr kruhu v cm" />
          cm
        </label>
      </div>
      <div class="mk-obrazky">
        <div>
          <svg viewBox="0 0 180 186" style={{ maxWidth: '260px' }} role="img" aria-label="Kruh, do kterého je vepsaný čtverec, a kolem kruhu opsaný čtverec. Obsah kruhu je mezi obsahy obou čtverců.">
            <rect x={f(c - R)} y={f(c - R)} width={f(2 * R)} height={f(2 * R)} class="mk-ctverec" />
            <circle cx={f(c)} cy={f(c)} r={f(R)} class="mk-kruh-pruhl" />
            <polygon points={vepsany} class="mk-ctverec-v" />
            <line x1={f(c)} y1={f(c)} x2={f(c + R)} y2={f(c)} class="mk-prumer" />
            <text x={f(c + R / 2)} y={f(c - 6)} text-anchor="middle">
              r
            </text>
            <text x={f(c)} y={f(c + R + 18)} text-anchor="middle">
              2r
            </text>
          </svg>
        </div>
      </div>
      <div class="mk-rovnice">
        <Tex t={`\\text{velký čtverec: } 4 \\cdot ${r2} = ${4 * r2}\\ \\text{cm}^2`} />
        <Tex t={`\\text{kruh: } 3{,}14 \\cdot ${r2} = ${texR(S)}\\ \\text{cm}^2`} />
        <Tex t={`\\text{malý čtverec: } 2 \\cdot ${r2} = ${2 * r2}\\ \\text{cm}^2`} />
      </div>
      <p class="mk-komentar">
        Velký čtverec má stranu jako průměr, 2r. Jeho obsah jsou čtyři čtverce r × r, tedy 4 · r². Zelený malý čtverec má obsah poloviční, 2 · r². Kruh je mezi nimi: asi 3,14 čtverce r × r, tedy π · r². Zkus poloměr zdvojnásobit: obsah kruhu bude čtyřikrát větší, protože poloměr je na druhou.
      </p>
    </>
  );
}
