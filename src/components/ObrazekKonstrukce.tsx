// Obrázek konstrukce kružítkem a pravítkem (téma 2.33). Prvky přicházejí po krocích z knihovny
// konstrukce.ts; vykreslí se kroky 0 až krok, nové prvky posledního kroku jsou zvýrazněné.
// Výřez je pro všechny kroky stejný, aby obrázek při krokování neskákal. Kružnice se kreslí jako
// oblouky kolem průsečíků (jako při opravdovém rýsování), celá jen tam, kde se nic neprotne.

import type { JSX } from 'preact';
import type { Bod, ObrazekKon, PrvekK } from '../lib/konstrukce';

const OKRAJ = 30;
const f = (x: number) => x.toFixed(1);
const smerU = (p: Bod, q: Bod): Bod => {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
};
const uhelK = (s: Bod, p: Bod) => Math.atan2(p[1] - s[1], p[0] - s[0]);
const naK = (s: Bod, r: number, u: number): Bod => [s[0] + r * Math.cos(u), s[1] + r * Math.sin(u)];

type Kruznice = Extract<PrvekK, { t: 'kruznice' }>;

/** Úhlové úseky oblouků (radiány), null = celá kružnice. */
function useky(k: Kruznice, L: number): [number, number][] | null {
  if (!k.kolem) return null;
  const d = Math.max(0.13, Math.min(0.6, (0.09 * L) / k.r));
  const u = k.kolem.map((p) => uhelK(k.s, p));
  if (u.length >= 3) return [[Math.min(...u) - d, Math.max(...u) + d]];
  return u.map((x) => [x - d, x + d]);
}

/** Body, které se musí vejít do obrázku. */
function bodyPrvku(p: PrvekK): Bod[] {
  switch (p.t) {
    case 'bod':
      return [p.p];
    case 'usecka':
    case 'primka':
      return [p.a, p.b];
    case 'poloprimka':
      return [p.z, p.k];
    case 'kruznice':
      return p.kolem ? p.kolem : [[p.s[0] - p.r, p.s[1] - p.r], [p.s[0] + p.r, p.s[1] + p.r]];
    case 'utvar':
      return p.body;
    default:
      return [];
  }
}

const rozsah = (b: Bod[]) => {
  const xs = b.map((p) => p[0]);
  const ys = b.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
};

interface Props {
  o: ObrazekKon;
  /** poslední zobrazený krok (od 0); bez něj hotová konstrukce bez zvýraznění */
  krok?: number;
  popis?: string;
  /** největší šířka a výška v bodech */
  sirka?: number;
  vyska?: number;
  /** pevný výřez [x od, x do, y od, y do], aby obrázek při posouvání posuvníku neměnil měřítko */
  vyrez?: [number, number, number, number];
}

export default function ObrazekKonstrukce({ o, krok, popis, sirka = 380, vyska = 330, vyrez }: Props) {
  const vse = o.kroky.flat();
  let body = vse.flatMap(bodyPrvku);
  let [x0, x1, y0, y1] = rozsah(body);
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  // konce oblouků
  body = body.concat(vse.flatMap((p) => (p.t === 'kruznice' ? (useky(p, L) ?? []).flatMap(([a, b]) => [naK(p.s, p.r, a), naK(p.s, p.r, (a + b) / 2), naK(p.s, p.r, b)]) : [])));
  [x0, x1, y0, y1] = vyrez ?? rozsah(body);
  const m = Math.min((sirka - 2 * OKRAJ) / Math.max(x1 - x0, 1e-6), (vyska - 2 * OKRAJ) / Math.max(y1 - y0, 1e-6));
  const W = Math.max(200, (x1 - x0) * m + 2 * OKRAJ);
  const H = Math.max(110, (y1 - y0) * m + 2 * OKRAJ);
  const ox = (W - (x1 - x0) * m) / 2;
  const oy = (H - (y1 - y0) * m) / 2;
  const S = (p: Bod): Bod => [(p[0] - x0) * m + ox, H - ((p[1] - y0) * m + oy)];

  const plochy: JSX.Element[] = [];
  const obrysy: JSX.Element[] = [];
  const cary: JSX.Element[] = [];
  const nad: JSX.Element[] = [];
  const popisky: JSX.Element[] = [];
  const do_ = krok ?? o.kroky.length - 1;

  // Popisky se rozmístí najednou pro všechny kroky (aby při krokování neposkakovaly): nejdřív jména
  // bodů, pak čar. Když by se popisek překryl s jiným nebo s bodem, zkusí se jiný směr od svého místa.
  const zadosti: { krok: number; key: string; p: Bod; dx: number; dy: number; t: string; cls: string; bod: boolean }[] = [];
  const text = (i: number, key: string, p: Bod, dx: number, dy: number, t: string, cls: string) => zadosti.push({ krok: i, key, p, dx, dy, t, cls, bod: cls.startsWith('okn-jmeno okn') || cls.trim() === 'okn-jmeno' });

  o.kroky.forEach((prvky, i) => {
    const videt = i <= do_;
    const novy = krok !== undefined && i === do_ ? ' okn-novy' : '';
    prvky.forEach((p, k) => {
      const key = `${i}-${k}`;
      switch (p.t) {
        case 'utvar': {
          if (!videt) break;
          const body4 = p.body.map((b) => S(b).map(f).join(',')).join(' ');
          plochy.push(<polygon key={key} points={body4} class={k ? 'okn-utvar okn-utvar-2' : 'okn-utvar'} />);
          obrysy.push(<polygon key={key} points={body4} class="okn-obrys" />);
          break;
        }
        case 'usecka': {
          const [a, b] = [S(p.a), S(p.b)];
          if (videt) cary.push(<line key={key} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={`${p.pomocna ? 'okn-pomocna' : 'okn-strana'}${novy}`} />);
          if (p.popis) {
            const u = smerU(p.a, p.b);
            if (p.dolu) text(i, `t${key}`, [0.72 * p.a[0] + 0.28 * p.b[0], 0.72 * p.a[1] + 0.28 * p.b[1]], 0, -16, p.popis, `okn-delka${novy}`);
            else text(i, `t${key}`, [(p.a[0] + p.b[0]) / 2, (p.a[1] + p.b[1]) / 2], -Math.abs(u[1]) * (10 + p.popis.length * 3.2) * (u[0] * u[1] < 0 ? -1 : 1), 12 * Math.abs(u[0]) + 2, p.popis, `okn-delka${novy}`);
          }
          break;
        }
        case 'primka': {
          const [a, b] = [S(p.a), S(p.b)];
          if (videt) cary.push(<line key={key} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={`okn-pomocna${p.osa ? ' okn-osa' : ''}${p.mnozina ? ' okn-mnozina' : ''}${novy}`} />);
          if (p.jm) {
            const u = smerU(p.a, p.b);
            // popisek vedle konce přímky, kolmo ke směru
            text(i, `t${key}`, p.b, -10 * u[0] + 11 * u[1], -10 * u[1] + 11 * u[0], p.jm, `okn-jmeno-cary${novy}`);
          }
          break;
        }
        case 'poloprimka': {
          const [a, b] = [S(p.z), S(p.k)];
          if (videt) cary.push(<line key={key} x1={f(a[0])} y1={f(a[1])} x2={f(b[0])} y2={f(b[1])} class={`okn-pomocna${novy}`} />);
          if (p.jm) {
            const u = smerU(p.z, p.k);
            const znam = u[0] >= 0 ? 1 : -1;
            text(i, `t${key}`, p.k, -8 * u[0] + 12 * u[1] * znam, -8 * u[1] - 12 * u[0] * znam, p.jm, `okn-jmeno-pomocne${novy}`);
          }
          break;
        }
        case 'kruznice': {
          const s = S(p.s);
          const R = p.r * m;
          const us = useky(p, L);
          if (!us) {
            if (videt) cary.push(<circle key={key} cx={f(s[0])} cy={f(s[1])} r={f(R)} class={`okn-kruznice${p.mnozina ? ' okn-mnozina' : ''}${novy}`} />);
            if (p.jm) text(i, `t${key}`, naK(p.s, p.r, p.jm === 'l' ? 0.9 : 2.2), p.jm === 'l' ? 9 : -9, 8, p.jm, `okn-jmeno-cary${novy}`);
            break;
          }
          us.forEach(([a, b], n) => {
            const [P, Q] = [S(naK(p.s, p.r, a)), S(naK(p.s, p.r, b))];
            if (videt) cary.push(<path key={`${key}-${n}`} d={`M ${f(P[0])} ${f(P[1])} A ${f(R)} ${f(R)} 0 ${b - a > Math.PI ? 1 : 0} 0 ${f(Q[0])} ${f(Q[1])}`} class={`okn-kruznice${p.mnozina ? ' okn-mnozina' : ''}${novy}`} />);
          });
          if (p.jm) {
            // jméno u horního konce prvního oblouku, vně kružnice
            const [a, b] = us[0];
            const w = Math.sin(a) > Math.sin(b) ? a : b;
            text(i, `t${key}`, naK(p.s, p.r, w), 9 * Math.cos(w), 9 * Math.sin(w), p.jm, `okn-jmeno-cary${novy}`);
          }
          break;
        }
        case 'uhel': {
          const V = S(p.v);
          const [a, b] = [uhelK(p.v, p.p), uhelK(p.v, p.q)];
          let d = b - a;
          while (d > Math.PI) d -= 2 * Math.PI;
          while (d < -Math.PI) d += 2 * Math.PI;
          const pravy = Math.abs(Math.abs(d) - Math.PI / 2) < 1e-6;
          const R = 24;
          const bodO = (w: number, rr: number): Bod => [V[0] + rr * Math.cos(w), V[1] - rr * Math.sin(w)];
          const [P, Q] = [bodO(a, R), bodO(b, R)];
          if (videt) nad.push(<path key={key} d={`M ${f(P[0])} ${f(P[1])} A ${R} ${R} 0 0 ${d > 0 ? 0 : 1} ${f(Q[0])} ${f(Q[1])}`} class={`okn-uhel${novy}`} />);
          if (pravy) {
            const t = bodO(a + d / 2, 13);
            if (videt) nad.push(<circle key={`${key}o`} cx={f(t[0])} cy={f(t[1])} r="2" class="okn-bod" />);
          }
          if (p.popis && !pravy) {
            const uzky = Math.abs(d) < 0.7;
            text(i, `t${key}`, p.v, (uzky ? 48 : 40) * Math.cos(a + d / 2), (uzky ? 48 : 38) * Math.sin(a + d / 2), p.popis, `okn-uhel-popis${novy}`);
          }
          break;
        }
        case 'bod': {
          const q = S(p.p);
          if (videt) nad.push(<circle key={key} cx={f(q[0])} cy={f(q[1])} r={p.prazdny ? 4.5 : novy ? 4 : 3} class={`okn-bod${p.prazdny ? ' okn-prazdny' : ''}${novy}`} />);
          const s = p.smer ?? [0, 1];
          const dd = Math.hypot(s[0], s[1]) || 1;
          text(i, `t${key}`, p.p, (15 * s[0]) / dd, (15 * s[1]) / dd, p.jm, `okn-jmeno${novy}`);
          break;
        }
      }
    });
  });

  type Ram = [number, number, number, number];
  const obsazeno: Ram[] = o.kroky.flat().flatMap((p) => {
    if (p.t !== 'bod') return [];
    const [x, y] = S(p.p);
    return [[x - 4, y - 4, x + 4, y + 4] as Ram];
  });
  const plocha = (a: Ram, b: Ram) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  for (const q of [...zadosti].sort((a, b) => Number(b.bod) - Number(a.bod))) {
    const [sx, sy] = S(q.p);
    const pul = q.t.length * 4.6 + 1;
    let nej: { x: number; y: number; ram: Ram; c: number } | null = null;
    for (const [zv, uh] of [[1, 0], [1, 0.6], [1, -0.6], [1, 1.2], [1, -1.2], [1.6, 0], [1.6, 0.8], [1.6, -0.8], [1, 1.9], [1, -1.9], [1, 3.14], [1.8, 1.6], [1.8, -1.6]]) {
      const dx = zv * (q.dx * Math.cos(uh) - q.dy * Math.sin(uh));
      const dy = zv * (q.dx * Math.sin(uh) + q.dy * Math.cos(uh));
      const x = Math.max(pul + 1, Math.min(W - pul - 1, sx + dx));
      const y = Math.max(13, Math.min(H - 5, sy - dy + 5));
      const ram: Ram = [x - pul, y - 12, x + pul, y + 2];
      const c = obsazeno.reduce((a, b) => a + plocha(ram, b), 0);
      if (!nej || c < nej.c - 1) nej = { x, y, ram, c };
      if (nej.c === 0) break;
    }
    obsazeno.push(nej!.ram);
    if (q.krok > do_) continue;
    popisky.push(
      <text key={q.key} x={f(nej!.x)} y={f(nej!.y)} text-anchor="middle" class={q.cls}>
        {q.t}
      </text>,
    );
  }

  return (
    <div class="obrazek-trojuhelnik obrazek-konstrukce" style={{ maxWidth: `${Math.round(W)}px` }}>
      <svg viewBox={`0 0 ${f(W)} ${f(H)}`} role="img" aria-label={popis ?? o.popis}>
        {plochy}
        {cary}
        {obrysy}
        {nad}
        {popisky}
      </svg>
    </div>
  );
}
