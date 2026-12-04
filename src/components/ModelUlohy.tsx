import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import Prouzek from './Prouzek';
import { odecti, tex, zl } from '../lib/zlomky';
import { vynasob } from '../lib/zlomky-nasobeni';

type Rezim = 'cast' | 'celek' | 'zbytek';

const barvaA = { barva: 'var(--frac-a)', svetla: 'var(--frac-a-soft)' };
const barvaB = { barva: 'var(--frac-b)', svetla: 'var(--frac-b-soft)' };

/** 1 dílek, 2–4 dílky, 5+ dílků */
const dilky = (n: number) => `${n} ${n === 1 ? 'dílek' : n >= 2 && n <= 4 ? 'dílky' : 'dílků'}`;

const REZIMY: { id: Rezim; nazev: string; titulek: string }[] = [
  { id: 'cast', nazev: 'Část z celku', titulek: 'Kolik je část z celku' },
  { id: 'celek', nazev: 'Celek z části', titulek: 'Jak velký je celek, když znám část' },
  { id: 'zbytek', nazev: 'Část ze zbytku', titulek: 'Část ze zbytku, ne z celku' },
];

/**
 * Proužkový (úsečkový) model ke slovním úlohám se zlomky: celek rozdělený na stejné dílky.
 * Ukazuje, jak z celku spočítat část, z části celek a proč se část ze zbytku liší od části z celku.
 */
export default function ModelUlohy({ vychozi = 'cast' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  const r = REZIMY.find((x) => x.id === rezim)!;
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{r.titulek}</h3>
        </div>
        <div class="seg" role="group" aria-label="Typ úlohy">
          {REZIMY.map((x) => (
            <button key={x.id} type="button" aria-pressed={rezim === x.id} onClick={() => setRezim(x.id)}>
              {x.nazev}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'zbytek' ? <Zbytek /> : <CastCelek hledamCelek={rezim === 'celek'} key={rezim} />}
      <style>{`
        .mu-volby { display: flex; flex-wrap: wrap; gap: 16px; align-items: stretch; justify-content: center; margin-bottom: 16px; }
        .mu-pole { display: grid; align-content: center; justify-items: center; gap: 6px; }
        .mu-stitky { display: grid; margin-bottom: 4px; }
        .mu-stitky span { text-align: center; font-weight: 700; font-size: .95rem; font-variant-numeric: tabular-nums; min-width: 0; overflow: hidden; }
        .mu-stitky .mu-a { color: var(--frac-a); }
        .mu-stitky .mu-otaznik { color: var(--ink-3); }
        .mu-zavorka { display: flex; justify-content: space-between; gap: 8px; margin-top: 6px; font-size: .9rem; color: var(--ink-2); }
        .mu-zavorka strong { color: var(--frac-a); }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; overflow-x: auto; overflow-y: hidden; }
        .mu-legenda { display: flex; flex-wrap: wrap; gap: 8px 16px; justify-content: center; font-size: .9rem; color: var(--ink-2); margin-top: 8px; }
        .mu-vzorek { display: inline-block; width: 14px; height: 14px; border-radius: 3px; margin-right: 6px; vertical-align: -2px; background: var(--c); border: 1px solid var(--ink-3); }
        @media (max-width: 560px) {
          .mu-volby { gap: 8px; }
          .mu-stitky span { font-size: .8rem; }
        }
      `}</style>
    </div>
  );
}

function VolbaZlomku(props: { nazev: string; barva: string; c: number; j: number; jMax: number; setC: (v: number) => void; setJ: (v: number) => void }) {
  return (
    <div class="volba-zlomku" style={`--b:${props.barva}`}>
      <div class="volba-nazev">{props.nazev}</div>
      <div class="volba-zlomek">
        <Stepper hodnota={props.c} min={1} max={props.j - 1} onZmena={props.setC} popis={`${props.nazev}: čitatel`} />
        <div class="volba-cara" />
        <Stepper
          hodnota={props.j}
          min={2}
          max={props.jMax}
          onZmena={(v) => {
            props.setJ(v);
            if (props.c >= v) props.setC(v - 1);
          }}
          popis={`${props.nazev}: jmenovatel`}
        />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Část z celku a celek z části: jeden proužek, nad každým dílkem jeho hodnota

function CastCelek({ hledamCelek }: { hledamCelek: boolean }) {
  const [c, setC] = useState(3);
  const [j, setJ] = useState(4);
  const [d, setD] = useState(12);
  const [odhalit, setOdhalit] = useState(false);

  const celek = j * d;
  const cast = c * d;
  const zmen = <T,>(f: (v: T) => void) => (v: T) => (f(v), setOdhalit(false));

  const ukaz = !hledamCelek || odhalit;
  const stitky = Array.from({ length: j }, (_, i) => {
    const obarveny = i < c;
    if (hledamCelek && !ukaz) return <span key={i} class={obarveny ? 'mu-a' : 'mu-otaznik'}>?</span>;
    return (
      <span key={i} class={obarveny ? 'mu-a' : ''}>
        {d}
      </span>
    );
  });

  return (
    <>
      <div class="mu-volby">
        <VolbaZlomku nazev="Zlomek" barva="var(--frac-a)" c={c} j={j} jMax={10} setC={zmen(setC)} setJ={zmen(setJ)} />
        <div class="volba-zlomku mu-pole" style="--b:var(--ink-2)">
          <div class="volba-nazev">{hledamCelek ? 'Známá část' : 'Celek'}</div>
          <Stepper
            hodnota={d}
            min={1}
            max={50}
            onZmena={zmen(setD)}
            popis={hledamCelek ? 'Známá část' : 'Celek'}
            format={(v) => String(hledamCelek ? c * v : j * v)}
          />
        </div>
      </div>

      <div class="mu-stitky" style={`grid-template-columns: repeat(${j}, 1fr)`} aria-hidden="true">
        {stitky}
      </div>
      <Prouzek
        dilu={j}
        useky={[{ pocet: c, ...barvaA }]}
        popis={`Celek rozdělený na ${dilky(j)}, obarveny ${dilky(c)}. ${ukaz ? `Jeden dílek je ${d}.` : ''}`}
      />
      <div class="mu-zavorka">
        <span>
          <strong>
            <Tex t={`\\frac{${c}}{${j}}`} /> = {ukaz || hledamCelek ? cast : '?'}
          </strong>
        </span>
        <span>celek = {hledamCelek && !ukaz ? '?' : celek}</span>
      </div>

      {hledamCelek ? (
        <>
          <p class="model-komentar">
            Víš, že {dilky(c)} (modře) dávají dohromady {cast}. Kolik je jeden dílek? A kolik je celý proužek, když má {dilky(j)}?
          </p>
          {!odhalit ? (
            <button type="button" class="btn btn-primary" style="margin-top:12px" onClick={() => setOdhalit(true)}>
              Ukázat řešení
            </button>
          ) : (
            <>
              <p class="model-komentar">
                Jeden dílek dostaneš, když známou část vydělíš počtem jejích dílků (čitatelem). Celek má tolik dílků, kolik je ve jmenovateli.
              </p>
              <Tex t={`${cast} : ${c} = ${d} \\qquad ${j} \\cdot ${d} = ${celek}`} blok class="model-rovnice" />
            </>
          )}
        </>
      ) : (
        <>
          <p class="model-komentar">
            Celek {celek} rozdělíš na {dilky(j)}, takže jeden dílek je {celek} : {j} = {d}. Modrých dílků je {c}, to je {c} · {d} = {cast}.
          </p>
          <Tex t={`\\frac{${c}}{${j}} \\text{ z } ${celek} = ${celek} : ${j} \\cdot ${c} = ${cast}`} blok class="model-rovnice" />
        </>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Část ze zbytku

function Zbytek() {
  const [a, setA] = useState(2);
  const [b, setB] = useState(5);
  const [c, setC] = useState(1);
  const [d, setD] = useState(3);

  const prvni = zl(a, b);
  const zbytek1 = odecti(zl(1), prvni);
  const druha = vynasob(zl(c, d), zbytek1);
  const zustalo = odecti(zbytek1, druha);
  const N = b * d;
  const nDruha = c * (b - a);

  return (
    <>
      <div class="mu-volby">
        <VolbaZlomku nazev="Nejdřív z celku" barva="var(--frac-a)" c={a} j={b} jMax={6} setC={setA} setJ={setB} />
        <VolbaZlomku nazev="Pak ze zbytku" barva="var(--frac-b)" c={c} j={d} jMax={5} setC={setC} setJ={setD} />
      </div>
      <Prouzek
        dilu={N}
        hrube={b}
        useky={[
          { pocet: a * d, ...barvaA },
          { pocet: nDruha, ...barvaB },
        ]}
        popis={`Celek rozdělený na ${dilky(b)}. Modře ${a} z nich. Zbytek rozdělený na ${d} stejné části, z nich oranžově ${c}.`}
      />
      <div class="mu-legenda">
        <span>
          <span class="mu-vzorek" style="--c:var(--frac-a)" />
          první část: <Tex t={tex(prvni)} /> celku
        </span>
        <span>
          <span class="mu-vzorek" style="--c:var(--frac-b)" />
          druhá část: <Tex t={tex(druha)} /> celku
        </span>
        <span>
          <span class="mu-vzorek" style="--c:var(--bg-sunk)" />
          zůstalo: <Tex t={tex(zustalo)} /> celku
        </span>
      </div>
      <p class="model-komentar">
        Po první části zbylo <Tex t={tex(zbytek1)} /> celku (nebarevná část). Aby šel zbytek rozdělit na {d} stejné části, rozdělili jsme každý dílek na {d} menší
        (čárkovaně). Druhá část je <Tex t={`\\frac{${c}}{${d}}`} /> <strong>ze zbytku</strong>, proto je menší než <Tex t={`\\frac{${c}}{${d}}`} /> celého proužku.
      </p>
      <Tex
        t={`\\frac{${c}}{${d}} \\text{ z } ${tex(zbytek1)} = \\frac{${c}}{${d}} \\cdot ${tex(zbytek1)} = ${tex(druha)} \\qquad 1 - ${tex(prvni)} - ${tex(druha)} = ${tex(zustalo)}`}
        blok
        class="model-rovnice"
      />
      <p class="model-komentar">
          Kdybys druhou část počítal/a z celku, vzal/a bys <Tex t={`\\frac{${c}}{${d}}`} /> celého proužku. To je víc, než kolik opravdu zmizelo.
      </p>
    </>
  );
}
