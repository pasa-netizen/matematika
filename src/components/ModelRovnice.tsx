import { useState } from 'preact/hooks';
import Tex from './Tex';
import Vahy from './Vahy';
import type { Miska, VahyZadani } from '../lib/rovnice';

type Rezim = 'upravy' | 'pokus';

const NAZVY: Record<Rezim, string> = {
  upravy: 'Váhy: s oběma miskami dělej totéž',
  pokus: 'Pokus: zkus, kolik váží neznámé závaží',
};

/** Rovnice z vah: [levá miska, pravá miska, hmotnost neznámého závaží]. */
const ULOHY: [Miska, Miska, number][] = [
  [{ x: 2, c: 3 }, { x: 0, c: 11 }, 4],
  [{ x: 3, c: 1 }, { x: 1, c: 7 }, 3],
  [{ x: 4, c: 2 }, { x: 2, c: 8 }, 3],
  [{ x: 1, c: 9 }, { x: 4, c: 3 }, 2],
  [{ x: 5, c: 4 }, { x: 2, c: 13 }, 3],
];

const strana = (m: Miska) => {
  const x = m.x === 0 ? '' : m.x === 1 ? 'x' : `${m.x}x`;
  if (!x) return String(m.c);
  return m.c ? `${x} + ${m.c}` : x;
};
const rovnice = (v: VahyZadani) => `${strana(v.l)} = ${strana(v.p)}`;

/**
 * Interaktivní model k tématu 2.52. Úpravy: rovnoramenné váhy, ze kterých žák odebírá stejná závaží
 * z obou misek a nakonec obsah misek dělí na stejné díly; vedle se píše rovnice a úprava za svislou
 * čarou (Nováková 2013: model vah vede k ekvivalentním úpravám). Pokus: žák volí hmotnost neznámého
 * závaží a váhy se nakloní, dokud netrefí řešení (RVP ZV, Na cestě: „úvahou, experimentem“).
 */
export default function ModelRovnice({ vychozi = 'upravy' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  const [uloha, setUloha] = useState(0);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'upravy'} onClick={() => setRezim('upravy')}>
            Úpravy
          </button>
          <button type="button" aria-pressed={rezim === 'pokus'} onClick={() => setRezim('pokus')}>
            Pokus
          </button>
        </div>
      </div>
      <div class="mr-volby" role="group" aria-label="Rovnice">
        {ULOHY.map(([l, p], i) => (
          <button key={i} type="button" class="chip mr-chip" aria-pressed={uloha === i} onClick={() => setUloha(i)}>
            <Tex t={rovnice({ l, p })} />
          </button>
        ))}
      </div>
      {rezim === 'upravy' ? <Upravy key={uloha} u={ULOHY[uloha]} /> : <Pokus key={uloha} u={ULOHY[uloha]} />}
      <style>{`
        .mr-volby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 6px; }
        .mr-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; min-width: 44px; }
        .mr-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mr-tlacitka { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 4px 0 8px; }
        .mr-tlacitka button { min-height: 40px; }
        .mr-zapis { text-align: center; font-size: 1.05rem; margin: 6px 0; overflow-x: auto; overflow-y: hidden; }
        .mr-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mr-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 440px; margin: 0 auto 8px; }
        .mr-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mr-posuvnik input[type=range] { width: 100%; min-width: 0; }
        .mr-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 3.5em; text-align: right; }
      `}</style>
    </div>
  );
}

function Upravy({ u }: { u: [Miska, Miska, number] }) {
  const [v, setV] = useState<VahyZadani>({ l: u[0], p: u[1] });
  const [radky, setRadky] = useState<string[]>([]);
  const [zprava, setZprava] = useState('Odebírej z obou misek stejná závaží, dokud na jedné misce nezůstanou jen neznámá závaží a na druhé jen závaží 1 kg.');
  const proved = (nove: VahyZadani, uprava: string, text: string) => {
    setRadky([...radky, `${rovnice(v)} \\quad \\big|\\; ${uprava}`]);
    setV(nove);
    setZprava(text);
  };
  const minX = Math.min(v.l.x, v.p.x);
  const minC = Math.min(v.l.c, v.p.c);
  // rozdělení: na jedné misce jen neznámá závaží, na druhé jen kilogramy
  const xStrana = v.l.c === 0 && v.p.x === 0 && v.l.x > 1 ? v.l : v.p.c === 0 && v.l.x === 0 && v.p.x > 1 ? v.p : null;
  const nStr = xStrana ? xStrana.x : 0;
  const hotovo = (v.l.x === 1 && v.l.c === 0 && v.p.x === 0) || (v.p.x === 1 && v.p.c === 0 && v.l.x === 0);
  const zapis = `\\begin{aligned} ${[...radky, rovnice(v)].map((r) => r.replace(' = ', ' &= ')).join(' \\\\ ')} \\end{aligned}`;
  return (
    <>
      <Vahy v={v} napis="?" />
      <div class="mr-tlacitka">
        <button
          type="button"
          class="btn"
          disabled={minX === 0}
          onClick={() => proved({ l: { ...v.l, x: v.l.x - minX }, p: { ...v.p, x: v.p.x - minX } }, `-${minX === 1 ? '' : minX}x`, `Z obou misek jsi odebral/a ${minX === 1 ? 'jedno neznámé závaží' : `${minX} neznámá závaží`}. Váhy zůstaly v rovnováze. V rovnici: od obou stran jsi odečetl/a ${minX === 1 ? 'x' : `${minX}x`}.`)}
        >
          Odeber neznámá závaží
        </button>
        <button
          type="button"
          class="btn"
          disabled={minC === 0 || (v.l.x === 0 && v.p.x === 0)}
          onClick={() => proved({ l: { ...v.l, c: v.l.c - minC }, p: { ...v.p, c: v.p.c - minC } }, `-${minC}`, `Z obou misek jsi odebral/a ${minC} kg. Váhy zůstaly v rovnováze. V rovnici: od obou stran jsi odečetl/a ${minC}.`)}
        >
          Odeber kilogramy
        </button>
        <button
          type="button"
          class="btn"
          disabled={!xStrana || (v.l.c + v.p.c) % nStr !== 0}
          onClick={() => {
            const k = (v.l.c + v.p.c) / nStr;
            proved(
              v.l.c === 0 ? { l: { x: 1, c: 0 }, p: { x: 0, c: k } } : { l: { x: 0, c: k }, p: { x: 1, c: 0 } },
              `: ${nStr}`,
              `Obsah obou misek jsi rozdělil/a na ${nStr} stejné díly a nechal/a jeden. Jedno neznámé závaží váží ${k} kg. V rovnici: obě strany jsi vydělil/a ${nStr}.`,
            );
          }}
        >
          Rozděl na {nStr > 1 ? nStr : 'stejné'} díly
        </button>
        <button
          type="button"
          class="btn btn-ghost"
          disabled={!radky.length}
          onClick={() => {
            setV({ l: u[0], p: u[1] });
            setRadky([]);
            setZprava('Začni znovu. Zkus jiné pořadí úprav: vyjde to stejně?');
          }}
        >
          Znovu
        </button>
      </div>
      <div class="mr-zapis" aria-live="polite">
        <Tex t={zapis} blok />
      </div>
      <p class="mr-komentar" aria-live="polite">
        {hotovo ? `Hotovo: neznámé závaží váží ${u[2]} kg, tedy x = ${u[2]}. Zkouška: dosaď ${u[2]} do původní rovnice ${rovnice({ l: u[0], p: u[1] })}. Vlevo vyjde ${u[0].x * u[2] + u[0].c} a vpravo ${u[1].x * u[2] + u[1].c}.` : zprava}
      </p>
    </>
  );
}

/** Dosazení do strany: 3 · 2 + 1 = 7, jen číslo zůstane samo. */
function dosad(m: Miska, x: number): string {
  const c: string[] = [];
  if (m.x) c.push(m.x === 1 ? String(x) : `${m.x} \\cdot ${x}`);
  if (m.c) c.push(String(m.c));
  const h = m.x * x + m.c;
  const zapis = c.join(' + ') || '0';
  return zapis === String(h) ? zapis : `${zapis} = ${h}`;
}

function Pokus({ u }: { u: [Miska, Miska, number] }) {
  const [x, setX] = useState(1);
  const v = { l: u[0], p: u[1] };
  const L = u[0].x * x + u[0].c;
  const P = u[1].x * x + u[1].c;
  return (
    <>
      <div class="mr-posuvnik">
        <label for="mr-x">x</label>
        <input id="mr-x" type="range" min={0} max={8} value={x} onInput={(e) => setX(Number((e.target as HTMLInputElement).value))} />
        <span class="mr-hodnota">{x} kg</span>
      </div>
      <Vahy v={v} naklon={(L - P) / 4} napis={String(x)} popis={`Váhy: vlevo ${L} kg, vpravo ${P} kg.`} />
      <div class="mr-zapis" aria-live="polite">
        <Tex t={`\\begin{gathered} L = ${dosad(u[0], x)} \\\\ P = ${dosad(u[1], x)} \\\\ ${L === P ? 'L = P' : 'L \\neq P'} \\end{gathered}`} blok />
      </div>
      <p class="mr-komentar" aria-live="polite">
        {L === P
          ? `Rovnováha! Číslo ${x} je řešením rovnice: po dosazení vyjde levá i pravá strana ${L}. Právě jsi udělal/a zkoušku.`
          : L > P
            ? `Levá miska je těžší (${L} kg proti ${P} kg). Číslo ${x} řešením není. Zkus jiné.`
            : `Pravá miska je těžší (${P} kg proti ${L} kg). Číslo ${x} řešením není. Zkus jiné.`}
      </p>
    </>
  );
}
