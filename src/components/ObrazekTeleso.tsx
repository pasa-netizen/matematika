// Obrázky k povrchu a objemu krychle a kvádru (téma 2.21): kvádr ve volném rovnoběžném promítání
// (hrany do hloubky pod úhlem 45° v poloviční délce, neviditelné hrany čárkovaně), krychličky na
// stěnách, voda v nádobě, nádoba bez víka, síť kvádru se stěnami obarvenými po dvojicích a síť
// krychle ze čtverců; hranol s libovolnou podstavou (ležící, nebo stojící) a jeho síť (téma 2.22).
// Rozměry a popisky počítají knihovny telesa.ts a hranoly.ts, tady se jen kreslí.

import type { VNode } from 'preact';
import type { Bod } from '../lib/obsahy';
import type { ObrazekKvadru, ObrazekSiteKrychle, ObrazekSiteKvadru, ObrazekT } from '../lib/telesa';
import type { ObrazekHranolu, ObrazekSiteHranolu } from '../lib/hranoly';
import type { ObrazekSiteValce, ObrazekValce } from '../lib/valec';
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

// ---------------------------------------------------------------------------
// Hranol (téma 2.22)

/** Příliš plochou podstavu (bazén 25 × 2 m) natáhne, aby šla vidět; popisky zůstávají skutečné. */
function upravPodstavu(b: Bod[]): (p: Bod) => Bod {
  const xs = b.map((p) => p[0]);
  const ys = b.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs) || 1;
  const h = Math.max(...ys) - Math.min(...ys) || 1;
  const kx = w < 0.3 * h ? (0.3 * h) / w : 1;
  const ky = h < 0.3 * w ? (0.3 * w) / h : 1;
  return ([x, y]) => [x * kx, y * ky];
}

const delkaTextu = (t?: string) => (t ? t.replace(/_/g, '').length * 7.4 : 0);

export function Hranol({ o, maxW = 360, maxH = 210 }: { o: ObrazekHranolu; maxW?: number; maxH?: number }) {
  const presne = !!(o.vypln || o.vrstvy);
  const T = presne ? (p: Bod) => p : upravPodstavu(o.podstava);
  const B = o.podstava.map(T);
  const n = B.length;
  const xs = B.map((p) => p[0]);
  const ys = B.map((p) => p[1]);
  const D = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  const L = presne ? o.v : Math.min(Math.max(o.v, 0.35 * D), 1.6 * D);
  const lezi = !o.stoji;
  // prostorový bod: u ležícího hranolu je podstava v rovině x–z a hloubka y; u stojícího v rovině x–y a výška z
  const bod3 = (p: Bod, t: number): [number, number, number] => (lezi ? [p[0], t, p[1]] : [p[0], p[1], t]);
  const proj = ([x, y, z]: [number, number, number]): Bod => [x + Q * y, -(z + Q * y)];
  const dolni = B.map((p) => proj(bod3(p, 0)));
  const horni = B.map((p) => proj(bod3(p, L)));
  // viditelnost stěn: normála · směr promítání < 0, směr promítání je (−Q, 1, −Q)
  const r3 = [-Q, 1, -Q];
  const vid = (nn: number[]) => nn[0] * r3[0] + nn[1] * r3[1] + nn[2] * r3[2] < -1e-9;
  const bocni = B.map((p, i) => {
    const q = B[(i + 1) % n];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    return vid(lezi ? [dy, 0, -dx] : [dy, -dx, 0]);
  });
  const vidDolni = vid(lezi ? [0, -1, 0] : [0, 0, -1]);
  const vidHorni = vid(lezi ? [0, 1, 0] : [0, 0, 1]);
  // měřítko a okraje podle popisků
  const vse = [...dolni, ...horni];
  const minX = Math.min(...vse.map((p) => p[0]));
  const maxX = Math.max(...vse.map((p) => p[0]));
  const minY = Math.min(...vse.map((p) => p[1]));
  const maxY = Math.max(...vse.map((p) => p[1]));
  const popisky = [...(o.strany ?? []), o.vyska ?? '', o.vyskaPodstavy?.text ?? ''];
  const okraj = Math.min(10 + Math.max(...popisky.map(delkaTextu), 0) * 0.6, 70);
  const k = Math.min(Math.max(maxW - 2 * okraj, maxW * 0.45) / (maxX - minX || 1), maxH / (maxY - minY || 1));
  const OY = 22;
  const w = (maxX - minX) * k + 2 * okraj;
  const h = (maxY - minY) * k + OY + 28;
  const S = (p: Bod): Bod => [okraj + (p[0] - minX) * k, OY + (p[1] - minY) * k];
  const Dn = dolni.map(S);
  const Hn = horni.map(S);
  const prvky = [];
  // popisky: zapamatuj si, kam sahají, a podle toho rozšiř obrázek
  let [lo, hi] = [0, 0];
  const pop = (el: VNode) => {
    const { x, t, anchor = 'middle' } = el.props as unknown as { x: number; t: string; anchor?: string };
    const d = delkaTextu(t);
    const [z, k2] = anchor === 'start' ? [x, x + d] : anchor === 'end' ? [x - d, x] : [x - d / 2, x + d / 2];
    lo = Math.min(lo, z - 4);
    hi = Math.max(hi, k2 + 4);
    prvky.push(el);
  };
  const barva = (i: number) => (i % 2 ? 'ot-bocni' : 'ot-predni');
  // stěny
  if (vidDolni) prvky.push(<polygon key="pd" points={body(Dn)} class={'ot-horni'} />);
  if (vidHorni) prvky.push(<polygon key="ph" points={body(Hn)} class={o.otevreno === 'podstava' ? 'ot-otevreno' : 'ot-horni'} />);
  B.forEach((_, i) => {
    if (!bocni[i]) return;
    const j = (i + 1) % n;
    prvky.push(<polygon key={`b${i}`} points={body([Dn[i], Dn[j], Hn[j], Hn[i]])} class={o.otevreno === i ? 'ot-otevreno' : barva(i)} />);
  });
  // vybarvená část (vrstvy, polovina kvádru)
  if (o.vypln) {
    const V = o.vypln.podstava.map(T);
    const m = V.length;
    const vd = V.map((p) => S(proj(bod3(p, 0))));
    const vh = V.map((p) => S(proj(bod3(p, o.vypln!.v))));
    V.forEach((p, i) => {
      const q = V[(i + 1) % m];
      const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
      if (vid(lezi ? [dy, 0, -dx] : [dy, -dx, 0])) prvky.push(<polygon key={`vb${i}`} points={body([vd[i], vd[(i + 1) % m], vh[(i + 1) % m], vh[i]])} class="ot-voda ot-vypln" />);
    });
    prvky.push(<polygon key="vh" points={body(vidHorni ? vh : vd)} class="ot-hladina" />);
    // hrany vybarvené části (řez kvádrem je vidět)
    V.forEach((_, i) => {
      const j = (i + 1) % m;
      prvky.push(<line key={`vr${i}`} x1={f(vd[i][0])} y1={f(vd[i][1])} x2={f(vh[i][0])} y2={f(vh[i][1])} class="ot-rez" />);
      prvky.push(<line key={`vd${i}`} x1={f(vd[i][0])} y1={f(vd[i][1])} x2={f(vd[j][0])} y2={f(vd[j][1])} class="ot-rez" />);
      prvky.push(<line key={`vt${i}`} x1={f(vh[i][0])} y1={f(vh[i][1])} x2={f(vh[j][0])} y2={f(vh[j][1])} class="ot-rez" />);
    });
  }
  // rysky po jednotkách výšky na viditelných bočních stěnách
  if (o.vrstvy) {
    for (let t = 1; t < L - 1e-9; t++) {
      const r = B.map((p) => S(proj(bod3(p, t))));
      B.forEach((_, i) => {
        if (!bocni[i]) return;
        const j = (i + 1) % n;
        prvky.push(<line key={`r${t}-${i}`} x1={f(r[i][0])} y1={f(r[i][1])} x2={f(r[j][0])} y2={f(r[j][1])} class="ot-krychlicka" />);
      });
    }
  }
  // hrany: viditelná je ta, která patří aspoň jedné viditelné stěně
  const hrany: [Bod, Bod, boolean, string][] = [];
  B.forEach((_, i) => {
    const j = (i + 1) % n;
    hrany.push([Dn[i], Dn[j], vidDolni || bocni[i], `d${i}`]);
    hrany.push([Hn[i], Hn[j], vidHorni || bocni[i], `h${i}`]);
    hrany.push([Dn[i], Hn[i], bocni[i] || bocni[(i - 1 + n) % n], `s${i}`]);
  });
  for (const [p, q, v, kl] of hrany) if (!v) prvky.push(<line key={kl} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-skryta" />);
  for (const [p, q, v, kl] of hrany) if (v) prvky.push(<line key={kl} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-hrana-l" />);
  // výška v podstavě (ležící hranol: podstava vpředu)
  if (o.vyskaPodstavy && lezi) {
    const [z, kk] = [S(proj(bod3(T(o.vyskaPodstavy.z), 0))), S(proj(bod3(T(o.vyskaPodstavy.k), 0)))];
    prvky.push(<line key="vp" x1={f(z[0])} y1={f(z[1])} x2={f(kk[0])} y2={f(kk[1])} class="ot-skryta" />);
    pop(<Popisek key="vpt" x={(z[0] + kk[0]) / 2 + 5} y={(z[1] + kk[1]) / 2 + 5} t={o.vyskaPodstavy.text} anchor="start" />);
  }
  // popisky stran podstavy: od středu podstavy ven
  const stred = (P: Bod[]): Bod => [P.reduce((s2, p) => s2 + p[0], 0) / P.length, P.reduce((s2, p) => s2 + p[1], 0) / P.length];
  (o.strany ?? []).forEach((t, i) => {
    if (!t) return;
    const j = (i + 1) % n;
    // popisek vně tělesa: u ležícího hranolu u zadní podstavy, když je boční stěna vidět; u stojícího naopak
    const P = lezi ? (bocni[i] ? Hn : Dn) : bocni[i] ? Dn : Hn;
    const C = stred(P);
    const M: Bod = [(P[i][0] + P[j][0]) / 2, (P[i][1] + P[j][1]) / 2];
    let [dx, dy] = [M[0] - C[0], M[1] - C[1]];
    const d = Math.hypot(dx, dy) || 1;
    [dx, dy] = [dx / d, dy / d];
    const anchor = dx > 0.35 ? 'start' : dx < -0.35 ? 'end' : 'middle';
    pop(<Popisek key={`ps${i}`} x={M[0] + dx * 10} y={M[1] + dy * 12 + 5} t={t} anchor={anchor} />);
  });
  // popisek výšky hranolu u viditelné boční hrany
  if (o.vyska) {
    const kandidati = B.map((_, i) => i).filter((i) => bocni[i] || bocni[(i - 1 + n) % n]);
    if (lezi) {
      const i = kandidati.reduce((m, i2) => (Dn[i2][0] + Dn[i2][1] > Dn[m][0] + Dn[m][1] ? i2 : m), kandidati[0]);
      pop(<Popisek key="pv" x={(Dn[i][0] + Hn[i][0]) / 2 + 8} y={(Dn[i][1] + Hn[i][1]) / 2 + 14} t={o.vyska} anchor="start" />);
    } else {
      const i = kandidati.reduce((m, i2) => (Dn[i2][0] < Dn[m][0] ? i2 : m), kandidati[0]);
      pop(<Popisek key="pv" x={Dn[i][0] - 7} y={(Dn[i][1] + Hn[i][1]) / 2 + 5} t={o.vyska} anchor="end" />);
    }
  }
  if (o.obsah) {
    const P = lezi ? Dn : Hn;
    const C = stred(P);
    pop(<Popisek key="po" x={C[0]} y={C[1] + 5} t={o.obsah} />);
  }
  const popis = `${lezi ? 'Ležící' : 'Stojící'} hranol, podstava má ${n} ${n <= 4 ? 'strany' : 'stran'}${o.strany?.some(Boolean) ? ` (${o.strany.filter(Boolean).join(', ').replace(/_/g, '')})` : ''}${o.vyska ? `, výška ${o.vyska.replace(/_/g, '')}` : ''}${o.otevreno !== undefined ? ', jedna stěna chybí' : ''}.`;
  return (
    <svg viewBox={`${f(lo)} 0 ${f(Math.max(w, hi) - lo)} ${f(h)}`} style={{ maxWidth: `${Math.round(Math.max(w, hi) - lo)}px` }} role="img" aria-label={popis}>
      {prvky}
    </svg>
  );
}

/** Síť hranolu: plášť jako pás obdélníků (u každé strany podstavy jeden), nad a pod prvním podstavy. */
export function SitHranolu({ o, maxW = 320, maxH = 300 }: { o: ObrazekSiteHranolu; maxW?: number; maxH?: number }) {
  const T = upravPodstavu(o.podstava);
  const B = o.podstava.map(T);
  const n = B.length;
  const delky = B.map((p, i) => Math.hypot(B[(i + 1) % n][0] - p[0], B[(i + 1) % n][1] - p[1]));
  const obvod = delky.reduce((s2, x) => s2 + x, 0);
  const vv = Math.min(Math.max(o.v, 0.25 * obvod / n), 1.6 * obvod);
  // pořadí obdélníků: začíná za chybějící stěnou, aby pás zůstal celý
  const start = o.bezSteny !== undefined ? (o.bezSteny + 1) % n : 0;
  const poradi = Array.from({ length: o.bezSteny !== undefined ? n - 1 : n }, (_, k) => (start + k) % n);
  // podstava přiložená horní hranou k prvnímu obdélníku (strana start leží na úsečce [0, s] ve výšce vv)
  const p0 = B[start];
  const p1 = B[(start + 1) % n];
  const uhel = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
  const [c, s] = [Math.cos(-uhel), Math.sin(-uhel)];
  const horni: Bod[] = B.map(([x, y]) => {
    const [dx, dy] = [x - p0[0], y - p0[1]];
    return [dx * c - dy * s, vv + dx * s + dy * c];
  });
  const dolni: Bod[] = horni.map(([x, y]) => [x, vv - y]);
  const vse = [...horni, ...(o.jednaPodstava ? [] : dolni), [0, 0] as Bod, [poradi.reduce((s2, i) => s2 + delky[i], 0), vv] as Bod];
  const minX = Math.min(...vse.map((p) => p[0]));
  const maxX = Math.max(...vse.map((p) => p[0]));
  const minY = Math.min(...vse.map((p) => p[1]));
  const maxY = Math.max(...vse.map((p) => p[1]));
  const m = Math.max(16, 12 + delkaTextu(o.vyska?.replace(/ = .*/, '')));
  const k = Math.min((maxW - m - 10) / (maxX - Math.min(minX, 0)), maxH / (maxY - minY));
  const OX = m - Math.min(0, minX) * k;
  const OY = 8;
  const w = maxX * k + OX + 10;
  const h = (maxY - minY) * k + OY + 26;
  const P = (x: number, y: number): Bod => [OX + x * k, OY + (maxY - y) * k];
  const prvky = [];
  const popiskyObd: (VNode | null)[] = [];
  let x0 = 0;
  poradi.forEach((i) => {
    const [a, b] = [P(x0, vv), P(x0 + delky[i], 0)];
    prvky.push(<rect key={`r${i}`} x={f(a[0])} y={f(a[1])} width={f(b[0] - a[0])} height={f(b[1] - a[1])} class={`${i % 2 ? 'ot-bocni' : 'ot-predni'} ot-hrana-l`} />);
    const t = o.strany?.[i];
    // pod prvním obdélníkem je podstava: jeho popisek patří dovnitř
    const uvnitr = popiskyObd.length === 0 && !o.jednaPodstava;
    if (t) popiskyObd.push(<Popisek key={`t${i}`} x={(a[0] + b[0]) / 2} y={uvnitr ? (a[1] + b[1]) / 2 + 5 : b[1] + 18} t={t.replace(/ = .*/, '')} />);
    else popiskyObd.push(null);
    x0 += delky[i];
  });
  prvky.push(<polygon key="ph" points={body(horni.map(([x, y]) => P(x, y)))} class="ot-horni ot-hrana-l" />);
  if (!o.jednaPodstava) prvky.push(<polygon key="pd" points={body(dolni.map(([x, y]) => P(x, y)))} class="ot-horni ot-hrana-l" />);
  prvky.push(...popiskyObd.filter(Boolean));
  if (o.vyska) prvky.push(<Popisek key="v" x={P(0, 0)[0] - 7} y={(P(0, 0)[1] + P(0, vv)[1]) / 2 + 5} t={o.vyska.replace(/ = .*/, '')} anchor="end" />);
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={`Síť hranolu: ${o.jednaPodstava ? 'jedna podstava' : 'dvě podstavy'} a plášť z ${poradi.length} obdélníků, všechny vysoké jako hranol.`}>
      {prvky}
    </svg>
  );
}


// ---------------------------------------------------------------------------
// Válec (téma 2.25)

/** Stojící válec: podstavy jako vodorovné elipsy (zploštění 0,32), zadní polovina dolní podstavy čárkovaně. Ležící válec ve volném rovnoběžném promítání: přední podstava je kruh. */
export function Valec({ o, maxW = 300, maxH = 200 }: { o: ObrazekValce; maxW?: number; maxH?: number }) {
  // rozměry do obrázku: příliš plochý nebo příliš dlouhý válec upravíme (popisky zůstávají skutečné)
  const d = 2 * o.r;
  const presne = o.voda !== undefined;
  const v = presne ? o.v : Math.min(Math.max(o.v, 0.3 * d), 2.6 * d);
  const prvky = [];
  let [lo, hi] = [0, 0];
  const pop = (el: VNode) => {
    const { x, t, anchor = 'middle' } = el.props as unknown as { x: number; t: string; anchor?: string };
    const dl = delkaTextu(t);
    const [z, k2] = anchor === 'start' ? [x, x + dl] : anchor === 'end' ? [x - dl, x] : [x - dl / 2, x + dl / 2];
    lo = Math.min(lo, z - 4);
    hi = Math.max(hi, k2 + 4);
    prvky.push(el);
  };
  let w: number;
  let h: number;
  if (!o.lezi) {
    const E = 0.32;
    const k = Math.min((maxW * 0.62) / d, maxH / (v + d * E));
    const rx = o.r * k;
    const ry = rx * E;
    const okraj = 16;
    const cx = okraj + rx;
    const yt = 14 + ry;
    const yb = yt + v * k;
    w = 2 * rx + 2 * okraj;
    h = yb + ry + 26;
    const plast = `M ${f(cx - rx)} ${f(yt)} L ${f(cx - rx)} ${f(yb)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yb)} L ${f(cx + rx)} ${f(yt)} A ${f(rx)} ${f(ry)} 0 0 1 ${f(cx - rx)} ${f(yt)} Z`;
    prvky.push(<path key="pl" d={plast} class={o.plast ? 'ot-bocni' : 'ot-predni'} />);
    if (o.voda !== undefined) {
      const yw = yb - Math.min(o.voda, o.v) * k;
      prvky.push(<path key="vo" d={`M ${f(cx - rx)} ${f(yw)} L ${f(cx - rx)} ${f(yb)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yb)} L ${f(cx + rx)} ${f(yw)} A ${f(rx)} ${f(ry)} 0 0 1 ${f(cx - rx)} ${f(yw)} Z`} class="ot-voda" />);
      prvky.push(<ellipse key="vh" cx={f(cx)} cy={f(yw)} rx={f(rx)} ry={f(ry)} class="ot-hladina" />);
      if (o.vodaText) pop(<Popisek key="vt" x={cx + rx + 8} y={(yw + yb) / 2 + 5} t={o.vodaText} anchor="start" />);
    }
    // dolní podstava: zadní polovina čárkovaně, přední plně
    prvky.push(<path key="dz" d={`M ${f(cx - rx)} ${f(yb)} A ${f(rx)} ${f(ry)} 0 0 1 ${f(cx + rx)} ${f(yb)}`} fill="none" class="ot-skryta" />);
    prvky.push(<path key="dp" d={`M ${f(cx - rx)} ${f(yb)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yb)}`} fill="none" class="ot-hrana-l" />);
    prvky.push(<line key="sl" x1={f(cx - rx)} y1={f(yt)} x2={f(cx - rx)} y2={f(yb)} class="ot-hrana-l" />);
    prvky.push(<line key="sp" x1={f(cx + rx)} y1={f(yt)} x2={f(cx + rx)} y2={f(yb)} class="ot-hrana-l" />);
    prvky.push(<ellipse key="hp" cx={f(cx)} cy={f(yt)} rx={f(rx)} ry={f(ry)} class={`${o.bezVika ? 'ot-otevreno' : 'ot-horni'} ot-hrana-l`} />);
    // poloměr a průměr na dolní podstavě (čárkovaně, je za pláštěm), u nádoby bez víka nahoře
    const yr = o.bezVika || o.voda !== undefined ? yt : yb;
    if (o.popisD) {
      prvky.push(<line key="d" x1={f(cx - rx)} y1={f(yr)} x2={f(cx + rx)} y2={f(yr)} class="op-zvyrazneni" />);
      pop(<Popisek key="dt" x={cx} y={yr === yt ? yt - ry - 6 : yb + ry + 18} t={o.popisD} />);
    }
    if (o.popisR) {
      prvky.push(<circle key="s" cx={f(cx)} cy={f(yr)} r="2.6" class="ok-stred" />);
      prvky.push(<line key="r" x1={f(cx)} y1={f(yr)} x2={f(cx + rx)} y2={f(yr)} class={o.popisD ? 'ok-usecka-2' : 'op-zvyrazneni'} />);
      pop(<Popisek key="rt" x={cx + rx / 2} y={yr === yt ? yt - ry - 6 : yb + ry + 18} t={o.popisR} />);
    }
    if (o.popisV) pop(<Popisek key="vv" x={cx - rx - 7} y={(yt + yb) / 2 + 5} t={o.popisV} anchor="end" />);
    if (o.obsah) {
      // nízký válec: popisek vedle, jinak doprostřed pláště pod horní podstavu
      if (yb - yt < 3 * ry + 24) pop(<Popisek key="ob" x={cx + rx + 8} y={(yt + yb) / 2 + 5} t={o.obsah} anchor="start" />);
      else pop(<Popisek key="ob" x={cx} y={(yt + ry + yb) / 2 + 6} t={o.obsah} />);
    }
  } else {
    // ležící: přední podstava kruh se středem (0, 0), zadní posunutá o hloubku do 45° v poloviční délce
    const L = v;
    const k = Math.min(maxW * 0.6 / (d + Q * L), maxH / (d + Q * L));
    const R = o.r * k;
    const okraj = 18;
    const cx = okraj + R;
    const cy = 12 + R + Q * L * k;
    const [bx, by] = [cx + Q * L * k, cy - Q * L * k];
    const n = Math.SQRT1_2 * R;
    w = 2 * R + Q * L * k + 2 * okraj;
    h = cy + R + (o.obsah ? 32 : 26);
    // plášť: pás mezi tečnami kolmými ke směru hloubky
    const plast = `M ${f(cx + n)} ${f(cy + n)} L ${f(bx + n)} ${f(by + n)} A ${f(R)} ${f(R)} 0 0 0 ${f(bx - n)} ${f(by - n)} L ${f(cx - n)} ${f(cy - n)} Z`;
    prvky.push(<path key="pl" d={plast} class={o.plast ? 'ot-bocni' : 'ot-predni'} />);
    prvky.push(<path key="zv" d={`M ${f(bx + n)} ${f(by + n)} A ${f(R)} ${f(R)} 0 0 0 ${f(bx - n)} ${f(by - n)}`} fill="none" class="ot-hrana-l" />);
    prvky.push(<path key="zs" d={`M ${f(bx - n)} ${f(by - n)} A ${f(R)} ${f(R)} 0 0 0 ${f(bx + n)} ${f(by + n)}`} fill="none" class="ot-skryta" />);
    prvky.push(<line key="t1" x1={f(cx + n)} y1={f(cy + n)} x2={f(bx + n)} y2={f(by + n)} class="ot-hrana-l" />);
    prvky.push(<line key="t2" x1={f(cx - n)} y1={f(cy - n)} x2={f(bx - n)} y2={f(by - n)} class="ot-hrana-l" />);
    prvky.push(<circle key="pp" cx={f(cx)} cy={f(cy)} r={f(R)} class="ot-horni ot-hrana-l" />);
    if (o.vnitrni) {
      const ri = o.vnitrni * k;
      prvky.push(<circle key="ot" cx={f(cx)} cy={f(cy)} r={f(ri)} class="ot-otevreno ot-hrana-l" />);
      prvky.push(<line key="ri" x1={f(cx)} y1={f(cy)} x2={f(cx)} y2={f(cy + ri)} class="ok-usecka-2" />);
      if (o.popisVnitrni) pop(<Popisek key="rit" x={cx - R - 6} y={cy + R * 0.7} t={o.popisVnitrni} anchor="end" />);
    }
    prvky.push(<circle key="s" cx={f(cx)} cy={f(cy)} r="2.6" class="ok-stred" />);
    if (o.popisD) {
      prvky.push(<line key="d" x1={f(cx)} y1={f(cy - R)} x2={f(cx)} y2={f(cy + R)} class="op-zvyrazneni" />);
      pop(<Popisek key="dt" x={cx - R - 6} y={cy + 5} t={o.popisD} anchor="end" />);
    }
    if (o.popisR) {
      prvky.push(<line key="r" x1={f(cx)} y1={f(cy)} x2={f(cx - R)} y2={f(cy)} class="op-zvyrazneni" />);
      pop(<Popisek key="rt" x={cx - R - 6} y={cy + 5} t={o.popisR} anchor="end" />);
    }
    if (o.popisV) pop(<Popisek key="vv" x={(cx + bx) / 2 + n + 8} y={(cy + by) / 2 + n + 12} t={o.popisV} anchor="start" />);
    if (o.obsah) pop(<Popisek key="ob" x={cx} y={cy + R + 20} t={o.obsah} />);
  }
  const popis = `${o.lezi ? 'Ležící válec' : 'Stojící válec'}${o.vnitrni ? ' s otvorem (trubka)' : ''}${o.bezVika ? ' bez víka' : ''}${[o.popisR, o.popisD, o.popisV, o.popisVnitrni].some(Boolean) ? `: ${[o.popisR, o.popisD, o.popisVnitrni, o.popisV].filter(Boolean).join(', ')}` : ''}${o.voda !== undefined ? ', v něm voda' : ''}.`;
  const W = Math.max(w, hi) - lo;
  return (
    <svg viewBox={`${f(lo)} 0 ${f(W)} ${f(h)}`} style={{ maxWidth: `${Math.round(W)}px` }} role="img" aria-label={popis}>
      {prvky}
    </svg>
  );
}

/** Síť válce: obdélník pláště (obvod podstavy × výška) a nad ním a pod ním kruhové podstavy. */
export function SitValce({ o, maxW = 300, maxH = 220 }: { o: ObrazekSiteValce; maxW?: number; maxH?: number }) {
  const W = 2 * Math.PI * o.r;
  const v = Math.min(Math.max(o.v, 0.18 * W), 1.4 * W);
  const horni = !o.bezPodstav;
  const dolni = !o.bezPodstav && !o.jednaPodstava;
  const vyska = v + (horni ? 2 * o.r : 0) + (dolni ? 2 * o.r : 0);
  const m = Math.max(16, 12 + delkaTextu(o.popisV));
  const k = Math.min((maxW - m - 12) / W, maxH / vyska);
  const x0 = m;
  const y0 = 8 + (horni ? 2 * o.r * k : 0);
  const [ww, hh] = [W * k, v * k];
  const cx = x0 + ww * 0.22;
  const R = o.r * k;
  const prvky = [];
  prvky.push(<rect key="pl" x={f(x0)} y={f(y0)} width={f(ww)} height={f(hh)} class="ot-predni ot-hrana-l" />);
  if (horni) prvky.push(<circle key="h" cx={f(cx)} cy={f(y0 - R)} r={f(R)} class="ot-horni ot-hrana-l" />);
  if (dolni) prvky.push(<circle key="d" cx={f(cx)} cy={f(y0 + hh + R)} r={f(R)} class="ot-horni ot-hrana-l" />);
  if (horni && o.popisR) {
    prvky.push(<circle key="s" cx={f(cx)} cy={f(y0 - R)} r="2.4" class="ok-stred" />);
    prvky.push(<line key="r" x1={f(cx)} y1={f(y0 - R)} x2={f(cx + R)} y2={f(y0 - R)} class="op-zvyrazneni" />);
    prvky.push(<Popisek key="rt" x={cx + R + 6} y={y0 - R + 5} t={o.popisR} anchor="start" />);
  }
  if (o.popisV) prvky.push(<Popisek key="vt" x={x0 - 7} y={y0 + hh / 2 + 5} t={o.popisV} anchor="end" />);
  if (o.popisO) {
    const yo = hh >= 34 ? y0 + hh / 2 + 5 : y0 + hh + (dolni ? 2 * R : 0) + 18;
    prvky.push(<Popisek key="ot" x={x0 + ww * (hh >= 34 ? 0.62 : 0.5)} y={yo} t={o.popisO} />);
  }
  const h = y0 + hh + (dolni ? 2 * R : 0) + (o.popisO && hh < 34 ? 28 : 10);
  const w = x0 + ww + 12;
  return (
    <svg viewBox={`0 0 ${f(w)} ${f(h)}`} style={{ maxWidth: `${Math.round(w)}px` }} role="img" aria-label={`Síť válce: plášť je obdélník, jedna strana je obvod podstavy, druhá výška válce${horni ? `, ${dolni ? 'dvě podstavy jsou kruhy' : 'jedna podstava je kruh'}` : ', bez podstav'}.`}>
      {prvky}
    </svg>
  );
}

/** Obrázek k zadání nebo k postupu: kvádr, síť kvádru, síť krychle, hranol, válec nebo jejich sítě. */
export default function ObrazekTeleso({ o }: { o: ObrazekT }) {
  return (
    <figure class="obrazek-pyth obrazek-obsah obrazek-teleso">
      {o.kvadr && <Kvadr o={o.kvadr} />}
      {o.sitKvadru && <SitKvadru o={o.sitKvadru} />}
      {o.sitKrychle && <SitKrychle o={o.sitKrychle} />}
      {o.hranol && <Hranol o={o.hranol} />}
      {o.sitHranolu && <SitHranolu o={o.sitHranolu} />}
      {o.valec && <Valec o={o.valec} />}
      {o.sitValce && <SitValce o={o.sitValce} />}
    </figure>
  );
}
