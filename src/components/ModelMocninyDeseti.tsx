import { Fragment } from 'preact';
import { useState } from 'preact/hooks';
import Tex from './Tex';
import Stepper from './Stepper';
import { mocR, r, rozvoj, slovy, texR, texVed, textR, type R } from '../lib/mocniny-deseti';

type Rezim = 'zdvojovani' | 'carka';

const NAZVY: Record<Rezim, string> = {
  zdvojovani: 'Mocnina: násobení stejných činitelů',
  carka: 'Mocnina deseti posouvá desetinnou čárku',
};

/**
 * Interaktivní model k tématu 2.14. Zdvojování (skládání papíru): každé přeložení násobí počet
 * vrstev dvěma, po n přeloženích je 2ⁿ vrstev, mřížka 2ⁿ políček. Posun čárky: číslo a · 10ⁿ
 * zapsané po číslicích, kladný mocnitel posouvá čárku doprava, záporný doleva.
 */
export default function ModelMocninyDeseti({ vychozi = 'zdvojovani' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'zdvojovani'} onClick={() => setRezim('zdvojovani')}>
            Zdvojování
          </button>
          <button type="button" aria-pressed={rezim === 'carka'} onClick={() => setRezim('carka')}>
            Posun čárky
          </button>
        </div>
      </div>
      {rezim === 'zdvojovani' ? <Zdvojovani /> : <Carka />}
      <style>{`
        .mmd-volby { display: flex; flex-wrap: wrap; gap: 12px 20px; align-items: center; justify-content: center; margin-bottom: 12px; }
        .mmd-volba { display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--ink-2); }
        .mmd-svg { display: block; width: 100%; max-width: 300px; height: auto; margin: 0 auto; }
        .mmd-rovnice { font-size: 1.05rem; text-align: center; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mmd-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mmd-cislice { display: flex; justify-content: center; overflow-x: auto; padding: 4px 0 10px; }
        .mmd-radek { display: flex; align-items: flex-end; gap: 2px; font-family: var(--mono); font-size: 1.05rem; }
        .mmd-c { width: 22px; height: 32px; display: flex; align-items: center; justify-content: center; border: 1px solid var(--line-strong); border-radius: 4px; background: var(--bg-elev); color: var(--ink-3); flex: none; }
        .mmd-c.mmd-a { background: var(--frac-a-soft); border-color: var(--frac-a); color: var(--ink); font-weight: 700; }
        .mmd-carka { width: 8px; height: 32px; display: flex; align-items: flex-end; justify-content: center; color: var(--bad); font-weight: 800; font-size: 1.4rem; line-height: 1; flex: none; }
        .mmd-mezera { width: 4px; flex: none; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Zdvojovani() {
  const [zaklad, setZaklad] = useState<2 | 3>(2);
  const [n, setN] = useState(3);
  const max = zaklad === 2 ? 10 : 6;
  const k = Math.min(n, max);
  // mřížka zaklad^⌈k/2⌉ × zaklad^⌊k/2⌋: každé další násobení zdvojí (ztrojí) střídavě šířku a výšku
  const sloupce = zaklad ** Math.ceil(k / 2);
  const radky = zaklad ** Math.floor(k / 2);
  const W = 280;
  const u = W / Math.max(sloupce, radky);
  const sirka = sloupce * u;
  const vyska = radky * u;
  const pocet = zaklad ** k;
  const bunky = [];
  if (pocet <= 1024) {
    for (let i = 0; i < radky; i++) {
      for (let j = 0; j < sloupce; j++) {
        // poslední přidaná polovina (třetina) jinou barvou
        const nove = k > 0 && (k % 2 === 1 ? j >= sloupce / zaklad : i >= radky / zaklad);
        bunky.push(<rect key={`${i}-${j}`} x={10 + j * u} y={10 + i * u} width={u} height={u} fill={nove ? 'var(--frac-b-soft)' : 'var(--frac-a-soft)'} stroke={nove ? 'var(--frac-b)' : 'var(--frac-a)'} stroke-width={u < 10 ? 0.4 : 1} />);
      }
    }
  }
  const soucin = k === 1 ? `${zaklad}^1 = ${zaklad}` : `${zaklad}^{${k}} = ${k <= 8 ? Array.from({ length: k }, () => zaklad).join(' \\cdot ') : `\\underbrace{${zaklad} \\cdot ${zaklad} \\cdot \\ldots \\cdot ${zaklad}}_{${k}\\times}`} = ${texR(r(pocet))}`;
  return (
    <>
      <div class="mmd-volby">
        <div class="seg" role="group" aria-label="Základ">
          <button type="button" aria-pressed={zaklad === 2} onClick={() => setZaklad(2)}>
            základ 2
          </button>
          <button type="button" aria-pressed={zaklad === 3} onClick={() => (setZaklad(3), setN(Math.min(n, 6)))}>
            základ 3
          </button>
        </div>
        <label class="mmd-volba">
          Mocnitel <Stepper hodnota={k} min={1} max={max} onZmena={setN} popis="Mocnitel" />
        </label>
      </div>
      <svg class="mmd-svg" viewBox={`0 0 ${sirka + 20} ${vyska + 20}`} role="img" aria-label={`Mřížka ${sloupce} krát ${radky}, celkem ${pocet} políček.`}>
        {bunky}
        <rect x={10} y={10} width={sirka} height={vyska} fill="none" stroke="var(--ink)" stroke-width="2" />
      </svg>
      <div class="mmd-rovnice">
        <Tex t={soucin} />
      </div>
      <p class="mmd-komentar">
        {zaklad === 2
          ? `Představ si, že list papíru přeložíš napůl. Každé přeložení zdvojnásobí počet vrstev. Po ${k} ${k === 1 ? 'přeložení' : 'přeloženích'} má papír ${textR(r(pocet))} ${k === 1 ? 'vrstvy' : 'vrstev'}. Oranžová políčka přibyla posledním násobením.`
          : `Každé další násobení trojkou přidá ke stávajícím políčkům ještě dvakrát tolik. Oranžová políčka přibyla posledním násobením.`}{' '}
        Mocnina roste velmi rychle: zkus mocnitel zvětšit o jedna a sleduj, kolik políček přibude.
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------

const CISLA_A: { a: R; text: string }[] = [
  { a: r(31, 10), text: '3,1' },
  { a: r(456, 100), text: '4,56' },
  { a: r(7), text: '7' },
];

function Carka() {
  const [ai, setAi] = useState(0);
  const [n, setN] = useState(5);
  const { a } = CISLA_A[ai];
  const x = r(a.c * (n >= 0 ? 10n ** BigInt(n) : 1n), a.j * (n < 0 ? 10n ** BigInt(-n) : 1n));
  const v = rozvoj(x)!;
  // číslice a: kde jsou v rozvoji výsledku (podle řádu)
  const va = rozvoj(a)!;
  const cifryA = (va.cela + va.des).replace(/^0+/, '');
  const radNejvyssi = va.cela.replace(/^0+/, '').length - 1 + n; // řád první číslice a ve výsledku
  const cele = v.cela.split('');
  const des = v.des.split('');
  const jeA = (radC: number) => radC <= radNejvyssi && radC > radNejvyssi - cifryA.length;
  const sl = n >= 3 ? slovy(x) : null;
  const smer = n > 0 ? `o ${n} ${n === 1 ? 'místo' : n <= 4 ? 'místa' : 'míst'} doprava` : n < 0 ? `o ${-n} ${-n === 1 ? 'místo' : -n <= 4 ? 'místa' : 'míst'} doleva` : 'nikam';
  return (
    <>
      <div class="mmd-volby">
        <div class="seg" role="group" aria-label="Číslo a">
          {CISLA_A.map((c, i) => (
            <button key={c.text} type="button" aria-pressed={ai === i} onClick={() => setAi(i)}>
              {c.text}
            </button>
          ))}
        </div>
        <label class="mmd-volba">
          Mocnitel <Stepper hodnota={n} min={-8} max={10} onZmena={setN} popis="Mocnitel" format={(h) => String(h).replace('-', '−')} />
        </label>
      </div>
      <div class="mmd-cislice" aria-hidden="true">
        <div class="mmd-radek">
          {cele.map((c, i) => {
            const radC = cele.length - 1 - i;
            return (
              <Fragment key={`c${i}`}>
                {i > 0 && radC % 3 === 2 && <span class="mmd-mezera" />}
                <span class={`mmd-c${jeA(radC) ? ' mmd-a' : ''}`}>{c}</span>
              </Fragment>
            );
          })}
          {des.length > 0 && <span class="mmd-carka">,</span>}
          {des.map((c, i) => (
            <Fragment key={`d${i}`}>
              {i > 0 && i % 3 === 0 && <span class="mmd-mezera" />}
              <span class={`mmd-c${jeA(-(i + 1)) ? ' mmd-a' : ''}`}>{c}</span>
            </Fragment>
          ))}
        </div>
      </div>
      <div class="mmd-rovnice">
        <Tex t={`${texVed({ a, n })} = ${n >= 0 ? `${texR(a)} \\cdot ${texR(mocR(r(10), n))}` : `\\frac{${texR(a)}}{${texR(mocR(r(10), -n))}}`} = ${texR(x)}`} />
      </div>
      <p class="mmd-komentar">
        {n === 0
          ? 'Mocnitel 0: dohoda říká, že 10⁰ = 1, číslo se nezmění.'
          : n > 0
            ? `Násobení číslem 10${String(n).replace(/./g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])} posune desetinnou čárku ${smer}. Prázdná místa se doplní nulami.`
            : `Záporný mocnitel znamená dělení číslem ${textR(mocR(r(10), -n))}. Desetinná čárka se posune ${smer}, před číslo se doplní nuly.`}{' '}
        Modře jsou číslice čísla {CISLA_A[ai].text}.{sl ? ` Slovy: ${sl}.` : ''}
      </p>
    </>
  );
}
