import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import CiselnaOsa from './CiselnaOsa';
import { nsd, tex, zkrat, zl, type Zlomek } from '../lib/zlomky';
import { rozvoj, texRozvoj } from '../lib/prevody';
import { porovnejZ } from '../lib/racionalni';

type Rezim = 'osa' | 'perioda';

const fmt = (v: number) => (v < 0 ? `−${-v}` : String(v));
const ZNAK = ['<', '=', '>'] as const;

/**
 * Interaktivní model k tématu 2.12.
 * Na ose: dva racionální čísla (i záporné zlomky), jejich desetinný zápis, absolutní hodnota a porovnání.
 * Periodická čísla: jak z devítek ve jmenovateli vznikne perioda (1/9 = 0,1̄, 45/99 = 0,4̄5̄).
 */
export default function ModelRacionalni({ vychozi = 'osa' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{rezim === 'osa' ? 'Racionální čísla na ose' : 'Periodická čísla a devítky'}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'osa'} onClick={() => setRezim('osa')}>
            Na ose
          </button>
          <button type="button" aria-pressed={rezim === 'perioda'} onClick={() => setRezim('perioda')}>
            Periodická čísla
          </button>
        </div>
      </div>
      {rezim === 'osa' ? <NaOse /> : <Perioda />}
      <style>{`
        .mr-volby { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; margin-bottom: 8px; }
        .mr-tabulka { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
        .mr-bunka { border: 1px solid var(--line); border-radius: 10px; padding: 8px 10px; overflow-x: auto; overflow-y: hidden; }
        .mr-bunka strong { display: block; font-size: .85rem; color: var(--ink-2); }
        .mr-a { border-color: var(--frac-a); }
        .mr-b { border-color: var(--frac-b); }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.15rem; overflow-x: auto; overflow-y: hidden; }
        .mr-cifry { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: center; margin-bottom: 8px; }
        .mr-cifry .volba-nazev { font-weight: 700; color: var(--ink-2); font-size: .9rem; }
        @media (max-width: 560px) { .mr-volby { gap: 8px; } .mr-tabulka { grid-template-columns: minmax(0, 1fr); } }
      `}</style>
    </div>
  );
}

function Volba({ c, j, setC, setJ, nazev, barva }: { c: number; j: number; setC: (v: number) => void; setJ: (v: number) => void; nazev: string; barva: string }) {
  return (
    <div class="volba-zlomku" style={`--b:${barva}`}>
      <div class="volba-nazev">{nazev}</div>
      <div class="volba-zlomek">
        <Stepper hodnota={c} min={-2 * j} max={2 * j} onZmena={setC} popis={`${nazev}, čitatel`} format={fmt} />
        <div class="volba-cara" />
        <Stepper
          hodnota={j}
          min={1}
          max={10}
          onZmena={(nj) => {
            setJ(nj);
            if (Math.abs(c) > 2 * nj) setC(Math.sign(c) * 2 * nj);
          }}
          popis={`${nazev}, jmenovatel`}
        />
      </div>
    </div>
  );
}

/** Desetinný zápis: konečné nebo periodické číslo. */
const desTex = (z: Zlomek) => texRozvoj(rozvoj(z));

function NaOse() {
  const [c1, setC1] = useState(-3);
  const [j1, setJ1] = useState(4);
  const [c2, setC2] = useState(-2);
  const [j2, setJ2] = useState(3);
  const a = zl(c1, j1);
  const b = zl(c2, j2);
  const znak = ZNAK[porovnejZ(a, b) + 1];
  const abs = (z: Zlomek) => zl(Math.abs(z.c), z.j);
  const za = zkrat(a);
  const zb = zkrat(b);
  let komentar: string;
  if (znak === '=') komentar = 'Obě čísla leží ve stejném bodě. Jsou to dva různé zápisy téhož racionálního čísla.';
  else if (a.c < 0 && b.c < 0) komentar = 'Obě čísla jsou záporná. Větší je to, které je blíž nule, tedy to s menší absolutní hodnotou.';
  else if (Math.sign(a.c) !== Math.sign(b.c)) komentar = 'Záporné číslo leží vlevo od nuly, a proto je menší než nula i než každé kladné číslo.';
  else komentar = 'Na číselné ose je větší to číslo, které leží víc vpravo.';
  return (
    <>
      <div class="mr-volby">
        <Volba c={c1} j={j1} setC={setC1} setJ={setJ1} nazev="Číslo A" barva="var(--frac-a)" />
        <Volba c={c2} j={j2} setC={setC2} setJ={setJ2} nazev="Číslo B" barva="var(--frac-b)" />
      </div>
      <CiselnaOsa
        od={-2}
        do={2}
        deleni={[
          { j: j1, barva: 'var(--frac-a)', nahore: true },
          { j: j2, barva: 'var(--frac-b)', nahore: false },
        ]}
        body={[
          { c: c1, j: j1, barva: 'var(--frac-a)', nahore: true },
          { c: c2, j: j2, barva: 'var(--frac-b)', nahore: false },
        ]}
        popis={`Číselná osa od −2 do 2. Číslo A je ${fmt(c1)}/${j1}, číslo B je ${fmt(c2)}/${j2}.`}
      />
      <div class="mr-tabulka">
        {[
          { n: 'A', z: a, zz: za, t: 'mr-a' },
          { n: 'B', z: b, zz: zb, t: 'mr-b' },
        ].map((x) => (
          <div class={`mr-bunka ${x.t}`} key={x.n}>
            <strong>Číslo {x.n}</strong>
            <Tex t={`${tex(x.z)}${nsd(x.z.c, x.z.j) > 1 ? ` = ${tex(x.zz)}` : ''} = ${desTex(x.z)}`} />
            <div>
              <Tex t={`\\left\\lvert ${tex(x.z)} \\right\\rvert = ${tex(abs(x.zz))} \\qquad -\\left(${tex(x.z)}\\right) = ${tex(zl(-x.zz.c, x.zz.j))}`} />
            </div>
          </div>
        ))}
      </div>
      <p class="model-komentar">{komentar}</p>
      <Tex t={`${tex(a)} ${znak} ${tex(b)}`} blok class="model-rovnice" />
      <p class="visually-hidden" aria-live="polite">
        Číslo A {znak === '<' ? 'je menší než' : znak === '>' ? 'je větší než' : 'se rovná'} číslu B.
      </p>
    </>
  );
}

const JMENOVATELE = [9, 99, 90, 990] as const;

function Perioda() {
  const [jm, setJm] = useState<(typeof JMENOVATELE)[number]>(9);
  const [d1, setD1] = useState(4);
  const [d2raw, setD2] = useState(5);
  const dve = jm === 99 || jm === 990;
  // perioda nesmí být nula
  const d2 = (!dve || d1 === 0) && d2raw === 0 ? 1 : d2raw;
  const posun = jm === 90 || jm === 990;
  const k = dve ? d1 * 10 + d2 : d2;
  const z = zl(k, jm);
  const zz = zkrat(z);
  const per = dve ? `${d1}${d2}` : `${d2}`;
  const zapis = `0{,}${posun ? '0' : ''}\\overline{${per}}`;
  const devitky = dve ? 99 : 9;
  const jedna = `0{,}\\overline{${dve ? '01' : '1'}}`;
  const kanon = desTex(z);
  return (
    <>
      <div class="seg" role="group" aria-label="Jmenovatel" style="margin: 0 auto 12px; width: fit-content;">
        {JMENOVATELE.map((x) => (
          <button key={x} type="button" aria-pressed={jm === x} onClick={() => setJm(x)}>
            {x}
          </button>
        ))}
      </div>
      <div class="mr-cifry">
        <span class="volba-nazev">Perioda:</span>
        {dve && <Stepper hodnota={d1} min={0} max={9} onZmena={setD1} popis="první číslice periody" />}
        <Stepper hodnota={d2} min={dve && d1 === 0 ? 1 : dve ? 0 : 1} max={9} onZmena={setD2} popis={dve ? 'druhá číslice periody' : 'číslice periody'} />
      </div>
      <Tex t={`\\frac{${k}}{${jm}} = ${zapis}`} blok class="model-rovnice" />
      <p class="model-komentar">
        Vyděl si to: <Tex t={`1 : ${devitky} = ${jedna}`} />, protože při dělení vychází pořád stejný zbytek 1. Číslo s periodou {per} je {k}krát větší:{' '}
        <Tex t={`\\frac{${k}}{${devitky}} = ${k} \\cdot ${jedna} = 0{,}\\overline{${per}}`} />. Do čitatele tedy napíšeš periodu, do jmenovatele {dve ? 'dvě devítky' : 'jednu devítku'}, protože perioda má{' '}
        {dve ? 'dvě číslice' : 'jednu číslici'}.
      </p>
      {posun && (
        <p class="model-komentar">
          Nula ve jmenovateli dělí číslo deseti: perioda se posune o jedno místo doprava a za čárkou vznikne nula. <Tex t={`\\frac{${k}}{${jm}} = \\frac{${k}}{${devitky}} : 10`} />.
        </p>
      )}
      {nsd(z.c, z.j) > 1 && (
        <p class="model-komentar">
          Zlomek jde zkrátit: <Tex t={`\\frac{${k}}{${jm}} = ${tex(zz)}`} />.{' '}
          {zz.j === 1 ? (
            <>
              Vyšlo celé číslo. Periodické číslo s periodou z devítek je jen jiný zápis čísla <Tex t={tex(zz)} />.
            </>
          ) : kanon !== zapis ? (
            <>
              Perioda se dá zapsat i kratší: <Tex t={`${zapis} = ${kanon}`} />.
            </>
          ) : null}
        </p>
      )}
    </>
  );
}
