import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { Hranol, SitHranolu } from './ObrazekTeleso';
import { podstavaCisla, type DruhPodstavy } from '../lib/hranoly';
import { delR, kratR, plusR, r, texR, textR } from '../lib/mocniny-deseti';
import type { Bod } from '../lib/obsahy';

/**
 * Interaktivní model k tématu 2.22 (RVP ZV9-005 a ZV9-008): hranol skládaný z plátků silných
 * 1 cm (objem = obsah podstavy · výška), kvádr rozříznutý úhlopříčnou rovinou na dva shodné trojboké
 * hranoly (objem trojbokého hranolu je polovina kvádru) a hranol se svou sítí: dvě podstavy a plášť
 * jako jeden obdélník obvod × výška. Čísla počítá knihovna hranoly.ts.
 */

type Rezim = 'platky' | 'polovina' | 'sit';

const REZIMY: [Rezim, string, string][] = [
  ['platky', 'Objem', 'Objem: hranol z plátků'],
  ['polovina', 'Půl kvádru', 'Trojboký hranol je polovina kvádru'],
  ['sit', 'Síť a povrch', 'Povrch: hranol a jeho síť'],
];

interface Predloha {
  id: string;
  nazev: string;
  druh: DruhPodstavy;
  x: Record<string, number>;
  popisky: Record<string, string>;
}

const PREDLOHY: Predloha[] = [
  { id: 'pravouhly', nazev: 'pravoúhlý trojúhelník', druh: 'pravouhly', x: { a: 4, b: 3, c: 5 }, popisky: { a: 'a = 4', b: 'b = 3', c: 'c = 5' } },
  { id: 'rovnoramenny', nazev: 'rovnoramenný trojúhelník', druh: 'trojuhelnik', x: { a: 6, va: 4, b: 5, c: 5 }, popisky: { a: 'a = 6', va: 'v_a = 4', b: 'b = 5', c: 'c = 5' } },
  { id: 'kosoctverec', nazev: 'kosočtverec', druh: 'kosoctverec', x: { a: 5, va: 4 }, popisky: { a: 'a = 5', va: 'v_a = 4' } },
  { id: 'lichobeznik', nazev: 'lichoběžník', druh: 'lichobeznik', x: { a: 6, c: 3, vl: 4, b: 5, d: 4 }, popisky: { a: 'a = 6', c: 'c = 3', vl: 'v_l = 4', b: 'b = 5', d: 'd = 4' } },
];

const VZOREC_SP: Record<string, (x: Record<string, number>) => string> = {
  pravouhly: (x) => `S_p = \\frac{a \\cdot b}{2} = \\frac{${x.a} \\cdot ${x.b}}{2}`,
  trojuhelnik: (x) => `S_p = \\frac{a \\cdot v_a}{2} = \\frac{${x.a} \\cdot ${x.va}}{2}`,
  kosoctverec: (x) => `S_p = a \\cdot v_a = ${x.a} \\cdot ${x.va}`,
  lichobeznik: (x) => `S_p = \\frac{(a + c) \\cdot v_l}{2} = \\frac{(${x.a} + ${x.c}) \\cdot ${x.vl}}{2}`,
};

const tvar = (n: number, t: [string, string, string]) => (n === 1 ? t[0] : n >= 2 && n <= 4 ? t[1] : t[2]);

function VolbaPodstavy({ id, setId }: { id: string; setId: (x: string) => void }) {
  return (
    <label class="mt-volba">
      Podstava{' '}
      <select class="input mh-select" value={id} onChange={(e) => setId((e.target as HTMLSelectElement).value)}>
        {PREDLOHY.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nazev}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function ModelHranoly({ vychozi }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi ?? 'platky');
  const nadpis = REZIMY.find((x) => x[0] === rezim)![2];
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{nadpis}</h3>
        </div>
        <div class="seg mh-hlseg" role="group" aria-label="Model">
          {REZIMY.map(([id, kratce]) => (
            <button key={id} type="button" aria-pressed={rezim === id} onClick={() => setRezim(id)}>
              {kratce}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'platky' && <Platky />}
      {rezim === 'polovina' && <Polovina />}
      {rezim === 'sit' && <Sit />}
      <style>{`
        .mh-hlseg { max-width: 100%; flex-wrap: wrap; }
        @media (max-width: 520px) { .mh-hlseg { grid-auto-flow: row; grid-template-columns: 1fr 1fr; } }
        .mh-select { width: auto; max-width: 100%; }
        .mt-volby { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; justify-content: center; margin-bottom: 10px; }
        .mt-volba { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); max-width: 100%; }
        .mt-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 420px; margin: 0 auto 10px; }
        .mt-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mt-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mt-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2em; text-align: right; }
        .mt-obrazky { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: flex-end; }
        .mt-obrazky > * { flex: 1 1 240px; max-width: 330px; min-width: 0; }
        .mt-obrazky svg { display: block; width: 100%; height: auto; margin: 0 auto; }
        .mt-obrazky text { font-family: var(--font); font-size: 14px; fill: var(--ink-2); }
        .mt-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mt-rovnice > * { display: block; margin: 4px 0; white-space: nowrap; }
        .mt-komentar { margin: 8px 0 0; color: var(--ink-2); }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Objem: plátky silné 1 cm

function Platky() {
  const [id, setId] = useState('pravouhly');
  const [v, setV] = useState(4);
  const [k, setK] = useState(1);
  const p = PREDLOHY.find((x) => x.id === id)!;
  const c = podstavaCisla(p.druh, p.x);
  const kk = Math.min(k, v);
  const Vk = kratR(c.Sp, r(kk));
  const V = kratR(c.Sp, r(v));
  return (
    <>
      <div class="mt-volby">
        <VolbaPodstavy id={id} setId={setId} />
        <label class="mt-volba">
          Výška v <Stepper hodnota={v} min={1} max={6} onZmena={(x) => { setV(x); setK((y) => Math.min(y, x)); }} popis="Výška hranolu v" />
        </label>
      </div>
      <div class="mt-posuvnik">
        <label for="mh-platky">Plátky</label>
        <input id="mh-platky" type="range" min={0} max={v} value={kk} onInput={(e) => setK(Number((e.target as HTMLInputElement).value))} />
        <span class="mt-hodnota">{kk}</span>
      </div>
      <div class="mt-obrazky obrazek-teleso">
        <div>
          <Hranol o={{ podstava: c.tvar.body, v, stoji: true, vypln: kk ? { podstava: c.tvar.body, v: kk } : undefined, vrstvy: true, vyska: `v = ${v}` }} maxW={320} maxH={200} />
        </div>
      </div>
      <div class="mt-rovnice">
        <Tex t={`${VZOREC_SP[p.druh](p.x)} = ${texR(c.Sp)}\\ \\text{cm}^2`} />
        <Tex t={kk === v ? `V = S_p \\cdot v = ${texR(c.Sp)} \\cdot ${v} = ${texR(V)}\\ \\text{cm}^3` : `${kk} \\cdot ${texR(c.Sp)} = ${texR(Vk)}\\ \\text{cm}^3`} />
      </div>
      <p class="mt-komentar">
        {kk === 0
          ? `Hranol s podstavou ${p.nazev} je zatím prázdný. Posouvej jezdec Plátky a skládej ho z plátků silných 1 cm.`
          : kk < v
            ? `Jeden plátek je silný 1 cm a jeho podstava má obsah ${textR(c.Sp)} cm², má tedy objem ${textR(c.Sp)} cm³. Zatím ${kk === 1 ? 'je položený 1 plátek' : `${tvar(kk, ['', 'jsou položené', 'je položeno'])} ${kk} ${tvar(kk, ['plátek', 'plátky', 'plátků'])}`}.`
            : `Hotovo: ${v} ${tvar(v, ['plátek', 'plátky', 'plátků'])} po ${textR(c.Sp)} cm³. Objem hranolu je obsah podstavy krát výška, stejně jako u kvádru.`}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Polovina kvádru

function Polovina() {
  const [a, setA] = useState(4);
  const [b, setB] = useState(3);
  const [c, setC] = useState(3);
  const [druha, setDruha] = useState(false);
  const obd: Bod[] = [[0, 0], [a, 0], [a, b], [0, b]];
  const troj: Bod[] = druha ? [[a, 0], [a, b], [0, b]] : [[0, 0], [a, 0], [0, b]];
  const Vk = r(a * b * c);
  const Sp = delR(r(a * b), r(2));
  return (
    <>
      <div class="mt-volby">
        <label class="mt-volba">
          a <Stepper hodnota={a} min={1} max={7} onZmena={setA} popis="Délka a" />
        </label>
        <label class="mt-volba">
          b <Stepper hodnota={b} min={1} max={5} onZmena={setB} popis="Šířka b" />
        </label>
        <label class="mt-volba">
          v <Stepper hodnota={c} min={1} max={5} onZmena={setC} popis="Výška v" />
        </label>
        <label class="mt-volba">
          <input type="checkbox" checked={druha} onChange={(e) => setDruha((e.target as HTMLInputElement).checked)} /> druhá polovina
        </label>
      </div>
      <div class="mt-obrazky obrazek-teleso">
        <div>
          <Hranol o={{ podstava: obd, v: c, stoji: true, vypln: { podstava: troj, v: c }, strany: [`a = ${a}`, `b = ${b}`, '', ''], vyska: `v = ${c}` }} maxW={320} maxH={210} />
        </div>
      </div>
      <div class="mt-rovnice">
        <Tex t={`V_{\\text{kvádru}} = a \\cdot b \\cdot v = ${a} \\cdot ${b} \\cdot ${c} = ${a * b * c}`} />
        <Tex t={`V = \\frac{${a * b * c}}{2} = ${texR(delR(Vk, r(2)))}`} />
        <Tex t={`V = S_p \\cdot v = \\frac{${a} \\cdot ${b}}{2} \\cdot ${c} = ${texR(Sp)} \\cdot ${c} = ${texR(kratR(Sp, r(c)))}`} />
      </div>
      <p class="mt-komentar">
        Rovina, která prochází úhlopříčkou dna a svisle nahoru, rozřízne kvádr na dva shodné trojboké hranoly. Každý má poloviční objem. Jeho podstava je pravoúhlý trojúhelník s odvěsnami {a} a {b}, tedy polovina obdélníku dna. Objem trojbokého hranolu je proto zase obsah podstavy krát výška. Zaškrtni „druhá polovina“: má stejný objem.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Síť a povrch

function Sit() {
  const [id, setId] = useState('pravouhly');
  const [v, setV] = useState(6);
  const p = PREDLOHY.find((x) => x.id === id)!;
  const c = podstavaCisla(p.druh, p.x);
  const t = c.tvar;
  const strany = t.strany.map(() => '');
  const jmena = { pravouhly: ['a', 'c', 'b'], trojuhelnik: ['a', 'b', 'c'], kosoctverec: ['a', 'a', 'a', 'a'], lichobeznik: ['a', 'b', 'c', 'd'] }[p.druh as 'pravouhly'];
  jmena.forEach((j, i) => (strany[i] = jmena.indexOf(j) === i ? p.popisky[j] ?? '' : ''));
  const Spl = kratR(c.o, r(v));
  const S = plusR(kratR(r(2), c.Sp), Spl);
  const obvodTex = p.druh === 'kosoctverec' ? `4 \\cdot ${p.x.a}` : jmena.map((j) => p.x[j]).join(' + ');
  return (
    <>
      <div class="mt-volby">
        <VolbaPodstavy id={id} setId={setId} />
        <label class="mt-volba">
          Výška v <Stepper hodnota={v} min={1} max={10} onZmena={setV} popis="Výška hranolu v" />
        </label>
      </div>
      <div class="mt-obrazky obrazek-teleso">
        <div>
          <Hranol o={{ podstava: t.body, v, strany, vyska: `v = ${v}` }} maxW={310} maxH={180} />
        </div>
        <div>
          <SitHranolu o={{ podstava: t.body, v, strany, vyska: `v = ${v}` }} maxW={310} maxH={260} />
        </div>
      </div>
      <div class="mt-rovnice">
        <Tex t={`${VZOREC_SP[p.druh](p.x)} = ${texR(c.Sp)}`} />
        <Tex t={`o = ${obvodTex} = ${texR(c.o)}`} />
        <Tex t={`S_{pl} = o \\cdot v = ${texR(c.o)} \\cdot ${v} = ${texR(Spl)}`} />
        <Tex t={`S = 2 \\cdot S_p + S_{pl} = 2 \\cdot ${texR(c.Sp)} + ${texR(Spl)} = ${texR(S)}`} />
      </div>
      <p class="mt-komentar">
        Plášť tvoří obdélníky, u každé strany podstavy jeden, a všechny jsou vysoké {v}. Vedle sebe tvoří jeden dlouhý obdélník: jeho délka je obvod podstavy {textR(c.o)} a výška je výška hranolu. Stejnou barvu má stěna v hranolu i v síti. Změň výšku: podstavy zůstanou stejné, roste jen plášť.
      </p>
    </>
  );
}
