import { useState } from 'preact/hooks';
import Tex from './Tex';
import { lomZUzlu, prectiLom, texLom, zkratLom } from '../lib/lomene-vyrazy';
import { ChybaV, hodnotaPostup, hodnotaV, prectiHodnotu, texV } from '../lib/vyrazy';
import { ChybaP } from '../lib/poradi';
import { tex } from '../lib/zlomky';

/** [čitatel, jmenovatel, co navrhuje kamarád, je úprava správně?] */
interface Uloha {
  c: string;
  j: string;
  navrh: string;
  dobre: boolean;
  proc: string;
}
const ULOHY: Uloha[] = [
  { c: '3x + 6', j: 'x^2 + 2x', navrh: '3/x', dobre: true, proc: 'Čitatel je 3(x + 2), jmenovatel x(x + 2). Zkrátil se společný činitel x + 2.' },
  { c: 'x + 6', j: 'x + 2', navrh: '3', dobre: false, proc: 'Kamarád škrtl x nahoře i dole a vydělil 6 : 2. Jenže x je tady sčítanec, ne činitel, a sčítance krátit nejde.' },
  { c: 'x^2 - 9', j: 'x - 3', navrh: 'x + 3', dobre: true, proc: 'Čitatel je (x + 3)(x − 3). Zkrátil se společný činitel x − 3.' },
  { c: '2x + 4', j: '2', navrh: 'x + 4', dobre: false, proc: 'Kamarád vydělil dvěma jen první člen. Čitatel je 2(x + 2), správně vyjde x + 2.' },
];
const OD = -6;
const DO = 6;

/** Hodnota výrazu pro x, null, když se dělí nulou. */
function hodnota(zapis: string, x: number): string | null {
  try {
    return tex(hodnotaV(prectiLom(zapis), { x: prectiHodnotu(String(x)) }));
  } catch (e) {
    if (e instanceof ChybaV || e instanceof ChybaP) return null;
    throw e;
  }
}

/**
 * Interaktivní model k tématu 2.56: žák posouvá x a sleduje hodnotu čitatele, jmenovatele a celého lomeného
 * výrazu. Vidí, kdy výraz nemá smysl, a porovnává ho s navrženou úpravou: krácení činitelů hodnotu nezmění,
 * „krácení“ sčítanců ano.
 */
export default function ModelLomene({ vychozi = 0 }: { vychozi?: number }) {
  const [i, setI] = useState(vychozi);
  const [x, setX] = useState(1);
  const u = ULOHY[i];
  const zapis = `(${u.c})/(${u.j})`;
  const zadani = texV(prectiLom(zapis));
  const navrh = texV(prectiLom(u.navrh));
  const spravne = texLom(zkratLom(lomZUzlu(prectiLom(zapis))).L);
  const jm = hodnotaPostup(u.j.includes('x') ? u.j : `${u.j} + 0x`, { x: String(x) }).vysTex;
  const h = hodnota(zapis, x);
  const n = hodnota(u.navrh, x);
  const cisla = Array.from({ length: DO - OD + 1 }, (_, k) => OD + k);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Dosazuj a hlídej jmenovatele</h3>
        </div>
      </div>
      <p class="ml-komentar">Kamarád výraz upravil. Posouvej x a sleduj, jestli mají oba výrazy stejnou hodnotu.</p>
      <div class="ml-volby" role="group" aria-label="Úprava">
        {ULOHY.map((q, k) => (
          <button key={k} type="button" class="chip ml-chip" aria-pressed={i === k} onClick={() => setI(k)}>
            <Tex t={`${texV(prectiLom(`(${q.c})/(${q.j})`))} \\overset{?}{=} ${texV(prectiLom(q.navrh))}`} />
          </button>
        ))}
      </div>
      <div class="ml-posuvnik">
        <label for="ml-x">x</label>
        <input id="ml-x" type="range" min={OD} max={DO} value={x} onInput={(e) => setX(Number((e.target as HTMLInputElement).value))} />
        <span class="ml-hodnota">{String(x).replace('-', '−')}</span>
      </div>
      <div class="ml-karty" aria-live="polite">
        <div class={`ml-karta${h === null ? ' ml-nula' : ''}`}>
          <div class="ml-nazev">jmenovatel</div>
          <Tex t={texV(prectiLom(u.j))} />
          <div class="ml-cislo">
            <Tex t={jm} />
          </div>
        </div>
        <div class={`ml-karta${h === null ? ' ml-nula' : ''}`}>
          <div class="ml-nazev">zadání</div>
          <Tex t={zadani} />
          <div class="ml-cislo">{h === null ? 'nemá smysl' : <Tex t={h} />}</div>
        </div>
        <div class={`ml-karta${n === null ? ' ml-nula' : ''}`}>
          <div class="ml-nazev">po úpravě</div>
          <Tex t={navrh} />
          <div class="ml-cislo">{n === null ? 'nemá smysl' : <Tex t={n} />}</div>
        </div>
      </div>
      <div class="ml-pas" role="group" aria-label="Porovnání pro celá čísla od −6 do 6">
        {cisla.map((k) => {
          const a = hodnota(zapis, k);
          const b = hodnota(u.navrh, k);
          const stav = a === null ? 'x' : a === b ? 'ano' : 'ne';
          return (
            <button key={k} type="button" class={`ml-pole ml-${stav}`} aria-pressed={k === x} aria-label={`x = ${k}: ${stav === 'x' ? 'zadání nemá smysl' : stav === 'ano' ? 'hodnoty jsou stejné' : 'hodnoty se liší'}`} onClick={() => setX(k)}>
              <span>{String(k).replace('-', '−')}</span>
              <span aria-hidden="true">{stav === 'x' ? '÷0' : stav === 'ano' ? '=' : '≠'}</span>
            </button>
          );
        })}
      </div>
      <p class="ml-komentar" aria-live="polite">
        {h === null
          ? `Pro x = ${String(x).replace('-', '−')} je jmenovatel nula. Nulou se dělit nedá, a tak zadání nemá smysl${n === null ? '.' : ', i když výraz po úpravě hodnotu má. Proto se k výsledku píše podmínka.'}`
          : h === n
            ? `Pro x = ${String(x).replace('-', '−')} vyšlo totéž.${u.dobre ? ' Podívej se na pás: rovná se to všude, kde má zadání smysl.' : ' Jedna shoda ale nestačí, zkus jiná čísla.'}`
            : `Pro x = ${String(x).replace('-', '−')} vyšla různá čísla. Úprava je špatně.`}
      </p>
      <details class="ml-proc">
        <summary>Proč to tak je?</summary>
        <p>
          {u.proc} Výraz v základním tvaru: <Tex t={spravne} />.
        </p>
      </details>
      <style>{`
        .ml-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 10px; }
        .ml-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 44px; }
        .ml-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .ml-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 440px; margin: 0 auto 10px; }
        .ml-posuvnik label { font-weight: 600; color: var(--ink-2); }
        .ml-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .ml-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 2em; text-align: right; }
        .ml-karty { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; text-align: center; }
        .ml-karta { border: 1px solid var(--line); border-radius: 10px; padding: 8px 4px; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; }
        .ml-nula { border-color: var(--bad); }
        .ml-nula .ml-cislo { color: var(--bad); }
        .ml-nazev { font-size: .8rem; color: var(--ink-2); }
        .ml-cislo { font-weight: 700; min-height: 2.4em; display: flex; align-items: center; justify-content: center; }
        .ml-pas { display: grid; grid-template-columns: repeat(13, minmax(0, 1fr)); gap: 3px; margin: 10px 0; }
        .ml-pole { display: flex; flex-direction: column; align-items: center; padding: 4px 0; border: 1px solid var(--line); border-radius: 6px; background: var(--bg-elev); color: var(--ink); font: inherit; font-size: .8rem; min-height: 44px; cursor: pointer; min-width: 0; }
        .ml-pole[aria-pressed='true'] { outline: 2px solid var(--accent); outline-offset: 1px; }
        .ml-ano span:last-child { color: var(--ok); font-weight: 700; }
        .ml-ne span:last-child, .ml-x span:last-child { color: var(--bad); font-weight: 700; }
        .ml-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .ml-proc { margin-top: 8px; }
        .ml-proc summary { cursor: pointer; min-height: 32px; }
        @media (max-width: 480px) { .ml-pas { grid-template-columns: repeat(7, minmax(0, 1fr)); } }
      `}</style>
    </div>
  );
}
