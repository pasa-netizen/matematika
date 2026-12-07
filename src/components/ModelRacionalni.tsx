import { useState } from 'preact/hooks';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import OsaRacionalni, { textCisla, type BodQ } from './OsaRacionalni';
import { nsd, nsn, tex, zkrat, zl, type Zlomek } from '../lib/zlomky';
import { rozvoj, texRozvoj, type Rozvoj } from '../lib/prevody';
import { porovnejZ } from '../lib/racionalni';

type Rezim = 'osa' | 'porovnani' | 'perioda';

const NAZVY: Record<Rezim, string> = {
  osa: 'Na ose',
  porovnani: 'Porovnání',
  perioda: 'Periodické číslo',
};
const NADPISY: Record<Rezim, string> = {
  osa: 'Racionální číslo na číselné ose',
  porovnani: 'Které číslo je větší?',
  perioda: 'Periodické číslo jako zlomek',
};

const ROZSAH = 3;

/** Racionální číslo všemi zápisy: zlomek, smíšené číslo, desetinné nebo periodické číslo. */
function zapisy(z: Zlomek): string {
  const v = zkrat(z);
  const casti = [z.j === 1 ? String(z.c) : tex(z)];
  if (v.j !== z.j) casti.push(tex(v));
  if (v.j !== 1 && Math.abs(v.c) > v.j) casti.push(tex(v, { smisene: true }));
  if (v.j !== 1) casti.push(texRozvoj(rozvoj(v)));
  return casti.join(' = ');
}

/**
 * Interaktivní model k tématu 2.12.
 * Na ose: bod se zlomkem, opačné číslo zrcadlově přes nulu a absolutní hodnota jako vzdálenost od nuly.
 * Porovnání: dvě čísla na ose, větší je to vpravo.
 * Periodické číslo: posun desetinné čárky o periodu a odečtení, opakující se číslice se odečtou.
 */
export default function ModelRacionalni({ vychozi = 'osa' }: { vychozi?: Rezim }) {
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
      {rezim === 'osa' ? <NaOse /> : rezim === 'porovnani' ? <Porovnani /> : <Perioda />}
      <style>{`
        .mr-volby { display: flex; flex-wrap: wrap; gap: 12px 16px; justify-content: center; align-items: center; margin-bottom: 8px; }
        .mr-cislo { display: grid; justify-items: center; gap: 2px; border: 2px solid var(--b); border-radius: 12px; padding: 6px 10px; background: var(--bg); }
        .mr-cislo-cara { width: 100%; height: 3px; background: var(--ink); border-radius: 2px; }
        .model-komentar { margin: 12px 0 0; color: var(--ink-2); }
        .model-rovnice { font-size: 1.1rem; overflow-x: auto; overflow-y: hidden; margin: 8px 0 0; }
        .mr-predvolby { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-bottom: 12px; }
        .mr-predvolba { cursor: pointer; border: 1px solid var(--line); font: inherit; min-height: 40px; min-width: 52px; }
        .mr-predvolba[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mr-tab-obal { overflow-x: auto; }
        .mr-tab { margin: 0 auto; border-collapse: collapse; font-family: var(--mono); font-size: 1.05rem; font-variant-numeric: tabular-nums; }
        .mr-tab td { padding: 3px 1px; text-align: center; min-width: 1.15ch; }
        .mr-tab td.mr-nazev { text-align: right; padding-right: 8px; font-family: var(--font); font-weight: 700; white-space: nowrap; }
        .mr-tab td.mr-cele { text-align: right; padding-left: 6px; }
        .mr-tab .mr-per { background: var(--frac-b-soft); color: var(--ink); }
        .mr-tab .mr-pred { background: var(--frac-a-soft); }
        .mr-tab tr.mr-rozdil td { border-top: 2px solid var(--ink); font-weight: 800; }
        .mr-tab .mr-skrt { text-decoration: line-through; color: var(--ink-3); }
        .mr-legenda { display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: center; font-size: .88rem; color: var(--ink-2); margin-top: 6px; }
        .mr-legenda span::before { content: ''; display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 6px; vertical-align: -1px; background: var(--c); }
        @media (max-width: 560px) {
          .mr-volby { gap: 8px; }
          .mr-tab { font-size: .92rem; }
        }
      `}</style>
    </div>
  );
}

/** Volba racionálního čísla: čitatel (i záporný) nad čarou, jmenovatel pod ní. */
function VolbaCisla({ nazev, c, j, setC, setJ, barva, maxJ = 10 }: { nazev: string; c: number; j: number; setC: (v: number) => void; setJ: (v: number) => void; barva: string; maxJ?: number }) {
  return (
    <div class="mr-cislo" style={`--b:${barva}`}>
      <div class="volba-nazev">{nazev}</div>
      <Stepper hodnota={c} min={-ROZSAH * j} max={ROZSAH * j} onZmena={setC} popis={`${nazev}: čitatel`} format={textCisla} />
      <div class="mr-cislo-cara" />
      <Stepper
        hodnota={j}
        min={1}
        max={maxJ}
        onZmena={(nj) => {
          // bod zůstane přibližně na stejném místě
          setC(Math.max(-ROZSAH * nj, Math.min(ROZSAH * nj, Math.round((c / j) * nj))));
          setJ(nj);
        }}
        popis={`${nazev}: jmenovatel`}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Na ose: opačné číslo a absolutní hodnota

function NaOse() {
  const [c, setC] = useState(-5);
  const [j, setJ] = useState(3);
  const z = zl(c, j);
  const o = zl(-c, j);
  const v = zkrat(z);
  const body: BodQ[] = [{ h: z, barva: 'var(--frac-a)' }];
  if (c !== 0) body.push({ h: o, barva: 'var(--frac-b)', radek: Math.abs(c / j) < 0.4 ? 1 : 0 });
  const t = c === 0 ? '0' : tex(z);
  const komentar: string[] = [];
  if (c === 0) komentar.push('Nula není kladná ani záporná a je opačná sama sobě.');
  else {
    komentar.push(
      `Číslo $${t}$ je ${c < 0 ? 'záporné, leží vlevo od nuly' : 'kladné, leží vpravo od nuly'}. Opačné číslo $${tex(o)}$ leží na druhé straně, stejně daleko od nuly.`,
    );
    komentar.push(`Vzdálenost od nuly je absolutní hodnota: $\\left|${t}\\right| = ${tex(zl(Math.abs(c), j))}$.`);
    if (v.j !== j) komentar.push(`Zlomek $${t}$ jde zkrátit na $${tex(v)}$: je to jiný zápis téhož racionálního čísla, na ose leží ve stejném bodě.`);
    if (v.j !== 1) {
      const r = rozvoj(v);
      komentar.push(r.perioda ? 'Jako desetinné číslo vyjde periodické: dělení nikdy neskončí.' : 'Jako desetinné číslo vyjde konečné.');
    }
  }
  return (
    <>
      <div class="mr-volby">
        <VolbaCisla nazev="Číslo" c={c} j={j} setC={setC} setJ={setJ} barva="var(--frac-a)" />
      </div>
      <OsaRacionalni
        od={-ROZSAH}
        do={ROZSAH}
        dily={j}
        body={body}
        useky={c !== 0 ? [{ od: zl(0), do: z, barva: 'var(--frac-a)', text: `vzdálenost od nuly ${Math.abs(c)}${j > 1 ? `/${j}` : ''}` }] : []}
        onKlik={setC}
        popis={`Číselná osa od −3 do 3, každý celek rozdělený na ${j} dílů. Vyznačené je číslo ${textCisla(c)}${j > 1 ? `/${j}` : ''} a k němu opačné číslo.`}
      />
      <p class="model-rovnice">
        <Tex t={c === 0 ? '0' : zapisy(z)} />
      </p>
      <p class="model-komentar">
        <TextSMat text={komentar.join(' ')} />
      </p>
      <p class="napoveda-vstupu">Klikni na osu, nebo nastav čitatele a jmenovatele. Čitatel může být i záporný.</p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Porovnání dvou čísel

function Porovnani() {
  const [c1, setC1] = useState(-3);
  const [j1, setJ1] = useState(4);
  const [c2, setC2] = useState(-2);
  const [j2, setJ2] = useState(3);
  const a = zl(c1, j1);
  const b = zl(c2, j2);
  const p = porovnejZ(a, b);
  const znak = p < 0 ? '<' : p > 0 ? '>' : '=';
  const L = nsn(j1, j2);
  const dily = L <= 12 ? L : Math.max(j1, j2);
  // osa se přiblíží, když jsou obě čísla blízko nuly
  const rozsah = Math.max(1, Math.ceil(Math.max(Math.abs(c1 / j1), Math.abs(c2 / j2))));
  const blizko = Math.abs(c1 / j1 - c2 / j2) < 0.15 * rozsah;
  const ta = c1 === 0 ? '0' : j1 === 1 ? String(c1) : tex(a);
  const tb = c2 === 0 ? '0' : j2 === 1 ? String(c2) : tex(b);
  let komentar: string;
  if (p === 0) komentar = 'Obě čísla leží na ose ve stejném bodě, rovnají se. Jsou to dva zápisy téhož racionálního čísla.';
  else {
    const [vetsi, mensi] = p > 0 ? [ta, tb] : [tb, ta];
    komentar = `Na ose leží $${vetsi}$ vpravo od $${mensi}$, proto je větší.`;
    if (c1 < 0 && c2 < 0) komentar += ` Obě čísla jsou záporná: větší je to, které je blíž nule, tedy má menší absolutní hodnotu.`;
    else if ((c1 < 0) !== (c2 < 0)) komentar += ' Záporné číslo je vždycky menší než nula i než každé kladné číslo.';
    if (j1 !== j2 && j1 !== 1 && j2 !== 1) {
      komentar += ` Se společným jmenovatelem ${L}: $${tex(zl((c1 * L) / j1, L))} ${znak} ${tex(zl((c2 * L) / j2, L))}$.`;
    }
  }
  return (
    <>
      <div class="mr-volby">
        <VolbaCisla nazev="První" c={c1} j={j1} setC={setC1} setJ={setJ1} barva="var(--frac-a)" />
        <div class="stepper-hodnota" aria-live="polite">
          {znak}
        </div>
        <VolbaCisla nazev="Druhé" c={c2} j={j2} setC={setC2} setJ={setJ2} barva="var(--frac-b)" />
      </div>
      <OsaRacionalni
        od={-rozsah}
        do={rozsah}
        dily={dily}
        body={[
          { h: a, barva: 'var(--frac-a)' },
          { h: b, barva: 'var(--frac-b)', radek: blizko ? 1 : 0 },
        ]}
        popis={`Číselná osa od −${rozsah} do ${rozsah}. První číslo ${textCisla(c1)}/${j1}, druhé číslo ${textCisla(c2)}/${j2}. První je ${p < 0 ? 'menší' : p > 0 ? 'větší' : 'stejné'}.`}
      />
      <p class="model-rovnice">
        <Tex t={`${ta} ${znak} ${tb}`} />
      </p>
      <p class="model-komentar">
        <TextSMat text={komentar} />
      </p>
    </>
  );
}

// ---------------------------------------------------------------------------
// Periodické číslo na zlomek: posun čárky a odečtení

const PREDVOLBY: [number, number][] = [
  [1, 3],
  [7, 9],
  [5, 11],
  [4, 33],
  [5, 3],
  [5, 6],
  [1, 6],
  [7, 12],
  [2, 15],
  [5, 22],
];

const P10 = (k: number) => 10 ** k;

/** Řádek tabulky: název, celá část a číslice za čárkou (předperioda modře, perioda oranžově). */
function RadekCisla({ nazev, cele, pred, per, kolik, skrtnout }: { nazev: string; cele: string; pred: string; per: string; kolik: number; skrtnout?: boolean }) {
  const cif: { c: string; t: 'pred' | 'per' }[] = [...pred].map((c) => ({ c, t: 'pred' as const }));
  while (cif.length < kolik) for (const c of per) cif.push({ c, t: 'per' });
  return (
    <tr>
      <td class="mr-nazev">
        <Tex t={nazev} />
      </td>
      <td>=</td>
      <td class="mr-cele">{cele}</td>
      <td>,</td>
      {cif.slice(0, kolik).map((x, i) => (
        <td key={i} class={`${x.t === 'per' ? 'mr-per' : 'mr-pred'}${skrtnout ? ' mr-skrt' : ''}`}>
          {x.c}
        </td>
      ))}
      <td>…</td>
    </tr>
  );
}

function Perioda() {
  const [vyber, setVyber] = useState(5);
  const [c, j] = PREDVOLBY[vyber];
  const z = zl(c, j);
  const r: Rozvoj = rozvoj(z);
  const m = r.pred.length;
  const n = r.perioda.length;
  const kolik = Math.max(6, m + 2 * n + 1);
  const velke = String(Number(`${r.cele}${r.pred}${r.perioda}`));
  const male = String(Number(`${r.cele}${r.pred}`));
  const D = Number(velke) - Number(male);
  const K = P10(m + n) - P10(m);
  const g = nsd(D, K);
  const nazevV = `${P10(m + n)}x`;
  const nazevM = m ? `${P10(m)}x` : 'x';
  return (
    <>
      <div class="mr-predvolby" role="group" aria-label="Vyber zlomek">
        {PREDVOLBY.map(([pc, pj], i) => (
          <button key={i} type="button" class="chip mr-predvolba" aria-pressed={vyber === i} onClick={() => setVyber(i)}>
            {pc}/{pj}
          </button>
        ))}
      </div>
      <p class="model-rovnice">
        <Tex t={`x = ${tex(z)} = ${texRozvoj(r)}`} />
      </p>
      <div class="mr-tab-obal">
        <table class="mr-tab" aria-label="Posun desetinné čárky a odečtení">
          <tbody>
            {m > 0 && <RadekCisla nazev="x" cele={String(r.cele)} pred={r.pred} per={r.perioda} kolik={kolik} />}
            <RadekCisla nazev={nazevV} cele={velke} pred="" per={r.perioda} kolik={kolik - m - n} skrtnout />
            <RadekCisla nazev={nazevM} cele={male} pred="" per={r.perioda} kolik={kolik - m - n} skrtnout />
            <tr class="mr-rozdil">
              <td class="mr-nazev">
                <Tex t={`${K}x`} />
              </td>
              <td>=</td>
              <td class="mr-cele">{D}</td>
              <td colSpan={kolik - m - n + 2} />
            </tr>
          </tbody>
        </table>
      </div>
      <div class="mr-legenda">
        {m > 0 && <span style="--c: var(--frac-a-soft)">předperioda {r.pred}</span>}
        <span style="--c: var(--frac-b-soft)">perioda {r.perioda}</span>
      </div>
      <p class="model-rovnice">
        <Tex t={`x = \\frac{${D}}{${K}}${g > 1 ? ` = ${tex(zkrat(zl(D, K)))}` : ''}`} />
      </p>
      <p class="model-komentar">
        <TextSMat
          text={`${m ? `Vynásobením ${P10(m)} posuneme čárku za předperiodu, ` : ''}vynásobením ${P10(m + n)} ${m ? 'ji posuneme ještě o celou periodu' : 'posuneme čárku o celou periodu'}. Za čárkou mají ${m ? 'obě čísla' : '$' + nazevV + '$ i $x$'} stejné nekonečné číslice, při odečtení se odečtou (jsou přeškrtnuté). Zbude celé číslo ${D}, a tak $${K}x = ${D}$ a $x = ${D} : ${K}$.`}
        />
      </p>
    </>
  );
}
