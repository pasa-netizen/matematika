// Obrázky k povrchu a objemu krychle a kvádru (téma 2.21): kvádr ve volném rovnoběžném promítání
// (hrany do hloubky pod úhlem 45° v poloviční délce, neviditelné hrany čárkovaně), krychličky na
// stěnách, voda v nádobě, nádoba bez víka, síť kvádru se stěnami obarvenými po dvojicích a síť
// krychle ze čtverců. Rozměry a popisky počítá knihovna telesa.ts, tady se jen kreslí.

import type { Bod } from '../lib/obsahy';
import type { ObrazekKvadru, ObrazekSiteKrychle, ObrazekSiteKvadru, ObrazekT } from '../lib/telesa';
import { Popisek } from './ObrazekObsah';

const f = (x: number) => x.toFixed(1);
const body = (b: Bod[]) => b.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
const Q = Math.SQRT1_2 / 2; // zkrácení hloubky: polovina délky pod úhlem 45°

/** Rozměry do obrázku: příliš tenké hrany zesílíme, aby šly vidět (popisky zůstávají skutečné). */
function upravRozmery(n: number[]): number[] {
  const m = Math.max(...n);
  return n.map((x) => Math.max(x, m * 0.3));
}

export function Kvadr({ o, maxW = 330, maxH = 190 }: { o: ObrazekKvadru; maxW?: number; maxH?: number }) {
  const presne = o.krychlicky;
  const [a, b, c] = presne ? [o.a, o.b, o.c] : upravRozmery([o.a, o.b, o.c]);
  const sx = a + b * Q;
  const sy = c + b * Q;
  const popisky = o.popisky ?? ['', '', ''];
  const okrajL = Math.max(20, 14 + (popisky[2] ? popisky[2].replace(/_/g, '').length * 7.6 : 0));
  const okrajP = Math.max(20, 14 + (popisky[1] ? popisky[1].replace(/_/g, '').length * 7.6 : 0));
  // maxW je šířka celého obrázku i s popisky
  const k = Math.min(Math.max(maxW - okrajL - okrajP, maxW * 0.45) / sx, maxH / sy, 60);
  const OY = 18;
  const w = sx * k + okrajL + okrajP;
  const h = sy * k + OY + 30;
  /** prostorový bod (x podél a, y do hloubky, z nahoru) na obrazovku */
  const P = (x: number, y: number, z: number): Bod => [okrajL + (x + y * Q) * k, OY + (sy - z - y * Q) * k];
  const [A, B, C, D, E, F, G, H] = [P(0, 0, 0), P(a, 0, 0), P(a, b, 0), P(0, b, 0), P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)];
  const prvky = [];
  // stěny
  prvky.push(<polygon key="pr" points={body([A, B, F, E])} class="ot-predni" />);
  prvky.push(<polygon key="bo" points={body([B, C, G, F])} class="ot-bocni" />);
  prvky.push(<polygon key="hr" points={body([E, F, G, H])} class={o.bezVika ? 'ot-otevreno' : 'ot-horni'} />);
  // krychličky na viditelných stěnách
  if (o.krychlicky) {
    const car: [Bod, Bod][] = [];
    for (let i = 1; i < a; i++) car.push([P(i, 0, 0), P(i, 0, c)], [P(i, 0, c), P(i, b, c)]);
    for (let j = 1; j < b; j++) car.push([P(a, j, 0), P(a, j, c)], [P(0, j, c), P(a, j, c)]);
    for (let z = 1; z < c; z++) car.push([P(0, 0, z), P(a, 0, z)], [P(a, 0, z), P(a, b, z)]);
    car.forEach(([p, q], i) => prvky.push(<line key={`k${i}`} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-krychlicka" />));
  }
  // voda
  if (o.voda !== undefined) {
    const v = Math.min(o.voda, o.c) * (c / o.c);
    const [A1, B1, C1, D1] = [P(0, 0, v), P(a, 0, v), P(a, b, v), P(0, b, v)];
    prvky.push(<polygon key="vp" points={body([A, B, B1, A1])} class="ot-voda" />);
    prvky.push(<polygon key="vb" points={body([B, C, C1, B1])} class="ot-voda" />);
    prvky.push(<polygon key="vh" points={body([A1, B1, C1, D1])} class="ot-hladina" />);
    if (o.vodaText) prvky.push(<Popisek key="vt" x={C1[0] + 6} y={(C1[1] + C[1]) / 2 + 5} t={o.vodaText} anchor="start" />);
  }
  // neviditelné hrany
  for (const [p, q, kl] of [[A, D, 'ad'], [D, C, 'dc'], [D, H, 'dh']] as [Bod, Bod, string][]) prvky.push(<line key={kl} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-skryta" />);
  // viditelné hrany
  prvky.push(<polygon key="obrys" points={body([A, B, C, G, H, E])} class="ot-hrana" />);
  for (const [p, q, kl] of [[B, F, 'bf'], [E, F, 'ef'], [F, G, 'fg']] as [Bod, Bod, string][]) prvky.push(<line key={kl} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-hrana-l" />);
  // popisky hran
  if (popisky[0]) prvky.push(<Popisek key="pa" x={(A[0] + B[0]) / 2} y={A[1] + 19} t={popisky[0]} />);
  if (popisky[1]) prvky.push(<Popisek key="pb" x={(B[0] + C[0]) / 2 + 8} y={(B[1] + C[1]) / 2 + 12} t={popisky[1]} anchor="start" />);
  if (popisky[2]) prvky.push(<Popisek key="pc" x={A[0] - 7} y={(A[1] + E[1]) / 2 + 5} t={popisky[2]} anchor="end" />);
  if (o.vrcholy) {
    const T: Bod = [(A[0] + G[0]) / 2, (A[1] + G[1]) / 2];
    'ABCDEFGH'.split('').forEach((t, i) => {
      const p = [A, B, C, D, E, F, G, H][i];
      const dx = p[0] - T[0];
      const dy = p[1] - T[1];
      const d = Math.hypot(dx, dy) || 1;
      prvky.push(
        <text key={`v${t}`} x={f(p[0] + (dx / d) * 11)} y={f(p[1] + (dy / d) * 11 + 4)} text-anchor="middle" class="oo-vrchol">
          {t}
        </text>,
      );
    });
  }
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={`Kvádr${popisky.filter(Boolean).length ? ` s hranami ${popisky.filter(Boolean).join(', ').replace(/_/g, '')}` : ''}${o.krychlicky ? `, složený z krychliček ${o.a} × ${o.b} × ${o.c}` : ''}${o.bezVika ? ', bez víka' : ''}${o.voda !== undefined ? ', s vodou' : ''}.`}>
      {prvky}
    </svg>
  );
}

const JMENA_KVADRU: { j: string; t: string; cls: string }[] = [
  { j: 'přední', t: 'přední', cls: 'ot-predni' },
  { j: 'dno', t: 'dno', cls: 'ot-horni' },
  { j: 'zadní', t: 'zadní', cls: 'ot-predni' },
  { j: 'víko', t: 'víko', cls: 'ot-horni' },
  { j: 'levá', t: 'levá', cls: 'ot-bocni' },
  { j: 'pravá', t: 'pravá', cls: 'ot-bocni' },
];

export function SitKvadru({ o, maxW = 300, maxH = 300 }: { o: ObrazekSiteKvadru; maxW?: number; maxH?: number }) {
  const [a, b, c] = upravRozmery([o.a, o.b, o.c]);
  // křížová síť: prostřední sloupec (šířka a) přední, dno, zadní, víko; po stranách dna boční stěny
  const obd: [number, number, number, number][] = [
    [c, 0, a, c],
    [c, c, a, b],
    [c, c + b, a, c],
    [c, 2 * c + b, a, b],
    [0, c, c, b],
    [c + a, c, c, b],
  ];
  const vyska = o.bezVika ? 2 * c + b : 2 * c + 2 * b;
  const sirka = a + 2 * c;
  const popisky = o.popisky ?? ['', '', ''];
  const OX = Math.max(20, 14 + (popisky[1] ? popisky[1].length * 7.6 : 0));
  const k = Math.min(maxW / sirka, maxH / vyska, 40);
  const OY = 10;
  const w = sirka * k + OX + 14;
  const h = vyska * k + OY + 28;
  const P = (x: number, y: number): Bod => [OX + x * k, OY + (vyska - y) * k];
  const prvky = [];
  obd.forEach(([x, y, ww, hh], i) => {
    if (o.bezVika && i === 3) return;
    const [p, q] = [P(x, y + hh), P(x + ww, y)];
    prvky.push(<rect key={`r${i}`} x={f(p[0])} y={f(p[1])} width={f(q[0] - p[0])} height={f(q[1] - p[1])} class={`${JMENA_KVADRU[i].cls} ot-hrana-l`} />);
    if (o.jmena) {
      const m = P(x + ww / 2, y + hh / 2);
      prvky.push(
        <text key={`t${i}`} x={f(m[0])} y={f(m[1] + 4)} text-anchor="middle" class="ot-jmeno">
          {JMENA_KVADRU[i].t}
        </text>,
      );
    }
  });
  const [A, B] = [P(c, 0), P(c + a, 0)];
  if (popisky[0]) prvky.push(<Popisek key="pa" x={(A[0] + B[0]) / 2} y={A[1] + 19} t={popisky[0]} />);
  if (popisky[2]) prvky.push(<Popisek key="pc" x={A[0] - 7} y={(A[1] + P(c, c)[1]) / 2 + 5} t={popisky[2]} anchor="end" />);
  if (popisky[1]) prvky.push(<Popisek key="pb" x={P(0, 0)[0] - 7} y={(P(0, c)[1] + P(0, c + b)[1]) / 2 + 5} t={popisky[1]} anchor="end" />);
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={`Síť kvádru${o.bezVika ? ' bez víka' : ''}: ${o.bezVika ? 'pět' : 'šest'} obdélníků, protější stěny mají stejnou barvu.`}>
      {prvky}
    </svg>
  );
}

export function SitKrychle({ o, maxW = 300, maxH = 240 }: { o: ObrazekSiteKrychle; maxW?: number; maxH?: number }) {
  const xs = o.bunky.map((p) => p[0]);
  const ys = o.bunky.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs) + 1, Math.min(...ys), Math.max(...ys) + 1];
  const dlouhe = (o.popisky ?? []).some((t) => t.length > 3);
  const k = Math.min(maxW / (x1 - x0), maxH / (y1 - y0), dlouhe ? 62 : 46);
  const M = 4;
  const w = (x1 - x0) * k + 2 * M;
  const h = (y1 - y0) * k + 2 * M;
  const zv = new Set(o.zvyraznit ?? []);
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={`Šest čtverců. ${(o.popisky ?? []).join(', ')}`}>
      {o.bunky.map(([x, y], i) => {
        const px = M + (x - x0) * k;
        const py = M + (y1 - 1 - y) * k;
        const t = o.popisky?.[i] ?? '';
        const [cislo, jmeno] = t.includes(': ') ? t.split(': ') : [t, ''];
        return (
          <g key={i}>
            <rect x={f(px)} y={f(py)} width={f(k)} height={f(k)} class={`${zv.has(i) ? 'ot-kolize' : 'ot-horni'} ot-hrana-l`} />
            {jmeno ? (
              <>
                <text x={f(px + k / 2)} y={f(py + k / 2 - 3)} text-anchor="middle" class="ot-cislo">
                  {cislo}
                </text>
                <text x={f(px + k / 2)} y={f(py + k / 2 + 13)} text-anchor="middle" class="ot-jmeno">
                  {jmeno}
                </text>
              </>
            ) : (
              <text x={f(px + k / 2)} y={f(py + k / 2 + 5)} text-anchor="middle" class="ot-cislo">
                {cislo}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** Obrázek k zadání nebo k postupu: kvádr, síť kvádru, nebo síť krychle. */
export default function ObrazekTeleso({ o }: { o: ObrazekT }) {
  return (
    <figure class="obrazek-pyth obrazek-obsah obrazek-teleso">
      {o.kvadr && <Kvadr o={o.kvadr} />}
      {o.sitKvadru && <SitKvadru o={o.sitKvadru} />}
      {o.sitKrychle && <SitKrychle o={o.sitKrychle} />}
    </figure>
  );
}
