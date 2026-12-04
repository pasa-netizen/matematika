import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import OsaCelych, { textCislo } from './OsaCelych';
import { absT, cislo, porovnejPostup, vzdalenost } from '../lib/cela-cisla';

type Rezim = 'teplomer' | 'opacne' | 'porovnani';

const NAZVY: Record<Rezim, string> = {
  teplomer: 'Teploměr',
  opacne: 'Opačné číslo',
  porovnani: 'Porovnání',
};
const NADPISY: Record<Rezim, string> = {
  teplomer: 'Teploty na teploměru',
  opacne: 'Opačné číslo a absolutní hodnota',
  porovnani: 'Porovnání dvou celých čísel',
};

/**
 * Interaktivní model k tématu 2.10.
 * Teploměr: svislá číselná osa, dvě teploty a jejich rozdíl.
 * Opačné číslo: bod a jeho obraz na druhé straně nuly, obě vzdálenosti od nuly.
 * Porovnání: dva body na ose, který je víc vpravo, a jejich vzdálenost.
 */
export default function ModelCelaCisla({ vychozi = 'teplomer' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NADPISY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          {(Object.keys(NAZVY) as Rezim[]).map((r) => (
            <button key={r} type="button" aria-pressed={rezim === r} onClick={() => setRezim(r)}>
              {NAZVY[r]}
            </button>
          ))}
        </div>
      </div>
      {rezim === 'teplomer' ? <Teplomer /> : rezim === 'opacne' ? <Opacne /> : <Porovnani />}
      <style>{`
        .mc-volby { display: flex; flex-wrap: wrap; gap: 12px 20px; justify-content: center; margin-bottom: 8px; }
        .mc-volba { display: grid; justify-items: center; gap: 2px; border: 2px solid var(--b); border-radius: 12px; padding: 6px 10px; background: var(--bg); }
        .mc-volba-nazev { font-size: .8rem; font-weight: 700; color: var(--b); text-transform: uppercase; letter-spacing: .05em; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.15rem; overflow-x: auto; overflow-y: hidden; }
        .mc-tip { font-size: .85rem; color: var(--ink-3); text-align: center; margin: 0; }
        .mc-teplomer { display: grid; grid-template-columns: minmax(0, 200px) minmax(0, 1fr); gap: 16px; align-items: center; }
        .mc-teplomer svg { width: 100%; height: auto; display: block; overflow: visible; }
        @media (max-width: 560px) {
          .mc-volby { gap: 8px; }
          .mc-teplomer { grid-template-columns: minmax(0, 1fr); }
          .mc-teplomer svg { max-width: 190px; margin: 0 auto; }
        }
      `}</style>
    </div>
  );
}

function Volba({ nazev, hodnota, setHodnota, barva, min = -10, max = 10 }: { nazev: string; hodnota: number; setHodnota: (v: number) => void; barva: string; min?: number; max?: number }) {
  return (
    <div class="mc-volba" style={`--b:${barva}`}>
      <div class="mc-volba-nazev">{nazev}</div>
      <Stepper hodnota={hodnota} min={min} max={max} onZmena={setHodnota} popis={nazev} format={textCislo} />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Teploměr

function Teplomer() {
  const [rano, setRano] = useState(-6);
  const [odpo, setOdpo] = useState(3);
  const MIN = -20;
  const MAX = 20;
  const TOP = 16;
  const LEN = 300;
  const y = (t: number) => TOP + ((MAX - t) / (MAX - MIN)) * LEN;
  const X = 70;
  const d = vzdalenost(rano, odpo);
  const zmena = odpo > rano ? 'oteplilo' : 'ochladilo';
  const ticky = [];
  for (let t = MIN; t <= MAX; t++) {
    const velka = t % 5 === 0;
    ticky.push(<line key={`t${t}`} x1={X + 12} x2={X + 12 + (velka ? 14 : 7)} y1={y(t)} y2={y(t)} stroke="var(--ink)" stroke-width={t === 0 ? 3 : velka ? 1.8 : 1} />);
    if (velka)
      ticky.push(
        <text key={`p${t}`} x={X + 46} y={y(t) + 5} text-anchor="middle" font-size="14" font-weight={t === 0 ? 800 : 600} fill="var(--ink)">
          {textCislo(t)}
        </text>,
      );
  }
  const znacka = (t: number, barva: string, text: string) => (
    <g fill={barva}>
      <path d={`M ${X - 14} ${y(t)} l -10 -7 l 0 14 z`} />
      <text x={X - 28} y={y(t) + 5} text-anchor="end" font-size="13" font-weight="800">
        {text}
      </text>
    </g>
  );
  let komentar: string;
  let rovnice: string;
  if (d === 0) {
    komentar = 'Teplota se nezměnila.';
    rovnice = `${rano} = ${odpo}`;
  } else if (rano < 0 && odpo > 0) {
    komentar = `Teplota stoupla z ${textCislo(rano)} °C na nulu, to je ${-rano} °C, a pak z nuly na ${odpo} °C. Celkem se oteplilo o $${-rano} + ${odpo} = ${d}$ °C.`;
    rovnice = `${absT(rano)} + ${absT(odpo)} = ${-rano} + ${odpo} = ${d}`;
  } else if (rano > 0 && odpo < 0) {
    komentar = `Teplota klesla z ${rano} °C na nulu, to je ${rano} °C, a pak pod nulu na ${textCislo(odpo)} °C, to je dalších ${-odpo} °C. Celkem se ochladilo o $${rano} + ${-odpo} = ${d}$ °C.`;
    rovnice = `${absT(rano)} + ${absT(odpo)} = ${rano} + ${-odpo} = ${d}`;
  } else {
    const dal = Math.abs(rano) > Math.abs(odpo) ? rano : odpo;
    const bliz = dal === rano ? odpo : rano;
    komentar = `Obě teploty jsou na stejné straně od nuly. Na stupnici je mezi nimi ${d} ${d === 1 ? 'dílek' : d <= 4 ? 'dílky' : 'dílků'}: ${zmena} se o ${d} °C.`;
    rovnice = `${absT(dal)} - ${absT(bliz)} = ${Math.abs(dal)} - ${Math.abs(bliz)} = ${d}`;
  }
  const znak = rano < odpo ? '<' : rano > odpo ? '>' : '=';
  return (
    <>
      <div class="mc-volby">
        <Volba nazev="Ráno" hodnota={rano} setHodnota={setRano} barva="var(--frac-a)" min={MIN} max={MAX} />
        <Volba nazev="Odpoledne" hodnota={odpo} setHodnota={setOdpo} barva="var(--frac-b)" min={MIN} max={MAX} />
      </div>
      <div class="mc-teplomer">
        <svg viewBox={`0 0 170 ${TOP + LEN + 44}`} role="img" aria-label={`Teploměr od ${MIN} do ${MAX} stupňů. Ráno ${rano} °C, odpoledne ${odpo} °C.`}>
          <rect x={X - 8} y={TOP - 10} width="16" height={LEN + 18} rx="8" fill="var(--bg-sunk)" stroke="var(--line-strong)" stroke-width="2" />
          <circle cx={X} cy={TOP + LEN + 20} r="15" fill="var(--bad)" stroke="var(--line-strong)" stroke-width="2" />
          <rect x={X - 4} y={y(odpo)} width="8" height={TOP + LEN + 10 - y(odpo)} fill="var(--bad)" />
          {ticky}
          {znacka(rano, 'var(--frac-a)', 'ráno')}
          {znacka(odpo, 'var(--frac-b)', 'odpol.')}
          <text x={X + 14} y={TOP + LEN + 40} font-size="12" fill="var(--ink-3)">
            °C
          </text>
        </svg>
        <div>
          <p class="model-komentar">
            Teploměr je svislá číselná osa. Nula je teplota, při které mrzne voda. Nad nulou jsou kladná čísla, pod nulou záporná. Vyšší teplota je na
            stupnici výš, proto je větší.
          </p>
          <Tex t={`${rano} ${znak} ${odpo}`} blok class="model-rovnice" />
          <p class="model-komentar">
            <TextSMat text={komentar} />
          </p>
          <Tex t={rovnice} blok class="model-rovnice" />
        </div>
      </div>
    </>
  );
}

// ---------------------------------------------------------------------------
// Opačné číslo a absolutní hodnota

function Opacne() {
  const [a, setA] = useState(-6);
  const abs = Math.abs(a);
  const strana = (n: number) => (n < 0 ? 'vlevo' : 'vpravo');
  return (
    <>
      <div class="mc-volby">
        <Volba nazev="Číslo" hodnota={a} setHodnota={setA} barva="var(--frac-a)" />
      </div>
      <OsaCelych
        od={-10}
        do={10}
        popsane="sude"
        body={a === 0 ? [{ hodnota: 0, barva: 'var(--frac-a)' }] : [{ hodnota: a, barva: 'var(--frac-a)' }, { hodnota: -a, barva: 'var(--frac-b)' }]}
        useky={
          a === 0
            ? []
            : [
                { od: a, do: 0, barva: 'var(--frac-a)', text: `vzdálenost ${abs}` },
                { od: 0, do: -a, barva: 'var(--frac-b)', text: `vzdálenost ${abs}` },
              ]
        }
        popis={`Číselná osa od −10 do 10. Číslo ${textCislo(a)} a opačné číslo ${textCislo(-a)}.`}
        onKlik={setA}
        popisStran
      />
      <p class="mc-tip">Klikni na osu, nebo měň číslo tlačítky.</p>
      <p class="model-komentar">
        {a === 0
          ? 'Nula leží přímo na nule. Opačné číslo k nule je zase nula a její absolutní hodnota je 0.'
          : `Číslo ${textCislo(a)} leží ${abs} ${abs === 1 ? 'dílek' : abs <= 4 ? 'dílky' : 'dílků'} ${strana(a)} od nuly. Opačné číslo ${textCislo(-a)} leží stejně daleko ${strana(-a)}. Liší se jen znaménkem. Vzdálenost od nuly je u obou stejná: to je absolutní hodnota.`}
      </p>
      <Tex t={a === 0 ? '-0 = 0 \\qquad \\lvert 0 \\rvert = 0' : `-(${a}) = ${-a} \\qquad ${absT(a)} = ${absT(-a)} = ${abs}`} blok class="model-rovnice" />
    </>
  );
}

// ---------------------------------------------------------------------------
// Porovnání

function Porovnani() {
  const [a, setA] = useState(-7);
  const [b, setB] = useState(-3);
  const res = porovnejPostup(cislo(a), cislo(b));
  const d = vzdalenost(a, b);
  return (
    <>
      <div class="mc-volby">
        <Volba nazev="Číslo A" hodnota={a} setHodnota={setA} barva="var(--frac-a)" />
        <Volba nazev="Číslo B" hodnota={b} setHodnota={setB} barva="var(--frac-b)" />
      </div>
      <OsaCelych
        od={-10}
        do={10}
        popsane="sude"
        body={[
          { hodnota: a, barva: 'var(--frac-a)', popisek: 'A' },
          { hodnota: b, barva: 'var(--frac-b)', popisek: a === b ? 'A = B' : 'B' },
        ]}
        useky={d ? [{ od: a, do: b, barva: 'var(--ink-2)', text: `vzdálenost ${d}` }] : []}
        popis={`Číselná osa od −10 do 10. A = ${textCislo(a)}, B = ${textCislo(b)}.`}
        onKlik={(v) => (Math.abs(v - a) <= Math.abs(v - b) ? setA(v) : setB(v))}
      />
      <p class="mc-tip">Klikni na osu: posune se bližší bod.</p>
      <p class="model-komentar">
        {a === b ? 'Oba body leží na stejném místě.' : `Víc vpravo leží ${a > b ? 'A' : 'B'}, proto je větší.`} <TextSMat text={res.kroky[0].popis} />
      </p>
      <Tex t={`${a} ${res.znak} ${b}`} blok class="model-rovnice" />
    </>
  );
}
