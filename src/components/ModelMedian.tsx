import { useMemo, useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import Tex from './Tex';
import TextSMat from './TextSMat';
import Stepper from './Stepper';
import Diagram from './Diagram';
import { METODY_VYBERU, cS, median, mist, mody, prumer, seznamText, skola, soucet, vyberVzorku, xS, zaokr, type MetodaVyberu } from '../lib/statistika';

type Zalozka = 'odlehla' | 'vzorek';
const ZALOZKY: [Zalozka, string][] = [
  ['odlehla', 'Odlehlá hodnota'],
  ['vzorek', 'Výběr vzorku'],
];

/** Cesta do školy v minutách, poslední žák se nastavuje. */
const ZAKLAD = [10, 15, 15, 20, 25, 30];

interface Ukol<S> {
  text: string;
  hotovo: (s: S) => boolean;
  proc: string;
}

const UKOLY_ODLEHLA: Ukol<number>[] = [
  { text: 'Sedmý žák bydlí daleko: nastav mu cestu 120 minut. Co udělá průměr a co medián?', hotovo: (x) => x === 120, proc: 'Průměr vyskočil na $\\frac{235}{7} \\doteq 33{,}57$ minuty, medián zůstal 20 minut. Šest ze sedmi žáků jde do školy kratší dobu, než je průměr. Medián popisuje „obvyklou“ cestu lépe.' },
  { text: 'Najdi takovou cestu sedmého žáka, aby průměr a medián byly stejné.', hotovo: (x) => prumer([...ZAKLAD, x]) === median([...ZAKLAD, x]), proc: 'Při 25 minutách je průměr $\\frac{140}{7} = 20$ a medián taky 20. Hodnoty jsou rozložené kolem středu rovnoměrně.' },
  { text: 'Nastav sedmému žákovi nejkratší cestu, 0 minut. Který údaj se posunul víc?', hotovo: (x) => x === 0, proc: 'Průměr klesl na $\\frac{115}{7} \\doteq 16{,}43$, medián na 15. Medián se posunul jen o jedno místo v pořadí, průměr ovlivní velikost každé hodnoty.' },
];

interface StavV {
  historie: Record<string, number[]>;
  metody: MetodaVyberu[];
}
const UKOLY_VZOREK: Ukol<StavV>[] = [
  { text: 'Vyber aspoň pětkrát náhodný vzorek 20 žáků. Jak daleko jsou průměry vzorků od průměru celé školy?', hotovo: (s) => (s.historie['nahodny-20']?.length ?? 0) >= 5, proc: 'Průměry kolísají kolem průměru školy: jednou vyjdou trochu výš, jindy trochu níž. Náhodný vzorek není přesný, ale není zkreslený.' },
  { text: 'Vyber vzorek jen z basketbalového kroužku. Je průměrná výška vyšší, nebo nižší než u celé školy?', hotovo: (s) => s.metody.includes('basketbal'), proc: 'Basketbalisté bývají vyšší než ostatní. Takový vzorek je zkreslený: průměr vychází moc vysoký, a to i když vybereš všechny členy kroužku.' },
  { text: 'Zvětši náhodný vzorek na 100 žáků a vyber ho aspoň třikrát. Kolísají průměry víc, nebo méně než u 20 žáků?', hotovo: (s) => (s.historie['nahodny-100']?.length ?? 0) >= 3, proc: 'Čím větší náhodný vzorek, tím méně jeho průměr kolísá a tím blíž bývá průměru celé školy.' },
  { text: 'Vyber vzorek jen ze třídy 6. A. Proč vychází průměr jinak než u celé školy?', hotovo: (s) => s.metody.includes('trida'), proc: 'V 6. A jsou nejmladší žáci, a tak jsou menší než průměrný žák školy. Vzorek z jedné třídy nepředstavuje celou školu.' },
];

const W = 320;

/**
 * Interaktivní model k tématu 2.42. Odlehlá hodnota: žák mění jednu hodnotu v tečkovém diagramu a sleduje,
 * jak se posouvá průměr a medián. Výběr vzorku: smyšlená škola s 300 žáky, žák vybírá vzorky různým
 * způsobem a různé velikosti a porovnává průměr vzorku s průměrem celé školy. RVP ZV, Splněno: „Rozpozná
 * vliv odlehlých hodnot v souboru dat na průměr a medián.“, „Určí vhodné metody výběru vzorku tak, aby se
 * jeho charakteristika co nejvíce blížila charakteristice celého souboru.“
 */
export default function ModelMedian() {
  const [zalozka, setZalozka] = useState<Zalozka>('odlehla');
  const [x, setX] = useState(20);
  const [uo, setUo] = useState(0);
  const zaci = useMemo(() => skola(), []);
  const [metoda, setMetoda] = useState<MetodaVyberu>('nahodny');
  const [velikost, setVelikost] = useState(4); // ×5 žáků
  const [seed, setSeed] = useState(0);
  const [vybrani, setVybrani] = useState<number[]>([]);
  const [historie, setHistorie] = useState<Record<string, number[]>>({});
  const [metody, setMetody] = useState<MetodaVyberu[]>([]);
  const [uv, setUv] = useState(0);

  const obal = (deti: ComponentChildren) => (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Pokus: odlehlé hodnoty a výběr vzorku</h3>
        </div>
      </div>
      <div class="seg mmd-seg" role="group" aria-label="Pokus">
        {ZALOZKY.map(([k, t]) => (
          <button key={k} type="button" aria-pressed={zalozka === k} onClick={() => setZalozka(k)}>
            {t}
          </button>
        ))}
      </div>
      {deti}
      <style>{`
        .seg.mmd-seg { max-width: 100%; margin-bottom: 8px; }
        .mmd-text { text-align: center; color: var(--ink-2); margin: 6px 0; }
        .mmd-radek { display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: center; margin: 6px 0; }
        .mmd-posuvnik { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 420px; margin: 6px auto; }
        .mmd-posuvnik label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mmd-posuvnik input[type=range] { width: 100%; min-width: 0; accent-color: var(--accent); }
        .mmd-volba { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin: 6px 0; }
        .mmd-volba .chip { cursor: pointer; border: 1px solid var(--line); font: inherit; font-size: .85rem; min-height: 40px; }
        .mmd-volba .chip[aria-pressed='true'] { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
        .mmd-legenda { display: flex; flex-wrap: wrap; gap: 6px 16px; justify-content: center; font-size: .85rem; color: var(--ink-2); }
        .mmd-ukol { border-top: 1px solid var(--line); margin-top: 10px; padding-top: 8px; }
        .mmd-ukol p { margin: 4px 0; }
        .mmd-ok { color: var(--ok); font-weight: 600; }
        .mmd-ne { color: var(--ink-3); }
        .mmd-tlacitka { display: flex; justify-content: center; margin-top: 6px; gap: 8px; flex-wrap: wrap; }
        .mmd-tlacitka button { min-height: 40px; }
      `}</style>
    </div>
  );

  const ukolBox = <S,>(uk: Ukol<S>[], i: number, s: S, rada: string, dalsi: () => void) => (
    <div class="mmd-ukol">
      <p>
        <strong>
          Úkol {i + 1} z {uk.length}:
        </strong>{' '}
        {uk[i].text}
      </p>
      {uk[i].hotovo(s) ? (
        <p class="mmd-ok">
          ✓ Splněno. <TextSMat text={uk[i].proc} />
        </p>
      ) : (
        <p class="mmd-ne">{rada}</p>
      )}
      <div class="mmd-tlacitka">
        <button type="button" class="btn btn-ghost" onClick={dalsi}>
          Další úkol
        </button>
      </div>
    </div>
  );

  if (zalozka === 'odlehla') {
    const data = [...ZAKLAD, x];
    const p = prumer(data);
    const m = median(data);
    const mo = mody(data);
    const pT = mist(p) <= 2 ? `= ${cS(p)}` : `\\doteq ${cS(zaokr(p, 2))}`;
    return obal(
      <>
        <p class="mmd-text">Sedm žáků napsalo, kolik minut jim trvá cesta do školy. Šest údajů je pevných, sedmý měníš posuvníkem.</p>
        <div class="mmd-posuvnik">
          <label for="mmd-x">7. žák</label>
          <input id="mmd-x" type="range" min={0} max={120} step={5} value={x} onInput={(e) => setX(Number((e.target as HTMLInputElement).value))} />
          <Stepper hodnota={x / 5} min={0} max={24} popis="Cesta 7. žáka" format={(v) => `${v * 5} min`} onZmena={(v) => setX(v * 5)} />
        </div>
        <Diagram d={{ druh: 'teckovy', hodnoty: data, osa: [0, 120, 10], popis: 'cesta do školy (min)', prumer: zaokr(p, 2), median: m, zvyraznit: [6] }} />
        <p class="mmd-text" aria-live="polite">
          Data: {seznamText(data)}. Průměr <Tex t={`\\frac{${soucet(data)}}{7} ${pT}`} />, medián <Tex t={cS(m)} /> (4. hodnota po seřazení), {mo.length === 1 ? <>modus <Tex t={cS(mo[0])} /></> : <>mody {mo.map(xS).join(' a ')}</>}.
        </p>
        {ukolBox(UKOLY_ODLEHLA, uo, x, 'Zatím ne. Posouvej hodnotu sedmého žáka.', () => setUo((uo + 1) % UKOLY_ODLEHLA.length))}
      </>,
    );
  }

  // výběr vzorku
  const n = velikost * 5;
  const celek = prumer(zaci.map((z) => z.vyska));
  const klic = `${metoda}-${n}`;
  const h = historie[klic] ?? [];
  const pv = vybrani.length ? prumer(vybrani.map((i) => zaci[i].vyska)) : null;
  const vyber = () => {
    const s = seed + 1;
    const idx = vyberVzorku(zaci, metoda, n, s * 7919 + 13);
    const pr = zaokr(prumer(idx.map((i) => zaci[i].vyska)), 1);
    setSeed(s);
    setVybrani(idx);
    setHistorie({ ...historie, [klic]: [...(historie[klic] ?? []), pr].slice(-10) });
    if (!metody.includes(metoda)) setMetody([...metody, metoda]);
  };
  const vyb = new Set(vybrani);
  const ML = 32;
  const dx = (W - ML - 6) / 25;
  const dy = 13;
  const tridy = [...new Set(zaci.map((z) => z.trida))];
  const HS = tridy.length * dy + 8;
  return obal(
    <>
      <p class="mmd-text">
        Smyšlená škola má 300 žáků, 12 tříd po 25. Výšku známe u všech: průměr celé školy je <Tex t={`${cS(zaokr(celek, 1))}\\ \\text{cm}`} />. Zjisti, jak blízko se k němu dostaneš, když změříš jen vzorek.
      </p>
      <div class="mmd-volba" role="group" aria-label="Způsob výběru">
        {(Object.keys(METODY_VYBERU) as MetodaVyberu[]).map((k) => (
          <button key={k} type="button" class="chip" aria-pressed={metoda === k} onClick={() => setMetoda(k)}>
            {METODY_VYBERU[k]}
          </button>
        ))}
      </div>
      <div class="mmd-radek">
        <span>Velikost vzorku:</span>
        <Stepper hodnota={velikost} min={1} max={20} popis="Velikost vzorku" format={(v) => `${v * 5} žáků`} onZmena={setVelikost} />
        <button type="button" class="btn btn-primary" onClick={vyber}>
          Vybrat vzorek
        </button>
      </div>
      <svg viewBox={`0 0 ${W} ${HS}`} role="img" aria-label={`Žáci školy po třídách, každá tečka je jeden žák. ${vybrani.length ? `Vybráno ${vybrani.length} žáků.` : 'Zatím nikdo není vybraný.'}`}>
        {tridy.map((t, r) => (
          <text key={t} x={ML - 6} y={r * dy + 12} text-anchor="end" font-size="10" fill="var(--ink-2)">
            {t}
          </text>
        ))}
        {zaci.map((z, i) => {
          const r = tridy.indexOf(z.trida);
          const c = i % 25;
          const cx = ML + c * dx + dx / 2;
          const cy = r * dy + 8;
          const sel = vyb.has(i);
          const barva = sel ? 'var(--g2)' : 'var(--ink-3)';
          return z.basketbal ? (
            <rect key={i} x={cx - 4} y={cy - 4} width={8} height={8} rx={1.5} fill={barva} opacity={sel ? 1 : 0.45} />
          ) : (
            <circle key={i} cx={cx} cy={cy} r={sel ? 4.4 : 3.6} fill={barva} opacity={sel ? 1 : 0.45} />
          );
        })}
      </svg>
      <div class="mmd-legenda">
        <span>● žák</span>
        <span>■ člen basketbalového kroužku</span>
        <span style={{ color: 'var(--g2)', fontWeight: 700 }}>barevně: vybraný do vzorku</span>
      </div>
      <p class="mmd-text" aria-live="polite">
        {pv === null ? (
          <>Vyber způsob a velikost vzorku a klikni na Vybrat vzorek.</>
        ) : (
          <>
            Vybráno {vybrani.length} žáků{vybrani.length < n ? ` (víc jich ve skupině není)` : ''}. Průměrná výška ve vzorku <Tex t={`${cS(zaokr(pv, 1))}\\ \\text{cm}`} />, celá škola <Tex t={`${cS(zaokr(celek, 1))}\\ \\text{cm}`} />, rozdíl <Tex t={`${cS(zaokr(Math.abs(zaokr(pv, 1) - zaokr(celek, 1)), 1))}\\ \\text{cm}`} />.
          </>
        )}
      </p>
      {h.length > 1 && (
        <p class="mmd-text">
          Průměry posledních vzorků ({METODY_VYBERU[metoda].toLowerCase()}, {n} žáků): {seznamText(h)} cm. Leží mezi {xS(Math.min(...h))} a {xS(Math.max(...h))} cm.
        </p>
      )}
      {ukolBox(UKOLY_VZOREK, uv, { historie, metody }, 'Zatím ne. Nastav způsob a velikost vzorku a vybírej.', () => setUv((uv + 1) % UKOLY_VZOREK.length))}
    </>,
  );
}
