import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import { cS, prumer, soucet, zaokr, mist } from '../lib/statistika';

interface Ukol {
  text: string;
  hotovo: (h: number[]) => boolean;
  proc: string;
}

const UKOLY: Ukol[] = [
  { text: 'Nastav sloupce tak, aby průměr byl přesně 5.', hotovo: (h) => prumer(h) === 5, proc: 'Průměr 5 znamená, že součet je 5krát větší než počet sloupců. Po vyrovnání má každý sloupec 5 kostek.' },
  { text: 'Nastav 5 sloupců s průměrem 4 tak, aby žádný sloupec neměl výšku 4.', hotovo: (h) => h.length === 5 && prumer(h) === 4 && !h.includes(4), proc: 'Průměr nemusí být žádnou z hodnot. Stačí, aby součet byl $5 \\cdot 4 = 20$.' },
  { text: 'Nastav jeden sloupec na nulu a ostatní tak, aby průměr byl 3.', hotovo: (h) => h.includes(0) && prumer(h) === 3, proc: 'Nula je taky hodnota. Do součtu nic nepřidá, ale do počtu hodnot se počítá. Proto průměr zmenší.' },
  { text: 'Nastav sloupce tak, aby průměr nebyl celé číslo.', hotovo: (h) => mist(prumer(h)) > 0, proc: 'Když se součet nedá rozdělit rovným dílem, vyrovnané sloupce mají i kus kostky. Průměr pak bývá desetinné číslo.' },
];

const MAX = 10;
const W = 320;

/**
 * Interaktivní model k tématu 2.41: průměr jako vyrovnání. Sloupce z kostek mají různou výšku, čára ukazuje
 * průměr. Kostky nad čarou přesně vyplní mezery pod ní. Tlačítko Vyrovnat přesune kostky tak, aby všechny
 * sloupce byly stejně vysoké: na každý připadne průměr. RVP ZV, Na začátku: „Určí aritmetický průměr
 * souboru dat.“
 */
export default function ModelPrumer() {
  const [h, setH] = useState<number[]>([2, 6, 3, 7, 2]);
  const [vyrovnano, setVyrovnano] = useState(false);
  const [uk, setUk] = useState(0);
  const n = h.length;
  const s = soucet(h);
  const p = prumer(h);
  const pT = mist(p) <= 2 ? `= ${cS(p)}` : `\\doteq ${cS(zaokr(p, 2))}`;
  const prebyva = zaokr(soucet(h.map((x) => Math.max(0, x - p))), 2);
  const ukol = UKOLY[uk];

  // geometrie
  const k = 22;
  const ML = 26;
  const MT = 12;
  const vyska = MAX * k;
  const slot = (W - ML - 10) / n;
  const sirka = Math.min(46, slot * 0.7);
  const y = (v: number) => MT + vyska - v * k;
  const x0 = (i: number) => ML + slot * i + (slot - sirka) / 2;
  const H = MT + vyska + 26;

  const zmen = (i: number, v: number) => {
    setH(h.map((x, j) => (j === i ? v : x)));
    setVyrovnano(false);
  };
  const pocet = (m: number) => {
    setH(m > n ? [...h, ...Array<number>(m - n).fill(3)] : h.slice(0, m));
    setVyrovnano(false);
  };

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: průměr jako vyrovnání</h3>
        </div>
      </div>
      <p class="mpr-text">Každá kostka je jedna jednotka (stránka, bod, gól). Měň výšky sloupců tlačítky − a +. Čárkovaná čára je průměr.</p>
      <div class="mpr-radek">
        <span>Počet sloupců:</span>
        <Stepper hodnota={n} min={2} max={7} popis="Počet sloupců" onZmena={pocet} />
      </div>
      <div class="mpr-ovladani">
        {h.map((v, i) => (
          <div key={i} class="mpr-pole">
            <span>{i + 1}. sloupec</span>
            <Stepper hodnota={v} min={0} max={MAX} popis={`${i + 1}. sloupec`} onZmena={(x) => zmen(i, x)} />
          </div>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Sloupce z kostek s výškami ${h.join(', ')}. ${vyrovnano ? `Vyrovnané: každý sloupec má výšku ${cS(p).replace('{,}', ',')}.` : ''} Průměr je ${String(zaokr(p, 2)).replace('.', ',')}.`}>
        {Array.from({ length: MAX + 1 }, (_, v) => (
          <g key={v}>
            <line x1={ML} x2={W - 10} y1={y(v)} y2={y(v)} stroke="var(--line)" stroke-width={1} />
            {v % 2 === 0 && (
              <text x={ML - 6} y={y(v) + 4} text-anchor="end" font-size="11" fill="var(--ink-2)">
                {v}
              </text>
            )}
          </g>
        ))}
        {h.map((v, i) => {
          const x = x0(i);
          if (vyrovnano) {
            // vyrovnané sloupce: celé kostky a kus poslední
            const cele = Math.floor(p + 1e-9);
            return (
              <g key={i}>
                {Array.from({ length: cele }, (_, j) => (
                  <rect key={j} x={x} y={y(j + 1) + 1} width={sirka} height={k - 2} rx={3} fill="var(--g1)" />
                ))}
                {p - cele > 1e-9 && <rect x={x} y={y(p) + 1} width={sirka} height={Math.max(0.5, (p - cele) * k - 2)} rx={2} fill="var(--g1)" opacity={0.75} />}
              </g>
            );
          }
          return (
            <g key={i}>
              {Array.from({ length: v }, (_, j) => {
                // část kostky pod průměrem modře, nad průměrem oranžově
                const dol = Math.min(j + 1, Math.max(j, p));
                return (
                  <g key={j}>
                    {dol > j && <rect x={x} y={y(dol) + (dol === j + 1 ? 1 : 0)} width={sirka} height={Math.max(0.5, (dol - j) * k - (dol === j + 1 ? 2 : 1))} rx={3} fill="var(--g1)" />}
                    {dol < j + 1 && <rect x={x} y={y(j + 1) + 1} width={sirka} height={Math.max(0.5, (j + 1 - dol) * k - (dol === j ? 2 : 1))} rx={3} fill="var(--g2)" />}
                  </g>
                );
              })}
              {v < p && <rect x={x + 1} y={y(p)} width={sirka - 2} height={(p - v) * k} rx={3} fill="none" stroke="var(--g2)" stroke-width={2} stroke-dasharray="4 3" />}
            </g>
          );
        })}
        <line x1={ML} x2={W - 10} y1={y(p)} y2={y(p)} stroke="var(--ink)" stroke-width={2} stroke-dasharray="7 4" />
        <line x1={ML} x2={W - 10} y1={y(0)} y2={y(0)} stroke="var(--ink)" stroke-width={1.5} />
        {h.map((_, i) => (
          <text key={i} x={x0(i) + sirka / 2} y={y(0) + 16} text-anchor="middle" font-size="11" fill="var(--ink-2)">
            {`${i + 1}.`}
          </text>
        ))}
      </svg>
      <div class="mpr-legenda">
        <span>
          <i style={{ background: 'var(--g1)' }} /> pod čarou průměru
        </span>
        <span>
          <i style={{ background: 'var(--g2)' }} /> přebývá nad čarou
        </span>
        <span>
          <i class="mpr-mezera" /> chybí do čáry
        </span>
      </div>
      <div class="mpr-tlacitka">
        <button type="button" class="btn btn-primary" onClick={() => setVyrovnano(!vyrovnano)}>
          {vyrovnano ? 'Vrátit sloupce' : 'Vyrovnat sloupce'}
        </button>
      </div>
      <p class="mpr-text" aria-live="polite">
        Součet <Tex t={`${h.join(' + ')} = ${s}`} />, sloupců je {n}. Průměr <Tex t={`\\frac{${s}}{${n}} ${pT}`} />.{' '}
        {vyrovnano ? (
          <>Po vyrovnání má každý sloupec stejnou výšku: průměr.</>
        ) : (
          <>
            Nad čarou přebývá <Tex t={cS(prebyva)} /> {prebyva === 1 ? 'kostka' : !Number.isInteger(prebyva) || (prebyva >= 2 && prebyva <= 4) ? 'kostky' : 'kostek'} a pod čarou stejně kostek chybí. Proto se sloupce dají vyrovnat přesně na čáru.
          </>
        )}
      </p>
      <div class="mpr-ukol">
        <p>
          <strong>
            Úkol {uk + 1} z {UKOLY.length}:
          </strong>{' '}
          {ukol.text}
        </p>
        {ukol.hotovo(h) ? (
          <p class="mpr-ok">
            ✓ Splněno. <TextSMat text={ukol.proc} />
          </p>
        ) : (
          <p class="mpr-ne">Zatím ne. Měň výšky sloupců tlačítky − a +.</p>
        )}
        <div class="mpr-tlacitka">
          <button type="button" class="btn btn-ghost" onClick={() => setUk((uk + 1) % UKOLY.length)}>
            Další úkol
          </button>
        </div>
      </div>
      <style>{`
        .mpr-text { text-align: center; color: var(--ink-2); margin: 6px 0; }
        .mpr-radek { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: center; margin: 6px 0; }
        .mpr-ovladani { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 6px 12px; margin: 8px 0; }
        .mpr-pole > span { display: block; font-size: .85rem; font-weight: 600; color: var(--ink-2); margin-bottom: 2px; }
        .mpr-legenda { display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: center; font-size: .85rem; color: var(--ink-2); }
        .mpr-legenda i { display: inline-block; width: 14px; height: 14px; border-radius: 3px; vertical-align: -2px; margin-right: 4px; }
        .mpr-legenda .mpr-mezera { border: 2px dashed var(--g2); }
        .mpr-tlacitka { display: flex; justify-content: center; margin: 8px 0; }
        .mpr-tlacitka button { min-height: 40px; }
        .mpr-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mpr-ukol p { margin: 4px 0; }
        .mpr-ok { color: var(--ok); font-weight: 600; }
        .mpr-ne { color: var(--ink-3); }
      `}</style>
    </div>
  );
}
