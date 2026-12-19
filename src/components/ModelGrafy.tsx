import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import Diagram from './Diagram';
import { DIAGRAMY, FILMY, ZMRZLINA, cT, cX, oblasti2, osaOdNuly, primkaTrendu, procento, tabulkaCetnosti, uhel, zmeny, type DiagramZadani } from '../lib/grafy';

type Zalozka = 'kruh' | 'spojnice' | 'body' | 'venn';
const ZALOZKY: [Zalozka, string][] = [
  ['kruh', 'Sloupce a kruh'],
  ['spojnice', 'Spojnicový graf'],
  ['body', 'Bodový graf'],
  ['venn', 'Vennův diagram'],
];

interface Ukol<S> {
  text: string;
  hotovo: (s: S) => boolean;
  proc: string;
}

const UKOLY_KRUH: Ukol<{ c: number[]; puvodni: number[] }>[] = [
  { text: 'Nastav data tak, aby výseč „komedie“ byla přesně čtvrtina kruhu, tedy 90°.', hotovo: ({ c }) => uhel(c[0], c.reduce((a, b) => a + b, 0)) === 90, proc: 'Čtvrtina kruhu je čtvrtina všech kamarádů: komedie musí mít četnost rovnou čtvrtině součtu, třeba 5 z 20 nebo 6 z 24.' },
  { text: 'Přidej jednoho kamaráda jen ke kategorii „drama“. Sleduj úhly ostatních výsečí.', hotovo: ({ c, puvodni }) => c[3] > puvodni[3] && c.every((x, i) => i === 3 || x === puvodni[i]), proc: 'Ostatní kategorie mají pořád stejnou četnost, ale jejich výseče se zmenšily. Celek se zvětšil, a tak je každá z nich menší částí celku. Kruhový diagram ukazuje části celku, ne počty.' },
  { text: 'Nastav data tak, aby kruh tvořily jen dvě stejně velké výseče.', hotovo: ({ c }) => c.filter((x) => x > 0).length === 2 && new Set(c.filter((x) => x > 0)).size === 1, proc: 'Dvě stejné výseče jsou dvě poloviny: každá má 50 % a úhel 180°. Ostatní kategorie mají četnost 0, a tak výseč nemají.' },
];

const UKOLY_SPOJNICE: Ukol<{ i: number; navstivene: number[]; graf: 'doprava' | 'internet' }>[] = [
  { text: 'Graf sčítání vozidel: najdi úsek, kde počet aut nejvíc klesl.', hotovo: ({ navstivene, graf }) => graf === 'doprava' && navstivene.includes(1), proc: 'Mezi 8.30 a 9.30 klesl počet vozidel ze 195 na 147, to je o 48. Čára tam klesá nejprudčeji.' },
  { text: 'Graf sčítání vozidel: najdi úsek, kde počet aut nejvíc vzrostl.', hotovo: ({ navstivene, graf }) => graf === 'doprava' && navstivene.includes(5), proc: 'Mezi 12.30 a 13.30 vzrostl počet vozidel ze 76 na 164, o 88. Po skončení vyučování přijíždějí rodiče a autobusy.' },
  { text: 'Graf domácností s internetem: najdi rok, kdy přibylo nejvíc domácností.', hotovo: ({ navstivene, graf }) => graf === 'internet' && navstivene.includes(6), proc: 'Z roku 2007 na 2008 vzrostl podíl z 29,9 % na 39,5 %, o 9,6 procentního bodu. Čára je tam nejstrmější.' },
];

const UKOLY_VENN: Ukol<{ celkem: number; a: number; b: number; ab: number }>[] = [
  { text: 'Nastav třídu z výkladu: 28 žáků, 15 chodí na fotbal, 10 na florbal a 4 na oba kroužky.', hotovo: (s) => s.celkem === 28 && s.a === 15 && s.b === 10 && s.ab === 4, proc: 'Jen fotbal: 15 − 4 = 11, jen florbal: 10 − 4 = 6, nikam: 28 − (11 + 6 + 4) = 7.' },
  { text: 'Nech počty fotbalistů a florbalistů a nastav průnik tak, aby mimo kruhy nezbyl nikdo.', hotovo: (s) => s.celkem - (s.a + s.b - s.ab) === 0, proc: 'Mimo kruhy nikdo není, když celek = fotbal + florbal − oba. Čím větší průnik, tím víc žáků zbývá mimo kruhy.' },
  { text: 'Nastav průnik stejný jako počet florbalistů.', hotovo: (s) => s.ab === s.b && s.b > 0, proc: 'Všichni florbalisté chodí i na fotbal: část „jen florbal“ je prázdná (0). Kruh florbalu by mohl ležet celý uvnitř kruhu fotbalu.' },
];

/** Úkol pod modelem: text, splněno / zatím ne, tlačítko na další úkol. */
function UkolBox({ i, pocet, text, hotovo, proc, rada, dalsi }: { i: number; pocet: number; text: string; hotovo: boolean; proc: string; rada: string; dalsi: () => void }) {
  return (
    <div class="mgr-ukol">
      <p>
        <strong>
          Úkol {i + 1} z {pocet}:
        </strong>{' '}
        {text}
      </p>
      {hotovo ? (
        <p class="mgr-ok">
          ✓ Splněno. <TextSMat text={proc} />
        </p>
      ) : (
        <p class="mgr-ne">{rada}</p>
      )}
      <div class="mgr-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={dalsi}>
          Další úkol
        </button>
      </div>
    </div>
  );
}

/**
 * Interaktivní model k tématu 2.40. Žák mění četnosti a sleduje, jak se mění tabulka (relativní četnost,
 * úhel výseče), sloupcový a kruhový diagram; posouvá úsek po spojnicovém grafu a čte změnu; posouvá
 * hranici v bodovém grafu a počítá body, zapíná přímku trendu; nastavuje počty ve Vennově diagramu.
 * RVP ZV, Na začátku: „Čte a vytvoří grafický záznam souboru dat (tabulky, grafy, schémata, Vennovy
 * diagramy pro dvě i tři množiny).“
 */
export default function ModelGrafy() {
  const [zalozka, setZalozka] = useState<Zalozka>('kruh');
  // sloupce a kruh
  const [c, setC] = useState<number[]>(FILMY.cetnosti);
  const [puvodni, setPuvodni] = useState<number[]>(FILMY.cetnosti);
  const [uk, setUk] = useState(0);
  // spojnice
  const [graf, setGraf] = useState<'doprava' | 'internet'>('doprava');
  const [si, setSi] = useState(0);
  const [navstivene, setNavstivene] = useState<number[]>([0]);
  const [us, setUs] = useState(0);
  // body
  const [hranice, setHranice] = useState(4);
  const [trend, setTrend] = useState(false);
  // venn
  const [v, setV] = useState({ celkem: 28, a: 12, b: 10, ab: 3 });
  const [uv, setUv] = useState(0);

  const obal = (deti: ComponentChildren) => (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: jak se data mění v grafu</h3>
        </div>
      </div>
      <div class="seg mgr-seg" role="group" aria-label="Druh grafu">
        {ZALOZKY.map(([k, t]) => (
          <button key={k} type="button" aria-pressed={zalozka === k} onClick={() => setZalozka(k)}>
            {t}
          </button>
        ))}
      </div>
      {deti}
      <style>{`
        .seg.mgr-seg { max-width: 100%; margin-bottom: 8px; }
        @media (max-width: 560px) { .seg.mgr-seg { display: grid; grid-auto-flow: row; grid-template-columns: repeat(2, minmax(0, 1fr)); } .seg.mgr-seg button { padding: 8px 6px; } }
        .mgr-ovladani { display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 6px 12px; margin: 8px 0; }
        .mgr-ovladani label, .mgr-pole > span { display: block; font-size: .85rem; font-weight: 600; color: var(--ink-2); margin-bottom: 2px; }
        .mgr-radek { display: flex; flex-wrap: wrap; gap: 8px 16px; align-items: center; justify-content: center; margin: 6px 0; }
        .mgr-dva { display: grid; grid-template-columns: 1fr; gap: 4px; }
        @media (min-width: 700px) { .mgr-dva { grid-template-columns: 1fr 1fr; align-items: center; } }
        .mgr-cteni { text-align: center; margin: 6px 0; color: var(--ink-2); }
        .mgr-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mgr-ukol p { margin: 4px 0; }
        .mgr-ok { color: var(--ok); font-weight: 600; }
        .mgr-ne { color: var(--ink-3); }
        .mgr-chyba { color: var(--bad); font-weight: 600; text-align: center; }
        .mgr-tlacitka { display: flex; justify-content: center; margin-top: 6px; }
        .mgr-tlacitka button, .mgr-volba .chip { min-height: 40px; }
        .mgr-volba { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; }
        .mgr-volba .chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; }
        .mgr-volba .chip[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mgr-zaskrt { display: flex; gap: 8px; align-items: center; color: var(--ink-2); }
        .mgr-zaskrt input { width: 20px; height: 20px; accent-color: var(--accent); }
      `}</style>
    </div>
  );

  if (zalozka === 'kruh') {
    const n = c.reduce((a, b) => a + b, 0);
    const ukol = UKOLY_KRUH[uk];
    const sloupce: DiagramZadani = { druh: 'sloupcovy', kategorie: FILMY.kategorie, rady: [{ nazev: 'počet', hodnoty: c }], osa: osaOdNuly([...c, 6], 7), popisY: 'počet kamarádů', hodnotyNad: true };
    return obal(
      <>
        <p class="mgr-cteni">Anketa: oblíbený druh filmu (data z Math is Fun). Měň počty tlačítky − a +.</p>
        <div class="mgr-ovladani">
          {FILMY.kategorie.map((k, i) => (
            <div key={k} class="mgr-pole">
              <span>{k}</span>
              <Stepper
                hodnota={c[i]}
                min={0}
                max={12}
                popis={k}
                onZmena={(x) => {
                  const nove = c.map((y, j) => (j === i ? x : y));
                  if (nove.some((y) => y > 0)) setC(nove);
                }}
              />
            </div>
          ))}
        </div>
        <Diagram d={tabulkaCetnosti('druh filmu', FILMY.kategorie, c, { procenta: true, uhly: true })} />
        <div class="mgr-dva">
          <Diagram d={sloupce} />
          <Diagram d={{ druh: 'kruhovy', kategorie: FILMY.kategorie, hodnoty: c.map((x) => Math.round(uhel(x, n) * 10) / 10), popisky: 'uhly' }} />
        </div>
        <p class="mgr-cteni" aria-live="polite">
          Celkem <Tex t={cT(n)} />. Komedie: <Tex t={`\\frac{${c[0]}}{${n}} \\cdot 360^\\circ ${Number.isInteger(uhel(c[0], n) * 10) ? '=' : '\\doteq'} ${cT(Math.round(uhel(c[0], n) * 10) / 10)}^\\circ`} />, to je <Tex t={`${cT(Math.round(procento(c[0], n) * 10) / 10)}\\,\\%`} /> kruhu.
        </p>
        <UkolBox
          i={uk}
          pocet={UKOLY_KRUH.length}
          text={ukol.text}
          hotovo={ukol.hotovo({ c, puvodni })}
          proc={ukol.proc}
          rada="Zatím ne. Měň počty tlačítky − a +."
          dalsi={() => {
            setUk((uk + 1) % UKOLY_KRUH.length);
            setPuvodni(c);
          }}
        />
      </>,
    );
  }

  if (zalozka === 'spojnice') {
    const g = DIAGRAMY[graf];
    const h = g.rady[0].hodnoty;
    const kat = g.kategorie;
    const i = Math.min(si, h.length - 2);
    const z = zmeny(h)[i];
    const ukol = UKOLY_SPOJNICE[us];
    return obal(
      <>
        <div class="mgr-volba" role="group" aria-label="Graf">
          {(
            [
              ['doprava', 'Vozidla před školou (ČŠI)'],
              ['internet', 'Domácnosti s internetem (ČSÚ)'],
            ] as const
          ).map(([k, t]) => (
            <button
              key={k}
              type="button"
              class="chip"
              aria-pressed={graf === k}
              onClick={() => {
                setGraf(k);
                setSi(0);
                setNavstivene([0]);
              }}
            >
              {t}
            </button>
          ))}
        </div>
        <div class="mgr-radek">
          <span>Úsek:</span>
          <Stepper
            hodnota={i}
            min={0}
            max={h.length - 2}
            popis="Úsek grafu"
            format={(x) => `${kat[x]} → ${kat[x + 1]}`}
            onZmena={(x) => {
              setSi(x);
              if (!navstivene.includes(x)) setNavstivene([...navstivene, x]);
            }}
          />
        </div>
        <Diagram d={{ ...g, zvyraznit: [i, i + 1] }} />
        <p class="mgr-cteni" aria-live="polite">
          Od {kat[i]} do {kat[i + 1]}: <Tex t={`${cT(h[i + 1])} - ${cT(h[i])} = ${cT(z)}`} />. {z > 0 ? 'Hodnota vzrostla, čára stoupá.' : z < 0 ? 'Hodnota klesla, čára klesá.' : 'Hodnota se nezměnila.'} Čím strmější úsek, tím větší změna.
        </p>
        <UkolBox
          i={us}
          pocet={UKOLY_SPOJNICE.length}
          text={ukol.text}
          hotovo={ukol.hotovo({ i, navstivene, graf })}
          proc={ukol.proc}
          rada="Zatím ne. Vyber správný graf a posouvej úsek tlačítky − a +."
          dalsi={() => {
            setUs((us + 1) % UKOLY_SPOJNICE.length);
            setNavstivene([]);
          }}
        />
      </>,
    );
  }

  if (zalozka === 'body') {
    const g = DIAGRAMY.zmrzlina;
    const hodnota = hranice * 100;
    const nad = ZMRZLINA.filter((b) => b[1] > hodnota).length;
    const t = primkaTrendu(ZMRZLINA);
    const d: DiagramZadani = {
      ...g,
      vodorovna: hodnota,
      zvyraznit: ZMRZLINA.map((b, i) => (b[1] > hodnota ? i : -1)).filter((i) => i >= 0),
      trend: trend ? [10, t.q + t.k * 10, 26, t.q + t.k * 26] : undefined,
    };
    return obal(
      <>
        <p class="mgr-cteni">Zmrzlinárna zapisovala 12 dní teplotu a tržbu (data z Math is Fun). Každý bod je jeden den.</p>
        <div class="mgr-radek">
          <span>Hranice tržby:</span>
          <Stepper hodnota={hranice} min={1} max={6} popis="Hranice tržby" format={(x) => `${x * 100} USD`} onZmena={setHranice} />
          <label class="mgr-zaskrt">
            <input type="checkbox" checked={trend} onChange={(e) => setTrend((e.target as HTMLInputElement).checked)} /> přímka trendu
          </label>
        </div>
        <Diagram d={d} />
        <p class="mgr-cteni" aria-live="polite">
          Nad hranicí {cX(hodnota)} USD je {nad} {nad === 1 ? 'bod' : nad >= 2 && nad <= 4 ? 'body' : 'bodů'}: tolik dní byla tržba větší než {cX(hodnota)} USD.
          {trend && ' Přímka trendu stoupá: čím tepleji, tím většinou vyšší tržba. Body ale neleží přesně na ní, závislost není dokonalá.'}
        </p>
      </>,
    );
  }

  // Vennův diagram
  let oblasti: number[] | null = null;
  let chyba = '';
  try {
    oblasti = oblasti2(v);
  } catch (e) {
    chyba = e instanceof Error ? e.message : 'Takové počty nejdou.';
  }
  const ukol = UKOLY_VENN[uv];
  const nastav = (k: keyof typeof v) => (x: number) => setV({ ...v, [k]: x });
  return obal(
    <>
      <div class="mgr-ovladani">
        <div class="mgr-pole">
          <span>žáků ve třídě</span>
          <Stepper hodnota={v.celkem} min={1} max={35} popis="Žáků ve třídě" onZmena={nastav('celkem')} />
        </div>
        <div class="mgr-pole">
          <span>fotbal</span>
          <Stepper hodnota={v.a} min={0} max={35} popis="Fotbal" onZmena={nastav('a')} />
        </div>
        <div class="mgr-pole">
          <span>florbal</span>
          <Stepper hodnota={v.b} min={0} max={35} popis="Florbal" onZmena={nastav('b')} />
        </div>
        <div class="mgr-pole">
          <span>oba kroužky</span>
          <Stepper hodnota={v.ab} min={0} max={35} popis="Oba kroužky" onZmena={nastav('ab')} />
        </div>
      </div>
      {oblasti ? (
        <>
          <Diagram d={{ druh: 'venn', mnoziny: ['fotbal', 'florbal'], oblasti, univerzum: `třída (${v.celkem})` }} />
          <p class="mgr-cteni" aria-live="polite">
            Jen fotbal <Tex t={`${v.a} - ${v.ab} = ${oblasti[0]}`} />, jen florbal <Tex t={`${v.b} - ${v.ab} = ${oblasti[1]}`} />, nikam <Tex t={`${v.celkem} - (${oblasti[0]} + ${oblasti[1]} + ${v.ab}) = ${oblasti[3]}`} />.
          </p>
        </>
      ) : (
        <p class="mgr-chyba" role="alert">
          {chyba}
        </p>
      )}
      <UkolBox i={uv} pocet={UKOLY_VENN.length} text={ukol.text} hotovo={!!oblasti && ukol.hotovo(v)} proc={ukol.proc} rada="Zatím ne. Měň počty tlačítky − a +." dalsi={() => setUv((uv + 1) % UKOLY_VENN.length)} />
    </>,
  );
}
