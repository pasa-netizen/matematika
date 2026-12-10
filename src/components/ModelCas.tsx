import { useState } from 'preact/hooks';
import Tex from './Tex';
import { MESTA, textCas, textDoba, textUTC, texDoba } from '../lib/cas';

type Rezim = 'osa' | 'pasma';

const NAZVY: Record<Rezim, string> = {
  osa: 'Časová osa: kolik času uplyne',
  pasma: 'Časová pásma: kolik je hodin jinde',
};

/**
 * Interaktivní model k tématu 2.17. Časová osa: posuvníky nastaví začátek a konec, model nakreslí
 * skoky přes celou hodinu (do celé hodiny, celé hodiny, zbylé minuty) a sečte je, i přes půlnoc.
 * Časová pásma: posuvníkem se nastaví čas v Praze, model ukáže čas ve městech po celém světě.
 */
export default function ModelCas({ vychozi = 'osa' }: { vychozi?: Rezim }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>{NAZVY[rezim]}</h3>
        </div>
        <div class="seg" role="group" aria-label="Model">
          <button type="button" aria-pressed={rezim === 'osa'} onClick={() => setRezim('osa')}>
            Osa
          </button>
          <button type="button" aria-pressed={rezim === 'pasma'} onClick={() => setRezim('pasma')}>
            Pásma
          </button>
        </div>
      </div>
      {rezim === 'osa' ? <Osa /> : <Pasma />}
      <style>{`
        .mc-posuvniky { display: grid; grid-template-columns: auto 1fr auto; gap: 6px 10px; align-items: center; max-width: 480px; margin: 0 auto 8px; }
        .mc-posuvniky label { font-weight: 600; color: var(--ink-2); font-size: .9rem; }
        .mc-posuvniky input[type=range] { width: 100%; min-width: 0; }
        .mc-cas { font-weight: 700; font-variant-numeric: tabular-nums; min-width: 3.2em; text-align: right; }
        .mc-osa { display: block; width: 100%; max-width: 560px; height: auto; margin: 4px auto; overflow: visible; }
        .mc-osa text { font-family: var(--font); }
        .mc-vysledek { text-align: center; font-size: 1.05rem; margin: 6px 0 0; overflow-x: auto; overflow-y: hidden; }
        .mc-komentar { margin: 8px 0 0; color: var(--ink-2); }
        .mc-mesic { display: flex; justify-content: center; margin: 4px 0 10px; }
        .mc-mesta { list-style: none; padding: 0; margin: 8px auto 0; max-width: 520px; }
        .mc-mesta li { display: grid; grid-template-columns: 1fr auto auto; gap: 8px; align-items: baseline; padding: 5px 8px; border-bottom: 1px solid var(--line); }
        .mc-mesta li.mc-praha { background: var(--accent-soft); border-radius: 6px; font-weight: 700; }
        .mc-utc { color: var(--ink-3); font-size: .85rem; font-variant-numeric: tabular-nums; }
        .mc-mcas { font-weight: 700; font-variant-numeric: tabular-nums; text-align: right; min-width: 4.6em; }
        .mc-den { display: block; font-weight: 400; font-size: .75rem; color: var(--frac-b); }
      `}</style>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Osa() {
  const [od, setOd] = useState(7 * 60 + 45);
  const [do_, setDo] = useState(10 * 60 + 20);
  const pres = do_ <= od;
  const konec = pres ? do_ + 1440 : do_;
  const T = konec - od;
  const h0 = Math.floor(od / 60);
  const h1 = Math.ceil(konec / 60);
  const W = 360;
  const L = 18;
  const R = W - 18;
  const x = (m: number) => L + ((m - h0 * 60) / ((h1 - h0) * 60 || 60)) * (R - L);
  const krokPopisu = h1 - h0 <= 7 ? 1 : h1 - h0 <= 13 ? 2 : 3;
  const celaPo = Math.ceil(od / 60) * 60;
  const celaPred = Math.floor(konec / 60) * 60;
  const skoky: { a: number; b: number; text: string; barva: string }[] = [];
  if (celaPo > celaPred) skoky.push({ a: od, b: konec, text: textDoba(T), barva: 'var(--frac-a)' });
  else {
    if (celaPo > od) skoky.push({ a: od, b: celaPo, text: textDoba(celaPo - od), barva: 'var(--frac-a)' });
    if (celaPred > celaPo) skoky.push({ a: celaPo, b: celaPred, text: `${(celaPred - celaPo) / 60} h`, barva: 'var(--frac-b)' });
    if (konec > celaPred) skoky.push({ a: celaPred, b: konec, text: textDoba(konec - celaPred), barva: 'var(--frac-a)' });
  }
  const hodiny = Array.from({ length: h1 - h0 + 1 }, (_, i) => h0 + i);
  const soucet = skoky.map((s) => s.text).join(' + ');
  const posuvnik = (id: string, label: string, v: number, set: (n: number) => void) => (
    <>
      <label for={id}>{label}</label>
      <input id={id} type="range" min={0} max={1435} step={5} value={v} onInput={(e) => set(Number((e.target as HTMLInputElement).value))} aria-valuetext={textCas(v)} />
      <span class="mc-cas" aria-hidden="true">
        {textCas(v)}
      </span>
    </>
  );
  return (
    <div>
      <div class="mc-posuvniky">
        {posuvnik('mc-od', 'Od', od, setOd)}
        {posuvnik('mc-do', 'Do', do_, setDo)}
      </div>
      <svg viewBox={`0 0 ${W} 112`} class="mc-osa" role="img" aria-label={`Časová osa od ${textCas(od)} do ${textCas(do_)}${pres ? ' přes půlnoc' : ''}: skoky ${soucet}, celkem ${textDoba(T)}.`}>
        <line x1={L - 8} y1={78} x2={R + 8} y2={78} stroke="var(--ink-2)" stroke-width="1.5" />
        {hodiny.map((h) => (
          <g key={h}>
            <line x1={x(h * 60)} y1={72} x2={x(h * 60)} y2={84} stroke="var(--ink-2)" stroke-width="1.2" />
            {(h - h0) % krokPopisu === 0 && (
              <text x={x(h * 60)} y={100} text-anchor="middle" font-size="12" fill={h % 24 === 0 ? 'var(--frac-b)' : 'var(--ink-2)'} font-weight={h % 24 === 0 ? 700 : 400}>
                {textCas((h * 60) % 1440)}
              </text>
            )}
          </g>
        ))}
        {skoky.map((s, i) => {
          const x1 = x(s.a);
          const x2 = x(s.b);
          const vyska = Math.min(46, 16 + (x2 - x1) / 3);
          return (
            <g key={i}>
              <path d={`M ${x1} 76 Q ${(x1 + x2) / 2} ${76 - vyska * 2} ${x2} 76`} fill="none" stroke={s.barva} stroke-width="2.5" />
              <text x={(x1 + x2) / 2} y={70 - vyska} text-anchor="middle" font-size="12" font-weight="700" fill={s.barva}>
                {s.text}
              </text>
            </g>
          );
        })}
        <circle cx={x(od)} cy={78} r="4.5" fill="var(--accent)" />
        <circle cx={x(konec)} cy={78} r="4.5" fill="var(--accent)" />
      </svg>
      <div class="mc-vysledek">
        <Tex t={`${skoky.map((s) => s.text.replace(/(\d+) h/, '$1\\ \\text{h}').replace(/(\d+) min/, '$1\\ \\text{min}')).join(' + ')} = ${texDoba(T)}`} />
      </div>
      <p class="mc-komentar">
        {pres
          ? `Konec je dřív než začátek, a tak cesta vede přes půlnoc (24.00 = 0.00). `
          : ''}
        {skoky.length > 1 ? 'Nejdřív skoč do nejbližší celé hodiny, pak po celých hodinách, nakonec zbylé minuty.' : 'Oba časy jsou ve stejné hodině: stačí odečíst minuty.'}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------

function Pasma() {
  const [praha, setPraha] = useState(12 * 60);
  const [mesic, setMesic] = useState<'leden' | 'cervenec'>('leden');
  const posunPrahy = MESTA.find((m) => m.id === 'praha')![mesic];
  const utc = praha - posunPrahy;
  const mesta = [...MESTA].sort((a, b) => a[mesic] - b[mesic]);
  return (
    <div>
      <div class="mc-posuvniky">
        <label for="mc-praha">Praha</label>
        <input id="mc-praha" type="range" min={0} max={1425} step={15} value={praha} onInput={(e) => setPraha(Number((e.target as HTMLInputElement).value))} aria-valuetext={textCas(praha)} />
        <span class="mc-cas" aria-hidden="true">
          {textCas(praha)}
        </span>
      </div>
      <div class="mc-mesic">
        <div class="seg" role="group" aria-label="Měsíc">
          <button type="button" aria-pressed={mesic === 'leden'} onClick={() => setMesic('leden')}>
            Leden
          </button>
          <button type="button" aria-pressed={mesic === 'cervenec'} onClick={() => setMesic('cervenec')}>
            Červenec
          </button>
        </div>
      </div>
      <ul class="mc-mesta" aria-live="polite">
        {mesta.map((m) => {
          const t = utc + m[mesic];
          const den = Math.floor(t / 1440);
          return (
            <li key={m.id} class={m.id === 'praha' ? 'mc-praha' : ''}>
              <span>{m.nazev}</span>
              <span class="mc-utc">{textUTC(m[mesic])}</span>
              <span class="mc-mcas">
                {textCas(((t % 1440) + 1440) % 1440)}
                {den !== 0 && <span class="mc-den">{den > 0 ? 'následující den' : 'předchozí den'}</span>}
              </span>
            </li>
          );
        })}
      </ul>
      <p class="mc-komentar">
        Města jsou seřazená od západu na východ podle posunu proti UTC. Čím víc na východ, tím víc hodin. V červenci platí v Praze letní čas (UTC+2), stejně jako v Londýně nebo New Yorku letní čas jejich pásma. V Sydney je v červenci zima, a tak tam letní čas naopak neplatí.
      </p>
    </div>
  );
}
