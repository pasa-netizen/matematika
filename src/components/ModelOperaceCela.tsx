import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import OsaCelych, { textCislo, type SipkaC } from './OsaCelych';
import { pravidloDvou, posun } from '../lib/cela-operace';
import { dilku } from '../lib/cela-cisla';

type Rezim = 'posun' | 'skoky' | 'rada';

const NAZVY: Record<Rezim, string> = {
  posun: 'Sčítání a odčítání',
  skoky: 'Násobení',
  rada: 'Proč − · − = +',
};
const NADPISY: Record<Rezim, string> = {
  posun: 'Sčítání a odčítání jako posun po ose',
  skoky: 'Násobení jako opakované přičítání',
  rada: 'Řada součinů: minus krát minus',
};

const zav = (n: number) => (n < 0 ? `(${n})` : String(n));

/**
 * Interaktivní model k tématu 2.11.
 * Posun: start na čísle a, přičíst kladné = doprava, přičíst záporné = doleva, odečíst = opačný směr.
 * Skoky: k · b jako k skoků délky b od nuly.
 * Řada: první činitel stojí, druhý se zmenšuje o 1, součin se mění pořád o stejné číslo i za nulou.
 */
export default function ModelOperaceCela({ vychozi = 'posun' }: { vychozi?: Rezim }) {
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
      {rezim === 'posun' ? <Posun /> : rezim === 'skoky' ? <Skoky /> : <Rada />}
      <style>{`
        .mo-volby { display: flex; flex-wrap: wrap; gap: 12px 16px; justify-content: center; align-items: center; margin-bottom: 8px; }
        .mo-volba { display: grid; justify-items: center; gap: 2px; border: 2px solid var(--b); border-radius: 12px; padding: 6px 10px; background: var(--bg); }
        .mo-volba-nazev { font-size: .8rem; font-weight: 700; color: var(--b); text-transform: uppercase; letter-spacing: .05em; }
        .seg.mo-op { display: inline-flex; width: auto; }
        .seg.mo-op button { min-width: 44px; min-height: 44px; padding: 4px 12px; font-size: 1.3rem; font-weight: 800; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.15rem; overflow-x: auto; overflow-y: hidden; }
        .mo-tabulka { margin: 8px auto 0; border-collapse: collapse; font-variant-numeric: tabular-nums; }
        .mo-tabulka td { padding: 4px 10px; text-align: right; border-bottom: 1px solid var(--line); }
        .mo-tabulka td.mo-zmena { color: var(--ink-3); font-size: .9rem; text-align: left; }
        .mo-tabulka tr.mo-zaporne td:not(.mo-zmena) { color: var(--accent); font-weight: 700; background: var(--accent-soft, transparent); }
        @media (max-width: 560px) {
          .mo-volby { gap: 8px; }
          .mo-tabulka td { padding: 4px 6px; }
        }
      `}</style>
    </div>
  );
}

function Volba({ nazev, hodnota, setHodnota, barva, min = -10, max = 10 }: { nazev: string; hodnota: number; setHodnota: (v: number) => void; barva: string; min?: number; max?: number }) {
  return (
    <div class="mo-volba" style={`--b:${barva}`}>
      <div class="mo-volba-nazev">{nazev}</div>
      <Stepper hodnota={hodnota} min={min} max={max} onZmena={setHodnota} popis={nazev} format={textCislo} />
    </div>
  );
}

const DESITKY = (m: number) => Array.from({ length: (2 * m) / 5 + 1 }, (_, i) => -m + 5 * i);

// ---------------------------------------------------------------------------
// Sčítání a odčítání: posun po ose

function Posun() {
  const [a, setA] = useState(-5);
  const [op, setOp] = useState<'+' | '-'>('+');
  const [b, setB] = useState(-3);
  const ps = posun(a, op, b);
  const v = ps.do;
  const zapis = `${a} ${op} ${zav(b)}`;
  let smer: string;
  if (b === 0) smer = `${op === '+' ? 'Přičíst' : 'Odečíst'} nulu znamená nikam se neposunout.`;
  else if (op === '+') smer = `Přičítáš ${b < 0 ? 'záporné' : 'kladné'} číslo, proto se posuneš o ${dilku(Math.abs(b))} ${b < 0 ? 'doleva' : 'doprava'}.`;
  else
    smer = `Odečítáš ${b < 0 ? 'záporné' : 'kladné'} číslo. Odečítání jde opačným směrem než přičítání, proto se posuneš o ${dilku(Math.abs(b))} ${b < 0 ? 'doprava' : 'doleva'}. Odečíst ${textCislo(b)} je totéž jako přičíst ${textCislo(-b)}.`;
  const sipky: SipkaC[] = b === 0 ? [] : [{ od: a, do: v, barva: 'var(--frac-b)', text: `${op} ${b < 0 ? `(${textCislo(b)})` : b}` }];
  const rovnice = op === '-' && b !== 0 ? `${zapis} = ${a} + ${zav(-b)} = ${v}` : `${zapis} = ${v}`;
  return (
    <>
      <div class="mo-volby">
        <Volba nazev="Začni na" hodnota={a} setHodnota={setA} barva="var(--frac-a)" />
        <div class="seg mo-op" role="group" aria-label="Operace">
          <button type="button" aria-pressed={op === '+'} onClick={() => setOp('+')} aria-label="sčítání">
            +
          </button>
          <button type="button" aria-pressed={op === '-'} onClick={() => setOp('-')} aria-label="odčítání">
            −
          </button>
        </div>
        <Volba nazev="Číslo" hodnota={b} setHodnota={setB} barva="var(--frac-b)" />
      </div>
      <OsaCelych
        od={-20}
        do={20}
        popsane={DESITKY(20)}
        body={[
          { hodnota: a, barva: 'var(--frac-a)', popisek: textCislo(a) },
          ...(b !== 0 ? [{ hodnota: v, barva: 'var(--frac-b)', popisek: textCislo(v) }] : []),
        ]}
        sipky={sipky}
        popis={`Číselná osa od −20 do 20. Start na ${textCislo(a)}, posun o ${Math.abs(ps.o)} ${ps.o < 0 ? 'doleva' : 'doprava'}, výsledek ${textCislo(v)}.`}
      />
      <p class="model-komentar">
        Začneš na čísle {textCislo(a)}. {smer}
      </p>
      <Tex t={rovnice} blok class="model-rovnice" />
      {b !== 0 && (
        <p class="model-komentar">
          <TextSMat text={pravidloDvou(a, op, b)} />
        </p>
      )}
    </>
  );
}

// ---------------------------------------------------------------------------
// Násobení: skoky stejné délky

function Skoky() {
  const [k, setK] = useState(3);
  const [b, setB] = useState(-4);
  const v = k * b;
  const sipky: SipkaC[] = Array.from({ length: k }, (_, i) => ({
    od: i * b,
    do: (i + 1) * b,
    barva: i % 2 ? 'var(--frac-a)' : 'var(--frac-b)',
    text: k <= 4 || Math.abs(b) >= 3 ? textCislo(b) : undefined,
    radek: 0,
  }));
  const soucet = Array.from({ length: k }, () => zav(b)).join(' + ');
  return (
    <>
      <div class="mo-volby">
        <Volba nazev="Kolikrát" hodnota={k} setHodnota={setK} barva="var(--frac-a)" min={1} max={5} />
        <Volba nazev="Skok" hodnota={b} setHodnota={setB} barva="var(--frac-b)" min={-6} max={6} />
      </div>
      <OsaCelych
        od={-30}
        do={30}
        popsane={[-30, -20, -10, 0, 10, 20, 30]}
        body={[{ hodnota: v, barva: 'var(--accent)', popisek: textCislo(v) }]}
        sipky={b === 0 ? [] : sipky}
        popis={`Číselná osa od −30 do 30. ${k} skoky o ${textCislo(b)} od nuly končí na ${textCislo(v)}.`}
      />
      <p class="model-komentar">
        <TextSMat
          text={`Součin $${k} \\cdot ${zav(b)}$ znamená ${k}krát přičíst ${textCislo(b)}. Začneš na nule a uděláš ${k} ${k === 1 ? 'skok' : k <= 4 ? 'skoky' : 'skoků'} ${b < 0 ? 'doleva' : b > 0 ? 'doprava' : 'nulové délky'}. ${b < 0 ? 'Kladné číslo krát záporné dá záporné číslo.' : ''} Násobení můžeš otočit: $${zav(b)} \\cdot ${k}$ je totéž.`}
        />
      </p>
      <Tex t={`${k} \\cdot ${zav(b)} = ${soucet} = ${v}`} blok class="model-rovnice" />
    </>
  );
}

// ---------------------------------------------------------------------------
// Řada součinů

function Rada() {
  const [a, setA] = useState(-2);
  const druhe = [3, 2, 1, 0, -1, -2, -3];
  return (
    <>
      <div class="mo-volby">
        <Volba nazev="První činitel" hodnota={a} setHodnota={(x) => setA(x === 0 ? (a < 0 ? 1 : -1) : x)} barva="var(--frac-a)" min={-5} max={5} />
      </div>
      <table class="mo-tabulka" aria-label={`Řada součinů čísla ${textCislo(a)} s čísly od 3 do −3`}>
        <tbody>
          {druhe.map((d, i) => (
            <tr key={d} class={d < 0 && a < 0 ? 'mo-zaporne' : ''}>
              <td>
                <Tex t={`${zav(a)} \\cdot ${zav(d)} = ${a * d || 0}`} />
              </td>
              <td class="mo-zmena">{i > 0 ? `${-a > 0 ? '+' : '−'}${Math.abs(a)}` : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p class="model-komentar">
        První činitel {textCislo(a)} zůstává, druhý se pokaždé zmenší o 1. Součin se proto pokaždé {a < 0 ? `zvětší o ${-a}` : `zmenší o ${a}`}. Když řada pokračuje i za nulou,
        {a < 0 ? ' vyjdou kladná čísla: záporné krát záporné je kladné.' : ' vyjdou záporná čísla: kladné krát záporné je záporné.'}
      </p>
      <p class="model-komentar">Pravidlo pro znaménko součinu i podílu: stejná znaménka dají plus, různá znaménka dají mínus.</p>
    </>
  );
}
