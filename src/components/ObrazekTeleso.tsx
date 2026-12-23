// Obrázky k povrchu a objemu krychle a kvádru (téma 2.21): kvádr ve volném rovnoběžném promítání
// (hrany do hloubky pod úhlem 45° v poloviční délce, neviditelné hrany čárkovaně), krychličky na
// stěnách, voda v nádobě, nádoba bez víka, síť kvádru se stěnami obarvenými po dvojicích a síť
// krychle ze čtverců; hranol s libovolnou podstavou (ležící, nebo stojící) a jeho síť (téma 2.22).
// Válec a jeho síť (téma 2.25), jehlan, kužel, koule a sítě jehlanu a kužele (téma 2.26).
// Rozměry a popisky počítají knihovny telesa.ts, hranoly.ts, valec.ts a jehlan-kuzel-koule.ts, tady se jen kreslí.

import type { VNode } from 'preact';
import type { Bod } from '../lib/obsahy';
import type { ObrazekKvadru, ObrazekSiteKrychle, ObrazekSiteKvadru, ObrazekT } from '../lib/telesa';
import type { ObrazekHranolu, ObrazekSiteHranolu } from '../lib/hranoly';
import type { ObrazekSiteValce, ObrazekValce } from '../lib/valec';
import type { ObrazekJehlanu, ObrazekKoule, ObrazekKuzele, ObrazekSiteJehlanu, ObrazekSiteKuzele } from '../lib/jehlan-kuzel-koule';
import { Popisek } from './ObrazekObsah';
import { NacrtSvg, ObrStavby, PohledySvg, SitTelesaSvg, TelesoSvg } from './ObrazekPohledy';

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

// ---------------------------------------------------------------------------
// Jehlan, kužel a koule (téma 2.26)

type P3 = [number, number, number];
const proj3 = ([x, y, z]: P3): Bod => [x + Q * y, -(z + Q * y)];
const minus3 = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const krat3 = (u: P3, w: P3): P3 => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
const jednotkovy = (u: P3): P3 => {
  const d = Math.hypot(...u) || 1;
  return [u[0] / d, u[1] / d, u[2] / d];
};
/** Viditelná stěna: normála míří proti směru promítání (−Q, 1, −Q), stejně jako u hranolu. */
const vid3 = (n: P3) => -Q * n[0] + n[1] - Q * n[2] < -1e-9;

/** Sběr popisků s jejich šířkou, aby se obrázek rozšířil a nic se neuřízlo. */
function sberPopisku() {
  const prvky: VNode[] = [];
  let [lo, hi] = [Infinity, -Infinity];
  return {
    prvky,
    meze: () => [lo, hi] as const,
    rozsah: (x1: number, x2: number) => {
      lo = Math.min(lo, x1);
      hi = Math.max(hi, x2);
    },
    pop: (el: VNode) => {
      const { x, t, anchor = 'middle' } = el.props as unknown as { x: number; t: string; anchor?: string };
      const d = delkaTextu(t);
      const [z, k] = anchor === 'start' ? [x, x + d] : anchor === 'end' ? [x - d, x] : [x - d / 2, x + d / 2];
      lo = Math.min(lo, z - 4);
      hi = Math.max(hi, k + 4);
      prvky.push(el);
    },
    pridej: (el: VNode) => prvky.push(el),
  };
}

function svgObrazku(s: ReturnType<typeof sberPopisku>, h: number, popis: string) {
  const [lo, hi] = s.meze();
  const W = hi - lo;
  return (
    <svg viewBox={`${f(lo)} 0 ${f(W)} ${f(h)}`} style={{ maxWidth: `${Math.round(W)}px` }} role="img" aria-label={popis}>
      {s.prvky}
    </svg>
  );
}

/** Pravidelný čtyřboký jehlan (nebo jehlan s obdélníkovou podstavou) ve volném rovnoběžném promítání. */
export function Jehlan({ o, maxW = 300, maxH = 210 }: { o: ObrazekJehlanu; maxW?: number; maxH?: number }) {
  const m = Math.max(o.a, o.b ?? o.a);
  const a = Math.max(o.a, 0.3 * m);
  const b = Math.max(o.b ?? o.a, 0.3 * m);
  const v = Math.min(Math.max(o.v, 0.45 * m), 2.2 * m);
  const B3: P3[] = [
    [0, 0, 0],
    [a, 0, 0],
    [a, b, 0],
    [0, b, 0],
  ];
  const V3: P3 = [a / 2, b / 2, v];
  const S3: P3 = [a / 2, b / 2, 0];
  const raw = [...B3, V3].map(proj3);
  const minX = Math.min(...raw.map((p) => p[0]));
  const maxX = Math.max(...raw.map((p) => p[0]));
  const minY = Math.min(...raw.map((p) => p[1]));
  const maxY = Math.max(...raw.map((p) => p[1]));
  const k = Math.min((maxW * 0.7) / (maxX - minX), maxH / (maxY - minY));
  const OY = 16;
  const P = (p: P3): Bod => {
    const [x, y] = proj3(p);
    return [(x - minX) * k, OY + (y - minY) * k];
  };
  const s = sberPopisku();
  s.rozsah(-6, (maxX - minX) * k + 6);
  const bocni = B3.map((p, i) => vid3(krat3(minus3(B3[(i + 1) % 4], p), minus3(V3, p))));
  const vidPodstava = vid3([0, 0, -1]);
  const Bn = B3.map(P);
  const Vn = P(V3);
  // stěny
  B3.forEach((_, i) => {
    if (bocni[i]) s.pridej(<polygon key={`st${i}`} points={body([Bn[i], Bn[(i + 1) % 4], Vn])} class={o.plast ? 'ot-bocni' : i % 2 ? 'ot-bocni' : 'ot-predni'} />);
  });
  // trojúhelník se stěnovou výškou nebo boční hranou
  const pravy = (vrchol: P3, k1: P3, k2: P3) => {
    const u = 0.09 * Math.min(a, b, v);
    const e1 = jednotkovy(minus3(k1, vrchol));
    const e2 = jednotkovy(minus3(k2, vrchol));
    const q1: P3 = [vrchol[0] + u * e1[0], vrchol[1] + u * e1[1], vrchol[2] + u * e1[2]];
    const q2: P3 = [q1[0] + u * e2[0], q1[1] + u * e2[1], q1[2] + u * e2[2]];
    const q3: P3 = [vrchol[0] + u * e2[0], vrchol[1] + u * e2[1], vrchol[2] + u * e2[2]];
    return <polyline key="pr" points={body([q1, q2, q3].map(P))} class="ot-pravy" />;
  };
  const M3: P3 = [a / 2, 0, 0];
  const Mb3: P3 = [a, b / 2, 0];
  if (o.trojuhelnik === 'vs') {
    s.pridej(<polygon key="tr" points={body([S3, M3, V3].map(P))} class="ot-trojuhelnik" />);
    s.pridej(pravy(S3, M3, V3));
  }
  if (o.trojuhelnik === 'h') {
    s.pridej(<polygon key="tr" points={body([Mb3, B3[1], V3].map(P))} class="ot-trojuhelnik" />);
    s.pridej(pravy(Mb3, B3[1], V3));
  }
  // hrany
  const hrany: [Bod, Bod, boolean, string][] = [];
  B3.forEach((_, i) => {
    hrany.push([Bn[i], Bn[(i + 1) % 4], vidPodstava || bocni[i], `p${i}`]);
    hrany.push([Bn[i], Vn, bocni[i] || bocni[(i + 3) % 4], `b${i}`]);
  });
  for (const [p, q, vv, kl] of hrany) if (!vv) s.pridej(<line key={kl} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-skryta" />);
  for (const [p, q, vv, kl] of hrany) if (vv) s.pridej(<line key={kl} x1={f(p[0])} y1={f(p[1])} x2={f(q[0])} y2={f(q[1])} class="ot-hrana-l" />);
  // výška (uvnitř tělesa, čárkovaně) a stěnová výška na přední stěně
  const Sn = P(S3);
  if (o.popisV || o.trojuhelnik === 'vs') {
    s.pridej(<line key="v" x1={f(Sn[0])} y1={f(Sn[1])} x2={f(Vn[0])} y2={f(Vn[1])} class="ot-vyska" />);
    s.pridej(<circle key="sv" cx={f(Sn[0])} cy={f(Sn[1])} r="2.4" class="ok-stred" />);
  }
  if (o.popisV) {
    // popisek výšky uvnitř tělesa, vlevo od výšky, nad zadními hranami podstavy
    const ym = Sn[1] + (Vn[1] - Sn[1]) * 0.6;
    s.pop(<Popisek key="pv" x={Sn[0] - 5} y={ym + 5} t={o.popisV} anchor="end" />);
  }
  const Mn = P(o.trojuhelnik === 'h' ? Mb3 : M3);
  if (o.popisVs || o.trojuhelnik) {
    s.pridej(<line key="vs" x1={f(Mn[0])} y1={f(Mn[1])} x2={f(Vn[0])} y2={f(Vn[1])} class="op-zvyrazneni" />);
  }
  if (o.popisVs) s.pop(<Popisek key="pvs" x={Mn[0] + (Vn[0] - Mn[0]) * 0.18 + 8} y={Mn[1] + (Vn[1] - Mn[1]) * 0.18 + 6} t={o.popisVs} anchor="start" />);
  if (o.popisH) {
    const Bp = Bn[1];
    s.pridej(<line key="h" x1={f(Bp[0])} y1={f(Bp[1])} x2={f(Vn[0])} y2={f(Vn[1])} class="ok-usecka-2" />);
    s.pop(<Popisek key="ph" x={(Bp[0] + Vn[0]) / 2 - 6} y={(Bp[1] + Vn[1]) / 2 + 5} t={o.popisH} anchor="end" />);
  }
  const dole = Math.max(Bn[0][1], Bn[1][1]);
  if (o.popisA) s.pop(<Popisek key="pa" x={(Bn[0][0] + Bn[1][0]) / 2} y={dole + 18} t={o.popisA} />);
  if (o.popisB) s.pop(<Popisek key="pb" x={(Bn[1][0] + Bn[2][0]) / 2 + 8} y={(Bn[1][1] + Bn[2][1]) / 2 + 12} t={o.popisB} anchor="start" />);
  let h = dole + (o.popisA ? 28 : 12);
  if (o.obsah) {
    s.pop(<Popisek key="po" x={(Bn[0][0] + Bn[1][0]) / 2} y={h + 12} t={o.obsah} />);
    h += 20;
  }
  const popis = `${o.b ? 'Jehlan s obdélníkovou podstavou' : 'Pravidelný čtyřboký jehlan'}${[o.popisA, o.popisB, o.popisV, o.popisVs, o.popisH].some(Boolean) ? `: ${[o.popisA, o.popisB, o.popisV, o.popisVs, o.popisH].filter(Boolean).join(', ').replace(/_/g, '')}` : ''}${o.trojuhelnik ? ', vyznačený pravoúhlý trojúhelník' : ''}.`;
  return svgObrazku(s, h, popis);
}

/** Síť jehlanu: podstava a na každé její hraně trojúhelník (boční stěna) se stěnovou výškou. */
export function SitJehlanu({ o, maxW = 300, maxH = 280 }: { o: ObrazekSiteJehlanu; maxW?: number; maxH?: number }) {
  const a = o.a;
  const b = o.b ?? o.a;
  const va = o.vs;
  const vb = o.vsB ?? o.vs;
  const w0 = a + 2 * vb;
  const h0 = b + 2 * va;
  const k = Math.min((maxW - 40) / w0, maxH / h0);
  const x0 = 20 + vb * k;
  const y0 = 10 + va * k;
  const [A, B, C, D]: Bod[] = [
    [x0, y0 + b * k],
    [x0 + a * k, y0 + b * k],
    [x0 + a * k, y0],
    [x0, y0],
  ];
  const s = sberPopisku();
  s.rozsah(0, w0 * k + 40);
  const tr: [Bod, Bod, Bod][] = [
    [A, B, [x0 + (a * k) / 2, y0 + b * k + va * k]],
    [B, C, [x0 + a * k + vb * k, y0 + (b * k) / 2]],
    [C, D, [x0 + (a * k) / 2, y0 - va * k]],
    [D, A, [x0 - vb * k, y0 + (b * k) / 2]],
  ];
  tr.forEach((t, i) => s.pridej(<polygon key={`t${i}`} points={body(t)} class={`${i % 2 ? 'ot-bocni' : 'ot-predni'} ot-hrana-l`} />));
  s.pridej(<polygon key="p" points={body([A, B, C, D])} class={o.bezPodstavy ? 'ot-otevreno ot-skryta' : 'ot-horni ot-hrana-l'} />);
  // stěnová výška v horním trojúhelníku
  const [, , T] = tr[2];
  const Mh: Bod = [x0 + (a * k) / 2, y0];
  s.pridej(<line key="vs" x1={f(Mh[0])} y1={f(Mh[1])} x2={f(T[0])} y2={f(T[1])} class="op-zvyrazneni" />);
  if (o.popisVs) s.pop(<Popisek key="pvs" x={Mh[0] + 6} y={(Mh[1] + T[1]) / 2 + 9} t={o.popisVs} anchor="start" />);
  if (o.popisA) s.pop(<Popisek key="pa" x={x0 + (a * k) / 2} y={y0 + b * k - 8} t={o.popisA} />);
  if (o.popisB) s.pop(<Popisek key="pb" x={x0 + a * k - 8} y={y0 + (b * k) / 2 + 5} t={o.popisB} anchor="end" />);
  const h = y0 + b * k + va * k + 10;
  return svgObrazku(s, h, `Síť jehlanu: ${o.bezPodstavy ? 'bez podstavy, ' : `podstava je ${o.b ? 'obdélník' : 'čtverec'}, `}na každé hraně podstavy je rovnoramenný trojúhelník (boční stěna) s výškou rovnou stěnové výšce.`);
}

/** Rotační kužel: podstava jako elipsa, zadní polovina čárkovaně; i špičkou dolů (kornout) s náplní. */
export function Kuzel({ o, maxW = 300, maxH = 210 }: { o: ObrazekKuzele; maxW?: number; maxH?: number }) {
  const v = o.voda !== undefined ? o.v : Math.min(Math.max(o.v, 0.7 * o.r), 3 * o.r);
  const E = 0.32;
  const k = Math.min((maxW * 0.62) / (2 * o.r), maxH / (v + 2 * o.r * E));
  const rx = o.r * k;
  const ry = rx * E;
  const H = v * k;
  const cx = 0;
  const s = sberPopisku();
  s.rozsah(-rx - 8, rx + 8);
  // tečny z vrcholu k elipse podstavy
  const xt = rx * Math.sqrt(Math.max(1 - (ry / H) ** 2, 0));
  const dolu = !!o.dolu;
  const yPod = dolu ? 14 + ry : 14 + H;
  const yVrch = dolu ? yPod + H : 14;
  const yt = dolu ? yPod + (ry * ry) / H : yPod - (ry * ry) / H;
  const L: Bod = [cx - xt, yt];
  const Rr: Bod = [cx + xt, yt];
  const V: Bod = [cx, yVrch];
  if (!dolu) {
    s.pridej(<path key="pl" d={`M ${f(V[0])} ${f(V[1])} L ${f(L[0])} ${f(L[1])} A ${f(rx)} ${f(ry)} 0 1 0 ${f(Rr[0])} ${f(Rr[1])} Z`} class={o.plast ? 'ot-bocni' : 'ot-predni'} />);
    s.pridej(<path key="zad" d={`M ${f(L[0])} ${f(L[1])} A ${f(rx)} ${f(ry)} 0 0 1 ${f(Rr[0])} ${f(Rr[1])}`} fill="none" class="ot-skryta" />);
    s.pridej(<path key="pr" d={`M ${f(L[0])} ${f(L[1])} A ${f(rx)} ${f(ry)} 0 1 0 ${f(Rr[0])} ${f(Rr[1])}`} fill="none" class="ot-hrana-l" />);
  } else {
    s.pridej(<path key="pl" d={`M ${f(V[0])} ${f(V[1])} L ${f(L[0])} ${f(L[1])} A ${f(rx)} ${f(ry)} 0 0 0 ${f(Rr[0])} ${f(Rr[1])} Z`} class="ot-predni" />);
    s.pridej(<ellipse key="ok" cx={f(cx)} cy={f(yPod)} rx={f(rx)} ry={f(ry)} class="ot-otevreno ot-hrana-l" />);
    if (o.voda !== undefined && o.voda > 0) {
      const t = Math.min(o.voda / o.v, 1);
      const yw = yVrch - t * H;
      const rw = rx * t;
      const ryw = ry * t;
      const xtw = rw * Math.sqrt(Math.max(1 - (ryw / (t * H)) ** 2, 0));
      const ytw = yw + (ryw * ryw) / (t * H);
      s.pridej(<path key="vo" d={`M ${f(V[0])} ${f(V[1])} L ${f(cx - xtw)} ${f(ytw)} A ${f(rw)} ${f(ryw)} 0 0 0 ${f(cx + xtw)} ${f(ytw)} Z`} class="ot-voda" />);
      s.pridej(<ellipse key="vh" cx={f(cx)} cy={f(yw)} rx={f(rw)} ry={f(ryw)} class="ot-hladina" />);
    }
  }
  s.pridej(<line key="sl" x1={f(V[0])} y1={f(V[1])} x2={f(L[0])} y2={f(L[1])} class="ot-hrana-l" />);
  s.pridej(<line key="sp" x1={f(V[0])} y1={f(V[1])} x2={f(Rr[0])} y2={f(Rr[1])} class="ot-hrana-l" />);
  const Pr: Bod = [cx + rx, yPod];
  if (o.trojuhelnik) {
    s.pridej(<polygon key="tr" points={body([[cx, yPod], Pr, V])} class="ot-trojuhelnik" />);
    const u = Math.min(9, rx * 0.2);
    const sm = dolu ? 1 : -1;
    s.pridej(<polyline key="pu" points={body([[cx + u, yPod], [cx + u, yPod + sm * u], [cx, yPod + sm * u]])} class="ot-pravy" />);
  }
  if (o.popisV || o.trojuhelnik) s.pridej(<line key="v" x1={f(cx)} y1={f(yPod)} x2={f(V[0])} y2={f(V[1])} class="ot-vyska" />);
  if (o.popisV || o.popisR || o.popisD || o.trojuhelnik) s.pridej(<circle key="st" cx={f(cx)} cy={f(yPod)} r="2.4" class="ok-stred" />);
  if (o.popisV) {
    // uvnitř kužele vlevo od výšky, v horní části (dole je podstava)
    const ym = yPod + (V[1] - yPod) * 0.55;
    s.pop(<Popisek key="pv" x={cx - 5} y={ym + 5} t={o.popisV} anchor="end" />);
  }
  const yPopPod = dolu ? yPod - ry - 7 : yPod + ry + 18;
  if (o.popisD) {
    s.pridej(<line key="d" x1={f(cx - rx)} y1={f(yPod)} x2={f(cx + rx)} y2={f(yPod)} class="op-zvyrazneni" />);
    s.pop(<Popisek key="pd" x={cx} y={yPopPod} t={o.popisD} />);
  }
  if (o.popisR) {
    s.pridej(<line key="r" x1={f(cx)} y1={f(yPod)} x2={f(Pr[0])} y2={f(Pr[1])} class={o.popisD ? 'ok-usecka-2' : 'op-zvyrazneni'} />);
    s.pop(<Popisek key="pr2" x={cx + rx / 2} y={yPopPod} t={o.popisR} />);
  }
  if (o.popisS) s.pop(<Popisek key="ps" x={(V[0] + Pr[0]) / 2 + 9} y={(V[1] + Pr[1]) / 2 + (dolu ? 12 : 0)} t={o.popisS} anchor="start" />);
  let h = Math.max(yPod + ry, yVrch) + (dolu ? 12 : o.popisR || o.popisD ? 28 : 12);
  if (o.obsah) {
    s.pop(<Popisek key="po" x={cx} y={h + 8} t={o.obsah} />);
    h += 18;
  }
  const popis = `${dolu ? 'Kužel špičkou dolů (kornout)' : 'Rotační kužel'}${[o.popisR, o.popisD, o.popisV, o.popisS].some(Boolean) ? `: ${[o.popisR, o.popisD, o.popisV, o.popisS].filter(Boolean).join(', ')}` : ''}${o.trojuhelnik ? ', vyznačený pravoúhlý trojúhelník z výšky, poloměru a strany' : ''}${o.voda ? ', uvnitř náplň' : ''}.`;
  return svgObrazku(s, h, popis);
}

/** Síť kužele: plášť je kruhová výseč s poloměrem s a obloukem dlouhým jako obvod podstavy, pod ní kruh. */
export function SitKuzele({ o, maxW = 300, maxH = 260 }: { o: ObrazekSiteKuzele; maxW?: number; maxH?: number }) {
  const al = (2 * Math.PI * o.r) / o.s;
  const t1 = Math.PI / 2 + al / 2;
  const t2 = Math.PI / 2 - al / 2;
  // meze výseče (jednotky s = 1 od vrcholu)
  const body0: Bod[] = [[0, 0]];
  for (let i = 0; i <= 40; i++) {
    const t = t2 + ((t1 - t2) * i) / 40;
    body0.push([Math.cos(t), Math.sin(t)]);
  }
  const mnx = Math.min(...body0.map((p) => p[0]));
  const mxx = Math.max(...body0.map((p) => p[0]));
  const mny = Math.min(...body0.map((p) => p[1]));
  const rr = o.r / o.s;
  const vys = 1 - mny + (o.bezPodstavy ? 0 : 2 * rr);
  const k = Math.min((maxW * 0.8) / (mxx - mnx), maxH / vys);
  const S = k;
  const cy = 8 - mny * k;
  const P = (t: number): Bod => [S * Math.cos(t), cy + S * Math.sin(t)];
  const s = sberPopisku();
  s.rozsah(mnx * k - 8, mxx * k + 8);
  const [p1, p2] = [P(t1), P(t2)];
  s.pridej(<path key="v" d={`M 0 ${f(cy)} L ${f(p1[0])} ${f(p1[1])} A ${f(S)} ${f(S)} 0 ${al > Math.PI ? 1 : 0} 0 ${f(p2[0])} ${f(p2[1])} Z`} class="ot-predni ot-hrana-l" />);
  const R = rr * k;
  const yk = cy + S + R;
  if (!o.bezPodstavy) s.pridej(<circle key="k" cx="0" cy={f(yk)} r={f(R)} class="ot-horni ot-hrana-l" />);
  if (o.popisS) {
    s.pridej(<line key="s" x1="0" y1={f(cy)} x2={f(p1[0])} y2={f(p1[1])} class="op-zvyrazneni" />);
    s.pop(<Popisek key="ps" x={p1[0] / 2 - 8} y={(cy + p1[1]) / 2} t={o.popisS} anchor="end" />);
  }
  const pm = P(Math.PI / 2 - Math.min(al / 2, Math.PI / 2) * 0.6);
  s.pop(<Popisek key="po" x={pm[0] + 8} y={pm[1] + 14} t="oblouk = 2πr" anchor="start" />);
  if (!o.bezPodstavy && o.popisR) {
    s.pridej(<circle key="st" cx="0" cy={f(yk)} r="2.4" class="ok-stred" />);
    s.pridej(<line key="r" x1="0" y1={f(yk)} x2={f(R)} y2={f(yk)} class="op-zvyrazneni" />);
    s.pop(<Popisek key="pr" x={R + 6} y={yk + 5} t={o.popisR} anchor="start" />);
  }
  const h = (o.bezPodstavy ? cy + S : yk + R) + 22;
  return svgObrazku(s, h, `Síť kužele: plášť je kruhová výseč s poloměrem rovným straně kužele, její oblouk je dlouhý jako obvod podstavy${o.bezPodstavy ? '' : '; podstava je kruh'}.`);
}

/** Koule (nebo polokoule): obrys, rovník jako elipsa se zadní polovinou čárkovaně, poloměr ze středu. */
export function Koule({ o, maxW = 220, maxH = 190 }: { o: ObrazekKoule; maxW?: number; maxH?: number }) {
  const R = Math.min(maxW * 0.36, (o.polokoule ? maxH * 0.8 : maxH / 2) - 6);
  const ry = R * 0.3;
  const cy = 10 + R;
  const s = sberPopisku();
  s.rozsah(-R - 8, R + 8);
  if (o.polokoule) {
    s.pridej(<path key="k" d={`M ${f(-R)} ${f(cy)} A ${f(R)} ${f(R)} 0 0 1 ${f(R)} ${f(cy)} A ${f(R)} ${f(ry)} 0 0 1 ${f(-R)} ${f(cy)} Z`} class="ot-predni" />);
    s.pridej(<path key="o" d={`M ${f(-R)} ${f(cy)} A ${f(R)} ${f(R)} 0 0 1 ${f(R)} ${f(cy)}`} fill="none" class="ot-hrana-l" />);
  } else {
    s.pridej(<circle key="k" cx="0" cy={f(cy)} r={f(R)} class="ot-predni ot-hrana-l" />);
  }
  s.pridej(<path key="rz" d={`M ${f(-R)} ${f(cy)} A ${f(R)} ${f(ry)} 0 0 1 ${f(R)} ${f(cy)}`} fill="none" class="ot-skryta" />);
  s.pridej(<path key="rp" d={`M ${f(-R)} ${f(cy)} A ${f(R)} ${f(ry)} 0 0 0 ${f(R)} ${f(cy)}`} fill="none" class="ot-hrana-l" />);
  s.pridej(<circle key="st" cx="0" cy={f(cy)} r="2.6" class="ok-stred" />);
  if (o.popisD) {
    s.pridej(<line key="d" x1={f(-R)} y1={f(cy)} x2={f(R)} y2={f(cy)} class="op-zvyrazneni" />);
    s.pop(<Popisek key="pd" x={0} y={o.polokoule ? cy - ry - 6 : cy + ry + 18} t={o.popisD} />);
  }
  if (o.popisR) {
    s.pridej(<line key="r" x1="0" y1={f(cy)} x2={f(R)} y2={f(cy)} class={o.popisD ? 'ok-usecka-2' : 'op-zvyrazneni'} />);
    s.pop(<Popisek key="pr" x={R / 2} y={o.polokoule ? cy - ry - (o.popisD ? 24 : 6) : cy + ry + (o.popisD ? 36 : 18)} t={o.popisR} />);
  }
  let h = (o.polokoule ? cy + ry : cy + R) + 12;
  if (o.obsah) {
    s.pop(<Popisek key="po" x={0} y={h + 10} t={o.obsah} />);
    h += 20;
  }
  return svgObrazku(s, h, `${o.polokoule ? 'Polokoule' : 'Koule'} se středem${o.popisR ? `, ${o.popisR}` : ''}${o.popisD ? `, ${o.popisD}` : ''}.`);
}

/** Obrázek k zadání nebo k postupu: kvádr, síť kvádru, síť krychle, hranol, válec, jehlan, kužel, koule nebo jejich sítě. */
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
      {o.jehlan && <Jehlan o={o.jehlan} />}
      {o.sitJehlanu && <SitJehlanu o={o.sitJehlanu} />}
      {o.kuzel && <Kuzel o={o.kuzel} />}
      {o.sitKuzele && <SitKuzele o={o.sitKuzele} />}
      {o.koule && <Koule o={o.koule} />}
      {o.mesh && <TelesoSvg o={o.mesh} />}
      {o.stavba && <ObrStavby o={o.stavba} />}
      {o.sitTelesa && <SitTelesaSvg z={o.sitTelesa.z} />}
      {o.nacrt && <NacrtSvg z={o.nacrt.z} krok={o.nacrt.krok} />}
      {o.pohledy && <PohledySvg o={o.pohledy} />}
    </figure>
  );
}
