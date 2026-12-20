import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import Diagram from './Diagram';
import { minusQ, naDes, q, slovo, stupnice, tahyPostup, texDesProc, zaokrDes, type Barva, type JevTahu } from '../lib/pravdepodobnost';
import { rng } from '../lib/generator-zlomky';
import { tex } from '../lib/zlomky';
import { texD } from '../lib/desetinna';

type Zalozka = 'sacek' | 'pokus' | 'strom';
const ZALOZKY: [Zalozka, string][] = [
  ['sacek', 'Sáček a stupnice'],
  ['pokus', 'Házení kostkou'],
  ['strom', 'Dva tahy'],
];

interface Ukol<S> {
  text: string;
  hotovo: (s: S) => boolean;
  proc: string;
}

interface StavS {
  c: number;
  m: number;
  tretiny: string[];
}
const UKOLY_SACEK: Ukol<StavS>[] = [
  { text: 'Nastav sáček tak, aby jev „vytáhneš červenou“ byl nemožný.', hotovo: (s) => s.c === 0 && s.m > 0, proc: 'V sáčku není žádná červená kulička: příznivých výsledků je 0 a pravděpodobnost $\\frac{0}{n} = 0$. Jev je úplně vlevo na stupnici.' },
  { text: 'Teď ho udělej jistý.', hotovo: (s) => s.c > 0 && s.m === 0, proc: 'Všechny kuličky jsou červené: příznivé jsou všechny výsledky a pravděpodobnost je $1$. Jev je úplně vpravo.' },
  { text: 'Nastav sáček, ve kterém je červená „půl na půl“.', hotovo: (s) => s.c > 0 && s.c === s.m, proc: 'Červených je stejně jako modrých, třeba $\\frac{3}{6} = \\frac{1}{2}$. Na počtu nezáleží, jen na tom, jaká část kuliček je červená.' },
  { text: 'Najdi dva různé sáčky, ve kterých je pravděpodobnost červené $\\frac{1}{3}$.', hotovo: (s) => s.tretiny.length >= 2, proc: 'Například 1 červená a 2 modré, 2 červené a 4 modré, 3 a 6. Pravděpodobnost $\\frac{2}{6} = \\frac{1}{3}$: zlomek se dá zkrátit, šance je stejná.' },
  { text: 'Nastav pravděpodobnost červené $\\frac{3}{4}$. Jak se jev jmenuje na stupnici?', hotovo: (s) => s.c * 4 === (s.c + s.m) * 3 && s.c > 0, proc: 'Třeba 3 červené a 1 modrá. $\\frac{3}{4} = 0{,}75 = 75\\,\\%$ je víc než polovina: jev je pravděpodobný, ale ne jistý.' },
];

interface StavP {
  n: number;
}
const UKOLY_POKUS: Ukol<StavP>[] = [
  { text: 'Hoď kostkou desetkrát. Padla každá čísla stejně často?', hotovo: (s) => s.n >= 10, proc: 'Při pár hodech se relativní četnosti od $\\frac{1}{6} \\doteq 16{,}7\\,\\%$ hodně liší. Některé číslo možná nepadlo vůbec. To je u náhody normální.' },
  { text: 'Pokračuj, dokud nebudeš mít aspoň 1 000 hodů. Co se stalo se sloupci?', hotovo: (s) => s.n >= 1000, proc: 'Sloupce se srovnaly kolem čáry $16{,}7\\,\\%$. Čím víc pokusů, tím blíž je relativní četnost pravděpodobnosti. Proto relativní četnost z mnoha pokusů slouží jako odhad pravděpodobnosti.' },
];

interface StavT {
  c: number;
  m: number;
  vraceni: boolean;
  jev: number;
}
const JEVY: { text: string; jev: JevTahu }[] = [
  { text: 'obě červené', jev: { typ: 'obe', b: 0 } },
  { text: 'obě modré', jev: { typ: 'obe', b: 1 } },
  { text: 'stejná barva', jev: { typ: 'stejne' } },
  { text: 'různé barvy', jev: { typ: 'ruzne' } },
  { text: 'aspoň jedna červená', jev: { typ: 'aspon', b: 0 } },
];
const UKOLY_STROM: Ukol<StavT>[] = [
  { text: 'Nastav 3 červené a 2 modré kuličky, tahy bez vracení a jev „obě modré“. Kolik vyjde?', hotovo: (s) => s.c === 3 && s.m === 2 && !s.vraceni && s.jev === 1, proc: '$\\frac{2}{5} \\cdot \\frac{1}{4} = \\frac{1}{10}$. Po první modré zbývá v sáčku jen jedna modrá ze čtyř kuliček. Stejný příklad uvádí Math is Fun.' },
  { text: 'Přepni na tahy s vracením. Proč je pravděpodobnosti „obě modré“ víc?', hotovo: (s) => s.c === 3 && s.m === 2 && s.vraceni && s.jev === 1, proc: 'S vracením je ve druhém tahu zase 2 modré z 5: $\\frac{2}{5} \\cdot \\frac{2}{5} = \\frac{4}{25}$, a to je víc než $\\frac{1}{10}$.' },
  { text: 'Vyber jev „aspoň jedna červená“. Porovnej výsledek s jevem „obě modré“.', hotovo: (s) => s.jev === 4, proc: '„Aspoň jedna červená“ je opačný jev k „obě modré“. Jejich pravděpodobnosti dají dohromady $1$, a tak stačí spočítat jednu cestu a odečíst ji od jedničky.' },
];

/** Kuličky v sáčku jako kroužky (červené plné, modré s pruhem, aby barva nebyla jediné rozlišení). */
function Kulicky({ c, m }: { c: number; m: number }) {
  const n = c + m;
  const r = 11;
  const naRadek = 10;
  const radku = Math.max(1, Math.ceil(n / naRadek));
  const W = 300;
  const H = radku * 2 * (r + 3) + 6;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`V sáčku je ${c} červených a ${m} modrých kuliček.`} style={{ maxWidth: '320px', display: 'block', margin: '4px auto' }}>
      {Array.from({ length: n }, (_, i) => {
        const x = W / 2 - (Math.min(n, naRadek) * 2 * (r + 3)) / 2 + (i % naRadek) * 2 * (r + 3) + r + 3;
        const y = Math.floor(i / naRadek) * 2 * (r + 3) + r + 5;
        const cervena = i < c;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r} fill={cervena ? 'var(--bad)' : 'var(--g1)'} opacity={cervena ? 0.85 : 0.75} />
            {!cervena && <line x1={x - r + 2} y1={y} x2={x + r - 2} y2={y} stroke="var(--bg-elev)" stroke-width={3} />}
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Interaktivní model k tématu 2.44. Sáček a stupnice: žák mění počet červených a modrých kuliček a sleduje,
 * kde na stupnici od 0 do 1 leží jev „vytáhneš červenou“. Házení kostkou: relativní četnosti se s počtem
 * hodů blíží 1/6. Dva tahy: stromový diagram tahů s vracením a bez vracení. RVP ZV: „… zařadí získané
 * hodnoty na stupnici od 0 (nemožné) do 1 (jisté)“, „Používá širokou škálu zobrazení, jako jsou stromové
 * diagramy …“.
 */
export default function ModelPravdepodobnost() {
  const [zalozka, setZalozka] = useState<Zalozka>('sacek');
  // sáček
  const [c, setC] = useState(3);
  const [m, setM] = useState(5);
  const [tretiny, setTretiny] = useState<string[]>([]);
  const [us, setUs] = useState(0);
  // pokus
  const [hody, setHody] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [semeno, setSemeno] = useState(2026);
  const [posledni, setPosledni] = useState<number | null>(null);
  const [up, setUp] = useState(0);
  // strom
  const [tc, setTc] = useState(3);
  const [tm, setTm] = useState(2);
  const [vraceni, setVraceni] = useState(false);
  const [jev, setJev] = useState(0);
  const [ut, setUt] = useState(0);

  const nastavSacek = (nc: number, nm: number) => {
    setC(nc);
    setM(nm);
    if (nc > 0 && nm === 2 * nc && !tretiny.includes(`${nc}-${nm}`)) setTretiny([...tretiny, `${nc}-${nm}`]);
  };

  const obal = (deti: ComponentChildren) => (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokusy s náhodou</h3>
        </div>
      </div>
      <div class="seg mpst-seg" role="group" aria-label="Pokus">
        {ZALOZKY.map(([k, t]) => (
          <button key={k} type="button" aria-pressed={zalozka === k} onClick={() => setZalozka(k)}>
            {t}
          </button>
        ))}
      </div>
      {deti}
      <style>{`
        .seg.mpst-seg { max-width: 100%; margin-bottom: 8px; }
        .mpst-text { text-align: center; color: var(--ink-2); margin: 6px 0; }
        .mpst-radek { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: center; justify-content: center; margin: 6px 0; }
        .mpst-par { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
        .mpst-par > span { font-weight: 600; color: var(--ink-2); }
        .mpst-volba { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; }
        .mpst-volba .chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 40px; }
        .mpst-volba .chip[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mpst-vysledek { text-align: center; font-size: 1.05rem; margin: 8px 0; overflow-x: auto; }
        .mpst-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mpst-ukol p { margin: 4px 0; }
        .mpst-ok { color: var(--ok); font-weight: 600; }
        .mpst-ne { color: var(--ink-3); }
        .mpst-tlacitka { display: flex; justify-content: center; margin-top: 6px; gap: 8px; flex-wrap: wrap; }
        .mpst-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );

  const ukolBox = <S,>(uk: Ukol<S>[], i: number, s: S, rada: string, dalsi: () => void) => (
    <div class="mpst-ukol">
      <p>
        <strong>
          Úkol {i + 1} z {uk.length}:
        </strong>{' '}
        <TextSMat text={uk[i].text} />
      </p>
      {uk[i].hotovo(s) ? (
        <p class="mpst-ok">
          ✓ Splněno. <TextSMat text={uk[i].proc} />
        </p>
      ) : (
        <p class="mpst-ne">{rada}</p>
      )}
      <div class="mpst-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={dalsi}>
          Další úkol
        </button>
      </div>
    </div>
  );

  if (zalozka === 'sacek') {
    const n = c + m;
    const p = n ? q(c, n) : null;
    return obal(
      <>
        <p class="mpst-text">Naslepo vytáhneš ze sáčku jednu kuličku. Jak pravděpodobné je, že bude červená?</p>
        <div class="mpst-radek">
          <div class="mpst-par">
            <span>červené</span>
            <Stepper hodnota={c} min={0} max={10} popis="Počet červených kuliček" onZmena={(v) => nastavSacek(v, m)} />
          </div>
          <div class="mpst-par">
            <span>modré</span>
            <Stepper hodnota={m} min={0} max={10} popis="Počet modrých kuliček" onZmena={(v) => nastavSacek(c, v)} />
          </div>
        </div>
        <Kulicky c={c} m={m} />
        {p ? (
          <>
            <div class="mpst-vysledek" aria-live="polite">
              <Tex t={`P(\\text{červená}) = \\frac{${c}}{${n}}${p.c !== c || p.j !== n ? ` = ${tex(p)}` : ''}${c > 0 && c < n ? (naDes(p) ? ` = ${texDesProc(p).split(' = ').slice(1).join(' = ')}` : ` \\doteq ${texD(zaokrDes(p, 2))}`) : ''}`} />
            </div>
            <p class="mpst-text">
              Jev je <strong>{slovo(p)}</strong>.
            </p>
            <Diagram d={stupnice([{ p, popis: 'červená' }, ...(c > 0 && c < n ? [{ p: minusQ(q(1), p), popis: 'modrá' }] : [])])} />
          </>
        ) : (
          <p class="mpst-text">Sáček je prázdný. Přidej aspoň jednu kuličku.</p>
        )}
        {ukolBox(UKOLY_SACEK, us, { c, m, tretiny }, 'Zatím ne. Měň počty kuliček.', () => setUs((us + 1) % UKOLY_SACEK.length))}
      </>,
    );
  }

  if (zalozka === 'pokus') {
    const n = hody.reduce((a, b) => a + b, 0);
    const hod = (k: number) => {
      const r = rng(semeno);
      const h = [...hody];
      let x = 0;
      for (let i = 0; i < k; i++) {
        x = r.cislo(1, 6);
        h[x - 1]++;
      }
      setHody(h);
      setPosledni(k === 1 ? x : null);
      setSemeno(semeno + 1);
    };
    const proc = hody.map((h) => (n ? Math.round((h / n) * 1000) / 10 : 0));
    return obal(
      <>
        <p class="mpst-text">
          Házíš kostkou. Každé číslo má pravděpodobnost <Tex t={'\\frac{1}{6} \\doteq 16{,}7\\,\\%'} />. Jak často opravdu padá?
        </p>
        <div class="mpst-tlacitka">
          {[1, 10, 100, 1000].map((k) => (
            <button key={k} type="button" class={k === 1 ? 'btn btn-primary' : 'btn btn-ghost'} onClick={() => hod(k)}>
              {k === 1 ? 'Hodit 1×' : `+${k} hodů`}
            </button>
          ))}
          <button
            type="button"
            class="btn btn-ghost"
            onClick={() => {
              setHody([0, 0, 0, 0, 0, 0]);
              setPosledni(null);
            }}
          >
            Začít znovu
          </button>
        </div>
        <Diagram
          d={{
            druh: 'sloupcovy',
            kategorie: ['1', '2', '3', '4', '5', '6'],
            rady: [{ nazev: 'relativní četnost (%)', hodnoty: proc }],
            osa: [0, Math.max(40, Math.ceil(Math.max(...proc) / 10) * 10), 10],
            popisY: 'relativní četnost (%)',
            popisX: 'padlo číslo',
            cara: { hodnota: 16.7, popis: '1/6 ≐ 16,7 %' },
          }}
        />
        <p class="mpst-text" aria-live="polite">
          {n === 0 ? (
            'Zatím jsi neházel/a.'
          ) : (
            <>
              {posledni !== null && <>Padla {posledni}. </>}Hodů celkem: {n}. Šestka padla {hody[5]}krát, relativní četnost <Tex t={`\\frac{${hody[5]}}{${n}}${hody[5] ? (naDes(q(hody[5], n), 3) ? ` = ${texD(naDes(q(hody[5], n), 3)!)}` : ` \\doteq ${texD(zaokrDes(q(hody[5], n), 3))}`) : ''}`} />.
            </>
          )}
        </p>
        {ukolBox(UKOLY_POKUS, up, { n }, 'Zatím ne. Házej dál.', () => setUp((up + 1) % UKOLY_POKUS.length))}
      </>,
    );
  }

  // strom
  const barvy: Barva[] = [
    { nazev: 'červená', mn: 'červených', pismeno: 'Č', pocet: tc },
    { nazev: 'modrá', mn: 'modrých', pismeno: 'M', pocet: tm },
  ];
  const r = tahyPostup(barvy, vraceni, JEVY[jev].jev);
  return obal(
    <>
      <p class="mpst-text">Ze sáčku vytáhneš postupně dvě kuličky. Strom ukáže všechny cesty a jejich pravděpodobnosti. Cesty, na kterých jev nastane, jsou zvýrazněné.</p>
      <div class="mpst-radek">
        <div class="mpst-par">
          <span>červené (Č)</span>
          <Stepper hodnota={tc} min={1} max={8} popis="Počet červených kuliček" onZmena={setTc} />
        </div>
        <div class="mpst-par">
          <span>modré (M)</span>
          <Stepper hodnota={tm} min={1} max={8} popis="Počet modrých kuliček" onZmena={setTm} />
        </div>
      </div>
      <div class="mpst-volba" role="group" aria-label="Vracení">
        <button type="button" class="chip" aria-pressed={!vraceni} onClick={() => setVraceni(false)}>
          bez vracení
        </button>
        <button type="button" class="chip" aria-pressed={vraceni} onClick={() => setVraceni(true)}>
          s vracením
        </button>
      </div>
      <div class="mpst-volba" role="group" aria-label="Jev">
        {JEVY.map((j, i) => (
          <button key={i} type="button" class="chip" aria-pressed={jev === i} onClick={() => setJev(i)}>
            {j.text}
          </button>
        ))}
      </div>
      <Diagram d={r.diagram} />
      <div class="mpst-vysledek" aria-live="polite">
        <Tex t={r.zaverTex.replace(/^P/, `P(\\text{${JEVY[jev].text}})`)} />
      </div>
      {ukolBox(UKOLY_STROM, ut, { c: tc, m: tm, vraceni, jev }, 'Zatím ne. Nastav sáček, vracení a jev podle úkolu.', () => setUt((ut + 1) % UKOLY_STROM.length))}
    </>,
  );
}

