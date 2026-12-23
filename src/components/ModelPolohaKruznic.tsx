import { useState } from 'preact/hooks';
import KrokovaniKonstrukce from './KrokovaniKonstrukce';
import ObrazekKonstrukce from './ObrazekKonstrukce';
import TextSMat from './TextSMat';
import { BODU_P, obrazekKruznic, obrazekPrimky, polohaKruznicPostup, polohaPrimkyPostup, tecnyZBodu, textSpolecnych } from '../lib/kruznice-poloha';

/**
 * Interaktivní modely k tématu 2.35 (RVP ZV9-007): poloha kružnice a přímky, dvou kružnic
 * a tečny z bodu. Číselná osa pod obrázkem ukazuje, kde leží hranice mezi polohami.
 */

type Rezim = 'primka' | 'dve' | 'tecny';
const REZIMY: [Rezim, string][] = [
  ['primka', 'Kružnice a přímka'],
  ['dve', 'Dvě kružnice'],
  ['tecny', 'Tečny z bodu'],
];
type Klic = 'r' | 'v' | 'r1' | 'r2' | 's' | 'R' | 'd';
const POSUVNIKY: Record<Klic, [string, number, number]> = {
  r: ['poloměr r', 1, 4],
  v: ['vzdálenost v', 0, 6],
  r1: ['poloměr r₁', 1, 3.5],
  r2: ['poloměr r₂', 1, 3.5],
  s: ['středná s', 0, 8],
  R: ['poloměr r', 1, 4],
  d: ['vzdálenost |SM|', 1, 8],
};
const PO: Record<Rezim, Klic[]> = { primka: ['r', 'v'], dve: ['r1', 'r2', 's'], tecny: ['R', 'd'] };
const cz = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

/** Osa s hranicemi poloh a aktuální hodnotou. */
function OsaPoloh({ max, hranice, x, jm, useky, popis }: { max: number; hranice: [number, string][]; x: number; jm: string; useky: string[]; popis: string }) {
  const [W, L] = [340, 18];
  const X = (t: number) => L + (t / max) * (W - 2 * L);
  const meze = [0, ...hranice.map(([h]) => h), max];
  const kde = meze.slice(0, -1).findIndex((m, i) => x > m && x < meze[i + 1]);
  const nula = hranice.length === 1 && x === 0 ? 0 : kde;
  return (
    <svg class="mpk-osa" viewBox={`0 0 ${W} 78`} role="img" aria-label={popis}>
      {useky.map((t, i) => (meze[i + 1] - meze[i] > 0 ? <line key={i} x1={X(meze[i])} x2={X(meze[i + 1])} y1="34" y2="34" class={`mpk-usek${i === nula ? ' mpk-ted' : ''}`} /> : null))}
      {useky.map((t, i) => {
        const w = X(meze[i + 1]) - X(meze[i]);
        return w > t.length * 6.6 ? (
          <text key={`t${i}`} x={(X(meze[i]) + X(meze[i + 1])) / 2} y="54" text-anchor="middle" class={i === nula ? 'mpk-popis mpk-popis-ted' : 'mpk-popis'}>
            {t}
          </text>
        ) : null;
      })}
      {hranice.map(([h, t]) => (
        <g key={t}>
          <line x1={X(h)} x2={X(h)} y1="26" y2="42" class={x === h ? 'mpk-hranice mpk-ted' : 'mpk-hranice'} />
          <text x={Math.max(30, Math.min(W - 40, X(h)))} y="73" text-anchor="middle" class={x === h ? 'mpk-popis mpk-popis-ted' : 'mpk-popis'}>
            {t}
          </text>
        </g>
      ))}
      <path d={`M ${X(x)} 30 l -7 -12 h 14 z`} class="mpk-ukazatel" />
      <text x={Math.max(26, Math.min(W - 26, X(x)))} y="13" text-anchor="middle" class="mpk-hodnota">
        {jm} = {cz(x)}
      </text>
    </svg>
  );
}

export default function ModelPolohaKruznic({ vychozi = 'primka' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  const [h, setH] = useState<Record<Klic, number>>({ r: 3, v: 2, r1: 3, r2: 2, s: 6, R: 2.5, d: 6 });
  const id = `mpk-${vychozi}`;
  const x = rezim === 'primka' ? polohaPrimkyPostup(cz(h.r), cz(h.v)) : rezim === 'dve' ? polohaKruznicPostup(cz(h.r1), cz(h.r2), cz(h.s)) : null;
  const pocet = rezim === 'primka' ? BODU_P[(x as ReturnType<typeof polohaPrimkyPostup>).poloha] : rezim === 'dve' ? (x as ReturnType<typeof polohaKruznicPostup>).bodu : 0;
  const poloha = x && 'poloha' in x ? x.poloha : '';
  const [sou, roz] = [h.r1 + h.r2, Math.abs(h.r1 - h.r2)];
  const posledni = x?.kroky.at(-1);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Vzájemná poloha</h3>
        </div>
        <div class="seg" role="group" aria-label="Co budeš zkoumat">
          {REZIMY.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => setRezim(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div class="mkn-posuvniky">
        {PO[rezim].map((k) => (
          <div key={k}>
            <label for={`${id}-${k}`}>
              {POSUVNIKY[k][0]} = <strong>{cz(h[k])} cm</strong>
            </label>
            <input id={`${id}-${k}`} type="range" min={POSUVNIKY[k][1]} max={POSUVNIKY[k][2]} step={0.5} value={h[k]} onInput={(e) => setH({ ...h, [k]: Number((e.target as HTMLInputElement).value) })} />
          </div>
        ))}
      </div>
      {rezim === 'primka' && (
        <>
          <ObrazekKonstrukce o={obrazekPrimky(h.r, h.v, { r: 'r', v: 'v' })} vyrez={[-5.4, 5.4, -6, 4]} />
          <OsaPoloh max={6} hranice={[[h.r, `r = ${cz(h.r)}: tečna`]]} x={h.v} jm="v" useky={['sečna', 'vnější přímka']} popis={`Vzdálenost v = ${cz(h.v)} cm, poloměr r = ${cz(h.r)} cm.`} />
        </>
      )}
      {rezim === 'dve' && (
        <>
          <ObrazekKonstrukce o={obrazekKruznic(h.r1, h.r2, h.s)} vyrez={[-3.5, 11.5, -3.5, 3.5]} sirka={420} />
          <OsaPoloh max={9} hranice={[[roz, `rozdíl ${cz(roz)}`], [sou, `součet ${cz(sou)}`]]} x={h.s} jm="s" useky={['uvnitř', 'protínají se', 'vně']} popis={`Středná s = ${cz(h.s)} cm, rozdíl poloměrů ${cz(roz)} cm, součet ${cz(sou)} cm.`} />
        </>
      )}
      {x && posledni && (
        <>
          <p class="mpk-verdikt" aria-live="polite">
            {poloha}: {pocet === Infinity ? 'nekonečně mnoho společných bodů' : textSpolecnych(pocet)}
          </p>
          <p class="mkn-komentar">
            <TextSMat text={posledni.popis} />
          </p>
        </>
      )}
      {rezim === 'tecny' &&
        (() => {
          const v = tecnyZBodu(cz(h.R), cz(h.d));
          return (
            <>
              <KrokovaniKonstrukce key={v.kroky.length} v={v} hotova />
              <p class="mpk-verdikt" aria-live="polite">
                Počet tečen z bodu M: {v.pocet}
              </p>
              <p class="mkn-komentar">
                <TextSMat text={v.diskuse} />
              </p>
            </>
          );
        })()}
      <style>{`
        .mkn-posuvniky { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px 16px; margin: 4px 0 8px; }
        .mkn-posuvniky label { display: block; font-size: .92rem; color: var(--ink-2); }
        .mkn-posuvniky input { width: 100%; accent-color: var(--accent); }
        .mkn-komentar { margin: 6px 0 0; color: var(--ink-2); }
        .mpk-osa { display: block; width: 100%; max-width: 420px; margin: 6px auto 0; }
        .mpk-usek { stroke: var(--line-strong, var(--ink-3)); stroke-width: 6; }
        .mpk-usek.mpk-ted { stroke: var(--accent); }
        .mpk-hranice { stroke: var(--ink); stroke-width: 2.5; }
        .mpk-hranice.mpk-ted { stroke: var(--accent); stroke-width: 6; }
        .mpk-popis { fill: var(--ink-2); font-size: 12.5px; }
        .mpk-popis-ted { fill: var(--accent); font-weight: 700; }
        .mpk-ukazatel { fill: var(--accent); }
        .mpk-hodnota { fill: var(--ink); font-size: 13.5px; font-weight: 700; }
        .mpk-verdikt { margin: 8px 0 0; text-align: center; font-weight: 700; color: var(--accent); }
      `}</style>
    </div>
  );
}
