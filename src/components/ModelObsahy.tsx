import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import ObrazekObsah from './ObrazekObsah';
import { bunky, obrazekSlozeneho, type Bod } from '../lib/obsahy';

/**
 * Interaktivní model k tématům 2.18–2.20 (RVP ZV9-005). Vychází z výukové prezentace autora webu
 * „Obsahy mnohoúhelníků“: obvod není obsah (obdélník ve čtvercové síti), počítání čtverečků
 * a půlek (útvary A–E), zdvojnásobení strany čtverce, trojúhelník jako polovina rovnoběžníku
 * (otočená kopie), složený útvar rozkladem a doplněním, rovnoběžník „přestřihni a přesuň“,
 * lichoběžník ze dvou kopií a kosočtverec doplněný na obdélník.
 */

type Rezim = 'obvodObsah' | 'sit' | 'ctverec' | 'trojuhelnik' | 'slozeny' | 'rovnobeznik' | 'lichobeznik' | 'kosoctverec';
type Tema = '2.18' | '2.19' | '2.20';

const REZIMY: Record<Tema, [Rezim, string, string][]> = {
  '2.18': [
    ['obvodObsah', 'Obvod a obsah', 'Obvod není obsah'],
    ['sit', 'Síť', 'Obsah ve čtvercové síti'],
    ['ctverec', 'Čtverec', 'Čtverec: dvojnásobná strana'],
  ],
  '2.19': [
    ['trojuhelnik', 'Trojúhelník', 'Trojúhelník je polovina rovnoběžníku'],
    ['slozeny', 'Složený útvar', 'Složený útvar: rozklad a doplnění'],
  ],
  '2.20': [
    ['rovnobeznik', 'Rovnoběžník', 'Rovnoběžník: přestřihni a přesuň'],
    ['lichobeznik', 'Lichoběžník', 'Lichoběžník: dva dohromady'],
    ['kosoctverec', 'Kosočtverec', 'Kosočtverec a jeho úhlopříčky'],
  ],
};

const f = (x: number) => x.toFixed(1);
const body = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const des = (x: number) => String(Math.round(x * 100) / 100).replace('.', ',');
const desT = (x: number) => des(x).replace(',', '{,}');

/** Plátno se čtvercovou sítí: přepočet souřadnic (y nahoru) a čáry sítě. */
function platno(x0: number, x1: number, y0: number, y1: number, maxW = 340, maxH = 230) {
  const u = Math.min(maxW / (x1 - x0), maxH / (y1 - y0), 40);
  const m = 6;
  const P = ([x, y]: Bod): Bod => [m + (x - x0) * u, m + (y1 - y) * u];
  const car = [];
  for (let i = Math.ceil(x0); i <= x1; i++) car.push(<line key={`v${i}`} x1={f(P([i, y0])[0])} y1={f(P([i, y0])[1])} x2={f(P([i, y1])[0])} y2={f(P([i, y1])[1])} />);
  for (let j = Math.ceil(y0); j <= y1; j++) car.push(<line key={`h${j}`} x1={f(P([x0, j])[0])} y1={f(P([x0, j])[1])} x2={f(P([x1, j])[0])} y2={f(P([x1, j])[1])} />);
  return {
    P,
    u,
    w: (x1 - x0) * u + 2 * m,
    h: (y1 - y0) * u + 2 * m,
    sit: (
      <g class="oo-sit" key="sit">
        {car}
      </g>
    ),
  };
}

const Txt = ({ p, t, cls = 'mo-text', anchor = 'middle' }: { p: Bod; t: string; cls?: string; anchor?: string }) => (
  <text x={f(p[0])} y={f(p[1])} text-anchor={anchor} class={cls}>
    {t}
  </text>
);

function Posuvnik({ id, popis, min, max, krok = 1, hodnota, onZmena, zobraz }: { id: string; popis: string; min: number; max: number; krok?: number; hodnota: number; onZmena: (v: number) => void; zobraz: string }) {
  return (
    <>
      <label for={id}>{popis}</label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
      <span class="mo-hodnota">{zobraz}</span>
    </>
  );
}

export default function ModelObsahy({ tema, vychozi }: { tema: Tema; vychozi?: Rezim }) {
  const rezimy = REZIMY[tema];
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? rezimy[0][0]);
  const nadpis = rezimy.find((r) => r[0] === rezim)?.[2] ?? '';
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mo-hlseg" role="group" aria-label="Model">
          {rezimy.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'obvodObsah' && <ObvodObsah />}
      {rezim === 'sit' && <Sit />}
      {rezim === 'ctverec' && <Ctverec />}
      {rezim === 'trojuhelnik' && <Trojuhelnik />}
      {rezim === 'slozeny' && <Slozeny />}
      {rezim === 'rovnobeznik' && <Rovnobeznik />}
      {rezim === 'lichobeznik' && <Lichobeznik />}
      {rezim === 'kosoctverec' && <Kosoctverec />}
      <style>{`
        .mo-hlseg { max-width: 100%; }
        @media (max-width: 480px) { .mo-hlseg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; } .mo-tlacitka .seg { grid-auto-flow: row; grid-template-columns: 1fr 1fr 1fr; } }
        .mo-volby { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: center; margin-bottom: 10px; }
        .mo-volba { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); }
        .mo-posuvniky { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 480px; margin: 0 auto 10px; }
        .mo-posuvniky label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mo-posuvniky input[type=range] { width: 100%; min-width: 0; }
        .mo-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 3em; text-align: right; }
        .mo-svg { display: block; width: 100%; height: auto; margin: 0 auto; }
        .mo-svg .mo-text { font-family: var(--font); fill: var(--ink); font-size: 14px; font-weight: 600; }
        .mo-svg .mo-maly { font-family: var(--font); fill: var(--ink-2); font-size: 12px; }
        .mo-svg .mo-cislo { font-family: var(--font); fill: var(--accent); font-size: 11px; font-weight: 700; }
        .mo-svg .mo-pulka { font-family: var(--font); fill: var(--frac-b); font-size: 13px; font-weight: 700; }
        .mo-svg .mo-pismeno { font-family: var(--font); fill: var(--ink); font-size: 17px; font-weight: 700; }
        .mo-svg .mo-cerveny { font-family: var(--font); fill: var(--bad); font-size: 14px; font-weight: 700; }
        .mo-ctverecek { fill: var(--accent-soft); stroke: var(--accent); stroke-width: 1; }
        .mo-kopie { fill: var(--frac-b-soft); stroke: var(--frac-b); stroke-width: 2; stroke-linejoin: round; opacity: .9; }
        .mo-duch { fill: none; stroke: var(--ink-3); stroke-width: 1.5; stroke-dasharray: 4 4; }
        .mo-hotovo { fill: none; stroke: var(--ok); stroke-width: 3; stroke-dasharray: 8 5; }
        .mo-tecka { fill: var(--bad); }
        .mo-obvod { fill: none; stroke: var(--bad); stroke-width: 3; }
        .mo-rovnobezka { stroke: var(--ok); stroke-width: 1.5; stroke-dasharray: 6 4; }
        .mo-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mo-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mo-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 10px; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 2.18: obvod a obsah obdélníku ve čtvercové síti

function ObvodObsah() {
  const [a, setA] = useState(6);
  const [b, setB] = useState(2);
  const [co, setCo] = useState<'obsah' | 'obvod'>('obsah');
  const c = platno(-0.5, 10.5, -0.5, 8.5);
  const R: Bod[] = [[0, 0], [a, 0], [a, b], [0, b]];
  const prvky = [];
  if (co === 'obsah') {
    let n = 0;
    for (let j = b - 1; j >= 0; j--)
      for (let i = 0; i < a; i++) {
        n++;
        const p = c.P([i, j + 1]);
        prvky.push(<rect key={`q${i},${j}`} x={f(p[0] + 2)} y={f(p[1] + 2)} width={f(c.u - 4)} height={f(c.u - 4)} rx="3" class="mo-ctverecek" />);
        prvky.push(<Txt key={`t${i},${j}`} p={[p[0] + c.u / 2, p[1] + c.u / 2 + 4]} t={String(n)} cls="mo-cislo" />);
      }
  } else {
    prvky.push(<polygon key="ob" points={body(R.map(c.P))} class="mo-obvod" />);
    const hrana: Bod[] = [];
    for (let i = 0; i <= a; i++) hrana.push([i, 0], [i, b]);
    for (let j = 1; j < b; j++) hrana.push([0, j], [a, j]);
    hrana.forEach((q, i) => {
      const p = c.P(q);
      prvky.push(<circle key={`d${i}`} cx={f(p[0])} cy={f(p[1])} r="3.5" class="mo-tecka" />);
    });
  }
  return (
    <>
      <div class="mo-volby">
        <label class="mo-volba">
          Strana a <Stepper hodnota={a} min={1} max={10} onZmena={setA} popis="Strana a" />
        </label>
        <label class="mo-volba">
          Strana b <Stepper hodnota={b} min={1} max={8} onZmena={setB} popis="Strana b" />
        </label>
        <div class="seg" role="group" aria-label="Co ukázat">
          <button type="button" aria-pressed={co === 'obsah'} onClick={() => setCo('obsah')}>
            Obsah
          </button>
          <button type="button" aria-pressed={co === 'obvod'} onClick={() => setCo('obvod')}>
            Obvod
          </button>
        </div>
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label={`Obdélník ${a} × ${b} ve čtvercové síti. Obvod ${2 * (a + b)} cm, obsah ${a * b} cm².`}>
        {c.sit}
        <polygon points={body(R.map(c.P))} class="op-plocha" style={{ fillOpacity: 0.35 }} />
        {prvky}
      </svg>
      <div class="mo-rovnice">
        <Tex t={co === 'obsah' ? `S = a \\cdot b = ${a} \\cdot ${b} = ${a * b}\\ \\text{cm}^2` : `o = 2 \\cdot (a + b) = 2 \\cdot (${a} + ${b}) = ${2 * (a + b)}\\ \\text{cm}`} />
      </div>
      <p class="mo-komentar">
        {co === 'obsah'
          ? `Obsah je velikost plochy uvnitř: kolik čtverečků po 1 cm² útvar zakryje. Do jedné řady se vejde ${a}, řad je ${b}, proto násobíš.`
          : `Obvod je délka hranice: kolik stran čtverečků po 1 cm vede kolem útvaru. Obdélník má dvě strany ${a} cm a dvě strany ${b} cm.`}{' '}
        Úkol: obdélník 6 × 2 i čtverec 4 × 4 mají obvod 16 cm. Mají i stejný obsah? Najdi obdélník s obvodem 16 cm a co největším obsahem.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.18: útvary A–E ve čtvercové síti (z prezentace autora)

const UTVARY: { k: string; p: Bod[]; at: Bod; navic?: string }[] = [
  { k: 'A', p: [[1, 6], [5, 6], [5, 7], [4, 7], [4, 8], [3, 8], [3, 9], [2, 9], [2, 10], [1, 10]], at: [0.5, 9.5] },
  { k: 'B', p: [[7, 6], [11, 6], [11, 8], [9, 10], [7, 8]], at: [6.5, 8.6] },
  { k: 'C', p: [[13, 7], [15, 7], [15, 6], [17, 8], [15, 10], [15, 9], [13, 9]], at: [12.5, 9.5] },
  { k: 'D', p: [[1, 1], [9, 1], [9, 3], [8, 2], [7, 3], [6, 2], [5, 3], [4, 2], [3, 3], [2, 2], [1, 3]], at: [0.5, 2.6], navic: ' Nebo doplněním: obdélník 8 · 2 = 16 cm² bez čtyř vykousnutých trojúhelníčků (8 půlek = 4 cm²), tedy 16 − 4 = 12 cm².' },
  { k: 'E', p: [[13, 3], [15, 1], [17, 3], [15, 5]], at: [12.4, 4.4], navic: ' Nebo doplněním: čtverec 4 × 4 = 16 cm² bez čtyř trojúhelníků po 2 cm² je 16 − 8 = 8 cm².' },
];

const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);

function Sit() {
  const [vyber, setVyber] = useState('');
  const c = platno(0, 18, 0, 11, 560, 340);
  const prvky = [];
  for (const s of UTVARY) prvky.push(<polygon key={`u${s.k}`} points={body(s.p.map(c.P))} class="op-plocha" style={{ fillOpacity: 0.45 }} />);
  const info = UTVARY.map((s) => {
    const b = bunky(s.p);
    return { ...s, cele: b.cele, pulky: b.pulky, S: b.cele.length + b.pulky.length / 2 };
  });
  for (const s of info) {
    if (vyber !== 'vse' && vyber !== s.k) continue;
    let n = 0;
    [...s.cele].sort((x, y) => y[1] - x[1] || x[0] - y[0]).forEach(([x, y]) => {
      n++;
      const p = c.P([x + 0.5, y + 0.5]);
      prvky.push(<Txt key={`c${s.k}${x},${y}`} p={[p[0], p[1] + 4]} t={String(n)} cls="mo-cislo" />);
    });
    s.pulky.forEach(({ t }, i) => {
      const p = c.P(t);
      prvky.push(<Txt key={`p${s.k}${i}`} p={[p[0], p[1] + 4]} t="½" cls="mo-pulka" />);
    });
  }
  for (const s of UTVARY) {
    const p = c.P(s.at);
    prvky.push(<Txt key={`k${s.k}`} p={[p[0], p[1] + 6]} t={s.k} cls="mo-pismeno" />);
  }
  const s = info.find((x) => x.k === vyber);
  return (
    <>
      <div class="mo-tlacitka" role="group" aria-label="Ukázat řešení">
        {[...UTVARY.map((x) => x.k), 'vse', ''].map((k) => (
          <button key={k || 'skryt'} type="button" class="btn btn-ghost" aria-pressed={vyber === k} onClick={() => setVyber(k)}>
            {k === 'vse' ? 'Všechny' : k === '' ? 'Skrýt' : k}
          </button>
        ))}
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label="Pět útvarů A až E ve čtvercové síti, jeden čtvereček má obsah 1 cm².">
        {c.sit}
        {prvky}
      </svg>
      <p class="mo-komentar" aria-live="polite">
        {!vyber
          ? 'Jeden čtvereček sítě má obsah 1 cm². Urči obsahy útvarů A až E. Nejdřív počítej sám/sama, pak klikni na písmeno útvaru.'
          : vyber === 'vse'
            ? info.map((x) => `${x.k} = ${x.S} cm²`).join(' · ')
            : s
              ? `${s.k}: ${s.cele.length} ${tvar(s.cele.length, ['celý čtvereček', 'celé čtverečky', 'celých čtverečků'])}${s.pulky.length ? ` a ${s.pulky.length} ${tvar(s.pulky.length, ['půlka', 'půlky', 'půlek'])} (to je ${s.pulky.length / 2} ${tvar(s.pulky.length / 2, ['celý', 'celé', 'celých'])})` : ''}, obsah S = ${s.S} cm².${s.navic ?? ''}`
              : ''}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.18: čtverec, dvojnásobná strana

function Ctverec() {
  const [a, setA] = useState(3);
  const [dvakrat, setDvakrat] = useState(false);
  const n = dvakrat ? 2 * a : a;
  const c = platno(-0.5, 12.5, -0.5, 12.5, 300, 300);
  const prvky = [];
  const kopie: Bod[] = dvakrat ? [[a, 0], [0, a], [a, a]] : [];
  for (const [ox, oy] of kopie) prvky.push(<polygon key={`k${ox},${oy}`} points={body(([[ox, oy], [ox + a, oy], [ox + a, oy + a], [ox, oy + a]] as Bod[]).map(c.P))} class="mo-kopie" style={{ fillOpacity: 0.5 }} />);
  prvky.push(<polygon key="z" points={body(([[0, 0], [a, 0], [a, a], [0, a]] as Bod[]).map(c.P))} class="op-plocha" />);
  if (dvakrat) prvky.push(<polygon key="h" points={body(([[0, 0], [n, 0], [n, n], [0, n]] as Bod[]).map(c.P))} class="mo-hotovo" />);
  return (
    <>
      <div class="mo-volby">
        <label class="mo-volba">
          Strana a <Stepper hodnota={a} min={1} max={6} onZmena={setA} popis="Strana a" />
        </label>
        <label class="mo-volba">
          <input type="checkbox" checked={dvakrat} onChange={(e) => setDvakrat((e.target as HTMLInputElement).checked)} /> zdvojnásobit stranu
        </label>
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label={dvakrat ? `Čtverec se stranou ${n}, do kterého se vejdou čtyři čtverce se stranou ${a}.` : `Čtverec se stranou ${a}.`}>
        {c.sit}
        {prvky}
      </svg>
      <div class="mo-rovnice">
        <Tex t={dvakrat ? `S = ${n} \\cdot ${n} = ${n * n} = 4 \\cdot ${a * a}` : `S = a \\cdot a = ${a} \\cdot ${a} = ${a * a}`} />
      </div>
      <p class="mo-komentar">
        {dvakrat
          ? `Strana je dvakrát delší, ale obsah je čtyřikrát větší: do nového čtverce se vejdou 2 · 2 = 4 původní čtverce. Kdybys stranu ztrojnásobil/a, vešlo by se jich 3 · 3 = 9.`
          : 'Čtverec je obdélník se stejně dlouhými stranami, proto S = a · a. Tipni si: kolikrát se zvětší obsah, když stranu zdvojnásobíš? Pak zaškrtni políčko.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.19: trojúhelník je polovina rovnoběžníku

function Trojuhelnik() {
  const [cc, setC] = useState(6);
  const [v, setV] = useState(4);
  const [p, setP] = useState(2);
  const [kopie, setKopie] = useState(false);
  const pp = Math.max(-3, Math.min(cc + 3, p));
  const A: Bod = [0, 0];
  const B: Bod = [cc, 0];
  const C: Bod = [pp, v];
  const M: Bod = [(cc + pp) / 2, v / 2];
  const A2: Bod = [2 * M[0], 2 * M[1]];
  const x0 = -3.5;
  const x1 = 2 * cc + 3.5;
  const c = platno(x0, x1, -0.6, v + 0.8, 360, 210);
  const druh = pp < 0 || pp > cc ? 'tupoúhlý' : pp === 0 || pp === cc ? 'pravoúhlý' : 'ostroúhlý';
  const S = (cc * v) / 2;
  const prvky = [];
  prvky.push(<line key="par" x1={f(c.P([x0, v])[0])} y1={f(c.P([x0, v])[1])} x2={f(c.P([x1, v])[0])} y2={f(c.P([x1, v])[1])} class="mo-rovnobezka" />);
  if (pp < 0 || pp > cc) {
    const k = pp < 0 ? A : B;
    prvky.push(<line key="pr" x1={f(c.P(k)[0])} y1={f(c.P(k)[1])} x2={f(c.P([pp, 0])[0])} y2={f(c.P([pp, 0])[1])} class="oo-prodlouzeni" />);
  }
  if (kopie) {
    prvky.push(<polygon key="kop" points={body([B, A2, C].map(c.P))} class="mo-kopie" />);
    prvky.push(<polygon key="rov" points={body([A, B, A2, C].map(c.P))} class="mo-hotovo" />);
  }
  prvky.push(<polygon key="t" points={body([A, B, C].map(c.P))} class="op-plocha" />);
  prvky.push(<line key="v" x1={f(c.P(C)[0])} y1={f(c.P(C)[1])} x2={f(c.P([pp, 0])[0])} y2={f(c.P([pp, 0])[1])} class="op-vyska" />);
  const vp = c.P([pp, v / 2]);
  prvky.push(<Txt key="vt" p={[vp[0] + 6, vp[1] + 4]} t={`v = ${v}`} cls="mo-cerveny" anchor="start" />);
  prvky.push(<Txt key="ct" p={[c.P([cc / 2, 0])[0], c.P([cc / 2, 0])[1] + 18]} t={`c = ${cc}`} />);
  ([[A, 'A', -12, 16], [B, 'B', 12, 16], [C, 'C', 0, -8]] as [Bod, string, number, number][]).forEach(([q, t, dx, dy]) => {
    const z = c.P(q);
    prvky.push(<Txt key={t} p={[z[0] + dx, z[1] + dy]} t={t} cls="mo-maly" />);
  });
  return (
    <>
      <div class="mo-volby">
        <label class="mo-volba">
          Strana c <Stepper hodnota={cc} min={2} max={8} onZmena={setC} popis="Strana c" />
        </label>
        <label class="mo-volba">
          Výška v <Stepper hodnota={v} min={1} max={5} onZmena={setV} popis="Výška" />
        </label>
      </div>
      <div class="mo-posuvniky">
        <Posuvnik id="mo-tr-p" popis="Vrchol C" min={-3} max={cc + 3} hodnota={pp} onZmena={setP} zobraz={druh} />
      </div>
      <div class="mo-volby">
        <label class="mo-volba">
          <input type="checkbox" checked={kopie} onChange={(e) => setKopie((e.target as HTMLInputElement).checked)} /> přiložit kopii otočenou o 180°
        </label>
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label={`${druh} trojúhelník se stranou c = ${cc} a výškou ${v}, obsah ${des(S)}.`}>
        {c.sit}
        {prvky}
      </svg>
      <div class="mo-rovnice">
        <Tex t={kopie ? `\\text{rovnoběžník: } ${cc} \\cdot ${v} = ${cc * v} \\qquad S = ${cc * v} : 2 = ${desT(S)}` : `S = \\frac{c \\cdot v_c}{2} = \\frac{${cc} \\cdot ${v}}{2} = ${desT(S)}`} />
      </div>
      <p class="mo-komentar">
        {kopie
          ? 'Kopie otočená o 180° kolem středu strany BC doplní trojúhelník na rovnoběžník se stranou c a výškou v. Rovnoběžník má obsah c · v, trojúhelník je jeho polovina.'
          : `Posouvej vrchol C po zelené přímce rovnoběžné se stranou AB. Trojúhelník mění tvar (teď je ${druh}), ale strana c i výška v zůstávají, a proto se obsah nemění.${druh === 'tupoúhlý' ? ' Pata výšky teď leží mimo trojúhelník, na prodloužení strany AB.' : ''}`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.19: složený útvar rozkladem a doplněním

function Slozeny() {
  const [a, setA] = useState(7);
  const [b, setB] = useState(5);
  const [cc, setC] = useState(3);
  const [d, setD] = useState(2);
  const [co, setCo] = useState<'utvar' | 'rozklad' | 'doplneni'>('utvar');
  const c2 = Math.min(cc, a - 1);
  const d2 = Math.min(d, b);
  const ob = obrazekSlozeneho('seriznuty', [a, b, c2, d2], [`${a} cm`, `${b} cm`, `${c2} cm`, `${d2} cm`], co === 'utvar' ? undefined : co);
  const St = (c2 * d2) / 2;
  const S = a * b - St;
  const tex =
    co === 'rozklad'
      ? `S = ${a} \\cdot ${b - d2} + ${a - c2} \\cdot ${d2} + \\frac{${c2} \\cdot ${d2}}{2} = ${a * (b - d2)} + ${(a - c2) * d2} + ${desT(St)} = ${desT(S)}`
      : co === 'doplneni'
        ? `S = ${a} \\cdot ${b} - \\frac{${c2} \\cdot ${d2}}{2} = ${a * b} - ${desT(St)} = ${desT(S)}`
        : 'S = \\;?';
  return (
    <>
      <div class="mo-volby">
        {([['a', a, setA, 3, 9], ['b', b, setB, 2, 7], ['c', c2, setC, 1, a - 1], ['d', d2, setD, 1, b]] as [string, number, (v: number) => void, number, number][]).map(([n, h, s, mi, ma]) => (
          <label class="mo-volba" key={n}>
            {n} <Stepper hodnota={h} min={mi} max={ma} onZmena={s} popis={`Rozměr ${n}`} />
          </label>
        ))}
      </div>
      <div class="mo-tlacitka">
        <div class="seg" role="group" aria-label="Způsob">
          <button type="button" aria-pressed={co === 'utvar'} onClick={() => setCo('utvar')}>
            Útvar
          </button>
          <button type="button" aria-pressed={co === 'rozklad'} onClick={() => setCo('rozklad')}>
            Rozklad
          </button>
          <button type="button" aria-pressed={co === 'doplneni'} onClick={() => setCo('doplneni')}>
            Doplnění
          </button>
        </div>
      </div>
      <ObrazekObsah o={{ ...ob, sit: true }} sirka={340} popis={`Obdélník ${a} × ${b} cm bez pravoúhlého trojúhelníku ${c2} × ${d2} cm v rohu.`} />
      <div class="mo-rovnice">
        <Tex t={tex} />
      </div>
      <p class="mo-komentar">
        {co === 'utvar'
          ? 'Jak zjistit obsah tohoto pětiúhelníku? Rozděl ho na útvary, které umíš, nebo ho doplň na obdélník. Vyber způsob.'
          : co === 'rozklad'
            ? 'Rozklad: útvar rozdělíš na obdélníky a trojúhelník a jejich obsahy sečteš.'
            : 'Doplnění: útvar doplníš na obdélník a přebývající trojúhelník odečteš.'}{' '}
        Oběma způsoby musí vyjít stejně. To je dobrá kontrola.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.20: rovnoběžník, přestřihni a přesuň

function Rovnobeznik() {
  const [a, setA] = useState(5);
  const [v, setV] = useState(3);
  const [s, setS] = useState(2);
  const [t, setT] = useState(0);
  const ss = Math.min(s, a);
  const A: Bod = [0, 0];
  const B: Bod = [a, 0];
  const C: Bod = [a + ss, v];
  const D: Bod = [ss, v];
  const F: Bod = [ss, 0];
  const c = platno(-0.5, 2 * a + 0.5, -0.8, v + 0.6, 380, 200);
  const prvky = [];
  if (ss > 0) {
    prvky.push(<polygon key="zb" points={body([F, B, C, D].map(c.P))} class="op-plocha" />);
    if (t > 0) prvky.push(<polygon key="du" points={body([A, F, D].map(c.P))} class="mo-duch" />);
    const dx = a * t;
    prvky.push(<polygon key="mv" points={body(([[dx, 0], [ss + dx, 0], [ss + dx, v]] as Bod[]).map(c.P))} class={t > 0 ? 'mo-kopie' : 'op-plocha'} />);
    if (t >= 1) prvky.push(<polygon key="ok" points={body(([F, [a + ss, 0], C, D] as Bod[]).map(c.P))} class="mo-hotovo" />);
  } else prvky.push(<polygon key="ob" points={body([A, B, C, D].map(c.P))} class="op-plocha" />);
  prvky.push(<line key="vy" x1={f(c.P(D)[0])} y1={f(c.P(D)[1])} x2={f(c.P(F)[0])} y2={f(c.P(F)[1])} class="op-vyska" />);
  const vp = c.P([ss, v / 2]);
  prvky.push(<Txt key="vt" p={[vp[0] + 6, vp[1] + 4]} t={`v = ${v}`} cls="mo-cerveny" anchor="start" />);
  prvky.push(<Txt key="at" p={[c.P([a / 2, 0])[0], c.P([a / 2, 0])[1] + 18]} t={`a = ${a}`} />);
  return (
    <>
      <div class="mo-volby">
        <label class="mo-volba">
          Strana a <Stepper hodnota={a} min={2} max={9} onZmena={setA} popis="Strana a" />
        </label>
        <label class="mo-volba">
          Výška v <Stepper hodnota={v} min={1} max={5} onZmena={setV} popis="Výška" />
        </label>
      </div>
      <div class="mo-posuvniky">
        <Posuvnik id="mo-rv-s" popis="Sklon" min={0} max={a} hodnota={ss} onZmena={setS} zobraz={String(ss)} />
        <Posuvnik id="mo-rv-t" popis="Přestřihni a přesuň" min={0} max={1} krok={0.05} hodnota={t} onZmena={setT} zobraz={`${Math.round(t * 100)} %`} />
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label={`Rovnoběžník se stranou ${a} a výškou ${v}. Odstřižený trojúhelník je posunutý o ${Math.round(t * 100)} % délky strany.`}>
        {c.sit}
        {prvky}
      </svg>
      <div class="mo-rovnice">
        <Tex t={`S = a \\cdot v_a = ${a} \\cdot ${v} = ${a * v}`} />
      </div>
      <p class="mo-komentar">
        {t >= 1
          ? `Vznikl obdélník ${a} × ${v}. Obsah se přestřižením a přesunutím nezměnil, proto má rovnoběžník obsah a · vₐ = ${a * v}.`
          : 'Posuň jezdec „Přestřihni a přesuň“: trojúhelník odstřižený podél výšky se přesune na druhou stranu. Pak měň sklon: rovnoběžník se naklání, ale strana i výška zůstávají, a obsah taky.'}{' '}
        Pozor: šikmá strana je delší než výška, proto nenásob dvě strany.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.20: lichoběžník, dva dohromady tvoří rovnoběžník

function Lichobeznik() {
  const [a, setA] = useState(6);
  const [cc, setC] = useState(3);
  const [v, setV] = useState(3);
  const [typ, setTyp] = useState<'obecny' | 'rovnoramenny' | 'pravouhly'>('obecny');
  const [t, setT] = useState(0);
  const [pricka, setPricka] = useState(false);
  const c2 = Math.min(cc, a - 1);
  const q = typ === 'rovnoramenny' ? (a - c2) / 2 : typ === 'pravouhly' ? 0 : Math.min(1, a - c2);
  const A: Bod = [0, 0];
  const B: Bod = [a, 0];
  const C: Bod = [q + c2, v];
  const D: Bod = [q, v];
  const M: Bod = [(a + q + c2) / 2, v / 2];
  const rf = (P: Bod): Bod => [2 * M[0] - P[0], 2 * M[1] - P[1]];
  const off = 3 * (1 - t);
  const kop = [A, B, C, D].map((P) => {
    const z = rf(P);
    return [z[0] + off, z[1]] as Bod;
  });
  const c = platno(-0.5, a + c2 + 3.5, -1.4, v + 0.6, 380, 200);
  const S = ((a + c2) * v) / 2;
  const prvky = [];
  prvky.push(<polygon key="l" points={body([A, B, C, D].map(c.P))} class="op-plocha" />);
  prvky.push(<polygon key="k" points={body(kop.map(c.P))} class="mo-kopie" />);
  if (t >= 1) prvky.push(<polygon key="ok" points={body(([A, [a + c2, 0], rf(A), D] as Bod[]).map(c.P))} class="mo-hotovo" />);
  const xh = q + c2 * 0.5;
  prvky.push(<line key="vy" x1={f(c.P([xh, v])[0])} y1={f(c.P([xh, v])[1])} x2={f(c.P([xh, 0])[0])} y2={f(c.P([xh, 0])[1])} class="op-vyska" />);
  if (pricka) prvky.push(<line key="sp" x1={f(c.P([q / 2, v / 2])[0])} y1={f(c.P([q / 2, v / 2])[1])} x2={f(c.P([(a + q + c2) / 2, v / 2])[0])} y2={f(c.P([(a + q + c2) / 2, v / 2])[1])} class="op-zvyrazneni" />);
  prvky.push(<Txt key="at" p={[c.P([a / 2, 0])[0], c.P([a / 2, 0])[1] + 17]} t={`a = ${a}`} />);
  prvky.push(<Txt key="ct" p={[c.P([q + c2 / 2, v])[0], c.P([q + c2 / 2, v])[1] - 6]} t={`c = ${c2}`} />);
  if (t >= 1) prvky.push(<Txt key="sum" p={[c.P([(a + c2) / 2, 0])[0], c.P([(a + c2) / 2, 0])[1] + 34]} t={`a + c = ${a + c2}`} cls="mo-cislo" />);
  return (
    <>
      <div class="mo-volby">
        <label class="mo-volba">
          a <Stepper hodnota={a} min={3} max={10} onZmena={setA} popis="Základna a" />
        </label>
        <label class="mo-volba">
          c <Stepper hodnota={c2} min={1} max={a - 1} onZmena={setC} popis="Základna c" />
        </label>
        <label class="mo-volba">
          v <Stepper hodnota={v} min={1} max={5} onZmena={setV} popis="Výška" />
        </label>
      </div>
      <div class="mo-tlacitka">
        <div class="seg" role="group" aria-label="Druh lichoběžníku">
          {(['obecny', 'rovnoramenny', 'pravouhly'] as const).map((x) => (
            <button key={x} type="button" aria-pressed={typ === x} onClick={() => setTyp(x)}>
              {x === 'obecny' ? 'obecný' : x === 'rovnoramenny' ? 'rovnoramenný' : 'pravoúhlý'}
            </button>
          ))}
        </div>
      </div>
      <div class="mo-posuvniky">
        <Posuvnik id="mo-li-t" popis="Přisuň kopii" min={0} max={1} krok={0.05} hodnota={t} onZmena={setT} zobraz={`${Math.round(t * 100)} %`} />
      </div>
      <div class="mo-volby">
        <label class="mo-volba">
          <input type="checkbox" checked={pricka} onChange={(e) => setPricka((e.target as HTMLInputElement).checked)} /> střední příčka
        </label>
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label={`Lichoběžník se základnami ${a} a ${c2} a výškou ${v} a jeho kopie otočená o 180°.`}>
        {c.sit}
        {prvky}
      </svg>
      <div class="mo-rovnice">
        <Tex t={`S = \\frac{(a + c) \\cdot v}{2} = \\frac{(${a} + ${c2}) \\cdot ${v}}{2} = ${desT(S)}${pricka ? ` \\qquad s = \\frac{a + c}{2} = ${desT((a + c2) / 2)},\\ s \\cdot v = ${desT(S)}` : ''}`} />
      </div>
      <p class="mo-komentar">
        {t >= 1
          ? `Dva stejné lichoběžníky tvoří rovnoběžník se stranou a + c = ${a + c2} a výškou ${v}. Jeho obsah je ${(a + c2) * v}, lichoběžník je polovina: ${des(S)}.`
          : 'Druhý lichoběžník je otočený o 180°. Posuň jezdec a přiraz ho k prvnímu. Přepínej druhy lichoběžníku: postup funguje vždy.'}
        {pricka ? ' Střední příčka spojuje středy ramen a měří (a + c) : 2, proto je také S = s · v.' : ''}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// 2.20: kosočtverec, polovina obdélníku z úhlopříček

function Kosoctverec() {
  const [u1, setU1] = useState(6);
  const [u2, setU2] = useState(4);
  const [doplnit, setDoplnit] = useState(false);
  const L: Bod = [-u1 / 2, 0];
  const Rr: Bod = [u1 / 2, 0];
  const T: Bod = [0, u2 / 2];
  const Bb: Bod = [0, -u2 / 2];
  const c = platno(-5.5, 5.5, -3.5, 3.5, 320, 210);
  const prvky = [];
  if (doplnit) {
    ([[[-u1 / 2, u2 / 2], L, T], [[u1 / 2, u2 / 2], T, Rr], [[u1 / 2, -u2 / 2], Rr, Bb], [[-u1 / 2, -u2 / 2], Bb, L]] as Bod[][]).forEach((tr, i) => prvky.push(<polygon key={`o${i}`} points={body(tr.map(c.P))} class="mo-kopie" style={{ fillOpacity: 0.45 }} />));
    prvky.push(<polygon key="ob" points={body(([[-u1 / 2, -u2 / 2], [u1 / 2, -u2 / 2], [u1 / 2, u2 / 2], [-u1 / 2, u2 / 2]] as Bod[]).map(c.P))} class="mo-hotovo" />);
  }
  prvky.push(<polygon key="k" points={body([L, T, Rr, Bb].map(c.P))} class="op-plocha" />);
  prvky.push(<line key="u1" x1={f(c.P(L)[0])} y1={f(c.P(L)[1])} x2={f(c.P(Rr)[0])} y2={f(c.P(Rr)[1])} class="op-zvyrazneni" />);
  prvky.push(<line key="u2" x1={f(c.P(T)[0])} y1={f(c.P(T)[1])} x2={f(c.P(Bb)[0])} y2={f(c.P(Bb)[1])} class="op-zvyrazneni" />);
  prvky.push(<Txt key="t1" p={[c.P([u1 / 4, 0])[0], c.P([0, 0])[1] - 6]} t={`u₁ = ${u1}`} cls="mo-cerveny" />);
  prvky.push(<Txt key="t2" p={[c.P([0, 0])[0] + 6, c.P([0, -u2 / 4])[1] + 4]} t={`u₂ = ${u2}`} cls="mo-cerveny" anchor="start" />);
  return (
    <>
      <div class="mo-volby">
        <label class="mo-volba">
          u₁ <Stepper hodnota={u1} min={2} max={10} onZmena={setU1} popis="Úhlopříčka u1" />
        </label>
        <label class="mo-volba">
          u₂ <Stepper hodnota={u2} min={2} max={6} onZmena={setU2} popis="Úhlopříčka u2" />
        </label>
        <label class="mo-volba">
          <input type="checkbox" checked={doplnit} onChange={(e) => setDoplnit((e.target as HTMLInputElement).checked)} /> doplnit na obdélník
        </label>
      </div>
      <svg class="mo-svg" viewBox={`0 0 ${f(c.w)} ${f(c.h)}`} style={{ maxWidth: `${Math.round(c.w)}px` }} role="img" aria-label={`Kosočtverec s úhlopříčkami ${u1} a ${u2}.`}>
        {c.sit}
        {prvky}
      </svg>
      <div class="mo-rovnice">
        <Tex t={`S = \\frac{u_1 \\cdot u_2}{2} = \\frac{${u1} \\cdot ${u2}}{2} = ${desT((u1 * u2) / 2)}`} />
      </div>
      <p class="mo-komentar">
        {doplnit
          ? `Obdélník ${u1} × ${u2} má obsah ${u1 * u2}. Uvnitř jsou čtyři trojúhelníky kosočtverce a venku čtyři stejné. Kosočtverec je proto polovina obdélníku.`
          : 'Úhlopříčky kosočtverce jsou na sebe kolmé a navzájem se půlí. Zaškrtni „doplnit na obdélník“.'}{' '}
        Kosočtverec je zároveň rovnoběžník, takže platí i S = a · vₐ.
      </p>
    </>
  );
}
