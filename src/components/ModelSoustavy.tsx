import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Tex from './Tex';
import Stepper from './Stepper';
import GrafSoustavy from './GrafSoustavy';
import { graficka, prectiSoustavu, texZadaniRadek, type GrafSoustavyZadani } from '../lib/soustavy';
import { hodnotaV } from '../lib/vyrazy';
import { qZ, texCislo } from '../lib/rovnice';
import { zl } from '../lib/zlomky';

/** Soustavy pro pokus: jedno řešení, svislá přímka, rovnoběžky a splývající přímky. */
const SOUSTAVY: [string, string][] = [
  ['x + y = 5', 'x - y = 1'],
  ['2x + y = 1', 'x - y = 2'],
  ['x + 2y = 4', '2x - y = 3'],
  ['x = 3', 'x + y = 1'],
  ['y = 2x + 1', '2x - y = 3'],
  ['x + y = 2', '2x + 2y = 4'],
];

const R = 6;

/**
 * Interaktivní model k tématu 2.55. Žák posouvá bod po mřížce a model dosadí jeho souřadnice do obou
 * rovnic: když rovnice platí, bod leží na její přímce. Řešením soustavy je bod, který leží na obou
 * přímkách (RVP ZV, Na cestě: „… soustavu dvou lineárních rovnic (úvahou, experimentem, ekvivalentními
 * úpravami)“, Splněno: „Řeší graficky soustavu dvou lineárních rovnic.“). U rovnoběžek žádný takový
 * bod není, u splývajících přímek je jím každý bod přímky (Kliner 2015, Veselý 1963).
 */
export default function ModelSoustavy() {
  const [i, setI] = useState(0);
  const [x, setX] = useState(0);
  const [y, setY] = useState(0);
  const [ukaz, setUkaz] = useState(false);
  const S = prectiSoustavu(...SOUSTAVY[i]);
  const r = graficka(S);
  const h = { x: qZ(zl(x)), y: qZ(zl(y)) };
  const radky = S.r.map((Rv) => {
    const L = hodnotaV(Rv.l, h);
    const P = hodnotaV(Rv.p, h);
    return { L, P, ok: L.c * P.j === P.c * L.j };
  });
  const obe = radky.every((q) => q.ok);
  const g: GrafSoustavyZadani = {
    ...r.graf!,
    x: [-R, R],
    y: [-R, R],
    body: undefined,
    prusecik: ukaz && r.druh === 'jedno' ? r.graf!.prusecik : undefined,
    bod: [x, y],
  };
  const vyber = (k: number) => {
    setI(k);
    setX(0);
    setY(0);
    setUkaz(false);
  };
  const t = (n: number) => String(n).replace('-', '−');
  let komentar: ComponentChildren;
  if (obe) {
    komentar =
      r.druh === 'nekonecne' ? (
        <>
          <span class="ms-ok">✓ Bod leží na obou přímkách.</span> Přímky ale splývají: na obou leží každý bod přímky. Soustava má nekonečně mnoho řešení, jedním z nich je <Tex t={`[${x};\\ ${y}]`} />.
        </>
      ) : (
        <>
          <span class="ms-ok">✓ Našel/našla jsi řešení soustavy:</span> bod <Tex t={`[${x};\\ ${y}]`} /> leží na obou přímkách, a tak jeho souřadnice splní obě rovnice.
        </>
      );
  } else if (radky.some((q) => q.ok)) {
    komentar = <>Bod leží jen na přímce {radky[0].ok ? 'p' : 'q'}: splní jen {radky[0].ok ? 'první' : 'druhou'} rovnici. Řešení soustavy musí splnit obě. Posouvej bod po této přímce.</>;
  } else komentar = <>Bod neleží na žádné přímce. Posuň ho na jednu z nich, pak po ní hledej průsečík.</>;

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: který bod splní obě rovnice?</h3>
        </div>
      </div>
      <div class="ms-volby" role="group" aria-label="Soustava">
        {SOUSTAVY.map((z, k) => (
          <button key={k} type="button" class="chip ms-chip" aria-pressed={i === k} onClick={() => vyber(k)}>
            <Tex t={texZadaniRadek(prectiSoustavu(...z)).replace('\\quad', '\\;')} />
          </button>
        ))}
      </div>
      <div class="ms-ovladani">
        <div class="ms-souradnice">
          <Tex t="x =" />
          <Stepper hodnota={x} min={-R} max={R} onZmena={setX} popis="Souřadnice x bodu" format={t} />
        </div>
        <div class="ms-souradnice">
          <Tex t="y =" />
          <Stepper hodnota={y} min={-R} max={R} onZmena={setY} popis="Souřadnice y bodu" format={t} />
        </div>
      </div>
      <GrafSoustavy g={g} />
      <div class="ms-tabulka" aria-live="polite">
        {S.r.map((Rv, k) => (
          <div key={k} class="ms-radek">
            <span class="ms-jmeno">{k ? 'q' : 'p'}:</span>
            <Tex t={`L = ${texCislo(radky[k].L)},\\ P = ${texCislo(radky[k].P)}`} />
            {radky[k].ok ? <span class="ms-ok">✓ platí, bod leží na přímce</span> : <span class="ms-ne">✗ neplatí</span>}
          </div>
        ))}
      </div>
      <p class="ms-komentar">{komentar}</p>
      <div class="ms-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={() => setUkaz(!ukaz)} aria-expanded={ukaz}>
          {ukaz ? 'Skrýt výsledek' : 'Ukázat výsledek'}
        </button>
      </div>
      {ukaz && (
        <p class="ms-komentar">
          {r.druh === 'jedno' ? (
            <>
              Přímky se protínají v bodě <Tex t={`P[${texCislo(r.x!)};\\ ${texCislo(r.y!)}]`} />. Soustava má právě jedno řešení.
            </>
          ) : r.druh === 'zadne' ? (
            <>Přímky jsou rovnoběžné a nemají společný bod. Soustava nemá řešení: žádný bod nesplní obě rovnice.</>
          ) : (
            <>Přímky splývají (druhá je nakreslená čárkovaně). Každý bod přímky splní obě rovnice: soustava má nekonečně mnoho řešení.</>
          )}
        </p>
      )}
      <style>{`
        .ms-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 8px; }
        .ms-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .8rem; min-height: 36px; max-width: 100%; overflow-x: auto; }
        .ms-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .ms-ovladani { display: flex; flex-wrap: wrap; gap: 8px 24px; justify-content: center; align-items: center; }
        .ms-souradnice { display: flex; align-items: center; gap: 8px; }
        .ms-tabulka { display: grid; gap: 4px; max-width: 420px; margin: 0 auto; }
        .ms-radek { display: flex; flex-wrap: wrap; gap: 4px 10px; align-items: baseline; }
        .ms-jmeno { font-weight: 700; font-style: italic; }
        .ms-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .ms-ok { color: var(--ok); font-weight: 700; }
        .ms-ne { color: var(--bad); font-weight: 700; }
        .ms-tlacitka { display: flex; justify-content: center; margin-top: 8px; }
        .ms-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );
}
