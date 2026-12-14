// Obrázek k úloze o pohybu (téma 2.53): trasa jako úsečka, místa, šipky se směrem a rychlostí,
// vzdálenost nebo náskok pod trasou. Náčrt situace je první krok řešení úloh o pohybu
// (Schôffelová 2008, Kuneš 2024: „nakresli si obrázek“).

import type { PohybObrazek as Obr } from '../lib/slovni-rovnice';

const W = 360;
const L = 24;
const P = W - 24;
const Y_MISTA = 16;
const Y_S1 = 38;
const Y_A1 = 48;
const Y_CESTA = 66;
const Y_A2 = 84;
const Y_S2 = 102;
const Y_ZP = 118;

const cislo = (n: number) => String(n).replace('.', ',');

function Sipka({ x1, x2, y, barva }: { x1: number; x2: number; y: number; barva: string }) {
  const k = x2 > x1 ? 1 : -1;
  return (
    <g stroke={barva} fill={barva}>
      <line x1={x1} y1={y} x2={x2 - 8 * k} y2={y} stroke-width={3} stroke-linecap="round" />
      <path d={`M ${x2} ${y} L ${x2 - 11 * k} ${y - 6} L ${x2 - 11 * k} ${y + 6} Z`} stroke="none" />
    </g>
  );
}

function Tecka({ x }: { x: number }) {
  return <circle cx={x} cy={Y_CESTA} r={5} fill="var(--bg-elev)" stroke="var(--ink)" stroke-width={2} />;
}

/** Popis pro čtečku obrazovky. */
export function popisPohybu(o: Obr): string {
  const [a, b] = o.mista;
  const zp = o.zpozdeni ? ` Druhý vyjede o ${o.zpozdeni} min později.` : '';
  if (o.druh === 'protiSobe') return `Trasa ${a} – ${b}, ${cislo(o.s!)} km. Proti sobě jedou ${o.kdo[0]} a ${o.kdo[1]}.${zp}`;
  if (o.druh === 'zaSebou') return `Ze stejného místa (${a}) jedou stejným směrem ${o.kdo[0]} a za ním ${o.kdo[1]}.${zp}${o.s ? ` Cíl je ${cislo(o.s)} km od startu.` : ''}`;
  if (o.druh === 'naskok') return `${o.kdo[0]} má náskok ${cislo(o.s!)} km, ${o.kdo[1]} ho dohání stejným směrem.`;
  return `Cesta ${a} – ${b} tam a zpátky stejnou cestou: ${o.kdo[0]}, ${o.kdo[1]}. Vzdálenost je neznámá.`;
}

/** Vzdálenost pod trasou: úsečka s ryskami a popiskem. */
function Vzdalenost({ x1, x2, text, y }: { x1: number; x2: number; text: string; y: number }) {
  return (
    <g stroke="var(--ink-3)" fill="var(--ink-2)">
      <line x1={x1} y1={y} x2={x2} y2={y} stroke-width={1.2} />
      <line x1={x1} y1={y - 5} x2={x1} y2={y + 5} stroke-width={1.2} />
      <line x1={x2} y1={y - 5} x2={x2} y2={y + 5} stroke-width={1.2} />
      <text x={(x1 + x2) / 2} y={y + 18} text-anchor="middle" font-size={16} stroke="none" font-weight={600}>
        {text}
      </text>
    </g>
  );
}

export default function PohybObrazek({ o }: { o: Obr }) {
  const zpText = o.zpozdeni ? `vyjede o ${o.zpozdeni} min později` : '';
  const yVzdalenost = o.zpozdeni ? Y_ZP + 14 : Y_S2 + 16;
  const H = yVzdalenost + 30;
  const c1 = 'var(--frac-a)';
  const c2 = 'var(--frac-b)';
  let obsah: preact.JSX.Element;
  if (o.druh === 'protiSobe') {
    obsah = (
      <>
        <Sipka x1={L} x2={L + 130} y={Y_A1} barva={c1} />
        <Sipka x1={P} x2={P - 130} y={Y_A2} barva={c2} />
        <text x={L} y={Y_S1} font-size={16} fill="var(--ink)">{o.kdo[0]}</text>
        <text x={P} y={Y_S2} font-size={16} fill="var(--ink)" text-anchor="end">{o.kdo[1]}</text>
        {zpText && <text x={P} y={Y_ZP} font-size={13} fill="var(--ink-2)" text-anchor="end">{zpText}</text>}
        <Vzdalenost x1={L} x2={P} y={yVzdalenost} text={`${cislo(o.s!)} km`} />
      </>
    );
  } else if (o.druh === 'zaSebou') {
    obsah = (
      <>
        <Sipka x1={L} x2={L + 190} y={Y_A1} barva={c1} />
        <Sipka x1={L} x2={L + 120} y={Y_A2} barva={c2} />
        <text x={L} y={Y_S1} font-size={16} fill="var(--ink)">{o.kdo[0]}</text>
        <text x={L} y={Y_S2} font-size={16} fill="var(--ink)">{o.kdo[1]}</text>
        {zpText && <text x={L} y={Y_ZP} font-size={13} fill="var(--ink-2)">{zpText}</text>}
        {o.s ? <Vzdalenost x1={L} x2={P} y={yVzdalenost} text={`${cislo(o.s)} km`} /> : null}
      </>
    );
  } else if (o.druh === 'naskok') {
    const n = L + 110;
    obsah = (
      <>
        <Sipka x1={n} x2={n + 130} y={Y_A1} barva={c1} />
        <Sipka x1={L} x2={L + 160} y={Y_A2} barva={c2} />
        <text x={n} y={Y_S1} font-size={16} fill="var(--ink)">{o.kdo[0]}</text>
        <text x={L} y={Y_S2} font-size={16} fill="var(--ink)">{o.kdo[1]}</text>
        <Tecka x={n} />
        <Vzdalenost x1={L} x2={n} y={yVzdalenost} text={`náskok ${cislo(o.s!)} km`} />
      </>
    );
  } else {
    obsah = (
      <>
        <Sipka x1={L} x2={P - 40} y={Y_A1} barva={c1} />
        <Sipka x1={P} x2={L + 40} y={Y_A2} barva={c2} />
        <text x={L} y={Y_S1} font-size={16} fill="var(--ink)">{o.kdo[0]}</text>
        <text x={P} y={Y_S2} font-size={16} fill="var(--ink)" text-anchor="end">{o.kdo[1]}</text>
        <Vzdalenost x1={L} x2={P} y={yVzdalenost} text="? km" />
      </>
    );
  }
  const konec = o.druh !== 'naskok' && (o.druh !== 'zaSebou' || !!o.s);
  return (
    <figure class="pohyb-obr">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={popisPohybu(o)}>
        {o.mista[0] && (
          <text x={L} y={Y_MISTA} font-size={16} font-weight={700} fill="var(--ink)">
            {o.mista[0]}
          </text>
        )}
        {o.mista[1] && konec && (
          <text x={P} y={Y_MISTA} font-size={16} font-weight={700} fill="var(--ink)" text-anchor="end">
            {o.mista[1]}
          </text>
        )}
        <line x1={L} y1={Y_CESTA} x2={P} y2={Y_CESTA} stroke="var(--line-strong)" stroke-width={4} stroke-linecap="round" stroke-dasharray={konec ? undefined : '10 6'} />
        <Tecka x={L} />
        {konec && <Tecka x={P} />}
        {obsah}
      </svg>
      <style>{`
        .pohyb-obr { margin: 8px auto; max-width: 440px; }
        .pohyb-obr svg { display: block; width: 100%; height: auto; }
      `}</style>
    </figure>
  );
}
