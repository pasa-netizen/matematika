// Tělesa (téma 2.36): sítě, nárys, půdorys a bokorys, volné rovnoběžné promítání a řezy.
//
// Každé těleso je opravdový mnohostěn v souřadnicích (x doprava, y dozadu, z nahoru); válec a kužel
// jsou hranol a jehlan s mnoha stěnami. Pohledy, sítě, viditelnost hran i řezy se počítají z něj,
// takže obrázek, postup a správná odpověď se nemůžou rozejít.
//
// Ověřeno z více zdrojů:
//   - RVP ZV 2025, MAT-MAT-003-ZV9-008 „Skládá a rozkládá tělesa“ (přiřadí těleso a síť, určí nárys,
//     bokorys a půdorys, načrtne tělesa ve volném rovnoběžném promítání, určí síť a řez);
//   - bokorys: H-mat, Matematika, příručka učitele A a B („přímo zepředu (nárys), přímo shora (půdorys)
//     a přímo z boku (bokorys), například zprava“) a MUNI, PdF, Tělesa („pohled zepředu, shora, zprava“).
//     V technickém kreslení se bere pohled zleva, proto zadání vždy píše „zprava“;
//   - volné rovnoběžné promítání: Atlas geometrie (Academia) a MUNI, PdF: průčelné stěny ve skutečné
//     velikosti, hrany k nim kolmé pod úhlem 45° a zkrácené na polovinu, nadhled zprava; neviditelné
//     hrany čárkovaně: ČVUT FSv, Pohledy;
//   - řezy: M. Vestenická, MFF UK, Konstrukce řezů těles (body v jedné stěně spojíme; dvě rovnoběžné
//     stěny protne rovina v rovnoběžkách); válec a kužel: cs.wikipedia.org (kolmo k ose kruh, šikmo
//     elipsa, rovnoběžně s osou válce obdélník).

import type { Krok } from './zlomky.ts';
import type { ReseniZobrazeni } from './priklad.ts';
import { slozSit, type ObrazekT, type Stena } from './telesa.ts';
import { r, texR } from './mocniny-deseti.ts';

export type Bod = [number, number];
export type P3 = [number, number, number];
export class ChybaP extends Error {}

const EPS = 1e-7;
const minus = (a: P3, b: P3): P3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const plus = (a: P3, b: P3): P3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const plus3 = plus;
const krat = (a: P3, k: number): P3 => [a[0] * k, a[1] * k, a[2] * k];
export const skal = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vekt = (a: P3, b: P3): P3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const jedn = (a: P3): P3 => krat(a, 1 / (Math.hypot(...a) || 1));
const teziste = (b: P3[]): P3 => krat(b.reduce(plus, [0, 0, 0] as P3), 1 / b.length);

// ---------------------------------------------------------------------------
// Tělesa

export type TelesoZ =
  | { druh: 'krychle'; a: number }
  /** délka (vodorovně), šířka (dozadu), výška */
  | { druh: 'kvadr'; a: number; b: number; c: number }
  /** pravidelný n-boký hranol; r je poloměr kružnice opsané podstavě, osa: stojí (z), nebo leží podstavou dopředu (y) */
  | { druh: 'hranol'; n: number; r: number; v: number; osa?: 'z' | 'y' }
  | { druh: 'jehlan'; n: number; r: number; v: number }
  /** osa: stojí (z), leží podstavou dopředu (y), nebo leží podstavou doprava (x) */
  | { druh: 'valec'; r: number; v: number; osa?: 'z' | 'y' | 'x' }
  | { druh: 'kuzel'; r: number; v: number }
  | { druh: 'koule'; r: number };

export interface Mesh {
  V: P3[];
  /** stěny jako seznamy vrcholů; u hranolu [dolní podstava, horní podstava, boční…], u jehlanu [podstava, boční…] */
  S: number[][];
  /** vnější jednotkové normály stěn */
  n: P3[];
  /** oblé stěny (plášť válce a kužele): hrana mezi nimi se nekreslí */
  hladka: boolean[];
}

const OBLE = 72;
const BOKY: Record<number, string> = { 3: 'troj', 4: 'čtyř', 5: 'pěti', 6: 'šesti', 8: 'osmi' };
export const boky = (n: number) => (BOKY[n] ? `${BOKY[n]}boký` : `${n}boký`);
export const UHELNIK: Record<number, string> = { 3: 'trojúhelník', 4: 'čtyřúhelník', 5: 'pětiúhelník', 6: 'šestiúhelník', 8: 'osmiúhelník' };
export const uhelnik = (n: number) => UHELNIK[n] ?? `${n}úhelník`;

export function nazevTelesa(z: TelesoZ): string {
  if (z.druh === 'hranol' || z.druh === 'jehlan') return `${boky(z.n)} ${z.druh}`;
  return { krychle: 'krychle', kvadr: 'kvádr', valec: 'válec', kuzel: 'kužel', koule: 'koule' }[z.druh];
}

/** Pravidelný n-úhelník se stranou vpředu (dole), vrcholy proti směru hodin. */
const pravidelny = (n: number, rr: number): Bod[] =>
  Array.from({ length: n }, (_, i) => {
    const u = -Math.PI / 2 - Math.PI / n + (2 * Math.PI * i) / n;
    return [rr * Math.cos(u), rr * Math.sin(u)];
  });
/** Mnohoúhelník místo kruhu; má vrcholy přesně v krajních bodech vlevo, vpravo, vpředu a vzadu. */
const kruh = (rr: number, n = OBLE): Bod[] => Array.from({ length: n }, (_, i) => [rr * Math.cos((2 * Math.PI * i) / n), rr * Math.sin((2 * Math.PI * i) / n)]);

function hotovyMesh(V: P3[], S: number[][], hladka: boolean[]): Mesh {
  const T = teziste(V);
  const n = S.map((s) => {
    const m = jedn(vekt(minus(V[s[1]], V[s[0]]), minus(V[s[2]], V[s[0]])));
    return skal(m, minus(V[s[0]], T)) < 0 ? krat(m, -1) : m;
  });
  return { V, S, n, hladka };
}
function hranolMesh(b: Bod[], v: number, oble: boolean): Mesh {
  const n = b.length;
  const V: P3[] = [...b.map(([x, y]) => [x, y, 0] as P3), ...b.map(([x, y]) => [x, y, v] as P3)];
  const S = [b.map((_, i) => i), b.map((_, i) => n + i), ...b.map((_, i) => [i, (i + 1) % n, n + ((i + 1) % n), n + i])];
  return hotovyMesh(V, S, S.map((_, i) => oble && i > 1));
}
function jehlanMesh(b: Bod[], v: number, oble: boolean): Mesh {
  const n = b.length;
  const V: P3[] = [...b.map(([x, y]) => [x, y, 0] as P3), [0, 0, v]];
  const S = [b.map((_, i) => i), ...b.map((_, i) => [i, (i + 1) % n, n])];
  return hotovyMesh(V, S, S.map((_, i) => oble && i > 0));
}

/** Mnohostěn tělesa; koule ho nemá (vyřeší se zvlášť). */
export function mesh(z: TelesoZ, dilku = OBLE): Mesh {
  switch (z.druh) {
    case 'krychle':
      return hranolMesh([[0, 0], [z.a, 0], [z.a, z.a], [0, z.a]], z.a, false);
    case 'kvadr':
      return hranolMesh([[0, 0], [z.a, 0], [z.a, z.b], [0, z.b]], z.c, false);
    case 'hranol':
    case 'valec': {
      const M = hranolMesh(z.druh === 'valec' ? kruh(z.r, dilku) : pravidelny(z.n, z.r), z.v, z.druh === 'valec');
      if (!z.osa || z.osa === 'z') return M;
      // položení: podstava (x, y) přejde do roviny x–z, výška do hloubky; u osy x doprava
      return hotovyMesh(M.V.map(([x, y, h]) => (z.osa === 'y' ? [x, h, y] : [h, x, y])), M.S, M.hladka);
    }
    case 'jehlan':
      return jehlanMesh(pravidelny(z.n, z.r), z.v, false);
    case 'kuzel':
      return jehlanMesh(kruh(z.r, dilku), z.v, true);
    default:
      throw new ChybaP('Koule nemá stěny ani síť.');
  }
}

interface Hrana {
  a: number;
  b: number;
  f: [number, number];
}
export function hrany(M: Mesh): Hrana[] {
  const m = new Map<string, Hrana>();
  M.S.forEach((s, i) =>
    s.forEach((a, k) => {
      const b = s[(k + 1) % s.length];
      const kl = a < b ? `${a},${b}` : `${b},${a}`;
      const h = m.get(kl);
      if (h) h.f[1] = i;
      else m.set(kl, { a, b, f: [i, i] });
    }),
  );
  return [...m.values()];
}

/** Počet stěn, hran a vrcholů hranolu nebo jehlanu (spočítané na tělese). */
export function pocty(z: TelesoZ): { sten: number; hran: number; vrcholu: number } {
  const M = mesh(z);
  if (M.hladka.some(Boolean)) throw new ChybaP('Válec a kužel mají oblý plášť, hrany a vrcholy se u nich takhle nepočítají.');
  return { sten: M.S.length, hran: hrany(M).length, vrcholu: M.V.length };
}

// ---------------------------------------------------------------------------
// Kresby v rovině

/** Čáry a plochy v rovině; y míří nahoru. */
export interface Kresba {
  plochy: Bod[][];
  cary: { b: Bod[]; skryta?: boolean }[];
  body?: Bod[];
}

/** Spojí navazující úsečky do lomených čar (jinak by se čárkování po krátkých úsecích ztratilo). */
export function spoj(u: [number, number][]): number[][] {
  const sous = new Map<number, number[]>();
  u.forEach(([a, b], i) => {
    for (const x of [a, b]) sous.set(x, [...(sous.get(x) ?? []), i]);
  });
  const pouzite = new Set<number>();
  const jdi = (x: number) => {
    const c = [x];
    for (;;) {
      const i = sous.get(x)!.find((k) => !pouzite.has(k));
      if (i === undefined) return c;
      pouzite.add(i);
      x = u[i][0] === x ? u[i][1] : u[i][0];
      c.push(x);
      if (sous.get(x)!.length !== 2) return c;
    }
  };
  const out: number[][] = [];
  for (const [x, k] of sous) if (k.length !== 2) while (k.some((i) => !pouzite.has(i))) out.push(jdi(x));
  u.forEach(([a], i) => {
    if (!pouzite.has(i)) out.push(jdi(a));
  });
  return out;
}

/** Kresba tělesa v rovnoběžném promítání: pr promítá bod, d je směr pohledu (od oka k tělesu). */
export function kresli(M: Mesh, pr: (p: P3) => Bod, d: P3): Kresba & { viditelna: boolean[] } {
  const vid = M.n.map((n) => skal(n, d) < -1e-6);
  const P = M.V.map(pr);
  const vidc: [number, number][] = [];
  const skr: [number, number][] = [];
  for (const { a, b, f } of hrany(M)) {
    const [v1, v2] = [vid[f[0]], vid[f[1]]];
    if (M.hladka[f[0]] && M.hladka[f[1]] && v1 === v2) continue;
    if (Math.hypot(P[a][0] - P[b][0], P[a][1] - P[b][1]) < EPS) continue;
    (v1 || v2 ? vidc : skr).push([a, b]);
  }
  // neviditelná hrana schovaná přesně za viditelnou se nekreslí
  const naUsecce = (p: Bod, [i, j]: [number, number]) => {
    const [a, b] = [P[i], P[j]];
    const [ux, uy] = [b[0] - a[0], b[1] - a[1]];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ux + (p[1] - a[1]) * uy) / (ux * ux + uy * uy)));
    return Math.hypot(p[0] - a[0] - t * ux, p[1] - a[1] - t * uy) < 1e-5;
  };
  const skryte = skr.filter(([i, j]) => ![0, 0.23, 0.5, 0.77, 1].every((t) => vidc.some((u) => naUsecce([P[i][0] + t * (P[j][0] - P[i][0]), P[i][1] + t * (P[j][1] - P[i][1])], u))));
  return {
    plochy: M.S.flatMap((s, i) => (vid[i] ? [s.map((k) => P[k])] : [])),
    cary: [...spoj(skryte).map((c) => ({ b: c.map((k) => P[k]), skryta: true })), ...spoj(vidc).map((c) => ({ b: c.map((k) => P[k]) }))],
    viditelna: vid,
  };
}

/** Zkrácení hloubky ve volném rovnoběžném promítání: polovina délky pod úhlem 45°. */
export const Q = Math.SQRT1_2 / 2;
/** Promítání do obrázku: hranatá tělesa volně rovnoběžně, stojící oblá s podstavou jako vodorovnou elipsou. */
export function sikmo(z: TelesoZ): { pr: (p: P3) => Bod; d: P3 } {
  const [qx, qy] = (z.druh === 'valec' && (z.osa ?? 'z') === 'z') || z.druh === 'kuzel' ? [0, 0.32] : [Q, Q];
  return { pr: ([x, y, h]) => [x + qx * y, h + qy * y], d: [-qx, 1, -qy] };
}

// ---------------------------------------------------------------------------
// Nárys, půdorys, bokorys

export type Pohled = 'nárys' | 'půdorys' | 'bokorys';
export const POHLEDY: Pohled[] = ['nárys', 'půdorys', 'bokorys'];
export const ODKUD: Record<Pohled, string> = { nárys: 'zepředu', půdorys: 'shora', bokorys: 'zprava' };
/** Bokorys zprava: vlevo je předek tělesa, vpravo jeho zadní část. Půdorys: dole je předek. */
const SMER: Record<Pohled, { pr: (p: P3) => Bod; d: P3 }> = {
  nárys: { pr: ([x, , h]) => [x, h], d: [0, 1, 0] },
  půdorys: { pr: ([x, y]) => [x, y], d: [0, 0, -1] },
  bokorys: { pr: ([, y, h]) => [y, h], d: [-1, 0, 0] },
};

export function kresbaPohledu(z: TelesoZ, p: Pohled): Kresba {
  if (z.druh === 'koule') {
    const k = kruh(z.r);
    return { plochy: [k], cary: [{ b: [...k, k[0]] }] };
  }
  const { plochy, cary } = kresli(mesh(z), SMER[p].pr, SMER[p].d);
  return z.druh === 'kuzel' && p === 'půdorys' ? { plochy, cary, body: [[0, 0]] } : { plochy, cary };
}

/** Konvexní obal bez bodů ležících uvnitř stran. */
export function obal(b: Bod[]): Bod[] {
  const s = [...b].sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  const pul = (x: Bod[]) => {
    const o: Bod[] = [];
    for (const p of x) {
      while (o.length > 1) {
        const [a, c] = [o[o.length - 2], o[o.length - 1]];
        if ((c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0]) > 1e-7) break;
        o.pop();
      }
      o.push(p);
    }
    return o.slice(0, -1);
  };
  return [...pul(s), ...pul([...s].reverse())];
}

/** Druh konvexního mnohoúhelníku (vrcholy popořadě); presne je nejpřesnější název. */
export function tvar(b: Bod[]): { druh: string; presne: string } {
  const n = b.length;
  const s = b.map((p, i) => [b[(i + 1) % n][0] - p[0], b[(i + 1) % n][1] - p[1]] as Bod);
  const l = s.map(([x, y]) => Math.hypot(x, y));
  const m = Math.max(...l);
  const st = (x: number, y: number) => Math.abs(x - y) < 1e-6 * m;
  const rovn = (i: number, j: number) => Math.abs(s[i][0] * s[j][1] - s[i][1] * s[j][0]) < 1e-6 * m * m;
  const kolme = (i: number, j: number) => Math.abs(s[i][0] * s[j][0] + s[i][1] * s[j][1]) < 1e-6 * m * m;
  if (n === 3) {
    const stejne = [st(l[0], l[1]), st(l[1], l[2]), st(l[0], l[2])].filter(Boolean).length;
    return { druh: 'trojúhelník', presne: stejne === 3 ? 'rovnostranný trojúhelník' : stejne ? 'rovnoramenný trojúhelník' : 'trojúhelník' };
  }
  if (n === 4) {
    const [p, q] = [rovn(0, 2), rovn(1, 3)];
    const x = p && q ? (kolme(0, 1) ? (st(l[0], l[1]) ? 'čtverec' : 'obdélník') : st(l[0], l[1]) ? 'kosočtverec' : 'rovnoběžník') : p || q ? 'lichoběžník' : 'čtyřúhelník';
    return { druh: x, presne: x };
  }
  if (n > 12) return { druh: 'kruh', presne: 'kruh' };
  const uhl = s.map((u, i) => u[0] * s[(i + 1) % n][0] + u[1] * s[(i + 1) % n][1]);
  const prav = l.every((x) => st(x, l[0])) && uhl.every((x) => Math.abs(x - uhl[0]) < 1e-6 * m * m);
  return { druh: uhelnik(n), presne: prav ? `pravidelný ${uhelnik(n)}` : uhelnik(n) };
}

/** Jaký tvar má obrys tělesa v daném pohledu. */
export function tvarPohledu(z: TelesoZ, p: Pohled): string {
  if (z.druh === 'koule') return 'kruh';
  return tvar(obal(mesh(z).V.map(SMER[p].pr))).druh;
}

// ---------------------------------------------------------------------------
// Stavby z krychliček

/** Plán stavby: řádky odzadu dopředu (poslední řádek je vpředu), číslo = kolik krychliček stojí na políčku. */
export type Plan = number[][];

export function overPlan(p: Plan) {
  const s = p[0]?.length ?? 0;
  if (!s || p.some((x) => x.length !== s)) throw new ChybaP('Všechny řádky plánu musí mít stejný počet čísel.');
  if (s > 5 || p.length > 5) throw new ChybaP('Plán může mít nejvýš 5 řádků a 5 sloupců.');
  if (p.flat().some((x) => !Number.isInteger(x) || x < 0 || x > 5)) throw new ChybaP('Na každém políčku může stát 0 až 5 krychliček.');
  if (!p.flat().some(Boolean)) throw new ChybaP('Stavba musí mít aspoň jednu krychličku.');
}
export const pocetKrychli = (p: Plan) => p.flat().reduce((a, b) => a + b, 0);
/** Výšky sloupců v nárysu zleva doprava. */
export const vyskyNarysu = (p: Plan) => p[0].map((_, x) => Math.max(...p.map((radek) => radek[x])));
/** Výšky sloupců v bokorysu zprava: vlevo je přední řada. */
export const vyskyBokorysu = (p: Plan) => [...p].reverse().map((radek) => Math.max(...radek));
/** Nejvíc krychliček, které může mít stavba s daným nárysem a bokorysem. */
export const nejvicKrychli = (n: number[], b: number[]) => b.reduce((s, y) => s + n.reduce((t, x) => t + Math.min(x, y), 0), 0);
export const nejvetsiPlan = (n: number[], b: number[]): Plan => [...b].reverse().map((y) => n.map((x) => Math.min(x, y)));

const ctverec = (x: number, y: number): Bod[] => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]];
export function zBunek(b: Bod[]): Kresba {
  const c = b.map(([x, y]) => ctverec(x, y));
  return { plochy: c, cary: c.map((q) => ({ b: [...q, q[0]] })) };
}
export const zVysek = (h: number[]): Kresba => zBunek(h.flatMap((v, x) => Array.from({ length: v }, (_, y) => [x, y] as Bod)));
export function kresbaStavby(p: Plan, co: Pohled): Kresba {
  if (co === 'nárys') return zVysek(vyskyNarysu(p));
  if (co === 'bokorys') return zVysek(vyskyBokorysu(p));
  return zBunek(p.flatMap((radek, i) => radek.flatMap((v, x) => (v ? [[x, p.length - 1 - i] as Bod] : []))));
}

// ---------------------------------------------------------------------------
// Sítě

/** Stěna rozložená do roviny; rodic je stěna, ke které je připojená podél hrany a–b, uhel je ohnutí při složení. */
export interface PlochaSite {
  body: P3[];
  rodic: number;
  a?: P3;
  b?: P3;
  uhel: number;
  obla?: boolean;
  /** podstava, nebo boční stěna */
  podstava?: boolean;
  /** které strany jsou mezi dvěma částmi oblého pláště (nekreslí se) */
  svy?: boolean[];
}

/** Otočení bodu p kolem přímky ab o úhel u (Rodriguesův vzorec). */
function otoc(p: P3, a: P3, b: P3, u: number): P3 {
  const k = jedn(minus(b, a));
  const v = minus(p, a);
  const [c, s] = [Math.cos(u), Math.sin(u)];
  return plus(a, plus(plus(krat(v, c), krat(vekt(k, v), s)), krat(k, skal(k, v) * (1 - c))));
}

/** Rozloží těleso do roviny podle stromu stěn: rodic[i] je stěna, na které stěna i drží (kořen má −1). */
function rozloz(M: Mesh, rodic: number[], podstavy: number[]): PlochaSite[] {
  const koren = rodic.indexOf(-1);
  // položí kořenovou stěnu do roviny z = 0, těleso je nad ní
  const n = M.n[koren];
  const s = M.S[koren];
  const e1 = jedn(minus(M.V[s[1]], M.V[s[0]]));
  const e2 = vekt(krat(n, -1), e1);
  const V = M.V.map((p) => {
    const q = minus(p, M.V[s[0]]);
    return [skal(q, e1), skal(q, e2), -skal(q, n)] as P3;
  });
  const nn = M.n.map((x) => [skal(x, e1), skal(x, e2), -skal(x, n)] as P3);
  const out: PlochaSite[] = new Array(M.S.length);
  const hotovo = (i: number): PlochaSite => {
    if (out[i]) return out[i];
    const body3 = M.S[i].map((k) => V[k]);
    const j = rodic[i];
    const spol = (k: number) => [i, k].sort().join();
    const spolecna = M.S[i].map((v, k) => {
      const w = M.S[i][(k + 1) % M.S[i].length];
      return M.S.findIndex((t, m) => m !== i && t.includes(v) && t.includes(w));
    });
    const spojene = new Set(rodic.flatMap((x, k) => (x >= 0 ? [[x, k].sort().join()] : [])));
    const svy = spolecna.map((m) => m >= 0 && M.hladka[i] && M.hladka[m] && spojene.has(spol(m)));
    const zaklad = { obla: M.hladka[i] || undefined, podstava: podstavy.includes(i) || undefined, svy: svy.some(Boolean) ? svy : undefined };
    if (j < 0) return (out[i] = { body: body3.map(([x, y]) => [x, y, 0]), rodic: -1, uhel: 0, ...zaklad });
    const R = hotovo(j);
    const k = spolecna.indexOf(j);
    const [va, vb] = [M.S[i][k], M.S[i][(k + 1) % M.S[i].length]];
    const [a, b] = [R.body[M.S[j].indexOf(va)], R.body[M.S[j].indexOf(vb)]];
    // rovinné souřadnice stěny vůči společné hraně, na opačnou stranu než rodič
    const u3 = jedn(minus(V[vb], V[va]));
    const u = jedn(minus(b, a));
    let w: P3 = [-u[1], u[0], 0];
    if (skal(minus(teziste(R.body), a), w) > 0) w = krat(w, -1);
    const plocha = body3.map((p) => {
      const q = minus(p, V[va]);
      const t = skal(q, u3);
      return plus(a, plus(krat(u, t), krat(w, Math.hypot(...minus(q, krat(u3, t))))));
    });
    const uhel = Math.acos(Math.max(-1, Math.min(1, skal(nn[i], nn[j]))));
    return (out[i] = { body: plocha, rodic: j, a, b, uhel, ...zaklad });
  };
  M.S.forEach((_, i) => hotovo(i));
  return out;
}

/** Běžná síť tělesa: hranol a válec jako pás pláště se dvěma podstavami, jehlan jako hvězda, kužel jako výseč s kruhem. */
export function sit(z: TelesoZ, dilku = 36): PlochaSite[] {
  if (z.druh === 'koule') throw new ChybaP('Povrch koule do roviny přesně rozložit nejde, koule síť nemá.');
  const M = mesh(z, dilku);
  const m = M.S.length;
  if (z.druh === 'krychle' || z.druh === 'kvadr') return rozloz(M, [-1, 4, 0, 0, 0, 0], [0, 1]);
  if (z.druh === 'jehlan') return rozloz(M, M.S.map((_, i) => (i ? 0 : -1)), [0]);
  const prvni = z.druh === 'kuzel' ? 1 : 2;
  const n = m - prvni;
  const pul = Math.floor(n / 2);
  // boční stěny drží jedna na druhé, kořen je uprostřed pásu
  const rodic = M.S.map((_, i) => {
    if (i < prvni) return prvni;
    const k = i - prvni;
    return k === 0 ? -1 : k <= pul ? i - 1 : k === n - 1 ? prvni : i + 1;
  });
  return rozloz(M, rodic, prvni === 1 ? [0] : [0, 1]);
}

/** Síť krychle ze čtverců: strom podle toho, jak ji skládá slozSit z knihovny telesa.ts. */
export function sitZBunek(bunky: Bod[]): PlochaSite[] {
  const s = slozSit(bunky);
  return bunky.map(([x, y], i) => {
    const body = ctverec(x, y).map(([p, q]) => [p, q, 0] as P3);
    const od = s.poradi.find((p) => p.i === i)?.od ?? -1;
    if (od < 0) return { body, rodic: -1, uhel: 0 };
    const spol = body.filter((p) => ctverec(...bunky[od]).some((q) => q[0] === p[0] && q[1] === p[1]));
    return { body, rodic: od, a: spol[0], b: spol[1], uhel: Math.PI / 2 };
  });
}

/** Síť složená z části t (0 = rozložená, 1 = hotové těleso): prostorové body jednotlivých stěn. */
export function slozeni(s: PlochaSite[], t: number): P3[][] {
  const presun = (i: number, p: P3): P3 => {
    const f = s[i];
    if (f.rodic < 0 || !f.a || !f.b) return p;
    // ohýbá se vždy nahoru, nad rovinu sítě
    const zkus = otoc(teziste(f.body), f.a, f.b, 0.1);
    return presun(f.rodic, otoc(p, f.a, f.b, (zkus[2] > 0 ? 1 : -1) * f.uhel * t));
  };
  return s.map((f, i) => f.body.map((p) => presun(i, p)));
}

const PROTEJSI: Record<Stena, Stena> = { dno: 'víko', víko: 'dno', přední: 'zadní', zadní: 'přední', levá: 'pravá', pravá: 'levá' };
/** Index čtverce sítě krychle, který bude po složení proti čtverci i. */
export function protejsi(bunky: Bod[], i: number): number {
  const s = slozSit(bunky);
  if (!s.jeSit) throw new ChybaP('Z těchto čtverců se krychle složit nedá.');
  return s.steny.indexOf(PROTEJSI[s.steny[i]]);
}

// ---------------------------------------------------------------------------
// Řezy

/** Rovina n · p = c. */
export interface Rovina {
  n: P3;
  c: number;
}
export const rovinaBody = (a: P3, b: P3, c: P3): Rovina => {
  const n = jedn(vekt(minus(b, a), minus(c, a)));
  return { n, c: skal(n, a) };
};

export interface Rez {
  /** vrcholy řezu v prostoru, popořadě */
  body: P3[];
  /** stěna tělesa, ve které leží strana i → i + 1 */
  steny: number[];
  /** řez ve skutečné velikosti */
  tvar: Bod[];
}

/** Řez konvexního tělesa rovinou, nebo null, když ho rovina mine (nebo se ho jen dotkne). */
export function rez(M: Mesh, R: Rovina): Rez | null {
  const d = Math.hypot(...R.n);
  if (d < EPS) return null;
  const [n, c] = [jedn(R.n), R.c / d];
  const h = M.V.map((p) => skal(n, p) - c);
  const body: P3[] = [];
  const pridej = (p: P3) => {
    if (!body.some((q) => Math.hypot(...minus(p, q)) < 1e-6)) body.push(p);
  };
  M.V.forEach((p, i) => Math.abs(h[i]) < EPS && pridej(p));
  for (const { a, b } of hrany(M)) if (Math.abs(h[a]) >= EPS && Math.abs(h[b]) >= EPS && h[a] * h[b] < 0) pridej(plus(M.V[a], krat(minus(M.V[b], M.V[a]), h[a] / (h[a] - h[b]))));
  if (body.length < 3) return null;
  // osy v rovině řezu: e1 vodorovná (řez se pak ukáže „nastojato“)
  const e1 = Math.hypot(n[0], n[1]) < EPS ? ([1, 0, 0] as P3) : jedn([-n[1], n[0], 0]);
  const T = teziste(body);
  const e2 = vekt(n, e1);
  const v2 = (p: P3): Bod => [skal(minus(p, T), e1), skal(minus(p, T), e2)];
  body.sort((p, q) => Math.atan2(v2(p)[1], v2(p)[0]) - Math.atan2(v2(q)[1], v2(q)[0]));
  // body uvnitř strany vynechá (rovina jde hranou mezi dvěma stěnami)
  const cisty = body.filter((p, i) => {
    const [a, b] = [body[(i + body.length - 1) % body.length], body[(i + 1) % body.length]];
    return Math.hypot(...vekt(jedn(minus(p, a)), jedn(minus(b, p)))) > 1e-6;
  });
  if (cisty.length < 3) return null;
  const vRovine = (i: number, p: P3) => Math.abs(skal(M.n[i], minus(p, M.V[M.S[i][0]]))) < 1e-6;
  const steny = cisty.map((p, i) => M.S.findIndex((_, k) => vRovine(k, p) && vRovine(k, cisty[(i + 1) % cisty.length])));
  const nahoru = e2[2] < 0 ? -1 : 1;
  return { body: cisty, steny, tvar: cisty.map((p) => [v2(p)[0] * nahoru, v2(p)[1] * nahoru]) };
}

/** Název řezu; u válce a kužele se rozhoduje podle sklonu roviny a podle toho, jestli rovina protne podstavu. */
export function nazevRezu(z: TelesoZ, R: Rovina): { druh: string; presne: string } | null {
  if (z.druh === 'koule') {
    return Math.abs(R.c) < z.r * Math.hypot(...R.n) - EPS ? { druh: 'kruh', presne: 'kruh' } : null;
  }
  const M = mesh(z);
  const x = rez(M, R);
  if (!x) return null;
  if (z.druh !== 'valec' && z.druh !== 'kuzel') return tvar(x.tvar);
  const osa: P3 = z.druh === 'valec' ? (z.osa === 'y' ? [0, 1, 0] : z.osa === 'x' ? [1, 0, 0] : [0, 0, 1]) : [0, 0, 1];
  const k = Math.abs(skal(jedn(R.n), osa));
  if (k > 1 - 1e-9) return { druh: 'kruh', presne: 'kruh' };
  if (x.tvar.length < 5) return tvar(x.tvar);
  if (x.steny.some((i) => i >= 0 && !M.hladka[i])) return z.druh === 'valec' ? { druh: 'část elipsy', presne: 'elipsa useknutá podstavou' } : { druh: 'jiný útvar', presne: 'oblouk uzavřený úsečkou v podstavě' };
  return { druh: 'elipsa', presne: 'elipsa' };
}

export type JakRez = 'rovnobezny' | 'osovy' | 'svisly' | 'sikmy';
export const vyskaT = (z: TelesoZ) => (z.druh === 'krychle' ? z.a : z.druh === 'kvadr' ? z.c : z.druh === 'koule' ? 2 * z.r : z.v);
/** Roviny typických řezů stojícího tělesa. */
export function rovinaRezu(z: TelesoZ, jak: JakRez): Rovina {
  if (z.druh === 'koule') return { n: [0, 0, 1], c: 0 };
  const M = mesh(z);
  const v = vyskaT(z);
  const [xs, ys] = [M.V.map((p) => p[0]), M.V.map((p) => p[1])];
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const S: P3 = z.druh === 'krychle' || z.druh === 'kvadr' ? [(x0 + x1) / 2, (y0 + y1) / 2, 0] : [0, 0, 0];
  if (jak === 'rovnobezny') return { n: [0, 0, 1], c: v / 2 };
  if (jak === 'osovy') return { n: [0, 1, 0], c: S[1] };
  // svisle mimo osu, rovnoběžně s přední stěnou
  if (jak === 'svisly') return { n: [0, 1, 0], c: S[1] + (y0 - S[1]) * 0.45 };
  // šikmo tak, aby rovina protla celý plášť a podstavy minula
  const jehl = z.druh === 'jehlan' || z.druh === 'kuzel';
  const sk = (jehl ? 0.5 : 0.75) * (v / Math.max(x1 - x0, y1 - y0));
  const n = jedn([-sk, 0, 1]);
  return { n, c: skal(n, [S[0], S[1], v * (jehl ? 0.35 : 0.5)]) };
}

// ---------------------------------------------------------------------------
// Náčrt ve volném rovnoběžném promítání krok za krokem

export interface KrokNacrtu {
  popis: string;
  cary: { b: Bod[]; skryta?: boolean; pomocna?: boolean; nova?: boolean }[];
}
export type TelesoNacrt = Exclude<TelesoZ, { druh: 'koule' }>;

export function nacrt(z: TelesoNacrt): KrokNacrtu[] {
  const M = mesh(z);
  const { pr, d } = sikmo(z);
  const P = M.V.map(pr);
  const hotove = kresli(M, pr, d).cary;
  const kroky: KrokNacrtu[] = [];
  let zatim: KrokNacrtu['cary'] = [];
  const krok = (popis: string, nove: KrokNacrtu['cary']) => {
    kroky.push({ popis, cary: [...zatim, ...nove.map((c) => ({ ...c, nova: true }))] });
    zatim = [...zatim, ...nove];
  };
  const obrys = (i: number) => ({ b: [...M.S[i], M.S[i][0]].map((k) => P[k]) });
  const konec = (popis: string) => kroky.push({ popis, cary: hotove });
  const S0: Bod = pr([0, 0, 0]);
  if (z.druh === 'valec' && (z.osa ?? 'z') === 'z') {
    const n = M.V.length / 2;
    krok('Dolní podstavu nakresli jako elipsu. Je to kruh, na který se díváš šikmo shora, šířka elipsy je průměr podstavy.', [obrys(0)]);
    krok('Ze středu podstavy veď svisle nahoru výšku válce ve skutečné velikosti.', [{ b: [S0, pr([0, 0, z.v])], pomocna: true }]);
    krok('Kolem horního konce výšky nakresli stejnou elipsu.', [obrys(1)]);
    krok('Krajní body elips spoj svislými úsečkami.', [{ b: [P[0], P[n]] }, { b: [P[n / 2], P[n + n / 2]] }]);
    konec('Pomocnou výšku vygumuj. Zadní polovina dolní podstavy není vidět, obtáhni ji čárkovaně.');
    return kroky;
  }
  if (z.druh === 'kuzel') {
    const boky2 = hrany(M).filter((h) => M.hladka[h.f[0]] && M.hladka[h.f[1]] && (skal(M.n[h.f[0]], d) < -1e-6) !== (skal(M.n[h.f[1]], d) < -1e-6));
    krok('Podstavu nakresli jako elipsu. Je to kruh, na který se díváš šikmo shora.', [obrys(0)]);
    krok('Ze středu podstavy veď svisle nahoru výšku kužele ve skutečné velikosti. Na jejím konci je vrchol.', [{ b: [S0, pr([0, 0, z.v])], pomocna: true }]);
    krok('Z vrcholu veď po obou stranách úsečky, které se elipsy právě dotknou.', boky2.map((h) => ({ b: [P[h.a], P[h.b]] })));
    konec('Pomocnou výšku vygumuj. Zadní část podstavy není vidět, obtáhni ji čárkovaně.');
    return kroky;
  }
  if (z.druh === 'jehlan') {
    const n = z.n;
    if (n === 4) {
      krok('Přední stranu podstavy nakresli vodorovně ve skutečné délce.', [{ b: [P[0], P[1]] }]);
      krok('Strany vedoucí dozadu nakresli pod úhlem $45^\\circ$ a zkrať je na polovinu. Pak doplň zadní stranu, z podstavy vznikne rovnoběžník.', [{ b: [P[1], P[2], P[3], P[0]] }]);
      krok('Úhlopříčky podstavy ti dají její střed.', [{ b: [P[0], P[2]], pomocna: true }, { b: [P[1], P[3]], pomocna: true }]);
    } else krok('Nakresli podstavu. Délky dozadu zkrať na polovinu a kresli je pod úhlem $45^\\circ$.', [obrys(0)]);
    krok('Ze středu podstavy veď svisle nahoru výšku ve skutečné velikosti. Na jejím konci je vrchol.', [{ b: [S0, P[n]], pomocna: true }]);
    krok('Vrchol spoj se všemi vrcholy podstavy.', Array.from({ length: n }, (_, i) => ({ b: [P[i], P[n]] })));
    konec('Pomocné čáry vygumuj. Hrany, které nejsou vidět, obtáhni čárkovaně.');
    return kroky;
  }
  // hranoly: průčelná stěna ve skutečné velikosti, hrany dozadu, zadní stěna
  const lezi = 'osa' in z && (z.osa === 'y' || z.osa === 'x');
  const n = M.V.length / 2;
  if (z.druh === 'krychle' || z.druh === 'kvadr' || lezi) {
    const predni = lezi ? Array.from({ length: n }, (_, i) => i) : [0, 1, 5, 4];
    const zadni = lezi ? predni.map((i) => i + n) : [3, 2, 6, 7];
    const oble = z.druh === 'valec';
    const dokola = (q: number[]) => ({ b: [...q, q[0]].map((k) => P[k]) });
    krok(`Přední stěnu nakresli ve skutečné velikosti a skutečném tvaru${z.druh === 'krychle' ? ', je to čtverec' : z.druh === 'kvadr' ? ', je to obdélník' : ''}.`, [dokola(predni)]);
    const bocni = oble ? hrany(M).filter((h) => M.hladka[h.f[0]] && M.hladka[h.f[1]] && (skal(M.n[h.f[0]], d) < -1e-6) !== (skal(M.n[h.f[1]], d) < -1e-6)).map((h) => ({ b: [P[h.a], P[h.b]] })) : predni.map((k, i) => ({ b: [P[k], P[zadni[i]]] }));
    krok('Z vrcholů veď šikmo doprava nahoru rovnoběžné úsečky pod úhlem $45^\\circ$. Každá měří polovinu skutečné délky hrany.', bocni);
    krok('Konce úseček spoj. Vznikne zadní stěna, stejná jako přední.', [dokola(zadni)]);
    konec('Rozmysli, které hrany nejsou vidět, a obtáhni je čárkovaně. Ostatní obtáhni plnou čarou.');
    return kroky;
  }
  krok('Nakresli dolní podstavu. Délky dozadu zkrať na polovinu a kresli je pod úhlem $45^\\circ$.', [obrys(0)]);
  krok('Z každého vrcholu podstavy veď svisle nahoru boční hranu ve skutečné délce.', Array.from({ length: n }, (_, i) => ({ b: [P[i], P[n + i]] })));
  krok('Konce bočních hran spoj, vznikne horní podstava.', [obrys(1)]);
  konec('Hrany, které nejsou vidět, obtáhni čárkovaně.');
  return kroky;
}

// ---------------------------------------------------------------------------
// Obrázky

export interface ObrazekMesh {
  z: TelesoZ;
  rez?: Rovina;
  /** jména vrcholů: krychle a kvádr ABCDEFGH, jehlan ABC…V */
  vrcholy?: boolean;
  /** pojmenované body a zvýrazněné úsečky (konstrukce řezu) */
  body?: { p: P3; jm: string }[];
  usecky?: [P3, P3][];
  /** šipky „zepředu“ a „zprava“ */
  smery?: boolean;
  /** neviditelné hrany nakreslí stejně jako viditelné (otázka na skryté hrany) */
  plne?: boolean;
}
export interface ObrazekStavby {
  plan: Plan;
  /** co ukázat: jen stavbu, jen plán s čísly, nebo obojí (výchozí) */
  jen?: 'stavba' | 'plan';
}
export interface ObrazekPohledu {
  kresby: Kresba[];
  popisky: string[];
}
export const trojice = (z: TelesoZ): ObrazekPohledu => ({ kresby: POHLEDY.map((p) => kresbaPohledu(z, p)), popisky: POHLEDY.map((p) => (p === 'bokorys' ? 'bokorys (zprava)' : p)) });
export const trojiceStavby = (p: Plan): ObrazekPohledu => ({ kresby: POHLEDY.map((x) => kresbaStavby(p, x)), popisky: POHLEDY.map((x) => (x === 'bokorys' ? 'bokorys (zprava)' : x)) });
/** Řez ve skutečném tvaru jako kresba. */
export function kresbaRezu(z: TelesoZ, R: Rovina): Kresba | null {
  if (z.druh === 'koule') return kresbaPohledu({ druh: 'koule', r: Math.sqrt(z.r ** 2 - (R.c / Math.hypot(...R.n)) ** 2) }, 'nárys');
  const x = rez(mesh(z), R);
  return x && { plochy: [x.tvar], cary: [{ b: [...x.tvar, x.tvar[0]] }] };
}

// ---------------------------------------------------------------------------
// Postupy

const res = (kroky: Krok[], zaverTex: string): ReseniZobrazeni & { zadaniTex: string } => ({ kroky, zadaniTex: '', zaverTex });
/** Číslo ze zápisu „2,5“ jako text pro LaTeX a hodnota. */
export function cislo(s: string, co: string): number {
  const t = s.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t) || Number(t) <= 0 || Number(t) > 1000) throw new ChybaP(`${co}: napiš kladné číslo, třeba 4 nebo 2,5.`);
  return Number(t);
}
/** Desetinné číslo do LaTeXu, přesně na tisíciny. */
export const tx = (x: number) => texR(r(Math.round(x * 1000), 1000));
const vycet = (x: number[]) => x.join(', ');

export function stavbaPostup(p: Plan) {
  overPlan(p);
  const [n, b] = [vyskyNarysu(p), vyskyBokorysu(p)];
  const N = pocetKrychli(p);
  const jeden = (co: Pohled): ObrazekT => ({ pohledy: { kresby: [kresbaStavby(p, co)], popisky: [co === 'bokorys' ? 'bokorys (zprava)' : co] } });
  return res(
    [
      { popis: `Nárys: dívej se zepředu. Z každého sloupce plánu vidíš jen nejvyšší věž. Výšky zleva jsou ${vycet(n)}.`, teleso: jeden('nárys') },
      { popis: 'Půdorys: dívej se shora. Nakresli čtvereček všude, kde stojí aspoň jedna krychlička. Výška věže shora poznat není.', teleso: jeden('půdorys') },
      { popis: `Bokorys zprava: vlevo je přední řada, vpravo zadní. Z každé řady vidíš jen nejvyšší věž. Výšky odpředu jsou ${vycet(b)}.`, teleso: jeden('bokorys') },
      { popis: 'Počet krychliček je součet všech čísel v plánu.', latex: `${p.flat().filter(Boolean).join(' + ')}${p.flat().filter(Boolean).length > 1 ? ` = ${N}` : ''}` },
    ],
    `${N}\\ \\text{${N === 1 ? 'krychlička' : N < 5 ? 'krychličky' : 'krychliček'}}`,
  );
}

const POPIS_POHLEDU: Record<string, string> = { čtverec: 'čtverec', obdélník: 'obdélník', trojúhelník: 'trojúhelník', kruh: 'kruh' };
export function pohledyPostup(z: TelesoZ) {
  const navic = (p: Pohled): string => {
    if (z.druh === 'jehlan' && p === 'půdorys') return ' Uvnitř vidíš boční hrany, které se sbíhají ve vrcholu.';
    if (z.druh === 'kuzel' && p === 'půdorys') return ' Uprostřed je bod, to je vrchol kužele.';
    if (z.druh === 'hranol' && z.osa === 'y' && p === 'půdorys' && z.n === 3) return ' Uprostřed vidíš horní hranu.';
    return '';
  };
  const t = POHLEDY.map((p) => tvarPohledu(z, p));
  return res(
    POHLEDY.map((p, i) => ({
      popis: `${p[0].toUpperCase()}${p.slice(1)}, pohled ${ODKUD[p]}: ${POPIS_POHLEDU[t[i]] ?? t[i]}.${navic(p)}`,
      teleso: { pohledy: { kresby: [kresbaPohledu(z, p)], popisky: [p === 'bokorys' ? 'bokorys (zprava)' : p] } },
    })),
    `\\text{${t.join(', ')}}`,
  );
}

const POD2: Record<number, string> = { 3: 'trojúhelníky', 4: 'čtyřúhelníky', 5: 'pětiúhelníky', 6: 'šestiúhelníky', 8: 'osmiúhelníky' };
export function poctyPostup(druh: 'hranol' | 'jehlan', n: number) {
  if (!Number.isInteger(n) || n < 3 || n > 12) throw new ChybaP('Počet stran podstavy musí být celé číslo od 3 do 12.');
  const z: TelesoZ = { druh, n, r: 2, v: 3 };
  const p = pocty(z);
  const H = druh === 'hranol';
  return res(
    [
      { popis: `Podstava má ${n} ${n < 5 ? 'strany' : 'stran'}. ${H ? 'Hranol má dvě shodné podstavy.' : 'Jehlan má jen jednu podstavu a jeden vrchol nad ní.'}` },
      { popis: `Stěny: ${H ? 'dvě podstavy' : 'jedna podstava'} a u každé strany podstavy jedna boční stěna.`, latex: `${n} + ${H ? 2 : 1} = ${p.sten}` },
      { popis: `Hrany: ${H ? 'dolní podstava, horní podstava a boční hrany' : 'strany podstavy a boční hrany'}.`, latex: `${H ? 3 : 2} \\cdot ${n} = ${p.hran}` },
      { popis: `Vrcholy: ${H ? 'dvě podstavy' : 'vrcholy podstavy a hlavní vrchol'}.`, latex: H ? `2 \\cdot ${n} = ${p.vrcholu}` : `${n} + 1 = ${p.vrcholu}` },
      { popis: `Síť tvoří ${H ? `dva ${POD2[n] ?? `${n}úhelníky`} a ${n} ${n < 5 ? 'obdélníky' : 'obdélníků'}` : `jeden ${uhelnik(n)} a ${n} ${n < 5 ? 'trojúhelníky' : 'trojúhelníků'}`}.`, teleso: { sitTelesa: { z } } },
    ],
    `${p.sten}\\ \\text{stěn},\\ ${p.hran}\\ \\text{hran},\\ ${p.vrcholu}\\ \\text{vrcholů}`.replace('4\\ \\text{stěn}', '4\\ \\text{stěny}').replace('4\\ \\text{vrcholů}', '4\\ \\text{vrcholy}'),
  );
}

/** Rozměry pláště v síti válce: obdélník, jehož strana je obvod podstavy. */
export function sitValcePostup(r0: number, v: number, j = 'cm') {
  const o = 2 * 3.14 * r0;
  return res(
    [
      { popis: 'Síť válce tvoří dva shodné kruhy a jeden obdélník, rozvinutý plášť.', teleso: { sitTelesa: { z: { druh: 'valec', r: r0, v } } } },
      { popis: 'Jedna strana obdélníku je výška válce.', latex: `v = ${tx(v)}\\ \\text{${j}}` },
      { popis: 'Druhá strana se při skládání obtočí kolem podstavy, měří proto stejně jako obvod kruhu. Počítej s $\\pi \\doteq 3{,}14$.', latex: `o = 2 \\cdot \\pi \\cdot r \\doteq 2 \\cdot 3{,}14 \\cdot ${tx(r0)} = ${tx(o)}` },
    ],
    `${tx(o)}\\ \\text{${j}} \\times ${tx(v)}\\ \\text{${j}}`,
  );
}

export function protejsiPostup(bunky: Bod[], popisky: string[] = ['1', '2', '3', '4', '5', '6']) {
  const s = slozSit(bunky);
  if (!s.jeSit) throw new ChybaP('Z těchto čtverců se krychle složit nedá.');
  const dvojice = bunky.map((_, i) => [i, protejsi(bunky, i)]).filter(([a, b]) => a < b);
  const text = dvojice.map(([a, b]) => `${popisky[a]} a ${popisky[b]}`).join(', ');
  return res(
    [
      { popis: `Čtverec ${popisky[0]} nech ležet jako dno a ostatní přiklápěj podél společných hran. Ke každému čtverci připiš, která stěna z něj bude.`, teleso: { sitKrychle: { bunky, popisky: s.steny.map((x, i) => `${popisky[i]}: ${x}`) } } },
      { popis: 'Proti sobě leží dno a víko, přední a zadní stěna, levá a pravá stěna.' },
      { popis: 'Zkratka: v řadě čtverců leží proti sobě ty, mezi kterými je právě jeden další čtverec.' },
    ],
    `\\text{${text}}`,
  );
}

export function nacrtPostup(z: TelesoNacrt, j = 'cm') {
  const k = nacrt(z);
  const kroky: Krok[] = k.map((x, i) => ({ popis: x.popis, teleso: { nacrt: { z, krok: i } } }));
  let zaver = '\\text{hotový náčrt}';
  if (z.druh === 'krychle' || z.druh === 'kvadr') {
    const b = z.druh === 'krychle' ? z.a : z.b;
    kroky[1].latex = `${tx(b)} : 2 = ${tx(b / 2)}`;
    zaver = `\\text{hrany dozadu: }${tx(b / 2)}\\ \\text{${j}}`;
  }
  return res(kroky, zaver);
}

const PROC_KOULE = 'Povrch koule je všude stejně zakřivený. Ať ji rovina protne kdekoli, obrys řezu je kružnice. Největší řez prochází středem koule.';
const PROC: Record<JakRez, (z: TelesoZ) => string> = {
  rovnobezny: (z) =>
    z.druh === 'jehlan' || z.druh === 'kuzel' ? 'Rovina je rovnoběžná s podstavou. Řez má stejný tvar jako podstava, jen je menší, protože se těleso nahoru zužuje.' : 'Rovina je rovnoběžná s podstavou. Řez je proto shodný s podstavou.',
  osovy: (z) =>
    z.druh === 'valec'
      ? 'Rovina prochází osou válce. Obě podstavy protne v průměru a plášť ve dvou svislých úsečkách.'
      : z.druh === 'kuzel'
        ? 'Rovina prochází vrcholem a středem podstavy. Podstavu protne v průměru a plášť ve dvou stejně dlouhých stranách kužele.'
        : z.druh === 'jehlan'
          ? 'Rovina prochází vrcholem jehlanu a středem podstavy. Podstavu protne v jedné úsečce a dvě boční stěny v úsečkách, které se sejdou ve vrcholu.'
          : 'Svislá rovina protne obě podstavy a dvě boční stěny. Úsečky v podstavách jsou vodorovné, v bočních stěnách svislé.',
  svisly: (z) =>
    z.druh === 'jehlan'
      ? 'Svislá rovina mine vrchol. Protne podstavu, přední boční stěnu a dvě sousední boční stěny. Úsečky v podstavě a v přední stěně jsou rovnoběžné, ale různě dlouhé.'
      : z.druh === 'kuzel'
        ? 'Svislá rovina mine vrchol. Podstavu protne v úsečce a plášť v oblouku.'
        : z.druh === 'valec'
          ? 'Rovina je rovnoběžná s osou válce. Obě podstavy protne ve stejně dlouhých úsečkách a plášť ve dvou svislých úsečkách.'
          : 'Svislá rovina protne obě podstavy a dvě boční stěny. Úsečky v podstavách jsou vodorovné, v bočních stěnách svislé.',
  sikmy: (z) =>
    z.druh === 'valec' || z.druh === 'kuzel'
      ? 'Šikmá rovina protne celý plášť a podstavu mine. Obrys řezu je hladká protáhlá křivka.'
      : `Šikmá rovina protne všechny boční stěny a podstavu mine. V každé boční stěně vznikne jedna strana řezu, jejich počet je ${'n' in z ? z.n : 4}.${z.druh === 'krychle' || z.druh === 'kvadr' ? ' Protější stěny jsou rovnoběžné, a tak jsou rovnoběžné i protější strany řezu.' : ''}`,
};
export const popisRoviny: Record<JakRez, string> = { rovnobezny: 'rovinou rovnoběžnou s podstavou', osovy: 'svislou rovinou, která prochází středem podstavy', svisly: 'svislou rovinou, která středem podstavy neprochází', sikmy: 'šikmou rovinou, která podstavy neprotne' };

export function rezPostup(z: TelesoZ, jak: JakRez, j = 'cm') {
  const R = rovinaRezu(z, jak);
  const x = nazevRezu(z, R)!;
  const kroky: Krok[] = z.druh === 'koule' ? [{ popis: PROC_KOULE }] : [{ popis: 'Zjisti, které stěny rovina protne. V každé rovné stěně vznikne jedna úsečka, v oblém plášti křivka nebo úsečka.', teleso: { mesh: { z, rez: R } } }, { popis: PROC[jak](z) }];
  const K = kresbaRezu(z, R);
  let navic = '';
  if (jak === 'osovy' && (z.druh === 'valec' || z.druh === 'kuzel')) {
    kroky.push({ popis: 'Úsečka v podstavě je průměr.', latex: `2 \\cdot ${tx(z.r)} = ${tx(2 * z.r)}` });
    navic = z.druh === 'valec' ? `\\ ${tx(2 * z.r)}\\ \\text{${j}} \\times ${tx(z.v)}\\ \\text{${j}}` : `,\\ \\text{základna }${tx(2 * z.r)}\\ \\text{${j}},\\ \\text{výška }${tx(z.v)}\\ \\text{${j}}`;
  }
  if (K) kroky.push({ popis: 'Skutečný tvar řezu, když se na něj díváš kolmo:', teleso: { pohledy: { kresby: [K], popisky: [x.presne] } } });
  return res(kroky, `\\text{${x.presne}}${navic}`);
}

/** Řez krychle rovinou danou body K na hraně AE, L na BF, M na CG (výšky nad podstavou): čtvrtý bod N na DH. */
export function rezKrychlePostup(a: number, k: number, l: number, m: number) {
  const n = k + m - l;
  if ([k, l, m, n].some((x) => x <= 0 || x >= a)) throw new ChybaP('Všechny čtyři body musí ležet uvnitř svislých hran. Zvol jiné výšky.');
  const z: TelesoZ = { druh: 'krychle', a };
  const [K, L, MM, N]: P3[] = [[0, 0, k], [a, 0, l], [a, a, m], [0, a, n]];
  const R = rovinaBody(K, L, MM);
  const x = nazevRezu(z, R)!;
  const b = [{ p: K, jm: 'K' }, { p: L, jm: 'L' }, { p: MM, jm: 'M' }];
  return res(
    [
      { popis: 'Body $K$ a $L$ leží v přední stěně, body $L$ a $M$ v pravé stěně. Body ve stejné stěně můžeš spojit.', teleso: { mesh: { z, vrcholy: true, body: b, usecky: [[K, L], [L, MM]] } } },
      { popis: 'Body $K$ a $M$ v jedné stěně neleží, jejich spojnice vede vnitřkem krychle. Do obrysu řezu nepatří.' },
      { popis: 'Zadní stěna je rovnoběžná s přední. Rovina ji protne v úsečce rovnoběžné s $KL$. Veď ji bodem $M$ až na hranu $DH$, tam vznikne bod $N$.', teleso: { mesh: { z, vrcholy: true, body: [...b, { p: N, jm: 'N' }], usecky: [[K, L], [L, MM], [MM, N]] } } },
      { popis: 'Zbývá levá stěna. Spoj body $N$ a $K$. Zkontroluj, že úsečka $NK$ je rovnoběžná s $LM$, protože levá a pravá stěna jsou rovnoběžné.', teleso: { mesh: { z, rez: R, vrcholy: true, body: [...b, { p: N, jm: 'N' }] } } },
    ],
    `\\text{${x.presne} }KLMN`,
  );
}

/** Nejvíc krychliček pro daný nárys a bokorys. */
export function nejvicPostup(n: number[], b: number[]) {
  if (Math.max(...n) !== Math.max(...b)) throw new ChybaP('Nárys a bokorys musí být stejně vysoké.');
  const plan = nejvetsiPlan(n, b);
  return res(
    [
      { popis: `Výšky sloupců v nárysu zleva jsou ${vycet(n)}, v bokorysu odpředu ${vycet(b)}.` },
      { popis: 'Nakresli prázdný plán. Na každém políčku může být nejvýš tolik krychliček, kolik dovolí nárys i bokorys. Napiš tam menší z obou čísel.', teleso: { stavba: { plan, jen: 'plan' } } },
      { popis: 'Čísla v plánu sečti.', latex: `${plan.flat().join(' + ')} = ${pocetKrychli(plan)}` },
    ],
    `${pocetKrychli(plan)}`,
  );
}

// ---------------------------------------------------------------------------
// Zadání pro texty a kalkulačku

export type ZadaniPoh =
  | { typ: 'stavba'; plan: Plan }
  | { typ: 'pohledy'; z: TelesoZ }
  | { typ: 'pocty'; druh: 'hranol' | 'jehlan'; n: number }
  | { typ: 'sitValce'; r: string; v: string; jednotka?: string }
  | { typ: 'protejsi'; bunky: Bod[]; popisky?: string[] }
  | { typ: 'nacrt'; z: TelesoNacrt }
  | { typ: 'rez'; z: TelesoZ; jak: JakRez }
  | { typ: 'rezKrychle'; a: number; k: number; l: number; m: number }
  | { typ: 'nejvic'; narys: number[]; bokorys: number[] };

const DRUHY2: Record<string, string> = { krychle: 'krychle', kvádr: 'kvádru', válec: 'válce', kužel: 'kužele', koule: 'koule' };
/** Název tělesa ve 2. pádě: „trojbokého hranolu“. */
export const nazev2 = (z: TelesoZ) => DRUHY2[nazevTelesa(z)] ?? nazevTelesa(z).replace(/boký (hranol|jehlan)$/, 'bokého $1u');

export function resPoh(z: ZadaniPoh): { r: ReseniZobrazeni & { zadaniTex: string }; titulek: string[]; obrazek?: ObrazekT } {
  switch (z.typ) {
    case 'stavba':
      return { r: stavbaPostup(z.plan), titulek: ['nárys, půdorys a bokorys stavby'], obrazek: { stavba: { plan: z.plan } } };
    case 'pohledy':
      return { r: pohledyPostup(z.z), titulek: [`nárys, půdorys a bokorys ${nazev2(z.z)}`], obrazek: { mesh: { z: z.z, smery: true } } };
    case 'pocty':
      return { r: poctyPostup(z.druh, z.n), titulek: [`stěny, hrany, vrcholy a síť ${nazev2({ druh: z.druh, n: z.n, r: 1, v: 1 })}`], obrazek: { mesh: { z: { druh: z.druh, n: z.n, r: 2, v: 3 } } } };
    case 'sitValce': {
      const [a, v] = [cislo(z.r, 'Poloměr'), cislo(z.v, 'Výška')];
      const j = z.jednotka ?? 'cm';
      return { r: sitValcePostup(a, v, j), titulek: ['plášť v síti válce, když ', `r = ${tx(a)}\\ \\text{${j}},\\ v = ${tx(v)}\\ \\text{${j}}`] };
    }
    case 'protejsi':
      return { r: protejsiPostup(z.bunky, z.popisky), titulek: ['které stěny krychle budou proti sobě?'], obrazek: { sitKrychle: { bunky: z.bunky, popisky: z.popisky ?? ['1', '2', '3', '4', '5', '6'] } } };
    case 'nacrt':
      return { r: nacrtPostup(z.z), titulek: [`náčrt ${nazev2(z.z)}`] };
    case 'rez':
      return { r: rezPostup(z.z, z.jak), titulek: [z.z.druh === 'koule' ? 'řez koule rovinou' : `řez ${nazev2(z.z)} ${popisRoviny[z.jak]}`] };
    case 'rezKrychle':
      return {
        r: rezKrychlePostup(z.a, z.k, z.l, z.m),
        titulek: ['řez krychle rovinou ', 'KLM'],
        obrazek: { mesh: { z: { druh: 'krychle', a: z.a }, vrcholy: true, body: [{ p: [0, 0, z.k], jm: 'K' }, { p: [z.a, 0, z.l], jm: 'L' }, { p: [z.a, z.a, z.m], jm: 'M' }] } },
      };
    case 'nejvic':
      return { r: nejvicPostup(z.narys, z.bokorys), titulek: ['kolik nejvíc krychliček má stavba?'], obrazek: { pohledy: { kresby: [zVysek(z.narys), zVysek(z.bokorys)], popisky: ['nárys', 'bokorys (zprava)'] } } };
  }
}
