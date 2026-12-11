import { Fragment } from 'preact';
import { useState } from 'preact/hooks';
import Tex from './Tex';
import Dilky, { BARVY_CASTI } from './Dilky';
import { delR, kratR, r, rozvoj, texR, textR, type R } from '../lib/mocniny-deseti';
import { zaokrouhli } from '../lib/jednotky';

type Rezim = 'dilky' | 'meritko';

const NAZVY: Record<Rezim, string> = {
  dilky: 'Dílky: rozdělení celku v poměru',
  meritko: 'Měřítko: mapa a skutečnost',
};

/**
 * Interaktivní model k tématu 2.45. Dílky: posuvníky nastaví členy poměru a celek, model rozdělí
 * celek na stejné dílky a spočítá části; rozšíření poměru ukáže, že se části nezmění.
 * Měřítko: vybere se měřítko mapy a délka na mapě, model nakreslí úsečku s grafickým měřítkem
 * a převede délku na skutečnou vzdálenost.
 */
export default function ModelPomer({ vychozi = 'dilky' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'dilky'} onClick={() => setRezim('dilky')}>
            Dílky
          </button>
          <button type="button" aria-pressed={rezim === 'meritko'} onClick={() => setRezim('meritko')}>
            Měřítko
          </button>
        </div>
      </div>
      {rezim === 'dilky' ? <ModelDilky /> : <ModelMeritko />}
      <style>{`
        .mp-posuvniky { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 480px; margin: 0 auto 8px; }
        .mp-posuvniky label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mp-posuvniky input[type=range] { width: 100%; min-width: 0; }
        .mp-hodnota { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 3.5em; text-align: right; }
        .mp-radek { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; justify-content: center; margin: 6px 0; }
        .mp-vypocet { list-style: none; padding: 0; margin: 8px auto 0; max-width: 520px; }
        .mp-vypocet li { padding: 4px 0; border-bottom: 1px solid var(--line); overflow-x: auto; overflow-y: hidden; }
        .mp-barva { display: inline-block; width: 12px; height: 12px; border-radius: 3px; border: 1px solid var(--ink); margin-right: 6px; vertical-align: -1px; }
        .mp-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mp-mapa { display: block; width: 100%; max-width: 560px; height: auto; margin: 4px auto; overflow: visible; }
        .mp-mapa text { font-family: var(--font); }
        .mp-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 36px; }
        .mp-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mp-vysledek { text-align: center; font-size: 1.05rem; margin: 6px 0 0; overflow-x: auto; overflow-y: hidden; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

function ModelDilky() {
  const [cleny, setCleny] = useState<number[]>([3, 5]);
  const [celek, setCelek] = useState(56);
  const [nasobek, setNasobek] = useState(1);
  const pouzite = cleny.map((c) => c * nasobek);
  const soucet = pouzite.reduce((a, b) => a + b, 0);
  const dilek = delR(r(celek), r(soucet));
  const casti = pouzite.map((c) => kratR(r(c), dilek));
  const t = (x: R) => (rozvoj(x) ? textR(x) : `asi ${textR(zaokrouhli(x, 2))}`);
  const tex = (x: R) => (rozvoj(x) ? texR(x) : `${texR(x)} \\doteq ${texR(zaokrouhli(x, 2))}`);
  const nastav = (i: number, v: number) => setCleny(cleny.map((c, j) => (j === i ? v : c)));
  return (
    <>
      <div class="mp-posuvniky">
        {cleny.map((c, i) => (
          <Fragment key={i}>
            <label for={`mp-c${i}`}>{i + 1}. člen</label>
            <input id={`mp-c${i}`} type="range" min={1} max={9} value={c} onInput={(e) => nastav(i, Number((e.target as HTMLInputElement).value))} />
            <span class="mp-hodnota">{c}</span>
          </Fragment>
        ))}
        <label for="mp-celek">Celek</label>
        <input id="mp-celek" type="range" min={1} max={240} value={celek} onInput={(e) => setCelek(Number((e.target as HTMLInputElement).value))} />
        <span class="mp-hodnota">{celek}</span>
      </div>
      <div class="mp-radek">
        <button type="button" class="btn btn-ghost" onClick={() => setCleny(cleny.length === 2 ? [...cleny, 2] : cleny.slice(0, 2))}>
          {cleny.length === 2 ? '+ třetí člen' : '− třetí člen'}
        </button>
        <div class="seg" role="group" aria-label="Rozšíření poměru">
          {[1, 2, 3].map((k) => (
            <button key={k} type="button" aria-pressed={nasobek === k} onClick={() => setNasobek(k)}>
              {k === 1 ? 'poměr' : `rozšířený ${k}×`}
            </button>
          ))}
        </div>
      </div>
      <Dilky d={{ cleny: pouzite, celek: String(celek), dilek: t(dilek) }} ukazDilek />
      <ul class="mp-vypocet" aria-live="polite">
        <li>
          Poměr <Tex t={pouzite.join(' : ')} />, dílků je <Tex t={`${pouzite.join(' + ')} = ${soucet}`} />.
        </li>
        <li>
          Jeden dílek: <Tex t={`${celek} : ${soucet} = ${tex(dilek)}`} />
        </li>
        {pouzite.map((c, i) => (
          <li key={i}>
            <span class="mp-barva" style={{ background: BARVY_CASTI[i] }} aria-hidden="true" />
            {i + 1}. část: <Tex t={`${c} \\cdot ${rozvoj(dilek) ? tex(dilek) : `\\frac{${celek}}{${soucet}}`} = ${tex(casti[i])}`} />
          </li>
        ))}
      </ul>
      <p class="mp-komentar">
        {nasobek > 1
          ? `Rozšířený poměr ${pouzite.join(' : ')} má ${nasobek}krát víc dílků, ale každý dílek je ${nasobek}krát menší. Části vyšly stejně jako u poměru ${cleny.join(' : ')}: rozšířením se poměr nemění.`
          : 'Zkus poměr rozšířit. Dílků bude víc, ale části zůstanou stejné. Zkus taky celek, který nejde rozdělit beze zbytku: dílek pak vyjde desetinné nebo periodické číslo.'}
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

const MERITKA = [100, 1000, 10000, 25000, 50000, 100000, 1000000];

/** Délka v cm převedená na nejvhodnější jednotku: 350 cm → 3,5 m, 125 000 cm → 1,25 km. */
function hezky(cm: R): { t: string; tex: string } {
  const cislo = (x: R) => textR(x);
  let x: R;
  let j: string;
  if (cm.c < 100n * cm.j) [x, j] = [cm, 'cm'];
  else if (cm.c < 100000n * cm.j) [x, j] = [delR(cm, r(100)), 'm'];
  else [x, j] = [delR(cm, r(100000)), 'km'];
  const t = `${cislo(x)} ${j}`;
  return { t, tex: `${texR(x)}\\ \\text{${j}}` };
}

function ModelMeritko() {
  const [m, setM] = useState(50000);
  const [delka, setDelka] = useState(8); // v půlcentimetrech
  const cm = r(delka, 2);
  const skut = kratR(cm, r(m));
  const W = 360;
  const L = 10;
  const PX = 22; // px na 1 cm
  const xKonec = L + (delka / 2) * PX;
  const usekMer = [0, 1, 2, 3, 4];
  return (
    <>
      <div class="mp-radek" role="group" aria-label="Měřítko">
        {MERITKA.map((x) => (
          <button key={x} type="button" class="chip mp-chip" aria-pressed={m === x} onClick={() => setM(x)}>
            1 : {textR(r(x))}
          </button>
        ))}
      </div>
      <div class="mp-posuvniky">
        <label for="mp-delka">Na mapě</label>
        <input id="mp-delka" type="range" min={1} max={30} value={delka} onInput={(e) => setDelka(Number((e.target as HTMLInputElement).value))} />
        <span class="mp-hodnota">{textR(cm)} cm</span>
      </div>
      <svg class="mp-mapa" viewBox={`0 0 ${W} 120`} role="img" aria-label={`Úsečka dlouhá ${textR(cm)} cm na mapě v měřítku 1 : ${textR(r(m))}, ve skutečnosti ${hezky(skut).t}. Pod ní grafické měřítko.`}>
        {/* trasa na mapě */}
        <circle cx={L} cy={26} r={5} fill="var(--frac-a)" />
        <circle cx={xKonec} cy={26} r={5} fill="var(--frac-a)" />
        <line x1={L} x2={xKonec} y1={26} y2={26} stroke="var(--frac-a)" stroke-width={4} stroke-linecap="round" />
        <text x={(L + xKonec) / 2} y={14} text-anchor="middle" font-size="13" fill="var(--ink)">
          {textR(cm)} cm na mapě
        </text>
        {/* pravítko */}
        <line x1={L} x2={L + 15 * PX} y1={48} y2={48} stroke="var(--ink-3)" stroke-width={1} />
        {Array.from({ length: 31 }, (_, i) => (
          <line key={i} x1={L + (i / 2) * PX} x2={L + (i / 2) * PX} y1={48} y2={i % 2 ? 53 : 57} stroke="var(--ink-3)" stroke-width={1} />
        ))}
        {[0, 5, 10, 15].map((i) => (
          <text key={i} x={L + i * PX} y={68} text-anchor="middle" font-size="10" fill="var(--ink-3)">
            {i} cm
          </text>
        ))}
        {/* grafické měřítko */}
        {usekMer.slice(0, -1).map((i) => (
          <rect key={i} x={L + i * PX * 2} y={84} width={PX * 2} height={7} fill={i % 2 ? 'var(--bg-elev)' : 'var(--ink)'} stroke="var(--ink)" stroke-width={1} />
        ))}
        {usekMer.map((i) => (
          <text key={i} x={L + i * PX * 2} y={106} text-anchor="middle" font-size="10" fill="var(--ink)">
            {i === 0 ? '0' : hezky(kratR(r(2 * i), r(m))).t}
          </text>
        ))}
        <text x={L + 8 * PX + 10} y={91} font-size="10" fill="var(--ink-3)">
          grafické měřítko
        </text>
      </svg>
      <p class="mp-vysledek" aria-live="polite">
        <Tex t={`${texR(cm)}\\ \\text{cm} \\cdot ${texR(r(m))} = ${texR(skut)}\\ \\text{cm}${hezky(skut).tex.endsWith('{cm}') ? '' : ` = ${hezky(skut).tex}`}`} />
      </p>
      <p class="mp-komentar">
        Měřítko 1 : {textR(r(m))} znamená, že 1 cm na mapě je {textR(r(m))} cm, tedy {hezky(r(m)).t} ve skutečnosti. Čím větší je číslo za dvojtečkou, tím menší je obraz a tím větší území se na mapu vejde. Grafické
        měřítko se při zvětšení nebo zmenšení mapy (třeba na kopírce) zvětší stejně jako mapa, a tak platí pořád.
      </p>
    </>
  );
}
