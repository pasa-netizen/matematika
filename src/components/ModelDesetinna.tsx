import { useState } from 'preact/hooks';
import Stepper from './Stepper';
import Tex from './Tex';
import { bezNul, slovy, texD, texDesZlomek, texRozlozeni, textD, zaokrouhli, type Des } from '../lib/desetinna';

type Rezim = 'ctverec' | 'osa';

/**
 * Interaktivní model desetinných čísel.
 * Čtverec: celek rozdělený na 10 sloupců (desetiny) a 100 čtverečků (setiny), jak se desetiny
 * a setiny zavádějí ve škole (proužek a čtverečkovaný papír 10 × 10). Žák nastaví číslo a vidí ho
 * jako vybarvenou část, desetinný zlomek, součet řádů a slovy.
 * Osa s lupou: číslo na číselné ose mezi dvěma celými čísly (dílky jsou desetiny) a pod ní
 * zvětšený úsek jedné desetiny (dílky jsou setiny). Je vidět, ke kterému dílku má číslo nejblíž,
 * a tedy jak se zaokrouhlí.
 */
export default function ModelDesetinna({ vychozi = 'ctverec' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'ctverec' ? 'Desetiny a setiny ve čtverci' : 'Číselná osa s lupou'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'ctverec'} onClick={() => setRezim('ctverec')}>
            Čtverec
          </button>
          <button type="button" aria-pressed={rezim === 'osa'} onClick={() => setRezim('osa')}>
            Osa s lupou
          </button>
        </div>
      </div>
      {rezim === 'ctverec' ? <Ctverec /> : <OsaSLupou />}
      <style>{`
        .md-volba { display: flex; flex-wrap: wrap; gap: 8px 18px; align-items: center; justify-content: center; margin-bottom: 14px; }
        .md-volba-polozka { display: flex; gap: 8px; align-items: center; }
        .md-volba-popis { font-weight: 600; color: var(--ink-2); min-width: 5.2em; text-align: right; }
        .md-obraz { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; align-items: flex-end; }
        .md-celek { width: 64px; aspect-ratio: 1; border-radius: 4px; background: var(--frac-a); border: 2px solid var(--frac-a); }
        .md-mrizka { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); grid-auto-flow: column; grid-template-rows: repeat(10, auto);
          gap: 2px; width: min(100%, 260px); padding: 3px; border: 2px solid var(--ink); border-radius: 6px; background: var(--bg); }
        .md-bunka { aspect-ratio: 1; border: 0; padding: 0; border-radius: 2px; background: var(--bg-sunk); cursor: pointer; min-width: 0; }
        .md-bunka.d { background: var(--frac-a); }
        .md-bunka.s { background: var(--frac-b); }
        .md-bunka:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
        .md-popisky { text-align: center; font-size: .85rem; color: var(--ink-2); margin-top: 6px; }
        .md-cislo { text-align: center; font-size: 2rem; font-weight: 800; margin: 12px 0 4px; font-variant-numeric: tabular-nums; }
        .md-vysledky { display: grid; gap: 6px; max-width: 460px; margin: 8px auto 0; }
        .md-vysledky p { margin: 0; padding: 8px 12px; border-radius: 8px; background: var(--bg-sunk); overflow-x: auto; }
        .md-legenda { display: flex; flex-wrap: wrap; gap: 6px 14px; justify-content: center; font-size: .85rem; color: var(--ink-2); margin-top: 8px; }
        .md-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; background: var(--b); }
        .md-osa { display: block; width: 100%; max-width: 520px; height: auto; margin: 0 auto; }
        .md-osa text { font-family: var(--font); font-variant-numeric: tabular-nums; }
        @media (max-width: 400px) { .md-celek { width: 44px; } .md-volba-popis { min-width: 0; } }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Čtverec 10 × 10

function Ctverec() {
  const [cele, setCele] = useState(0);
  const [setin, setSetin] = useState(37);
  const x: Des = { n: cele * 100 + setin, d: 2 };
  const des = Math.floor(setin / 10);
  const set = setin % 10;
  const s = slovy(x);
  return (
    <>
      <div class="md-volba">
        <span class="md-volba-polozka">
          <span class="md-volba-popis">Celé:</span>
          <Stepper hodnota={cele} min={0} max={2} onZmena={setCele} popis="Celé" />
        </span>
        <span class="md-volba-polozka">
          <span class="md-volba-popis">Desetiny:</span>
          <Stepper hodnota={des} min={0} max={9} onZmena={(v) => setSetin(v * 10 + set)} popis="Desetiny" />
        </span>
        <span class="md-volba-polozka">
          <span class="md-volba-popis">Setiny:</span>
          <Stepper hodnota={set} min={0} max={9} onZmena={(v) => setSetin(des * 10 + v)} popis="Setiny" />
        </span>
      </div>
      <div class="md-obraz">
        {Array.from({ length: cele }, (_, i) => (
          <div key={i} class="md-celek" role="img" aria-label="celý čtverec" />
        ))}
        <div class="md-mrizka" role="group" aria-label="Čtverec rozdělený na 100 setin. Kliknutím nastavíš počet setin.">
          {Array.from({ length: 100 }, (_, i) => (
            <button
              key={i}
              type="button"
              class={`md-bunka ${i < des * 10 ? 'd' : i < setin ? 's' : ''}`}
              aria-label={`${i + 1} setin`}
              onClick={() => setSetin(setin === i + 1 ? i : i + 1)}
            />
          ))}
        </div>
      </div>
      <div class="md-legenda">
        <span>
          <span class="md-vzorek" style="--b: var(--frac-a)" />
          celý sloupec = 1 desetina
        </span>
        <span>
          <span class="md-vzorek" style="--b: var(--frac-b)" />
          čtvereček = 1 setina
        </span>
      </div>
      <div class="md-cislo" aria-live="polite">
        {textD(x)}
      </div>
      <div class="md-vysledky">
        <p>
          Podle řádů: <Tex t={texRozlozeni(x)} />
        </p>
        <p>
          Desetinný zlomek: <Tex t={`${texD(x)} = ${texDesZlomek(x)}`} />
        </p>
        {des > 0 && (
          <p>
            {des === 1 ? 'Jedna desetina je' : `${des} desetin${des <= 4 ? 'y jsou' : ' je'}`} {des * 10} setin, celý čtverec je 100 setin.
          </p>
        )}
        {s && <p>Čteme: {s}.</p>}
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Číselná osa s lupou

const W = 360;
const OKRAJ = 24;

/** Úsek číselné osy od `od` s deseti dílky velikosti `krok`; bod x a zvýrazněný úsek. */
function Osa({ od, krok, x, zvyraznit, popis }: { od: Des; krok: Des; x: Des; zvyraznit?: Des; popis: string }) {
  // všechno převedeme na setiny, resp. tisíciny, aby se počítalo v celých číslech
  const k = Math.max(od.d, krok.d, x.d);
  const n = (v: Des) => v.n * 10 ** (k - v.d);
  const o = n(od);
  const dk = n(krok);
  const X = (v: number) => OKRAJ + ((v - o) / (10 * dk)) * (W - 2 * OKRAJ);
  const Y = 44;
  const popisek = (i: number) => textD(bezNul({ n: o + i * dk, d: k }));
  return (
    <svg class="md-osa" viewBox={`0 0 ${W} 84`} role="img" aria-label={popis}>
      {zvyraznit && <rect x={X(n(zvyraznit))} y={Y - 16} width={X(n(zvyraznit) + dk) - X(n(zvyraznit))} height="32" fill="var(--accent-soft)" stroke="var(--accent)" stroke-dasharray="4 3" rx="4" />}
      <line x1={OKRAJ - 12} x2={W - OKRAJ + 14} y1={Y} y2={Y} stroke="var(--ink)" stroke-width="2" />
      <path d={`M ${W - OKRAJ + 14} ${Y} l -8 -5 l 0 10 z`} fill="var(--ink)" />
      {Array.from({ length: 11 }, (_, i) => {
        const hlavni = i === 0 || i === 10;
        const pul = i === 5;
        return (
          <g key={i}>
            <line x1={X(o + i * dk)} x2={X(o + i * dk)} y1={Y - (hlavni ? 12 : pul ? 9 : 6)} y2={Y + (hlavni ? 12 : pul ? 9 : 6)} stroke="var(--ink)" stroke-width={hlavni ? 2.5 : 1.5} />
            {(hlavni || pul) && (
              <text x={X(o + i * dk)} y={Y + 30} text-anchor="middle" font-size={hlavni ? 15 : 13} font-weight={hlavni ? 700 : 400} fill={hlavni ? 'var(--ink)' : 'var(--ink-2)'}>
                {popisek(i)}
              </text>
            )}
          </g>
        );
      })}
      <circle cx={X(n(x))} cy={Y} r="6.5" fill="var(--frac-b)" stroke="var(--bg-elev)" stroke-width="2" />
      <text x={Math.min(Math.max(X(n(x)), OKRAJ + 10), W - OKRAJ - 10)} y={Y - 20} text-anchor="middle" font-size="15" font-weight="700" fill="var(--frac-b)">
        {textD(x)}
      </text>
    </svg>
  );
}

function OsaSLupou() {
  const [cele, setCele] = useState(2);
  const [setin, setSetin] = useState(37);
  const x: Des = { n: cele * 100 + setin, d: 2 };
  const des = Math.floor(setin / 10);
  const set = setin % 10;
  const dolniDes: Des = { n: cele * 10 + des, d: 1 };
  const horniDes: Des = { n: cele * 10 + des + 1, d: 1 };
  const naDes = zaokrouhli(x, 1);
  const naJed = zaokrouhli(x, 0);
  return (
    <>
      <div class="md-volba">
        <span class="md-volba-polozka">
          <span class="md-volba-popis">Celé:</span>
          <Stepper hodnota={cele} min={0} max={9} onZmena={setCele} popis="Celé" />
        </span>
        <span class="md-volba-polozka">
          <span class="md-volba-popis">Desetiny:</span>
          <Stepper hodnota={des} min={0} max={9} onZmena={(v) => setSetin(v * 10 + set)} popis="Desetiny" />
        </span>
        <span class="md-volba-polozka">
          <span class="md-volba-popis">Setiny:</span>
          <Stepper hodnota={set} min={0} max={9} onZmena={(v) => setSetin(des * 10 + v)} popis="Setiny" />
        </span>
      </div>
      <Osa
        od={{ n: cele, d: 0 }}
        krok={{ n: 1, d: 1 }}
        x={x}
        zvyraznit={dolniDes}
        popis={`Číselná osa od ${cele} do ${cele + 1} rozdělená na desetiny, vyznačené číslo ${textD(x)}`}
      />
      <p class="md-popisky">Lupa: úsek od {textD(dolniDes)} do {textD(horniDes)} zvětšený desetkrát, dílky jsou setiny</p>
      <Osa od={dolniDes} krok={{ n: 1, d: 2 }} x={x} popis={`Zvětšený úsek od ${textD(dolniDes)} do ${textD(horniDes)} rozdělený na setiny`} />
      <div class="md-vysledky">
        <p>
          {set === 0 ? (
            <>
              Číslo {textD(x)} leží přesně na dílku {textD(dolniDes)}, je to {textD(dolniDes)} = {textD(x)}.
            </>
          ) : (
            <>
              Číslo {textD(x)} leží mezi {textD(dolniDes)} a {textD(horniDes)}.{' '}
              {set === 5 ? 'Je přesně uprostřed, podle pravidla zaokrouhlujeme nahoru' : `Blíž má k ${set < 5 ? textD(dolniDes) : textD(horniDes)}`}, proto <Tex t={`${texD(x)} \\doteq ${texD(naDes)}`} /> na desetiny.
            </>
          )}
        </p>
        <p>
          Na jednotky: číslo leží mezi {cele} a {cele + 1}
          {des === 5 && set === 0 ? ', přesně uprostřed, zaokrouhlujeme nahoru' : `, blíž má k ${textD(naJed)}`}: <Tex t={`${texD(x)} \\doteq ${texD(naJed)}`} />.
        </p>
      </div>
    </>
  );
}
