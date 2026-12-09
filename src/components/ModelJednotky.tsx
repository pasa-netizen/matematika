import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stupnice from './Stupnice';
import { cteniPostup, jednotka, prevodPostup, type Druh, type Nastroj, type StupniceZadani } from '../lib/jednotky';
import { delR, prectiCislo, r, strR, plusR, kratR, texR, textR } from '../lib/mocniny-deseti';

type Rezim = 'schody' | 'stupnice';

const NAZVY: Record<Rezim, string> = {
  schody: 'Převodní schody',
  stupnice: 'Čtení stupnice',
};

/**
 * Interaktivní model k tématu 2.16. Převodní schody: jednotky délky, obsahu a objemu od největší
 * po nejmenší, mezi sousedními schody převodní číslo; vybraný převod se zvýrazní a spočítá.
 * Čtení stupnice: posuvníkem se hýbe ukazatelem po čárkách i mezi nimi, model ukáže výpočet.
 */
export default function ModelJednotky({ vychozi = 'schody' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'schody'} onClick={() => setRezim('schody')}>
            Schody
          </button>
          <button type="button" aria-pressed={rezim === 'stupnice'} onClick={() => setRezim('stupnice')}>
            Stupnice
          </button>
        </div>
      </div>
      {rezim === 'schody' ? <Schody /> : <CteniStupnice />}
      <style>{`
        .mj-volby { display: flex; flex-wrap: wrap; gap: 10px 16px; align-items: center; justify-content: center; margin-bottom: 12px; }
        .mj-radek { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; justify-content: center; margin: 6px 0; }
        .mj-stitek { font-weight: 600; color: var(--ink-2); font-size: .9rem; min-width: 3.2em; }
        .mj-chip { cursor: pointer; border: 1px solid var(--line-strong); background: var(--bg-elev); color: var(--ink); border-radius: 999px; font: inherit; font-size: .9rem; min-height: 36px; min-width: 44px; padding: 2px 10px; }
        .mj-chip[aria-pressed='true'] { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); font-weight: 700; }
        .mj-cislo { width: 7em; }
        .mj-schody { display: flex; justify-content: center; gap: 2px; margin: 14px 0 6px; overflow-x: auto; }
        .mj-schod { display: flex; flex-direction: column; align-items: center; flex: 0 0 auto; }
        .mj-box { width: 42px; min-height: 34px; display: flex; align-items: center; justify-content: center; text-align: center; border: 1px solid var(--line-strong); border-radius: 6px; background: var(--bg-elev); font-weight: 700; font-size: .8rem; line-height: 1.1; padding: 2px; }
        .mj-box.mj-cesta { background: var(--accent-soft); border-color: var(--accent); }
        .mj-box.mj-z { background: var(--frac-b-soft); border-color: var(--frac-b); }
        .mj-box.mj-na { background: var(--frac-a-soft); border-color: var(--frac-a); }
        .mj-k { font-size: .72rem; color: var(--ink-3); height: 16px; }
        .mj-k.mj-cesta { color: var(--accent); font-weight: 700; }
        .mj-vysledek { text-align: center; font-size: 1.1rem; overflow-x: auto; overflow-y: hidden; margin-top: 8px; }
        .mj-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mj-obr { display: block; width: 100%; max-width: 220px; height: auto; margin: 8px auto 0; }
        .mj-posuvnik { width: 100%; max-width: 420px; display: block; margin: 4px auto 8px; }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

/** Schody: jednotky od největší po nejmenší; u objemu litry vedle krychlových jednotek. */
const SCHODY: Record<Druh, { id: string; text: string }[]> = {
  delka: [
    { id: 'km', text: 'km' },
    { id: 'm', text: 'm' },
    { id: 'dm', text: 'dm' },
    { id: 'cm', text: 'cm' },
    { id: 'mm', text: 'mm' },
  ],
  obsah: [
    { id: 'km2', text: 'km²' },
    { id: 'ha', text: 'ha' },
    { id: 'a', text: 'a' },
    { id: 'm2', text: 'm²' },
    { id: 'dm2', text: 'dm²' },
    { id: 'cm2', text: 'cm²' },
    { id: 'mm2', text: 'mm²' },
  ],
  objem: [
    { id: 'm3', text: 'm³' },
    { id: 'hl', text: 'hl' },
    { id: 'l', text: 'l = dm³' },
    { id: 'dl', text: 'dl' },
    { id: 'cl', text: 'cl' },
    { id: 'ml', text: 'ml = cm³' },
    { id: 'mm3', text: 'mm³' },
  ],
};

const VYCHOZI: Record<Druh, [string, string]> = { delka: ['km', 'm'], obsah: ['m2', 'cm2'], objem: ['l', 'ml'] };

function Schody() {
  const [druh, setDruh] = useState<Druh>('delka');
  const [z, setZ] = useState('km');
  const [na, setNa] = useState('m');
  const [cislo, setCislo] = useState('3,5');
  const rada = SCHODY[druh];
  const iz = rada.findIndex((x) => x.id === z);
  const ina = rada.findIndex((x) => x.id === na);
  const [a, b] = [Math.min(iz, ina), Math.max(iz, ina)];
  const x = prectiCislo(cislo);
  const res = x && x.c >= 0n ? prevodPostup(x, jednotka(z), jednotka(na)) : null;
  const k = delR(jednotka(z).f, jednotka(na).f);
  const dolu = iz < ina;

  function zmenDruh(d: Druh) {
    setDruh(d);
    setZ(VYCHOZI[d][0]);
    setNa(VYCHOZI[d][1]);
  }

  return (
    <div>
      <div class="mj-volby">
        <div class="seg" role="group" aria-label="Veličina">
          {(
            [
              ['delka', 'Délka'],
              ['obsah', 'Obsah'],
              ['objem', 'Objem'],
            ] as [Druh, string][]
          ).map(([d, t]) => (
            <button key={d} type="button" aria-pressed={druh === d} onClick={() => zmenDruh(d)}>
              {t}
            </button>
          ))}
        </div>
        <label class="mj-volba">
          <span class="mj-stitek">Číslo</span>{' '}
          <input class="input mj-cislo" value={cislo} inputMode="decimal" onInput={(e) => setCislo((e.target as HTMLInputElement).value)} aria-label="Číslo, které převádíš" />
        </label>
      </div>
      <div class="mj-radek" role="group" aria-label="Převádím z jednotky">
        <span class="mj-stitek">z</span>
        {rada.map((j) => (
          <button key={j.id} type="button" class="mj-chip" aria-pressed={z === j.id} onClick={() => setZ(j.id)}>
            {j.text.split(' ')[0]}
          </button>
        ))}
      </div>
      <div class="mj-radek" role="group" aria-label="Převádím na jednotku">
        <span class="mj-stitek">na</span>
        {rada.map((j) => (
          <button key={j.id} type="button" class="mj-chip" aria-pressed={na === j.id} onClick={() => setNa(j.id)}>
            {j.text.split(' ')[0]}
          </button>
        ))}
      </div>
      <div class="mj-schody" aria-hidden="true">
        {rada.map((j, i) => {
          const f = i + 1 < rada.length ? delR(jednotka(j.id).f, jednotka(rada[i + 1].id).f) : null;
          const naCeste = i >= a && i < b;
          return (
            <div key={j.id} class="mj-schod" style={{ marginTop: `${i * 12}px` }}>
              <div class={`mj-box ${i === iz ? 'mj-z' : i === ina ? 'mj-na' : i > a && i < b ? 'mj-cesta' : ''}`}>{j.text}</div>
              <div class={`mj-k ${naCeste ? 'mj-cesta' : ''}`}>{f ? `${dolu ? '·' : ':'}${textR(f)}` : ''}</div>
            </div>
          );
        })}
      </div>
      {res ? (
        <>
          <div class="mj-vysledek">
            <Tex t={res.zaverTex} blok />
          </div>
          <p class="mj-komentar">
            <TextSMat
              text={
                z === na
                  ? 'Vyber jinou jednotku, na kterou chceš převádět.'
                  : k.c === k.j
                    ? `Jednotky jsou stejně velké: $1\\ ${jednotka(z).tex} = 1\\ ${jednotka(na).tex}$. Číslo se nemění.`
                    : dolu
                      ? `Schody dolů (na menší jednotku): násob. Převodní číslo je $${texR(k)}$, takže $${texR(x!)} \\cdot ${texR(k)} = ${texR(res.vysl!)}$. Desetinná čárka jde doprava.`
                      : `Schody nahoru (na větší jednotku): děl. Převodní číslo je $${texR(delR(r(1), k))}$, takže $${texR(x!)} : ${texR(delR(r(1), k))} = ${texR(res.vysl!)}$. Desetinná čárka jde doleva.`
              }
            />
          </p>
        </>
      ) : (
        <p class="mj-komentar">Napiš kladné číslo, třeba 3,5 nebo 250.</p>
      )}
      <ProcSchod druh={druh} />
    </div>
  );
}

/** Obrázek, proč je schod u délky 10, u obsahu 100 a u objemu 1 000. */
function ProcSchod({ druh }: { druh: Druh }) {
  const n = 10;
  const u = 14;
  if (druh === 'delka') {
    return (
      <figure>
        <svg viewBox="0 0 180 44" class="mj-obr" role="img" aria-label="Úsečka 1 dm rozdělená na 10 cm">
          <line x1="10" y1="20" x2="150" y2="20" stroke="var(--frac-a)" stroke-width="3" />
          {Array.from({ length: n + 1 }, (_, i) => (
            <line key={i} x1={10 + i * u} y1={i % 5 === 0 ? 10 : 14} x2={10 + i * u} y2="26" stroke="var(--ink)" stroke-width="1" />
          ))}
          <text x="80" y="40" text-anchor="middle" font-size="10" fill="var(--ink-2)">
            1 dm = 10 cm
          </text>
        </svg>
      </figure>
    );
  }
  if (druh === 'obsah') {
    return (
      <figure>
        <svg viewBox="0 0 180 170" class="mj-obr" role="img" aria-label="Čtverec 1 dm krát 1 dm rozdělený na 10 krát 10 čtverečků 1 cm krát 1 cm">
          {Array.from({ length: n * n }, (_, i) => (
            <rect key={i} x={20 + (i % n) * u} y={6 + Math.floor(i / n) * u} width={u} height={u} fill={i === 0 ? 'var(--frac-b-soft)' : 'var(--frac-a-soft)'} stroke="var(--frac-a)" stroke-width="0.6" />
          ))}
          <text x="90" y="164" text-anchor="middle" font-size="10" fill="var(--ink-2)">
            1 dm² = 10 · 10 cm² = 100 cm²
          </text>
        </svg>
      </figure>
    );
  }
  // krychle 1 dm³: přední stěna 10 × 10, nahoře a vpravo hloubka 10 vrstev
  const d = 6;
  const s0 = 20;
  const t0 = 40;
  const ss = 10 * 10;
  return (
    <figure>
      <svg viewBox="0 0 180 170" class="mj-obr" role="img" aria-label="Krychle 1 dm³: 10 vrstev po 100 krychličkách 1 cm³">
        <path d={`M ${s0} ${t0} L ${s0 + 6 * d} ${t0 - 6 * d} L ${s0 + ss + 6 * d} ${t0 - 6 * d} L ${s0 + ss} ${t0} Z`} fill="var(--frac-a-soft)" stroke="var(--frac-a)" />
        <path d={`M ${s0 + ss} ${t0} L ${s0 + ss + 6 * d} ${t0 - 6 * d} L ${s0 + ss + 6 * d} ${t0 + ss - 6 * d} L ${s0 + ss} ${t0 + ss} Z`} fill="var(--frac-a-soft)" stroke="var(--frac-a)" />
        {Array.from({ length: n + 1 }, (_, i) => (
          <g key={i}>
            <line x1={s0 + (i * ss) / n} y1={t0} x2={s0 + (i * ss) / n + 6 * d} y2={t0 - 6 * d} stroke="var(--frac-a)" stroke-width="0.5" />
            <line x1={s0 + ss + (i * 6 * d) / n} y1={t0 - (i * 6 * d) / n} x2={s0 + ss + (i * 6 * d) / n} y2={t0 + ss - (i * 6 * d) / n} stroke="var(--frac-a)" stroke-width="0.5" />
          </g>
        ))}
        {Array.from({ length: n * n }, (_, i) => (
          <rect key={i} x={s0 + (i % n) * 10} y={t0 + Math.floor(i / n) * 10} width="10" height="10" fill={i === 0 ? 'var(--frac-b-soft)' : 'var(--bg-elev)'} stroke="var(--frac-a)" stroke-width="0.6" />
        ))}
        <text x="90" y="164" text-anchor="middle" font-size="10" fill="var(--ink-2)">
          1 dm³ = 10 · 10 · 10 cm³ = 1 000 cm³ = 1 l
        </text>
      </svg>
    </figure>
  );
}

// ---------------------------------------------------------------------------

const MERIDLA: Record<Exclude<Nastroj, 'obecna'>, Omit<StupniceZadani, 'hodnota'> & { nazev: string }> = {
  pravitko: { nazev: 'Pravítko', nastroj: 'pravitko', od: '0', dilek: '0.1', dilku: 60, popis: 10, jednotka: 'cm' },
  teplomer: { nazev: 'Teploměr', nastroj: 'teplomer', od: '-20', dilek: '1', dilku: 50, popis: 10, jednotka: '°C' },
  valec: { nazev: 'Odměrný válec', nastroj: 'valec', od: '0', dilek: '5', dilku: 50, popis: 10, jednotka: 'ml' },
  vaha: { nazev: 'Váha', nastroj: 'vaha', od: '0', dilek: '0.2', dilku: 25, popis: 5, jednotka: 'kg' },
  uhlomer: { nazev: 'Úhloměr', nastroj: 'uhlomer', od: '0', dilek: '1', dilku: 180, popis: 10, jednotka: '°' },
};

function CteniStupnice() {
  const [m, setM] = useState<keyof typeof MERIDLA>('teplomer');
  /** poloha ukazatele v polovinách dílku */
  const [k2, setK2] = useState(47);
  const [ukaz, setUkaz] = useState(false);
  const sab = MERIDLA[m];
  const k = Math.min(k2, 2 * sab.dilku);
  const hodnota = plusR(prectiCislo(sab.od)!, kratR(prectiCislo(sab.dilek)!, r(k, 2)));
  const s: StupniceZadani = { ...sab, hodnota: strR(hodnota) };
  const res = cteniPostup(s);

  return (
    <div>
      <div class="mj-radek" role="group" aria-label="Měřidlo">
        {(Object.keys(MERIDLA) as (keyof typeof MERIDLA)[]).map((x) => (
          <button
            key={x}
            type="button"
            class="mj-chip"
            aria-pressed={m === x}
            onClick={() => {
              setM(x);
              setK2(Math.round(MERIDLA[x].dilku * 0.62) * 2 + 1);
              setUkaz(false);
            }}
          >
            {MERIDLA[x].nazev}
          </button>
        ))}
      </div>
      <Stupnice s={s} />
      <input
        class="mj-posuvnik"
        type="range"
        min={0}
        max={2 * sab.dilku}
        step={1}
        value={k}
        onInput={(e) => {
          setK2(Number((e.target as HTMLInputElement).value));
          setUkaz(false);
        }}
        aria-label="Poloha ukazatele"
      />
      <div class="mj-radek">
        <button
          type="button"
          class="btn btn-ghost"
          onClick={() => {
            setK2(Math.floor(Math.random() * (2 * sab.dilku + 1)));
            setUkaz(false);
          }}
        >
          Náhodná poloha
        </button>
        <button type="button" class="btn btn-primary" onClick={() => setUkaz(!ukaz)} aria-expanded={ukaz}>
          {ukaz ? 'Skrýt výpočet' : 'Kolik to ukazuje?'}
        </button>
      </div>
      {ukaz ? (
        <ol class="postup">
          {res.kroky.map((kr, i) => (
            <li key={i}>
              <div>
                <TextSMat text={kr.popis} />
              </div>
              {kr.latex && <Tex class="krok-latex" t={kr.latex} blok />}
            </li>
          ))}
          <li>
            <div>
              {sab.nazev} ukazuje <strong>{textR(hodnota)} {sab.jednotka}</strong>.
            </div>
          </li>
        </ol>
      ) : (
        <p class="mj-komentar">Posuň ukazatel, zkus sám/sama přečíst hodnotu a pak si ji zkontroluj tlačítkem. {k % 2 ? 'Teď je ukazatel mezi čárkami.' : ''}</p>
      )}
    </div>
  );
}

