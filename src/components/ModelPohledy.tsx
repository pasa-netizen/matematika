import { useEffect, useRef, useState } from 'preact/hooks';
import { NacrtSvg, PohledySvg, SkladaniSvg, StavbaSvg, TelesoSvg } from './ObrazekPohledy';
import TextSMat from './TextSMat';
import {
  kresbaRezu, nacrt, nazevRezu, nazevTelesa, pocetKrychli, sit, sitZBunek, trojiceStavby, vyskaT, vyskyBokorysu, vyskyNarysu, zVysek,
  type Bod, type P3, type Plan, type Rovina, type TelesoNacrt, type TelesoZ,
} from '../lib/pohledy';
import { polyomina, slozSit } from '../lib/telesa';

/**
 * Interaktivní modely k tématu 2.36 (RVP ZV9-008): skládání sítě v prostoru, stavba z krychliček
 * a její tři pohledy, náčrt ve volném rovnoběžném promítání po krocích a řez tělesa rovinou.
 */

const velke = (s: string) => s[0].toUpperCase() + s.slice(1);

function Obal({ nadpis, children }: { nadpis: string; children: preact.ComponentChildren }) {
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
      </div>
      {children}
      <style>{`
        .mph-obr { display: flex; flex-wrap: wrap; gap: 10px 28px; justify-content: center; align-items: center; margin: 10px 0; }
        .mph-obr > svg { display: block; flex: 1 1 200px; min-width: 0; height: auto; }
        .mph-obr text { font-family: var(--font); font-size: 14px; fill: var(--ink-2); }
        .mph-obr .ot-cislo { fill: var(--ink); font-weight: 700; }
        .mph-volba { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; margin-bottom: 8px; }
        .mph-volba label { font-weight: 600; color: var(--ink-2); }
        .mph-volba .input { flex: 1 1 180px; min-width: 0; max-width: 280px; }
        .mph-posuvniky { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px 16px; }
        .mph-posuvniky label { display: block; font-size: .92rem; color: var(--ink-2); }
        .mph-posuvniky input { width: 100%; accent-color: var(--accent); }
        .mph-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 8px 0; }
        .mph-veta { margin: 8px 0 0; text-align: center; font-weight: 700; color: var(--accent); }
        .mph-komentar { margin: 6px 0 0; color: var(--ink-2); }
        .mph-plan { display: grid; justify-items: center; gap: 4px; color: var(--ink-2); font-size: .9rem; }
        .mph-plan > div { display: grid; grid-template-columns: repeat(3, 48px); gap: 4px; }
        .mph-plan button { height: 48px; border: 1px solid var(--line-strong); border-radius: 8px; background: var(--bg-sunk); color: var(--ink); font: inherit; font-size: 1.15rem; font-weight: 700; cursor: pointer; }
        .mph-plan button.mph-plne { background: var(--frac-c-soft); }
        .mph-ukol { margin-top: 12px; padding-top: 12px; border-top: 1px solid var(--line); text-align: center; }
      `}</style>
    </div>
  );
}

function Posuvnik({ id, popis, hodnota, min, max, krok = 1, onZmena }: { id: string; popis: string; hodnota: number; min: number; max: number; krok?: number; onZmena: (v: number) => void }) {
  return (
    <div>
      <label for={id}>{popis}</label>
      <input id={id} type="range" min={min} max={max} step={krok} value={hodnota} onInput={(e) => onZmena(Number((e.target as HTMLInputElement).value))} />
    </div>
  );
}

// ---------------------------------------------------------------------------

const SITE = polyomina(6).filter((b) => slozSit(b).jeSit) as Bod[][];
const TELESA_SITI: TelesoZ[] = [
  { druh: 'kvadr', a: 4, b: 2.5, c: 1.7 },
  { druh: 'hranol', n: 3, r: 1.6, v: 3.4 },
  { druh: 'hranol', n: 6, r: 1.4, v: 2.6 },
  { druh: 'jehlan', n: 4, r: 1.8, v: 2.6 },
  { druh: 'jehlan', n: 6, r: 1.6, v: 2.6 },
  { druh: 'valec', r: 1, v: 2.6 },
  { druh: 'kuzel', r: 1.1, v: 3 },
];
const CO_JE_SIT = ['Šest obdélníků, protější jsou stejné.', 'Dva trojúhelníky a tři obdélníky.', 'Dva šestiúhelníky a šest obdélníků.', 'Jeden čtverec a čtyři trojúhelníky.', 'Jeden šestiúhelník a šest trojúhelníků.', 'Dva kruhy a jeden obdélník. Dlouhá strana obdélníku se obtočí kolem kruhu.', 'Jeden kruh a jedna kruhová výseč.'];

function ModelSit() {
  const [i, setI] = useState(-1);
  const [k, setK] = useState(4);
  const [t, setT] = useState(35);
  const [yaw, setYaw] = useState(25);
  const casovac = useRef(0);
  useEffect(() => () => cancelAnimationFrame(casovac.current), []);
  const s = i < 0 ? sitZBunek(SITE[k]) : sit(TELESA_SITI[i]);
  function prejdi(cil: number) {
    cancelAnimationFrame(casovac.current);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return setT(cil);
    const [od, zac] = [t, performance.now()];
    const jdi = (ted: number) => {
      const u = Math.min(1, (ted - zac) / 1100);
      setT(Math.round(od + (cil - od) * u));
      if (u < 1) casovac.current = requestAnimationFrame(jdi);
    };
    casovac.current = requestAnimationFrame(jdi);
  }
  return (
    <Obal nadpis="Slož síť do tělesa">
      <div class="mph-volba">
        <label for="mph-teleso">Těleso</label>
        <select id="mph-teleso" class="input" value={i} onChange={(e) => setI(Number((e.target as HTMLSelectElement).value))}>
          <option value={-1}>krychle</option>
          {TELESA_SITI.map((z, j) => (
            <option key={j} value={j}>
              {nazevTelesa(z)}
            </option>
          ))}
        </select>
        {i < 0 && (
          <button type="button" class="btn btn-ghost" onClick={() => setK((k + 1) % SITE.length)}>
            Jiná síť ({k + 1} z {SITE.length})
          </button>
        )}
      </div>
      <div class="mph-obr">
        <SkladaniSvg s={s} t={t / 100} yaw={yaw} />
      </div>
      <div class="mph-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={() => prejdi(0)} disabled={t === 0}>
          Rozložit
        </button>
        <button type="button" class="btn btn-primary" onClick={() => prejdi(100)} disabled={t === 100}>
          Složit
        </button>
      </div>
      <div class="mph-posuvniky">
        <Posuvnik id="mph-t" popis={`složení: ${t} %`} hodnota={t} min={0} max={100} onZmena={(v) => { cancelAnimationFrame(casovac.current); setT(v); }} />
        <Posuvnik id="mph-yaw" popis="otočení" hodnota={yaw} min={-180} max={180} krok={5} onZmena={setYaw} />
      </div>
      <p class="mph-komentar">{i < 0 ? 'Šest stejných čtverců. Zkus uhodnout, které dva skončí proti sobě.' : CO_JE_SIT[i]}</p>
    </Obal>
  );
}

// ---------------------------------------------------------------------------

function ModelStavba() {
  const [p, setP] = useState<Plan>([[3, 1, 0], [2, 1, 0], [0, 0, 1]]);
  const [ukol, setUkol] = useState<{ n: number[]; b: number[] } | null>(null);
  const zmen = (i: number, x: number) => setP(p.map((r, a) => r.map((v, b) => (a === i && b === x ? (v + 1) % 4 : v))));
  function novy() {
    const q = Array.from({ length: 3 }, () => Array.from({ length: 3 }, () => Math.floor(Math.random() * 4)));
    // každý pohled má aspoň jednu krychličku v každém sloupci, aby bylo jasné, kde stavba leží
    if (vyskyNarysu(q).includes(0) || vyskyBokorysu(q).includes(0)) return novy();
    setUkol({ n: vyskyNarysu(q), b: vyskyBokorysu(q) });
    setP([[0, 0, 0], [0, 0, 0], [0, 0, 0]]);
  }
  const prazdna = pocetKrychli(p) === 0;
  const [okN, okB] = ukol ? [vyskyNarysu(p).join() === ukol.n.join(), vyskyBokorysu(p).join() === ukol.b.join()] : [false, false];
  return (
    <Obal nadpis="Postav stavbu a prohlédni si ji ze tří stran">
      <p class="mph-komentar">Klikni na políčko plánu a přidej krychličku. Po třech následuje zase nula.</p>
      <div class="mph-obr">
        <div class="mph-plan">
          <span>vzadu</span>
          <div role="group" aria-label="Plán stavby">
            {p.map((r, i) =>
              r.map((v, x) => (
                <button key={`${i}${x}`} type="button" class={v ? 'mph-plne' : ''} onClick={() => zmen(i, x)} aria-label={`Řada ${3 - i} odpředu, sloupec ${x + 1} zleva: ${v}`}>
                  {v}
                </button>
              )),
            )}
          </div>
          <span>vpředu</span>
        </div>
        <StavbaSvg plan={p} />
      </div>
      {!prazdna && <PohledySvg o={trojiceStavby(p)} sirka={96} />}
      <p class="mph-komentar" aria-live="polite">
        Počet krychliček: <strong>{pocetKrychli(p)}</strong>
      </p>
      <div class="mph-ukol">
        {ukol && (
          <>
            <p>
              <strong>Úkol:</strong> postav stavbu, která má tento nárys a bokorys (zprava).
            </p>
            <PohledySvg o={{ kresby: [zVysek(ukol.n), zVysek(ukol.b)], popisky: [`nárys ${okN ? '✓' : ''}`, `bokorys ${okB ? '✓' : ''}`] }} sirka={96} />
            <p class="mph-veta" aria-live="polite">
              {okN && okB ? 'Výborně, oba pohledy sedí! Zkus totéž s co nejmenším počtem krychliček.' : prazdna ? 'Klikej do plánu nahoře.' : 'Ještě to nesedí.'}
            </p>
          </>
        )}
        <button type="button" class="btn btn-ghost" onClick={novy}>
          {ukol ? 'Jiný úkol' : 'Zadej mi úkol'}
        </button>
      </div>
    </Obal>
  );
}

// ---------------------------------------------------------------------------

const TELESA_NACRTU: TelesoNacrt[] = [
  { druh: 'krychle', a: 4 },
  { druh: 'kvadr', a: 5, b: 3, c: 2.5 },
  { druh: 'hranol', n: 3, r: 2.2, v: 4, osa: 'y' },
  { druh: 'jehlan', n: 4, r: 2.83, v: 4 },
  { druh: 'valec', r: 1.6, v: 3.6 },
  { druh: 'kuzel', r: 1.8, v: 4 },
];

function ModelNacrt() {
  const [i, setI] = useState(0);
  const [k, setK] = useState(0);
  const kroky = nacrt(TELESA_NACRTU[i]);
  return (
    <Obal nadpis="Nakresli těleso krok za krokem">
      <div class="mph-volba">
        <label for="mph-nacrt">Těleso</label>
        <select id="mph-nacrt" class="input" value={i} onChange={(e) => { setI(Number((e.target as HTMLSelectElement).value)); setK(0); }}>
          {TELESA_NACRTU.map((z, j) => (
            <option key={j} value={j}>
              {nazevTelesa(z)}
              {z.druh === 'hranol' ? ' (leží)' : ''}
            </option>
          ))}
        </select>
      </div>
      <div class="mph-obr">
        <NacrtSvg z={TELESA_NACRTU[i]} krok={k} />
      </div>
      <p class="mph-komentar" aria-live="polite">
        <strong>
          Krok {k + 1} z {kroky.length}:{' '}
        </strong>
        <TextSMat text={kroky[k].popis} />
      </p>
      <div class="mph-tlacitka">
        <button type="button" class="btn btn-ghost" disabled={k === 0} onClick={() => setK(k - 1)}>
          ← Zpět
        </button>
        <button type="button" class="btn btn-primary" disabled={k === kroky.length - 1} onClick={() => setK(k + 1)}>
          Další krok →
        </button>
      </div>
    </Obal>
  );
}

// ---------------------------------------------------------------------------

interface Poloha {
  sklon: number;
  azimut: number;
  posun: number;
}
const ROH = (Math.acos(1 / Math.sqrt(3)) * 180) / Math.PI;
const VODOROVNE: [string, Poloha] = ['rovnoběžně s podstavou', { sklon: 0, azimut: 0, posun: 0 }];
const REZY: { z: TelesoZ; p: [string, Poloha][] }[] = [
  { z: { druh: 'krychle', a: 4 }, p: [VODOROVNE, ['šikmo', { sklon: 40, azimut: 0, posun: 0 }], ['u vrcholu', { sklon: ROH, azimut: 315, posun: 2 }], ['středem', { sklon: ROH, azimut: 315, posun: 0 }], ['přes pět stěn', { sklon: 40, azimut: 315, posun: 0.9 }]] },
  { z: { druh: 'hranol', n: 3, r: 2.4, v: 5 }, p: [VODOROVNE, ['svisle', { sklon: 90, azimut: 90, posun: 0 }], ['šikmo', { sklon: 30, azimut: 0, posun: 0 }]] },
  { z: { druh: 'hranol', n: 6, r: 2.2, v: 5 }, p: [VODOROVNE, ['svisle', { sklon: 90, azimut: 90, posun: 0 }], ['šikmo', { sklon: 30, azimut: 0, posun: 0 }]] },
  { z: { druh: 'jehlan', n: 4, r: 2.83, v: 5 }, p: [VODOROVNE, ['svisle vrcholem', { sklon: 90, azimut: 90, posun: 0 }], ['svisle mimo vrchol', { sklon: 90, azimut: 270, posun: 0.9 }], ['šikmo', { sklon: 25, azimut: 0, posun: -0.4 }]] },
  { z: { druh: 'valec', r: 2, v: 5 }, p: [VODOROVNE, ['osou', { sklon: 90, azimut: 90, posun: 0 }], ['svisle mimo osu', { sklon: 90, azimut: 270, posun: 1 }], ['šikmo', { sklon: 35, azimut: 0, posun: 0 }]] },
  { z: { druh: 'kuzel', r: 2, v: 5 }, p: [VODOROVNE, ['osou', { sklon: 90, azimut: 90, posun: 0 }], ['šikmo', { sklon: 30, azimut: 0, posun: -0.4 }]] },
];
function rovina(z: TelesoZ, { sklon, azimut, posun }: Poloha): Rovina {
  const [t, a] = [(sklon * Math.PI) / 180, (azimut * Math.PI) / 180];
  const n = [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)].map((x) => (Math.abs(x) < 1e-12 ? 0 : x)) as P3;
  const s = z.druh === 'krychle' ? z.a / 2 : 0;
  return { n, c: n[0] * s + n[1] * s + (n[2] * vyskaT(z)) / 2 + posun };
}

function ModelRez() {
  const [i, setI] = useState(0);
  const [p, setP] = useState<Poloha>(REZY[0].p[1][1]);
  const { z, p: volby } = REZY[i];
  const R = rovina(z, p);
  const nazev = nazevRezu(z, R);
  const K = kresbaRezu(z, R);
  const stejna = (q: Poloha) => q.sklon === p.sklon && q.azimut === p.azimut && q.posun === p.posun;
  return (
    <Obal nadpis="Rozřízni těleso rovinou">
      <div class="mph-volba">
        <label for="mph-rez">Těleso</label>
        <select id="mph-rez" class="input" value={i} onChange={(e) => { const j = Number((e.target as HTMLSelectElement).value); setI(j); setP(REZY[j].p[0][1]); }}>
          {REZY.map((x, j) => (
            <option key={j} value={j}>
              {nazevTelesa(x.z)}
            </option>
          ))}
        </select>
      </div>
      <div class="mph-tlacitka" role="group" aria-label="Jak řez vést">
        {volby.map(([t, q]) => (
          <button key={t} type="button" class={`btn ${stejna(q) ? 'btn-primary' : 'btn-ghost'}`} aria-pressed={stejna(q)} onClick={() => setP(q)}>
            {t}
          </button>
        ))}
      </div>
      <div class="mph-obr">
        <TelesoSvg o={{ z, rez: R }} />
        {K && <PohledySvg o={{ kresby: [K], popisky: ['skutečný tvar řezu'] }} sirka={130} />}
      </div>
      <p class="mph-veta" aria-live="polite">
        {nazev ? velke(nazev.presne) : 'Rovina těleso mine.'}
      </p>
      <div class="mph-posuvniky">
        <Posuvnik id="mph-sklon" popis={`sklon roviny: ${Math.round(p.sklon)}°`} hodnota={p.sklon} min={0} max={90} krok={5} onZmena={(sklon) => setP({ ...p, sklon })} />
        <Posuvnik id="mph-azimut" popis={`pootočení: ${p.azimut}°`} hodnota={p.azimut} min={0} max={360} krok={15} onZmena={(azimut) => setP({ ...p, azimut })} />
        <Posuvnik id="mph-posun" popis="posunutí" hodnota={p.posun} min={-3.4} max={3.4} krok={0.1} onZmena={(posun) => setP({ ...p, posun })} />
      </div>
    </Obal>
  );
}

export default function ModelPohledy({ vychozi }: { vychozi: 'sit' | 'stavba' | 'nacrt' | 'rez' }) {
  if (vychozi === 'sit') return <ModelSit />;
  if (vychozi === 'stavba') return <ModelStavba />;
  if (vychozi === 'nacrt') return <ModelNacrt />;
  return <ModelRez />;
}
