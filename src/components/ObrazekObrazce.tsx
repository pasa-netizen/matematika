// Rostoucí obrazce k tématu 2.60: čtvercová, obdélníková a trojúhelníková čísla z teček, dvojité schody,
// rámeček z dlaždic a sad s jabloněmi (PISA M136), a opakující se vzor tvarů.

import { coObrazce, OBRAZCE, pocetObrazce, type DruhObrazce } from '../lib/rady';

const S = 18;

/** Prvky n-tého obrázku od (0, 0); zvyrazni = co přibylo proti předchozímu obrázku. */
function prvky(druh: DruhObrazce, n: number, zvyrazni: boolean): { el: preact.JSX.Element[]; w: number; h: number } {
  const el: preact.JSX.Element[] = [];
  const tecka = (i: number, j: number, nova: boolean, posun = 0) => (
    <circle key={`${i}-${j}`} cx={(j + 0.5) * S + posun} cy={(i + 0.5) * S} r={6.5} fill={nova ? 'var(--frac-b)' : 'var(--frac-a)'} />
  );
  const nove = zvyrazni && n > 1;
  if (druh === 'ctverce' || druh === 'obdelniky') {
    const s = druh === 'ctverce' ? n : n + 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) el.push(tecka(i, j, nove && (i === n - 1 || j === s - 1)));
    return { el, w: s * S, h: n * S };
  }
  if (druh === 'trojuhelniky') {
    for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) el.push(tecka(i, j, nove && i === n - 1, ((n - 1 - i) * S) / 2));
    return { el, w: n * S, h: n * S };
  }
  const ctverec = (i: number, j: number, fill: string) => <rect key={`${i}-${j}`} x={j * S} y={i * S} width={S} height={S} fill={fill} stroke="var(--ink-2)" stroke-width={1} />;
  if (druh === 'schody') {
    for (let j = 0; j < 2 * n - 1; j++) {
      const v = n - Math.abs(j - (n - 1));
      for (let k = 0; k < v; k++) el.push(ctverec(n - 1 - k, j, nove && k === v - 1 ? 'var(--frac-b)' : 'var(--frac-a-soft)'));
    }
    return { el, w: (2 * n - 1) * S, h: n * S };
  }
  if (druh === 'ramecek') {
    const m = n + 2;
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) el.push(ctverec(i, j, i === 0 || j === 0 || i === m - 1 || j === m - 1 ? 'var(--frac-a)' : 'var(--bg-elev)'));
    return { el, w: m * S, h: m * S };
  }
  // sad: jabloně do čtverce, kolem dokola jehličnany
  const m = 2 * n + 1;
  const q = 14;
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < m; j++) {
      const x = (j + 0.5) * q;
      const y = (i + 0.5) * q;
      if (i === 0 || j === 0 || i === m - 1 || j === m - 1) el.push(<path key={`${i}-${j}`} d={`M ${x} ${y - 6} L ${x + 5} ${y + 5} L ${x - 5} ${y + 5} Z`} fill="var(--frac-c)" />);
      else if (i % 2 && j % 2) el.push(<circle key={`${i}-${j}`} cx={x} cy={y} r={6} fill={nove && (i === m - 2 || j === m - 2) ? 'var(--frac-b)' : 'var(--bad)'} />);
    }
  }
  return { el, w: m * q, h: m * q };
}

function popis(d: DruhObrazce, n: number): string {
  const O = OBRAZCE[d];
  const p = pocetObrazce(d, n);
  const q = O.druha ? pocetObrazce(d, n, true) : 0;
  return `${n}. obrázek (${O.nazev}): ${p} ${coObrazce(d, p)}${O.druha ? `, ${q} ${coObrazce(d, q, true)}` : ''}.`;
}

/** Jeden obrázek pro dané n (v modelu: co přibylo, je oranžové). */
export function ObrazecJeden({ druh, n }: { druh: DruhObrazce; n: number }) {
  const p = prvky(druh, n, true);
  return (
    <figure class="vzor-obr vzor-jeden">
      <svg viewBox={`-4 -4 ${p.w + 8} ${p.h + 8}`} role="img" aria-label={popis(druh, n)} style={{ maxWidth: `${Math.min(320, (p.w + 8) * 1.4)}px` }}>
        {p.el}
      </svg>
    </figure>
  );
}

/** První obrázky vedle sebe s popisky. Popis pro čtečky neprozradí počet, jen tvar. */
export default function ObrazekObrazce({ druh, pocet = 3 }: { druh: DruhObrazce; pocet?: number }) {
  const legenda = druh === 'jablone' ? 'kolečko = jabloň, trojúhelník = jehličnan' : '';
  return (
    <div class="vzor-obr obrazce">
      <div class="vzor-rada">
        {Array.from({ length: pocet }, (_, i) => {
          const p = prvky(druh, i + 1, false);
          return (
            <figure key={i}>
              <svg viewBox={`-4 -4 ${p.w + 8} ${p.h + 8}`} role="img" aria-label={popis(druh, i + 1)} style={{ width: `${(p.w + 8) * 1.05}px` }}>
                {p.el}
              </svg>
              <figcaption>{i + 1}. obrázek</figcaption>
            </figure>
          );
        })}
      </div>
      {legenda && <p class="obrazce-legenda">{legenda}</p>}
    </div>
  );
}

/** Tvary opakujícího se vzoru: liší se tvarem i barvou. */
const TVARY: Record<string, preact.JSX.Element> = {
  kolečko: <circle cx={12} cy={12} r={9} fill="var(--frac-a)" />,
  čtvereček: <rect x={3.5} y={3.5} width={17} height={17} fill="var(--frac-b)" />,
  trojúhelník: <path d="M 12 2.5 L 22 21 L 2 21 Z" fill="var(--frac-c)" />,
  hvězdička: <path d="M12 1.5 L14.9 8.6 L22.5 9.2 L16.7 14.1 L18.5 21.5 L12 17.5 L5.5 21.5 L7.3 14.1 L1.5 9.2 L9.1 8.6 Z" fill="var(--bad)" />,
};

export function Koralky({ vzor, pocet }: { vzor: string[]; pocet: number }) {
  const x = Array.from({ length: pocet }, (_, i) => vzor[i % vzor.length]);
  return (
    <div class="koralky" role="img" aria-label={`Vzor: ${x.join(', ')} a tak dál.`}>
      {x.map((t, i) => (
        <span key={i} class="koralek">
          <svg viewBox="0 0 24 24" width={24} height={24} aria-hidden="true">
            {TVARY[t]}
          </svg>
          <small>{i + 1}</small>
        </span>
      ))}
      <span class="koralky-dal">…</span>
    </div>
  );
}
