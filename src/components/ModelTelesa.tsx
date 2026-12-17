import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { Kvadr, SitKrychle, SitKvadru } from './ObrazekTeleso';
import { polyomina, slozSit } from '../lib/telesa';
import type { Bod } from '../lib/obsahy';

/**
 * Interaktivní model k tématu 2.21 (RVP ZV9-005, ZV9-008 a ZV5-005): kvádr vyplněný krychličkami
 * po vrstvách (objem), kvádr a jeho síť se stěnami obarvenými po dvojicích (povrch), zvětšení hrany
 * krychle (povrch k²krát, objem k³krát) a hledání všech 11 sítí krychle mezi 35 tvary ze šesti
 * čtverců (MathWorld, MADIMAT ZČU „Síť krychle“).
 */

type Rezim = 'objem' | 'povrch' | 'zvetseni' | 'site';

const REZIMY: [Rezim, string, string][] = [
  ['objem', 'Objem', 'Objem: kvádr z krychliček'],
  ['povrch', 'Povrch', 'Povrch: kvádr a jeho síť'],
  ['zvetseni', 'Větší krychle', 'Dvakrát delší hrana'],
  ['site', 'Sítě krychle', 'Najdi všech 11 sítí krychle'],
];

const f = (x: number) => x.toFixed(1);
const Q = Math.SQRT1_2 / 2;
const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);
const krychlicek = (n: number) => `${n} ${tvar(n, ['krychlička', 'krychličky', 'krychliček'])}`;

/** Plný kvádr a × b × c z krychliček (vyplněno jen `vrstev` spodních vrstev) a obrys celého kvádru. */
function Krychlicky({ a, b, c, vrstev, popis }: { a: number; b: number; c: number; vrstev: number; popis: string }) {
  const sx = a + b * Q;
  const sy = c + b * Q;
  const k = Math.min(300 / sx, 220 / sy, 46);
  const M = 6;
  const w = sx * k + 2 * M;
  const h = sy * k + 2 * M;
  const P = (x: number, y: number, z: number): [number, number] => [M + (x + y * Q) * k, M + (sy - z - y * Q) * k];
  const pts = (p: [number, number][]) => p.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
  const kostky = [];
  for (let y = b - 1; y >= 0; y--)
    for (let z = 0; z < vrstev; z++)
      for (let x = 0; x < a; x++) {
        const id = `${x},${y},${z}`;
        kostky.push(
          <g key={id}>
            <polygon points={pts([P(x, y, z), P(x + 1, y, z), P(x + 1, y, z + 1), P(x, y, z + 1)])} class="ot-predni ot-hrana-l" />
            <polygon points={pts([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)])} class="ot-bocni ot-hrana-l" />
            <polygon points={pts([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)])} class="ot-horni ot-hrana-l" />
          </g>,
        );
      }
  const [A, B, C, D, E, F, G, H] = [P(0, 0, 0), P(a, 0, 0), P(a, b, 0), P(0, b, 0), P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)];
  const hrany: [[number, number], [number, number]][] = [[A, B], [B, C], [C, D], [D, A], [E, F], [F, G], [G, H], [H, E], [A, E], [B, F], [C, G], [D, H]];
  return (
    <svg class="mo-svg" viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={popis}>
      {hrany.map(([p, q], i) => (
        <line key={`o${i}`} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-skryta" />
      ))}
      {kostky}
    </svg>
  );
}

export default function ModelTelesa({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'objem');
  const nadpis = REZIMY.find((r) => r[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mt-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'objem' && <Objem />}
      {rezim === 'povrch' && <Povrch />}
      {rezim === 'zvetseni' && <Zvetseni />}
      {rezim === 'site' && <Site />}
      <style>{`
        .mt-hlseg { max-width: 100%; }
        @media (max-width: 520px) { .mt-hlseg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; } }
        .mt-volby { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: center; margin-bottom: 10px; }
        .mt-volba { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); }
        .mt-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 420px; margin: 0 auto 10px; }
        .mt-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mt-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mt-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2em; text-align: right; }
        .mt-obrazky { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: flex-end; }
        .mt-obrazky > * { flex: 1 1 240px; max-width: 320px; min-width: 0; }
        .mt-obrazky svg { display: block; width: 100%; height: auto; margin: 0 auto; }
        .mt-obrazky text { font-family: var(--font); font-size: 14px; fill: var(--ink-2); }
        .mt-obrazky .ot-jmeno { font-size: 12px; }
        .mt-obrazky .ot-cislo { fill: var(--ink); font-weight: 700; font-size: 14px; }
        .mt-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mt-dve { display: flex; flex-wrap: wrap; gap: 4px 32px; justify-content: center; }
        .mt-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mt-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 10px 0 4px; }
        .mt-svg-obal { max-width: 340px; margin: 0 auto; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Objem: vrstvy krychliček

function Objem() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [c, setC] = useState(3);
  const [vrstev, setVrstev] = useState(1);
  const v = Math.min(vrstev, c);
  const vrstva = a * b;
  return (
    <>
      <div class="mt-volby">
        <label class="mt-volba">
          Délka a <Stepper hodnota={a} min={1} max={7} onZmena={setA} popis="Délka a" />
        </label>
        <label class="mt-volba">
          Šířka b <Stepper hodnota={b} min={1} max={5} onZmena={setB} popis="Šířka b" />
        </label>
        <label class="mt-volba">
          Výška c <Stepper hodnota={c} min={1} max={5} onZmena={(x) => { setC(x); setVrstev((y) => Math.min(y, x)); }} popis="Výška c" />
        </label>
      </div>
      <div class="mt-posuvnik">
        <label for="mt-vrstvy">Vrstvy</label>
        <input id="mt-vrstvy" type="range" min={0} max={c} value={v} onInput={(e) => setVrstev(Number((e.target as HTMLInputElement).value))} />
        <span class="mt-hodnota">{v}</span>
      </div>
      <div class="mt-svg-obal">
        <Krychlicky a={a} b={b} c={c} vrstev={v} popis={`Kvádr ${a} × ${b} × ${c} cm, vyplněné ${v} z ${c} vrstev krychliček s hranou 1 cm.`} />
      </div>
      <div class="mt-rovnice">
        <Tex t={v === c ? `V = a \\cdot b \\cdot c = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}\\ \\text{cm}^3` : `${v} \\cdot ${vrstva} = ${v * vrstva}\\ \\text{krychliček}`} />
      </div>
      <p class="mt-komentar">
        {v === 0
          ? `Kvádr ${a} cm × ${b} cm × ${c} cm je zatím prázdný. Kolik krychliček s hranou 1 cm se do něj vejde? Tipni si a pak posouvej jezdec Vrstvy.`
          : v < c
            ? `Na dno se vejde ${a} · ${b} = ${krychlicek(vrstva)}: ${a} v řadě vpředu a ${b} ${tvar(b, ['řada', 'řady', 'řad'])} dozadu. To je obsah dna v cm². Zatím ${v === 1 ? 'je hotová 1 vrstva' : `jsou hotové ${v} vrstvy`}.`
            : `Hotovo: ${c} ${tvar(c, ['vrstva', 'vrstvy', 'vrstev'])} po ${vrstva}, celkem ${krychlicek(a * b * c)}. Každá má objem 1 cm³, kvádr má tedy objem ${a * b * c} cm³. Objem kvádru je obsah dna krát výška.`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Povrch: kvádr a jeho síť

function Povrch() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [c, setC] = useState(2);
  const [bez, setBez] = useState(false);
  const [ab, ac, bc] = [a * b, a * c, b * c];
  const S = bez ? ab + 2 * ac + 2 * bc : 2 * (ab + ac + bc);
  return (
    <>
      <div class="mt-volby">
        <label class="mt-volba">
          a <Stepper hodnota={a} min={1} max={8} onZmena={setA} popis="Délka a" />
        </label>
        <label class="mt-volba">
          b <Stepper hodnota={b} min={1} max={8} onZmena={setB} popis="Šířka b" />
        </label>
        <label class="mt-volba">
          c <Stepper hodnota={c} min={1} max={8} onZmena={setC} popis="Výška c" />
        </label>
        <label class="mt-volba">
          <input type="checkbox" checked={bez} onChange={(e) => setBez((e.target as HTMLInputElement).checked)} /> bez víka
        </label>
      </div>
      <div class="mt-obrazky obrazek-teleso">
        <div>
          <Kvadr o={{ a, b, c, popisky: [`a = ${a}`, `b = ${b}`, `c = ${c}`], bezVika: bez }} maxW={300} maxH={170} />
        </div>
        <div>
          <SitKvadru o={{ a, b, c, popisky: [`a = ${a}`, `b = ${b}`, `c = ${c}`], bezVika: bez, jmena: true }} maxW={250} maxH={260} />
        </div>
      </div>
      <div class="mt-rovnice">
        <Tex t={bez ? `S = a \\cdot b + 2 \\cdot a \\cdot c + 2 \\cdot b \\cdot c = ${ab} + ${2 * ac} + ${2 * bc} = ${S}` : `S = 2 \\cdot (${ab} + ${ac} + ${bc}) = 2 \\cdot ${ab + ac + bc} = ${S}`} />
      </div>
      <p class="mt-komentar">
        Stejnou barvu mají protější stěny, které jsou shodné: dno a víko ({a} · {b} = {ab}), přední a zadní stěna ({a} · {c} = {ac}), levá a pravá stěna ({b} · {c} = {bc}). Povrch je obsah celé sítě.
        {bez ? ' Bez víka chybí jeden obdélník a · b, proto se dno počítá jen jednou.' : ' Každá barva je v síti dvakrát, proto součet tří různých stěn násobíš dvěma.'}
        {a === b && b === c ? ` Všechny hrany jsou stejné, je to krychle: šest stejných čtverců, S = 6 · ${a} · ${a} = ${6 * a * a}.` : ''}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Zvětšení hrany krychle

function Zvetseni() {
  const [k, setK] = useState(2);
  return (
    <>
      <div class="mt-volby">
        <label class="mt-volba">
          Hrana je <Stepper hodnota={k} min={1} max={4} onZmena={setK} popis="Kolikrát delší hrana" format={(x) => `${x}×`} /> delší
        </label>
      </div>
      <div class="mt-svg-obal">
        <Krychlicky a={k} b={k} c={k} vrstev={k} popis={`Krychle s ${k}krát delší hranou složená z ${k ** 3} původních krychlí.`} />
      </div>
      <div class="mt-rovnice mt-dve">
        <Tex t={`\\text{povrch: } ${k} \\cdot ${k} = ${k * k}\\text{krát}`} />
        <Tex t={`\\text{objem: } ${k} \\cdot ${k} \\cdot ${k} = ${k ** 3}\\text{krát}`} />
      </div>
      <p class="mt-komentar">
        {k === 1
          ? 'Tohle je původní krychle s hranou 1. Tipni si: kolikrát se zvětší povrch a kolikrát objem, když hranu zdvojnásobíš? Pak přidej.'
          : `Hrana je ${k}krát delší. Každá stěna je čtverec ${k} × ${k}, má tedy ${k * k}krát větší obsah, a proto je i povrch ${k * k}krát větší. Do velké krychle se vejde ${k} · ${k} · ${k} = ${k ** 3} původních krychlí: objem je ${k ** 3}krát větší.`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Sítě krychle: 11 z 35 šestimin

let TVARY: Bod[][] | null = null;
function tvary(): Bod[][] {
  if (!TVARY) {
    // čtverce po řádcích shora, zleva doprava; tvary seřazené podle šířky, ať jdou hezky po sobě
    TVARY = polyomina(6)
      .map((p) => {
        const sirsi = Math.max(...p.map((q) => q[0])) >= Math.max(...p.map((q) => q[1]));
        const t = sirsi ? p : p.map(([x, y]) => [y, x] as Bod);
        return t.sort((u, v) => v[1] - u[1] || u[0] - v[0]);
      })
      .sort((u, v) => Math.max(...v.map((q) => q[0])) - Math.max(...u.map((q) => q[0])));
  }
  return TVARY;
}

function Site() {
  const vse = tvary();
  const [i, setI] = useState(0);
  const [tip, setTip] = useState<boolean | null>(null);
  const [nalezene, setNalezene] = useState<number[]>([]);
  const p = vse[i];
  const s = slozSit(p);
  const odhaleno = tip !== null;
  const tipni = (ano: boolean) => {
    setTip(ano);
    if (s.jeSit && !nalezene.includes(i)) setNalezene((n) => [...n, i]);
  };
  const posun = (d: number) => {
    setI((x) => (x + d + vse.length) % vse.length);
    setTip(null);
  };
  return (
    <>
      <p class="mt-komentar" style={{ marginTop: 0, textAlign: 'center' }}>
        Tvar {i + 1} z {vse.length}. Šest čtverců spojených hranami jde poskládat 35 různými způsoby. Dá se z tohohle složit krychle?
      </p>
      <div class="mt-svg-obal obrazek-teleso">
        <SitKrychle o={odhaleno ? { bunky: p, popisky: s.steny.map((x, j) => `${j + 1}: ${x}`), zvyraznit: s.kolize.flat() } : { bunky: p, popisky: p.map((_, j) => String(j + 1)) }} />
      </div>
      <div class="mt-tlacitka">
        <button type="button" class="btn btn-ghost" disabled={odhaleno} onClick={() => tipni(true)}>
          Je to síť krychle
        </button>
        <button type="button" class="btn btn-ghost" disabled={odhaleno} onClick={() => tipni(false)}>
          Není to síť
        </button>
      </div>
      <p class="mt-komentar" aria-live="polite">
        {!odhaleno
          ? 'Čtverec 1 je dno. Představ si, že ostatní čtverce přiklápíš nahoru podél hran.'
          : `${tip === s.jeSit ? 'Správně! ' : 'Ne tak docela. '}${s.jeSit ? 'Je to síť: každá stěna krychle vyšla právě jednou.' : `Není to síť: čtverce ${s.kolize[0][0] + 1} a ${s.kolize[0][1] + 1} by po složení obsadily stejnou stěnu (${s.steny[s.kolize[0][0]]}) a jiná stěna by chyběla.`}`}
      </p>
      <div class="mt-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={() => posun(-1)}>
          ← Předchozí
        </button>
        <button type="button" class="btn btn-primary" onClick={() => posun(1)}>
          Další tvar →
        </button>
      </div>
      <p class="mt-komentar" style={{ textAlign: 'center' }}>
        <strong>Nalezené sítě: {nalezene.length} z 11.</strong> {nalezene.length === 11 ? 'Máš je všechny! Krychle má právě 11 různých sítí.' : ''}
      </p>
    </>
  );
}
