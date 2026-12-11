import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { VzorJeden } from './VzorObrazek';
import { hq, pocetVzoru, prectiVyraz, retezV, texV, tvarCo, VZORY, type DruhVzoru } from '../lib/vyrazy';
import { zl } from '../lib/zlomky';

type Rezim = 'vzory' | 'dosazeni';

const NAZVY: Record<Rezim, string> = {
  vzory: 'Rostoucí vzor: jeden výraz pro všechny obrázky',
  dosazeni: 'Dosazování: hodnota výrazu se mění s proměnnou',
};

const DRUHY: [DruhVzoru, string][] = [
  ['ctverce', 'Čtverce ze sirek'],
  ['trojuhelniky', 'Trojúhelníky'],
  ['stoly', 'Stoly a židle'],
  ['T', 'Písmeno T'],
];

const VYRAZY = ['3x + 2', '2(x + 1)', '-2x + 5', 'x^2 - 1', '-x^2', '(2x)^2'];

/**
 * Interaktivní model k tématu 2.49. Rostoucí vzory (Pokorný 2017: sirky a obrázky, které rostou
 * podle pravidla; Perry a Cyrus: různé zápisy téhož vzoru): posuvníkem se mění číslo obrázku n,
 * obrázek, tabulka počtů a dosazení do výrazu. Dosazování: výraz a posuvník s hodnotou x, i záporné
 * (Schánělec 2016: dosazení záporného čísla je nejčastější zdroj chyb).
 */
export default function ModelVyrazy({ vychozi = 'vzory' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'vzory'} onClick={() => setRezim('vzory')}>
            Vzory
          </button>
          <button type="button" aria-pressed={rezim === 'dosazeni'} onClick={() => setRezim('dosazeni')}>
            Dosazování
          </button>
        </div>
      </div>
      {rezim === 'vzory' ? <ModelVzory /> : <ModelDosazeni />}
      <style>{`
        .mv-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 10px; }
        .mv-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .mv-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mv-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 440px; margin: 0 auto 8px; }
        .mv-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mv-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mv-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2.5em; text-align: right; }
        .mv-vypocet { text-align: center; font-size: 1.05rem; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mv-tabulka { overflow-x: auto; margin: 8px 0; text-align: center; }
        .mv-komentar { margin: 8px 0 0; color: var(--ink-2); }
      `}</style>
    </div>
  );
}

function ModelVzory() {
  const [druh, setDruh] = useState<DruhVzoru>('ctverce');
  const [n, setN] = useState(3);
  const V = VZORY[druh];
  const u = prectiVyraz(V.vyraz);
  const pocet = pocetVzoru(druh, n);
  const ns = Array.from({ length: Math.min(n, 6) }, (_, i) => i + 1);
  const tabulka = `\\begin{array}{c|${'c'.repeat(ns.length)}} n & ${ns.join(' & ')} \\\\ \\hline \\text{${V.co[2]}} & ${ns.map((k) => pocetVzoru(druh, k)).join(' & ')} \\end{array}`;
  return (
    <>
      <div class="mv-volby" role="group" aria-label="Vzor">
        {DRUHY.map(([d, t]) => (
          <button key={d} type="button" class="chip mv-chip" aria-pressed={druh === d} onClick={() => setDruh(d)}>
            {t}
          </button>
        ))}
      </div>
      <div class="mv-posuvnik">
        <label for="mv-n">Obrázek n</label>
        <input id="mv-n" type="range" min={1} max={10} value={n} onInput={(e) => setN(Number((e.target as HTMLInputElement).value))} />
        <span class="mv-hodnota">{n}</span>
      </div>
      <VzorJeden druh={druh} n={n} zvyrazni />
      <p class="mv-komentar" aria-live="polite">
        {n}. obrázek: {pocet} {tvarCo(druh, pocet)}.{n > 1 && ' Oranžově je to, co přibylo oproti předchozímu obrázku.'}
      </p>
      <div class="mv-tabulka">
        <Tex t={tabulka} />
      </div>
      <p class="mv-komentar">
        <TextSMat text={V.videni[0].popis} />
      </p>
      <div class="mv-vypocet">
        <Tex t={`\\text{počet ${V.co[2]}} = ${texV(u)}`} />
      </div>
      <div class="mv-vypocet">
        <Tex t={retezV(u, { n: hq(zl(n)) }).tex} />
      </div>
      <details class="mv-komentar">
        <summary>Kolik {V.co[2]} bude mít 100. obrázek? Nejdřív odhadni, pak rozbal.</summary>
        <Tex t={retezV(u, { n: hq(zl(100)) }).tex} />
      </details>
    </>
  );
}

function ModelDosazeni() {
  const [vyraz, setVyraz] = useState(VYRAZY[0]);
  const [x, setX] = useState(2);
  const u = prectiVyraz(vyraz);
  const r = retezV(u, { x: hq(zl(x)) });
  return (
    <>
      <div class="mv-volby" role="group" aria-label="Výraz">
        {VYRAZY.map((v) => (
          <button key={v} type="button" class="chip mv-chip" aria-pressed={vyraz === v} onClick={() => setVyraz(v)}>
            <Tex t={texV(prectiVyraz(v))} />
          </button>
        ))}
      </div>
      <div class="mv-posuvnik">
        <label for="mv-x">x</label>
        <input id="mv-x" type="range" min={-5} max={5} value={x} onInput={(e) => setX(Number((e.target as HTMLInputElement).value))} />
        <span class="mv-hodnota">{x < 0 ? `−${-x}` : x}</span>
      </div>
      <div class="mv-vypocet" aria-live="polite">
        <Tex t={r.tex} blok />
      </div>
      <p class="mv-komentar">
        {x < 0
          ? 'Záporné číslo dosazuj do závorky. Sleduj, co udělá minus před proměnnou a co druhá mocnina.'
          : 'Posuň x i do záporných čísel. Pro která x vyjde výsledek záporný?'}
        {vyraz === '-x^2' && ' Mocnina má přednost před minus: −x² je vždy nejvýš 0.'}
        {vyraz === '(2x)^2' && ' Tady se umocňuje celá závorka 2x, a tak je výsledek čtyřikrát větší než x².'}
      </p>
    </>
  );
}
