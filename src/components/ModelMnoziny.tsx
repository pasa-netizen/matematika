import { useRef, useState } from 'preact/hooks';
import KrokovaniKonstrukce from './KrokovaniKonstrukce';
import TextSMat from './TextSMat';
import { vzdal, type Bod, type PrvekK } from '../lib/konstrukce';
import { HLEDANI, komentar, mereni, MEZ_X, MEZ_Y, mnozinaPrvky, patri, POCATEK, prichyt, spojnice, zadane } from '../lib/lov-bodu';
import { ChybaS, POPIS_M, spolecne, textBodu, type DruhM, type Podminka } from '../lib/mnoziny-bodu';

/**
 * Interaktivní modely k tématu 2.34 (RVP ZV9-009).
 * Lov bodů: žák posouvá bod X (prstem, myší, šipkami), měří a hledá místa s danou vlastností.
 * Nalezené body zůstávají v obrázku, postupně z nich vznikne hledaná množina.
 * Dvě vlastnosti: průnik dvou množin s posuvníky, 0 až 4 řešení.
 */

const M = 32; // bodů na centimetr
const [W, H] = [2 * MEZ_X * M, 2 * MEZ_Y * M];
const S = (p: Bod): Bod => [W / 2 + p[0] * M, H / 2 - p[1] * M];
const f = (x: number) => x.toFixed(1);
const cz = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');
const meze = (p: Bod): Bod => [Math.max(-MEZ_X + 0.2, Math.min(MEZ_X - 0.2, p[0])), Math.max(-MEZ_Y + 0.2, Math.min(MEZ_Y - 0.2, p[1]))];

const LOV: [DruhM, string][] = [
  ['kruznice', 'daná vzdálenost od bodu'],
  ['osaUsecky', 'stejně daleko od dvou bodů'],
  ['rovnobezky', 'daná vzdálenost od přímky'],
  ['osaPasu', 'stejně daleko od dvou rovnoběžek'],
  ['osyUhlu', 'stejně daleko od dvou různoběžek'],
  ['thalet', 'úsečka vidět pod pravým úhlem'],
];

function Prvek({ p }: { p: PrvekK }) {
  if (p.t === 'usecka' || p.t === 'primka') {
    const [a, b] = [S(p.a), S(p.b)];
    const mn = p.t === 'primka' && p.mnozina;
    return (
      <>
        <line x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={p.t === 'usecka' ? 'okn-strana' : mn ? 'okn-pomocna okn-mnozina' : 'okn-pomocna'} />
        {p.t === 'primka' && p.jm && (
          <text x={f(Math.max(12, Math.min(W - 12, b[0] - (b[0] > a[0] + 40 ? 10 : -14))))} y={f(Math.max(16, b[1] - 8))} text-anchor="middle" class="okn-jmeno-cary">
            {p.jm}
          </text>
        )}
      </>
    );
  }
  if (p.t === 'kruznice') {
    const s = S(p.s);
    return <circle cx={f(s[0])} cy={f(s[1])} r={f(p.r * M)} class="okn-kruznice okn-mnozina" />;
  }
  if (p.t === 'bod') {
    const q = S(p.p);
    const u = p.smer ?? [0, -1];
    const d = Math.hypot(u[0], u[1]) || 1;
    return (
      <>
        <circle cx={f(q[0])} cy={f(q[1])} r={p.prazdny ? 5 : 3.5} class={p.prazdny ? 'okn-bod okn-prazdny' : 'okn-bod'} />
        {p.jm && (
          <text x={f(q[0] + (16 * u[0]) / d)} y={f(q[1] - (16 * u[1]) / d + 5)} text-anchor="middle" class="okn-jmeno">
            {p.jm}
          </text>
        )}
      </>
    );
  }
  return null;
}

function LovBodu({ vychozi, jen }: { vychozi: DruhM; jen?: boolean }) {
  const [druh, setDruh] = useState<DruhM>(vychozi);
  const [X, setX] = useState<Bod>(POCATEK);
  const [stopa, setStopa] = useState<Bod[]>([]);
  const [ukaz, setUkaz] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const tahne = useRef(false);

  function posun(p: Bod, tol = 0.16) {
    const N = prichyt(druh, meze(p), tol);
    setX(N);
    if (patri(druh, N)) setStopa((s) => (s.some((q) => vzdal(q, N) < 0.22) ? s : [...s, N]));
  }
  function zUdalosti(e: PointerEvent | MouseEvent): Bod {
    const r = svg.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * 2 * MEZ_X - MEZ_X, MEZ_Y - ((e.clientY - r.top) / r.height) * 2 * MEZ_Y];
  }
  function klavesa(e: KeyboardEvent) {
    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!k) return;
    e.preventDefault();
    const d = e.shiftKey ? 0.1 : 0.4;
    posun([X[0] + k[0] * d, X[1] + k[1] * d], e.shiftKey ? 0.06 : 0.16);
  }
  const zmen = (d: DruhM) => {
    setDruh(d);
    setX(POCATEK);
    setStopa([]);
    setUkaz(false);
  };

  const ok = patri(druh, X);
  const q = S(X);
  const m = mereni(druh, X);
  const slovne = m.map((x) => `${x.popis} = ${Number.isNaN(x.hodnota) ? '–' : `${cz(x.hodnota)}${x.jednotka === '°' ? '°' : ' cm'}`}`);
  return (
    <>
      {!jen && (
        <div class="mmb-volba">
          <label for="mmb-druh">Vlastnost</label>
          <select id="mmb-druh" class="input" value={druh} onChange={(e) => zmen((e.target as HTMLSelectElement).value as DruhM)}>
            {LOV.map(([k, t]) => (
              <option key={k} value={k}>
                {t}
              </option>
            ))}
          </select>
        </div>
      )}
      <p class="mmb-ukol">
        <TextSMat text={HLEDANI[druh]} />
      </p>
      <svg ref={svg} class="mmb-plocha" viewBox={`0 0 ${f(W)} ${f(H)}`} role="group" aria-label="Plocha s posuvným bodem X" onClick={(e) => posun(zUdalosti(e))}>
        {ukaz && mnozinaPrvky(druh).map((p, i) => <Prvek key={`m${i}`} p={p} />)}
        {spojnice(druh, X).map(([a, b], i) => {
          const [P, Q] = [S(a), S(b)];
          return <line key={`s${i}`} x1={f(P[0])} y1={f(P[1])} x2={f(Q[0])} y2={f(Q[1])} class="mmb-spojnice" />;
        })}
        {zadane(druh).map((p, i) => (ukaz && druh === 'thalet' && p.t === 'bod' ? <Prvek key={i} p={{ ...p, prazdny: true }} /> : <Prvek key={i} p={p} />))}
        {stopa.map((p, i) => {
          const s = S(p);
          return <circle key={`t${i}`} cx={f(s[0])} cy={f(s[1])} r="3.6" class="mmb-stopa" />;
        })}
        <g
          class={`mmb-x${ok ? ' mmb-x-ok' : ''}`}
          tabIndex={0}
          role="application"
          aria-label={`Bod X. ${slovne.join(', ')}. ${komentar(druh, X)} Posouvej šipkami, se Shiftem jemněji.`}
          onKeyDown={klavesa}
          onClick={(e) => e.stopPropagation()}
          onPointerDown={(e) => {
            tahne.current = true;
            (e.currentTarget as Element).setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => tahne.current && posun(zUdalosti(e))}
          onPointerUp={() => (tahne.current = false)}
          onPointerCancel={() => (tahne.current = false)}
        >
          <circle cx={f(q[0])} cy={f(q[1])} r="24" class="mmb-dosah" />
          <circle cx={f(q[0])} cy={f(q[1])} r="8" class="mmb-puntik" />
          <text x={f(q[0] + (q[0] > W - 30 ? -17 : 17))} y={f(q[1] < 24 ? q[1] + 22 : q[1] - 9)} text-anchor="middle" class="okn-jmeno">
            X
          </text>
        </g>
      </svg>
      <p class="mmb-mereni">
        {slovne.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </p>
      <p class={`mkn-verdikt ${ok ? 'mkn-ok' : 'mkn-pozor'}`} aria-live="polite">
        {komentar(druh, X)}
      </p>
      <div class="mmb-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={() => setUkaz(!ukaz)} aria-pressed={ukaz}>
          {ukaz ? 'Skrýt celou množinu' : 'Ukázat celou množinu'}
        </button>
        <button type="button" class="btn btn-ghost" disabled={!stopa.length} onClick={() => setStopa([])}>
          Smazat stopu
        </button>
      </div>
      <p class="mkn-komentar">
        {ukaz ? `Všechny takové body tvoří: ${POPIS_M[druh].mnozina}.` : stopa.length ? `Nalezené body: ${stopa.length}. ${stopa.length < 8 ? 'Najdi jich aspoň osm. Jakou čáru tvoří?' : 'Jakou čáru tvoří? Tipni si a nech si ukázat celou množinu.'}` : 'Posouvej bod X prstem, myší, nebo šipkami. Místa s hledanou vlastností se označí tečkou.'}
      </p>
    </>
  );
}

type Par = 'ab' | 'ao' | 'or' | 'ot' | 'at' | 'tr' | 'ar';
type Hodnoty = { c: number; a: number; b: number; v: number };
const PARY: [Par, string, (keyof Hodnoty)[], (h: Record<keyof Hodnoty, string>) => [Podminka, Podminka]][] = [
  ['ab', 'vzdálenost od A a vzdálenost od B', ['a', 'b'], (h) => [{ od: 'A', d: h.a }, { od: 'B', d: h.b }]],
  ['ao', 'vzdálenost od A, stejně daleko od A i B', ['a'], (h) => [{ od: 'A', d: h.a }, { stejne: true }]],
  ['or', 'stejně daleko od A i B, vzdálenost od přímky AB', ['v'], (h) => [{ stejne: true }, { primka: h.v }]],
  ['ar', 'vzdálenost od A, vzdálenost od přímky AB', ['a', 'v'], (h) => [{ od: 'A', d: h.a }, { primka: h.v }]],
  ['ot', 'stejně daleko od A i B, pravý úhel AXB', [], () => [{ stejne: true }, { pravy: true }]],
  ['at', 'pravý úhel AXB, vzdálenost od A', ['a'], (h) => [{ pravy: true }, { od: 'A', d: h.a }]],
  ['tr', 'pravý úhel AXB, vzdálenost od přímky AB', ['v'], (h) => [{ pravy: true }, { primka: h.v }]],
];
const POPISKY: Record<keyof Hodnoty, [string, number, number]> = { c: ['|AB|', 3, 9], a: ['|XA|', 1, 9], b: ['|XB|', 1, 9], v: ['vzdálenost od přímky AB', 0.5, 5] };

function DveVlastnosti({ vychozi }: { vychozi: Par }) {
  const [par, setPar] = useState<Par>(vychozi);
  const [h, setH] = useState<Hodnoty>({ c: 6, a: 5, b: 4, v: 2 });
  const [, , posuvniky, tvor] = PARY.find(([k]) => k === par)!;
  const t = Object.fromEntries(Object.entries(h).map(([k, x]) => [k, cz(x)])) as Record<keyof Hodnoty, string>;
  let v: ReturnType<typeof spolecne> | null = null;
  let chyba = '';
  try {
    v = spolecne(t.c, tvor(t));
  } catch (e) {
    if (!(e instanceof ChybaS)) throw e;
    chyba = e.message;
  }
  return (
    <>
      <div class="mmb-volba">
        <label for="mmb-par">Vlastnosti bodu X</label>
        <select id="mmb-par" class="input" value={par} onChange={(e) => setPar((e.target as HTMLSelectElement).value as Par)}>
          {PARY.map(([k, x]) => (
            <option key={k} value={k}>
              {x}
            </option>
          ))}
        </select>
      </div>
      <div class="mkn-posuvniky">
        {(['c', ...posuvniky] as (keyof Hodnoty)[]).map((k) => (
          <div key={k}>
            <label for={`mmb-${k}`}>
              {POPISKY[k][0]} = <strong>{t[k]} cm</strong>
            </label>
            <input id={`mmb-${k}`} type="range" min={POPISKY[k][1]} max={POPISKY[k][2]} step={0.5} value={h[k]} onInput={(e) => setH({ ...h, [k]: Number((e.target as HTMLInputElement).value) })} />
          </div>
        ))}
      </div>
      {chyba && <p class="mkn-verdikt mkn-pozor">{chyba}</p>}
      {v && (
        <>
          <KrokovaniKonstrukce key={par} v={v} hotova />
          <p class={`mkn-verdikt ${v.pocet ? 'mkn-ok' : 'mkn-pozor'}`} aria-live="polite">
            Obě vlastnosti má: {textBodu(v.pocet)}
          </p>
          <p class="mkn-komentar">
            <TextSMat text={v.diskuse} />
          </p>
        </>
      )}
    </>
  );
}

interface Props {
  rezim?: 'lov' | 'dve';
  druh?: DruhM;
  par?: Par;
  /** jen jedna vlastnost, bez výběru */
  jen?: boolean;
}

export default function ModelMnoziny({ rezim = 'lov', druh = 'kruznice', par = 'ab', jen }: Props) {
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'dve' ? 'Dvě vlastnosti najednou' : druh === 'thalet' && jen ? 'Odkud je úsečka vidět pod pravým úhlem' : 'Lov bodů'}</h3>
        </div>
      </div>
      {rezim === 'dve' ? <DveVlastnosti vychozi={par} /> : <LovBodu vychozi={druh} jen={jen} />}
      <style>{`
        .mmb-volba { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-bottom: 8px; }
        .mmb-volba label { font-weight: 600; color: var(--ink-2); }
        .mmb-volba select { flex: 1 1 220px; min-width: 0; max-width: 100%; }
        .mmb-ukol { margin: 4px 0 8px; font-weight: 600; }
        .mmb-plocha { display: block; width: 100%; max-width: 460px; height: auto; margin: 0 auto; background: var(--bg); border: 1px solid var(--line); border-radius: 10px; cursor: crosshair; }
        .mmb-spojnice { stroke: var(--accent); stroke-width: 1.6; stroke-dasharray: 5 4; }
        .mmb-stopa { fill: var(--frac-b); }
        .mmb-x { cursor: grab; touch-action: none; outline: none; }
        .mmb-x:active { cursor: grabbing; }
        .mmb-dosah { fill: var(--accent); fill-opacity: .12; stroke: none; }
        .mmb-x:focus-visible .mmb-dosah { stroke: var(--accent); stroke-width: 2.5; }
        .mmb-puntik { fill: var(--accent); }
        .mmb-x-ok .mmb-puntik { fill: var(--ok); }
        .mmb-x-ok .mmb-dosah { fill: var(--ok); }
        .mmb-mereni { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 20px; margin: 10px 0 0; font-weight: 700; font-variant-numeric: tabular-nums; }
        .mmb-tlacitka { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 10px; }
        .mkn-posuvniky { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px 16px; margin: 4px 0 8px; }
        .mkn-posuvniky label { display: block; font-size: .92rem; color: var(--ink-2); }
        .mkn-posuvniky input { width: 100%; accent-color: var(--accent); }
        .mkn-verdikt { margin: 8px 0 0; text-align: center; font-weight: 700; }
        .mkn-ok { color: var(--ok); }
        .mkn-pozor { color: var(--accent); }
        .mkn-komentar { margin: 6px 0 0; color: var(--ink-2); }
      `}</style>
    </div>
  );
}
