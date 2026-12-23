// Tělesa v prostoru (téma 2.36): vrcholy a stěny, pohled z libovolné strany s viditelností hran,
// volné rovnoběžné promítání, řez rovinou a skládání sítě. Válec a kužel jsou hranol a jehlan
// s mnoha stěnami, jejich pomocné hrany se nekreslí. Souřadnice: x doprava, y dozadu, z nahoru.
//
// Pravidla promítání a tvary řezů viz hlavička promitani.ts, kde jsou uvedené zdroje.

import type { Bod } from './obsahy.ts';

export type V3 = [number, number, number];

export type TelesoZ =
  | { druh: 'kvadr'; a: number; b: number; c: number }
  /** pravidelný n-boký hranol nebo jehlan s podstavnou hranou a */
  | { druh: 'hranol'; n: number; a: number; v: number }
  | { druh: 'jehlan'; n: number; a: number; v: number }
  | { druh: 'valec'; r: number; v: number }
  | { druh: 'kuzel'; r: number; v: number }
  | { druh: 'koule'; r: number };

export interface Teleso3 {
  z: TelesoZ;
  vrcholy: V3[];
  /** stěny: indexy vrcholů proti směru hodinových ručiček při pohledu zvenku */
  steny: number[][];
  /** část stěny: podstava, nebo plášť (u kvádru jsou podstavy dno a víko) */
  casti: ('podstava' | 'plast')[];
  /** válec a kužel: hrany mezi díly pláště se nekreslí, jen obrys */
  hladke: boolean;
}

const EPS = 1e-7;
export const plus3 = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const minus3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const krat3 = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
export const skal = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vekt = (u: V3, w: V3): V3 => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
export const delka3 = (a: V3) => Math.hypot(...a);
export const jedn = (a: V3): V3 => krat3(a, 1 / (delka3(a) || 1));
export const teziste = (p: V3[]): V3 => krat3(p.reduce(plus3, [0, 0, 0]), 1 / p.length);

/** Kolik dílů má plášť válce a kužele. */
export const DILKU = 48;

/** Podstava: pravidelný n-úhelník s vodorovnou stranou vpředu, střed [0; 0], proti směru hodin při pohledu shora. */
function podstava(n: number, R: number): V3[] {
  return Array.from({ length: n }, (_, i) => {
    const t = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
    return [R * Math.cos(t), R * Math.sin(t), 0];
  });
}
export const polomerOpsane = (n: number, a: number) => a / (2 * Math.sin(Math.PI / n));

export function teleso(z: TelesoZ): Teleso3 {
  if (z.druh === 'koule') return { z, vrcholy: [], steny: [], casti: [], hladke: true };
  const hladke = z.druh === 'valec' || z.druh === 'kuzel';
  let P: V3[];
  let v: number;
  if (z.druh === 'kvadr') {
    const [a, b] = [z.a / 2, z.b / 2];
    P = [[-a, -b, 0], [a, -b, 0], [a, b, 0], [-a, b, 0]];
    v = z.c;
  } else {
    P = podstava(hladke ? DILKU : (z as { n: number }).n, 'r' in z ? z.r : polomerOpsane(z.n, z.a));
    v = z.v;
  }
  const n = P.length;
  const dno = Array.from({ length: n }, (_, i) => n - 1 - i);
  if (z.druh === 'jehlan' || z.druh === 'kuzel') {
    return {
      z,
      vrcholy: [...P, [0, 0, v]],
      steny: [dno, ...P.map((_, i) => [i, (i + 1) % n, n])],
      casti: ['podstava', ...P.map(() => 'plast' as const)],
      hladke,
    };
  }
  return {
    z,
    vrcholy: [...P, ...P.map(([x, y]) => [x, y, v] as V3)],
    steny: [dno, ...P.map((_, i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i]), P.map((_, i) => n + i)],
    casti: ['podstava', ...P.map(() => 'plast' as const), 'podstava'],
    hladke,
  };
}

export const vyska = (z: TelesoZ) => (z.druh === 'kvadr' ? z.c : z.druh === 'koule' ? 2 * z.r : z.v);
/** Střed tělesa (koule stojí na podložce stejně jako ostatní tělesa). */
export const stredTelesa = (z: TelesoZ): V3 => [0, 0, vyska(z) / 2];
export const normala = (p: V3[]): V3 => jedn(vekt(minus3(p[1], p[0]), minus3(p[2], p[1])));

export interface Hrana {
  a: number;
  b: number;
  steny: [number, number];
  /** pomocná hrana mezi díly pláště válce a kužele */
  hladka: boolean;
}
export function hrany(T: Teleso3): Hrana[] {
  const m = new Map<string, Hrana>();
  T.steny.forEach((s, i) =>
    s.forEach((a, k) => {
      const b = s[(k + 1) % s.length];
      const kl = `${Math.min(a, b)}-${Math.max(a, b)}`;
      const h = m.get(kl);
      if (h) {
        h.steny[1] = i;
        h.hladka = T.hladke && T.casti[h.steny[0]] === 'plast' && T.casti[i] === 'plast';
      } else m.set(kl, { a, b, steny: [i, i], hladka: false });
    }),
  );
  return [...m.values()];
}

// ---------------------------------------------------------------------------
// Pohled

export interface Pohled {
  /** směr od tělesa k pozorovateli */
  k: V3;
  /** bod v prostoru na papír, y dolů jako v SVG */
  P: (p: V3) => Bod;
}

/** Kosý pohled z otočené kamery: az = otočení kolem svislé osy (0 zepředu, 90 zprava), el = výška (90 shora), ve stupních. */
export function kamera(az: number, el: number): Pohled {
  const [a, e] = [(az * Math.PI) / 180, (el * Math.PI) / 180];
  const [sa, ca, se, ce] = [Math.sin(a), Math.cos(a), Math.sin(e), Math.cos(e)];
  return { k: [sa * ce, -ca * ce, se], P: ([x, y, z]) => [x * ca + y * sa, -(-x * sa * se + y * ca * se + z * ce)] };
}

/** Zkrácení hloubky ve volném rovnoběžném promítání: polovina délky pod úhlem 45°. */
export const Q = Math.SQRT1_2 / 2;
export const VRP: Pohled = { k: jedn([Q, -1, Q]), P: ([x, y, z]) => [x + Q * y, -(z + Q * y)] };

export type JmenoPohledu = 'narys' | 'pudorys' | 'bokorys' | 'bokorysZleva';
export const POHLEDY: Record<JmenoPohledu, Pohled> = { narys: kamera(0, 0), pudorys: kamera(0, 90), bokorys: kamera(90, 0), bokorysZleva: kamera(-90, 0) };

/** Pohled, ve kterém těleso vypadá dobře: hranatá tělesa ve volném rovnoběžném promítání, kulatá mírně shora. */
export const vhodnyPohled = (z: TelesoZ): Pohled => (z.druh === 'kvadr' || z.druh === 'hranol' || z.druh === 'jehlan' ? VRP : kamera(20, 20));

export interface Kresba {
  steny: { body: V3[]; vidi: boolean; cast: 'podstava' | 'plast'; i: number }[];
  hrany: { a: V3; b: V3; vidi: boolean }[];
}
export function nakresli(T: Teleso3, p: Pohled): Kresba {
  const vidi = T.steny.map((s) => skal(normala(s.map((i) => T.vrcholy[i])), p.k) > 1e-6);
  return {
    steny: T.steny.map((s, i) => ({ body: s.map((j) => T.vrcholy[j]), vidi: vidi[i], cast: T.casti[i], i })),
    hrany: hrany(T)
      .filter((h) => !h.hladka || vidi[h.steny[0]] !== vidi[h.steny[1]])
      .map((h) => ({ a: T.vrcholy[h.a], b: T.vrcholy[h.b], vidi: vidi[h.steny[0]] || vidi[h.steny[1]] })),
  };
}
/** Počet neviditelných hran (u hranatých těles). */
export const neviditelnych = (z: TelesoZ, p: Pohled = VRP) => nakresli(teleso(z), p).hrany.filter((h) => !h.vidi).length;

// ---------------------------------------------------------------------------
// Řez rovinou n · p = d

export interface Rovina {
  n: V3;
  d: number;
}
export const rovinaBodem = (n: V3, p: V3): Rovina => {
  const m = jedn(n);
  return { n: m, d: skal(m, p) };
};
export const rovinaTri = (a: V3, b: V3, c: V3): Rovina => rovinaBodem(vekt(minus3(b, a), minus3(c, a)), a);

export interface Rez {
  /** vrcholy řezu v pořadí */
  body: V3[];
  /** stěna tělesa, na které leží strana řezu od bodu i k dalšímu (u koule -1) */
  steny: number[];
  nazev: string;
}

/** Osy v rovině řezu: první vodorovná, druhá míří nahoru. */
function osyRoviny(n: V3): [V3, V3] {
  const u: V3 = Math.abs(n[2]) > 1 - 1e-9 ? [1, 0, 0] : jedn([-n[1], n[0], 0]);
  let w = vekt(n, u);
  if (w[2] < 0 || (Math.abs(w[2]) < 1e-9 && w[1] < 0)) w = krat3(w, -1);
  return [u, w];
}
/** Řez ve skutečné velikosti, jak bys ho viděl/a při pohledu kolmo na rovinu řezu. */
export function skutecnyTvar(body: V3[], R: Rovina): Bod[] {
  const [u, w] = osyRoviny(R.n);
  return body.map((p) => [skal(p, u), skal(p, w)]);
}

/** Řez tělesa rovinou, nebo null, když rovina těleso mine nebo se ho jen dotkne. */
export function rez(T: Teleso3, R: Rovina): Rez | null {
  if (T.z.druh === 'koule') {
    const S = stredTelesa(T.z);
    const v = R.d - skal(R.n, S);
    if (Math.abs(v) > T.z.r - 1e-4) return null;
    const rr = Math.sqrt(T.z.r ** 2 - v ** 2);
    const O = plus3(S, krat3(R.n, v));
    const [u, w] = osyRoviny(R.n);
    const body = Array.from({ length: 72 }, (_, i) => {
      const t = (2 * Math.PI * i) / 72;
      return plus3(O, plus3(krat3(u, rr * Math.cos(t)), krat3(w, rr * Math.sin(t))));
    });
    return { body, steny: body.map(() => -1), nazev: 'kruh' };
  }
  const h = T.vrcholy.map((p) => {
    const x = skal(R.n, p) - R.d;
    return Math.abs(x) < EPS ? 0 : x;
  });
  if (h.every((x) => x >= 0) || h.every((x) => x <= 0)) return null;
  const body: { p: V3; s: Set<number> }[] = [];
  const pridej = (p: V3, st: number[]) => {
    const q = body.find((b) => delka3(minus3(b.p, p)) < 1e-6);
    if (q) st.forEach((x) => q.s.add(x));
    else body.push({ p, s: new Set(st) });
  };
  T.vrcholy.forEach((p, i) => {
    if (h[i] === 0) pridej(p, T.steny.flatMap((s, k) => (s.includes(i) ? [k] : [])));
  });
  for (const e of hrany(T)) {
    if (h[e.a] * h[e.b] < 0) {
      const t = h[e.a] / (h[e.a] - h[e.b]);
      pridej(plus3(T.vrcholy[e.a], krat3(minus3(T.vrcholy[e.b], T.vrcholy[e.a]), t)), e.steny);
    }
  }
  if (body.length < 3) return null;
  const C = teziste(body.map((b) => b.p));
  const [u, w] = osyRoviny(R.n);
  const uhel = (p: V3) => Math.atan2(skal(minus3(p, C), w), skal(minus3(p, C), u));
  body.sort((a, b) => uhel(a.p) - uhel(b.p));
  const steny = body.map((b, i) => [...b.s].find((x) => body[(i + 1) % body.length].s.has(x)) ?? -1);
  const pp = body.map((b) => b.p);
  return { body: pp, steny, nazev: nazevRezu(T, R, skutecnyTvar(pp, R)) };
}

const TOL = 1e-4;

function nazevRezu(T: Teleso3, R: Rovina, tvar: Bod[]): string {
  const z = T.z;
  if (z.druh !== 'valec' && z.druh !== 'kuzel') return nazevTvaru(tvar);
  const nz = Math.abs(R.n[2]);
  const nv = Math.hypot(R.n[0], R.n[1]);
  if (nv < TOL) return 'kruh';
  const h = (zz: number) => {
    // vzdálenost průsečnice s vodorovnou rovinou ve výšce zz od osy tělesa
    return Math.abs(R.d - R.n[2] * zz) / nv;
  };
  if (z.druh === 'valec') {
    if (nz < TOL) return Math.abs(2 * Math.sqrt(Math.max(z.r ** 2 - R.d ** 2, 0)) - z.v) < TOL ? 'čtverec' : 'obdélník';
    return h(0) > z.r - TOL && h(z.v) > z.r - TOL ? 'elipsa' : 'část elipsy';
  }
  if (Math.abs(R.d - R.n[2] * z.v) < TOL) return 'rovnoramenný trojúhelník';
  // sklon roviny proti sklonu strany kužele: tg = nv/nz a v/r
  const [sr, sk] = [nv * z.r, nz * z.v];
  if (Math.abs(sr - sk) < TOL * 10) return 'parabola';
  if (sr > sk) return 'hyperbola';
  return h(0) > z.r - TOL ? 'elipsa' : 'část elipsy';
}

/** Jméno mnohoúhelníku podle délek stran, úhlů a rovnoběžnosti. */
export function nazevTvaru(b: Bod[]): string {
  const n = b.length;
  const s = b.map((p, i) => [b[(i + 1) % n][0] - p[0], b[(i + 1) % n][1] - p[1]] as Bod);
  const d = s.map(([x, y]) => Math.hypot(x, y));
  const M = Math.max(...d);
  const eq = (x: number, y: number) => Math.abs(x - y) < TOL * M;
  const rovnob = (i: number, j: number) => Math.abs(s[i][0] * s[j][1] - s[i][1] * s[j][0]) < TOL * d[i] * d[j];
  const pravy = (i: number, j: number) => Math.abs(s[i][0] * s[j][0] + s[i][1] * s[j][1]) < TOL * d[i] * d[j];
  const stejne = d.every((x) => eq(x, d[0]));
  if (n === 3) return stejne ? 'rovnostranný trojúhelník' : eq(d[0], d[1]) || eq(d[1], d[2]) || eq(d[0], d[2]) ? 'rovnoramenný trojúhelník' : 'trojúhelník';
  if (n === 4) {
    const [p, q] = [rovnob(0, 2), rovnob(1, 3)];
    if (p && q) return pravy(0, 1) ? (stejne ? 'čtverec' : 'obdélník') : stejne ? 'kosočtverec' : 'rovnoběžník';
    if (p || q) return eq(d[p ? 1 : 0], d[p ? 3 : 2]) ? 'rovnoramenný lichoběžník' : 'lichoběžník';
    return 'čtyřúhelník';
  }
  const C: Bod = [b.reduce((x, p) => x + p[0], 0) / n, b.reduce((x, p) => x + p[1], 0) / n];
  const prav = stejne && b.every((p) => eq(Math.hypot(p[0] - C[0], p[1] - C[1]), Math.hypot(b[0][0] - C[0], b[0][1] - C[1])));
  const jm: Record<number, string> = { 5: 'pětiúhelník', 6: 'šestiúhelník', 7: 'sedmiúhelník', 8: 'osmiúhelník' };
  return `${prav ? 'pravidelný ' : ''}${jm[n] ?? 'mnohoúhelník'}`;
}

// ---------------------------------------------------------------------------
// Síť: stěny spojené společnými hranami do stromu

/** Rodič každé stěny, kořen má -1. */
export type Strom = number[];

/** Obvyklá síť: hranol a válec jako pás pláště s podstavami, jehlan jako hvězda, kužel jako výseč s kruhem. */
export function stromSite(T: Teleso3): Strom {
  const n = T.casti.filter((c) => c === 'plast').length;
  const hvezda = T.z.druh === 'jehlan';
  if (hvezda) return T.steny.map((_, i) => (i === 0 ? -1 : 0));
  // plášť jsou stěny 1 … n; stěna 1 je vpředu, zadní má pořadí n/2 + 1
  const koren = n % 2 ? 1 : n / 2 + 1;
  const od = T.steny.map(() => koren);
  od[koren] = -1;
  const L = Math.floor((n - 1) / 2);
  const st = (k: number) => ((((k - 1) % n) + n) % n) + 1;
  for (let k = 1; k <= L; k++) od[st(koren + k)] = st(koren + k - 1);
  for (let k = 1; k <= n - 1 - L; k++) od[st(koren - k)] = st(koren - k + 1);
  return od;
}

type Trans = (p: V3) => V3;
/** Otočení kolem osy procházející bodem o (jednotkový směr u) o úhel t. */
function otoc(o: V3, u: V3, t: number): Trans {
  const [c, s] = [Math.cos(t), Math.sin(t)];
  return (p) => {
    const q = minus3(p, o);
    return plus3(o, plus3(plus3(krat3(q, c), krat3(vekt(u, q), s)), krat3(u, skal(u, q) * (1 - c))));
  };
}

/** Stěny při rozkládání sítě: t = 0 složené těleso, t = 1 celá síť v rovině podložky. */
export function rozloz(T: Teleso3, strom: Strom, t: number): V3[][] {
  const P = T.steny.map((s) => s.map((i) => T.vrcholy[i]));
  const N = P.map(normala);
  const tr: (Trans | null)[] = T.steny.map(() => null);
  const koren = strom.indexOf(-1);
  // kořen se položí na podložku: jeho vnější normála bude mířit dolů
  const osa = vekt(N[koren], [0, 0, -1]);
  const uhelK = Math.acos(Math.max(-1, Math.min(1, -N[koren][2])));
  tr[koren] = delka3(osa) < 1e-9 ? (p) => p : otoc(teziste(P[koren]), jedn(osa), uhelK * t);
  const najdi = (i: number): Trans => {
    if (tr[i]) return tr[i]!;
    const o = strom[i];
    const R = najdi(o);
    const spol = T.steny[i].filter((x) => T.steny[o].includes(x));
    const [A, B] = spol.map((x) => T.vrcholy[x]);
    const u = jedn(minus3(B, A));
    // o kolik se musí stěna otočit, aby měla stejnou normálu jako rodič
    const uhel = Math.atan2(skal(vekt(N[i], N[o]), u), skal(N[i], N[o]));
    const H = otoc(A, u, uhel * t);
    return (tr[i] = (p) => R(H(p)));
  };
  return P.map((s, i) => s.map(najdi(i)));
}

/** Rozložená síť v rovině. */
export function plochaSit(z: TelesoZ, strom?: Strom): { steny: Bod[][]; casti: ('podstava' | 'plast')[]; strom: Strom } {
  const T = teleso(z);
  const st = strom ?? stromSite(T);
  return { steny: rozloz(T, st, 1).map((s) => s.map(([x, y]) => [x, y] as Bod)), casti: T.casti, strom: st };
}
