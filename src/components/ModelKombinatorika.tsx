import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import Diagram from './Diagram';
import { MAX_STROM, kombinaceSkupin, pocetVyberu, strom, tabulkaDvojic, textVysledku } from '../lib/kombinatorika';
import type { DiagramZadani } from '../lib/grafy';

type Zalozka = 'strom' | 'tahy';
const ZALOZKY: [Zalozka, string][] = [
  ['strom', 'Svačina a strom'],
  ['tahy', 'S vracením, bez vracení'],
];

const PECIVO = ['rohlík', 'bageta', 'houska', 'loupák'];
const NAPLN = ['sýr', 'šunka', 'vejce', 'tuňák'];
const PITI = ['čaj', 'džus', 'voda', 'kakao'];
const KULICKY = ['A', 'B', 'C', 'D', 'E', 'F'];

interface Ukol<S> {
  text: string;
  hotovo: (s: S) => boolean;
  proc: string;
}

interface StavS {
  a: number;
  b: number;
  c: number;
  piti: boolean;
}
const UKOLY_STROM: Ukol<StavS>[] = [
  { text: 'Nastav 3 druhy pečiva a 2 náplně (bez pití). Kolik je různých svačin? Spočítej cesty ve stromu.', hotovo: (s) => s.a === 3 && s.b === 2 && !s.piti, proc: 'Z každého ze 3 druhů pečiva vedou 2 větve s náplní, cest je $3 \\cdot 2 = 6$. Tohle je pravidlo součinu.' },
  { text: 'Přidej pití se 2 druhy. Co se stane s počtem svačin?', hotovo: (s) => s.a === 3 && s.b === 2 && s.piti && s.c === 2, proc: 'Každá z 6 cest se na konci rozdvojí, svačin je dvakrát víc: $3 \\cdot 2 \\cdot 2 = 12$.' },
  { text: 'Nastav u jedné skupiny jen 1 možnost. Jak se změní strom a počet?', hotovo: (s) => s.a === 1 || s.b === 1 || (s.piti && s.c === 1), proc: 'Z každé větve vede jen jedna další, počet se nezmění. Násobení jedničkou výsledek nemění.' },
  { text: 'Najdi nastavení se všemi třemi skupinami, při kterém je přesně 24 svačin.', hotovo: (s) => s.piti && s.a * s.b * s.c === 24, proc: 'Třeba $2 \\cdot 3 \\cdot 4 = 24$ nebo $4 \\cdot 3 \\cdot 2 = 24$. Na pořadí kroků v pravidle součinu nezáleží, strom má pokaždé 24 cest. Takový strom už se ale špatně kreslí, a proto se vyplatí násobit.' },
];

interface StavT {
  n: number;
  vraceni: boolean;
  poradi: boolean;
}
const UKOLY_TAHY: Ukol<StavT>[] = [
  { text: 'Nastav 4 kuličky, s vracením, na pořadí záleží. Kolik je dvojic (1. tah, 2. tah)?', hotovo: (s) => s.n === 4 && s.vraceni && s.poradi, proc: 'Tabulka je plná: $4 \\cdot 4 = 16$ dvojic. Kulička se vrací, a tak může padnout i stejná dvakrát (AA, BB …).' },
  { text: 'Přepni na bez vracení. Která políčka zmizela a proč?', hotovo: (s) => s.n === 4 && !s.vraceni && s.poradi, proc: 'Zmizela úhlopříčka AA, BB, CC, DD: vytaženou kuličku podruhé vytáhnout nejde. Zbývá $4 \\cdot 3 = 12$ dvojic.' },
  { text: 'Teď nastav, že na pořadí nezáleží (pořád bez vracení). Kolik dvojic zbylo?', hotovo: (s) => s.n === 4 && !s.vraceni && !s.poradi, proc: 'AB a BA je totéž, z každé dvojice políček zůstane jedno: $\\frac{4 \\cdot 3}{2} = 6$. Stejně je to se zápasy 4 družstev, která hrají každé s každým (ilustrativní úloha RVP).' },
  { text: 'Kolik kuliček je potřeba, aby bez vracení a bez ohledu na pořadí bylo přesně 15 dvojic?', hotovo: (s) => !s.vraceni && !s.poradi && s.n === 6, proc: 'Se 6 kuličkami: $\\frac{6 \\cdot 5}{2} = 15$. Tolik zápasů odehraje 6 týmů, když hraje každý s každým jednou.' },
];

/** Počet dvojic a výpočet v LaTeXu. */
function vypocet(n: number, vraceni: boolean, poradi: boolean): string {
  const p = pocetVyberu(n, 2, { vraceni, poradi });
  if (vraceni && poradi) return `${n} \\cdot ${n} = ${p}`;
  if (poradi) return `${n} \\cdot ${n - 1} = ${p}`;
  if (!vraceni) return `\\frac{${n} \\cdot ${n - 1}}{2} = ${p}`;
  return `${n} + \\frac{${n} \\cdot ${n - 1}}{2} = ${p}`;
}

/**
 * Interaktivní model k tématu 2.43. Svačina: žák volí počet druhů pečiva, náplně a pití, strom se kreslí
 * a počet svačin je součin. RVP ZV, Na cestě: „Reprezentuje situaci vhodným způsobem, např. stromovým
 * grafem.“; ilustrace „Svačinová kombinace“ (stromový diagram a princip součinu). Tahy: tabulka všech
 * dvojic dvou tahů, žák přepíná s vracením / bez vracení a záleží / nezáleží na pořadí a vidí, která
 * políčka vypadnou. RVP ZV, Splněno: „Systematicky vypíše všechny možné výsledky … buď s vrácením
 * vybraného předmětu do sady, nebo bez jeho vrácení.“
 */
export default function ModelKombinatorika() {
  const [zalozka, setZalozka] = useState<Zalozka>('strom');
  const [a, setA] = useState(2);
  const [b, setB] = useState(2);
  const [c, setC] = useState(2);
  const [piti, setPiti] = useState(false);
  const [us, setUs] = useState(0);
  const [n, setN] = useState(3);
  const [vraceni, setVraceni] = useState(true);
  const [poradi, setPoradi] = useState(true);
  const [tah, setTah] = useState<[number, number] | null>(null);
  const [ut, setUt] = useState(0);

  const obal = (deti: ComponentChildren) => (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: všechny možnosti</h3>
        </div>
      </div>
      <div class="seg mk-seg" role="group" aria-label="Pokus">
        {ZALOZKY.map(([k, t]) => (
          <button key={k} type="button" aria-pressed={zalozka === k} onClick={() => setZalozka(k)}>
            {t}
          </button>
        ))}
      </div>
      {deti}
      <style>{`
        .seg.mk-seg { max-width: 100%; margin-bottom: 8px; }
        .mk-text { text-align: center; color: var(--ink-2); margin: 6px 0; }
        .mk-mrizka { display: grid; grid-template-columns: auto auto; gap: 6px 12px; align-items: center; justify-content: center; margin: 8px 0; }
        .mk-mrizka > span { font-weight: 600; color: var(--ink-2); font-size: .92rem; }
        .mk-volba { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; }
        .mk-volba .chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .88rem; min-height: 40px; }
        .mk-volba .chip[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mk-pocet { text-align: center; font-size: 1.05rem; margin: 8px 0; }
        .mk-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mk-ukol p { margin: 4px 0; }
        .mk-ok { color: var(--ok); font-weight: 600; }
        .mk-ne { color: var(--ink-3); }
        .mk-tlacitka { display: flex; justify-content: center; margin-top: 6px; gap: 8px; flex-wrap: wrap; }
        .mk-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );

  const ukolBox = <S,>(uk: Ukol<S>[], i: number, s: S, rada: string, dalsi: () => void) => (
    <div class="mk-ukol">
      <p>
        <strong>
          Úkol {i + 1} z {uk.length}:
        </strong>{' '}
        {uk[i].text}
      </p>
      {uk[i].hotovo(s) ? (
        <p class="mk-ok">
          ✓ Splněno. <TextSMat text={uk[i].proc} />
        </p>
      ) : (
        <p class="mk-ne">{rada}</p>
      )}
      <div class="mk-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={dalsi}>
          Další úkol
        </button>
      </div>
    </div>
  );

  if (zalozka === 'strom') {
    const skupiny = [PECIVO.slice(0, a), NAPLN.slice(0, b), ...(piti ? [PITI.slice(0, c)] : [])];
    const pocty = skupiny.map((s) => s.length);
    const p = pocty.reduce((x, y) => x * y, 1);
    const d: DiagramZadani | null = p <= MAX_STROM ? strom(kombinaceSkupin(skupiny), { urovne: ['pečivo', 'náplň', ...(piti ? ['pití'] : [])] }) : null;
    return obal(
      <>
        <p class="mk-text">Svačina je jedno pečivo, jedna náplň{piti ? ' a jedno pití' : ''}. Měň, z kolika druhů vybíráš, a sleduj strom.</p>
        <div class="mk-mrizka">
          <span>Pečivo</span>
          <Stepper hodnota={a} min={1} max={4} popis="Druhů pečiva" onZmena={setA} />
          <span>Náplň</span>
          <Stepper hodnota={b} min={1} max={4} popis="Druhů náplně" onZmena={setB} />
          <span>Pití</span>
          {piti ? (
            <Stepper hodnota={c} min={1} max={4} popis="Druhů pití" onZmena={setC} />
          ) : (
            <button type="button" class="btn btn-ghost" onClick={() => setPiti(true)}>
              Přidat pití
            </button>
          )}
        </div>
        {piti && (
          <div class="mk-tlacitka">
            <button type="button" class="btn btn-ghost" onClick={() => setPiti(false)}>
              Odebrat pití
            </button>
          </div>
        )}
        <p class="mk-pocet" aria-live="polite">
          Počet svačin: <Tex t={`${pocty.join(' \\cdot ')} = ${p}`} />
        </p>
        {d ? <Diagram d={d} /> : <p class="mk-text">Strom by měl {p} cest. To už se na obrazovku nevejde, pravidlo součinu je ale spočítá hned.</p>}
        {ukolBox(UKOLY_STROM, us, { a, b, c, piti }, 'Zatím ne. Nastav počty tlačítky − a +.', () => setUs((us + 1) % UKOLY_STROM.length))}
      </>,
    );
  }

  const prvky = KULICKY.slice(0, n);
  const t = tabulkaDvojic(prvky, { vraceni, poradi });
  if (tah && t.druh === 'tabulka') {
    // na pořadí nezáleží: tah B, A se ukáže v políčku AB
    const [i, j] = !poradi && tah[1] < tah[0] ? [tah[1], tah[0]] : tah;
    t.zvyraznitBunky = [[i, j + 1]];
  }
  const tahni = () => {
    const i = Math.floor(Math.random() * n);
    let j = Math.floor(Math.random() * (vraceni ? n : n - 1));
    if (!vraceni && j >= i) j++;
    setTah([i, j]);
  };
  return obal(
    <>
      <p class="mk-text">V sáčku jsou kuličky s písmeny. Vytáhneš jednu, pak druhou. V řádku je 1. tah, ve sloupci 2. tah.</p>
      <div class="mk-mrizka">
        <span>Kuliček</span>
        <Stepper
          hodnota={n}
          min={2}
          max={6}
          popis="Počet kuliček"
          onZmena={(v) => {
            setN(v);
            setTah(null);
          }}
        />
      </div>
      <div class="mk-volba" role="group" aria-label="Vrací se kulička?">
        {[true, false].map((v) => (
          <button
            key={String(v)}
            type="button"
            class="chip"
            aria-pressed={vraceni === v}
            onClick={() => {
              setVraceni(v);
              setTah(null);
            }}
          >
            {v ? 's vracením' : 'bez vracení'}
          </button>
        ))}
      </div>
      <div class="mk-volba" role="group" aria-label="Záleží na pořadí?">
        {[true, false].map((v) => (
          <button key={String(v)} type="button" class="chip" aria-pressed={poradi === v} onClick={() => setPoradi(v)}>
            {v ? 'na pořadí záleží' : 'na pořadí nezáleží'}
          </button>
        ))}
      </div>
      <Diagram d={t} />
      <p class="mk-pocet" aria-live="polite">
        Počet dvojic: <Tex t={vypocet(n, vraceni, poradi)} />
      </p>
      <p class="mk-text">
        {!vraceni && 'Pomlčka: stejnou kuličku podruhé vytáhnout nejde. '}
        {!poradi && 'Tečka: tahle dvojice už v tabulce je, jen v opačném pořadí. '}
      </p>
      <div class="mk-tlacitka">
        <button type="button" class="btn btn-primary" onClick={tahni}>
          Vytáhnout dvě kuličky
        </button>
      </div>
      {tah && (
        <p class="mk-text" aria-live="polite">
          Vytáhl/a jsi {prvky[tah[0]]}, pak {prvky[tah[1]]}: výsledek {textVysledku(!poradi && tah[1] < tah[0] ? [prvky[tah[1]], prvky[tah[0]]] : [prvky[tah[0]], prvky[tah[1]]])} je v tabulce zvýrazněný.
        </p>
      )}
      {ukolBox(UKOLY_TAHY, ut, { n, vraceni, poradi }, 'Zatím ne. Nastav počet kuliček a přepínače.', () => setUt((ut + 1) % UKOLY_TAHY.length))}
    </>,
  );
}
