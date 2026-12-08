import { useEffect, useRef, useState } from 'preact/hooks';
import katex from 'katex';
import Tex from './Tex';
import TextSMat from './TextSMat';
import { cestyOperaci, nazevOperace, prectiVyrazP, pripraveny, procNe, provedNa, startModelu, texP, texVysledku, hodnotaP, uzelNa, type UzelP } from '../lib/poradi';
import type { Rezim } from '../lib/racionalni';

/** Příklady od nejjednoduššího; poslední mají zlomky, desetinná čísla, mocniny a více druhů závorek. */
const PRIKLADY = [
  '2 + 3 · 4',
  '12 : 3 · 2',
  '20 - (8 - 3) · 2',
  '3 · 2^2 - 10 : 5',
  '[2 · (3 + 4)] - 5',
  '-3^2 + (-3)^2',
  '(2 + 4)/(5 - 2) + 1',
  '0,5 + 3/4 · 2',
  '{3 - [5 - (7 + 1)] · 2} · (-5) + 2',
  '√(9 + 16) - 2^3 : 4',
];

interface Zaznam {
  pred: string;
  det: string;
  po: string;
}

/** Operace, kterou je dobré spočítat teď: nejvyšší přednost, nejdřív ve vnořených částech. */
function doporucena(u: UzelP): string | null {
  const pripr = cestyOperaci(u).filter((c) => pripraveny(uzelNa(u, c)!));
  if (!pripr.length) return null;
  const tr = (c: string) => {
    const x = uzelNa(u, c)!;
    return x.t === 'pow' || x.t === 'sqrt' ? 0 : x.t === 'o' && (x.op === '+' || x.op === '-') ? 2 : 1;
  };
  return [...pripr].sort((a, b) => b.split('.').length - a.split('.').length || tr(a) - tr(b))[0];
}

/**
 * Interaktivní model k tématu 2.15: žák klikne na operaci (znaménko, mocnitel, odmocninu nebo
 * zlomek), kterou spočítá jako další. Když je správná, model ji spočítá a výraz se zkrátí. Když ne,
 * vysvětlí, proč ještě nejde (přednost, zleva doprava, závorka).
 */
export default function ModelPoradi() {
  const [index, setIndex] = useState(0);
  const [stav, setStav] = useState(() => startModelu(PRIKLADY[0]));
  const [u, setU] = useState<UzelP>(stav.u);
  const [rez, setRez] = useState<Rezim>(stav.rez);
  const [zaznamy, setZaznamy] = useState<Zaznam[]>([]);
  const [zprava, setZprava] = useState<{ ok: boolean; text: string } | null>(null);
  const [spatne, setSpatne] = useState<string | undefined>();
  const [nove, setNove] = useState<string | undefined>();
  const obal = useRef<HTMLDivElement>(null);

  function nacti(i: number) {
    const s = startModelu(PRIKLADY[i]);
    setIndex(i);
    setStav(s);
    setU(s.u);
    setRez(s.rez);
    setZaznamy([]);
    setZprava(null);
    setSpatne(undefined);
    setNove(undefined);
  }

  function klik(cesta: string) {
    const x = provedNa(u, cesta, rez);
    if (!x) {
      setSpatne(cesta);
      setNove(undefined);
      setZprava({ ok: false, text: procNe(u, cesta) || 'Tuhle operaci ještě nejde spočítat.' });
      return;
    }
    setZaznamy([...zaznamy, { pred: texP(u), det: x.det, po: texP(x.u) }]);
    setU(x.u);
    setSpatne(undefined);
    setNove(x.nove);
    setZprava({ ok: true, text: x.u.t === 'c' ? 'Hotovo, výsledek máš.' : `Správně: $${x.det}$` });
  }

  function poradit() {
    const c = doporucena(u);
    if (!c) return;
    setSpatne(undefined);
    setNove(c);
    setZprava({ ok: true, text: `Zkus ${nazevOperace(uzelNa(u, c)!) === 'zlomek' ? 'zlomek' : `tuhle operaci (${nazevOperace(uzelNa(u, c)!)})`}, je zvýrazněná.` });
  }

  const hotovo = u.t === 'c';
  const html = katex.renderToString(texP(u, { klik: !hotovo, spatne, nove }), {
    displayMode: true,
    throwOnError: false,
    strict: false,
    trust: (ctx) => ctx.command === '\\htmlData' || ctx.command === '\\htmlClass',
  });

  // klikací místa ovladatelná i klávesnicí a čtečkou
  useEffect(() => {
    const el = obal.current;
    if (!el) return;
    el.querySelectorAll<HTMLElement>('[data-op]').forEach((x) => {
      const uz = uzelNa(u, x.dataset.op!);
      x.tabIndex = 0;
      x.setAttribute('role', 'button');
      x.setAttribute('aria-label', `Spočítat: ${uz ? nazevOperace(uz) : 'operace'}`);
    });
  }, [u, spatne, nove]);

  const najdiCestu = (e: Event) => (e.target as HTMLElement).closest<HTMLElement>('[data-op]')?.dataset.op;

  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Co spočítáš jako první?</h3>
        </div>
      </div>
      <div class="mp-priklady" role="group" aria-label="Vyber příklad">
        {PRIKLADY.map((p, i) => (
          <button key={p} type="button" class="chip mp-chip" aria-pressed={i === index} onClick={() => nacti(i)}>
            {i + 1}
          </button>
        ))}
      </div>
      <p class="mp-pokyn">
        {hotovo ? 'Výpočet je hotový. Vyber další příklad.' : 'Klikni na znaménko operace, kterou spočítáš jako další. U mocniny klikni na mocnitel, u odmocniny a zlomku na ně celé.'}
      </p>
      <div
        ref={obal}
        class="mp-vyraz"
        onClick={(e) => {
          const c = najdiCestu(e);
          if (c && !hotovo) klik(c);
        }}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          const c = najdiCestu(e);
          if (c && !hotovo) {
            e.preventDefault();
            klik(c);
          }
        }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {stav.krok && zaznamy.length === 0 && (
        <p class="mp-zprava">
          <TextSMat text={`Zadání: $${texP(prectiVyrazP(PRIKLADY[index]))}$. ${stav.krok.popis}`} />
        </p>
      )}
      <div aria-live="polite">
        {zprava && (
          <div class={`fb ${zprava.ok ? 'fb-spravne' : 'fb-spatne'}`}>
            <TextSMat text={zprava.text} />
          </div>
        )}
      </div>
      <div class="mp-tlacitka">
        {!hotovo && (
          <button type="button" class="btn" onClick={poradit}>
            Poradit
          </button>
        )}
        <button type="button" class="btn" onClick={() => nacti(index)}>
          Znovu
        </button>
        <button type="button" class="btn btn-primary" onClick={() => nacti((index + 1) % PRIKLADY.length)}>
          Další příklad
        </button>
      </div>
      {zaznamy.length > 0 && (
        <ol class="mp-zaznam">
          {zaznamy.map((z, i) => (
            <li key={i}>
              <Tex t={`${z.pred} = ${z.po}`} />
            </li>
          ))}
        </ol>
      )}
      {hotovo && (
        <p class="mp-vysledek">
          <strong>Výsledek: </strong>
          <Tex t={`${texP(startModelu(PRIKLADY[index]).u)} = ${texVysledku(hodnotaP(u), rez)}`} />
        </p>
      )}
      <style>{`
        .mp-priklady { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 8px; }
        .mp-chip { cursor: pointer; border: 1px solid var(--line); font: inherit; min-width: 40px; min-height: 36px; justify-content: center; }
        .mp-chip[aria-pressed="true"] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mp-pokyn { margin: 4px 0 0; color: var(--ink-2); }
        .mp-vyraz { font-size: 1.3rem; overflow-x: auto; overflow-y: hidden; padding: 4px 0; }
        .mp-vyraz [data-op] { cursor: pointer; border-radius: 4px; padding: 0 2px; outline-offset: 1px; transition: background .15s; }
        .mp-vyraz [data-op]:hover { background: var(--accent-soft); }
        .mp-vyraz [data-op]:focus-visible { outline: 2px solid var(--accent); }
        .mp-vyraz .mp-spatne { color: var(--bad); background: var(--bad-soft); border-radius: 4px; }
        .mp-vyraz .mp-nove { color: var(--ok); background: var(--ok-soft); border-radius: 4px; }
        .mp-zprava { color: var(--ink-2); margin: 4px 0; }
        .mp-tlacitka { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
        .mp-zaznam { margin: 12px 0 0; padding-left: 1.6em; }
        .mp-zaznam li { overflow-x: auto; overflow-y: hidden; padding: 2px 0; }
        .mp-vysledek { margin: 8px 0 0; overflow-x: auto; overflow-y: hidden; }
      `}</style>
    </div>
  );
}
