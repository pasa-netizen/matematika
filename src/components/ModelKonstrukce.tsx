import { useState } from 'preact/hooks';
import KrokovaniKonstrukce from './KrokovaniKonstrukce';
import TextSMat from './TextSMat';
import { ChybaS, sestroj, UHLY_KRUZITKEM, type UhelKruzitkem, type VysledekK, type ZadaniKon } from '../lib/konstrukce';

/**
 * Interaktivní model k tématu 2.33 (RVP ZV9-009): konstrukce kružítkem a pravítkem krok za krokem.
 * Žák zvolí konstrukci, posuvníky mění zadání a obrázek, zápis i počet řešení se přepočítají.
 * Základní konstrukce ukazují i špatně zvolený poloměr, trojúhelníky žádné, jedno a dvě řešení.
 */

type Rezim = 'zakladni' | 'trojuhelnik' | 'ctyruhelnik';

const REZIMY: [Rezim, string][] = [
  ['zakladni', 'Základní'],
  ['trojuhelnik', 'Trojúhelník'],
  ['ctyruhelnik', 'Čtyřúhelník'],
];

type Klic = 'd' | 'r' | 'u' | 'v' | 'a' | 'b' | 'c' | 'x' | 'al' | 'be' | 'h' | 't' | 'e';

/** posuvník: popisek, meze, krok, jednotka */
const POSUVNIKY: Record<Klic, [string, number, number, number, string]> = {
  d: ['|AB|', 3, 9, 0.5, ' cm'],
  r: ['poloměr kružítka', 1.5, 8, 0.5, ' cm'],
  u: ['|∢AVB|', 20, 160, 2, '°'],
  v: ['vzdálenost', 1, 6, 0.5, ' cm'],
  c: ['c = |AB|', 3, 9, 0.5, ' cm'],
  b: ['b = |AC|', 2, 9, 0.5, ' cm'],
  a: ['a = |BC|', 2, 9, 0.5, ' cm'],
  x: ['b = |BC|', 2, 7, 0.5, ' cm'],
  al: ['α', 20, 150, 5, '°'],
  be: ['β', 20, 150, 5, '°'],
  h: ['výška', 1.5, 6, 0.5, ' cm'],
  t: ['těžnice', 1.5, 7, 0.5, ' cm'],
  e: ['|AC|', 2, 11, 0.5, ' cm'],
};

const VYCHOZI: Record<Klic, number> = { d: 6, r: 4, u: 70, v: 3, a: 5, b: 4.5, c: 6, x: 4, al: 50, be: 65, h: 3, t: 4, e: 8 };

type H = Record<Klic, string>;
interface Volba {
  id: string;
  popis: string;
  posuvniky: Klic[];
  z: (h: H) => ZadaniKon;
}

const VOLBY: Record<Rezim, Volba[]> = {
  zakladni: [
    { id: 'osaUsecky', popis: 'osa úsečky', posuvniky: ['d', 'r'], z: (h) => ({ typ: 'osaUsecky', delka: h.d, polomer: h.r }) },
    { id: 'osaUhlu', popis: 'osa úhlu', posuvniky: ['u'], z: (h) => ({ typ: 'osaUhlu', uhel: h.u }) },
    ...UHLY_KRUZITKEM.map((u: UhelKruzitkem): Volba => ({ id: `u${u}`, popis: `úhel ${u}°`, posuvniky: [], z: () => ({ typ: 'uhel', uhel: u }) })),
    { id: 'kolmice', popis: 'kolmice z bodu', posuvniky: [], z: () => ({ typ: 'kolmice' }) },
    { id: 'rovnobezka', popis: 'rovnoběžka', posuvniky: ['v'], z: (h) => ({ typ: 'rovnobezka', vzdalenost: h.v }) },
  ],
  trojuhelnik: [
    { id: 'sss', popis: 'tři strany (sss)', posuvniky: ['c', 'b', 'a'], z: (h) => ({ typ: 'trojuhelnik', v: 'ABC', s: { AB: h.c, AC: h.b, BC: h.a } }) },
    { id: 'sus', popis: 'strana, úhel, strana (sus)', posuvniky: ['c', 'al', 'b'], z: (h) => ({ typ: 'trojuhelnik', v: 'ABC', s: { AB: h.c, AC: h.b }, u: { A: h.al } }) },
    { id: 'usu', popis: 'úhel, strana, úhel (usu)', posuvniky: ['c', 'al', 'be'], z: (h) => ({ typ: 'trojuhelnik', v: 'ABC', s: { AB: h.c }, u: { A: h.al, B: h.be } }) },
    { id: 'ssu', popis: 'dvě strany a úhel proti jedné', posuvniky: ['c', 'a', 'al'], z: (h) => ({ typ: 'trojuhelnik', v: 'ABC', s: { AB: h.c, BC: h.a }, u: { A: h.al } }) },
    { id: 'vt', popis: 'strana, výška, těžnice', posuvniky: ['c', 'h', 't'], z: (h) => ({ typ: 'trojuhelnik', v: 'ABC', s: { AB: h.c }, vyska: { C: h.h }, teznice: { C: h.t } }) },
  ],
  ctyruhelnik: [
    { id: 'rovU', popis: 'rovnoběžník (strany a úhel)', posuvniky: ['c', 'x', 'be'], z: (h) => ({ typ: 'ctyruhelnik', druh: 'rovnobeznik', a: h.c, b: h.x, beta: h.be }) },
    { id: 'rovE', popis: 'rovnoběžník (strany a úhlopříčka)', posuvniky: ['c', 'x', 'e'], z: (h) => ({ typ: 'ctyruhelnik', druh: 'rovnobeznik', a: h.c, b: h.x, e: h.e }) },
    { id: 'rovV', popis: 'rovnoběžník (strany a výška)', posuvniky: ['c', 'x', 'h'], z: (h) => ({ typ: 'ctyruhelnik', druh: 'rovnobeznik', a: h.c, b: h.x, v: h.h }) },
    { id: 'kos', popis: 'kosočtverec (úhlopříčky)', posuvniky: ['e', 't'], z: (h) => ({ typ: 'ctyruhelnik', druh: 'kosoctverec', e: h.e, f: h.t }) },
    { id: 'lich', popis: 'lichoběžník', posuvniky: ['c', 'x', 'h', 'be'], z: (h) => ({ typ: 'ctyruhelnik', druh: 'lichobeznik', a: h.c, b: h.x, c: h.h, beta: h.be }) },
  ],
};

/** jiný popisek posuvníku pro danou konstrukci */
const JINAK: Record<string, Partial<Record<Klic, string>>> = {
  kos: { t: '|BD|' },
  lich: { h: 'c = |CD|', c: 'a = |AB|' },
  rovU: { c: 'a = |AB|' },
  rovE: { c: 'a = |AB|' },
  rovV: { c: 'a = |AB|', h: 'výška v' },
  vt: { h: 'výška z C', t: 'těžnice z C' },
};

const cz = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

export default function ModelKonstrukce({ vychozi = 'zakladni', volba }: { vychozi?: Rezim; volba?: string }) {
  const [rezim, setRezim] = useState<Rezim>(vychozi);
  const [vybrane, setVybrane] = useState<Record<Rezim, string>>({ zakladni: 'osaUsecky', trojuhelnik: 'sss', ctyruhelnik: 'rovU', ...(volba ? { [vychozi]: volba } : {}) });
  const [hodnoty, setHodnoty] = useState(VYCHOZI);
  const w = VOLBY[rezim].find((x) => x.id === vybrane[rezim])!;
  const h = Object.fromEntries(Object.entries(hodnoty).map(([k, x]) => [k, cz(x)])) as H;
  let v: VysledekK | null = null;
  let chyba = '';
  try {
    v = sestroj(w.z(h));
  } catch (e) {
    if (!(e instanceof ChybaS)) throw e;
    chyba = e.message;
  }
  const zakladni = rezim === 'zakladni';
  const id = `mkn-${vychozi}`;
  return (
    <div class="card nastroj model">
      <div class="nastroj-hlavicka">
        <div>
          <div class="nastroj-typ">Interaktivní model</div>
          <h3>Konstrukce krok za krokem</h3>
        </div>
        <div class="seg" role="group" aria-label="Co budeš sestrojovat">
          {REZIMY.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={rezim === k} onClick={() => setRezim(k)}>
              {t}
            </button>
          ))}
        </div>
      </div>
      <div class="mkn-volba">
        <label for={`${id}-volba`}>Konstrukce</label>
        <select id={`${id}-volba`} class="input" value={w.id} onChange={(e) => setVybrane({ ...vybrane, [rezim]: (e.target as HTMLSelectElement).value })}>
          {VOLBY[rezim].map((x) => (
            <option key={x.id} value={x.id}>
              {x.popis}
            </option>
          ))}
        </select>
      </div>
      {w.posuvniky.length > 0 && (
        <div class="mkn-posuvniky">
          {w.posuvniky.map((k) => {
            const [popis, min, max, krok, j] = POSUVNIKY[k];
            return (
              <div key={k}>
                <label for={`${id}-${k}`}>
                  {JINAK[w.id]?.[k] ?? popis} ={' '}
                  <strong>
                    {h[k]}
                    {j}
                  </strong>
                </label>
                <input id={`${id}-${k}`} type="range" min={min} max={max} step={krok} value={hodnoty[k]} onInput={(e) => setHodnoty({ ...hodnoty, [k]: Number((e.target as HTMLInputElement).value) })} />
              </div>
            );
          })}
        </div>
      )}
      {chyba && <p class="mkn-verdikt mkn-pozor">{chyba}</p>}
      {v && (
        <>
          <KrokovaniKonstrukce key={w.id} v={v} />
          <p class={`mkn-verdikt ${v.pocet === 1 || (zakladni && v.pocet) ? 'mkn-ok' : 'mkn-pozor'}`} aria-live="polite">
            {zakladni ? (v.pocet ? 'Konstrukce vyjde.' : 'Takhle osa nevznikne.') : v.pocet === 0 ? 'Úloha nemá řešení.' : `Počet řešení: ${v.pocet}`}
          </p>
          <p class="mkn-komentar">
            <TextSMat text={v.diskuse} />
          </p>
        </>
      )}
      <style>{`
        .mkn-volba { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; margin-bottom: 8px; }
        .mkn-volba label { font-weight: 600; color: var(--ink-2); }
        .mkn-volba select { flex: 1 1 220px; min-width: 0; max-width: 100%; }
        .mkn-posuvniky { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 6px 16px; margin: 4px 0 8px; }
        .mkn-posuvniky label { display: block; font-size: .92rem; color: var(--ink-2); }
        .mkn-posuvniky input { width: 100%; accent-color: var(--accent); }
        .mkn-verdikt { margin: 10px 0 0; text-align: center; font-weight: 700; }
        .mkn-ok { color: var(--ok); }
        .mkn-pozor { color: var(--accent); }
        .mkn-komentar { margin: 6px 0 0; color: var(--ink-2); }
      `}</style>
    </div>
  );
}
